// Area 1's brute (Nov 26): runs "The Floor Goes" and "The Long Way Down" (brutefilm.js) start to end in Node on a stub canvas, every hook
// the page calls, with the road's snow drawn under them (the broken bridge, the avalanche, the pier), and reports the first error or bad
// number. Run: node browser-tests/brute-run.mjs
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
    if (k === 'getTransform') return () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0, inverse: () => ({ a: 0.5, b: 0, c: 0, d: 0.5, e: 0, f: 0 }) });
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
const el = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx, setAttribute: noop, append: noop, after: noop, remove: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, appendChild: noop });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener: noop, body: el(), fonts: { ready: Promise.resolve(), load: noop }, documentElement: { classList: { contains: () => false } } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.addEventListener = noop;
globalThis.Image = class { set src(v) {} };

const { createFaceOff, createRocket, drawSearching } = await import('../site/brutefilm.js');
const { setTower, setBites, setBridge, setStack } = await import('../site/snow.js');
const { BRUTE_DX, BRUTE_FIGHT, DROP_ROAD } = await import('../site/campaign.js');
const { drawRoad } = await import('../site/art.js');
const { drawSnowOver } = await import('../site/snow.js');
const { drawNade } = await import('../site/powder.js');
const { stampHero } = await import('../site/heroes.js');
const { MAFIA } = await import('../site/sim.js');

const view = { l: BRUTE_DX - 200, t: 0, w: 960, h: 540 };
const snow = DROP_ROAD.snow;
const run = (name, film, roadOf, camp = null) => {
  let now = 1000;
  let cards = 0;
  for (; !film.gone(now) && now < 30000; now += 16) {
    try {
      film.tick(now);
      const cam = film.camera(now, view, { l: view.l, t: 0, z: 1 });
      const seen = cam?.wide ? { ...view, w: view.w + cam.wide } : view;
      drawRoad(ctx, roadOf(), seen, camp, 0, 0, now);
      film.back(ctx, now);
      film.hero(ctx, { isMe: false, x: 600, y: 420 }, 1, now);
      film.front(ctx, now);
      drawSnowOver(ctx, roadOf(), seen, now, null);
      film.bars(now);
      film.over(ctx, now, view);
    } catch (e) {
      console.log(`${name}: error at ${now - 1000} ms:`, e.stack);
      process.exit(1);
    }
    cards++;
  }
  if (!film.gone(now)) {
    console.log(`${name}: never ended`);
    process.exit(1);
  }
  console.log(`${name}: ran to the end in ${now - 1000} ms`);
};

let ended = 0;
let shown = 0;
// Nov 29: "Face-Off" and "The Last Pin"; him at his crate on the road before it.
for (const t of [0, 1500, 2600, 3400]) drawSearching(ctx, BRUTE_DX + 730, 370, '#c8423a', t);
const night = () => createFaceOff({ x0: BRUTE_DX, juno: [BRUTE_DX + BRUTE_FIGHT.start.boss[0], BRUTE_FIGHT.start.boss[1]], you: 4400, radio: [4610, 255], name: 'Tester', color: '#c8423a', card: (show) => (shown += show ? 1 : 0), done: () => ended++ });
run('Face-Off', night(), () => DROP_ROAD);
if (ended !== 1 || shown !== 1) throw new Error(`the film ends once (${ended}) and shows his card once (${shown})`);
const fight = { ...DROP_ROAD.then, chase: null, checks: [], story: [], platforms: DROP_ROAD.platforms.filter((p) => p.bridge || p.stack) };
const [[, sa], [, sb]] = snow.halves;
const rockB = snow.halves[1][0];
let warmed = 0;
for (const bb of [null, { sw: [70, 110] }, { sw: [0, 30] }]) {
  setBridge(3000);
  setBites(bb && { sw: bb.sw, bf: [] });
  const film = createRocket({ body: [480, 295], bb, stubs: [[sa.x - BRUTE_DX, sa.w], [sb.x - BRUTE_DX, sb.w]], rock: [rockB.x - BRUTE_DX, rockB.x + rockB.w - BRUTE_DX], gunner: [-630, 244], x0: BRUTE_DX, color: '#c8423a', endCam: ([x]) => ({ x: x + 250, y: 270, z: 1 }), warm: () => warmed++, done: () => ended++ });
  film.tick(3000);
  film.hero(ctx, { isMe: true, x: 470, y: 295, f: -1, vx: 0, vy: 0, ground: true, alpha: 1, hero: 0, t: 3000, color: '#5ad16a', label: '', gun: 0 }, 0, 4600);
  const to = film.landing();
  // Dec 6, later: the film ends with you running on the run's rock, short of its first rocket (play takes over running there).
  const runRock = DROP_ROAD.platforms.find((p) => p.blast && p.x === rockB.x);
  // Dec 6, latest: short of every rocket's stretch, so the one behind your back fires after play takes over.
  if (!to || to[0] < rockB.x - BRUTE_DX || to[0] + BRUTE_DX > Math.min(...runRock.blast.map(([z0]) => z0)) - 10) throw new Error(`you run out on the rock, short of every rocket's stretch (${to})`);
  run(`The Rocket (${bb ? bb.sw : 'whole'})`, film, () => fight);
}
if (ended !== 4) throw new Error('each film ends once');
if (warmed !== 3) throw new Error(`the run warmed once a film (${warmed})`);
// A skip lands on the next part at once.
const sk = night();
sk.tick(1000);
sk.skip(1500);
if (!sk.gone(1500) || ended !== 5) throw new Error('a skip ends it');

// The fight's own drawing: him, his tell, the grenades in play.
// Dec 5: his wind-up and throw are his own poses (boss.js), the coat tail and frags on springs: a stand, the wind, the throw, a sprint, a
// jump and a landing.
const juno = { hero: MAFIA, brute: true, id: 1, x: 600, y: 420, f: -1, vx: 0, vy: 0, ground: true, t: 1000, alpha: 1, color: '#c8423a', label: 'BIG JUNO', gun: 0 };
for (let t = 1000, k = 0; k < 90; k++, t += 33) {
  const o = { ...juno, t, wind: k >= 10 && k < 24 ? Math.min(1, (k - 9) / 8) : 0 };
  if (k >= 40) Object.assign(o, { x: 600 - (k - 40) * 6.5, vx: -6.5 });
  if (k >= 60 && k < 75) Object.assign(o, { y: 420 - Math.sin(((k - 60) / 15) * Math.PI) * 80, vy: k < 67 ? -8 : 8, ground: false });
  stampHero(ctx, o);
}
drawNade(ctx, { nd: 'frag', t: 10, vx: 3, vy: -2 }, 500, 300, 1000);
drawNade(ctx, { nd: 'frag', t: 40, vx: 0, vy: 0 }, 500, 370, 1000);
// The fight's world: whole, broken and bitten, the stack standing and going, at a few camera spots.
for (const [br, sw, st] of [[null, null, null], [400, [150, 150], null], [3000, [70, 110], 300], [3000, [0, 0], 1500]]) {
  setBridge(br);
  setBites(sw && { sw, bf: [[sa.x + 70, 40, 5]] });
  setStack(st);
  for (const l of [4100, 4300, 4500]) drawRoad(ctx, fight, { ...view, l }, null, 0, 0, 1000);
}
// The run (Nov 30): the straight road whole, a rocket flying, each crater just hit and its chunks thrown, the fires, the mast going over.
setBridge(2400);
setBites({ sw: [0, 0], bf: [] });
setStack(null);
const second = DROP_ROAD.then;
const states = [[[[-1], [-1]], -1], [[[12], [-1]], -1], [[[34], [-1]], -1], [[[200], [10]], -1], [[[300], [37]], 1], [[[900], [600]], 40]];
for (const [bl, ms] of states) {
  for (const l of [4400, 5000, 5600, 6100, 6600, 7000]) {
    for (const now of [1000, 1400, 5000]) drawRoad(ctx, second, { ...view, l }, { cr: [], bl, at: -1, ms, br: [] }, 0, 0, now);
    drawSnowOver(ctx, second, { ...view, l }, 1000, null);
  }
}
setTower(null);
setBridge(null);
setBites(null);
// The first half all along its line, and the pier, from either side.
for (let l = -300; l < 6800; l += 700) drawRoad(ctx, DROP_ROAD, { ...view, l }, null, 0, 0, 1000);
for (const l of [6000, 6500, 6700]) drawRoad(ctx, second, { ...view, l }, null, 0, 0, 1000);
console.log('brute films, fight drawing, the line, the slabs and pier ok');
