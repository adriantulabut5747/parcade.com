// The Sniper, reworked (Adrian, Nov 15; sheet https://claude.ai/artifact/2yKFgXdJGEjPpmcM3JU2A7): a big round head under the beret, black
// limbs, mitten hands, the Thicker body. Every pose is built from joints (two-bone reach for arms and legs), baked once into three sprites
// (body, gun arm, head) with a thick outer outline, and stamped. Squash, stretch, flips, the head's lag, afterimages and flashes are live.
// Timings, effects and the new faces are mine, unconfirmed. Facing right, feet at 0, y down, game pixels.
import { drawGun, sprite } from './heroes.js';
import { ARC, FLAME, LASER, MINIGUN, PISTOL, RIFLE, ROCKET, SHOTGUN, SNIPER_GUN } from './sim.js';
import { castProp, castState } from './casts.js';
import * as WR from './wardrobe.js';

export const TAU = Math.PI * 2;
export const PI = Math.PI;
export const INK = '#0b0a0a';
const LIMB = '#1d1b1a';
const LIMB_FAR = '#0c0b0b';
export const GOLD = '#ffd35c';
export const CREAM = '#fff1b8';
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const win = (t, a, b, e) => smooth(clamp((t - a) / e, 0, 1)) * (1 - smooth(clamp((t - b) / e, 0, 1)));

// The Thicker body (Adrian picked it, Nov 15). Ken and Emman wear it too (ken.js, emman.js).
export const O = {
  hipH: 16.5, thigh: 8.5, shin: 8, ankleH: 2.4, torso: 14, headRx: 12.6, headRy: 12, upper: 8.5, fore: 8,
  limbW: 3.8, top: 5, bot: 6.8, handR: 3.4, boot: [9.6, 5.2],
  // The run is a sprint (Nov 27, Adrian: every move more real): a forward lean, a longer stride, the heel kicked up behind (kick) and
  // the knee driven through. Mine.
  gait: { run: { S: 24, D: 0.35, lift: 10, kick: 5, bob: 2.2, lean: 0.34, v: 195 }, walk: { S: 15, D: 0.6, lift: 3.5, kick: 0, bob: 1.3, lean: 0.06, v: 75 } },
};
const HIPJ = [[1.2, -1], [-1.8, -1.5]];
const LEG = O.thigh + O.shin;
// The low hold at the hip: a near hand with no gun in it, and films' own things (a drum gun, a hammer).
const GRIP = [7.4, -16.6];
// The fight's hold (Adrian, Dec 14: the gun sat below the waist; hold it as in Area 4's walk up to the Boss and Area 3's "Hands up."): up at
// the shoulder. Dec 14, later (Adrian: "it should look like he is holding it"): each gun by its own grip. at: the gun's origin from the near
// shoulder; grip: the near fist on it, in the gun's units (heroes.js `drawGun`); fore: the far hand under it, within the arm's reach.
const AIM_HOLD = {
  [PISTOL]: { at: [4.2, -1.2], grip: [9.2, 4.2] },
  [SNIPER_GUN]: { at: [2, 0.6], grip: [5.8, 4], fore: [15.2, 4] },
  [RIFLE]: { at: [-0.5, 0.6], grip: [10.8, 6], fore: [17.2, 4.4] },
  [SHOTGUN]: { at: [-2.5, 0.6], grip: [7.8, 4.4], fore: [19, 5.6] },
  [ROCKET]: { at: [-2, 0.6], grip: [8, 7.4], fore: [17.5, 6.4] },
  [MINIGUN]: { at: [-1, 0.6], grip: [3.6, 6.6], fore: [17.4, 5.4] },
  [FLAME]: { at: [-1, 0.6], grip: [6.8, 4.6], fore: [17.6, 3.4] },
  [LASER]: { at: [-1, 0.6], grip: [7, 6], fore: [17.6, 4.4] },
  [ARC]: { at: [-1, 0.6], grip: [4.8, 6], fore: [17.6, 3.6] },
  // The crate guns (Dec 14, guns.js): Carbine, Battle rifle, Sawn-off, Pump gun, Drum gun, Belt gun; the Crescent held in one hand.
  11: { at: [0, 0.6], grip: [9.6, 5], fore: [17.6, 4.4] },
  12: { at: [-1.5, 0.6], grip: [11, 5.6], fore: [18.4, 4] },
  13: { at: [1, 0.6], grip: [6.6, 5], fore: [13.6, 5.2] },
  14: { at: [-2.5, 0.6], grip: [7.2, 5], fore: [19.6, 4.6] },
  15: { at: [-1.5, 0.6], grip: [6.2, 5.2], fore: [17.8, 5] },
  16: { at: [-2, 0.6], grip: [7.2, 5.4], fore: [18.6, 3.6] },
  17: { at: [5.5, 3.5], grip: [9, 0] },
};
const holdOf = (o, held) => (!held ? '' : AIM_HOLD[o.gun] ? o.gun : PISTOL);
// A shot's kick (Adrian, Dec 14), by gun: back (px, into the shoulder), up (the muzzle's rise, radians), body (the whole of him rocked back
// on his heels, radians), tau (ms: how slowly it settles). Looks only; the rules' own push is sim.js `recoil`.
const RECOIL = {
  [PISTOL]: { back: 3.4, up: 0.24, body: 0.03, tau: 55 },
  [SNIPER_GUN]: { back: 6, up: 0.14, body: 0.05, tau: 110 },
  [RIFLE]: { back: 2.6, up: 0.07, body: 0.02, tau: 45 },
  [SHOTGUN]: { back: 6, up: 0.16, body: 0.13, tau: 95 },
  [ROCKET]: { back: 5, up: 0.1, body: 0.15, tau: 130 },
  [MINIGUN]: { back: 1.8, up: 0.03, body: 0.025, tau: 40 },
  [FLAME]: { back: 0.9, up: 0.012, body: 0.01, tau: 60 },
  [LASER]: { back: 4, up: 0.09, body: 0.07, tau: 100 },
  [ARC]: { back: 3.4, up: 0.1, body: 0.05, tau: 85 },
  11: { back: 2.2, up: 0.06, body: 0.015, tau: 40 },
  12: { back: 4.2, up: 0.12, body: 0.05, tau: 80 },
  13: { back: 5.4, up: 0.24, body: 0.12, tau: 90 },
  14: { back: 5.6, up: 0.15, body: 0.11, tau: 95 },
  15: { back: 2, up: 0.05, body: 0.025, tau: 42 },
  16: { back: 2.4, up: 0.04, body: 0.035, tau: 50 },
  17: { back: -2.4, up: -0.18, body: 0.04, tau: 90 },
};
const KICK_MS = 25;
// How much of the kick is on, ms after the shot: from k0 (what was left of the last one) to all of it in KICK_MS, then back down, a hair
// past level, and still.
const kickAt = (ms, tau, k0 = 0) => (ms < 0 || ms > tau * 6 + KICK_MS ? 0 : ms < KICK_MS ? lerp(k0, 1, ms / KICK_MS) : Math.exp(-(ms - KICK_MS) / tau) * Math.cos(((ms - KICK_MS) / tau) * 1.1));
// How far over the rules' line (sim.js `muzzleY`) that puts the barrel; fx.js starts the rounds there and brings them down to it.
export const AIM_LIFT = 11;
const GRIP_IN_GUN = [7.4, 0.4];

const gaitOf = (name) => {
  const g = O.gait[name];
  return { ...g, T: g.S / (g.v * g.D), walk: name === 'walk' };
};
const RUN = gaitOf('run');
const WALK = gaitOf('walk');
// One step's length on the ground, so the feet never skate: the run's phase comes from how far he's gone.
export const STRIDE = { run: RUN.v * RUN.T, walk: WALK.v * WALK.T };
// The walk's pose d units along (films that turn his head or move his hands as he walks).
export const walkPose = (d) => locoPose(WALK, (((d / WALK.v) % WALK.T) + WALK.T) % WALK.T);
export const runPose = (d) => locoPose(RUN, (((d / RUN.v) % RUN.T) + RUN.T) % RUN.T);

// One foot of a gait cycle: planted, the heel peels up on the toe, then swung to the next plant.
function footLoco(G, t, i) {
  const q = t / G.T + i * 0.5;
  const k = Math.floor(q);
  const u = q - k;
  const px = (kk) => G.v * (kk - i * 0.5 + G.D / 2) * G.T;
  const ax = px(k);
  const d = O.boot[0] * 0.55;
  const PEEL = 0.5;
  if (u < G.D) {
    const pk = clamp((u - (G.D - 0.14)) / 0.14, 0, 1);
    if (!pk) return { x: ax, y: 0, ang: 0, st: true };
    const a = PEEL * smooth(pk);
    return { x: ax + d - d * Math.cos(a), y: -d * Math.sin(a), ang: a, st: true };
  }
  const s = (u - G.D) / (1 - G.D);
  const x = lerp(ax, px(k + 1), smooth(s));
  // The heel kicks up behind early in the swing, then the knee drives the foot through.
  const y = Math.min(-G.lift * Math.sin(PI * s) - G.kick * Math.sin(PI * clamp(s * 1.8, 0, 1)), -0.5);
  const left = 1 - smooth(Math.min(1, s * 4));
  return { x: x + (d - d * Math.cos(PEEL)) * left, y: y - d * Math.sin(PEEL) * left, ang: 1.2 * Math.sin(PI * s) * (0.55 - s) + PEEL * left, st: false };
}
// A gait at time t, moved so the hips sit at x 0.
function locoPose(G, t) {
  const feet = [footLoco(G, t, 0), footLoco(G, t, 1)];
  const hx = G.v * t;
  const p = t / G.T;
  const c = Math.cos(4 * PI * (p - G.D / 2));
  let hy = -O.hipH + (G.walk ? -G.bob * c : G.bob * c);
  const L = LEG * 0.98;
  feet.forEach((f, i) => {
    if (!f.st) return;
    const dx = f.x - hx - HIPJ[i][0];
    hy = Math.max(hy, f.y - O.ankleH - HIPJ[i][1] - Math.sqrt(Math.max(0, L * L - dx * dx)));
  });
  const sw = Math.sin(2 * PI * (p - G.D / 2));
  const arms = G.walk ? [[0.06 + sw * 0.42, 0.86], [0.06 - sw * 0.42, 0.86]] : [[0.35 + sw * 0.95, 0.66], [0.35 - sw * 0.95, 0.66]];
  const pist = G.walk ? [0.32 + sw * 0.12, 0.84, 0.8] : [0.8 + sw * 0.15, 0.66, 0.3];
  // On the run the gun hand rides the stride, forward and up with the drive, a touch of tilt (Nov 27); walking it stays steady.
  const run = !G.walk;
  return { hx: 0, hy, feet: feet.map((f) => ({ ...f, x: f.x - hx })), arms, pist, lean: G.lean, vx: G.v, face: G.walk ? 'calm' : 'focus', gunBob: run ? [sw * 1.1, -Math.abs(sw) * 0.8] : null, gunTilt: run ? -sw * 0.05 : 0 };
}
const mixRel = (A, B, k) => A.map((p, i) => [lerp(p[0], B[i][0], k), lerp(p[1], B[i][1], k)]);
const mix3 = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
export const stand = (br = 0) => ({
  hx: 0, hy: -O.hipH + 0.6 + br * 0.5, feet: [{ x: 4, y: 0, ang: 0, st: true }, { x: -3, y: 0, ang: 0, st: true }],
  lean: 0.02 + br * 0.01, arms: [[0.14 + br * 0.03, 0.84], [-0.04 - br * 0.03, 0.84]], pist: [0.32 + br * 0.03, 0.84, 0.85], vx: 0, face: 'calm', tilt: 0,
});
const airFeet = (hy, rel, ang = [0.3, 0.4]) => rel.map((r, i) => ({ x: r[0], y: hy + r[1] + O.ankleH, ang: ang[i], st: false }));

// In the air: m 0 rising, 1 falling; tuck 0-1 pulls into the front flip's ball.
const RISE = [[LEG * 0.38, LEG * 0.55], [-LEG * 0.28, LEG * 0.82]];
const FALL = [[LEG * 0.22, LEG * 0.9], [-LEG * 0.12, LEG * 0.92]];
const TUCK = [[LEG * 0.5, LEG * 0.3], [LEG * 0.2, LEG * 0.42]];
const AIR_ARMS = { rise: [[2.3, 0.85], [1.2, 0.85]], tuck: [[0.9, 0.62], [0.7, 0.62]], fall: [[1.5, 0.9], [2.1, 0.9]] };
const AIR_GUN = { rise: [1.35, 0.82, 0.05], tuck: [1.0, 0.65, 0.3], fall: [1.25, 0.85, 0.15] };
export function airPose(m, tuck) {
  const hy = -O.hipH;
  const rel = mixRel(mixRel(RISE, FALL, m), TUCK, tuck);
  return {
    hx: 0, hy, feet: airFeet(hy, rel, m > 0.6 && !tuck ? [-0.15, -0.1] : [0.35, 0.5]),
    arms: mixRel(mixRel(AIR_ARMS.rise, AIR_ARMS.fall, m), AIR_ARMS.tuck, tuck), pist: mix3(mix3(AIR_GUN.rise, AIR_GUN.fall, m), AIR_GUN.tuck, tuck),
    lean: 0.08, vx: 9, air: true, face: tuck > 0.5 ? 'surprised' : 'focus',
  };
}
// Landing, by how hard he came down (Nov 27): 0 a short drop or landing on the run, a small give; 1 a full jump; 2 a big fall, deep
// knees, the free hand down to the floor. Down fast, up slower. u 0-1 through it. Mine.
export const LAND_MS = [110, 200, 320];
// The second jump (Nov 27, Adrian: the front flip was unrealistic): no flip. He gathers, knees up and arms back, then drives off
// nothing as off a stair: the lead knee up, the back leg kicked straight down through the toes, the free arm thrown up; then the legs
// come under him for the rise. u 0-1. Mine.
export const DJ_MS = 380;
function jump2Pose(u) {
  const A = airPose(0.3, 0);
  const K = [
    [0, [[LEG * 0.5, LEG * 0.35], [LEG * 0.25, LEG * 0.45]], [0.5, 0.6], [-0.5, 0.85], 0.14],
    [0.3, [[LEG * 0.55, LEG * 0.2], [-LEG * 0.2, LEG * 0.98]], [0.3, 1.25], [2.6, 0.92], -0.05],
    [0.6, [[LEG * 0.32, LEG * 0.68], [-LEG * 0.1, LEG * 0.96]], [0.5, 1.1], [2.7, 0.9], 0],
    [1, mixRel(RISE, FALL, 0.3), [0.35, 0.5], A.arms[1], A.lean],
  ];
  let i = 0;
  while (i < K.length - 2 && u > K[i + 1][0]) i++;
  const [a, b] = [K[i], K[i + 1]];
  const k = smooth(clamp((u - a[0]) / (b[0] - a[0]), 0, 1));
  A.feet = airFeet(A.hy, mixRel(a[1], b[1], k), mix3(a[2], b[2], k));
  A.arms = [A.arms[0], [lerp(a[3][0], b[3][0], k), lerp(a[3][1], b[3][1], k)]];
  A.lean = lerp(a[4], b[4], k);
  A.face = u < 0.7 ? 'grit' : 'focus';
  A.hands = ['fist', u > 0.2 && u < 0.7 ? 'open' : 'fist'];
  return A;
}
function landPose(lv, u) {
  const dip = u < 0.3 ? smooth(u / 0.3) : 1 - smooth((u - 0.3) / 0.7);
  const deep = [0.14, 0.3, 0.5][lv] * O.hipH * dip;
  return {
    hx: 0, hy: -O.hipH + deep, feet: [{ x: 4 + lv * 2, y: 0, ang: 0, st: true }, { x: -4 - lv * 1.5, y: 0, ang: 0, st: true }],
    arms: [[0.8, 0.8], lv === 2 ? [lerp(0.6, 0.3, dip), lerp(0.8, 1.0, dip)] : [0.45 + dip * 0.4, 0.8]], pist: [0.9, 0.8, 0.3],
    lean: 0.14 + dip * (0.08 + lv * 0.13), vx: 0, face: lv ? 'grit' : 'focus', hands: ['fist', lv === 2 ? 'open' : 'fist'],
  };
}
// Leaving the floor (Nov 27): the legs driving straight through the toes, the arms swung up; k 0-1 eases into the rise. Mine.
export const LAUNCH_MS = 110;
function launchPose(k) {
  const A = airPose(0, 0);
  const ext = airFeet(A.hy, [[LEG * 0.08, LEG * 0.97], [-LEG * 0.12, LEG * 0.95]], [1.1, 1.2]);
  A.feet = A.feet.map((f, i) => ({ x: lerp(ext[i].x, f.x, k), y: lerp(ext[i].y, f.y, k), ang: lerp(ext[i].ang, f.ang, k), st: false }));
  A.lean = lerp(0.2, A.lean, k);
  A.arms = mixRel([[2.6, 0.9], [2.2, 0.9]], A.arms, k);
  A.face = 'grit';
  return A;
}
// Idle, 8 s round: breathing, a weight shift, a tug at the beret with the free hand, a look over the shoulder.
function idlePose(t) {
  const br = Math.sin(t * 2.6);
  const P = stand(br);
  const tug = win(t, 2.4, 3.8, 0.35);
  const look = win(t, 5.0, 6.6, 0.25);
  P.hx = Math.sin(t * 0.7) * 0.8;
  P.arms[1] = [lerp(P.arms[1][0], 2.75, tug), lerp(0.84, 0.66, tug)];
  P.tilt = Math.sin(t * 0.9) * 0.05 + tug * 0.1 - look * 0.06;
  P.look = look * (t < 5.8 ? -1 : 0.6);
  P.face = tug > 0.5 ? 'focus' : 'calm';
  P.hands = ['fist', tug > 0.3 ? 'open' : 'fist'];
  return P;
}
// Pulling up from a run (Nov 27): the front heel dug in ahead, the chest back over the hips, the free hand out, sliding; then the weight
// rocks forward over the front foot and he settles standing. u 0-1 from the plant to standing. Mine.
export const BRAKE_MS = 420;
function brakePose(u) {
  const P = stand();
  const dig = 1 - smooth(clamp((u - 0.45) / 0.55, 0, 1));
  const over = win(u, 0.5, 0.85, 0.2);
  P.hy = lerp(-O.hipH + 0.6, -O.hipH * 0.72, dig);
  P.lean = lerp(0.02, -0.42, dig) + over * 0.2;
  P.feet = [{ x: lerp(4, 13, dig), y: 0, ang: lerp(0, -0.45, dig), st: dig < 0.2 }, { x: lerp(-3, -5, dig), y: 0, ang: lerp(0, 0.3, dig), st: dig < 0.2 }];
  P.arms = [P.arms[0], [lerp(-0.04, 1.2, dig) + over * 0.3, 0.86]];
  P.face = dig > 0.3 ? 'grit' : 'focus';
  P.hands = ['fist', dig > 0.3 ? 'open' : 'fist'];
  return P;
}
// Turning round on the run (Nov 27): two frames still facing the old way, heel dug in against the run (drawn turned back, `mirror`), then
// facing the new way, low, the back leg driving off. i 0-5. Mine.
export const TURN_MS = 260;
function turnPose(i) {
  if (i < 2) return { ...brakePose(0.05 + i * 0.12), mirror: true };
  const k = (i - 2) / 3;
  return {
    hx: 0, hy: -O.hipH * lerp(0.74, 0.88, k), feet: [{ x: 5, y: 0, ang: 0, st: false }, { x: lerp(-12, -8, k), y: 0, ang: 0.35, st: false }],
    arms: [[0.9, 0.8], [lerp(-0.8, -0.3, k), 0.86]], pist: [0.9, 0.8, 0.3], lean: lerp(0.42, 0.26, k), vx: 0, face: 'grit',
  };
}
// Getting going from a stand (Nov 27): the run's legs, but low and leaning hard into the first strides, the arms driving. Mine.
export const DRIVE_MS = 280;
function drivePose(i) {
  const P = locoPose(RUN, (i / 12) * RUN.T);
  P.lean += 0.22;
  P.hy += 1.5;
  P.arms = P.arms.map(([a, l]) => [0.35 + (a - 0.35) * 1.25, l]);
  P.face = 'grit';
  return P;
}
// A dash in the air (Nov 27, Adrian: not like Superman, real): a fast tucked front flip through the dash, about the hips, opening out to
// fall. u 0-1 through it. Mine.
export const AIR_FLIP_MS = 300;
export function airDashPose(u) {
  const P = airPose(lerp(0.3, 1, u), win(u, 0, 0.62, 0.2));
  P.lean = 0.3 * (1 - u) + 0.08 * u;
  P.face = 'grit';
  return P;
}
// The dash is a dive to the floor and a front handspring out of it (Adrian, Nov 27: "dives on the floor, then a flip or safety roll, as
// realistic as possible"; shown a tight roll, an open shoulder roll, a slide and a handspring, he picked the handspring. The rolls read
// as a rolling head: his head is as big as his torso.)
// - The dive, on the clock (the dash's 8 steps): push off the front foot, fly a low arc with the legs trailing and toes pointed, pitch
//   nose-down, the free hand to the floor. A dash in the air is a tucked front flip instead (`airDashPose`, Nov 27: he called the held
//   dive Superman); off a ledge mid-dive, he rights himself.
// - The handspring, on the turn itself: both hands down, arms straight, up through a handstand with the head forward between the arms,
//   a push off the hands, a short flight, down on his feet. The turn grows with the ground he covers over SPRING_LEVER (shoulders to
//   hands), never slower than ROLL_MIN_V, so the hands never skate.
// - The landing, on the clock: up into the run.
// Only a look: a jump, a turn, a hit or a ledge ends it and he rights himself. Each key: its place (ms, or the turn), the body's turn
// (th, about the hips), air under his lowest point (up), and the pose before the turn: hip height, lean, feet [x, y, ang], far arm
// [a, l], gun arm [a, l, gun turn], neck, head tilt, face, free hand. Every number mine.
const DIVE_MS = 230;
const SPRING_LEVER = 14;
const ROLL_MIN_V = 140;
const HANDS = [1.45, 0, -16, 0.45, [-2, -3, 1.3], [-5.5, -4, 1.4], [1.5, 0.9], [2.5, 0.45, -1.5], -0.2, -0.3, 'grit', 'open'];
const TOUCH = [TAU, 0, -11, 0.5, [5, 0, 0], [-4, 0, 0.5], [1.6, 0.85], [1.4, 0.85, 0.1], 0.3, 0.05, 'grit', 'open'];
const DIVE_K = [
  // The push: low off the front foot, the back leg straight behind, both hands thrown forward.
  [0, 0.3, 0, -12, 0.65, [7, 0, 0], [-14, -1.5, 0.8], [1.9, 0.95], [1.7, 0.92, -0.2], 0.2, 0, 'grit', 'open'],
  // Off the floor and stretched out: one line from the pointed toes to the hands.
  [70, 0.75, 7, -16.5, 0.5, [-6, 0.2, 1.4], [-9.5, -0.6, 1.45], [2.2, 0.98], [2.1, 0.96, -1.0], 0.1, -0.3, 'grit', 'open'],
  // The top of the arc, the arms reaching on and down, the gun coming in.
  [140, 1.0, 14, -16.5, 0.5, [-6, 0.2, 1.4], [-9.5, -0.6, 1.45], [1.9, 0.98], [2.3, 0.55, -1.4], -0.1, -0.4, 'grit', 'open'],
  // Coming down nose first, eyes on the spot, the hips piking a little.
  [190, 1.3, 7, -16, 0.45, [-4, -1, 1.4], [-7.5, -2, 1.45], [1.55, 0.97], [2.5, 0.45, -1.5], -0.3, -0.45, 'grit', 'open'],
  // The free hand on the floor, the hips still high.
  [DIVE_MS, ...HANDS],
];
const SPRING_K = [
  [1.0, ...HANDS],
  [1.45, ...HANDS],
  // Both hands down, arms straight, the legs coming up behind.
  [2.0, 2.0, 0, -16, 0.1, [-2, 0.5, 1.4], [-5, 0, 1.45], [2.0, 1.0], [2.0, 1.0, -2.0], -0.8, -0.7, 'grit', 'open'],
  // The handstand: long and arched, the head forward between the arms, clear of the floor.
  [3.14, 3.14, 0, -16.5, -0.25, [-2, 0.5, 1.4], [-5, 0, 1.45], [3.0, 1.0], [3.0, 1.0, -3.0], -1.6, -1.1, 'grit', 'open'],
  // The push off the hands: up into a short flight, the legs coming over.
  [4.6, 4.6, 12, -16.5, -0.35, [-3, 0.5, 1.4], [-4, 0.3, 1.4], [3.3, 0.95], [3.2, 0.95, -3.0], -1.4, -0.9, 'grit', 'open'],
  // Coming down feet first, knees giving.
  [5.95, 5.95, 5, -13, 0.25, [4, -2, 0.3], [1, -1, 0.4], [2.6, 0.9], [2.2, 0.9, -0.5], 0.4, 0.1, 'focus', 'open'],
  // Down on his feet.
  [TAU, ...TOUCH],
];
const LAND_K = [
  [0, ...TOUCH],
  // Up and stepping out of it.
  [80, TAU, 0, -13.5, 0.5, [9, -2.5, -0.2], [-3, 0, 0.35], [0.9, 0.8], [1.0, 0.8, 0.3], 0.3, 0.05, 'focus', 'fist'],
  // Into the run.
  [150, TAU, 0, -15.8, 0.18, [5, 0, 0], [-6, -1, 0.3], [0.4, 0.75], [0.85, 0.7, 0.3], 0.09, 0, 'focus', 'fist'],
];
const part = (K, n, turn = false) => ({ K, n, turn, V: K.map((k) => [k[1], k[2], k[3], k[4], ...k[5], ...k[6], ...k[7], ...k[8], k[9], k[10]]) });
const DASH = [part(DIVE_K, 10), part(SPRING_K, 16, true), part(LAND_K, 5)];
const span = (P0) => [P0.K[0][0], P0.K[P0.K.length - 1][0]];
// Every number along a part's keys on a smooth curve (Catmull-Rom on the key places), so nothing stops and starts at a key.
function rollCurve(P0, x) {
  const { K, V } = P0;
  const T = K.map((k) => k[0]);
  const m = clamp(x, T[0], T[T.length - 1]);
  let i = 0;
  while (i < T.length - 2 && m > T[i + 1]) i++;
  const h = T[i + 1] - T[i];
  const s = (m - T[i]) / h;
  const tan = (j, c) => (j <= 0 || j >= T.length - 1 ? 0 : (V[j + 1][c] - V[j - 1][c]) / (T[j + 1] - T[j - 1]));
  const h00 = 2 * s ** 3 - 3 * s * s + 1, h10 = s ** 3 - 2 * s * s + s, h01 = -2 * s ** 3 + 3 * s * s, h11 = s ** 3 - s * s;
  return V[i].map((a, c) => h00 * a + h10 * h * tan(i, c) + h01 * V[i + 1][c] + h11 * h * tan(i + 1, c));
}
// The frame for a part and place along it, and the pose of frame i.
function rollFrame(p, x) {
  let base = 0;
  for (let j = 0; j < p; j++) base += DASH[j].n;
  const [a, b] = span(DASH[p]);
  return base + clamp(Math.floor(((x - a) / (b - a)) * DASH[p].n), 0, DASH[p].n - 1);
}
function dashPose(i) {
  let p = 0;
  while (i >= DASH[p].n) i -= DASH[p++].n;
  const P0 = DASH[p];
  const [a, b] = span(P0);
  const x = a + ((i + 0.5) / P0.n) * (b - a);
  const [th, , hy, lean, ax, ay, aa, bx, by, ba, fa, fl, pa, pl, pg, neck, tilt] = rollCurve(P0, x);
  const k = P0.K.reduce((q, r) => (Math.abs(r[0] - x) < Math.abs(q[0] - x) ? r : q));
  return {
    hx: 0, hy, lean, feet: [{ x: ax, y: ay, ang: aa, st: false }, { x: bx, y: by, ang: ba, st: false }], arms: [[pa, pl], [fa, fl]], pist: [pa, pl, pg],
    headA: neck, tilt, face: k[11], hands: ['grip', k[12]], vx: 20, free: true, capeA: -th,
  };
}
// Where the turned body's lowest point is, so it stays on the floor: the joints as rough circles (head, hips, shoulders, the back,
// chest, knees, hands, boots, the slung rifle's muzzle), turned th about the hips.
function rollSeat(F, th, rifle) {
  const { P, r } = F;
  const s = Math.sin(th);
  const c = Math.cos(th);
  const [px, py] = r.hip;
  let low = -1e9;
  const at = (x, y, rad) => (low = Math.max(low, py + (x - px) * s + (y - py) * c + rad));
  at(r.head[0], r.head[1], O.headRy);
  const ha = th + P.tilt + P.lean * 0.25;
  at(r.head[0] + Math.sin(ha) * 18, r.head[1] - Math.cos(ha) * 18, 2);
  at(r.hip[0], r.hip[1], O.bot - 0.5);
  at(r.sh[0], r.sh[1], O.top);
  for (const k of [0.25, 0.55, 0.85])
    for (const side of [-1, 1]) {
      const b = add(r.hip, r.R(side * O.bot, -O.torso * k));
      at(b[0], b[1], 1.5);
    }
  if (rifle) {
    const a = P.lean - 2.25;
    const bb = add(r.hip, r.R(2, -1));
    at(bb[0] + Math.cos(a) * 30, bb[1] + Math.sin(a) * 30, 1);
  }
  for (const L of r.legs) at(L.j[0], L.j[1], O.limbW * 0.6);
  for (const A of [r.nearArm, r.farArm]) at(A.e[0], A.e[1], O.handR * 0.8);
  for (const f of P.feet) {
    at(f.x - 2, f.y, 0);
    at(f.x + Math.cos(f.ang) * 5, f.y + Math.sin(f.ang) * 5 - 1, 1);
  }
  return low;
}

// A hit: the head snaps back, arms fly open, then he rocks forward again. since in seconds.
function hitPose(since) {
  const hk = Math.exp(-since / 0.16);
  const sp = Math.exp(-since / 0.25) * Math.cos(since * 20);
  const fl = Math.exp(-since / 0.3);
  const P = stand();
  P.lean = 0.02 - 0.42 * sp;
  P.tilt = -0.25 * sp;
  P.hy += hk * 2.5;
  P.arms = [[lerp(0.14, 2.3, fl), 0.9], [lerp(-0.04, -1.1, fl), 0.9]];
  P.pist = [lerp(0.32, 2.1, fl), 0.9, lerp(0.85, -0.6, fl)];
  P.hands = fl > 0.4 ? ['open', 'open'] : ['fist', 'fist'];
  P.face = since < 0.35 ? 'hurt' : 'worried';
  P.free = true;
  P.feet.forEach((f) => (f.st = false));
  return P;
}
const tumblePose = () => {
  const hy = -O.hipH;
  return {
    hx: 0, hy, lean: 0, vx: 12, air: true, feet: airFeet(hy, [[LEG * 0.45, LEG * 0.6], [-LEG * 0.35, LEG * 0.75]], [-0.3, 0.5]),
    arms: [[2.7, 0.92], [2.25, 0.92]], pist: [2.5, 0.9, -1], hands: ['open', 'open'], face: 'hurt', free: true,
  };
};
// Down on a knee under a net, fighting it. ph 0-1 round the struggle.
function netPose(ph) {
  const t = ph * 0.37;
  const P = stand();
  P.hy = -O.hipH * 0.58;
  P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.9, st: false }];
  P.hx = Math.sin(ph * TAU * 2) * 0.8;
  P.arms = [[2.5 + 0.35 * Math.sin(ph * TAU), 0.92], [2.0 + 0.35 * Math.sin(ph * TAU + 1.3), 0.92]];
  P.pist = [2.3 + 0.35 * Math.sin(ph * TAU), 0.9, -0.8];
  P.lean = 0.12 + 0.05 * Math.sin(t * 9);
  P.hands = ['open', 'open'];
  P.face = ph < 0.5 ? 'angry' : 'effort';
  P.free = true;
  return P;
}
// Sealed in Seedea's bubble (Dec 13, Adrian: "a new animation ... while they're inside a bubble floating, looking really helpless"):
// off his feet, one knee drawn up and the other leg kicking slowly at nothing, both palms out flat on the skin, the gun put away, eyes
// wide. stampSniper turns the whole body slowly back and forth in the bubble. ph 0-1 round the paddle. Mine.
function floatPose(ph) {
  const w = Math.sin(ph * TAU);
  const w2 = Math.sin(ph * TAU + 1.6);
  const hy = -O.hipH;
  const rel = [[LEG * (0.42 + 0.12 * w), LEG * (0.42 - 0.1 * w)], [LEG * (0.05 - 0.2 * w2), LEG * (0.8 + 0.08 * w2)]];
  return {
    hx: 0, hy, feet: airFeet(hy, rel, [0.5 + 0.3 * w, -0.2 + 0.35 * w2]),
    arms: [[1.95 + 0.3 * w, 0.97], [-1.8 + 0.3 * w2, 0.97]], pist: [1.95 + 0.3 * w, 0.97, -0.6],
    lean: -0.12 + 0.08 * w, tilt: 0.1 * w2, vx: 0, air: true, free: true, noGun: true, hands: ['open', 'open'],
    face: ph < 0.5 ? 'surprised' : 'worried',
  };
}
// Hung by the ankles (the room turns him over): arms hang toward the ground, the cape falls the other way. ph 0-1 round the sway.
function hangPose(ph) {
  const P = stand();
  P.hy = -O.hipH;
  P.feet = [{ x: 1.5, y: 0, ang: 0, st: false }, { x: -1.5, y: 0, ang: 0, st: false }];
  const sw = 0.15 * Math.sin(ph * TAU);
  P.arms = [[PI + 0.2 + sw, 0.95], [PI - 0.2 + sw, 0.95]];
  P.pist = [PI + 0.2 + sw, 0.92, PI - 0.4];
  P.hands = ['open', 'open'];
  P.face = ph < 0.5 ? 'worried' : 'angry';
  P.capeG = -1;
  P.free = true;
  return P;
}
// Area 13's garage cables (Dec 9): both hands up round the hook over his head, legs together and a little bent, the body hanging straight
// under the hands (the page turns him with the cable). The Sniper's own cold face. Mine.
function swingPose() {
  const P = stand();
  P.hy = -O.hipH;
  P.feet = [{ x: 2.5, y: -3, ang: 0.3, st: false }, { x: -0.5, y: -2, ang: 0.3, st: false }];
  P.arms = [[PI + 0.07, 1], [PI - 0.05, 1]];
  P.pist = [PI - 0.05, 0.98, PI - 0.4];
  P.hands = ['fist', 'fist'];
  P.capeG = -1;
  P.free = true;
  return P;
}
// The hands' point over the feet in that pose (the page hangs him by it).
export const swingHand = () => frameOf('swing', 0).r.farArm.e;
// In the water (Nov 30, Rods' entrance, fishfilm.js): treading, upright, the legs cycling under him and the arms sculling out in front.
// ph 0-1 round the cycle. Mine.
function treadPose(ph) {
  const a = ph * TAU;
  const P = stand();
  P.hy = -O.hipH;
  P.lean = 0.1;
  P.feet = [0, PI].map((o, i) => ({ x: (i ? -2 : 4) + 5 * Math.cos(a + o), y: -2 - 4 * Math.max(0, Math.sin(a + o)), ang: 0.6, st: false }));
  P.arms = [[1.25 + 0.35 * Math.sin(a), 0.86], [1.25 + 0.35 * Math.sin(a + PI), 0.86]];
  P.pist = [1.3 + 0.3 * Math.sin(a + PI), 0.86, 0.25];
  P.hands = ['open', 'open'];
  P.face = 'focus';
  P.free = true;
  P.air = true;
  return P;
}
// Swimming hard: stretched out, arms past the head, the legs fluttering. Drawn upright; the film turns him the way he swims. ph 0-1.
function swimPose(ph) {
  const a = ph * TAU;
  const P = stand();
  P.hy = -O.hipH;
  P.lean = 0;
  P.feet = [{ x: 3 * Math.sin(a), y: 0, ang: 0.9, st: false }, { x: -3 * Math.sin(a), y: 0, ang: 0.9, st: false }];
  P.arms = [[PI - 0.12, 0.95], [PI - 0.12 + 0.14 * Math.sin(a), 0.95]];
  P.pist = [PI + 0.05, 0.95, PI - 0.2];
  P.hands = ['open', 'open'];
  P.face = 'grit';
  P.free = true;
  P.air = true;
  return P;
}
// On Area 1's rope (Nov 16): sat back in the harness, knees up, the far hand high on the line, the gun level in the near one.
// ph 0-1: a slow sway of the legs. Mine, unconfirmed.
function rappelPose(ph) {
  const P = stand();
  const sw = Math.sin(ph * TAU);
  P.hy = -O.hipH + 1;
  P.feet = [{ x: 9.5 + sw * 0.8, y: -6 - sw * 0.6, ang: -0.35, st: false }, { x: 6 - sw * 0.8, y: -2.5 + sw * 0.6, ang: -0.15, st: false }];
  P.lean = -0.1;
  P.arms = [[0.3, 0.84], [PI - 0.14, 0.97]];
  P.hands = ['grip', 'grip'];
  P.face = 'focus';
  return P;
}
// ---------- Area 1's club (Nov 16, Adrian: bounding rappel, upside down, through the glass, cut and drop; cold and professional) ----------
// All facing his front, feet at 0. Mine, unconfirmed.
// Bounding down a wall he faces: u 0 boots on the wall, 0.5 out at the end of the kick, 1 back on it. The guide hand high on the line,
// the brake hand low behind his hip.
function boundPose(u) {
  const k = Math.sin(PI * u);
  const P = stand();
  P.hy = -O.hipH + 1.5;
  P.lean = lerp(-0.52, -0.18, k);
  P.feet = [{ x: lerp(14, 7.5, k), y: lerp(-10, -4, k), ang: lerp(-1.3, -0.4, k), st: false }, { x: lerp(12.5, 5, k), y: lerp(-7, -1, k), ang: lerp(-1.2, -0.3, k), st: false }];
  P.arms = [[0.3, 0.84], [2.5, 0.97]];
  P.pist = [-0.55 + k * 0.2, 0.9, 0];
  P.hands = ['grip', 'grip'];
  P.free = true;
  P.face = 'focus';
  return P;
}
// Crouched against the wall before the kick: knees to the chest, boots flat on it. u 0-1 sinks deeper.
function plantPose(u) {
  const P = stand();
  P.hy = -O.hipH + 3 + u * 2;
  P.lean = -0.62;
  P.feet = [{ x: 10, y: -9 + u, ang: -1.45, st: false }, { x: 9, y: -6 + u, ang: -1.4, st: false }];
  P.arms = [[0.3, 0.84], [2.6, 0.97]];
  P.pist = [-0.6, 0.9, 0];
  P.hands = ['grip', 'grip'];
  P.free = true;
  P.face = 'grit';
  return P;
}
// Boots first through the glass: legs out ahead, leaning back, the gun up and level, the free arm thrown back.
function flyinPose() {
  const P = stand();
  P.hy = -O.hipH;
  P.lean = -0.42;
  P.feet = [{ x: 15.5, y: -8, ang: -0.9, st: false }, { x: 12.5, y: -3.5, ang: -0.6, st: false }];
  P.arms = [[0.3, 0.84], [-1.3, 0.95]];
  P.hands = ['grip', 'open'];
  P.face = 'grit';
  P.air = true;
  P.vx = 14;
  return P;
}
// The landing: down on one knee, the free hand flat on the floor, the gun level; u 0-1 rises back up to standing.
function crouchPose(u) {
  const k = smooth(clamp(u, 0, 1));
  const P = stand();
  P.hy = lerp(-O.hipH * 0.48, -O.hipH + 0.6, k);
  P.lean = lerp(0.42, 0.04, k);
  P.feet = [{ x: lerp(9, 4, k), y: 0, ang: 0, st: true }, { x: lerp(-9, -3, k), y: 0, ang: lerp(1.15, 0, k), st: k > 0.7 }];
  P.arms = [[0.3, 0.84], [lerp(0.25, -0.04, k), lerp(1, 0.84, k)]];
  P.hands = ['grip', k < 0.5 ? 'open' : 'fist'];
  P.face = 'focus';
  return P;
}
// At a hatch: down on a knee, the near hand at the ring (clipping in), the far hand on the knee.
function kneelPose(u) {
  const P = stand();
  P.hy = -O.hipH * 0.58;
  P.lean = 0.3;
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -8, y: 0, ang: 1.1, st: false }];
  P.pist = [0.45 + Math.sin(u * TAU) * 0.08, 0.98, 0.6];
  P.arms = [[0.3, 0.84], [1.2, 0.8]];
  P.hands = ['open', 'fist'];
  P.free = true;
  P.face = 'focus';
  return P;
}
// Over the cellar: hanging from the line by the guide hand, the knife up in the near one; u 0-1 the cut.
function cutPose(u) {
  const P = stand();
  P.hy = -O.hipH + 1;
  P.feet = [{ x: 3, y: -1, ang: 0.3, st: false }, { x: -1.5, y: 0, ang: 0.2, st: false }];
  P.arms = [[0.3, 0.84], [PI - 0.12, 0.97]];
  P.pist = [lerp(2.5, 3.0, u), 0.97, lerp(-1.6, -0.6, u)];
  P.hands = ['grip', 'grip'];
  P.free = true;
  P.face = u > 0.5 ? 'grit' : 'focus';
  return P;
}
// Upside down on the line outside the office's glass (the page turns him over): legs together up the line, the far hand on it by the
// knees, the gun level at the room. ph 0-1: a slow sway.
function invertPose(ph) {
  const P = stand();
  const sw = Math.sin(ph * TAU);
  P.feet = [{ x: 1.5 + sw * 0.5, y: -0.5, ang: 0.15, st: false }, { x: -1.2 - sw * 0.5, y: -1.2, ang: 0.25, st: false }];
  P.lean = 0.03 * sw;
  P.arms = [[0.3, 0.84], [0.05, 0.98]];
  P.hands = ['grip', 'grip'];
  P.capeG = -1;
  P.face = 'focus';
  return P;
}
// Stunned: swaying on his feet, spiral eyes (Adrian picked them, Nov 15).
function stunPose(ph) {
  const P = stand(Math.sin(ph * TAU));
  P.lean = 0.06 * Math.sin(ph * TAU);
  P.tilt = 0.12 * Math.sin(ph * TAU + 1);
  P.hy += 1.5;
  P.face = 'ko';
  return P;
}
// At a ledge's edge with nothing under his toes: windmilling.
function teeterPose(ph) {
  const τ = ph * ((2 * PI) / 13);
  const P = stand();
  P.lean = 0.12 + 0.2 * Math.sin(ph * TAU);
  P.arms = [[2.0 + 1.5 * Math.sin(13 * τ), 0.92], [2.0 + 1.5 * Math.sin(13 * τ + 2.1), 0.92]];
  P.pist = [2.0 + 1.3 * Math.sin(13 * τ), 0.9, -0.5];
  P.feet[0].ang = 0.15;
  P.face = 'worried';
  P.hands = ['open', 'open'];
  P.sweat = true;
  P.free = true;
  return P;
}
// Casting a gear: the free hand thrust out open. k 0-1 through the cast.
function castPose(k) {
  const thrust = smooth(clamp(k / 0.3, 0, 1)) * (1 - smooth(clamp((k - 0.6) / 0.4, 0, 1)));
  const P = stand();
  P.hy += thrust * 2;
  P.lean = 0.02 + thrust * 0.28;
  P.arms[1] = [lerp(-0.04, 1.7, thrust), lerp(0.84, 0.98, thrust)];
  P.feet[0] = { x: 4 + thrust * 3, y: 0, ang: 0, st: false };
  P.hands = ['fist', thrust > 0.2 ? 'open' : 'fist'];
  P.face = 'effort';
  return P;
}
// Absorbing a boss's power: both hands out over the body, eyes shut, up on his toes.
function absorbPose(ph) {
  const P = stand(Math.sin(ph * TAU));
  P.arms = [[1.25, 0.95], [1.05, 0.95]];
  P.pist = [1.25, 0.95, 0.7];
  P.lean = 0.1;
  P.hy -= 1.2;
  P.feet.forEach((f) => {
    const a = 0.3;
    const d = O.boot[0] * 0.55;
    f.ang = a;
    f.x += d - d * Math.cos(a);
    f.y -= d * Math.sin(a);
  });
  P.hands = ['open', 'open'];
  P.face = 'shut';
  P.free = true;
  return P;
}
// Long Shot's heavy round kicks him back. r 1 at the shot, dying away.
function kickPose(r) {
  const P = stand();
  P.lean = 0.05 - r * 0.32;
  P.hy += r * 1.5;
  P.tilt = -r * 0.08;
  P.face = 'grit';
  return P;
}

// state -> [frames, pose of frame i]. Other heroes on this body add their own (ken.js).
export const STATES = {
  idle: [24, (i) => idlePose((i / 24) * 8)],
  run: [12, (i) => locoPose(RUN, (i / 12) * RUN.T)],
  walk: [12, (i) => locoPose(WALK, (i / 12) * WALK.T)],
  air: [7, (i) => airPose(i / 6, 0)],
  tuck: [5, (i) => airPose(0.5, [0.5, 1, 1, 1, 0.5][i])],
  jump2: [8, (i) => jump2Pose((i + 0.5) / 8)],
  land: [12, (i) => landPose(Math.floor(i / 4), ((i % 4) + 0.5) / 4)],
  launch: [3, (i) => launchPose(i / 2)],
  drive: [12, drivePose],
  turn: [6, turnPose],
  dashair: [8, (i) => airDashPose((i + 0.5) / 8)],
  dash: [DASH.reduce((n, q) => n + q.n, 0), dashPose],
  skid: [8, (i) => brakePose(i / 7)],
  hit: [6, (i) => hitPose(i * 0.08)],
  tumble: [1, tumblePose],
  net: [8, (i) => netPose(i / 8)],
  float: [8, (i) => floatPose(i / 8)],
  hang: [8, (i) => hangPose(i / 8)],
  tread: [8, (i) => treadPose(i / 8)],
  swim: [6, (i) => swimPose(i / 6)],
  rappel: [8, (i) => rappelPose(i / 8)],
  swing: [1, swingPose],
  bound: [8, (i) => boundPose(i / 7)],
  plant: [4, (i) => plantPose(i / 3)],
  flyin: [1, flyinPose],
  crouch: [8, (i) => crouchPose(i / 7)],
  kneel: [6, (i) => kneelPose(i / 6)],
  cutrope: [6, (i) => cutPose(i / 5)],
  invert: [8, (i) => invertPose(i / 8)],
  stun: [8, (i) => stunPose(i / 8)],
  teeter: [10, (i) => teeterPose(i / 10)],
  cast: [6, (i) => castPose(i / 5)],
  absorb: [4, (i) => absorbPose(i / 4)],
  kick: [3, (i) => kickPose(1 - i / 3)],
};

// Two-bone reach. bend -1 puts the joint toward +x (knees), +1 below the line (elbows).
function ik(a, b, l1, l2, bend) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.hypot(dx, dy);
  const dc = clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const base = Math.atan2(dy, dx);
  const k = Math.acos(clamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1));
  const ang = base + bend * k;
  return { j: [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1], e: [a[0] + Math.cos(base) * dc, a[1] + Math.sin(base) * dc], short: d - (l1 + l2) };
}
// Every joint of a pose. nearAt / farAt send a hand to a point (the gun's grip, or a cutscene's reach); otherwise the pose's own angles.
function rig(P, nearAt, farAt) {
  const R = (x, y) => rot(x, y, P.lean);
  const hip = [P.hx, P.hy];
  const sh = add(hip, R(0, -O.torso));
  const nS = add(sh, R(O.top * 0.35, 2));
  // P.brace: side on behind a long gun, the far shoulder forward so that hand reaches the fore-end.
  const fS = add(sh, R(O.top * (P.brace ? 0.8 : -0.35), 1.5));
  const reachOf = (s, [a, l]) => add(s, rot(0, l * (O.upper + O.fore), -a));
  const nearArm = ik(nS, nearAt || reachOf(nS, P.pist), O.upper, O.fore, 1);
  const farArm = ik(fS, farAt || reachOf(fS, P.arms[1]), O.upper, O.fore, 1);
  const hips = HIPJ.map(([x, y]) => [P.hx + x, P.hy + y]);
  const legs = P.feet.map((f, i) => ik(hips[i], [f.x, f.y - O.ankleH], O.thigh, O.shin, -1));
  // P.headA: a pose's own neck angle (the vent's crawl puts the head out ahead of the shoulders).
  const head = add(sh, rot(1, -(O.headRy - 1.5), P.headA ?? P.lean * 0.5));
  return { R, hip, sh, nS, fS, nearArm, farArm, hips, legs, head, lag: [0, 0] };
}
// The gun sits in the near hand: level at the grip, or turned with the hand when he's thrown about.
function gunAt(P, r) {
  // A pose that sets the gun down itself ([x, y, angle, size]: poster.js `drawGrounded`, the butt on the floor).
  if (P.gunAt) return P.gunAt;
  const a = P.free ? P.pist[2] : P.gunTilt || 0;
  const o = rot(GRIP_IN_GUN[0], GRIP_IN_GUN[1], a);
  return [r.nearArm.e[0] - o[0], r.nearArm.e[1] - o[1], a];
}
const gripOf = (P) => [GRIP[0] + (P.gunBob?.[0] || 0), GRIP[1] + (P.hy + O.hipH - 0.6) + (P.gunBob?.[1] || 0)];

// The fingers round the gun in the fight's hold, over the gun and the arm: the near fist's knuckles down the grip's front, the trigger
// finger out along the guard, the thumb over the back; the far hand's fingertips up the side of the fore-end. Every costume's hands.
function fingers(g, r, long, a = 0) {
  if (a) {
    // Turned with the gun, about the fist.
    const [x, y] = r.nearArm.e;
    const [fx, fy] = r.farArm.e;
    const f = rot(fx - x, fy - y, -a);
    g.save();
    g.translate(x, y);
    g.rotate(a);
    fingers(g, { nearArm: { e: [0, 0] }, farArm: { e: f } }, long);
    g.restore();
    return;
  }
  const [x, y] = r.nearArm.e;
  const R = O.handR;
  const bean = (fill, dx, dy, rx, ry, a) => {
    inked(g, fill, () => g.ellipse(x + dx, y + dy, rx, ry, a, 0, TAU), 1);
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.beginPath();
    g.ellipse(x + dx, y + dy - ry * 0.3, rx * 0.6, ry * 0.28, a, 0, TAU);
    g.fill();
  };
  for (let i = 2; i >= 0; i--) bean(LIMB, R * 0.62, -R * 0.1 + i * R * 0.5, R * 0.5, R * 0.3, 0.1);
  bean(LIMB, R * 1.15, -R * 0.66, R * 0.72, R * 0.27, 0);
  bean(LIMB, -R * 0.3, -R * 0.8, R * 0.62, R * 0.32, -0.25);
  if (!long) return;
  const [fx, fy] = r.farArm.e;
  for (let i = 0; i < 3; i++) bean(LIMB_FAR, fx - x + (i - 1) * R * 0.56, fy - y - R * 0.42, R * 0.27, R * 0.46, 0.12);
}

// A pose's joints with a gun up at the shoulder by its own grip (`AIM_HOLD`), and where that gun is. aim (films): the arm turns at the
// shoulder with it, so a gun aimed down hangs low.
function aimRig(P, r, H, aim = null) {
  const a = aim ?? (P.gunTilt || 0);
  const at = add(add(r.nS, aim === null ? H.at : rot(...H.at, a)), P.gunBob || [0, 0]);
  const on = (p) => add(at, rot(...p, a));
  if (H.fore) P = { ...P, brace: true };
  return { P, r: rig(P, on(H.grip), H.fore && on(H.fore)), gun: [...at, a], H };
}
// A film's own hand on a gun (`reach`, put at GRIP_IN_GUN, on the slide): the gun stays there and the fist goes down onto its grip, with the
// far hand if it was cupping it (a long gun's far hand is the film's).
function gripRig(P, near, far, H, a) {
  const d = rot(H.grip[0] - GRIP_IN_GUN[0], H.grip[1] - GRIP_IN_GUN[1], a);
  const cup = !H.fore && far && Math.hypot(far[0] - near[0], far[1] - near[1]) < 5;
  const r = rig(P, add(near, d), cup ? add(far, d) : far);
  const o = rot(...H.grip, a);
  return { P, r, gun: [r.nearArm.e[0] - o[0], r.nearArm.e[1] - o[1], a], H };
}

// A frame's pose and joints, worked out once per gun held (`AIM_HOLD`; none: the hand low at the hip).
const frames = new Map();
function frameOf(state, i, hold = '') {
  const key = hold === '' ? state + i : `${state}${i}g${hold}`;
  let F = frames.get(key);
  if (!F) {
    const P = STATES[state][1](i);
    const r = rig(P, P.free ? null : gripOf(P));
    const H = P.free ? null : AIM_HOLD[hold];
    F = H ? { key, ...aimRig(P, r, H) } : { key, P, r, gun: gunAt(P, r) };
    frames.set(key, F);
  }
  return F;
}

// A film's dash (perch.js, Dec 10): the fight's dive and handspring on a clock, ms from the push: the dive (DIVE_MS), the handspring
// over FILM_SPRING_MS, then the landing. Draw P with climb.js hero(): rot th about the hip (pivot), the feet raised by lift.
const FILM_SPRING_MS = 450;
export const FILM_DASH_MS = DIVE_MS + FILM_SPRING_MS + 150;
export function filmDash(ms) {
  const p = ms < DIVE_MS ? 0 : ms < DIVE_MS + FILM_SPRING_MS ? 1 : 2;
  // From the hands-down key, where the dive ends (the fight's handspring starts its turn a key earlier, a small snap back).
  const [a, b] = [DASH[1].K[1][0], span(DASH[1])[1]];
  const x = p === 0 ? Math.max(0, ms) : p === 1 ? a + (b - a) * ((ms - DIVE_MS) / FILM_SPRING_MS) : Math.min(ms - DIVE_MS - FILM_SPRING_MS, span(DASH[2])[1]);
  const F = frameOf('dash', rollFrame(p, x));
  const [th0, up] = rollCurve(DASH[p], x);
  const th = p === 0 ? th0 : p === 1 ? x : TAU;
  return { P: F.P, th, hip: F.r.hip[1], lift: rollSeat(F, th, !PACK) + up, part: p };
}
// Where his far hand holds Area 1's rope (facing right, feet at 0), so the page can draw the line through it.
export const ropeHand = () => frameOf('rappel', 0).r.farArm.e;
// Area 1's club: where his hands and hips are in one of its poses (facing right, feet at 0), so the page can draw the line and the knife.
export const clubJoints = (state, i) => {
  const { r } = frameOf(state, i);
  return { near: r.nearArm.e, far: r.farArm.e, hip: r.hip, elbow: r.nearArm.j };
};

// For the self-check (sniper-test.mjs): planted boots reach the ground and a held grip is reached.
export function sniperCheck() {
  const bad = [];
  const holds = ['', ...Object.keys(AIM_HOLD)];
  for (const [state, [n]] of Object.entries(STATES))
    for (let i = 0; i < n * holds.length; i++) {
      const hold = holds[Math.floor(i / n)];
      const { P, r } = frameOf(state, i % n, hold);
      if (!P.free && r.nearArm.short > 0.05) bad.push(`${state} ${i % n}${hold}: hand off the grip by ${r.nearArm.short.toFixed(2)}`);
      if (!P.free && AIM_HOLD[hold]?.fore && r.farArm.short > 0.6) bad.push(`${state} ${i % n} gun ${hold}: far hand off it by ${r.farArm.short.toFixed(2)}`);
      if (!hold) P.feet.forEach((f, k) => {
        if (f.st && r.legs[k].short > 0.3) bad.push(`${state} ${i}: planted boot off by ${r.legs[k].short.toFixed(2)}`);
      });
      for (const v of [P.hx, P.hy, P.lean, r.head[0], r.head[1]]) if (!Number.isFinite(v)) bad.push(`${state} ${i}: not a number`);
    }
  return bad;
}

// ---------- Drawing ----------
// What the parts are drawn with right now: team colour, cape, and the lava glow from below (only on lava maps, Adrian, Nov 15).
export let SCARF = '#ff5a4d';
export let SCARF_DARK = '#b8413a';
export let WARM = false;
// Area 1's club (Nov 16, Adrian: tactical gear here): a rappel harness, a descender, rope gloves. The page turns it on for that road.
let RIG = false;
export const setRig = (on) => (RIG = !!on);
export const WARMC = 'rgba(255,124,44,';
const shadeHex = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export function setLook(look) {
  if (look.color !== SCARF) {
    SCARF = look.color;
    SCARF_DARK = /^#[0-9a-f]{6}$/i.test(SCARF) ? shadeHex(SCARF, 0.72) : SCARF;
  }
  WARM = !!look.warm;
}
// His kit (Nov 28, Adrian: black ops, special forces, above all an assassin; the green goes). 'field' is the old green; the other three
// are mine, shown side by side for him to pick. cap: the hat; mask: a cloth over the lower face; blots: the shirt's camo patches.
const KITS = {
  field: { cap: 'beret', mask: false, ghillie: ['#8a9a50', '#a39060', '#76884a'], camo: '#7f9550', camoFar: '#66793f', pants: '#5d6b3c', pantsFar: '#4b5731', strap: '#2c2214', beret: '#56703a', beretBand: '#3a4a26', leaves: ['#8aab4c', '#6f8f38', '#9cba5a'], blots: ['#6c8244', '#93a862'], pocket: ['#5b6c38', '#4c5b2e'], shade: 'rgba(28,40,14,', pad: ['#a39468', '#8a7c56'], wrap: '#b8a074', pack: ['#525a36', '#3c4428', '#6c7548', '#2c2f20'] },
  // Special forces: a black beret with only the gold star, charcoal fatigues in a black camo, graphite pads.
  operator: { cap: 'beret', mask: false, camo: '#3a3c42', camoFar: '#2b2d32', pants: '#26272c', pantsFar: '#1b1c20', strap: '#141416', beret: '#1d1d22', beretBand: '#0f0f12', leaves: null, blots: ['#2e3035', '#4a4c53'], pocket: ['#2f3136', '#25272b'], shade: 'rgba(6,6,10,', pad: ['#45464c', '#35363b'], wrap: '#2a2b30', pack: ['#2c2d32', '#1f2024', '#3d3e44', '#121214'] },
  // Black ops: a black watch cap and a face cloth, a plain slate shirt, black trousers.
  ghost: { cap: 'watch', mask: true, camo: '#33363d', camoFar: '#262930', pants: '#1f2024', pantsFar: '#16171a', strap: '#111113', beret: '#1a1a1e', beretBand: '#101013', leaves: null, blots: null, pocket: ['#2a2d33', '#202328'], shade: 'rgba(4,6,10,', pad: ['#2e3036', '#24262b'], wrap: '#1c1d21', pack: ['#3e4249', '#2f3238', '#575b63', '#141416'] },
  // Nov 28, Adrian: Ghost with Ash's grey pack.
  // Ghost variations (Nov 28, Adrian liked Ghost but it's too black to read: some greys, pops of red). cloth: the face cloth, tie: its
  // knot and tails, stripe: a line round the cap's cuff. All mine.
  // Ash: a mid-grey shirt and grey cuff and pads over black trousers; red knot tails and red forearm wraps.
  ash: { cap: 'watch', mask: true, camo: '#5a5f69', camoFar: '#464a53', pants: '#26282d', pantsFar: '#1c1d21', strap: '#141416', beret: '#1c1c20', beretBand: '#5d626b', leaves: null, blots: null, pocket: ['#4a4e57', '#3c4048'], shade: 'rgba(6,8,12,', pad: ['#7a7f88', '#61656d'], wrap: '#c8342c', pack: ['#3e4249', '#2f3238', '#575b63', '#141416'], cloth: '#1c1c20', tie: '#d23a32' },
  // Ember: grey urban camo on charcoal, grey pads and pack; one red stripe round the cap.
  ember: { cap: 'watch', mask: true, camo: '#3d4047', camoFar: '#2e3036', pants: '#222428', pantsFar: '#18191c', strap: '#121214', beret: '#1c1c20', beretBand: '#2a2b30', stripe: '#d23a32', leaves: null, blots: ['#2f3237', '#60646d'], pocket: ['#34373d', '#2a2c31'], shade: 'rgba(4,6,10,', pad: ['#6b7079', '#555960'], wrap: '#7a7f88', pack: ['#4a4e56', '#383b42', '#62666e', '#141416'] },
  // Red Mask: a plain grey shirt, black cap with a grey cuff, and the face cloth in red.
  redmask: { cap: 'watch', mask: true, camo: '#4d525b', camoFar: '#3c4048', pants: '#1f2024', pantsFar: '#16171a', strap: '#111113', beret: '#1a1a1e', beretBand: '#4a4e56', leaves: null, blots: null, pocket: ['#40444c', '#33363d'], shade: 'rgba(4,6,10,', pad: ['#3a3d44', '#2e3036'], wrap: '#1c1d21', pack: ['#33363c', '#26282d', '#474a51', '#0e0e10'], cloth: '#b8302a', tie: '#8e231f' },
  // The assassin: a deep hood with a peaked lip and the face cloth, all near black, the eyes in the hood's shadow.
  shroud: { cap: 'hood', mask: true, camo: '#25242a', camoFar: '#1b1a1f', pants: '#1c1b20', pantsFar: '#131216', strap: '#0e0d10', beret: '#222127', beretBand: '#141317', leaves: null, blots: null, pocket: ['#1f1e24', '#18171c'], shade: 'rgba(0,0,0,', pad: ['#29282e', '#201f24'], wrap: '#3a2f22', pack: ['#222126', '#18171b', '#302f35', '#0c0b0e'] },
};
// His default since Nov 28 (Adrian): Ghost with the grey pack.
let KIT = 'ghost';
let COL = KITS.ghost;
export const setKit = (k) => {
  KIT = KITS[k] ? k : 'ghost';
  COL = KITS[KIT];
};
export const kitOf = () => KIT;
// b: brow tilt, by: brow lift, m: mouth, eye: shape, sq: squint (near eye, or both with both).
const FACES = {
  calm: { b: 0, by: 0, m: 'none' },
  focus: { b: 0.4, by: 0.5, m: 'none' },
  angry: { b: 0.65, by: 0.9, m: 'shout' },
  worried: { b: -0.5, by: -0.4, m: 'small' },
  surprised: { b: -0.1, by: -1.4, m: 'o', big: 1.12 },
  grit: { b: 0.5, by: 0.7, m: 'grit', sq: 0.45 },
  hurt: { b: 0.55, by: 0.9, m: 'grit', eye: 'chev' },
  effort: { b: 0.6, by: 0.9, m: 'grit', sq: 0.5, both: true },
  ko: { b: -0.3, by: -0.6, m: 'o', eye: 'swirl' },
  shut: { b: -0.15, by: -0.3, m: 'none', eye: 'shut' },
  cold: { b: 0.65, by: 0.9, m: 'none' },
  // Narrowed eyes under heavy brows, no mouth (boss.js's hard heads: his men and the Boss).
  menace: { b: 0.5, by: 0.8, m: 'none', sq: 0.6, both: true },
  // Wide eyes under raised brows, no mouth: a hard head caught off guard (lastcall.js's men; HARD leaves it alone).
  alarm: { b: -0.2, by: -1.1, m: 'none', big: 1.1 },
  coldKo: { b: -0.3, by: -0.6, m: 'none', eye: 'swirl' },
  // One eye shut, the near one open (William at his spyglass, entrance.js "The Smoke").
  wink: { b: 0.35, by: 0.4, m: 'none', wink: true },
};
// The Sniper himself is cold (Adrian, Nov 16): angry brows at most, never a mouth, a squint or a wince. Other bodies keep FACES as is.
const COLD = { angry: 'cold', grit: 'cold', hurt: 'cold', effort: 'cold', worried: 'calm', surprised: 'calm', ko: 'coldKo' };

export function inked(g, fill, path, w = 2) {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
export function poly(g, pts, dx = 0, dy = 0) {
  g.beginPath();
  g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
  for (const p of pts.slice(1)) g.lineTo(p[0] + dx, p[1] + dy);
}
// A black limb: the near one a shade lighter with a sheen toward the light, the far one darker; lava glow underneath.
export function limb(g, w, pts, near) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  poly(g, pts);
  g.strokeStyle = near ? LIMB : LIMB_FAR;
  g.lineWidth = w;
  g.stroke();
  if (near) {
    poly(g, pts, w * 0.18, -w * 0.2);
    g.strokeStyle = 'rgba(255,255,255,.13)';
    g.lineWidth = w * 0.26;
    g.stroke();
  }
  if (WARM) {
    poly(g, pts, 0, w * 0.26);
    g.strokeStyle = WARMC + (near ? '.3)' : '.18)');
    g.lineWidth = w * 0.24;
    g.stroke();
  }
}
export const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
// Fist, open hand (three fat fingers and a thumb), or a grip with the thumb over the gun.
export function hand(g, p, r, shape, ang, near) {
  const fill = near ? LIMB : LIMB_FAR;
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(ang);
  if (shape === 'open') {
    for (const [a, l, rr] of [[-0.62, 0.95, 0.4], [-0.05, 1.08, 0.42], [0.52, 0.98, 0.38]])
      inked(g, fill, () => g.ellipse(Math.cos(a) * r * l, Math.sin(a) * r * l, rr * r, rr * r * 0.8, a, 0, TAU), 1.1);
    inked(g, fill, () => g.ellipse(r * 0.1, -r * 0.88, r * 0.36, r * 0.28, -0.9, 0, TAU), 1.1);
    inked(g, fill, () => g.arc(0, 0, r * 0.86, 0, TAU), 1.3);
  } else {
    inked(g, fill, () => g.arc(0, 0, r, 0, TAU), 1.4);
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.arc(0, 0, r * 0.62, -0.9, 0.9);
    g.stroke();
    if (shape === 'grip') inked(g, fill, () => g.ellipse(r * 0.3, -r * 0.74, r * 0.44, r * 0.3, -0.3, 0, TAU), 1.1);
  }
  g.restore();
  if (near) {
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.beginPath();
    g.ellipse(p[0] + r * 0.15, p[1] - r * 0.42, r * 0.42, r * 0.26, -0.3, 0, TAU);
    g.fill();
  }
  if (WARM) {
    g.fillStyle = WARMC + '.28)';
    g.beginPath();
    g.ellipse(p[0], p[1] + r * 0.6, r * 0.55, r * 0.22, 0, 0, TAU);
    g.fill();
  }
}
// From a crate, over everyone's own (Dec 14, mine): Rocket boots' red shells, a flame off each heel, long while he's off the floor;
// Heavy boots' riveted iron.
function wornBoots(g, r, P, o) {
  const [L, h] = O.boot;
  const iron = o.heavy;
  const t = o.t ?? 0;
  r.legs.forEach((leg, i) => {
    g.save();
    g.translate(leg.e[0], leg.e[1]);
    g.rotate(P.feet[i]?.ang || 0);
    if (o.boots) {
      const len = (o.ground ? 3 : 9) * (0.75 + 0.25 * Math.sin(t * 0.05 + i * 2));
      for (const [c, k] of [['#f0500f', 1], ['#ffb321', 0.68], ['#fff1b8', 0.36]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-L * 0.34, h * 0.45);
        g.quadraticCurveTo(-L * 0.3 - len * 0.35 * k, h * 0.5 + len * 0.7 * k, -L * 0.2 - len * 0.5 * k, h * 0.5 + len * k);
        g.quadraticCurveTo(0, h * 0.5 + len * 0.5 * k, L * 0.04, h * 0.45);
        g.fill();
      }
    }
    const k = iron ? 1.14 : 1.04;
    g.scale(k, k);
    inked(g, iron ? '#6f7684' : '#d94f2b', () => {
      g.moveTo(-L * 0.32, h * 0.55);
      g.lineTo(L * 0.5, h * 0.55);
      g.quadraticCurveTo(L * 0.74, h * 0.55, L * 0.74, h * 0.02);
      g.quadraticCurveTo(L * 0.7, -h * 0.5, L * 0.2, -h * 0.55);
      g.lineTo(-L * 0.12, -h * 0.75);
      g.quadraticCurveTo(-L * 0.36, -h * 0.6, -L * 0.34, 0);
      g.closePath();
    }, 1.3);
    g.fillStyle = iron ? '#474d59' : '#f4ead2';
    g.fillRect(-L * 0.28, h * 0.22, L * 0.96, h * 0.24);
    g.fillStyle = iron ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.4)';
    g.fillRect(L * 0.02, -h * 0.42, L * 0.34, h * 0.12);
    if (iron) {
      g.fillStyle = '#c3cad6';
      for (const x of [-L * 0.18, L * 0.14, L * 0.46]) g.fillRect(x, h * 0.28, 1, 1);
    }
    g.restore();
  });
}
// sole: its colour (dusk.js: her shadow's is black, Dec 14).
export function shoe(g, a, ang, near, sole = '#4a3018') {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? LIMB : LIMB_FAR, () => {
    g.moveTo(-L * 0.3, h * 0.55);
    g.lineTo(L * 0.5, h * 0.55);
    g.quadraticCurveTo(L * 0.72, h * 0.55, L * 0.72, h * 0.05);
    g.quadraticCurveTo(L * 0.7, -h * 0.5, L * 0.2, -h * 0.5);
    g.lineTo(-L * 0.1, -h * 0.5);
    g.quadraticCurveTo(-L * 0.32, -h * 0.5, -L * 0.32, h * 0.05);
    g.closePath();
  }, 1.4);
  g.fillStyle = sole;
  g.fillRect(-L * 0.24, h * 0.3, L * 0.86, h * 0.2);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.2, h * 0.44, L * 0.8, h * 0.08);
  }
  g.strokeStyle = 'rgba(255,255,255,.12)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(L * 0.18, -h * 0.45);
  g.quadraticCurveTo(L * 0.26, 0, L * 0.2, h * 0.28);
  g.stroke();
  if (near) {
    g.fillStyle = 'rgba(255,255,255,.1)';
    g.beginPath();
    g.ellipse(L * 0.38, -h * 0.2, L * 0.2, h * 0.15, 0, 0, TAU);
    g.fill();
  }
  g.restore();
}
function wrap(g, arm, from) {
  const a = [lerp(from[0], arm.e[0], 0.6), lerp(from[1], arm.e[1], 0.6)];
  const b = [lerp(from[0], arm.e[0], 0.78), lerp(from[1], arm.e[1], 0.78)];
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = O.limbW + 2.2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = COL.wrap;
  g.lineWidth = O.limbW + 1;
  g.stroke();
}
// A short cloth tube over the top of a limb (the smock's sleeve, the shorts' leg), so the black limb never pokes out of the shirt.
export function tube(g, from, to, len, fill, extra) {
  const a = angOf(from, to);
  const e = [from[0] + Math.cos(a) * len, from[1] + Math.sin(a) * len];
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(from[0], from[1]);
  g.lineTo(e[0], e[1]);
  g.strokeStyle = INK;
  g.lineWidth = O.limbW + extra + 1.8;
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = O.limbW + extra;
  g.stroke();
  const n = [-Math.sin(a), Math.cos(a)];
  const h = (O.limbW + extra) * 0.5;
  const c = [e[0] - Math.cos(a) * 0.6, e[1] - Math.sin(a) * 0.6];
  g.strokeStyle = 'rgba(0,0,0,.32)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(c[0] - n[0] * h, c[1] - n[1] * h);
  g.lineTo(c[0] + n[0] * h, c[1] + n[1] * h);
  g.stroke();
}
function goldStar(g, x, y, r) {
  inked(g, GOLD, () => {
    for (let i = 0; i < 10; i++) {
      const a = -PI / 2 + (i * PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
  }, 0.9);
}
export function headPath(g, rx, ry) {
  g.moveTo(0, -ry);
  g.bezierCurveTo(rx * 0.56, -ry, rx, -ry * 0.58, rx, -ry * 0.02);
  g.bezierCurveTo(rx, ry * 0.58, rx * 0.56, ry, 0, ry);
  g.bezierCurveTo(-rx * 0.56, ry, -rx, ry * 0.58, -rx, -ry * 0.02);
  g.bezierCurveTo(-rx, -ry * 0.58, -rx * 0.56, -ry, 0, -ry);
  g.closePath();
}
// brows false: eyes and mouth only (Adrian, Dec 12: only Dextar keeps brows among the revamped heroes).
export function drawFace(g, f, blink, look = 0, brows = true) {
  const rx = O.headRx;
  const ry = O.headRy;
  const s = ry / 12;
  const F = FACES[f] || FACES.calm;
  const lx = look * rx * 0.1;
  const eyes = [[-rx * 0.06 + lx, ry * 0.42, 1], [rx * 0.46 + lx, ry * 0.42, 0.86]];
  for (const [i, [x, y, w]] of eyes.entries()) {
    const big = F.big || 1;
    g.fillStyle = INK;
    g.strokeStyle = INK;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (F.eye === 'chev') {
      const d = i === 0 ? 1 : -1;
      g.lineWidth = 1.1 * s;
      g.beginPath();
      g.moveTo(x - d * 1.3 * s, y - 1.6 * s);
      g.lineTo(x + d * 1.1 * s, y);
      g.lineTo(x - d * 1.3 * s, y + 1.6 * s);
      g.stroke();
    } else if (F.eye === 'swirl') {
      g.lineWidth = 0.7 * s;
      g.beginPath();
      for (let a = 0; a < 3.2 * PI; a += 0.25) g.lineTo(x + Math.cos(a) * a * 0.21 * s, y + Math.sin(a) * a * 0.21 * s);
      g.stroke();
    } else if (F.eye === 'shut' || blink || (F.wink && i === 0)) {
      g.lineWidth = 0.9 * s;
      g.beginPath();
      g.moveTo(x - 1.4 * s * w, y + 0.2 * s);
      g.quadraticCurveTo(x, y + 1.3 * s, x + 1.4 * s * w, y + 0.2 * s);
      g.stroke();
    } else {
      const sq = F.sq && (i === 0 || F.both) ? F.sq : 1;
      const ew = 1.05 * s * w * big;
      const eh = 2.3 * s * sq * big;
      g.beginPath();
      g.moveTo(x, y - eh);
      g.bezierCurveTo(x + ew * 0.85, y - eh, x + ew * 1.25, y + eh * 0.85, x, y + eh);
      g.bezierCurveTo(x - ew * 1.25, y + eh * 0.85, x - ew * 0.85, y - eh, x, y - eh);
      g.fill();
    }
    if (!brows || (F.b === 0 && F.by === 0)) continue;
    g.save();
    g.translate(x, y - 3.6 * s + F.by * s);
    g.rotate(i === 0 ? F.b : -F.b);
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(-2 * s * w, 0.15 * s);
    g.quadraticCurveTo(0, -1.1 * s, 2 * s * w, 0);
    g.quadraticCurveTo(0, 0.5 * s, -2 * s * w, 0.15 * s);
    g.fill();
    g.restore();
  }
  const mx = rx * 0.2 + lx * 0.5;
  const my = ry * 0.79;
  g.strokeStyle = INK;
  g.lineWidth = 1 * s;
  g.lineCap = 'round';
  if (F.m === 'shout') {
    inked(g, '#8a3a2e', () => {
      g.moveTo(mx - 1.9 * s, my - 0.9 * s);
      g.lineTo(mx + 1.9 * s, my - 1.2 * s);
      g.quadraticCurveTo(mx + 1.6 * s, my + 2 * s, mx, my + 2 * s);
      g.quadraticCurveTo(mx - 1.9 * s, my + 1.9 * s, mx - 1.9 * s, my - 0.9 * s);
    }, 1 * s);
  } else if (F.m === 'o') inked(g, '#8a3a2e', () => g.ellipse(mx, my, 1 * s, 1.3 * s, 0, 0, TAU), 0.9 * s);
  else if (F.m === 'small') inked(g, '#8a3a2e', () => g.ellipse(mx, my + 0.3 * s, 0.9 * s, 0.6 * s, 0, 0, TAU), 0.8 * s);
  else if (F.m === 'grit') {
    inked(g, '#f6f2e8', () => g.roundRect(mx - 1.8 * s, my - 0.8 * s, 3.6 * s, 1.8 * s, 0.6 * s), 0.9 * s);
    g.lineWidth = 0.6 * s;
    g.beginPath();
    g.moveTo(mx - 1.6 * s, my + 0.1 * s);
    g.lineTo(mx + 1.6 * s, my + 0.1 * s);
    g.stroke();
  }
}
// The head at 0,0: pale and shaded toward the chin, the scar, the monocle on its chain, the beret with its band, leaves and gold star.
function drawHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const s = ry / 12;
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.28, -ry * 0.2, 0, rx * 0.1, -ry * 0.05, rx * 1.35);
  sh.addColorStop(0, '#f8d6b6');
  sh.addColorStop(0.5, '#f0c4a0');
  sh.addColorStop(1, '#bf8c66');
  g.fillStyle = sh;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(70,60,50,.16)';
  g.beginPath();
  g.moveTo(-rx * 1.1, ry * 0.25);
  g.quadraticCurveTo(0, -ry * 0.17, rx * 1.1, ry * 0.03);
  g.lineTo(rx * 1.1, ry * 0.27);
  g.quadraticCurveTo(0, ry * 0.11, -rx * 1.1, ry * 0.51);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(90,80,70,.16)';
  g.beginPath();
  g.ellipse(-rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1, 0, 0, TAU);
  g.fill();
  if (WARM) {
    g.fillStyle = WARMC + '.32)';
    g.beginPath();
    g.ellipse(0, ry * 1.04, rx * 0.78, ry * 0.24, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  g.strokeStyle = '#c99d93';
  g.lineWidth = 0.6 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-rx * 0.66, ry * 0.5);
  g.lineTo(-rx * 0.48, ry * 0.74);
  g.moveTo(-rx * 0.62, ry * 0.66);
  g.lineTo(-rx * 0.53, ry * 0.6);
  g.stroke();
  const mx0 = -rx * 0.06 + look * rx * 0.1;
  const my0 = ry * 0.42;
  const mr = 4.3 * s;
  g.fillStyle = 'rgba(150,215,255,.22)';
  g.beginPath();
  g.arc(mx0, my0, mr, 0, TAU);
  g.fill();
  // A set's hat puts the brow in shadow first, so the eyes look out of it (wardrobe.js).
  WR.hatShade(g, rx, ry);
  drawFace(g, COLD[face] ?? face, blink, look);
  if (!WR.wearMask(g, rx, ry, s) && COL.mask) faceCloth(g, rx, ry, s);
  g.beginPath();
  g.arc(mx0, my0, mr, 0, TAU);
  g.strokeStyle = INK;
  g.lineWidth = 1.4 * s;
  g.stroke();
  g.strokeStyle = '#d9a440';
  g.lineWidth = 0.7 * s;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath();
  g.ellipse(mx0 + mr * 0.45, my0 - mr * 0.5, 0.9 * s, 0.45 * s, -0.6, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(217,164,64,.85)';
  g.lineWidth = 0.5 * s;
  g.beginPath();
  g.moveTo(mx0 - mr, my0 - 0.5 * s);
  g.quadraticCurveTo(-rx * 0.75, ry * 0.5 + 1.5, -rx * 0.98, ry * 0.3);
  g.stroke();
  if (WR.wearCap(g, rx, ry, s)) return;
  if (COL.cap === 'hood') return hood(g, rx, ry, s);
  g.translate(0, ry * 0.15);
  if (COL.cap === 'watch') return watchCap(g, rx, ry, s);
  inked(g, COL.beret, () => {
    g.moveTo(-rx * 1.08, -ry * 0.22);
    g.bezierCurveTo(-rx * 1.45, -ry * 0.95, -rx * 0.5, -ry * 1.48, rx * 0.35, -ry * 1.22);
    g.quadraticCurveTo(rx * 1.12, -ry * 0.96, rx * 1.05, -ry * 0.42);
    g.quadraticCurveTo(0, -ry * 0.64, -rx * 1.08, -ry * 0.22);
  }, 1.7);
  g.fillStyle = 'rgba(255,255,255,.1)';
  g.beginPath();
  g.ellipse(-rx * 0.15, -ry * 1.08, rx * 0.4, ry * 0.12, -0.15, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(20,30,10,.22)';
  g.beginPath();
  g.ellipse(-rx * 0.95, -ry * 0.75, rx * 0.3, ry * 0.4, 0.4, 0, TAU);
  g.fill();
  inked(g, COL.beretBand, () => {
    g.moveTo(-rx * 1.1, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.68, rx * 1.09, -ry * 0.46);
    g.quadraticCurveTo(rx * 1.16, -ry * 0.26, rx * 1.07, -ry * 0.06);
    g.quadraticCurveTo(0, -ry * 0.24, -rx * 1.08, ry * 0.16);
    g.quadraticCurveTo(-rx * 1.16, -ry * 0.04, -rx * 1.1, -ry * 0.24);
    g.closePath();
  }, 1.7);
  if (COL.leaves) for (const [x, y, a, i] of [[-0.95, -0.62, -0.9, 0], [-1.12, -0.42, -1.45, 1], [-0.74, -0.72, -0.4, 2]]) {
    const cl = COL.leaves[i];
    g.save();
    g.translate(x * rx, y * ry);
    g.rotate(a);
    inked(g, cl, () => g.ellipse(0, -2.2 * s, 1.3 * s, 2.7 * s, 0, 0, TAU), 0.8);
    g.restore();
  }
  goldStar(g, rx * 0.45, -ry * 0.32, 2.4 * s);
}

// The face cloth (kits with mask): from under the eyes to the chin, its tails knotted at the back. The scope ring sits over it.
function faceCloth(g, rx, ry, s) {
  const top = () => {
    g.moveTo(-rx * 1.1, ry * 0.28);
    g.quadraticCurveTo(rx * 0.1, ry * 0.72, rx * 1.1, ry * 0.6);
  };
  g.save();
  g.beginPath();
  headPath(g, rx, ry);
  g.clip();
  g.beginPath();
  top();
  g.lineTo(rx * 1.2, ry * 1.2);
  g.lineTo(-rx * 1.2, ry * 1.2);
  g.closePath();
  g.fillStyle = COL.cloth ?? COL.beret;
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.ellipse(-rx * 0.7, ry * 0.9, rx * 0.6, ry * 0.4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.08)';
  g.lineWidth = 0.6 * s;
  g.beginPath();
  g.moveTo(rx * 0.1, ry * 0.68);
  g.quadraticCurveTo(rx * 0.55, ry * 0.78, rx * 0.9, ry * 0.7);
  g.moveTo(-rx * 0.2, ry * 0.86);
  g.quadraticCurveTo(rx * 0.3, ry * 0.95, rx * 0.7, ry * 0.86);
  g.stroke();
  g.restore();
  g.beginPath();
  top();
  g.strokeStyle = INK;
  g.lineWidth = 1.1 * s;
  g.stroke();
  for (const [a, l] of [[2.5, 5.5], [2.1, 4.4]]) {
    g.save();
    g.translate(-rx * 0.98, ry * 0.36);
    g.rotate(a);
    inked(g, COL.tie ?? COL.beretBand, () => g.roundRect(0, -0.9 * s, l * s, 1.8 * s, 0.8 * s), 0.8);
    g.restore();
  }
  inked(g, COL.tie ?? COL.cloth ?? COL.beret, () => g.ellipse(-rx * 0.98, ry * 0.36, 1.4 * s, 1.2 * s, 0, 0, TAU), 0.8);
}
// The watch cap (kit 'ghost'): snug black knit with a rolled cuff, no badge.
function watchCap(g, rx, ry, s) {
  inked(g, COL.beret, () => {
    g.moveTo(-rx * 1.07, -ry * 0.12);
    g.bezierCurveTo(-rx * 1.12, -ry * 1.02, -rx * 0.42, -ry * 1.3, rx * 0.2, -ry * 1.24);
    g.bezierCurveTo(rx * 0.85, -ry * 1.15, rx * 1.1, -ry * 0.7, rx * 1.05, -ry * 0.3);
    g.quadraticCurveTo(0, -ry * 0.5, -rx * 1.07, -ry * 0.12);
  }, 1.7);
  g.fillStyle = 'rgba(255,255,255,.07)';
  g.beginPath();
  g.ellipse(-rx * 0.2, -ry * 1.0, rx * 0.42, ry * 0.12, -0.15, 0, TAU);
  g.fill();
  inked(g, COL.beretBand, () => {
    g.moveTo(-rx * 1.1, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.68, rx * 1.09, -ry * 0.46);
    g.quadraticCurveTo(rx * 1.16, -ry * 0.26, rx * 1.07, -ry * 0.06);
    g.quadraticCurveTo(0, -ry * 0.24, -rx * 1.08, ry * 0.16);
    g.quadraticCurveTo(-rx * 1.16, -ry * 0.04, -rx * 1.1, -ry * 0.24);
    g.closePath();
  }, 1.7);
  // A thin stripe round the middle of the cuff (kit 'ember').
  if (COL.stripe) {
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-rx * 1.06, -ry * 0.04);
    g.quadraticCurveTo(0, -ry * 0.46, rx * 1.06, -ry * 0.26);
    g.strokeStyle = INK;
    g.lineWidth = 2.2 * s;
    g.stroke();
    g.strokeStyle = COL.stripe;
    g.lineWidth = 1.3 * s;
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,.08)';
  g.lineWidth = 0.5 * s;
  g.beginPath();
  for (let k = 0; k < 9; k++) {
    const x = lerp(-rx * 0.95, rx * 0.95, k / 8);
    const y = lerp(-ry * 0.12, -ry * 0.36, (x + rx) / (2 * rx));
    g.moveTo(x, y - ry * 0.1);
    g.lineTo(x, y + ry * 0.12);
  }
  g.stroke();
}
// The hood (kit 'shroud'): deep, a peaked lip over the brow, open round the face, its shadow over the forehead, a small gold star on the
// side. Drawn over the whole head, before the cap's usual shift down.
function hood(g, rx, ry, s) {
  const hole = () => {
    g.moveTo(rx * 0.94, ry * 0.4);
    g.ellipse(rx * 0.22, ry * 0.4, rx * 0.72, ry * 0.52, 0, 0, TAU);
  };
  g.save();
  g.beginPath();
  hole();
  g.clip();
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  g.ellipse(rx * 0.25, -ry * 0.12, rx * 0.95, ry * 0.34, 0, 0, TAU);
  g.fill();
  g.restore();
  g.beginPath();
  g.moveTo(-rx * 1.12, ry * 1.0);
  g.bezierCurveTo(-rx * 1.34, ry * 0.1, -rx * 1.16, -ry * 1.12, -rx * 0.1, -ry * 1.24);
  g.quadraticCurveTo(rx * 0.8, -ry * 1.3, rx * 1.18, -ry * 0.5);
  g.quadraticCurveTo(rx * 1.02, -ry * 0.34, rx * 0.98, -ry * 0.16);
  g.quadraticCurveTo(rx * 1.16, ry * 0.55, rx * 0.86, ry * 1.04);
  g.quadraticCurveTo(0, ry * 1.26, -rx * 1.12, ry * 1.0);
  g.closePath();
  hole();
  g.fillStyle = COL.beret;
  g.fill('evenodd');
  g.strokeStyle = INK;
  g.lineWidth = 1.7;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.07)';
  g.beginPath();
  g.ellipse(-rx * 0.25, -ry * 0.88, rx * 0.5, ry * 0.16, -0.2, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.8 * s;
  g.beginPath();
  g.moveTo(-rx * 0.15, -ry * 1.12);
  g.quadraticCurveTo(-rx * 0.95, -ry * 0.4, -rx * 0.85, ry * 0.75);
  g.moveTo(-rx * 0.6, ry * 0.95);
  g.quadraticCurveTo(-rx * 0.3, ry * 0.8, -rx * 0.05, ry * 1.08);
  g.stroke();
  goldStar(g, -rx * 0.68, ry * 0.08, 2 * s);
}
export function torsoPath(g) {
  const T = O.torso;
  g.moveTo(-O.bot, 1);
  g.quadraticCurveTo(-O.bot - 0.4, -T * 0.5, -O.top, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
  g.quadraticCurveTo(O.bot + 0.4, -T * 0.5, O.bot, 1);
  g.quadraticCurveTo(0, 2.4, -O.bot, 1);
  g.closePath();
}
function drawTorso(g, P, r, t, holster) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const WT = WR.ownsTop();
  if (WT) WR.torsoUnder(g, P, t, LIVE);
  else if (TOP) jacketBody(g, P);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = WT ? WR.torsoFill() : TOP ? JACKETS[TOP].near : COL.camo;
  g.fill();
  g.save();
  g.clip();
  if (WT) WR.torsoIn(g, P, t);
  else if (COL.blots) for (const [x, y, rx, ry, a, c] of [
    [-0.55, -0.62, 3, 1.9, 0.4, 0], [0.6, -0.2, 3.2, 2, -0.3, 0],
    [0.4, -0.8, 2.2, 1.3, 0.5, 1], [-0.4, -0.18, 2, 1.2, -0.4, 1],
  ]) {
    g.fillStyle = COL.blots[c];
    g.beginPath();
    g.ellipse(x * O.bot, y * T, rx, ry, a, 0, TAU);
    g.fill();
  }
  g.fillStyle = COL.shade + '.32)';
  g.beginPath();
  g.ellipse(-O.bot * 1.15, -T * 0.45, O.bot * 0.85, T * 0.85, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,250,215,.13)';
  g.beginPath();
  g.ellipse(O.top * 0.55, -T * 0.72, 2.2, 3.4, 0.3, 0, TAU);
  g.fill();
  // The big head's shadow on the shoulders.
  g.fillStyle = 'rgba(10,12,8,.34)';
  g.beginPath();
  g.ellipse(0.6, -T - 0.5, O.top * 1.7, 3.4, 0, 0, TAU);
  g.fill();
  if (WARM) {
    g.fillStyle = WARMC + '.26)';
    g.beginPath();
    g.ellipse(0, 1.5, O.bot * 1.3, 3, 0, 0, TAU);
    g.fill();
  }
  g.strokeStyle = COL.shade + '.45)';
  g.lineWidth = 0.55;
  g.lineCap = 'round';
  const bend = clamp(P.lean, -0.6, 0.6) * 4;
  g.beginPath();
  g.moveTo(-O.bot * 0.55, -4.4);
  g.quadraticCurveTo(-O.bot * 0.3, -3.4 + bend * 0.3, -O.bot * 0.05, -3.6 - bend * 0.2);
  g.moveTo(O.bot * 0.1, -4.6);
  g.quadraticCurveTo(O.bot * 0.35, -3.6 + bend * 0.3, O.bot * 0.6, -4 - bend * 0.2);
  g.moveTo(O.top * 0.8, -T * 0.68);
  g.quadraticCurveTo(O.top * 0.45, -T * 0.58 + bend * 0.2, O.top * 0.15, -T * 0.52);
  g.stroke();
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  const pw = O.bot * 0.95;
  if (WT) {
    WR.torsoFront(g, P, t, holster);
    if (WR.keepsScarf()) torsoScarf(g, P, t);
    WR.torsoTop(g, P, t);
    g.restore();
    return;
  }
  if (!TOP) for (const x of [-pw * 0.5, pw * 0.04]) {
    g.fillStyle = COL.pocket[0];
    g.beginPath();
    g.roundRect(x, -T * 0.44, pw * 0.46, T * 0.22, 0.8);
    g.fill();
    g.fillStyle = COL.pocket[1];
    g.fillRect(x, -T * 0.44, pw * 0.46, T * 0.07);
  }
  g.save();
  g.translate(O.top * 0.3 + 0.9, -T * 0.9);
  g.rotate(clamp(-P.lean * 0.6, -0.7, 0.7));
  inked(g, '#c8423a', () => g.roundRect(-0.9, 0, 1.8, 2.4, 0.3), 0.7);
  g.fillStyle = GOLD;
  g.fillRect(-0.15, 0, 0.3, 2.4);
  goldStar(g, 0, 3.4, 1.5);
  g.restore();
  const a = [O.top - 0.5, -T + 1];
  const b = [-O.bot + 1, -2.6];
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = COL.strap;
  g.lineWidth = 1.8;
  g.stroke();
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let k = 1; k <= 4; k++) {
    const p = [lerp(a[0], b[0], k / 5), lerp(a[1], b[1], k / 5)];
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(ang + PI / 2);
    g.fillStyle = GOLD;
    g.fillRect(-0.6, -1.6, 1.2, 2.2);
    g.fillStyle = '#d99a52';
    g.fillRect(-0.45, -2.4, 0.9, 0.9);
    g.restore();
  }
  inked(g, COL.strap, () => g.roundRect(-O.bot - 0.3, -2.6, O.bot * 2 + 0.6, 2.4, 0.8), 1.1);
  inked(g, GOLD, () => g.roundRect(O.bot * 0.35, -3, 2.2, 3.2, 0.5), 0.8);
  // His pistol rides in the holster whenever another gun is in his hand.
  if (holster) {
    g.save();
    g.translate(-O.bot * 0.15, -0.6);
    g.rotate(0.25);
    inked(g, '#e8dcbc', () => g.roundRect(-0.9, -3.4, 2.2, 3, 0.6), 0.8);
    inked(g, '#6b4424', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 1);
    g.fillStyle = '#5a371c';
    g.fillRect(-1.2, -0.6, 2.6, 1.4);
    g.restore();
  }
  const sway = Math.sin(t * (P.vx ? 11 : 2)) * (P.vx ? 0.9 : 0.35) - P.vx * 0.006;
  const GH = COL.ghillie;
  if (GH) for (let k = 0; k < 3; k++) {
    const x = -O.top - 0.6 + k * 1.4;
    g.strokeStyle = GH[k];
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, -T + 0.4);
    g.lineTo(x + sway * (1 + k * 0.15) - 0.6, -T + 4.4 + k * 0.8);
    g.stroke();
  }
  torsoScarf(g, P, t);
  WR.torsoTop(g, P, t);
  g.restore();
}
// The red scarf round his neck and its short end down the front: part of him in every outfit (heroes.js).
function torsoScarf(g, P) {
  const T = O.torso;
  g.save();
  g.translate(O.top * 0.15, -T + 1.5);
  g.rotate(clamp(-0.08 - P.lean * 0.8 + (P.vx ? 0.1 : 0), -1.2, 1.2));
  inked(g, SCARF, () => g.roundRect(-1.6, 0, 3.6, 7.5, 1.2), 1.4);
  g.fillStyle = SCARF_DARK;
  g.fillRect(-1, 5.8, 2.4, 0.8);
  g.restore();
  inked(g, SCARF, () => g.roundRect(-O.top - 1.6, -T - 2.8, O.top * 2 + 3.2, 4.4, 2.2), 1.4);
}
// His own rifle, slung across his back when it isn't in his hands: walnut stock with tally marks, cloth-wrapped barrel, gold scope.
export function slungRifle(g, P, r, t) {
  const bb = add(r.hip, r.R(2, -1));
  g.save();
  g.translate(bb[0], bb[1]);
  g.rotate(P.lean - 2.25 + Math.sin(t * (P.vx ? 11 : 2)) * 0.02);
  rifleArt(g);
  g.restore();
}
// Before Parker's rifle (Areas 1-2, Adrian Nov 17): a military rucksack on his back instead. Olive canvas with a weave, a lid with two
// buckled straps, webbing rows, a side pouch, a tan bedroll on top, a rubbed base, a strap over the shoulder. Hip frame, back is -x. Mine.
let PACK = false;
export const setPack = (on) => (PACK = !!on);
// The campaign Sniper's pack: always on his back, every area, film and fight (Adrian, Nov 22). heroes.js setWear turns it on, on the
// campaign page only, so Practice and PvP keep his own look. The wardrobe was cut back to what he starts in on Dec 14 (Adrian): the capes,
// the two hats, the two leather coats and the black pack drawn for this body are in git before that day.
let BAG = false;
export const setBag = (on) => (BAG = !!on);
// What he wears from the wardrobe: heroes.js setWear passes the save's `wear`, on the campaign page only. back 1 is the Courier's Pack.
// top: three jackets to pick from (Dec 15, Adrian turned down the long coat: "i dont like that mafia coat"), looks mine: 1 the Storm
// Shell, 2 the Breach Rig, 3 the Ridge Bomber. Only the one in heroes.js CLOTHES is in the game; delete the other two once he's picked.
let TOP = 0;
let BACKW = 0;
// Dec 15: tops 2-5, backs 2-5 and caps, masks and trousers from 1 are the four sets in wardrobe.js; the Breach Rig and Ridge Bomber stay
// reachable as `jacket` (2, 3) for a preview page until Adrian picks.
export const setWearing = (w) => {
  TOP = (w?.top ?? 0) === 1 ? 1 : (w?.jacket ?? 0);
  BACKW = (w?.back ?? 0) === 1 ? 1 : 0;
  WR.setWardrobe(w);
};
export const outfitKey = () => `${BAG ? 1 : 0}${TOP}${BACKW}${KIT}${WR.wardrobeKey()}`;
// Whether the long parts swing on springs (a fight, or a film that says where he is) or hang at rest (portraits, other films).
let LIVE = false;
const JACKETS = [
  null,
  { near: '#24272e', far: '#191b20', light: '#3b4049', w: 5.4 },
  { near: '#2b2e34', far: '#1d1f24', light: '#5c626c', w: 4.6 },
  { near: '#2c2f36', far: '#1b1c21', light: '#3d4149', w: 6 },
];
const RED = '#b5352e';
// A sleeve to the wrist over the whole arm, then what each jacket has on it.
function jacketSleeve(g, S, A, near) {
  const K = JACKETS[TOP];
  const c = near ? K.near : K.far;
  const w = [lerp(A.j[0], A.e[0], 0.62), lerp(A.j[1], A.e[1], 0.62)];
  const arm = () => {
    g.beginPath();
    g.moveTo(S[0], S[1]);
    g.lineTo(A.j[0], A.j[1]);
    g.lineTo(w[0], w[1]);
  };
  g.save();
  g.lineCap = g.lineJoin = 'round';
  for (const [col, lw] of [[INK, K.w + 1.9], [c, K.w]]) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    arm();
    g.stroke();
  }
  // Along one bone: x runs down it, y across.
  const on = (p, q, f) => {
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(angOf(p, q));
    f(Math.hypot(q[0] - p[0], q[1] - p[1]));
    g.restore();
  };
  if (TOP === 1) {
    // A taped red seam down the outside, a storm cuff.
    g.strokeStyle = near ? RED : '#6e231f';
    g.lineWidth = 0.8;
    arm();
    g.stroke();
    on(A.j, A.e, (l) => inked(g, '#15161a', () => g.roundRect(l * 0.5, -K.w * 0.5 - 0.3, 2.2, K.w + 0.6, 0.6), 0.7));
  } else if (TOP === 2) {
    // Plates: a cap on the shoulder with a steel edge, a guard on the forearm.
    on(A.j, A.e, (l) => {
      inked(g, near ? '#3c4048' : '#2a2d33', () => g.roundRect(0.4, -3, l * 0.6, 5.2, 1.4), 1);
      g.fillStyle = K.light;
      g.fillRect(1.2, -2.2, l * 0.6 - 1.8, 0.6);
    });
    on(S, A.j, () => {
      inked(g, near ? '#454a53' : '#2e3138', () => {
        g.moveTo(-3, -4);
        g.quadraticCurveTo(2, -6.2, 7.2, -4);
        g.lineTo(7.8, 3.4);
        g.quadraticCurveTo(2, 5.4, -3, 3.6);
        g.closePath();
      }, 1.3);
      // Its lit top, the steel lip, a red bar.
      g.fillStyle = 'rgba(220,228,240,.16)';
      g.beginPath();
      g.ellipse(2.4, -3.4, 3.8, 1, 0, 0, TAU);
      g.fill();
      g.strokeStyle = near ? '#a9b0b8' : K.light;
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(6.5, -3.2);
      g.quadraticCurveTo(7.2, 0, 6.9, 2.8);
      g.stroke();
      if (near) {
        g.fillStyle = RED;
        g.fillRect(3, -1.6, 1.3, 3.6);
      }
    });
  } else {
    // Quilting: the sleeve in fat rolls, each lapping the next, lit along its top; a grey ribbed cuff, a red pull on the shoulder.
    for (const [p, q, n] of [[A.j, w, 2], [S, A.j, 3]]) on(p, q, (l) => {
      for (let k = n - 1; k >= 0; k--) {
        const x = (l * (k + 0.5)) / n;
        inked(g, c, () => g.ellipse(x, 0, l / n * 0.72, K.w * 0.6, 0, 0, TAU), 0.8);
        g.fillStyle = near ? 'rgba(205,215,235,.2)' : 'rgba(205,215,235,.08)';
        g.beginPath();
        g.ellipse(x - 0.1, -K.w * 0.32, l / n * 0.42, 0.75, 0, 0, TAU);
        g.fill();
      }
    });
    on(A.j, A.e, (l) => {
      inked(g, near ? '#4d525b' : '#33373e', () => g.roundRect(l * 0.52, -K.w * 0.5, 2.4, K.w, 0.8), 0.7);
      g.strokeStyle = 'rgba(0,0,0,.45)';
      g.lineWidth = 0.35;
      g.beginPath();
      for (const y of [-1.6, 0, 1.6]) g.moveTo(l * 0.52 + 0.3, y), g.lineTo(l * 0.52 + 2.1, y);
      g.stroke();
    });
    if (near) on(S, A.j, () => inked(g, RED, () => g.roundRect(1.8, 0.6, 0.9, 2.4, 0.3), 0.4));
  }
  g.restore();
}
// The jacket below the belt and behind the neck, under the harness. Hip frame, leaned; he faces +x.
function jacketBody(g, P) {
  const K = JACKETS[TOP];
  const T = O.torso;
  const B = O.bot;
  if (TOP === 1) {
    // The skirt of the shell over the hips, longer behind, its red drawcord; the hood bunched behind his neck.
    inked(g, K.near, () => {
      g.moveTo(-B - 0.4, -2);
      g.lineTo(B + 0.4, -2);
      g.quadraticCurveTo(B + 1.4, 2, B + 0.6, 4);
      g.quadraticCurveTo(0, 5.6, -B - 1.8, 6.4);
      g.quadraticCurveTo(-B - 1.4, 2, -B - 0.4, -2);
      g.closePath();
    }, 1.3);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-B - 0.6, 0, B * 2 + 1, 1.2);
    inked(g, K.light, () => {
      g.moveTo(-1, -T - 1);
      g.quadraticCurveTo(-6, -T - 6, -11.4, -T - 2.6);
      g.quadraticCurveTo(-13.4, -T + 2.4, -8.6, -T + 4.4);
      g.quadraticCurveTo(-4, -T + 4.8, -1, -T + 2.4);
      g.closePath();
    }, 1.3);
    g.fillStyle = '#121317';
    g.beginPath();
    g.ellipse(-6.6, -T - 0.6, 3.8, 1.7, -0.2, 0, TAU);
    g.fill();
  } else if (TOP === 2) {
    // Plates hung from the belt over the hips, steel along their feet.
    for (const [x, w, c] of [[-B - 1.6, 6, '#2b2e34'], [1.4, 6.6, '#3c4048']]) {
      inked(g, c, () => g.roundRect(x, -1.4, w, 6.8, [0.6, 0.6, 2.4, 2.4]), 1.1);
      g.fillStyle = K.light;
      g.fillRect(x + 1, 3.8, w - 2, 0.6);
    }
  } else {
    // A ribbed grey hem under the puffed waist, a thick quilted collar.
    inked(g, '#4d525b', () => g.roundRect(-B - 0.6, -0.6, B * 2 + 1.2, 3.4, 1.2), 1.1);
    g.strokeStyle = 'rgba(0,0,0,.4)';
    g.lineWidth = 0.4;
    g.beginPath();
    for (let x = -B + 0.6; x < B; x += 1.3) g.moveTo(x, -0.2), g.lineTo(x, 2.4);
    g.stroke();
    inked(g, K.light, () => g.roundRect(-O.top - 3.4, -T - 3, O.top * 2 + 5, 5.6, 2.6), 1.2);
  }
}
// The Courier's Pack: a small leather pack worn high between the shoulders (Adrian, Dec 15: "it should always be up, like upper back,
// not low"), its flap buckled in brass, a strap over the near shoulder.
function courierPack(g, P, r) {
  const T = O.torso;
  const B = O.bot;
  const x = -B - 9.6;
  const y = -T - 2;
  const w = B + 6.8;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.lineCap = 'round';
  for (const [c, lw] of [[INK, 3], ['#4a3324', 1.7]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(-4, -T * 0.46);
    g.lineTo(-2.4, -T - 1.4);
    g.lineTo(2, -T - 0.2);
    g.stroke();
  }
  // The side pocket, the body, its worn foot.
  inked(g, '#2b1e17', () => g.roundRect(x - 2, y + 5.4, 3.6, 5.2, 1.2), 1);
  inked(g, '#3a281d', () => g.roundRect(x, y, w, 12.4, [3.4, 2, 2, 2.8]), 1.4);
  g.fillStyle = 'rgba(0,0,0,.34)';
  g.fillRect(x + 0.8, y + 9.8, w - 1.6, 1.8);
  // The flap with its stitching, the strap and buckle.
  inked(g, '#4a3324', () => {
    g.moveTo(x - 0.6, y + 2.4);
    g.quadraticCurveTo(x, y - 0.9, x + 3.4, y - 0.9);
    g.lineTo(x + w - 0.6, y - 0.6);
    g.lineTo(x + w - 0.4, y + 5.8);
    g.quadraticCurveTo(x + w / 2, y + 8, x - 0.4, y + 5.8);
    g.closePath();
  }, 1.2);
  g.fillStyle = 'rgba(255,220,180,.2)';
  g.fillRect(x + 2.4, y + 0.2, w - 4.4, 0.6);
  g.setLineDash([0.6, 0.6]);
  g.strokeStyle = 'rgba(226,190,140,.5)';
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(x + 0.6, y + 4.8);
  g.quadraticCurveTo(x + w / 2, y + 6.8, x + w - 1.2, y + 4.8);
  g.stroke();
  g.setLineDash([]);
  inked(g, '#2b1e17', () => g.rect(x + 3, y + 3.4, 1.6, 6), 0.6);
  inked(g, '#c9a24a', () => g.roundRect(x + 2.3, y + 6, 3, 2.2, 0.5), 0.6);
  g.restore();
}
export function backpack(g, P, r, t = 0) {
  if (WR.back(g, P, r, t, LIVE)) return;
  if (BACKW === 1) return courierPack(g, P, r);
  const T = O.torso;
  const B = O.bot;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const [OD, OD_D, OD_L, WEB] = COL.pack;
  const line2 = (c, w, pts) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.stroke();
  };
  // The strap over the shoulder, peeking above it.
  g.lineCap = 'round';
  line2(INK, 2.6, [[-B - 3, -T + 1], [-3, -T - 1.6], [1.5, -T - 0.4]]);
  line2(WEB, 1.4, [[-B - 3, -T + 1], [-3, -T - 1.6], [1.5, -T - 0.4]]);
  // The side pouch, at the back.
  inked(g, OD_D, () => g.roundRect(-B - 9.2, -T * 0.66, 4.4, 7.4, 1.4), 1.2);
  inked(g, OD, () => g.roundRect(-B - 9.6, -T * 0.66 - 0.4, 5, 2.6, 1), 0.9);
  g.fillStyle = '#9a9680';
  g.fillRect(-B - 7.6, -T * 0.66 + 1.6, 1, 1);
  // The main bag.
  const bag = () => g.roundRect(-B - 6, -T - 0.6, B + 4, T - 0.6, [3, 2, 1.6, 2.6]);
  inked(g, OD, bag, 1.4);
  g.save();
  g.beginPath();
  bag();
  g.clip();
  // Canvas weave: fine cross hatching, a lit top edge, a shaded bottom and back.
  g.lineWidth = 0.25;
  g.strokeStyle = 'rgba(255,250,210,.07)';
  g.beginPath();
  for (let k = -24; k < 8; k += 1.1) {
    g.moveTo(-B - 6 + k, -T - 1);
    g.lineTo(-B - 6 + k + 14, -1);
  }
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.12)';
  g.beginPath();
  for (let k = -8; k < 24; k += 1.1) {
    g.moveTo(-B - 6 + k, -T - 1);
    g.lineTo(-B - 6 + k - 14, -1);
  }
  g.stroke();
  g.fillStyle = OD_L;
  g.globalAlpha = 0.5;
  g.fillRect(-B - 5.6, -T - 0.4, B + 3, 1);
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.22)';
  g.fillRect(-B - 6, -T - 1, 1.6, T);
  g.fillRect(-B - 6, -5, B + 5, 4);
  // Webbing rows with their bar tacks.
  for (const y of [-T * 0.52, -T * 0.38]) {
    g.fillStyle = WEB;
    g.fillRect(-B - 5.4, y, B + 3, 1.1);
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(-B - 5.4, y, B + 3, 0.3);
    g.fillStyle = OD_D;
    for (let x = -B - 4.4; x < -2; x += 2.4) g.fillRect(x, y - 0.1, 0.5, 1.3);
  }
  // The rubbed base, scuffed.
  g.fillStyle = WEB;
  g.fillRect(-B - 6, -3.2, B + 5, 2.2);
  g.fillStyle = 'rgba(200,190,150,.14)';
  for (const x of [-B - 4.6, -B - 1.8, -B + 1]) g.fillRect(x, -2.9, 1.2, 0.4);
  g.restore();
  // The lid, its stitching, and two straps down over the bag to buckles.
  const lid = () => g.roundRect(-B - 6.8, -T - 1.6, B + 4.6, 4.6, [2.6, 2, 1.4, 1.4]);
  inked(g, OD_D, lid, 1.3);
  g.setLineDash([0.6, 0.6]);
  line2('rgba(220,210,160,.35)', 0.3, [[-B - 6, -T + 2.2], [-3, -T + 2.2]]);
  g.setLineDash([]);
  g.fillStyle = 'rgba(255,250,210,.12)';
  g.fillRect(-B - 6, -T - 1.2, B + 3, 0.5);
  for (const x of [-B - 4.4, -B - 0.4]) {
    inked(g, WEB, () => g.rect(x, -T + 1.8, 1.4, 4.4), 0.6);
    inked(g, '#a8a690', () => g.roundRect(x - 0.4, -T + 4.4, 2.2, 1.6, 0.4), 0.6);
    g.fillStyle = '#4a4a3c';
    g.fillRect(x + 0.3, -T + 4.9, 0.8, 0.6);
  }
  // The bedroll strapped on top: tan canvas rolled, its spiral end, two ties.
  inked(g, '#7a6a48', () => g.roundRect(-B - 7.4, -T - 4.6, B + 5.4, 3.4, 1.7), 1.2);
  g.fillStyle = 'rgba(255,240,200,.18)';
  g.fillRect(-B - 6.4, -T - 4.2, B + 3.6, 0.6);
  inked(g, '#8c7c56', () => g.ellipse(-B - 7.2, -T - 2.9, 1.4, 1.7, 0, 0, TAU), 0.9);
  g.strokeStyle = 'rgba(60,44,20,.7)';
  g.lineWidth = 0.35;
  g.beginPath();
  g.arc(-B - 7.2, -T - 2.9, 0.8, 0.3, TAU * 0.85);
  g.stroke();
  for (const x of [-B - 4.8, -B - 0.8]) inked(g, WEB, () => g.rect(x, -T - 4.9, 1, 4), 0.5);
  g.restore();
}
// The same rifle in his hands (drawGun's SNIPER_GUN: fights, films, the bag): butt at -7, muzzle about MUZZLE's 48.
// How far the held rifle's sling hangs below it (4.1 as drawn; a poster holding it upright pulls it to 0.6).
let SLING_SAG = 4.1;
export const slingSag = (d = 4.1) => (SLING_SAG = d);
export function heldRifle(g, y) {
  g.save();
  g.translate(-7, y);
  g.scale(1.8, 1.8);
  rifleArt(g);
  g.restore();
}
// Stock on the left at 0, barrel to the right along y 0, muzzle at 29.5. One walnut piece from the butt through the pistol grip to a
// forend under the barrel (Nov 20, Adrian: the old short wedge read unfinished; more texture). Flat fills only: the loose one is live.
function rifleArt(g) {
  const strokes = (c, w, segs) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (const s of segs) {
      g.moveTo(s[0], s[1]);
      if (s.length === 4) g.lineTo(s[2], s[3]);
      else g.quadraticCurveTo(s[2], s[3], s[4], s[5]);
    }
    g.stroke();
  };
  // Fill, texture inside the shape, then the ink edge over it.
  const part = (fill, path, w, tex) => {
    g.beginPath();
    path();
    g.fillStyle = fill;
    g.fill();
    g.save();
    g.clip();
    tex();
    g.restore();
    g.beginPath();
    path();
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  };
  const stock = () => {
    g.moveTo(0.2, -2.3);
    g.lineTo(3.6, -2.0);
    g.quadraticCurveTo(5.4, -1.8, 6.6, -0.9);
    g.lineTo(13.8, 0.1);
    g.lineTo(21.2, 0.3);
    g.quadraticCurveTo(22.4, 0.5, 22.2, 1.3);
    g.quadraticCurveTo(22, 2.1, 20.8, 2.2);
    g.lineTo(11.2, 2.4);
    g.lineTo(8.4, 2.2);
    g.quadraticCurveTo(7.8, 4.1, 6.4, 4.2);
    g.lineTo(5.2, 3.9);
    g.quadraticCurveTo(4.8, 2.8, 3.4, 3.0);
    g.lineTo(0.4, 3.6);
    g.quadraticCurveTo(-0.3, 0.6, 0.2, -2.3);
    g.closePath();
  };
  // The barrel under everything, so the forend cradles it and the receiver sits over its breech.
  part('#59657a', () => g.roundRect(12, -1.1, 17.5, 1.9, 0.6), 1, () => {
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(12, 0.2, 18, 0.7);
    strokes('rgba(214,226,244,.55)', 0.35, [[12.5, -0.55, 29.2, -0.55]]);
  });
  // The cloth wrap on the bare barrel: tan, wound on the bias.
  part('#b8a476', () => g.rect(23, -1.25, 2.8, 2.2), 0.5, () => {
    strokes('rgba(70,48,22,.6)', 0.25, [[22.6, 1, 23.8, -1.3], [23.5, 1, 24.7, -1.3], [24.4, 1, 25.6, -1.3], [25.3, 1, 26.5, -1.3]]);
    g.fillStyle = 'rgba(255,246,210,.3)';
    g.fillRect(23, -1.25, 2.8, 0.5);
  });
  // The crown at the muzzle.
  part('#2e3644', () => g.roundRect(28.3, -1.35, 1.5, 2.4, 0.4), 0.6, () => {});
  // Walnut: a lit top, a shaded belly, grain running the length and round the butt, a knot, checkering on the grip, the tally marks.
  part('#7a4a28', stock, 1.3, () => {
    g.fillStyle = 'rgba(40,16,4,.34)';
    g.fillRect(0, 1.5, 23, 3);
    g.fillStyle = 'rgba(40,16,4,.2)';
    g.fillRect(0, 3, 9, 1.5);
    strokes('rgba(255,206,150,.38)', 0.45, [[0.6, -1.85, 3.6, -1.55], [3.6, -1.55, 5.6, -1.3, 6.8, -0.5], [14, 0.7, 21, 0.85]]);
    strokes('rgba(44,20,6,.55)', 0.2, [
      [0.5, -0.9, 3, -1.2, 6, -0.5], [0.6, 0.4, 3.2, 0, 5.4, 0.8], [0.7, 1.7, 2.8, 1.4, 4.6, 2.0], [1, 2.8, 2.6, 2.4, 3.8, 2.6],
      [13.2, 1.3, 17, 1.1, 21.4, 1.3], [13.4, 1.85, 17.4, 1.65, 21, 1.95], [6.6, 0.4, 7.2, 1.6, 6.6, 3.2],
    ]);
    g.strokeStyle = 'rgba(44,20,6,.6)';
    g.lineWidth = 0.22;
    g.beginPath();
    g.ellipse(3.9, -0.7, 0.75, 0.4, -0.1, 0, TAU);
    g.stroke();
    strokes('rgba(30,12,2,.6)', 0.14, [[5.6, 2.2, 7.2, 3.8], [6.1, 2.1, 7.6, 3.4], [6.6, 2.1, 7.8, 3.0], [7.6, 2.3, 5.9, 3.9], [7.9, 2.7, 6.6, 4.0], [7.1, 2.1, 5.6, 3.3]]);
    strokes(CREAM, 0.32, [[1.2, 1.1, 1.2, 2.5], [1.85, 1.1, 1.85, 2.5], [2.5, 1.1, 2.5, 2.5], [3.15, 1.1, 3.15, 2.5]]);
    g.fillStyle = 'rgba(255,224,180,.3)';
    for (const [x, y] of [[4.6, 0.6], [15.6, 1.0], [18.8, 0.4], [10.2, 1.5]]) g.fillRect(x, y, 0.5, 0.25);
  });
  // The butt pad.
  part('#241a14', () => g.roundRect(-0.6, -2.3, 1.1, 5.9, 0.4), 0.6, () => {});
  // Trigger guard and trigger, under the receiver ahead of the grip.
  strokes(INK, 0.6, [[8.6, 2.3, 9.6, 4.2, 11.4, 2.4]]);
  strokes(INK, 0.45, [[9.8, 2.3, 9.5, 3.3]]);
  // The receiver: blued steel, a lit edge, the ejection port, two screws.
  part('#3a465a', () => g.roundRect(6.2, -2.3, 7.6, 3.0, 0.9), 1.2, () => {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(6, -0.1, 8, 1);
    strokes('rgba(196,212,236,.5)', 0.35, [[6.9, -1.75, 13.1, -1.75]]);
    g.fillStyle = '#1b2230';
    g.fillRect(9.6, -1.4, 2.4, 0.75);
    g.fillStyle = 'rgba(214,226,244,.6)';
    for (const x of [7.4, 12.8]) g.fillRect(x - 0.2, -0.4, 0.4, 0.4);
  });
  // The bolt handle, down at the back of the receiver, a ball on its end.
  strokes(INK, 1.1, [[9.4, -0.9, 9.2, 0.6, 8.6, 1.3]]);
  strokes('#55647c', 0.45, [[9.4, -0.9, 9.2, 0.6, 8.6, 1.3]]);
  part('#4a576e', () => g.arc(8.5, 1.45, 0.85, 0, TAU), 0.55, () => {
    g.fillStyle = 'rgba(214,226,244,.7)';
    g.fillRect(8.1, 0.9, 0.45, 0.35);
  });
  // The scope: two rings down to the receiver, a gold tube with dark bands, the turret, the bells, glass in front.
  for (const x of [7.4, 11.6]) part('#2a3240', () => g.rect(x, -3.4, 1.3, 1.3), 0.5, () => {});
  part(GOLD, () => g.roundRect(6, -6.1, 9.5, 3, 1.4), 1.1, () => {
    g.fillStyle = 'rgba(120,70,10,.35)';
    g.fillRect(6, -4.1, 10, 1.1);
    strokes('rgba(255,252,226,.75)', 0.4, [[6.8, -5.4, 14.6, -5.4]]);
    g.fillStyle = '#7a5418';
    for (const x of [7.6, 12.2]) g.fillRect(x, -6.2, 0.5, 3.2);
  });
  part('#d9a032', () => g.roundRect(9.6, -7.6, 1.6, 1.8, 0.4), 0.7, () => {
    strokes('rgba(90,56,10,.6)', 0.18, [[10, -7.6, 10, -5.8], [10.5, -7.6, 10.5, -5.8], [11, -7.6, 11, -5.8]]);
  });
  part('#d9a032', () => g.roundRect(4.8, -6.8, 2.2, 4.4, 0.8), 1, () => {
    g.fillStyle = 'rgba(120,70,10,.35)';
    g.fillRect(4.8, -4.2, 2.4, 1.8);
  });
  part('#d9a032', () => g.roundRect(14.5, -6.6, 2, 4, 0.8), 1, () => {
    g.fillStyle = 'rgba(120,70,10,.35)';
    g.fillRect(14.5, -4.2, 2.2, 1.6);
  });
  g.fillStyle = '#8fb8cc';
  g.fillRect(16.25, -6, 0.55, 2.8);
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.fillRect(16.3, -5.7, 0.35, 0.8);
  // The sling, swivel to swivel, its stitched edge; pulled taut along the stock when held upright (poster.js, `slingSag`).
  const sling = [[2.2, 3.5, 12, 3.5 + SLING_SAG, 19.6, 2.4]];
  strokes(INK, 1.8, sling);
  strokes('#6b4a28', 0.9, sling);
  g.setLineDash([0.5, 0.6]);
  strokes('rgba(255,226,180,.45)', 0.18, [[2.6, 3.7, 12, 3.2 + SLING_SAG, 19.2, 2.6]]);
  g.setLineDash([]);
  for (const [x, y] of [[2.2, 3.5], [19.6, 2.4]]) part('#d9a032', () => g.arc(x, y, 0.55, 0, TAU), 0.4, () => {});
}

// Behind the gun: the scarf's tail, the slung rifle, far arm, legs, smock.
function paintBack(g, P, r, t, look) {
  WR.behind(g, P, r, t, LIVE);
  if (P.vx && WR.keepsScarf()) {
    const base = add(r.sh, r.R(-O.top, -1));
    const tip = add(base, [-5 - P.vx * 0.02, 3 - P.vx * 0.006]);
    inked(g, SCARF, () => {
      g.moveTo(base[0], base[1] - 1.5);
      g.quadraticCurveTo(lerp(base[0], tip[0], 0.5), lerp(base[1], tip[1], 0.5) - 1.5, tip[0], tip[1]);
      g.lineTo(tip[0] + 1.2, tip[1] + 2.2);
      g.quadraticCurveTo(lerp(base[0], tip[0], 0.5) + 1, lerp(base[1], tip[1], 0.5) + 2, base[0] + 1, base[1] + 2.2);
    }, 1.3);
  }
  // In the campaign his pack is always on (Adrian, Nov 22), the rifle slung over it; films that draw the pack themselves pass noBag.
  // The pack shows with the rifle in his hands too (Nov 28, Adrian: always visible).
  if ((BAG && !look.noBag) || PACK) backpack(g, P, r, t);
  if (look.slung && !PACK) slungRifle(g, P, r, t);
  const hs = P.hands || [];
  limb(g, O.limbW, [r.fS, r.farArm.j, r.farArm.e], false);
  if (!WR.sleeve(g, r.fS, r.farArm, false)) {
    wrap(g, r.farArm, r.farArm.j);
    if (TOP) jacketSleeve(g, r.fS, r.farArm, false);
    else tube(g, r.fS, r.farArm.j, 3.2, COL.camoFar, 1.8);
  }
  hand(g, r.farArm.e, O.handR * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  WR.handOver(g, r.farArm, false);
  if (RIG) glove(g, r.farArm, false);
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    if (WR.leg(g, r.hips[i], L, P.feet[i].ang || 0, near, P, t)) continue;
    limb(g, O.limbW + 0.4, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, 4.2, near ? COL.pants : COL.pantsFar, 2.2);
    legLoop(g, r.hips[i], L.j, near);
    g.save();
    g.translate(L.j[0], L.j[1]);
    g.rotate(Math.atan2(L.e[1] - L.j[1], L.e[0] - L.j[0]));
    inked(g, COL.pad[near ? 0 : 1], () => g.roundRect(-1.2, -O.limbW * 0.5 - 1, 4.2, O.limbW + 2, 1.1), 0.9);
    g.restore();
    shoe(g, L.e, P.feet[i].ang || 0, near);
  }
  WR.hipsOver(g, P, r);
  drawTorso(g, P, r, t, look.holster);
  // The harness with its steel eight and the pouches, always on (Nov 28, Adrian: from the vent film, "default anytime anywhere"). A set's
  // jacket brings its own gear instead (wardrobe.js).
  if (WR.hidesKit()) return;
  harness(g, P, r);
  if (!look.noGear) pouches(g, P, r);
}
// The rope gloves: tan leather over the mitten's back, a dark cuff strap.
function glove(g, A, near) {
  const [x, y] = A.e;
  const a = angOf(A.j, A.e);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = near ? '#9a7448' : '#7a5a36';
  g.beginPath();
  g.arc(-0.4, 0, O.handR * 0.82, Math.PI * 0.55, Math.PI * 1.45);
  g.closePath();
  g.fill();
  inked(g, '#2a2018', () => g.roundRect(-O.handR - 1.6, -O.handR * 0.8, 2, O.handR * 1.6, 0.5), 0.6);
  g.restore();
}
// A webbing loop round the top of each thigh.
function legLoop(g, hip, knee, near) {
  const p = [lerp(hip[0], knee[0], 0.32), lerp(hip[1], knee[1], 0.32)];
  const a = angOf(hip, knee) + PI / 2;
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(a);
  inked(g, near ? '#26241f' : '#1b1a16', () => g.roundRect(-3.3, -0.9, 6.6, 1.8, 0.5), 0.7);
  g.restore();
}
// The harness over the smock: two shoulder straps to a waist belt, a chest strap with a steel buckle, the belay loop at the front with a
// steel carabiner and a figure-eight descender hanging off it. Black webbing, steel, no gold (it's work kit).
function harness(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const web = '#1f1e1b';
  const strap = (x0, y0, x1, y1) => {
    g.lineCap = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.strokeStyle = web;
    g.lineWidth = 1.5;
    g.stroke();
  };
  strap(-O.top * 0.55, -T + 0.2, -O.bot * 0.5, -2.2);
  strap(O.top * 0.75, -T + 0.4, O.bot * 0.55, -2.2);
  strap(-O.bot * 0.75, -T * 0.58, O.bot * 0.85, -T * 0.62);
  inked(g, '#9aa1a8', () => g.roundRect(0.4, -T * 0.66, 2.4, 1.6, 0.4), 0.6);
  inked(g, web, () => g.roundRect(-O.bot - 0.6, -3.2, O.bot * 2 + 1.2, 3, 0.8), 1);
  g.fillStyle = 'rgba(255,255,255,.1)';
  g.fillRect(-O.bot, -3, O.bot * 2, 0.6);
  // The belay loop, the carabiner and the eight.
  g.strokeStyle = '#c9ced4';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(O.bot * 0.55, 1.3, 1.4, 2.2, 0.2, 0, TAU);
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 0.5;
  g.stroke();
  inked(g, '#b8bec6', () => {
    g.ellipse(O.bot * 0.62, 4.6, 1.6, 1.6, 0, 0, TAU);
    g.moveTo(O.bot * 0.62 + 1.2, 7.4);
    g.ellipse(O.bot * 0.62, 7.4, 1.2, 1.2, 0, 0, TAU);
  }, 0.7);
  g.fillStyle = '#2a2a2e';
  g.beginPath();
  g.arc(O.bot * 0.62, 4.6, 0.7, 0, TAU);
  g.fill();
  g.restore();
}
// His pouches (Nov 28, Adrian liked them in the vent film): a chest pouch with three charges, the rope bag at the back of his hip, a
// pouch on the near thigh, in the kit's pack colours. Films that run them by hand (climb.js, drop.js) pass noGear and draw their own.
function pouches(g, P, r) {
  const T = O.torso;
  const [bag, pouch, top] = COL.pack;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, pouch, () => g.roundRect(0.4, -T * 0.6, 6.2, 5.4, 1), 1.1);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(0.9, -T * 0.6 + 0.5, 5.2, 0.5);
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 1.9;
    inked(g, top, () => g.rect(x, -T * 0.6 - 1.8, 1.5, 2.6), 0.6);
    g.fillStyle = '#e3d18e';
    g.fillRect(x, -T * 0.6 - 0.9, 1.5, 0.5);
  }
  inked(g, bag, () => g.roundRect(-8.4, -6, 7, 7.4, 1.6), 1);
  g.restore();
  const L = r.legs[0];
  g.save();
  g.translate(lerp(r.hips[0][0], L.j[0], 0.32), lerp(r.hips[0][1], L.j[1], 0.32));
  g.rotate(angOf(r.hips[0], L.j));
  inked(g, pouch, () => g.roundRect(1, -3, 7.4, 5.2, 1.2), 0.9);
  g.fillStyle = 'rgba(255,255,255,.1)';
  g.fillRect(1.6, -2.4, 6.2, 0.5);
  g.restore();
}
// In front of the gun: the near arm and its hand.
function paintFront(g, r, shape) {
  limb(g, O.limbW, [r.nS, r.nearArm.j, r.nearArm.e], true);
  if (!WR.sleeve(g, r.nS, r.nearArm, true)) {
    wrap(g, r.nearArm, r.nearArm.j);
    if (TOP) jacketSleeve(g, r.nS, r.nearArm, true);
    else tube(g, r.nS, r.nearArm.j, 3.2, COL.camo, 1.8);
  }
  hand(g, r.nearArm.e, O.handR, shape, angOf(r.nearArm.j, r.nearArm.e), true);
  WR.handOver(g, r.nearArm, true);
  if (RIG) glove(g, r.nearArm, true);
}

// ---------- The outline: every picture gets a thick ink edge round its whole shape, thin lines inside ----------
let scratch = null;
// W, H: only that much of c, from its top left (a film's shared layer is often far bigger than the body it holds).
function outlineCanvas(c, w, W = c.width, H = c.height) {
  if (!scratch) scratch = document.createElement('canvas');
  // Grow only: resizing a canvas reallocates it, and films alternate sizes every frame.
  if (scratch.width < W || scratch.height < H) {
    scratch.width = Math.max(scratch.width, W);
    scratch.height = Math.max(scratch.height, H);
  }
  const s = scratch.getContext('2d');
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, W, H);
  s.drawImage(c, 0, 0, W, H, 0, 0, W, H);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = INK;
  s.fillRect(0, 0, W, H);
  const g = c.getContext('2d');
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-over';
  for (let i = 0; i < 8; i++) g.drawImage(scratch, 0, 0, W, H, Math.cos((i * TAU) / 8) * w, Math.sin((i * TAU) / 8) * w, W, H);
  g.restore();
}
// Draw through a canvas of its own, outline it, and lay it down where it belongs (portraits and films, which aren't baked).
let layer = null;
function withOutline(g, box, paint, cap = 4) {
  const m = g.getTransform();
  const k = Math.min(cap, Math.hypot(m.a, m.b) || 1);
  // Only the part of the box on screen (Nov 18: a close-up at maxK 20 painted and outlined the whole body ~12 times, mostly off screen).
  // Cut on the layer's own pixel grid with a margin wider than the outline, so the picture is the same. The screen's corners are taken
  // back into the body's units, so a rotated body (a flip, a roll) is cut too.
  if (m.a * m.d - m.b * m.c) {
    const inv = m.inverse();
    const cw = g.canvas.width, ch = g.canvas.height;
    const xs = [], ys = [];
    for (const [px, py] of [[0, 0], [cw, 0], [0, ch], [cw, ch]]) {
      xs.push(inv.a * px + inv.c * py + inv.e);
      ys.push(inv.b * px + inv.d * py + inv.f);
    }
    const pad = 3;
    const snap = (v, o) => o + Math.floor((v - o) * k) / k;
    const x0 = Math.max(box[0], snap(Math.min(...xs) - pad, box[0]));
    const y0 = Math.max(box[1], snap(Math.min(...ys) - pad, box[1]));
    const x1 = Math.min(box[0] + box[2], Math.max(...xs) + pad);
    const y1 = Math.min(box[1] + box[3], Math.max(...ys) + pad);
    if (x1 <= x0 || y1 <= y0) return;
    box = [x0, y0, x1 - x0, y1 - y0];
  }
  if (!layer) layer = document.createElement('canvas');
  const w = Math.ceil(box[2] * k);
  const h = Math.ceil(box[3] * k);
  if (layer.width < w || layer.height < h) {
    layer.width = Math.max(layer.width, w);
    layer.height = Math.max(layer.height, h);
  }
  const lg = layer.getContext('2d');
  lg.setTransform(1, 0, 0, 1, 0, 0);
  // Clear and paint only the w x h this body uses (the layer keeps the size of the biggest close-up ever drawn).
  lg.clearRect(0, 0, w, h);
  lg.save();
  lg.beginPath();
  lg.rect(0, 0, w, h);
  lg.clip();
  lg.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
  // Lettering on the clothes is painted the right way round for the way he faces (wardrobe.js `facingLeft`).
  WR.facingLeft(m.a * m.d - m.b * m.c < 0);
  paint(lg);
  WR.facingLeft(false);
  lg.restore();
  // Outline only the part this body uses: the layer keeps the size of the biggest close-up ever drawn.
  outlineCanvas(layer, Math.max(1, 0.85 * k), w, h);
  g.drawImage(layer, 0, 0, w, h, box[0], box[1], box[2], box[3]);
}
// A baked sprite's paint: draw, then outline at the sprite's own scale.
const baked = (paint) => (g) => {
  paint(g);
  outlineCanvas(g.canvas, Math.max(1, 0.85 * g.getTransform().a));
};
// One colour over a sprite's shape (the hit flash, the absorb glow), made once per sprite.
const tints = new WeakMap();
function tinted(c, color) {
  let m = tints.get(c);
  if (!m) tints.set(c, (m = {}));
  if (!m[color]) {
    const t = document.createElement('canvas');
    t.width = c.width;
    t.height = c.height;
    const g = t.getContext('2d');
    g.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, t.width, t.height);
    t.box = c.box;
    m[color] = t;
  }
  return m[color];
}

// ---------- The bandanna's tail (Dec 5, Adrian: just the tail, short, black, always moving so you can find him; the motion mine) ----------
// A short black ribbon tied behind his head. Its base angle sits on a spring that points into the wind he feels (the air he runs, jumps
// or falls through, plus a light breeze from in front), and a wave always runs down it like a flag's, faster and wider with speed.
// Fights (stampSniper) and films (sniperBody with o.tail: climb.js `hero`, drop.js; Dec 5, Adrian: every film).
const TAILS = new Map();
const TAIL_N = 5;
const TAIL_SEG = 5;
// Where he is: M0 the canvas at his feet before he's turned, x, y that spot in the world, mx, my world units per M0 unit (f * s, s in a
// fight; 1, 1 in a film, whose M0 is unscaled), f his facing, s his size, id, t. Set by stampSniper, or by a film for one sniperBody.
let TAIL_AT = null;
export const tailAt = () => TAIL_AT;
function tailUnder(g, o, head) {
  const A = TAIL_AT;
  if (!A) return;
  const M = g.getTransform();
  // The knot, behind the head, in this (turned, flipped, rolled) frame, then in the feet frame, then in the world.
  const [kx, ky] = add(head, rot(-O.headRx * 0.75, -O.headRy * 0.15, head[2]));
  const M0 = A.M0;
  const X = M.a * kx + M.c * ky + M.e - M0.e;
  const Y = M.b * kx + M.d * ky + M.f - M0.f;
  const det = M0.a * M0.d - M0.b * M0.c || 1;
  const k = { x: (M0.d * X - M0.c * Y) / det, y: (-M0.b * X + M0.a * Y) / det };
  const { f, s, t, id } = A;
  const ox = A.x;
  const oy = A.y;
  const ax = ox + k.x * A.mx;
  const ay = oy + k.y * A.my;
  let T = TAILS.get(id);
  if (!T || t < T.t || t - T.t > 500) {
    T = { t, ax, ay, vx: 0, vy: 0, a: Math.atan2(80, -f * 120), av: 0, ph: 0 };
    TAILS.set(id, T);
    if (TAILS.size > 32) TAILS.delete(TAILS.keys().next().value);
  } else if (t > T.t) {
    // A cut or a respawn moves him in one frame: the tail goes with him, still swinging, instead of reading it as a gale.
    if (Math.hypot(ax - T.ax, ay - T.ay) > 150) Object.assign(T, { ax, ay, vx: 0, vy: 0 });
    const dt0 = (t - T.t) / 1000;
    const dt = Math.min(dt0, 0.05);
    const e = 1 - Math.exp(-dt / 0.06);
    T.vx += ((ax - T.ax) / dt0 - T.vx) * e;
    T.vy += ((ay - T.ay) / dt0 - T.vy) * e;
    const want = Math.atan2(80 - T.vy, -T.vx - f * 120);
    const n = Math.ceil(dt * 240);
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const d = Math.atan2(Math.sin(want - T.a), Math.cos(want - T.a));
      T.av += (90 * d - 9 * T.av) * h;
      T.a += T.av * h;
    }
    const sp = Math.min(1, Math.hypot(T.vx, T.vy) / 300);
    T.ph = (T.ph + dt * (8 + 12 * sp)) % (TAU * 64);
    Object.assign(T, { t, ax, ay });
  }
  const sp = Math.min(1, Math.hypot(T.vx, T.vy) / 300);
  const amp = 0.3 + 0.2 * sp;
  // A set's mask ties its own tail (wardrobe.js): colour, edge, width, length.
  const ST = BAG ? WR.tailStyle() : null;
  if (ST?.none) return;
  const seg = TAIL_SEG * s * (ST?.len ?? 1);
  // Body units to feet-frame units (1 in a fight, his size in a film).
  const u = s / Math.abs(A.my);
  // Drawn in the feet frame: a ribbon tapering from the knot to a cut point.
  const L = [[k.x, k.y]];
  let wx = ax;
  let wy = ay;
  for (let i = 1; i <= TAIL_N; i++) {
    const a = T.a + Math.sin(T.ph - i * 1.0) * amp * (i / TAIL_N);
    wx += Math.cos(a) * seg;
    wy += Math.sin(a) * seg;
    L.push([(wx - ox) / A.mx, (wy - oy) / A.my]);
  }
  const left = [];
  const right = [];
  for (let i = 0; i < L.length; i++) {
    const a = L[Math.max(0, i - 1)];
    const b = L[Math.min(L.length - 1, i + 1)];
    const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / dl;
    const ny = (b[0] - a[0]) / dl;
    const wd = i === L.length - 1 ? 0 : (2.4 - 1.3 * (i / TAIL_N)) * u * (ST ? ST.w / 2.4 : 1);
    left.push([L[i][0] + nx * wd, L[i][1] + ny * wd]);
    right.push([L[i][0] - nx * wd, L[i][1] - ny * wd]);
  }
  g.save();
  g.setTransform(M0);
  inked(g, ST ? ST.fill : '#17181c', () => poly(g, left.concat(right.reverse())), 1.2 * u);
  g.strokeStyle = ST ? ST.edge : '#3a3c44';
  g.lineWidth = 0.8 * u;
  g.beginPath();
  g.moveTo(L[1][0], L[1][1]);
  for (let i = 2; i < L.length - 1; i++) g.lineTo(L[i][0], L[i][1]);
  g.stroke();
  g.restore();
}

// A costume is what's painted over the shared body: back (everything behind the gun), front (the near arm), head, and its own states.
export const SNIPER_C = { id: 'sn', back: (h, P, r, t, look) => paintBack(h, P, r, t, look), front: (h, r, shape) => paintFront(h, r, shape), head: (h, face, blink, lk) => drawHead(h, face, blink, lk), under: (g, P, r, o, dx, head) => sniperUnder(g, P, r, o, dx, head) };
// Behind the stamped body: the set's long parts on their springs (wardrobe.js), then the bandanna's tail.
function sniperUnder(g, P, r, o, dx, head) {
  if (TAIL_AT && BAG) {
    g.save();
    g.translate(dx, 0);
    WR.under(g, P, r, TAIL_AT, head);
    g.restore();
  }
  tailUnder(g, o, head);
}

const BACK = [-46, -78, 104, 90];
const FRONT = [-34, -66, 80, 82];
const HEAD = [-24, -26, 48, 44];
const ALL = [-50, -84, 112, 98];
const put = (g, c, x, y) => g.drawImage(c, x + c.box[0], y + c.box[1], c.box[2], c.box[3]);

// ---------- What each player is doing, watched frame to frame: landings, flips, turns, stops, the tumble's spin, the head's lag ----------
const live = new Map();
function watch(o) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  let L = live.get(id);
  if (!L || Math.abs(t - L.t) > 1000) {
    L = { t, x: o.x ?? 0, y: o.y ?? 0, hx: o.x ?? 0, hy: o.y ?? 0, vx: 0, vy: 0, g: !!o.ground, j: o.j, f: o.f, fvx: o.vx ?? 0, fall: 0, flipAt: -1e9, landAt: -1e9, landLv: 0, jumpAt: -1e9, goAt: -1e9, turnAt: -1e9, brakeAt: -1e9, dashAt: -1e9, rollOff: true, spin: 0, lag: [0, 0] };
    live.set(id, L);
    if (live.size > 64) live.delete(live.keys().next().value);
  }
  // A shot: the flash jumps up. Its kick starts from whatever the last one left (an automatic's never drops to nothing between rounds).
  const flash = o.flash || 0;
  if (flash > (L.flash || 0) && RECOIL[o.flashGun]) Object.assign(L, { k0: L.shotGun === o.flashGun ? kickAt(t - L.shotAt, RECOIL[o.flashGun].tau, L.k0) : 0, shotAt: t, shotGun: o.flashGun });
  L.flash = flash;
  // The dive and roll run on the time since the press.
  if (o.dash && !L.dash) Object.assign(L, { dashAt: t, dashF: o.f, rollOff: false, rollPart: 0, rollX: 0, rollTh: 0, airStart: !o.ground });
  L.dash = !!o.dash;
  const dt = (t - L.t) / 1000;
  if (dt <= 0) return L;
  const x = o.x ?? 0;
  const y = o.y ?? 0;
  const vx = o.vx ?? 0;
  // Landings by how hard: the fall speed he came down at, and a small give if he lands on the run.
  if (!L.g && o.ground && L.fall > 3) Object.assign(L, { landAt: t, landLv: L.fall < 12 || (Math.abs(vx) > 4 && L.fall < 19) ? 0 : L.fall < 19 ? 1 : 2 });
  if (L.g && !o.ground && (o.vy ?? 0) < -8) L.jumpAt = t;
  if (!o.ground && !L.g && o.j !== undefined && L.j !== undefined && o.j < L.j) L.flipAt = t;
  if (o.ground && o.f !== L.f && Math.abs(vx) > 2) L.turnAt = t;
  // Off from a stand; pulling up from a run (slowing hard the same way, not mid-dash), and speeding up again ends that.
  if (o.ground && Math.abs(L.fvx) < 1 && Math.abs(vx) >= 1) L.goAt = t;
  if (o.ground && L.g && L.rollOff && Math.abs(L.fvx) > 3 && Math.abs(vx) < Math.abs(L.fvx) - 0.4 && vx * L.fvx >= 0 && t - L.brakeAt > BRAKE_MS) L.brakeAt = t;
  if (Math.abs(vx) > Math.abs(L.fvx) + 0.2) L.brakeAt = -1e9;
  // Knocked flying: he spins with the throw, then rights himself on the nearest whole turn.
  const tumbling = !o.ground && (o.hitAgo ?? 1e9) < 700 && Math.abs(vx) > 6.8;
  if (tumbling) L.spin += Math.sign(vx * (o.f || 1)) * 12 * dt;
  else L.spin += (Math.round(L.spin / TAU) * TAU - L.spin) * Math.min(1, dt * 14);
  L.tumbling = tumbling;
  // The head hangs off a spring that follows the body, so it lags on starts, stops and landings.
  const K = 900;
  const D = 21;
  const tvx = (x - L.x) / dt;
  const tvy = (y - L.y) / dt;
  if (Math.abs(x - L.x) > 60 || Math.abs(y - L.y) > 60) {
    L.hx = x;
    L.hy = y;
    L.vx = L.vy = 0;
  } else {
    const n = Math.min(4, Math.ceil(dt * 60));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      L.vx += ((x - L.hx) * K - (L.vx - tvx) * D) * h;
      L.vy += ((y - L.hy) * K - (L.vy - tvy) * D) * h;
      L.hx += L.vx * h;
      L.hy += L.vy * h;
    }
  }
  L.lag = [clamp((L.hx - x) * (o.f || 1), -4, 4), clamp(L.hy - y, -4, 4)];
  L.fall = o.vy ?? 0;
  L.t = t;
  L.x = x;
  L.y = y;
  L.g = !!o.ground;
  L.j = o.j;
  L.f = o.f;
  L.fvx = vx;
  return L;
}

// Which pose now. o carries the room's state (see client.js heroFrame); films pass less, and he just stands, walks or hangs in the air.
function stateOf(o, L, C) {
  const t = o.t ?? 0;
  const hitAgo = o.hitAgo ?? 1e9;
  const n = (state, ph) => [state, Math.floor((((ph % 1) + 1) % 1) * STATES[state][0])];
  // Area 1's club: the page says which pose and frame (crown.js).
  if (o.cs) return [o.cs, clamp(o.ci | 0, 0, STATES[o.cs][0] - 1)];
  if (o.hung) return n('hang', t / 1250);
  if (o.rope) return n('rappel', t / 2600);
  if (o.swing) return ['swing', 0];
  if (o.netted) return n('net', t / 370);
  if (o.bubble) return n('float', t / 1500);
  if (o.stun) return n('stun', t / 1100);
  if (o.absorb) return n('absorb', t / 2400);
  const own = C.state?.(o, L, n);
  if (own) return own;
  const roll = rollState(o, L, t, hitAgo);
  if (roll) return roll;
  if (L.tumbling) return ['tumble', 0];
  if (hitAgo < 480) return ['hit', Math.min(5, Math.floor(hitAgo / 80))];
  // A gear's cast (casts.js), on the ground or in the air.
  const cast = castState(o);
  if (cast) return cast;
  if (!o.ground) {
    const since = t - L.flipAt;
    if (since < DJ_MS) return ['jump2', Math.min(7, Math.floor((since / DJ_MS) * 8))];
    if (t - L.jumpAt < LAUNCH_MS) return ['launch', Math.min(2, Math.floor(((t - L.jumpAt) / LAUNCH_MS) * 3))];
    return ['air', clamp(Math.round(((o.vy ?? 0) + 9) / 3), 0, 6)];
  }
  const lv = L.landLv;
  if (t - L.landAt < LAND_MS[lv]) return ['land', lv * 4 + Math.min(3, Math.floor(((t - L.landAt) / LAND_MS[lv]) * 4))];
  if (t - L.turnAt < TURN_MS) return ['turn', Math.min(5, Math.floor(((t - L.turnAt) / TURN_MS) * 6))];
  if (t - L.brakeAt < BRAKE_MS) return ['skid', Math.min(7, Math.floor(((t - L.brakeAt) / BRAKE_MS) * 8))];
  if (o.throwing > 0) return ['cast', Math.min(5, Math.floor((1 - o.throwing) * 6))];
  if (o.flash > 0 && o.flashGun === SNIPER_GUN) return ['kick', clamp(3 - o.flash, 0, 2)];
  const speed = Math.abs(o.vx ?? 0);
  if (speed > 1) {
    if (t - L.goAt < DRIVE_MS) return n('drive', ((o.x ?? 0) * (o.f || 1)) / STRIDE.run);
    const gait = speed < 4.6 ? 'walk' : 'run';
    return n(gait, ((o.x ?? 0) * (o.f || 1)) / STRIDE[gait]);
  }
  if (o.teeter) return n('teeter', t / 480);
  return n('idle', t / 8000);
}

// The dive and handspring: the frame, or null once it's over. The dive runs on the clock, the handspring turns with the ground covered,
// the landing runs on the clock. A dash started in the air is the flip instead. Off the floor, or a turn or a hit after the dash: it
// ends, and the turn he's at goes to the spin, which rights him on the nearest whole turn.
function rollState(o, L, t, hitAgo) {
  if (L.rollOff) return null;
  const end = () => {
    L.rollOff = true;
    L.spin += L.rollTh;
    return null;
  };
  const ms = t - L.dashAt;
  const broke = !o.dash && (o.f !== L.dashF || hitAgo < 480);
  if (L.airStart) {
    if (o.ground || hitAgo < 480) return end();
    if (ms >= AIR_FLIP_MS) {
      L.rollOff = true;
      return null;
    }
    L.rollTh = TAU * smooth(ms / AIR_FLIP_MS);
    return ['dashair', Math.min(7, Math.floor((ms / AIR_FLIP_MS) * 8))];
  }
  if (L.rollPart === 0) {
    if (!o.ground || broke) return end();
    if (ms >= DIVE_MS) {
      Object.assign(L, { rollPart: 1, rollTh: span(DASH[1])[0], rollPx: o.x ?? 0, rollT: t });
    } else {
      L.rollX = ms;
      L.rollTh = rollCurve(DASH[0], ms)[0];
      return ['dash', rollFrame(0, ms)];
    }
  }
  if (!o.ground || broke) return end();
  if (L.rollPart === 1) {
    const x = o.x ?? 0;
    const dt = Math.max(0, (t - L.rollT) / 1000);
    const dx = Math.min(40, Math.abs(x - L.rollPx));
    Object.assign(L, { rollPx: x, rollT: t });
    L.rollTh += Math.max(dx, ROLL_MIN_V * dt) / SPRING_LEVER;
    if (L.rollTh < TAU) return ['dash', rollFrame(1, L.rollTh)];
    Object.assign(L, { rollTh: TAU, rollPart: 2, partAt: t });
  }
  L.rollX = t - L.partAt;
  if (L.rollX < span(DASH[2])[1]) return ['dash', rollFrame(2, L.rollX)];
  L.rollOff = true;
  return null;
}

// In a fight: the Sniper stamped from sprites. look: { color, cape, warm }. gun(x, y, a) stamps the held gun with the canvas already
// moved to its spot. Called with the canvas at his feet, facing right (stampHero turns him).
export function stampSniper(g, o, look, gun, C = SNIPER_C) {
  const L = watch(o);
  const t = o.t ?? 0;
  const ts = o.small ? 0.5 : o.giant ? 2 : 1;
  // Every costume gets it (ken.js swings his coat tails on it); only the Sniper's own hooks draw his bandanna and set pieces.
  TAIL_AT = { M0: g.getTransform(), x: o.x ?? 0, y: o.y ?? 0, mx: (o.f || 1) * ts, my: ts, f: o.f || 1, s: ts, id: o.id ?? -1, t };
  LIVE = C === SNIPER_C;
  const [state, i] = stateOf(o, L, C);
  const F = frameOf(state, i, holdOf(o, !o.noGun));
  const { P, r } = F;
  // A cast with the gun hand (the horn, the whistle) holsters it.
  const held = !o.noGun && !P.noGun;
  const slung = o.gun !== SNIPER_GUN;
  const holster = o.gun !== 0 || !held;
  const wk = look.warm ? 1 : 0;
  setLook(look);
  const tSec = t / 1000;
  const sk = o.skin ? 1 : 0;
  // sameBack: a costume whose stamped back doesn't change with its skill (sprinter.js), so turning it on rebakes nothing.
  const bk = C.sameBack ? 0 : sk;
  // Clothes with lettering bake a second set of sprites facing left, the letters turned back so they read (wardrobe.js `lettered`).
  const lf = C === SNIPER_C && WR.lettered() && (o.f || 1) < 0 !== !!P.mirror ? 'L' : '';
  WR.facingLeft(lf);
  const back = sprite(`${C.id}B|${F.key}|${look.color}|${wk}|${slung ? (PACK ? 2 : 1) : PACK ? 3 : 0}|${holster ? 1 : 0}|${bk}|${RIG && C === SNIPER_C ? 'r' : ''}|${C === SNIPER_C ? outfitKey() : ''}${lf}`, BACK, baked((h) => C.back(h, P, r, tSec, { ...look, slung, holster, skin: o.skin })));
  const shape = held ? 'grip' : (P.hands || [])[0] || 'fist';
  // skinFront: a costume whose near arm changes with its skill (dusk.js: the shadow's sleeve is black too).
  const front = sprite(`${C.id}F|${F.key}|${shape}|${wk}|${RIG && C === SNIPER_C ? 'r' : ''}|${C === SNIPER_C ? outfitKey() : ''}|${C.skinFront ? sk : ''}`, FRONT, baked((h) => {
    C.front(h, r, shape, P, C.skinFront ? o.skin : undefined);
    if (F.H && held) fingers(h, r, !!F.H.fore);
  }));
  let face = P.face;
  if (o.flash > 0 && (face === 'calm' || face === 'focus')) face = 'grit';
  const blink = face !== 'shut' && face !== 'ko' && t % 3100 > 2970;
  const lk = Math.round((P.look || 0) * 2) / 2;
  const head = sprite(`${C.id}H|${face}|${blink ? 1 : 0}|${lk}|${wk}|${look.color}|${sk}|${C === SNIPER_C ? KIT + WR.wardrobeKey() : ''}${lf}`, C === SNIPER_C ? WR.headBox(HEAD) : C.headBox ?? HEAD, baked((h) => C.head(h, face, blink, lk, o.skin)));
  WR.facingLeft(false);
  // A laser sight warns everyone a heavy bullet is coming: off the barrel, level whatever the body does, coming down to the line the round
  // really flies on as its tracer does (fx.js). Off for the rifle's own kick, or it hangs in the air under the raised barrel.
  if (o.gun === SNIPER_GUN && !(L.shotGun === SNIPER_GUN && t - L.shotAt < 150)) {
    const [bx, by] = P.free ? [5, -17 - AIM_LIFT] : F.gun;
    g.strokeStyle = 'rgba(255,70,70,.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(bx + 48, by - 1);
    g.lineTo(1348, -18);
    g.stroke();
  }
  const rolling = state === 'dash';
  const lag = rolling ? [0, 0] : L.lag;
  const tilt = P.lean * 0.25 + (P.tilt || 0) - lag[0] * 0.015;
  // Squash on landing and turning, stretch on fast rises and falls (about the feet).
  const land = (t - L.landAt) / 1000;
  const sq = (land < 0.3 ? [0.11, 0.17, 0.22][L.landLv] * Math.exp(-land / 0.07) : 0) + (state === 'turn' && i >= 2 ? 0.1 : 0) - (state === 'jump2' && i >= 2 && i <= 4 ? 0.06 : 0) - (!o.ground ? clamp((Math.abs(o.vy ?? 0) - 8) / 60, 0, 0.1) : 0) + (P.sq || 0);
  // The front flip: one full turn over 0.5 s (Adrian, Nov 15). The tumble: the spin the throw gave him.
  const flip = state === 'tuck' ? TAU * smooth(clamp((t - L.flipAt) / 500, 0, 1)) : 0;
  // In Seedea's bubble the whole body rolls slowly back and forth (Dec 13).
  const turn = flip + L.spin + (state === 'float' ? Math.sin(t * 0.0021) * 0.45 : 0);
  const shimmer = o.skin && o.gun === SNIPER_GUN;
  // A shot's recoil (`RECOIL`): the gun back through the arm, the arm up from the shoulder with it, and all of him rocked on his heels.
  const RC = held && !P.free ? RECOIL[L.shotGun] : null;
  const kick = RC ? kickAt(t - L.shotAt, RC.tau, L.k0) : 0;
  const rk = RC ? -RC.back * kick : 0;
  const kickUp = RC ? -RC.up * kick : 0;
  o.slide = L.shotGun === PISTOL ? clamp(kick, 0, 1) : 0; // the pistol's slide (heroes.js `heldGun`)
  const armed = (dx, paint) => {
    if (!kickUp) return paint();
    g.save();
    g.translate(r.nS[0] + dx, r.nS[1]);
    g.rotate(kickUp);
    g.translate(-r.nS[0] - dx, -r.nS[1]);
    paint();
    g.restore();
  };
  const draw = (dx, alpha, tint) => {
    if (alpha !== 1) g.globalAlpha *= alpha;
    const pc = (c, x, y) => {
      const k = tint ? tinted(c, tint) : c;
      if (!shimmer) return put(g, k, x + dx, y);
      // Long Shot: drawn in thin wavering bands, like heat over stone.
      const [bx, by, bw, bh] = k.box;
      const n = 6;
      for (let b = 0; b < n; b++) {
        const sy = (k.height * b) / n;
        const sh = k.height / n;
        g.drawImage(k, 0, sy, k.width, sh, x + dx + bx + Math.sin(b * 1.7 + t * 0.018) * 1.2, y + by + (bh * b) / n, bw, bh / n);
      }
    };
    // Live parts behind the baked back (rods.js: his rod and lantern on springs; ken.js: his net roll and hat feather), main pass only.
    // The last argument is where the head sprite goes: [x, y, tilt].
    if (C.under && !tint) C.under(g, P, r, o, dx, [r.head[0] + lag[0] * 0.55 + dx + rk * 0.3, r.head[1] + lag[1] * 0.5, tilt]);
    pc(back, 0, 0);
    // Live parts over the baked back, under the arm and gun (emman.js: the spare trap swinging on its chain at the belt), main pass only.
    if (C.over && !tint) C.over(g, P, r, o, dx);
    if ((o.boots || o.heavy) && !tint && alpha === 1) wornBoots(g, r, P, o);
    if (held && !tint)
      armed(dx, () => {
        g.save();
        g.translate(F.gun[0] + dx + rk, F.gun[1]);
        g.rotate(F.gun[2]);
        gun();
        g.restore();
      });
    // A pose with the hands up in front of the face (P.over, Ken's casts) puts the near arm over the big head.
    if (!P.over) armed(dx, () => pc(front, rk, 0));
    g.save();
    g.translate(r.head[0] + lag[0] * 0.55 + dx + rk * 0.3, r.head[1] + lag[1] * 0.5);
    g.rotate(tilt);
    put(g, tint ? tinted(head, tint) : head, 0, 0);
    g.restore();
    if (P.over) pc(front, 0, 0);
    if (alpha !== 1) g.globalAlpha /= alpha;
  };
  g.save();
  // A turn's first frames still face the old way.
  if (P.mirror) g.scale(-1, 1);
  if (kick && !rolling) g.rotate(-RC.body * kick);
  if (sq) g.scale(1 / (1 - sq), 1 - sq);
  if (turn) {
    const py = P.hy - O.torso * 0.5;
    g.translate(0, py);
    g.rotate(turn);
    g.translate(0, -py);
  }
  if (state === 'dashair') {
    // The air dash's flip, about the middle of the body like the double jump's.
    const py = P.hy - O.torso * 0.5;
    g.translate(0, py);
    g.rotate(L.rollTh);
    g.translate(0, -py);
  }
  if (rolling) {
    // Turned about the hips, then set down so his lowest point is on the floor (or the dive's air under it).
    const P0 = DASH[L.rollPart];
    const th = L.rollTh;
    const up = rollCurve(P0, P0.turn ? L.rollTh : L.rollX)[1];
    // Dust where the hands hit and push.
    if (o.ground !== false && L.rollPart === 1 && L.rollTh < 3.4) dust(g, -6, t);
    g.translate(0, -rollSeat(F, th, slung && !PACK && C === SNIPER_C) - up);
    g.translate(r.hip[0], r.hip[1]);
    g.rotate(th);
    g.translate(-r.hip[0], -r.hip[1]);
  }
  if (state === 'skid' && i < 5) dust(g, 10, t);
  // A hard run kicks a little dust at each footfall, left where it was kicked (Nov 27).
  if ((state === 'run' || state === 'drive') && o.ground) {
    const step = Math.floor(((o.x ?? 0) * (o.f || 1)) / (STRIDE.run / 2));
    if (step !== L.step) Object.assign(L, { step, stepAt: t, stepX: o.x ?? 0 });
  }
  // Not before its step: a body drawn on a clock behind the one that stamped it (a film's and the game's) threw on a negative radius (Dec 11).
  const puff = t - (L.stepAt ?? -1e9);
  if (puff >= 0 && puff < 220) footPuff(g, ((L.stepX - (o.x ?? 0)) * (o.f || 1)) - 3, puff / 220);
  if (state === 'turn') dust(g, -10, t);
  if (state === 'land' && L.landLv === 2) dust(g, 8, t);
  if (o.cast && state.startsWith('cast')) castProp(g, o.cast, r, t, true);
  draw(0, 1);
  if ((o.hitAgo ?? 1e9) < 70) draw(0, 0.85, '#fff8e6');
  if (o.absorb) draw(0, 0.22 + 0.12 * Math.sin(t * 0.012), GOLD);
  if (state === 'cast') castRing(g, r, 1 - (o.throwing ?? 0));
  else if (o.cast && state.startsWith('cast')) castProp(g, o.cast, r, t);
  if (P.sweat) sweat(g, r, t);
  g.restore();
}
function dust(g, x, t) {
  for (let k = 0; k < 4; k++) {
    const a = ((t / 140 + k / 4) % 1);
    g.fillStyle = `rgba(170,152,126,${(1 - a) * 0.45})`;
    g.beginPath();
    g.arc(x - a * 16 - k * 2, -1 - a * 5, 1.4 + a * 4, 0, TAU);
    g.fill();
  }
}
function footPuff(g, x, a) {
  for (let k = 0; k < 2; k++) {
    g.fillStyle = `rgba(170,152,126,${(1 - a) * 0.32})`;
    g.beginPath();
    g.arc(x - a * (5 + k * 3), -1 - a * (2.5 + k * 1.5), 1.2 + a * (3 + k), 0, TAU);
    g.fill();
  }
}
function castRing(g, r, k) {
  const [x, y] = r.farArm.e;
  g.strokeStyle = `rgba(255,211,92,${1 - k})`;
  g.lineWidth = 2 * (1 - k) + 0.5;
  g.beginPath();
  g.arc(x + 3, y, 4 + 26 * Math.sqrt(k), 0, TAU);
  g.stroke();
}
function sweat(g, r, t) {
  const k = (t % 700) / 700;
  g.fillStyle = `rgba(170,215,255,${1 - k})`;
  g.beginPath();
  g.ellipse(r.head[0] + 13, r.head[1] - 4 + k * 10, 1.1, 1.7, 0, 0, TAU);
  g.fill();
}

// Portraits, films and cutscene poses: drawn whole, then outlined. reach: [far, near] hand points (a film placing his hands);
// gun: a gun id to hold, drawn with draw(g, gun, y, t); armOut leaves the near arm off for a film to draw.
export function sniperBody(g, o, bob, swing, air, look, reach, gun, draw, C = SNIPER_C) {
  const tSec = (o.t ?? 0) / 1000;
  let P;
  // A pose of the caller's own (folk.js: sitting, cowering).
  if (o.pose) P = o.pose;
  else if (air) P = airPose(0.5, 0);
  // A film walking him gives the distance walked (walkD): the feet follow it, so a slow walk is slow steps, never a scurry.
  else if (o.walkD != null) {
    const G = o.run ? RUN : WALK;
    P = locoPose(G, (((o.walkD / G.v) % G.T) + G.T) % G.T);
  } else if (o.vx) P = locoPose(WALK, tSec % WALK.T);
  else P = idlePose(tSec % 8);
  P = { ...P, hy: P.hy + bob, feet: P.feet, arms: P.arms.map((a) => [...a]) };
  // A film aiming the gun (o.aim, radians, up is negative): the gun turns in the hand instead of lying level.
  // o.shotAgo: ms since he fired, for the fight's kick on a gun the film doesn't place.
  const kick = o.shotAgo != null && RECOIL[gun] ? kickAt(o.shotAgo, RECOIL[gun].tau) : 0;
  const aim = o.aim != null ? o.aim - (kick && RECOIL[gun].up * kick) : null;
  if (kick) P = { ...P, gunBob: [-RECOIL[gun].back * kick, 0] };
  if (aim != null) P = { ...P, free: true, pist: [P.pist[0], P.pist[1], aim] };
  const near = reach ? [reach[1][0], reach[1][1] + bob] : gun !== null && gun !== undefined ? gripOf(P) : null;
  const far = reach ? [reach[0][0], reach[0][1] + bob] : null;
  let r = rig(P, near, far);
  setLook(look);
  const held = gun !== null && gun !== undefined;
  // Portraits and films hold a gun as a fight does (Adrian, Dec 14: "fix all the cutscene"): up at the shoulder, turned with o.aim, or by
  // its grip where the film puts his hand. A pose that swings the gun itself (free) or sets it down (gunAt) keeps its own.
  const H = held && !P.gunAt ? AIM_HOLD[gun] : null;
  const up = !H ? null : reach ? gripRig(P, near, far, H, gunAt(P, r)[2]) : aim != null || !P.free ? aimRig(P, r, H, aim) : null;
  if (up) ({ P, r } = up);
  // Eighth steps, not halves (Dec 17): a portrait's glance (poster.js) slides instead of jumping; stamped heads keep halves (their sprites).
  const lk = Math.round((P.look || 0) * 8) / 8;
  // His bandanna's tail behind him, when a film says where he is (o.tail: climb.js `hero`, drop.js; see TAIL_AT).
  if (o.tail) {
    TAIL_AT = o.tail;
    const head = [r.head[0], r.head[1], P.lean * 0.25 + (P.tilt || 0)];
    if (BAG && C === SNIPER_C) WR.under(g, P, r, TAIL_AT, head);
    tailUnder(g, o, head);
    TAIL_AT = null;
  }
  LIVE = !!o.tail && C === SNIPER_C;
  withOutline(g, ALL, (h) => {
    C.back(h, P, r, tSec, { ...look, slung: gun !== SNIPER_GUN, holster: gun !== 0, skin: o.skin, drawn: o.drawn });
    if (held) {
      const ga = up ? up.gun : gunAt(P, r);
      h.save();
      h.translate(ga[0], ga[1]);
      h.rotate(ga[2]);
      if (ga[3]) h.scale(ga[3], ga[3]); // P.gunAt's fourth: its size (poster.js `drawGrounded`)
      draw(h, gun, 0, o.t ?? 0);
      h.restore();
    }
    if (!o.armOut && !P.over) C.front(h, r, held ? 'grip' : reach ? 'open' : 'fist', P, o.skin);
    if (up) fingers(h, r, !!up.H.fore && !reach, up.gun[2]);
    h.save();
    h.translate(r.head[0], r.head[1]);
    h.rotate(P.lean * 0.25 + (P.tilt || 0));
    C.head(h, P.face, (o.t ?? 0) % 3100 > 2970, lk, o.skin);
    h.restore();
    // A hand up at the face or hat (P.over, as in stampSniper): the near arm over the big head.
    if (!o.armOut && P.over) C.front(h, r, held ? 'grip' : reach ? 'open' : 'fist', P, o.skin);
  }, C.maxK);
  LIVE = false;
}
// A body's near arm alone in a film's pose P, its hand at a point (a config's own `front`: kalpe.js `kalpeArm`).
export function bodyArm(g, P, at, front) {
  const r = rig(P, at, null);
  withOutline(g, [-24, -46, 48, 48], (h) => front(h, r, 'open', P));
}
// His near arm out to a point, drawn over what he holds (films). Facing right, feet at 0.
export function sniperReach(g, at) {
  const P = stand();
  const r = rig(P, at, null);
  withOutline(g, ALL, (h) => paintFront(h, r, 'grip'));
}
