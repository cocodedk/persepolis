import * as THREE from 'three';
import { markSmoke } from '../smoke.js';
import { addBox } from '../elements/architecture.js';

/**
 * The audience setting of the Treasury reliefs (Iranica): the king "upon the throne
 * under the royal canopy", a footstool at his feet, "a pair of incense burners" before
 * him; above the canopy hovers the winged symbol of Royal Glory, and the canopy is
 * "decorated with rows of passant lions and bulls". All sizes are estimates.
 */
const DAIS = { w: 5.2, d: 4.4, step: 0.22, steps: 2, inset: 0.5 };
const SEAT = { w: 0.95, d: 0.75, h: 0.62, t: 0.12 };
const BACK = { h: 1.15, t: 0.12 };
const LEG = 0.11;
const FOOTSTOOL = { w: 0.7, d: 0.42, h: 0.26, ahead: 0.62 };
/** The canopy stands `back` metres behind the throne's centre, over the king rather than the footstool. */
const CANOPY = { w: 4.4, d: 4.0, h: 4.6, post: 0.16, frieze: 0.55, cloth: 0.08, back: 0.3, faceGap: 0.06 };
/** Royal Glory: disc radius and ring, wing span, height and droop, the tail's size. */
const GLORY = { r: 0.38, ring: 0.07, wing: 1.3, wingH: 0.3, droop: 0.12, rise: 0.75, tailW: 0.35, tailH: 0.45, plate: 0.06 };
/** Round-part segments: the burner's foot, bowl and lid, its slim shaft, and the Glory ring's tube and sweep. */
const ROUND_SEG = 16;
const SHAFT_SEG = 12;
const RING_TUBE_SEG = 10;
const RING_SEG = 24;
/** Incense burner: foot, shaft, bowl and conical lid, stacked. */
export const BURNER = { ahead: 3.2, apart: 1.3, base: 0.32, foot: 0.18, shaft: 0.07, h: 0.8, bowl: 0.3, bowlH: 0.22, lid: 0.45 };

function incenseBurner(parent, mats, x, z) {
  const add = (geo, y) => {
    const m = new THREE.Mesh(geo, mats.gold);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
  };
  const b = BURNER;
  add(new THREE.CylinderGeometry(b.base * 0.6, b.base, b.foot, ROUND_SEG), b.foot / 2);
  add(new THREE.CylinderGeometry(b.shaft, b.shaft * 1.4, b.h, SHAFT_SEG), b.h / 2 + b.foot);
  add(new THREE.CylinderGeometry(b.bowl, b.bowl * 0.45, b.bowlH, ROUND_SEG), b.h + b.foot + b.bowlH / 2);
  add(new THREE.ConeGeometry(b.bowl * 0.95, b.lid, ROUND_SEG), b.h + b.foot + b.bowlH + b.lid / 2);
  markSmoke(parent, x, b.h + b.foot + b.bowlH + b.lid, z);
}

/** Royal Glory: a disc with outspread wings, the bird-tail beneath. */
function glory(parent, mats, y, z) {
  const disc = new THREE.Mesh(new THREE.TorusGeometry(GLORY.r, GLORY.ring, RING_TUBE_SEG, RING_SEG), mats.goldBright);
  disc.position.set(0, y, z);
  parent.add(disc);
  for (const s of [-1, 1]) {
    const wing = addBox(parent, GLORY.wing, GLORY.wingH, GLORY.plate, mats.goldBright, s * (GLORY.r + GLORY.wing / 2), y, z, 1);
    wing.rotation.z = s * GLORY.droop;
  }
  addBox(parent, GLORY.tailW, GLORY.tailH, GLORY.plate, mats.goldBright, 0, y - GLORY.r - GLORY.tailH / 2, z, 1);
}

/**
 * A throne set facing +z in local space, with the dais's foot at y = 0; place and turn
 * the returned group to face the hall's entrance.
 */
export function buildThroneSet(mats, size = 1) {
  const g = new THREE.Group();
  g.name = 'throne';
  const dais = new THREE.Group();
  dais.scale.set(size, 1, size);
  g.add(dais);
  for (let i = 0; i < DAIS.steps; i++) {
    const w = DAIS.w - i * 2 * DAIS.inset;
    const d = DAIS.d - i * 2 * DAIS.inset;
    addBox(dais, w, DAIS.step, d, mats.stoneDark, 0, DAIS.step * (i + 0.5), 0, 4);
  }
  const top = DAIS.step * DAIS.steps;
  const back = -SEAT.d / 2;
  // Throne: four legs ending in lion paws, the seat and a high straight back
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx * (SEAT.w / 2 - LEG);
      const lz = sz * (SEAT.d / 2 - LEG);
      addBox(g, LEG, SEAT.h, LEG, mats.gold, lx, top + SEAT.h / 2, lz, 1);
      addBox(g, LEG * 1.8, 0.1, LEG * 2.2, mats.goldBright, lx, top + 0.05, lz + LEG * 0.4, 1);
    }
  }
  addBox(g, SEAT.w, SEAT.t, SEAT.d, mats.gold, 0, top + SEAT.h, 0, 1);
  addBox(g, SEAT.w * 0.9, 0.08, SEAT.d * 0.85, mats.clothField, 0, top + SEAT.h + SEAT.t / 2 + 0.04, 0, 1);
  addBox(g, SEAT.w, BACK.h, BACK.t, mats.gold, 0, top + SEAT.h + BACK.h / 2, back, 1);
  addBox(g, FOOTSTOOL.w, FOOTSTOOL.h, FOOTSTOOL.d, mats.gold, 0, top + FOOTSTOOL.h / 2, FOOTSTOOL.ahead, 1);

  // Canopy on four posts: a frieze band and a cloth roof
  const cx = CANOPY.w / 2;
  const cz = CANOPY.d / 2;
  const cb = -CANOPY.back;
  const gap = CANOPY.faceGap;
  // The posts stand outside the upper step, so they run down to the floor
  const postH = top + CANOPY.h;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(dais, CANOPY.post, postH, CANOPY.post, mats.goldBright, sx * cx, postH / 2, sz * cz + cb, 1);
    }
  }
  const fy = top + CANOPY.h - CANOPY.frieze / 2;
  addBox(dais, CANOPY.w + 0.2, CANOPY.frieze, 0.08, mats.glaze, 0, fy, cz + cb + gap, 1);
  addBox(dais, CANOPY.w + 0.2, CANOPY.frieze, 0.08, mats.glaze, 0, fy, -cz + cb - gap, 1);
  addBox(dais, 0.08, CANOPY.frieze, CANOPY.d + 0.2, mats.glaze, cx + gap, fy, cb, 1);
  addBox(dais, 0.08, CANOPY.frieze, CANOPY.d + 0.2, mats.glaze, -cx - gap, fy, cb, 1);
  addBox(dais, CANOPY.w + 0.2, CANOPY.cloth, CANOPY.d + 0.2, mats.clothField, 0, top + CANOPY.h + CANOPY.cloth / 2, cb, 1);
  glory(g, mats, top + CANOPY.h + GLORY.rise, (cz + cb) * size);

  // Incense burners stand on the hall floor before the dais
  for (const s of [-1, 1]) incenseBurner(g, mats, s * BURNER.apart, BURNER.ahead * size);
  return g;
}
