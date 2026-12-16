import * as THREE from 'three';
import { seededRng } from '../../lib/math.js';
import { riverX, RIVER_HALF_W } from './river.js';

/** Grass tufts on the plain around the terrace's foot and along the river, swaying in the wind. */
const TUFTS = 9000;
const AREA = { x0: -560, x1: 145, z0: -420, z1: 420 };
const TERRACE_BOX = { x0: -152, x1: 152, z0: -229, z1: 229 };
const APRON = { x0: -250, x1: -162, z0: -208, z1: -96 };
const BLADE = { w: 0.22, h: 0.9 };
const BLADES = 5;
const WIND = { speed: 1.6, sway: 0.18, scale: 0.05 };
const HUE = { base: 0.16, spread: 0.07 };

const inBox = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;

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
        transformed.x += gust * ${WIND.sway.toFixed(2)} * position.y;`,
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
  for (let guard = 0; n < TUFTS && guard < TUFTS * 4; guard++) {
    // Denser near the terrace: square the random offset toward its foot
    const u = rng() ** 1.6;
    const x = AREA.x1 - u * (AREA.x1 - AREA.x0);
    const z = AREA.z0 + rng() * (AREA.z1 - AREA.z0);
    if (inBox(TERRACE_BOX, x, z) || inBox(APRON, x, z)) continue;
    if (Math.abs(x - riverX(z)) < RIVER_HALF_W - 4) continue;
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
