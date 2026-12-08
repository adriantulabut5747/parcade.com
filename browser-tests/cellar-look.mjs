// Stills of the winery's cellar and tally room as you play them (for art passes).
//   node browser-tests/cellar-look.mjs <outDir> [prefix]
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
import { writeFileSync } from 'node:fs';
const [out, pre = 'look'] = process.argv.slice(2);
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
const send = (method, params = {}) => new Promise((res) => { const id = ++n; wait.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const hold = async (k, code, ms) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code }); await sleep(ms); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code }); };
const snap = async (name) => {
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  writeFileSync(`${out}/${pre}-${name}.jpg`, Buffer.from(shot.result.data, 'base64'));
  console.log(name);
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: Number(process.env.DPR || 1), mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&winery=1&at=room&nocache=${Date.now()}` });
for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena')); i++) await sleep(200);
await sleep(1500);
await hold('x', 'KeyX', 60);
await sleep(2400);
await snap('0-start');
await hold('d', 'KeyD', 1800);
await sleep(500);
await snap('1-mid');
await hold('d', 'KeyD', 2600);
await sleep(500);
await snap('2-wall');
await hold('a', 'KeyA', 4200);
await sleep(400);
await snap('3-arch');
await hold('a', 'KeyA', 900);
await sleep(1200);
await snap('4-room');
await hold('a', 'KeyA', 1200);
await sleep(600);
await snap('5-guards');
await sleep(2500);
await snap('6-fight');
console.log('new tally module:', await ev(`import('./tallyroom.js').then((m) => m.createTallyRoom.toString().includes('hitMan'))`));
for (let i = 0; i < 6; i++) {
  await hold('j', 'KeyJ', 60);
  await sleep(350);
}
await snap('7-shot');
await sleep(1500);
await snap('8-after');
if (errs.length) console.log('page errors:', errs);
ws.close();
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`);
