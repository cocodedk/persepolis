import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const READY_POLLS = 60;
const READY_POLL_MS = 500;
const READY_EXPR = "!!window.persepolis && document.getElementById('loading')?.dataset.ready === 'true'";

export async function launchChrome({ port = 9333, width = 1440, height = 900, url = 'http://127.0.0.1:4173/' } = {}) {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const profile = path.join(root, '.chrome-profile');
  fs.mkdirSync(profile, { recursive: true });
  const args = [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    `--window-size=${width},${height}`, '--hide-scrollbars',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--enable-webgl', '--disable-background-networking', '--no-first-run',
    '--disable-extensions', url,
  ];
  const child = spawn('google-chrome', args, { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
  function killTree() {
    try { process.kill(-child.pid, 'SIGKILL'); } catch {}
    try { child.kill('SIGKILL'); } catch {}
  }
  process.once('exit', killTree);
  process.once('SIGINT', () => { killTree(); process.exit(130); });
  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d.toString().slice(0, 4000); });
  const origin = new URL(url).origin;
  let target = null;
  for (let i = 0; i < 80; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === 'page' && t.url.startsWith(origin));
      if (target) break;
    } catch {}
  }
  if (!target) {
    killTree();
    throw new Error('Chrome did not expose a page target:\n' + stderr);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  let nextId = 1;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  });
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  async function evaluate(expression, awaitPromise = true) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
    if (res.exceptionDetails) throw new Error('Eval exception: ' + JSON.stringify(res.exceptionDetails));
    return res.result.value;
  }
  async function screenshot(file) {
    const res = await send('Page.captureScreenshot', { format: 'png' });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(res.data, 'base64'));
    return file;
  }
  async function wait(ms) { await new Promise((r) => setTimeout(r, ms)); }
  /** Waits until the intro marks the scene loaded; throws if it never does. */
  async function waitReady() {
    for (let i = 0; i < READY_POLLS; i++) {
      await wait(READY_POLL_MS);
      if (await evaluate(READY_EXPR)) return;
    }
    throw new Error('Scene never became ready');
  }
  function errors() {
    const out = [];
    for (const e of events) {
      if (e.method === 'Runtime.exceptionThrown') out.push('EXCEPTION: ' + (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text));
      if (e.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(e.params.type)) out.push(`CONSOLE.${e.params.type}: ` + e.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      if (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) out.push(`LOG.${e.params.entry.level}: ${e.params.entry.text}`);
    }
    return out;
  }
  async function close() {
    try { ws.close(); } catch {}
    killTree();
  }
  return { send, evaluate, screenshot, wait, waitReady, errors, events, close, child };
}
