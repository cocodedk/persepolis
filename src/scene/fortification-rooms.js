import { TERRACE } from '../config/constants.js';
import { addBox } from './elements/architecture.js';
import { addHollowBlock } from './elements/hollow.js';
import { FORT_WALL_T, HILL_OFFSET } from './fortification.js';
import { MOAT } from './terrain.js';
import { TREASURY_PLATFORM_EAST } from './buildings/treasury.js';

/**
 * Iranica: "A street 320 m long and 7.5-10 m wide separated the buildings on the Terrace
 * from the eastern fortification", and "two chambers of the Northeast Fortification"
 * held some 30,000 clay tablets. The street runs north from the south wall; with the
 * 3 m wall it is 9 m from the Treasury's wall and 7 m from its platform. The chambers' size is estimated.
 */
/** The street is paved from the Treasury platform's east edge to the wall, on top of the terrace paving. */
const STREET = { len: 320, westX: TREASURY_PLATFORM_EAST, t: 0.04, pavingTop: 0.16 };
const CHAMBER = { w: 6, d: 10, h: 5, gap: 1 };
const DOOR = { width: 1.6, height: 2.4 };
/**
 * Iranica: the moat led the rainwater "eventually into the plain". Where the hill line
 * crosses the moat at each end, a culvert through the wall lets it out (size estimated).
 */
const CULVERT = { w: 3, h: 2.4, lintel: 0.5, lintelD: 0.3, overhang: 1, plate: 0.06, standoff: 0.03 };
/** The chambers stand this far south of the terrace's north edge, clear of the first east tower. */
const CHAMBER_SET_BACK = 9;

/** The chambers' centres, where the archive's tablets lie. */
export const CHAMBER_CENTRES = [0, 1].map((k) => ({
  x: TERRACE.halfWidth - FORT_WALL_T - CHAMBER.w / 2,
  z: -TERRACE.halfDepth + CHAMBER_SET_BACK + CHAMBER.d / 2 + k * (CHAMBER.d + CHAMBER.gap),
}));

function culverts(group, mats) {
  const x = (MOAT.x0 + MOAT.x1) / 2;
  const z = TERRACE.halfDepth + HILL_OFFSET;
  for (const side of [-1, 1]) {
    for (const face of [-1, 1]) {
      const fz = side * z + face * (FORT_WALL_T / 2 + CULVERT.standoff);
      addBox(group, CULVERT.w, CULVERT.h, CULVERT.plate, mats.dark, x, MOAT.floor + CULVERT.h / 2, fz, 1);
      addBox(group, CULVERT.w + CULVERT.overhang, CULVERT.lintel, CULVERT.lintelD, mats.stone, x, MOAT.floor + CULVERT.h + CULVERT.lintel / 2, fz, 1);
    }
  }
}

export function buildFortificationRooms(group, mats) {
  culverts(group, mats);
  const { halfWidth: hw, topY } = TERRACE;
  const inner = hw - FORT_WALL_T;
  const south = TERRACE.halfDepth - FORT_WALL_T;
  const w = inner - STREET.westX;
  addBox(group, w, STREET.t, STREET.len, mats.path, inner - w / 2, topY + STREET.pavingTop + STREET.t / 2, south - STREET.len / 2, 6);
  for (const { z } of CHAMBER_CENTRES) {
    addHollowBlock(group, {
      x: inner - CHAMBER.w / 2, z, w: CHAMBER.w, d: CHAMBER.d, h: CHAMBER.h, baseY: topY, mat: mats.mudbrick,
      doors: [{ face: 'minX', at: z, ...DOOR }],
    });
    addBox(group, CHAMBER.w, 0.3, CHAMBER.d, mats.roof, inner - CHAMBER.w / 2, topY + CHAMBER.h + 0.15, z, 4).userData.roof = true;
  }
}
