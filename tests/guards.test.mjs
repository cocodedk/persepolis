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
const { GUARD_PARTS } = await import('../src/scene/people/guard-geometry.js');
const { createGuardCrowd, PERSIAN, MEDE } = await import('../src/scene/people/guard-figure.js');
const { createGuardGear } = await import('../src/scene/people/guard-gear.js');

function extent(geo) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  return {
    min: b.min.toArray(), max: b.max.toArray(),
    size: b.getSize(new THREE.Vector3()).toArray(),
  };
}

test('guard figures use sculpted garment, skin, hair, hat and trim parts', () => {
  const keys = GUARD_PARTS.map((p) => p.key);
  for (const k of ['robe', 'tunic', 'sleeves', 'skin', 'dark', 'hat', 'cap', 'trimP', 'trimM', 'legL', 'legR', 'footL', 'footR']) {
    assert.ok(keys.includes(k), k);
  }
  assert.equal(GUARD_PARTS.length, 13);
  const byKey = Object.fromEntries(GUARD_PARTS.map((p) => [p.key, p]));
  assert.equal(byKey.robe.kinds.includes(PERSIAN), true);
  assert.equal(byKey.tunic.kinds.includes(MEDE), true);
  for (const p of GUARD_PARTS) {
    const e = extent(p.geo);
    assert.ok(e.min.every(Number.isFinite) && e.max.every(Number.isFinite), p.key);
    assert.ok(e.size.every((v) => v > 0), p.key);
  }
  const robe = extent(byKey.robe.geo);
  const hat = extent(byKey.hat.geo);
  const skin = extent(byKey.skin.geo);
  assert.ok(Math.abs(robe.min[1] - 0.075) < 0.01);
  assert.ok(Math.abs(robe.max[1] - 1.405) < 0.01);
  assert.ok(hat.max[1] > 1.94 && hat.max[1] < 2.0);
  assert.ok(skin.max[1] > 1.73 && skin.max[1] < 1.76);
  const dark = extent(byKey.dark.geo);
  assert.ok(dark.size[1] > 0.3, 'hair and beard depth');
});

test('guard crowd hides dress parts by kind and allocates instanced meshes', () => {
  const group = new THREE.Group();
  const crowd = createGuardCrowd(group, 2);
  assert.equal(group.children.length, 13);
  for (const m of group.children) {
    assert.ok(m.isInstancedMesh);
    assert.equal(m.count, 2);
    assert.equal(m.frustumCulled, false);
  }
  const m = new THREE.Matrix4();
  crowd.set(0, m, PERSIAN, 0, new THREE.Color(0x8f2f26));
  crowd.set(1, m, MEDE, 0.7, new THREE.Color(0x1f4e79));
  crowd.commit();
  const tunic = group.children[GUARD_PARTS.findIndex((p) => p.key === 'tunic')];
  const arr = tunic.instanceMatrix.array;
  assert.equal(arr[0], 0, 'Persian hides the Mede tunic');
  assert.ok(Number.isFinite(arr[16]), 'Mede tunic matrix placed');
  assert.ok(arr[16] !== 0 || arr[17] !== 0 || arr[18] !== 0);
});

test('guard gear adds leaf-bladed spear, wicker quiver gear and Mede-only oval shield', () => {
  const group = new THREE.Group();
  const gear = createGuardGear(group, 2);
  assert.equal(group.children.length, 5);
  for (const mesh of group.children) assert.ok(mesh.isInstancedMesh && mesh.count === 2);
  const m = new THREE.Matrix4();
  gear.set(0, m, PERSIAN);
  gear.set(1, m, MEDE);
  gear.commit();
  for (const shieldMesh of group.children.slice(-2)) {
    const a = shieldMesh.instanceMatrix.array;
    const hidden = new THREE.Matrix4().fromArray(a, 0);
    const shown = new THREE.Matrix4().fromArray(a, 16);
    assert.equal(Math.abs(hidden.determinant()), 0, 'Persians do not carry the wicker shield');
    assert.ok(Math.abs(shown.determinant()) > 0.5, 'Medes carry the wicker shield');
    for (let i = 0; i < a.length; i++) assert.ok(Number.isFinite(a[i]));
  }
  const all = group.children.slice(0, 3).map((mesh) => extent(mesh.geometry));
  const top = Math.max(...all.map((e) => e.max[1]));
  assert.ok(top > 2.65 && top < 2.8, 'spear head above the figure');
  for (const mesh of group.children.slice(-2)) {
    const box = extent(mesh.geometry);
    assert.ok(box.size[0] > 0.4 && box.size[0] < 0.8);
    assert.ok(box.size[1] > 0.6 && box.size[1] < 1.0);
    assert.ok(box.size[2] > 0.05, 'boss, rim and ribs stand proud of the disc');
  }
});
