// Area 9's radio call on the lookout (Adrian, Nov 26: a cutscene when you step onto the deck; Harrow calls, you go down on a knee as in
// the raid's call after the Boss, the camera widens and swings across to the gate of Bourbon's ground while he talks, then back to you;
// short; super cinematic). Second pass the same day (Adrian: no cuts, no stutters, no frame drops, one connected move like a real film;
// a slow drift in on you first). About 17 s over the running road (nothing on the deck can reach you; your keys are held while it plays).
//  0 The ring   (Nov 26, third pass) the handset at your hip blinks red and chirps; "Harrow is calling."
//  1 The call   the camera drifts slowly in from exactly where play left it; the squelch; down on one knee, the handset up to your ear.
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
import { stand } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST } from './lastcall.js';
import { GATES } from './mossmap.js';
import { lockSharp, warmFilm } from './mosslife.js';
import { sprite, stamp } from './heroes.js';
import { PHONE, TAU, lerpP, readMs, subtitle } from './film.js';

const ease = (u) => u * u * (3 - 2 * u);
// Smoother at both ends than ease: no jerk where a move starts or lands.
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const HARROW = 'General Harrow';
const LINES = ['Bourbon is under that hill.', 'We sent a team in last spring, and none of them came out.', 'You didn’t send me.'];
// It rings first (Adrian, Nov 26, third pass, as the raid's first call): the handset at your hip, its red lights blinking in bursts with
// a chirp each, and "Harrow is calling." (his words, near enough) while the camera starts its drift in; then the call as before.
const CALLING = 'Harrow is calling.';
// Dec 9 (Adrian: sound and a radio subtitle before he answers, as if Harrow is calling): his voice through the static while it rings
// (lines mine), each under a crackle and a hiss; the song drops to the radio level (docs/mix.md, 0.15) once you pick up.
// Your name in them, never "Sniper" (Adrian, Dec 9); timed for the longest name (12 letters, index.html's name inputs).
const hail = (n) => [`${n}. Come in.`, `${n}, pick up.`];
const HAIL = hail('M'.repeat(12));
const HAIL_AT = [300 + readMs(CALLING) + 150];
HAIL_AT.push(HAIL_AT[0] + readMs(HAIL[0]) + 250);
const RING = HAIL_AT[1] + readMs(HAIL[1]) + 150;
const BURST = 800;
// Ms from the film's start; RING is how long it still rings once the film has you (Dec 10: it may have rung for a while in play).
function times(RING) {
  const T = { BARS: 900, RING, KNEEL: [RING + 450, RING + 1150], EAR: [RING + 850, RING + 1450], DRIFT: RING + 1700, H1: RING + 1700 };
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
  const said = hail(name);
  let T = times(RING);
  let rang = null;
  let chirps = 0;
  let start = null;
  let skipAt = null;
  let at = null;
  let from = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) fn();
    }
  };
  let hand = null;

  // You at t: standing, down on a knee, the handset from your belt to your ear, to your mouth for your line, then away and up.
  function youAt(t, clock, rig) {
    const br = Math.sin(clock / 800) * 0.5;
    const down = ease(span(t, ...T.KNEEL)) * (1 - ease(span(t, ...T.STAND)));
    const P = { ...mixPose(stand(br), ST('kneel', 0), down), face: 'cold' };
    const talk = t >= T.Y && t < T.YE;
    P.tilt = (t > T.H1 && t < T.BACK[1] ? 0.14 : 0) * down;
    const head = rig ? rig.head : [3, -30];
    const belt = [5, -15];
    const ear = [head[0] + 11.5, head[1] + 14.5];
    const mouth = [head[0] + 12, head[1] + 13];
    const up = ease(span(t, ...T.EAR)) * (1 - ease(span(t, T.STAND[0], T.STAND[0] + 450)));
    const want = lerpP(belt, talk ? mouth : ear, up);
    hand = hand ? lerpP(hand, want, 0.22) : want;
    const far = lerpP([-1, -15], [7, -12], down);
    // Ringing: lit in bursts until he answers.
    const ring = t < T.RING && t % BURST < 420 && Math.floor(t / 140) % 2 === 0;
    return { x: at[0], y: at[1], f: 1, P, reach: [far, hand], held: 'radio', led: talk || ring, radioA: talk ? -0.3 : -0.15 };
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
        // The ringing: a burst each BURST till you pick up, his hails over it.
        const rt = now - rang;
        const up = start !== null && now - start >= T.RING - 300;
        if (!up && skipAt === null && Math.floor(rt / BURST) >= chirps) (chirps = Math.floor(rt / BURST) + 1, play('chirp'), play('beep'));
        HAIL_AT.forEach((h, i) => once(`hail${i}`, h - 120, rt, () => (play('crackle'), play('radiohiss'))));
      }
      if (!at) return;
      if (start === null) {
        start = now;
        // Rung already: on to the answer, after any hail still on.
        T = times(rang === null ? RING : Math.max(700, RING - (now - rang)));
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
      at ??= [o.x, o.y];
      if (start === null) return false;
      const t = now - start;
      g.fillStyle = 'rgba(4,8,6,.32)';
      g.beginPath();
      g.ellipse(at[0], at[1] + 1, 15, 3, 0, 0, TAU);
      g.fill();
      const o2 = youAt(t, now, this.rig);
      const r = hero(g, o2.x, o2.y, { f: o2.f, P: o2.P, reach: o2.reach, held: o2.held, led: o2.led, radioA: o2.radioA, st: KIT }, now);
      if (r) this.rig = r;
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
    over(g, now, v) {
      // His hails while it rings, before and after the film has you (a radio subtitle; "Harrow is calling." plain).
      if (rang !== null && skipAt === null) {
        const rt = now - rang;
        subtitle(g, v, '', CALLING, rt - 300, HAIL_AT[0] - 450);
        said.forEach((h, i) => subtitle(g, v, HARROW, h, rt - HAIL_AT[i], readMs(HAIL[i]), true));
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
