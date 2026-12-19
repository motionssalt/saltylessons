import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia, renderStill } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';

await mkdir('out', { recursive: true });
const browser = process.env.CHROME_BIN ? { browserExecutable: process.env.CHROME_BIN } : {};
const serveUrl = await bundle({ entryPoint: 'engine/round7-dnyx-showcase.jsx' });
const composition = await selectComposition({ serveUrl, id: 'Round7DnyxShowcase', ...browser });

// Representative stills: pale card, darkGlow focus moment (idx 2 = cursorConfirm), cardFan (idx 5), luminousTag (idx 40)
await renderStill({ serveUrl, composition, frame: 36, output: 'out/round7-dnyx-pale.png', ...browser });
await renderStill({ serveUrl, composition, frame: 2 * 45 + 24, output: 'out/round7-dnyx-darkglow.png', ...browser });
await renderStill({ serveUrl, composition, frame: 5 * 45 + 32, output: 'out/round7-dnyx-cardfan.png', ...browser });
await renderStill({ serveUrl, composition, frame: 40 * 45 + 32, output: 'out/round7-dnyx-luminoustag.png', ...browser });

const silent = 'out/silent-round7-dnyx-showcase.mp4';
await renderMedia({ serveUrl, composition, ...browser, codec: 'h264', outputLocation: silent, concurrency: 4 });

// Mux one continuous music bed so the showcase demonstrates continuous audio too
const durSec = composition.durationInFrames / composition.fps;
execFileSync('ffmpeg', [
  '-nostdin', '-v', 'error', '-y',
  '-i', silent,
  '-stream_loop', '-1', '-i', 'public/music/curious-0.mp3',
  '-t', String(durSec),
  '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'copy',
  '-af', `afade=t=in:st=0:d=0.4,afade=t=out:st=${(durSec - 1.8).toFixed(2)}:d=1.8,volume=0.5`,
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-movflags', '+faststart',
  'out/round7-dnyx-showcase.mp4',
]);
await rm(silent, { force: true });
execFileSync('python3', [
  'scripts/check-audio-continuity.py',
  '--mix', 'out/round7-dnyx-showcase.mp4',
  '--video-duration', String(durSec),
  '--out', 'out/round7-dnyx-continuity.json',
], { stdio: 'inherit' });
