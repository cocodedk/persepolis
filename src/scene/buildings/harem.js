import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addFlight, addPlatform, addWallWithOpenings, addDoorway, addGlazeBand, addCrenellations,
} from '../elements/architecture.js';
import { addHollowBlock } from '../elements/hollow.js';
import { createColumnField, range } from '../elements/column.js';

/** Iranica: square (not bell-shaped) column bases. */
const SQUARE = 'square';

// Iranica: the main hall (twelve columns) is entered from the south and opens north
// onto a portico flanked by the two largest monoliths of Persepolis (8.20 x 1.20 m),
// with four stone windows in its north wall; the apartments are identical units either
// side of a long corridor, each a four-columned hall. Sizes not given are estimates.
const HALL = { x: 2, z: 158, half: 9, wallT: 1.8, wallH: 7.8 };
const PORTICO_ROWS = [145.5, 141.5];
const MONOLITH = { w: 1.2, l: 8.2 };
const NORTH_WINDOWS = [-7.2, -4.5, 4.5, 7.2];
const WINDOW = { width: 1.2, height: 3, sill: 2 };
const DOOR = { width: 6, height: 6 };
const WING = { x: -6, z: 180, w: 56, d: 16, h: 6, units: [-22, -11, 0, 11, 22] };
const CORRIDOR = { w: 3, wallT: 0.6, door: { width: 1.6, height: 3.4 } };
const UNIT_COLS = { dx: 2.5, dz: 1.2, h: 5.4 };
const BAND_INSET = 0.9; // the apartments' bands stand this far in from the wing's outer walls
const HAREM_DRAWN_X = -8;
const DRAWN_SHIFT = PLAN.harem.x - HAREM_DRAWN_X; // the group carries the drawing to PLAN.harem.x
const bandCentre = (s) => WING.z + s * (CORRIDOR.w / 2 + WING.d / 2 - BAND_INSET) / 2;
/** Each apartment's centre: x in world space, z of the band either side of the corridor. */
export const HAREM_UNITS = { xs: WING.units.map((dx) => DRAWN_SHIFT + WING.x + dx), zs: [-1, 1].map(bandCentre) };

/** Enclosure gates (metres); `out` sets the door frame forward of the wall centre. */
const GATE = { width: 4.2, height: 3.4, out: 0.88 };
/** Entrance steps (metres). */
const ENTRY_RUN = 2.4;
const ENTRY_W = 6;
const ENTRY_STEPS = 4;

export function buildHarem(scene, mats) {
  const g = new THREE.Group();
  g.name = 'harem';
  g.userData.monumentId = 'harem';
  scene.add(g);
  // Drawn around HAREM_DRAWN_X; the group carries it to PLAN.harem.x.
  g.position.x = DRAWN_SHIFT;
  const cx = HAREM_DRAWN_X;
  const cz = PLAN.harem.z; // 164
  const baseY = TERRACE.topY;
  const floorY = baseY + 0.8;
  const colH = 7.6;

  const platD = 58;
  addPlatform(g, { x: cx, z: cz, w: 68, d: platD, topY: floorY, baseY, mat: mats.stone, tile: 5 });

  // Enclosing wall: a small gate at the south-west, and one facing the site on the hall's axis
  const wh = 4.0;
  for (const { z, side, x } of [{ z: 190.7, side: 1, x: -32 }, { z: 137.4, side: -1, x: HALL.x }]) {
    addWallWithOpenings(g, {
      axis: 'x', fixed: z, from: -40.8, to: 24.8, thickness: 1.6, height: wh,
      baseY: floorY, mat: mats.plaster, openings: [{ center: x, ...GATE }],
    });
    addDoorway(g, {
      x, y: floorY, z: z + side * GATE.out, ...GATE, rotY: side > 0 ? 0 : Math.PI,
      mats, door: 'open', depth: 0.6, cornice: false,
    });
    addFlight(g, {
      length: ENTRY_RUN, width: ENTRY_W, height: floorY - baseY, steps: ENTRY_STEPS, mat: mats.stone,
      origin: [x, baseY, cz + side * (platD / 2 + ENTRY_RUN)], rotY: side * Math.PI / 2,
    });
  }
  addBox(g, 1.6, wh, 53.4, mats.plaster, -40.4, floorY + wh / 2, cz, 4);
  addBox(g, 1.6, wh, 53.4, mats.plaster, 24.4, floorY + wh / 2, cz, 4);
  addCrenellations(g, [
    { x1: -41, z1: 137, x2: 25, z2: 137, y: floorY + wh },
    { x1: 25, z1: 137, x2: 25, z2: 191.5, y: floorY + wh },
    { x1: -41, z1: 137, x2: -41, z2: 191.5, y: floorY + wh },
    { x1: -41, z1: 191.5, x2: 25, z2: 191.5, y: floorY + wh },
  ], mats.stoneTrim, { spacing: 2.8, scale: 0.66 });

  // Main hall: 3 x 4 columns, entered from the south; north portico 2 x 4 columns
  const { x: hx, z: hz, half: hw, half: hd } = HALL;
  const wall = { thickness: HALL.wallT, height: HALL.wallH, baseY: floorY, mat: mats.plaster };
  addWallWithOpenings(g, {
    ...wall, axis: 'x', fixed: hz - hd, from: hx - hw - 0.9, to: hx + hw + 0.9,
    openings: [{ center: hx, ...DOOR }, ...NORTH_WINDOWS.map((o) => ({ center: hx + o, ...WINDOW }))],
  });
  addWallWithOpenings(g, {
    ...wall, axis: 'x', fixed: hz + hd, from: hx - hw - 0.9, to: hx + hw + 0.9,
    openings: [{ center: hx, ...DOOR }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: hx - hw, from: hz - hd - 0.9, to: hz + hd + 0.9, thickness: 1.8,
    height: 7.8, baseY: floorY, mat: mats.plaster,
    openings: [{ center: hz, width: 3, height: 5.2 }],
  });
  addWallWithOpenings(g, {
    axis: 'z', fixed: hx + hw, from: hz - hd - 0.9, to: hz + hd + 0.9, thickness: 1.8,
    height: 7.8, baseY: floorY, mat: mats.plaster,
    openings: [{ center: hz, width: 3, height: 5.2 }],
  });
  const pts = [];
  for (const z of range(hz, 3, 5)) {
    for (const x of range(hx, 4, 4)) pts.push([x, floorY, z]);
  }
  for (const z of PORTICO_ROWS) {
    for (const x of range(hx, 4, 4)) pts.push([x, floorY, z]);
  }
  createColumnField(g, {
    points: pts, height: colH, mats, shaftMat: mats.columnWoodOchre, capScale: 0.58, base: SQUARE,
  });
  addBox(g, 19.6, 0.65, 29, mats.roof, hx, floorY + colH + 0.325, 154, 4).userData.roof = true;
  addCrenellations(g, [
    { x1: hx - 9.8, z1: 139.5, x2: hx + 9.8, z2: 139.5, y: floorY + colH + 0.65 },
    { x1: hx - 9.8, z1: 168.5, x2: hx + 9.8, z2: 168.5, y: floorY + colH + 0.65 },
    { x1: hx - 9.8, z1: 139.5, x2: hx - 9.8, z2: 168.5, y: floorY + colH + 0.65 },
    { x1: hx + 9.8, z1: 139.5, x2: hx + 9.8, z2: 168.5, y: floorY + colH + 0.65 },
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.64, inset: true }).userData.roof = true;
  addDoorway(g, { x: hx, y: floorY, z: hz + hd + 1.0, ...DOOR, rotY: 0, mats, door: 'ajar', depth: 0.6 });
  addDoorway(g, { x: hx, y: floorY, z: hz - hd - 1.0, ...DOOR, rotY: Math.PI, mats, door: 'open', depth: 0.6 });
  // The portico's two great monolith pillars continue the hall's side walls
  for (const s of [-1, 1]) {
    addBox(g, MONOLITH.w, colH, MONOLITH.l, mats.stone, hx + s * hw, floorY + colH / 2, hz - hd - HALL.wallT / 2 - MONOLITH.l / 2, 4);
  }
  addDoorway(g, {
    x: hx - hw - 1.0, y: floorY, z: hz, width: 3, height: 5.2, rotY: -Math.PI / 2,
    mats, door: 'open', depth: 0.5, cornice: false,
  });
  addGlazeBand(g, hx, floorY + 6.7, hz + hd + 0.98, 17, 1.2, 0.14, 0, mats, 2.2);

  // South residential wing: apartments either side of a long corridor
  const swx = WING.x;
  const swz = WING.z;
  addHollowBlock(g, {
    x: swx, z: swz, w: WING.w, d: WING.d, h: WING.h, baseY: floorY, mat: mats.plaster,
    doors: [
      ...WING.units.map((dx) => ({ face: 'minZ', at: swx + dx, width: 3, height: 4.6 })),
      { face: 'minX', at: swz, width: CORRIDOR.w - 0.6, height: CORRIDOR.door.height },
    ],
  });
  addBox(g, WING.w + 0.6, 0.55, WING.d + 0.5, mats.roof, swx, floorY + WING.h + 0.28, swz, 4).userData.roof = true;
  buildApartments(g, mats, floorY);
  addGlazeBand(g, swx, floorY + 4.9, 171.93, 48, 1.0, 0.14, Math.PI, mats, 2);
  for (const dx of [-22, -11, 0, 11, 22]) {
    addDoorway(g, {
      x: swx + dx, y: floorY, z: 171.9, width: 3, height: 4.6, rotY: Math.PI,
      mats, door: 'open', depth: 0.5, cornice: false,
    });
  }
  // East service link joining the two wings at the south-east angle
  addHollowBlock(g, {
    x: 20.4, z: 161, w: 8, d: 24, h: 5.4, baseY: floorY, mat: mats.plaster,
    doors: [{ face: 'minZ', at: 20.4, width: 3, height: 4.4 }],
  });
  addBox(g, 8.5, 0.5, 24.5, mats.roof, 20.4, floorY + 5.65, 161, 4).userData.roof = true;
  addDoorway(g, {
    x: 20.4, y: floorY, z: 148.8, width: 3, height: 4.4, rotY: Math.PI,
    mats, door: 'open', depth: 0.5, cornice: false,
  });
  // Veranda columns along the south wing courtyard face
  createColumnField(g, {
    points: [-24, -12, 0, 12].map((x) => [x, floorY, 169.6]),
    height: 5.6,
    mats,
    shaftMat: mats.columnWoodTeal,
    base: SQUARE,
    capScale: 0.45,
  });

  return g;
}

/** Corridor walls with a door into each unit, partitions between units, four columns each. */
function buildApartments(g, mats, floorY) {
  const inner = WING.w / 2 - 0.9;
  const bandIn = WING.d / 2 - BAND_INSET;
  const cw = CORRIDOR.w / 2;
  const doors = WING.units.map((dx) => ({ center: WING.x + dx, ...CORRIDOR.door }));
  const cols = [];
  for (const s of [-1, 1]) {
    addWallWithOpenings(g, {
      axis: 'x', fixed: WING.z + s * cw, from: WING.x - inner, to: WING.x + inner,
      thickness: CORRIDOR.wallT, height: WING.h, baseY: floorY, mat: mats.plaster, openings: doors,
    });
    const bandZ = bandCentre(s);
    const bandD = bandIn - cw - CORRIDOR.wallT / 2;
    for (let k = 0; k < WING.units.length - 1; k++) {
      const px = WING.x + (WING.units[k] + WING.units[k + 1]) / 2;
      addBox(g, CORRIDOR.wallT, WING.h, bandD, mats.plaster, px, floorY + WING.h / 2, bandZ, 4);
    }
    for (const dx of WING.units) {
      for (const ox of [-UNIT_COLS.dx, UNIT_COLS.dx]) {
        for (const oz of [-UNIT_COLS.dz, UNIT_COLS.dz]) cols.push([WING.x + dx + ox, floorY, bandZ + oz]);
      }
    }
  }
  createColumnField(g, {
    points: cols, height: UNIT_COLS.h, mats, shaftMat: mats.columnWoodTeal, capScale: 0.4, base: SQUARE,
  });
}
