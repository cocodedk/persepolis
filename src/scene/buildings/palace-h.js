import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addCrenellations, addFlight, reliefPanel,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';

/** Hall columns sit clear of the side walls (inner faces at 5.5 m from the axis). */
const COL_SPACING_X = 4.4;
/** South-facade relief panels stay on the wall: from the door frame to just short of the corner (7.3 m). */
const RELIEF_INNER = 2.8;
const RELIEF_OUTER = 7.0;
/** The south wall's face is this far from its centre line; reliefs sit just proud of it. */
const WALL_FACE = 0.8;
const RELIEF_GAP = 0.02;

/** Palace H — modest palace south of the Tachara court. */
export function buildPalaceH(scene, mats) {
  const g = new THREE.Group();
  g.name = 'palace-h';
  g.userData.monumentId = 'palace-h';
  scene.add(g);
  const cx = PLAN.palaceH.x; // -58
  const cz = PLAN.palaceH.z; // 54
  const baseY = TERRACE.topY;
  const floorY = baseY + 2;
  const plazaY = baseY + 0.16;
  const half = 6.4;
  const colH = 8;
  const wallH = 8.2;

  addPlatform(g, { x: cx, z: cz, w: 26, d: 24, topY: floorY, baseY, mat: mats.stone, tile: 5 });
  addWallWithOpenings(g, {
    axis: 'x', fixed: cz - half, from: cx - half - 0.8, to: cx + half + 0.8,
    thickness: 1.6, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: cx, width: 3.2, height: 5.8 }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: cz + half, from: cx - half - 0.8, to: cx + half + 0.8,
    thickness: 1.6, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: cx, width: 4.2, height: 6 }],
  });
  addBox(g, 1.8, wallH, half * 2 + 1.6, mats.stone, cx - half, floorY + wallH / 2, cz, 4);
  addBox(g, 1.8, wallH, half * 2 + 1.6, mats.stone, cx + half, floorY + wallH / 2, cz, 4);
  const pts = [];
  for (const z of range(cz, 2, 6.4)) {
    for (const x of range(cx, 3, COL_SPACING_X)) pts.push([x, floorY, z]);
  }
  createColumnField(g, { points: pts, height: colH, mats, shaftMat: mats.columnWoodOchre, capScale: 0.55 });
  addDoorway(g, {
    x: cx, y: floorY, z: cz + half + 0.85, width: 4.2, height: 6, rotY: 0,
    mats, door: 'gold', depth: 0.5,
  });
  addDoorway(g, {
    x: cx, y: floorY, z: cz - half - 0.85, width: 3.2, height: 5.8, rotY: Math.PI,
    mats, door: 'open', depth: 0.5, cornice: false,
  });
  // Gift-bearing delegations on the south facade (Palace H was famed for them)
  const reliefZ = cz + half + WALL_FACE + RELIEF_GAP;
  reliefPanel(g, { x: cx - RELIEF_OUTER, y: floorY + 1.3, z: reliefZ }, { x: cx - RELIEF_INNER, y: floorY + 1.3, z: reliefZ }, 3.0, mats.relief_delegations);
  reliefPanel(g, { x: cx + RELIEF_INNER, y: floorY + 1.3, z: reliefZ }, { x: cx + RELIEF_OUTER, y: floorY + 1.3, z: reliefZ }, 3.0, mats.relief_delegations);
  const roofBottom = floorY + colH;
  addBox(g, 17.6, 0.65, 17.6, mats.roof, cx, roofBottom + 0.325, cz, 4).userData.roof = true;
  addCrenellations(g, [
    { x1: cx - 8.8, z1: cz - 8.8, x2: cx + 8.8, z2: cz - 8.8, y: roofBottom + 0.65 },
    { x1: cx - 8.8, z1: cz + 8.8, x2: cx + 8.8, z2: cz + 8.8, y: roofBottom + 0.65 },
    { x1: cx - 8.8, z1: cz - 8.8, x2: cx - 8.8, z2: cz + 8.8, y: roofBottom + 0.65 },
    { x1: cx + 8.8, z1: cz - 8.8, x2: cx + 8.8, z2: cz + 8.8, y: roofBottom + 0.65 },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.62, inset: true }).userData.roof = true;
  // South stair: two flights rise toward a central landing
  const rise = floorY - plazaY;
  const run = 4.5;
  const landingW = 9;
  const foot = landingW / 2 + run;
  addFlight(g, { length: run, width: 8, height: rise, steps: 20, mat: mats.stone, origin: [cx - foot, plazaY, cz + 13.2], rotY: 0 });
  addFlight(g, { length: run, width: 8, height: rise, steps: 20, mat: mats.stone, origin: [cx + foot, plazaY, cz + 13.2], rotY: Math.PI });
  addBox(g, landingW, rise, 8, mats.stone, cx, plazaY + rise / 2, cz + 13.2, 4);
  return g;
}
