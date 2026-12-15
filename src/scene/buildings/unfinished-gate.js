import * as THREE from 'three';
import { PLAN, TERRACE, ARMY_STREET } from '../../config/constants.js';
import { addBox, addCrenellations } from '../elements/architecture.js';

const W = 16;
const D = 12;
const WALL_H = 5.4;
const DOOR_W = 6;
const DOOR_H = 3.8;

/**
 * The "Unfinished Gate": a gatehouse planned north of the Hundred Column
 * Hall's forecourt, at the east end of Army Street (Iranica). Walls are shown
 * only part-raised; its doorway faces the street.
 */
export function buildUnfinishedGate(scene, mats) {
  const g = new THREE.Group();
  g.name = 'unfinished-gate';
  g.userData.monumentId = 'unfinished-gate';
  scene.add(g);
  const { x: cx, z: cz } = PLAN.unfinishedGate;
  const topY = TERRACE.topY;
  const xw = cx - W / 2;

  addBox(g, W, WALL_H, D, mats.plaster, cx, topY + WALL_H / 2, cz, 4);
  addBox(g, 0.3, DOOR_H, DOOR_W, mats.dark, xw - 0.1, topY + DOOR_H / 2, cz, 3, { castShadow: false });
  addCrenellations(g, [
    { x1: xw + 1, z1: cz - D / 2 + 0.4, x2: xw + W - 1, z2: cz - D / 2 + 0.4, y: topY + WALL_H },
    { x1: xw + 1, z1: cz + D / 2 - 0.4, x2: xw + W - 1, z2: cz + D / 2 - 0.4, y: topY + WALL_H },
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.8 });

  // Army Street: paved way from the Gate of All Nations' east door to here
  const x0 = PLAN.gate.x + ARMY_STREET.gateHalf;
  const len = xw - x0;
  addBox(g, len, 0.06, ARMY_STREET.width, mats.path, x0 + len / 2, topY + 0.2, cz, 4, { castShadow: false });
  return g;
}
