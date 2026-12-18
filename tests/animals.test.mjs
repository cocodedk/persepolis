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
const { animalBody } = await import('../src/scene/people/animal-shapes.js');
const { createHerd, ANIMAL_KINDS } = await import('../src/scene/people/animals.js');

/** Each tribute animal's body stays light: it is drawn once per led animal, every frame. */
const BODY_BUDGET = 2500;

test('each tribute animal is a light merged body, and a herd places every kind', () => {
  assert.deepEqual(ANIMAL_KINDS, ['horse', 'camel', 'bull', 'ram']);
  for (const kind of ANIMAL_KINDS) {
    const tris = animalBody(kind).index.count / 3;
    assert.ok(tris > 0 && tris < BODY_BUDGET, `${kind} tris=${tris}`);
  }
  const group = new THREE.Group();
  const herd = createHerd(group, ANIMAL_KINDS.length);
  ANIMAL_KINDS.forEach((_, k) => herd.set(k, new THREE.Matrix4(), k, 0.5));
  herd.commit();
  assert.equal(group.children.length, ANIMAL_KINDS.length + 1);
});
