import * as THREE from 'three';
import { addBox } from './elements/architecture.js';
import { hillHeight } from './terrain.js';

/**
 * Iranica: "A well 26 m deep and measuring 4.70 x 4.70 m at the opening was cut into the
 * rock of the hill and linked to the moat". Its place is not given: it is drawn on the
 * hillside 20 m above the moat, on the first gentle ground, between the two royal tombs.
 */
export const WELL = { x: 180, z: 90, side: 4.7, depth: 26 };
const SHELF = { margin: 1.6, below: 1 };
const RIM = 0.3;
/** The shaft's top sits this far above the shelf so the opening shows and never flickers. */
const SHAFT_LIFT = 0.02;

/** Half the shelf's side, and its top and the lowest ground under it: the shelf is level with the highest ground, so the opening is cut into rock. */
export function wellShelf() {
  const half = WELL.side / 2 + SHELF.margin;
  const hs = [-half, half].flatMap((dx) => [-half, half].map((dz) => hillHeight(WELL.x + dx, WELL.z + dz)));
  return { half, top: Math.max(...hs), low: Math.min(...hs) };
}

export function buildWell(scene, mats) {
  const g = new THREE.Group();
  g.name = 'well';
  const { half, top, low } = wellShelf();
  const base = low - SHELF.below;
  addBox(g, 2 * half, top - base, 2 * half, mats.rock, WELL.x, (top + base) / 2, WELL.z, 4);
  // The shaft: a dark opening the full 26 m deep, framed by a low cut rim
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(WELL.side, WELL.depth, WELL.side), mats.dark);
  shaft.position.set(WELL.x, top - WELL.depth / 2 + SHAFT_LIFT, WELL.z);
  g.add(shaft);
  for (const s of [-1, 1]) {
    addBox(g, WELL.side + 2 * RIM, RIM, RIM, mats.stoneTrim, WELL.x, top + RIM / 2, WELL.z + s * (WELL.side / 2 + RIM / 2), 1);
    addBox(g, RIM, RIM, WELL.side, mats.stoneTrim, WELL.x + s * (WELL.side / 2 + RIM / 2), top + RIM / 2, WELL.z, 1);
  }
  scene.add(g);
  return g;
}
