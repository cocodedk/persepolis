import * as THREE from 'three';
import { merge } from './guard-shapes.js';
import { SHIELD_AT } from './guard-pose.js';

const SHIELD = { ...SHIELD_AT, r: 0.28, yaw: 0.28 };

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
export function shield() {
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
  return { body: merge(body.map(place)), trim: merge(trim.map(place)) };
}
