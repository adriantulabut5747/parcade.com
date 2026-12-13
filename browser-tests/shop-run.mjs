// Draws Area 16's outfitter (outfit.js) in Node on a stub canvas: Jen on her own for a minute, then the talk (first time, again, J, K).
// Reports the first error or bad camera number. Run: node browser-tests/shop-run.mjs
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const ctx = new Proxy({}, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
    if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (k === 'canvas') return { ...el(), width: 100, height: 100 };
    if (['setTransform', 'translate', 'rotate', 'scale', 'drawImage', 'fillRect', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect'].includes(k)) return (...a) => bad(k, a);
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

const Outfit = await import('../site/outfit.js');
const { STOPS } = await import('../site/campaign.js');
const road = STOPS.find((s) => s.road?.name === 'Lantern Row').road;
const { x: rx, w } = road.shop.room;
for (const vw of [960, 1130, 1700, 2600]) {
  const view = { l: rx + w / 2 - vw / 2, t: 0, w: vw, h: 540 };
  if (!Outfit.inShop(road, view)) throw new Error('not inside');
  Outfit.enterShop(0);
  // Jen on her own for a minute: every act, near and far.
  for (let now = 0; now < 60000; now += 33) {
    const x = now % 20000 < 10000 ? road.shop.counter : road.shop.inside;
    Outfit.drawShopRoom(ctx, road, view, now, x, 2);
    const cam = Outfit.shopCam(road, view, x);
    if (![cam.x, cam.y, cam.z].every(Number.isFinite)) throw new Error('bad shop camera');
  }
  // The talk, first time and again, with J pressed and K.
  for (const [first, how] of [[true, ''], [false, ''], [true, 'next'], [true, 'skip']]) {
    let over = false;
    const f = Outfit.createJenTalk(road, road.shop.counter, first, () => (over = true));
    let now = 100000;
    for (let i = 0; i < 2000 && !f.gone(); i++, now += 33) {
      f.tick(now);
      if (how === 'next' && i % 40 === 20) f.next(now);
      if (how === 'skip' && i === 30) f.skip(now);
      const cam = f.camera(now, view);
      if (cam && ![cam.x, cam.y, cam.z].every(Number.isFinite)) throw new Error('bad camera ' + JSON.stringify(cam));
      f.bars(now);
      f.over(ctx, now, view);
      Outfit.drawShopRoom(ctx, road, view, now, road.shop.counter, 1);
    }
    if (!over) throw new Error('the talk never ended: ' + first + how);
  }
}
console.log('shop ok');
