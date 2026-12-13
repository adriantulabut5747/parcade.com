// Runs Area 3's "Last Call" films (lastcall.js) start to end in Node on a stub canvas and reports the first error or bad number.
// Behind the wall, through the wall, the chase (run right, jumping now and then, a dash at the fire), the ledge, the lower landing, the
// raid (raid.js), the way down (descent.js: K then J in the ambush). Each once straight and once with Skip pressed now and then.
// Run: node browser-tests/lastcall-run.mjs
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
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve(), load: noop, check: () => true } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { KEY } = await import('../site/sim.js');
// heroes.js first: loading lastcall.js first hits boss.js before sniper.js's O is set (an import cycle).
await import('../site/heroes.js');
const L = await import('../site/lastcall.js');
const { createStandoff } = await import('../site/standoff.js');
const { createRaid } = await import('../site/raid.js');
const { createDescent } = await import('../site/descent.js');
const view = { l: 0, t: 0, w: 960, h: 540 };

// What you press while a part is yours: the chase runs right (a jump every 1.5 s, a dash every 2 s); the boys wait on K.
function keysFor(name, t, sc) {
  if (!sc.playing()) return 0;
  // The chase (second pass): jump twice every 0.7 s, dash every 1.1 s, J often (the throws wait for it).
  if (name === 'chase') return KEY.RIGHT | (t % 700 < 32 || (t % 700 > 200 && t % 700 < 232) ? KEY.JUMP : 0) | (t % 1100 < 32 ? KEY.DASH : 0) | (t % 300 < 32 ? KEY.SHOOT : 0);
  // The cable house: every freeze's key in turn (dash, jump, jump, J), and D held for the walk.
  if (name === 'ledge') return KEY.RIGHT | (t % 400 < 32 ? KEY.DASH | KEY.JUMP | KEY.SHOOT : 0);
  // The tunnel: D held (let go now and then); the boys: K.
  if (name === 'descent') return sc.peek().ph === 'walk' ? (t % 3000 < 2400 ? KEY.RIGHT : 0) : t % 600 < 150 ? KEY.SKILL : t % 600 >= 300 && t % 600 < 450 ? KEY.SHOOT : 0;
  // The radio: walk left to it, J now and then.
  if (name === 'raid') return KEY.LEFT | (t % 400 < 32 ? KEY.SHOOT : 0);
  // The lower landing: up while he works the bolt or only aims at your stop (the bait), down the moment he locks on or fires.
  if (name === 'cover') {
    const p = sc.peek();
    // The list in the intro: J now and then closes it.
    if (p.phase === 'intro') return t % 400 < 32 ? KEY.SHOOT : 0;
    return !p.round && (p.s === 'reload' || p.s === 'aim') ? KEY.SHOOT : 0;
  }
  return 0;
}
const films = { dinner: L.createDinner, behind: L.createBehind, through: L.createThrough, out: L.createRunOut, chase: L.createChase, ledge: L.createLedge, cover: createStandoff, raid: createRaid, descent: createDescent };
// node browser-tests/lastcall-run.mjs raid descent: only those.
const only = process.argv.slice(2);
for (const [name, make] of Object.entries(films)) {
  if (only.length && !only.includes(name)) continue;
  for (const skipping of [false, true]) {
    let done = false;
    const sc = make('Parcore', () => (done = true));
    let now = 1000;
    sc.frame(ctx, view, 2, 1, now);
    for (; !done && now < 240000; now += 16) {
      if (skipping && !sc.playing() && now % 5000 < 16) sc.skip();
      try {
        sc.frame(ctx, view, 2, keysFor(name, now, sc), now);
      } catch (e) {
        console.log(`${name} ${skipping ? 'skipping' : 'straight'}: error at ${now - 1000} ms:`, e.stack);
        process.exit(1);
      }
    }
    if (!done) {
      console.log(`${name} ${skipping ? 'skipping' : 'straight'}: never ended`);
      process.exit(1);
    }
    console.log(`${name} ${skipping ? 'skipping' : 'straight'}: ended at ${now - 1000} ms`);
  }
}
// The fight's live layer, once.
L.drawBodies(ctx, 2);
const { drawSpeakLive } = await import('../site/speakeasy.js');
drawSpeakLive(ctx, 5000, { door: 0.5 });
console.log('live layer ok');
