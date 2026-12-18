import * as THREE from 'three';
import { PLAN } from '../../config/constants.js';
import { TAU } from '../../lib/math.js';
import { mergeStaticGroup } from '../optimize.js';
import { addRug, addCouch, addSeatingSet, addFireStand, addChest } from './pieces.js';
import { addJars } from './rooms.js';
import { TACHARA_HALL, chamberX } from '../buildings/tachara.js';
import { HADISH_HALL, APARTMENTS } from '../buildings/hadish.js';
import { HAREM_UNITS } from '../buildings/harem.js';
import { HALLS as TREASURY_HALLS } from '../buildings/treasury.js';

/**
 * Furniture for the palaces' living rooms and the Treasury's store. Iranica names none of
 * it; Babak asked for furnished rooms by sound imagination (2026-12-18), so every piece
 * and place here is an estimate. Pieces stand in the bays between columns and keep each
 * doorway's path clear.
 */
const QUARTER = Math.PI / 2;
/** A hall runner's width and its clearance from the walls at each end. */
const RUNNER = { w: 2.4, end: 2.2 };
/**
 * A suite: a seating set `back` metres from the room's centre (towards -z, or +z when
 * turned), a rug at `rugAt`, a chest on the room's outer side and a fire-stand on its inner.
 */
const TACHARA_SUITE = { back: -4.2, rotY: 0, rugAt: 0, rugL: 4, rugW: 2.6, chestX: 3.6, standX: 3.6 };
const HADISH_SUITE = { back: 11.2, rotY: Math.PI, rugAt: 7.5, rugL: 3, rugW: 5, chestX: 3, standX: 3 };
/** Harem units: a couch at one end, a chest at the other, a rug between the columns. */
const UNIT = { couchX: 4.2, chestX: 4.3, rugL: 3.2, rugW: 1.6 };
/** Treasury east hall bays, counted in column steps from its centre: chests, jars, and the bay rows in z. */
const STORE = { chestBay: 2, jarBay: 1, bays: [-1.5, -0.5, 0.5, 1.5], chests: 3, chestGap: 0.8, jars: 6, jarRing: 1.2 };

/** Furnish one room centred at (x, z); `side` points to its outer wall. */
function suite(g, mats, x, y, z, side, s) {
  const fz = z + s.back;
  addSeatingSet(g, mats, x, y, fz, s.rotY);
  addRug(g, mats, x, y, z + s.rugAt, s.rugL, s.rugW);
  addChest(g, mats, x + side * s.chestX, y, fz);
  addFireStand(g, mats, x - side * s.standX, y, fz);
}

function tachara(g, mats, floorAt) {
  const cx = PLAN.tachara.x;
  const h = TACHARA_HALL;
  const y = floorAt(cx, h.z);
  addRug(g, mats, cx, y, h.z, 2 * (h.half - RUNNER.end), RUNNER.w, QUARTER);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addFireStand(g, mats, cx + sx * h.colX, y, h.z + sz * h.colZ / 2);
  for (const side of [-1, 1]) suite(g, mats, chamberX(side), y, h.z, side, TACHARA_SUITE);
}

function hadish(g, mats, floorAt) {
  const cx = PLAN.hadish.x;
  const { z, col } = HADISH_HALL;
  const y = floorAt(cx, z);
  addRug(g, mats, cx, y, z, 4 * col, RUNNER.w, QUARTER);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addFireStand(g, mats, cx + sx * col, y, z + sz * col);
      // Couches in the four corner bays, their tables towards the hall's middle
      addSeatingSet(g, mats, cx + sx * 2 * col, y, z + sz * 2 * col, sz > 0 ? Math.PI : 0);
    }
  }
  for (const { x, side } of APARTMENTS.list) suite(g, mats, x, y, APARTMENTS.z, side, HADISH_SUITE);
}

function harem(g, mats, floorAt) {
  const y = floorAt(HAREM_UNITS.xs[0], HAREM_UNITS.zs[0]);
  for (const x of HAREM_UNITS.xs) {
    for (const z of HAREM_UNITS.zs) {
      addRug(g, mats, x, y, z, UNIT.rugL, UNIT.rugW);
      addCouch(g, mats, x + UNIT.couchX, y, z, QUARTER);
      addChest(g, mats, x - UNIT.chestX, y, z, QUARTER);
    }
  }
}

/** Treasury east hall: stacks of chests in the outer bays, rings of jars in the next bays in; the middle aisle stays clear. */
function treasury(g, mats, floorAt) {
  const { x, stepX, stepZ } = TREASURY_HALLS.east;
  const y = floorAt(x, PLAN.treasury.z);
  const spots = [];
  for (const sx of [-1, 1]) {
    for (const bz of STORE.bays) {
      const z = PLAN.treasury.z + bz * stepZ;
      for (let k = 0; k < STORE.chests; k++) {
        addChest(g, mats, x + sx * STORE.chestBay * stepX, y, z + (k - (STORE.chests - 1) / 2) * STORE.chestGap);
      }
      const jx = x + sx * STORE.jarBay * stepX;
      for (let k = 0; k < STORE.jars; k++) {
        const a = (k / STORE.jars) * TAU;
        spots.push([jx + Math.cos(a) * STORE.jarRing, z + Math.sin(a) * STORE.jarRing]);
      }
    }
  }
  addJars(g, spots, () => y);
}

/**
 * Each building's furniture merges into its own meshes, so the walker's nearby-mesh test
 * never has to search one terrace-wide mesh.
 */
export function furnishResidences(parent, mats, floorAt) {
  for (const furnish of [tachara, hadish, harem, treasury]) {
    const g = new THREE.Group();
    furnish(g, mats, floorAt);
    mergeStaticGroup(g);
    parent.add(g);
  }
}
