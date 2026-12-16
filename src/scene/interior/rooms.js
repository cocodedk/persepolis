import * as THREE from 'three';
import { PLAN } from '../../config/constants.js';
import { addBox } from '../elements/architecture.js';

/**
 * Iranica: the Apadana had "a series of storage and guardrooms on the south". Its south
 * range is furnished as one: storage jars in the western part, benches and a spear rack
 * in the eastern guardroom, all clear of the doorways. Positions and sizes are estimates.
 */
/** The south range's centre line (apadana.js: hall half 30, wall 5.32, range depth 10). */
const RANGE_Z = PLAN.apadana.z + 30 + 5.32 / 2 + 10 / 2;
/** Jars and benches stand this far in from the range's south and north walls' centre lines. */
const SOUTH_ROW = RANGE_Z + 3.3;
const NORTH_ROW = RANGE_Z - 3.3;
const JAR = { r: 0.34, h: 1.15, gap: 0.85, color: 0x9c6a44 };
/** Runs of jars along a wall: from x, to x, z. */
const JAR_RUNS = [[-97, -89, SOUTH_ROW], [-83, -73, SOUTH_ROW], [-97, -84, NORTH_ROW]];
const BENCH = { h: 0.52, d: 0.52 };
/** Guardroom benches along the walls: from x, to x, z of the wall row. */
const BENCHES = [[-57, -43, NORTH_ROW - 0.3], [-51, -43, SOUTH_ROW + 0.3]];
const RACK = { x0: -67, x1: -57, z: SOUTH_ROW + 0.4, h: 1.6, spears: 7, len: 2.8, r: 0.03 };

/** A storage jar: narrow foot, swelling shoulder, short neck. */
export function jarGeometry(r, h) {
  return new THREE.LatheGeometry(
    [[0.12, 0], [r, 0.25], [r * 1.05, 0.55], [r * 0.7, 0.9], [0.14, 1.0], [0.16, h]].map(([a, b]) => new THREE.Vector2(a, b)),
    10,
  );
}

export function furnishSideRooms(group, floorAt, mats) {
  const spots = [];
  for (const [x0, x1, z] of JAR_RUNS) for (let x = x0; x <= x1; x += JAR.gap) spots.push([x, z]);
  const jars = new THREE.InstancedMesh(jarGeometry(JAR.r, JAR.h), new THREE.MeshStandardMaterial({ color: JAR.color, roughness: 0.9 }), spots.length);
  const d = new THREE.Object3D();
  spots.forEach(([x, z], i) => {
    d.position.set(x, floorAt(x, z), z);
    d.updateMatrix();
    jars.setMatrixAt(i, d.matrix);
  });
  jars.castShadow = true;
  group.add(jars);

  for (const [x0, x1, z] of BENCHES) {
    const y = floorAt((x0 + x1) / 2, z);
    addBox(group, x1 - x0, BENCH.h, BENCH.d, mats.stoneDark, (x0 + x1) / 2, y + BENCH.h / 2, z, 2);
  }
  // Spear rack: a cedar bar on two posts, spears leaning against it
  const y = floorAt((RACK.x0 + RACK.x1) / 2, RACK.z);
  addBox(group, RACK.x1 - RACK.x0, 0.12, 0.12, mats.cedar, (RACK.x0 + RACK.x1) / 2, y + RACK.h, RACK.z, 1);
  for (const x of [RACK.x0, RACK.x1]) addBox(group, 0.14, RACK.h, 0.14, mats.cedar, x, y + RACK.h / 2, RACK.z, 1);
  for (let k = 0; k < RACK.spears; k++) {
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(RACK.r, RACK.r, RACK.len, 5), mats.cedar);
    const x = RACK.x0 + ((k + 0.5) / RACK.spears) * (RACK.x1 - RACK.x0);
    spear.position.set(x, y + RACK.len / 2 - 0.05, RACK.z - 0.25);
    spear.rotation.x = 0.12;
    group.add(spear);
  }
}
