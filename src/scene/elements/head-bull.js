import * as THREE from 'three';
import { ball, bone, cone, forelegs } from './capital-helpers.js';

/** Facets of the far-view bull's head and legs; the near view takes the helpers' size-based default. */
const FAR_SEG = 4;
const ROSETTE_SEG = 10;

/**
 * Ox protome (Apadana type): skull, muzzle with nostrils, heavy-browed eyes,
 * forelock, crescent horns, ears and kneeling forelegs. `low` keeps the head
 * masses, horns, ears and legs with fewer facets and drops the small details.
 */
export function bull(add, s, low = false) {
  const seg = low ? FAR_SEG : undefined;
  add(ball(0.38, 1.1, 0.95, 1.0, seg), s * 2.1, 1.48, 0, 0, 0, -s * 0.6);
  add(ball(0.46, 0.95, 1.0, 1.12, seg), s * 2.28, 1.66, 0, 0, 0, -s * 0.15);
  add(ball(0.33, 0.85, 0.75, 1.1, seg), s * 2.58, 1.38, 0);
  add(ball(0.3, 0.75, 0.75, 1.2, seg), s * 2.74, 1.12, 0);
  for (const z of [-1, 1]) {
    // crescent horn: spreads outward from the poll, then curves up and forward
    add(bone([s * 2.12, 1.92, z * 0.26], [s * 2.2, 2.06, z * 0.6], 0.11, 0.075, seg), 0, 0, 0);
    add(bone([s * 2.2, 2.06, z * 0.6], [s * 2.42, 2.18, z * 0.62], 0.075, 0.02, seg), 0, 0, 0);
    add(cone(0.14, 0.32, seg), s * 2.08, 1.84, z * 0.5, z * Math.PI / 2, 0, 0);
    if (low) continue;
    add(ball(0.07, 1, 1, 1, seg), s * 2.92, 1.12, z * 0.13);
    add(ball(0.1, 1.3, 0.75, 0.55, seg), s * 2.42, 1.74, z * 0.46);
    add(bone([s * 2.3, 1.86, z * 0.44], [s * 2.52, 1.84, z * 0.42], 0.05, 0.04, seg), 0, 0, 0);
    // shoulder rosette (open cone)
    add(new THREE.ConeGeometry(0.16, 0.07, ROSETTE_SEG, 1, true), s * 1.64, 1.2, z * 0.5, z * Math.PI / 2, 0, 0);
  }
  if (!low) for (let i = 0; i < 5; i++) add(ball(0.06, 1, 1, 1), s * 2.46, 2.0, (i - 2) * 0.1);
  forelegs(add, s, 'hoof', seg);
}
