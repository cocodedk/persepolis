import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { createColumnField } from '../elements/column.js';
import { addLamassu } from '../elements/lamassu.js';

export function buildGate(scene, mats) {
  const g = new THREE.Group();
  g.name = 'gate-of-all-nations';
  g.userData.monumentId = 'gate';
  scene.add(g);
  const cx = PLAN.gate.x;
  const cz = PLAN.gate.z;
  const baseY = TERRACE.topY;
  const floorY = baseY + 0.5;
  const half = 12.5;
  const x0 = cx - half;
  const x1 = cx + half;
  const z0 = cz - half;
  const z1 = cz + half;
  const wallH = 16.2;
  const wallT = 2.6;

  addPlatform(g, { x: cx, z: cz, w: 29, d: 29, topY: floorY, baseY, mat: mats.stone, tile: 5 });

  // Walls: west entrance, east and south exits, solid north wall
  addWallWithOpenings(g, {
    axis: 'z', fixed: x0 + wallT / 2, from: z0, to: z1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.mudbrick,
    openings: [{ center: cz, width: 10, height: 10.5 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: x1 - wallT / 2, from: z0, to: z1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.mudbrick,
    openings: [{ center: cz, width: 7, height: 9.6 }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: z1 - wallT / 2, from: x0, to: x1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.mudbrick,
    openings: [{ center: cx, width: 7, height: 9.6 }],
  });
  addBox(g, half * 2, wallH, wallT, mats.mudbrick, cx, floorY + wallH / 2, z0 + wallT / 2, 4);

  // Glazed tile facing on the outer facades
  const gy = floorY + 9.2;
  addGlazeBand(g, x0 - 0.07, gy, z0 + 5.4, 9.4, 5.6, 0.14, Math.PI / 2, mats, 2.6);
  addGlazeBand(g, x0 - 0.07, gy, z1 - 5.4, 9.4, 5.6, 0.14, Math.PI / 2, mats, 2.6);
  addGlazeBand(g, cx - 7.1, gy, z1 + 0.07, 8.6, 5.6, 0.14, 0, mats, 2.6);
  addGlazeBand(g, cx + 7.1, gy, z1 + 0.07, 8.6, 5.6, 0.14, 0, mats, 2.6);
  addGlazeBand(g, x1 + 0.07, gy, z0 + 5.8, 10.4, 5.6, 0.14, Math.PI / 2, mats, 2.6);
  addGlazeBand(g, x1 + 0.07, gy, z1 - 5.8, 10.4, 5.6, 0.14, Math.PI / 2, mats, 2.6);
  // upper frieze band
  const uy = floorY + wallH - 1.5;
  addGlazeBand(g, x0 - 0.07, uy, cz, 23.2, 1.7, 0.14, Math.PI / 2, mats, 2.2);
  addGlazeBand(g, cx, uy, z1 + 0.07, 23.2, 1.7, 0.14, 0, mats, 2.2);
  addGlazeBand(g, x1 + 0.07, uy, cz, 23.2, 1.7, 0.14, Math.PI / 2, mats, 2.2);
  addGlazeBand(g, cx, uy, z0 - 0.07, 23.2, 1.7, 0.14, 0, mats, 2.2);
  addGlazeBand(g, cx - 6.8, gy, z0 - 0.07, 8.8, 5.6, 0.14, 0, mats, 2.6);
  addGlazeBand(g, cx + 6.8, gy, z0 - 0.07, 8.8, 5.6, 0.14, 0, mats, 2.6);

  // Four great columns with bull capitals
  const pts = [];
  for (const dz of [-4.3, 4.3]) {
    for (const dx of [-4.3, 4.3]) pts.push([cx + dx, floorY, cz + dz]);
  }
  createColumnField(g, { points: pts, height: 16.5, mats, shaftMat: mats.columnStone });

  // Doorways
  addDoorway(g, {
    x: x0 - 0.08, y: floorY, z: cz, width: 10, height: 10.5,
    rotY: -Math.PI / 2, mats, door: 'open',
  });
  addDoorway(g, {
    x: x1 + 0.08, y: floorY, z: cz, width: 7, height: 9.6,
    rotY: Math.PI / 2, mats, door: 'ajar',
  });
  addDoorway(g, {
    x: cx, y: floorY, z: z1 + 0.08, width: 7, height: 9.6,
    rotY: 0, mats, door: 'open',
  });

  // Stone benches inside along the north wall
  addBox(g, 16, 0.52, 0.52, mats.stoneTrim, cx, floorY + 0.26, z0 + wallT + 0.5, 3);
  addBox(g, 0.52, 0.52, 10, mats.stoneTrim, x0 + wallT + 0.5, floorY + 0.26, cz, 3);

  // Winged bull guardians at the western entrance and eastern exit
  addLamassu(g, mats, { x: x0 - 2.9, y: baseY + 0.18, z: cz - 6.5, rotY: -Math.PI / 2, scale: 1.06 });
  addLamassu(g, mats, { x: x0 - 2.9, y: baseY + 0.18, z: cz + 6.5, rotY: -Math.PI / 2, scale: 1.06 });
  addLamassu(g, mats, { x: x1 + 2.4, y: baseY + 0.18, z: cz - 5.4, rotY: Math.PI / 2, scale: 0.8 });
  addLamassu(g, mats, { x: x1 + 2.4, y: baseY + 0.18, z: cz + 5.4, rotY: Math.PI / 2, scale: 0.8 });

  // Roof, cedar edge beams and parapet (flagged for cutaway)
  const roofTop = floorY + 16.5 + 0.9;
  const roof = addBox(g, 26.5, 0.9, 26.5, mats.roof, cx, floorY + 16.5 + 0.45, cz, 4);
  roof.userData.roof = true;
  const beams = [
    [26, 0.55, 0.55, cx, floorY + 16.25, z0 + wallT],
    [26, 0.55, 0.55, cx, floorY + 16.25, z1 - wallT],
    [0.55, 0.55, 26, x0 + wallT, floorY + 16.25, cz],
    [0.55, 0.55, 26, x1 - wallT, floorY + 16.25, cz],
  ];
  for (const b of beams) {
    const m = addBox(g, b[0], b[1], b[2], mats.cedar, b[3], b[4], b[5], 3);
    m.userData.roof = true;
  }
  const roofMerlons = addCrenellations(g, [
    { x1: x0 - 0.6, z1: z0 - 0.6, x2: x1 + 0.6, z2: z0 - 0.6, y: roofTop },
    { x1: x0 - 0.6, z1: z1 + 0.6, x2: x1 + 0.6, z2: z1 + 0.6, y: roofTop },
    { x1: x0 - 0.6, z1: z0 - 0.6, x2: x0 - 0.6, z2: z1 + 0.6, y: roofTop },
    { x1: x1 + 0.6, z1: z0 - 0.6, x2: x1 + 0.6, z2: z1 + 0.6, y: roofTop },
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.82 });
  roofMerlons.userData.roof = true;

  return g;
}
