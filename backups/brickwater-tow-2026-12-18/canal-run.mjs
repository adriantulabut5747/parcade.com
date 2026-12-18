// Area 14's canal (canalrun.js, canal.js), in Node on a stub canvas:
//  1. a bot that looks about a second ahead swims it from every mark to the falls, without the dash, so every stretch can be survived;
//  2. doing nothing, hugging the bed and holding the surface all get you killed; the time is 20 to 30 s;
//  3. the whole scene drawn start to end, and a death and a Skip.
// Run: node browser-tests/canal-run.mjs
import assert from 'node:assert/strict';
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => { const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse: () => m, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }), multiply: () => m }; return m; };
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h) * 4) });
    if (k === 'canvas') return { width: 1920, height: 1080, getContext: () => ctx };
    if (['setTransform', 'transform', 'translate', 'rotate', 'scale', 'drawImage', 'fillRect', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect', 'fillText'].includes(k)) return (...a) => bad(k, a);
    if (k === 'arc' || k === 'ellipse') return (...a) => {
      bad(k, a);
      if (a[2] < 0 || (k === 'ellipse' && a[3] < 0)) throw new Error(k + ' negative radius ' + a.join(','));
    };
    return noop;
  },
  set(o, k, v) {
    o[k] = v;
    return true;
  },
});
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve() } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { KEY } = await import('../site/sim.js');
const R = await import('../site/canalrun.js');
const DT = 1 / 60;
const copy = (s) => ({ ...s, gone: [...s.gone], door: { ...s.door }, shark: { ...s.shark } });

// ---------- 1. The bot: every 0.12 s the best of up / down / nothing over the next 6 moves of 0.2 s ----------
const MOVES = [0, KEY.JUMP, KEY.DOWN];
const run = (s, keys, steps) => {
  for (let i = 0; i < steps && s.ph === 'swim'; i++) R.step(s, keys, DT);
  return s;
};
function look(s, n) {
  if (s.ph === 'lost') return -1e6 + s.x;
  if (!n) return s.x - s.door.x * (s.door.on && s.door.t < 0 ? 0.5 : 0) - Math.abs(s.y - 190) * 0.05;
  let best = -Infinity;
  for (const k of MOVES) best = Math.max(best, look(run(copy(s), k, 12), n - 1));
  return best;
}
function swim(m) {
  const s = R.newRun(m);
  const seen = new Set();
  while (s.ph === 'swim' && s.t < 60) {
    let best = -Infinity;
    let key = 0;
    for (const k of MOVES) {
      const v = look(run(copy(s), k, 12), 5);
      if (v > best) [best, key] = [v, k];
    }
    for (let i = 0; i < 7; i++) for (const d of R.step(s, key, DT)) seen.add(d);
  }
  return { s, seen };
}
for (let m = 0; m < R.MARKS.length; m++) {
  const { s, seen } = swim(m);
  assert.equal(s.ph, 'fall', `from mark ${m} the bot reaches the falls (died of ${s.why} at ${Math.round(s.x)},${Math.round(s.y)})`);
  console.log(`mark ${m}: ${s.t.toFixed(1)} s, ${[...seen].join(' ')}`);
  if (!m) {
    assert.ok(s.t > 20 && s.t < 30, `20 to 30 s, was ${s.t.toFixed(1)}`);
    for (const d of ['door', 'over', 'gate', 'shark', 'bite', 'edge']) assert.ok(seen.has(d), `${d} happens`);
  }
}
// ---------- 2. No lazy way through ----------
for (const [what, key] of [['nothing', 0], ['the bed', KEY.DOWN], ['the surface', KEY.JUMP]]) {
  for (let m = 0; m < R.MARKS.length; m++) {
    const s = run(R.newRun(m), key, 60 * 60);
    assert.equal(s.ph, 'lost', `${what} from mark ${m} must not get through`);
    console.log(`${what} from mark ${m}: ${s.why} at ${Math.round(s.x)}`);
  }
}
{
  // Flat under the door and the shark lives; a little higher doesn't.
  const at = (y) => Object.assign(R.newRun(1), { x: R.DOOR.at + 250, y, inv: 0, door: { x: R.DOOR.at + 60, on: true, t: 2, over: false, past: false } });
  assert.equal(run(at(R.LOW), KEY.DOWN, 60).why, '', 'flat under the door');
  assert.equal(run(at(R.FLAT - 20), 0, 60).why, 'door', 'too high under the door');
}

// ---------- 3. The picture ----------
// The game's own load order: the film kit and the entrances import each other.
await import('../site/climb.js');
const { createCanal } = await import('../site/canal.js');
for (const view of [{ l: 0, t: 0, w: 960, h: 540 }, { l: -200, t: -110, w: 1360, h: 628 }]) {
  for (const how of ['swim', 'die', 'skip']) {
    let ended = 0;
    const scene = createCanal('Adrian', () => ended++);
    let now = 1000;
    let key = 0;
    for (; now < 120000 && !ended; now += 16) {
      const s = scene.state();
      if (how !== 'die' && s.ph === 'swim' && Math.round((now - 1000) / 16) % 7 === 0) {
        let best = -Infinity;
        for (const k of MOVES) {
          const v = look(run(copy(s), k, 12), 4);
          if (v > best) [best, key] = [v, k];
        }
      }
      scene.frame(ctx, view, now % 3000 < 1500 ? 2 : 1, key, now);
      if (how === 'skip' && now > 4000) scene.skip();
      if (how === 'die' && now > 40000) break;
    }
    if (how !== 'die') assert.equal(ended, 1, `${how}: ends once`);
    else assert.ok(scene.state().ph === 'swim' || scene.state().ph === 'lost', 'a death starts again');
  }
}
console.log('canal ok');
process.exit(0);
