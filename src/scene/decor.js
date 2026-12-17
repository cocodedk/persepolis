import * as THREE from 'three';

const BANNERS = [
  [-153.5, 12.16, -160.6, -0.7], [-153.5, 12.16, -143.4, -0.55],
  [-137, 12.16, -166, -0.62], [-137, 12.16, -138, -0.5],
  [-104, 12.16, -135, -0.78], [-34, 12.16, -130, -0.55],
  [38, 12.16, -92, -0.66], [86, 12.16, -92, -0.48],
];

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

  function update(_dt, elapsed) {
    for (const b of banners) {
      b.pivot.rotation.y = b.angle + Math.sin(elapsed * 1.7 + b.phase) * 0.26 + Math.sin(elapsed * 4.3 + b.phase) * 0.07;
      b.pivot.rotation.z = Math.sin(elapsed * 2.2 + b.phase * 1.3) * 0.045;
    }
  }
  return { group, update };
}
