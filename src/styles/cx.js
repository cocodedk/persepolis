import * as stylex from '@stylexjs/stylex';

/** Merge StyleX style objects into a plain className string for DOM use. */
export const cx = (...styles) => stylex.props(...styles).className ?? '';
