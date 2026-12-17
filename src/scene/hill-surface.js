import { clamp } from '../lib/math.js';
import { hillHeight, HILL_GRID } from './terrain.js';

const { x0, x1, depth, cols, rows, crowd } = HILL_GRID;
const gridX = (ix) => x0 + (x1 - x0) * (ix / cols) ** crowd;
const gridZ = (iz) => -depth / 2 + (depth * iz) / rows;

/**
 * Height of the rendered hill mesh at (x, z): hillHeight sampled at the grid's corners and
 * interpolated across the same two triangles per cell that PlaneGeometry draws.
 */
export function hillSurfaceHeight(x, z) {
  const ix = clamp(Math.floor(cols * ((x - x0) / (x1 - x0)) ** (1 / crowd)), 0, cols - 1);
  const iz = clamp(Math.floor(((z + depth / 2) / depth) * rows), 0, rows - 1);
  const [ax, bx, az, bz] = [gridX(ix), gridX(ix + 1), gridZ(iz), gridZ(iz + 1)];
  const s = (x - ax) / (bx - ax);
  const t = (z - az) / (bz - az);
  const h00 = hillHeight(ax, az);
  const h01 = hillHeight(ax, bz);
  const h10 = hillHeight(bx, az);
  if (s + t <= 1) return h00 + s * (h10 - h00) + t * (h01 - h00);
  const h11 = hillHeight(bx, bz);
  return h11 + (1 - s) * (h01 - h11) + (1 - t) * (h10 - h11);
}
