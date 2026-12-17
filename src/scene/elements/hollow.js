import { addWallWithOpenings } from './architecture.js';

const WALL_T = 0.9;

/**
 * A rectangular block built as four walls, so its doorways open into a room.
 * `doors` cut the walls: `{ face: 'minX' | 'maxX' | 'minZ' | 'maxZ', at, width, height }`,
 * where `at` is the doorway centre along that wall (world x for z faces, world z for x faces).
 */
export function addHollowBlock(parent, { x, z, w, d, h, baseY, mat, doors = [], tile = 4 }) {
  const cuts = (face) => doors.filter((o) => o.face === face).map((o) => ({ center: o.at, width: o.width, height: o.height }));
  const common = { thickness: WALL_T, height: h, baseY, mat, tile };
  for (const [face, sign] of [['minZ', -1], ['maxZ', 1]]) {
    addWallWithOpenings(parent, {
      ...common, axis: 'x', fixed: z + sign * (d / 2 - WALL_T / 2),
      from: x - w / 2, to: x + w / 2, openings: cuts(face),
    });
  }
  for (const [face, sign] of [['minX', -1], ['maxX', 1]]) {
    addWallWithOpenings(parent, {
      ...common, axis: 'z', fixed: x + sign * (w / 2 - WALL_T / 2),
      from: z - d / 2 + WALL_T, to: z + d / 2 - WALL_T, openings: cuts(face),
    });
  }
}
