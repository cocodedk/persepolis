import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';

function normalizeGeometry(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  for (const name of Object.keys(g.attributes)) {
    if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
  }
  g.morphAttributes = {};
  return g;
}

/**
 * Merge all plain static meshes owned by `root` (not nested monument groups,
 * not InstancedMesh) into one mesh per material (and per roof flag). This cuts
 * hundreds of draw calls down to a handful while keeping roofs toggleable.
 */
export function mergeStaticGroup(root) {
  root.updateMatrixWorld(true);
  // Merged meshes go back under `root`, so bake each part relative to it.
  const toRoot = root.matrixWorld.clone().invert();
  const buckets = new Map();
  const remove = [];
  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh) return;
    let a = obj.parent;
    let owner = null;
    while (a) {
      if (a.userData && a.userData.monumentId) {
        owner = a;
        break;
      }
      a = a.parent;
    }
    if (owner && owner !== root) return;
    if (!obj.geometry || !obj.material) return;
    const roof = Boolean(obj.userData && obj.userData.roof);
    // Walk mode hides `walkOpen` parts (doors), so they merge apart from the rest.
    const walkOpen = Boolean(obj.userData && obj.userData.walkOpen);
    const key = `${obj.material.uuid}|${roof ? 'roof' : 'solid'}|${walkOpen}`;
    let b = buckets.get(key);
    if (!b) {
      b = {
        material: obj.material,
        roof,
        walkOpen,
        geos: [],
        cast: false,
        receive: false,
      };
      buckets.set(key, b);
    }
    const g = normalizeGeometry(obj.geometry);
    g.applyMatrix4(toRoot.clone().multiply(obj.matrixWorld));
    b.geos.push(g);
    b.cast = b.cast || obj.castShadow;
    b.receive = b.receive || obj.receiveShadow;
    remove.push(obj);
  });
  if (remove.length === 0) return 0;
  for (const obj of remove) obj.removeFromParent();
  let merged = 0;
  for (const b of buckets.values()) {
    const geo = b.geos.length === 1 ? b.geos[0] : mergeGeometries(b.geos, false);
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, b.material);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    if (b.roof) mesh.userData.roof = true;
    if (b.walkOpen) mesh.userData.walkOpen = true;
    root.add(mesh);
    merged++;
  }
  return merged;
}
