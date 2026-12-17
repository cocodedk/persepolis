import { ball, cone, bone, forelegs, plate } from './capital-helpers.js';
import { bull } from './head-bull.js';
import { manbull } from './head-manbull.js';

/** Hooked eagle beak, upper and lower mandible in one outline (outer side +x). */
const BEAK = [
  [2.55, 1.9], [2.82, 1.88], [3.0, 1.78], [3.08, 1.6], [3.02, 1.44], [2.96, 1.58],
  [2.84, 1.64], [2.7, 1.6], [2.86, 1.56], [2.62, 1.52], [2.55, 1.6],
];
/** Lion mane: tufts in a ring round the neck axis at (x, y). */
const MANE = { x: 2.15, y: 1.7, r: 0.38, tufts: 11 };

/**
 * Achaemenid capital heads in capital-local space. `add(geo, x, y, z, rx, ry, rz)`
 * places a geometry; `s` (±1) picks the outer side of the addorsed pair.
 * Bull/Ox and griffin/Huma follow the Persepolis capital types described in
 * Forgotten Empire (Curtis & Tallis 2005) and Iranica; see docs/06-huma-ox.md.
 */
export const HEADS = {
  bull,

  huma(add, s) {
    const mx = (pts) => pts.map(([x, y]) => [s * x, y]);
    // lion-like chest and eagle neck/head
    add(ball(0.5, 0.98, 1.05, 0.9), s * 1.95, 1.28, 0);
    add(ball(0.42, 0.95, 1.1, 0.86), s * 2.16, 1.64, 0);
    add(ball(0.39, 0.96, 0.92, 0.92), s * 2.4, 1.82, 0, 0, 0, -s * 0.12);
    add(ball(0.25, 0.9, 0.45, 0.88), s * 2.52, 2.02, 0, 0, 0, -s * 0.22);
    // hooked beak with a narrower raised culmen ridge
    add(plate(mx(BEAK), 0.22, 0), 0, 0, 0);
    add(plate(mx(BEAK), 0.12, 0), 0, 0.03, 0);
    for (const z of [-1, 1]) {
      add(ball(0.073, 1, 0.85, 0.7, 6), s * 2.64, 1.87, z * 0.31);
      add(ball(0.15, 1.1, 0.4, 0.62), s * 2.56, 1.96, z * 0.32);
      add(ball(0.2, 1.0, 0.8, 0.4), s * 2.33, 1.58, z * 0.24);
      // neck ruff: overlapping scales lying down and back
      for (let i = 0; i < 2; i++) {
        add(ball(0.17, 0.9, 1.0, 0.35), s * (2.24 - i * 0.15), 1.68 - i * 0.25,
          z * (0.2 + i * 0.04), 0, 0, s * 0.6);
      }
      // one upright pointed ear
      add(bone([s * 2.32, 1.98, z * 0.17], [s * 2.18, 2.17, z * 0.21], 0.08, 0.015, 6), 0, 0, 0);
      // folded wing feathers on the lion flank
      for (let i = 0; i < 2; i++) {
        add(ball(0.21, 1.9, 0.5, 0.38), s * (1.58 - i * 0.24), 1.44 + i * 0.12,
          z * 0.58, 0, 0, s * 0.35);
      }
    }
    // serrated feather crest down the back of the neck
    for (let i = 0; i < 4; i++) {
      add(ball(0.11, 0.8, 1.2, 0.3), s * (2.2 - i * 0.13), 2.04 - i * 0.14, 0, 0, 0, s * 0.5);
    }
    forelegs(add, s, 'paw');
  },

  lion(add, s) {
    add(ball(0.5, 0.95, 1.05, 0.9), s * 1.96, 1.3, 0);
    add(ball(0.42, 0.9, 1.0, 0.74), s * 2.2, 1.75, 0, 0, 0, -s * 0.15);
    // flame-tufted mane collar: each tuft points outward and back
    for (let i = 0; i < MANE.tufts; i++) {
      const a = (i / MANE.tufts) * Math.PI * 2;
      add(cone(0.09, 0.28, 4), s * MANE.x, MANE.y + MANE.r * Math.cos(a), MANE.r * Math.sin(a), a, 0, s * 0.6);
    }
    add(ball(0.34, 0.95, 0.82, 0.88), s * 2.46, 1.78, 0);
    // open snarling jaw: upper jaw, dropped lower jaw and fangs between them
    add(bone([s * 2.62, 1.66, 0], [s * 2.92, 1.6, 0], 0.15, 0.11), 0, 0, 0);
    add(bone([s * 2.6, 1.5, 0], [s * 2.86, 1.4, 0], 0.11, 0.07), 0, 0, 0);
    for (const z of [-1, 1]) {
      add(cone(0.04, 0.12, 6), s * 2.86, 1.5, z * 0.07, Math.PI, 0, 0);
      add(ball(0.075, 1, 0.8, 0.65, 6), s * 2.58, 1.86, z * 0.28);
      add(ball(0.13, 1.1, 0.4, 0.65), s * 2.52, 1.94, z * 0.3);
      add(ball(0.19, 0.5, 0.5, 1.1), s * 2.16, 1.93, z * 0.4);
    }
    forelegs(add, s, 'paw');
  },

  manbull,
};
