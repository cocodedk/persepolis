import * as THREE from 'three';
import { seededRng } from '../../lib/math.js';
import { riverX, RIVER_HALF_W } from './river.js';
import { builtOn, TERRACE_BOX } from './ground-rules.js';

/** Grass tufts on the plain around the terrace's foot and along the river, swaying in the wind. */
const TUFTS = 9000;
const AREA = { x0: -560, x1: 145, z0: -420, z1: 420 };
/** Grass is thickest at the terrace's foot, thinning to FLOOR_DENSITY by FALLOFF metres out. */
const FALLOFF = 150;
const FLOOR_DENSITY = 0.25;
const ROAD_CLEAR = 1;
/** Grass grows this far into the river's banks. */
const RIVER_GRASS_REACH = 4;
const BLADE = { w: 0.22, h: 0.9 };
const BLADES = 5;
const WIND = { speed: 1.6, sway: 0.18, scale: 0.05 };
const HUE = { base: 0.16, spread: 0.07 };


/** A tuft: several thin blades leaning outward round the centre, tips lighter than roots. */
function tuftGeometry() {
  const pos = [];
  const col = [];
  for (let i = 0; i < BLADES; i++) {
    const a = (i / BLADES) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const lean = 0.25;
    const h = BLADE.h * (0.7 + (i % 3) * 0.2);
    pos.push(-s * BLADE.w, 0, c * BLADE.w, s * BLADE.w, 0, -c * BLADE.w, c * lean, h, s * lean);
    col.push(0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 1, 1, 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Bends each blade's tip with the wind; roots (y = 0) stay put. */
function windMaterial(time) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float gust = sin(uTime * ${WIND.speed.toFixed(2)} + (wp.x + wp.z) * ${WIND.scale.toFixed(2)});
        // The wind blows along world +x: turn that into the tuft's own frame
        vec3 windLocal = normalize(transpose(mat3(instanceMatrix)) * vec3(1.0, 0.0, 0.0));
        transformed.xz += windLocal.xz * gust * ${WIND.sway.toFixed(2)} * position.y;`,
      );
  };
  return mat;
}

export function buildGrass(scene) {
  const rng = seededRng(91);
  const time = { value: 0 };
  const mesh = new THREE.InstancedMesh(tuftGeometry(), windMaterial(time), TUFTS);
  mesh.name = 'grass';
  mesh.userData.walkThrough = true;
  mesh.receiveShadow = true;
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  let n = 0;
  for (let guard = 0; n < TUFTS && guard < TUFTS * 8; guard++) {
    const x = AREA.x0 + rng() * (AREA.x1 - AREA.x0);
    const z = AREA.z0 + rng() * (AREA.z1 - AREA.z0);
    if (builtOn(x, z, ROAD_CLEAR)) continue;
    const b = TERRACE_BOX;
    const dist = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
    if (rng() > Math.max(FLOOR_DENSITY, 1 - dist / FALLOFF)) continue;
    if (Math.abs(x - riverX(z)) < RIVER_HALF_W - RIVER_GRASS_REACH) continue;
    d.position.set(x, 0, z);
    d.rotation.set(0, rng() * Math.PI * 2, 0);
    d.scale.setScalar(0.7 + rng() * 0.9);
    d.updateMatrix();
    mesh.setMatrixAt(n, d.matrix);
    mesh.setColorAt(n, c.setHSL(HUE.base + rng() * HUE.spread, 0.38, 0.32 + rng() * 0.12));
    n++;
  }
  mesh.count = n;
  scene.add(mesh);
  return { mesh, update: (elapsed) => (time.value = elapsed) };
}
