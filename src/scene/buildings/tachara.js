import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addCrenellations,
  addFlight, reliefPanel,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';
import { addHollowBlock } from '../elements/hollow.js';
import { addNiche } from '../elements/niche.js';

// Iranica: twelve hall columns on two-stepped square plinths; five doorways, two north
// to two small columned rooms, one each to the side rooms and the south portico;
// sixteen windows and niches; the whole building paved red. Their sizes are estimates.
const OPENING = { width: 1.2, height: 2.6, sill: 1.6 };
/** Window and niche centres along each hall wall, from the wall's middle. */
const NORTH_NICHES = [-6.1, -1.1, 1.1, 6.1];
const SOUTH_WINDOWS = [-5.9, -3.7, 3.7, 5.9];
const SIDE_NICHES = [-5.8, -3.5, 3.5, 5.8];
const NORTH_DOOR_X = 3.5;
const ROOM = { w: 6.8, z: 7.6, colX: 1.7, colZ: 2.6 };
export const CHAMBER = { w: 11.45, d: 13, h: 6.8 };
const SIDE_DOOR = { width: 2.4, height: 5.6 };
const OUTER_DOOR = { z: 24, width: 2.4, height: 4.8 };

/** The main hall: its centre line (z), half-width, wall and column spacing, also used to furnish it. */
export const TACHARA_HALL = { z: 20, half: 7.75, wallT: 1.6, colX: 3.6, colZ: 4.5 };
/** The side chamber's centre x, west (-1) or east (+1) of the hall. */
export const chamberX = (side) => PLAN.tachara.x + side * (TACHARA_HALL.half + TACHARA_HALL.wallT / 2 + CHAMBER.w / 2);

export function buildTachara(scene, mats) {
  const g = new THREE.Group();
  g.name = 'tachara';
  g.userData.monumentId = 'tachara';
  scene.add(g);
  const cx = PLAN.tachara.x; // -70
  const cz = PLAN.tachara.z; // 18
  const baseY = TERRACE.topY;
  const floorY = baseY + 2.5;
  const plazaY = baseY + 0.16;
  const { z: hallCz, half, wallT } = TACHARA_HALL;
  const wallH = 8.8;
  const colH = 8.8;

  addPlatform(g, { x: cx, z: cz, w: 42, d: 32, topY: floorY, baseY, mat: mats.stone, tile: 5 });
  addBox(g, 41.6, 0.05, 31.6, mats.floorRed, cx, floorY + 0.03, cz, 4, { castShadow: false });

  const xw = cx - half;
  const xe = cx + half;
  const zn = hallCz - half;
  const zs = hallCz + half;

  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [
      { center: cx - NORTH_DOOR_X, width: 2.6, height: 5.4 },
      { center: cx + NORTH_DOOR_X, width: 2.6, height: 5.4 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: cx, width: 3.2, height: 6.2 }, ...SOUTH_WINDOWS.map((o) => ({ center: cx + o, ...OPENING }))],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xw, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: hallCz, ...SIDE_DOOR }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xe, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: hallCz, ...SIDE_DOOR }],
  });

  // Main hall: 12 painted wooden columns (3 rows of 4)
  const mainPts = [];
  for (const z of range(hallCz, 3, TACHARA_HALL.colZ)) {
    for (const x of range(cx, 4, TACHARA_HALL.colX)) mainPts.push([x, floorY, z]);
  }
  // South portico: 4 columns
  const porticoPts = [-77.4, -72.6, -67.4, -62.6].map((x) => [x, floorY, 31]);
  createColumnField(g, {
    points: [...mainPts, ...porticoPts],
    height: colH,
    mats,
    shaftMat: mats.columnWoodRed,
    capScale: 0.72,
    base: 'square',
  });
  const face = half - wallT / 2;
  const niche = { y: floorY + OPENING.sill, width: OPENING.width, height: OPENING.height };
  for (const o of NORTH_NICHES) addNiche(g, mats, { ...niche, x: cx + o, z: zn + wallT / 2, along: 'x' });
  for (const o of SIDE_NICHES) {
    for (const sx of [-1, 1]) addNiche(g, mats, { ...niche, x: cx + sx * face, z: hallCz + o, along: 'z' });
  }

  // Doorways
  for (const dx of [-NORTH_DOOR_X, NORTH_DOOR_X]) {
    addDoorway(g, {
      x: cx + dx, y: floorY, z: zn - wallT / 2 - 0.05, width: 2.6, height: 5.4,
      rotY: Math.PI, mats, door: 'open', depth: 0.5, cornice: false,
    });
  }
  addDoorway(g, {
    x: cx, y: floorY, z: zs + wallT / 2 + 0.05, width: 3.2, height: 6.2,
    rotY: 0, mats, door: 'gold', depth: 0.55,
  });
  addDoorway(g, {
    x: xw - wallT / 2 - 0.05, y: floorY, z: hallCz, ...SIDE_DOOR,
    rotY: -Math.PI / 2, mats, door: 'gold', depth: 0.5, cornice: false,
  });
  addDoorway(g, {
    x: xe + wallT / 2 + 0.05, y: floorY, z: hallCz, ...SIDE_DOOR,
    rotY: Math.PI / 2, mats, door: 'gold', depth: 0.5, cornice: false,
  });
  // Relief of Darius above the southern doorway
  reliefPanel(g, { x: -76, y: floorY + 6.55, z: zs + wallT / 2 + 0.09 }, { x: -64, y: floorY + 6.55, z: zs + wallT / 2 + 0.09 }, 1.65, mats.relief_throne);
  // Reliefs on the outer side walls
  reliefPanel(g, { x: xw - wallT / 2 - 0.08, y: floorY + 1.6, z: hallCz + 5 }, { x: xw - wallT / 2 - 0.08, y: floorY + 1.6, z: hallCz - 5 }, 3.0, mats.relief_guards);
  reliefPanel(g, { x: xe + wallT / 2 + 0.08, y: floorY + 1.6, z: hallCz + 5 }, { x: xe + wallT / 2 + 0.08, y: floorY + 1.6, z: hallCz - 5 }, 3.0, mats.relief_guards);

  // Two small columned rooms on the north, one behind each north doorway
  for (const s of [-1, 1]) {
    const rx = cx + s * NORTH_DOOR_X;
    const pts = [];
    for (const z of [ROOM.z - ROOM.colZ, ROOM.z + ROOM.colZ]) {
      for (const x of [rx - ROOM.colX, rx + ROOM.colX]) pts.push([x, floorY, z]);
    }
    createColumnField(g, {
      points: pts, height: 6.6, mats, shaftMat: mats.columnWoodOchre, capScale: 0.55, base: 'square',
    });
    addBox(g, ROOM.w, 0.65, 7.8, mats.roof, rx, floorY + 6.6 + 0.325, ROOM.z, 4).userData.roof = true;
    addBox(g, ROOM.w, 2.8, 0.5, mats.stone, rx, floorY + 1.4, ROOM.z - 3.65, 4);
  }

  // Side rooms against the hall: entered from its side doorways, with an outer door south
  for (const side of [-1, 1]) {
    const ax = chamberX(side);
    const outer = ax + side * CHAMBER.w / 2;
    addHollowBlock(g, {
      x: ax, z: hallCz, w: CHAMBER.w, d: CHAMBER.d, h: CHAMBER.h, baseY: floorY, mat: mats.plaster,
      doors: [
        { face: side < 0 ? 'maxX' : 'minX', at: hallCz, ...SIDE_DOOR },
        { face: side < 0 ? 'minX' : 'maxX', at: OUTER_DOOR.z, width: OUTER_DOOR.width, height: OUTER_DOOR.height },
      ],
    });
    addBox(g, CHAMBER.w + 0.5, 0.55, CHAMBER.d + 0.5, mats.roof, ax, floorY + CHAMBER.h + 0.275, hallCz, 4).userData.roof = true;
    addDoorway(g, {
      x: outer + side * 0.06, y: floorY, z: OUTER_DOOR.z, width: OUTER_DOOR.width, height: OUTER_DOOR.height,
      rotY: side * Math.PI / 2, mats, door: 'open', depth: 0.45, cornice: false,
    });
  }

  // Main roof over hall and south portico, with cedar beams and merlons
  const roofBottom = floorY + colH;
  const roof = addBox(g, 18.2, 0.7, 23.2, mats.roof, cx, roofBottom + 0.35, 22.4, 4);
  roof.userData.roof = true;
  const roofTop = roofBottom + 0.7;
  for (const [w, d, x, z] of [[18.2, 0.45, cx, 33.9], [18.2, 0.45, cx, 10.9], [0.45, 23.2, -78.9, 22.4], [0.45, 23.2, -61.1, 22.4]]) {
    addBox(g, w, 0.45, d, mats.cedar, x, roofBottom - 0.1, z, 3).userData.roof = true;
  }
  const merlons = addCrenellations(g, [
    { x1: -79.1, z1: 10.8, x2: -60.9, z2: 10.8, y: roofTop },
    { x1: -79.1, z1: 34.0, x2: -60.9, z2: 34.0, y: roofTop },
    { x1: -79.1, z1: 10.8, x2: -79.1, z2: 34.0, y: roofTop },
    { x1: -60.9, z1: 10.8, x2: -60.9, z2: 34.0, y: roofTop },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.7, inset: true });
  merlons.userData.roof = true;

  // Southern double-reversed stairway
  const stairZ = 37;
  const rise = floorY - plazaY;
  addFlight(g, { length: 11, width: 6, height: rise, steps: 24, mat: mats.stone, origin: [-86, plazaY, stairZ], rotY: 0 });
  addFlight(g, { length: 11, width: 6, height: rise, steps: 24, mat: mats.stone, origin: [-54, plazaY, stairZ], rotY: Math.PI });
  addBox(g, 10, rise, 6, mats.stone, cx, plazaY + rise / 2, stairZ, 4);
  const sf = stairZ + 3.05;
  reliefPanel(g, { x: -86, y: plazaY, z: sf }, { x: -75, y: floorY, z: sf }, 2.1, mats.relief_guards);
  reliefPanel(g, { x: -54, y: plazaY, z: sf }, { x: -65, y: floorY, z: sf }, 2.1, mats.relief_guards);
  reliefPanel(g, { x: -75, y: plazaY, z: sf }, { x: -65, y: plazaY, z: sf }, 2.1, mats.relief_delegations);
  addBox(g, 10, 0.8, 0.45, mats.stoneTrim, cx, floorY + 0.4, sf, 4);
  addCrenellations(g, [
    { x1: -75, z1: sf, x2: -65, z2: sf, y: floorY + 0.8 },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.66 });
  // Gold frieze under the roof edge on the south portico
  addBox(g, 18.0, 0.35, 0.2, mats.gold, cx, roofBottom - 0.35, 33.95, 2, { castShadow: false });

  return g;
}
