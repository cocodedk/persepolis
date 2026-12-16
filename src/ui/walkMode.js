import { WALK, CAMERA } from '../config/constants.js';
import { createWalker } from './walk.js';

const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA'],
  right: ['KeyD'],
  turnLeft: ['ArrowLeft'],
  turnRight: ['ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
};

/**
 * Switches between the aerial orbit view and walking on the ground. Objects
 * flagged `userData.walkThrough` (people, banners, sky) are not solid; those
 * flagged `userData.walkOpen` (door leaves, panels behind real doorways) are
 * hidden while walking so the doorway can be entered.
 */
export function createWalkMode({ stage, canvas, onChange }) {
  const { camera, controls, scene } = stage;
  const walker = createWalker(camera);
  const held = new Set();
  let active = false;
  let hidden = [];

  function collect(o, solids) {
    if (!o.visible || o.userData.walkThrough) return;
    if (o.userData.walkOpen) {
      o.visible = false;
      hidden.push(o);
      return;
    }
    if (o.isMesh) {
      // A bounding box lets each ray reject the mesh before testing triangles.
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      solids.push(o);
    }
    for (const c of o.children) collect(c, solids);
  }

  /** Mouse look needs pointer lock, which the browser grants only after a click. */
  function lockPointer() {
    canvas.requestPointerLock?.()?.catch(() => {});
  }

  function enter() {
    if (active) return;
    active = true;
    controls.enabled = false;
    camera.near = WALK.near;
    camera.updateProjectionMatrix();
    const solids = [];
    collect(scene, solids);
    walker.enter(solids, WALK.start);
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
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  // Esc while the pointer is locked releases the lock without a keydown event.
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas) exit();
  });
  canvas.addEventListener('click', () => {
    if (active && document.pointerLockElement !== canvas) lockPointer();
  });
  document.addEventListener('mousemove', (e) => {
    if (!active || document.pointerLockElement !== canvas) return;
    walker.look(e.movementX * WALK.mouseSensitivity, e.movementY * WALK.mouseSensitivity);
  });

  function update(dt) {
    const turn = (has(KEYS.turnRight) ? 1 : 0) - (has(KEYS.turnLeft) ? 1 : 0);
    if (turn) walker.look(turn * WALK.turnSpeed * dt, 0);
    const forward = (has(KEYS.forward) ? 1 : 0) - (has(KEYS.back) ? 1 : 0);
    const right = (has(KEYS.right) ? 1 : 0) - (has(KEYS.left) ? 1 : 0);
    walker.update(dt, forward, right, has(KEYS.run));
  }

  return {
    exit,
    toggle: () => (active ? exit() : enter()),
    set: (walking) => (walking ? enter() : exit()),
    update,
    walk: (metres, turnDeg) => ({ ...walker.walkFor(metres, turnDeg), ...walker.pose }),
    get active() {
      return active;
    },
  };
}
