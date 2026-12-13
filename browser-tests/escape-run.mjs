// William's outro "Whiteout" (escape.js, Dec 6): runs it start to end in Node on a stub canvas from several fall spots (left of the
// bench, right of it), with the walkway home, mid-ride and out, you on a floor or on the walkway, and a Skip; reports the first error or
// bad camera number, and checks it ends. Run: node browser-tests/escape-run.mjs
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
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve() } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { createEscape } = await import('../site/escape.js');
const view = { l: -40, t: -60, w: 1040, h: 585 };
// fx: where he went in; wk: the walkway's clock in steps (0 home, ~600 mid-ride, ~800 out); you: where you stood.
const runs = [
  { name: 'right, home', c: { fx: 760, wk: 0 }, you: [400, 420] },
  { name: 'right, mid-ride', c: { fx: 880, wk: 620 }, you: [520, 270] },
  { name: 'left, out', c: { fx: 60, wk: 800 }, you: [180, 270] },
  { name: 'under the bench', c: { fx: 300, wk: 0 }, you: [300, 420] },
  { name: 'you on the walkway', c: { fx: 700, wk: 0 }, you: [760, 195] },
  { name: 'skip', c: { fx: 760, wk: 0 }, you: [400, 420], skip: 3000 },
  { name: 'you in the air', c: { fx: 760, wk: 0 }, you: [330, 300] },
  { name: 'you up high, left', c: { fx: 760, wk: 0 }, you: [150, 270] },
  { name: 'you on the stack', c: { fx: 300, wk: 0 }, you: [780, 345] },
];
for (const r of runs) {
  let ended = 0;
  const e = createEscape(r.c, 0, '#4d8aff', () => ended++);
  const o = { hero: 0, color: '#ff5a4d', x: r.you[0], y: r.you[1], f: 1, t: 0, gun: 0 };
  let t = 0;
  try {
    for (; t < 30000 && !e.done(); t += 16) {
      if (r.skip && t >= r.skip && !r.skipped) (r.skipped = true), e.skip(t);
      e.tick(t);
      const cam0 = e.camera(t, view);
      e.back(ctx, t);
      e.hero(ctx, o, 0, t);
      e.front(ctx, t);
      e.over(ctx, t, view);
      const cam = e.camera(t, view);
      if (cam && ![cam.x, cam.y, cam.z].every(Number.isFinite)) throw new Error('camera ' + JSON.stringify(cam));
      const me = e.youAt(t);
      if (me && !me.air && ![420, 345, 270, 195].includes(me.y)) throw new Error('off any floor ' + JSON.stringify(me));
      const dx = e.walkDx(t);
      if (!Number.isFinite(dx)) throw new Error('walkDx ' + dx);
    }
  } catch (err) {
    console.log(`${r.name}: at ${t} ms`, err.stack ?? err);
    process.exit(1);
  }
  if (ended !== 1) {
    console.log(`${r.name}: ended ${ended} times by ${t} ms`);
    process.exit(1);
  }
  const fin = e.youAt(t);
  if (!r.skip && (Math.abs(fin.x - 425) > 2 || fin.y !== 420)) {
    console.log(`${r.name}: ended at ${fin.x}, ${fin.y}, not Area 18's spot`);
    process.exit(1);
  }
  console.log(`${r.name}: ok, ${(t / 1000).toFixed(1)} s`);
}
