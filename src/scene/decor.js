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

function birdGeometry() {
  const geo = new THREE.BufferGeometry();
  const v = new Float32Array([
    0, 0, 0.55,
    -1.35, 0.12, -0.3,
    -0.25, 0, 0.05,
    0, 0, 0.55,
    0.25, 0, 0.05,
    1.35, 0.12, -0.3,
    0, 0, 0.55,
    -0.1, 0, -0.55,
    0.1, 0, -0.55,
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(v, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildBirds(group) {
  const count = 12;
  const mesh = new THREE.InstancedMesh(
    birdGeometry(),
    new THREE.MeshStandardMaterial({ color: 0x2b2620, roughness: 0.9, side: THREE.DoubleSide }),
    count
  );
  mesh.frustumCulled = false;
  const birds = [];
  for (let i = 0; i < count; i++) {
    birds.push({
      radius: 55 + (i % 5) * 13,
      height: 62 + (i % 4) * 7,
      speed: 0.1 + (i % 3) * 0.025,
      phase: (i / count) * Math.PI * 2,
      offset: new THREE.Vector3(210 + ((i * 37) % 60) - 30, 0, 30 + ((i * 53) % 80) - 40),
      scale: 1.2 + (i % 4) * 0.3,
    });
  }
  group.add(mesh);
  return { mesh, birds };
}

export function buildDecor(scene, mats) {
  const group = new THREE.Group();
  group.name = 'decor';
  group.userData.walkThrough = true;
  scene.add(group);
  const banners = buildBanners(group, mats);
  const { mesh, birds } = buildBirds(group);
  const dummy = new THREE.Object3D();

  function update(_dt, elapsed) {
    for (const b of banners) {
      b.pivot.rotation.y = b.angle + Math.sin(elapsed * 1.7 + b.phase) * 0.26 + Math.sin(elapsed * 4.3 + b.phase) * 0.07;
      b.pivot.rotation.z = Math.sin(elapsed * 2.2 + b.phase * 1.3) * 0.045;
    }
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const a = elapsed * b.speed + b.phase;
      const x = b.offset.x + Math.cos(a) * b.radius;
      const z = b.offset.z + Math.sin(a) * b.radius * 1.25;
      const y = b.height + Math.sin(elapsed * 0.8 + b.phase) * 4.5;
      const dx = -Math.sin(a) * b.radius * b.speed;
      const dz = Math.cos(a) * b.radius * 1.25 * b.speed;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0.12 * Math.sin(elapsed * 3 + b.phase), Math.atan2(dx, dz), 0.14 * Math.sin(elapsed * 2.4 + b.phase));
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { group, update };
}
