// Area 8: bakes the Kill Pit (killpit.js) and runs its entrance "The Wallow" (perch.js) start to end in Node on a stub canvas, the talk
// moved on as it comes, plus a Skip halfway; reports the first error or bad camera number. Run: node browser-tests/perch-run.mjs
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
    if (k === 'canvas') return { width: 100, height: 100, getContext: () => ctx };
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
globalThis.location ??= { search: process.env.Q ? '?' + process.env.Q : '', hash: '', href: '' };
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

// fx.js first, as the other film tests do: loaded from killpit.js the jungle kit's import cycle runs in the wrong order.
await import('../site/fx.js');
const { bakeKillPit, bakePitWide, bakePitWest, drawPitLive, drawPitOver, pitSun } = await import('../site/killpit.js');
const fail = (what, err) => {
  console.log(what, err.stack ?? err);
  process.exit(1);
};
const views = [{ l: -40, t: -60, w: 1040, h: 585 }, { l: -200, t: -110, w: 1360, h: 765 }];
try {
  for (const v of views) {
    bakeKillPit(ctx, v, v.l - 24, v.t - 24, v.w + 48, v.h + 48);
    bakePitWide(v, 1.5, 24);
    bakePitWest(1.5);
    drawPitLive(ctx, 1234);
    drawPitOver(ctx, v, 1234);
  }
  for (const [x, y] of [[180, 270], [480, 420], [-100, 120]]) if (!Number.isFinite(pitSun(x, y))) throw new Error('pitSun');
} catch (err) {
  fail('bake error:', err);
}
console.log('kill pit baked');
const { perchEntrance, PERCH_T, setPerchFrom } = await import('../site/perch.js');
// T=1: print the film's table (the moments for its dev stills, &at=ms) and stop.
if (process.env.T) (console.log(JSON.stringify(PERCH_T)), process.exit(0));
// Dec 10: the asks are played (Shift, J x5, J, W). `misses` names the asks let run out once each (a croc takes you, it starts again from
// the chute's mouth); the rest are pressed 400 ms into their ring. Skip at 2 s lands on the mouth ('held'); the whole skip at 9 s.
// Dec 12, later: `road`: from Area 7's road on the lip (setPerchFrom), down the scaffold first.
const runs = [{ skipAt: null, misses: [] }, { skipAt: null, misses: [], road: true }, { skipAt: 1000, misses: [], road: true }, { skipAt: null, misses: ['dash', 'cut', 'net', 'up'] }, { skipAt: 2000, misses: [] }, { skipAt: 9000, whole: true, misses: [] }];
for (const view of views) {
  for (const { skipAt, whole, misses, road } of runs) {
    if (road) setPerchFrom({ x: -1800, y: 120, f: 1 });
    const e = perchEntrance({ traps: [[480, 420]] }, 0, 1, noop, false, 'Parcore');
    const you = { hero: 0, color: '#ff5a4d', x: 180, y: 270, f: 1, t: 0, gun: 0 };
    const left = new Set(misses);
    let askSince = null;
    let restarts = 0;
    let wasT = -1e9;
    let now = 1000;
    for (; now < 200000; now += 16) {
      try {
        e.tick(now);
        if (skipAt !== null && now - 1000 >= skipAt && now - 1000 < skipAt + 16) {
          const r = e.skip(now, !!whole);
          if (!whole && r !== 'held') throw new Error('skip before the asks should be held');
        }
        const k = e.asking();
        if (k) {
          askSince ??= now;
          if (!left.has(k) && now - askSince > 400) {
            if (k === 'dash') e.dash(now);
            else if (k === 'cut') e.grab(now);
            else if (k === 'net') e.grab(now);
            e.hold(now, 0, 0, k === 'up' ? 1 : 0);
          } else e.hold(now, 0, 0, 0);
        } else {
          askSince = null;
          e.hold(now, 0, 0, 0);
        }
        const t = e.table();
        if (t < wasT - 500) {
          restarts++;
          if (t !== PERCH_T.RE) throw new Error('restart went to ' + t);
          for (const m of misses) if (left.has(m)) {
            left.delete(m);
            break;
          }
        }
        wasT = t;
        if ((now / 16) % 40 === 0) e.next(now);
        const cam = e.camera(now, view);
        if (cam) for (const key of ['x', 'y', 'z', 'roll', 'west', 'high']) if (!Number.isFinite(cam[key] ?? 0)) throw new Error('camera ' + key + ' = ' + cam[key]);
        e.back(ctx, now);
        e.hero(ctx, you, 0, now);
        e.hero(ctx, you, 1, now);
        e.front(ctx, now);
        e.over(ctx, now, view);
        e.bars(now);
        if (e.done(now)) {
          e.leave(now);
          break;
        }
      } catch (err) {
        fail(`error (view.l ${view.l}, skip ${skipAt}, misses ${misses}) at ${now - 1000} ms:`, err);
      }
    }
    if (!e.done(now)) fail('never ended', `view.l ${view.l} misses ${misses} table ${e.table()} asking ${e.asking()}`);
    if (restarts !== misses.length) fail('restarts', `${restarts} for ${misses.length} misses`);
    for (let k = 0; k < 120; k++, now += 16) {
      e.camera(now, view);
      e.back(ctx, now);
    }
    if (!e.gone(now)) fail('never gone', '');
    console.log(`view.l ${view.l}${road ? ' road' : ''} skip ${skipAt}${whole ? ' whole' : ''} misses [${misses}]: ended at ${Math.round((now - 1000) / 1000)} s`);
  }
}

// Nobody jumps: the body's middle moves at most 30 px in 16 ms anywhere in the film (Nov 30: no cuts in it now), nobody turns
// more than 0.6 rad. Hands stay within an arm's length of the shoulder (no stretchy arms).
{
  const e = perchEntrance({ traps: [[480, 420]] }, 0, 1, noop, false, 'Parcore');
  const bad2 = [];
  let was = e.probe(0);
  const END = was.END;
  const mid = (o) => {
    const p = o.pivot ?? -24;
    return [o.x, o.y + p];
  };
  for (let s = 16; s <= END; s += 16) {
    const is = e.probe(s);
    for (const k of ['you', 'em']) {
      const a = was[k];
      const b = is[k];
      if (!b) continue;
      for (const v of [b.x, b.y, b.rot ?? 0]) if (!Number.isFinite(v)) bad2.push(`${k} NaN at ${s}`);
      if (a && b) {
        const [ax, ay] = mid(a);
        const [bx, by] = mid(b);
        const d = Math.hypot(bx - ax, by - ay);
        if (d > 30) bad2.push(`${k} jumps ${d.toFixed(0)} px at ${s} (${ax.toFixed(0)},${ay.toFixed(0)} to ${bx.toFixed(0)},${by.toFixed(0)})`);
        const r = Math.abs((b.rot ?? 0) - (a.rot ?? 0));
        if (r > 0.6 && Math.abs(r - Math.PI * 2) > 0.2) bad2.push(`${k} turns ${r.toFixed(2)} at ${s}`);
      }
      for (const h of b.reach ?? []) {
        // Knelt, the shoulder sits lower (Nov 29).
        const far = Math.hypot(h[0] - 0.5, h[1] + (b.kneel ? 21 : 30));
        if (far > 26) bad2.push(`${k} reaches ${far.toFixed(0)} px at ${s}`);
      }
    }
    was = is;
  }
  const seen = new Set();
  for (const b of bad2) {
    const key = b.replace(/ at \d+.*/, '').replace(/[\d.]+/g, '#');
    if (seen.has(key + b.match(/at (\d+)/)[1].slice(0, -3))) continue;
    seen.add(key + b.match(/at (\d+)/)[1].slice(0, -3));
    console.log('  ', b);
  }
  console.log(bad2.length ? `${bad2.length} continuity problems` : 'continuity ok');
  if (bad2.length) process.exitCode = 1;
}
