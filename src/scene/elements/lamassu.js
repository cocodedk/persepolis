import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { ball, box, bone, rosette } from './capital-helpers.js';

let lamassuGeo = null;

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

/** Wing outline in the z-y plane, extruded for thickness along x. */
function wingGeo(pointsZY, thickness, xBase) {
  let pts = pointsZY.map(([z, y]) => [-z, y]);
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    area += x0 * y1 - x1 * y0;
  }
  if (area < 0) pts = [...pts].reverse();
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, steps: 1 });
  geo.rotateY(Math.PI / 2);
  geo.translate(xBase, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

function featherGeo(bz, by, tz, ty, width, xBase) {
  const dz = tz - bz, dy = ty - by;
  const len = Math.hypot(dz, dy) || 1;
  const nz = -dy / len, ny = dz / len;
  const mz = bz + dz * 0.42, my = by + dy * 0.42;
  const pts = [
    [bz + nz * width * 0.34, by + ny * width * 0.34],
    [mz + nz * width * 0.5, my + ny * width * 0.5],
    [tz, ty],
    [mz - nz * width * 0.5, my - ny * width * 0.5],
    [bz - nz * width * 0.34, by - ny * width * 0.34],
  ];
  return wingGeo(pts, 0.055, xBase);
}

const FEATHERS = [
  [0.05, 4.3, -1.82, 5.98, 0.23], [0.0, 4.0, -1.88, 5.58, 0.23],
  [-0.1, 3.75, -1.72, 5.14, 0.22], [-0.25, 3.5, -1.48, 4.68, 0.2],
];

const WING = [
  [0.72, 3.15], [0.55, 3.92], [0.16, 4.78], [-0.35, 5.48], [-0.95, 5.95],
  [-1.45, 6.05], [-1.92, 5.98], [-1.62, 5.55], [-1.95, 5.35], [-1.48, 4.9],
  [-1.72, 4.65], [-1.22, 4.15], [-1.35, 3.85], [-0.55, 3.15],
];
const COVERT = [
  [0.55, 3.25], [0.4, 3.9], [0.04, 4.64], [-0.38, 5.25], [-0.85, 5.64],
  [-1.15, 5.76], [-1.36, 5.55], [-1.06, 5.1], [-0.78, 4.64], [-0.55, 4.2],
  [-0.25, 3.85], [-0.3, 3.35],
];

function buildLamassu() {
  const parts = [];
  const P = (geo, x, y, z, rx, ry, rz, sx, sy, sz) => parts.push(pose(geo, x, y, z, rx, ry, rz, sx, sy, sz));

  // stepped plinth (same footprint as before)
  P(box(2.5, 0.35, 5.1), 0, 0.175, -0.2);
  P(box(2.28, 0.07, 4.88), 0, 0.385, -0.2);

  // tail curling down the rump, ending in a tuft
  const tail = [[0, 2.9, -2.05], [0, 2.25, -2.48], [0, 1.42, -2.4], [0, 0.86, -2.12]];
  for (let i = 0; i < 3; i++) {
    P(bone(tail[i], tail[i + 1], 0.16 - i * 0.025, 0.13 - i * 0.025, 7), 0, 0, 0, 0, 0, 0);
    if (i > 0) P(ball(0.13 - i * 0.02, 1, 1, 1, 7), ...tail[i]);
  }
  P(ball(0.215, 0.85, 1.35, 0.95, 7), 0, 0.67, -2.02);

  for (const s of [-1, 1]) {
    // hind legs: muscular haunch, hock and cloven hoof
    P(ball(0.52, 0.9, 1.12, 0.95, 9), s * 0.68, 2.24, -1.42);
    P(bone([s * 0.68, 2.05, -1.35], [s * 0.7, 1.28, -1.58], 0.32, 0.25, 8), 0, 0, 0);
    P(ball(0.24, 1, 1, 0.92, 7), s * 0.7, 1.24, -1.58);
    P(bone([s * 0.7, 1.24, -1.58], [s * 0.68, 0.66, -1.47], 0.24, 0.195, 8), 0, 0, 0);
    P(ball(0.2, 0.85, 0.78, 1.12, 8), s * 0.68 - 0.085, 0.49, -1.44);
    P(ball(0.2, 0.85, 0.78, 1.12, 8), s * 0.68 + 0.085, 0.49, -1.44);
    // front legs: shoulder muscle, knee and cloven hoof
    P(ball(0.38, 0.85, 1.3, 0.82, 8), s * 0.58, 2.2, 1.3);
    P(bone([s * 0.62, 2.05, 1.27], [s * 0.62, 1.25, 1.54], 0.33, 0.26, 8), 0, 0, 0);
    P(ball(0.24, 1, 1, 0.92, 7), s * 0.62, 1.22, 1.55);
    P(bone([s * 0.62, 1.22, 1.55], [s * 0.62, 0.65, 1.62], 0.25, 0.2, 8), 0, 0, 0);
    P(ball(0.2, 0.85, 0.78, 1.12, 8), s * 0.62 - 0.085, 0.48, 1.66);
    P(ball(0.2, 0.85, 0.78, 1.12, 8), s * 0.62 + 0.085, 0.48, 1.66);
  }

  // barrel torso, deep chest and rounded rump
  P(ball(1, 0.82, 0.78, 1.95, 14), 0, 2.55, -0.25);
  P(ball(0.86, 0.82, 0.88, 0.72, 12), 0, 2.55, 1.02);
  P(ball(0.86, 0.82, 0.8, 0.78, 12), 0, 2.48, -1.66);

  // layered wings: main silhouette, raised coverts and trailing feather ribs
  for (const s of [-1, 1]) {
    parts.push(wingGeo(WING, 0.22, s > 0 ? 0.82 : -1.04));
    parts.push(wingGeo(COVERT, 0.065, s > 0 ? 1.03 : -1.09));
    for (const [bz, by, tz, ty, w] of FEATHERS) {
      parts.push(featherGeo(bz, by, tz, ty, w, s > 0 ? 1.085 : -1.14));
    }
    P(ball(0.3, 0.7, 1.2, 0.58, 7), s * 0.74, 3.04, 0.32);
  }

  // striding neck and collar with pendant medallion
  P(bone([0, 2.8, 1.22], [0, 4.18, 1.55], 0.6, 0.45, 10), 0, 0, 0);
  P(ball(0.48, 0.95, 1.15, 0.92, 10), 0, 3.72, 1.42);
  const collar = new THREE.TorusGeometry(0.62, 0.085, 6, 18).scale(1, 0.78, 1);
  P(collar, 0, 4.03, 1.36, Math.PI / 2);
  rosette(P, 0, 3.88, 1.94, 0.115);

  // human head, curls, square beard and tall bands-and-rosette crown
  P(ball(0.42, 0.95, 1.05, 0.85, 10), 0, 4.68, 1.62);
  P(ball(0.34, 0.82, 0.75, 0.75, 9), 0, 4.72, 1.86);
  P(bone([0, 4.73, 1.99], [0, 4.45, 2.15], 0.06, 0.11, 7), 0, 0, 0);
  P(ball(0.14, 1.0, 0.55, 0.7, 8), 0, 4.44, 2.16);
  for (const s of [-1, 1]) {
    P(ball(0.2, 0.9, 0.75, 0.65, 8), s * 0.24, 4.53, 1.85);
    P(ball(0.13, 0.55, 1.0, 0.6, 8), s * 0.46, 4.68, 1.62);
    P(ball(0.065, 1.15, 0.7, 0.55, 7), s * 0.18, 4.73, 2.03);
    P(ball(0.12, 1.3, 0.32, 0.55, 7), s * 0.18, 4.81, 2.02, 0, 0, s * 0.15);
    P(bone([s * 0.03, 4.42, 2.13], [s * 0.22, 4.35, 2.06], 0.055, 0.035, 7), 0, 0, 0);
    P(ball(0.06, 0.8, 0.8, 0.8, 7), s * 0.23, 4.34, 2.05);
    // temple curls and locks falling on the shoulders
    for (let i = 0; i < 3; i++) {
      P(ball(0.085, 0.9, 0.9, 0.8, 7), s * (0.43 - i * 0.02), 4.88 - i * 0.16, 1.52 + i * 0.08);
    }
    P(ball(0.14, 0.6, 1.3, 0.75, 7), s * 0.44, 4.38, 1.45);
    // crown side horns curving out, up and back in
    const h = [[s * 0.44, 5.08, 1.5], [s * 0.7, 5.2, 1.43], [s * 0.86, 5.4, 1.36], [s * 0.8, 5.6, 1.29]];
    for (let i = 0; i < 3; i++) {
      P(bone(h[i], h[i + 1], 0.14 - i * 0.032, 0.11 - i * 0.032, 7), 0, 0, 0);
      if (i) P(ball(0.11 - (i - 1) * 0.03, 1, 1, 1, 7), ...h[i]);
    }
  }

  // layered square beard: core and rows of curls
  P(ball(0.34, 0.95, 1.0, 0.68, 10), 0, 4.12, 1.84);
  const rows = [4.27, 4.11, 3.95, 3.79];
  rows.forEach((y, r) => {
    const xs = r === 3 ? [-0.13, 0.13] : [-0.2, 0, 0.2];
    for (const x of xs) P(ball(0.072, 0.95, 0.85, 0.7, 6), x, y, 2.035 - r * 0.012);
    for (const s of [-1, 1]) {
      P(ball(0.068, 0.8, 0.85, 0.85, 6), s * 0.3, y, 1.86 - r * 0.02);
    }
  });
  // hair band curls at the back of the head
  for (let i = -2; i <= 2; i++) P(ball(0.1, 0.9, 0.9, 0.8, 7), i * 0.17, 4.92, 1.38);

  // tall cylindrical crown with bands, flared top and frontal rosette
  P(new THREE.CylinderGeometry(0.42, 0.45, 0.62, 14), 0, 5.36, 1.55);
  P(new THREE.CylinderGeometry(0.47, 0.42, 0.14, 14), 0, 5.74, 1.55);
  P(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 14), 0, 5.03, 1.55);
  P(new THREE.TorusGeometry(0.455, 0.045, 5, 16), 0, 5.14, 1.56, Math.PI / 2);
  P(new THREE.TorusGeometry(0.44, 0.038, 5, 16), 0, 5.46, 1.55, Math.PI / 2);
  P(ball(0.07, 1.35, 0.62, 1.35, 8), 0, 5.86, 1.55);
  rosette(P, 0, 5.3, 1.995, 0.125);

  const merged = mergeGeometries(parts, false);
  merged.computeVertexNormals();
  return merged;
}

export function addLamassu(parent, mats, { x, y, z, rotY = 0, scale = 1 }) {
  if (!lamassuGeo) lamassuGeo = buildLamassu();
  const mesh = new THREE.Mesh(lamassuGeo, mats.lamassu);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
