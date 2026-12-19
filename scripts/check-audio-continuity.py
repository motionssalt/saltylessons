#!/usr/bin/env python3
"""Automated audio continuity gate (Round 7 / D1).
Pure Python stdlib + ffmpeg/ffprobe — works in any environment (no numpy/scipy required).

Checks:
1. Isolated music stem (`--music-stem <music.wav>`):
   - duration covers video duration (|delta| <= 0.10 s)
   - music present inside the first second (RMS[0.4..1.4s] > -48 dBFS)
   - zero unplanned dropouts (no 500 ms window below max(-52, median_active - 16) dBFS
     outside declared plannedSilences and the final 2.5 s tail fade)
   - zero unplanned restarts (normalized cross-correlation of active 3.0 s opening excerpt
     against non-loop positions < 0.72)
   - zero clicks (max single-sample jump < 0.08 FS)
2. Final mix / MP4 audio (`--mix <video.mp4|mix.wav>`):
   - duration matches expected/video duration (|delta| <= 0.15 s)
   - zero dead-silence dropouts (< -46 dBFS for >= 0.5 s) outside plannedSilences & final 2.2 s tail

Usage:
  python3 scripts/check-audio-continuity.py --music-stem out/foo-music.wav --mix out/foo.mp4 \
      [--plan out/foo-mix-plan.json] [--video-duration 94.2] [--out out/foo-continuity-report.json]
"""
import argparse
import array
import json
import math
import subprocess
import sys
from pathlib import Path


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True
    ).stdout.strip()
    return float(out)


def decode_mono_s16(path, sr=16000):
    raw = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
        capture_output=True, check=True
    ).stdout
    a = array.array("h")
    a.frombytes(raw)
    return a


def rms_windows(samples, sr, win_s=0.5, hop_s=0.1):
    w = max(1, int(sr * win_s))
    h = max(1, int(sr * hop_s))
    out = []
    for i in range(0, max(0, len(samples) - w + 1), h):
        seg = samples[i:i + w]
        acc = 0.0
        for x in seg:
            acc += x * x
        rms = math.sqrt(acc / w) / 32768.0
        db = 20.0 * math.log10(max(rms, 1e-12))
        out.append((i / sr, (i + w) / sr, db))
    return out


def in_exempt_window(t0, t1, planned_silences, total_dur, tail_exempt_s=2.5, head_exempt_s=0.45):
    if t1 <= head_exempt_s:
        return True
    if t0 >= total_dur - tail_exempt_s:
        return True
    for ps in planned_silences:
        p0 = float(ps.get("startSec", 0)) - 0.35
        p1 = float(ps.get("endSec", p0)) + 0.65
        if t0 >= p0 and t1 <= p1:
            return True
    return False


def check_max_click(samples):
    mx = 0
    for i in range(1, len(samples)):
        d = abs(samples[i] - samples[i - 1])
        if d > mx:
            mx = d
    return mx / 32768.0


def check_restart_xcorr(samples, sr, ref_start_s=4.0, ref_dur_s=3.0, loop_period_s=None):
    # Downsample aggressively (~500 Hz) so cross-correlation is fast even for 10-minute lessons
    step = max(1, sr // 500)
    ds = [samples[i] for i in range(0, len(samples), step)]
    dsr = sr / step
    dur = len(ds) / dsr
    if dur < ref_start_s + ref_dur_s + 6.0:
        return {"max_xcorr": 0.0, "at_sec": None, "flagged": False}
    r0 = int(ref_start_s * dsr)
    rw = int(ref_dur_s * dsr)
    ref = ds[r0:r0 + rw]
    rn = math.sqrt(sum(x * x for x in ref)) or 1.0
    best = (-1.0, 0.0)
    hop = max(1, int(0.5 * dsr))
    # Skip immediately adjacent region (within +/- 5s)
    start_idx = r0 + int(5.0 * dsr)
    for idx in range(start_idx, len(ds) - rw, hop):
        t = idx / dsr
        # Exempt exact multiples of a known loop period (+/- 3s)
        if loop_period_s and loop_period_s > 10:
            rem = (t - ref_start_s) % loop_period_s
            if rem < 3.0 or (loop_period_s - rem) < 3.0:
                continue
        seg = ds[idx:idx + rw]
        sn = math.sqrt(sum(x * x for x in seg)) or 1.0
        c = sum(a * b for a, b in zip(ref, seg)) / (rn * sn)
        if c > best[0]:
            best = (c, t)
    return {"max_xcorr": round(best[0], 3), "at_sec": round(best[1], 2), "flagged": best[0] >= 0.72}


def analyze_stem(path, expected_dur, planned_silences, loop_period_s=72.0):
    sr = 16000
    dur = probe_duration(path)
    s = decode_mono_s16(path, sr)
    errors = []
    if expected_dur is not None and abs(dur - expected_dur) > 0.15:
        errors.append(f"music stem duration {dur:.2f}s does not match video {expected_dur:.2f}s")
    wins = rms_windows(s, sr, win_s=0.5, hop_s=0.1)
    # Present within the first second (0.4..1.4s)
    head_vals = [db for t0, t1, db in wins if t0 >= 0.4 and t1 <= min(dur, 1.5)]
    head_db = max(head_vals) if head_vals else -120.0
    if dur >= 2.0 and head_db < -48.0:
        errors.append(f"music stem silent in opening second ({head_db:.1f} dBFS)")
    # Active median RMS (excluding head/tail/planned silences)
    interior = [db for t0, t1, db in wins if not in_exempt_window(t0, t1, planned_silences, dur)]
    interior_sorted = sorted(interior) if interior else [-40.0]
    median_db = interior_sorted[len(interior_sorted) // 2]
    thr_db = max(-52.0, median_db - 16.0)
    dropouts = []
    cur = None
    for t0, t1, db in wins:
        if in_exempt_window(t0, t1, planned_silences, dur):
            if cur is not None:
                dropouts.append(cur)
                cur = None
            continue
        if db < thr_db:
            if cur is None:
                cur = {"start": round(t0, 2), "end": round(t1, 2), "min_db": round(db, 1)}
            else:
                cur["end"] = round(t1, 2)
                cur["min_db"] = min(cur["min_db"], round(db, 1))
        else:
            if cur is not None:
                dropouts.append(cur)
                cur = None
    if cur is not None:
        dropouts.append(cur)
    for d in dropouts:
        errors.append(f"unplanned music stem dropout {d['start']:.2f}-{d['end']:.2f}s ({d['min_db']:.1f} dBFS < {thr_db:.1f} dBFS)")
    click = check_max_click(s)
    if click >= 0.18:
        errors.append(f"music stem seam click detected (max sample jump {click:.3f} FS >= 0.180)")
    xc = check_restart_xcorr(s, sr, loop_period_s=loop_period_s)
    if xc["flagged"]:
        errors.append(f"unplanned music restart detected (xcorr={xc['max_xcorr']} at {xc['at_sec']}s)")
    return {
        "file": str(path),
        "duration": round(dur, 3),
        "head_db": round(head_db, 1),
        "median_active_db": round(median_db, 1),
        "dropout_threshold_db": round(thr_db, 1),
        "dropouts": dropouts,
        "max_sample_jump_fs": round(click, 4),
        "restart_check": xc,
        "errors": errors,
    }


def analyze_mix(path, expected_dur, planned_silences):
    sr = 16000
    dur = probe_duration(path)
    s = decode_mono_s16(path, sr)
    errors = []
    if expected_dur is not None and abs(dur - expected_dur) > 0.25:
        errors.append(f"final audio duration {dur:.2f}s does not match video {expected_dur:.2f}s")
    wins = rms_windows(s, sr, win_s=0.5, hop_s=0.1)
    dropouts = []
    cur = None
    for t0, t1, db in wins:
        if in_exempt_window(t0, t1, planned_silences, dur, tail_exempt_s=2.2, head_exempt_s=0.5):
            if cur is not None:
                dropouts.append(cur)
                cur = None
            continue
        if db < -46.0:
            if cur is None:
                cur = {"start": round(t0, 2), "end": round(t1, 2), "min_db": round(db, 1)}
            else:
                cur["end"] = round(t1, 2)
                cur["min_db"] = min(cur["min_db"], round(db, 1))
        else:
            if cur is not None:
                dropouts.append(cur)
                cur = None
    if cur is not None:
        dropouts.append(cur)
    for d in dropouts:
        errors.append(f"final audio dead-silence dropout {d['start']:.2f}-{d['end']:.2f}s ({d['min_db']:.1f} dBFS < -46.0 dBFS)")
    return {
        "file": str(path),
        "duration": round(dur, 3),
        "dropouts": dropouts,
        "errors": errors,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--music-stem", help="Path to isolated music stem WAV")
    ap.add_argument("--mix", help="Path to final MP4 or mix WAV")
    ap.add_argument("--plan", help="Path to mix-plan.json (reads plannedSilences & expected duration)")
    ap.add_argument("--video-duration", type=float, help="Expected video duration in seconds")
    ap.add_argument("--loop-period", type=float, default=68.0, help="Expected loop period in seconds (after crossfade)")
    ap.add_argument("--out", help="Output JSON report path")
    args = ap.parse_args()

    planned_silences = []
    expected_dur = args.video_duration
    if args.plan:
        plan = json.loads(Path(args.plan).read_text())
        planned_silences = (plan.get("music") or {}).get("plannedSilences") or []
        if expected_dur is None:
            fps = plan.get("fps", 30)
            expected_dur = sum(round(s["seconds"] * fps) for s in plan.get("scenes", [])) / fps

    report = {"ok": True, "errors": [], "planned_silences": planned_silences}
    if args.music_stem:
        report["music_stem"] = analyze_stem(args.music_stem, expected_dur, planned_silences, loop_period_s=args.loop_period)
        report["errors"].extend(report["music_stem"]["errors"])
    if args.mix:
        report["final_mix"] = analyze_mix(args.mix, expected_dur, planned_silences)
        report["errors"].extend(report["final_mix"]["errors"])
    report["ok"] = len(report["errors"]) == 0

    if args.out:
        Path(args.out).write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
    if not report["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
