// The home page (Dec 7): loads it with a save at Area 19 (medals on the beaten bosses) and with no save, and takes stills.
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).  node browser-tests/hub-check.mjs <outDir> [w h]
import { writeFileSync } from 'node:fs';
const [out, w = '1280', h = '720'] = process.argv.slice(2);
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
};
const send = (method, params = {}) => new Promise((res) => { const id = ++n; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result?.value;
const shot = async (name) => writeFileSync(`${out}/${name}.jpg`, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data, 'base64'));
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
// PHONE=1: a touch screen (the page reads `pointer: coarse` and sets the `touch` class).
const phone = !!process.env.PHONE;
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: phone });
if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
if (phone) await send('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
const go = async () => {
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?nocache=${Date.now()}` });
  await sleep(3500);
};
// A first visit: no save.
await go();
await ev(`localStorage.clear()`);
await go();
await shot('hub-fresh');
// A save at Area 19, with medals on the bosses behind it.
await ev(`import('./campaign.js').then(({ STOPS, SAVE_KEY }) => {
  const tiers = ['hard', 'medium', 'veryhard', 'easy', 'hard', 'hard', 'medium'];
  const medals = {};
  STOPS.slice(0, 18).filter((s) => s.kind === 'fight').forEach((s, k) => (medals[s.hero] = tiers[k % tiers.length]));
  localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 11, done: 18, name: 'Scout', diff: 'hard', medals, coins: 1240 }));
})`);
await go();
await shot('hub-save');
await ev(`document.querySelector('.hub-tab[data-pane=pvp]').click()`);
await sleep(300);
await shot('hub-pvp');
await ev(`document.querySelector('.hub-tab[data-pane=map]').click()`);
await sleep(300);
// The first card to the middle (the map turns like a carousel since Dec 8).
await ev(`document.querySelector('#trail-world .card-hit').click()`);
await sleep(400);
await shot('hub-start');
{
  // The bag, full screen since Dec 8 (PC and phone), then its Clothes side.
  await ev(`document.getElementById('trail-bag').click()`);
  await sleep(300);
  await shot('hub-bag');
  await ev(`document.getElementById('squad-tab-clothes').click()`);
  await sleep(300);
  await shot('hub-bag-clothes');
}
console.log('errors:', errs.length ? errs : 'none');
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
ws.close();
setTimeout(() => process.exit(0), 100);
