import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import { createGuardCrowd, PERSIAN, MEDE } from './guard-figure.js';
import { createGuardGear } from './guard-gear.js';
import { THRONES } from '../interior/furnish.js';
import { FORT_WALL_H } from '../fortification.js';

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
/** Fixed posts with their floor height: x, y, z, facing. */
const POSTS = [
  [-129.4, 12.16, -158.6, WEST], [-129.4, 12.16, -145.4, WEST],
  [-106.0, 12.5, -137.4, SOUTH], [-118.0, 12.5, -137.4, SOUTH],
  [-171, 0.0, -156.5, WEST], [-171, 0.0, -147.5, WEST],
  [-78, 12.16, -124.4, NORTH], [-62, 12.16, -124.4, NORTH],
  [48, 12.16, -84.2, NORTH], [76, 12.16, -84.2, NORTH],
  [2, 12.16, -8.4, NORTH], [14, 12.16, -8.4, NORTH],
];
/** Posts whose floor is found in the scene: x, z, facing. */
/**
 * Doorway guards: each hall's two doorways stand `offset` from its axis; a guard stands
 * `flank` to each side of a doorway, at `z` in the portico (between its column rows).
 */
const DOOR_GUARDS = [
  { x: PLAN.apadana.x, offset: 10, flank: 6.5, z: -99 },
  { x: PLAN.hundred.x, offset: 10, flank: 5.6, z: -67.6 },
];
const FLOOR_POSTS = [
  ...DOOR_GUARDS.flatMap((g) => [-1, 1].flatMap((s) => [-1, 1].map((f) => [g.x + s * g.offset + f * g.flank, g.z, NORTH]))),
  // At each throne: two behind the dais, two before it
  ...THRONES.flatMap(({ x, z, guards: g }) => [-1, 1].flatMap((s) => [
    [x + s * g.besideBehind, z + g.behind, NORTH],
    [x + s * g.besideBefore, z - g.before, NORTH],
  ])),
];
/** Guards with spear and quiver walking the south curtain wall between two towers. */
const PATROLS = [
  { x0: -16, x1: 16, z: TERRACE.halfDepth - 3.5, phase: 0 },
  { x0: 26, x1: 58, z: TERRACE.halfDepth - 3.5, phase: 2 },
];
const WALL_TOP = TERRACE.topY + FORT_WALL_H;
const PATROL_SPEED = 0.9;
const CADENCE = 4.4;
const COLORS = { [PERSIAN]: [0x8f2f26, 0xb98c34, 0x6a2a5a], [MEDE]: [0x1f4e79, 0x2f5f55, 0x5a5a3a] };
const SCALE = 0.98;
/** Place every guard; returns update() that walks the patrols. */
export function buildGuards(scene, floorAt) {
  const group = new THREE.Group();
  group.name = 'guards';
  group.userData.walkThrough = true;
  scene.add(group);
  const posts = [...POSTS, ...FLOOR_POSTS.map(([x, z, r]) => [x, floorAt(x, z), z, r])];
  const count = posts.length + PATROLS.length;
  const crowd = createGuardCrowd(group, count);
  const kit = createGuardGear(group, count);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  // Persians and Medes alternate along each file; only Medes carry the wicker shield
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
      const bob = Math.abs(Math.sin(elapsed * CADENCE)) * 0.018;
      place(posts.length + k, x, WALL_TOP + bob, p.z, out ? EAST : WEST, elapsed * CADENCE);
    });
    crowd.commit();
    kit.commit();
  }
  update(0);
  return { group, update };
}
