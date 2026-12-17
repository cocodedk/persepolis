import { ROAD } from '../terrain.js';

/** Where plants may not grow on the plain: the terrace and its stairs, the apron, the processional road. */
export const TERRACE_BOX = { x0: -172, x1: 152, z0: -229, z1: 229 };
/** The Great Stairway's body west of the terrace, and the blocked south stair. */
const STAIRS = [
  { x0: -175, x1: -150, z0: -166, z1: -138 },
  { x0: -76, x1: -56, z0: 226, z1: 246 },
];
const APRON = { x0: -250, x1: -162, z0: -208, z1: -96 };
/** The road's direction on the ground: the plane turned by ROAD.angle, then laid flat (z = -y). */
const ROAD_DIR = { x: Math.cos(ROAD.angle), z: -Math.sin(ROAD.angle) };

export const inBox = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
/** True within `clear` metres of the road's edge, measured square to it. */
export const onRoad = (x, z, clear) => {
  const dx = x - ROAD.x;
  const dz = z - ROAD.z;
  const along = dx * ROAD_DIR.x + dz * ROAD_DIR.z;
  const across = Math.abs(dx * ROAD_DIR.z - dz * ROAD_DIR.x);
  return Math.abs(along) < ROAD.len / 2 + clear && across < ROAD.w / 2 + clear;
};
/** True where nothing may be planted, with `roadClear` metres kept either side of the road. */
export const builtOn = (x, z, roadClear) =>
  inBox(TERRACE_BOX, x, z) || inBox(APRON, x, z) || STAIRS.some((b) => inBox(b, x, z)) || onRoad(x, z, roadClear);
