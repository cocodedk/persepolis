import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addFlight, reliefPanel, addCrenellations, MERLON_TIERS,
} from '../elements/architecture.js';

// Iranica: "Each is 81.67 m long, divided into three parts of equal length, and
// surmounted by four-stepped crenellations"; one wing shows guards and dignitaries,
// the other the gift-bearing delegations.
const STAIR_LEN = 81.67;
const PART = STAIR_LEN / 3;
const STAIR_W = 9.2;
const STEPS = 30;
/** The stairs start on the paving's kerb, this far above the terrace top. */
const KERB = 0.16;
/** Centre lines: the north stair runs along x at NORTH_Z, the east one along z at EAST_X. */
const NORTH_Z = -116.6;
const EAST_X = -17.5;

/** Stair parapet height; the sloped relief panels are the parapets of the flights. */
const PARAPET_H = 0.95;
const PARAPET_T = 0.55;
/** Relief panels sit just outside the parapet's outer face. */
const FACE_OFFSET = PARAPET_T / 2 + 0.02;
const FACE_GAP = 0.04;
const GUARD_RELIEF_H = 2.5;
const POST = { w: 0.9, h: 2.4 };
const MERLONS = { spacing: 2.6, scale: 0.78 };
/** Half a merlon's level base, as built at MERLONS.scale. */
const MERLON_HALF_BASE = (MERLON_TIERS[0][0] * MERLONS.scale) / 2;

/** Solid parapet block along a sloped flight edge from step-line point a to b. */
function slopedParapet(parent, mat, a, b) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const run = Math.hypot(dx, dz);
  const len = Math.hypot(run, b.y - a.y);
  const m = addBox(parent, len, PARAPET_H, PARAPET_T, mat,
    (a.x + b.x) / 2, (a.y + b.y) / 2 + PARAPET_H / 2, (a.z + b.z) / 2, 4);
  m.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(b.y - a.y, run), 'YXZ');
  return m;
}

/**
 * One double-reversed stair: two flights rising toward a central landing.
 * `at(t, off)` maps distance t along the stair and outward offset to world {x, z};
 * `rot` is the first flight's rotY (the second is turned half round).
 */
function buildStair(parent, mats, { baseY, floorY, at, rot, alongX }) {
  const rise = floorY - baseY;
  const stone = mats.stone;
  const p0 = at(0, 0);
  const p3 = at(STAIR_LEN, 0);
  addFlight(parent, { length: PART, width: STAIR_W, height: rise, steps: STEPS, mat: stone, origin: [p0.x, baseY, p0.z], rotY: rot });
  addFlight(parent, { length: PART, width: STAIR_W, height: rise, steps: STEPS, mat: stone, origin: [p3.x, baseY, p3.z], rotY: rot + Math.PI });
  const mid = at(STAIR_LEN / 2, 0);
  addBox(parent, alongX ? PART : STAIR_W, rise, alongX ? STAIR_W : PART, stone, mid.x, baseY + rise / 2, mid.z, 4);

  const face = STAIR_W / 2 + FACE_GAP;
  const f = (t, y) => ({ ...at(t, face), y });
  const o = (t, y) => ({ ...at(t, face + FACE_OFFSET), y });
  const [t0, t1, t2, t3] = [0, PART, 2 * PART, STAIR_LEN];
  reliefPanel(parent, o(t0, baseY), o(t1, floorY), PARAPET_H, mats.relief_guards);
  reliefPanel(parent, o(t3, baseY), o(t2, floorY), PARAPET_H, mats.relief_delegations);
  slopedParapet(parent, mats.stoneTrim, f(t0, baseY), f(t1, floorY));
  slopedParapet(parent, mats.stoneTrim, f(t3, baseY), f(t2, floorY));
  reliefPanel(parent, f(t1, baseY), f(t2, baseY), GUARD_RELIEF_H, mats.relief_guards);
  const top = f(STAIR_LEN / 2, floorY);
  addBox(parent, alongX ? PART : PARAPET_T, PARAPET_H, alongX ? PARAPET_T : PART, mats.stoneTrim, top.x, floorY + PARAPET_H / 2, top.z, 4);
  const seg = (ta, ya, tb, yb) => {
    const a = f(ta, 0);
    const b = f(tb, 0);
    // A sloped row sinks so each merlon's level base meets the parapet at its downhill edge.
    const sink = (MERLON_HALF_BASE * Math.abs(yb - ya)) / Math.abs(tb - ta);
    return { x1: a.x, z1: a.z, x2: b.x, z2: b.z, y: ya + PARAPET_H - sink, y2: yb + PARAPET_H - sink };
  };
  addCrenellations(parent, [
    seg(t1, floorY, t2, floorY),
    seg(t0, baseY, t1, floorY),
    seg(t2, floorY, t3, baseY),
  ], mats.stoneTrim, MERLONS);
  // Posts framing the stair's ends and the landing
  for (const [t, y] of [[t0, baseY], [t3, baseY], [t1, floorY], [t2, floorY]]) {
    const p = f(t, y);
    addBox(parent, POST.w, POST.h, POST.w, mats.stoneTrim, p.x, y + POST.h / 2, p.z, 4);
  }
}

/** North and east monumental double-reversed stairways of the Apadana. */
export function buildApadanaStairs(parent, mats, floorY) {
  const baseY = TERRACE.topY + KERB;
  const { x: cx, z: cz } = PLAN.apadana;
  const x0 = cx - STAIR_LEN / 2;
  const z0 = cz - STAIR_LEN / 2;
  buildStair(parent, mats, {
    baseY, floorY, rot: 0, alongX: true,
    at: (t, off) => ({ x: x0 + t, z: NORTH_Z - off }),
  });
  buildStair(parent, mats, {
    baseY, floorY, rot: -Math.PI / 2, alongX: false,
    at: (t, off) => ({ x: EAST_X + off, z: z0 + t }),
  });
}
