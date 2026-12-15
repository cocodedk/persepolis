import * as THREE from 'three';

export const UV_TILE = 2.4;

export function normalizeGeo(geo, keepColor = false) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const n = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  }
  const allowed = keepColor ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'uv'];
  for (const name of Object.keys(g.attributes)) {
    if (!allowed.includes(name)) g.deleteAttribute(name);
  }
  g.morphAttributes = {};
  return g;
}

/** Concatenate non-indexed geometries with matching attributes. */
export function mergeGeos(geos, keepColor = false) {
  const parts = geos.map((g) => normalizeGeo(g, keepColor));
  const names = keepColor ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'uv'];
  const sizes = { position: 3, normal: 3, uv: 2, color: 3 };
  const out = new THREE.BufferGeometry();
  for (const name of names) {
    const total = parts.reduce((n, g) => n + g.attributes[name].count, 0);
    const arr = new Float32Array(total * sizes[name]);
    let offset = 0;
    for (const g of parts) {
      arr.set(g.attributes[name].array, offset);
      offset += g.attributes[name].array.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, sizes[name]));
  }
  return out;
}

function scaleBoxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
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

export function boxGeo(w, h, d, tile = UV_TILE) {
  return normalizeGeo(scaleBoxUV(new THREE.BoxGeometry(w, h, d), w, h, d, tile));
}

export function boxFromBounds(x0, x1, y0, y1, z0, z1, tile = UV_TILE) {
  const w = Math.abs(x1 - x0);
  const h = Math.abs(y1 - y0);
  const d = Math.abs(z1 - z0);
  const geo = boxGeo(Math.max(w, 0.001), Math.max(h, 0.001), Math.max(d, 0.001), tile);
  geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return geo;
}

function extrudeShape(points, depth, tile) {
  let pts = points;
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    area += x0 * y1 - x1 * y0;
  }
  if (area < 0) pts = [...pts].reverse();
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1, curveSegments: 1 });
  const uv = geo.attributes.uv;
  if (uv) {
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
    uv.needsUpdate = true;
  }
  return normalizeGeo(geo);
}

const evalAt = (v, s) => (typeof v === 'function' ? v(s) : v);

/** Extruded wall whose profile runs along world Z and thickness spans X. */
export function prismZ({ z0, z1, xMin, xMax, bottomAt, topAt, tile = UV_TILE }) {
  const b0 = evalAt(bottomAt, z0);
  const b1 = evalAt(bottomAt, z1);
  const t0 = evalAt(topAt, z0);
  const t1 = evalAt(topAt, z1);
  const pts = [[-z0, b0], [-z1, b1], [-z1, t1], [-z0, t0]];
  const geo = extrudeShape(pts, Math.abs(xMax - xMin), tile);
  geo.rotateY(Math.PI / 2);
  geo.translate(Math.min(xMin, xMax), 0, 0);
  return geo;
}

/** Extruded wall whose profile runs along world X and thickness spans Z. */
export function prismX({ x0, x1, zMin, zMax, bottomAt, topAt, tile = UV_TILE }) {
  const b0 = evalAt(bottomAt, x0);
  const b1 = evalAt(bottomAt, x1);
  const t0 = evalAt(topAt, x0);
  const t1 = evalAt(topAt, x1);
  const pts = [[x0, b0], [x1, b1], [x1, t1], [x0, t0]];
  const geo = extrudeShape(pts, Math.abs(zMax - zMin), tile);
  geo.translate(0, 0, Math.min(zMin, zMax));
  return geo;
}

export function makeMesh(geo, material, name, { cast = true, receive = true } = {}) {
  const mesh = new THREE.Mesh(geo, material);
  if (name) mesh.name = name;
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/** Merge a list of geometry-producing items into one mesh on `group`. */
export function addMerged(group, geos, material, name, opts) {
  if (!geos.length) return null;
  const mesh = makeMesh(mergeGeos(geos), material, name, opts);
  group.add(mesh);
  return mesh;
}
