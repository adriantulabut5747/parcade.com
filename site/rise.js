// Area 6, Ken's entrance "Second Swing" (Nov 21, Adrian: show that he swings, nets people and is quick; a movie: smooth, camera moves,
// shakes, effects, lighting, professional, not overdone; the same every time). On Ken's Rise (kenrise.js), lit by its sun (`riseSun`,
// larchfall.js `litHero`). Second pass, Nov 21 (Adrian): the rifle's laser whenever it's aimed; after his skid a held talk ("Stay down." /
// "Make me.", his and mine picked line by line). Third pass, Nov 23 (Adrian): connected to Area 5 ("one place"): you come in off
// Larchfall's last island, which stands in the same river left of the Rise (larchmap.js `RISE_DX`, kenrise.js `bakeRiseWest` draws it
// past the arena's edge), walking quickly, never running; a long jump across onto the left crag, then the far drop to the bottom shelf
// (a safety roll there was cut, Adrian, Nov 23, later); the swing, the shot and the net as before; after the talk he grapples up onto his crag with his cut line and you
// back flip up onto yours and set; his card is new (his pick of three, "Silhouette": the frame dark but the sunrise behind him, Ken in
// black with a gold rim, KEN beside him). The mooring post and the manga panels are gone.
// Fourth pass, Nov 29 (Adrian: the walk in was unnatural; slower, peaceful, a normal walk, less moves, him travelling): no hurry, no
// flip, no far drop. Over this list's older timings:
//  0-3.5 s   a slow walk across the island; he stops and looks up at the sunrise, the camera opening out to it.
//  5-9 s     on to the island's end, one plain jump across, a soft landing, the same slow walk along the crag.
//  9-12 s    two small steps down (the shelf, then the floor) to YOU_X.
//  then the old film moved on by D: Ken over the right crag, the swing, the shot, the net, his skid, the bolt, the talk.
//  after it  he runs out from under his stone, whirls the cut line, throws it into the pine on his crag and is pulled up onto it; you
//            back flip up onto the left crag's top and set; the push in on him, brim down; held: the card; wide for the face-off.
// It leaves the cut line under the pulley and the net round the post (kenrise.js `setRiseFilm`), so the fight shows them. Every timing,
// pose, shot and effect mine, unseen by Adrian.
// Fifth pass, Dec 6 (Adrian: "revamp it: audio, better animations, colder dialogue, better movement, more realism"; then "same as it is,
// fix it, the net still doesn't land, good music, I like the western standoff vibe, that environment and music"; the talk his pick
// "the number"). The way in and the swing kept. Now: the net is seen flying over you into the antler post and wrapping it (the camera
// holds all three), handed off to the fight's net with no pop; your bolt's first click is his cue, he runs, throws his line into the pine
// from the air and goes up the face hand over hand; your rifle comes back on him as he climbs straight into the sunrise and the glare
// takes the shot (why you don't shoot); you turn and take your own crag with two real jumps (no back flip), walk to your spot, turn slowly
// to face him. The standoff: wide over the river, a hawk, dust and needles on the wind, one still two-shot held through the talk as subtitles ("Ken.
// Number twenty." / "Who sent you?" / "Doesn't matter."), in on him with his line's weighted end swinging from his hand, the card. Its
// own music (audio.js `kenrise`, "Dawn Standoff"), slowed with the slow motion, into his fight's (`kenfight`) on the card's slam; boots on
// grit, the river, the wind, the rope; the lens (filmfx.js) warm for the dawn. Every timing, shot and note mine, unseen by Adrian.
// Dec 9 (Adrian, "Straight on"): no walk; from Area 5's last frame, a run, the rifle up, the leap (OPEN). On "Make me." your shot and his
// lean back under it (`DODGE`). docs/campaign.md "Dec 9: the intro straight on from Area 5".
import { play as sound, setSong, setSongLevel, setMusicRate } from './audio.js';
import { SNIPER_GUN, TRAPPER, MAPS, KEN_RISE } from './sim.js';
import { stand, airPose, walkPose, runPose, STRIDE } from './sniper.js';
import { hero } from './climb.js';
import { kenBody } from './ken.js';
import { mixPose, rifleHold, boltAt, muzzleOf, ST, KIT, MUZ_L } from './lastcall.js';
import { litHero } from './larchfall.js';
import { GOAL as LF_GOAL, RISE_DX } from './larchmap.js';
import { riseSun, riseSunPos, setRiseFilm, bakeRiseWest, drawRiseLive, wrappedNet, gust, WEST_L, WEST_T, WEST_R, RISE_SHADE, PULLEY, POST, CLIFF_L, CLIFF_R, riseX as X, squeezed } from './kenrise.js';
import { SHAKE_ROOM } from './art.js';
import { LIST, listNo } from './scene.js';
import { canvas, glow, light, oval, TAU, PHONE } from './paint.js';
import { drawLens } from './filmfx.js';
import { drawSubtitle } from './rescue.js';
import { readMs } from './film.js';

// Dev: `?campaign=1&ken=1&at=ms&hold=1` starts the intro at that film moment (quiet before it, the talk and card skipped if past) and
// holds it there. `&card=1` with hold shows the card frozen at its full show.
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.has('ken') && p.has('at') ? { at: Number(p.get('at')) || 0, hold: p.has('hold'), card: p.has('card') } : null;
  } catch {
    return null;
  }
})();
let quiet = false;
const play = (name) => quiet || sound(name);

const PI = Math.PI;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const lerpP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];

// ---------- The clock ----------
// Film ms (`t`, what's on screen; it stands still while the talk and the card hold) and story ms (what moves): the slow motion is the
// story clock running at RATE through SLOW, eased in and out over RAMP. Everything physical runs on the story clock.
// Dec 6 (Adrian: two mountain cliffs, the left one where you jump from; land, one knee, walk on with the rifle already up): the walk is
// on the left cliff's top (kenrise.js `CLIFF_L`), Larchfall's last island below behind you; the stop for the sunrise; at the lip the
// rifle off your back; off the lip onto the left crag's top, down on one knee; up, along it, a step down to its shelf, down to the floor.
// One slow walking speed (world units a ms), the beats worked out from the distances so the feet never slide.
// Nov 23, later (Adrian: too close to where he lands): YOU_X 252; his skid stops at 519.
// Dec 6, later: every spot on the Rise below is in its old numbers, squeezed with it (kenrise.js `riseX`, imported as X).
const YOU_X = X(252);
const CL_Y = CLIFF_L.y;
// Dec 9 (Adrian: the walk in was boring and didn't follow on from Area 5; his pick "Straight on"): the film starts where Larchfall's road
// ends (its goal), from the road's own frame (`setKenFrom`, client.js), already running: the rifle off your back on the last steps, the
// running leap off the lip. The walk, the stop for the sunrise and the gather are gone. RUN_X0 is the goal, so later timings stay fixed.
const RUN_X0 = LF_GOAL.x - RISE_DX;
const YRUN = 0.195;
const TAKE_X = CLIFF_L.x1 - 16;
// Along the crag after the knee, rifle up: a purposeful walk, not a stroll.
const STALK = 0.07;
let FROM = null;
export const setKenFrom = (h) => (FROM = h);
const LAND_X = X(104);
const EDGE_X = X(196);
const SHELF_X = X(222);
const SHELF_Y = 345;
const CALM = 0.046;
const READY_A = 0.32;
const READY_K = 0.6;
// The game's own gravity and jump (sim.js), per ms.
const GR = 0.00072;
const V1 = 0.48;
// Off the lip: a spring up and out across the gap, down onto the crag's top (Dec 6, later: the cliff is Larchfall's last island now, a
// little over the crags, so the way in goes down).
const LEAP_V = 0.35;
const LEAP_MS = (LEAP_V + Math.sqrt(LEAP_V * LEAP_V + 4 * GR * (270 - CL_Y))) / (2 * GR);
const OPEN = (() => {
  const o = { WALK0: 0 };
  o.DRAW = (TAKE_X - 70 - RUN_X0) / YRUN;
  o.LEAP = (TAKE_X - RUN_X0) / YRUN;
  o.LAND = o.LEAP + LEAP_MS;
  o.KNEE = o.LAND + 560;
  o.RISE = o.KNEE + 520;
  o.EDGE = o.RISE + (EDGE_X - LAND_X) / STALK;
  o.LAND_A = o.EDGE + 380;
  o.STEP2 = o.LAND_A + 320;
  o.LAND1 = o.STEP2 + 480;
  o.UP = o.LAND1 + 360;
  o.STOP = o.UP + 300;
  for (const k in o) o[k] = Math.round(o[k]);
  return o;
})();
// Everything after the way in, moved on by how much longer it is than the old one (which stopped at 7100).
const D = OPEN.STOP - 7100;
// The story clock is worked out this far (film ms); past it, it runs 1:1. RISE_MS, the film's end, comes from the timings below.
const WARP_N = 60000;
// Dec 6: 900 later than before, for Ken's drop off the right cliff.
const SLOW = [10350 + D, 12400 + D];
const RAMP = 260;
const RATE = 0.2;
const rateAt = (t) => (t < SLOW[0] || t > SLOW[1] + RAMP ? 1 : t < SLOW[0] + RAMP ? mix(1, RATE, ease((t - SLOW[0]) / RAMP)) : t < SLOW[1] ? RATE : mix(RATE, 1, ease((t - SLOW[1]) / RAMP)));
const WARP = (() => {
  const w = new Float64Array(WARP_N + 2);
  for (let i = 1; i < w.length; i++) w[i] = w[i - 1] + rateAt(i - 0.5);
  return w;
})();
const story = (t) => (t <= 0 ? t : t >= WARP_N ? WARP[WARP_N] + (t - WARP_N) : mix(WARP[Math.floor(t)], WARP[Math.floor(t) + 1], t - Math.floor(t)));
const wallOf = (s) => {
  let i = 0;
  while (i < WARP_N && WARP[i] < s) i++;
  return i;
};

// ---------- The swing ----------
// The derrick's line from its pulley to his fist, R long; he crouches on the right crag's edge with it, drops, and swings left at you on a
// real pendulum (gravity G); your round cuts it CUT_L under the pulley when it passes CUT_A, and he flies on, lands, skids.
const A = { x: X(PULLEY.x), y: PULLEY.y };
const R = 334;
const FEET = 44;
const G = 1400;
const GRIP0 = [X(808), 233];
const TH0 = Math.atan2(GRIP0[0] - A.x, GRIP0[1] - A.y);
const CUT_A = 0.34;
export const CUT_L = 118;
const FLOOR = 420;
const DEC = 2300;
const K_DROP = 10100 + D;
const SWING = (() => {
  const th = [TH0];
  const om = [-0.35];
  const k = G / R;
  while (th[th.length - 1] > CUT_A && th.length < 4000) {
    const i = th.length - 1;
    const o = om[i] - k * Math.sin(th[i]) * 0.001;
    om.push(o);
    th.push(th[i] + o * 0.001);
  }
  return { th, om, ms: th.length - 1 };
})();
const S_DROP = story(K_DROP);
const S_CUT = S_DROP + SWING.ms;
export const CUT_WALL = wallOf(S_CUT);
const gripAt = (th) => [A.x + Math.sin(th) * R, A.y + Math.cos(th) * R];
const FLY = (() => {
  const th = CUT_A;
  const w = SWING.om[SWING.ms];
  const L = R + FEET;
  const x0 = A.x + Math.sin(th) * L;
  const y0 = A.y + Math.cos(th) * L;
  const vx = L * w * Math.cos(th);
  const vy = -L * w * Math.sin(th);
  const tl = (-vy + Math.sqrt(vy * vy + 2 * G * (FLOOR - y0))) / G;
  const xl = x0 + vx * tl;
  const ts = -vx / DEC;
  return { x0, y0, vx, vy, tl, xl, ts, xs: xl + vx * ts + 0.5 * DEC * ts * ts };
})();
const S_LAND = S_CUT + FLY.tl * 1000;
export const LAND_WALL = wallOf(S_LAND);
// The net: thrown as the line goes, wild, up and over you to the antler post on the left crag; it wraps there.
const S_NET = S_CUT + 40;
// Dec 6: quicker (was 1250), so it's into the post while you're still on him, and seen landing.
const NET_MS = 560;
const WRAP_MS = 560;
const NET_FROM = gripAt(CUT_A);
const NET_TO = [X(POST.x + 2), POST.top + 58];
export const WRAP_WALL = wallOf(S_NET + NET_MS);
const NET_WALL = wallOf(S_NET);

// ---------- Where everyone goes (film ms) ----------
// Ken: out to the right cliff's lip, off it, down onto his crag (KTOP), up, the stake's line, to the edge.
const K_CLIFF = [CLIFF_R.x0 + 14, CLIFF_R.y];
const K_LEAP_V = 0.15;
const K_FALL = (K_LEAP_V + Math.sqrt(K_LEAP_V * K_LEAP_V + 4 * GR * (270 - CLIFF_R.y))) / (2 * GR);
const AFTER = { KUP: 7300, KLEAP: 7900 };
AFTER.KTOP = Math.round(AFTER.KLEAP + K_FALL);
Object.assign(AFTER, { KSTAKE: AFTER.KTOP + 320, KTAKE: AFTER.KTOP + 520, KEDGE: AFTER.KTOP + 920 });
for (const k in AFTER) AFTER[k] += D;
const K_SPOT = X(825);
const Y_SPOT = X(205);
const CRAG_Y = 270;
const STAKE = [X(884), 246];
// The pine on his crag his line bites into (kenrise.js stands it behind the right crag's top).
const ANCH = [X(897), 140];
// Dec 6: after the landing everything runs off GO, the moment the net hits the post and your bolt's first click. His run (world units a
// ms, eased off the mark over RUN_ACC), the jump onto his crag's shelf (the game's own jump: 75 up in HOP_MS), the climb; your two jumps
// up your crag, shelf then top.
const RUN_V = 0.34;
const RUN_ACC = 160;
const K_RUN_TO = X(712);
const SHELF_K = [X(760), 345];
const K_LIP = [X(788), CRAG_Y + 6];
const K_TOP = X(795);
const HOP_MS = 417;
const faceAt = (e) => [mix(SHELF_K[0], K_LIP[0], e), mix(SHELF_K[1], K_LIP[1], e)];
// His head as he hangs on the face (leaning back 0.32 about his waist).
const CLIMB_P = [faceAt(1 / 3)[0] - 6, faceAt(1 / 3)[1] - 41];
const YH = [[X(240), FLOOR]];
const ESC = (() => {
  // Dec 6 (Adrian): the old two lines back, held once the net has wrapped the post; then the bolt and he runs.
  const TAUNT = WRAP_WALL + WRAP_MS + 100;
  // Dec 9 (Adrian): on "Make me." you shoot him and he leans back under it, feet planted, still facing you. BOLT0 chambers that round
  // after the line's cut; BOLT (after the dodge) is still his cue to run.
  const DODGE = TAUNT + 220;
  const GO = DODGE + 900;
  const o = { KRISE: LAND_WALL + 260, BOLT0: LAND_WALL + 400, TAUNT, DODGE, BOLT: GO - 170, KGO: GO };
  o.KJUMP = GO + (K_RUN_TO - FLY.xs) / RUN_V + RUN_ACC / 2;
  o.THROW = o.KJUMP + 60;
  o.BITE = o.KJUMP + 280;
  o.KSHELF = o.KJUMP + HOP_MS;
  // Dec 9 (Adrian): one pull up the face, your third shot (KD), and he kicks off the rock and swings out wide on his line, once round it,
  // back onto the face at KBACK; two more pulls; your bolt (BOLT2), back on him into the glare.
  o.KD = o.KSHELF + 420;
  o.KBACK = o.KD + 760;
  o.KTOP2 = o.KBACK + 1000;
  o.BOLT2 = o.KD + 220;
  o.KMANTLE = o.KTOP2 + 260;
  o.KSTAND = o.KMANTLE + 320;
  o.KSET = o.KSTAND + (K_SPOT - K_TOP) / 0.07;
  o.KTURN = o.KSET + 80;
  o.GLARE = o.BOLT2 + 800;
  o.LOWER = o.KTOP2 - 40;
  o.YTURN = o.LOWER + 520;
  o.YHOP1 = o.YTURN + (YOU_X - YH[0][0]) / CALM + 140;
  o.YLAND1 = o.YHOP1 + HOP_MS;
  o.YSET = o.YLAND1 + 320;
  o.YFACE = o.YSET + 250;
  // The standoff: wide, then one slow settle into the two-shot the whole talk holds (Dec 6, Adrian: the moves between lines were too
  // much), the talk, in on him, the card.
  o.STAND = Math.max(o.YFACE + 900, o.KTURN + 900);
  o.TWO = o.STAND + 1400;
  o.TALK = o.TWO + 2500;
  o.PUSH = o.TALK + 60;
  o.BRIM = o.PUSH + 1100;
  o.CARD = o.BRIM + 750;
  o.SLING = o.CARD + 100;
  o.WIDE = o.CARD + 100;
  o.END = o.CARD + 2400;
  for (const k in o) o[k] = Math.round(o[k]);
  return o;
})();
const T = { ...OPEN, ...AFTER, ...ESC, RAISE: CUT_WALL - 700, FIRE: CUT_WALL - 30 };
export const RISE_MS = T.END;
// Held moments: the talk (Dec 6, Adrian's pick "the number"), then the card.
const TALK = [
  { by: 'you', text: 'Ken. Number twenty.' },
  { by: 'ken', text: 'Who sent you?' },
  { by: 'you', text: 'Doesn’t matter.' },
];
// Nov 21's talk after his skid (his and mine, picked line by line), back Dec 6 at Adrian's ask.
const TAUNT = [
  { by: 'you', text: 'Stay down.' },
  { by: 'ken', text: 'Make me.' },
];
const TALK_GAP = 180;
const CARD_MS = 2700;

// ---------- Small drawing helpers ----------
// Ken's line: ink under cream, like his trip line in the fight (fx.js drawSlide).
function rope(g, pts, w = 1.2) {
  g.lineCap = 'round';
  for (const [c, lw] of [['#0b0a0a', w * 2.2], ['#fff1b8', w * 0.95]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }
}
// The net in the air: a square of mesh, its weighted corners flung out and the edges between them bowed in, tilting as it turns (raid.js's).
function netAir(g, x, y, open, spin, s = 1) {
  const r = (3 + open * 17) * s;
  const turn = spin * 0.55;
  const sy = 0.42 + 0.4 * Math.abs(Math.sin(spin * 0.37 + 0.6));
  const Q = (a, b) => {
    const px = a * r * (1 - 0.2 * (1 - b * b));
    const py = b * r * (1 - 0.2 * (1 - a * a));
    const c = Math.cos(turn);
    const sn = Math.sin(turn);
    return [x + px * c - py * sn, y + (px * sn + py * c) * sy];
  };
  g.save();
  g.lineCap = 'round';
  for (const [c, lw] of [['#140e08', 0.85 * s], ['#c4ad78', 0.4 * s]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = -1 + i / 3;
      for (let k = 0; k <= 10; k++) {
        const p = Q(a, -1 + k / 5);
        k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
      }
      for (let k = 0; k <= 10; k++) {
        const p = Q(-1 + k / 5, a);
        k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
      }
    }
    g.stroke();
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const p = Q(a * 1.06, b * 1.06);
    oval(g, '#2e3036', p[0], p[1], 1.2 * s, 1.2 * s);
  }
  g.restore();
}
// The camera's spring (raid.js's): starts gently, travels, settles without overshoot. tau about its settle time.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    const w = tau <= 0 ? 0 : Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      const goal = target[key] ?? 0;
      if (tau <= 0) {
        c[key] = goal;
        v[key] = 0;
        continue;
      }
      v[key] += (w * w * (goal - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}

// you, boss: the room's player ids. card: the page's title card (not used: this one draws its own). name: what your bubbles say.
export function riseEntrance(stop, you, boss, card, met, name) {
  // Where Area 5's road left you, in the Rise's numbers (client.js `setKenFrom`); from the map, its goal and a camera like the road's.
  const from = FROM;
  FROM = null;
  const x0 = Math.max(RUN_X0 - 120, Math.min(TAKE_X - 120, from?.x ?? RUN_X0));
  const startCam = from?.cam ?? { x: x0 + 150, y: CL_Y - 40, z: PHONE ? 1.25 : 1 };
  let start = null;
  let last = 0;
  let barsOut = null;
  let camLast = null;
  let camNow = null;
  let viewNow = null;
  let trauma = 0;
  let west = null;
  // The holds: film time stands at holdAt from wall holdFrom; held is all the wall time spent holding so far.
  let held = 0;
  let holdAt = null;
  let holdFrom = 0;
  let talk = null;
  let talkDone = false;
  let tauntDone = false;
  let cardDone = false;
  const cam = follower();
  // The face-off (Dec 9, Adrian's pick "Western close-ups"): client.js says who speaks (`speaking`); each line gets its own fixed close
  // shot (FO_SHOTS), a slow glide between. { by, idx, from }.
  let fo = null;
  const fired = new Set();
  const bits = [];
  const shells = [];
  let look = { color: '#c8423a', warm: false };
  let swingSign = 0;
  const cues = new Set();
  const once = (k, at, t, fn) => {
    cues.add(k);
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const br = (clock, p = 800) => Math.sin(clock / p) * 0.5;
  const ft = (now) => (start === null ? 0 : holdAt !== null ? holdAt : now - start - held);
  const cardAge = (now) => (holdAt === T.CARD ? now - holdFrom : cardDone ? CARD_MS : 0);

  // ---------- You ----------
  // The rifle up at the ready (Dec 6, Adrian: "sniper rifle up already"), from the lip on.
  const ready = { gun: SNIPER_GUN, aim: READY_A, reach: rifleHold(READY_A, READY_K) };
  const yo = (x, y, f, P, more = {}) => ({ x, y, f, P, st: { ...KIT, pistol: false, slung: !more.gun }, pivot: 0, ...more });
  const cutPoint = (th) => [A.x + Math.sin(th) * CUT_L, A.y + Math.cos(th) * CUT_L];
  const aimAt = (x, f, p) => Math.atan2(p[1] - (FLOOR - 28.5), Math.abs(p[0] - (x + f * 1.75)));
  const thetaAt = (s) => SWING.th[Math.max(0, Math.min(SWING.ms, Math.round(s - S_DROP)))];
  function youAt(t, clock) {
    if (t < T.WALK0) return null;
    const b = br(clock);
    // A slow walk, upright; `gait` eases it in from and out to standing (u 0 standing, 1 walking).
    const stroll = (x, y, u = 1, f = 1, more = {}, d = x - RUN_X0) => yo(x, y, f, { ...mixPose(stand(b), walkPose(d), u), face: 'cold' }, more);
    const drop = (x0, y0, x1, y1, u) => yo(mix(x0, x1, u), mix(y0, y1, u * u) - Math.sin(u * PI) * 14, 1, { ...airPose(0.3 + 0.7 * u, 0), face: 'cold' }, ready);
    const soft = (x, y, at, deep) => yo(x, y, 1, { ...mixPose(stand(b), ST('crouch', deep), Math.sin(PI * span(t, at, at + 320))), face: 'cold' }, ready);
    // Running from where Area 5 left you; the rifle off your back and up on the last steps; off the lip without a stop.
    if (t < T.LEAP) {
      const x = mix(x0, TAKE_X, t / T.LEAP);
      const u = ease(span(t, T.DRAW, T.LEAP - 40));
      const a = mix(1.35, READY_A, u);
      return yo(x, CL_Y, 1, { ...runPose(x - x0), face: 'cold' }, u < 0.05 ? {} : { gun: SNIPER_GUN, aim: a, reach: rifleHold(a, mix(0.1, READY_K, u)) });
    }
    // Off the lip, the long drop onto the crag's top.
    if (t < T.LAND) {
      const a = t - T.LEAP;
      const m = a / LEAP_MS;
      return yo(mix(TAKE_X, LAND_X, m), CL_Y - (LEAP_V * a - GR * a * a), 1, { ...airPose(0.15 + 0.85 * m, 0), face: 'cold' }, ready);
    }
    // Down on one knee, the free hand to the ground, the rifle level; held; then up slowly, chin last.
    if (t < T.KNEE) return yo(LAND_X, CRAG_Y, 1, { ...mixPose(airPose(1, 0), ST('crouch', 0), ease(span(t, T.LAND, T.LAND + 90))), face: 'cold' }, ready);
    if (t < T.RISE) return yo(LAND_X, CRAG_Y, 1, { ...mixPose(ST('crouch', 0), stand(b), ease(span(t, T.KNEE, T.RISE))), face: 'cold' }, ready);
    // On along the top with the rifle up, a step down to the shelf, down to the floor, set at your spot.
    if (t < T.EDGE) return stroll(LAND_X + (t - T.RISE) * STALK, CRAG_Y, ease(span(t, T.RISE, T.RISE + 200)) * ease(span(T.EDGE - t, 0, 200)), 1, ready, (t - T.RISE) * STALK);
    if (t < T.LAND_A) return drop(EDGE_X, CRAG_Y, SHELF_X, SHELF_Y, span(t, T.EDGE, T.LAND_A));
    if (t < T.STEP2) return soft(SHELF_X, SHELF_Y, T.LAND_A, 3);
    if (t < T.LAND1) return drop(SHELF_X, SHELF_Y, YOU_X, FLOOR, span(t, T.STEP2, T.LAND1));
    if (t < T.STOP) return soft(YOU_X, FLOOR, T.LAND1, 3);
    if (t < T.RAISE) return yo(YOU_X, FLOOR, 1, { ...stand(b), face: 'cold', tilt: -0.1 * ease(span(t, T.KUP, T.KUP + 600)) }, ready);
    // The rifle off your back and up onto the line under the pulley; after the shot, onto him; the bolt; back on him into the sun; down.
    if (t < T.YTURN) return aiming(t, clock, b);
    const low = { gun: SNIPER_GUN, aim: 0.9, reach: rifleHold(0.9, 0.3) };
    // Dec 6 (Adrian): never his back to Ken. Backs off a few steps still facing him, one hop up onto the shelf (still below Ken's
    // crag), turned a touch over his shoulder for the hop only, then square to him again.
    if (t < T.YHOP1 - 140) {
      const x = Math.max(YH[0][0], YOU_X - (t - T.YTURN) * CALM);
      return stroll(x, FLOOR, Math.sin(PI * span(YOU_X - x, 0, YOU_X - YH[0][0])), 1, low, x - YOU_X);
    }
    const glance = (k) => 1 - 0.3 * k;
    const crouched = (x, y, k, f = 1) => yo(x, y, f, { ...mixPose(stand(b), ST('crouch', 3), k), face: 'cold' }, low);
    if (t < T.YHOP1) {
      const k = ease(span(t, T.YHOP1 - 140, T.YHOP1));
      return crouched(YH[0][0], FLOOR, k, glance(k));
    }
    if (t < T.YLAND1) {
      const a = t - T.YHOP1;
      const m = clamp01(a / HOP_MS);
      return yo(mix(YH[0][0], Y_SPOT, m), FLOOR - (V1 * a - GR * a * a), glance(1), { ...airPose(0.15 + 0.75 * m, 0), face: 'cold' }, low);
    }
    if (t < T.YSET) {
      const k = ease(span(t, T.YLAND1, T.YSET));
      return crouched(Y_SPOT, SHELF_Y, 1 - k, glance(1 - k));
    }
    const sl = ease(span(t, T.SLING, T.SLING + 500));
    let held = sl < 0.6 ? (() => {
      const aa = mix(0.9, 1.35, sl / 0.6);
      return { gun: SNIPER_GUN, aim: aa, reach: rifleHold(aa, mix(0.3, 0.1, sl / 0.6)) };
    })() : {};
    // The face-off's last line (yours): the rifle off your back, low; as it hands over to the fight, snapped up onto his head.
    const draw = fo && fo.idx >= 5 ? ease(clamp01((clock - fo.from) / 900)) : 0;
    const snap = barsOut !== null && fo ? ease(clamp01((clock - barsOut) / 200)) : 0;
    if (draw > 0.4 || snap > 0) {
      const kp = kenAt(t, clock);
      const hm = kp ? headW(kp) : [K_SPOT, CRAG_Y - 42];
      const onK = Math.atan2(hm[1] - (SHELF_Y - 28.5), hm[0] - (Y_SPOT + 1.75));
      const low = mix(1.35, 0.9, clamp01((draw - 0.4) / 0.6));
      const aa = mix(low, onK, snap);
      held = { gun: SNIPER_GUN, aim: aa, reach: rifleHold(aa, mix(mix(0.1, 0.3, clamp01((draw - 0.4) / 0.6)), 0.8, snap)), laser: snap > 0.6, laserTo: hm };
    }
    // Still, square to him, chin down a touch.
    return yo(Y_SPOT, SHELF_Y, 1, { ...stand(b), face: 'cold', tilt: 0.1 * ease(span(t, T.YFACE + 300, T.YFACE + 900)) }, held);
  }
  // On the line, the shot, then on him; the bolt worked (the rifle dipped, the laser off); back on him as he climbs into the sun; down.
  function aiming(t, clock, b) {
    const s = story(t);
    const th = s < S_CUT ? thetaAt(s) : CUT_A;
    const onLine = aimAt(YOU_X, 1, cutPoint(th));
    const kp = kenAt(t, clock);
    // From the taunt the aim is on where his head stands, so it doesn't follow him down when he leans back.
    // Dec 9 (Adrian): on his head, never his chest or past him. Held where his head stood through each dodge, so it doesn't follow him.
    const mark = t > T.KD - 300 && t < T.KD + 250 ? CLIMB_P : t > T.TAUNT && t < T.KGO ? [FLY.xs, FLOOR - 42] : kp ? headW(kp) : null;
    const onHim = mark ? aimAt(YOU_X, 1, mark) : 0.1;
    let a;
    let k;
    let laser = true;
    if (t < T.FIRE) {
      const u = ease(span(t, T.RAISE, T.FIRE - 120));
      a = mix(READY_A, onLine, u);
      k = mix(READY_K, 0.8, u);
      laser = k > 0.6;
    } else if (t < T.BOLT) {
      const kick = (t > T.FIRE ? Math.exp(-(t - T.FIRE) / 120) * 0.22 : 0) + (t > T.DODGE ? Math.exp(-(t - T.DODGE) / 120) * 0.22 : 0);
      a = mix(onLine, onHim, ease(span(t, T.FIRE + 500, LAND_WALL + 300))) - kick;
      k = 0.8;
    } else if (t < T.BOLT + 940) {
      a = onHim + 0.16 * Math.sin(PI * span(t, T.BOLT, T.BOLT + 940));
      k = 0.8;
      laser = false;
    } else if (t < T.BOLT2) {
      a = onHim - (t > T.KD ? Math.exp(-(t - T.KD) / 120) * 0.22 : 0);
      k = 0.8;
    } else if (t < T.GLARE) {
      a = onHim + 0.16 * Math.sin(PI * span(t, T.BOLT2, T.GLARE));
      k = 0.8;
      laser = false;
    } else if (t < T.LOWER) {
      a = onHim;
      k = 0.8;
    } else {
      const u = ease(span(t, T.LOWER, T.LOWER + 400));
      a = mix(onHim, 0.9, u);
      k = mix(0.8, 0.3, u);
      laser = u < 0.25;
    }
    const lean = [T.FIRE, T.DODGE, T.KD].some((at) => t > at && t < at + 400) ? -0.05 : 0;
    // Into the glare the chin drops a touch: he looks off the sun (cold: no squint).
    const off = ease(span(t, T.GLARE + 300, T.LOWER)) * (1 - ease(span(t, T.LOWER + 300, T.YTURN)));
    const P = { ...stand(b), face: t > T.FIRE && t < T.LOWER ? 'focus' : 'cold', lean: stand(b).lean + lean, tilt: 0.08 + 0.1 * off };
    const x = YOU_X - (t > T.FIRE && t < T.FIRE + 300 ? 2 * Math.exp(-(t - T.FIRE) / 90) : 0) - (t > T.DODGE && t < T.DODGE + 300 ? 2 * Math.exp(-(t - T.DODGE) / 90) : 0) - (t > T.KD && t < T.KD + 300 ? 2 * Math.exp(-(t - T.KD) / 90) : 0);
    const laserTo = t < T.FIRE ? cutPoint(th) : mark;
    return yo(x, FLOOR, 1, P, { gun: SNIPER_GUN, aim: a, reach: rifleHold(a, k, boltAt(t, T.BOLT0, 900) ?? boltAt(t, T.BOLT, 900) ?? boltAt(t, T.BOLT2, 900)), laser, laserTo });
  }

  // ---------- Ken ----------
  const ko = (x, y, f, P, more = {}) => ({ x, y, f, P, ...more });
  function kenAt(t, clock) {
    if (t < T.KUP) return null;
    const b = br(clock, 760);
    const s = story(t);
    // Dec 6: out from behind the trees to the right cliff's lip; a look down; off it, down onto his crag, hard and low; straight up.
    if (t < T.KLEAP) {
      const x = mix(K_CLIFF[0] + 48, K_CLIFF[0], ease(span(t, T.KUP, T.KUP + 520)));
      return t < T.KUP + 520 ? ko(x, K_CLIFF[1], -1, undefined, { walkD: K_CLIFF[0] + 48 - x, skin: false }) : ko(x, K_CLIFF[1], -1, { ...mixPose(stand(b), ST('crouch', 3), ease(span(t, T.KLEAP - 200, T.KLEAP))), face: 'focus' }, { skin: false });
    }
    if (t < T.KTOP) {
      const a = t - T.KLEAP;
      const m = a / K_FALL;
      return ko(mix(K_CLIFF[0], X(896), m), K_CLIFF[1] - (K_LEAP_V * a - GR * a * a), -1, { ...airPose(0.2 + 0.8 * m, 0), face: 'focus' }, { skin: false });
    }
    if (t < T.KSTAKE) {
      const u = span(t, T.KTOP, T.KSTAKE);
      return ko(mix(X(896), X(890), u), CRAG_Y, -1, { ...mixPose(ST('crouch', 1), stand(b), ease(span(u, 0.25, 1))), face: 'focus' }, { skin: false });
    }
    if (t < T.KTAKE) {
      const u = ease(span(t, T.KSTAKE, T.KTAKE));
      return ko(X(890), CRAG_Y, -1, { ...mixPose(stand(b), ST('crouch', 4), Math.sin(u * PI)), face: 'focus' }, { reach: [[8, -14], lerpP([6, -24], toLocal(X(890), CRAG_Y, -1, STAKE), Math.sin(u * PI))], skin: false });
    }
    if (t < T.KEDGE) {
      const x = mix(X(890), X(812), ease(span(t, T.KTAKE, T.KEDGE)));
      return ko(x, CRAG_Y, -1, undefined, { walkD: X(890) - x, reach: [[8, -16], [7, -30]], skin: false });
    }
    if (s < S_DROP) {
      const u = ease(span(t, T.KEDGE, T.KEDGE + 400));
      return ko(X(812), CRAG_Y, -1, { ...mixPose(stand(b), ST('crouch', 3), u), face: 'menace' }, { reach: [[9, -15], lerpP([7, -30], [4, -37], u)], skin: false });
    }
    if (s < S_CUT) {
      const th = thetaAt(s);
      const [gx, gy] = gripAt(th);
      const sw = { x: gx, y: gy + FEET, f: -1, rot: th, pivot: -FEET, P: { ...airPose(0.6, 0.1), face: 'menace' }, reach: [[0, -44], [14, -26]], skin: false };
      const u = ease(clamp01((s - S_DROP) / 160));
      if (u < 1) {
        const fx = gx + Math.sin(th) * FEET;
        const fy = gy + Math.cos(th) * FEET;
        return { x: mix(X(812), fx, u), y: mix(CRAG_Y, fy, u), f: -1, rot: th * u, pivot: 0, P: { ...mixPose(ST('crouch', 3), airPose(0.6, 0.1), u), face: 'menace' }, reach: [lerpP([9, -15], [0, -44], u), lerpP([4, -37], [14, -26], u)], skin: false };
      }
      if (s > S_CUT - 60) sw.netAgo = s - (S_CUT - 60);
      return sw;
    }
    if (s < S_LAND) {
      const tau = (s - S_CUT) / 1000;
      const x = FLY.x0 + FLY.vx * tau;
      const y = FLY.y0 + FLY.vy * tau + 0.5 * G * tau * tau;
      const u = clamp01(tau / FLY.tl);
      return { x, y, f: -1, rot: mix(CUT_A, -0.18, u), pivot: 0, P: { ...airPose(0.6 + 0.4 * u, 0.25), face: 'menace' }, reach: [[2, -40], [12, -30]], netAgo: s - (S_CUT - 60), skin: true };
    }
    const skid = (s - S_LAND) / 1000;
    const tt = Math.min(skid, FLY.ts);
    const sx = FLY.xl + FLY.vx * tt + 0.5 * DEC * tt * tt;
    const three = { ...ST('crouch', 0), face: 'menace', lean: 0.3 };
    if (t < T.KRISE) {
      const u = ease(clamp01(skid / 0.08));
      return ko(sx, FLOOR, -1, mixPose(airPose(1, 0.25), three, u), { rot: mix(-0.18, 0, u), reach: [[13, -2], [-6, -22]], skin: true });
    }
    // Up off his hand, standing for "Make me.", eyes on your rifle, the line's end in his fist. Dec 9 (Adrian): your shot, and he leans
    // back under it from the knees, feet planted, head dropping back past his heels, still facing you; up again, then low for the run.
    if (t < T.KGO) {
      const u = ease(span(t, T.KRISE, T.KRISE + 600));
      const d = ease(span(t, T.DODGE - 110, T.DODGE + 40)) * (1 - ease(span(t, T.DODGE + 420, T.DODGE + 820)));
      const low = ease(span(t, T.KGO - 260, T.KGO));
      const P = { ...mixPose(mixPose(three, stand(b), u), ST('crouch', 1), Math.max(d * 0.7, low)), face: 'menace' };
      P.lean = mix(P.lean ?? 0, -0.5, d);
      P.tilt = mix(P.tilt ?? 0, -0.35, d);
      return ko(FLY.xs, FLOOR, -1, P, { rot: -0.6 * d, pivot: 0, reach: [lerpP([13, -2], [9, -14], u), lerpP([-6, -22], [6, -17], u)], skin: true });
    }
    // Dec 6: your bolt's first click is his cue. Round and away for his crag at a run, the line's end whirled at his side.
    if (t < T.KJUMP) {
      const a = t - T.KGO;
      const d = a < RUN_ACC ? (RUN_V * a * a) / (2 * RUN_ACC) : RUN_V * (a - RUN_ACC / 2);
      const x = FLY.xs + d;
      if (a < 120) return ko(x, FLOOR, (a < 60 ? -1 : 1) * (1 - 0.4 * Math.sin((PI * a) / 120)), { ...ST('crouch', 1), face: 'menace' }, { reach: [[9, -14], [6, -17]], skin: true });
      const w = (t - T.KGO) / 85;
      return ko(x, FLOOR, 1, undefined, { walkD: d, run: true, reach: a > 150 ? [[8, -15], [9 + Math.cos(w) * 3, -27 + Math.sin(w) * 3]] : null, skin: true });
    }
    // Off the floor onto his shelf; the line flung up into the pine at the top of the jump.
    if (t < T.KSHELF) {
      const a = t - T.KJUMP;
      const m = a / HOP_MS;
      const x = mix(K_RUN_TO, SHELF_K[0], m);
      const y = FLOOR - (V1 * a - GR * a * a);
      const u = ease(span(t, T.THROW, T.THROW + 160));
      return ko(x, y, 1, { ...airPose(0.15 + 0.7 * m, 0), face: 'menace' }, { reach: [[8, -15], lerpP([9, -27], toward(x, y, 0), u)], skin: true });
    }
    // Up the face hand over hand: feet on the rock, leaning back on the line, each pull a surge and a catch. Dec 9 (Adrian): one pull, your
    // shot, and he kicks off the rock and swings out wide on his line (a pendulum about the pine), turning once round it, back onto the
    // face; two more pulls.
    if (t < T.KTOP2) {
      const climb = (e, q, rot) => {
        const [x, y] = faceAt(e);
        const h = toward(x, y, rot);
        return ko(x, y, 1, undefined, { walkD: e * 46, reach: [[h[0] - 3, h[1] + 6 + 2 * Math.sin(q * PI)], h], rot, pivot: -24, skin: true });
      };
      if (t < T.KD - 140) {
        const u = span(t, T.KSHELF, T.KD - 140);
        return climb(ease(Math.min(1, u * 1.4)) / 3, u, -0.32 * Math.min(1, u * 4));
      }
      if (t < T.KBACK) {
        const u = span(t, T.KD - 140, T.KBACK);
        const B = faceAt(1 / 3);
        const th0 = Math.atan2(B[0] - ANCH[0], B[1] - ANCH[1]);
        const R0 = Math.hypot(B[0] - ANCH[0], B[1] - ANCH[1]);
        const out = Math.sin(PI * u);
        const th = th0 - 0.48 * out;
        const x = ANCH[0] + Math.sin(th) * R0;
        const y = ANCH[1] + Math.cos(th) * R0;
        // Hung along the line, head to the pine; the turn round it squeezes him through side-on.
        const W = mix(mix(-0.32, -th, ease(span(u, 0, 0.18))), -0.32, ease(span(u, 0.82, 1)));
        const c = Math.cos(TAU * ease(span(u, 0.15, 0.85)));
        const f = (c < 0 ? -1 : 1) * Math.max(0.2, Math.abs(c));
        const sg = Math.sign(f);
        const al = Math.atan2(ANCH[1] - (y - 30), ANCH[0] - x) - W;
        const h = [3 + sg * Math.cos(al) * 14, -30 + Math.sin(al) * 14];
        return ko(x, y, f, { ...airPose(0.5, 0.6 * out), face: 'menace' }, { reach: [[h[0] - 2, h[1] + 7], h], rot: W * sg, pivot: -24, skin: true });
      }
      const q = span(t, T.KBACK, T.KTOP2) * 2;
      return climb(1 / 3 + (Math.min(1, Math.floor(q)) + ease(Math.min(1, (q - Math.min(1, Math.floor(q))) * 1.4))) / 3, q, -0.32);
    }
    // Over the lip: a knee up, down into a crouch on the top.
    if (t < T.KMANTLE) {
      const u = ease(span(t, T.KTOP2, T.KMANTLE));
      return ko(mix(K_LIP[0], K_TOP, u), mix(K_LIP[1], CRAG_Y, u), 1, { ...mixPose(airPose(0.3, 0.6), ST('crouch', 4), u), face: 'menace' }, { rot: mix(-0.32, 0, u), pivot: -24, reach: [[6, -14], lerpP(toward(K_LIP[0], K_LIP[1], -0.32), [10, -12], u)], skin: true });
    }
    // Up; the line flicked free of the pine and reeled into his hand.
    if (t < T.KSTAND) {
      const u = ease(span(t, T.KMANTLE, T.KSTAND));
      return ko(K_TOP, CRAG_Y, 1, { ...mixPose(ST('crouch', 4), stand(b), u), face: 'menace' }, { reach: [[8, -15], lerpP([10, -12], [7, -17], u)], skin: true });
    }
    // A few steps to his spot, then round to face you across the water: unhurried.
    if (t < T.KSET) {
      const x = mix(K_TOP, K_SPOT, span(t, T.KSTAND, T.KSET));
      return ko(x, CRAG_Y, 1, undefined, { walkD: x - K_TOP, reach: [[8, -15], [7, -17]], skin: true });
    }
    const u = span(t, T.KTURN, T.KTURN + 300);
    const f = t < T.KTURN ? 1 : (u < 0.5 ? 1 : -1) * (1 - 0.35 * Math.sin(PI * u));
    const snap = barsOut !== null && fo ? ease(clamp01((clock - barsOut) / 200)) : 0;
    const br2 = kenBrim(t);
    return ko(K_SPOT, CRAG_Y, f, snap ? { ...mixPose(kenStand(t, b), ST('crouch', 1), snap), face: 'menace' } : kenStand(t, b), { reach: snap ? [br2[0], lerpP(br2[1], [9, -14], snap)] : br2, skin: true });
  }
  // His near hand reaching up his line toward the pine: the shoulder plus an arm's length (no stretching), turned back by his lean.
  function toward(x, y, rot) {
    const a = Math.atan2(ANCH[1] - (y - 30), ANCH[0] - x) - rot;
    return [3 + Math.cos(a) * 14, -30 + Math.sin(a) * 14];
  }
  // Where a drawn body's near hand (or any point of it, `pt`) is in the world (kenDraw's turn about the pivot included).
  const headW = (o) => handW(o, o.run ? [5, -39] : [0, -42]);
  function handW(o, pt) {
    const f = o.f ?? 1;
    const [rx, ry] = pt ?? o.reach?.[1] ?? [6, -17];
    const p = o.pivot ?? -24;
    const a = (o.rot ?? 0) * (f < 0 ? -1 : 1);
    const lx = rx * f;
    const ly = ry - p;
    return [o.x + lx * Math.cos(a) - ly * Math.sin(a), o.y + p + lx * Math.sin(a) + ly * Math.cos(a)];
  }
  // `over`: the raised hand drawn over his big head, or it hides behind it (sniper.js P.over).
  const kenStand = (t, b) => ({ ...stand(b), face: 'menace', tilt: 0.3 * ease(span(t, T.BRIM + 100, T.BRIM + 500)), over: t > T.BRIM + 150 });
  const kenBrim = (t) => {
    const u = ease(span(t, T.BRIM, T.BRIM + 420));
    return [[7, -17], lerpP([7, -16], [10.5, -43.5], u)];
  };
  function toLocal(x, y, f, p) {
    return [(p[0] - x) * f, p[1] - y];
  }

  // ---------- Bodies, lit ----------
  function youDraw(h, o, clock) {
    hero(h, o.x, o.y, o, clock);
  }
  function kenDraw(h, o, clock) {
    h.save();
    h.translate(o.x, o.y);
    if (o.rot) {
      const p = o.pivot ?? -24;
      h.translate(0, p);
      h.rotate(o.rot * ((o.f ?? 1) < 0 ? -1 : 1));
      h.translate(0, -p);
    }
    h.scale(o.f ?? 1, 1);
    const bo = { t: clock, pose: o.P, walkD: o.walkD ?? null, run: o.run, netAgo: o.netAgo, skin: o.skin, aim: null };
    if (o.P === undefined && o.walkD == null) bo.pose = stand();
    kenBody(h, bo, 0, 0, false, look, o.reach ?? null, null, null);
    h.restore();
  }
  function put(g, o, draw, clock) {
    litHero(g, o, (h) => draw(h, o, clock), riseSun(o.x, o.y - 26), RISE_SHADE);
  }
  const FLOORS = [[CLIFF_L.x0, CLIFF_L.x1, CLIFF_L.y], [CLIFF_R.x0, CLIFF_R.x1, CLIFF_R.y], ...MAPS[KEN_RISE].platforms.map((p) => [p.x, p.x + p.w, p.y])];
  function shadow(g, x, y, k = 1) {
    const under = FLOORS.filter(([a, b, fy]) => x > a && x < b && fy >= y - 2).sort((p, q) => p[2] - q[2])[0];
    if (!under) return;
    const h = under[2] - y;
    const a = Math.max(0, 1 - h / 220) * 0.5 * k;
    if (a > 0.02) glow(g, '8,8,18', x, under[2] + 0.5, 15 + h * 0.08, a, 4);
  }

  // ---------- The camera ----------
  // The face-off's shots, line by line (his first): him close, you close, his eyes under the brim, yours, his hand with the weight
  // swinging faster, your hands taking the rifle off your back. Past six lines, close on whoever speaks.
  function foShot(i, clock) {
    const kh = handW(kenAt(ft(clock), clock) ?? { x: K_SPOT, y: CRAG_Y });
    const list = [
      { x: K_SPOT - 10, y: CRAG_Y - 34, z: 3 },
      { x: Y_SPOT + 10, y: SHELF_Y - 34, z: 3 },
      { x: K_SPOT - 4, y: CRAG_Y - 41, z: 5 },
      { x: Y_SPOT + 4, y: SHELF_Y - 41, z: 5 },
      { x: kh[0] - 4, y: kh[1] + 6, z: 4.4 },
      { x: Y_SPOT + 8, y: SHELF_Y - 24, z: 3.6 },
    ];
    return list[i] ?? list[i % 2];
  }
  // [target, tau]: moves on action, held still on the stare, the talk, the push in and the wide.
  function shot(t, clock) {
    const y = youAt(t, clock);
    const k = kenAt(t, clock);
    // Travelling with him, slow all the way; opening out to the sunrise while he stands and looks; held on the gap for the jump.
    // Along the cliff's top with him; out over the Rise to the sunrise while he stands and looks; with him to the lip; held on the crag
    // below for the jump, which comes down into the frame; with him along the crag and down.
    // Dec 9: from the road's frame, leading you along the cliff's top; at the lip, on to the crag below for the leap.
    if (t < T.DRAW - 150) return [{ x: (y?.x ?? RUN_X0) + 150, y: CL_Y + 20, z: 1.4 }, 900];
    if (t < T.RISE) return [{ x: 50, y: 220, z: 1.35 }, 1300];
    if (t < T.STOP) return [{ x: (y?.x ?? 150) + 120, y: Math.min(330, (y?.y ?? CRAG_Y) + 45), z: 1.55 }, 1200];
    // Up to the right cliff for him: his lip and his crag in one frame; then in on him at the edge.
    if (t < T.KTOP + 300) return [{ x: 890, y: 180, z: 1.3 }, 1100];
    if (t < K_DROP) return [{ x: k ? Math.min(k.x - 40, 830) : 800, y: 232, z: 2.05 }, 1000];
    const s = story(t);
    if (t < SLOW[0]) return [{ x: ((k?.x ?? 600) + YOU_X) / 2 + 20, y: 300, z: 1.45 }, 380];
    if (t < LAND_WALL + 200) return [{ x: s < S_CUT ? ((k?.x ?? 600) + YOU_X) / 2 + 10 : ((k?.x ?? 520) + YOU_X) / 2, y: 330, z: 1.85, roll: 0.022 }, 650];
    // Dec 6: out to hold all three, the post, you and him, so the net is seen going over you and wrapping the post.
    if (t < T.KGO + 250) return [{ x: 300, y: 300, z: 1.42 }, 900];
    // From your side, you at the left edge: his run and climb, straight into the sun.
    if (t < T.LOWER + 300) return [{ x: 560, y: 300, z: 1.3 }, 1300];
    // Held on your crag: your climb comes up into the frame, then the slow turn.
    if (t < T.YFACE + 500) return [{ x: 205, y: 286, z: 1.6 }, 1500];
    // The standoff: out wide over the river, the two of you small on your crags, the sun between.
    if (t < T.TWO) return [{ x: 480, y: 220, z: 0.95 }, 2400];
    // One still two-shot, eased into before the first word and held through every line: no moves while they talk.
    if (t <= T.TALK || holdAt === T.TALK) return [{ x: 480, y: 246, z: 1.3 }, 2400];
    // In on him, low, the sun behind him, the weight swinging in his hand; then out wide over the water for the face-off.
    if (t < T.WIDE) return [{ x: K_SPOT - 14, y: CRAG_Y - 36, z: 3.0 }, 1000];
    if (fo) return [foShot(fo.idx, clock), 1700];
    return [{ x: 480, y: 232, z: 1.24 }, 1400];
  }

  // ---------- Effects ----------
  const burst = (x, y, n, cols, v, up, life, size = 2.4, kind = 'bit') => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = v * (0.3 + Math.random() * 0.7);
      bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - up * (0.5 + Math.random() * 0.5), life: life * (0.6 + Math.random() * 0.4), max: life, s: size * (0.6 + Math.random() * 0.8), c: cols[i % cols.length], kind });
    }
  };
  const whip = { x: 0, y: 0, vx: 0, vy: 0, on: false };
  let lastS = null;
  const muzzle = (o) => muzzleOf(o.x, o.y, o.f, o.aim, o.reach, MUZ_L);

  // ---------- The card (Nov 23, Adrian's pick "Silhouette" of three) ----------
  // The frame goes dark but the sunrise behind him; Ken in black with a gold rim of light toward the sun; KEN stamped beside him, cream,
  // a gold rule drawn out under it, THE TRAPPER and his place on the list. A slow push in while it holds. Drawn over the frozen frame in
  // the view's units. Sizes, timings and colours mine.
  const at = LIST.findIndex((l) => l[2] === TRAPPER);
  const TAG = at >= 0 ? `No. ${listNo(at)}  ·  PARCADEMY` : 'PARCADEMY';
  // His shape at the card's moment, drawn once: a black copy and a gold one (the rim), both his outline.
  let sil = null;
  function silhouette(clock) {
    if (sil) return sil;
    const S = 8;
    const w = 90;
    const h = 110;
    const ox = 45;
    const oy = 96;
    const c = canvas(w * S, h * S);
    const cg = c.getContext('2d');
    cg.setTransform(S, 0, 0, S, ox * S, oy * S);
    kenDraw(cg, { x: 0, y: 0, f: -1, P: kenStand(T.CARD + 1000, 0), reach: kenBrim(T.CARD + 1000), skin: true }, clock);
    const tint = (col) => {
      const k = canvas(c.width, c.height);
      const kg = k.getContext('2d');
      kg.drawImage(c, 0, 0);
      kg.globalCompositeOperation = 'source-in';
      kg.fillStyle = col;
      kg.fillRect(0, 0, k.width, k.height);
      return k;
    };
    sil = { black: tint('#07070a'), gold: tint('#f0c16a'), w, h, ox, oy };
    return sil;
  }
  function drawCard(g, view, age, clock, at) {
    const a = ease(span(age, 0, 260)) * (1 - ease(span(age, CARD_MS - 450, CARD_MS - 40)));
    if (a <= 0) return;
    g.fillStyle = `rgba(5,5,9,${(0.9 * a).toFixed(3)})`;
    g.fillRect(view.l, view.t, view.w, view.h);
    const [kx, ky] = at(K_SPOT, CRAG_Y);
    const push = (at(1, 0)[0] - at(0, 0)[0]) * (1 + 0.05 * span(age, 0, CARD_MS));
    g.save();
    g.translate(kx, ky);
    g.scale(push, push);
    // The sunrise behind him, hot at its heart.
    glow(g, '255,140,70', 16, -42, 130, 0.55 * a, 96);
    glow(g, '255,200,130', 12, -36, 64, 0.7 * a, 54);
    light(g, '255,240,214', 9, -32, 22, 0.55 * a);
    const sh = silhouette(clock);
    g.globalAlpha = a;
    for (const [dx, dy] of [[1.1, -0.2], [0.8, -0.8], [0.2, -1.1]]) g.drawImage(sh.gold, -sh.ox + dx, -sh.oy + dy, sh.w, sh.h);
    g.drawImage(sh.black, -sh.ox, -sh.oy, sh.w, sh.h);
    g.restore();
    // The type, left of him: KEN in Sora (Tourney's K misreads), stamped down; the rule; the title and his number.
    const L = view.l + view.w * 0.1;
    const Y = view.t + view.h * 0.5;
    const fs = view.h * 0.2;
    const st = ease(span(age, 120, 300));
    g.textBaseline = 'alphabetic';
    g.font = `800 ${fs.toFixed(1)}px Sora, sans-serif`;
    const kw = g.measureText('KEN').width;
    g.save();
    g.globalAlpha = a * st;
    g.translate(L, Y);
    g.scale(1 + 0.25 * (1 - st), 1 + 0.25 * (1 - st));
    g.fillStyle = '#f1e6cc';
    g.fillText('KEN', 0, 0);
    g.restore();
    g.globalAlpha = a;
    g.fillStyle = '#d6b25e';
    g.fillRect(L, Y + fs * 0.16, kw * ease(span(age, 260, 600)), Math.max(0.6, fs * 0.022));
    g.globalAlpha = a * ease(span(age, 420, 760));
    g.font = `italic 600 ${(fs * 0.27).toFixed(1)}px Tourney, Sora, sans-serif`;
    g.fillText('THE TRAPPER', L, Y + fs * 0.48);
    g.font = `600 ${(fs * 0.1).toFixed(1)}px Sora, sans-serif`;
    g.fillStyle = 'rgba(239,229,207,.75)';
    g.fillText(TAG.split('').join(String.fromCharCode(8202)), L, Y + fs * 0.7);
    g.globalAlpha = 1;
  }

  return {
    tick(now) {
      if (start === null) {
        start = now - (DEV?.at ?? 0);
        quiet = !!DEV?.at;
        talkDone = !!DEV && DEV.at > T.TALK;
        tauntDone = !!DEV && DEV.at > T.TAUNT;
        cardDone = !!DEV && DEV.at > T.CARD && !DEV.card;
      } else quiet = false;
      if (DEV?.hold) {
        start = now - DEV.at;
        held = 0;
      }
      const dt = Math.min(50, now - (last || now));
      last = now;
      // The holds: the talk, then the card. The film stands still while they run.
      let t = ft(now);
      if (holdAt === null && !tauntDone && t >= T.TAUNT) {
        holdAt = T.TAUNT;
        holdFrom = now;
        talk = { i: 0, age: 0, lines: TAUNT };
        setSongLevel(0.8, 0.7);
      }
      if (holdAt === null && !talkDone && t >= T.TALK) {
        holdAt = T.TALK;
        holdFrom = now;
        talk = { i: 0, age: 0, lines: TALK };
        setSongLevel(0.8, 0.7);
      }
      if (holdAt === null && !cardDone && t >= T.CARD) {
        holdAt = T.CARD;
        holdFrom = now;
        play('slam');
        play('whoosh');
        setSongLevel(1, 0.3);
        setSong('kenfight');
        trauma = Math.min(1, trauma + 0.3);
      }
      if (holdAt === T.TALK || holdAt === T.TAUNT) {
        talk.age += dt;
        const line = talk.lines[talk.i];
        if (talk.age > readMs(line.text) + TALK_GAP) {
          talk.i++;
          talk.age = 0;
          if (talk.i >= talk.lines.length) {
            if (holdAt === T.TALK) talkDone = true;
            else tauntDone = true;
            held = now - start - holdAt;
            holdAt = null;
            setSongLevel(1, 0.7);
          }
        }
      } else if (holdAt === T.CARD && !DEV?.card && now - holdFrom >= CARD_MS) {
        cardDone = true;
        held = now - start - holdAt;
        holdAt = null;
      }
      t = ft(now);
      const s = story(t);
      const ds = lastS === null ? 0 : Math.max(0, Math.min(50, s - lastS));
      lastS = s;
      trauma = Math.max(0, trauma - dt / 900);
      once('film', 0, t, () => setRiseFilm({ rope: false, net: false }));
      // The music (Dec 6): "Dawn Standoff" in under the walk, up as he shows, slowed with the slow motion, his fight's on the card.
      once('song', 0, t, () => (setSongLevel(0.75, 0.7), setSong(t >= T.CARD ? 'kenfight' : 'kenrise', 0, from ? 4 : 1.5)));
      once('songup', T.KUP, t, () => setSongLevel(1, 0.7));
      once('wind', 0, t, () => play('gust'));
      // Dec 6 (Adrian: a repeating sound like gunshots in the background): the river and standoff-wind loops are gone; their bursts
      // started hard and read as shots.
      once('hawk', T.STAND + 600, t, () => play('hawk'));
      // Footfalls where the feet land (half a stride walked), never on a clock.
      const steps = (tag, t0, x0, x1, v, len) => {
        for (let d = len * 0.5, i = 0; d < Math.abs(x1 - x0); d += len * 0.5, i++) once(`${tag}${i}`, t0 + d / v, t, () => play('step'));
      };
      steps('wr', T.WALK0, x0, TAKE_X, (TAKE_X - x0) / T.LEAP, STRIDE.run);
      steps('kr', T.KGO + RUN_ACC, FLY.xs + (RUN_V * RUN_ACC) / 2, K_RUN_TO, RUN_V, STRIDE.run);
      steps('kw', T.KSTAND, K_TOP, K_SPOT, 0.07, STRIDE.walk);
      once('leap', T.LEAP, t, () => (play('pushoff'), play('cloth')));
      steps('wc', T.RISE, LAND_X, EDGE_X, STALK, STRIDE.walk);
      steps('kc', T.KUP, K_CLIFF[0] + 48, K_CLIFF[0], 48 / 520, STRIDE.walk);
      once('draw', T.DRAW, t, () => play('gunsup'));
      once('land', T.LAND, t, () => (play('gritland'), play('thud'), trauma = Math.min(1, trauma + 0.25), burst(LAND_X, CRAG_Y, 10, ['#8a7a5a', '#5f8a3a', '#6a5a3a'], 1.8, 1.4, 44)));
      once('knee', T.KNEE, t, () => play('cloth'));
      once('landa', T.LAND_A, t, () => (play('gritland'), burst(SHELF_X, SHELF_Y, 6, ['#8a7a5a', '#5f8a3a'], 1.2, 1, 36)));
      once('land1', T.LAND1, t, () => (play('gritland'), burst(YOU_X, FLOOR, 5, ['#8a7a5a', '#5a4a30'], 1, 0.8, 34)));
      once('kleap', T.KLEAP, t, () => play('pushoff'));
      once('ktop', T.KTOP, t, () => (play('heavyland'), trauma = Math.min(1, trauma + 0.2), burst(X(896), CRAG_Y, 10, ['#8a7a5a', '#5f8a3a', '#6a5a3a'], 1.8, 1.4, 44)));
      once('ktake', T.KTAKE - 150, t, () => (play('rustle'), play('ropetaut')));
      once('creak', T.KEDGE + 200, t, () => play('creak'));
      once('drop', K_DROP, t, () => (play('swingwind'), play('whoosh')));
      once('slowin', SLOW[0], t, () => (play('slowin'), setMusicRate(0.5)));
      once('laser', T.RAISE + 300, t, () => play('laseron'));
      once('fire', T.FIRE, t, () => {
        play('snipe');
        trauma = Math.min(1, trauma + 0.45);
        const m = muzzle(youAt(T.FIRE, now));
        burst(m[0], m[1], 10, ['#fff1c0', '#ffc060', '#d8d0c4'], 2.6, 0.4, 26, 1.8, 'spark');
        bits.push({ x: m[0], y: m[1], vx: 0.3, vy: -0.3, life: 70, max: 70, s: 10, c: '200,196,190', kind: 'smoke' });
      });
      once('cut', CUT_WALL, t, () => {
        play('whip');
        play('twang');
        const c = cutPoint(CUT_A);
        burst(c[0], c[1], 16, ['#fff1b8', '#c8b48a', '#e8dcc0'], 2.2, 0.6, 50, 1.3, 'fiber');
        Object.assign(whip, { x: c[0], y: c[1], vx: 40, vy: -260, on: true });
      });
      once('throw', NET_WALL, t, () => (play('throw'), play('mesh')));
      once('slowout', SLOW[1], t, () => (play('slowout'), setMusicRate(1)));
      once('land', LAND_WALL, t, () => {
        play('heavyland');
        play('skid');
        trauma = Math.min(1, trauma + 0.55);
        burst(FLY.xl, FLOOR, 18, ['#7a6a4a', '#4a3a24', '#5f8a3a', '#3f6a2a'], 3.2, 2.2, 60, 2.6);
      });
      // The net hits the post: the weights' clank, the mesh round the pole; handed to the fight's net once it's wrapped.
      once('wrap', WRAP_WALL, t, () => {
        play('netfall');
        play('clank');
        trauma = Math.min(1, trauma + 0.12);
      });
      once('wrapped', WRAP_WALL + WRAP_MS, t, () => setRiseFilm({ net: true }));
      for (const [k, at] of [['b0', T.BOLT0], ['b1', T.BOLT], ['b2', T.BOLT2]]) {
        once(`${k}up`, at + 150, t, () => play('boltup'));
        once(`${k}back`, at + 350, t, () => {
          play('boltback');
          shells.push({ x: YOU_X + 14, y: FLOOR - 30, vx: 60, vy: -150, a: 0, va: 18, rest: false });
        });
        once(`${k}shut`, at + 700, t, () => play('boltshut'));
      }
      for (const [k, at] of [['dodge', T.DODGE], ['kd', T.KD]]) {
        once(k, at, t, () => {
          play('snipe');
          trauma = Math.min(1, trauma + 0.45);
          const m = muzzle(youAt(at, now));
          burst(m[0], m[1], 10, ['#fff1c0', '#ffc060', '#d8d0c4'], 2.6, 0.4, 26, 1.8, 'spark');
          bits.push({ x: m[0], y: m[1], vx: 0.3, vy: -0.3, life: 70, max: 70, s: 10, c: '200,196,190', kind: 'smoke' });
        });
        once(`${k}miss`, at + 30, t, () => play('whoosh'));
      }
      // His kick off the face and the catch back on it.
      once('kkick', T.KD - 140, t, () => (play('pushoff'), play('ropetaut'), burst(faceAt(1 / 3)[0] + 6, faceAt(1 / 3)[1] - 6, 6, ['#8a7a5a', '#6a5a3a'], 1.2, 0.6, 34)));
      once('kback', T.KBACK, t, () => (play('grab'), play('gritland')));
      // His run, the throw, the climb.
      once('kgo', T.KGO, t, () => play('pushoff'));
      once('whirl', T.KGO + 150, t, () => play('swingwind'));
      once('kjump', T.KJUMP, t, () => play('pushoff'));
      once('kthrow', T.THROW, t, () => play('throw'));
      once('kbite', T.BITE, t, () => (play('ropetaut'), play('grab')));
      once('kshelf', T.KSHELF, t, () => (play('gritland'), burst(SHELF_K[0], SHELF_K[1], 6, ['#8a7a5a', '#5f8a3a'], 1.2, 1, 36)));
      for (const [i, at] of [T.KSHELF, T.KBACK, (T.KBACK + T.KTOP2) / 2].entries()) once(`haul${i}`, at, t, () => play('haul'));
      once('kmantle', T.KTOP2 + 120, t, () => (play('grab'), play('gritland')));
      once('kreel', T.KMANTLE + 80, t, () => play('rustle'));
      once('kturn', T.KTURN, t, () => play('cloth'));
      // Yours: back on him, the glare, down, round, up your crag.
      once('glare', T.GLARE, t, () => play('laseron'));
      once('ylower', T.LOWER, t, () => play('cloth'));
      once('yhop1', T.YHOP1, t, () => play('pushoff'));
      once('yland1', T.YLAND1, t, () => (play('gritland'), burst(Y_SPOT, SHELF_Y, 5, ['#8a7a5a', '#5f8a3a'], 1.1, 0.9, 32)));
      once('brim', T.BRIM, t, () => play('cloth'));
      once('sling', T.SLING + 250, t, () => play('holster'));
      // The weight's swish on each pass, only while the camera is in on it.
      const sw = Math.sign(Math.sin(now / (fo && fo.idx >= 4 ? 210 : 430)));
      if (sw !== swingSign && ((t >= T.PUSH && t < T.CARD) || fo?.idx === 4) && !quiet) play('swish');
      swingSign = sw;
      // Bits on the story clock: the slow motion slows them too.
      const k = ds / 16.7;
      for (const b of bits) {
        if (b.kind === 'smoke') {
          b.x += b.vx * k;
          b.y += b.vy * k;
          b.s += 0.35 * k;
        } else {
          b.vy += (b.kind === 'fiber' ? 0.06 : 0.22) * k;
          b.x += b.vx * k;
          b.y += b.vy * k;
          const fl = FLOORS.find(([x0, x1, fy]) => b.x > x0 && b.x < x1 && b.y > fy && b.y < fy + 12);
          if (b.kind !== 'fiber' && fl) {
            b.y = fl[2];
            b.vy *= -0.3;
            b.vx *= 0.6;
          }
        }
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      for (const c of shells) {
        if (c.rest) continue;
        const sdt = ds / 1000;
        c.vy += 900 * sdt;
        c.x += c.vx * sdt;
        c.y += c.vy * sdt;
        c.a += c.va * sdt;
        if (c.y > FLOOR - 1) {
          c.y = FLOOR - 1;
          if (Math.abs(c.vy) < 60) c.rest = true;
          else {
            play('casing');
            c.vy *= -0.35;
            c.vx *= 0.5;
            c.va *= 0.5;
          }
        }
      }
      if (whip.on) {
        const sdt = ds / 1000;
        whip.vx += ((A.x - whip.x) * 60 - whip.vx * 5) * sdt;
        whip.vy += ((A.y + CUT_L - whip.y) * 60 - whip.vy * 5 + 300) * sdt;
        whip.x += whip.vx * sdt;
        whip.y += whip.vy * sdt;
      }
      if (quiet && DEV?.at) {
        bits.length = 0;
        whip.on = false;
      }
    },
    done: (now) => start !== null && holdAt === null && talkDone && cardDone && ft(now) >= RISE_MS,
    // The face-off as subtitles (client.js drawTalk), each line on its own close shot.
    subs: true,
    speaking(by) {
      const who = by === 'you' ? 'you' : 'him';
      if (!fo) {
        fo = { by: who, idx: 0, from: last };
        setSongLevel(0.8, 1.2);
        play('gust');
        play('hawk');
      } else if (fo.by !== who) {
        fo = { by: who, idx: fo.idx + 1, from: last };
        if (fo.idx === 5) play('cloth');
      }
    },
    // J moves the talk on (a line still typing is filled in first by client.js `skipLineJ`, paint.js `finishTyping`).
    next() {
      if ((holdAt !== T.TALK && holdAt !== T.TAUNT) || !talk) return;
      talk.age = 1e9;
    },
    skip(now) {
      start = now - RISE_MS;
      held = 0;
      holdAt = null;
      talkDone = tauntDone = cardDone = true;
      lastS = null;
      quiet = true;
      // Every cue counts as fired, quietly; then the bits it threw are cleared.
      for (const k of cues) fired.add(k);
      fired.add('ropeRest');
      bits.length = 0;
      shells.length = 0;
      whip.on = false;
      setRiseFilm({ rope: true, net: true });
      setSongLevel(1, 0.3);
      setSong('kenfight');
      card(false, true);
    },
    // Its wide picture covers the arena's whole: the page needn't draw that under it. Dec 10 (Adrian: black on the left after a skip):
    // kept until the camera has handed back (`gone`), as a skip leaves it out west of the arena for a moment.
    ownWorld: (now) => start !== null && !!west && !(barsOut !== null && now - barsOut > 1300),
    back(g, now) {
      if (west && !(barsOut !== null && now - barsOut > 1300)) {
        setRiseFilm({ west: true });
        g.drawImage(west.c, west.l, west.t, west.w, west.h);
        drawRiseLive(g, now);
      } else setRiseFilm({ west: false });
      if (start === null) return;
      const t = ft(now);
      const s = story(t);
      const k = kenAt(t, now);
      // The hawk, high over the river through the standoff: a glide, a few beats now and then.
      const hk = ease(span(t, T.KSET, T.STAND)) * (1 - ease(span(t, T.WIDE, T.WIDE + 1500)));
      if (hk > 0.01) hawk(g, now, hk);
      if (t < T.KTAKE) rope(g, [[A.x, A.y], STAKE]);
      else if (s < S_CUT && k) {
        const hand = s < S_DROP && k.reach ? [k.x + k.f * k.reach[1][0], k.y + k.reach[1][1]] : gripAt(thetaAt(s));
        rope(g, [[A.x, A.y], hand]);
      } else if (whip.on && t < RISE_MS) {
        const sw = Math.sin(now / 900) * 4;
        const rest = t > WRAP_WALL + 1500;
        const end = rest ? [A.x + sw, A.y + CUT_L] : [whip.x, whip.y];
        rope(g, [[A.x, A.y + 4], [(A.x + end[0]) / 2 + (end[0] - A.x) * 0.2, (A.y + end[1]) / 2], end]);
        if (rest && !fired.has('ropeRest')) {
          fired.add('ropeRest');
          whip.on = false;
          setRiseFilm({ rope: true });
        }
      } else if (s >= S_CUT && !whip.on && !fired.has('ropeRest')) {
        fired.add('ropeRest');
        setRiseFilm({ rope: true });
      }
      // The net closing round the post (lit like the post), into the fight's own wrapped net (kenrise.js), drawn the same way.
      const wa = t - WRAP_WALL;
      if (wa >= 0 && wa < WRAP_MS) {
        g.globalAlpha = ease(span(wa, WRAP_MS * 0.2, WRAP_MS * 0.75));
        squeezed(g, () => wrappedNet(g, POST.x, POST.top + 52, now, gust(now)));
        g.globalAlpha = 1;
      }
      // His half of the line after the cut: trailing from his fist, lying on the floor while he crouches, dragged as he goes, whirled,
      // thrown into the pine, taut as he climbs, flicked free and reeled in; then its weighted end in his hand (`front`).
      if (s >= S_CUT && k && t < T.KSTAND + 300) {
        const hand = handW(k);
        let pts;
        if (t < T.KRISE) pts = [hand, [hand[0] + 45, Math.min(FLOOR - 1, hand[1] + 38)], [hand[0] + 90, FLOOR - 1]];
        else if (t < T.KGO + 150) {
          // Dec 9 (Adrian: no spare line in his hands for the dodge): reeled in as he stands, only the weighted end hanging from his fist.
          const u = ease(span(t, T.KRISE, T.KRISE + 600));
          const tail = lerpP([FLY.xs + 102, FLOOR - 1], [hand[0] + 3, hand[1] + 16], u);
          pts = [hand, lerpP([(hand[0] + tail[0]) / 2, FLOOR - 4], [hand[0] + 1, hand[1] + 9], u), tail];
        } else if (t < T.THROW) {
          const an = (t - T.KGO) / 85;
          const end = [hand[0] + Math.cos(an) * 20, hand[1] + Math.sin(an) * 12];
          pts = [hand, [(hand[0] + end[0]) / 2, (hand[1] + end[1]) / 2 + 3], end];
        } else if (t < T.BITE) {
          const u = ease(span(t, T.THROW, T.BITE));
          const end = [mix(hand[0], ANCH[0], u), mix(hand[1], ANCH[1], u) - Math.sin(u * PI) * 30];
          pts = [hand, [(hand[0] + end[0]) / 2, (hand[1] + end[1]) / 2 + 26 * (1 - u)], end];
        } else if (t < T.KMANTLE + 80) pts = [hand, ANCH];
        else {
          const u = ease(span(t, T.KMANTLE + 80, T.KSTAND + 300));
          const end = [mix(ANCH[0], hand[0], u), mix(ANCH[1], hand[1] + 13, u)];
          pts = [hand, [(hand[0] + end[0]) / 2, Math.max(hand[1], end[1]) + 10 + 30 * Math.sin(u * PI)], end];
        }
        rope(g, pts, 1.1);
        // Its wraps round the trunk once it bites.
        if (t >= T.BITE && t < T.KMANTLE + 80) for (let i = 0; i < 3; i++) rope(g, [[ANCH[0] - 3, ANCH[1] - 2 + i * 2.4], [ANCH[0] + 3, ANCH[1] - 1 + i * 2.4]], 0.9);
      }
      const y = youAt(t, now);
      if (y) shadow(g, y.x, y.y);
      if (k) shadow(g, k.x, k.y);
      if (s > S_NET && s < S_NET + NET_MS) {
        const n = netPos(s);
        shadow(g, n[0], n[1], 1.4);
      }
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      if (barsOut !== null && now - barsOut > 420) return false;
      const t = ft(now);
      if (id === boss) {
        look = { color: o.color, warm: false };
        const k = kenAt(t, now);
        if (k) put(g, k, kenDraw, now);
        return true;
      }
      if (id === you) {
        const y = youAt(t, now);
        if (!y) return true;
        put(g, y, youDraw, now);
        return true;
      }
      return false;
    },
    front(g, now) {
      if (start === null) return;
      const t = ft(now);
      const s = story(t);
      if (s > S_NET && s < S_NET + NET_MS) {
        const [x, y] = netPos(s);
        const u = (s - S_NET) / NET_MS;
        netAir(g, x, y, mix(0.3, 1, ease(span(u, 0, 0.3))) * (1 - 0.6 * span(u, 0.85, 1)), s / 70, 1.8);
      }
      // Into the post: the weights carry it on round, the square closing on the pole, spinning faster, gone into the wrap (`back`).
      const wa = t - WRAP_WALL;
      if (wa >= 0 && wa < WRAP_MS) {
        const u = wa / WRAP_MS;
        const m = ease(Math.min(1, u * 2));
        g.globalAlpha = 1 - ease(span(u, 0.35, 0.8));
        netAir(g, mix(NET_TO[0], X(POST.x + 1), m), mix(NET_TO[1], POST.top + 64, m), mix(0.4, 0.12, ease(span(u, 0, 0.6))), story(t) / 70 + (wa * wa) / 30000, 1.8);
        g.globalAlpha = 1;
      }
      // The rifle's laser, whenever it's up and aimed (as in a fight).
      const yNow = youAt(t, now);
      if (yNow?.laser) {
        const m = muzzle(yNow);
        const dx = Math.cos(yNow.aim) * yNow.f;
        const dy = Math.sin(yNow.aim);
        // To the mark and no further, a dot on it (his head, or the line before the cut).
        const to = yNow.laserTo;
        const len = to ? Math.hypot(to[0] - m[0], to[1] - m[1]) : 1400;
        g.save();
        g.lineCap = 'round';
        for (const [w, c] of [[3, 'rgba(255,60,60,.18)'], [1, 'rgba(255,90,90,.75)']]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(m[0], m[1]);
          g.lineTo(m[0] + dx * len, m[1] + dy * len);
          g.stroke();
        }
        g.restore();
        light(g, '255,80,70', m[0], m[1], 3, 0.6);
        if (to) {
          glow(g, '255,60,60', m[0] + dx * len, m[1] + dy * len, 5, 0.5);
          light(g, '255,120,110', m[0] + dx * len, m[1] + dy * len, 2.2, 0.95);
        }
      }
      if (t >= T.FIRE && t < T.FIRE + 320) {
        const y = youAt(T.FIRE, now);
        const m = muzzle(y);
        const c = cutPoint(CUT_A);
        const a = 1 - span(t, T.FIRE, T.FIRE + 320);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        for (const [w, col] of [[5, `rgba(255,170,80,${(0.25 * a).toFixed(3)})`], [2, `rgba(255,236,190,${(0.8 * a).toFixed(3)})`], [0.8, `rgba(255,255,255,${a.toFixed(3)})`]]) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(m[0], m[1]);
          g.lineTo(c[0], c[1]);
          g.stroke();
        }
        g.restore();
        const fa = 1 - span(t, T.FIRE, T.FIRE + 140);
        if (fa > 0) {
          light(g, '255,214,140', m[0], m[1], 22 * fa, 0.9);
          glow(g, '255,190,110', YOU_X, FLOOR - 30, 70, 0.35 * fa);
        }
        light(g, '255,240,210', c[0], c[1], 10 * a, 0.8);
      }
      // The round he leans under: through where his head stood and on into the far crag, gone (no hole, no spark).
      for (const [at, mark, far] of [[T.DODGE, [FLY.xs, FLOOR - 42], 1.6], [T.KD, CLIMB_P, 1.04]]) {
        if (t < at || t >= at + 260) continue;
        const m = muzzle(youAt(at, now));
        const hx = mark[0] - m[0];
        const hy = mark[1] - m[1];
        const a = 1 - span(t, at, at + 260);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        for (const [w, col] of [[5, `rgba(255,170,80,${(0.25 * a).toFixed(3)})`], [2, `rgba(255,236,190,${(0.8 * a).toFixed(3)})`], [0.8, `rgba(255,255,255,${a.toFixed(3)})`]]) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(m[0], m[1]);
          g.lineTo(m[0] + hx * far, m[1] + hy * far);
          g.stroke();
        }
        g.restore();
        const fa = 1 - span(t, at, at + 140);
        if (fa > 0) {
          light(g, '255,214,140', m[0], m[1], 22 * fa, 0.9);
          glow(g, '255,190,110', YOU_X, FLOOR - 30, 70, 0.35 * fa);
        }
      }
      for (const b of bits) {
        const a = Math.min(1, b.life / (b.max * 0.4));
        if (b.kind === 'smoke') glow(g, b.c, b.x, b.y, b.s, 0.35 * a);
        else if (b.kind === 'spark') light(g, '255,210,140', b.x, b.y, b.s * 1.6, a);
        else if (b.kind === 'fiber') {
          g.strokeStyle = b.c;
          g.globalAlpha = a;
          g.lineWidth = 0.6;
          g.beginPath();
          g.moveTo(b.x, b.y);
          g.lineTo(b.x - b.vx * 1.5, b.y - b.vy * 1.5);
          g.stroke();
          g.globalAlpha = 1;
        } else {
          g.globalAlpha = a;
          g.fillStyle = b.c;
          g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
          g.globalAlpha = 1;
        }
      }
      for (const c of shells) {
        g.save();
        g.translate(c.x, c.y);
        g.rotate(c.a);
        g.fillStyle = '#c8a040';
        g.fillRect(-2.2, -0.8, 4.4, 1.6);
        g.fillStyle = 'rgba(255,240,190,.8)';
        g.fillRect(-2.2, -0.8, 4.4, 0.5);
        g.restore();
      }
      // His line's weighted end in his hand through the standoff: a slow pendulum, like a hand by a holster.
      const k = kenAt(t, now);
      if (k && t >= T.KSTAND + 300 && (t < RISE_MS || fo)) {
        const h = handW(k);
        const fast = fo && fo.idx >= 4;
        const a = Math.sin(now / (fast ? 210 : 430)) * (fast ? 1.15 : 0.8) * ease(span(t, T.KSTAND + 300, T.KSET));
        const p = [h[0] + Math.sin(a) * 13, h[1] + Math.cos(a) * 13];
        rope(g, [h, [(h[0] + p[0]) / 2 + Math.sin(a) * 1.5, (h[1] + p[1]) / 2 + 1], p], 0.8);
        oval(g, '#2e3036', p[0], p[1], 2.1, 2.1);
        oval(g, 'rgba(255,226,170,.55)', p[0] + 0.7, p[1] - 0.7, 0.7, 0.7);
      }
      // The wind over the standoff: low dust off the crag tops and the floor, larch needles streaming past, from the sun's side.
      const wind = fo ? 0.8 : ease(span(t, T.YFACE, T.STAND + 800)) * (1 - ease(span(t, T.WIDE + 800, T.WIDE + 2200)));
      if (wind > 0.01) {
        for (let i = 0; i < 9; i++) {
          const u = (((now / (4600 + (i % 3) * 900) + i * 0.137) % 1) + 1) % 1;
          const x = 990 - u * 1060;
          const y = (i % 3 === 2 ? FLOOR : CRAG_Y) - 5 - u * (6 + (i % 4) * 3) - Math.sin(u * 9 + i) * 3;
          glow(g, '206,184,146', x, y, 16 + (i % 3) * 9, 0.13 * Math.sin(u * PI) * wind, 5 + (i % 3) * 2);
        }
        g.strokeStyle = `rgba(214,180,80,${(0.8 * wind).toFixed(3)})`;
        g.lineWidth = 0.7;
        g.beginPath();
        for (let i = 0; i < 22; i++) {
          const u = (((now / 1500 + i * 0.137) % 1) + 1) % 1;
          const x = (i % 2 ? K_SPOT + 80 : 420) - u * (i % 2 ? 420 : 380);
          const y = CRAG_Y - 95 + ((i * 37) % 85) + Math.sin(now / 300 + i) * 4;
          g.moveTo(x, y);
          g.lineTo(x - 3, y + 0.8);
        }
        g.stroke();
      }
      // A soft flare off the sun while the camera looks toward it; strong while your rifle is on him in front of it (the glare); soft
      // through the standoff.
      const glare = ease(span(t, T.GLARE - 100, T.GLARE + 400)) * (1 - ease(span(t, T.LOWER, T.LOWER + 600)));
      const flare = Math.max(ease(span(t, T.KUP - 300, T.KUP + 600)) * (1 - ease(span(t, K_DROP - 200, K_DROP + 300))), glare * 1.6, 0.5 * ease(span(t, T.STAND, T.STAND + 1500)) * (1 - ease(span(t, T.TWO, T.TWO + 800))), ease(span(t, T.PUSH, T.PUSH + 500)) * (1 - ease(span(t, T.WIDE, T.WIDE + 600))));
      if (flare > 0.02 && camNow) {
        const S = riseSunPos();
        const C = [camNow.x, camNow.y];
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const [kk, r, col, a] of [[0.35, 26, '255,200,140', 0.14], [0.7, 12, '255,230,190', 0.18], [1.2, 40, '255,190,150', 0.05], [1.55, 18, '255,190,120', 0.1]]) glow(g, col, mix(S.x, C[0], kk), mix(S.y, C[1], kk), r, a * Math.min(1, flare));
        g.restore();
        if (glare > 0.02) {
          light(g, '255,214,150', S.x, S.y, 110 + 70 * glare, 0.5 * glare);
          light(g, '255,236,200', S.x, S.y, 46, 0.7 * glare);
          light(g, '255,250,236', S.x, S.y, 20, 0.8 * glare);
        }
      }
    },
    // at: a world point to where the zoomed camera shows it (client.js); this layer is drawn unzoomed.
    over(g, now, view, at = (x, y) => [x, y]) {
      if (start === null) return;
      const t = ft(now);
      const slow = (1 - rateAt(Math.min(t, WARP_N))) / (1 - RATE);
      const out = barsOut === null ? 1 : 1 - clamp01((now - barsOut) / 420);
      if (slow > 0.01) {
        g.fillStyle = `rgba(30,52,84,${(0.08 * slow).toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      // The glare: the sun washing the picture out for a moment as your rifle comes onto him in front of it.
      const glare = ease(span(t, T.GLARE, T.GLARE + 450)) * (1 - ease(span(t, T.LOWER - 100, T.LOWER + 500)));
      if (glare > 0.01) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = `rgba(255,222,172,${(0.3 * glare).toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
        g.restore();
      }
      const flash = Math.max(...[T.FIRE, T.DODGE, T.KD].map((at) => (t > at ? 1 - span(t, at, at + 110) : 0)));
      if (flash > 0) {
        g.fillStyle = `rgba(255,244,226,${(0.32 * flash).toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      // The lens (filmfx.js): in with the bars, out with them. Dec 10 (Adrian: the film, his fight and Area 7's start each looked
      // different): no grade and no corners of its own, the fight's (kenrise.js drawRiseOver) are under it; grain, and the corners
      // pulled down only in the slow motion.
      const lk = ease(span(now - start, 0, 450)) * out;
      drawLens(g, view, now, { gradeA: 0, vignette: 0.3 * slow * lk, grain: 0.07 * lk });
      const ca = DEV?.card && holdAt === T.CARD ? 1200 : cardAge(now);
      if (ca > 0 && ca < CARD_MS) drawCard(g, view, ca, now, at);
      // The talk: subtitles over the picture, above the bottom bar.
      if ((holdAt === T.TALK || holdAt === T.TAUNT) && talk) {
        const line = talk.lines[talk.i];
        drawSubtitle(g, view, line.by === 'you' ? name ?? 'You' : 'Ken', line.text, talk.age, readMs(line.text) + TALK_GAP);
      }
    },
    camera(now, view) {
      viewNow = view;
      // Larchfall's last island and the Rise in one picture, baked once (kenrise.js), drawn in `back`; the camera let go to its left end.
      if (west === null && view) west = bakeRiseWest(view, PHONE ? 1 : 1.7, SHAKE_ROOM) ?? false;
      const room = { west: Math.max(0, view.l - WEST_L), high: Math.max(0, view.t - WEST_T), wide: Math.max(0, WEST_R - 40 - (view.l + view.w)) };
      if (start === null) return { ...startCam, ...room };
      if (camLast === null) cam(startCam, 0, 0);
      const t = ft(now);
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, roll: 0 };
      if (barsOut !== null && now - barsOut > 1300) return null;
      const [target, tau] = barsOut !== null ? [home, 700] : shot(t, now);
      const c = cam(target, tau, dt);
      const tr = trauma * trauma;
      if (tr > 0.001) {
        c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 5 * tr;
        c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 4 * tr;
        c.roll = (c.roll ?? 0) + Math.sin(now / 31) * 0.012 * tr;
      }
      // Handheld only in action: the swing and the shot, his run and climb, yours.
      const act = holdAt === null && ((t > K_DROP && t < LAND_WALL + 200) || (t > T.KGO && t < T.YFACE));
      if (act && barsOut === null) {
        c.x += Math.sin(now / 1700) * 1.2;
        c.y += Math.sin(now / 2300 + 1) * 0.9;
      }
      camNow = c;
      return { ...c, ...room };
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, 450));
      return barsOut === null ? Math.max(inn, 0.001) : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      if (barsOut === null && fo) {
        play('gunsup');
        setSongLevel(1, 0.3);
      }
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 1300,
  };
}
function netPos(s) {
  const u = clamp01((s - S_NET) / NET_MS);
  const x = mix(NET_FROM[0], NET_TO[0], u);
  const y = mix(NET_FROM[1], NET_TO[1], u) - 4 * 130 * u * (1 - u);
  return [x, y];
}
// A far hawk: a dark shape gliding a wide circle high over the river, a few wingbeats now and then (Dec 6, the standoff).
function hawk(g, now, a) {
  const an = (now / 9000) * TAU;
  const x = 300 + Math.cos(an) * 140;
  const y = 40 + Math.sin(an) * 18;
  const beat = Math.sin(now / 2600) > 0.6 ? Math.max(0, Math.sin(now / 150)) : 0;
  const tip = 1 + beat * 3.5;
  g.save();
  g.globalAlpha = a * 0.85;
  g.strokeStyle = '#1c1a1e';
  g.lineWidth = 1.3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 9, y - tip);
  g.quadraticCurveTo(x - 4, y - 2.5 - beat * 2, x, y);
  g.quadraticCurveTo(x + 4, y - 2.5 - beat * 2, x + 9, y - tip);
  g.stroke();
  g.restore();
}
