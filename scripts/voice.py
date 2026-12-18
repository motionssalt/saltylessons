import asyncio, json, subprocess, sys, tempfile
from pathlib import Path

def command(*args):
    return subprocess.check_output(args, stderr=subprocess.DEVNULL, text=True)

def duration(path):
    return float(command('ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(path)))

async def edge(text, path):
    import edge_tts
    pieces=[]
    with path.open('wb') as out:
        async for item in edge_tts.Communicate(text, 'en-US-AriaNeural', rate='-5%', boundary='SentenceBoundary', connect_timeout=4, receive_timeout=8).stream():
            if item['type']=='audio':out.write(item['data'])
            elif item['type']=='SentenceBoundary':pieces.append({'start':item['offset']/1e7,'end':(item['offset']+item['duration'])/1e7,'text':item['text']})
    if not pieces:raise RuntimeError('Edge returned no sentence boundaries')
    return pieces

def generate(data, folder):
    folder.mkdir(parents=True,exist_ok=True)
    use_edge=True
    for i, scene in enumerate(data):
        beats=scene.get('beats') or [{'text':scene['narration'],'actions':list(range(len(scene['actions'])))}]
        subtitles=[]; assets=[]; providers=[]; t=0.15
        with tempfile.TemporaryDirectory() as tmp:
            for n,beat in enumerate(beats):
                text=beat['text']; wav=Path(tmp)/f'{n}.wav'; raw=Path(tmp)/f'{n}.mp3'; provider='edge'
                if use_edge:
                    try:
                        parts=asyncio.run(asyncio.wait_for(edge(text,raw),14)); source=raw
                    except Exception as e:
                        print(f'Edge TTS failed ({type(e).__name__}); using offline eSpeak NG for remaining beats',file=sys.stderr); use_edge=False
                if not use_edge:
                    provider='espeak-ng'; source=Path(tmp)/f'local-{n}.wav'; command('espeak-ng','-v','en-us','-s','153','-w',str(source),'--',text)
                    parts=[{'start':0,'end':duration(source),'text':text}]
                command('ffmpeg','-nostdin','-v','error','-y','-i',str(source),'-af','loudnorm=I=-18:TP=-3:LRA=9','-ar','48000','-ac','1',str(wav))
                length=duration(wav); assets.append({'path':str(wav),'time':t}); providers.append(provider)
                for p in parts:
                    a=t+min(max(0,p['start']),length-.02); b=t+min(length,max(p['start']+.02,p['end'])); subtitles.append({'start':a,'end':b,'text':p['text']})
                if scene.get('beats'):
                    for j, index in enumerate(beat.get('actions',[])):
                        act=scene['actions'][index]; act['start']=round(t+(j/max(1,len(beat['actions'])))*length,3)
                t+=length+float(beat.get('pause',.24))
            scene['seconds']=max(scene.get('seconds',0),t+.35,max((a['start']+a.get('seconds',1.6)+.2 for a in scene['actions']),default=0))
            scene['seconds']=round(scene['seconds']*30+0.999)/30
            target=folder/f'{i}.wav'; cmd=['ffmpeg','-nostdin','-v','error','-y','-f','lavfi','-i','anullsrc=r=48000:cl=mono']
            for asset in assets:cmd.extend(['-i',asset['path']])
            filters=[f'[{j+1}:a]adelay={round(a["time"]*1000)}:all=1[d{j}]' for j,a in enumerate(assets)]
            mixed='[0:a]'+''.join(f'[d{j}]' for j in range(len(assets)))+f'amix=inputs={len(assets)+1}:normalize=0[m]'
            command(*cmd,'-filter_complex',';'.join(filters+[mixed]),'-map','[m]','-t',str(scene['seconds']),str(target))
            scene.update(audio=str(target.relative_to('public')),subtitles=subtitles,providers=providers)
    return data

if __name__=='__main__':
    src, dest, slug, fmt=sys.argv[1:]; data=json.loads(Path(src).read_text()); output=generate(data,Path('public/generated')/slug/fmt); Path(dest).write_text(json.dumps(output))
