// Runs Area 19's entrance (duel.js) start to end in Node on a stub canvas, first meeting and rematch, and reports the first error or bad
// camera number. Run: node browser-tests/duel-run.mjs
const noop = () => {};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return this; }, multiply() { return this; }, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }) });
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return () => ({ addColorStop: noop });
    if (k === 'getImageData' || k === 'createImageData') return (a, b, w = a, h = b) => ({ data: new Uint8ClampedArray(4 * Math.max(1, w * h)) });
    if (k === 'canvas') return { ...el(), width: 100, height: 100 };
    if (['setTransform', 'translate', 'rotate', 'scale', 'drawImage', 'fillRect', 'moveTo', 'lineTo'].includes(k)) return (...a) => { if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(',')); };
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

const { createEntrance } = await import('../site/entrance.js');
const { STOPS } = await import('../site/campaign.js');
const { NINJA } = await import('../site/sim.js');
const stop = STOPS.find((s) => s.kind === 'fight' && s.hero === NINJA && !s.also);
const you = { hero: 0, color: '#ff5a4d', x: 0, y: 0, f: 1, t: 0, gun: 0 };
const boss = { hero: NINJA, color: '#ff5a4d', x: 0, y: 0, f: -1, t: 0, gun: 0 };
// A 16:9 screen as the page sizes it (MIN_VIEW_W 1100), and a tall 4:3 one.
for (const view of [{ l: -70, t: -79, w: 1100, h: 619 }, { l: -70, t: -285, w: 1100, h: 825 }]) {
  for (const met of [false, true]) {
    let cards = 0;
    const e = createEntrance(stop, 0, 1, (show) => show && cards++, met, 'Parcore');
    let now = 1000;
    let ended = false;
    for (; now < 220000; now += 16) {
      try {
        e.tick(now);
        const cam = e.camera(now, view);
        for (const k of ['x', 'y', 'z', 'roll', 'west', 'high']) if (cam && !Number.isFinite(cam[k] ?? 0)) throw new Error('camera ' + k + ' = ' + cam[k]);
        e.back(ctx, now);
        e.hero(ctx, you, 0, now);
        e.hero(ctx, boss, 1, now);
        e.front(ctx, now);
        e.over(ctx, now, view, (x, y) => [x, y]);
        if (e.done(now)) {
          ended = true;
          break;
        }
      } catch (err) {
        console.log(`error (${met ? 'rematch' : 'first'}, view.t ${view.t}) at t=${now - 1000} ms:`, err.stack);
        process.exit(1);
      }
    }
    console.log(`${met ? 'rematch' : 'first meeting'}, view.t ${view.t}: ${ended ? `ran to the end, ${((now - 1000) / 1000).toFixed(1)} s, card ${cards}x` : 'never ended'}`);
  }
}
