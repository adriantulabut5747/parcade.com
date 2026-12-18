// A stub canvas and page for the film tests in Node: every draw call checked for NaN and negative radii (beast-run.mjs; the older tests each
// carry their own copy).
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
export const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => { const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse: () => m, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }), multiply: () => m }; return m; };
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h) * 4) });
    if (k === 'canvas') return { width: 1920, height: 1080, getContext: () => ctx };
    if (['setTransform', 'transform', 'translate', 'rotate', 'scale', 'drawImage', 'fillRect', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect', 'fillText'].includes(k)) return (...a) => bad(k, a);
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
