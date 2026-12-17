import * as stylex from '@stylexjs/stylex';

export const colors = stylex.defineVars({
  bg: '#0e0c09',
  ink: '#f3ead9',
  inkDim: '#d2c5ae',
  muted: '#a2947e',
  gold: '#d4ae5f',
  gold2: '#f0d08a',
  goldDim: 'rgba(212, 174, 95, 0.36)',
  line: 'rgba(212, 174, 95, 0.25)',
  panel: 'rgba(17, 14, 11, 0.78)',
  panel2: 'rgba(26, 21, 15, 0.9)',
});

export const fonts = stylex.defineVars({
  display: "'Cinzel', 'Palatino Linotype', 'Book Antiqua', Palatino, serif",
  body: "'Spectral', Georgia, 'Times New Roman', serif",
});

export const radius = stylex.defineVars({
  panel: '14px',
});

export const shadows = stylex.defineVars({
  panel: '0 18px 50px rgba(0, 0, 0, 0.45)',
});
