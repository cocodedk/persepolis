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
  treasury: { x: 78, z: 158 },
  // The Harem sits 12 m further west than first drawn, clear of the Treasury's 120 m width.
  harem: { x: -20, z: 164 },
  // Army Street's 92 m run (Iranica) from the Gate podium (x -97.5) ends at its west face.
  unfinishedGate: { x: 2.5, z: -152 },
  tombNorth: { x: 176, z: -12 },
  // Iranica: Artaxerxes II's tomb overlooks the terrace's south-east corner.
  tombSouth: { x: 176, z: 195 },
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

export const MODE = { fly: 'fly', walk: 'walk' };
export const VIEW_MODES = Object.values(MODE);

/** Longest frame step (seconds) for animation, and for camera flight and walking. */
export const MAX_FRAME_DT = 0.05;
export const MAX_MOVE_DT = 0.5;

/** First-person walking: metres, seconds and radians. */
export const WALK = {
  eye: 1.7,
  radius: 0.35,
  stepUp: 0.5,
  probeDown: 80,
  bodyRays: [0.6, 1.5],
  speed: 4,
  runSpeed: 9,
  turnSpeed: 1.8,
  maxPitch: 1.48,
  mouseSensitivity: 0.0022,
  near: 0.1,
  /** Longest sub-step (metres): shorter than a stair tread so step-up checks hold. */
  subStep: 0.25,
  /** Ground probe starts this far above the step-up height. */
  probeLift: 0.05,
  /** A step shorter than this share of its length counts as blocked. */
  fullStep: 0.99,
  /** Meshes farther than this (metres, from their bounds) are skipped by the walker's rays. */
  nearMargin: 4,
  toolMaxForward: 200,
  toolMaxTurn: 180,
  /** On the ground pavement in front of the Great Stairway, facing east. */
  start: { x: -176, y: 0, z: -152, yaw: -Math.PI / 2 },
};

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
  /** Seconds to fly back to the overview after waking or leaving walk mode. */
  wakeS: 2.2,
  returnS: 1.6,
};

export const SOURCE_NOTE =
  'An interpretive reconstruction: building placement and dimensions follow published scholarship, while roofs, pigments and ceremonial life are scholarly evocations, not a survey.';
