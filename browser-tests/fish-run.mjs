// Rods: runs his entrance "The Fishery" (fishfilm.js, Dec 4 "The Searchlight") start to end in Node on a stub canvas: the four asks
// played (hold Left to the next rock when clear, Shift on the struck hook, J to cut his line, hold Left past the shark), each missed once, played
// late, a Skip before them (lands on them) and after; reports the first error or bad camera number, checks the beats.
// Run: node browser-tests/fish-run.mjs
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
    if (['setTransform', 'translate', 'rotate', 'scale', 'drawImage', 'fillRect', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect', 'fillText'].includes(k)) return (...a) => bad(k, a);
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

const { fisheryEntrance } = await import('../site/fishfilm.js');
const fail = (what, err) => {
  console.log(what, err.stack ?? err);
  process.exit(1);
};
const stop = { start: { you: [165, 420], boss: [795, 420] } };
const views = [{ l: -40, t: -60, w: 1040, h: 585 }, { l: -200, t: -110, w: 1360, h: 765 }];
// Each run: which ask it misses once (by doing nothing; go1/go2 are both 'swimleft', told apart by order), whether it answers late, skips.
const runs = [
  { name: 'play all', miss: null, late: false, skips: [] },
  { name: 'miss the first go', miss: 'go1', late: false, skips: [] },
  { name: 'miss the dodge', miss: 'dodge', late: false, skips: [] },
  { name: 'miss the cut', miss: 'cut', late: false, skips: [] },
  { name: 'miss the second go', miss: 'go2', late: false, skips: [] },
  { name: 'late', miss: null, late: true, skips: [] },
  { name: 'skip early, skip after', miss: null, late: false, skips: [1500, 'after'] },
];
let played = null;
for (const view of views) {
  for (const r of runs) {
    const e = fisheryEntrance(stop, 0, 1, noop);
    const o = { hero: 0, color: '#ff5a4d', x: 0, y: 0, f: 1, t: 0, gun: 0 };
    const rd = { hero: 10, color: '#4d8aff', x: 0, y: 0, f: 1, t: 0, gun: 0 };
    let now = 1000;
    let missed = false;
    const did = new Set();
    let askedAt = null;
    let last = '';
    const skips = [...r.skips];
    for (; now < 200000; now += 16) {
      try {
        if (typeof skips[0] === 'number' && now - 1000 >= skips[0]) {
          skips.shift();
          if (e.skip(now) !== 'held') throw new Error('an early skip should land on the asks');
        }
        const need = e.need(now) || (e.dodging(now) ? 'dodge' : '');
        if (need !== last) {
          askedAt = now;
        }
        last = need;
        // Which ask this is: the first swim is go1 till the dodge is passed, after that go2.
        const k = need === 'swimleft' ? (did.has('dodge') ? 'go2' : 'go1') : need;
        if (need && e.playing(now) && e.skip(now) !== 'held') throw new Error('skip went through while you play');
        const answer = need && !(r.miss === k && !missed) && now - askedAt > (r.late ? { swimleft: 400, dodge: 1700, cut: 1200, up: 600 }[need] : 40);
        if (r.miss === k && !missed && !answer) did.add('waiting:' + k);
        e.hold(now, need === 'hide', need === 'swimleft' && answer, need === 'up' && answer);
        if (answer && need === 'dodge' && e.dash(now)) did.add('dodge');
        // Five J's for the cut (Dec 5), one every 5 frames.
        if (answer && need === 'cut' && Math.round(now / 16) % 5 === 0 && e.grab(now)) did.add('cut');
        e.tick(now);
        if (did.has('waiting:' + r.miss) && !need && !missed) missed = true;
        if (skips[0] === 'after' && e.probe(0) && !e.playing(now) && did.has('cut') && did.has('dodge') && now - askedAt > 4000) {
          skips.shift();
          if (e.skip(now) === 'held') throw new Error('a skip after the asks should end the film');
        }
        const cam = e.camera(now, view);
        if (cam) for (const c of ['x', 'y', 'z']) if (!Number.isFinite(cam[c])) throw new Error('camera ' + c + ' = ' + cam[c]);
        for (const y of e.fishYs(now)) if (!Number.isFinite(y)) throw new Error('boat y ' + y);
        if (!Number.isFinite(e.fishLevel(now))) throw new Error('level');
        e.back(ctx, now);
        e.hero(ctx, o, 0, now);
        e.hero(ctx, rd, 1, now);
        e.front(ctx, now);
        e.over(ctx, now, view);
        e.bars(now);
        if (e.done(now)) {
          e.leave(now);
          break;
        }
      } catch (err) {
        fail(`error (view.l ${view.l}, ${r.name}) at ${now - 1000} ms:`, err);
      }
    }
    if (!e.done(now)) fail('never ended', `view.l ${view.l}, ${r.name}`);
    if (r.miss && !missed) fail('no miss', r.name);
    if (!r.skips.length && (!did.has('dodge') || !did.has('cut'))) fail('asks not played', `${r.name}: ${[...did]}`);
    if (r.name === 'play all') played = e;
    console.log(`ran to ${now - 1000} ms (view.l ${view.l}, ${r.name})`);
  }
}
// The beats (no asks answered: the probe reads the film's own times).
const e = fisheryEntrance(stop, 0, 1, noop);
const { T, SH, SWITCH, ROCKS } = e.probe(0);
const at = (t) => e.probe(t);
const near = (a, b, d, what) => {
  if (Math.abs(a - b) > d) fail('beat off:', `${what}: ${a} vs ${b}`);
};
near(at(SH.HIT1).you.x, 417, 1, 'shaft: into the left wall');
near(at(SH.HIT2).you.x, 543, 1, 'shaft: into the right wall');
near(at(SH.HIT3).you.x, 417, 1, 'shaft: off the left wall again');
if (at(SWITCH + 5).you !== null) fail('beat off:', 'hidden under the flash till the grate gives');
near(at(T.PLUNGE - 1).you.y, 174, 4, 'into the water');
near(at(T.FIRE[1]).you.y, 330, 3, 'treading beside the stall as he fires');
for (const [i, a] of T.FIRE.entries()) {
  const r = at(a + 700).rounds[i];
  const y = at(a + 700).you;
  if (!r || Math.hypot(r.x - y.x, r.y - (y.y - 34)) < 18) fail('beat off:', `round ${i} reaches him`);
  if (at(a + 1600).rounds[i].y <= r.y) fail('beat off:', `round ${i} never sinks`);
}
// Each rock is cover: you're behind rock A as the first sweep crosses, behind B as the shark passes, behind C at the charge.
near(at((T.SWEEP1[0] + T.SWEEP1[1]) / 2).you.x, ROCKS[0][0], 12, 'behind rock A in the sweep');
// (B and C from the played run: the probe's film without answers never gets past the cut.)
near(played.probe((T.PASS[0] + T.PASS[1]) / 2).you.x, ROCKS[1][0], 16, 'behind rock B as it passes');
near(played.probe(T.IMPACT - 50).you.x, ROCKS[2][0], 16, 'behind rock C at the charge');
// The shark: nowhere before the gate opens and the silt stirs; over rock B mid-pass; into the staging at the impact.
if (at(T.STIR - 10).shark !== null) fail('beat off:', 'the shark shows before the silt stirs');
const sp = at((T.PASS[0] + T.PASS[1]) / 2).shark;
if (!sp || Math.abs(sp.X - ROCKS[1][0]) > 220) fail('beat off:', `the shark isn't over rock B mid-pass: ${sp && sp.X}`);
const si = at(T.IMPACT).shark;
if (!si || Math.abs(si.X - 281) > 160) fail('beat off:', `the charge doesn't reach the staging: ${si && si.X}`);
// The struck hook hangs off its line: never turned more than a right angle from where the line pulls.
for (let t = T.HIT2; t < T.HIT2 + 800; t += 40) {
  const h = at(t).hook;
  // Dec 5: the line bows and the hook rocks on its eye, so not exactly along the straight line any more.
  if (h && h.e && Math.abs(Math.atan2(Math.sin(h.a - Math.atan2(h.y - h.e[1], h.x - h.e[0])), Math.cos(h.a - Math.atan2(h.y - h.e[1], h.x - h.e[0])))) > Math.PI / 2) fail('beat off:', 'the hook turns off its line');
}
// You never go back toward him: from the shots on, never right of where you sank.
for (let t = T.SINK0[1]; t < T.HAUL[0]; t += 50) if (played.probe(t).you.x > 562) fail("beat off:", `toward Rods at ${t}: x ${played.probe(t).you.x}`);
near(played.probe(T.HAUL[1] + 10).you.y, played.probe(T.HAUL[1] + 10).boats[0], 1, "in the boat");
if (at(T.TURN).level !== 160 || at(T.DONE).level < 491) fail('beat off:', 'the water goes from 160 to the bed');
console.log('beats ok; film', Math.round(T.DONE / 100) / 10, 's');
