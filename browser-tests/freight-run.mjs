// Mech William: runs his entrance "Freight" (hoistfilm.js, rebuilt Dec 10) start to end in Node on a stub canvas: the five asks played
// (S duck, Shift dive, W jump, J fast into the ram, L the hook), each missed once (its death, then the retry), played late, a Skip before
// them (lands on them) and after; reports the first error or bad camera number and how long the film runs.
// Run: node browser-tests/freight-run.mjs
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
globalThis.location = { search: '', hostname: 'localhost' };

const { freightEntrance, FREIGHT_START } = await import('../site/hoistfilm.js');
const { KEY } = await import('../site/sim.js');
const fail = (what, err) => {
  console.log(what, err.stack ?? err);
  process.exit(1);
};
const stop = { mech: true, start: FREIGHT_START };
const views = [{ l: 580, t: -60, w: 1040, h: 585 }, { l: 400, t: -110, w: 1360, h: 765 }];
const NEEDS = ['hide', 'dodge', 'up', 'grab', 'hook'];
const runs = [
  { name: 'play all', miss: null, late: false, skips: [] },
  ...NEEDS.map((n) => ({ name: 'miss ' + n, miss: n, late: false, skips: [] })),
  { name: 'late', miss: null, late: true, skips: [] },
  { name: 'skip early, skip after', miss: null, late: false, skips: [1500, 'after'] },
];
for (const view of views) {
  for (const r of runs) {
    const e = freightEntrance(stop, 0, 1, noop, false, 'Tester');
    const o = { hero: 0, color: '#ff5a4d', x: 0, y: 0, f: 1, t: 0, gun: 0 };
    const rd = { hero: 27, color: '#4d8aff', x: 0, y: 0, f: 1, t: 0, gun: 0 };
    const t0 = 1000;
    let now = t0;
    let missed = 0;
    const did = new Set();
    let askedAt = null;
    let last = '';
    const skips = [...r.skips];
    for (; now < t0 + 200000; now += 16) {
      try {
        if (typeof skips[0] === 'number' && now - t0 >= skips[0]) {
          skips.shift();
          if (e.skip(now) !== 'held') throw new Error('an early skip should land on the asks');
        }
        const need = e.need(now);
        if (need !== last) askedAt = now;
        last = need;
        if (need && e.playing(now) && e.skip(now) !== 'held') throw new Error('skip went through while you play');
        const wait = r.late ? (need === 'grab' ? 1500 : 650) : 40;
        const miss = r.miss === need && !missed;
        if (miss) did.add('waiting:' + need);
        else if (need && now - askedAt > wait) {
          if (need === 'hide' && e.key(now, KEY.DOWN)) did.add(need);
          if (need === 'up' && e.key(now, KEY.JUMP)) did.add(need);
          if (need === 'hook' && e.key(now, KEY.SKILL2)) did.add(need);
          if (need === 'dodge' && e.dash(now)) did.add(need);
          if (need === 'grab' && Math.round(now / 16) % 5 === 0 && e.grab(now)) did.add(need);
        }
        e.tick(now);
        if (did.has('waiting:' + r.miss) && !e.need(now) && !missed) missed = now;
        if (skips[0] === 'after' && did.has('hook') && now - askedAt > 600) {
          skips.shift();
          if (e.skip(now) === 'held') throw new Error('a skip after the asks should end the film');
        }
        const cam = e.camera(now, view);
        if (cam) for (const c of ['x', 'y', 'z']) if (!Number.isFinite(cam[c])) throw new Error('camera ' + c + ' = ' + cam[c]);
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
        fail(`error (view.l ${view.l}, ${r.name}) at ${now - t0} ms:`, err);
      }
    }
    if (!e.done(now)) fail('never ended', `view.l ${view.l}, ${r.name}`);
    if (r.miss && !missed) fail('no miss', r.name);
    if (!r.skips.length && NEEDS.some((n) => !did.has(n))) fail('asks not played', `${r.name}: ${[...did]}`);
    const p = e.probe(0);
    console.log(`ran to ${((now - t0) / 1000).toFixed(1)} s (view.l ${view.l}, ${r.name}); film ${(p.done / 1000).toFixed(1)} s story`);
    if (r.name === 'play all' && view === views[0]) {
      const at = (t) => e.probe(t);
      const fin = at(p.done);
      if (Math.abs(fin.you.x - FREIGHT_START.you[0]) > 1 || Math.abs(fin.you.y - FREIGHT_START.you[1]) > 1) fail('you end off the loft', fin.you);
      if (Math.abs(fin.him.x - FREIGHT_START.boss[0]) > 1 || Math.abs(fin.him.y - FREIGHT_START.boss[1]) > 1) fail('he ends off his spot', fin.him);
      if (Math.abs(at(p.crash + 10).cage - 420) > 0.5) fail('the cage misses the floor', at(p.crash + 10).cage);
      console.log('asks at', p.asks.map((a) => Math.round(a)).join(', '), '; crash', Math.round(p.crash), '; done', Math.round(p.done));
    }
  }
}
// Dec 17: the disc stays off the floor plate, and a dive or jump that counts clears it however late the press (200 ms is the ask's end).
for (const late of [40, 195]) {
  const e = freightEntrance({ mech: true, start: FREIGHT_START }, 0, 1, noop, false, 'Tester');
  e.tick(0);
  for (let k = 0; k < 4; k++) {
    const from = e.probe(0).asks[k] + late;
    e.pass(k, from);
    for (let t = from + 20; t < from + 700; t += 10) {
      const { you, cage } = e.probe(t);
      const R = e.debug().rig;
      const [dx, dy] = [R.dx[Math.floor(t / 4)], R.ddy[Math.floor(t / 4)]];
      if (dy + 24 > cage - 8) fail('the disc is down on the floor', `ask ${k + 1} at ${t}`);
      if (k !== 1 && k !== 2) continue;
      const top = you.y - (you.dash ? 36 : 46);
      const gap = Math.hypot(Math.max(0, Math.abs(dx - you.x) - 9), Math.max(0, top - dy, dy - you.y)) - 24;
      if (gap < -1) fail('the disc goes through you', `ask ${k + 1}, pressed ${late} in, at ${t}: ${gap.toFixed(1)}`);
    }
  }
}
console.log('the disc clears you and the floor');
