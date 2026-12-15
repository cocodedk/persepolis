import { WALK, CAMERA, MODE } from '../config/constants.js';
import { createWalker } from './walk.js';

const SKIP_GROUPS = new Set(['life', 'decor']);
const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA'],
  right: ['KeyD'],
  turnLeft: ['ArrowLeft'],
  turnRight: ['ArrowRight'],
};

function inSkippedGroup(obj) {
  for (let o = obj; o; o = o.parent) if (SKIP_GROUPS.has(o.name)) return true;
  return false;
}

/**
 * Switches between the aerial orbit view and walking on the ground. While
 * walking, door leaves and the dark panels behind doorways are hidden so every
 * doorway can be entered.
 */
export function createWalkMode({ stage, world, canvas, onChange }) {
  const { camera, controls, scene } = stage;
  const walker = createWalker(camera);
  const passable = new Set([world.mats.door, world.mats.doorwayBack]);
  const held = new Set();
  let active = false;
  let hidden = [];

  function collectSolids() {
    const solids = [];
    hidden = [];
    scene.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      if (passable.has(o.material)) {
        o.visible = false;
        hidden.push(o);
        return;
      }
      if (inSkippedGroup(o)) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      if (o.geometry.boundingSphere.radius > WALK.maxSolidRadius) return;
      solids.push(o);
    });
    return solids;
  }

  /** Mouse look needs pointer lock, which the browser grants only after a click. */
  function lockPointer() {
    try {
      canvas.requestPointerLock?.()?.catch?.(() => {});
    } catch {
      // Not granted without a user gesture; arrow keys still turn.
    }
  }

  function enter() {
    if (active) return;
    active = true;
    controls.enabled = false;
    camera.near = WALK.near;
    camera.updateProjectionMatrix();
    walker.enter(collectSolids(), WALK.start);
    lockPointer();
    onChange(true);
  }

  function exit() {
    if (!active) return;
    active = false;
    held.clear();
    for (const o of hidden) o.visible = true;
    hidden = [];
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    camera.near = CAMERA.near;
    camera.updateProjectionMatrix();
    controls.enabled = true;
    onChange(false);
  }

  const has = (list) => list.some((k) => held.has(k));
  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.code === 'Escape') return exit();
    held.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  // Esc while the pointer is locked releases the lock without a keydown event.
  let locked = false;
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) locked = true;
    else if (locked) {
      locked = false;
      exit();
    }
  });
  canvas.addEventListener('click', () => {
    if (active && document.pointerLockElement !== canvas) lockPointer();
  });
  document.addEventListener('mousemove', (e) => {
    if (!active || document.pointerLockElement !== canvas) return;
    walker.look(e.movementX * WALK.mouseSensitivity, e.movementY * WALK.mouseSensitivity);
  });

  function update(dt) {
    if (!active) return;
    const turn = (has(KEYS.turnLeft) ? -1 : 0) + (has(KEYS.turnRight) ? 1 : 0);
    if (turn) walker.look(turn * WALK.turnSpeed * dt, 0);
    const forward = (has(KEYS.forward) ? 1 : 0) - (has(KEYS.back) ? 1 : 0);
    const right = (has(KEYS.right) ? 1 : 0) - (has(KEYS.left) ? 1 : 0);
    walker.update(dt, forward, right, held.has('ShiftLeft') || held.has('ShiftRight'));
  }

  return {
    enter,
    exit,
    set: (mode) => (mode === MODE.walk ? enter() : exit()),
    update,
    walk: (metres, turnDeg) => ({ ...walker.walkFor(metres, turnDeg), ...walker.pose }),
    get pose() {
      return walker.pose;
    },
    get active() {
      return active;
    },
  };
}
