// Renders public/og.png (1200×630): the terrace at evening with the title laid over it.
// Run with this checkout's dev server up: `npx vite --port 4174`, then `node scripts/og-render.mjs 4174`.
// Then shrink it to 256 colours (about 200 KB): python3 -c "from PIL import Image; Image.open('public/og.png').convert('RGB').quantize(256).save('public/og.png', optimize=True)"
import { launchChrome } from './cdp.mjs';

const OG = { width: 1200, height: 630 };
const DEV_PORT = Number(process.argv[2] ?? 4173);
const CDP_PORT = 9334;
const EVENING_HOUR = 17;
const SETTLE_MS = 3000;
const OVERLAY_MS = 300;
const OUT = 'public/og.png';

const c = await launchChrome({ port: CDP_PORT, ...OG, url: `http://127.0.0.1:${DEV_PORT}/` });
await c.waitReady();
await c.evaluate("document.getElementById('enterBtn').click()");
await c.wait(SETTLE_MS);
await c.evaluate(`(() => {
  const ctl = window.persepolis.controller;
  ctl.setHour(${EVENING_HOUR});
  ctl.setDisplay({ labels: false });
})()`);
await c.wait(SETTLE_MS);
await c.evaluate(`(() => {
  for (const el of document.body.children) if (el.id !== 'scene') el.style.display = 'none';
  const card = document.createElement('div');
  card.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:48px 64px 44px;' +
    'background:linear-gradient(transparent,rgba(14,12,9,.88) 45%);color:#f3e7cc;font-family:Georgia,serif';
  card.innerHTML = '<div style="font-size:84px;line-height:1;color:#d4ae5f">Pārsa</div>' +
    '<div style="font-size:36px;margin-top:10px">Persepolis before the fire · spring 330 BCE</div>' +
    '<div style="font-size:22px;margin-top:14px;opacity:.75">An interactive 3D reconstruction · persepolis.cocode.dk</div>';
  document.body.appendChild(card);
})()`);
await c.wait(OVERLAY_MS);
await c.screenshot(OUT);
console.log('errors:', c.errors().slice(0, 5));
await c.close();
