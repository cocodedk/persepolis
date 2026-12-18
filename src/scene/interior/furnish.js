import * as THREE from 'three';
import { PLAN } from '../../config/constants.js';
import { seededRng } from '../../lib/math.js';
import { buildThroneSet, BURNER } from './throne.js';
import { addRug } from './pieces.js';
import { HALL_HALF as APADANA_HALF } from '../buildings/apadana.js';
import { HALF as HUNDRED_HALF } from '../buildings/hundred-columns.js';
import { mergeStaticGroup } from '../optimize.js';
import { CHAMBER_CENTRES } from '../fortification-rooms.js';
import { furnishSideRooms } from './rooms.js';
import { furnishResidences } from './residences.js';
import { HALLS as TREASURY_HALLS } from '../buildings/treasury.js';

/**
 * Furniture inside the halls. Thrones: the Apadana's audience and the Hundred Columns'
 * throne hall, each set between the last two column rows before the south wall and
 * facing the north entrance. Treasury: "750 small Elamite clay tablets … heaped up in a
 * western columned hall" (Iranica). The palaces' household furniture is imagined
 * (residences.js). Positions are estimates chosen between the column rows.
 */
const FACING_NORTH = Math.PI;
/**
 * Each throne sits in the bay between the last two column rows before the south wall
 * (Apadana grid 10 m, Hundred Columns 6.4 m). Its guards: `beside` metres to each side,
 * `behind` and `before` metres along the hall; in the Hundred Columns they stand in the
 * neighbouring bays, clear of the columns. `size` scales the dais and canopy to fit the bay.
 * `runner`: an imagined rug, `w` wide, from inside the north wall (`hall` centre z, `half`)
 * to just before the incense burners.
 */
export const THRONES = [
  { x: PLAN.apadana.x, z: PLAN.apadana.z + 20, size: 1, guards: { besideBehind: 2.2, besideBefore: 3.3, behind: 2.8, before: 3 }, runner: { hall: PLAN.apadana.z, half: APADANA_HALF, w: 3 } },
  { x: PLAN.hundred.x, z: PLAN.hundred.z + 25.6, size: 0.8, guards: { besideBehind: 6.4, besideBefore: 6.4, behind: 1.5, before: 1.5 }, runner: { hall: PLAN.hundred.z, half: HUNDRED_HALF, w: 2.6 } },
];
/** A runner starts this far inside the north wall and stops this far short of the burners. */
const RUNNER_GAP = { wall: 2.2, burners: 0.8 };
export const TREASURY_WEST_HALL = { x: TREASURY_HALLS.west.x, z: PLAN.treasury.z };
/** The Northeast Fortification held some 30,000 tablets; each chamber shows a representative heap. */
const ARCHIVE_HEAP = 1500;
/** Tablets lie in a heap up to `pile` high at its centre, tilted up to `tilt` radians. */
const TABLETS = { count: 750, w: 0.07, h: 0.03, d: 0.05, spread: 1.4, pile: 0.35, tilt: 0.6, color: 0x9a7a58 };
/** Floors are found by casting down from below the roofs. */
const PROBE_Y = 40;
const MAX_FLOOR = 30;

function underRoof(obj) {
  for (let o = obj; o; o = o.parent) if (o.userData?.roof) return true;
  return false;
}

export function floorFinder(scene) {
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const solids = [];
  scene.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh && !underRoof(o)) solids.push(o);
  });
  return (x, z) => {
    ray.set(new THREE.Vector3(x, PROBE_Y, z), down);
    const hit = ray.intersectObjects(solids, false).find((h) => h.point.y < MAX_FLOOR);
    return hit ? hit.point.y : 0;
  };
}

/** A low mound of `count` clay tablets at (x, z): more near the middle, stacked higher there. */
function tabletHeap(group, floorAt, x, z, count, rng) {
  const y = floorAt(x, z);
  const t = TABLETS;
  const tablets = new THREE.InstancedMesh(new THREE.BoxGeometry(t.w, t.h, t.d), new THREE.MeshStandardMaterial({ color: t.color, roughness: 1 }), count);
  const d = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const r = t.spread * Math.sqrt(rng());
    const a = rng() * Math.PI * 2;
    d.position.set(x + Math.cos(a) * r, y + (1 - r / t.spread) * t.pile * rng() + t.h / 2, z + Math.sin(a) * r);
    d.rotation.set(0, rng() * Math.PI, (rng() - 0.5) * t.tilt);
    d.updateMatrix();
    tablets.setMatrixAt(i, d.matrix);
  }
  group.add(tablets);
}

function treasury(group, floorAt) {
  const rng = seededRng(13);
  const { x, z } = TREASURY_WEST_HALL;
  tabletHeap(group, floorAt, x, z, TABLETS.count, rng);
}

/** Furnish the halls; call after the buildings are built and before they are merged. */
export function furnishInteriors(scene, mats) {
  const group = new THREE.Group();
  group.name = 'furnishings';
  const floorAt = floorFinder(scene);
  for (const t of THRONES) {
    const set = buildThroneSet(mats, t.size);
    // Merge while the set is still untransformed: the merge bakes world matrices
    mergeStaticGroup(set);
    set.position.set(t.x, floorAt(t.x, t.z), t.z);
    set.rotation.y = FACING_NORTH;
    group.add(set);
    const r = t.runner;
    const z0 = r.hall - r.half + RUNNER_GAP.wall;
    const z1 = t.z - BURNER.ahead * t.size - RUNNER_GAP.burners;
    const zMid = (z0 + z1) / 2;
    addRug(group, mats, t.x, floorAt(t.x, zMid), zMid, z1 - z0, r.w, Math.PI / 2);
  }
  treasury(group, floorAt);
  furnishSideRooms(group, floorAt, mats);
  furnishResidences(group, mats, floorAt);
  const rng = seededRng(29);
  for (const c of CHAMBER_CENTRES) tabletHeap(group, floorAt, c.x, c.z, ARCHIVE_HEAP, rng);
  scene.add(group);
  return group;
}
