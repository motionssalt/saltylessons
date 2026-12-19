import React from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion';
import { DnyxRecipe, DNYX_RECIPE_LIST } from './dnyx-recipes.jsx';
import { BACKGROUND_TYPES, DynamicBackground, FocusMomentOverlay, computeFocusState } from './backgrounds.jsx';
import { applyTheme, FONTS, theme } from './theme.mjs';

const FRAMES_PER_RECIPE = 45; // 1.5 s per recipe at 30 fps -> 63 s total
const WIDTH = 1920;
const HEIGHT = 1080;

const SAMPLE_PROPS = [
  { title: 'Derivative', label: 'New Rule', items: ['Limit', 'Slope', 'Rate', 'Curve'] },
  { title: 'Clause', label: 'Parse', items: ['Subject', 'Verb', 'Object', 'Prep'] },
  { title: 'Vector', label: 'Scale', items: ['Basis', 'Span', 'Norm', 'Eigen'] },
  { title: 'Momentum', label: 'Verify', items: ['Mass', 'Vel', 'Force', 'Impulse'] },
  { title: 'Syntax', label: 'Trace', items: ['Token', 'Tree', 'Type', 'Eval'] },
  { title: 'Orbit', label: 'Proof', items: ['Focus', 'Radius', 'Period', 'Area'] },
];

const ACCENT_CYCLE = ['orangeBlue', 'electricMint', 'violetCyan', 'emberGold', 'emeraldSlate', 'crimsonInk'];

function DnyxShowcase() {
  const frame = useCurrentFrame();
  const fps = 30;
  const idx = Math.min(DNYX_RECIPE_LIST.length - 1, Math.floor(frame / FRAMES_PER_RECIPE));
  const localFrame = frame - idx * FRAMES_PER_RECIPE;
  const p = Math.min(1, localFrame / (FRAMES_PER_RECIPE - 9));
  const recipe = DNYX_RECIPE_LIST[idx];
  const isDarkCard = recipe === 'luminousTag' || recipe === 'darkBrightReset' || idx % 5 === 4;
  const bgType = isDarkCard ? 'darkStage' : BACKGROUND_TYPES[idx % (BACKGROUND_TYPES.length - 2)];
  const accentName = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];
  applyTheme(isDarkCard ? 'dark' : 'light', accentName);
  const sample = SAMPLE_PROPS[idx % SAMPLE_PROPS.length];

  // Showcase focus moments every 6th card (darkGlow, spotlightCone, pulseRing, lightSweep, vignetteClose)
  const fmTypes = ['darkGlow', 'spotlightCone', 'pulseRing', 'lightSweep', 'vignetteClose'];
  const showFocus = idx % 6 === 2 && recipe !== 'luminousTag';
  const focus = showFocus
    ? computeFocusState({
        scene: {
          focusMoment: {
            type: fmTypes[Math.floor(idx / 6) % fmTypes.length],
            start: 0.25,
            inDur: 0.3,
            hold: 0.65,
            outDur: 0.3,
            glowColor: theme.gold,
            target: { x: 0.5, y: 0.52, w: 0.48, h: 0.34 },
          },
        },
        frame: localFrame,
        fps,
        width: WIDTH,
        height: HEIGHT,
      })
    : null;

  return (
    <AbsoluteFill style={{ background: theme.navy, overflow: 'hidden', fontFamily: FONTS.sans }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <DynamicBackground
          bgSpec={{ type: bgType, grain: idx % 3 === 0 }}
          width={WIDTH}
          height={HEIGHT}
          frame={frame}
          fps={fps}
          cam={{ panX: Math.sin(frame * 0.04) * 18, panY: Math.cos(frame * 0.03) * 10, bgZoom: 1.03 }}
          focus={focus}
          sceneIndex={idx}
        />
        <FocusMomentOverlay focus={focus} width={WIDTH} height={HEIGHT} />

        {/* Header metadata bar */}
        <text x={112} y={84} fill={theme.muted} fontFamily={FONTS.mono} fontSize={28} fontWeight="600" letterSpacing="4">
          {`DNYX RECIPE ${String(idx + 1).padStart(2, '0')} / ${DNYX_RECIPE_LIST.length}`}
          <tspan fill={theme.ink}>{`   ·   ${recipe.toUpperCase()}`}</tspan>
        </text>
        <text x={WIDTH - 112} y={84} textAnchor="end" fill={theme.gold} fontFamily={FONTS.mono} fontSize={24} fontWeight="600" letterSpacing="3">
          {showFocus ? `BG: ${bgType}  ·  FOCUS: ${focus?.type ?? ''}` : `BG: ${bgType}`}
        </text>
        <line x1={112} y1={112} x2={WIDTH - 112} y2={112} stroke={theme.line} strokeWidth={3} />
        <line
          x1={112}
          y1={112}
          x2={112 + ((WIDTH - 224) * (frame + 1)) / (DNYX_RECIPE_LIST.length * FRAMES_PER_RECIPE)}
          y2={112}
          stroke={theme.gold}
          strokeWidth={4}
        />

        {/* Recipe stage */}
        <g
          transform={`translate(240 200)`}
          style={focus && focus.heroGlow > 0.08 ? { filter: `drop-shadow(0 0 ${Math.round(16 + 18 * focus.heroGlow)}px ${focus.glowColor})` } : undefined}
        >
          <DnyxRecipe
            recipe={recipe}
            params={{
              ...sample,
              value: 94,
              suffix: '%',
              pct: 0.78,
              glyph: 'Σ',
              glowColor: theme.gold,
            }}
            p={p}
            bounds={{ w: 1440, h: 680 }}
            frame={localFrame}
            fps={fps}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
}

function Root() {
  return (
    <Composition
      id="Round7DnyxShowcase"
      component={DnyxShowcase}
      durationInFrames={DNYX_RECIPE_LIST.length * FRAMES_PER_RECIPE}
      fps={30}
      width={WIDTH}
      height={HEIGHT}
    />
  );
}

registerRoot(Root);
