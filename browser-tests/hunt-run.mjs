// Area 13 up to the cage, in Node on a stub canvas: the hunt's rules in a real room (the shark's two leaps, the sluice,
// a fall back to the hunt's flag, the catch in the pump hall), then every frame of the drains and of the catch film (catch.js) drawn, the
// first error or bad number reported. Run: node browser-tests/hunt-run.mjs
import assert from 'node:assert/strict';

const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const ctx = new Proxy(
  {},
  {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getTransform') return () => { const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse: () => m, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }), multiply: () => m }; return m; };
      if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
      if (k === 'getImageData' || k === 'createImageData') return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
      if (k === 'canvas') return { width: 100, height: 100 };
      if (k === 'arc' || k === 'ellipse')
        return (...a) => {
          bad(k, a);
          if (a[2] < 0 || (k === 'ellipse' && a[3] < 0)) throw new Error(k + ' negative radius ' + a.join(','));
        };
      return (...a) => bad(String(k), a);
    },
    set(o, k, v) {
      o[k] = v;
      return true;
    },
  },
);
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, append: noop, setAttribute: noop, dataset: {} });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, documentElement: el(), body: el(), addEventListener: noop, fonts: { ready: Promise.resolve(), load: () => Promise.resolve() } };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.window = { addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), devicePixelRatio: 1 };
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.Path2D = class { moveTo() {} lineTo() {} arc() {} closePath() {} ellipse() {} rect() {} quadraticCurveTo() {} bezierCurveTo() {} addPath() {} };

const { STOPS, createRoad } = await import('../site/campaign.js');
const { KEY, ANGLER } = await import('../site/sim.js');
const { BEATS, CATCH, FLAGS, SLUICE, HALL } = await import('../site/huntmap.js');

const stop = STOPS.find((s) => s.road?.name === 'Kennel Line');
const road = stop.road;
let snap;
let seq = 0;
const room = createRoad(stop, ANGLER, (m) => (snap = m));
const run = (b = 0, n = 1) => {
  for (let i = 0; i < n; i++) {
    room.send(JSON.stringify({ s: ++seq, b }));
    room.tick();
  }
};
const tp = (x, y) => {
  room.send(JSON.stringify({ tp: [x, y] }));
  run(0, 2);
};
const me = () => room.game.players[0];
const dogs = () => snap.camp.hu.d;
const beat = (k) => BEATS.find((b) => b.k === k);

run();
assert.equal(snap.camp.ph, 'walk');
// Dec 6: no dogs any more; the shark's leaps are pictures only: its beat is marked and nothing comes out.
tp(beat('shark').x + 10, 345);
run(0, 20);
assert.ok(snap.camp.hu.b & beat('shark').bit, 'the first leap is marked');
assert.equal(dogs().length, 0, 'and no dogs');
// The sluice slams behind you: walls the page doesn't draw.
tp(beat('sluice').x + 10, 345);
assert.equal(snap.camp.hu.s, 1, 'the sluice is down');
assert.ok(room.game.walls.some((w) => w.riser && w.x === SLUICE.x), 'and it is a wall');
run(KEY.LEFT, 80);
assert.ok(me().x > SLUICE.x, 'no way back through it');
const leap2 = BEATS.filter((b) => b.k === 'shark')[1];
tp(leap2.x + 10, 345);
run(0, 40);
assert.ok(snap.camp.hu.b & leap2.bit, 'the second leap is marked');
assert.equal(dogs().length, 0, 'still no dogs');
// A fall puts you on the hunt's own flag, every dog sent off.
tp(FLAGS[2].x + 4, FLAGS[2].y);
run(0, 4);
assert.equal(snap.camp.hu.f, 2, 'the third flag');
me().x = FLAGS[2].x + 170;
me().y = 488;
me().g = false;
run(0, 2);
assert.ok(Math.abs(me().x - FLAGS[2].x) < 4, 'back on it');
assert.equal(dogs().length, 0, 'and the pack is gone');
// Into the pump hall: the cage.
tp(HALL.x0 + 60, HALL.y);
run(KEY.RIGHT, 90);
assert.equal(snap.camp.ph, 'caught', 'the cage has you');
assert.ok(Math.abs(me().x - CATCH.x) < 30);

// ---------- Drawing: the drains the whole way along, then the catch film frame by frame ----------
// The page's import order (client.js reaches rootwater.js before art.js's loop).
await import('../site/art.js');
const Hunt = await import('../site/huntart.js');
const { CATCH_MS, createCatch } = await import('../site/catch.js');
const camps = [
  { ph: 'walk', hu: { d: [[3000, 345, 1, 0, 1, 0, 2, 1], [5300, 466, 1, 4, 2, 0, 0, 2]], b: 255, f: 1, s: 1 } },
  { ph: 'walk', hu: { d: [], b: 0, f: -1, s: 0 } },
];
let now = 1000;
for (let x = 0; x < road.hunt.to; x += 260) {
  const seen = { l: x - 200, t: -90, w: 960, h: 540 };
  const camp = camps[(x / 260) % 2 | 0];
  if (x < road.hunt.to) {
    Hunt.drawHuntBack(ctx, road, seen, camp, (now += 400), 0.5);
    Hunt.drawHuntOver(ctx, road, seen, camp, now);
  }
}
// The shark's leaps, frame by frame from the moment each beat trips.
for (const b of BEATS.filter((q) => q.k === 'shark')) {
  const seen = { l: b.at - 480, t: -90, w: 960, h: 540 };
  const before = b.bit === 4 ? 3 : 31;
  Hunt.drawHuntOver(ctx, road, seen, { ph: 'walk', hu: { d: [], b: before, f: 1, s: b.bit > 16 ? 1 : 0 } }, (now += 16));
  for (let t = 0; t < 3200; t += 16) Hunt.drawHuntOver(ctx, road, seen, { ph: 'walk', hu: { d: [], b: before | b.bit, f: 1, s: b.bit > 16 ? 1 : 0 } }, (now += 16));
}
const hooks = { me: () => ({ x: CATCH.x + 6, y: CATCH.y }), name: () => 'Tester' };
const film = createCatch(road, hooks);
const view = { l: 0, t: 0, w: 960, h: 540 };
let frames = 0;
for (let t = 0; t <= CATCH_MS + 200; t += 33) {
  film.tick(t, t);
  const cam = film.camera(t);
  assert.ok([cam.x, cam.y, cam.z].every(Number.isFinite) && cam.z > 0.8 && cam.z < 3.6, `camera at ${t}: ${cam.x},${cam.y},${cam.z}`);
  film.back(ctx, t);
  Hunt.drawHuntOver(ctx, road, { l: cam.x - 480 / cam.z, t: cam.y - 270 / cam.z, w: 960 / cam.z, h: 540 / cam.z }, { ph: 'caught' }, t);
  film.front(ctx, t);
  film.over(ctx, t, view);
  frames++;
}
console.log(`ok: the hunt's rules, the drains drawn, the catch's ${frames} frames (${(CATCH_MS / 1000).toFixed(1)} s)`);
