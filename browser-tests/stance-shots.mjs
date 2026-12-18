// Stills of every boss in his stance on the Play areas screen (Dec 17), and of a boss card in the pre-fight.
//   PORT=9377 node browser-tests/stance-shots.mjs <outDir> [areas 3,6,...] [w] [h] [touch] [CARD=1 the pre-fight too]
// Needs the page server on 8766 and headless Chrome (PORT, default 9333); BASE for another page server.
import { writeFileSync } from 'node:fs';
const [out, areas = '3,6,8,10,12,15,17,19,21,23,24,26,30', w = '1600', h = '900', touch] = process.argv.slice(2);
const PORT = process.env.PORT ?? 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const waiting = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) waiting.get(m.id)?.(m), waiting.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300));
};
const send = (method, params = {}) => new Promise((res) => (waiting.set(++n, res), ws.send(JSON.stringify({ id: n, method, params }))));
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result;
const still = async (name) => writeFileSync(`${out}/${name}.jpg`, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).result.data, 'base64'));
// Waits on drawn frames, not the clock: a headless tab nobody reads from stops drawing, and the stills catch fades halfway.
const settle = (ms) => run(`new Promise((r) => { const t0 = performance.now(); const f = () => (performance.now() - t0 < ${ms} ? requestAnimationFrame(f) : r()); f(); })`);
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +(process.env.DPR ?? 1), mobile: !!touch });
if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('parcade-campaign', JSON.stringify({ v: 17, done: 29, name: 'PARCORE', diff: 'medium', bagSeen: true, medals: {}, fresh: [] }));` });
await send('Page.navigate', { url: `${process.env.BASE ?? "http://127.0.0.1:8766"}/?nocache=${Date.now()}` });
await sleep(5000);
for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'j', code: 'KeyJ', windowsVirtualKeyCode: 74 });
await sleep(1200);
await run(`document.documentElement.classList.remove('gated'); document.getElementById('home-start').hidden = true; document.getElementById('hub-play').click()`);
await sleep(1500);
for (const a of areas.split(',')) {
  await run(`document.querySelectorAll('#ac-cards .ac-card')[${+a - 1}].click()`);
  await settle(2600);
  await still(`area-${a}`);
  if (process.env.CARD) {
    await run(`document.getElementById('trail-go').click()`);
    await settle(2600);
    await still(`card-${a}`);
    await run(`document.getElementById('pf-back').click()`);
    await settle(300);
  }
}
if (process.env.EVAL) console.log(JSON.stringify(await run(process.env.EVAL)));
console.log('errors:', errs.length ? errs : 'none');
await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {});
ws.close();
setTimeout(() => process.exit(0), 100);
