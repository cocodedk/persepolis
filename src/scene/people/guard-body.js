import * as THREE from 'three';
import { V, merge, ball, tube, pleated, band, CURL_SEG } from './guard-shapes.js';
import {
  GRIP_HIGH, GRIP_LOW, SHAFT_R, SHOULDER_L, SHOULDER_R, ELBOW_R,
  ELBOW_L_PERSIAN, ELBOW_L_MEDE, SHIELD_FIST, gripAt,
} from './guard-pose.js';

/** Pleats need about four samples each to read as ridges rather than facets. */
const SAMPLES_PER_PLEAT = 4;
const ROBE_PLEATS = 14;
const TUNIC_PLEATS = 12;
const TROUSER_PLEATS = 8;
const COLLAR_Y = 1.405;
/** Hip pivot of the legs, and the length from hip to ankle. */
export const HIP_Y = 0.91;
export const HIP_X = 0.105;
export const LEG_LEN = 0.82;

export const ROBE = pleated([
  { y: 0.075, r: 0.335, a: 0.064 }, { y: 0.28, r: 0.30, a: 0.06 },
  { y: 0.56, r: 0.265, a: 0.045 }, { y: 0.86, r: 0.228, a: 0.024 },
  { y: 1.00, r: 0.245, a: 0.01 }, { y: 1.22, r: 0.285, a: 0.004 },
  { y: 1.36, r: 0.255 }, { y: COLLAR_Y, r: 0.135 },
], ROBE_PLEATS, ROBE_PLEATS * SAMPLES_PER_PLEAT, 0.72);
export const TUNIC = pleated([
  { y: 0.64, r: 0.265, a: 0.046 }, { y: 0.78, r: 0.24, a: 0.04 },
  { y: 0.91, r: 0.22, a: 0.02 }, { y: 1.04, r: 0.245, a: 0.012 },
  { y: 1.22, r: 0.28, a: 0.005 }, { y: 1.36, r: 0.25 }, { y: COLLAR_Y, r: 0.135 },
], TUNIC_PLEATS, TUNIC_PLEATS * SAMPLES_PER_PLEAT, 0.72);

/** How far a wide sleeve's lower edge hangs below the forearm at the wrist, as a multiple of its radius. */
const SLEEVE_DROOP = 1.0;
const WRIST_BACK = 0.075;
const wristFor = (grip, elbow) => {
  const g = V(...grip);
  return g.clone().add(V(...elbow).sub(g).normalize().multiplyScalar(WRIST_BACK)).toArray();
};

/** A wide court-robe sleeve: it flares toward the wrist and its lower side hangs in a deep fold. */
function wideForearm(elbow, wrist) {
  const g = tube(elbow, wrist, 0.075, 0.115, true, 14);
  const a = V(...elbow);
  const axis = V(...wrist).sub(a);
  const len2 = axis.lengthSq();
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const t = Math.min(1, Math.max(0, v.clone().sub(a).dot(axis) / len2));
    const dy = v.y - (a.y + axis.y * t);
    if (dy < 0) p.setY(i, v.y + dy * SLEEVE_DROOP * t);
  }
  g.computeVertexNormals();
  return g;
}

function arm(shoulder, elbow, wrist, wide) {
  return [
    ball(...shoulder, 0.07),
    tube(shoulder, elbow, wide ? 0.085 : 0.078, 0.068),
    ball(...elbow, 0.068),
    wide ? wideForearm(elbow, wrist) : tube(elbow, wrist, 0.066, 0.056),
  ];
}

/** A fist closed round the spear shaft: palm on the wrist side, four fingers and a thumb wrapped round. */
function fist(grip, elbow) {
  const [x, y, z] = grip;
  const back = V(elbow[0] - x, 0, elbow[2] - z).normalize();
  const turn = -Math.PI / 4 - Math.atan2(back.z, back.x);
  const finger = (dy) => new THREE.TorusGeometry(SHAFT_R + 0.011, 0.011, 4, 6, Math.PI * 1.5)
    .rotateX(Math.PI / 2).rotateY(turn).translate(x, y + dy, z);
  return [
    ball(x + back.x * 0.04, y, z + back.z * 0.04, 0.04, 0.8, 1.15, 0.8, CURL_SEG),
    ...[-0.033, -0.011, 0.011, 0.033].map(finger),
  ];
}

const R_GRIP = gripAt(GRIP_HIGH);
const L_GRIP = gripAt(GRIP_LOW);
const WRIST_R = wristFor(R_GRIP, ELBOW_R);
const WRIST_L_PERSIAN = wristFor(L_GRIP, ELBOW_L_PERSIAN);
const WRIST_L_MEDE = wristFor(SHIELD_FIST, ELBOW_L_MEDE);

export const SLEEVES_PERSIAN = merge([
  ...arm(SHOULDER_R, ELBOW_R, WRIST_R, true),
  ...arm(SHOULDER_L, ELBOW_L_PERSIAN, WRIST_L_PERSIAN, true),
]);
export const SLEEVES_MEDE = merge([
  ...arm(SHOULDER_R, ELBOW_R, WRIST_R, false),
  ...arm(SHOULDER_L, ELBOW_L_MEDE, WRIST_L_MEDE, false),
]);
export const HANDS_PERSIAN = [...fist(R_GRIP, ELBOW_R), ...fist(L_GRIP, ELBOW_L_PERSIAN)];
export const HANDS_MEDE = [...fist(R_GRIP, ELBOW_R), ball(...SHIELD_FIST, 0.045, 1, 1.1, 0.9)];

const cuff = (wrist, elbow) => tube(wristFor(wrist, elbow), wrist, 0.064, 0.06, true);
export const TRIM_PERSIAN = merge([
  band(0.252, 0.258, 0.086, 0.915), band(0.342, 0.346, 0.06, 0.12),
  band(0.145, 0.135, 0.05, COLLAR_Y, 0.82), band(0.124, 0.12, 0.03, 1.715, 0.96),
  new THREE.BoxGeometry(0.07, 0.07, 0.035).translate(0, 0.905, 0.205),
  new THREE.BoxGeometry(0.045, 0.24, 0.025).rotateZ(0.08).translate(-0.04, 0.79, 0.195),
  new THREE.BoxGeometry(0.045, 0.21, 0.025).rotateZ(-0.08).translate(0.04, 0.8, 0.195),
]);
export const TRIM_MEDE = merge([
  band(0.238, 0.244, 0.08, 0.92), band(0.262, 0.266, 0.055, 0.68),
  band(0.145, 0.135, 0.05, COLLAR_Y, 0.82),
  new THREE.BoxGeometry(0.065, 0.065, 0.035).translate(0, 0.91, 0.185),
  cuff(WRIST_R, ELBOW_R), cuff(WRIST_L_MEDE, ELBOW_L_MEDE),
]);
export const TROUSER_LEG = pleated([
  { y: -LEG_LEN, r: 0.068, a: 0.02 }, { y: -0.64, r: 0.08, a: 0.03 },
  { y: -0.38, r: 0.094, a: 0.038 }, { y: -0.12, r: 0.10, a: 0.024 },
  { y: 0, r: 0.06 },
], TROUSER_PLEATS, TROUSER_PLEATS * SAMPLES_PER_PLEAT, 0.86);
export const FOOT = merge([
  new THREE.BoxGeometry(0.12, 0.04, 0.26).translate(0, 0.02, 0.055),
  ball(0, 0.062, 0.145, 0.064, 1, 0.76, 1.38),
  new THREE.BoxGeometry(0.112, 0.056, 0.13).translate(0, 0.062, 0.0),
  new THREE.BoxGeometry(0.118, 0.016, 0.035).translate(0, 0.084, 0.055),
  new THREE.CylinderGeometry(0.072, 0.08, 0.13, 10).translate(0, 0.105, -0.025),
]);
