// The first Campaign visit: the name box, the cliff scene with your shot, then Area 1. Then a boss face-off, line by line, and its skip.
// Needs only the page server and headless Chrome: node browser-tests/opening-test.mjs E:/claude-tmp/shots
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
const CODES = { KeyJ: 74, KeyK: 75, Enter: 13 };
const press = async (code) => {
  const key = { code, key: code === 'Enter' ? 'Enter' : code.replace('Key', '').toLowerCase(), windowsVirtualKeyCode: CODES[code], ...(code === 'Enter' ? { text: '\r' } : {}) };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
  await sleep(40);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
  await sleep(60);
};
const open = async (url) => {
  await send('Page.navigate', { url });
  await until(`!!window.__arena`);
};

await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.clearBrowserCache');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.bringToFront');

// A first visit asks your name before anything else.
await open(BASE);
await ev(`localStorage.removeItem('parcade-campaign')`);
await open(`${BASE}?campaign=1`);
await until(`!document.getElementById('name-box').hidden`);
assert.equal(await ev(`document.getElementById('diff').hidden`), true, 'the difficulty waits until after the name');
assert.equal(await ev(`document.activeElement.id`), 'name-input', 'the box is ready to type in');
await press('Enter');
assert.equal(await ev(`document.getElementById('name-error').textContent.length > 0`), true, 'an empty name is refused');
await send('Input.insertText', { text: '  Rook   the <b>Bold</b> ' });
await shot('op-name');
await press('Enter');
await until(`__arena.scene()`);
assert.equal(await ev(`__arena.save().name`), 'Rook the', 'trimmed to 12 and squeezed');

// The scene: black, then the crawl. J moves the lines on.
await sleep(2600);
await shot('op-crawl');
for (let i = 0; i < 60 && !(await ev(`!document.getElementById('prompt').hidden`)); i++) {
  await press('KeyJ');
  await sleep(250);
  if (i === 6) await shot('op-beg');
}
await until(`!document.getElementById('prompt').hidden`, 20000);
await shot('op-aim');
await sleep(1200);
assert.equal(await ev(`__arena.scene()`), true, 'it waits for your shot');
await press('KeyJ');
await sleep(400);
await shot('op-black');
await sleep(3000);
await shot('op-lift');
await sleep(2200);
await shot('op-throw');
await sleep(2600);
await shot('op-paper');
// The hit list waits for Close (Adrian, Nov 6), then the walk down through the cave and the stairs.
await until(`!document.getElementById('scene-close').hidden`, 20000);
await sleep(1500);
assert.equal(await ev(`__arena.scene() && !document.getElementById('scene-close').hidden`), true, 'the list waits to be closed');
await shot('op-list');
await ev(`document.getElementById('scene-close').click()`);
await sleep(300);
assert.equal(await ev(`document.getElementById('scene-close').hidden`), true, 'Close goes once pressed');
await sleep(3500);
await shot('op-cave');
await until(`__arena.scene() === false`, 60000);
await until(`__arena.latest()?.camp?.ph === 'road'`, 20000);
assert.equal(await ev(`__arena.room().game.map`), await ev(`__arena.latest().m`));
await sleep(500);
await shot('op-area1');

// Opening the map again: no name box, and the chip has your name.
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
assert.equal(await ev(`document.getElementById('name-box').hidden`), true, 'asked once');
assert.equal(await ev(`document.getElementById('trail-you').textContent`), 'Rook the');

// Ken's face-off: the lines play, J moves on, K skips to the fight.
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 1, hero: 0, diff: 'medium', name: 'Rook' }))`);
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'intro'`);
// Ken's entrance first (Nov 6): you climb up, he swings in on his net line, his title card, and only then the lines.
for (const [ms, name] of [[350, 'ent-1-grab'], [500, 'ent-2-rise'], [500, 'ent-3-vault'], [900, 'ent-4-line'], [700, 'ent-5-swing'], [700, 'ent-6-low'], [700, 'ent-7-flip'], [550, 'ent-8-card'], [900, 'ent-9-back']]) {
  await sleep(ms);
  await shot(name);
  if (name === 'ent-1-grab') assert.equal(await ev(`__arena.talk()`), null, 'no lines until the entrance is done');
}
await until(`__arena.talk() !== null`, 4000);
const first = await ev(`__arena.talk()`);
await sleep(500);
await shot('op-talk-ken');
await press('KeyJ');
await sleep(150);
assert.notEqual(await ev(`__arena.talk()`), first, 'J moves to the next line');
await sleep(500);
await shot('op-talk-you');
assert.equal(await ev(`__arena.latest().camp.ph`), 'intro', 'still talking');
// K asks first (Adrian, Nov 6), with Keep watching lit. K again keeps watching, J skips.
await press('KeyK');
assert.equal(await ev(`document.getElementById('skip-ask').hidden`), false, 'K asks before skipping');
assert.equal(await ev(`document.activeElement.id`), 'skip-no', 'Keep watching is the lit one');
const paused = await ev(`__arena.talk()`);
await sleep(2500);
assert.equal(await ev(`__arena.talk()`), paused, 'the lines wait while it asks');
await shot('op-skip-ask');
await press('KeyK');
assert.equal(await ev(`document.getElementById('skip-ask').hidden`), true, 'K keeps watching');
assert.equal(await ev(`__arena.latest().camp.ph`), 'intro', 'still talking');
await press('KeyK');
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'fight'`, 3000);
assert.deepEqual(await ev(`__arena.save().met`), [1], 'met Ken');

// A rematch says one line.
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'intro'`);
await until(`__arena.talk() !== null`, 9000);
await sleep(400);
await shot('op-rematch');
await until(`__arena.latest()?.camp?.ph === 'fight'`, 8000);

// K skips the entrance and the lines together.
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'intro'`);
await sleep(1200);
await press('KeyK');
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'fight'`, 3000);
await sleep(600);
await shot('ent-skipped');
assert.equal(await ev(`document.getElementById('boss-card').classList.contains('show')`), false, 'no title card left behind');

assert.deepEqual(errors, [], 'no page errors');
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`);
ws.close();
console.log('opening browser test passed');
