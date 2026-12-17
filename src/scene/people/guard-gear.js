import * as THREE from 'three';
import { merge, ball, tube, strap, CURL_SEG } from './guard-shapes.js';
import { PERSIAN, MEDE } from './guard-geometry.js';
import { SPEAR_AXIS, SHAFT_R } from './guard-pose.js';
import { shield } from './guard-shield.js';

/** The shaft runs from its gold butt knob, which rests on the ground, to the blade socket. */
const SPEAR = { ...SPEAR_AXIS, len: 2.46, blade: 0.27, butt: 0.075 };
/** The quiver rides on the back, its front touching the robe, slung from the left shoulder. */
const QUIVER = { x: -0.145, y: 1.10, z: -0.235, tilt: -0.33, len: 0.58, r: 0.075, rTop: 0.062 };
const ARROWS = [-0.028, 0, 0.028];
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

function spear() {
  const { x, z, len, blade, butt } = SPEAR;
  const wood = new THREE.CylinderGeometry(SHAFT_R - 0.002, SHAFT_R, len - butt, 8).translate(x, (len + butt) / 2, z);
  const gold = merge([
    new THREE.ConeGeometry(0.082, blade, 4).scale(1, 1, 0.42).translate(x, len + blade / 2, z),
    new THREE.CylinderGeometry(0.031, 0.025, 0.11, 10).translate(x, len - 0.045, z),
    new THREE.SphereGeometry(0.06, 10, 8).translate(x, butt, z),
    new THREE.CylinderGeometry(0.032, 0.026, 0.055, 10).translate(x, 0.135, z),
  ]);
  return { wood, gold };
}

/** Quiver with the arrows' feathered ends showing at its mouth, and its baldric. */
function quiver() {
  const { x, y, z, tilt, len, r, rTop } = QUIVER;
  const at = (g) => g.rotateZ(tilt).translate(x, y, z);
  const leather = [
    at(new THREE.CylinderGeometry(rTop, r, len, 12).translate(0, len / 2, 0)),
    at(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.055, 12, 1, true).translate(0, 0.12, 0)),
    // Over the left shoulder, across the chest to the right hip, round to the quiver's foot
    strap([[0.02, 1.57, -0.19], [0.14, 1.47, -0.1], [0.17, 1.425, 0.0], [0.12, 1.33, 0.175],
      [0, 1.2, 0.212], [-0.12, 1.07, 0.188], [-0.215, 0.98, 0.095], [-0.215, 1.0, -0.1], [-0.16, 1.08, -0.19]], 0.013),
  ];
  const wood = ARROWS.map((dx, i) =>
    at(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 5).translate(dx, 0.62, (i - 1) * 0.014)));
  const feathers = ARROWS.flatMap((dx, i) => [0, Math.PI / 2].map((turn) =>
    at(new THREE.BoxGeometry(0.03, 0.08, 0.002).rotateY(turn).translate(dx, 0.74, (i - 1) * 0.014))));
  const gold = [
    at(new THREE.CylinderGeometry(rTop + 0.01, rTop + 0.006, 0.045, 12, 1, true).translate(0, len - 0.02, 0)),
    at(new THREE.CylinderGeometry(r + 0.008, r + 0.008, 0.035, 12, 1, true).translate(0, 0.075, 0)),
  ];
  return { leather: merge(leather), wood: merge(wood), feathers: merge(feathers), gold: merge(gold) };
}

/** Recurved bow slung over the Persian's left shoulder, its tips carved as duck heads. */
function bow() {
  const profile = [[-0.47, -0.02], [-0.4, 0.03], [-0.25, 0.06], [0, 0.05], [0.25, 0.06], [0.4, 0.03], [0.47, -0.02]];
  const centre = new THREE.Vector3(0.27, 1.3, -0.17);
  const along = new THREE.Vector3(-0.2, 0.9, 0.03).normalize();
  const out = new THREE.Vector3(0.25, 0, -1).normalize();
  const point = ([u, w]) => centre.clone().addScaledVector(along, u).addScaledVector(out, w).toArray();
  const [top, bottom] = [profile.at(-1), profile[0]].map(point);
  return merge([
    strap(profile.map(point), 0.011, 20),
    tube(point([-0.06, 0.05]), point([0.06, 0.05]), 0.017, 0.017),
    tube(bottom, top, 0.003, 0.003, false, 4),
    ...[top, bottom].map((p) => ball(...p, 0.016, 1, 1.4, 1, CURL_SEG)),
  ]);
}

/** The Mede's akinakes: a short sword in a gold scabbard on the right thigh, tied to the belt. */
function akinakes() {
  const mouth = [-0.13, 0.9, 0.16];
  const tip = [-0.165, 0.63, 0.185];
  return merge([
    tube(tip, mouth, 0.016, 0.026),
    new THREE.BoxGeometry(0.11, 0.035, 0.03).rotateZ(0.12).translate(-0.15, 0.9, 0.16),
    ball(...tip, 0.028, 1.3, 0.6, 0.7),
    tube(mouth, [-0.125, 1.0, 0.16], 0.013, 0.013),
    new THREE.BoxGeometry(0.06, 0.016, 0.022).translate(-0.125, 1.005, 0.16),
    tube([-0.2, 0.9, 0.12], [-0.22, 0.93, 0.05], 0.006, 0.006),
  ]);
}

/** Spear, quiver and arrows for all; a bow for the Persians, akinakes and shield for the Medes. */
export function createGuardGear(group, count) {
  const spearParts = spear();
  const quiverParts = quiver();
  const shieldParts = shield();
  const ALL = [PERSIAN, MEDE];
  const gold = { color: 0xc9a24a, roughness: 0.36, metalness: 0.62 };
  const pieces = [
    { geo: merge([spearParts.wood, quiverParts.wood]), color: 0x5e4229, roughness: 0.68, kinds: ALL },
    { geo: merge([spearParts.gold, quiverParts.gold]), ...gold, kinds: ALL },
    { geo: quiverParts.leather, color: 0x7d4e2e, roughness: 0.86, kinds: ALL },
    { geo: quiverParts.feathers, color: 0xe6dcc4, roughness: 0.9, kinds: ALL },
    { geo: bow(), color: 0x3b2618, roughness: 0.6, kinds: [PERSIAN] },
    { geo: akinakes(), ...gold, kinds: [MEDE] },
    { geo: shieldParts.body, color: 0x8a6a42, roughness: 0.88, kinds: [MEDE] },
    { geo: shieldParts.trim, color: 0xc7a04b, roughness: 0.36, metalness: 0.58, kinds: [MEDE] },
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
    for (const p of meshes) p.mesh.setMatrixAt(i, p.kinds.includes(kind) ? matrix : HIDDEN);
  }
  function commit() {
    for (const p of meshes) p.mesh.instanceMatrix.needsUpdate = true;
  }
  return { set, commit };
}
