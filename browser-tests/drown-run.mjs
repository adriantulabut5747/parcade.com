// Draws Area 14 (The Drowned Way: drownway.js's back and over, art.js drawRoad between) in Node on a stub canvas, the camera walked along the whole road
// while a real room runs, and reports the first error or bad number. Run: node browser-tests/drown-run.mjs
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const ctx = new Proxy(
  {},
  {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getTransform') return () => { const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse: () => m, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }), multiply: () => m }; return m; };
      if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      if (k === 'canvas') return { width: 100, height: 100, getContext: () => ctx };
      if (k === 'arc' || k === 'ellipse')
        return (...a) => {
          bad(k, a);
          if (a[2] < 0 || (k === 'ellipse' && a[3] < 0)) throw new Error(k + ' negative radius ' + a.join(','));
        };
      return (...a) => bad(String(k), a);
    },
    set(o, k, v) {
      o[k] = v;
      return true;
    },
  },
);
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop, append: noop, setAttribute: noop, dataset: {} });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve() } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class {
  set src(v) {}
};

// As the browser does: client.js imports art.js before anything else.
await import('../site/art.js');
const { SHORE_ROAD, STOPS, createRoad } = await import('../site/campaign.js');
const { ANGLER } = await import('../site/sim.js');
const { drawRoad } = await import('../site/art.js');
const { drawAsleep } = await import('../site/beast.js');
const { drawDrownBack, drawDrownOver } = await import('../site/drownway.js');

// Its two halves: the cave up to Harry's pet, then Shade's black past the canal (Dec 18).
let frames = 0;
for (const road of [STOPS.find((s) => s.road?.drown).road, SHORE_ROAD]) {
let last = null;
const made = createRoad({ kind: 'road', road }, ANGLER, (m) => (last = m));
const me = made.game.players[0];
let seq = 0;
let now = 1000;
for (let x = 0; x < road.end; x += 40) {
  const pl = road.platforms.find((p) => !p.crumble && x > p.x && x < p.x + p.w);
  if (pl) Object.assign(me, { x, y: pl.y, vx: 0, vy: 0, g: true, i: 0 });
  made.send(JSON.stringify({ s: ++seq, b: 0 }));
  made.tick();
  now += 33;
  try {
    const view = { l: x - 360, t: -40, w: 1040, h: 585 };
    drawDrownBack(ctx, road, view, now);
    if (road.pet) drawAsleep(ctx, view, now);
    drawRoad(ctx, road, view, last?.camp, seq, 0.5, now);
    drawDrownOver(ctx, road, view, now);
    frames++;
  } catch (err) {
    console.log(`error at x ${x}:`, err.stack ?? err);
    process.exit(1);
  }
}
}
console.log(`Area 14: ${frames} frames drawn, no errors`);
