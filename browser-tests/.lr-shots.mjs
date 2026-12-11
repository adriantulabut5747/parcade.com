// Screenshots of a road at a few spots, for art passes (docs/art-upgrade.md).
// Needs the page server on 8766 and headless Chrome on 9333 (see CLAUDE.md, Gotchas).
//   node browser-tests/area-shots.mjs <outDir> "<road name start>" x,y [x,y ...]
//   node browser-tests/area-shots.mjs E:/claude-tmp/shots "Ken" 3900,350 5250,150
// Each spot teleports you there (the dev teleport, `{tp}`), waits for the camera, and saves <outDir>/shot-<i>-<x>.jpg at 1600x900.
import { writeFileSync } from 'node:fs';
const [out, name, ...spots] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch('http://127.0.0.1:9341/json/new?about:blank', { method: 'PUT' })).json();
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
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: +(process.env.DPR ?? 1), mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?campaign=1&nocache=' + Date.now() });
for (let i = 0; i < 300 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
await sleep(5000);
for (let i = 0; i < 300 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
await sleep(800);
// IDX: a stop's index, for roads that share a name (Area 1's are all "The Drop").
const idx = process.env.IDX ? +process.env.IDX : await ev(`import('./campaign.js').then(m => m.STOPS.findIndex(s => s.road?.name?.startsWith(${JSON.stringify(name)})))`);
if (idx < 0) throw new Error('no road starting with ' + name);
await ev(`__arena.startStop(${idx}${process.env.PART ? "," + process.env.PART : ""})`);
await sleep(2500);
// EVAL="js" runs in the page after the road starts (e.g. a state switch for one still).
if (process.env.EVAL) await ev(process.env.EVAL);
let k = 0;
for (const s of spots) {
  const [x, y] = s.split(',').map(Number);
  await ev(`__arena.room().send(JSON.stringify({ tp: [${x}, ${y}] }))`);
  // WAIT: ms after the teleport (default 1800), for catching something mid-move.
  await sleep(+(process.env.WAIT ?? 1800));
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
  writeFileSync(`${out}/shot-${k++}-${x}${process.env.WAIT ? '-' + process.env.WAIT : ''}.jpg`, Buffer.from(shot.result.data, 'base64'));
}
console.log('errors:', errs.length ? errs : 'none');
ws.close();
process.exit(0);
