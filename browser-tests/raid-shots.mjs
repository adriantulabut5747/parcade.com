// Stills of Area 4's raid (raid.js) at exact moments, held: `node browser-tests/raid-shots.mjs <outDir> ms [ms ...]`.
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas). Uses the film's dev seek (`&at=ms&hold=1`).
import { writeFileSync } from 'node:fs';
const [out, ...rest] = process.argv.slice(2);
const PART = process.env.PART || 'raid';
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
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) errs.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 400));
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++n;
    wait.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await send('Runtime.evaluate', { expression: `localStorage.setItem('parcade-campaign', JSON.stringify({ v: 10, done: 4, name: 'Tester', diff: 'medium', met: [], medals: {} }))` });
for (const ms of rest) {
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?campaign=1&lastcall=${PART}&at=${ms}${process.env.NOHOLD ? "" : "&hold=1"}&nocache=${Date.now()}` });
  await sleep(2500);
  if (!process.env.NOKEY) await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'x', code: 'KeyX' });
  if (!process.env.NOKEY) await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'x', code: 'KeyX' });
  await sleep(3000);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  writeFileSync(`${out}/${PART}-${ms}.jpg`, Buffer.from(shot.result.data, 'base64'));
  console.log(ms);
}
if (errs.length) console.log('errors:', errs);
ws.close();
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
