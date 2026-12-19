#!/usr/bin/env python3
"""G7 soundtrack mixer. Builds the whole soundtrack from a render plan, measures it, and fails if levels are out of range.

  python3 scripts/mixer.py plan.json out.wav report.json [--no-check]

plan.json: {slug, format, fps, sfx: "foley"|"none", music: {enabled, mood, variant}, scenes: [{seconds, audio, mood?, musicMute?,
            actions: [{start, seconds, audio, kind, cue, impact, keyTimes:[{t,sfx}]}]}]}

Levels (Appendix A 3.6): voice -14 LUFS, mono, high-passed at 80 Hz; music about 21 dB under the voice before ducking (about
24 dB while speech is playing), ducked 3 dB under speech, swelling 3 dB in pauses, muted on silent timers and dipped on
mistakes/punchlines; foley peaks about 22 dB under full scale (18 to 24 dB under the voice). Nothing is fetched at render time.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SR = 48000
VOICE_TARGET_LUFS = -14.0
MUSIC_REL_DB = -19.5          # bed level under the voice before ducking
DUCK_DB = -3.0
SWELL_DB = 3.0
CTRL = 100                    # control-rate Hz for the music gain curve
SFX_PEAK_DBFS = {"tick": -24, "pop": -26, "thud": -21, "hit": -21, "wrong": -22, "paper": -25, "whoosh": -26,
                 "pencil": -27, "write": -28, "stroke": -27, "chime": -24, "correct": -24}
LIMITS = {
    "final_lufs": (-15.5, -12.5),
    "music_vs_voice_speech_db": (-27.0, -20.0),
    "sfx_peak_dbfs": (-40.0, -20.0),
    "true_peak_dbfs": (-99.0, -1.0),
}


def db(x):
    return 20 * np.log10(max(float(x), 1e-12))


def decode(path, channels=1, sr=SR):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", str(channels), "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, "<f4").astype(np.float64)
    return x.reshape(-1, channels).T if channels > 1 else x


# ------------------------------------------------------------ BS.1770 loudness
def _kweight(x, sr=SR):
    # coefficients are for 48 kHz
    assert sr == 48000
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x))


def lufs(x, sr=SR):
    """Integrated loudness per BS.1770-4. x is mono (n,) or multichannel (channels, n); channel powers are summed, so a mono
    voice duplicated to L and R reads 3 dB louder than the mono track alone (this is what YouTube and ffmpeg ebur128 measure)."""
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = x[None, :]
    if x.shape[1] < int(0.4 * sr) or not np.any(x):
        return -np.inf
    blk, hop = int(0.4 * sr), int(0.1 * sr)
    n = 1 + (x.shape[1] - blk) // hop
    idx = hop * np.arange(n)
    ms = np.zeros(n)
    for ch in x:
        k = _kweight(ch, sr)
        c = np.concatenate([[0], np.cumsum(k * k)])
        ms += (c[blk + idx] - c[idx]) / blk
    l = -0.691 + 10 * np.log10(np.maximum(ms, 1e-12))
    keep = l > -70
    if not keep.any():
        return -np.inf
    rel = -0.691 + 10 * np.log10(ms[keep].mean()) - 10
    keep2 = l > max(-70, rel)
    return float(-0.691 + 10 * np.log10(ms[keep2].mean())) if keep2.any() else -np.inf


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1)
    return db(np.max(np.abs(up)))


def limit(x, ceiling_db=-1.5, sr=SR, look=0.005, release=0.05):
    """Simple look-ahead peak limiter; keeps the waveform untouched below the ceiling."""
    ceil = 10 ** (ceiling_db / 20)
    peak = np.abs(x) if x.ndim == 1 else np.max(np.abs(x), axis=0)
    need = np.minimum(1.0, ceil / np.maximum(peak, 1e-9))
    w = max(3, int(look * sr))
    g = -maximum_filter1d(-need, size=w, mode="nearest")  # min filter
    g = uniform_filter1d(g, size=max(3, int(release * sr / 2)), mode="nearest")
    g = np.minimum(g, need)
    return x * g


# ------------------------------------------------------------ plan helpers
def _scene_offsets(scenes, fps):
    offs, t = [], 0
    for s in scenes:
        offs.append(t / fps)
        t += round(s["seconds"] * fps)
    return offs, t / fps


def speech_mask(voice, sr=SR, thr_db=-48.0, close=0.30, blip=0.08):
    hop = int(sr / CTRL)
    n = len(voice) // hop
    frames = voice[: n * hop].reshape(n, hop)
    rms = np.sqrt(np.mean(frames**2, axis=1) + 1e-14)
    on = 20 * np.log10(rms) > thr_db
    # close gaps shorter than `close`, then drop blips shorter than `blip`
    def runs(mask, val):
        out, i = [], 0
        while i < len(mask):
            if mask[i] == val:
                j = i
                while j < len(mask) and mask[j] == val:
                    j += 1
                out.append((i, j))
                i = j
            else:
                i += 1
        return out
    for a, b in runs(on, False):
        if a > 0 and b < len(on) and (b - a) < close * CTRL:
            on[a:b] = True
    for a, b in runs(on, True):
        if (b - a) < blip * CTRL:
            on[a:b] = False
    return on


def music_gain_curve(speech, scenes, offs, total, fps):
    """dB curve at CTRL Hz: -3 under speech, +3 swell in pauses of 1.5 s or more, mute on timers, dips on mistakes/punchlines."""
    n = len(speech)
    target = np.zeros(n)
    target[speech] = DUCK_DB
    i = 0
    while i < n:  # long pauses swell
        if not speech[i]:
            j = i
            while j < n and not speech[j]:
                j += 1
            if (j - i) >= int(1.5 * CTRL) and i > 0:
                target[i + int(0.35 * CTRL): max(i + int(0.35 * CTRL), j - int(0.25 * CTRL))] = SWELL_DB
            elif i == 0 and (j - i) >= int(1.0 * CTRL):
                target[: j] = 0.0
            i = j
        else:
            i += 1
    dips = []  # (t0, t1, dB)
    for s, off in zip(scenes, offs):
        if s.get("musicMute") or s.get("slate"):
            dips.append((off, off + s["seconds"], -40.0 if s.get("musicMute") else None))
        for a in s.get("actions", []):
            t0 = off + float(a.get("start", 0))
            if a.get("kind") == "countdown":
                dips.append((t0, t0 + float(a.get("seconds", 3)), -40.0))
            rule = (a.get("cue") or {}).get("rule")
            if rule == "punch":
                dips.append((t0, t0 + 1.6, -12.0))
            if a.get("impact") == "mistake":
                dips.append((t0, t0 + 1.4, -12.0))
            elif a.get("impact") in ("reveal", True):
                dips.append((t0, t0 + 1.0, -6.0))
    for t0, t1, d in dips:
        if d is None:
            continue
        a, b = max(0, int(t0 * CTRL)), min(n, int(t1 * CTRL))
        target[a:b] = np.minimum(target[a:b], d)
    # asymmetric smoothing in dB: fast down (0.15 s), slow up (0.7 s)
    out = np.zeros(n)
    cur = 0.0
    kd, ku = 1 - np.exp(-1 / (0.15 * CTRL)), 1 - np.exp(-1 / (0.7 * CTRL))
    for k in range(n):
        tg = target[k]
        cur += (tg - cur) * (kd if tg < cur else ku)
        out[k] = cur
    return out


def _track_path(mood, variant):
    return PUBLIC / "music" / f"{mood}-{variant % 2}.mp3"


def build_bed(mood, variant, n_samples, start_offset_s, xf=4.0):
    tr = decode(_track_path(mood, variant), channels=2)
    L = tr.shape[1]
    roll = int(start_offset_s * SR) % L
    tr = np.roll(tr, -roll, axis=1)
    xfn = int(xf * SR)
    out = np.zeros((2, n_samples + L))
    pos = 0
    first = True
    while pos < n_samples:
        seg = tr.copy()
        if not first:
            ramp_in = np.sin(np.linspace(0, np.pi / 2, xfn))
            seg[:, :xfn] *= ramp_in
        ramp_out = np.cos(np.linspace(0, np.pi / 2, xfn))
        seg[:, -xfn:] *= ramp_out
        out[:, pos: pos + L] += seg
        pos += L - xfn
        first = False
    return out[:, :n_samples]


def pick_variant(slug, explicit):
    if explicit is not None:
        return int(explicit)
    return int(hashlib.sha256(slug.encode()).hexdigest(), 16) % 2


def start_offset(slug, mood):
    return int(hashlib.sha256(f"{slug}:{mood}".encode()).hexdigest()[:8], 16) % 60


_SFX_CACHE = {}


def load_sfx(name):
    if name not in _SFX_CACHE:
        p = PUBLIC / "sfx" / f"{name}.wav"
        if not p.exists():
            return None
        x = decode(p)
        peak = np.max(np.abs(x)) or 1.0
        _SFX_CACHE[name] = x / peak
    return _SFX_CACHE[name]


def place_sfx(total_samples, scenes, offs, mode, fps):
    stem = np.zeros(total_samples)
    events = []
    if mode == "none":
        return stem, events
    for s, off in zip(scenes, offs):
        if s.get("sfx") == "none":
            continue
        for a in s.get("actions", []):
            hits = []
            if a.get("audio"):
                hits.append((a["audio"], off + float(a.get("start", 0)), float(a.get("seconds", 1.0))))
            klist = a.get("keyTimes") or [k for k in (a.get("keys") or []) if isinstance(k, dict) and k.get("t") is not None]
            for kt in klist:
                if kt.get("sfx") and kt["sfx"] != "none":
                    hits.append((f"sfx/{kt['sfx']}.wav", off + float(kt["t"]), 0.5))
            for path, t, sec in hits:
                name = Path(path).stem
                x = load_sfx(name)
                if x is None:
                    continue
                if name in ("write", "pencil"):  # loop for the length of the action (max 3 s), soft edges
                    n = int(min(sec, 3.0) * SR)
                    reps = int(np.ceil(n / len(x))) + 1
                    x = np.tile(x, reps)[:n].copy()
                    f = int(0.03 * SR)
                    x[:f] *= np.linspace(0, 1, f)
                    x[-f:] *= np.linspace(1, 0, f)
                g = 10 ** (SFX_PEAK_DBFS.get(name, -24) / 20)
                i0 = int(round(t * SR))
                if i0 >= total_samples:
                    continue
                seg = x[: total_samples - i0] * g
                stem[i0: i0 + len(seg)] += seg
                events.append({"sfx": name, "t": round(t, 4)})
    return stem, events


def mix(plan, want_stems=False):
    fps = plan.get("fps", 30)
    scenes = plan["scenes"]
    offs, total = _scene_offsets(scenes, fps)
    N = int(round(total * SR))
    slug = plan.get("slug", "lesson")
    # ---- voice
    voice = np.zeros(N)
    for s, off in zip(scenes, offs):
        if not s.get("audio"):
            continue
        p = Path(s["audio"]) if Path(s["audio"]).is_absolute() else PUBLIC / s["audio"]
        if not p.exists():
            raise SystemExit(f"mixer: voice file missing for scene: {p}")
        x = decode(p)
        i0 = int(round(off * SR))
        seg = x[: N - i0]
        voice[i0: i0 + len(seg)] += seg
    sos = signal.butter(2, 80, btype="high", fs=SR, output="sos")
    voice = signal.sosfilt(sos, voice)
    v_l = lufs(np.stack([voice, voice]))
    if not np.isfinite(v_l):
        raise SystemExit("mixer: voice track is silent")
    raw_voice = voice
    gain_db = VOICE_TARGET_LUFS - v_l
    for _ in range(6):  # normalise through the limiter so the limiter cannot pull the voice below target
        voice = limit(raw_voice * 10 ** (gain_db / 20), -2.0)
        err = VOICE_TARGET_LUFS - lufs(np.stack([voice, voice]))
        if abs(err) < 0.15:
            break
        gain_db += err
    # ---- music
    music = np.zeros((2, N))
    mcfg = plan.get("music") or {}
    track_names = []
    speech = speech_mask(voice)
    curve = music_gain_curve(speech, scenes, offs, total, fps)
    if mcfg.get("enabled", True):
        variant = pick_variant(slug, mcfg.get("variant"))
        default_mood = mcfg.get("mood", "calm")
        segs = []  # (t0, t1, mood)
        for s, off in zip(scenes, offs):
            m = s.get("mood") or default_mood
            if segs and segs[-1][2] == m:
                segs[-1][1] = off + s["seconds"]
            else:
                segs.append([off, off + s["seconds"], m])
        xf = 3.0
        for si, (t0, t1, m) in enumerate(segs):
            bed = build_bed(m, variant, N, start_offset(slug, m))
            w = np.zeros(N)
            a, b = int(t0 * SR), int(t1 * SR)
            w[a:b] = 1.0
            if si > 0:
                k = min(int(xf * SR), a, b - a)
                w[a - k: a] = np.sin(np.linspace(0, np.pi / 2, k)) if k else w[a - k: a]
            if si < len(segs) - 1:
                k = min(int(xf * SR), N - b)
                w[b: b + k] = np.cos(np.linspace(0, np.pi / 2, k)) if k else w[b: b + k]
            music += bed * w
            track_names.append(f"{m}-{variant}")
        ml = lufs(music)
        if np.isfinite(ml):
            music *= 10 ** ((VOICE_TARGET_LUFS + MUSIC_REL_DB - ml) / 20)
        env = np.interp(np.arange(N) / SR, np.arange(len(curve)) / CTRL, curve)
        gain = 10 ** (env / 20)
        fin, fout = int(2.0 * SR), int(3.0 * SR)
        gain[:fin] *= np.linspace(0, 1, fin)
        gain[-fout:] *= np.linspace(1, 0, fout)
        music *= gain
    # ---- foley
    sfx, events = place_sfx(N, scenes, offs, plan.get("sfx", "foley"), fps)
    if np.any(sfx):
        sfx = limit(sfx, -20.5)
    # ---- sum, final limiter
    stereo = np.stack([voice, voice]) + music + np.stack([sfx, sfx])
    stereo = limit(stereo, -3.2)  # headroom for AAC 192k inter-sample true-peak overshoot (<= -1.0 dBTP)
    # ---- measurements
    hop = int(SR / CTRL)
    nfr = min(len(speech), N // hop)
    sp = np.repeat(speech[:nfr], hop)
    L = len(sp)
    def rms_db(x):
        return db(np.sqrt(np.mean(x**2) + 1e-14))
    mono_music = music.mean(axis=0)
    report = {
        "duration": round(total, 3),
        "voice_lufs": round(lufs(np.stack([voice, voice])), 2),
        "voice_peak_dbfs": round(db(np.max(np.abs(voice))), 2),
        "speech_fraction": round(float(speech.mean()), 3),
        "music_tracks": track_names,
        "music_vs_voice_speech_db": round(rms_db(mono_music[:L][sp]) - rms_db(voice[:L][sp]), 2) if mcfg.get("enabled", True) and sp.any() else None,
        "music_lufs": round(lufs(music), 2) if mcfg.get("enabled", True) else None,
        "sfx_peak_dbfs": round(db(np.max(np.abs(sfx))), 2) if np.any(sfx) else None,
        "sfx_vs_voice_peak_db": round(db(np.max(np.abs(sfx))) - db(np.max(np.abs(voice))), 2) if np.any(sfx) else None,
        "sfx_events": len(events),
        "final_lufs": round(lufs(stereo), 2),
        "true_peak_dbfs": round(true_peak_db(stereo[0]), 2),
        "music_gain_db": {"min": round(float(curve.min()), 1), "max": round(float(curve.max()), 1)},
    }
    out = {"stereo": stereo, "report": report, "events": events}
    if want_stems:
        out.update(voice=voice, music=music, sfx=sfx, speech=speech, curve=curve)
    return out


def check_report(r, plan=None):
    errs = []
    lo, hi = LIMITS["final_lufs"]
    if not (lo <= r["final_lufs"] <= hi):
        errs.append(f"final mix loudness {r['final_lufs']} LUFS outside [{lo}, {hi}]")
    if r["music_vs_voice_speech_db"] is not None:
        lo, hi = LIMITS["music_vs_voice_speech_db"]
        if not (lo <= r["music_vs_voice_speech_db"] <= hi):
            errs.append(f"music is {r['music_vs_voice_speech_db']} dB vs voice while speaking, outside [{lo}, {hi}]")
    if r["sfx_peak_dbfs"] is not None:
        lo, hi = LIMITS["sfx_peak_dbfs"]
        if not (lo <= r["sfx_peak_dbfs"] <= hi):
            errs.append(f"effects peak {r['sfx_peak_dbfs']} dBFS outside [{lo}, {hi}]")
    if r["true_peak_dbfs"] > LIMITS["true_peak_dbfs"][1]:
        errs.append(f"true peak {r['true_peak_dbfs']} dBTP above -1.0")
    if abs(r["voice_lufs"] - VOICE_TARGET_LUFS) > 1.0:
        errs.append(f"voice stem {r['voice_lufs']} LUFS is not -14 +-1")
    return errs


def write_wav(path, stereo):
    pcm = (np.clip(stereo.T, -1, 1) * 32767).astype("<i2")
    import wave
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    plan = json.loads(Path(args[0]).read_text())
    res = mix(plan)
    write_wav(args[1], res["stereo"])
    errs = check_report(res["report"], plan)
    res["report"]["errors"] = errs
    Path(args[2]).write_text(json.dumps(res["report"], indent=1) + "\n")
    print("mix", json.dumps(res["report"]))
    if errs and "--no-check" not in sys.argv:
        print("MIX CHECK FAILED:\n- " + "\n- ".join(errs), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
