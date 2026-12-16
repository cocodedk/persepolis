/** Where plants may not grow on the plain: the terrace and its stairs, the apron, the processional road. */
export const TERRACE_BOX = { x0: -172, x1: 152, z0: -229, z1: 229 };
/** The Great Stairway's body west of the terrace, and the blocked south stair. */
const STAIRS = [
  { x0: -175, x1: -150, z0: -166, z1: -138 },
  { x0: -76, x1: -56, z0: 226, z1: 246 },
];
const APRON = { x0: -250, x1: -162, z0: -208, z1: -96 };
/** The road to the stairway runs north-east along z = ROAD.slope·(x − ROAD.x) + ROAD.z, between x0 and x1. */
const ROAD = { x: -254, z: -232, slope: 0.72, x0: -330, x1: -140 };

export const inBox = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
export const onRoad = (x, z, clear) =>
  x > ROAD.x0 && x < ROAD.x1 && Math.abs(z - ROAD.z - ROAD.slope * (x - ROAD.x)) < clear;
/** True where nothing may be planted, with `roadClear` metres kept either side of the road. */
export const builtOn = (x, z, roadClear) =>
  inBox(TERRACE_BOX, x, z) || inBox(APRON, x, z) || STAIRS.some((b) => inBox(b, x, z)) || onRoad(x, z, roadClear);
