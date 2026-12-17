import { addBox } from './architecture.js';

/** A niche reads as a dark recess this deep, with a stone lintel above it (metres). */
const NICHE_DEPTH = 0.12;
const LINTEL_H = 0.3;
const LINTEL_OVER = 0.3;

/**
 * Blind niche on a wall face: `along` is the wall's axis ('x' or 'z'), and
 * (x, z) a point on the face it is set into; `y` is the sill height.
 */
export function addNiche(parent, mats, { x, y, z, along, width, height }) {
  const [w, d] = along === 'x' ? [width, NICHE_DEPTH] : [NICHE_DEPTH, width];
  addBox(parent, w, height, d, mats.dark, x, y + height / 2, z, 2, { castShadow: false });
  const [lw, ld] = along === 'x' ? [width + LINTEL_OVER, NICHE_DEPTH * 2] : [NICHE_DEPTH * 2, width + LINTEL_OVER];
  addBox(parent, lw, LINTEL_H, ld, mats.stoneTrim, x, y + height + LINTEL_H / 2, z, 2);
}
