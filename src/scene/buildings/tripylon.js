import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand,
  addCrenellations, addFlight, reliefPanel,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';
import { addHollowBlock } from '../elements/hollow.js';
import { BENCH, BENCH_GAP } from './gate.js';

// Iranica: hall 15.46 x 15.46 m (taken as the room inside the walls), podium 2.60 m,
// four hall columns, a two-column north portico, a double-reversed north stair whose
// parapet carries Persian guards on its inner (south) face, and the king enthroned
// on the jambs of the east doorway. Column height and wall thickness are estimates.
const PODIUM_H = 2.6;
const HALL_INNER = 15.46;
const WALL_T = 2.0;
const COLUMN_H = 11;
const JAMB_RELIEF_H = 5;
const STAIR = { run: 7, width: 6, steps: 24, foot: 13, landing: 6 };
const PARAPET = { h: 0.9, t: 0.5 };
const MERLONS = { spacing: 2.2, scale: 0.68 };
const NORTH_DOOR_W = 3.6;
/**
 * Iranica: the east entrance is a corridor between a guardroom (south) and an
 * anteroom (north), linked by a narrow stair. The platform ends 3 m short of the
 * Hall of 100 Columns, so both rooms are narrow and the stair runs north in the gap.
 */
const PLATFORM_HALF_W = 13;
const EAST_DOOR_W = 4.2;
const SIDE_ROOM = { d: 5.5, h: 5, door: { width: 1.6, height: 3 } };
const EAST_STAIR = { width: 2.5, run: 6, steps: 16, gap: 3 };

export function buildTripylon(scene, mats) {
  const g = new THREE.Group();
  g.name = 'tripylon';
  g.userData.monumentId = 'tripylon';
  scene.add(g);
  const cx = PLAN.tripylon.x; // 3
  const cz = PLAN.tripylon.z; // 16
  const baseY = TERRACE.topY;
  const floorY = baseY + PODIUM_H;
  const plazaY = baseY + 0.16;
  const half = HALL_INNER / 2 + WALL_T / 2;
  const wallT = WALL_T;
  const wallH = COLUMN_H;
  const colH = COLUMN_H;

  // Podium wraps the hall and north portico only, leaving clear courts to the
  // Hundred Column Hall (east) and the Hadish (south).
  addPlatform(g, { x: cx, z: cz - 3.5, w: 2 * PLATFORM_HALF_W, d: 28, topY: floorY, baseY, mat: mats.stone, tile: 5 });

  const xw = cx - half;
  const xe = cx + half;
  const zn = cz - half;
  const zs = cz + half;

  // Main hall walls: doorways north, south and east; solid west wall
  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cx, width: NORTH_DOOR_W, height: 6.4 }],
  });
  // Iranica, the north portico: "A stone bench abuts the walls on other sides"; drawn as
  // the Gate's, against the hall's north wall either side of the doorway
  const benchFrom = NORTH_DOOR_W / 2 + BENCH_GAP;
  const benchLen = half + wallT / 2 - benchFrom;
  for (const s of [-1, 1]) {
    addBox(g, benchLen, BENCH, BENCH, mats.stoneTrim, cx + s * (benchFrom + benchLen / 2), floorY + BENCH / 2, zn - wallT / 2 - BENCH / 2, 3);
  }
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cx, width: 3.2, height: 6.0 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xe, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: EAST_DOOR_W, height: 6.4 }],
  });
  addBox(g, wallT, wallH, half * 2 + wallT, mats.plaster, xw, floorY + wallH / 2, cz, 4);

  // Four interior columns of the 15.46 m square hall
  const xs = range(cx, 2, 7.2);
  const zsCols = range(cz, 2, 7.2);
  const pts = [];
  for (const z of zsCols) for (const x of xs) pts.push([x, floorY, z]);
  createColumnField(g, {
    points: pts, height: colH, mats, shaftMat: mats.columnStone, capScale: 0.8,
  });
  // Iranica: the north portico's two columns carry human-headed bull capitals.
  createColumnField(g, {
    points: [[cx - 3.8, floorY, cz - 13.6], [cx + 3.8, floorY, cz - 13.6]],
    height: colH, mats, shaftMat: mats.columnStone, capScale: 0.8, capital: 'manbull',
  });

  // Glazed / painted wall friezes
  const gy = floorY + 8.6;
  addGlazeBand(g, cx, gy, zn - wallT / 2 - 0.07, 15.5, 1.6, 0.14, 0, mats, 2.2);
  addGlazeBand(g, cx, gy, zs + wallT / 2 + 0.07, 15.5, 1.6, 0.14, 0, mats, 2.2);
  addGlazeBand(g, xw - wallT / 2 - 0.07, gy, cz, 15.5, 1.6, 0.14, Math.PI / 2, mats, 2.2);
  addGlazeBand(g, xe + wallT / 2 + 0.07, gy, cz, 15.5, 1.6, 0.14, Math.PI / 2, mats, 2.2);

  addDoorway(g, {
    x: cx, y: floorY, z: zn - wallT / 2 - 0.06, width: NORTH_DOOR_W, height: 6.4,
    rotY: Math.PI, mats, door: 'ajar', cornice: true, depth: 0.55,
  });
  addDoorway(g, {
    x: cx, y: floorY, z: zs + wallT / 2 + 0.06, width: 3.2, height: 6.0,
    rotY: 0, mats, door: 'gold', cornice: true, depth: 0.55,
  });
  addDoorway(g, {
    x: xe + wallT / 2 + 0.06, y: floorY, z: cz, width: 4.2, height: 6.4,
    rotY: Math.PI / 2, mats, door: 'gold', cornice: true, depth: 0.55,
  });
  // The king enthroned, on both jambs of the east doorway
  for (const s of [-1, 1]) {
    const z = cz + s * (4.2 / 2 - 0.02);
    reliefPanel(g, { x: xe - wallT / 2, y: floorY, z }, { x: xe + wallT / 2, y: floorY, z }, JAMB_RELIEF_H, mats.relief_throne);
  }

  // The portico opens straight onto the stair's landing
  const porticoFront = cz - 16.2;

  // North double-reversed stairway descending from the podium
  const stairZ = porticoFront - STAIR.width / 2;
  const rise = floorY - plazaY;
  const flight = { length: STAIR.run, width: STAIR.width, height: rise, steps: STAIR.steps, mat: mats.stone };
  addFlight(g, { ...flight, origin: [cx - STAIR.foot, plazaY, stairZ], rotY: 0 });
  addFlight(g, { ...flight, origin: [cx + STAIR.foot, plazaY, stairZ], rotY: Math.PI });
  addBox(g, 2 * STAIR.landing, rise, STAIR.width, mats.stone, cx, plazaY + rise / 2, stairZ, 4);
  const sf = stairZ - STAIR.width / 2 - 0.05;
  const L = STAIR.landing;
  reliefPanel(g, { x: cx - STAIR.foot, y: plazaY, z: sf }, { x: cx - L, y: floorY, z: sf }, 2.0, mats.relief_guards);
  reliefPanel(g, { x: cx + STAIR.foot, y: plazaY, z: sf }, { x: cx + L, y: floorY, z: sf }, 2.0, mats.relief_guards);
  reliefPanel(g, { x: cx - L, y: plazaY, z: sf }, { x: cx + L, y: plazaY, z: sf }, 2.0, mats.relief_guards);
  // Parapet along the landing's north edge, its guards facing south onto the landing
  addBox(g, 2 * L, PARAPET.h, PARAPET.t, mats.stoneTrim, cx, floorY + PARAPET.h / 2, sf, 4);
  const inner = sf + PARAPET.t / 2 + 0.02;
  reliefPanel(g, { x: cx - L, y: floorY, z: inner }, { x: cx + L, y: floorY, z: inner }, PARAPET.h, mats.relief_guards);
  addCrenellations(g, [
    { x1: cx - L, z1: sf, x2: cx + L, z2: sf, y: floorY + PARAPET.h },
  ], mats.stoneTrim, MERLONS);

  // Roof over hall and north portico (cutaway-able)
  const roofBottom = floorY + colH;
  const roof = addBox(g, 19.5, 0.75, 29, mats.roof, cx, roofBottom + 0.375, cz - 3.6, 4);
  roof.userData.roof = true;
  const roofTop = roofBottom + 0.75;
  const beam = addBox(g, 19.5, 0.48, 0.5, mats.cedar, cx, roofBottom - 0.12, porticoFront, 3);
  beam.userData.roof = true;
  const beam2 = addBox(g, 0.5, 0.48, 29, mats.cedar, cx - 9.25, roofBottom - 0.12, cz - 3.6, 3);
  const beam3 = addBox(g, 0.5, 0.48, 29, mats.cedar, cx + 9.25, roofBottom - 0.12, cz - 3.6, 3);
  beam2.userData.roof = true;
  beam3.userData.roof = true;
  const merlons = addCrenellations(g, [
    { x1: cx - 9.75, z1: cz - 18.1, x2: cx + 9.75, z2: cz - 18.1, y: roofTop },
    { x1: cx - 9.75, z1: cz + 10.9, x2: cx + 9.75, z2: cz + 10.9, y: roofTop },
    { x1: cx - 9.75, z1: cz - 18.1, x2: cx - 9.75, z2: cz + 10.9, y: roofTop },
    { x1: cx + 9.75, z1: cz - 18.1, x2: cx + 9.75, z2: cz + 10.9, y: roofTop },
  ], mats.stoneTrim, { ...MERLONS, inset: true });
  merlons.userData.roof = true;

  buildEastEntrance(g, mats, { cx, cz, floorY, plazaY, from: xe + wallT / 2 });
  return g;
}

/** Corridor from the east doorway to the platform edge, its two flanking rooms, and the narrow stair. */
function buildEastEntrance(g, mats, { cx, cz, floorY, plazaY, from }) {
  const to = cx + PLATFORM_HALF_W;
  const w = to - from;
  const mid = (from + to) / 2;
  const cw = EAST_DOOR_W / 2;
  for (const s of [-1, 1]) {
    addHollowBlock(g, {
      x: mid, z: cz + s * (cw + SIDE_ROOM.d / 2), w, d: SIDE_ROOM.d, h: SIDE_ROOM.h, baseY: floorY, mat: mats.plaster,
      doors: [{ face: s < 0 ? 'maxZ' : 'minZ', at: mid, ...SIDE_ROOM.door }],
    });
  }
  const rise = floorY - plazaY;
  const sx = to + EAST_STAIR.gap / 2;
  addBox(g, EAST_STAIR.gap, rise, EAST_DOOR_W, mats.stone, sx, plazaY + rise / 2, cz, 4);
  addFlight(g, {
    length: EAST_STAIR.run, width: EAST_STAIR.width, height: rise, steps: EAST_STAIR.steps, mat: mats.stone,
    origin: [sx, plazaY, cz - cw - EAST_STAIR.run], rotY: -Math.PI / 2,
  });
}
