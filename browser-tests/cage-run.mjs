// Area 13 from the cage on, in Node on a stub canvas: the cell's film (the talk, the swing into the winch, the drop) and every room of
// the run drawn, with each thing in each of its states. The first error or bad number is reported. Run: node browser-tests/cage-run.mjs
const noop = () => {};
const bad = (k, a) => {
  if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(k + ' got ' + a.join(','));
};
const matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse: () => matrix, transformPoint: (p) => ({ x: p?.x ?? 0, y: p?.y ?? 0 }), multiply: () => matrix };
const context = (canvas) =>
  new Proxy(
    { canvas },
    {
      get(o, k) {
        if (k in o) return o[k];
        if (k === 'measureText') return () => ({ width: 40 });
        if (k === 'getTransform') return () => matrix;
        if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return (...a) => (bad(k, a), { addColorStop: noop });
        if (k === 'getImageData' || k === 'createImageData') return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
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
const el = () => {
  const e = { width: 0, height: 0, style: {}, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop, append: noop, setAttribute: noop, dataset: {} };
  const c = context(e);
  e.getContext = () => c;
  return e;
};
globalThis.innerWidth = 960;
globalThis.innerHeight = 540;
globalThis.devicePixelRatio = 1;
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, documentElement: el(), body: el(), addEventListener: noop, fonts: { ready: Promise.resolve(), load: () => Promise.resolve() } };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.window = { addEventListener: noop, matchMedia: globalThis.matchMedia, devicePixelRatio: 1 };
globalThis.location = { search: '', href: 'http://localhost/' };
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.Path2D = class { moveTo() {} lineTo() {} arc() {} closePath() {} ellipse() {} rect() {} quadraticCurveTo() {} bezierCurveTo() {} addPath() {} };

const { STOPS, createRoad } = await import('../site/campaign.js');
await import('../site/art.js');
const Clock = await import('../site/clockart.js');
const Station = await import('../site/station.js');
const { createCage } = await import('../site/cage.js');
const K = await import('../site/clockmap.js');
const { SNIPER, KEY } = await import('../site/sim.js');

const stop = STOPS.find((s) => s.road?.name === 'Kennel Line');
const road = stop.road;
let snap;
let seq = 0;
const room = createRoad(stop, stop.as, (m) => (snap = m));
const run = (b = 0, n = 1) => {
  for (let i = 0; i < n; i++) {
    room.send(JSON.stringify({ s: ++seq, b }));
    room.tick();
  }
};
const g = el().getContext();
const view = (x, y) => ({ l: x - 480, t: y - 300, w: 960, h: 540 });
const draw = (x, y, now) => {
  const v = view(x, y);
  const ride = Station.riding(snap.camp);
  if (!ride) Clock.drawClockBack(g, v, now);
  Station.drawStationBack(g, v, snap.camp, now);
  if (!ride) Clock.drawClockWorld(g, road, snap.camp, v.l, v.l + v.w, now);
  Station.drawStationWorld(g, road, snap.camp, v.l, v.l + v.w, now);
  if (!ride) Clock.drawClockOver(g, v, snap.camp, now);
  Station.drawStationOver(g, v, snap.camp, now);
};

run(0);
room.send(JSON.stringify({ run: 1, flag: 0 }));
run(0);

// Every stretch of the run, shut and then with everything set off.
const me = room.game.players[0];
let shots = 0;
// Dec 1: the station, every floor along its length.
for (const [x, y] of [...K.FLOORS, ...K.STATION_FLOORS].flatMap((f) => Array.from({ length: Math.max(1, Math.round(f.w / 260)) }, (_, i) => [f.x + 20 + i * 260, f.y]))) {
  Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 999, zp: 0 });
  run(0, 3);
  draw(x, y - 100, 1000 + shots * 900);
  run(0, 30);
  draw(x, y - 100, 1600 + shots * 900);
  shots++;
}
// The station's states (Dec 1): the hatch rattling and open, the door slammed and burst, the men up, the rocket man, rockets, blasts, the
// wall whole and blown, then the train: running under you, ridden, the window coming, through it.
const SP = [[K.O - 1000, K.TOP], [K.SLAM.x, K.TOP], [K.SLAM.x - 600, K.TOP], [K.ROCKET.x, K.TOP], [K.WALL.x + 200, K.HALL], [K.SHAFT.x0, K.ROOF]];
const roofMen = K.HATCHES.map((h, i) => [h.x, K.ROOF, i % 2 ? 0.4 : 1, 1, -1, i * 3, 1, 0, 20]);
const states = [
  { h: 20, sl: 30, so: [[K.SLAM.x - 400, K.TOP, 0.5, 1, 1, 50, 0, 1, 4], [K.SLAM.x - 830, K.TOP, 1, 1, 1, 1, 0, 0, 20]], rk: 4, rr: [[K.WALL.x + 400, K.HALL - 80, -30, 0.4, 20]], bl: [], wl: null, rn: [0, 0, null, null], j: 'slam' },
  { h: -2, sl: 95, rk: 60, rr: [[K.WALL.x + 100, K.HALL - 20, -24, 0, 30]], bl: [[K.WALL.x + 10, K.HALL - 80, 10], [K.WALL.x + 300, K.HALL - 20, 60]], wl: 30, rn: [0, 0, null, null], j: null },
  { h: -2, sl: 95, wl: 999, rk: -1, rr: [], bl: [], rn: [100, 7, null, null] },
  { so: roofMen, rn: [12, 3, 100, null], wl: 999 },
  { so: roofMen, rn: [12, 3, 380, K.SHAFT.x0 + 900], wl: 999 },
  { so: [], rn: [12, 3, 500, K.SHAFT.x0 + 200], dn: 1, wl: 999 },
];
for (const [i, s] of states.entries()) {
  snap = { ...snap, camp: { ...snap.camp, ck: { ...snap.camp.ck, ...s } } };
  for (const [x, y] of [[K.O, K.CELL.y], ...SP]) draw(x, y - 140, 40000 + i * 333);
}

// The cell: caught, the talk, the swing into the winch, the drop, out.
let freed = false;
let keys = 0;
const cage = createCage(road, { cell: noop, free: () => (freed = true), cinema: noop, keys: () => keys, you: () => 1, me: () => me });
const hero = { hero: SNIPER, color: '#4a9', x: K.O, y: K.CELL.y, f: 1, vx: 0, ground: true, t: 0, gun: 0, alpha: 1, label: '' };
let now = 1000;
const frame = () => {
  now += 33;
  cage.tick(now);
  cage.camera(now, view(K.O, K.CELL.y - 150));
  cage.bars(now);
  cage.need(now);
  cage.back(g, now);
  cage.hero(g, { ...hero }, 1, now);
  cage.front(g, now);
  cage.over(g, now, view(K.O, K.CELL.y - 150), (x, y) => [x, y]);
};
cage.phase('caught', now, snap.camp);
for (let i = 0; i < 7000 && cage.state().mode !== 'swing'; i++) frame();
if (cage.state().mode !== 'swing') throw new Error('never got to the swing: ' + JSON.stringify(cage.state()));
// Dec 9: no hint; hands off for 7 s and The Boss tells you, not before.
if (cage.need(now) !== '') throw new Error('the swing shows a hint: ' + cage.need(now));
for (let i = 0; i < 200; i++) frame();
if (cage.state().tip) throw new Error('The Boss tips you before 7 s');
for (let i = 0; i < 20; i++) frame();
if (!cage.state().tip) throw new Error('no tip 7 s after the talk ' + JSON.stringify({ hits: cage.state().hits, a: cage.state().a, mode: cage.state().mode }));
// Walk the way the chain is swinging, as a player would (va: the ring's speed, px/s).
let pushes = 0;
for (; pushes < 2000 && !cage.state().crashed; pushes++) {
  const s = cage.state();
  keys = s.va > 0 || Math.abs(s.va) < 12 ? KEY.RIGHT : KEY.LEFT;
  frame();
}
if (!cage.state().crashed) throw new Error('the swing never breaks the catch: ' + JSON.stringify(cage.state()));
for (let i = 0; i < 200 && !freed; i++) frame();
if (!freed) throw new Error('never freed');
// You in the cart, both ways.
for (const r of [['cart', 10, [], 1, 0], ['cart', 10, [], 0, 1]]) {
  cage.phase('road', now, { ...snap.camp, ck: { ...snap.camp.ck, r } });
  frame();
}
cage.phase('gate', now, snap.camp);
for (let i = 0; i < 90; i++) frame();
cage.phase('trophy', now, snap.camp);
for (let i = 0; i < 100; i++) frame();
// The armoury (knock.js, Dec 12: played, drawn from the rules' `ck.kn`): Otto on the gallery, his leap, the tell, the blow; then, on the
// train, he steps up to the lip's edge, looks down and walks off west (`OTTO.away`).
{
  const { drawOttoBeat } = await import('../site/knock.js');
  const { OTTO } = await import('../site/clockart.js');
  const B = K.OTTO_BEAT;
  const blow = B.leap + B.air + B.tell;
  let t = 5000;
  for (let i = 0; i <= blow + 30; i++) {
    t += 1000 / 30;
    const kn = i < blow + 25 ? [i, +(i >= blow), i >= B.leap ? K.LIP.x - 300 : null, +(i >= blow), i >= B.leap ? B.leap : null] : null;
    if (!drawOttoBeat(g, { kn, rn: [0, 0, i >= blow + 25 ? 1 : null, null] }, t) && i < blow + 25) throw new Error(`Otto not drawn at step ${i}`);
  }
  for (let i = 0; i < 200 && !OTTO.away; i++) drawOttoBeat(g, { kn: null, rn: [0, 0, 1, null] }, (t += 1000 / 30));
  if (!OTTO.away) throw new Error('Otto never walks off after his blow');
}
console.log(`cage run ok: ${shots} stretches drawn, the catch flew after ${(pushes / 30).toFixed(1)} s of swinging`);
