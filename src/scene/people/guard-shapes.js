import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';

/** Geometry primitives the guard figure and its gear are built from. */
export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Sphere detail: full balls and the small curls of hair and beard. */
const BALL_SEG = [10, 8];
export const CURL_SEG = [6, 4];

export const merge = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)), false);

export const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, [ws, hs] = BALL_SEG) =>
  new THREE.SphereGeometry(r, ws, hs).scale(sx, sy, sz).translate(x, y, z);

/** A tapered cylinder from point a to point b, radius r0 at a and r1 at b. */
export function tube(a, b, r0, r1, open = false, seg = 10) {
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
export function pleated(levels, flutes, seg, zScale, caps = true) {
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

/** An open ring of cloth or metal around the body at height y. */
export const band = (r0, r1, h, y, zScale = 0.74) =>
  new THREE.CylinderGeometry(r0, r1, h, 20, 1, true).scale(1, 1, zScale).translate(0, y, 0);

/** A thin round strap along a smooth curve through the given points. */
export const strap = (points, r, seg = 24) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => V(...p))), seg, r, 4, false);
