#!/usr/bin/env bash
# G3: extract a frame just before and just after each cue so sync can be inspected visually.
# usage: cue-frames.sh video.mp4 alignment.json outdir [max]
set -euo pipefail
video="$1"; al="$2"; out="$3"; max="${4:-12}"; mkdir -p "$out"
python3 - "$al" "$max" <<'PY' | while read -r idx t label; do
import json,sys
al=json.load(open(sys.argv[1])); mx=int(sys.argv[2]); cursor=0.0; rows=[]
for sc in al['scenes']:
    for c in sc['alignment'].get('cues',[]):
        rows.append((cursor+c['tWord'], f"s{sc['index']}a{c['action']}-{c['word'].replace(' ','_')}-{c['rule']}"))
    cursor+=sc['seconds']
step=max(1,len(rows)//mx)
for k,(t,l) in enumerate(rows[::step][:mx]): print(k, round(t,3), l)
PY
  ffmpeg -nostdin -v error -y -ss "$(python3 -c "print(max(0,$t-0.30))")" -i "$video" -frames:v 1 -vf scale=640:-1 "$out/$idx-$label-before.jpg"
  ffmpeg -nostdin -v error -y -ss "$(python3 -c "print($t+0.35)")" -i "$video" -frames:v 1 -vf scale=640:-1 "$out/$idx-$label-after.jpg"
done
ls "$out" | wc -l
