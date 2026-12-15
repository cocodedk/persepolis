import * as THREE from 'three';
import { easeInOutCubic } from '../lib/math.js';

/** Smooth camera flight between overview and monument presets. */
export function createFlyer(camera, controls, reducedMotion = false) {
  let flight = null;

  function flyTo(preset, duration = 1.8) {
    const dur = reducedMotion ? 0.01 : duration;
    flight = {
      t: 0,
      dur,
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: new THREE.Vector3(...preset.position),
      toTarget: new THREE.Vector3(...preset.target),
    };
    controls.enabled = true;
  }

  function cancel() {
    flight = null;
  }

  controls.addEventListener('start', cancel);

  function update(dt) {
    if (!flight) return;
    flight.t += dt;
    const k = easeInOutCubic(Math.min(1, flight.t / flight.dur));
    camera.position.lerpVectors(flight.fromPos, flight.toPos, k);
    controls.target.lerpVectors(flight.fromTarget, flight.toTarget, k);
    if (flight.t >= flight.dur) flight = null;
  }

  return {
    flyTo,
    cancel,
    update,
    get active() {
      return flight !== null;
    },
  };
}
