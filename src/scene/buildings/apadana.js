import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, gridPoints, range } from '../elements/column.js';
import { buildApadanaStairs } from './apadana-stairs.js';

// Iranica (Shahbazi) gives: hall 60 x 60 m, walls 5.32 m thick, columns 19.5 m,
// 36 hall columns and three porticoes of 12, four four-storey corner towers,
// seventeen windows (six west, six east, five north), two small south doorways.
// Window size and sill, tower size and the south range's depth are estimates.
const PODIUM_H = 3;
const PODIUM_W = 96;
export const HALL_HALF = 30;
const WALL_T = 5.32;
const COLUMN_H = 19.5;
const COLUMN_STEP = 10;
const COLUMNS_PER_ROW = 6;
const NORTH_DOOR = { offset: 10, width: 10, height: 15 };
const SIDE_DOOR = { width: 10, height: 14 };
const SOUTH_DOOR = { offset: 10, width: 5, height: 8 };
const WINDOW = { width: 2.4, height: 5, sill: 6 };
const SIDE_WINDOWS = [-23, -17, -11, 11, 17, 23];
const NORTH_WINDOWS = [-24.5, -19, 0, 19, 24.5];
const PORTICO_ROWS = { north: [-101, -107], west: [-109, -104], east: [-36, -31] };
const TOWER_W = 10;
const TOWER_H = 21;
const STOREYS = 4;
/** Tower centres sit this far from the hall centre along both axes. */
const TOWER_REACH = 41;
/** Doorway frames stand just proud of the wall face they sit in. */
const FACE_GAP = 0.08;
const GLAZE = { y: 17.2, h: 1.7, t: 0.14, tile: 2.4 };
const ROOF = { halfX: 44, north: 46, south: 38, t: 0.9 };
const SOUTH_RANGE = { d: 10, h: 11, doors: [-16, 0, 16], door: { width: 3.4, height: 5.8 } };
/** The south range's centre line and its doorways' x offsets, for furnishing its rooms. */
export const APADANA_SOUTH_RANGE = { z: PLAN.apadana.z + HALL_HALF + WALL_T / 2 + SOUTH_RANGE.d / 2, d: SOUTH_RANGE.d };

export function buildApadana(scene, mats) {
  const g = new THREE.Group();
  g.name = 'apadana';
  g.userData.monumentId = 'apadana';
  scene.add(g);
  const cx = PLAN.apadana.x;
  const cz = PLAN.apadana.z;
  const baseY = TERRACE.topY;
  const floorY = baseY + PODIUM_H;

  addPlatform(g, { x: cx, z: cz, w: PODIUM_W, d: PODIUM_W, topY: floorY, baseY, mat: mats.stone, tile: 6 });

  // Hall walls on the 60 m square's centre lines
  const xw = cx - HALL_HALF;
  const xe = cx + HALL_HALF;
  const zn = cz - HALL_HALF;
  const zs = cz + HALL_HALF;
  const outer = WALL_T / 2 + FACE_GAP;
  const wall = { thickness: WALL_T, height: COLUMN_H, baseY: floorY, mat: mats.plaster };
  const windows = (centre, offsets) => offsets.map((o) => ({ center: centre + o, ...WINDOW }));
  const pair = (door) => [-1, 1].map((s) => ({ center: cx + s * door.offset, ...door }));
  addWallWithOpenings(g, {
    ...wall, axis: 'x', fixed: zn, from: xw - WALL_T / 2, to: xe + WALL_T / 2,
    openings: [...pair(NORTH_DOOR), ...windows(cx, NORTH_WINDOWS)],
  });
  addWallWithOpenings(g, {
    ...wall, axis: 'x', fixed: zs, from: xw - WALL_T / 2, to: xe + WALL_T / 2,
    openings: pair(SOUTH_DOOR),
  });
  for (const x of [xw, xe]) {
    addWallWithOpenings(g, {
      ...wall, axis: 'z', fixed: x, from: zn - WALL_T / 2, to: zs + WALL_T / 2,
      openings: [{ center: cz, ...SIDE_DOOR }, ...windows(cz, SIDE_WINDOWS)],
    });
  }

  // 72 columns: 36 in the hall, 12 in each of three porticoes
  // Iranica: the hall's columns stand on square two-stepped bases, the north and west porticoes' on bell bases.
  const row = (c) => range(c, COLUMNS_PER_ROW, COLUMN_STEP);
  const field = { height: COLUMN_H, mats, shaftMat: mats.columnStone };
  createColumnField(g, { ...field, points: gridPoints(row(cx), row(cz), floorY), base: 'square' });
  createColumnField(g, {
    points: [
      ...gridPoints(row(cx), PORTICO_ROWS.north, floorY),
      ...gridPoints(PORTICO_ROWS.west, row(cz), floorY),
    ],
    ...field,
  });

  // Iranica: the east portico's plain columns carry lion-headed capitals.
  createColumnField(g, { ...field, points: gridPoints(PORTICO_ROWS.east, row(cz), floorY), capital: 'lion' });

  // Monumental doorways: gold-clad leaves at the north and side entrances
  for (const side of [-1, 1]) {
    addDoorway(g, {
      x: cx + side * NORTH_DOOR.offset, y: floorY, z: zn - outer,
      width: NORTH_DOOR.width, height: NORTH_DOOR.height, rotY: Math.PI, mats, door: 'ajar',
    });
    addDoorway(g, {
      x: cx + side * SOUTH_DOOR.offset, y: floorY, z: zs + outer,
      width: SOUTH_DOOR.width, height: SOUTH_DOOR.height, rotY: 0, mats, door: 'gold',
    });
    addDoorway(g, {
      x: cx + side * (HALL_HALF + outer), y: floorY, z: cz, ...SIDE_DOOR,
      rotY: side * Math.PI / 2, mats, door: 'gold',
    });
  }

  // Glazed friezes on the outer wall faces
  const gy = floorY + GLAZE.y;
  const span = 2 * HALL_HALF - 4;
  addGlazeBand(g, cx, gy, zn - outer, span, GLAZE.h, GLAZE.t, 0, mats, GLAZE.tile);
  addGlazeBand(g, cx, gy, zs + outer, span, GLAZE.h, GLAZE.t, 0, mats, GLAZE.tile);
  addGlazeBand(g, xw - outer, gy, cz, span, GLAZE.h, GLAZE.t, Math.PI / 2, mats, GLAZE.tile);
  addGlazeBand(g, xe + outer, gy, cz, span, GLAZE.h, GLAZE.t, Math.PI / 2, mats, GLAZE.tile);

  // Four four-storey corner towers, rising just above the roof
  const half = TOWER_W / 2;
  const towerMerlons = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tx = cx + sx * TOWER_REACH;
    const tz = cz + sz * TOWER_REACH;
    addBox(g, TOWER_W, TOWER_H, TOWER_W, mats.plaster, tx, floorY + TOWER_H / 2, tz, 4);
    for (let s = 1; s < STOREYS; s++) {
      addBox(g, TOWER_W + 0.2, 0.35, TOWER_W + 0.2, mats.stoneTrim, tx, floorY + (s * TOWER_H) / STOREYS, tz, 4);
    }
    addBox(g, TOWER_W + 0.25, 1.8, TOWER_W + 0.25, mats.glaze, tx, floorY + 16.6, tz, 2.6, { castShadow: false });
    addBox(g, TOWER_W + 0.6, 0.5, TOWER_W + 0.6, mats.stoneTrim, tx, floorY + TOWER_H + 0.25, tz, 4);
    const ty = floorY + TOWER_H + 0.5;
    towerMerlons.push(
      { x1: tx - half, z1: tz - half, x2: tx + half, z2: tz - half, y: ty },
      { x1: tx - half, z1: tz + half, x2: tx + half, z2: tz + half, y: ty },
      { x1: tx - half, z1: tz - half, x2: tx - half, z2: tz + half, y: ty },
      { x1: tx + half, z1: tz - half, x2: tx + half, z2: tz + half, y: ty }
    );
  }
  addCrenellations(g, towerMerlons, mats.stoneTrim, { spacing: 2.6, scale: 0.72 });

  // South range against the hall: its rooms open from the hall's two small doorways
  const rz = zs + WALL_T / 2 + SOUTH_RANGE.d / 2;
  const front = rz + SOUTH_RANGE.d / 2;
  addHollowBlock(g, {
    x: cx, z: rz, w: span, d: SOUTH_RANGE.d, h: SOUTH_RANGE.h, baseY: floorY, mat: mats.plaster,
    doors: [
      ...SOUTH_RANGE.doors.map((dx) => ({ face: 'maxZ', at: cx + dx, ...SOUTH_RANGE.door })),
      ...pair(SOUTH_DOOR).map((d) => ({ face: 'minZ', at: d.center, width: d.width, height: d.height })),
    ],
  });
  addGlazeBand(g, cx, floorY + 8.4, front + FACE_GAP, 48, 1.8, GLAZE.t, 0, mats, GLAZE.tile);
  for (const dx of SOUTH_RANGE.doors) {
    addDoorway(g, {
      x: cx + dx, y: floorY, z: front + 0.06, ...SOUTH_RANGE.door,
      rotY: 0, mats, door: 'open', cornice: false, depth: 0.5,
    });
  }
  const southRoof = addBox(g, span + 1, 0.5, SOUTH_RANGE.d + 1, mats.roof, cx, floorY + SOUTH_RANGE.h + 0.25, rz, 4);
  southRoof.userData.roof = true;

  // Great roof (cutaway-able) with cedar edge beams and parapet
  const roofBottom = floorY + COLUMN_H;
  const rx0 = cx - ROOF.halfX;
  const rx1 = cx + ROOF.halfX;
  const rz0 = cz - ROOF.north;
  const rz1 = cz + ROOF.south;
  const roof = addBox(g, rx1 - rx0, ROOF.t, rz1 - rz0, mats.roof, cx, roofBottom + ROOF.t / 2, (rz0 + rz1) / 2, 4);
  roof.userData.roof = true;
  const roofTop = roofBottom + ROOF.t;
  const beamY = roofBottom - 0.15;
  for (const z of [rz0, rz1]) addBox(g, rx1 - rx0, 0.55, 0.55, mats.cedar, cx, beamY, z, 3).userData.roof = true;
  for (const x of [rx0, rx1]) addBox(g, 0.55, 0.55, rz1 - rz0, mats.cedar, x, beamY, (rz0 + rz1) / 2, 3).userData.roof = true;
  const roofMerlons = addCrenellations(g, [
    { x1: rx0, z1: rz0, x2: rx1, z2: rz0, y: roofTop },
    { x1: rx0, z1: rz1, x2: rx1, z2: rz1, y: roofTop },
    { x1: rx0, z1: rz0, x2: rx0, z2: rz1, y: roofTop },
    { x1: rx1, z1: rz0, x2: rx1, z2: rz1, y: roofTop },
  ], mats.stoneTrim, { spacing: 2.6, scale: 0.78, inset: true });
  roofMerlons.userData.roof = true;

  buildApadanaStairs(g, mats, floorY);
  return g;
}
