import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
  addFlight, reliefPanel,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, gridPoints, range } from '../elements/column.js';
import { addLamassu } from '../elements/lamassu.js';
import { addNiche } from '../elements/niche.js';

export const HALF = 34.25;
const WALL_T = 3.0;
const COLUMN_H = 14;
const GRAND_DOOR = { offset: 10, width: 9, height: 11 };
const SIDE_DOOR = { offset: 11, width: 5.5, height: 8 };
/** Window and niche sizes are estimates; Iranica gives only their counts. */
const WINDOW = { width: 2.4, height: 4, sill: 6 };
const NICHE = { width: 2.2, height: 4, sill: 1.2 };
const WALLS = {
  north: { windows: [-29, -19, 0, 19, 29], niches: [-24, 24] },
  south: { windows: [-24, 24], niches: [-29, 0, 29] },
  side: { windows: [-22, 22], niches: [-29, 0, 29] },
};
/** Iranica: "long narrow vestibules on the south"; depth and height estimated. */
const VESTIBULE = { w: 26, d: 10, h: 12, door: { width: 3.4, height: 5.8 } };
/** East and west annexes take both side doors of the hall. */
const ANNEX = { w: 6, d: 34, h: 8.5, door: { width: 4, height: 6.4 } };

/** Front row of the north portico columns (world z). */
const PORTICO_FRONT_Z = -76.5;
/** The flanking pillars reach this far past the front columns (metres). */
const PILLAR_LEAD = 1;
/** Bull centre sits this far back into its pillar, so the forepart projects. */
const BULL_SET_IN = 0.5;

export function buildHundredColumns(scene, mats) {
  const g = new THREE.Group();
  g.name = 'hall-of-hundred-columns';
  g.userData.monumentId = 'hundred-columns';
  scene.add(g);
  const cx = PLAN.hundred.x; // 62
  const cz = PLAN.hundred.z; // -30
  const baseY = TERRACE.topY;
  const floorY = baseY + 1.5;
  const xw = cx - HALF;
  const xe = cx + HALF;
  const zn = cz - HALF;
  const zs = cz + HALF;
  const wallT = WALL_T;
  const wallH = COLUMN_H;
  const colH = COLUMN_H;

  addPlatform(g, { x: cx, z: cz + 2, w: 86, d: 104, topY: floorY, baseY, mat: mats.stone, tile: 6 });
  addBox(g, 64, 0.05, 64, mats.floorRed, cx, floorY + 0.03, cz, 4, { castShadow: false });

  // Hall walls (Iranica): two monumental doorways north and south, two smaller pairs
  // west and east; five windows and two niches in the north wall, two windows and
  // three niches in each of the others.
  const wall = { thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster };
  const grand = [-1, 1].map((s) => ({ center: cx + s * GRAND_DOOR.offset, ...GRAND_DOOR }));
  const side = [-1, 1].map((s) => ({ center: cz + s * SIDE_DOOR.offset, ...SIDE_DOOR }));
  const windows = (c, offsets) => offsets.map((o) => ({ center: c + o, ...WINDOW }));
  addWallWithOpenings(g, {
    ...wall, axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    openings: [...grand, ...windows(cx, WALLS.north.windows)],
  });
  addWallWithOpenings(g, {
    ...wall, axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    openings: [...grand, ...windows(cx, WALLS.south.windows)],
  });
  for (const x of [xw, xe]) {
    addWallWithOpenings(g, {
      ...wall, axis: 'z', fixed: x, from: zn - wallT / 2, to: zs + wallT / 2,
      openings: [...side, ...windows(cz, WALLS.side.windows)],
    });
  }
  const face = HALF - wallT / 2;
  const niche = { y: floorY + NICHE.sill, width: NICHE.width, height: NICHE.height };
  for (const o of WALLS.north.niches) addNiche(g, mats, { ...niche, x: cx + o, z: cz - face, along: 'x' });
  for (const o of WALLS.south.niches) addNiche(g, mats, { ...niche, x: cx + o, z: cz + face, along: 'x' });
  for (const o of WALLS.side.niches) {
    for (const sx of [-1, 1]) addNiche(g, mats, { ...niche, x: cx + sx * face, z: cz + o, along: 'z' });
  }

  // 100 hall columns + 16 portico columns
  const hallPts = gridPoints(range(cx, 10, 6.4), range(cz, 10, 6.4), floorY);
  const porticoPts = gridPoints(range(cx, 8, 8.8), [-69.5, PORTICO_FRONT_Z], floorY);
  // Iranica: the portico columns are "surmounted by double-headed man-bull capitals".
  createColumnField(g, { points: hallPts, height: colH, mats, shaftMat: mats.columnStone });
  createColumnField(g, { points: porticoPts, height: colH, mats, shaftMat: mats.columnStone, capital: 'manbull' });

  // Grand doorways and gold leaves
  const grandSize = { width: GRAND_DOOR.width, height: GRAND_DOOR.height };
  const sideSize = { width: SIDE_DOOR.width, height: SIDE_DOOR.height };
  for (const d of grand) {
    addDoorway(g, { ...grandSize, x: d.center, y: floorY, z: zn - wallT / 2 - 0.08, rotY: Math.PI, mats, door: 'ajar' });
    addDoorway(g, { ...grandSize, x: d.center, y: floorY, z: zs + wallT / 2 + 0.08, rotY: 0, mats, door: 'gold' });
  }
  for (const d of side) {
    for (const sx of [-1, 1]) {
      addDoorway(g, {
        ...sideSize, x: cx + sx * (HALF + wallT / 2 + 0.08), y: floorY, z: d.center,
        rotY: sx * Math.PI / 2, mats, door: 'open', cornice: false, depth: 0.6,
      });
    }
  }

  // Glazed frieze on wall faces
  const gy = floorY + 12.0;
  addGlazeBand(g, cx, gy, zn - wallT / 2 - 0.08, 60, 1.6, 0.14, 0, mats, 2.4);
  addGlazeBand(g, cx, gy, zs + wallT / 2 + 0.08, 60, 1.6, 0.14, 0, mats, 2.4);
  addGlazeBand(g, xw - wallT / 2 - 0.08, gy, cz, 60, 1.6, 0.14, Math.PI / 2, mats, 2.4);
  addGlazeBand(g, xe + wallT / 2 + 0.08, gy, cz, 60, 1.6, 0.14, Math.PI / 2, mats, 2.4);

  // Colossal bulls flanking the northern portico
  // Iranica: the portico's flanking pillars carry bull foreparts (protomes) projecting north.
  // The pillars continue the side walls to just past the front column row.
  const pillarFront = PORTICO_FRONT_Z - PILLAR_LEAD;
  for (const x of [xw, xe]) {
    addBox(g, wallT, wallH, zn - pillarFront, mats.plaster, x, floorY + wallH / 2, (zn + pillarFront) / 2, 4);
    addLamassu(g, mats, { x, y: floorY, z: pillarFront + BULL_SET_IN, rotY: Math.PI, kind: 'protome' });
  }

  // Northern approach stair with sculpted side panels
  const plazaY = baseY + 0.16;
  const rise = floorY - plazaY;
  const stairRun = 6;
  const stairZ = -80 - stairRun; // the flight ends at the platform's north edge
  addFlight(g, { length: stairRun, width: 26, height: rise, steps: 14, mat: mats.stone, origin: [cx, plazaY, stairZ], rotY: -Math.PI / 2 });
  const sideX = 13.3;
  for (const sSide of [-1, 1]) {
    reliefPanel(g, { x: cx + sSide * sideX, y: plazaY, z: stairZ }, { x: cx + sSide * sideX, y: floorY, z: stairZ + stairRun }, 1.9, mats.relief_guards);
  }
  addBox(g, 1.1, 1.0, 0.9, mats.stoneTrim, cx - sideX, plazaY + 0.5, stairZ, 4);
  addBox(g, 1.1, 1.0, 0.9, mats.stoneTrim, cx + sideX, plazaY + 0.5, stairZ, 4);

  // Two long south vestibules, each entered from one of the hall's south doorways
  const vz = zs + wallT / 2 + VESTIBULE.d / 2;
  for (const d of grand) {
    const vx = cx + Math.sign(d.center - cx) * VESTIBULE.w / 2;
    addHollowBlock(g, {
      x: vx, z: vz, w: VESTIBULE.w, d: VESTIBULE.d, h: VESTIBULE.h, baseY: floorY, mat: mats.plaster,
      doors: [
        { face: 'minZ', at: d.center, width: GRAND_DOOR.width, height: GRAND_DOOR.height },
        { face: 'maxZ', at: vx, ...VESTIBULE.door },
      ],
    });
    addDoorway(g, {
      ...VESTIBULE.door, x: vx, y: floorY, z: vz + VESTIBULE.d / 2 + 0.06,
      rotY: 0, mats, door: 'open', cornice: false, depth: 0.5,
    });
    addBox(g, VESTIBULE.w + 0.5, 0.5, VESTIBULE.d + 0.5, mats.roof, vx, floorY + VESTIBULE.h + 0.25, vz, 4).userData.roof = true;
  }
  // West and east annexes: guardrooms and stores, entered from both side doors
  const ax = HALF + wallT / 2 + ANNEX.w / 2;
  for (const s of [-1, 1]) {
    addHollowBlock(g, {
      x: cx + s * ax, z: cz, w: ANNEX.w, d: ANNEX.d, h: ANNEX.h, baseY: floorY, mat: mats.plaster,
      doors: [
        { face: s < 0 ? 'minX' : 'maxX', at: cz, ...ANNEX.door },
        ...side.map((d) => ({ face: s < 0 ? 'maxX' : 'minX', at: d.center, width: SIDE_DOOR.width, height: SIDE_DOOR.height })),
      ],
    });
    addBox(g, ANNEX.w + 0.4, 0.4, ANNEX.d + 0.4, mats.roof, cx + s * ax, floorY + ANNEX.h + 0.2, cz, 4).userData.roof = true;
    addDoorway(g, {
      ...ANNEX.door, x: cx + s * (ax + ANNEX.w / 2 + 0.1), y: floorY, z: cz,
      rotY: s * Math.PI / 2, mats, door: 'open', cornice: false, depth: 0.5,
    });
  }

  // Roof, beams, parapet
  const roofBottom = floorY + colH;
  const roof = addBox(g, 76, 0.9, 98, mats.roof, cx, roofBottom + 0.45, -31, 4);
  roof.userData.roof = true;
  const roofTop = roofBottom + 0.9;
  for (const [w, d, x, z] of [
    [76, 0.55, cx, -80], [76, 0.55, cx, 18], [0.55, 98, cx - 38, -31], [0.55, 98, cx + 38, -31],
  ]) {
    const m = addBox(g, w, 0.55, d, mats.cedar, x, roofBottom - 0.15, z, 3);
    m.userData.roof = true;
  }
  const merlons = addCrenellations(g, [
    { x1: cx - 38, z1: -80, x2: cx + 38, z2: -80, y: roofTop },
    { x1: cx - 38, z1: 18, x2: cx + 38, z2: 18, y: roofTop },
    { x1: cx - 38, z1: -80, x2: cx - 38, z2: 18, y: roofTop },
    { x1: cx + 38, z1: -80, x2: cx + 38, z2: 18, y: roofTop },
  ], mats.stoneTrim, { spacing: 2.5, scale: 0.78, inset: true });
  merlons.userData.roof = true;

  return g;
}
