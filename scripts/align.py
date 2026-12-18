#!/usr/bin/env python3
"""G3: forced alignment. Gemini TTS returns no word timings, so each cached beat wav is transcribed with
faster-whisper (word_timestamps) and the recognised words are mapped onto the KNOWN script words.
Pure mapping logic is unit-tested without a model (tests/test_align.py)."""
import difflib, hashlib, json, os, re
from pathlib import Path

CACHE = Path(".cache/align")
TOKEN = re.compile(r"[^\W_]+(?:['\u2019-][^\W_]+)*")

def script_words(text: str):
    return [w.replace("\u2019", "'") for w in TOKEN.findall(text.lower())]

def _key(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()

def number_words(n: int):
    """0..999999 as a list of spoken words (no hyphens, no 'and')."""
    if n < 20:
        return [_ONES[n]]
    if n < 100:
        return [_TENS[n // 10]] + ([] if n % 10 == 0 else [_ONES[n % 10]])
    if n < 1000:
        return [_ONES[n // 100], "hundred"] + ([] if n % 100 == 0 else number_words(n % 100))
    return number_words(n // 1000) + ["thousand"] + ([] if n % 1000 == 0 else number_words(n % 1000))

_NUM = re.compile(r"^([+\-\u2212\u2013])?(\d{1,6})(?:[.,]\d+)?$")

def expand_asr(asr):
    """Whisper writes numerals ('-3', '30'); the script spells them ('minus three', 'thirty').
    Expand numerals to spoken words, splitting the word's time evenly (run 50301519171: 75% match on sign-rule beats)."""
    out = []
    for w, st, en in asr:
        raw = w.strip().strip(".,;:!?\"'()")
        m = _NUM.match(raw)
        if not m:
            out.append((w, st, en)); continue
        words = []
        if m.group(1):
            words.append("plus" if m.group(1) == "+" else "minus")
        words += number_words(int(m.group(2)))
        step = (en - st) / len(words)
        for k, x in enumerate(words):
            out.append((x, st + k * step, st + (k + 1) * step))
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
        asr = expand_asr(_transcribe(wav))
        mapped = map_asr_to_script(words, asr, duration)
        if match_ratio(mapped) < 0.8:
            raise RuntimeError(f"alignment matched only {match_ratio(mapped):.0%} of script words")
        res = (mapped, "whisper")
    except ImportError as e:
        import sys, traceback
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
