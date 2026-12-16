import * as THREE from 'three';
import { GUARD_PARTS as PARTS } from './guard-geometry.js';

export { PERSIAN, MEDE } from './guard-geometry.js';

const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);
const STRIDE = 0.42;
const FOOT_SLIDE = 0.2;

/** Detailed guard crowd: fluted robes, curled hair and beards, sculpted faces, hats and sleeves. */
export function createGuardCrowd(group, count) {
  const parts = PARTS.map((p) => {
    const material = new THREE.MeshStandardMaterial({
      color: p.tinted ? 0xffffff : p.color,
      roughness: p.roughness ?? 0.8,
      metalness: p.metalness ?? 0,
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
      if (p.swing) local.multiply(rot.makeRotationX(p.swing * s * STRIDE));
      if (p.step) local.multiply(rot.makeTranslation(0, 0, p.step * s * FOOT_SLIDE));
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
