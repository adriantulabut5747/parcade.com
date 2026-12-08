// Area 1, the depot hut's roof (Dec 5, Adrian: when you land on it, you call Harrow and the camera pans to the hotel, quite far off, smooth,
// like Area 9's lookout call (mosscall.js); he says The Boss is probably there, and your mission is to kill him and get the Parcademy list;
// the rifle is no longer the mission). One connected move, keyframed in time (no spring chasing targets), so it is the same smooth move at
// any frame rate and under the line skip's fast-forward. About 30 s over the running road (nobody on the depot sees you; your keys are
// held while it plays). K or Skip asks first and lands you standing on the roof.
//  0 The call   the camera drifts in from exactly where play left it; down on one knee, the handset up; you call him.
//  1 The ridge  on Harrow's first line one unbroken move: back off you, right over Juno's lit bridge and the snow beyond it, onto
//               the hotel, lit on its yard far off. The zoom eases in log steps, so it never lurches.
//  2 The hotel  a slow push in on it through his second line, still for the third.
//  3 You        a long arc back to you, close and still for your answer; up off the knee; the camera settles on the road's own framing
//               as the bars go, so play picks up without a jump.
// The stretch to the hotel is baked a piece a frame while the camera is still close on you (`warm`), so nothing bakes mid-move.
// Lines mine (his: what Harrow says). Every pose, timing and shot mine, unseen by Adrian.
import { play, sting } from './audio.js';
import { stand } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST } from './lastcall.js';
import { sprite, stamp } from './heroes.js';
import { FACADE_W } from './factory.js';
import { drawSnowFloors, drawSnowWorld } from './snow.js';
import { PHONE, TAU, lerpP, readMs, subtitle } from './film.js';

const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const HARROW = 'General Harrow';
// Dec 6 (Adrian): his picks of my rewrite: plain military radio, the case still the mission, the list brought in here.
const YOU1 = 'Harrow, I’m through the depot.';
const LINES = ['Those lights in the distance are the Grand Hotel.', 'Intel says The Boss is staying there tonight.', 'The case will be with him.', 'He also has the Parcademy list, so bring that back too.'];
const YOU2 = 'Understood.';
// Ms from the start.
const T = { BARS: 900, KNEEL: [250, 950], EAR: [650, 1250], DRIFT: 1700, Y1: 1500 };
T.Y1E = T.Y1 + readMs(YOU1);
T.H1 = T.Y1E + 450;
T.H1E = T.H1 + readMs(LINES[0]);
// The crane to the hotel is long (some 5000 across): it runs his whole first line and lands as he finishes.
T.RIDGE = [T.Y1E + 250, Math.max(T.H1E, T.Y1E + 8200)];
T.H2 = T.RIDGE[1] + 200;
T.H2E = T.H2 + readMs(LINES[1]);
// Dec 6 (Adrian: the call's camera "zoom in and out" weird): the push starts where the crane lands (it started 300 earlier, unused,
// so the frame jumped when it took over).
T.PUSH = [T.RIDGE[1], T.H2E + 900];
T.H3 = T.H2E + 300;
T.H3E = T.H3 + readMs(LINES[2]);
T.H4 = T.H3E + 300;
T.H4E = T.H4 + readMs(LINES[3]);
T.BACK = [T.H4E + 150, T.H4E + 5800];
T.Y2 = T.BACK[1] + 150;
T.Y2E = T.Y2 + readMs(YOU2);
T.STAND = [T.Y2E + 100, T.Y2E + 800];
T.OUT = [T.STAND[0] + 200, T.STAND[1] + 700];
T.DONE = T.OUT[1];
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };

// A move between two framings [x, y, z]: x and y on a soft curve, the zoom in log steps (wide first when `widen`), a crane arc in y.
function move(a, b, u, arc = 0, widen = 0) {
  const s = soft(u);
  const zu = widen ? clamp01(soft(clamp01(u * 1.6)) * 0.6 + s * 0.4) : s;
  return [mix(a[0], b[0], s), mix(a[1], b[1], s) - arc * Math.sin(Math.PI * s), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), zu))];
}
const vignette = () =>
  sprite('dcvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 50, 128, 72, 156);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,0,0,.16)');
    f.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// you: your player id; name: yours, for your subtitles; road: the depot's road (its `snow` places the hotel).
export function createDepotCall(you, name, road) {
  const s = road.snow;
  // The hotel's back: its middle, a little over its yard so the sign on the roof stays in.
  const HX = s.wall + FACADE_W / 2;
  const HY = s.yard - 380;
  let start = null;
  let skipAt = null;
  let at = null;
  let from = null;
  let hand = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) fn();
    }
  };
  // The stretch the camera will cross, baked a piece a frame (a 1x1 canvas: the bakes are what's wanted, not the pixels).
  let warmX = null;
  let wg = null;
  function warm(now) {
    if (warmX === null) warmX = at[0] - 200;
    if (warmX > HX + FACADE_W) return;
    wg ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    drawSnowWorld(wg, road, null, warmX, warmX + 700, now);
    drawSnowFloors(wg, road, warmX, warmX + 700);
    warmX += 700;
  }

  // You at t: standing, down on a knee, the handset to your mouth for your lines, at your ear while he talks, then away and up.
  function youAt(t, clock, rig) {
    const br = Math.sin(clock / 800) * 0.5;
    const down = ease(span(t, ...T.KNEEL)) * (1 - ease(span(t, ...T.STAND)));
    const P = { ...mixPose(stand(br), ST('kneel', 0), down), face: 'cold' };
    const talk = (t >= T.Y1 && t < T.Y1E) || (t >= T.Y2 && t < T.Y2E);
    P.tilt = (t > T.H1 && t < T.BACK[1] ? 0.14 : 0) * down;
    const head = rig ? rig.head : [3, -30];
    const belt = [5, -15];
    const ear = [head[0] + 11.5, head[1] + 14.5];
    const mouth = [head[0] + 12, head[1] + 13];
    const up = ease(span(t, ...T.EAR)) * (1 - ease(span(t, T.STAND[0], T.STAND[0] + 450)));
    const want = lerpP(belt, talk ? mouth : ear, up);
    hand = hand ? lerpP(hand, want, 0.22) : want;
    const far = lerpP([-1, -15], [7, -12], down);
    return { x: at[0], y: at[1], f: 1, P, reach: [far, hand], held: 'radio', led: talk, radioA: talk ? -0.3 : -0.15 };
  }

  // The camera at t, one continuous path. The hotel framed by the screen's width, so it fits on any screen.
  function shot(t, view) {
    const [x, y] = at;
    const z1 = PHONE ? 1.25 : 1;
    const cx = view.l + view.w / 2;
    const roadF = [PHONE ? (x + cx) / 2 : cx, y - (view.h / z1) * 0.16, z1];
    // Dec 6 (Adrian: "zoom in and out"): every move zooms one way only, in step with its pan (no zoom ahead of it): the call held at the
    // road's zoom, drifting toward you; out to the hotel; a slow push; back in to you at the road's zoom, the bars going as it settles.
    const near = [x + 24, y - 40, z1];
    // The whole hotel, its sign and its yard in the frame, the land in front of it.
    const wide = [HX, HY, 0.62];
    // The push rises to his floors and the sign on "staying there tonight".
    const push = [HX + 20, HY - 90, 0.74];
    const close = [x + 14, y - 37, z1];
    if (t < T.DRIFT) return move(from, near, span(t, 0, T.DRIFT));
    if (t < T.RIDGE[1]) return move(near, wide, span(t, ...T.RIDGE), 40);
    if (t < T.PUSH[1]) return move(wide, push, span(t, ...T.PUSH));
    if (t < T.BACK[1]) return move(push, close, span(t, ...T.BACK));
    return move(close, roadF, span(t, T.OUT[0] - 200, T.DONE));
  }

  return {
    escape: true,
    // client.js slides the night from this film's lens (it pans some 5000 along the road).
    pans: true,
    // drawStory keeps quiet while this plays (the card players' talk below waits).
    lift: true,
    tick(now) {
      if (!at) return;
      if (start === null) start = now;
      const t = now - start;
      if (t < T.RIDGE[0]) warm(now);
      once('knee', T.KNEEL[0], t, () => play('cloth'));
      once('ear', T.EAR[0] + 200, t, () => play('cloth'));
      once('y1', T.Y1 - 150, t, () => (play('squelch'), play('radiohiss')));
      once('h1', T.H1 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('h2', T.H2 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('h3', T.H3 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('h4', T.H4 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('cut', T.H4E, t, () => play('squelch'));
      once('y2', T.Y2 - 150, t, () => play('cloth'));
      once('up', T.STAND[0], t, () => play('cloth'));
      // Dec 6 (Adrian): the same lift as the get-off's hotel, blooming as the pan lands on it (audio.js `sting`).
      once('sting', T.RIDGE[1] - 1800, t, sting);
    },
    done: (now) => start !== null && now - start >= T.DONE,
    // Lands you standing on the roof, under a black that fades off the road's framing.
    skip(now) {
      if (skipAt !== null || start === null) return;
      skipAt = now;
      start = Math.min(start, now - (T.DONE - 500));
    },
    back() {},
    leave() {},
    // You're drawn by the film all through, where you stood when you called.
    hero(g, o, id, now) {
      if (id !== you) return false;
      at ??= [o.x, o.y];
      if (start === null) return false;
      const t = now - start;
      g.fillStyle = 'rgba(20,28,48,.32)';
      g.beginPath();
      g.ellipse(at[0], at[1] + 1, 15, 3, 0, 0, TAU);
      g.fill();
      const o2 = youAt(t, now, this.rig);
      const r = hero(g, o2.x, o2.y, { f: o2.f, P: o2.P, reach: o2.reach, held: o2.held, led: o2.led, radioA: o2.radioA, st: KIT }, now);
      if (r) this.rig = r;
      return true;
    },
    // lens: what the road's camera showed last frame, so the film starts exactly there. It may look far right (`wide`) and up (`high`).
    camera(now, view, lens) {
      if (!at) return null;
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      const [x, y, z] = start === null ? from : shot(now - start, view);
      return { x, y, z, wide: HX + FACADE_W - view.l, west: 400, high: 1600, low: 1600, up: true };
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
      if (skipAt === null) {
        subtitle(g, v, name, YOU1, t - T.Y1, T.Y1E - T.Y1, false);
        subtitle(g, v, HARROW, LINES[0], t - T.H1, T.H1E - T.H1, true);
        subtitle(g, v, HARROW, LINES[1], t - T.H2, T.H2E - T.H2, true);
        subtitle(g, v, HARROW, LINES[2], t - T.H3, T.H3E - T.H3, true);
        subtitle(g, v, HARROW, LINES[3], t - T.H4, T.H4E - T.H4, true);
        subtitle(g, v, name, YOU2, t - T.Y2, T.Y2E - T.Y2, false);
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
