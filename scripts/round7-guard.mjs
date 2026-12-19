// Regression guard (Round 8 / E3): fails if an active/new lesson, engine/, site/,
// or active core doc references removed Round 7 components or rejected docs.
// Adds ZERO new limits on motion beyond earlier rounds' rules.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const ARCHIVED_ROUND7_SLUGS = new Set([
  'standing-wave-nodes',
  'rule-of-thirds-tension',
  'math-course-level-1-foundations',
  'math-course-level-2-algebra',
  'math-course-level-3-geometry',
  'math-course-level-4-trigonometry',
  'math-course-level-5-statistics-probability',
  'math-course-level-6-advanced',
]);

const FORBIDDEN_PATTERNS = [
  { name: 'engine/dnyx-recipes.jsx', re: /dnyx-recipes|DnyxRecipe/ },
  { name: 'engine/backgrounds.jsx', re: /backgrounds\.jsx|DynamicBackground|FocusMomentOverlay|computeFocusState/ },
  { name: 'round7-dnyx-showcase', re: /round7-dnyx-showcase/ },
  { name: 'docs/LIMITS_AUDIT.md', re: /LIMITS_AUDIT\.md/ },
  { name: 'docs/PALETTE.md', re: /PALETTE\.md/ },
];

const ACTIVE_CORE_DOCS = [
  'docs/START_HERE.md',
  'docs/BLUEPRINT_GUIDE.md',
  'docs/VIDEO_CRAFT_GUIDE.md',
  'docs/MOTION_LANGUAGE.md',
  'docs/QUALITY_GATE.md',
  'docs/SKILLS_DIGEST.md',
];

export function checkLessonForRound7Refs(lesson, slug) {
  if (ARCHIVED_ROUND7_SLUGS.has(slug)) return [];
  const errors = [];
  for (const [fmt, scenes] of Object.entries(lesson?.formats ?? {})) {
    for (const scene of scenes ?? []) {
      if (scene.background !== undefined) {
        errors.push(`${slug} (${fmt}/${scene.heading}): uses removed Round 7 field "background"`);
      }
      for (const [i, a] of (scene.actions ?? []).entries()) {
        if (a.kind === 'recipe' || a.recipe !== undefined) {
          errors.push(`${slug} (${fmt}/${scene.heading} action ${i}): uses removed Round 7 component "recipe"`);
        }
        if (a.focusMoment !== undefined) {
          errors.push(`${slug} (${fmt}/${scene.heading} action ${i}): uses removed Round 7 field "focusMoment"`);
        }
      }
      for (const b of scene.beats ?? []) {
        if (b.focusMoment !== undefined) {
          errors.push(`${slug} (${fmt}/${scene.heading}): beat uses removed Round 7 field "focusMoment"`);
        }
      }
    }
  }
  const raw = JSON.stringify(lesson ?? {});
  for (const pat of FORBIDDEN_PATTERNS) {
    if (pat.re.test(raw)) {
      errors.push(`${slug}: references removed Round 7 artifact "${pat.name}"`);
    }
  }
  return errors;
}

export function scanRepoForRound7Refs(rootDir = '.') {
  const errors = [];

  // 1. Engine files
  const engDir = join(rootDir, 'engine');
  if (existsSync(engDir)) {
    for (const name of readdirSync(engDir)) {
      if (!/\.(mjs|jsx|js|ts|tsx)$/.test(name)) continue;
      const text = readFileSync(join(engDir, name), 'utf8');
      for (const pat of FORBIDDEN_PATTERNS) {
        if (pat.re.test(text)) {
          errors.push(`engine/${name}: references removed Round 7 artifact "${pat.name}"`);
        }
      }
    }
  }

  // 2. Site prompt template
  const tplPath = join(rootDir, 'site', 'template.md');
  if (existsSync(tplPath)) {
    const text = readFileSync(tplPath, 'utf8');
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.re.test(text)) {
        errors.push(`site/template.md: references removed Round 7 artifact "${pat.name}"`);
      }
    }
  }

  // 3. Active core docs (LIBRARY.md intentionally lists superseded release tags for history)
  for (const rel of ACTIVE_CORE_DOCS) {
    const p = join(rootDir, rel);
    if (!existsSync(p)) continue;
    const text = readFileSync(p, 'utf8');
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.re.test(text)) {
        errors.push(`${rel}: references removed Round 7 artifact "${pat.name}"`);
      }
    }
  }

  // 4. Active / new lessons
  const lessonsDir = join(rootDir, 'lessons');
  if (existsSync(lessonsDir)) {
    for (const entry of readdirSync(lessonsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === 'smoke') continue;
      if (ARCHIVED_ROUND7_SLUGS.has(entry.name)) continue;
      const lp = join(lessonsDir, entry.name, 'lesson.json');
      if (existsSync(lp)) {
        const lesson = JSON.parse(readFileSync(lp, 'utf8'));
        errors.push(...checkLessonForRound7Refs(lesson, entry.name));
      }
    }
  }

  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errs = scanRepoForRound7Refs('.');
  if (errs.length) {
    console.error(`round7-guard FAILED:\n- ${errs.join('\n- ')}`);
    process.exit(1);
  }
  console.log('round7-guard PASSED (0 references to removed Round 7 components or rejected docs)');
}
