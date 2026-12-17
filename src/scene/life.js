import * as THREE from 'three';
import { COLORS } from '../config/constants.js';
import { createCrowd, PERSIAN, MEDE } from './people/figure.js';
import { buildGuards } from './people/guards.js';
import { floorFinder } from './interior/furnish.js';

/** The delegations' route: up the Great Stairway, through the Gate, along the avenue to the Hundred Columns. */
const ROUTE_PTS = [
  [-146, 12.24, -152], [-130, 12.24, -152], [-112, 12.56, -152], [-112, 12.28, -139],
  [-112, 12.24, -128], [-20, 12.24, -128], [24, 12.24, -128], [52, 12.24, -110],
  [62, 12.24, -96], [62, 12.24, -88],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

/** Nine delegations of four: a Persian usher leading, then three delegates, the last two with gifts. */
const GROUPS = 9;
const PER_GROUP = 4;
const SPACING = 0.012;
const LATERAL = [0, -0.8, 0.8, 0];
/** Each walker's height varies in five steps of `step` from `min`; their strides are offset by group and place. */
const SIZE = { min: 0.95, step: 0.025, steps: 5 };
const STRIDE_OFFSET = { group: 1.3, member: 2.1 };
const SPEED = 0.0036;
/** Strides per second and the gentle bob of a walking figure. */
const CADENCE = 4.4;
const BOB = 0.04;
const FADE = 0.02;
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
        p: (g / GROUPS + (PER_GROUP - 1 - m) * SPACING) % 1,
        lateral: LATERAL[m],
        kind: m === 0 ? PERSIAN : MEDE,
        scale: SIZE.min + ((g * 7 + m * 3) % SIZE.steps) * SIZE.step,
        phase: g * STRIDE_OFFSET.group + m * STRIDE_OFFSET.member,
        gift: m >= 2,
        color: new THREE.Color(COLORS.robePalette[(g * 2 + m) % COLORS.robePalette.length]),
      });
    }
  }
  const crowd = createCrowd(group, walkers.length);
  const gifts = new THREE.InstancedMesh(
    new THREE.BoxGeometry(GIFT.w, GIFT.h, GIFT.w),
    new THREE.MeshStandardMaterial({ color: GIFT.color, roughness: 0.5, metalness: 0.4 }),
    walkers.length,
  );
  gifts.frustumCulled = false;
  gifts.castShadow = true;
  group.add(gifts);

  const d = new THREE.Object3D();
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
  const guards = buildGuards(scene, floorFinder(scene));
  update(0, 0);
  return { group, update: (dt, elapsed) => (update(dt, elapsed), guards.update(elapsed)) };
}
