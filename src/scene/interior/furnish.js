import * as THREE from 'three';
import { PLAN } from '../../config/constants.js';
import { seededRng } from '../../lib/math.js';
import { buildThroneSet } from './throne.js';
import { mergeStaticGroup } from '../optimize.js';
import { makeRugTexture } from './rug-texture.js';
import { CHAMBER_CENTRES } from '../fortification-rooms.js';

/**
 * Furniture inside the halls. Thrones: the Apadana's audience and the Hundred Columns'
 * throne hall, each set between the last two column rows before the south wall and
 * facing the north entrance. Treasury: "750 small Elamite clay tablets … heaped up in a
 * western columned hall" (Iranica), with storage jars (estimated). Rugs on the axes of
 * the private palaces, "luxuriously furnished" (Diodorus). Positions are estimates
 * chosen between the column rows.
 */
const FACING_NORTH = Math.PI;
/**
 * Each throne sits in the bay between the last two column rows before the south wall
 * (Apadana grid 10 m, Hundred Columns 6.4 m). Its guards: `beside` metres to each side,
 * `behind` and `before` metres along the hall; in the Hundred Columns they stand in the
 * neighbouring bays, clear of the columns.
 */
export const THRONES = [
  { x: PLAN.apadana.x, z: PLAN.apadana.z + 20, guards: { besideBehind: 2.2, besideBefore: 3.3, behind: 2.8, before: 3 } },
  { x: PLAN.hundred.x, z: PLAN.hundred.z + 25.6, guards: { besideBehind: 6.4, besideBefore: 6.4, behind: 1.5, before: 1.5 } },
];
const TREASURY_WEST_HALL = { x: 52, z: PLAN.treasury.z };
/** The Northeast Fortification held some 30,000 tablets; each chamber shows a representative heap. */
const ARCHIVE_HEAP = 1500;
const TABLETS = { count: 750, w: 0.07, h: 0.03, d: 0.05, spread: 1.4, color: 0x9a7a58 };
/** Storage jars in lines between the hall's column rows. */
const JARS = { rows: [-6.2, 6.2], z: [-15, -9, -3, 3, 9, 15], per: 5, gap: 0.8, r: 0.32, h: 1.1, color: 0x9c6a44 };
/** The halls' centres sit this far from their PLAN anchors (tachara.js hallCz 20, hadish.js hallCz 60). */
const TACHARA_HALL_DZ = 2;
/** The Harem's hall centre in the world (harem.js HALL, shifted with its group to PLAN.harem). */
const HAREM_HALL = { x: -10, z: 158 };
const HADISH_HALL_DZ = -2;
const RUGS = [
  { x: PLAN.tachara.x, z: PLAN.tachara.z + TACHARA_HALL_DZ, w: 2.8, d: 10 },
  { x: PLAN.hadish.x, z: PLAN.hadish.z + HADISH_HALL_DZ, w: 3, d: 14 },
  { x: PLAN.tripylon.x, z: PLAN.tripylon.z, w: 3, d: 6 },
  { x: HAREM_HALL.x, z: HAREM_HALL.z, w: 3, d: 9 },
  { x: PLAN.palaceH.x, z: PLAN.palaceH.z, w: 3, d: 8 },
];
const RUG_T = 0.03;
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
    d.position.set(x + Math.cos(a) * r, y + (1 - r / t.spread) * 0.35 * rng() + t.h / 2, z + Math.sin(a) * r);
    d.rotation.set(0, rng() * Math.PI, (rng() - 0.5) * 0.6);
    d.updateMatrix();
    tablets.setMatrixAt(i, d.matrix);
  }
  group.add(tablets);
}

function treasury(group, floorAt) {
  const rng = seededRng(13);
  const { x, z } = TREASURY_WEST_HALL;
  tabletHeap(group, floorAt, x, z, TABLETS.count, rng);
  const d = new THREE.Object3D();

  const j = JARS;
  const jar = new THREE.LatheGeometry(
    [[0.12, 0], [j.r, 0.25], [j.r * 1.05, 0.55], [j.r * 0.7, 0.9], [0.14, 1.0], [0.16, j.h]].map(([a, b]) => new THREE.Vector2(a, b)),
    10,
  );
  const jars = new THREE.InstancedMesh(jar, new THREE.MeshStandardMaterial({ color: j.color, roughness: 0.9 }), j.rows.length * j.z.length * j.per);
  let n = 0;
  for (const dx of j.rows) {
    for (const dz of j.z) {
      for (let k = 0; k < j.per; k++) {
        const jx = x + dx + (k - (j.per - 1) / 2) * j.gap * 0.6;
        const jz = z + dz + (k % 2) * j.gap * 0.5;
        d.position.set(jx, floorAt(jx, jz), jz);
        d.rotation.set(0, 0, 0);
        d.updateMatrix();
        jars.setMatrixAt(n++, d.matrix);
      }
    }
  }
  jars.castShadow = true;
  group.add(jars);
}

/** Furnish the halls; call after the buildings are built and before they are merged. */
export function furnishInteriors(scene, mats) {
  const group = new THREE.Group();
  group.name = 'furnishings';
  const floorAt = floorFinder(scene);
  for (const t of THRONES) {
    const set = buildThroneSet(mats);
    // Merge while the set is still untransformed: the merge bakes world matrices
    mergeStaticGroup(set);
    set.position.set(t.x, floorAt(t.x, t.z), t.z);
    set.rotation.y = FACING_NORTH;
    group.add(set);
  }
  treasury(group, floorAt);
  const rng = seededRng(29);
  for (const c of CHAMBER_CENTRES) tabletHeap(group, floorAt, c.x, c.z, ARCHIVE_HEAP, rng);
  const rugMat = new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 1 });
  for (const r of RUGS) {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(r.w, RUG_T, r.d), rugMat);
    rug.position.set(r.x, floorAt(r.x, r.z) + RUG_T / 2, r.z);
    rug.receiveShadow = true;
    group.add(rug);
  }
  scene.add(group);
  return group;
}
