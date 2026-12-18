import * as THREE from 'three';

/**
 * People in the dress of the Apadana reliefs: Persians in the long pleated robe and
 * fluted hat, Medes in a knee-length tunic over trousers with a rounded felt cap. Each
 * figure is a set of instanced parts; legs and arms swing about hip and shoulder, and each
 * foot follows the lower end of the leg on its side.
 * Sizes are estimates for a figure about 1.8 m tall.
 */
export const PERSIAN = 0;
export const MEDE = 1;
/** A dancer of the Persian dance: Mede dress with a light shield in each hand (Xenophon, Anabasis 6.1.10). */
export const DANCER = 2;
const HIP = 0.9;
const SHOULDER = 1.4;
const SHOULDER_X = 0.25;
const HIP_X = 0.09;
const SKIN = 0xb98a62;
const BEARD = 0x2a1d14;
const TROUSERS = 0x5a4632;
const SHOES = 0x3a2a1c;
const FELT = 0x8a6a44;
const GOLD_HAT = 0xc9a24a;
const BRONZE = 0xa07a3a;

const ROBE_GEO = new THREE.CylinderGeometry(0.2, 0.42, 1.38, 8).translate(0, 0.77, 0);
const TUNIC_GEO = new THREE.CylinderGeometry(0.2, 0.32, 0.9, 8).translate(0, 1.0, 0);
const LEG_GEO = new THREE.CylinderGeometry(0.075, 0.065, HIP, 6).translate(0, -HIP / 2, 0);
/** A dancer's leg bends at the knee, so it is drawn as a thigh and a shin, each half the leg. */
const KNEE = HIP / 2;
const THIGH_GEO = new THREE.CylinderGeometry(0.075, 0.07, KNEE, 6).translate(0, -KNEE / 2, 0);
const SHIN_GEO = new THREE.CylinderGeometry(0.07, 0.065, KNEE, 6).translate(0, -KNEE / 2, 0);
const ARM_GEO = new THREE.CylinderGeometry(0.065, 0.055, 0.66, 6).translate(0, -0.33, 0);
const HEAD_GEO = new THREE.SphereGeometry(0.12, 10, 8).translate(0, 1.6, 0);
const BEARD_GEO = new THREE.BoxGeometry(0.16, 0.2, 0.1).translate(0, 1.47, 0.08);
const FLUTED_GEO = new THREE.CylinderGeometry(0.14, 0.12, 0.24, 10).translate(0, 1.79, 0);
const CAP_GEO = new THREE.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.3, 1.1).translate(0, 1.66, 0);
/** A small round shield gripped at the hand's end, its face turned sideways. */
const SHIELD_GEO = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14).rotateZ(Math.PI / 2).translate(0, -0.7, 0);
const FOOT_GEO = new THREE.BoxGeometry(0.11, 0.1, 0.24).translate(0, 0.05, 0.05);

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });

/** Which parts each dress shows; the rest are hidden for that figure. */
const PARTS = [
  { key: 'robe', geo: ROBE_GEO, tinted: true, kinds: [PERSIAN] },
  { key: 'tunic', geo: TUNIC_GEO, tinted: true, kinds: [MEDE, DANCER] },
  { key: 'legL', geo: LEG_GEO, color: TROUSERS, pivot: [-HIP_X, HIP], swing: 1, leg: true, kinds: [MEDE] },
  { key: 'legR', geo: LEG_GEO, color: TROUSERS, pivot: [HIP_X, HIP], swing: -1, leg: true, kinds: [MEDE] },
  { key: 'thighL', geo: THIGH_GEO, color: TROUSERS, pivot: [-HIP_X, HIP], swing: 1, leg: true, kinds: [DANCER] },
  { key: 'thighR', geo: THIGH_GEO, color: TROUSERS, pivot: [HIP_X, HIP], swing: -1, leg: true, kinds: [DANCER] },
  { key: 'shinL', geo: SHIN_GEO, color: TROUSERS, pivot: [-HIP_X, HIP], swing: 1, leg: true, shin: true, kinds: [DANCER] },
  { key: 'shinR', geo: SHIN_GEO, color: TROUSERS, pivot: [HIP_X, HIP], swing: -1, leg: true, shin: true, kinds: [DANCER] },
  { key: 'footL', geo: FOOT_GEO, color: SHOES, pivot: [-HIP_X, 0], swing: 1, leg: true, foot: true, kinds: [PERSIAN, MEDE, DANCER] },
  { key: 'footR', geo: FOOT_GEO, color: SHOES, pivot: [HIP_X, 0], swing: -1, leg: true, foot: true, kinds: [PERSIAN, MEDE, DANCER] },
  { key: 'armL', geo: ARM_GEO, tinted: true, pivot: [-SHOULDER_X, SHOULDER], swing: -0.7, kinds: [PERSIAN, MEDE, DANCER] },
  { key: 'armR', geo: ARM_GEO, tinted: true, pivot: [SHOULDER_X, SHOULDER], swing: 0.7, kinds: [PERSIAN, MEDE, DANCER] },
  { key: 'shieldL', geo: SHIELD_GEO, color: BRONZE, metal: true, pivot: [-SHOULDER_X, SHOULDER], swing: -0.7, kinds: [DANCER] },
  { key: 'shieldR', geo: SHIELD_GEO, color: BRONZE, metal: true, pivot: [SHOULDER_X, SHOULDER], swing: 0.7, kinds: [DANCER] },
  { key: 'head', geo: HEAD_GEO, color: SKIN, kinds: [PERSIAN, MEDE, DANCER] },
  { key: 'beard', geo: BEARD_GEO, color: BEARD, kinds: [PERSIAN, MEDE, DANCER] },
  { key: 'fluted', geo: FLUTED_GEO, color: GOLD_HAT, metal: true, kinds: [PERSIAN] },
  { key: 'cap', geo: CAP_GEO, color: FELT, kinds: [MEDE, DANCER] },
];
/** How far a leg swings with each stride, radians; the long robe takes a shorter step. */
const STRIDE = { [PERSIAN]: 0.25, [MEDE]: 0.45, [DANCER]: 0.45 };

const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);
/** Poses: walking (legs and arms swing), seated, at work (legs still, both arms beating forward), or tending (seated, arms at work). */
export const POSE = { walk: 0, sit: 1, work: 2, tend: 3, dance: 4 };
/** A seated figure's thighs lie forward along the floor; lower the figure by SIT_DROP so they rest on it. */
const SIT_ANGLE = -Math.PI / 2;
export const SIT_DROP = HIP - 0.07;
/** A worker's arms rise `lift` forward and beat a further `beat` with each stroke (radians). */
const WORK = { lift: 0.7, beat: 0.6 };
/**
 * The Persian dance (the oklasma), once a beat: the dancer sinks into a deep squat, thighs raised
 * `squat` forward and knees bent so the feet stay under the hips, then springs up, `hop` metres
 * off the ground at the top, both arms swung from `armLow` to overhead and rolled `roll` inward so
 * the shields clash (radians). `snap` sharpens the spring: the higher, the shorter the time aloft.
 */
const DANCE = { squat: 1.25, hop: 0.16, snap: 4, armLow: 0.5, armUp: 2.4, roll: 0.36 };
const legAngle = (up) => -DANCE.squat * (1 - up);
/** Where a leg's lower end lies below its hip, (y, z), for a thigh at `a` and the knee bent `b` more. */
const legEnd = (a, b) => [-KNEE * (Math.cos(a) + Math.cos(a + b)), -KNEE * (Math.sin(a) + Math.sin(a + b))];

/** Joint angle of part `p` for a pose at swing phase `s`. */
function angleOf(p, kind, pose, s) {
  const { leg } = p;
  if (pose === POSE.dance) return leg ? legAngle((1 + s) / 2) : p.swing ? -(DANCE.armLow + DANCE.armUp * (1 + s) / 2) : 0;
  if (pose === POSE.sit || (pose === POSE.tend && leg)) return leg ? SIT_ANGLE : 0;
  if (pose === POSE.work || pose === POSE.tend) return leg || !p.swing ? 0 : -(WORK.lift + WORK.beat * Math.abs(s));
  return p.swing ? p.swing * s * STRIDE[kind] : 0;
}

/** A crowd of `count` figures; place each with set(), then commit() once per frame. */
export function createCrowd(group, count) {
  const parts = PARTS.map((p) => {
    const m = new THREE.InstancedMesh(
      p.geo,
      p.tinted ? mat(0xffffff) : mat(p.color, p.metal ? { metalness: 0.4, roughness: 0.5 } : {}),
      count,
    );
    m.castShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return { ...p, mesh: m };
  });
  const local = new THREE.Matrix4();
  const rot = new THREE.Matrix4();
  const out = new THREE.Matrix4();
  const body = new THREE.Matrix4();

  /** Place figure i: world matrix, dress kind, cycle angle (0 when still), robe colour, pose. */
  function set(i, matrix, kind, cycle = 0, color = null, pose = POSE.walk) {
    const s = Math.sin(cycle);
    const dance = pose === POSE.dance;
    const up = (1 + s) / 2;
    // A dancer squats with feet under the hips: the body drops by what the bent legs lose, and leaves the ground at the top
    if (dance) {
      const a = legAngle(up);
      const lift = HIP + legEnd(a, -2 * a)[0];
      body.multiplyMatrices(matrix, rot.makeTranslation(0, DANCE.hop * Math.max(0, s) ** DANCE.snap - lift, 0));
    } else body.copy(matrix);
    for (const p of parts) {
      if (!p.kinds.includes(kind)) {
        p.mesh.setMatrixAt(i, HIDDEN);
        continue;
      }
      local.identity();
      if (p.pivot) local.makeTranslation(p.pivot[0], p.pivot[1], 0);
      const angle = angleOf(p, kind, pose, s);
      // A dancer's knee bends back twice the thigh's lift; a foot goes with its leg's lower end, sole flat
      const bend = dance && p.leg ? -2 * angle : 0;
      if (p.foot) {
        const [y, z] = legEnd(angle, bend);
        local.multiply(rot.makeTranslation(0, HIP + y, z));
      } else if (p.shin) {
        local.multiply(rot.makeTranslation(0, -KNEE * Math.cos(angle), -KNEE * Math.sin(angle)));
        local.multiply(rot.makeRotationX(angle + bend));
      } else if (angle) {
        if (dance && !p.leg) local.multiply(rot.makeRotationZ(Math.sign(p.pivot[0]) * DANCE.roll * up));
        local.multiply(rot.makeRotationX(angle));
      }
      out.multiplyMatrices(body, local);
      p.mesh.setMatrixAt(i, out);
      if (p.tinted && color !== null) p.mesh.setColorAt(i, color);
    }
  }
  function commit() {
    for (const p of parts) {
      p.mesh.instanceMatrix.needsUpdate = true;
      if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true;
    }
  }
  return { set, commit };
}
