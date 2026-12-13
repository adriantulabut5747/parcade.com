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
    if (k === 'getTransform') return () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0, inverse: () => ({ a: 0.5, b: 0, c: 0, d: 0.5, e: 0, f: 0, transformPoint: (p) => ({ x: p.x / 2, y: p.y / 2 }) }), transformPoint: (p) => ({ x: p.x * 2, y: p.y * 2 }) });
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
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { createDrop, DROP_MS } = await import('../site/drop.js');
let done = false;
const sc = createDrop('Parcore', () => (done = true));
const view = { l: 0, t: 0, w: 960, h: 540 };
let now = 1000;
// The first frame waits for a key (no sound yet in Node): press one.
sc.frame(ctx, view, 2, 1, now);
for (; !done && now < 200000; now += 16) {
  try {
    sc.frame(ctx, view, 2, 0, now);
  } catch (e) {
    console.log(`error at ${now - 1000} ms:`, e.stack);
    process.exit(1);
  }
}
console.log(done ? `ran to the end, ${now - 1000} ms (film ${DROP_MS} ms)` : 'never ended');

// Nov 27 (Adrian): Skip goes a chapter at a time: from the plane to the fall, from the fall to the landing on the roof, then to play.
{
  const { DROP_T } = await import('../site/drop.js');
  let ended = null;
  const s2 = createDrop('Parcore', (e) => (ended = e));
  let t2 = 1000;
  s2.frame(ctx, view, 2, 1, t2);
  const run = (ms) => {
    for (const end = t2 + ms; t2 < end; t2 += 16) s2.frame(ctx, view, 2, 0, t2);
  };
  run(6000);
  s2.skip();
  run(100);
  if (ended !== null) throw new Error('the first skip ended the film');
  run(DROP_T.LAND - DROP_T.FALL - 400);
  if (ended !== null) throw new Error('the fall ran past the landing');
  s2.skip();
  run(DROP_T.TOUCH - DROP_T.LAND + 200);
  if (ended !== null) throw new Error('the second skip ended the film');
  s2.skip();
  if (ended !== false) throw new Error('the third skip did not end it');
  console.log('skips: plane → fall → roof landing → play');
}
