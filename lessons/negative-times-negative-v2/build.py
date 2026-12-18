"""Why does a negative times a negative make a positive? (remake, fix round 3).

Run from the repo root: python3 lessons/negative-times-negative-v2/build.py
The spoken text exists once, here; SCRIPT.md, SCRIPT.teaser.md, and lesson.json are generated
from it so the script can never drift (G2).
"""
import sys
sys.path.insert(0, 'scripts')
from author import Lesson, A, K

L = Lesson(
    'negative-times-negative-v2',
    'Why does a negative times a negative make a positive?',
    voice='adrian',
    tts='s3-pro-free',
    music={'enabled': True, 'mood': 'curious'},
    sfx='foley',
)
PAUSE = 0.45
M = '\u2212'


def beat(delivery, text, actions=(), pre=None, pause=PAUSE):
    L.beat(delivery, text, list(actions), pre=pre, pause=pause)


def tiles(words, c, pos, keys=None, init=None, enacts='Displays animated tiles'):
    return A.visual(
        'tiles', c, pos,
        props={'words': words},
        init=init or {'alt': 0, 'hl': -1},
        keys=keys or [],
        enacts=enacts,
    )


# ---------------------------------------------------------------- 1. A rule nobody believes
L.concept('A rule nobody believes')
L.scene(
    'The rule',
    metaphor=('sign-rule-tiles', 'The sum sits on screen as tiles and the question mark tile flips into the answer, so the claim is something you can see and doubt.'),
    camera={'mode': 'pushIn', 'zoom': 1.03},
    transition='slideLeft',
    seconds=8,
)
beat('hook', 'Here is a rule that almost nobody believes the first time they hear it. A negative times a negative gives a positive.', [
    tiles(
        [{'t': M + '3'}, {'t': '\u00d7'}, {'t': M + '2'}, {'t': '='}, {'t': '?', 'alt': '+6'}],
        'rule', (0.05, 0.14, 0.9, 0.34),
        keys=[K('positive', {'hl': 4}, 0.4, rule='punch')],
        enacts='Displays negative-times-negative equation tiles with pulsing question mark that flips to +6',
    ),
])
beat('obstacle', 'Minus three times minus two is plus six. Not minus six, not zero. Plus six.', [], pause=0.6)
beat('story', 'If that feels like a trick, good. You are right to be suspicious. A rule in mathematics should never be something you just memorise.', [
    A.write('never just memorise', 'trick', (0.2, 0.58, 0.6, 0.14), color='gold', enacts='Writes warning not to simply memorise the rule'),
])
sc = L.data['long'][-1]
sc['actions'][0]['keys'].append(K('six', {'alt': 5, 'hl': -1}, 0.5, rule='punch', nth=3, beat=1))

L.scene('Build it, do not memorise it', transition='slideLeft', seconds=8)
beat('explain', 'So today we will not memorise it. We will build it, three different ways, and each time the answer will be forced on us, whether we like it or not.', [
    A.write('build it, do not memorise it', 'today', (0.1, 0.08, 0.8, 0.14), color='teal', enacts='Writes goal statement across top of frame'),
])
beat('explain', 'First, a pattern that cannot break. Then a half turn on the number line. And last, a proof that uses nothing except the idea that zero stays zero.', [
    A.write('1  a pattern that cannot break', 'pattern', (0.12, 0.3, 0.76, 0.12), color='ink', enacts='Lists proof method 1: pattern ladder'),
    A.write('2  a half turn on the number line', ('half', 'noun'), (0.12, 0.47, 0.76, 0.12), color='ink', enacts='Lists proof method 2: half-turn rotation'),
    A.write('3  a proof from zero', 'proof', (0.12, 0.64, 0.76, 0.12), color='ink', enacts='Lists proof method 3: algebraic zero proof'),
])

# ---------------------------------------------------------------- 2. One sign, two jobs
L.concept('One sign, two jobs')
L.scene(
    'Two jobs for one sign',
    metaphor=('two-jobs-sign-side-by-side', 'The same dash is shown doing two different jobs side by side, so the confusion is visible before it can cause a mistake.'),
    transition='slideLeft',
    seconds=8,
)
beat('explain', 'Before we start, one confusion to clear away. The minus sign has two jobs, and they are easy to mix up.', [
    A.write('one sign, two jobs', 'start', (0.25, 0.05, 0.5, 0.12), color='gold', enacts='Introduces two distinct meanings of the minus dash'),
])
beat('explain', 'Job one is subtraction. In seven minus two, the sign tells you to take something away.', [
    tiles(
        [{'t': '7'}, {'t': M}, {'t': '2'}, {'t': '='}, {'t': '5'}],
        'subtraction', (0.03, 0.24, 0.46, 0.3),
        keys=[K('take', {'hl': 1}, 0.4, beat=1)],
        enacts='Highlights minus operator tile inside 7 - 2 = 5 subtraction expression',
    ),
])
beat('explain', 'Job two is direction. In minus two, the sign tells you which way to point: left of zero, not right.', [
    A.make('numberLine', 'direction', (0.52, 0.24, 0.45, 0.34), jumps=[{'from': 0, 'to': -2, 'label': M + '2'}],
           enacts='Draws leftward arrow from 0 to -2 showing minus as direction'),
])
beat('explain', 'The rule we are chasing is about the second job, the direction one. Two directions, multiplied together.', [
    A.underline('direction', (0.52, 0.6, 0.45, 0.1), color='gold', enacts='Underlines direction arrow diagram to lock focus on directional negation'),
])

# ---------------------------------------------------------------- 3. Multiplying is repeated jumping
L.concept('Multiplying is repeated jumping')
L.scene(
    'Three jumps to the right',
    metaphor=('three-jumps-then-three-jumps-back', 'Multiplication is drawn as equal jumps along a line, so a negative jump size turns into a visible jump to the left.'),
    transition='slideLeft',
    seconds=8,
)
beat('explain', 'Start with something safe. Three times two means three jumps of two, starting from zero. Two, four, six.', [
    A.make('numberLine', 'safe', (0.05, 0.12, 0.9, 0.4),
           jumps=[{'from': 0, 'to': 2, 'label': '2'}, {'from': 2, 'to': 4, 'label': '2'}, {'from': 4, 'to': 6, 'label': '2'}],
           enacts='Draws three consecutive +2 hops from 0 to 6 on number line'),
    A.equation(r'3\times 2=6', ('six', 'punch'), (0.3, 0.58, 0.4, 0.2), color='teal',
               enacts='Writes 3 x 2 = 6 below the hops'),
])
beat('explain', 'Order does not matter here. Two jumps of three would land in the same place, at six. That is why three times two and two times three always agree.', [
    A.write('same landing spot', 'same', (0.3, 0.8, 0.4, 0.1), color='gold', enacts='Notes commutative symmetry of positive jumps'),
])

L.scene('Three jumps to the left', transition='slideLeft', seconds=8)
beat('explain', 'Now make every jump go the other way. Three times minus two means three jumps of two, each one to the left. Minus two, minus four, minus six.', [
    A.make('numberLine', 'jump', (0.05, 0.12, 0.9, 0.4),
           jumps=[{'from': 0, 'to': -2, 'label': M + '2'}, {'from': -2, 'to': -4, 'label': M + '2'}, {'from': -4, 'to': -6, 'label': M + '2'}],
           enacts='Draws three leftward -2 hops from 0 down to -6'),
    A.equation(r'3\times(-2)=-6', ('six', 'punch'), (0.3, 0.58, 0.4, 0.2), color='gold',
               enacts='Writes 3 x (-2) = -6 under leftward hops'),
])
beat('explain', 'So a positive times a negative is no mystery. It is a jump to the left, repeated, and the answer lands on the negative side of zero.', [
    A.write('left, repeated', 'left', (0.3, 0.8, 0.4, 0.1), color='gold', enacts='Summarises negative-side repeated hops'),
])

L.scene('Where the picture runs out', transition='wipe', seconds=8)
beat('obstacle', 'But here is the trouble. What would it even mean to make a jump minus two times? You cannot repeat something a negative number of times, at least not in the way we first learned multiplication.', [
    A.equation(r'(-3)\times 2=\;?', 'trouble', (0.2, 0.12, 0.6, 0.22), color='rose', impact='mistake',
               enacts='Displays (-3) x 2 = ? with mistake shake highlighting breakdown of repeated jumps'),
    A.write('jump minus two times?', 'jump', (0.2, 0.46, 0.6, 0.14), color='rose',
            enacts='Poses paradox of counting a negative number of jumps'),
])
beat('pre_reveal', 'Our picture has run out of road. So we need something that keeps working after the picture stops.', [
    A.write('we need a rule that keeps working', 'something', (0.1, 0.66, 0.8, 0.12), color='teal',
            enacts='Transitions to invariant mathematical rules'),
], pre=0.4)


# ---------------------------------------------------------------- 4. The pattern that cannot break
def ladder(rows, c, keys, init, delta=None, pos=(0.03, 0.04, 0.66, 0.92), enacts='Steps through descending multiplication ladder'):
    props = {'rows': rows, 'size': 58}
    if delta:
        props['delta'] = delta
    return A.visual('ladder', c, pos, props=props, init=init, keys=keys, enacts=enacts)


R = lambda a, b, r, q=False: ({'a': a, 'b': b, 'r': r, 'q': True} if q else {'a': a, 'b': b, 'r': r})
UP = [R('3', '3', '9'), R('3', '2', '6'), R('3', '1', '3'), R('3', '0', '0')]

L.concept('The pattern that cannot break')
L.step('A pattern we trust')
L.scene(
    'A pattern we trust',
    metaphor=('descending-product-ladder', 'Rows of products step down one at a time, so the habit of the answers is visible before anything negative appears.'),
    camera={'mode': 'pushIn', 'zoom': 1.03},
    transition='slideLeft',
    seconds=11,
)
beat('explain', 'Write down three times three, three times two, three times one, and three times zero. The answers are nine, six, three, and zero.', [
    ladder(UP, 'Write', [K('two', {'show': 2}, 0.45, rule='count'), K('one', {'show': 3}, 0.45, rule='count'), K('zero', {'show': 4}, 0.45, rule='count')],
           {'show': 1, 'arrows': 0, 'hl': -1},
           enacts='Reveals multiplication ladder rows from 3x3 down to 3x0 sequentially'),
    A.write('answers: 9, 6, 3, 0', 'answers', (0.7, 0.4, 0.28, 0.12), color='teal',
            enacts='Highlights descending sequence 9, 6, 3, 0 beside ladder'),
])

L.step('The answers drop by three')
L.scene('The answers drop by three', transition='carry', seconds=11)
beat('explain', 'Look at what happens as the second number drops by one each time. The answer drops by three each time. That is no accident. It is exactly what multiplication does.', [
    ladder(UP + [R('3', '-1', '-3', True), R('3', '-2', '-6', True)], 'Look',
           [K('answer', {'arrows': 1}, 1.0, beat=0),
            K('next', {'show': 6}, 0.9, beat=1),
            K('three', {'fill': 1, 'hl': 4}, 0.5, rule='count', nth=2, beat=1),
            K('six', {'fill': 2, 'hl': 5}, 0.5, rule='count', beat=1)],
           {'show': 4, 'arrows': 0, 'fill': 0, 'hl': -1}, delta=M + '3',
           enacts='Draws -3 step arrows on beat 0 then extends ladder to fill -3 and -6 on beat 1'),
])
beat('explain', 'So what comes next? If the pattern holds, three times minus one has to be minus three, and three times minus two has to be minus six. Notice that we did not decide this. The pattern decided it.', [
    A.write('the pattern decided', 'decided', (0.7, 0.4, 0.28, 0.12), color='gold',
            enacts='Highlights inevitability of continuing -3 step pattern'),
])

L.step('Start again at minus three')
L.scene('Start again at minus three', transition='wipe', seconds=11)
DOWN = [R('-3', '3', '-9'), R('-3', '2', '-6'), R('-3', '1', '-3'), R('-3', '0', '0')]
beat('explain', 'Now start again, with minus three. Minus three times three is minus nine. Times two, minus six. Times one, minus three. Times zero, zero.', [
    ladder(DOWN, 'start', [K('two', {'show': 2}, 0.45, rule='count'), K('one', {'show': 3}, 0.45, rule='count'), K('zero', {'show': 4}, 0.45, rule='count')],
           {'show': 1, 'arrows': 0, 'hl': -1},
           enacts='Builds descending ladder starting from -3 x 3 = -9 down to -3 x 0 = 0'),
])

L.step('The answers now climb')
L.scene('The answers now climb', transition='carry', seconds=11)
beat('hard_step', 'This time, as the second number drops by one, the answer goes up by three. Minus nine, minus six, minus three, zero. The next one up has to be three, and then six.', [
    ladder(DOWN + [R('-3', '-1', '3', True), R('-3', '-2', '6', True)], 'time',
           [K('up', {'arrows': 1}, 0.9), K('next', {'show': 6}, 0.9), K('three', {'fill': 1, 'hl': 4}, 0.5, rule='count', nth=3), K('six', {'fill': 2, 'hl': 5}, 0.5, rule='count', nth=2)],
           {'show': 4, 'arrows': 0, 'fill': 0, 'hl': -1}, delta='+3',
           enacts='Reveals +3 upward arrows and fills negative rows with +3 and +6'),
    A.write('each step down: +3', 'goes', (0.7, 0.4, 0.28, 0.12), color='teal',
            enacts='Marks consistent +3 increment down the ladder'),
])
L.scene('The pattern forced it', transition='slideLeft', seconds=8)
beat('reveal', 'Minus three times minus one is three. Minus three times minus two is six. A negative times a negative is a positive, and the pattern forced it.', [
    A.equation(r'(-3)\times(-1)=3', ('three', 'count', 1), (0.1, 0.14, 0.8, 0.24), color='teal',
               enacts='Displays (-3) x (-1) = 3 step result'),
    A.equation(r'(-3)\times(-2)=6', ('six', 'punch'), (0.1, 0.44, 0.8, 0.24), color='teal', impact='reveal',
               enacts='Reveals (-3) x (-2) = 6 with impact flash'),
    A.write('negative \u00d7 negative = positive (forced by pattern)', 'forced', (0.1, 0.72, 0.8, 0.16), color='gold',
            enacts='Confirms sign rule directly in display ink without a small card'),
], pre=0.3)

L.step('One more, to be sure')
L.scene('One more, to be sure', transition='slideLeft', seconds=11)
beat('explain', 'One more, to be sure. Minus four times two is minus eight. Times one, minus four. Times zero, zero. Each step down adds four, so minus four times minus one is four, and minus four times minus two is eight.', [
    ladder([R('-4', '2', '-8'), R('-4', '1', '-4'), R('-4', '0', '0'), R('-4', '-1', '4', True), R('-4', '-2', '8', True)], 'more',
           [K('one', {'show': 2}, 0.45, rule='count'), K('zero', {'show': 3, 'arrows': 1}, 0.45, rule='count'), K('adds', {'show': 5}, 0.8),
            K('four', {'fill': 1, 'hl': 3}, 0.5, rule='count', nth=4), K('eight', {'fill': 2, 'hl': 4}, 0.5, rule='count', nth=2)],
           {'show': 1, 'arrows': 0, 'fill': 0, 'hl': -1}, delta='+4',
           enacts='Steps -4 ladder through +4 increments to reveal +4 and +8'),
])

# ---------------------------------------------------------------- 5. A half turn
L.concept('Multiplying by minus one is a half turn')
L.scene(
    'An arrow for a number',
    metaphor=('half-turn-arrow', 'A number is an arrow from zero, so multiplying by minus one becomes something you can watch: the arrow swings around.'),
    camera={'mode': 'pushIn', 'zoom': 1.03},
    transition='wipe',
    seconds=8,
)
beat('explain', 'Here is the same idea as a picture. Take the number three. It is an arrow that starts at zero and points to three.', [
    A.visual('turn', 'idea', (0.05, 0.04, 0.9, 0.72), props={'v': 3, 'min': -7, 'max': 7, 'label': 'THE NUMBER THREE'}, init={'angle': 0, 'ghost': 0},
             enacts='Draws vector arrow extending from 0 to +3 on number line'),
])
beat('explain', 'Its length is the size of the number, and its direction is the sign. Right means positive. Left means negative.', [
    A.write('length = size, direction = sign', 'direction', (0.15, 0.78, 0.7, 0.1), color='gold',
            enacts='Labels magnitude and direction meaning of vector arrow'),
])

L.step('Multiply by minus one')
L.scene('Multiply by minus one', transition='carry', seconds=11)
beat('explain', 'Now multiply by minus one. The arrow does not shrink and does not grow. It swings around zero, a half turn, and points at minus three.', [
    A.visual('turn', 'Now', (0.05, 0.12, 0.9, 0.7), props={'v': 3, 'min': -7, 'max': 7, 'label': '3 \u00d7 (\u22121)'}, init={'angle': 0, 'ghost': 1},
             keys=[K('swings', {'angle': 1}, 1.6, 'morph')],
             enacts='Rotates vector arrow 180 degrees from +3 to -3 leaving dotted +3 ghost'),
    A.equation(r'3\times(-1)=-3', ('three', 'punch'), (0.3, 0.8, 0.4, 0.16), color='gold',
               enacts='Writes 3 x (-1) = -3 below rotated arrow'),
])

L.step('Do it again')
L.scene('Do it again', transition='carry', seconds=11)
beat('explain', 'Do it again. Multiply minus three by minus one, and the arrow swings another half turn, back to three. Two half turns make a full turn, and a full turn leaves everything where it started.', [
    A.visual('turn', 'again', (0.05, 0.12, 0.9, 0.7), props={'v': 3, 'min': -7, 'max': 7, 'label': '(\u22123) \u00d7 (\u22121)'}, init={'angle': 1, 'ghost': 1},
             keys=[K('swings', {'angle': 2}, 1.8, 'morph')],
             enacts='Rotates vector arrow a second half turn from -3 back to +3'),
    A.equation(r'(-3)\times(-1)=3', ('back', 'punch'), (0.3, 0.8, 0.4, 0.16), color='teal',
               enacts='Writes (-3) x (-1) = 3 below restored arrow'),
])

L.scene('A minus sign is an instruction', transition='slideLeft', seconds=8)
beat('explain', 'So a negative sign is not something you add. It is an instruction to turn around. And turning around twice is the same as not turning at all.', [
    A.visual('turn', 'negative', (0.05, 0.06, 0.9, 0.56), props={'v': 3, 'min': -7, 'max': 7, 'label': 'TURN TWICE = BACK HOME'}, init={'angle': 0, 'ghost': 1},
             keys=[K('turn', {'angle': 1}, 1.1, 'morph'), K('twice', {'angle': 2}, 1.2, 'morph')],
             enacts='Swings arrow one half turn on "turn" then second half turn home on "twice"'),
    A.write('minus = turn around, twice = home', 'sign', (0.1, 0.68, 0.8, 0.18), color='gold',
            enacts='Defines negative sign as turn-around operator'),
])

L.step('Minus three times minus two')
L.scene('Minus three times minus two', transition='wipe', seconds=11)
beat('hard_step', 'Now try minus three times minus two. Start with the arrow for minus three, pointing left. The two stretches it to length six. The minus turns it around, so it points right, at plus six.', [
    A.visual('turn', 'Now', (0.05, 0.1, 0.9, 0.72), props={'v': 3, 'min': -7, 'max': 7, 'label': '(\u22123) \u00d7 (\u22122)'}, init={'angle': 1, 'len': 3, 'ghost': 0},
             keys=[K('stretches', {'len': 6}, 1.1, 'morph'), K('turns', {'angle': 2}, 1.8, 'morph')],
             enacts='Stretches arrow from length 3 to 6, then swings 180 degrees to +6'),
    A.equation(r'(-3)\times(-2)=6', ('six', 'punch', 2), (0.3, 0.82, 0.4, 0.15), color='teal', impact='reveal',
               enacts='Reveals (-3) x (-2) = 6 with accent flash'),
])

L.scene('Why a half turn', transition='slideLeft', seconds=8)
beat('explain', 'Why a half turn and not some other turn? Because turning twice must bring you back, and the only turn that does that, other than doing nothing, is the half turn.', [
    A.write('two turns must cancel', 'turn', (0.1, 0.16, 0.8, 0.14), color='ink',
            enacts='States involution symmetry requirement'),
    A.write('so one turn = half a circle', 'half', (0.1, 0.46, 0.8, 0.14), color='teal',
            enacts='Concludes 180-degree half turn is unique nontrivial involution'),
])

# ---------------------------------------------------------------- 6. A proof from zero
L.concept('A proof from zero')
L.scene(
    'Counters that cancel',
    metaphor=('zero-pairs-counters', 'Positive and negative counters that cancel to nothing make "anything times zero is zero" something you can watch happen.'),
    transition='wipe',
    seconds=8,
)
beat('explain', 'Now a proof, for anyone who wants certainty and not just a pattern. It rests on one fact: anything times zero is zero.', [
    A.write('anything \u00d7 0 = 0', 'proof', (0.25, 0.06, 0.5, 0.14), color='gold',
            enacts='Displays zero multiplication anchor principle'),
])
beat('explain', 'Think of two positive counters and two negative counters. Together they cancel. Their total is zero, and nothing you multiply by can change that.', [
    A.visual('chips', 'counters', (0.1, 0.28, 0.8, 0.46),
             props={'n': 4, 'cols': 4, 'labels': ['+1', '+1', M + '1', M + '1'], 'caption': 'zero pairs cancel'},
             init={'show': 0, 'pairs': 0, 'cross': 0},
             keys=[K('positive', {'show': 4}, 0.8), K('cancel', {'pairs': 2, 'cross': 1}, 1.0, rule='punch')],
             enacts='Spawns two +1 chips and two -1 chips then crosses out zero pairs'),
])

L.step('Zero times anything')
L.scene('Zero times anything', transition='slideLeft', seconds=11)
beat('explain', 'Take two plus minus two. That is zero. So minus three times the whole bracket, two plus minus two, must be minus three times zero, which is zero.', [
    A.equation(r'2+(-2)=0', 'Take', (0.1, 0.08, 0.8, 0.22), color='ink', steady=True,
               enacts='Writes 2 + (-2) = 0 cleanly'),
    A.equation(r'(-3)\big(2+(-2)\big)=(-3)\times 0=0', 'bracket', (0.05, 0.4, 0.9, 0.24), color='teal', steady=True,
               enacts='Multiplies both sides by (-3) equalling zero'),
])

L.step('Share the minus three')
L.scene('Share the minus three', transition='carry', seconds=11)
beat('explain', 'Now share the minus three across the bracket. Minus three times two is minus six. So we get minus six, plus minus three times minus two, and the total has to be zero.', [
    A.equation(r'(-3)(2)+(-3)(-2)=0', 'share', (0.05, 0.1, 0.9, 0.22), color='ink', steady=True,
               enacts='Expands distributive multiplication across brackets'),
    A.equation(r'-6+(-3)(-2)=0', ('six', 'noun', 2), (0.1, 0.42, 0.8, 0.22), color='gold', steady=True,
               enacts='Simplifies (-3)(2) to -6 while preserving total zero'),
])

L.step('Only one number works')
L.scene('Only one number works', transition='carry', seconds=11)
beat('hard_step', 'What number can you add to minus six to reach zero? Only one, plus six. So minus three times minus two must be plus six. We never guessed. Zero forced it.', [
    A.equation(r'-6+\boxed{?}=0', 'number', (0.1, 0.08, 0.8, 0.2), color='ink', steady=True,
               enacts='Frames missing addend inside box beside -6'),
    A.equation(r'(-3)\times(-2)=6', ('six', 'punch', 3), (0.1, 0.38, 0.8, 0.22), color='teal', impact='reveal',
               enacts='Reveals (-3) x (-2) = 6 forced by cancellation to zero'),
    A.write('zero forced it', 'forced', (0.25, 0.68, 0.5, 0.12), color='gold',
            enacts='Highlights logical necessity of zero cancellation'),
])

L.scene('Why the sharing rule matters', transition='slideLeft', seconds=8)
beat('explain', 'Notice what this proof needs. It needs the sharing rule, the one that lets multiplication pass through a bracket. If minus times minus were negative, that rule would break, and arithmetic would fall apart.', [
    tiles([{'t': 'a(b + c)'}, {'t': '='}, {'t': 'ab + ac'}], 'proof', (0.05, 0.24, 0.9, 0.34),
          keys=[K('break', {'mark': 'bad'}, 0.3, rule='punch')], init={'alt': 0, 'hl': -1, 'mark': 'ok'},
          enacts='Shows distributive property tiles glowing teal then turning rose if sign rule failed'),
])

L.step('The same proof with letters')
L.scene('The same proof with letters', transition='slideLeft', seconds=11)
beat('explain', 'The proof works with any numbers, not only three and two. Use a for one number and b for another. Minus a times b, plus minus a times minus b, equals minus a times zero, which is zero. So minus a times minus b must equal a times b.', [
    A.equation(r'(-a)(b)+(-a)(-b)=(-a)(0)=0', 'proof', (0.03, 0.14, 0.94, 0.24), color='ink', steady=True,
               enacts='Generalises zero-pair distributive proof to arbitrary variables a and b'),
    A.equation(r'(-a)(-b)=ab', ('must', 'punch'), (0.2, 0.52, 0.6, 0.24), color='teal', impact='reveal',
               enacts='Reveals general theorem (-a)(-b) = ab with impact flash'),
])

# ---------------------------------------------------------------- 7. A film played backwards
L.concept('A film played backwards')
L.scene(
    'A car in reverse',
    metaphor=('rewound-film-car-and-clock', 'Time itself is reversed on a film, so the two minus signs become two separate things you can point at: backwards speed and backwards time.'),
    transition='wipe',
    seconds=8,
)
beat('story', 'One more way to see it, with a film. Picture a car reversing down a lane at three metres every second. Its velocity is minus three.', [
    A.visual('vehicle', 'film', (0.05, 0.06, 0.9, 0.44),
             props={'dir': -1, 'label': M + '3 m/s reversing'},
             init={'x': 0.72, 'dir': -1, 'label': M + '3 m/s reversing'},
             keys=[
                 K('reversing', {'x': 0.36}, 2.2, 'editorial', beat=0),
                 K('backwards', {'dir': 1, 'label': 'rewind: car drives +3 m'}, 0.5, 'editorial', beat=1),
                 K('forwards', {'x': 0.76}, 2.0, 'editorial', beat=1),
             ],
             enacts='Drives vehicle leftwards on negative velocity then rewinds it forward when time runs backwards'),
])
beat('story', 'Now play the film backwards. Everything undoes itself, and the car drives forwards. Minus three metres per second, times minus one second of time, gives three metres forward.', [
    A.visual('clock', 'backwards', (0.05, 0.54, 0.32, 0.4),
             init={'minutes': 0, 'label': 'time 0'},
             keys=[K('minus', {'minutes': -15, 'label': 'time ' + M + '1 s'}, 1.6, 'morph')],
             enacts='Sweeps clock hands backward representing negative time'),
    A.equation(r'(-3)\times(-1)=+3', ('forward', 'punch'), (0.42, 0.61, 0.52, 0.16), color='teal', impact='reveal',
               enacts='Reveals (-3) x (-1) = +3 next to rewinding clock'),
])
beat('explain', 'Reversing the velocity makes one negative. Reversing time makes another negative. Two reversals cancel out, and the car ends up ahead of where it began. That is the plus sign.', [
    A.write('two reversals cancel', 'cancel', (0.42, 0.52, 0.52, 0.08), color='gold',
            enacts='Summarises double reversal producing forward displacement'),
])
beat('explain', 'Notice that this is the half turn again, wearing a costume. Reverse the direction, reverse the time, and you face the original way once more.', [
    A.write('same idea, new costume', 'costume', (0.42, 0.80, 0.52, 0.09), color='teal',
            enacts='Connects film rewind intuition back to half-turn involution'),
])

# ---------------------------------------------------------------- 8. Three classic mistakes
L.concept('Three classic mistakes')
L.scene(
    'Adding versus multiplying',
    metaphor=('same-numbers-two-operations-tiles', 'The same two numbers sit in two rows, one subtracted and one multiplied, so you can see the operation changes the answer.'),
    transition='slideLeft',
    seconds=8,
)
beat('obstacle', 'Before we finish, three mistakes that catch almost everyone. Mistake one: mixing up subtracting and multiplying.', [
    A.write('mistake 1', 'finish', (0.35, 0.03, 0.3, 0.1), color='rose',
            enacts='Flags common mistake 1 headline'),
])
beat('explain', 'Minus three minus two is minus five, because both are moves to the left. But minus three times minus two is plus six. Same numbers, different operation, different answer.', [
    tiles([{'t': M + '3'}, {'t': M}, {'t': '2'}, {'t': '='}, {'t': M + '5'}], 'Minus', (0.05, 0.16, 0.9, 0.26),
          keys=[K('five', {'mark': 'ok'}, 0.3, rule='punch')], init={'alt': 0, 'hl': -1, 'mark': ''},
          enacts='Builds subtraction tile row -3 - 2 = -5 and confirms with teal highlight'),
    tiles([{'t': M + '3'}, {'t': '\u00d7'}, {'t': M + '2'}, {'t': '='}, {'t': '+6'}], 'But', (0.05, 0.48, 0.9, 0.26),
          keys=[K('six', {'mark': 'ok'}, 0.3, rule='punch')], init={'alt': 0, 'hl': -1, 'mark': ''},
          enacts='Builds multiplication tile row -3 x -2 = +6 directly underneath to contrast operation'),
])

L.scene('Three negatives', transition='slideLeft', seconds=8)
beat('obstacle', 'Mistake two: thinking the rule says negatives always give positives. It does not. It says two negatives multiplied give a positive. Three negatives multiplied give a negative again, because each extra minus sign is another half turn.', [
    tiles([{'t': '(' + M + '1)'}, {'t': '\u00d7'}, {'t': '(' + M + '1)'}, {'t': '\u00d7'}, {'t': '(' + M + '1)'}, {'t': '='}, {'t': '?', 'alt': M + '1'}], 'Mistake', (0.02, 0.2, 0.96, 0.3),
          keys=[K('Three', {'hl': 4}, 0.4), K('negative', {'alt': 7}, 0.5, rule='punch')], init={'alt': 0, 'hl': -1},
          enacts='Highlights third minus factor and flips product tile to -1'),
])

L.scene('A sign hidden in a power', transition='slideLeft', seconds=8)
beat('obstacle', 'Mistake three: losing a sign inside a power. Minus two squared can mean minus four or plus four, depending on the brackets. With brackets, minus two, squared, is minus two times minus two, which is plus four.', [
    A.equation(r'-2^2=-4', 'Mistake', (0.1, 0.14, 0.8, 0.22), color='rose',
               enacts='Displays -2^2 = -4 where exponent applies before minus'),
    A.equation(r'(-2)^2=(-2)(-2)=4', 'brackets', (0.1, 0.46, 0.8, 0.24), color='teal', steady=True,
               enacts='Displays (-2)^2 = +4 where brackets square the negative sign'),
])

L.scene('Your turn', transition='wipe', seconds=8)
beat('practice', 'Try these two. Minus five times minus six, and minus five minus six. Take eight seconds.', [
    A.equation(r'(-5)\times(-6)\quad\text{and}\quad -5-6', 'Try', (0.05, 0.1, 0.9, 0.22), color='ink',
               enacts='Prompts practice check comparing (-5)x(-6) vs -5-6'),
    A.make('countdown', ('seconds', 'count'), (0.06, 0.40, 0.24, 0.36), seconds=8, color='gold',
           enacts='Runs quiet 8-second thinking timer'),
], pause=8.0)
beat('reveal', 'Minus five times minus six is plus thirty. Minus five minus six is minus eleven. Same numbers, and the operation decides.', [
    A.equation(r'(-5)\times(-6)=30', ('thirty', 'punch'), (0.34, 0.38, 0.60, 0.2), color='teal', impact='reveal',
               enacts='Reveals (-5) x (-6) = 30 answer'),
    A.equation(r'-5-6=-11', ('eleven', 'punch'), (0.34, 0.62, 0.60, 0.2), color='gold',
               enacts='Reveals -5 - 6 = -11 answer beside multiplication result'),
], pre=0.3)

# ---------------------------------------------------------------- 9. What to keep
L.concept('What to keep')
L.scene(
    'The sign rule',
    metaphor=('four-reasons-summary-grid', 'Large open typography presents the same-sign and different-sign rules directly on the canvas with four supporting reasons below.'),
    transition='wipe',
    seconds=8,
)
beat('recap', 'Let us gather it up. Same signs give plus. Different signs give minus. Plus times plus is plus. Minus times minus is plus. Plus times minus is minus. And minus times plus is minus.', [
    tiles([{'t': 'same'}, {'t': '\u2192'}, {'t': '+'}], 'Same', (0.06, 0.12, 0.88, 0.26), init={'alt': 0, 'hl': -1},
          enacts='Displays same-signs positive rule tiles'),
    tiles([{'t': 'different'}, {'t': '\u2192'}, {'t': M}], 'Different', (0.06, 0.44, 0.88, 0.26), init={'alt': 0, 'hl': -1},
          enacts='Displays different-signs negative rule tiles'),
])
beat('recap', 'You now have four reasons to trust it. The pattern forced it. The half turn explained it. The proof demanded it. And the film played backwards agreed with it.', [
    A.write('pattern, half turn, proof, film', 'reasons', (0.05, 0.76, 0.9, 0.12), color='gold',
            enacts='Summarises four independent justifications in large display line'),
])

L.scene('Take it with you', transition='slideLeft', seconds=8)
beat('reveal', 'So the next time someone says a negative times a negative is a positive, you will not need to take it on trust. A minus sign means turn around, and turning around twice brings you home.', [
    A.visual('turn', 'negative', (0.05, 0.04, 0.9, 0.54), props={'v': 3, 'min': -7, 'max': 7, 'label': 'TURN AROUND TWICE'}, init={'angle': 0, 'ghost': 1},
             keys=[K('turn', {'angle': 1}, 1.0, 'morph'), K('home', {'angle': 2}, 1.1, 'morph')],
             enacts='Rotates arrow through two full half turns back to positive side'),
    A.equation(r'(-)(-)=+', 'twice', (0.1, 0.62, 0.8, 0.24), color='teal', impact='reveal',
               enacts='Reveals double-negative sign identity in large display typography'),
], pre=0.3)

# ---------------------------------------------------------------- TEASER (1080x1920 vertical, 60-120 s)
L.format('teaser')
L.concept('Why negative times negative turns positive')
L.scene(
    'The rule nobody trusts',
    metaphor=('teaser-turn-and-ladder', 'Swinging number-line half-turn arrow paired with quick pattern proof in vertical stack.'),
    camera={'mode': 'pushIn', 'zoom': 1.03},
    transition='slideLeft',
    seconds=18,
)
beat('hook', 'Quick question: why does minus three times minus two turn into plus six instead of minus six? Almost everybody in school memorises that sign rule blindly without ever seeing why it works.', [
    tiles(
        [{'t': M + '3'}, {'t': '\u00d7'}, {'t': M + '2'}, {'t': '='}, {'t': '?', 'alt': '+6'}],
        'question', (0.04, 0.14, 0.92, 0.22),
        keys=[K('plus', {'hl': 4, 'alt': 5}, 0.5, rule='punch')],
        enacts='Shows mystery negative multiplication tiles flipping to +6',
    ),
    A.write('Do not memorise - watch it flip!', 'rule', (0.08, 0.42, 0.84, 0.12), color='gold',
            enacts='Writes visual promise below tiles'),
])

L.scene('Half turn around zero', transition='carry', seconds=24)
beat('explain', 'Here is the picture nobody ever draws for you. Stop thinking of a minus sign only as taking away. Think of a negative sign as an instruction to swing a half turn around zero. Multiply three by minus one, and the arrow stays the exact same length—it swings halfway round to minus three.', [
    A.visual('turn', 'picture', (0.05, 0.14, 0.9, 0.42),
             props={'v': 3, 'min': -7, 'max': 7, 'label': '3 \u00d7 (\u22121)'},
             init={'angle': 0, 'ghost': 1},
             keys=[K('half', {'angle': 1}, 1.5, 'morph'), K('three', {'angle': 1}, 0.4, rule='punch', nth=2)],
             enacts='Draws +3 arrow and rotates it 180 degrees to -3 on half-turn cue'),
    A.equation(r'3\times(-1)=-3', ('minus', 'punch', 3), (0.1, 0.62, 0.8, 0.14), color='gold',
               enacts='Writes 3 x (-1) = -3 equation underneath turning arrow'),
])

L.scene('Two half turns come home', transition='carry', seconds=24)
beat('reveal', 'Now multiply minus three by minus two. First stretch three to length six, then swing one more half turn around zero. Two half turns make one full circle—bringing the arrow cleanly back to plus six!', [
    A.visual('turn', 'multiply', (0.05, 0.14, 0.9, 0.42),
             props={'v': 3, 'min': -7, 'max': 7, 'label': '(\u22123) \u00d7 (\u22122)'},
             init={'angle': 1, 'len': 3, 'ghost': 1},
             keys=[K('stretch', {'len': 6}, 1.0, 'morph'), K('circle', {'angle': 2}, 1.6, 'morph')],
             enacts='Stretches vector to 6 then swings second half turn back to +6'),
    A.equation(r'(-3)\times(-2)=+6', ('six', 'punch', 2), (0.1, 0.62, 0.8, 0.16), color='teal', impact='reveal',
               enacts='Reveals (-3) x (-2) = +6 with impact flash'),
], pre=0.35)

L.scene('Watch all four proofs', transition='wipe', seconds=18)
beat('explain', 'Even better: a climbing pattern ladder, a zero-pair algebra proof, and a car film played in rewind all force the exact same positive answer. Watch the full lesson now to see every single proof!', [
    ladder(DOWN + [R('-3', '-1', '3', True), R('-3', '-2', '6', True)], 'ladder',
           [K('exact', {'fill': 2, 'hl': 5}, 0.7, rule='punch')],
           {'show': 6, 'arrows': 1, 'fill': 0, 'hl': -1}, delta='+3', pos=(0.06, 0.12, 0.88, 0.56),
           enacts='Displays descending -3 pattern ladder climbing by +3 to +6'),
    A.write('Pattern, Half Turn, Zero Proof, Rewind', 'full', (0.06, 0.74, 0.88, 0.14), color='gold',
            enacts='Highlights four full-lesson proofs as closing call to action'),
])

out = L.write()
print('long words:', L.words('long'), 'teaser words:', L.words('teaser'))
