import React from 'react';

export function Story({ p, reverse, theme }) {
  return (
    <g>
      <path d="M20 160 H700" stroke={theme.muted} strokeWidth="4" strokeDasharray="16 14" />
      <path d="M20 175 H700" stroke={theme.line} strokeWidth="2" />
      {[40, 680].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={160} r={7} fill={theme.gold} />
          <text x={x} y={213} fill={theme.ink} textAnchor="middle" fontSize={28}>
            {i ? 'B' : 'A'}
          </text>
        </g>
      ))}
      <g transform={`translate(${reverse ? 572 - 530 * p : 42 + 530 * p} 83)`}>
        <path
          d="M4 65 V38 Q4 31 16 29 L36 5 H85 L112 30 Q125 30 128 45 V65 Z"
          fill={theme.teal}
        />
        <path d="M42 13 H79 L99 30 H27 Z" fill={theme.navy} />
        <circle cx="31" cy="66" r="11" fill={theme.ink} />
        <circle cx="102" cy="66" r="11" fill={theme.ink} />
      </g>
    </g>
  );
}

export function StoryProp({ prop, p, theme }) {
  const x = 130 + 460 * p;
  const c = theme.teal;
  return (
    <g>
      <path d="M55 178 H665" stroke={theme.line} strokeWidth="3" />
      <g transform={`translate(${x} 110)`}>
        {prop === 'person' ? (
          <g stroke={c} fill="none" strokeWidth="6" strokeLinecap="round">
            <circle cy="-42" r="12" />
            <path d="M0 -29 V13 M-22 -9 L0 -17 L23 -2 M-21 43 L0 13 L23 43" />
          </g>
        ) : prop === 'coin' ? (
          <g>
            <circle r="46" stroke={theme.gold} strokeWidth="5" fill="none" />
            <text fill={theme.gold} fontSize="48" y="16" textAnchor="middle">
              $
            </text>
          </g>
        ) : prop === 'clock' ? (
          <g stroke={c} strokeWidth="5" fill="none" strokeLinecap="round">
            <circle r="48" />
            <path d="M0 -29 V0 L25 15" transform={`rotate(${p * 180})`} />
          </g>
        ) : (
          <g stroke={c} strokeWidth="4" fill="none">
            <rect x="-39" y="-39" width="78" height="78" rx="10" />
            <path d="M-39 -18 H39 M0 -39 V39" />
          </g>
        )}
      </g>
    </g>
  );
}
