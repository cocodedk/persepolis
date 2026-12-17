import * as stylex from '@stylexjs/stylex';
import { colors, fonts } from './tokens.stylex.js';

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
});

export const base = stylex.create({
  scene: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    display: 'block',
    outlineStyle: 'none',
    backgroundColor: '#14110d',
    cursor: 'grab',
    touchAction: 'none',
    ':active': { cursor: 'grabbing' },
  },
  vignette: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    pointerEvents: 'none',
    zIndex: 1,
    backgroundImage:
      'radial-gradient(ellipse at 50% 46%, transparent 50%, rgba(8, 6, 4, 0.42) 100%), linear-gradient(to bottom, rgba(9, 7, 5, 0.5), transparent 20%, transparent 80%, rgba(9, 7, 5, 0.58))',
  },
  loading: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 40,
    display: 'grid',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'radial-gradient(ellipse at 50% 42%, #1a140e, #0b0907 74%)',
    color: colors.gold2,
    transitionProperty: 'opacity, visibility',
    transitionDuration: '0.9s',
    transitionTimingFunction: 'ease',
  },
  loadingDone: {
    opacity: 0,
    visibility: 'hidden',
    pointerEvents: 'none',
  },
  loadingInner: {
    textAlign: 'center',
  },
  loadingRing: {
    width: '42px',
    height: '42px',
    display: 'inline-block',
    borderRadius: '50%',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'rgba(212, 174, 95, 0.25)',
    borderTopColor: colors.gold,
    animationName: spin,
    animationDuration: '1.2s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  loadingText: {
    marginTop: '18px',
    marginRight: 0,
    marginBottom: 0,
    marginLeft: 0,
    fontFamily: fonts.display,
    fontSize: '0.68rem',
    letterSpacing: '0.32em',
    textTransform: 'uppercase',
    color: colors.gold,
  },
});
