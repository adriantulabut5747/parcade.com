// Area 1's truck depot (Nov 28, depot.js): draws the road over the yard in Node on a stub canvas, from the fixed camera through its
// let-go past the hut, with the cat startled and running, and reports the first error or bad number. Run: node browser-tests/depot-run.mjs
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'getTransform') return () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0, inverse: () => ({ a: 0.5, b: 0, c: 0, d: 0.5, e: 0, f: 0 }) });
    if (k === 'canvas') return { width: 1920, height: 1080, getContext: () => ctx };
    if (['setTransform', 'translate', 'rotate', 'scale', 'drawImage', 'moveTo', 'lineTo', 'quadraticCurveTo', 'fillRect', 'rect', 'roundRect'].includes(k)) return (...a) => bad(k, a);
    if (k === 'arc' || k === 'ellipse') return (...a) => {
      bad(k, a);
      if (a[2] < 0 || (k === 'ellipse' && a[3] < 0)) throw new Error(k + ' negative radius ' + a.join(','));
    };
    return noop;
  },
  set(o, k, v) {
    if (k === 'globalAlpha' && !Number.isFinite(v)) throw new Error('globalAlpha ' + v);
    o[k] = v;
    return true;
  },
});
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve(), load: noop }, documentElement: { classList: { contains: () => false } } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { DROP_ROAD } = await import('../site/campaign.js');
const { drawRoad, roadCamera } = await import('../site/art.js');
const { drawSnowOver, startleCat } = await import('../site/snow.js');
const road = DROP_ROAD;
const d = road.snow.depot;
let frames = 0;
try {
  for (const w of [1100, 1280]) {
    for (let x = d.wall - 40; x < d.hut.x + d.hut.w + 300; x += 37) {
      const view = { l: roadCamera(road, x, { w }), t: 0, w, h: 540 };
      const now = 1000 + frames * 16;
      if (x > d.near && x < d.near + 40) startleCat(now);
      drawRoad(ctx, road, view, null, 0, 0, now);
      drawSnowOver(ctx, road, view, now, { x, y: 420, f: 1, g: true, lives: 5 });
      frames++;
    }
  }
  // The cat's whole run, and back on its crate.
  startleCat(5000);
  for (let now = 5000; now < 8000; now += 33, frames++) drawRoad(ctx, road, { l: d.hut.x - 550, t: 0, w: 1100, h: 540 }, null, 0, 0, now);
  startleCat(null);
} catch (e) {
  console.log(`depot: error after ${frames} frames:`, e.stack);
  process.exit(1);
}
// Nov 28, later (Adrian): the camera follows you everywhere, and never looks past the garage's left end.
const at = (x) => roadCamera(road, x, { w: 1100 });
if (!(at(road.start.x + 100) > at(road.start.x)) || at(d.wall) < road.left) {
  console.log('depot: the camera does not follow you', at(road.start.x), at(road.start.x + 100), at(d.wall), road.left);
  process.exit(1);
}
console.log(`depot: ${frames} frames drawn, the camera follows you`);
