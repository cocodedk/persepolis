import { launchChrome } from './cdp.mjs';
const c = await launchChrome();
await c.wait(500);
await c.send('Page.reload', { ignoreCache: true });
await c.wait(9000);
console.log(c.errors().slice(0,10));
console.log(await c.evaluate("({pe:!!window.persepolis, loading: document.getElementById('loading')?.className})"));
await c.close();
