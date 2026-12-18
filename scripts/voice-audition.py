"""Audition Fish Audio voices on one maths passage, measure them, write voices/audition.json + samples.
Run on CI only (needs FISH_AUDIO_API_KEY). Never prints the key."""
import json, os, re, sys, subprocess, urllib.request, wave, struct, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice as V

PASSAGE = ("Here is a question. What is the slope of the line through two and three, and six and eleven? "
           "[break] Take your time. [break] The key step is rise over run. Subtract the heights, eleven minus three, "
           "which is eight, then subtract the positions, six minus two, which is four. Eight divided by four gives a slope of two.")
STYLES = {"calm": "[calm] ", "curious": "[curious] ", "confident": "[confident] "}
OUT = Path("out/audition"); OUT.mkdir(parents=True, exist_ok=True)
key = os.environ["FISH_AUDIO_API_KEY"].strip()

def list_voices():
    url = "https://api.fish.audio/model?page_size=40&page_number=1&language=en&sort_by=task_count&tag=" 
    out = []
    for tag in ("teacher", "narrator", "education", ""):
        try:
            req = urllib.request.Request(url + tag, headers={"Authorization": f"Bearer {key}", "User-Agent": "SaltyLessons/1.0"})
            d = json.load(urllib.request.urlopen(req, timeout=30))
            for it in d.get("items", []):
                out.append({"id": it["_id"], "title": it.get("title", ""), "tags": it.get("tags", []), "likes": it.get("like_count", 0)})
        except Exception as e:
            print("list failed", tag, type(e).__name__)
    seen, uniq = set(), []
    for v in out:
        if v["id"] not in seen: seen.add(v["id"]); uniq.append(v)
    return uniq

def synth(text, ref, speed):
    c = V.FishAudioClient(key)
    raw = c._call_chunk(text, ref, V.FISH_DEFAULT_MODEL, speed, timeout=90)
    return raw

def to_wav(raw, path):
    ch, sr, sw, pcm = V.parse_wav_pcm(raw)
    tmp = path.with_suffix(".raw.wav"); V.write_wav_bytes(tmp, ch, sr, sw, pcm)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",str(tmp),"-af","highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=9","-ar","48000","-ac","1",str(path)],check=True)
    tmp.unlink()

def pitch_stats(path):
    import numpy as np
    from scipy.io import wavfile
    sr, y = wavfile.read(path); y = y.astype("float32")/32768
    f = 1024*2; hop = 512; ps = []
    for i in range(0, len(y)-f, hop*4):
        w = y[i:i+f]
        if np.sqrt((w**2).mean()) < 0.02: continue
        ac = np.correlate(w, w, "full")[f-1:]
        lo, hi = int(sr/400), int(sr/70)
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.35*ac[0]: ps.append(sr/k)
    if not ps: return None
    ps = np.array(ps)
    return {"median_hz": round(float(np.median(ps))), "p10_hz": round(float(np.percentile(ps,10))), "p90_hz": round(float(np.percentile(ps,90)))}

def pauses(path):
    isl = V.measure_speech_islands(Path(path))
    gaps = [round(b[0]-a[1],2) for a,b in zip(isl, isl[1:]) if b[0]-a[1] > 0.25]
    return {"longest_pause_s": max(gaps) if gaps else 0, "pauses_over_250ms": len(gaps)}

_model = None
def asr(path):
    global _model
    from faster_whisper import WhisperModel
    _model = _model or WhisperModel("small.en", compute_type="int8")
    segs, _ = _model.transcribe(str(path), language="en")
    return " ".join(s.text.strip() for s in segs)

def norm(t): return re.findall(r"[a-z0-9]+", t.lower().replace("-", " "))
clean = re.sub(r"\[[a-z-]+\]", "", PASSAGE)
ref_words = norm(clean)
def wer(h):
    r, hh = ref_words, norm(h)
    d = list(range(len(hh)+1))
    for i in range(1, len(r)+1):
        p, d = d, [i]+[0]*len(hh)
        for j in range(1, len(hh)+1):
            d[j] = min(p[j]+1, d[j-1]+1, p[j-1]+(r[i-1]!=hh[j-1]))
    return round(d[-1]/len(r), 3)

voices = [{"alias": a, "id": c["id"], "speed": c["speed"], "title": a} for a, c in V.FISH_VOICES.items()]
known = {v["id"] for v in voices}
extras = [v for v in list_voices() if v["id"] not in known][:int(os.environ.get("EXTRAS", "5"))]
for v in extras:
    voices.append({"alias": re.sub(r"[^a-z0-9]+","-",v["title"].lower()).strip("-")[:20] or v["id"][:6], "id": v["id"], "speed": 0.88, "title": v["title"], "tags": v["tags"]})
results = []
for v in voices:
    for sname, tag in STYLES.items():
        try:
            f = OUT / f"{v['alias']}-{sname}.wav"
            to_wav(synth(tag + PASSAGE, v["id"], v["speed"]), f)
            with wave.open(str(f)) as w: dur = w.getnframes()/w.getframerate()
            text = asr(f)
            r = {"alias": v["alias"], "reference_id": v["id"], "title": v["title"], "tags": v.get("tags", []), "style": sname, "speed": v["speed"],
                 "duration_s": round(dur,2), "wpm": round(len(ref_words)/dur*60), "wer": wer(text), "heard": text[:300],
                 "pitch": pitch_stats(f), **pauses(f), "spoken_tag_artifact": bool(re.search(r"\b(calm|curious|confident|break)\b", text.lower()))}
            results.append(r); print(json.dumps({k: r[k] for k in ("alias","style","wpm","wer","pitch")}))
        except Exception as e:
            print("FAIL", v["alias"], sname, type(e).__name__, str(e)[:120])
            results.append({"alias": v["alias"], "reference_id": v["id"], "style": sname, "error": type(e).__name__})
Path("out/audition.json").write_text(json.dumps({"passage": PASSAGE, "results": results}, indent=1))
