import * as THREE from 'three';
import { seededRng } from '../../lib/math.js';
import { PLAN, TERRACE } from '../../config/constants.js';
import { hillSurfaceHeight } from '../hill-surface.js';
import { HILL_X, HILL_OFFSET } from '../fortification.js';
import { WELL } from '../well.js';

/**
 * The Royal Hill (Kuh-e Rahmat) is bare limestone: boulders and outcrops, with low
 * mountain scrub (wild almond, pistachio) in its folds. Counts and sizes are estimates.
 */
const AREA = { x0: 165, x1: 640, z0: -520, z1: 520 };
const ROCKS = 1400;
const SHRUBS = 1800;
/** Keep clear of the tomb façades and of the fortification line. */
const TOMB_CLEAR = 34;
const WALL_CLEAR = 7;
const ROCK = { min: 0.6, max: 3.4, color: 0xa39b8e };
const SHRUB = { r: 0.9, hue: [0.2, 0.28], light: [0.2, 0.3] };
/** Shrubs keep to the lower, damper slopes. */
const SHRUB_MAX_Y = 70;

/** Keep clear of the well's rock shelf too. */
const WELL_CLEAR = 8;
const tombs = [PLAN.tombNorth, PLAN.tombSouth];
const nearTomb = (x, z) => tombs.some((t) => Math.hypot(x - t.x, z - t.z) < TOMB_CLEAR) || Math.hypot(x - WELL.x, z - WELL.z) < WELL_CLEAR;
const edge = TERRACE.halfDepth + HILL_OFFSET;
const nearWall = (x, z) =>
  (Math.abs(x - HILL_X) < WALL_CLEAR && Math.abs(z) < edge + WALL_CLEAR)
  || (Math.abs(Math.abs(z) - edge) < WALL_CLEAR && x < HILL_X + WALL_CLEAR);

function spots(rng, count, keep) {
  const out = [];
  for (let guard = 0; out.length < count && guard < count * 6; guard++) {
    const x = AREA.x0 + rng() * (AREA.x1 - AREA.x0);
    const z = AREA.z0 + rng() * (AREA.z1 - AREA.z0);
    if (nearTomb(x, z) || nearWall(x, z)) continue;
    const y = hillSurfaceHeight(x, z);
    if (keep(y)) out.push([x, y, z]);
  }
  return out;
}

function instanced(geo, mat, list, place) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  const d = new THREE.Object3D();
  list.forEach((p, i) => {
    place(d, p, i, mesh);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildHillCover(scene) {
  const rng = seededRng(47);
  const group = new THREE.Group();
  group.name = 'hill-cover';
  group.userData.walkThrough = true;
  const c = new THREE.Color();

  const rockMat = new THREE.MeshStandardMaterial({ color: ROCK.color, roughness: 1, flatShading: true });
  group.add(instanced(new THREE.DodecahedronGeometry(1, 0), rockMat, spots(rng, ROCKS, () => true), (d, [x, y, z]) => {
    const s = ROCK.min + rng() ** 2 * (ROCK.max - ROCK.min);
    d.position.set(x, y - s * 0.3, z);
    d.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    d.scale.set(s * (0.8 + rng() * 0.6), s * (0.5 + rng() * 0.4), s * (0.8 + rng() * 0.6));
  }));

  const shrubMat = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
  group.add(instanced(new THREE.IcosahedronGeometry(SHRUB.r, 0), shrubMat, spots(rng, SHRUBS, (y) => y < SHRUB_MAX_Y), (d, [x, y, z], i, mesh) => {
    const s = 0.6 + rng() * 0.9;
    d.position.set(x, y + s * SHRUB.r * 0.4, z);
    d.rotation.set(0, rng() * 3, 0);
    d.scale.set(s, s * 0.7, s);
    const [h0, h1] = SHRUB.hue;
    const [l0, l1] = SHRUB.light;
    mesh.setColorAt(i, c.setHSL(h0 + rng() * (h1 - h0), 0.3, l0 + rng() * (l1 - l0)));
  }));

  scene.add(group);
  return group;
}
