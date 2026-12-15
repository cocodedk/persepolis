import * as THREE from 'three';

export const EPS = 1e-4;

export function boxOf(obj) {
  const b = new THREE.Box3().setFromObject(obj);
  return { x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z };
}

export function overlapVolume(a, b) {
  const dx = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const dy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  const dz = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
  return dx > EPS && dy > EPS && dz > EPS ? dx * dy * dz : 0;
}

export function stepBoxes(cfg) {
  const out = [];
  for (const f of cfg.flights) {
    for (let i = 0; i < f.stepCount; i++) {
      const za = f.startZ + f.dirZ * i * cfg.treadDepth;
      const zb = f.startZ + f.dirZ * (i + 1) * cfg.treadDepth;
      out.push({
        flight: f.id, step: i + 1, x0: f.x0, x1: f.x1,
        y0: f.baseY, y1: f.baseY + (i + 1) * f.riser,
        z0: Math.min(za, zb), z1: Math.max(za, zb),
      });
    }
  }
  return out;
}

export function analyseFlightGeometry(group, flight) {
  const mesh = group ? group.getObjectByName(`${flight.id}Steps`) : null;
  if (!mesh) return { found: false };
  const pos = mesh.geometry.attributes.position;
  const levels = new Set();
  for (let i = 0; i < pos.count; i++) levels.add(Number(pos.getY(i).toFixed(4)));
  return {
    found: true,
    boxes: pos.count / 36,
    levels: [...levels].sort((a, b) => a - b),
    bbox: boxOf(mesh),
  };
}

export function sampleRoute(points, step = 0.25) {
  const samples = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = 0; k <= n; k++) {
      if (i > 0 && k === 0) continue;
      const t = k / n;
      samples.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
  }
  return samples;
}

export function surfaceAt(p, cfg) {
  const [px, py, pz] = p;
  const e = 0.04;
  const inRect = (x0, x1, z0, z1, x, z) =>
    x >= Math.min(x0, x1) - e && x <= Math.max(x0, x1) + e &&
    z >= Math.min(z0, z1) - e && z <= Math.max(z0, z1) + e;
  const a = cfg.groundApproach;
  const onApproach = inRect(a.x0, a.x1, a.z0, a.z1, px, pz) ||
    inRect(a.tongueX0, a.tongueX1, a.tongueZ0, a.tongueZ1, px, pz);
  if (onApproach && Math.abs(py - cfg.groundY) <= 0.03) return true;
  for (const f of cfg.flights) {
    const zIn = pz >= Math.min(f.startZ, f.endZ) - e && pz <= Math.max(f.startZ, f.endZ) + e;
    if (px >= f.x0 - e && px <= f.x1 + e && zIn) {
      const t = Math.max(0, Math.min(1, (pz - f.startZ) / (f.endZ - f.startZ)));
      const expected = f.baseY + t * (f.topY - f.baseY);
      if (Math.abs(py - expected) <= f.riser * 1.6) return true;
    }
  }
  for (const key of ['north', 'south', 'upper']) {
    const l = cfg.landings[key];
    if (inRect(l.x0, l.x1, l.z0, l.z1, px, pz) && Math.abs(py - l.topY) <= 0.03) return true;
  }
  if (px >= cfg.x.terraceEdgeX - e && px <= cfg.x.terraceEdgeX + 12 &&
      pz >= cfg.z.zTop0 && pz <= cfg.z.zTop1 && Math.abs(py - cfg.totalRise) <= 0.03) {
    return true;
  }
  return false;
}
