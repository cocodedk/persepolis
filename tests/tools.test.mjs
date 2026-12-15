import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandlers, createTools, registerWebMCP, TOOL_NAMES } from '../src/webmcp/tools.js';
import { MONUMENTS } from '../src/config/monuments.js';

function mockController() {
  const state = {
    selectedId: null, tourIndex: -1, tourActive: false,
    hour: 16.5, labels: true, roofs: true, mode: 'fly',
  };
  return {
    focus(id) {
      const m = MONUMENTS.find((x) => x.id === id);
      state.selectedId = id;
      return { camera: m.camera };
    },
    setHour(h) { state.hour = h; },
    setDisplay(patch) {
      if (patch.labels !== undefined) state.labels = patch.labels;
      if (patch.roofs !== undefined) state.roofs = patch.roofs;
    },
    getState() { return { ...state, selectedIndex: state.tourIndex }; },
    setMode(mode) { state.mode = mode; },
    walk(forward, turn) {
      return { moved: Math.abs(forward), blocked: false, position: [1, 2, 3], heading: turn };
    },
    startTour(index) {
      const m = MONUMENTS[index];
      state.tourIndex = index;
      state.selectedId = m.id;
      state.tourActive = true;
      return { index, id: m.id, name: m.name };
    },
  };
}

test('tool catalogue exposes the nine WebMCP tools with closed schemas', () => {
  const tools = createTools(mockController());
  assert.deepEqual(tools.map((t) => t.name), TOOL_NAMES);
  assert.equal(tools.length, 9);
  for (const t of tools) {
    assert.ok(t.description.length > 10);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.inputSchema.additionalProperties, false);
  }
  const describe = tools.find((t) => t.name === 'describe_scene');
  assert.deepEqual(describe.inputSchema.properties, {});
});

test('describe_scene and list_monuments return complete closed payloads', async () => {
  const h = createHandlers(mockController());
  const d = h.describe_scene();
  assert.equal(d.monumentCount, 12);
  assert.equal(d.monuments.length, 12);
  assert.equal(d.period, 'Spring 330 BCE');
  assert.ok(Array.isArray(d.capabilities) && d.capabilities.length >= 6);
  assert.ok(d.caveat.includes('interpretive reconstruction'));
  const l = h.list_monuments();
  assert.equal(l.count, 12);
  assert.deepEqual(l.monuments.map((m) => m.id), MONUMENTS.map((m) => m.id));
  assert.ok(l.monuments[0].summary.length > 10);
});

test('get_monument returns details or a closed unknown_monument error', () => {
  const h = createHandlers(mockController());
  const ok = h.get_monument({ id: 'stairs' });
  assert.equal(ok.ok, true);
  assert.equal(ok.name, 'Great Stairway');
  assert.ok(Array.isArray(ok.facts) && ok.facts.length >= 3);
  assert.ok(Array.isArray(ok.sources));
  assert.deepEqual(ok.sources, [...ok.sources]);
  const bad = h.get_monument({ id: 'not-a-thing' });
  assert.equal(bad.ok, false);
  assert.equal(bad.error, 'unknown_monument');
  assert.equal(bad.validIds.length, 12);
  assert.deepEqual(h.get_monument(null), bad);
});

test('focus_monument validates ids and returns the camera preset', () => {
  const ctrl = mockController();
  const h = createHandlers(ctrl);
  const res = h.focus_monument({ id: 'gate' });
  assert.deepEqual(res, {
    ok: true, selected: 'gate',
    camera: { target: [-112, 22, -150], position: [-192, 35, -222] },
  });
  assert.equal(ctrl.getState().selectedId, 'gate');
  assert.equal(h.focus_monument({ id: 'x' }).error, 'unknown_monument');
});

test('set_hour and set_display validate input and mutate view state', () => {
  const ctrl = mockController();
  const h = createHandlers(ctrl);
  assert.deepEqual(h.set_hour({ hour: 12 }), { ok: true, hour: 12, phase: 'Midday' });
  assert.equal(ctrl.getState().hour, 12);
  for (const bad of [{ hour: 5.9 }, { hour: 18.1 }, { hour: '12' }, {}]) {
    assert.deepEqual(h.set_hour(bad), { ok: false, error: 'invalid_hour', min: 6, max: 18 });
  }
  assert.deepEqual(h.set_display({ roofs: false }), { ok: true, labels: true, roofs: false });
  assert.deepEqual(h.set_display({ labels: false, roofs: true }), { ok: true, labels: false, roofs: true });
  assert.equal(h.set_display({}).error, 'invalid_input');
  assert.equal(h.set_display({ labels: 'no' }).error, 'invalid_input');
});

test('start_tour validates index, defaults to current stop and mutates tour state', () => {
  const ctrl = mockController();
  const h = createHandlers(ctrl);
  assert.deepEqual(h.start_tour({ index: 4 }), {
    ok: true, active: true, index: 4,
    stop: { id: 'hundred-columns', name: 'Hall of 100 Columns' },
  });
  assert.deepEqual(h.start_tour({}), {
    ok: true, active: true, index: 4,
    stop: { id: 'hundred-columns', name: 'Hall of 100 Columns' },
  });
  assert.equal(h.start_tour({ index: 12 }).error, 'invalid_index');
  assert.equal(h.start_tour({ index: -1 }).error, 'invalid_index');
  assert.equal(h.start_tour({ index: 1.5 }).error, 'invalid_index');
});

test('registerWebMCP guards missing targets and registers when available', () => {
  assert.deepEqual(registerWebMCP(null, mockController()), []);
  assert.deepEqual(registerWebMCP({}, mockController()), []);
  const registered = [];
  const api = { registerTool: (tool) => registered.push(tool) };
  const names = registerWebMCP(api, mockController());
  assert.deepEqual(names, TOOL_NAMES);
  assert.equal(registered.length, 9);
  assert.equal(names.includes('describe_scene'), true);
});

test('set_mode and walk validate input and need walk mode', () => {
  const h = createHandlers(mockController());
  assert.deepEqual(h.set_mode({ mode: 'swim' }), { ok: false, error: 'invalid_mode', validModes: ['fly', 'walk'] });
  assert.deepEqual(h.walk({ forward: 5 }), { ok: false, error: 'not_walking' });
  assert.equal(h.walk({ forward: 'far' }).error, 'invalid_input');
  assert.equal(h.walk({ forward: 1, turn: 999 }).error, 'invalid_input');
  assert.deepEqual(h.set_mode({ mode: 'walk' }), { ok: true, mode: 'walk' });
  assert.deepEqual(h.walk({ forward: 5, turn: 90 }), {
    ok: true, moved: 5, blocked: false, position: [1, 2, 3], heading: 90,
  });
});
