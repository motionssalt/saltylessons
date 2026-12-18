import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("voice.py Fish Audio primary, streaming RIFF header, chunking, caching, Gemini fallback, and no robotic fallback", () => {
  const dir = mkdtempSync(join(tmpdir(), "salty-voice-test-"));
  try {
    const pyCheck = `
import base64, io, os, struct, sys, wave, shutil
from pathlib import Path
sys.path.insert(0, os.path.abspath("scripts"))
import voice

# Build a streaming-style WAV where RIFF and data chunk sizes are 0xFFFFFFFF (as Fish Audio returns)
pcm = struct.pack("<" + "h"*22050, *([600]*22050))
fmt = struct.pack("<HHIIHH", 1, 1, 44100, 88200, 2, 16)
stream_wav = b"RIFF" + struct.pack("<I", 0xFFFFFFFF) + b"WAVEfmt " + struct.pack("<I", 16) + fmt + b"data" + struct.pack("<I", 0xFFFFFFFF) + pcm

ch, sr, sw, parsed_pcm = voice.parse_wav_pcm(stream_wav)
assert (ch, sr, sw, len(parsed_pcm)) == (1, 44100, 2, len(pcm))

# Chunking must never cut a sentence mid-way
long_text = "First sentence is short. Second sentence explains something important. Third sentence wraps it up clearly."
chunks = voice.chunk_text(long_text, max_chars=70)
assert len(chunks) >= 2 and all(c.endswith(".") for c in chunks), chunks

# Tag formatting keeps spoken words verbatim and maps delivery notes
tagged = voice.format_fish_chunk("Watch the curve.", delivery="pre_reveal", add_break=True)
assert tagged == "[curious] Watch the curve. [break]", tagged

# Forbidden paid models must fail immediately
try:
    voice.FishAudioClient(api_key="test").synthesize("Hello", model="s3-pro")
    assert False, "Expected ValueError for paid s3-pro"
except ValueError:
    pass

# Patch ffmpeg command and sleep for fast deterministic test
voice.CACHE_DIR = Path(${JSON.stringify(join(dir, "cache"))})
voice.time.sleep = lambda s: None
def fake_cmd(*args):
    if args and args[0] == "ffmpeg":
        src = args[args.index("-i") + 1]
        shutil.copyfile(src, args[-1])
voice.command = fake_cmd

fish_calls = []
def fake_fish_call(self, tagged_text, reference_id, model, speed, timeout=45.0):
    fish_calls.append((tagged_text, reference_id, model, speed))
    if len(fish_calls) == 1:
        raise voice.urllib.error.HTTPError("http://x", 429, "concurrency_exceeded", {"x-fish-error-code": "concurrency_exceeded"}, None)
    return stream_wav

voice.FishAudioClient._call_chunk = fake_fish_call
os.environ["FISH_AUDIO_API_KEY"] = "fish-test-key"

fish = voice.FishAudioClient(api_key="fish-test-key")
p1, d1, _ = fish.synthesize("Why does it turn? Watch closely.", voice="adrian", delivery="hook")
assert len(fish_calls) == 2  # 1 retry on 429 + 1 success
assert fish_calls[1][1] == voice.FISH_VOICES["adrian"]["id"]
assert fish_calls[1][2] == "s3-pro-free"

# Second run hits hash cache with ZERO API calls
prev = len(fish_calls)
p2, d2, _ = fish.synthesize("Why does it turn? Watch closely.", voice="adrian", delivery="hook")
assert len(fish_calls) == prev and p1 == p2 and fish.stats["cacheHits"] == 1

# Different voice alias changes cache key
p3, _, _ = fish.synthesize("Why does it turn? Watch closely.", voice="sarah", delivery="hook")
assert p3 != p1 and fish_calls[-1][1] == voice.FISH_VOICES["sarah"]["id"]

# Now test VoiceProvider fallback: Fish fails (401) -> Gemini rotates keys 1..6 then backup
buf = io.BytesIO()
with wave.open(buf, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000)
    w.writeframes(struct.pack("<" + "h"*7200, *([500]*7200)))
wav_b64 = base64.b64encode(buf.getvalue()).decode()

def fish_401(self, tagged_text, reference_id, model, speed, timeout=45.0):
    raise voice.urllib.error.HTTPError("http://x", 401, "unauthorized", {}, None)
voice.FishAudioClient._call_chunk = fish_401

gem_calls = []
def fake_gem_call(self, label, api_key, model, text, style_voice, style):
    gem_calls.append((label, text, style_voice, style))
    if label in ("key_1", "key_2", "key_3", "key_4", "key_5", "key_6"):
        raise voice.urllib.error.HTTPError("http://x", 429, "rate", {}, None)
    return base64.b64decode(wav_b64)
voice.GeminiTTSClient._call_once = fake_gem_call
os.environ.update({
    "GEMINI_API_KEY_1": "k1", "GEMINI_API_KEY_2": "k2", "GEMINI_API_KEY_3": "k3",
    "GEMINI_API_KEY_4": "k4", "GEMINI_API_KEY_5": "k5", "GEMINI_API_KEY_6": "k6",
    "GEMINI_API_KEY_BACKUP": "kb",
})
vp = voice.VoiceProvider(fish_client=voice.FishAudioClient(api_key="fish-test-key"))
pw, dw, _, tag = vp.synthesize_beat("Fallback check", "adrian", "Warm", "explain", "s3-pro-free")
assert tag.startswith("gemini:") and [x[0] for x in gem_calls] == ["key_1","key_2","key_3","key_4","key_5","key_6","backup"]

# Both fail -> RuntimeError, never robotic fallback
def fail_gem(self, label, api_key, model, text, style_voice, style):
    raise voice.urllib.error.HTTPError("http://x", 503, "down", {}, None)
voice.GeminiTTSClient._call_once = fail_gem
try:
    vp.synthesize_beat("Should fail", "adrian", "Warm", "explain", "s3-pro-free")
    assert False, "Expected RuntimeError"
except RuntimeError as e:
    assert "No robotic fallback allowed" in str(e)

print("VOICE_PY_UNIT_OK")
`;
    const out = execFileSync("python3", ["-c", pyCheck], { encoding: "utf8" });
    assert.match(out, /VOICE_PY_UNIT_OK/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
