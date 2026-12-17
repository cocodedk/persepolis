import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { seededRng } from '../../lib/math.js';

/** Tree heights in metres at scale 1; the planting code scales each tree. */
export const CYPRESS_H = 13;
export const PLANE_H = 14;
export const PALM_H = 9;

const BARK = 0x6e5440;
const PALM_BARK = 0x84684a;
const CYPRESS_DARK = 0x2c4630;
const CYPRESS_LIGHT = 0x4c6c40;
const PLANE_DARK = 0x46663a;
const PLANE_LIGHT = 0x7a9450;
const FROND = 0x5c8148;
const DATES = 0xb0651e;

/** Every part non-indexed and carrying a vertex colour, so parts can be merged and tinted per instance. */
function paint(geo, color, top) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position;
  const a = new THREE.Color(color);
  const b = new THREE.Color(top ?? color);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  const span = max.y - min.y || 1;
  const c = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    tmp.copy(a).lerp(b, (pos.getY(i) - min.y) / span);
    tmp.toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

function merge(parts) {
  const geo = mergeGeometries(parts, false);
  geo.computeVertexNormals();
  return geo;
}

/** Mediterranean cypress: a tall flame with a ragged outline. */
export function cypressGeometry() {
  const rng = seededRng(5);
  const trunk = paint(new THREE.CylinderGeometry(0.14, 0.24, 1.4, 6).translate(0, 0.7, 0), BARK);
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 1.15 * Math.sin(Math.PI * Math.min(1, t * 1.25 + 0.08)) ** 0.8 * (1 - t) ** 0.35;
    pts.push(new THREE.Vector2(Math.max(0.02, r * (0.85 + rng() * 0.3)), 1 + t * (CYPRESS_H - 1)));
  }
  const crown = new THREE.LatheGeometry(pts, 9);
  return merge([trunk, paint(crown, CYPRESS_DARK, CYPRESS_LIGHT)]);
}

/** Oriental plane (chenar): a stout trunk, three limbs and a broad, lumpy crown. */
export function planeGeometry() {
  const rng = seededRng(9);
  const parts = [paint(new THREE.CylinderGeometry(0.3, 0.5, 6, 7).translate(0, 3, 0), BARK)];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const limb = new THREE.CylinderGeometry(0.12, 0.22, 3.2, 5).translate(0, 1.6, 0);
    limb.rotateZ(0.6).rotateY(a).translate(0, 5, 0);
    parts.push(paint(limb, BARK));
  }
  const blobs = 7;
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + rng();
    const d = i === 0 ? 0 : 2.4 + rng() * 1.2;
    const r = 2.4 + rng() * 1.3;
    const blob = new THREE.IcosahedronGeometry(r, 1);
    blob.scale(1, 0.8, 1).translate(Math.cos(a) * d, PLANE_H - 4 + rng() * 2.4 - (d ? 1 : 0), Math.sin(a) * d);
    parts.push(paint(blob, PLANE_DARK, PLANE_LIGHT));
  }
  return merge(parts);
}

/** Date palm: a gently leaning ringed trunk, drooping fronds and two hanging bunches of dates. */
export function palmGeometry() {
  const lean = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.2, PALM_H / 2, 0), new THREE.Vector3(0.9, PALM_H, 0),
  );
  const trunk = new THREE.TubeGeometry(lean, 12, 0.28, 6, false);
  const parts = [paint(trunk, PALM_BARK, BARK)];
  const fronds = 14;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2;
    const len = 3.4 + (i % 3) * 0.4;
    const f = new THREE.PlaneGeometry(0.9, len, 1, 5);
    const pos = f.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v) + len / 2;
      pos.setZ(v, -0.2 * y * y);
      pos.setX(v, pos.getX(v) * (1 - y / (len * 1.15)));
      pos.setY(v, y);
    }
    f.rotateX(-Math.PI / 2 + 0.55 - (i % 2) * 0.35).rotateY(a).translate(0.9, PALM_H, 0);
    parts.push(paint(f, FROND));
  }
  for (const s of [-1, 1]) {
    parts.push(paint(new THREE.IcosahedronGeometry(0.35, 0).scale(1, 1.6, 1).translate(0.9 + s * 0.35, PALM_H - 0.6, s * 0.2), DATES));
  }
  return merge(parts);
}
