// Area 9: draws the Kill Pit road (killpit.js drawPitRoad, the picture, Bourbon's stair, the land) and runs its opening film "The Hush"
// (hush.js) start to end in Node on a stub canvas, plus a Skip; checks the stair is up at the end.
// Run: node browser-tests/hush-run.mjs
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

const fail = (what, err) => {
  console.log(what, err.stack ?? err);
  process.exit(1);
};
const { drawPitRoad, PIT_ROAD } = await import('../site/killpit.js');
const { createHush } = await import('../site/hush.js');
const { STAIR, stairDrawer, resetStair } = await import('../site/watcher.js');
const { ROADS } = await import('../site/campaign.js');
const road = ROADS.find((r) => r.pit);
if (!road) fail('setup:', 'no pit road');
PIT_ROAD.stair = stairDrawer(() => 2);
const views = [{ l: 0, t: -45, w: 960, h: 585 }, { l: -200, t: -225, w: 1360, h: 765 }];
try {
  for (const v of views) {
    drawPitRoad(ctx, road, v, v, 2, 1234);
    drawPitRoad(ctx, road, { ...v, l: 900 }, v, 2, 1234);
  }
} catch (err) {
  fail('road draw error:', err);
}
console.log('pit road drawn');
for (const view of views) {
  for (const skipAt of [null, 6000]) {
    resetStair();
    const e = createHush(0, 'You');
    if (STAIR.rise.some((r) => r > 0)) fail('start:', 'the stair is up before the film');
    const you = { hero: 0, color: '#ff5a4d', x: 480, y: 420, f: -1, t: 0, gun: 0 };
    let now = 1000;
    let gone = false;
    for (; now < 40000; now += 16) {
      try {
        e.hero(ctx, you, 0, now);
        e.tick(now);
        if (skipAt !== null && now - 1000 >= skipAt && now - 1000 < skipAt + 16) e.skip(now);
        const cam = e.camera(now, view, null);
        if (cam) for (const k of ['x', 'y', 'z']) if (!Number.isFinite(cam[k])) throw new Error('camera ' + k + ' = ' + cam[k]);
        drawPitRoad(ctx, road, view, view, 2, now);
        e.front(ctx, now);
        e.over(ctx, now, view);
        e.bars(now);
        if (e.gone(now)) {
          gone = true;
          break;
        }
      } catch (err) {
        fail(`error (view ${view.w}, skip ${skipAt}) at ${now - 1000} ms:`, err);
      }
    }
    if (!gone) fail('end:', `never ended (view ${view.w}, skip ${skipAt})`);
    if (STAIR.rise.some((r) => r !== 1) || STAIR.film) fail('end:', 'the stair was left half up, or the film still holds it');
    console.log(`view ${view.w} skip ${skipAt}: ended at ${Math.round((now - 1000) / 100) / 10} s`);
  }
}
