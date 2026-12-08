// Stills from the opening film "The Drop" at chosen moments, for checking its pictures (docs/art-upgrade.md, docs/cutscenes.md).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/drop-shots.mjs <outDir> <ms|NAME+ms> [...]      e.g. 1500 GEAR+1200 DIVE+400
// Each one loads the page fresh with ?drop=1&at=<ms>, presses a key so the film starts, and saves <outDir>/drop-<i>.jpg at 1600x900.
import { writeFileSync } from 'node:fs';
const [out, ...marks] = process.argv.slice(2);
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
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300));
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
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 4, done: 0, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
const T = await ev(`import('./drop.js').then((m) => m.DROP_T)`);
let k = 0;
for (const mark of marks) {
  const [, name, plus] = mark.match(/^([A-Z]*)\+?(-?\d*)$/) ?? [];
  const ms = (name ? T[name] : 0) + Number(plus || 0);
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&drop=1&hold=1&at=${Math.round(ms)}&nocache=${Date.now()}` });
  for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
  await sleep(400);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'x', code: 'KeyX' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'x', code: 'KeyX' });
  await sleep(Number(process.env.WAIT || 1500));
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(`${out}/drop-${k++}.jpg`, Buffer.from(shot.result.data, 'base64'));
  console.log(k - 1, mark, Math.round(ms));
}
console.log('errors:', errs.length ? errs : 'none');
ws.close();
process.exit(0);
