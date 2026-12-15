import * as THREE from 'three';
import { resolveStairwayConfig } from './config.js';
import { createStairwayMaterials } from './materials.js';
import { buildFlight } from './flights.js';
import {
  buildGroundApproach, buildLandingFloors, buildSupportingMasonry, buildRetainingWalls,
} from './structure.js';
import { parapetRuns, buildParapets } from './parapets.js';
import { buildCrenellations } from './crenellations.js';
import { buildDebugOverlay, getStairwayCameraPresets } from './debug.js';

export const STAIRWAY_GROUPS = [
  'GroundApproach',
  'NorthLowerFlight',
  'NorthIntermediateLanding',
  'NorthUpperFlight',
  'SouthLowerFlight',
  'SouthIntermediateLanding',
  'SouthUpperFlight',
  'CentralUpperLanding',
  'SupportingMasonry',
  'RetainingWalls',
  'Parapets',
  'Crenellations',
];

export function createGreatStairway(options = {}) {
  const cfg = resolveStairwayConfig(options);
  const mats = createStairwayMaterials(cfg);
  const root = new THREE.Group();
  root.name = 'GreatStairway';
  root.userData.preserveHierarchy = true;
  root.userData.monumentKind = 'great-stairway';
  root.userData.cameraPresets = getStairwayCameraPresets(cfg);

  const groups = {};
  for (const name of STAIRWAY_GROUPS) {
    const g = new THREE.Group();
    g.name = name;
    root.add(g);
    groups[name] = g;
  }

  const meta = {
    config: cfg,
    solidBoxes: [],
    parapetBoxes: [],
  };

  buildGroundApproach(groups.GroundApproach, cfg, mats, meta);
  for (const flight of cfg.flights) {
    buildFlight(groups[flight.id], flight, cfg, mats.steps);
  }
  buildLandingFloors(groups, cfg, mats, meta);
  buildSupportingMasonry(groups.SupportingMasonry, cfg, mats, meta);
  buildRetainingWalls(groups.RetainingWalls, cfg, mats, meta);
  const runs = parapetRuns(cfg);
  buildParapets(groups.Parapets, cfg, mats, meta, runs);
  buildCrenellations(groups.Crenellations, cfg, mats, runs);

  meta.materials = mats;
  meta.runs = runs.map((r) => ({
    id: r.id, kind: r.kind, axis: r.axis, from: r.from, to: r.to,
    fixed: r.fixed, normal: r.normal,
  }));
  root.userData.stairway = meta;
  root.userData.createGreatStairwayConfig = cfg;
  if (cfg.debug) buildDebugOverlay(root, cfg);
  return root;
}
