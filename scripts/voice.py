import base64
import hashlib
import json
import math
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import align as alignmod

DEFAULT_MODEL = os.environ.get("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")
DEFAULT_VOICE = os.environ.get("GEMINI_TTS_VOICE", "Charon")
CACHE_DIR = Path(os.environ.get("SALTY_VOICE_CACHE", ".cache/voice"))

BASE_STYLE = (
    "Warm, natural, articulate human educator teaching clearly and conversationally, "
    "never robotic or monotone. Speak slowly and unhurriedly, at about 120 to 130 words per minute, "
    "with a clear short pause at every comma and a longer breath at every full stop. Never rush."
)

DELIVERY_PRESETS = {
    "hook": "Curious opening hook with lively inflection and inviting tone, but still calm and measured in pace.",
    "obstacle": "Knowing, conversational tone highlighting a common mistake with clear contrast.",
    "story": "Engaging, warm storyteller rhythm; clear diction and steady conversational flow.",
    "explain": "Clear, warm teaching tone with natural conversational emphasis.",
    "hard_step": "Calm, slightly slower, deliberate pace; articulate every step clearly without rushing.",
    "pre_reveal": "Measured, anticipatory tone building gentle curiosity right before the answer.",
    "reveal": "Warm, confident payoff with crisp emphasis on the key result.",
    "practice": "Friendly, encouraging tone inviting the viewer to pause and try.",
    "recap": "Grounded, memorable closing takeaway.",
}


def command(*args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / float(w.getframerate())


def measure_speech_islands(wav_path: Path):
    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        nf = w.getnframes()
        raw = w.readframes(nf)
    samples = struct.unpack(f"<{nf}h", raw)
    win = max(1, int(sr * 0.01))  # 10ms
    rms = []
    for i in range(0, len(samples) - win + 1, win):
        chunk = samples[i : i + win]
        rms.append(math.sqrt(sum(s * s for s in chunk) / win))

    active = [r > 180 for r in rms]
    # Merge tiny gaps (< 120ms = 12 windows) inside speech
    gap = 0
    in_speech = False
    for idx, flag in enumerate(active):
        if flag:
            if in_speech and 0 < gap <= 12:
                for g in range(idx - gap, idx):
                    active[g] = True
            in_speech = True
            gap = 0
        else:
            gap += 1

    islands = []
    start = None
    for idx, flag in enumerate(active):
        if flag and start is None:
            start = idx * 0.01
        elif not flag and start is not None:
            end = idx * 0.01
            if end - start >= 0.05:
                islands.append([round(start, 3), round(end, 3)])
            start = None
    if start is not None:
        end = len(active) * 0.01
        if end - start >= 0.05:
            islands.append([round(start, 3), round(end, 3)])
    return islands


def trim_edges_and_normalize(raw_wav: Path, out_wav: Path):
    with wave.open(str(raw_wav), "rb") as w:
        sr = w.getframerate()
        nf = w.getnframes()
        params = w.getparams()
        raw = w.readframes(nf)
    samples = struct.unpack(f"<{nf}h", raw)
    win = max(1, int(sr * 0.01))
    rms = [
        math.sqrt(sum(s * s for s in samples[i : i + win]) / win)
        for i in range(0, len(samples) - win + 1, win)
    ]
    active = [i for i, r in enumerate(rms) if r > 120]
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        trimmed_path = Path(tf.name)
    try:
        if active:
            s_idx = max(0, active[0] * win - int(sr * 0.045))
            e_idx = min(nf, (active[-1] + 1) * win + int(sr * 0.06))
            with wave.open(str(trimmed_path), "wb") as wo:
                wo.setnchannels(params.nchannels)
                wo.setsampwidth(params.sampwidth)
                wo.setframerate(sr)
                wo.writeframes(raw[s_idx * 2 * params.nchannels : e_idx * 2 * params.nchannels])
        else:
            shutil.copyfile(raw_wav, trimmed_path)

        command(
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-y",
            "-i",
            str(trimmed_path),
            "-af",
            "loudnorm=I=-18:TP=-3:LRA=9",
            "-ar",
            "48000",
            "-ac",
            "1",
            str(out_wav),
        )
    finally:
        if trimmed_path.exists():
            trimmed_path.unlink()


def load_keys():
    primaries = []
    for i in range(1, 7):
        val = os.environ.get(f"GEMINI_API_KEY_{i}", "").strip()
        if val:
            primaries.append((f"key_{i}", val))
    if not primaries:
        single = os.environ.get("GEMINI_API_KEY", "").strip()
        if single:
            primaries.append(("key_single", single))
    backup = os.environ.get("GEMINI_API_KEY_BACKUP", "").strip()
    return primaries, backup


def extract_audio_b64(res: dict):
    for step in res.get("steps", []):
        for item in step.get("content", []):
            if item.get("type") == "audio" and item.get("data"):
                return item["data"]
    for out in res.get("outputs", []):
        if out.get("type") == "audio" and out.get("data"):
            return out["data"]
    return None


OFFLINE = os.environ.get("SALTY_OFFLINE_TTS") == "1"
OFFLINE_WORDS = {}


def offline_speech(text: str, wav_path: Path):
    """PREVIEW ONLY (SALTY_OFFLINE_TTS=1, used when no Gemini key is reachable): speech-like audio with exact word times.
    Rendered alignment is flagged source 'offline'; final renders refuse it (they need whisper)."""
    import numpy as np
    sr = 48000
    toks = re.findall(r"[^\s]+", text)
    segs, t = [], 0.0
    words = []
    for tok in toks:
        clean = alignmod.script_words(tok)
        d = 0.11 + 0.052 * len(re.sub(r"[^A-Za-z0-9]", "", tok))
        if clean:
            words.append({"w": clean[0], "start": round(t, 3), "end": round(t + d, 3), "matched": True})
            segs.append((t, d))
        t += d + 0.05
        if tok.endswith((",", ";", ":")):
            t += 0.22
        elif tok.endswith((".", "?", "!")):
            t += 0.42
    n = int((t + 0.1) * sr)
    y = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(7)
    for a, d in segs:
        i0, i1 = int(a * sr), int((a + d) * sr)
        k = np.arange(i1 - i0) / sr
        f0 = 105 + 18 * np.sin(2 * np.pi * 2.1 * k + a)
        ph = 2 * np.pi * np.cumsum(f0) / sr
        v = sum(np.sin(h * ph) / h for h in range(1, 14))
        env = np.sin(np.pi * np.clip(k / d, 0, 1)) ** 0.6
        y[i0:i1] += 0.2 * v * env * (0.75 + 0.25 * np.sin(2 * np.pi * 5.5 * k))
        y[i0:i1] += 0.02 * rng.standard_normal(i1 - i0) * env
    pcm = (np.clip(y, -1, 1) * 32767).astype("<i2")
    with wave.open(str(wav_path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
    return words


class GeminiTTSClient:
    def __init__(self):
        self.primaries, self.backup = load_keys()
        self.cursor = 0
        self.stats = {
            "cacheHits": 0,
            "apiCalls": 0,
            "keyRotations": 0,
            "usedBackup": False,
            "keysSucceeded": [],
            "errors": [],
        }

    def _call_once(self, key_label: str, api_key: str, model: str, text: str, voice: str, style: str):
        payload = {
            "model": model,
            "input": [
                {
                    "type": "text",
                    "text": text,
                    "annotations": [{"type": "speech_metadata", "style": style}],
                }
            ],
            "response_format": {"type": "audio"},
            "generation_config": {
                "speech_config": [{"language": "en-US", "voice": voice}]
            },
            "store": False,
        }
        url = f"https://generativelanguage.googleapis.com/v1beta/interactions?key={api_key}"
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=45) as resp:
            res = json.loads(resp.read().decode("utf-8"))
        b64 = extract_audio_b64(res)
        if not b64:
            raise RuntimeError(f"Empty audio payload from {model}")
        return base64.b64decode(b64)

    def _synthesize_once(self, text: str, voice: str, style: str, model: str) -> tuple[Path, float, list]:
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        cache_key = hashlib.sha256(
            json.dumps(
                {"v": 2, "model": model, "voice": voice, "style": style, "text": text},
                sort_keys=True,
            ).encode("utf-8")
        ).hexdigest()
        wav_path = CACHE_DIR / f"{cache_key}.wav"
        meta_path = CACHE_DIR / f"{cache_key}.json"

        if wav_path.exists() and meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.stats["cacheHits"] += 1
            return wav_path, float(meta["duration"]), meta.get("islands", [])

        if OFFLINE and not self.primaries and not self.backup:
            off_wav = CACHE_DIR / f"offline_{cache_key}.wav"
            words = offline_speech(text, off_wav)
            OFFLINE_WORDS[str(off_wav)] = words
            self.stats["cacheHits"] += 1
            return off_wav, wav_duration(off_wav), measure_speech_islands(off_wav)

        if not self.primaries and not self.backup:
            raise RuntimeError(
                "No Gemini API keys configured (GEMINI_API_KEY_1..6 or GEMINI_API_KEY)."
            )

        last_err = None
        if self.primaries:
            n = len(self.primaries)
            for attempt in range(n):
                idx = (self.cursor + attempt) % n
                label, key = self.primaries[idx]
                try:
                    self.stats["apiCalls"] += 1
                    raw_bytes = self._call_once(label, key, model, text, voice, style)
                    self.cursor = (idx + 1) % n
                    if label not in self.stats["keysSucceeded"]:
                        self.stats["keysSucceeded"].append(label)
                    return self._store(raw_bytes, wav_path, meta_path, model, voice, style)
                except urllib.error.HTTPError as e:
                    err_msg = f"{label}: HTTP {e.code}"
                    print(f"[voice] {err_msg}; rotating key", file=sys.stderr)
                    self.stats["errors"].append(err_msg)
                    self.stats["keyRotations"] += 1
                    last_err = err_msg
                    if e.code in (429, 500, 502, 503, 504):
                        time.sleep(0.35)
                except Exception as e:
                    err_msg = f"{label}: {type(e).__name__}"
                    print(f"[voice] {err_msg}; rotating key", file=sys.stderr)
                    self.stats["errors"].append(err_msg)
                    self.stats["keyRotations"] += 1
                    last_err = err_msg
                    time.sleep(0.5)

        if self.backup:
            print("[voice] All primary keys failed; trying backup key", file=sys.stderr)
            self.stats["usedBackup"] = True
            try:
                self.stats["apiCalls"] += 1
                raw_bytes = self._call_once("backup", self.backup, model, text, voice, style)
                if "backup" not in self.stats["keysSucceeded"]:
                    self.stats["keysSucceeded"].append("backup")
                return self._store(raw_bytes, wav_path, meta_path, model, voice, style)
            except urllib.error.HTTPError as e:
                last_err = f"backup: HTTP {e.code}"
                self.stats["errors"].append(last_err)
            except Exception as e:
                last_err = f"backup: {type(e).__name__}"
                self.stats["errors"].append(last_err)

        if last_err and "429" in last_err and model == DEFAULT_MODEL:
            alt_model = "gemini-3.8-flash-lite-tts"
            print(f"[voice] Cooling down 1.5s after 429 burst and retrying with {alt_model}", file=sys.stderr)
            time.sleep(1.5)
            for label, key in self.primaries:
                try:
                    self.stats["apiCalls"] += 1
                    raw_bytes = self._call_once(label, key, alt_model, text, voice, style)
                    if label not in self.stats["keysSucceeded"]:
                        self.stats["keysSucceeded"].append(label)
                    return self._store(raw_bytes, wav_path, meta_path, alt_model, voice, style)
                except Exception as e:
                    self.stats["keyRotations"] += 1
                    last_err = f"{label}({alt_model}): {type(e).__name__}"
            if self.backup:
                try:
                    self.stats["apiCalls"] += 1
                    raw_bytes = self._call_once("backup", self.backup, alt_model, text, voice, style)
                    return self._store(raw_bytes, wav_path, meta_path, alt_model, voice, style)
                except Exception as e:
                    last_err = f"backup({alt_model}): {type(e).__name__}"

        raise RuntimeError(
            f"Gemini TTS failed across all primary keys and backup ({last_err}). "
            "No robotic fallback allowed; holding back render."
        )

    def synthesize(self, *args, **kwargs):
        """Retry whole key rounds with growing cool-downs: per-minute quotas
        recover, so a long lesson waits instead of failing (run 50299037685)."""
        delays = [8, 15, 25, 40, 60, 60, 60, 60]
        for attempt in range(len(delays) + 1):
            try:
                calls_before = self.stats["apiCalls"]
                result = self._synthesize_once(*args, **kwargs)
                if self.stats["apiCalls"] > calls_before:
                    time.sleep(4)  # pace real API calls (not cache hits) to stay under per-minute quotas
                return result
            except RuntimeError as e:
                transient = ("429" in str(e)) or ("503" in str(e)) or ("500" in str(e))
                if not transient or attempt == len(delays):
                    raise
                print(f"[voice] all keys busy; cooling down {delays[attempt]}s (round {attempt + 1})", file=sys.stderr)
                time.sleep(delays[attempt])

    def _store(self, raw_bytes: bytes, wav_path: Path, meta_path: Path, model: str, voice: str, style: str):
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
            raw_path = Path(tf.name)
            tf.write(raw_bytes)
        try:
            trim_edges_and_normalize(raw_path, wav_path)
        finally:
            if raw_path.exists():
                raw_path.unlink()
        dur = wav_duration(wav_path)
        islands = measure_speech_islands(wav_path)
        meta_path.write_text(
            json.dumps(
                {"duration": dur, "islands": islands, "model": model, "voice": voice, "style": style}
            ),
            encoding="utf-8",
        )
        return wav_path, dur, islands


LEAD = {"noun": -0.20, "count": -0.05, "punch": 0.15}  # seconds relative to the word start (Appendix A 3.3)
FPS = 30.0

def find_word_index(words: list, anchor: str, nth: int = 1) -> int:
    toks = alignmod.script_words(anchor)
    if not toks:
        return -1
    seen = 0
    for i in range(len(words) - len(toks) + 1):
        if all(words[i + k]["w"] == toks[k] for k in range(len(toks))):
            seen += 1
            if seen == nth:
                return i
    return -1

def cue_spec(act: dict):
    c = act.get("cue")
    if c:
        return c.get("word"), int(c.get("nth", 1)), c.get("rule", "noun")
    if act.get("at"):
        return act["at"], 1, "noun"
    return None

def resolve_ratio_offset(ratio: float, duration: float, islands: list) -> float:
    ratio = max(0.0, min(1.0, ratio))
    if not islands:
        return round(ratio * duration, 3)
    total_speech = sum(b - a for a, b in islands)
    if total_speech <= 0:
        return round(ratio * duration, 3)
    target_speech = ratio * total_speech
    acc = 0.0
    for a, b in islands:
        span = b - a
        if acc + span >= target_speech:
            return round(a + (target_speech - acc), 3)
        acc += span
    return round(islands[-1][1], 3)


def resolve_anchor_offset(text: str, anchor: str, duration: float, islands: list) -> float:
    if not anchor:
        return 0.0
    m = re.search(re.escape(anchor), text, re.IGNORECASE)
    if not m:
        return 0.0
    prefix = re.sub(r"\s+", "", text[: m.start()])
    total = re.sub(r"\s+", "", text)
    ratio = len(prefix) / max(1, len(total))
    return resolve_ratio_offset(ratio, duration, islands)


def build_style(beat: dict, scene: dict) -> str:
    parts = [BASE_STYLE]
    delivery = beat.get("delivery") or scene.get("delivery")
    if delivery and delivery in DELIVERY_PRESETS:
        parts.append(DELIVERY_PRESETS[delivery])
    custom = beat.get("style") or scene.get("style")
    if custom:
        parts.append(custom)
    return " ".join(parts)


def generate(data: list, folder: Path, voice: str = DEFAULT_VOICE, model: str = DEFAULT_MODEL):
    folder.mkdir(parents=True, exist_ok=True)
    client = GeminiTTSClient()

    for i, scene in enumerate(data):
        if scene.get("slate"):  # silent chapter card: no narration, no words, just a held beat of the canvas
            scene.setdefault("actions", [])
            scene["seconds"] = math.ceil(max(float(scene.get("seconds", 1.8)), 1.5) * 30.0) / 30.0
            target = folder / f"{i}.wav"
            command("ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(scene["seconds"]), str(target))
            scene["alignment"] = {"source": "silent", "words": [], "cues": [], "unbound": []}
            scene.update(audio=str(target.relative_to("public")), subtitles=[], providers=[])
            continue
        beats = scene.get("beats") or [
            {"text": scene["narration"], "actions": list(range(len(scene["actions"])))}
        ]
        subtitles = []
        scene_words = []
        cues = []
        sources = set()
        assets = []
        providers = []
        beat_t, beat_w = {}, {}
        t = 0.18

        with tempfile.TemporaryDirectory() as tmp:
            for n, beat in enumerate(beats):
                text = beat["text"]
                pre_pause = float(beat.get("prePause", 0.0))
                if pre_pause > 0:
                    t += pre_pause

                style = build_style(beat, scene)
                beat_voice = beat.get("voice") or scene.get("voice") or voice
                beat_model = beat.get("ttsModel") or scene.get("ttsModel") or model

                cached_wav, length, islands = client.synthesize(text, beat_voice, style, beat_model)
                local_wav = Path(tmp) / f"{n}.wav"
                shutil.copyfile(cached_wav, local_wav)

                assets.append({"path": str(local_wav), "time": t})
                providers.append(f"gemini:{beat_model}:{beat_voice}")
                subtitles.append({"start": round(t, 3), "end": round(t + length, 3), "text": text})

                if str(cached_wav) in OFFLINE_WORDS:
                    words, source = OFFLINE_WORDS[str(cached_wav)], "offline"
                else:
                    words, source = alignmod.align_beat(local_wav, text, length)
                sources.add(source)
                beat_t[n], beat_w[n] = t, words
                for w in words:
                    scene_words.append({"w": w["w"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)})
                if scene.get("beats"):
                    beat_actions = beat.get("actions", [])
                    for j, index in enumerate(beat_actions):
                        act = scene["actions"][index]
                        if act.get("park"):
                            pi = find_word_index(words, act["park"]["word"], int(act["park"].get("nth", 1)))
                            if pi < 0:
                                raise SystemExit(f"Park word not found in beat: {act['park']['word']!r}")
                            act["parkAt"] = round(t + words[pi]["start"], 3)
                        spec = cue_spec(act)
                        if spec:
                            wi = find_word_index(words, spec[0], spec[1])
                            if wi < 0:
                                raise SystemExit(f"Cue word not found in beat: {spec[0]!r} in {text!r}")
                            t_word = t + words[wi]["start"]
                            start = max(0.0, t_word + LEAD.get(spec[2], LEAD["noun"]) + float(act.get("delay", 0.0)))
                            start = round(round(start * FPS) / FPS, 3)
                            act["start"] = start
                            cues.append({"scene": i, "action": index, "word": spec[0], "rule": spec[2], "tWord": round(t_word, 3), "start": start})
                            continue
                        if len(beat_actions) > 1:
                            offset = resolve_ratio_offset(j / len(beat_actions), length, islands)
                        else:
                            offset = 0.0
                        delay = float(act.get("delay", 0.0))
                        act["start"] = round(max(0.0, t + offset + delay), 3)

                t += length + float(beat.get("pause", 0.28))

            # word-bound keyframes (engine/keys.mjs): resolve every key cue to an absolute scene time
            for index, act in enumerate(scene["actions"]):
                if not act.get("keys"):
                    continue
                owner = next((nb for nb, b in enumerate(beats) if index in b.get("actions", [])), None)
                act["keyTimes"] = []
                for ki, k in enumerate(act["keys"]):
                    cue = k["cue"]
                    bn = int(cue.get("beat", owner if owner is not None else 0))
                    if bn not in beat_w:
                        raise SystemExit(f"Key cue beat {bn} does not exist in scene {i}")
                    wi = find_word_index(beat_w[bn], cue["word"], int(cue.get("nth", 1)))
                    if wi < 0:
                        raise SystemExit(f"Key cue word not found in beat {bn}: {cue['word']!r}")
                    rule = cue.get("rule", "noun")
                    t_word = beat_t[bn] + beat_w[bn][wi]["start"]
                    kt = max(0.0, t_word + LEAD.get(rule, LEAD["noun"]) + float(k.get("delay", 0.0)))
                    kt = round(round(kt * FPS) / FPS, 3)
                    act["keyTimes"].append({"t": kt, "set": k.get("set", {}), "dur": k.get("dur"), "ease": k.get("ease"), "sfx": k.get("sfx")})
                    cues.append({"scene": i, "action": index, "key": ki, "word": cue["word"], "rule": rule, "tWord": round(t_word, 3), "start": kt})

            scene["seconds"] = max(
                scene.get("seconds", 0),
                t + 0.40,
                max((a["start"] + a.get("seconds", 1.6) + 0.20 for a in scene["actions"]), default=0),
            )
            scene["seconds"] = math.ceil(scene["seconds"] * 30.0) / 30.0

            target = folder / f"{i}.wav"
            cmd = [
                "ffmpeg",
                "-nostdin",
                "-v",
                "error",
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=48000:cl=mono",
            ]
            for asset in assets:
                cmd.extend(["-i", asset["path"]])
            filters = [
                f"[{j+1}:a]adelay={round(a['time']*1000)}:all=1[d{j}]"
                for j, a in enumerate(assets)
            ]
            mixed = (
                "[0:a]"
                + "".join(f"[d{j}]" for j in range(len(assets)))
                + f"amix=inputs={len(assets)+1}:normalize=0[m]"
            )
            command(
                *cmd,
                "-filter_complex",
                ";".join(filters + [mixed]),
                "-map",
                "[m]",
                "-t",
                str(scene["seconds"]),
                str(target),
            )
            scene["alignment"] = {"source": "whisper" if sources == {"whisper"} else "estimate", "words": scene_words, "cues": cues,
                                  "unbound": [k for k, a in enumerate(scene["actions"]) if not cue_spec(a)]}
            scene.update(
                audio=str(target.relative_to("public")),
                subtitles=subtitles,
                providers=sorted(set(providers)),
            )

    return {"scenes": data, "voiceStats": client.stats}


if __name__ == "__main__":
    src, dest, slug, fmt = sys.argv[1:5]
    voice = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] else DEFAULT_VOICE
    model = sys.argv[6] if len(sys.argv) > 6 and sys.argv[6] else DEFAULT_MODEL
    data = json.loads(Path(src).read_text(encoding="utf-8"))
    output = generate(data, Path("public/generated") / slug / fmt, voice=voice, model=model)
    Path(dest).write_text(json.dumps(output), encoding="utf-8")
