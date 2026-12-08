// Ken's net lesson (Area 2's face-off, first meeting): the throw, the freeze that waits for your dash, the dodge and its aura, Ken's lines after it, the fight.
// Also checks the PC's cooldowns sit at the top middle. Needs only the page server and headless Chrome: node browser-tests/net-lesson-test.mjs E:/claude-tmp/shots
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SP = process.argv[2];
const BASE = 'http://127.0.0.1:8766/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const wait = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) {
    wait.get(m.id)?.(m);
    wait.delete(m.id);
  }
  if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 400));
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++n;
    wait.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500));
  return r.result.result.value;
};
const until = async (expression, ms = 8000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await ev(expression)) return;
    await sleep(40);
  }
  throw new Error(`timed out waiting for: ${expression}`);
};
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${SP}/${name}.png`, Buffer.from(r.result.data, 'base64'));
};
const CODES = { KeyJ: 74, KeyK: 75 };
const press = async (code) => {
  const key = { code, key: code.replace('Key', '').toLowerCase(), windowsVirtualKeyCode: CODES[code] };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
  await sleep(40);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
  await sleep(60);
};
const open = async (url) => {
  await send('Page.navigate', { url });
  await until(`!!window.__arena`);
};
const prompt = `(document.getElementById('prompt').hidden ? '' : document.getElementById('prompt').textContent)`;

await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.clearBrowserCache');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.bringToFront');

await open(BASE);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 1, hero: 0, diff: 'medium', name: 'Rook', met: [] }))`);
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'intro'`);
await until(`__arena.talk() !== null`, 12000);
// The four face-off lines, then the throw.
for (let i = 0; i < 3; i++) {
  await sleep(450);
  await press('KeyJ');
}
await sleep(450);
const x0 = await ev(`__arena.latest().p[0].x`);
await press('KeyJ');
await sleep(1500);
await shot('net-1-flight');
assert.equal(await ev(prompt), '', 'no prompt while the net flies');
await until(`${prompt}.includes('dash')`, 4000);
await sleep(300);
await shot('net-2-freeze');
await sleep(2000);
assert.ok((await ev(prompt)).includes('dash'), 'it waits as long as it takes');
assert.equal(await ev(`getComputedStyle(document.getElementById('dash')).visibility`), 'visible', 'the dash key shows through the cutscene');
assert.equal(await ev(`__arena.latest().camp.ph`), 'intro');
await press('KeyK');
assert.equal(await ev(`document.getElementById('skip-ask').hidden`), true, 'K dodges here, it doesn’t ask to skip');
await sleep(60);
await shot('net-3-dodge');
await sleep(250);
await shot('net-4-aura');
await sleep(700);
await shot('net-5-after');
assert.equal(await ev(`__arena.latest().p[0].x`), x0 + 60, 'the room moved you with the dodge');
assert.ok(await ev(`__arena.latest().p[0].g`), 'still on your ledge');
await until(`__arena.talk() === 'Huh. Nobody’s ever dodged that.'`, 3000);
await sleep(400);
await shot('net-6-impressed');
for (let i = 0; i < 4; i++) {
  await sleep(450);
  await press('KeyJ');
}
await until(`__arena.latest()?.camp?.ph === 'fight'`, 6000);
await sleep(900);
await shot('net-7-fight-hud');
const box = await ev(`(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); const d = r('dash'), s = r('skill'); return { dt: d.top, st: s.top, mid: (d.left + s.right) / 2, w: innerWidth }; })()`);
assert.ok(box.dt < 90 && box.st < 90, `cooldowns at the top, got ${box.dt}, ${box.st}`);
assert.ok(Math.abs(box.mid - box.w / 2) < 20, `and in the middle, got ${box.mid} of ${box.w}`);
// On a phone the face-off lines get two buttons, Next and Skip, and Skip still asks first (Adrian, Nov 6).
await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await open(BASE);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 1, hero: 0, diff: 'medium', name: 'Rook', met: [] }))`);
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await ev(`__arena.startStop(1)`);
await until(`__arena.talk() !== null`, 14000);
await until(`!document.getElementById('talk-keys').hidden`, 2000);
assert.equal(await ev(`document.getElementById('prompt').hidden`), true, 'no line of text on a phone');
await sleep(500);
await shot('phone-1-buttons');
const tap = async (id) => {
  const r = await ev(`(() => { const b = document.getElementById('${id}').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1], id: 0 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(120);
};
const line1 = await ev(`__arena.talk()`);
await tap('talk-next');
assert.notEqual(await ev(`__arena.talk()`), line1, 'Next moves to the next line');
await tap('talk-skip');
assert.equal(await ev(`document.getElementById('skip-ask').hidden`), false, 'Skip asks first');
await shot('phone-2-ask');
await tap('skip-no');
assert.equal(await ev(`__arena.latest().camp.ph`), 'intro', 'Keep watching keeps the lines going');
await tap('talk-skip');
await tap('skip-yes');
await until(`__arena.latest()?.camp?.ph === 'fight'`, 3000);
await sleep(300);
assert.equal(await ev(`document.getElementById('talk-keys').hidden`), true, 'the buttons go with the lines');

assert.deepEqual(errors, [], 'no page errors');
console.log('net lesson test passed');
process.exit(0);
