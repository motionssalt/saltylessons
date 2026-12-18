#!/usr/bin/env bash
# B3: extract start, middle, and end frame grabs for every blueprint beat into reports/<slug>/beats/<format>/
# Usage: bash scripts/beat-frames.sh <video.mp4> <alignment.json> <blueprint.json> <outdir>
set -euo pipefail
video="$1"
al="$2"
bp="$3"
out="$4"
mkdir -p "$out"

python3 - "$al" "$bp" <<'PY' | while read -r beat_id t_start t_mid t_end; do
import json, sys

al = json.load(open(sys.argv[1]))
bp = json.load(open(sys.argv[2]))
scenes = al.get('scenes', [])
# Compute start/end offsets per scene index
offsets = []
cursor = 0.0
for sc in scenes:
    dur = float(sc.get('seconds', 0.0))
    offsets.append((cursor, cursor + dur, sc))
    cursor += dur

beats = bp.get('beats', [])
# Map beats to scenes via sceneIndex or beatId tags in alignment cues/actions; fallback proportionally
by_scene = {}
for idx, b in enumerate(beats):
    si = b.get('sceneIndex')
    if isinstance(si, int) and 0 <= si < len(offsets):
        by_scene.setdefault(si, []).append(b)
    else:
        mapped = int(idx * len(offsets) / max(1, len(beats)))
        by_scene.setdefault(min(mapped, len(offsets) - 1), []).append(b)

for si in sorted(by_scene.keys()):
    s0, s1, _ = offsets[si]
    group = by_scene[si]
    span = max(0.3, s1 - s0)
    slice_len = span / max(1, len(group))
    for k, b in enumerate(group):
        bs = s0 + k * slice_len + 0.05
        be = max(bs + 0.15, s0 + (k + 1) * slice_len - 0.12)
        bm = (bs + be) / 2.0
        print(b['id'], f"{bs:.3f}", f"{bm:.3f}", f"{be:.3f}")
PY
  ffmpeg -nostdin -v error -y -ss "$t_start" -i "$video" -frames:v 1 -vf scale=640:-1 "$out/${beat_id}-start.jpg"
  ffmpeg -nostdin -v error -y -ss "$t_mid" -i "$video" -frames:v 1 -vf scale=640:-1 "$out/${beat_id}-mid.jpg"
  ffmpeg -nostdin -v error -y -ss "$t_end" -i "$video" -frames:v 1 -vf scale=640:-1 "$out/${beat_id}-end.jpg"
done

ls "$out" | wc -l
