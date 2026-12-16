import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';

export const PERSIAN = 0;
export const MEDE = 1;
const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const merge = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)), false);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) =>
  new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z);

function tube(a, b, r0, r1, open = false, seg = 10) {
  const start = V(...a);
  const end = V(...b);
  const dir = end.clone().sub(start);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, open);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()));
  g.translate(start.x, start.y, start.z);
  return g;
}

/** Fluted/pleated cloth surface from [y, radius, pleat amplitude] rings. */
function pleated(levels, flutes, seg, zScale, caps = true) {
  const pos = [];
  const uv = [];
  const idx = [];
  const cols = seg + 1;
  for (const { y, r, a = 0 } of levels) {
    for (let j = 0; j <= seg; j++) {
      const t = j / seg;
      const ang = t * TAU;
      const rr = r * (1 + a * Math.cos(flutes * ang));
      pos.push(Math.sin(ang) * rr, y, Math.cos(ang) * rr * zScale);
      uv.push(t * 2, y);
    }
  }
  for (let l = 0; l < levels.length - 1; l++) {
    for (let j = 0; j < seg; j++) {
      const A = l * cols + j, B = A + 1, C = A + cols, D = C + 1;
      idx.push(A, B, C, B, D, C);
    }
  }
  if (caps) {
    for (const [li, up] of [[0, false], [levels.length - 1, true]]) {
      const center = pos.length / 3;
      pos.push(0, levels[li].y, 0);
      uv.push(0.5, levels[li].y);
      for (let j = 0; j < seg; j++) {
        const a = li * cols + j, b = a + 1;
        if (up) idx.push(center, a, b);
        else idx.push(center, b, a);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

const band = (r0, r1, h, y, zScale = 0.74) =>
  new THREE.CylinderGeometry(r0, r1, h, 20, 1, true).scale(1, 1, zScale).translate(0, y, 0);

const ROBE = pleated([
  { y: 0.075, r: 0.335, a: 0.064 }, { y: 0.28, r: 0.30, a: 0.06 },
  { y: 0.56, r: 0.265, a: 0.045 }, { y: 0.86, r: 0.228, a: 0.024 },
  { y: 1.00, r: 0.245, a: 0.01 }, { y: 1.22, r: 0.285, a: 0.004 },
  { y: 1.36, r: 0.255 }, { y: 1.405, r: 0.135 },
], 14, 30, 0.72);
const TUNIC = pleated([
  { y: 0.64, r: 0.265, a: 0.046 }, { y: 0.78, r: 0.24, a: 0.04 },
  { y: 0.91, r: 0.22, a: 0.02 }, { y: 1.04, r: 0.245, a: 0.012 },
  { y: 1.22, r: 0.28, a: 0.005 }, { y: 1.36, r: 0.25 }, { y: 1.405, r: 0.135 },
], 12, 28, 0.72);

/** One arm grips the spear shaft; the other hangs at the side. */
const SPEAR_WRIST = [0.415, 1.035, 0.115];
const SIDE_WRIST = [-0.315, 0.83, 0.06];
const SLEEVES = merge([
  ball(0.245, 1.35, 0, 0.088), ball(-0.245, 1.35, 0, 0.088),
  tube([0.245, 1.35, 0], [0.33, 1.105, 0.055], 0.09, 0.074),
  tube([0.33, 1.105, 0.055], SPEAR_WRIST, 0.074, 0.06),
  tube([-0.245, 1.35, 0], [-0.322, 1.095, 0.025], 0.09, 0.074),
  tube([-0.322, 1.095, 0.025], SIDE_WRIST, 0.074, 0.06),
]);
const SKIN_GEO = merge([
  new THREE.CylinderGeometry(0.075, 0.085, 0.16, 10).translate(0, 1.44, 0),
  ball(0, 1.61, 0.008, 0.115, 0.93, 1.12, 0.98),
  ball(-0.108, 1.60, 0, 0.032), ball(0.108, 1.60, 0, 0.032),
  new THREE.ConeGeometry(0.028, 0.082, 6).rotateX(Math.PI / 2).translate(0, 1.61, 0.12),
  ball(0.43, 1.033, 0.118, 0.054, 0.95, 1.05, 0.95),
  ...[1.004, 1.032, 1.06].map((y) => tube([0.395, y, 0.148], [0.46, y, 0.148], 0.013, 0.011)),
  tube([0.392, 1.068, 0.115], [0.43, 1.086, 0.15], 0.014, 0.011),
  ball(-0.316, 0.803, 0.06, 0.05, 0.95, 1.32, 0.9),
  ...[-0.021, -0.007, 0.007, 0.021].map((dx) =>
    tube([-0.317 + dx * 0.7, 0.80, 0.06], [-0.317 + dx, 0.735, 0.078], 0.011, 0.0085)),
  tube([-0.29, 0.825, 0.07], [-0.276, 0.79, 0.085], 0.013, 0.01),
]);
const DARK = merge([
  ball(0, 1.625, -0.02, 0.122, 1.0, 1.06, 1.0),
  ...Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI + (i - 3) * 0.46;
    return ball(Math.sin(a) * 0.112, 1.53, Math.cos(a) * 0.105 - 0.02, 0.035);
  }),
  new THREE.CylinderGeometry(0.09, 0.07, 0.18, 8).scale(1.08, 1, 0.55).translate(0, 1.47, 0.075),
  ball(-0.07, 1.46, 0.07, 0.04), ball(0.07, 1.46, 0.07, 0.04),
  ...[-0.042, 0, 0.042].flatMap((x) =>
    [1.405, 1.455, 1.505].map((y) => ball(x, y, 0.118, 0.018))),
  ...[-1, 1].flatMap((s) => [
    new THREE.BoxGeometry(0.055, 0.018, 0.025).rotateZ(s * 0.35).translate(s * 0.032, 1.565, 0.112),
    new THREE.BoxGeometry(0.048, 0.012, 0.02).rotateZ(s * 0.18).translate(s * 0.044, 1.655, 0.102),
    ball(s * 0.042, 1.635, 0.111, 0.014, 1, 0.75, 0.5),
  ]),
]);
const HAT_PERSIAN = pleated([
  { y: 1.70, r: 0.132, a: 0.025 }, { y: 1.76, r: 0.14, a: 0.055 },
  { y: 1.84, r: 0.15, a: 0.072 }, { y: 1.92, r: 0.158, a: 0.078 },
  { y: 1.962, r: 0.145, a: 0.04 }, { y: 1.98, r: 0.065 },
], 16, 24, 0.96);
const CAP_MEDE = merge([
  new THREE.SphereGeometry(0.14, 12, 7, 0, TAU, 0, Math.PI * 0.55).scale(1, 1.22, 1.05).translate(0, 1.69, 0),
  ball(0, 1.875, -0.01, 0.038),
  new THREE.BoxGeometry(0.24, 0.18, 0.045).rotateX(-0.18).translate(0, 1.62, -0.1),
]);

const cuffs = [
  tube([0.386, 1.06, 0.095], SPEAR_WRIST, 0.067, 0.061, true),
  tube([-0.316, 0.856, 0.052], SIDE_WRIST, 0.065, 0.059, true),
];
const TRIM_PERSIAN = merge([
  band(0.252, 0.258, 0.086, 0.915), band(0.342, 0.346, 0.06, 0.12),
  band(0.145, 0.135, 0.05, 1.405, 0.82), band(0.143, 0.137, 0.034, 1.724, 0.96),
  new THREE.BoxGeometry(0.07, 0.07, 0.035).translate(0, 0.905, 0.205),
  new THREE.BoxGeometry(0.045, 0.24, 0.025).rotateZ(0.08).translate(-0.04, 0.79, 0.195),
  new THREE.BoxGeometry(0.045, 0.21, 0.025).rotateZ(-0.08).translate(0.04, 0.8, 0.195),
  ...cuffs,
]);
const TRIM_MEDE = merge([
  band(0.238, 0.244, 0.08, 0.92), band(0.262, 0.266, 0.055, 0.68),
  band(0.145, 0.135, 0.05, 1.405, 0.82),
  new THREE.BoxGeometry(0.065, 0.065, 0.035).translate(0, 0.91, 0.185),
  ...cuffs,
]);
const TROUSER_LEG = pleated([
  { y: -0.82, r: 0.068, a: 0.02 }, { y: -0.64, r: 0.08, a: 0.03 },
  { y: -0.38, r: 0.094, a: 0.038 }, { y: -0.12, r: 0.10, a: 0.024 },
  { y: 0, r: 0.06 },
], 8, 16, 0.86);
const FOOT = merge([
  new THREE.BoxGeometry(0.12, 0.04, 0.26).translate(0, 0.02, 0.055),
  ball(0, 0.062, 0.145, 0.064, 1, 0.76, 1.38),
  new THREE.BoxGeometry(0.112, 0.056, 0.13).translate(0, 0.062, 0.0),
  new THREE.BoxGeometry(0.118, 0.016, 0.035).translate(0, 0.084, 0.055),
  new THREE.CylinderGeometry(0.072, 0.08, 0.11, 10).translate(0, 0.095, -0.025),
]);

const SKIN_COLOR = 0xb6805a;
const HAIR = 0x201813;
const GOLD = 0xb98d45;
const FELT = 0x7a5536;
const TROUSERS = 0x4f4033;
const SHOES = 0x3a2a1c;

const PARTS = [
  { key: 'robe', geo: ROBE, tinted: true, roughness: 0.74, kinds: [PERSIAN] },
  { key: 'tunic', geo: TUNIC, tinted: true, roughness: 0.76, kinds: [MEDE] },
  { key: 'sleeves', geo: SLEEVES, tinted: true, roughness: 0.78, kinds: [PERSIAN, MEDE] },
  { key: 'skin', geo: SKIN_GEO, color: SKIN_COLOR, roughness: 0.72, kinds: [PERSIAN, MEDE] },
  { key: 'dark', geo: DARK, color: HAIR, roughness: 0.82, kinds: [PERSIAN, MEDE] },
  { key: 'hat', geo: HAT_PERSIAN, color: 0xd2ad60, roughness: 0.5, metalness: 0.28, kinds: [PERSIAN] },
  { key: 'cap', geo: CAP_MEDE, color: FELT, roughness: 0.9, kinds: [MEDE] },
  { key: 'trimP', geo: TRIM_PERSIAN, color: GOLD, roughness: 0.5, metalness: 0.35, kinds: [PERSIAN] },
  { key: 'trimM', geo: TRIM_MEDE, color: GOLD, roughness: 0.5, metalness: 0.35, kinds: [MEDE] },
  { key: 'legL', geo: TROUSER_LEG, color: TROUSERS, roughness: 0.9, kinds: [MEDE], pivot: [-0.105, 0.91, 0], swing: 1 },
  { key: 'legR', geo: TROUSER_LEG, color: TROUSERS, roughness: 0.9, kinds: [MEDE], pivot: [0.105, 0.91, 0], swing: -1 },
  { key: 'footL', geo: FOOT, color: SHOES, roughness: 0.85, kinds: [PERSIAN, MEDE], pivot: [-0.105, 0, 0], step: 1 },
  { key: 'footR', geo: FOOT, color: SHOES, roughness: 0.85, kinds: [PERSIAN, MEDE], pivot: [0.105, 0, 0], step: -1 },
];
export { PARTS as GUARD_PARTS, merge as mergeGuardGeos };
