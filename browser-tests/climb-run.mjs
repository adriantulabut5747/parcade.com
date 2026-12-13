// Runs the opening film "The Drop" (drop.js) start to end in Node on a stub canvas and reports the first error or bad number.
// Run: node browser-tests/drop-run.mjs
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
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve(), load: noop } };
globalThis.window = globalThis;
globalThis.location ??= { search: "", href: "", hostname: "" };
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { createDrop, DROP_MS } = await import('../site/drop.js');

// Area 1's climb (climb.js): the climb to the hold, J, the boom; then the way down. Run: node browser-tests/climb-run.mjs
const { createClimb, createRopeIn, CLIMB_T } = await import('../site/climb.js');
const view = { l: 0, t: 0, w: 960, h: 540 };
const KEY_J = 16;
// The climb's roof (Nov 16): walk D to the glass in the roof's middle, J for the charges, then hold D or A to get clear (and a jump on
// the way), then J to detonate. Before it (Nov 27, later): Dash tapped through the film takes the dodge; without it you're knocked down
// the rope and Space (tapped) climbs you back. The roof's keys count from when it's yours (state 'walk').
const roofKeys = (away, dash) => {
  let roof = -1;
  return (ms, sc) => {
    if (roof < 0 && sc.state() === 'walk') roof = ms;
    if (roof < 0) return ms % 300 < 20 ? (dash ? 64 : 4) : 0;
    const r = ms - roof;
    if (r > 200 && r < 2500) return 2;
    if (r > 2700 && r < 2760) return KEY_J;
    if (r > 6500 && r < 12500) return away | (r > 7000 && r < 7060 ? 4 : 0);
    return r > 13500 && r < 13560 ? KEY_J : 0;
  };
};
for (const [name, make, keysAt] of [['climb (dash, clear right)', createClimb, roofKeys(2, true)], ['climb (missed, clear left)', createClimb, roofKeys(1, false)], ['way down', createRopeIn, () => 0]]) {
  let done = false;
  let ended = null;
  const sc = make('Parcore', (e) => ((done = true), (ended = e)));
  let now = 1000;
  sc.frame(ctx, view, 2, 1, now);
  let aimed = 0;
  for (; !done && now < 200000; now += 16) {
    try {
      const state = sc.frame(ctx, view, 2, keysAt(now - 1000, sc), now);
      if (state === 'aim') aimed++;
    } catch (e) {
      console.log(`${name}: error at ${now - 1000} ms:`, e.stack);
      process.exit(1);
    }
  }
  if (!done) {
    console.log(`${name}: never ended`);
    process.exit(1);
  }
  console.log(`${name}: ran to the end in ${now - 1000} ms${aimed ? `, waited for J over ${aimed} frames` : ''}, ended ${ended}`);
}
