import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addFlight, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';

// Iranica: Darius built the treasury along a west–east axis, 120 x 60 m, later enlarged
// northward twice into a fortress-like block with a thick mud-brick wall and a single
// entrance at the north-east corner; square bases; red floors. The north extension's
// depth (12 m, to 120 x 72 m) is an estimate.
const OUTER = { x0: 18, x1: 138, z0: 122, z1: 194 };
/** The low wall between the two treasure halls and its three passages (estimates). */
const DIVIDER = { t: 1.4, h: 7.2, passage: { width: 3.2, height: 4.6 } };
const WALL = { t: 3.5, h: 9 };
const PODIUM = { h: 1, margin: 2 };
/** The platform's east edge, where the eastern street begins. */
export const TREASURY_PLATFORM_EAST = OUTER.x1 + PODIUM.margin;
const NE_DOOR = { x: 124, width: 6, height: 7 };
/** Iranica: square (not bell-shaped) column bases. */
const SQUARE = 'square';
const COLUMN_H = 8.6;
/** Two store halls: west (teal) and east (ochre) of a low dividing wall. */
export const HALLS = {
  west: { x: 52, cols: 6, stepX: 6.2, rows: 4, stepZ: 12 },
  east: { x: 106, cols: 6, stepX: 7, rows: 5, stepZ: 9 },
  divideX: 78,
};
/** Entrance steps (metres). */
const ENTRY_RUN = 2.4;
const ENTRY_W = 8;
const ENTRY_STEPS = 5;
/** Wall-top merlons stand this far in from the outer face. */
const MERLON_EDGE = 0.4;
const GLAZE = { y: 7.2, h: 1.4, t: 0.14, tile: 2.4 };

export function buildTreasury(scene, mats) {
  const g = new THREE.Group();
  g.name = 'treasury';
  g.userData.monumentId = 'treasury';
  scene.add(g);
  const { x0, x1, z0, z1 } = OUTER;
  const { x: cx, z: cz } = PLAN.treasury;
  const w = x1 - x0;
  const d = z1 - z0;
  const t = WALL.t;
  const baseY = TERRACE.topY;
  const floorY = baseY + PODIUM.h;

  const platD = d + 2 * PODIUM.margin;
  addPlatform(g, { x: cx, z: cz, w: w + 2 * PODIUM.margin, d: platD, topY: floorY, baseY, mat: mats.stone, tile: 6 });
  addBox(g, w - 2 * t, 0.05, d - 2 * t, mats.floorRed, cx, floorY + 0.03, cz, 4, { castShadow: false });

  // Fortress-like outer wall with a single north-east entrance
  addWallWithOpenings(g, {
    axis: 'x', fixed: z0 + t / 2, from: x0, to: x1, thickness: t, height: WALL.h,
    baseY: floorY, mat: mats.plaster,
    openings: [{ center: NE_DOOR.x, width: NE_DOOR.width, height: NE_DOOR.height }],
  });
  addBox(g, w, WALL.h, t, mats.plaster, cx, floorY + WALL.h / 2, z1 - t / 2, 4);
  addBox(g, t, WALL.h, d - 2 * t, mats.plaster, x0 + t / 2, floorY + WALL.h / 2, cz, 4);
  addBox(g, t, WALL.h, d - 2 * t, mats.plaster, x1 - t / 2, floorY + WALL.h / 2, cz, 4);
  addDoorway(g, {
    x: NE_DOOR.x, y: floorY, z: z0 - 0.08, width: NE_DOOR.width, height: NE_DOOR.height, rotY: Math.PI,
    mats, door: 'ajar', depth: 0.7,
  });
  // Entrance steps up the platform's north edge
  addFlight(g, {
    length: ENTRY_RUN, width: ENTRY_W, height: floorY - baseY, steps: ENTRY_STEPS, mat: mats.stone,
    origin: [NE_DOOR.x, baseY, cz - platD / 2 - ENTRY_RUN], rotY: -Math.PI / 2,
  });
  const wallTop = floorY + WALL.h;
  const e = MERLON_EDGE;
  addCrenellations(g, [
    { x1: x0 + 1, z1: z0 + e, x2: x1 - 1, z2: z0 + e, y: wallTop },
    { x1: x0 + 1, z1: z1 - e, x2: x1 - 1, z2: z1 - e, y: wallTop },
    { x1: x0 + e, z1: z0 + e, x2: x0 + e, z2: z1 - e, y: wallTop },
    { x1: x1 - e, z1: z0 + e, x2: x1 - e, z2: z1 - e, y: wallTop },
  ], mats.stoneTrim, { spacing: 2.6, scale: 0.8 });

  // Glazed frieze bands on the exterior
  const gy = floorY + GLAZE.y;
  const band = (x, z, len, rot) => addGlazeBand(g, x, gy, z, len, GLAZE.h, GLAZE.t, rot, mats, GLAZE.tile);
  band(cx, z0 - 0.07, w - 8, 0);
  band(cx, z1 + 0.07, w - 8, Math.PI);
  band(x0 - 0.07, cz, d - 6, -Math.PI / 2);
  band(x1 + 0.07, cz, d - 6, Math.PI / 2);

  // Interior columned store halls (painted wooden shafts)
  for (const [hall, shaftMat] of [[HALLS.west, mats.columnWoodTeal], [HALLS.east, mats.columnWoodOchre]]) {
    const pts = [];
    for (const z of range(cz, hall.rows, hall.stepZ)) {
      for (const x of range(hall.x, hall.cols, hall.stepX)) pts.push([x, floorY, z]);
    }
    createColumnField(g, { points: pts, height: COLUMN_H, mats, shaftMat, capScale: 0.6, base: SQUARE });
  }

  // Low dividing wall between the two treasure halls, with three passages
  const innerD = d - 2 * t - 8;
  addWallWithOpenings(g, {
    axis: 'z', fixed: HALLS.divideX, from: cz - innerD / 2, to: cz + innerD / 2,
    thickness: DIVIDER.t, height: DIVIDER.h, baseY: floorY, mat: mats.plaster,
    openings: [-innerD / 4, 0, innerD / 4].map((dz) => ({ center: cz + dz, ...DIVIDER.passage })),
  });

  // Roof inside the outer wall, with beams (cutaway-able)
  const roofBottom = floorY + COLUMN_H;
  const rx0 = x0 + t + 0.5;
  const rx1 = x1 - t - 0.5;
  const rz0 = z0 + t + 2.5;
  const rz1 = z1 - t - 2.5;
  const rw = rx1 - rx0;
  const rd = rz1 - rz0;
  addBox(g, rw, 0.8, rd, mats.roof, cx, roofBottom + 0.4, cz, 4).userData.roof = true;
  for (const [bw, bd, x, z] of [[rw, 0.5, cx, rz0], [rw, 0.5, cx, rz1], [0.5, rd, rx0 + 1, cz], [0.5, rd, rx1 - 1, cz]]) {
    addBox(g, bw, 0.5, bd, mats.cedar, x, roofBottom - 0.12, z, 3).userData.roof = true;
  }
  const merlons = addCrenellations(g, [
    { x1: rx0, z1: rz0, x2: rx1, z2: rz0, y: roofBottom + 0.8 },
    { x1: rx0, z1: rz1, x2: rx1, z2: rz1, y: roofBottom + 0.8 },
    { x1: rx0, z1: rz0, x2: rx0, z2: rz1, y: roofBottom + 0.8 },
    { x1: rx1, z1: rz0, x2: rx1, z2: rz1, y: roofBottom + 0.8 },
  ], mats.stoneTrim, { spacing: 2.8, scale: 0.7, inset: true });
  merlons.userData.roof = true;

  return g;
}
