import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, gridPoints, range } from '../elements/column.js';
import { buildApadanaStairs } from './apadana-stairs.js';

export function buildApadana(scene, mats) {
  const g = new THREE.Group();
  g.name = 'apadana';
  g.userData.monumentId = 'apadana';
  scene.add(g);
  const cx = PLAN.apadana.x;
  const cz = PLAN.apadana.z;
  const baseY = TERRACE.topY;
  const floorY = baseY + 3;
  const wallH = 18.8;
  const wallT = 4.0;

  addPlatform(g, { x: cx, z: cz, w: 96, d: 96, topY: floorY, baseY, mat: mats.stone, tile: 6 });

  // Hall walls (main hall 60 x 60 centred on cz)
  const xw = cx - 30;
  const xe = cx + 30;
  const zn = cz - 30;
  const zs = cz + 30;
  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cx - 10, width: 10, height: 15 },
      { center: cx + 10, width: 10, height: 15 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [
      { center: cx - 10, width: 5, height: 8 },
      { center: cx + 10, width: 5, height: 8 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xw, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: 10, height: 14 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xe, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: 10, height: 14 }],
  });

  // 72 columns: 36 in the hall, 12 in each of three porticoes
  const main = gridPoints(range(cx, 6, 10), range(cz, 6, 10), floorY);
  const northPor = gridPoints(range(cx, 6, 10), [-101, -107], floorY);
  const westPor = gridPoints([-109, -104], range(cz, 6, 10), floorY);
  const eastPor = gridPoints([-36, -31], range(cz, 6, 10), floorY);
  createColumnField(g, {
    points: [...main, ...northPor, ...westPor, ...eastPor],
    height: 19.5,
    mats,
    shaftMat: mats.columnStone,
  });

  // Monumental doorways: gold-clad leaves at the north and side entrances
  for (const side of [-1, 1]) {
    addDoorway(g, {
      x: cx + side * 10, y: floorY, z: zn - wallT / 2 - 0.08,
      width: 10, height: 15, rotY: Math.PI, mats, door: 'ajar',
    });
    addDoorway(g, {
      x: cx + side * 10, y: floorY, z: zs + wallT / 2 + 0.08,
      width: 5, height: 8, rotY: 0, mats, door: 'gold',
    });
  }
  addDoorway(g, {
    x: xw - wallT / 2 - 0.08, y: floorY, z: cz, width: 10, height: 14,
    rotY: -Math.PI / 2, mats, door: 'gold',
  });
  addDoorway(g, {
    x: xe + wallT / 2 + 0.08, y: floorY, z: cz, width: 10, height: 14,
    rotY: Math.PI / 2, mats, door: 'gold',
  });

  // Glazed friezes on the outer wall faces and four corner towers
  const gy = floorY + 17.2;
  addGlazeBand(g, cx, gy, zn - wallT / 2 - 0.08, 56, 1.7, 0.14, 0, mats, 2.4);
  addGlazeBand(g, cx, gy, zs + wallT / 2 + 0.08, 56, 1.7, 0.14, 0, mats, 2.4);
  addGlazeBand(g, xw - wallT / 2 - 0.08, gy, cz, 56, 1.7, 0.14, Math.PI / 2, mats, 2.4);
  addGlazeBand(g, xe + wallT / 2 + 0.08, gy, cz, 56, 1.7, 0.14, Math.PI / 2, mats, 2.4);

  const towerPos = [[-111, -105], [-29, -105], [-111, -23], [-29, -23]];
  const towerH = 23;
  const towerMerlons = [];
  for (const [tx, tz] of towerPos) {
    addBox(g, 10, towerH, 10, mats.plaster, tx, floorY + towerH / 2, tz, 4);
    addBox(g, 10.25, 1.8, 10.25, mats.glaze, tx, floorY + 16.5, tz, 2.6, { castShadow: false });
    addBox(g, 10.25, 1.3, 10.25, mats.glaze, tx, floorY + 19.2, tz, 2.4, { castShadow: false });
    addBox(g, 10.6, 0.5, 10.6, mats.stoneTrim, tx, floorY + towerH + 0.25, tz, 4);
    const ty = floorY + towerH + 0.5;
    towerMerlons.push(
      { x1: tx - 5, z1: tz - 5, x2: tx + 5, z2: tz - 5, y: ty },
      { x1: tx - 5, z1: tz + 5, x2: tx + 5, z2: tz + 5, y: ty },
      { x1: tx - 5, z1: tz - 5, x2: tx - 5, z2: tz + 5, y: ty },
      { x1: tx + 5, z1: tz - 5, x2: tx + 5, z2: tz + 5, y: ty }
    );
  }
  addCrenellations(g, towerMerlons, mats.stoneTrim, { spacing: 2.6, scale: 0.72 });

  // South service range
  addHollowBlock(g, {
    x: cx, z: -25, w: 56, d: 10, h: 11, baseY: floorY, mat: mats.plaster,
    doors: [-16, 0, 16].map((dx) => ({ face: 'maxZ', at: cx + dx, width: 3.4, height: 5.8 })),
  });
  addGlazeBand(g, cx, floorY + 8.4, -19.92, 48, 1.8, 0.14, 0, mats, 2.4);
  for (const dx of [-16, 0, 16]) {
    addDoorway(g, {
      x: cx + dx, y: floorY, z: -19.94, width: 3.4, height: 5.8,
      rotY: 0, mats, door: 'open', cornice: false, depth: 0.5,
    });
  }
  const southRoof = addBox(g, 57, 0.5, 11, mats.roof, cx, floorY + 11.25, -25, 4);
  southRoof.userData.roof = true;

  // Great roof (cutaway-able) with cedar edge beams and parapet
  const roofBottom = floorY + 19.5;
  const roof = addBox(g, 88, 0.9, 84, mats.roof, cx, roofBottom + 0.45, -68, 4);
  roof.userData.roof = true;
  const roofTop = roofBottom + 0.9;
  const beamSpecs = [
    [88, 0.55, 0.55, cx, roofBottom - 0.15, -110],
    [88, 0.55, 0.55, cx, roofBottom - 0.15, -26],
    [0.55, 0.55, 84, -114, roofBottom - 0.15, -68],
    [0.55, 0.55, 84, -26, roofBottom - 0.15, -68],
  ];
  for (const b of beamSpecs) {
    const m = addBox(g, b[0], b[1], b[2], mats.cedar, b[3], b[4], b[5], 3);
    m.userData.roof = true;
  }
  const roofMerlons = addCrenellations(g, [
    { x1: -114, z1: -110, x2: -26, z2: -110, y: roofTop },
    { x1: -114, z1: -26, x2: -26, z2: -26, y: roofTop },
    { x1: -114, z1: -110, x2: -114, z2: -26, y: roofTop },
    { x1: -26, z1: -110, x2: -26, z2: -26, y: roofTop },
  ], mats.stoneTrim, { spacing: 2.6, scale: 0.78, inset: true });
  roofMerlons.userData.roof = true;

  buildApadanaStairs(g, mats, floorY);
  return g;
}
