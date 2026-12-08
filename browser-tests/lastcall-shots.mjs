// Stills of Area 3's "Last Call" (lastcall.js, speakeasy.js), for checking its pictures (docs/art-upgrade.md, docs/cutscenes.md).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/lastcall-shots.mjs <outDir> arena                    the fight's room in Practice (map 16)
//   node browser-tests/lastcall-shots.mjs <outDir> <film> ms [ms ...]       behind | through | chase | ledge | chair, real ms after the start
import { writeFileSync } from 'node:fs';
const [out, mode, ...rest] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const wait = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) wait.get(m.id)?.(m), wait.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 400));
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++n;
    wait.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result.result.value;
};
const key = async (k, code) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code });
  await sleep(60);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
};
const snap = async (name) => {
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(`${out}/${name}.jpg`, Buffer.from(shot.result.data, 'base64'));
  console.log(name);
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 9, done: 3, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
if (mode === 'arena') {
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?bots=1&level=easy&map=16&nocache=${Date.now()}` });
  await sleep(4000);
  await key('j', 'KeyJ');
  await sleep(5000);
  await snap('arena');
  await sleep(3000);
  await snap('arena2');
} else {
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&lastcall=${mode}&nocache=${Date.now()}` });
  await sleep(2500);
  await key('x', 'KeyX');
  const t0 = Date.now();
  for (const ms of rest.map(Number)) {
    await sleep(Math.max(0, t0 + ms - Date.now()));
    await snap(`${mode}-${ms}`);
  }
}
if (errs.length) console.log('errors:', errs);
ws.close();
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
