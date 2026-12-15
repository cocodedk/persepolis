import { TERRACE } from '../../config/constants.js';
import {
  addBox, addFlight, reliefPanel, addCrenellations,
} from '../elements/architecture.js';

/** North and east monumental double-reversed stairways of the Apadana. */
export function buildApadanaStairs(parent, mats, floorY) {
  const baseY = TERRACE.topY + 0.16;
  const rise = floorY - baseY;
  const stone = mats.stone;
  const steps = 30;

  // ---------- North stairway ----------
  const zc = -116.7;
  const w = 9.2;
  addFlight(parent, { length: 26, width: w, height: rise, steps, mat: stone, origin: [-111, baseY, zc], rotY: 0 });
  addFlight(parent, { length: 26, width: w, height: rise, steps, mat: stone, origin: [-29, baseY, zc], rotY: Math.PI });
  addBox(parent, 30, rise, w, stone, -70, baseY + rise / 2, -116.6, 4);

  const zf = zc - w / 2 - 0.04;
  reliefPanel(parent, { x: -111, y: baseY, z: zf }, { x: -85, y: floorY, z: zf }, 2.5, mats.relief_delegations);
  reliefPanel(parent, { x: -29, y: baseY, z: zf }, { x: -55, y: floorY, z: zf }, 2.5, mats.relief_delegations);
  reliefPanel(parent, { x: -85, y: baseY, z: zf }, { x: -55, y: baseY, z: zf }, 2.5, mats.relief_guards);
  addBox(parent, 30, 0.95, 0.55, mats.stoneTrim, -70, floorY + 0.475, zf, 4);
  addCrenellations(parent, [
    { x1: -85, z1: zf, x2: -55, z2: zf, y: floorY + 0.95 },
    { x1: -111, z1: zf, x2: -85, z2: zf, y: floorY + 0.95 },
    { x1: -55, z1: zf, x2: -29, z2: zf, y: floorY + 0.95 },
  ], mats.stoneTrim, { spacing: 2.6, scale: 0.78 });
  // Side returns framing the stair
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, -111, baseY + 1.2, zf, 4);
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, -29, baseY + 1.2, zf, 4);
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, -85, floorY + 1.2, zf, 4);
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, -55, floorY + 1.2, zf, 4);

  // ---------- East stairway ----------
  const xc = -17.5;
  const xf = xc + w / 2 + 0.04;
  addFlight(parent, { length: 26, width: w, height: rise, steps, mat: stone, origin: [xc, baseY, -105], rotY: -Math.PI / 2 });
  addFlight(parent, { length: 26, width: w, height: rise, steps, mat: stone, origin: [xc, baseY, -23], rotY: Math.PI / 2 });
  addBox(parent, w, rise, 30, stone, xc, baseY + rise / 2, -64, 4);

  reliefPanel(parent, { x: xf, y: baseY, z: -105 }, { x: xf, y: floorY, z: -79 }, 2.5, mats.relief_delegations);
  reliefPanel(parent, { x: xf, y: baseY, z: -23 }, { x: xf, y: floorY, z: -49 }, 2.5, mats.relief_delegations);
  reliefPanel(parent, { x: xf, y: baseY, z: -79 }, { x: xf, y: baseY, z: -49 }, 2.5, mats.relief_guards);
  addBox(parent, 0.55, 0.95, 30, mats.stoneTrim, xf, floorY + 0.475, -64, 4);
  addCrenellations(parent, [
    { x1: xf, z1: -105, x2: xf, z2: -79, y: floorY + 0.95 },
    { x1: xf, z1: -49, x2: xf, z2: -23, y: floorY + 0.95 },
    { x1: xf, z1: -79, x2: xf, z2: -49, y: floorY + 0.95 },
  ], mats.stoneTrim, { spacing: 2.6, scale: 0.78 });
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, xf, baseY + 1.2, -105, 4);
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, xf, baseY + 1.2, -23, 4);
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, xf, floorY + 1.2, -79, 4);
  addBox(parent, 0.9, 2.4, 0.9, mats.stoneTrim, xf, floorY + 1.2, -49, 4);
}
