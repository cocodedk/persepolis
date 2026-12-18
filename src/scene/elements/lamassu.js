import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { ball, box, bone } from './capital-helpers.js';
import { addWings } from './lamassu-wings.js';
import { addHumanHead, addBullHead } from './lamassu-head.js';

/** Sphere and bone segments: small parts, and the big body masses, so they read smooth. */
const SEG = 8;
const SEG_BIG = 14;
/** Neck top [y, z]: the human head rides high on the chest, the bull's hangs low and forward. */
const HUMAN_NECK = [3.9, 1.5];
const BULL_NECK = [3.48, 1.62];
/**
 * Statue kinds: the winged human-headed lamassu, the plain bull, and the bull
 * protome (foreparts only) that projects from a pillar.
 */
const KINDS = {
  lamassu: { head: addHumanHead, wings: true, hind: true, neck: HUMAN_NECK },
  bull: { head: addBullHead, wings: false, hind: true, neck: BULL_NECK },
  protome: { head: addBullHead, wings: false, hind: false, neck: BULL_NECK },
};
/** Top of the stepped plinth: the hooves stand on it. */
const PLINTH_TOP = 0.42;
/** Hoof ball radius times its y scale: hoof centres sit this far above the plinth. */
const HOOF_HALF_H = 0.2 * 0.78;
const FETLOCK_Y = 0.62;
/** Shins run down into the hooves. */
const SHIN_END_Y = 0.5;

const cache = {};

function pose(geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  );
  g.applyMatrix4(m);
  return g;
}

/** Upper leg from its muscle mass to the knee, shin to a fetlock, and a cloven hoof. */
function leg(P, [x, y, z], knee, footX, footZ, r) {
  P(bone([x, y, z], knee, r[0], r[1], SEG), 0, 0, 0);
  P(ball(0.24, 1, 1, 0.92, SEG), ...knee);
  P(bone(knee, [footX, SHIN_END_Y, footZ], r[1] - 0.01, 0.19, SEG), 0, 0, 0);
  P(ball(0.17, 1, 0.9, 1, SEG), footX, FETLOCK_Y, footZ);
  for (const d of [-0.085, 0.085]) P(ball(0.2, 0.85, 0.78, 1.12, SEG), footX + d, PLINTH_TOP + HOOF_HALF_H, footZ);
}

function buildStatue({ head, wings, hind, neck: [ny, nz] }) {
  const parts = [];
  const P = (geo, ...at) => parts.push(pose(geo, ...at));

  // stepped plinth
  P(box(2.5, 0.35, 5.1), 0, 0.175, -0.2);
  P(box(2.28, 0.07, 4.88), 0, PLINTH_TOP - 0.035, -0.2);

  if (hind) {
    // tail curling down the rump, ending in a tuft
    const tail = [[0, 2.9, -2.05], [0, 2.25, -2.48], [0, 1.42, -2.4], [0, 0.86, -2.12]];
    for (let i = 0; i < 3; i++) {
      P(bone(tail[i], tail[i + 1], 0.16 - i * 0.025, 0.13 - i * 0.025, SEG), 0, 0, 0);
      if (i > 0) P(ball(0.13 - i * 0.02, 1, 1, 1, SEG), ...tail[i]);
    }
    P(ball(0.215, 0.85, 1.35, 0.95, SEG), 0, 0.67, -2.02);
    // rounded rump
    P(ball(0.86, 0.82, 0.8, 0.78, SEG_BIG), 0, 2.48, -1.66);
  }
  for (const s of [-1, 1]) {
    if (hind) {
      // haunch bulging from the body, hock and hoof
      P(ball(0.52, 0.9, 1.12, 0.95, SEG), s * 0.5, 2.35, -1.42);
      leg(P, [s * 0.68, 2.05, -1.35], [s * 0.7, 1.24, -1.58], s * 0.68, -1.45, [0.32, 0.25]);
    }
    // front legs: shoulder muscle, knee and hoof
    P(ball(0.38, 0.85, 1.3, 0.82, SEG), s * 0.58, 2.2, 1.3);
    leg(P, [s * 0.62, 2.05, 1.27], [s * 0.62, 1.22, 1.55], s * 0.62, 1.64, [0.33, 0.26]);
  }

  // barrel torso, broad breast and a short thick neck
  P(ball(1, 0.82, 0.78, 1.95, SEG_BIG), 0, 2.55, -0.25);
  P(ball(0.95, 0.85, 0.95, 0.8, SEG_BIG), 0, 2.7, 1.05);
  P(bone([0, 2.9, 1.2], [0, ny, nz], 0.7, 0.5, SEG_BIG), 0, 0, 0);
  P(ball(0.52, 1.0, 1.1, 0.95, SEG_BIG), 0, ny - 0.05, nz - 0.02);

  if (wings) addWings(P);
  head(P);
  // every part keeps its own smooth normals
  return mergeGeometries(parts, false);
}

/** Place a guardian statue; `kind` is 'lamassu' (default), 'bull' or 'protome'. */
export function addLamassu(parent, mats, { x, y, z, rotY = 0, scale = 1, kind = 'lamassu' }) {
  cache[kind] ??= buildStatue(KINDS[kind]);
  const mesh = new THREE.Mesh(cache[kind], mats.lamassu);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
