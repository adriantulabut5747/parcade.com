// Area 14's ride (Dec 18; Adrian: something unexpected takes you to the river, "like the cage"; his pick, "Harry's Other Pet"): the hill past
// the last ledge is a giant old snapping turtle Harry chained up, the last ring is on its collar, and once you've hooked it, it bolts for
// the river with you on its back. Its rules only, no drawing, so the test can play it (browser-tests/beast-run.mjs); beast.js draws it.
// His: the pick, the shape of it (run against the tilt, jump and drop flat under what comes at you, hook the collar when you're thrown).
// Mine: every number, the layout, what each thing is, and that it's scared, not angry (he didn't say; I pitched it).
//
// You move by the game's own rules (sim.js movePlayer) on a floor as long as its shell; the shell moves on under you. Steps are 30 a second.
import { DID, KEY, PISTOL, SNIPER, movePlayer, usePlatforms } from './sim.js';

// Where it lies (its shell's middle), the water, its shell's top lying down and on its feet.
export const HILL = { x: 6400, water: 490, lie: 322, stand: 246 };
// How far off the shell's middle you can stand, and the ring on its collar, from the shell's top middle.
export const EDGE = 196;
export const RING = [232, 34];
// How far under its top middle the shell is, u along it.
export const drop = (u) => 44 * Math.min(1.5, Math.abs(u) / 200) ** 2.4;
// How tall you are stood up, and flat.
export const TALL = 46;
export const LOW = 27;
const BODY = 8;

// What comes at you, by how far it has run. low: a trunk across the cave at shin height (jump it). high: one at head height (drop flat).
// spike: a stone tooth off the roof, head height too. roll: a boulder its head knocks loose, down the shell at you.
// lean: the shell tips (`a`, + nose down) for `w` of road. rear: it rears over a ledge and nobody stays on: hook the collar.
export const THINGS = [
  { k: 'lean', d: 40, w: 520, a: -0.11 },
  { k: 'high', d: 960 },
  { k: 'low', d: 1420 },
  { k: 'lean', d: 1640, w: 420, a: 0.12 },
  { k: 'low', d: 1890 },
  { k: 'high', d: 2260 },
  { k: 'low', d: 2560 },
  { k: 'roll', d: 3060 },
  { k: 'roll', d: 3330 },
  { k: 'lean', d: 3480, w: 420, a: -0.12 },
  { k: 'camp', d: 3960 },
  { k: 'low', d: 4340 },
  { k: 'lean', d: 4560, w: 420, a: 0.08 },
  { k: 'spike', d: 4660 },
  { k: 'spike', d: 4745 },
  { k: 'spike', d: 4830 },
  { k: 'rear', d: 5300 },
  { k: 'low', d: 5960 },
  { k: 'high', d: 6280 },
  { k: 'low', d: 6560 },
  { k: 'low', d: 6850 },
  { k: 'high', d: 7130 },
  { k: 'lean', d: 7300, w: 520, a: -0.14 },
];
export const MARKS = [0, 2740, 5640];
export const END = 7900;
// How thick a trunk is, how far over the shell's top each kind's middle is; a spike's point.
export const TRUNK = 15;
export const OVER = { low: 17, high: LOW + 4 + TRUNK, spike: LOW + 4 };

// The boulder: how high, how fast it comes back along the shell.
export const ROCK = { r: 17, v: 5.2, from: 178 };
// Thrown off: the steps you have to hook the collar (beast.js slows them), the steps it takes to bring you in, where it sets you down.
export const CATCH = 15;
export const PULL = 11;
const SET = 70;
// Knocked back by a hit.
const HURT = 13;
const SAFE = 22;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// How fast it goes, a step: up from nothing, faster in the dark and flat out at the end.
export const pace = (d) => 10 * clamp((d + 40) / 420, 0.16, 1) + 1.6 * clamp((d - 5500) / 500, 0, 1) + 1.6 * clamp((d - 7200) / 400, 0, 1);

const floor = [{ x: -EDGE, y: 0, w: EDGE * 2 }];
// A run from mark m. ph: ride, off (thrown: hook it), pull (coming in on the line), lost, end.
// u, up: where you are along the shell and how far over it. a: how far it's tipped.
export function newRide(m = 0) {
  const d = MARKS[m];
  const p = { id: 0, hero: SNIPER, h2: null, gun: PISTOL, x: 0, y: 0, f: 1, vx: 0, vy: 0, g: true, j: 2, b: 0, dc: 0, ds: 0, i: 0, n: 0 };
  return { ph: 'ride', t: 0, pt: 0, m, d, v: m ? pace(d) : 0, p, a: 0, held: 0, duck: false, hurt: 0, safe: SAFE, rocks: [], seen: THINGS.filter((q) => q.d < d - 10).length, done: [], why: '', from: null };
}
// Your feet over the shell's top middle (down is +), for what's drawn and what hits you.
export const feet = (s) => (s.ph === 'ride' ? drop(s.p.x) + s.p.y : s.p.y);

const lose = (s, why, did) => (Object.assign(s, { ph: 'lost', pt: 0, why }), did.push('lost'));
const throwOff = (s, did) => {
  Object.assign(s, { ph: 'off', pt: 0, duck: false, hurt: 0 });
  Object.assign(s.p, { y: drop(s.p.x) + Math.min(0, s.p.y), vy: Math.min(s.p.vy, -6), vx: Math.sign(s.p.x) * 3.4, g: false, ds: 0 });
  did.push('off');
};

// One step. Returns what happened: jump, jump2, land, dash, duck, hit, roll, camp, rear, off, caught, in, lost, pass:<i>, end.
export function step(s, keys) {
  const did = [];
  const p = s.p;
  const press = keys & ~s.held;
  s.held = keys;
  s.t++;
  s.pt++;
  if (s.ph === 'lost' || s.ph === 'end') return did;
  const was = s.d;
  s.v += (pace(s.d) - s.v) * 0.12;
  s.d += s.v;
  if (s.safe) s.safe--;

  // What starts as it gets there.
  while (s.seen < THINGS.length && THINGS[s.seen].d <= s.d + 200) {
    const q = THINGS[s.seen];
    if (q.k === 'roll') {
      if (s.d < q.d) break;
      s.rocks.push({ u: ROCK.from, hop: 0, spin: 0, hit: false });
      did.push('roll');
    } else if (q.k === 'camp' || q.k === 'rear') {
      if (s.d < q.d) break;
      did.push(q.k);
    }
    s.seen++;
  }
  const lean = THINGS.find((q) => q.k === 'lean' && s.d > q.d && s.d < q.d + q.w);
  const rear = THINGS.find((q) => q.k === 'rear' && s.d > q.d && s.d < q.d + 300);
  s.a += ((rear ? -0.5 : lean ? lean.a : 0) - s.a) * (rear ? 0.16 : 0.13);

  for (const r of s.rocks) {
    r.u -= ROCK.v + s.a * 4;
    r.hop += 0.42;
    r.spin -= 0.3;
  }
  s.rocks = s.rocks.filter((r) => r.u > -330);

  if (s.ph === 'off') {
    p.vy += 1.6;
    p.x += p.vx;
    p.y += p.vy * 0.8;
    if (press & KEY.SKILL2) {
      Object.assign(s, { ph: 'pull', pt: 0, from: [p.x, p.y] });
      did.push('caught');
    } else if (s.pt > CATCH) lose(s, 'off', did);
  } else if (s.ph === 'pull') {
    // In on the line, over the shell's front, and down on your feet.
    const k = Math.min(1, s.pt / PULL);
    const e = k * k * (3 - 2 * k);
    p.x = s.from[0] + (SET - s.from[0]) * e;
    p.y = s.from[1] + (drop(SET) - s.from[1]) * e - 74 * Math.sin(Math.PI * k);
    p.f = 1;
    if (k === 1) {
      Object.assign(s, { ph: 'ride', pt: 0, safe: SAFE });
      Object.assign(p, { y: 0, vx: 0, vy: 0, g: true, j: 2, b: keys });
      did.push('in');
    }
  } else {
    // Flat: on your feet, S held. The keys left are the game's.
    const was2 = s.duck;
    s.duck = !!(keys & KEY.DOWN) && p.g && !s.hurt && !p.ds;
    if (s.duck && !was2) did.push('duck');
    if (s.hurt) s.hurt--;
    const mine = s.hurt ? 0 : keys & (KEY.JUMP | KEY.DASH | (s.duck ? 0 : KEY.LEFT | KEY.RIGHT));
    usePlatforms(floor);
    const got = movePlayer(p, mine);
    if (got & DID.JUMP) did.push('jump');
    if (got & DID.JUMP2) did.push('jump2');
    if (got & DID.LAND) did.push('land');
    if (got & DID.DASH) did.push('dash');
    // Tipped, the moss slides you; in the air only its own speed is left behind.
    if (p.g) p.x += s.a * 33 * (s.duck ? 0.5 : 1);
    if (rear && s.d > rear.d + 60) p.x -= 17;
    if (Math.abs(p.x) > EDGE + 4 || p.y > 2) throwOff(s, did);
  }

  // What you meet. Trunks and teeth by the ground covered this step, so none is ever stepped over.
  const there = s.ph === 'ride' && !s.safe && !p.i && !p.ds;
  const at = s.d + p.x;
  const foot = -feet(s);
  const head = foot + (s.duck ? LOW : TALL);
  const reach = s.v + BODY;
  THINGS.forEach((q, i) => {
    if (s.done.includes(i) || !(q.k in OVER)) return;
    if (s.d > q.d + 300) return void s.done.push(i);
    if (there && at + BODY > q.d - TRUNK && at - reach < q.d + (q.k === 'spike' ? 4 : TRUNK)) {
      const mid = OVER[q.k];
      const meets = q.k === 'spike' ? head > mid : head > mid - TRUNK + 2 && foot < mid + TRUNK - 2;
      if (meets) {
        s.done.push(i);
        knock(s, did);
      }
    }
    if (was < q.d + 20 && s.d >= q.d + 20) did.push(`pass:${i}`);
  });
  for (const r of s.rocks) {
    if (r.hit || !there || Math.abs(r.u - p.x) > ROCK.r + BODY - 4 || foot > ROCK.r * 1.7) continue;
    r.hit = true;
    knock(s, did);
  }
  while (s.m + 1 < MARKS.length && s.d > MARKS[s.m + 1] && s.ph === 'ride') s.m++;
  if (s.d >= END && s.ph !== 'off' && s.ph !== 'lost') {
    Object.assign(s, { ph: 'end', pt: 0 });
    did.push('end');
  }
  return did;
}
// Hit: down the shell you go. Too near its tail and you're off it.
function knock(s, did) {
  Object.assign(s, { hurt: HURT, safe: SAFE, duck: false });
  Object.assign(s.p, { vx: -11, vy: -5, g: false, sl: HURT });
  did.push('hit');
}
