// Stills of a campaign film at moments, with keys pressed on the way (Nov 27: the dinner film, the climb's dodge and the sign's fall).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/film-keys-shots.mjs <outDir> "<query>" <step> [...]
//   a step is shot:<ms> (wait, then a still), key:<code> (KeyJ, ShiftLeft, Space...), hold:<code>:<ms>, or wait:<ms>
//   node browser-tests/film-keys-shots.mjs E:/tmp "campaign=1&lastcall=dinner" shot:1500 shot:4000 shot:10000
import { writeFileSync } from 'node:fs';
const [out, query, ...steps] = process.argv.slice(2);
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
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const KEYS = { KeyJ: 'j', KeyX: 'x', Space: ' ', ShiftLeft: 'Shift', KeyD: 'd', KeyA: 'a' };
const key = async (code, hold = 60) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: KEYS[code] ?? code, code });
  await sleep(hold);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: KEYS[code] ?? code, code });
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&nocache=${Date.now()}` });
for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena')); i++) await sleep(200);
await sleep(500);
await key('KeyX');
const t0 = Date.now();
let k = 0;
for (const s of steps) {
  const [kind, v] = s.split(':');
  if (kind === 'wait') await sleep(Number(v));
  else if (kind === 'key') await key(v);
  else if (kind === 'hold') await key(v, Number(s.split(':')[2]));
  else if (kind === 'shot') {
    await sleep(Math.max(0, Number(v) - (Date.now() - t0)));
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    writeFileSync(`${out}/shot-${k++}-${v}.jpg`, Buffer.from(shot.result.data, 'base64'));
    console.log('shot', v);
  }
}
console.log('errors:', errs.length ? errs : 'none');
ws.close();
process.exit(0);
