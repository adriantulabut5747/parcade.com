// Stills of Area 1's new parts (Nov 16), for checking their pictures (docs/art-upgrade.md, docs/cutscenes.md).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/climb-shots.mjs <outDir> film <NAME+ms|J+ms> [...]   the climb at moments (J+ms: J at the hold, then ms later)
//   node browser-tests/climb-shots.mjs <outDir> road <part> <x,y|wait:ms> [...]   part 0 the snow, 1 the Mine (it starts on the rope)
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
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 6, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
if (mode === 'film') {
  const T = await ev(`import('./climb.js').then((m) => m.CLIMB_T)`);
  let k = 0;
  for (const mark of rest) {
    const [, name, plus] = mark.match(/^([A-Z_]*)\+?(-?\d*)$/) ?? [];
    const j = name === 'J';
    const ms = j ? T.HOLD : (name ? T[name] : 0) + Number(plus || 0);
    await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&climb=1${j ? '' : '&hold=1'}&at=${Math.round(ms)}&nocache=${Date.now()}` });
    for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
    await sleep(400);
    await key('x', 'KeyX');
    await sleep(2200);
    if (j) {
      await key('j', 'KeyJ');
      await sleep(Number(plus || 0));
    }
    await snap(`film-${k++}-${mark.replace('+', '_')}`);
  }
} else {
  const part = Number(rest[0]);
  await send('Page.navigate', { url: 'http://127.0.0.1:8766/?campaign=1&nocache=' + Date.now() });
  for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
  await sleep(800);
  await ev(`__arena.startStop(0, ${part})`);
  await sleep(2500);
  let k = 0;
  for (const s of rest.slice(1)) {
    if (s.startsWith('wait:')) {
      await sleep(Number(s.slice(5)));
      await snap(`road${part}-${k++}-wait`);
      continue;
    }
    const [x, y] = s.split(',').map(Number);
    await ev(`__arena.room().send(JSON.stringify({ tp: [${x}, ${y}] }))`);
    await sleep(1800);
    await snap(`road${part}-${k++}-${x}`);
  }
}
console.log('errors:', errs.length ? errs : 'none');
ws.close();
process.exit(0);
