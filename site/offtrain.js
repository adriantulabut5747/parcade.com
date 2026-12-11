// Area 1's train, the get-off (Nov 28, Adrian): you reach car 6 and the Boss isn't aboard. "He's not aboard." Harrow: "Copy that. Proceed
// to plan B." "Roger that." The brakes go on, he jumps off, and the camera leaves him and rises to the Grand Hotel; black. Then the sewer
// (sewer.js). His: the lines, the jump, the pan to the hotel, the cut; always kneeling on the radio.
// Nov 28, latest (Adrian, of my pitch "A"): the shots rebuilt; the empty chair, the station ahead and the slide to the edge (my 1-3, his
// picks); the jump onto a big cliff with the hotel above it (his), the hotel the factory's back wall and its sign (his: "a rectangle and
// some signs ... similar to area 1 rooftop"), shown only in pieces through fog (his). The castle far off is Parcademy's academy (his).
// The Boss never leaves the hotel (his): his chair is cold, nobody's been in it.
//  0-1 The call  from where play left it, a slow push in to over his shoulder, kneeling, the handset up: "He's not aboard.", Harrow on
//                 the radio. The brakes bite, sparks off the wheels. (Dec 5, Adrian: the pan into the Boss's study was bad; it's gone.)
//  2 Ahead        a glide along the train to the halt ahead (hotelcliff.js): lamps, the Boss's men with lanterns. "Roger that." over it.
//  3 The jump     back to him low and wide; a dip, the leap off the near side; a quick safety roll on the bank (Dec 5, Adrian: the skid
//                 looked bad), snow breaking off the lip, up, a look up.
//  4 The hotel    one long crane up the cliff to the hotel over its rim; fog in banks that part in places, the sign's halo through it;
//                 the fog closes; black.
// K or Skip asks first, goes to black and lands on the sewer's ladder (the next part you play). Mine, unseen: every shot and timing,
// the brakes (the land slows through trainDev.shift), the halt and the men, the skid, the fog.
import { play, sting } from './audio.js';
import { stand, airPose, STATES } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST } from './lastcall.js';
import { sprite, stamp } from './heroes.js';
import { PHONE, TAU, lerpP, readMs, subtitle } from './film.js';
import { light } from './paint.js';
import { pr, sOf } from './depth.js';
import { RAIL, carOf } from './trainmap.js';
import { V, ROUTE_S } from './trainland.js';
import { trainDev } from './train.js';
import { drawCliffBack, drawCliffNear, drawCliffFront, hotelAim, inCliff, SPUR_W, STATION_Z } from './hotelcliff.js';

const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const HARROW = 'General Harrow';
// His lines (Adrian, Nov 28); Dec 6 he took my two changes (one sentence a subtitle, no "Copy"/"Roger" echo).
const LINES = ['He’s not aboard.', 'Copy that, proceed to plan B.', 'On my way.'];
const T = { BARS: 900, IN: [0, 2400], EAR: [700, 1500], Y1: 2000 };
T.Y1E = T.Y1 + readMs(LINES[0]);
T.H1 = T.Y1E + 700;
T.H1E = T.H1 + readMs(LINES[1]);
// The land's dissolve, if it needs one: Harrow's subtitle typed and the hand at the ear, done before the glide ahead.
T.SWAP = T.H1 + 300;
const SWAP_MS = 2200;
T.BRAKE = [T.H1 + 600, T.H1E + 2600];
T.AHEAD = [T.H1E + 150, T.H1E + 1250];
T.Y2 = T.H1E + 1050;
T.Y2E = T.Y2 + readMs(LINES[2]);
T.AWAY = [T.H1E + 200, T.H1E + 700];
T.BACK = [T.Y2E + 50, T.Y2E + 1150];
T.CROUCH = [T.Y2E + 1050, T.Y2E + 1350];
T.LEAP = T.Y2E + 1350;
T.TOUCH = T.LEAP + 620;
// Dec 5 (Adrian: "a quick safety roll there, then pan!"): the roll takes the speed the land gave him, up out of it, the look up, the crane.
T.ROLL = [T.TOUCH, T.TOUCH + 590];
T.RISE = [T.TOUCH + 560, T.TOUCH + 1040];
T.UP = [T.TOUCH + 900, T.TOUCH + 1400];
T.CRANE = [T.TOUCH + 1250, T.TOUCH + 6850];
T.BLACK = [T.CRANE[1] + 300, T.CRANE[1] + 1700];
T.DONE = T.CRANE[1] + 1900;
const SKIP_MS = 350;
// The land's speed at full brake, as a share of V; where he lands and skids to (depth toward us, the bank's lip is -60); the bank's ground.
const KMIN = 0.42;
const LAND_Z = -44;
const ROLL_Z = -52;
// How far the roll carries him over the land: one full turn (a radius of about 12). Its start speed, 2 * ROLL_D over the roll, is the
// land's at the touch (0.42 V), so he neither skates nor stops dead.
const ROLL_D = 76;
const rollRel = (t) => {
  const u = span(t, ...T.ROLL);
  return ROLL_D * (1 - (1 - u) * (1 - u));
};
const GROUND = RAIL + 8;
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };
const OPEN = carOf('open');
const GOAL_X = OPEN.x + OPEN.w - 60;
// The wheels that throw sparks under braking: the saloon's, the open car's, the tender's and the engine's.
const WHEELS = ['saloon', 'open', 'engine'].flatMap((k) => {
  const c = carOf(k);
  return [c.x + 60, c.x + 112, c.x + c.w - 112, c.x + c.w - 60];
});

// Seconds the brakes have taken off the route clock by film time t: the land's speed eases from V to KMIN * V (soft is symmetric, and
// the integral of soft from 0 to s is s^6 - 3s^5 + 2.5s^4).
const softInt = (s) => s ** 6 - 3 * s ** 5 + 2.5 * s ** 4;
function lag(t) {
  const [a, b] = T.BRAKE;
  return ((1 - KMIN) * ((b - a) * softInt(span(t, a, b)) + Math.max(0, t - b))) / 1000;
}
const landK = (t) => 1 - (1 - KMIN) * soft(span(t, ...T.BRAKE));
// Route seconds with no bank to stand the cliff on: the viaduct (gorge under it), with its blend either side.
const NO_BANK = [[34, 50.5]];
const SAFE_AT = 70.5;
const secs = (R) => (((R / V) % ROUTE_S) + ROUTE_S) % ROUTE_S;

function move(a, b, u, arc = 0) {
  const s = soft(u);
  return [mix(a[0], b[0], s), mix(a[1], b[1], s) - arc * Math.sin(Math.PI * s), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), s))];
}
const vignette = () =>
  sprite('otvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 50, 128, 72, 156);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,2,8,.18)');
    f.addColorStop(1, 'rgba(0,2,8,.58)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// you: your player id; name: yours, for your subtitles; done(skipped): once, at the black; keep(ms): the page holds the frame on screen
// and dissolves it away over ms.
export function createOffTrain(you, name, done, keep) {
  let start = null;
  let skipAt = null;
  let ended = false;
  let at = null;
  let from = null;
  let hand = null;
  let sTouch = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) fn();
    }
  };
  // The route runs on the film's clock (pauses and fast-forwards move the land with it): seconds at film time ft, from base. The film sets
  // the train's clock itself each frame (trainDev.at), so the world, the camera and he all read the same land.
  let now0 = performance.now();
  let base = trainDev.shift;
  const routeAt = (ft, b = base) => (now0 + ft) / 1000 + b - lag(ft);
  const sAt = (ft, b = base) => V * routeAt(ft, b);
  // Back to the world's own clock where the film left it.
  const release = () => {
    if (trainDev.at !== null) trainDev.shift = trainDev.at - performance.now() / 1000;
    trainDev.at = null;
    trainDev.vx = null;
    trainDev.cliff = null;
    trainDev.peek = null;
  };
  // The cliff on the route around where he'll land: its wall from a to b, the halt, the drain, the hotel over him.
  const plan = (b) => {
    const land = GOAL_X + 8 + sAt(T.TOUCH, b);
    return { land, a: land - 1700, b: land + 3200, st: land + 1150, drain: land - 260, hotel: land + 120 };
  };
  const bad = (p) => {
    for (let R = p.a - SPUR_W - 400; R <= p.b + 600; R += 250) {
      const x = secs(R);
      if (NO_BANK.some(([a, b]) => x > a && x < b)) return true;
    }
    return false;
  };
  let C = plan(base);
  // Over the gorge there's no bank to land on. Dec 11 (Adrian: the background changed instantly as the film began): the land goes on as
  // it was; under Harrow's line, the shot held still, it dissolves slowly to a later stretch of the slopes (T.SWAP).
  const cut = bad(C);
  const skipS = cut ? SAFE_AT - secs(C.a - SPUR_W - 400) : 0;
  // The train world's projection centre this frame (the middle of what it draws, not the camera's middle): everything put on a plane
  // here uses it, so he and the halt and the hotel sit where the world draws them.
  let vxT = null;
  // Over the gorge the cliff waits for the swap (it would stand in the gorge till then).
  const none = () => cut && !fired.has('swap');
  trainDev.cliff = {
    back: (g, view, x, s) => {
      vxT = x;
      if (!none()) drawCliffBack(g, view, x, s, C);
    },
    near: (g, view, x, s) => none() || drawCliffNear(g, view, x, s, C),
    hides: (R) => !none() && inCliff(C, R),
    // Their train and its fog stay till the glide ahead turns away from them.
    side: () => fired.has('ahead'),
  };
  const sNow = () => V * (trainDev.at ?? performance.now() / 1000 + trainDev.shift);

  // You at t: kneeling with the handset for the talk, up again; a dip, the leap toward us off the near side; the skid to the lip, one
  // knee down, up, looking up. Returns where to draw (plane x, y, depth z) and how.
  function youAt(t, clock, rig) {
    const br = Math.sin(clock / 800) * 0.5;
    if (t < T.LEAP) {
      const dip = ease(span(t, T.CROUCH[0], T.LEAP)) * 0.4;
      // Nov 28, latest (Adrian: "when i call harrow i should be sitting ... always sitting when talkin to him"): down on one knee for the
      // call, up again as the handset goes away; then the dip into the leap.
      const down = ease(span(t, T.EAR[0] - 200, T.EAR[1])) * (1 - ease(span(t, T.AWAY[0], T.AWAY[1] + 250)));
      const P = { ...mixPose(stand(br), ST('kneel', 0), Math.max(down, dip)), face: 'cold' };
      const head = rig ? rig.head : [3, -30];
      const belt = [5, -15];
      const talk = (t >= T.Y1 && t < T.Y1E) || (t >= T.Y2 && t < T.Y2E);
      const ear = [head[0] + 11.5, head[1] + 14.5];
      const mouth = [head[0] + 12, head[1] + 13];
      const up = ease(span(t, ...T.EAR)) * (1 - ease(span(t, ...T.AWAY)));
      const want = lerpP(belt, talk ? mouth : ear, up);
      hand = hand ? lerpP(hand, want, 0.22) : want;
      const held = t < T.AWAY[1];
      return { x: at[0], y: at[1], z: 0, P, reach: held ? [lerpP([-1, -15], [7, -12], down), hand] : null, held: held ? 'radio' : null, led: talk, radioA: talk ? -0.3 : -0.15 };
    }
    if (t < T.TOUCH) {
      const u = span(t, T.LEAP, T.TOUCH);
      const P = { ...airPose(u, 0.35), face: 'cold' };
      return { x: at[0] + 8 * u, y: mix(at[1], GROUND, u) - 46 * Math.sin(Math.PI * u), z: LAND_Z * u, P };
    }
    // On the bank: the land carries him off at its speed; he had none, so he rolls forward over it (toward the lip) until it has him.
    const x = at[0] + 8 - (sNow() - (sTouch ?? sNow())) + rollRel(t);
    const u = span(t, ...T.ROLL);
    const z = mix(mix(LAND_Z, ROLL_Z, ease(u)), -50, ease(span(t, ...T.RISE)));
    const tilt = -0.22 * ease(span(t, T.UP[0], T.UP[1]));
    if (t < T.ROLL[1]) {
      // Feet down, then tucked and over, about his middle, one full turn; out of it into a crouch.
      const tuck = ST('tuck', 2);
      const P0 = ease(span(t, T.TOUCH, T.TOUCH + 90));
      const out = ease(span(u, 0.78, 1));
      let P = mixPose(airPose(1, 0.35), tuck, P0);
      if (out > 0) P = mixPose(tuck, ST('crouch', STATES.crouch[0] - 1), out);
      const rot = (TAU * rollRel(t)) / ROLL_D;
      return { x, y: GROUND, z, P: { ...P, face: 'cold' }, rot, pivot: -18 * (1 - out * 0.4) };
    }
    const P = mixPose(ST('crouch', STATES.crouch[0] - 1), stand(br), ease(span(t, ...T.RISE)));
    return { x, y: GROUND, z, P: { ...P, face: 'cold' }, tilt };
  }

  function shot(t) {
    const [x, y] = at;
    const s = sNow();
    const shoulder = [x + 130, y - 58, PHONE ? 1.55 : 1.35];
    // A thing on a plane at x sits in the frame's middle when the camera is at x itself (the world projects about the frame's middle), so
    // every aim is the thing's own x: never last frame's middle (Dec 5: that lag shook the pan).
    const ahead = [C.st - s + 330, GROUND - 80, PHONE ? 1.4 : 1.2];
    const wide = [x - 10, y + 6, PHONE ? 1.55 : 1.35];
    if (t < T.IN[1]) return move(from, shoulder, span(t, ...T.IN));
    if (t < T.AHEAD[0]) return shoulder;
    if (t < T.AHEAD[1]) return move(shoulder, ahead, span(t, ...T.AHEAD), 30);
    if (t < T.BACK[0]) return ahead;
    if (t < T.TOUCH) return move(ahead, wide, span(t, ...T.BACK), 30);
    // From the touch the camera goes with the land (he and the cliff ride it), then cranes up to the hotel.
    const me = youAt(t, t, null);
    const mx = me.x;
    const follow = [mx - 10, y + 6, wide[2]];
    const glide = ease(span(t, T.TOUCH, T.TOUCH + 500));
    const f = [mix(wide[0], follow[0], glide), follow[1], follow[2]];
    if (t < T.CRANE[0]) return f;
    const [hx, hy] = hotelAim(s, C);
    // Dec 5: wide enough for the whole front and its sign.
    const top = [hx, hy, PHONE ? 0.95 : 0.8];
    const u = span(t, ...T.CRANE);
    const c = move([mx - 10, f[1], f[2]], top, u);
    // Wider in the middle of the rise, the cliff's height read, then in on the hotel; a slow push to the end.
    c[2] *= (1 - 0.22 * Math.sin(Math.PI * soft(u))) * (1 + 0.06 * soft(span(t, T.CRANE[1] - 900, T.DONE)));
    return c;
  }

  let ft = -1;
  return {
    escape: true,
    lift: true,
    cut,
    // Harrow's call, from the handset up to the last line (client.js ducks the music under it, Dec 6).
    calling: () => ft >= T.EAR[0] && ft < T.Y2E + 300,
    // Where the cliff and its things are on the route (tests).
    cliff: () => C,
    tick(now) {
      if (!at) return;
      if (start === null) {
        start = now;
        now0 = performance.now();
      }
      const t = now - start;
      ft = skipAt === null ? t : -1;
      // The land follows the film's clock: braked, and held to the film's time.
      if (!ended) trainDev.at = routeAt(t);
      if (t >= T.TOUCH && sTouch === null) sTouch = sAt(T.TOUCH);
      once('swap', T.SWAP, t, () => {
        if (!cut) return;
        keep?.(SWAP_MS);
        base += skipS;
        C = plan(base);
        trainDev.at = routeAt(t);
      });
      once('ear', T.EAR[0] + 300, t, () => play('squelch'));
      once('ahead', T.AHEAD[0], t, () => {});
      once('y1', T.Y1E, t, () => play('squelch'));
      once('h1', T.H1 - 120, t, () => (play('squelch'), play('radiohiss')));
      once('h1e', T.H1E, t, () => play('squelch'));
      once('brake', T.BRAKE[0], t, () => play('brakes'));
      once('brake2', T.BRAKE[0] + 2300, t, () => play('brakes'));
      once('dip', T.CROUCH[0], t, () => play('cloth'));
      once('leap', T.LEAP, t, () => play('whoosh'));
      once('land', T.TOUCH, t, () => play('snowland'));
      once('roll', T.TOUCH + 120, t, () => play('cloth'));
      once('skid', T.TOUCH + 260, t, () => play('scuff'));
      once('crumble', T.ROLL[1] - 40, t, () => play('scuff'));
      once('horn', T.TOUCH + 1300, t, () => play('horn'));
      // Dec 6 (Adrian): a small lift on the music as the hotel comes through the fog (audio.js `sting`).
      once('sting', T.CRANE[0] + 2600, t, sting);
      if (!ended && (t >= T.DONE || (skipAt !== null && now - skipAt >= SKIP_MS))) {
        ended = true;
        release();
        done(skipAt !== null);
      }
    },
    done: (now) => ended,
    skip(now) {
      if (skipAt !== null || start === null) return;
      skipAt = now;
    },
    back() {},
    leave: release,
    hero(g, o, id, now) {
      if (id !== you) return false;
      at ??= [o.x, o.y];
      if (start === null) return false;
      const t = now - start;
      const h = youAt(t, now, this.rig);
      const vx = vxT ?? h.x;
      const [sx, sy] = pr(vx, h.x, h.y, h.z);
      const s = sOf(h.z);
      g.fillStyle = 'rgba(4,6,12,.32)';
      g.beginPath();
      g.ellipse(sx, t < T.LEAP ? sy + 1 : pr(vx, h.x, GROUND, h.z)[1] + 1, 15 * s, 3 * s, 0, 0, TAU);
      g.fill();
      const r = hero(g, sx, sy, { f: 1, s, P: h.P, reach: h.reach ?? null, held: h.held ?? undefined, led: h.led, radioA: h.radioA, st: KIT, face: 'cold', tilt: h.tilt, rot: h.rot, pivot: h.pivot }, now);
      if (r) this.rig = r;
      return true;
    },
    // Over the world and its light: the wheels' sparks, the snow he throws and what breaks off the lip, then the halt's lamps, the hotel's
    // lights and the fog.
    front(g, now) {
      if (start === null || !at) return;
      const t = now - start;
      const s = sNow();
      const vx = vxT ?? at[0];
      const bk = Math.sin(Math.PI * span(t, T.BRAKE[0], T.BRAKE[1] + 1500));
      if (bk > 0.02)
        for (let i = 0; i < WHEELS.length; i++)
          for (let k = 0; k < 4; k++) {
            const u = ((now / 220 + k * 0.27 + i * 0.13) % 1);
            const [px, py] = pr(vx, WHEELS[i] - u * 46, RAIL - 1 - Math.sin(u * 3) * 7, 10);
            light(g, '255,190,110', px, py, 5 + 6 * bk, bk * (1 - u) * 0.9);
          }
      if (t >= T.TOUCH && sTouch !== null) {
        const d = (t - T.TOUCH) / 1000;
        const carry = s - sTouch;
        // The burst where he hits, left on the moving bank.
        for (let i = 0; i < 10; i++) {
          const life = 0.45 + (i % 3) * 0.18;
          if (d > life) continue;
          const u = d / life;
          const [px, py] = pr(vx, at[0] + 8 + (i - 5) * 5 - carry, GROUND - Math.sin(u * Math.PI) * (10 + (i % 4) * 6), LAND_Z + (i % 2) * 6);
          g.fillStyle = `rgba(226,234,246,${(0.75 * (1 - u)).toFixed(3)})`;
          g.beginPath();
          g.ellipse(px, py, 3 + u * 7, 2 + u * 4, 0, 0, TAU);
          g.fill();
        }
        // The roll's spray: a puff where his back and shoulders press the snow, every 70 ms of it, left on the bank.
        for (let k = 1; k < 8; k++) {
          const born = T.TOUCH + k * 70;
          const life = 0.5;
          const u = (t - born) / 1000 / life;
          if (u < 0 || u > 1) continue;
          const [px, py] = pr(vx, at[0] + 8 + rollRel(born) - carry + (k % 2 ? 3 : -3), GROUND - 3 - Math.sin(u * Math.PI) * (4 + (k % 3) * 3), mix(LAND_Z, ROLL_Z, k / 8) + 2);
          g.fillStyle = `rgba(220,230,244,${(0.6 * (1 - u)).toFixed(3)})`;
          g.beginPath();
          g.ellipse(px, py, 3 + u * 9, 1.6 + u * 3.4, 0, 0, TAU);
          g.fill();
        }
        // Lumps of the lip breaking off where the roll ends and dropping away into the dark.
        const e = (t - T.ROLL[1] + 150) / 1000;
        if (e > 0)
          for (let i = 0; i < 7; i++) {
            const delay = i * 0.06;
            const f = e - delay;
            if (f <= 0 || f > 1.4) continue;
            const x0 = at[0] + 8 + ROLL_D + 10 + (i - 3) * 6 - carry;
            const [px, py] = pr(vx, x0 + f * 8 * (i % 2 ? 1 : -1), GROUND + 2 + 260 * f * f, -60);
            g.fillStyle = `rgba(${i % 3 ? '190,202,222' : '96,108,132'},${(1 - f / 1.4).toFixed(3)})`;
            g.beginPath();
            g.ellipse(px, py, 2.4 + (i % 3), 1.8 + (i % 2), f * 3, 0, TAU);
            g.fill();
          }
      }
      const fog = 1 - 0.75 * soft(span(t, T.CRANE[0] + 2200, T.CRANE[1] - 900)) + 0.75 * soft(span(t, T.CRANE[1] - 300, T.BLACK[1]));
      drawCliffFront(g, vx, s, C, now, Math.min(1, fog), t - (T.CRANE[1] - 700));
    },
    camera(now, view, lens) {
      if (!at) return null;
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      const [x, y, z] = start === null ? from : shot(now - start);
      // The world projects about the camera's own middle (trainDev.vx), so every aim at a thing on a plane is its own x.
      if (start !== null && !ended) trainDev.vx = x;
      // west: the land carries him (and the cliff) a long way back past the road's view by the end.
      return { x, y, z, wide: 3400, west: 9000, high: 2000, low: 800, up: true };
    },
    bars(now) {
      return start === null ? 0 : soft(span(now - start, 0, T.BARS));
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      g.globalAlpha = soft(span(t, 0, T.BARS));
      g.save();
      g.translate(v.l, v.t);
      g.scale(v.w / 256, v.h / 144);
      stamp(g, vignette());
      g.restore();
      g.globalAlpha = 1;
      if (skipAt === null) {
        subtitle(g, v, name, LINES[0], t - T.Y1, T.Y1E - T.Y1, false);
        subtitle(g, v, HARROW, LINES[1], t - T.H1, T.H1E - T.H1, true);
        subtitle(g, v, name, LINES[2], t - T.Y2, T.Y2E - T.Y2, false);
      }
      const a = Math.max(soft(span(t, ...T.BLACK)), skipAt === null ? 0 : span(now - skipAt, 0, SKIP_MS - 50));
      if (a <= 0) return;
      g.globalAlpha = a;
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    // It never hands back to the train: done() goes on to the sewer.
    gone: () => false,
  };
}
