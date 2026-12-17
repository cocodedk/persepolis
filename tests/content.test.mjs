import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MONUMENTS, MONUMENT_BY_ID, listMonumentSummaries,
} from '../src/config/monuments.js';
import { SOURCE_NOTE, TERRACE, CAMERA, PLAN, ROMAN } from '../src/config/constants.js';
import { HOUR_RANGE, hourPhase, getSunConfig } from '../src/lib/sun.js';

const IDS = [
  'stairs', 'gate', 'apadana', 'unfinished-gate', 'hundred-columns', 'tripylon',
  'tachara', 'palace-h', 'hadish', 'treasury', 'harem', 'tombs',
];

test('twelve monuments exist in the documented tour order', () => {
  assert.equal(MONUMENTS.length, 12);
  assert.deepEqual(MONUMENTS.map((m) => m.id), IDS);
  assert.equal(listMonumentSummaries().length, 12);
  assert.deepEqual(listMonumentSummaries().map((m) => m.id), IDS);
  for (const id of IDS) assert.ok(MONUMENT_BY_ID.has(id), id);
  assert.equal(ROMAN.length, MONUMENTS.length);
});

test('every monument has complete card content and valid coordinates', () => {
  for (const m of MONUMENTS) {
    for (const key of ['name', 'oldPersian', 'builtBy', 'date', 'summary']) {
      assert.equal(typeof m[key], 'string', `${m.id}.${key}`);
      assert.ok(m[key].length > 3, `${m.id}.${key} non-empty`);
    }
    assert.ok(Array.isArray(m.facts) && m.facts.length >= 3, `${m.id}.facts`);
    assert.ok(Array.isArray(m.sources) && m.sources.length >= 1, `${m.id}.sources`);
    assert.ok(m.anchor.every(Number.isFinite) && m.anchor.length === 3, `${m.id}.anchor`);
    assert.ok(m.camera.target.every(Number.isFinite) && m.camera.position.every(Number.isFinite));
    assert.ok(m.camera.target.length === 3 && m.camera.position.length === 3);
  }
});

test('Great Stairway card reflects the four-flight 63+48 reconstruction', () => {
  const stairs = MONUMENT_BY_ID.get('stairs');
  assert.match(stairs.summary, /63 steps/);
  assert.match(stairs.summary, /48 steps/);
  assert.ok(stairs.facts.some((f) => /222/.test(f)));
  assert.ok(stairs.facts.some((f) => /recessed rectangular niche/.test(f)));
  assert.ok(!stairs.facts.some((f) => /lions goring bulls/.test(f)));
});

test('site constants and sun phases stay in documented ranges', () => {
  assert.equal(TERRACE.topY, 12);
  assert.deepEqual(PLAN.stairs, { x: -124, z: -152 });
  assert.equal(CAMERA.fov, 45);
  assert.ok(SOURCE_NOTE.includes('interpretive reconstruction'));
  assert.deepEqual(HOUR_RANGE, { min: 6, max: 18, default: 16.5 });
  assert.equal(hourPhase(6), 'Dawn');
  assert.equal(hourPhase(9), 'Morning');
  assert.equal(hourPhase(12), 'Midday');
  assert.equal(hourPhase(16.5), 'Afternoon');
  assert.equal(hourPhase(17.5), 'Golden evening');
  for (const h of [6, 9, 12, 15.5, 18]) {
    const cfg = getSunConfig(h);
    assert.ok(cfg.dir.isVector3 && Number.isFinite(cfg.dir.y));
    assert.ok(cfg.dir.y >= 0);
    assert.equal(cfg.phase, hourPhase(h));
  }
});
