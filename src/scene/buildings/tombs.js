import * as THREE from 'three';
import { PLAN } from '../../config/constants.js';
import { addBox, addCyl, reliefPanel } from '../elements/architecture.js';

let cragCache = null;

/** Irregular crag silhouette (z-y shape extruded along +x from x=0). */
function cragGeometry() {
  if (cragCache) return cragCache;
  const shape = new THREE.Shape();
  const pts = [
    [-17, -12], [-15, 1], [-17, 9], [-12.5, 21], [-6, 27.5], [0, 29.5],
    [7.5, 26.5], [14, 17], [11.5, 9], [16.5, 1], [15.5, -12],
  ];
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 10, bevelEnabled: false, curveSegments: 1 });
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  cragCache = geo;
  return geo;
}

function addTomb(scene, mats, zCenter, baseY) {
  const g = new THREE.Group();
  g.name = 'royal-tomb';
  g.userData.monumentId = 'tombs';
  scene.add(g);

  // Sheer rock crag hewn into the hill
  const crag = new THREE.Mesh(cragGeometry(), mats.crag);
  crag.position.set(166.75, baseY, zCenter);
  crag.castShadow = true;
  crag.receiveShadow = true;
  g.add(crag);
  // Ledge and lower facade
  addBox(g, 1.4, 1.4, 22, mats.tombTrim, 166.0, baseY + 0.7, zCenter, 4);
  const lowerY = baseY + 1.4;
  const lowerH = 14;
  addBox(g, 0.7, lowerH, 20, mats.tomb, 166.25, lowerY + lowerH / 2, zCenter, 4);
  // Engaged columns, four across the facade
  for (const dz of [-8.2, -5.2, 5.2, 8.2]) {
    addCyl(g, 0.48, 0.58, 13.2, mats.tombTrim, 165.45, lowerY + 6.6, zCenter + dz, 10);
    addBox(g, 1.15, 0.7, 1.3, mats.tombTrim, 165.45, lowerY + 13.55, zCenter + dz, 3);
    addBox(g, 1.25, 0.28, 1.4, mats.gold, 165.45, lowerY + 14.05, zCenter + dz, 2, { castShadow: false });
  }
  // Central doorway with gold trim
  addBox(g, 0.1, 6.8, 3.8, mats.dark, 165.84, lowerY + 3.4, zCenter, 2, { castShadow: false });
  addBox(g, 0.35, 7.2, 0.5, mats.gold, 165.7, lowerY + 3.6, zCenter - 2.15, 2, { castShadow: false });
  addBox(g, 0.35, 7.2, 0.5, mats.gold, 165.7, lowerY + 3.6, zCenter + 2.15, 2, { castShadow: false });
  addBox(g, 0.35, 0.55, 4.8, mats.gold, 165.7, lowerY + 7.4, zCenter, 2, { castShadow: false });
  // Doorway relief panels (guards)
  reliefPanel(g, { x: 165.86, y: lowerY + 1.0, z: zCenter - 4.6 }, { x: 165.86, y: lowerY + 1.0, z: zCenter - 2.8 }, 4.6, mats.relief_guards);
  reliefPanel(g, { x: 165.86, y: lowerY + 1.0, z: zCenter + 2.8 }, { x: 165.86, y: lowerY + 1.0, z: zCenter + 4.6 }, 4.6, mats.relief_guards);

  // Cavetto cornice between the registers
  addBox(g, 1.5, 0.9, 22.5, mats.tombTrim, 166.0, lowerY + lowerH + 0.45, zCenter, 4);
  addBox(g, 1.7, 0.28, 23.4, mats.gold, 166.0, lowerY + lowerH + 1.05, zCenter, 2, { castShadow: false });

  // Upper register (cruciform arm): king before altar and winged disc
  const upperBase = lowerY + lowerH + 1.2;
  addBox(g, 0.7, 7, 12, mats.tomb, 166.25, upperBase + 3.5, zCenter, 4);
  addBox(g, 0.45, 0.6, 13.4, mats.tombTrim, 166.1, upperBase + 7.3, zCenter, 3);
  addBox(g, 0.55, 0.3, 14.2, mats.gold, 166.1, upperBase + 7.75, zCenter, 2, { castShadow: false });
  reliefPanel(g, { x: 165.86, y: upperBase + 1.0, z: zCenter + 5.4 }, { x: 165.86, y: upperBase + 1.0, z: zCenter - 5.4 }, 4.4, mats.relief_throne);

  // Winged-disc emblem crowning the facade
  const discY = upperBase + 9.4;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), mats.goldBright);
  disc.position.set(165.7, discY, zCenter);
  disc.rotation.y = -Math.PI / 2;
  g.add(disc);
  for (const s of [-1, 1]) {
    addBox(g, 0.12, 0.55, 4.6, mats.gold, 165.68, discY, zCenter + s * 3.4, 2, { castShadow: false });
    addBox(g, 0.12, 0.4, 3.4, mats.gold, 165.68, discY - 0.75, zCenter + s * 2.9, 2, { castShadow: false });
  }
  addBox(g, 0.12, 1.3, 1.1, mats.gold, 165.68, discY - 1.7, zCenter, 2, { castShadow: false });
  return g;
}

export function buildTombs(scene, mats) {
  addTomb(scene, mats, PLAN.tombNorth.z, 36);
  addTomb(scene, mats, PLAN.tombSouth.z, 38);
}
