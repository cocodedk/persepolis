import * as THREE from 'three';
import { COLORS } from '../../config/constants.js';
import { PERSIAN, MEDE, POSE, SIT_DROP } from './figure.js';
import { cornerCurve, follower } from './paths.js';
import { TREASURY_WEST_HALL } from '../interior/furnish.js';
import { PAVING_Y } from './guards.js';
import { workMembers } from './work.js';
import { danceMembers, AULOS_GEO } from './dance.js';

/**
 * The court at its daily round: courtiers talking in small knots in the porticoes and
 * courts, servants carrying jars on their heads between the palaces, and scribes seated
 * at the Treasury's heap of clay tablets. Imagined, as the site leaves no record of it.
 * Everyone, the workers of work.js and the dancers of dance.js included, takes `count` slots in a crowd the caller owns.
 */
/** Courtier knots: centre [x, z] and how many stand in the ring, facing its middle. */
const KNOTS = [
  [-70, -104, 3], [-42, -70, 2], [-30, -14, 3], [12, 28, 3], [-74, 40, 2], [-10, 128, 3],
];
/** Ring radius (m), how far a courtier turns while talking (rad) and how slowly (rad a second). */
const KNOT = { r: 0.75, turn: 0.35, rate: 0.25 };
/** Servant loops on flat open paving, clear of the terrace trees: corners [x, z], walkers each. */
const LOOPS = [
  { pts: [[-10, -115], [8, -115], [8, -20], [-10, -20]], n: 3 },
  { pts: [[-118, 0], [-104, 0], [-104, 100], [-118, 100]], n: 2 },
  { pts: [[50, 28], [92, 28], [92, 108], [50, 108]], n: 3 },
];
const WALK = { mps: 0.8, cadence: 4 };
/** Scribes seated round the tablet heap, `r` metres out. */
const SCRIBES = { n: 3, r: 2.2 };
/** Carried loads: a clay jar on the head, the piper's aulos, a stone block borne between two carriers (centred on the path). */
const LOADS = {
  jar: { geo: new THREE.CylinderGeometry(0.08, 0.13, 0.34, 10).translate(0, 0.17, 0), color: 0xa0522d, y: 1.85 },
  aulos: { geo: AULOS_GEO, color: 0x8a6a3a, y: 0 },
  block: { geo: new THREE.BoxGeometry(0.8, 0.45, 0.5).translate(0, 0.22, 0), color: 0xd2c3a3, y: 1.15, centred: true },
};

/** A ring of `n` people round (x, z), `r` out, each facing the middle. */
function ring(floorAt, x, z, n, r, start, extra) {
  return Array.from({ length: n }, (_, j) => {
    const a = (j / n) * Math.PI * 2 + start;
    const px = x + Math.sin(a) * r;
    const pz = z + Math.cos(a) * r;
    return { at: { x: px, y: floorAt(px, pz), z: pz, yaw: a + Math.PI }, phase: start * 2 + j, ...extra(j) };
  });
}

function members(floorAt) {
  const court = KNOTS.flatMap(([x, z, n], k) =>
    ring(floorAt, x, z, n, KNOT.r, k, (j) => ({ kind: j % 2 ? MEDE : PERSIAN, pose: POSE.walk, turn: true })));
  const { x, z } = TREASURY_WEST_HALL;
  const scribes = ring(floorAt, x, z, SCRIBES.n, SCRIBES.r, 0, () => ({ kind: MEDE, pose: POSE.sit, drop: SIT_DROP }));
  const servants = LOOPS.flatMap(({ pts, n }) => Array.from({ length: n }, (_, j) => ({
    loop: pts, u0: j / n, lateral: 0, kind: MEDE, pose: POSE.walk, phase: j * 1.7, load: 'jar',
  })));
  return [...court, ...scribes, ...servants, ...workMembers(floorAt), ...danceMembers(floorAt)];
}

export function buildCourt(group, floorAt) {
  const palette = COLORS.robePalette;
  const paths = new Map();
  const all = members(floorAt).map((f, i) => {
    if (f.loop && !paths.has(f.loop)) paths.set(f.loop, follower(cornerCurve(f.loop.map(([x, z]) => [x, PAVING_Y, z]), { closed: true })));
    return { ...f, path: f.loop && paths.get(f.loop), color: new THREE.Color(palette[(i * 3) % palette.length]) };
  });
  const loads = Object.fromEntries(Object.entries(LOADS).map(([key, l]) => {
    const carriers = all.filter((f) => f.load === key);
    const mesh = new THREE.InstancedMesh(l.geo, new THREE.MeshStandardMaterial({ color: l.color, roughness: 0.9 }), carriers.length);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    carriers.forEach((f, j) => (f.slot = j));
    return [key, mesh];
  }));
  const d = new THREE.Object3D();
  const c = new THREE.Object3D();
  const lift = new THREE.Matrix4();

  /** Place everyone in `crowd` from slot `base`; the caller commits the crowd. */
  function update(elapsed, crowd, base) {
    all.forEach((f, i) => {
      let cycle = 0;
      let u = 0;
      if (f.path) {
        u = (f.u0 + (elapsed * (f.mps ?? WALK.mps)) / f.path.length) % 1;
        cycle = elapsed * (f.cadence ?? WALK.cadence) + f.phase;
        f.path.follow(u, f.lateral, d);
      } else {
        const { x, y, z, yaw } = f.at;
        d.position.set(x, y - (f.drop ?? 0), z);
        d.rotation.set(0, yaw + (f.turn ? Math.sin(elapsed * KNOT.rate + f.phase) * KNOT.turn : 0), 0);
        if (f.rate) cycle = elapsed * f.rate + f.phase;
      }
      d.scale.setScalar(f.scale ?? 1);
      d.updateMatrix();
      crowd.set(base + i, d.matrix, f.kind, cycle, f.color, f.pose);
      const l = f.load && LOADS[f.load];
      if (l) {
        if (l.centred) f.path.follow(u, 0, c).updateMatrix();
        loads[f.load].setMatrixAt(f.slot, lift.makeTranslation(0, l.y, 0).premultiply(l.centred ? c.matrix : d.matrix));
      }
    });
    for (const m of Object.values(loads)) m.instanceMatrix.needsUpdate = true;
  }
  return { count: all.length, update };
}
