import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { clamp } from '../../lib/math.js';
import { HEADS } from './capital-heads.js';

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

/** Addorsed-animal Persian capital in local space: height ~2.3, width ~5.7; `head` picks the foreparts. */
function buildCapital(head, low = false) {
  const parts = [];
  const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(1, 1, 1)
    );
    g.applyMatrix4(m);
    parts.push(g);
  };
  // saddle: column seat, concealed waist block and top bearing for the beams
  add(new THREE.BoxGeometry(1.1, 0.55, 1.15), 0, 0.3, 0);
  add(new THREE.BoxGeometry(1.8, 0.46, 1.3), 0, 1.55, 0);
  add(new THREE.BoxGeometry(2.5, 0.3, 1.55), 0, 1.9, 0);
  add(new THREE.BoxGeometry(2.2, 0.16, 1.6), 0, 2.06, 0);
  if (head === 'bull') {
    // low-poly Ox capitals are carried by the shaped profiles and a shared core
    add(new THREE.BoxGeometry(2.95, 0.95, 1.12), 0, 1.05, 0);
  }
  for (const s of [-1, 1]) {
    if (head !== 'bull') {
      // rounded barrel body and chest behind the head protome
      const body = new THREE.SphereGeometry(1, 9, 6).scale(0.88, 0.62, 0.62);
      add(body, s * 1.16, 1.03, 0);
      const chest = new THREE.SphereGeometry(1, 9, 6).scale(0.52, 0.76, 0.58);
      add(chest, s * 1.86, 1.22, 0);
      add(new THREE.BoxGeometry(1.4, 0.32, 1.2), s * 1.2, 0.42, 0);
    }
    HEADS[head](add, s, low);
  }
  return mergeGeometries(parts, false);
}

/**
 * Instance a field of Persian columns.
 * points: [[x, y, z], ...] where y is the floor/base bottom.
 */
export function createColumnField(parent, {
  points, height, mats, shaftMat, capitalMat, baseMat, capScale = 1, base = 'bell', capital = 'bull',
}) {
  if (!points || points.length === 0) return null;
  baseGeos[base] ??= BASES[base].build();
  const baseGeo = baseGeos[base];
  const low = capital === 'bull' && points.length > 20;
  const protoKey = low ? `${capital}:low` : capital;
  if (!capitalProtos[protoKey]) {
    capitalProtos[protoKey] = buildCapital(capital, low);
    capitalProtos[protoKey].computeVertexNormals();
  }
  const capH = clamp(height * 0.115, 1.25, 2.35) * capScale;
  const shaftR = height / SLENDERNESS / 2;
  const baseK = shaftR / BASE_SHAFT_R;
  const baseH = BASES[base].h * baseK;
  const shaftH = Math.max(1.2, height - baseH - capH);
  const k = capH / 2.2;

  const baseMesh = new THREE.InstancedMesh(baseGeo, baseMat || mats.stoneLight, points.length);
  const shaftGeo = new THREE.CylinderGeometry(shaftR * SHAFT_TAPER, shaftR, shaftH, 10, 1, false);
  shaftGeo.translate(0, shaftH / 2, 0);
  const shaftMesh = new THREE.InstancedMesh(shaftGeo, shaftMat || mats.columnStone, points.length);
  const capMesh = new THREE.InstancedMesh(capitalProtos[protoKey], capitalMat || mats.capital, points.length);

  const dummy = new THREE.Object3D();
  const q = new THREE.Quaternion();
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

    dummy.position.set(x, y + baseH + shaftH, z);
    dummy.scale.set(k, k, k);
    dummy.updateMatrix();
    capMesh.setMatrixAt(i, dummy.matrix);
  });
  q.identity();
  for (const m of [baseMesh, shaftMesh, capMesh]) {
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
  }
  return { baseMesh, shaftMesh, capMesh, capTop: baseH + shaftH + capH };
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
