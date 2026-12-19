#!/usr/bin/env python3
"""G3: forced alignment. Fish/Gemini TTS returns no word timings, so each cached beat wav is transcribed with
faster-whisper (word_timestamps) and the recognised words are mapped onto the KNOWN script words.
Pure mapping logic is unit-tested without a model (tests/test_align.py)."""
import difflib, hashlib, json, os, re, sys
from pathlib import Path

CACHE = Path(".cache/align")
# Keep apostrophe contractions together ('you're', "don't"), but split hyphenated compounds ('twenty-five', 'subject-verb')
# consistently across both script_words() and find_word_index() so ASR outputs ('twenty', 'five') always align cleanly.
TOKEN = re.compile(r"[^\W_]+(?:['\u2019][^\W_]+)*")


def script_words(text: str):
    return [w.replace("\u2019", "'") for w in TOKEN.findall(text.lower())]


def _key(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def number_words(n: int):
    """0..999999 as a list of spoken words (no hyphens, no 'and')."""
    if n < 0:
        return ["minus"] + number_words(-n)
    if n < 20:
        return [_ONES[n]]
    if n < 100:
        return [_TENS[n // 10]] + ([] if n % 10 == 0 else [_ONES[n % 10]])
    if n < 1000:
        return [_ONES[n // 100], "hundred"] + ([] if n % 100 == 0 else number_words(n % 100))
    return number_words(n // 1000) + ["thousand"] + ([] if n % 1000 == 0 else number_words(n % 1000))


_CURRENCY = re.compile(r"^\$(\d{1,6})(?:\.(\d{1,2}))?$")
_PERCENT = re.compile(r"^(\d{1,6})(?:\.(\d{1,4}))?%$")
_CENTS = re.compile(r"^(\d{1,6})¢$")
_NUM = re.compile(r"^([+\-\u2212\u2013])?(\d{1,6})(?:[.,](\d+))?$")
_ALG = re.compile(r"^([+\-\u2212\u2013])?(\d{1,4})([xyabcmnz])([\u00b2\u00b3])?$", re.I)
_POW = re.compile(r"^([xyabcmnz])([\u00b2\u00b3])$", re.I)
_ALG_TOKENS = {
    "gcf": ["g", "c", "f"],
    "hcf": ["h", "c", "f"],
    "lcm": ["l", "c", "m"],
    "ac": ["a", "c"],
    "xy": ["x", "y"],
    "ax": ["a", "x"],
    "ay": ["a", "y"],
    "bx": ["b", "x"],
    "by": ["b", "y"],
    "ab": ["a", "b"],
}
_UNIT_TOKENS = {
    "cm": ["centimeters"],
    "cm2": ["square", "centimeters"],
    "cm\u00b2": ["square", "centimeters"],
    "cm3": ["cubic", "centimeters"],
    "cm\u00b3": ["cubic", "centimeters"],
    "mm": ["millimeters"],
    "mm2": ["square", "millimeters"],
    "mm\u00b2": ["square", "millimeters"],
    "km": ["kilometers"],
    "km2": ["square", "kilometers"],
    "km\u00b2": ["square", "kilometers"],
    "m2": ["square", "meters"],
    "m\u00b2": ["square", "meters"],
    "m3": ["cubic", "meters"],
    "m\u00b3": ["cubic", "meters"],
}


def _split_timed(words: list[str], st: float, en: float):
    if not words:
        return []
    step = (en - st) / len(words)
    return [(x, st + k * step, st + (k + 1) * step) for k, x in enumerate(words)]


def expand_asr(asr):
    """Whisper writes '$80', '50%', '-3', 'twenty-five'; the script spells them ('eighty dollars', 'fifty percent', 'minus three').
    Expand currency, percentages, numbers, and hyphenated compounds into spoken words, splitting time evenly."""
    out = []
    # Whisper can split "0.5" into " 0" + ".5,": glue a bare decimal fraction onto the digits before it
    merged = []
    for w, st, en in asr:
        r = w.strip()
        if merged and re.match(r"^\.\d+[.,;:!?]?$", r) and re.match(r"^[+\-\u2212\u2013]?\d+$", merged[-1][0].strip()):
            pw, pst, _ = merged[-1]
            merged[-1] = (pw.rstrip() + r, pst, en)
        else:
            merged.append((w, st, en))
    asr = merged
    for w, st, en in asr:
        raw = w.strip().strip(".,;:!?\"'()")
        if not raw:
            continue
        mc = _CURRENCY.match(raw)
        if mc:
            dollars = int(mc.group(1))
            cents_str = mc.group(2)
            words = number_words(dollars) + ["dollar" if dollars == 1 else "dollars"]
            if cents_str is not None:
                cents = int(cents_str.ljust(2, "0"))
                if cents > 0:
                    words += number_words(cents)
            out.extend(_split_timed(words, st, en))
            continue
        mp = _PERCENT.match(raw)
        if mp:
            whole = int(mp.group(1))
            frac = mp.group(2)
            words = number_words(whole)
            if frac:
                words.append("point")
                for ch in frac:
                    words.append(_ONES[int(ch)])
            words.append("percent")
            out.extend(_split_timed(words, st, en))
            continue
        mce = _CENTS.match(raw)
        if mce:
            c = int(mce.group(1))
            words = number_words(c) + ["cent" if c == 1 else "cents"]
            out.extend(_split_timed(words, st, en))
            continue
        ma = _ALG.match(raw)
        if ma:
            words = []
            if ma.group(1):
                words.append("plus" if ma.group(1) == "+" else "minus")
            words += number_words(int(ma.group(2))) + [ma.group(3).lower()]
            if ma.group(4):
                words.append("squared" if ma.group(4) == "\u00b2" else "cubed")
            out.extend(_split_timed(words, st, en))
            continue
        mpow = _POW.match(raw)
        if mpow:
            words = [mpow.group(1).lower(), "squared" if mpow.group(2) == "\u00b2" else "cubed"]
            out.extend(_split_timed(words, st, en))
            continue
        tok_exp = _ALG_TOKENS.get(raw.lower())
        if tok_exp and (raw.isupper() or raw.lower() in ("gcf", "xy", "ax", "bx")):  # lowercase "by", "ay", "ab", "ac" are ordinary words
            out.extend(_split_timed(tok_exp, st, en))
            continue
        unit_exp = _UNIT_TOKENS.get(raw.lower())
        if unit_exp:
            out.extend(_split_timed(unit_exp, st, en))
            continue
        m = _NUM.match(raw)
        if m:
            words = []
            if m.group(1):
                words.append("plus" if m.group(1) == "+" else "minus")
            words += number_words(int(m.group(2)))
            if m.group(3):
                words.append("point")
                for ch in m.group(3):
                    words.append(_ONES[int(ch)])
            out.extend(_split_timed(words, st, en))
            continue
        if "-" in raw or "\u2013" in raw:
            parts = [p for p in re.split(r"[-\u2013]", raw) if p]
            if len(parts) > 1:
                out.extend(_split_timed(parts, st, en))
                continue
        out.append((w, st, en))
    return out


def map_asr_to_script(words, asr, duration):
    """words: script tokens. asr: [(word, start, end)]. Returns [{w,start,end,matched}] for every script word.
    Unmatched script words are spread between matched neighbours proportionally to character length."""
    a = [_key(w) for w in words]
    b = [_key(x[0]) for x in asr]
    out = [None] * len(words)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                out[i1 + k] = (asr[j1 + k][1], asr[j1 + k][2], True)
    i = 0
    while i < len(words):
        if out[i] is not None:
            i += 1
            continue
        j = i
        while j < len(words) and out[j] is None:
            j += 1
        t0 = out[i - 1][1] if i > 0 else 0.0
        t1 = out[j][0] if j < len(words) else duration
        t1 = max(t1, t0)
        lens = [max(1, len(words[k])) for k in range(i, j)]
        tot = float(sum(lens)); acc = t0
        for k, ln in zip(range(i, j), lens):
            seg = (t1 - t0) * ln / tot
            out[k] = (acc, acc + seg, False)
            acc += seg
        i = j
    return [{"w": words[k], "start": round(out[k][0], 3), "end": round(out[k][1], 3), "matched": out[k][2]} for k in range(len(words))]


def match_ratio(words):
    return sum(1 for w in words if w["matched"]) / max(1, len(words))


_model = None


def _transcribe(wav: Path):
    global _model
    from faster_whisper import WhisperModel  # CI installs it; absent locally -> ImportError handled by caller
    if _model is None:
        _model = WhisperModel(os.environ.get("ALIGN_MODEL", "small.en"), device="cpu", compute_type="int8")
    segs, _ = _model.transcribe(str(wav), word_timestamps=True, vad_filter=False, language="en", beam_size=5)
    return [(w.word, float(w.start), float(w.end)) for s in segs for w in (s.words or [])]


def align_beat(wav: Path, text: str, duration: float):
    """Returns (words, source). source is 'whisper' or 'estimate' (proportional, NOT acceptable for final renders)."""
    words = script_words(text)
    CACHE.mkdir(parents=True, exist_ok=True)
    h = hashlib.sha256(wav.read_bytes() + text.encode()).hexdigest()
    f = CACHE / f"{h}.json"
    if f.exists():
        d = json.loads(f.read_text())
        if d["source"] == "whisper":
            return d["words"], d["source"]
        # a cached "estimate" is never trusted: retry real alignment (the model may simply not have been installed that time)
    try:
        raw_asr = _transcribe(wav)
        asr = expand_asr(raw_asr)
        mapped = map_asr_to_script(words, asr, duration)
        if match_ratio(mapped) < 0.8:
            print(f"ALIGN-DEBUG script={words}", file=sys.stderr)
            print(f"ALIGN-DEBUG raw_asr={[w for w, _, _ in raw_asr]}", file=sys.stderr)
            print(f"ALIGN-DEBUG exp_asr={[w for w, _, _ in asr]}", file=sys.stderr)
            raise RuntimeError(f"alignment matched only {match_ratio(mapped):.0%} of script words")
        res = (mapped, "whisper")
    except ImportError as e:
        import traceback
        print(f"ALIGN-FALLBACK: faster-whisper unavailable ({type(e).__name__}: {e}); using estimate", file=sys.stderr)
        traceback.print_exc()
        res = (estimate(words, duration), "estimate")
    f.write_text(json.dumps({"words": res[0], "source": res[1]}))
    return res


def estimate(words, duration):
    tot = float(sum(max(1, len(w)) for w in words)) or 1.0
    acc = 0.0; out = []
    for w in words:
        seg = duration * max(1, len(w)) / tot
        out.append({"w": w, "start": round(acc, 3), "end": round(acc + seg, 3), "matched": False}); acc += seg
    return out
