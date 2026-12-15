import { launchChrome } from './cdp.mjs';
const c = await launchChrome();
await c.wait(500);
await c.send('Page.reload', { ignoreCache: true });
for (let i = 0; i < 8; i++) {
  await c.wait(2000);
  const info = await c.evaluate("({ready: document.readyState, loading: document.getElementById('loading')?.className, pe: !!window.persepolis, canvas: !!document.querySelector('canvas')})");
  console.log(i, info, c.errors().length);
}
console.log('errors:', c.errors().slice(0,10));
console.log('persepolis:', await c.evaluate("window.persepolis ? {tools: window.persepolis.registeredTools, state: window.persepolis.state} : 'undefined'"));
await c.screenshot('screenshots/probe.png');
await c.close();
