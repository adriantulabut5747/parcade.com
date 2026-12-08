// Area 1: up out of the sewer into the Boss's truck depot (Nov 28, latest, Adrian: "then cut then cutscene at the top of the area, then
// manhole moves, its sniper, he peeks before getting out etc etc"; from his first plan for it: the peeks right and left, out with the
// pistol up). Dec 5, rebuilt (Adrian: "its so unreal ... the manhole is too short, and no epicness, he didnt even close it and it closed
// on itself"). Mine, unseen: every beat, timing and sound below. Over the depot road (campaign.js DEPOT, depot.js), from black:
//  0      the yard still, snow coming down, steam threading out of the cover's holes; the camera close and low on it, pushing in.
//  1.4    a knock from under; 2.1 a harder one (the frame jolts with it).
// Dec 5, latest (Adrian: the throw "bad", the peek "bad and unrealistic and unprofessional", the jump "not epic"; the moves mine):
//  2.5    both gloves on the cover's rim press it up out of its seat, steam pouring round it; 3.15 the heave: it goes up off his arms,
//         turns over in the air and lands on its back on the snow, a heavy ring, wobbling down like a dropped coin; he sinks away.
//  4.7    the first peek on the hole's right side: up slow till only his eyes clear the rim, the pistol tight at the rim beside his face,
//         a hold, a check right, down fast (the pistol rests on the rim, all of it over the rim line, so the hole's mask never cuts it). 6.5 the second from its left side (never up twice in the same place): up quick, a check
//         left, a glance back over his shoulder, down.
//  7.9    both hands slap onto the rim; 8.15 he drives out of the hole and into a high front flip over the cover, slowing at its top,
//         the pistol coming out in the air; 9.55 a three-point landing, the snow bursting, a hold low.
// 10.4    up, the pistol up: a look round the yard, left then right.
// 12.1    the pistol away; a step to the cover; his toe under its edge flicks it up onto its rim; a push kick sends it rolling back across
//         the snow and it drops into its seat with a ring, the steam cut off. He doesn't watch it go in; he walks over it to where the
//         road starts him (DEPOT.man + 26). The camera back to the road's.
// K or Skip asks first and lands on the road.
import { play } from './audio.js';
import { stand, walkPose, airPose } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST } from './lastcall.js';
import { sprite, stamp } from './heroes.js';
import { PHONE, TAU, seeded } from './film.js';
import { glow } from './paint.js';
import { DEPOT } from './campaign.js';

const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const G = 420;
const MX = DEPOT.man;
// Dec 5 (Adrian: "make the hole bigger"): 18 across its half, was 13 (depot.js bakes the yard's to match).
const RX = 18;
const RY = 7.5;
const T = {
  OPEN: [0, 1200], KNOCK: 1400, KNOCK2: 2100, LIFT: [2500, 3150], HEAVE: [3150, 3650], RATTLE: [3650, 4700], DOWN: [3650, 4050],
  P1: [4700, 6300], P2: [6500, 7800], HANDS: [7900, 8150], LAUNCH: [8150, 8420], FLIP: [8420, 9550], LAND: [9550, 10000],
  HOLD: [10000, 10400], SCAN: [10400, 12000], OVER: [12100, 12400], FLICK: [12400, 12750], CHAMBER: [12750, 12950], STRIKE: 13000,
  RECOVER: [13300, 13650], ROLL: [13000, 13700], TIP: [13700, 13950], SETTLE: [13950, 14350], WALK: 14400, BACK: [15400, 16400],
};
// Dec 6 (Adrian: on the peeks "the gun just passes thru the floor ... aim the gun when he is up, not already peeking ... and when going
// down ... aim down so the gun smoothly enters the hole"): each peek longer by the time the pistol takes out and back in; all after
// them moves on with them.
const PEEK_IN = { P1: 700, P2: 480 };
{
  const [e1, e2] = [T.P1[1], T.P2[1]];
  const by = (x) => x + (x >= e1 ? PEEK_IN.P1 : 0) + (x >= e2 ? PEEK_IN.P2 : 0);
  for (const [k, v] of Object.entries(T)) T[k] = Array.isArray(v) ? v.map(by) : by(v);
}
// The flip's clock: quick off the hole, slow over the top, quick into the landing.
const flipU = (w) => w + (0.7 * Math.sin(TAU * w)) / TAU;
const FLIP_H = 112;
T.SET = T.TIP[1];
T.DONE = T.BACK[1] + 100;
const SKIP_MS = 350;
const lerpPt = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
// A hand point held within a real arm's reach of its shoulder (no stretched arms): body units.
const reachable = ([x, y], sx = 0, sy = -30, L = 16) => {
  const dx = x - sx;
  const dy = y - sy;
  const k = Math.min(1, L / Math.max(1e-6, Math.hypot(dx, dy)));
  return [sx + dx * k, sy + dy * k];
};
const KIT = { pistol: true, pouch: 0, det: false, holster: true, launcherIn: true, bag: 0.4, slung: true };
// Where the cover lies when it's off the hole (shoved left); where he lands from his jump (past it); where he kicks it from; where he
// stands at the end (the road's start); the cover's last place (a touch off true, as depot.js bakes it).
const OFF = -52;
const LAND_X = MX - 100;
const KICK_X = MX + OFF - RX - 10;
const STAND_X = MX + 26;
const SET_X = MX + 1.5;
const WALK_V = 75;
// His toe under the cover's edge, flicking it up onto its rim. u 0-1.
function flickPose(u) {
  const P = stand();
  const a = ease(span(u, 0, 0.35));
  const b = Math.sin(Math.PI * span(u, 0.35, 1));
  P.feet[0] = { x: mix(4, 14, a) - b * 2, y: -b * 8, ang: -b * 0.8, st: b < 0.05 };
  P.feet[1] = { x: -5, y: 0, ang: 0, st: true };
  P.lean = -0.04 - b * 0.06;
  P.hy += a * 1.2;
  P.over = true;
  return P;
}
// The push kick: c the knee chambered up, e the leg driven out through the heel, the far arm thrown back to hold him. 0-1 each.
function kickPose(c, e) {
  const P = stand();
  P.feet[0] = { x: mix(mix(4, 7, c), 17, e), y: mix(mix(0, -12, c), -15, e), ang: mix(mix(0, -0.5, c), -1.5, e), st: c < 0.05 && e < 0.05 };
  P.feet[1] = { x: -5, y: 0, ang: 0, st: true };
  P.hy += 1.5 * Math.max(c, e);
  P.lean = -0.06 * c - 0.24 * e;
  P.arms[1] = [mix(-0.04, 2.5, Math.max(c * 0.5, e)), 0.9];
  P.arms[0] = [mix(0.14, 0.9, c), 0.84];
  // The near hand swung down and back, clear of the leg.
  const k = Math.max(c, e);
  P.pist = [mix(0.32, -0.9, k), 0.84, 0.85];
  P.hands = ['fist', 'fist'];
  P.free = true;
  // The kicking leg drawn in front of him (rods.js bootPose does the same).
  P.over = true;
  return P;
}
const vignette = () =>
  sprite('mhvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 50, 128, 72, 156);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,2,8,.2)');
    f.addColorStop(1, 'rgba(0,2,8,.6)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// The iron cover at (x, y), its middle; up 0 lying flat (squashed by the view), 1 stood on its edge (a full disc); spin turns its
// pattern as it rolls; tilt lifts its near side as it comes off the ring.
function cover(g, x, y, up = 0, spin = 0, tilt = 0, back = false) {
  const ry = mix(RY * (1 + Math.abs(tilt) * 0.8), RX, up);
  const rot = -tilt * 0.25;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // Its rim's thickness under it, darker.
  g.fillStyle = '#1b1f28';
  g.beginPath();
  g.ellipse(up * 1.2, 1.4 - up * 0.4, RX, ry, 0, 0, TAU);
  g.fill();
  if (back) {
    // Its underside: raw dark iron, a deep rim and four ribs across, rust in the corners, the moon on its lip.
    g.fillStyle = '#20242c';
    g.beginPath();
    g.ellipse(0, 0, RX, ry, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#14171d';
    g.beginPath();
    g.ellipse(0, 0.4, RX - 3, Math.max(0.5, ry - 2.4), 0, 0, TAU);
    g.fill();
    g.strokeStyle = '#2c313b';
    g.lineWidth = 1.4;
    for (let k = 0; k < 2; k++) {
      const a = spin + (k * Math.PI) / 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * (RX - 3), Math.sin(a) * (ry - 2.4));
      g.lineTo(-Math.cos(a) * (RX - 3), -Math.sin(a) * (ry - 2.4));
      g.stroke();
    }
    g.fillStyle = 'rgba(110,60,34,.35)';
    g.beginPath();
    g.ellipse(RX * 0.4, ry * 0.2, 3, Math.max(0.4, ry * 0.2), 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(170,182,206,.45)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(0, 0, RX - 0.5, Math.max(0.5, ry - 0.4), 0, Math.PI * 1.05, Math.PI * 1.7);
    g.stroke();
    g.restore();
    return;
  }
  g.fillStyle = '#2a303d';
  g.beginPath();
  g.ellipse(0, 0, RX, ry, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#3a3e48';
  g.beginPath();
  g.ellipse(0, -0.6 * (1 - up), RX - 1.4, ry - 1, 0, 0, TAU);
  g.fill();
  // Rings, and the cross bars turning with it.
  g.strokeStyle = 'rgba(16,18,24,.8)';
  g.lineWidth = 0.6;
  for (let k = 1; k < 4; k++) {
    g.beginPath();
    g.ellipse(0, -0.6 * (1 - up), ((RX - 1.4) * k) / 4, ((ry - 1) * k) / 4, 0, 0, TAU);
    g.stroke();
  }
  for (let k = 0; k < 4; k++) {
    const a = spin + (k * Math.PI) / 4;
    g.beginPath();
    g.moveTo(Math.cos(a) * (RX - 2), Math.sin(a) * (ry - 1.6));
    g.lineTo(-Math.cos(a) * (RX - 2), -Math.sin(a) * (ry - 1.6));
    g.stroke();
  }
  // Its holes, dark, and the moon along its top edge.
  g.fillStyle = 'rgba(6,8,12,.9)';
  for (let k = 0; k < 6; k++) {
    const a = spin + (k / 6) * TAU;
    g.beginPath();
    g.ellipse(Math.cos(a) * (RX * 0.55), Math.sin(a) * (ry * 0.55), 1, Math.max(0.4, ry * 0.09), 0, 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(170,182,206,.5)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.ellipse(0, -0.6 * (1 - up), RX - 1.4, ry - 1, 0, Math.PI * 1.05, Math.PI * 1.7);
  g.stroke();
  g.restore();
}

// you: your player id. done(): once, when it hands the road back.
// The pistol on a peek (Dec 6, Adrian: it went down through the snow beside the hole; "aim the gun when he is up, not already peeking
// ... when going down ... aim down so the gun smoothly enters the hole"): held close under his chin with its muzzle down while he rises
// and sinks (all of it inside the hole's width); out over the rim only once he's up (from out: the hand up first, then the muzzle level);
// back in before he goes down (from back: the hand in, then the muzzle turned down). h the near hand (body units), a the aim (down +).
// /rate (mine): it came up muzzle up first and stuck out over his beanie mid-swing; now the same hold both ways.
const GUN_AIM = { h: [10, -41], a: 0.06 };
const GUN_DOWN = { h: [8, -31], a: 1.45 };
function peekGun(e, out, back) {
  const go = e < back;
  const t0 = go ? out : back;
  const hu = ease(span(e, t0, t0 + 150));
  const au = ease(span(e, t0 + 70, t0 + 260));
  const [A, B] = go ? [GUN_DOWN, GUN_AIM] : [GUN_AIM, GUN_DOWN];
  return { h: lerpPt(A.h, B.h, hu), a: mix(A.a, B.a, au) };
}
export function createManhole(you, done, at = 0, hold = false) {
  let start = null;
  let skipAt = null;
  let from = null;
  let ended = false;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (skipAt === null) fn();
    }
  };
  // The cover at t: x, y (its middle), up (0 flat, 1 on its edge), spin, tilt.
  function coverAt(t) {
    if (t < T.LIFT[0]) {
      const k1 = t > T.KNOCK ? Math.abs(Math.sin((t - T.KNOCK) / 40)) * 1.2 * (1 - span(t, T.KNOCK, T.KNOCK + 300)) : 0;
      const k2 = t > T.KNOCK2 ? Math.abs(Math.sin((t - T.KNOCK2) / 35)) * 2.6 * (1 - span(t, T.KNOCK2, T.KNOCK2 + 380)) : 0;
      return { x: MX, y: G - k1 - k2, up: 0, spin: 0, tilt: 0 };
    }
    if (t < T.HEAVE[0]) {
      // Pressed up out of its seat on both his hands: heavy, a shudder as it comes clear, a little lean to its left.
      const u = ease(span(t, ...T.LIFT));
      return { x: MX, y: G - u * 9 + Math.sin(t / 26) * 0.5 * (1 - u), up: 0, spin: 0, tilt: -0.25 * u };
    }
    if (t < T.HEAVE[1]) {
      // The heave (Dec 5, latest: his arms can't reach over his head, so a shove): driven off to the left at his chest, turning over in
      // the air off his hands (edge on at its top), down on its back.
      const f = span(t, ...T.HEAVE);
      const x = mix(MX, MX + OFF, 1 - (1 - f) ** 2.2);
      const y = mix(G - 9, G + 0.5, f) - 16 * Math.sin(Math.PI * Math.min(1, f * 1.1));
      return { x, y, up: Math.sin(Math.PI * f), spin: f * 1.2, tilt: 0, back: f > 0.5 };
    }
    if (t < T.FLICK[0] + 120) {
      // On its back on the snow, wobbling down like a dropped coin: smaller and quicker till it lies still.
      const s2 = (t - T.HEAVE[1]) / 1000;
      const amp = Math.max(0, 1 - s2 / 1.05) ** 1.6;
      const w = Math.sin(TAU * (2.4 * s2 + 5 * s2 * s2));
      return { x: MX + OFF, y: G + 0.5 - Math.abs(w) * 1.6 * amp, up: Math.abs(w) * 0.12 * amp, spin: 1.2, tilt: w * 0.35 * amp, back: true };
    }
    if (t < T.STRIKE) {
      // Flicked up onto its rim by his toe, a little hop, wobbling as it waits for the kick.
      const u = ease(span(t, T.FLICK[0] + 120, T.FLICK[1]));
      const hop = Math.sin(Math.PI * u) * 7;
      const wob = u >= 1 ? Math.sin((t - T.FLICK[1]) / 30) * 0.6 : 0;
      return { x: MX + OFF + wob, y: mix(G + 0.5, G - RX, u) - hop, up: u, spin: -0.4 - u * 1.2, tilt: 0 };
    }
    if (t < T.TIP[0]) {
      // Kicked: rolling on its edge back to the hole, fast off the boot and easing, a hop where it leaves the snow.
      const u = span(t, T.STRIKE, T.TIP[0]);
      const k = 1 - (1 - u) * (1 - u) * 0.85 - u * 0.15;
      const x = mix(MX + OFF, SET_X, k);
      const hop = Math.abs(Math.sin(u * Math.PI * 2)) * 4 * (1 - u);
      return { x, y: G - RX - hop, up: 1, spin: -1.6 + (x - MX - OFF) / RX, tilt: 0 };
    }
    // It drops into its seat.
    const u = span(t, ...T.TIP);
    const f = u * u;
    return { x: SET_X, y: mix(G - RX, G, f), up: 1 - f, spin: -1.6 + (SET_X - MX - OFF) / RX, tilt: 0 };
  }
  // Him: feet depth under G while he's in the hole, x, which way he faces, the pose, the hands.
  function youAt(t, now) {
    const br = Math.sin(now / 800) * 0.5;
    if (t < T.LIFT[0]) return null;
    // A world point in his body's units (he faces f, his feet at x, G + d).
    const body = (me, wx, wy) => [(wx - me.x) * me.f, wy - (G + me.d)];
    if (t < T.DOWN[1]) {
      // Under the cover, both hands on its rim, pressing it up; the heave, up through his legs, arms driving it over; then down away.
      const h = span(t, ...T.HEAVE);
      const d = t < T.HEAVE[0] ? mix(42, 32, ease(span(t, ...T.LIFT))) : t < T.DOWN[0] ? 32 - 16 * Math.sin(Math.PI * Math.min(1, h * 1.3)) : mix(26, 70, ease(span(t, ...T.DOWN)));
      const me = { x: MX + 2, d, f: -1 };
      // Hands on the rim till it leaves them (a third of the way into the heave), then on up where they let go, then down.
      const c = coverAt(Math.min(t, T.HEAVE[0] + (T.HEAVE[1] - T.HEAVE[0]) * 0.3));
      const near = body(me, c.x - RX + 3, c.y + 1.5);
      const far = body(me, c.x + RX - 3, c.y + 1.5);
      // Lifting: both hands on its rim. The shove: both arms driven straight out after it at his chest, leaning in, held a beat, down.
      const push = ease(span(t, T.HEAVE[0], T.HEAVE[0] + 180));
      const drop = ease(span(t, T.HEAVE[0] + 420, T.DOWN[0] + 260));
      const shove = [lerpPt([16, -29], [6, -18], drop), lerpPt([15, -31], [6, -18], drop)];
      const P = { ...stand(br), face: 'cold', lean: 0.16 * push * (1 - drop) };
      return { ...me, P, reach: [reachable(lerpPt(far, shove[1], push)), reachable(lerpPt(near, shove[0], push))], noGun: true };
    }
    if (t < T.P1[0]) return null;
    if (t < T.P1[1]) {
      // The first peek, the hole's right side: up slow, the pistol close with its muzzle up (inside the hole); once his eyes clear the
      // rim, out over it; a check right (the head snaps, the eyes hold); the pistol pulled in, muzzle down, and down fast with it.
      const e = t - T.P1[0];
      const d = e < 900 ? mix(72, 28, soft(e / 900)) : e < 2000 ? 28 : mix(28, 72, ease((e - 2000) / 300));
      const chk = e > 1350 && e < 1650;
      const me = { x: MX + 6, d, f: 1 };
      const g = peekGun(e, 900, 1700);
      return { ...me, P: { ...stand(br), face: 'cold', tilt: chk ? 0.06 : 0, lean: 0.04 }, reach: [reachable(body(me, MX + 2, G + 1.5)), g.h], aim: g.a, look: chk ? 0.5 : 0 };
    }
    if (t < T.P2[0]) return null;
    if (t < T.P2[1]) {
      // The second, from the left side: up quick, muzzle up; out over the rim, a check left, a glance back over his shoulder; in, down.
      const e = t - T.P2[0];
      const d = e < 260 ? mix(72, 28, ease(e / 260)) : e < 1430 ? 28 : mix(28, 72, ease((e - 1430) / 250));
      // The glance back is his head over his shoulder (it was the whole body mirrored for 200 ms).
      const me = { x: MX - 6, d, f: -1 };
      const look = e > 520 && e < 920 ? 0.5 : e > 980 && e < 1200 ? -1 : 0;
      const g = peekGun(e, 260, 1170);
      return { ...me, P: { ...stand(br), face: 'cold', tilt: e > 520 && e < 920 ? 0.05 : 0, lean: 0.04 }, reach: [reachable(body(me, MX - 2, G + 1.5)), g.h], aim: g.a, look };
    }
    if (t < T.LAUNCH[0]) return null;
    if (t < T.FLIP[0]) {
      // Out of the hole: driven up off both hands on the rim, legs gathering under him.
      const u = span(t, ...T.LAUNCH);
      const d = mix(48, -16, u ** 0.75);
      const me = { x: MX, d, f: -1 };
      const P = mixPose(ST('crouch', 6), ST('tuck', 1), ease(u));
      const reach = u < 0.6 ? [body(me, MX + RX - 3, G), body(me, MX - RX + 3, G)] : null;
      return { ...me, P: { ...P, face: 'cold' }, reach, noGun: true, air: true };
    }
    if (t < T.LAND[0]) {
      // The flip: one full turn forward over the cover, tucked tight, slowing at its top, opening for the ground; the pistol comes out.
      const p = flipU(span(t, ...T.FLIP));
      const x = mix(MX, LAND_X, p);
      const d = mix(-16, 0, p) - FLIP_H * 4 * p * (1 - p);
      const rot = TAU * soft(span(p, 0.06, 0.8));
      let P = mixPose(airPose(0.2, 0.3), ST('tuck', 2), ease(span(p, 0, 0.16)));
      P = mixPose(P, airPose(0.95, 0), ease(span(p, 0.74, 0.96)));
      return { x, d, f: -1, P: { ...P, face: 'cold' }, rot, pivot: -22, air: true, noGun: p < 0.45 };
    }
    if (t < T.SCAN[0]) {
      // Down in three points: deep knees, the free hand on the snow, the pistol back at his side; held low, then up.
      const u = span(t, ...T.LAND);
      const up = ease(span(t, T.HOLD[0] + 100, T.SCAN[0]));
      // The hit (a frame of the heavy landing), then down on one knee, the back hand flat on the snow ahead, the pistol up and out.
      const P = u < 0.25 ? ST('land', 8 + Math.floor(u * 12)) : up <= 0 ? ST('kneel', 5) : mixPose(ST('kneel', 5), stand(br), up);
      const me = { x: LAND_X, d: 0, f: -1 };
      return { ...me, P: { ...P, face: 'cold' }, reach: up < 0.35 && u >= 0.25 ? [[13, -1], [12, -22]] : null };
    }
    if (t < T.OVER[0]) {
      // The pistol up, a look left then right round the yard; then away.
      const s = span(t, ...T.SCAN);
      const f = s < 0.5 ? -1 : 1;
      const P = t < T.SCAN[1] ? { ...stand(br), face: 'cold', pist: [1.45, 0.84, 0.15], arms: [[1.4, 0.84], [1.2, 0.84]] } : { ...stand(br), face: 'cold' };
      return { x: LAND_X, d: 0, f, P };
    }
    if (t < T.FLICK[0]) {
      // A step to the cover lying on the snow.
      const d = Math.min(KICK_X - LAND_X, (WALK_V * (t - T.OVER[0])) / 1000 * 2);
      const P = d < KICK_X - LAND_X ? walkPose(d) : stand(br);
      return { x: LAND_X + d, d: 0, f: 1, P: { ...P, face: 'cold' } };
    }
    if (t < T.CHAMBER[0]) return { x: KICK_X, d: 0, f: 1, P: { ...flickPose(span(t, ...T.FLICK)), face: 'cold' } };
    if (t < T.WALK) {
      // The kick: the knee up, driven out through the heel into it at STRIKE, held a beat, then down.
      const c = ease(span(t, ...T.CHAMBER));
      const e = t < T.STRIKE ? 0 : t < T.RECOVER[0] ? 1 : 1 - ease(span(t, ...T.RECOVER));
      const out = t >= T.STRIKE - 50 ? ease(span(t, T.STRIKE - 50, T.STRIKE)) : 0;
      const P = t < T.RECOVER[0] ? kickPose(c * (1 - out * 0.6), out) : kickPose(c * (1 - ease(span(t, ...T.RECOVER))) * 0.4, e);
      // He drives in behind the kick, a hop on the standing foot, and settles back.
      const lunge = 5 * out * (1 - ease(span(t, ...T.RECOVER)));
      return { x: KICK_X + lunge, d: 0, f: 1, P: { ...P, face: 'cold' } };
    }
    // He walks over it to where the road starts him.
    const d = Math.min(STAND_X - KICK_X, (WALK_V * (t - T.WALK)) / 1000);
    const P = d < STAND_X - KICK_X ? walkPose(d) : stand(br);
    return { x: KICK_X + d, d: 0, f: 1, P: { ...P, face: 'cold' } };
  }
  // Steam: thin threads off the cover's holes while it's on, a billow when it lifts, out of the open hole while he's in it.
  function steam(g, t, now, c) {
    const open = t >= T.LIFT[0] && t < T.SET;
    const n = open ? 9 : 4;
    const fade = t < T.SET ? 1 : 1 - span(t, T.SET, T.SET + 1600);
    if (fade <= 0) return;
    const r = seeded(77);
    for (let k = 0; k < n; k++) {
      const per = 2600 + r() * 1400;
      const u = ((now + r() * per) % per) / per;
      const x = (open ? MX : c.x) + (r() - 0.5) * (open ? 16 : 10) + u * 22 + Math.sin(now / 700 + k) * 3;
      const y = G - 2 - u * (open ? 70 : 40);
      const big = open ? 8 + u * 22 : 3 + u * 10;
      glow(g, '196,206,224', x, y, big, (open ? 0.2 : 0.12) * Math.sin(u * Math.PI) * fade, big * 0.8);
    }
    // The billow as it comes off its seat.
    const b = span(t, T.LIFT[0], T.LIFT[0] + 1600);
    if (b > 0 && b < 1) glow(g, '206,214,230', MX + 4 + b * 14, G - 8 - b * 40, 18 + b * 40, 0.3 * (1 - b), 14 + b * 24);
  }
  // Snow kicked up where something heavy lands: at (x, from) ms.
  function puff(g, t, x, at, k = 1) {
    const e = (t - at) / 1000;
    const life = 0.7 * Math.sqrt(k);
    if (e < 0 || e > life) return;
    const r = seeded(Math.round(x) + 9);
    g.fillStyle = `rgba(220,228,242,${(0.8 * (1 - e / life)).toFixed(3)})`;
    for (let j = 0; j < 14 * k; j++) {
      const vx = (r() - 0.5) * 70 * k;
      const vy = (20 + r() * 40) * Math.sqrt(k);
      g.fillRect(x + vx * e, G - vy * e + 90 * e * e, 1.1 + r(), 1.1 + r());
    }
    glow(g, '214,222,238', x, G - 2 - e * 8, (16 + e * 20) * k, 0.22 * (1 - e / life), (6 + e * 6) * Math.sqrt(k));
  }

  return {
    escape: true,
    lift: true,
    // Hands the road back with the film look off (client.js).
    clears: true,
    tick(now) {
      if (start === null || hold) start = now - at;
      const t = now - start;
      once('knock', T.KNOCK, t, () => play('clank'));
      once('knock2', T.KNOCK2, t, () => (play('clank'), play('heavyland')));
      once('lift', T.LIFT[0], t, () => play('scrape'));
      once('heave', T.HEAVE[0], t, () => (play('cloth'), play('whoosh')));
      once('drop', T.HEAVE[1], t, () => (play('heavyland'), play('clank')));
      // The wobble ringing down, each knock quicker than the last.
      for (const [k, at] of [[1, 280], [2, 500], [3, 660], [4, 770], [5, 850]]) once('ring' + k, T.HEAVE[1] + at, t, () => play('clank'));
      once('p1', T.P1[0], t, () => play('cloth'));
      once('p2', T.P2[0], t, () => play('cloth'));
      once('hands', T.HANDS[0], t, () => (play('snowstep'), play('cloth')));
      once('spring', T.LAUNCH[0], t, () => play('whoosh'));
      once('draw', T.FLIP[0] + 420, t, () => play('holster'));
      once('flip', T.FLIP[0] + 300, t, () => play('whoosh'));
      once('land', T.LAND[0], t, () => (play('heavyland'), play('snowland')));
      once('holster', T.SCAN[1], t, () => play('holster'));
      once('flick', T.FLICK[0] + 120, t, () => play('clank'));
      once('kick', T.STRIKE, t, () => (play('hitbig'), play('clank')));
      once('roll', T.STRIKE + 80, t, () => play('scrape'));
      once('set', T.SET, t, () => (play('clank'), play('heavyland')));
      if (!ended && (t >= T.DONE || (skipAt !== null && now - skipAt >= SKIP_MS))) {
        ended = true;
        done();
      }
    },
    done: (now) => ended,
    skip(now) {
      if (skipAt !== null || start === null) return;
      skipAt = now;
    },
    back() {},
    leave() {},
    // The hole and the cover over the yard's baked one, him (clipped at the rim while he's in it), the steam, snow kicked up.
    hero(g, o, id, now) {
      if (id !== you) return false;
      if (start === null || skipAt !== null) return start === null;
      const t = now - start;
      if (t >= T.DONE - 100) return false;
      const c = coverAt(t);
      const open = t >= T.LIFT[0] && t < T.SET;
      // The yard's baked cover till the first knock; from then the film's own stands in for it (and hands back to it at the end).
      if (t < T.KNOCK) {
        steam(g, t, now, c);
        return true;
      }
      g.fillStyle = '#2a303d';
      g.beginPath();
      g.ellipse(MX, G, RX + 1, RY + 1, 0, 0, TAU);
      g.fill();
      if (open) {
        g.fillStyle = '#050608';
        g.beginPath();
        g.ellipse(MX, G + 0.5, RX - 1, RY - 0.8, 0, 0, TAU);
        g.fill();
      }
      // Once it's off and down, it's drawn under him (he walks over it, he's behind it rolling it); till then over him.
      // Behind him from the heave on (so his arms driving it up show), and he walks over it after.
      const under = t >= T.HEAVE[0] + 60;
      if (under) cover(g, c.x, c.y, c.up, c.spin, c.tilt, c.back);
      const me = youAt(t, now);
      if (me) {
        g.save();
        if (me.d > 0) {
          // Only what's over the rim shows: above the hole's near edge, and inside its width.
          g.beginPath();
          g.rect(MX - 60, G - 200, 120, 200);
          g.ellipse(MX, G, RX - 1, RY - 0.8, 0, 0, Math.PI);
          g.clip();
        } else {
          g.fillStyle = 'rgba(0,0,0,.3)';
          g.beginPath();
          g.ellipse(me.x, G + 1, 15, 3, 0, 0, TAU);
          g.fill();
        }
        // The pistol goes back in its holster after the look round the yard (the holster sound), so his hands are free for the kick.
        const st = t >= T.SCAN[1] || me.noGun ? { ...KIT, pistol: false } : KIT;
        hero(g, me.x, G + me.d, { f: me.f, P: me.P, reach: me.reach ?? null, aim: me.aim, st, face: 'cold', tilt: me.P.tilt ?? 0, look: me.look ?? 0, rot: me.rot, pivot: me.pivot }, now);
        g.restore();
      }
      if (!under) {
        cover(g, c.x, c.y, c.up, c.spin, c.tilt, c.back);
        // His gloves round its rim while it's on them: fingers over the edge each side, the moon on the knuckles.
        if (t >= T.LIFT[0] + 120 && t < T.HEAVE[0] + 160) {
          for (const sd of [-1, 1]) {
            const hx = c.x + sd * (RX - 1.5);
            const hy = c.y + 0.5 + sd * c.tilt * 2;
            g.fillStyle = '#1b1d22';
            g.beginPath();
            g.ellipse(hx, hy, 3.6, 2.8, sd * 0.4, 0, TAU);
            g.fill();
            g.strokeStyle = 'rgba(0,0,0,.8)';
            g.lineWidth = 0.6;
            g.stroke();
            g.fillStyle = 'rgba(150,160,184,.45)';
            g.fillRect(hx - 2, hy - 2.4, 3, 0.8);
          }
        }
      }
      // His gloves slapped onto the rim before he comes out: either side, gripping, the snow knocked off it.
      if (t >= T.HANDS[0] && t < T.LAUNCH[0] + 60) {
        for (const sd of [-1, 1]) {
          const hx = MX + sd * (RX - 2);
          g.fillStyle = '#1b1d22';
          g.beginPath();
          g.ellipse(hx, G - 1.4, 3.8, 2.6, sd * 0.3, 0, TAU);
          g.fill();
          g.fillStyle = 'rgba(150,160,184,.45)';
          g.fillRect(hx - 2, G - 3.4, 3.2, 0.8);
        }
      }
      steam(g, t, now, c);
      puff(g, t, MX + OFF, T.HEAVE[1]);
      puff(g, t, MX, T.HANDS[0], 0.5);
      puff(g, t, MX, T.LAUNCH[0] + 120, 0.8);
      puff(g, t, LAND_X, T.LAND[0], 2.6);
      // The landing's ring of snow thrown out low along the ground.
      const le = (t - T.LAND[0]) / 1000;
      if (le >= 0 && le < 0.6) glow(g, '220,228,242', LAND_X, G - 1, 20 + le * 120, 0.35 * (1 - le / 0.6), 4 + le * 10);
      puff(g, t, MX + OFF, T.STRIKE);
      puff(g, t, SET_X, T.SET);
      // The kick's ring off the iron: a hard white flash at the boot.
      const e = t - T.STRIKE;
      if (e >= 0 && e < 160) {
        glow(g, '240,244,255', MX + OFF - RX + 3, G - RX, 14 * (1 + e / 160), 0.7 * (1 - e / 160));
        g.strokeStyle = `rgba(255,250,236,${(0.7 * (1 - e / 160)).toFixed(2)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.arc(MX + OFF - RX + 3, G - RX, 6 + e / 10, 0, TAU);
        g.stroke();
      }
      return true;
    },
    camera(now, view, lens) {
      // The first frame is the road's own camera (black under the fade): where the film hands back to.
      if (start === null) return null;
      from ??= lens ? [lens.l + view.w / lens.z / 2, lens.t + view.h / lens.z / 2, lens.z] : [view.l + view.w / 2, view.t + view.h / 2, 1];
      const t = now - start;
      const zk = PHONE ? 1.08 : 1;
      // Low on the cover, pushing in; on him in the hole; craned up and out as he climbs; with him at the cover; back to the road's.
      const low = [MX + 2, G - 16, 3.5 * zk];
      const close = [MX + 3, G - 22, 3.9 * zk];
      // Back a step for the heave and the cover coming down; low and tight on the rim for the peeks (the rim across the frame's middle);
      // wide and low for the flip, its top in frame; down with him into the landing; out; with him at the cover; back to the road's.
      const heave = [MX - 24, G - 26, 2.8 * zk];
      const peekR = [MX + 6, G - 10, 4.1 * zk];
      const peekL = [MX - 6, G - 10, 4.1 * zk];
      const land = [LAND_X + 14, G - 30, 2.35 * zk];
      // Dec 6 (Adrian: once out, it "points to another direction, zooms out, point to another then zooms out"; it went land, out wide,
      // back in for the roll, out to the road's): one pull back off the landing to a frame that holds the yard round him, the cover and
      // the hole, still through the look round, the kick and the roll; then out to the road's.
      const yard = [MX - 40, G - 40, 2.1 * zk];
      const mv = (a, b, u) => {
        const s = soft(u);
        return [mix(a[0], b[0], s), mix(a[1], b[1], s), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), s))];
      };
      let c;
      if (t < T.LIFT[1]) c = mv(low, close, span(t, 0, T.LIFT[1]));
      else if (t < T.DOWN[1]) c = mv(close, heave, span(t, T.HEAVE[0] - 200, T.HEAVE[1] + 100));
      else if (t < T.P2[0]) c = mv(heave, peekR, span(t, T.DOWN[0], T.P1[0] + 300));
      else if (t < T.HANDS[1]) c = mv(peekR, peekL, span(t, T.P2[0] - 200, T.P2[0] + 400));
      else if (t < T.LAND[0] + 400) {
        // With him: off the rim, up through the flip's top, down into the landing, close enough that it fills the frame.
        const me = youAt(t, now);
        const fol = [me.x - 6, G + me.d - 34, 2.35 * zk];
        c = mv(peekL, fol, span(t, T.HANDS[1], T.FLIP[0] + 250));
        if (t > T.FLIP[1] - 300) c = mv(fol, land, span(t, T.FLIP[1] - 300, T.LAND[0] + 400));
      } else if (t < T.HOLD[0]) c = mv(land, land, 1);
      else if (t < T.BACK[0]) c = mv(land, yard, span(t, T.HOLD[0], T.SCAN[0] + 1400));
      else c = mv(yard, from, span(t, ...T.BACK));
      // The knocks jolt the frame a little.
      const j = Math.max(1 - span(t, T.KNOCK, T.KNOCK + 250), 0) * (t > T.KNOCK ? 0.6 : 0) + Math.max(1 - span(t, T.KNOCK2, T.KNOCK2 + 350), 0) * (t > T.KNOCK2 ? 1.2 : 0) + Math.max(1 - span(t, T.SET, T.SET + 300), 0) * (t > T.SET ? 0.8 : 0) + Math.max(1 - span(t, T.STRIKE, T.STRIKE + 220), 0) * (t > T.STRIKE ? 1.4 : 0) + Math.max(1 - span(t, T.LAND[0], T.LAND[0] + 380), 0) * (t > T.LAND[0] ? 2.2 : 0) + Math.max(1 - span(t, T.HEAVE[1], T.HEAVE[1] + 260), 0) * (t > T.HEAVE[1] ? 0.9 : 0);
      return { x: c[0] + Math.sin(t / 23) * j, y: c[1] + Math.cos(t / 19) * j, z: c[2] };
    },
    bars(now) {
      if (start === null) return 1;
      const t = now - start;
      return 1 - soft(span(t, T.BACK[0], T.BACK[1]));
    },
    over(g, now, v) {
      if (start === null) {
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        return;
      }
      const t = now - start;
      g.globalAlpha = 1 - soft(span(t, T.BACK[0], T.BACK[1]));
      g.save();
      g.translate(v.l, v.t);
      g.scale(v.w / 256, v.h / 144);
      stamp(g, vignette());
      g.restore();
      const a = Math.max(1 - soft(span(t, ...T.OPEN)), skipAt === null ? 0 : span(now - skipAt, 0, SKIP_MS - 50));
      g.globalAlpha = a;
      g.fillStyle = '#000';
      if (a > 0) g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: (now) => ended,
  };
}
