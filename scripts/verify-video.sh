#!/usr/bin/env bash
set -euo pipefail
file=$1
quality=$2
lesson=$3
read -r width height < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$file" | tr , ' ')
if [[ "$file" == *-teaser.mp4 ]]; then ew=1080; eh=1920; else ew=1920; eh=1080; fi
if [[ $quality == draft || $quality == final ]]; then ew=$((ew/2)); eh=$((eh/2)); fi
[[ $width == "$ew" && $height == "$eh" ]]
if [[ $lesson == smoke ]]; then
  test "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$file")" = 10.000000
  exit
fi
test -s "${file%.mp4}.srt"
python3 scripts/check-sync.py "$file" "${file%.mp4}.srt"
python3 scripts/blur-check.py "$file" "${file%.mp4}-alignment.json" "${file%.mp4}-blur-report.json"
test "$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$file")" = aac
log=$(ffmpeg -nostdin -hide_banner -i "$file" -af volumedetect -vn -f null - 2>&1)
printf '%s\n' "$log" | grep -E 'mean_volume|max_volume' > "${file%.mp4}-audio.txt"
awk '/max_volume/{max=$(NF-1);n++} /mean_volume/{mean=$(NF-1);n++} END {exit !(n==2 && max<=-0.3 && mean>=-35 && mean<=-12)}' "${file%.mp4}-audio.txt"
# G7: independent loudness check of the muxed file (voice-led programme should sit near -14 LUFS, true peak under -1 dBTP)
lufs_log=$(ffmpeg -nostdin -hide_banner -i "$file" -af ebur128=peak=true -vn -f null - 2>&1)
printf '%s\n' "$lufs_log" | awk '/Integrated loudness/{f=1} f' > "${file%.mp4}-loudness.txt"
awk '/ I:/{i=$2} /Peak:/{p=$2} END {printf "integrated %s LUFS, true peak %s dBFS\n", i, p; exit !(i>=-15.5 && i<=-12.5 && p<=-1.0)}' "${file%.mp4}-loudness.txt"
if [[ $quality == draft || $quality == final ]]; then
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$file")
  idx=0
  for t in .12 .28 .50 .71 .88; do
    ts=$(awk -v d="$dur" -v t="$t" 'BEGIN{print d*t}')
    ffmpeg -nostdin -v error -y -ss "$ts" -i "$file" -frames:v 1 -vf 'scale=400:-2' "${file%.mp4}-review-$((++idx)).png"
  done
fi
