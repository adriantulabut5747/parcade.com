// Runs Area 2's hotel films (warroom.js, vent.js) start to end in Node on a stub canvas and reports the first error or bad number.
// The War Room: J through the clear, then in the room walk left and right with J now and then (the Messenger, his lift, the vent).
// The vent: D held while it's yours, J now and then (the talk, the lift's vent, the kick). Each once straight and once skipping.
// Run: node browser-tests/hotel-run.mjs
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
    if (['setTransform', 'transform', 'translate', 'rotate', 'scale', 'drawImage', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'fillRect', 'rect', 'roundRect', 'clearRect'].includes(k)) return (...a) => bad(k, a);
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
globalThis.innerWidth = 960;
globalThis.innerHeight = 540;
globalThis.devicePixelRatio = 1;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { KEY } = await import('../site/sim.js');
const { createWarRoom } = await import('../site/warroom.js');
const { createVent } = await import('../site/vent.js');
const view = { l: 0, t: 0, w: 960, h: 540 };

const tap = (t, every) => (t % every < 16 ? KEY.SHOOT : 0);
function keysFor(name, t, sc) {
  if (name === 'warroom') {
    // Dec 8: the choice is K (kill) or L (spare); L here.
    if (!sc.playing()) return tap(t, 300) | (t % 900 < 16 ? KEY.SKILL2 : 0);
    return (Math.floor(t / 7000) % 2 ? KEY.RIGHT : KEY.LEFT) | tap(t, 500);
  }
  return (sc.playing() ? KEY.RIGHT : 0) | tap(t, 700);
}
const films = { warroom: createWarRoom, vent: createVent };
for (const [name, make] of Object.entries(films)) {
  for (const skipping of [false, true]) {
    let done = false;
    const sc = make('Parcore', () => (done = true));
    let now = 1000;
    sc.frame(ctx, view, 2, 1, now);
    for (; !done && now < 300000; now += 16) {
      if (skipping && !sc.playing() && now % 5000 < 16) sc.skip();
      try {
        sc.frame(ctx, view, 2, keysFor(name, now, sc), now);
      } catch (e) {
        console.log(`${name} ${skipping ? 'skipping' : 'straight'}: error at ${now - 1000} ms:`, e.stack);
        process.exit(1);
      }
    }
    console.log(`${name} ${skipping ? 'skipping' : 'straight'}: ${done ? 'ended' : 'NEVER ENDED'} at ${now - 1000} ms`);
    if (!done) process.exit(1);
  }
}
// The Counting House's layer over the play plane (its light map and beams), once at each end of the room.
const C = await import('../site/counting.js');
C.drawOver(ctx, view, null, 5000);
C.drawOver(ctx, { l: 1500, t: 0, w: 960, h: 540 }, { l: 1500, t: 100, z: 1.2 }, 9000);
console.log('counting over ok');
