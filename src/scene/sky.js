import * as THREE from 'three';
import { makeGlowTexture } from '../lib/textures.js';

const VERTEX = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 horizonColor;
  uniform float exponent;
  varying vec3 vWorldPosition;
  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, -0.1, 1.0);
    float k = pow(max(h, 0.0), exponent);
    vec3 col = mix(horizonColor, topColor, k);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSky(scene, renderer) {
  const uniforms = {
    topColor: { value: new THREE.Color('#437cb8') },
    horizonColor: { value: new THREE.Color('#f0dbb6') },
    exponent: { value: 0.62 },
  };
  const skyMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 16), skyMaterial);
  dome.frustumCulled = false;
  dome.userData.walkThrough = true;
  scene.add(dome);

  // Image-based lighting: render the sky (plus a bright sun disc) into a PMREM
  // cubemap so metal, glaze and water reflect the sky instead of looking flat.
  let pmrem = null;
  let envScene = null;
  let envSun = null;
  let envRT = null;
  let envTimer = null;
  const envSunColor = new THREE.Color();
  if (renderer) {
    pmrem = new THREE.PMREMGenerator(renderer);
    envScene = new THREE.Scene();
    const envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMaterial);
    envScene.add(envDome);
    envSun = new THREE.Mesh(
      new THREE.SphereGeometry(3, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff6dd, fog: false })
    );
    envScene.add(envSun);
  }

  function rebuildEnv() {
    if (!pmrem) return;
    const rt = pmrem.fromScene(envScene, 0.03);
    if (envRT) envRT.dispose();
    envRT = rt;
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.45;
  }

  const glowTex = makeGlowTexture();
  const sunSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfff0cc,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  sunSprite.scale.setScalar(360);
  scene.add(sunSprite);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(26, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff6dd, fog: false })
  );
  scene.add(core);

  function update(cfg) {
    uniforms.topColor.value.copy(cfg.top);
    uniforms.horizonColor.value.copy(cfg.horizon);
    const pos = cfg.dir.clone().multiplyScalar(2250);
    sunSprite.position.copy(pos);
    core.position.copy(cfg.dir.clone().multiplyScalar(2230));
    sunSprite.material.color.copy(cfg.sunDisk);
    core.material.color.copy(cfg.sunDisk);
    sunSprite.material.opacity = cfg.hour > 17.4 || cfg.hour < 6.6 ? 0.75 : 0.92;
    if (envSun) {
      envSun.position.copy(cfg.dir).multiplyScalar(34);
      envSunColor.copy(cfg.sunDisk).multiplyScalar(4);
      envSun.material.color.copy(envSunColor);
    }
    if (pmrem) {
      if (!envRT) rebuildEnv();
      else if (!envTimer) {
        envTimer = window.setTimeout(() => {
          envTimer = null;
          rebuildEnv();
        }, 90);
      }
    }
  }

  return { dome, sunSprite, core, update };
}
