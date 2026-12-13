// Area 1's train, side by side (sidetrain.js, sidefilm.js, train.js): the meeting film, the three beats, the drops, the jumper and the
// split (Nov 28, latest: no drops, no jumper), frame by frame in Node on a stub canvas; reports the first error or bad number. Run: node browser-tests/side-run.mjs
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

const { drawTrainWorld, drawTrainOver, trainSees, resetTrain } = await import('../site/train.js');
const { createSideFilm } = await import('../site/sidefilm.js');
const { BIGS, MEET_MS, BEAT_MS } = await import('../site/trainmap.js');
resetTrain();
const view = { l: 0, t: 0, w: 960, h: 540 };
const big = BIGS;
let now = 100000;
const sd = [0, 0, 0, 0, 0];
const br = [];
let you = [big[0].x + 60, big[0].top];
const film = createSideFilm(you);
const step = (ms) => {
  const v = { ...view, l: you[0] - 480, t: -88, w: 1116, h: 628 };
  trainSees(you, []);
  drawTrainWorld(ctx, v, { sd, br }, now, 0.5);
  drawTrainOver(ctx, v, { sd, br }, now);
  now += ms;
};
try {
  sd[0] = 1;
  for (let t = 0; t <= MEET_MS + 100; t += 16) {
    film.tick(t);
    const c = film.camera(t, view, { l: you[0] - 480, t: 0, z: 1 });
    if (![c.x, c.y, c.z].every(Number.isFinite)) throw new Error('film camera ' + JSON.stringify(c));
    film.over(ctx, t, view);
    step(16);
  }
  if (!film.gone(MEET_MS + 100)) throw new Error('film never ended');
  // The beats: walk each car while its beat plays.
  for (let b = 0; b < 3; b++) {
    sd[b + 1] = 1;
    you = [big[b].x + 40, big[b].top];
    for (let t = 0; t < BEAT_MS[b] + 200; t += 16) {
      you = [Math.min(big[b].x + big[b].w - 40, you[0] + 1.5), big[b].top];
      step(16);
    }
  }
  sd[4] = 1;
  for (let t = 0; t < 12000; t += 16) step(16);
  console.log('side by side: film, three beats and the split ran clean');
} catch (e) {
  console.log('error:', e.stack);
  process.exit(1);
}
