import * as THREE from 'three';

/** Metres between the points pinned to each straight leg next to a route corner (two each side), so the spline cannot sag or overshoot off a flight's slope. */
export const CORNER_M = 1;
const PINS = [CORNER_M, 2 * CORNER_M];

/**
 * A smooth walking line through `raw` points ([x, y, z]). Each corner gets two pins on its
 * legs; `lift(i, j)` raises the pins on the leg from point i to j (a stair flight's half riser).
 */
export function cornerCurve(raw, { closed = false, lift = () => 0 } = {}) {
  const v = raw.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const n = v.length;
  const pin = (b, a, i, j, m) => {
    const q = b.clone().lerp(a, m / b.distanceTo(a));
    if (a.y !== b.y) q.y += lift(i, j);
    return q;
  };
  const pts = [];
  for (let i = 0; i < n; i++) {
    const b = v[i];
    const end = !closed && (i === 0 || i === n - 1);
    if (end) {
      pts.push(b);
      continue;
    }
    const ia = (i - 1 + n) % n;
    const ic = (i + 1) % n;
    if (b.distanceTo(v[ia]) > 4 * CORNER_M) pts.push(...PINS.map((m) => pin(b, v[ia], i, ia, m)).toReversed());
    pts.push(b);
    if (b.distanceTo(v[ic]) > 4 * CORNER_M) pts.push(...PINS.map((m) => pin(b, v[ic], i, ic, m)));
  }
  return new THREE.CatmullRomCurve3(pts, closed, 'centripetal');
}

/**
 * Places an object along `curve`: follow(u, lateral, obj) sets obj's position (offset `lateral`
 * metres to the walker's right-hand side) and its yaw along the path, for u in [0, 1).
 */
export function follower(curve) {
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const length = curve.getLength();
  function follow(u, lateral, obj) {
    curve.getPointAt(u, pos);
    curve.getTangentAt(u, tan);
    const len = Math.hypot(tan.x, tan.z) || 1;
    obj.position.set(pos.x - (tan.z / len) * lateral, pos.y, pos.z + (tan.x / len) * lateral);
    obj.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
    return obj;
  }
  return { length, follow };
}
