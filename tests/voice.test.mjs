import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("voice.py rotates keys 1..6, uses backup only after all 6 fail, caches by hash, and never falls back to robotic TTS", () => {
  const dir = mkdtempSync(join(tmpdir(), "salty-voice-test-"));
  try {
    const pyCheck = `
import base64, io, os, struct, sys, wave
from pathlib import Path

sys.path.insert(0, os.path.abspath("scripts"))
import voice

buf = io.BytesIO()
with wave.open(buf, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000)
    w.writeframes(struct.pack("<" + "h"*7200, *([500]*7200)))
wav_b64 = base64.b64encode(buf.getvalue()).decode()

calls = []
def fake_call(self, label, api_key, model, text, style_voice, style):
    calls.append((label, text, style_voice, style))
    if label in ("key_1", "key_2", "key_3", "key_4", "key_5", "key_6"):
        raise voice.urllib.error.HTTPError("http://x", 429, "rate", {}, None)
    return base64.b64decode(wav_b64)

voice.GeminiTTSClient._call_once = fake_call
voice.CACHE_DIR = Path(${JSON.stringify(join(dir, "cache"))})
voice.time.sleep = lambda s: None
import shutil
def fake_cmd(*args):
    if args and args[0] == "ffmpeg":
        src = args[args.index("-i") + 1]
        shutil.copyfile(src, args[-1])
voice.command = fake_cmd

os.environ.update({
    "GEMINI_API_KEY_1": "k1", "GEMINI_API_KEY_2": "k2", "GEMINI_API_KEY_3": "k3",
    "GEMINI_API_KEY_4": "k4", "GEMINI_API_KEY_5": "k5", "GEMINI_API_KEY_6": "k6",
    "GEMINI_API_KEY_BACKUP": "kb",
})

c = voice.GeminiTTSClient()
p1, d1, _ = c.synthesize("Hello world", "Charon", "Warm", "gemini-3.8-flash-tts")
assert [x[0] for x in calls] == ["key_1","key_2","key_3","key_4","key_5","key_6","backup"], calls
assert c.stats["usedBackup"] is True

prev_calls = len(calls)
p2, d2, _ = c.synthesize("Hello world", "Charon", "Warm", "gemini-3.8-flash-tts")
assert len(calls) == prev_calls and p1 == p2 and c.stats["cacheHits"] == 1

c.synthesize("Hello world", "Charon", "Energetic", "gemini-3.8-flash-tts")
assert len(calls) > prev_calls

def fail_all(self, label, api_key, model, text, style_voice, style):
    raise voice.urllib.error.HTTPError("http://x", 503, "down", {}, None)
voice.GeminiTTSClient._call_once = fail_all
try:
    c.synthesize("New line", "Charon", "Warm", "gemini-3.8-flash-tts")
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
