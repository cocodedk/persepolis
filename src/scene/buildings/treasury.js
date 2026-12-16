import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addFlight, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';

/** Iranica: square (not bell-shaped) column bases. */
const SQUARE = 'square';

/** Entrance steps (metres). */
const ENTRY_RUN = 2.4;
const ENTRY_W = 8;
const ENTRY_STEPS = 5;

export function buildTreasury(scene, mats) {
  const g = new THREE.Group();
  g.name = 'treasury';
  g.userData.monumentId = 'treasury';
  scene.add(g);
  const cx = PLAN.treasury.x; // 86
  const cz = PLAN.treasury.z; // 166
  const baseY = TERRACE.topY;
  const floorY = baseY + 1;
  const wallH = 9;
  const t = 3.5;

  const platD = 60;
  addPlatform(g, { x: cx, z: cz, w: 116, d: platD, topY: floorY, baseY, mat: mats.stone, tile: 6 });
  addBox(g, 100, 0.05, 46, mats.floorRed, cx, floorY + 0.03, cz, 4, { castShadow: false });

  // Fortress-like outer wall with a single north-east entrance
  addWallWithOpenings(g, {
    axis: 'x', fixed: 139.75, from: 30, to: 142, thickness: t, height: wallH,
    baseY: floorY, mat: mats.plaster,
    openings: [{ center: 126, width: 6, height: 7 }],
  });
  addBox(g, 112, wallH, t, mats.plaster, cx, floorY + wallH / 2, 192.25, 4);
  addBox(g, t, wallH, 56, mats.plaster, 31.75, floorY + wallH / 2, cz, 4);
  addBox(g, t, wallH, 56, mats.plaster, 140.25, floorY + wallH / 2, cz, 4);
  addDoorway(g, {
    x: 126, y: floorY, z: 137.92, width: 6, height: 7, rotY: Math.PI,
    mats, door: 'ajar', depth: 0.7,
  });
  // Entrance steps up the platform's north edge
  addFlight(g, {
    length: ENTRY_RUN, width: ENTRY_W, height: floorY - baseY, steps: ENTRY_STEPS, mat: mats.stone,
    origin: [126, baseY, cz - platD / 2 - ENTRY_RUN], rotY: -Math.PI / 2,
  });
  const wallTop = floorY + wallH;
  addCrenellations(g, [
    { x1: 31, z1: 138.4, x2: 141, z2: 138.4, y: wallTop },
    { x1: 31, z1: 193.6, x2: 141, z2: 193.6, y: wallTop },
    { x1: 30.4, z1: 138.4, x2: 30.4, z2: 193.6, y: wallTop },
    { x1: 141.6, z1: 138.4, x2: 141.6, z2: 193.6, y: wallTop },
  ], mats.stoneTrim, { spacing: 2.6, scale: 0.8 });

  // Glazed frieze bands on the exterior
  const gy = floorY + 7.2;
  addGlazeBand(g, cx, gy, 138.07, 104, 1.4, 0.14, 0, mats, 2.4);
  addGlazeBand(g, cx, gy, 193.93, 104, 1.4, 0.14, Math.PI, mats, 2.4);
  addGlazeBand(g, 30.07, gy, cz, 50, 1.4, 0.14, -Math.PI / 2, mats, 2.4);
  addGlazeBand(g, 141.93, gy, cz, 50, 1.4, 0.14, Math.PI / 2, mats, 2.4);

  // Interior columned store halls (painted wooden shafts)
  const colH = 8.6;
  const ptsTeal = [];
  for (const z of range(166, 3, 12)) {
    for (const x of range(60, 6, 6.2)) ptsTeal.push([x, floorY, z]);
  }
  createColumnField(g, {
    points: ptsTeal, height: colH, mats, shaftMat: mats.columnWoodTeal, capScale: 0.6, base: SQUARE,
  });
  const ptsOchre = [];
  for (const z of range(166, 4, 9)) {
    for (const x of range(109, 6, 7)) ptsOchre.push([x, floorY, z]);
  }
  createColumnField(g, {
    points: ptsOchre, height: colH, mats, shaftMat: mats.columnWoodOchre, capScale: 0.6, base: SQUARE,
  });

  // Low dividing wall between the two treasure halls
  addBox(g, 1.4, 7.2, 42, mats.plaster, 82, floorY + 3.6, 166, 4);
  for (const dz of [-11, 0, 11]) {
    addBox(g, 1.52, 4.6, 3.2, mats.dark, 82, floorY + 2.3, 166 + dz, 2, { castShadow: false });
  }

  // Roof with beams (cutaway-able)
  const roofBottom = floorY + colH;
  const roof = addBox(g, 104, 0.8, 44, mats.roof, cx, roofBottom + 0.4, cz, 4);
  roof.userData.roof = true;
  for (const [w, d, x, z] of [[104, 0.5, cx, 144], [104, 0.5, cx, 188], [0.5, 44, 35, cz], [0.5, 44, 137, cz]]) {
    addBox(g, w, 0.5, d, mats.cedar, x, roofBottom - 0.12, z, 3).userData.roof = true;
  }
  const merlons = addCrenellations(g, [
    { x1: 34, z1: 144, x2: 138, z2: 144, y: roofBottom + 0.8 },
    { x1: 34, z1: 188, x2: 138, z2: 188, y: roofBottom + 0.8 },
    { x1: 34, z1: 144, x2: 34, z2: 188, y: roofBottom + 0.8 },
    { x1: 138, z1: 144, x2: 138, z2: 188, y: roofBottom + 0.8 },
  ], mats.stoneTrim, { spacing: 2.8, scale: 0.7, inset: true });
  merlons.userData.roof = true;

  return g;
}
