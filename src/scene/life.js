import * as THREE from 'three';
import { COLORS } from '../config/constants.js';

const ROUTE_PTS = [
  new THREE.Vector3(-146, 12.24, -152),
  new THREE.Vector3(-130, 12.24, -152),
  new THREE.Vector3(-112, 12.56, -152),
  new THREE.Vector3(-112, 12.28, -139),
  new THREE.Vector3(-112, 12.24, -128),
  new THREE.Vector3(-20, 12.24, -128),
  new THREE.Vector3(24, 12.24, -128),
  new THREE.Vector3(52, 12.24, -110),
  new THREE.Vector3(62, 12.24, -96),
  new THREE.Vector3(62, 12.24, -88),
];

const GUARDS = [
  [-129.4, 12.16, -158.6, -Math.PI / 2], [-129.4, 12.16, -145.4, -Math.PI / 2],
  [-106.0, 12.5, -137.4, 0], [-118.0, 12.5, -137.4, 0],
  [-171, 0.0, -156.5, -Math.PI / 2], [-171, 0.0, -147.5, -Math.PI / 2],
  [-78, 12.16, -124.4, Math.PI], [-62, 12.16, -124.4, Math.PI],
  [48, 12.16, -84.2, Math.PI], [76, 12.16, -84.2, Math.PI],
  [2, 12.16, -8.4, Math.PI], [14, 12.16, -8.4, Math.PI],
];

function geoSet() {
  const robe = new THREE.CylinderGeometry(0.27, 0.48, 1.58, 6);
  robe.translate(0, 0.79, 0);
  const head = new THREE.SphereGeometry(0.175, 8, 6);
  head.translate(0, 1.74, 0);
  const hat = new THREE.CylinderGeometry(0.17, 0.23, 0.28, 6);
  hat.translate(0, 1.98, 0);
  const spear = new THREE.CylinderGeometry(0.035, 0.035, 3.5, 5);
  spear.translate(0, 1.75, 0);
  const shield = new THREE.CylinderGeometry(0.48, 0.48, 0.1, 10);
  shield.rotateX(Math.PI / 2);
  const gift = new THREE.BoxGeometry(0.36, 0.32, 0.36);
  return { robe, head, hat, spear, shield, gift };
}

export function buildLife(scene) {
  const group = new THREE.Group();
  group.name = 'life';
  group.userData.walkThrough = true;
  scene.add(group);
  const geos = geoSet();

  // ---------- Walking delegations ----------
  const figures = [];
  const groups = 9;
  for (let gi = 0; gi < groups; gi++) {
    const base = gi / groups;
    for (let m = 0; m < 3; m++) {
      figures.push({
        p: (base + m * 0.011) % 1,
        lateral: [-0.85, 0.85, 0.0][m],
        scale: 0.95 + ((gi * 7 + m * 3) % 5) * 0.025,
        phase: gi * 1.3 + m * 2.1,
        gift: m === 2,
        color: COLORS.robePalette[(gi * 2 + m) % COLORS.robePalette.length],
      });
    }
  }
  const count = figures.length;
  const robeMat = new THREE.MeshStandardMaterial({ roughness: 0.86 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xc3936a, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.7, metalness: 0.2 });
  const giftMat = new THREE.MeshStandardMaterial({ color: 0xd8b25a, roughness: 0.5, metalness: 0.4 });
  const robes = new THREE.InstancedMesh(geos.robe, robeMat, count);
  const heads = new THREE.InstancedMesh(geos.head, headMat, count);
  const hats = new THREE.InstancedMesh(geos.hat, hatMat, count);
  const gifts = new THREE.InstancedMesh(geos.gift, giftMat, count);
  figures.forEach((f, i) => robes.setColorAt(i, new THREE.Color(f.color)));
  for (const m of [robes, heads, hats, gifts]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
  }

  // ---------- Static guards ----------
  const gCount = GUARDS.length;
  const gRobes = new THREE.InstancedMesh(geos.robe, robeMat.clone(), gCount);
  const gHeads = new THREE.InstancedMesh(geos.head, headMat, gCount);
  const gHats = new THREE.InstancedMesh(geos.hat, hatMat, gCount);
  const gSpears = new THREE.InstancedMesh(
    geos.spear,
    new THREE.MeshStandardMaterial({ color: 0x5e4229, roughness: 0.8 }),
    gCount
  );
  const gShields = new THREE.InstancedMesh(
    geos.shield,
    new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.45, metalness: 0.45 }),
    gCount
  );
  const dummy = new THREE.Object3D();
  const guardColors = [0x8f2f26, 0x1f4e79, 0xb98c34, 0x2f5f55];
  GUARDS.forEach((gp, i) => {
    const [x, y, z, rotY] = gp;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1.04);
    dummy.updateMatrix();
    gRobes.setMatrixAt(i, dummy.matrix);
    gRobes.setColorAt(i, new THREE.Color(guardColors[i % guardColors.length]));
    gHeads.setMatrixAt(i, dummy.matrix);
    gHats.setMatrixAt(i, dummy.matrix);
    // spear on local right
    const sx = x + Math.cos(rotY) * 0.58;
    const sz = z - Math.sin(rotY) * 0.58;
    dummy.position.set(sx, y, sz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1.04);
    dummy.updateMatrix();
    gSpears.setMatrixAt(i, dummy.matrix);
    // shield for every other guard on the left front
    const lx = x + Math.cos(rotY) * -0.32 + Math.sin(rotY) * 0.38;
    const lz = z + Math.sin(rotY) * 0.32 + Math.cos(rotY) * 0.38;
    dummy.position.set(lx, y + 1.25, lz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(i % 2 === 0 ? 1 : 0.001);
    dummy.updateMatrix();
    gShields.setMatrixAt(i, dummy.matrix);
  });
  for (const m of [gRobes, gHeads, gHats, gSpears, gShields]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
  }

  const curve = new THREE.CatmullRomCurve3(ROUTE_PTS, false, 'catmullrom', 0.35);
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();

  function update(_dt, elapsed) {
    for (let i = 0; i < count; i++) {
      const f = figures[i];
      const p = (f.p + elapsed * 0.0036) % 1;
      curve.getPointAt(p, pos);
      curve.getTangentAt(p, tan);
      const len = Math.hypot(tan.x, tan.z) || 1;
      const nx = -tan.z / len;
      const nz = tan.x / len;
      const fade = Math.min(1, p / 0.02, (1 - p) / 0.02);
      const s = Math.max(0.0001, f.scale * fade);
      const px = pos.x + nx * f.lateral;
      const pz = pos.z + nz * f.lateral;
      const rotY = Math.atan2(tan.x, tan.z);
      const bob = Math.abs(Math.sin(elapsed * 4.4 + f.phase)) * 0.055;
      dummy.position.set(px, pos.y + bob, pz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      robes.setMatrixAt(i, dummy.matrix);
      heads.setMatrixAt(i, dummy.matrix);
      hats.setMatrixAt(i, dummy.matrix);
      if (f.gift) {
        dummy.position.set(
          px + Math.sin(rotY) * 0.42 + Math.cos(rotY) * 0.34,
          pos.y + 1.12 + bob,
          pz + Math.cos(rotY) * 0.42 - Math.sin(rotY) * 0.34
        );
        dummy.updateMatrix();
        gifts.setMatrixAt(i, dummy.matrix);
      } else {
        dummy.position.set(0, -50, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        gifts.setMatrixAt(i, dummy.matrix);
      }
    }
    robes.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    hats.instanceMatrix.needsUpdate = true;
    gifts.instanceMatrix.needsUpdate = true;
  }
  return { group, update };
}
