import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import { createGuardCrowd, PERSIAN, MEDE } from './guard-figure.js';
import { createGuardGear } from './guard-gear.js';
import { THRONES } from '../interior/furnish.js';
import { FORT_WALL_H, FORT_WALL_T } from '../fortification.js';

/**
 * The royal guard as the reliefs show it (Iranica): the "Immortals" in files of Persians
 * and Medes with spear, bow and quiver; two Persian guards behind the enthroned king and
 * a lance-bearer before him; guards walking the mud-brick fortification. Posts at the
 * Gate, stairs and hall doorways; positions are estimates.
 */
/** Facings: a figure faces +z (south) unturned. */
const NORTH = Math.PI;
const EAST = Math.PI / 2;
const WEST = -Math.PI / 2;
const SOUTH = 0;
/** Fixed posts: x, z, facing; their floor is found in the scene. */
const POSTS = [
  [-129.4, -158.6, WEST], [-129.4, -145.4, WEST],
  // Clear of the step that rises just behind them
  [-106.0, -136.9, SOUTH], [-118.0, -136.9, SOUTH],
  [-171, -156.5, WEST], [-171, -147.5, WEST],
  [-78, -124.4, NORTH], [-62, -124.4, NORTH],
  [48, -84.2, NORTH], [76, -84.2, NORTH],
  [2, -8.4, NORTH], [14, -8.4, NORTH],
];
/**
 * The fixed posts stand on the terrace paving or the plain below. While the scene is
 * built, the sun's core sphere still sits at the origin and the floor probe can strike
 * it, so a fixed post whose floor reads higher than the paving takes the paving.
 */
export const PAVING_Y = TERRACE.topY + 0.16;
const POST_FLOOR_SLACK = 1;
export const postFloor = (y) => (y > PAVING_Y + POST_FLOOR_SLACK ? PAVING_Y : y);
/**
 * Doorway guards: each hall's two doorways stand `offset` from its axis; a guard stands
 * `flank` to each side of a doorway, at `z` in the portico (between its column rows).
 */
const DOOR_GUARDS = [
  { x: PLAN.apadana.x, offset: 10, flank: 6.5, z: -99 },
  { x: PLAN.hundred.x, offset: 10, flank: 5.6, z: -67.6 },
];
const DOOR_AND_THRONE_POSTS = [
  ...DOOR_GUARDS.flatMap((g) => [-1, 1].flatMap((s) => [-1, 1].map((f) => [g.x + s * g.offset + f * g.flank, g.z, NORTH]))),
  // At each throne: two behind the dais, two before it
  ...THRONES.flatMap(({ x, z, guards: g }) => [-1, 1].flatMap((s) => [
    [x + s * g.besideBehind, z + g.behind, NORTH],
    [x + s * g.besideBefore, z - g.before, NORTH],
  ])),
];
/** Guards with spear and quiver walking the south curtain wall between two towers. */
const PATROLS = [
  { x0: -16, x1: 16, z: TERRACE.halfDepth - FORT_WALL_T / 2, phase: 0 },
  { x0: 26, x1: 58, z: TERRACE.halfDepth - FORT_WALL_T / 2, phase: 0.5 },
];
const WALL_TOP = TERRACE.topY + FORT_WALL_H;
const PATROL_SPEED = 0.9;
const CADENCE = 4.4;
const COLORS = { [PERSIAN]: [0x8f2f26, 0xd8c49a, 0x6a2a5a], [MEDE]: [0x1f4e79, 0x2f5f55, 0x5a5a3a] };
const SCALE = 0.98;
/** Place every guard; returns update() that walks the patrols. */
export function buildGuards(scene, floorAt) {
  const group = new THREE.Group();
  group.name = 'guards';
  group.userData.walkThrough = true;
  scene.add(group);
  const posts = [
    ...POSTS.map(([x, z, r]) => [x, postFloor(floorAt(x, z)), z, r]),
    ...DOOR_AND_THRONE_POSTS.map(([x, z, r]) => [x, floorAt(x, z), z, r]),
  ];
  const count = posts.length + PATROLS.length;
  const crowd = createGuardCrowd(group, count);
  const kit = createGuardGear(group, count);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  // Persians and Medes alternate along each file; only Medes carry the shield and akinakes
  const place = (i, x, y, z, rot, cycle) => {
    const kind = i % 2 ? MEDE : PERSIAN;
    d.position.set(x, y, z);
    d.rotation.set(0, rot, 0);
    d.scale.setScalar(SCALE);
    d.updateMatrix();
    const palette = COLORS[kind];
    crowd.set(i, d.matrix, kind, cycle, c.setHex(palette[i % palette.length]));
    kit.set(i, d.matrix, kind);
  };
  posts.forEach(([x, y, z, r], i) => place(i, x, y, z, r, 0));

  function update(elapsed) {
    PATROLS.forEach((p, k) => {
      const span = p.x1 - p.x0;
      const t = (elapsed * PATROL_SPEED + p.phase * span) % (2 * span);
      const out = t < span;
      const x = out ? p.x0 + t : p.x1 - (t - span);
      place(posts.length + k, x, WALL_TOP, p.z, out ? EAST : WEST, elapsed * CADENCE);
    });
    crowd.commit();
    kit.commit();
  }
  update(0);
  return { group, update };
}
