import * as THREE from 'three';
import { COLORS } from '../config/constants.js';
import { createCrowd, PERSIAN, MEDE } from './people/figure.js';
import { buildGuards } from './people/guards.js';
import { floorFinder } from './interior/furnish.js';

/** Terrace walking height (paving top) and the Hundred Columns hall floor (platform plus red floor). */
const TERRACE_Y = 12.24;
const HALL_Y = 13.52;
/** After the Great Stairway: through the Gate, along the avenue, up the hall's north stair and in at its west grand doorway. */
const TERRACE_ROUTE = [
  [-130, TERRACE_Y, -152], [-112, 12.56, -152], [-112, 12.28, -139], [-112, TERRACE_Y, -128],
  [-20, TERRACE_Y, -128], [24, TERRACE_Y, -128], [52, TERRACE_Y, -110], [52, TERRACE_Y, -86],
  [52, HALL_Y, -80], [52, HALL_Y, -64], [52, HALL_Y, -60.5],
];
/** Metres over which a delegate fades in on the plain and out inside the hall's doorway. */
const FADE_M = 4;
/** Metres between the points pinned to each straight leg next to a route corner (two each side), so the spline cannot sag or overshoot off a flight's slope. */
const CORNER_M = 1;

/** The whole route: from the stairway's forecourt on the plain, up its north flights and landings (the stairway's own walking line) to the top landing's edge, then up onto the terrace paving and across it. */
function routeCurve(scene) {
  const stair = scene.getObjectByName('GreatStairway').userData.createGreatStairwayConfig;
  const edge = stair.x.terraceEdgeX;
  const north = stair.routes.find((r) => r.id === 'north').points.filter(([x]) => x <= edge);
  const plain = [stair.groundApproach.x0, stair.groundY, stair.z.zC];
  const onTerrace = [edge + CORNER_M, TERRACE_Y, stair.z.zC];
  const raw = [plain, ...north, onTerrace, ...TERRACE_ROUTE].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const lastStair = north.length;
  /** A point m metres from b towards a; on a stairway flight it rides half a riser up, so feet sit on the treads, not in the risers' corners. */
  const pin = (b, a, i, j, m) => {
    const q = b.clone().lerp(a, m / b.distanceTo(a));
    if (a.y !== b.y && Math.max(i, j) <= lastStair) q.y += stair.riser / 2;
    return q;
  };
  const PINS = [CORNER_M, 2 * CORNER_M];
  const pts = [raw[0]];
  for (let i = 1; i < raw.length - 1; i++) {
    const [a, b, c] = [raw[i - 1], raw[i], raw[i + 1]];
    if (b.distanceTo(a) > 4 * CORNER_M) pts.push(...PINS.map((m) => pin(b, a, i, i - 1, m)).toReversed());
    pts.push(b);
    if (b.distanceTo(c) > 4 * CORNER_M) pts.push(...PINS.map((m) => pin(b, c, i, i + 1, m)));
  }
  pts.push(raw[raw.length - 1]);
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
}

/** Nine delegations of four: a Persian usher leading, then three delegates, the last two with gifts. */
const GROUPS = 9;
const PER_GROUP = 4;
/** Metres between delegates of one group, and walking speed in metres per second. */
const SPACING_M = 3.1;
const LATERAL = [0, -0.8, 0.8, 0];
const WALK_MPS = 0.93;
/** Each walker's height varies in five steps of `step` from `min`; their strides are offset by group and place. */
const SIZE = { min: 0.95, step: 0.025, steps: 5 };
const STRIDE_OFFSET = { group: 1.3, member: 2.1 };
/** Strides per second and the gentle bob of a walking figure. */
const CADENCE = 4.4;
const BOB = 0.04;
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
        offset: (PER_GROUP - 1 - m) * SPACING_M, // the usher (m = 0) furthest along the route
        g,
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
  const curve = routeCurve(scene);
  const length = curve.getLength();
  const fadeSpan = FADE_M / length;
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const giftAt = new THREE.Matrix4();

  function update(_dt, elapsed) {
    walkers.forEach((f, i) => {
      const p = (f.g / GROUPS + (f.offset + elapsed * WALK_MPS) / length) % 1;
      curve.getPointAt(p, pos);
      curve.getTangentAt(p, tan);
      const len = Math.hypot(tan.x, tan.z) || 1;
      const fade = Math.min(1, p / fadeSpan, (1 - p) / fadeSpan);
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
