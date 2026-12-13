// Area 1's train, side by side (sidetrain.js, sidefilm.js, train.js): the meeting film, the three beats, the drops, the jumper and the
// split, frame by frame in Node on a stub canvas; reports the first error or bad number. Run: node browser-tests/side-run.mjs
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

// Area 1's get-off (offtrain.js over the train, then sewer.js), frame by frame. Run: node browser-tests/offtrain-run.mjs
globalThis.performance ??= { now: () => Date.now() };
const { drawTrainWorld, drawTrainOver, trainSees, resetTrain, trainDev } = await import('../site/train.js');
const { createOffTrain } = await import('../site/offtrain.js');
const { createSewer } = await import('../site/sewer.js');
const { carOf, DECK } = await import('../site/trainmap.js');
resetTrain();
const view = { l: 0, t: 0, w: 960, h: 540 };
const open = carOf('open');
const you = [open.x + open.w - 60, DECK];
let ended = null;
for (const skip of [false, true]) {
  ended = null;
  const film = createOffTrain(1, 'You', (s) => (ended = s));
  let now = 50000;
  let t = 0;
  while (ended === null && t < 40000) {
    film.tick(now);
    const c = film.camera(now, view, { l: you[0] - 480, t: 0, z: 1 });
    if (c && ![c.x, c.y, c.z].every(Number.isFinite)) throw new Error('camera ' + JSON.stringify(c) + ' at ' + t);
    const z = c?.z ?? 1;
    const v = { l: (c?.x ?? you[0]) - 480 / z, t: (c?.y ?? 300) - 270 / z, w: 960 / z, h: 540 / z };
    trainSees(you, []);
    drawTrainWorld(ctx, v, null, now, 0.5);
    film.hero(ctx, { x: you[0], y: you[1] }, 1, now);
    drawTrainOver(ctx, v, null, now);
    film.front(ctx, now);
    film.over(ctx, now, view);
    if (!Number.isFinite(trainDev.shift)) throw new Error('shift ' + trainDev.shift);
    if (skip && t >= 3000 && t < 3016) film.skip(now);
    now += 16;
    t += 16;
  }
  if (ended === null) throw new Error('off-train film never ended');
  if (ended !== skip) throw new Error('skipped flag wrong');
  console.log(`off-train ${skip ? 'skipped' : 'whole'}: ended at ${t} ms, cut ${film.cut}, shift ${trainDev.shift.toFixed(2)}`);
}
// The sewer: its clips, the jump you play (a fresh press of jump, key 4), then the ladder (held W), then the film to the cover; again
// from a skip (it lands on the jump), and a skip past the climb (it ends, skipped). The key is pressed and let go in turn.
for (const [label, at, skipAt, hold] of [['whole', null, null, 4], ['from the climb', 'climb', null, 4], ['skipped early', null, 2000, 4], ['skipped past the climb', 'climb', 9000, 0]]) {
  let done = null;
  const sewer = createSewer('You', (s) => (done = s), at);
  let t = 0;
  let waited = false;
  for (let now = 1000; done === null && t < 60000; now += 16, t += 16) {
    if (skipAt !== null && t >= skipAt && t < skipAt + 16) sewer.skip();
    sewer.frame(ctx, view, 2, Math.floor(t / 100) % 2 ? hold : 0, now);
    if (sewer.playing() && !waited && at === null) waited = t;
  }
  if (at === null && !waited) throw new Error('the jump never waited on you: ' + label);
  if (done === null) throw new Error('sewer never ended: ' + label);
  console.log(`sewer ${label}: ended at ${t} ms, skipped ${done}${waited ? `, the jump waited at ${waited} ms` : ''}`);
}
// The manhole film over the depot road (its hero and camera; the road itself isn't drawn here).
{
  const { createManhole } = await import('../site/manhole.js');
  let ended = false;
  const film = createManhole(1, () => (ended = true));
  let now = 1000;
  for (let t = 0; t < 20000 && !film.gone(now); t += 16, now += 16) {
    film.tick(now);
    const c = film.camera(now, view, null);
    if (c && ![c.x, c.y, c.z].every(Number.isFinite)) throw new Error('manhole camera ' + JSON.stringify(c));
    film.hero(ctx, { x: 3204, y: 420 }, 1, now);
    film.over(ctx, now, view);
  }
  if (!ended) throw new Error('manhole film never ended');
  console.log('manhole: ended');
}
console.log('ok');
