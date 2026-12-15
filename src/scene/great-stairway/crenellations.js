import * as THREE from 'three';
import { makeMerlonGeometry } from './merlon.js';

export function buildCrenellations(group, cfg, mats, runs) {
  // Shahbazi (Iranica) places the battlement on the stairway's outer edge only;
  // no source we hold attests merlons on the inner spine wall, so it stays plain.
  const eligible = runs.filter((r) => r.kind !== 'flight-east' && r.kind !== 'spine');
  if (!cfg.enableCrenellations || eligible.length === 0) {
    group.userData.merlonCount = 0;
    return null;
  }
  const { geometry, heightAboveBase, baseWidth } = makeMerlonGeometry(
    cfg.parapetThickness,
    cfg.recessDepth
  );
  const matrices = [];
  const dummy = new THREE.Object3D();
  for (const run of eligible) {
    const len = Math.abs(run.to - run.from);
    if (len < 0.8) continue;
    const count = Math.max(1, Math.floor(len / cfg.merlonSpacing));
    const yaw = Math.atan2(run.normal[0], run.normal[1]);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const s = run.from + (run.to - run.from) * t;
      const top = run.topAt(s);
      // On sloped parapets the horizontal merlon base is sunk just enough
      // that its downhill edge still meets the sloping wall top.
      const a = Math.max(run.from, Math.min(run.to, s - 0.25));
      const b = Math.max(run.from, Math.min(run.to, s + 0.25));
      const slope = b === a ? 0 : Math.abs(run.topAt(b) - run.topAt(a)) / Math.abs(b - a);
      const y = top - slope * (baseWidth / 2) - 0.02;
      if (run.axis === 'z') dummy.position.set(run.fixed, y, s);
      else dummy.position.set(s, y, run.fixed);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
    }
  }
  if (matrices.length === 0) {
    group.userData.merlonCount = 0;
    return null;
  }
  const mesh = new THREE.InstancedMesh(geometry, mats.trim, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'FourSteppedCrenellations';
  group.add(mesh);
  group.userData.merlonCount = matrices.length;
  group.userData.heightAboveBase = heightAboveBase;
  group.userData.baseWidth = baseWidth;
  group.userData.recessDepth = Math.min(cfg.recessDepth, cfg.parapetThickness * 0.45);
  group.userData.runs = eligible.map((r) => r.id);
  return mesh;
}
