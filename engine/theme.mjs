// Light theme is the default (Appendix A section 4). Semantic tokens share the same keys across light and dark
// (teal=solution accent, gold=focus accent, rose=error) so existing lessons keep working.
export const TOKENS = {
  light: {
    name: 'light',
    navy: '#FAF7F2',      // --bg-canvas  warm cream paper, never #FFFFFF
    bg: '#FAF7F2',        // alias of navy (canvas) for halos and knock-out fills
    navyDeep: '#F4F0E8',  // vignette edge
    glow: '#FDFBF6',      // vignette centre
    dot: '#E2DFD7',       // --bg-grid-dot
    ink: '#1A1A1A',       // --ink-primary, never #000000
    teal: '#2E50E9',      // --accent-secondary cobalt: verified answers, secondary curves
    gold: '#E75E2E',      // --accent-primary terracotta: active focus, deltas, underlines
    goldText: '#C44318',  // --accent-primary-text for text under 24px
    rose: '#D63D2E',      // --accent-error crimson: strikes, impossibilities
    green: '#2D7A4D',     // --accent-valid
    line: '#D8D3C8',      // card edge / rules
    muted: '#7A7873',     // --ink-muted
    surface: '#F3F0E8',   // --bg-card
    surface2: '#EAE6DC',
    shadowInk: '#B9B1A0',
    tealSoft: '#7F96F2', tealFill: '#DDE3FB', tealFillDark: '#CBD4F8',
    goldFill: '#FADFD2', goldFillDark: '#F4C9B5', roseFill: '#F8D9D4',
    tint: 'rgba(231,94,46,0.14)',
    cardShadow: '#D8D3C8',
    isLight: true,
  },
  dark: {
    name: 'dark',
    bg: '#0c1223', navy: '#0c1223', navyDeep: '#080d1a', glow: '#162242', dot: '#273756', ink: '#f6f8ff',
    teal: '#54e3cb', gold: '#ffd166', goldText: '#ffd166', rose: '#ff6b8b', green: '#54e3cb',
    line: '#273756', muted: '#8da2c9', surface: '#10182b', surface2: '#121b33', shadowInk: '#050812',
    tealSoft: '#9ef7e8', tealFill: '#1e4d47', tealFillDark: '#173a36', goldFill: '#3a2f15', goldFillDark: '#2c2410', roseFill: '#3a1c26',
    tint: 'rgba(255,209,102,0.14)', cardShadow: '#050812', isLight: false,
  },
};

// mutable singleton read by every component; Board calls applyTheme(name) before rendering children
export const theme = {...TOKENS.light};
export function applyTheme(name = 'light') {
  const t = TOKENS[name];
  if (!t) throw Error(`Unknown theme: ${name}`);
  Object.assign(theme, t);
  return theme;
}

// phone legibility floors (1080p base) and layout zones
export const FLOORS = {
  minText: 26,
  minLabel: 36,
  minEquation: 64,
  minGraphStroke: 3,
  minStroke: 3,
  safeSide: 0.08,
  safeTop: 0.08,
  safeBottom: 0.18,
  maxGroups: 6,
  minWhitespace: 0.45,
};

export const FONTS = {display: "'Newsreader', Georgia, serif", sans: "'Inter', Arial, sans-serif", mono: "'IBM Plex Mono', monospace"};
export const FONT_FILES = [
  ['Newsreader', 400, 'normal', 'newsreader-latin-400-normal'], ['Newsreader', 400, 'italic', 'newsreader-latin-400-italic'],
  ['Newsreader', 600, 'normal', 'newsreader-latin-600-normal'], ['Newsreader', 700, 'normal', 'newsreader-latin-700-normal'],
  ['Newsreader', 700, 'italic', 'newsreader-latin-700-italic'],
  ['Inter', 500, 'normal', 'inter-latin-500-normal'], ['Inter', 600, 'normal', 'inter-latin-600-normal'], ['Inter', 700, 'normal', 'inter-latin-700-normal'],
  ['IBM Plex Mono', 500, 'normal', 'ibm-plex-mono-latin-500-normal'],
];
