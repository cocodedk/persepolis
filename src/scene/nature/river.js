import * as THREE from 'three';
import { seededRng } from '../../lib/math.js';

/** The Pulvar, west of the terrace: its course, its width and the reeds on its banks (all estimates). */
const COURSE = [
  [-640, -1100], [-640, -620], [-560, -300], [-590, -40], [-520, 220], [-470, 520], [-500, 760], [-520, 1100],
];
const HALF_W = 18;
const BANK_W = 9;
const SAMPLES = 160;
const WATER_Y = 0.12;
const BANK_Y = 0.06;
const REEDS = 900;
/** Reeds grow in a band this wide starting this far inside the water's edge, leaning up to `lean` radians. */
const REED = { h: 2.2, r: 0.12, inside: 1.5, band: 4, lean: 0.4, scale: 0.6, scaleSpread: 0.7 };
const WATER = { deep: 0x2f5866, shallow: 0x5f8a8c };
const BANK = { wet: 0x55503a, dry: 0x8c8a5a };

const curve = new THREE.CatmullRomCurve3(COURSE.map(([x, z]) => new THREE.Vector3(x, 0, z)));
const points = curve.getSpacedPoints(SAMPLES);

/** The river's centre line at depth z, for keeping trees and fields off the water. */
export function riverX(z) {
  let best = points[0];
  for (const p of points) if (Math.abs(p.z - z) < Math.abs(best.z - z)) best = p;
  return best.x;
}
export const RIVER_HALF_W = HALF_W + BANK_W;

/** A flat ribbon from offset a to offset b across the river, coloured from colour ca at a to cb at b. */
function ribbon(a, b, y, ca, cb) {
  const pos = [];
  const col = [];
  const idx = [];
  const ka = new THREE.Color(ca);
  const kb = new THREE.Color(cb);
  points.forEach((p, i) => {
    const t = curve.getTangentAt(i / SAMPLES);
    const nx = -t.z;
    const nz = t.x;
    pos.push(p.x + nx * a, y, p.z + nz * a, p.x + nx * b, y, p.z + nz * b);
    col.push(ka.r, ka.g, ka.b, kb.r, kb.g, kb.b);
    if (i < SAMPLES) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function water() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1, side: THREE.DoubleSide });
  const g = new THREE.Group();
  for (const [a, b, ca, cb] of [[-HALF_W, 0, WATER.shallow, WATER.deep], [0, HALF_W, WATER.deep, WATER.shallow]]) {
    g.add(new THREE.Mesh(ribbon(a, b, WATER_Y, ca, cb), mat));
  }
  return g;
}

function banks() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(ribbon(s * HALF_W, s * RIVER_HALF_W, BANK_Y, BANK.wet, BANK.dry), mat);
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

/** Single leaning reeds along both water's edges. */
function reeds() {
  const rng = seededRng(61);
  const stem = new THREE.ConeGeometry(REED.r, REED.h, 3).translate(0, REED.h / 2, 0);
  const mesh = new THREE.InstancedMesh(stem, new THREE.MeshStandardMaterial({ roughness: 1 }), REEDS);
  const d = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < REEDS; i++) {
    const u = rng();
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const side = rng() < 0.5 ? -1 : 1;
    const off = side * (HALF_W - REED.inside + rng() * REED.band);
    d.position.set(p.x - t.z * off, 0, p.z + t.x * off);
    d.rotation.set((rng() - 0.5) * REED.lean, rng() * Math.PI, (rng() - 0.5) * REED.lean);
    d.scale.setScalar(REED.scale + rng() * REED.scaleSpread);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
    mesh.setColorAt(i, tint.setHSL(0.17 + rng() * 0.05, 0.35, 0.3 + rng() * 0.15));
  }
  return mesh;
}

export function buildRiver(scene) {
  const group = new THREE.Group();
  group.name = 'river';
  group.userData.walkThrough = true;
  group.add(banks(), water(), reeds());
  scene.add(group);
  return group;
}
