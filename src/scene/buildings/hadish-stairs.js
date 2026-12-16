import { addBox, addCrenellations, addFlight, reliefPanel } from '../elements/architecture.js';

/** Parapet under the merlons on the west and east stair landings. */
const LANDING_PARAPET_H = 0.7;
/** Iranica: two unadorned staircases beside the south balcony led down to the Harem (size estimated). */
const BALCONY_STAIR = { x: [-3, 27], run: 12, width: 3, steps: 30 };

/** The Hadish's west and east double-reversed stairs, and the two balcony stairs. */
export function buildHadishStairs(g, mats, { cz, baseY, plazaY, floorY }) {
  // Two plain stairs beside the balcony, down from the platform's south edge to the Harem
  const southEdge = cz + 31;
  for (const x of BALCONY_STAIR.x) {
    addFlight(g, {
      length: BALCONY_STAIR.run, width: BALCONY_STAIR.width, height: floorY - baseY, steps: BALCONY_STAIR.steps,
      mat: mats.stone, origin: [x, baseY, southEdge + BALCONY_STAIR.run], rotY: Math.PI / 2,
    });
  }

  // Western and eastern double-reversed stairways
  const rise = floorY - plazaY;
  for (const side of [-1, 1]) {
    const sx = side < 0 ? -16 : 40;
    const outerX = sx + side * 4.05;
    addFlight(g, { length: 10, width: 8, height: rise, steps: 36, mat: mats.stone, origin: [sx, plazaY, 45], rotY: -Math.PI / 2 });
    addFlight(g, { length: 10, width: 8, height: rise, steps: 36, mat: mats.stone, origin: [sx, plazaY, 75], rotY: Math.PI / 2 });
    addBox(g, 8, rise, 10, mats.stone, sx, plazaY + rise / 2, 60, 4);
    if (side < 0) {
      reliefPanel(g, { x: outerX, y: plazaY, z: 45 }, { x: outerX, y: floorY, z: 55 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 75 }, { x: outerX, y: floorY, z: 65 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 55 }, { x: outerX, y: plazaY, z: 65 }, 2.0, mats.relief_delegations);
    } else {
      reliefPanel(g, { x: outerX, y: plazaY, z: 45 }, { x: outerX, y: floorY, z: 55 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 75 }, { x: outerX, y: floorY, z: 65 }, 2.0, mats.relief_guards);
      reliefPanel(g, { x: outerX, y: plazaY, z: 55 }, { x: outerX, y: plazaY, z: 65 }, 2.0, mats.relief_delegations);
    }
    addBox(g, 0.45, LANDING_PARAPET_H, 10, mats.stoneTrim, outerX, floorY + LANDING_PARAPET_H / 2, 60, 4);
    addCrenellations(g, [
      { x1: outerX, z1: 55, x2: outerX, z2: 65, y: floorY + LANDING_PARAPET_H },
    ], mats.stoneTrim, { spacing: 2.2, scale: 0.64 });
  }

}
