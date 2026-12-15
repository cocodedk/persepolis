import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TAU, clamp, lerp, smoothstep, easeInOutCubic, easeOutCubic,
  seededRng, pick, formatHour,
} from '../src/lib/math.js';

test('math constants and interpolation helpers behave at their bounds', () => {
  assert.ok(Math.abs(TAU - Math.PI * 2) < 1e-12);
  assert.equal(clamp(-2, 0, 1), 0);
  assert.equal(clamp(2, 0, 1), 1);
  assert.equal(clamp(0.5, 0, 1), 0.5);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(smoothstep(0, 10, 0), 0);
  assert.equal(smoothstep(0, 10, 10), 1);
  assert.equal(smoothstep(0, 10, 5), 0.5);
  assert.ok(smoothstep(0, 10, 6) > 0.5);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(1), 1);
  assert.ok(Math.abs(easeInOutCubic(0.5) - 0.5) < 1e-9);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
});

test('seededRng is deterministic and pick returns array members', () => {
  const a = seededRng(42);
  const b = seededRng(42);
  const seqA = Array.from({ length: 8 }, () => a());
  const seqB = Array.from({ length: 8 }, () => b());
  assert.deepEqual(seqA, seqB);
  for (const v of seqA) assert.ok(v >= 0 && v < 1);
  const arr = ['x', 'y', 'z'];
  const r = seededRng(7);
  for (let i = 0; i < 20; i++) assert.ok(arr.includes(pick(r, arr)));
});

test('formatHour pads and rolls minutes over cleanly', () => {
  assert.equal(formatHour(6), '06:00');
  assert.equal(formatHour(16.5), '16:30');
  assert.equal(formatHour(12.25), '12:15');
  assert.equal(formatHour(16.999), '17:00');
  assert.equal(formatHour(18), '18:00');
});
