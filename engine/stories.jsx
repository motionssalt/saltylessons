import React from 'react';
import { clamp, easeInOutCubic, easeOutCubic, solveSpring } from './motion.mjs';
import { FONTS } from './theme.mjs';

export function StoryCar({ p, reverse, theme, a = {} }) {
  const ep = easeInOutCubic(p);
  const facing = a.facing ?? (reverse && !a.rewind ? 'west' : 'east');
  const rewind = Boolean(a.rewind);

  const startX = reverse ? 548 : 72;
  const endX = reverse ? 72 : 548;
  const carX = startX + (endX - startX) * ep;

  const dir = facing === 'west' ? -1 : 1;
  const travel = endX - startX;
  const wheelAngle = (travel * ep) * 2.4;

  const speedEnv = Math.sin(Math.PI * p);
  const bounce = Math.sin(p * Math.PI * 12) * 1.8 * speedEnv;
  const pitch = (p < 0.18 ? -1.8 * (1 - p / 0.18) : p > 0.82 ? 2.1 * ((p - 0.82) / 0.18) : 0) * dir;

  const markers = a.labels ?? ['0', 'B'];
  const headColor = rewind ? theme.rose : theme.gold;

  return (
    <g>
      {/* Distant horizon & subtle parallax posts (strokes >= 3.5) */}
      <line x1="16" y1="146" x2="704" y2="146" stroke={theme.line} strokeWidth="3.5" opacity="0.65" />
      {[120, 270, 420, 570].map((px, idx) => (
        <g key={px} transform={`translate(${px - (ep * travel) * 0.04} 120)`} opacity="0.5">
          <line x1="0" y1="0" x2="0" y2="26" stroke={theme.line} strokeWidth="3.5" />
          <circle cx="0" cy="-2" r="4" fill={idx % 2 ? theme.teal : theme.muted} />
        </g>
      ))}

      {/* Road surface */}
      <rect x="16" y="148" width="688" height="36" rx="8" fill={theme.surface2} stroke={theme.line} strokeWidth="3.5" />
      <path d="M30 166 H690" stroke={theme.muted} strokeWidth="3.5" strokeDasharray="18 16" opacity="0.6" />

      {/* Mileposts */}
      {[
        { x: 96, txt: markers[0] ?? 'A' },
        { x: 360, txt: a.midLabel ?? '' },
        { x: 624, txt: markers[1] ?? 'B' },
      ]
        .filter((m) => m.txt !== '')
        .map((m, i) => (
          <g key={i}>
            <circle cx={m.x} cy={166} r={7} fill={theme.gold} />
            <text x={m.x} y={214} fill={theme.ink} textAnchor="middle" fontFamily={FONTS.display} fontSize="34" fontWeight="700">
              {m.txt}
            </text>
          </g>
        ))}

      {/* Moving car */}
      <g transform={`translate(${carX} ${124 + bounce}) rotate(${pitch})`}>
        <ellipse cx="0" cy="34" rx="64" ry="7" fill={theme.shadowInk} opacity="0.55" />

        {rewind && speedEnv > 0.15 && (
          <text x="0" y="-50" fill={theme.rose} fontFamily={FONTS.sans} fontSize="30" fontWeight="700" textAnchor="middle" opacity={speedEnv}>
            REWIND
          </text>
        )}

        <g transform={`scale(${dir} 1)`}>
          {speedEnv > 0.1 && (
            <g opacity={speedEnv * 0.7} stroke={rewind ? theme.rose : theme.teal} strokeWidth="3.5" strokeLinecap="round">
              <line x1="-74" y1="-2" x2={-96 - 16 * speedEnv} y2="-2" />
              <line x1="-68" y1="10" x2={-104 - 22 * speedEnv} y2="10" />
              <circle cx={-88 - (p * 40) % 24} cy="22" r={4 * (1 - ((p * 3) % 1))} fill={theme.muted} stroke="none" opacity="0.5" />
            </g>
          )}

          <polygon points="62,6 138,-14 138,26 62,16" fill={headColor} opacity={0.14 + 0.08 * speedEnv} />

          <path
            d="M-64 22 V-2 Q-64 -10 -50 -12 L-28 -36 H22 L48 -11 Q62 -10 64 5 V22 Z"
            fill={theme.teal}
            stroke={theme.tealSoft}
            strokeWidth="3.5"
          />
          <path d="M-23 -30 H18 L38 -11 H-40 Z" fill={theme.navyDeep} />
          <line x1="-2" y1="-30" x2="-2" y2="-11" stroke={theme.teal} strokeWidth="3.5" />

          <rect x="58" y="4" width="7" height="9" rx="3" fill={headColor} />
          <rect x="-65" y="4" width="6" height="9" rx="2" fill={theme.rose} />

          {[-36, 36].map((wx) => (
            <g key={wx} transform={`translate(${wx} 23) rotate(${wheelAngle})`}>
              <circle r="14" fill={theme.surface} stroke={theme.ink} strokeWidth="4" />
              <circle r="6" fill={theme.gold} />
              <line x1="-11" y1="0" x2="11" y2="0" stroke={theme.muted} strokeWidth="3.5" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke={theme.muted} strokeWidth="3.5" />
            </g>
          ))}
        </g>
      </g>

      {a.label && (
        <text x="360" y="42" fill={theme.ink} fontFamily={FONTS.display} fontSize="36" fontWeight="700" textAnchor="middle">
          {a.label}
        </text>
      )}
    </g>
  );
}

export function StoryPerson({ p, reverse, theme, a = {} }) {
  const reaction = a.reaction ?? 'walk';
  const ep = easeInOutCubic(p);
  const startX = reaction === 'walk' ? (reverse ? 550 : 170) : 360;
  const endX = reaction === 'walk' ? (reverse ? 170 : 550) : 360;
  const px = startX + (endX - startX) * ep;
  const dir = reverse ? -1 : 1;

  const stride = reaction === 'walk' ? Math.sin(p * Math.PI * 8) : 0;
  const bob = reaction === 'walk' ? Math.abs(stride) * -4 : reaction === 'aha' ? Math.sin(Math.min(1, p * 2.5) * Math.PI) * -10 : 0;
  const lean = reaction === 'oops' ? -10 * Math.sin(Math.min(1, p * 2) * Math.PI) : reaction === 'think' ? 5 : 0;

  const leftArmAngle =
    reaction === 'aha' ? -135 * easeOutCubic(clamp(p * 2)) : reaction === 'think' ? -115 : stride * 28;
  const rightArmAngle =
    reaction === 'aha' ? 135 * easeOutCubic(clamp(p * 2)) : reaction === 'oops' ? 65 : -stride * 28;

  const accent = reaction === 'oops' ? theme.rose : reaction === 'aha' ? theme.gold : theme.teal;

  return (
    <g>
      <line x1={reaction === 'walk' ? 190 : 242} y1="172" x2={reaction === 'walk' ? 530 : 478} y2="170" stroke={theme.line} strokeWidth="4.5" strokeLinecap="round" />

      <g transform={`translate(${px} ${116 + bob}) scale(0.84)`}>
        <ellipse cx="0" cy={66 - bob} rx="28" ry="6" fill={theme.shadowInk} opacity="0.55" />

        <g transform={`scale(${dir} 1) rotate(${lean})`}>
          <line x1="-6" y1="18" x2={-6 - stride * 18} y2="62" stroke={theme.muted} strokeWidth="7" strokeLinecap="round" />
          <line x1="6" y1="18" x2={6 + stride * 18} y2="62" stroke={theme.ink} strokeWidth="7" strokeLinecap="round" />

          <rect x="-14" y="-22" width="28" height="44" rx="12" fill={accent} />

          <g transform={`translate(-14 -14) rotate(${leftArmAngle})`}>
            <line x1="0" y1="0" x2="-12" y2="28" stroke={theme.ink} strokeWidth="6" strokeLinecap="round" />
          </g>
          <g transform={`translate(14 -14) rotate(${rightArmAngle})`}>
            <line x1="0" y1="0" x2="12" y2="28" stroke={theme.ink} strokeWidth="6" strokeLinecap="round" />
          </g>

          <circle cx="0" cy="-42" r="18" fill={theme.ink} />
          <circle cx="6" cy="-44" r="2.8" fill={theme.navy} />
          <circle cx="-4" cy="-44" r="2.8" fill={theme.navy} />
          {reaction === 'aha' ? (
            <path d="M-5 -36 Q1 -30 7 -36" stroke={theme.navy} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          ) : reaction === 'oops' ? (
            <circle cx="1" cy="-35" r="3.5" fill={theme.navy} />
          ) : (
            <line x1="-4" y1="-36" x2="6" y2="-36" stroke={theme.navy} strokeWidth="3.5" strokeLinecap="round" />
          )}
        </g>

        {reaction === 'think' && (
          <g transform={`translate(52 ${-68 + Math.sin(p * 6) * 4})`} opacity={clamp(p * 4)}>
            <circle cx="0" cy="0" r="24" fill={theme.surface} stroke={theme.gold} strokeWidth="3.5" />
            <text x="0" y="11" fill={theme.gold} fontSize="34" fontWeight="700" textAnchor="middle">
              ?
            </text>
          </g>
        )}
        {reaction === 'aha' && (
          <g transform="translate(0 -82)" opacity={clamp(p * 4)}>
            {[-45, 0, 45].map((ang, k) => (
              <line
                key={k}
                x1="0"
                y1="0"
                x2={Math.sin((ang * Math.PI) / 180) * 28}
                y2={-Math.cos((ang * Math.PI) / 180) * 28}
                stroke={theme.gold}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            ))}
            <circle cx="0" cy="6" r="14" fill={theme.gold} opacity="0.25" />
          </g>
        )}
        {reaction === 'oops' && (
          <g transform={`translate(52 ${-66 + Math.sin(p * 12) * 2})`} opacity={clamp(p * 5)}>
            <circle cx="0" cy="0" r="24" fill={theme.navy} stroke={theme.rose} strokeWidth="3.5" />
            <text x="0" y="11" fill={theme.rose} fontSize="34" fontWeight="700" textAnchor="middle">
              !
            </text>
          </g>
        )}
      </g>

      {a.label && (
        <text x="360" y="212" fill={accent} fontFamily={FONTS.display} fontSize="36" fontWeight="700" textAnchor="middle">
          {a.label}
        </text>
      )}
    </g>
  );
}

export function StoryMoney({ p, reverse, theme, a = {} }) {
  const ep = easeInOutCubic(p);
  const startX = reverse ? 475 : 240;
  const endX = reverse ? 240 : 475;
  const coinX = startX + (endX - startX) * ep;
  const coinY = 122 - Math.sin(Math.PI * ep) * 62;
  const spinX = Math.max(0.22, Math.abs(Math.cos(p * Math.PI * 5)));
  const landBurst = p > 0.85 ? easeOutCubic((p - 0.85) / 0.15) : 0;

  return (
    <g>
      <line x1="170" y1="184" x2="550" y2="184" stroke={theme.line} strokeWidth="4" strokeLinecap="round" />

      <g transform="translate(174 126)">
        <rect x="0" y="16" width="110" height="40" rx="8" fill={theme.tealFillDark} stroke={theme.teal} strokeWidth="3.5" />
        <rect x="4" y="4" width="110" height="40" rx="8" fill={theme.tealFill} stroke={theme.teal} strokeWidth="3.5" />
        <text x="59" y="34" fill={theme.teal} fontSize="32" fontWeight="700" textAnchor="middle">
          $$$
        </text>
      </g>

      <g transform="translate(445 156)">
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx="32" cy={-k * 10} rx="34" ry="11" fill={theme.goldFill} stroke={theme.gold} strokeWidth="3.5" />
        ))}
        {landBurst > 0 && (
          <ellipse
            cx="32"
            cy="-30"
            rx={34 + landBurst * 22}
            ry={11 + landBurst * 8}
            fill="none"
            stroke={theme.gold}
            strokeWidth="3.5"
            opacity={1 - landBurst}
          />
        )}
      </g>

      <g transform={`translate(${coinX} ${coinY}) scale(${spinX} 1)`}>
        <circle r="32" fill={theme.goldFillDark} stroke={theme.gold} strokeWidth="4.5" />
        <circle r="22" fill="none" stroke={theme.gold} strokeWidth="3.5" opacity="0.6" />
        <text x="0" y="12" fill={theme.gold} fontSize="36" fontWeight="700" textAnchor="middle">
          $
        </text>
      </g>

      <text x="360" y="40" fill={reverse ? theme.rose : theme.goldText} fontFamily={FONTS.display} fontSize="38" fontWeight="700" textAnchor="middle">
        {a.label ?? (reverse ? '- $' : '+ $')}
      </text>
    </g>
  );
}

export function StoryClock({ p, reverse, theme, a = {} }) {
  const ep = easeInOutCubic(p);
  const dir = reverse ? -1 : 1;
  const minDeg = dir * ep * 360;
  const hrDeg = dir * ep * 30;
  const tickPulse = 1 + 0.03 * Math.sin(p * Math.PI * 8);

  return (
    <g>
      <g transform={`translate(360 100) scale(${tickPulse})`}>
        <circle r="68" fill={theme.surface} stroke={theme.line} strokeWidth="4.5" />
        <circle r="58" fill="none" stroke={theme.line} strokeWidth="3.5" strokeDasharray="4 10" />

        {[
          { x: 0, y: -42, t: '12' },
          { x: 44, y: 10, t: '3' },
          { x: 0, y: 50, t: '6' },
          { x: -44, y: 10, t: '9' },
        ].map((m) => (
          <text key={m.t} x={m.x} y={m.y} fill={theme.muted} fontSize="28" fontWeight="700" textAnchor="middle">
            {m.t}
          </text>
        ))}

        <circle
          r="56"
          fill="none"
          stroke={reverse ? theme.rose : theme.teal}
          strokeWidth="5"
          opacity="0.32"
          strokeDasharray={`${ep * 352} 352`}
          transform="rotate(-90)"
        />

        <line x1="0" y1="6" x2="0" y2="-32" stroke={theme.gold} strokeWidth="6" strokeLinecap="round" transform={`rotate(${hrDeg})`} />
        <line x1="0" y1="8" x2="0" y2="-48" stroke={theme.ink} strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${minDeg})`} />
        <circle r="7" fill={reverse ? theme.rose : theme.teal} />
      </g>

      {a.label && (
        <text x="360" y="208" fill={reverse ? theme.rose : theme.teal} fontFamily={FONTS.display} fontSize="36" fontWeight="700" textAnchor="middle">
          {a.label}
        </text>
      )}
    </g>
  );
}

export function StoryScales({ p, theme, a = {} }) {
  const s = solveSpring(Math.round(p * 26), 30, 'pop');
  const tiltFrom = a.tiltFrom ?? -14;
  const tiltTo = a.tiltTo ?? 0;
  const tilt = tiltFrom + (tiltTo - tiltFrom) * s;
  const balanced = Math.abs(tilt) < 1.3 && p > 0.55;
  const beamColor = balanced ? theme.teal : theme.gold;

  return (
    <g>
      <rect x="295" y="182" width="130" height="18" rx="8" fill={theme.line} stroke={theme.muted} strokeWidth="3.5" />
      <rect x="353" y="54" width="14" height="130" rx="6" fill={theme.line} />
      <polygon points="360,34 342,62 378,62" fill={beamColor} />

      {balanced && (
        <circle cx="360" cy="48" r={22 + Math.sin(p * 12) * 3} fill="none" stroke={theme.teal} strokeWidth="3.5" opacity="0.55" />
      )}

      <g transform={`translate(360 54) rotate(${tilt})`}>
        <line x1="-140" y1="0" x2="140" y2="0" stroke={beamColor} strokeWidth="7" strokeLinecap="round" />
        <circle cx="-140" cy="0" r="7" fill={beamColor} />
        <circle cx="140" cy="0" r="7" fill={beamColor} />

        <g transform={`translate(-140 0) rotate(${-tilt})`}>
          <line x1="0" y1="0" x2="-44" y2="80" stroke={theme.muted} strokeWidth="3.5" />
          <line x1="0" y1="0" x2="44" y2="80" stroke={theme.muted} strokeWidth="3.5" />
          <path d="M-56 80 Q0 104 56 80 Z" fill={theme.line} stroke={beamColor} strokeWidth="3.5" />
          <text x="0" y="68" fill={theme.ink} fontFamily={FONTS.display} fontSize="34" fontWeight="700" textAnchor="middle">
            {a.leftLabel ?? 'LEFT'}
          </text>
        </g>

        <g transform={`translate(140 0) rotate(${-tilt})`}>
          <line x1="0" y1="0" x2="-44" y2="80" stroke={theme.muted} strokeWidth="3.5" />
          <line x1="0" y1="0" x2="44" y2="80" stroke={theme.muted} strokeWidth="3.5" />
          <path d="M-56 80 Q0 104 56 80 Z" fill={theme.line} stroke={beamColor} strokeWidth="3.5" />
          <text x="0" y="68" fill={theme.ink} fontFamily={FONTS.display} fontSize="34" fontWeight="700" textAnchor="middle">
            {a.rightLabel ?? 'RIGHT'}
          </text>
        </g>
      </g>
    </g>
  );
}

export function StoryNumberLine({ a, p, theme }) {
  const ticks = [-6, -4, -2, 0, 2, 4, 6];
  const x = (n) => 360 + 48 * n;
  const c = theme[a.color] ?? theme.teal;
  const jumps = a.jumps?.length ? a.jumps : [{ from: a.from ?? 0, to: a.to ?? 4, label: a.label }];
  const nJumps = jumps.length;

  return (
    <g>
      <line x1="45" y1="140" x2="360" y2="140" stroke={theme.rose} strokeWidth="4" opacity="0.65" />
      <line x1="360" y1="140" x2="675" y2="140" stroke={theme.teal} strokeWidth="4" opacity="0.88" />
      <path d="M652 124 L675 140 L652 156" fill="none" stroke={theme.teal} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M68 124 L45 140 L68 156" fill="none" stroke={theme.rose} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

      {ticks.map((n) => (
        <g key={n}>
          <path
            d={`M${x(n)} ${n === 0 ? 120 : 128} v${n === 0 ? 40 : 24}`}
            stroke={n === 0 ? theme.gold : theme.ink}
            strokeWidth={n === 0 ? 4.5 : 3.5}
          />
          <text
            x={x(n)}
            y="196"
            fill={n === 0 ? theme.goldText : n < 0 ? theme.muted : theme.ink}
            fontFamily={FONTS.display}
            fontSize={n === 0 ? 36 : 32}
            fontWeight={n === 0 ? '700' : '600'}
            textAnchor="middle"
          >
            {n < 0 ? `\u2212${Math.abs(n)}` : n}
          </text>
        </g>
      ))}

      {jumps.map((jmp, idx) => {
        const jp = clamp(p * nJumps - idx);
        if (jp <= 0) return null;
        const ej = easeInOutCubic(jp);
        const x1 = x(jmp.from);
        const x2 = x(jmp.to);
        const xm = (x1 + x2) / 2;
        const arcY = 46;
        const bx = (1 - ej) * (1 - ej) * x1 + 2 * (1 - ej) * ej * xm + ej * ej * x2;
        const by = (1 - ej) * (1 - ej) * 124 + 2 * (1 - ej) * ej * arcY + ej * ej * 124;
        const jmpColor = jmp.to < jmp.from ? theme.rose : c;

        return (
          <g key={idx}>
            <path
              d={`M${x1} 124 Q${xm} ${arcY} ${x2} 124`}
              fill="none"
              stroke={jmpColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - ej}
            />
            {jmp.label && ej > 0.25 && (
              <text x={xm} y="64" fill={jmpColor} fontFamily={FONTS.display} fontSize="34" fontWeight="700" textAnchor="middle" opacity={clamp((ej - 0.25) * 3)}>
                {jmp.label}
              </text>
            )}
            {jp < 1 ? (
              <circle cx={bx} cy={by} r="9" fill="#ffffff" stroke={jmpColor} strokeWidth="3.5" />
            ) : (
              <circle cx={x2} cy="140" r="9" fill={jmpColor} />
            )}
          </g>
        );
      })}
    </g>
  );
}

export function Story({ p, reverse, theme, a }) {
  return <StoryCar p={p} reverse={reverse} theme={theme} a={a} />;
}

export function StoryProp({ prop, p, theme, a = {} }) {
  switch (prop) {
    case 'car':
      return <StoryCar p={p} reverse={a.reverse} theme={theme} a={a} />;
    case 'person':
      return <StoryPerson p={p} reverse={a.reverse} theme={theme} a={a} />;
    case 'money':
    case 'coin':
      return <StoryMoney p={p} reverse={a.reverse} theme={theme} a={a} />;
    case 'clock':
      return <StoryClock p={p} reverse={a.reverse} theme={theme} a={a} />;
    case 'scales':
      return <StoryScales p={p} theme={theme} a={a} />;
    case 'numberLine':
      return <StoryNumberLine a={a} p={p} theme={theme} />;
    default:
      return (
        <g>
          <path d="M55 178 H665" stroke={theme.line} strokeWidth="4" />
          <g transform={`translate(${130 + 460 * easeInOutCubic(p)} 110)`} stroke={theme.teal} strokeWidth="4.5" fill="none">
            <rect x="-39" y="-39" width="78" height="78" rx="10" />
            <path d="M-39 -18 H39 M0 -39 V39" />
          </g>
        </g>
      );
  }
}
