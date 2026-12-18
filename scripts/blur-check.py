#!/usr/bin/env python3
"""G4 second automated check: downscale frames to ~400 px wide (phone feed size) and fail if text blurs or loses contrast.
Usage:
  python3 scripts/blur-check.py <video.mp4> [alignment.json] [out-report.json]
  python3 scripts/blur-check.py --image <frame.png>
"""
import json
import math
import subprocess
import sys
from pathlib import Path


def _ffmpeg_gray_400(input_path, ts=None):
    cmd = ["ffmpeg", "-nostdin", "-v", "error"]
    if ts is not None:
        cmd += ["-ss", f"{max(0.0, float(ts)):.3f}"]
    cmd += ["-i", str(input_path), "-frames:v", "1", "-vf", "scale=400:-2", "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    probe_cmd = ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", str(input_path)]
    dims = subprocess.run(probe_cmd, capture_output=True, text=True, check=True).stdout.strip().splitlines()[0]
    src_w, src_h = map(int, dims.split("x"))
    w = 400
    h = len(raw) // w
    if w * h != len(raw) or h <= 4:
        raise RuntimeError(f"Unexpected gray buffer length {len(raw)} for src {src_w}x{src_h}")
    return raw, w, h


def analyze_gray_400(buf: bytes, w: int, h: int, edge_min: float = 48.0, contrast_min: float = 55.0):
    """Analyze 400px-wide grayscale frame for ink contrast and edge sharpness."""
    n = w * h
    if n == 0:
        return {"ok": False, "reason": "empty frame", "edge_p95": 0.0, "contrast": 0.0, "ink_frac": 0.0}

    # Histogram for O(n) background median/mode estimation
    hist = [0] * 256
    for b in buf:
        hist[b] += 1
    bg = max(range(256), key=lambda k: hist[k])

    ink_diffs = []
    edge_grads = []
    for y in range(1, h - 1):
        row = y * w
        for x in range(1, w - 1):
            c = buf[row + x]
            diff = abs(c - bg)
            if diff >= 10:
                ink_diffs.append(diff)
                gx = abs(buf[row + x + 1] - buf[row + x - 1]) * 0.5
                gy = abs(buf[row + w + x] - buf[row - w + x]) * 0.5
                g = math.hypot(gx, gy)
                if g >= 6.0:
                    edge_grads.append(g)

    ink_frac = len(ink_diffs) / n
    if not ink_diffs:
        return {"ok": True, "skipped": "blank_transition", "edge_p95": 0.0, "contrast": 0.0, "ink_frac": 0.0}

    ink_diffs.sort()
    contrast_p90 = float(ink_diffs[int(0.90 * (len(ink_diffs) - 1))])
    if not edge_grads:
        return {"ok": False, "reason": "no crisp edges at 400px width", "edge_p95": 0.0, "contrast": contrast_p90, "ink_frac": round(ink_frac, 4)}

    edge_grads.sort()
    edge_p90 = float(edge_grads[int(0.90 * (len(edge_grads) - 1))])
    edge_p95 = float(edge_grads[int(0.95 * (len(edge_grads) - 1))])

    ok = True
    reasons = []
    if contrast_p90 < contrast_min:
        ok = False
        reasons.append(f"washed-out ink contrast {contrast_p90:.1f} < {contrast_min} at 400px")
    if edge_p95 < edge_min:
        ok = False
        reasons.append(f"blurry edges at 400px (edge_p95={edge_p95:.1f} < {edge_min})")

    return {
        "ok": ok,
        "bg": bg,
        "contrast": round(contrast_p90, 2),
        "edge_p90": round(edge_p90, 2),
        "edge_p95": round(edge_p95, 2),
        "ink_frac": round(ink_frac, 4),
        "reason": "; ".join(reasons) if reasons else "crisp",
    }


def check_image_400px(path):
    buf, w, h = _ffmpeg_gray_400(path)
    return analyze_gray_400(buf, w, h)


def sample_timestamps(video_path, alignment_path=None):
    dur_out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video_path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    dur = float(dur_out)
    times = []
    if alignment_path and Path(alignment_path).exists():
        al = json.loads(Path(alignment_path).read_text())
        cursor = 0.0
        for sc in al.get("scenes", []):
            cues = sc.get("alignment", {}).get("cues", [])
            if cues:
                for c in cues:
                    times.append(min(dur - 0.15, max(0.2, cursor + c["tWord"] + 0.45)))
            elif sc.get("seconds", 0) > 1.0:
                times.append(min(dur - 0.15, cursor + sc["seconds"] * 0.55))
            cursor += sc.get("seconds", 0)
    if not times:
        times = [dur * p for p in (0.12, 0.28, 0.45, 0.62, 0.78, 0.90)]
    # Cap to 24 representative evenly spaced cue frames so check finishes in < 3 s on CI
    if len(times) > 24:
        step = len(times) / 24
        times = [times[int(i * step)] for i in range(24)]
    return [round(t, 3) for t in times]


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    if args[0] == "--image":
        res = check_image_400px(args[1])
        print(json.dumps(res))
        sys.exit(0 if res["ok"] else 1)

    video = args[0]
    al_path = args[1] if len(args) > 1 and args[1].endswith(".json") and "report" not in args[1] else None
    out_path = args[-1] if len(args) > 1 and "report" in args[-1] else None

    ts_list = sample_timestamps(video, al_path)
    frames = []
    failures = []
    for ts in ts_list:
        buf, w, h = _ffmpeg_gray_400(video, ts)
        r = analyze_gray_400(buf, w, h)
        r["t"] = ts
        frames.append(r)
        if not r["ok"]:
            failures.append(f"t={ts}s: {r['reason']}")

    report = {
        "video": str(video),
        "checked_frames": len(frames),
        "failures": failures,
        "min_edge_p95": min((f["edge_p95"] for f in frames if not f.get("skipped")), default=0.0),
        "min_contrast": min((f["contrast"] for f in frames if not f.get("skipped")), default=0.0),
        "frames": frames,
    }
    if out_path:
        Path(out_path).write_text(json.dumps(report, indent=1) + "\n")
    print(f"400px phone blur check: {len(frames)} frames, min_edge_p95={report['min_edge_p95']}, min_contrast={report['min_contrast']}, failures={len(failures)}")
    if failures:
        for fl in failures:
            print("FAIL:", fl, file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
