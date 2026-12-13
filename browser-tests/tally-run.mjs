// Runs Area 3's tally room (tallyroom.js, from winery.js's cellar) in Node on a stub canvas and reports the first error or bad number:
// from the arch, the fight (J until both are in the cistern), the chest, up to the gallery, then Seddy's talk (he lives) or the lock (he
// doesn't), and the vault. Checks the coins and the vault were given. Run: node browser-tests/tally-run.mjs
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
globalThis.innerWidth = 960;
globalThis.innerHeight = 540;
globalThis.devicePixelRatio = 1;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };


const { KEY } = await import('../site/sim.js');
const { createWinery } = await import('../site/winery.js');
const view = { l: 0, t: 0, w: 960, h: 540 };

for (const seddy of [true, false]) {
  const gave = [];
  const sc = createWinery('Parcore', () => {}, 'room', false, null, { seddy, give: (w) => gave.push(w), busy: () => false });
  let now = 1000;
  let stage = 'fight';
  let at = now;
  let last = 0;
  let jumpAt = 0;
  const go = (x, p) => (Math.abs(p.x - x) < 8 ? 0 : p.x < x ? KEY.RIGHT : KEY.LEFT);
  const tap = (every) => (now - last > every ? ((last = now), KEY.SHOOT) : 0);
  for (; now < 120000 && stage !== 'done'; now += 16) {
    const p = sc.peek();
    let keys = 0;
    if (stage === 'fight') {
      keys = go(-240, p);
      if (!keys) keys = (now / 16) % 4 < 1 ? KEY.LEFT : tap(300);
      if (now - at > 14000) (stage = 'chest'), (at = now);
    } else if (stage === 'chest') {
      keys = go(-690, p) || tap(400);
      if (gave.includes('coins')) (stage = 'up'), (at = now);
      if (now - at > 8000) throw new Error(`${seddy}: no coins (at ${p.x.toFixed(0)},${p.y.toFixed(0)})`);
    } else if (stage === 'up') {
      // Under the gallery, a jump and a second at the top of it.
      keys = go(-330, p);
      if (!keys && p.y > -10 && !jumpAt) jumpAt = now;
      if (jumpAt) {
        const u = now - jumpAt;
        keys = u < 40 || (u > 300 && u < 340) ? KEY.JUMP : 0;
        if (u > 1200) jumpAt = 0;
      }
      if (p.y < -95 && p.y > -105 && Math.abs(p.x + 330) < 20 && now - at > 900) (stage = seddy ? 'talk' : 'vault'), (at = now);
      if (now - at > 10000) throw new Error(`${seddy}: never got up (${p.x.toFixed(0)},${p.y.toFixed(0)})`);
    } else if (stage === 'talk') {
      keys = go(-300 + 20, p) || tap(1200);
      if (now - at > 16000) (stage = 'vault'), (at = now);
    } else if (stage === 'vault') {
      keys = go(-84, p) || (p.room.beat === 'lock' ? (Math.abs(p.room.pv - 0.5) < 0.07 ? tap(100) : 0) : tap(600));
      if (gave.includes('vault')) stage = 'done';
      if (now - at > 60000) throw new Error(`${seddy}: vault never opened (${p.x.toFixed(0)},${p.y.toFixed(0)}) ${JSON.stringify(p.room)}`);
    }
    try {
      sc.frame(ctx, view, 2, keys, now);
    } catch (e) {
      console.log(`seddy ${seddy}: error at ${now - 1000} ms in ${stage}:`, e.stack);
      process.exit(1);
    }
  }
  if (stage !== 'done') {
    console.log(`seddy ${seddy}: stuck in ${stage}`, sc.peek());
    process.exit(1);
  }
  console.log(`seddy ${seddy}: fight, chest, gallery, vault in ${now - 1000} ms (${gave.join(', ')})`);
}
