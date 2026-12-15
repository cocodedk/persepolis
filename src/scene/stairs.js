import * as THREE from 'three';
import { TERRACE } from '../config/constants.js';
import { addBox, addFlight, reliefPanel, addCrenellations } from './elements/architecture.js';

/** Extrude a wall profile given as [x, y] points along the x-axis. */
function profileWall(parent, pts, depth, zStart, mat, tile = 4) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 });
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = zStart;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * The Great Stairway at the north-west corner: two broad parallel flights
 * rising east in two stages around a central sculpted spine wall, landing on
 * the terrace directly before the Gate of All Nations.
 */
export function buildGrandStairs(parent, mats, plan) {
  const g = new THREE.Group();
  g.name = 'great-stairway';
  g.userData.monumentId = 'stairs';
  parent.add(g);
  const topY = TERRACE.topY;
  const stone = mats.stone;
  const lowerH = 7.2;
  const upperH = topY - lowerH;
  const zN = -163.5;
  const zS = -140.5;
  const wingW = 21;
  const startX = -198;
  const midX0 = -174;
  const midX1 = -168;
  const topX = TERRACE.halfWidth * -1; // -150

  // Lower flights (60 steps, 24 m run) and upper flights (40 steps, 18 m run)
  addFlight(g, { length: 24, width: wingW, height: lowerH, steps: 60, mat: stone, origin: [startX, 0, zN], rotY: 0 });
  addFlight(g, { length: 24, width: wingW, height: lowerH, steps: 60, mat: stone, origin: [startX, 0, zS], rotY: 0 });
  addFlight(g, { length: 18, width: wingW, height: upperH, steps: 40, mat: stone, origin: [midX1, lowerH, zN], rotY: 0 });
  addFlight(g, { length: 18, width: wingW, height: upperH, steps: 40, mat: stone, origin: [midX1, lowerH, zS], rotY: 0 });

  // Solid substructure under the upper flights
  addBox(g, 18, lowerH, wingW, mats.stoneLight, midX1 + 9, lowerH / 2, zN, 4);
  addBox(g, 18, lowerH, wingW, mats.stoneLight, midX1 + 9, lowerH / 2, zS, 4);

  // Mid landing between the two stages
  addBox(g, midX1 - midX0, lowerH, 44, stone, (midX0 + midX1) / 2, lowerH / 2, -152, 4);

  // Central spine wall following the stair profile (1.2 m parapet above flight)
  profileWall(g, [
    [startX, 0], [startX, 1.2], [midX0, lowerH + 1.2],
    [midX1, lowerH + 1.2], [topX, topY + 1.2], [topX, 0],
  ], 2.0, -153.0, stone, 4);

  // Outer parapet walls (south and north edges)
  const outerProfile = [
    [startX, 0], [startX, 2.4], [midX0, lowerH + 2.4],
    [midX1, lowerH + 2.4], [topX, topY + 2.4], [topX, 0],
  ];
  profileWall(g, outerProfile, 0.9, -174.9, stone, 4);
  profileWall(g, outerProfile, 0.9, -130.0, stone, 4);

  // Small threshold strip blending the stair top into the paved terrace
  addBox(g, 1.6, 0.16, 44, mats.path, topX, topY + 0.08, -152, 4, { castShadow: false });

  // Sculpted parapet reliefs: outer faces
  const zNorthFace = -174.96;
  const zSouthFace = -129.04;
  for (const z of [zNorthFace, zSouthFace]) {
    reliefPanel(g, { x: startX, y: 0, z }, { x: midX0, y: lowerH, z }, 2.2, mats.relief_delegations);
    reliefPanel(g, { x: midX0, y: lowerH, z }, { x: midX1, y: lowerH, z }, 2.2, mats.relief_guards);
    reliefPanel(g, { x: midX1, y: lowerH, z }, { x: topX, y: topY, z }, 2.2, mats.relief_delegations);
  }
  // Sculpted reliefs on the central spine faces
  for (const z of [-153.06, -150.94]) {
    reliefPanel(g, { x: startX, y: 0, z }, { x: midX0, y: lowerH, z }, 1.1, mats.relief_palm);
    reliefPanel(g, { x: midX0, y: lowerH, z }, { x: midX1, y: lowerH, z }, 1.1, mats.relief_guards);
    reliefPanel(g, { x: midX1, y: lowerH, z }, { x: topX, y: topY, z }, 1.1, mats.relief_palm);
  }

  // Stone newel posts with gold caps at the foot of each wing
  for (const z of [-174.45, -129.55]) {
    addBox(g, 1.3, 2.8, 1.3, mats.stoneTrim, startX - 0.65, 1.4, z, 3);
    addBox(g, 1.45, 0.28, 1.45, mats.gold, startX - 0.65, 2.94, z, 2, { castShadow: false });
  }

  // Stepped crenellations along the mid-landing walls
  addCrenellations(g, [
    { x1: midX0, z1: -174.9, x2: midX1, z2: -174.9, y: lowerH + 2.4 },
    { x1: midX0, z1: -129.1, x2: midX1, z2: -129.1, y: lowerH + 2.4 },
    { x1: midX0, z1: -152, x2: midX1, z2: -152, y: lowerH + 1.2 },
  ], mats.stoneTrim, { spacing: 2.2, scale: 0.62 });

  void plan;
  return g;
}
