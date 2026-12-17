import * as THREE from 'three';
import { TERRACE } from '../config/constants.js';
import { addBox, addCrenellations } from './elements/architecture.js';
import { hillHeight } from './terrain.js';
import { mergeStaticGroup } from './optimize.js';

/**
 * Iranica: "A strong line of fortification, mainly of mud-brick, guarded the other
 * sides [south and east] and extended along the top of the Royal Hill. It consisted of
 * a curtain wall some 7 m in height and provided at intervals with towers standing 5 m
 * high and a passageway running through the entire line and connecting all towers
 * thereby allowing archers to defend the wall through arrow-slots resembling a spearhead."
 * Estimates: wall thickness (room for the passage), tower size and spacing, and where
 * the line runs on the hill.
 */
/**
 * The wall is 3 m thick and its towers no deeper, so the street between the buildings
 * and the eastern wall keeps Iranica's 7.5-10 m beside the Treasury (its wall at x 138).
 */
const FORT = { wallH: 7, towerRise: 5, wallT: 3, towerW: 8, towerStep: 45 };
export const FORT_WALL_T = FORT.wallT;
export const FORT_WALL_H = FORT.wallH;
/** The hill line leaves the terrace's corners this far north and south (its inner face on the corner), and turns south along HILL_X. */
export const HILL_OFFSET = FORT.wallT / 2;
export const HILL_X = 300;
/** Hill walls step with the ground in runs this long, footed this deep. */
const HILL_STEP = 6;
const FOOTING = 3;
/** Spearhead arrow-slots: width, shaft height, point; the passage's slots sit at SLOT_Y. */
const SLOT = { w: 0.28, h: 1.5, tip: 0.45, gap: 9, y: 3.2, towerDrop: 3, towerSpread: 1.6 };
/** Merlons stand this far in from a face; slots sit this far proud of it; hill runs overlap this much. */
const MERLON_INSET = 0.4;
const FACE_STANDOFF = 0.03;
const HILL_OVERLAP = 0.2;
const MERLONS = { spacing: 2.5, scale: 0.86 };

function slotGeometry() {
  const { w, h, tip } = SLOT;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(0, h + tip);
  s.lineTo(-w / 2, h);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

/** Every straight run of the line: from (x1,z1) to (x2,z2), outward normal (nx,nz), and on the terrace or on the hill. */
function runs() {
  const { halfWidth: hw, halfDepth: hd } = TERRACE;
  const t = FORT.wallT / 2;
  const n = hd + HILL_OFFSET;
  return [
    { x1: -hw, z1: hd - t, x2: hw, z2: hd - t, nx: 0, nz: 1, terrace: true },
    { x1: hw - t, z1: -hd, x2: hw - t, z2: hd, nx: 1, nz: 0, terrace: true },
    { x1: hw, z1: -n, x2: HILL_X, z2: -n, nx: 0, nz: -1 },
    { x1: HILL_X, z1: -n, x2: HILL_X, z2: n, nx: 1, nz: 0 },
    { x1: hw, z1: n, x2: HILL_X, z2: n, nx: 0, nz: 1 },
  ];
}

/** The south and east curtain walls on the terrace and the line along the Royal Hill. */
export function buildFortification(parent, mats) {
  const fort = new THREE.Group();
  fort.name = 'fortification';
  parent.add(fort);
  const towerH = FORT.wallH + FORT.towerRise;
  const merlons = [];
  const slots = [];
  const placed = [];
  // Footings go down to the real ground; the wall's crest never drops below the terrace,
  // so where the hill line crosses the moat and the valley edge it stands as a dam
  const ground = (r, x, z) => (r.terrace ? TERRACE.topY : hillHeight(x, z));
  const crest = (r, x, z) => Math.max(ground(r, x, z), TERRACE.topY);
  for (const r of runs()) {
    const len = Math.hypot(r.x2 - r.x1, r.z2 - r.z1);
    const ux = (r.x2 - r.x1) / len;
    const uz = (r.z2 - r.z1) / len;
    const alongX = Math.abs(ux) > 0.5;
    const step = r.terrace ? len : HILL_STEP;
    const count = Math.ceil(len / step);
    // Curtain wall, stepping with the ground on the hill
    for (let i = 0; i < count; i++) {
      const a = i * (len / count);
      const b = (i + 1) * (len / count);
      const mx = r.x1 + ux * (a + b) / 2;
      const mz = r.z1 + uz * (a + b) / 2;
      const y0 = Math.min(ground(r, r.x1 + ux * a, r.z1 + uz * a), ground(r, r.x1 + ux * b, r.z1 + uz * b));
      const top = crest(r, mx, mz) + FORT.wallH;
      const foot = r.terrace ? 0 : FOOTING;
      const h = top - y0 + foot;
      const l = b - a + (r.terrace ? 0 : HILL_OVERLAP);
      addBox(fort, alongX ? l : FORT.wallT, h, alongX ? FORT.wallT : l, mats.mudbrick, mx, y0 - foot + h / 2, mz, 5);
      merlons.push({
        x1: r.x1 + ux * a + r.nx * (FORT.wallT / 2 - MERLON_INSET), z1: r.z1 + uz * a + r.nz * (FORT.wallT / 2 - MERLON_INSET),
        x2: r.x1 + ux * b + r.nx * (FORT.wallT / 2 - MERLON_INSET), z2: r.z1 + uz * b + r.nz * (FORT.wallT / 2 - MERLON_INSET), y: top,
      });
    }
    // Arrow-slots of the passage along the outer face
    for (let d = SLOT.gap / 2; d < len; d += SLOT.gap) {
      const x = r.x1 + ux * d + r.nx * (FORT.wallT / 2 + FACE_STANDOFF);
      const z = r.z1 + uz * d + r.nz * (FORT.wallT / 2 + FACE_STANDOFF);
      // Height from the wall segment the slot sits on, as the curtain wall above takes it
      const mid = (Math.min(Math.floor(d / (len / count)), count - 1) + 0.5) * (len / count);
      slots.push({ x, y: crest(r, r.x1 + ux * mid, r.z1 + uz * mid) + SLOT.y, z, nx: r.nx, nz: r.nz });
    }
    // Towers, their outer faces in line with the wall's
    const towers = Math.max(1, Math.round(len / FORT.towerStep));
    for (let k = 0; k <= towers; k++) {
      const d = FORT.towerW / 2 + (k / towers) * (len - FORT.towerW);
      const tx = r.x1 + ux * d;
      const tz = r.z1 + uz * d;
      const sx = alongX ? FORT.towerW : FORT.wallT;
      const sz = alongX ? FORT.wallT : FORT.towerW;
      // Where two runs meet, one corner tower serves both
      if (placed.some(([px, pz]) => Math.hypot(px - tx, pz - tz) < FORT.towerW)) continue;
      placed.push([tx, tz]);
      const foot = r.terrace ? 0 : FOOTING;
      const by = ground(r, tx, tz) - foot;
      const ty = crest(r, tx, tz) + towerH;
      addBox(fort, sx, ty - by, sz, mats.mudbrick, tx, (by + ty) / 2, tz, 4);
      const hx = sx / 2 - MERLON_INSET;
      const hz = sz / 2 - MERLON_INSET;
      merlons.push(
        { x1: tx - hx, z1: tz - hz, x2: tx + hx, z2: tz - hz, y: ty },
        { x1: tx - hx, z1: tz + hz, x2: tx + hx, z2: tz + hz, y: ty },
        { x1: tx - hx, z1: tz - hz, x2: tx - hx, z2: tz + hz, y: ty },
        { x1: tx + hx, z1: tz - hz, x2: tx + hx, z2: tz + hz, y: ty },
      );
      for (const s of [-1, 1]) {
        const ox = tx + r.nx * (sx / 2 + FACE_STANDOFF) + (alongX ? s * SLOT.towerSpread : 0);
        const oz = tz + r.nz * (sz / 2 + FACE_STANDOFF) + (alongX ? 0 : s * SLOT.towerSpread);
        slots.push({ x: ox, y: ty - SLOT.towerDrop - SLOT.h, z: oz, nx: r.nx, nz: r.nz });
      }
    }
  }
  mergeStaticGroup(fort);
  addCrenellations(fort, merlons, mats.stoneTrim, MERLONS);

  const slotMesh = new THREE.InstancedMesh(slotGeometry(), mats.dark, slots.length);
  const dummy = new THREE.Object3D();
  slots.forEach((s, i) => {
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, Math.atan2(s.nx, s.nz), 0);
    dummy.updateMatrix();
    slotMesh.setMatrixAt(i, dummy.matrix);
  });
  fort.add(slotMesh);
  return fort;
}
