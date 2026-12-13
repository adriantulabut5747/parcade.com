// Runs Area 2's winery (winery.js) start to end in Node on a stub canvas and reports the first error or bad number.
// The stair film, then the cellar played: D to the far wall, J, A to get clear, J. Then once more with Skip at each part.
// Run: node browser-tests/winery-run.mjs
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
    if (['setTransform', 'translate', 'rotate', 'scale', 'drawImage', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'fillRect', 'rect', 'roundRect'].includes(k)) return (...a) => bad(k, a);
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
ctx.globalAlpha = 1;
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve(), load: noop } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { KEY } = await import('../site/sim.js');
const { createWinery, WINERY_T } = await import('../site/winery.js');
const view = { l: 0, t: 0, w: 960, h: 540 };

for (const skipping of [false, true]) {
  let done = false;
  const sc = createWinery('Parcore', () => (done = true));
  let now = 1000;
  sc.frame(ctx, view, 2, 1, now);
  // The cellar's script, from when it's yours: D to the wall, J; A back behind the bin, J.
  let playAt = -1;
  // The rope first (S held, a pause on the way down), then the cart and the cut (films), then the cellar.
  let stage = 'rope';
  let stageAt = 0;
  const log = [];
  for (; !done && now < 200000; now += 16) {
    let keys = 0;
    const playing = sc.playing();
    if (playing && playAt < 0) {
      playAt = now;
      log.push(`yours at ${now - 1000} ms`);
    }
    if (stage === 'rope' && playAt >= 0 && !playing) {
      stage = 'film';
      log.push(`cart at ${now - 1000} ms`);
    }
    if (stage === 'film' && playing) {
      stage = 'walk';
      playAt = now;
      log.push(`cellar at ${now - 1000} ms`);
    }
    if (playing) {
      if (stage === 'rope') {
        keys = now - playAt > 2000 && now - playAt < 3000 ? 0 : KEY.DOWN;
      } else if (stage === 'walk') {
        keys = KEY.RIGHT;
        // At the wall (Nov 29: inkwatch.js holds the keys ~9 s on the way, so not by the clock alone).
        if (now - playAt > 9000 && sc.peek().x > 1560) {
          keys = KEY.SHOOT;
          stage = 'set';
          stageAt = now;
        }
      } else if (stage === 'set') {
        stage = 'back';
        stageAt = now;
        log.push(`charges set, clear at ${now - 1000} ms`);
      } else if (stage === 'back') {
        keys = KEY.LEFT;
        if (now - stageAt > 2500) {
          keys = KEY.SHOOT;
          stage = 'fired';
          log.push(`detonate at ${now - 1000} ms`);
        }
      }
    } else if (skipping && now % 4000 < 16) sc.skip();
    try {
      sc.frame(ctx, view, 2, keys, now);
    } catch (e) {
      console.log(`${skipping ? 'skipping' : 'straight'}: error at ${now - 1000} ms:`, e.stack);
      process.exit(1);
    }
  }
  if (!done) {
    console.log(`${skipping ? 'skipping' : 'straight'}: never ended (${log.join('; ')})`);
    process.exit(1);
  }
  console.log(`${skipping ? 'skipping' : 'straight'}: ran to the end in ${now - 1000} ms (${log.join('; ')}); stair film ${WINERY_T.END} story ms`);
}
