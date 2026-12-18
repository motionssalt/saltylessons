import sys
sys.path.insert(0, 'scripts')
from author import Lesson, A

L = Lesson('benchmark-3', 'What a derivative really is (benchmark 3)')
FN = '1.6+1.2*sin(x)'
GRAPH = dict(fn=FN, xr=[-0.3, 6.6], yr=[-0.3, 3.4], curveColor='teal')

L.concept('Slope at a single point')
L.scene('A slope at one point', metaphor=('hill-tangent-slider', 'A hill with a sliding touch-line lets you feel steepness change point by point.'),
        camera={'mode': 'pushIn', 'zoom': 1.04}, transition='slideLeft', seconds=8)
L.beat('hook', 'A curve keeps bending, so how can it have a slope at just one point?', [
    A.visual('graph2', 'curve', (0.09, 0.05, 0.58, 0.92), props=GRAPH, init={'draw': 0, 'x': None, 'tangent': 0},
             keys=[('bending', {'draw': 1}, 1.6)]),
])
L.beat('explain', 'Here is the trick. Zoom in close enough, and any smooth curve starts to look like a straight line.', [
    A.write('zoom in close', 'Zoom', (0.7, 0.06, 0.26, 0.1), color='teal'),
], pre=0.2)
L.beat('explain', 'Pick a point on it. Now draw the one straight line that just touches the curve there.', [
    A.write('one touching line', 'touches', (0.7, 0.2, 0.26, 0.12), color='gold'),
], pre=0.2)
L.beat('explain', 'That touching line is the tangent, and its steepness is the slope right here.', [
    A.write('slope = steepness', 'steepness', (0.68, 0.36, 0.3, 0.1), color='gold'),
])
L.beat('explain', 'Slide the point along, and watch the tangent tilt: steep going up, flat at the top, steep going down.', [
    A.equation(r'\text{steep}\;\to\;\text{flat}\;\to\;\text{steep}', ('flat', 'punch'), (0.7, 0.58, 0.26, 0.12), color='gold', impact='reveal'),
])
# graph keys are attached after the beats exist (same action, three more words)
g = L.data['long'][-1]['actions'][0]
g['keys'] += [
    {'cue': {'word': 'point', 'rule': 'noun', 'beat': 2}, 'set': {'x': 0.9}, 'dur': 0.5},
    {'cue': {'word': 'touches', 'rule': 'noun', 'beat': 2}, 'set': {'tangent': 1}, 'dur': 0.7},
    {'cue': {'word': 'Slide', 'rule': 'noun', 'beat': 4}, 'set': {'x': 1.1}, 'dur': 1.4, 'ease': 'morph'},
    {'cue': {'word': 'flat', 'rule': 'punch', 'beat': 4}, 'set': {'x': 1.5708}, 'dur': 0.9, 'ease': 'morph'},
    {'cue': {'word': 'down', 'rule': 'noun', 'beat': 4}, 'set': {'x': 3.3}, 'dur': 1.0, 'ease': 'morph'},
]

L.concept('Slope is a rate of change')
L.scene('Slope is a rate', metaphor=('distance-curve-speed-gauge', 'A speed gauge beside the curve shows that steepness is how fast something changes.'),
        camera={'mode': 'pushIn', 'zoom': 1.04}, transition='carry', seconds=8)
L.beat('story', 'Why care? Because slope is a rate. If the curve is distance travelled, the slope is speed.', [
    A.visual('graph2', 'Why', (0.08, 0.05, 0.54, 0.92), props=GRAPH, init={'draw': 1, 'x': 0.9, 'tangent': 1}),
    A.visual('meter', 'speed', (0.66, 0.1, 0.3, 0.7), props={'min': 0, 'max': 1.5, 'step': 0.5, 'unit': '', 'label': 'speed'}, init={'value': 0.0}, keys=[('speed', {'value': 0.0}, 0.2)]),
])
L.beat('explain', 'A steep tangent means fast, and a flat tangent means stopped.', [
    A.write('slope = speed', 'steep', (0.64, 0.84, 0.32, 0.1), color='gold'),
])
L.beat('explain', 'Watch the gauge. It rises with the steepness, and falls when the curve levels off.', [])
g1, m1 = L.data['long'][-1]['actions'][0], L.data['long'][-1]['actions'][1]
g1['keys'] = [
    {'cue': {'word': 'steep', 'rule': 'noun', 'beat': 1}, 'set': {'x': 0.4}, 'dur': 0.8, 'ease': 'morph'},
    {'cue': {'word': 'flat', 'rule': 'punch', 'beat': 1}, 'set': {'x': 1.5708}, 'dur': 1.0, 'ease': 'morph'},
]
m1['keys'] = [
    {'cue': {'word': 'steep', 'rule': 'noun', 'beat': 1}, 'set': {'value': 1.1}, 'dur': 0.8, 'ease': 'spring'},
    {'cue': {'word': 'stopped', 'rule': 'punch', 'beat': 1}, 'set': {'value': 0.0}, 'dur': 0.9, 'ease': 'spring'},
]
L.scene('The derivative', metaphor=('derivative-as-number', 'One number read off the touching line says how fast things change at that instant.'),
        camera='static', transition='wipe', seconds=8)
L.beat('pre_reveal', 'So the derivative is just a number that tells you how fast things change, right at that moment.', [
    A.equation(r"f'(x)=\text{slope at } x", 'So', (0.44, 0.08, 0.52, 0.22), color='ink', steady=True),
    A.visual('graph2', 'derivative', (0.03, 0.3, 0.4, 0.66), props=GRAPH, init={'draw': 1, 'x': 0.9, 'tangent': 1}),
], pre=0.3, pause=0.3)
L.beat('reveal', 'At the top, it reads zero, because for one instant nothing is changing.', [
    A.equation(r"f'(x)=0", ('zero', 'punch'), (0.5, 0.4, 0.44, 0.22), color='teal', impact='reveal'),
    A.underline(('nothing', 'punch'), (0.5, 0.58, 0.44, 0.1), color='gold'),
], pause=0.3)
gm = L.data['long'][-1]['actions']
L.data['long'][-1]['actions'][0]  # keep reference for clarity
L.beat('recap', 'Slope is the story of change.', [
    A.recap('Slope tells the story of change', 'story', (0.1, 0.76, 0.8, 0.18)),
], pre=0.3)
# the parked mini-graph (scene 3, first beat action index 1) slides its point to the top on "top"
mini = L.data['long'][-1]['beats'][0]['actions'][1]
L.data['long'][-1]['actions'][mini]['keys'] = [
    {'cue': {'word': 'top', 'rule': 'noun', 'beat': 1}, 'set': {'x': 1.5708}, 'dur': 1.0, 'ease': 'morph'},
]
out = L.write()
print('words', L.words())
