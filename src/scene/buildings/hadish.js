import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand,
  addCrenellations, addFlight, reliefPanel,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, range } from '../elements/column.js';

/** Parapet under the merlons on the west and east stair landings. */
const LANDING_PARAPET_H = 0.7;

/** Floor 18 m above the plain on the terrace's bedrock high point (Iranica): 12 m terrace + 6 m. */
const PODIUM_H = 6;

/**
 * Each flanking apartment had a tower (Iranica); no source gives its size, so the
 * 6 m tower is an estimate, set flush with the platform's outer edge. The apartment
 * door moves this far toward the hall to stay clear of it (metres).
 */
const TOWER_W = 6;
const TOWER_CAP_W = 6.4;
const DOOR_SHIFT = 1.6;

export function buildHadish(scene, mats) {
  const g = new THREE.Group();
  g.name = 'hadish';
  g.userData.monumentId = 'hadish';
  scene.add(g);
  const cx = PLAN.hadish.x; // 12
  const cz = PLAN.hadish.z; // 62
  const baseY = TERRACE.topY;
  const floorY = baseY + PODIUM_H;
  const plazaY = baseY + 0.16;
  const hallCz = 60;
  const half = 11.5;
  const wallT = 2.4;
  const wallH = 9.5;
  const colH = 10;

  const platW = 48;
  addPlatform(g, { x: cx, z: cz, w: platW, d: 62, topY: floorY, baseY, mat: mats.stone, tile: 6 });
  addBox(g, 19, 0.05, 19, mats.floorRed, cx, floorY + 0.03, hallCz, 4, { castShadow: false });

  const xw = cx - half;
  const xe = cx + half;
  const zn = hallCz - half;
  const zs = hallCz + half;

  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cx - 5, width: 3.2, height: 7 },
      { center: cx + 5, width: 3.2, height: 7 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cx - 5, width: 2.6, height: 6.4 },
      { center: cx + 5, width: 2.6, height: 6.4 },
    ],
  });
  for (const [fixed, side] of [[xw, -1], [xe, 1]]) {
    addWallWithOpenings(g, {
      axis: 'z', fixed, from: zn - wallT / 2, to: zs + wallT / 2,
      thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
      openings: [{ center: hallCz, width: 3.0, height: 6.8 }],
    });
    addDoorway(g, {
      x: fixed + side * (wallT / 2 + 0.05), y: floorY, z: hallCz, width: 3.0, height: 6.8,
      rotY: side * Math.PI / 2, mats, door: 'gold', depth: 0.55,
    });
  }

  // 36-column hall, 12-column north portico and 4 balcony columns
  const hallPts = [];
  for (const z of range(hallCz, 6, 3.8)) {
    for (const x of range(cx, 6, 3.8)) hallPts.push([x, floorY, z]);
  }
  const porticoPts = [];
  for (const z of [42.5, 46.5]) {
    for (const x of range(cx, 6, 4)) porticoPts.push([x, floorY, z]);
  }
  for (const x of [3, 9, 15, 21]) hallPts.push([x, floorY, 77.6]);
  createColumnField(g, {
    points: [...hallPts, ...porticoPts],
    height: colH,
    mats,
    shaftMat: mats.columnWoodRed,
    capScale: 0.72,
  });

  // Doorways and glazed friezes
  for (const dx of [-5, 5]) {
    addDoorway(g, {
      x: cx + dx, y: floorY, z: zn - wallT / 2 - 0.05, width: 3.2, height: 7,
      rotY: Math.PI, mats, door: 'ajar', depth: 0.55,
    });
    addDoorway(g, {
      x: cx + dx, y: floorY, z: zs + wallT / 2 + 0.05, width: 2.6, height: 6.4,
      rotY: 0, mats, door: 'open', depth: 0.5, cornice: false,
    });
  }
  const gy = floorY + 8.5;
  addGlazeBand(g, cx, gy, zn - wallT / 2 - 0.07, 20, 1.3, 0.14, 0, mats, 2.2);
  addGlazeBand(g, cx, gy, zs + wallT / 2 + 0.07, 20, 1.3, 0.14, 0, mats, 2.2);
  addGlazeBand(g, xw - wallT / 2 - 0.07, gy, hallCz, 20, 1.3, 0.14, Math.PI / 2, mats, 2.2);
  addGlazeBand(g, xe + wallT / 2 + 0.07, gy, hallCz, 20, 1.3, 0.14, Math.PI / 2, mats, 2.2);

  // Flanking apartments and towers
  for (const [ax, side] of [[-5.6, -1], [29.4, 1]]) {
    const doorX = ax - side * DOOR_SHIFT;
    addHollowBlock(g, {
      x: ax, z: 61, w: 9, d: 29, h: 7.2, baseY: floorY, mat: mats.plaster,
      doors: [
        { face: 'minZ', at: doorX, width: 2.4, height: 4.8 },
        // The hall's gold side door opens into this apartment.
        { face: side < 0 ? 'maxX' : 'minX', at: hallCz, width: 3.0, height: 6.8 },
      ],
    });
    addBox(g, 9.4, 0.5, 29.4, mats.roof, ax, floorY + 7.45, 61, 4).userData.roof = true;
    addGlazeBand(g, ax, floorY + 5.9, 46.44, 8, 1.1, 0.14, Math.PI, mats, 2);
    addDoorway(g, {
      x: doorX, y: floorY, z: 46.42, width: 2.4, height: 4.8,
      rotY: Math.PI, mats, door: 'open', depth: 0.45, cornice: false,
    });
    const towerX = cx + side * (platW / 2 - TOWER_CAP_W / 2);
    addBox(g, TOWER_W, 13, TOWER_W, mats.plaster, towerX, floorY + 6.5, 44.5, 4);
    addBox(g, TOWER_CAP_W, 0.4, TOWER_CAP_W, mats.stoneTrim, towerX, floorY + 13.2, 44.5, 4);
  }

  // South balcony: low parapet with stepped merlons
  const balZ = 79.2;
  addBox(g, 24, 1.0, 0.55, mats.stoneTrim, cx, floorY + 0.5, balZ, 4);
  reliefPanel(g, { x: cx - 12, y: floorY + 0.15, z: balZ + 0.32 }, { x: cx + 12, y: floorY + 0.15, z: balZ + 0.32 }, 0.7, mats.relief_guards);
  addCrenellations(g, [
    { x1: cx - 12, z1: balZ, x2: cx + 12, z2: balZ, y: floorY + 1.0 },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.68 });

  // Main roof with cedar beams and parapet
  const roofBottom = floorY + colH;
  const roof = addBox(g, 27, 0.8, 43, mats.roof, cx, roofBottom + 0.4, 57.5, 4);
  roof.userData.roof = true;
  const roofTop = roofBottom + 0.8;
  for (const [w, d, x, z] of [[27, 0.5, cx, 36], [27, 0.5, cx, 79], [0.5, 43, cx - 13.5, 57.5], [0.5, 43, cx + 13.5, 57.5]]) {
    addBox(g, w, 0.5, d, mats.cedar, x, roofBottom - 0.12, z, 3).userData.roof = true;
  }
  const merlons = addCrenellations(g, [
    { x1: cx - 13.5, z1: 36, x2: cx + 13.5, z2: 36, y: roofTop },
    { x1: cx - 13.5, z1: 79, x2: cx + 13.5, z2: 79, y: roofTop },
    { x1: cx - 13.5, z1: 36, x2: cx - 13.5, z2: 79, y: roofTop },
    { x1: cx + 13.5, z1: 36, x2: cx + 13.5, z2: 79, y: roofTop },
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.72, inset: true });
  merlons.userData.roof = true;

  // Western and eastern double-reversed stairways
  const rise = floorY - plazaY;
  for (const side of [-1, 1]) {
    const sx = side < 0 ? -16 : 40;
    const outerX = sx + side * 4.05;
    addFlight(g, { length: 10, width: 8, height: rise, steps: 36, mat: mats.stone, origin: [sx, plazaY, 45], rotY: -Math.PI / 2 });
    addFlight(g, { length: 10, width: 8, height: rise, steps: 36, mat: mats.stone, origin: [sx, plazaY, 75], rotY: Math.PI / 2 });
    addBox(g, 8, rise, 10, mats.stone, sx, plazaY + rise / 2, 60, 4);
    if (side < 0) {
      reliefPanel(g, { x: outerX, y: plazaY, z: 45 }, { x: outerX, y: floorY, z: 55 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 75 }, { x: outerX, y: floorY, z: 65 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 55 }, { x: outerX, y: plazaY, z: 65 }, 2.0, mats.relief_delegations);
    } else {
      reliefPanel(g, { x: outerX, y: plazaY, z: 45 }, { x: outerX, y: floorY, z: 55 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 75 }, { x: outerX, y: floorY, z: 65 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 55 }, { x: outerX, y: plazaY, z: 65 }, 2.0, mats.relief_delegations);
    }
    addBox(g, 0.45, LANDING_PARAPET_H, 10, mats.stoneTrim, outerX, floorY + LANDING_PARAPET_H / 2, 60, 4);
    addCrenellations(g, [
      { x1: outerX, z1: 55, x2: outerX, z2: 65, y: floorY + LANDING_PARAPET_H },
    ], mats.stoneTrim, { spacing: 2.2, scale: 0.64 });
  }

  return g;
}
