import * as THREE from 'three';
import { TAU, merge, ball, pleated, band, CURL_SEG } from './guard-shapes.js';

/** Head, face, hair and headgear of the guard; heights are metres for a 1.8 m figure. */
const HEAD_Y = 1.61;
const EYE_Y = 1.635;
const BROW_Y = 1.66;
const MOUTH_Y = 1.558;
/** How far forward the lips stand, and the moustache's height above them (m). */
const LIPS = { z: 0.112, moustache: 0.019 };

/** Neck, head, flat ears, a straight aquiline nose and the lips. */
export const HEAD_SKIN = merge([
  new THREE.CylinderGeometry(0.075, 0.085, 0.16, 10).translate(0, 1.44, 0),
  ball(0, HEAD_Y, 0.008, 0.115, 0.93, 1.12, 0.98),
  ...[-1, 1].map((s) => ball(s * 0.102, 1.60, -0.005, 0.032, 0.45, 1.3, 0.8)),
  new THREE.BoxGeometry(0.022, 0.06, 0.03).rotateX(-0.32).translate(0, 1.615, 0.118),
  new THREE.ConeGeometry(0.02, 0.04, 4).rotateX(Math.PI * 0.6).translate(0, 1.588, 0.13),
  // Lips under the moustache, above the beard
  ball(0, MOUTH_Y, LIPS.z, 0.02, 1.3, 0.45, 0.55, CURL_SEG),
]);

/** Beard: a square mass from under the lower lip to just above the collar, faced with rows of snail curls. */
const BEARD_TOP = 1.542;
const BEARD_BOTTOM = 1.44;
const BEARD_Z = 0.07;
const CURL_ROWS = [1.455, 1.48, 1.505, 1.53];
const CURL_COLS = [-0.048, -0.016, 0.016, 0.048];

/** Hair, beard, moustache, level brows and almond eyes, all in the dark hair colour. */
export const DARK = merge([
  ball(0, 1.625, -0.02, 0.122, 1.0, 1.06, 1.0),
  ...Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI + (i - 3) * 0.46;
    return ball(Math.sin(a) * 0.112, 1.53, Math.cos(a) * 0.105 - 0.02, 0.035, 1, 1, 1, CURL_SEG);
  }),
  new THREE.CylinderGeometry(0.088, 0.072, BEARD_TOP - BEARD_BOTTOM, 10)
    .scale(1, 1, 0.55).translate(0, (BEARD_TOP + BEARD_BOTTOM) / 2, BEARD_Z),
  ...CURL_ROWS.flatMap((y, row) => CURL_COLS.map((x) =>
    ball(x * (1 - row * 0.04), y, 0.112 + row * 0.002, 0.016, 1, 1, 0.7, CURL_SEG))),
  new THREE.TorusGeometry(0.034, 0.008, 4, 10, Math.PI * 0.8)
    .rotateZ(Math.PI * 1.1).scale(1, 0.5, 1).translate(0, MOUTH_Y + LIPS.moustache, 0.118),
  ...[-1, 1].flatMap((s) => [
    new THREE.BoxGeometry(0.046, 0.009, 0.016).rotateZ(s * 0.05).translate(s * 0.043, BROW_Y, 0.104),
    ball(s * 0.041, EYE_Y, 0.108, 0.012, 1.7, 0.7, 0.45),
  ]),
]);

/** Persian fluted felt hat, sitting just above the hairline. */
const HAT_FLUTES = 16;
export const HAT_PERSIAN = pleated([
  { y: 1.70, r: 0.115, a: 0.03 }, { y: 1.75, r: 0.12, a: 0.07 },
  { y: 1.82, r: 0.128, a: 0.09 }, { y: 1.88, r: 0.135, a: 0.09 },
  { y: 1.905, r: 0.125, a: 0.05 }, { y: 1.92, r: 0.06 },
], HAT_FLUTES, HAT_FLUTES * 4, 0.96);

/** Median felt cap: a rounded dome with a neck flap, cheek lappets and a band at its base. */
const CAP_BASE = 1.66;
const FLAP_LEN = 0.21;
export const CAP_MEDE = merge([
  new THREE.SphereGeometry(0.14, 16, 8, 0, TAU, 0, Math.PI * 0.5).scale(1, 1.15, 1.05).translate(0, CAP_BASE, 0),
  // Down past the nape so the back curls stay under it
  new THREE.CylinderGeometry(0.138, 0.168, FLAP_LEN, 12, 1, true, Math.PI / 2, Math.PI)
    .scale(1, 1, 1.05).translate(0, CAP_BASE + 0.02 - FLAP_LEN / 2, 0),
  ...[-1, 1].map((s) =>
    new THREE.BoxGeometry(0.02, 0.16, 0.06).rotateZ(s * 0.12).translate(s * 0.12, 1.56, 0.03)),
  band(0.143, 0.143, 0.03, CAP_BASE + 0.012, 1.05),
]);
