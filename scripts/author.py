"""Authoring helper: build lesson.json + SCRIPT.md from one compact definition, so the spoken text exists exactly once
and the lesson can never drift from its script (G2 verbatim rule). Usage (from a lesson's build script):

    from author import Lesson, A
    L = Lesson('slug', 'Title')
    L.concept('Concept name')                       # "## Concept:" marker in SCRIPT.md
    L.scene('Heading', metaphor=('id', 'why this visual ...'), camera='pushIn', transition='slideLeft')
    L.beat('hook', 'Spoken text.', [A.equation(r'x^2', cue='Spoken'), ...])
    L.write(format='long')                          # writes lessons/<slug>/lesson.json and SCRIPT.md

Every action gets a word-bound cue (syncVersion 3). Hand-typed seconds do not exist here.
"""
import json
import re
from pathlib import Path


def cue(word, rule='noun', nth=None):
    c = {'word': word, 'rule': rule}
    if nth:
        c['nth'] = nth
    return c


def K(word, set, dur=None, ease=None, rule='noun', nth=None, beat=None):
    """A word-bound keyframe for a visual: K('nine', {'show': 1}, 0.5, rule='count', beat=0)."""
    c = cue(word, rule, nth)
    if beat is not None:
        c['beat'] = beat
    k = {'cue': c, 'set': set}
    if dur is not None:
        k['dur'] = dur
    if ease:
        k['ease'] = ease
    return k


class A:
    """Action builders. cue=(word, rule[, nth]) or just word (rule defaults to noun)."""

    @staticmethod
    def _c(c):
        if isinstance(c, str):
            return cue(c)
        return cue(*c)

    @staticmethod
    def make(kind, c, pos=None, **kw):
        a = {'kind': kind, 'cue': A._c(c)}
        if pos:
            a['pos'] = dict(zip(('x', 'y', 'w', 'h'), pos))
        a.update({k: v for k, v in kw.items() if v is not None})
        return a

    equation = staticmethod(lambda tex, c, pos=None, **kw: A.make('equation', c, pos, tex=tex, **kw))
    math = staticmethod(lambda tex, c, pos=None, **kw: A.make('math', c, pos, tex=tex, **kw))
    write = staticmethod(lambda text, c, pos=None, **kw: A.make('write', c, pos, text=text, **kw))
    underline = staticmethod(lambda c, pos=None, **kw: A.make('underline', c, pos, **kw))
    circle = staticmethod(lambda c, pos=None, **kw: A.make('circle', c, pos, **kw))
    cross = staticmethod(lambda c, pos=None, **kw: A.make('cross', c, pos, **kw))
    arrow = staticmethod(lambda c, pos=None, **kw: A.make('arrow', c, pos, **kw))
    story = staticmethod(lambda prop, c, pos=None, **kw: A.make('story', c, pos, prop=prop, **kw))
    visual = staticmethod(lambda gen, c, pos=None, props=None, init=None, keys=None, **kw: A.make('visual', c, pos, gen=gen, props=props or {}, init=init or {}, keys=[k if isinstance(k, dict) else {'cue': A._c(k[0]), 'set': k[1], **({'dur': k[2]} if len(k) > 2 else {}), **({'ease': k[3]} if len(k) > 3 else {})} for k in (keys or [])], **kw))


class Lesson:
    def __init__(self, slug, title, voice='adrian', tts='s3-pro-free', theme=None, music=None, sfx='foley', root='lessons'):
        self.slug, self.title, self.voice, self.tts, self.theme, self.music, self.sfx, self.root = slug, title, voice, tts, theme, music, sfx, root
        self.scenes = []      # per format
        self.script = []      # script.md lines per format
        self.fmt = 'long'
        self._concept = None
        self.data = {'long': [], 'teaser': []}
        self.md = {'long': [f'# {title}', ''], 'teaser': [f'# {title} (teaser)', '']}

    def format(self, fmt):
        self.fmt = fmt
        return self

    def concept(self, name):
        self._concept = name
        self.md[self.fmt] += [f'## Concept: {name}', '']
        return self

    def step(self, name):
        self._step = name
        self.md[self.fmt] += [f'### Step: {name}', '']
        self._next_step = True
        return self

    def scene(self, heading, metaphor=None, camera='static', transition='slideLeft', focus='all', slate=None, step=False, seconds=6, **kw):
        s = {'heading': heading, 'seconds': seconds, 'transition': transition, 'camera': camera, 'focusMode': focus, 'beats': [], 'actions': []}
        if self._concept:
            s['concept'] = self._concept
        if step or getattr(self, '_next_step', False):
            s['step'] = True
            self._next_step = False
        if metaphor:
            m = {'id': metaphor[0], 'why_this_visual': metaphor[1]}
            if len(metaphor) > 2:
                m['reuse_reason'] = metaphor[2]
            s['metaphor'] = m
        s.update(kw)
        self.data[self.fmt].append(s)
        return self

    def beat(self, delivery, text, actions=(), pre=None, pause=None, style=None):
        s = self.data[self.fmt][-1]
        b = {'text': text, 'delivery': delivery, 'actions': []}
        for a in actions:
            s['actions'].append(a)
            b['actions'].append(len(s['actions']) - 1)
        if pre is not None:
            b['prePause'] = pre
        if pause is not None:
            b['pause'] = pause
        if style:
            b['style'] = style
        s['beats'].append(b)
        self.md[self.fmt].append(text)
        self.md[self.fmt].append('')
        return self

    def words(self, fmt='long'):
        t = '\n'.join(self.md[fmt])
        t = re.sub(r'^#.*$', '', t, flags=re.M)
        return len(re.findall(r"[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*", t))

    def write(self):
        out = {'title': self.title, 'voice': self.voice, 'ttsModel': self.tts, 'syncVersion': 3,
               'formats': {k: v for k, v in self.data.items() if v}}
        if self.theme:
            out['theme'] = self.theme
        if self.music:
            out['music'] = self.music
        if self.sfx:
            out['sfx'] = self.sfx
        d = Path(self.root) / self.slug
        d.mkdir(parents=True, exist_ok=True)
        (d / 'lesson.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
        for k, v in self.md.items():
            if self.data[k]:
                (d / ('SCRIPT.md' if k == 'long' else 'SCRIPT.teaser.md')).write_text('\n'.join(v).rstrip() + '\n')
        return out
