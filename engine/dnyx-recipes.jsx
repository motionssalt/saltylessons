import React from 'react';
import { clamp, easeInOutCubic, easeOutCubic } from './motion.mjs';
import { FONTS, theme } from './theme.mjs';

/**
 * DNYX-Style Recipe Library (Round 7 / D5)
 * All 42 recipes from research/dnyx/DNYX_STYLE_REPORT.md translated into reusable,
 * parameterised, pure-frame SVG components for ANY lesson subject (maths, English, CS,
 * history, science, diagrams, timelines, maps).
 *
 * Core principle: "an interface that reacts like a physical object — outer shape leads,
 * content follows, camera directs attention, contrast carries energy, sound punctuates contact."
 */

export const DNYX_RECIPE_LIST = Object.freeze([
  'iconToPill',         // 01
  'toolbarExtension',   // 02
  'cursorConfirm',      // 03
  'promptTyping',       // 04
  'submitToLoader',     // 05
  'cardFan',            // 06
  'lateralCards',       // 07
  'gridExpansion',      // 08
  'spotlightPush',      // 09
  'focusBrackets',      // 10
  'contactMontage',     // 11
  'darkBrightReset',    // 12
  'splitLightDark',     // 13
  'traySlide',          // 14
  'textHighlight',      // 15
  'contextMenuPop',     // 16
  'typedMenuResult',    // 17
  'taskHighlight',      // 18
  'mapArrival',         // 19
  'routeTrace',         // 20
  'nodeWiring',         // 21
  'metricCountUp',      // 22
  'barReorientation',   // 23
  'donutWipe',          // 24
  'chatCascade',        // 25
  'collabCursors',      // 26
  'drawerSlide',        // 27
  'apertureCallouts',   // 28
  'notificationMosaic', // 29
  'hoverIsolate',       // 30
  'reactionBurst',      // 31
  'ringToIcon',         // 32
  'radialConvergence',  // 33
  'platePivot',         // 34
  'perspectiveGag',     // 35
  'cardFlip',           // 36
  'typoShuffle',        // 37
  'fragmentTitle',      // 38
  'scanBehindCopy',     // 39
  'bodyReplay',         // 40
  'luminousTag',        // 41
  'fringedHook',        // 42
]);

const cardBg = () => (theme.isLight ? '#FFFFFF' : '#131419');
const cardStroke = () => (theme.isLight ? '#151517' : '#E6E9F0');
const inkCol = () => theme.ink;
const mutedCol = () => (theme.isLight ? '#383C45' : '#D5D9E2');
const acc1 = () => theme.gold ?? '#FF7038';
const acc2 = () => theme.teal ?? '#427BFF';
const mintCol = () => theme.mint ?? '#65D79D';

function SoftCard({ x, y, w, h, rx = 20, fill, stroke, strokeWidth = 3.5, shadow = true, opacity = 1, children }) {
  return (
    <g opacity={opacity}>
      {shadow && theme.isLight && (
        <rect x={x} y={y + 8} width={w} height={h} rx={rx} fill="rgba(21,21,23,0.14)" />
      )}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill ?? cardBg()} stroke={stroke ?? cardStroke()} strokeWidth={strokeWidth} data-role="accent" />
      {children}
    </g>
  );
}

function CornerBrackets({ x, y, w, h, color, len = 26, strokeWidth = 4, expand = 1 }) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const hw = (w / 2) * expand;
  const hh = (h / 2) * expand;
  const x0 = cx - hw, x1 = cx + hw, y0 = cy - hh, y1 = cy + hh;
  return (
    <g fill="none" stroke={color ?? acc1()} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x0} ${y0 + len} V ${y0} H ${x0 + len}`} />
      <path d={`M ${x1 - len} ${y0} H ${x1} V ${y0 + len}`} />
      <path d={`M ${x0} ${y1 - len} V ${y1} H ${x0 + len}`} />
      <path d={`M ${x1 - len} ${y1} H ${x1} V ${y1 - len}`} />
    </g>
  );
}

function CursorArrow({ x, y, color, label, press = 0 }) {
  const sc = 1 - press * 0.14;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M 0 0 L 0 34 L 9 25 L 18 40 L 24 37 L 15 22 L 27 21 Z" fill={color ?? inkCol()} stroke={theme.isLight ? '#FFFFFF' : '#111114'} strokeWidth={3.5} strokeLinejoin="round" />
      {label && (
        <g transform="translate(22 30)">
          <rect x={0} y={0} width={Math.max(92, label.length * 16 + 24)} height={36} rx={18} fill={color ?? acc2()} />
          <text x={Math.max(92, label.length * 16 + 24) / 2} y={24} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.sans} fontSize={28} fontWeight="600">
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

const fitRecipeText = (base, txt, maxW, ratio = 0.56) => Math.max(26, Math.min(base, Math.floor(maxW / Math.max(1, String(txt ?? "").length * ratio))));
export function DnyxRecipe({ recipe, params = {}, p = 1, bounds = { w: 1200, h: 520 }, frame = 0, fps = 30 }) {
  const w = bounds.w;
  const h = bounds.h;
  const cx = w / 2;
  const cy = h / 2;
  const u = clamp(p);
  const eo = easeOutCubic(u);
  const eio = easeInOutCubic(u);
  const t = frame / fps;
  const title = params.title ?? 'Key Concept';
  const label = params.label ?? 'Explore';
  const items = params.items ?? ['Input', 'Transform', 'Verify', 'Result'];
  const color = params.color === 'teal' ? acc2() : params.color === 'mint' ? mintCol() : params.color === 'rose' ? theme.rose : (params.color && params.color.startsWith('#') ? params.color : acc1());
  const color2 = params.color2 === 'gold' ? acc1() : params.color2 === 'mint' ? mintCol() : acc2();

  switch (recipe) {
    // 01. Icon-to-pill: same object expands smoothly into a labeled pill
    case 'iconToPill': {
      const pw = 110 + Math.max(340, String(label).length * 23 + 48) * eo;
      const ph = 104;
      const x = cx - pw / 2;
      const y = cy - ph / 2;
      const showLabel = clamp((u - 0.38) / 0.32);
      return (
        <g>
          <SoftCard x={x} y={y} w={pw} h={ph} rx={ph / 2} fill={cardBg()} stroke={color} strokeWidth={3}>
            <circle cx={x + 54} cy={cy} r={24} fill={color} />
            <text x={x + 54} y={cy + 9} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.sans} fontSize={28} fontWeight="700">
              {params.icon ?? '+'}
            </text>
            <text x={x + 98} y={cy + 12} fill={inkCol()} fontFamily={FONTS.sans} fontSize={36} fontWeight="600" opacity={showLabel}>
              {label}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 02. Toolbar extension: trailing edge grows to reveal staggered actions
    case 'toolbarExtension': {
      const count = Math.min(5, items.length);
      const cellW = Math.min(180, (w * 0.78) / count);
      const barW = 90 + (count * cellW - 90) * eo;
      const bx = cx - (count * cellW) / 2;
      const by = cy - 48;
      return (
        <SoftCard x={bx} y={by} w={barW} h={96} rx={48} stroke={color} strokeWidth={3.5}>
          {items.slice(0, count).map((it, i) => {
            const iq = Math.max(0.55, clamp((u - i * 0.08) / 0.22));
            return (
              <g key={i} opacity={iq} transform={`translate(0 ${(1 - iq) * 14})`}>
                {i === 0 && <rect x={bx + 12} y={by + 12} width={cellW - 24} height={72} rx={36} fill={color} opacity={0.18} />}
                <text x={bx + i * cellW + cellW / 2} y={by + 58} textAnchor="middle" fill={i === 0 ? color : inkCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="600">
                  {it}
                </text>
              </g>
            );
          })}
        </SoftCard>
      );
    }

    // 03. Cursor confirmation: physical cursor travel, click depression, ring ripple
    case 'cursorConfirm': {
      const hitU = clamp((u - 0.45) / 0.16);
      const recU = clamp((u - 0.61) / 0.22);
      const press = Math.sin(hitU * Math.PI) * (1 - recU * 0.3);
      const sc = 1 - press * 0.08;
      const curX = cx + (1 - easeOutCubic(clamp(u / 0.48))) * 260;
      const curY = cy + (1 - easeOutCubic(clamp(u / 0.48))) * 150;
      return (
        <g>
          <g transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
            <SoftCard x={cx - 190} y={cy - 52} w={380} h={104} rx={52} fill={u > 0.55 ? color : cardBg()} stroke={color} strokeWidth={3}>
              <text x={cx} y={cy + 12} textAnchor="middle" fill={u > 0.55 ? '#FFFFFF' : inkCol()} fontFamily={FONTS.sans} fontSize={36} fontWeight="700">
                {label}
              </text>
            </SoftCard>
          </g>
          {u > 0.48 && (
            <rect
              x={cx - 190 - (u - 0.48) * 120}
              y={cy - 52 - (u - 0.48) * 80}
              width={380 + (u - 0.48) * 240}
              height={104 + (u - 0.48) * 160}
              rx={52 + (u - 0.48) * 80}
              fill="none"
              stroke={color}
              strokeWidth={4}
              opacity={clamp(1 - (u - 0.48) * 2.1)}
            />
          )}
          <CursorArrow x={curX} y={curY} color={inkCol()} press={press} />
        </g>
      );
    }

    // 04. Prompt typing: reserved input block, grapheme reveal, blinking caret
    case 'promptTyping': {
      const prompt = params.text ?? title;
      const shown = prompt.slice(0, Math.round(prompt.length * eo));
      const blink = Math.floor(t * 2.8) % 2 === 0 || u < 0.95;
      const bw = Math.min(w * 0.88, 920);
      return (
        <SoftCard x={cx - bw / 2} y={cy - 68} w={bw} h={136} rx={28} stroke={color} strokeWidth={3.5}>
          <circle cx={cx + bw / 2 - 64} cy={cy} r={30} fill={color} />
          <path d={`M ${cx + bw / 2 - 74} ${cy} H ${cx + bw / 2 - 54} M ${cx + bw / 2 - 62} ${cy - 9} L ${cx + bw / 2 - 53} ${cy} L ${cx + bw / 2 - 62} ${cy + 9}`} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          <text x={cx - bw / 2 + 40} y={cy + 12} fill={inkCol()} fontFamily={FONTS.mono} fontSize={36} fontWeight="500">
            {shown}
            {blink && <tspan fill={color}>|</tspan>}
          </text>
        </SoftCard>
      );
    }

    // 05. Submit-to-loader: clicked control morphs into pulsing 3-dot loader
    case 'submitToLoader': {
      const morph = clamp((u - 0.25) / 0.25);
      const pw = 320 - 150 * morph;
      return (
        <SoftCard x={cx - pw / 2} y={cy - 50} w={pw} h={100} rx={50} fill={color} stroke={color}>
          {morph < 0.5 && (
            <text x={cx} y={cy + 12} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.sans} fontSize={36} fontWeight="700" opacity={1 - morph * 2}>
              {label}
            </text>
          )}
          {morph > 0.35 && [0, 1, 2].map((i) => {
            const ph = Math.sin(t * 7.5 - i * 0.9);
            return (
              <circle
                key={i}
                cx={cx + (i - 1) * 34}
                cy={cy - Math.max(0, ph) * 14}
                r={10}
                fill="#FFFFFF"
                opacity={clamp((morph - 0.35) / 0.35)}
              />
            );
          })}
        </SoftCard>
      );
    }

    // 06. Card fan: overlapped stack spreads into a tilted hand of lesson cards
    case 'cardFan': {
      const cards = items.slice(0, 5);
      const mid = (cards.length - 1) / 2;
      const cw = Math.min(260, w * 0.24);
      const ch = Math.min(310, h * 0.72);
      return (
        <g>
          {cards.map((it, i) => {
            const offset = i - mid;
            const tx = cx + offset * (cw * 0.68) * eo;
            const ty = cy + Math.abs(offset) * 18 * eo;
            const rot = offset * 8.5 * eo;
            const isHero = i === Math.round(mid);
            return (
              <g key={i} transform={`translate(${tx} ${ty}) rotate(${rot})`}>
                <SoftCard x={-cw / 2} y={-ch / 2} w={cw} h={ch} rx={22} stroke={isHero ? color : cardStroke()} strokeWidth={isHero ? 4.5 : 3}>
                  <rect x={-cw / 2 + 22} y={-ch / 2 + 26} width={44} height={44} rx={12} fill={isHero ? color : color2} opacity={isHero ? 1 : 0.2} />
                  <text x={-cw / 2 + 44} y={-ch / 2 + 57} textAnchor="middle" fill={isHero ? '#FFFFFF' : inkCol()} fontFamily={FONTS.mono} fontSize={28} fontWeight="600">
                    {i + 1}
                  </text>
                  {(() => {
                    const str = String(it ?? '');
                    const words = str.split(/\s+/).filter(Boolean);
                    if (str.length > 10 && words.length >= 2) {
                      const cut = Math.ceil(words.length / 2);
                      const l1 = words.slice(0, cut).join(' ');
                      const l2 = words.slice(cut).join(' ');
                      const fs = Math.max(28, fitRecipeText(30, l1.length >= l2.length ? l1 : l2, cw - 24, 0.52));
                      return (
                        <>
                          <text x={0} y={0} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={fs} fontWeight="700">
                            {l1}
                          </text>
                          <text x={0} y={fs + 4} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={fs} fontWeight="700">
                            {l2}
                          </text>
                        </>
                      );
                    }
                    return (
                      <text x={0} y={14} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={Math.max(28, fitRecipeText(32, str, cw - 24, 0.52))} fontWeight="700">
                        {str}
                      </text>
                    );
                  })()}
                  <line x1={-cw / 2 + 28} y1={ch / 2 - 64} x2={cw / 2 - 28} y2={ch / 2 - 64} stroke={theme.line} strokeWidth={6} strokeLinecap="round" />
                  <line x1={-cw / 2 + 28} y1={ch / 2 - 40} x2={cw / 2 - 70} y2={ch / 2 - 40} stroke={isHero ? color : theme.line} strokeWidth={6} strokeLinecap="round" />
                </SoftCard>
              </g>
            );
          })}
        </g>
      );
    }

    // 07. Lateral cards: fast sliding card strip
    case 'lateralCards': {
      const cards = items.slice(0, 6);
      const cw = 300;
      const gap = 36;
      const shift = (1 - eo) * (w * 0.55) - eo * 60;
      return (
        <g>
          {cards.map((it, i) => {
            const x = 80 + i * (cw + gap) + shift;
            return (
              <SoftCard key={i} x={x} y={cy - 120} w={cw} h={240} rx={24} stroke={i === 1 ? color : cardStroke()} strokeWidth={i === 1 ? 3 : 2}>
                <circle cx={x + 48} cy={cy - 68} r={20} fill={i % 2 === 0 ? color : color2} />
                <text x={x + 36} y={cy + 14} fill={inkCol()} fontFamily={FONTS.sans} fontSize={34} fontWeight="700">
                  {it}
                </text>
                <text x={x + 36} y={cy + 58} fill={mutedCol()} fontFamily={FONTS.mono} fontSize={28}>
                  {`STEP 0${i + 1}`}
                </text>
              </SoftCard>
            );
          })}
        </g>
      );
    }

    // 08. Grid expansion: central row opens outward into a full matrix
    case 'gridExpansion': {
      const cols = 3;
      const rows = 2;
      const gw = Math.min(310, (w - 120) / cols);
      const gh = Math.min(180, (h - 60) / rows);
      const gap = 24;
      const totalW = cols * gw + (cols - 1) * gap;
      const totalH = rows * gh + (rows - 1) * gap;
      const ox = cx - totalW / 2;
      const oy = cy - totalH / 2;
      const list = [...items, 'Check', 'Proof', 'Apply'].slice(0, 6);
      return (
        <g>
          {list.map((it, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const q = Math.max(0.45, easeOutCubic(clamp((u - (row * 0.08 + col * 0.04)) / 0.30)));
            const tx = ox + col * (gw + gap);
            const ty = cy + (oy + row * (gh + gap) - cy) * q - (1 - q) * 20;
            return (
              <g key={i} opacity={q}>
                <SoftCard x={tx} y={ty} w={gw} h={gh} rx={20} stroke={i === 0 ? color : cardStroke()} strokeWidth={i === 0 ? 3 : 2}>
                  <text x={tx + gw / 2} y={ty + gh / 2 + 10} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={32} fontWeight="600">
                    {it}
                  </text>
                </SoftCard>
              </g>
            );
          })}
        </g>
      );
    }

    // 09. Spotlight push: pushes camera into a single target tile inside a board
    case 'spotlightPush': {
      const scale = 1 + 0.45 * eio;
      const tiles = items.slice(0, 4);
      const tw = 240, th = 140, gap = 30;
      const ox = cx - tw - gap / 2;
      const oy = cy - th - gap / 2;
      const focusIdx = params.focusIndex ?? 0;
      const fx = ox + (focusIdx % 2) * (tw + gap) + tw / 2;
      const fy = oy + Math.floor(focusIdx / 2) * (th + gap) + th / 2;
      return (
        <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-(cx + (fx - cx) * eio * 0.8)} ${-(cy + (fy - cy) * eio * 0.8)})`}>
          {tiles.map((it, i) => {
            const x = ox + (i % 2) * (tw + gap);
            const y = oy + Math.floor(i / 2) * (th + gap);
            const hot = i === focusIdx;
            return (
              <SoftCard key={i} x={x} y={y} w={tw} h={th} rx={20} stroke={hot ? color : cardStroke()} strokeWidth={hot ? 3.5 : 2} opacity={hot ? 1 : 1 - 0.55 * eio}>
                <text x={x + tw / 2} y={y + th / 2 + 11} textAnchor="middle" fill={hot ? color : inkCol()} fontFamily={FONTS.sans} fontSize={32} fontWeight="700">
                  {it}
                </text>
              </SoftCard>
            );
          })}
        </g>
      );
    }

    // 10. Focus brackets: corner brackets snap inward onto the target term
    case 'focusBrackets': {
      const expand = 1.4 - 0.4 * eo;
      const bw = Math.min(w * 0.62, 680);
      const bh = 180;
      return (
        <g>
          <SoftCard x={cx - bw / 2} y={cy - bh / 2} w={bw} h={bh} rx={24} fill={theme.isLight ? '#151517' : '#FAFAFA'} stroke={color} strokeWidth={4} shadow>
            <text x={cx} y={cy + 16} textAnchor="middle" fill={theme.isLight ? '#FAFAFA' : '#111114'} fontFamily={FONTS.display} fontSize={fitRecipeText(54, title, bw - 60)} fontWeight="700">
              {title}
            </text>
          </SoftCard>
          <CornerBrackets x={cx - bw / 2 - 18} y={cy - bh / 2 - 18} w={bw + 36} h={bh + 36} color={color} len={36} strokeWidth={5} expand={expand} />
        </g>
      );
    }

    // 11. Contact sheet montage: rapid cycling plate behind a fixed central mark
    case 'contactMontage': {
      const idx = Math.floor(u * Math.max(1, items.length)) % Math.max(1, items.length);
      const colors = [color, color2, mintCol(), '#151517'];
      return (
        <g>
          <rect x={cx - 380} y={cy - 190} width={760} height={380} rx={28} fill={colors[idx % colors.length]} opacity={0.18} />
          <text x={cx} y={cy - 120} textAnchor="middle" fill={mutedCol()} fontFamily={FONTS.mono} fontSize={28} fontWeight="600">
            {`PLATE 0${idx + 1} · ${items[idx]}`}
          </text>
          <SoftCard x={cx - 220} y={cy - 60} w={440} h={120} rx={60} stroke={color} strokeWidth={3}>
            <text x={cx} y={cy + 14} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={40} fontWeight="700">
              {title}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 12. Dark/bright reset: sharp hard polarity cut holding the exact anchor
    case 'darkBrightReset': {
      const isDark = u >= 0.45;
      return (
        <g>
          <rect x={cx - 480} y={cy - 200} width={960} height={400} rx={32} fill={isDark ? '#111114' : '#FFFFFF'} stroke={isDark ? color : '#151517'} strokeWidth={5} />
          <rect x={cx - 120} y={cy - 156} width={240} height={10} rx={5} fill={color} />
          <text x={cx} y={cy + 18} textAnchor="middle" fill={isDark ? '#FAFAFA' : '#151517'} fontFamily={FONTS.display} fontSize={fitRecipeText(58, title, 860)} fontWeight="700">
            {title}
          </text>
          <text x={cx} y={cy + 88} textAnchor="middle" fill={color} fontFamily={FONTS.mono} fontSize={28} fontWeight="600">
            {isDark ? 'DARK RESET' : 'LIGHT BASE'}
          </text>
        </g>
      );
    }

    // 13. Split light/dark: parallel input vs output panes
    case 'splitLightDark': {
      const splitX = cx + (0.25 - 0.5) * w * (1 - eo);
      return (
        <g>
          <rect x={cx - Math.min(480, w * 0.47)} y={cy - 190} width={Math.max(80, splitX - (cx - Math.min(480, w * 0.47)))} height={380} rx={24} fill="#FFFFFF" stroke="#151517" strokeWidth={4.5} />
          <rect x={splitX} y={cy - 190} width={Math.max(80, (cx + Math.min(480, w * 0.47)) - splitX)} height={380} rx={24} fill="#111114" stroke={color} strokeWidth={4.5} />
          <text x={cx - Math.min(240, w * 0.235)} y={cy - 10} textAnchor="middle" fill="#151517" fontFamily={FONTS.sans} fontSize={fitRecipeText(36, items[0] ?? "Before", Math.min(420, w * 0.4))} fontWeight="700">
            {items[0] ?? 'Before'}
          </text>
          <text x={cx + Math.min(240, w * 0.235)} y={cy - 10} textAnchor="middle" fill="#FAFAFA" fontFamily={FONTS.sans} fontSize={fitRecipeText(36, items[1] ?? "After", Math.min(420, w * 0.4))} fontWeight="700">
            {items[1] ?? 'After'}
          </text>
          <line x1={splitX} y1={cy - 205} x2={splitX} y2={cy + 205} stroke={color} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    }

    // 14. Tray slide: secondary control drawer slips smoothly beneath main card
    case 'traySlide': {
      const slide = eo * 112;
      const cw = Math.min(720, w * 0.90);
      const dw = Math.min(640, cw - 60);
      return (
        <g>
          <SoftCard x={cx - dw / 2} y={cy - 80 + slide} w={dw} h={100} rx={24} fill={theme.surface2} stroke={color} strokeWidth={4}>
            <text x={cx} y={cy - 20 + slide} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.mono} fontSize={fitRecipeText(28, items.slice(0, 3).join('  ·  '), dw - 40)} fontWeight="700">
              {items.slice(0, 3).join('  ·  ')}
            </text>
          </SoftCard>
          <SoftCard x={cx - cw / 2} y={cy - 120} w={cw} h={148} rx={28} fill={theme.isLight ? '#151517' : '#FAFAFA'} stroke={color} strokeWidth={4}>
            <text x={cx} y={cy - 34} textAnchor="middle" fill={theme.isLight ? '#FAFAFA' : '#111114'} fontFamily={FONTS.sans} fontSize={fitRecipeText(44, title, cw - 60)} fontWeight="700">
              {title}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 15. Existing text highlight: color block sweeps smoothly over one token
    case 'textHighlight': {
      const sweep = easeOutCubic(clamp((u - 0.15) / 0.5));
      return (
        <g>
          <text x={cx} y={cy + 16} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.display} fontSize={fitRecipeText(54, title, w * 0.86)} fontWeight="700">
            {title}
          </text>
          <rect x={cx - 210} y={cy - 44} width={420 * sweep} height={78} rx={14} fill={color} opacity={0.28} />
          <line x1={cx - 210} y1={cy + 40} x2={cx - 210 + 420 * sweep} y2={cy + 40} stroke={color} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    }

    // 16. Context menu pop: anchored floating menu springs out cleanly
    case 'contextMenuPop': {
      const q = easeOutCubic(clamp((u - 0.2) / 0.45));
      return (
        <g>
          <SoftCard x={cx - 300} y={cy - 150} w={280} h={92} rx={24} stroke={color} strokeWidth={3}>
            <text x={cx - 160} y={cy - 92} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={32} fontWeight="700">
              {title}
            </text>
          </SoftCard>
          <g opacity={q} transform={`translate(${cx - 180} ${cy - 42}) scale(${0.92 + 0.08 * q}) translate(${-(cx - 180)} ${-(cy - 42)})`}>
            <SoftCard x={cx - 180} y={cy - 42 + (1 - q) * 18} w={360} h={210} rx={22} stroke={cardStroke()} strokeWidth={3.5}>
              {items.slice(0, 3).map((it, i) => (
                <g key={i}>
                  {i === 0 && <rect x={cx - 164} y={cy - 26} width={328} height={54} rx={12} fill={color} opacity={0.16} />}
                  <text x={cx - 140} y={cy + 10 + i * 62} fill={i === 0 ? color : inkCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="600">
                    {it}
                  </text>
                </g>
              ))}
            </SoftCard>
          </g>
        </g>
      );
    }

    // 17. Typed menu result: scrolling consequence rows
    case 'typedMenuResult': {
      const scroll = eio * 66;
      return (
        <SoftCard x={cx - 360} y={cy - 160} w={720} h={320} rx={26} stroke={color} strokeWidth={3.5}>
          {items.slice(0, 4).map((it, i) => {
            const ry = cy - 90 + i * 74 - scroll * 0.6;
            const active = i === 1;
            return (
              <g key={i} opacity={ry < cy - 135 || ry > cy + 125 ? 0.18 : 1}>
                {active && <rect x={cx - 332} y={ry - 34} width={664} height={60} rx={14} fill={color} opacity={0.18} />}
                <text x={cx - 300} y={ry + 6} fill={active ? color : inkCol()} fontFamily={FONTS.sans} fontSize={30} fontWeight="600">
                  {it}
                </text>
              </g>
            );
          })}
        </SoftCard>
      );
    }

    // 18. Task highlight expansion: selected row expands while neighbors dim
    case 'taskHighlight': {
      return (
        <g>
          {items.slice(0, 3).map((it, i) => {
            const active = i === 1;
            const ry = cy - 130 + i * 116;
            const sc = active ? 1 + 0.12 * eo : 1;
            return (
              <g key={i} opacity={active ? 1 : 1 - 0.55 * eo} transform={`translate(${cx} ${ry + 40}) scale(${sc}) translate(${-cx} ${-(ry + 40)})`}>
                <SoftCard x={cx - 320} y={ry} w={640} h={82} rx={20} stroke={active ? color : cardStroke()} strokeWidth={active ? 3.5 : 2}>
                  <text x={cx - 280} y={ry + 51} fill={inkCol()} fontFamily={FONTS.sans} fontSize={32} fontWeight={active ? '700' : '500'}>
                    {it}
                  </text>
                </SoftCard>
                {active && <CornerBrackets x={cx - 332} y={ry - 10} w={664} h={102} color={color} len={22} strokeWidth={4} />}
              </g>
            );
          })}
        </g>
      );
    }

    // 19. Map arrival: dot-grid backdrop with staggered floating result cards
    case 'mapArrival': {
      return (
        <g>
          {Array.from({ length: 12 * 5 }).map((_, i) => (
            <circle key={i} cx={cx - 360 + (i % 12) * 65} cy={cy - 130 + Math.floor(i / 12) * 65} r={3} fill={theme.dot} />
          ))}
          {items.slice(0, 3).map((it, i) => {
            const q = Math.max(0.5, easeOutCubic(clamp((u - i * 0.08) / 0.30)));
            const px = cx - 290 + i * 290;
            const py = cy + (i % 2 === 0 ? -50 : 40) + (1 - q) * 32;
            return (
              <g key={i} opacity={q}>
                <circle cx={px} cy={py + 46} r={10} fill={color} />
                <SoftCard x={px - 115} y={py - 38} w={230} h={72} rx={18} stroke={i === 1 ? color : color2} strokeWidth={3.5}>
                  <text x={px} y={py + 8} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="700">
                    {it}
                  </text>
                </SoftCard>
              </g>
            );
          })}
        </g>
      );
    }

    // 20. Route trace: dashed curve drawn with tracked moving marker
    case 'routeTrace': {
      const cw = Math.min(820, w * 0.92);
      const half = cw * 0.42;
      const d = `M ${cx - half} ${cy + 95} C ${cx - half * 0.45} ${cy - 110}, ${cx + half * 0.32} ${cy + 135}, ${cx + half} ${cy - 55}`;
      const mx = cx - half + half * 2 * eio;
      const my = cy + 80 * Math.cos(eio * Math.PI) - Math.sin(eio * Math.PI * 2) * 48;
      return (
        <g>
          <SoftCard x={cx - cw / 2} y={cy - 165} w={cw} h={330} rx={28} stroke={cardStroke()} strokeWidth={4}>
            <rect x={cx - cw / 2} y={cy - 165} width={cw} height={74} rx={24} fill={theme.isLight ? "#151517" : "#FAFAFA"} />
            <rect x={cx - cw / 2} y={cy - 121} width={cw} height={30} fill={theme.isLight ? "#151517" : "#FAFAFA"} />
            <text x={cx} y={cy - 116} textAnchor="middle" fill={theme.isLight ? "#FAFAFA" : "#111114"} fontFamily={FONTS.display} fontSize={fitRecipeText(36, title, cw - 72)} fontWeight="700">
              {title}
            </text>
            <path d={d} fill="none" stroke={theme.isLight ? "#8A909E" : "#5A6070"} strokeWidth={6} strokeLinecap="round" strokeDasharray="10 14" />
            <path d={d} fill="none" stroke={color2} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - eio} />
            <circle cx={cx - half} cy={cy + 95} r={15} fill={color2} />
            <circle cx={cx + half} cy={cy - 55} r={17} fill={u > 0.92 ? mintCol() : theme.ink} />
            <circle cx={mx} cy={my} r={19} fill={color} stroke="#FFFFFF" strokeWidth={4} />
          </SoftCard>
        </g>
      );
    }

    // 21. Node wiring: root opens, curved connectors grow to staggered child nodes
    case 'nodeWiring': {
      const children = items.slice(0, 3);
      return (
        <g>
          {children.map((ch, i) => {
            const cyOff = (i - 1) * 126;
            const pathP = Math.max(0.45, clamp((u - i * 0.06) / 0.28));
            const nodeP = Math.max(0.85, clamp((u - 0.04 - i * 0.06) / 0.22));
            const d = `M ${cx - 210} ${cy} C ${cx - 60} ${cy}, ${cx - 60} ${cy + cyOff}, ${cx + 90} ${cy + cyOff}`;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={theme.isLight ? '#2B303A' : '#DCE0E8'} strokeOpacity={0.62} strokeWidth={3.5} />
                <path d={d} fill="none" stroke={color2} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pathP} />
                <g opacity={nodeP}>
                  <SoftCard x={cx + 90} y={cy + cyOff - 40} w={250} h={80} rx={20} stroke={i === 1 ? color : color2} strokeWidth={4}>
                    <text x={cx + 215} y={cy + cyOff + 10} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="600">
                      {ch}
                    </text>
                  </SoftCard>
                </g>
              </g>
            );
          })}
          <SoftCard x={cx - 430} y={cy - 54} w={220} h={108} rx={26} fill={color} stroke={color}>
            <text x={cx - 320} y={cy + 12} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.sans} fontSize={32} fontWeight="700">
              {title}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 22. Metric count-up: tabular numerals ease smoothly to final value
    case 'metricCountUp': {
      const target = params.value ?? 100;
      const suffix = params.suffix ?? '%';
      const val = Math.round(target * eo);
      const mcFill = theme.isLight ? '#151517' : '#FAFAFA';
      const mcInk = theme.isLight ? '#FAFAFA' : '#111114';
      const mcSub = theme.isLight ? '#FAFAFA' : '#151517';
      return (
        <SoftCard x={cx - 300} y={cy - 134} w={600} h={268} rx={32} fill={mcFill} stroke={color} strokeWidth={5} shadow={false}>
          <rect x={cx - 90} y={cy - 104} width={180} height={8} rx={4} fill={color} />
          <text x={cx} y={cy + 16} textAnchor="middle" fill={mcInk} fontFamily={FONTS.mono} fontSize={100} fontWeight="700">
            {`${val}${suffix}`}
          </text>
          <text x={cx} y={cy + 82} textAnchor="middle" fill={mcSub} fontFamily={FONTS.sans} fontSize={Math.max(28, fitRecipeText(32, title, 520))} fontWeight="700">
            {title}
          </text>
        </SoftCard>
      );
    }

    // 23. Bar reorientation: horizontal bars morph cleanly to vertical bars
    case 'barReorientation': {
      const vals = [0.42, 0.78, 0.56, 0.92];
      return (
        <g>
          {vals.map((v, i) => {
            const hx = cx - 280;
            const hy = cy - 120 + i * 70;
            const hw = v * 520;
            const vx = cx - 210 + i * 120;
            const vh = v * 260;
            const vy = cy + 130 - vh;
            const x = hx + (vx - hx) * eio;
            const y = hy + (vy - hy) * eio;
            const rw = hw + (76 - hw) * eio;
            const rh = 44 + (vh - 44) * eio;
            return (
              <rect key={i} x={x} y={y} width={rw} height={rh} rx={12} fill={i === 3 ? color : color2} opacity={0.85} />
            );
          })}
        </g>
      );
    }

    // 24. Donut wipe: part-to-whole circular progress arc with tabular readout
    case 'donutWipe': {
      const pct = params.pct ?? 0.74;
      const r = 128;
      const c = 2 * Math.PI * r;
      return (
        <g transform={`translate(${cx} ${cy})`}>
          <circle r={r} fill="none" stroke={theme.line} strokeWidth={34} />
          <circle
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={34}
            strokeLinecap="round"
            strokeDasharray={`${c * pct * eo} ${c}`}
            transform="rotate(-90)"
          />
          <text y={14} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.mono} fontSize={54} fontWeight="700">
            {`${Math.round(pct * eo * 100)}%`}
          </text>
          <text y={56} textAnchor="middle" fill={mutedCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="600">
            {title}
          </text>
        </g>
      );
    }

    // 25. Chat-bubble cascade: staggered Q/A bubbles sliding in from alternating sides
    case 'chatCascade': {
      return (
        <g>
          {items.slice(0, 3).map((msg, i) => {
            const q = Math.max(0.5, easeOutCubic(clamp((u - i * 0.08) / 0.28)));
            const right = i % 2 === 1;
            const bx = (right ? cx - 60 : cx - 340) + (right ? 1 : -1) * (1 - q) * 80;
            const by = cy - 135 + i * 102;
            return (
              <g key={i} opacity={q}>
                <SoftCard x={bx} y={by} w={400} h={76} rx={38} fill={right ? color2 : cardBg()} stroke={right ? color2 : cardStroke()} strokeWidth={3.5}>
                  <text x={bx + 200} y={by + 48} textAnchor="middle" fill={right ? '#FFFFFF' : inkCol()} fontFamily={FONTS.sans} fontSize={30} fontWeight="600">
                    {msg}
                  </text>
                </SoftCard>
              </g>
            );
          })}
        </g>
      );
    }

    // 26. Collaborative cursors: multiple colored labeled cursors pointing to evidence
    case 'collabCursors': {
      const cols = [acc1(), acc2(), mintCol()];
      return (
        <g>
          <SoftCard x={cx - 380} y={cy - 130} w={760} h={260} rx={28} stroke={cardStroke()} strokeWidth={3.5}>
            <text x={cx} y={cy + 14} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.display} fontSize={48} fontWeight="700">
              {title}
            </text>
          </SoftCard>
          {items.slice(0, 3).map((lab, i) => {
            const q = easeOutCubic(clamp((u - i * 0.14) / 0.55));
            const x = cx - 280 + i * 260 + Math.sin(t * 1.4 + i) * 14 * q;
            const y = cy - 70 + (i % 2) * 110 + (1 - q) * 60;
            return <CursorArrow key={i} x={x} y={y} color={cols[i % cols.length]} label={lab} />;
          })}
        </g>
      );
    }

    // 27. Drawer slide: hard foreground panel glides across stage
    case 'drawerSlide': {
      const dx = (1 - eo) * 440;
      return (
        <g>
          <SoftCard x={cx - 420} y={cy - 160} w={840} h={320} rx={28} opacity={1 - 0.35 * eo}>
            <text x={cx - 210} y={cy + 12} textAnchor="middle" fill={mutedCol()} fontFamily={FONTS.sans} fontSize={36} fontWeight="600">
              {title}
            </text>
          </SoftCard>
          <SoftCard x={cx + 20 + dx} y={cy - 160} w={400} h={320} rx={28} fill={theme.isLight ? '#FFFFFF' : '#1A1B20'} stroke={color} strokeWidth={3}>
            <text x={cx + 220 + dx} y={cy - 70} textAnchor="middle" fill={color} fontFamily={FONTS.sans} fontSize={34} fontWeight="700">
              {label}
            </text>
            {items.slice(0, 3).map((it, i) => (
              <text key={i} x={cx + 68 + dx} y={cy - 4 + i * 52} fill={inkCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="500">
                {`• ${it}`}
              </text>
            ))}
          </SoftCard>
        </g>
      );
    }

    // 28. Aperture callouts: crisp bounding rectangles + dangling tags
    case 'apertureCallouts': {
      const cw = Math.min(820, w * 0.92);
      return (
        <g>
          <SoftCard x={cx - cw / 2} y={cy - 150} w={cw} h={300} rx={28} stroke={cardStroke()} strokeWidth={4}>
            <rect x={cx - cw / 2} y={cy - 150} width={cw} height={68} rx={24} fill={theme.isLight ? '#151517' : '#FAFAFA'} />
            <rect x={cx - cw / 2} y={cy - 108} width={cw} height={26} fill={theme.isLight ? '#151517' : '#FAFAFA'} />
            <text x={cx} y={cy - 106} textAnchor="middle" fill={theme.isLight ? '#FAFAFA' : '#111114'} fontFamily={FONTS.display} fontSize={fitRecipeText(36, title, cw - 56)} fontWeight="700">
              {title}
            </text>
          </SoftCard>
          {items.slice(0, 2).map((lab, i) => {
            const q = Math.max(0.45, easeOutCubic(clamp((u - i * 0.12) / 0.32)));
            const rx = i === 0 ? cx - Math.min(280, cw * 0.38) : cx + 28;
            const rw = Math.min(250, cw * 0.34) * q;
            return (
              <g key={i}>
                <rect x={rx} y={cy - 10} width={rw} height={108} rx={12} fill="none" stroke={i === 0 ? color : color2} strokeWidth={5} />
                <g opacity={Math.max(0.75, q)}>
                  <rect x={rx} y={cy - 56} width={Math.max(110, lab.length * 16 + 24)} height={42} rx={10} fill={i === 0 ? color : color2} />
                  <text x={rx + Math.max(110, lab.length * 16 + 24) / 2} y={cy - 26} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.sans} fontSize={28} fontWeight="700">
                    {lab}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      );
    }

    // 29. Notification mosaic: compact alert banners popping over a dense field
    case 'notificationMosaic': {
      return (
        <g>
          {Array.from({ length: 6 }).map((_, i) => (
            <rect
              key={i}
              x={cx - 380 + (i % 3) * 265}
              y={cy - 140 + Math.floor(i / 3) * 145}
              width={235}
              height={120}
              rx={18}
              fill={theme.surface2}
              stroke={cardStroke()}
              strokeWidth={3.5}
            />
          ))}
          {items.slice(0, 3).map((lab, i) => {
            const q = Math.max(0.5, easeOutCubic(clamp((u - i * 0.08) / 0.26)));
            const bx = cx - 240 + (i % 2) * 170;
            const by = cy - 110 + i * 76 + (1 - q) * 18;
            return (
              <g key={i} opacity={q}>
                <SoftCard x={bx} y={by} w={300} h={60} rx={30} stroke={i === 0 ? color : color2} strokeWidth={3.5}>
                  <circle cx={bx + 32} cy={by + 30} r={12} fill={i === 0 ? color : color2} />
                  <text x={bx + 56} y={by + 39} fill={inkCol()} fontFamily={FONTS.sans} fontSize={28} fontWeight="600">
                    {lab}
                  </text>
                </SoftCard>
              </g>
            );
          })}
        </g>
      );
    }

    // 30. Hover isolate: adjacent tiles dim while selected hero pops crisp
    case 'hoverIsolate': {
      return (
        <g>
          {items.slice(0, 3).map((it, i) => {
            const active = i === 1;
            const tx = cx - 390 + i * 280;
            return (
              <g key={i} opacity={active ? 1 : 1 - 0.65 * eo} transform={`translate(${tx + 115} ${cy}) scale(${active ? 1 + 0.08 * eo : 0.96}) translate(${-(tx + 115)} ${-cy})`}>
                <SoftCard x={tx} y={cy - 105} w={230} h={210} rx={24} stroke={active ? color : cardStroke()} strokeWidth={active ? 4 : 2}>
                  <text x={tx + 115} y={cy + 12} textAnchor="middle" fill={active ? color : inkCol()} fontFamily={FONTS.sans} fontSize={32} fontWeight="700">
                    {it}
                  </text>
                </SoftCard>
              </g>
            );
          })}
        </g>
      );
    }

    // 31. Reaction burst: 3 crisp accent badges pop outward around a steady hero
    case 'reactionBurst': {
      const pts = [[-260, -100], [260, -90], [230, 105]];
      return (
        <g>
          <SoftCard x={cx - 240} y={cy - 80} w={480} h={160} rx={30} stroke={cardStroke()} strokeWidth={3.5}>
            <text x={cx} y={cy + 14} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.display} fontSize={fitRecipeText(46, title, 430)} fontWeight="700">
              {title}
            </text>
          </SoftCard>
          {pts.map(([dx, dy], i) => {
            const q = Math.max(0.45, easeOutCubic(clamp((u - i * 0.06) / 0.26)));
            return (
              <g key={i} transform={`translate(${cx + dx * q} ${cy + dy * q}) scale(${0.5 + 0.55 * q})`} opacity={q}>
                <circle r={34} fill={i === 0 ? color : i === 1 ? color2 : mintCol()} />
                <text y={10} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.sans} fontSize={30} fontWeight="700">
                  {['!', '✓', '★'][i]}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    // 32. Ring-to-icon: dashed circle contracts and swaps into a crisp mark
    case 'ringToIcon': {
      const swap = clamp((u - 0.5) / 0.3);
      const r = 135 - 75 * swap;
      return (
        <g transform={`translate(${cx} ${cy})`}>
          <circle r={r} fill="none" stroke={color} strokeWidth={7} strokeDasharray="16 14" transform={`rotate(${u * 180})`} opacity={1 - swap * 0.85} />
          <g opacity={swap} transform={`scale(${0.6 + 0.4 * swap})`}>
            <rect x={-72} y={-72} width={144} height={144} rx={38} fill={color} />
            <text y={18} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.display} fontSize={68} fontWeight="700">
              {params.glyph ?? 'Σ'}
            </text>
          </g>
        </g>
      );
    }

    // 33. Radial convergence: surrounding cards collapse into one unified symbol
    case 'radialConvergence': {
      const n = 6;
      const rad = (1 - eio) * Math.min(w * 0.3, 280);
      return (
        <g>
          {Array.from({ length: n }).map((_, i) => {
            const ang = (i / n) * Math.PI * 2 + u * 0.7;
            const px = cx + Math.cos(ang) * rad;
            const py = cy + Math.sin(ang) * rad * 0.65;
            return (
              <g key={i} opacity={Math.max(0.85, clamp(1 - u * 0.65))} transform={`translate(${px} ${py}) scale(${Math.max(0.45, 1 - u * 0.45)})`}>
                <SoftCard x={-52} y={-36} w={104} h={72} rx={16} fill={theme.isLight ? '#151517' : '#FAFAFA'} stroke={i % 2 ? color : color2} strokeWidth={4.5} shadow={false} />
              </g>
            );
          })}
          {(() => {
            const txt = String(label ?? '');
            const fs = Math.max(28, fitRecipeText(34, txt, Math.min(w * 0.78, 660), 0.56));
            const pw = Math.max(240, Math.min(w * 0.88, Math.ceil(txt.length * fs * 0.62) + 76));
            return (
              <g transform={`translate(${cx} ${cy}) scale(${0.68 + 0.32 * eo})`} opacity={Math.max(0.94, clamp((u - 0.04) / 0.22))}>
                <SoftCard x={-pw / 2} y={-56} w={pw} h={112} rx={56} fill="#151517" stroke={color} strokeWidth={6} shadow={false}>
                  <text y={11} textAnchor="middle" fill="#FAFAFA" fontFamily={FONTS.sans} fontSize={fs} fontWeight="700">
                    {txt}
                  </text>
                </SoftCard>
              </g>
            );
          })()}
        </g>
      );
    }

    // 34. Plate pivot: lifted card with trailing soft shadow and gentle yaw
    case 'platePivot': {
      const tilt = Math.sin(u * Math.PI) * 9;
      const lift = eo * 22;
      const plateFill = theme.isLight ? '#151517' : '#FAFAFA';
      const plateInk = theme.isLight ? '#FAFAFA' : '#151517';
      return (
        <g>
          <rect x={cx - 288} y={cy - 102 + lift * 0.75} width={596} height={248} rx={32} fill={color} opacity={0.92} />
          <g transform={`translate(${cx} ${cy - lift}) rotate(${tilt})`}>
            <SoftCard x={-298} y={-124} w={596} h={248} rx={30} fill={plateFill} stroke={plateInk} strokeWidth={5} shadow={false}>
              <rect x={-100} y={-86} width={200} height={8} rx={4} fill={color} />
              <text y={10} textAnchor="middle" fill={plateInk} fontFamily={FONTS.display} fontSize={fitRecipeText(58, title, 520)} fontWeight="700">
                {title}
              </text>
              <text y={68} textAnchor="middle" fill={color} fontFamily={FONTS.mono} fontSize={Math.max(28, fitRecipeText(28, label.toUpperCase(), 500, 0.58))} fontWeight="600" letterSpacing="4">
                {label.toUpperCase()}
              </text>
            </SoftCard>
          </g>
        </g>
      );
    }

    // 35. Perspective gag: trapezoidal plane reveal behind fixed foreground frame
    case 'perspectiveGag': {
      const skew = (1 - eo) * 110;
      return (
        <g>
          <polygon
            points={`${cx - 340 + skew},${cy - 140} ${cx + 340 - skew},${cy - 140} ${cx + 420},${cy + 150} ${cx - 420},${cy + 150}`}
            fill={theme.isLight ? '#151517' : '#FAFAFA'}
            stroke={color}
            strokeWidth={5}
          />
          <text x={cx} y={cy + 20} textAnchor="middle" fill={theme.isLight ? '#FAFAFA' : '#151517'} fontFamily={FONTS.sans} fontSize={fitRecipeText(48, title, 640)} fontWeight="700">
            {title}
          </text>
        </g>
      );
    }

    // 36. Card flip: horizontal hinge flip exchanging front & back faces
    case 'cardFlip': {
      const cos = Math.cos(eio * Math.PI);
      const sx = Math.max(0.06, Math.abs(cos));
      const back = cos < 0;
      return (
        <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
          <SoftCard x={-290} y={-124} w={580} h={248} rx={30} fill={back ? '#111114' : cardBg()} stroke={back ? color : '#151517'} strokeWidth={5} shadow={false}>
            <rect x={-90} y={-86} width={180} height={8} rx={4} fill={color} />
            <text y={18} textAnchor="middle" fill={back ? '#FAFAFA' : inkCol()} fontFamily={FONTS.display} fontSize={fitRecipeText(54, back ? label : title, 510)} fontWeight="700">
              {back ? label : title}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 37. Typographic shuffle: fixed-baseline font/style pulse landing clean
    case 'typoShuffle': {
      const idx = u > 0.72 ? 3 : Math.floor(u * 12) % 3;
      const fonts = [FONTS.mono, FONTS.sans, FONTS.display, FONTS.display];
      const cols = [color, color2, mutedCol(), inkCol()];
      return (
        <text x={cx} y={cy + 20} textAnchor="middle" fill={cols[idx]} fontFamily={fonts[idx]} fontSize={64} fontWeight={idx === 3 ? '700' : '600'}>
          {title}
        </text>
      );
    }

    // 38. Fragment title assembly: words converge cleanly with tiny accent squares
    case 'fragmentTitle': {
      const words = title.split(/\s+/);
      return (
        <g>
          {words.map((wd, i) => {
            const ox = (i - (words.length - 1) / 2) * 195;
            const dx = (i % 2 === 0 ? -1 : 1) * 90 * (1 - eo);
            const dy = (i % 2 === 0 ? -50 : 50) * (1 - eo);
            return (
              <g key={i} transform={`translate(${cx + ox + dx} ${cy + dy})`}>
                <text textAnchor="middle" y={18} fill={inkCol()} fontFamily={FONTS.display} fontSize={56} fontWeight="700">
                  {wd}
                </text>
                {i < words.length - 1 && (
                  <rect x={92} y={-22} width={14} height={14} rx={4} fill={color} opacity={eo} />
                )}
              </g>
            );
          })}
        </g>
      );
    }

    // 39. Scan field behind fixed copy: moving strip behind crisp centered text
    case 'scanBehindCopy': {
      return (
        <g>
          {Array.from({ length: 7 }).map((_, i) => {
            const rx = ((i * 220 + t * 240) % (w + 300)) - 150;
            return (
              <rect key={i} x={rx} y={cy - 120} width={170} height={240} rx={22} fill={theme.surface2} stroke={cardStroke()} strokeWidth={3.5} opacity={0.55} />
            );
          })}
          <SoftCard x={cx - 310} y={cy - 86} w={620} h={172} rx={32} fill={theme.isLight ? 'rgba(255,255,255,0.92)' : 'rgba(17,17,20,0.92)'} stroke={color} strokeWidth={3}>
            <text x={cx} y={cy + 16} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.display} fontSize={54} fontWeight="700">
              {title}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 40. Body replay: seam-matched looping card echoing the opening state
    case 'bodyReplay': {
      const loopU = (u * 2) % 1;
      const sc = 0.92 + 0.08 * easeOutCubic(loopU);
      return (
        <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
          <SoftCard x={-300} y={-110} w={600} h={220} rx={30} stroke={color2} strokeWidth={3}>
            <text y={6} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.sans} fontSize={44} fontWeight="700">
              {title}
            </text>
            <text y={56} textAnchor="middle" fill={color2} fontFamily={FONTS.mono} fontSize={28}>
              {u < 0.5 ? 'PASS 01' : 'REPLAY · SEAM MATCHED'}
            </text>
          </SoftCard>
        </g>
      );
    }

    // 41. Luminous studio tag: hard-cut #111114 dark finish with crisp glowing white core
    case 'luminousTag': {
      const bloom = 0.32 * eo;
      return (
        <g>
          <defs>
            <filter id="dnyx-bloom" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <rect x={4} y={4} width={w - 8} height={h - 8} rx={28} fill="#111114" stroke={color} strokeWidth={5} />
          <rect x={18} y={18} width={w - 36} height={h - 36} rx={20} fill="none" stroke="rgba(250,250,250,0.26)" strokeWidth={3} data-role="accent" />
          <rect x={cx - 120} y={cy - 108} width={240} height={8} rx={4} fill={color} />
          <text x={cx} y={cy + 20} textAnchor="middle" fill={params.glowColor ?? '#FAFAFA'} fontFamily={FONTS.display} fontSize={fitRecipeText(78, title, w * 0.86)} fontWeight="700" filter="url(#dnyx-bloom)" opacity={0.18 + bloom * 1.1}>
            {title}
          </text>
          <text x={cx} y={cy + 20} textAnchor="middle" fill="#FAFAFA" fontFamily={FONTS.display} fontSize={fitRecipeText(78, title, w * 0.86)} fontWeight="700" opacity={Math.max(0.92, eo)}>
            {title}
          </text>
          <text x={cx} y={cy + 82} textAnchor="middle" fill="#FAFAFA" fontFamily={FONTS.mono} fontSize={28} fontWeight="600" letterSpacing="6" opacity={Math.max(0.85, eo)}>
            {label.toUpperCase()}
          </text>
        </g>
      );
    }

    // 42. Fringed hook: brief red/blue chromatic offset snapping crisp to zero
    case 'fringedHook': {
      const off = u < 0.38 ? (1 - u / 0.38) * 9 : 0;
      const pw = Math.min(w * 0.92, Math.max(460, String(title).length * 46 + 96));
      return (
        <g>
          <rect x={cx - pw / 2} y={cy - 84} width={pw} height={164} rx={26} fill={theme.isLight ? '#FFFFFF' : '#151519'} stroke={theme.isLight ? '#151517' : '#FAFAFA'} strokeWidth={4} />
          <rect x={cx - Math.min(180, pw * 0.28)} y={cy + 48} width={Math.min(360, pw * 0.56)} height={8} rx={4} fill={color} />
          {off > 0.3 && (
            <>
              <text x={cx - off} y={cy + 16} textAnchor="middle" fill="#FF3B30" fontFamily={FONTS.display} fontSize={fitRecipeText(74, title, w * 0.88)} fontWeight="700" opacity={0.65}>
                {title}
              </text>
              <text x={cx + off} y={cy + 16} textAnchor="middle" fill="#427BFF" fontFamily={FONTS.display} fontSize={fitRecipeText(74, title, w * 0.88)} fontWeight="700" opacity={0.65}>
                {title}
              </text>
            </>
          )}
          <text x={cx} y={cy + 16} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.display} fontSize={fitRecipeText(74, title, w * 0.88)} fontWeight="700">
            {title}
          </text>
        </g>
      );
    }

    default:
      return (
        <SoftCard x={cx - 320} y={cy - 100} w={640} h={200} rx={28} stroke={color} strokeWidth={3}>
          <text x={cx} y={cy + 14} textAnchor="middle" fill={inkCol()} fontFamily={FONTS.display} fontSize={fitRecipeText(48, title, 580)} fontWeight="700">
            {title}
          </text>
        </SoftCard>
      );
  }
}
