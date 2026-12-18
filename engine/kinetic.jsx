import React from 'react';
import { clamp, EASE_EDITORIAL, EASE_MORPH, SPRINGS, spring } from './presets.mjs';
import { FONTS, theme } from './theme.mjs';

function cleanWord(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9'-]/g, '');
}

function wrapWords(words, maxCharsPerLine) {
  const lines = [];
  let cur = [];
  let len = 0;
  for (const w of words) {
    const add = w.text.length + (cur.length ? 1 : 0);
    if (cur.length && len + add > maxCharsPerLine) {
      lines.push(cur);
      cur = [w];
      len = w.text.length;
    } else {
      cur.push(w);
      len += add;
    }
  }
  if (cur.length) lines.push(cur);
  return lines;
}

function measureWordWidth(text, fontSize, isEmph) {
  let units = 0;
  for (const ch of String(text || '')) {
    if ("ilI!.,:;·|'".includes(ch)) units += 0.30;
    else if ('fjrt1/()-'.includes(ch)) units += 0.42;
    else if ('mwMWGOQ@%→←↔÷×+='.includes(ch)) units += 0.80;
    else if (ch >= 'A' && ch <= 'Z') units += 0.70;
    else if (ch >= '0' && ch <= '9') units += 0.62;
    else units += 0.58;
  }
  const emphScale = isEmph ? 1.12 : 1.0;
  const pillPad = isEmph ? fontSize * 0.22 : 0;
  return Math.max(fontSize * 0.50, units * fontSize * emphScale + pillPad);
}

/**
 * KineticText: beat-synced kinetic typography for key terms, hooks, definitions, and punchlines.
 * Pure frame-driven SVG component (safe for Remotion and SSR tests).
 *
 * Styles:
 * - beatPop   : anticipation dip + spring overshoot (~10%) + squash/stretch
 * - maskSlide : clipped baseline rise + slight tilt settle (clean editorial punch)
 * - slam      : high-weight vertical drop + landing squash + subtle impact ring
 * - reveal    : crisp word fade-up + trailing highlight bar on emphasized words
 * - wave      : lively staggered cascade (55 ms per word, capped 700 ms total)
 */
export function KineticText({ a, w, h, tScene, startSec = 0 }) {
  const rawText = String(a.text ?? '').trim();
  if (!rawText) return null;

  const style = a.kineticStyle ?? 'beatPop';
  const baseColor = theme[a.color] ?? theme.ink;
  const accentColor = theme[a.accentColor ?? (a.color === 'teal' ? 'gold' : 'gold')] ?? theme.gold;
  const emphasisSet = new Set((a.emphasis ?? []).map(cleanWord).filter(Boolean));
  const align = a.align ?? 'center';
  const tokens = rawText.split(/\s+/).filter(Boolean);
  const n = tokens.length;

  // Estimate comfortable phone-safe font size (never below 42 px at 1080p equivalent box)
  const wideFactor = w / Math.max(1, h) > 3.2 ? 32 : w / Math.max(1, h) > 2.2 ? 26 : 18;
  const targetMaxChars = Math.max(12, Math.min(wideFactor, rawText.length <= 28 && w / Math.max(1, h) > 2.4 ? rawText.length : Math.ceil(Math.sqrt(rawText.length * 6.5))));
  const rawWords = tokens.map((text, idx) => ({
    text,
    idx,
    isEmph: emphasisSet.has(cleanWord(text)),
  }));
  const lines = wrapWords(rawWords, targetMaxChars);
  const unitLineWidths = lines.map((ln) => {
    const wordsW = ln.reduce((sum, wd) => sum + measureWordWidth(wd.text, 1, wd.isEmph), 0);
    return wordsW + Math.max(0, ln.length - 1) * 0.34;
  });
  const widestLineUnits = Math.max(...unitLineWidths, 1);

  const widthLimit = (w * 0.90) / widestLineUnits;
  const heightLimit = (h * 0.80) / Math.max(1, lines.length * 1.24);
  const fontSize = Math.round(Math.max(42, Math.min(116, widthLimit, heightLimit)));
  const lineH = fontSize * 1.24;
  const spaceW = fontSize * 0.34;

  // Word start times: prefer resolved alignment timestamps (a.wordTimes), else rhythmic stagger
  const wordTimes = Array.isArray(a.wordTimes) && a.wordTimes.length === n ? a.wordTimes : null;
  const staggerStep = Math.min(0.11, 0.65 / Math.max(1, n));
  const totalBlockH = lines.length * lineH;
  const firstBaselineY = (h - totalBlockH) / 2 + fontSize * 0.88;

  const clipPrefix = `kin-${Math.round(w)}-${Math.round(h)}-${rawText.length}-${Math.round(startSec * 100)}`;

  return (
    <g data-role="kinetic" data-kinetic-style={style}>
      {lines.map((ln, li) => {
        const widths = ln.map((wd) => measureWordWidth(wd.text, fontSize, wd.isEmph));
        const totalLineW = widths.reduce((sum, x) => sum + x, 0) + Math.max(0, ln.length - 1) * spaceW;
        let xCursor = align === 'left' ? w * 0.04 : (w - totalLineW) / 2;
        const baseY = firstBaselineY + li * lineH;

        return (
          <g key={li}>
            {ln.map((wd, wi) => {
              const ww = widths[wi];
              const cx = xCursor + ww / 2;
              const cy = baseY - fontSize * 0.32;
              xCursor += ww + spaceW;

              const wStart = wordTimes ? wordTimes[wd.idx] : startSec + wd.idx * staggerStep;
              const local = tScene - wStart;
              if (local < -0.02) return null;
              const dt = Math.max(0, local);

              let opacity = 1;
              let tx = 0;
              let ty = 0;
              let sx = 1;
              let sy = 1;
              let rot = 0;
              let maskTop = null;
              let ringProgress = null;

              if (style === 'maskSlide') {
                const u = EASE_EDITORIAL(dt / 0.38);
                opacity = clamp(dt / 0.14);
                ty = (1 - u) * fontSize * 0.92;
                rot = (1 - u) * -3.2;
                maskTop = baseY - fontSize * 1.15;
              } else if (style === 'slam') {
                const s = spring(dt, SPRINGS.expressive);
                opacity = clamp(dt / 0.08);
                ty = (1 - s) * -fontSize * 0.95;
                const impactWin = Math.exp(-Math.pow((dt - 0.15) / 0.06, 2));
                const squash = (wd.isEmph ? 0.16 : 0.10) * impactWin;
                sx = 1 + squash;
                sy = 1 / (1 + squash);
                if (wd.isEmph && dt >= 0.08 && dt <= 0.48) {
                  ringProgress = clamp((dt - 0.08) / 0.4);
                }
              } else if (style === 'reveal') {
                const u = EASE_EDITORIAL(dt / 0.34);
                opacity = clamp(dt / 0.22);
                ty = (1 - u) * 16;
                sx = 0.94 + 0.06 * u;
                sy = sx;
              } else if (style === 'wave') {
                const s = spring(dt, SPRINGS.expressive);
                opacity = clamp(dt / 0.14);
                ty = (1 - s) * 28 + Math.sin(dt * 4.5 + wd.idx) * 2.5 * Math.exp(-dt * 2.4);
                sx = 0.86 + 0.14 * s;
                sy = sx;
                rot = (1 - s) * (wd.idx % 2 === 0 ? -4 : 4);
              } else {
                // default: 'beatPop' (anticipation + spring overshoot + squash/stretch)
                if (dt < 0.05) {
                  const a0 = dt / 0.05;
                  opacity = 0.45 + 0.55 * a0;
                  ty = 5 * a0;
                  sx = 0.94 + 0.05 * a0;
                  sy = 0.88;
                  rot = -1.5 * a0;
                } else {
                  const s = spring(dt - 0.05, SPRINGS.expressive);
                  const vel = s - spring(Math.max(0, dt - 0.05 - 1 / 60), SPRINGS.expressive);
                  const st = clamp(vel * 4.5, -0.10, 0.14);
                  opacity = clamp(dt / 0.10);
                  ty = (1 - s) * 22;
                  const baseScale = wd.isEmph ? 1.07 : 1.0;
                  sx = (0.76 + 0.24 * s) * baseScale - st * 0.45;
                  sy = (0.76 + 0.24 * s) * baseScale + st * 0.45;
                  rot = clamp((1 - s) * (wd.idx % 2 === 0 ? 3.2 : -3.2), -5, 5);
                }
              }

              // Secondary motion: subtle emphasis sweep bar lags 65 ms after word landing
              const barProgress = wd.isEmph ? EASE_MORPH(clamp((dt - 0.065) / 0.30)) : 0;
              // Gentle continuous pulse on emphasized word so key terms breathe without vibrating
              const emphBreath = wd.isEmph && dt > 0.38 ? 1 + 0.025 * Math.sin((dt - 0.38) * 3.1) : 1;

              const wordFill = wd.isEmph ? accentColor : baseColor;
              const fontWeight = wd.isEmph ? 700 : 600;
              const clipId = `${clipPrefix}-${li}-${wi}`;

              const inner = (
                <g transform={`translate(${tx} ${ty}) translate(${cx} ${cy}) rotate(${rot}) scale(${sx * emphBreath} ${sy * emphBreath}) translate(${-cx} ${-cy})`} opacity={opacity}>
                  {wd.isEmph && barProgress > 0.01 && (
                    <>
                      <rect
                        x={cx - ww * 0.52}
                        y={baseY - fontSize * 0.88}
                        width={ww * 1.04 * barProgress}
                        height={fontSize * 1.06}
                        rx={12}
                        fill={accentColor}
                        opacity={0.14}
                      />
                      <line
                        x1={cx - ww * 0.48}
                        y1={baseY + fontSize * 0.14}
                        x2={cx - ww * 0.48 + ww * 0.96 * barProgress}
                        y2={baseY + fontSize * 0.14}
                        stroke={accentColor}
                        strokeWidth={Math.max(4, Math.round(fontSize * 0.075))}
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {ringProgress != null && (
                    <ellipse
                      cx={cx}
                      cy={cy}
                      rx={ww * (0.45 + ringProgress * 0.45)}
                      ry={fontSize * (0.42 + ringProgress * 0.45)}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth={3.5}
                      opacity={(1 - ringProgress) * 0.55}
                    />
                  )}
                  <text
                    data-role="label"
                    x={cx}
                    y={baseY}
                    textAnchor="middle"
                    fill={wordFill}
                    fontFamily={wd.isEmph ? FONTS.display : FONTS.sans}
                    fontStyle={wd.isEmph ? 'italic' : 'normal'}
                    fontWeight={fontWeight}
                    fontSize={Math.max(42, Math.round(fontSize * (wd.isEmph ? 1.04 : 1)))}
                    letterSpacing={wd.isEmph ? '-0.01em' : '-0.02em'}
                  >
                    {wd.text}
                  </text>
                </g>
              );

              if (maskTop != null) {
                return (
                  <g key={wi}>
                    <defs>
                      <clipPath id={clipId}>
                        <rect x={cx - ww * 0.7} y={maskTop} width={ww * 1.4} height={fontSize * 1.42} />
                      </clipPath>
                    </defs>
                    <g clipPath={`url(#${clipId})`}>{inner}</g>
                  </g>
                );
              }
              return <g key={wi}>{inner}</g>;
            })}
          </g>
        );
      })}
    </g>
  );
}
