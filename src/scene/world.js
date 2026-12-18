import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { createSky } from './sky.js';
import { buildTerrain } from './terrain.js';
import { addVegetation } from './vegetation.js';
import { buildRiver } from './nature/river.js';
import { buildGrass } from './nature/grass.js';
import { buildClouds } from './nature/clouds.js';
import { buildBirds } from './nature/birds.js';
import { buildHillCover } from './nature/hill-cover.js';
import { buildWell } from './well.js';
import { buildTerrace } from './terrace.js';
import { buildGate } from './buildings/gate.js';
import { buildApadana } from './buildings/apadana.js';
import { buildHundredColumns } from './buildings/hundred-columns.js';
import { buildTripylon } from './buildings/tripylon.js';
import { buildTachara } from './buildings/tachara.js';
import { buildHadish } from './buildings/hadish.js';
import { buildTreasury } from './buildings/treasury.js';
import { buildHarem } from './buildings/harem.js';
import { buildPalaceH } from './buildings/palace-h.js';
import { buildTombs } from './buildings/tombs.js';
import { buildUnfinishedGate } from './buildings/unfinished-gate.js';
import { buildLife } from './life.js';
import { buildSmoke } from './smoke.js';
import { furnishInteriors } from './interior/furnish.js';
import { buildDecor } from './decor.js';
import { getSunConfig } from '../lib/sun.js';
import { mergeStaticGroup } from './optimize.js';

export function createWorld(stage) {
  const { scene } = stage;
  const mats = createMaterials();
  const sky = createSky(scene, stage.renderer);

  buildTerrain(scene);
  buildHillCover(scene);
  buildWell(scene, mats);
  buildRiver(scene);
  addVegetation(scene);
  const grass = buildGrass(scene);
  const clouds = buildClouds(scene);
  const birds = buildBirds(scene);
  const tower = buildTerrace(scene, mats);
  void tower;
  buildGate(scene, mats);
  buildApadana(scene, mats);
  buildHundredColumns(scene, mats);
  buildTripylon(scene, mats);
  buildTachara(scene, mats);
  buildHadish(scene, mats);
  buildTreasury(scene, mats);
  buildHarem(scene, mats);
  buildPalaceH(scene, mats);
  buildTombs(scene, mats);
  buildUnfinishedGate(scene, mats);
  furnishInteriors(scene, mats);
  const life = buildLife(scene);
  const decor = buildDecor(scene, mats);

  // Merge each monument's static meshes by material to keep draw calls low
  const monumentGroups = [];
  scene.traverse((obj) => {
    if (obj.userData && obj.userData.monumentId) monumentGroups.push(obj);
  });
  for (const g of monumentGroups) {
    if (!g.userData.preserveHierarchy) mergeStaticGroup(g);
  }
  const smoke = buildSmoke(scene);

  const roofs = [];
  scene.traverse((obj) => {
    if (obj.userData && obj.userData.roof) roofs.push(obj);
  });

  const sunTarget = new THREE.Vector3(0, 16, 0);
  function setHour(hour) {
    const cfg = getSunConfig(hour);
    sky.update(cfg);
    clouds.setLight(cfg);
    stage.sun.position.copy(cfg.dir).multiplyScalar(560).add(sunTarget);
    stage.sun.target.position.copy(sunTarget);
    stage.sun.color.copy(cfg.sun);
    stage.sun.intensity = cfg.sunIntensity;
    stage.hemi.intensity = cfg.hemiIntensity;
    stage.hemi.color.copy(cfg.top).lerp(new THREE.Color(0xffffff), 0.35);
    stage.hemi.groundColor.copy(cfg.fog).multiplyScalar(0.62);
    stage.fill.intensity = cfg.fillIntensity;
    scene.fog.color.copy(cfg.fog);
    return cfg;
  }

  let roofsShown = true;
  function setRoofs(visible) {
    roofsShown = Boolean(visible);
    for (const r of roofs) r.visible = roofsShown;
    return roofsShown;
  }

  function update(dt, elapsed) {
    life.update(dt, elapsed);
    decor.update(dt, elapsed);
    grass.update(elapsed);
    clouds.update(dt);
    birds.update(elapsed);
    smoke.update(elapsed);
  }

  return {
    mats,
    sky,
    stairway: scene.getObjectByName('GreatStairway'),
    roofs,
    setHour,
    setRoofs,
    update,
    get roofsShown() {
      return roofsShown;
    },
  };
}
