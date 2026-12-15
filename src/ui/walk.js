import * as THREE from 'three';
import { WALK } from '../config/constants.js';

const DOWN = new THREE.Vector3(0, -1, 0);

/**
 * First-person walker: keeps the eye WALK.eye above the ground, climbs steps up
 * to WALK.stepUp, and stops at anything solid within WALK.radius.
 */
export function createWalker(camera) {
  const ray = new THREE.Raycaster();
  const feet = new THREE.Vector3();
  let all = [];
  let solids = [];
  let spheres = [];
  let yaw = 0;
  let pitch = 0;

  function groundAt(x, z, fromY) {
    ray.set(new THREE.Vector3(x, fromY + WALK.stepUp + 0.05, z), DOWN);
    ray.far = WALK.probeDown;
    const hit = ray.intersectObjects(solids, false)[0];
    return hit ? hit.point.y : null;
  }

  function hitsWall(x, z, dx, dz) {
    const len = Math.hypot(dx, dz);
    if (len === 0) return false;
    const dir = new THREE.Vector3(dx / len, 0, dz / len);
    ray.far = len + WALK.radius;
    for (const h of WALK.bodyRays) {
      ray.set(new THREE.Vector3(x, feet.y + h, z), dir);
      if (ray.intersectObjects(solids, false).length) return true;
    }
    return false;
  }

  /** Move by (dx, dz) if nothing blocks it; returns true when the step was taken. */
  function tryStep(dx, dz) {
    if (hitsWall(feet.x, feet.z, dx, dz)) return false;
    const nx = feet.x + dx;
    const nz = feet.z + dz;
    const g = groundAt(nx, nz, feet.y);
    if (g === null || g - feet.y > WALK.stepUp) return false;
    feet.set(nx, g, nz);
    return true;
  }

  /** Ray only against meshes whose bounds reach the walker (keeps each step cheap). */
  function nearby() {
    solids = all.filter((_, i) => spheres[i].distanceToPoint(feet) < WALK.nearMargin);
  }

  /** Move with wall sliding: try the full step, then each axis alone. Returns metres moved. */
  function move(dx, dz) {
    nearby();
    const x0 = feet.x;
    const z0 = feet.z;
    if (!tryStep(dx, dz) && !tryStep(dx, 0)) tryStep(0, dz);
    return Math.hypot(feet.x - x0, feet.z - z0);
  }

  function syncCamera() {
    camera.position.set(feet.x, feet.y + WALK.eye, feet.z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  return {
    enter(meshes, start) {
      all = meshes;
      spheres = meshes.map((m) => {
        if (m.isInstancedMesh) m.computeBoundingSphere();
        const s = (m.isInstancedMesh ? m.boundingSphere : m.geometry.boundingSphere).clone();
        return s.applyMatrix4(m.matrixWorld);
      });
      solids = meshes;
      yaw = start.yaw;
      pitch = 0;
      feet.set(start.x, start.y, start.z);
      const g = groundAt(start.x, start.z, start.y);
      if (g !== null) feet.y = g;
      syncCamera();
    },
    look(dYaw, dPitch) {
      yaw -= dYaw;
      pitch = Math.max(-WALK.maxPitch, Math.min(WALK.maxPitch, pitch - dPitch));
      syncCamera();
    },
    /** forward/right are -1..1 intents; returns true if the walker moved. */
    update(dt, forward, right, run) {
      if (!forward && !right) return false;
      const dist = (run ? WALK.runSpeed : WALK.speed) * dt;
      // Sub-step so a slow frame never takes a stride longer than a stair tread.
      const n = Math.max(1, Math.ceil(dist / WALK.toolStep));
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      const dx = ((-sin * forward + cos * right) * dist) / n;
      const dz = ((-cos * forward - sin * right) * dist) / n;
      let moved = 0;
      for (let i = 0; i < n; i++) moved += move(dx, dz);
      syncCamera();
      return moved > 0;
    },
    /** Turn by `turnDeg`, then walk `metres` forward in short steps; for the walk tool. */
    walkFor(metres, turnDeg) {
      yaw -= THREE.MathUtils.degToRad(turnDeg);
      const n = Math.ceil(Math.abs(metres) / WALK.toolStep);
      const step = n ? metres / n : 0;
      let moved = 0;
      for (let i = 0; i < n; i++) {
        const d = move(-Math.sin(yaw) * step, -Math.cos(yaw) * step);
        moved += d;
        if (d < Math.abs(step) * WALK.fullStep) break;
      }
      syncCamera();
      return { moved, blocked: moved < Math.abs(metres) - WALK.epsilon };
    },
    get pose() {
      const heading = (((-THREE.MathUtils.radToDeg(yaw)) % 360) + 360) % 360;
      return { position: [feet.x, feet.y, feet.z], heading };
    },
  };
}
