import base64
import hashlib
import json
import math
import os
import random
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import align as alignmod

FISH_TTS_URL = os.environ.get("FISH_AUDIO_TTS_URL", "https://api.fish.audio/v1/tts")
FISH_DEFAULT_MODEL = "s3-pro-free"
FISH_FORBIDDEN_MODELS = {"s3-pro", "drama-3"}
FISH_VOICES = {
    "adrian": {"id": "bf322df2096a46f18c579d0baa36f41d", "speed": 0.90, "role": "male"},
    "sarah":  {"id": "933563129e564b19a115bedd57b7406a", "speed": 0.86, "role": "female"},
}
FISH_DEFAULT_VOICE = "adrian"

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

DELIVERY_FISH_TAGS = {
    "hook": "[curious]",
    "obstacle": "[curious]",
    "story": "[calm]",
    "explain": "[calm]",
    "hard_step": "[calm]",
    "pre_reveal": "[curious]",
    "reveal": "[confident]",
    "practice": "[calm]",
    "recap": "[satisfied]",
}


def command(*args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / float(w.getframerate())


def parse_wav_pcm(raw_bytes: bytes) -> tuple[int, int, int, bytes]:
    """Parse WAV bytes even when streaming HTTP sets RIFF/data chunk size to 0xFFFFFFFF."""
    if len(raw_bytes) < 44 or raw_bytes[:4] != b"RIFF" or raw_bytes[8:12] != b"WAVE":
        raise ValueError("Invalid WAV header")
    pos = 12
    channels, sample_rate, sampwidth = 1, 44100, 2
    pcm = b""
    while pos + 8 <= len(raw_bytes):
        cid = raw_bytes[pos : pos + 4]
        csize = struct.unpack("<I", raw_bytes[pos + 4 : pos + 8])[0]
        pos += 8
        if cid == b"fmt " and pos + 16 <= len(raw_bytes):
            _, channels, sample_rate, _, _, bits = struct.unpack("<HHIIHH", raw_bytes[pos : pos + 16])
            sampwidth = max(1, bits // 8)
            pos += csize + (csize & 1)
        elif cid == b"data":
            if csize == 0xFFFFFFFF or pos + csize > len(raw_bytes):
                pcm = raw_bytes[pos:]
            else:
                pcm = raw_bytes[pos : pos + csize]
            break
        else:
            pos += csize + (csize & 1)
    frame_bytes = channels * sampwidth
    if frame_bytes > 0:
        pcm = pcm[: (len(pcm) // frame_bytes) * frame_bytes]
    return channels, sample_rate, sampwidth, pcm


def write_wav_bytes(path: Path, channels: int, sample_rate: int, sampwidth: int, pcm: bytes):
    with wave.open(str(path), "wb") as wo:
        wo.setnchannels(channels)
        wo.setsampwidth(sampwidth)
        wo.setframerate(sample_rate)
        wo.writeframes(pcm)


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
    raw_bytes = raw_wav.read_bytes()
    try:
        channels, sr, sampwidth, pcm = parse_wav_pcm(raw_bytes)
    except Exception:
        channels, sr, sampwidth, pcm = 1, 44100, 2, b""

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        trimmed_path = Path(tf.name)
    try:
        if pcm and sampwidth == 2:
            nf = len(pcm) // (2 * channels)
            samples = struct.unpack(f"<{nf * channels}h", pcm)
            if channels > 1:
                samples = samples[::channels]
            win = max(1, int(sr * 0.01))
            rms = [
                math.sqrt(sum(s * s for s in samples[i : i + win]) / win)
                for i in range(0, len(samples) - win + 1, win)
            ]
            active = [i for i, r in enumerate(rms) if r > 120]
            if active:
                s_idx = max(0, active[0] * win - int(sr * 0.045))
                e_idx = min(nf, (active[-1] + 1) * win + int(sr * 0.06))
                sliced = pcm[s_idx * 2 * channels : e_idx * 2 * channels]
                write_wav_bytes(trimmed_path, channels, sr, sampwidth, sliced)
            else:
                write_wav_bytes(trimmed_path, channels, sr, sampwidth, pcm)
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
            "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=9",
            "-ar",
            "48000",
            "-ac",
            "1",
            str(out_wav),
        )
    finally:
        if trimmed_path.exists():
            trimmed_path.unlink()


def resolve_fish_voice(voice: str | None) -> tuple[str, str, float]:
    """Return (alias, reference_id, base_speed) strictly from voices/VOICES.json (adrian or sarah)."""
    v = (voice or "").strip()
    if not v or v.lower() == "charon":
        v = FISH_DEFAULT_VOICE
    low = v.lower()
    voices_path = Path(__file__).resolve().parent.parent / "voices" / "VOICES.json"
    if voices_path.exists():
        doc = json.loads(voices_path.read_text())
        for c in doc.get("voices", []):
            if low == c["voice"].lower() or low == c["reference_id"].lower():
                return c["voice"], c["reference_id"], float(c.get("default_speed", 0.88))
    if low in FISH_VOICES:
        cfg = FISH_VOICES[low]
        return low, cfg["id"], cfg["speed"]
    raise ValueError(
        f"Voice {voice!r} is not allowed. SaltyLessons uses only the two signature voices: {sorted(FISH_VOICES)} (see voices/VOICES.json)."
    )


def chunk_text(text: str, max_chars: int = 500) -> list[str]:
    """Split long text on natural sentence boundaries (never mid-sentence unless one sentence > max_chars)."""
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []
    if len(clean) <= max_chars:
        return [clean]
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", clean) if s.strip()]
    chunks: list[str] = []
    cur = ""
    for sent in sentences:
        if len(sent) > max_chars:
            if cur:
                chunks.append(cur)
                cur = ""
            clauses = [c.strip() for c in re.split(r"(?<=[,;:])\s+", sent) if c.strip()]
            sub = ""
            for cl in clauses:
                if len(sub) + len(cl) + 1 <= max_chars:
                    sub = f"{sub} {cl}".strip()
                else:
                    if sub:
                        chunks.append(sub)
                    if len(cl) <= max_chars:
                        sub = cl
                    else:
                        words = cl.split(" ")
                        wbuf = ""
                        for w in words:
                            if len(wbuf) + len(w) + 1 <= max_chars:
                                wbuf = f"{wbuf} {w}".strip()
                            else:
                                if wbuf:
                                    chunks.append(wbuf)
                                wbuf = w
                        sub = wbuf
            if sub:
                chunks.append(sub)
            continue
        if not cur:
            cur = sent
        elif len(cur) + 1 + len(sent) <= max_chars:
            cur = f"{cur} {sent}"
        else:
            chunks.append(cur)
            cur = sent
    if cur:
        chunks.append(cur)
    return chunks


def format_fish_chunk(chunk: str, delivery: str | None = None, custom_tags: str | list | tuple | None = None, add_break: bool = False) -> str:
    tags = []
    if delivery and delivery in DELIVERY_FISH_TAGS:
        tags.append(DELIVERY_FISH_TAGS[delivery])
    if custom_tags:
        if isinstance(custom_tags, (list, tuple)):
            raw_tags = " ".join(str(x) for x in custom_tags if x is not None)
        else:
            raw_tags = str(custom_tags)
        for t in re.findall(r"\[[a-zA-Z0-9\s_-]{1,32}\]", raw_tags):
            if t not in tags:
                tags.append(t)
    prefix = (" ".join(tags) + " ") if tags else ""
    body = f"{prefix}{chunk}".strip()
    if add_break and not body.endswith("[break]") and not body.endswith("[long-break]"):
        body = f"{body} [break]"
    return body


def compute_fish_speed(base_speed: float, delivery: str | None = None) -> float:
    s = base_speed
    if delivery == "hard_step":
        s = base_speed * 0.93
    elif delivery == "hook":
        s = min(0.95, base_speed * 1.04)
    elif delivery == "pre_reveal":
        s = base_speed * 0.96
    return round(max(0.78, min(1.02, s)), 3)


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
    """PREVIEW ONLY (SALTY_OFFLINE_TTS=1, used when no TTS key is reachable): speech-like audio with exact word times.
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


class FishAudioClient:
    def __init__(self, api_key: str | None = None, max_concurrency: int = 2):
        self.api_key = (api_key if api_key is not None else os.environ.get("FISH_AUDIO_API_KEY", "")).strip()
        self.sem = threading.Semaphore(max(1, min(max_concurrency, 3)))
        self.stats = {
            "provider": "fish",
            "cacheHits": 0,
            "apiCalls": 0,
            "retries": 0,
            "chunks": 0,
            "errors": [],
        }

    def _call_chunk(self, tagged_text: str, reference_id: str, model: str, speed: float, timeout: float = 45.0) -> bytes:
        if model in FISH_FORBIDDEN_MODELS:
            raise ValueError(f"Paid Fish Audio model {model!r} is forbidden; use {FISH_DEFAULT_MODEL!r}.")
        payload = {
            "text": tagged_text,
            "reference_id": reference_id,
            "format": "wav",
            "sample_rate": 44100,
            "normalize": True,
            "language": "en",
            "prosody": {"speed": speed, "volume": 0},
        }
        req = urllib.request.Request(
            FISH_TTS_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "model": model,
                "User-Agent": "SaltyLessons/1.0",
            },
            method="POST",
        )
        with self.sem:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()

    def _call_chunk_with_retry(self, tagged_text: str, reference_id: str, model: str, speed: float) -> bytes:
        max_attempts = 6
        last_err = None
        for attempt in range(max_attempts):
            try:
                self.stats["apiCalls"] += 1
                return self._call_chunk(
                    tagged_text,
                    reference_id,
                    model,
                    speed,
                    timeout=max(45.0, 20.0 + len(tagged_text) * 0.12),
                )
            except urllib.error.HTTPError as e:
                code = e.code
                retry_after = e.headers.get("Retry-After") if e.headers else None
                err_code = e.headers.get("x-fish-error-code", "") if e.headers else ""
                last_err = f"HTTP {code} ({err_code or 'error'})"
                self.stats["errors"].append(last_err)
                if code in (400, 401, 402, 403, 404, 415):
                    raise RuntimeError(f"Fish Audio non-retryable error: {last_err}") from e
                if attempt == max_attempts - 1:
                    break
                delay = float(retry_after) if retry_after and retry_after.isdigit() else (1.5 * (2 ** attempt))
                delay = min(45.0, delay + random.uniform(0.1, 0.8))
                self.stats["retries"] += 1
                print(f"[voice:fish] {last_err}; retrying in {delay:.1f}s (attempt {attempt + 1}/{max_attempts})", file=sys.stderr)
                time.sleep(delay)
            except Exception as e:
                last_err = f"{type(e).__name__}: {e}"
                self.stats["errors"].append(last_err)
                if attempt == max_attempts - 1:
                    break
                delay = min(45.0, 1.5 * (2 ** attempt) + random.uniform(0.1, 0.8))
                self.stats["retries"] += 1
                print(f"[voice:fish] {last_err}; retrying in {delay:.1f}s (attempt {attempt + 1}/{max_attempts})", file=sys.stderr)
                time.sleep(delay)
        raise RuntimeError(f"Fish Audio failed after {max_attempts} attempts ({last_err})")

    def synthesize(
        self,
        text: str,
        voice: str = FISH_DEFAULT_VOICE,
        delivery: str | None = None,
        custom_tags: str | None = None,
        model: str = FISH_DEFAULT_MODEL,
        add_break: bool = False,
    ) -> tuple[Path, float, list]:
        if OFFLINE:
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            key = hashlib.sha256(json.dumps({"v": 3, "offline": True, "voice": voice, "text": text}, sort_keys=True).encode()).hexdigest()
            wav_path = CACHE_DIR / f"{key}.wav"
            OFFLINE_WORDS[str(wav_path)] = offline_speech(text, wav_path)
            return wav_path, wav_duration(wav_path), measure_speech_islands(wav_path)

        if not self.api_key:
            raise RuntimeError("FISH_AUDIO_API_KEY is not configured.")
        if model in FISH_FORBIDDEN_MODELS:
            raise ValueError(f"Paid Fish Audio model {model!r} is forbidden; use {FISH_DEFAULT_MODEL!r}.")

        voice_alias, ref_id, base_speed = resolve_fish_voice(voice)
        speed = compute_fish_speed(base_speed, delivery)
        chunks = chunk_text(text)
        tagged_chunks = [
            format_fish_chunk(
                c,
                delivery=delivery,
                custom_tags=custom_tags,
                add_break=(add_break and idx == len(chunks) - 1),
            )
            for idx, c in enumerate(chunks)
        ]

        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        cache_key = hashlib.sha256(
            json.dumps(
                {
                    "v": 3,
                    "provider": "fish",
                    "model": model,
                    "voice": ref_id,
                    "speed": speed,
                    "chunks": tagged_chunks,
                },
                sort_keys=True,
            ).encode("utf-8")
        ).hexdigest()
        wav_path = CACHE_DIR / f"{cache_key}.wav"
        meta_path = CACHE_DIR / f"{cache_key}.json"
        if wav_path.exists() and meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.stats["cacheHits"] += 1
            return wav_path, float(meta["duration"]), meta["islands"]

        pcm_parts = []
        sr_out, ch_out, sw_out = 44100, 1, 2
        gap_pcm = b"\x00" * (int(44100 * 0.075) * 2)  # 75 ms natural inter-chunk pause
        for idx, tchunk in enumerate(tagged_chunks):
            self.stats["chunks"] += 1
            raw_bytes = self._call_chunk_with_retry(tchunk, ref_id, model, speed)
            ch, sr, sw, pcm = parse_wav_pcm(raw_bytes)
            sr_out, ch_out, sw_out = sr, ch, sw
            if idx > 0 and pcm:
                pcm_parts.append(b"\x00" * (int(sr * 0.075) * ch * sw))
            pcm_parts.append(pcm)
            if idx < len(tagged_chunks) - 1:
                time.sleep(0.25)

        joined_pcm = b"".join(pcm_parts)
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
            raw_path = Path(tf.name)
        try:
            write_wav_bytes(raw_path, ch_out, sr_out, sw_out, joined_pcm)
            trim_edges_and_normalize(raw_path, wav_path)
        finally:
            if raw_path.exists():
                raw_path.unlink()

        dur = wav_duration(wav_path)
        islands = measure_speech_islands(wav_path)
        meta_path.write_text(
            json.dumps(
                {
                    "duration": dur,
                    "islands": islands,
                    "provider": "fish",
                    "model": model,
                    "voice": voice_alias,
                    "reference_id": ref_id,
                    "speed": speed,
                    "tags": tagged_chunks,
                }
            ),
            encoding="utf-8",
        )
        return wav_path, dur, islands


class GeminiTTSClient:
    def __init__(self):
        self.primaries, self.backup = load_keys()
        self.cursor = 0
        self.stats = {
            "provider": "gemini",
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
            return wav_path, float(meta["duration"]), meta["islands"]

        if OFFLINE:
            OFFLINE_WORDS[str(wav_path)] = offline_speech(text, wav_path)
            return wav_path, wav_duration(wav_path), measure_speech_islands(wav_path)

        if not self.primaries and not self.backup:
            raise RuntimeError(
                "No Gemini TTS API keys configured (GEMINI_API_KEY_1..6 or GEMINI_API_KEY)."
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
        delays = [8, 15, 25, 40, 60, 60, 60, 60]
        for attempt in range(len(delays) + 1):
            try:
                calls_before = self.stats["apiCalls"]
                result = self._synthesize_once(*args, **kwargs)
                if self.stats["apiCalls"] > calls_before:
                    time.sleep(4)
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


class VoiceProvider:
    """Unified voice interface: Fish Audio (s3-pro-free) primary, Gemini TTS rotation fallback, never silent robotic."""

    def __init__(self, fish_client=None, gemini_client=None):
        self.fish = fish_client or FishAudioClient()
        self.gemini = gemini_client or GeminiTTSClient()

    @property
    def stats(self):
        return {"fish": self.fish.stats, "gemini": self.gemini.stats}

    def synthesize_beat(self, text: str, voice: str, style: str, delivery: str | None, model: str, custom_tags: str | None = None, add_break: bool = False):
        if OFFLINE:
            wav_path, dur, islands = self.fish.synthesize(text, voice=voice, delivery=delivery, custom_tags=custom_tags)
            return wav_path, dur, islands, f"offline:{voice or FISH_DEFAULT_VOICE}"

        want_gemini = bool(model and model.startswith("gemini-"))
        fish_err = None
        if not want_gemini and self.fish.api_key:
            fish_model = model if model == FISH_DEFAULT_MODEL else FISH_DEFAULT_MODEL
            if model and model in FISH_FORBIDDEN_MODELS:
                raise ValueError(f"Paid Fish Audio model {model!r} is forbidden; use {FISH_DEFAULT_MODEL!r}.")
            try:
                wav_path, dur, islands = self.fish.synthesize(
                    text,
                    voice=voice,
                    delivery=delivery,
                    custom_tags=custom_tags,
                    model=fish_model,
                    add_break=add_break,
                )
                alias, _, _ = resolve_fish_voice(voice)
                return wav_path, dur, islands, f"fish:{fish_model}:{alias}"
            except Exception as e:
                fish_err = f"{type(e).__name__}: {e}"
                if fish_err not in self.fish.stats["errors"]:
                    self.fish.stats["errors"].append(fish_err)
                print(f"[voice] Fish Audio failed ({fish_err}); falling back to Gemini TTS", file=sys.stderr)
        elif not want_gemini and not self.fish.api_key:
            fish_err = "FISH_AUDIO_API_KEY missing"
            print("[voice] FISH_AUDIO_API_KEY missing; falling back to Gemini TTS", file=sys.stderr)

        gemini_model = model if (model and model.startswith("gemini-")) else DEFAULT_MODEL
        gemini_voice = voice if voice and voice[0].isupper() and not re.fullmatch(r"[0-9a-fA-F]{32}", voice) else DEFAULT_VOICE
        try:
            wav_path, dur, islands = self.gemini.synthesize(text, gemini_voice, style, gemini_model)
            return wav_path, dur, islands, f"gemini:{gemini_model}:{gemini_voice}"
        except Exception as ge:
            raise RuntimeError(
                f"All voice providers failed (Fish: {fish_err}; Gemini: {ge}). "
                "No robotic fallback allowed; holding back render."
            ) from ge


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


def generate(data: list, folder: Path, voice: str = FISH_DEFAULT_VOICE, model: str = FISH_DEFAULT_MODEL):
    folder.mkdir(parents=True, exist_ok=True)
    provider = VoiceProvider()

    for i, scene in enumerate(data):
        if scene.get("slate"):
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

                delivery = beat.get("delivery") or scene.get("delivery")
                style = build_style(beat, scene)
                beat_voice = beat.get("voice") or scene.get("voice") or voice or FISH_DEFAULT_VOICE
                beat_model = beat.get("ttsModel") or scene.get("ttsModel") or model or FISH_DEFAULT_MODEL

                cached_wav, length, islands, prov_tag = provider.synthesize_beat(
                    text,
                    voice=beat_voice,
                    style=style,
                    delivery=delivery,
                    model=beat_model,
                    custom_tags=beat.get("fishTags"),
                    add_break=(delivery == "pre_reveal"),
                )
                local_wav = Path(tmp) / f"{n}.wav"
                shutil.copyfile(cached_wav, local_wav)

                assets.append({"path": str(local_wav), "time": t})
                providers.append(prov_tag)
                subtitles.append({"start": round(t, 3), "end": round(t + length, 3), "text": text})

                if str(cached_wav) in OFFLINE_WORDS:
                    words, source = OFFLINE_WORDS[str(cached_wav)], "offline"
                else:
                    try:
                        words, source = alignmod.align_beat(local_wav, text, length)
                    except RuntimeError as align_err:
                        if "matched only" in str(align_err) and Path(cached_wav).exists():
                            try:
                                Path(cached_wav).unlink()
                            except OSError:
                                pass
                            print(f"VOICE-RETRY: alignment failed ({align_err}); evicted cached WAV and retrying TTS once", file=sys.stderr)
                            cached_wav, length, islands, prov_tag = provider.synthesize_beat(
                                text,
                                voice=beat_voice,
                                style=style,
                                delivery=delivery,
                                model=beat_model,
                                custom_tags=beat.get("fishTags"),
                                add_break=(delivery == "pre_reveal"),
                            )
                            shutil.copyfile(cached_wav, local_wav)
                            words, source = alignmod.align_beat(local_wav, text, length)
                            assets[-1] = {"path": str(local_wav), "time": t}
                            providers[-1] = prov_tag
                            subtitles[-1] = {"start": round(t, 3), "end": round(t + length, 3), "text": text}
                        else:
                            raise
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
                t += length + float(beat.get("pause", 0.35))

            if not scene.get("beats"):
                for act in scene["actions"]:
                    spec = cue_spec(act)
                    if spec:
                        wi = find_word_index(words, spec[0], spec[1])
                        if wi < 0:
                            raise SystemExit(f"Cue word not found in narration: {spec[0]!r}")
                        t_word = 0.18 + words[wi]["start"]
                        start = max(0.0, t_word + LEAD.get(spec[2], LEAD["noun"]) + float(act.get("delay", 0.0)))
                        start = round(round(start * FPS) / FPS, 3)
                        act["start"] = start
                        cues.append({"scene": i, "action": scene["actions"].index(act), "word": spec[0], "rule": spec[2], "tWord": round(t_word, 3), "start": start})
                    elif act.get("at"):
                        anchor_off = resolve_anchor_offset(scene["narration"], act["at"], length, islands)
                        act["start"] = round(max(0.0, 0.18 + anchor_off + float(act.get("delay", 0.0))), 3)

            for act_idx, act in enumerate(scene["actions"]):
                raw_keys = act.get("keys") or []
                resolved_keys = []
                for k in raw_keys:
                    kc = k.get("cue")
                    delay_k = float(k.get("delay", 0.0))
                    if kc:
                        bn = kc.get("beat")
                        if bn is None:
                            bn = next((bi for bi, bt in enumerate(beats) if act_idx in bt.get("actions", [])), 0)
                        ki = find_word_index(beat_w[bn], kc["word"], int(kc.get("nth", 1)))
                        if ki < 0:
                            raise SystemExit(f"Key cue word not found in beat {bn}: {kc['word']!r}")
                        tw = beat_t[bn] + beat_w[bn][ki]["start"]
                        kt = max(0.0, tw + LEAD.get(kc.get("rule", "count"), LEAD["count"]) + delay_k)
                        k["t"] = round(round(kt * FPS) / FPS, 3)
                        cues.append({"scene": i, "action": act_idx, "key": dict(k), "word": kc["word"], "rule": kc.get("rule", "count"), "tWord": round(tw, 3), "start": k["t"]})
                    elif k.get("t") is not None:
                        k["t"] = round(round(max(0.0, float(k["t"]) + delay_k) * FPS) / FPS, 3)
                    else:
                        continue
                    resolved_keys.append({
                        "t": k["t"],
                        "set": k.get("set") or {},
                        **({"dur": k["dur"]} if "dur" in k else {}),
                        **({"ease": k["ease"]} if "ease" in k else {}),
                        **({"sfx": k["sfx"]} if "sfx" in k else {}),
                    })
                if resolved_keys:
                    act["keyTimes"] = resolved_keys

            scene["seconds"] = max(
                scene.get("seconds", 0),
                t + 0.40,
                max((a["start"] + a.get("seconds", 1.6) + 0.20 for a in scene["actions"]), default=0),
                max(
                    (float(kt["t"]) + float(kt.get("dur", 0.55)) + 0.25 for a in scene["actions"] for kt in (a.get("keyTimes") or [])),
                    default=0,
                ),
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
            scene["alignment"] = {
                "source": "whisper" if sources == {"whisper"} else ("offline" if sources == {"offline"} else "estimate"),
                "words": scene_words,
                "cues": cues,
                "unbound": [k for k, a in enumerate(scene["actions"]) if not cue_spec(a)],
            }
            scene.update(
                audio=str(target.relative_to("public")),
                subtitles=subtitles,
                providers=sorted(set(providers)),
            )
    return {"scenes": data, "voiceStats": provider.stats}


if __name__ == "__main__":
    src, dest, slug, fmt = sys.argv[1:5]
    voice = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] else FISH_DEFAULT_VOICE
    model = sys.argv[6] if len(sys.argv) > 6 and sys.argv[6] else FISH_DEFAULT_MODEL
    data = json.loads(Path(src).read_text(encoding="utf-8"))
    output = generate(data, Path("public/generated") / slug / fmt, voice=voice, model=model)
    Path(dest).write_text(json.dumps(output), encoding="utf-8")
