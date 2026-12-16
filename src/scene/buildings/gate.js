import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { createColumnField } from '../elements/column.js';
import { addLamassu } from '../elements/lamassu.js';

const WEST_DOOR_W = 10;
const EAST_DOOR_W = 7;
const WEST_BULL_SCALE = 1.06;
const EAST_BULL_SCALE = 0.8;
/** Half the lamassu plinth width at scale 1 (see elements/lamassu.js). */
const LAMASSU_HALF_W = 1.25;
/** Bull centre sits this far inside the outer wall face: the forepart projects but stays on the podium. */
const JAMB_INSET = 0.9;
/** West-wall benches: length and clearance from the doorway edge, fitting the 9.9 m inner half-width. */
const BENCH_LEN = 3.5;
const BENCH_GAP = 1;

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
    height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: WEST_DOOR_W, height: 10.5 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: x1 - wallT / 2, from: z0, to: z1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: EAST_DOOR_W, height: 9.6 }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: z1 - wallT / 2, from: x0, to: x1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cx, width: 7, height: 9.6 }],
  });
  addBox(g, half * 2, wallH, wallT, mats.plaster, cx, floorY + wallH / 2, z0 + wallT / 2, 4);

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
    x: x0 - 0.08, y: floorY, z: cz, width: WEST_DOOR_W, height: 10.5,
    rotY: -Math.PI / 2, mats, door: 'open',
  });
  addDoorway(g, {
    x: x1 + 0.08, y: floorY, z: cz, width: EAST_DOOR_W, height: 9.6,
    rotY: Math.PI / 2, mats, door: 'open',
  });
  addDoorway(g, {
    x: cx, y: floorY, z: z1 + 0.08, width: 7, height: 9.6,
    rotY: 0, mats, door: 'open',
  });

  // Stone benches inside along the north wall
  addBox(g, 16, 0.52, 0.52, mats.stoneTrim, cx, floorY + 0.26, z0 + wallT + 0.5, 3);
  // West-wall benches flank the main doorway instead of blocking it.
  for (const side of [-1, 1]) {
    const zc = cz + side * (WEST_DOOR_W / 2 + BENCH_GAP + BENCH_LEN / 2);
    addBox(g, 0.52, 0.52, BENCH_LEN, mats.stoneTrim, x0 + wallT + 0.5, floorY + 0.26, zc, 3);
  }

  // Winged bull guardians built into the jambs of the western entrance and
  // eastern exit (Iranica): foreparts project from the facade, bodies line the
  // inner sides of the doorway.
  const westHalf = LAMASSU_HALF_W * WEST_BULL_SCALE;
  const eastHalf = LAMASSU_HALF_W * EAST_BULL_SCALE;
  for (const s of [-1, 1]) {
    addLamassu(g, mats, {
      x: x0 + JAMB_INSET, y: floorY, z: cz + s * (WEST_DOOR_W / 2 - westHalf),
      rotY: -Math.PI / 2, scale: WEST_BULL_SCALE,
    });
    addLamassu(g, mats, {
      x: x1 - JAMB_INSET, y: floorY, z: cz + s * (EAST_DOOR_W / 2 - eastHalf),
      rotY: Math.PI / 2, scale: EAST_BULL_SCALE,
    });
  }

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
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.82, inset: true });
  roofMerlons.userData.roof = true;

  return g;
}
