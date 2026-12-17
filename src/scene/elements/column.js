import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { clamp } from '../../lib/math.js';
import { buildCapital, CAP_PROTO_H, SEAT_R } from './capital.js';

/** Lower-shaft radius the base geometry is drawn for (metres). */
const BASE_SHAFT_R = 0.68;
/**
 * Column height ÷ lower-shaft diameter. Iranica gives the heights (Apadana 19.5 m);
 * a 1.6 m Apadana diameter gives about 12, applied to every column.
 */
const SLENDERNESS = 12;
const SHAFT_TAPER = 0.82;
/**
 * Base shapes (Iranica): `bell` is the bell-shaped fluted base with a discoid torus;
 * `square` is the square two-stepped base (Apadana hall, Harem, Treasury).
 * Each is drawn for BASE_SHAFT_R, with its height.
 */
const SQUARE_STEP = { lower: 1.85, upper: 1.4, h: 0.42 };
const BASES = {
  bell: { h: 1.9, build: buildBellBase },
  square: { h: 2 * SQUARE_STEP.h, build: buildSquareBase },
};
const baseGeos = {};
/** Capital prototypes by head: bull, lion or man-bull (Iranica names all three). */
const capitalProtos = {};

function buildBellBase() {
  const plinth = new THREE.BoxGeometry(1.85, 0.42, 1.85);
  plinth.translate(0, 0.21, 0);
  const bell = new THREE.CylinderGeometry(0.62, 0.9, 1.2, 12);
  bell.translate(0, 0.42 + 0.6, 0);
  const torus = new THREE.CylinderGeometry(0.82, 0.82, 0.24, 12);
  torus.translate(0, 0.42 + 1.2 + 0.12, 0);
  const collar = new THREE.CylinderGeometry(0.7, 0.76, 0.28, 12);
  collar.translate(0, BASES.bell.h - 0.14, 0);
  return mergeGeometries([plinth, bell, torus, collar], false);
}

function buildSquareBase() {
  const { lower, upper, h } = SQUARE_STEP;
  const a = new THREE.BoxGeometry(lower, h, lower);
  a.translate(0, h / 2, 0);
  const b = new THREE.BoxGeometry(upper, h, upper);
  b.translate(0, h * 1.5, 0);
  return mergeGeometries([a, b], false);
}

/** Bull fields switch to the low capital this far (m) beyond the field's own radius. */
const LOW_DETAIL_DISTANCE = 30;
/** Bull fields with more columns than this (the halls) always use the low capital. */
const LOW_ONLY_FIELD = 20;
/** Fraction of SEAT_R the shaft top may fill, so the seat always overhangs it. */
const SEAT_FIT = 0.94;

function capitalProto(head, low) {
  const key = low ? `${head}:low` : head;
  capitalProtos[key] ??= buildCapital(head, low);
  return capitalProtos[key];
}

/**
 * Turn a capital a quarter turn when a neighbour along its head-to-head axis (x)
 * is closer than its length and the z side is clearer.
 */
function turnsCapital(points, i, len, depth) {
  const [x, , z] = points[i];
  let gapX = Infinity;
  let gapZ = Infinity;
  for (const [px, , pz] of points) {
    const dx = Math.abs(px - x);
    const dz = Math.abs(pz - z);
    if (dz < depth && dx > 0) gapX = Math.min(gapX, dx);
    if (dx < depth && dz > 0) gapZ = Math.min(gapZ, dz);
  }
  return gapX < len && gapZ > gapX;
}

/**
 * Instance a field of Persian columns.
 * points: [[x, y, z], ...] where y is the floor/base bottom. `rotY` turns every
 * capital; left unset, each capital turns only to clear a close neighbour.
 * Small bull fields carry a low-detail capital that a THREE.LOD shows from afar;
 * hall-sized bull fields use only the low-detail capital.
 */
export function createColumnField(parent, {
  points, height, mats, shaftMat, capitalMat, baseMat, capScale = 1, base = 'bell', capital = 'bull', rotY,
}) {
  if (!points || points.length === 0) return null;
  baseGeos[base] ??= BASES[base].build();
  const baseGeo = baseGeos[base];
  const lowOnly = capital === 'bull' && points.length > LOW_ONLY_FIELD;
  const proto = capitalProto(capital, lowOnly);
  const shaftR = height / SLENDERNESS / 2;
  const baseK = shaftR / BASE_SHAFT_R;
  const baseH = BASES[base].h * baseK;
  const k = Math.max(clamp(height * 0.115, 1.25, 2.35) * capScale / CAP_PROTO_H,
    (shaftR * SHAFT_TAPER) / (SEAT_R * SEAT_FIT));
  const capH = CAP_PROTO_H * k;
  const shaftH = Math.max(1.2, height - baseH - capH);

  const baseMesh = new THREE.InstancedMesh(baseGeo, baseMat || mats.stoneLight, points.length);
  const shaftGeo = new THREE.CylinderGeometry(shaftR * SHAFT_TAPER, shaftR, shaftH, 10, 1, false);
  shaftGeo.translate(0, shaftH / 2, 0);
  const shaftMesh = new THREE.InstancedMesh(shaftGeo, shaftMat || mats.columnStone, points.length);
  const capMat = capitalMat || mats.capital;
  const capMesh = new THREE.InstancedMesh(proto, capMat, points.length);
  const capLow = capital === 'bull' && !lowOnly
    ? new THREE.InstancedMesh(capitalProto(capital, true), capMat, points.length) : null;
  // a LOD measures distance from its own position: centre it on the field
  const centre = new THREE.Vector3();
  if (capLow) {
    for (const [x, y, z] of points) centre.add(new THREE.Vector3(x, y, z));
    centre.divideScalar(points.length);
  }

  const { min, max } = proto.boundingBox;
  const len = (max.x - min.x) * k;
  const depth = (max.z - min.z) * k;
  const dummy = new THREE.Object3D();
  let radius = 0;
  points.forEach((p, i) => {
    const [x, y, z] = p;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(baseK);
    dummy.updateMatrix();
    baseMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + baseH, z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    shaftMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + baseH + shaftH, z).sub(centre);
    radius = Math.max(radius, dummy.position.length());
    dummy.rotation.y = rotY ?? (turnsCapital(points, i, len, depth) ? Math.PI / 2 : 0);
    dummy.scale.setScalar(k);
    dummy.updateMatrix();
    capMesh.setMatrixAt(i, dummy.matrix);
    capLow?.setMatrixAt(i, dummy.matrix);
  });
  const meshes = [baseMesh, shaftMesh, capMesh, capLow].filter(Boolean);
  for (const m of meshes) {
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = true;
    m.receiveShadow = true;
  }
  parent.add(baseMesh, shaftMesh);
  if (capLow) {
    const lod = new THREE.LOD();
    lod.position.copy(centre);
    lod.addLevel(capMesh, 0);
    lod.addLevel(capLow, radius + LOW_DETAIL_DISTANCE);
    parent.add(lod);
  } else parent.add(capMesh);
  return { baseMesh, shaftMesh, capMesh, capLow, capTop: baseH + shaftH + capH };
}

/** Grid of x positions × z positions, each at y. */
export function gridPoints(xs, zs, y, filter = null) {
  const pts = [];
  for (const z of zs) {
    for (const x of xs) {
      if (!filter || filter(x, z)) pts.push([x, y, z]);
    }
  }
  return pts;
}

export function range(center, count, spacing) {
  const start = center - ((count - 1) * spacing) / 2;
  return Array.from({ length: count }, (_, i) => start + i * spacing);
}
