import { TERRACE } from '../config/constants.js';
import { createGreatStairway } from './great-stairway/create.js';

export { createGreatStairway } from './great-stairway/create.js';

const TERRACE_PAVING_THICKNESS = 0.16;
const TERRACE_PAVING_INSET = 0.5;

/**
 * Integrate the reusable Great Stairway into the existing Persepolis scene.
 * The scene's walkable terrace surface is 0.16 m above the 12 m platform
 * datum, so the stairway is built to that actual surface to stay flush.
 */
export function buildGrandStairs(parent, _mats, plan) {
  const terraceEdgeX = -TERRACE.halfWidth;
  const debug =
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).has('stairDebug');
  const stair = createGreatStairway({
    terraceHeight: TERRACE.topY + TERRACE_PAVING_THICKNESS,
    terraceEdgeX,
    terraceFloorEdgeX: terraceEdgeX + TERRACE_PAVING_INSET,
    centerZ: plan.stairs.z,
    debug,
  });
  stair.userData.monumentId = 'stairs';
  parent.add(stair);
  return stair;
}
