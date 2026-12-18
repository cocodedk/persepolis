import * as THREE from 'three';
import { COLORS } from '../config/constants.js';
import { createCrowd, PERSIAN, MEDE } from './people/figure.js';
import { buildGuards } from './people/guards.js';
import { floorFinder } from './interior/furnish.js';
import { cornerCurve, follower, CORNER_M } from './people/paths.js';
import { createHerd, ANIMAL_KINDS } from './people/animals.js';
import { buildCourt } from './people/court.js';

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
/** The whole route: from the stairway's forecourt on the plain, up its north flights and landings (the stairway's own walking line) to the top landing's edge, then up onto the terrace paving and across it. */
function routeCurve(scene) {
  const stair = scene.getObjectByName('GreatStairway').userData.createGreatStairwayConfig;
  const edge = stair.x.terraceEdgeX;
  const north = stair.routes.find((r) => r.id === 'north').points.filter(([x]) => x <= edge);
  const plain = [stair.groundApproach.x0, stair.groundY, stair.z.zC];
  const onTerrace = [edge + CORNER_M, TERRACE_Y, stair.z.zC];
  const raw = [plain, ...north, onTerrace, ...TERRACE_ROUTE];
  const lastStair = north.length;
  // On a stairway flight the pins ride half a riser up, so feet sit on the treads, not in the risers' corners
  return cornerCurve(raw, { lift: (i, j) => (Math.max(i, j) <= lastStair ? stair.riser / 2 : 0) });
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
/** Every `every`th delegation leads a tribute animal `behind` metres after its last delegate, at `cadence` strides a second. */
const LED = { every: 2, behind: 3.6, cadence: 3.2 };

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
  const led = [];
  for (let g = 0; g < GROUPS; g += LED.every) led.push({ g, kind: led.length % ANIMAL_KINDS.length, phase: g * STRIDE_OFFSET.group });
  const herd = createHerd(group, led.length);
  const floorAt = floorFinder(scene);
  const court = buildCourt(group, floorAt);
  // The delegates take the first slots of one crowd, the court the rest
  const crowd = createCrowd(group, walkers.length + court.count);
  const gifts = new THREE.InstancedMesh(
    new THREE.BoxGeometry(GIFT.w, GIFT.h, GIFT.w),
    new THREE.MeshStandardMaterial({ color: GIFT.color, roughness: 0.5, metalness: 0.4 }),
    walkers.length,
  );
  gifts.frustumCulled = false;
  gifts.castShadow = true;
  group.add(gifts);

  const d = new THREE.Object3D();
  const { length, follow } = follower(routeCurve(scene));
  const fadeSpan = FADE_M / length;
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const giftAt = new THREE.Matrix4();

  /** Place `d` at `offset` metres along delegation g's walk, faded at the route's ends; returns the route fraction. */
  function place(g, offset, lateral, scale, elapsed) {
    const p = (((g / GROUPS + (offset + elapsed * WALK_MPS) / length) % 1) + 1) % 1;
    const fade = Math.min(1, p / fadeSpan, (1 - p) / fadeSpan);
    follow(p, lateral, d);
    d.scale.setScalar(Math.max(0.0001, scale * fade));
  }

  function update(_dt, elapsed) {
    led.forEach((a, i) => {
      place(a.g, -LED.behind, 0, 1, elapsed);
      d.updateMatrix();
      herd.set(i, d.matrix, a.kind, elapsed * LED.cadence + a.phase);
    });
    herd.commit();
    walkers.forEach((f, i) => {
      const cycle = elapsed * CADENCE + f.phase;
      place(f.g, f.offset, f.lateral, f.scale, elapsed);
      d.position.y += Math.abs(Math.sin(cycle)) * BOB;
      d.updateMatrix();
      crowd.set(i, d.matrix, f.kind, cycle, f.color);
      if (f.gift) gifts.setMatrixAt(i, giftAt.makeTranslation(0, GIFT.y, GIFT.reach).premultiply(d.matrix));
      else gifts.setMatrixAt(i, hidden);
    });
    court.update(elapsed, crowd, walkers.length);
    crowd.commit();
    gifts.instanceMatrix.needsUpdate = true;
  }
  const guards = buildGuards(scene, floorAt);
  update(0, 0);
  return { group, update: (dt, elapsed) => (update(dt, elapsed), guards.update(elapsed)) };
}
