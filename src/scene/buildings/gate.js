import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { createColumnField } from '../elements/column.js';
import { addLamassu } from '../elements/lamassu.js';

const WEST_BULL_SCALE = 1.06;
const EAST_BULL_SCALE = 1.0;
/** Half the statue plinth width, and its length behind the statue centre, at scale 1 (see elements/lamassu.js). */
const LAMASSU_HALF_W = 1.25;
const LAMASSU_BACK = 2.75;
/** Bull centre sits this far inside the outer wall face: the forepart projects but stays on the podium. */
const JAMB_INSET = 0.9;
/** Clear walkway between the two plinths of a doorway (estimated); each door adds two full plinth widths. */
const PASSAGE = 4.5;
const WEST_DOOR_W = PASSAGE + 4 * LAMASSU_HALF_W * WEST_BULL_SCALE;
const EAST_DOOR_W = PASSAGE + 4 * LAMASSU_HALF_W * EAST_BULL_SCALE;
const WEST_DOOR_H = 10.5;
const EAST_DOOR_H = 9.6;
/** Pier deepening each jamb into the hall, so the body behind the wall stays engaged. */
const PIER_T = 0.6;
const SOUTH_DOOR_W = 7;
const SOUTH_DOOR_H = 9.6;
/** Iranica: "A stone bench 52 cm high and 52 cm wide ran along the walls"; it breaks this far short of each doorway. */
export const BENCH = 0.52;
export const BENCH_GAP = 1;
/** Iranica: "a stepped platform opposite the southern doorway" for the chief usher (size estimated). */
const USHER = { w: 6, d: 2.4, steps: 3, rise: 0.3 };
/** Glazed panels stop at the doorway frames: door half-width plus this jamb. */
const JAMB_W = 0.86;
const PANEL = { h: 5.6, t: 0.14, tile: 2.6, gap: 0.07 };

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
    openings: [{ center: cz, width: WEST_DOOR_W, height: WEST_DOOR_H }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: x1 - wallT / 2, from: z0, to: z1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cz, width: EAST_DOOR_W, height: EAST_DOOR_H }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: z1 - wallT / 2, from: x0, to: x1, thickness: wallT,
    height: wallH, baseY: floorY, mat: mats.plaster,
    openings: [{ center: cx, width: SOUTH_DOOR_W, height: SOUTH_DOOR_H }],
  });
  addBox(g, half * 2, wallH, wallT, mats.plaster, cx, floorY + wallH / 2, z0 + wallT / 2, 4);

  // Glazed tile facing on the outer facades
  // Glazed panels flank each doorway, from the corner margin to the door frame
  const gy = floorY + 9.2;
  const margin = 0.6;
  const panels = (doorW, place) => {
    const a = doorW / 2 + JAMB_W;
    const w = half - margin - a;
    for (const s of [-1, 1]) place(s * (a + w / 2), w);
  };
  panels(WEST_DOOR_W, (o, w) => addGlazeBand(g, x0 - PANEL.gap, gy, cz + o, w, PANEL.h, PANEL.t, Math.PI / 2, mats, PANEL.tile));
  panels(EAST_DOOR_W, (o, w) => addGlazeBand(g, x1 + PANEL.gap, gy, cz + o, w, PANEL.h, PANEL.t, Math.PI / 2, mats, PANEL.tile));
  panels(SOUTH_DOOR_W, (o, w) => addGlazeBand(g, cx + o, gy, z1 + PANEL.gap, w, PANEL.h, PANEL.t, 0, mats, PANEL.tile));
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
    x: x0 - 0.08, y: floorY, z: cz, width: WEST_DOOR_W, height: WEST_DOOR_H,
    rotY: -Math.PI / 2, mats, door: 'open',
  });
  addDoorway(g, {
    x: x1 + 0.08, y: floorY, z: cz, width: EAST_DOOR_W, height: EAST_DOOR_H,
    rotY: Math.PI / 2, mats, door: 'open',
  });
  addDoorway(g, {
    x: cx, y: floorY, z: z1 + 0.08, width: SOUTH_DOOR_W, height: SOUTH_DOOR_H,
    rotY: 0, mats, door: 'open',
  });

  // Stone benches along all four inner walls, broken at the doorways and the usher's stand
  const inner = half - wallT;
  const bench = (along, at, gapHalf, from) => {
    for (const s of [-1, 1]) {
      const a = gapHalf ? gapHalf + BENCH_GAP : 0;
      const len = inner - from - a;
      const c = s * (a + len / 2);
      if (along === 'x') addBox(g, len, BENCH, BENCH, mats.stoneTrim, cx + c, floorY + BENCH / 2, at, 3);
      else addBox(g, BENCH, BENCH, len, mats.stoneTrim, at, floorY + BENCH / 2, cz + c, 3);
    }
  };
  const edge = inner - BENCH / 2;
  bench('x', cz - edge, USHER.w / 2 - BENCH_GAP, 0);
  bench('x', cz + edge, SOUTH_DOOR_W / 2, 0);
  bench('z', cx - edge, WEST_DOOR_W / 2, BENCH);
  bench('z', cx + edge, EAST_DOOR_W / 2, BENCH);
  // The chief usher's stepped stand against the north wall, facing the south doorway
  for (let k = 0; k < USHER.steps; k++) {
    const d = USHER.d * (1 - k / USHER.steps);
    addBox(g, USHER.w, USHER.rise, d, mats.stoneTrim, cx, floorY + USHER.rise * (k + 0.5), cz - inner + d / 2, 3);
  }

  // Guardians in the doorway jambs (Iranica, docs/06-huma-ox.md): plain bulls at
  // the western entrance, the "enormous" winged human-headed bulls at the eastern
  // exit. Foreparts project from the facade; a pier carries each jamb on past the
  // inner wall face along the body.
  const doors = [
    { face: x0, dir: 1, w: WEST_DOOR_W, h: WEST_DOOR_H, scale: WEST_BULL_SCALE, kind: 'bull' },
    { face: x1, dir: -1, w: EAST_DOOR_W, h: EAST_DOOR_H, scale: EAST_BULL_SCALE, kind: 'lamassu' },
  ];
  for (const d of doors) {
    const pierLen = JAMB_INSET + LAMASSU_BACK * d.scale - wallT;
    for (const s of [-1, 1]) {
      addLamassu(g, mats, {
        x: d.face + d.dir * JAMB_INSET, y: floorY, z: cz + s * (d.w / 2 - LAMASSU_HALF_W * d.scale),
        rotY: -d.dir * Math.PI / 2, scale: d.scale, kind: d.kind,
      });
      addBox(g, pierLen, d.h, PIER_T, mats.plaster,
        d.face + d.dir * (wallT + pierLen / 2), floorY + d.h / 2, cz + s * (d.w / 2 + PIER_T / 2), 4);
    }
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
