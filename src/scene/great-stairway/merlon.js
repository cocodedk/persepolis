import { boxGeo, mergeGeos } from './primitives.js';

/**
 * Four-stepped Achaemenid crenellation with an actual recessed rectangular
 * niche on its outward (+Z) face. Local origin: centre of the base.
 */
export function makeMerlonGeometry(thickness = 0.55, recessDepth = 0.12) {
  const T = thickness;
  const rd = Math.min(recessDepth, T * 0.45);
  const parts = [];
  const push = (w, h, d, x, y, z) => {
    const g = boxGeo(w, h, d);
    g.translate(x, y, z);
    parts.push(g);
  };
  // Tier 1 — base plinth.
  push(1.60, 0.38, T, 0, 0.19, 0);
  // Tier 2 — main body, split into recessed core and outer niche frame.
  const y0 = 0.38;
  const h2 = 0.45;
  const w2 = 1.28;
  const nw = 0.60;
  const nh = 0.26;
  const margin = (h2 - nh) / 2;
  const pier = (w2 - nw) / 2;
  push(w2, h2, T - rd, 0, y0 + h2 / 2, -rd / 2);
  const zFrame = T / 2 - rd / 2;
  push(pier, h2, rd, -(nw / 2 + pier / 2), y0 + h2 / 2, zFrame);
  push(pier, h2, rd, nw / 2 + pier / 2, y0 + h2 / 2, zFrame);
  push(nw, margin, rd, 0, y0 + margin / 2, zFrame);
  push(nw, margin, rd, 0, y0 + h2 - margin / 2, zFrame);
  // Tier 3.
  const y3 = y0 + h2;
  push(0.92, 0.38, T, 0, y3 + 0.19, 0);
  // Tier 4 — crown.
  const y4 = y3 + 0.38;
  push(0.52, 0.34, T, 0, y4 + 0.17, 0);
  return {
    geometry: mergeGeos(parts),
    heightAboveBase: y4 + 0.34,
    baseWidth: 1.60,
  };
}
