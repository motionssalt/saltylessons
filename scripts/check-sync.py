import array, re, subprocess, sys, math
from pathlib import Path

def seconds(stamp):
    h,m,s,ms=map(int,re.split('[:,]',stamp));return h*3600+m*60+s+ms*.001

video, srt = sys.argv[1:]
raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',video,'-vn','-ac','1','-ar','8000','-f','s16le','-'])
audio=array.array('h',raw); dur=len(audio)/8000
cues=re.findall(r'^(\d\d:\d\d:\d\d,\d{3}) --> (\d\d:\d\d:\d\d,\d{3})\s*$',Path(srt).read_text(),re.M)
assert len(cues)>0,'No timed captions'
last=0; silent=0
for start,end in cues:
    a,b=seconds(start),seconds(end)
    assert a+0.001>=last and a<b and b<=dur+.075, f'Malformed or overlapping cue: {start} --> {end}'
    last=b
    pcm=audio[round(a*8000):round(b*8000)]
    rms=math.sqrt(sum(x*x for x in pcm)/max(1,len(pcm)))
    if rms<70:silent+=1
assert silent==0, f'{silent} captions overlap no measurable audio'
print(f'{len(cues)} caption cues: ordered, within the clip, and over audible samples')
