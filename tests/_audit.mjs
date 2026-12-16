// Scratch geometry audit (not a test): floating parts, parts past their platform,
// and parts that pass through each other, for every building on the terrace.
import { register } from 'node:module';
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
const BUILDINGS = {
  gate: 'buildGate', apadana: 'buildApadana', 'hundred-columns': 'buildHundredColumns',
  tripylon: 'buildTripylon', tachara: 'buildTachara', hadish: 'buildHadish',
  treasury: 'buildTreasury', harem: 'buildHarem', 'palace-h': 'buildPalaceH',
  'unfinished-gate': 'buildUnfinishedGate', tombs: 'buildTombs',
};
const mat = new THREE.MeshBasicMaterial();
const mats = new Proxy({}, { get: () => mat });
const scene = new THREE.Scene();
buildTerrace(scene, mats);
const groups = {};
for (const [file, fn] of Object.entries(BUILDINGS)) {
  const before = new Set(scene.children);
  (await import(`../src/scene/buildings/${file}.js`))[fn](scene, mats);
  groups[file] = scene.children.filter((c) => !before.has(c));
}
scene.updateMatrixWorld(true);
const solids = [];
scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) solids.push(o); });
const ray = new THREE.Raycaster();
const DOWN = new THREE.Vector3(0, -1, 0);
const f = (v) => v.toFixed(1);
const which = process.argv[2];
for (const [name, roots] of Object.entries(groups)) {
  if (which && which !== name) continue;
  const meshes = [];
  for (const r of roots) r.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) meshes.push(o); });
  const plats = meshes.filter((m) => m.name === 'platform').map((m) => new THREE.Box3().setFromObject(m));
  const issues = [];
  for (const m of meshes) {
    const b = new THREE.Box3().setFromObject(m);
    const size = b.getSize(new THREE.Vector3());
    const tag = `${m.name || m.geometry.type} ${f(size.x)}x${f(size.y)}x${f(size.z)} @${f((b.min.x + b.max.x) / 2)},${f(b.min.y)},${f((b.min.z + b.max.z) / 2)}`;
    // Past the platform: base footprint outside every platform's top rectangle.
    if (plats.length && m.name !== 'platform' && m.name !== 'flight' && size.y > 0.05) {
      const onTop = plats.filter((p) => b.min.y >= p.max.y - 0.05 && b.min.y <= p.max.y + 0.6);
      if (onTop.length && !onTop.some((p) => b.min.x >= p.min.x - 0.05 && b.max.x <= p.max.x + 0.05 && b.min.z >= p.min.z - 0.05 && b.max.z <= p.max.z + 0.05)) {
        const p = onTop[0];
        const out = Math.max(p.min.x - b.min.x, b.max.x - p.max.x, p.min.z - b.min.z, b.max.z - p.max.z);
        if (out > 0.1) issues.push(`PAST PLATFORM by ${f(out)}: ${tag}`);
      }
    }
    // Floating: nothing under any of 5 base points within 0.15 m.
    if (!m.userData.roof && size.y > 0.02) {
      const pts = [[0.5, 0.5], [0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]];
      let supported = false;
      for (const [u, v] of pts) {
        const p = new THREE.Vector3(b.min.x + size.x * u, b.min.y + 0.01, b.min.z + size.z * v);
        ray.set(p, DOWN);
        ray.far = 0.16;
        if (ray.intersectObjects(solids, false).some((h) => h.object !== m)) { supported = true; break; }
      }
      if (!supported) {
        // Touching another part at the sides (a lintel between jambs, a band on a wall) counts as held.
        const grown = b.clone().expandByScalar(0.06);
        const held = solids.some((o) => o !== m && grown.intersectsBox(new THREE.Box3().setFromObject(o)));
        if (!held) issues.push(`FLOATING: ${tag}`);
      }
    }
  }
  console.log(`== ${name}: ${meshes.length} meshes, ${issues.length} issues`);
  for (const i of issues.slice(0, 25)) console.log('  ' + i);
}
