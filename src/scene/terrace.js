import * as THREE from 'three';
import { TERRACE, PLAN } from '../config/constants.js';
import { addBox, addCrenellations } from './elements/architecture.js';
import { buildGrandStairs } from './stairs.js';

export function buildTerrace(scene, mats) {
  const group = new THREE.Group();
  group.name = 'terrace';
  scene.add(group);
  const { halfWidth: hw, halfDepth: hd, topY } = TERRACE;

  // Retaining platform and paved plaza
  addBox(group, hw * 2, topY, hd * 2, mats.stone, 0, topY / 2, 0, TERRACE.tile);
  addBox(group, hw * 2 - 1, 0.16, hd * 2 - 1, mats.paving, 0, topY + 0.08, 0, 4, {
    castShadow: false,
  });

  // Ceremonial paving pads
  const padY = topY + 0.2;
  addBox(group, 26, 0.06, 15, mats.path, -137, padY, -152, 4, { castShadow: false });
  addBox(group, 13, 0.06, 20, mats.path, -112, padY, -130, 4, { castShadow: false });
  addBox(group, 146, 0.06, 10, mats.path, -39, padY, -128, 4, { castShadow: false });
  addBox(group, 70, 0.06, 30, mats.path, 60, padY, -98, 4, { castShadow: false });
  const diag = addBox(group, 44, 0.06, 10, mats.path, 34, padY, -112, 4, { castShadow: false });
  diag.rotation.y = 0.6;

  // Rim parapets along the retaining edges (north and west) + low rim elsewhere
  addBox(group, hw * 2, 0.95, 0.95, mats.stoneTrim, 0, topY + 0.475, -hd + 0.48, 4);
  addBox(group, hw * 2, 0.95, 0.95, mats.stoneTrim, 0, topY + 0.475, hd - 0.48, 4);
  // West rim parapet leaves the shared upper landing opening (z −161.7..−142.3) clear
  addBox(group, 0.95, 0.95, 65.3, mats.stoneTrim, -hw + 0.48, topY + 0.475, -194.35, 4);
  addBox(group, 0.95, 0.95, 369.3, mats.stoneTrim, -hw + 0.48, topY + 0.475, 42.35, 4);
  addBox(group, 0.95, 0.95, hd * 2, mats.stoneTrim, hw - 0.48, topY + 0.475, 0, 4);

  const segs = [];
  const rimY = topY + 0.95;
  segs.push({ x1: -hw + 2, z1: -hd + 0.48, x2: hw - 2, z2: -hd + 0.48, y: rimY });
  // west rim skips the stairway gap
  segs.push({ x1: -hw + 0.48, z1: -hd + 2, x2: -hw + 0.48, z2: -162.2, y: rimY });
  segs.push({ x1: -hw + 0.48, z1: -141.8, x2: -hw + 0.48, z2: hd - 2, y: rimY });

  // South and east fortification walls with towers
  const wallH = 4.4;
  const wallY = topY + wallH / 2;
  addBox(group, hw * 2 - 6, wallH, 2.3, mats.stone, 0, wallY, hd - 3.2, 5);
  addBox(group, 2.3, wallH, hd * 2 - 6, mats.stone, hw - 3.2, wallY, 0, 5);
  const wallTop = topY + wallH;
  segs.push({ x1: -hw + 4, z1: hd - 3.2, x2: hw - 4, z2: hd - 3.2, y: wallTop });
  segs.push({ x1: hw - 3.2, z1: -hd + 4, x2: hw - 3.2, z2: hd - 4, y: wallTop });

  const towerMat = mats.stone;
  const towers = [];
  for (let x = -132; x <= 132; x += 44) towers.push([x, hd - 4.6]);
  for (let z = -206; z <= 206; z += 45) towers.push([hw - 4.6, z]);
  for (const [tx, tz] of towers) {
    addBox(group, 7.2, 8.2, 7.2, towerMat, tx, topY + 4.1, tz, 4);
    const th = topY + 8.2;
    segs.push({ x1: tx - 3.4, z1: tz - 3.4, x2: tx + 3.4, z2: tz - 3.4, y: th });
    segs.push({ x1: tx - 3.4, z1: tz + 3.4, x2: tx + 3.4, z2: tz + 3.4, y: th });
    segs.push({ x1: tx - 3.4, z1: tz - 3.4, x2: tx - 3.4, z2: tz + 3.4, y: th });
    segs.push({ x1: tx + 3.4, z1: tz - 3.4, x2: tx + 3.4, z2: tz + 3.4, y: th });
  }
  addCrenellations(group, segs, mats.stoneTrim, { spacing: 2.5, scale: 0.86 });

  // Arrow slits on towers facing the terrace interior
  const slitMat = mats.dark;
  const slitGeo = new THREE.BoxGeometry(1.9, 0.34, 0.2);
  const towerSlits = towers.length * 2;
  const slits = new THREE.InstancedMesh(slitGeo, slitMat, towerSlits);
  const dummy = new THREE.Object3D();
  let si = 0;
  for (const [tx, tz] of towers) {
    const isSouth = tz > 100;
    for (let k = 0; k < 2; k++) {
      if (isSouth) {
        dummy.position.set(tx + (k ? 1.1 : -1.1), topY + 5.6, tz - 3.66);
        dummy.rotation.set(0, 0, 0.5);
      } else {
        dummy.position.set(tx - 3.66, topY + 5.6, tz + (k ? 1.1 : -1.1));
        dummy.rotation.set(0.5, 0, Math.PI / 2);
      }
      dummy.updateMatrix();
      slits.setMatrixAt(si++, dummy.matrix);
    }
  }
  slits.instanceMatrix.needsUpdate = true;
  group.add(slits);

  // Small unfinished gatehouse on the north-east approach
  addBox(group, 16, 5.4, 12, mats.plaster, 126, topY + 2.7, -208, 4);
  addBox(group, 6, 3.8, 0.3, mats.dark, 126, topY + 1.9, -201.9, 3, { castShadow: false });
  addCrenellations(group, [
    { x1: 119, z1: -213.6, x2: 133, z2: -213.6, y: topY + 5.4 },
    { x1: 119, z1: -202.4, x2: 133, z2: -202.4, y: topY + 5.4 },
  ], mats.stoneTrim, { spacing: 2.4, scale: 0.8 });

  buildGrandStairs(group, mats, PLAN);
  return group;
}
