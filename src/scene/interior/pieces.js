import * as THREE from 'three';
import { addBox, addCyl } from '../elements/architecture.js';
import { markSmoke } from '../smoke.js';

/**
 * Household furniture for the palaces, sized against a figure about 1.8 m tall. Iranica
 * names none of it: the shapes follow Achaemenid couches, tables and fire-stands seen on
 * reliefs and seals, and every size is an estimate. Each builder adds one piece standing
 * at (x, y, z), turned `rotY` about its centre; its long side runs along local x.
 */
const RUG = { h: 0.02, border: 0.18, stripe: 0.06, rise: 0.005 };
/**
 * Kline: a couch on four tapering legs, a mattress `inset` smaller than the frame, and a
 * headrest leaning back by `tilt` radians at one end with a bolster against it.
 */
const COUCH = { l: 2.0, w: 0.9, h: 0.5, leg: 0.08, taper: 0.7, frame: 0.1, mattress: 0.12, inset: 0.06, head: 0.32, tilt: 0.25, headL: 0.35 };
const TABLE = { l: 0.9, w: 0.6, h: 0.5, top: 0.05, leg: 0.05, bowl: 0.14, bowlH: 0.07, bowlFoot: 0.6 };
/** A couch and its table stand this far apart, edge to edge. */
const SET_CLEAR = 0.25;
/** Fire-stand: a broad foot, a slim shaft and a shallow bowl with embers, waist high. */
const FIRE_STAND = { foot: 0.28, footH: 0.12, shaft: 0.05, shaftFoot: 1.3, h: 0.85, bowl: 0.32, bowlH: 0.16, bowlFoot: 0.4, ash: 0.03, ashR: 0.9 };
/** A cedar chest with two gold bands, each standing `proud` of the wood. */
const CHEST = { l: 1.1, w: 0.6, h: 0.6, band: 0.06, proud: 0.01 };

/** Round-part segments: bowls and broad feet, and slim legs and shafts. */
const ROUND_SEG = 16;
const SLIM_SEG = 12;

function piece(group, x, y, z, rotY) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = rotY;
  group.add(p);
  return p;
}

/** A flat rug: an indigo border, a saffron stripe inside it, and the red field. */
export function addRug(group, mats, x, y, z, l, w, rotY = 0) {
  const p = piece(group, x, y, z, rotY);
  const layers = [[0, mats.clothBorder], [2 * RUG.border, mats.clothStripe], [2 * (RUG.border + RUG.stripe), mats.clothField]];
  layers.forEach(([inset, mat], i) => {
    addBox(p, l - inset, RUG.h, w - inset, mat, 0, RUG.h / 2 + i * RUG.rise, 0, 2, { castShadow: false });
  });
}

export function addCouch(group, mats, x, y, z, rotY = 0) {
  const p = piece(group, x, y, z, rotY);
  const c = COUCH;
  const legH = c.h - c.frame;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) addCyl(p, c.leg, c.leg * c.taper, legH, mats.gold, sx * (c.l / 2 - c.leg), legH / 2, sz * (c.w / 2 - c.leg), SLIM_SEG);
  }
  addBox(p, c.l, c.frame, c.w, mats.cedar, 0, legH + c.frame / 2, 0, 1);
  addBox(p, c.l - c.inset, c.mattress, c.w - c.inset, mats.linen, 0, c.h + c.mattress / 2, 0, 1);
  // The headrest rises at the -x end, leaning back, the bolster laid on the mattress before it
  const head = addBox(p, c.frame, c.head, c.w, mats.cedar, -c.l / 2 + c.frame / 2, c.h + c.head / 2, 0, 1);
  head.rotation.z = c.tilt;
  addBox(p, c.headL, c.mattress, c.w - 2 * c.inset, mats.bolster, -c.l / 2 + c.headL / 2 + c.frame, c.h + c.mattress * 1.5, 0, 1);
}

export function addTable(group, mats, x, y, z, rotY = 0) {
  const p = piece(group, x, y, z, rotY);
  const t = TABLE;
  const legH = t.h - t.top;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) addBox(p, t.leg, legH, t.leg, mats.gold, sx * (t.l / 2 - t.leg), legH / 2, sz * (t.w / 2 - t.leg), 1);
  }
  addBox(p, t.l, t.top, t.w, mats.cedar, 0, legH + t.top / 2, 0, 1);
  addCyl(p, t.bowl, t.bowl * t.bowlFoot, t.bowlH, mats.goldBright, 0, t.h + t.bowlH / 2, 0, ROUND_SEG);
}

/** A couch with a table on its open side: turned by `rotY`, the table stands towards local +z. */
export function addSeatingSet(group, mats, x, y, z, rotY) {
  const gap = (COUCH.w + TABLE.w) / 2 + SET_CLEAR;
  addCouch(group, mats, x, y, z, rotY);
  addTable(group, mats, x + Math.sin(rotY) * gap, y, z + Math.cos(rotY) * gap, rotY);
}

export function addFireStand(group, mats, x, y, z) {
  const p = piece(group, x, y, z, 0);
  const f = FIRE_STAND;
  addCyl(p, f.foot / 2, f.foot, f.footH, mats.gold, 0, f.footH / 2, 0, ROUND_SEG);
  addCyl(p, f.shaft, f.shaft * f.shaftFoot, f.h, mats.gold, 0, f.footH + f.h / 2, 0, SLIM_SEG);
  const top = f.footH + f.h;
  addCyl(p, f.bowl, f.bowl * f.bowlFoot, f.bowlH, mats.gold, 0, top + f.bowlH / 2, 0, ROUND_SEG);
  addCyl(p, f.bowl * f.ashR, f.bowl * f.ashR, f.ash, mats.dark, 0, top + f.bowlH - f.ash / 2, 0, ROUND_SEG);
  markSmoke(group, x, y + top + f.bowlH, z);
}

export function addChest(group, mats, x, y, z, rotY = 0) {
  const p = piece(group, x, y, z, rotY);
  const c = CHEST;
  addBox(p, c.l, c.h, c.w, mats.cedar, 0, c.h / 2, 0, 1);
  for (const s of [-1, 1]) addBox(p, c.band, c.h + c.proud, c.w + c.proud, mats.gold, s * c.l / 3, c.h / 2, 0, 1);
}
