import * as THREE from 'three';
import { PLAN } from '../../config/constants.js';
import { addBox } from '../elements/architecture.js';
import { APADANA_SOUTH_RANGE } from '../buildings/apadana.js';

/**
 * Iranica: the Apadana had "a series of storage and guardrooms on the south". Its south
 * range is furnished as one: storage jars in the western part, benches and a spear rack
 * in the eastern guardroom, all clear of the doorways. Positions and sizes are estimates.
 */
const RANGE_Z = APADANA_SOUTH_RANGE.z;
const CX = PLAN.apadana.x;
/** Jars and benches stand this far in from the range's south and north walls' centre lines. */
const ROW_IN = APADANA_SOUTH_RANGE.d / 2 - 1.7;
const SOUTH_ROW = RANGE_Z + ROW_IN;
const NORTH_ROW = RANGE_Z - ROW_IN;
const JAR = { r: 0.34, h: 1.15, gap: 0.85, color: 0x9c6a44 };
/** Runs of jars along a wall, x relative to the hall's axis: from, to, z. Doorways at -16, 0, +16 (south) and ±10 (north). */
const JAR_RUNS = [[-26.5, -19, SOUTH_ROW], [-13, -3, SOUTH_ROW], [-26.5, -14, NORTH_ROW]];
const BENCH = { h: 0.52, d: 0.52 };
/** Guardroom benches along the walls, x relative to the hall's axis: from, to, z. */
const BENCHES = [[13, 27, NORTH_ROW - 0.3], [19, 27, SOUTH_ROW + 0.3]];
/** The spear rack: a bar on two posts, spears standing behind it at a lean, butts just below the floor line. */
const RACK = { x0: 3, x1: 13, z: SOUTH_ROW + 0.4, h: 1.6, spears: 7, len: 2.8, r: 0.03, bar: 0.12, post: 0.14, behind: 0.25, lean: 0.12, sink: 0.05 };

/** A storage jar: narrow foot, swelling shoulder, short neck. */
function jarGeometry(r, h) {
  return new THREE.LatheGeometry(
    [[0.12, 0], [r, 0.25], [r * 1.05, 0.55], [r * 0.7, 0.9], [0.14, 1.0], [0.16, h]].map(([a, b]) => new THREE.Vector2(a, b)),
    10,
  );
}

/** Storage jars standing on the floor at each [x, z] of `spots`, drawn as one instanced mesh. */
export function addJars(group, spots, floorAt) {
  const jars = new THREE.InstancedMesh(jarGeometry(JAR.r, JAR.h), new THREE.MeshStandardMaterial({ color: JAR.color, roughness: 0.9 }), spots.length);
  const d = new THREE.Object3D();
  spots.forEach(([x, z], i) => {
    d.position.set(x, floorAt(x, z), z);
    d.updateMatrix();
    jars.setMatrixAt(i, d.matrix);
  });
  jars.castShadow = true;
  group.add(jars);
}

export function furnishSideRooms(group, floorAt, mats) {
  const spots = [];
  for (const [x0, x1, z] of JAR_RUNS) for (let x = x0; x <= x1; x += JAR.gap) spots.push([CX + x, z]);
  addJars(group, spots, floorAt);

  for (const [b0, b1, z] of BENCHES) {
    const x0 = CX + b0;
    const x1 = CX + b1;
    const y = floorAt((x0 + x1) / 2, z);
    addBox(group, x1 - x0, BENCH.h, BENCH.d, mats.stoneDark, (x0 + x1) / 2, y + BENCH.h / 2, z, 2);
  }
  // Spear rack: a cedar bar on two posts, spears leaning against it
  const r0 = CX + RACK.x0;
  const r1 = CX + RACK.x1;
  const y = floorAt((r0 + r1) / 2, RACK.z);
  addBox(group, r1 - r0, RACK.bar, RACK.bar, mats.cedar, (r0 + r1) / 2, y + RACK.h, RACK.z, 1);
  for (const x of [r0, r1]) addBox(group, RACK.post, RACK.h, RACK.post, mats.cedar, x, y + RACK.h / 2, RACK.z, 1);
  for (let k = 0; k < RACK.spears; k++) {
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(RACK.r, RACK.r, RACK.len, 5), mats.cedar);
    const x = r0 + ((k + 0.5) / RACK.spears) * (r1 - r0);
    spear.position.set(x, y + RACK.len / 2 - RACK.sink, RACK.z - RACK.behind);
    spear.rotation.x = RACK.lean;
    group.add(spear);
  }
}
