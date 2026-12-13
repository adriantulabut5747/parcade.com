// Runs Area 17's ending (rescue.js) start to end in Node on a stub canvas and reports the first error. Run: node browser-tests/rescue-run.mjs
const noop = () => {};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 });
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return () => ({ addColorStop: noop });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'canvas') return { width: 100, height: 100 };
    if (['setTransform','translate','rotate','scale','drawImage'].includes(k)) return (...a) => { if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(',')); };
    if (k === 'arc' || k === 'ellipse') return (...a) => { if (a[2] < 0 || (k === 'ellipse' && a[3] < 0)) throw new Error(k + ' negative radius ' + a.join(',')); };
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

const { createRescue } = await import('../site/rescue.js');
let done = false;
const sc = createRescue({}, 'me', '#3a7bd5', 'Parcore', () => 1, () => (done = true));
const view = { l: 0, t: 0, w: 960, h: 540 };
sc.hero(ctx, { hero: 0, color: '#3a7bd5', x: 0, y: 0, f: 1, t: 0 }, 'me');
let now = 1000;
for (; !done && now < 200000; now += 16) {
  try {
    sc.tick(now);
    const cam = sc.camera(now, view);
    for (const k of ["x", "y", "z", "roll"]) if (!Number.isFinite(cam[k] ?? 0)) throw new Error("camera " + k + " = " + cam[k]);
    sc.back(ctx, now);
    sc.front(ctx, now);
    sc.over(ctx, now, view, (x, y) => [x, y]);
  } catch (e) {
    console.log(`error at t=${now - 1000} ms:`, e.stack);
    process.exit(1);
  }
}
console.log(done ? `ran to the end, ${now - 1000} ms` : 'never ended');
