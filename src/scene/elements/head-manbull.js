import * as THREE from 'three';
import { ball, box, bone, cone, cyl, forelegs, plate } from './capital-helpers.js';

/** Facets of the crown's two rings: round the tube, and round the crown. */
const CROWN_RING = { tube: 8, round: 24 };

/** Square beard hanging from the chin: outline in the x-y plane (outer side +x). */
const BEARD = [[2.36, 1.56], [2.64, 1.56], [2.6, 1.19], [2.4, 1.19]];

/**
 * Human-headed bull (Hundred Columns, Tripylon): face with nose and brow, square
 * beard in rows of curls, bull ears and short horns, a banded crown kept under
 * the roof line, and kneeling forelegs.
 */
export function manbull(add, s) {
  const mx = (pts) => pts.map(([x, y]) => [s * x, y]);
  add(ball(0.44, 0.95, 1.05, 0.95), s * 1.98, 1.22, 0);
  add(ball(0.32, 0.85, 0.9, 0.85), s * 2.12, 1.78, 0);
  add(ball(0.28, 0.88, 1.05, 0.9), s * 2.42, 1.74, 0);
  add(ball(0.22, 0.7, 0.25, 1.25), s * 2.32, 1.92, 0);
  add(bone([s * 2.62, 1.82, 0], [s * 2.74, 1.68, 0], 0.06, 0.04), 0, 0, 0);
  add(box(0.06, 0.04, 0.34), s * 2.62, 1.86, 0);
  add(plate(mx(BEARD), 0.36, 0), 0, 0, 0);
  for (let row = 0; row < 3; row++) {
    for (const z of [-0.12, -0.04, 0.04, 0.12]) {
      add(ball(0.04, 1, 1, 1), s * (2.62 - row * 0.01), 1.5 - row * 0.12, z);
    }
  }
  for (const z of [-1, 1]) {
    add(ball(0.085, 0.75, 0.9, 0.75), s * 2.18, 1.78, z * 0.25);
    add(ball(0.075, 1, 0.8, 0.65), s * 2.58, 1.8, z * 0.24);
    add(cone(0.06, 0.2), s * 2.3, 1.95, z * 0.3, z * Math.PI / 3, 0, 0);
    add(bone([s * 2.36, 1.9, z * 0.2], [s * 2.48, 2.0, z * 0.32], 0.05, 0.03), 0, 0, 0);
    add(bone([s * 2.48, 2.0, z * 0.32], [s * 2.6, 2.08, z * 0.26], 0.03, 0.01), 0, 0, 0);
  }
  // fluted crown with a rim at each end, its top under the roof line
  add(cyl(0.2, 0.22, 0.3), s * 2.4, 1.98, 0);
  add(new THREE.TorusGeometry(0.21, 0.04, CROWN_RING.tube, CROWN_RING.round), s * 2.4, 1.84, 0, Math.PI / 2, 0, 0);
  add(new THREE.TorusGeometry(0.2, 0.04, CROWN_RING.tube, CROWN_RING.round), s * 2.4, 2.12, 0, Math.PI / 2, 0, 0);
  forelegs(add, s, 'hoof');
}
