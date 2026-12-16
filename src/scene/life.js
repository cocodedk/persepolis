import * as THREE from 'three';
import { COLORS } from '../config/constants.js';
import { createCrowd, PERSIAN, MEDE } from './people/figure.js';

/** The delegations' route: up the Great Stairway, through the Gate, along the avenue to the Hundred Columns. */
const ROUTE_PTS = [
  [-146, 12.24, -152], [-130, 12.24, -152], [-112, 12.56, -152], [-112, 12.28, -139],
  [-112, 12.24, -128], [-20, 12.24, -128], [24, 12.24, -128], [52, 12.24, -110],
  [62, 12.24, -96], [62, 12.24, -88],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

/** Guards: x, y, z, facing. As on the reliefs, they stand at the Gate, stairs and doorways. */
const GUARDS = [
  [-129.4, 12.16, -158.6, -Math.PI / 2], [-129.4, 12.16, -145.4, -Math.PI / 2],
  [-106.0, 12.5, -137.4, 0], [-118.0, 12.5, -137.4, 0],
  [-171, 0.0, -156.5, -Math.PI / 2], [-171, 0.0, -147.5, -Math.PI / 2],
  [-78, 12.16, -124.4, Math.PI], [-62, 12.16, -124.4, Math.PI],
  [48, 12.16, -84.2, Math.PI], [76, 12.16, -84.2, Math.PI],
  [2, 12.16, -8.4, Math.PI], [14, 12.16, -8.4, Math.PI],
];
/** Nine delegations of four: a Persian usher leading, then three delegates, the last two with gifts. */
const GROUPS = 9;
const PER_GROUP = 4;
const SPACING = 0.012;
const LATERAL = [0, -0.8, 0.8, 0];
const SPEED = 0.0036;
/** Strides per second and the gentle bob of a walking figure. */
const CADENCE = 4.4;
const BOB = 0.04;
const FADE = 0.02;
const GUARD_COLORS = [0x8f2f26, 0x1f4e79, 0xb98c34, 0x2f5f55];
const SPEAR = { len: 3.2, r: 0.03, color: 0x5e4229, side: 0.4 };
const SHIELD = { r: 0.45, color: 0xc9a24a };
const GIFT = { w: 0.34, h: 0.3, color: 0xd8b25a, reach: 0.38, y: 1.15 };

export function buildLife(scene) {
  const group = new THREE.Group();
  group.name = 'life';
  group.userData.walkThrough = true;
  scene.add(group);

  const walkers = [];
  for (let g = 0; g < GROUPS; g++) {
    for (let m = 0; m < PER_GROUP; m++) {
      walkers.push({
        p: (g / GROUPS + m * SPACING) % 1,
        lateral: LATERAL[m],
        kind: m === 0 ? PERSIAN : MEDE,
        scale: 0.95 + ((g * 7 + m * 3) % 5) * 0.025,
        phase: g * 1.3 + m * 2.1,
        gift: m >= 2,
        color: new THREE.Color(COLORS.robePalette[(g * 2 + m) % COLORS.robePalette.length]),
      });
    }
  }
  const crowd = createCrowd(group, walkers.length + GUARDS.length);
  const gifts = new THREE.InstancedMesh(
    new THREE.BoxGeometry(GIFT.w, GIFT.h, GIFT.w),
    new THREE.MeshStandardMaterial({ color: GIFT.color, roughness: 0.5, metalness: 0.4 }),
    walkers.length,
  );
  gifts.frustumCulled = false;
  gifts.castShadow = true;
  group.add(gifts);

  // Guards: Persians with spear and shield, standing still
  const d = new THREE.Object3D();
  const spear = new THREE.CylinderGeometry(SPEAR.r, SPEAR.r, SPEAR.len, 5).translate(SPEAR.side, SPEAR.len / 2, 0.1);
  const shield = new THREE.CylinderGeometry(SHIELD.r, SHIELD.r, 0.08, 12).rotateX(Math.PI / 2).translate(-0.35, 1.1, 0.25);
  const spears = new THREE.InstancedMesh(spear, new THREE.MeshStandardMaterial({ color: SPEAR.color, roughness: 0.8 }), GUARDS.length);
  const shields = new THREE.InstancedMesh(shield, new THREE.MeshStandardMaterial({ color: SHIELD.color, roughness: 0.45, metalness: 0.45 }), GUARDS.length);
  GUARDS.forEach(([x, y, z, rotY], i) => {
    d.position.set(x, y, z);
    d.rotation.set(0, rotY, 0);
    d.scale.setScalar(1.04);
    d.updateMatrix();
    crowd.set(walkers.length + i, d.matrix, PERSIAN, 0, new THREE.Color(GUARD_COLORS[i % GUARD_COLORS.length]));
    spears.setMatrixAt(i, d.matrix);
    shields.setMatrixAt(i, d.matrix);
  });
  for (const m of [spears, shields]) {
    m.castShadow = true;
    group.add(m);
  }

  const curve = new THREE.CatmullRomCurve3(ROUTE_PTS, false, 'catmullrom', 0.35);
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const giftAt = new THREE.Matrix4();

  function update(_dt, elapsed) {
    walkers.forEach((f, i) => {
      const p = (f.p + elapsed * SPEED) % 1;
      curve.getPointAt(p, pos);
      curve.getTangentAt(p, tan);
      const len = Math.hypot(tan.x, tan.z) || 1;
      const fade = Math.min(1, p / FADE, (1 - p) / FADE);
      const cycle = elapsed * CADENCE + f.phase;
      d.position.set(pos.x - (tan.z / len) * f.lateral, pos.y + Math.abs(Math.sin(cycle)) * BOB, pos.z + (tan.x / len) * f.lateral);
      d.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
      d.scale.setScalar(Math.max(0.0001, f.scale * fade));
      d.updateMatrix();
      crowd.set(i, d.matrix, f.kind, cycle, f.color);
      if (f.gift) gifts.setMatrixAt(i, giftAt.makeTranslation(0, GIFT.y, GIFT.reach).premultiply(d.matrix));
      else gifts.setMatrixAt(i, hidden);
    });
    crowd.commit();
    gifts.instanceMatrix.needsUpdate = true;
  }
  update(0, 0);
  return { group, update };
}
