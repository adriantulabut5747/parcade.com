// Rods the Angler, reworked (Adrian, Nov 15: keep his look, put him on the new body, buff him; no sheet, built straight into the game): the Sniper's
// body (sniper.js) as the old cave fisherman, burlier. A weathered face with ink eyes under his sou'wester, long at the back, a brass lamp strapped
// to its front, long grey hair out from under it; the old yellow oilskin, stained at the hem, patched, toggled, a rope coil across the chest, the
// belt in team colour with a brass buckle, a net bag at the hip with a pale cave fish; dark rubber waders with weed caught on the tops; the long rod
// over his back with the lantern hanging off it where a fish would be (in his hand while his hook is out). Buffed: thicker limbs, bigger fists, a
// barrel chest, drawn BUFF times the Sniper's size (the room's body box is unchanged). His own poses: Reel In cast overhead with the rod in his free
// hand (held out while the hook is out, `o.reeling`; the line leaves its tip, `rodTip`), and his boss kit's: the stamp that kicks the plug out and the arms raised
// to the tide (Flood Tide), the line whipped up and hanging off it one-handed (The Swing, the near fist over his head, `swingGrip`), the net thrown overhand (Gill Net). Every pose, colour,
// size and timing here is mine, unconfirmed.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, PI, INK, clamp, lerp, smooth, win, add, rot, stand, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { ANGLER } from './sim.js';
import { brimShade } from './wardrobe.js';

export const BUFF = 1.1;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const line = (g, c, w, x0, y0, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
};
// Set in addRodsStates: O isn't there yet when this file loads (the import cycle).
let LEG, ARM_W, LEG_W, FIST;
const OIL = { lit: '#f0c860', mid: '#e0b44a', dark: '#8e6a1e', far: '#b8902e', patch: '#6f5a3a' };
const WADER = { near: '#34463d', far: '#1e2a24', top: '#4f6357', weed: '#6f9a62' };
const ROD = '#8a6a3c';
const ROD_LEN = 34;

// ---------- His poses ----------
// Reel In (K): the rod swung up back over his shoulder in the free hand and whipped forward. k 0-1 over the 0.26 s cast; held at 1 while the hook is out.
function castPose(k) {
  const P = stand();
  const back = win(k, 0, 0.35, 0.15);
  const fw = smooth(clamp((k - 0.3) / 0.45, 0, 1));
  P.arms[1] = [lerp(lerp(0.3, 3.1, back), 1.9, fw), 0.95];
  P.rod = lerp(lerp(-1.2, -2.3, back), -0.6, fw);
  P.lean = 0.02 - 0.1 * back + 0.14 * fw;
  P.feet[0] = { x: 4 + 5 * fw, y: 0, ang: 0, st: fw < 0.05 || fw > 0.95 };
  P.hands = ['fist', 'fist'];
  P.face = fw > 0.3 ? 'focus' : 'effort';
  P.over = back > 0.4 && fw < 0.5;
  return P;
}
// Flood Tide, through FLOOD_WARN (u 0-1): the stamp that kicks the plug loose (the knee coming down at once), then both arms raised to the water.
function floodPose(u) {
  const P = stand();
  const st = 1 - smooth(clamp(u / 0.12, 0, 1));
  const up = smooth(clamp((u - 0.15) / 0.3, 0, 1));
  const sway = 0.05 * Math.sin(u * TAU * 3) * up;
  P.feet[0] = { x: 7, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -6, y: 0, ang: 0, st: true };
  P.hy += 3 * st + 1;
  P.pist = [lerp(0.6, 2.2, up) + sway, 0.9, lerp(0.8, -0.4, up)];
  P.arms[1] = [lerp(-0.6, 2.4, up) - sway, 0.92];
  P.lean = lerp(0.3, -0.18, up);
  P.tilt = -0.08 * up;
  P.hands = ['fist', up > 0.5 ? 'open' : 'fist'];
  P.face = up > 0.4 ? 'angry' : 'grit';
  P.free = true;
  P.over = up > 0.6;
  return P;
}
// The Swing, the cast (SWING_CAST): the line whipped straight up out of the free hand. k 0-1.
function whipPose(k) {
  const P = stand();
  const a = lerp(0.3, 3.0, smooth(k));
  P.pist = [a, 0.98, 0];
  P.arms[1] = [-0.5, 0.85];
  P.lean = -0.08 * k;
  P.hy -= 1.5 * k;
  P.hands = ['fist', 'fist'];
  P.face = 'focus';
  P.free = true;
  P.over = a > 1.8;
  return P;
}
// Hauled up and hanging off the line in his near fist (over his head, where the head can't hide it), the other arm out; boots first when he swings
// (m 0 hanging, 1 swinging). His kit hides the pistol (client.js noGun).
function hangPose(m) {
  const hy = -O.hipH;
  const rel = [[LEG * lerp(0.15, 0.55, m), LEG * lerp(0.95, 0.75, m)], [-LEG * lerp(0.15, -0.3, m), LEG * lerp(0.9, 0.85, m)]];
  return {
    hx: 0, hy, feet: rel.map((q, i) => ({ x: q[0], y: hy + q[1] + O.ankleH, ang: [0.25, 0.4][i] + 0.4 * m, st: false })),
    arms: [[3.0, 0.98], [lerp(1.0, 0.6, m), 0.85]], pist: [3.0, 0.98, 0], lean: -0.05, vx: 0, air: true,
    face: m > 0.5 ? 'angry' : 'grit', hands: ['fist', 'open'], free: true, over: true, tilt: 0,
  };
}
// Gill Net, the throw at the start of GILL_WARN: the bundle swung back over his head and thrown overhand. k 0-1.
function gillPose(k) {
  const P = stand();
  const back = win(k, 0, 0.3, 0.12);
  const thr = smooth(clamp((k - 0.25) / 0.4, 0, 1));
  P.arms[1] = [lerp(lerp(0.2, 3.3, back), 1.6, thr), 0.95];
  P.lean = -0.12 * back + 0.25 * thr;
  P.hy += 2 * thr;
  P.feet[0] = { x: 4 + 6 * thr, y: 0, ang: 0, st: thr < 0.05 || thr > 0.95 };
  P.hands = ['fist', thr > 0.3 ? 'open' : 'fist'];
  P.face = thr > 0.3 ? 'grit' : 'effort';
  P.over = back > 0.4 && thr < 0.4;
  return P;
}
// Area 1's side by side (Nov 28, later, Adrian: the hook "looks so bad ... unrealistic, give me cooler one, cool poses, animations"). Mine.
// The heave: feet set wide, sat back, both fists on the rod hauling it up and back over the shoulder. k 0-1.
function haulPose(k) {
  const P = stand();
  const e = smooth(k);
  P.feet[0] = { x: 12, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -9, y: 0, ang: 0, st: true };
  P.hy += 1 + 4 * e;
  P.lean = lerp(0.1, -0.32, e);
  P.arms[1] = [lerp(1.7, 2.7, e), lerp(0.95, 0.7, e)];
  P.pist = [lerp(1.5, 2.5, e), lerp(0.9, 0.62, e), 0];
  P.rod = lerp(-0.7, -1.95, e);
  P.hands = ['fist', 'fist'];
  P.face = 'effort';
  P.free = true;
  P.over = e > 0.5;
  return P;
}
// The boot: the front knee chambered, the leg driven out flat at chest height, sat back on the other, the rod held high out of the way. k 0
// chambered, 0.5 out, 1 coming back.
function bootPose(k) {
  const P = stand();
  const out = win(k, 0.1, 0.75, 0.3);
  P.feet[0] = { x: lerp(8, 17, out), y: lerp(-9, -11, out), ang: lerp(-0.4, -1.1, out), st: false };
  P.feet[1] = { x: -6, y: 0, ang: 0, st: true };
  P.hy += 1.5;
  P.lean = -0.12 - 0.2 * out;
  P.arms[1] = [2.6, 0.9];
  P.rod = -1.35;
  P.pist = [-0.9, 0.85, 0];
  P.hands = ['fist', 'open'];
  P.face = 'grit';
  P.free = true;
  P.over = true;
  return P;
}
// The hammer spin: the line run out level from both fists, sat back against its pull, knees bent, feet wide. k 0-1, the lean deepening.
function spinPose(k) {
  const P = stand();
  P.feet[0] = { x: 9, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -8, y: 0, ang: 0, st: true };
  P.hy += 3;
  P.lean = -0.2 - 0.08 * k;
  P.arms[1] = [1.75, 0.98];
  P.pist = [1.6, 0.96, 0];
  P.rod = -0.25 - 0.1 * k;
  P.hands = ['fist', 'fist'];
  P.face = 'grit';
  P.free = true;
  P.over = true;
  return P;
}
// Dec 4, the anchor (Adrian: it "doesnt feel like it has weight"): sat right back on his heels, both fists high, the rod bent toward the water
// under the load (`rodBend`). k 0-1, the load coming on.
function heavePose(k) {
  const P = haulPose(1);
  const e = smooth(k);
  P.feet[0] = { x: 13, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -11, y: 0, ang: 0, st: true };
  P.hy += 1.5 * e;
  P.lean = lerp(-0.32, -0.46, e);
  P.rod = lerp(-1.95, -1.25, e);
  P.rodBend = lerp(0.15, 0.62, e);
  P.face = 'grit';
  return P;
}
// After: the rod laid back over his shoulder, the other fist on his hip, weight on the back foot.
function restPose() {
  const P = stand();
  P.feet[0] = { x: 6, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -5, y: 0, ang: 0, st: true };
  P.lean = -0.05;
  P.arms[1] = [2.9, 0.42];
  P.rod = -2.55;
  P.pist = [-0.3, 0.62, 0];
  P.hands = ['fist', 'fist'];
  P.face = 'calm';
  P.free = true;
  P.over = true;
  return P;
}
// Dec 5 (Adrian: "rods kinda rowing from left going to right"): stood in his boat working one long oar, both fists on it, the rod on his
// back. k 0-1 one stroke: hands in at his chest, pushed out low and forward, back. The film draws the oar (`rodsHand`). Mine.
function rowPose(k) {
  const P = stand();
  const s = 0.5 - 0.5 * Math.cos(k * TAU);
  P.feet[0] = { x: 9, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -8, y: 0, ang: 0, st: true };
  P.hy += 1.5 + 1.5 * s;
  P.lean = lerp(-0.04, 0.2, s);
  P.arms[1] = [lerp(0.95, 1.4, s), lerp(0.6, 0.95, s)];
  P.pist = [lerp(0.85, 1.3, s), lerp(0.58, 0.92, s), 0.3];
  P.hands = ['fist', 'fist'];
  P.face = 'calm';
  P.free = true;
  return P;
}
// Added to the shared body's states on first use: rods.js, sniper.js and heroes.js import each other, so not at load.
let added = false;
export function addRodsStates() {
  if (added) return;
  added = true;
  LEG = O.thigh + O.shin;
  ARM_W = O.limbW + 1.6;
  LEG_W = O.limbW + 1.8;
  FIST = O.handR * 1.22;
  Object.assign(STATES, {
    rocast: [6, (i) => castPose(i / 5)],
    roflood: [10, (i) => floodPose(i / 9)],
    rowhip: [4, (i) => whipPose(i / 3)],
    rohang: [3, (i) => hangPose(i / 2)],
    rogill: [6, (i) => gillPose(i / 5)],
    rohaul: [3, (i) => haulPose(i / 2)],
    roboot: [3, (i) => bootPose(i / 2)],
    rospin: [2, (i) => spinPose(i)],
    rorest: [1, restPose],
    roheave: [3, (i) => heavePose(i / 2)],
    rorow: [6, (i) => rowPose(i / 6)],
  });
}
// Which of his own poses now: his kit's casts first (o.kit from the room: { k, u }), then his own cast (o.throwing, then held while the hook is out).
function rodsState(o) {
  const kit = o.kit;
  if (kit) {
    if (kit.k === 'flood') return ['roflood', Math.min(9, Math.floor(kit.u * 10))];
    if (kit.k === 'whip') return ['rowhip', Math.min(3, Math.floor(kit.u * 4))];
    if (kit.k === 'hang') return ['rohang', 0];
    if (kit.k === 'swing') return ['rohang', 2];
    if (kit.k === 'gill') return ['rogill', Math.min(5, Math.floor(kit.u * 6))];
  }
  // His own rod's whip for his Reel In (the shared casts.js move is for anyone else's hand).
  if (o.cast?.g === ANGLER && o.cast.u < 0.6) return ['rocast', Math.min(5, Math.floor((o.cast.u / 0.6) * 6))];
  if (o.throwing > 0) return ['rocast', Math.min(5, Math.floor((1 - o.throwing) * 6))];
  if (o.reeling && !o.dash) return ['rocast', 5];
  return null;
}
// Where the rod's tip is while the hook is out (the last cast frame), from his feet, facing right: fx.js starts the line there.
// rodTipOf: the same for any of his states that hold the rod (sidetrain.js runs its line from it).
const tips = new Map();
export function rodTipOf(state, i) {
  const key = state + i;
  if (tips.has(key)) return tips.get(key);
  addRodsStates();
  const P = STATES[state][1](i);
  const sh = add([P.hx, P.hy], rot(0, -O.torso, P.lean));
  const fS = add(sh, rot(-O.top * 0.35, 1.5, P.lean));
  const [a, l] = P.arms[1];
  const h = add(fS, rot(0, l * (O.upper + O.fore), -a));
  const e = rodPts(h, P.rod, ROD_LEN, P.rodBend || 0)[RN];
  const tip = [e[0] * BUFF, e[1] * BUFF];
  tips.set(key, tip);
  return tip;
}
export const rodTip = () => rodTipOf('rocast', 5);
// His far fist in any of his states, from his feet, facing right (fishfilm.js puts the oar in it).
export function rodsHand(state, i) {
  addRodsStates();
  const P = STATES[state][1](i);
  const sh = add([P.hx, P.hy], rot(0, -O.torso, P.lean));
  const fS = add(sh, rot(-O.top * 0.35, 1.5, P.lean));
  const [a, l] = P.arms[1];
  const h = add(fS, rot(0, l * (O.upper + O.fore), -a));
  return [h[0] * BUFF, h[1] * BUFF];
}
// Where his near fist holds the swing's line, from his feet, facing right: fx.js drawSwing runs the line from there.
let grip = null;
export function swingGrip() {
  if (grip) return grip;
  addRodsStates();
  const P = hangPose(0);
  const sh = add([P.hx, P.hy], rot(0, -O.torso, P.lean));
  const nS = add(sh, rot(O.top * 0.35, 2, P.lean));
  const h = add(nS, rot(0, P.pist[1] * (O.upper + O.fore), -P.pist[0]));
  grip = [h[0] * BUFF, h[1] * BUFF];
  return grip;
}

// ---------- His things ----------
const BRASS = '#9a7228';
const dash = (g, c, w, d, path) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.setLineDash(d);
  g.beginPath();
  path();
  g.stroke();
  g.setLineDash([]);
};
// The lantern (Dec 4 detail pass, mine): a wire bail, a brass dome and rim, the flame in caged glass, a brass base. x, y its hanging ring.
function lantern(g, x, y) {
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 1.5], ['#c8a050', 0.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x - 3.6, y + 3);
    g.quadraticCurveTo(x, y - 2.4, x + 3.6, y + 3);
    g.stroke();
  }
  inked(g, '#c8a050', () => g.arc(x, y - 0.2, 0.9, 0, TAU), 0.7);
  const dome = g.createLinearGradient(x - 4, 0, x + 4, 0);
  dome.addColorStop(0, '#e6c470');
  dome.addColorStop(1, '#7a5418');
  inked(g, dome, () => {
    g.moveTo(x - 4, y + 4.2);
    g.quadraticCurveTo(x, y + 0.6, x + 4, y + 4.2);
    g.closePath();
  }, 0.9);
  inked(g, BRASS, () => g.roundRect(x - 4.4, y + 3.8, 8.8, 1.6, 0.8), 0.9);
  const glass = g.createLinearGradient(0, y + 5, 0, y + 12);
  glass.addColorStop(0, '#fff2c0');
  glass.addColorStop(1, '#f2a93a');
  inked(g, glass, () => g.roundRect(x - 3.2, y + 5.2, 6.4, 6.8, 1.4), 1);
  // The flame: a pale tongue over an orange core.
  inked(g, '#fffae6', () => {
    g.moveTo(x, y + 6.3);
    g.quadraticCurveTo(x + 1.7, y + 9.1, x, y + 10.4);
    g.quadraticCurveTo(x - 1.7, y + 9.1, x, y + 6.3);
    g.closePath();
  }, 0.4);
  ell(g, '#ffae3a', x, y + 9.6, 0.9, 0.7);
  for (const dx of [-2.1, 2.1]) line(g, 'rgba(70,44,10,.9)', 0.8, x + dx, y + 5.4, x + dx, y + 11.8);
  line(g, 'rgba(70,44,10,.7)', 0.6, x - 3, y + 8.6, x + 3, y + 8.6);
  line(g, 'rgba(255,255,255,.75)', 0.6, x - 2.6, y + 6, x - 2.6, y + 8);
  inked(g, BRASS, () => g.roundRect(x - 4.4, y + 11.8, 8.8, 2.2, 1), 0.9);
  ell(g, 'rgba(255,240,190,.5)', x - 1.6, y + 12.5, 1.6, 0.4);
  inked(g, '#7a5418', () => g.roundRect(x - 1.6, y + 13.9, 3.2, 1, 0.4), 0.6);
}
// Baked once (no gradients per frame in a fight): the lantern, and a faint warm halo round its glass.
let LANT = null;
let HALO = null;
function lanternSprites() {
  if (LANT) return;
  const S = 4;
  LANT = document.createElement('canvas');
  LANT.width = 12 * S;
  LANT.height = 20 * S;
  const h = LANT.getContext('2d');
  h.scale(S, S);
  lantern(h, 6, 3);
  HALO = document.createElement('canvas');
  HALO.width = HALO.height = 56;
  const k = HALO.getContext('2d');
  const gr = k.createRadialGradient(28, 28, 0, 28, 28, 28);
  gr.addColorStop(0, 'rgba(255,196,96,.26)');
  gr.addColorStop(1, 'rgba(255,196,96,0)');
  k.fillStyle = gr;
  k.fillRect(0, 0, 56, 56);
}
// The lantern hung from x, y, its cord along d (a unit vector in this frame).
function hangLantern(g, x, y, d) {
  lanternSprites();
  const lx = x + d[0] * 8;
  const ly = y + d[1] * 8;
  line(g, INK, 1.3, x, y, lx, ly);
  line(g, '#e8e2d0', 0.6, x, y, lx, ly);
  g.save();
  g.translate(lx, ly);
  g.rotate(Math.atan2(d[1], d[0]) - PI / 2);
  g.drawImage(HALO, -14, -5.5, 28, 28);
  g.drawImage(LANT, -6, -3, 12, 20);
  g.restore();
}
// The lantern hung from x, y (poster.js's Lure: off the rod's tip like an anglerfish's light), swung `swing` radians off straight down.
export const lureLantern = (g, x, y, swing = 0) => hangLantern(g, x, y, [Math.sin(swing), Math.cos(swing)]);
// The rod in his near fist from p (his own units), drawn over the body with the fist again on its grip (`P.rodOut` leaves the back rod off). Returns the tip.
export function posterRod(g, p, a, bend, len = 1.3) {
  addRodsStates();
  const e = rod(g, p, a, ROD_LEN * len, bend);
  hand(g, p, FIST, 'fist', a, true);
  return e;
}
// The rod's blank from p along a, `bend` more at the tip (0 straight): points from the butt (0.18 behind p) to the tip.
const RN = 9;
function rodPts(p, a, len, bend) {
  let x = p[0] - Math.cos(a) * len * 0.18;
  let y = p[1] - Math.sin(a) * len * 0.18;
  const pts = [[x, y]];
  const step = (len * 1.18) / RN;
  for (let i = 1; i <= RN; i++) {
    // Bent only past the grip, more toward the tip, as a loaded rod bends.
    const u = clamp((i - 0.5) / RN * 1.18 - 0.18, 0, 1);
    const an = a + bend * u * u * 2;
    x += Math.cos(an) * step;
    y += Math.sin(an) * step;
    pts.push([x, y]);
  }
  return pts;
}
// A rod from p along angle a: brass butt cap, ringed cork grip, the reel under it, the tapering blank with red thread wraps at its guides,
// the line run up them to the tip. Returns the tip.
function rod(g, p, a, len = ROD_LEN, bend = 0) {
  const pts = rodPts(p, a, len, bend);
  const at = (u) => {
    const k = clamp(((u + 0.18) / 1.18) * RN, 0, RN);
    const i = Math.min(RN - 1, Math.floor(k));
    const f = k - i;
    return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
  };
  const n = [-Math.sin(a), Math.cos(a)];
  g.lineCap = 'round';
  for (let i = 0; i < RN; i++) line(g, INK, lerp(3.9, 2.3, i / RN), pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  for (let i = 0; i < RN; i++) line(g, ROD, lerp(2.3, 0.8, i / RN), pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  for (let i = 2; i < RN - 2; i++) line(g, 'rgba(255,236,190,.35)', 0.5, pts[i][0] - n[0] * 0.5, pts[i][1] - n[1] * 0.5, pts[i + 1][0] - n[0] * 0.5, pts[i + 1][1] - n[1] * 0.5);
  const c0 = at(-0.15);
  const c1 = at(0.11);
  for (const [c, w] of [[INK, 4.8], ['#c9a46a', 3.2]]) line(g, c, w, c0[0], c0[1], c1[0], c1[1]);
  for (const u of [-0.1, -0.04, 0.02, 0.07]) {
    const q = at(u);
    line(g, 'rgba(110,76,36,.75)', 0.5, q[0] - n[0] * 1.5, q[1] - n[1] * 1.5, q[0] + n[0] * 1.5, q[1] + n[1] * 1.5);
  }
  const bt = at(-0.18);
  inked(g, '#c8a050', () => g.arc(bt[0], bt[1], 1.5, 0, TAU), 0.8);
  // The reel, hung under the rod just past the grip: brass rim, dark drum, a knob on its handle.
  const rq = at(0.15);
  const rc = [rq[0] + n[0] * 3, rq[1] + n[1] * 3];
  line(g, INK, 1.6, rq[0], rq[1], rc[0], rc[1]);
  inked(g, '#c8a050', () => g.arc(rc[0], rc[1], 2.5, 0, TAU), 0.9);
  inked(g, '#3a3430', () => g.arc(rc[0], rc[1], 1.5, 0, TAU), 0.5);
  line(g, '#c8a050', 0.5, rc[0] - 1.2, rc[1], rc[0] + 1.2, rc[1]);
  inked(g, '#2a2420', () => g.arc(rc[0] + n[1] * 2.4, rc[1] - n[0] * 2.4, 0.8, 0, TAU), 0.5);
  // The line: off the reel, through the guides, out the tip.
  const guides = [0.36, 0.58, 0.78, 0.93].map(at);
  g.strokeStyle = 'rgba(240,232,210,.8)';
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(rc[0], rc[1]);
  for (const q of guides) g.lineTo(q[0] + n[0] * 1, q[1] + n[1] * 1);
  g.lineTo(pts[RN][0], pts[RN][1]);
  g.stroke();
  for (const q of guides) {
    line(g, '#7a2418', 1.9, q[0] - Math.cos(a) * 0.9, q[1] - Math.sin(a) * 0.9, q[0] + Math.cos(a) * 0.9, q[1] + Math.sin(a) * 0.9);
    inked(g, '#d8c89a', () => g.arc(q[0] + n[0] * 1, q[1] + n[1] * 1, 0.9, 0, TAU), 0.5);
  }
  return pts[RN];
}
// ---------- The rod on his back, on springs (Dec 4, Adrian: "physics on the rod behind his back"; the numbers are mine) ----------
// Per player: the rod's bend (a damped spring loaded by how he accelerates: it whips on a jump, sags on a landing, trails on a sprint) and the
// lantern's swing (a pendulum in the world, so it keeps hanging down through flips and rolls).
const SWAY = new Map();
const GRAV = 900;
const SWING = 1.25;
function swayOf(o) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  const f = o.f || 1;
  // The body's own point, not the hip: the hip jumps side to side on every turn and pose change, which read as huge jolts and threw
  // the lantern over the top (Dec 10, Adrian's still: upside down on the rod).
  const x = o.x ?? 0;
  const y = o.y ?? 0;
  let S = SWAY.get(id);
  const dt0 = S ? (t - S.t) / 1000 : 0;
  // New, or back after a gap or a respawn: start at rest.
  if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
    S = { t, x, y, vx: 0, vy: 0, ax: 0, ay: 0, b: -0.1, bv: 0, th: 0, tv: 0 };
    SWAY.set(id, S);
    if (SWAY.size > 32) SWAY.delete(SWAY.keys().next().value);
    return S;
  }
  if (dt0 === 0) return S;
  const dt = Math.min(dt0, 0.05);
  // Positions come in room steps between drawn frames: speed and its change are both smoothed over ~60 ms, so a step isn't a jolt.
  const k = 1 - Math.exp(-dt0 / 0.06);
  const vx = S.vx + ((x - S.x) / dt0 - S.vx) * k;
  const vy = S.vy + ((y - S.y) / dt0 - S.vy) * k;
  const ax = S.ax + (clamp((vx - S.vx) / dt0, -2500, 2500) - S.ax) * k;
  const ay = S.ay + (clamp((vy - S.vy) / dt0, -2500, 2500) - S.ay) * k;
  Object.assign(S, { t, x, y, vx, vy, ax, ay });
  // The cord only ever pulls the lantern down from the tip, a little even in free fall: it never stands up on it.
  const gy = Math.max(GRAV * 0.35, GRAV - ay);
  // Where the rod would settle now: sagged under its weight, straight in free fall, back on a push forward and against the air.
  const beq = clamp(0.00011 * (ay - GRAV) - 0.00009 * ax * f - 0.00018 * vx * f, -0.7, 0.35);
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.bv += (267 * (beq - S.b) - 5.8 * S.bv) * h;
    S.b += S.bv * h;
    // The air pushes the lantern back as if he were always speeding up: it trails on a sprint.
    // A heavy oil lamp: a turn's jolt swings it only half as hard as a free bob, and it settles quickly.
    const cush = Math.max(0, Math.abs(S.th) - 0.8);
    S.tv += ((-gy * Math.sin(S.th) - (0.5 * ax + 1.2 * vx) * Math.cos(S.th)) / 24 - 1.9 * S.tv - Math.sign(S.th) * cush * cush * 400) * h;
    S.th += S.tv * h;
    // Past the cushion, as far as a hung lamp goes: it stops there rather than wrapping over the rod.
    if (Math.abs(S.th) > SWING) {
      S.th = Math.sign(S.th) * SWING;
      if (S.tv * S.th > 0) S.tv = 0;
    }
  }
  S.b = clamp(S.b, -0.9, 0.5);
  return S;
}
// Drawn live under his baked back each frame (sniper.js stampSniper, C.under), the frame already mirrored, flipped or rolled.
function rodsUnder(g, P, r, o, dx) {
  if (P.rod !== undefined) return;
  const S = swayOf(o);
  // The world's down, swung by the pendulum, carried into this frame.
  const m = g.getTransform();
  const det = m.a * m.d - m.b * m.c || 1;
  const wx = Math.sin(S.th);
  const wy = Math.cos(S.th);
  const lx = (m.d * wx - m.c * wy) / det;
  const ly = (-m.b * wx + m.a * wy) / det;
  const l = Math.hypot(lx, ly) || 1;
  g.save();
  if (dx) g.translate(dx, 0);
  backRod(g, P, r, S.b, [lx / l, ly / l]);
  g.restore();
}

// ---------- His look ----------
// The head at 0,0: long grey hair out the back, a weathered face, ink eyes, the sou'wester with its lamp.
function rodsHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const hair = g.createLinearGradient(-rx, -ry * 0.3, -rx * 0.6, ry * 1.2);
  hair.addColorStop(0, '#cfc9ba');
  hair.addColorStop(1, '#7d786c');
  inked(g, hair, () => {
    g.moveTo(-rx * 0.3, -ry * 0.5);
    g.quadraticCurveTo(-rx * 1.35, -ry * 0.3, -rx * 1.3, ry * 1.25);
    g.quadraticCurveTo(-rx * 1.05, ry * 0.95, -rx * 0.8, ry * 1.1);
    g.quadraticCurveTo(-rx * 0.7, ry * 0.6, -rx * 0.2, ry * 0.2);
    g.closePath();
  }, 1.4);
  // Strands down the hair, one lit, and a wisp loose at the ends.
  g.lineCap = 'round';
  for (const [c, w, x0, x1, y1] of [['rgba(90,86,76,.6)', 0.6, -0.55, -1.15, 1.05], ['rgba(90,86,76,.5)', 0.5, -0.4, -0.92, 0.95], ['rgba(255,255,250,.45)', 0.55, -0.7, -1.2, 0.7]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(rx * x0, -ry * 0.2);
    g.quadraticCurveTo(rx * (x1 - 0.1), ry * 0.3, rx * x1, ry * y1);
    g.stroke();
  }
  line(g, INK, 1.4, -rx * 1.28, ry * 1.15, -rx * 1.42, ry * 1.38);
  line(g, '#a8a294', 0.6, -rx * 1.28, ry * 1.15, -rx * 1.42, ry * 1.38);
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sh.addColorStop(0, '#f6d4b0');
  sh.addColorStop(0.5, '#eec29c');
  sh.addColorStop(1, '#b4825c');
  g.fillStyle = sh;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(90,50,20,.2)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  ell(g, 'rgba(90,50,20,.2)', 0, -ry * 0.05, rx * 1.1, ry * 0.2);
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  // Lines of years at the eye.
  g.strokeStyle = 'rgba(120,70,40,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(rx * 0.95, ry * 0.05);
  g.lineTo(rx * 1.1, -ry * 0.02);
  g.moveTo(rx * 0.95, ry * 0.18);
  g.lineTo(rx * 1.1, ry * 0.22);
  g.stroke();
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  brimShade(g, rx, ry);
  drawFace(g, face, blink, look);
  // The chin tie, from under the brim round the jaw.
  for (const [c, w] of [[INK, 1.9], ['#6e5320', 0.9]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-rx * 0.62, -ry * 0.1);
    g.quadraticCurveTo(-rx * 0.45, ry * 1.12, rx * 0.42, ry * 0.97);
    g.stroke();
  }
  // The sou'wester: the brim long down the back of the neck, short at the front; the crown; the band; the lamp.
  const brim = g.createLinearGradient(0, -ry * 0.6, 0, ry * 0.9);
  brim.addColorStop(0, '#e6c060');
  brim.addColorStop(1, '#a8801e');
  inked(g, brim, () => {
    g.moveTo(rx * 1.5, -ry * 0.28);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.62, -rx * 0.9, -ry * 0.4);
    g.quadraticCurveTo(-rx * 1.55, -ry * 0.2, -rx * 1.6, ry * 0.85);
    g.quadraticCurveTo(-rx * 1.15, ry * 0.5, -rx * 0.75, -ry * 0.02);
    g.quadraticCurveTo(rx * 0.3, -ry * 0.3, rx * 1.5, -ry * 0.28);
    g.closePath();
  }, 1.8);
  // The brim's stitched edge, its underside dark at the back, beads of water on it.
  dash(g, 'rgba(110,74,10,.7)', 0.5, [1.1, 0.9], () => {
    g.moveTo(rx * 1.32, -ry * 0.31);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.5, -rx * 0.85, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.4, -ry * 0.12, -rx * 1.45, ry * 0.65);
  });
  ell(g, 'rgba(70,46,6,.35)', -rx * 1.2, ry * 0.35, rx * 0.16, ry * 0.4, 0.2);
  for (const [x, y] of [[-1.25, 0.1], [0.9, -0.36], [-0.3, -0.42]]) {
    ell(g, 'rgba(110,80,20,.45)', rx * x + 0.3, ry * y + 0.4, 0.6, 0.5);
    ell(g, 'rgba(255,255,255,.8)', rx * x, ry * y, 0.5, 0.45);
  }
  const crown = g.createLinearGradient(0, -ry * 1.4, 0, -ry * 0.3);
  crown.addColorStop(0, OIL.lit);
  crown.addColorStop(1, OIL.dark);
  const crownPath = () => {
    g.moveTo(-rx * 0.95, -ry * 0.38);
    g.bezierCurveTo(-rx * 1.05, -ry * 1.5, rx * 1.05, -ry * 1.5, rx * 0.98, -ry * 0.42);
    g.quadraticCurveTo(0, -ry * 0.58, -rx * 0.95, -ry * 0.38);
    g.closePath();
  };
  inked(g, crown, crownPath, 1.9);
  // The crown's panels: two stitched seams up to the top, a crease, a worn patch of shine at the front.
  g.save();
  g.beginPath();
  crownPath();
  g.clip();
  for (const s of [-0.42, 0.38]) {
    dash(g, 'rgba(100,68,10,.75)', 0.5, [1, 0.8], () => {
      g.moveTo(rx * s * 1.4, -ry * 0.5);
      g.quadraticCurveTo(rx * s * 1.1, -ry * 1.1, rx * s * 0.2, -ry * 1.34);
    });
  }
  ell(g, 'rgba(255,248,215,.18)', rx * 0.7, -ry * 0.8, rx * 0.18, ry * 0.22, 0.4);
  line(g, 'rgba(110,74,10,.4)', 0.6, -rx * 0.75, -ry * 0.95, -rx * 0.5, -ry * 0.75);
  g.restore();
  ell(g, 'rgba(255,255,255,.4)', rx * 0.15, -ry * 1.12, rx * 0.36, ry * 0.08, -0.08);
  inked(g, '#2e2418', () => {
    g.moveTo(-rx * 0.96, -ry * 0.5);
    g.quadraticCurveTo(0, -ry * 0.72, rx * 0.98, -ry * 0.55);
    g.lineTo(rx * 0.98, -ry * 0.75);
    g.quadraticCurveTo(0, -ry * 0.92, -rx * 0.98, -ry * 0.7);
    g.closePath();
  }, 0.9);
  const lamp = g.createLinearGradient(0, -ry * 1.15, 0, -ry * 0.55);
  lamp.addColorStop(0, '#e6c470');
  lamp.addColorStop(1, '#8a6420');
  // Two flies hooked in the band at the back: a rust hackle and a cream one, gold hooks.
  for (const [x, c] of [[-0.62, '#a83a26'], [-0.36, '#e2d2a4']]) {
    const fx = rx * x;
    const fy = -ry * 0.66;
    ell(g, c, fx, fy, 1.6, 0.8, -0.5);
    ell(g, 'rgba(30,20,10,.5)', fx + 0.7, fy - 0.4, 0.5, 0.5);
    g.strokeStyle = '#d8b45a';
    g.lineWidth = 0.45;
    g.beginPath();
    g.arc(fx + 1, fy + 0.4, 0.8, -0.5, 2.4);
    g.stroke();
  }
  // The lamp: strapped to the crown, a brass rim round its lens.
  for (const y of [1.0, 0.72]) line(g, 'rgba(40,30,16,.85)', 0.9, rx * 0.12, -ry * (y + 0.04), rx * 0.52, -ry * y);
  inked(g, lamp, () => g.roundRect(rx * 0.5, -ry * 1.12, rx * 0.5, ry * 0.52, 1.6), 1.2);
  line(g, 'rgba(255,240,190,.55)', 0.6, rx * 0.58, -ry * 1.04, rx * 0.58, -ry * 0.68);
  inked(g, '#c8a050', () => g.arc(rx * 1.0, -ry * 0.86, 2.6, 0, TAU), 1);
  inked(g, '#fff4cc', () => g.arc(rx * 1.0, -ry * 0.86, 1.7, 0, TAU), 0.6);
  ell(g, '#ffffff', rx * 0.96, -ry * 0.92, 0.6, 0.6);
}

// The coat: wide at the chest, past the hips, a little flared.
function coat(g) {
  const T = O.torso;
  const t = O.top + 3;
  const b = O.bot + 2.6;
  g.moveTo(-t, -T - 0.5);
  g.quadraticCurveTo(0, -T - 3, t, -T - 0.5);
  g.quadraticCurveTo(t + 2.6, -T * 0.45, b, 3.4);
  g.quadraticCurveTo(0, 4.4, -b, 3.4);
  g.quadraticCurveTo(-t - 2.6, -T * 0.45, -t, -T - 0.5);
  g.closePath();
}
function rodsTorso(g, P, r, look) {
  const T = O.torso;
  const t = O.top + 3;
  const b = O.bot + 2.6;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The net bag at the back hip, under the coat's edge, on a brass ring: a pale cave fish in it (eye, tail), a cork float tied on, knots.
  inked(g, 'rgba(40,34,24,.6)', () => g.roundRect(-b - 4, -6, 9, 10, 2.6), 1.3);
  inked(g, '#e8eee8', () => {
    g.moveTo(-b - 3, -1);
    g.quadraticCurveTo(-b + 0.5, -4.6, -b + 3.4, -1.2);
    g.quadraticCurveTo(-b + 0.5, 2, -b - 3, -1);
    g.lineTo(-b - 4.4, -2.8);
    g.lineTo(-b - 4.4, 0.8);
    g.closePath();
  }, 0.8);
  ell(g, 'rgba(120,150,150,.35)', -b + 0.3, -0.2, 2.4, 0.7);
  ell(g, INK, -b + 2.1, -1.6, 0.45, 0.45);
  line(g, 'rgba(120,140,140,.7)', 0.4, -b + 0.4, -2.8, -b + 0.4, 0.2);
  g.strokeStyle = '#c9b48a';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    g.moveTo(-b - 4 + i * 2.6, -6);
    g.lineTo(-b - 1 + i * 2.6, 4);
    g.moveTo(-b + 1 + i * 2.6, -6);
    g.lineTo(-b - 2 + i * 2.6, 4);
  }
  g.stroke();
  for (let i = 0; i < 4; i++) for (const y of [-3.5, 1]) ell(g, '#d8c49a', -b - 2.5 + i * 2.6 + (y > 0 ? -1 : 0.2), y, 0.5, 0.5);
  inked(g, '#c8a050', () => g.arc(-b + 0.5, -6.4, 1.2, 0, TAU), 0.7);
  inked(g, '#c87a3a', () => g.ellipse(-b + 3.6, -5.6, 1.7, 1, 0.4, 0, TAU), 0.7);
  line(g, '#f0e2c0', 0.6, -b + 3, -6.3, -b + 4.2, -4.9);
  g.beginPath();
  coat(g);
  const fill = g.createLinearGradient(-6, -T - 3, 6, 4);
  fill.addColorStop(0, OIL.lit);
  fill.addColorStop(0.55, OIL.mid);
  fill.addColorStop(1, OIL.dark);
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(70,46,6,.3)', -b - 1, -T * 0.45, 4.5, T * 0.9);
  ell(g, 'rgba(255,250,220,.3)', 4.6, -T * 0.7, 1.4, 5, 0.15);
  ell(g, 'rgba(10,8,4,.35)', 0.6, -T - 1.5, 9, 3.2);
  // The doubled yoke over the shoulders, stitched along its edge.
  g.fillStyle = 'rgba(150,108,24,.3)';
  g.beginPath();
  g.moveTo(-b - 3, -T - 4);
  g.lineTo(b + 3, -T - 4);
  g.lineTo(b + 3, -T + 3.2);
  g.quadraticCurveTo(0, -T + 5.4, -b - 3, -T + 3.2);
  g.closePath();
  g.fill();
  const yoke = () => {
    g.moveTo(b + 3, -T + 3.9);
    g.quadraticCurveTo(0, -T + 6.1, -b - 3, -T + 3.9);
  };
  dash(g, 'rgba(90,60,10,.5)', 0.7, [], () => {
    g.moveTo(b + 3, -T + 3.2);
    g.quadraticCurveTo(0, -T + 5.4, -b - 3, -T + 3.2);
  });
  dash(g, 'rgba(255,236,180,.6)', 0.45, [1.1, 0.9], yoke);
  // The storm flap down the front, a side seam, folds where the coat bunches at the belt and under the arm.
  g.fillStyle = 'rgba(150,108,24,.22)';
  g.fillRect(2.6, -T - 3, 2.4, T + 8);
  dash(g, 'rgba(255,236,180,.45)', 0.4, [1, 0.9], () => {
    g.moveTo(-t + 2, -T + 5);
    g.quadraticCurveTo(-t + 0.5, -T * 0.4, -b + 2.4, 3.4);
  });
  g.lineCap = 'round';
  for (const [x0, y0, cx, cy, x1, y1] of [[-6, -5.4, -4, -4.2, -1.6, -4.6], [5.4, -5.6, 6.6, -4.4, 8, -4.8], [-1, -T + 6, -2.4, -T + 7.4, -4, -T + 9], [-3, 1.6, -1, 2.4, 1.2, 1.8], [6, 1.4, 7, 2.6, 8.6, 2.2]]) {
    g.strokeStyle = 'rgba(100,66,10,.42)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(cx, cy, x1, y1);
    g.stroke();
    g.strokeStyle = 'rgba(255,244,205,.22)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(x0, y0 - 0.7);
    g.quadraticCurveTo(cx, cy - 0.7, x1, y1 - 0.7);
    g.stroke();
  }
  // Scuffed where it rubs, beads of water on the oilskin.
  for (const [x, y, a, c] of [[7.6, -9, 1, 3], [-8, -2, 1.2, 2.4], [6.8, -1.8, 1.4, 1]]) ell(g, 'rgba(255,240,200,.15)', x, y, a, c, 0.3);
  for (const [x, y] of [[-4.2, -9.8], [6.2, -12.4], [-7, -5], [5.8, 1.6], [-1.8, -7]]) {
    ell(g, 'rgba(110,80,20,.4)', x + 0.3, y + 0.4, 0.6, 0.5);
    ell(g, 'rgba(255,255,255,.75)', x, y, 0.5, 0.45);
  }
  // The stained hem, ragged, its stitched turn-up, a few splashes above it.
  g.fillStyle = 'rgba(40,30,10,.32)';
  g.beginPath();
  g.moveTo(-b - 3, 6);
  g.lineTo(-b - 3, 0.9);
  for (let i = 0; i < 6; i++) {
    const x = -b - 3 + ((b * 2 + 6) * (i + 1)) / 6;
    g.quadraticCurveTo(x - (b * 2 + 6) / 12, i % 2 ? 0.1 : 1.3, x, i % 2 ? 0.8 : 0.3);
  }
  g.lineTo(b + 3, 6);
  g.closePath();
  g.fill();
  for (const [x, y, s] of [[-6, -0.6, 0.6], [-3.6, 0, 0.4], [4.4, -0.2, 0.5], [7.4, 0.2, 0.4]]) ell(g, 'rgba(40,30,10,.3)', x, y, s, s);
  dash(g, 'rgba(255,236,180,.4)', 0.4, [1, 0.9], () => {
    g.moveTo(-b - 2, 2.4);
    g.quadraticCurveTo(0, 3.4, b + 2, 2.4);
  });
  // A flapped pocket at the front hip.
  inked(g, '#b8902e', () => g.roundRect(4, 0.4, 4.6, 2.3, 0.8), 0.7);
  ell(g, '#3a2a18', 6.3, 1.7, 0.6, 0.6);
  if (WARM) ell(g, WARMC + '.26)', 0, 3, 11, 3);
  g.restore();
  g.beginPath();
  coat(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The front seam with its wooden toggles on rope loops, a patch on the chest cross-stitched on.
  line(g, 'rgba(90,64,14,.9)', 1.1, 2.4, -T - 1.2, 2.8, 3.4);
  for (const y of [-11.2, -7.4, -0.6]) {
    g.strokeStyle = '#3a2a18';
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(4.4, y + 0.8, 1.5, 0.9, 0, -1.4, 1.4);
    g.stroke();
    inked(g, '#8a6438', () => g.roundRect(0.8, y + 0.1, 3.4, 1.4, 0.7), 0.6);
    line(g, 'rgba(255,230,180,.5)', 0.4, 1.4, y + 0.5, 3.4, y + 0.5);
  }
  inked(g, OIL.patch, () => g.roundRect(-6.8, -11.8, 4.4, 4.6, 1), 0.9);
  ell(g, 'rgba(255,240,200,.14)', -5.2, -10.6, 1.4, 0.8);
  g.strokeStyle = '#e8d8b0';
  g.lineWidth = 0.4;
  g.beginPath();
  for (const [x, y] of [[-6.2, -11.2], [-4.6, -11.2], [-3, -11.2], [-6.2, -7.8], [-4.6, -7.8], [-3, -7.8], [-6.2, -9.5], [-3, -9.5]]) {
    g.moveTo(x - 0.45, y - 0.45);
    g.lineTo(x + 0.45, y + 0.45);
    g.moveTo(x + 0.45, y - 0.45);
    g.lineTo(x - 0.45, y + 0.45);
  }
  g.stroke();
  // The rope coil across his chest, shoulder to hip: two turns, laid strands, a whipping near the hip, the frayed end hanging.
  const ropeY = (u, off) => (1 - u) * (1 - u) * (-T + 0.5 + off) + 2 * u * (1 - u) * (-T * 0.55 + off) + u * u * (-3.6 + off);
  for (const off of [1.5, 0]) {
    for (const [c, w] of [[INK, 4], [off ? '#9e8252' : '#b89a64', 2.6]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-O.top - 1.5, -T + 0.5 + off);
      g.quadraticCurveTo(0, -T * 0.55 + off, O.bot + 1.5, -3.6 + off);
      g.stroke();
    }
    g.strokeStyle = 'rgba(70,50,22,.8)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      const u = 0.06 + k * 0.105;
      const x = lerp(-O.top - 1.5, O.bot + 1.5, u);
      const y = ropeY(u, off);
      g.moveTo(x - 0.9, y - 1.2);
      g.lineTo(x + 0.9, y + 1.2);
    }
    g.stroke();
  }
  line(g, 'rgba(255,240,200,.35)', 0.5, -O.top, -T + 0.2, 0, -T * 0.55 - 0.6);
  for (const dx of [-0.6, 0, 0.6]) {
    const x = lerp(-O.top - 1.5, O.bot + 1.5, 0.82) + dx;
    const y = ropeY(0.82, 0.75);
    line(g, '#4a3418', 0.6, x - 0.4, y - 2.4, x + 0.4, y + 2.2);
  }
  for (const [c, w] of [[INK, 3], ['#b89a64', 1.6]]) line(g, c, w, O.bot + 1.5, -3.6, O.bot + 2.6, 1.8);
  for (const dx of [-0.7, 0, 0.7]) line(g, '#b89a64', 0.5, O.bot + 2.6, 1.8, O.bot + 2.6 + dx, 3.4);
  // The belt in his team's colour: holes, a keeper, the brass buckle with its prong; a knife in a leather sheath at the front.
  inked(g, SCARF, () => g.roundRect(-b - 0.6, -3.2, b * 2 + 1.2, 3, 1), 1.1);
  line(g, SCARF_DARK, 0.6, -b, -0.8, b, -0.8);
  line(g, 'rgba(255,255,255,.18)', 0.5, -b, -2.7, b, -2.7);
  for (const x of [-7.4, -5.8, -4.2]) ell(g, 'rgba(0,0,0,.55)', x, -1.7, 0.45, 0.45);
  inked(g, SCARF_DARK, () => g.roundRect(5.4, -3.5, 1.4, 3.6, 0.4), 0.6);
  const buck = g.createLinearGradient(0, -3.6, 0, 0.4);
  buck.addColorStop(0, '#fff1b8');
  buck.addColorStop(1, '#b67c1e');
  inked(g, buck, () => g.roundRect(-0.4, -3.8, 4.2, 4.2, 0.8), 0.9);
  inked(g, SCARF_DARK, () => g.roundRect(0.6, -2.8, 2.2, 2.2, 0.4), 0.5);
  line(g, '#8a5a14', 0.6, 0.4, -1.7, 3, -1.7);
  g.save();
  g.translate(8, -0.8);
  g.rotate(-0.3);
  inked(g, '#4a2e16', () => {
    g.moveTo(-1.3, 0);
    g.lineTo(1.3, 0);
    g.lineTo(0.9, 5);
    g.lineTo(0, 6.4);
    g.lineTo(-0.9, 5);
    g.closePath();
  }, 0.7);
  line(g, 'rgba(255,220,170,.35)', 0.4, -0.4, 0.8, -0.3, 4.6);
  inked(g, '#2c2018', () => g.roundRect(-0.8, -3, 1.6, 3.2, 0.5), 0.6);
  inked(g, '#c8a050', () => g.arc(0, -3.3, 0.9, 0, TAU), 0.5);
  g.restore();
  if (look.holster) {
    g.save();
    g.translate(-1.8, -0.4);
    g.rotate(0.25);
    inked(g, '#e8dcbc', () => g.roundRect(-0.9, -3.4, 2.2, 3, 0.6), 0.8);
    inked(g, '#4a2e16', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 1);
    g.restore();
  }
  g.restore();
}
// The long rod over his back, butt low behind the hip, bent by `bend`, and the lantern hanging off its tip along d.
function backRod(g, P, r, bend, d) {
  const base = add(r.hip, r.R(-4, 3));
  const e = rod(g, base, P.lean - 2.05, ROD_LEN + 18, bend);
  hangLantern(g, e[0], e[1], d);
}
// Films and portraits (drawn whole, no frame-to-frame state): a slow idle sway, swung back by the walk.
function filmRod(g, P, r, t) {
  const sw = clamp(-(P.vx || 0) * 0.03 + (P.air ? 0.25 : 0), -0.5, 0.5) + 0.08 * Math.sin(t * 1.9);
  backRod(g, P, r, -0.12 + 0.03 * Math.sin(t * 2.6), [Math.sin(sw), Math.cos(sw)]);
}
// An oilskin sleeve from shoulder s by elbow j to wrist e: lit along its top, creased at the elbow, a darker rolled cuff.
function sleeve(g, s, j, e, fill, near) {
  tube(g, s, j, 7.6, fill, near ? 3.8 : 3.6);
  tube(g, j, e, 5, fill, near ? 3.2 : 3);
  const a0 = angOf(s, j);
  const a1 = angOf(j, e);
  const lit = near ? 'rgba(255,248,215,.32)' : 'rgba(255,248,215,.14)';
  line(g, lit, 0.9, s[0] + 0.4, s[1] - 1.5, s[0] + Math.cos(a0) * 6 + 0.4, s[1] + Math.sin(a0) * 6 - 1.5);
  for (const k of [1.4, 2.8]) {
    const c = [j[0] + Math.cos(a1) * k, j[1] + Math.sin(a1) * k];
    const n = [-Math.sin(a1) * 2, Math.cos(a1) * 2];
    line(g, 'rgba(90,60,10,.5)', 0.6, c[0] - n[0], c[1] - n[1], c[0] + n[0] * 0.3, c[1] + n[1] * 0.3);
  }
  const c = [j[0] + Math.cos(a1) * 4.6, j[1] + Math.sin(a1) * 4.6];
  const w = O.limbW + (near ? 3.6 : 3.4);
  g.save();
  g.translate(c[0], c[1]);
  g.rotate(a1);
  inked(g, near ? OIL.dark : '#7a5a1a', () => g.roundRect(-1.3, -w / 2, 2.6, w, 0.9), 0.8);
  line(g, 'rgba(255,236,180,.35)', 0.4, -0.2, -w / 2 + 0.8, -0.2, w / 2 - 0.8);
  g.restore();
}
// The wader's boot: dark rubber with a shine on the toe, a strap and buckle at the ankle, a ridged black sole.
function boot(g, a, ang, near) {
  const L = O.boot[0] * 1.1;
  const h = O.boot[1] * 1.08;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? '#26332d' : '#141d19', () => {
    g.moveTo(-L * 0.3, h * 0.55);
    g.lineTo(L * 0.5, h * 0.55);
    g.quadraticCurveTo(L * 0.72, h * 0.55, L * 0.72, h * 0.05);
    g.quadraticCurveTo(L * 0.7, -h * 0.5, L * 0.2, -h * 0.5);
    g.lineTo(-L * 0.1, -h * 0.5);
    g.quadraticCurveTo(-L * 0.32, -h * 0.5, -L * 0.32, h * 0.05);
    g.closePath();
  }, 1.4);
  g.fillStyle = '#050807';
  g.fillRect(-L * 0.26, h * 0.26, L * 0.9, h * 0.26);
  g.fillStyle = near ? 'rgba(90,104,98,.7)' : 'rgba(60,70,66,.6)';
  for (let k = 0; k < 6; k++) g.fillRect(-L * 0.2 + k * L * 0.14, h * 0.3, L * 0.05, h * 0.16);
  ell(g, near ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.06)', L * 0.42, -h * 0.08, L * 0.16, h * 0.2, -0.4);
  inked(g, near ? '#3c3226' : '#201c16', () => g.roundRect(-L * 0.3, -h * 0.46, L * 0.6, h * 0.26, 0.5), 0.6);
  inked(g, '#b08a3a', () => g.roundRect(L * 0.04, -h * 0.5, L * 0.12, h * 0.34, 0.3), 0.4);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.2, h * 0.44, L * 0.8, h * 0.08);
  }
  g.restore();
}
// A leg in his waders: rubber from the hip to the boot, the folded top with weed caught on it.
function waderLeg(g, hip, L, ang, near) {
  limb(g, LEG_W, [hip, L.j, L.e], near);
  const c = near ? WADER.near : WADER.far;
  tube(g, hip, L.j, Math.hypot(L.j[0] - hip[0], L.j[1] - hip[1]), c, 4);
  tube(g, L.j, L.e, Math.hypot(L.e[0] - L.j[0], L.e[1] - L.j[1]) - 0.5, c, 3.4);
  // Wet shine down the rubber, a patch glued over the knee, mud splashed up the shin.
  const a1 = angOf(hip, L.j);
  const a2 = angOf(L.j, L.e);
  const sh = near ? 'rgba(220,240,230,.22)' : 'rgba(220,240,230,.08)';
  line(g, sh, 0.9, hip[0] + 1.6, hip[1] + 1, L.j[0] + 1.6, L.j[1] - 1);
  line(g, sh, 0.8, L.j[0] + 1.5, L.j[1] + 1.5, L.e[0] + 1.3, L.e[1] - 3);
  if (near) {
    g.save();
    g.translate(L.j[0], L.j[1]);
    g.rotate(a2);
    inked(g, '#2a3a32', () => g.roundRect(-1.8, -2.6, 3.8, 5.2, 1.2), 0.6);
    g.restore();
    for (const [k, s] of [[0.55, 0.7], [0.7, 0.5], [0.8, 0.8]]) ell(g, 'rgba(110,92,62,.55)', lerp(L.j[0], L.e[0], k) + (k - 0.6) * 4, lerp(L.j[1], L.e[1], k), s, s * 0.8);
  }
  const top = [lerp(hip[0], L.j[0], 0.45), lerp(hip[1], L.j[1], 0.45)];
  g.save();
  g.translate(top[0], top[1]);
  g.rotate(a1 - PI / 2);
  inked(g, near ? WADER.top : '#3a4a41', () => g.roundRect(-5.2, -1.4, 10.4, 2.8, 1), 1);
  line(g, 'rgba(255,255,255,.14)', 0.5, -4.4, -0.7, 4.4, -0.7);
  if (near) {
    // Weed caught on the fold, hanging in strands.
    g.lineCap = 'round';
    for (const [x, l, c] of [[-2.4, 3.4, WADER.weed], [-1.2, 2.2, '#4f7a46'], [1.8, 2.6, WADER.weed]]) {
      g.strokeStyle = c;
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(x, 1);
      g.quadraticCurveTo(x + 1, 1 + l * 0.5, x - 0.3, 1 + l);
      g.stroke();
    }
  }
  g.restore();
  boot(g, L.e, ang, near);
}

// While stamping a fight's sprites the back rod is left out of the bake: rodsUnder draws it live on its springs.
let STAMP = false;
// Dec 16 (Adrian: "revamp both charaters similar to what we did on boss, just a small revamp"): his sou'wester's shade over his eyes
// (rodsHead). A cape was tried the same day and taken off ("the cape on harry is too much").
function rodsBack(g, P, r, t, look) {
  if (P.rod === undefined && !STAMP && !P.rodOut) filmRod(g, P, r, t);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  sleeve(g, r.fS, r.farArm.j, r.farArm.e, OIL.far, false);
  const fa = angOf(r.farArm.j, r.farArm.e);
  if (P.rod !== undefined) rod(g, r.farArm.e, P.rod, ROD_LEN, P.rodBend || 0);
  hand(g, r.farArm.e, FIST * 0.94, hs[1] || 'fist', fa, false);
  for (const i of [1, 0]) waderLeg(g, r.hips[i], r.legs[i], P.feet[i].ang || 0, i === 0);
  rodsTorso(g, P, r, look);
}
// The near arm in its oilskin sleeve, a patch at the elbow.
function rodsFront(g, r, shape, P) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  sleeve(g, r.nS, r.nearArm.j, r.nearArm.e, OIL.mid, true);
  g.save();
  g.translate(r.nearArm.j[0], r.nearArm.j[1]);
  g.rotate(angOf(r.nearArm.j, r.nearArm.e));
  inked(g, OIL.patch, () => g.roundRect(-2.2, -2.4, 4.4, 4.8, 1.2), 0.8);
  line(g, '#e8d8b0', 0.4, -1.6, -1.8, -0.8, -1.8);
  line(g, '#e8d8b0', 0.4, 0.8, 1.8, 1.6, 1.8);
  g.restore();
  // nearHand: a poster's own shape for the empty near hand (poster.js).
  hand(g, r.nearArm.e, FIST, P?.nearHand ?? shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

const RODS_C = { id: 'ro', back: rodsBack, front: rodsFront, head: rodsHead, state: rodsState, under: rodsUnder };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampRods(g, o, look, gun) {
  addRodsStates();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, RODS_C);
  } finally {
    STAMP = false;
  }
  g.restore();
}
// Portraits and films.
export function rodsBody(g, o, bob, swing, air, look, reach, gun, draw) {
  addRodsStates();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, RODS_C);
  g.restore();
}
