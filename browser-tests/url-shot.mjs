// One still of a page URL after it settles, for art passes on arenas and films (docs/2.5d.md's research step).
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/url-shot.mjs <out.jpg> "<query>" [waitMs] [w] [h]
//   node browser-tests/url-shot.mjs E:/claude-tmp/pit.jpg "bots=1&level=easy&map=18" 4000
import { writeFileSync } from 'node:fs';
const [out, query, wait = '4000', w = '1600', h = '900'] = process.argv.slice(2);
const BURST = +(process.env.BURST ?? 0);
const EVERY = +(process.env.EVERY ?? 500);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const waiting = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) waiting.get(m.id)?.(m), waiting.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300));
  // CONSOLE=1: the page's console errors and warnings too (a draw error a film catches shows only there).
  if (process.env.CONSOLE && m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) errs.push(m.params.args.map((x) => x.value ?? x.description).join(' ').slice(0, 400));
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++n;
    waiting.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +(process.env.DPR ?? 1), mobile: false });
// NAME=x: the campaign save has that name before the page loads (the shared test profile's save gets wiped by other runs, and a
// campaign dev start needs a name), every stop open.
if (process.env.NAME) await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { const k = 'parcade-campaign'; const s = JSON.parse(localStorage.getItem(k) || '{}'); localStorage.setItem(k, JSON.stringify({ v: 12, done: 0, ...s, name: ${JSON.stringify(process.env.NAME)} })); } catch {}` });
// INIT="js" runs before the page's own scripts (e.g. a slowed clock, to catch a film's quick motion frame by frame).
if (process.env.INIT) await send('Page.addScriptToEvaluateOnNewDocument', { source: process.env.INIT });
// PAGE=posters.html shoots a dev page instead of the game.
await send('Page.navigate', { url: `http://127.0.0.1:8766/${process.env.PAGE ?? ''}?${query}&nocache=${Date.now()}` });
// KEYS=j,2000 presses J and waits 2 s before the still (Practice's pick screen); the list repeats key,ms. Each press is held 150 ms
// so a key the game polls per frame counts (Dec 7: campaign fights, e.g. KEYS=k,1200,j,1500 skips a film).
const keys = (process.env.KEYS ?? '').split(',').filter(Boolean);
await sleep(+wait);
for (let i = 0; i < keys.length; i += 2) {
  const key = keys[i];
  const code = key.length === 1 ? `Key${key.toUpperCase()}` : key;
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) }); await sleep(150); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) });
  await sleep(+(keys[i + 1] ?? 1000));
}
// EVAL="js" runs in the page after the keys (e.g. a click on the home page's Bag button), then waits 500 ms.
if (process.env.EVAL) console.log('eval:', (await send('Runtime.evaluate', { expression: process.env.EVAL })).result?.result?.value), await sleep(500);
// HOLD=d holds that key down through the stills (walks you into a beat while they're taken).
const hold = process.env.HOLD;
const holdKey = (type) => send('Input.dispatchKeyEvent', { type, key: hold, code: `Key${hold.toUpperCase()}`, windowsVirtualKeyCode: hold.toUpperCase().charCodeAt(0) });
if (hold) await holdKey('keyDown');
// BURST=n EVERY=ms: n stills, one every ms, as out-0.jpg, out-1.jpg ... (a moment that won't land on one reload's timing).
for (let i = 0; i < Math.max(1, BURST); i++) {
  if (i) await sleep(EVERY);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  writeFileSync(BURST ? out.replace(/\.jpg$/, `-${i}.jpg`) : out, Buffer.from(shot.result.data, 'base64'));
}
if (hold) await holdKey('keyUp');
console.log('errors:', errs.length ? errs : 'none');
// (Target.closeTarget sent on the page's own socket did nothing: every still left its tab running the game. Nov 30.)
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
ws.close();
setTimeout(() => process.exit(0), 100);
