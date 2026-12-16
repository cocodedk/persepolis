import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { seededRng } from '../lib/math.js';
import { TERRACE } from '../config/constants.js';
import { hillHeight } from './terrain.js';

/** Keep the plain's trees out of the Pulvar (its band is 22 m each side of x ≈ -540) and off the stair apron. */
const RIVER = { x: -540, halfW: 40 };
const APRON = { x0: -250, x1: -162, z0: -208, z1: -96 };
const onApron = (x, z) => x > APRON.x0 && x < APRON.x1 && z > APRON.z0 && z < APRON.z1;
/** Ground height on the plain: the hill rises only east of the terrace. */
const groundY = (x, z) => (x > TERRACE.halfWidth ? hillHeight(x, z) : 0);

function cypressGeometry() {
  const trunk = new THREE.CylinderGeometry(0.16, 0.26, 1.6, 5);
  trunk.translate(0, 0.8, 0);
  const c1 = new THREE.ConeGeometry(1.25, 4.6, 6);
  c1.translate(0, 3.7, 0);
  const c2 = new THREE.ConeGeometry(0.95, 3.6, 6);
  c2.translate(0, 5.5, 0);
  const c3 = new THREE.ConeGeometry(0.58, 2.8, 6);
  c3.translate(0, 7.2, 0);
  return mergeGeometries([trunk, c1, c2, c3], false);
}

function frondCrownGeometry() {
  const parts = [];
  const frondCount = 9;
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2;
    const geo = new THREE.PlaneGeometry(0.82, 3.1, 1, 3);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v) + 1.55;
      pos.setZ(v, -0.16 * y * y);
      pos.setX(v, pos.getX(v) * (1 - y / 5));
    }
    geo.rotateX(-Math.PI / 2 + 0.32);
    geo.rotateY(a);
    geo.translate(Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1);
    parts.push(geo);
  }
  return mergeGeometries(parts, false);
}

export function addVegetation(scene) {
  const group = new THREE.Group();
  group.name = 'vegetation';
  scene.add(group);
  const rng = seededRng(77);

  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x3c5a3a, roughness: 0.95 });
  const palmGreen = new THREE.MeshStandardMaterial({
    color: 0x53784a,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5c3c, roughness: 0.95 });

  // ---- Cypress groves on the plain ----
  const cypressPositions = [];
  let guard = 0;
  while (cypressPositions.length < 130 && guard++ < 1200) {
    const x = -520 + rng() * 650;
    const z = -470 + rng() * 960;
    const inTerrace = x > -168 && x < 140 && z > -242 && z < 242;
    if (inTerrace) continue;
    if (x > 135) continue;
    // keep the processional road clear
    const roadDist = Math.abs((z + 232) - 0.72 * (x + 254));
    if (roadDist < 28 && x > -330 && x < -140) continue;
    if (Math.abs(x - RIVER.x) < RIVER.halfW || onApron(x, z)) continue;
    cypressPositions.push([x, groundY(x, z), z, 0.75 + rng() * 0.75]);
  }
  // planted avenues inside the terrace and beside courts
  const terraceTrees = [
    [-136, 12, -140, 0.62], [-136, 12, -164, 0.62],
    [-46, 12, -136, 0.66], [-94, 12, -136, 0.66],
    [-126, 12, -22, 0.68], [-126, 12, 34, 0.68],
    [-40, 12, 62, 0.62], [36, 12, 26, 0.62],
    [32, 12, 118, 0.64], [40, 12, 128, 0.64],
    [-44, 12, 146, 0.62], [-44, 12, 182, 0.62],
    [112, 12, 118, 0.66], [48, 12, 206, 0.64],
  ];
  for (const t of terraceTrees) cypressPositions.push(t);

  const cypressMesh = new THREE.InstancedMesh(
    cypressGeometry(),
    cypressMat,
    cypressPositions.length
  );
  const dummy = new THREE.Object3D();
  cypressPositions.forEach((p, i) => {
    dummy.position.set(p[0], p[1], p[2]);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.setScalar(p[3]);
    dummy.updateMatrix();
    cypressMesh.setMatrixAt(i, dummy.matrix);
  });
  cypressMesh.castShadow = true;
  cypressMesh.receiveShadow = true;
  group.add(cypressMesh);

  // ---- Date palms scattered in gardens and courts ----
  const palmSpots = [];
  guard = 0;
  while (palmSpots.length < 34 && guard++ < 800) {
    const x = -420 + rng() * 470;
    const z = -360 + rng() * 760;
    if (x > -170 && x < 135 && z > -240 && z < 240) continue;
    if (x > 130) continue;
    if (Math.abs(x - RIVER.x) < RIVER.halfW || onApron(x, z)) continue;
    palmSpots.push([x, groundY(x, z), z, 0.8 + rng() * 0.55]);
  }
  const courtPalms = [
    [-118, 12, -132, 0.6], [-24, 12, -132, 0.6],
    [16, 12.8, 144, 0.62], [-36, 12, 128, 0.58],
    [100, 12, 206, 0.64],
  ];
  for (const p of courtPalms) palmSpots.push(p);

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 5.0, 6);
  trunkGeo.translate(0, 2.5, 0);
  const crownGeo = frondCrownGeometry();
  const trunks = new THREE.InstancedMesh(trunkGeo, palmTrunkMat, palmSpots.length);
  const crowns = new THREE.InstancedMesh(crownGeo, palmGreen, palmSpots.length);
  palmSpots.forEach((p, i) => {
    dummy.position.set(p[0], p[1], p[2]);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.setScalar(p[3]);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.y += 5.0 * p[3];
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  });
  trunks.castShadow = true;
  trunks.receiveShadow = true;
  crowns.castShadow = true;
  group.add(trunks, crowns);

  // ---- Low garden beds in the southern courts ----
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x5f7548, roughness: 1 });
  const beds = [
    [-24, 156, 20, 22, 12.8], [-70, -140, 30, 5, 12.16],
  ];
  for (const [x, z, w, d, top] of beds) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), bedMat);
    bed.position.set(x, top + 0.19, z);
    bed.receiveShadow = true;
    group.add(bed);
  }

  return group;
}
