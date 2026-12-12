// Casting (Dec 12, Adrian: "add casting animation for all characters ... not just the wall coming out instantly"; looks only, his pick of my
// two, so every rule still fires on the press). Each gear has its own move on the shared body (sniper.js): which hand, a few keyed arm
// angles, a lean, a dip, a face, and a thing held (the net roll, the bottle, the horn...). The legs stay whatever he's doing, standing,
// running or in the air, so a cast on the run doesn't skate. Throws are timed from the release, since the thing is already out on the
// press: a short wind, the whip, the follow-through. Every move, prop and number mine, unseen.
import { ANGLER, AQUILLES, BOURBON, CASSIO, DEXTAR, DUSK, HANDLER, ILLUSIONIST, MAE, MAFIA, NINJA, POACHER, RIME, SANTA, SEEDEA, SHADE, SHIFTER, SNIPER, SPRINTER, TETHER, TRAPPER, VI } from './sim.js';
import { PI, STATES, STRIDE, TAU, airPose, clamp, lerp, runPose, smooth, stand } from './sniper.js';
import { INK, drawBrolly, drawKnife, outlined, sprite, stamp } from './heroes.js';
import { paintTrap } from './trap.js';

const REST_FAR = [-0.04, 0.84];
const REST_NEAR = [0.32, 0.84];
// The hand at the mouth (near arm, from the shoulder; worked out from the rig: mouth about 9, -34).
const MOUTH = [2.3, 0.59];

// arm: which hand (the near one holds the gun, so a near-hand move holsters it and comes over the big head: `over`).
// keys: [k, [angle, reach]]; lean and dip: [k, value] added to the pose (dip only standing). prop: [kind, from k, to k].
const C = {
  // Long Shot: over the shoulder for the rifle on his back, round to the forend, then back.
  // Long Shot: the rifle's in his hand on the press, so he shoulders it: the muzzle tipped up, the bolt worked back, then down to aim.
  [SNIPER]: { ms: 520, gun: true, keys: [[0, REST_NEAR], [1, REST_NEAR]], gunTilt: [[0, 0], [0.18, -0.4], [0.42, -0.3], [0.7, 0.04], [1, 0]], gunBob: [[0, [0, 0]], [0.25, [-2.5, -2]], [0.45, [-1, -1.5]], [0.7, [1, 0]], [1, [0, 0]]], lean: [[0, 0], [0.25, -0.1], [0.7, 0.08], [1, 0]], tilt: [[0, 0], [0.25, -0.08], [0.7, 0.04], [1, 0]], face: 'focus' },
  // Snare Net: the roll pulled off his back, whipped over and flung.
  [TRAPPER]: { ms: 440, arm: 'far', keys: [[0, [-2.5, 0.95]], [0.12, [-2.8, 0.97]], [0.3, [2.1, 0.98]], [0.5, [1.5, 0.97]], [1, REST_NEAR]], lean: [[0, -0.05], [0.3, 0.3], [0.6, 0.18], [1, 0]], dip: [[0, 0], [0.3, 2], [1, 0]], prop: ['netroll', 0, 0.2], face: 'effort', open: 0.3 },
  // Smoke Step: a hand sign held at the chest, sinking a little.
  [NINJA]: { ms: 420, arm: 'far', keys: [[0, REST_NEAR], [0.22, [1.15, 0.55]], [0.72, [1.15, 0.55]], [1, REST_NEAR]], lean: [[0, 0], [0.3, 0.12], [1, 0]], dip: [[0, 0], [0.3, 3], [0.75, 3], [1, 0]], prop: ['seal', 0.2, 0.75], face: 'focus' },
  // Overdrive: a fist slammed on the coil at his chest, then thrown back into a sprinter's drive.
  [SPRINTER]: { ms: 380, arm: 'far', keys: [[0, [0.5, 0.7]], [0.2, [1.0, 0.45]], [0.5, [1.0, 0.45]], [0.78, [-0.7, 0.95]], [1, REST_NEAR]], lean: [[0, 0], [0.5, 0.05], [0.78, 0.3], [1, 0]], prop: ['sparks', 0.15, 0.8], face: 'grit' },
  // Shrink: the draught to his mouth, his head back, the bottle tossed.
  [SHIFTER]: { ms: 520, arm: 'near', keys: [[0, REST_NEAR], [0.2, MOUTH], [0.6, MOUTH], [0.76, [1.8, 0.95]], [1, REST_NEAR]], lean: [[0, 0], [0.25, -0.1], [0.6, -0.1], [0.8, 0.08], [1, 0]], tilt: [[0, 0], [0.25, -0.18], [0.6, -0.18], [0.75, 0], [1, 0]], prop: ['bottle', 0, 1], face: 'shut' },
  // Gift Bomb: from the sack, an underhand lob.
  [SANTA]: { ms: 400, arm: 'far', keys: [[0, [-0.8, 0.95]], [0.14, [-1.0, 0.97]], [0.4, [1.6, 0.97]], [0.6, [1.9, 0.9]], [1, REST_NEAR]], lean: [[0, -0.04], [0.4, 0.16], [1, 0]], prop: ['gift', 0, 0.2], face: 'effort', open: 0.4 },
  // Ink Tide: the palm pressed flat to the floor, ink running out of it, then swept up.
  [DUSK]: { ms: 480, arm: 'far', keys: [[0, REST_NEAR], [0.25, [0.75, 0.98]], [0.55, [0.75, 0.98]], [0.8, [2.0, 0.95]], [1, REST_NEAR]], lean: [[0, 0], [0.25, 0.42], [0.55, 0.42], [0.8, 0.05], [1, 0]], dip: [[0, 0], [0.25, 6], [0.55, 6], [0.8, 0], [1, 0]], prop: ['ink', 0.2, 0.62], face: 'focus', open: 0.15 },
  // Bronze Guard: the arm sweeps the shield round off his back (heroes.js swings the shield with it).
  [AQUILLES]: { ms: 380, arm: 'far', keys: [[0, [-1.6, 0.9]], [0.45, [1.5, 0.8]], [0.8, [1.4, 0.8]], [1, REST_NEAR]], lean: [[0, -0.06], [0.45, 0.14], [1, 0]], face: 'grit' },
  // Double Trouble: two fingers to the mask, then the arms thrown wide as the copies peel off.
  [ILLUSIONIST]: { ms: 460, arm: 'near', keys: [[0, REST_NEAR], [0.25, [2.45, 0.66]], [0.45, [2.45, 0.66]], [0.7, [1.7, 0.98]], [1, REST_NEAR]], far: [[0, REST_NEAR], [0.45, REST_FAR], [0.7, [-1.2, 0.95]], [1, REST_NEAR]], lean: [[0, 0], [0.7, -0.06], [1, 0]], face: 'focus', open: 0.5 },
  // Bear Trap: off the belt, an underhand toss.
  [POACHER]: { ms: 420, arm: 'far', keys: [[0, [-0.9, 0.95]], [0.3, [1.5, 0.97]], [0.55, [1.8, 0.92]], [1, REST_NEAR]], lean: [[0, -0.04], [0.3, 0.2], [1, 0]], dip: [[0, 1.5], [0.3, 2.5], [1, 0]], prop: ['trap', 0, 0.26], face: 'effort', open: 0.32 },
  // Reel In: a short rod whipped overhead and held out along the line.
  [ANGLER]: { ms: 460, arm: 'far', keys: [[0, [-2.6, 0.95]], [0.24, [2.0, 0.98]], [0.5, [1.6, 0.98]], [0.85, [1.55, 0.95]], [1, REST_NEAR]], lean: [[0, -0.06], [0.24, 0.24], [0.6, 0.1], [1, 0]], prop: ['rod', 0, 0.92], face: 'focus' },
  // Good Dog: a whistle at his lips, then the point at whoever Greg's after.
  [HANDLER]: { ms: 520, arm: 'near', keys: [[0, REST_NEAR], [0.14, MOUTH], [0.55, MOUTH], [0.75, [1.62, 0.98]], [0.9, [1.62, 0.98]], [1, REST_NEAR]], lean: [[0, 0], [0.15, -0.05], [0.55, -0.05], [0.75, 0.14], [1, 0]], prop: ['whistle', 0.08, 0.6], face: 'focus', point: 0.68 },
  // Earth Wall: a fist driven into the floor, the body after it.
  [BOURBON]: { ms: 480, arm: 'far', keys: [[0, [-2.2, 0.9]], [0.22, [0.45, 0.98]], [0.55, [0.45, 0.98]], [1, REST_NEAR]], lean: [[0, -0.05], [0.22, 0.42], [0.55, 0.38], [1, 0]], dip: [[0, 0], [0.22, 7], [0.55, 6], [1, 0]], face: 'grit' },
  // Whiteout: the horn to his lips, a breath in, then blown.
  [RIME]: { ms: 560, arm: 'near', keys: [[0, REST_NEAR], [0.15, MOUTH], [0.85, MOUTH], [1, REST_NEAR]], lean: [[0, 0], [0.18, -0.12], [0.36, 0.16], [0.85, 0.12], [1, 0]], tilt: [[0, 0], [0.18, -0.1], [0.36, 0.06], [1, 0]], prop: ['horn', 0.05, 0.9], face: 'effort' },
  // Zip Line: the wrist thrust out, the silk off it.
  [TETHER]: { ms: 340, arm: 'far', keys: [[0, [1.2, 0.8]], [0.15, [1.62, 0.98]], [0.6, [1.62, 0.98]], [1, REST_NEAR]], lean: [[0, 0], [0.15, 0.16], [1, 0]], prop: ['silk', 0.1, 0.6], face: 'focus', open: 0.1 },
  // Vanish: the bomb smashed down at his feet.
  [SHADE]: { ms: 440, arm: 'far', keys: [[0, [-2.2, 0.9]], [0.2, [0.6, 0.98]], [0.45, [0.6, 0.98]], [1, REST_NEAR]], lean: [[0, -0.05], [0.2, 0.3], [0.5, 0.2], [1, 0]], dip: [[0, 0], [0.2, 4], [0.5, 3], [1, 0]], prop: ['bomb', 0, 0.2], face: 'focus', open: 0.2 },
  // Rising Tide: the shell raised, then brought down to the water.
  [SEEDEA]: { ms: 520, arm: 'far', keys: [[0, REST_NEAR], [0.22, [1.95, 0.98]], [0.55, [1.95, 0.98]], [0.78, [0.7, 0.98]], [1, REST_NEAR]], lean: [[0, 0], [0.22, -0.08], [0.55, -0.08], [0.78, 0.3], [1, 0]], dip: [[0, 0], [0.55, 0], [0.78, 4], [1, 0]], prop: ['shell', 0, 0.9], face: 'focus' },
  // Road King: a fist thrown forward on the throttle, or heaving the bike.
  [CASSIO]: { ms: 400, arm: 'far', keys: [[0, [-2.4, 0.92]], [0.28, [1.9, 0.98]], [0.5, [1.5, 0.95]], [1, REST_NEAR]], lean: [[0, -0.08], [0.28, 0.26], [1, 0]], face: 'grit' },
  // Marked Blade: drawn from behind the back, thrown overhand.
  [DEXTAR]: { ms: 380, arm: 'far', keys: [[0, [-2.5, 0.95]], [0.25, [1.95, 0.98]], [0.48, [1.5, 0.95]], [1, REST_NEAR]], lean: [[0, -0.06], [0.25, 0.28], [1, 0]], prop: ['knife', 0, 0.2], face: 'focus', open: 0.25 },
  // Mind Vortex: the pin, then a lob.
  [VI]: { ms: 420, arm: 'far', keys: [[0, [-0.8, 0.95]], [0.32, [1.6, 0.97]], [0.55, [1.9, 0.9]], [1, REST_NEAR]], lean: [[0, -0.04], [0.32, 0.16], [1, 0]], prop: ['vortex', 0, 0.24], face: 'focus', open: 0.3 },
  // Canopy Step: drawn off the back like a sword, thrown spinning.
  [MAE]: { ms: 440, arm: 'far', keys: [[0, [-2.7, 0.95]], [0.12, [-2.75, 0.96]], [0.3, [1.9, 0.98]], [0.55, [1.55, 0.95]], [1, REST_NEAR]], lean: [[0, -0.06], [0.3, 0.24], [1, 0]], prop: ['brolly', 0, 0.25], face: 'focus', open: 0.3 },
  // Frag Grenade: the pin out, an underhand lob.
  [MAFIA]: { ms: 440, arm: 'far', keys: [[0, [-0.9, 0.95]], [0.32, [1.6, 0.97]], [0.55, [1.9, 0.9]], [1, REST_NEAR]], lean: [[0, -0.05], [0.32, 0.18], [1, 0]], prop: ['frag', 0, 0.26], face: 'effort', open: 0.34 },
};
const FRAMES = 8;
export const castMs = (g) => C[g]?.ms ?? 0;
export const castOf = (g) => C[g];

// A keyed value at k: smooth between keys.
function keyed(keys, k) {
  if (k <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    if (k > t1) continue;
    const [t0, v0] = keys[i - 1];
    const u = smooth((k - t0) / (t1 - t0 || 1));
    return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], u)) : lerp(v0, v1, u);
  }
  return keys[keys.length - 1][1];
}

// The pose: legs 's' standing, 'a' in the air, 'r0'-'r3' a quarter of the run's stride.
function castPose(g, k, legs) {
  const c = C[g];
  const P = legs === 's' ? stand() : legs === 'a' ? airPose(0.5, 0) : runPose((+legs[1] / 4) * STRIDE.run);
  const still = legs === 's';
  // Every cast is the near hand's, the gun holstered for it (the far hand behind the body hid every move, the /rate's first flaw); the
  // far arm swings against it. A far-hand key list means the near hand plays it.
  if (c.gun) {
    // A cast that keeps the gun in hand: the gun's own tilt and bob, the body round it.
    P.gunTilt = keyed(c.gunTilt, k);
    P.gunBob = keyed(c.gunBob, k);
    P.lean += keyed(c.lean, k) * (still ? 1 : 0.5);
    P.tilt = (P.tilt || 0) + keyed(c.tilt, k);
    P.face = c.face;
    return P;
  }
  let arm = keyed(c.keys, k);
  if (c.arm === 'far' && arm === REST_FAR) arm = REST_NEAR;
  P.pist = [arm[0], arm[1], -0.6];
  P.free = true;
  P.noGun = true;
  // Up at the mouth, the mask or out high in front: over the big head.
  P.over = arm[0] > 1.95;
  P.arms = [P.arms[0], c.far ? keyed(c.far, k) : [clamp(-arm[0] * 0.35, -0.9, 0.9), 0.86]];
  if (c.lean) P.lean += keyed(c.lean, k) * (still ? 1 : 0.5);
  if (c.tilt) P.tilt = (P.tilt || 0) + keyed(c.tilt, k);
  if (c.dip && still) {
    const d = keyed(c.dip, k);
    P.hy += d;
    // Down on bent knees: the front foot forward, the back heel up a little.
    P.feet = [{ x: 4 + d * 0.9, y: 0, ang: 0, st: true }, { x: -3 - d * 0.7, y: 0, ang: Math.min(0.6, d * 0.08), st: true }];
  } else if (still && (c.lean && keyed(c.lean, k) > 0.12)) {
    // A step into a throw.
    P.feet = [{ x: 4 + keyed(c.lean, k) * 12, y: 0, ang: 0, st: true }, { x: -3, y: 0, ang: 0, st: true }];
  }
  const open = c.point ? k > c.point - 0.1 && k < 0.95 : c.open !== undefined && k > c.open && k < 0.85;
  const hand = c.prop && k >= c.prop[1] && k <= c.prop[2] && !['sparks', 'ink', 'silk', 'seal'].includes(c.prop[0]) ? 'grip' : open ? 'open' : 'fist';
  P.hands = [hand, 'fist'];
  P.face = c.face;
  return P;
}

// The frame for a cast now, registering its states on first use (sniper.js imports this, so not at load).
export function castState(o) {
  const cs = o.cast;
  if (!cs || !C[cs.g]) return null;
  let legs = 's';
  if (!o.ground) legs = 'a';
  else if (Math.abs(o.vx ?? 0) > 1) legs = 'r' + Math.floor(((((o.x ?? 0) * (o.f || 1)) / STRIDE.run) % 1 + 1) % 1 * 4);
  const name = `cast${cs.g}${legs}`;
  if (!STATES[name]) STATES[name] = [FRAMES, (i) => castPose(cs.g, i / (FRAMES - 1), legs)];
  return [name, Math.min(FRAMES - 1, Math.floor(cs.u * FRAMES))];
}

// ---------- What's in the hand ----------
// Each painted once (flat fills, an ink edge, one light and one shade), held along the forearm with its grip at the hand.

const BRASS = '#c9a24a';
const props = {
  // Ken's net rolled tight: a cream bundle, two lashings, lead weights at the ends.
  netroll: () => sprite('cp-netroll', [-10, -7, 20, 14], (g) => {
    outlined(g, '#d9c48e', () => g.roundRect(-8, -4.5, 16, 9, 4.5), 1.4);
    g.strokeStyle = 'rgba(120,92,48,.55)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let x = -6; x <= 6; x += 3) {
      g.moveTo(x, -4);
      g.lineTo(x + 2, 4);
      g.moveTo(x + 2, -4);
      g.lineTo(x, 4);
    }
    g.stroke();
    g.fillStyle = 'rgba(255,246,214,.5)';
    g.fillRect(-6.5, -3.6, 13, 1.2);
    for (const x of [-3.5, 3.5]) {
      g.fillStyle = '#6e4a24';
      g.fillRect(x - 0.9, -4.8, 1.8, 9.6);
    }
    for (const x of [-8.4, 8.4]) outlined(g, '#5c6068', () => g.arc(x, 0, 1.9, 0, TAU), 1);
  }),
  // Shifter's draught: a stoppered flask of green-teal, a glint down its side.
  bottle: () => sprite('cp-bottle', [-5, -11, 10, 16], (g) => {
    outlined(g, '#2ec4a6', () => {
      g.moveTo(-1.6, -6);
      g.lineTo(-1.6, -3.5);
      g.quadraticCurveTo(-4.4, -2, -4.4, 1);
      g.quadraticCurveTo(-4.4, 4.2, 0, 4.2);
      g.quadraticCurveTo(4.4, 4.2, 4.4, 1);
      g.quadraticCurveTo(4.4, -2, 1.6, -3.5);
      g.lineTo(1.6, -6);
      g.closePath();
    }, 1.3);
    g.fillStyle = 'rgba(10,60,50,.45)';
    g.fillRect(-3.6, 1.4, 7.2, 2.2);
    g.fillStyle = 'rgba(230,255,248,.7)';
    g.fillRect(-2.9, -1.6, 1, 3.8);
    outlined(g, '#a8763e', () => g.roundRect(-1.9, -9, 3.8, 3.4, 1), 1);
  }),
  gift: () => sprite('cp-gift', [-7, -9, 14, 15], (g) => {
    outlined(g, '#d8301f', () => g.roundRect(-5.5, -4, 11, 9.5, 1.6), 1.4);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(1.5, -3.4, 3.4, 8.4);
    g.fillStyle = '#ffd35c';
    g.fillRect(-1.1, -4, 2.2, 9.5);
    g.fillRect(-5.5, -0.4, 11, 2);
    outlined(g, '#ffd35c', () => g.ellipse(-2.6, -5.6, 2.6, 1.5, 0.4, 0, TAU), 1);
    outlined(g, '#ffd35c', () => g.ellipse(2.6, -5.6, 2.6, 1.5, -0.4, 0, TAU), 1);
  }),
  // Emman's trap, shut and small in the fist.
  trap: () => sprite('cp-trap', [-12, -8, 24, 12], (g) => {
    g.scale(0.3, 0.3);
    paintTrap(g, true, false);
  }),
  // A short telescopic rod with a brass reel, the line hanging off its tip.
  rod: () => sprite('cp-rod', [-6, -4, 32, 9], (g) => {
    g.lineCap = 'round';
    for (const [c, w] of [[INK, 3], ['#5a3a1e', 1.6]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-4, 0);
      g.lineTo(6, 0);
      g.stroke();
    }
    for (const [c, w] of [[INK, 2.2], ['#2a2c30', 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(6, 0);
      g.lineTo(28, -0.6);
      g.stroke();
    }
    outlined(g, BRASS, () => g.arc(3, 2.6, 2.2, 0, TAU), 1);
    for (const x of [12, 19, 25]) {
      g.fillStyle = '#c4ccd6';
      g.fillRect(x - 0.5, -1.6, 1, 1.4);
    }
  }),
  // William's dog whistle: a brass tube, its mouthpiece to his lips.
  whistle: () => sprite('cp-whistle', [-3, -3, 13, 6], (g) => {
    outlined(g, BRASS, () => g.roundRect(-1, -1.5, 10, 3, 1.4), 1);
    g.fillStyle = 'rgba(255,240,200,.6)';
    g.fillRect(0.5, -1.2, 7, 0.7);
    g.fillStyle = INK;
    g.fillRect(5, -1.6, 1.5, 1.2);
  }),
  // Rime's horn: an ox horn bound in iron, its bell forward.
  horn: () => sprite('cp-horn', [-3, -9, 24, 14], (g) => {
    outlined(g, '#e8dcc0', () => {
      g.moveTo(0, -1);
      g.quadraticCurveTo(10, 1, 19, -5);
      g.lineTo(20, 2.5);
      g.quadraticCurveTo(10, 5.5, 0, 1.2);
      g.closePath();
    }, 1.3);
    g.fillStyle = 'rgba(120,100,70,.35)';
    g.beginPath();
    g.moveTo(1, 0.8);
    g.quadraticCurveTo(10, 4, 19.5, 1);
    g.lineTo(19.5, 2.2);
    g.quadraticCurveTo(10, 5.2, 1, 1.2);
    g.fill();
    for (const x of [6, 13]) {
      g.fillStyle = '#5a6470';
      g.fillRect(x - 0.8, -1.4 - x * 0.12, 1.6, 4.8 + x * 0.1);
    }
    outlined(g, '#9fd6ea', () => g.ellipse(19.6, -1.2, 1.4, 3.8, 0, 0, TAU), 1);
  }),
  // Seedea's shell: a pale conch, a teal throat.
  shell: () => sprite('cp-shell', [-8, -9, 17, 16], (g) => {
    outlined(g, '#f2dccb', () => {
      g.moveTo(-6, 3);
      g.quadraticCurveTo(-7, -5, 1, -7);
      g.quadraticCurveTo(8, -6, 7, 1);
      g.quadraticCurveTo(4, 5, -6, 3);
      g.closePath();
    }, 1.3);
    g.strokeStyle = 'rgba(150,100,80,.5)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(0, -1.5, 3.2, 0.2, 4.4);
    g.arc(0.6, -1.2, 1.6, 4.4, 0.2, true);
    g.stroke();
    outlined(g, '#3ec2e8', () => g.ellipse(4.6, 0.6, 1.6, 2.6, 0.5, 0, TAU), 0.9);
  }),
  // Shade's hush bomb: a dark glass ball, a pale wax stopper.
  bomb: () => sprite('cp-bomb', [-6, -8, 12, 13], (g) => {
    outlined(g, '#2a2d36', () => g.arc(0, 1, 4.4, 0, TAU), 1.3);
    g.fillStyle = 'rgba(190,200,220,.45)';
    g.beginPath();
    g.arc(-1.4, -0.4, 1.3, 0, TAU);
    g.fill();
    outlined(g, '#d8d4c8', () => g.roundRect(-1.4, -5.6, 2.8, 3, 0.8), 0.9);
  }),
  // VI's charge: her purple, her ring.
  vortex: () => sprite('cp-vortex', [-6, -7, 12, 12], (g) => {
    outlined(g, '#2a1248', () => g.arc(0, 0, 4, 0, TAU), 1.3);
    g.strokeStyle = '#c79cff';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(0, 0, 4, 1.5, 0.5, 0, TAU);
    g.stroke();
    outlined(g, '#ffd35c', () => g.roundRect(-1.3, -5.6, 2.6, 1.8, 0.6), 0.8);
  }),
  // Juno's frag: an olive egg, its lever, the ring.
  frag: () => sprite('cp-frag', [-6, -8, 13, 13], (g) => {
    outlined(g, '#5b6236', () => g.ellipse(0, 1, 3.8, 4.6, 0, 0, TAU), 1.3);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(-3.6, 1);
    g.lineTo(3.6, 1);
    g.moveTo(0, -3.4);
    g.lineTo(0, 5.4);
    g.stroke();
    g.fillStyle = 'rgba(220,230,170,.4)';
    g.fillRect(-2.4, -2, 1, 3);
    outlined(g, '#8a8f96', () => g.roundRect(-1.6, -5.4, 3.2, 2, 0.6), 0.8);
    g.strokeStyle = '#ffd35c';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(3, -5, 1.6, 0, TAU);
    g.stroke();
  }),
  knife: () => sprite('cp-knife', [-8, -6, 30, 12], (g) => {
    g.scale(0.34, 0.34);
    g.translate(20, 0);
    drawKnife(g, 1);
  }),
  brolly: () => sprite('cp-brolly', [-5, -36, 10, 40], (g) => {
    g.scale(0.6, 0.6);
    drawBrolly(g, '#000', false);
  }),
};
// Held at an angle along the forearm, flipped as he faces (the caller has already turned for that).
const HOLD = { netroll: [3, -2, 0], bottle: [2, -2, 0], gift: [3, -1, 0], trap: [3, 0, 0], rod: [0, 0, 0], whistle: [1, 1, 0], horn: [1, 1, -0.1], shell: [2, -2, 0], bomb: [2, -1, 0], vortex: [2, -1, 0], frag: [2, -1, 0], knife: [0, 0, 0], brolly: [0, 3, 0] };

// The prop, drawn live over the baked body: r is the frame's rig (sniper.js), at the cast's k.
// behind: the pass under the body (a hand wound back behind the head or shoulder) or over it.
export function castProp(g, cs, r, t, behind = false) {
  const c = C[cs.g];
  if (!c?.prop) return;
  const [kind, from, to] = c.prop;
  const k = cs.u;
  const arm = r.nearArm;
  const [hx, hy] = arm.e;
  if ((hx < r.sh[0] + 2 && hy < r.sh[1] + 4) !== behind) return;
  const ang = Math.atan2(arm.e[1] - arm.j[1], arm.e[0] - arm.j[0]);
  if (kind === 'bottle' && k > 0.74) return tossedBottle(g, hx, hy, (k - 0.74) / 0.26);
  if (k < from || k > to) return;
  const fade = Math.min(1, (k - from) / 0.06, (to - k) / 0.06);
  if (kind === 'sparks') return sparks(g, hx, hy, k, t);
  if (kind === 'ink') return inkDrip(g, hx, hy, (k - from) / (to - from), t);
  if (kind === 'silk') return silk(g, hx, hy, (k - from) / (to - from));
  if (kind === 'seal') return seal(g, hx, hy, (k - from) / (to - from), t);
  const s = props[kind]();
  const [ox, oy, oa] = HOLD[kind];
  g.save();
  g.globalAlpha *= fade;
  g.translate(hx, hy);
  // Mouth pieces sit level at the lips; the rest turn with the forearm.
  g.rotate(kind === 'whistle' || kind === 'horn' ? oa : kind === 'brolly' ? ang - PI / 2 : kind === 'rod' || kind === 'knife' ? ang : 0);
  stamp(g, s, ox, oy);
  g.restore();
}

// The empty bottle flicked away, turning, falling.
function tossedBottle(g, x, y, u) {
  g.save();
  g.globalAlpha *= 1 - u;
  g.translate(x + u * 22, y - 10 * u + 26 * u * u);
  g.rotate(u * 7);
  stamp(g, props.bottle());
  g.restore();
}
// Overdrive: short yellow arcs crawling off the fist at his chest.
function sparks(g, x, y, k, t) {
  g.save();
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = t * 0.03 + i * 2.1;
    const len = 6 + 3 * Math.sin(t * 0.05 + i);
    g.strokeStyle = i % 2 ? '#fff6b8' : '#ffd92e';
    g.lineWidth = 1.2;
    g.globalAlpha = 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len * 0.5 + 1.5, y + Math.sin(a) * len * 0.5 - 1.5);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  g.restore();
}
// Ink Tide: a dark pool spreading out from under the palm, a drip off the fingers.
function inkDrip(g, x, y, u, t) {
  g.save();
  g.globalAlpha *= Math.min(1, (1 - u) * 3);
  g.fillStyle = '#0c0f2c';
  g.beginPath();
  g.ellipse(x + 2, 0.5, 4 + u * 20, 1.6 + u * 2.4, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(127,224,255,.5)';
  g.fillRect(x - 2 + u * 6, -0.4, 4 + u * 6, 0.8);
  g.fillStyle = '#141a44';
  g.beginPath();
  g.ellipse(x + 1, y + 2 + ((t * 0.04) % 6), 1.1, 1.7, 0, 0, TAU);
  g.fill();
  g.restore();
}
// Zip Line: a pale thread jumping off the wrist.
// Tether's Zip Line shot from the wrist (Dec 12, rebuilt): a thread that whips out ahead and goes taut, a puff of silk at the launcher.
function silk(g, x, y, u) {
  const len = 70 * Math.min(1, u * 2.2);
  const sag = 5 * (1 - Math.min(1, u * 2));
  g.save();
  g.globalAlpha *= 1 - Math.max(0, u - 0.7) / 0.3;
  g.lineCap = 'round';
  for (const [c, w] of [['#0b0a0a', 2.4], ['#efe9da', 1.1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len * 0.5, y + sag, x + len, y - len * 0.05);
    g.stroke();
  }
  g.fillStyle = 'rgba(239,233,218,.7)';
  g.beginPath();
  g.arc(x + 1, y, 2.4 * (1 - u) + 0.5, 0, TAU);
  g.fill();
  g.restore();
}
// Smoke Step: a pale glow between the fingers of the sign, and a curl of dark smoke off it.
function seal(g, x, y, u, t) {
  g.save();
  g.globalAlpha *= Math.sin(u * PI) * 0.8;
  g.fillStyle = '#d6d8de';
  g.beginPath();
  g.arc(x + 1, y - 2, 2 + Math.sin(t * 0.02) * 0.5, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(29,32,39,.55)';
  g.beginPath();
  g.arc(x + 2 + u * 3, y - 6 - u * 8, 2.5 + u * 3, 0, TAU);
  g.fill();
  g.restore();
}

// The older bodies (heroes.js's flat figures): no arm to move, so the prop rides the hand's swing at gun height. y is the hand's.
export function oldBodyProp(g, cs, y, t) {
  const c = C[cs.g];
  if (!c?.prop) return false;
  const [kind, from, to] = c.prop;
  const k = cs.u;
  if (k < from || k > to || kind === 'seal' || kind === 'ink' || kind === 'silk') return false;
  const swing = -2.4 + clamp((k - from) / Math.max(0.1, to - from), 0, 1) * 2.8;
  const hx = Math.cos(swing) * 12;
  const hy = y - 7 + Math.sin(swing) * 12;
  if (kind === 'sparks') {
    sparks(g, 4, y - 8, k, t);
    return true;
  }
  g.save();
  g.translate(hx, hy);
  stamp(g, props[kind]());
  g.restore();
  return true;
}

// One of the props above, for whoever draws the thing once it leaves the hand (fx.js: the net still rolled).
export const propSprite = (kind) => props[kind]();
// The older bodies can't move an arm, so the whole figure leans into the cast and dips with it: [lean, dip].
export function castLean(cs) {
  const c = C[cs.g];
  if (!c) return [0, 0];
  return [c.lean ? keyed(c.lean, cs.u) * 0.8 : 0, c.dip ? keyed(c.dip, cs.u) * 0.6 : 0];
}
