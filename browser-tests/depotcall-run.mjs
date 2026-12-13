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
    if (k === 'canvas') return { width: 100, height: 100 };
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

const fail = (what, err) => {
  console.log(what, err.stack ?? err);
  process.exit(1);
};


// Area 1's call on the depot hut's roof (depotcall.js, Dec 5) start to end, and with a Skip, on a big and a small screen: no NaN camera,
// no jump between frames, it starts where the road camera was and reaches the hotel. Node, stub canvas.
// Run: node browser-tests/depotcall-run.mjs
// campaign.js first, as the page loads them (depotcall.js first reaches boss.js before sniper.js is ready).
const { DROP_ROAD } = await import('../site/campaign.js');
const { createDepotCall } = await import('../site/depotcall.js');
const views = [{ l: 2900, t: -200, w: 1920, h: 1080 }, { l: 3100, t: -100, w: 900, h: 420 }];
for (const view of views) {
  for (const skipAt of [null, 3000]) {
    const e = createDepotCall(0, 'PARCORE', DROP_ROAD);
    const you = { x: 3480, y: 244, f: 1 };
    const lens = { l: view.l, t: view.t, z: 1 };
    let now = 1000;
    let prev = null;
    let jump = 0;
    let xMax = 0;
    let gone = false;
    for (; now < 40000; now += 16) {
      try {
        e.hero(ctx, you, 0, now);
        e.tick(now);
        if (skipAt !== null && now - 1000 >= skipAt && now - 1000 < skipAt + 16) e.skip(now);
        const cam = e.camera(now, view, lens);
        if (cam && !prev && (Math.abs(cam.x - (lens.l + view.w / 2)) > 0.5 || cam.z !== 1)) throw new Error('the film does not start where the road camera was');
        if (cam && prev && skipAt === null) jump = Math.max(jump, Math.hypot(cam.x - prev.x, cam.y - prev.y) * cam.z, Math.abs(Math.log(cam.z / prev.z)) * 400);
        if (cam) {
          for (const k of ['x', 'y', 'z']) if (!Number.isFinite(cam[k])) throw new Error('camera ' + k + ' = ' + cam[k]);
          xMax = Math.max(xMax, cam.x);
          prev = cam;
        }
        e.over(ctx, now, view);
        e.bars(now);
        if (e.gone(now)) {
          gone = true;
          break;
        }
      } catch (err) {
        fail(`film error at ${now - 1000} ms (skip ${skipAt}):`, err);
      }
    }
    if (!gone) fail('never ended', `skip ${skipAt}`);
    if (skipAt === null && xMax < DROP_ROAD.snow.wall) fail('never reached the hotel', xMax);
    // Screen px a frame at 60 fps: the long move to the hotel is fast but must stay a glide.
    if (skipAt === null && jump > 60) fail('the camera jumps', jump.toFixed(1));
    console.log(`depot call ${view.w}x${view.h} skip ${skipAt}: ran to the end in ${now - 1000} ms, furthest ${xMax.toFixed(0)}, biggest step ${jump.toFixed(1)}`);
  }
}
process.exit(0);
