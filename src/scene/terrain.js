import * as THREE from 'three';
import { TERRACE, PLAN, TOMB_BLUFF } from '../config/constants.js';
import { makeGroundTexture } from '../lib/textures.js';
import { seededRng, smoothstep, clamp } from '../lib/math.js';

function buildGround(scene) {
  const mat = new THREE.MeshStandardMaterial({
    map: makeGroundTexture(),
    roughness: 1,
    metalness: 0,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.08;
  mesh.receiveShadow = true;
  scene.add(mesh);

  // Pulvar river, a soft blue-green band west of the terrace
  const riverPts = [
    new THREE.Vector3(-640, 0.2, -620),
    new THREE.Vector3(-560, 0.2, -300),
    new THREE.Vector3(-590, 0.2, -40),
    new THREE.Vector3(-520, 0.2, 220),
    new THREE.Vector3(-470, 0.2, 520),
    new THREE.Vector3(-500, 0.2, 760),
  ];
  const curve = new THREE.CatmullRomCurve3(riverPts);
  const tube = new THREE.TubeGeometry(curve, 90, 22, 5, false);
  const river = new THREE.Mesh(
    tube,
    new THREE.MeshStandardMaterial({ color: 0x4f7f8f, roughness: 0.24, metalness: 0.18 })
  );
  river.scale.y = 0.018;
  river.position.y = 0.1;
  river.receiveShadow = false;
  scene.add(river);
}

function tombBluff(x, z) {
  const b = TOMB_BLUFF;
  const across = smoothstep(b.x0, b.x1, x);
  let along = 0;
  for (const t of [PLAN.tombNorth, PLAN.tombSouth]) {
    along = Math.max(along, 1 - smoothstep(b.halfFlat, b.halfFade, Math.abs(z - t.z)));
  }
  return b.rise * across * along;
}

/**
 * Iranica: the platform is flanked north and south by valleys, so its retaining walls
 * stand their full 12 m there. The hill rises only east of the terrace, fading in
 * over VALLEY_FADE metres past the east wall line.
 */
const VALLEY_FADE = 50;
/** Beside the valleys the hill's west edge comes down to the plain over this distance. */
const EDGE_FADE = 10;
/** The hill mesh starts at the terrace's east wall line. */
const HILL_X0 = TERRACE.halfWidth;
const HILL_X1 = 700;
/** Hill vertices crowd toward its west edge (x = u^HILL_CROWD) so the moat gets a shape. */
const HILL_CROWD = 1.5;
/**
 * Iranica: rainwater was led "into a deep moat dug behind the eastern fortification
 * wall and eventually into the plain". Its width, depth and water level are estimates.
 */
const MOAT = { x0: 151, x1: 159, floor: 3, water: 4, edge: 1.5 };

export function hillHeight(x, z) {
  const inside =
    x < TERRACE.halfWidth + 1 && Math.abs(z) < TERRACE.halfDepth + 1;
  if (inside) return TERRACE.topY - 1.6;
  const dx = Math.max(0, x - TERRACE.halfWidth);
  const dz = Math.max(0, Math.abs(z) - (TERRACE.halfDepth + 8));
  const dist = Math.hypot(dx, dz);
  if (dist === 0) return TERRACE.topY - 1.6;
  const base = TERRACE.topY + 104 * smoothstep(0, 250, dist);
  const cliff = 30 * smoothstep(0, 14, dx) * smoothstep(0, 24, dist);
  const ridge =
    Math.sin(x * 0.052 + z * 0.024) +
    0.62 * Math.sin(x * 0.03 - z * 0.066) +
    0.38 * Math.sin(z * 0.12 + x * 0.021);
  const ridgeAmp = 8.5 * smoothstep(14, 110, dist) * (0.65 + 0.35 * smoothstep(0, 60, dx));
  const gullies = -Math.abs(Math.sin(z * 0.06 + x * 0.018)) * 5 * smoothstep(20, 120, dist);
  const az = Math.abs(z);
  const valley = az > TERRACE.halfDepth
    ? smoothstep(HILL_X0, HILL_X0 + EDGE_FADE, x) * Math.max(
      smoothstep(HILL_X0, HILL_X0 + VALLEY_FADE, x),
      1 - smoothstep(TERRACE.halfDepth, TERRACE.halfDepth + VALLEY_FADE, az))
    : 1;
  const h = (base + cliff + ridge * ridgeAmp + gullies + tombBluff(x, z)) * valley;
  const trench = smoothstep(MOAT.x0 - MOAT.edge, MOAT.x0, x) * (1 - smoothstep(MOAT.x1 - MOAT.edge, MOAT.x1, x))
    * (1 - smoothstep(TERRACE.halfDepth, TERRACE.halfDepth + VALLEY_FADE, az));
  return h + (Math.min(h, MOAT.floor) - h) * trench;
}

function buildHill(scene) {
  const width = HILL_X1 - HILL_X0;
  const depth = 1100;
  const geo = new THREE.PlaneGeometry(width, depth, 74, 116);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const low = new THREE.Color('#7d6959');
  const mid = new THREE.Color('#987d68');
  const high = new THREE.Color('#b3947b');
  const scrub = new THREE.Color('#6b7250');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / width + 0.5;
    const x = HILL_X0 + width * u ** HILL_CROWD;
    const z = pos.getZ(i);
    const h = hillHeight(x, z);
    pos.setX(i, x);
    pos.setY(i, h);
    const t = clamp((h - 12) / 95, 0, 1);
    tmp.copy(low).lerp(mid, smoothstep(0.04, 0.42, t)).lerp(high, smoothstep(0.42, 0.85, t));
    const n = Math.sin(x * 0.11 + z * 0.13) * 0.5 + 0.5;
    if (h < 27 && x < 235) tmp.lerp(scrub, 0.3 + n * 0.32);
    const band = 0.5 + 0.5 * Math.sin(h * 0.5 + x * 0.012 + z * 0.02);
    tmp.multiplyScalar(0.86 + band * 0.17 + (n > 0.58 ? 0.04 : 0));
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 1,
    metalness: 0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(MOAT.x1 - MOAT.x0, 2 * TERRACE.halfDepth),
    new THREE.MeshStandardMaterial({ color: 0x4f7f8f, roughness: 0.24, metalness: 0.18 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set((MOAT.x0 + MOAT.x1) / 2, MOAT.water, 0);
  scene.add(water);
}

function buildRidgeRing(scene, radius, baseH, amp, color, phase, freq) {
  const segs = 160;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const h = baseH + amp * (0.5 + 0.3 * Math.sin(a * freq + phase) + 0.2 * Math.sin(a * freq * 2.3 + phase * 1.7));
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    positions.push(x, -6, z, x, h, z);
    if (i < segs) {
      const k = i * 2;
      indices.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: true })
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
}

function buildFarRidges(scene) {
  buildRidgeRing(scene, 1480, 62, 96, '#7d8598', 1.2, 3.1);
  buildRidgeRing(scene, 1800, 108, 118, '#989eae', 4.1, 2.2);
}

function buildRoad(scene) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xb99f78, roughness: 1 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(250, 13), mat);
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = 0.64;
  road.position.set(-276, 0.05, -238);
  road.receiveShadow = true;
  scene.add(road);
  // approach apron to the stairway
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(88, 112), mat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-206, -0.05, -152);
  apron.receiveShadow = true;
  scene.add(apron);
}

export function buildTerrain(scene) {
  const group = new THREE.Group();
  group.name = 'terrain';
  scene.add(group);
  buildGround(scene);
  buildHill(scene);
  buildFarRidges(scene);
  buildRoad(scene);
  return group;
}
