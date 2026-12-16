import * as THREE from 'three';

/** Low-poly sculpting helpers for capital heads, in local capital space. */
export const ball = (r, sx = 1, sy = 1, sz = 1, seg = 6) =>
  new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)).scale(sx, sy, sz);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cone = (r, h, seg = 5) => new THREE.ConeGeometry(r, h, seg);
export const cyl = (rt, rb, h, seg = 8) => new THREE.CylinderGeometry(rt, rb, h, seg);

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

/** Tapered cylinder between two points in capital space. */
export function bone(a, b, r0, r1, seg = 5) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const dir = end.clone().sub(start);
  const len = dir.length() || 0.001;
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), dir.normalize()
  ));
  g.translate(start.x, start.y, start.z);
  return g;
}

/** A rosette on a side face: ring of petals with a raised centre. */
export function rosette(add, x, y, z, r = 0.16) {
  add(new THREE.TorusGeometry(r, r * 0.28, 3, 6), x, y, z);
  add(ball(r * 0.46, 1, 1, 0.6, 4), x, y, z);
}

/** Folded/outstretched forelegs with hooves (`hoof`) or clawed paws (`paw`). */
export function forelegs(add, s, style) {
  for (const z of [-0.32, 0.32]) {
    add(bone([s * 1.9, 0.98, z], [s * 2.3, 0.52, z * 1.06], 0.2, 0.16, 4), 0, 0, 0);
    add(bone([s * 2.3, 0.52, z * 1.06], [s * 2.58, 0.32, z * 1.12], 0.16, 0.13, 4), 0, 0, 0);
    if (style === 'hoof') {
      add(ball(0.16, 1.0, 0.74, 1.12, 5), s * 2.7, 0.28, z * 1.12);
      add(box(0.1, 0.035, 0.05), s * 2.84, 0.26, z * 1.12);
    } else {
      add(ball(0.165, 1.15, 0.76, 1.0, 5), s * 2.66, 0.29, z * 1.1);
      for (const d of [-0.085, 0, 0.085]) {
        add(cone(0.05, 0.11, 4), s * 2.84, 0.24, z * 1.1 + d, 0, 0, -s * Math.PI / 2);
      }
    }
  }
}
