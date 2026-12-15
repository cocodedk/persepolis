import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';

let lamassuGeo = null;

function transform(geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  );
  g.applyMatrix4(m);
  return g;
}

function wingGeometry(side) {
  const shape = new THREE.Shape();
  shape.moveTo(1.05, 2.55);
  shape.quadraticCurveTo(0.55, 4.4, -0.35, 5.55);
  shape.quadraticCurveTo(-2.1, 6.25, -2.75, 5.95);
  shape.lineTo(-2.35, 5.15);
  shape.lineTo(-1.65, 5.25);
  shape.lineTo(-1.12, 4.1);
  shape.lineTo(-0.45, 3.65);
  shape.lineTo(0.15, 2.75);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false, curveSegments: 4 });
  // Shape plane is (shape.x, shape.y); map shape.x to world z, extrude to world x.
  geo.rotateY(Math.PI / 2);
  geo.translate(side * 1.05 - 0.09, 0, 0);
  if (side > 0) {
    // extrude offset is toward +x after rotation; shift to sit on both flanks
    geo.translate(-side * 0.18, 0, 0);
  }
  return geo;
}

function buildLamassu() {
  const parts = [];
  const box = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) =>
    parts.push(transform(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz));

  // plinth
  box(2.5, 0.35, 5.1, 0, 0.175, -0.2);
  // body (facing +z)
  box(1.85, 2.15, 3.35, 0, 2.42, -0.5);
  box(1.95, 2.35, 1.15, 0, 2.45, 1.2);
  // front and hind legs
  for (const s of [-1, 1]) {
    box(0.58, 2.1, 0.68, s * 0.62, 1.1, 1.85);
    box(0.64, 2.1, 0.8, s * 0.68, 1.1, -1.72);
    box(0.62, 0.28, 0.85, s * 0.62, 0.14, 1.9);
    box(0.68, 0.28, 0.95, s * 0.68, 0.14, -1.76);
  }
  // tail curled against hindquarters
  box(0.24, 1.55, 0.28, 0, 2.7, -2.18, 0.16, 0, 0);
  // neck
  box(1.12, 1.25, 1.15, 0, 3.85, 1.5);
  // human head with beard and crown
  box(1.0, 1.12, 1.0, 0, 4.62, 1.68);
  box(0.26, 0.48, 0.35, 0, 4.55, 2.26);
  box(0.74, 0.75, 0.28, 0, 4.05, 2.2);
  box(1.24, 0.3, 1.12, 0, 5.28, 1.64);
  box(1.1, 0.32, 1.04, 0, 5.58, 1.55);
  // ears / brow band
  box(0.18, 0.35, 0.28, 0.6, 4.95, 1.62);
  box(0.18, 0.35, 0.28, -0.6, 4.95, 1.62);
  // bull horns curling from the crown
  for (const s of [-1, 1]) {
    const horn = new THREE.CylinderGeometry(0.09, 0.18, 1.0, 5);
    parts.push(transform(horn, s * 0.78, 5.32, 1.62, -0.4, 0, s * -0.95));
  }
  // wings
  parts.push(wingGeometry(1));
  parts.push(wingGeometry(-1));

  const merged = mergeGeometries(parts, false);
  merged.computeVertexNormals();
  return merged;
}

export function addLamassu(parent, mats, { x, y, z, rotY = 0, scale = 1 }) {
  if (!lamassuGeo) lamassuGeo = buildLamassu();
  const mesh = new THREE.Mesh(lamassuGeo, mats.lamassu);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
