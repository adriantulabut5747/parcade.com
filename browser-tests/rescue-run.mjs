// Runs Area 17's ending (rescue.js) start to end in Node on a stub canvas and reports the first error. Run: node browser-tests/rescue-run.mjs
const noop = () => {};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0, inverse() { return this; }, multiply() { return this; }, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }) });
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return () => ({ addColorStop: noop });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'canvas') return { width: 100, height: 100, getContext: () => ctx };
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
globalThis.Path2D = class { constructor() { return new Proxy(this, { get: (o, k) => (k in o ? o[k] : noop) }); } };

const { createRescue, planHome } = await import('../site/rescue.js');
// Dec 17: from every floor of the Five Eaves (and the air over them), the game's own moves get you back to the rock, never into the water.
{
  const { MAPS } = await import('../site/sim.js');
  const F = MAPS.find((m) => m.name === 'The Five Eaves').platforms;
  let n = 0;
  for (const pl of F) for (let x = pl.x + 14; x <= pl.x + pl.w - 14; x += 9) for (const [dy, ground] of [[0, true], [-60, false]]) for (const f of [-1, 1]) {
    const rows = planHome({ x, y: pl.y + dy, f, ground });
    if (!rows) throw new Error(`no way home from ${x},${pl.y + dy}`);
    const end = rows.at(-1);
    if (end.y !== 420 || end.x < 38 || end.x > 132) throw new Error(`from ${x},${pl.y + dy} ended at ${end.x},${end.y}`);
    n++;
  }
  console.log(`home from ${n} spots`);
}
let done = false;
const sc = createRescue({}, 'me', '#3a7bd5', 'Parcore', () => 1, () => (done = true));
const view = { l: 0, t: 0, w: 960, h: 540 };
sc.hero(ctx, { hero: 0, color: '#3a7bd5', x: 0, y: 0, f: 1, t: 0 }, 'me');
let now = 1000;
for (; !done && now < 200000; now += 16) {
  try {
    sc.tick(now);
    // The scope waits for your J.
    if ((now - 1000) % 1600 === 0) sc.next(now);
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
