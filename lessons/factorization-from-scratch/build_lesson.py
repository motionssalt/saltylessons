"""Compile the committed blueprint and the scene-specific choreography into lesson.json."""
import json, re
from pathlib import Path

ROOT=Path(__file__).parent
TITLE='Factorization From Scratch: Multiplication Played Backwards'
WORD=re.compile(r"[^\W_]+(?:['’\-][^\W_]+)*",re.U)



def tile_piece(a,b,label,color):
    return dict(a=dict(zip('xywh',a)),b=dict(zip('xywh',b)),label=label,color=color)

def morph(spec, dimensions):
    return dict(pieces=[tile_piece(*p) for p in spec],dims=[dict(from_=a,to=b,side=side,text=label) for a,b,side,label in dimensions])

def area(n):
    # x is represented by five visual units; numeric strips keep their relative lengths.
    m=n if n==5 else 3
    data=morph([
      ((0,0,5,5),(0,0,5,5),'x²','gold'),
      ((5.5,-.4,n,5),(5,0,n,5),f'{n}x','teal'),
      ((-.65,5.6,5,m),(0,5,5,m),f'{m}x','teal'),
      ((5.7,5.9,n,m),(5,5,n,m),str(n*m),'ink'),
    ], [([0,0],[5+n,0],'top',f'x + {n}'),([5+n,0],[5+n,5+m],'right',f'x + {m}')])
    return data

# Every event is anchored to a real spoken word. Resolve occurrence explicitly when needed.
class Scene:
    def __init__(self,b,vertical):
        self.b=b
        self.words=WORD.findall(b['narration'].lower())
        self.vertical=vertical
        self.actions=[]
        self.used=set()
    def cue(self,word=None,rule='noun',nth=1):
        word=(word or self.words[0]).lower()
        if self.words.count(word)<nth:
            raise ValueError(f'{self.b["id"]}: missing cue {word} occurrence {nth}')
        self.used.add((word,nth))
        return dict(word=word,rule=rule,**({'nth':nth} if nth>1 else {}))
    def key(self,word,state,nth=1,dur=.55,rule='count',sfx=None):
        return dict(cue=self.cue(word,rule,nth),set=state,dur=dur,ease='editorial',**({'sfx':sfx} if sfx else {}))
    def add(self,kind,word,pos,enacts,sfx='none',rule='noun',nth=1,**props):
        self.actions.append(dict(kind=kind,beatId=self.b['id'],cue=self.cue(word,rule,nth),pos=dict(zip('xywh',pos)),enacts=enacts,sfx=sfx,**props))
    def eq(self,word,tex,row=0,nth=1,sfx='none',color='ink',carry=None):
        ys=(.11,.23,.35,.47,.59,.695,.22,.67,.09)
        y=ys[row]
        self.add('equation',word,(.13,y,.74,.118),f'Writes {tex} in a fixed, readable row.',sfx,nth=nth,tex=tex,steady=True,color=color,**({'carryId':carry} if carry else {}))
    def visual(self,word,gen,props,init,keys,enacts,pos=(.13,.16,.74,.43),sfx='none',**extra):
        if gen=='layoutmorph':
            for d in props.get('dims',[]):
                if 'from_' in d: d['from']=d.pop('from_')
        self.add('visual',word,pos,enacts,sfx,gen=gen,props=props,init=init,keys=keys,**extra)
    def tiles(self,word,tiles,keys,enacts,pos=(.13,.22,.74,.17),sfx='none',**props):
        self.visual(word,'tiles',dict(tiles=tiles,**props),dict(show=0),keys,enacts,pos,sfx)
    def kinetic(self,word,text,nth=1,y=.11,sfx='none',style='beatPop',impact=None):
        self.add('kinetic',word,(.13,y,.74,.105),f'{style} lands the words “{text}” above the demonstration, with a terracotta emphasis sweep.',sfx,nth=nth,text=text,kineticStyle=style,emphasis=[max(text.split(),key=len)],align='center',**({'impact':impact} if impact else {}))
    def mark(self,word,kind,enacts,pos=(.20,.72,.60,.045),sfx='none',color='gold',nth=1):
        self.add(kind,word,pos,enacts,sfx,nth=nth,color=color)
    def layout(self,word,props,keys,enacts,**extras):
        self.visual(word,'layoutmorph',props,dict(m=0,show=len(props['pieces']),dims=0),keys,enacts,**extras)


def choreograph(s):
    k=s.key; e=s.eq; t=s.tiles; v=s.visual; l=s.layout; m=s.mark; h=s.kinetic
    b=s.b['id']
    if b=='B001':
        h('imagine','Factorization',sfx='pop',style='maskSlide')
        v('bags','bags',dict(groups=3,per=4),dict(show=0,spill=0,tag=0),[k('bags',{'show':3}),k('four',{'spill':1,'tag':1},dur=1.3,sfx='tick')],'Three canvas bags tip and group twelve oranges into three sets of four.',(.15,.245,.70,.36))
        e('plus',r'4+4+4',4); e('twelve',r'3\times4=12',5,sfx='chime',carry='twelve')
    elif b=='B002':
        e(None,'12',0,carry='twelve')
        nodes=[dict(x=x,y=y,label=label) for x,y,label in [(.5,.1,'12'),(.21,.39,'2'),(.72,.39,'6'),(.59,.82,'2'),(.85,.82,'3')]]
        v('also','tree',dict(nodes=nodes,edges=[[0,1],[0,2],[2,3],[2,4]]),dict(draw=0),[k('six',{'draw':.55},sfx='pop'),k('further',{'draw':1},sfx='tick'),k('together',{'hl':4},sfx='paper')],'Ink branches fan out from twelve and break six into its two prime factors.',(.15,.24,.70,.32))
        e('also',r'12=2\times6=1\times12',5); e('three',r'12=3\times4',4)
    elif b=='B003':
        h('factors','Factors stay',sfx='pop',style='maskSlide')
        t('one',['1','2','3','4','6','12'],[k('one',{'show':6},dur=2),k('twelve',{'hl':5},nth=2 if s.words.count('twelve')>1 else 1,sfx='tick')],'Six divisor tiles settle onto a single shelf.')
        h('multiples','Multiples keep going',y=.47,style='wave')
        t('counting',['6','12','18','⋯'],[k('counting',{'show':4},dur=1.4,sfx='paper'),k('upward',{'gap':44})],'The multiples spread outward toward an ellipsis.',(.13,.59,.74,.18))
    elif b=='B004':
        h(None,'Expansion',style='maskSlide')
        t('joins',['3','×','4','=','12'],[k('joins',{'show':5},sfx='tick'),k('takes',{'swap':1},dur=.8),k('simply',{'mark':'ok'},sfx='chime')],'The arithmetic tiles travel in arcs and reverse their reading order.',(.13,.275,.74,.26),swap=[4,3,0,1,2])
        h('backwards','Multiplication played backwards',y=.63,sfx='hit',style='slam',impact='reveal')
    elif b=='B005':
        t('letters',[{'t':'x','alt':'4'}],[k('letters',{'show':1},sfx='pop'),k('four',{'alt':1})],'The variable card flips to reveal its assigned value.',(.15,.12,.70,.21))
        e('twelve',r'3x=3\times4=12',3,sfx='tick'); e('sixteen',r'x^2=4\times4=16',5,sfx='chime')
    elif b=='B006':
        t(None,['3','x','+','5'],[k(None,{'show':4}),k('coefficient',{'hl':0},sfx='tick'),k('variable',{'hl':1}),k('constant',{'hl':3})],'Highlighter moves among coefficient, variable and constant.')
        e('coefficient',r'\text{coefficient}\quad\text{variable}\quad\text{constant}',3)
        e('apples',r'2x+3x=5x',4,sfx='pop'); e('cannot',r'2x+3y\ne5xy',5,sfx='wrong',color='rose')
    elif b in ('B007','B008'):
        p=morph([((0,0,4,2),(0,0,4,2),'2x','teal'),((5.2,0,3,2),(4,0,3,2),'6','gold')],[([0,0],[7,0],'top','x + 3'),([7,0],[7,2],'right','2')])
        if b=='B007':
            l(None,p,[k('bracket',{'m':1,'dims':1},sfx='paper'),k('expands',{'m':0,'dims':0},sfx='thud')],'The area rectangle separates into two colored regions, two x and six.',carryId='distributive-area')
            e('expands',r'2(x+3)=2x+6',4); e('negative',r'-2(x+3)=-2x-6',5,sfx='tick',color='rose')
        else:
            l(None,p,[k('backwards',{'m':1,'dims':1},sfx='paper'),k('unwraps',{'m':0,'dims':0},sfx='hit'),k('wraps',{'m':1,'dims':1},sfx='chime')],'The disjoint areas reassemble, open on expansion, then close back into a single rectangle.',carryId='distributive-area')
            e('factorizing',r'2x+6=2(x+3)',4); h('wraps','Factorization wraps',y=.71,style='slam')
    elif b=='B009':
        h(None,'Greatest common factor')
        for y,word,vals,i in [(.25,'eight',['1','2','4','8'],2),(.47,'twelve',['1','2','3','4','6','12'],3)]:
            t(word,vals,[k(word,{'show':len(vals)},sfx='pop' if word=='eight' else 'tick'),k('biggest',{'hl':i},nth=2)],'One factor shelf lights up four in common with the other shelf.',(.13,y,.74,.17))
        e('share',r'\gcd(8,12)=4',5,sfx='chime',color='teal')
    elif b=='B010':
        t('shared',['6x','+','12'],[k('shared',{'show':3},sfx='pop'),k('outside',{'hl':0,'gap':52},sfx='paper'),k('divide',{'hl':2})],'Space opens up for the common factor while each term highlights.')
        e('six',r'6x+12',0); e('divide',r'6x/6=x\quad 12/6=2',3); e('two',r'6(x+2)',5,sfx='tick',color='teal')
    elif b=='B011':
        e(None,r'12x^2+8x',0); e('common',r'4\cdot x=4x',1,sfx='tick',color='gold'); e('divide',r'12x^2\div4x=3x',2,sfx='pop'); e('over',r'8x\div4x=2',3,nth=2); e('answer',r'4x(3x+2)',5,sfx='correct',color='teal'); m('answer','underline','Cobalt underline sweeps under the complete factorization.',(.29,.765,.42,.05),color='teal')
    elif b=='B012':
        t('four',['ax','ay','bx','by'],[k('four',{'show':4},sfx='pop'),k('pairs',{'gap':56},sfx='tick'),k('twice',{'mark':'ok'},sfx='paper')],'Four algebra tiles separate to make the pair structure visible.')
        e('group',r'(ax+ay)+(bx+by)',3); e('bracket',r'a(x+y)+b(x+y)',4); e('factor',r'(a+b)(x+y)',5,color='teal')
    elif b=='B013':
        e('pair',r'xy+3x+2y+6',0,sfx='tick'); e('first',r'(xy+3x)+(2y+6)',1); e('second',r'x(y+3)+2(y+3)',2,sfx='pop'); m('both','circle','Terracotta ellipse isolates the two copies of the shared bracket.',(.17,.355,.66,.085)); e('answer',r'(y+3)(x+2)',5,sfx='chime',color='teal')
    elif b=='B014':
        e('quadratic',r'ax^2+bx+c\quad(a\ne0)',1,sfx='hit'); e('one',r'x^2+bx+c',2)
        h('multiply','Multiply to get c',y=.47,sfx='hit',style='slam'); h('add','Add to get b',y=.62,style='reveal'); m('swap','cross','Rose cross rejects swapping the two tests.',(.76,.45,.08,.24),sfx='wrong',color='rose')
    elif b in ('B015','T003'):
        first=s.words[0]
        l(first,area(2),[k('six',{'hl':3},sfx='tick'),k('three',{'m':1,'dims':1,'hl':-1},nth=2 if b=='B015' else s.words.count('three'),dur=1.1,sfx='chime')],'The four area pieces arc from the heap into one rectangle; rulers expose the x plus two and x plus three sides.',pos=(.13,.18,.74,.43),carryId='quadratic-area-'+b[0])
        e('five',r'2+3=5' if b=='T003' else r'2\cdot 3=6\quad 2+3=5',4)
        e('expand' if b=='B015' else 'three',r'(x+2)(x+3)' if b=='T003' else r'(x+2)(x+3)=x^2+5x+6',5,nth=s.words.count('three') if b=='T003' else 1,sfx='correct',color='teal')
    elif b=='B016':
        e(None,r'x^2-5x+6',0,sfx='wrong'); e('multiply',r'(-2)(-3)=6',2,sfx='tick'); e('add',r'(-2)+(-3)=-5',3); e('giving',r'(x-2)(x-3)',5,sfx='correct',color='teal')
    elif b=='B017':
        e(None,r'2x^2+7x+3',0); m('fails','cross','A rose X strikes through the shortcut method.',(.79,.105,.06,.08),sfx='wrong',color='rose')
        v('method','ladder',dict(rows=['Multiply a and c','Find the pair','Split bx','Group the terms','Factor each pair','Take the shared bracket']),dict(show=0),[k('multiply',{'show':2},sfx='pop'),k('find',{'show':3}),k('split',{'show':4}),k('group',{'show':6},sfx='tick')],'The AC ladder proceeds upward in six stages.',(.14,.25,.72,.53))
    elif b=='B018':
        for row,word,tex,fx in [(0,None,r'2x^2+7x+3','none'),(1,'six',r'2\times3=6,\quad 6+1=7','tick'),(2,'split',r'2x^2+6x+x+3','pop'),(3,'group',r'(2x^2+6x)+(x+3)','none'),(4,'gives',r'2x(x+3)+1(x+3)','none'),(5,'answer',r'(2x+1)(x+3)','chime')]:
            e(word,tex,row,sfx=fx,color='teal' if row==5 else 'ink')
    elif b=='B019':
        # a=6, b=2 illustration: move the 4-by-2 strip through a half-circle orientation change into a 2-by-4 column.
        p=morph([((0,0,6,4),(0,0,6,4),'','teal'),((0,4,4,2),(6,0,2,4),'','gold')],[([0,0],[8,0],'top','a + b'),([8,0],[8,4],'right','a − b')])
        p["pieces"][1]["quarterTurn"]=1
        l('squares',p,[k('becomes',{'m':1,'dims':1},dur=1.1,sfx='paper')],'A cut L-shaped area rearranges into a rectangle with dimension rulers.',pos=(.13,.13,.74,.33),sfx='thud')
        e('nine',r'x^2-9=(x-3)(x+3)',3); e('four',r'4x^2-9=(2x-3)(2x+3)',4); e('not',r'x^2+16\quad\text{not a difference}',5,sfx='wrong',color='rose')
    elif b=='B020':
        l('square',area(5),[k('twice',{'m':1,'dims':1,'hl':1},dur=1,sfx='tick'),k('middle',{'hl':2},nth=2)],'A perfect square assembles from the x-squared tile, twin strips and a corner.',pos=(.13,.16,.74,.40),sfx='pop')
        e('twenty-five',r'x^2+10x+25=(x+5)^2',4); e('sixteen',r'x^2-8x+16=(x-4)^2',5,sfx='chime',color='teal')
    elif b in ('B021','B022'):
        if b=='B021':
            a=[(None,r'2x^2-18'),('common',r'2(x^2-9)'),('job',r'2(x-3)(x+3)')]
        else:
            a=[(None,r'3x^2+15x+18'),('leaving',r'3(x^2+5x+6)'),('answer',r'3(x+2)(x+3)')]
        for (word,tex),row,fx in zip(a,[0,2,5],['pop','tick','correct']): e(word,tex,row,sfx=fx,color='teal' if row==5 else 'ink')
        m('squares' if b=='B021' else 'friend','arrow','An animated terracotta arrow points from the inner pattern to the fully factored product.',(.38,.49,.24,.09))
    elif b=='B023':
        v(None,'balance',dict(leftLabel='Product',rightLabel='Original'),dict(tilt=-8),[k('expand',{'tilt':6},sfx='tick'),k('right',{'tilt':0},sfx='correct')],'The brass beam tips as the product is expanded and settles level when the formulas match.',(.22,.105,.56,.35),sfx='pop')
        e('expand',r'(x+3)(x+4)=x^2+4x+3x+12',4); e('original',r'x^2+7x+12',5,color='teal')
    elif b=='B024':
        e('trap',r'2(x+6)=2x+12\ne2x+6',0,sfx='wrong',color='rose'); e('divide',r'2x+6=2(x+3)',2,sfx='correct',color='teal'); h('swap','Product is not sum',y=.49,style='maskSlide'); h('negative','Keep the negative sign',y=.68,sfx='hit',style='slam')
    elif b=='B025':
        v(None,'ladder',dict(rows=['Common factor?','Four terms?','Monic quadratic?','Use the AC method?','Square pattern?','Expand to check']),dict(show=0),[k('common',{'show':1},sfx='pop'),k('group',{'show':2}),k('plus',{'show':3}),k('number',{'show':4}),k('difference',{'show':5},sfx='tick'),k('expanding',{'show':6,'hl':5},sfx='chime')],'A step-by-step exam route lights up as each decision is narrated.',(.14,.14,.72,.63))
    elif b=='B026':
        e(None,r'3\times4=12',0,sfx='paper',carry='twelve'); e('worked',r'2x+6=2(x+3)',2); e('magic',r'x^2+5x+6=(x+2)(x+3)',4); h('backwards','Work backwards',y=.71,sfx='chime',style='reveal')
    elif b=='T001':
        h('secret','Factorization',sfx='pop',style='maskSlide')
        p=morph([((0,0,3,3),(0,0,3,3),'','teal'),((4.3,0,3,3),(3,0,3,3),'','gold')],[([0,0],[6,0],'top','One product')])
        l('algebra',p,[k('wrapping',{'m':1,'dims':1}),k('expanding',{'m':0,'dims':0},dur=1)],'Two gift panels close like a wrapped package and open to reveal the individual terms.',pos=(.13,.23,.74,.36))
        h('backwards','Multiplication backwards',y=.64,sfx='hit',style='slam',impact='reveal')
    elif b=='T002':
        e('multiply',r'(x+2)(x+3)',0,sfx='pop'); l('out',area(2),[k('squared',{'m':1,'dims':1}),k('meets',{'m':0,'dims':0},sfx='tick')],'The product separates into four multiplication regions.',pos=(.13,.235,.74,.38),carryId='quadratic-area-T')
        e('six',r'x^2+5x+6',5,sfx='chime')
    elif b=='T004':
        l(None,area(2),[k('times',{'m':1,'dims':1}),k('again',{'m':0,'dims':0},sfx='correct')],'The fitted rectangle reopens to show the four expanded terms.',pos=(.13,.25,.74,.35),carryId='quadratic-area-T')
        e('times',r'(x+2)(x+3)',0); e('started',r'x^2+5x+6',5,sfx='chime',color='teal')
    elif b=='T005':
        v('common','ladder',dict(rows=['Common factor','Grouping','AC method','Special patterns']),dict(show=0),[k('common',{'show':1},sfx='pop'),k('grouping',{'show':2}),k('method',{'show':3}),k('pattern',{'show':4})],'Four method labels settle on the vertical practice shelf.',(.13,.14,.74,.43))
        h('afraid','You can factorize',y=.63,sfx='hit',style='slam',impact='reveal')
    else: raise ValueError(b)

CAMERA={'push':'pushIn','pull':'pullBack','zoom':'zoomFocus','pan':'pan','follow':'followActive','tilt':'pushIn','rackFocus':'zoomFocus','whipPan':'pan'}
CUT={'fadePaper':'wipe','arcCarry':'carry','matchCut':'matchCut','slideLeft':'slideLeft','zoomThrough':'zoomThrough'}
STEPS={'B011','B013','B015','B018','B022'}

def build(bp):
    vertical=bp['format']=='teaser'
    scenes=[]
    concept_seconds={}
    for b in bp['beats']:
        s=Scene(b,vertical)
        choreograph(s)
        seconds=round(len(s.words)*60/133+1.28,2)
        if b['id'] in STEPS: seconds=max(seconds,11)
        mode=CAMERA[b['camera']['moves'][0]]
        camera=dict(mode=mode,fromZoom=1.025 if mode=='pullBack' else 1,toZoom=1 if mode=='pullBack' else 1.025,focusX=.5,focusY=.42)
        if mode=="pushIn": camera["zoom"]=1.065
        if mode=='pan': camera.update(fromX=-18,toX=18,zoom=1.035)
        scene=dict(heading=b['sceneHeading'][:42],concept=b['concept'],beatIds=[b['id']],seconds=seconds,transition=CUT[b['transitions']['in']['type']],camera=camera,focusMode='all',mood='resolve' if b['emotion']=='triumphant' else 'curious',metaphor=dict(id='wrap-unwrap-and-area-tiles',why_this_visual='Paper parcels and cut-area pieces make a reversible change of form tangible while preserving the same quantities.'),beats=[dict(text=b['narration'],actions=list(range(len(s.actions))),delivery='hard_step' if b['id'] in STEPS else 'explain',prePause=.30,pause=.68,beatIds=[b['id']])],actions=s.actions)
        if b['id'] in STEPS: scene['step']=True
        scenes.append(scene)
        concept_seconds[b['concept']]=concept_seconds.get(b['concept'],0)+seconds
    for c,secs in concept_seconds.items():
        group=[a for a in scenes if a['concept']==c]
        if not vertical and secs<30.2:
            for a in group: a['seconds']=round(a['seconds']+(30.3-secs)/len(group),2)
    if vertical and sum(x['seconds'] for x in scenes)<60.5:
        gap=60.6-sum(x['seconds'] for x in scenes)
        for a in scenes: a['seconds']=round(a['seconds']+gap/len(scenes),2)
    return scenes

if __name__=='__main__':
    bps=[json.loads((ROOT/name).read_text()) for name in ['blueprint.json','blueprint.teaser.json']]
    lesson=dict(title=TITLE,voice='sarah',voice_choice_reason='Sarah’s warm, curious delivery suits first-time algebra learners; her measured pace leaves room for worked examples and supports the same bright tone in the teaser.',ttsModel='s3-pro-free',syncVersion=3,blueprintVersion=1,theme='light',music=dict(enabled=True,mood='curious'),sfx='foley',formats={bp['format']:build(bp) for bp in bps})
    (ROOT/'lesson.json').write_text(json.dumps(lesson,indent=2,ensure_ascii=False)+'\n')
