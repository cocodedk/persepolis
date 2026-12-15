import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const tests = fs.readdirSync('tests')
  .filter((f) => f.endsWith('.test.mjs'))
  .map((f) => `tests/${f}`)
  .sort();
const steps = [
  ['scripts/validate-stairway.mjs'],
  ['--test', ...tests],
];
for (const args of steps) {
  const res = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (res.status !== 0) process.exit(res.status ?? 1);
}
