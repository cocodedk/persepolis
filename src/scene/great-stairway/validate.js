import * as THREE from 'three';
import { STAIRWAY_GROUPS } from './create.js';

const EPS = 1e-4;

function boxOf(obj) {
  const b = new THREE.Box3().setFromObject(obj);
  return { x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z };
}

function overlapVolume(a, b) {
  const dx = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const dy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  const dz = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
  return dx > EPS && dy > EPS && dz > EPS ? dx * dy * dz : 0;
}

function stepBoxes(cfg) {
  const out = [];
  for (const f of cfg.flights) {
    for (let i = 0; i < f.stepCount; i++) {
      const za = f.startZ + f.dirZ * i * cfg.treadDepth;
      const zb = f.startZ + f.dirZ * (i + 1) * cfg.treadDepth;
      out.push({
        flight: f.id, step: i + 1, x0: f.x0, x1: f.x1,
        y0: f.baseY, y1: f.baseY + (i + 1) * f.riser,
        z0: Math.min(za, zb), z1: Math.max(za, zb),
      });
    }
  }
  return out;
}

function analyseFlightGeometry(group, flight) {
  const mesh = group.getObjectByName(`${flight.id}Steps`);
  if (!mesh) return { found: false };
  const pos = mesh.geometry.attributes.position;
  const boxes = pos.count / 36;
  const levels = new Set();
  for (let i = 0; i < pos.count; i++) levels.add(Number(pos.getY(i).toFixed(4)));
  const sorted = [...levels].sort((a, b) => a - b);
  const bbox = boxOf(mesh);
  return { found: true, boxes, levels: sorted, bbox };
}

function sampleRoute(points, step = 0.25) {
  const samples = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = 0; k <= n; k++) {
      if (i > 0 && k === 0) continue;
      const t = k / n;
      samples.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
  }
  return samples;
}

function surfaceAt(p, cfg) {
  const [px, py, pz] = p;
  const e = 0.04;
  const inRect = (x0, x1, z0, z1, x, z) =>
    x >= Math.min(x0, x1) - e && x <= Math.max(x0, x1) + e &&
    z >= Math.min(z0, z1) - e && z <= Math.max(z0, z1) + e;
  const a = cfg.groundApproach;
  if (inRect(a.x0, a.x1, a.z0, a.z1, px, pz) || inRect(a.tongueX0, a.tongueX1, a.tongueZ0, a.tongueZ1, px, pz)) {
    if (Math.abs(py - cfg.groundY) <= 0.03) return true;
  }
  for (const f of cfg.flights) {
    if (px >= f.x0 - e && px <= f.x1 + e && inRect(0, 0, f.startZ, f.endZ, 0, pz)) {
      const t = Math.max(0, Math.min(1, (pz - f.startZ) / (f.endZ - f.startZ)));
      const expected = f.baseY + t * (f.topY - f.baseY);
      if (Math.abs(py - expected) <= f.riser * 1.6) return true;
    }
  }
  for (const key of ['north', 'south', 'upper']) {
    const l = cfg.landings[key];
    if (inRect(l.x0, l.x1, l.z0, l.z1, px, pz) && Math.abs(py - l.topY) <= 0.03) return true;
  }
  if (px >= cfg.x.terraceEdgeX - e && px <= cfg.x.terraceEdgeX + 12 &&
      pz >= cfg.z.zTop0 && pz <= cfg.z.zTop1 && Math.abs(py - cfg.totalRise) <= 0.03) return true;
  return false;
}

export function validateGreatStairway(group, opts = {}) {
  const meta = group && group.userData && group.userData.stairway;
  const checks = [];
  const add = (id, passed, detail = '') => checks.push({ id, passed: Boolean(passed), detail });
  if (!meta) return { ok: false, checks: [{ id: 'metadata', passed: false, detail: 'missing group.userData.stairway' }] };
  const cfg = meta.config;
  const expectedTerrace = opts.terraceHeight ?? cfg.terraceHeight;
  add('root-group-name', group.name === 'GreatStairway', group.name);
  add('named-groups', STAIRWAY_GROUPS.every((n) => group.getObjectByName(n)), STAIRWAY_GROUPS.join(', '));

  const flightGroups = cfg.flights.map((f) => group.getObjectByName(f.id));
  add('four-flights', cfg.flights.length === 4 && flightGroups.every(Boolean), `count=${cfg.flights.length}`);
  const geoInfo = {};
  let countersOk = true;
  let riserUniform = true;
  let geometryOk = true;
  for (const f of cfg.flights) {
    const grp = group.getObjectByName(f.id);
    const info = analyseFlightGeometry(grp, f);
    geoInfo[f.id] = info;
    const expected = f.stage === 'lower' ? cfg.lowerStepCount : cfg.upperStepCount;
    const countOk = info.found && info.boxes === expected && info.levels.length === expected + 1;
    if (!countOk) countersOk = false;
    if (info.found) {
      const tops = info.levels.filter((y) => y > f.baseY + EPS);
      const diffs = tops.map((y, i) => y - (i === 0 ? f.baseY : tops[i - 1]));
      const maxRiser = Math.max(...diffs);
      const minRiser = Math.min(...diffs);
      if (Math.abs(maxRiser - f.riser) > 2e-3 || Math.abs(minRiser - f.riser) > 2e-3) riserUniform = false;
      if (Math.abs(info.bbox.y0 - f.baseY) > 2e-3 || Math.abs(info.bbox.y1 - f.topY) > 2e-3) geometryOk = false;
    } else geometryOk = false;
  }
  add('lower-63-risers', cfg.flights.filter((f) => f.stage === 'lower').every((f) => geoInfo[f.id].boxes === 63), `target=${cfg.lowerStepCount}`);
  add('upper-48-risers', cfg.flights.filter((f) => f.stage === 'upper').every((f) => geoInfo[f.id].boxes === 48), `target=${cfg.upperStepCount}`);
  add('all-step-counts-and-treads', countersOk, 'actual step box counts and elevation levels');
  add('uniform-risers-no-tall-final-step', riserUniform, `riser=${cfg.riser.toFixed(6)} m`);
  add('flight-elevations', geometryOk, 'actual geometry min/max Y match flight base/top');
  const routeRisers = cfg.flights
    .filter((f) => f.side === 'north')
    .reduce((n, f) => n + f.stepCount, 0);
  const southRisers = cfg.flights
    .filter((f) => f.side === 'south')
    .reduce((n, f) => n + f.stepCount, 0);
  add('route-111-risers', routeRisers === 111 && southRisers === 111, `north=${routeRisers}, south=${southRisers}`);
  add('222-total-steps', routeRisers + southRisers === 222, `total=${routeRisers + southRisers}`);

  const lowerN = cfg.flights.find((f) => f.id === 'NorthLowerFlight');
  const lowerS = cfg.flights.find((f) => f.id === 'SouthLowerFlight');
  const upperN = cfg.flights.find((f) => f.id === 'NorthUpperFlight');
  const upperS = cfg.flights.find((f) => f.id === 'SouthUpperFlight');
  const away = lowerN.dirZ === -1 && lowerS.dirZ === 1 &&
    Math.abs(lowerN.startZ - cfg.z.zC) < Math.abs(lowerN.endZ - cfg.z.zC) &&
    Math.abs(lowerS.startZ - cfg.z.zC) < Math.abs(lowerS.endZ - cfg.z.zC);
  add('lower-flights-diverge-away-from-centre', away, 'north −Z, south +Z; |end−centre| > |start−centre|');
  const toward = upperN.dirZ === 1 && upperS.dirZ === -1 &&
    Math.abs(upperN.endZ - cfg.z.zC) < Math.abs(upperN.startZ - cfg.z.zC) &&
    Math.abs(upperS.endZ - cfg.z.zC) < Math.abs(upperS.startZ - cfg.z.zC);
  add('upper-flights-converge-toward-centre', toward, 'north +Z, south −Z; |end−centre| < |start−centre|');

  const landN = group.getObjectByName('NorthIntermediateLanding');
  const landS = group.getObjectByName('SouthIntermediateLanding');
  const landU = group.getObjectByName('CentralUpperLanding');
  add('intermediate-landings-level',
    landN && landS && landN.userData.landing.horizontal && landS.userData.landing.horizontal &&
    Math.abs(landN.userData.landing.topY - landS.userData.landing.topY) < EPS &&
    Math.abs(landN.userData.landing.topY - cfg.lowerRise) < EPS,
    `north=${landN?.userData.landing.topY.toFixed(4)}, south=${landS?.userData.landing.topY.toFixed(4)}`);
  add('landings-accommodate-flights-and-spine',
    landN.userData.landing.x0 <= lowerN.x0 && landN.userData.landing.x1 >= upperN.x1 &&
    landS.userData.landing.x0 <= lowerS.x0 && landS.userData.landing.x1 >= upperS.x1,
    'full staircase width incl. both flights and separating masonry');
  const upperMeets = Math.abs(upperN.endZ - cfg.z.zTop0) < EPS &&
    Math.abs(upperS.endZ - cfg.z.zTop1) < EPS &&
    upperN.x0 >= cfg.landings.upper.x0 - EPS && upperN.x1 <= cfg.landings.upper.x1 + EPS &&
    upperS.x0 >= cfg.landings.upper.x0 - EPS && upperS.x1 <= cfg.landings.upper.x1 + EPS;
  add('upper-flights-meet-shared-upper-landing', upperMeets, `landing z=[${cfg.z.zTop0.toFixed(2)}, ${cfg.z.zTop1.toFixed(2)}]`);
  const upperFloorBox = boxOf(landU.getObjectByName('CentralUpperLandingFloor'));
  add('upper-landing-flush-with-terrace', Math.abs(upperFloorBox.y1 - expectedTerrace) < 1e-3,
    `floorY=${upperFloorBox.y1.toFixed(4)}, terraceY=${expectedTerrace}`);

  const steps = stepBoxes(cfg);
  const violations = [];
  for (const s of steps) {
    for (const solid of meta.solidBoxes) {
      if (overlapVolume(s, solid) > 0) violations.push(`${s.flight}#${s.step} vs ${solid.name}`);
    }
  }
  add('no-steps-intersect-supporting-walls', violations.length === 0,
    violations.length ? violations.slice(0, 6).join('; ') : `${steps.length} step boxes vs ${meta.solidBoxes.length} solid parts`);

  let blocked = 0;
  let uncovered = 0;
  for (const route of cfg.routes) {
    for (const p of sampleRoute(route.points)) {
      if (!surfaceAt(p, cfg)) uncovered++;
      for (const b of meta.parapetBoxes) {
        if (p[0] > b.x0 - 0.3 && p[0] < b.x1 + 0.3 &&
            p[2] > b.z0 - 0.3 && p[2] < b.z1 + 0.3 &&
            p[1] > b.y0 - 0.05 && p[1] < b.y1 + 0.05) { blocked++; break; }
      }
    }
  }
  add('both-routes-continuously-walkable', uncovered === 0, `uncovered samples=${uncovered}`);
  add('no-parapets-obstruct-pedestrians', blocked === 0, `blocked samples=${blocked}`);

  const mirror = (b) => ({ x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: 2 * cfg.z.zC - b.z1, z1: 2 * cfg.z.zC - b.z0 });
  const same = (a, b) => ['x0', 'x1', 'y0', 'y1', 'z0', 'z1'].every((k) => Math.abs(a[k] - b[k]) < 0.02);
  const mirrorPairs = [
    ['NorthLowerFlight', 'SouthLowerFlight'],
    ['NorthUpperFlight', 'SouthUpperFlight'],
    ['NorthIntermediateLanding', 'SouthIntermediateLanding'],
  ];
  let sym = true;
  for (const [a, b] of mirrorPairs) {
    const ba = boxOf(group.getObjectByName(a));
    const bb = boxOf(group.getObjectByName(b));
    if (!same(mirror(ba), bb)) sym = false;
  }
  const spine = boxOf(group.getObjectByName('Parapets'));
  if (Math.abs((spine.z0 + spine.z1) / 2 - cfg.z.zC) > 0.02) sym = false;
  add('symmetrical-across-east-west-centreline', sym, `mirror plane z=${cfg.z.zC}`);
  add('structure-groups-present', ['SupportingMasonry', 'RetainingWalls', 'Parapets', 'Crenellations']
    .every((n) => group.getObjectByName(n).children.length > 0 ||
      (n === 'Crenellations' && !cfg.enableCrenellations)),
    'support, retaining walls, parapets, crenellations');
  const ok = checks.every((c) => c.passed);
  return { ok, checks, summary: { flights: 4, steps: steps.length, boxes: meta.solidBoxes.length } };
}
