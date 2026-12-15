export const DEFAULT_STAIRWAY_CONFIG = Object.freeze({
  flightWidth: 6.70,
  treadDepth: 0.38,
  lowerStepCount: 63,
  upperStepCount: 48,
  terraceHeight: 12,
  riserHeight: null,
  centralEntranceWidth: 8.0,
  intermediateLandingDepth: 8.0,
  parapetHeight: 0.95,
  parapetThickness: 0.55,
  spineThickness: 0.55,
  floorSlabThickness: 0.16,
  groundApproachDepth: 16.0,
  groundApproachWidth: 52.0,
  merlonSpacing: 2.05,
  recessDepth: 0.12,
  enableCrenellations: true,
  enableMasonryJoints: true,
  debug: false,
  centerZ: -152,
  terraceEdgeX: -150,
  terraceFloorEdgeX: null,
  groundY: 0,
  seed: 330,
});

function lcg(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function stepBlocks(count, seed) {
  const minK = Math.ceil(count / 5);
  const maxK = Math.floor(count / 4);
  const k = Math.max(minK, Math.min(maxK, Math.round(count / 4.5)));
  const fives = count - 4 * k;
  const sizes = Array.from({ length: k }, (_, i) => (i < fives ? 5 : 4));
  const rng = lcg(seed);
  for (let i = sizes.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [sizes[i], sizes[j]] = [sizes[j], sizes[i]];
  }
  const blocks = [];
  let startStep = 0;
  for (const stepCount of sizes) {
    blocks.push({ startStep, stepCount });
    startStep += stepCount;
  }
  return blocks;
}

export function resolveStairwayConfig(options = {}) {
  const cfg = { ...DEFAULT_STAIRWAY_CONFIG, ...options };
  const totalSteps = cfg.lowerStepCount + cfg.upperStepCount;
  const riser = cfg.riserHeight ?? cfg.terraceHeight / totalSteps;
  const lowerRise = cfg.lowerStepCount * riser;
  const upperRise = cfg.upperStepCount * riser;
  const totalRise = lowerRise + upperRise;
  const lowerRun = cfg.lowerStepCount * cfg.treadDepth;
  const upperRun = cfg.upperStepCount * cfg.treadDepth;
  const W = cfg.flightWidth;
  const P = cfg.parapetThickness;
  const S = cfg.spineThickness;
  const zC = cfg.centerZ;
  const terraceEdgeX = cfg.terraceEdgeX;
  const terraceFloorEdgeX = cfg.terraceFloorEdgeX ?? terraceEdgeX;

  // X layout from the terrace wall westward: east parapet, upper flight,
  // separating spine wall, lower flight, outer west parapet.
  const xE = terraceEdgeX;
  const xU1 = xE - P;
  const xU0 = xU1 - W;
  const XU = (xU0 + xU1) / 2;
  const xL1 = xU0 - S;
  const xL0 = xL1 - W;
  const XL = (xL0 + xL1) / 2;
  const xW = xL0 - P;

  // Z layout: lower flights diverge from the central ground entrance;
  // upper flights run back toward the centre and meet the shared landing.
  const zLNStart = zC - cfg.centralEntranceWidth / 2;
  const zLNEnd = zLNStart - lowerRun;
  const zLSStart = zC + cfg.centralEntranceWidth / 2;
  const zLSEnd = zLSStart + lowerRun;
  const zLandN0 = zLNEnd - cfg.intermediateLandingDepth;
  const zLandN1 = zLNEnd;
  const zLandS0 = zLSEnd;
  const zLandS1 = zLSEnd + cfg.intermediateLandingDepth;
  const zUNStart = zLNEnd;
  const zUNEnd = zLNEnd + upperRun;
  const zUSStart = zLSEnd;
  const zUSEnd = zLSEnd - upperRun;
  const zTop0 = zUNEnd;
  const zTop1 = zUSEnd;

  const flights = [
    { id: 'NorthLowerFlight', side: 'north', stage: 'lower', x0: xL0, x1: xL1, width: W,
      startZ: zLNStart, endZ: zLNEnd, dirZ: -1, baseY: cfg.groundY, topY: lowerRise,
      stepCount: cfg.lowerStepCount, riser, run: lowerRun, blocks: stepBlocks(cfg.lowerStepCount, cfg.seed + 1) },
    { id: 'SouthLowerFlight', side: 'south', stage: 'lower', x0: xL0, x1: xL1, width: W,
      startZ: zLSStart, endZ: zLSEnd, dirZ: 1, baseY: cfg.groundY, topY: lowerRise,
      stepCount: cfg.lowerStepCount, riser, run: lowerRun, blocks: stepBlocks(cfg.lowerStepCount, cfg.seed + 2) },
    { id: 'NorthUpperFlight', side: 'north', stage: 'upper', x0: xU0, x1: xU1, width: W,
      startZ: zUNStart, endZ: zUNEnd, dirZ: 1, baseY: lowerRise, topY: totalRise,
      stepCount: cfg.upperStepCount, riser, run: upperRun, blocks: stepBlocks(cfg.upperStepCount, cfg.seed + 3) },
    { id: 'SouthUpperFlight', side: 'south', stage: 'upper', x0: xU0, x1: xU1, width: W,
      startZ: zUSStart, endZ: zUSEnd, dirZ: -1, baseY: lowerRise, topY: totalRise,
      stepCount: cfg.upperStepCount, riser, run: upperRun, blocks: stepBlocks(cfg.upperStepCount, cfg.seed + 4) },
  ];

  const slabT = cfg.floorSlabThickness;
  const landings = {
    north: { id: 'NorthIntermediateLanding', x0: xW, x1: xE, z0: zLandN0, z1: zLandN1,
      topY: lowerRise, bottomY: lowerRise - slabT },
    south: { id: 'SouthIntermediateLanding', x0: xW, x1: xE, z0: zLandS0, z1: zLandS1,
      topY: lowerRise, bottomY: lowerRise - slabT },
    upper: { id: 'CentralUpperLanding', x0: xU0, x1: terraceFloorEdgeX, z0: zTop0, z1: zTop1,
      topY: totalRise, bottomY: totalRise - slabT, supportX0: xU0, supportX1: terraceEdgeX },
  };

  const turnZ = Math.min(2.5, cfg.intermediateLandingDepth * 0.35);
  const eastExitX = terraceEdgeX + 4;
  const routePoints = (side) => {
    const sign = side === 'north' ? -1 : 1;
    const zStart = side === 'north' ? zLNStart : zLSStart;
    const zEnd = side === 'north' ? zLNEnd : zLSEnd;
    const zUpperEnd = side === 'north' ? zUNEnd : zUSEnd;
    const turn = zEnd + sign * turnZ;
    return [
      [XL, cfg.groundY, zC],
      [XL, cfg.groundY, zStart],
      [XL, lowerRise, zEnd],
      [XL, lowerRise, turn],
      [XU, lowerRise, turn],
      [XU, lowerRise, zEnd],
      [XU, totalRise, zUpperEnd],
      [XU, totalRise, zC],
      [terraceEdgeX, totalRise, zC],
      [eastExitX, totalRise, zC],
    ];
  };

  return {
    ...cfg,
    terraceFloorEdgeX,
    totalSteps, riser, lowerRise, upperRise, totalRise, lowerRun, upperRun, slabT, turnZ,
    x: { xE, xU0, xU1, XU, xL0, xL1, XL, xW, terraceEdgeX, terraceFloorEdgeX, eastExitX },
    z: { zC, zLNStart, zLNEnd, zLSStart, zLSEnd, zLandN0, zLandN1, zLandS0, zLandS1,
      zUNStart, zUNEnd, zUSStart, zUSEnd, zTop0, zTop1 },
    flights,
    landings,
    groundApproach: {
      x0: xW - cfg.groundApproachDepth, x1: xW,
      z0: zC - cfg.groundApproachWidth / 2, z1: zC + cfg.groundApproachWidth / 2,
      tongueX0: xW, tongueX1: xL1, tongueZ0: zLNStart, tongueZ1: zLSStart,
      topY: cfg.groundY, bottomY: cfg.groundY - 0.08,
    },
    routes: [
      { id: 'north', points: routePoints('north') },
      { id: 'south', points: routePoints('south') },
    ],
  };
}
