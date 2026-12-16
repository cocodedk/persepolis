import * as THREE from 'three';
import { seededRng } from '../lib/math.js';
import { TERRACE } from '../config/constants.js';
import { hillHeight } from './terrain.js';
import { cypressGeometry, planeGeometry, palmGeometry } from './nature/tree-shapes.js';
import { riverX, RIVER_HALF_W } from './nature/river.js';

/** Plain trees keep this far from the river's banks and off the stair apron and the processional road. */
const RIVER_CLEAR = 6;
const APRON = { x0: -250, x1: -162, z0: -208, z1: -96 };
const ROAD_CLEAR = 28;
/** The plain west of the terrace's eastern edge; the hill begins beyond it. */
const PLAIN = { x0: -520, x1: 130, z0: -470, z1: 490 };
const TERRACE_BOX = { x0: -170, x1: 140, z0: -242, z1: 242 };
const COUNTS = { cypress: 130, palm: 40, riverPlanes: 46 };
/** The river's plane trees run this far past the plain at each end. */
const RIVER_REACH = 200;
/** Each tree's shade varies by up to this much either side of its base colour. */
const TINT = 0.12;
const BED_COLOR = 0x5f7548;
const BED_H = 0.35;

const groundY = (x, z) => (x > TERRACE.halfWidth ? hillHeight(x, z) : 0);
const inBox = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
const onRoad = (x, z) => Math.abs(z + 232 - 0.72 * (x + 254)) < ROAD_CLEAR && x > -330 && x < -140;
const inRiver = (x, z) => Math.abs(x - riverX(z)) < RIVER_HALF_W + RIVER_CLEAR;
const clear = (x, z) => !inBox(TERRACE_BOX, x, z) && !inBox(APRON, x, z) && !onRoad(x, z) && !inRiver(x, z);

/** Trees on the terrace: avenues by the Gate and Apadana, the gardens of the southern courts. */
const TERRACE_CYPRESS = [
  [-136, -140, 0.62], [-136, -164, 0.62], [-46, -136, 0.66], [-94, -136, 0.66],
  [-126, -22, 0.68], [-126, 34, 0.68], [-40, 62, 0.62], [36, 26, 0.62],
  [32, 116, 0.64], [60, 116, 0.64], [-58, 146, 0.62], [-58, 182, 0.62],
  [112, 118, 0.66], [48, 206, 0.64],
];
/** x, z, scale and, where the palm stands on a raised floor, its height. */
const TERRACE_PALMS = [[-118, -132, 0.6], [-24, -132, 0.6], [4, 144, 0.62, 12.8], [-48, 128, 0.58], [100, 206, 0.64]];
/** Garden beds: x, z, width, depth, floor height. */
const BEDS = [[-24, 156, 20, 22, 12.8], [-70, -140, 30, 5, 12.16]];

function scatter(rng, count, [lo, hi]) {
  const out = [];
  for (let guard = 0; out.length < count && guard < count * 10; guard++) {
    const x = PLAIN.x0 + rng() * (PLAIN.x1 - PLAIN.x0);
    const z = PLAIN.z0 + rng() * (PLAIN.z1 - PLAIN.z0);
    if (clear(x, z)) out.push([x, groundY(x, z), z, lo + rng() * (hi - lo)]);
  }
  return out;
}

function plant(group, geo, spots, rng) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  spots.forEach(([x, y, z, s], i) => {
    d.position.set(x, y, z);
    d.rotation.set(0, rng() * Math.PI * 2, 0);
    d.scale.set(s * (0.9 + rng() * 0.2), s, s * (0.9 + rng() * 0.2));
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
    mesh.setColorAt(i, c.setScalar(1 - TINT + rng() * 2 * TINT));
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

export function addVegetation(scene) {
  const group = new THREE.Group();
  group.name = 'vegetation';
  scene.add(group);
  const rng = seededRng(77);
  const top = TERRACE.topY;

  const cypress = scatter(rng, COUNTS.cypress, [0.5, 1]);
  for (const [x, z, s] of TERRACE_CYPRESS) cypress.push([x, top, z, s]);
  plant(group, cypressGeometry(), cypress, rng);

  const palms = scatter(rng, COUNTS.palm, [0.55, 0.9]);
  for (const [x, z, s, y = top] of TERRACE_PALMS) palms.push([x, y, z, s]);
  plant(group, palmGeometry(), palms, rng);

  // Plane trees in a broken line along both banks of the Pulvar
  const planes = [];
  const span = PLAIN.z1 - PLAIN.z0 + 2 * RIVER_REACH;
  for (let i = 0; i < COUNTS.riverPlanes; i++) {
    const z = PLAIN.z0 - RIVER_REACH + (i * span) / COUNTS.riverPlanes + rng() * 12;
    const side = i % 2 ? 1 : -1;
    planes.push([riverX(z) + side * (RIVER_HALF_W + 3 + rng() * 6), 0, z, 0.7 + rng() * 0.4]);
  }
  plant(group, planeGeometry(), planes, rng);

  const bedMat = new THREE.MeshStandardMaterial({ color: BED_COLOR, roughness: 1 });
  for (const [x, z, w, d, y] of BEDS) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(w, BED_H, d), bedMat);
    bed.position.set(x, y + BED_H / 2, z);
    bed.receiveShadow = true;
    group.add(bed);
  }
  return group;
}
