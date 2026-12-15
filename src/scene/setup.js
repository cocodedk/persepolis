import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { CAMERA } from '../config/constants.js';

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd8c3a3, 430, 2100);

  const camera = new THREE.PerspectiveCamera(
    CAMERA.fov,
    window.innerWidth / window.innerHeight,
    CAMERA.near,
    CAMERA.far
  );
  camera.position.set(...CAMERA.overviewPosition);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...CAMERA.overviewTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = CAMERA.minDistance;
  controls.maxDistance = CAMERA.maxDistance;
  controls.maxPolarAngle = Math.PI * 0.492;
  controls.screenSpacePanning = false;
  controls.zoomSpeed = 0.85;
  controls.rotateSpeed = 0.62;
  controls.panSpeed = 0.7;
  controls.update();

  const hemi = new THREE.HemisphereLight(0xcfe3f5, 0x9b8259, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0d0, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -330;
  sun.shadow.camera.right = 330;
  sun.shadow.camera.top = 320;
  sun.shadow.camera.bottom = -320;
  sun.shadow.camera.near = 60;
  sun.shadow.camera.far = 1300;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.6;
  sun.target.position.set(0, 16, 0);
  scene.add(sun, sun.target);

  const fill = new THREE.DirectionalLight(0xa9c7e8, 0.35);
  fill.position.set(-220, 180, -260);
  scene.add(fill);

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);

  return { renderer, scene, camera, controls, hemi, sun, fill, resize };
}
