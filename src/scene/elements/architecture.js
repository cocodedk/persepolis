import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';

/** Scale BoxGeometry UVs so one texture tile covers `tile` metres. */
export function scaleBoxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv;
  const dims = [
    [d, h], [d, h], [w, d], [w, d], [w, h], [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    const [du, dv] = dims[f];
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, (uv.getX(idx) * du) / tile, (uv.getY(idx) * dv) / tile);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

export function tileBox(w, h, d, mat, tile = 4, opts = {}) {
  const geo = scaleBoxUV(new THREE.BoxGeometry(w, h, d), w, h, d, tile);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;
  return mesh;
}

export function addBox(parent, w, h, d, mat, x, y, z, tile = 4, opts = {}) {
  const m = tileBox(w, h, d, mat, tile, opts);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function addCyl(parent, rTop, rBot, h, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** Merlon depth across its row (metres, before scaling). */
const MERLON_D = 0.55;

/** Iranica: "four-stepped crenellations". Tiers bottom to top as [width, height] (metres, before scaling). */
export const MERLON_TIERS = [[1.6, 0.55], [1.2, 0.5], [0.8, 0.45], [0.4, 0.4]];

function merlonGeometry() {
  let y = 0;
  const parts = MERLON_TIERS.map(([w, h]) => {
    const b = new THREE.BoxGeometry(w, h, MERLON_D);
    b.translate(0, y + h / 2, 0);
    y += h;
    return b;
  });
  return mergeGeometries(parts, false);
}

let merlonGeoCache = null;

/**
 * Add stepped crenellation rows along world-space segments {x1,z1,x2,z2,y,y2?}; y2 slopes the row.
 * `inset: true` is for a ring traced along a roof's outer edge: each merlon moves inward by
 * half its depth, so it stands on the roof instead of hanging over the edge.
 */
export function addCrenellations(parent, segments, mat, opts = {}) {
  const spacing = opts.spacing ?? 2.35;
  const scale = opts.scale ?? 0.9;
  const matrices = [];
  const dummy = new THREE.Object3D();
  const ends = segments.flatMap((s) => [[s.x1, s.z1], [s.x2, s.z2]]);
  const mid = ends.reduce((a, [x, z]) => [a[0] + x / ends.length, a[1] + z / ends.length], [0, 0]);
  for (const seg of segments) {
    const dx = seg.x2 - seg.x1;
    const dz = seg.z2 - seg.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.5) continue;
    const count = Math.max(1, Math.floor(len / spacing));
    const angle = Math.atan2(-dz, dx);
    // Unit normal of the row, turned toward the ring's middle.
    let nx = -dz / len;
    let nz = dx / len;
    if (nx * (mid[0] - seg.x1) + nz * (mid[1] - seg.z1) < 0) [nx, nz] = [-nx, -nz];
    const shift = opts.inset ? (MERLON_D * scale) / 2 : 0;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const y = seg.y + ((seg.y2 ?? seg.y) - seg.y) * t;
      dummy.position.set(seg.x1 + dx * t + nx * shift, y, seg.z1 + dz * t + nz * shift);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
    }
  }
  if (!merlonGeoCache) merlonGeoCache = merlonGeometry();
  const mesh = new THREE.InstancedMesh(merlonGeoCache, mat, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Solid stepped flight rising along local +x from 0 to `length` and 0 to `height`. */
export function flightGeometry(length, width, height, steps) {
  const stepRun = length / steps;
  const geos = [];
  for (let i = 0; i < steps; i++) {
    const h = (height * (i + 1)) / steps;
    const g = new THREE.BoxGeometry(stepRun, h, width);
    g.translate(stepRun * (i + 0.5), h / 2, 0);
    geos.push(g);
  }
  return mergeGeometries(geos, false);
}

/**
 * Place a flight. `origin` is start position on ground; rotY 0 rises east,
 * PI rises west, PI/2 rises north, -PI/2 rises south.
 */
export function addFlight(parent, { length, width, height, steps, mat, origin, rotY = 0 }) {
  const geo = flightGeometry(length, width, height, steps);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'flight';
  mesh.position.set(origin[0], origin[1], origin[2]);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Vertical or sloped relief panel between two base points. Relief textures are
 * 4:1; UVs repeat along the panel without distortion.
 */
export function reliefPanel(parent, p0, p1, height, mat, opts = {}) {
  const { x: x0, z: z0, y: y0 = 0 } = p0;
  const { x: x1, z: z1, y: y1 = 0 } = p1;
  const len = Math.hypot(x1 - x0, z1 - z0, y1 - y0);
  const uMax = opts.uMax ?? len / (height * 4);
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    x0, y0, z0,
    x1, y1, z1,
    x1, y1 + height, z1,
    x0, y0 + height, z0,
  ]);
  const uv = new Float32Array([
    0, 0, uMax, 0, uMax, 1, 0, 1,
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = opts.castShadow ?? false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Decorative doorway group facing local +z before rotation. */
export function addDoorway(parent, opts) {
  const {
    x, y, z, width = 6, height = 9, rotY = 0, mats,
    door = 'open', cornice = true, depth = 0.9, dark = true,
  } = opts;
  const g = new THREE.Group();
  g.name = 'doorway';
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const jamb = 0.95 * depth;
  if (dark || door !== 'open') {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mats.dark);
    back.userData.walkOpen = true;
    back.position.set(0, height / 2, -0.08);
    g.add(back);
  }
  const jl = tileBox(jamb, height + 0.4, depth, mats.stoneTrim, 3);
  jl.position.set(-(width / 2 + jamb / 2), (height + 0.4) / 2, 0);
  const jr = jl.clone();
  jr.position.x = width / 2 + jamb / 2;
  g.add(jl, jr);
  const lintel = tileBox(width + jamb * 2 + 0.4, 1.1, depth * 1.05, mats.stoneTrim, 3);
  lintel.position.set(0, height + 0.55, 0);
  g.add(lintel);
  if (cornice) {
    const c1 = tileBox(width + jamb * 2 + 1.5, 0.42, depth * 1.35, mats.stoneTrim, 3);
    c1.position.set(0, height + 1.32, 0);
    const c2 = tileBox(width + jamb * 2 + 2.2, 0.3, depth * 1.65, mats.gold, 3);
    c2.position.set(0, height + 1.68, 0);
    g.add(c1, c2);
  }
  if (door === 'gold' || door === 'ajar') {
    const leafW = width / 2;
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, height - 0.1, depth * 0.25), mats.door);
      if (door === 'ajar') {
        leaf.position.set(side * leafW * 0.78, height / 2, 0.55);
        leaf.rotation.y = side * -0.55;
      } else {
        leaf.position.set(side * leafW * 0.5, height / 2, 0.05);
      }
      leaf.castShadow = true;
      leaf.userData.walkOpen = true;
      g.add(leaf);
    }
  }
  parent.add(g);
  return g;
}

/** Glazed tile band wrapped as a thin front-facing box. */
export function addGlazeBand(parent, x, y, z, w, h, d, rotY, mats, tile = 3) {
  const m = tileBox(w, h, d, mats.glaze, tile, { castShadow: false });
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}

/** Wall running along x (axis 'x') or z (axis 'z') with rectangular openings; `sill` raises one into a window. */
export function addWallWithOpenings(parent, opts) {
  const {
    axis, fixed, from, to, thickness, height, baseY, mat,
    openings = [], tile = 4,
  } = opts;
  const cuts = openings
    .map((o) => ({
      start: o.center - o.width / 2,
      end: o.center + o.width / 2,
      height: o.height,
      sill: o.sill ?? 0,
    }))
    .sort((a, b) => a.start - b.start);
  const addSeg = (a, b, y0, y1) => {
    if (b - a < 0.05 || y1 - y0 < 0.05) return;
    const len = b - a;
    const h = y1 - y0;
    const mid = (a + b) / 2;
    if (axis === 'x') {
      addBox(parent, len, h, thickness, mat, mid, y0 + h / 2, fixed, tile);
    } else {
      addBox(parent, thickness, h, len, mat, fixed, y0 + h / 2, mid, tile);
    }
  };
  let cursor = from;
  const top = baseY + height;
  for (const cut of cuts) {
    const s = Math.max(from, cut.start);
    const e = Math.min(to, cut.end);
    if (s > cursor) addSeg(cursor, s, baseY, top);
    if (e > s) {
      addSeg(s, e, baseY, baseY + cut.sill);
      addSeg(s, e, baseY + cut.sill + cut.height, top);
    }
    cursor = Math.max(cursor, e);
  }
  if (cursor < to) addSeg(cursor, to, baseY, top);
}

/** Raised platform slab: returns top y. */
export function addPlatform(parent, { x, z, w, d, topY, baseY, mat, tile = 6 }) {
  const h = topY - baseY;
  const m = tileBox(w, h, d, mat, tile);
  m.name = 'platform';
  m.position.set(x, baseY + h / 2, z);
  parent.add(m);
  return topY;
}
