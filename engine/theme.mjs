// DNYX-inspired clean pale + dark luminous palette (Round 7 / D4, docs/PALETTE.md).
// Default, not a cage: scenes may override theme, background, or accent freely.
// Semantic token keys (navy/bg, ink, teal, gold, rose, green) stay consistent for all components.

export const ACCENT_PRESETS = {
  orangeBlue:   { gold: '#FF7038', goldText: '#B83E12', teal: '#427BFF', mint: '#65D79D', glowAccent: '#FF7038', tealFill: '#E2ECFF', tealFillDark: '#CADBFF', goldFill: '#FFE4D8', goldFillDark: '#FFCBB5', tint: 'rgba(255,112,56,0.14)' },
  electricMint: { gold: '#427BFF', goldText: '#2558C9', teal: '#1E8E5A', mint: '#65D79D', glowAccent: '#65D79D', tealFill: '#DCF7E9', tealFillDark: '#B8EDD1', goldFill: '#E2ECFF', goldFillDark: '#C4D7FF', tint: 'rgba(66,123,255,0.14)' },
  emberGold:    { gold: '#FF7038', goldText: '#C94715', teal: '#D97706', mint: '#FCD34D', glowAccent: '#FFB020', tealFill: '#FEF3C7', tealFillDark: '#FDE68A', goldFill: '#FFE4D8', goldFillDark: '#FFCBB5', tint: 'rgba(245,158,11,0.15)' },
  violetCyan:   { gold: '#7C5CFF', goldText: '#5B3FD6', teal: '#06B6D4', mint: '#22D3EE', glowAccent: '#22D3EE', tealFill: '#CFFAFE', tealFillDark: '#A5F3FC', goldFill: '#EAE4FF', goldFillDark: '#D6CCFF', tint: 'rgba(124,92,255,0.14)' },
  emeraldSlate: { gold: '#10B981', goldText: '#047857', teal: '#3B82F6', mint: '#34D399', glowAccent: '#34D399', tealFill: '#DBEAFE', tealFillDark: '#BFDBFE', goldFill: '#D1FAE5', goldFillDark: '#A7F3D0', tint: 'rgba(16,185,129,0.14)' },
  crimsonInk:   { gold: '#F43F5E', goldText: '#BE123C', teal: '#427BFF', mint: '#FB7185', glowAccent: '#FB7185', tealFill: '#E2ECFF', tealFillDark: '#CADBFF', goldFill: '#FFE4E6', goldFillDark: '#FECDD3', tint: 'rgba(244,63,94,0.14)' },
};

export const TOKENS = {
  light: {
    name: 'light',
    navy: '#F4F5F7',      // clean pale canvas (NOT warm milky cream)
    bg: '#F4F5F7',
    navyDeep: '#E8EAEE',  // cool outer edge
    glow: '#FAFAFA',      // report white center lift
    dot: '#D5D8DF',       // dot/grid field
    ink: '#151517',       // report near-black
    teal: '#427BFF',      // report Figma clear blue
    gold: '#FF7038',      // report Base44 orange
    goldText: '#B83E12',  // high-contrast small text orange
    mint: '#65D79D',      // report mint highlight
    glowAccent: '#FF7038',
    rose: '#E5484D',      // crisp coral-red error
    green: '#167449',     // accessible green on pale base
    line: '#DCDEE4',      // hairlines / rules
    muted: '#5C606A',     // secondary ink
    surface: '#FFFFFF',   // crisp physical UI card
    surface2: '#ECEEF2',  // recessed pane
    shadowInk: '#B8BDC8',
    tealSoft: '#7FA2FF', tealFill: '#E2ECFF', tealFillDark: '#CADBFF',
    goldFill: '#FFE4D8', goldFillDark: '#FFCBB5', roseFill: '#FDE2E3',
    tint: 'rgba(255,112,56,0.14)',
    cardShadow: 'rgba(21,21,23,0.10)',
    darkStage: '#111114',
    isLight: true,
  },
  dark: {
    name: 'dark',
    bg: '#111114',        // report Recipe 41 luminous studio black
    navy: '#111114',
    navyDeep: '#09090B',
    glow: '#1E2028',
    dot: '#2A2D38',
    ink: '#FAFAFA',       // report white
    teal: '#427BFF',
    gold: '#FF7038',
    goldText: '#FF8A5B',
    mint: '#65D79D',
    glowAccent: '#65D79D',
    rose: '#FF6B70',
    green: '#65D79D',
    line: '#2F323D',
    muted: '#9BA1AE',
    surface: '#1A1B20',
    surface2: '#22242C',
    shadowInk: '#050507',
    tealSoft: '#7FA2FF', tealFill: '#1B2A4A', tealFillDark: '#16223D',
    goldFill: '#3B2217', goldFillDark: '#2E1A11', roseFill: '#3B1A1D',
    tint: 'rgba(255,112,56,0.18)',
    cardShadow: 'rgba(0,0,0,0.45)',
    darkStage: '#111114',
    isLight: false,
  },
};

// Mutable singleton read by every component; Board calls applyTheme(name, accent) before rendering children
export const theme = { ...TOKENS.light };

export function applyTheme(name = 'light', accentPreset = null) {
  const t = TOKENS[name];
  if (!t) throw Error(`Unknown theme: ${name}`);
  const merged = { ...t };
  if (accentPreset && ACCENT_PRESETS[accentPreset]) {
    const a = ACCENT_PRESETS[accentPreset];
    Object.assign(merged, a);
    if (name === 'dark') {
      merged.tealFill = t.tealFill;
      merged.tealFillDark = t.tealFillDark;
      merged.goldFill = t.goldFill;
      merged.goldFillDark = t.goldFillDark;
    }
  }
  Object.assign(theme, merged);
  return theme;
}

// Phone legibility floors (1080p base) and layout safe zones for working text.
// Round 7 (D2): maxGroups and minWhitespace are no longer hard caps (see docs/LIMITS_AUDIT.md).
export const FLOORS = {
  minText: 26,
  minLabel: 36,
  minEquation: 64,
  minGraphStroke: 3,
  minStroke: 3,
  safeSide: 0.08,
  safeTop: 0.08,
  safeBottom: 0.18,
};

export const FONTS = {
  display: "'Newsreader', Georgia, serif",
  sans: "'Inter', Arial, sans-serif",
  mono: "'IBM Plex Mono', monospace",
};

export const FONT_FILES = [
  ['Newsreader', 400, 'normal', 'newsreader-latin-400-normal'], ['Newsreader', 400, 'italic', 'newsreader-latin-400-italic'],
  ['Newsreader', 600, 'normal', 'newsreader-latin-600-normal'], ['Newsreader', 700, 'normal', 'newsreader-latin-700-normal'],
  ['Newsreader', 700, 'italic', 'newsreader-latin-700-italic'],
  ['Inter', 500, 'normal', 'inter-latin-500-normal'], ['Inter', 600, 'normal', 'inter-latin-600-normal'], ['Inter', 700, 'normal', 'inter-latin-700-normal'],
  ['IBM Plex Mono', 500, 'normal', 'ibm-plex-mono-latin-500-normal'],
];
