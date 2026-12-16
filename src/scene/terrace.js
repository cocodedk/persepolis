import * as THREE from 'three';
import { TERRACE, PLAN } from '../config/constants.js';
import { addBox, addCrenellations, addFlight } from './elements/architecture.js';
import { buildGrandStairs } from './stairs.js';

const FORT = { wallH: 7, towerRise: 5, slitDrop: 2.5 };
/**
 * Iranica: the original gate was from the south, a staircase some 14 m long, later
 * "crudely blocked with irregular slabs of reused stone"; to its right a 7.20 x 2.50 m
 * block bears Darius's four foundation inscriptions. Position and width are estimates.
 */
const SOUTH_ENTRY = { x: -66, run: 14, width: 7, steps: 40 };
const BLOCKING = [[7.4, 4.5, 4.2, 0], [5.2, 3, 3.4, 1.2]];
const INSCRIBED = { w: 7.2, h: 2.5, d: 0.8, gap: 3, y: 0, panels: 4 };

export function buildTerrace(scene, mats) {
  const group = new THREE.Group();
  group.name = 'terrace';
  scene.add(group);
  const { halfWidth: hw, halfDepth: hd, topY } = TERRACE;

  // Retaining platform and paved plaza
  addBox(group, hw * 2, topY, hd * 2, mats.stone, 0, topY / 2, 0, TERRACE.tile);
  addBox(group, hw * 2 - 1, 0.16, hd * 2 - 1, mats.paving, 0, topY + 0.08, 0, 4, {
    castShadow: false,
  });

  // Ceremonial paving pads
  const padY = topY + 0.2;
  addBox(group, 26, 0.06, 15, mats.path, -137, padY, -152, 4, { castShadow: false });
  addBox(group, 13, 0.06, 20, mats.path, -112, padY, -130, 4, { castShadow: false });
  addBox(group, 146, 0.06, 10, mats.path, -39, padY, -128, 4, { castShadow: false });
  addBox(group, 70, 0.06, 30, mats.path, 60, padY, -98, 4, { castShadow: false });
  const diag = addBox(group, 44, 0.06, 10, mats.path, 34, padY, -112, 4, { castShadow: false });
  diag.rotation.y = 0.6;

  // Rim parapets along the retaining edges (north and west) + low rim elsewhere
  addBox(group, hw * 2, 0.95, 0.95, mats.stoneTrim, 0, topY + 0.475, -hd + 0.48, 4);
  addBox(group, hw * 2, 0.95, 0.95, mats.stoneTrim, 0, topY + 0.475, hd - 0.48, 4);
  // West rim parapet leaves the shared upper landing opening (z −161.7..−142.3) clear
  addBox(group, 0.95, 0.95, 65.3, mats.stoneTrim, -hw + 0.48, topY + 0.475, -194.35, 4);
  addBox(group, 0.95, 0.95, 369.3, mats.stoneTrim, -hw + 0.48, topY + 0.475, 42.35, 4);
  addBox(group, 0.95, 0.95, hd * 2, mats.stoneTrim, hw - 0.48, topY + 0.475, 0, 4);

  const segs = [];
  const rimY = topY + 0.95;
  segs.push({ x1: -hw + 2, z1: -hd + 0.48, x2: hw - 2, z2: -hd + 0.48, y: rimY });
  // west rim skips the stairway gap
  segs.push({ x1: -hw + 0.48, z1: -hd + 2, x2: -hw + 0.48, z2: -162.2, y: rimY });
  segs.push({ x1: -hw + 0.48, z1: -141.8, x2: -hw + 0.48, z2: hd - 2, y: rimY });

  // South and east fortification (Iranica): a mainly mud-brick curtain wall some 7 m
  // high, with towers standing 5 m higher at intervals.
  const wallH = FORT.wallH;
  const wallY = topY + wallH / 2;
  addBox(group, hw * 2 - 6, wallH, 2.3, mats.mudbrick, 0, wallY, hd - 3.2, 5);
  addBox(group, 2.3, wallH, hd * 2 - 6, mats.mudbrick, hw - 3.2, wallY, 0, 5);
  const wallTop = topY + wallH;
  segs.push({ x1: -hw + 4, z1: hd - 3.2, x2: hw - 4, z2: hd - 3.2, y: wallTop });
  segs.push({ x1: hw - 3.2, z1: -hd + 4, x2: hw - 3.2, z2: hd - 4, y: wallTop });

  const towerMat = mats.mudbrick;
  const towerH = FORT.wallH + FORT.towerRise;
  const towers = [];
  for (let x = -132; x <= 132; x += 44) towers.push([x, hd - 4.6]);
  for (let z = -206; z <= 206; z += 45) towers.push([hw - 4.6, z]);
  for (const [tx, tz] of towers) {
    addBox(group, 7.2, towerH, 7.2, towerMat, tx, topY + towerH / 2, tz, 4);
    const th = topY + towerH;
    segs.push({ x1: tx - 3.4, z1: tz - 3.4, x2: tx + 3.4, z2: tz - 3.4, y: th });
    segs.push({ x1: tx - 3.4, z1: tz + 3.4, x2: tx + 3.4, z2: tz + 3.4, y: th });
    segs.push({ x1: tx - 3.4, z1: tz - 3.4, x2: tx - 3.4, z2: tz + 3.4, y: th });
    segs.push({ x1: tx + 3.4, z1: tz - 3.4, x2: tx + 3.4, z2: tz + 3.4, y: th });
  }
  addCrenellations(group, segs, mats.stoneTrim, { spacing: 2.5, scale: 0.86 });

  // Arrow slits on towers facing the terrace interior
  const slitMat = mats.dark;
  const slitGeo = new THREE.BoxGeometry(1.9, 0.34, 0.2);
  const towerSlits = towers.length * 2;
  const slits = new THREE.InstancedMesh(slitGeo, slitMat, towerSlits);
  const dummy = new THREE.Object3D();
  let si = 0;
  for (const [tx, tz] of towers) {
    const isSouth = tz > 100;
    for (let k = 0; k < 2; k++) {
      if (isSouth) {
        dummy.position.set(tx + (k ? 1.1 : -1.1), topY + towerH - FORT.slitDrop, tz - 3.66);
        dummy.rotation.set(0, 0, 0.5);
      } else {
        dummy.position.set(tx - 3.66, topY + towerH - FORT.slitDrop, tz + (k ? 1.1 : -1.1));
        dummy.rotation.set(0.5, 0, Math.PI / 2);
      }
      dummy.updateMatrix();
      slits.setMatrixAt(si++, dummy.matrix);
    }
  }
  slits.instanceMatrix.needsUpdate = true;
  group.add(slits);

  buildSouthEntrance(group, mats);
  buildGrandStairs(group, mats, PLAN);
  return group;
}

/** The original south stair, blocked with rough slabs, and the inscribed block beside it. */
function buildSouthEntrance(group, mats) {
  const { halfDepth: hd, topY } = TERRACE;
  const e = SOUTH_ENTRY;
  const flight = addFlight(group, {
    length: e.run, width: e.width, height: topY, steps: e.steps, mat: mats.stone,
    origin: [e.x, 0, hd + e.run], rotY: Math.PI / 2,
  });
  // Blocked: not a way up, so the walk test does not count it
  flight.name = 'blocked-flight';
  for (const [w, h, d, dx] of BLOCKING) {
    const y = topY * (1 - d / e.run);
    addBox(group, w, h, d, mats.stoneLight, e.x + dx, y + h / 2 - 1, hd + d / 2, 3);
  }
  // "To the right of this entrance": east of the stair, on the retaining wall's face
  const ix = e.x + e.width / 2 + INSCRIBED.gap + INSCRIBED.w / 2;
  addBox(group, INSCRIBED.w, INSCRIBED.h, INSCRIBED.d, mats.stoneLight, ix, INSCRIBED.y + INSCRIBED.h / 2, hd + INSCRIBED.d / 2, 3);
  const pw = INSCRIBED.w / INSCRIBED.panels;
  for (let i = 0; i < INSCRIBED.panels; i++) {
    addBox(group, pw - 0.3, INSCRIBED.h - 0.5, 0.05, mats.stoneTrim, ix - INSCRIBED.w / 2 + pw * (i + 0.5), INSCRIBED.y + INSCRIBED.h / 2, hd + INSCRIBED.d + 0.02, 2, { castShadow: false });
  }
}
