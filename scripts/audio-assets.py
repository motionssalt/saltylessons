#!/usr/bin/env python3
"""G7: generate the committed sound set by code, so every sample is owned outright (no licence questions).

  python3 scripts/audio-assets.py            -> public/sfx/*.wav (soft tactile foley) and public/music/*.mp3 (ambient beds)

Foley: paper, wood tick, pencil, damped thud, small chime. Music: four moods (curious, calm, tense, resolve), two
variants each (different key and seed), quiet felt-piano-like notes over warm pads. Nothing is fetched at render time.
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "public" / "sfx"
MUSIC_DIR = ROOT / "public" / "music"
SR = 48000
MSR = 48000  # match mixer/SFX/AAC master rate (Round 7: zero resampling mismatch)
rng_global = np.random.default_rng(20261218)


def t_axis(dur, sr=SR):
    return np.arange(int(dur * sr)) / sr


def bandpass(x, lo, hi, sr=SR, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=sr, output="sos")
    return signal.sosfilt(sos, x)


def lowpass(x, fc, sr=SR, order=2):
    sos = signal.butter(order, fc, btype="low", fs=sr, output="sos")
    return signal.sosfilt(sos, x)


def highpass(x, fc, sr=SR, order=2):
    sos = signal.butter(order, fc, btype="high", fs=sr, output="sos")
    return signal.sosfilt(sos, x)


def fade(x, fin=0.004, fout=0.02, sr=SR):
    x = x.copy()
    a, b = int(fin * sr), int(fout * sr)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def normalise_peak(x, peak=0.9):
    m = np.max(np.abs(x)) or 1.0
    return x / m * peak


# ---------------------------------------------------------------- foley
def wood_tick(rng, pitch=1.0):
    t = t_axis(0.14)
    s = np.sin(2 * np.pi * 1100 * pitch * t) * np.exp(-t / 0.020)
    s += 0.6 * np.sin(2 * np.pi * 2350 * pitch * t) * np.exp(-t / 0.011)
    s += 0.25 * np.sin(2 * np.pi * 560 * pitch * t) * np.exp(-t / 0.03)
    click = bandpass(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.0025) * 0.5
    return fade(lowpass(s + click, 7000), 0.0008, 0.02)


def damped_thud(rng, depth=1.0, length=0.38):
    t = t_axis(length)
    f = 58 * depth + 62 * depth * np.exp(-t / 0.045)
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phase) * np.exp(-t / 0.085)
    knock = lowpass(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.018) * 0.5
    return fade(lowpass(s + knock, 600), 0.002, 0.06)


def paper_slide(rng, length=0.55, bright=1.0):
    t = t_axis(length)
    n = rng.standard_normal(len(t))
    body = bandpass(n, 1400 * bright, 6500 * bright)
    crinkle = lowpass(np.abs(rng.standard_normal(len(t))), 40)
    crinkle = crinkle / (crinkle.max() or 1) * 0.9 + 0.1
    env = np.minimum(1, t / 0.05) * np.exp(-t / 0.2)
    return fade(body * crinkle * env, 0.01, 0.12)


def pencil_scratch(rng, length=1.2, lo=2400, hi=7500):
    t = t_axis(length)
    n = bandpass(rng.standard_normal(len(t)), lo, hi)
    am = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 11 * t + rng.uniform(0, 6)))
    am *= 0.7 + 0.3 * lowpass(rng.standard_normal(len(t)), 30)
    env = np.minimum(1, t / 0.06) * np.minimum(1, (length - t) / 0.1)
    return n * am * env


def chime(rng, f0=1318.5):
    t = t_axis(1.4)
    s = np.zeros_like(t)
    for k, (m, a, tau) in enumerate([(1, 1.0, 0.55), (2.0, 0.35, 0.35), (3.01, 0.12, 0.2), (4.2, 0.05, 0.12)]):
        s += a * np.sin(2 * np.pi * f0 * m * t) * np.exp(-t / tau)
    t2 = np.clip(t - 0.11, 0, None)
    s2 = np.sin(2 * np.pi * f0 * 1.5 * t2) * np.exp(-t2 / 0.45) * (t >= 0.11) * 0.55
    out = (s + s2) * np.minimum(1, t / 0.004)
    return fade(lowpass(out, 6500), 0.001, 0.15)


def write_wav(path, x, sr=SR):
    x = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def make_foley():
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(7)
    files = {
        # name: (signal, description)
        "tick": (wood_tick(rng), "wood tick: dots, counts, list items"),
        "pop": (wood_tick(rng, 0.8), "softer lower wood tick: small labels"),
        "thud": (damped_thud(rng), "damped thud: cards landing, reveals"),
        "hit": (damped_thud(rng, 0.9, 0.3) * 0.8 + np.pad(wood_tick(rng, 0.7), (0, int(0.2 * SR)))[: int(0.3 * SR)] * 0.5, "reveal: thud with a wood knock"),
        "wrong": (damped_thud(rng, 0.65, 0.5), "mistake: lower dull thud, no buzzer"),
        "paper": (paper_slide(rng), "paper slide: canvas clears, cards sliding"),
        "whoosh": (paper_slide(rng, 0.42, 1.25), "soft paper slide (replaces the cartoon whoosh): swaps, pointers, arrows"),
        "pencil": (pencil_scratch(rng, 1.4), "pencil scratch loop"),
        "write": (pencil_scratch(rng, 1.6), "pencil writing (looped for the length of the action)"),
        "stroke": (pencil_scratch(rng, 0.38, 3000, 8000), "short pencil stroke: underlines, strikes, equation terms"),
        "chime": (chime(rng), "small chime: answers, chapter marks"),
        "correct": (chime(rng, 1568.0), "small chime, a little higher: correct"),
    }
    manifest = []
    for name, (sig, desc) in files.items():
        write_wav(SFX_DIR / f"{name}.wav", normalise_peak(sig, 0.9))
        manifest.append({"key": name, "description": desc, "licence": "owned: generated by scripts/audio-assets.py (no third-party material)", "source": "synthesised"})
    (SFX_DIR / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("foley:", ", ".join(files))


# ---------------------------------------------------------------- music
def midi_hz(m):
    return 440.0 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)


def pad_note(freq, dur, sr, rng):
    n = int((dur + 3.0) * sr)
    t = np.arange(n) / sr
    s = np.zeros(n)
    for det in (-4, 0, 4):
        f = freq * 2 ** (det / 1200)
        ph = rng.uniform(0, 6.28)
        s += np.sin(2 * np.pi * f * t + ph) + 0.28 * np.sin(2 * np.pi * 2 * f * t + ph) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    s += 0.05 * lowpass(rng.standard_normal(n), 900, sr)
    att, rel = 2.2, 2.6
    env = np.minimum(1, t / att) * np.clip((dur + rel - t) / rel, 0, 1)
    return lowpass(s * env, 1500, sr)


def piano_note(freq, vel, sr, rng, length=3.2):
    t = np.arange(int(length * sr)) / sr
    s = np.zeros_like(t)
    for h, (a, tau) in enumerate([(1.0, 1.5), (0.5, 0.9), (0.22, 0.55), (0.1, 0.35), (0.05, 0.22)], start=1):
        f = freq * h * (1 + 0.0004 * h * h)
        s += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 0.4)) * np.exp(-t / (tau * (1.0 if freq < 400 else 0.8)))
    thump = lowpass(rng.standard_normal(len(t)), 700, sr) * np.exp(-t / 0.02) * 0.12
    s = (s + thump) * np.minimum(1, t / 0.008)
    return lowpass(s, 2600 + 1800 * vel, sr) * vel


MOODS = {
    # root midi, mode intervals, progression (scale degrees, 0 based), bpm, arp density, bass pedal
    "curious": dict(scale=[0, 2, 4, 7, 9], prog=[0, 3, 4, 2, 0, 3, 4, 1], bpm=84, density=0.62, minor=False, up=True),
    "calm": dict(scale=[0, 2, 4, 5, 7, 9, 11], prog=[0, 3, 0, 4], bpm=62, density=0.28, minor=False, up=False),
    "tense": dict(scale=[0, 2, 3, 5, 7, 8, 10], prog=[0, 5, 3, 4, 0, 5, 3, 6], bpm=70, density=0.4, minor=True, up=False),
    "resolve": dict(scale=[0, 2, 4, 5, 7, 9, 11], prog=[3, 4, 0, 5, 3, 4, 0, 0], bpm=74, density=0.5, minor=False, up=True),
}
VARIANT_ROOTS = {"curious": (62, 57), "calm": (53, 58), "tense": (57, 52), "resolve": (55, 60)}


def make_track(mood, variant, dur=72.0):
    cfg = MOODS[mood]
    root = VARIANT_ROOTS[mood][variant]
    rng = np.random.default_rng(list(MOODS).index(mood) * 100 + variant * 7 + 3)
    sr = MSR
    beat = 60.0 / cfg["bpm"]
    bar = beat * 4
    # Exact integer multiple of chord progression bars >= dur so the loop lands on beat 1
    prog_len = len(cfg["prog"])
    n_cycles = max(1, int(np.ceil(dur / (bar * prog_len))))
    n_bars = n_cycles * prog_len
    exact_dur = n_bars * bar
    tail_pad = 6.0
    n = int(round((exact_dur + tail_pad) * sr))
    left = np.zeros(n)
    right = np.zeros(n)
    scale = cfg["scale"]
    triad = [0, 2, 4]

    def degree_midi(d, octave=0):
        o, i = divmod(d, len(scale))
        return root + scale[i] + 12 * (o + octave)

    t = 0.0
    bi = 0
    for bi in range(n_bars):
        t = bi * bar
        deg = cfg["prog"][bi % len(cfg["prog"])]
        chord = [degree_midi(deg + k) for k in triad] + [degree_midi(deg + 7, -1)]
        # warm pad: 3 notes + deep root
        for midi in [chord[0] - 12, chord[1], chord[2], chord[0] + 12 - 12]:
            note = pad_note(midi_hz(midi), bar, sr, rng) * (0.5 if midi == chord[0] - 12 else 0.33)
            i0 = int(t * sr)
            seg = note[: n - i0]
            pan = rng.uniform(0.35, 0.65)
            left[i0 : i0 + len(seg)] += seg * (1 - pan) * 1.4
            right[i0 : i0 + len(seg)] += seg * pan * 1.4
        # felt piano: sparse arpeggio
        steps = 8
        for k in range(steps):
            if rng.random() > cfg["density"]:
                continue
            idx = (k * 2 + rng.integers(0, 3)) % 5
            d = deg + [0, 2, 4, 7, 9][idx] if False else deg + [0, 1, 2, 4, 5][idx]
            if not cfg["up"]:
                d = deg + [0, 2, 4, 2, 1][idx]
            midi = degree_midi(d, 1 if k % 3 else 0)
            tk = t + k * bar / steps + rng.normal(0, 0.012)
            vel = 0.35 + 0.35 * rng.random()
            note = piano_note(midi_hz(midi), vel, sr, rng) * 0.55
            i0 = max(0, int(tk * sr))
            seg = note[: n - i0]
            pan = 0.3 + 0.4 * ((midi % 12) / 12)
            left[i0 : i0 + len(seg)] += seg * (1 - pan)
            right[i0 : i0 + len(seg)] += seg * pan
        pass
    # Filter and apply delay BEFORE folding the tail so the loop seam is continuous
    ext = np.stack([left, right], axis=1)
    ext = lowpass(ext.T, 5200, sr, 2).T
    ext = highpass(ext.T, 55, sr, 2).T
    for ch in range(2):
        d = int(0.19 * sr + ch * 0.013 * sr)
        wet = np.zeros_like(ext[:, ch])
        wet[d:] = ext[:-d, ch] * 0.28
        ext[:, ch] += wet
    cut = int(round(exact_dur * sr))
    out = ext[:cut].copy()
    tail = ext[cut:]
    wrap = min(len(tail), cut)
    out[:wrap] += tail[:wrap]
    # Soft 20 ms cosine boundary match to eliminate residual single-sample jumps
    m = int(0.02 * sr)
    if m > 0:
        out[:m] = out[:m] * np.linspace(0.5, 1.0, m)[:, None] + out[-m:] * np.linspace(0.5, 0.0, m)[:, None]
        out[-m:] = out[-m:] * np.linspace(1.0, 0.5, m)[:, None] + out[:m] * np.linspace(0.0, 0.5, m)[:, None]
    out = normalise_peak(out, 0.5)
    return out, sr


def make_music():
    MUSIC_DIR.mkdir(parents=True, exist_ok=True)
    manifest = []
    for mood in MOODS:
        for variant in (0, 1):
            x, sr = make_track(mood, variant)
            raw = MUSIC_DIR / f"{mood}-{variant}.f32"
            raw.write_bytes(x.astype("<f4").tobytes())
            mp3 = MUSIC_DIR / f"{mood}-{variant}.mp3"
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "2", "-i", str(raw), "-c:a", "libmp3lame", "-b:a", "128k", str(mp3)], check=True)
            raw.unlink()
            manifest.append({"key": f"{mood}-{variant}", "mood": mood, "variant": variant, "seconds": round(len(x) / sr, 3), "file": mp3.name, "licence": "owned: generated by scripts/audio-assets.py (layered synthesised pads and felt-piano-like notes, no third-party material)", "source": "synthesised"})
            print("music:", mp3.name, round(mp3.stat().st_size / 1e6, 2), "MB")
    (MUSIC_DIR / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    if which in ("all", "foley"):
        make_foley()
    if which in ("all", "music"):
        make_music()
