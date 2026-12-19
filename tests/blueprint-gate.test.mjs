import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  validateBlueprint,
  checkSubstitutionBudget,
  checkBlueprintCoverage,
  checkBlueprintCommitOrder,
  requiresBlueprint,
} from '../scripts/blueprint-gate.mjs';
import { REQUIRED_DOCS } from '../scripts/docs-gate.mjs';

const VALID_MD = `# Expressive Blueprint

> **Imagination Rule:** Write the best, most beautiful, most expressive version of every beat with no regard for difficulty. Do NOT consider how hard it is to build or what the framework makes easy.

## Beats
Detailed beat-by-beat director breakdown follows for all five beats.
`;

function makeBeat(id, overrides = {}) {
  return {
    id,
    sceneIndex: 0,
    concept: 'core',
    narration: 'Look at the bright shape expanding smoothly on paper.',
    emotion: 'curious',
    energy: 'medium',
    signatureMoment: id === 'B001',
    visuals: {
      description: 'Crisp vector diagram draws onto warm cream paper with clean hierarchy.',
      drawOrder: ['headline sweeps in', 'diagram draws live'],
      palette: 'cream #FAF7F2, ink #1A1A1A, terracotta #E75E2E, cobalt #2E50E9',
      sizes: 'labels >= 36px, kinetic >= 42px, equations >= 64px',
    },
    camera: {
      moves: ['push'],
      when: 'on expanding',
      why: 'Pulls focus toward the transformation as the narration names it.',
    },
    motion: {
      techniques: ['kineticType', 'bounce'],
      feel: 'Weighted letterpress block landing crisply.',
    },
    threeD: null,
    transitions: {
      in: { type: 'fadePaper', motivation: 'Fresh sheet starts the idea.' },
      out: { type: 'matchCut', motivation: 'Carries momentum into next beat.' },
    },
    sound: {
      sfx: [{ cue: 'pop', word: 'bright', moment: 'Soft tactile pop as key shape appears' }],
      music: 'Curious ambient bed at -24 dB under voice.',
    },
    sync: [{ word: 'bright', rule: 'noun', visual: 'Shape lands on paper' }],
    wowFactor: id === 'B001' ? 'Glowing drafting shadow locks beneath the hero tile.' : '',
    complexity: 'medium',
    status: 'built',
    ...overrides,
  };
}

function makeBlueprint(overrides = {}) {
  return {
    version: 1,
    slug: 'sample-bp',
    format: 'long',
    aspect: '1920x1080',
    title: 'Sample Blueprint',
    imaginationRuleAcknowledged: true,
    beats: [
      makeBeat('B001', { emotion: 'curious', camera: { moves: ['push'], when: 'start', why: 'Opens tight on tile.' }, motion: { techniques: ['kineticType', 'bounce'], feel: 'Crisp pop' } }),
      makeBeat('B002', { emotion: 'building', camera: { moves: ['pan'], when: 'mid', why: 'Follows right to equation.' }, motion: { techniques: ['drawLive', 'stagger'], feel: 'Measured drafting' } }),
      makeBeat('B003', { emotion: 'surprising', camera: { moves: ['orbit'], when: 'turn', why: 'Reveals hidden depth.' }, motion: { techniques: ['morph', 'parallax'], feel: 'Sculptural shift' } }),
      makeBeat('B004', { emotion: 'calm', camera: { moves: ['pull'], when: 'hold', why: 'Reveals whole system.' }, motion: { techniques: ['editorial'], feel: 'Steady clarity' } }),
      makeBeat('B005', { emotion: 'triumphant', camera: { moves: ['zoom'], when: 'end', why: 'Locks on answer.' }, motion: { techniques: ['arcCarry', 'overshoot'], feel: 'Satisfying snap' } }),
    ],
    ...overrides,
  };
}

test('docs-gate requires BLUEPRINT_GUIDE.md', () => {
  assert.ok(REQUIRED_DOCS.includes('docs/BLUEPRINT_GUIDE.md'));
});

test('requiresBlueprint exempts legacy pre-round-5 lessons and enforces on new lessons', () => {
  assert.equal(requiresBlueprint('kinetic-demo', { syncVersion: 3 }), false);
  assert.equal(requiresBlueprint('brand-new-lesson', { syncVersion: 3 }), true);
  assert.equal(requiresBlueprint('kinetic-demo', { syncVersion: 3, blueprintVersion: 1 }), true);
});

test('validateBlueprint accepts ambitious varied blueprint and catches missing imagination rule, self-censoring, missing signature, static zoom, low variety, and missing 3D', () => {
  assert.deepEqual(validateBlueprint(makeBlueprint(), VALID_MD).errors, []);

  // Missing imagination rule
  assert.ok(validateBlueprint(makeBlueprint(), '# Blueprint\nJust notes here and enough length to exceed two hundred characters '.repeat(4)).errors.some((e) => /Imagination Rule/i.test(e)));

  // Self-censoring phrase inside beat
  const censored = makeBlueprint();
  censored.beats[1].visuals.description = 'Keep simple for now and just leave it static on cream paper.';
  assert.ok(validateBlueprint(censored, VALID_MD).errors.some((e) => /self-censoring/i.test(e)));

  // Missing signature moment
  const noSig = makeBlueprint();
  noSig.beats[0].signatureMoment = false;
  assert.ok(validateBlueprint(noSig, VALID_MD).errors.some((e) => /signature visual moment/i.test(e)));

  // Narration says zoom in but camera is static
  const staticZoom = makeBlueprint();
  staticZoom.beats[2].narration = 'Now zoom into the slope to see it straighten.';
  staticZoom.beats[2].camera.moves = ['static'];
  assert.ok(validateBlueprint(staticZoom, VALID_MD).errors.some((e) => /implies camera movement/i.test(e)));

  // Low camera variety
  const flatCam = makeBlueprint();
  for (const b of flatCam.beats) b.camera.moves = ['static'];
  assert.ok(validateBlueprint(flatCam, VALID_MD).warnings.some((w) => /camera variety too low/i.test(w)));

  // Spatial 3D concept without any threeD beat
  const no3d = makeBlueprint();
  no3d.beats[0].narration = 'Slice through the cone to reveal a cross-section in space.';
  assert.ok(validateBlueprint(no3d, VALID_MD).errors.some((e) => /threeD/i.test(e)));

  // Teaser requires verticalLayout and 1080x1920
  const teaserBp = makeBlueprint({ format: 'teaser', aspect: '1080x1920' });
  assert.ok(validateBlueprint(teaserBp, VALID_MD, { format: 'teaser' }).errors.some((e) => /verticalLayout/i.test(e)));
  teaserBp.verticalLayout = 'Stack hero visual in upper 48%, steady equation at mid-frame, bottom 18% clear.';
  assert.deepEqual(validateBlueprint(teaserBp, VALID_MD, { format: 'teaser' }).errors, []);
});

test('substitution budget enforces <=10% cap and serious attempts for extreme beats', () => {
  const bp = makeBlueprint({
    beats: Array.from({ length: 10 }, (_, i) =>
      makeBeat(`B00${i + 1}`, {
        id: `B${String(i + 1).padStart(3, '0')}`,
        signatureMoment: i === 0,
        status: i === 0 ? 'substituted' : 'built',
        deviationRef: i === 0 ? 'DEV-1' : undefined,
        complexity: i === 0 ? 'extreme' : 'medium',
      }),
    ),
  });
  // Missing deviation entry fails
  assert.ok(checkSubstitutionBudget(bp, { deviations: [] }).errors.some((e) => /no matching entry/i.test(e)));

  // Single attempt on extreme beat fails
  const weakDev = {
    deviations: [{
      beatId: 'B001',
      blueprintSaid: 'Full custom fluid shader simulation.',
      builtInstead: 'Animated layered particle wave.',
      whatWasTried: ['Tried shader but failed quickly'],
      whyItFailed: 'Software WebGL crashed with out of memory.',
      whySubstituteKeepsIntent: 'Preserves wave energy and direction.',
      findingsRef: 'docs/FINDINGS.md#fluid',
    }],
  };
  assert.ok(checkSubstitutionBudget(bp, weakDev).errors.some((e) => /extreme-complexity/i.test(e)));

  // Two detailed attempts pass at 1/10 (10%)
  const strongDev = {
    deviations: [{
      ...weakDev.deviations[0],
      whatWasTried: [
        'Attempt 1: Built custom GLSL fragment shader in Three.js; swangle threw shader link error.',
        'Attempt 2: Reduced precision and grid resolution to 32x32; frame render timed out over 20s/frame.',
      ],
    }],
  };
  assert.deepEqual(checkSubstitutionBudget(bp, strongDev).errors, []);

  // 2/10 (20%) exceeds 10% budget
  bp.beats[1].status = 'substituted';
  bp.beats[1].deviationRef = 'DEV-2';
  assert.ok(checkSubstitutionBudget(bp, strongDev).errors.some((e) => /budget exceeded/i.test(e)));
});

test('coverage check verifies beat mapping, camera move, 3D object, and SFX cue', () => {
  const bp = makeBlueprint({
    beats: [
      makeBeat('B001', {
        sceneIndex: 0,
        threeD: {
          object: 'Cone slice',
          material: 'Matte ceramic',
          action: 'Tilts and slices',
          angle: '32 deg orbit',
          why3dBeats2d: 'Shows the slicing plane cutting through volume clearly.',
        },
      }),
    ],
  });
  const badLesson = {
    sfx: 'foley',
    formats: {
      long: [{ heading: 'Intro', camera: 'static', beatIds: ['B001'], actions: [{ kind: 'write', text: 'Hi', sfx: 'none', beatId: 'B001' }] }],
    },
  };
  const badCov = checkBlueprintCoverage(bp, badLesson, 'long');
  assert.ok(badCov.errors.some((e) => /camera move/i.test(e)));
  assert.ok(badCov.errors.some((e) => /scene3d/i.test(e)));
  assert.ok(badCov.errors.some((e) => /SFX/i.test(e)));

  const goodLesson = {
    sfx: 'foley',
    formats: {
      long: [{
        heading: 'Intro',
        camera: 'pushIn',
        beatIds: ['B001'],
        actions: [{ kind: 'scene3d', shape: 'cone', sfx: 'pop', beatId: 'B001', keys: [{ set: { orbitDeg: 45 } }] }],
      }],
    },
  };
  assert.deepEqual(checkBlueprintCoverage(bp, goodLesson, 'long').errors, []);
});

test('git commit order check rejects same-commit and late blueprint, passes blueprint-first commit', () => {
  const dir = mkdtempSync(join(tmpdir(), 'salty-bp-git-'));
  try {
    execFileSync('git', ['init', '-b', 'main'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    execFileSync('git', ['config', 'user.email', 'test@local'], { cwd: dir });
    mkdirSync(join(dir, 'lessons', 'demo'), { recursive: true });

    // Commit blueprint first
    writeFileSync(join(dir, 'lessons', 'demo', 'BLUEPRINT.md'), VALID_MD);
    writeFileSync(join(dir, 'lessons', 'demo', 'blueprint.json'), JSON.stringify(makeBlueprint({ slug: 'demo' })));
    execFileSync('git', ['add', '.'], { cwd: dir });
    execFileSync('git', ['commit', '-m', 'blueprint first'], { cwd: dir });

    // Then commit lesson.json
    writeFileSync(join(dir, 'lessons', 'demo', 'lesson.json'), '{}');
    execFileSync('git', ['add', '.'], { cwd: dir });
    execFileSync('git', ['commit', '-m', 'lesson second'], { cwd: dir });
    assert.deepEqual(checkBlueprintCommitOrder('demo', ['long'], dir, 'lessons').errors, []);

    // Same-commit case must fail
    mkdirSync(join(dir, 'lessons', 'same'), { recursive: true });
    writeFileSync(join(dir, 'lessons', 'same', 'BLUEPRINT.md'), VALID_MD);
    writeFileSync(join(dir, 'lessons', 'same', 'blueprint.json'), JSON.stringify(makeBlueprint({ slug: 'same' })));
    writeFileSync(join(dir, 'lessons', 'same', 'lesson.json'), '{}');
    execFileSync('git', ['add', '.'], { cwd: dir });
    execFileSync('git', ['commit', '-m', 'both together'], { cwd: dir });
    assert.ok(checkBlueprintCommitOrder('same', ['long'], dir, 'lessons').errors.some((e) => /SAME commit/i.test(e)));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { checkBoundaries } from '../scripts/blueprint-gate.mjs';
const bScene = (h, carry, tIn, tOut, extra = []) => ({ heading: h, beatIds: [h], transitionIn: tIn, transitionOut: tOut, actions: [{ kind: 'visual', ...(carry ? { carryId: carry } : {}) }, ...extra] });
const bBeat = (id, type, tin) => ({ id, boundary: { type }, transitions: { in: { type: tin } } });

test('built timeline: continuation must keep every element and carry no transition', () => {
  const bp = { version: 2, beats: [bBeat('B1', 'scene_change', 'originIris'), bBeat('B2', 'continuation', 'none'), bBeat('B3', 'scene_change', 'focusPin')] };
  const good = { formats: { long: [bScene('B1', 'k', 'originIris', 'none'), bScene('B2', 'k', 'none', 'focusPin'), bScene('B3', null, 'focusPin', 'fade')] } };
  assert.deepEqual(checkBoundaries(bp, good), []);
  const replaced = structuredClone(good); replaced.formats.long[1].actions[0].carryId = 'other';
  assert.match(checkBoundaries(bp, replaced).join('\n'), /continuation but 1 of 1 on-screen elements/);
  const withFx = structuredClone(good); withFx.formats.long[1].transitionIn = 'fade'; withFx.formats.long[0].transitionOut = 'fade';
  assert.match(checkBoundaries(bp, withFx).join('\n'), /still carry a transition/);
  const unchanged = structuredClone(good); unchanged.formats.long[2].actions[0].carryId = 'k';
  assert.match(checkBoundaries(bp, unchanged).join('\n'), /scene_change but the on-screen element set is unchanged/);
  const sameScene = { formats: { long: [{ ...bScene('B1', 'k', 'originIris', 'none'), beatIds: ['B1', 'B2', 'B3'] }] } };
  assert.match(checkBoundaries(bp, sameScene).join('\n'), /shares scene 1 with an earlier beat/);
});

test('coverage: modern camera moves (whipPan, dollyZoom, rackFocus, handheld, punchIn) must match built scene camera.mode', () => {
  const bp = {
    version: 2,
    beats: [
      { id: 'B001', narration: 'Reveal', camera: { moves: ['whipPan'] }, threeD: null, sound: { sfx: [] }, status: 'built', boundary: { type: 'scene_change', reason: 'New setting arrives urgently' }, transitions: { in: { type: 'originIris' } } },
    ],
  };
  const mismatch = {
    sfx: 'foley',
    formats: {
      long: [{ heading: 'H', beatIds: ['B001'], camera: { mode: 'pan' }, transitionIn: 'originIris', transitionOut: 'none', actions: [{ kind: 'visual', beatId: 'B001' }] }],
    },
  };
  const matched = {
    sfx: 'foley',
    formats: {
      long: [{ heading: 'H', beatIds: ['B001'], camera: { mode: 'whipPan', dir: 'right' }, transitionIn: 'originIris', transitionOut: 'none', actions: [{ kind: 'visual', beatId: 'B001' }] }],
    },
  };
  const badErrs = checkBlueprintCoverage(bp, mismatch, 'long').errors;
  assert.ok(badErrs.some((e) => /modern camera mode \[whipPan\]/i.test(e)), badErrs.join('\n'));
  const goodErrs = checkBlueprintCoverage(bp, matched, 'long').errors;
  assert.ok(!goodErrs.some((e) => /modern camera mode/i.test(e)), goodErrs.join('\n'));
});

test("git commit order check allows teaser blueprint added after long-only lesson.json when before teaser scenes", () => {
  const dir = mkdtempSync(join(tmpdir(), "salty-bp-teaser-"));
  try {
    execFileSync("git", ["init", "-b", "main"], { cwd: dir });
    execFileSync("git", ["config", "user.name", "Test"], { cwd: dir });
    execFileSync("git", ["config", "user.email", "test@local"], { cwd: dir });
    mkdirSync(join(dir, "lessons", "demo"), { recursive: true });
    writeFileSync(join(dir, "lessons", "demo", "BLUEPRINT.md"), VALID_MD);
    writeFileSync(join(dir, "lessons", "demo", "blueprint.json"), JSON.stringify(makeBlueprint({ slug: "demo" })));
    execFileSync("git", ["add", "."], { cwd: dir });
    execFileSync("git", ["commit", "-m", "long bp"], { cwd: dir });
    writeFileSync(join(dir, "lessons", "demo", "lesson.json"), JSON.stringify({ formats: { long: [{}] } }));
    execFileSync("git", ["add", "."], { cwd: dir });
    execFileSync("git", ["commit", "-m", "long lesson"], { cwd: dir });
    writeFileSync(join(dir, "lessons", "demo", "BLUEPRINT.teaser.md"), VALID_MD);
    writeFileSync(join(dir, "lessons", "demo", "blueprint.teaser.json"), JSON.stringify(makeBlueprint({ slug: "demo", format: "teaser" })));
    execFileSync("git", ["add", "."], { cwd: dir });
    execFileSync("git", ["commit", "-m", "teaser bp"], { cwd: dir });
    writeFileSync(join(dir, "lessons", "demo", "lesson.json"), JSON.stringify({ formats: { long: [{}], teaser: [{}] } }));
    execFileSync("git", ["add", "."], { cwd: dir });
    execFileSync("git", ["commit", "-m", "teaser scenes"], { cwd: dir });
    assert.deepEqual(checkBlueprintCommitOrder("demo", ["long", "teaser"], dir, "lessons").errors, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
