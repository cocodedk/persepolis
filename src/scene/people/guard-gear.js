import * as THREE from 'three';
import { mergeGuardGeos, PERSIAN } from './guard-geometry.js';

const SPEAR = { x: 0.42, z: 0.12, len: 2.46, blade: 0.27 };
const QUIVER = { x: 0.145, y: 1.10, z: -0.285, tilt: 0.33, len: 0.58, r: 0.075, rTop: 0.062 };
const SHIELD = { x: -0.36, y: 1.0, z: 0.21, r: 0.28, yaw: -0.28 };
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

function placeGeo(geo, { x = 0, y = 0, z = 0, rz = 0 }) {
  if (rz) geo.rotateZ(rz);
  geo.translate(x, y, z);
  return geo;
}

function spear() {
  const { x, z, len, blade } = SPEAR;
  const wood = new THREE.CylinderGeometry(0.021, 0.024, len, 8).translate(x, len / 2, z);
  const gold = mergeGuardGeos([
    new THREE.ConeGeometry(0.082, blade, 4).scale(1, 1, 0.42).translate(x, len + blade / 2, z),
    new THREE.CylinderGeometry(0.031, 0.025, 0.11, 10).translate(x, len - 0.045, z),
    new THREE.SphereGeometry(0.06, 10, 8).translate(x, 0.075, z),
    new THREE.CylinderGeometry(0.032, 0.026, 0.055, 10).translate(x, 0.135, z),
    ...[0.91, 1.16].map((y) =>
      new THREE.CylinderGeometry(0.029, 0.029, 0.025, 10, 1, true).translate(x, y, z)),
  ]);
  return { wood, gold };
}

function quiver() {
  const { x, y, z, tilt, len, r, rTop } = QUIVER;
  const at = (g) => placeGeo(g, { x, y, z, rz: tilt });
  const leather = mergeGuardGeos([
    at(new THREE.CylinderGeometry(rTop, r, len, 12).translate(0, len / 2, 0)),
    at(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.055, 12, 1, true).translate(0, 0.12, 0)),
  ]);
  const offsets = [-0.028, 0, 0.028];
  const wood = mergeGuardGeos(offsets.map((dx, i) =>
    at(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 5).translate(dx, 0.62, (i - 1) * 0.014))));
  const gold = mergeGuardGeos([
    at(new THREE.CylinderGeometry(rTop + 0.01, rTop + 0.006, 0.045, 12, 1, true).translate(0, len - 0.02, 0)),
    at(new THREE.CylinderGeometry(r + 0.008, r + 0.008, 0.035, 12, 1, true).translate(0, 0.075, 0)),
    ...offsets.map((dx, i) =>
      at(new THREE.ConeGeometry(0.019, 0.085, 4).scale(1, 1, 0.45).translate(dx, 0.79, (i - 1) * 0.014))),
  ]);
  return { leather, wood, gold };
}

function shapeGeo(points, z, depth = 0.013) {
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
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1 });
  g.translate(0, 0, z);
  return g;
}

function feather(ax, ay, bx, by, w, z) {
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const mx = ax + dx * 0.38, my = ay + dy * 0.38;
  return shapeGeo([
    [ax + nx * w * 0.34, ay + ny * w * 0.34],
    [mx + nx * w * 0.5, my + ny * w * 0.5],
    [bx, by],
    [mx - nx * w * 0.5, my - ny * w * 0.5],
    [ax - nx * w * 0.34, ay - ny * w * 0.34],
  ], z);
}

/** Oval wicker shield (Tripylon portico type) with the Achaemenid royal falcon/eagle
 *  emblem (Shahbaz, as on the Oxus roundels; Xenophon's golden eagle) in raised bronze. */
function shield() {
  const { x, y, z, r, yaw } = SHIELD;
  const place = (g) => {
    g.scale(1, 1.36, 1).rotateY(yaw).translate(x, y, z);
    return g;
  };
  const body = [
    new THREE.CylinderGeometry(r, r, 0.04, 24).rotateX(Math.PI / 2),
  ];
  const eagle = [
    new THREE.SphereGeometry(0.04, 12, 8).scale(0.82, 2.0, 0.36).translate(0, 0, 0.032),
    new THREE.SphereGeometry(0.031, 12, 8).scale(1.08, 0.95, 0.48).translate(0.027, 0.086, 0.035),
    shapeGeo([[0.048, 0.10], [0.088, 0.09], [0.06, 0.072]], 0.039),
    shapeGeo([[0.045, 0.066], [0.072, 0.058], [0.052, 0.048]], 0.038),
  ];
  const wings = [
    [0.03, 0.06, 0.165, 0.115, 0.032], [0.032, 0.045, 0.185, 0.072, 0.034],
    [0.032, 0.03, 0.182, 0.025, 0.032], [0.03, 0.015, 0.16, -0.02, 0.03],
    [0.026, 0.005, 0.122, -0.052, 0.026],
  ];
  wings.forEach(([ax, ay, bx, by, w], i) => {
    eagle.push(feather(ax, ay, bx, by, w, 0.035 + i * 0.0016));
    eagle.push(feather(-ax, ay, -bx, by, w, 0.036 + i * 0.0016));
  });
  const tails = [[-0.055, -0.158], [-0.018, -0.176], [0.022, -0.174], [0.055, -0.15]];
  tails.forEach(([bx, by], i) => eagle.push(feather(0, -0.055, bx, by, 0.031, 0.032 + i * 0.0016)));
  for (const s of [-1, 1]) {
    eagle.push(feather(s * 0.018, -0.03, s * 0.046, -0.07, 0.016, 0.037));
    for (const [tx, ty] of [[0.062, -0.058], [0.07, -0.074], [0.058, -0.088]]) {
      eagle.push(feather(s * 0.046, -0.07, s * tx, ty, 0.008, 0.038));
    }
  }
  const trim = [new THREE.TorusGeometry(r, 0.018, 6, 24).translate(0, 0, 0.007), ...eagle];
  return { body: mergeGuardGeos(body.map(place)), trim: mergeGuardGeos(trim.map(place)) };
}

/** Spear, quiver with arrows, and a wicker shield carried only by the Medes. */
export function createGuardGear(group, count) {
  const spearParts = spear();
  const quiverParts = quiver();
  const shieldParts = shield();
  const pieces = [
    { geo: mergeGuardGeos([spearParts.wood, quiverParts.wood]), color: 0x5e4229, roughness: 0.68 },
    { geo: mergeGuardGeos([spearParts.gold, quiverParts.gold]), color: 0xc9a24a, roughness: 0.36, metalness: 0.62 },
    { geo: quiverParts.leather, color: 0x7d4e2e, roughness: 0.86 },
    { geo: shieldParts.body, color: 0x8a6a42, roughness: 0.88, medeOnly: true },
    { geo: shieldParts.trim, color: 0xc7a04b, roughness: 0.36, metalness: 0.58, medeOnly: true },
  ];
  const meshes = pieces.map((p) => {
    const mesh = new THREE.InstancedMesh(
      p.geo,
      new THREE.MeshStandardMaterial({ color: p.color, roughness: p.roughness, metalness: p.metalness ?? 0 }),
      count,
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { ...p, mesh };
  });
  function set(i, matrix, kind) {
    for (const p of meshes) {
      p.mesh.setMatrixAt(i, p.medeOnly && kind === PERSIAN ? HIDDEN : matrix);
    }
  }
  function commit() {
    for (const p of meshes) p.mesh.instanceMatrix.needsUpdate = true;
  }
  return { set, commit };
}
