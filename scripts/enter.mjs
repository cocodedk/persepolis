import { launchChrome } from './cdp.mjs';
const c = await launchChrome();
await c.wait(400);
await c.send('Page.reload', { ignoreCache: true });
for (let i = 0; i < 50; i++) {
  await c.wait(500);
  const ok = await c.evaluate("!!window.persepolis && document.getElementById('loading')?.classList.contains('done')");
  if (ok) break;
}
await c.evaluate("document.getElementById('enterBtn').click()");
await c.wait(2600);
await c.screenshot('screenshots/02-overview.png');
for (const id of ['stairs','gate','apadana','hundred-columns','tripylon','tachara','hadish','treasury','harem','tombs']) {
  await c.evaluate(`window.persepolis.controller.focus('${id}')`);
  await c.wait(1200);
  await c.screenshot(`screenshots/stop-${id}.png`);
}
console.log('errors:', c.errors().slice(0, 8));
console.log('info:', JSON.stringify(await c.evaluate("({render: window.persepolis.stage.renderer.info.render, mem: window.persepolis.stage.renderer.info.memory})")));
await c.close();
