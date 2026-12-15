export const TERRACE = {
  halfWidth: 150,
  halfDepth: 227,
  topY: 12,
  tile: 6,
};

export const CAMERA = {
  fov: 45,
  near: 1,
  far: 4200,
  overviewTarget: [-6, 19, 4],
  overviewPosition: [-204, 176, 366],
  minDistance: 18,
  maxDistance: 980,
};

/** World-space plan: +x east, +z south, y up. Metres. */
export const PLAN = {
  stairs: { x: -124, z: -152 },
  gate: { x: -112, z: -152 },
  apadana: { x: -70, z: -64 },
  hundred: { x: 62, z: -30 },
  tripylon: { x: 3, z: 16 },
  tachara: { x: -70, z: 18 },
  palaceH: { x: -58, z: 54 },
  hadish: { x: 12, z: 62 },
  treasury: { x: 86, z: 166 },
  harem: { x: -8, z: 164 },
  unfinishedGate: { x: 8, z: -152 },
  tombNorth: { x: 176, z: -12 },
  tombSouth: { x: 176, z: 132 },
};

/**
 * Rock bluff raised behind each royal tomb so the facade reads as carved into
 * the Royal Hill rather than a block standing proud of the slope: the hill
 * climbs `rise` metres between x0 and x1, at full height within `halfFlat` of
 * the tomb axis and fading out by `halfFade`.
 */
export const TOMB_BLUFF = { rise: 24, x0: 166, x1: 178, halfFlat: 18, halfFade: 30 };

/** Army Street (Iranica): 9.70 m wide, from the Gate's east door; gateHalf is the Gate podium's half-width. */
export const ARMY_STREET = { width: 9.7, gateHalf: 14.5 };

/** Tour-stop numerals, one per monument on the tour. */
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export const COLORS = {
  stone: 0xffffff,
  accentGold: 0xc9a24a,
  highlight: 0xffd27a,
  water: 0x4f7f8f,
  cypress: 0x3c5a3a,
  palm: 0x4f7345,
  robePalette: [0x9c3f2c, 0x2f5d7c, 0xc59b3e, 0x3e6b56, 0x7c4a79, 0xb3722d, 0x2d6f7c],
};

export const FLIGHT = {
  labelsY: 13,
  tourStepMs: 1750,
  introDuration: 2.4,
};

export const SOURCE_NOTE =
  'An interpretive reconstruction: building placement and dimensions follow published scholarship, while roofs, pigments and ceremonial life are scholarly evocations, not a survey.';
