import * as THREE from 'three';
import { merge, ball, CURL_SEG } from './guard-shapes.js';

/**
 * The face of a crowd figure: the guard's face (guard-head.js) made lighter for the many. Persian
 * men on the Apadana reliefs wear the hair bunched at the nape and a rounded beard dressed in rows
 * of snail curls, with a moustache, level brows, almond eyes and a straight, aquiline nose.
 * Heights are metres for a figure about 1.8 m tall.
 */
const HEAD_Y = 1.6;
const EYE_Y = 1.625;
const BROW_Y = 1.65;
const MOUTH_Y = 1.548;
/** How far forward the lips stand, and the moustache's height above them (m). */
const LIPS = { z: 0.108, moustache: 0.018 };
/** Small parts (ears, eyes, curls) take the coarse sphere; the head and hair a finer one. */
const HEAD_SEG = [10, 8];
const HAIR_SEG = [8, 6];

/** Head, flat ears, the nose (its bridge and a small tip) and the lips. */
export const FACE_SKIN = merge([
  ball(0, HEAD_Y, 0.008, 0.115, 0.93, 1.1, 0.98, HEAD_SEG),
  ...[-1, 1].map((s) => ball(s * 0.1, HEAD_Y - 0.01, -0.005, 0.03, 0.45, 1.3, 0.8, CURL_SEG)),
  new THREE.BoxGeometry(0.022, 0.06, 0.03).rotateX(-0.32).translate(0, HEAD_Y + 0.005, 0.118),
  new THREE.ConeGeometry(0.02, 0.04, 4).rotateX(Math.PI * 0.6).translate(0, HEAD_Y - 0.022, 0.13),
  // Lips under the moustache, above the beard
  ball(0, MOUTH_Y, LIPS.z, 0.02, 1.3, 0.45, 0.55, CURL_SEG),
]);

/** The beard's mass from under the lower lip to the collar, and the snail curls faced on it: [y, x offsets]. */
const BEARD = { top: 1.532, bottom: 1.43, z: 0.07 };
const CURLS = [[1.45, [-0.03, 0.03]], [1.48, [-0.05, 0, 0.05]], [1.51, [-0.035, 0.035]]];
/** Hair bunched at the nape: curls round the back of the neck, at this height. */
const NAPE = { y: 1.52, n: 5, r: 0.105 };

/** Hair, nape bunch, beard, moustache, brows and eyes, all in the dark hair colour. */
export const FACE_DARK = merge([
  ball(0, HEAD_Y + 0.015, -0.02, 0.122, 1, 1.06, 1, HAIR_SEG),
  ...Array.from({ length: NAPE.n }, (_, i) => {
    const a = Math.PI + (i - (NAPE.n - 1) / 2) * 0.5;
    return ball(Math.sin(a) * NAPE.r, NAPE.y, Math.cos(a) * NAPE.r - 0.02, 0.036, 1, 1, 1, CURL_SEG);
  }),
  new THREE.CylinderGeometry(0.088, 0.07, BEARD.top - BEARD.bottom, 10)
    .scale(1, 1, 0.55).translate(0, (BEARD.top + BEARD.bottom) / 2, BEARD.z),
  ...CURLS.flatMap(([y, xs]) => xs.map((x) => ball(x, y, 0.112, 0.018, 1, 1, 0.7, CURL_SEG))),
  new THREE.TorusGeometry(0.034, 0.008, 4, 10, Math.PI * 0.8)
    .rotateZ(Math.PI * 1.1).scale(1, 0.5, 1).translate(0, MOUTH_Y + LIPS.moustache, 0.118),
  ...[-1, 1].flatMap((s) => [
    new THREE.BoxGeometry(0.046, 0.009, 0.016).rotateZ(s * 0.05).translate(s * 0.043, BROW_Y, 0.104),
    ball(s * 0.041, EYE_Y, 0.108, 0.012, 1.7, 0.7, 0.45, CURL_SEG),
  ]),
]);
