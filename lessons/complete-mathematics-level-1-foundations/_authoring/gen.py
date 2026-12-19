#!/usr/bin/env python3
"""Expands compact beat specs (spec_long.py / spec_teaser.py) into chunk JSON + MD and manages CHUNKS.json."""
import json, re, sys, importlib, os
HERE = os.path.dirname(os.path.abspath(__file__)); LESSON = os.path.dirname(HERE)
STEADY_IN = "inkRise paperSlip counterSlide softFocus baselineLock railApproach".split()
STEADY_OUT = "inkLift paperReturn reverseRail softenAway baselineLower railDepart".split()
PROP_IN = "arcingLift hingeUnfold rubberPull stampSnap foldedDrop orbitDock perspectiveRush buoyantLift letterpress ribbonSweep springPin softLanding".split()
PROP_OUT = "arcAway hingeShut rubberRelease stampRecoil foldedFall orbitRelease perspectiveRetreat buoyantDrift pressAway ribbonPeel pinRelease settleUnder".split()
ACC = "breath lean nudge tickShake squashTap arcEcho".split()
WORDS = re.compile(r"[\w]+(?:['’][\w]+)*", re.U)
MOTIF = {  # one deliberate design-language rule per move, reused wherever the move appears
 "inkRise":"Working text and equations always rise into place on inkRise, so rising ink tells the learner this line is part of the working.",
 "paperSlip":"New labels and definitions slide in sideways on paperSlip, like a slip of paper pushed across the desk.",
 "counterSlide":"Answers arrive from the right on counterSlide, the opposite side to the question, so the reply feels like a counter-move.",
 "softFocus":"Quiet supporting captions fade up on softFocus so they never compete with the hero object.",
 "baselineLock":"Numerals that sit on a shared baseline lock down with baselineLock so columns line up the way written arithmetic does.",
 "railApproach":"Items belonging to a row or list glide along railApproach, reinforcing that they travel on one rail in order.",
 "arcingLift":"Illustrative props lift in on arcingLift so they read as physical objects tossed onto the table.",
 "hingeUnfold":"Cards and panels open on hingeUnfold, the way a folded worksheet opens to reveal its contents.",
 "rubberPull":"Stretchy bars and ribbons arrive on rubberPull, matching their elastic job of showing how a quantity is stretched or shared.",
 "stampSnap":"Final results and named categories land on stampSnap, like a rubber stamp confirming the answer.",
 "foldedDrop":"Tokens dropped into a container fall in on foldedDrop, so every drop reads as an item joining a group.",
 "orbitDock":"Objects that join an existing structure dock in on orbitDock, curving into place from outside.",
 "perspectiveRush":"Big reveals rush forward on perspectiveRush to mark a moment the learner should notice.",
 "buoyantLift":"Things that rise or accumulate float up on buoyantLift, matching quantities that grow.",
 "letterpress":"Rules and key facts press down on letterpress, as if printed into the page permanently.",
 "ribbonSweep":"Connectors and links sweep across on ribbonSweep, tracing the relationship between two things.",
 "springPin":"Pointers and markers pin into place on springPin, showing exactly which item the narration names.",
 "softLanding":"Gentle supporting props settle on softLanding, calm enough not to pull focus from the working.",
 "inkLift":"Working lines leave on inkLift, the reverse of inkRise, so finished working lifts away cleanly.",
 "paperReturn":"Labels return to the margin on paperReturn once they have been read.",
 "reverseRail":"List items exit along reverseRail, the reverse of railApproach.",
 "softenAway":"Captions soften away so the next idea gets a clean field.",
 "baselineLower":"Numerals lower off their baseline on baselineLower when a column is finished.",
 "railDepart":"Rail items depart on railDepart once the whole list has been read.",
 "arcAway":"Props leave on arcAway, tossed off the table in the reverse of arcingLift.",
 "hingeShut":"Panels fold shut on hingeShut when their content has been used.",
 "rubberRelease":"Stretched bars spring back on rubberRelease, showing the share has been given out.",
 "stampRecoil":"Stamps lift away on stampRecoil after the answer has been read.",
 "foldedFall":"Used tokens fall out on foldedFall, as if emptied from a container.",
 "orbitRelease":"Docked objects leave on orbitRelease, curving back out of the structure.",
 "perspectiveRetreat":"Big reveals retreat on perspectiveRetreat so the viewer feels the scene pull back.",
 "buoyantDrift":"Floating items drift off on buoyantDrift when the quantity they showed is done.",
 "pressAway":"Printed rules press away on pressAway when the next rule replaces them.",
 "ribbonPeel":"Connectors peel off on ribbonPeel once the relationship has been shown.",
 "pinRelease":"Markers release on pinRelease when the narration moves on to the next item.",
 "settleUnder":"Supporting props settle under the main stage on settleUnder.",
 "breath":"A slow breath keeps a held prop alive while the narration is explained, without distracting from it.",
 "lean":"A lean points a prop toward the item being named.",
 "nudge":"A nudge says this item has just been counted or compared.",
 "tickShake":"A tick shake marks a small correction or a count.",
 "squashTap":"A squash tap is a soft thump for something landing or being confirmed.",
 "arcEcho":"An arc echo trails a moved object so the eye follows where it went."}
def words(t): return [w.lower().replace('’',"'") for w in WORDS.findall(t)]
def has(n,w,k=1): return words(n).count(w.lower())>=k
def load(fmt):
    m=importlib.import_module('spec_long' if fmt=='long' else 'spec_teaser'); return m
def folder(fmt): return os.path.join(LESSON,'blueprint' if fmt=='long' else 'blueprint-teaser')
def meta(fmt,m):
    return dict(version=2,slug=os.path.basename(LESSON),format=fmt,aspect='1920x1080' if fmt=='long' else '1080x1920',title=m.TITLE,level='Any level',voice='sarah',imaginationRuleAcknowledged=True,round=7,theme='light',**({'verticalLayout':m.VERTICAL} if fmt=='teaser' else {}))
class Rot:
    def __init__(s): s.i={'si':0,'so':0,'pi':0,'po':0,'ac':0}
    def nxt(s,k,pool): v=pool[s.i[k]%len(pool)]; s.i[k]+=1; return v
def expand(fmt):
    m=load(fmt); rot=Rot(); out=[]; prev_end=m.OPENING; idx=0; prefix='B' if fmt=='long' else 'T'
    allb=[b for c in m.CHUNKS for b in c['beats']]; n_all=len(allb)
    for ci,c in enumerate(m.CHUNKS):
        bl=[]
        for bi,b in enumerate(c['beats']):
            idx+=1; bid=f"{prefix}{idx:03d}"
            last=(bi==len(c['beats'])-1)
            if last:
                nb=m.CHUNKS[ci+1]['first_b'] if ci+1<len(m.CHUNKS) else None
                if ci+1<len(m.CHUNKS) and m.CHUNKS[ci+1]['beats']: assert (m.CHUNKS[ci+1]['beats'][0].get('b') or None)==nb, f"{bid}: next chunk first beat boundary differs from META first_b"
                nxt_exists = ci+1<len(m.CHUNKS)
            else:
                nb=c['beats'][bi+1].get('b'); nxt_exists=True
            nxt=True if nxt_exists else None
            exit_clear = nxt is not None and nb is not None
            def _pos(e):
                ws=words(b['n']); t=e[6].lower(); k=(e[9] if len(e)>9 else 1); c=0
                for i,w in enumerate(ws):
                    if w==t:
                        c+=1
                        if c==k: return i
                return 0
            b['els']=sorted(b['els'],key=_pos)
            els=[]; used=set()
            for e in b['els']:
                eid,typ,w,h,x,y,trig=e[:7]; rule=e[7] if len(e)>7 else 'noun'
                assert has(b['n'],trig), f"{bid}: trigger {trig!r} not in narration"
                assert x-w/2>=150 and x+w/2<=1770 and y-h/2>=40 and y+h/2<=870, f"{bid}: {eid} outside safe zone"
                steady = typ in ('equation','text')
                ent=rot.nxt('si',STEADY_IN) if steady else rot.nxt('pi',PROP_IN)
                ext='carry' if not exit_clear else (rot.nxt('so',STEADY_OUT) if steady else rot.nxt('po',PROP_OUT))
                motion='hold' if steady else rot.nxt('ac',ACC)
                used.update([x for x in [ent,motion]+([] if ext=='carry' else [ext]) if x not in ('hold','carry')])
                els.append(dict(id=eid,type=typ,position=dict(x=x,y=y),size=dict(width=w,height=h),layer=len(els)+1,depth=0 if steady else 12*len(els),
                  entrance=ent,exit=ext,motion=motion,
                  exitTiming=('Stay on screen through the next beat; it clears with the whole scene at the next scene change.' if ext=='carry' else 'Clears with the scene change that follows this beat, after the narration finishes.') ,
                  easing='Decelerate in, settle, hold while the narration names it.' if steady else 'Anticipate, travel on a short arc, settle with a small follow-through.',
                  timing=f'Lands on \u201c{trig}\u201d; the beat holds still afterwards so the learner can read it.',
                  secondary=(e[8] if len(e)>8 and e[8] else b.get('feel','A faint shadow settles a moment after the object stops.')),
                  trigger=dict(word=trig,**({'nth':e[9]} if len(e)>9 else {}))))
                if len(e)>9 and not has(b['n'],trig,e[9]): raise SystemExit(f'{bid}: nth')
            sfxw=b.get('sfx')
            sfx=[]; 
            if sfxw:
                for t,wd,db in sfxw:
                    assert has(b['n'],wd), f"{bid}: sfx word {wd!r} not in narration"
                    sfx.append(dict(type=t,trigger=dict(word=wd),layer='close tactile foley',relativeDb=db,motionLink=b.get('feel','The foley lands with the motion it belongs to.')))
            plan=dict(compositionStart=prev_end,compositionEnd=b['v'],elements=els,sfx=sfx)
            if not sfx: plan['silenceReason']=b.get('quiet','The narration carries this beat; silence lets the number being said stand alone.')
            plan['motifs']={mv:MOTIF[mv] for mv in sorted(used)}
            tin = b['b'][0] if b.get('b') else 'none'
            tout = nb[0] if (nxt is not None and nb) else 'none'
            if idx==1: tin=m.OPENING_TRANSITION
            boundary=dict(type='scene_change',reason=m.OPENING_REASON) if idx==1 else (dict(type='scene_change',reason=b['b'][1]) if b.get('b') else dict(type='continuation',carries=b.get('carries',prev_end[:160] if len(prev_end)>=12 else 'the previous composition stays on screen')))
            first=els[0]['trigger']['word']
            beat=dict(id=bid,concept=b.get('c',c['concept']),narration=b['n'],emotion=b.get('em','curious'),energy=b.get('en','medium'),signatureMoment=bool(b.get('sig')),
              visuals=dict(description=b['v'],drawOrder=[e['id'] for e in els],palette=b.get('pal',c['palette']),sizes=b.get('sizes','Numerals and equations at least 72 px, labels at least 40 px, everything above the bottom 18% of the frame.' if fmt=='long' else 'Numerals and equations at least 96 px, labels at least 52 px, centred in the safe column.'),readabilityNote=b.get('read','Working numbers stay still and high-contrast while they are being said.')),
              camera=dict(moves=[b.get('cam','static')],when=b.get('camwhen',f'On \u201c{first}\u201d.'),why=b.get('why','The framing stays put so the working stays readable.')),
              motion=dict(techniques=b.get('t',['editorial']),feel=b.get('feel','Soft, tactile and deliberate.')),threeD=None,
              transitions=dict(**{'in':dict(type=tin,motivation=(b['b'][1] if b.get('b') else (m.OPENING_REASON if idx==1 else 'The same elements carry on, so no transition fires.')))},out=dict(type=tout,motivation=(nb[1] if tout!='none' else 'The next beat continues on the same screen, so no transition fires.'))),
              sound=dict(sfx=[dict(cue=s['type'],word=s['trigger']['word'],moment=s['motionLink']) for s in sfx],music=b.get('music',c.get('musicLine','The single continuous bed stays under the voice.'))),
              sync=[dict(word=e['trigger']['word'],rule=(b['els'][i][7] if len(b['els'][i])>7 else 'noun'),visual=e['id']) for i,e in enumerate(els)],
              wowFactor=b.get('wow',b['v'].split('. ')[0][:140]),complexity=b.get('cx','medium'),status='planned',plan=plan,boundary=boundary,
              background=b.get('bg',c['bg']),focusMoment=b.get('fm'),recipe=b.get('recipe'))
            for k in ('focusMoment','recipe'):
                if beat[k] is None: del beat[k]
            bl.append(beat); prev_end=b['v']
        out.append((c,bl))
    return m,out
def md_for(num,c,bl):
    s=[f"## chunk-{num:02d} \u2014 {c['title']}\n\n{c['arc']}\n"]
    for b in bl:
        el=b['plan']['elements']; ch=b['camera']
        s.append(f"### {b['id']} \u2014 {b['narration']}\n\n**Start:** {b['plan']['compositionStart']}\n\n**End:** {b['plan']['compositionEnd']}\n\n**Choreography:** {ch['moves'][0]} on *{ch['when'].strip('On \u201c.\u201d')}*. {b['motion']['feel']} "+', '.join(f"{e['id']}: {e['entrance']}\u2192{e['exit']}" for e in el)+f".\n\n**Background / focus:** {b.get('background')} / {b.get('focusMoment','none')}.\n\n**Boundary:** {b['boundary']['type']}. "+(b['boundary'].get('reason') or ('Carries: '+b['boundary']['carries']))+f" Transition in: {b['transitions']['in']['type']}; out: {b['transitions']['out']['type']}.\n\n**Sound:** "+('; '.join(f"{s_['type']} at {s_['relativeDb']} dB relative to voice on \u201c{s_['trigger']['word']}\u201d" for s_ in b['plan']['sfx']) or 'silence \u2014 '+b['plan']['silenceReason'])+"\n")
    return '\n'.join(s)
def cont_md(c): 
    k=c['continuity']; return "### Continuity\n\n"+f"Visual language: {k['visualLanguage']} On screen at the end: {k['onScreen']} Hand-off: {k['handoff']}\n"
def script_lines(fmt):
    p=os.path.join(LESSON,'SCRIPT.md' if fmt=='long' else 'SCRIPT.teaser.md'); return open(p,encoding='utf8').read()
def check_narration(fmt,m,out):
    lines=script_lines(fmt).split('\n')
    for i,(c,bl) in enumerate(out,1):
        a,b=c['span']; exp=[]
        for l in lines[a-1:b]:
            l=l.strip()
            if not l or l.startswith('#') or l.startswith('>'): continue
            exp+=words(l)
        got=[w for x in bl for w in words(x['narration'])]
        if exp!=got:
            d=next((j for j,(p,q) in enumerate(zip(exp,got)) if p!=q),min(len(exp),len(got)))
            raise SystemExit(f"chunk-{i:02d}: narration differs from script span at word {d+1}: expected {exp[d:d+4]} got {got[d:d+4]} (exp {len(exp)}, got {len(got)})")
def check_one(fmt,m,out,i):
    sub=[o for o in out]; mm=m
    lines=script_lines(fmt).split('\n'); c,bl=out[i-1]; a,b=c['span']; exp=[]
    for l in lines[a-1:b]:
        l=l.strip()
        if l and not l.startswith('#') and not l.startswith('>'): exp+=words(l)
    got=[w for x in bl for w in words(x['narration'])]
    if exp!=got:
        d=next((j for j,(p,q) in enumerate(zip(exp,got)) if p!=q),min(len(exp),len(got)))
        raise SystemExit(f"chunk-{i:02d}: narration differs at word {d+1}: expected {exp[d:d+4]} got {got[d:d+4]} (exp {len(exp)}, got {len(got)})")
def manifest_path(fmt): return os.path.join(folder(fmt),'CHUNKS.json')
def cmd_plan(fmt):
    m=load(fmt); os.makedirs(folder(fmt),exist_ok=True); ch=[]
    for i,c in enumerate(m.CHUNKS,1):
        ch.append(dict(id=f'chunk-{i:02d}',scriptSpan=dict(start=c['span'][0],end=c['span'][1]),durationSeconds=c['dur'],emotionalArc=c['arc'],status='pending',musicPlan=c['music']))
    json.dump(dict(metadata=meta(fmt,m),chunks=ch),open(manifest_path(fmt),'w',encoding='utf8'),indent=2,ensure_ascii=False); print('manifest',len(ch),'chunks')
def set_status(fmt,i,status,finding=None):
    p=manifest_path(fmt); d=json.load(open(p,encoding='utf8')); c=d['chunks'][i-1]; c['status']=status
    if finding: c['reviewFinding']=finding
    json.dump(d,open(p,'w',encoding='utf8'),indent=2,ensure_ascii=False)
def cmd_write(fmt,i):
    m,out=expand(fmt); out=[o for o in out if o[1]]; check_narration(fmt,m,out) if len(out)==len(m.CHUNKS) else check_one(fmt,m,out,i); c,bl=out[i-1]
    f=folder(fmt); name=f'chunk-{i:02d}'
    json.dump(dict(beats=bl,continuity=c['continuity']),open(os.path.join(f,name+'.json'),'w',encoding='utf8'),indent=2,ensure_ascii=False)
    open(os.path.join(f,name+'.md'),'w',encoding='utf8').write(md_for(i,c,bl)+'\n'+cont_md(c))
    set_status(fmt,i,'written'); print(name,len(bl),'beats written')
if __name__=='__main__':
    sys.path.insert(0,HERE); op,fmt=sys.argv[1],sys.argv[2]
    if op=='plan': cmd_plan(fmt)
    elif op=='write': cmd_write(fmt,int(sys.argv[3]))
    elif op=='review': set_status(fmt,int(sys.argv[3]),'reviewed',sys.argv[4])
