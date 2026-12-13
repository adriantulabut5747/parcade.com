// Area 10's end, "The Last Plate" (lastplate.js): runs the film start to end in Node on a stub canvas in every slab layout, plus a Skip
// halfway; reports the first error or bad camera number, checks the camera never jumps, that the film opens the way exactly once, and that
// it hands back the play view. Also draws the way out as the walk sees it. Run: node browser-tests/lastplate-run.mjs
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
const { createLastPlate, drawHallExit, warmLastPlate, PLATE_T } = await import('../site/lastplate.js');
const views = [{ l: -80, t: 0, w: 1121, h: 540 }, { l: -70, t: -160, w: 1100, h: 700 }];
try {
  Hall.bakeMossHall(ctx, views[0], -104, -24, 1169, 588, false);
  warmLastPlate();
} catch (err) {
  fail('bake error:', err);
}
for (const view of views) {
  for (const f of [0, 1, 2]) {
    for (const skipAt of [null, 4000]) {
      let opens = 0;
      const film = createLastPlate(f, () => opens++);
      let prev = null;
      const t0 = 1000;
      let now = t0;
      try {
        for (; now < t0 + PLATE_T.END + 600; now += 16) {
          if (skipAt !== null && now - t0 >= skipAt && now - t0 < skipAt + 16) film.skip(now);
          film.tick(now);
          const c = film.camera(now, view);
          if (c) {
            bad('camera', [c.x, c.y, c.z]);
            // Skips land under a black, so a jump there is fine.
            if (prev && skipAt === null && (Math.abs(c.x - prev.x) > 40 || Math.abs(c.y - prev.y) > 40 || Math.abs(c.z - prev.z) > 0.08)) throw new Error(`camera jumped at ${now - t0} ms: ${JSON.stringify(prev)} -> ${JSON.stringify(c)}`);
            prev = c;
          }
          film.back(ctx, now);
          film.front(ctx, now);
          film.over(ctx, now, view);
          bad('bars', [film.bars(now)]);
          if (film.gone(now)) break;
        }
      } catch (err) {
        fail(`film error (view ${view.t}, layout ${f}, skip ${skipAt}) at ${now - t0} ms:`, err);
      }
      if (!film.gone(now)) fail('never ended', { f, skipAt });
      if (opens !== 1) fail('opened the way ' + opens + ' times', { f, skipAt });
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2 };
      if (skipAt === null && (Math.abs(prev.x - home.x) > 6 || Math.abs(prev.y - home.y) > 6 || Math.abs(prev.z - 1) > 0.02)) fail('did not hand back the play view', { prev, home });
    }
    try {
      drawHallExit(ctx, view.l + view.w / 2, 5000, f);
    } catch (err) {
      fail('walk drawing error:', err);
    }
  }
}
console.log('the last plate ok: 3 layouts, 2 views, a skip, the walk');
