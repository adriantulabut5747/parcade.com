// One load of the home page with a fake PlayStation pad: pad keys reach the game, prompts swap, a remapped key works,
// Settings and the phone editor render. Stills into the folder given. node pad-check.mjs <outDir>
import { writeFileSync } from 'node:fs';
const out = process.argv[2];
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
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 200));
};
const send = (method, params = {}) => new Promise((res) => { const id = ++n; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result?.value;
const shot = async (name) => writeFileSync(`${out}/${name}.jpg`, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data, 'base64'));
const key = async (code, k) => {
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, code, key: k, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
  await sleep(150);
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `localStorage.removeItem('parcade-binds'); localStorage.removeItem('parcade-touch-layout');
  window.__pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', axes: [0,0,0,0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0, touched: false })), timestamp: 0 };
  navigator.getGamepads = () => [window.__pad, null, null, null];
  window.__codes = []; addEventListener('keydown', (e) => __codes.push(e.code));`,
});
await send('Page.navigate', { url: `http://127.0.0.1:8766/?nocache=${Date.now()}` });
await sleep(3500);
const press = async (b, ms = 120) => {
  await ev(`__pad.buttons[${b}].pressed = true`);
  await sleep(ms);
  await ev(`__pad.buttons[${b}].pressed = false`);
  await sleep(120);
};
const r = {};
await ev('__codes.length = 0');
await ev('__pad.axes[0] = -1');
await sleep(150);
await ev('__pad.axes[0] = 0');
await sleep(120);
r.stickLeft = await ev('__codes.join(",")');
r.input = await ev('document.documentElement.dataset.input');
await ev('__codes.length = 0');
await press(2);
await press(6);
await press(3);
r.squareL2Triangle = await ev('__codes.join(",")');
r.promptHtml = await ev(`document.querySelector('#settings-close kbd').innerHTML.slice(0, 60)`);
// Settings from the home page, with the pad's prompts showing.
await ev(`document.querySelector('#home .settings-open').click()`);
await sleep(400);
await shot('settings-pad');
// Keyboard remap: shoot's first slot to U, then U on the home page must reach the game as J.
await ev(`document.querySelector('.set-tab[data-tab=keys]').click()`);
await sleep(200);
await ev(`document.querySelector('.set-slot[data-kind=key][data-id=shoot][data-slot="0"]').click()`);
await sleep(150);
await key('KeyU', 'u');
r.saved = await ev(`JSON.parse(localStorage.getItem('parcade-binds')).keys.shoot.join(',')`);
await shot('settings-keys');
// Phone editor.
await sleep(200);
await ev(`document.querySelector('.set-tab[data-tab=phone]').click()`);
await sleep(150);
await ev(`document.getElementById('touch-edit-open').click()`);
await sleep(500);
const box = await ev(`(() => { const b = document.getElementById('shoot').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()`);
r.shootBox = box;
for (const [type, dx] of [['mousePressed', 0], ['mouseMoved', -120], ['mouseReleased', -120]]) await send('Input.dispatchMouseEvent', { type, x: box[0] + dx, y: box[1] - (dx ? 60 : 0), button: 'left', clickCount: 1 });
await sleep(300);
r.layout = await ev(`localStorage.getItem('parcade-touch-layout')`);
await shot('touch-edit');
await key('Escape', 'Escape');
r.editClosed = await ev(`document.getElementById('touch-edit').hidden && !document.getElementById('settings').hidden`);
await ev(`document.getElementById('settings').hidden || document.getElementById('settings-close').click()`);
await sleep(200);
await ev('__codes.length = 0');
await key('KeyU', 'u');
await key('KeyJ', 'j');
r.afterRemap = await ev('__codes.join(",")');
console.log(JSON.stringify(r, null, 1));
console.log('errors:', errs.length ? errs : 'none');
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
ws.close();
setTimeout(() => process.exit(0), 100);
