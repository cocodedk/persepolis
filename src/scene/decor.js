import * as THREE from 'three';

const BANNERS = [
  [-153.5, 12.16, -160.6, -0.7], [-153.5, 12.16, -143.4, -0.55],
  [-137, 12.16, -166, -0.62], [-137, 12.16, -138, -0.5],
  [-104, 12.16, -135, -0.78], [-34, 12.16, -130, -0.55],
  [38, 12.16, -92, -0.66], [86, 12.16, -92, -0.48],
];

/**
 * Cloth valances hung in each bay of a portico, just outside its front columns, swaying from
 * their top edge: `cols` the front columns' x, `z` the front row, `out` the side they face
 * (+1 south, -1 north), `top` the columns' top. Imagined, as the banners are.
 */
const PORTICOES = [
  { cols: [-77.4, -72.6, -67.4, -62.6], z: 31, out: 1, top: 23.3 },
  { cols: [2, 6, 10, 14, 18, 22], z: 42.5, out: -1, top: 28 },
];
/** A valance's drop and thickness, its gap to each column, how far out of the row it hangs, and its hem: a border band and a gold line (m). */
const VALANCE = { drop: 1.1, t: 0.03, gap: 0.35, ahead: 0.9, hem: 0.18, line: 0.04 };
/** Sway: slow swing and quick flutter about the top edge (rad), and their rates (rad a second). */
const SWAY = { swing: 0.12, flutter: 0.03, slow: 1.3, quick: 3.7 };

/** Build the valances, each band one instanced mesh over every bay; returns their sway update. */
function buildValances(group, mats) {
  const v = VALANCE;
  const bays = PORTICOES.flatMap((p) => p.cols.slice(1).map((x1, i) => ({
    x: (p.cols[i] + x1) / 2, y: p.top, z: p.z + p.out * v.ahead, w: x1 - p.cols[i] - 2 * v.gap, out: p.out, phase: i * 1.1 + p.z,
  })));
  // Unit-wide bands, scaled to each bay's width: the cloth, its border hem and the gold line above the hem
  const bands = [
    [v.drop, -v.drop / 2, mats.clothField, 0],
    [v.hem, -v.drop + v.hem / 2, mats.clothBorder, v.t],
    [v.line, -v.drop + v.hem + v.line / 2, mats.clothStripe, v.t],
  ].map(([h, y, mat, proud]) => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, h, v.t + proud).translate(0, y, 0), mat, bays.length);
    m.castShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  });
  const d = new THREE.Object3D();
  return function update(elapsed) {
    bays.forEach((b, i) => {
      const sway = Math.sin(elapsed * SWAY.slow + b.phase) * SWAY.swing + Math.sin(elapsed * SWAY.quick + b.phase) * SWAY.flutter;
      d.position.set(b.x, b.y, b.z);
      d.rotation.set(-b.out * Math.abs(sway), 0, 0);
      d.scale.set(b.w, 1, 1);
      d.updateMatrix();
      for (const m of bands) m.setMatrixAt(i, d.matrix);
    });
    for (const m of bands) m.instanceMatrix.needsUpdate = true;
  };
}

function buildBanners(group, mats) {
  const banners = [];
  const poleMat = mats.cedar;
  for (let i = 0; i < BANNERS.length; i++) {
    const [x, y, z, angle] = BANNERS[i];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 9.4, 6), poleMat);
    pole.position.set(x, y + 4.7, z);
    pole.castShadow = true;
    group.add(pole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.gold);
    finial.position.set(x, y + 9.5, z);
    group.add(finial);
    const pivot = new THREE.Group();
    pivot.position.set(x, y + 9.05, z);
    const geo = new THREE.PlaneGeometry(2.7, 3.7, 4, 3);
    geo.translate(1.35, -1.85, 0);
    const mesh = new THREE.Mesh(geo, mats.banner);
    mesh.castShadow = true;
    pivot.add(mesh);
    pivot.rotation.y = angle;
    group.add(pivot);
    banners.push({ pivot, angle, phase: i * 1.7 });
  }
  return banners;
}

export function buildDecor(scene, mats) {
  const group = new THREE.Group();
  group.name = 'decor';
  group.userData.walkThrough = true;
  scene.add(group);
  const banners = buildBanners(group, mats);
  const swayValances = buildValances(group, mats);
  swayValances(0);

  function update(_dt, elapsed) {
    for (const b of banners) {
      b.pivot.rotation.y = b.angle + Math.sin(elapsed * 1.7 + b.phase) * 0.26 + Math.sin(elapsed * 4.3 + b.phase) * 0.07;
      b.pivot.rotation.z = Math.sin(elapsed * 2.2 + b.phase * 1.3) * 0.045;
    }
    swayValances(elapsed);
  }
  return { group, update };
}
