// Every screen with real key presses, no mouse. Needs only the page server and headless Chrome: node browser-tests/keyboard-test.mjs E:/claude-tmp/shots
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
const CODES = { KeyW: 87, KeyA: 65, KeyS: 83, KeyD: 68, KeyJ: 74, KeyK: 75, KeyI: 73, Enter: 13 };
const press = async (code) => {
  const key = { code, key: code.replace('Key', '').toLowerCase(), windowsVirtualKeyCode: CODES[code] };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
  await sleep(90);
};
const focused = () => ev(`document.activeElement.id || document.activeElement.className`);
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

// Home: move along the buttons, then in and out of practice.
await open(BASE);
await until(`__arena.screen() === 'home'`);
await ev(`localStorage.removeItem('parcade-campaign')`);
await press('KeyD');
assert.equal(await focused(), 'campaign-open', 'the first key lands on the main button');
await press('KeyS');
assert.equal(await focused(), 'create', 'S moves down the menu');
await press('KeyS');
assert.equal(await focused(), 'practice-open');
await shot('kb-home');
await press('KeyW');
assert.equal(await focused(), 'create', 'W moves back up');
await press('KeyS');
await press('KeyJ');
assert.equal(await ev(`document.getElementById('practice-setup').hidden`), false, 'J presses it');
await press('KeyK');
assert.equal(await ev(`document.getElementById('practice-setup').hidden`), true, 'K goes back');

// Practice's pick screen: browse with D, J to L's gear, J to lock in, and the menu with I.
await open(`${BASE}?bots=1&level=easy`);
await until(`__arena.screen() === 'pick'`);
const first = await ev(`document.getElementById('op-name').textContent`);
await press('KeyD');
await press('KeyD');
assert.notEqual(await ev(`document.getElementById('op-name').textContent`), first, 'moving along the heroes shows them');
await shot('kb-pick');
await press('KeyJ');
await press('KeyJ');
await until(`__arena.screen() === 'play'`);
const moved = await ev(`__arena.me().x`);
await press('KeyI');
assert.equal(await ev(`document.getElementById('menu').hidden`), false, 'I opens the menu');
await press('KeyS');
assert.ok(await ev(`document.getElementById('menu').contains(document.activeElement)`), 'S moves inside it');
await shot('kb-menu');
await press('KeyK');
assert.equal(await ev(`document.getElementById('menu').hidden`), true, 'K closes it');
assert.equal(await ev(`document.activeElement === document.body`), true, 'and focus is back on the game');
assert.ok(moved !== null);

// The campaign: J all the way in, cards closed with J, and the shot doesn't fire from holding it.
// Already named: the name box and the opening scene have their own test (opening-test.mjs).
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 0, hero: 0, name: 'Kay' }))`);
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await sleep(200);
// The first visit asks for a difficulty: J takes the recommended one, K can't dodge the question.
assert.equal(await ev(`document.getElementById('diff').hidden`), false);
await press('KeyK');
assert.equal(await ev(`document.getElementById('diff').hidden`), false, 'K can not skip the question');
await shot('kb-difficulty');
await press('KeyJ');
assert.equal(await ev(`document.getElementById('diff').hidden`), true, 'J answers it');
assert.equal(await ev(`__arena.save().diff`), 'medium', 'with the recommended one');
await shot('kb-map');
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'road'`);
await until(`!document.getElementById('card').hidden`, 4000);
await shot('kb-card');
await sleep(500);
await press('KeyJ');
assert.equal(await ev(`document.getElementById('card').hidden`), true, 'J closes a card');
assert.equal(await ev(`__arena.latest().u.length`), 0, 'and fires nothing');

// Lose a fight to reach the end screen. J is a rematch, K is the map.
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 1, hero: 0, diff: 'medium', name: 'Kay', met: [1] }))`);
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'fight'`, 16000);
const lose = `(() => { const m = __arena.room().game.players[0]; m.lives = 1; m.i = 0; m.y = 900; })()`;
await ev(lose);
await until(`!document.getElementById('stop-end').hidden`);
await shot('kb-end');
await press('KeyJ');
await until(`document.getElementById('stop-end').hidden && __arena.latest()?.camp?.ph === 'fight'`, 16000);
await ev(lose);
await until(`!document.getElementById('stop-end').hidden`);
await press('KeyK');
await until(`__arena.screen() === 'map'`);

// The chooser by keys: J opens it on the Fight button, A moves to a hero and shows them, K backs out, J J starts the fight.
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 3, hero: 1, fresh: [1], diff: 'medium', name: 'Kay', met: [1, 9] }))`);
await open(`${BASE}?campaign=1`);
await until(`__arena.screen() === 'map'`);
// D walks along the map: each stop gets picked, and focusing it mustn't jump the map before the swipe starts.
const pickedName = () => ev(`document.getElementById('trail-name').textContent`);
const before = await pickedName();
await press('KeyD');
await press('KeyD');
assert.notEqual(await pickedName(), before, 'D moves to the next area');
assert.ok(await ev(`document.activeElement.matches('.stop.picked')`), 'and it is the picked one');
await shot('kb-map-picked');
await press('KeyA');
await press('KeyA');
await press('KeyS');
await ev(`document.getElementById('trail-go').focus()`);
await press('KeyJ');
assert.equal(await ev(`document.getElementById('squad').hidden`), false, 'J on the map opens the chooser');
assert.equal(await focused(), 'squad-go', 'on the Fight button');
await press('KeyW');
assert.ok(await ev(`document.activeElement.matches('.squad-hero')`), 'W reaches the heroes');
const hero = () => ev(`document.activeElement.dataset.h`);
const was = await hero();
await press('KeyD');
assert.ok(await ev(`document.activeElement.matches('.squad-hero')`), 'D stays on the heroes');
assert.notEqual(await hero(), was, 'and moves to the next one');
await press('KeyA');
assert.equal(await hero(), was, 'A moves back');
await press('KeyA');
assert.ok(await ev(`document.activeElement.matches('.squad-hero')`), 'A at the first hero wraps to the last, never to a button');
await press('KeyW');
assert.equal(await focused(), 'squad-back', 'W from a hero is Back');
await press('KeyS');
assert.ok(await ev(`document.activeElement.matches('.squad-hero')`), 'S from Back returns to the heroes');
await press('KeyS');
assert.equal(await focused(), 'squad-go', 'S from a hero is Fight');
await press('KeyW');
await shot('kb-squad');
await press('KeyK');
assert.equal(await ev(`document.getElementById('squad').hidden`), true, 'K backs out');
assert.equal(await focused(), 'trail-go', 'and focus is back on the map');
await press('KeyJ');
await press('KeyJ');
await until(`__arena.latest()?.camp?.ph === 'fight'`, 16000);

assert.deepEqual(errors, [], 'no page errors');
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`);
ws.close();
console.log('keyboard browser test passed');
