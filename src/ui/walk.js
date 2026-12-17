import * as THREE from 'three';
import { WALK } from '../config/constants.js';
import { clamp } from '../lib/math.js';

const DOWN = new THREE.Vector3(0, -1, 0);
/** Body-ray offsets across the walking direction, in units of WALK.radius. */
const SIDES = [0, -1, 1];

/**
 * First-person walker: keeps the eye WALK.eye above the ground, climbs steps up
 * to WALK.stepUp, and stops at anything solid within WALK.radius.
 */
export function createWalker(camera) {
  const ray = new THREE.Raycaster();
  const feet = new THREE.Vector3();
  const origin = new THREE.Vector3();
  const dir = new THREE.Vector3();
  let all = [];
  let boxes = [];
  let solids = [];
  let yaw = 0;
  let pitch = 0;

  function groundAt(x, z, fromY) {
    ray.set(origin.set(x, fromY + WALK.stepUp + WALK.probeLift, z), DOWN);
    ray.far = WALK.probeDown;
    const hit = ray.intersectObjects(solids, false)[0];
    return hit ? hit.point.y : null;
  }

  function hitsWall(dx, dz) {
    const len = Math.hypot(dx, dz);
    dir.set(dx / len, 0, dz / len);
    ray.far = len + WALK.radius;
    // The centreline and one ray WALK.radius to each side, so corners keep their clearance.
    for (const side of SIDES) {
      const ox = -dir.z * side * WALK.radius;
      const oz = dir.x * side * WALK.radius;
      for (const h of WALK.bodyRays) {
        ray.set(origin.set(feet.x + ox, feet.y + h, feet.z + oz), dir);
        if (ray.intersectObjects(solids, false).length) return true;
      }
    }
    return false;
  }

  /** Move by (dx, dz) if nothing blocks it; returns true when the step was taken. */
  function tryStep(dx, dz) {
    if (hitsWall(dx, dz)) return false;
    const g = groundAt(feet.x + dx, feet.z + dz, feet.y);
    if (g === null || g - feet.y > WALK.stepUp) return false;
    feet.set(feet.x + dx, g, feet.z + dz);
    return true;
  }

  /** One sub-step with wall sliding: the full step, else each axis alone. Returns metres moved. */
  function move(dx, dz) {
    // Ray only against meshes whose bounds reach the walker.
    solids = all.filter((_, i) => boxes[i].distanceToPoint(feet) < WALK.nearMargin);
    const x0 = feet.x;
    const z0 = feet.z;
    if (!tryStep(dx, dz) && !(dx && tryStep(dx, 0)) && dz) tryStep(0, dz);
    return Math.hypot(feet.x - x0, feet.z - z0);
  }

  /**
   * Walk `dist` metres along the local direction (forward, right) in sub-steps no
   * longer than a stair tread; stops at the first step a wall cuts short.
   */
  function stride(forward, right, dist) {
    const n = Math.ceil(dist / WALK.subStep);
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const dx = ((-sin * forward + cos * right) * dist) / n;
    const dz = ((-cos * forward - sin * right) * dist) / n;
    const full = Math.hypot(dx, dz);
    let moved = 0;
    for (let i = 0; i < n; i++) {
      const d = move(dx, dz);
      moved += d;
      if (d < full * WALK.fullStep) return { moved, blocked: true };
    }
    return { moved, blocked: false };
  }

  function syncCamera() {
    camera.position.set(feet.x, feet.y + WALK.eye, feet.z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  return {
    /** Start walking among `meshes`; `start` defaults to the foot of the Great Stairway. */
    enter(meshes, start = WALK.start) {
      all = meshes;
      // A geometry bounding box lets each ray reject a mesh before testing triangles.
      for (const m of meshes) if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      boxes = meshes.map((m) => new THREE.Box3().setFromObject(m));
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
      pitch = clamp(pitch - dPitch, -WALK.maxPitch, WALK.maxPitch);
      syncCamera();
    },
    /** forward/right are -1..1 intents for this frame. */
    update(dt, forward, right, run) {
      const len = Math.hypot(forward, right);
      if (!len) return;
      // Normalised so a diagonal is no faster than a straight walk.
      stride(forward / len, right / len, (run ? WALK.runSpeed : WALK.speed) * dt);
      syncCamera();
    },
    /** Turn by `turnDeg`, then walk `metres` (negative walks back); for the walk tool. */
    walkFor(metres, turnDeg) {
      yaw -= THREE.MathUtils.degToRad(turnDeg);
      const res = metres ? stride(Math.sign(metres), 0, Math.abs(metres)) : { moved: 0, blocked: false };
      syncCamera();
      return res;
    },
    get pose() {
      const heading = THREE.MathUtils.euclideanModulo(-THREE.MathUtils.radToDeg(yaw), 360);
      return { position: [feet.x, feet.y, feet.z], heading };
    },
  };
}
