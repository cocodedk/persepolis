import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addCrenellations,
  addFlight, reliefPanel,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';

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
  const hallCz = 20;
  const half = 7.75;
  const wallT = 1.6;
  const wallH = 8.8;
  const colH = 8.8;

  addPlatform(g, { x: cx, z: cz, w: 42, d: 32, topY: floorY, baseY, mat: mats.stone, tile: 5 });
  addBox(g, 13, 0.05, 13, mats.floorRed, cx, floorY + 0.03, hallCz, 4, { castShadow: false });

  const xw = cx - half;
  const xe = cx + half;
  const zn = hallCz - half;
  const zs = hallCz + half;

  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [
      { center: cx - 3.5, width: 2.6, height: 5.4 },
      { center: cx + 3.5, width: 2.6, height: 5.4 },
    ],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: cx, width: 3.2, height: 6.2 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xw, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: hallCz, width: 2.4, height: 5.6 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xe, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: hallCz, width: 2.4, height: 5.6 }],
  });

  // Main hall: 12 painted wooden columns (3 rows of 4)
  const mainPts = [];
  for (const z of range(hallCz, 3, 4.5)) {
    for (const x of range(cx, 4, 3.6)) mainPts.push([x, floorY, z]);
  }
  // South portico: 4 columns
  const porticoPts = [-77.4, -72.6, -67.4, -62.6].map((x) => [x, floorY, 31]);
  createColumnField(g, {
    points: [...mainPts, ...porticoPts],
    height: colH,
    mats,
    shaftMat: mats.columnWoodRed,
    capScale: 0.72,
  });

  // Doorways
  for (const dx of [-3.5, 3.5]) {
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
    x: xw - wallT / 2 - 0.05, y: floorY, z: hallCz, width: 2.4, height: 5.6,
    rotY: -Math.PI / 2, mats, door: 'gold', depth: 0.5, cornice: false,
  });
  addDoorway(g, {
    x: xe + wallT / 2 + 0.05, y: floorY, z: hallCz, width: 2.4, height: 5.6,
    rotY: Math.PI / 2, mats, door: 'gold', depth: 0.5, cornice: false,
  });
  // Relief of Darius above the southern doorway
  reliefPanel(g, { x: -76, y: floorY + 6.55, z: zs + wallT / 2 + 0.09 }, { x: -64, y: floorY + 6.55, z: zs + wallT / 2 + 0.09 }, 1.65, mats.relief_throne);
  // Reliefs on the outer side walls
  reliefPanel(g, { x: xw - wallT / 2 - 0.08, y: floorY + 1.6, z: hallCz + 5 }, { x: xw - wallT / 2 - 0.08, y: floorY + 1.6, z: hallCz - 5 }, 3.0, mats.relief_guards);
  reliefPanel(g, { x: xe + wallT / 2 + 0.08, y: floorY + 1.6, z: hallCz + 5 }, { x: xe + wallT / 2 + 0.08, y: floorY + 1.6, z: hallCz - 5 }, 3.0, mats.relief_guards);

  // Two northern columned rooms (open pavilions)
  const roomCenters = [[-83, 7.6], [-57, 7.6]];
  for (const [rx, rz] of roomCenters) {
    const pts = [];
    for (const z of [rz - 2.6, rz + 2.6]) {
      for (const x of [rx - 4.3, rx + 4.3]) pts.push([x, floorY, z]);
    }
    createColumnField(g, {
      points: pts, height: 6.6, mats, shaftMat: mats.columnWoodOchre, capScale: 0.55,
    });
    addBox(g, 12.4, 0.65, 7.8, mats.roof, rx, floorY + 6.6 + 0.325, rz, 4).userData.roof = true;
    addBox(g, 12.4, 2.8, 0.5, mats.stone, rx, floorY + 1.4, rz - 3.65, 4);
  }

  // Side chambers with low roofs and window niches
  for (const side of [-1, 1]) {
    const ax = cx + side * 14.9;
    const h = 6.8;
    addBox(g, 10, h, 13, mats.plaster, ax, floorY + h / 2, 20, 4);
    addBox(g, 10.5, 0.55, 13.5, mats.roof, ax, floorY + h + 0.275, 20, 4).userData.roof = true;
    for (const z of [16, 20, 24]) {
      addBox(g, 0.12, 2.1, 1.0, mats.dark, ax + side * 5.01, floorY + 4.1, z, 2, { castShadow: false });
      addBox(g, 0.16, 0.25, 1.3, mats.gold, ax + side * 5.03, floorY + 5.25, z, 2, { castShadow: false });
    }
    addDoorway(g, {
      x: ax + side * 5.06, y: floorY, z: 27, width: 2.4, height: 4.8,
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
