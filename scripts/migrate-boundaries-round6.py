import json,re,copy
R='/home/claude/repo/lessons/'
def S(t,r): return ('scene_change',t,r)
def C(c): return ('continuation',c)
specs={
'fold-test-symmetry':{
 'groups':{'kite-a':range(0,7),'kite-b':range(8,11),'kite-d':range(12,15)},
 'b':{
 'B001':S('originIris','Opening: the lesson’s first canvas arrives from the fold axis.'),
 'B002':C('The same blue kite and its crease stay on screen.'),'B003':C('The same blue kite and its crease stay on screen.'),
 'B004':C('The same blue kite and its crease stay on screen.'),'B005':C('The same blue kite and its crease stay on screen.'),
 'B006':C('The same blue kite and its crease stay on screen.'),'B007':C('The same blue kite and its crease stay on screen.'),
 'B008':S('diamondBloom','The test resolves into a named idea: a new staged canvas with a title, so the kite is re-framed rather than continued.'),
 'B009':S('slashForward','A different notched kite replaces the first: a new test subject on a new sheet of paper.'),
 'B010':C('The same notched kite and its crease stay on screen.'),'B011':C('The same notched kite and its crease stay on screen.'),
 'B012':S('shutterSplit','The notch gets its own titled stage, so the kite is re-framed smaller beneath a kinetic caption.'),
 'B013':S('ledgerSplit','Back from the notch title to the full-size working view: the matching-distance check starts on a clear canvas.'),
 'B014':C('The same notched kite and its distance guides stay on screen.'),'B015':C('The same notched kite and its distance guides stay on screen.'),
 'B016':S('horizonStretch','The two kites finally share one canvas for the verdict: a genuinely new composition.')}},
'the-garden-path-parser':{
 'groups':{'rail-a':range(0,4),'rail-c':range(5,7),'rail-d':range(8,15)},
 'b':{
 'B001':S('marginSweep','Opening: the sentence rail arrives from the margin.'),
 'B002':C('The same word rail stays on screen.'),'B003':C('The same word rail stays on screen.'),'B004':C('The same word rail stays on screen.'),
 'B005':S('focusPin','The missing main verb gets a titled stage; the rail is re-framed smaller beneath a kinetic caption.'),
 'B006':S('reverseSweep','Back to the full-size rail for counting: the same words are tallied on a clear canvas.'),
 'B007':C('The same word rail and its counts stay on screen.'),
 'B008':S('diamondBloom','The bracket opening is named on a titled stage; the rail is re-framed beneath the caption.'),
 'B009':S('chevronReturn','The lesson backs up one word on a clear full-size canvas to revise the structure.'),
 'B010':C('The same word rail stays on screen.'),'B011':C('The same word rail stays on screen.'),'B012':C('The same word rail stays on screen.'),
 'B013':C('The same word rail stays on screen.'),'B014':C('The same word rail stays on screen.'),'B015':C('The same word rail stays on screen.'),
 'B016':S('cornerDrift','The closing test of an earlier boundary is titled on a new stage with the rail re-framed.')}}}
for slug,sp in specs.items():
    if slug=='fold-test-symmetry': continue
    d=R+slug+'/blueprint/'
    bt=sp['b']; ids=list(bt)
    tin={}
    for i,b in enumerate(ids): tin[b]='none' if bt[b][0]=='continuation' else bt[b][1]
    for n in (1,2):
        j=json.load(open(d+f'chunk-0{n}.json')); md=open(d+f'chunk-0{n}.md').read()
        for beat in j['beats']:
            b=beat['id']; k=ids.index(b); spec=bt[b]
            if spec[0]=='continuation':
                beat['boundary']={'type':'continuation','carries':spec[1]}; why='Continues without a transition: '+spec[1]
            else:
                beat['boundary']={'type':'scene_change','reason':spec[2]}; why=spec[2]
            beat['transitions']['in']={'type':tin[b],'motivation':why if len(why)>=6 else 'No transition: the scene carries on.'}
            nxt=tin[ids[k+1]] if k+1<len(ids) else beat['transitions']['out']['type']
            if k+1<len(ids):
                beat['transitions']['out']={'type':nxt,'motivation':(bt[ids[k+1]][2] if bt[ids[k+1]][0]=='scene_change' else 'The next beat continues on the same screen, so no transition fires.')}
            old=f"**In / out:** {re.escape('')}"
            line=re.search(r'\*\*In / out:\*\* [^\n]*',md[md.index(f'### {b} '):])
            seg=md.index(f'### {b} ')
            pat=re.compile(r'\*\*Boundary:\*\* [^\n]*')
            m=pat.search(md,seg)
            if spec[0]=='continuation': rep=f"**Boundary:** continuation. {spec[1]} No transition (in: none, out: {nxt}).\n"[:-1]
            else: rep=f"**Boundary:** scene_change. {spec[2]} Transition in: {tin[b]}; out: {nxt}."
            md=md[:m.start()]+rep+md[m.end():]
        json.dump(j,open(d+f'chunk-0{n}.json','w'),indent=1,ensure_ascii=False); open(d+f'chunk-0{n}.json','a').write('\n')
        open(d+f'chunk-0{n}.md','w').write(md)
    # lesson.json
    lp=R+slug+'/lesson.json'; l=json.load(open(lp)); sc=l['formats']['long']
    for i,s in enumerate(sc):
        b=ids[i]; s['transitionIn']=tin[b]
        s['transitionOut']=tin[ids[i+1]] if i+1<len(ids) else s['transitionOut']
    for cid,rng in sp['groups'].items():
        for i in rng:
            a=[x for x in sc[i]['actions'] if x['kind']!='kinetic'][0]; a['carryId']=cid
    if slug=='fold-test-symmetry':
        for i in range(1,16):
            if tin[ids[i]]=='none':
                prev=[x for x in sc[i-1]['actions'] if x['kind']=='scene3d'][0]; cur=[x for x in sc[i]['actions'] if x['kind']=='scene3d'][0]
                fin=dict(prev.get('init',{}))
                for k in prev.get('keys',[]): fin.update(k['set'])
                for key in ('foldDeg','orbitDeg','crease'): cur['init'][key]=fin.get(key,cur['init'].get(key))
    json.dump(l,open(lp,'w'),indent=1,ensure_ascii=False); open(lp,'a').write('\n')
    print(slug,'ok')
