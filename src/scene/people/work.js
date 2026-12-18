import { PERSIAN, MEDE, POSE } from './figure.js';
import { PLAN } from '../../config/constants.js';

/**
 * Work on the terrace, imagined: the Unfinished Gate was still being built when the city
 * fell, so masons dress stone at its east face and a pair carries a block round to them.
 * Members are read by court.js, which draws everyone in one crowd.
 */
const GATE_EAST_X = PLAN.unfinishedGate.x + 9.5;
/** Masons: [x, z] before the Gate's east face, facing it, beating at the stone. */
const MASONS = [[GATE_EAST_X, PLAN.unfinishedGate.z - 2], [GATE_EAST_X, PLAN.unfinishedGate.z + 2.5], [GATE_EAST_X + 1, PLAN.unfinishedGate.z + 6]];
/** Strokes a second at the stone. */
const BEAT = 2.2;
/** The block carriers' loop on flat paving east of the Gate (checked against the floor), and their spacing apart. */
export const BLOCK_LOOP = [[16, -140], [34, -140], [34, -162], [16, -162]];
const PAIR_APART = 0.9;

/** Members for court.js: still workers `at` a spot, and walkers on BLOCK_LOOP with the block. */
export function workMembers(floorAt) {
  const masons = MASONS.map(([x, z], j) => ({
    at: { x, y: floorAt(x, z), z, yaw: -Math.PI / 2 },
    kind: j === 1 ? PERSIAN : MEDE, pose: POSE.work, rate: BEAT, phase: j * 0.9,
  }));
  const carriers = [-1, 1].map((side) => ({
    loop: BLOCK_LOOP, u0: 0, lateral: (side * PAIR_APART) / 2, kind: MEDE, pose: POSE.walk, phase: side > 0 ? Math.PI : 0,
    load: side > 0 ? 'block' : null,
  }));
  return [...masons, ...carriers];
}
