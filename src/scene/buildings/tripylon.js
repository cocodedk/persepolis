import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand,
  addCrenellations, addFlight, reliefPanel,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';

export function buildTripylon(scene, mats) {
  const g = new THREE.Group();
  g.name = 'tripylon';
  g.userData.monumentId = 'tripylon';
  scene.add(g);
  const cx = PLAN.tripylon.x; // 3
  const cz = PLAN.tripylon.z; // 16
  const baseY = TERRACE.topY;
  const floorY = baseY + 2.6;
  const plazaY = baseY + 0.16;
  const half = 7.73;
  const wallT = 2.0;
  const wallH = 10.2;
  const colH = 11;

  // Podium wraps the hall and north portico only, leaving clear courts to the
  // Hundred Column Hall (east) and the Hadish (south).
  addPlatform(g, { x: cx, z: cz - 3.5, w: 26, d: 28, topY: floorY, baseY, mat: mats.stone, tile: 5 });

  const xw = cx - half;
  const xe = cx + half;
  const zn = cz - half;
  const zs = cz + half;

  // Main hall walls: doorways north, south and east; solid west wall
  addWallWithOpenings(g, {
    axis: 'x', fixed: zn, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cx, width: 3.6, height: 6.4 }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: zs, from: xw - wallT / 2, to: xe + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cx, width: 3.2, height: 6.0 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: xe, from: zn - wallT / 2, to: zs + wallT / 2,
    thickness: wallT, height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: 4.2, height: 6.4 }],
  });
  addBox(g, wallT, wallH, half * 2 + wallT, mats.plaster, xw, floorY + wallH / 2, cz, 4);

  // Four interior columns of the 15.46 m square hall
  const xs = range(cx, 2, 7.2);
  const zsCols = range(cz, 2, 7.2);
  const pts = [];
  for (const z of zsCols) for (const x of xs) pts.push([x, floorY, z]);
  // North portico pair
  pts.push([cx - 3.8, floorY, cz - 13.6], [cx + 3.8, floorY, cz - 13.6]);
  createColumnField(g, {
    points: pts, height: colH, mats, shaftMat: mats.columnStone, capScale: 0.8,
  });

  // Glazed / painted wall friezes
  const gy = floorY + 8.6;
  addGlazeBand(g, cx, gy, zn - wallT / 2 - 0.07, 15.5, 1.6, 0.14, 0, mats, 2.2);
  addGlazeBand(g, cx, gy, zs + wallT / 2 + 0.07, 15.5, 1.6, 0.14, 0, mats, 2.2);
  addGlazeBand(g, xw - wallT / 2 - 0.07, gy, cz, 15.5, 1.6, 0.14, Math.PI / 2, mats, 2.2);
  addGlazeBand(g, xe + wallT / 2 + 0.07, gy, cz, 15.5, 1.6, 0.14, Math.PI / 2, mats, 2.2);

  addDoorway(g, {
    x: cx, y: floorY, z: zn - wallT / 2 - 0.06, width: 3.6, height: 6.4,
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
  // Throne relief above the east doorway
  reliefPanel(g, { x: xe + wallT / 2 + 0.08, y: floorY + 6.9, z: cz - 5 }, { x: xe + wallT / 2 + 0.08, y: floorY + 6.9, z: cz + 5 }, 2.0, mats.relief_throne);

  // North portico parapet with guard relief
  const porticoFront = cz - 16.2;
  addBox(g, 22, 0.95, 0.6, mats.stoneTrim, cx, floorY + 0.475, porticoFront, 4);
  reliefPanel(g, { x: cx - 11, y: floorY, z: porticoFront - 0.34 }, { x: cx + 11, y: floorY, z: porticoFront - 0.34 }, 1.7, mats.relief_guards);
  addCrenellations(g, [
    { x1: cx - 11, z1: porticoFront, x2: cx + 11, z2: porticoFront, y: floorY + 0.95 },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.68 });

  // North double-reversed stairway descending from the podium
  const stairZ = porticoFront - 3.0;
  const rise = floorY - plazaY;
  addFlight(g, { length: 7, width: 6, height: rise, steps: 24, mat: mats.stone, origin: [cx - 13, plazaY, stairZ], rotY: 0 });
  addFlight(g, { length: 7, width: 6, height: rise, steps: 24, mat: mats.stone, origin: [cx + 13, plazaY, stairZ], rotY: Math.PI });
  addBox(g, 12, rise, 6, mats.stone, cx, plazaY + rise / 2, stairZ, 4);
  const sf = stairZ - 3.05;
  reliefPanel(g, { x: cx - 13, y: plazaY, z: sf }, { x: cx - 6, y: floorY, z: sf }, 2.0, mats.relief_guards);
  reliefPanel(g, { x: cx + 13, y: plazaY, z: sf }, { x: cx + 6, y: floorY, z: sf }, 2.0, mats.relief_delegations);
  reliefPanel(g, { x: cx - 6, y: plazaY, z: sf }, { x: cx + 6, y: plazaY, z: sf }, 2.0, mats.relief_palm);
  addBox(g, 12, 0.9, 0.5, mats.stoneTrim, cx, floorY + 0.45, sf, 4);
  addCrenellations(g, [
    { x1: cx - 6, z1: sf, x2: cx + 6, z2: sf, y: floorY + 0.9 },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.68 });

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
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.68, inset: true });
  merlons.userData.roof = true;

  return g;
}
