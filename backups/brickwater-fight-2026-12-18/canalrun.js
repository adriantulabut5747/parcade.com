// Area 14's canal, its rules (Dec 17; Adrian: "swim", "pushed by the current, lots of objects", "swim up or down, sometimes sink all down
// before getting hit to survive", one straight line, 20-25 s, the shark for a moment). No drawing here, so the test can play it
// (browser-tests/canal-run.mjs); canal.js draws it. Every number and the layout mine, unplayed by him.
//
// The current carries you right. W or Space swims up, S sinks, A and D hold back or push on, Shift bursts through loose junk. The wall's
// burst sluice drum (a great iron roller) comes down the canal after you: junk and iron cost you ground, so does the slow water along the
// bed, and it crushes you if it catches you. A hit knocks the breath out of you (`wind`): another before you have it back drowns you.
// Logs, the drum and the shark kill; you go back to the last mark.
import { KEY } from './sim.js';

// The water's surface, the bed, the vault's crown.
export const TOP = 64;
export const BED = 312;
export const CROWN = -24;
// Your box lying in the water (half its length, half its height), and how deep and high you can go.
export const HW = 20;
export const HH = 8;
export const HIGH = TOP + 4;
export const LOW = BED - 9;
// Flat on the bed: the drum (once the wave lifts it) and the shark pass over.
export const FLAT = BED - 30;

// The set pieces. The shark reaches you about 2.4 s after `at` (x 6150 to 6300): nothing on the bed there, so you can lie flat.
// DOOR, the drum, `r` its size: from `at` it comes for you whatever you do, rising off the bed over `warn` s; `gate` the shut grate it
// smashes open, and itself with it. SHARK: from `at`.
// Dec 17 (Adrian: the swim is "hard i guess"; how much is mine): eased. The drum and the shark warn longer, the drum comes a little slower,
// your breath is back sooner, the dash too, near misses pass, the logs before and right after the shark gone, one more mark (3390, before the drum).
export const DOOR = { at: 3480, warn: 1.75, gate: 4620, r: 104 };
export const SHARK = { at: 5480, warn: 1.15, from: 900, v: 620, y: 176 };
// The falls' edge: over it is the way on (Adrian: "a waterfall at the very end, thats the end and where you will go").
export const LIP = 7200;
// Where the old brick gives way to the caves it was dug through (his: "some part would be caves").
export const CAVES = [[2560, 3440], [5010, 6480], [6960, 9000]];
export const inCave = (x) => CAVES.some(([a, b]) => x > a && x < b);
export const MARKS = [0, 2030, 3390, 4700, 6370];

// Fixed things. arch: a cross wall down from the vault to `y`. sill: one up from the bed to `y`. pipe: across the canal at `y`.
// grate: bars from surface to bed with a hole from `a` to `b`. teeth: broken iron standing out of the bed. pour: an outfall in the vault
// whose water drives you down.
export const FIXED = [
  // Learning it: one thing at a time, over and under.
  { k: 'arch', x: 760, w: 46, y: 196 },
  { k: 'sill', x: 1220, w: 54, y: 178 },
  { k: 'pipe', x: 1560, r: 17, y: 138 },
  { k: 'arch', x: 1860, w: 46, y: 214 },
  // The squeeze.
  { k: 'teeth', x: 2180, w: 190 },
  { k: 'grate', x: 2440, w: 12, a: 84, b: 156 },
  { k: 'arch', x: 2760, w: 60, y: 222 },
  { k: 'sill', x: 3010, w: 46, y: 152 },
  { k: 'grate', x: 3330, w: 12, a: 214, b: 290 },
  // After the gate: its iron on the bed, an outfall over it.
  { k: 'teeth', x: 4800, w: 240 },
  { k: 'pour', x: 4900, w: 90 },
  { k: 'pipe', x: 5180, r: 18, y: 226 },
  { k: 'arch', x: 5400, w: 50, y: 170 },
  // The run to the light.
  { k: 'sill', x: 6530, w: 46, y: 200 },
  { k: 'teeth', x: 6600, w: 330 },
  { k: 'pour', x: 6670, w: 80 },
  { k: 'grate', x: 6800, w: 12, a: 186, b: 262 },
];
// Loose things on the current, slower than you: `x` is where you'd meet one, `r` how fast it goes beside you (0 still, 1 your own speed).
export const LOOSE = [
  { k: 'barrel', x: 980, y: 108, r: 0.45 },
  { k: 'crate', x: 1400, y: 252, r: 0.4 },
  { k: 'tub', x: 1720, y: 250, r: 0.5 },
  { k: 'plank', x: 2070, y: 128, r: 0.45 },
  { k: 'chair', x: 2290, y: 206, r: 0.5 },
  { k: 'log', x: 2600, y: 232, r: 0.3 },
  { k: 'clock', x: 2880, y: 116, r: 0.45 },
  { k: 'barrel', x: 3150, y: 232, r: 0.4 },
  { k: 'plank', x: 3480, y: 120, r: 0.5 },
  { k: 'tub', x: 3560, y: 196, r: 0.45 },
  { k: 'clock', x: 4720, y: 216, r: 0.55 },
  { k: 'crate', x: 5020, y: 112, r: 0.45 },
  { k: 'chair', x: 5500, y: 246, r: 0.45 },
  { k: 'log', x: 6630, y: 146, r: 0.3 },
  { k: 'log', x: 6985, y: 280, r: 0.3 },
  { k: 'log', x: 7095, y: 88, r: 0.3 },
];
// Half width, half height.
export const SIZE = { barrel: [17, 13], crate: [15, 15], plank: [32, 5], log: [50, 17], tub: [27, 14], chair: [16, 17], clock: [33, 11] };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// The current: quicker as the walls close in, quickest at the falls.
export const current = (x) => 285 + 45 * clamp((x - 1900) / 1200, 0, 1) + 30 * clamp((x - 6100) / 900, 0, 1);
export const looseX = (o, px) => o.x - (o.x - px) * o.r;
export const looseY = (o, t) => o.y + Math.sin(t * 1.6 + o.x) * 7;

const UP = 235;
const ACC = 1250;
const GAP = 490;
// The drum's middle: rolling on the bed, then lifted by the wave behind it.
export const drumY = (d) => BED - DOOR.r - 38 * clamp(d.t / DOOR.warn, 0, 1) ** 2;
// Does it touch you at x, y? A few units inside its rim, so a near miss is one.
export const drumHits = (d, x, y) => {
  const cy = drumY(d);
  const ex = Math.max(0, Math.abs(d.x - x) - HW);
  const ey = Math.max(0, Math.abs(cy - y) - HH);
  return ex * ex + ey * ey < (DOOR.r - 5) ** 2;
};
export const DASH_CD = 2.4;
const DASH_T = 0.3;

// A run from mark `m`. ph: swim, fall (over the edge: you made it), lost. t: s in all, pt: s in the phase.
export function newRun(m = 0) {
  const x = MARKS[m];
  return {
    ph: 'swim', t: 0, pt: 0, m, x, y: 150, vx: current(x), vy: 0, f: 1,
    hit: 0, inv: 1, wind: 0, spin: 0, dash: 0, dcd: 0, pin: 0, held: 0, why: '',
    // gone: the loose things already knocked aside.
    gone: [],
    door: { x: x - GAP, on: x < DOOR.gate, t: -1, over: false, past: false },
    open: x > DOOR.gate,
    shark: { t: x > SHARK.at ? 99 : -1, x: 0, ate: x > SHARK.at },
  };
}

const lose = (s, why) => Object.assign(s, { ph: 'lost', pt: 0, why });
// The solid boxes of a fixed thing: [x0, x1, y0, y1].
export function boxes(o) {
  if (o.k === 'arch') return [[o.x, o.x + o.w, -999, o.y]];
  if (o.k === 'sill') return [[o.x, o.x + o.w, o.y, 999]];
  if (o.k === 'pipe') return [[o.x - o.r, o.x + o.r, o.y - o.r, o.y + o.r]];
  if (o.k === 'grate') return [[o.x, o.x + o.w, -999, o.a], [o.x, o.x + o.w, o.b, 999]];
  return [];
}

// One step of dt seconds. Returns what happened, for the sounds and effects: hit, pin, dash, door, over, gate, shark, bite, edge.
export function step(s, keys, dt) {
  const did = [];
  s.t += dt;
  s.pt += dt;
  const press = keys & ~s.held;
  s.held = keys;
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

  // Up and down.
  const dir = s.hit ? 0 : (keys & KEY.DOWN ? 1 : 0) - (keys & KEY.JUMP ? 1 : 0);
  const want = dir * UP;
  s.vy += clamp(want - s.vy, -ACC * dt, ACC * dt) * (s.hit ? 0.35 : 1);
  for (const o of FIXED) if (o.k === 'pour' && Math.abs(s.x - o.x) < o.w / 2 && s.y < BED - 60) s.vy += 1500 * dt;
  // Along: the current, held back or pushed, slow along the bed.
  const cur = current(s.x);
  const side = s.hit ? 0 : (keys & KEY.RIGHT ? 55 : 0) - (keys & KEY.LEFT ? 80 : 0);
  const deep = s.y > BED - 46 ? 0.74 : 1;
  const go = s.dash ? cur + 330 : s.hit ? cur * 0.45 : cur * deep + side;
  s.vx += (go - s.vx) * Math.min(1, dt * (s.dash ? 22 : 7));
  let nx = s.x + s.vx * dt;
  let ny = clamp(s.y + s.vy * dt, HIGH, LOW);
  if (ny === HIGH || ny === LOW) s.vy = 0;
  // Under the door you can't come up.
  const d = s.door;
  const overNow = d.on && d.t >= DOOR.warn && Math.abs(nx - d.x) < DOOR.r * 0.8;
  if (overNow && s.y > FLAT) ny = Math.max(ny, FLAT + 1);

  // Fixed things: the current pins you on one and drags you to its opening.
  let pinned = false;
  const solid = s.open ? FIXED : [...FIXED, { k: 'grate', x: DOOR.gate, w: 14, a: 0, b: 0 }];
  for (const o of solid) {
    for (const [x0, x1, y0, y1] of boxes(o)) {
      if (nx + HW <= x0 || nx - HW >= x1 || ny + HH <= y0 || ny - HH >= y1) continue;
      if (s.x + HW <= x0 + 6 && Math.min(ny + HH - y0, y1 - ny + HH) > 8) {
        // Head on.
        pinned = true;
        nx = x0 - HW;
        if (!s.pin) did.push('pin');
        const way = y0 < -900 ? 1 : y1 > 900 ? -1 : ny > (y0 + y1) / 2 ? 1 : -1;
        // The current always wins, whatever you hold: no one is stuck on a wall.
        if (o.x !== DOOR.gate) {
          ny = clamp((s.vy * way < 0 ? s.y : ny) + way * 130 * dt, HIGH, LOW);
          if (s.vy * way < 0) s.vy = 0;
        }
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
    if (s.gone.includes(i)) return;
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

  // The door: it hangs back while you keep moving, then comes for you.
  if (d.on) {
    if (d.t < 0 && s.x > DOOR.at) {
      d.t = 0;
      did.push('door');
    }
    if (d.t >= 0) d.t += dt;
    const gap = s.x - d.x;
    const v = d.past ? cur + 330 : d.t > DOOR.warn ? cur + 290 : cur + clamp((gap - GAP) * 0.55, -14, 60);
    // It comes into view over the warning, however far back it was.
    d.x += v * dt;
    if (d.t >= 0 && d.t < DOOR.warn) d.x = Math.max(d.x, s.x - 410);
    if (drumHits(d, s.x, s.y)) return lose(s, 'door'), did;
    if (!d.over && d.x > s.x) {
      d.over = true;
      did.push('over');
    }
    if (d.x - s.x > DOOR.r + HW) d.past = true;
    if (d.x > DOOR.gate - DOOR.r) {
      d.on = false;
      s.open = true;
      did.push('gate');
    }
  }

  // The shark, out of the dark ahead: it takes whatever isn't flat on the bed.
  const k = s.shark;
  if (k.t < 0 && s.x > SHARK.at) {
    k.t = 0;
    did.push('shark');
  }
  if (k.t >= 0 && k.t < 90) {
    k.t += dt;
    k.x = s.x + SHARK.from - Math.max(0, k.t - SHARK.warn) * SHARK.v;
    if (!k.ate && Math.abs(k.x - s.x) < 62 && s.y <= FLAT) return lose(s, 'shark'), did;
    if (!k.ate && k.x < s.x + 40) {
      k.ate = true;
      did.push('bite');
    }
    if (k.x < s.x - 900) k.t = 99;
  }

  // The marks, the edge.
  while (s.m + 1 < MARKS.length && s.x > MARKS[s.m + 1]) s.m++;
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
