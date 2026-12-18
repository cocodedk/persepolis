import * as THREE from 'three';
import { ball, box, bone, cone } from './capital-helpers.js';

/** Segments: tiny curls, ridges, crest cones and torus tubes; small features; the head masses. */
const SEG_SMALL = 6;
const SEG = 8;
const SEG_BIG = 12;
/** The human head block was modelled this much higher; it sits lower, on the chest. */
const HEAD_DROP = 0.25;
const CROWN = { y: 5.36, z: 1.55, r: 0.44 };
/** Relief horns: two tiers wrapping each side of the crown, rising to the front. */
const HORN = { r: 0.46, tube: 0.05, arc: Math.PI * 0.9, tiers: [5.08, 5.27], tilt: 0.12 };
const CREST = { count: 12, r: 0.42, y: 5.86 };
/** Rosette ring segments: enough that it reads round, not as a hex nut. */
const ROSETTE_SEG = 12;
const COLLAR = { y: 3.25, z: 1.31, r: 0.66, tube: 0.07, tilt: 0.29 };

function rosette(P, x, y, z, r) {
  P(new THREE.TorusGeometry(r, r * 0.28, SEG_SMALL, ROSETTE_SEG), x, y, z);
  P(ball(r * 0.46, 1, 1, 0.6, SEG_SMALL), x, y, z);
}

/** Collar hugging the base of the neck, below the beard, with a pendant rosette. */
function collar(P) {
  const c = COLLAR;
  P(new THREE.TorusGeometry(c.r, c.tube, SEG_SMALL, 24), 0, c.y, c.z, Math.PI / 2 + c.tilt);
  rosette(P, 0, 2.9, 1.93, 0.115);
}

/** Crowned, bearded human head of the winged lamassu. */
export function addHumanHead(add) {
  collar(add);
  const P = (geo, x, y, z, ...rest) => add(geo, x, y - HEAD_DROP, z, ...rest);
  P(ball(0.42, 0.95, 1.05, 0.85, SEG_BIG), 0, 4.68, 1.62);
  P(ball(0.34, 0.82, 0.75, 0.75, SEG_BIG), 0, 4.72, 1.86);
  P(bone([0, 4.73, 1.99], [0, 4.45, 2.15], 0.06, 0.11, SEG), 0, 0, 0);
  P(ball(0.14, 1.0, 0.55, 0.7, SEG), 0, 4.44, 2.16);
  for (const s of [-1, 1]) {
    P(ball(0.2, 0.9, 0.75, 0.65, SEG), s * 0.24, 4.53, 1.85);
    P(ball(0.13, 0.55, 1.0, 0.6, SEG), s * 0.46, 4.68, 1.62);
    // almond eye under the brow ridge
    P(ball(0.07, 1.6, 0.6, 0.5, SEG), s * 0.18, 4.73, 2.02);
    P(ball(0.12, 1.3, 0.32, 0.55, SEG), s * 0.18, 4.81, 2.02, 0, 0, s * 0.15);
    P(bone([s * 0.03, 4.42, 2.13], [s * 0.22, 4.35, 2.06], 0.055, 0.035, SEG), 0, 0, 0);
    P(ball(0.06, 0.8, 0.8, 0.8, SEG), s * 0.23, 4.34, 2.05);
    // temple curls and a lock falling on the shoulder, against head and neck
    for (let i = 0; i < 3; i++) {
      P(ball(0.085, 0.9, 0.9, 0.8, SEG), s * (0.43 - i * 0.02), 4.88 - i * 0.16, 1.52 + i * 0.08);
    }
    P(ball(0.14, 0.6, 1.3, 0.75, SEG), s * 0.3, 4.3, 1.5);
    // vertical ridges along the sides of the beard
    for (let k = 0; k < 3; k++) {
      const z = 1.74 + k * 0.1;
      P(bone([s * 0.31, 4.34, z], [s * 0.31, 3.62, z], 0.045, 0.04, SEG_SMALL), 0, 0, 0);
    }
  }
  // square beard: one block with rows of curls set half into its front
  P(box(0.62, 0.8, 0.4), 0, 3.97, 1.86);
  [4.27, 4.11, 3.95, 3.79, 3.63].forEach((y, r) => {
    const xs = r % 2 ? [-0.2, 0, 0.2] : [-0.24, -0.08, 0.08, 0.24];
    for (const x of xs) P(ball(0.075, 1, 1, 0.8, SEG_SMALL), x, y, 2.06);
  });
  // hair band curls at the back of the head
  for (let i = -2; i <= 2; i++) P(ball(0.1, 0.9, 0.9, 0.8, SEG), i * 0.17, 4.92, 1.38);

  // tall cylindrical crown with bands, relief horns and a feather crest
  const { y, z, r } = CROWN;
  P(new THREE.CylinderGeometry(r - 0.02, r + 0.01, 0.62, 14), 0, y, z);
  P(new THREE.CylinderGeometry(r + 0.03, r - 0.02, 0.14, 14), 0, 5.74, z);
  P(new THREE.CylinderGeometry(r + 0.02, r + 0.02, 0.12, 14), 0, 5.03, z);
  P(new THREE.TorusGeometry(r + 0.015, 0.04, SEG_SMALL, 24), 0, 5.46, z, Math.PI / 2);
  for (const s of [-1, 1]) {
    // arc from the back round the side to the front, its front end raised
    const spin = s > 0 ? HORN.arc / 2 : -Math.PI + HORN.arc / 2;
    for (const ty of HORN.tiers) {
      const horn = new THREE.TorusGeometry(HORN.r, HORN.tube, SEG_SMALL, 16, HORN.arc)
        .rotateX(Math.PI / 2).rotateY(spin).rotateX(-HORN.tilt);
      P(horn, 0, ty, z);
    }
  }
  for (let i = 0; i < CREST.count; i++) {
    const a = (i / CREST.count) * Math.PI * 2;
    P(cone(0.05, 0.16, SEG_SMALL), Math.cos(a) * CREST.r, CREST.y, z + Math.sin(a) * CREST.r);
  }
  rosette(P, 0, 5.3, z + r + 0.01, 0.125);
}

/** The bull head was modelled this much higher; it hangs lower, pitched forward off the neck. */
const BULL_DROP = 0.42;
/** Horn centreline from the poll out, forward and up to a pointed tip, with its radius at each point. */
const BULL_HORN = [[0.28, 4.44, 1.76, 0.11], [0.5, 4.52, 1.8, 0.09], [0.66, 4.66, 1.9, 0.065], [0.71, 4.88, 2.02, 0.012]];

/** Plain bull head: broad brow, short face tapering to the muzzle, crescent horns tapering to a point. */
export function addBullHead(add) {
  const P = (geo, x, y, z, ...rest) => add(geo, x, y - BULL_DROP, z, ...rest);
  P(ball(0.46, 1.0, 0.9, 0.95, SEG_BIG), 0, 4.2, 1.8);
  P(bone([0, 4.2, 1.95], [0, 3.8, 2.22], 0.36, 0.28, SEG_BIG), 0, 0, 0);
  P(ball(0.3, 1.05, 0.8, 0.85, SEG_BIG), 0, 3.74, 2.27);
  for (let i = -1; i <= 1; i++) P(ball(0.09, 1, 0.9, 0.7, SEG_SMALL), i * 0.13, 4.5, 1.98);
  for (const s of [-1, 1]) {
    P(ball(0.05, 0.8, 0.8, 0.6, SEG_SMALL), s * 0.12, 3.72, 2.49);
    P(ball(0.07, 0.6, 0.8, 1.3, SEG), s * 0.36, 4.18, 2.0);
    P(cone(0.1, 0.3, SEG_SMALL), s * 0.52, 4.28, 1.7, 0, 0, -s * 1.9);
    const h = BULL_HORN.map(([x, y, z]) => [s * x, y, z]);
    for (let i = 0; i < h.length - 1; i++) {
      P(bone(h[i], h[i + 1], BULL_HORN[i][3], BULL_HORN[i + 1][3], SEG), 0, 0, 0);
      if (i > 0) P(ball(BULL_HORN[i][3], 1, 1, 1, SEG), ...h[i]);
    }
  }
}
