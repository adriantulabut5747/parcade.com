// Casting (Dec 12, Adrian: "add casting animation for all characters ... not just the wall coming out instantly"; looks only, his pick of my
// two, so every rule still fires on the press). Each gear has its own move on the shared body (sniper.js): which hand, a few keyed arm
// angles, a lean, a dip, a face, and a thing held (the net roll, the bottle, the horn...). The legs stay whatever he's doing, standing,
// running or in the air, so a cast on the run doesn't skate. Throws are timed from the release, since the thing is already out on the
// press: a short wind, the whip, the follow-through. Every move, prop and number mine, unseen.
import { ANGLER, AQUILLES, BOURBON, CASSIO, DEXTAR, DUSK, HANDLER, ILLUSIONIST, MAE, MAFIA, NINJA, POACHER, RIME, SANTA, SEEDEA, SHADE, SHIFTER, SNIPER, SPRINTER, TETHER, TRAPPER, VI } from './sim.js';
import { O, PI, STATES, STRIDE, TAU, add, airPose, clamp, lerp, runPose, smooth, stand } from './sniper.js';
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
  // Overdrive (Dec 13): a pull-start. The hand back to the pack's ripcord, yanked out front, sparks off the coil, down into a sprinter's set, then the drive.
  [SPRINTER]: { ms: 600, frames: 12, arm: 'far', keys: [[0, REST_NEAR], [0.15, [-1.75, 0.62]], [0.2, [-1.8, 0.6]], [0.33, [1.35, 0.98]], [0.44, [0.95, 0.92]], [0.7, [2.05, 0.82]], [0.86, [1.6, 0.85]], [1, REST_NEAR]], far: [[0, REST_FAR], [0.2, [0.6, 0.8]], [0.44, [-0.9, 0.95]], [0.7, [-1.25, 0.95]], [1, REST_FAR]], lean: [[0, 0], [0.18, -0.1], [0.33, 0.16], [0.46, 0.42], [0.7, 0.34], [1, 0]], dip: [[0, 0], [0.33, 1], [0.46, 6], [0.7, 2.5], [1, 0]], sq: [[0, 0], [0.18, 0.03], [0.33, -0.06], [0.46, 0.08], [0.6, -0.05], [0.74, 0.02], [1, 0]], props: [['ripcord', 0.12, 0.42], ['surge', 0.3, 0.92]], face: 'grit', open: 0.4 },
  // Shrink (Dec 13): a hand on the hip, the flask from his belt, head right back, three gulps that wobble the jelly, the flask flung, then a
  // squash on each of the shrink's three jolts (heroes.js `shrunk`).
  [SHIFTER]: { ms: 660, frames: 12, arm: 'near', keys: [[0, REST_NEAR], [0.08, [0.05, 0.62]], [0.2, MOUTH], [0.5, MOUTH], [0.6, [1.95, 0.95]], [0.72, [1.3, 0.9]], [1, REST_NEAR]], far: [[0, REST_FAR], [0.16, [-0.55, 0.5]], [0.52, [-0.55, 0.5]], [0.62, [-1.0, 0.92]], [1, REST_FAR]], lean: [[0, 0], [0.2, -0.12], [0.5, -0.16], [0.6, 0.06], [1, 0]], tilt: [[0, 0], [0.2, -0.22], [0.5, -0.26], [0.58, 0], [1, 0]], sq: [[0, 0], [0.1, 0.05], [0.2, -0.06], [0.27, 0.04], [0.33, -0.05], [0.4, 0.04], [0.46, -0.04], [0.52, 0], [0.58, 0.15], [0.65, -0.07], [0.71, 0.13], [0.77, -0.06], [0.83, 0.11], [0.9, -0.04], [0.96, 0.02], [1, 0]], props: [['flask', 0.04, 0.58]], face: 'shut' },
  // Gift Bomb: from the sack, an underhand lob.
  [SANTA]: { ms: 400, arm: 'far', keys: [[0, [-0.8, 0.95]], [0.14, [-1.0, 0.97]], [0.4, [1.6, 0.97]], [0.6, [1.9, 0.9]], [1, REST_NEAR]], lean: [[0, -0.04], [0.4, 0.16], [1, 0]], prop: ['gift', 0, 0.2], face: 'effort', open: 0.4 },
  // Ink Tide (Dec 14, Adrian's revamp, the mockup he passed: "Dusk, brush"): the calligraphy brush pulled off her back over the near
  // shoulder, up overhead, one stroke painted down and forward through the air (fx.js `inkStroke` leaves it hanging there as the wave),
  // the brush flicked back up over the shoulder onto her back, the hand down. Angles past PI run over the top (3.6 is behind the shoulder).
  [DUSK]: { ms: 560, frames: 12, arm: 'far', keys: [[0, [3.6, 0.96]], [0.09, [3.1, 0.98]], [0.34, [1.02, 0.98]], [0.5, [1.12, 0.95]], [0.74, [3.6, 0.96]], [0.84, [3.6, 0.96]], [1, REST_NEAR]], far: [[0, REST_FAR], [0.09, [-0.7, 0.9]], [0.34, [-0.25, 0.9]], [0.74, [-0.45, 0.9]], [1, REST_FAR]], lean: [[0, -0.06], [0.09, -0.1], [0.34, 0.26], [0.5, 0.2], [0.74, 0.02], [1, 0]], tilt: [[0, 0], [0.09, -0.06], [0.34, 0.08], [0.74, 0], [1, 0]], dip: [[0, 0], [0.34, 3], [0.5, 2.5], [0.8, 0], [1, 0]], sq: [[0, 0], [0.09, -0.04], [0.34, 0.05], [0.5, 0], [1, 0]], prop: ['brush', 0, 0.84], drawn: [0, 0.84], face: 'focus' },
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
  // Zip Line (Dec 13): down low, a hand to the floor like a climber, the wrist cocked at the chest; it thrusts out, kicks back as the line
  // takes, and stays locked out along it (drawZip draws the line itself; the cast only the puff at the launcher).
  [TETHER]: { ms: 460, frames: 12, arm: 'far', keys: [[0, [0.85, 0.42]], [0.14, [0.85, 0.4]], [0.26, [1.62, 0.98]], [0.36, [1.5, 0.9]], [0.85, [1.58, 0.96]], [1, REST_NEAR]], far: [[0, [0.3, 0.95]], [0.14, [0.25, 1]], [0.3, [-1.1, 0.95]], [0.85, [-1.2, 0.95]], [1, REST_FAR]], lean: [[0, 0.18], [0.14, 0.3], [0.26, 0.2], [0.36, 0.26], [0.85, 0.22], [1, 0]], dip: [[0, 4], [0.14, 6], [0.26, 1], [0.85, 1], [1, 0]], sq: [[0, 0.05], [0.14, 0.08], [0.26, -0.07], [0.36, 0.03], [0.5, -0.03], [0.85, -0.03], [1, 0]], props: [['silk', 0.22, 0.5]], face: 'focus', open: 0.2 },
  // Vanish: the bomb smashed down at his feet.
  [SHADE]: { ms: 440, arm: 'far', keys: [[0, [-2.2, 0.9]], [0.2, [0.6, 0.98]], [0.45, [0.6, 0.98]], [1, REST_NEAR]], lean: [[0, -0.05], [0.2, 0.3], [0.5, 0.2], [1, 0]], dip: [[0, 0], [0.2, 4], [0.5, 3], [1, 0]], prop: ['bomb', 0, 0.2], face: 'focus', open: 0.2 },
  // Bubble Lift (Dec 13): down on her knees, the palm pressed flat to the floor where the pool opens, water welling round it, then the
  // palm lifted up to send the bubbles climbing.
  [SEEDEA]: { ms: 560, frames: 12, arm: 'far', keys: [[0, REST_NEAR], [0.14, [1.3, 0.7]], [0.32, [0.55, 0.98]], [0.55, [0.55, 0.98]], [0.8, [1.9, 0.9]], [1, REST_NEAR]], far: [[0, REST_FAR], [0.32, [-0.9, 0.92]], [0.8, [-0.5, 0.9]], [1, REST_FAR]], lean: [[0, 0], [0.14, -0.05], [0.32, 0.48], [0.55, 0.44], [0.8, 0], [1, 0]], dip: [[0, 0], [0.32, 8], [0.55, 7], [0.8, 0], [1, 0]], sq: [[0, 0], [0.14, -0.03], [0.32, 0.08], [0.55, 0.05], [0.78, -0.06], [0.9, 0.02], [1, 0]], props: [['rise', 0.3, 1]], face: 'focus', open: 0.2 },
  // Road King (Dec 13): the bike's heave, two-handed from the chest on a big step, then the hands dusted off. (On the bike his riding pose wins.)
  [CASSIO]: { ms: 600, frames: 12, arm: 'far', keys: [[0, [0.7, 0.55]], [0.12, [0.5, 0.5]], [0.26, [1.55, 0.98]], [0.4, [1.45, 0.96]], [0.6, [0.95, 0.55]], [0.68, [1.1, 0.5]], [0.76, [0.95, 0.55]], [0.84, [1.1, 0.5]], [1, REST_NEAR]], far: [[0, [0.75, 0.6]], [0.12, [0.55, 0.55]], [0.26, [1.5, 0.98]], [0.4, [1.4, 0.96]], [0.6, [1.0, 0.52]], [0.68, [0.85, 0.56]], [0.76, [1.0, 0.52]], [0.84, [0.85, 0.56]], [1, REST_FAR]], lean: [[0, -0.12], [0.12, -0.16], [0.26, 0.38], [0.4, 0.3], [0.6, 0.04], [1, 0]], dip: [[0, 3], [0.12, 5], [0.26, 1], [0.42, 2], [0.6, 0], [1, 0]], sq: [[0, 0.05], [0.12, 0.08], [0.26, -0.08], [0.4, 0.03], [0.5, 0], [1, 0]], props: [['dust', 0.6, 0.9]], face: 'grit', faceAt: [0.58, 'calm'], open: 0.2, farOpen: [0.2, 0.55] },
  // Marked Blade (Dec 13): from the sash at the hip, whipped out on a fencer's lunge with the far arm thrown back, held, then upright and a
  // spare off the bandolier twirled twice and put back.
  [DEXTAR]: { ms: 640, frames: 12, arm: 'far', keys: [[0, [-1.35, 0.95]], [0.18, [1.8, 0.98]], [0.32, [0.95, 0.96]], [0.46, [0.95, 0.96]], [0.56, [0.55, 0.42]], [0.62, [1.25, 0.66]], [0.84, [1.25, 0.66]], [0.93, [0.55, 0.42]], [1, REST_NEAR]], far: [[0, [0.6, 0.8]], [0.18, [-1.6, 0.95]], [0.46, [-2.0, 0.92]], [0.6, REST_FAR], [1, REST_FAR]], lean: [[0, -0.1], [0.18, 0.36], [0.32, 0.42], [0.46, 0.38], [0.6, 0.04], [1, 0]], dip: [[0, 1], [0.18, 4], [0.32, 6], [0.46, 5], [0.6, 0], [1, 0]], sq: [[0, 0.04], [0.16, -0.07], [0.3, 0.05], [0.4, 0], [1, 0]], props: [['knife', 0, 0.16], ['twirl', 0.56, 0.93]], face: 'focus', open: 0.18 },
  // Mind Vortex: the pin, then a lob.
  [VI]: { ms: 420, arm: 'far', keys: [[0, [-0.8, 0.95]], [0.32, [1.6, 0.97]], [0.55, [1.9, 0.9]], [1, REST_NEAR]], lean: [[0, -0.04], [0.32, 0.16], [1, 0]], prop: ['vortex', 0, 0.24], face: 'focus', open: 0.3 },
  // Canopy Step: drawn off the back like a sword, thrown spinning.
  [MAE]: { ms: 440, arm: 'far', keys: [[0, [-2.7, 0.95]], [0.12, [-2.75, 0.96]], [0.3, [1.9, 0.98]], [0.55, [1.55, 0.95]], [1, REST_NEAR]], lean: [[0, -0.06], [0.3, 0.24], [1, 0]], prop: ['brolly', 0, 0.25], face: 'focus', open: 0.3 },
  // Frag Grenade: the pin out, an underhand lob.
  [MAFIA]: { ms: 440, arm: 'far', keys: [[0, [-0.9, 0.95]], [0.32, [1.6, 0.97]], [0.55, [1.9, 0.9]], [1, REST_NEAR]], lean: [[0, -0.05], [0.32, 0.18], [1, 0]], prop: ['frag', 0, 0.26], face: 'effort', open: 0.34 },
};
const FRAMES = 8;
// A cast's props: one (`prop`) or several (`props`), each [kind, from k, to k].
const propsOf = (c) => c.props || (c.prop ? [c.prop] : []);
// Drawn by casts.js itself, not held in the fist.
const LOOSE = ['sparks', 'silk', 'seal', 'surge', 'rise', 'dust'];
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
    if (c.sq) P.sq = keyed(c.sq, k);
    return P;
  }
  let arm = keyed(c.keys, k);
  if (c.arm === 'far' && arm === REST_FAR) arm = REST_NEAR;
  P.pist = [arm[0], arm[1], -0.6];
  P.free = true;
  P.noGun = true;
  // Up at the mouth, the mask or out high in front: over the big head.
  // Angles are normalised first: a key past PI (a hand swung on over the top) is behind the head, not in front of it.
  P.over = Math.atan2(Math.sin(arm[0]), Math.cos(arm[0])) > 1.95;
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
  const hand = propsOf(c).some(([kind, a, b]) => k >= a && k <= b && !LOOSE.includes(kind)) ? 'grip' : open ? 'open' : 'fist';
  P.hands = [hand, c.farOpen && k > c.farOpen[0] && k < c.farOpen[1] ? 'open' : 'fist'];
  P.face = c.faceAt && k >= c.faceAt[0] ? c.faceAt[1] : c.face;
  // The thing the hero wears drawn out of its place for the move (Dusk's brush off her back): her own body leaves it off its back.
  if (c.drawn) P.drawn = k >= c.drawn[0] && k <= c.drawn[1];
  // Squash (+) and stretch (-) about the feet, applied live by sniper.js; half of it on the run.
  if (c.sq) P.sq = keyed(c.sq, k) * (still ? 1 : 0.6);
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
  const n = C[cs.g].frames ?? FRAMES;
  if (!STATES[name]) STATES[name] = [n, (i) => castPose(cs.g, i / (n - 1), legs)];
  return [name, Math.min(n - 1, Math.floor(cs.u * n))];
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
  // Dusk's calligraphy brush (Dec 14): the gold-brown handle back from the grip, a gold ferrule, the tuft soaked black, a wet light on it.
  brush: () => sprite('cp-brush', [-11, -4, 36, 8], (g) => {
    const wood = g.createLinearGradient(0, -1.3, 0, 1.3);
    wood.addColorStop(0, '#d9bb7c');
    wood.addColorStop(1, '#8a6a34');
    outlined(g, wood, () => g.roundRect(-9.5, -1.25, 21, 2.5, 1.1), 0.9);
    g.fillStyle = 'rgba(70,46,20,.7)';
    for (const x of [-5, 2.5]) g.fillRect(x, -1.1, 0.7, 2.2);
    outlined(g, '#c9a54a', () => g.roundRect(11, -1.7, 2.3, 3.4, 0.6), 0.8);
    outlined(g, '#060608', () => {
      g.moveTo(13.1, -2);
      g.quadraticCurveTo(18.5, -2.6, 23.4, 0);
      g.quadraticCurveTo(18.5, 2.6, 13.1, 2);
      g.closePath();
    }, 0.6);
    g.strokeStyle = 'rgba(236,230,218,.32)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(14.3, -0.9);
    g.quadraticCurveTo(17.6, -1.4, 21, -0.3);
    g.stroke();
  }),
  brolly: () => sprite('cp-brolly', [-5, -36, 10, 40], (g) => {
    g.scale(0.6, 0.6);
    drawBrolly(g, '#000', false);
  }),
};
// Held at an angle along the forearm, flipped as he faces (the caller has already turned for that).
const HOLD = { netroll: [3, -2, 0], bottle: [2, -2, 0], gift: [3, -1, 0], trap: [3, 0, 0], rod: [0, 0, 0], whistle: [1, 1, 0], horn: [1, 1, -0.1], shell: [2, -2, 0], bomb: [2, -1, 0], vortex: [2, -1, 0], frag: [2, -1, 0], knife: [0, 0, 0], brolly: [0, 3, 0], brush: [0, 0, 0] };

// The prop, drawn live over the baked body: r is the frame's rig (sniper.js), at the cast's k.
// behind: the pass under the body (a hand wound back behind the head or shoulder) or over it.
export function castProp(g, cs, r, t, behind = false) {
  const c = C[cs.g];
  if (!c) return;
  for (const p of propsOf(c)) oneProp(g, p, cs.u, r, t, behind);
}
function oneProp(g, [kind, from, to], k, r, t, behind) {
  const arm = r.nearArm;
  const [hx, hy] = arm.e;
  const u = clamp((k - from) / (to - from), 0, 1);
  // The ripcord runs out of the pack on his back: always under the body.
  if (kind === 'ripcord' && behind && k >= from && k <= to) cord(g, r, hx, hy, u);
  // Drawn where they are, not in the hand: over the body.
  if (kind === 'surge' || kind === 'rise' || kind === 'dust') {
    if (behind || k < from || k > to) return;
    if (kind === 'surge') return surge(g, r, hx, hy, u, t);
    if (kind === 'rise') return rise(g, u, t);
    return dust(g, hx, hy, u);
  }
  if ((hx < r.sh[0] + 2 && hy < r.sh[1] + 4) !== behind) return;
  const ang = Math.atan2(arm.e[1] - arm.j[1], arm.e[0] - arm.j[0]);
  if (kind === 'bottle' && k > 0.74) return tossedBottle(g, hx, hy, (k - 0.74) / 0.26);
  if (kind === 'flask' && k > to) return k < to + 0.26 && tossedBottle(g, hx, hy, (k - to) / 0.26);
  if (k < from || k > to) return;
  const fade = Math.min(1, (k - from) / 0.06, (to - k) / 0.06);
  if (kind === 'flask') return flask(g, hx, hy, k, t);
  if (kind === 'ripcord') return handle(g, hx, hy, ang);
  if (kind === 'twirl') return twirl(g, hx, hy, u, fade);
  if (kind === 'sparks') return sparks(g, hx, hy, k, t);
  if (kind === 'silk') return silk(g, hx, hy, (k - from) / (to - from));
  if (kind === 'seal') return seal(g, hx, hy, (k - from) / (to - from), t);
  const s = props[kind]();
  const [ox, oy, oa] = HOLD[kind];
  g.save();
  g.globalAlpha *= fade;
  g.translate(hx, hy);
  // Mouth pieces sit level at the lips; the rest turn with the forearm.
  g.rotate(kind === 'whistle' || kind === 'horn' ? oa : kind === 'brolly' ? ang - PI / 2 : kind === 'rod' || kind === 'knife' || kind === 'brush' ? ang : 0);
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
// Zip Line (Dec 13): the line itself is fx.js drawZip's, so the cast shows only the launcher firing: a puff of silk off the wrist and
// a few loose fibres flicked out ahead.
function silk(g, x, y, u) {
  g.save();
  g.globalAlpha *= 1 - u;
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 2], ['#efe9da', 0.9]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = -0.5 + i * 0.32;
      const l = 5 + u * 10 + (i % 2) * 3;
      g.moveTo(x + 2, y);
      g.quadraticCurveTo(x + 2 + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 1.5, x + 2 + Math.cos(a) * l, y + Math.sin(a) * l);
    }
    g.stroke();
  }
  outlined(g, '#efe9da', () => g.arc(x + 1.5, y, 1.6 + 2.4 * (1 - u), 0, TAU), 1);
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

// ---------- Dec 13: the moves of the six rebuilt bodies ----------

// The pack's top on Sprinter's back, where his ripcord comes out (sprinter.js `pack`, torso frame).
const packAt = (r) => add(r.hip, r.R(-O.bot - 5, -O.torso + 5));
// The ripcord: from the pack to the hand, slack on the way back, then snapped taut on the yank.
function cord(g, r, hx, hy, u) {
  const [px, py] = packAt(r);
  const sag = 6 * (1 - smooth(clamp((u - 0.3) / 0.35, 0, 1)));
  g.save();
  g.globalAlpha *= Math.min(1, (1 - u) * 5);
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 2.2], ['#e8dcc0', 1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(px, py);
    g.quadraticCurveTo((px + hx) / 2, (py + hy) / 2 + sag, hx, hy);
    g.stroke();
  }
  g.restore();
}
// Its T-handle across the fist, turned with the forearm.
function handle(g, x, y, ang) {
  g.save();
  g.translate(x, y);
  g.rotate(ang + PI / 2);
  outlined(g, '#e8b23a', () => g.roundRect(-3.6, -1.1, 7.2, 2.2, 1), 1);
  g.restore();
}
// Overdrive's surge: a ring off the coil as it catches, then gold arcs crawling off the pack and along to the fist.
function surge(g, r, hx, hy, u, t) {
  const [px, py] = packAt(r);
  if (u < 0.35) {
    const e = u / 0.35;
    g.save();
    g.globalAlpha *= 1 - e;
    for (const [c, w] of [[INK, 2.6], ['#ffd92e', 1.3]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(px, py, 3 + e * 16, 0, TAU);
      g.stroke();
    }
    g.restore();
  }
  sparks(g, px, py, u, t);
  if (u > 0.2 && u < 0.8) sparks(g, hx, hy, u, t + 300);
}
// Shifter's flask, drawn live: tipped up to the lips, the draught running out of it in gulps, bubbles in what's left.
function flask(g, x, y, k, t) {
  const tip = smooth(clamp((k - 0.12) / 0.1, 0, 1)) * (1.75 + 0.3 * smooth(clamp((k - 0.22) / 0.28, 0, 1)));
  const level = 1 - smooth(clamp((k - 0.22) / 0.3, 0, 1));
  const body = () => {
    g.moveTo(-1.6, -6);
    g.lineTo(-1.6, -3.5);
    g.quadraticCurveTo(-4.4, -2, -4.4, 1);
    g.quadraticCurveTo(-4.4, 4.2, 0, 4.2);
    g.quadraticCurveTo(4.4, 4.2, 4.4, 1);
    g.quadraticCurveTo(4.4, -2, 1.6, -3.5);
    g.lineTo(1.6, -6);
    g.closePath();
  };
  g.save();
  g.translate(x + 2, y - 2);
  g.rotate(tip);
  outlined(g, 'rgba(214,246,238,.55)', body, 1.3);
  g.save();
  g.beginPath();
  body();
  g.clip();
  g.fillStyle = '#2ec4a6';
  // Tipped, what's left runs to the neck; upright it sits in the bottom.
  if (tip > 1) g.fillRect(-5, -6.2, 10, 10.4 * level);
  else g.fillRect(-5, 4.2 - 8 * level, 10, 8 * level);
  g.fillStyle = 'rgba(230,255,248,.8)';
  for (let i = 0; i < 2; i++) {
    const b = ((t * 0.004 + i * 0.5) % 1);
    if (level > 0.15) g.fillRect(-1.5 + i * 2.4, tip > 1 ? -5 + b * 8 * level : 3.6 - b * 6 * level, 1.1, 1.1);
  }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.fillRect(-2.9, -1.6, 1, 3.8);
  // The cork's out once he drinks.
  if (k < 0.16) outlined(g, '#a8763e', () => g.roundRect(-1.9, -9, 3.8, 3.4, 1), 1);
  g.restore();
}
// Dextar's spare off the bandolier: two turns in the fingers, then put back.
const spare = () => sprite('cp-spare', [-6, -5, 20, 10], (g) => {
  g.scale(0.22, 0.22);
  g.translate(8, 0);
  drawKnife(g, 1);
});
function twirl(g, x, y, u, fade) {
  g.save();
  g.globalAlpha *= fade;
  g.translate(x, y);
  // Two turns, quick in the middle, settling point down for the sheath.
  g.rotate(smooth(u) * TAU * 2 + PI / 2 * smooth(clamp((u - 0.75) / 0.25, 0, 1)));
  stamp(g, spare());
  g.restore();
}
// Water drawn up out of the floor round the feet: a ripple, drops lifting.
function rise(g, u, t) {
  g.save();
  g.globalAlpha *= Math.min(1, (1 - u) * 3);
  g.strokeStyle = 'rgba(200,240,248,.8)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(4, 0, 6 + u * 18, 1.5 + u * 2.5, 0, 0, TAU);
  g.stroke();
  for (let i = 0; i < 7; i++) {
    const p = (u * 1.6 + i * 0.37) % 1;
    g.fillStyle = `rgba(200,240,248,${(0.9 * (1 - p)).toFixed(2)})`;
    g.beginPath();
    g.ellipse(-12 + ((i * 29) % 34), -p * 38, 1, 1.6, 0, 0, TAU);
    g.fill();
  }
  g.restore();
}
// Cassio dusting off his hands: a few puffs drifting down off them.
function dust(g, x, y, u) {
  g.save();
  for (let i = 0; i < 3; i++) {
    const p = (u * 2 + i / 3) % 1;
    g.fillStyle = `rgba(170,150,120,${(0.6 * (1 - p)).toFixed(2)})`;
    g.beginPath();
    g.arc(x + (i - 1) * 3 + p * 5, y + 2 + p * 9, 1.4 + p * 2.2, 0, TAU);
    g.fill();
  }
  g.restore();
}

// The older bodies (heroes.js's flat figures): no arm to move, so the prop rides the hand's swing at gun height. y is the hand's.
export function oldBodyProp(g, cs, y, t) {
  const c = C[cs.g];
  const first = c && propsOf(c)[0];
  if (!first) return false;
  const [kind, from, to] = first;
  const k = cs.u;
  if (k < from || k > to || LOOSE.includes(kind) || !props[kind]) return false;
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

// The cast table (Dec 16), so the second skills' clips (skillclips.js) can add their own moves to it.
export { C as CASTS, REST_NEAR, REST_FAR, MOUTH };
