import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addFlight, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, range } from '../elements/column.js';

/** Iranica: square (not bell-shaped) column bases. */
const SQUARE = 'square';

/** Entrance steps (metres). */
const ENTRY_RUN = 2.4;
const ENTRY_W = 6;
const ENTRY_STEPS = 4;

export function buildHarem(scene, mats) {
  const g = new THREE.Group();
  g.name = 'harem';
  g.userData.monumentId = 'harem';
  scene.add(g);
  const cx = PLAN.harem.x; // -8
  const cz = PLAN.harem.z; // 164
  const baseY = TERRACE.topY;
  const floorY = baseY + 0.8;
  const colH = 7.6;

  const platD = 58;
  addPlatform(g, { x: cx, z: cz, w: 68, d: platD, topY: floorY, baseY, mat: mats.stone, tile: 5 });

  // Enclosing wall with a small south-west entrance
  const wh = 4.0;
  addWallWithOpenings(g, {
    axis: 'x', fixed: 190.7, from: -40.8, to: 24.8, thickness: 1.6, height: wh,
    baseY: floorY, mat: mats.plaster,
    openings: [{ center: -32, width: 4.2, height: 3.4 }],
  });
  addBox(g, 65.6, wh, 1.6, mats.plaster, cx, floorY + wh / 2, 137.4, 4);
  addBox(g, 1.6, wh, 53.4, mats.plaster, -40.4, floorY + wh / 2, cz, 4);
  addBox(g, 1.6, wh, 53.4, mats.plaster, 24.4, floorY + wh / 2, cz, 4);
  addDoorway(g, {
    x: -32, y: floorY, z: 191.58, width: 4.2, height: 3.4, rotY: 0,
    mats, door: 'open', depth: 0.6, cornice: false,
  });
  // Entrance steps up the platform's south edge
  addFlight(g, {
    length: ENTRY_RUN, width: ENTRY_W, height: floorY - baseY, steps: ENTRY_STEPS, mat: mats.stone,
    origin: [-32, baseY, cz + platD / 2 + ENTRY_RUN], rotY: Math.PI / 2,
  });
  addCrenellations(g, [
    { x1: -41, z1: 137, x2: 25, z2: 137, y: floorY + wh },
    { x1: 25, z1: 137, x2: 25, z2: 191.5, y: floorY + wh },
    { x1: -41, z1: 137, x2: -41, z2: 191.5, y: floorY + wh },
    { x1: -41, z1: 191.5, x2: 25, z2: 191.5, y: floorY + wh },
  ], mats.stoneTrim, { spacing: 2.8, scale: 0.66 });

  // Main pavilion: hall 3 x 4 columns, south portico 2 x 4 columns
  const hx = 2;
  const hz = 150;
  const hw = 9;
  const hd = 9;
  addWallWithOpenings(g, {
    axis: 'x', fixed: hz - hd, from: hx - hw - 0.9, to: hx + hw + 0.9, thickness: 1.8,
    height: 7.8, baseY: floorY, mat: mats.plaster,
    openings: [{ center: hx, width: 4, height: 6 }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: hz + hd, from: hx - hw - 0.9, to: hx + hw + 0.9, thickness: 1.8,
    height: 7.8, baseY: floorY, mat: mats.plaster,
    openings: [{ center: hx, width: 6, height: 6 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: hx - hw, from: hz - hd - 0.9, to: hz + hd + 0.9, thickness: 1.8,
    height: 7.8, baseY: floorY, mat: mats.plaster,
    openings: [{ center: hz, width: 3, height: 5.2 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: hx + hw, from: hz - hd - 0.9, to: hz + hd + 0.9, thickness: 1.8,
    height: 7.8, baseY: floorY, mat: mats.plaster,
    openings: [{ center: hz, width: 3, height: 5.2 }],
  });
  const pts = [];
  for (const z of range(hz, 3, 5)) {
    for (const x of range(hx, 4, 4)) pts.push([x, floorY, z]);
  }
  for (const z of [161.5, 165.5]) {
    for (const x of range(hx, 4, 4)) pts.push([x, floorY, z]);
  }
  createColumnField(g, {
    points: pts, height: colH, mats, shaftMat: mats.columnWoodOchre, capScale: 0.58, base: SQUARE,
  });
  addBox(g, 19.6, 0.65, 29, mats.roof, hx, floorY + colH + 0.325, 154, 4).userData.roof = true;
  addCrenellations(g, [
    { x1: hx - 9.8, z1: 139.5, x2: hx + 9.8, z2: 139.5, y: floorY + colH + 0.65 },
    { x1: hx - 9.8, z1: 168.5, x2: hx + 9.8, z2: 168.5, y: floorY + colH + 0.65 },
    { x1: hx - 9.8, z1: 139.5, x2: hx - 9.8, z2: 168.5, y: floorY + colH + 0.65 },
    { x1: hx + 9.8, z1: 139.5, x2: hx + 9.8, z2: 168.5, y: floorY + colH + 0.65 },
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.64, inset: true }).userData.roof = true;
  addDoorway(g, {
    x: hx, y: floorY, z: hz + hd + 1.0, width: 6, height: 6, rotY: 0,
    mats, door: 'ajar', depth: 0.6,
  });
  addDoorway(g, {
    x: hx - hw - 1.0, y: floorY, z: hz, width: 3, height: 5.2, rotY: -Math.PI / 2,
    mats, door: 'open', depth: 0.5, cornice: false,
  });
  addGlazeBand(g, hx, floorY + 6.7, hz + hd + 0.98, 17, 1.2, 0.14, 0, mats, 2.2);

  // South residential wing with apartments off a corridor
  const swx = -6;
  const swz = 180;
  addHollowBlock(g, {
    x: swx, z: swz, w: 56, d: 16, h: 6, baseY: floorY, mat: mats.plaster,
    doors: [-22, -11, 0, 11, 22].map((dx) => ({ face: 'minZ', at: swx + dx, width: 3, height: 4.6 })),
  });
  addBox(g, 56.6, 0.55, 16.5, mats.roof, swx, floorY + 6.28, swz, 4).userData.roof = true;
  addGlazeBand(g, swx, floorY + 4.9, 171.93, 48, 1.0, 0.14, Math.PI, mats, 2);
  for (const dx of [-22, -11, 0, 11, 22]) {
    addDoorway(g, {
      x: swx + dx, y: floorY, z: 171.9, width: 3, height: 4.6, rotY: Math.PI,
      mats, door: 'open', depth: 0.5, cornice: false,
    });
  }
  // East service link joining the two wings at the south-east angle
  addHollowBlock(g, {
    x: 20.4, z: 161, w: 8, d: 24, h: 5.4, baseY: floorY, mat: mats.plaster,
    doors: [{ face: 'minZ', at: 20.4, width: 3, height: 4.4 }],
  });
  addBox(g, 8.5, 0.5, 24.5, mats.roof, 20.4, floorY + 5.65, 161, 4).userData.roof = true;
  addDoorway(g, {
    x: 20.4, y: floorY, z: 148.8, width: 3, height: 4.4, rotY: Math.PI,
    mats, door: 'open', depth: 0.5, cornice: false,
  });
  // Veranda columns along the south wing courtyard face
  createColumnField(g, {
    points: [-24, -12, 0, 12].map((x) => [x, floorY, 169.6]),
    height: 5.6,
    mats,
    shaftMat: mats.columnWoodTeal,
    base: SQUARE,
    capScale: 0.45,
  });

  return g;
}
