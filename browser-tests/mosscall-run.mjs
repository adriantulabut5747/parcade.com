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

// Area 9's lookout film (mosscall.js) start to end, and with a Skip, plus the land's live layer (mosslife.js drawMoss) along the whole
// road with every state of the gate-1 monkey, the troop, the fox walking, running, jumping and sitting. Node, stub canvas, NaN checks.
// Run: node browser-tests/mosscall-run.mjs
const { createMossCall } = await import('../site/mosscall.js');
const { drawMoss, resetMoss } = await import('../site/mosslife.js');
const { ROADS } = await import('../site/campaign.js');
const road = ROADS.find((r) => r.moss);
const views = [{ l: 3900, t: -300, w: 1920, h: 1080 }, { l: 4100, t: -150, w: 900, h: 420 }];
for (const view of views) {
  for (const skipAt of [null, 3000]) {
    const e = createMossCall(0, 'PARCORE');
    const you = { x: 4520, y: 120, f: 1 };
    let now = 1000;
    let gone = false;
    let zMin = 9;
    let xMax = 0;
    let prev = null;
    let jump = 0;
    const lens = { l: view.l + 40, t: view.t + 10, z: 1 };
    for (; now < 30000; now += 16) {
      try {
        e.hero(ctx, you, 0, now);
        e.tick(now);
        if (skipAt !== null && now - 1000 >= skipAt && now - 1000 < skipAt + 16) e.skip(now);
        const cam = e.camera(now, view, lens);
        if (cam && !prev && (Math.abs(cam.x - (lens.l + view.w / 2)) > 0.5 || cam.z !== 1)) throw new Error('the film does not start where the road camera was');
        if (cam && prev && skipAt === null) jump = Math.max(jump, Math.hypot(cam.x - prev.x, cam.y - prev.y), Math.abs(Math.log(cam.z / prev.z)) * 400);
        if (cam) prev = cam;
        if (cam) {
          for (const k of ['x', 'y', 'z']) if (!Number.isFinite(cam[k])) throw new Error('camera ' + k + ' = ' + cam[k]);
          zMin = Math.min(zMin, cam.z);
          xMax = Math.max(xMax, cam.x);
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
    if (!gone) fail('film:', 'never ended');
    if (skipAt === null && xMax < 6000) fail('film:', `the camera never reached the gate (${xMax})`);
    if (jump > 45) fail('film:', `the camera jumps ${jump.toFixed(1)} in one frame`);
    console.log(`film ok ${view.w}x${view.h} skip ${skipAt}: ${now - 1000} ms, widest z ${zMin.toFixed(2)}, furthest x ${Math.round(xMax)}, biggest step ${jump.toFixed(1)}`);
  }
}
// The land's live layer.
resetMoss();
const camp = (mk, x) => ({ dn: 1, fd: 1, fp: 0, fo: x > 6600 ? 1 : 0, ms: { tk: 100, mk, sl: [0, 0], pb: [0, 0], dn: 0, to: [8150, 1, 10, 1], co: [] }, pz: { p: [0, 0, 0, 0, 0, 0, 0], g: [1, 1, 1, 1, 1], l: [420] } });
let now = 5000;
try {
  // Walk, run and jump along the green shelf with the fox behind; the troop and the thief in every state.
  const mks = [[0, 0], [2, 3], [2, 10], [3, 5], [3, 200], [4, 5], [4, 30]];
  let x = 1300;
  let y = 120;
  for (let i = 0; i < 2400; i++, now += 16) {
    const speed = i % 600 < 200 ? 2 : i % 600 < 400 ? 6 : 0;
    x += speed;
    const g = (road.platforms.filter((p) => x > p.x && x < p.x + p.w && !p.off && p.y >= y - 200).sort((a, b) => a.y - b.y)[0]?.y) ?? y;
    const air = i % 150 > 130;
    y = air ? g - 40 : g;
    const mk = mks[Math.floor(i / 40) % mks.length];
    const eye = { l: x - 700, t: -300, w: 1920, h: 1080 };
    drawMoss(ctx, road, eye, camp(mk, x), now, { x, y, g: !air, vx: speed, ds: false }, i % 97 === 0 ? i : 0);
    if (x > 7000) x = 1300;
  }
} catch (err) {
  fail('land draw error:', err);
}
console.log('land drawn: troop, thief, fox');
// The fox and the lift (Adrian, Nov 26: it floated up the shaft): you walk onto the raft and ride it up; it hops on, rides, walks off.
{
  const { foxNow } = await import('../site/mosslife.js');
  resetMoss();
  let x = 3700;
  let y = 420;
  let raft = 420;
  let rode = false;
  let t = 9000;
  const step = (n, fn) => {
    for (let i = 0; i < n; i++, t += 33) {
      fn?.();
      const c = { ...camp([0, 0], x), pz: { p: [0, 0, 0, 0, 0, 0, 0], g: [1, 1, 1, 1, 1], l: [raft] } };
      drawMoss(ctx, road, { l: x - 700, t: -300, w: 1920, h: 1080 }, c, t, { x, y, g: true, vx: 0, ds: false }, 0);
      const f = foxNow();
      if (!Number.isFinite(f.x) || !Number.isFinite(f.y)) fail('fox:', `NaN at ${x},${y}`);
      if (raft > 150 && raft < 400 && !f.air && f.y === raft && f.x > 3895 && f.x < 3995) rode = true;
    }
  };
  step(120);
  step(82, () => (x = Math.min(3945, x + 3)));
  step(75, () => (y = raft = Math.max(120, raft - 4)));
  step(40);
  step(70, () => (x += 3));
  const f = foxNow();
  if (!rode) fail('fox:', 'never rode the raft up');
  if (f.air || f.y !== 120 || f.x < 3990) fail('fox:', `not on the top floor after the ride (${f.x.toFixed(0)}, ${f.y.toFixed(1)}, air ${f.air})`);
  console.log(`fox rode the lift and walked off at ${f.x.toFixed(0)}, ${f.y}`);
}
