import { MONUMENTS, MONUMENT_BY_ID, listMonumentSummaries } from '../config/monuments.js';
import { SOURCE_NOTE } from '../config/constants.js';
import { HOUR_RANGE, hourPhase } from '../lib/sun.js';
import { walkHandlers, WALK_TOOL_DESC, WALK_TOOL_SCHEMAS } from './walkTools.js';

const VALID_IDS = MONUMENTS.map((m) => m.id);
const TOOL_NAMES = [
  'describe_scene',
  'list_monuments',
  'get_monument',
  'focus_monument',
  'set_hour',
  'set_display',
  'start_tour',
  'set_mode',
  'walk',
];

function unknownMonument(id) {
  return { ok: false, error: 'unknown_monument', validIds: VALID_IDS };
}

function invalidHour() {
  return { ok: false, error: 'invalid_hour', min: HOUR_RANGE.min, max: HOUR_RANGE.max };
}

export function createHandlers(controller) {
  return {
    ...walkHandlers(controller),
    describe_scene() {
      return {
        title: 'Pārsa — Persepolis before the fire',
        period: 'Spring 330 BCE',
        setting:
          'Ceremonial capital of the Achaemenid Empire at the foot of Kuh-e Rahmat, on the Marvdasht plain, shortly before Alexander of Macedon took and burned it.',
        monumentCount: MONUMENTS.length,
        monuments: MONUMENTS.map((m) => m.name),
        capabilities: [
          'focus_monument',
          'list_monuments',
          'get_monument',
          'set_hour',
          'set_display',
          'start_tour',
          'set_mode',
          'walk',
        ],
        caveat: SOURCE_NOTE,
      };
    },

    list_monuments() {
      return { count: MONUMENTS.length, monuments: listMonumentSummaries() };
    },

    get_monument(input) {
      const id = input && input.id;
      const m = typeof id === 'string' ? MONUMENT_BY_ID.get(id) : null;
      if (!m) return unknownMonument(id);
      return {
        ok: true,
        id: m.id,
        name: m.name,
        oldPersian: m.oldPersian,
        builtBy: m.builtBy,
        date: m.date,
        summary: m.summary,
        facts: [...m.facts],
        sources: [...m.sources],
      };
    },

    focus_monument(input) {
      const id = input && input.id;
      const m = typeof id === 'string' ? MONUMENT_BY_ID.get(id) : null;
      if (!m) return unknownMonument(id);
      const res = controller.focus(id);
      return {
        ok: true,
        selected: id,
        camera: { target: [...res.camera.target], position: [...res.camera.position] },
      };
    },

    set_hour(input) {
      const hour = input && input.hour;
      if (typeof hour !== 'number' || !Number.isFinite(hour) || hour < HOUR_RANGE.min || hour > HOUR_RANGE.max) {
        return invalidHour();
      }
      controller.setHour(hour);
      return { ok: true, hour, phase: hourPhase(hour) };
    },

    set_display(input) {
      const labels = input ? input.labels : undefined;
      const roofs = input ? input.roofs : undefined;
      const hasLabels = labels !== undefined;
      const hasRoofs = roofs !== undefined;
      if ((!hasLabels && !hasRoofs) || (hasLabels && typeof labels !== 'boolean') || (hasRoofs && typeof roofs !== 'boolean')) {
        return { ok: false, error: 'invalid_input' };
      }
      controller.setDisplay({ labels: hasLabels ? labels : undefined, roofs: hasRoofs ? roofs : undefined });
      const state = controller.getState();
      return { ok: true, labels: Boolean(state.labels), roofs: Boolean(state.roofs) };
    },

    start_tour(input) {
      const raw = input ? input.index : undefined;
      let index;
      if (raw === undefined) {
        const state = controller.getState();
        index = Number.isInteger(state.selectedIndex) ? state.selectedIndex : 0;
      } else if (!Number.isInteger(raw) || raw < 0 || raw > MONUMENTS.length - 1) {
        return { ok: false, error: 'invalid_index', min: 0, max: MONUMENTS.length - 1 };
      } else {
        index = raw;
      }
      const res = controller.startTour(index);
      return {
        ok: true,
        active: true,
        index: res.index,
        stop: { id: res.id, name: res.name },
      };
    },
  };
}

/** Tool descriptors for document.modelContext.registerTool. */
export function createTools(controller) {
  const handlers = createHandlers(controller);
  const desc = {
    describe_scene: 'Describe this 3D reconstruction of Persepolis and the actions available.',
    list_monuments: 'List the twelve monuments modelled at Persepolis with builder, date and one-line summary.',
    get_monument: 'Get detailed facts and sources for one monument by id.',
    focus_monument: 'Fly the 3D camera to a monument and open its information card.',
    set_hour: 'Set the time of day between 6 and 18 to change the sun and sky.',
    set_display: 'Show or hide monument labels and building roofs (cutaway view).',
    start_tour: 'Start or jump to a guided tour stop by index.',
    ...WALK_TOOL_DESC,
  };
  const schemas = {
    ...WALK_TOOL_SCHEMAS,
    describe_scene: {},
    list_monuments: {},
    get_monument: {
      type: 'object',
      properties: { id: { type: 'string', enum: VALID_IDS } },
      required: ['id'],
      additionalProperties: false,
    },
    focus_monument: {
      type: 'object',
      properties: { id: { type: 'string', enum: VALID_IDS } },
      required: ['id'],
      additionalProperties: false,
    },
    set_hour: {
      type: 'object',
      properties: { hour: { type: 'number', minimum: HOUR_RANGE.min, maximum: HOUR_RANGE.max } },
      required: ['hour'],
      additionalProperties: false,
    },
    set_display: {
      type: 'object',
      properties: { labels: { type: 'boolean' }, roofs: { type: 'boolean' } },
      additionalProperties: false,
    },
    start_tour: {
      type: 'object',
      properties: { index: { type: 'integer', minimum: 0, maximum: MONUMENTS.length - 1 } },
      additionalProperties: false,
    },
  };
  const emptySchema = { type: 'object', properties: {}, additionalProperties: false };
  return TOOL_NAMES.map((name) => ({
    name,
    description: desc[name],
    inputSchema: schemas[name] && Object.keys(schemas[name]).length ? schemas[name] : emptySchema,
    execute: async (args = {}) => handlers[name](args),
  }));
}

export function registerWebMCP(target, controller) {
  if (!target || typeof target.registerTool !== 'function') return [];
  const registered = [];
  for (const tool of createTools(controller)) {
    try {
      target.registerTool(tool);
      registered.push(tool.name);
    } catch (err) {
      console.warn(`WebMCP registration failed for ${tool.name}:`, err);
    }
  }
  return registered;
}

export { TOOL_NAMES };
