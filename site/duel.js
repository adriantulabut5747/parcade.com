// Area 19's entrance, "The Duel" (Adrian, Nov 14: a duel; you're ambushed on the cliff top over his rig, he calls his people off because
// he wants you himself, you talk up there, then you both go down into the arena; his people drop in after to guard him and he sends them
// away). Dec 17, rebuilt (Adrian: "all the movements and anatomy doesn't feel like they're the ones we use in game", "same film, revamped,
// trim a little bit", new lines): everyone is the fight's own stamped body now, walking, jumping, landing and being hit by its rules, with
// film poses of the same body (`addDuelStates`) where the fight has none; his smoke is his kit's seal, your hook is Harry's cast, his people
// swing in on the grapple; one spring camera instead of cuts; the lens; the cliff top in 2.5D (duelcliff.js). 136 s is now about 95.
// The beats:
//  1 The Walk In: out of the trees along the path, up two steps. Across the terrace a man stands on a rock under a pine, his back to you.
//  2 The Ambush: a twig. They come down out of the dark all round you. A kunai at your face.
//  3 The Freeze: it stops an inch from your eye. Everything greys and holds; only the camera moves, through them, to him. He turns, hops
//    down and walks in through his own frozen ambush, under the hanging fan, and takes the kunai.
//  4 The Standoff: time comes back. His kunai at your eye, your pistol on him. "Lower your blades." He throws the knife back to the man who
//    threw it and turns his back on your gun. "He's mine." They step back.
//  5 The Walk: "Walk with me." They kneel as he passes. What he promised you in the cell.
//  6 The Edge: Parker's rifle, the bolt, his people up, his hand: hold. Parker. The case.
//  7 The Push: you run and drive both hands into his chest. Off the lip, his hands come together: gone in black smoke, out of it behind
//    you, and his palms throw you out over the gorge.
//  8 The Hook: time slows. Harry's hook goes back up, bites, and takes him off the edge after you; his long blade cuts the line.
//  9 The Fall: you shoot three times, he cuts each round in two. You land hard; he lands without a sound.
// 10 The Guard: they swing in round him. "Leave us." They don't. "I said, leave us." Gone; eyes in the walls.
// 11 The Bell: he stamps once on the bell frame. His guard. The card.
// A rematch starts as you come down. Story time runs slow in the air (`WARP`): every moment in `T` is story time. The room underneath is the
// real fight standing at its spots; this draws you and him elsewhere until you land. Dev: `?campaign=1&kalpe=1&duel=ms&hold`, `&met=1`.
// Adrian's: the duel, the ambush, his ego, no one may interrupt, the talk above the cliff, going down into the arena, his people dropping
// in after you and leaving when told (the second time), no Mae, the frozen ambush, walking in from the left, the rifle and Parker, the shove,
// the smoke teleport and push, the far throw and the slow hook, the hook taking him with you, three shots cut in two by his katana, his hand
// up at the bolt, the slow motion, no stretched arms, one dawn for the whole film, his guard before the card, the lines (Dec 17, his yes to
// my draft) and the trims. Mine, unseen: the cell lines said on the walk, the kunai thrown back, every timing, position, shot and sound.
import { CREAM, INK, KALPE_RED, fanSprite, outlined, sprite, stamp, stampHero } from './heroes.js';
import { ANGLER, FAN_GUARD, H, MAPS, MASKED, NINJA, PISTOL, SNIPER, SNIPER_GUN } from './sim.js';
import { SHAKE_ROOM, bakeArena } from './art.js';
import { rigToll, setRigSky, setRigWatch } from './rig.js';
import { lineY } from './rigart.js';
import { LIP, XL, bakeCliff, dawnFill, drawBanners, drawEyes, drawLamplight, drawNear, groundY, lampSpots, spotOn } from './duelcliff.js';
import { drawSubtitle, handheld } from './rescue.js';
import { drawLens } from './filmfx.js';
import { PHONE, readMs } from './film.js';
import { LAND_MS, PI, STATES, STRIDE, TURN_MS, airPose, clubJoints, lerp, smooth, stand, swingHand, walkPose } from './sniper.js';
import { BUFF } from './kalpe.js';
import { castState } from './casts.js';
import * as Fx from './fx.js';
import { play, setSong } from './audio.js';

const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bump = (t, a, b) => Math.sin(Math.PI * span(t, a, b));
const rand = (a, b) => a + Math.random() * (b - a);
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TAU = Math.PI * 2;
// The fight's gravity, px per ms squared (1440 px/s²).
const G = 0.00144;
// A trip from 0 to 1 that eases in over the first `ein` and out over the last `eout` of u, steady between (a walk's distance).
function trip(u, ein, eout) {
  const v = 1 / (1 - ein / 2 - eout / 2);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < ein) return (v * u * u) / (2 * ein);
  if (u < 1 - eout) return v * (u - ein / 2);
  return 1 - (v * (1 - u) ** 2) / (2 * eout);
}
// A number eased through keyframes [[t, value], ...].
function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease(span(t, keys[i - 1][0], keys[i][0])));
  return keys.at(-1)[1];
}
// A jump from a to b on the fight's gravity, up at v0 (px per ms): how long it takes and where he is ms into it.
function hop(a, b, v0) {
  const dur = (v0 + Math.sqrt(v0 * v0 + 2 * G * Math.max(0, b.y - a.y))) / G;
  return { dur, at: (ms) => ({ x: mix(a.x, b.x, clamp01(ms / dur)), y: ms >= dur ? b.y : a.y - v0 * ms + 0.5 * G * ms * ms, ground: ms >= dur }) };
}
// A figure's y is their feet; their middle is this far up. The shoulder, in their own units (facing right).
const BODY = 18;
// His men wear his side's colour (client.js COLORS[1]), not his red.
const MEN = '#4da3ff';

// ---------- Film poses of the fight's body (sniper.js `STATES`), stamped like any other ----------
// Two poses, u of the way from one to the other.
function blend(A, B, u) {
  const n = (a, b) => lerp(a ?? 0, b ?? 0, u);
  return {
    ...(u < 0.5 ? A : B), hx: n(A.hx, B.hx), hy: n(A.hy, B.hy), lean: n(A.lean, B.lean), tilt: n(A.tilt, B.tilt),
    feet: A.feet.map((f, i) => ({ x: n(f.x, B.feet[i].x), y: n(f.y, B.feet[i].y), ang: n(f.ang, B.feet[i].ang), st: f.st && B.feet[i].st })),
    arms: A.arms.map((a, i) => [n(a[0], B.arms[i][0]), n(a[1], B.arms[i][1])]), pist: A.pist.map((p, i) => n(p, B.pist[i])),
  };
}
// near and far: each arm's [angle, reach] (0 hanging, PI / 2 level in front, PI straight up, minus behind). gun: the held gun's angle.
// down: how far the hips sink. feet: [x, y, turn], near first.
function pose({ near, far, gun = 0, down = 0, lean = 0.02, tilt = 0, feet, hands = ['fist', 'fist'], face = 'focus', over, blade, drawn }, base = stand()) {
  const P = { ...base, free: true, lean, tilt, hy: base.hy + down, pist: [...near, gun], arms: [base.arms[0], far], hands, face };
  if (feet) P.feet = feet.map(([x, y, ang = 0]) => ({ x, y, ang, st: y === 0 && ang < 0.4 }));
  if (over) P.over = true;
  if (blade) P.blade = true;
  if (drawn) P.drawn = true;
  return P;
}
const REST = { near: [0.32, 0.84], far: [-0.04, 0.84] };
// A table of n frames through poses at given points: [[u, pose], ...].
const through = (n, keys) => [n, (i) => {
  const u = i / (n - 1);
  const k = Math.max(1, keys.findIndex(([at]) => at >= u));
  return blend(pose(keys[k - 1][1]), pose(keys[k][1]), smooth(span(u, keys[k - 1][0], keys[k][0])));
}];
// The arm's angles his long blade needs, low in front (first frame) to over the far shoulder (last): one frame per angle, so any cut can use it.
const ARM0 = -0.4;
const ARM1 = 3.9;
const CUT_N = 40;
const OPEN = ['open', 'open'];
let added = false;
function addDuelStates() {
  if (added) return;
  added = true;
  const behind = { near: [-0.72, 0.62], far: [-0.62, 0.66], face: 'calm' };
  const ready = { near: [1.22, 0.94], far: [-0.95, 0.84], down: 3.6, lean: 0.2, feet: [[9, 0], [-8, 0, 0.25]], hands: ['grip', 'open'], face: 'angry' };
  const fanned = { near: [-0.6, 0.8], far: [1.75, 0.94], down: 3, lean: 0.14, feet: [[8, 0], [-7, 0, 0.2]], face: 'angry' };
  const guard = { near: [-0.95, 0.9], far: [1.5, 0.97], down: 4.6, lean: 0.16, feet: [[12, 0], [-11, 0, 0.2]], hands: ['fist', 'open'], blade: true, face: 'angry' };
  const sway = (p, u) => {
    const a = Math.sin(u * TAU);
    return { ...p, down: p.down + 0.55 * a, lean: p.lean + 0.025 * Math.sin(u * TAU - 0.7), near: [p.near[0] + 0.05 * a, p.near[1]], far: [p.far[0] - 0.06 * a, p.far[1]] };
  };
  const point = { near: [2.35, 0.98], far: [-0.5, 0.7], lean: 0.05, hands: ['grip', 'fist'] };
  Object.assign(STATES, {
    // Waiting, his hands behind his back; the same walking.
    dzwait: [16, (i) => pose(behind, stand(Math.sin((i / 16) * TAU)))],
    dzstroll: [12, (i) => pose({ ...behind, lean: 0.04 }, walkPose((i / 12) * STRIDE.walk))],
    // Under the hanging fan, still walking: sunk on his knees and leaning in, the deeper the higher the number.
    ...Object.fromEntries([1, 2, 3, 4].map((l) => [`dzduck${l}`, [12, (i) => pose({ ...behind, down: l * 1.8, lean: 0.04 + l * 0.11, tilt: l * 0.05 }, walkPose((i / 12) * STRIDE.walk))]])),
    // His hand to the kunai, then held out at your eye.
    dzpluck: through(12, [[0, behind], [0.35, { near: [0.5, 0.7], far: [-0.62, 0.66] }], [1, point]]),
    // The knife thrown back, an easy underhand flick.
    dzflick: through(12, [[0, point], [0.4, { near: [0.1, 0.9], far: [-0.4, 0.8], lean: -0.03, hands: ['grip', 'fist'] }], [0.7, { near: [1.9, 0.98], far: [-0.5, 0.8], lean: 0.08, hands: ['open', 'fist'] }], [1, behind]]),
    // One hand up behind him: hold.
    dzhalt: through(12, [[0, behind], [1, { near: [-0.5, 0.7], far: [-2.0, 0.98], lean: 0.04, hands: ['fist', 'open'], face: 'calm' }]]),
    // "I said, leave us.": the arm swept out at them.
    dzsend: through(12, [[0, REST], [0.35, { near: [0.9, 0.5], far: [-0.3, 0.84], lean: -0.02, face: 'angry' }], [1, { near: [1.5, 0.99], far: [-0.4, 0.86], lean: 0.12, hands: ['open', 'fist'], face: 'angry' }]]),
    // A two-handed shove (yours, then his): the weight dropped and the hands drawn in, then everything through the palms.
    dzpalm: through(14, [
      [0, REST],
      [0.42, { near: [1.0, 0.42], far: [0.9, 0.42], down: 3.4, lean: -0.12, feet: [[7, 0], [-8, 0]], hands: OPEN, face: 'effort' }],
      [0.68, { near: [1.5, 0.99], far: [1.42, 0.99], down: 3, lean: 0.36, feet: [[13, 0], [-10, 0, 0.6]], hands: OPEN, face: 'effort' }],
      [1, { near: [1.46, 0.97], far: [1.36, 0.97], down: 2.4, lean: 0.28, feet: [[12, 0], [-8, 0, 0.3]], hands: OPEN }],
    ]),
    // The knife comes at your face: the head and chest thrown back off it, the gun knocked down out of its line.
    dzshy: through(12, [[0, { near: [1.42, 0.86], far: [1.2, 0.8], hands: ['grip', 'open'] }], [1, { near: [0.62, 0.8], far: [-1.5, 0.9], gun: 0.5, down: 2.6, lean: -0.3, tilt: -0.12, feet: [[8, 0], [-9, 0, 0.2]], hands: ['grip', 'open'], face: 'focus' }]]),
    // Leaning out over the edge to look down.
    dzpeer: through(10, [[0, REST], [1, { near: [0.5, 0.8], far: [-0.9, 0.86], down: 2.4, lean: 0.44, tilt: 0.2, feet: [[6, 0], [-7, 0, 0.3]], hands: ['fist', 'open'] }]]),
    // Down on one knee, head bowed.
    dzbow: through(10, [[0, REST], [1, { near: [0.5, 0.86], far: [0.95, 0.72], down: 7.4, lean: 0.3, tilt: 0.24, feet: [[8, 0], [-8, 0, 1.1]], face: 'shut' }]]),
    // His men's ready stance: low, the short blade out ahead in the near hand. The fan girls': the fan up in front.
    dzready: through(12, [[0, REST], [0.4, { near: [-0.5, 0.7], far: [0.5, 0.7], down: 2.4, lean: 0.12, hands: ['grip', 'fist'] }], [1, ready]]),
    dzfan: through(12, [[0, REST], [1, fanned]]),
    // Both held, breathing: weight rocking over the front knee, the blade and the fan riding on it.
    dzreadyb: [20, (i) => pose(sway(ready, i / 20))],
    dzfanb: [20, (i) => pose(sway(fanned, i / 20))],
    // The throw at your face, and the knife caught back.
    dzthrow: through(12, [
      [0, ready],
      [0.4, { near: [3.0, 0.94], far: [0.9, 0.9], down: 2, lean: -0.16, hands: ['grip', 'open'], face: 'angry', over: true }],
      [0.62, { near: [1.6, 0.99], far: [-0.9, 0.86], down: 3.6, lean: 0.34, feet: [[12, 0], [-9, 0, 0.6]], hands: ['open', 'fist'], face: 'angry' }],
      [1, { near: [0.9, 0.9], far: [-0.7, 0.86], down: 3, lean: 0.2, feet: [[10, 0], [-8, 0, 0.3]], hands: ['open', 'fist'] }],
    ]),
    dzcatch: through(10, [[0, REST], [0.5, { near: [1.75, 0.97], far: [-0.3, 0.84], lean: -0.02, hands: ['open', 'fist'], face: 'surprised' }], [1, { near: [0.6, 0.84], far: [-0.1, 0.84], hands: ['grip', 'fist'] }]]),
    // The rifle off your back and on again, over the near shoulder; the gun turns up with the hand.
    dzsling: through(12, [[0, { near: [1.25, 0.8], far: [1.2, 0.9], hands: ['grip', 'fist'] }], [0.5, { near: [2.3, 0.9], far: [0.4, 0.84], gun: -1.1, hands: ['grip', 'fist'], over: true }], [1, { near: [3.0, 0.8], far: [-0.04, 0.84], gun: -1.7, hands: ['grip', 'fist'], over: true }]]),
    // Falling, the arms going round after something to hold, the legs kicking. i round the circle.
    dzwheel: [16, (i) => {
      const a = (i / 16) * TAU;
      const P = pose({ near: [1.2 + a, 0.92], far: [-1.4 + a, 0.92], hands: OPEN, face: 'worried' }, airPose(0.5 + 0.4 * Math.sin(a), 0));
      P.feet = P.feet.map((f, k) => ({ ...f, x: f.x + Math.sin(a * 2 + k * PI) * 3.4 }));
      return P;
    }],
    // His long blade in the air.
    dzcut: [CUT_N, (i) => {
      const a = lerp(ARM0, ARM1, i / (CUT_N - 1));
      const back = smooth(span(a, 1.2, 3.6));
      return pose({ near: [a, a > 3.2 ? 0.84 : 0.97], far: [lerp(-1.2, 0.8, back), 0.88], lean: lerp(0.3, -0.16, back), tilt: lerp(0.08, -0.06, back), over: a > 2 && a < 3.4, drawn: true, hands: ['grip', 'fist'], face: 'angry' }, airPose(0.45, 0));
    }],
    // One heel brought up and driven into the bell frame.
    dzstamp: through(12, [[0, REST], [0.55, { near: [0.5, 0.8], far: [-0.4, 0.84], down: 0.5, lean: -0.04, feet: [[6, -9, 0.1], [-3, 0]], face: 'angry' }], [0.75, { near: [0.1, 0.9], far: [-0.2, 0.9], down: 3, lean: 0.1, feet: [[6, 0], [-4, 0]], face: 'angry' }], [1, REST]]),
    // His guard: low and long, the open hand out at you, the short blade back by his hip.
    dzguard: through(14, [[0, REST], [0.4, { near: [0.2, 0.7], far: [0.9, 0.7], down: 2.6, lean: 0.04, blade: true }], [1, guard]]),
    dzguardb: [20, (i) => pose(sway(guard, i / 20))],
  });
}
// A guard going up (u 0-1), then breathing there; ph: where he is in a breath.
const held = (cs, u, ph) => (u < 1 ? frame(cs, u) : loop(`${cs}b`, ph));
// The frame of a film state at u 0-1.
const frame = (cs, u) => ({ cs, ci: Math.round(clamp01(u) * (STATES[cs][0] - 1)) });
// Round a loop of them.
const loop = (cs, ph) => ({ cs, ci: Math.floor((((ph % 1) + 1) % 1) * STATES[cs][0]) });
// A turn on the spot from t0, in the fight's own frames.
const turning = (t, t0, f0, f1) => (t < t0 ? { f: f0 } : t < t0 + TURN_MS ? { f: f1, cs: 'turn', ci: Math.min(5, Math.floor(((t - t0) / TURN_MS) * 6)) } : { f: f1 });
// Coming down hard at t0: the fight's big landing, held low on one knee and a hand, up again between r0 and r1.
function landing(t, t0, r0, r1) {
  if (t < t0 + LAND_MS[2] * 0.35) return { cs: 'land', ci: 8 + Math.min(1, Math.floor(((t - t0) / LAND_MS[2]) * 4)) };
  return t < r1 ? frame('crouch', span(t, r0, r1)) : {};
}

// ---------- Where things are ----------
const START_X = -800;
const YOU_X = -440;
// He stands so the kunai at your eye is right in front of his hand.
const KAL_X = YOU_X + 46;
// Where he stops on the lip and where you stop behind him; where your shove ends, your hands on his chest.
const KLIP = 38;
const YLIP = -78;
// Where he stands for "Nobody kills Parker.": his chest on the end of the rifle.
const KMUZ = -10;
const XS = KLIP - 20;
// Where he lands off his rock.
const KDOWN = -112;

// ---------- The times ----------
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
const showMs = (text) => readMs(text) + 250;
// A line, `gap` after the one before it has had its whole reading time, and after the last beat.
let free = 0;
const say = (k, who, text, gap = 250) => {
  cur = Math.max(cur, free) + gap;
  moreT({ [k]: cur });
  TALK.push({ who, text, at: cur, show: showMs(text) });
  free = cur + showMs(text);
};
moreT({ BARS: 500 });
beat('WALKIN', 0, 4700);
beat('TWIG', 1000);
{
  const A = T.TWIG;
  moreT({ LOOKBACK: A + 260, A1: A + 900, A2: A + 1180, GUNUP: A + 1250, A3: A + 1420, A4: A + 1640, FANOUT: A + 1980, THROW: A + 2050, FREEZE: A + 2420 });
  cur = T.FREEZE;
}
beat('GLIDE', 1300, 3300);
beat('KTURN', 250);
beat('KSTEP', 850);
beat('KWALK', 1000, 5000);
beat('PLUCK', 150, 900);
beat('RESUME', 750);
say('L_LOWER', 'k', 'Lower your blades.', 1150);
beat('LOWER', 900);
beat('TOSS', 1050, 620);
say('L_MINE', 'k', 'None of you could stop him. He’s mine.', 150);
beat('STEPBACK', 2100, 620);
say('L_WALK', 'k', 'Walk with me.', 350);
beat('KWALK2', 900, 7000);
moreT({ YWALK2: [T.KWALK2[0] + 500, T.KWALK2[1] + 500] });
cur = T.KWALK2[0];
// Dec 17: said on the walk (mine; the draft he passed had them before "Walk with me."), so nobody walks in silence.
say('L_FINISH', 'you', 'You said you’d finish me when you got back.', 250);
say('L_EMPTY', 'k', 'I did go back. Your cage was empty.', 150);
cur = T.YWALK2[1];
beat('RIFLE', 900, 1500);
moreT({ REACT: T.RIFLE[0] + 1180, HALT: T.RIFLE[0] + 1800 });
cur = T.HALT;
say('L_BOLT', 'k', 'I’d know that bolt anywhere.', 450);
moreT({ HANDOWN: T.L_BOLT + 1700 });
say('L_HAD', 'you', 'The Boss had Parker’s rifle.');
say('L_TOOK', 'k', 'He never took it from Parker.');
say('L_WHICH', 'you', 'Then which of you killed him?');
cur = free;
beat('TURNK', 150);
beat('KCOME', 260, 1150);
say('L_NOBODY', 'k', 'Nobody kills Parker.', 100);
say('L_CASE', 'you', 'Where is the case?', 450);
say('L_UP', 'k', 'Further up that list than you’ll ever get.', 300);
// He turns his back on the rifle and walks off to the lip; he hears you run too late.
moreT({ TURNAWAY: T.L_UP + 800, KGO: [T.L_UP + 1000, T.L_UP + 2350] });
cur = free - 500;
beat('PUTAWAY', 300, 620);
beat('WINDUP', 120, 380);
beat('CHARGE', 0, 640);
moreT({ KHEAR: T.CHARGE[0] + 300 });
beat('CONTACT', 0);
beat('STAGGER', 0, 560);
beat('TEETER', 0, 820);
beat('TOPPLE', 0, 460);
beat('POOF', 0);
beat('APPEAR', 620);
beat('STRIKE', 620);
const S = T.STRIKE;
// The fall: one gravity for both of you and a straight parabola between the moments something acts on you (the push, the line going taut),
// so those are the only kinks (Adrian, Nov 15: smooth and realistic). See `paths`.
moreT({ KEDGE: [S + 150, S + 600], TURNY: S + 340, HOOKFIRE: S + 520, HOOKBITE: S + 1150, KA: S + 1200, RUSH: S + 1350 });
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
  RISEK: [L + 350, L + 1000],
  // His people swing in on grapple lines, landing at these times.
  MEN: [L + 1750, L + 1900, L + 2100, L + 2230, L + 2460, L + 2600],
  ARMS: L + 2900,
  GLANCE: L + 5600,
  EAGER: [L + 6050, L + 6500],
  KHEAD: L + 6750,
  BOW: L + 9000,
  VANISH: L + 9750,
  KBACK: L + 10300,
  EYES: L + 10800,
  STAMP: L + 12950,
  STANCE: [L + 13650, L + 14300],
  CARD: L + 14800,
  BACK: [L + 15300, L + 16300],
  DONE: L + 16700,
});
cur = L + 3550;
say('L_LEAVE', 'k', 'Leave us.', 0);
cur = T.KHEAD + 350;
say('L_LEAVE2', 'k', 'I said, leave us.', 0);
// The fan hangs at head height in his path: he ducks under it.
const FAN_AT = { x: -306, y: -39 };
T.DUCK = mix(T.KWALK[0], T.KWALK[1], (KDOWN - FAN_AT.x) / (KDOWN - KAL_X));
// How long the film's warm dawn takes to settle into the fight's own sky.
const COOL = 3000;
// The rematch starts here: just before you come down onto the short tower.
const MET_FROM = T.LANDY - 120;

// Slow motion from the push to the end of the fight in the air, and a hit-stop on each hit: how fast story time runs at story time tau.
const SLOW_RATE = 0.4;
const STOPS = [T.CONTACT, T.STRIKE, ...T.BLOCK];
function rateOf(tau) {
  // Each hit-stop: 4 ms of story stretched over ~130 ms.
  for (const h of STOPS) if (tau >= h && tau < h + 4) return 0.03;
  return slowOf(tau);
}
// The slow motion alone, without the hit-stops.
function slowOf(tau) {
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
// The world's own clock: it stands still while time is stopped. Everyone but him is on it.
const worldT = (t) => (t < T.FREEZE ? t : t < T.RESUME ? T.FREEZE : t - T.RESUME + T.FREEZE);

// ---------- The people ----------
// The ambush: hero, where they stand, facing, how they arrive (dropping out of the dark: the moment their feet land), how far they come at
// you before time stops. up: how far back on the terrace (px higher on screen), so he walks in front of them. edge: where they run to at
// the lip when he goes over; low: down on a knee there. boulder: the girl on the rock. leap: the one in the air when it stops.
const AMBUSH = [
  { hero: MASKED, x: -252, up: 10, f: -1, at: T.A3, thrower: true, edge: 20 },
  { hero: MASKED, x: -330, up: 11, f: -1, at: T.A3 + 130, lunge: 30, edge: -8, low: true },
  { hero: MASKED, x: -530, up: 8, f: 1, at: T.A1, lunge: 26, edge: -54 },
  { hero: MASKED, x: -676, up: 12, f: 1, at: T.A4, edge: 4, low: true },
  { hero: FAN_GUARD, boulder: true, x: 0, up: 0, f: -1, at: T.A2, edge: 34 },
  { hero: FAN_GUARD, x: -146, up: 9, f: -1, at: T.A4 + 110, edge: 48 },
  { hero: MASKED, x: -646, up: 10, f: 1, at: T.A2 + 120, leap: true, edge: -30 },
];
// How high they drop from, off the top of the frame.
const DROP_H = 300;
const DROP_MS = Math.sqrt((2 * DROP_H) / G);
// The leaper's jump: off the ground LEAP_MS before time stops, across at LEAP_V, up at LEAP_UP (px per ms).
const LEAP_MS = 330;
const LEAP_V = 0.17;
const LEAP_UP = 0.4;
// Nobody stands closer than this to you once you stop at the lip with the rifle (Adrian, Nov 15: the girl beside you was in the way).
const ROOM_AT_LIP = 66;
// The kunai: from the thrower's hand to an inch from your eye. Its middle; it points left, at you.
const KUNAI_FROM = { x: -270, y: -50 };
const KUNAI_AT = { x: KAL_X - 21.8, y: -40.9 };
const KUNAI_A = Math.PI - 0.32;
// His sash, in his own units: where the hook bites.
const SASH = [3, -15];
// Where he stands at the edge, looking down at you.
const EDGE_X = 48;
// His blade in the fall: [time, the arm's angle (`dzcut`), the blade's angle in his units]. Off his back, down through your line, three cuts
// (down, rising, a big one down across), back to guard, sheathed. The middle of each cut (BLOCK) is where it meets your round.
const HILT = 3.8;
const BLADE = 36;
const CUTS = (() => {
  const [b1, b2, b3] = T.BLOCK;
  return [
    [T.DRAW[0], 0.64, 0.75], [T.DRAW[0] + 110, HILT, 0.75], [T.DRAW[1], 3.14, -2.0], [T.CUT, 0.84, 0.8], [T.CUT + 130, 0.32, 1.7], [T.KFLIP[1] - 100, 1.05, -0.7],
    [b1 - 230, 1.05, -0.7], [b1 - 90, 3.14, -2.3], [b1, 0.95, 0.5], [b1 + 130, 0.36, 1.6], [b2 - 90, -0.3, 2.4], [b2, 1.22, 0.1], [b2 + 130, 2.6, -1.5],
    [b3 - 90, 3.32, -2.6], [b3, 1.1, 0.6], [b3 + 160, 0.14, 2.2], [b3 + 420, 1.05, -0.7], [T.SHEATHE[0], 1.05, -0.7], [T.SHEATHE[0] + 120, HILT, 0.75], [T.SHEATHE[1], 0.64, 0.75],
  ];
})();
for (let i = 1; i < CUTS.length; i++) if (CUTS[i][0] <= CUTS[i - 1][0]) throw new Error(`duel.js: blade key ${i} is out of order`);
const CUT_ARM = CUTS.map(([t, a]) => [t, a]);
const CUT_ANG = CUTS.map(([t, , a]) => [t, a]);
// The blade is in his hand (and his scabbard shows empty) between these.
const bladeOut = (t) => t >= T.DRAW[0] + 110 && t < T.SHEATHE[0] + 120;
// His people dropping in round him in the arena: hero, x, feet. eager: the one who edges toward you after the first "Leave us."; glance: the
// two who look at each other.
const GUARD = [
  { hero: MASKED, x: 556, y: 270 },
  { hero: MASKED, x: 432, y: 345, glance: true },
  { hero: MASKED, x: 385, y: 195, eager: true },
  { hero: MASKED, x: 785, y: 345, glance: true },
  { hero: FAN_GUARD, x: 905, y: 420 },
  { hero: FAN_GUARD, x: 600, y: 420 },
];
// How long each one's swing in takes, and how far they skid out of it.
const SWING_MS = 850;
const SKID = 20;

// ---------- Sprites and things held ----------
const puffSprite = (key, rgb) =>
  sprite(`duel-${key}`, [-16, -16, 32, 32], (g) => {
    const d = g.createRadialGradient(0, 0, 1, 0, 0, 16);
    d.addColorStop(0, `rgba(${rgb},.9)`);
    d.addColorStop(0.6, `rgba(${rgb},.5)`);
    d.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = d;
    g.fillRect(-16, -16, 32, 32);
  });
// His kit's black smoke (fx.js `SHADOW_SMOKE`), and the stone's pale dust.
const SMOKE = () => puffSprite('shadow', '16,18,24');
const DUST = () => puffSprite('dust', '176,156,140');
// A kunai along angle a, its middle at (x, y): ring, wrapped grip, leaf blade.
function kunai(g, x, y, a, held) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  // In a fist, the ring's behind the hand.
  if (!held) {
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-8, 0, 2, 0, TAU);
    g.stroke();
    g.strokeStyle = '#8a8e96';
    g.lineWidth = 1;
    g.stroke();
  }
  outlined(g, '#3a2a22', () => g.rect(-6, -1.2, 6, 2.4), 0.8);
  outlined(g, '#c9ced6', () => {
    g.moveTo(0, -2.2);
    g.quadraticCurveTo(4, -2.6, 8, 0);
    g.quadraticCurveTo(4, 2.6, 0, 2.2);
    g.closePath();
  }, 0.9);
  g.restore();
}
// A sword from the hand at (x, y) along ang: the wrapped hilt behind the fist, a gold guard, a curved steel blade len long (the one he
// holds at your cage in Area 13, cage.js `blade`).
function sword(g, x, y, ang, len = BLADE) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const up = c < 0 ? -1 : 1;
  const k = len / 36;
  const p = (d, n = 0) => [x + (c * d - s * n * up) * k, y + (s * d + c * n * up) * k];
  const stroke = (col, w, a, b) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
  };
  g.lineCap = 'round';
  g.lineJoin = 'round';
  stroke(INK, 3.6, p(-11), p(-3.6));
  stroke('#26222a', 2, p(-11), p(-3.6));
  g.beginPath();
  g.moveTo(...p(3.4, -1.1));
  g.quadraticCurveTo(...p(20, -2.4), ...p(36, -1.6));
  g.quadraticCurveTo(...p(20, 0.4), ...p(3.4, 1.1));
  g.closePath();
  g.fillStyle = '#d6dae0';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.1;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(...p(5, -0.9));
  g.quadraticCurveTo(...p(20, -1.9), ...p(33, -1.5));
  g.stroke();
  stroke(INK, 3, p(3.4, -2.8), p(3.4, 2.8));
  stroke('#d9a032', 1.5, p(3.4, -2.8), p(3.4, 2.8));
  g.lineCap = 'butt';
}
// Their grapple's rope, hemp with its lay (fx.js `grapple`), its iron hook up at a.
function rope(g, a, b) {
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  for (const [color, width] of [[INK, 3.2], ['#b59a6a', 1.6]]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  g.lineCap = 'butt';
  g.setLineDash([1.4, 2]);
  g.strokeStyle = 'rgba(60,40,18,.7)';
  g.lineWidth = 1;
  g.stroke();
  g.setLineDash([]);
  for (const [color, width] of [[INK, 3], ['#c4ccd6', 1.3]]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(a.x, a.y + 3);
    g.lineTo(a.x, a.y - 3);
    g.quadraticCurveTo(a.x - 5, a.y - 5, a.x - 5.6, a.y);
    g.moveTo(a.x, a.y - 3);
    g.quadraticCurveTo(a.x + 5, a.y - 5, a.x + 5.6, a.y);
    g.stroke();
  }
}
// A critically damped spring on the camera (raid.js `follower`): every change of shot is a move, never a cut.
function follower() {
  let c = null;
  let goal = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (to, tau, dt) => {
    if (!c) c = { x: to.x, y: to.y, z: to.z, roll: to.roll ?? 0 };
    goal ??= { ...c };
    const s = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    // The goal itself eased first, so a new shot's move starts gently instead of at full pull (no jolt on a change of shot).
    const k = 1 - Math.exp(-s / Math.min(0.14, (0.3 * tau) / 1000));
    for (const key of ['x', 'y', 'z', 'roll']) {
      goal[key] += ((to[key] ?? 0) - goal[key]) * k;
      v[key] += (w * w * (goal[key] - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}

const RIG = MAPS.findIndex((m) => m.name === 'The Gorge Rig');
// A point in a figure's own units (facing right, feet at 0) in the world, given where they are, their facing and turn (about the middle).
function worldOf(s, [px, py]) {
  const rot = s.rot ?? 0;
  const dx = s.f * px;
  const dy = py + BODY;
  return { x: s.x + dx * Math.cos(rot) - dy * Math.sin(rot), y: s.y - BODY + dx * Math.sin(rot) + dy * Math.cos(rot) };
}
const mid = (s) => ({ x: s.x, y: s.y - BODY });
// The near hand in a film state, in the world. k: his size (Kalpe's body is BUFF times a man's).
const handIn = (s, k = 1) => worldOf(s, clubJoints(s.cs, s.ci).near.map((v) => v * k));

// ---------- The entrance ----------
// name: what your subtitles say.
export function kalpeEntrance(stop, you, boss, card, seen, name = 'You') {
  addDuelStates();
  const dev = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
  const met = dev?.has('duel') ? dev.has('met') : seen || !!dev?.has('met');
  const [SY_X, SY_Y] = stop.start.you;
  const [SK_X, SK_Y] = stop.start.boss;
  let start = null;
  let barsOut = null;
  let skipped = false;
  let seeking = false;
  let lastNow = null;
  let rim = null;
  let cliff = null;
  let cliffKey = '';
  let mistFill = null;
  let warmArena = null;
  let youO = null;
  let cam = { x: 0, y: 0, z: 1, view: null };
  const spring = follower();
  let camNow = null;
  let leafAt = 0;
  const off = met ? realAt(MET_FROM) : 0;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t < at || fired.has(k)) return;
    fired.add(k);
    // A rematch or a dev start begins part way in: what came well before it happened off screen.
    if (!skipped && at >= (met ? MET_FROM : 0) && !(seeking && t - at > 600)) fn();
  };
  const parts = [];
  const rings = [];
  const add = (p) => parts.length < 420 && parts.push(p);
  const tauOf = (now) => story(now - start + off);
  setRigWatch(false);

  const KAL = { hero: NINJA, color: KALPE_RED, id: 9001 };
  const man = (hero, i) => ({ hero, color: MEN, id: 9010 + i, v: i });
  // A body where `at(t)` puts it, stamped as the fight stamps it: its speed comes from its own path, so it walks, runs, turns, jumps, lands
  // and skids by the fight's rules; `cs` holds it in a film pose. turn: its rot about the middle.
  function person(g, look, at, t, clock = t) {
    const s = at(t);
    if (!s) return null;
    const a = at(t - 8);
    const b = at(t + 8);
    const seam = !a?.f || !b?.f || Math.abs(b.x - a.x) > 30 || Math.abs(b.y - a.y) > 40;
    const ground = s.ground ?? true;
    const vx = seam ? 0 : ((b.x - a.x) / 16) * 33.3;
    const vy = seam || ground ? 0 : ((b.y - a.y) / 16) * 33.3;
    const alpha = s.alpha ?? 1;
    const lit = lightOn(s, t, look.id);
    if (ground && alpha > 0.4) {
      // Their shadow, drawn out away from the nearest lantern and the dawn.
      g.fillStyle = 'rgba(4,6,14,.34)';
      g.beginPath();
      g.ellipse(s.x + lit.cast * 8, s.y + 1.5, 13 + Math.abs(lit.cast) * 8, 2.6, 0, 0, TAU);
      g.fill();
    }
    relit(g, s, lit, s.gun === SNIPER_GUN ? 170 : 66, (b) => {
      b.save();
      if (s.rot) {
        b.translate(s.x, s.y - BODY);
        b.rotate(s.rot);
        b.translate(-s.x, BODY - s.y);
      }
      stampHero(b, {
        gun: PISTOL, flash: 0, flashGun: PISTOL, skin: false, small: false, giant: false, spin: 0, throwing: 0, swing: 0, ...look,
        x: s.x, y: s.y, f: s.f, vx, vy, ground, t: clock, alpha, label: '', noGun: !s.gun && s.gun !== 0, hitAgo: s.hitAgo ?? 1e9, cast: s.cast ?? null, kit: s.kit ?? null,
        cs: s.cs, ci: s.ci, j: undefined, dash: false, ...(s.gun != null && { gun: s.gun }), ...(s.flash && { flash: s.flash, flashGun: PISTOL }),
      });
      b.restore();
    });
    return s;
  }
  // The place's light on a body at s: the night over it (how much, what colour), the dawn's rim down its right side, each lantern near it.
  // cast: which way its shadow goes, -1 to 1. All of it gone by the time the fight's own picture takes over.
  function lightOn(s, t, id) {
    const on = 1 - span(t, ...T.BACK);
    if (s.y > rim + 60) return { night: ['#2a1230', 0.14 * on], rim: ['#ffb07a', 0.62 * on], lamps: [], cast: -0.5 * on };
    const far = clamp01((LIP - s.x) / 620);
    const lamps = [];
    let cast = -0.6 * (1 - far);
    for (const [i, [x, y]] of lampSpots(rim).entries()) {
      const near = 1 - Math.hypot(s.x - x, (s.y - 24 - y) * 1.4) / 120;
      if (near <= 0) continue;
      lamps.push([x, y, near * (0.3 + 0.04 * Math.sin(t / 170 + i * 2))]);
      cast += (Math.sign(s.x - x) || 1) * near * 0.8;
    }
    // Time stopped: he keeps his colour, so less of the night on him.
    const k = id === KAL.id && t >= T.FREEZE && t < T.RESUME ? 0.4 : 1;
    return { night: ['#0b1036', mix(0.08, 0.36, far) * k], rim: ['#ffb894', mix(0.8, 0.26, far)], lamps, cast: Math.max(-1, Math.min(1, cast)) };
  }
  // Paints a body on a buffer of its own, in the same pixels, lays the light over just the body, and puts it down where it was. wide: how far
  // right of him it reaches (the rifle's laser).
  let BUF = null;
  function relit(g, s, lit, wide, paint) {
    const M = g.getTransform();
    const k = Math.hypot(M.a, M.b);
    const at = (x, y) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f];
    // Standing, the box fits the body (swords and hat brims in it); turned or in the air, room for every angle. Only the part on the picture.
    const [l, u, d] = s.rot || s.ground === false ? [66, 88, 44] : [56, 86, 14];
    let [x0, y0] = at(s.x - l, s.y - u).map(Math.floor);
    let x1 = x0 + Math.ceil((l + Math.max(wide, l)) * k) + 2;
    let y1 = y0 + Math.ceil((u + d) * k) + 2;
    [x0, y0, x1, y1] = [Math.max(x0, 0), Math.max(y0, 0), Math.min(x1, g.canvas.width), Math.min(y1, g.canvas.height)];
    const [w, h] = [x1 - x0, y1 - y0];
    // Off the picture: painted straight, so the cloth on it keeps moving.
    if (!(lit.night[1] > 0) || !(k > 0) || w <= 0 || h <= 0) return paint(g);
    // r, the light's shape, is half size: light is soft, and it's most of the pixels.
    const [w2, h2] = [Math.ceil(w / 2), Math.ceil(h / 2)];
    BUF ??= [0, 1].map(() => document.createElement('canvas').getContext('2d'));
    const [b, r] = BUF;
    for (const c of BUF) {
      if (c.canvas.width < w || c.canvas.height < h) Object.assign(c.canvas, { width: Math.max(c.canvas.width, w), height: Math.max(c.canvas.height, h) });
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.clearRect(0, 0, w, h);
    }
    b.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0);
    paint(b);
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalCompositeOperation = 'source-atop';
    [b.fillStyle, b.globalAlpha] = lit.night;
    b.fillRect(0, 0, w, h);
    b.globalAlpha = 1;
    // Light goes on with 'overlay': it lifts the cloth and skin and leaves the ink outline and its soft edge dark (painted over them, the
    // edge turned into a pale halo). Each light is first cut to the body's shape on r.
    const light = (a) => {
      r.globalCompositeOperation = 'destination-in';
      r.drawImage(b.canvas, 0, 0, w, h, 0, 0, w, h);
      b.globalCompositeOperation = 'overlay';
      b.globalAlpha = a;
      b.drawImage(r.canvas, 0, 0, w, h, 0, 0, w, h);
      b.globalAlpha = 1;
      r.setTransform(1, 0, 0, 1, 0, 0);
      r.globalCompositeOperation = 'source-over';
      r.clearRect(0, 0, w, h);
    };
    if (lit.lamps.length) {
      r.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0);
      for (const [x, y, a] of lit.lamps) {
        r.save();
        r.globalAlpha = Math.min(1, a * 2.2);
        r.translate(x, y);
        r.scale(6.5, 6.5);
        stamp(r, puffSprite('lamp', '255,140,58'));
        r.restore();
      }
      r.setTransform(1, 0, 0, 1, 0, 0);
      light(1);
    }
    // The rim: a band down the right of the body, kept inside its ink outline (the body moved left a little, less the body moved left
    // more), in the dawn's colour, at half size.
    if (lit.rim[1] > 0.02) {
      const half = (dx, dy) => r.drawImage(b.canvas, 0, 0, w, h, dx / 2, dy / 2, w2, h2);
      half(-1.6 * k, 0.3 * k);
      r.globalCompositeOperation = 'destination-out';
      half(-4.8 * k, 1.1 * k);
      r.globalCompositeOperation = 'source-in';
      r.fillStyle = lit.rim[0];
      r.fillRect(0, 0, w2, h2);
      b.globalCompositeOperation = 'overlay';
      b.globalAlpha = lit.rim[1];
      b.drawImage(r.canvas, 0, 0, w2, h2, 0, 0, w, h);
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(b.canvas, 0, 0, w, h, x0, y0, w, h);
    g.restore();
  }

  // ---------- Flight paths, built once the cliff's height is known ----------
  // One gravity (px per story ms squared) for both of you, set per screen so you land on the short tower on time. You're thrown from the lip
  // at V0; the line going taut at KA checks your fall and swings you back toward him (VY1 down, and whatever across puts you on the tower);
  // then nothing touches you until the planks. He leaves the edge at KA on whatever puts him on the bell frame at LANDK. cross: when he
  // passes over you (you both turn).
  let PATHS = null;
  function paths() {
    if (PATHS) return PATHS;
    const t1 = KA - S;
    const t2 = T.LANDY - KA;
    const V0 = { x: 0.34, y: -0.16 };
    const VY1 = 0.03;
    const g = (SY_Y - rim - V0.y * t1 - VY1 * t2) / (0.5 * (t1 * t1 + t2 * t2));
    const p1 = { x: XS + V0.x * t1, y: rim + V0.y * t1 + 0.5 * g * t1 * t1 };
    const tk = T.LANDK - KA;
    PATHS = {
      you: [{ t: S, x: XS, y: rim, vx: V0.x, vy: V0.y }, { t: KA, ...p1, vx: (SY_X - p1.x) / t2, vy: VY1 }],
      him: [{ t: KA, x: EDGE_X, y: rim, vx: (SK_X - EDGE_X) / tk, vy: (SK_Y - rim) / tk - 0.5 * g * tk }],
      g, cross: T.LANDK,
    };
    for (let t = KA; t < T.LANDY; t += 5) {
      if (fall(PATHS.him, t).x >= fall(PATHS.you, t).x) {
        PATHS.cross = t;
        break;
      }
    }
    return PATHS;
  }
  // Where a body is at story time t: on the last piece it has started, a parabola.
  function fall(pieces, t) {
    let p = pieces[0];
    for (const q of pieces) if (t >= q.t) p = q;
    const d = Math.max(0, t - p.t);
    return { x: p.x + p.vx * d, y: p.y + p.vy * d + 0.5 * PATHS.g * d * d };
  }
  const fallYou = (t) => fall(paths().you, t);
  const fallHim = (t) => fall(paths().him, t);

  // ---------- The exchange in the air ----------
  // Where each of your rounds meets his blade, 22 along it at the middle of each cut. Worked out once.
  let MEET = null;
  const meets = () => (MEET ??= T.BLOCK.map((b) => {
    const k = kalAt(b);
    const h = handIn(k, BUFF);
    const a = bladeDir(k);
    return { x: h.x + Math.cos(a) * 22, y: h.y + Math.sin(a) * 22 };
  }));
  // His blade's angle in the world.
  const bladeDir = (k) => (k.rot ?? 0) + (k.f > 0 ? k.ang : PI - k.ang);

  // ---------- You ----------
  // Walking in; looking round; the pistol on him; the walk to the lip; Parker's rifle; the run and the shove; thrown off; the hook, the
  // fight in the air; the landing, and there till the fight.
  function youAt(t) {
    if (t < 0) return null;
    const floor = (x) => ({ x, y: rim + groundY(x), f: 1 });
    if (t < T.YWALK2[0]) {
      const s = floor(mix(START_X, YOU_X, trip(span(t, ...T.WALKIN), 0, 0.12)));
      if (t < T.LOOKBACK) return s;
      // The twig: round to it; they're there too; back round, the pistol up, going back from the knife as it comes.
      const gun = t >= T.GUNUP && t < T.L_WALK + 500 ? PISTOL : null;
      if (t < T.A3 + 120) return { ...s, ...turning(t, T.LOOKBACK, 1, -1), gun };
      const shy = ease(span(t, T.THROW + 110, T.FREEZE)) * (1 - ease(span(t, T.RESUME + 120, T.RESUME + 420)));
      return { ...s, ...turning(t, T.A3 + 120, -1, 1), gun, x: s.x - 3 * shy, ...(shy > 0 && frame('dzshy', shy)) };
    }
    if (t < T.RIFLE[0]) return floor(mix(YOU_X, YLIP, trip(span(t, ...T.YWALK2), 0.1, 0.12)));
    // Parker's rifle off your back, the bolt worked, level on him until you sling it.
    if (t < T.PUTAWAY[0]) {
      const s = { ...floor(YLIP), gun: SNIPER_GUN };
      if (t < T.RIFLE[0] + 340) return { ...s, ...frame('dzsling', 1 - span(t, T.RIFLE[0], T.RIFLE[0] + 340)) };
      const u = span(t, T.RIFLE[0] + 380, T.RIFLE[0] + 1380);
      return { ...s, cast: u < 1 ? { g: SNIPER, u } : null };
    }
    if (t < T.WINDUP[0]) {
      const u = span(t, T.PUTAWAY[0], T.PUTAWAY[0] + 380);
      return u < 1 ? { ...floor(YLIP), gun: SNIPER_GUN, ...frame('dzsling', u) } : floor(YLIP);
    }
    // The weight back and low; the run; both hands into his chest and on through a step.
    if (t < T.CHARGE[0]) return { ...floor(YLIP - 4 * ease(span(t, ...T.WINDUP))), ...frame('dzpalm', 0.42 * span(t, ...T.WINDUP)) };
    const hitX = KLIP - 29;
    if (t < T.CONTACT) {
      const s = floor(mix(YLIP - 4, hitX, trip(span(t, ...T.CHARGE), 0.35, 0)));
      return t < T.CONTACT - 120 ? s : { ...s, ...frame('dzpalm', mix(0.42, 0.68, span(t, T.CONTACT - 120, T.CONTACT))) };
    }
    if (t < S) {
      const s = floor(mix(hitX, XS, easeOut(span(t, T.CONTACT, T.CONTACT + 300))));
      const back = span(t, T.CONTACT + 420, T.CONTACT + 900);
      if (back < 1) return { ...s, ...frame('dzpalm', t < T.CONTACT + 420 ? mix(0.68, 1, span(t, T.CONTACT, T.CONTACT + 260)) : 0.42 * (1 - back)) };
      // Over the edge to see him fall; up again at the smoke.
      const peer = ease(span(t, T.TOPPLE[0] + 80, T.TOPPLE[0] + 420)) * (1 - ease(span(t, T.APPEAR + 60, T.APPEAR + 320)));
      return peer > 0 ? { ...s, ...frame('dzpeer', peer) } : s;
    }
    if (t < T.LANDY) return youFlying(t);
    if (t < T.LANDY + 1500) return { x: SY_X, y: SY_Y, f: 1, ...landing(t, T.LANDY, T.LANDY + 620, T.LANDY + 1300) };
    return { x: SY_X, y: SY_Y, f: 1, gun: youO?.gun };
  }
  // Thrown: the fight's tumble; round to face him, hands going; Harry's rod whipped over and the hook away; the yank. Then the pistol out
  // and on each cut's spot in turn, three shots; upright for the planks.
  function youFlying(t) {
    const b = fallYou(t);
    const base = { ...b, ground: false };
    if (t < T.TURNY) return { ...base, f: 1, hitAgo: t - S };
    const [f1, f2, f3] = T.FIRE;
    if (t < T.HOOKFIRE - 170) return { ...base, rot: 0.22, ...loop('dzwheel', (t - S) / 620), ...turning(t, T.TURNY, 1, -1) };
    if (t < T.CUT + 90) return { ...base, f: -1, rot: 0.26 + 0.3 * bump(t, KA - 20, KA + 320), cast: rodCast(t) };
    // Facing left all through the shots: tracking him over your head lays you on your back, and you finish it as a backflip (the rotation
    // carried on round, never a mirror pop), then turn to him in the air before the planks.
    const flip = [f3 + 60, T.LANDY - 420];
    const w = ease(span(t, f1 - 320, f1 - 90));
    let rot = 0.26 * (1 - w) + Math.sin(t / 260) * 0.03;
    if (w > 0) {
      const aims = meets().map((c) => Math.atan2(c.y - (b.y - 30), c.x - b.x));
      const a = norm(mix(mix(aims[0], aims[1], ease(span(t, f1 + 60, f2 - 60))), aims[2], ease(span(t, f2 + 60, f3 - 60))));
      // Your aim with you facing left: from level left (0) up over your head toward him (near PI); the backflip runs on from it to TAU.
      rot = mix(rot, norm(a - PI), w);
    }
    const u = ease(span(t, ...flip));
    rot = u < 1 ? mix(rot, TAU, u) : 0;
    const turn = turning(t, T.LANDY - 400, -1, 1);
    const right = 1 - ease(span(t, T.LANDY - 380, T.LANDY - 80));
    return { ...base, f: -1, ...turn, rot: (rot + (u >= 1 ? -0.08 : 0)) * right, gun: t > f1 - 260 ? PISTOL : null, flash: T.FIRE.some((at) => t >= at && t < at + 60) ? 3 : 0 };
  }
  // Harry's cast (casts.js): whipped over as the hook goes, then held out along the line until he cuts it.
  const rodCast = (t) => ({ g: ANGLER, u: t < T.HOOKFIRE ? 0.26 * span(t, T.HOOKFIRE - 170, T.HOOKFIRE) : mix(0.26, 0.8, span(t, T.HOOKFIRE, T.HOOKFIRE + 300)) });
  function rodTip(t) {
    const y = youAt(t);
    const [cs, ci] = castState({ cast: y.cast ?? rodCast(t), ground: false });
    const { near, elbow } = clubJoints(cs, ci);
    const a = Math.atan2(near[1] - elbow[1], near[0] - elbow[0]);
    return worldOf(y, [near[0] + Math.cos(a) * 27, near[1] + Math.sin(a) * 27]);
  }
  const youMuzzle = (t) => worldOf(youAt(t), [34, -31.5]);

  // ---------- Kalpe ----------
  // On his rock, his back to you; down, and in through his own frozen ambush; the kunai; the walk to the lip, the talk, the shove; the smoke,
  // the push; pulled off; the blade; the landing; the two "Leave us."; the stamp; his guard. hold: what's in his hand.
  let JUMP = null;
  function kalAt(t) {
    const K0 = spotOn(rim, 'kalpe');
    const wait = loop('dzwait', t / 3400);
    if (t < T.KSTEP) return { x: K0.x, y: K0.y, ...wait, ...turning(t, T.KTURN, 1, -1) };
    JUMP ??= hop(K0, { x: KDOWN, y: rim }, 0.27);
    if (t < T.KSTEP + JUMP.dur) return { ...JUMP.at(t - T.KSTEP), f: -1 };
    if (t < T.KWALK[0]) return { x: KDOWN, y: rim, f: -1, ...(t > T.KSTEP + JUMP.dur + 240 && frame('dzwait', 0)) };
    // Walking, his hands behind his back, phase by the ground he covers; sinking under the fan as it comes.
    const stroll = (d, duck = 0) => ({ ...loop(duck > 0.12 ? `dzduck${Math.max(1, Math.round(duck * 4))}` : 'dzstroll', d / STRIDE.walk) });
    if (t < T.KWALK[1]) {
      const x = mix(KDOWN, KAL_X, trip(span(t, ...T.KWALK), 0.1, 0.12));
      return { x, y: rim, f: -1, ...stroll(KDOWN - x, ease(bump(t, T.DUCK - 620, T.DUCK + 560))) };
    }
    const at = { x: KAL_X, y: rim };
    const turnAt = T.TOSS[0] - 340;
    if (t < turnAt) return { ...at, f: -1, ...frame('dzpluck', span(t, ...T.PLUCK)), hold: t > T.PLUCK[1] - 80 ? 'kunai' : null };
    // His back to your gun, and the knife back to the man who threw it.
    if (t < T.TOSS[1]) {
      const tr = turning(t, turnAt, -1, 1);
      if (tr.cs) return { ...at, ...tr };
      const u = span(t, ...T.TOSS);
      return { ...at, f: 1, ...frame('dzflick', u), hold: u < 0.62 ? 'kunai' : null };
    }
    if (t < T.TURNK) {
      const x = mix(KAL_X, KLIP, trip(span(t, ...T.KWALK2), 0.1, 0.1));
      if (t >= T.KWALK2[0] && t < T.KWALK2[1]) return { x, y: rim, f: 1, ...stroll(x - KAL_X) };
      const halt = ease(span(t, T.HALT, T.HALT + 320)) * (1 - ease(span(t, T.HANDOWN, T.HANDOWN + 520)));
      return { x, y: rim, f: 1, ...(halt > 0 ? frame('dzhalt', halt) : wait) };
    }
    if (t < T.KCOME[0]) return { x: KLIP, y: rim, ...wait, ...turning(t, T.TURNK, 1, -1) };
    if (t < T.TURNAWAY) {
      const x = mix(KLIP, KMUZ, trip(span(t, ...T.KCOME), 0.12, 0.2));
      return { x, y: rim, f: -1, ...(t < T.KCOME[1] ? stroll(KLIP - x) : wait) };
    }
    if (t < T.KGO[1]) {
      const x = mix(KMUZ, KLIP, trip(span(t, ...T.KGO), 0.12, 0.2));
      return { x, y: rim, ...(t < T.KGO[0] ? { ...wait, ...turning(t, T.TURNAWAY, -1, 1) } : { f: 1, ...stroll(x - KMUZ) }) };
    }
    if (t < T.CONTACT) return { x: KLIP, y: rim, ...(t < T.KHEAR + TURN_MS ? wait : null), ...turning(t, T.KHEAR, 1, -1) };
    // Your shove: the fight's own stagger back to the very lip, arms wheeling there, and over backward.
    if (t < T.STAGGER[1]) return { x: mix(KLIP, LIP - 9, easeOut(span(t, ...T.STAGGER))), y: rim, f: -1, hitAgo: t - T.CONTACT };
    if (t < T.TEETER[1]) {
      const u = span(t, ...T.TEETER);
      return { x: mix(LIP - 9, LIP - 5, u), y: rim, f: -1, rot: 0.1 + 0.22 * u * u + 0.05 * Math.sin(u * 11), ...loop('teeter', (t - T.TEETER[0]) / 480) };
    }
    if (t < T.POOF) {
      // Only falling do his hands come together.
      const ms = t - T.TOPPLE[0];
      const seal = span(t, T.POOF - 230, T.POOF);
      return { x: LIP - 5 + 0.075 * ms, y: rim - 0.04 * ms + 0.5 * G * ms * ms, f: -1, rot: 0.32 + 0.95 * easeOut(span(t, ...T.TOPPLE)), ground: ms < 60, ...(seal > 0 ? { kit: { k: 'seal', u: seal } } : loop('dzwheel', ms / 500)) };
    }
    if (t < T.APPEAR) return null;
    // Out of the smoke behind you, low; the hands drawn in; everything through the palms.
    if (t < T.KEDGE[0]) {
      const x = XS - 37 + 7 * easeOut(span(t, S - 90, S + 40));
      if (t < T.APPEAR + 260) return { x, y: rim, f: 1, ...frame('crouch', 0.75 * span(t, T.APPEAR + 60, T.APPEAR + 260)) };
      return { x, y: rim, f: 1, ...frame('dzpalm', t < S - 100 ? mix(0.1, 0.42, span(t, T.APPEAR + 260, S - 220)) : mix(0.42, 1, span(t, S - 100, S + 70))) };
    }
    // To the edge to look down after you. He sees the hook and jumps back; too late, it bites and takes him off.
    if (t < KA) {
      const from = XS - 30;
      const x = mix(from, EDGE_X, trip(span(t, ...T.KEDGE), 0.25, 0.3));
      const jump = [T.HOOKBITE - 330, T.HOOKBITE - 30];
      const u = span(t, ...jump);
      const back = 15 * ease(u) * (1 - ease(span(t, T.HOOKBITE, KA)));
      const s = { x: x - back, y: rim - 15 * Math.sin(PI * u), f: 1, ground: u <= 0 || u >= 1 };
      if (t >= T.HOOKBITE) return { ...s, hitAgo: t - T.HOOKBITE + 70, rot: 0.2 * span(t, T.HOOKBITE, KA) };
      const peer = ease(span(t, T.KEDGE[1], T.KEDGE[1] + 220)) * (1 - ease(span(t, jump[0] - 120, jump[0])));
      return peer > 0 ? { ...s, ...frame('dzpeer', peer) } : s;
    }
    if (t < T.LANDK) return kalFalling(t);
    const spot = { x: SK_X, y: SK_Y };
    // Down without a sound, low; then up, slowly.
    if (t < T.RISEK[1]) return { ...spot, f: -1, ...frame('crouch', span(t, ...T.RISEK)) };
    if (t < T.KHEAD + TURN_MS) return { ...spot, ...turning(t, T.KHEAD, -1, 1) };
    if (t < T.KBACK) {
      const out = span(t, T.L_LEAVE2 + 120, T.L_LEAVE2 + 420) * (1 - span(t, T.BOW + 250, T.BOW + 800));
      return { ...spot, f: 1, ...(out > 0 && frame('dzsend', out)) };
    }
    if (t < T.STAMP - 435) return { ...spot, ...turning(t, T.KBACK, 1, -1) };
    if (t < T.STANCE[0]) {
      const u = span(t, T.STAMP - 435, T.STAMP + 145);
      return { ...spot, f: -1, ...(u < 1 && frame('dzstamp', u)) };
    }
    return { ...spot, f: -1, ...held('dzguard', span(t, ...T.STANCE), (t - T.STANCE[1]) / 2600) };
  }
  // Off the edge on your line: head first, the blade off his back and through it, a tucked flip free, a turn as he passes over you, the three
  // cuts, the blade home, a last flip before he lands.
  function kalFalling(t) {
    const b = fallHim(t);
    const f = t < paths().cross ? 1 : -1;
    const turns = [T.KFLIP, [T.LANDK - 620, T.LANDK - 170]];
    const spin = turns.reduce((a, r) => a + TAU * ease(span(t, ...r)), 0);
    const tuck = Math.max(...turns.map((r) => bump(t, ...r)));
    const s = { ...b, f, ground: false, rot: spin * f + 0.5 * (1 - ease(span(t, KA, T.CUT))), ang: track(t, CUT_ANG), hold: bladeOut(t) ? 'katana' : null };
    if (tuck > 0.35) return { ...s, cs: 'tuck', ci: 2 };
    if (t < T.DRAW[0]) return { ...s, ...loop('dzwheel', (t - KA) / 400) };
    if (t < T.SHEATHE[1]) return { ...s, ...frame('dzcut', (track(t, CUT_ARM) - ARM0) / (ARM1 - ARM0)) };
    return s;
  }

  // ---------- His people on the cliff top ----------
  // The knife he throws back: from his hand, up and over, into the thrower's.
  const tossed = { from: T.TOSS[0] + 0.62 * (T.TOSS[1] - T.TOSS[0]), ms: 560 };
  const catchAt = tossed.from + tossed.ms;
  function ambushAt(a, i, t) {
    if (t >= T.MEN[0]) return null;
    const w = worldT(t);
    if (w < a.at - DROP_MS) return null;
    const on = a.boulder ? spotOn(rim, 'girl') : { x: a.x, y: rim - a.up + groundY(a.x) };
    let { x, y } = on;
    const ready = a.hero === FAN_GUARD ? 'dzfan' : 'dzready';
    // Out of the dark on the fight's gravity, down hard.
    if (w < a.at) return { x, y: y - DROP_H + 0.5 * G * (w - a.at + DROP_MS) ** 2, f: a.f, ground: false };
    let f = a.f;
    let cs = null;
    let ground = true;
    if (a.leap) {
      // Off the ground at your back; time stops him in the air; he finishes the jump when it lets go.
      const ms = w - (T.FREEZE - LEAP_MS);
      const air = (2 * LEAP_UP) / G;
      x += LEAP_V * Math.max(0, Math.min(ms, air));
      if (ms > 0 && ms < air) return { x, y: y - LEAP_UP * ms + 0.5 * G * ms * ms, f, ground: false };
      if (ms >= air && ms < air + 200) return { x, y, f };
    }
    if (a.lunge) x += a.f * a.lunge * easeOut(span(w, T.FREEZE - 260, T.FREEZE + 420));
    // One step back, all together, at his word.
    const dir = Math.sign(x - YOU_X) || 1;
    if (!a.boulder) x += dir * 21 * trip(span(t, ...T.STEPBACK), 0.3, 0.4);
    // The guard: up as they land, down one after another on his word, up again at the bolt.
    const r0 = a.at + 300;
    const low = T.LOWER + i * 130;
    const re = T.REACT + i * 60;
    const k = t < T.REACT ? ease(span(w, r0, r0 + 340)) * (1 - ease(span(t, low, low + 620))) : ease(span(t, re, re + 320));
    if (w >= a.at + 260) cs = k > 0 ? held(ready, k, w / 2300 + i * 0.37) : null;
    if (a.thrower && w >= T.THROW - 320 && w < T.THROW + 200) cs = frame('dzthrow', span(w, T.THROW - 320, T.THROW + 200));
    if (a.thrower && t >= catchAt - 220 && t < catchAt + 420) cs = frame('dzcatch', span(t, catchAt - 220, catchAt + 420));
    // Down on a knee as he walks past.
    if (!a.boulder && a.x > KAL_X && t >= T.KWALK2[0] && t < T.REACT + 400) {
      const bow = ease(clamp01((kalAt(t).x - x + 26) / 40)) * (1 - ease(span(t, re, re + 300)));
      if (bow > 0) cs = frame('dzbow', bow);
    }
    // The bolt: they turn on you and come a step, never closer than ROOM_AT_LIP (too close already, they step back to it).
    if (t >= T.REACT) {
      const toward = Math.sign(YLIP - x) || 1;
      if (toward !== f) {
        const tr = turning(t, re, f, toward);
        f = tr.f;
        if (tr.cs) cs = tr;
      }
      if (!a.boulder) {
        let to = x + toward * 10;
        if (Math.abs(YLIP - to) < ROOM_AT_LIP) to = YLIP - toward * ROOM_AT_LIP;
        x = mix(x, to, trip(span(t, re + 120, T.HALT + 260), 0.3, 0.5));
      }
    }
    // He's pulled off the edge on your line (Adrian, Nov 15: they mustn't just vanish): they break and run for the lip, one after another, and
    // look down after him, some on a knee. The girl on the rock jumps down first.
    if (t >= T.RUSH + i * 70) {
      const go = T.RUSH + i * 70;
      let from = x;
      let at = go;
      if (a.boulder) {
        const down = hop({ x, y }, { x: x + 34, y: rim - 8 }, 0.24);
        if (t < go + down.dur) return { ...down.at(t - go), f: 1 };
        from = x + 34;
        y = rim - 8;
        at = go + down.dur;
      }
      const dur = Math.max(260, Math.abs(a.edge - from) / 0.26);
      x = mix(from, a.edge, trip(span(t, at, at + dur), 0.2, 0.22));
      f = 1;
      const there = span(t, at + dur, at + dur + 300);
      cs = there > 0 ? frame(a.low ? 'dzbow' : 'dzpeer', ease(there) * (a.low ? 0.8 : 1)) : null;
    }
    return { x, y, f, ground, ...cs };
  }

  // ---------- His people in the arena ----------
  // In on a grapple line hooked to the great rope overhead, a pendulum let go off to the side, fastest at the bottom, the body along the
  // rope; they let go there and skid to a stop.
  function swingOf(m, i, t) {
    const hand = swingHand();
    const anchor = { x: m.x, y: lineY(m.x) };
    const len = m.y + hand[1] - anchor.y;
    const th = 1.25 * Math.cos((span(t, T.MEN[i] - SWING_MS, T.MEN[i]) * PI) / 2);
    const grip = { x: anchor.x + Math.sin(th) * len, y: anchor.y + Math.cos(th) * len };
    // Turned so his hands stay on the rope: `worldOf` turns about the middle, so work back from the hands.
    const s = { x: 0, y: 0, f: -1, rot: -th };
    const h = worldOf(s, hand);
    return { anchor, grip, x: grip.x - h.x, y: grip.y - h.y, rot: -th };
  }
  function guardAt(m, i, t) {
    const land = T.MEN[i];
    const gone = T.VANISH + i * 140;
    if (t < land - SWING_MS || t >= gone + 60) return null;
    if (t < land) {
      const w = swingOf(m, i, t);
      return { x: w.x, y: w.y, rot: w.rot, f: -1, ground: false, cs: 'swing', ci: 0, alpha: span(t, land - SWING_MS, land - SWING_MS + 140) };
    }
    let x = m.x - SKID * easeOut(span(t, land, land + 420));
    if (m.eager) x -= 14 * trip(span(t, ...T.EAGER), 0.3, 0.4);
    const s = { x, y: m.y, f: -1 };
    if (t < land + 400) return s;
    const ready = m.hero === FAN_GUARD ? 'dzfan' : 'dzready';
    const bow = T.BOW + i * 80;
    if (t >= bow) return { ...s, ...(t < bow + 260 ? frame(ready, 1 - span(t, bow, bow + 260)) : frame('dzbow', ease(span(t, bow + 260, bow + 620)))) };
    if (m.eager && t >= T.EAGER[0] && t < T.EAGER[1]) return s;
    const look = { f: -1, ...held(ready, ease(span(t, land + 400, land + 720)), t / 2300 + i * 0.37) };
    // A look between two of them, and back.
    if (m.glance && m.x < 700 && t >= T.GLANCE) return { ...s, ...look, ...turning(t, T.GLANCE, -1, 1), ...(t >= T.GLANCE + 1000 && turning(t, T.GLANCE + 1000, 1, -1)) };
    return { ...s, ...look };
  }

  // ---------- Effects ----------
  // His kit's smoke: black, torn outward, gone quickly.
  function shadow(x, y, t, n = 16) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const v = rand(0.02, 0.12);
      add({ k: 'smoke', x: x + rand(-6, 6), y: y - 20 + rand(-14, 14), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 0.02, drag: 0.995, life: rand(420, 900), max: 900, s: rand(0.5, 0.95), grow: 0.0009 });
    }
    ring(x, y - 18, t, { r0: 6, r1: 40, dur: 340, w: 1.8, c: '236,228,210' });
  }
  const dust = (x, y, n, s = 1, push = 0.09) => {
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      add({ k: 'dust', x: x + side * rand(3, 12), y: y - 2, vx: side * rand(0.02, push), vy: -rand(0.004, 0.026), drag: 0.997, life: rand(500, 900), max: 900, s: rand(0.3, 0.6) * s, grow: 0.0006 });
    }
  };
  function sparks(x, y, n, v = 0.5) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const s = rand(0.12, v);
      add({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.1, g: 0.0009, life: rand(240, 600), max: 600 });
    }
  }
  const bits = (kind, x, y, n, o) => {
    for (let i = 0; i < n; i++) add({ k: kind, x: x + rand(-8, 8), y, g: 0.0012, life: 1800, max: 1800, rot: rand(0, TAU), vr: rand(-0.02, 0.02), ...o(i) });
  };
  const pebbles = (x, y, n) => bits('bit', x, y, n, () => ({ vx: rand(-0.02, 0.09), vy: rand(-0.06, 0.04), s: rand(1.2, 2.6), c: '#5c5458' }));
  const splinters = (x, y, n) => bits('bit', x, y, n, (i) => ({ vx: rand(-0.22, 0.22), vy: rand(-0.3, -0.06), s: rand(1.2, 2.6), life: 800, max: 800, c: i % 2 ? '#a3835c' : '#6e5236' }));
  // A ring spreading from (x, y): a shock in the air, or flattened (sq) on a floor.
  const ring = (x, y, t, { r0 = 12, r1 = 30, dur = 260, sq = 1, w = 2, c = '255,241,184' } = {}) => rings.push({ x, y, at: t, r0, r1, dur, sq, w, c });
  // Leaves off the pine and the trees across the cliff top, in world time.
  function blowLeaves(t, dt) {
    if (t > S || met) return;
    leafAt -= dt;
    if (leafAt > 0) return;
    leafAt = rand(260, 620);
    const v = cam.view ?? { w: 1100, h: 619 };
    add({ k: 'leaf', x: cam.x + (v.w / cam.z) * rand(-0.3, 0.7), y: cam.y - (v.h / cam.z) * rand(0.3, 0.55), vx: -rand(0.02, 0.07), vy: rand(0.02, 0.05), life: 6000, max: 6000, s: rand(1.1, 1.8), rot: rand(0, TAU), vr: rand(-0.004, 0.004), c: Math.random() < 0.5 ? '#4f5a36' : '#7e4a2c', wob: rand(0, 9) });
  }

  function gust() {
    for (let i = 0; i < 16; i++) add({ k: 'leaf', x: LIP + rand(20, 190), y: rim + rand(-30, 110), vx: -rand(0.1, 0.2), vy: -rand(0.05, 0.12), life: 3200, max: 3200, s: rand(1.1, 1.9), rot: rand(0, TAU), vr: rand(-0.008, 0.008), c: i % 2 ? '#4f5a36' : '#7e4a2c', wob: rand(0, 9) });
  }
  // A footstep each time a walking foot comes down (half a stride of ground).
  const stepped = new Map();
  function footfall(key, d, stride, sound = 'step') {
    const n = Math.floor(Math.abs(d) / (stride / 2) + 0.5);
    const was = stepped.get(key);
    stepped.set(key, n);
    if (was !== undefined && n > was && !skipped) play(sound);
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
    const y = youAt(t);
    const k = kalAt(t);
    const at = (s, from) => (s?.x ?? from) - from;
    if (t < T.WALKIN[1]) footfall('in', at(y, START_X), STRIDE.walk);
    if (t >= T.KWALK[0] && t < T.KWALK[1]) footfall('kw', at(k, KDOWN), STRIDE.walk);
    if (t >= T.KWALK2[0] && t < T.KWALK2[1]) footfall('kw2', at(k, KAL_X), STRIDE.walk);
    if (t >= T.YWALK2[0] && t < T.YWALK2[1]) footfall('yw2', at(y, YOU_X), STRIDE.walk);
    if (t >= T.CHARGE[0] && t < T.CONTACT) footfall('run', at(y, YLIP), STRIDE.run, 'stomp');
    once('wind2', T.KWALK2[0] + 2600, t, () => play('wind'));
    once('twig', T.TWIG, t, () => play('snap'));
    once('lookback', T.LOOKBACK, t, () => play('cloth'));
    once('gunup', T.GUNUP, t, () => play('equip'));
    // Each of them down out of the dark: the cloth, then both feet and a blade out (or a fan).
    AMBUSH.forEach((a, i) => {
      once(`drop${i}`, a.at - 260, t, () => play('cloth'));
      once(`land${i}`, a.at, t, () => {
        const p = ambushAt(a, i, t);
        play('thud');
        if (a.leap) play('heavyland');
        dust(p.x, p.y, 6);
        Fx.addShake(1.5);
      });
      once(`out${i}`, a.at + 330, t, () => (a.hero === FAN_GUARD ? (play('unfold'), play('fanflick')) : i % 2 === 0 && play('shing')));
      once(`lower${i}`, T.LOWER + i * 130, t, () => play(a.hero === FAN_GUARD ? 'fanflick' : i % 2 ? 'cloth' : 'equip'));
    });
    once('fanout', T.FANOUT, t, () => play('fanflick'));
    once('throw', T.THROW, t, () => play('whip'));
    once('leap', T.FREEZE - LEAP_MS, t, () => play('hop'));
    once('freeze', T.FREEZE, t, () => {
      setSong('none');
      play('hitbig');
      play('drone');
      Fx.addShake(3);
    });
    once('beat', T.FREEZE + 700, t, () => play('heartbeat'));
    once('beat2', T.GLIDE[0] + 2000, t, () => play('heartbeat'));
    once('beat3', T.KWALK[0] + 2600, t, () => play('heartbeat'));
    once('kturn', T.KTURN, t, () => play('cloth'));
    once('khop', T.KSTEP, t, () => play('hop'));
    once('kland', T.KSTEP + (JUMP?.dur ?? 500), t, () => (play('step'), dust(KDOWN, rim, 4, 0.8)));
    once('duck', T.DUCK - 320, t, () => play('cloth'));
    once('pluck', T.PLUCK[1] - 80, t, () => (play('tick'), play('glint')));
    once('resume', T.RESUME, t, () => {
      play('gust');
      play('swoosh');
      Fx.addShake(5);
      ring(KAL_X, rim - 24, t, { r0: 20, r1: 120, dur: 420, w: 1.5 });
      // The air he's been standing in snaps back round him.
      for (const p of parts) p.vx += (Math.sign(p.x - KAL_X) || 1) * rand(0.06, 0.16);
    });
    once('leapland', T.RESUME + (2 * LEAP_UP) / G - LEAP_MS, t, () => (play('thud'), dust(-552, rim - 8, 6)));
    once('fanback', T.RESUME + 1080, t, () => play('fanflick'));
    once('turn', T.TOSS[0] - 340, t, () => play('cloth'));
    once('toss', tossed.from, t, () => play('swish'));
    once('caught', catchAt, t, () => (play('tick'), play('equip')));
    once('stepback', T.STEPBACK[0] + 260, t, () => {
      play('stomp');
      AMBUSH.forEach((a, i) => a.boulder || dust(ambushAt(a, i, t).x, rim - a.up, 2, 0.7));
    });
    once('kneel', T.KWALK2[0] + 2600, t, () => play('cloth'));
    once('kneel2', T.KWALK2[0] + 4400, t, () => play('cloth'));
    // Parker's rifle: out, the bolt, his people on their feet, his hand.
    once('rifle', T.RIFLE[0], t, () => play('equip'));
    once('boltup', T.RIFLE[0] + 480, t, () => play('boltup'));
    once('boltback', T.RIFLE[0] + 640, t, () => play('boltback'));
    once('boltshut', T.RIFLE[0] + 1020, t, () => play('boltshut'));
    once('react', T.REACT, t, () => (play('shing'), play('unfold'), play('stomp')));
    once('laser', T.RIFLE[0] + 340, t, () => play('laseron'));
    once('halt', T.HALT, t, () => play('cloth'));
    if (t >= T.KCOME[0] && t < T.KCOME[1]) footfall('kcome', at(k, KLIP), STRIDE.walk);
    if (t >= T.KGO[0] && t < T.KGO[1]) footfall('kgo', at(k, KMUZ), STRIDE.walk);
    // The gorge breathes out as he turns round.
    once('gust', T.TURNK, t, () => (play('wind'), gust()));
    once('muzzle', T.KCOME[1] - 60, t, () => play('tick'));
    once('turnaway', T.TURNAWAY, t, () => play('cloth'));
    once('khear', T.KHEAR, t, () => play('cloth'));
    once('turnk', T.TURNK, t, () => play('cloth'));
    once('putaway', T.PUTAWAY[0] + 330, t, () => play('equip'));
    once('windup', T.WINDUP[0], t, () => play('cloth'));
    once('shove', T.CONTACT, t, () => {
      play('hit');
      play('thud');
      Fx.addShake(6);
      dust(KLIP - 4, rim, 6);
      ring(KLIP - 6, rim - 27, t, { r1: 40, dur: 240 });
    });
    once('skid', T.CONTACT + 90, t, () => (play('skid'), dust(LIP - 12, rim, 5, 0.8)));
    once('teeter', T.TEETER[0] + 60, t, () => (play('crumble'), pebbles(LIP - 2, rim + 2, 9)));
    once('topple', T.TOPPLE[0], t, () => (play('swoosh'), pebbles(LIP, rim + 2, 5)));
    once('seal', T.POOF - 230, t, () => play('tick'));
    once('poof', T.POOF, t, () => {
      const p = kalAt(T.POOF - 1);
      play('smokebomb');
      play('vanish');
      shadow(p.x, p.y, t, 20);
    });
    once('appear', T.APPEAR, t, () => (play('blink'), play('smokebomb'), shadow(XS - 37, rim, t, 18)));
    once('push', S, t, () => {
      play('hitbig');
      Fx.addShake(7);
      ring(XS - 8, rim - 26, t, { r1: 56, dur: 280, w: 2.4 });
      dust(XS - 8, rim, 7, 1.1);
    });
    once('over', S + 150, t, () => (play('swoosh'), pebbles(LIP - 4, rim + 2, 8)));
    once('slow', T.SLOW[0], t, () => (play('drone'), play('heartbeat')));
    // Harry's hook: out on its long line, biting, taut; then his blade through it.
    once('cast', T.HOOKFIRE - 120, t, () => play('whip'));
    once('hookfire', T.HOOKFIRE, t, () => play('hookfly'));
    once('dodge', T.HOOKBITE - 330, t, () => (play('hop'), dust(EDGE_X - 4, rim, 4, 0.7)));
    once('hookbite', T.HOOKBITE, t, () => (play('grapplebite'), Fx.addShake(3)));
    once('rush', T.RUSH, t, () => (play('stomp'), play('cloth')));
    once('taut', KA, t, () => (play('ropetaut'), pebbles(EDGE_X + 8, rim + 2, 6)));
    once('draw', T.DRAW[0] + 110, t, () => play('shing'));
    once('cut', T.CUT, t, () => (play('swish'), play('twang')));
    T.FIRE.forEach((at, i) => {
      once(`fire${i}`, at, t, () => {
        const m = youMuzzle(at);
        Fx.trigger({ k: 'shot', x: m.x, y: m.y, f: youAt(at).f, gun: PISTOL });
        Fx.addShake(1.5);
      });
      once(`swing${i}`, T.BLOCK[i] - 90, t, () => play('swoosh'));
      once(`cut${i}`, T.BLOCK[i], t, () => {
        play('shing');
        play('ping');
        Fx.addShake(i === 2 ? 5 : 3.5);
        const c = meets()[i];
        sparks(c.x, c.y, i === 2 ? 22 : 14, 0.55);
        ring(c.x, c.y, t, { r0: 8, r1: i === 2 ? 26 : 20, dur: 150, w: 1.6 });
      });
    });
    once('sheathe', T.SHEATHE[0] + 120, t, () => play('clank'));
    once('fast', T.SLOW[2], t, () => play('gust'));
    once('landy', T.LANDY, t, () => {
      play('heavyland');
      play('crack');
      Fx.addShake(9);
      dust(SY_X, SY_Y, 16, 1.2, 0.2);
      splinters(SY_X, SY_Y - 2, 10);
      ring(SY_X, SY_Y - 2, t, { r1: 62, dur: 380, sq: 0.2, c: '230,220,200' });
    });
    // He makes no sound landing. One breath of dust.
    once('landk', T.LANDK, t, () => (dust(SK_X, SK_Y, 4, 0.7), ring(SK_X, SK_Y - 1, t, { r1: 42, dur: 800, sq: 0.18, w: 1.1, c: '230,220,200' })));
    GUARD.forEach((m, i) => {
      const gone = T.VANISH + i * 140;
      once(`gs${i}`, T.MEN[i] - SWING_MS, t, () => (play('grapplebite'), play('swoosh')));
      once(`g${i}`, T.MEN[i], t, () => (play('thud'), play('skid'), dust(m.x - 4, m.y, 6, 0.9)));
      once(`gb${i}`, T.MEN[i] + 420, t, () => play(m.hero === FAN_GUARD ? 'fanflick' : 'shing'));
      once(`gv${i}`, gone, t, () => {
        const p = guardAt(m, i, gone);
        play('vanish');
        shadow(p.x, p.y, t, 9);
      });
    });
    once('glance', T.GLANCE, t, () => play('cloth'));
    once('eager', T.EAGER[0], t, () => play('step'));
    once('khead', T.KHEAD, t, () => play('cloth'));
    once('send', T.L_LEAVE2 + 120, t, () => play('swish'));
    once('bow', T.BOW, t, () => (play('equip'), play('cloth')));
    once('kback', T.KBACK, t, () => play('cloth'));
    once('eyes', T.EYES, t, () => (setRigWatch(true), play('whisper')));
    // One stamp on the bell frame: the bell under it tolls. Then his guard.
    once('stamp', T.STAMP, t, () => {
      play('stomp');
      play('toll');
      rigToll();
      Fx.addShake(4);
      dust(SK_X - 6, SK_Y, 6);
      ring(SK_X, SK_Y - 1, t, { r0: 30, r1: 84, dur: 900, sq: 0.18, w: 1.5, c: '240,210,150' });
    });
    once('stance', T.STANCE[0] + 160, t, () => (play('shing'), play('cloth')));
    once('card', T.CARD, t, () => {
      setSong(stop.song ?? 'fight');
      card(true);
    });
    once('cardOff', T.DONE - 250, t, () => card(false));
  }

  function tickParts(dt) {
    for (const p of parts) {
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

  // ---------- The camera ----------
  // Where it wants to be at t; the spring carries it there over about `tau` ms, so every shot runs into the next. hand: the handheld's size,
  // only where something's happening. Wide enough to read the action side on, nearer for the talk, still on the lines.
  function shotAt(t) {
    const R = rim;
    const at = (x, y, z, tau = 800, more) => ({ x, y, z, tau, ...more });
    const dolly = (a, b, t0, t1) => {
      const u = ease(span(t, t0, t1));
      return at(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u), a[3] ?? 500);
    };
    // Both in one frame, as close as fits.
    const two = (a, b, pad = 1, tau = 320) => {
      const v = cam.view ?? { w: 1100, h: 619 };
      const z = Math.max(1.1, Math.min(2.2, v.w / (Math.abs(a.x - b.x) + 290 * pad), v.h / (Math.abs(a.y - b.y) + 230 * pad)));
      return at((a.x + b.x) / 2, (a.y + b.y) / 2 - 18, z, tau);
    };
    const yx = () => youAt(t).x;
    const kx = () => kalAt(t).x;
    // You out of the trees, the camera alongside; then it runs ahead and opens out: the terrace, the pine, a man with his back to you.
    if (t < 2500) return at(yx() + 70, R - 30, 2.0, 500);
    if (t < T.TWIG - 80) return at(-262, R - 68, 1.28, 2100);
    // The twig: in on you as you turn to it.
    if (t < T.A1 - 160) return at(YOU_X - 18, R - 38, 2.0, 620);
    // All of them, down round you.
    if (t < T.THROW + 60) return at(-402, R - 62, 1.42, 560, { hand: 1.4 });
    // The knife in, and time stopping on it.
    if (t < T.GLIDE[0]) return at(YOU_X + 20, R - 37, mix(2.5, 2.75, ease(span(t, T.FREEZE, T.GLIDE[0]))), 260);
    // Only the camera moves: out of the close shot and through all of them, to him.
    if (t < T.KTURN) return dolly([YOU_X + 20, R - 37, 2.75, 260], [-58, R - 84, 1.95], T.GLIDE[0], T.GLIDE[1]);
    if (t < T.KWALK[0]) return at(-78, R - 60, 1.95, 900);
    // His walk: alongside, a little ahead; in for the fan; and the two of you and the knife.
    if (t < T.KWALK[1] - 900) return at(kx() - 54, R - 44, mix(1.75, 2.05, ease(bump(t, T.DUCK - 1300, T.DUCK + 1300))), 620);
    if (t < T.RESUME) return at((KAL_X + YOU_X) / 2 + 2, R - 37, mix(2.3, 2.7, ease(span(t, T.KWALK[1] - 900, T.PLUCK[1]))), 900);
    // Time back: out, everyone pulling up at once.
    if (t < T.L_LOWER - 350) return at(-404, R - 56, 1.45, 420, { hand: 1.2 });
    if (t < T.LOWER) return at((KAL_X + YOU_X) / 2 + 8, R - 40, 2.15, 950);
    // The blades going down, the knife going home.
    if (t < T.L_MINE) return at(-318, R - 52, 1.6, 950);
    if (t < T.STEPBACK[0] - 150) return at(KAL_X + 10, R - 42, 2.1, 950);
    if (t < T.L_WALK - 150) return at(-350, R - 62, 1.28, 1300);
    if (t < T.KWALK2[0] + 300) return at(KAL_X + 14, R - 44, 1.75, 1100);
    // The walk: alongside, opening out toward the lip and the drop.
    if (t < T.KWALK2[1] - 1300) return at((kx() + yx()) / 2 + 34, R - 48, mix(1.7, 1.5, ease(span(t, T.KWALK2[0], T.KWALK2[1]))), 800);
    if (t < T.RIFLE[0]) return at(4, R - 62, 1.42, 1500);
    // The rifle; his people up; his hand.
    if (t < T.REACT - 60) return at(YLIP + 24, R - 32, 3.2, 560);
    if (t < T.HALT + 120) return at(-86, R - 52, 1.5, 480);
    if (t < T.L_HAD - 200) return at(KLIP - 22, R - 42, 2.35, 800);
    // The talk: you, him, you, each a slow move and then still; closest on "Nobody kills Parker."
    // Down the rifle: from your eye, along the barrel and its light, to his back.
    if (t < T.L_TOOK + 500) return dolly([YLIP + 12, R - 36, 2.95, 900], [KLIP - 6, R - 38, 2.95], T.L_HAD + 1100, T.L_TOOK + 100);
    // Him and all that air he's looking out over.
    if (t < T.L_WHICH - 250) return at(KLIP + 84, R - 58, 1.6, 1500);
    if (t < T.TURNK) return at(YLIP + 18, R - 37, 2.95, 1100);
    // He comes to you, the two of you closing in the frame; nobody moves.
    if (t < T.TURNAWAY) return at((YLIP + kx()) / 2 + 4, R - 37, mix(2.3, 3.15, ease(span(t, ...T.KCOME))), 700);
    // His back, and the drop opening out beyond him as he goes.
    if (t < T.PUTAWAY[0] - 100) return at((YLIP + kx()) / 2 + 26, R - 46, mix(3, 1.85, ease(span(t, ...T.KGO))), 800);
    // The two of you, side on; with the run; the shove; the very lip.
    if (t < T.CHARGE[0]) return at((YLIP + KLIP) / 2, R - 42, 1.9, 800);
    if (t < T.CONTACT) return at(mix(-20, 18, span(t, ...T.CHARGE)), R - 38, 1.95, 420);
    if (t < T.TOPPLE[0]) return at(LIP - 20, R - 34, 2.05, 460, { hand: 0.9 });
    if (t < T.POOF + 130) return at(LIP - 2, R + 44, 1.62, 380);
    if (t < S - 40) return at(XS - 6, R - 34, 1.95, 560);
    if (t < S + 260) return at(XS + 40, R - 30, 1.75, 420, { hand: 1.4 });
    // Slow: out over the drop with you; the hook up its line; him at the edge as it bites; both of you falling.
    if (t < T.HOOKBITE - 260) return { ...two(fallYou(t), { x: EDGE_X, y: R }, 0.95, 520), roll: 0.015 };
    if (t < KA + 130) return at(EDGE_X + 6, R - 20, 1.9, 560);
    // Falling, the spring would trail the bodies out of the bottom of the frame: aim where they'll be by the time it gets there (about 300
    // real ms on, in story time).
    const ahead = t + 300 * slowOf(t);
    if (t < T.FIRE[0] - 160) return two(fallYou(ahead), fallHim(ahead), 1.05, 520);
    const [b1, b2, b3] = T.BLOCK;
    const punch = (b, k) => (t >= b ? k * (1 - span(t, b, b + 260)) : 0);
    if (t < b3 + 420) {
      const c = two(fallYou(ahead), fallHim(ahead), 1.12, 420);
      return { ...c, z: c.z + punch(b1, 0.16) + punch(b2, 0.16) + punch(b3, 0.3), roll: t < b2 ? -0.015 : 0.015, hand: 0.7 };
    }
    // Speed comes back: the towers rushing up. Down, and him down after you.
    if (t < T.LANDY - 100) {
      const m = mid(fallYou(Math.min(ahead, T.LANDY)));
      const c = two(fallYou(ahead), fallHim(ahead), 1.12);
      const u = ease(span(t, b3 + 420, b3 + 700));
      return at(mix(c.x, m.x + 24, u), mix(c.y, m.y + 26, u), mix(c.z, 1.6, u), 360);
    }
    if (t < T.LANDK - 320) return at(SY_X + 30, SY_Y - 34, 1.95, 420);
    if (t < T.MEN[0] - SWING_MS - 150) return at(SK_X - 40, SK_Y - 44, 1.8, 620);
    // His people in round him; "Leave us."; nobody moves; "I said, leave us."; gone.
    if (t < T.L_LEAVE - 250) return at(632, 268, 1.22, 800, { hand: 0.6 });
    if (t < T.GLANCE - 150) return at(SK_X - 14, SK_Y - 69, 2.65, 900);
    if (t < T.KHEAD - 100) return at(596, 280, 1.22, 1100);
    if (t < T.BOW - 350) return at(SK_X + 2, SK_Y - 67, 2.75, 700);
    if (t < T.EYES - 50) return at(640, 276, 1.2, 1100);
    // The far wall, up it: eyes opening in the dark. The stamp and the bell under it. His guard.
    if (t < T.STAMP - 700) return at(820, mix(320, 235, ease(span(t, T.EYES, T.STAMP - 700))), 2.4, 560);
    if (t < T.STANCE[0] - 150) return at(SK_X, SK_Y + 2, 2.1, 620);
    return at(SK_X - 14, SK_Y - 36, 2.2, 900);
  }

  // ---------- Drawing ----------
  // Life in the dawn over the cliff top: a few birds crossing far off.
  function drawBirds(g, w) {
    g.strokeStyle = 'rgba(30,24,40,.8)';
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const x = -700 + ((w * 0.02 + i * 60 + (i % 2) * 20) % 1500);
      const y = rim - 176 - i * 9 + Math.sin(w / 900 + i) * 6;
      const s = 4 + (i % 2);
      const flap = Math.sin(w / 130 + i * 2) * 2.4;
      g.moveTo(x - s, y - flap);
      g.quadraticCurveTo(x - s * 0.4, y - 1.5, x, y);
      g.quadraticCurveTo(x + s * 0.4, y - 1.5, x + s, y - flap);
    }
    g.stroke();
  }
  // The short blade in a masked man's ready hand.
  function drawBlade(g, s) {
    if (s.cs !== 'dzreadyb' && (s.cs !== 'dzready' || s.ci < 4)) return;
    const h = handIn(s);
    const a = s.cs === 'dzreadyb' ? -0.18 : lerp(0.9, -0.18, span(s.ci, 4, 11));
    sword(g, h.x, h.y, s.f > 0 ? a : PI - a, 21);
  }
  function drawAmbush(g, t) {
    AMBUSH.forEach((a, i) => {
      const s = person(g, man(a.hero, i), (u) => ambushAt(a, i, u), t, worldT(t));
      if (!s) return;
      drawBlade(g, s);
      if (s.cs === 'dzcatch' && t >= catchAt) kunai(g, handIn(s).x, handIn(s).y - 1, s.f > 0 ? -0.4 : PI + 0.4);
    });
    drawFan(g, worldT(t));
  }
  // The first girl's war fan: thrown at you, stopped in the air, and when time comes back it curves round, home to her hand.
  function drawFan(g, w) {
    if (w < T.FANOUT || w > T.FREEZE + 1150) return;
    const p = spotOn(rim, 'girl');
    const hand = { x: p.x - 16, y: p.y - 32 };
    const to = { x: FAN_AT.x, y: rim + FAN_AT.y };
    const out = w < T.FREEZE;
    const u = out ? span(w, T.FANOUT, T.FREEZE) : ease(span(w, T.FREEZE, T.FREEZE + 1150));
    const arc = Math.sin(PI * u);
    const [a, b] = out ? [hand, to] : [to, hand];
    g.save();
    g.translate(mix(a.x, b.x, u) - (out ? 0 : arc * 44), mix(a.y, b.y, u) - arc * (out ? 14 : 84));
    g.rotate(out ? -u * 9 : -9 - u * 26);
    stamp(g, fanSprite());
    g.restore();
  }
  function drawKalpe(g, t) {
    const k = kalAt(t);
    const h = k?.hold && handIn(k, BUFF);
    // The long blade, while it's over his shoulder, goes behind him.
    const over = k?.hold === 'katana' && track(t, CUT_ARM) > 3.2;
    if (over) sword(g, h.x, h.y, bladeDir(k));
    person(g, KAL, kalAt, t);
    if (k?.hold === 'kunai') {
      const a = k.f > 0 ? -0.1 : KUNAI_A;
      kunai(g, h.x + Math.cos(a) * 7, h.y + Math.sin(a) * 7, a, true);
    }
    if (k?.hold === 'katana' && !over) {
      bladeTrail(g, t);
      sword(g, h.x, h.y, bladeDir(k));
    }
  }
  // The cut's arc: a cream crescent from the tip back along where it has just been, thinning to nothing.
  function bladeTrail(g, t) {
    // Only from where the cut starts: the wind-up before it would fold the crescent.
    const cut = [T.CUT, ...T.BLOCK].find((x) => t >= x - 80 && t < x + 170);
    if (!cut) return;
    const tips = [];
    for (let j = 0; j <= 18 && t - j * 4 >= cut - 88; j++) {
      const k = kalAt(t - j * 4);
      if (k?.hold !== 'katana') break;
      const h = handIn(k, BUFF);
      const a = bladeDir(k);
      const at = (d) => [h.x + Math.cos(a) * d, h.y + Math.sin(a) * d];
      tips.push([at(BLADE), at(BLADE - 13 * (1 - j / 18))]);
    }
    if (tips.length < 3) return;
    g.fillStyle = 'rgba(255,241,200,.42)';
    g.beginPath();
    g.moveTo(...tips[0][0]);
    for (const [p] of tips) g.lineTo(...p);
    for (const [, p] of tips.reverse()) g.lineTo(...p);
    g.closePath();
    g.fill();
  }
  function drawYou(g, t) {
    if (!youO) return;
    // The rifle's own laser stops on his back.
    const aimed = t >= T.RIFLE[0] && t < T.PUTAWAY[1];
    g.save();
    if (aimed) {
      g.beginPath();
      g.rect(YLIP - 400, rim - 300, kalAt(t).x - 6 - YLIP + 400, 400);
      g.clip();
    }
    person(g, { ...youO, id: 9002 }, youAt, t, worldT(t));
    g.restore();
  }
  // The hook on its way: from the rod's tip, up a long slow arc that homes on his sash as he jumps back, the line paying out slack behind it;
  // bitten, taut to him until he cuts it.
  function hookAt(t) {
    const from = rodTip(T.HOOKFIRE);
    const to = worldOf(kalAt(Math.min(t, T.HOOKBITE)), SASH);
    const u = 1 - (1 - span(t, T.HOOKFIRE, T.HOOKBITE)) ** 1.6;
    return { x: mix(from.x, to.x, u), y: mix(from.y, to.y, u) - Math.sin(PI * u) * 46, u };
  }
  function drawHookLine(g, t) {
    if (t < T.HOOKFIRE || t >= T.CUT) return;
    const a = rodTip(t);
    const bit = t >= T.HOOKBITE;
    const b = bit ? worldOf(kalAt(t), SASH) : hookAt(t);
    const sag = bit ? 10 * (1 - span(t, T.HOOKBITE, KA)) : 30 * (1 - b.u) + Math.sin(t / 60) * 6 * (1 - b.u);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
    for (const [c, w] of [[INK, 2.6], ['#dfe6ee', 1.1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    }
    if (bit) return;
    const n = hookAt(Math.min(T.HOOKBITE, t + 30));
    g.save();
    g.translate(b.x, b.y);
    g.rotate(Math.atan2(n.y - b.y, n.x - b.x));
    Fx.drawHook(g, { f: 1 }, 0, 3, null);
    g.restore();
  }
  // The kunai on the cliff top, thrown, stopped, and thrown back; your three rounds, each cut in two, the halves spinning off past him.
  function drawThrown(g, t) {
    if (t >= T.THROW && t < T.PLUCK[1] - 80) {
      const u = span(t, T.THROW, T.FREEZE);
      kunai(g, mix(KUNAI_FROM.x, KUNAI_AT.x, u), rim + mix(KUNAI_FROM.y, KUNAI_AT.y, u), KUNAI_A);
    }
    if (t >= tossed.from && t < catchAt) {
      const a = handIn(kalAt(tossed.from - 1), BUFF);
      const man0 = ambushAt(AMBUSH[0], 0, catchAt);
      const b = handIn({ ...man0, ...frame('dzcatch', 0.5) });
      const u = span(t, tossed.from, catchAt);
      kunai(g, mix(a.x, b.x, u), mix(a.y, b.y, u) - 4 * 0.125 * G * tossed.ms * tossed.ms * u * (1 - u), -u * TAU * 2);
    }
    T.FIRE.forEach((at, i) => {
      const b = T.BLOCK[i];
      if (t < at || t >= b + 340) return;
      const c = meets()[i];
      const m = youMuzzle(at);
      const a = Math.atan2(c.y - m.y, c.x - m.x);
      if (t < b) {
        const u = span(t, at, b);
        const [x, y] = [mix(m.x, c.x, u), mix(m.y, c.y, u)];
        g.strokeStyle = CREAM;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - Math.cos(a) * 16, y - Math.sin(a) * 16);
        g.lineTo(x, y);
        g.stroke();
        return;
      }
      const u = span(t, b, b + 340);
      g.globalAlpha = 1 - u;
      for (const side of [-1, 1]) {
        const d = a + side * 0.38;
        g.save();
        g.translate(c.x + Math.cos(d) * 150 * u, c.y + Math.sin(d) * 150 * u);
        g.rotate(t * 0.05 * side);
        outlined(g, '#d9a032', () => g.ellipse(0, 0, 2.6, 1.3, 0, 0, TAU), 0.8);
        g.restore();
      }
      g.globalAlpha = 1;
    });
  }
  function drawGuard(g, t) {
    GUARD.forEach((m, i) => {
      const land = T.MEN[i];
      if (t < land - SWING_MS) return;
      // The rope under their hands; let go, it whips back up to its hook and is gone.
      const back = span(t, land, land + 280);
      if (back < 1) {
        const w = swingOf(m, i, Math.min(t, land));
        g.globalAlpha = Math.min(span(t, land - SWING_MS, land - SWING_MS + 140), 1 - back);
        rope(g, w.anchor, { x: mix(w.grip.x, w.anchor.x, easeOut(back)), y: mix(w.grip.y, w.anchor.y, easeOut(back)) });
        g.globalAlpha = 1;
      }
      const s = person(g, man(m.hero, 10 + i), (u) => guardAt(m, i, u), t);
      if (s) drawBlade(g, s);
    });
  }
  function drawParts(g) {
    for (const p of parts) {
      const a = Math.min(1, p.life / (p.max * 0.5));
      g.save();
      g.translate(p.x, p.y);
      if (p.k === 'smoke' || p.k === 'dust') {
        g.globalAlpha = a * (p.k === 'smoke' ? 0.8 : 0.34);
        g.scale(p.s, p.s * (p.k === 'dust' ? 0.5 : 1));
        stamp(g, p.k === 'smoke' ? SMOKE() : DUST());
      } else if (p.k === 'spark') {
        g.globalAlpha = a;
        g.strokeStyle = CREAM;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-p.vx * 14, -p.vy * 14);
        g.stroke();
      } else {
        g.globalAlpha = a;
        g.rotate(p.rot);
        g.fillStyle = p.c;
        if (p.k === 'leaf') {
          // A pointed leaf, its width turning over as it tumbles.
          const l = p.s * 1.5;
          const wd = p.s * 0.7 * (0.25 + 0.75 * Math.abs(Math.cos(p.rot * 2.3 + p.wob)));
          g.beginPath();
          g.moveTo(-l, 0);
          g.quadraticCurveTo(0, -wd, l, 0);
          g.quadraticCurveTo(0, wd, -l, 0);
          g.fill();
        } else g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
      }
      g.restore();
    }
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
      g.strokeStyle = `rgba(${r.c},${(1 - u) * 0.42})`;
      g.lineWidth = r.w * (1 - u * 0.6);
      g.beginPath();
      g.ellipse(r.x, r.y, rad, rad * r.sq, 0, 0, TAU);
      g.stroke();
    }
  }
  // Wind past the two of you as you fall: thin streaks going up, shorter in the slow part.
  function speedLines(g, t) {
    if (t < S + 300 || t >= T.LANDY - 60) return;
    // Thin mist going up past the lens.
    const a = 0.16 * span(t, S + 300, S + 700) * (1 - span(t, T.LANDY - 260, T.LANDY - 60));
    for (let i = 0; i < 6; i++) {
      g.save();
      g.globalAlpha = a;
      g.translate(cam.x + ((i * 263) % 900 - 450) / cam.z, cam.y + (420 - ((i * 157 + t * 0.62) % 840)) / cam.z);
      g.scale((11 + (i % 3) * 4) / cam.z, (1.6 + (i % 2)) / cam.z);
      stamp(g, puffSprite('mist', '238,206,198'));
      g.restore();
    }
    const len = 12 + 60 * rateOf(t);
    g.strokeStyle = 'rgba(240,226,220,.16)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 20; i++) {
      const x = cam.x + (((i * 137) % 900) - 450) / cam.z;
      const y = cam.y + (300 - ((i * 91 + t * 0.9) % 600)) / cam.z;
      g.moveTo(x, y);
      g.lineTo(x, y + len / cam.z);
    }
    g.stroke();
  }
  // Time stopped: the world goes grey and a little darker; he stays in colour, the only thing moving. A blend, not a filter.
  // A pale flash as time comes back and on each hit: in the picture, so the bars stay black.
  function drawFlash(g, t) {
    let a = t >= T.RESUME ? 0.3 * (1 - span(t, T.RESUME, T.RESUME + 260)) : 0;
    for (const h of STOPS) if (t >= h) a = Math.max(a, 0.08 * (1 - span(t, h, h + 90)));
    if (a <= 0) return;
    g.globalAlpha = a;
    g.fillStyle = '#fff6dc';
    g.fillRect(cam.x - 1400 / cam.z, cam.y - 1000 / cam.z, 2800 / cam.z, 2000 / cam.z);
    g.globalAlpha = 1;
  }
  function greyOut(g, t) {
    const a = easeOut(span(t, T.FREEZE, T.FREEZE + 220)) * (1 - span(t, T.RESUME, T.RESUME + 140));
    if (a <= 0) return;
    g.save();
    for (const [op, alpha, c] of [['saturation', 0.85, '#808080'], ['source-over', 0.22, '#0a1024']]) {
      g.globalCompositeOperation = op;
      g.globalAlpha = alpha * a;
      g.fillStyle = c;
      g.fillRect(cam.x - 1400 / cam.z, cam.y - 1000 / cam.z, 2800 / cam.z, 2000 / cam.z);
    }
    g.restore();
  }

  return {
    tick(now) {
      // Dev: `&duel=ms` starts that far into the story, `&hold` keeps it there.
      const from = dev?.has('duel') ? realAt(Number(dev.get('duel'))) - off : 0;
      start ??= now - from;
      if (from && dev.has('hold')) start = now - from;
      if (rim === null) return;
      const t0 = lastNow === null ? null : tauOf(lastNow);
      lastNow = now;
      const t = tauOf(now);
      seeking = t0 === null;
      sounds(t);
      seeking = false;
      const dt = t0 === null ? 0 : Math.max(0, Math.min(50, t - t0));
      if (t >= T.FREEZE && t < T.RESUME) return;
      if (!skipped) blowLeaves(t, dt);
      tickParts(dt);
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
      if (start === null || rim === null) return;
      const t = tauOf(now);
      if (t >= T.BACK[1]) return;
      const v = cam.view;
      // The warm arena, fading back to the fight's own sky while the camera's low on the towers after the landings.
      const warm = 1 - ease(span(t, T.LANDK, T.LANDK + COOL));
      if (warm > 0 && warmArena) {
        g.globalAlpha = warm;
        g.drawImage(warmArena, v.l - SHAKE_ROOM, v.t - SHAKE_ROOM, v.w + SHAKE_ROOM * 2, v.h + SHAKE_ROOM * 2);
        g.globalAlpha = 1;
      }
      if (t >= T.LANDK + COOL) return;
      // Left of the arena's picture, under the cliff top: more of the wall, dark, the mist rising up its foot.
      const x1 = v.l - SHAKE_ROOM + 1;
      g.fillStyle = '#0e1220';
      g.fillRect(XL - 40, v.t - 13, x1 - XL + 40, H + 60 - v.t);
      mistFill ??= (() => {
        const f = g.createLinearGradient(0, 360, 0, H);
        f.addColorStop(0, 'rgba(206,190,184,0)');
        f.addColorStop(1, 'rgba(206,190,184,.5)');
        return f;
      })();
      g.fillStyle = mistFill;
      g.fillRect(XL - 40, 360, x1 - XL + 40, H - 340);
      g.drawImage(cliff.c, cliff.l, cliff.top, cliff.w, cliff.h);
      if (t < S + 900) {
        drawBirds(g, worldT(t));
        drawBanners(g, rim, worldT(t));
      }
      // Eyes in the wood behind you, one pair after another; shut at the twig.
      if (t > T.TWIG - 2700 && t < T.TWIG + 120) drawEyes(g, rim, (i) => span(t, T.TWIG - 2600 + i * 520, T.TWIG - 2420 + i * 520) * (1 - span(t, T.TWIG - 40 + i * 20, T.TWIG + 40 + i * 20)));
    },
    hero(g, o, id, now) {
      if (id === you) youO = { ...o };
      if (start === null) return id === you || id === boss;
      const t = tauOf(now);
      return (id === you || id === boss) && t < T.DONE;
    },
    front(g, now) {
      if (start === null || rim === null) return;
      const t = tauOf(now);
      if (t >= T.DONE) return;
      const stopped = t >= T.FREEZE && t < T.RESUME + 140;
      if (t < T.MEN[0]) drawAmbush(g, t);
      drawYou(g, t);
      if (t >= S) speedLines(g, t);
      if (stopped) {
        drawThrown(g, t);
        drawParts(g);
        greyOut(g, t);
      }
      if (t >= T.MEN[0] - SWING_MS) drawGuard(g, t);
      drawKalpe(g, t);
      if (!stopped) {
        drawHookLine(g, t);
        drawThrown(g, t);
        drawParts(g);
      }
      drawRings(g, t);
      if (t < S + 900 && !stopped) drawLamplight(g, rim, t);
      if (t < T.A1 && !met) drawNear(g, rim, cam.x);
      drawFlash(g, t);
    },
    camera(now, view) {
      // The cliff top sits just above the arena's picture, whatever the screen's height.
      rim ??= Math.min(view.t, -80) - 190;
      const key = `${view.l}|${view.t}|${view.w}|${view.h}`;
      if (key !== cliffKey) {
        cliffKey = key;
        // Sharp enough for the talk up there; phones get less, it's a big picture.
        const q = PHONE ? 1.3 : Math.min(2.2, Math.max(1.9, (globalThis.devicePixelRatio || 1) * 1.6));
        cliff = bakeCliff(view, q, rim);
        // The arena under the same sky, drawn over the fight's own picture until you've both landed.
        setRigSky((g) => dawnFill(g, rim));
        try {
          warmArena = bakeArena(view, PHONE ? 1 : 1.5, RIG);
        } finally {
          setRigSky(null);
        }
      }
      const room = { west: Math.max(0, view.l - XL - 20), high: Math.max(0, view.t - (rim - 400)) };
      cam.view = view;
      const t = start === null ? (met ? MET_FROM : 0) : tauOf(now);
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, roll: 0 };
      if (t >= T.BACK[1]) return (cam = { ...home, view }), null;
      const to = shotAt(t);
      const c = spring(to, to.tau, camNow === null ? 0 : now - camNow);
      camNow = now;
      const u = ease(span(t, ...T.BACK));
      const h = handheld(now, (to.hand ?? 0) * (1 - u));
      cam = { x: mix(c.x, home.x, u) + h.x, y: mix(c.y, home.y, u) + h.y, z: mix(c.z, 1, u), roll: c.roll * (1 - u), view };
      return { x: cam.x, y: cam.y, z: cam.z, roll: cam.roll, ...room };
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, T.BARS));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    // The lens (a dawn grade, the corners down, a little grain); the talk; black at the start.
    over(g, now, v) {
      if (start === null) return;
      const t = tauOf(now);
      const on = 1 - span(t, ...T.BACK);
      if (on > 0) drawLens(g, v, now, { grade: '#f3e2dc', gradeA: 0.55 * on, vignette: 0.85 * on, grain: 0.05 * on });
      const full = (c, a) => {
        if (a <= 0) return;
        g.globalAlpha = a;
        g.fillStyle = c;
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      };
      // Up from black slowly, you already walking (Adrian, Nov 15).
      full('#000', met ? 0 : 1 - ease(span(t, 0, 1500)));
      for (const l of TALK) drawSubtitle(g, v, l.who === 'you' ? name : 'Kalpe', l.text, t - l.at, l.show);
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}
// The moments, for the dev stills (`&duel=`).
export { T as DUEL_TIMES };
