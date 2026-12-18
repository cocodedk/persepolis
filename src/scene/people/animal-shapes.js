import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { ball, bone, cone } from '../elements/capital-helpers.js';

/**
 * Tribute animals as the Apadana reliefs show them led up by the delegations: a horse, a
 * Bactrian (two-humped) camel, a humped bull and a fat-tailed ram. Sizes are estimates.
 * Local space: +z ahead, y up, hooves at y 0. Each body is one merged geometry; the legs are
 * drawn apart (animals.js) so they can swing. `leg`: hip height and leg radius, `at`: the
 * legs' x apart from the spine and z of the fore and hind pairs.
 */
const at = (geo, x, y, z) => geo.translate(x, y, z);
const pair = (make) => [-1, 1].map((s) => make(s));

export const ANIMALS = {
  horse: {
    color: 0x6b4630,
    leg: { h: 0.95, r: 0.09 }, at: { x: 0.17, fore: 0.55, hind: -0.6 },
    body: () => [
      at(ball(0.4, 1, 1, 2.1), 0, 1.25, 0),
      at(ball(0.38), 0, 1.3, 0.5),
      at(ball(0.39), 0, 1.3, -0.55),
      bone([0, 1.45, 0.7], [0, 1.95, 1.0], 0.22, 0.13),
      bone([0, 2.0, 1.02], [0, 1.72, 1.42], 0.13, 0.08),
      ...pair((s) => at(cone(0.04, 0.14), s * 0.07, 2.12, 1.0)),
      bone([0, 1.42, -0.9], [0, 0.85, -1.05], 0.07, 0.03),
    ],
  },
  camel: {
    color: 0xb08a5a,
    leg: { h: 1.2, r: 0.1 }, at: { x: 0.2, fore: 0.55, hind: -0.55 },
    body: () => [
      at(ball(0.45, 1, 0.9, 1.9), 0, 1.55, 0),
      at(ball(0.26, 1, 1.2, 1), 0, 2.0, 0.35),
      at(ball(0.26, 1, 1.2, 1), 0, 2.0, -0.35),
      bone([0, 1.6, 0.75], [0, 1.35, 1.15], 0.2, 0.13),
      bone([0, 1.35, 1.15], [0, 2.0, 1.4], 0.13, 0.11),
      at(ball(0.14, 1, 0.9, 1.8), 0, 2.05, 1.55),
      bone([0, 1.6, -0.85], [0, 1.15, -0.95], 0.05, 0.03),
    ],
  },
  bull: {
    color: 0x8f8476,
    leg: { h: 0.72, r: 0.11 }, at: { x: 0.2, fore: 0.5, hind: -0.55 },
    body: () => [
      at(ball(0.44, 1, 1, 1.9), 0, 1.08, 0),
      at(ball(0.2, 1.1, 1, 1), 0, 1.5, 0.45),
      at(ball(0.2, 0.8, 1.4, 0.8), 0, 0.85, 0.62),
      bone([0, 1.2, 0.75], [0, 0.98, 1.25], 0.2, 0.14),
      ...pair((s) => bone([s * 0.14, 1.2, 1.05], [s * 0.3, 1.36, 1.0], 0.04, 0.012)),
      bone([0, 1.25, -0.82], [0, 0.6, -0.95], 0.05, 0.03),
    ],
  },
  ram: {
    color: 0xd6c9ae,
    leg: { h: 0.45, r: 0.06 }, at: { x: 0.12, fore: 0.32, hind: -0.32 },
    body: () => [
      at(ball(0.3, 1, 1, 1.65), 0, 0.72, 0),
      at(ball(0.2, 1.2, 1, 1), 0, 0.62, -0.5),
      bone([0, 0.82, 0.4], [0, 0.78, 0.72], 0.11, 0.07),
      ...pair((s) => at(new THREE.TorusGeometry(0.07, 0.03, 6, 12).rotateY(Math.PI / 2), s * 0.11, 0.86, 0.5)),
    ],
  },
};

/** Merged body geometry for one kind; every part keeps its own smooth normals. */
export const animalBody = (kind) => mergeGeometries(ANIMALS[kind].body(), false);
