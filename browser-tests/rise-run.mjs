// Runs Area 6's entrance (rise.js) start to end in Node on a stub canvas, the talk and the card moved on as they come, plus a Skip halfway,
// and reports the first error or bad camera number. Also bakes Ken's Rise with Larchfall's last island on its left, the land west of it, and
// the Rise as Larchfall draws it past its end. Run: node browser-tests/rise-run.mjs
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
    if (k === 'canvas') return { width: 100, height: 100 };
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

const { riseEntrance, RISE_MS } = await import('../site/rise.js');
const { bakeKenRise, bakeRiseWest, drawRiseFar } = await import('../site/kenrise.js');
const { RISE_DX } = await import('../site/larchmap.js');
const fail = (what, err) => {
  console.log(what, err.stack ?? err);
  process.exit(1);
};
const views = [{ l: -40, t: -60, w: 1040, h: 585 }, { l: -200, t: -110, w: 1360, h: 765 }];
try {
  for (const v of views) bakeKenRise(ctx, v, v.l - 24, v.t - 24, v.w + 48, v.h + 48);
  drawRiseFar(ctx, RISE_DX - 400, RISE_DX + 600);
} catch (err) {
  fail('bake error:', err);
}
for (const view of views) {
  for (const skipAt of [null, 9000]) {
    const e = riseEntrance({}, 0, 1, noop, false, 'Parcore');
    const you = { hero: 0, color: '#ff5a4d', x: 135, y: 270, f: 1, t: 0, gun: 0 };
    let now = 1000;
    let minX = Infinity;
    for (; now < 120000; now += 16) {
      try {
        e.tick(now);
        if (skipAt !== null && now - 1000 >= skipAt && now - 1000 < skipAt + 16) e.skip(now);
        // The talk and the card move on by themselves; J on the talk too.
        if ((now / 16) % 40 === 0) e.next(now);
        const cam = e.camera(now, view);
        if (cam) for (const k of ['x', 'y', 'z', 'roll', 'west']) if (!Number.isFinite(cam[k] ?? 0)) throw new Error('camera ' + k + ' = ' + cam[k]);
        if (cam) minX = Math.min(minX, cam.x);
        e.back(ctx, now);
        e.hero(ctx, you, 0, now);
        e.hero(ctx, you, 1, now);
        e.front(ctx, now);
        e.over(ctx, now, view);
        e.bars(now);
        if (e.done(now)) {
          e.leave(now);
          break;
        }
      } catch (err) {
        fail(`error (view.l ${view.l}, skip ${skipAt}) at ${now - 1000} ms:`, err);
      }
    }
    if (!e.done(now)) fail('never ended', `view.l ${view.l}`);
    console.log(`view.l ${view.l}, ${skipAt === null ? 'played' : `skipped at ${skipAt} ms`}: done at ${((now - 1000) / 1000).toFixed(1)} s (film ${(RISE_MS / 1000).toFixed(1)} s), camera's left-most x ${minX.toFixed(0)}`);
  }
}
