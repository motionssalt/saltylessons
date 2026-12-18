import { readFile } from 'node:fs/promises';

export const ALLOWED_VOICES = ['adrian', 'sarah'];

export async function loadVoices(path = 'voices/VOICES.json') {
  return JSON.parse(await readFile(path, 'utf8'));
}

// Backwards-compatible alias for older imports
export const loadCatalog = loadVoices;

/** Checks a lesson's voice choice against the two signature voices (adrian, sarah). */
export function checkVoice(lesson, voicesDoc) {
  const errors = [];
  const warnings = [];
  const names = new Set((voicesDoc?.voices ?? []).map((v) => v.voice));
  if (!lesson.voice) {
    errors.push('lesson.voice is required: pick either "adrian" or "sarah" from voices/VOICES.json');
  } else if (!names.has(lesson.voice)) {
    errors.push(`lesson.voice "${lesson.voice}" is not allowed; SaltyLessons uses only the two signature voices: ${[...names].join(', ')}`);
  }
  if (!lesson.voice_choice_reason || lesson.voice_choice_reason.trim().length < 20) {
    errors.push('lesson.voice_choice_reason must explain the choice (subject, level, mood) in at least 20 characters');
  }
  if (lesson.formats?.teaser && lesson.teaserVoice && lesson.teaserVoice !== lesson.voice) {
    errors.push('a lesson and its teaser must use the same voice: remove teaserVoice');
  }
  return { errors, warnings };
}
