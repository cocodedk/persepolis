import { launchChrome } from './cdp.mjs';

const HIDE_UI = `
  document.getElementById('enterBtn')?.click();
  document.body.classList.remove('intro-open');
  for (const sel of ['[data-sx~="topbar"]', '#rail', '#infoPanel', '[data-sx~="bottombar"]', '#labels', '#intro', '#loading']) {
    const el = document.querySelector(sel);
    if (el) el.style.display = 'none';
  }
  window.persepolis.controller.setDisplay({ labels: false });
`;

const APPLY_PRESET = (name) => `(async () => {
  const s = window.persepolis.stage;
  const p = window.persepolis.world.stairway.userData.cameraPresets['${name}'];
  const T = await import('/vendor/three.module.js');
  if (p.orthographic) {
    const aspect = window.innerWidth / window.innerHeight;
    const cam = new T.OrthographicCamera(
      -p.viewHeight * aspect / 2, p.viewHeight * aspect / 2,
      p.viewHeight / 2, -p.viewHeight / 2, p.near, p.far
    );
    cam.position.set(...p.position);
    cam.up.set(...p.up);
    cam.lookAt(...p.target);
    cam.updateProjectionMatrix();
    s._persp = s._persp || s.camera;
    s.camera = cam;
  } else {
    if (s._persp) { s.camera = s._persp; s._persp = null; }
    s.camera.fov = p.fov || 45;
    s.camera.updateProjectionMatrix();
    s.camera.position.set(...p.position);
    s.controls.target.set(...p.target);
    s.controls.enabled = false;
    s.camera.lookAt(...p.target);
    s.controls.update();
  }
})()`;

async function waitReady(c) {
  for (let i = 0; i < 50; i++) {
    await c.wait(400);
    const ok = await c.evaluate(
      "!!window.persepolis && document.getElementById('loading')?.dataset.ready === 'true'"
    );
    if (ok) break;
  }
  await c.evaluate(HIDE_UI);
  await c.wait(2200);
}

const ORDER = [
  ['orthographic-top', 'stairway-01-orthographic-top.png'],
  ['western-frontal', 'stairway-02-western-frontal.png'],
  ['northwestern-aerial', 'stairway-03-northwestern-aerial.png'],
  ['southwestern-aerial', 'stairway-04-southwestern-aerial.png'],
  ['ground-visitor', 'stairway-05-ground-visitor.png'],
  ['upper-landing-west', 'stairway-06-upper-landing-west.png'],
];

const c = await launchChrome({ width: 1440, height: 900 });
await c.send('Page.reload', { ignoreCache: true });
await waitReady(c);
for (const [preset, file] of ORDER) {
  await c.evaluate(APPLY_PRESET(preset));
  await c.wait(350);
  await c.screenshot(`screenshots/${file}`);
}
console.log('reference errors:', c.errors().slice(0, 8));
await c.send('Page.navigate', { url: 'http://127.0.0.1:4173/?stairDebug=1' });
await c.wait(1200);
await waitReady(c);
for (const [preset, file] of [
  ['orthographic-top', 'stairway-debug-01-orthographic-top.png'],
  ['southwestern-aerial', 'stairway-debug-02-southwestern-aerial.png'],
  ['ground-visitor', 'stairway-debug-03-ground-visitor.png'],
]) {
  await c.evaluate(APPLY_PRESET(preset));
  await c.wait(350);
  await c.screenshot(`screenshots/${file}`);
}
console.log('debug errors:', c.errors().slice(0, 8));
await c.close();
