import { createGreatStairway } from '../src/scene/great-stairway/create.js';
import { validateGreatStairway } from '../src/scene/great-stairway/validate.js';

const CASES = [
  {
    name: 'historical-default (12.00 m datum)',
    options: {},
    validate: {},
  },
  {
    name: 'project-integrated (12.16 m walkable terrace surface)',
    options: {
      terraceHeight: 12.16, terraceEdgeX: -150, terraceFloorEdgeX: -149.5, centerZ: -152,
    },
    validate: { terraceHeight: 12.16 },
  },
];

let failed = 0;
for (const c of CASES) {
  const group = createGreatStairway(c.options);
  const report = validateGreatStairway(group, c.validate);
  console.log(`\n${c.name}: ${report.ok ? 'PASS' : 'FAIL'}`);
  for (const check of report.checks) {
    if (!check.passed) failed++;
    console.log(`  [${check.passed ? 'PASS' : 'FAIL'}] ${check.id}${check.detail ? ` — ${check.detail}` : ''}`);
  }
  console.log(`  summary: ${JSON.stringify(report.summary)}`);
}
if (failed > 0) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll Great Stairway geometry checks passed.');
