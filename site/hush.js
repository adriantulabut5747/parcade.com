// Area 9's opening film, "The Hush" (Nov 26, Adrian: his line and tower are gone; Bourbon lets you out of the pit with a stair made of
// the pit's own earth, and a statue at its top, The Watcher, his pick of three, so you feel some creature did it; really really creepy;
// it plays straight after you absorb Emman, and every time Area 9 starts). The Watcher removed Nov 26 (Adrian: "it looks so bad"), and its
// two beats with it. About 22 s over the running road (nothing in the pit can
// reach you; your keys are held while it plays). One unbroken camera: every shot change a slow move, nothing handheld.
//  1 The hush     the camera drifts in on you where Emman fell. A drone under everything; a heartbeat; the pebbles on the bank start
//                 to hop. You turn your head to the right.
//  2 The floor    a slow move down and across to the trench floor under the right lip: earth trickling down the bluff, a crack.
//  3 The stair    the first column grinds up out of the floor in jerks, earth falling off it, the camera craning up with it; it
//                 locks with a slam. A beat of silence. The second comes faster, beside the bluff, and a cloud of dust rolls off the lip.
//  4 The lip      up the new stair to the lip, the dust rolling off it.
//  5 You          a long move back to you, looking up at it. "That wasn't there." Then a slow pull out into the road's own framing as
//                 the bars go, and you play: up the stair.
// The stair is the road's (watcher.js `STAIR`, drawn with the pit's picture); this film moves it. K or Skip asks
// first and lands you standing, everything up, under a black. Every pose, timing, shot, sound and the line mine, unseen by Adrian.
import { play } from './audio.js';
import { stand } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST } from './lastcall.js';
import { litHero } from './larchfall.js';
import { pitSun, PIT_SHADE, TRENCH, FLOOR_FRONT } from './killpit.js';
import { PIT_STAIR, PIT_LIP } from './mossmap.js';
import { STAIR } from './watcher.js';
import { addShake } from './fx.js';
import { JUNGLE as J } from './rootwater.js';
import { PHONE, TAU, readMs, subtitle } from './film.js';

// Dev: `?campaign=1&pit=1&at=ms&hold=1` starts the film that far in, and holds it there.
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.has('pit') && p.has('at') ? { at: Number(p.get('at')) || 0, hold: p.has('hold') } : null;
  } catch {
    return null;
  }
})();
const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const LINE = 'That wasn’t there.';
// Ms from the start.
const T = {
  BARS: 1100,
  DRONE: 300,
  NEAR: [0, 3200],
  HEART: 1500,
  HOP: 2000,
  LOOK: [2700, 3300],
  FLOOR: [3300, 6300],
  TRICKLE: 3700,
  CRACK: 5300,
  R1: [6300, 9000],
  UP1: [6100, 9400],
  SLAM1: 9000,
  R2: [9900, 11100],
  UP2: [9500, 11400],
  SLAM2: 11100,
  LIP: [11400, 14800],
  BACK: [14800, 17300],
  Y: 17300,
};
T.YE = T.Y + readMs(LINE);
T.OUT = [T.YE + 800, T.YE + 3600];
T.DONE = T.OUT[1];
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };
const [C1, C2] = PIT_STAIR;
// Where the trench floor crosses the columns' front (killpit.js bakeStair's cut line): where their earth lands.
const FOOT = FLOOR_FRONT;

// A move between two framings [x, y, zoom]: x and y on a soft curve, the zoom in log steps, an arc up in the middle (a crane).
function move(a, b, u, arc = 0) {
  const s = soft(u);
  return [mix(a[0], b[0], s), mix(a[1], b[1], s) - arc * Math.sin(Math.PI * s), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), s))];
}
// A column's rise in jerks: n pushes, each fast then held, with a little left at the end for the lock.
function jerky(u, n) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const k = Math.min(n - 1, Math.floor(u * n));
  const v = u * n - k;
  return (k + ease(clamp01(v / 0.65))) / n;
}

// you: your player id; name: yours, for your subtitle.
export function createHush(you, name) {
  let start = null;
  let skipAt = null;
  let at = null;
  let face = 1;
  let from = null;
  let last = null;
  const bits = [];
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) fn();
    }
  };
  STAIR.film = true;
  STAIR.rise = PIT_STAIR.map(() => 0);

  // Earth off a rising column's top corners, falling to the trench floor and coming to rest; dust at its foot.
  const clods = (x0, x1, y, n) => {
    for (let i = 0; i < n; i++) {
      const left = Math.random() < 0.5;
      bits.push({ k: 'clod', x: left ? x0 + Math.random() * 6 : x1 - Math.random() * 6, y: y + Math.random() * 6, vx: (left ? -1 : 1) * (0.2 + Math.random() * 0.9), vy: -Math.random() * 0.8, life: 120, max: 120, s: 1.2 + Math.random() * 2.2, c: Math.random() < 0.3 ? J.rgb(J.MOSS[0]) : J.rgb([86 + Math.random() * 40, 62 + Math.random() * 24, 42]) });
    }
  };
  const dust = (x, y, n, r, life, up = 0.25) => {
    for (let i = 0; i < n; i++) bits.push({ k: 'dust', x: x + (Math.random() - 0.5) * r, y: y - Math.random() * 6, vx: (Math.random() - 0.5) * 0.5, vy: -Math.random() * up, life, max: life, s: 10 + Math.random() * 14 });
  };

  // The stair at t.
  function world(t) {
    if (t >= T.CRACK) STAIR.rise[0] = Math.max(0.012, jerky(span(t, ...T.R1), 3));
    STAIR.rise[1] = t >= T.R2[0] - 200 ? Math.max(0.012, jerky(span(t, ...T.R2), 2)) : 0;
    const g1 = t > T.R1[0] && t < T.R1[1] ? 1 : 0;
    const g2 = t > T.R2[0] && t < T.R2[1] ? 1 : 0;
    STAIR.jx[0] = g1 * Math.sin(t / 23) * 1.1;
    STAIR.jx[1] = g2 * Math.sin(t / 19) * 1.4;
  }
  // Where everything ends up (a skip lands here).
  function settle() {
    STAIR.rise = PIT_STAIR.map(() => 1);
    STAIR.jx = PIT_STAIR.map(() => 0);
  }

  // You at t: standing where Emman fell; your head round to the right at the rumble, then up at it.
  function youAt(t, clock) {
    const f = t < T.LOOK[0] ? face : 1;
    const turn = ease(span(t, ...T.LOOK));
    const P = { ...stand(Math.sin(clock / 900) * 0.5), face: 'cold' };
    // Weight back a little each time the floor slams.
    const flinch = Math.exp(-Math.max(0, t - T.SLAM1) / 260) * (t > T.SLAM1 ? 1 : 0) + Math.exp(-Math.max(0, t - T.SLAM2) / 260) * (t > T.SLAM2 ? 1 : 0);
    P.lean = -0.06 * flinch;
    const up = ease(span(t, T.UP1[0], T.UP2[1])) * 0.12 + ease(span(t, T.BACK[0], T.BACK[1])) * 0.1;
    P.tilt = (0.05 * turn - up) * (t < T.LOOK[0] ? 0 : 1);
    const crouch = ease(span(t, T.R1[0], T.R1[0] + 400)) * (1 - ease(span(t, T.SLAM2 + 400, T.SLAM2 + 1300))) * 0.25;
    return { x: at[0], y: at[1], f, P: mixPose(P, ST('crouch', 0), crouch), reach: [[3, -19], [6, -17]] };
  }

  // The camera at t, one continuous path. view: the road's own (for the last move into its framing).
  function shot(t, view) {
    const [x, y] = at;
    const near = [x + 20, y - 40, PHONE ? 2.2 : 1.95];
    const floor = [C1[0] + 10, TRENCH - 100, 1.75];
    const col = [C1[0] + 30, C1[2] + 20, 1.5];
    const col2 = [C2[0] + 10, C2[2] + 8, 1.42];
    const lip = [PIT_LIP.x - 30, PIT_LIP.y - 34, 1.55];
    const you2 = [x + 14, y - 37, PHONE ? 2.3 : 2.1];
    const z1 = PHONE ? 1.25 : 1;
    const cx = view.l + view.w / 2;
    const road = PHONE ? [(x + cx) / 2, y - (view.h / z1) * 0.16, z1] : [cx, view.t + view.h / 2, 1];
    if (t < T.NEAR[1]) return move(from, near, span(t, ...T.NEAR));
    if (t < T.UP1[0]) return move(near, floor, span(t, ...T.FLOOR));
    if (t < T.UP2[0]) return move(floor, col, span(t, ...T.UP1));
    if (t < T.LIP[0]) return move(col, col2, span(t, ...T.UP2));
    if (t < T.BACK[0]) return move(col2, lip, span(t, ...T.LIP), 20);
    if (t < T.OUT[0]) return move(lip, you2, span(t, ...T.BACK), 40);
    return move(you2, road, span(t, ...T.OUT), 30);
  }

  return {
    escape: true,
    // drawStory keeps quiet while this plays.
    lift: true,
    tick(now) {
      if (!at) return;
      if (start === null) start = now - (DEV?.at ?? 0);
      if (DEV?.hold) start = now - DEV.at;
      const t = now - start;
      const dt = Math.min(50, last === null ? 16 : now - last);
      last = now;
      if (skipAt === null) world(t);
      once('drone', T.DRONE, t, () => play('drone'));
      once('heart', T.HEART, t, () => play('heartbeat'));
      once('heart2', T.HEART + 1500, t, () => play('heartbeat'));
      once('rumble', T.HOP, t, () => (play('rumble'), addShake(0.3)));
      once('trickle', T.TRICKLE, t, () => play('crumble'));
      once('crack', T.CRACK, t, () => (play('crack'), dust((C1[0] + C1[1]) / 2, FOOT, 5, 60, 90)));
      once('heave', T.R1[0], t, () => (play('heave'), play('grind')));
      for (let k = 0; k < 3; k++) once(`push1${k}`, T.R1[0] + (k * (T.R1[1] - T.R1[0])) / 3, t, () => (play('stonerise'), addShake(0.5), clods(C1[0], C1[1], mix(TRENCH, C1[2], (k + 0.6) / 3), 9), dust((C1[0] + C1[1]) / 2, FOOT, 4, 70, 110)));
      once('slam1', T.SLAM1, t, () => (play('slam'), addShake(1.1), clods(C1[0], C1[1], C1[2], 6), dust((C1[0] + C1[1]) / 2, FOOT, 7, 90, 140, 0.4)));
      once('heave2', T.R2[0], t, () => (play('grind'), play('heave')));
      for (let k = 0; k < 2; k++) once(`push2${k}`, T.R2[0] + (k * (T.R2[1] - T.R2[0])) / 2, t, () => (play('stonerise'), addShake(0.6), clods(C2[0], C2[1], mix(TRENCH, C2[2], (k + 0.6) / 2), 8)));
      once('slam2', T.SLAM2, t, () => {
        play('slam');
        addShake(1.3);
        clods(C2[0], C2[1], C2[2], 6);
        dust((C2[0] + C2[1]) / 2, FOOT, 6, 80, 140, 0.4);
        // The cloud off the lip where it came up: thick, slow to clear.
        dust(PIT_LIP.x - 10, PIT_LIP.y - 10, 16, 110, 230, 0.12);
      });
      once('wind', T.LIP[0] + 400, t, () => play('wind'));
      once('heart3', T.LIP[0] + 1800, t, () => play('heartbeat'));
      once('y', T.Y - 200, t, () => play('cloth'));
      // Earth trickling down the bluff under the lip, from the rumble until the second column has come up.
      if (t > T.TRICKLE && t < T.SLAM2 + 600 && skipAt === null && Math.random() < 0.35) bits.push({ k: 'clod', x: 1028 + Math.random() * 28, y: 125 + Math.random() * 20, vx: -0.15 - Math.random() * 0.3, vy: 0, life: 160, max: 160, s: 0.8 + Math.random() * 1.4, c: J.rgb([110, 82, 56]) });
      // The pebbles on the bank hopping, around your feet.
      if (t > T.HOP && t < T.SLAM2 + 400 && skipAt === null && Math.random() < 0.25) bits.push({ k: 'peb', x: at[0] + (Math.random() - 0.5) * 120, y: at[1], vx: (Math.random() - 0.5) * 0.4, vy: -0.6 - Math.random() * 0.9, life: 50, max: 50, s: 0.9 + Math.random() * 0.8, c: J.rgb([132, 118, 98]), floor: at[1] });
      // On the film's clock: a fast-forward moves them on as fast.
      const k = dt / 16.7;
      for (const b of bits) {
        b.life -= k;
        if (b.k === 'dust') {
          b.x += b.vx * k;
          b.y += b.vy * k;
          b.vy *= 0.99;
          b.s += 0.12 * k;
          continue;
        }
        b.vy += 0.12 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        const fl = b.floor ?? FOOT;
        if (b.y > fl) {
          b.y = fl;
          b.vy *= -0.3;
          b.vx *= 0.6;
        }
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
    },
    done: (now) => start !== null && now - start >= T.DONE,
    // Lands you standing, the stair up, under a black that fades off the road's framing.
    skip(now) {
      if (skipAt !== null || start === null) return;
      skipAt = now;
      start = Math.min(start, now - (T.DONE - 500));
      bits.length = 0;
      settle();
    },
    back() {},
    leave() {},
    // You're drawn by the film all through, where you stand when it starts.
    hero(g, o, id, now) {
      if (id !== you) return false;
      if (!at) {
        at = [o.x, o.y];
        face = o.f || 1;
      }
      if (start === null) return false;
      const y = youAt(now - start, now);
      litHero(g, y, (h) => hero(h, y.x, y.y, { f: y.f, P: y.P, reach: y.reach, st: KIT }, now), pitSun(y.x, y.y - 26), PIT_SHADE);
      return true;
    },
    // lens: what the road's camera showed last frame, so the film starts exactly there.
    camera(now, view, lens) {
      if (!at) return null;
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      const [x, y, z] = start === null ? from : shot(now - start, view);
      return { x, y, z, wide: 1200, west: 300, high: 600, low: 300, up: true };
    },
    bars(now) {
      if (start === null) return 0;
      const t = now - start;
      return soft(span(t, 0, T.BARS)) * (1 - soft(span(t, ...T.OUT)));
    },
    front(g) {
      for (const b of bits) {
        const a = clamp01(b.life / b.max);
        if (b.k === 'dust') {
          J.puff(g, '128,108,84', b.x, b.y, b.s, 0.34 * a * clamp01((b.max - b.life) / 20), b.s * 0.7);
          continue;
        }
        g.globalAlpha = Math.min(1, a * 3);
        g.fillStyle = b.c;
        g.beginPath();
        g.arc(b.x, b.y, b.s, 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      }
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      if (skipAt === null) {
        subtitle(g, v, name, LINE, t - T.Y, T.YE - T.Y, false);
        return;
      }
      const a = 1 - span(now - skipAt, 0, 500);
      if (a <= 0) return;
      g.globalAlpha = a;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone(now) {
      const over = start !== null && now - start >= T.DONE;
      if (over) {
        settle();
        STAIR.film = false;
      }
      return over;
    },
  };
}
