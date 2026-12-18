import { PERSIAN, MEDE, POSE, SIT_DROP } from './figure.js';
import { PLAN } from '../../config/constants.js';
import { WELL, wellShelf } from '../well.js';

/**
 * Work and daily life on the terrace, imagined. The Unfinished Gate was still being built
 * when the city fell, so masons dress stone at its east face and a pair carries a block round
 * to them. At the well one draws water while another waits with a jar; a gardener kneels in
 * the Harem's courtyard bed; children run on the paving north of the Harem gate.
 * Members are read by court.js, which draws everyone in one crowd.
 */
const GATE_EAST_X = PLAN.unfinishedGate.x + 9.5;
/** Masons: [x, z] before the Gate's east face, facing it, beating at the stone. */
const MASONS = [[GATE_EAST_X, PLAN.unfinishedGate.z - 2], [GATE_EAST_X, PLAN.unfinishedGate.z + 2.5], [GATE_EAST_X + 1, PLAN.unfinishedGate.z + 6]];
/** Strokes a second at the stone, at the well rope and at the soil. */
const BEAT = 2.2;
const DRAW = 0.8;
const DIG = 1.4;
/** The block carriers' loop on flat paving east of the Gate (checked against the floor), and their spacing apart. */
const BLOCK_LOOP = [[16, -140], [34, -140], [34, -162], [16, -162]];
const PAIR_APART = 0.9;
/** How far in from the shelf's west edge the water drawer and the one waiting stand (m), and the wait's step aside. */
const WELL_IN = 0.8;
const WAIT_AT = { dx: -0.4, dz: 2 };
/** A gardener's spot in the Harem courtyard bed (vegetation.js BEDS). */
const GARDENER = { x: -40, z: 150 };
/** Children: a loop on flat paving north of the Harem gate, their size and their running pace. */
const PLAY_LOOP = [[-30, 100], [-10, 100], [-10, 118], [-30, 118]];
const CHILD = { n: 3, scale: 0.6, mps: 2.2, cadence: 9 };

const still = (x, y, z, yaw, rest) => ({ at: { x, y, z, yaw }, ...rest });

/** Members for court.js: still workers `at` a spot, and walkers on a `loop`. */
export function workMembers(floorAt) {
  const masons = MASONS.map(([x, z], j) =>
    still(x, floorAt(x, z), z, -Math.PI / 2, { kind: j === 1 ? PERSIAN : MEDE, pose: POSE.work, rate: BEAT, phase: j * 0.9 }));
  const carriers = [-1, 1].map((side) => ({
    loop: BLOCK_LOOP, u0: 0, lateral: (side * PAIR_APART) / 2, kind: MEDE, pose: POSE.walk, phase: side > 0 ? Math.PI : 0,
    load: side > 0 ? 'block' : null,
  }));
  const { half, top } = wellShelf();
  const wx = WELL.x - half + WELL_IN;
  const well = [
    still(wx, top, WELL.z, Math.PI / 2, { kind: MEDE, pose: POSE.work, rate: DRAW, phase: 0 }),
    still(wx + WAIT_AT.dx, top, WELL.z + WAIT_AT.dz, Math.PI / 2, { kind: MEDE, pose: POSE.walk, phase: 0, load: 'jar' }),
  ];
  const gardener = still(GARDENER.x, floorAt(GARDENER.x, GARDENER.z), GARDENER.z, 0, { kind: MEDE, pose: POSE.tend, rate: DIG, phase: 0, drop: SIT_DROP });
  const children = Array.from({ length: CHILD.n }, (_, j) => ({
    loop: PLAY_LOOP, u0: j * 0.06, lateral: (j - 1) * 0.6, kind: MEDE, pose: POSE.walk, phase: j,
    scale: CHILD.scale, mps: CHILD.mps, cadence: CHILD.cadence,
  }));
  return [...masons, ...carriers, ...well, gardener, ...children];
}
