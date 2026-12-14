// Area 17's end, "Lights Out" (Dec 6; replaced "The Shutter", two drafts of "The Walkway" and "Whiteout", all thrown out the same day).
// You beat William and he gets away.
// Adrian's: Greg is not why he lives; his exit is the crane walkway on the top right (where "The Smoke" finds him); he rides it on one
// knee holding one of its chains and it moves off fast; you shoot and his shield (Area 2's and 4's, shield.js) takes it; no words; Greg
// leaps on with him; the shots are film. Then: no steam ("I don't like that big smoke"): his lights go off, so dark you see only shapes,
// the night sky the only light, and some lights on the left where the way out is; they never come back, Area 18 included
// (workbench.js `setBenchDark`). "Like a movie, professional, smooth, realistic in our style, don't overdo it."
// Mine, unseen: every shot, timing, pose, sound and number; which lip he catches (the nearest floor end he went past); the click, the
// breaker, the lamps flickering out; you blind a moment (your eyes, not the room) while he climbs, crosses and plants the shield, heard
// not seen; your first round lighting the hall for a blink, the tableau on the walkway; your eyes coming round to shapes against the
// sky; two more rounds off the shield, one as it goes; the turn to the lit way out. Plays every time, K or Skip asks first. Runs only on
// the `now` it's given (`cineNow`); the room is frozen under it (`flee`).
// Dec 7 (Adrian): no white on them in the dark (they were pale moon-blue copies over your blind eyes, doubled where they crossed): they
// keep their own colours under the dark light map, and the faint pass draws both at once. The walkway leaves as he lands; your first
// round, laser first, misses him on the run; the bolt as it pulls away; the camera comes in on you; the second round in slow motion,
// followed, then wide: the laser was on Greg and William's thrown shield opens in front of him just in time; they're gone, the camera
// holds, then back to you. His beats; the timing, the slow motion, the throw, the laser's look and every number mine.
import { drawHero, stampHero } from './heroes.js';
import { HANDLER, MAPS, PISTOL, SNIPER_GUN } from './sim.js';
import { WORK_SHUTTER } from './art.js';
import { hero as sniperFig } from './climb.js';
import { airPose, runPose, stand } from './sniper.js';
import { BUFF } from './william.js';
import { DZ, pr } from './depth.js';
import { walkX } from './campaign.js';
import { setBenchDark } from './workbench.js';
import { drawPuck, drawShield, lensAt } from './shield.js';
import { drawLens } from './filmfx.js';
import * as Fx from './fx.js';
import { play, setSong } from './audio.js';

const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const rand = (a, b) => a + Math.random() * (b - a);
const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

const PL = MAPS.find((m) => m.name === 'The Workbench').platforms;
const [BENCH, , FLASK] = PL;
const WALK = PL[6];
// The floor ends he can go over and catch: x, y, and which side of it he hangs on.
const LIPS = [
  { x: BENCH.x, y: BENCH.y, side: -1 },
  { x: BENCH.x + BENCH.w, y: BENCH.y, side: 1 },
  { x: FLASK.x, y: FLASK.y, side: -1 },
  { x: FLASK.x + FLASK.w, y: FLASK.y, side: 1 },
];
// The catch: his near forearm over the lip, hand flat on the floor top, chest against the edge, head and shoulders above it, boots
// over the drop (an arm can't lift a hand clear of the big head, so no hanging at full stretch). The far hand stays on the remote.
const GRIP = 13;
const HANG = 26;
const HOLD_X = GRIP * BUFF - 6;
const TILT = -0.06;
const HAND_UP = HANG * BUFF;
const rot2 = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// The chain hangs in front of the deck, so it sits a little right of its own x in perspective: he kneels an arm's reach short of that.
const CHAIN = WALK.x + WALK.w - 10;
const KX = Math.round(Math.min(WALK.x + WALK.w - 14, pr(480, CHAIN, WALK.y - 30, -DZ + 3)[0] - 13 * BUFF));
const SHX = WALK.x + 70;
const SH_H = 58;
const GREG_ON = KX - 22;
// The way out: the shutter under its bulkhead lamp (workbench.js `EXIT_LAMPS`).
const EXIT = [WORK_SHUTTER.x, WORK_SHUTTER.y];
// A gun held out along aim, both hands (lastcall.js `aimReach`/`rifleHold`, copied: they aren't exported).
function aimReach(a) {
  const near = [1.75 + Math.cos(a) * 14, -28.5 + Math.sin(a) * 14];
  return [[near[0] + Math.cos(a) * 8 - 1, near[1] + Math.sin(a) * 8 + 1.8], near];
}
// k 0: in close at the shoulder, as a fight holds it (Adrian, Dec 14: never at the hip), both hands; 1: out at arm's length.
const lowReach = (a, k) => aimReach(a).map(([x, y]) => [x - Math.cos(a) * 4 * (1 - k), y - Math.sin(a) * 4 * (1 - k)]);

// One warm glow, baked: muzzle flashes, strikes, the flash's light on the hall.
let GLOW = null;
function glowSprite() {
  if (GLOW) return GLOW;
  GLOW = mk(128, 128);
  const g = GLOW.getContext('2d');
  const d = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  d.addColorStop(0, 'rgba(255,224,170,.9)');
  d.addColorStop(0.3, 'rgba(255,206,140,.4)');
  d.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  return GLOW;
}
// The laser's dot glow, baked once.
let RED = null;
const stampRed = (g, x, y, r, a) => {
  if (a <= 0.003) return;
  if (!RED) {
    RED = mk(64, 64);
    const c = RED.getContext('2d');
    const d = c.createRadialGradient(32, 32, 1, 32, 32, 32);
    d.addColorStop(0, 'rgba(255,70,60,.9)');
    d.addColorStop(0.35, 'rgba(255,60,50,.35)');
    d.addColorStop(1, 'rgba(255,60,50,0)');
    c.fillStyle = d;
    c.fillRect(0, 0, 64, 64);
  }
  g.globalAlpha = Math.min(1, a);
  g.drawImage(RED, x - r, y - r, r * 2, r * 2);
};
const stampGlow = (g, x, y, r, a) => {
  if (a <= 0.003) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(glowSprite(), x - r, y - r, r * 2, r * 2);
};

// A figure drawn into a scratch canvas and tinted toward a colour: a shape against the night, backlit. shade 0 is the figure as drawn.
const SCR = 3;
// How much of them you make out over your blind eyes, in their own colours.
const FAINT = 0.2;
const SCR_W = 240;
let scratch = null;
function shaded(g, x, feet, shade, color, alpha, paint) {
  if (alpha <= 0.01) return;
  scratch ??= mk(SCR_W * SCR, SCR_W * SCR);
  const c = scratch.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.clearRect(0, 0, SCR_W * SCR, SCR_W * SCR);
  c.setTransform(SCR, 0, 0, SCR, (SCR_W * SCR) / 2, SCR_W * SCR * 0.8);
  paint(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (shade > 0.003) {
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = shade;
    c.fillStyle = color;
    c.fillRect(0, 0, SCR_W * SCR, SCR_W * SCR);
  }
  g.save();
  g.globalAlpha = alpha;
  g.drawImage(scratch, x - SCR_W / 2, feet - SCR_W * 0.8, SCR_W, SCR_W);
  g.restore();
}

// A way along the floors at v px/ms: a run where two points share a floor, a jump where they don't. at(ms) says where and how.
function route(pts, v) {
  const segs = [];
  let ms = 0;
  let d = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const jump = a[1] !== b[1];
    const len = Math.max(1, jump ? (a[1] - b[1] > 100 ? 480 : 360) : Math.abs(b[0] - a[0]) / v);
    segs.push({ a, b, jump, t0: ms, len, d });
    ms += len;
    if (!jump) d += Math.abs(b[0] - a[0]);
  }
  return {
    ms,
    segs,
    at(t) {
      const s = segs.find((q) => t < q.t0 + q.len) ?? segs[segs.length - 1];
      const u = clamp01((t - s.t0) / s.len);
      const dir = Math.sign(s.b[0] - s.a[0]) || 1;
      if (!s.jump) return { x: mix(s.a[0], s.b[0], u), y: s.a[1], dir, run: s.d + u * Math.abs(s.b[0] - s.a[0]) };
      // Arc high enough to come down onto the floor, not up into it.
      const H = 12 + 0.47 * Math.max(0, s.a[1] - s.b[1]);
      return { x: mix(s.a[0], s.b[0], u), y: mix(s.a[1], s.b[1], u) - 4 * H * u * (1 - u), dir, air: u };
    },
  };
}

// A critically damped spring on the camera (raid.js `follower`): every shot change is a smooth move, never a cut.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      v[key] += (w * w * ((target[key] ?? 0) - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}

// c: what the room says (fall point fx, body x, `wk` the walkway's clock). you: your id. color: his colour. end: once, from black.
export function createEscape(c, you, color, end) {
  const fx = c.fx ?? c.x ?? 820;
  const lip = LIPS.reduce((a, b) => (Math.abs(b.x - fx) < Math.abs(a.x - fx) ? b : a));
  const side = lip.side;
  const dx0 = c.wk ? walkX(c.wk) : 0;

  // ---------- The timeline (ms) ----------
  // Dec 7 (Adrian): the walkway leaves the moment he's on it; your first round, laser first, misses him on the run; you work the bolt as
  // it pulls away; the camera comes in on you, the second round is followed in slow motion, the camera eases out: the laser was on
  // Greg, William has thrown the shield in front of him and it opens just in time; they're gone, the camera holds, then back to you.
  const S = {
    BARS_IN: 700,
    // 1 Over: knocked off the edge in slow motion; his hand to his belt, the click; he catches the lip; a hit-stop.
    TIP: [0, 1100],
    BELT: [280, 680],
    CLICK: 720,
    CATCH: 1100,
    STOP: 130,
    // 2 Out: the breaker, the lamps flickering out; you blind; you raise the rifle in the dark, its laser hunting.
    OUT: 1250,
    AIM: [1700, 2400],
    // 3 The run: up off the lip, along the floors, the jump onto the walkway; Greg after.
    CLIMB: [1900, 2150],
    BOARD: 3000,
  };
  // The walkway comes home in the dark on his remote if it was out (you hear it), before he boards.
  S.HOME = dx0 > 0 ? 1700 + (1000 * Math.min(dx0, 700)) / 700 : 0;

  // His way up in the dark: up over the lip, along to the stack, the jump to the walkway. A far lip takes longer, so his landing moves
  // later by that much. Speeds and points mine.
  const top = [lip.x - side * 12, lip.y];
  const wPts = [top];
  if (lip.y === BENCH.y) wPts.push([BENCH.x + BENCH.w - 12, BENCH.y], [FLASK.x + 16, FLASK.y]);
  if (Math.abs(wPts[wPts.length - 1][0] - (KX - 45)) > 4) wPts.push([KX - 45, FLASK.y]);
  wPts.push([KX, WALK.y]);
  const wRoute = route(wPts, 0.3);
  S.BOARD += Math.max(0, S.CLIMB[1] + wRoute.ms - S.BOARD);
  const wGo = S.BOARD - wRoute.ms;
  const lastJump = wRoute.segs[wRoute.segs.length - 1];
  S.HOP = wGo + lastJump.t0;
  // Footfalls: every 150 ms on a run, and each landing on the way.
  S.STEPS = wRoute.segs.flatMap((q) => (q.jump ? (q === lastJump ? [] : [wGo + q.t0 + q.len]) : Array.from({ length: Math.floor(q.len / 150) }, (_, i) => wGo + q.t0 + 75 + i * 150)));
  // Your first round: the laser's dot a beat behind him on the run; it goes where he was.
  S.SHOT1 = Math.max(S.HOP - 320, S.AIM[1] + 300);
  S.LASER1 = [S.AIM[0] + 250, S.SHOT1];
  // Your eyes come round after its flash.
  S.EYES = [S.SHOT1 + 150, S.SHOT1 + 2300];
  // 4 Away: it moves as he lands; Greg leaps on as it goes; his knee and the chain.
  S.GO = S.BOARD + 80;
  S.GREG = [S.BOARD + 100, S.BOARD + 380];
  S.CHAIN = S.BOARD + 450;
  // You work the bolt as it pulls away, then the laser finds Greg.
  S.RELOAD = [S.BOARD + 500, S.BOARD + 1400];
  S.LASER2 = [S.RELOAD[1] + 100, 0];
  S.SHOT2 = S.LASER2[0] + 800;
  S.LASER2[1] = S.SHOT2;
  // He sees the dot on his dog and throws the shield's puck in front of him: it lands, and opens fast.
  S.THROW = S.SHOT2 - 420;
  S.LAND = S.SHOT2 - 150;
  // 5 The round, slowed: followed out of the gun, then the camera eases out as it strikes the opening lens. A hit-stop.
  S.BT = 1250;
  S.IMPACT = S.SHOT2 + S.BT;
  S.HIT_STOP = 130;
  // 6 Gone (Dec 7, later, Adrian: don't give up that early): it rips away, you stay on it, the camera holds on the empty air; you work
  // the bolt, cross to the middle of the hall where Area 18 starts, and aim after them once more, too far now; the rifle comes down and
  // the road takes over from that same frame (no black). Times past the cross are set once you're known (`setCross`).
  S.TRACK = S.IMPACT + 900;
  S.RELOAD2 = [S.IMPACT + 750, S.IMPACT + 1550];
  S.BACK = S.IMPACT + 1500;
  S.MOVE = S.IMPACT + 1700;
  // Where Area 18 puts you (campaign.js SEARCH_ROAD.start).
  const SPAWN = [425, BENCH.y];
  let cross = null;
  function setCross(from) {
    const pts = [[from.x, from.y]];
    // Off each floor at its end nearer the spot, down onto whatever floor is under the drop, until the bench; then along it.
    for (let [x, y] = pts[0], n = 0; y !== SPAWN[1] && n < 4; n++) {
      const fl = PL.slice(0, 6).find((p) => p.y === y && x >= p.x - 2 && x <= p.x + p.w + 2);
      const dir = Math.sign(SPAWN[0] - x) || 1;
      const edge = fl ? (dir > 0 ? fl.x + fl.w - 6 : fl.x + 6) : x;
      if (Math.abs(edge - x) > 4) pts.push([edge, y]);
      const land = floorUnder(edge + dir * 46, y + 3, false);
      [x, y] = [land.x, land.y];
      pts.push([x, y]);
    }
    if (Math.abs(pts[pts.length - 1][0] - SPAWN[0]) > 3) pts.push(SPAWN);
    cross = pts.length > 1 ? route(pts, 0.2) : null;
    S.ARRIVE = S.MOVE + (cross?.ms ?? 0);
    S.AIM3 = [S.ARRIVE + 250, S.ARRIVE + 950];
    S.LOWER = [S.ARRIVE + 2300, S.ARRIVE + 3000];
    S.DONE = S.ARRIVE + 3700;
  }
  setCross({ x: SPAWN[0], y: SPAWN[1] });
  const gRoute = route([[BENCH.x + BENCH.w - 110, BENCH.y], [BENCH.x + BENCH.w - 12, BENCH.y], [FLASK.x + 16, FLASK.y], [GREG_ON - 50, FLASK.y], [GREG_ON, WALK.y]], 0.4);
  const gGo = S.GREG[1] - gRoute.ms;
  const gLast = gRoute.segs[gRoute.segs.length - 1];

  // The world's clock: real time, except the slow motion on the second round (eased in and out) and the hit-stop at its strike.
  const SLOW = 0.2;
  const KNOTS = [[0, 1], [S.SHOT2 + 40, 1], [S.SHOT2 + 200, SLOW], [S.IMPACT, SLOW], [S.IMPACT, 0], [S.IMPACT + S.HIT_STOP, 0], [S.IMPACT + S.HIT_STOP, SLOW], [S.IMPACT + S.HIT_STOP + 420, 1]];
  const CUM = [0];
  for (let i = 1; i < KNOTS.length; i++) CUM.push(CUM[i - 1] + ((KNOTS[i][0] - KNOTS[i - 1][0]) * (KNOTS[i][1] + KNOTS[i - 1][1])) / 2);
  const rateAt = (t) => {
    for (let i = 1; i < KNOTS.length; i++) {
      const [t0, r0] = KNOTS[i - 1];
      const [t1, r1] = KNOTS[i];
      if (t < t1) return t1 > t0 ? mix(r0, r1, (t - t0) / (t1 - t0)) : r1;
    }
    return 1;
  };
  const wt = (t) => {
    for (let i = 1; i < KNOTS.length; i++) {
      const [t0, r0] = KNOTS[i - 1];
      const t1 = KNOTS[i][0];
      if (t < t1) return CUM[i - 1] + ((t - t0) * (r0 + rateAt(t))) / 2;
    }
    const n = KNOTS.length - 1;
    return CUM[n] + (t - KNOTS[n][0]);
  };
  const W_IMPACT = wt(S.IMPACT);

  let start = null;
  let last = 0;
  let camLast = 0;
  let ended = false;
  let skipped = false;
  let youO = null;
  let you0 = null;
  let onWalk = false;
  let aimA = 0;
  let aimF = 1;
  let jolt = 0;
  let miss = null;
  const cam = follower();
  const fired = new Set();
  const once = (k, t0, t, fn) => {
    if (t >= t0 && !fired.has(k)) {
      fired.add(k);
      if (!skipped) fn();
    }
  };
  const sparks = [];
  const addSpark = (p) => sparks.length < 160 && sparks.push(p);

  // His clock holds still for the hit-stop on the catch.
  const hs = (t) => (t < S.CATCH ? t : t < S.CATCH + S.STOP ? S.CATCH : t - S.STOP);

  // The walkway (on the world's clock): home in the dark if it was out; away the moment he's on, slow at first; full once the round
  // has struck.
  function dxAt(w) {
    if (w < S.GO) return dx0 > 0 ? dx0 * (1 - soft(span(w, 1700, S.HOME))) : 0;
    // Away at once: eased up to a slow glide (50 a second), so the catch on the lens still happens in view.
    const s = (w - S.GO) / 1000;
    const base = 50 * (s - 0.5 * (1 - Math.exp(-s / 0.5)));
    const k = Math.max(0, w - W_IMPACT - 150) / 1000;
    return base + 650 * k * k;
  }

  // ---------- The light ----------
  // His lamps: on, then the breaker, a stutter, gone (workbench.js mixes its two light maps by this).
  const FLICK = [[0, 1], [70, 0.15], [150, 1], [200, 0.55], [260, 1], [380, 0.75], [430, 1]];
  const darkAt = (t) => {
    if (t < S.OUT) return 0;
    let k = 1;
    for (const [at, v] of FLICK) if (t - S.OUT >= at) k = v;
    return k;
  };
  // Your eyes: the lamps were bright, so the dark is total a moment, then shapes come up as you adjust.
  const eyesAt = (t) => (t < S.OUT ? 0 : 0.93 * ease(span(t, S.OUT, S.OUT + 450)) * (1 - soft(span(t, ...S.EYES))));
  const SHOTS = [S.SHOT1, S.SHOT2];
  // A round's flash, 0-1, its first 140 ms.
  const flashAt = (t) => SHOTS.reduce((m, s) => (t >= s && t < s + 140 ? Math.max(m, 1 - (t - s) / 140) : m), 0);

  const willO = (f, extra = {}) => ({ hero: HANDLER, color, x: 0, y: 0, f, vx: 0, ground: true, t: 0, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: true, small: false, giant: false, spin: 0, flash: 0, ...extra });
  const kneelPose = (k) => ({ ...stand(), hy: stand().hy + 8 * k, lean: 0.14 * k, feet: [{ x: 6, y: 0, ang: 0, st: true }, { x: mix(-5, -8, k), y: -k, ang: 1.1 * k, st: k < 0.5 }], face: 'focus' });
  const chainHand = (() => {
    const [cx] = pr(480, CHAIN, WALK.y - 30, -DZ + 3);
    return [(cx - KX) / BUFF, -30 / BUFF];
  })();
  // Swinging from the catch.
  const swing = (t) => {
    const k = (hs(t) - S.CATCH) / 1000;
    return k <= 0 ? 0 : side * 0.22 * Math.exp(-k * 1.8) * Math.cos(k * 6);
  };
  // His throwing hand (the free one, body units, facing right): from his hip back across him, then out left and low toward the
  // front of Greg, then back.
  const throwHand = (w) => {
    const wind = ease(span(w, S.THROW - 200, S.THROW));
    const out = ease(span(w, S.THROW, S.THROW + 140));
    const back = ease(span(w, S.THROW + 500, S.THROW + 900));
    const x = mix(mix(mix(-2, 6, wind), -17, out), -4, back);
    const y = mix(mix(mix(-14, -21, wind), -19, out), -12, back);
    return [x, y];
  };

  // William at world time w: where (x, y), and the paint. Drawn as he is: the hall's light falls on him (moonlit once the lights die).
  function willFig(w, now) {
    const tt = hs(w);
    if (tt < S.CATCH) {
      // Knocked off the edge, already over the drop, tipping back in slow motion; his far hand finds the remote at his belt, the near
      // one comes back for the lip. Ends exactly where the hang takes over, so the catch has no jump.
      const u = span(tt, ...S.TIP);
      const [hx, hy] = rot2(side * HOLD_X, HAND_UP, side * TILT);
      const [px, py] = rot2(0, 24, side * TILT);
      const x = mix(lip.x + side * 4, lip.x + hx - px, ease(u));
      const y = mix(lip.y - 6, lip.y + hy - py + 24, u * u) - Math.sin(Math.PI * u) * 12;
      const P = airPose(0.5 + 0.4 * u, 0);
      P.face = 'focus';
      const k = ease(span(tt, ...S.BELT));
      const grab = ease(span(tt, S.CATCH - 380, S.CATCH));
      const reach = [[mix(-10, 6, k), mix(-34, -14, k)], [mix(13, GRIP, grab), mix(-26, -HANG, grab)]];
      return {
        x, y,
        paint: (c) => {
          c.translate(0, -24);
          c.rotate(side * 0.5 * Math.sin(Math.PI * ease(u)) + side * TILT * ease(u));
          c.translate(0, 24);
          drawHero(c, { ...willO(-side), t: now, pose: P, reach });
        },
      };
    }
    if (w < S.CLIMB[0]) {
      // Caught on the lip by his forearm, the other hand on the remote; the lights go out over him.
      const P = { ...stand(), face: 'focus', feet: [{ x: 2, y: 1.5, ang: 0.25, st: false }, { x: -2.5, y: 2.5, ang: 0.1, st: false }] };
      return {
        x: lip.x, y: lip.y + 20,
        paint: (c) => {
          c.translate(0, -20);
          c.rotate(swing(w) + side * TILT);
          c.translate(side * HOLD_X, HAND_UP);
          drawHero(c, { ...willO(-side), t: now, pose: P, reach: [[6, -14], [GRIP, -HANG]] });
        },
      };
    }
    if (w < S.BOARD) {
      let x;
      let y;
      let f;
      let P;
      let reach;
      if (w < S.CLIMB[1] || w < wGo) {
        // Up over the lip: a knee onto it, the forearm pressing down, then up on his feet in a crouch, his first step coming.
        const u = span(w, ...S.CLIMB);
        f = -side;
        x = mix(lip.x + side * HOLD_X, top[0], ease(span(u, 0.35, 1)));
        y = mix(lip.y + HAND_UP, lip.y, ease(span(u, 0, 0.7)));
        const up = span(w, S.CLIMB[1], S.CLIMB[1] + 200);
        P = u < 1 ? airPose(0.2, 0.7 * Math.sin(Math.PI * u)) : { ...stand(), hy: stand().hy + 5 * (1 - up) };
        P.face = 'focus';
        // His hand stays where it's planted on the floor top until it's at his hip, then lets go.
        const hand = [((lip.x - side * 6 - x) * f) / BUFF, (lip.y - y) / BUFF];
        const off = span(hand[1], -14, -8);
        reach = [[6, -14], [mix(hand[0], 4, off), mix(hand[1], -13, off)]];
        if (u >= 1) {
          f = wRoute.at(0).dir;
          reach = undefined;
        }
      } else {
        // Along the floors and the jump to the walkway; its far end already moving under him as he lands.
        const r = wRoute.at(w - wGo);
        ({ x, y } = r);
        f = r.dir;
        P = r.air != null ? airPose(r.air, 0.3 * Math.sin(Math.PI * r.air)) : runPose(r.run);
      }
      return { x, y, paint: (c) => drawHero(c, { ...willO(f), t: now, pose: P, reach, ground: !P.air }) };
    }
    // On the walkway: down hard from the jump, one knee, his near hand up on the front chain; the free one throws the shield.
    const k = ease(span(w, S.CHAIN - 300, S.CHAIN + 300));
    const P = kneelPose(k);
    P.hy += 7 * (1 - ease(span(w, S.BOARD, S.BOARD + 320)));
    P.lean += Math.min(1, Math.max(0, w - S.GO) / 900) * 0.08;
    const free = w >= S.THROW - 200 ? throwHand(w) : [mix(-2, -4, k), mix(-14, -12, k)];
    const reach = [free, [mix(6, chainHand[0], k), mix(-12, chainHand[1], k)]];
    return { x: KX + dxAt(w), y: WALK.y, paint: (c) => drawHero(c, { ...willO(1), t: now, pose: P, reach }) };
  }
  // Greg at world time w: bounding up the bench and the stack behind him, the leap onto the walkway as it moves, growling at you.
  function gregFig(w, now) {
    if (w < gGo) return null;
    if (w < S.GREG[1]) {
      const r = gRoute.at(w - gGo);
      const frame = r.air != null ? 3 : Math.floor(now / 90) % 2;
      // The last leap lands on the walkway where it is by then.
      const lead = w - gGo >= gLast.t0 ? dxAt(w) * (r.air ?? 1) : 0;
      return { x: r.x + lead, y: r.y, a: span(w, gGo, gGo + 300), paint: (c) => Fx.drawHound(c, 0, 0, r.dir, frame, 0, Fx.GREG_SIZE) };
    }
    const growl = (w >= S.SHOT1 && w < S.SHOT1 + 500) || (w >= S.LASER2[0] && w < W_IMPACT + 400);
    return { x: GREG_ON + dxAt(w), y: WALK.y, a: 1, paint: (c) => Fx.drawHound(c, 0, 0, -1, growl ? 7 : 5, 0, Fx.GREG_SIZE) };
  }
  const drawFig = (g, d, a = 1) => {
    if (!d || a <= 0.01) return;
    g.save();
    g.globalAlpha = a;
    g.translate(d.x, d.y);
    d.paint(g);
    g.restore();
  };
  // Over your blind eyes: the two of them barely there, in their own colours, drawn together once so where they cross isn't doubled.
  function drawFaint(g, t, now) {
    const e = Math.min(1, eyesAt(t) / 0.93) * (1 - flashAt(t));
    if (e <= 0.01) return;
    const w = wt(t);
    const will = willFig(w, now);
    const greg = gregFig(w, now);
    shaded(g, will.x, will.y, 0, null, FAINT * e, (c) => {
      if (greg && Math.abs(greg.x - will.x) < SCR_W / 2 - 20) {
        c.save();
        c.globalAlpha = greg.a;
        c.translate(greg.x - will.x, greg.y - will.y);
        greg.paint(c);
        c.restore();
      }
      will.paint(c);
    });
  }

  // The floor under a point (the walkway where the room had it); none: the bench, the nearest spot on it.
  function floorUnder(x, y, walk = true) {
    const fl = PL.map((p, i) => (i === 6 ? { ...p, x: p.x + dx0 } : p)).filter((p, i) => walk || i !== 6).filter((p) => x >= p.x - 2 && x <= p.x + p.w + 2 && p.y >= y - 2);
    if (!fl.length) return { x: Math.max(BENCH.x + 14, Math.min(BENCH.x + BENCH.w - 14, x)), y: BENCH.y };
    return { x, y: fl.reduce((a, b) => (b.y < a.y ? b : a)).y };
  }
  // You: where the room had you, on your floor (Dec 7, Adrian: never floating); off the walkway onto the bench's end if you were on it
  // when it ended; then across to Area 18's spot.
  function youAt(t) {
    if (!you0) return null;
    if (cross && t >= S.MOVE) {
      const r = cross.at(t - S.MOVE);
      return { x: r.x, y: r.y, air: r.air != null && r.air < 1, airU: r.air, run: r.run, dir: r.dir, moving: t < S.ARRIVE };
    }
    if (!onWalk) return { x: you0.x, y: you0.y, air: false };
    const home = Math.max(300, S.HOME);
    const ride = you0.x + (dxAt(Math.min(t, home)) - dx0);
    const u = span(t, home, home + 520);
    if (u <= 0) return { x: ride, y: WALK.y, air: false };
    const to = [BENCH.x + BENCH.w - 24, BENCH.y];
    return { x: mix(ride, to[0], ease(u)), y: mix(WALK.y, to[1], u * u) - Math.sin(Math.PI * u) * 14, air: u < 1 };
  }
  const shieldX = (w) => SHX + dxAt(w);
  // Where the second round strikes: the lens, at Greg's chest, where the walkway is at the strike.
  const HIT_Y = WALK.y - 15;
  const hit2 = () => lensAt(shieldX(W_IMPACT), WALK.y, SH_H, -1, HIT_Y);
  // What your rifle hunts: the lip, then him on the run a beat behind (so the first round goes where he was), the walkway while you
  // work the bolt, then Greg.
  function aimTarget(t) {
    const w = wt(t);
    if (t < S.CLIMB[0]) return [lip.x, lip.y - 20];
    if (t < S.SHOT1 + 200) {
      const f = willFig(Math.max(S.CLIMB[0], w - 260), 0);
      return [f.x, f.y - 26];
    }
    if (t < S.LASER2[0] - 300) return [KX + dxAt(w) - 10, WALK.y - 30];
    if (t < S.SHOT2) return [GREG_ON + dxAt(w) - 2, HIT_Y];
    if (t < S.IMPACT) return hit2();
    // On them as they go, as far as you can follow; then where they went, far off past the open side.
    if (t < S.TRACK) return [Math.min(1400, GREG_ON + dxAt(w)), HIT_Y];
    return [1500, WALK.y - 50];
  }

  function sounds(t) {
    once('song', 0, t, () => (setSong('none'), play('drone')));
    once('belt', S.BELT[0], t, () => play('cloth'));
    once('click', S.CLICK, t, () => play('tick'));
    once('catch', S.CATCH, t, () => (play('heavyland'), play('grab'), Fx.addShake(3)));
    once('out', S.OUT, t, () => (play('breaker'), play('buzz'), Fx.addShake(2)));
    FLICK.forEach(([at, v], i) => v < 1 && once(`pop${i}`, S.OUT + at, t, () => play('bulb')));
    once('heart', S.OUT + 700, t, () => play('heartbeat'));
    if (dx0 > 0) {
      once('home0', 1700, t, () => (play('chain'), play('motor')));
      once('home1', S.HOME, t, () => (play('clank'), Fx.addShake(1.5)));
    }
    once('climb0', S.CLIMB[0], t, () => play('grab'));
    once('climb1', S.CLIMB[1], t, () => play('cloth'));
    S.STEPS.forEach((s, i) => once(`step${i}`, s, t, () => play('step')));
    once('hop', S.HOP, t, () => play('hop'));
    once('las1', S.LASER1[0], t, () => play('laseron'));
    once('shot1', S.SHOT1, t, () => {
      play(youO?.gun === SNIPER_GUN ? 'rifle' : 'shot');
      play('ricochet');
      jolt = 1;
      Fx.addShake(1.4);
      const me = youAt(S.SHOT1);
      if (me) addSpark({ x: me.x + aimF * 8, y: me.y - 30, vx: -aimF * rand(0.8, 1.4), vy: -rand(2, 2.8), life: 34, max: 34, brass: true, floor: me.y });
    });
    once('board', S.BOARD, t, () => play('thud'));
    once('go', S.GO, t, () => (play('motor'), play('chain'), Fx.addShake(1.5)));
    [0, 90, 180].forEach((d, i) => once(`claw${i}`, S.GREG[0] + d, t, () => play('step')));
    once('greg', S.GREG[1], t, () => (play('thud'), play('growl')));
    once('chain', S.CHAIN, t, () => play('chain'));
    // The rifle's bolt, worked as it pulls away.
    if (youO?.gun === SNIPER_GUN) {
      once('bb', S.RELOAD[0] + 150, t, () => play('boltback'));
      once('br', S.RELOAD[0] + 400, t, () => play('roundin'));
      once('bs', S.RELOAD[0] + 650, t, () => play('boltshut'));
    }
    once('case', S.SHOT1 + 420, t, () => play('casing'));
    once('las2', S.LASER2[0], t, () => play('laseron'));
    once('throw', S.THROW, t, () => play('cloth'));
    once('land', S.LAND, t, () => (play('clank'), play('hum')));
    once('shot2', S.SHOT2, t, () => {
      play(youO?.gun === SNIPER_GUN ? 'rifle' : 'shot');
      jolt = 1;
      Fx.addShake(1.2);
    });
    once('fly', S.SHOT2 + 160, t, () => play('whoosh'));
    once('impact', S.IMPACT, t, () => {
      play('ricochet');
      play('clank');
      Fx.addShake(2.4);
      const [hx, hy] = hit2();
      for (let n = 0; n < 16; n++) addSpark({ x: hx, y: hy, vx: -rand(0.6, 3), vy: rand(-2.2, 1), life: 28, max: 28 });
    });
    once('away', S.IMPACT + 300, t, () => (play('motor'), play('wind')));
    once('gone', S.IMPACT + 900, t, () => play('whoosh'));
    if (youO?.gun === SNIPER_GUN) {
      once('bb2', S.RELOAD2[0] + 150, t, () => play('boltback'));
      once('br2', S.RELOAD2[0] + 400, t, () => play('roundin'));
      once('bs2', S.RELOAD2[0] + 650, t, () => play('boltshut'));
    }
    // Your boots across, a hop and a landing where the floors change.
    if (cross) {
      const last = cross.segs[cross.segs.length - 1];
      cross.segs.forEach((q, i) => {
        if (q.jump) {
          once(`xh${i}`, S.MOVE + q.t0, t, () => play('hop'));
          once(`xl${i}`, S.MOVE + q.t0 + q.len, t, () => play('step'));
        } else for (let k = 0; k < Math.floor(q.len / 150); k++) once(`xs${i}.${k}`, S.MOVE + q.t0 + 75 + k * 150, t, () => play('step'));
      });
      once('xend', S.MOVE + last.t0 + last.len, t, () => play('cloth'));
    }
    once('aim3', S.AIM3[0], t, () => play('cloth'));
  }

  function tick(t, dt) {
    setBenchDark(darkAt(t));
    const stop = t >= S.CATCH && t < S.CATCH + S.STOP;
    const slow = t < S.OUT ? 0.4 : mix(0.4, 1, span(t, S.OUT, S.OUT + 500));
    const k = stop ? 0 : (dt / 16.7) * slow * rateAt(t);
    for (const p of sparks) {
      if (p.floor != null && p.y >= p.floor - 1 && p.vy > 0) {
        p.vy *= -0.3;
        p.vx *= 0.5;
      }
      p.vy += 0.16 * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.life -= k;
    }
    for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1);
    // Grit off the lip where his arm slams onto it.
    once('grit', S.CATCH, t, () => {
      for (let n = 0; n < 12; n++) addSpark({ x: lip.x + rand(-4, 4), y: lip.y, vx: rand(-1.5, 1.5) + side, vy: rand(-1.8, 0.2), life: 30, max: 30 });
    });
    // Your aim follows its target, a little behind, like a man hunting a sound; steadier on Greg.
    const me = youAt(t);
    if (me?.moving) {
      aimF = me.dir;
      aimA += (0 - aimA) * Math.min(1, dt / 200);
    } else if (me && t >= S.AIM[0]) {
      const [tx, ty] = aimTarget(t);
      const sx = me.x;
      const sy = me.y - 28.5;
      aimF = Math.sign(tx - sx) || aimF;
      const want = Math.atan2(ty - sy, Math.abs(tx - sx));
      aimA += (want - aimA) * Math.min(1, dt / (t >= S.LASER2[0] ? 140 : 260));
      // Where the first round goes: the dot, where he was.
      if (!miss && t >= S.SHOT1) miss = dotAt(me, t);
    }
    jolt = Math.max(0, jolt - dt / 160);
  }

  // ---------- Drawing ----------
  const muzzle = (me) => {
    const sx = me.x + aimF * 1.75;
    const sy = me.y - 28.5;
    return [sx + aimF * Math.cos(aimA) * 28, sy + Math.sin(aimA) * 28];
  };
  // The laser's dot: along the barrel as far as what it's on.
  function dotAt(me, t) {
    const [mx, my] = muzzle(me);
    const [tx, ty] = aimTarget(t);
    const d = Math.hypot(tx - mx, ty - my);
    return [mx + aimF * Math.cos(aimA) * d, my + Math.sin(aimA) * d];
  }
  // Working the bolt: 0-1-0 over the reload; the rifle dips and the near hand goes back to the bolt and home.
  const boltAt = (t) => Math.sin(Math.PI * span(t, S.RELOAD[0] + 100, S.RELOAD[0] + 700)) + Math.sin(Math.PI * span(t, S.RELOAD2[0] + 100, S.RELOAD2[0] + 700));
  const dipAt = (t) => Math.sin(Math.PI * span(t, ...S.RELOAD)) + Math.sin(Math.PI * span(t, ...S.RELOAD2));
  const youArgs = (t) => {
    const me = youAt(t);
    if (me?.moving) {
      // Across: running, the rifle at the shoulder; a jump where the floors change.
      const P = me.airU != null ? airPose(me.airU, 0.3 * Math.sin(Math.PI * me.airU)) : runPose(me.run);
      return { f: me.dir, P: { ...P, face: 'cold' }, reach: lowReach(0, 0), aim: 0, gun: youO.gun ?? PISTOL, face: 'cold' };
    }
    const up = ease(span(t, ...S.AIM)) * (1 - ease(span(t, S.MOVE - 350, S.MOVE))) + ease(span(t, ...S.AIM3)) * (1 - ease(span(t, ...S.LOWER)));
    const kick = jolt * 0.14;
    const dip = 0.16 * dipAt(t);
    const b = boltAt(t);
    // Breathing slowly, weight settling back a touch on each recoil.
    const P = stand(0.5 + 0.5 * Math.sin(t / 820));
    const a = mix(0, aimA - kick + dip, up);
    const reach = lowReach(a, up);
    reach[1] = [reach[1][0] - 7 * b, reach[1][1] - 3.5 * b];
    return { f: aimF, P: { ...P, lean: P.lean - 0.05 * jolt, face: 'cold' }, reach, aim: a, gun: youO.gun ?? PISTOL, face: 'cold' };
  };
  // Your eyes in the dark: black over everything that gives no light, thinned by each flash.
  function drawEyes(g, t, v) {
    const a = eyesAt(t) * (1 - 0.9 * flashAt(t));
    if (a <= 0.003) return;
    g.globalAlpha = a;
    g.fillStyle = '#020306';
    g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
    g.globalAlpha = 1;
  }
  // The laser: only where dust catches it, a faint red line, a few motes along it, the dot trembling a hair with your breath.
  function drawLaser(g, t, now, me) {
    const on = [S.LASER1, S.LASER2].reduce((m, [a, b]) => Math.max(m, ease(span(t, a, a + 200)) * (t < b ? 1 : 0)), 0);
    if (on <= 0.01) return;
    const [mx, my] = muzzle(me);
    const d0 = dotAt(me, t);
    const dot = [d0[0] + Math.sin(now / 310) * 0.35 + Math.sin(now / 133) * 0.15, d0[1] + Math.cos(now / 270) * 0.45];
    g.save();
    g.lineCap = 'round';
    g.globalAlpha = on;
    for (const [w, col] of [[2.6, 'rgba(255,60,60,.07)'], [0.7, 'rgba(255,90,90,.38)']]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(dot[0], dot[1]);
      g.stroke();
    }
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgb(255,110,90)';
    for (let i = 0; i < 9; i++) {
      const u = (i * 0.1375 + now / (5200 + (i % 3) * 1300)) % 1;
      g.globalAlpha = 0.5 * on * (0.5 + 0.5 * Math.sin(now / 170 + i * 2.3));
      g.fillRect(mix(mx, dot[0], u) - 0.5, mix(my, dot[1], u) + Math.sin(now / 900 + i) * 0.6 - 0.5, 1, 1);
    }
    stampRed(g, dot[0], dot[1], 6, 0.5 * on);
    g.globalAlpha = 0.95 * on;
    g.fillStyle = '#ffb4a0';
    g.fillRect(dot[0] - 0.9, dot[1] - 0.9, 1.8, 1.8);
    g.restore();
    g.globalAlpha = 1;
  }
  // The second round in flight: real time across the slow motion, a bright slug with a short streak and a thin wake behind it.
  const bulletAt = (t, me) => {
    const [mx, my] = muzzle(me);
    const [hx, hy] = hit2();
    const u = span(t, S.SHOT2, S.IMPACT);
    return [mix(mx, hx, u), mix(my, hy, u), Math.atan2(hy - my, hx - mx), [mx, my]];
  };
  // Your rounds: the muzzle and its light thrown across the hall, the first one's tracer to where he was, the second in flight, its
  // strike gold off the lens, sparks, the case.
  function drawFire(g, t, me) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    SHOTS.forEach((s) => {
      const age = t - s;
      if (age < 0 || !me || age >= 140) return;
      const [mx, my] = muzzle(me);
      const f = 1 - age / 140;
      // The flash lights the hall for a blink: a wide warm wash out from the gun.
      stampGlow(g, mx, my, 620, 0.32 * f);
      stampGlow(g, mx, my, 22, 0.6 * f);
      g.globalAlpha = f;
      g.strokeStyle = '#fff1c8';
      g.lineWidth = 2.2 * f;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(mx + aimF * Math.cos(aimA) * 11 * f, my + Math.sin(aimA) * 11 * f);
      g.stroke();
    });
    // The miss: a tracer that's gone where it hits, a little light there.
    const a1 = t - S.SHOT1;
    if (me && miss && a1 >= 0 && a1 < 120) {
      const [mx, my] = muzzle(me);
      g.globalAlpha = 0.8 * (1 - a1 / 120);
      g.strokeStyle = '#fff1c8';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(miss[0], miss[1]);
      g.stroke();
      stampGlow(g, miss[0], miss[1], 10, 0.7 * (1 - a1 / 120));
    }
    if (me && t >= S.SHOT2 && t < S.IMPACT) {
      const [bx, by, ang, m0] = bulletAt(t, me);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const wake = Math.min(70, Math.hypot(bx - m0[0], by - m0[1]));
      g.globalAlpha = 0.22;
      g.strokeStyle = '#fff1c8';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(bx - ca * wake, by - sa * wake);
      g.lineTo(bx, by);
      g.stroke();
      g.globalAlpha = 0.9;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(bx - ca * 9, by - sa * 9);
      g.lineTo(bx, by);
      g.stroke();
      stampGlow(g, bx, by, 7, 0.7);
    }
    // The strike: gold off the lens, a ring that opens and fades, riding with the walkway.
    const ai = t - S.IMPACT;
    if (ai >= 0 && ai < 900) {
      const w = wt(t);
      const [hx, hy] = lensAt(shieldX(w), WALK.y, SH_H, -1, HIT_Y);
      const f = 1 - ai / 900;
      stampGlow(g, hx, hy, 18 + 30 * (1 - f), 0.85 * f);
      g.globalAlpha = 0.45 * f;
      g.strokeStyle = '#ffe6b0';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(hx, hy, 3 + 9 * (1 - f), 6 + 20 * (1 - f), 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
    g.globalAlpha = 1;
    for (const p of sparks) {
      const f = p.life / p.max;
      if (p.brass) {
        g.globalAlpha = Math.min(1, f * 4);
        g.fillStyle = '#c9a24a';
        g.fillRect(p.x - 1.4, p.y - 0.7, 2.8, 1.4);
        continue;
      }
      g.globalAlpha = Math.min(1, f * 1.6);
      g.fillStyle = f > 0.6 ? '#fff4d4' : '#ffb32e';
      g.fillRect(p.x - 1.1, p.y - 1.1, 2.2, 2.2);
    }
    g.globalAlpha = 1;
  }
  // The shield: the puck out of his hand, turning over in a low arc to the walkway in front of Greg, then open fast (three times its
  // usual speed); riding with the walkway.
  const OPEN_K = 2.9;
  function drawThrown(g, t, now) {
    const w = wt(t);
    if (w < S.THROW + 60) return;
    if (w < S.LAND) {
      const u = span(w, S.THROW + 60, S.LAND);
      const [hx, hy] = throwHand(S.THROW + 60);
      const x0 = KX + dxAt(w) + hx * BUFF;
      const y0 = WALK.y + hy * BUFF;
      const x1 = shieldX(w);
      drawPuck(g, mix(x0, x1, u), mix(y0, WALK.y - 2.6, u) - Math.sin(Math.PI * u) * 10, u * 9, 0, 0, 0, now);
      return;
    }
    const ping = t >= S.IMPACT ? Math.max(0, 1 - (t - S.IMPACT) / 800) : 0;
    drawShield(g, { x: shieldX(w), z: WALK.y, h: SH_H, face: -1, tl: (w - S.LAND) * OPEN_K, clock: now, hit: t >= S.IMPACT ? hit2().map((v, i) => (i ? v : v + dxAt(w) - dxAt(W_IMPACT))) : null, ping });
  }

  return {
    // The page knows to listen for K while this plays.
    escape: true,
    tick(now) {
      // Dev stills: `&esc=ms` starts it that far in; `&hold` keeps it there.
      const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
      start ??= now - (Number(q?.get('esc')) || 0);
      if (q?.has('hold') && q.has('esc')) start = now - Number(q.get('esc'));
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      sounds(t);
      tick(t, dt);
      if (t >= S.DONE && !ended) {
        ended = true;
        end();
      }
    },
    done: () => ended,
    skip(now) {
      skipped = true;
      start = Math.min(start ?? now, now - S.DONE + 30);
      sparks.length = 0;
      setBenchDark(1);
      setSong('none');
    },
    walkDx: (now) => (start === null ? null : dxAt(wt(now - start))),
    // In the hall's own light (moonlit once it's dark): the shield, Greg, him, you with the rifle.
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      const w = wt(t);
      drawThrown(g, t, now);
      const greg = gregFig(w, now);
      drawFig(g, greg, greg?.a);
      drawFig(g, willFig(w, now));
      // The remote's gold lamp blinking at his belt.
      if (t >= S.CLICK && t < S.CLICK + 420 && Math.floor((t - S.CLICK) / 70) % 2 === 0) {
        const f = willFig(w, now);
        g.fillStyle = '#ffd66b';
        g.fillRect(f.x - side * 6 * BUFF - 1.5, f.y - 15.5, 3, 3);
      }
      const me = youAt(t);
      if (!me || !youO || t < S.AIM[0]) return;
      sniperFig(g, me.x, me.y, youArgs(t), now);
    },
    // The room draws you where you stood, unless you rode the walkway, or once you raise the rifle.
    hero(g, o, id, now) {
      if (id !== you) return false;
      // Always the rifle here, whatever you fought him with (Adrian, Dec 8).
      youO = { ...o, gun: SNIPER_GUN };
      if (!you0) {
        you0 = floorUnder(o.x, o.y);
        onWalk = you0.y === WALK.y && you0.x >= WALK.x + dx0 - 4 && you0.x <= WALK.x + WALK.w + dx0 + 4;
        setCross(onWalk ? { x: BENCH.x + BENCH.w - 24, y: BENCH.y } : you0);
      }
      if (start === null) return false;
      const t = now - start;
      if (t >= S.AIM[0]) return true;
      const me = youAt(t);
      stampHero(g, { ...youO, x: me.x, y: me.y, ground: !me.air, vx: 0, vy: 0, label: '', alpha: 1, flash: 0, throwing: 0, t: now });
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const t = now - start;
      drawEyes(g, t, view);
      drawFaint(g, t, now);
      const me = youAt(t);
      if (me && t >= S.AIM[0]) drawLaser(g, t, now, me);
      drawFire(g, t, me);
    },
    camera(now, v) {
      view = v;
      if (start === null) return null;
      const t = now - start;
      const w = wt(t);
      const dt = Math.min(50, now - (camLast || now));
      camLast = now;
      const me = youAt(t) ?? { x: 400, y: BENCH.y };
      let goal;
      let tau = 1200;
      let hand = 0;
      if (t < S.OUT + 300) {
        // 1 Close on the edge, a touch of roll, a slow push as he goes over and the lights die on him.
        goal = { x: lip.x - side * 6, y: lip.y + 6, z: mix(1.7, 1.85, span(t, 0, S.CATCH)), roll: side * 0.022 };
        tau = 600;
        hand = 0.5;
      } else if (t < S.BOARD + 700) {
        // 2 In the dark, with him: up off the lip, across (your laser after him, the flash of the miss), the jump, the walkway going.
        const f = willFig(w, 0);
        goal = { x: mix(f.x, KX + 40 + dxAt(w), 0.4), y: mix(f.y - 20, WALK.y, 0.45), z: 1.35 };
        tau = 1100;
        hand = 0.2;
      } else if (t < S.SHOT2) {
        // 3 Back across to you working the bolt, then in close as you settle on him.
        goal = { x: me.x + aimF * 46, y: me.y - 36, z: mix(1.35, 1.8, ease(span(t, S.LASER2[0] - 300, S.SHOT2))) };
        tau = 1500;
      } else if (t < S.SHOT2 + S.BT * 0.45) {
        // 4 With the round out of the gun, a little behind it.
        const [bx, by] = bulletAt(t, me);
        goal = { x: bx - aimF * 30, y: by, z: 1.65 };
        tau = 380;
      } else if (t < S.BACK) {
        // 5 Out wide on the strike, you and them in one frame: Greg, the lens just open in front of him, William on the chain; then held
        // there as they go.
        const [hx, hy] = hit2();
        goal = { x: mix(hx + 30, me.x, 0.15), y: mix(hy - 10, me.y - 34, 0.5), z: 1.12 };
        tau = 650;
      } else if (t < S.AIM3[0]) {
        // 6 Back to you, working the bolt, then with you across the hall.
        goal = { x: me.x + (me.dir ?? aimF) * 50, y: me.y - 40, z: 1.4 };
        tau = 1700;
      } else {
        // 7 Out to the fight's own frame as you aim after them (the room holds a zoom of 1 to its view): Area 18 starts on it.
        goal = { x: SPAWN[0] + 120, y: me.y - 120, z: mix(1.4, 1, ease(span(t, S.AIM3[0], S.LOWER[0]))) };
        tau = 1200;
      }
      const c = cam(goal, tau, dt);
      // The last beat lands exactly on the fight's frame (zoom 1; the page holds it to the view), where the road picks up.
      c.z = mix(c.z, 1, ease(span(t, S.DONE - 900, S.DONE - 100)));
      // Hand-held only in the action; a knock with each round.
      const hx = hand * (Math.sin(t / 730) * 1.4 + Math.sin(t / 1130 + 1) * 0.9) + jolt * 2.2 * Math.sin(t / 23);
      const hy = hand * (Math.sin(t / 910 + 2) * 1.1 + Math.sin(t / 1370) * 0.7) + jolt * 1.4;
      return { x: c.x + hx, y: c.y + hy, z: c.z, roll: c.roll };
    },
    bars(now) {
      return start === null ? 0 : ease(span(now - start, 0, S.BARS_IN)) * (1 - ease(span(now - start, S.LOWER[0], S.DONE - 150)));
    },
    // The lens: cool night grade and vignette easing in, heavier once the lights are out; grain; the fade.
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      const inn = ease(span(t, 0, S.BARS_IN));
      const night = darkAt(t);
      const off = 1 - ease(span(t, S.AIM3[0], S.DONE - 200));
      drawLens(g, v, now, { grade: '#d4dcea', gradeA: inn * 0.9 * off, vignette: inn * (0.05 + 0.15 * night) * off, grain: 0 });
    },
    gone: () => false,
    // Where you are at a time (the test: you end on Area 18's spot, on a floor).
    youAt: (now) => (start === null ? null : youAt(now - start)),
  };
}
// The view the page last gave the camera (front's black covers it).
let view = { l: -100, t: -100, w: 1200, h: 700 };
