import * as THREE from 'three';

/** Default facets by a part's largest radius: tiny curls stay light, big masses read round. */
const FACETS = [[0.1, 6], [0.25, 10], [Infinity, 16]];
export const facets = (r) => FACETS.find(([below]) => r < below)[1];
/** Sculpting helpers for capital heads and statues, in local capital space. */
export const ball = (r, sx = 1, sy = 1, sz = 1, seg = facets(r * Math.max(sx, sy, sz))) =>
  new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)).scale(sx, sy, sz);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cone = (r, h, seg = facets(r)) => new THREE.ConeGeometry(r, h, seg);
export const cyl = (rt, rb, h, seg = facets(Math.max(rt, rb))) => new THREE.CylinderGeometry(rt, rb, h, seg);

/** Extrude a closed 2D outline in the x-y plane, centred on z. */
export function plate(points, depth, zCenter = 0) {
  let pts = points;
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
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1 });
  g.translate(0, 0, zCenter - depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Facets at or below which parts stay plain (far view): flat-ended bones, no knee or hoof balls. */
const LOW_SEG = 4;
/** Arc steps on each rounded end of a bone. */
const CAP_STEPS = 2;

/** A tapered capsule, ends rounded with half-spheres, along +y from 0 to len. */
function capsule(r0, r1, len, seg) {
  const pts = [];
  for (let i = 0; i <= CAP_STEPS; i++) {
    const a = -Math.PI / 2 + (i / CAP_STEPS) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r0 * Math.cos(a), r0 * Math.sin(a)));
  }
  for (let i = 0; i <= CAP_STEPS; i++) {
    const a = (i / CAP_STEPS) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r1 * Math.cos(a), len + r1 * Math.sin(a)));
  }
  return new THREE.LatheGeometry(pts, seg);
}

/** Tapered limb between two points in capital space, rounded at both ends. */
export function bone(a, b, r0, r1, seg = facets(Math.max(r0, r1))) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const dir = end.clone().sub(start);
  const len = dir.length() || 0.001;
  let g;
  if (seg <= LOW_SEG) {
    g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
    g.translate(0, len / 2, 0);
  } else {
    g = capsule(r0, r1, len, seg);
  }
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), dir.normalize()
  ));
  g.translate(start.x, start.y, start.z);
  return g;
}

const LEG_Z = 0.32;
/**
 * Forelegs kneel with the forearm folded back under the chest: `hoof` ends in a
 * hoof, `paw` in a clawed paw whose claws point back along the belly.
 */
export function forelegs(add, s, style, seg) {
  for (const z of [-LEG_Z, LEG_Z]) {
    if (style === 'hoof') {
      add(bone([s * 1.85, 0.95, z], [s * 2.25, 0.55, z * 1.05], 0.17, 0.14, seg), 0, 0, 0);
      add(bone([s * 2.25, 0.55, z * 1.05], [s * 1.85, 0.44, z * 1.08], 0.13, 0.11, seg), 0, 0, 0);
      if (seg <= LOW_SEG) continue;
      add(ball(0.15, 1, 1, 1, seg), s * 2.25, 0.55, z * 1.05);
      add(ball(0.13, 1.1, 0.7, 1, seg), s * 1.78, 0.44, z * 1.08);
    } else {
      add(bone([s * 1.9, 0.98, z], [s * 2.25, 0.58, z * 1.04], 0.2, 0.16, seg), 0, 0, 0);
      add(ball(0.165, 1, 1, 1, seg), s * 2.25, 0.58, z * 1.04);
      add(bone([s * 2.25, 0.58, z * 1.04], [s * 1.95, 0.46, z * 1.06], 0.16, 0.13, seg), 0, 0, 0);
      add(ball(0.165, 1.15, 0.76, 1.0, seg), s * 1.9, 0.44, z * 1.06);
      for (const d of [-0.085, 0, 0.085]) {
        add(cone(0.05, 0.11), s * 1.74, 0.4, z * 1.06 + d, 0, 0, s * Math.PI / 2);
      }
    }
  }
}
