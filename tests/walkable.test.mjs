import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

// Resolve `three` and `three/addons/*` to the vendored copies, as vite.config.js does.
register(
  'data:text/javascript,' +
    encodeURIComponent(`
const V = new URL('../vendor/', ${JSON.stringify(import.meta.url)}).href;
export async function resolve(spec, ctx, next) {
  if (spec === 'three') return { url: V + 'three.module.js', shortCircuit: true };
  const m = spec.match(/^three\\/addons\\/(.*)$/);
  if (m) return { url: V + 'addons/' + m[1], shortCircuit: true };
  return next(spec, ctx);
}`),
);

const THREE = await import('three');
const { buildTerrace } = await import('../src/scene/terrace.js');
const { createWalker } = await import('../src/ui/walk.js');
const BUILDINGS = {
  gate: 'buildGate', apadana: 'buildApadana', 'hundred-columns': 'buildHundredColumns',
  tripylon: 'buildTripylon', tachara: 'buildTachara', hadish: 'buildHadish',
  treasury: 'buildTreasury', harem: 'buildHarem', 'palace-h': 'buildPalaceH',
  'unfinished-gate': 'buildUnfinishedGate',
};

/** Every doorway and stair flight on the terrace, walked with the page's own walker. */
async function buildSite() {
  const mat = new THREE.MeshBasicMaterial();
  const mats = new Proxy({}, { get: () => mat });
  const scene = new THREE.Scene();
  buildTerrace(scene, mats);
  for (const [file, fn] of Object.entries(BUILDINGS)) {
    (await import(`../src/scene/buildings/${file}.js`))[fn](scene, mats);
  }
  (await import('../src/scene/interior/furnish.js')).furnishInteriors(scene, mats);
  scene.updateMatrixWorld(true);
  const doors = [];
  const flights = [];
  const solids = [];
  scene.traverse((o) => {
    if (o.name === 'doorway') doors.push(o);
    if (o.name === 'flight') flights.push(o);
    if (o.isMesh && !o.userData.walkOpen) solids.push(o);
  });
  return { doors, flights, walker: createWalker(new THREE.PerspectiveCamera()), solids };
}

const site = await buildSite();

test('every real doorway can be walked through from one side or the other', () => {
  const { doors, walker, solids } = site;
  assert.equal(doors.length, 55);
  const blocked = [];
  for (const d of doors) {
    const p = d.getWorldPosition(new THREE.Vector3());
    const rot = d.rotation.y;
    let best = 0;
    for (const side of [1, -1]) {
      const start = { x: p.x + Math.sin(rot) * side * 4, y: p.y + 0.3, z: p.z + Math.cos(rot) * side * 4 };
      walker.enter(solids, { ...start, yaw: side > 0 ? rot : rot + Math.PI });
      best = Math.max(best, walker.walkFor(8, 0).moved);
    }
    // Past the doorway plane (4 m) and at least 1.5 m into the room.
    if (best < 5.5) blocked.push(`${p.x.toFixed(1)},${p.z.toFixed(1)}`);
  }
  assert.deepEqual(blocked, []);
});

test('every stair flight can be climbed to its top', () => {
  const { flights, walker, solids } = site;
  assert.equal(flights.length, 21);
  const blocked = [];
  for (const f of flights) {
    const box = new THREE.Box3().setFromBufferAttribute(f.geometry.attributes.position);
    const r = f.rotation.y;
    const dir = [Math.cos(r), -Math.sin(r)];
    const o = f.getWorldPosition(new THREE.Vector3());
    walker.enter(solids, { x: o.x - dir[0] * 1.5, y: o.y + 0.3, z: o.z - dir[1] * 1.5, yaw: Math.atan2(-dir[0], -dir[1]) });
    walker.walkFor(box.max.x + 3, 0);
    // Paving beside a flight sits up to 0.2 m above its foot.
    if (walker.pose.position[1] < o.y + box.max.y - 0.2) blocked.push(`${o.x.toFixed(1)},${o.z.toFixed(1)}`);
  }
  assert.deepEqual(blocked, []);
});
