import * as THREE from 'three';
import { GUARD_PARTS as PARTS, PERSIAN, MEDE } from './guard-geometry.js';
import { LEG_LEN } from './guard-body.js';

export { PERSIAN, MEDE };

const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);
/** How far a leg swings with each stride, radians; the long robe takes a shorter step. */
const STRIDE = { [PERSIAN]: 0.24, [MEDE]: 0.42 };

/** Detailed guard crowd: fluted robes, curled hair and beards, sculpted faces, hats and sleeves. */
export function createGuardCrowd(group, count) {
  const parts = PARTS.map((p) => {
    const material = new THREE.MeshStandardMaterial({
      color: p.tinted ? 0xffffff : p.color,
      roughness: p.roughness ?? 0.8,
      metalness: p.metalness ?? 0,
      side: p.double ? THREE.DoubleSide : THREE.FrontSide,
    });
    const mesh = new THREE.InstancedMesh(p.geo, material, count);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { ...p, mesh };
  });
  const local = new THREE.Matrix4();
  const rot = new THREE.Matrix4();
  const out = new THREE.Matrix4();
  function set(i, matrix, kind, cycle = 0, color = null) {
    const s = Math.sin(cycle);
    for (const p of parts) {
      if (!p.kinds.includes(kind)) {
        p.mesh.setMatrixAt(i, HIDDEN);
        continue;
      }
      local.identity();
      if (p.pivot) local.makeTranslation(...p.pivot);
      const angle = p.swing ? p.swing * s * STRIDE[kind] : 0;
      // A leg's lower end moves to z = -length * sin(angle); its foot goes with it
      if (p.foot) local.multiply(rot.makeTranslation(0, 0, -LEG_LEN * Math.sin(angle)));
      else if (angle) local.multiply(rot.makeRotationX(angle));
      out.multiplyMatrices(matrix, local);
      p.mesh.setMatrixAt(i, out);
      if (p.tinted && color !== null) p.mesh.setColorAt(i, color);
    }
  }
  function commit() {
    for (const p of parts) {
      p.mesh.instanceMatrix.needsUpdate = true;
      if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true;
    }
  }
  return { set, commit };
}
