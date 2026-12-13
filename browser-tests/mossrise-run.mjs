// Area 10: bakes Bourbon's Hall (mosshall.js) and runs his entrance "The Floor Is His" (mossrise.js) start to end in Node on a stub
// canvas, from several places you could stand, plus a Skip halfway; reports the first error or bad camera number, and checks nobody jumps
// and that it ends with everyone where the fight starts. Run: node browser-tests/mossrise-run.mjs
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
    if (k === 'canvas') return { width: 100, height: 100, getContext: () => ctx };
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
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), documentElement: el(), fonts: { ready: Promise.resolve() } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const fail = (what, err) => {
  console.log(what, err?.stack ?? err);
  process.exit(1);
};
// The page's own order (art.js first) keeps the import cycle through rootwater.js happy.
await import('../site/fx.js');
const Hall = await import('../site/mosshall.js');
const { GROVE_FORMS, GROVE_END } = await import('../site/sim.js');
const views = [{ l: -80, t: 0, w: 1121, h: 540 }, { l: -70, t: -160, w: 1100, h: 700 }];
try {
  for (const v of views) {
    for (const bare of [false, true]) Hall.bakeMossHall(ctx, v, v.l - 24, v.t - 24, v.w + 48, v.h + 48, bare);
    Hall.drawHallLive(ctx, v, 1234);
    for (let t = 0; t <= GROVE_END; t += 7) Hall.drawHallSlabs(ctx, v, { f: t % 2, to: (t + 1) % 3, t: 0, o: 1 }, t, 1234);
    Hall.drawHallOver(ctx, v, 1234, Hall.formSlabs(), Hall.ribLamps(480, 1234));
  }
} catch (err) {
  fail('bake error:', err);
}
console.log('hall baked');
const { mossriseEntrance, setRiseFrom } = await import('../site/mossrise.js');
const SL = GROVE_FORMS[0];
for (const view of views) {
  for (const [from, skipAt] of [[{ x: 520, y: 420, f: 1, cam: { x: 600, y: 300, z: 1 } }, null], [{ x: 700, y: 420, f: -1, cam: { x: 640, y: 300, z: 1.25 } }, null], [{ x: 30, y: 420, f: 1 }, null], [{ x: -110, y: 345, f: 1 }, null], [null, 9000], [{ x: 860, y: 420, f: 1 }, null]]) {
    setRiseFrom(from);
    const e = mossriseEntrance({}, 0, 1, noop, false, 'Parcore');
    const you = { hero: 0, color: '#ff5a4d', x: 140, y: 270, f: 1, t: 0, gun: 0 };
    const him = { hero: 12, color: '#4d9bff', x: 820, y: 270, f: -1, t: 0, gun: 0 };
    let now = 1000;
    for (; now < 160000; now += 16) {
      try {
        e.tick(now);
        if (skipAt !== null && now - 1000 >= skipAt && now - 1000 < skipAt + 16) e.skip(now);
        const cam = e.camera(now, view);
        if (cam) for (const k of ['x', 'y', 'z', 'roll', 'west', 'high']) if (!Number.isFinite(cam[k] ?? 0)) throw new Error('camera ' + k + ' = ' + cam[k]);
        e.back(ctx, now);
        e.hero(ctx, you, 0, now);
        e.hero(ctx, him, 1, now);
        const eye = { l: (cam?.x ?? 480) - view.w / 2, t: 0, w: view.w, h: view.h };
        if (!e.hallOver(ctx, eye, now)) e.hallLight(now, eye);
        e.front(ctx, now);
        e.over(ctx, now, view);
        e.bars(now);
        if (e.done(now)) {
          e.leave(now);
          break;
        }
      } catch (err) {
        fail(`error (view.l ${view.l}, from ${JSON.stringify(from)}, skip ${skipAt}) at ${now - 1000} ms:`, err);
      }
    }
    if (!e.done(now)) fail('never ended', `view.l ${view.l}`);
    for (let k = 0; k < 120; k++, now += 16) {
      e.camera(now, view);
      e.back(ctx, now);
    }
    if (!e.gone(now)) fail('never gone', '');
    // It ends where the fight starts: you on the left slab, him on the right, every slab in the first layout.
    const end = e.probe(1e9);
    if (Math.abs(end.you.x - 140) > 0.5 || Math.abs(end.you.y - 270) > 0.5) fail('you end off your spot', JSON.stringify([end.you.x, end.you.y]));
    if (Math.abs(end.him.x - 820) > 0.5 || Math.abs(end.him.y - 270) > 0.5) fail('he ends off his spot', JSON.stringify([end.him.x, end.him.y]));
    for (const p of end.slabs) if (Math.abs(p.x - SL[p.i].x) > 0.5 || Math.abs(p.y - SL[p.i].y) > 0.5 || p.z > 0.01) fail('a slab ends off its place', JSON.stringify(p));
    if (end.slabs.length !== SL.length) fail('slabs missing at the end', end.slabs.length);
    console.log(`view.l ${view.l} from ${from ? from.x + ',' + from.y : 'the map'} skip ${skipAt}: ended at ${Math.round((now - 1000) / 1000)} s, ${end.bits} loose pieces, ${end.rocks} rock blocks`);
  }
}

// Nobody jumps: the body's middle moves at most 26 px in 16 ms of story; no slab overlaps another while they move.
for (const from of [{ x: 520, y: 420, f: 1 }, { x: 700, y: 420, f: -1 }, { x: 860, y: 420, f: 1 }, { x: 30, y: 420, f: 1 }]) {
  setRiseFrom(from);
  const e = mossriseEntrance({}, 0, 1, noop, false, 'Parcore');
  const bad2 = [];
  let was = e.probe(0);
  for (let s = 16; s <= was.END; s += 16) {
    const is = e.probe(s);
    for (const k of ['you', 'him']) {
      const a = was[k];
      const b = is[k];
      if (!a || !b) continue;
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d > 26) bad2.push(`${k} jumps ${d.toFixed(0)} px at ${s}`);
    }
    const live = is.slabs.filter((p) => p.z < 30 && p.i >= 0);
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const p = live[i];
      const q = live[j];
      const wp = p.w;
      const wq = q.w;
      if (p.x < q.x + wq - 2 && q.x < p.x + wp - 2 && Math.abs(p.y - q.y) < 30) bad2.push(`slabs ${p.i} and ${q.i} overlap at ${s} (${p.x.toFixed(0)},${p.y.toFixed(0)} / ${q.x.toFixed(0)},${q.y.toFixed(0)})`);
    }
    was = is;
  }
  if (bad2.length) fail(`from ${from.x}:`, bad2.slice(0, 8).join('\n'));
}
console.log('nobody jumps, no slab runs into another');
