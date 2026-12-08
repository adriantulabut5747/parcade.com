// Stills of Area 3's tally room (tally.js, tallyroom.js), for checking its pictures (docs/art-upgrade.md).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/tally-shots.mjs <outDir> [alive|dead]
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
const down = (k, code) => send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code });
const up = (k, code) => send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
const key = async (k, code) => {
  await down(k, code);
  await sleep(60);
  await up(k, code);
};
const hold = async (k, code, ms) => {
  await down(k, code);
  await sleep(ms);
  await up(k, code);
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
// The tally room (tallyroom.js): from the arch, in, the fight, after it. `dead` shoots Seddy in the save first (the lock instead of him).
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 3, name: 'Tester', diff: 'medium', met: [], medals: {}, spared: ${mode === 'dead' ? 'false' : 'true'} }))`);
await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&winery=1&at=room&nocache=${Date.now()}` });
await sleep(2500);
await key(' ', 'Space');
await sleep(800);
await snap('1-arch');
await hold('a', 'KeyA', 900);
await sleep(300);
await snap('2-in');
for (let i = 0; i < 10; i++) {
  await key('j', 'KeyJ');
  await sleep(260);
  if (i === 3) await snap('3-fight');
}
await sleep(1600);
await snap('4-after');
await sleep(2200);
await snap('5-call');
await hold('a', 'KeyA', 1700);
await sleep(300);
await snap('6-cart');
console.log(errs.length ? errs.join('\n') : 'no errors');
process.exit(0);
