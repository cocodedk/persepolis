import * as THREE from 'three';
import { ANIMALS, animalBody } from './animal-shapes.js';

export const ANIMAL_KINDS = Object.keys(ANIMALS);
/** One leg: a unit-long tapered shaft hanging from its pivot, scaled to each kind's leg. */
const LEG_GEO = new THREE.CylinderGeometry(1, 0.75, 1, 6).translate(0, -0.5, 0);
/** How far a leg swings with each stride, radians; diagonal pairs move together (a walk). */
const SWING = 0.35;
/** Fore-left with hind-right, fore-right with hind-left. */
const LEGS = [[-1, 'fore', 1], [1, 'fore', -1], [-1, 'hind', -1], [1, 'hind', 1]];
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });

/** A herd of `count` animals of mixed kinds; place each with set(), then commit() once per frame. */
export function createHerd(group, count) {
  const bodies = ANIMAL_KINDS.map((kind) => {
    const m = new THREE.InstancedMesh(animalBody(kind), mat(ANIMALS[kind].color), count);
    m.castShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  });
  const legs = new THREE.InstancedMesh(LEG_GEO, mat(0xffffff), count * LEGS.length);
  legs.castShadow = true;
  legs.frustumCulled = false;
  group.add(legs);
  const colors = ANIMAL_KINDS.map((k) => new THREE.Color(ANIMALS[k].color));
  const local = new THREE.Matrix4();
  const rot = new THREE.Matrix4();
  const size = new THREE.Matrix4();
  const out = new THREE.Matrix4();

  /** Place animal i: world matrix, kind index into ANIMAL_KINDS, walk cycle angle. */
  function set(i, matrix, kind, cycle = 0) {
    bodies.forEach((m, k) => m.setMatrixAt(i, k === kind ? matrix : HIDDEN));
    const a = ANIMALS[ANIMAL_KINDS[kind]];
    const s = Math.sin(cycle);
    LEGS.forEach(([side, end, swing], j) => {
      local.makeTranslation(side * a.at.x, a.leg.h, a.at[end]);
      local.multiply(rot.makeRotationX(swing * s * SWING));
      local.multiply(size.makeScale(a.leg.r, a.leg.h, a.leg.r));
      legs.setMatrixAt(i * LEGS.length + j, out.multiplyMatrices(matrix, local));
      legs.setColorAt(i * LEGS.length + j, colors[kind]);
    });
  }
  function commit() {
    for (const m of bodies) m.instanceMatrix.needsUpdate = true;
    legs.instanceMatrix.needsUpdate = true;
    legs.instanceColor.needsUpdate = true;
  }
  return { set, commit };
}
