// Area 9, The Cage, in a real browser: the walk out, the cage dropping, the black, waking up, the talk, the swing, the crash, the jailbreak to the
// trophy wall, with a screenshot of every beat. An autopilot plays it (jumps gaps and dogs, dashes through close ones, pumps the swing).
// Needs only the page server and headless Chrome: node browser-tests/cage-test.mjs E:/claude-tmp/shots [phone]
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SP = process.argv[2];
const PHONE = process.argv[3] === 'phone';
const BASE = 'http://127.0.0.1:8766/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
fs.mkdirSync(SP, { recursive: true });

async function open() {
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
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/fonts\.g/.test(m.params.entry.url || '')) errors.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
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
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Network.clearBrowserCache');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  return {
    close: () => fetch(`http://127.0.0.1:9333/json/close/${t.id}`),
    send,
    ev,
    shot: async (name) => {
      await send('Page.bringToFront');
      await sleep(60);
      const r = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`${SP}/${name}.png`, Buffer.from(r.result.data, 'base64'));
    },
    until: async (expression, ms = 8000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (await ev(expression)) return true;
        await sleep(40);
      }
      throw new Error(`timed out waiting for: ${expression}`);
    },
  };
}

const p = await open();
if (PHONE) {
  await p.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
  await p.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
} else await p.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await p.send('Page.navigate', { url: `${BASE}?campaign=1` });
await sleep(1200);
// A save that has just beaten Rods.
await p.ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 8, hero: 0, fresh: [], diff: 'medium', medals: {}, met: [1, 9, 12, 10], name: 'Ash' }))`);
await p.send('Page.navigate', { url: `${BASE}?campaign=1` });
await sleep(1500);
const stop = await p.ev(`(() => { __arena.startStop(8); return __arena.room().game.floors.length; })()`);
assert.ok(stop > 0, 'Area 9 starts');
const ph = `__arena.latest()?.camp?.ph`;

// Frame cost at 6x CPU slowdown for a few seconds, as the other browser tests measure it.
const costs = [];
async function frameCost(label) {
  await p.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await p.send('Page.bringToFront');
  const r = await p.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `new Promise((done) => {
      const gaps = [];
      let last = performance.now();
      const started = last;
      function tick(now) {
        gaps.push(now - last);
        last = now;
        if (now - started < 4000) return requestAnimationFrame(tick);
        gaps.sort((a, b) => a - b);
        done({ frames: gaps.length, median: Math.round(gaps[gaps.length >> 1] * 10) / 10, p95: Math.round(gaps[Math.floor(gaps.length * 0.95)] * 10) / 10, worst: Math.round(gaps[gaps.length - 1]) });
      }
      requestAnimationFrame(tick);
    })`,
  });
  await p.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const perf = r.result.result.value;
  costs.push(`${label}: ${JSON.stringify(perf)}`);
  console.log(`6x slowdown, ${label}:`, perf);
}

// The autopilot: run right, jump at edges and over dogs, dash through a close one, pump the swing.
await p.ev(`(() => {
  const K = { LEFT: 1, RIGHT: 2, JUMP: 4, SHOOT: 16, DASH: 64 };
  let jumped = 0;
  window.__auto = setInterval(() => {
    const A = __arena;
    const me = A.me();
    const s = A.latest();
    if (!me || !s) return;
    const c = s.camp;
    const cage = A.cage();
    let k = 0;
    if (window.__hold) k = window.__hold;
    else if (c.ph === 'walk' || c.ph === 'road') {
      const floors = A.room().game.floors;
      const floorAt = (x, y) => floors.some((p) => p.y === y && x > p.x && x < p.x + p.w);
      k = K.RIGHT;
      const near = (c.dg || []).filter((d) => d[4] === 0 && d[0] > me.x - 10 && d[0] - me.x < 110 && Math.abs(d[1] - me.y) < 40);
      if (me.g && (!floorAt(me.x + 30, me.y) || near.length)) k |= K.JUMP;
      if (!me.g && me.vy > 0 && me.j > 0 && !floorAt(me.x + 30, me.y + 75)) k |= K.JUMP;
      if (near.some((d) => d[0] - me.x < 45) && me.dc === 0) k |= K.DASH;
      // Let go of jump between presses, or a held key is one press.
      if (k & K.JUMP && jumped) k &= ~K.JUMP;
      jumped = k & K.JUMP ? 1 : 0;
    } else if (cage && cage.mode === 'swing' && !cage.crashed) k = cage.va > 0 ? K.RIGHT : K.LEFT;
    A.setKeys(k);
  }, 16);
})()`);

await p.until(`__arena.me()?.x > 1150`, 15000);
await p.shot('c9-01-walk');
await p.until(`${ph} === 'caught'`, 15000);
const caught = Date.now();
const at = async (ms, name) => {
  await sleep(Math.max(0, ms - (Date.now() - caught)));
  await p.shot(name);
};
await at(450, 'c9-02-drop');
await at(2400, 'c9-03-greg');
await at(4400, 'c9-03b-not-so-fast');
await at(6350, 'c9-03c-dart');
await at(6800, 'c9-03d-zap');
await at(8900, 'c9-04-black');
assert.equal(await p.ev(ph), 'cell', 'the room has you in the cell by now');
await at(12150, 'c9-05-blink');
await at(14300, 'c9-06-talk-william');
await frameCost('the talk in the cage');
const line = `__arena.cage().line`;
for (const [n, name] of [[2, 'c9-07-mae'], [5, 'c9-08-shade-in'], [6, 'c9-09-shade'], [8, 'c9-10-parker'], [12, 'c9-11-mae-greg'], [13, 'c9-12-leave'], [15, 'c9-13-sleep']]) {
  await p.until(`${line} >= ${n}`, 30000);
  await sleep(n === 5 ? 1100 : n === 13 ? 900 : n === 15 ? 1800 : 500);
  await p.shot(name);
}
await p.until(`__arena.cage().mode === 'swing'`, 20000);
await sleep(600);
await p.shot('c9-14-swing');
await p.until(`__arena.cage().hits >= 1`, 20000);
await sleep(150);
await p.shot('c9-15-hit');
await p.until(`__arena.cage().crashed`, 30000);
await sleep(480);
await p.shot('c9-16-crash');
await p.until(`${ph} === 'road'`, 5000);
await sleep(700);
await p.shot('c9-17-run-card');
await p.ev(`document.getElementById('card-ok').click()`);
await sleep(1500);
await p.shot('c9-18-greg-chase');
const startFalls = await p.ev(`__arena.latest().camp.fl`);
let shots = 0;
const end = Date.now() + 120000;
let saw = {};
let lastFl = startFalls;
let lastX = 0;
const catches = [];
while (Date.now() < end) {
  const s = await p.ev(`(() => { const c = __arena.latest().camp; return { ph: c.ph, x: __arena.me().x, ru: !!c.ru, hl: c.hl, gt: c.gt, fl: c.fl }; })()`);
  if (s.fl > lastFl) catches.push(Math.round(lastX));
  lastFl = s.fl;
  lastX = s.x;
  if (s.ru && !saw.ru) {
    saw.ru = 1;
    await sleep(400);
    await p.shot('c9-19-pack');
    await frameCost('the pack on a straight');
  }
  if (s.hl && !saw.hl) (saw.hl = 1), await p.shot('c9-20-hatch');
  if (s.ph === 'gate' && !saw.gate) {
    saw.gate = 1;
    await sleep(900);
    await p.shot('c9-21-gate');
    await sleep(900);
    await p.shot('c9-21b-gate-dogs');
  }
  if (s.ph === 'trophy' && !saw.tr) {
    saw.tr = 1;
    await sleep(1100);
    await p.shot('c9-22-trophy');
    await sleep(2000);
    await p.shot('c9-22b-chest-bourbon');
  }
  if (s.ph === 'goal') break;
  if (s.x > 3000 + shots * 900 && shots < 6) await p.shot(`c9-3${shots++}-run`);
  await sleep(120);
}
await sleep(1200);
await p.shot('c9-23-end');
const fin = await p.ev(`(() => ({ ph: __arena.latest().camp.ph, fl: __arena.latest().camp.fl, end: !document.getElementById('stop-end').hidden, title: document.getElementById('end-you-big').textContent }))()`);
console.log('finished', JSON.stringify(fin), 'caught or fell', fin.fl - startFalls);
console.log('errors', errors.length ? errors : 'none');
console.log('caught near', catches.join(' '));
assert.equal(fin.ph, 'goal', 'the autopilot reached the trophy wall');
assert.ok(fin.end, 'the end box shows');
console.log('errors', errors.length ? errors : 'none');
assert.equal(errors.length, 0);
for (const c of costs) assert.ok(/"p95":(\d+(\.\d+)?)/.exec(c) && Number(/"p95":(\d+(\.\d+)?)/.exec(c)[1]) < 40, `frames too slow: ${c}`);
await p.ev('clearInterval(window.__auto)');
await p.close();
console.log('cage test passed');
process.exit(0);
