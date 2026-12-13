// Runs Area 20's entrance (tea.js) start to end in Node on a stub canvas: the opening (first time, and a rematch that goes straight to
// the walk) and the landing (first meeting and rematch), and reports the first error or bad camera number. Run: node browser-tests/tea-run.mjs
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'canvas') return { width: 100, height: 100 };
    if (['setTransform', 'translate', 'rotate', 'scale', 'drawImage', 'fillRect', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect'].includes(k)) return (...a) => bad(k, a);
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

const { createTeaOpen, teaEntrance } = await import('../site/tea.js');
const { STOPS } = await import('../site/campaign.js');
const { VOW_CLIMB } = await import('../site/sim.js');
const stop = STOPS.find((s) => s.name === 'Mae & Kalpe');
const at = (x, y) => [x, y];
const check = (cam) => {
  for (const k of ['x', 'y', 'z', 'roll', 'west']) if (cam && !Number.isFinite(cam[k] ?? 0)) throw new Error('camera ' + k + ' = ' + cam[k]);
};
for (const view of [{ l: -70, t: -79, w: 1100, h: 619 }, { l: -70, t: -285, w: 1100, h: 825 }]) {
  // The opening.
  for (const met of [false, true]) {
    let walked = 0;
    const e = createTeaOpen(0, 'Parcore', met, { walk: () => walked++ });
    const you = { hero: 0, color: '#ff5a4d', x: VOW_CLIMB.start.x, y: VOW_CLIMB.start.y, f: 1, t: 0, gun: 0 };
    let now = 1000;
    let last = null;
    for (; now < 120000; now += 16) {
      try {
        e.tick(now);
        const cam = e.camera(now, view);
        check(cam);
        if (cam) last = cam;
        e.back(ctx, now);
        e.hero(ctx, you, 0, now);
        e.hero(ctx, you, 1, now);
        e.front(ctx, now);
        e.over(ctx, now, view, at);
        if (e.done(now)) break;
      } catch (err) {
        console.log(`opening error (${met ? 'rematch' : 'first'}, view.t ${view.t}) at t=${now - 1000} ms:`, err.stack);
        process.exit(1);
      }
    }
    // Walking: it keeps drawing their tea and hands the camera back.
    e.front(ctx, now + 500);
    if (e.camera(now + 500, view) !== null || e.escape) throw new Error('the walk should have the camera and the keys');
    const home = view.l + view.w / 2;
    const want = Math.max(VOW_CLIMB.dx + home, Math.min(home, you.x));
    if (!met && (Math.abs(last.x - want) > 1 || Math.abs(last.y - (view.t + view.h / 2)) > 1 || Math.abs(last.z - 1) > 0.01)) throw new Error(`the last frame doesn't match the walk's camera: ${JSON.stringify(last)} vs x ${want}`);
    console.log(`opening ${met ? 'rematch' : 'first time'}, view.t ${view.t}: ${e.done(now) ? `walk at ${((now - 1000) / 1000).toFixed(1)} s` : 'never ended'}, walk hook ${walked}x`);
  }
  // The landing.
  for (const met of [false, true]) {
    let cards = 0;
    const e = teaEntrance(stop, 0, 1, (show) => show && cards++, met, 'Parcore');
    const you = { hero: 0, color: '#ff5a4d', x: 90, y: 420, f: 1, t: 0, gun: 0 };
    let now = 1000;
    let ended = false;
    for (; now < 120000; now += 16) {
      try {
        e.tick(now);
        check(e.camera(now, view));
        e.back(ctx, now);
        e.hero(ctx, you, 0, now);
        e.hero(ctx, you, 1, now);
        e.hero(ctx, you, 2, now);
        e.front(ctx, now);
        e.over(ctx, now, view, at);
        if (e.done(now)) {
          ended = true;
          break;
        }
      } catch (err) {
        console.log(`landing error (${met ? 'rematch' : 'first'}, view.t ${view.t}) at t=${now - 1000} ms:`, err.stack);
        process.exit(1);
      }
    }
    if (e.hero(ctx, you, 1, now + 16)) throw new Error('after the film the room draws them');
    console.log(`landing ${met ? 'rematch' : 'first meeting'}, view.t ${view.t}: ${ended ? `ran to the end, ${((now - 1000) / 1000).toFixed(1)} s, card ${cards}x` : 'never ended'}`);
  }
}
