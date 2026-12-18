// Area 14's canal, its rules (Dec 17; Adrian: "swim", "pushed by the current, lots of objects", "swim up or down, sometimes sink all down
// before getting hit to survive"). No drawing here, so the test can play it (browser-tests/canal-run.mjs); canal.js draws it.
// Dec 18, his pick "It Takes You Under" (the iron roller that chased you was random, "it came from nowhere": gone): Harry's turtle takes
// you under with it on its broken chain (`at` 'tow'), ramming through what stands across the canal, and you swim over and under what
// comes back at you; it sticks in the last gate ('jam') and you pull the ring off its collar between its throes; it looks at you, breaks
// through and is gone (ph 'free', a film); you go on alone ('alone') till the shark comes, and it comes back: get under its shell.
// His: that shape. Mine: every number and the layout, unplayed by him.
//
// W or Space swims up, S sinks, A and D hold back or push on, Shift bursts through loose things. A hit knocks the breath out of you
// (`wind`): another before you have it back drowns you. Logs and the shark kill; you go back to the last mark.
import { KEY } from './sim.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u * u * (3 - 2 * u);
// The water's surface, the bed, the vault's crown.
export const TOP = 64;
export const BED = 312;
export const CROWN = -24;
// Your box lying in the water (half its length, half its height), and how deep and high you can go.
export const HW = 20;
export const HH = 8;
export const HIGH = TOP + 4;
export const LOW = BED - 9;
// Lying on the bed.
export const FLAT = BED - 30;

// ---------- The turtle in here ----------
// Its size here (the art's own is 1), how far its shell's middle is ahead of you on the chain, its beak and its collar's ring from there,
// how fast it goes.
export const K = 0.86;
export const BX = 150;
export const BEAK = 344;
export const RING = [208, 33];
export const V = 330;
// How high its shell's top runs: it weaves, and comes up under the low roof (ROOF).
const bump = (x, a, b, w) => clamp((x - a) / w, 0, 1) * clamp((b - x) / w, 0, 1);
export const depthOf = (x) => 94 + 9 * Math.sin(x / 260) + 5 * Math.sin(x / 97) - 40 * bump(x, 2230, 2960, 190);
// What stands across the canal, and what flies back off its head when it goes through: [how high it ends up, s after, what].
export const WALLS = [
  { k: 'bars', x: 760, w: 12, bits: [[186, 0, 'rail']] },
  { k: 'brick', x: 1330, w: 56, bits: [[268, 0, 'block'], [190, 0.1, 'block']] },
  { k: 'boards', x: 1930, w: 26, bits: [[104, 0, 'board'], [270, 0.2, 'board'], [186, 1.05, 'board']] },
  { k: 'brick', x: 3340, w: 60, bits: [[100, 0, 'block'], [176, 0.06, 'block'], [272, 0.95, 'block']] },
  { k: 'boards', x: 3960, w: 30, bits: [[188, 0, 'board'], [268, 0.1, 'rail'], [104, 0.85, 'block'], [196, 1.5, 'rail']] },
];
// Teeth of the cave's roof its shell knocks off, and how fast each sinks.
export const ROOF = [[2400, 95], [2545, 230], [2690, 110], [2840, 250], [2960, 150]].map(([x, v]) => ({ x, v }));
// The last gate: its collar sticks in the bars, its shell's middle here.
export const GATE = 4620;
export const JAM = GATE - 222;
export const PIN = [JAM + RING[0], 94 + RING[1]];
// A throe: quiet, it gathers, it throws its head. Pulls it takes; the s of air you have for it.
export const THROE = { calm: 1.6, gather: 0.8, toss: 0.45, all: 3.2 };
export const PULLS = 14;
export const AIR = 24;
// The film after: the ring's out, it looks at you, it goes, you have the water to yourself.
export const FREE = { LOOK: 0.7, GO: 2.5, BURST: 2.75, END: 4.1 };
// The shark: from `at` it comes; it's at the shell's edge at BITE, and whoever isn't under UNDER by then is in its way.
export const SHARK = { at: 5380, warn: 0.9, from: 1120, v: 620, y: 152 };
export const BITE = 285;
export const UNDER = 236;
// The falls' edge: over it is the way on (Adrian: "a waterfall at the very end, thats the end and where you will go").
export const LIP = 7200;
// Where the old brick gives way to the caves it was dug through (his: "some part would be caves").
// The first of them is where the river comes in, the turtle's way down (beast.js).
export const CAVES = [[-2400, 330], [2150, 3180], [5010, 6480], [6960, 9000]];
export const inCave = (x) => CAVES.some(([a, b]) => x > a && x < b);
// Mark 3 is the gate, the turtle fast in it.
export const MARKS = [0, 1990, 3390, JAM - BX, 4720, 6420];

// Fixed things past the gate. arch: a cross wall down from the vault to `y`. sill: one up from the bed to `y`. pipe: across the canal at
// `y`. grate: bars from surface to bed with a hole from `a` to `b`. teeth: broken iron standing out of the bed. pour: an outfall in the
// vault whose water drives you down.
export const FIXED = [
  { k: 'teeth', x: 4960, w: 200 },
  { k: 'pour', x: 5050, w: 90 },
  { k: 'teeth', x: 5226, w: 110 },
  { k: 'pipe', x: 5290, r: 18, y: 214 },
  // The run to the light.
  { k: 'sill', x: 6610, w: 46, y: 200 },
  { k: 'teeth', x: 6680, w: 260 },
  { k: 'pour', x: 6740, w: 80 },
  { k: 'grate', x: 6870, w: 12, a: 186, b: 262 },
];
// Loose things on the current, slower than you: `x` is where you'd meet one, `r` how fast it goes beside you (0 still, 1 your own speed).
export const LOOSE = [
  { k: 'crate', x: 5200, y: 108, r: 0.45 },
  { k: 'log', x: 6720, y: 146, r: 0.3 },
  { k: 'log', x: 7060, y: 292, r: 0.3 },
  { k: 'log', x: 7090, y: 96, r: 0.3 },
];
// Half width, half height.
export const SIZE = { crate: [15, 15], log: [50, 17], block: [23, 18], rail: [34, 7], board: [32, 8], rock: [17, 22] };

// The current: quicker as the walls close in, quickest at the falls.
export const current = (x) => 285 + 45 * clamp((x - 1900) / 1200, 0, 1) + 30 * clamp((x - 6100) / 900, 0, 1);
export const looseX = (o, px) => o.x - (o.x - px) * o.r;
export const looseY = (o, t) => o.y + Math.sin(t * 1.6 + o.x) * 7;

const UP = 235;
const ACC = 1250;
export const DASH_CD = 2.4;
const DASH_T = 0.3;

// A run from mark `m`. ph: swim, free (the film at the gate), fall (over the edge: you made it), lost. at: tow, jam, alone.
// t: s in all, pt: s in the phase. b: the turtle, x and y its shell's top middle. bits: what flies back, hit once each.
export function newRun(m = 0) {
  const x = MARKS[m];
  const at = m < 3 ? 'tow' : m === 3 ? 'jam' : 'alone';
  return {
    ph: 'swim', at, t: 0, pt: 0, m, x, y: at === 'alone' ? 130 : 190, vx: at === 'jam' ? 0 : current(x), vy: 0, f: 1, off: 0,
    hit: 0, inv: 1, wind: 0, spin: 0, dash: 0, dcd: 0, pin: 0, held: 0, why: '',
    // gone: the loose things already knocked aside.
    gone: [],
    b: { on: at !== 'alone', x: at === 'jam' ? JAM : x + BX, y: at === 'jam' ? 94 : depthOf(x + BX), v: V, rel: 0 },
    bits: [], queue: [], rams: WALLS.map((w) => w.x < x + BX + BEAK || at !== 'tow'), fell: ROOF.map((w) => w.x < x + BX + 130 || at !== 'tow'),
    jam: { t: 0, n: 0, cool: 0, off: 0 },
    shark: { t: x > SHARK.at ? 99 : -1, x: 0, bt: -1, ate: x > SHARK.at, miss: false },
  };
}
// Where in a throe it is, 0-THROE.all; the first one waits.
export const throe = (s) => (s.jam.t < 0.8 ? 0 : (s.jam.t - 0.8) % THROE.all);
export const tossing = (s) => throe(s) > THROE.calm + THROE.gather && throe(s) < THROE.calm + THROE.gather + THROE.toss;
// Close enough to the ring to pull it.
export const atPin = (s) => s.at === 'jam' && Math.abs(s.x - PIN[0] + 16) < 46 && Math.abs(s.y - PIN[1]) < 42;

const lose = (s, why) => Object.assign(s, { ph: 'lost', pt: 0, why });
// The solid boxes of a fixed thing: [x0, x1, y0, y1].
export function boxes(o) {
  if (o.k === 'arch') return [[o.x, o.x + o.w, -999, o.y]];
  if (o.k === 'sill') return [[o.x, o.x + o.w, o.y, 999]];
  if (o.k === 'pipe') return [[o.x - o.r, o.x + o.r, o.y - o.r, o.y + o.r]];
  if (o.k === 'grate') return [[o.x, o.x + o.w, -999, o.a], [o.x, o.x + o.w, o.b, 999]];
  return [];
}

// One step of dt seconds. Returns what happened, for the sounds and effects: hit, pin, dash, ram:<i>, rock, jam, pull, gather, toss, free,
// look, go, burst, alone, shark, shell, snap, bite, edge.
export function step(s, keys, dt) {
  const did = [];
  s.t += dt;
  s.pt += dt;
  const press = keys & ~s.held;
  s.held = keys;
  if (s.ph === 'free') return freed(s, dt, did), did;
  if (s.ph !== 'swim') return did;
  s.inv = Math.max(0, s.inv - dt);
  s.hit = Math.max(0, s.hit - dt);
  s.wind = Math.max(0, s.wind - dt);
  s.dash = Math.max(0, s.dash - dt);
  s.dcd = Math.max(0, s.dcd - dt);
  if (press & KEY.DASH && !s.dcd && !s.hit) {
    s.dash = DASH_T;
    s.dcd = DASH_CD;
    did.push('dash');
  }
  if (s.at === 'tow') tow(s, dt, did);

  // Up and down.
  const dir = s.hit ? 0 : (keys & KEY.DOWN ? 1 : 0) - (keys & KEY.JUMP ? 1 : 0);
  const want = dir * UP;
  s.vy += clamp(want - s.vy, -ACC * dt, ACC * dt) * (s.hit ? 0.35 : 1);
  for (const o of FIXED) if (o.k === 'pour' && Math.abs(s.x - o.x) < o.w / 2 && s.y < BED - 60) s.vy += 1500 * dt;
  // Along: on its chain; about the gate; or on the current, held back or pushed, slow along the bed.
  const cur = current(s.x);
  const side = s.hit ? 0 : (keys & KEY.RIGHT ? 55 : 0) - (keys & KEY.LEFT ? 80 : 0);
  let nx;
  let ny = clamp(s.y + s.vy * dt, HIGH, LOW);
  if (ny === HIGH || ny === LOW) s.vy = 0;
  if (s.at === 'tow') {
    s.off += ((s.dash ? 95 : s.hit ? -46 : side) - s.off) * Math.min(1, dt * (s.dash ? 12 : 5));
    nx = s.b.x - BX + s.off;
    s.vx = (nx - s.x) / dt;
  } else if (s.at === 'jam') {
    const go = s.hit ? -300 * (s.hit / 0.42) : s.dash ? (keys & KEY.LEFT ? -420 : 420) : 34 + (keys & KEY.RIGHT ? 150 : 0) - (keys & KEY.LEFT ? 215 : 0);
    s.vx += (go - s.vx) * Math.min(1, dt * 8);
    nx = clamp(s.x + s.vx * dt, JAM - 250, GATE - 34);
  } else {
    const deep = s.y > BED - 46 ? 0.74 : 1;
    const go = s.dash ? cur + 330 : s.hit ? cur * 0.45 : cur * deep + side;
    s.vx += (go - s.vx) * Math.min(1, dt * (s.dash ? 22 : 7));
    nx = s.x + s.vx * dt;
  }
  if (s.at === 'jam' && jam(s, press, dt, did)) return did;

  // Fixed things: the current pins you on one and drags you to its opening.
  let pinned = false;
  for (const o of FIXED) {
    for (const [x0, x1, y0, y1] of boxes(o)) {
      if (nx + HW <= x0 || nx - HW >= x1 || ny + HH <= y0 || ny - HH >= y1) continue;
      if (s.x + HW <= x0 + 6 && Math.min(ny + HH - y0, y1 - ny + HH) > 8) {
        // Head on.
        pinned = true;
        nx = x0 - HW;
        if (!s.pin) did.push('pin');
        const way = y0 < -900 ? 1 : y1 > 900 ? -1 : ny > (y0 + y1) / 2 ? 1 : -1;
        // The current always wins, whatever you hold: no one is stuck on a wall.
        ny = clamp((s.vy * way < 0 ? s.y : ny) + way * 130 * dt, HIGH, LOW);
        if (s.vy * way < 0) s.vy = 0;
        s.vx = 0;
        s.dash = 0;
      } else {
        // From above or below as you slide past it, or the last few units of its lip.
        ny = s.y < (Math.max(y0, 0) + Math.min(y1, BED)) / 2 ? Math.min(ny, y0 - HH) : Math.max(ny, y1 + HH);
        s.vy = 0;
      }
    }
    if (o.k === 'teeth' && !s.inv && nx > o.x && nx < o.x + o.w && ny > BED - 34) {
      if (!knock(s, -1)) return did;
      did.push('hit');
    }
  }
  s.pin = pinned ? s.pin + dt : 0;

  // Loose things.
  LOOSE.forEach((o, i) => {
    if (s.gone.includes(i) || s.at !== 'alone') return;
    const [w, h] = SIZE[o.k];
    if (Math.abs(looseX(o, nx) - nx) > w + HW - 8 || Math.abs(looseY(o, s.t) - ny) > h + HH - 5) return;
    if (s.dash || s.inv) return;
    if (o.k === 'log') return void lose(s, 'log');
    s.gone.push(i);
    if (knock(s, ny < looseY(o, s.t) ? -1 : 1)) did.push('hit');
  });
  s.x = nx;
  s.y = ny;
  if (s.ph !== 'swim') return did;

  for (const q of s.bits) {
    const [w, h] = SIZE[q.k];
    if (q.hit || s.dash || s.inv || s.at !== 'tow' || Math.abs(q.x - s.x) > w + HW - 8 || Math.abs(q.y - s.y) > h + HH - 4) continue;
    q.hit = true;
    if (knock(s, s.y < q.y ? -1 : 1)) did.push('hit');
    if (s.ph !== 'swim') return did;
  }

  // It goes on ahead of you till it's out of sight.
  const b = s.b;
  const k = s.shark;
  if (s.at === 'alone' && b.on && k.t < 0) {
    b.v = Math.min(640, b.v + 500 * dt);
    b.x += b.v * dt;
    if (b.x > s.x + 1300) b.on = false;
  }
  // The shark, out of the dark ahead; the turtle, back for you from behind, gets its shell over you.
  if (k.t < 0 && s.x > SHARK.at) {
    k.t = 0;
    Object.assign(b, { on: true, rel: -1150 });
    did.push('shark');
  }
  if (k.t >= 0 && k.t < 90) {
    k.t += dt;
    b.y = 84;
    if (k.bt < 0) {
      b.rel = -1150 + 1160 * ease(Math.min(1, k.t / 1.9));
      k.x = s.x + SHARK.from - Math.max(0, k.t - SHARK.warn) * SHARK.v;
      if (!k.miss && k.x < s.x + b.rel + BITE) {
        if (s.y > UNDER) (k.bt = 0), (k.ate = true), did.push('shell');
        else k.miss = true;
      }
      if (k.miss && k.x - 125 < s.x + 14) return (b.x = s.x + b.rel), lose(s, 'shark'), did.push('bite'), did;
    } else {
      // On the shell's edge; then it has the shark by the side, and takes it away down the canal.
      const was = k.bt;
      k.bt += dt;
      if (was < SNAP && k.bt >= SNAP) did.push('snap');
      b.rel = 10 + 620 * Math.max(0, k.bt - SNAP - 0.15) ** 2;
      k.x = s.x + b.rel + BITE + 34 * ease(clamp((k.bt - SNAP) / 0.2, 0, 1));
      if (b.rel > 1300) (k.t = 99), (b.on = false);
    }
    b.x = s.x + b.rel;
  }

  // The marks, the edge.
  while (s.m + 1 < MARKS.length && s.x > MARKS[s.m + 1] && (s.m !== 2 || s.at === 'jam') && (s.m !== 3 || s.at === 'alone')) s.m++;
  if (s.x > LIP - 30) {
    Object.assign(s, { ph: 'fall', pt: 0, fx: s.x, fy: s.y });
    did.push('edge');
  }
  return did;
}
export const WIND = 1.7;
function knock(s, way) {
  if (s.wind) return lose(s, 'breath'), false;
  return Object.assign(s, { hit: 0.42, inv: 1.1, wind: WIND, spin: way, vy: way * 190 });
}
// How long the shark has the shell before the turtle has the shark.
export const SNAP = 0.6;

// ---------- On the chain ----------
function tow(s, dt, did) {
  const b = s.b;
  // Each wall takes some of its speed.
  b.v += (V - b.v) * Math.min(1, dt * 3.2);
  b.x += b.v * dt;
  b.y += (depthOf(b.x) - b.y) * Math.min(1, dt * 5);
  WALLS.forEach((w, i) => {
    if (s.rams[i] || b.x + BEAK < w.x) return;
    s.rams[i] = true;
    b.v *= 0.62;
    for (const [to, after, k] of w.bits) s.queue.push({ at: s.t + after, k, to });
    did.push(`ram:${i}`);
  });
  ROOF.forEach((r, i) => {
    if (s.fell[i] || b.x + 130 < r.x) return;
    s.fell[i] = true;
    s.bits.push({ k: 'rock', x: r.x, y: 44, from: 44, to: null, v: r.v, t: 0, hit: false });
    did.push('rock');
  });
  s.queue = s.queue.filter((q) => {
    if (s.t < q.at) return true;
    s.bits.push({ k: q.k, x: b.x + BEAK - 30, y: b.y + 80, from: b.y + 80, to: q.to, v: 0, t: 0, hit: false });
    return false;
  });
  if (b.x >= JAM) {
    Object.assign(b, { x: JAM, v: 0 });
    Object.assign(s, { at: 'jam', off: 0 });
    s.vx = 160;
    did.push('jam');
  }
  bits(s, dt);
}
// Off its head: out over the shell or under it, then back past you, slower than you on the current. Off the roof: they sink.
function bits(s, dt) {
  for (const q of s.bits) {
    q.t += dt;
    q.x = s.ph === 'swim' && s.at === 'jam' ? Math.min(q.x + 58 * dt, GATE - 24) : q.x + 58 * dt;
    if (q.to === null) q.y = Math.min(BED - 14, q.y + q.v * dt * Math.min(1, q.t * 5));
    else q.y = q.from + (q.to - q.from) * ease(Math.min(1, q.t / 0.75)) + Math.sin(q.t * 3 + q.to) * 4;
  }
  s.bits = s.bits.filter((q) => q.x > s.x - 640);
}

// ---------- Fast in the gate ----------
// Pull when it's quiet; back off when it gathers. True when you're done for, or done.
function jam(s, press, dt, did) {
  const j = s.jam;
  const was = throe(s);
  j.t += dt;
  j.cool = Math.max(0, j.cool - dt);
  bits(s, dt);
  s.b.y += (94 - s.b.y) * Math.min(1, dt * 4);
  const c = throe(s);
  const past = (v) => was < v && c >= v;
  if (past(THROE.calm)) did.push('gather');
  if (past(THROE.calm + THROE.gather)) did.push('toss');
  if (tossing(s) && !s.inv && !s.dash && s.x > PIN[0] - 84 && s.y < PIN[1] + 50) {
    if (!knock(s, -1)) return true;
    did.push('hit');
  }
  if (press & KEY.SHOOT && !s.hit && !j.cool && atPin(s)) {
    j.cool = 0.13;
    j.n++;
    did.push('pull');
    if (j.n >= PULLS) {
      Object.assign(s, { ph: 'free', pt: 0, from: [s.x, s.y], hit: 0, wind: 0, dash: 0 });
      did.push('free');
      return true;
    }
  }
  if (j.t > AIR) return lose(s, 'air'), true;
  return false;
}
function freed(s, dt, did) {
  const t = s.pt;
  const b = s.b;
  const past = (v) => t >= v && t - dt < v;
  if (past(FREE.LOOK)) did.push('look');
  if (past(FREE.GO)) did.push('go');
  if (past(FREE.BURST)) did.push('burst');
  // You hang in the water by its eye; then its wake has you.
  const at = [JAM + 168, 104];
  const u = ease(clamp(t / 1.1, 0, 1));
  if (t < FREE.BURST) (s.x = s.from[0] + (at[0] - s.from[0]) * u), (s.y = s.from[1] + (at[1] - s.from[1]) * u), (s.vx = s.vy = 0);
  else {
    s.vx += (current(s.x) - s.vx) * Math.min(1, dt * 1.5);
    s.x += s.vx * dt;
    s.y += (130 - s.y) * Math.min(1, dt);
  }
  // Back for a run at it, then through.
  if (t > FREE.GO) {
    if (t < FREE.BURST) b.x = JAM - 30 * Math.sin(Math.PI * clamp((t - FREE.GO) / (FREE.BURST - FREE.GO), 0, 1));
    else (b.v = Math.min(620, Math.max(b.v, 250) + 620 * dt)), (b.x += b.v * dt);
  }
  bits(s, dt);
  if (t >= FREE.END) {
    Object.assign(s, { ph: 'swim', pt: 0, at: 'alone', inv: 1, m: 4 });
    did.push('alone');
  }
}
