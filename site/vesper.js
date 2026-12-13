// Vesper, the Moth Queen: the event boss below the shop (Dec 14). Solo only. Her kit and her room; her art is vesperart.js, her arena's
// is rosewindow.js. The approved design (the user's "your picks", Dec 13-14) is docs/vesper.md; every number here is from it unless a
// comment says it's mine. sim.js only knows three things about her: `vq` on a player (twice a hero, a hit hurts her and never moves her),
// `s.vesper` (her lanterns and moths take your rounds), and that the step leaves her where this file puts her.
import { DIFFICULTIES, loadout } from './campaign.js';
import { LEVELS } from './bot.js';
import { FOE_LEVEL, GUNS, LANTERN_UP, MAPS, PH, PISTOL, RESPAWN_SAFE, ROSE_WINDOW, STEPS_PER_SEC, addPlayer, newGame, push, snapshotOf, startRound, step } from './sim.js';

const HUMAN = 0;
const BOSS = 1;
const secs = (n) => Math.round(n * STEPS_PER_SEC);

// The light-bridge switch (design: "build as designed, with a switch to a fixed fallback in case Adrian says no"). Light bridges are the
// one thing in her kit that breaks the "platforms never move" rule, so they wait on Adrian's OK. true: no bridge ever comes or goes; the
// Moth path over the drop is a plain lit floor the whole fight, the Light bridge move is off, and Candle fall is its column and burst only.
// Dev: `&fixed=1` on the page turns it on for one fight (client.js).
export const FIXED_BRIDGES = false;

// Her five lives, in order (design: dusk to eclipse).
export const LIFE_NAMES = ['Dusk', 'Twilight', 'Nightfall', 'Midnight', 'Eclipse'];

// ---------- The arena's extra floors ----------
// Her light bridges: lit glass, solid while lit. Never in MAPS (sim.js): the room adds the lit ones to `s.plat` each step.
export const BRIDGES = [
  { x: 410, y: 420, w: 140, name: 'Moth path' },
  { x: 390, y: 270, w: 180, name: 'Window bar' },
  { x: 250, y: 195, w: 180, name: 'Left spoke' },
  { x: 530, y: 195, w: 180, name: 'Right spoke' },
];
// Candle fall's twelve spokes: round the rose window, clockwise from the top. 60 wide each.
export const ROSE = { x: 480, y: 300, rx: 165, ry: 115 };
const SPOKE_W = 60;
export const SPOKES = Array.from({ length: 12 }, (_, k) => {
  const a = (k / 12) * Math.PI * 2;
  const cx = Math.round(ROSE.x + Math.sin(a) * ROSE.rx);
  const cy = Math.round(ROSE.y - Math.cos(a) * ROSE.ry);
  return { x: cx - SPOKE_W / 2, y: cy, w: SPOKE_W, cx };
});
// Bridge ids on the wire: 0-3 the bridges, 4-15 the spokes.
export const lightFloor = (i) => (i < BRIDGES.length ? BRIDGES[i] : SPOKES[i - BRIDGES.length]);
// Her three lanterns: on the two gargoyles and the hood stone. x, and the y of the ledge they stand on.
export const LANTERNS = [
  { x: 200, y: 345 },
  { x: 760, y: 345 },
  { x: 480, y: 195 },
];
// The drop between the eaves, and where she dives in Candle fall.
export const DROP = { x: 410, w: 140 };
// The chapel candle deep in the crossing well under the drop (rosewindow.js draws it; it goes out as she falls for good).
export const CANDLE = { x: 480, y: 600 };

// ---------- Numbers ----------
// Warnings by life (design: 1.5 / 1.2 / 1.2 / 1.0 / 1.0 s).
const WARN = [1.5, 1.2, 1.2, 1.0, 1.0].map(secs);
// Lives 1 to 3 keep move starts apart (design: life 1 never two within 6 s; from life 3 the swarm may overlap; from life 4 anything may).
// Lives 2 and 3's 4 s is mine.
const GAP = [6, 4, 4, 0, 0].map(secs);
// Health per life, in pistol rounds' worth (a pistol hit is 1; sim.js vesperHurt). Mine, and the first thing to playtest (design's
// open question: Medium should take about 5 minutes). Each difficulty scales it.
export const VESPER_HP = 20;
const HP_K = { easy: 0.8, medium: 1, hard: 1.15, veryhard: 1.3, extreme: 1.5 };
// Lure: first at 12 s, every 30 s, pulls 2 px a step toward her for 3 s. A dash slips it.
const LURE_FIRST = secs(12);
const LURE_EVERY = secs(30);
export const LURE_STEPS = secs(3);
const LURE_PULL = 2;
// Light bridge: one every 12 s (two from life 2, one a trap). Solid 5 s, then a 1 s flicker, then gone; a trap flickers from 2 s.
// The first at 6 s is mine.
const BRIDGE_FIRST = secs(6);
const BRIDGE_EVERY = secs(12);
export const BRIDGE_SOLID = secs(5);
export const BRIDGE_FLICKER = secs(1);
export const TRAP_SOLID = secs(2);
// Wing gust: first at 20 s, then every 30 to 40 s. Takes your row and crosses out from her both ways in 1.2 s. Push 42.
const GUST_FIRST = secs(20);
const GUST_EVERY = [secs(30), secs(40)];
export const GUST_CROSS = secs(1.2);
export const GUST_REACH = 520;
const GUST_PUSH = 42;
const GUST_LIFT = -7;
// How far above a row the gust still takes you: a jump clears it if it's timed. Mine.
export const GUST_TALL = 48;
// Swarm (life 3 on): 15 s into the life, then every 30 s. Two moths, one hit each. They relight a broken lantern, or burst on you (push 21).
const SWARM_FIRST = secs(15);
const SWARM_EVERY = secs(30);
const MOTH_SPEED = 3;
const MOTH_PUSH = 21;
const MOTH_LIFE = secs(12);
const MOTH_TOUCH = 14;
// Candle fall (life 5): opens the life, then every 40 s. The spokes lit 3 s, burn out clockwise one every 0.25 s, the column warns 1 s, burst.
const CANDLE_FIRST = secs(1);
const CANDLE_EVERY = secs(40);
export const CANDLE_LIT = secs(3);
export const SPOKE_BURN = secs(0.25);
export const CANDLE_BURN = SPOKE_BURN * SPOKES.length;
export const COLUMN_WARN = secs(1);
const CANDLE_END = CANDLE_LIT + CANDLE_BURN + COLUMN_WARN + secs(0.5);
// The burst (design: push 72 up). Thrown straight up 72 would leave the screen for 3 s, so it's 60 out and 20 up: off the side unless
// you double jump back. Mine.
const BURST_OUT = 60;
const BURST_UP = -20;
// Lanterns: 3 shots each. All three out and she falls to the ledge under her, 5 s on the ground at full damage, then rises and relights.
export const LANTERN_HP = 3;
const FALL_SPEED = 7;
export const GROUND_STEPS = secs(5);
export const RISE_STEPS = secs(1);
// Between lives she flies out of frame for 2 s.
export const OUT_STEPS = secs(2);
// Where she hovers, about 180 from you (design). Her drift speed and bob are mine.
const HOVER_X = [300, 660];
const HOVER_Y = [300, 340];
const HOVER_FROM = 180;
const DRIFT = 2.2;
// Her shots: slow aimed pistol rounds from her chest. How often and how well by difficulty is bot.js LEVELS (fire, noise, lead, defend).
// Speed, life and the once-a-second chance are mine.
const SHOT_SPEED = 10;
const SHOT_LIFE = 70;
const SHOT_EVERY = secs(1);
const CHEST = 44;
// Tough bosses (Extreme and Legend) hit 15% harder (campaign.js `tough`).
const TOUGH = 1.15;
// Very hard and Legend (`defend`) dodge: up or down out of a round's way, at most once a second. Mine.
const DODGE = 46;
const DODGE_AGAIN = secs(1);
// The death scene: she spirals into the drop and the candle goes out.
export const FALL_SCENE = secs(3);

// Barks (design).
export const BARKS = {
  lure: 'Come closer.',
  bridge: 'Walk where I light.',
  gust: 'Mind the edge.',
  ground: 'Only for a moment.',
  swarm: 'My children keep the flame.',
  candle: 'Then let the sky go dark.',
};

// The event as the page sees it: her lines, her map. `who` is her name everywhere the page would use a hero's.
export const EVENT_STOP = {
  kind: 'fight',
  event: 'vesper',
  who: 'Vesper',
  title: 'The Moth Queen',
  meet: 'vesper',
  map: ROSE_WINDOW,
  intro: [
    { text: 'Every light in the city went out but mine. Of course you came.' },
    { by: 'you', text: 'Your light is the only thing keeping the city awake.' },
    { text: 'Then come closer and put it out.' },
  ],
  again: [[{ text: 'Back to my light already?' }]],
  last: 'Someone... light a candle.',
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toward = (v, t, d) => (Math.abs(t - v) <= d ? t : v + Math.sign(t - v) * d);

// The kit: everything she does, on `s.vesper`. `rand` is Math.random unless a test hands in its own.
export function vesperKit(s, difficulty, rand = Math.random, fixed = FIXED_BRIDGES) {
  const lv = LEVELS[difficulty] ?? LEVELS.medium;
  const tough = DIFFICULTIES[difficulty]?.tough ? TOUGH : 1;
  const max = Math.round(VESPER_HP * (HP_K[difficulty] ?? 1));
  const base = MAPS[ROSE_WINDOW].platforms;
  const v = {
    life: 1,
    hp: max,
    max,
    hurt: 0,
    open: false,
    down: false,
    lanterns: LANTERNS.map((l) => ({ ...l, hp: LANTERN_HP, hit: -1 })),
    moths: [],
    mode: 'fly',
    mt: 0,
    x: 640,
    y: 320,
    tx: 640,
    ty: 320,
    bob: 0,
    t: 0,
    bridges: [],
    held: false,
    lure: null,
    gust: null,
    candle: null,
    next: {},
    last: -9999,
    fire: 0,
    dodge: 0,
    dodgeY: 0,
    said: new Set(),
    lit: 0,
  };
  s.vesper = v;
  const me = () => s.players.find((p) => p.id === HUMAN);
  const her = () => s.players.find((p) => p.id === BOSS);
  const bark = (key, again = false) => {
    if (!again && v.said.has(key)) return;
    v.said.add(key);
    s.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text: BARKS[key] });
  };
  function plan() {
    v.next = {
      lure: LURE_FIRST,
      ...(!fixed && { bridge: BRIDGE_FIRST }),
      gust: GUST_FIRST,
      ...(v.life >= 3 && { swarm: SWARM_FIRST }),
      ...(v.life >= 5 && { candle: CANDLE_FIRST }),
    };
    v.last = -9999;
    v.t = 0;
  }
  plan();

  // The floors now: the map's, the lit bridges and spokes, and the Moth path while she needs it to land on (or always, fixed).
  function floors() {
    const lit = v.bridges.filter((b) => b.st > 0).map((b) => lightFloor(b.i));
    if ((v.held || fixed) && !lit.includes(BRIDGES[0])) lit.push(BRIDGES[0]);
    return lit.length ? [...base, ...lit] : base;
  }
  // The floor y under (x, y): the nearest at or below y.
  function rowUnder(x, y, list = floors()) {
    let best = null;
    for (const pl of list) if (x >= pl.x && x <= pl.x + pl.w && pl.y >= y - 2 && (best === null || pl.y < best)) best = pl.y;
    return best;
  }
  const warn = () => WARN[v.life - 1];
  // A move may start now: not while she's down or away; lives 1-3 keep starts apart (the swarm from life 3 doesn't count).
  const free = (key) => v.mode === 'fly' && (v.life >= 4 || (key === 'swarm' && v.life >= 3) || v.t - v.last >= GAP[v.life - 1]);
  const started = (key, again) => {
    if (key !== 'swarm' || v.life < 3) v.last = v.t;
    v.next[key] = v.t + again;
  };

  // ---------- The moves ----------
  function startBridges() {
    const held = v.held ? [0] : [];
    const busy = new Set([...held, ...v.bridges.map((b) => b.i)]);
    const pool = [0, 1, 2, 3].filter((i) => !busy.has(i));
    const n = Math.min(pool.length, v.life >= 2 ? 2 : 1);
    for (let k = 0; k < n; k++) {
      const i = pool.splice(Math.floor(rand() * pool.length), 1)[0];
      // From life 2 the second of the pair is the trap.
      v.bridges.push({ i, st: 0, a: 0, trap: k === 1, warn: warn() });
    }
    if (n) bark('bridge');
  }
  function stepBridges() {
    v.bridges = v.bridges.filter((b) => {
      b.a++;
      if (b.st === 0 && b.a >= b.warn) Object.assign(b, { st: 1, a: 0 });
      else if (b.st === 1 && b.a >= (b.trap ? TRAP_SOLID : (b.solid ?? BRIDGE_SOLID))) Object.assign(b, { st: 2, a: 0 });
      else if (b.st === 2 && b.a >= BRIDGE_FLICKER) {
        s.fx.push({ k: 'vqfade', id: BOSS, x: lightFloor(b.i).x + lightFloor(b.i).w / 2, y: lightFloor(b.i).y, f: 1 });
        return false;
      }
      return true;
    });
  }

  function startLure() {
    v.lure = { st: 0, a: 0, warn: warn() };
    bark('lure');
  }
  function stepLure() {
    const l = v.lure;
    l.a++;
    if (l.st === 0 && l.a >= l.warn) Object.assign(l, { st: 1, a: 0 });
    else if (l.st === 1) {
      const p = me();
      // A dash slips it; so does being out.
      if (p && p.lives > 0 && !(p.ds > 0)) p.x = toward(p.x, v.x, LURE_PULL);
      if (l.a >= LURE_STEPS) v.lure = null;
    }
  }

  // Where your feet will be: now on Easy to Hard, where you'll land on Very hard and Legend (`lead`).
  function rowOf(p) {
    if (p.g || !lv.lead) return rowUnder(p.x, p.y) ?? p.y;
    const c = { x: p.x, y: p.y, vx: p.vx, vy: p.vy };
    for (let n = 0; n < 40; n++) {
      c.vy = Math.min(24, c.vy + 1.6);
      c.x += c.vx * 0.9;
      c.y += c.vy;
      const r = rowUnder(c.x, c.y - c.vy);
      if (r !== null && c.y >= r) return r;
    }
    return rowUnder(p.x, p.y) ?? p.y;
  }
  function startGust() {
    const p = me();
    if (!p || p.lives <= 0) return;
    // Easy and Medium pick your row when the dust starts; Hard on takes it as the gust goes (`aim`).
    v.gust = { st: 0, a: 0, warn: warn(), r: rowOf(p), hit: false, aim: difficulty !== 'easy' && difficulty !== 'medium' };
    // Legend times it toward the drop: she moves to your far side first, so the push carries you to the nearer gap.
    if (difficulty === 'extreme') {
      const gaps = [94, DROP.x, DROP.x + DROP.w, 866];
      const gap = gaps.reduce((a, b) => (Math.abs(b - p.x) < Math.abs(a - p.x) ? b : a));
      v.tx = clamp(p.x - Math.sign(gap - p.x) * 90, HOVER_X[0], HOVER_X[1]);
    }
    bark('gust');
  }
  function stepGust() {
    const gu = v.gust;
    gu.a++;
    if (gu.st === 0) {
      if (gu.a >= gu.warn) {
        const p = me();
        if (gu.aim && p) gu.r = rowOf(p);
        Object.assign(gu, { st: 1, a: 0, x: v.x });
      }
      return;
    }
    const reach = (gu.a / GUST_CROSS) * GUST_REACH;
    const p = me();
    if (p && !gu.hit && p.lives > 0 && !(p.ds > 0) && !(p.i > 0) && p.y <= gu.r + 4 && p.y >= gu.r - GUST_TALL && Math.abs(p.x - gu.x) <= reach) {
      gu.hit = true;
      const dir = Math.sign(p.x - gu.x) || 1;
      push(s, p, dir * GUST_PUSH * tough, GUST_LIFT, BOSS);
      s.fx.push({ k: 'vqgusthit', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
    }
    if (gu.a >= GUST_CROSS) v.gust = null;
  }

  function startSwarm() {
    const out = v.lanterns.map((l, i) => (l.hp <= 0 ? i : -1)).filter((i) => i >= 0);
    for (let k = 0; k < 2; k++) {
      const goal = out.length ? out.splice(Math.floor(rand() * out.length), 1)[0] : -1;
      v.moths.push({ x: v.x + (k ? 14 : -14), y: v.y - CHEST, hp: 1, goal, a: 0, ph: rand() * 6 });
    }
    s.fx.push({ k: 'vqswarm', id: BOSS, x: v.x, y: v.y - CHEST, f: 1 });
    bark('swarm');
  }
  function stepMoths() {
    const p = me();
    v.moths = v.moths.filter((m) => {
      if (m.hp <= 0) return false;
      m.a++;
      if (m.a > MOTH_LIFE) return false;
      // Its lantern relit meanwhile: it goes for you.
      if (m.goal >= 0 && v.lanterns[m.goal].hp > 0) m.goal = -1;
      const tx = m.goal >= 0 ? v.lanterns[m.goal].x : p?.x ?? m.x;
      const ty = m.goal >= 0 ? v.lanterns[m.goal].y - LANTERN_UP : p ? p.y - PH / 2 : m.y;
      const d = Math.hypot(tx - m.x, ty - m.y) || 1;
      m.x += ((tx - m.x) / d) * MOTH_SPEED;
      m.y += ((ty - m.y) / d) * MOTH_SPEED + Math.sin(m.a / 5 + m.ph) * 1.2;
      if (d > MOTH_TOUCH) return true;
      if (m.goal >= 0) {
        v.lanterns[m.goal].hp = LANTERN_HP;
        s.fx.push({ k: 'vqrelight', id: BOSS, x: tx, y: ty, i: m.goal, f: 1 });
        return false;
      }
      if (p && p.lives > 0 && !(p.ds > 0) && !(p.i > 0)) {
        push(s, p, (Math.sign(p.x - m.x + 0.1) || 1) * MOTH_PUSH * tough, -6, BOSS);
        s.fx.push({ k: 'vqmothpop', id: BOSS, x: m.x, y: m.y, f: 1 });
        return false;
      }
      return true;
    });
  }

  function startCandle() {
    v.candle = { a: 0 };
    if (!fixed) for (let k = 0; k < SPOKES.length; k++) v.bridges.push({ i: BRIDGES.length + k, st: 1, a: 0, solid: CANDLE_LIT + SPOKE_BURN * k, spoke: 1 });
    // Fixed bridges: no spokes, so the column comes straight after a short hold.
    if (fixed) v.candle.a = CANDLE_LIT + CANDLE_BURN - secs(1);
    bark('candle', true);
  }
  function stepCandle() {
    const c = v.candle;
    c.a++;
    const col = CANDLE_LIT + CANDLE_BURN;
    // Each spoke cracks as it goes (the bridge itself flickers and fades on its own clock).
    if (!fixed && c.a > CANDLE_LIT && c.a <= col && (c.a - CANDLE_LIT) % SPOKE_BURN === 0) {
      const k = (c.a - CANDLE_LIT) / SPOKE_BURN - 1;
      s.fx.push({ k: 'vqcrack', id: BOSS, x: SPOKES[k].cx, y: SPOKES[k].y, i: -1, f: 1, spoke: 1 });
    }
    // She dives into the drop as the column shows.
    if (c.a === col) {
      v.tx = DROP.x + DROP.w / 2;
      s.fx.push({ k: 'vqcolumn', id: BOSS, x: DROP.x + DROP.w / 2, y: 0, f: 1 });
    }
    if (c.a === col + COLUMN_WARN) {
      const p = me();
      const hit = !!p && p.lives > 0 && !(p.ds > 0) && !(p.i > 0) && p.x >= DROP.x - 12 && p.x <= DROP.x + DROP.w + 12;
      if (hit) push(s, p, (Math.sign(p.x - (DROP.x + DROP.w / 2)) || 1) * BURST_OUT * tough, BURST_UP, BOSS);
      s.fx.push({ k: 'vqburst', id: BOSS, x: DROP.x + DROP.w / 2, y: 300, f: 1, ...(hit && { hit: 1 }) });
    }
    if (c.a >= CANDLE_END) v.candle = null;
  }

  // ---------- Her body ----------
  function shoot(p) {
    if (!p || p.lives <= 0 || p.i > 0) return;
    const sx = v.x;
    const sy = v.y - CHEST;
    let tx = p.x;
    let ty = p.y - PH / 2;
    if (lv.lead) {
      const steps = Math.hypot(tx - sx, ty - sy) / SHOT_SPEED;
      tx += p.vx * steps * 0.8;
    }
    tx += (rand() - 0.5) * 2 * lv.noise;
    ty += (rand() - 0.5) * lv.noise;
    const d = Math.hypot(tx - sx, ty - sy) || 1;
    s.bullets.push({ id: s.nextId++, x: sx, y: sy, vx: ((tx - sx) / d) * SHOT_SPEED, vy: ((ty - sy) / d) * SHOT_SPEED, o: BOSS, t: SHOT_LIFE, k: GUNS[PISTOL].knock * tough, g: PISTOL });
    s.fx.push({ k: 'vqshot', id: BOSS, x: sx, y: sy, f: Math.sign(tx - sx) || 1 });
  }
  function fly(p) {
    // About 180 from you, on the side nearer the middle, inside her hover box.
    if (p && p.lives > 0 && !v.gust) {
      const side = p.x < 480 ? 1 : -1;
      v.tx = clamp(p.x + side * HOVER_FROM, HOVER_X[0], HOVER_X[1]);
    }
    v.bob++;
    let ty = (HOVER_Y[0] + HOVER_Y[1]) / 2 + Math.sin(v.bob / 28) * ((HOVER_Y[1] - HOVER_Y[0]) / 2);
    // Very hard and Legend: a round of yours coming at her body, and she slips it.
    if (lv.defend && v.dodge <= 0) {
      const b = s.bullets.find((u) => u.o !== BOSS && Math.sign(v.x - u.x) === Math.sign(u.vx) && Math.abs(v.x - u.x) < 150 && u.y > v.y - 72 && u.y < v.y);
      if (b) {
        v.dodge = DODGE_AGAIN;
        v.dodgeY = b.y < v.y - 36 ? DODGE : -DODGE;
      }
    }
    if (v.dodge > 0) v.dodge--;
    if (v.dodge > DODGE_AGAIN - secs(0.5)) ty += v.dodgeY;
    v.x = toward(v.x, v.tx, DRIFT);
    v.y = toward(v.y, clamp(ty, HOVER_Y[0] - DODGE, HOVER_Y[1] + DODGE), v.dodge > DODGE_AGAIN - secs(0.5) ? 5 : 1.5);
  }

  function loseLife(boss) {
    boss.lives--;
    v.bridges = v.bridges.filter((b) => b.i === 0 && v.held);
    Object.assign(v, { lure: null, gust: null, candle: null, moths: [], held: false });
    for (const l of v.lanterns) l.hp = LANTERN_HP;
    s.bullets = s.bullets.filter((b) => b.o !== BOSS);
    if (boss.lives <= 0) return;
    v.life++;
    v.hp = v.max;
    Object.assign(v, { mode: 'out', mt: 0, down: false });
    s.fx.push({ k: 'vqlife', id: BOSS, x: v.x, y: v.y - CHEST, f: 1, l: v.life, name: LIFE_NAMES[v.life - 1] });
  }

  return {
    v,
    floors,
    // One step, after the room's. `fighting`: the fight is on (not the talk or the death scene).
    step(fighting) {
      const boss = her();
      const p = me();
      if (!boss) return;
      v.mt++;
      if (fighting) {
        // What she took this step.
        if (v.hurt > 0 && v.open) {
          v.hp -= v.hurt;
          if (v.hp <= 0) loseLife(boss);
        }
        v.hurt = 0;
        // A lantern just broken: one more window in the city lights up (rosewindow.js), and all three out grounds her.
        const out = v.lanterns.filter((l) => l.hp <= 0).length;
        if (out > (v.out ?? 0)) v.lit = Math.min(99, v.lit + out - (v.out ?? 0));
        v.out = out;
        if (v.mode === 'fly' && out === v.lanterns.length) {
          const under = rowUnder(v.x, v.y);
          v.held = under === null;
          Object.assign(v, { mode: 'fall', mt: 0, ground: under ?? BRIDGES[0].y });
          if (v.held) v.tx = clamp(v.x, BRIDGES[0].x + 20, BRIDGES[0].x + BRIDGES[0].w - 20);
          s.fx.push({ k: 'vqfall', id: BOSS, x: v.x, y: v.y - CHEST, f: 1 });
        }
        if (v.mode === 'fly') {
          v.t++;
          for (const [key, start, again] of [
            ['candle', startCandle, CANDLE_EVERY],
            ['gust', startGust, GUST_EVERY[0] + Math.floor(rand() * (GUST_EVERY[1] - GUST_EVERY[0]))],
            ['lure', startLure, LURE_EVERY],
            ['bridge', startBridges, BRIDGE_EVERY],
            ['swarm', startSwarm, SWARM_EVERY],
          ]) {
            if (v.next[key] === undefined || v.t < v.next[key]) continue;
            // One of each at a time.
            if ((key === 'lure' && v.lure) || (key === 'gust' && v.gust) || (key === 'candle' && v.candle)) continue;
            if (!free(key)) continue;
            start();
            started(key, again);
          }
          fly(p);
          if (--v.fire <= 0) {
            v.fire = SHOT_EVERY;
            if (!v.candle && rand() < lv.fire) shoot(p);
          }
        } else if (v.mode === 'fall') {
          v.x = toward(v.x, v.tx, DRIFT);
          v.y = toward(v.y, v.ground, FALL_SPEED);
          if (v.y >= v.ground) {
            Object.assign(v, { mode: 'ground', mt: 0, down: true });
            s.fx.push({ k: 'vqland', id: BOSS, x: v.x, y: v.y, f: 1 });
            bark('ground', true);
          }
        } else if (v.mode === 'ground' && v.mt >= GROUND_STEPS) {
          Object.assign(v, { mode: 'rise', mt: 0, down: false });
          for (const l of v.lanterns) l.hp = LANTERN_HP;
          s.fx.push({ k: 'vqrelight', id: BOSS, x: v.x, y: v.y - CHEST, i: -1, f: 1 });
        } else if (v.mode === 'rise') {
          v.y = toward(v.y, HOVER_Y[0], 4);
          if (v.mt >= RISE_STEPS) {
            Object.assign(v, { mode: 'fly', mt: 0 });
            // The Moth path she stood on goes out as she leaves it.
            if (v.held) {
              v.held = false;
              v.bridges = v.bridges.filter((b) => b.i !== 0);
              v.bridges.push({ i: 0, st: 2, a: 0 });
            }
          }
        } else if (v.mode === 'out') {
          // Up out of frame and back in.
          const half = OUT_STEPS / 2;
          v.y = v.mt < half ? v.y - 9 : toward(v.y, HOVER_Y[0], 9);
          if (v.mt === Math.floor(half)) v.x = p && p.x < 480 ? HOVER_X[1] : HOVER_X[0];
          if (v.mt >= OUT_STEPS) {
            Object.assign(v, { mode: 'fly', mt: 0, y: Math.max(v.y, HOVER_Y[0] - 60) });
            plan();
          }
        }
        // The moves already under way run on even while she's down.
        stepBridges();
        if (v.lure) stepLure();
        if (v.gust) stepGust();
        if (v.candle) stepCandle();
        stepMoths();
      }
      v.open = fighting && v.mode !== 'out';
      // Her body: where the kit says, facing you; the respawn's ward while she's away so nothing lands on her.
      Object.assign(boss, { x: Math.round(v.x * 10) / 10, y: Math.round(v.y * 10) / 10, vx: 0, vy: 0, g: v.mode === 'ground', i: v.open ? 0 : RESPAWN_SAFE, f: p ? Math.sign(p.x - v.x) || boss.f : boss.f });
      s.plat = floors();
    },
    // For the page (camp `vq`): everything vesperart.js and rosewindow.js draw from.
    camp() {
      const r = (n) => Math.round(n);
      return {
        l: v.life,
        hp: Math.max(0, Math.round((v.hp / v.max) * 100)) / 100,
        md: v.mode,
        mt: v.mt,
        t: v.t,
        la: v.lanterns.map((l) => l.hp),
        br: v.bridges.map((b) => [b.i, b.st, b.a, b.trap ? 1 : 0, b.st === 0 ? b.warn : b.st === 1 ? (b.trap ? TRAP_SOLID : (b.solid ?? BRIDGE_SOLID)) : BRIDGE_FLICKER]),
        ...((v.held || fixed) && { mp: 1 }),
        ...(v.lure && { lu: [v.lure.st, v.lure.a, v.lure.warn] }),
        ...(v.gust && { gu: [v.gust.st, v.gust.a, v.gust.warn, r(v.gust.r), r(v.gust.x ?? v.x)] }),
        ...(v.moths.length && { mo: v.moths.map((m) => [r(m.x), r(m.y), m.a]) }),
        ...(v.candle && v.candle.a >= CANDLE_LIT + CANDLE_BURN && { cw: [v.candle.a >= CANDLE_LIT + CANDLE_BURN + COLUMN_WARN ? 1 : 0, v.candle.a - CANDLE_LIT - CANDLE_BURN - (v.candle.a >= CANDLE_LIT + CANDLE_BURN + COLUMN_WARN ? COLUMN_WARN : 0)] }),
        x: r(v.x),
        y: r(v.y),
        ...(me() && { me: { x: r(me().x), y: r(me().y) } }),
        wn: v.lit,
      };
    },
  };
}

// ---------- The room ----------
// Like campaign.js createFight, cut down to her: the talk, the fight, her fall, then done (won) or lost. gear, k and rune as createFight's.
export function createVesperFight(difficulty, gear, receive, k, rune = null, opts = {}) {
  const tier = DIFFICULTIES[difficulty] ?? DIFFICULTIES.medium;
  const game = newGame();
  game.lv = FOE_LEVEL[difficulty];
  game.pierce = true;
  Object.assign(addPlayer(game, HUMAN), loadout(gear, k), rune && { rn: rune });
  Object.assign(addPlayer(game, BOSS), { hero: VESPER_BODY, tough: tier.tough, vq: 1 });
  game.choice = ROSE_WINDOW;
  startRound(game);
  // Nothing falls from the sky in her fight: a crate on a light bridge would drop through when it went out. Mine.
  game.drop = Infinity;
  const me = game.players[HUMAN];
  const boss = game.players[BOSS];
  Object.assign(me, { x: 200, y: 420, vx: 0, vy: 0, g: true, f: 1 });
  const kit = vesperKit(game, difficulty, opts.rand, opts.fixed ?? FIXED_BRIDGES);
  kit.step(false);
  let keys = 0;
  let ack = 0;
  let phase = 'intro';
  let t = 0;
  let from = null;
  const go = (next) => {
    phase = next;
    t = 0;
  };
  function begin() {
    for (const p of game.players) if (p.lives > 0) p.i = RESPAWN_SAFE;
    go('fight');
  }
  function down() {
    from = { x: kit.v.x, y: kit.v.y };
    if (me.lives <= 0) {
      me.lives = 1;
      me.i = RESPAWN_SAFE;
    }
    // She's gone: nothing can score, so a fall from here costs nothing.
    Object.assign(game, { over: 0, win: null, players: [me], bullets: [] });
    Object.assign(kit.v, { bridges: [], lure: null, gust: null, candle: null, moths: [], held: false, mode: 'dead' });
    s0(game);
    go('fall');
  }
  // Her floors go with her: the map's own stone is left.
  const s0 = (s) => (s.plat = MAPS[ROSE_WINDOW].platforms);
  return {
    readyState: 1,
    game,
    kit,
    send(text) {
      const m = JSON.parse(text);
      if ('b' in m) {
        keys = m.b;
        ack = m.s;
      }
      if (m.go && phase === 'intro') begin();
      // Dev (client.js `&win=1`): her last life gone at once.
      if (m.devWin && phase === 'fight') {
        boss.lives = 1;
        kit.v.hp = 0;
        kit.v.hurt = 1;
        kit.v.open = true;
      }
    },
    tick() {
      if (phase === 'lost' || phase === 'done') return;
      const fighting = phase === 'fight';
      const held = fighting || phase === 'fall' ? keys : 0;
      step(game, (id) => (id === HUMAN ? held : 0));
      if (phase !== 'fall') kit.step(fighting);
      t++;
      if (fighting && boss.lives <= 0) down();
      else if (fighting && me.lives <= 0) {
        game.over = 0;
        go('lost');
      } else if (phase === 'fall' && t >= FALL_SCENE) go('done');
      receive(JSON.parse(JSON.stringify({ a: ack, ...snapshotOf(game), camp: { ph: phase, t, vq: kit.camp(), ...(from && { vf: from }) } })));
      game.fx = [];
    },
  };
}

// Her body in the sim: a hero id only so a room can hold her (nothing she does goes through it; vesperart.js draws her). Not The Sniper,
// so the page never takes her for you. Mine.
export const VESPER_BODY = 6;

// Which song plays: one per life, a music-box waltz turning to the organ (audio.js `vesper1` to `vesper5`).
export const songOf = (life) => `vesper${clamp(life | 0, 1, 5)}`;
