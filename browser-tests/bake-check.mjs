// Loads art.js as a real module (catching duplicate top-level names, which `node --check` misses) and draws a whole road against a
// fake canvas that records any NaN or Infinity passed to it. No browser needed. For art passes (docs/art-upgrade.md).
//   node browser-tests/bake-check.mjs "<road name start>"
import { pathToFileURL } from 'node:url';
const site = new URL('../site/', import.meta.url);
const name = process.argv[2] ?? 'Ken';
const bad = [];
const ctx = () =>
  new Proxy(
    { canvas: { width: 1, height: 1 }, measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), createPattern: () => ({}), getImageData: () => ({ data: new Uint8ClampedArray(4) }), getTransform: () => ({ a: 1, d: 1 }) },
    {
      get(t, k) {
        if (k in t) return t[k];
        return (...args) => {
          if (args.some((a) => typeof a === 'number' && !Number.isFinite(a))) bad.push(`${String(k)}(${args.join(',')})\n${new Error().stack.split('\n').slice(2, 4).join('\n')}`);
        };
      },
      set(t, k, v) {
        t[k] = v;
        return true;
      },
    },
  );
const el = () => ({ width: 1, height: 1, style: {}, getContext: ctx, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, querySelector: () => el(), querySelectorAll: () => [] });
globalThis.document = { createElement: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener() {}, body: el(), documentElement: el(), fonts: { load: async () => {} } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.devicePixelRatio = 1;
globalThis.innerWidth = 1280;
globalThis.innerHeight = 720;
const art = await import(new URL('art.js', site));
const { DROP_ROAD, FIRST_ROAD, ROADS } = await import(new URL('campaign.js', site));
const road = [DROP_ROAD, FIRST_ROAD, ...ROADS].find((r) => r.name.startsWith(name));
if (!road) throw new Error('no road starting with ' + name);
art.setArtMap(road.map);
for (let l = 0; l < road.end; l += 900) art.drawRoad(ctx(), road, { l, w: 1300, t: -60, h: 600 }, null, 0, 0, 0);
for (let l = 0; l < road.end; l += 900) if (road.meadow) art.drawWoodsOver(ctx(), road, { l, w: 1300, t: -60, h: 600 }, 1234);
if (road.snow) {
  const snow = await import(new URL('snow.js', site));
  for (let l = 0; l < road.end; l += 900) snow.drawSnowOver(ctx(), road, { l, w: 1300, t: -60, h: 600 }, 1234, { x: l + 300, y: 420, g: true, f: 1, lives: 5 });
  snow.setSnowBlown?.(true);
  for (let l = 0; l < road.end; l += 900) art.drawRoad(ctx(), road, { l, w: 1300, t: -60, h: 600 }, null, 0, 0, 0);
}
// Area 7's drains: both long pictures, and the live layer along the road.
if (road.sewer) {
  art.bakeRoad({ l: 0, w: 1300, t: -60, h: 600 }, 1, road);
  for (let l = 0; l < road.end; l += 450) art.drawDrainsOver(ctx(), road, { l, w: 1300, t: -60, h: 600 }, 1234 + l);
}
// Area 1's mine: its long picture, and the layer over everyone (a man down at 3 s, so the dust shower and board flip run too).
if (road.mine) {
  art.bakeRoad({ l: 0, w: 1300, t: -60, h: 600 }, 1, road);
  const { drawMineOver, drawMineLive } = await import(new URL('mine.js', site));
  for (let l = -400; l < road.end; l += 450) {
    drawMineLive(ctx(), road, { kd: 1, bx: 1 }, l, l + 1300, 3000 + l, l + 500);
    drawMineOver(ctx(), road, { l, w: 1300, t: -60, h: 600 }, 3000 + l, { kd: l > 2000 ? 2 : 0 });
  }
}
// Area 3's den, shut and open.
if (road.shop?.den) {
  const { drawDenRoom } = await import(new URL('den.js', site));
  for (const cs of [[], [1, 1]]) drawDenRoom(ctx(), road, { l: road.shop.room.x - 400, w: 1300, t: -60, h: 600 }, 1234, 1, { cs });
}
console.log(bad.length ? bad.slice(0, 8).join('\n\n') : `${road.name}: all baked, no NaN`);
