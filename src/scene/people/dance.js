import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { PERSIAN, MEDE, DANCER, POSE } from './figure.js';

/**
 * The Persian dance in the open court north of the Hall of 100 Columns. Xenophon (Anabasis
 * 6.1.10) saw it danced with a light shield in each hand, clashed together, the dancer squatting
 * and springing up again, all in rhythm to the aulos, the double pipe. Only a solo dance is
 * attested; six men dancing it side by side in a loose arc, a piper before them and a few
 * onlookers behind him, is imagined.
 * Members are read by court.js, which draws everyone in one crowd.
 */
/** The arc's centre [x, z] on flat paving (12.16 m), its radius, and the arc's spread (rad). */
const CENTRE = { x: 75, z: -110 };
const ARC = { n: 6, r: 4, spread: 2.2 };
/** The dancers face west, toward the delegations' path; the piper stands at the arc's middle, facing them. */
const FACE_WEST = -Math.PI / 2;
/** Beats a second, as an angle rate (rad a second), and how far out of step each dancer is (rad). */
const BEAT = 4.6;
const OUT_OF_STEP = 0.35;
/** Onlookers in a loose row this far (m) behind the piper: offset along the row (m) and dress. */
const ONLOOKER_BACK = 3;
const ONLOOKERS = [[-3.2, PERSIAN], [-1.6, MEDE], [1.4, PERSIAN], [3, MEDE]];
/**
 * The aulos: two reed pipes splayed in a V from the piper's lips to his hands, held forward at
 * work-pose height (figure.js: shoulder 1.4 m, arm 0.66 m raised 0.7 rad). In the piper's own space.
 */
const LIPS = new THREE.Vector3(0, 1.5, 0.13);
const HAND = { x: 0.25, y: 0.9, z: 0.42 };
const PIPE_R = { lips: 0.012, bell: 0.024 };

function pipe(from, to) {
  const dir = new THREE.Vector3().subVectors(to, from);
  const geo = new THREE.CylinderGeometry(PIPE_R.lips, PIPE_R.bell, dir.length(), 6);
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize()));
  return geo.translate(...from.clone().addScaledVector(dir, 0.5).toArray());
}
export const AULOS_GEO = mergeGeometries([-1, 1].map((side) => pipe(LIPS, new THREE.Vector3(side * HAND.x, HAND.y, HAND.z))));

/** Members for court.js: the dancers and the piper, standing `at` a spot. */
export function danceMembers(floorAt) {
  const y = floorAt(CENTRE.x, CENTRE.z);
  const dancers = Array.from({ length: ARC.n }, (_, j) => {
    const a = FACE_WEST + Math.PI + (j / (ARC.n - 1) - 0.5) * ARC.spread;
    const x = CENTRE.x + Math.sin(a) * ARC.r;
    const z = CENTRE.z + Math.cos(a) * ARC.r;
    return { at: { x, y, z, yaw: FACE_WEST }, kind: DANCER, pose: POSE.dance, rate: BEAT, phase: (j % 3) * OUT_OF_STEP };
  });
  // The piper's arms held forward to the pipe, at the arc's centre
  const piper = { at: { x: CENTRE.x, y, z: CENTRE.z, yaw: FACE_WEST + Math.PI }, kind: PERSIAN, pose: POSE.work, load: 'aulos' };
  // Onlookers stand behind the piper, facing the dance, turning a little as they talk
  const onlookers = ONLOOKERS.map(([dz, kind], j) => ({
    at: { x: CENTRE.x - ONLOOKER_BACK, y, z: CENTRE.z + dz, yaw: FACE_WEST + Math.PI }, kind, pose: POSE.walk, turn: true, phase: j * 1.3,
  }));
  return [...dancers, piper, ...onlookers];
}
