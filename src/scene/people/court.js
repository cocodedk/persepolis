import * as THREE from 'three';
import { COLORS } from '../../config/constants.js';
import { createCrowd, PERSIAN, MEDE, SIT_DROP } from './figure.js';
import { cornerCurve, follower } from './paths.js';
import { TREASURY_WEST_HALL } from '../interior/furnish.js';
import { PAVING_Y } from './guards.js';

/**
 * The court at its daily round: courtiers talking in small knots in the porticoes and
 * courts, servants carrying jars on their heads between the palaces, and scribes seated
 * at the Treasury's heap of clay tablets. Imagined, as the site leaves no record of it.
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
/** A clay jar carried on the head. */
const JAR = { r: 0.13, h: 0.34, y: 1.85, color: 0xa0522d };
/** Scribes seated round the tablet heap, `r` metres out. */
const SCRIBES = { n: 3, r: 2.2 };

export function buildCourt(group, floorAt) {
  const people = [];
  const palette = COLORS.robePalette;
  KNOTS.forEach(([x, z, n], k) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + k;
      const px = x + Math.sin(a) * KNOT.r;
      const pz = z + Math.cos(a) * KNOT.r;
      people.push({ x: px, y: floorAt(px, pz), z: pz, yaw: a + Math.PI, kind: j % 2 ? MEDE : PERSIAN, phase: k * 2 + j });
    }
  });
  const walks = LOOPS.map(({ pts, n }) => {
    const path = follower(cornerCurve(pts.map(([x, z]) => [x, PAVING_Y, z]), { closed: true }));
    return Array.from({ length: n }, (_, j) => ({ path, u0: j / n, kind: MEDE, phase: j * 1.7, jar: true }));
  }).flat();
  for (let j = 0; j < SCRIBES.n; j++) {
    const a = (j / SCRIBES.n) * Math.PI * 2;
    const { x, z } = TREASURY_WEST_HALL;
    const px = x + Math.sin(a) * SCRIBES.r;
    const pz = z + Math.cos(a) * SCRIBES.r;
    people.push({ x: px, y: floorAt(px, pz) - SIT_DROP, z: pz, yaw: a + Math.PI, kind: MEDE, phase: j, sitting: true });
  }
  const all = [...people, ...walks];
  all.forEach((f, i) => (f.color = new THREE.Color(palette[(i * 3) % palette.length])));

  const crowd = createCrowd(group, all.length);
  const jars = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(JAR.r * 0.6, JAR.r, JAR.h, 10).translate(0, JAR.h / 2, 0),
    new THREE.MeshStandardMaterial({ color: JAR.color, roughness: 0.9 }),
    walks.length,
  );
  jars.castShadow = true;
  jars.frustumCulled = false;
  group.add(jars);
  const d = new THREE.Object3D();
  const jarAt = new THREE.Matrix4().makeTranslation(0, JAR.y, 0);
  const out = new THREE.Matrix4();

  return function update(elapsed) {
    people.forEach((f, i) => {
      d.position.set(f.x, f.y, f.z);
      d.rotation.set(0, f.yaw + (f.sitting ? 0 : Math.sin(elapsed * KNOT.rate + f.phase) * KNOT.turn), 0);
      d.updateMatrix();
      crowd.set(i, d.matrix, f.kind, 0, f.color, f.sitting);
    });
    walks.forEach((f, j) => {
      f.path.follow((f.u0 + (elapsed * WALK.mps) / f.path.length) % 1, 0, d);
      d.updateMatrix();
      crowd.set(people.length + j, d.matrix, f.kind, elapsed * WALK.cadence + f.phase, f.color);
      jars.setMatrixAt(j, out.multiplyMatrices(d.matrix, jarAt));
    });
    crowd.commit();
    jars.instanceMatrix.needsUpdate = true;
  };
}
