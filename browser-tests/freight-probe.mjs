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
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop });
globalThis.document = { createElement: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve() } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };
globalThis.location = { search: '', hostname: 'localhost' };

// Dev aid (Dec 10): prints the film's anchors in story ms, as a dev start (?fr=) sees them: every ask passed on time.
const { freightEntrance, FREIGHT_START } = await import('../site/hoistfilm.js');
const e = freightEntrance({ mech: true, start: FREIGHT_START }, 0, 1, noop, false, 'Tester');
e.tick(0);
const a = e.probe(0).asks;
for (let k = 0; k < 5; k++) e.pass(k, e.probe(0).asks[k] + (k === 3 ? 500 : 100));
const p = e.probe(0);
const r = (v) => Math.round(v);
console.log('asks', p.asks.map(r).join(' '), '| break', r(p.bk), '| crash', r(p.crash), '| done', r(p.done));
for (const t of [p.bk, p.bk + 500, p.bk + 1000, p.bk + 1500, p.bk + 2000, p.bk + 2500, p.asks[4], p.crash, p.crash + 1000, p.crash + 2300]) console.log(r(t), 'cage', r(e.probe(t).cage), 'w', e.probe(t).w === null ? '-' : r(e.probe(t).w));
