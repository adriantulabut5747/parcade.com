// Loads art.js as a real module (catching duplicate top-level names, which `node --check` misses) and draws a whole road against a
// fake canvas that records any NaN or Infinity passed to it. No browser needed. For art passes (docs/art-upgrade.md).
//   node browser-tests/bake-check.mjs "<road name start>"
import { pathToFileURL } from 'node:url';
const site = new URL('../site/', import.meta.url);
const name = process.argv[2] ?? 'Ken';
const bad = [];
const ctx = () =>
  new Proxy(
    { canvas: { width: 1, height: 1, getContext: () => ctx() }, measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), createPattern: () => ({}), getImageData: () => ({ data: new Uint8ClampedArray(4) }), getTransform: () => ({ a: 1, d: 1 }) },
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
// Area 1's club (Nov 16): every floor's bake, the live layer, the over layer, your moves, his men busy and surprised, the crowd running,
// the blast film's frames. No browser needed. node browser-tests/crown-check.mjs
const { FIRST_ROAD } = await import(new URL('campaign.js', site));
const Crown = await import(new URL('crown.js', site));
const Rooms = await import(new URL('crownrooms.js', site));
const { createBlast } = await import(new URL('crownblast.js', site));
const { BANDS, STATES, FLOOR, CLUB_MEN, ACTS, CRASH } = await import(new URL('club.js', site));
const view = { l: 0, w: 1280, t: -60, h: 600 };
for (let i = 0; i < BANDS.length; i++) {
  Rooms.paintBand(ctx(), i);
  Rooms.paintBand(ctx(), i, [BANDS[i].x0, 0, BANDS[i].x0 + 512, 512]);
  const lens = { l: BANDS[i].x0, t: -40, z: 1.3 };
  Crown.drawBack(ctx(), i, null, lens, view, 1);
  const men = CLUB_MEN.map((m, k) => [k + 1, ACTS.indexOf(m.act), k % 3 ? -1 : 5, m.fear ? 1 : 0, m.club]);
  for (const s of STATES) {
    // Only what can happen on this floor: a hatch where there is one, the cut over the cellar, the crash where you go in.
    if ((s === 'clip' && BANDS[i].hatch === undefined) || (s === 'cut' && BANDS[i].kind !== 'cellar') || (s === 'crash' && BANDS[i].kind !== 'foot') || ((s === 'hold' || s === 'flip') && (BANDS[i].kind === 'pass' || BANDS[i].kind === 'cellar'))) continue;
    const cb = { s: STATES.indexOf(s), b: i, t: 12, inv: 1, bt: 6, men, ko: [[BANDS[i].land, FLOOR, 1, 3, i]], gb: BANDS.map(() => 1), bl: 0, pl: 0, ac: 1, ht: 1, clear: 1, co: 3 };
    const snap = { u: [{ x: BANDS[i].glass + 100, y: 300, o: 1 }], camp: { cb, br: [{ id: 1, x: 2500, y: FLOOR, vx: -5 }], rk: 1 } };
    for (const now of [1000, 4000, 9000]) {
      Crown.drawLive(ctx(), FIRST_ROAD, i, cb, snap, now, 0.5);
      Crown.drawOver(ctx(), FIRST_ROAD, i, cb, view, lens, now);
      Crown.camera(FIRST_ROAD, cb, [BANDS[i].land, FLOOR], 1, view, now, 0.5);
      Crown.roadView(FIRST_ROAD, cb, BANDS[i].land, view);
      const o = { hero: 0, color: '#c9a24a', x: BANDS[i].land, y: FLOOR, f: 1, vx: 0, ground: true, t: now, gun: 0, alpha: 1, id: 0, label: '' };
      Crown.drawHero(ctx(), o, { id: 0 }, snap, now, 0.5, 0);
      for (const m of men.slice(0, 20)) Crown.drawHero(ctx(), { ...o, id: m[0] }, { id: m[0], kind: 'club' }, snap, now, 0.5, 0);
    }
    for (const k of Crown.FX) Crown.trigger({ k, x: BANDS[i].glass, y: 300, f: 1, id: 1 }, 2000);
  }
}
for (let t = 0; t < 30; t++) Crown.drawCask(ctx(), { x: 2400 + t * 5, y: FLOOR, vx: -5 }, 0.5);
const film = createBlast(0, '#c9a24a', () => {});
for (let now = 0; now <= 15000; now += 50) {
  film.tick(now);
  film.camera(now);
  film.back(ctx(), now);
  film.front(ctx(), now);
  film.over(ctx(), now, view, (x, y) => [x, y]);
  film.hero(ctx(), { hero: 0, x: 0, y: 0, f: 1, t: now, gun: 0, alpha: 1 }, 0, now);
  film.bars(now);
}
console.log(bad.length ? bad.slice(0, 8).join('\n\n') : 'The Crown: every floor baked and drawn, every move, the film; no NaN');
