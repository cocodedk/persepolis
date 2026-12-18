import * as THREE from 'three';
import { ball } from './capital-helpers.js';

/** Shoulder ball segments: enough to read smooth. */
const SHOULDER_SEG = 12;
/** Wing outlines are drawn with their root at this height... */
const WING_DATA_ROOT_Y = 3.15;
/** ...and set this low, so the root sinks into the torso. */
const WING_ROOT_Y = 2.95;
/** Lean of each wing about its root: the tips tilt in over the spine. */
const WING_LEAN = 0.08;
/** Layers from the body out: inner face distance from the spine and thickness. */
const LAYER = {
  wing: { inner: 0.5, t: 0.22 },
  covert: { inner: 0.71, t: 0.065 },
  feather: { inner: 0.72, t: 0.08 },
};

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
/** Feather strips [base z, base y, tip z, tip y, width]; tips stay inside WING. */
const FEATHERS = [
  [0.05, 4.3, -1.82, 5.98, 0.23], [0.0, 4.0, -1.6, 5.5, 0.23],
  [-0.1, 3.75, -1.5, 5.05, 0.22], [-0.25, 3.5, -1.48, 4.68, 0.2],
];

/** Wing outline in the z-y plane, root-relative, extruded for thickness along x. */
function wingGeo(pointsZY, { inner, t }, s) {
  let pts = pointsZY.map(([z, y]) => [-z, y - WING_DATA_ROOT_Y]);
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    area += x0 * y1 - x1 * y0;
  }
  if (area < 0) pts = pts.toReversed();
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, steps: 1 });
  geo.rotateY(Math.PI / 2);
  geo.translate(s > 0 ? inner : -inner - t, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

function featherGeo([bz, by, tz, ty, width], s) {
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
  return wingGeo(pts, LAYER.feather, s);
}

/** Layered wings rooted in the shoulders: main silhouette, coverts and feather strips. */
export function addWings(P) {
  for (const s of [-1, 1]) {
    const lay = (geo) => P(geo, 0, WING_ROOT_Y, 0, 0, 0, s * WING_LEAN);
    lay(wingGeo(WING, LAYER.wing, s));
    lay(wingGeo(COVERT, LAYER.covert, s));
    for (const f of FEATHERS) lay(featherGeo(f, s));
    // shoulder mass the wing grows out of, along the whole root
    P(ball(0.35, 0.9, 0.9, 2.6, SHOULDER_SEG), s * 0.45, 3.05, 0.05);
  }
}
