import React from 'react';
import { AbsoluteFill, Composition, registerRoot, Sequence, useCurrentFrame, interpolate } from 'remotion';
import { LessonBoard, computeActionBounds, RenderActionContent } from './board.jsx';
import { applyTheme } from './theme.mjs';
import { easeInOutCubic } from './motion.mjs';

function CarryBridge({ fromScene, toScene, fromIdx, toIdx, fromFrameOffset, vertical, width, height }) {
  const frame = useCurrentFrame();
  const fps = 30;
  const duration = 20; // 10 frames out of prev + 10 frames into next
  const u = easeInOutCubic(Math.max(0, Math.min(1, frame / duration)));

  const pairs = [];
  for (let i = 0; i < fromScene.actions.length; i++) {
    const a1 = fromScene.actions[i];
    if (!a1.carryId) continue;
    const j = toScene.actions.findIndex((a2) => a2.carryId === a1.carryId);
    if (j === -1) continue;
    pairs.push({ a1, a2: toScene.actions[j], i, j });
  }
  if (!pairs.length) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {pairs.map(({ a1, a2, i, j }, k) => {
          const b1 = computeActionBounds(fromScene, a1, i, width, height, vertical);
          const b2 = computeActionBounds(toScene, a2, j, width, height, vertical);
          const x = b1.x + (b2.x - b1.x) * u;
          const y = b1.y + (b2.y - b1.y) * u;
          const w = b1.w + (b2.w - b1.w) * u;
          const h = b1.h + (b2.h - b1.h) * u;
          const lift = Math.sin(Math.PI * u) * -28;
          const travelScale = 1 + Math.sin(Math.PI * u) * 0.055;
          const trailU = Math.max(0, u - 0.08);
          const tx = b1.x + (b2.x - b1.x) * trailU;
          const ty = b1.y + (b2.y - b1.y) * trailU + Math.sin(Math.PI * trailU) * -28;
          return (
            <g key={k}>
              {u > 0.08 && u < 0.92 && (
                <g opacity={0.22 * Math.sin(Math.PI * u)} transform={`translate(${tx} ${ty})`}>
                  <RenderActionContent
                    a={u < 0.5 ? a1 : a2}
                    p={1}
                    bounds={{ ...b2, x: tx, y: ty, w, h }}
                    index={u < 0.5 ? fromIdx : toIdx}
                    i={u < 0.5 ? i : j}
                    fps={fps}
                    frame={fromFrameOffset + frame}
                    scene={u < 0.5 ? fromScene : toScene}
                  />
                </g>
              )}
              <g transform={`translate(${x + w / 2} ${y + lift + h / 2}) scale(${travelScale}) translate(${-w / 2} ${-h / 2})`}>
                <RenderActionContent
                  a={u < 0.5 ? a1 : a2}
                  p={1}
                  bounds={{ ...b2, x, y, w, h }}
                  index={u < 0.5 ? fromIdx : toIdx}
                  i={u < 0.5 ? i : j}
                  fps={fps}
                  frame={fromFrameOffset + frame}
                  scene={u < 0.5 ? fromScene : toScene}
                />
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

export function Board({ lesson, format }) {
  const frame = useCurrentFrame();
  const vertical = format === 'teaser';
  const themeName = lesson.theme ?? 'light';
  const accentPreset = lesson.accent ?? null;
  applyTheme(themeName, accentPreset);
  const [width, height] = dimensions[format] ?? dimensions.long;

  if (lesson.scenes) {
    let cursor = 0;
    const placements = lesson.scenes.map((scene, index) => {
      const from = cursor;
      const durationInFrames = Math.round(scene.seconds * 30);
      cursor += durationInFrames;
      return { scene, index, from, durationInFrames };
    });

    const carrySets = placements.map((p, idx) => {
      const prev = placements[idx - 1]?.scene;
      const next = placements[idx + 1]?.scene;
      const prevIds = new Set((prev?.actions ?? []).map((a) => a.carryId).filter(Boolean));
      const nextIds = new Set((next?.actions ?? []).map((a) => a.carryId).filter(Boolean));
      const currIds = new Set(p.scene.actions.map((a) => a.carryId).filter(Boolean));
      return {
        carryInIds: new Set([...currIds].filter((id) => prevIds.has(id))),
        carryOutIds: new Set([...currIds].filter((id) => nextIds.has(id))),
      };
    });

    return (
      <AbsoluteFill>
        {placements.map(({ scene, index, from, durationInFrames }) => (
          <Sequence key={index} from={from} durationInFrames={durationInFrames}>
            <LessonBoard
              scene={scene}
              prevScene={placements[index - 1]?.scene ?? null}
              continuesOut={placements[index + 1]?.scene.transitionIn === 'none'}
              vertical={vertical}
              themeName={themeName}
              accentPreset={accentPreset}
              index={index}
              total={lesson.scenes.length}
              carryInIds={carrySets[index].carryInIds}
              carryOutIds={carrySets[index].carryOutIds}
            />
          </Sequence>
        ))}
        {placements.slice(0, -1).map((p, idx) => {
          const next = placements[idx + 1];
          const hasCarry = [...carrySets[idx].carryOutIds].length > 0;
          if (!hasCarry || next.scene.transitionIn === 'none') return null;
          const bridgeFrom = Math.max(0, p.from + p.durationInFrames - 10);
          return (
            <Sequence key={`carry-${idx}`} from={bridgeFrom} durationInFrames={20}>
              <CarryBridge
                fromScene={p.scene}
                toScene={next.scene}
                fromIdx={idx}
                toIdx={idx + 1}
                fromFrameOffset={bridgeFrom}
                vertical={vertical}
                width={width}
                height={height}
              />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        background: '#F4F5F7',
        color: '#151517',
        fontFamily: 'Georgia, serif',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: 64,
      }}
    >
      <h1 style={{ fontSize: 72, margin: 0 }}>{lesson.title}</h1>
      <div style={{ marginTop: 32, width: 360, height: 6, background: '#DCDEE4', borderRadius: 8 }}>
        <div
          style={{
            height: '100%',
            width: `${interpolate(frame, [0, 240], [0, 100], { extrapolateRight: 'clamp' })}%`,
            background: '#FF7038',
            borderRadius: 8,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

const dimensions = { long: [1920, 1080], teaser: [1080, 1920] };

function Root() {
  return (
    <Composition
      id="Board"
      component={Board}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ lesson: { title: 'SaltyLessons' }, format: 'long' }}
      calculateMetadata={({ props }) => {
        const [width, height] = dimensions[props.format];
        return { width, height, durationInFrames: props.durationInFrames ?? 300 };
      }}
    />
  );
}

registerRoot(Root);
