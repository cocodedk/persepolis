import * as THREE from 'three';
import { hillHeight } from '../terrain.js';

/**
 * Birds with beating wings: swallows skimming low over the plain and the terrace, and
 * kites wheeling high over the Royal Hill on the updraught (flocks and paths estimated).
 */
const FLOCKS = [
  { name: 'kites', count: 6, centre: [260, 0, 20], radius: [40, 90], height: [30, 60], speed: 0.09, flap: 2.2, glide: 0.75, size: 1.6, color: 0x4a3a2a },
  { name: 'swallows', count: 18, centre: [-60, 0, -40], radius: [40, 160], height: [44, 60], speed: 0.35, flap: 14, glide: 0.2, size: 0.45, color: 0x1e2230 },
];
/** How far a wing swings up and down while flapping, in radians. */
const WING_SWING = 0.7;
/** A bird's body (radius, length) and wing (span, leading and trailing edge), metres before scaling. */
const BODY = { r: 0.16, len: 1.1 };
const WING = { span: 1.4, lead: 0.3, trail: 0.25 };
const STRETCH = 1.25;
/** Birds rise and fall on their orbit, bank into the turn, and hold their wings this high while gliding. */
const BOB = { rate: 0.7, height: 4 };
const BANK = 0.35;
const GLIDE_WING = 0.15;
/** A flock's height range is measured above the highest ground under each orbit; swallows keep above the roofs (about 37 m). */
const ORBIT_SAMPLES = 32;

/** The highest ground under a circling bird's orbit. */
function orbitGround(centre, radius) {
  let top = 0;
  for (let k = 0; k < ORBIT_SAMPLES; k++) {
    const a = (k / ORBIT_SAMPLES) * Math.PI * 2;
    top = Math.max(top, hillHeight(centre[0] + Math.cos(a) * radius, centre[2] + Math.sin(a) * radius * STRETCH));
  }
  return top;
}

function bodyGeometry() {
  return new THREE.ConeGeometry(BODY.r, BODY.len, 5).rotateX(Math.PI / 2);
}

/** A swept triangular wing reaching out along +x from the body. */
function wingGeometry() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, WING.lead, WING.span, 0, -WING.trail, 0, 0, -WING.trail], 3));
  geo.computeVertexNormals();
  return geo;
}

function flock(spec, group) {
  const mat = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.9, side: THREE.DoubleSide });
  const meshes = [bodyGeometry(), wingGeometry(), wingGeometry().scale(-1, 1, 1)].map((g) => {
    const m = new THREE.InstancedMesh(g, mat, spec.count);
    m.frustumCulled = false;
    group.add(m);
    return m;
  });
  const birds = [];
  for (let i = 0; i < spec.count; i++) {
    const t = i / spec.count;
    birds.push({
      radius: spec.radius[0] + ((i * 7) % spec.count) / spec.count * (spec.radius[1] - spec.radius[0]),
      height: 0,
      phase: t * Math.PI * 2,
      dir: i % 3 === 0 ? -1 : 1,
      speed: spec.speed * (0.8 + ((i * 3) % 5) * 0.1),
    });
  }
  for (const [i, b] of birds.entries()) {
    const lift = spec.height[0] + ((i * 5) % spec.count) / spec.count * (spec.height[1] - spec.height[0]);
    b.height = orbitGround(spec.centre, b.radius) + lift;
  }
  return { spec, meshes, birds };
}

export function buildBirds(scene) {
  const group = new THREE.Group();
  group.name = 'birds';
  group.userData.walkThrough = true;
  scene.add(group);
  const flocks = FLOCKS.map((f) => flock(f, group));
  const d = new THREE.Object3D();
  const wing = new THREE.Object3D();

  function update(elapsed) {
    for (const { spec, meshes, birds } of flocks) {
      const [body, left, right] = meshes;
      birds.forEach((b, i) => {
        const a = b.phase + elapsed * b.speed * b.dir;
        const x = spec.centre[0] + Math.cos(a) * b.radius;
        const z = spec.centre[2] + Math.sin(a) * b.radius * STRETCH;
        const y = b.height + Math.sin(elapsed * BOB.rate + b.phase) * BOB.height;
        const heading = Math.atan2(-Math.sin(a) * b.dir, Math.cos(a) * STRETCH * b.dir);
        d.position.set(x, y, z);
        d.rotation.set(0, heading, -BANK * b.dir);
        d.scale.setScalar(spec.size);
        d.updateMatrix();
        body.setMatrixAt(i, d.matrix);
        // Beat, then glide for part of each cycle
        const cycle = (elapsed * spec.flap + b.phase * 3) % (Math.PI * 2);
        const beat = cycle < Math.PI * 2 * (1 - spec.glide) ? Math.sin(cycle / (1 - spec.glide)) : GLIDE_WING;
        for (const [m, s] of [[left, 1], [right, -1]]) {
          wing.matrix.makeRotationZ(s * beat * WING_SWING);
          wing.matrix.premultiply(d.matrix);
          m.setMatrixAt(i, wing.matrix);
        }
      });
      for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, update };
}
