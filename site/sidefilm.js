// Area 1's train, side by side: the arrival (Nov 28, later, Adrian: landing on the first big crate car "will trigger a cutscene thingy",
// his three on their train fighting the mafia; "go crazy on designing", "make it look professional, like a movie scene", "everything
// should be smooth"). Nov 28, latest (Adrian: the zoom out when they came "so bad ... keep it zoomed in"): the camera never goes wider than
// the road's. Mine, unseen: the shots, every timing, the sounds. About 6.8 s over the running road (sidetrain.js draws everything and keys
// its train's arrival on this film's clock, so a pause holds both); your keys are held while it plays.
//  0 The call     their whistle somewhere behind; ours answers. A slow push in on you, their smoke sliding along behind our cars.
//  1 The climb    a rising move up and ahead as the knee of their line sweeps in from ahead and their engine climbs it.
//  2 The three    easing back along the climb: Rods on his load, Kalpe on the van's roof, Euan further up, the mafia's fire between them.
//  3 You          back down to the road's own frame as the bars go.
// The path is one curve through its frames (a cubic through each, its speed carried through, still only at the ends): no stops between
// shots, and the same move at any frame rate and under the fast-forward. K or Skip asks first and lands you standing, their train up.
import { play } from './audio.js';
import { sprite, stamp } from './heroes.js';
import { MEET_MS } from './trainmap.js';
import { setMeetClock } from './sidetrain.js';
import { stand } from './sniper.js';
import { hero as drawYou } from './climb.js';
import { mixPose, ST } from './lastcall.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const span = (t, a, b) => clamp01((t - a) / (b - a));
const T = { BARS: 900, OUT: [MEET_MS - 1300, MEET_MS], DONE: MEET_MS, KNEEL: [0, 280], STAND: [MEET_MS - 800, MEET_MS - 150] };
const ease = (u) => u * u * (3 - 2 * u);
// As Harrow's call on the bank (offtrain.js): rifle slung, hands free.
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };

// A cubic through timed frames [t, [x, y, logz]]: tangents from the neighbours (Catmull-Rom on uneven times), still at both ends.
function through(keys, t) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (keys[i + 1][0] < t) i++;
  const [t0, p0] = keys[i];
  const [t1, p1] = keys[i + 1];
  const tan = (k) => (k <= 0 || k >= n - 1 ? p0.map(() => 0) : keys[k][1].map((v, j) => (keys[k + 1][1][j] - keys[k - 1][1][j]) / (keys[k + 1][0] - keys[k - 1][0])));
  const m0 = tan(i);
  const m1 = tan(i + 1);
  const h = t1 - t0;
  const u = (t - t0) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return p0.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0[j] + (-2 * u3 + 3 * u2) * p1[j] + (u3 - u2) * h * m1[j]);
}
const vignette = () =>
  sprite('sfvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 46, 128, 72, 160);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,2,8,.2)');
    f.addColorStop(1, 'rgba(0,2,8,.62)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// you: where you landed [x, y]; me: your player id.
export function createSideFilm(you, me) {
  let start = null;
  let skipAt = null;
  const at = you;
  let from = null;
  const fired = new Set();
  const once = (k, when, t, name) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) play(name);
    }
  };
  // Never wider than the road's frame (from: where the camera was when you landed, the road's own).
  function shot(t) {
    const [x] = at;
    const [fx, fy, fz] = from;
    const keys = [
      [0, from],
      [1500, [x + 110, fy + 12, fz + Math.log(1.12)]],
      [3500, [x + 400, fy - 30, fz + Math.log(1.08)]],
      [5100, [x + 240, fy - 24, fz + Math.log(1.05)]],
      [T.DONE, from],
    ];
    const [cx, cy, lz] = through(keys, t);
    return [cx, cy, Math.exp(Math.max(fz, lz))];
  }
  return {
    escape: true,
    lift: true,
    tick(now) {
      if (start === null) start = now;
      const t = now - start;
      setMeetClock(Math.min(t, T.DONE));
      once('rumble', 2600, t, 'rumble');
    },
    done: (now) => start !== null && now - start >= T.DONE,
    skip(now) {
      if (skipAt !== null || start === null) return;
      skipAt = now;
      start = Math.min(start, now - (T.DONE - 500));
    },
    back() {},
    leave() {
      setMeetClock(null);
    },
    // Dec 6 (Adrian): down on one knee from the landing, the kneel the calls use; up again as the film ends.
    hero(g, o, id, now) {
      if (id !== me || start === null) return false;
      const t = now - start;
      const down = ease(span(t, ...T.KNEEL)) * (1 - ease(span(t, ...T.STAND)));
      const P = { ...mixPose(stand(Math.sin(now / 800) * 0.5), ST('kneel', 0), down), face: 'cold' };
      drawYou(g, o.x, o.y, { f: o.f, P, st: KIT }, now);
      return true;
    },
    camera(now, view, lens) {
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, Math.log(lens.z)] : [view.l + view.w / 2, view.t + view.h / 2, 0];
      if (start === null) return { x: from[0], y: from[1], z: Math.exp(from[2]) };
      const [x, y, z] = shot(now - start);
      const vw = view.w / z;
      const vh = view.h / z;
      const ex = Math.max(0, (vw - view.w) / 2) + 2000;
      return { x, y, z, wide: ex, west: ex, high: vh + 400, low: 400, up: true };
    },
    bars(now) {
      if (start === null) return 0;
      const t = now - start;
      return soft(span(t, 0, T.BARS)) * (1 - soft(span(t, ...T.OUT)));
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      const vg = soft(span(t, 0, T.BARS)) * (1 - soft(span(t, ...T.OUT)));
      if (vg > 0.01) {
        g.globalAlpha = vg;
        g.save();
        g.translate(v.l, v.t);
        g.scale(v.w / 256, v.h / 144);
        stamp(g, vignette());
        g.restore();
        g.globalAlpha = 1;
      }
      if (skipAt === null) return;
      const a = 1 - span(now - skipAt, 0, 500);
      if (a <= 0) return;
      g.globalAlpha = a;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone(now) {
      const end = start !== null && now - start >= T.DONE;
      if (end) setMeetClock(null);
      return end;
    },
  };
}
