#!/usr/bin/env python3
"""G1 audit: measure a rendered video against its lesson script. Usage: audit-video.py video.mp4 lesson.json format"""
import json,re,subprocess,sys
v,lj,fmt=sys.argv[1:4]
def run(c): return subprocess.run(c,capture_output=True,text=True).stderr
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',v],capture_output=True,text=True).stdout)
L=json.load(open(lj)); scenes=L['formats'][fmt]
words=0; beats=0
for s in scenes:
    for b in s.get('beats',[]): words+=len(re.findall(r"[\w'’-]+",b['text'])); beats+=1
# static holds: low-motion detection via freezedetect (noise -50dB), min 1.5s
fz=run(['ffmpeg','-hide_banner','-i',v,'-vf','fps=10,freezedetect=n=-45dB:d=1.5','-an','-f','null','-'])
holds=[(float(a),float(b)) for a,b in zip(re.findall(r'freeze_start: ([\d.]+)',fz),re.findall(r'freeze_duration: ([\d.]+)',fz))]
sd=run(['ffmpeg','-hide_banner','-i',v,'-af','silencedetect=n=-35dB:d=0.4','-vn','-f','null','-'])
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',sd)]
se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',sd)]
speech=dur-sum(e-s for s,e in zip(ss,se))
# visual change times: scene filter at low threshold
sc=run(['ffmpeg','-hide_banner','-i',v,'-vf',"select='gt(scene,0.004)',showinfo",'-an','-f','null','-'])
ts=[float(x) for x in re.findall(r'pts_time:([\d.]+)',sc)]
ts=sorted(set(round(t,1) for t in ts))
gaps=[b-a for a,b in zip(ts,ts[1:])]
nconcepts=len(scenes)
T=words/135*60+1.5*nconcepts+2.0*nconcepts
out=dict(video=v,duration=round(dur,1),script_words=words,beats=beats,scenes=nconcepts,
 wpm_over_total=round(words/dur*60,1),wpm_over_speech=round(words/max(speech,1)*60,1),
 T_expected=round(T,1),ratio=round(dur/T,2),speech_seconds=round(speech,1),
 longest_static_hold=max([h[1] for h in holds],default=0),static_holds=[(round(a,1),round(d,1)) for a,d in holds][:8],
 visual_changes=len(ts),median_gap=round(sorted(gaps)[len(gaps)//2],2) if gaps else None,
 gaps_over_4_5s=[(round(a,1),round(b-a,1)) for a,b in zip(ts,ts[1:]) if b-a>4.5][:8],
 silences_ge_0_4=len(ss), per_scene_seconds=None)
print(json.dumps(out,indent=1))
