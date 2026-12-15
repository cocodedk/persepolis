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

export function createSky(scene) {
  const uniforms = {
    topColor: { value: new THREE.Color('#437cb8') },
    horizonColor: { value: new THREE.Color('#f0dbb6') },
    exponent: { value: 0.62 },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2600, 32, 16),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  dome.frustumCulled = false;
  scene.add(dome);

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
  }

  return { dome, sunSprite, core, update };
}
