import * as THREE from 'three';
import { ball, cone, cyl, bone, rosette, forelegs, plate } from './capital-helpers.js';

/**
 * Achaemenid capital heads in capital-local space. `add(geo, x, y, z, rx, ry, rz)`
 * places a geometry; `s` (±1) picks the outer side of the addorsed pair.
 * Bull/Ox and griffin/Huma follow the Persepolis capital types described in
 * Forgotten Empire (Curtis & Tallis 2005) and Iranica; see docs/06-huma-ox.md.
 */
export const HEADS = {
  bull(add, s, low = false) {
    // Low-poly Ox: shaped side profiles carry the bull silhouette at every column.
    const mx = (pts) => pts.map(([x, y]) => [s * x, y]);
    const head = [
      [1.42, 1.48], [1.7, 1.96], [2.06, 2.1], [2.34, 2.06], [2.54, 1.86],
      [2.68, 1.58], [2.8, 1.28], [2.84, 1.02], [2.62, 0.86], [2.3, 0.98],
      [2.02, 0.98], [1.78, 0.88], [1.42, 0.95],
    ];
    add(plate(mx(head), 0.62, 0), 0, 0, 0);
    const horn = [
      [1.98, 1.84], [2.3, 1.92], [2.58, 2.12], [2.72, 2.52],
      [2.58, 2.28], [2.36, 2.06], [2.12, 1.94], [1.98, 2.08],
    ];
    const leg = [
      [1.46, 0.62], [1.92, 0.88], [2.32, 0.62], [2.66, 0.36],
      [2.64, 0.18], [2.28, 0.28], [1.5, 0.42],
    ];
    if (!low) {
      // rounded skull, cheek, neck mass, muzzle and eyes for foreground Ox heads
      add(ball(0.46, 0.95, 1.0, 1.12, 6), s * 2.28, 1.66, 0, 0, 0, -s * 0.15);
      add(ball(0.33, 0.85, 0.75, 1.1, 5), s * 2.58, 1.38, 0);
      add(ball(0.26, 0.8, 0.72, 1.15, 5), s * 2.72, 1.14, 0);
      add(ball(0.4, 0.85, 1.05, 1.05, 5), s * 1.86, 1.28, 0);
      for (const z of [-1, 1]) add(ball(0.048, 1, 0.85, 0.7, 4), s * 2.42, 1.77, z * 0.48);
    }
    for (const z of [-1, 1]) {
      add(plate(mx(horn), 0.16, z * 0.28), 0, 0, 0);
      add(plate(mx(leg), 0.3, z * 0.34), 0, 0, 0);
      // low-poly ear and shoulder rosette (open cones: 6 triangles each)
      add(cone(0.14, 0.32, 4), s * 2.08, 1.95, z * 0.44, z * Math.PI / 2, 0, 0);
      add(new THREE.ConeGeometry(0.16, 0.07, 6, 1, true), s * 1.64, 1.2, z * 0.34, z * Math.PI / 2, 0, 0);
    }
  },

  huma(add, s) {
    // lion-like chest and eagle neck/head
    add(ball(0.5, 0.98, 1.05, 0.9), s * 1.95, 1.28, 0);
    add(ball(0.42, 0.95, 1.1, 0.86), s * 2.16, 1.64, 0);
    add(ball(0.39, 0.96, 0.92, 0.92), s * 2.4, 1.82, 0, 0, 0, -s * 0.12);
    add(ball(0.25, 0.9, 0.45, 0.88), s * 2.52, 2.02, 0, 0, 0, -s * 0.22);
    for (const z of [-1, 1]) {
      add(ball(0.073, 1, 0.85, 0.7, 6), s * 2.64, 1.87, z * 0.31);
      add(ball(0.15, 1.1, 0.4, 0.62), s * 2.56, 1.96, z * 0.32);
      add(ball(0.22, 0.92, 0.82, 0.55), s * 2.33, 1.58, z * 0.3);
      // layered neck ruff feathers
      for (let i = 0; i < 2; i++) {
        add(ball(0.17, 0.65, 1.28, 0.65), s * (2.24 - i * 0.15), 1.68 - i * 0.25,
          z * (0.24 + i * 0.055), 0, 0, s * 0.28);
      }
      // swept-back feather ears / crest
      add(bone([s * 2.16, 2.02, z * 0.2], [s * 1.78, 2.25, z * 0.32], 0.12, 0.025, 6), 0, 0, 0);
      add(bone([s * 2.28, 2.05, z * 0.17], [s * 1.98, 2.35, z * 0.24], 0.095, 0.02, 6), 0, 0, 0);
      // folded wing feathers on the lion flank
      for (let i = 0; i < 2; i++) {
        add(ball(0.21, 1.9, 0.5, 0.38), s * (1.58 - i * 0.24), 1.44 + i * 0.12,
          z * 0.58, 0, 0, s * 0.35);
      }
    }
    // hooked eagle beak: upper ridge, downward hook, lower mandible, throat
    add(bone([s * 2.62, 1.78, 0], [s * 2.93, 1.73, 0], 0.13, 0.085, 6), 0, 0, 0);
    add(bone([s * 2.93, 1.73, 0], [s * 3.03, 1.53, 0], 0.085, 0.032, 6), 0, 0, 0);
    add(bone([s * 2.61, 1.59, 0], [s * 2.88, 1.56, 0], 0.095, 0.045, 6), 0, 0, 0);
    add(ball(0.075, 1, 0.8, 0.85, 6), s * 2.65, 1.49, 0);
    forelegs(add, s, 'paw');
  },

  lion(add, s) {
    add(ball(0.5, 0.95, 1.05, 0.9), s * 1.96, 1.3, 0);
    add(ball(0.42, 0.9, 1.0, 0.74), s * 2.2, 1.75, 0, 0, 0, -s * 0.15);
    for (const z of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        add(ball(0.17, 0.8, 0.85, 0.65), s * (2.08 - i * 0.12), 1.85 - i * 0.17, z * 0.33);
      }
    }
    add(ball(0.34, 0.95, 0.82, 0.88), s * 2.46, 1.78, 0);
    add(ball(0.22, 0.9, 0.6, 0.8), s * 2.72, 1.65, 0);
    add(ball(0.16, 0.95, 0.35, 0.7), s * 2.8, 1.47, 0, 0, 0, -s * 0.15);
    for (const z of [-1, 1]) {
      add(cone(0.055, 0.14, 6), s * 2.88, 1.56, z * 0.16, Math.PI, 0, 0);
      add(ball(0.075, 1, 0.8, 0.65, 6), s * 2.58, 1.86, z * 0.28);
      add(ball(0.13, 1.1, 0.4, 0.65), s * 2.52, 1.94, z * 0.3);
      add(ball(0.19, 0.5, 0.5, 1.1), s * 2.16, 1.93, z * 0.4);
    }
    forelegs(add, s, 'paw');
  },

  manbull(add, s) {
    add(ball(0.44, 0.95, 1.05, 0.95), s * 1.98, 1.22, 0);
    add(ball(0.32, 0.85, 0.9, 0.85), s * 2.12, 1.78, 0);
    add(ball(0.28, 0.88, 1.05, 0.9), s * 2.42, 1.74, 0);
    add(ball(0.11, 0.75, 1.0, 1.1), s * 2.65, 1.72, 0);
    // neck ruff and layered square beard
    add(ball(0.25, 0.9, 0.9, 0.55), s * 2.36, 1.42, 0);
    for (const z of [-1, 1]) {
      add(ball(0.085, 0.75, 0.9, 0.75), s * 2.18, 1.78, z * 0.25);
      add(ball(0.075, 1, 0.8, 0.65, 6), s * 2.58, 1.84, z * 0.26);
      add(ball(0.13, 1.1, 0.4, 0.65), s * 2.52, 1.92, z * 0.28);
      for (let i = 0; i < 3; i++) {
        add(ball(0.07, 0.85, 0.85, 0.85), s * (2.46 - i * 0.1), 1.34 - i * 0.13, z * 0.22);
      }
    }
    // fluted tall tiara with rim
    add(cyl(0.29, 0.33, 0.5, 10), s * 2.38, 2.3, 0, 0, 0, s * 0.06);
    add(new THREE.TorusGeometry(0.3, 0.05, 6, 12), s * 2.36, 2.06, 0, Math.PI / 2, 0, 0);
    add(new THREE.TorusGeometry(0.27, 0.045, 6, 12), s * 2.4, 2.54, 0, Math.PI / 2, 0, 0);
    add(ball(0.22, 0.7, 0.25, 1.25), s * 2.32, 1.92, 0);
    forelegs(add, s, 'hoof');
  },
};
