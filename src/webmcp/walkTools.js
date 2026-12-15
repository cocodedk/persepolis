import { WALK, VIEW_MODES, MODE } from '../config/constants.js';

const okNum = (v, max) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= max;

/** Handlers, descriptions and schemas for the two walk-mode WebMCP tools. */
export function walkHandlers(controller) {
  return {
    set_mode(input) {
      const mode = input && input.mode;
      if (!VIEW_MODES.includes(mode)) return { ok: false, error: 'invalid_mode', validModes: [...VIEW_MODES] };
      controller.setMode(mode);
      return { ok: true, mode: controller.getState().mode };
    },

    walk(input) {
      const forward = input ? input.forward : undefined;
      const turn = input && input.turn !== undefined ? input.turn : 0;
      if (!okNum(forward, WALK.toolMaxForward) || !okNum(turn, WALK.toolMaxTurn)) {
        return { ok: false, error: 'invalid_input', maxForward: WALK.toolMaxForward, maxTurn: WALK.toolMaxTurn };
      }
      if (controller.getState().mode !== MODE.walk) return { ok: false, error: 'not_walking' };
      const res = controller.walk(forward, turn);
      return {
        ok: true,
        moved: res.moved,
        blocked: res.blocked,
        position: [...res.position],
        heading: res.heading,
      };
    },
  };
}

export const WALK_TOOL_DESC = {
  set_mode: 'Switch between the aerial view ("fly") and walking on the ground at eye height ("walk").',
  walk: 'While walking, turn by the given degrees (positive turns right), then walk the given metres (negative walks back); walls and columns stop you.',
};

export const WALK_TOOL_SCHEMAS = {
  set_mode: {
    type: 'object',
    properties: { mode: { type: 'string', enum: [...VIEW_MODES] } },
    required: ['mode'],
    additionalProperties: false,
  },
  walk: {
    type: 'object',
    properties: {
      forward: { type: 'number', minimum: -WALK.toolMaxForward, maximum: WALK.toolMaxForward },
      turn: { type: 'number', minimum: -WALK.toolMaxTurn, maximum: WALK.toolMaxTurn },
    },
    required: ['forward'],
    additionalProperties: false,
  },
};
