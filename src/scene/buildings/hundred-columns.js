import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
  addFlight, reliefPanel,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, gridPoints, range } from '../elements/column.js';
import { addLamassu } from '../elements/lamassu.js';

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
  const xw = cx - 34.25;
  const xe = cx + 34.25;
  const zn = cz - 34.25;
  const zs = cz + 34.25;
  const wallT = 3.0;
  const wallH = 13.3;
  const colH = 14;

  addPlatform(g, { x: cx, z: cz + 2, w: 86, d: 104, topY: floorY, baseY, mat: mats.stone, tile: 6 });
  addBox(g, 64, 0.05, 64, mats.floorRed, cx, floorY + 0.03, cz, 4, { castShadow: false });

  // Hall walls: two monumental north and south doorways, pairs on east and west
  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cx - 10, width: 9, height: 11 },
      { center: cx + 10, width: 9, height: 11 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cx - 10, width: 9, height: 11 },
      { center: cx + 10, width: 9, height: 11 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xw, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cz - 11, width: 5.5, height: 8 },
      { center: cz + 11, width: 5.5, height: 8 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xe, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cz - 11, width: 5.5, height: 8 },
      { center: cz + 11, width: 5.5, height: 8 },
    ],
  });

  // 100 hall columns + 16 portico columns
  const hallPts = gridPoints(range(cx, 10, 6.4), range(cz, 10, 6.4), floorY);
  const porticoPts = gridPoints(range(cx, 8, 8.8), [-69.5, PORTICO_FRONT_Z], floorY);
  createColumnField(g, {
    points: [...hallPts, ...porticoPts],
    height: colH,
    mats,
    shaftMat: mats.columnStone,
  });

  // Grand doorways and gold leaves
  for (const side of [-1, 1]) {
    addDoorway(g, {
      x: cx + side * 10, y: floorY, z: zn - wallT / 2 - 0.08,
      width: 9, height: 11, rotY: Math.PI, mats, door: 'ajar',
    });
    addDoorway(g, {
      x: cx + side * 10, y: floorY, z: zs + wallT / 2 + 0.08,
      width: 9, height: 11, rotY: 0, mats, door: 'gold',
    });
    for (const zs2 of [-1, 1]) {
      addDoorway(g, {
        x: xw - wallT / 2 - 0.08, y: floorY, z: cz + zs2 * 11,
        width: 5.5, height: 8, rotY: -Math.PI / 2, mats, door: 'open', cornice: false, depth: 0.6,
      });
      addDoorway(g, {
        x: xe + wallT / 2 + 0.08, y: floorY, z: cz + zs2 * 11,
        width: 5.5, height: 8, rotY: Math.PI / 2, mats, door: 'open', cornice: false, depth: 0.6,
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
  // Iranica: the portico's flanking pillars carry bull foreparts projecting north.
  // The pillars continue the side walls to just past the front column row.
  const pillarFront = PORTICO_FRONT_Z - PILLAR_LEAD;
  for (const x of [xw, xe]) {
    addBox(g, wallT, wallH, zn - pillarFront, mats.plaster, x, floorY + wallH / 2, (zn + pillarFront) / 2, 4);
    addLamassu(g, mats, { x, y: floorY, z: pillarFront + BULL_SET_IN, rotY: Math.PI, scale: 1.0 });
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

  // South vestibule and side annexes
  addBox(g, 52, 9, 10, mats.plaster, cx, floorY + 4.5, 10.5, 4);
  addGlazeBand(g, cx, floorY + 7.6, 15.58, 44, 1.5, 0.14, 0, mats, 2.4);
  for (const s of [-1, 1]) {
    addHollowBlock(g, {
      x: cx + s * 37, z: -15, w: 6, d: 38, h: 8.5, baseY: floorY, mat: mats.plaster,
      doors: [
        { face: s < 0 ? 'minX' : 'maxX', at: cz, width: 4, height: 6.4 },
        // The hall's southern side door opens into this annex.
        { face: s < 0 ? 'maxX' : 'minX', at: cz + 11, width: 5.5, height: 8 },
      ],
    });
    addBox(g, 6.4, 0.4, 38.4, mats.roof, cx + s * 37, floorY + 8.7, -15, 4).userData.roof = true;
    addDoorway(g, {
      x: cx + s * 40.1, y: floorY, z: cz, width: 4, height: 6.4,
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

  // Small roof over the south vestibule (cutaway-able)
  const vr = addBox(g, 53, 0.5, 11, mats.roof, cx, floorY + 9.25, 10.5, 4);
  vr.userData.roof = true;
  const sideRoofL = addBox(g, 7, 0.5, 39, mats.roof, cx - 37, floorY + 8.75, -15, 4);
  const sideRoofR = addBox(g, 7, 0.5, 39, mats.roof, cx + 37, floorY + 8.75, -15, 4);
  sideRoofL.userData.roof = true;
  sideRoofR.userData.roof = true;

  return g;
}
