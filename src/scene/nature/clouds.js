import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { seededRng } from '../../lib/math.js';

/**
 * Fair-weather spring clouds: low-poly puffs in a ring round the site, beyond the orbit
 * camera's reach, so they stand above the horizon from every view and never hide the
 * terrace; the ring turns slowly (sizes, heights and speed estimated).
 */
const CLOUDS = 34;
/** Puffs per cloud, their radius range, spacing, and scatter in height and depth. */
const PUFFS = { min: 4, max: 8, r: 18, rSpread: 22, gap: 22, jitter: 10, rise: 8, depth: 30, flatten: 0.55 };
const RING = { rMin: 1100, rMax: 2100, yMin: 240, yMax: 460 };
/** Turn rate of the ring, radians per second. */
const DRIFT = 0.002;
const SHADE = { lit: 0xfffaf0, shadow: 0xc9c4bf };
const OPACITY = 0.92;

function cloudGeometry(rng) {
  const parts = [];
  const n = PUFFS.min + Math.floor(rng() * (PUFFS.max - PUFFS.min));
  for (let i = 0; i < n; i++) {
    const r = PUFFS.r + rng() * PUFFS.rSpread;
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.scale(1, PUFFS.flatten, 1).translate((i - n / 2) * PUFFS.gap + rng() * PUFFS.jitter, rng() * PUFFS.rise, (rng() - 0.5) * PUFFS.depth);
    parts.push(g);
  }
  return parts;
}

export function buildClouds(scene) {
  const rng = seededRng(23);
  const mat = new THREE.MeshLambertMaterial({
    color: SHADE.lit,
    emissive: SHADE.shadow,
    emissiveIntensity: 0.35,
    flatShading: true,
    transparent: true,
    opacity: OPACITY,
    fog: false,
    depthWrite: false,
  });
  const group = new THREE.Group();
  group.name = 'clouds';
  group.userData.walkThrough = true;
  for (let i = 0; i < CLOUDS; i++) {
    // One mesh per cloud keeps the draw calls down
    const cloud = new THREE.Mesh(mergeGeometries(cloudGeometry(rng)), mat);
    const a = rng() * Math.PI * 2;
    const r = RING.rMin + rng() * (RING.rMax - RING.rMin);
    cloud.position.set(Math.cos(a) * r, RING.yMin + rng() * (RING.yMax - RING.yMin), Math.sin(a) * r);
    cloud.scale.setScalar(1 + r / RING.rMax);
    cloud.rotation.y = rng() * Math.PI;
    group.add(cloud);
  }
  scene.add(group);

  function update(dt) {
    group.rotation.y += DRIFT * dt;
  }
  /** Warm the clouds with the low sun at dawn and dusk. */
  function setLight(cfg) {
    mat.color.set(SHADE.lit).lerp(cfg.sun, 0.35);
    mat.emissive.set(SHADE.shadow).lerp(cfg.horizon, 0.5);
  }
  return { group, update, setLight };
}
