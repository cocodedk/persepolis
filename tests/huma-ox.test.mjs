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
const { createColumnField } = await import('../src/scene/elements/column.js');
const { addLamassu } = await import('../src/scene/elements/lamassu.js');
const { buildUnfinishedGate } = await import('../src/scene/buildings/unfinished-gate.js');
const { HEADS } = await import('../src/scene/elements/capital-heads.js');

const mat = () => new THREE.MeshBasicMaterial();
const mats = new Proxy({}, { get: mat });
const triCount = (geo) => (geo.index ? geo.index.count : geo.attributes.position.count) / 3;

function capital(kind, count = 1) {
  const grp = new THREE.Group();
  const points = Array.from({ length: count }, (_, i) => [i * 8, 0, 0]);
  const res = createColumnField(grp, { points, height: 16.5, mats, capital: kind });
  return { grp, ...res };
}

test('four capital head types exist and all produce valid instanced geometry', () => {
  assert.deepEqual(Object.keys(HEADS), ['bull', 'huma', 'lion', 'manbull']);
  for (const kind of ['bull', 'huma', 'lion', 'manbull']) {
    const { capMesh } = capital(kind);
    assert.ok(capMesh.isInstancedMesh);
    assert.equal(capMesh.count, 1);
    const geo = capMesh.geometry;
    const pos = geo.attributes.position;
    assert.ok(pos.count > 100, kind);
    for (let i = 0; i < Math.min(pos.count, 400); i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
    }
    geo.computeBoundingBox();
    const b = geo.boundingBox;
    assert.ok((b.max.x - b.min.x) > 3.5 && (b.max.x - b.min.x) < 6.2, `${kind} width`);
    assert.ok((b.max.y - b.min.y) > 1.5 && (b.max.y - b.min.y) < 2.7, `${kind} height`);
    assert.ok((b.max.z - b.min.z) > 0.8 && (b.max.z - b.min.z) < 2.0, `${kind} depth`);
  }
});

test('Ox bull uses a lighter hall-capital mesh while close fields keep rounded masses', () => {
  const high = capital('bull', 4);
  const low = capital('bull', 36);
  assert.ok(triCount(low.capMesh.geometry) < 600, 'low-detail Ox stays light');
  assert.ok(triCount(high.capMesh.geometry) > triCount(low.capMesh.geometry), 'foreground Ox has extra rounded detail');
  assert.ok(triCount(high.capMesh.geometry) < 1000, 'foreground Ox still low-poly');
  for (const res of [high, low]) {
    res.capMesh.geometry.computeBoundingBox();
    const b = res.capMesh.geometry.boundingBox;
    assert.ok(b.min.x < -2.2 && b.max.x > 2.2, 'addorsed pair extends both ways');
    assert.ok(b.max.y > 2.2, 'horns rise above the saddle');
  }
});

test('Huma griffin capital has eagle beak/crest volume and is used on the Unfinished Gate', () => {
  const { capMesh } = capital('huma', 1);
  assert.ok(triCount(capMesh.geometry) > 1500);
  const scene = new THREE.Scene();
  buildUnfinishedGate(scene, mats);
  const gate = scene.getObjectByName('unfinished-gate');
  assert.ok(gate);
  const inst = [];
  gate.traverse((o) => { if (o.isInstancedMesh) inst.push(o); });
  assert.equal(inst.length, 3, 'base, shaft and capital instanced meshes');
  assert.ok(inst.every((m) => m.count === 2), 'two flanking Huma columns');
  const caps = inst[2];
  assert.ok(triCount(caps.geometry) > 1500, 'griffin capital geometry, not the old box bull');
});

test('lamassu guardian is rebuilt within its plinth footprint with layered wings and head', () => {
  const parent = new THREE.Group();
  const mesh = addLamassu(parent, mats, { x: 3, y: 12, z: -5, rotY: Math.PI, scale: 1.06 });
  assert.ok(mesh.geometry);
  const tris = triCount(mesh.geometry);
  assert.ok(tris > 3000 && tris < 10000, `lamassu tris=${tris}`);
  mesh.geometry.computeBoundingBox();
  const b = mesh.geometry.boundingBox;
  assert.ok(Math.abs(b.max.x - 1.25) < 1e-3 && Math.abs(b.min.x + 1.25) < 1e-3, 'plinth half-width 1.25');
  assert.ok(Math.abs(b.min.y) < 1e-4 && b.max.y > 5.8 && b.max.y < 6.2, 'height ~6 m');
  assert.ok(b.min.z > -2.8 && b.max.z < 2.6, 'within original length envelope');
  const pos = mesh.geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 37) {
    assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
  }
});
