// Draws Area 11 (The Sunken Steps, sunkart.js) and its hidden cave in Node on a stub canvas, the camera walked along the whole road
// while a real room runs (the boulders, the head, the surge, the little ones, the cave-in), and reports the first error or bad number.
// Run: node browser-tests/sunk-run.mjs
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
      if (k === 'canvas') return { width: 100, height: 100 };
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

// fx.js first: from killpit.js, art.js's drownart.js now reaches mossart.js before rootwater.js has run.
await import('../site/fx.js');
const { SUNK_ROAD, HIDDEN_ROAD, createRoad } = await import('../site/campaign.js');
const { BOURBON } = await import('../site/sim.js');
const { drawSunkBack, drawSunkOver } = await import('../site/sunkart.js');

for (const road of [SUNK_ROAD, HIDDEN_ROAD]) {
  let last = null;
  const made = createRoad({ kind: 'road', road }, BOURBON, (m) => (last = m));
  const me = made.game.players[0];
  let seq = 0;
  let now = 1000;
  let frames = 0;
  for (let x = 0; x < road.end; x += 40) {
    // Walk the room along with the camera: stand on whatever floor is under x (so the head, the surge and the rocks wake up).
    const pl = road.platforms.find((p) => !p.ramp && !p.crumble && x > p.x && x < p.x + p.w);
    if (pl) Object.assign(me, { x, y: pl.y, vx: 0, vy: 0, g: true, i: 0 });
    made.send(JSON.stringify({ s: ++seq, b: 0 }));
    made.tick();
    now += 33;
    const seen = { l: x - 360, t: -40, w: 1040, h: 585 };
    try {
      drawSunkBack(ctx, road, seen, last.camp, now, { x: me.x, y: me.y });
      drawSunkOver(ctx, road, seen, last.camp, now);
      frames++;
    } catch (err) {
      console.log(`${road.name}: error at x ${x}:`, err.stack ?? err);
      process.exit(1);
    }
  }
  // The cave-in, drawn as it breaks.
  if (road.drop) {
    Object.assign(me, { x: road.goal.x - 40, y: road.goal.y, g: true, vx: 0, vy: 0 });
    for (let t = 0; t < 60; t++) {
      made.send(JSON.stringify({ s: ++seq, b: 4 }));
      made.tick();
      drawSunkBack(ctx, road, { l: road.goal.x - 400, t: -40, w: 1040, h: 585 }, last.camp, (now += 33), null);
    }
  }
  console.log(`${road.name}: ${frames} frames drawn, no errors`);
}
