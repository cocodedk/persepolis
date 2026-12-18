import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/BufferGeometryUtils.js';
import { cyl } from './capital-helpers.js';
import { HEADS } from './capital-heads.js';

/** Height of a capital prototype; nothing in it rises above this (the roof sits there). */
export const CAP_PROTO_H = 2.2;
/** Radius of the round seat on the shaft top, in capital space. */
export const SEAT_R = 0.7;
/** Facets round the body and seat: near view, far view (the halls' bull capitals). */
const SEG = { near: 16, far: 5, seat: 16, seatFar: 10 };
const RINGS = { near: 12, far: 4 };

/**
 * Addorsed-animal Persian capital in local space: height CAP_PROTO_H, width ~5.7,
 * heads along ±x. `low` builds the far-view version with fewer facets. Each part keeps
 * its own smooth normals and index through the merge, so the stone reads rounded, not
 * faceted, and shares its vertices.
 */
export function buildCapital(head, low = false) {
  const parts = [];
  const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo : mergeVertices(geo);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(1, 1, 1)
    );
    g.applyMatrix4(m);
    parts.push(g);
  };
  const seg = low ? SEG.far : SEG.near;
  const rings = low ? RINGS.far : RINGS.near;
  // round seat on the shaft, rounded core joining the two bodies, waist and bearing blocks
  add(cyl(SEAT_R, SEAT_R, 0.55, low ? SEG.seatFar : SEG.seat), 0, 0.3, 0);
  add(cyl(0.5, 0.5, 1.4, seg), 0, 1.0, 0, 0, 0, Math.PI / 2);
  add(new THREE.BoxGeometry(1.8, 0.46, 1.3), 0, 1.55, 0);
  add(new THREE.BoxGeometry(2.5, 0.3, 1.55), 0, 1.9, 0);
  add(new THREE.BoxGeometry(2.2, 0.16, 1.6), 0, 2.06, 0);
  for (const s of [-1, 1]) {
    // rounded barrel body and chest behind the head protome
    add(new THREE.SphereGeometry(1, seg, rings).scale(0.88, 0.62, 0.62), s * 1.16, 1.03, 0);
    add(new THREE.SphereGeometry(1, seg, rings).scale(0.52, 0.76, 0.58), s * 1.86, 1.22, 0);
    HEADS[head](add, s, low);
  }
  const geo = mergeGeometries(parts, false);
  geo.computeBoundingBox();
  return geo;
}
