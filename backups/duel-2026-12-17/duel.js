// Area 19's entrance, "The Duel" (Adrian, Nov 14: a duel; you're ambushed on the cliff top over his rig, he calls his people off because
// he wants you himself, you talk up there, then you both go down into the arena; his people drop in after to guard him and he sends them
// away). Fourth pass (Adrian, Nov 14): slower, a film not a rush; real walks (feet planted, no floating); the list never shown, only
// named; his people face you and react to the rifle; "Down." eased, not snapped; "To watch." zooms out on everyone instead of tilting;
// your shove is a real shove; he goes up in smoke and comes out behind you (his skill) instead of dashing; his push throws you far out
// over the gorge, and only then does Rods' hook go up, long and slow; ninja stars instead of thrown kunai; a tucked backflip; the cliff
// top in the arena's own dawn colours; "Leave us." ignored, "I said, leave us.", smoke; he takes his guard; card. No stretched arms
// anywhere (every hand stays within an arm's reach of its shoulder; bodies move instead).
// The shot list:
//  1 The Walk In: black, then your boots on the path, a step up or two onto the cliff top. A man stands on a rock under the pine at the
//    far lip, his back to you, looking out over the gorge.
//  2 The Ambush: a twig, then inserts cut on action: a fan snaps open, a blade comes out, smoke at your back, all of them round you at
//    once, a man leaping at you from behind. A kunai thrown at your face.
//  3 The Freeze: the kunai stops an inch from your eye and stays there. Everything greys and holds. Only the camera moves, gliding
//    through it to him, in colour. He turns.
//  4 His Walk: he steps off his rock and walks, slow, through his own frozen ambush, ducks under the thrown fan, takes the kunai.
//  5 The Standoff: time snaps back. His kunai is at your eye, your pistol at his chest. He turns his back on your gun. "Down." The line
//    of them lowers, one after another, the camera moving along them. "He's mine." One finger pushes your muzzle down. The kunai goes
//    into his sash; all of them take one step back.
//  6 The Walk: "You brought an army." "To watch." (the camera pulls back on all of them) "Walk with me." He walks to the lip, you
//    follow; his people kneel as he passes.
//  7 The Edge (Adrian's lines, my draft): his back to you, looking down at his rig. You work the bolt of Parker's rifle; his people
//    spring up and turn on you; without looking he lifts a hand and they hold; a moment later the hand comes down (Adrian, Nov 15). "I'd know that bolt anywhere." "Then you know whose it
//    was." "Parker's." "You're on my list." "You were there the night he fell." He turns. "I was." "Did you kill him?" "Nobody kills Parker." (Nov 29, was "I pushed.")
//  8 The Push: you sling the rifle, drop your weight, run three steps and drive both hands into his chest. He skids to the lip, arms
//    wheeling, and goes over backward. Falling, his hands come together: smoke in the air where he was; smoke behind you, he's there,
//    and his palms in your back throw you far out over the gorge.
//  9 The Hook: time slows. You turn in the air and fire Rods' hook back up at him on the edge, a long slow throw. He sees it and jumps
//    back; it catches his sash anyway and pulls him off after you, and the line swings you back in under him. His people run to the lip
//    and look down after him. His long blade comes off his back and cuts the line.
// 10 The Fall: real falling, still slow. He flips; he passes over you; you shoot three times and he cuts each round in two with the
//    blade (Adrian, Nov 15: katana, not kunai), the halves spinning off past him. He sheathes it. Speed comes back. You land hard on the short tower, knees and one hand down, and rise;
//    he flips in and lands without a sound on the bell frame.
// 11 The Guard: his people swing in round him on grapple lines, let go and skid to a crouch, blades out at you. "Leave us." They don't go: a look between them, one edges forward. He
//    turns to them. "I said, leave us." A beat; the blades come down and they go up in smoke one after another. Their eyes open in the
//    dark of the gorge walls (rig.js `setRigWatch`) and watch the whole fight.
// 12 The Bell: he stamps once on the bell frame and the bell under it tolls. He takes his guard. Card.
// A rematch gets the short cut: the landings, the guard, both "Leave us.", the bell, the guard, the card.
// Plays every time (Adrian's rule for entrances), K asks first. Only the `now` it's given. Story time runs slow in the air (`WARP`): every
// moment in `T` is story time. The room underneath is the real fight standing at its spots; this draws you and him elsewhere until you
// land. The cliff top is above and left of the arena, so the scene bakes its own picture of it (`bakeRim`) and asks the page's camera for
// room up and left (`west`, `high`).
// Adrian's: the duel, the ambush, his ego, no one may interrupt, the talk above the cliff, going down into the arena, his people dropping
// in after you and leaving when told (the second time), no Mae, the frozen ambush, walking in from the left, the rifle and Parker and
// every line at the edge, naming the list instead of showing it, the shove, the smoke teleport and push, the far throw and the slow hook,
// Rods' hook taking him with you, three shots cut in two by his katana in the fall, his hand up then down at the bolt, the slow motion, no stretched arms, the arena's dawn
// colours, "I said, leave us.", his guard before the card. Mine, unconfirmed: "You're on my list." and the other lines not listed above,
// every timing, position, shot, sound and picture.
import { CREAM, GOLD, INK, KALPE_RED, MUZZLE, drawHero, drawPose, fanSprite, outlined, sprite, stamp, stampHero, stampPose } from './heroes.js';
import { FAN_GUARD, H, MAPS, MASKED, NINJA, PISTOL, SNIPER_GUN } from './sim.js';
import { KIT, SHAKE_ROOM, bakeArena } from './art.js';
import { cliffLantern as stoneLantern, cliffPine as pine } from './crossing.js';
import { SKY, rigToll, setRigSky, setRigWatch } from './rig.js';
import { handheld, drawSubtitle } from './rescue.js';
import * as Fx from './fx.js';
import { play, setSong } from './audio.js';

const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bump = (t, a, b) => Math.sin(Math.PI * span(t, a, b));
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
// A trip from 0 to 1 that eases in over the first `ein` and out over the last `eout` of u, steady between (a walk's distance).
function trip(u, ein, eout) {
  const v = 1 / (1 - ein / 2 - eout / 2);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < ein) return (v * u * u) / (2 * ein);
  if (u < 1 - eout) return v * (u - ein / 2);
  return 1 - (v * (1 - u) ** 2) / (2 * eout);
}
// A walk cycle from the distance walked along the way you face (backwards is negative), so a planted foot never slides. Starts and ends
// with the feet together when the distance is a whole number of strides (`stride`). lift: how high the swinging foot comes up.
function walk(dist, stride, lift = 2.6) {
  const p = dist / stride + 0.5;
  const w = ((p % 2) + 2) % 2;
  const fr = ((p % 1) + 1) % 1;
  const s = w < 1 ? 1 - 2 * w : 2 * w - 3;
  const up = Math.sin(Math.PI * fr) * lift;
  // d: the distance itself; the reworked bodies (sniper.js) plant their own feet from it. run: a long stride is a run.
  return { swing: (s * stride) / 1.5, lift: w < 1 ? [0, up] : [up, 0], bob: -Math.sin(Math.PI * fr) * 1.1, arms: [[-2 - s * 4.5, -18], [5 + s * 4.5, -18]], d: dist, run: stride >= 16 };
}
// The stride that fits a whole number of steps into a distance.
const fit = (d, s0) => Math.abs(d) / Math.max(1, Math.round(Math.abs(d) / s0));
// A turn on the spot: the body narrows, the facing flips at the half. Always quick, whatever window it's given (Adrian, Nov 15: a slow
// one looked like a sheet of paper flipping).
const TURN_MS = 90;
function turnOf(t, a, b, f0, f1) {
  b = Math.min(b, a + TURN_MS);
  if (t < a) return { f: f0, sx: 1 };
  if (t >= b) return { f: f1, sx: 1 };
  const u = span(t, a, b);
  return { f: u < 0.5 ? f0 : f1, sx: Math.max(0.15, Math.abs(Math.cos(Math.PI * u))) };
}
// A point eased through keyframes [[t, [x, y]], ...]: a hand's moves.
function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t >= keys[i][0]) continue;
    const [t0, a] = keys[i - 1];
    const [t1, b] = keys[i];
    const u = ease((t - t0) / (t1 - t0));
    return [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  }
  return keys[keys.length - 1][1];
}
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// A figure's y is their feet; their middle is this far up. Their shoulder, in their own units (facing right).
const BODY = 18;
const SHOULDER = [2, -30];
// Adrian, Nov 14: no stretched arms. No hand is ever further than this from its shoulder (the stock poses' hands sit 13-15 away).
const ARM = 15;
// His men wear his side's colour (client.js COLORS[1]), not his red.
const MEN = '#4da3ff';

// ---------- The cliff top, in world units. Its height (`rim`) is set from the screen, just above the top of the arena. ----------
// The lip juts out over the gorge (an overhang) past the wall's face at x -6. The top runs off to the left, where you come in along a
// path a little lower, up two low steps of rock.
const LIP = 60;
const XL = -1000;
const STEPS = [[-650, 10], [-575, 0]];
const PATH_Y = 20;
const START_X = -730;
const YOU_X = -440;
// He stands so the kunai at your eye is right in front of his hand.
const KAL_X = YOU_X + 44;
// Where he stands on the lip looking down, and where you stop behind him with the rifle.
const KLIP = 40;
const YLIP = -60;
// Where your shove ends: your hands on his chest, him at the very lip.
const XS = KLIP - 8;
// His rock under the pine at the lip, and the boulder the first girl stands on: [middle, top above the rim, half width].
const ROCK = [-74, 38, 30];
const BOULDER = [-150, 30, 24];
const PINE = 0;
const STONE = -880;
// Your feet on the way in: the path, a step, another, the top. Stepping up eases over the first few px of each.
function groundY(x) {
  let y = PATH_Y;
  for (const [sx, sy] of STEPS) if (x >= sx) y = x < sx + 6 ? mix(y, sy, ease((x - sx) / 6)) : sy;
  return y;
}
// Strides: yours coming in, his slow walk through the freeze, both of you to the lip, your charge.
const STRIDE_IN = fit(YOU_X - START_X, 11);
const STRIDE_K = fit(KAL_X - (ROCK[0] - 30), 12);
const STRIDE_K2 = fit(KLIP - KAL_X, 13);
const STRIDE_Y2 = fit(YLIP - YOU_X, 12);
const STRIDE_RUN = fit(KLIP - 22 - YLIP, 18);

// The talk, as film subtitles in the bottom bar. Each line keeps its full reading time.
const READ = (s) => 1100 + s.length * 65;

// Story time in ms. Two moments with one name would overwrite each other, so a taken name throws. Built in order: each beat starts `gap`
// after the cursor (a range moves the cursor to its end, a line to where it starts).
const T = {};
const moreT = (o) => {
  for (const k in o) if (k in T) throw new Error(`duel.js: T.${k} is taken`);
  Object.assign(T, o);
};
const TALK = [];
let cur = 0;
const beat = (k, gap, len = 0) => {
  cur += gap;
  moreT({ [k]: len ? [cur, cur + len] : cur });
  cur += len;
};
const say = (k, who, text, gap) => {
  cur += gap;
  moreT({ [k]: cur });
  TALK.push([who, text, cur]);
};
moreT({ BARS: 500 });
beat('WALKIN', 0, 8400);
beat('TWIG', 1500);
{
  const A = T.TWIG;
  moreT({ A_FAN: A + 350, A_BLADE: A + 580, A_SMOKE: A + 800, A_RING: A + 1020, FANOUT: A + 1150, THROW: A + 1400, FREEZE: A + 1590 });
  cur = T.FREEZE;
}
beat('GLIDE', 1800, 4500);
beat('KLOOK', 0);
beat('KTURN', 700);
beat('KSTEP', 500);
beat('KWALK', 700, 8500);
beat('PLUCK', 500, 1000);
beat('RESUME', 900);
beat('STANDOFF', 700);
beat('TURN', 700, 450);
say('L_DOWN', 'k', 'Down.', 400);
beat('LOWER', 700);
say('L_MINE', 'k', 'He’s mine.', 1700);
beat('TURNBACK', 2200, 400);
beat('NUDGE', 300, 1000);
beat('HOLSTER', 500);
beat('TUCK', 300, 1200);
beat('STEPBACK', 900, 600);
say('L_ARMY', 'you', 'You brought an army.', 1300);
say('L_WATCH', 'k', 'To watch.', 3000);
say('L_WALK', 'k', 'Walk with me.', 3400);
beat('KWALK2', 2200, 10000);
moreT({ YWALK2: [T.KWALK2[0] + 600, T.KWALK2[1] + 600] });
beat('RIFLE', 2200, 1600);
moreT({ REACT: T.RIFLE[0] + 700, LASER: T.RIFLE[1] - 100 });
moreT({ HALT: T.REACT + 650 });
say('L_BOLT', 'k', 'I’d know that bolt anywhere.', 1100);
say('L_WHOSE', 'you', 'Then you know whose it was.', 3600);
say('L_PARKER', 'k', 'Parker’s.', 3700);
say('L_LIST', 'you', 'You’re on my list.', 3200);
say('L_NIGHT', 'you', 'You knew him.', 3000);
beat('TURNK', 3900, 600);
say('L_WAS', 'k', 'I did.', 1000);
say('L_KILL', 'you', 'How did he die?', 2600);
say('L_PUSHED', 'k', 'Nobody kills Parker.', 3600); // Nov 29 (Adrian: Parker faked his death, replace "I pushed."); line mine
// Dec 6 (Adrian): the case he carried out of Area 13's cell; the words mine, his pick.
say('L_CASE', 'you', 'And the case?', 3400);
say('L_GONE', 'k', 'Gone where you can’t follow.', 2600);
beat('PUTAWAY', 3200);
beat('WINDUP', 900, 450);
beat('CHARGE', 0, 600);
beat('CONTACT', 0);
beat('STAGGER', 0, 750);
beat('TEETER', 0, 900);
beat('TOPPLE', 0, 1000);
beat('POOF', 0);
beat('APPEAR', 650);
beat('STRIKE', 600);
const S = T.STRIKE;
// The fall is real falling (Adrian, Nov 15: smooth and realistic): one gravity for both of you and a straight parabola between the moments
// something acts on you (the push, the line going taut), so those are the only kinks. See `paths`.
moreT({
  KEDGE: [S + 150, S + 600],
  TURNY: [S + 300, S + 390],
  HOOKFIRE: S + 520,
  HOOKBITE: S + 1150,
  KA: S + 1200,
  // His people, when their master goes off the edge on your line: a rush to the lip.
  RUSH: S + 1350,
});
const KA = T.KA;
moreT({
  // His long blade off his back, through the line (CUT), and back in after the three rounds.
  DRAW: [KA + 40, KA + 230],
  CUT: KA + 320,
  KFLIP: [KA + 400, KA + 860],
  // Three rounds, each cut in two by his blade (Adrian, Nov 15).
  FIRE: [KA + 930, KA + 1230, KA + 1530],
  BLOCK: [KA + 1030, KA + 1330, KA + 1630],
  SHEATHE: [KA + 2060, KA + 2240],
  SLOW: [S + 80, S + 400, KA + 1850, KA + 2120],
  LANDY: KA + 2200,
  LANDK: KA + 2650,
});
const L = T.LANDK;
moreT({
  RISEK: L + 900,
  // His people swing in on grapple lines, landing at these times.
  MEN: [L + 2300, L + 2500, L + 2700, L + 2900, L + 3100, L + 3300],
  ARMS: L + 3900,
  GLANCE: L + 6700,
  EAGER: [L + 7300, L + 7700],
  KHEAD: [L + 8100, L + 8400],
  BOW: L + 11200,
  VANISH: L + 12300,
  KBACK: [L + 12800, L + 13100],
  EYES: L + 13700,
  STAMP: L + 15300,
  STANCE: [L + 16100, L + 16800],
  CARD: L + 17500,
  BACK: [L + 18000, L + 19000],
  DONE: L + 19600,
});
cur = L + 4900;
say('L_LEAVE', 'k', 'Leave us.', 0);
cur = L + 8700;
say('L_LEAVE2', 'k', 'I said, leave us.', 0);
const LINES = TALK.map(([who, text, at]) => ({ who, text, at, show: READ(text) + 250 }));
// Every line gets its full reading time before the next one.
for (let i = 1; i < LINES.length; i++) if (LINES[i].at < LINES[i - 1].at + LINES[i - 1].show) throw new Error(`duel.js: "${LINES[i].text}" cuts off the line before it`);
// The frozen fan, at head height in his path: he ducks under it.
const FAN_AT = { x: -352, y: -40 };
T.DUCK = mix(T.KWALK[0], T.KWALK[1], (ROCK[0] - 30 - FAN_AT.x) / (ROCK[0] - 30 - KAL_X));
// The rematch starts here: just before you come down onto the short tower.
const MET_FROM = T.LANDY - 120;

// Slow motion from the push to the end of the fight in the air, and a hit-stop on each hit: how fast story time runs at story time tau.
const SLOW_RATE = 0.4;
const STOPS = [T.CONTACT, T.STRIKE, ...T.BLOCK];
function rateOf(tau) {
  // Each hit-stop: 4 ms of story stretched over ~160 ms.
  for (const h of STOPS) if (tau >= h && tau < h + 4) return 0.025;
  const [a, b, c, d] = T.SLOW;
  if (tau < a || tau >= d) return 1;
  if (tau < b) return mix(1, SLOW_RATE, ease(span(tau, a, b)));
  if (tau < c) return SLOW_RATE;
  return mix(SLOW_RATE, 1, ease(span(tau, c, d)));
}
// Real ms from the start to story ms, one entry per real ms, built once.
const WARP = (() => {
  const out = [];
  for (let tau = 0; tau < T.DONE + 2000; tau += rateOf(tau)) out.push(tau);
  return Float64Array.from(out);
})();
function story(r) {
  if (r <= 0) return r;
  const i = Math.floor(r);
  if (i >= WARP.length - 1) return WARP[WARP.length - 1] + (r - WARP.length + 1);
  return mix(WARP[i], WARP[i + 1], r - i);
}
// The real ms at which story time reaches tau.
function realAt(tau) {
  let lo = 0;
  let hi = WARP.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (WARP[m] < tau) lo = m + 1;
    else hi = m;
  }
  return lo;
}

// The ambush on the cliff top: hero, x, feet above the rim, facing, when they show, how they stand before the freeze and after "Down.".
// lunge: how far they come at you before time stops. leap: the man jumping at you from behind, in the air when it stops.
// kneel: they go down on one knee as he walks past them to the lip.
// perch: stands on the boulder and never steps off it until the rush. edge: where they run to at the lip when he goes over. low: drops to
// a knee there.
const AMBUSH = [
  { hero: MASKED, x: -205, y: 0, f: -1, at: T.A_RING, pose: 'blade', calm: 'arms', thrower: true, kneel: true, edge: 22 },
  { hero: MASKED, x: -330, y: 0, f: -1, at: T.A_BLADE, pose: 'blade', calm: 'arms', lunge: 26, kneel: true, edge: -6, low: true },
  { hero: MASKED, x: -545, y: 0, f: 1, at: T.A_SMOKE, pose: 'reverse', calm: 'arms', lunge: 22, edge: -50 },
  { hero: MASKED, x: -262, y: 0, f: -1, at: T.A_RING, pose: 'crouch', calm: 'arms', ready: 'star', kneel: true, edge: 8, low: true },
  { hero: FAN_GUARD, x: BOULDER[0], y: BOULDER[1], f: -1, at: T.A_FAN, pose: 'fanup', calm: 'fanlow', ready: 'fanfront', kneel: true, fanner: true, perch: true, edge: 36 },
  { hero: FAN_GUARD, x: -132, y: 0, f: -1, at: T.A_RING, pose: 'fanfront', calm: 'fanlow', kneel: true, edge: 50 },
  { hero: MASKED, x: -560, y: 46, f: 1, at: T.A_RING, pose: 'reverse', calm: 'arms', leap: true, edge: -24 },
];
// Nobody stands closer than this to you once you stop at the lip with the rifle (Adrian, Nov 15: the girl beside you was in the way).
const ROOM_AT_LIP = 64;
// The kunai: from the thrower's hand to an inch from your eye. Its middle; it points left, at you.
const KUNAI_FROM = { x: -222, y: -26 };
const KUNAI_AT = { x: KAL_X - 21, y: -37 };
const KUNAI_A = Math.PI - 0.06;
// His sash, in his own units: where the kunai goes.
const SASH = [3, -14];
// Where he stands at the edge, looking down at you, before he dives.
const EDGE_X = 50;
// His blade in the fall, in his units: [time, near hand, blade angle]. Drawn from the hilt over his back shoulder, down through your line,
// three cuts (down, rising, a big one down across), back to guard, sheathed. The middle of each cut (BLOCK) is where it meets your round.
const HILT = [-6, -40];
const SHEATHED = 0.75;
const BLADE = 36;
const CUTS = (() => {
  const [b1, b2, b3] = T.BLOCK;
  const guard = [[9, -26], -0.7];
  const k = (t, [h, a]) => [t, h, a];
  return [
    k(T.DRAW[0], [[8, -22], SHEATHED]),
    k(T.DRAW[0] + 110, [HILT, SHEATHED]),
    k(T.DRAW[1], [[2, -38], -2.0]),
    k(T.CUT, [[13, -20], 0.8]),
    k(T.CUT + 130, [[7, -15], 1.7]),
    k(T.KFLIP[1] - 100, guard),
    k(b1 - 230, guard),
    k(b1 - 90, [[2, -40], -2.3]),
    k(b1, [[13, -22], 0.5]),
    k(b1 + 130, [[8, -15], 1.6]),
    k(b2 - 90, [[-2, -17], 2.4]),
    k(b2, [[13, -26], 0.1]),
    k(b2 + 130, [[8, -40], -1.5]),
    k(b3 - 90, [[0, -41], -2.6]),
    k(b3, [[14, -24], 0.6]),
    k(b3 + 160, [[4, -16], 2.2]),
    k(b3 + 420, guard),
    k(T.SHEATHE[0], guard),
    k(T.SHEATHE[0] + 120, [HILT, SHEATHED]),
    k(T.SHEATHE[1], [[8, -22], SHEATHED]),
  ];
})();
for (let i = 1; i < CUTS.length; i++) if (CUTS[i][0] <= CUTS[i - 1][0]) throw new Error(`duel.js: blade key ${i} is out of order`);
const CUT_HAND = CUTS.map(([t, h]) => [t, h]);
const CUT_ANG = CUTS.map(([t, , a]) => [t, [a, 0]]);
// The blade is in his hand (and his scabbard shows empty) between these.
const bladeOut = (t) => t >= T.DRAW[0] + 110 && t < T.SHEATHE[0] + 120;

// His people dropping in round him in the arena: hero, x, feet, how they land, how they stand once the blades come up, how they stand
// when they give in. eager: the one who edges toward you after the first "Leave us.".
const GUARD = [
  { hero: MASKED, x: 545, y: 270, land: 'crouch', up: 'blade', down: 'arms' },
  { hero: MASKED, x: 628, y: 270, land: 'crouch', up: 'reverse', down: 'arms', glance: true },
  { hero: MASKED, x: 385, y: 195, land: 'crouch', up: 'star', down: 'arms', eager: true },
  { hero: MASKED, x: 785, y: 345, land: 'crouch', up: 'blade', down: 'arms', glance: true },
  { hero: FAN_GUARD, x: 905, y: 420, land: 'fanlow', up: 'fanfront', down: 'fanlow' },
  { hero: FAN_GUARD, x: 600, y: 420, land: 'fanlow', up: 'fanup', down: 'fanlow' },
];
// How long each one's swing in on a grapple line takes.
const SWING_MS = 900;

// ---------- Sprites, baked once ----------
const puffSprite = (key, rgb) =>
  sprite(`duel-${key}`, [-16, -16, 32, 32], (g) => {
    const d = g.createRadialGradient(0, 0, 1, 0, 0, 16);
    d.addColorStop(0, `rgba(${rgb},.85)`);
    d.addColorStop(0.55, `rgba(${rgb},.35)`);
    d.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = d;
    g.fillRect(-16, -16, 32, 32);
  });
const SMOKE = () => puffSprite('smoke', '150,152,160');
const DUST = () => puffSprite('dust', '120,112,100');
const DOT = () => puffSprite('dot', '255,70,60');
const MIST = () => puffSprite('mist', '214,196,186');
// A kunai along angle a, its middle at (x, y): ring, wrapped grip, leaf blade.
function kunai(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(-8, 0, 2, 0, TAU);
  g.stroke();
  g.strokeStyle = '#8a8e96';
  g.lineWidth = 1;
  g.stroke();
  outlined(g, '#3a2a22', () => g.rect(-6, -1.2, 6, 2.4), 0.8);
  outlined(g, '#c9ced6', () => {
    g.moveTo(0, -2.2);
    g.quadraticCurveTo(4, -2.6, 8, 0);
    g.quadraticCurveTo(4, 2.6, 0, 2.2);
    g.closePath();
  }, 0.9);
  g.restore();
}
// Rods' barbed hook, pointing along angle a, its eye at the origin.
function hookHead(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 4.5], ['#c9d4e2', 2]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(8, 0);
    g.arc(8, 4, 4, -Math.PI / 2, Math.PI * 0.75);
    g.moveTo(9, 0);
    g.lineTo(6, -3);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.restore();
}

// ---------- One sky for the whole film ----------
// Adrian, Nov 15: falling from the cliff top, the sky went dark (the cliff's picture ran dark under its horizon, and the arena's own sky is
// navy at its top). So the whole film has one sunrise in world space: the rig's own colours (rig.js `SKY`), navy high over the cliff top,
// warming all the way down to the arena's floor. The cliff's picture and a copy of the arena baked under it share it, so there's no seam.
const RIG = MAPS.findIndex((m) => m.name === 'The Gorge Rig');
function dawnFill(g, rim) {
  const top = rim - 420;
  const f = g.createLinearGradient(0, top, 0, H);
  const at = (y) => clamp01((y - top) / (H - top));
  [[top, 0], [rim - 250, 1], [rim - 130, 2], [rim - 30, 3], [rim + 90, 4], [(rim + 90 + H) / 2, 5], [H, 6]].forEach(([y, i]) => f.addColorStop(at(y), SKY[1][i]));
  return f;
}

// ---------- The cliff top's picture ----------
// In the arena's own dawn (Adrian, Nov 14: the cutscene's sky should match the fight's): navy overhead going down through the rig's own
// sky colours (rig.js `SKY`) to its orange band at the horizon, just under the cliff top, the sun's glow low on the right, cloud lit from
// under. Below the horizon, ranges going darker toward us, down to the navy the arena's picture starts on. Then far peaks, the cliff
// with its path and two low steps, rock texture, moss and grass, shrubs, the pine leaning out over the lip on the right, its face meeting
// the arena's left wall at x -6. Everything that faces the sun is lit warm.
function bakeRim(view, q, rim) {
  const l = XL - 40;
  const top = rim - 420;
  const right = view.l + view.w + SHAKE_ROOM;
  const bot = view.t - 12;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round((right - l) * q));
  c.height = Math.max(1, Math.round((bot - top) * q));
  const g = c.getContext('2d', { alpha: false });
  g.scale(q, q);
  g.translate(-l, -top);
  let seed = 7193;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = right - l;
  const HZ = rim + 70;
  const SUN_X = Math.min(right - 140, 900);
  g.fillStyle = dawnFill(g, rim);
  g.fillRect(l, top, W, bot - top);
  const sun = g.createRadialGradient(SUN_X, HZ + 6, 10, SUN_X, HZ + 6, 760);
  sun.addColorStop(0, 'rgba(255,176,96,.62)');
  sun.addColorStop(0.18, 'rgba(250,140,70,.3)');
  sun.addColorStop(0.5, 'rgba(230,110,50,.1)');
  sun.addColorStop(1, 'rgba(230,110,50,0)');
  g.fillStyle = sun;
  g.fillRect(l, top, W, bot - top);
  // Stars, only high up, gone toward the glow.
  for (let i = 0; i < W / 16; i++) {
    const x = l + r() * W;
    const y = top + r() * 230;
    const fade = (1 - (y - top) / 240) * (1 - clamp01(1 - Math.abs(x - SUN_X) / 900) * 0.7);
    g.fillStyle = `rgba(232,236,240,${(0.2 + r() * 0.6) * fade})`;
    const s = r() < 0.12 ? 2 : 1.2;
    g.fillRect(x, y, s, s);
  }
  // Long thin cloud, dark on top, lit orange from under; warmer and brighter nearer the sun.
  for (let i = 0; i < W / 120; i++) {
    const x = l + r() * W;
    const y = rim - 250 + r() * 210;
    const w = 70 + r() * 190;
    const h = 2.4 + r() * 4;
    const warm = clamp01(1 - Math.abs(x - SUN_X) / 1100) * clamp01((y - (rim - 260)) / 220);
    g.fillStyle = `rgba(28,30,52,${0.35 + r() * 0.2})`;
    g.beginPath();
    g.ellipse(x, y, w, h, -0.02, 0, TAU);
    g.fill();
    g.fillStyle = `rgba(${235 + Math.floor(r() * 20)},${120 + Math.floor(warm * 60)},${70 + Math.floor(r() * 20)},${0.12 + warm * 0.4})`;
    g.beginPath();
    g.ellipse(x + 4, y + h * 0.55, w * 0.9, h * 0.45, -0.02, 0, TAU);
    g.fill();
  }
  // Ranges below the horizon, far to near: hazy and warm, then darker, down to the arena's navy at the bottom.
  const range = (base, rough, color, lit) => {
    const pts = [];
    let y = base;
    for (let x = l - 20; x <= right + 40; x += 18 + r() * 26) {
      y = Math.max(base - rough, Math.min(base + rough * 0.4, y + (r() - 0.5) * rough * 0.6));
      pts.push([x, y]);
    }
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(l - 20, bot + 4);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(right + 40, bot + 4);
    g.closePath();
    g.fill();
    if (!lit) return;
    g.strokeStyle = lit;
    g.lineWidth = 1.2;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  // Far ranges in the haze, faint, the sky showing through them, so falling past them never goes dark.
  const haze = (y, rgb, a) => {
    const f = g.createLinearGradient(0, y - 40, 0, y + 90);
    f.addColorStop(0, `rgba(${rgb},${a})`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    return f;
  };
  range(HZ - 6, 34, haze(HZ - 6, '106,68,64', 0.55), 'rgba(255,170,110,.35)');
  for (let i = 0; i < W / 140; i++) {
    g.fillStyle = `rgba(214,180,160,${0.06 + r() * 0.08})`;
    g.beginPath();
    g.ellipse(l + r() * W, HZ + 34 + r() * 20, 120 + r() * 120, 6 + r() * 6, 0, 0, TAU);
    g.fill();
  }
  range(HZ + 40, 26, haze(HZ + 40, '90,56,52', 0.3), 'rgba(255,160,100,.18)');
  // Far peaks behind the cliff top, lit warm on the sun's side, and mist along their feet.
  const { peak, bentPine } = KIT;
  for (let x = l - 60; x < -60; x += 150 + r() * 130) peak(g, r, x, rim + 4, 90 + r() * 120, 70 + r() * 50, SUN_X, '#4a3436', '#121828', r() < 0.5 ? '#d08a66' : null);
  // Little pines along the far ridges, black against the glow.
  g.fillStyle = '#0a0e18';
  for (let x = l; x < -80; x += 8 + r() * 22) {
    const b = rim + 2 - r() * 6;
    const h = 8 + r() * 12;
    g.beginPath();
    g.moveTo(x - h * 0.28, b);
    g.lineTo(x, b - h);
    g.lineTo(x + h * 0.28, b);
    g.fill();
  }
  const mist = g.createLinearGradient(0, rim - 60, 0, rim + PATH_Y);
  mist.addColorStop(0, 'rgba(200,170,160,0)');
  mist.addColorStop(1, 'rgba(200,170,160,.32)');
  g.fillStyle = mist;
  g.fillRect(l, rim - 60, -l, 60 + PATH_Y);
  // The cliff: the path, its two steps, the top, the lip, the overhang's underside, the face down to the arena's wall.
  const surf = [];
  let y0 = PATH_Y;
  for (let x = l; x < STEPS[0][0]; x += 24) surf.push([x, rim + PATH_Y + (r() - 0.5) * 2]);
  for (const [i, [sx, sy]] of STEPS.entries()) {
    surf.push([sx, rim + y0], [sx + 2, rim + sy]);
    const end = STEPS[i + 1]?.[0] ?? LIP - 8;
    for (let x = sx + 24; x < end; x += 24) surf.push([x, rim + sy + (r() - 0.5) * 2]);
    y0 = sy;
  }
  const face = [[LIP, rim], [LIP + 2, rim + 6], [LIP - 6, rim + 20], [42, rim + 38], [30, rim + 60], [18, rim + 96], [8, rim + 140]];
  for (let y = rim + 170; y < bot; y += 30) face.push([-6 + (r() - 0.5) * 10, y]);
  face.push([-6, bot + 2]);
  const cliff = () => {
    g.beginPath();
    g.moveTo(l, bot + 2);
    for (const [x, y] of surf) g.lineTo(x, y);
    for (const [x, y] of face) g.lineTo(x, y);
    g.closePath();
  };
  cliff();
  const rock = g.createLinearGradient(view.l - 34, 0, 60, 0);
  rock.addColorStop(0, '#070b10');
  rock.addColorStop(0.5, '#151a24');
  rock.addColorStop(1, '#33303a');
  g.fillStyle = rock;
  g.fill();
  g.save();
  g.clip();
  // The top's own band of rock, lit by the dawn, and strata under it.
  const band = g.createLinearGradient(0, rim - 2, 0, rim + 44);
  band.addColorStop(0, '#4a4248');
  band.addColorStop(1, 'rgba(20,27,36,0)');
  g.fillStyle = band;
  g.fillRect(l, rim - 4, LIP - l + 10, 48 + PATH_Y);
  // The face toward the sun: warm on its right edge.
  const faceLit = g.createLinearGradient(-30, 0, LIP + 4, 0);
  faceLit.addColorStop(0, 'rgba(255,150,90,0)');
  faceLit.addColorStop(1, 'rgba(255,150,90,.28)');
  g.fillStyle = faceLit;
  g.fillRect(-30, rim, LIP + 40, bot - rim);
  g.strokeStyle = 'rgba(2,4,8,.42)';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let y = rim + 30; y < bot; y += 16 + r() * 18) {
    let x = l;
    let a = y;
    g.moveTo(x, a);
    while (x < 70) {
      const run = 20 + r() * 44;
      x += run;
      a += run * 0.08 + (r() - 0.5) * 4;
      if (r() < 0.22) g.moveTo(x, a);
      else g.lineTo(x, a);
    }
  }
  g.stroke();
  // Grain: light and dark flecks, cracks running down, lichen on the stone.
  for (let i = 0; i < W * 1.4; i++) {
    const x = l + r() * (LIP - l);
    const y = rim + r() * (bot - rim);
    g.fillStyle = r() < 0.5 ? `rgba(255,230,200,${0.03 + r() * 0.06})` : `rgba(0,0,0,${0.08 + r() * 0.12})`;
    g.fillRect(x, y, 1 + r() * 2, 1 + r() * 1.4);
  }
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < W / 40; i++) {
    let x = l + r() * (LIP - l);
    let y = rim + 6 + r() * 60;
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (r() - 0.5) * 8;
      y += 6 + r() * 10;
      g.lineTo(x, y);
    }
  }
  g.stroke();
  for (let i = 0; i < W / 30; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(110,128,80,.22)' : 'rgba(190,170,110,.18)';
    g.beginPath();
    g.ellipse(l + r() * (LIP - l), rim + 4 + r() * 70, 2 + r() * 5, 1 + r() * 2.5, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  // Every edge you'd stand on, lit warm from the sun's side: the path, the steps, the top to the lip. Moss along it.
  g.lineJoin = 'round';
  g.strokeStyle = '#2f3d2c';
  g.lineWidth = 3;
  g.beginPath();
  surf.forEach(([x, y], i) => (i ? g.lineTo(x, y + 1) : g.moveTo(x, y + 1)));
  g.stroke();
  g.strokeStyle = 'rgba(255,178,120,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  surf.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineTo(LIP, rim);
  g.lineTo(LIP + 2, rim + 6);
  g.stroke();
  // Shrubs by the path, round and dark, their tops caught by the glow.
  for (let x = l + 30; x < -40; x += 70 + r() * 120) {
    if (Math.abs(x - ROCK[0]) < 50 || Math.abs(x - BOULDER[0]) < 40) continue;
    const y = rim + groundY(x);
    const s = 5 + r() * 6;
    for (let k = 0; k < 4; k++) {
      const bx = x + (k - 1.5) * s * 0.8;
      const by = y - s * (0.6 + r() * 0.5);
      outlined(g, '#16211a', () => g.arc(bx, by, s * (0.7 + r() * 0.3), 0, TAU), 1.2);
      g.fillStyle = 'rgba(255,170,110,.22)';
      g.beginPath();
      g.arc(bx + s * 0.25, by - s * 0.3, s * 0.4, 0, TAU);
      g.fill();
    }
  }
  // Grass: tufts of curved blades, tips lit, a few small cream and red flowers among them.
  for (let x = l + 10; x < LIP - 6; x += 9 + r() * 18) {
    const y = rim + groundY(x) + 1;
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const h = 3 + r() * 6;
      const lean = (r() - 0.3) * 4;
      g.strokeStyle = r() < 0.5 ? '#56653f' : '#3e4c30';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + k * 1.4, y);
      g.quadraticCurveTo(x + k * 1.4, y - h * 0.6, x + k * 1.4 + lean, y - h);
      g.stroke();
      g.fillStyle = 'rgba(255,196,130,.5)';
      g.fillRect(x + k * 1.4 + lean - 0.4, y - h, 0.9, 0.9);
    }
    if (r() < 0.16) {
      g.fillStyle = r() < 0.6 ? '#efe2c4' : '#c8503c';
      g.fillRect(x + 2, y - 4 - r() * 3, 1.6, 1.6);
    }
  }
  // A stone lantern and a small pine by the path; his rock and the girl's boulder; stones; the pine leaning out over the lip.
  stoneLantern(g, STONE, rim + PATH_Y);
  bentPine(g, -930, rim + PATH_Y, 70, '#0d141c');
  boulder(g, ROCK, rim, r);
  boulder(g, BOULDER, rim, r);
  for (const [x, s] of [[-500, 4], [-300, 5], [-180, 3.5], [-20, 3], [-470, 3], [-610, 3.2], [-700, 4]]) {
    outlined(g, '#2a2c34', () => g.ellipse(x, rim + groundY(x) - s * 0.4, s * 1.5, s, 0, Math.PI, 0), 1.2);
    g.fillStyle = 'rgba(255,180,120,.4)';
    g.fillRect(x - s * 0.4, rim + groundY(x) - s * 1.3, s * 1.1, 0.8);
  }
  pine(g, PINE, rim);
  return { c, l, top, w: right - l, h: bot - top };
}

function boulder(g, [x, h, w], rim, r) {
  const pts = [[x - w - 8, rim + 1], [x - w - 2, rim - h * 0.55], [x - w + 6, rim - h], [x + w - 4, rim - h], [x + w + 4, rim - h * 0.5], [x + w + 10, rim + 1]];
  const fill = g.createLinearGradient(x - w, 0, x + w, 0);
  fill.addColorStop(0, '#1a1e26');
  fill.addColorStop(0.6, '#3c3e46');
  fill.addColorStop(1, '#5a4a48');
  outlined(g, fill, () => pts.forEach(([px, py], i) => (i ? g.lineTo(px, py + (i > 1 && i < 4 ? 0 : (r() - 0.5) * 2)) : g.moveTo(px, py))), 1.8);
  // A crack, flecks, moss at its foot; its top and sunward side lit.
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - w * 0.2, rim - h);
  g.lineTo(x - w * 0.1, rim - h * 0.6);
  g.lineTo(x - w * 0.3, rim - h * 0.25);
  g.stroke();
  for (let i = 0; i < w * 1.5; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,230,200,.08)' : 'rgba(0,0,0,.18)';
    g.fillRect(x - w + r() * w * 2, rim - h + r() * h, 1.4, 1);
  }
  g.fillStyle = 'rgba(70,96,56,.5)';
  g.beginPath();
  g.ellipse(x - w * 0.4, rim - 2, w * 0.6, 3, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = 'rgba(255,200,150,.5)';
  g.fillRect(x - w + 7, rim - h, w * 2 - 12, 1.3);
  g.fillStyle = 'rgba(255,160,100,.25)';
  g.fillRect(x + w - 2, rim - h * 0.9, 3, h * 0.8);
}
// Adrian, Nov 14: no stretched arms. Any hand past an arm's length from the shoulder is brought back in along the same line.
function arm([x, y]) {
  const dx = x - SHOULDER[0];
  const dy = y - SHOULDER[1];
  const d = Math.hypot(dx, dy);
  return d <= ARM ? [x, y] : [SHOULDER[0] + (dx / d) * ARM, SHOULDER[1] + (dy / d) * ARM];
}
// A point in a figure's own units (facing right, feet at 0) in the world, given where it stands, which way it faces and its turn.
function worldOf(s, [px, py]) {
  const rot = s.rot ?? 0;
  const dx = s.f * px;
  const dy = py + BODY;
  return { x: s.x + dx * Math.cos(rot) - dy * Math.sin(rot), y: s.y - BODY + dx * Math.sin(rot) + dy * Math.cos(rot) };
}
const handOf = (s, p) => worldOf(s, arm(p));
// An arm pointing from the shoulder toward a point in the world, at most an arm's length out, in the figure's own units.
function aimReach(s, at) {
  const sh = worldOf(s, SHOULDER);
  const a = Math.atan2(at.y - sh.y, at.x - sh.x) - (s.rot ?? 0);
  const len = Math.min(ARM, Math.hypot(at.x - sh.x, at.y - sh.y));
  // Back into the figure's own units: undo the facing.
  return [SHOULDER[0] + Math.cos(a) * len * s.f, SHOULDER[1] + Math.sin(a) * len];
}
// Both arms wheeling round the shoulder (thrown off balance, falling), half a turn apart.
const wheel = (t, speed = 110) => {
  const a = t / speed;
  return [[SHOULDER[0] + Math.cos(a) * 13, SHOULDER[1] + Math.sin(a) * 13], [SHOULDER[0] + Math.cos(a + Math.PI) * 13, SHOULDER[1] + Math.sin(a + Math.PI) * 13]];
};
const mid = (s) => ({ x: s.x, y: s.y - BODY });
// A tucked flip between a and b: a whole turn (dir -1 back, 1 forward), fastest in the middle like a body pulled in, and how tucked.
const flip = (t, a, b, dir = -1) => ({ rot: dir * TAU * ease(span(t, a, b)), tuck: bump(t, a, b) });

// ---------- The entrance ----------
// name: what your subtitles say.
export function kalpeEntrance(stop, you, boss, card, met, name = 'You') {
  const [SY_X, SY_Y] = stop.start.you;
  const [SK_X, SK_Y] = stop.start.boss;
  let start = null;
  let barsOut = null;
  let skipped = false;
  let lastNow = null;
  let rim = null;
  let rimImg = null;
  let rimKey = '';
  let mistFill = null;
  let gradeImg = null;
  let warmArena = null;
  let gradeKey = '';
  let youO = null;
  let cam = { x: 0, y: 0, z: 1, view: null };
  let leafAt = 0;
  // The real clock held while time is stopped, so capes and breaths hold too.
  let frozeAt = null;
  const off = met ? realAt(MET_FROM) : 0;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      // A rematch starts part way in: what came before it happened off screen.
      if (!skipped && at >= (met ? MET_FROM : 0)) fn();
    }
  };
  const parts = [];
  const rings = [];
  const add = (p) => parts.length < 600 && parts.push(p);
  const tauOf = (now) => story(now - start + off);
  setRigWatch(false);

  const look = (hero, extra) => ({ hero, color: MEN, x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0, flashGun: PISTOL, throwing: 0, swing: 0, ...extra });
  const KAL = look(NINJA, { color: KALPE_RED });

  // A figure at feet (x, y), turned by rot, squashed by sy, narrowed by sx (turning round). On the ground the squash is from the feet; in
  // the air everything turns and tucks about the middle. With hands placed (reach, always within an arm's length), a walk (gait), a pose
  // easing into another (pose2, pu), `vector`, or close to a tight camera, it's drawn shape by shape (sprites go soft past ~3.7x);
  // otherwise stamped. shadow: a soft dark patch on the ground under them.
  function person(g, o, x, y, opt = {}) {
    const { f = 1, pose = null, pose2 = null, pu = 0, reach = null, rot = 0, sy = 1, sx = 1, vx = 0, ground = true, air = false, noGun = true, gun = null, swing = 0, flash = 0, alpha = 1, vector = false, gait = null, shadow = false, drawn = false } = opt;
    const near = cam.z > 3.2 && Math.abs(x - cam.x) < 520 / cam.z && Math.abs(y - cam.y) < 420 / cam.z;
    if (shadow && ground && alpha > 0.4) {
      g.globalAlpha = alpha;
      g.fillStyle = 'rgba(4,6,10,.38)';
      g.beginPath();
      g.ellipse(x, y + 0.5, 13 * Math.max(0.6, sx), 2.6, 0, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    }
    g.save();
    if (ground) {
      g.translate(x, y);
      if (sy !== 1) g.scale(1 + (1 - sy) * 0.5, sy);
      if (sx !== 1) g.scale(sx, 1);
      if (rot) {
        g.translate(0, -BODY);
        g.rotate(rot);
        g.translate(0, BODY);
      }
    } else {
      g.translate(x, y - BODY);
      if (rot) g.rotate(rot);
      g.scale(sx * (1 + (1 - sy) * 0.3), sy);
      g.translate(0, BODY);
    }
    const p = { ...o, x: 0, y: 0, f, vx, ground, air, noGun, gun: gun ?? o.gun, swing: gait ? gait.swing : swing, lift: gait?.lift ?? null, bob: gait?.bob ?? 0, flash, flashGun: gun ?? o.gun ?? PISTOL, label: '', alpha, walkD: gait?.d ?? null, run: !!gait?.run, drawn };
    if (pose || pose2) {
      const blending = pose2 && pu > 0 && pu < 1;
      const now = pose2 && pu >= 1 ? pose2 : pose;
      if (blending || gait || near || vector || !now) drawPose(g, p, pose, pose2 ?? pose, pose2 ? clamp01(pu) : 0);
      else stampPose(g, p, now);
    } else if (reach || vector || gait || air || near) drawHero(g, { ...p, reach: reach && reach.map(arm) });
    else stampHero(g, p);
    g.restore();
  }

  // ---------- Flight paths, built once the cliff's height is known ----------
  // One gravity G (px per story ms squared) for both of you, set per screen so you land on the short tower on time. You're thrown from the
  // lip at V0; the line going taut at KA checks your fall and swings you back toward him (VY1 down, and whatever across puts you on the
  // tower); then nothing touches you until the planks. He leaves the edge at KA on whatever puts him on the bell frame at LANDK.
  // cross: when he passes over you (you both turn).
  let PATHS = null;
  function paths() {
    if (PATHS) return PATHS;
    const t1 = KA - S;
    const t2 = T.LANDY - KA;
    const V0 = { x: 0.34, y: -0.16 };
    const VY1 = 0.03;
    const G = (SY_Y - rim - V0.y * t1 - VY1 * t2) / (0.5 * (t1 * t1 + t2 * t2));
    const p1 = { x: XS + V0.x * t1, y: rim + V0.y * t1 + 0.5 * G * t1 * t1 };
    const you = [{ t: S, x: XS, y: rim, vx: V0.x, vy: V0.y }, { t: KA, ...p1, vx: (SY_X - p1.x) / t2, vy: VY1 }];
    const tk = T.LANDK - KA;
    const him = [{ t: KA, x: EDGE_X, y: rim, vx: (SK_X - EDGE_X) / tk, vy: (SK_Y - rim) / tk - 0.5 * G * tk }];
    PATHS = { you, him, G, cross: T.LANDK };
    for (let t = KA; t < T.LANDY; t += 5) {
      if (fall(him, t).x >= fall(you, t).x) {
        PATHS.cross = t;
        break;
      }
    }
    return PATHS;
  }
  // Where a body is at story time t: on the last piece it has started, a parabola under G.
  function fall(pieces, t) {
    let p = pieces[0];
    for (const q of pieces) if (t >= q.t) p = q;
    const d = Math.max(0, t - p.t);
    return { x: p.x + p.vx * d, y: p.y + p.vy * d + 0.5 * paths().G * d * d };
  }
  const fallYou = (t) => fall(paths().you, t);
  const fallHim = (t) => fall(paths().him, t);

  // ---------- The exchange in the air ----------
  // Where each of your rounds meets his blade, 22 along it at the middle of each cut. Worked out once (positions don't depend on it).
  let AIR = null;
  function air() {
    if (AIR) return AIR;
    const cuts = T.BLOCK.map((b) => {
      const k = kalAt(b);
      const h = arm(k.reach[1]);
      return worldOf(k, [h[0] + Math.cos(k.ang) * 22, h[1] + Math.sin(k.ang) * 22]);
    });
    return (AIR = { cuts });
  }
  // Your hook flies from your hand as you throw it to his sash where he stands on the edge. (Apart from air(): your arm aims with it.)
  let HOOK = null;
  function hookPath() {
    if (HOOK) return HOOK;
    const y = youAt(T.HOOKFIRE);
    return (HOOK = { from: handOf(y, y.reach[1]), to: worldOf(kalAt(T.HOOKBITE), SASH) });
  }

  // ---------- Where everyone is ----------
  // You in the air without the turns (for aiming at you).
  const youBase = (t) => ({ ...fallYou(t), f: 1 });
  // You: walking in, standing; the pistol at his chest; the walk to the lip; the rifle; the run and the shove; pushed off; the hook, the
  // fight in the air; the landing.
  function youAt(t) {
    if (t < T.WALKIN[0]) return null;
    if (t < T.YWALK2[0]) {
      const u = span(t, ...T.WALKIN);
      const x = mix(START_X, YOU_X, trip(u, 0, 0.18));
      const s = { x, y: rim + groundY(x), f: 1, vx: u < 1 ? 3 : 0, gait: u < 1 ? walk(x - START_X, STRIDE_IN) : null };
      // The pistol: up at his chest from the moment time comes back; pushed down by his finger; put away.
      if (t >= T.RESUME && t < T.HOLSTER) return { ...s, gun: 0.95 * ease(span(t, ...T.NUDGE)) };
      return s;
    }
    if (t < T.RIFLE[0]) {
      const u = span(t, ...T.YWALK2);
      const x = mix(YOU_X, YLIP, trip(u, 0.12, 0.15));
      return { x, y: rim, f: 1, vx: u > 0 && u < 1 ? 3 : 0, gait: u > 0 && u < 1 ? walk(x - YOU_X, STRIDE_Y2) : null };
    }
    // Parker's rifle at his back, level, from the bolt until you sling it.
    if (t < T.PUTAWAY + 300) return { x: YLIP, y: rim, f: 1, rifle: true };
    // Weight back, low: about to go.
    if (t < T.CHARGE[0]) {
      const w = ease(span(t, ...T.WINDUP));
      return { x: YLIP - 3 * w, y: rim, f: 1, rot: -0.08 * w, sy: 1 - 0.06 * w, reach: [[-6 + w, -17], [2 - w * 2, -18]] };
    }
    // The run: three quick steps, leaning in, both hands coming up.
    if (t < T.CONTACT) {
      const u = span(t, ...T.CHARGE);
      const x = mix(YLIP - 3, KLIP - 22, trip(u, 0.35, 0));
      const up = ease(span(u, 0.45, 1));
      const g = walk(x - YLIP + 3, STRIDE_RUN, 4.5);
      return { x, y: rim, f: 1, vx: 8, rot: mix(-0.08, 0.2, ease(span(u, 0, 0.4))), gait: g, reach: [[mix(g.arms[0][0], 12, up), mix(-18, -26, up)], [mix(g.arms[1][0], 14, up), mix(-18, -24, up)]] };
    }
    // Contact and through: you drive on with him a step, arms out straight; then you stop, upright, breathing.
    if (t < T.STRIKE) {
      const thr = easeOut(span(t, T.CONTACT, T.CONTACT + 250));
      const back = ease(span(t, T.CONTACT + 250, T.CONTACT + 900));
      const x = mix(KLIP - 22, XS, thr);
      const flinch = bump(t, T.APPEAR + 120, T.APPEAR + 420);
      // Watching him go over: leaning out to look down after him, then back up at the smoke.
      const peer = ease(span(t, T.TOPPLE[0] + 200, T.TOPPLE[1])) * (1 - ease(span(t, T.POOF + 150, T.APPEAR)));
      return { x, y: rim, f: 1, rot: mix(mix(0.2, 0.12, thr), 0, back) + 0.16 * peer, sy: 1 - 0.04 * flinch, gait: thr < 1 ? walk(x - KLIP + 22, 14, 3) : null, reach: [[mix(12, -6, back), mix(-26, -17, back)], [mix(14, 6, back), mix(-24, -18, back)]] };
    }
    if (t < T.LANDY) return youFlying(t);
    // Down hard on the short tower: the knees take it, one hand to the planks, a beat low; then up, slowly.
    if (t < T.LANDY + 1500) return { x: SY_X, y: SY_Y, f: 1, pose: 'crouch', pose2: null, pu: ease(span(t, T.LANDY + 700, T.LANDY + 1400)), sy: mix(0.84, 1, easeOut(span(t, T.LANDY, T.LANDY + 260))) };
    return 'room';
  }
  // Thrown: pitching forward, arms wheeling, legs kicking; a quick turn to face him; the hook drawn back and thrown; the yank. Then falling
  // steady; a turn as he passes over you; pistol out: three shots at him; upright again for the planks.
  function youFlying(t) {
    const b = youBase(t);
    const m = mid(b);
    const kick = Math.sin(t / 85) * 7;
    let legs = { swing: kick, lift: [Math.max(0, kick) * 0.4, Math.max(0, -kick) * 0.4], bob: 0 };
    let reach = null;
    let rot;
    let f = 1;
    let sx = 1;
    if (t < T.TURNY[0]) {
      rot = mix(0.15, 0.7, easeOut(span(t, S, T.TURNY[0])));
      reach = wheel(t, 95);
    } else {
      const cross = paths().cross;
      const tr = t < cross ? turnOf(t, ...T.TURNY, 1, -1) : turnOf(t, cross, cross + 90, -1, 1);
      f = tr.f;
      sx = tr.sx;
      // Head tipped back to see him above you; the yank snaps you round; then steadier, swaying.
      rot = t < cross ? 0.3 + 0.35 * bump(t, KA - 20, KA + 320) + Math.sin(t / 240) * 0.04 : -0.2 + Math.sin(t / 260) * 0.04;
      reach = t < T.HOOKFIRE - 200 ? wheel(t, 120) : [[-4, -20], [6, -19]];
      if (t > T.CUT) legs = { swing: Math.sin(t / 200) * 3, lift: [1, 1.5], bob: 0 };
    }
    // The pistol: up at him from before the first shot to after the last, onto each cut's spot in turn, a kick on each shot.
    const [f1, f2, f3] = T.FIRE;
    const w = ease(span(t, f1 - 300, f1 - 80)) * (1 - ease(span(t, f3 + 200, f3 + 420)));
    if (w > 0) {
      const aims = air().cuts.map((c) => Math.atan2(c.y - m.y, c.x - m.x));
      let gun = mix(aims[0], aims[1], ease(span(t, f1 + 60, f2 - 60)));
      gun = mix(gun, aims[2], ease(span(t, f2 + 60, f3 - 60)));
      const kick = T.FIRE.reduce((k, at) => k + 0.18 * Math.max(0, 1 - Math.abs(t - at - 25) / 60) * (t >= at ? 1 : 0), 0);
      rot += norm(norm(gun - (f > 0 ? 0 : Math.PI)) - rot) * w - kick * f;
    }
    // Held as in a fight (sniper.js `AIM_HOLD`, Dec 14), both hands.
    if (w > 0.3) reach = [[12.3, -27.5], [13.3, -29.3]];
    // Righting yourself for the planks: upright, knees up to take it.
    const right = ease(span(t, T.LANDY - 380, T.LANDY - 60));
    rot *= 1 - right;
    if (right > 0) legs = { swing: legs.swing * (1 - right), lift: [2.5 * right, 2.5 * right], bob: 0 };
    const s = { x: b.x, y: b.y, f, sx, sy: 1, vx: 4, ground: false, air: true, rot, legs, reach, shoot: w > 0.3, flash: T.FIRE.some((at) => t >= at && t < at + 60) ? 1 : 0 };
    // The hook: drawn back, thrown up at him, held until he cuts it.
    if (t >= T.HOOKFIRE - 200 && t < T.CUT) {
      const target = worldOf(kalAt(Math.max(t, T.HOOKBITE)), SASH);
      const r = aimReach(s, target);
      const wind = ease(span(t, T.HOOKFIRE - 200, T.HOOKFIRE - 60));
      const go = easeOut(span(t, T.HOOKFIRE - 60, T.HOOKFIRE));
      return { ...s, shoot: false, reach: [[2, -20], [mix(mix(6, -4, wind), r[0], go), mix(mix(-19, -32, wind), r[1], go)]] };
    }
    return s;
  }
  // Your gun hand when you hold the pistol out at his chest, turned down by `a`, in your units: close in, an easy arm.
  const gripOf = (a) => [13 * Math.cos(a), -27 + 7 * Math.sin(a)];
  function youMuzzle(t) {
    const y = youAt(t);
    if (!y || y === 'room') return null;
    // On the cliff top, the pistol in your hand as drawYou draws it (turned down by his finger).
    if (y.gun !== undefined) {
      const grip = gripOf(y.gun);
      const m = MUZZLE[PISTOL] - 4;
      return { x: y.x + y.f * (grip[0] - 8 + Math.cos(y.gun) * m), y: y.y + grip[1] + Math.sin(y.gun) * m };
    }
    return worldOf(y, y.rifle ? [MUZZLE[SNIPER_GUN] + 4, -28] : [MUZZLE[PISTOL] + 5, -30]);
  }

  // Kalpe in the air without his arms: off the edge on your line, falling to the bell frame. Yanked head first, a tucked flip once he's cut
  // free, a turn as he passes over you, a flip before he lands.
  function kalBase(t) {
    const p = fallHim(t);
    const cross = paths().cross;
    const { f, sx } = turnOf(t, cross, cross + 90, 1, -1);
    const a = flip(t, ...T.KFLIP, 1);
    const c = flip(t, T.LANDK - 620, T.LANDK - 180, 1);
    const tuck = Math.max(a.tuck, c.tuck);
    return { ...p, f, sx, rot: a.rot + c.rot + 0.5 * (1 - ease(span(t, KA, T.CUT))), sy: 1 - 0.22 * tuck, tuck };
  }
  // Kalpe: on his rock, his walk through the freeze, the standoff, the walk to the lip, the talk, the shove; the smoke, the push; pulled
  // off; the throws; the landing; the two "Leave us."; the stamp; his guard. reach is in his own units (facing right), always within an
  // arm. hold: what his hands hold. pose/pose2/pu: a stance easing into another.
  function kalAt(t) {
    // On his rock, his back to you, looking out over the gorge; he turns when the camera finds him.
    if (t < T.KSTEP) {
      const tr = turnOf(t, T.KTURN, T.KTURN + 420, 1, -1);
      return { x: ROCK[0], y: rim - ROCK[1], f: tr.f, sx: tr.sx, pose: 'arms' };
    }
    // Off the rock: a small hop down, landing soft, arms unfolding.
    if (t < T.KSTEP + 450) {
      const u = span(t, T.KSTEP, T.KSTEP + 450);
      return { x: mix(ROCK[0], ROCK[0] - 30, ease(u)), y: mix(rim - ROCK[1], rim, u * u) - Math.sin(Math.PI * u) * 12, f: -1, ground: u > 0.95, sy: u > 0.85 ? 0.92 : 1, pose: 'arms', pose2: null, pu: ease(span(u, 0, 0.6)) };
    }
    const x0 = ROCK[0] - 30;
    if (t < T.KWALK[1]) {
      const u = span(t, ...T.KWALK);
      const x = mix(x0, KAL_X, trip(u, 0.1, 0.12));
      const walking = u > 0 && u < 1;
      const g = walking ? walk(x0 - x, STRIDE_K, 2.2) : null;
      // Under the frozen fan: he ducks, still walking.
      const duck = ease(bump(t, T.DUCK - 650, T.DUCK + 650));
      return { x, y: rim, f: -1, gait: g, sy: 1 - 0.2 * duck, rot: -0.16 * duck, reach: g ? g.arms : null };
    }
    const at = { x: KAL_X, y: rim, f: -1 };
    // The pluck: his near hand comes up, slow, to the kunai's ring end, right in front of him, and closes on it.
    const grip = [(KUNAI_AT.x + 7 - KAL_X) * at.f, KUNAI_AT.y];
    if (t < T.TURN[0]) {
      const u = ease(span(t, ...T.PLUCK));
      return { ...at, reach: [[-3, -20], [mix(8, grip[0], u), mix(-18, grip[1], u)]], hold: t >= T.PLUCK[1] - 120 ? 'kunai' : null };
    }
    // His back to your gun, talking to his men; the kunai held low.
    if (t < T.TURNBACK[1]) {
      const tr = t < T.TURN[1] ? turnOf(t, ...T.TURN, -1, 1) : turnOf(t, ...T.TURNBACK, 1, -1);
      return { ...at, ...tr, reach: [[9, -22], [-2, -19]], hold: 'kunaiFar' };
    }
    if (t < T.TUCK[0]) {
      // One finger on your muzzle, pushing it down.
      const m = youMuzzle(t);
      const fin = m ? [(m.x - KAL_X) * at.f - 2, m.y - rim - 1] : [10, -20];
      const u = ease(span(t, T.TURNBACK[1], T.NUDGE[0])) * (1 - ease(span(t, T.NUDGE[1], T.HOLSTER)));
      return { ...at, reach: [[9, -22], [mix(8, fin[0], u), mix(-18, fin[1], u)]], hold: 'kunaiFar' };
    }
    if (t < T.TUCK[1]) {
      // A spin of the kunai in his fingers, then into his sash.
      const into = ease(span(t, T.TUCK[0] + 500, T.TUCK[1]));
      return { ...at, reach: [[-3, -20], [mix(9, SASH[0] + 3, into), mix(-23, SASH[1], into)]], hold: into < 0.9 ? 'spin' : null, spin: (t - T.TUCK[0]) * 0.03 * (1 - into) };
    }
    if (t < T.KWALK2[0]) return { ...turnOf(t, T.KWALK2[0] - 400, T.KWALK2[0], -1, 1), x: KAL_X, y: rim };
    // To the lip, and down at his rig, his back to you. When your bolt brings his people up, one hand lifts behind him: hold.
    if (t < T.TURNK[0]) {
      const u = span(t, ...T.KWALK2);
      const x = mix(KAL_X, KLIP, trip(u, 0.08, 0.1));
      const g = u > 0 && u < 1 ? walk(x - KAL_X, STRIDE_K2, 2.4) : null;
      // Adrian, Nov 15: the hand goes up (hold), and a moment later comes back down.
      const hand = ease(span(t, T.HALT, T.HALT + 420)) * (1 - ease(span(t, T.HALT + 1900, T.HALT + 2400)));
      return { x, y: rim, f: 1, gait: g, reach: g ? g.arms : hand > 0 ? [[mix(-10, -9, hand), mix(-14, -31, hand)], [6, -18]] : null };
    }
    // He turns to you.
    if (t < T.CONTACT) return { x: KLIP, y: rim, ...turnOf(t, ...T.TURNK, 1, -1) };
    // Your shove: driven back on his heels to the very lip, his body whipped back, arms thrown forward.
    if (t < T.STAGGER[1]) {
      const u = span(t, ...T.STAGGER);
      const x = mix(KLIP, LIP - 6, easeOut(u));
      return { x, y: rim, f: -1, rot: 0.34 * easeOut(span(u, 0, 0.35)), gait: walk(-(x - KLIP), 9, 1.6), reach: [[mix(6, 12, u), -34], [mix(8, 13, u), -31]] };
    }
    // On the very lip: arms wheeling, leaning further out over the drop, and not catching it.
    if (t < T.TEETER[1]) {
      const u = span(t, ...T.TEETER);
      const lean = 0.34 + 0.14 * ease(u) + 0.06 * Math.sin(u * 11);
      return { x: mix(LIP - 6, LIP - 2, u), y: rim, f: -1, rot: lean, reach: wheel(t, 70) };
    }
    // Over (Adrian, Nov 15: your shove puts him off the edge, and only falling does he teleport): backward off the lip and dropping; his
    // hands come together as he falls. Smoke, where he was in the air.
    if (t < T.POOF) {
      const u = span(t, ...T.TOPPLE);
      const drop = Math.max(0, u - 0.18);
      const seal = ease(span(u, 0.55, 0.9));
      const w = wheel(t, 70);
      return { x: mix(LIP - 2, LIP + 24, easeOut(u)), y: rim + 175 * drop * drop, f: -1, rot: 0.48 + 0.9 * ease(u), ground: u < 0.2, air: u >= 0.2, reach: [[mix(w[0][0], 10, seal), mix(w[0][1], -28, seal)], [mix(w[1][0], 11, seal), mix(w[1][1], -27, seal)]] };
    }
    if (t < T.APPEAR) return null;
    // Out of smoke behind you, low; rising, hands drawn back, then both palms in your back and through.
    if (t < T.KEDGE[0]) {
      const rise = easeOut(span(t, T.APPEAR, T.APPEAR + 280));
      const draw = ease(span(t, T.APPEAR + 200, S - 90));
      const thrust = easeOut(span(t, S - 90, S + 40));
      const x = XS - 24 + 6 * thrust;
      return { x, y: rim, f: 1, sy: mix(0.8, 1, rise), rot: 0.14 * thrust - 0.05 * draw * (1 - thrust), reach: [[mix(mix(-4, -2, draw), 13, thrust), mix(mix(-19, -24, draw), -26, thrust)], [mix(mix(6, 2, draw), 14, thrust), mix(mix(-19, -23, draw), -24, thrust)]] };
    }
    // He walks to the edge and looks down after you. He sees your hook coming up at him (Adrian, Nov 15), straightens, and tries to get out
    // of its way: a jump back from the edge, arms up. Too late: it bites his sash and the line yanks him forward and off.
    if (t < KA) {
      const u = span(t, ...T.KEDGE);
      const x0e = XS - 18;
      let x = mix(x0e, EDGE_X, trip(u, 0.25, 0.3));
      const g = u > 0 && u < 1 ? walk(x - x0e, fit(EDGE_X - x0e, 12), 2.2) : null;
      const seen = ease(span(t, T.HOOKFIRE + 80, T.HOOKFIRE + 280));
      const dodge = ease(span(t, T.HOOKBITE - 330, T.HOOKBITE - 40));
      const yank = t >= T.HOOKBITE ? easeOut(span(t, T.HOOKBITE, KA + 60)) : 0;
      x -= 12 * dodge * (1 - yank);
      const hop = Math.sin(Math.PI * span(t, T.HOOKBITE - 330, T.HOOKBITE - 40)) * 6;
      const rot = mix(0.12 * ease(span(t, T.KEDGE[1] - 200, T.KEDGE[1] + 300)), 0.02, seen) - 0.24 * dodge * (1 - yank) + 0.32 * yank;
      const guard = [[mix(-6, -2, dodge), mix(-18, -40, dodge)], [mix(4, 9, dodge), mix(-17, -37, dodge)]];
      return { x, y: rim - hop, f: 1, gait: g, rot, sy: 1 - 0.04 * bump(t, T.HOOKFIRE + 80, T.HOOKFIRE + 300), reach: g ? g.arms : yank > 0 ? wheel(t, 80) : guard };
    }
    if (t < T.LANDK) {
      const b = kalBase(t);
      const tuck = b.tuck > 0.3;
      const rest = tuck ? [9, -13] : [8, -22];
      const out = bladeOut(t);
      // The far hand out for balance while the blade works.
      const far = tuck ? [7, -12] : out ? [-6, -24] : [-6, -22];
      if (t < T.DRAW[0] || t >= T.SHEATHE[1]) return { ...b, ground: false, air: true, reach: [far, rest] };
      return { ...b, ground: false, air: true, reach: [far, track(t, CUT_HAND)], ang: track(t, CUT_ANG)[0], hold: out ? 'katana' : null, drawn: out };
    }
    // Down without a sound, low; then up, slowly.
    if (t < T.RISEK) return { x: SK_X, y: SK_Y, f: -1, pose: 'crouch', pose2: null, pu: ease(span(t, T.LANDK + 300, T.RISEK)) };
    // Facing you; he turns to his people for "I said, leave us.", and back.
    if (t < T.STAMP - 350) {
      const tr = t < T.KBACK[0] ? turnOf(t, ...T.KHEAD, -1, 1) : turnOf(t, ...T.KBACK, 1, -1);
      return { x: SK_X, y: SK_Y, ...tr };
    }
    // One stamp on the bell frame.
    if (t < T.STANCE[0]) {
      const lift = bump(t, T.STAMP - 350, T.STAMP);
      return { x: SK_X, y: SK_Y - 3 * lift, f: -1, sy: t >= T.STAMP ? mix(0.93, 1, span(t, T.STAMP, T.STAMP + 300)) : 1 };
    }
    // His guard: low, open hand forward, the blade back by his hip. Held to the end.
    return { x: SK_X, y: SK_Y, f: -1, pose: null, pose2: 'stance', pu: ease(span(t, ...T.STANCE)) };
  }
  const kalHand = (k, which = 1) => (k?.reach ? handOf(k, k.reach[which]) : null);

  // The kunai on the cliff top: thrown, frozen.
  function kunaiAt(t) {
    if (t < T.THROW) return null;
    if (t < T.FREEZE) {
      const u = span(t, T.THROW, T.FREEZE);
      return { x: mix(KUNAI_FROM.x, KUNAI_AT.x, u), y: rim + mix(KUNAI_FROM.y, KUNAI_AT.y, u), a: KUNAI_A };
    }
    if (t < T.PLUCK[1] - 120) return { x: KUNAI_AT.x, y: rim + KUNAI_AT.y, a: KUNAI_A };
    return null;
  }

  // The ambush, each one at t: where, which way, how they stand (a stance easing into the next, never snapping), and a step's walk.
  function ambushAt(a, i, t) {
    // Gone only once the camera's down in the arena and they've dropped in round him there.
    if (t < a.at || t >= T.MEN[0]) return null;
    let x = a.x;
    let y = rim - a.y;
    let pose = a.pose;
    let pose2 = null;
    let pu = 0;
    let rot = 0;
    let ground = true;
    let f = a.f;
    let sx = 1;
    let gait = null;
    if (a.lunge) {
      // At you from THROW until time stops; then they pull up short when it comes back.
      const go = span(t, T.THROW, T.FREEZE);
      const halt = easeOut(span(t, T.RESUME, T.RESUME + 380));
      x += a.f * a.lunge * (go - halt * 0.3);
      rot = 0.18 * a.f * (go * (1 - halt));
    }
    if (a.leap) {
      if (t < T.RESUME) {
        // A flying kick at your back off the higher ground behind you; time stops him in the air.
        const u = easeOut(span(t, T.A_RING, T.FREEZE));
        x = mix(-720, a.x, u);
        y = mix(rim - 130, rim - a.y, u);
        ground = false;
        rot = 0.25;
      } else {
        const u = span(t, T.RESUME, T.RESUME + 420);
        x = mix(a.x, -520, u);
        y = mix(rim - a.y, rim, u * u);
        ground = u >= 1;
        rot = mix(0.25, 0, u);
      }
    }
    if (a.thrower && t < T.THROW - 120) pose = 'arms';
    if (a.fanner && t >= T.FANOUT - 60) pose = 'fanlow';
    // "Down.": they stand down one after another, each easing out of the stance.
    const lower = T.LOWER + i * 180;
    if (t >= lower) {
      pose2 = a.calm;
      pu = ease(span(t, lower, lower + 1000));
    }
    // One step back, all together, at his look.
    const sb = a.perch ? 0 : trip(span(t, ...T.STEPBACK), 0.4, 0.4);
    const dir = Math.sign(x - YOU_X) || 1;
    if (sb > 0 && sb < 1) gait = walk(dir * sb * 18 * f, 18, 2.2);
    x += dir * sb * 18;
    // Down on one knee as he walks past to the lip.
    if (a.kneel && t >= T.KWALK2[0] && t < T.REACT) {
      const k = kalAt(t);
      const u = k ? ease(clamp01((k.x - (x - 10)) / 40)) : 0;
      if (u > 0) {
        pose = a.calm;
        pose2 = 'crouch';
        pu = u;
      }
    }
    // The bolt: they spring up, turn on you and come a step, blades out. His hand: they hold there.
    if (t >= T.REACT) {
      const u0 = T.REACT + i * 70;
      const up = ease(span(t, u0, u0 + 450));
      pose = a.kneel ? 'crouch' : a.calm;
      pose2 = a.ready ?? a.pose;
      pu = up;
      const toward = Math.sign(YLIP - x) || 1;
      if (toward !== a.f) {
        const tr = turnOf(t, u0, u0 + 300, a.f, toward);
        f = tr.f;
        sx = tr.sx;
      }
      // A step in, but never closer than ROOM_AT_LIP to you: too close already, they step back to it instead.
      let to = x + toward * 10;
      if (Math.abs(YLIP - to) < ROOM_AT_LIP) to = YLIP - toward * ROOM_AT_LIP;
      if (a.perch) to = x;
      const st = trip(span(t, u0 + 150, T.HALT + 150), 0.3, 0.5);
      if (st > 0 && st < 1) gait = walk((to - x) * st * f, 10, 2.4);
      x = mix(x, to, st);
    }
    // He's pulled off the edge on your line (Adrian, Nov 15: they mustn't just vanish): they break and run for the lip, one after another,
    // and look down after him. Some drop to a knee at the very edge. The girl on the boulder jumps down first.
    if (t >= T.RUSH) {
      const go = T.RUSH + i * 90;
      const from = x;
      const dur = Math.max(320, Math.abs(a.edge - from) / 0.34);
      const u = span(t, go, go + dur);
      x = mix(from, a.edge, trip(u, 0.2, 0.3));
      if (u > 0 && u < 1) {
        gait = walk(x - from, 18, 4.5);
        rot = 0.14;
      }
      if (u > 0) {
        if (f !== 1) {
          const tr = turnOf(t, go, go + 90, f, 1);
          f = tr.f;
          sx = tr.sx;
        }
        if (a.perch) {
          const hop = span(t, go, go + 320);
          y = mix(rim - a.y, rim, hop * hop) - Math.sin(Math.PI * hop) * 12;
          ground = hop >= 1;
        }
      }
      if (u >= 1) {
        // At the lip: leaning out over it, looking down; the low ones on one knee.
        const look = ease(span(t, go + dur, go + dur + 400));
        rot = 0.2 * look;
        if (a.low) {
          pose = pose2 ?? pose;
          pose2 = 'crouch';
          pu = look;
        }
      }
    }
    // Coming in: dropped onto their spot (the fan girls), out of smoke (the rest).
    let alpha = 1;
    if (!a.leap && t < a.at + 160) {
      const u = span(t, a.at, a.at + 160);
      if (a.hero === FAN_GUARD) y -= (1 - u * u) * 70;
      else alpha = u;
    }
    return { x, y, f, sx, pose, pose2, pu, rot, ground, alpha, gait };
  }

  // ---------- Effects ----------
  function puffs(x, y, n, s = 1.4) {
    for (let i = 0; i < n; i++) add({ k: 'smoke', x: x + rand(-14, 14), y: y - rand(0, 40), vx: rand(-0.05, 0.05), vy: -rand(0, 0.03), life: rand(1300, 2200), max: 2200, s: rand(0.8, 1.4) * s, grow: 0.0006 });
  }
  // His skill's smoke: a burst that blooms out fast and hangs, rolling, with a ring along the ground.
  function burst(x, y, t) {
    for (let i = 0; i < 22; i++) {
      const a = rand(0, TAU);
      const v = rand(0.03, 0.14);
      add({ k: 'smoke', x: x + Math.cos(a) * 4, y: y - 20 + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 0.015, drag: 0.996, life: rand(1600, 2600), max: 2600, s: rand(1, 1.8), grow: 0.0009 });
    }
    ring(x, y - 1, t, { r1: 44, dur: 500, sq: 0.25, w: 1.8, c: '220,214,206' });
    for (let i = 0; i < 5; i++) add({ k: 'leaf', x: x + rand(-10, 10), y: y - rand(4, 30), vx: rand(-0.12, 0.12), vy: -rand(0.02, 0.08), life: rand(1500, 2500), max: 2500, s: 1.6, rot: rand(0, TAU), vr: rand(-0.01, 0.01), c: '#3c4a3a', wob: rand(0, TAU) });
  }
  function dust(x, y, n, s = 1) {
    for (let i = 0; i < n; i++) add({ k: 'dust', x: x + rand(-16, 16), y: y - 3, vx: rand(-0.09, 0.09), vy: -rand(0.004, 0.03), life: 1000, max: 1000, s: rand(0.5, 0.9) * s, grow: 0.0006 });
  }
  function sparks(x, y, n, v = 0.5) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const s = rand(0.12, v);
      add({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.1, g: 0.0009, life: rand(300, 750), max: 750 });
    }
  }
  function pebbles(x, y, n) {
    for (let i = 0; i < n; i++) add({ k: 'pebble', x: x + rand(-8, 8), y, vx: rand(-0.02, 0.08), vy: rand(-0.05, 0.05), g: 0.0012, life: 2200, max: 2200, s: rand(1.2, 2.6), rot: rand(0, TAU), vr: rand(-0.02, 0.02) });
  }
  function splinters(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0);
      const s = rand(0.08, 0.3);
      add({ k: 'chip', x: x + rand(-12, 12), y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.0012, life: 900, max: 900, s: rand(1.4, 3), rot: rand(0, TAU), vr: rand(-0.03, 0.03), c: i % 2 ? '#a3835c' : '#6e5236' });
    }
  }
  // A ring spreading from (x, y): a shock in the air, or flattened (sq) on a floor.
  const ring = (x, y, t, { r0 = 3, r1 = 30, dur = 260, sq = 1, w = 2, c = '255,241,184' } = {}) => rings.push({ x, y, at: t, r0, r1, dur, sq, w, c });
  // Your spent case, thrown up and out of the pistol.
  const casing = (x, y) => add({ k: 'casing', x, y, vx: -rand(0.04, 0.09), vy: -rand(0.12, 0.2), g: 0.0011, life: 1600, max: 1600, s: 2, rot: 0, vr: rand(0.02, 0.05) });
  // Needles and leaves on the wind over the cliff top, blowing toward the gorge.
  function blowLeaves(t, dtStory) {
    if (t > S + 1000 || met) return;
    leafAt -= dtStory;
    while (leafAt <= 0) {
      leafAt += 140;
      const red = Math.random() < 0.35;
      add({ k: 'leaf', x: rand(-950, 40), y: rim - rand(4, 170), vx: rand(0.02, 0.07), vy: rand(-0.004, 0.012), life: rand(3500, 6000), max: 6000, s: red ? 2.2 : 1.6, rot: rand(0, TAU), vr: rand(-0.004, 0.004), c: red ? '#b5652e' : '#3c4a3a', wob: rand(0, TAU) });
    }
  }
  const shotFired = (at, t) => {
    play('shot');
    const m = youMuzzle(at);
    if (m) (ring(m.x, m.y, t, { r1: 16, dur: 160, w: 1.6 }), casing(m.x, m.y));
  };
  // A footstep each time a walking foot comes down (a walk's phase crosses a whole step).
  const stepped = new Map();
  function footfall(key, dist, stride, t, sound = 'step') {
    const n = Math.floor(Math.abs(dist) / stride + 0.5);
    if ((stepped.get(key) ?? 0) < n) {
      stepped.set(key, n);
      once(`${key}${n}`, t, t, () => play(sound));
    }
  }

  function sounds(t) {
    // Music (Adrian, Nov 15: keep it, cut it only while time is stopped): the road's quiet song as you walk in, nothing in the freeze, his
    // theme from the moment time comes back, on through the fall and into the fight. A rematch starts in his theme.
    if (!fired.has('song')) {
      fired.add('song');
      setSong(met || t >= T.RESUME ? 'kalpe' : t >= T.FREEZE ? 'none' : 'ashes');
      if (!met) play('wind');
    }
    once('song2', T.RESUME, t, () => setSong('kalpe'));
    // Footsteps, in time with the feet.
    if (t < T.WALKIN[1]) footfall('in', mix(START_X, YOU_X, trip(span(t, ...T.WALKIN), 0, 0.18)) - START_X, STRIDE_IN, t);
    if (t >= T.KWALK[0] && t < T.KWALK[1]) footfall('kw', mix(0, KAL_X - ROCK[0] + 30, trip(span(t, ...T.KWALK), 0.1, 0.12)), STRIDE_K, t);
    if (t >= T.KWALK2[0] && t < T.KWALK2[1]) footfall('kw2', mix(0, KLIP - KAL_X, trip(span(t, ...T.KWALK2), 0.08, 0.1)), STRIDE_K2, t);
    if (t >= T.YWALK2[0] && t < T.YWALK2[1]) footfall('yw2', mix(0, YLIP - YOU_X, trip(span(t, ...T.YWALK2), 0.12, 0.15)), STRIDE_Y2, t);
    if (t >= T.CHARGE[0] && t < T.CONTACT) footfall('run', mix(0, KLIP - 22 - YLIP + 3, trip(span(t, ...T.CHARGE), 0.35, 0)), STRIDE_RUN, t, 'stomp');
    once('twig', T.TWIG, t, () => play('snap'));
    once('fan', T.A_FAN, t, () => (play('thud'), play('unfold'), play('fanflick')));
    once('blade', T.A_BLADE, t, () => (play('knife'), puffs(-330, rim, 8)));
    once('smoke', T.A_SMOKE, t, () => (play('smokebomb'), puffs(-545, rim, 14, 1.6)));
    once('ring', T.A_RING, t, () => {
      play('swoosh');
      play('stomp');
      for (const a of AMBUSH) if (a.at === T.A_RING && !a.leap) puffs(a.x, rim - a.y, 6);
    });
    once('fanout', T.FANOUT, t, () => play('fanflick'));
    once('throw', T.THROW, t, () => play('whip'));
    once('freeze', T.FREEZE, t, () => {
      setSong('none');
      play('hitbig');
      play('drone');
      Fx.addShake(3);
      ring(KUNAI_AT.x - 8, rim + KUNAI_AT.y, t, { r1: 160, dur: 700, w: 1.4 });
    });
    once('beat', T.FREEZE + 600, t, () => play('heartbeat'));
    once('beat2', T.GLIDE[0] + 2200, t, () => play('heartbeat'));
    once('beat3', T.KWALK[0] + 4000, t, () => play('heartbeat'));
    once('kturn', T.KTURN, t, () => play('cloth'));
    once('kland', T.KSTEP + 450, t, () => (play('step'), dust(ROCK[0] - 30, rim, 2, 0.6)));
    once('duck', T.DUCK - 300, t, () => play('cloth'));
    once('pluck', T.PLUCK[1] - 120, t, () => play('glint'));
    once('resume', T.RESUME, t, () => {
      play('gust');
      play('swoosh');
      play('equip');
      Fx.addShake(5);
      ring(KAL_X, rim - 24, t, { r1: 220, dur: 520, w: 2.4 });
      // The air he's been standing in snaps back round him: smoke and leaves torn outward.
      for (const p of parts) {
        if (p.k !== 'smoke' && p.k !== 'leaf') continue;
        const d = Math.sign(p.x - KAL_X) || 1;
        p.vx += d * rand(0.06, 0.18);
        p.vy -= rand(0, 0.05);
      }
    });
    once('fanback', T.RESUME + 1150, t, () => play('fanflick'));
    once('leapland', T.RESUME + 420, t, () => (play('thud'), dust(-520, rim, 4)));
    once('turn', T.TURN[0], t, () => play('cloth'));
    AMBUSH.forEach((a, i) => once(`lower${i}`, T.LOWER + i * 180, t, () => play(i % 2 ? 'cloth' : a.hero === FAN_GUARD ? 'fanflick' : 'equip')));
    once('turnback', T.TURNBACK[0], t, () => play('cloth'));
    once('nudge', T.NUDGE[0], t, () => play('tick'));
    once('holster', T.HOLSTER, t, () => play('equip'));
    once('spin', T.TUCK[0], t, () => play('swoosh'));
    once('tuck', T.TUCK[1] - 80, t, () => play('cloth'));
    once('stepback', T.STEPBACK[0] + 300, t, () => (play('stomp'), Fx.addShake(2), dust(YOU_X, rim, 6)));
    once('kneel', T.KWALK2[0] + 1400, t, () => play('cloth'));
    // Parker's rifle: out, the bolt, the dot. His people on their feet; his hand.
    once('rifle', T.RIFLE[0], t, () => play('equip'));
    once('boltup', T.RIFLE[0] + 300, t, () => play('boltup'));
    once('boltback', T.RIFLE[0] + 550, t, () => play('boltback'));
    once('boltshut', T.RIFLE[0] + 950, t, () => play('boltshut'));
    once('react', T.REACT, t, () => (play('knife'), play('unfold'), play('stomp')));
    once('halt', T.HALT, t, () => play('cloth'));
    once('laser', T.LASER, t, () => play('laseron'));
    once('turnk', T.TURNK[0], t, () => play('cloth'));
    once('putaway', T.PUTAWAY + 250, t, () => play('equip'));
    once('windup', T.WINDUP[0], t, () => play('cloth'));
    once('shove', T.CONTACT, t, () => {
      play('hit');
      play('thud');
      Fx.addShake(6);
      dust(KLIP - 6, rim, 6);
      ring(KLIP - 10, rim - 24, t, { r1: 46, dur: 260, w: 2.2 });
    });
    once('skid', T.CONTACT + 120, t, () => (play('crumble'), dust(LIP - 8, rim, 5, 0.8)));
    once('teeter', T.TEETER[0], t, () => (play('crumble'), pebbles(LIP - 2, rim + 2, 10)));
    once('topple', T.TOPPLE[0] + 150, t, () => (play('swoosh'), pebbles(LIP, rim + 2, 6)));
    once('seal', T.TOPPLE[0] + 800, t, () => play('tick'));
    once('poof', T.POOF, t, () => {
      play('smokebomb');
      play('vanish');
      const k = kalAt(T.POOF - 1);
      burst(k.x, k.y, t);
    });
    once('appear', T.APPEAR, t, () => (play('blink'), play('smokebomb'), burst(XS - 24, rim, t)));
    once('push', S, t, () => {
      play('hitbig');
      Fx.addShake(7);
      ring(XS - 8, rim - 24, t, { r1: 60, dur: 300, w: 2.6 });
      dust(XS, rim, 6, 1.2);
    });
    once('over', S + 150, t, () => (play('swoosh'), pebbles(LIP - 4, rim + 2, 8)));
    once('slow', T.SLOW[0], t, () => (play('drone'), play('heartbeat')));
    // Rods' hook: drawn back, out on its long line, biting, taut; then his blade through it.
    once('hookfire', T.HOOKFIRE, t, () => play('hookfly'));
    once('hookfly2', T.HOOKFIRE + 500, t, () => play('swoosh'));
    once('seen', T.HOOKFIRE + 80, t, () => play('cloth'));
    once('dodge', T.HOOKBITE - 330, t, () => (play('swoosh'), dust(EDGE_X - 6, rim, 3, 0.7)));
    once('rush', T.RUSH, t, () => (play('stomp'), play('cloth')));
    once('hookbite', T.HOOKBITE, t, () => (play('grapplebite'), Fx.addShake(3)));
    once('taut', KA, t, () => (play('ropetaut'), pebbles(EDGE_X + 10, rim + 2, 6)));
    once('cut', T.CUT, t, () => (play('swoosh'), play('twang')));
    // His long blade out; three rounds, each cut in two; the blade home.
    once('draw', T.DRAW[0] + 110, t, () => play('knife'));
    T.FIRE.forEach((at, i) => {
      once(`fire${i}`, at, t, () => shotFired(at, t));
      once(`swing${i}`, T.BLOCK[i] - 90, t, () => play('swoosh'));
      once(`cut${i}`, T.BLOCK[i], t, () => {
        play('knife');
        play('ping');
        Fx.addShake(i === 2 ? 6 : 4);
        const c = air().cuts[i];
        sparks(c.x, c.y, i === 2 ? 26 : 18, 0.6);
        ring(c.x, c.y, t, { r1: i === 2 ? 46 : 34, dur: 300, w: 2.2 });
      });
    });
    once('sheathe', T.SHEATHE[0] + 120, t, () => play('clank'));
    once('fast', T.SLOW[2], t, () => play('gust'));
    once('landy', T.LANDY, t, () => {
      play('heavyland');
      play('crack');
      Fx.addShake(9);
      dust(SY_X, SY_Y, 14, 1.3);
      splinters(SY_X, SY_Y - 2, 10);
      ring(SY_X, SY_Y - 2, t, { r1: 70, dur: 420, sq: 0.25, w: 2.4, c: '230,220,200' });
    });
    // He makes no sound landing. One breath of dust, one slow ring.
    once('landk', T.LANDK, t, () => (dust(SK_X, SK_Y, 2), ring(SK_X, SK_Y - 1, t, { r1: 46, dur: 900, sq: 0.22, w: 1.2, c: '230,220,200' })));
    GUARD.forEach((m, i) => {
      once(`gs${i}`, T.MEN[i] - SWING_MS, t, () => (play(i ? 'swoosh' : 'hookfly'), i % 2 || play('grapplebite')));
      once(`g${i}`, T.MEN[i], t, () => (play('thud'), dust(m.x - 6, m.y, 6, 0.9), ring(m.x - 6, m.y - 1, t, { r1: 30, dur: 360, sq: 0.25, w: 1.4, c: '230,220,200' })));
      once(`gv${i}`, T.VANISH + i * 170, t, () => (play(i ? 'vanish' : 'smokebomb'), burst(m.x, m.y, t)));
    });
    once('arms', T.ARMS, t, () => (play('knife'), play('unfold')));
    once('glance', T.GLANCE, t, () => play('cloth'));
    once('eager', T.EAGER[0], t, () => play('step'));
    once('khead', T.KHEAD[0], t, () => play('cloth'));
    once('bow', T.BOW, t, () => (play('equip'), play('fanflick')));
    once('kback', T.KBACK[0], t, () => play('cloth'));
    once('eyes', T.EYES, t, () => (setRigWatch(true), play('whisper')));
    // One stamp on the bell frame: the bell under it tolls. Then his guard.
    once('stamp', T.STAMP, t, () => {
      play('stomp');
      play('toll');
      rigToll();
      Fx.addShake(4);
      dust(SK_X, SK_Y, 4);
      ring(SK_X, SK_Y - 1, t, { r1: 90, dur: 900, sq: 0.25, w: 1.6, c: '240,210,150' });
    });
    once('stance', T.STANCE[0] + 200, t, () => (play('knife'), play('cloth')));
    once('card', T.CARD, t, () => {
      setSong(stop.song ?? 'fight');
      card(true);
    });
    once('cardOff', T.DONE - 250, t, () => card(false));
  }

  function tickParts(dt, frozen) {
    for (const p of parts) {
      if (frozen || !dt) continue;
      p.vy += (p.g ?? 0) * dt;
      if (p.drag) {
        const k = p.drag ** dt;
        p.vx *= k;
        p.vy *= k;
      }
      if (p.k === 'leaf') p.vy += Math.sin((p.life + p.wob * 500) / 400) * 0.00003 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.grow) p.s += p.grow * dt;
      if (p.vr) p.rot += p.vr * dt;
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
  }

  // ---------- The camera, shot by shot ----------
  // Each beat its own kind of shot (docs/cutscenes.md), never the same kind twice running; cuts on action; dollies and slow pushes so it
  // never sits dead; hand-held only in action. Mine, unconfirmed: every shot.
  function shotAt(t) {
    const at = (x, y, z, roll = 0) => ({ x, y, z, roll });
    const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), roll: mix(a.roll ?? 0, b.roll ?? 0, u) });
    // A dolly from a to b across [t0, t1], eased.
    const dolly = (a, b, t0, t1) => blend(a, b, ease(span(t, t0, t1)));
    const held = (c, a) => {
      const h = handheld(t, a);
      return { ...c, x: c.x + h.x, y: c.y + h.y };
    };
    // Both in one frame, as close as fits.
    const two = (a, b, pad = 1) => {
      const v = cam.view ?? { w: 1100, h: 619 };
      const z = Math.max(1.15, Math.min(2.3, v.w / (Math.abs(a.x - b.x) + 300 * pad), v.h / (Math.abs(a.y - b.y) + 220 * pad)));
      return at((a.x + b.x) / 2, (a.y + b.y) / 2 - 18, z);
    };
    const R = rim;
    const you = () => youAt(t);
    const kal = () => kalAt(t);
    // 1 Tracking low beside your boots as you walk the path and up the first step.
    if (t < 3000) {
      const y = you();
      const x = y ? y.x : START_X;
      return at(x + 16, R + groundY(x) - 13, 3.3);
    }
    // 2 Low and ahead of you, still: you walk toward us, up the second step, the dawn behind.
    if (t < 5600) return dolly(at(-548, R - 16, 2.3), at(-540, R - 20, 2.4), 3000, 5600);
    // 3 Behind you, craning up as the cliff top opens out: the pine at the far lip, a man on the rock under it.
    if (t < 8200) return dolly(at(-560, R - 34, 2.0), at(-300, R - 84, 1.45), 5600, 8200);
    // 4 His back, the drop and the glow beyond: a slow push.
    if (t < T.TWIG) return dolly(at(ROCK[0] + 30, R - 54, 2.5), at(ROCK[0] + 24, R - 56, 2.9), 8200, T.TWIG);
    // 5 The twig: you, close, still.
    if (t < T.A_FAN) return at(YOU_X + 4, R - 32, 3.4);
    // 6 Inserts, cut on action: the fan opening, a blade out, smoke at your back.
    if (t < T.A_BLADE) return at(BOULDER[0] - 4, R - BOULDER[1] - 40, 3.8);
    if (t < T.A_SMOKE) return at(-330, R - 30, 3.6, -0.015);
    if (t < T.A_RING) return held(at(YOU_X - 30, R - 32, 3.0, 0.02), 2);
    // 7 Wide and shaking: all of them round you at once.
    if (t < T.THROW) return held(at(-400, R - 66, 1.5), 3);
    // 8 The kunai, chased in across the frame.
    if (t < T.FREEZE) {
      const k = kunaiAt(t);
      return at(k ? k.x - 20 : YOU_X, R - 36, 3.1);
    }
    // 9 Time stops: a jolt in, then nothing moves. Kunai and eye.
    if (t < T.GLIDE[0]) return at(YOU_X + 16, R - 37, mix(4.6, 5.3, easeOut(span(t, T.FREEZE, T.FREEZE + 140))));
    // 10 The glide: only the camera moves, out of the close-up and slowly away right through all of them, to him.
    if (t < T.KLOOK) {
      const u = ease(span(t, ...T.GLIDE));
      return { x: mix(YOU_X + 16, ROCK[0] - 30, u), y: mix(R - 37, R - 70, u) - Math.sin(Math.PI * u) * 22, z: mix(5.3, 2.4, easeOut(u)), roll: 0 };
    }
    // 11 Him, in colour, still. He turns, and steps down.
    if (t < T.KWALK[0]) return dolly(at(ROCK[0], R - ROCK[1] - 30, 3.5), at(ROCK[0] - 20, R - 40, 3.0), T.KSTEP - 200, T.KWALK[0]);
    // 12 His walk. Tracking alongside, a little ahead of him.
    const w1 = mix(...T.KWALK, 0.3);
    if (t < w1) return at(kal().x - 64, R - 44, 2.2);
    // 13 Low at his feet, tracking: slow steps on the stone, frozen leaves hanging round them.
    if (t < T.DUCK - 900) return at(kal().x - 4, R - 12, 3.4);
    // 14 Still and side on: he walks into frame and ducks under the frozen fan.
    if (t < T.DUCK + 1000) return at(FAN_AT.x + 6, R - 38, 2.6);
    // 15 From behind him, over his shoulder: you and the kunai ahead of him, coming closer.
    if (t < T.PLUCK[0]) return at(kal().x - 24, R - 40, mix(2.4, 2.9, span(t, T.DUCK + 1000, T.PLUCK[0])));
    // 16 Insert: his fingers close on the kunai.
    if (t < T.RESUME) return dolly(at(KUNAI_AT.x + 4, R - 36, 4.8), at(KUNAI_AT.x + 4, R - 36, 5.4), T.PLUCK[0], T.RESUME);
    // 17 Hard cut back to speed: wide, the men pulling up, the fan curving home, the shake.
    if (t < T.STANDOFF) return held(at(-330, R - 60, 1.6), 2.5);
    // 18 The standoff, close: his kunai at your eye, your pistol at his chest. He turns his back on it.
    if (t < T.L_DOWN) return dolly(at((KAL_X + YOU_X) / 2, R - 28, 3.1), at((KAL_X + YOU_X) / 2, R - 30, 3.5), T.STANDOFF, T.L_DOWN);
    // 19 "Down.": from behind you, past your gun, to his men.
    if (t < T.LOWER) return dolly(at(YOU_X + 150, R - 40, 2.3), at(YOU_X + 166, R - 42, 2.4), T.L_DOWN, T.LOWER);
    // 20 The line of them standing down, one after another: a slow dolly along it, left to right, with each one as they lower.
    if (t < T.L_MINE) return dolly(at(-560, R - 40, 2.1), at(-130, R - 42, 2.1), T.LOWER - 200, T.L_MINE);
    // 21 "He's mine.": a slow push in on him.
    if (t < T.NUDGE[0] - 200) return at(KAL_X - 2, R - 34, mix(2.6, 3.6, ease(span(t, T.L_MINE, T.NUDGE[0]))));
    // 22 Insert: one finger on your muzzle.
    if (t < T.TUCK[0]) return at(YOU_X + 28, R - 22, 4.4);
    // 23 Insert: the kunai spun in his fingers and put away.
    if (t < T.STEPBACK[0] - 200) return at(KAL_X - 6, R - 22, 4.4);
    // 24 Wide from behind you, craning up: all of them step back at once.
    if (t < T.L_ARMY) return dolly(at(YOU_X + 190, R - 46, 1.7), at(YOU_X + 170, R - 60, 1.55), T.STEPBACK[0] - 200, T.L_ARMY);
    // 25 "You brought an army.": you, close and still.
    if (t < T.L_WATCH) return at(YOU_X + 2, R - 32, 3.6);
    // 26 "To watch.": on him, then pulling straight back (no tilt, no pan away): all of them round you, the cliff top under them.
    if (t < T.L_WALK + 1800) return dolly(at(KAL_X, R - 36, 3.2), at(-330, R - 58, 1.55), T.L_WATCH + 400, T.L_WALK - 300);
    // 27 The walk: alongside the two of you, tracking; his people going down on one knee as he passes.
    const w2 = T.KWALK2[0] + 4200;
    if (t < w2) return at((kal().x + you().x) / 2 + 40, R - 40, 2.0);
    // 28 Low at their feet, tracking, the kneeling ones passing in front.
    if (t < w2 + 3000) return at(kal().x - 30, R - 14, 2.7);
    // 29 High and wide: two small figures walking to the edge of the drop, the dawn ahead of them.
    if (t < T.KWALK2[1] + 1200) return dolly(at(-150, R - 110, 1.3), at(-90, R - 116, 1.38), w2 + 3000, T.KWALK2[1] + 1200);
    // 30 The edge: from behind you, him small at the lip, the drop and the rig beyond. Wind. A slow push.
    if (t < T.RIFLE[0]) return dolly(at(10, R - 50, 1.6), at(14, R - 48, 1.75), T.KWALK2[1] + 1200, T.RIFLE[0]);
    // 31 Insert: Parker's rifle in your hands, the bolt worked.
    if (t < T.REACT) return at(YLIP + 30, R - 20, 4.2);
    // 32 Cut on their move: wide behind you, his people up and turned on you; his hand lifts and they hold.
    if (t < T.L_BOLT) return dolly(at(-190, R - 44, 1.7), at(-170, R - 46, 1.8), T.REACT, T.L_BOLT);
    // 33 Along the laser, over your shoulder, to the dot on his back; creeping in.
    if (t < T.L_WHOSE) return at((YLIP + KLIP) / 2 + 6, R - 26, mix(2.5, 2.85, span(t, T.L_BOLT, T.L_WHOSE)));
    // 34 You, close and still.
    if (t < T.L_PARKER) return at(YLIP + 2, R - 32, 3.6);
    // 35 His back, close: he says the name without turning.
    if (t < T.L_LIST) return at(KLIP - 2, R - 34, 3.6);
    // 36 Side on, the two of you, his people blurred behind: "You're on my list."
    if (t < T.L_NIGHT) return dolly(at((YLIP + KLIP) / 2, R - 34, 2.2), at((YLIP + KLIP) / 2 + 4, R - 34, 2.4), T.L_LIST, T.L_NIGHT);
    // 37 A slow push in on you.
    if (t < T.TURNK[0]) return at(YLIP + 4, R - 32, mix(2.9, 3.5, ease(span(t, T.L_NIGHT, T.TURNK[0]))));
    // 38 Cut on his turn: his face, close.
    if (t < T.L_KILL) return at(KLIP + 2, R - 34, 3.6);
    // 39 Push in on you.
    if (t < T.L_PUSHED) return at(YLIP + 4, R - 32, mix(3.0, 3.8, ease(span(t, T.L_KILL, T.L_PUSHED))));
    // 40 Him, still, the closest yet.
    if (t < T.L_CASE) return at(KLIP, R - 34, 3.9);
    // 40b You, still: "And the case?"
    if (t < T.L_GONE) return at(YLIP + 4, R - 32, 3.8);
    // 40c Him again, the same close.
    if (t < T.PUTAWAY) return at(KLIP, R - 34, 3.9);
    // 41 Side on, the two of you, still: the rifle slung, the weight going back.
    if (t < T.CHARGE[0]) return at((YLIP + KLIP) / 2, R - 30, 2.5);
    // 42 Low and hand-held with your run; a punch in on the shove.
    if (t < T.CONTACT + 300) {
      const y = you();
      const punch = t >= T.CONTACT ? 0.4 * (1 - span(t, T.CONTACT, T.CONTACT + 300)) : 0;
      return held(at(y.x + 30, R - 26, 2.4 + punch, -0.015), 2);
    }
    // 43 His heels skidding to the very lip, pebbles going over; then up to his face, arms wheeling over the drop.
    if (t < T.TEETER[0] + 350) return at(LIP - 8, R - 6, 3.6);
    if (t < T.TOPPLE[0]) return held(at(LIP - 6, R - 34, 3.2, 0.02), 1.2);
    // 44 From out over the gorge, still: he goes over backward and drops past the lip, you at the edge above; his hands come together.
    if (t < T.POOF + 200) return at(LIP + 4, R + 40, 2.1);
    // 45 You at the edge alone, looking down into the smoke; a slow push.
    if (t < T.APPEAR) return at(XS + 10, R - 24, mix(2.7, 3.1, span(t, T.POOF + 200, T.APPEAR)));
    // 46 Wider, still: smoke behind you, him in it, and his hands in your back.
    if (t < S + 150) return at(XS - 4, R - 34, 2.4 + (t >= S ? 0.3 * (1 - span(t, S, S + 150)) : 0));
    // 47 Slow: from out over the drop, looking back at the cliff: you flung out at us, him at the edge.
    if (t < T.HOOKFIRE) return { ...two(youBase(t), { x: EDGE_X, y: R }, 0.9), roll: 0.02 };
    // 48 Following the hook up its long line, slow, the gorge falling away under it.
    if (t < T.HOOKBITE - 150) {
      const h = hookAt(t);
      return at(h.x + 10, h.y + 20, 2.2, 0.015);
    }
    // 49 On him at the edge: he jumps back, it bites; the yank.
    if (t < KA + 200) return at(EDGE_X - 4, R - 22, mix(2.8, 3.2, span(t, T.HOOKBITE - 150, KA + 200)));
    // 49b Falling with them, side on, the camera falling too: his blade off his back, through the line; his flip.
    if (t < T.FIRE[0] - 160) return two(youBase(t), kalBase(t), 1.1);
    const [b1, b2, b3] = T.BLOCK;
    const punch = (b, k) => (t >= b ? k * (1 - span(t, b, b + 260)) : 0);
    // 50 Close on him, your first round coming in: the cut, a punch in on it.
    if (t < b1 + 200) {
      const k = mid(kalBase(t));
      return at(k.x - 6, k.y + 10, 3.0 + punch(b1, 0.35));
    }
    // 51 The two of you, hand-held: the second round, cut rising.
    if (t < b2 + 200) {
      const c = two(youBase(t), kalBase(t), 0.9);
      return held({ ...c, z: c.z + punch(b2, 0.3), roll: -0.02 }, 1.4);
    }
    // 52 From just behind your gun, up the line of the last round: the big cut, the halves spinning past.
    if (t < b3 + 420) {
      const m = mid(youBase(t));
      const k = mid(kalBase(t));
      return at(mix(m.x, k.x, 0.62), mix(m.y, k.y, 0.62), 2.7 + punch(b3, 0.45), 0.03);
    }
    // 53 Speed comes back: the camera pulls away with you, the towers rushing up; his blade goes home.
    if (t < T.LANDY - 120) {
      const m = mid(youBase(t));
      const u = ease(span(t, b3 + 420, T.LANDY - 120));
      return at(m.x + 20, m.y + 30 * u, mix(2.4, 1.6, u));
    }
    // 55 Low on the short tower, still: you come down into the frame and land; a slow push as you rise.
    if (t < T.LANDK - 250) return at(SY_X + 6, SY_Y - 30, mix(2.4, 2.8, ease(span(t, T.LANDY, T.LANDK))));
    // 56 Still on the bell frame: he flips in and lands without a sound, and rises.
    if (t < T.MEN[0] - SWING_MS - 100) return at(SK_X, SK_Y - 38, 2.6);
    // 61 Wide on his side: his people drop in round him.
    if (t < T.ARMS - 150) return at(650, 300, 1.25);
    // 62 From behind you, across the gorge: the blades come up together.
    if (t < T.L_LEAVE) return dolly(at(470, 262, 1.55), at(480, 262, 1.65), T.ARMS - 150, T.L_LEAVE);
    // 63 "Leave us.": him, close, still; he doesn't look at them.
    if (t < T.GLANCE) return at(SK_X, SK_Y - 34, 3.4);
    // 64 Wide, a slow push: nobody moves. A look between two of them; one edges toward you.
    if (t < T.KHEAD[0]) return dolly(at(650, 300, 1.25), at(620, 290, 1.45), T.GLANCE, T.KHEAD[0]);
    // 65 Cut on his turn: him, close, pushing in: "I said, leave us."
    if (t < T.BOW - 300) return at(SK_X + 6, SK_Y - 34, mix(3.0, 3.7, ease(span(t, T.KHEAD[0], T.BOW))));
    // 66 Wide, still: the blades come down, and they go, one after another, in smoke.
    if (t < T.EYES) return at(640, 300, 1.2);
    // 67 The far wall, tilting up: eyes opening in the dark.
    if (t < T.STAMP - 700) return at(975, mix(360, 180, ease(span(t, T.EYES, T.STAMP - 700))), 2.1);
    // 68 Low at his feet on the bell frame, the bell hanging under it: the stamp, the toll.
    if (t < T.STANCE[0]) return at(SK_X, SK_Y + 4, mix(3.2, 2.9, span(t, T.STAMP, T.STANCE[0])));
    // 69 Low and front on: he sinks into his guard. A slow push.
    if (t < T.CARD) return dolly(at(SK_X - 10, SK_Y - 26, 2.5), at(SK_X - 6, SK_Y - 28, 3.0), T.STANCE[0], T.CARD);
    // 70 The two of you on your towers; then back to the fight's own view.
    return at((SY_X + SK_X) / 2, 250, 1.15);
  }

  // ---------- Drawing ----------
  // Life in the dawn over the cliff top: a few birds crossing far off, and low mist drifting along the ground.
  function drawSkyLife(g, t) {
    if (t > S + 3000 || met) return;
    g.strokeStyle = 'rgba(20,16,24,.7)';
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const x = -1100 + ((t * 0.018 + i * 230) % 1400);
      const y = rim - 190 - i * 18 + Math.sin(t / 900 + i) * 6;
      const w = 4 + (i % 2);
      const flap = Math.sin(t / 130 + i * 2) * 2.4;
      g.moveTo(x - w, y - flap);
      g.quadraticCurveTo(x - w * 0.4, y - 1.5, x, y);
      g.quadraticCurveTo(x + w * 0.4, y - 1.5, x + w, y - flap);
    }
    g.stroke();
    for (let i = 0; i < 7; i++) {
      const x = -1000 + ((t * 0.006 + i * 170) % 1100);
      g.globalAlpha = 0.12;
      g.save();
      g.translate(x, rim + groundY(x) - 4);
      g.scale(4.2, 1.1);
      stamp(g, MIST());
      g.restore();
    }
    g.globalAlpha = 1;
  }

  function drawRim(g, t, now) {
    AMBUSH.forEach((a, i) => {
      const s = ambushAt(a, i, t);
      if (!s) return;
      const o = look(a.hero, { t: now + i * 300, v: i });
      person(g, o, s.x, s.y, { f: s.f, sx: s.sx, pose: s.pose, pose2: s.pose2, pu: s.pu, rot: s.rot, ground: s.ground, alpha: s.alpha, gait: s.gait, shadow: true });
    });
    drawFan(g, t);
  }

  // The first girl's war fan: thrown at you, stopped in the air, and when time comes back it curves round, home to her hand.
  function drawFan(g, t) {
    if (t < T.FANOUT || t > T.RESUME + 1200) return;
    const hand = { x: BOULDER[0] - 14, y: rim - BOULDER[1] - 30 };
    let x;
    let y;
    let a;
    if (t < T.FREEZE) {
      const u = span(t, T.FANOUT, T.FREEZE);
      x = mix(hand.x, FAN_AT.x, u);
      y = mix(hand.y, rim + FAN_AT.y, u) - Math.sin(Math.PI * u) * 14;
      a = -u * 9;
    } else if (t < T.RESUME) {
      x = FAN_AT.x;
      y = rim + FAN_AT.y;
      a = -9;
    } else {
      // A wide curve up and round, back to her.
      const u = ease(span(t, T.RESUME, T.RESUME + 1200));
      x = mix(FAN_AT.x, hand.x, u) - Math.sin(Math.PI * u) * 40;
      y = mix(rim + FAN_AT.y, hand.y, u) - Math.sin(Math.PI * u) * 90;
      a = -9 - u * 26;
    }
    g.save();
    g.translate(x, y);
    g.rotate(a);
    stamp(g, fanSprite());
    g.restore();
  }

  function drawKalpeAt(g, t, now, alpha = 1) {
    const k = kalAt(t);
    if (!k || k === 'room') return;
    const o = { ...KAL, t: now };
    const shadow = t < S + 2000 && k.ground !== false;
    if (k.pose || k.pose2) person(g, o, k.x, k.y, { f: k.f, sx: k.sx ?? 1, pose: k.pose, pose2: k.pose2, pu: k.pu ?? 0, sy: k.sy ?? 1, ground: k.ground ?? true, alpha, shadow });
    else person(g, o, k.x, k.y, { f: k.f, reach: k.reach, rot: k.rot ?? 0, ground: k.ground ?? true, air: !!k.air, gait: k.gait, swing: k.swing ?? 0, sy: k.sy ?? 1, sx: k.sx ?? 1, vx: k.gait ? 3 : 0, alpha, shadow, vector: true, drawn: !!k.drawn });
    if (alpha < 1) return;
    // What his hands hold.
    const dir = (a) => (k.f > 0 ? a : Math.PI - a);
    if (k.hold === 'kunai') {
      const r = arm(k.reach[1]);
      const c = worldOf(k, [r[0] + 7, r[1]]);
      kunai(g, c.x, c.y, dir(0.06) + (k.rot ?? 0));
    } else if (k.hold === 'kunaiFar') {
      const h = kalHand(k, 0);
      kunai(g, h.x, h.y - 1, dir(-0.3));
    } else if (k.hold === 'spin') {
      const h = kalHand(k);
      kunai(g, h.x, h.y, k.spin);
    } else if (k.hold === 'katana') katana(g, k);
  }
  // His long blade along k.ang from his near hand: wrapped black hilt behind the hand, a gold guard, a curved steel blade.
  function bladeAt(k, len = BLADE) {
    const h = arm(k.reach[1]);
    const c = Math.cos(k.ang);
    const sn = Math.sin(k.ang);
    return { butt: worldOf(k, [h[0] - c * 10, h[1] - sn * 10]), hand: worldOf(k, h), bow: worldOf(k, [h[0] + c * len * 0.55 - sn * 1.6 * k.f, h[1] + sn * len * 0.55 + c * 1.6]), tip: worldOf(k, [h[0] + c * len, h[1] + sn * len]) };
  }
  function katana(g, k) {
    const { butt, hand, bow, tip } = bladeAt(k);
    g.lineCap = 'round';
    for (const [c, w] of [[INK, 4.6], ['#1d1a1e', 2.8]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(butt.x, butt.y);
      g.lineTo(hand.x, hand.y);
      g.stroke();
    }
    for (const [c, w] of [[INK, 3.8], ['#d6dae0', 2], ['rgba(255,255,255,.75)', 0.7]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(hand.x, hand.y);
      g.quadraticCurveTo(bow.x, bow.y, tip.x, tip.y);
      g.stroke();
    }
    g.lineCap = 'butt';
    outlined(g, GOLD, () => g.arc(hand.x, hand.y, 2.4, 0, TAU), 0.9);
  }
  // The cut's arc: the tip's last few positions, a cream smear thinning behind it.
  function bladeTrail(g, t) {
    const b = [T.CUT, ...T.BLOCK].find((x) => t >= x - 110 && t < x + 220);
    if (b === undefined) return;
    let prev = null;
    for (let j = 0; j <= 9; j++) {
      const k = kalAt(t - j * 9);
      if (!k?.reach || k.hold !== 'katana') break;
      const p = bladeAt(k).tip;
      if (prev) {
        const u = j / 9;
        g.strokeStyle = `rgba(255,241,200,${0.75 * (1 - u)})`;
        g.lineWidth = 3.4 * (1 - u) + 0.6;
        g.beginPath();
        g.moveTo(prev.x, prev.y);
        g.lineTo(p.x, p.y);
        g.stroke();
      }
      prev = p;
    }
  }
  function drawKalpe(g, t, now) {
    // In the slow part, ghosts of him trail behind.
    if (t >= T.SLOW[0] && t < T.SLOW[3] && t >= KA) for (let i = 4; i >= 1; i--) drawKalpeAt(g, t - i * 34, now, 0.16 * (1 - i / 5));
    drawKalpeAt(g, t, now);
    bladeTrail(g, t);
  }

  function drawYouAt(g, t, now, alpha = 1) {
    const y = youAt(t);
    if (!y || y === 'room' || !youO) return;
    const o = { ...youO, t: now };
    const shadow = t < S + 200;
    if (y.gun !== undefined) {
      // The pistol in your hand, close in at his chest; his finger turns it down.
      const grip = gripOf(y.gun);
      // Where the body holds a gun (sniper.js GRIP_IN_GUN, 7.4 along it), from its back end at grip - 8 (youMuzzle's line).
      const near = [grip[0] - 8 + Math.cos(y.gun) * 7.4, grip[1] + Math.sin(y.gun) * 7.4 + 0.4];
      person(g, { ...o, aim: y.gun }, y.x, y.y, { f: y.f, reach: [[near[0] - 1, near[1] + 1.8], near], noGun: false, gun: PISTOL, alpha, shadow });
    } else if (y.rifle) person(g, o, y.x, y.y, { f: y.f, noGun: false, gun: SNIPER_GUN, vector: true, alpha, shadow });
    else if (y.pose !== undefined) person(g, o, y.x, y.y, { f: y.f, pose: y.pose, pose2: y.pose2, pu: y.pu, sy: y.sy ?? 1, vector: true, alpha });
    else {
      const gait = y.legs ?? y.gait ?? null;
      const reach = y.reach ?? (y.gait ? y.gait.arms : null);
      person(g, o, y.x, y.y, { f: y.f, reach, rot: y.rot ?? 0, vx: y.vx ?? 0, ground: y.ground ?? true, air: !!y.air, gait, sy: y.sy ?? 1, sx: y.sx ?? 1, noGun: !y.shoot, gun: PISTOL, flash: alpha < 1 ? 0 : y.flash ?? 0, alpha, shadow, vector: !!y.legs });
    }
  }
  function drawYou(g, t, now) {
    // Ghosts of you through the backflip, and as you're thrown.
    if (t >= S && t < S + 500) for (let i = 3; i >= 1; i--) drawYouAt(g, t - i * 30, now, 0.16 * (1 - i / 4));
    drawYouAt(g, t, now);
  }

  // Parker's rifle's laser, from its muzzle to his back, and its dot.
  function drawLaser(g, t) {
    if (t < T.LASER || t >= T.PUTAWAY) return;
    const m = youMuzzle(t);
    if (!m) return;
    const x = KLIP - 7;
    const on = span(t, T.LASER, T.LASER + 60);
    g.strokeStyle = `rgba(255,70,70,${0.55 * on})`;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(m.x, m.y);
    g.lineTo(x, m.y);
    g.stroke();
    g.globalAlpha = on * (0.8 + Math.sin(t / 90) * 0.15);
    g.save();
    g.translate(x, m.y);
    g.scale(0.3, 0.3);
    stamp(g, DOT());
    g.restore();
    g.globalAlpha = 1;
  }

  // The hook's head on its way: from your hand when you throw it, a long slow arc up to his sash, easing as the line pays out.
  // It homes on his sash where he is now, so it follows him in as he jumps back and catches him anyway.
  function hookAt(t) {
    const { from } = hookPath();
    const to = worldOf(kalAt(Math.min(t, T.HOOKBITE)), SASH);
    const u = 1 - (1 - span(t, T.HOOKFIRE, T.HOOKBITE)) ** 1.6;
    return { x: mix(from.x, to.x, u), y: mix(from.y, to.y, u) - Math.sin(Math.PI * u) * 46, u };
  }
  // Rods' hook: out from your hand on its long line, biting his sash, taut as it pulls him off; cut by his blade, gone.
  function drawHookLine(g, t) {
    if (t < T.HOOKFIRE || t >= T.CUT) return;
    const y = youAt(Math.min(t, T.CUT - 1));
    if (!y || y === 'room') return;
    const hand = y.reach ? handOf(y, y.reach[1]) : mid(y);
    const cord = (a, b, sag = 0, alpha = 1) => {
      g.globalAlpha = alpha;
      for (const [c, w] of [[INK, 3], ['#dfe6ee', 1.3]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
        g.stroke();
      }
      g.globalAlpha = 1;
    };
    if (t < T.HOOKBITE) {
      const h = hookAt(t);
      // The line trails slack behind the head, a wave running along it.
      cord(hand, h, 30 * (1 - h.u) + Math.sin(t / 60) * 6 * (1 - h.u));
      const d = 0.02;
      const n = hookAt(Math.min(T.HOOKBITE, t + 30));
      hookHead(g, h.x, h.y, Math.atan2(n.y - h.y + d, n.x - h.x + d) + t * 0.004 * (1 - h.u));
      return;
    }
    // Bitten (Adrian, Nov 15: the hook head itself is hidden from here): the line taut to his sash until he cuts it, then gone.
    cord(hand, worldOf(kalAt(t), SASH), t < KA ? 10 * (1 - span(t, T.HOOKBITE, KA)) : 0);
  }
  // A round in flight: a short cream streak.
  function round(g, from, to, u) {
    const x = mix(from.x, to.x, u);
    const y = mix(from.y, to.y, u);
    const d = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    g.strokeStyle = CREAM;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - ((to.x - from.x) / d) * 16, y - ((to.y - from.y) / d) * 16);
    g.lineTo(x, y);
    g.stroke();
  }
  // The kunai on the cliff top, and in the air your three rounds: each flies to his blade and is cut in two, the halves spinning off
  // either side of the cut, on past him.
  function drawThrown(g, t) {
    const k = kunaiAt(t);
    if (k) kunai(g, k.x, k.y, k.a);
    T.FIRE.forEach((f, i) => {
      const b = T.BLOCK[i];
      if (t < f || t >= b + 340) return;
      const c = air().cuts[i];
      const from = youMuzzle(f) ?? c;
      if (t < b) return round(g, from, c, span(t, f, b));
      const a = Math.atan2(c.y - from.y, c.x - from.x);
      const u = span(t, b, b + 340);
      g.globalAlpha = 1 - u;
      for (const side of [-1, 1]) {
        const d = a + side * 0.38;
        const x = c.x + Math.cos(d) * 150 * u;
        const y = c.y + Math.sin(d) * 150 * u;
        const r = t * 0.05 * side;
        g.save();
        g.translate(x, y);
        g.rotate(r);
        outlined(g, '#d9a032', () => g.ellipse(0, 0, 2.6, 1.3, 0, 0, TAU), 0.8);
        g.restore();
      }
      g.globalAlpha = 1;
      // The flash of the cut itself.
      if (t < b + 70) {
        g.strokeStyle = `rgba(255,250,236,${1 - span(t, b, b + 70)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(c.x - Math.sin(a) * 14, c.y + Math.cos(a) * 14);
        g.lineTo(c.x + Math.sin(a) * 14, c.y - Math.cos(a) * 14);
        g.stroke();
      }
    });
  }

  // Each of his people swinging in on a grapple line (Adrian, Nov 15): the hook bites high on the rig over their spot and they come in off
  // the side on it like a pendulum let go, fastest at the bottom; they let go there and skid to a crouch; the line whips back up.
  function swingOf(m, i, t) {
    const top = Math.min(m.y - 170, 60);
    const r = m.y - top;
    const u = span(t, T.MEN[i] - SWING_MS, T.MEN[i]);
    const th = 1.35 * Math.cos((u * Math.PI) / 2);
    // Its middle on the line, so the body hangs along it.
    const mid = { x: m.x + Math.sin(th) * (r - BODY), y: top + Math.cos(th) * (r - BODY) };
    return { anchor: { x: m.x, y: top }, hand: { x: m.x + Math.sin(th) * (r - 44), y: top + Math.cos(th) * (r - 44) }, x: mid.x, y: mid.y + BODY, th, u };
  }
  function grappleLine(g, a, b, alpha) {
    g.globalAlpha = alpha;
    for (const [c, w] of [[INK, 2.4], ['#cfd6de', 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
    hookHead(g, a.x, a.y, -Math.PI / 2);
    g.globalAlpha = 1;
  }
  // His people swinging in round him, the blades coming up; a look between them, one edging forward; the blades coming down; gone.
  function drawGuard(g, t, now) {
    if (t < T.MEN[0] - SWING_MS || t >= T.VANISH + GUARD.length * 170 + 100) return;
    GUARD.forEach((m, i) => {
      const land = T.MEN[i];
      if (t < land - SWING_MS) return;
      const gone = T.VANISH + i * 170;
      if (t >= gone + 90) return;
      const o = look(m.hero, { t: now + i * 300, v: 4 + i });
      if (t < land) {
        const w = swingOf(m, i, t);
        grappleLine(g, w.anchor, w.hand, 1);
        person(g, o, w.x, w.y, { f: -1, ground: false, air: true, rot: -w.th, reach: [[1, -44], [4, -44]], gait: { swing: 4, lift: [3, 3], bob: 0 }, alpha: Math.min(1, w.u * 8) });
        return;
      }
      // Let go: the line whips back up to its hook and is gone.
      const back = span(t, land, land + 300);
      if (back < 1) {
        const w = swingOf(m, i, land);
        grappleLine(g, w.anchor, { x: mix(w.hand.x, w.anchor.x, easeOut(back)), y: mix(w.hand.y, w.anchor.y, easeOut(back)) }, 1 - back);
      }
      let f = -1;
      let sx = 1;
      if (m.glance && t >= T.GLANCE) {
        const tr = t < T.GLANCE + 900 ? turnOf(t, T.GLANCE, T.GLANCE + 260, -1, 1) : turnOf(t, T.GLANCE + 900, T.GLANCE + 1160, 1, -1);
        f = tr.f;
        sx = tr.sx;
      }
      // The skid out of the swing, low.
      const skid = easeOut(span(t, land, land + 260));
      let x = m.x - 8 * skid;
      let gait = null;
      if (m.eager) {
        const u = trip(span(t, ...T.EAGER), 0.4, 0.4);
        if (u > 0 && u < 1) gait = walk(u * 12, 12, 2.4);
        x -= u * 12;
      }
      const upAt = T.ARMS + i * 40;
      const downAt = T.BOW + i * 90;
      let pose = m.land;
      let pose2 = m.up;
      let pu = ease(span(t, upAt, upAt + 350));
      if (t >= downAt) {
        pose = m.up;
        pose2 = m.down;
        pu = ease(span(t, downAt, downAt + 500));
      }
      person(g, o, x, m.y, { f, sx, pose, pose2, pu, gait, sy: mix(0.86, 1, skid), alpha: 1 - span(t, gone, gone + 90) });
    });
  }

  function drawParts(g) {
    for (const p of parts) {
      const a = Math.min(1, p.life / (p.max * 0.4));
      if (p.k === 'smoke' || p.k === 'dust') {
        g.globalAlpha = a * (p.k === 'smoke' ? 0.75 : 0.5);
        g.save();
        g.translate(p.x, p.y);
        g.scale(p.s, p.s);
        stamp(g, p.k === 'smoke' ? SMOKE() : DUST());
        g.restore();
      } else if (p.k === 'spark') {
        g.globalAlpha = a;
        g.strokeStyle = CREAM;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 14, p.y - p.vy * 14);
        g.stroke();
      } else if (p.k === 'kun') {
        g.globalAlpha = a;
        kunai(g, p.x, p.y, p.rot);
      } else {
        g.globalAlpha = Math.min(1, a * 1.4);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = p.k === 'casing' ? GOLD : p.k === 'pebble' ? '#2a3038' : p.c;
        if (p.k === 'leaf') g.fillRect(-p.s * 1.4, -p.s * 0.35, p.s * 2.8, p.s * 0.7);
        else g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * (p.k === 'casing' ? 1.8 : 1));
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  function drawRings(g, t) {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      const u = (t - r.at) / r.dur;
      if (u >= 1) {
        rings.splice(i, 1);
        continue;
      }
      if (u < 0) continue;
      const rad = mix(r.r0, r.r1, easeOut(u));
      g.strokeStyle = `rgba(${r.c},${(1 - u) * 0.85})`;
      g.lineWidth = r.w * (1 - u * 0.5);
      g.beginPath();
      g.ellipse(r.x, r.y, rad, rad * r.sq, 0, 0, TAU);
      g.stroke();
    }
  }
  // Wind past the two of you as you fall: thin streaks going up, shorter in the slow part.
  function speedLines(g, t) {
    if (t < S + 300 || t >= T.LANDY - 60) return;
    const len = 14 + 70 * rateOf(t);
    g.strokeStyle = 'rgba(220,226,236,.22)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 22; i++) {
      const x = cam.x + (((i * 137) % 760) - 380) / cam.z;
      const y = cam.y + (260 - ((i * 91 + t * 0.9) % 520)) / cam.z;
      g.moveTo(x, y);
      g.lineTo(x, y + len / cam.z);
    }
    g.stroke();
  }

  // Time stopped: the world goes grey and a little darker; he stays in colour, the only thing moving. A blend, not a filter.
  function greyOut(g, t) {
    const a = easeOut(span(t, T.FREEZE, T.FREEZE + 160)) * (1 - span(t, T.RESUME, T.RESUME + 120));
    if (a <= 0) return;
    g.save();
    g.globalCompositeOperation = 'saturation';
    g.globalAlpha = 0.85 * a;
    g.fillStyle = '#808080';
    g.fillRect(cam.x - 4000, cam.y - 3000, 8000, 6000);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.22 * a;
    g.fillStyle = '#0a1024';
    g.fillRect(cam.x - 4000, cam.y - 3000, 8000, 6000);
    g.restore();
  }

  // The film's grade over the screen: warm light from the sun's side, darker corners. Baked once per screen size.
  function grade(v) {
    const key = `${v.w}|${v.h}`;
    if (key === gradeKey && gradeImg) return gradeImg;
    gradeKey = key;
    const c = document.createElement('canvas');
    const w = 320;
    const h = Math.max(1, Math.round((w * v.h) / v.w));
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    const warm = g.createLinearGradient(w, 0, 0, 0);
    warm.addColorStop(0, 'rgba(255,150,80,.14)');
    warm.addColorStop(0.55, 'rgba(255,150,80,0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, w, h);
    const vig = g.createRadialGradient(w / 2, h / 2, h * 0.38, w / 2, h / 2, w * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.42)');
    g.fillStyle = vig;
    g.fillRect(0, 0, w, h);
    return (gradeImg = c);
  }

  return {
    tick(now) {
      start ??= now;
      const t0 = lastNow === null ? null : tauOf(lastNow);
      lastNow = now;
      if (rim === null) return;
      const t = tauOf(now);
      const dt = t0 === null ? 0 : Math.max(0, Math.min(50, t - t0));
      sounds(t);
      const frozen = t >= T.FREEZE && t < T.RESUME;
      if (!frozen && !skipped) blowLeaves(t, dt);
      tickParts(dt, frozen);
    },
    done: (now) => start !== null && tauOf(now) >= T.DONE,
    skip(now) {
      skipped = true;
      start = now - (realAt(T.DONE) - off);
      parts.length = 0;
      rings.length = 0;
      setSong(stop.song ?? 'fight');
      setRigWatch(true);
      card(false, true);
    },
    back(g, now) {
      if (start === null || rim === null || tauOf(now) >= T.BACK[1]) return;
      // The warm arena, fading back to the fight's own sky while the camera's low on the towers after the landings.
      const warm = 1 - ease(span(tauOf(now), T.LANDK, T.LANDK + 1200));
      if (warm > 0 && warmArena) {
        const v = cam.view;
        g.globalAlpha = warm;
        g.drawImage(warmArena, v.l - SHAKE_ROOM, v.t - SHAKE_ROOM, v.w + SHAKE_ROOM * 2, v.h + SHAKE_ROOM * 2);
        g.globalAlpha = 1;
      }
      g.drawImage(rimImg.c, rimImg.l, rimImg.top, rimImg.w, rimImg.h);
      // Left of the arena's picture, under the cliff top: more of the wall, dark, the mist rising up its foot.
      const x1 = cam.view.l - SHAKE_ROOM + 1;
      g.fillStyle = '#070b10';
      g.fillRect(XL - 40, cam.view.t - 13, x1 - XL + 40, H + 60 - cam.view.t);
      mistFill ??= (() => {
        const f = g.createLinearGradient(0, 360, 0, H);
        f.addColorStop(0, 'rgba(206,190,184,0)');
        f.addColorStop(1, 'rgba(206,190,184,.5)');
        return f;
      })();
      g.fillStyle = mistFill;
      g.fillRect(XL - 40, 360, x1 - XL + 40, H - 340);
    },
    hero(g, o, id, now) {
      if (id === you) youO = { ...o };
      if (start === null) return id === you || id === boss;
      const t = tauOf(now);
      if (id === you) return youAt(t) !== 'room';
      if (id === boss) return t < T.DONE;
      return false;
    },
    front(g, now) {
      if (start === null || rim === null) return;
      const t = tauOf(now);
      if (t >= T.DONE) return;
      const frozen = t >= T.FREEZE && t < T.RESUME + 120;
      const held = t >= T.FREEZE && t < T.RESUME ? (frozeAt ??= now) : now;
      if (!frozen) drawSkyLife(g, t);
      if (t < T.MEN[0]) drawRim(g, t, held);
      drawYou(g, t, held);
      // Stopped time: everything but him goes grey.
      if (frozen) {
        drawThrown(g, t);
        drawParts(g);
        greyOut(g, t);
        drawKalpe(g, t, now);
        drawRings(g, t);
        return;
      }
      speedLines(g, t);
      drawKalpe(g, t, now);
      drawLaser(g, t);
      drawHookLine(g, t);
      drawThrown(g, t);
      drawGuard(g, t, now);
      drawParts(g);
      drawRings(g, t);
    },
    camera(now, view) {
      // The cliff top sits just above the arena's picture, whatever the screen's height.
      rim ??= Math.min(view.t, -80) - 190;
      const key = `${view.l}|${view.t}|${view.w}|${view.h}`;
      if (key !== rimKey) {
        rimKey = key;
        // Sharp enough for the close-ups up there; phones get less, it's a big picture.
        const q = 'ontouchstart' in globalThis ? 1 : Math.min(2, Math.max(1.5, globalThis.devicePixelRatio || 1));
        rimImg = bakeRim(view, q, rim);
        // The arena under the same sky, drawn over the fight's own picture until you've both landed.
        setRigSky((g) => dawnFill(g, rim));
        try {
          warmArena = bakeArena(view, 'ontouchstart' in globalThis ? 1 : q * 0.75, RIG);
        } finally {
          setRigSky(null);
        }
      }
      const room = { west: Math.max(0, view.l - XL - 20), high: Math.max(0, view.t - (rim - 400)) };
      cam.view = view;
      if (start === null) {
        cam = { ...shotAt(0), view };
        return { ...shotAt(0), ...room };
      }
      const t = tauOf(now);
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, roll: 0 };
      if (t >= T.BACK[1]) return (cam = { ...home, view }), null;
      let c = shotAt(t);
      if (t >= T.BACK[0]) {
        const u = ease(span(t, ...T.BACK));
        c = { x: mix(c.x, home.x, u), y: mix(c.y, home.y, u), z: mix(c.z, 1, u), roll: 0 };
      }
      cam = { ...c, view };
      return { ...c, ...room };
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, T.BARS));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    // The grade; the talk, as subtitles in the bottom bar; pale flashes as time comes back and on each hit; black at the start.
    over(g, now, v) {
      if (start === null) return;
      const t = tauOf(now);
      const gr = 1 - span(t, ...T.BACK);
      if (gr > 0) {
        g.globalAlpha = gr;
        g.drawImage(grade(v), v.l, v.t, v.w, v.h);
        g.globalAlpha = 1;
      }
      for (const l of LINES) {
        const age = t - l.at;
        if (age < 0 || age >= l.show || t >= T.DONE) continue;
        drawSubtitle(g, v, l.who === 'you' ? name : 'Kalpe', l.text, age, l.show);
      }
      let flash = t >= T.RESUME ? 0.4 * (1 - span(t, T.RESUME, T.RESUME + 220)) : 0;
      for (const h of STOPS) if (t >= h) flash = Math.max(flash, 0.28 * (1 - span(t, h, h + 90)));
      if (flash > 0) {
        g.globalAlpha = flash;
        g.fillStyle = '#fff6dc';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      // Up from black slowly, you already walking (Adrian, Nov 15).
      const black = met ? 0 : 1 - ease(span(t, 0, 1800));
      if (black > 0) {
        g.globalAlpha = black;
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}
