// Area 9's radio call on the lookout (Adrian, Nov 26: a cutscene when you step onto the deck; Harrow calls, you go down on a knee as in
// the raid's call after the Boss, the camera widens and swings across to the gate of Bourbon's ground while he talks, then back to you;
// short; super cinematic). Second pass the same day (Adrian: no cuts, no stutters, no frame drops, one connected move like a real film;
// a slow drift in on you first). About 17 s over the running road (nothing on the deck can reach you; your keys are held while it plays).
//  0 The ring   (Dec 11) in play from the lift up: the radio in your pack trills and its light blinks red on the pack; no subtitles.
//  1 The call   the camera drifts slowly in from exactly where play left it; your run eases to a stop as the near hand pulls the radio
//               from the pack, down on one knee as it comes to your ear; the squelch.
//  2 The hill   on Harrow's first line one unbroken crane move: up and back off you as it widens, across the falls, down onto the hill
//               and its iron gate. The zoom eases in log steps, so it never lurches.
//  3 The gate   a slow push in to the gate between his lines, then still for the second.
//  4 You        a long arc back over the falls to you, close and still for your answer; up off the knee; the camera settles exactly
//               on the road's own framing as the bars go, so play picks up without a jump.
// The camera is a keyframed path in time (no spring chasing targets), so it is the same smooth move at any frame rate and under the
// line skip's fast-forward. While it plays the stretch's bakes keep the sharpness play had (mossart.js `lockSharp`), and that stretch
// was baked ahead as you walked up (mosslife.js `warmFilm`), so nothing is baked mid-move. K or Skip asks first and lands you standing.
// Lines: Harrow's two and yours (mine). Every pose, timing and shot mine, unseen by Adrian.
import { play, setSongLevel } from './audio.js';
import { stand, runPose, walkPose } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST } from './lastcall.js';
import { GATES } from './mossmap.js';
import { lockSharp, warmFilm } from './mosslife.js';
import { sprite, stamp } from './heroes.js';
import { PHONE, TAU, lerpP, light, readMs, subtitle } from './film.js';

const ease = (u) => u * u * (3 - 2 * u);
// Smoother at both ends than ease: no jerk where a move starts or lands.
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const HARROW = 'General Harrow';
const LINES = ['Bourbon is under that hill.', 'We sent a team in last spring, and none of them came out.', 'You didn’t send me.'];
// Dec 11 (Adrian: the ringing's subtitles blocked the middle of the screen; a sound instead, red blinks on the pack): no "Harrow is
// calling." and no hails any more; the radio in the pack's side pouch rings (audio.js `radioring`) and blinks red with each trill.
// Unanswered from a teleport onto the deck, it rings RING in the film before you pick up.
const RING = 1600;
const BURST = 1400;
const TRILL = 520;
// Its red light on the pack's side pouch (sniper.js `backpack`: hip [0, -15.9], pouch about 12 behind and 9 above): x, y your feet.
function packBlink(g, x, y, f, t) {
  if (t % BURST >= TRILL || Math.floor(t / 65) % 2) return;
  const px = x - f * 12;
  const py = y - 25;
  light(g, '255,60,40', px, py, 6, 0.55);
  g.fillStyle = '#ff5a3a';
  g.fillRect(px - 0.8, py - 0.8, 1.6, 1.6);
}
// Ms from the film's start. ring: the least it still rings once the film has you (0 when it rang in play). D: how long you take to
// stop from the speed you came on at (Dec 11, Adrian: no standing still in the middle of the bridge then dropping; the run eases to a
// stop, the near hand goes back to the pack and pulls the radio, and you sink onto the knee as it comes up to your ear, one motion).
function times(ring, D) {
  const k0 = D ? D * 0.45 : 120;
  const T = { BARS: 900, REACH: [0, 380], PULL: 430, KNEEL: [k0, k0 + 700] };
  T.EAR = [T.PULL, T.KNEEL[1] + 100];
  T.RING = Math.max(ring, T.EAR[1] + 80);
  T.H1 = T.DRIFT = T.RING + 500;
  T.H1E = T.H1 + readMs(LINES[0]);
  // The crane to the hill runs most of his first line and lands well before he finishes.
  T.HILL = [T.DRIFT, T.H1 + 2300];
  T.H2 = T.H1E + 250;
  T.GATE = [T.H1E - 200, T.H2 + 700];
  T.H2E = T.H2 + readMs(LINES[1]);
  T.BACK = [T.H2E + 100, T.H2E + 2500];
  T.Y = T.BACK[1] + 150;
  T.YE = T.Y + readMs(LINES[2]);
  T.STAND = [T.YE + 100, T.YE + 800];
  T.STOW = T.STAND[0] + 450;
  T.OUT = [T.STAND[0] + 200, T.STAND[1] + 700];
  T.DONE = T.OUT[1];
  return T;
}
const GATE = GATES.find((q) => q.iron);
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };

// A move between two framings [x, y, z]: x and y on a soft curve, the zoom in log steps (wide first when `widen`), a crane arc in y.
function move(a, b, u, arc = 0, widen = 0) {
  const s = soft(u);
  const zu = widen ? clamp01(soft(clamp01(u * 1.6)) * 0.6 + s * 0.4) : s;
  return [mix(a[0], b[0], s), mix(a[1], b[1], s) - arc * Math.sin(Math.PI * s), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), zu))];
}
// The film's soft corners, baked once.
const vignette = () =>
  sprite('mcvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 50, 128, 72, 156);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,0,0,.16)');
    f.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// you: your player id; name: yours, for your subtitle.
// Dec 10 (Adrian: it rings before the bridge, and on the bridge you kneel and answer, not a stop in the middle of nowhere): `ring(now)`
// starts the ringing while you still play (client.js calls tick and over before the film has you); the film itself starts when you
// step onto the deck, carries on whatever hail is still on, then you kneel and answer. Never rung first, it rings in the film as before.
export function createMossCall(you, name) {
  let T = times(RING, 0);
  let rang = null;
  let rings = 0;
  let start = null;
  let skipAt = null;
  // at0: where the film took you; at: where you come to a stop (dist on from at0, over D ms, from speed v0).
  let at0 = null;
  let at = null;
  let v0 = 0;
  let dist = 0;
  let D = 0;
  // Your speed while it rings in play, px/s along x, smoothed (from over's p).
  let track = null;
  let from = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) fn();
    }
  };
  let hand = null;

  // You at t: the run easing to a stop, the near hand back to the pack's pouch for the radio, down on a knee as it comes up to your
  // ear, to your mouth for your line, then up and the radio back in the pouch.
  function youAt(t, clock, rig) {
    const br = Math.sin(clock / 800) * 0.5;
    const u = D ? clamp01(t / D) : 1;
    // Slowing evenly to a stop: the legs keep their stride by distance (no skating) as they settle.
    const s = dist * (2 * u - u * u);
    const base = D ? mixPose(v0 > 130 ? runPose(s) : walkPose(s), stand(br), ease(u)) : stand(br);
    const down = ease(span(t, ...T.KNEEL)) * (1 - ease(span(t, ...T.STAND)));
    const P = { ...mixPose(base, ST('kneel', 0), down), face: 'cold' };
    const talk = t >= T.Y && t < T.YE;
    P.tilt = (t > T.H1 && t < T.BACK[1] ? 0.14 : 0) * down;
    const head = rig ? rig.head : [3, -30];
    const belt = [5, -15];
    const pouch = [P.hx - 11, P.hy - 8];
    const ear = [head[0] + 11.5, head[1] + 14.5];
    const mouth = [head[0] + 12, head[1] + 13];
    const rest = lerpP(belt, pouch, ease(span(t, ...T.REACH)));
    const up = ease(span(t, ...T.EAR)) * (1 - ease(span(t, T.STAND[0], T.STOW)));
    const want = t < T.STOW ? lerpP(rest, talk ? mouth : ear, up) : lerpP(pouch, belt, ease(span(t, T.STOW, T.STOW + 350)));
    hand = hand ? lerpP(hand, want, 0.22) : want;
    const far = lerpP([-1, -15], [7, -12], down);
    // Ringing: lit with each trill until he answers.
    const rt = clock - rang;
    const ring = t < T.RING && rt % BURST < TRILL && Math.floor(rt / 65) % 2 === 0;
    const held = t >= T.PULL && t < T.STOW ? 'radio' : null;
    return { x: at0[0] + s, y: at0[1], f: 1, P, reach: [far, hand], held, led: talk || ring, radioA: talk ? -0.3 : -0.15, t };
  }

  // The camera at t, one continuous path.
  function shot(t, view) {
    const [x, y] = at;
    const z1 = PHONE ? 1.25 : 1;
    const cx = view.l + view.w / 2;
    const road = [PHONE ? (x + cx) / 2 : cx, y - (view.h / z1) * 0.16, z1];
    const near = [x + 24, y - 40, PHONE ? 1.75 : 1.5];
    const hill = [GATE.x - 430, GATE.y - 165, 0.84];
    const gate = [GATE.x + 20, GATE.y - 112, 1.2];
    const close = [x + 14, y - 37, PHONE ? 2.05 : 1.85];
    if (t < T.DRIFT) return move(from, near, span(t, 0, T.DRIFT));
    if (t < T.HILL[1]) return move(near, hill, span(t, ...T.HILL), 60, 1);
    if (t < T.GATE[1]) return move(hill, gate, span(t, ...T.GATE));
    if (t < T.BACK[1]) return move(gate, close, span(t, ...T.BACK), 60, 1);
    return move(close, road, span(t, T.OUT[0] - 200, T.DONE));
  }

  return {
    escape: true,
    // drawStory keeps quiet while this plays.
    lift: true,
    ring(now) {
      rang ??= now;
    },
    tick(now) {
      if (rang !== null) {
        // The ringing: a trill each BURST till you pick up.
        const rt = now - rang;
        const up = start !== null && now - start >= T.RING - 300;
        if (!up && skipAt === null && Math.floor(rt / BURST) >= rings) (rings = Math.floor(rt / BURST) + 1, play('radioring'));
      }
      if (!at) return;
      if (start === null) {
        start = now;
        // Rung already: answered as soon as the radio is at your ear.
        T = times(rang === null ? RING : 0, D);
        rang ??= now;
        lockSharp(true);
      }
      const t = now - start;
      // Anything of the stretch not baked yet, quickly while the camera is still close on you.
      if (t < T.DRIFT) warmFilm(null, null, undefined, now, true);
      once('sq', T.RING - 250, t, () => (play('squelch'), play('radiohiss'), setSongLevel(0.15, 0.7)));
      once('knee', T.KNEEL[0], t, () => play('cloth'));
      once('ear', T.EAR[0] + 200, t, () => play('cloth'));
      once('h1', T.H1 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('h2', T.H2 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('cut', T.H2E, t, () => play('squelch'));
      once('y', T.Y - 150, t, () => play('cloth'));
      once('up', T.STAND[0], t, () => (play('cloth'), setSongLevel(1, 0.7)));
    },
    done: (now) => start !== null && now - start >= T.DONE,
    // Lands you standing on the deck, under a black that fades off the road's framing.
    skip(now) {
      if (skipAt !== null || start === null) return;
      skipAt = now;
      start = Math.min(start, now - (T.DONE - 500));
      setSongLevel(1, 0.7);
    },
    back() {},
    leave: () => setSongLevel(1, 0.7),
    // You're drawn by the film all through, where you stood when the call came.
    hero(g, o, id, now) {
      if (id !== you) return false;
      if (!at0) {
        at0 = [o.x, o.y];
        // Coming on moving right (the way the deck is crossed): you take a stride or two to stop, at most 40 on.
        v0 = track && track.v > 20 ? Math.min(track.v, 260) : 0;
        dist = Math.min(40, v0 * 0.3);
        D = v0 ? ((2 * dist) / v0) * 1000 : 0;
        at = [at0[0] + dist, at0[1]];
      }
      if (start === null) return false;
      const t = now - start;
      const o2 = youAt(t, now, this.rig);
      g.fillStyle = 'rgba(4,8,6,.32)';
      g.beginPath();
      g.ellipse(o2.x, o2.y + 1, 15, 3, 0, 0, TAU);
      g.fill();
      const r = hero(g, o2.x, o2.y, { f: o2.f, P: o2.P, reach: o2.reach, held: o2.held, led: o2.led, radioA: o2.radioA, st: KIT }, now);
      if (r) this.rig = r;
      // Still in the pouch: its light blinks there.
      if (!o2.held && t < T.RING) packBlink(g, o2.x, o2.y, 1, now - rang);
      return true;
    },
    // lens: what the road's camera showed last frame, so the film starts exactly there.
    camera(now, view, lens) {
      if (!at) return null;
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      const [x, y, z] = start === null ? from : shot(now - start, view);
      return { x, y, z, wide: 3400, west: 400, high: 1600, low: 1600, up: true };
    },
    bars(now) {
      if (start === null) return 0;
      const t = now - start;
      return soft(span(t, 0, T.BARS)) * (1 - soft(span(t, ...T.OUT)));
    },
    // p (in play, while it rings): you, { x, y, f } at your feet, drawn this frame; the pack blinks on you and your speed is kept for
    // the stop.
    over(g, now, v, p) {
      if (start === null && p && rang !== null) {
        if (track && now > track.t) {
          const vx = ((p.x - track.x) / (now - track.t)) * 1000;
          track.v = mix(track.v, vx, 0.3);
        }
        track = { x: p.x, t: now, v: track?.v ?? 0 };
        packBlink(g, p.x, p.y, p.f, now - rang);
      }
      if (start === null) return;
      const t = now - start;
      // Soft corners while it plays, in and out with the bars.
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
      if (skipAt === null) {
        subtitle(g, v, HARROW, LINES[0], t - T.H1, T.H1E - T.H1, true);
        subtitle(g, v, HARROW, LINES[1], t - T.H2, T.H2E - T.H2, true);
        subtitle(g, v, name, LINES[2], t - T.Y, T.YE - T.Y, false);
        return;
      }
      const a = 1 - span(now - skipAt, 0, 500);
      if (a <= 0) return;
      g.globalAlpha = a;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: (now) => start !== null && now - start >= T.DONE,
  };
}
