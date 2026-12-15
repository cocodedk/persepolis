import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createGreatStairway, STAIRWAY_GROUPS,
} from '../src/scene/great-stairway/create.js';
import { validateGreatStairway } from '../src/scene/great-stairway/validate.js';
import { DEFAULT_STAIRWAY_CONFIG } from '../src/scene/great-stairway/config.js';
import { makeMerlonGeometry } from '../src/scene/great-stairway/merlon.js';

const NAMED = [
  'GroundApproach', 'NorthLowerFlight', 'NorthIntermediateLanding',
  'NorthUpperFlight', 'SouthLowerFlight', 'SouthIntermediateLanding',
  'SouthUpperFlight', 'CentralUpperLanding', 'SupportingMasonry',
  'RetainingWalls', 'Parapets', 'Crenellations',
];

test('historical default config matches the documented dimensions', () => {
  assert.equal(DEFAULT_STAIRWAY_CONFIG.flightWidth, 6.7);
  assert.equal(DEFAULT_STAIRWAY_CONFIG.treadDepth, 0.38);
  assert.equal(DEFAULT_STAIRWAY_CONFIG.lowerStepCount, 63);
  assert.equal(DEFAULT_STAIRWAY_CONFIG.upperStepCount, 48);
  assert.equal(DEFAULT_STAIRWAY_CONFIG.terraceHeight, 12);
  const r = 12 / 111;
  assert.ok(Math.abs(r - 0.108108108) < 1e-6);
});

test('createGreatStairway returns the named GreatStairway hierarchy', () => {
  const g = createGreatStairway();
  assert.equal(g.name, 'GreatStairway');
  assert.deepEqual(g.children.map((c) => c.name), NAMED);
  assert.deepEqual(STAIRWAY_GROUPS, NAMED);
  for (const name of NAMED) assert.ok(g.getObjectByName(name), name);
});

test('historical default passes every geometry validation check', () => {
  const g = createGreatStairway();
  const report = validateGreatStairway(g);
  assert.equal(report.ok, true);
  assert.equal(report.checks.length, 21);
  assert.equal(report.summary.flights, 4);
  assert.equal(report.summary.steps, 222);
  for (const c of report.checks) assert.equal(c.passed, true, `${c.id}: ${c.detail}`);
});

test('four flights contain exact real step geometry and 4/5-step blocks', () => {
  const g = createGreatStairway();
  let blocks = 0;
  let totalSteps = 0;
  for (const f of g.userData.stairway.config.flights) {
    const grp = g.getObjectByName(f.id);
    const mesh = grp.getObjectByName(`${f.id}Steps`);
    const pos = mesh.geometry.attributes.position;
    assert.equal(pos.count, f.stepCount * 36, `${f.id} actual box count`);
    assert.equal(f.stepCount, f.stage === 'lower' ? 63 : 48);
    totalSteps += f.stepCount;
    for (const b of f.blocks) {
      assert.ok(b.stepCount === 4 || b.stepCount === 5, 'block size 4 or 5');
      blocks++;
    }
    assert.equal(f.blocks.reduce((n, b) => n + b.stepCount, 0), f.stepCount);
    assert.equal(grp.userData.flight.directionOfAscent[1], f.dirZ);
  }
  assert.equal(totalSteps, 222);
  assert.ok(blocks >= 40);
});

test('integrated project options pass and upper landing is flush at 12.16 m', () => {
  const opts = {
    terraceHeight: 12.16, terraceEdgeX: -150, terraceFloorEdgeX: -149.5, centerZ: -152,
  };
  const g = createGreatStairway(opts);
  const report = validateGreatStairway(g, { terraceHeight: 12.16 });
  assert.equal(report.ok, true);
  const floor = g.getObjectByName('CentralUpperLandingFloor');
  const box = new THREE.Box3().setFromObject(floor);
  assert.ok(Math.abs(box.max.y - 12.16) < 1e-5);
  assert.ok(Math.abs(box.max.x - -149.5) < 1e-5);
  assert.ok(Math.abs(g.userData.stairway.config.riser - 12.16 / 111) < 1e-9);
  const mismatch = validateGreatStairway(g, { terraceHeight: 12 });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.checks.find((c) => c.id === 'upper-landing-flush-with-terrace').passed, false);
});

test('overrides stay configurable and remain valid', () => {
  const g = createGreatStairway({
    flightWidth: 7.0,
    treadDepth: 0.4,
    terraceHeight: 12.16,
    centralEntranceWidth: 10,
    intermediateLandingDepth: 9,
    terraceEdgeX: -150,
    terraceFloorEdgeX: -149.5,
    centerZ: -152,
  });
  const report = validateGreatStairway(g, { terraceHeight: 12.16 });
  assert.equal(report.ok, true);
  const north = g.getObjectByName('NorthLowerFlightSteps');
  const b = new THREE.Box3().setFromObject(north);
  assert.ok(Math.abs((b.max.x - b.min.x) - 7.0) < 1e-5);
  const cfg = g.userData.stairway.config;
  assert.equal(cfg.z.zLSStart - cfg.z.zLNStart, 10);
  assert.equal(cfg.landings.north.z1 - cfg.landings.north.z0, 9);
});

test('landings, convergence, directions and symmetry match the brief', () => {
  const g = createGreatStairway();
  const cfg = g.userData.stairway.config;
  const nL = cfg.flights.find((f) => f.id === 'NorthLowerFlight');
  const sL = cfg.flights.find((f) => f.id === 'SouthLowerFlight');
  const nU = cfg.flights.find((f) => f.id === 'NorthUpperFlight');
  const sU = cfg.flights.find((f) => f.id === 'SouthUpperFlight');
  assert.equal(nL.dirZ, -1);
  assert.equal(sL.dirZ, 1);
  assert.equal(nU.dirZ, 1);
  assert.equal(sU.dirZ, -1);
  assert.ok(nL.endZ < nL.startZ && sL.endZ > sL.startZ);
  assert.ok(nU.endZ > nU.startZ && sU.endZ < sU.startZ);
  assert.equal(nU.endZ, cfg.landings.upper.z0);
  assert.equal(sU.endZ, cfg.landings.upper.z1);
  assert.equal(cfg.landings.north.topY, nL.topY);
  assert.equal(cfg.landings.south.topY, sL.topY);
  assert.equal(cfg.landings.upper.topY, nU.topY);
  assert.equal(cfg.totalRise, 12);
  const report = validateGreatStairway(g);
  for (const id of [
    'lower-flights-diverge-away-from-centre',
    'upper-flights-converge-toward-centre',
    'upper-flights-meet-shared-upper-landing',
    'symmetrical-across-east-west-centreline',
    'no-steps-intersect-supporting-walls',
    'no-parapets-obstruct-pedestrians',
  ]) {
    assert.equal(report.checks.find((c) => c.id === id).passed, true, id);
  }
});

test('four-stepped crenellations have recessed outer niches', () => {
  const g = createGreatStairway();
  const mesh = g.getObjectByName('FourSteppedCrenellations');
  assert.ok(mesh.isInstancedMesh);
  assert.equal(mesh.count, g.getObjectByName('Crenellations').userData.merlonCount);
  assert.ok(mesh.count > 20);
  const { geometry, heightAboveBase, baseWidth } = makeMerlonGeometry(0.55, 0.12);
  assert.equal(baseWidth, 1.6);
  assert.ok(Math.abs(heightAboveBase - 1.55) < 1e-6);
  geometry.computeBoundingBox();
  assert.ok(Math.abs(geometry.boundingBox.max.z - 0.275) < 1e-6);
  assert.ok(Math.abs(geometry.boundingBox.min.z + 0.275) < 1e-6);
  const zs = new Set();
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) zs.add(Number(pos.getZ(i).toFixed(3)));
  assert.ok(zs.has(0.275), 'outer face');
  assert.ok(zs.has(0.155), 'recessed niche backing face (0.275 - 0.12)');
  const noCren = createGreatStairway({ enableCrenellations: false });
  assert.equal(noCren.getObjectByName('Crenellations').children.length, 0);
  assert.equal(validateGreatStairway(noCren).ok, true);
});

test('debug mode adds grid, centreline, arrows, labels hook and 1.75 m figure', () => {
  const g = createGreatStairway({ debug: true });
  const d = g.getObjectByName('Debug');
  assert.ok(d);
  assert.ok(d.getObjectByName('OneMetreGrid'));
  assert.ok(d.getObjectByName('StaircaseCentreline'));
  const fig = d.getObjectByName('HumanReference175');
  assert.equal(fig.userData.heightMetres, 1.75);
  const box = new THREE.Box3().setFromObject(fig);
  assert.ok(Math.abs(box.max.y - box.min.y - 1.75) < 1e-5);
  const presets = g.userData.cameraPresets;
  assert.deepEqual(Object.keys(presets), [
    'orthographic-top', 'western-frontal', 'northwestern-aerial',
    'southwestern-aerial', 'ground-visitor', 'upper-landing-west',
  ]);
  assert.equal(presets['orthographic-top'].orthographic, true);
  assert.deepEqual(presets['orthographic-top'].up, [0, 0, -1]);
  assert.ok(validateGreatStairway(g).ok);
});
