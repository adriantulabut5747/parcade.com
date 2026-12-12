// Area 8, Emman's entrance "The Wallow" (Dec 9; rebuilt Dec 10 to Adrian's picks, storyboard https://claude.ai/artifact/ErnJhXYLzTwQ9XyKr9XjUd).
// Dec 12 (his): the way in is played now. Area 7's road runs on past its ferns onto the pit's left lip and down Emman's scaffold
// (rootmap.js PIT_STEPS); from its low crib the film starts on the road's own last frame (`setPerchFrom`: your place, facing, camera),
// no black, no cut: the rifle slung, a step to the edge, a leap down into the mud (mine). The chute below is gone.
// Dec 12, later (his, for the lag): the road ends on the lip; black, the pre-fight, then this film takes you down the scaffold. Latest (his:
// "should look the same" as the game): down it, the jump and air dash into the mud on the game's own movement and sprite (`REC`), a quiet
// beat, the croc's "!", yours, his lunge; every run and the dash out of his jaws on the game's sprite too.
// Before (Dec 10, "The feeding chute"): out of the ferns, a mat of leaves over his meat chute, spat out of a hollow log
// through his bones on cords, over a croc waiting under it, and the bones' rattle lifts the crocs' heads ("dinner"). The way up, D, played
// like Rods' Fishery film (his ring UI): as you land that croc launches at you (Shift: the game's own dash, slow motion, a ring that
// fills); mid-run your boot goes into a jaw trap under the mud (J five times, at half speed, the croc closing); up a fallen tree (W while
// you run up the trunk: you jump at its end, catch the arena's bottom left bank and pull up). Any miss: a croc takes you, a card says
// what to press, and it starts again from the chute's mouth, every ask again. The mud to the bank about 10 s plus the asks. The ending
// is as before (his lines): he rises out of his bush on the top right stand, "Nobody gets out of that mud alive." / "You're quick, I'll
// give you that." / "Your crocs aren't." / "But running won't save you up here." He throws one trap onto the bottom middle; you raise the
// rifle; his card.
// Mine, unseen by him: every time, pose, shot and sound; the miss cards' words ("Caught", "Taken", "Fell"); the croc that launches being
// the one that then runs you down and bites the empty trap; the tree snapped at a stump (killpit.js `fallenTree`); the bones' look.
//  below 0    from the road: off the lip, down the scaffold's four floors to the low crib (the record).
//  0-1.6 s    the jump and air dash off its end into the mud; the quiet; the eye; "!" (his), "!" (yours).
//  0.7-1.26   the leap off the crib into the mud by the wallow (`LAND`), the camera easing down from the road's.
//  then       It launches: Shift (the ring), the dive and handspring clear.
//  then       the run: a croc lunges from the near water, another at the egrets, the first hauls out after you; the trap (J x5); the
//             croc's jaws on the empty trap; up the trunk (W); the jump, the catch, the pull up onto the bank.
//  then       (Dec 10, his: one more beat, a croc cuts you off, J nets it) past the trap a croc bursts out of the near water ahead and
//             swings its jaws across your way; you skid; J (the ring, slow motion; K is pause): Ken's net off your belt, thrown over it, it thrashes
//             pinned and you run on past its head. A miss: it takes you ("Cornered", mine).
//  then       his ending, unchanged.
import { play as sound, playAt, setSong, setSongLevel, songNow as playing } from './audio.js';
import { SNIPER_GUN, POACHER, SNIPER, PISTOL, KEY, DID, STEPS_PER_SEC, movePlayer, usePlatforms } from './sim.js';
import { stand, airPose, STRIDE, FILM_DASH_MS } from './sniper.js';
import { hero } from './climb.js';
import { emmanBody } from './emman.js';
import { mixPose, rifleHold, ST, KIT } from './lastcall.js';
import { litHero } from './larchfall.js';
import { RIM, PLAT, TRENCH, LEFT, WEST, WEST_CROCS, TREE, treeTop, pr, sOf, bakePitWide, bakePitWest, WEST_END, bakeTree, drawPitLive, behindFronts, crocBox, pitSun, PIT_SHADE, WIDE_L, WIDE_T, WIDE_R, PIT_ROAD } from './killpit.js';
import { lyingCroc, landCroc, drawCrocTake, CROC_S, CROC_TAKE_MS } from './pitcroc.js';
import { CROC_BITE, crocLand } from './cliffs.js';
import { sprite } from './heroes.js';
import { netLife, stampNet } from './netwrap.js';
import { SHAKE_ROOM } from './art.js';
import { LIST, listNo } from './scene.js';
import { drawSubtitle } from './rescue.js';
import { readMs, gameBody } from './film.js';
import * as Fx from './fx.js';
import { canvas, glow, light, seeded, TAU, PHONE, ringPrompt, missCard, INK, CREAM } from './paint.js';
import { drawFernClump } from './rootwater.js';
import { PIT_STEPS } from './rootmap.js';
import { drawLens } from './filmfx.js';

// Dev: `?campaign=1&emman=1&at=ms&hold=1` starts the film at that table moment (quiet before it; asks before it passed, talks and card
// skipped if past) and holds it there. `&ask=0.6` with hold at an ask's moment (PERCH_T.ASK_D, ASK_J; W0 to JUMP for W) shows it asking
// that far in; `&miss=dash|cut|up&age=ms` shows that miss `age` ms on. `&card=1` with hold shows the card frozen.
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    if (!p.has('emman') || !p.has('at')) return null;
    return { at: Number(p.get('at')) || 0, hold: p.has('hold'), card: p.has('card'), ask: p.has('ask') ? Number(p.get('ask')) : null, miss: p.get('miss'), age: Number(p.get('age')) || 600 };
  } catch {
    return null;
  }
})();
let quiet = false;
const play = (name) => quiet || sound(name);
const playP = (name, pan, vol = 1) => quiet || playAt(name, pan, vol);

const PI = Math.PI;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const lerpP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const ell = (g, c, x, y, rx, ry, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
};
const seg = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};

// ---------- Where things are (world units) ----------
const P1 = PLAT[1];
const P9 = PLAT[9];
// Dec 12, latest (Adrian: "the jumping animation doesn't fit the one we have on the game ... it should look the same"; "jumping that long
// isn't realistic, maybe we could dash there, or jump and dash, in a smooth way"): from Area 7's lip down his scaffold and out over the
// mud on the game's own movement (sim.js movePlayer, the keys pressed as a bot would) drawn with the game's own sprite (film.js gameBody).
// Recorded once at load (no map is up yet), one row a game step: off the lip onto the top stage, off its end onto the lower one, back
// left off it onto the first crib, right onto the low crib (the table's 0, where a miss restarts), a jump off its end with the air dash
// straight out of it, right let go, down in the mud a stride short of the croc's snout (LAND). The path and keys mine.
const STEP_MS = 1000 / STEPS_PER_SEC;
const REC = (() => {
  const [BANK_A, BANK_B, STAGE_A, STAGE_B] = PIT_STEPS;
  const plats = [{ x: -6000, y: RIM, w: LEFT + 6000 }, ...PIT_STEPS.map((q) => ({ x: q.x, y: q.y, w: q.w })), { x: LEFT, y: TRENCH, w: 4200 }];
  const p = { id: 0, hero: SNIPER, h2: null, gun: PISTOL, x: -1860, y: RIM, f: 1, vx: 0, vy: 0, g: true, j: 2, b: 0, dc: 0, ds: 0, i: 0, n: 0 };
  const rows = [];
  const at = {};
  let leg = 0;
  let dashed = false;
  for (let n = 0; n < 400; n++) {
    const on = (q) => p.g && p.y === q.y && p.x > q.x - 2 && p.x < q.x + q.w + 2;
    let k = 0;
    if (leg === 0) (k = KEY.RIGHT), on(STAGE_A) && (leg = 1);
    if (leg === 1) (k = KEY.RIGHT), on(STAGE_B) && (leg = 2);
    if (leg === 2) (k = KEY.LEFT), on(BANK_A) && (leg = 3);
    if (leg === 3) (k = KEY.RIGHT), on(BANK_B) && ((leg = 4), (at.re = n));
    if (leg === 4) (k = KEY.RIGHT | (p.g && p.x > BANK_B.x + BANK_B.w - 12 ? KEY.JUMP : 0)), !p.g && ((leg = 5), (at.hop = n));
    if (leg === 5) {
      k = (dashed && !p.ds ? 0 : KEY.RIGHT) | (dashed ? 0 : KEY.DASH);
      if (p.ds) dashed = true;
      if (on({ x: LEFT, y: TRENCH, w: 4200 })) (leg = 6), (at.land = n);
    }
    if (leg === 6) k = 0;
    usePlatforms(plats);
    const did = movePlayer(p, k);
    if (did & DID.DASH) (p.dc = 999), (at.dash ??= n);
    // The mud takes his boots: down in it, he stops dead (Dec 12, last; the game's grip slid him half a second).
    if (p.g && p.y === TRENCH) p.vx = 0;
    rows.push({ x: p.x, y: p.y, f: p.f, vx: p.vx, vy: p.vy, g: p.g, j: p.j, ds: p.ds, did });
    if (leg === 6 && Math.abs(p.vx) < 0.05) break;
  }
  return { rows, at };
})();
// The table's ms of a recorded row (0 on the low crib).
const recMs = (n) => Math.round((n - REC.at.re) * STEP_MS);
// Where the record has you at table ms u, between its steps.
function recAt(u) {
  const rows = REC.rows;
  const q = Math.max(0, Math.min(rows.length - 1, u / STEP_MS + REC.at.re + 1));
  const i = Math.min(rows.length - 2, Math.floor(q));
  const k = q - i;
  const r0 = rows[i];
  const r1 = rows[i + 1];
  return { x: mix(r0.x, r1.x, k), y: mix(r0.y, r1.y, k), f: r1.f, run: r1.vx, vy: r1.vy, ground: k < 0.5 ? r0.g : r1.g, j: r1.j, dash: r1.ds > 0 };
}
const LAND = [REC.rows.at(-1).x, TRENCH];
// The record's sounds: [row, kind], a footfall every half stride on the scaffold's boards.
const REC_CUES = (() => {
  const out = [];
  let d = 0;
  REC.rows.forEach((r, n) => {
    const b = REC.rows[n - 1];
    if (r.did & DID.JUMP) out.push([n, 'hop']);
    if (r.did & DID.DASH) out.push([n, 'dash']);
    if (r.did & DID.LAND && r.y < TRENCH) out.push([n, 'land']);
    if (b && r.g && b.g && r.y < TRENCH) {
      d += Math.abs(r.x - b.x);
      if (d > STRIDE.run / 2) (d = 0), out.push([n, 'step']);
    }
  });
  return out;
})();
// A "!" over a head (cage.js's): popped big, settling, rising a hair, gone; age in real ms.
function bang(g, x, y, age, size) {
  if (age > 950) return;
  const k = age < 110 ? 1.6 - (age / 110) * 0.6 : 1;
  g.save();
  g.globalAlpha *= 1 - clamp01((age - 700) / 250);
  g.translate(x, y - Math.min(age, 400) * 0.015);
  g.scale(k, k);
  g.font = `900 ${size}px Sora, sans-serif`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.26;
  g.strokeStyle = INK;
  g.strokeText('!', 0, 0);
  g.fillStyle = CREAM;
  g.fillText('!', 0, 0);
  g.restore();
}
const EDGE = [REC.rows[REC.at.hop].x, REC.rows[REC.at.hop].y];
// The croc's snout (C1 lies facing you), for the camera and his "!".
const SNOUT_DX = 52;
// Where Area 7's road left you, in the pit's numbers (client.js); read once by the next film.
let FROM = null;
export const setPerchFrom = (h) => (FROM = h);
// The dash's ground (the game's, about 160; a little more out of the mud's slide), the trap's place, the trunk's ends you run.
const DASH_PX = 185;
const DASH_END = LAND[0] + DASH_PX;
const TRAPX = -760;
// The croc that cuts you off (Dec 10): the one in the near water ahead (killpit.js WEST_CROCS[4], facing you); where you are as he
// bursts, where your skid stops; how far out of the water he comes (his skull's hinge, z), and where he lies netted.
const BURSTX = -690;
const STOPX = -655;
const CUT_HEAD = [-612, -36];
const TRUNK_A = TREE.x0 + 14;
const TRUNK_B = TREE.x1 - 6;
// The catch on the bank's left lip (escape.js's): the near forearm over it, hand flat on its top, the boots over the drop.
const GRIP = 13;
const HANG = 26;
const CATCH = [P1.x + 2 - GRIP, P1.y + HANG];
const UP_AT = P1.x + 18;
// Where the fight starts you both (campaign.js POACHER `start`).
const YOU = [175, P1.y];
const EM = [P9.x + P9.w / 2, P9.y];
const BUSH = [EM[0] + 6, EM[1]];
// A real drop: level speed across, true gravity down (rises h, then falls to b), so it hangs and lands with weight.
function drop(a, b, u, h) {
  const k = Math.sqrt(2 * h) + Math.sqrt(Math.max(0, 2 * h + 2 * (b[1] - a[1])));
  return [mix(a[0], b[0], u), a[1] - k * Math.sqrt(2 * h) * u + (k * k * u * u) / 2];
}
// A brisk walk: eases in over its first steps, an even pace, eases to a stop.
function walkU(u, a = 0.12, d = 0.18) {
  const v = 1 / (1 - a / 2 - d / 2);
  if (u < a) return (v * u * u) / (2 * a);
  if (u < 1 - d) return v * (a / 2 + u - a);
  return 1 - (v * (1 - u) ** 2) / (2 * d);
}

// ---------- The table (ms) ----------
// Runs at the game's run (sim.js MAX_RUN, 6.5 a step: 0.195 px/ms), in the mud and up the trunk alike (Dec 12, latest: the game's own
// sprite runs them). The two played asks (dash, J) hold the table at their moment while they ask (the world goes on in slow motion about
// you); W slows it to half over the trunk's last stretch. A miss goes back to RE.
const V_MUD = 6.5 / STEP_MS;
const V_TRUNK = V_MUD;
// Dec 12, latest: down the scaffold (below 0, from the road; the record's), onto the low crib (RE, a miss restarts here), the jump and air
// dash off its end (HOP), down in the mud (LAND0), still (STILL). Then nothing: a beat in the quiet; the croc's eye opens (EYE); his head
// snaps up, "!" over him (BANG); you turn to it, "!" over you (BANG2); he launches (LUNGE). The others' heads come up after his (RATTLE).
// Adrian: "a tiny moment before realizing ... the croc has an exclamation mark above his head, then maybe sniper too". Times mine.
const T = { RE: 0, HOP: recMs(REC.at.hop), LAND0: recMs(REC.at.land), STILL: recMs(REC.rows.length - 1) };
T.DOWN0 = recMs(0);
T.EYE = T.LAND0 + 820;
T.BANG = T.EYE + 380;
T.BANG2 = T.BANG + 330;
T.RATTLE = T.BANG + 120;
T.SPIT = T.BANG;
T.LUNGE = T.BANG2 + 260;
T.ASK_D = T.LUNGE + 250;
T.RUN0 = T.ASK_D + FILM_DASH_MS;
T.HAUL = T.ASK_D + 1250;
T.SNARE = T.RUN0 + Math.round((TRAPX - DASH_END) / V_MUD);
T.ASK_J = T.SNARE + 380;
T.FREE1 = T.ASK_J + 380;
T.BITE = T.ASK_J + 480;
T.BURST = T.FREE1 + Math.round((BURSTX - (TRAPX + 20)) / V_MUD);
// The skid: from run speed to a stop over its length (twice the time a steady run would take).
T.ASK_N = T.BURST + Math.round((2 * (STOPX - BURSTX)) / V_MUD);
T.LOOSE = T.ASK_N + 170;
T.NET_ON = T.ASK_N + 420;
T.RUN1 = T.ASK_N + 600;
T.TRUNK0 = T.RUN1 + Math.round((TRUNK_A - STOPX) / V_MUD);
T.JUMP = T.TRUNK0 + Math.round((TRUNK_B - TRUNK_A) / V_TRUNK);
T.W0 = T.TRUNK0 + Math.round((-200 - TRUNK_A) / V_TRUNK);
T.CATCH = T.JUMP + 560;
T.CLIMB0 = T.CATCH + 260;
T.CLIMB1 = T.CLIMB0 + 720;
T.LAND = T.CLIMB1 + 650;
T.REAR = T.TRUNK0 + 420;
// The one in the near water lunges as you pass (you 50 past his head); the far one at the egrets as you draw level.
T.C2 = T.RUN0 + Math.round((WEST_CROCS[1].x + 50 - DASH_END) / V_MUD);
T.C3 = T.RUN0 + Math.round((WEST_CROCS[2].x - 30 - DASH_END) / V_MUD);
Object.assign(T, { TURN: T.LAND + 400, RUSTLE: T.LAND + 2200 });
Object.assign(T, { FACE: T.RUSTLE + 250, RISE0: T.RUSTLE + 350, RISE1: T.RUSTLE + 1650 });
T.SAY1 = T.RISE1 + 500;
T.SAY2 = T.SAY1 + 700;
T.SAY3 = T.SAY2 + 800;
Object.assign(T, { THROW: T.SAY3 + 150 });
Object.assign(T, { RELEASE: T.THROW + 480, SET: T.THROW + 480 + 900 });
Object.assign(T, { RIFLE: T.SET + 600 });
Object.assign(T, { CARD: T.RIFLE + 1700 });
Object.assign(T, { WIDE: T.CARD + 100, END: T.CARD + 2000 });
export const PERCH_T = T;

// Hit-stops (~130 ms real) with a speed ramp back from 0.4: your landing in the mud, the trap, the catch; a short one as his trap sets.
// [table ms, stop ms, ramp ms].
const STOPS = [[T.LAND0 + 10, 110, 300], [T.BANG, 90, 220], [T.SNARE + 10, 110, 300], [T.NET_ON + 5, 100, 280], [T.CATCH + 5, 90, 260], [T.SET + 10, 70, 0]];
function rateAt(u) {
  for (const [a, d, r] of STOPS) {
    const e = a + d * 0.02;
    if (u >= a && u < e) return 0.02;
    if (r && u >= e && u < e + r) return mix(0.4, 1, ease((u - e) / r));
  }
  return 1;
}

// ---------- The asks (Rods' rings, paint.js) ----------
// ms: how long the ring takes to fill (real ms; the dash's in slow motion, the trap's at half speed). The trunk's W runs on the table
// (W0 to JUMP at half speed). Words mine.
const ASK_MS = { dash: 2300, cut: 3800, net: 2300 };
const CUTS = 5;
const KEYS = PHONE ? { Shift: 'Dash', J: 'Shoot', W: '▲' } : { Shift: 'Shift', J: 'J', W: 'W' };
const PRESS = PHONE ? { Shift: 'Tap Dash', J: 'Tap Shoot', W: 'Press up' } : { Shift: 'Press Shift', J: 'Press J', W: 'Press W' };
const SAY = {
  dash: ['Shift', 'DASH', 'Caught', 'while the ring fills'],
  cut: ['J', 'PULL', 'Taken', 'five times before it reaches you'],
  up: ['W', 'JUMP', 'Fell', 'before the trunk runs out'],
  net: ['J', 'NET', 'Cornered', 'while the ring fills'],
};
const MISS_SHOW = 2800;
// A miss: the take plays (real ms), the card stays, then black and back to the chute's mouth.
const TAKE_AT = { dash: 60, cut: 60, up: 420, net: 60 };
const RESTART_MS = 2150;
const BLACK_MS = 380;
const UNBLACK_MS = 520;

// ---------- The first croc (worked out once on the table; the trap's ask moves it, see c1At) ----------
const C1 = WEST_CROCS[0];
const C2 = WEST_CROCS[1];
const C3 = WEST_CROCS[2];
const C4 = WEST_CROCS[4];
const EGRETS = [[C3.x + 34, 70, 0.05, 0.12, 0], [C3.x + 70, 58, 0.09, 0.1, 1.7], [C3.x + 104, 78, 0.03, 0.135, 3.1]];
const TOE = TREE.x0 - 34;
// Your x on the table (for his chase).
function youX(u) {
  if (u < T.ASK_D) return LAND[0];
  if (u < T.RUN0) return LAND[0] + DASH_PX * dashX(u - T.ASK_D);
  if (u < T.SNARE) return mix(DASH_END, TRAPX, span(u, T.RUN0, T.SNARE));
  if (u < T.FREE1) return TRAPX + 20 * span(u, T.ASK_J, T.FREE1);
  if (u < T.BURST) return mix(TRAPX + 20, BURSTX, span(u, T.FREE1, T.BURST));
  if (u < T.ASK_N) return skidX(u);
  if (u < T.RUN1) return STOPX;
  if (u < T.TRUNK0) return mix(STOPX, TRUNK_A, span(u, T.RUN1, T.TRUNK0));
  return mix(TRUNK_A, TRUNK_B, span(u, T.TRUNK0, T.JUMP));
}
// The skid: run speed down to nothing, evenly.
const skidX = (u) => {
  const k = span(u, T.BURST, T.ASK_N);
  return mix(BURSTX, STOPX, k * (2 - k));
};
// The dash's ground over its time: quick off the push, slowing through the landing.
const dashX = (ms) => 1 - (1 - clamp01(ms / FILM_DASH_MS)) ** 1.6;
// He wants to be 90 behind you, then goes for the trap (TRAPX - 52, where his jaws close on it), then after you again to the trunk's
// foot (he can't climb it). Speed toward that point, at most 300 px/s, gaining or losing 1200 px/s².
const CHASE = (() => {
  const out = [];
  let x = C1.x + 6;
  let v = 0;
  for (let u = T.HAUL; u <= T.END + 1500; u += 10) {
    const goal = u < T.ASK_J ? youX(u) - 90 : u < T.BITE + 650 ? TRAPX - 38 : Math.min(youX(u) - 110, TOE);
    const vw = Math.max(-40, Math.min(300, (goal - x) * 4.5));
    v += Math.max(-12, Math.min(12, vw - v));
    x += v * 0.01;
    out.push([x, v]);
  }
  return out;
})();
const chaseAt = (u) => CHASE[Math.max(0, Math.min(CHASE.length - 1, Math.round((u - T.HAUL) / 10)))];
// Where he's got to while the trap asks, k 0-1 through it: from where he was to his jaws on you.
const J_REACH = TRAPX - 50;
const xAskJ = (k) => mix(chaseAt(T.ASK_J)[0], J_REACH, ease(k));

// ---------- Lines (Adrian's, Dec 9) ----------
const TALKS = {
  [T.SAY1]: [{ by: 'emman', text: 'Nobody gets out of that mud alive.' }, { by: 'emman', text: 'You’re quick, I’ll give you that.' }],
  [T.SAY2]: [{ by: 'you', text: 'Your crocs aren’t.' }],
  [T.SAY3]: [{ by: 'emman', text: 'But running won’t save you up here.' }],
};
const TALK_AT = [T.SAY1, T.SAY2, T.SAY3];
const TALK_GAP = 200;
const CARD_MS = 2700;

// The camera's spring (raid.js's): starts gently, travels, settles without overshoot. tau 0 jumps (only under black).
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

// ---------- His things: the jaw trap ----------
// His jaw trap: an iron base, two toothed jaws hinged at its ends that meet over the boot, its spring, a chain to a stake in the mud.
// open 0 shut, 1 wide; bent: crushed in a croc's jaws.
function jawTrap(g, x, y, open, bent = 0) {
  const IRON = '#3d3a36';
  const LIT = '#7a7268';
  const INK = 'rgba(10,8,6,.95)';
  g.save();
  g.translate(x, y);
  // The chain back to its stake.
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = '#2c2925';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(-11 - k * 3.4, 0.6 + (k % 2) * 0.3, 1.8, k % 2 ? 0.7 : 1.2, 0, 0, TAU);
    g.stroke();
  }
  seg(g, '#3a2a1c', 2.6, [[-25, 2], [-24, -7]]);
  seg(g, 'rgba(150,120,80,.5)', 0.8, [[-24.8, 1], [-24, -6]]);
  // The base and its spring arm.
  g.fillStyle = IRON;
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.beginPath();
  g.roundRect(-9, -1.6, 18, 2.6, 1);
  g.fill();
  g.stroke();
  seg(g, IRON, 1.6, [[-8, 0.6], [-14, -0.6], [-9, -1.8]]);
  // The jaws: half rings hinged at each end of the base, toothed on the inside, meeting over the boot when shut.
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * 8, -0.5);
    g.rotate(side * (open * 1.25 + bent * 0.3));
    const P = [];
    for (let i = 0; i <= 10; i++) {
      const t = (i / 10) * (PI / 2);
      P.push([-side * (8 - 8 * Math.cos(t)), -8 * Math.sin(t)]);
    }
    seg(g, INK, 3.4, P);
    seg(g, IRON, 2.2, P);
    seg(g, LIT, 0.7, P.map(([a, b]) => [a + side * 0.4, b - 0.5]));
    g.fillStyle = '#9a9284';
    for (let i = 2; i < 10; i += 2) {
      const [a, b] = P[i];
      const [c, d] = P[i + 1];
      const nx = (d - b) * side;
      const ny = -(c - a) * side;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo((a + c) / 2 + nx * 0.9, (b + d) / 2 + ny * 0.9);
      g.lineTo(c, d);
      g.fill();
    }
    g.restore();
  }
  g.restore();
}

// you, boss: the room's player ids. card: the page's title card (not used: this one draws its own). name: what your lines say.
export function perchEntrance(stop, you, boss, card, met, name) {
  // From Area 7's road (`setPerchFrom`, out of the pre-fight's black): down the scaffold first, from the record's start on the lip;
  // straight from the map, on the low crib (RE).
  const from = FROM;
  FROM = null;
  // The camera follows you down, a little ahead the way you face, and low enough to show the floor you're dropping to.
  const downCam = (p) => ({ x: p.x + 70 * (p.f ?? 1), y: p.y + 6, z: 1.5 });
  const START_CAM = downCam(recAt(from ? T.DOWN0 : T.RE));
  let start = null;
  let last = null;
  let barsOut = null;
  let camLast = null;
  let homeV = null;
  let eye = null;
  let trauma = 0;
  let punch = 0;
  let pic = null;
  let west = null;
  let tree = null;
  // The table's clock, the hold on it (talks, card), what's asking.
  let u = from ? T.DOWN0 : T.RE;
  let lastU = null;
  let holdKey = null;
  let holdFrom = 0;
  let talk = null;
  const done = new Set();
  // The asks: when each was passed (its progress then, for the croc to go on from; W: the real ms), what's asking now ({ k, a }), the
  // J presses, the miss going on ({ k, at, x, y }), the last miss for its card, the restart's black.
  const passed = { dash: null, cut: null, up: null, net: null };
  let ask = null;
  let cuts = 0;
  let cutAt = -1e9;
  let upHeld = false;
  // Where W took you off the trunk (Dec 12, Adrian: W did nothing you could see till the trunk's end; now it jumps from where you are).
  let jumpX = null;
  let caught = null;
  let lastMiss = null;
  let blackFrom = null;
  let cued = null;
  let ringSide = 0.7;
  let chaseOn = false;
  // When each "!" popped (real ms: they play out through a held ask): the croc's, yours.
  const bangAt = [null, null];
  let cam = follower();
  const fired = new Set();
  const cueAt = new Map();
  const bits = [];
  let look = { color: '#c8423a', warm: false };
  let songNow = null;
  const TRAP = stop.traps?.[0] ?? [480, 420];
  const once = (k, at, fn) => {
    if (!cueAt.has(k)) cueAt.set(k, at);
    if (u >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const br = (clock, p = 800) => Math.sin(clock / p) * 0.5;
  const cardAge = (now) => (holdKey === 'card' ? now - holdFrom : done.has('card') ? CARD_MS : 0);
  const k0 = (k) => passed[k] ?? 0.5;
  const allPassed = () => passed.dash !== null && passed.cut !== null && passed.net !== null && passed.up !== null;
  // What the dash's ask and the trap's are at (0-1), or where they were passed.
  const dashK = () => (ask?.k === 'dash' ? ask.a : k0('dash'));
  const cutK = () => (ask?.k === 'cut' ? ask.a : k0('cut'));
  const netK = () => (ask?.k === 'net' ? ask.a : k0('net'));
  // Asking for the net (held at ASK_N till it's thrown).
  const netHeld = (s) => s === T.ASK_N && passed.net === null;

  // ---------- You ----------
  const yo = (x, y, f, P, more = {}) => ({ x, y, f, P, st: { ...KIT, pistol: false, slung: more.gun === null }, pivot: -24, gun: SNIPER_GUN, ...more });
  const LOW = 0.7;
  const SHOULDER = [[2, -22], [-2, -35]];
  const OVER = -2;
  const HANDS_DOWN = [[3, -19], [6, -17]];
  const mixR = (A, B, k) => A.map((p, i) => lerpP(p, B[i], k));
  const free = { gun: null, reach: HANDS_DOWN };
  const AIM_EM = Math.atan2(EM[1] - 30 - (YOU[1] - 27), EM[0] - YOU[0]);
  // The run's stride: one distance through every stretch, so the gait never jumps.
  const runD = (x) => x - DASH_END;
  // A run: the game's own sprite at the game's run (Dec 12, latest; it was the film's hand gait).
  const running = (x, y) => ({ x, y, f: 1, ground: true, run: V_MUD * STEP_MS, vy: 0, j: 2, game: true, walkD: runD(x) });
  function youAt(s, clock) {
    const b = br(clock);
    // On the crib's end where the road left you, rifle in hand: round if you'd turned, the rifle up over your shoulder onto your back, a
    // step to the edge, down into a crouch; the leap out over the mud, arms up and out, legs tucking under; down hard in it.
    // Down the scaffold, the jump and the air dash, down in the mud: the record, the game's own body (`game`).
    if (s <= T.STILL) return { ...recAt(s), game: true };
    // Still in the mud, facing on: the beat; round to the croc on its "!" (BANG2), and so while the ring asks.
    if (s < T.ASK_D || (s === T.ASK_D && passed.dash === null)) return { x: LAND[0], y: TRENCH, f: s >= T.BANG2 ? -1 : 1, ground: true, run: 0, vy: 0, j: 2, game: true };
    // The dash: the game's dive and handspring (sniper.js filmDash), out of his jaws.
    // (Dec 12, latest: the game's own sprite, its dive and roll worked out from the press, as in a fight.)
    if (s < T.RUN0) {
      const ms = s - T.ASK_D;
      const x = LAND[0] + DASH_PX * dashX(ms);
      const v = ((DASH_PX * (dashX(ms + 16) - dashX(ms))) / 16) * STEP_MS;
      return { x, y: TRENCH, f: 1, ground: true, run: v, vy: 0, j: 2, dash: ms < 8 * STEP_MS, game: true };
    }
    if (s < T.SNARE) return running(mix(DASH_END, TRAPX, span(s, T.RUN0, T.SNARE)), TRENCH);
    // The trap: your front boot goes into it, you pitch down onto a knee (a hit-stop), both hands to its jaws; each J a wrench at them.
    if (s < T.ASK_J || (s === T.ASK_J && passed.cut === null)) {
      const k = ease(span(s, T.SNARE, T.ASK_J));
      const jolt = ask?.k === 'cut' ? Math.exp(-(clock - cutAt) / 110) : 0;
      const P = { ...mixPose(stand(b), ST('kneel', 5), k), face: 'grit', lean: mix(0.3, 0.42, k) - jolt * 0.22 };
      return yo(TRAPX + 2 * k, TRENCH, 1, P, { gun: null, kneel: k > 0.5, reach: [[mix(3, 12, k), mix(-19, -7, k) - jolt * 2], [mix(6, 15, k), mix(-17, -6, k) - jolt * 2]] });
    }
    // Free: the boot out, up off the knee and away.
    if (s < T.FREE1) {
      const k = span(s, T.ASK_J, T.FREE1);
      const P = { ...mixPose(ST('kneel', 5), ST('crouch', 0), ease(Math.min(1, k * 1.6))), face: 'grit' };
      return yo(mix(TRAPX + 2, TRAPX + 20, ease(k)), TRENCH, 1, P, { gun: null, kneel: k < 0.4, walkD: k > 0.6 ? runD(TRAPX + 20 * k) : undefined, run: true, reach: undefined });
    }
    if (s < T.BURST) return running(mix(TRAPX + 20, BURSTX, span(s, T.FREE1, T.BURST)), TRENCH);
    // He bursts out ahead: you dig in and skid, low, leaning back off his jaws, a hand going to the net on your belt; held there while the
    // ring asks (a tremble). K: the arm back, over and out (the net's thrown at LOOSE); a breath; off again past him.
    // (Dec 12, last: the skid on the game's sprite, its own braking; the film's pose from the net's ring on.)
    if (s < T.ASK_N) {
      const k = span(s, T.BURST, T.ASK_N);
      return { x: skidX(s), y: TRENCH, f: 1, ground: true, run: (((STOPX - BURSTX) * (2 - 2 * k)) / (T.ASK_N - T.BURST)) * STEP_MS, vy: 0, j: 2, game: true };
    }
    if (netHeld(s)) {
      const k = ease(span(s, T.BURST, T.ASK_N));
      const tremble = ask?.k === 'net' ? Math.sin(clock / 37) * 0.5 : 0;
      const P = { ...mixPose(stand(b), ST('crouch', 0), 0.55 * k), face: 'grit', lean: mix(0.25, -0.2, k) };
      return yo(skidX(s) + tremble * 0.3, TRENCH, 1, P, { gun: null, reach: [[mix(3, -2, k), mix(-19, -24, k)], lerpP([6, -17], NET_HIP, k)] });
    }
    if (s < T.RUN1) {
      const k = span(s, T.ASK_N, T.RUN1);
      const up = ease(span(s, T.ASK_N, T.LOOSE + 60));
      const P = { ...mixPose(ST('crouch', 0), stand(b), 0.4 + 0.6 * up), face: 'grit', lean: mix(-0.2, 0.22, up) - 0.1 * ease(span(s, T.LOOSE + 120, T.RUN1)) };
      return yo(STOPX + 6 * ease(span(k, 0.6, 1)), TRENCH, 1, P, { gun: null, reach: [[mix(-2, 4, up), mix(-24, -20, up)], netHand(s)] });
    }
    if (s < T.TRUNK0) return running(mix(STOPX, TRUNK_A, span(s, T.RUN1, T.TRUNK0)), TRENCH);
    if (s < T.JUMP) {
      const x = mix(TRUNK_A, TRUNK_B, span(s, T.TRUNK0, T.JUMP));
      return running(x, treeTop(x));
    }
    // Off the butt end and across, arms reaching for the bank's lip; caught by the forearm, hung a beat, up over it.
    if (s < T.CATCH) {
      const k = span(s, T.JUMP, T.CATCH);
      const jx = jumpX ?? TRUNK_B;
      const h = 44 + (TRUNK_B - jx) * 0.12;
      const [x, y] = drop([jx, treeTop(jx)], CATCH, k, h);
      // (Dec 12, last: the game's own jump; the film's hang takes over on the catch.)
      const dk = 16 / Math.max(1, T.CATCH - T.JUMP);
      const vy = ((drop([jx, treeTop(jx)], CATCH, Math.min(1, k + dk), h)[1] - y) / 16) * STEP_MS;
      return { x, y, f: 1, ground: false, run: ((CATCH[0] - jx) / (T.CATCH - T.JUMP)) * STEP_MS, vy, j: 1, game: true };
    }
    if (s < T.CLIMB0) {
      const sw = Math.sin(span(s, T.CATCH, T.CLIMB0) * PI) * 0.06;
      const P = { ...stand(b), face: 'grit', feet: [{ x: 2, y: 1.5, ang: 0.25, st: false }, { x: -2.5, y: 2.5, ang: 0.1, st: false }] };
      return yo(CATCH[0], CATCH[1], 1, P, { gun: null, rot: sw, reach: [[GRIP - 3, -HANG + 1], [GRIP, -HANG]] });
    }
    if (s < T.CLIMB1) {
      const k = span(s, T.CLIMB0, T.CLIMB1);
      const x = mix(CATCH[0], UP_AT, ease(span(k, 0.35, 1)));
      const y = mix(CATCH[1], P1.y, ease(span(k, 0, 0.7)));
      const P = { ...airPose(0.2, 0.7 * Math.sin(PI * k)), face: 'grit' };
      // The hand stays planted on the bank's top till it's at the hip, then lets go.
      const hand = [P1.x + 2 - x, P1.y - y];
      const off = span(hand[1], -14, -8);
      return yo(x, y, 1, P, { gun: null, reach: [[6, -14], [mix(hand[0], 4, off), mix(hand[1], -13, off)]] });
    }
    // Up: a breath, three steps to where the fight starts you; a look back down at the croc at the trunk; round to the stand when the
    // bush moves; the rifle off your back and onto him.
    if (s < T.LAND) {
      const k = span(s, T.CLIMB1, T.LAND);
      const x = mix(UP_AT, YOU[0], walkU(span(k, 0.25, 1)));
      const P = k < 0.25 ? { ...mixPose(ST('crouch', 0), stand(b), ease(k / 0.25)), face: 'grit' } : undefined;
      return yo(x, YOU[1], 1, P, { ...free, walkD: P ? undefined : x });
    }
    const f = s >= T.TURN && s < T.FACE ? -1 : 1;
    const up = { ...stand(b), face: 'cold', tilt: f < 0 ? 0.16 : 0 };
    if (s < T.RIFLE) return yo(YOU[0], YOU[1], f, up, free);
    if (s < T.RIFLE + 300) return yo(YOU[0], YOU[1], 1, up, { ...free, reach: mixR(HANDS_DOWN, SHOULDER, ease(span(s, T.RIFLE, T.RIFLE + 300))) });
    const k = ease(span(s, T.RIFLE + 300, T.RIFLE + 1000));
    const a = mix(OVER, AIM_EM, k);
    return yo(YOU[0], YOU[1], 1, { ...stand(b), face: 'cold' }, { aim: a, reach: k < 0.01 ? SHOULDER : rifleHold(a, mix(0.45, 0.8, k)) });
  }

  // ---------- Emman ----------
  const eo = (x, y, f, P, more = {}) => ({ x, y, f, P, ...more });
  const REST = [[3, -19], [6, -17]];
  const T_BACK = [-9, -11];
  const T_OUT = [15, -27];
  const NET_HIP = [-6, -16];
  const NET_BACK = [-10, -34];
  const NET_OUT = [17, -26];
  function throwHand(s) {
    if (s < T.THROW + 320) return lerpP(REST[1], T_BACK, ease(span(s, T.THROW, T.THROW + 320)));
    if (s < T.RELEASE + 120) return lerpP(T_BACK, T_OUT, ease(span(s, T.THROW + 320, T.RELEASE + 60)));
    return lerpP(T_OUT, REST[1], ease(span(s, T.RELEASE + 300, T.RELEASE + 900)));
  }
  function throwLean(s) {
    if (s < T.THROW + 320) return 0.06 * ease(span(s, T.THROW, T.THROW + 320));
    if (s < T.RELEASE + 200) return mix(0.06, 0.2, ease(span(s, T.THROW + 320, T.RELEASE)));
    return 0.2 * (1 - ease(span(s, T.RELEASE + 200, T.RELEASE + 900)));
  }
  // Your net hand: at the belt while it asks, back over the shoulder, then over and out at him (LOOSE), and down.
  function netHand(s) {
    if (s < T.ASK_N + 110) return lerpP(NET_HIP, NET_BACK, ease(span(s, T.ASK_N, T.ASK_N + 110)));
    if (s < T.LOOSE + 60) return lerpP(NET_BACK, NET_OUT, ease(span(s, T.ASK_N + 110, T.LOOSE + 40)));
    return lerpP(NET_OUT, [6, -17], ease(span(s, T.LOOSE + 200, T.RUN1)));
  }
  function emAt(s, clock) {
    const b = br(clock, 760);
    const rise = ease(span(s, T.RISE0, T.RISE1));
    if (s < T.THROW) return eo(EM[0], EM[1], -1, { ...mixPose(ST('crouch', 1), stand(b), rise), face: s < T.SAY1 ? 'calm' : 'menace' }, { reach: REST, hid: 1 - rise });
    return eo(EM[0], EM[1], -1, { ...stand(b), face: s < T.RELEASE + 200 ? 'focus' : 'menace', lean: throwLean(s) }, { reach: [REST[0], throwHand(s)], hid: 0 });
  }
  function handW(o) {
    const f = o.f ?? 1;
    const [rx, ry] = o.reach?.[1] ?? [6, -17];
    return [o.x + rx * f, o.y + ry];
  }
  function trapAt(s, clock) {
    if (s < T.RELEASE) return { at: handW(emAt(s, clock)), fly: false, held: true };
    const k = span(s, T.RELEASE, T.SET);
    const a = handW(emAt(T.RELEASE, clock));
    const [x, y] = drop(a, TRAP, k, 34);
    return { at: [x, y], fly: k < 1, held: false };
  }

  // ---------- Bodies, lit ----------
  const youDraw = (h, o, clock) => hero(h, o.x, o.y, o, clock);
  // The game's own sprite (Dec 12, latest), on the table's clock so a hold or a hit-stop holds its pose; its own id.
  const gameMe = gameBody(90);
  // Hands free, the pistol holstered, as the film's own body has them (Dec 12, last: it came and went at every hand-off).
  const gameDraw = (h, o) => gameMe(h, { ...o, noGun: true }, { t: u + 99984, x: o.x, y: o.y }, u + 1e5);
  // A hand-off between the game's sprite and the film's posed body: the last of the one dissolves off the other over SWAP_MS (real).
  const SWAP_MS = 150;
  let lastYou = null;
  let swap = null;
  function emDraw(h, o, clock) {
    h.save();
    h.translate(o.x, o.y);
    h.scale(o.f ?? 1, 1);
    const bo = { t: clock, pose: o.P, walkD: o.walkD ?? null, skin: o.skin, aim: null };
    if (o.P === undefined && o.walkD == null) bo.pose = stand();
    emmanBody(h, bo, 0, 0, false, look, o.reach ?? null, null, null);
    h.restore();
  }
  // lift: a floor on the light where you stand (Dec 12, last: in the wallow's dark you were a dark shape on dark mud).
  function put(g, o, draw, clock, lift = 0) {
    litHero(g, o, (h) => draw(h, o, clock), Math.max(lift, pitSun(o.x, o.y - 26)), lift ? PIT_SHADE * 0.5 : PIT_SHADE);
  }
  // Soft shadows on whatever's under you: the lip, the stump, the bank floors, the mud; the trunk's top under it.
  const FLOORS = [[-6000, LEFT, RIM], ...WEST.map((p) => [p.x, p.x + p.w, p.y]), ...PLAT.map((p) => [p.x, p.x + p.w, p.y]), [LEFT, 2400, TRENCH]];
  function shadow(g, x, y, k = 1) {
    let fy = FLOORS.filter(([a, b, f]) => x > a && x < b && f >= y - 2).sort((p, q) => p[2] - q[2])[0]?.[2];
    if (x > TREE.x0 && x < TREE.x1 && treeTop(x) >= y - 2) fy = Math.min(fy ?? 1e9, treeTop(x));
    if (fy === undefined) return;
    const h = fy - y;
    const a = Math.max(0, 1 - h / 220) * 0.5 * k;
    if (a > 0.02) glow(g, '8,10,8', x, fy + 0.5, 15 + h * 0.08, a, 4);
  }

  // ---------- The crocs ----------
  // The first: waiting in the far water under the chute's mouth; his head up at the bones' rattle; his lunge at you as you land (held in
  // the air while the ring asks); jaws shut on air, back down; out after you; his jaws on the empty trap; after you to the trunk's foot,
  // rearing at it as you run up; down.
  function lungeOf(s) {
    if (s < T.LUNGE) return 0;
    if (s < T.ASK_D) return 0.06 * span(s, T.LUNGE, T.ASK_D);
    const uk = 0.06 + 0.1 * ease(dashK());
    if (s === T.ASK_D && passed.dash === null) return uk;
    if (s < T.ASK_D + 220) return mix(uk, 0.26, span(s, T.ASK_D, T.ASK_D + 220));
    return mix(0.26, 1, span(s, T.ASK_D + 220, T.ASK_D + 1150));
  }
  function c1At(s) {
    if (s < T.HAUL) return { lying: true, x: C1.x, z: C1.z, lunge: lungeOf(s) };
    let [x, v] = chaseAt(s);
    if (s >= T.ASK_J) {
      if (s === T.ASK_J && passed.cut === null) x = xAskJ(cutK());
      else x += (xAskJ(k0('cut')) - chaseAt(T.ASK_J)[0]) * (1 - ease(span(s, T.ASK_J, T.BITE)));
    }
    const z = mix(C1.z, 4, ease(span(s, T.HAUL, T.HAUL + 500)));
    return { lying: false, x, v, z };
  }
  function drawC1(g, s, now, layer) {
    if (caught && caught.k !== 'up') return;
    const c = c1At(s);
    if ((c.z > 0 ? 'back' : 'front') !== layer) return;
    const [px, py] = pr(c.x, TRENCH, c.z);
    const sc = sOf(c.z);
    if (c.lying) {
      // Dec 12, latest: asleep till you've been down a beat; the eye opens (EYE), the head a hair up; on his "!" it snaps up (BANG).
      const alert = s < T.BANG ? 0.12 * ease(span(s, T.EYE, T.BANG)) : mix(0.12, 0.6, easeOut(span(s, T.BANG, T.BANG + 140)));
      const me = s >= T.EYE && s < T.ASK_D + 1300 ? { x: LAND[0] + 40 } : undefined;
      const L = c.lunge;
      lyingCroc(g, px, py, sc, C1.x, TRENCH, { f: 1, me, sleep: s < T.EYE, alert, bite: L > 0 && L < 1 ? CROC_BITE * (1 - L) : 0, flat: 0.55, ph: C1.ph }, now);
      return;
    }
    // On land: the trap's ask has his jaws coming open as he closes; on the trap, the snap and a shake; rearing at the trunk.
    const rr = span(s, T.REAR, T.REAR + 1500);
    const rear = rr > 0 && rr < 1 ? Math.sin(rr * PI) : 0;
    const snapO = rr > 0 && rr < 1 ? Math.max(0, Math.sin(rr * PI * 4)) : 0;
    const asking = s === T.ASK_J && passed.cut === null;
    const near = asking ? ease(cutK()) : s >= T.ASK_J ? Math.max(0, 1 - span(s, T.BITE - 160, T.BITE)) * ease(k0('cut')) + span(s, T.ASK_J, T.BITE - 160) * 0.8 : 0;
    const bit = s >= T.BITE && s < T.BITE + 700;
    const open = bit ? 0.04 : Math.max(near * 0.85, snapO * 0.8, s > T.LAND + 1600 ? 0 : 0.08);
    const shake = bit ? Math.sin((s - T.BITE) / 38) * 3 * (1 - span(s, T.BITE, T.BITE + 700)) : 0;
    const run = clamp01(Math.abs(c.v) / 200);
    behindFronts(g, c.z, () => landCroc(g, px, py, 1, (c.x - C1.x) / 7, { run, open, low: shake + (s > T.REAR + 1500 ? 5 : 0), dip: shake, rear: rear * 16, lift: rear * 0.55, walking: Math.abs(c.v) > 8, sleep: false }, now, CROC_S * sc), crocBox(px, py, sc));
    if (run > 0.3) for (const k of [0, 0.5]) {
      const age = (((c.x - C1.x) / 7 / TAU + k) % 1 + 1) % 1;
      glow(g, '60,48,34', px - (58 + age * 16) * CROC_S * sc, py - 2 - age * 6, (3 + age * 7) * sc, 0.3 * (1 - age) * run, 2);
    }
  }
  function drawC2(g, s, now) {
    const [px, py] = pr(C2.x, TRENCH, C2.z);
    const k = span(s, T.C2 - 300, T.C2 + 1100);
    const awake = s > T.C2 - 900 || (s >= T.RATTLE && s < T.SPIT + 2400);
    lyingCroc(g, px, py, sOf(C2.z), C2.x, TRENCH, { f: 1, sleep: !awake, alert: awake ? 0.2 : 0, bite: k > 0 && k < 1 ? CROC_BITE * (1 - k) : 0, flat: 1, ph: C2.ph }, now);
  }
  function drawC3(g, s, now) {
    const [px, py] = pr(C3.x, TRENCH, C3.z);
    const k = span(s, T.C3 - 200, T.C3 + 1200);
    behindFronts(g, C3.z, () => lyingCroc(g, px, py, sOf(C3.z), C3.x, TRENCH, { f: 1, sleep: s < T.C3 - 700, alert: s > T.C3 - 700 ? 0.25 : 0, bite: k > 0 && k < 1 ? CROC_BITE * (1 - k) : 0, flat: 1, ph: C3.ph }, now), crocBox(px, py, sOf(C3.z)));
  }
  // The one that cuts you off (Dec 10): lying in the near water facing you; as you come level he bursts up and out onto your way, jaws wide
  // (held while the ring asks, creeping in as it fills); the net comes down over him, jaws shut, legs scrabbling, pinned there after.
  const C4_HELD = { open: 0, low: 2, lift: 0, rear: 0, dip: 0, walking: false, run: 0 };
  const c4Held = () => sprite('perchc4held', [-150, -34, 200, 44], (h) => crocLand(h, 0, 0, C4_HELD));
  function c4At(s) {
    const k = ease(span(s, T.BURST, T.ASK_N));
    const reach = netHeld(s) ? ease(netK()) : s >= T.ASK_N ? ease(k0('net')) : 0;
    const x = mix(C4.x, CUT_HEAD[0], k) - 18 * reach;
    const z = mix(C4.z, CUT_HEAD[1], k);
    return { x, z, k, reach };
  }
  function drawC4(g, s, now) {
    if (caught?.k === 'net') return;
    const [px0, py0] = pr(C4.x, TRENCH, C4.z);
    if (s < T.BURST) {
      const awake = s > T.BURST - 1200;
      behindFronts(g, C4.z, () => lyingCroc(g, px0, py0, sOf(C4.z), C4.x, TRENCH, { f: C4.f, sleep: !awake, alert: awake ? 0.3 : 0, flat: 1, ph: C4.ph }, now), crocBox(px0, py0, sOf(C4.z)));
      return;
    }
    const c = c4At(s);
    const [px, py] = pr(c.x, TRENCH, c.z);
    const sc = sOf(c.z);
    const on = s >= T.NET_ON;
    const life = netLife('perchC4', on, now);
    const thr = on ? Math.exp(-(s - T.NET_ON) / 2600) : 0;
    const pose = on
      ? { ...C4_HELD, low: 2 + Math.sin(now / 70) * 0.8 * thr, dip: Math.sin(now / 55) * 1.2 * thr, walking: thr > 0.15, run: 0.6 * thr }
      : { open: 0.15 + 0.75 * c.k + 0.1 * c.reach, low: 6 * (1 - c.k), rear: 10 * c.k, lift: 0.4 * c.k, dip: 0, walking: false, run: 0.5 * c.k };
    // The water still round him while he's half out of it.
    behindFronts(g, c.z, () => {
      landCroc(g, px, py, C4.f, on ? now / (thr > 0.15 ? 60 : 1e9) : C4.ph, pose, now, CROC_S * sc);
      if (life) {
        g.save();
        g.translate(px, py);
        g.scale(C4.f * CROC_S * sc, CROC_S * sc);
        // Down in the pit's shade like him (the cords' cream was the brightest thing on screen), his hide through the mesh.
        g.globalAlpha = 0.62;
        stampNet(g, 'perchc4', c4Held(), { mode: 'drape', cell: 10, R: 6, cap: 5, ground: 0.6, lift: 0.8 }, now, life);
        g.restore();
      }
    }, crocBox(px, py, sc));
    if (!on && c.k < 1) {
      const wa = 0.5 * (1 - c.k);
      ell(g, `rgba(52,58,38,${wa.toFixed(3)})`, px + 40 * sc, py + 1, 70 * sc, 5 * sc);
    }
  }
  // The net in flight: off your hand, spinning open, down over his back.
  function drawNetFly(g, s, now) {
    if (s < T.LOOSE || s >= T.NET_ON) return;
    const k = span(s, T.LOOSE, T.NET_ON);
    const a = handW(youAt(T.LOOSE, now));
    const c = c4At(T.NET_ON);
    const [bx, by] = pr(c.x - C4.f * 40, TRENCH - 16, c.z);
    const [x, y] = drop(a, [bx, by], k, 26);
    g.save();
    g.translate(x, y);
    g.scale(1, mix(0.7, 0.42, k));
    Fx.netShape(g, mix(6, 24, ease(k)), s / 70);
    g.restore();
  }
  // The net rolled up in your hand while the ring asks and as you wind up.
  function drawNetBall(g, s, now) {
    if (s < T.BURST + 120 || s >= T.LOOSE) return;
    const o = youAt(s, now);
    if (!o) return;
    const [x, y] = handW(o);
    ell(g, 'rgba(36,24,10,.9)', x, y, 5.4, 4.4);
    ell(g, '#cdbb8c', x, y, 4.4, 3.4);
    seg(g, 'rgba(36,24,10,.8)', 0.8, [[x - 4, y - 1], [x + 4, y + 1]]);
    seg(g, 'rgba(36,24,10,.8)', 0.8, [[x - 2, y - 3], [x + 1, y + 3.2]]);
    ell(g, '#d6a838', x + 3.6, y + 2.4, 1.3, 1.3);
  }
  // Taken (Dec 10: it used to only rear straight up). Off the trunk he's waiting under where you fall: up, the snap, down. Run down by
  // one (the dash, the trap: the first croc from behind; the net: the one ahead), he drives in low from his side, snaps, and drags you
  // back under the way he came; then the rings and bubbles where you went, till the black.
  const TAKE_F = { dash: 1, cut: 1, net: -1, up: 1 };
  function takePlace(k, x, p) {
    if (k === 'up') return { x: x + 46, tilt: 0 };
    const f = TAKE_F[k];
    const inn = ease(span(p, 0, 0.24));
    return { x: x - f * (70 * (1 - inn) + 56 * ease(span(p, 0.46, 0.86))), tilt: f * 0.26 * (1 - inn) };
  }
  function drawTake(g, now) {
    const since = now - caught.at - TAKE_AT[caught.k];
    if (since < 0) return;
    const p = since / CROC_TAKE_MS;
    const f = TAKE_F[caught.k];
    if (p < 1) {
      const P = takePlace(caught.k, caught.x, p);
      g.save();
      g.translate(P.x, TRENCH);
      g.rotate(P.tilt);
      g.translate(-P.x, -TRENCH);
      drawCrocTake(g, P.x, TRENCH, clamp01(p + (caught.k === 'up' ? 0 : 0.06)), now, f);
      g.restore();
    }
    // Where you went under: a dark slick, rings going out, bubbles.
    const end = takePlace(caught.k, caught.x, 1).x;
    const w = since - CROC_TAKE_MS * 0.78;
    if (w <= 0) return;
    ell(g, `rgba(20,18,12,${(0.3 * Math.min(1, w / 300)).toFixed(3)})`, end, TRENCH + 0.5, 34, 4.2);
    g.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const k = (w - i * 230) / 900;
      if (k <= 0 || k >= 1) continue;
      g.strokeStyle = `rgba(200,210,170,${(0.45 * (1 - k)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(end, TRENCH, 10 + 58 * easeOut(k), 2 + 6 * easeOut(k), 0, 0, TAU);
      g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const k = ((w + i * 290) % 760) / 760;
      const bx = end + [-14, 9, -3, 19][i] + Math.sin(w / 300 + i) * 2;
      const by = TRENCH - 0.6 + [1.5, -1, 2.6, 0.2][i];
      const r = (1.2 + (i % 3) * 0.7) * (k < 0.8 ? 1 : 1 + (k - 0.8) * 4);
      g.strokeStyle = `rgba(210,214,186,${(0.6 * (k < 0.8 ? 1 : (1 - k) * 5)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(bx, by, r, r * 0.6, 0, 0, TAU);
      g.stroke();
    }
  }
  // The egrets: pale, standing in the mud, stepping and pecking; off and up out of the pit on his lunge, wings beating, legs trailing.
  function drawEgrets(g, s, now) {
    const d = s - (T.C3 + 60);
    for (const [x0, z, vx, vy, ph] of EGRETS) {
      const [px, py] = pr(x0, TRENCH, z);
      const k = sOf(z) * 0.95;
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      const BODY = '#d8d4c4';
      const INK = 'rgba(24,26,20,.85)';
      if (d < 0) {
        const peck = Math.max(0, Math.sin(now / 900 + ph * 2)) ** 8;
        g.translate(px, py);
        g.scale(k, k);
        g.strokeStyle = '#1c1c18';
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(-2, 0);
        g.lineTo(-1, -12);
        g.moveTo(2, 0);
        g.lineTo(1, -12);
        g.stroke();
        g.fillStyle = BODY;
        g.strokeStyle = INK;
        g.lineWidth = 0.9;
        g.beginPath();
        g.ellipse(0, -16, 8, 4.4, -0.25, 0, TAU);
        g.fill();
        g.stroke();
        const hx = 7 + peck * 6;
        const hy = -30 + peck * 16;
        g.strokeStyle = BODY;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(5, -18);
        g.bezierCurveTo(10, -22, 2, -25, hx, hy);
        g.stroke();
        ell(g, BODY, hx, hy, 2.4, 2);
        seg(g, '#d6a838', 1.1, [[hx + 1.6, hy], [hx + 8, hy + 1 + peck * 3]]);
        ell(g, '#141410', hx + 0.8, hy - 0.6, 0.5, 0.5);
      } else {
        const x = px + vx * d + Math.sin(d / 380 + ph) * 6;
        const y = py - 18 - vy * d * (1 + d / 2600);
        if (y < -500) {
          g.restore();
          continue;
        }
        const w = Math.sin(d / 70 + ph);
        g.translate(x, y);
        g.scale(k, k);
        seg(g, '#1c1c18', 1, [[-6, 1], [-15, 3]]);
        g.fillStyle = BODY;
        g.strokeStyle = INK;
        g.lineWidth = 0.9;
        for (const side of [1, -1]) {
          g.beginPath();
          g.moveTo(-3, -1);
          g.quadraticCurveTo(-2 + side * 2, -1 - w * 14 * side, 6 + side * 2, -2 - w * 18 * side);
          g.quadraticCurveTo(4, -2 - w * 6 * side, 3, -1);
          g.closePath();
          g.fill();
          g.stroke();
        }
        g.beginPath();
        g.ellipse(0, 0, 7, 3, 0, 0, TAU);
        g.fill();
        g.stroke();
        ell(g, BODY, 7, -1.5, 2.6, 2.2);
        seg(g, '#d6a838', 1, [[9, -1.4], [15, -0.6]]);
      }
      g.restore();
    }
  }
  // The rest lie there; the bones' rattle lifts their heads ("dinner"), and they watch a while after you've gone.
  function drawSleepers(g, s, now, layer, l, r) {
    const lift = s >= T.RATTLE ? 0.32 * ease(span(s, T.RATTLE, T.RATTLE + 500)) * (1 - span(s, T.SPIT + 3000, T.SPIT + 5000)) : 0;
    for (const c of WEST_CROCS) {
      if (c.chase || c === C4 || c.x < l - 260 || c.x > r + 260) continue;
      if ((c.z > 0 ? 'back' : 'front') !== layer) continue;
      const [px, py] = pr(c.x, TRENCH, c.z);
      behindFronts(g, c.z, () => lyingCroc(g, px, py, sOf(c.z), c.x, TRENCH, { f: c.f, sleep: lift < 0.05, alert: lift, ph: c.ph }, now), crocBox(px, py, sOf(c.z)));
    }
  }

  // ---------- The camera ----------
  // [target, tau]: slow moves, still on the talk; tau 0 only under black; a tight follow on the run; a slow push in while a ring asks.
  function shot(s, clock) {
    // Down the scaffold, following you; on the crib (a restart starts here, the spring from rest); then down and in with the leap: the
    // crib, the croc under it and where you land, in one frame.
    // Dec 12, latest: after you down the scaffold (a restart starts on the low crib, the spring from rest); wide on the jump and the dash
    // to hold the crib's end, the croc and where you come down; then a slow creep in on the two of you through the quiet; snapped in on his
    // "!", out a touch for yours; then his lunge.
    const sn = pr(C1.x + SNOUT_DX, TRENCH, C1.z);
    if (s < T.HOP - 150) return [downCam(youAt(s, clock)), 1000];
    if (s < T.LAND0 + 120) return [{ x: (EDGE[0] + LAND[0]) / 2 + 30, y: TRENCH - 74, z: 1.38 }, 650];
    if (s < T.BANG) return [{ x: (LAND[0] + sn[0]) / 2 + 12, y: TRENCH - 66, z: 1.72 + 0.14 * ease(span(s, T.EYE - 300, T.BANG)) }, 1700];
    if (s < T.BANG2) return [{ x: sn[0] + 10, y: sn[1] - 32, z: 2.1 }, 520];
    if (s < T.LUNGE) return [{ x: (LAND[0] + sn[0]) / 2 + 4, y: TRENCH - 56, z: 2.0 }, 420];
    // His lunge: in on the two of you; the push while it asks.
    if (s <= T.ASK_D) {
      const push = ask?.k === 'dash' ? ease(ask.a) * 0.22 : 0;
      return [{ x: LAND[0] - 10, y: TRENCH - 44, z: 2.05 + push }, 900];
    }
    // The dash: in close with you through the dive and the handspring (pulled out it read small and dark on the mud).
    if (s < T.RUN0) return [{ x: youAt(s, clock).x + 20, y: TRENCH - 42, z: 2.05 }, 420];
    // The run: ahead of you, low enough for the water and the crocs.
    if (s < T.SNARE) return [{ x: youAt(s, clock).x + 130, y: TRENCH - 50, z: 1.6 }, 650];
    // The trap: you down on the knee, him coming from the left; the push while it asks.
    if (s < T.FREE1) {
      const push = ask?.k === 'cut' ? ease(ask.a) * 0.2 : 0;
      return [{ x: TRAPX - 70, y: TRENCH - 44, z: 1.85 + push }, 800];
    }
    if (s < T.BURST - 150) return [{ x: youAt(s, clock).x + 130, y: TRENCH - 52, z: 1.6 }, 650];
    // Cut off: you and his jaws across your way, the first croc behind; the push while it asks; out a little as the net flies.
    if (s < T.RUN1) {
      const push = ask?.k === 'net' ? ease(ask.a) * 0.2 : 0;
      return [{ x: STOPX + 30, y: TRENCH - 46, z: 1.9 + push - (s >= T.LOOSE ? 0.15 : 0) }, 700];
    }
    if (s < T.TRUNK0 - 300) return [{ x: youAt(s, clock).x + 130, y: TRENCH - 52, z: 1.6 }, 650];
    // Up the trunk: ahead of you and up with you, the gap and the bank coming into frame.
    if (s < T.JUMP) return [{ x: youAt(s, clock).x + 150, y: treeTop(youAt(s, clock).x) - 46, z: 1.55 }, 700];
    // The jump, the catch and the pull up: the gap, the trunk's end and the bank's lip.
    if (s < T.CLIMB1) return [{ x: (TRUNK_B + P1.x) / 2 + 40, y: P1.y - 18, z: 1.75 }, 700];
    // Up: wider, the bank you're on and the croc rearing at the trunk's foot below.
    if (s < T.RUSTLE) return [{ x: (YOU[0] + TOE) / 2 + 40, y: 380, z: 1.3 }, 1500];
    if (s < T.SAY1 + 50) return [{ x: EM[0] - 30, y: EM[1] - 34, z: 2.4 }, 2200];
    if (s < T.SAY2 + 50) return [{ x: YOU[0] + 30, y: YOU[1] - 34, z: 2.4 }, 1600];
    if (s < T.THROW) return [{ x: EM[0] - 30, y: EM[1] - 34, z: 2.4 }, 1600];
    if (s < T.RIFLE) return [{ x: (EM[0] + TRAP[0]) / 2 - 60, y: 300, z: 1.25 }, 1300];
    if (s < T.CARD) return [{ x: YOU[0] + 60, y: YOU[1] - 40, z: 2.3 }, 1300];
    return [homeV ?? { x: 480, y: 232, z: 1 }, 1400];
  }
  // Handheld on the run only (and a little in the ride's glide).
  const handOf = (s) => (s > T.LAND0 && s < T.CLIMB1 + 300 ? 0.7 : 0);

  // ---------- Effects ----------
  const burst = (x, y, n, cols, v, up, life, size = 2.4, kind = 'bit', floor = Infinity) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = v * (0.3 + Math.random() * 0.7);
      bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - up * (0.5 + Math.random() * 0.5), life: life * (0.6 + Math.random() * 0.4), max: life, s: size * (0.6 + Math.random() * 0.8), c: cols[i % cols.length], kind, floor, spin: Math.random() * 6 });
    }
  };
  const dust = (x, y, n, k = 1, c = '128,110,84') => {
    for (let i = 0; i < n; i++) {
      const side = (i % 2 ? 1 : -1) * (0.5 + Math.random());
      bits.push({ x: x + side * 6, y: y - 3, vx: side * 0.55 * k, vy: -0.12 - Math.random() * 0.15, life: 55 + Math.random() * 25, max: 80, s: 4 + Math.random() * 3, c, kind: 'puff', floor: Infinity, spin: 0 });
    }
  };
  const MUDS = ['#2a2218', '#3a2e20', '#4a3c2a', '#5a5a3a'];
  const WATERS = ['#c8ccb0', '#8a9070', '#3a3424', '#5a5a3a'];
  const splat = (x, n, k = 1) => burst(x, TRENCH - 2, n, MUDS, 1.6 * k, 1.8 * k, 34, 2, 'bit', TRENCH + 2);
  const LEAVES = ['#9a7a44', '#7a5c34', '#6c7a3a', '#b08a50'];

  // His bush on the stand: a fern clump, stood up taller than wide so it covers him crouched; it shakes as he stirs.
  const BUSH_K = 0.68;
  function drawBush(g, s, now, front) {
    const sh = span(s, T.RUSTLE, T.RUSTLE + 900);
    const lean = (sh > 0 && sh < 1 ? Math.sin(sh * PI * 3) * (1 - sh) * 0.12 : 0) + (s > T.RISE0 ? -0.05 * ease(span(s, T.RISE0, T.RISE1)) : 0);
    g.save();
    g.translate(BUSH[0], BUSH[1]);
    g.scale(BUSH_K, BUSH_K * 1.9);
    g.translate(-BUSH[0], -BUSH[1]);
    drawFernClump(g, BUSH[0], BUSH[1] - 4, front, lean, now, 0.2);
    g.restore();
  }

  // ---------- The asks' moves ----------
  function cueAsk(k) {
    if (cued === k) return;
    cued = k;
    play('ping');
    punch = Math.max(punch, 0.35);
    if (k === 'dash') (play('slowin'), play('heartbeat'));
    if (k === 'cut') (play('heartbeat'), playP('growl', -0.5, 0.9));
    if (k === 'net') (play('slowin'), play('heartbeat'));
  }
  // A miss: the take plays where you are (real ms), its card, then black and back to the chute's mouth.
  function miss(k, now) {
    const p = youAt(u, now) ?? { x: TRUNK_B, y: treeTop(TRUNK_B) };
    caught = { k, at: now, x: p.x, y: p.y, splashed: false };
    lastMiss = { k, at: now };
    ask = null;
    if (k === 'up') {
      play('whoosh');
      trauma = Math.max(trauma, 0.25);
    } else {
      play('bite');
      play('hitbig');
      play('bigsplash');
      trauma = 0.7;
      punch = 0.9;
    }
  }
  // Back to RE: every ask again, every cue after it again; the camera starts afresh there (under black).
  function restartAt(now, to) {
    u = to;
    lastU = null;
    for (const k of Object.keys(passed)) passed[k] = null;
    ask = null;
    cuts = 0;
    caught = null;
    cued = null;
    jumpX = null;
    // Every cue after it again; one before it (a Skip from the walk) never plays late.
    for (const [k, at] of cueAt) at >= to - 1 ? fired.delete(k) : fired.add(k);
    bits.length = 0;
    trauma = 0;
    punch = 0;
    cam = follower();
    blackFrom = now - BLACK_MS;
    lastYou = null;
    swap = null;
  }

  // Dev only: the film's state, for a still that comes out wrong (url-shot.mjs EVAL).
  if (DEV) globalThis.perchDev = () => JSON.stringify({ u, eye, caught, ask, start, last, barsOut, pic: !!pic, west: !!west });
  return {
    tick(now) {
      const rdt = last === null ? 0 : Math.max(0, Math.min(100, now - last));
      last = now;
      if (start === null) {
        start = now;
        if (DEV) {
          u = DEV.at;
          quiet = DEV.at > 0;
          for (const k of TALK_AT) if (DEV.at > k) done.add(k);
          if (DEV.at > T.CARD && !DEV.card) done.add('card');
          if (DEV.at > T.ASK_D) passed.dash = 0.5;
          if (DEV.at > T.ASK_J) passed.cut = 0.5;
          if (DEV.at > T.ASK_N) passed.net = 0.5;
          if (DEV.at >= T.JUMP) passed.up = now;
          if (DEV.ask !== null && (DEV.at === T.ASK_D || DEV.at === T.ASK_J || DEV.at === T.ASK_N)) ask = { k: DEV.at === T.ASK_D ? 'dash' : DEV.at === T.ASK_J ? 'cut' : 'net', a: DEV.ask };
          if (DEV.ask !== null && DEV.at >= T.W0 && DEV.at < T.JUMP) ask = { k: 'up', a: DEV.ask };
          if (DEV.miss) {
            const p = youAt(u, now) ?? { x: LAND[0], y: TRENCH };
            caught = { k: DEV.miss, at: now - DEV.age, x: p.x, y: p.y, splashed: true };
            lastMiss = { k: DEV.miss, at: now - DEV.age };
          }
        }
      } else quiet = false;
      const hold = !!DEV?.hold;
      // The holds: the three talks, then the card. The film stands still while they run.
      if (holdKey === null) {
        for (const k of TALK_AT) {
          if (!done.has(k) && u >= k) {
            holdKey = k;
            holdFrom = now;
            talk = { i: 0, age: 0 };
            break;
          }
        }
        if (holdKey === null && !done.has('card') && u >= T.CARD) {
          holdKey = 'card';
          holdFrom = now;
          card(true);
          trauma = Math.min(1, trauma + 0.3);
        }
      }
      if (holdKey !== null && holdKey !== 'card') {
        talk.age += rdt;
        const lines = TALKS[holdKey];
        if (talk.age > readMs(lines[talk.i].text) + TALK_GAP) {
          talk.i++;
          talk.age = 0;
          if (talk.i >= lines.length) {
            done.add(holdKey);
            holdKey = null;
          }
        }
      } else if (holdKey === 'card' && !DEV?.card && now - holdFrom >= CARD_MS) {
        done.add('card');
        card(false);
        holdKey = null;
      }
      // The clock: held by a talk, the card, a ring that asks (the dash's and the trap's), a miss playing out; slowed over the trunk
      // till W. Dev hold freezes it all.
      if (hold) {
        // Dev hold: a miss stays at its age.
        if (caught && DEV.miss) caught.at = lastMiss.at = now - DEV.age;
      } else if (caught) {
        const since = now - caught.at;
        if (!caught.splashed && since > TAKE_AT[caught.k]) {
          caught.splashed = true;
          const x = caught.k === 'up' ? caught.x + 46 : caught.x;
          burst(x, TRENCH - 4, 26, WATERS, 2.8, 2.8, 50, 2.4, 'bit', TRENCH + 2);
          if (caught.k === 'up') (play('bigsplash'), play('bite'), play('hitbig'), (trauma = 0.7), (punch = 0.9));
        }
        if (caught.k !== 'up' && !caught.dragged && since > TAKE_AT[caught.k] + CROC_TAKE_MS * 0.5) {
          caught.dragged = true;
          const x = takePlace(caught.k, caught.x, 0.6).x;
          burst(x, TRENCH - 4, 18, [...WATERS, ...MUDS], 2.4, 2, 44, 2.2, 'bit', TRENCH + 2);
          playP('splash', 0, 0.8);
        }
        if (since > RESTART_MS) restartAt(now, T.RE);
      } else if (ask && ask.k !== 'up') {
        ask.a = Math.min(1, ask.a + rdt / ASK_MS[ask.k]);
        if (ask.a >= 1) miss(ask.k, now);
      } else if (holdKey === null) {
        let rate = rateAt(u);
        const inW = u >= T.W0 && u < T.JUMP;
        if (inW && passed.up === null) rate *= 0.5;
        else if (passed.up !== null && u < T.JUMP + 400) rate *= mix(0.5, 1, ease(clamp01((now - passed.up) / 300)));
        let nu = u + rdt * rate;
        // The asks: the table stops at the dash's and the trap's moment till they're passed.
        if (passed.dash === null && u < T.ASK_D && nu >= T.ASK_D) nu = T.ASK_D;
        if (passed.cut === null && u < T.ASK_J && nu >= T.ASK_J) nu = T.ASK_J;
        if (passed.net === null && u < T.ASK_N && nu >= T.ASK_N) nu = T.ASK_N;
        u = nu;
        if (u === T.ASK_D && passed.dash === null) ask ??= { k: 'dash', a: 0 };
        else if (u === T.ASK_J && passed.cut === null) ask ??= { k: 'cut', a: 0 };
        else if (u === T.ASK_N && passed.net === null) ask ??= { k: 'net', a: 0 };
        else if (inW && passed.up === null) {
          ask ??= { k: 'up', a: 0 };
          ask.a = span(u, T.W0, T.JUMP);
          if (upHeld) {
            passed.up = now;
            ask = null;
            play('cloth');
            punch = Math.max(punch, 0.3);
            // Off the trunk from here and now: the table on to the jump, the trunk's last cues (the croc's snaps at it) not played late.
            jumpX = youAt(u, now)?.x ?? TRUNK_B;
            for (const [k, at] of cueAt) if (at > u && at < T.JUMP) fired.add(k);
            u = T.JUMP;
          }
        } else if (ask?.k === 'up') ask = null;
        // Off the trunk's end without W: you go over (the fall and the take).
        if (u >= T.JUMP && passed.up === null) {
          u = T.JUMP;
          miss('up', now);
        }
      }
      if (ask) cueAsk(ask.k);
      const ds = lastU === null ? 0 : Math.max(0, Math.min(50, u - lastU));
      lastU = u;
      trauma = Math.max(0, trauma - rdt / 900);
      punch = Math.max(0, punch - rdt / 500);
      const s = u;
      // Music (docs/mix.md): The Pit under the walk and the look, crossfaded in over Area 7's; nothing as you drop (the chute's sounds
      // alone); The Chase in hard as you come out of the mouth, kept through a miss's restart; The Hunt from his rise, 0.8 under the
      // talk. His fight's The Poacher on FIGHT! (client.js `endTalk`).
      // (Dec 12: The Pit is already on from the lip, the road's; The Chase in hard on the leap.)
      if (s >= T.BANG && s < T.LAND + 1800) chaseOn = true;
      const want = s >= T.LAND + 1800 ? 'pithunt' : chaseOn ? 'pitchase' : 'pitstalk';
      if (want !== songNow) {
        setSong(want, 0, songNow === null ? (playing() === 'rootwater' ? 3 : 0) : want === 'none' ? 0.8 : want === 'pitchase' ? 0.25 : 2.6);
        songNow = want;
      }
      // (Dec 12, latest: The Pit sinks to almost nothing from the jump, so the quiet in the mud is quiet; The Chase in hard on his "!".)
      setSongLevel(want === 'pitstalk' && s >= T.HOP ? 0.18 : want === 'pithunt' && (holdKey !== null || s >= T.END - 600) ? 0.8 : 1, want === 'pitstalk' ? 0.9 : 0.7);
      const pan = (x) => Math.max(-1, Math.min(1, (x - (eye?.x ?? x)) / 420));
      const yS = youAt(s, now);
      // The crib: the rifle onto your back, its boards under you, the push off; the crocs stirring under you as you go.
      // The record's own moments (Dec 12, latest), with the game's own sounds: a hop on each jump, the dash's rush, wood under each
      // landing on the scaffold and each footfall on its boards.
      for (const [n, k] of REC_CUES) once('rec' + n, recMs(n), () => {
        const r = REC.rows[n];
        if (k === 'hop') play('hop');
        else if (k === 'dash') (play('dash'), play('swoosh'));
        else if (k === 'step') playP('woodstep', pan(r.x), 0.55);
        else if (k === 'land') (play('woodstep'), playP('creak', pan(r.x), 0.45), burst(r.x, r.y, 4, ['#6a5238', '#8a7254'], 0.9, 0.7, 30, 1.6, 'bit', TRENCH));
      });
      // The quiet after you're down: the mud settling, a bubble by the log that isn't one; his eye; his "!" (a stab and a hiss, the
      // world held a breath, the picture's edges pulled in); yours, a heartbeat as you turn.
      once('qbub', T.LAND0 + 420, () => playP('bubble', pan(C1.x), 0.9));
      once('qdrip', T.LAND0 + 650, () => play('drip'));
      once('eye', T.EYE, () => playP('growl', pan(C1.x), 0.3));
      once('bang', T.BANG, () => {
        bangAt[0] = performance.now();
        play('spotted');
        playP('hiss', pan(C1.x), 0.6);
        trauma = Math.min(1, trauma + 0.18);
        punch = 0.55;
        const [px, py] = pr(C1.x + SNOUT_DX - 10, TRENCH, C1.z);
        burst(px, py - 2, 6, WATERS, 1.2, 1.2, 36, 1.8, 'bit', py + 2);
      });
      once('bang2', T.BANG2, () => ((bangAt[1] = performance.now()), play('heartbeat'), play('cloth')));
      once('rattle', T.RATTLE, () => playP('splash', pan(C2.x), 0.3));
      once('land0', T.LAND0, () => {
        play('heavyland');
        play('squelch');
        play('splash');
        trauma = Math.min(1, trauma + 0.4);
        splat(LAND[0], 18, 1.3);
        dust(LAND[0], TRENCH, 4, 1, '70,58,42');
      });
      // His burst out of the water at you.
      once('lunge', T.LUNGE, () => {
        playP('roar', pan(C1.x), 0.9);
        playP('bigsplash', pan(C1.x));
        trauma = Math.min(1, trauma + 0.3);
        const [px, py] = pr(C1.x + 20, TRENCH, C1.z);
        burst(px, py - 4, 22, WATERS, 2.6, 2.8, 46, 2.2, 'bit', py + 2);
      });
      // Past the dash: his jaws shut on air where you were; your hands in the mud, your boots.
      once('dsnap', T.ASK_D + 200, () => (playP('jaws', pan(C1.x)), play('snap'), (trauma = Math.min(1, trauma + 0.2))));
      once('dhands', T.ASK_D + 240, () => (play('squelch'), splat(LAND[0] + DASH_PX * 0.42, 6, 0.7)));
      once('dland', T.ASK_D + 690, () => (play('squelch'), splat(LAND[0] + DASH_PX * 0.92, 8, 0.8)));
      once('dsink', T.ASK_D + 1000, () => {
        playP('splash', pan(C1.x), 0.7);
        const [px, py] = pr(C1.x + 10, TRENCH, C1.z);
        burst(px, py - 4, 10, WATERS, 1.6, 1.6, 40, 2, 'bit', py + 2);
      });
      // Your feet in the mud on the run, each a squelch and a fleck of it; on the trunk, wood.
      if (yS && yS.run && yS.walkD != null && s >= T.RUN0 && s < T.JUMP && !caught) {
        const n = Math.floor(yS.walkD / (STRIDE.run / 2));
        if (s < T.TRUNK0) once('rs' + n, s, () => (playP('squelch', pan(yS.x), 0.6), splat(yS.x - 6, 3, 0.6)));
        else once('rs' + n, s, () => (playP('woodstep', pan(yS.x), 0.8), burst(yS.x - 4, yS.y, 2, ['#6a5238', '#4e5a30'], 0.8, 0.6, 30, 1.6, 'bit', TRENCH)));
      }
      once('haul', T.HAUL, () => {
        playP('bigsplash', pan(C1.x));
        playP('growl', pan(C1.x));
        trauma = Math.min(1, trauma + 0.2);
        const [px, py] = pr(C1.x - 30, TRENCH, C1.z);
        burst(px, py - 4, 22, WATERS, 2.6, 2.6, 46, 2.2, 'bit', py + 2);
      });
      once('c2', T.C2 - 200, () => {
        playP('jaws', pan(C2.x), 0.9);
        playP('splash', pan(C2.x));
        const [px, py] = pr(C2.x + 20, TRENCH, C2.z);
        burst(px, py - 4, 18, WATERS, 2.2, 2.4, 40, 2, 'bit', py + 2);
      });
      once('c3', T.C3 - 100, () => {
        playP('jaws', pan(C3.x), 0.7);
        playP('splash', pan(C3.x), 0.7);
        const [px, py] = pr(C3.x + 30, TRENCH, C3.z);
        burst(px, py - 4, 14, WATERS, 2, 2.2, 40, 2, 'bit', py + 2);
      });
      once('flush', T.C3 + 60, () => (play('flock'), (trauma = Math.min(1, trauma + 0.12))));
      // The trap: the snap on your boot, down on the knee.
      once('snare', T.SNARE, () => {
        play('snare');
        play('trapcrunch');
        play('bodyfall');
        trauma = Math.min(1, trauma + 0.45);
        punch = Math.max(punch, 0.5);
        splat(TRAPX, 14, 1.1);
      });
      once('free', T.ASK_J + 20, () => (play('creak'), play('pushoff'), splat(TRAPX + 4, 8, 0.8)));
      once('bite', T.BITE, () => {
        playP('jaws', pan(TRAPX));
        playP('trapcrunch', pan(TRAPX));
        playP('clank', pan(TRAPX));
        trauma = Math.min(1, trauma + 0.3);
        burst(TRAPX - 4, TRENCH - 4, 10, ['#9a9284', '#3d3a36', ...MUDS], 2, 2, 36, 2, 'bit', TRENCH + 2);
      });
      // Cut off: he bursts out of the near water across your way; your skid; the net out; it comes down on him; his thrashing.
      once('burst', T.BURST, () => {
        playP('roar', pan(C4.x));
        playP('bigsplash', pan(C4.x));
        trauma = Math.min(1, trauma + 0.4);
        punch = Math.max(punch, 0.4);
        const [px, py] = pr(C4.x - 10, TRENCH, C4.z);
        burst(px, py - 4, 26, WATERS, 2.8, 3, 48, 2.3, 'bit', py + 2);
      });
      once('skid', T.BURST + 60, () => (play('scuff'), playP('squelch', pan(BURSTX)), splat(BURSTX + 20, 12, 1.1)));
      once('skid2', T.ASK_N - 80, () => splat(STOPX + 12, 8, 0.8));
      once('nwind', T.ASK_N + 20, () => play('cloth'));
      once('nloose', T.LOOSE, () => (play('swoosh'), play('whoosh')));
      once('non', T.NET_ON, () => {
        playP('netfall', pan(C4.x));
        playP('growl', pan(C4.x));
        playP('splash', pan(C4.x), 0.8);
        trauma = Math.min(1, trauma + 0.3);
        const [px, py] = pr(c4At(T.NET_ON).x, TRENCH, CUT_HEAD[1]);
        burst(px + 30, py - 6, 18, [...MUDS, ...WATERS], 2.2, 2.2, 40, 2, 'bit', py + 2);
      });
      once('nthrash', T.NET_ON + 500, () => playP('hiss', pan(C4.x), 0.8));
      once('nrun', T.RUN1, () => (play('pushoff'), splat(STOPX + 4, 6, 0.7)));
      once('trunk', T.TRUNK0, () => play('woodstep'));
      // The rear at the trunk's foot: two snaps at your boots going up, a hiss, then down.
      once('rear', T.REAR, () => playP('hiss', pan(TOE), 0.9));
      once('rs1', T.REAR + 380, () => playP('snap', pan(TOE)));
      once('rs2', T.REAR + 760, () => playP('snap', pan(TOE)));
      once('jump', T.JUMP, () => (play('pushoff'), play('dash'), burst(jumpX ?? TRUNK_B, treeTop(jumpX ?? TRUNK_B), 6, ['#6a5238', '#8a7254'], 1.4, 1, 40, 1.8, 'bit', TRENCH)));
      once('catch', T.CATCH, () => {
        play('gritland');
        play('thud');
        trauma = Math.min(1, trauma + 0.35);
        burst(P1.x + 2, P1.y, 8, ['#5f8a3a', '#8a7254'], 1.6, 0.8, 40, 2, 'bit', TRENCH);
      });
      once('climb', T.CLIMB0 + 80, () => (play('cloth'), play('scuff')));
      once('up', T.CLIMB1, () => play('step'));
      once('turn', T.TURN, () => play('cloth'));
      once('rustle', T.RUSTLE, () => (playP('rustle', 0.5), burst(BUSH[0], BUSH[1] - 24, 5, ['#3f7550', '#6f9a45'], 0.8, 0.4, 80, 2, 'leaf', BUSH[1])));
      once('face', T.FACE, () => play('cloth'));
      once('rise', T.RISE0 + 200, () => (playP('rustle', 0.5), burst(BUSH[0], BUSH[1] - 30, 9, ['#3f7550', '#6f9a45'], 1.4, 1, 70, 2.2, 'leaf', BUSH[1])));
      once('throw', T.RELEASE, () => playP('swoosh', 0.3));
      once('set', T.SET, () => {
        play('clank');
        play('chain');
        play('snare');
        trauma = Math.min(1, trauma + 0.2);
        dust(TRAP[0], TRAP[1], 6);
        burst(TRAP[0], TRAP[1] - 2, 10, ['#8a7254', '#5f8a3a', '#4e3c2a'], 1.8, 1.4, 40, 2, 'bit', TRAP[1]);
      });
      once('rifle', T.RIFLE, () => play('cloth'));
      once('bolt', T.RIFLE + 900, () => play('bolt'));
      // Bits on the table's clock; slow while a ring asks (the world in slow motion); the real one through a held talk and a miss.
      const k = (ask && ask.k !== 'up' ? rdt * 0.22 : holdKey !== null && holdKey !== 'card' ? rdt : caught ? rdt : ds) / 16.7;
      for (const b of bits) {
        const g2 = b.kind === 'leaf' ? 0.05 : b.kind === 'puff' ? -0.002 : 0.22;
        if (b.kind === 'puff') (b.vx *= 0.94 ** k), (b.vy *= 0.97 ** k);
        b.vy += g2 * k;
        if (b.kind === 'leaf') b.vx = b.vx * 0.985 + Math.sin(now / 300 + b.spin) * 0.02 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.spin += 0.1 * k;
        if (b.y > b.floor) {
          b.y = b.floor;
          b.vy *= -0.3;
          b.vx *= 0.6;
        }
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      if (quiet && DEV?.at) bits.length = 0;
    },
    done: () => start !== null && holdKey === null && TALK_AT.every((k) => done.has(k)) && done.has('card') && u >= T.END,
    // J moves a talk on (a line still typing is filled in first by client.js `skipLineJ`, paint.js `finishTyping`).
    next() {
      if (holdKey === null || holdKey === 'card' || !talk) return;
      talk.age = 1e9;
    },
    // It draws its own asks in rings (client.js keeps the line of text hidden); the dev name and a replay can skip it whole.
    ringPrompt: true,
    wholeSkip: true,
    // Not the first time (met: the fight has started before): Skip takes the whole film (Dec 13, Adrian).
    seen: !!met,
    // The asks are played: no Skip from the chute's mouth till the last is passed.
    playing: () => start !== null && !allPassed(),
    dodging: () => ask?.k === 'dash' && !caught,
    need: () => (caught || !ask ? '' : ask.k === 'cut' || ask.k === 'net' ? 'cut' : ask.k === 'up' ? 'up' : ''),
    hold(now, d, l, jump) {
      upHeld = !!jump && ask?.k === 'up';
    },
    // Shift: the dive and handspring out of his jaws.
    dash(now) {
      if (ask?.k !== 'dash' || caught) return false;
      passed.dash = ask.a;
      ask = null;
      play('dash');
      play('whoosh');
      play('slowout');
      trauma = Math.max(trauma, 0.2);
      punch = Math.max(punch, 0.3);
      return true;
    },
    // J (his, Dec 10: K is pause): Ken's net over the croc that cut you off. client.js sends J to `grab`, which hands it on.
    throwNet(now) {
      if (ask?.k !== 'net' || caught) return false;
      passed.net = ask.a;
      ask = null;
      play('slowout');
      trauma = Math.max(trauma, 0.15);
      punch = Math.max(punch, 0.3);
      return true;
    },
    // J: a wrench at the trap's jaws; the fifth opens them.
    grab(now) {
      if (ask?.k === 'net') return this.throwNet(now);
      if (ask?.k !== 'cut' || caught) return false;
      cutAt = now;
      cuts++;
      play('clank');
      play('chain');
      trauma = Math.max(trauma, 0.16);
      punch = Math.max(punch, 0.25);
      if (cuts >= CUTS) {
        passed.cut = ask.a;
        ask = null;
        play('creak');
      }
      return true;
    },
    // Skip lands on the next part you play: before the asks it goes to the chute's mouth ('held': the film goes on); once they're
    // passed (or whole: the dev name, a replay of a beaten stop), to the face-off's end.
    skip(now, whole = false) {
      if (!allPassed() && !whole) {
        if (u < T.RE) restartAt(now, T.RE);
        return 'held';
      }
      u = T.END;
      lastU = null;
      for (const k of Object.keys(passed)) passed[k] ??= 0.5;
      ask = null;
      caught = null;
      lastMiss = null;
      blackFrom = null;
      holdKey = null;
      for (const k of TALK_AT) done.add(k);
      done.add('card');
      quiet = true;
      for (const k of cueAt.keys()) fired.add(k);
      bits.length = 0;
      trauma = 0;
      punch = 0;
      cam = follower();
      card(false, true);
    },
    back(g, now) {
      if (pic && barsOut === null) {
        g.drawImage(pic.c, pic.l, pic.t, pic.w, pic.h);
        drawPitLive(g, now);
      }
      // The west stretch over the page's picture of the pit (which starts at the arena's left), while the camera can see it.
      const l = eye ? eye.x - 900 / (eye.z || 1) : -Infinity;
      if (west && !pic && barsOut === null && l < WEST_END) g.drawImage(west.c, west.l, west.t, west.w, west.h);
      if (start === null) return;
      const s = u;
      const r = eye ? eye.x + 900 / (eye.z || 1) : Infinity;
      if (l < -200) {
        drawSleepers(g, s, now, 'back', l, r);
        if (C3.x > l - 260 && C3.x < r + 260) drawC3(g, s, now);
        drawEgrets(g, s, now);
        drawC1(g, s, now, 'back');
      }
      // The fallen tree (only the film has it: the fight's picture doesn't), over the crocs behind it; gone under the card.
      const ta = s < T.CARD ? 1 : done.has('card') ? 0 : 1 - ease(span(cardAge(now), 300, 900));
      if (tree && ta > 0 && l < TREE.x1 + 60) {
        g.globalAlpha = ta;
        g.drawImage(tree.c, tree.l, tree.t, tree.w, tree.h);
        g.globalAlpha = 1;
      }
      // His trap after you're out of it: sprung, then crushed in the croc's jaws.
      if (s >= T.ASK_J && (s > T.ASK_J || passed.cut !== null) && !caught) jawTrap(g, TRAPX + 10, TRENCH - 1, s < T.BITE ? 0.7 : 0.1, s >= T.BITE ? 1 : 0);
      const tr = trapAt(s, now);
      if (!tr.held && !tr.fly) Fx.drawTrap(g, { t: 999, g: true }, TRAP[0], TRAP[1], false, now);
      const yS = youAt(s, now);
      if (yS && !(caught && TAKE_AT[caught.k] < now - caught.at)) shadow(g, yS.x, yS.y);
      // In the wallow your dark kit sinks into the dark mud: a soft pale lift behind you, from the water's sheen (Dec 10).
      if (yS && s >= T.LAND0 && s < T.JUMP && !(caught && TAKE_AT[caught.k] < now - caught.at)) {
        glow(g, '196,186,150', yS.x, yS.y - 24, 38, 0.24, 30);
        glow(g, '196,186,150', yS.x, yS.y + 1, 32, 0.16, 5);
      }
      shadow(g, EM[0], EM[1], 1 - emAt(s, now).hid * 0.8);
      drawBush(g, s, now, false);
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      if (barsOut !== null && now - barsOut > 420) return false;
      const s = u;
      if (id === boss) {
        // Not drawn while he's off screen (his stand is at the far right; the chase is at the far left).
        if (eye && Math.abs(EM[0] - eye.x) > 900 / (eye.z || 1) + 120) return true;
        look = { color: o.color, warm: false };
        put(g, emAt(s, now), emDraw, now);
        return true;
      }
      if (id !== you) return false;
      let yS = youAt(s, now);
      if (caught) {
        // Taken: gone in his jaws. Off the trunk: over the end, falling, into the mud.
        const since = now - caught.at;
        if (since > TAKE_AT[caught.k]) return true;
        if (caught.k === 'up') {
          const k = since / TAKE_AT.up;
          const [x, y] = drop([caught.x, caught.y], [caught.x + 46, TRENCH + 10], k, 14);
          yS = yo(x, y, 1, { ...airPose(0.95, 0), face: 'surprised' }, { gun: null, rot: 0.8 * k, reach: [[-6, -40], [8, -42]] });
        }
      }
      if (!yS) return true;
      const lit = yS.y > 440 ? 0.34 : 0;
      if (lastYou && lastYou.game !== !!yS.game && !caught && blackFrom === null) swap = { at: now, o: lastYou };
      lastYou = { ...yS, game: !!yS.game };
      put(g, yS, yS.game ? gameDraw : youDraw, now, lit);
      const sk = swap ? clamp01((now - swap.at) / SWAP_MS) : 1;
      if (sk < 1) {
        const was = g.globalAlpha;
        g.globalAlpha = was * (1 - ease(sk));
        put(g, swap.o, swap.o.game ? gameDraw : youDraw, now, swap.o.y > 440 ? 0.34 : 0);
        g.globalAlpha = was;
      } else swap = null;
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const s = u;
      const l = eye ? eye.x - 900 / (eye.z || 1) : -Infinity;
      const r = eye ? eye.x + 900 / (eye.z || 1) : Infinity;
      if (l < -200) {
        drawSleepers(g, s, now, 'front', l, r);
        if (C2.x > l - 260 && C2.x < r + 260) drawC2(g, s, now);
        drawC1(g, s, now, 'front');
        if (C4.x > l - 260 && C4.x < r + 260) drawC4(g, s, now);
      }
      // The two "!": over his snout as his head comes up, over you as you turn.
      if (!caught && s >= T.BANG && bangAt[0] !== null && s < T.ASK_D + 200) {
        // Over his eye, not his snout (at the snout it sat against yours).
        const [px, py] = pr(C1.x + SNOUT_DX - 40, TRENCH, C1.z);
        bang(g, px, py - 40 * sOf(C1.z), DEV?.hold ? s - T.BANG : now - bangAt[0], 21);
      }
      if (!caught && s >= T.BANG2 && bangAt[1] !== null && s < T.ASK_D + 200) bang(g, LAND[0] - 3, TRENCH - 64, DEV?.hold ? s - T.BANG2 : now - bangAt[1], 17);
      drawNetBall(g, s, now);
      drawNetFly(g, s, now);
      // The jaw trap on your boot, opening a little with each wrench.
      const onBoot = s >= T.SNARE && (s < T.ASK_J || (s === T.ASK_J && passed.cut === null)) && !(caught?.k === 'cut' && now - caught.at > TAKE_AT.cut);
      if (onBoot) {
        const yS = youAt(s, now);
        if (yS) jawTrap(g, yS.x + 8, TRENCH - 1, 0.04 + 0.1 * cuts + (now - cutAt < 120 ? 0.08 : 0));
      }
      if (caught) drawTake(g, now);
      drawBush(g, s, now, true);
      const tr = trapAt(s, now);
      if ((tr.held && s >= T.THROW) || tr.fly) {
        const k = tr.held ? 0.5 : mix(0.5, 1, ease(span(s, T.RELEASE, T.SET)));
        g.save();
        g.translate(tr.at[0], tr.at[1]);
        g.scale(k, k);
        Fx.drawTrap(g, { t: 999, g: false, vx: -1 }, 0, 0, false, tr.fly ? now : 0);
        g.restore();
      }
      // Leaves drifting down through the pit the whole time, about the camera.
      const lt = (start === null ? 0 : now - start) + 9000;
      const cx = eye?.x ?? 480;
      // (Dec 12: eased in with the lens, from the road's frame, which has none.)
      g.globalAlpha = ease(span(now - start, 200, 1600));
      for (let i = 0; i < 16; i++) {
        const sp = 0.012 + (i % 4) * 0.004;
        const lx = cx - 950 + ((((i * 211 + lt * sp * 1.6) % 1900) + 1900) % 1900) + Math.sin(lt / 700 + i) * 14;
        const ly = ((i * 137 + lt * sp * 2.2) % 640) - 160;
        g.fillStyle = i % 3 ? 'rgba(122,150,64,.8)' : 'rgba(176,138,60,.8)';
        g.beginPath();
        g.ellipse(lx, ly, 2.4 * Math.abs(Math.cos(lt / 400 + i)) + 0.5, 1.1, lt / 600 + i, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      for (const b of bits) {
        if (b.kind === 'puff') {
          const k = 1 - b.life / b.max;
          glow(g, b.c, b.x, b.y, b.s + k * 16, 0.3 * (1 - k) * Math.min(1, k * 6), (b.s + k * 16) * 0.5);
          continue;
        }
        const a = Math.min(1, b.life / (b.max * 0.4));
        g.globalAlpha = a;
        g.fillStyle = b.c;
        if (b.kind === 'leaf') {
          g.beginPath();
          g.ellipse(b.x, b.y, 2.6 * Math.abs(Math.cos(b.spin)) + 0.5, 1.2, b.spin * 0.3, 0, TAU);
          g.fill();
        } else g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
        g.globalAlpha = 1;
      }
    },
    // at: a world point to where the zoomed camera shows it (client.js); this layer is drawn unzoomed.
    over(g, now, view, at = (x, y) => [x, y]) {
      if (start === null) return;
      const s = u;
      const out = barsOut === null ? 1 : 1 - clamp01((now - barsOut) / 420);
      // In from black at the start; black over a miss's restart and out of it.
      // (Dec 12, later: from Area 7's road too, out of the pre-fight's black.)
      let black = DEV?.at ? 0 : 1 - ease(clamp01((now - start) / 650));
      if (caught) black = Math.max(black, ease(span(now - caught.at, RESTART_MS - BLACK_MS, RESTART_MS)));
      if (blackFrom !== null) black = Math.max(black, 1 - ease(clamp01((now - blackFrom - BLACK_MS) / UNBLACK_MS)));
      const lk = ease(span(now - start, 0, from ? 1400 : 450)) * out;
      drawLens(g, view, now, { grade: '#efe7d3', gradeA: 0.85 * lk, vignette: (0.85 + 0.25 * punch) * lk, grain: 0.07 * lk });
      // The ring goes just ahead of you: every croc comes from behind, so it never sits on one.
      const me = youAt(s, now);
      if (me) {
        const [sx] = at(me.x, me.y - 20);
        ringSide = Math.min(0.84, Math.max(0.3, (sx - view.l) / view.w + 0.17));
      }
      const side = ringSide;
      if (lastMiss) {
        const age = now - lastMiss.at;
        if (age < 420) {
          g.fillStyle = `rgba(70,6,4,${(0.42 * (1 - age / 420)).toFixed(3)})`;
          g.fillRect(view.l, view.t, view.w, view.h);
        }
      }
      if (black > 0.004) {
        g.fillStyle = `rgba(0,0,0,${black.toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      if (lastMiss) {
        const [key, , word, hint] = SAY[lastMiss.k];
        missCard(g, view, word, `${PRESS[key]} ${hint}`, now - lastMiss.at, MISS_SHOW, side);
      }
      if (caught) {
        const [key, word] = SAY[caught.k];
        ringPrompt(g, view, KEYS[key], word, 1, { side, fail: clamp01((now - caught.at) / 1200), a: 1 - ease(span(now - caught.at, 900, 1300)) });
      } else if (ask) {
        const [key, word] = SAY[ask.k];
        const a = ask.k === 'up' ? clamp01((s - T.W0) / 120) : 1;
        if (ask.k === 'cut') ringPrompt(g, view, KEYS[key], `${word} ${cuts}/${CUTS}`, cuts / CUTS, { side, outer: ask.a, a, held: now - cutAt < 90 });
        else ringPrompt(g, view, KEYS[key], word, ask.a, { side, held: ask.k === 'up' && upHeld, a });
      } else {
        // Just passed: the ring pops.
        for (const [k, at0] of [['dash', T.ASK_D], ['cut', T.ASK_J], ['net', T.ASK_N], ['up', null]]) {
          if (passed[k] === null) continue;
          const age = k === 'up' ? now - passed.up : s - at0;
          if (age >= 0 && age < 300) ringPrompt(g, view, KEYS[SAY[k][0]], SAY[k][1], 1, { side, pop: clamp01(age / 300) });
        }
      }
      if (holdKey !== null && holdKey !== 'card' && talk) {
        const line = TALKS[holdKey][talk.i];
        drawSubtitle(g, view, line.by === 'you' ? name ?? 'You' : 'Emman', line.text, talk.age, readMs(line.text) + TALK_GAP);
      }
    },
    camera(now, view) {
      // In the campaign the page draws Area 9's picture of the pit under the film (PIT_ROAD.live), which starts at the arena's left; the
      // west stretch is the film's own bake. Both made under the opening black.
      if (pic === null && view) pic = PIT_ROAD.live ? false : (bakePitWide(view, PHONE ? 1 : 1.6, SHAKE_ROOM) ?? false);
      if (west === null && pic === false) west = bakePitWest(PHONE ? 1 : 1.6);
      tree ??= bakeTree(PHONE ? 1 : 1.6);
      const room = { west: Math.max(0, view.l - WIDE_L), high: Math.max(0, view.t - WIDE_T), wide: Math.max(0, WIDE_R - (view.l + view.w)), low: Math.max(0, 600 - (view.t + view.h)) };
      if (start === null) return { ...START_CAM, ...room };
      const s = u;
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, roll: 0 };
      homeV = home;
      if (barsOut !== null && now - barsOut > 1300) return null;
      let [target, tau] = barsOut !== null ? [home, 700] : shot(s, now);
      // A miss: in on the take.
      if (caught && barsOut === null) {
        [target, tau] = [{ x: takePlace(caught.k, caught.x, 0.5).x, y: TRENCH - 50, z: 1.9 }, 700];
      }
      const c = cam(target, tau, dt);
      eye = c;
      const hh = handOf(s);
      if (hh > 0) {
        c.x += (Math.sin(now / 410) + Math.sin(now / 263) * 0.5) * 2.4 * hh;
        c.y += (Math.cos(now / 370) + Math.sin(now / 241) * 0.5) * 1.8 * hh;
      }
      const tr = trauma * trauma;
      if (tr > 0.001) {
        c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 5 * tr;
        c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 4 * tr;
        c.roll = (c.roll ?? 0) + Math.sin(now / 31) * 0.012 * tr;
      }
      // A knock in as a ring comes up or a hit lands (eased out).
      if (punch > 0.001) c.z *= 1 + 0.035 * punch * punch;
      return { ...c, ...room };
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, from ? 1000 : 450));
      return barsOut === null ? Math.max(inn, 0.001) : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 1300,
    // Dec 12: Area 7's road draws the wallow as it lies before the film (client.js, past rootmap.js PIT_SEAM): the crocs asleep, the
    // egrets, the tree, his bush, so the film's first frame changes nothing. l, r: what the road's camera shows, in the pit's numbers.
    idle(g, now, l, r, layer) {
      if (layer === 'back') {
        if (l < -200) {
          drawSleepers(g, 0, now, 'back', l, r);
          if (C3.x > l - 260 && C3.x < r + 260) drawC3(g, 0, now);
          drawEgrets(g, 0, now);
          drawC1(g, 0, now, 'back');
        }
        tree ??= bakeTree(PHONE ? 1 : 1.6);
        if (l < TREE.x1 + 60) g.drawImage(tree.c, tree.l, tree.t, tree.w, tree.h);
        drawBush(g, 0, now, false);
        return;
      }
      if (l < -200) {
        drawSleepers(g, 0, now, 'front', l, r);
        if (C2.x > l - 260 && C2.x < r + 260) drawC2(g, 0, now);
        drawC1(g, 0, now, 'front');
        if (C4.x > l - 260 && C4.x < r + 260) drawC4(g, 0, now);
      }
      drawBush(g, 0, now, true);
    },
    // For perch-run.mjs: where everyone is at a table moment (asks passed at their middle), and the asks to drive.
    probe: (s) => ({ you: youAt(s, 0), em: emAt(s, 0), c1: c1At(s), END: T.END }),
    asking: () => ask?.k ?? null,
    table: () => u,
  };
}
