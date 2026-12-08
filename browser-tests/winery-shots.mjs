// Stills of Area 2's winery (winery.js), for checking its pictures (docs/art-upgrade.md, docs/cutscenes.md).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/winery-shots.mjs <outDir> stair NAME+ms [...]   the stair film held at moments (WINERY_T names)
//   node browser-tests/winery-shots.mjs <outDir> cellar                 the cellar played: in, along, the charges, clear, the blast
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
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 7, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
const open = async (q) => {
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&winery=1${q}&nocache=${Date.now()}` });
  for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
  await sleep(1500);
  await key('x', 'KeyX');
};
if (mode === 'top') {
  // The top floor out of the vent (Nov 28): in, walked to the rail, then the rope from S held.
  await open('');
  await sleep(1800);
  await snap('top-0-in');
  await hold('d', 'KeyD', 1600);
  await sleep(500);
  await snap('top-1-rail');
  await key('j', 'KeyJ');
  await sleep(700);
  await snap('top-2-step');
  // The rope from its start, then down it.
  const T = await ev(`import('./winery.js').then((m) => m.WINERY_T)`);
  await open(`&at=${T.END}`);
  await sleep(1800);
  await snap('rope-0');
  for (let i = 1; i <= 5; i++) {
    await hold('s', 'KeyS', 1800);
    await sleep(300);
    await snap(`rope-${i}`);
  }
} else if (mode === 'vent') {
  // The hotel's vent from the lift (Nov 28): J at the lobby, the rip, the crawl, the peek onto the winery's top floor, the kick, out.
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&vent=lift&nocache=${Date.now()}` });
  for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
  await sleep(1500);
  await key('x', 'KeyX');
  for (let i = 0; i < 12; i++) {
    await sleep(900);
    await key('j', 'KeyJ');
  }
  await sleep(3000);
  await hold('d', 'KeyD', 9000);
  await snap('vent-0-grille');
  await sleep(2500);
  await snap('vent-1-peek');
  await sleep(2600);
  await snap('vent-2-ask');
  await key('j', 'KeyJ');
  for (let i = 3; i < 9; i++) {
    await sleep(800);
    await snap(`vent-${i}-out`);
  }
} else if (mode === 'seq') {
  // The film running from a moment (WINERY_T name+ms), a still every `every` ms: seq NAME+ms count every
  const T = await ev(`import('./winery.js').then((m) => m.WINERY_T)`);
  const [mark, count = '8', every = '400'] = rest;
  const [, name, plus] = mark.match(/^([A-Z_0-9]*)\+?(-?\d*)$/) ?? [];
  await open(`&at=${Math.round((name ? T[name] : 0) + Number(plus || 0))}`);
  for (let i = 0; i < Number(count); i++) {
    await sleep(Number(every));
    await snap(`seq-${String(i).padStart(2, '0')}`);
  }
} else if (mode === 'stair') {
  const T = await ev(`import('./winery.js').then((m) => m.WINERY_T)`);
  let k = 0;
  for (const mark of rest) {
    const [, name, plus] = mark.match(/^([A-Z_0-9]*)\+?(-?\d*)$/) ?? [];
    const ms = (name ? T[name] : 0) + Number(plus || 0);
    await open(`&hold=1&at=${Math.round(ms)}`);
    await sleep(2400);
    await snap(`stair-${k++}-${mark.replace('+', '_')}`);
  }
} else {
  const T = await ev(`import('./winery.js').then((m) => m.WINERY_T)`);
  await open('&at=room');
  await sleep(2600);
  await snap('cellar-0-in');
  await hold('d', 'KeyD', 1500);
  await sleep(500);
  await snap('cellar-1-along');
  await hold('d', 'KeyD', 1700);
  await sleep(500);
  await snap('cellar-2-table');
  await hold('d', 'KeyD', 1900);
  await sleep(500);
  await snap('cellar-3-bins');
  await hold('d', 'KeyD', 2400);
  await sleep(600);
  await snap('cellar-4-wall');
  await key('j', 'KeyJ');
  await sleep(1000);
  await snap('cellar-5-set');
  await sleep(2600);
  await hold('a', 'KeyA', 2600);
  await sleep(500);
  await snap('cellar-6-clear');
  await key('j', 'KeyJ');
  await sleep(900);
  await snap('cellar-7-face');
  await sleep(800);
  await snap('cellar-8-det');
  await sleep(900);
  await snap('cellar-9-wide');
  await sleep(1450);
  await snap('cellar-10-boom');
  await sleep(1600);
  await snap('cellar-11-slow');
  await sleep(2600);
  await snap('cellar-12-settle');
  await sleep(2200);
  await snap('cellar-13-walk');
}
if (errs.length) console.log('page errors:', errs);
ws.close();
