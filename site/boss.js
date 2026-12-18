// The Boss and his man Vic on the reworked body (sniper.js), for the intro "Let Him Come" (intro.js). Nov 15 (Adrian: the intro's people
// in the new anatomy). Vic's look is captains.js's sixth since Dec 15 (the Boss's secretary: three-piece, oxblood waistcoat, ledger, fedora); he
// walks with his feet planted by distance and takes the hat off to his chest. The Boss keeps his: dark overcoat over a red tie, his hat with
// the red band and gold crown, the mustache, a gold ring; seated, legs crossed, the cigar hand on the armrest or up at his mouth.
// Every shape, colour, size and pose here is mine, unconfirmed.
import { CAPTAIN_LOOKS, capHat, VIC } from './captains.js';
import { O, TAU, INK, GOLD, lerp, clamp, smooth, rot, add, stand, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, sniperBody, stampSniper, STATES, SCARF, SNIPER_C } from './sniper.js';
import { dressed as wearDon, hatShade, wearCap } from './wardrobe.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const lerpPt = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const LOOK = { color: '#7a1616', warm: false, cape: 'none' };
// Films draw these big: let the outline layer go sharp enough (sniper.js caps it at 4 otherwise).
const SHARP = 12;

// ---------- Shared tailoring ----------

function legs(g, P, r, near, far) {
  for (const i of [1, 0]) {
    const L = r.legs[i];
    limb(g, O.limbW, [r.hips[i], L.j, L.e], i === 0);
    tube(g, r.hips[i], L.j, O.thigh, i ? far : near, 1.4);
    tube(g, L.j, L.e, O.shin - 1.4, i ? far : near, 1);
    shoe(g, L.e, P.feet[i].ang || 0, i === 0);
  }
}
// A suit or coat sleeve to the wrist, a white cuff, the mitten.
// rolled: shirtsleeves pushed up past the elbow, bare forearm, no cuff.
function arm(g, S, A, cloth, near, shape, rolled = false, link = false) {
  limb(g, O.limbW, [S, A.j, A.e], near);
  tube(g, S, A.j, O.upper * (rolled ? 0.85 : 1), cloth, 2.2);
  if (rolled) inked(g, cloth, () => g.ellipse(...lerpPt(S, A.j, 0.85), 2.9, 2.2, angOf(S, A.j) + Math.PI / 2, 0, TAU), 0.8);
  else tube(g, A.j, A.e, O.fore * 0.7, cloth, 2);
  const c = [lerp(A.j[0], A.e[0], 0.74), lerp(A.j[1], A.e[1], 0.74)];
  if (!rolled) inked(g, '#eee8da', () => g.arc(c[0], c[1], 1.7, 0, TAU), 0.8);
  if (link && !rolled) ell(g, GOLD, c[0], c[1], 0.6, 0.6);
  hand(g, A.e, O.handR * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
}
// The jacket: hem past the waist, shaded back, white shirt V, tie, lapel, pocket square, button.
function jacket(g, P, r, k) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, k.dark, () => g.roundRect(-O.bot - 0.3, -2, O.bot * 2 + 0.6, k.hem, 1.6), 1.4);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = k.cloth;
  g.fill();
  g.save();
  g.clip();
  ell(g, k.dark, -O.bot * 1.2, -T * 0.4, O.bot * 0.8, T * 0.9);
  if (k.stripes) {
    g.fillStyle = 'rgba(255,255,255,.1)';
    for (let x = -O.bot; x < O.bot; x += 1.6) g.fillRect(x, -T - 2, 0.25, T + 4);
  }
  ell(g, 'rgba(255,255,255,.12)', O.top * 0.5, -T * 0.75, 2.2, 3.2, 0.3);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  inked(g, '#f1ebdd', () => {
    g.moveTo(-0.6, -T - 0.5);
    g.lineTo(3.8, -T - 0.1);
    g.lineTo(1.8, -T * 0.48);
    g.closePath();
  }, 1);
  if (k.bow) inked(g, k.tie, () => {
    g.moveTo(1.9, -T + 0.9);
    g.lineTo(0.2, -T - 0.2);
    g.lineTo(0.2, -T + 2);
    g.closePath();
    g.moveTo(1.9, -T + 0.9);
    g.lineTo(3.7, -T - 0.2);
    g.lineTo(3.7, -T + 2);
    g.closePath();
  }, 0.7);
  else inked(g, k.tie, () => {
    g.moveTo(1.3, -T + 0.3);
    g.lineTo(2.6, -T + 0.4);
    g.lineTo(2.5, -T * 0.42);
    g.lineTo(1.9, -T * 0.33);
    g.lineTo(1.3, -T * 0.44);
    g.closePath();
  }, 0.9);
  if (k.bar) {
    g.fillStyle = GOLD;
    g.fillRect(1.1, -T * 0.66, 1.8, 0.5);
  }
  // A silk shawl lapel of its own colour (the dinner jacket's black).
  if (k.lapel) inked(g, k.lapel, () => {
    g.moveTo(4.4, -T + 0.4);
    g.lineTo(5.6, -T + 0.8);
    g.quadraticCurveTo(3.6, -T * 0.55, 4.6, -T * 0.22);
    g.lineTo(3.8, -T * 0.24);
    g.quadraticCurveTo(2.2, -T * 0.42, 4.4, -T + 0.4);
  }, 0.6);
  g.strokeStyle = 'rgba(0,0,0,.55)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(4.4, -T + 0.4);
  g.lineTo(2.2, -T * 0.42);
  g.lineTo(3.8, -T * 0.24);
  g.stroke();
  if (k.square) inked(g, k.square, () => {
    g.moveTo(-3.4, -T * 0.6);
    g.lineTo(-1.2, -T * 0.6);
    g.lineTo(-1.5, -T * 0.77);
    g.lineTo(-2.2, -T * 0.66);
    g.lineTo(-2.9, -T * 0.79);
    g.closePath();
  }, 0.7);
  // Nov 30 (Adrian: better mafia clothes): the lapel's edge catching the light, a breast-pocket welt, a second button.
  g.strokeStyle = 'rgba(255,255,255,.2)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(4.1, -T + 0.6);
  g.lineTo(2.1, -T * 0.44);
  g.stroke();
  if (!k.square) {
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(-3.4, -T * 0.6, 2.4, 0.45);
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.fillRect(-3.4, -T * 0.6 - 0.35, 2.4, 0.3);
  }
  ell(g, INK, 3.4, -T * 0.2, 0.55, 0.55);
  ell(g, INK, 3.5, -T * 0.02, 0.5, 0.5);
  ell(g, 'rgba(255,255,255,.25)', 3.25, -T * 0.22, 0.2, 0.2);
  // Double-breasted: the second column of buttons and the wrap's edge across the front.
  if (k.db) {
    ell(g, INK, 0.4, -T * 0.2, 0.55, 0.55);
    ell(g, INK, 0.5, -T * 0.02, 0.5, 0.5);
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(3.8, -T * 0.24);
    g.quadraticCurveTo(4.6, -T * 0.1, 4.2, 1.5);
    g.stroke();
  }
  // A white carnation in the buttonhole, a green bud under it.
  if (k.flower) {
    ell(g, '#3d5a2c', 4.3, -T * 0.6, 0.6, 0.5);
    inked(g, '#f4efe4', () => g.arc(4.6, -T * 0.7, 1.2, 0, TAU), 0.6);
    ell(g, 'rgba(0,0,0,.18)', 4.4, -T * 0.66, 0.6, 0.45);
  }
  if (k.chain) {
    g.strokeStyle = GOLD;
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(3.3, -T * 0.2);
    g.quadraticCurveTo(1, -T * 0.02, -2, -T * 0.16);
    g.stroke();
  }
  g.restore();
}
// Nov 17 (Adrian: no wacky faces on his men or the Boss, make them intimidating): hard heads trade the open-mouthed faces for narrowed
// eyes and heavy brows. 'ko' keeps its spiral eyes (CLAUDE.md).
const HARD = { calm: 'menace', angry: 'cold', surprised: 'focus', worried: 'focus', grit: 'menace', hurt: 'cold', effort: 'menace' };
function headOf(skin, inside, outside, hard = false) {
  return (g, face, blink, lk) => {
    if (hard) face = HARD[face] ?? face;
    const rx = O.headRx;
    const ry = O.headRy;
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = skin;
    g.fill();
    g.save();
    g.clip();
    ell(g, 'rgba(150,90,50,.2)', -rx, ry * 0.25, rx * 0.55, ry * 1.1);
    ell(g, 'rgba(150,90,50,.16)', 0, ry * 1.05, rx * 0.9, ry * 0.3);
    ell(g, 'rgba(255,240,220,.3)', rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.25);
    inside(g, rx, ry);
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    drawFace(g, face, blink, lk);
    outside(g, rx, ry);
  };
}
// Hair slicked back from a line over the brow.
function slick(g, rx, ry, fill, front) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * 0.15);
  g.quadraticCurveTo(-rx * 0.5, -ry * 0.2, rx * 0.2, -ry * 0.4);
  g.quadraticCurveTo(rx * 0.7, front * ry - ry * 0.06, rx * 1.2, front * ry);
  g.lineTo(rx * 1.2, -ry * 1.3);
  g.lineTo(-rx * 1.2, -ry * 1.3);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = 0.6;
  for (const k of [0.55, 0.78]) {
    g.beginPath();
    g.arc(-rx * 0.2, ry * 0.1, rx * k, -2.6, -1.15);
    g.stroke();
  }
}

// ---------- Vic ----------

const SUIT = '#2e2f37';
const SUIT_D = '#1b1c22';
// The trilby, head coords facing right: narrow brim sitting low over the brow.
const BRIM_Y = -0.35;
function trilby(g) {
  const rx = O.headRx;
  const ry = O.headRy;
  inked(g, SUIT, () => {
    g.moveTo(-rx * 0.84, ry * BRIM_Y);
    g.lineTo(-rx * 0.74, -ry * 1.08);
    g.quadraticCurveTo(-rx * 0.1, -ry * 1.34, rx * 0.72, -ry * 1.12);
    g.lineTo(rx * 0.86, ry * BRIM_Y);
    g.closePath();
  }, 1.5);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-rx * 0.3, -ry * 1.2);
  g.quadraticCurveTo(0, -ry * 0.98, rx * 0.3, -ry * 1.18);
  g.stroke();
  ell(g, 'rgba(255,255,255,.1)', rx * 0.3, -ry * 0.98, rx * 0.25, ry * 0.08, -0.15);
  g.fillStyle = '#0a0a0c';
  g.fillRect(-rx * 0.83, ry * (BRIM_Y - 0.24), rx * 1.68, ry * 0.2);
  inked(g, SUIT_D, () => g.ellipse(rx * 0.12, ry * BRIM_Y, rx * 1.18, ry * 0.13, -0.06, 0, TAU), 1.4);
}
// Where the hand takes the brim, in the hat's own coords: under the brim's front, then its middle once it's at his chest.
// Worked out on first use: sniper.js and heroes.js import each other through this file, so O isn't there yet while modules load.
// Dec 15: on his new fedora (captains.js), whose brim runs through the head's middle and snaps down at the front.
const GRAB = () => [O.headRx * 1.3, O.headRy * 0.24];
const HOLD = () => [O.headRx * 1.15, O.headRy * 0.2];
const NOD = 0.35;
const REST = [6, -14.7];
const CHEST = [9.6, -17];
const FAR = [-2.5, -14.5];
// His head in the stand pose (sniper.js rig): the hand's target when it reaches the brim.
const HEAD = () => {
  const P = stand();
  const sh = rot(0, -O.torso, P.lean);
  const h = rot(1, -(O.headRy - 1.5), P.lean * 0.5);
  return [P.hx + sh[0] + h[0], P.hy + sh[1] + h[1]];
};
const headTurn = (tilt) => stand().lean * 0.25 + tilt;
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];

// Vic facing right, feet at 0, in body units. walkD: distance walked (units) while he walks; hat 0 on his head to 1 held at his chest.
export function vicBody(g, { walkD = null, hat = 0, t = 0 }) {
  const reach = smooth(clamp(hat / 0.4, 0, 1));
  const down = smooth(clamp((hat - 0.4) / 0.6, 0, 1));
  const off = hat >= 0.4;
  const tilt = NOD * reach - 0.2 * down;
  const G = GRAB();
  const grab = plus(HEAD(), rot(G[0], G[1], headTurn(NOD)));
  let P;
  let hands = null;
  if (walkD == null) {
    P = { ...stand(), tilt };
    if (hat > 0) hands = [FAR, off ? [lerp(grab[0], CHEST[0], down), lerp(grab[1], CHEST[1], down)] : [lerp(REST[0], grab[0], reach), lerp(REST[1], grab[1], reach)]];
  }
  let rig = null;
  // Dec 15 (Adrian: "make him look more like a mafia boss secretary"): his look is captains.js's sixth.
  const V = CAPTAIN_LOOKS[VIC];
  const C = {
    id: off ? 'vic2b' : 'vic2',
    maxK: SHARP,
    back: V.bare.back,
    front: (h, r) => {
      rig = r;
      V.bare.front(h, r, hands ? 'open' : 'fist');
    },
    head: (off ? V.bare : V.hat).head,
  };
  sniperBody(g, { t, walkD, pose: P }, 0, 0, false, LOOK, hands, null, null, C);
  if (!off || !rig) return;
  // The hat in his hand, over him (the head is drawn last inside the body, and would hide it), and his fist over its brim.
  const at = rig.nearArm.e;
  const a = lerp(headTurn(NOD), 0.12, down);
  // Held upright by its front brim against his waist, a little smaller than worn (turned on end at his chest, a hat as wide as his
  // big head crossed his chin).
  const sc = lerp(1, 0.78, down);
  const Hd = HOLD();
  const gp = [lerp(G[0], Hd[0], down) * sc, lerp(G[1], Hd[1], down) * sc];
  const o = rot(gp[0], gp[1], a);
  g.save();
  g.translate(at[0] - o[0], at[1] - o[1]);
  g.rotate(a);
  g.scale(sc, sc);
  capHat(g, VIC, false);
  g.restore();
  hand(g, at, O.handR, 'grip', angOf(rig.nearArm.j, at), true);
}

// ---------- The Boss's men (MAFIA, Area 1's mine) ----------
// Three kinds so a group doesn't look cloned (by id): 0 Vic's suit and trilby, 1 shirtsleeves and a waistcoat under the trilby, 2 the suit
// with a tweed flat cap. The tie is the team colour (the one thing). Every look here is mine, unconfirmed.
function flatCap(g, rx, ry) {
  inked(g, '#4a4038', () => {
    g.moveTo(-rx * 0.96, -ry * 0.32);
    g.quadraticCurveTo(-rx * 0.92, -ry * 1.16, rx * 0.12, -ry * 1.1);
    g.quadraticCurveTo(rx * 0.86, -ry * 1.0, rx * 1.02, -ry * 0.5);
    g.lineTo(rx * 1.46, -ry * 0.36);
    g.quadraticCurveTo(rx * 1.1, -ry * 0.24, rx * 0.8, -ry * 0.3);
    g.closePath();
  }, 1.5);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(-rx * 0.6, -ry * 0.9);
  g.quadraticCurveTo(rx * 0.2, -ry * 0.62, rx * 0.95, -ry * 0.52);
  g.stroke();
  ell(g, 'rgba(255,255,255,.12)', -rx * 0.1, -ry * 0.96, rx * 0.35, ry * 0.08, -0.1);
}
const MEN = [
  { id: 'maf0', arm: SUIT, armD: SUIT_D, cloth: SUIT, dark: SUIT_D, hem: 5.5, stripes: true, square: '#d9a441', hat: trilby },
  { id: 'maf1', arm: '#ece6d8', armD: '#c9c2b2', cloth: '#3c3d45', dark: '#24252b', hem: 2.5, stripes: false, square: null, hat: trilby, rolled: true },
  { id: 'maf2', arm: '#33343c', armD: '#1e1f25', cloth: '#33343c', dark: '#1e1f25', hem: 5.5, stripes: false, square: '#ece6d8', hat: flatCap },
].map((m) => ({
  id: m.id,
  back: (h, P, r, t, look) => {
    arm(h, r.fS, r.farArm, m.armD, false, 'fist', m.rolled);
    legs(h, P, r, '#24252b', '#17181c');
    jacket(h, P, r, { cloth: m.cloth, dark: m.dark, hem: m.hem, stripes: m.stripes, tie: look.color, bar: !m.rolled, square: m.square });
  },
  front: (h, r, shape) => arm(h, r.nS, r.nearArm, m.arm, true, shape, m.rolled),
  head: headOf('#ecc29c', (h, rx, ry) => slick(h, rx, ry, '#15100c', -0.48), (h, rx, ry) => (m.hat === trilby ? trilby(h) : flatCap(h, rx, ry)), true),
}));
// Area 1's snow road, The Drop (Nov 15): the same three men in long overcoats, a wool scarf in the team colour wound over the tie, and snow
// on the hat and shoulders. The page turns it on for that road (`setMafiaCold`); films pass `cold`. Mine, unconfirmed.
let cold = false;
export const setMafiaCold = (on) => (cold = !!on);
function woolScarf(g, P, r, color) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, color, () => g.roundRect(-4.6, -T - 1.4, 9.6, 3.6, 1.6), 1.2);
  g.fillStyle = 'rgba(0,0,0,.22)';
  for (let x = -3.6; x < 4.6; x += 1.5) g.fillRect(x, -T - 1.2, 0.5, 3.2);
  inked(g, color, () => {
    g.moveTo(2.2, -T + 1.4);
    g.lineTo(4.4, -T + 1.2);
    g.lineTo(4.9, -T * 0.42);
    g.lineTo(2.9, -T * 0.4);
    g.closePath();
  }, 1);
  g.fillStyle = 'rgba(255,255,255,.5)';
  for (let x = 3.1; x < 4.9; x += 0.6) g.fillRect(x, -T * 0.4, 0.28, 1.2);
  ell(g, 'rgba(255,255,255,.75)', -2.6, -T - 1.3, 2.4, 0.55);
  g.restore();
}
const snowOnHat = (g, rx, ry, top) => {
  ell(g, '#eef3f8', 0, -ry * top, rx * 0.62, ry * 0.11);
  ell(g, 'rgba(238,243,248,.85)', rx * 0.45, -ry * 0.42, rx * 0.4, ry * 0.05, -0.05);
};
const COLD = [
  { id: 'mafc0', coat: '#3a3530', coatD: '#26221e', hat: trilby, top: 1.18 },
  { id: 'mafc1', coat: '#5b4a36', coatD: '#3e3224', hat: trilby, top: 1.18 },
  { id: 'mafc2', coat: '#2c2f38', coatD: '#1b1d23', hat: flatCap, top: 1.08 },
].map((m) => ({
  id: m.id,
  back: (h, P, r, t, look) => {
    arm(h, r.fS, r.farArm, m.coatD, false, 'fist');
    legs(h, P, r, '#24252b', '#17181c');
    jacket(h, P, r, { cloth: m.coat, dark: m.coatD, hem: 10.5, stripes: false, tie: look.color, bar: false, square: null });
    woolScarf(h, P, r, look.color);
  },
  front: (h, r, shape) => arm(h, r.nS, r.nearArm, m.coat, true, shape),
  head: headOf('#ecc29c', (h, rx, ry) => slick(h, rx, ry, '#15100c', -0.48), (h, rx, ry) => {
    if (m.hat === trilby) trilby(h);
    else flatCap(h, rx, ry);
    snowOnHat(h, rx, ry, m.top);
  }, true),
}));
// Nov 16 (Adrian, Area 1's window fight): every man in a proper mafia fedora, some in dark glasses (films pass `fedora`, `shades`).
// The fedora: a taller pinched crown with a dent, a black band, a wide brim snapped down at the front. The glasses: two round black
// lenses with a glint, a bridge and the arm back to the ear. Mine, unconfirmed.
function mobHat(g, felt = '#1e1f25', band = '#08080a', brim = '#17181d') {
  const rx = O.headRx;
  const ry = O.headRy;
  inked(g, felt, () => {
    g.moveTo(-rx * 0.8, ry * BRIM_Y);
    g.lineTo(-rx * 0.78, -ry * 1.14);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.52, -rx * 0.08, -ry * 1.3);
    g.quadraticCurveTo(rx * 0.3, -ry * 1.5, rx * 0.68, -ry * 1.2);
    g.lineTo(rx * 0.82, ry * BRIM_Y);
    g.closePath();
  }, 1.5);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-rx * 0.42, -ry * 1.36);
  g.quadraticCurveTo(-rx * 0.1, -ry * 1.12, rx * 0.2, -ry * 1.34);
  g.stroke();
  ell(g, 'rgba(255,255,255,.1)', rx * 0.32, -ry * 1.06, rx * 0.22, ry * 0.08, -0.2);
  g.fillStyle = band;
  g.fillRect(-rx * 0.8, ry * (BRIM_Y - 0.3), rx * 1.62, ry * 0.26);
  inked(g, brim, () => {
    g.moveTo(-rx * 1.3, ry * BRIM_Y - 0.6);
    g.quadraticCurveTo(0, ry * BRIM_Y - ry * 0.24, rx * 1.42, ry * BRIM_Y + ry * 0.1);
    g.quadraticCurveTo(rx * 0.2, ry * BRIM_Y + ry * 0.2, -rx * 1.3, ry * BRIM_Y + ry * 0.06);
    g.closePath();
  }, 1.3);
}
function mobShades(g, rx, ry) {
  const y = ry * 0.42;
  g.strokeStyle = '#08080a';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-rx * 0.24, y - 0.4);
  g.lineTo(-rx * 0.85, y - 1.2);
  g.moveTo(rx * 0.12, y - 0.6);
  g.quadraticCurveTo(rx * 0.2, y - 1.4, rx * 0.3, y - 0.6);
  g.stroke();
  for (const [x, k] of [[-rx * 0.06, 1], [rx * 0.46, 0.86]]) {
    inked(g, '#0c0c10', () => g.ellipse(x, y, rx * 0.2 * k, ry * 0.15, 0, 0, TAU), 0.7);
    ell(g, 'rgba(255,255,255,.45)', x + rx * 0.06 * k, y - ry * 0.05, rx * 0.05, ry * 0.03, -0.4);
  }
}
// Nov 17 (Adrian: the window fight's men varied, their hats knocked off): what's under the fedora (films pass `hair`, 0-5). Slick black,
// dark curls, grey and bald on top, a side part with a shine, a buzz, a messy mop. Mine, unconfirmed.
const MOB_HAIR = [
  { hair: '#15100c' },
  { hair: '#3a2416', curly: true },
  { hair: '#8e8a84', bald: true },
  { hair: '#2a1a10', shine: true },
  { hair: '#1c1612', buzz: true },
  { hair: '#4a3020', messy: true },
];
function mobHair(k) {
  const m = MOB_HAIR[k % MOB_HAIR.length];
  return (h, rx, ry) => {
    if (m.bald) {
      ell(h, m.hair, -rx * 0.92, ry * 0.05, rx * 0.26, ry * 0.42);
      ell(h, m.hair, -rx * 0.55, -ry * 0.25, rx * 0.3, ry * 0.2, -0.5);
      return ell(h, 'rgba(255,255,255,.28)', rx * 0.05, -ry * 0.7, rx * 0.36, ry * 0.1, -0.2);
    }
    if (!m.curly) return capHair(m)(h, rx, ry);
    slick(h, rx, ry, m.hair, -0.4);
    for (const [x, y] of [[-0.8, -0.6], [-0.5, -0.95], [-0.1, -1.05], [0.3, -0.98], [0.62, -0.74], [-0.92, -0.2]]) {
      ell(h, m.hair, rx * x, ry * y, rx * 0.2, ry * 0.18);
      ell(h, 'rgba(255,255,255,.14)', rx * (x + 0.04), ry * (y - 0.05), rx * 0.08, ry * 0.05);
    }
  };
}
// Area 2's lift (Dec 1, Adrian: the two with the Boss's dinner cart, not common or cheap, personality, a mustache on one). Films pass
// `lift` 0 or 1. 0, the jumpy one ("Did you hear that?"): a midnight chalk-stripe double-breasted suit, a white carnation, a gold tie
// pin and cufflinks, a pearl-grey fedora with a black band, clean-shaven. 1, the joker: an ivory dinner jacket with black silk shawl
// lapels and a bow tie, pomade with a shine, olive skin, a waxed handlebar mustache with the ends turned up. Ties in the team colour.
// Every look here mine, unconfirmed.
function handlebar(g, rx, ry) {
  const x = rx * 0.3;
  const y = ry * 0.7;
  inked(g, '#2a1a11', () => {
    g.moveTo(x - 1, y - 1.3);
    g.quadraticCurveTo(x + 3, y - 1.6, x + 5, y - 0.3);
    g.quadraticCurveTo(x + 6.8, y + 0.3, x + 7.2, y - 2.4);
    g.quadraticCurveTo(x + 7.6, y + 1.2, x + 4.6, y + 1.4);
    g.quadraticCurveTo(x + 1.6, y + 1.9, x, y + 0.9);
    g.quadraticCurveTo(x - 1.6, y + 1.9, x - 3.4, y + 1.1);
    g.quadraticCurveTo(x - 5.2, y + 0.4, x - 5, y - 2);
    g.quadraticCurveTo(x - 4.2, y - 0.6, x - 1, y - 1.3);
  }, 0.8);
  g.strokeStyle = '#5a3e2a';
  g.lineWidth = 0.35;
  for (const k of [-3, -1.6, 1.4, 2.8, 4.2]) {
    g.beginPath();
    g.moveTo(x + k, y - 0.6);
    g.lineTo(x + k + (k < 0 ? -0.6 : 0.7), y + 0.9);
    g.stroke();
  }
  ell(g, 'rgba(255,255,255,.2)', x + 1.8, y - 0.7, 2.2, 0.35, -0.1);
}
const LIFT_MEN = [
  { cloth: '#1d2230', dark: '#11141c', stripes: true, db: true, flower: true, square: null, link: true, skin: '#ecc29c',
    hair: (h, rx, ry) => slick(h, rx, ry, '#15100c', -0.48) },
  { cloth: '#e9e2d2', dark: '#c4bba8', stripes: false, bow: true, lapel: '#141418', square: '#141418', link: true, skin: '#d6a37c',
    hair: mobHair(3) },
].map((m, i) => ({
  id: `lift${i}`,
  back: (h, P, r, t, look) => {
    arm(h, r.fS, r.farArm, m.dark, false, 'fist', false, m.link);
    legs(h, P, r, i ? '#18181c' : '#1d2230', i ? '#0f0f12' : '#11141c');
    jacket(h, P, r, { cloth: m.cloth, dark: m.dark, hem: 5.5, stripes: m.stripes, tie: look.color, bar: !m.bow, square: m.square, db: m.db, flower: m.flower, bow: m.bow, lapel: m.lapel });
  },
  front: (h, r, shape) => arm(h, r.nS, r.nearArm, m.cloth, true, shape, false, m.link),
  head: headOf(m.skin, m.hair, (h, rx, ry) => (i ? handlebar(h, rx, ry) : mobHat(h, ...LIFT_HAT)), true),
}));
// The first one with his hat shot off (vent.js, Dec 6): `lift: 2`. His hat on its own is drawFedora(g, ...LIFT_HAT).
export const LIFT_HAT = ['#a29b8f', '#121216', '#8f887c'];
LIFT_MEN.push({ ...LIFT_MEN[0], id: 'lift0bare', head: headOf('#ecc29c', (h, rx, ry) => slick(h, rx, ry, '#15100c', -0.48), () => {}, true) });
// "The Rocket"'s six (Dec 6, Adrian: make them more entertaining and intimidating, more weapons or tools on them). Films pass `crew`
// 0-5. 0 the lieutenant who gives the signal: a long black overcoat with a fur collar, a fedora with a gold band, a lit cigar, a scar.
// 1 the heavy: a brown leather coat, a flat cap, a black beard, a bat slung across his back. 2 the masked one: a navy pea coat, a knit cap
// and the face covered to the eyes, a hatchet on his hip. 3 bald, a scar over the eye, dark glasses, a bandolier of shells across a grey
// coat. 4 a trilby, a bandolier, a machete in its sheath. 5 a flat cap, a cigarette, a knife at his belt. Every look mine, unseen.
// Torso-local tools: hip at 0, the torso up to -O.torso, facing +x (jacket's frame).
function onTorso(g, P, r, draw) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  draw(O.torso);
  g.restore();
}
// A leather band from the near shoulder down to the far hip, brass shells along it.
function crewBandolier(g, P, r) {
  onTorso(g, P, r, (T) => {
    const a = [O.top * 0.55, -T + 0.6];
    const b = [-O.bot * 0.85, -1.2];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    g.save();
    g.translate(a[0], a[1]);
    g.rotate(ang);
    inked(g, '#4a2e1a', () => g.rect(0, -1.3, len, 2.6), 0.8);
    for (let s = 1.6; s < len - 1; s += 1.9) {
      inked(g, '#c9a24a', () => g.rect(s - 0.55, -2.3, 1.1, 2.4), 0.45);
      ell(g, '#8a5a2a', s, -2.3, 0.55, 0.35);
    }
    g.restore();
  });
}
// A fur collar standing up round the neck.
function furCollar(g, P, r) {
  onTorso(g, P, r, (T) => {
    inked(g, '#3a2a1e', () => g.ellipse(0.4, -T + 0.4, 5.6, 2.6, 0, 0, TAU), 1);
    g.fillStyle = 'rgba(255,240,220,.18)';
    for (let x = -4; x < 5; x += 1.4) g.fillRect(x, -T - 1.4, 0.4, 1.4);
  });
}
// At the back hip: a hatchet (head down), a machete in its sheath, or a knife at the belt.
function hipTool(g, P, r, kind) {
  onTorso(g, P, r, () => {
    if (kind === 'hatchet') {
      inked(g, '#6e4a2c', () => g.rect(-O.bot - 1, -6, 1.6, 10), 0.6);
      inked(g, '#8d939c', () => {
        g.moveTo(-O.bot - 1.2, 2);
        g.lineTo(-O.bot - 5, 3);
        g.quadraticCurveTo(-O.bot - 5.6, 5, -O.bot - 4.6, 6.6);
        g.lineTo(-O.bot - 1.2, 5);
        g.closePath();
      }, 0.6);
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.fillRect(-O.bot - 5.2, 3.6, 0.4, 2.4);
    } else if (kind === 'machete') {
      g.save();
      g.translate(-O.bot + 0.5, -2);
      g.rotate(0.5);
      inked(g, '#2a1e16', () => g.roundRect(-1.2, 0, 2.6, 15, 1), 0.6);
      inked(g, '#1a1a1e', () => g.rect(-1, -3.6, 2.2, 3.8), 0.5);
      g.fillStyle = '#c9a24a';
      g.fillRect(-1.3, -0.4, 2.8, 0.6);
      g.restore();
    } else {
      inked(g, '#2a1e16', () => g.roundRect(O.bot * 0.2, -1.4, 1.8, 6, 0.8), 0.5);
      inked(g, '#1a1a1e', () => g.rect(O.bot * 0.2 + 0.1, -3.4, 1.6, 2.2), 0.5);
    }
  });
}
// A bat slung across his back, the grip up behind the far shoulder (drawn before the body).
function slungBat(g, P, r) {
  onTorso(g, P, r, (T) => {
    // Along his back: the barrel low behind the hip, the grip up past the far shoulder.
    const a = [-O.bot - 1.5, 4];
    const b = [-O.top * 0.5 - 2.5, -T - 8];
    g.save();
    g.translate(a[0], a[1]);
    g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    inked(g, '#9a6e44', () => {
      g.moveTo(0, -2.3);
      g.lineTo(L, -0.8);
      g.lineTo(L, 0.8);
      g.lineTo(0, 2.3);
      g.quadraticCurveTo(-2.4, 0, 0, -2.3);
    }, 0.7);
    inked(g, '#1a1a1e', () => g.rect(L - 3, -1, 3.6, 2), 0.5);
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.fillRect(1, -1.9, L - 5, 0.4);
    g.restore();
  });
}
// On the face: a cigar or a cigarette in the mouth's corner, its tip lit.
function smoke(g, rx, ry, cigar) {
  const x = rx * 0.55;
  const y = ry * 0.72;
  inked(g, cigar ? '#5a3a22' : '#f2ede2', () => g.roundRect(x, y - (cigar ? 0.9 : 0.5), cigar ? 5.4 : 4.2, cigar ? 1.8 : 1, 0.5), 0.5);
  ell(g, '#ff7a1a', x + (cigar ? 5.6 : 4.4), y, cigar ? 0.9 : 0.6, cigar ? 0.9 : 0.5);
  ell(g, 'rgba(255,220,140,.8)', x + (cigar ? 5.7 : 4.5), y - 0.2, 0.35, 0.3);
}
const scar = (g, rx, ry) => {
  g.strokeStyle = 'rgba(255,225,205,.75)';
  g.lineWidth = 0.55;
  g.beginPath();
  g.moveTo(rx * 0.18, -ry * 0.05);
  g.lineTo(rx * 0.5, ry * 0.55);
  g.stroke();
  g.strokeStyle = 'rgba(120,60,40,.5)';
  g.lineWidth = 0.3;
  for (const k of [0.25, 0.5, 0.75]) {
    const x = rx * (0.18 + 0.32 * k);
    const y = ry * (-0.05 + 0.6 * k);
    g.beginPath();
    g.moveTo(x - 0.6, y + 0.3);
    g.lineTo(x + 0.6, y - 0.3);
    g.stroke();
  }
};
const beard = (g, rx, ry) => {
  g.fillStyle = '#17110c';
  g.beginPath();
  g.moveTo(-rx * 0.6, ry * 0.45);
  g.quadraticCurveTo(rx * 0.1, ry * 0.95, rx * 1.2, ry * 0.68);
  g.lineTo(rx * 1.2, ry * 1.3);
  g.lineTo(-rx * 0.5, ry * 1.3);
  g.closePath();
  g.fill();
  ell(g, 'rgba(255,255,255,.1)', rx * 0.5, ry * 0.75, rx * 0.3, ry * 0.08);
};
// The face covered to the eyes, knit.
const mask = (g, rx, ry) => {
  g.fillStyle = '#1b1d24';
  g.fillRect(-rx * 1.3, ry * 0.42, rx * 2.6, ry);
  g.fillStyle = 'rgba(255,255,255,.08)';
  for (let x = -rx; x < rx * 1.2; x += 1.3) g.fillRect(x, ry * 0.5, 0.35, ry * 0.7);
};
function knitCap(g, rx, ry) {
  inked(g, '#262a33', () => {
    g.moveTo(-rx * 1.06, ry * -0.1);
    g.quadraticCurveTo(-rx * 1.1, -ry * 1.25, 0, -ry * 1.22);
    g.quadraticCurveTo(rx * 1.1, -ry * 1.25, rx * 1.06, -ry * 0.1);
    g.closePath();
  }, 1.2);
  inked(g, '#1b1e25', () => g.roundRect(-rx * 1.1, -ry * 0.32, rx * 2.2, ry * 0.3, 1), 0.9);
  g.fillStyle = 'rgba(255,255,255,.1)';
  for (let x = -rx * 0.9; x < rx; x += 1.4) g.fillRect(x, -ry * 1.05, 0.35, ry * 0.7);
}
const bald = (g, rx, ry) => {
  ell(g, '#2a1e16', -rx * 0.95, ry * 0.08, rx * 0.22, ry * 0.36);
  ell(g, 'rgba(255,255,255,.3)', rx * 0.05, -ry * 0.72, rx * 0.4, ry * 0.12, -0.2);
};
const plain = (fill) => (g, rx, ry) => slick(g, rx, ry, fill, -0.48);
const CREW = [
  { coat: '#16171c', coatD: '#0c0d10', hem: 14, skin: '#c99a76', inside: (g, rx, ry) => (plain('#15100c')(g, rx, ry), scar(g, rx, ry)),
    outside: (g, rx, ry) => (smoke(g, rx, ry, true), mobHat(g, '#141418', '#c9a24a', '#101014'), snowOnHat(g, rx, ry, 1.3)), fur: true },
  { coat: '#4a3424', coatD: '#30211a', hem: 11, skin: '#e2b48c', inside: (g, rx, ry) => (plain('#17110c')(g, rx, ry), beard(g, rx, ry)),
    outside: (g, rx, ry) => (flatCap(g, rx, ry), snowOnHat(g, rx, ry, 1.08)), bat: true },
  { coat: '#1f2636', coatD: '#141925', hem: 9, skin: '#d6a37c', inside: mask, outside: (g, rx, ry) => knitCap(g, rx, ry), tool: 'hatchet', noScarf: true },
  { coat: '#3e4048', coatD: '#2a2c32', hem: 11, skin: '#b9845e', inside: (g, rx, ry) => (bald(g, rx, ry), scar(g, rx, ry)),
    outside: (g, rx, ry) => mobShades(g, rx, ry), belt: true },
  { coat: '#5b4a36', coatD: '#3e3224', hem: 10.5, skin: '#7a5236', inside: plain('#0f0b08'),
    outside: (g, rx, ry) => (trilby(g), snowOnHat(g, rx, ry, 1.18)), belt: true, tool: 'machete' },
  { coat: '#2c2f38', coatD: '#1b1d23', hem: 10.5, skin: '#ecc29c', inside: plain('#3a2416'),
    outside: (g, rx, ry) => (smoke(g, rx, ry, false), flatCap(g, rx, ry), snowOnHat(g, rx, ry, 1.08)), tool: 'knife' },
].map((m, i) => ({
  id: `crew${i}`,
  back: (h, P, r, t, look) => {
    if (m.bat) slungBat(h, P, r);
    arm(h, r.fS, r.farArm, m.coatD, false, 'fist');
    legs(h, P, r, '#24252b', '#17181c');
    if (m.tool === 'hatchet' || m.tool === 'machete') hipTool(h, P, r, m.tool);
    jacket(h, P, r, { cloth: m.coat, dark: m.coatD, hem: m.hem, stripes: false, tie: look.color, bar: false, square: null, db: i === 0 });
    if (m.belt) crewBandolier(h, P, r);
    if (m.tool === 'knife') hipTool(h, P, r, 'knife');
    if (m.fur) furCollar(h, P, r);
    else if (!m.noScarf) woolScarf(h, P, r, look.color);
  },
  front: (h, r, shape) => arm(h, r.nS, r.nearArm, m.coat, true, shape),
  head: headOf(m.skin, m.inside, m.outside, true),
}));
const dressed = new Map();
function dressOf(C, o) {
  const key = `${C.id}${o.fedora ? 'f' : ''}${o.shades ? 's' : ''}${o.hair ?? ''}`;
  let D = dressed.get(key);
  if (!D) {
    D = { ...C, id: key, head: headOf('#ecc29c', o.hair != null ? mobHair(o.hair) : (h, rx, ry) => slick(h, rx, ry, '#15100c', -0.48), (h, rx, ry) => {
      if (o.shades) mobShades(h, rx, ry);
      if (o.fedora) mobHat(h);
    }, true) };
    dressed.set(key, D);
  }
  return D;
}
const menC = (o) => {
  if (o.lift != null) return LIFT_MEN[o.lift];
  if (o.crew != null) return CREW[o.crew % CREW.length];
  const C = (cold || o.cold ? COLD : MEN)[Math.abs(o.id ?? 0) % MEN.length];
  return o.fedora || o.shades || o.hair != null ? dressOf(C, o) : C;
};
// In a fight (heroes.js stampHero), and in portraits and films.
export const stampMafia = (g, o, look, gun) => stampSniper(g, o, { ...look, cape: 'none' }, gun, menC(o));
export const mafiaBody = (g, o, bob, swing, air, look, reach, gun, draw) => sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, menC(o));

// ---------- Area 1's brute, Big Juno (Nov 27, Adrian: dressed like his men, a little bigger, bossier, "a lil broski", black) ----------
// Drawn 1.2 times everyone's size (sim.js BRUTE_K, by whoever draws him). (Nov 29, Adrian: no shirtless mode any more.)
// Dec 5 rework (Adrian: "a grenade mafia man", grenades on a belt slanted across the chest; the same pass as Emman, Ken and Harry:
// texture, physics, animation). Mine, unseen: a belted double-breasted overcoat in a charcoal twill, collar turned up, brass buttons,
// a flared skirt; a leather bandolier from the near shoulder to the far hip, stitched, a brass buckle, three frags hung from its loops;
// cream shirt, black tie, gold bar; the fedora's band in the team colour (his one thing), snow on the brim; a short stippled beard; a gold
// ring. Live on springs in a fight (`junoSway`): the frags swing as pendulums, the coat's back tail trails on the run, lifts in free fall,
// slaps down on a landing. His own poses: the wind (`juwind`, the tell: weight back, the frag cocked over his shoulder) and the throw
// (`juhurl`, the arm over the top and through, onto the front foot).
const JUNO_SKIN = '#6f4a34';
const JUNO_COAT = '#33303a';
const JUNO_COAT_D = '#16151a';
const JUNO_CUFF = '#0f0e12';
const STRAP = '#94603a';
const BRASS = '#b8913a';
const NADE_S = 0.4;
// While stamping a fight's sprites the coat tail and the strap's frags are left out of the bake: junoUnder/junoOver draw them live.
let JSTAMP = false;
const turnTo = (d) => Math.atan2(-d[0], d[1]);
// The world's down swung by th, carried into the frame g draws in now (mirrored, flipped or rolled). emman.js's.
function downIn(g, th) {
  const m = g.getTransform();
  const det = m.a * m.d - m.b * m.c || 1;
  const wx = Math.sin(th);
  const wy = Math.cos(th);
  const lx = (m.d * wx - m.c * wy) / det;
  const ly = (-m.b * wx + m.a * wy) / det;
  const l = Math.hypot(lx, ly) || 1;
  return [lx / l, ly / l];
}
// A frag at 0,0, fuse head up: an olive cast egg, its grooves, a gold band, the steel head, the gold lever and the ring (powder.js's, small).
function pineapple(g, s) {
  g.save();
  g.scale(s, s);
  const egg = () => g.ellipse(0, 0.4, 4.2, 5.2, 0, 0, TAU);
  inked(g, '#4a5a3c', egg, 1.4);
  g.save();
  g.beginPath();
  egg();
  g.clip();
  ell(g, '#2c3624', 2.4, 1.8, 3.4, 5.4, -0.2);
  ell(g, '#64764f', -1.5, -1.3, 2.2, 3.2, -0.2);
  g.strokeStyle = 'rgba(14,18,10,.6)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const y of [-1.8, 2.2]) {
    g.moveTo(-4.4, y);
    g.quadraticCurveTo(0, y + 1, 4.4, y);
  }
  for (const x of [-1.6, 1.6]) {
    g.moveTo(x, -5);
    g.quadraticCurveTo(x * 1.4, 0.4, x, 5.8);
  }
  g.stroke();
  g.fillStyle = 'rgba(217,180,74,.8)';
  g.fillRect(-4.4, -0.3, 8.8, 1);
  ell(g, 'rgba(255,252,236,.5)', -2.2, -2.6, 0.7, 1.1, -0.4);
  g.restore();
  inked(g, '#4a4d56', () => g.roundRect(-1.8, -7.4, 3.6, 2.6, 0.6), 0.9);
  inked(g, GOLD, () => {
    g.moveTo(1.4, -7.2);
    g.lineTo(4.4, -6.2);
    g.lineTo(4.2, 1.2);
    g.lineTo(3.2, 1.4);
    g.lineTo(3, -5.4);
    g.lineTo(1.2, -5.8);
    g.closePath();
  }, 0.8);
  g.strokeStyle = GOLD;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(-3.2, -7, 1.6, 0, TAU);
  g.stroke();
  g.restore();
}
// A frag hung from its loop at 0,0 along d.
function hangNade(g, d) {
  g.save();
  g.translate(d[0] * 0.5, d[1] * 0.5);
  g.rotate(turnTo(d));
  g.translate(0, 7.6 * NADE_S);
  pineapple(g, NADE_S);
  g.restore();
}
// The bandolier in the torso's frame (hip at 0,0, front +x): near shoulder to far hip, across the chest the head and gun arm leave open;
// the frags' loops along it.
// A function, not consts (as GRAB/HOLD above): read at load they need sniper.js's O before it exists when this file loads first (Dec 6).
const sash = () => [[1, -O.torso - 0.6], [-O.bot - 0.4, -0.4]];
const NADE_U = [0.24, 0.54, 0.84];
const nadePin = (u) => {
  const [SA, SB] = sash();
  return [lerp(SA[0], SB[0], u) - 0.3, lerp(SA[1], SB[1], u) + 1.7];
};
function bandolier(g) {
  const [SA, SB] = sash();
  const a = Math.atan2(SB[1] - SA[1], SB[0] - SA[0]);
  const len = Math.hypot(SB[0] - SA[0], SB[1] - SA[1]);
  g.save();
  g.translate(SA[0], SA[1]);
  g.rotate(a);
  inked(g, STRAP, () => g.roundRect(-1.2, -2.1, len + 2.4, 4.2, 1), 1.2);
  g.fillStyle = 'rgba(255,214,160,.2)';
  g.fillRect(0, -1.6, len, 0.6);
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.fillRect(0, 1, len, 0.6);
  g.strokeStyle = 'rgba(214,176,112,.7)';
  g.lineWidth = 0.3;
  g.setLineDash([0.8, 0.7]);
  g.beginPath();
  g.moveTo(0, -1.1);
  g.lineTo(len, -1.1);
  g.moveTo(0, 1.1);
  g.lineTo(len, 1.1);
  g.stroke();
  g.setLineDash([]);
  // Scuffs on the leather.
  g.fillStyle = 'rgba(255,230,190,.12)';
  for (const u of [0.2, 0.47, 0.9]) g.fillRect(u * len, -0.6, 1.2, 0.4);
  // The loops: a darker tab over the strap at each frag.
  for (const u of NADE_U) {
    inked(g, '#5a3a1e', () => g.roundRect(u * len - 1.2, -2.4, 2.4, 4.8, 0.5), 0.6);
  }
  // The brass buckle high on the chest, its prong.
  inked(g, BRASS, () => g.roundRect(len * 0.14 - 1.6, -2.5, 3.2, 5, 0.6), 0.7);
  g.fillStyle = STRAP;
  g.fillRect(len * 0.14 - 0.7, -1.5, 1.4, 3);
  g.fillStyle = 'rgba(255,240,200,.6)';
  g.fillRect(len * 0.14 - 1.2, -2.1, 2.4, 0.4);
  g.restore();
  // The brass ring at the far hip's end.
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.beginPath();
  g.arc(SB[0] + 0.4, SB[1] + 1.6, 1.3, 0, TAU);
  g.stroke();
  g.strokeStyle = BRASS;
  g.lineWidth = 0.6;
  g.stroke();
}
// A twill: fine diagonal ribs over a box.
function twill(g, x, y, w, h) {
  g.lineWidth = 0.3;
  g.strokeStyle = 'rgba(255,255,255,.05)';
  g.beginPath();
  for (let k = -h; k < w; k += 1.1) {
    g.moveTo(x + k, y + h);
    g.lineTo(x + k + h, y);
  }
  g.stroke();
}
// The overcoat on the torso, its skirt, the shirt and tie, the collar up, lapel, buttons, pocket, belt and bandolier. In films the frags
// hang straight down from the strap; in a fight junoOver draws them live.
function junoCoat(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The skirt to mid-thigh, flared, split at the front, a pocket flap.
  const skirt = () => {
    g.moveTo(-O.bot - 0.4, -1);
    g.quadraticCurveTo(-O.bot - 1.6, 5, -O.bot - 2.4, 10.5);
    g.quadraticCurveTo(0, 12, O.bot + 2, 10.2);
    g.quadraticCurveTo(O.bot + 1.2, 4, O.bot + 0.4, -1);
    g.closePath();
  };
  inked(g, JUNO_COAT_D, skirt, 1.4);
  g.save();
  g.beginPath();
  skirt();
  g.clip();
  twill(g, -10, -1, 20, 13);
  ell(g, 'rgba(255,255,255,.07)', 3.6, 4.5, 2.2, 6, -0.1);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(-3, 1);
  g.quadraticCurveTo(-3.4, 6, -4.6, 10.8);
  g.moveTo(0.6, 1);
  g.lineTo(0.2, 11.2);
  g.moveTo(3.2, 0);
  g.quadraticCurveTo(3.6, 6, 3.4, 11.2);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.18)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(3.7, 0);
  g.quadraticCurveTo(4.1, 6, 3.9, 11);
  g.stroke();
  g.restore();
  inked(g, JUNO_COAT, () => g.roundRect(4.2, 2.4, 3.6, 1.4, 0.4), 0.6);
  // The collar turned up behind the neck.
  inked(g, JUNO_COAT_D, () => {
    g.moveTo(-O.top - 0.6, -T + 1.5);
    g.lineTo(-O.top - 1.4, -T - 3.6);
    g.quadraticCurveTo(-3, -T - 3.2, -1.2, -T - 2.6);
    g.lineTo(-0.4, -T - 0.4);
    g.closePath();
  }, 1.1);
  // The coat's body: twill, the back in shade, the light on the front, a side seam, snow on the shoulder.
  g.beginPath();
  torsoPath(g);
  g.fillStyle = JUNO_COAT;
  g.fill();
  g.save();
  g.clip();
  twill(g, -O.bot - 1, -T - 2, O.bot * 2 + 2, T + 4);
  ell(g, JUNO_COAT_D, -O.bot * 1.2, -T * 0.4, O.bot * 0.8, T * 0.9);
  ell(g, 'rgba(255,255,255,.1)', O.top * 0.5, -T * 0.75, 2.2, 3.2, 0.3);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(-3.6, -T + 1);
  g.quadraticCurveTo(-4.4, -T * 0.4, -4.2, 1);
  g.stroke();
  ell(g, 'rgba(238,243,248,.8)', -O.top * 0.4, -T - 0.4, 3.2, 0.9);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The shirt's V, the black tie, its gold bar.
  inked(g, '#ece4d2', () => {
    g.moveTo(-0.6, -T - 0.5);
    g.lineTo(3.8, -T - 0.1);
    g.lineTo(1.8, -T * 0.5);
    g.closePath();
  }, 1);
  inked(g, '#0d0c10', () => {
    g.moveTo(1.3, -T + 0.3);
    g.lineTo(2.6, -T + 0.4);
    g.lineTo(2.3, -T * 0.52);
    g.lineTo(1.5, -T * 0.52);
    g.closePath();
  }, 0.7);
  g.fillStyle = GOLD;
  g.fillRect(1.1, -T * 0.7, 1.8, 0.5);
  // The wide peaked lapel: a dark edge, a lit one, the notch.
  inked(g, JUNO_COAT_D, () => {
    g.moveTo(4.2, -T + 0.2);
    g.lineTo(5.8, -T + 0.6);
    g.lineTo(5.2, -T * 0.66);
    g.lineTo(6.2, -T * 0.6);
    g.quadraticCurveTo(4.6, -T * 0.42, 3.6, -T * 0.3);
    g.lineTo(2.2, -T * 0.46);
    g.closePath();
  }, 0.7);
  g.strokeStyle = 'rgba(255,255,255,.22)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(4.4, -T + 0.5);
  g.lineTo(2.6, -T * 0.48);
  g.stroke();
  // Double-breasted: two columns of brass buttons under the strap.
  for (const [x, y] of [[3.6, -T * 0.22], [3.7, -T * 0.06], [0.7, -T * 0.22], [0.8, -T * 0.06]]) {
    ell(g, INK, x, y, 0.75, 0.75);
    ell(g, BRASS, x, y, 0.5, 0.5);
    ell(g, 'rgba(255,244,210,.7)', x - 0.15, y - 0.2, 0.18, 0.18);
  }
  // The belt over the coat, a big gold buckle and its prong.
  inked(g, '#0e0d10', () => g.roundRect(-O.bot - 0.5, -2.6, O.bot * 2 + 1, 2.8, 0.8), 0.9);
  g.fillStyle = 'rgba(255,255,255,.14)';
  g.fillRect(-O.bot, -2.3, O.bot * 2, 0.4);
  inked(g, GOLD, () => g.roundRect(1.2, -3.2, 3.2, 4, 0.6), 0.7);
  g.fillStyle = '#0e0d10';
  g.fillRect(2, -2.4, 1.6, 2.4);
  g.fillStyle = '#fff0b8';
  g.fillRect(1.6, -2.9, 2.4, 0.4);
  bandolier(g);
  if (!JSTAMP) for (const u of NADE_U) {
    const [x, y] = nadePin(u);
    g.save();
    g.translate(x, y);
    hangNade(g, [Math.sin(P.lean), Math.cos(P.lean)]);
    g.restore();
  }
  g.restore();
}
// A coat sleeve to the wrist, bulkier than his men's, a turned-back cuff, the mitten; a gold ring on the near hand; a frag in the far hand
// while he winds up.
function junoArm(g, S, A, cloth, near, shape, nade = false) {
  limb(g, O.limbW + 0.6, [S, A.j, A.e], near);
  tube(g, S, A.j, O.upper, cloth, 2.8);
  tube(g, A.j, A.e, O.fore * 0.76, cloth, 2.5);
  const a = angOf(A.j, A.e);
  const c = lerpPt(A.j, A.e, 0.72);
  inked(g, JUNO_CUFF, () => g.ellipse(c[0], c[1], 3.2, 2.1, a + Math.PI / 2, 0, TAU), 0.8);
  g.strokeStyle = 'rgba(255,255,255,.12)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(...lerpPt(S, A.j, 0.3));
  g.lineTo(...lerpPt(S, A.j, 0.8));
  g.stroke();
  if (nade) {
    g.save();
    g.translate(A.e[0], A.e[1]);
    g.rotate(a - Math.PI / 2);
    g.translate(0, 3.4);
    pineapple(g, 0.62);
    g.restore();
  }
  hand(g, A.e, O.handR * (near ? 1.12 : 1.05), shape, a, near);
  if (near) {
    ell(g, INK, A.e[0] - Math.cos(a) * 1.6, A.e[1] - Math.sin(a) * 1.6, 0.9, 0.9);
    ell(g, GOLD, A.e[0] - Math.cos(a) * 1.6, A.e[1] - Math.sin(a) * 1.6, 0.55, 0.55);
  }
}
// The coat's back tail, from its pin at 0,0, hanging down; flap waves the hem.
function coatTail(g, flap) {
  inked(g, JUNO_COAT_D, () => {
    g.moveTo(0.8, -1);
    g.lineTo(5, -1);
    g.quadraticCurveTo(4.6, 6, 3.8, 11.4);
    g.quadraticCurveTo(1.2, 12.4 + flap, -1.6, 11.4 - flap * 0.5);
    g.quadraticCurveTo(-1, 5, 0.8, -1);
  }, 1.3);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(2, 0);
  g.quadraticCurveTo(1.6, 6, 1, 11.6);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.1)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(-0.4, 2);
  g.quadraticCurveTo(-0.8, 7, -1.2, 11);
  g.stroke();
}
// A short beard, close cut: the jaw and chin in shadow, stippled; the brow's light.
function junoFace(g, rx, ry) {
  ell(g, 'rgba(255,220,190,.16)', rx * 0.1, -ry * 0.72, rx * 0.42, ry * 0.12, -0.2);
  ell(g, 'rgba(18,10,6,.46)', rx * 0.3, ry * 0.82, rx * 0.9, ry * 0.3);
  ell(g, 'rgba(18,10,6,.32)', -rx * 0.5, ry * 0.52, rx * 0.42, ry * 0.44);
  g.fillStyle = 'rgba(8,5,3,.45)';
  for (let k = 0; k < 26; k++) g.fillRect(rx * (-0.7 + ((k * 7) % 13) * 0.13), ry * (0.6 + ((k * 5) % 9) * 0.06), 0.5, 0.5);
  g.fillStyle = 'rgba(150,110,80,.3)';
  for (let k = 0; k < 9; k++) g.fillRect(rx * (-0.5 + ((k * 4) % 9) * 0.17), ry * (0.7 + ((k * 3) % 5) * 0.07), 0.4, 0.4);
}
// The fedora, its band in the team colour (setLook's), snow on the crown and brim.
const junoHat = (g, rx, ry) => {
  mobHat(g, '#1c1b21', SCARF, '#121116');
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.fillRect(-rx * 0.8, ry * (BRIM_Y - 0.3), rx * 1.62, ry * 0.05);
  snowOnHat(g, rx, ry, 1.3);
};
// His poses. The wind (k 0-1): weight back on the rear foot, the far arm cocked back over the shoulder with the frag; the gun stays on you.
function windPose(k) {
  const P = stand();
  const e = smooth(k);
  P.lean = lerp(0.02, -0.2, e);
  P.hy += e * 1.2;
  P.arms[1] = [lerp(-0.04, -2.3, e), lerp(0.84, 0.92, e)];
  P.feet = [{ x: 4 + e * 4, y: 0, ang: 0, st: true }, { x: -3 - e * 2, y: 0, ang: 0, st: true }];
  P.nade = true;
  P.face = 'effort';
  return P;
}
// The throw (u 0-1): the arm over the top and through, the weight onto the front foot, the hand open; then back to standing.
function hurlPose(u) {
  const P = stand();
  const go = smooth(clamp(u / 0.25, 0, 1));
  const back = smooth(clamp((u - 0.5) / 0.5, 0, 1));
  const k = go * (1 - back);
  P.lean = lerp(lerp(-0.2, 0.3, go), 0.02, back);
  P.hy += k * 1.6;
  // Over the top: from cocked back (-2.3) through straight up to forward and down (1.3), then hanging again.
  P.arms[1] = [back > 0 ? lerp(1.3, -0.04, back) : lerp(-2.3, 1.3 - TAU, go), lerp(0.95, 0.84, back)];
  P.feet = [{ x: 4 + 5 * k, y: 0, ang: 0, st: true }, { x: -3 - 1.5 * k, y: 0, ang: 0, st: true }];
  P.nade = u < 0.12;
  P.hands = ['fist', u < 0.12 ? 'fist' : 'open'];
  P.face = 'effort';
  return P;
}
let junoAdded = false;
function addJunoStates() {
  if (junoAdded) return;
  junoAdded = true;
  Object.assign(STATES, { juwind: [4, (i) => windPose(i / 3)], juhurl: [6, (i) => hurlPose(i / 5)] });
}
// The fight's wind (o.wind 0-1, client.js from the room's bt) and, the moment it ends, the throw on its own clock (per player).
const HURL_MS = 380;
const WOUND = new Map();
function junoState(o) {
  const t = o.t ?? 0;
  const id = o.id ?? -1;
  if (o.wind > 0) {
    WOUND.set(id, t);
    return ['juwind', Math.min(3, Math.floor(o.wind * 4))];
  }
  const at = WOUND.get(id);
  if (at != null && t - at < HURL_MS && (o.hitAgo ?? 1e9) > HURL_MS) return ['juhurl', Math.min(5, Math.floor(((t - at) / HURL_MS) * 6))];
  return null;
}
// ---------- The coat tail and the frags on springs (the same physics as Emman's and Harry's; the numbers are mine) ----------
// Per player: the tail's swing about the back of his hips (a damped spring: hangs a touch back, trails on the run, lifts in free fall,
// slaps down on a landing, its hem waving with speed) and three pendulums in the world, one per frag (cast iron: short, quick, little drag;
// three lengths so they never swing as one).
const JSWAY = new Map();
const JGRAV = 900;
const NADE_LEN = [4.2, 5, 4.6];
function junoSway(o, r) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  const f = o.f || 1;
  const x = (o.x ?? 0) + r.hip[0] * f;
  const y = (o.y ?? 0) + r.hip[1];
  let S = JSWAY.get(id);
  const dt0 = S ? (t - S.t) / 1000 : 0;
  // New, or back after a gap or a respawn: start at rest.
  if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
    S = { t, x, y, vx: 0, vy: 0, sk: 0.05, skv: 0, fl: 0, gn: [0, 0, 0], gv: [0, 0, 0] };
    JSWAY.set(id, S);
    if (JSWAY.size > 32) JSWAY.delete(JSWAY.keys().next().value);
    return S;
  }
  if (dt0 === 0) return S;
  const dt = Math.min(dt0, 0.05);
  const k = 1 - Math.exp(-dt / 0.03);
  const vx = S.vx + ((x - S.x) / dt0 - S.vx) * k;
  const vy = S.vy + ((y - S.y) / dt0 - S.vy) * k;
  const ax = clamp((vx - S.vx) / dt, -4000, 4000);
  const ay = clamp((vy - S.vy) / dt, -4000, 4000);
  Object.assign(S, { t, x, y, vx, vy });
  const skq = clamp(0.05 + 0.0026 * vx * f + 0.00018 * ax * f + 0.00045 * ay, -0.3, 1.25);
  const pend = (th, w, len, drag, damp) => (-(JGRAV - ay) * Math.sin(th) - (ax + drag * vx) * Math.cos(th)) / len - damp * w;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.skv += (150 * (skq - S.sk) - 8 * S.skv) * h;
    S.sk += S.skv * h;
    for (let j = 0; j < 3; j++) {
      S.gv[j] += pend(S.gn[j], S.gv[j], NADE_LEN[j], 0.3, 3.2) * h;
      S.gn[j] = clamp(S.gn[j] + S.gv[j] * h, -1.2, 1.2);
    }
  }
  S.sk = clamp(S.sk, -0.4, 1.4);
  S.fl = Math.sin(t * 0.021) * clamp(Math.abs(vx) / 220, 0, 1) * 1.4;
  return S;
}
// Drawn live under his baked back (sniper.js C.under): the coat's back tail; over it (C.over): the frags on the strap.
function junoUnder(g, P, r, o, dx) {
  const S = junoSway(o, r);
  const p = add(r.hip, r.R(-O.bot - 0.2, -0.5));
  g.save();
  g.translate(p[0] + dx, p[1]);
  g.rotate(P.lean + S.sk);
  coatTail(g, S.fl);
  g.restore();
}
function junoOver(g, P, r, o, dx) {
  const S = junoSway(o, r);
  NADE_U.forEach((u, i) => {
    const p = add(r.hip, r.R(...nadePin(u)));
    g.save();
    g.translate(p[0] + dx, p[1]);
    hangNade(g, downIn(g, S.gn[i]));
    g.restore();
  });
}
const BRUTE = {
  id: 'jn',
  back: (h, P, r) => {
    junoArm(h, r.fS, r.farArm, JUNO_COAT_D, false, (P.hands || [])[1] || 'fist', !!P.nade);
    legs(h, P, r, '#1f1e24', '#141317');
    junoCoat(h, P, r);
  },
  front: (h, r, shape) => junoArm(h, r.nS, r.nearArm, JUNO_COAT, true, shape),
  head: headOf(JUNO_SKIN, junoFace, junoHat, true),
  state: junoState,
  under: junoUnder,
  over: junoOver,
};
export function stampBrute(g, o, look, gun) {
  addJunoStates();
  JSTAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, BRUTE);
  } finally {
    JSTAMP = false;
  }
}
export function bruteBody(g, o, bob, swing, air, look, reach, gun, draw) {
  addJunoStates();
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, BRUTE);
}

// ---------- The Boss ----------

const COAT = '#1a1a1f';
const COAT_D = '#0f0f13';
// Seated: hips on the cushion, thighs level, the near leg crossed over the far knee, leaning back into the chair.
function seated() {
  const P = stand();
  P.hy = -11;
  P.lean = -0.1;
  P.feet = [{ x: 15, y: -5, ang: -0.3, st: false }, { x: 8, y: 0, ang: 0, st: true }];
  return P;
}
const ARMREST = [9.5, -15.5];
const MOUTH = [4.5, -26];
const FAR_REST = [6, -15.5];
// Where his cigar hand is (units, facing right, feet at 0): on the armrest at lift 0, at his mouth at 1.
export function bossGrip(lift) {
  const u = smooth(clamp(lift, 0, 1));
  return [lerp(ARMREST[0], MOUTH[0], u), lerp(ARMREST[1], MOUTH[1], u)];
}
// Nov 17, third look (Adrian: a real mafia boss, about fifty, black hair, no long hair, broad shoulders, texture; the crown is worn on his
// head under the hat, so the hat shows none). Black hair slicked back, grey at the temples, a heavy black mustache going grey, stubble, a
// scar on the cheek; a black overcoat worn over the shoulders with broad padded shoulders and peaked lapels, a sable collar, over a
// charcoal pinstripe three-piece, a white silk scarf, an oxblood tie with a gold pin, a gold watch chain, a gold ring with a red stone.
// Shapes, colours and texture mine, unconfirmed.
const HAIR = '#16120f';
const HAIR_L = '#3a332e';
const GREY = '#8d8780';
const SKIN = '#d9a47f';
const FUR = '#2a221c';
const FUR_T = '#5a4a3c';
const PIN = '#2a2b33';
const PIN_D = '#18191e';
const TIE = '#5e1216';
const COAT_L = '#26262c';
// His fedora in head coords (facing right): black, a dark oxblood band, the brim snapped down at the front. Exported so a film can knock
// it off and draw it flying (bossHat, centred on the hat: HAT_C below the head's middle).
function fedora(g, rx, ry) {
  inked(g, '#1b1b20', () => {
    g.moveTo(-rx * 0.86, -ry * 0.5);
    g.lineTo(-rx * 0.78, -ry * 1.25);
    g.quadraticCurveTo(-rx * 0.5, -ry * 1.62, -rx * 0.05, -ry * 1.48);
    g.quadraticCurveTo(rx * 0.35, -ry * 1.66, rx * 0.72, -ry * 1.36);
    g.lineTo(rx * 0.86, -ry * 0.5);
    g.closePath();
  }, 1.5);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-rx * 0.3, -ry * 1.45);
  g.quadraticCurveTo(0, -ry * 1.22, rx * 0.32, -ry * 1.44);
  g.stroke();
  ell(g, 'rgba(255,255,255,.09)', rx * 0.36, -ry * 1.2, rx * 0.22, ry * 0.08, -0.2);
  g.fillStyle = '#4a0e12';
  g.fillRect(-rx * 0.85, -ry * 0.8, rx * 1.7, ry * 0.26);
  g.fillStyle = 'rgba(255,255,255,.08)';
  g.fillRect(-rx * 0.85, -ry * 0.8, rx * 1.7, ry * 0.06);
  inked(g, '#141418', () => {
    g.moveTo(-rx * 1.3, -ry * 0.5 - 0.6);
    g.quadraticCurveTo(0, -ry * 0.74, rx * 1.48, -ry * 0.42);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.3, -rx * 1.3, -ry * 0.44);
    g.closePath();
  }, 1.4);
}
export const HAT_C = -12.5;
export function bossHat(g) {
  g.save();
  g.translate(0, -HAT_C);
  fedora(g, O.headRx, O.headRy);
  g.restore();
}
// The crown he wears under the hat (lastcall.js crownArt's shape and colours, at its film size), sitting on his hair.
function headCrown(g, rx, ry) {
  g.save();
  g.translate(rx * 0.05, -ry - 1);
  g.rotate(-0.06);
  g.scale(1.1, 1.1);
  inked(g, '#ecbd4c', () => {
    g.moveTo(-4, 2);
    g.lineTo(-4.4, -2.6);
    g.lineTo(-2.2, -0.6);
    g.lineTo(0, -4);
    g.lineTo(2.2, -0.6);
    g.lineTo(4.4, -2.6);
    g.lineTo(4, 2);
    g.closePath();
  }, 0.6);
  g.fillStyle = 'rgba(255,250,220,.7)';
  g.fillRect(-3.4, 0.3, 6.8, 0.6);
  ell(g, '#b81c1c', 0, 0.6, 0.9, 0.9);
  g.restore();
}
// Black, heavy, grey at the ends, turned down past the corners of his mouth; it hides the mouth.
function mustache(g, rx, ry) {
  const x = rx * 0.3;
  const y = ry * 0.68;
  inked(g, HAIR, () => {
    g.moveTo(x - 4.4, y + 2.4);
    g.quadraticCurveTo(x - 3.4, y - 1.6, x, y - 1.1);
    g.quadraticCurveTo(x + 3.6, y - 2, x + 6, y + 0.4);
    g.quadraticCurveTo(x + 7, y + 2.4, x + 6.3, y + 3.9);
    g.quadraticCurveTo(x + 5.2, y + 2.1, x + 3, y + 1.7);
    g.quadraticCurveTo(x + 0.6, y + 2.4, x, y + 1.4);
    g.quadraticCurveTo(x - 1.6, y + 2.4, x - 3.3, y + 2.1);
    g.quadraticCurveTo(x - 4, y + 3.1, x - 4.4, y + 2.4);
    g.closePath();
  }, 0.9);
  // Combed strands, a few grey ones, the light along its top.
  g.lineWidth = 0.35;
  for (const [k, c] of [[-2.8, GREY], [-1.6, HAIR_L], [-0.4, HAIR_L], [1, HAIR_L], [2.2, GREY], [3.4, HAIR_L], [4.6, HAIR_L], [5.4, GREY]]) {
    g.strokeStyle = c;
    g.beginPath();
    g.moveTo(x + k, y - 0.5);
    g.lineTo(x + k + (k < 0.5 ? -0.7 : 0.8), y + 1.7);
    g.stroke();
  }
  ell(g, 'rgba(255,255,255,.18)', x + 1.6, y - 0.5, 2.6, 0.45, -0.1);
}
// His face, clipped to the head: black hair slicked straight back with comb lines and a shine, grey at the temple; a jaw dark with
// stubble; a pale scar across the near cheek; a line or two of fifty years. bare: no hat over it (the hair's top shows).
function bossFaceArt(g, rx, ry) {
  // Warm light from the front, the jaw and the back of the head in shade.
  ell(g, 'rgba(255,226,196,.22)', rx * 0.4, -ry * 0.15, rx * 0.45, ry * 0.4);
  ell(g, 'rgba(120,64,36,.2)', -rx * 0.9, ry * 0.3, rx * 0.55, ry * 1.1);
  // The stubble: a dark wash over the jaw and chin, then flecks.
  g.fillStyle = 'rgba(52,40,34,.22)';
  g.beginPath();
  g.moveTo(-rx * 0.35, ry * 0.45);
  g.quadraticCurveTo(rx * 0.2, ry * 0.55, rx * 1.05, ry * 0.42);
  g.lineTo(rx * 1.05, ry * 1.1);
  g.lineTo(-rx * 0.35, ry * 1.1);
  g.closePath();
  g.fill();
  const r = seededLocal(77);
  g.fillStyle = 'rgba(40,30,26,.35)';
  for (let i = 0; i < 70; i++) {
    const x = -rx * 0.3 + r() * rx * 1.3;
    const y = ry * (0.55 + r() * 0.5);
    g.fillRect(x, y, 0.28, 0.28);
  }
  // Fifty years: one line across the brow, a crease from the nose; the scar.
  g.strokeStyle = 'rgba(110,58,34,.42)';
  g.lineWidth = 0.45;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(rx * 0.1, -ry * 0.18);
  g.quadraticCurveTo(rx * 0.36, -ry * 0.25, rx * 0.62, -ry * 0.17);
  g.moveTo(rx * 0.66, ry * 0.5);
  g.quadraticCurveTo(rx * 0.66, ry * 0.7, rx * 0.76, ry * 0.86);
  g.stroke();
  g.strokeStyle = 'rgba(240,200,180,.85)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(rx * 0.5, ry * 0.52);
  g.lineTo(rx * 0.86, ry * 0.3);
  g.stroke();
  g.strokeStyle = 'rgba(130,60,50,.5)';
  g.lineWidth = 0.25;
  for (const k of [0.3, 0.55, 0.8]) {
    const x = lerp(rx * 0.5, rx * 0.86, k);
    const y = lerp(ry * 0.52, ry * 0.3, k);
    g.beginPath();
    g.moveTo(x - 0.4, y - 0.5);
    g.lineTo(x + 0.4, y + 0.5);
    g.stroke();
  }
}
// A small fixed scatter (the head is baked into a sprite, so this runs once per sprite).
function seededLocal(s) {
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
// His hair (Nov 17, Adrian: the flat black cap looked out of place; texture it): a slicked-back pompadour with a little lift over the
// crown, its own outline, swept strands in two tones, a cool shine along the top, grey threads at the temple, tapered at the nape.
function hairPath(g, rx, ry) {
  g.moveTo(rx * 0.44, -ry * 0.64);
  g.bezierCurveTo(rx * 0.3, -ry * 1.14, -rx * 0.5, -ry * 1.16, -rx * 0.96, -ry * 0.62);
  g.bezierCurveTo(-rx * 1.14, -ry * 0.2, -rx * 1.1, ry * 0.4, -rx * 0.86, ry * 0.68);
  g.quadraticCurveTo(-rx * 0.6, ry * 0.72, -rx * 0.36, ry * 0.56);
  g.lineTo(-rx * 0.18, ry * 0.5);
  g.quadraticCurveTo(-rx * 0.2, ry * 0.05, -rx * 0.08, -ry * 0.28);
  g.quadraticCurveTo(rx * 0.12, -ry * 0.55, rx * 0.44, -ry * 0.64);
  g.closePath();
}
function bossHair(g, rx, ry) {
  g.beginPath();
  hairPath(g, rx, ry);
  g.fillStyle = HAIR;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(0,0,0,.4)', -rx * 0.95, ry * 0.35, rx * 0.45, ry * 0.6);
  ell(g, 'rgba(255,255,255,.06)', -rx * 0.15, -ry * 0.82, rx * 0.6, ry * 0.2, -0.1);
  // Swept strands: low ones from the brow run back to the nape, high ones over the crown to the back of the head.
  for (let i = 0; i < 15; i++) {
    const k = i / 14;
    g.strokeStyle = i % 3 === 1 ? '#0a0807' : HAIR_L;
    g.lineWidth = i % 3 === 1 ? 0.6 : 0.42;
    g.beginPath();
    g.moveTo(lerp(rx * 0.38, -rx * 0.05, k), lerp(-ry * 0.6, -ry * 1.08, k));
    g.quadraticCurveTo(-rx * (0.3 + 0.35 * k), -ry * (0.88 + 0.2 * k), -rx * (0.98 + 0.08 * k), lerp(ry * 0.62, -ry * 0.35, k));
    g.stroke();
  }
  // Grey threads at the temple and over the ear.
  g.strokeStyle = 'rgba(170,164,156,.75)';
  g.lineWidth = 0.32;
  for (const d of [0, 0.06, 0.12, 0.2]) {
    g.beginPath();
    g.moveTo(-rx * (0.1 + d), -ry * (0.22 - d));
    g.quadraticCurveTo(-rx * (0.28 + d), ry * 0.1, -rx * (0.24 + d * 1.4), ry * (0.46 + d * 0.3));
    g.stroke();
  }
  // The shine along the top.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(205,214,228,.38)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(rx * 0.18, -ry * 0.92);
  g.quadraticCurveTo(-rx * 0.25, -ry * 1.04, -rx * 0.72, -ry * 0.82);
  g.stroke();
  g.strokeStyle = 'rgba(205,214,228,.18)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(rx * 0.05, -ry * 0.8);
  g.quadraticCurveTo(-rx * 0.35, -ry * 0.9, -rx * 0.8, -ry * 0.62);
  g.stroke();
  g.restore();
  g.beginPath();
  hairPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.1;
  g.stroke();
}
// His head: o.hat false leaves it off (knocked off, then lost: Area 3 on); o.crown shows the crown on his hair once the hat is gone.
function bossHead(o) {
  return (g, face, blink, lk) => {
    const rx = O.headRx;
    const ry = O.headRy;
    face = HARD[face] ?? face;
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = SKIN;
    g.fill();
    g.save();
    g.clip();
    bossFaceArt(g, rx, ry);
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    bossHair(g, rx, ry);
    // On his feet, the Undertaker Fedora's shade over his eyes first, then the hat over all.
    if (o.don && o.hat) asDon(() => hatShade(g, rx, ry));
    drawFace(g, face, blink, lk);
    if (o.don && cigar) smoke(g, rx, ry, true);
    mustache(g, rx, ry);
    if (o.don && o.hat) asDon(() => wearCap(g, rx, ry, ry / 12));
    else if (o.hat) fedora(g, rx, ry);
    else if (o.crown) headCrown(g, rx, ry);
  };
}
// Dec 8, Area 13's Kennel Block (cage.js): beaten for the Black Case's code. His near eye swollen shut, a cut over the far brow bleeding
// down his face, a split lip, a bruise; hair pulled out of place. Drawn over his own head, facing right. Mine, unseen.
function hurtHead(head) {
  return (g, face, blink, lk) => {
    head(g, face, blink, lk);
    const ry = O.headRy;
    const e = [O.headRx * 0.46, ry * 0.42];
    g.fillStyle = 'rgba(110,40,36,.26)';
    g.beginPath();
    g.ellipse(e[0] + 0.6, e[1] + 1.2, 4.6, 3.8, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#5c2420';
    g.beginPath();
    g.ellipse(e[0], e[1], 2.8, 2.2, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,196,176,.28)';
    g.beginPath();
    g.ellipse(e[0] - 0.5, e[1] - 1, 1.6, 0.8, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(e[0] - 1.8, e[1] + 0.3);
    g.lineTo(e[0] + 1.8, e[1] + 0.5);
    g.stroke();
    g.strokeStyle = '#6a0c0a';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-2.6, ry * 0.14);
    g.lineTo(1.8, ry * 0.06);
    g.stroke();
    g.strokeStyle = '#7e1210';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0.2, ry * 0.15);
    g.quadraticCurveTo(-0.6, ry * 0.5, 1.4, ry * 0.95);
    g.stroke();
    g.fillStyle = '#7e1210';
    g.beginPath();
    g.ellipse(8.4, ry * 0.88, 1.3, 0.9, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(8, ry * 0.9);
    g.lineTo(8.6, ry * 1.08);
    g.lineTo(9.1, ry * 0.9);
    g.fill();
    g.strokeStyle = '#16120f';
    g.lineWidth = 0.9;
    for (const [a, b] of [[[-6, -ry * 0.78], [-9.5, -ry * 1.08]], [[-3, -ry * 0.88], [-4.5, -ry * 1.16]], [[-8.6, -ry * 0.5], [-12, -ry * 0.62]]]) {
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.stroke();
    }
  };
}
// Fine diagonal weave and a soft light down the lit side, inside whatever path is current (the cloth's own shape).
function weave(h, x0, y0, w, hgt, a = 0.05) {
  h.save();
  h.clip();
  h.strokeStyle = `rgba(255,255,255,${a})`;
  h.lineWidth = 0.25;
  for (let x = x0 - hgt; x < x0 + w; x += 1.1) {
    h.beginPath();
    h.moveTo(x, y0 + hgt);
    h.lineTo(x + hgt * 0.6, y0);
    h.stroke();
  }
  h.restore();
}
// The suit under it all, then the overcoat worn over the shoulders like a cape: broad padded shoulders past his own, its fronts falling
// open (len: how far down), wide peaked lapels with a sheen, the white silk scarf, the sable collar.
function bossSuit(h, P, r, len, square) {
  jacket(h, P, r, { cloth: PIN, dark: PIN_D, hem: Math.min(len, 5), stripes: true, tie: TIE, bar: true, square, chain: true });
  const T = O.torso;
  const W = O.top + 4.2;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  // The back half of the coat, hung off the far shoulder.
  const back = () => {
    h.moveTo(-1, -T - 1.6);
    h.quadraticCurveTo(-W - 0.6, -T - 1.8, -W, -T + 2.4);
    h.quadraticCurveTo(-O.bot - 3.4, -T * 0.3, -O.bot - 3, len);
    h.lineTo(-O.bot + 1.6, len);
    h.quadraticCurveTo(-O.bot + 1, -T * 0.4, -O.top + 1.4, -T + 1.6);
    h.closePath();
  };
  inked(h, COAT, back, 1.4);
  h.beginPath();
  back();
  weave(h, -W - 2, -T - 2, W + 4, T + len + 2);
  // The front half, off the near shoulder, its lapel.
  const front = () => {
    h.moveTo(1.5, -T - 1.6);
    h.quadraticCurveTo(W + 0.6, -T - 1.8, W, -T + 2.4);
    h.quadraticCurveTo(O.bot + 2.6, -T * 0.4, O.bot + 2.2, len);
    h.lineTo(O.bot - 1.8, len);
    h.quadraticCurveTo(O.bot - 1.6, -T * 0.45, 4, -T + 2.2);
    h.closePath();
  };
  inked(h, COAT, front, 1.4);
  h.beginPath();
  front();
  weave(h, 0, -T - 2, W + 4, T + len + 2);
  // The lapel: a peaked fold with a satin sheen down its edge.
  inked(h, COAT_L, () => {
    h.moveTo(4.2, -T + 1.4);
    h.lineTo(6.8, -T + 0.6);
    h.lineTo(6.1, -T + 2.6);
    h.lineTo(O.bot - 0.6, -T * 0.35);
    h.lineTo(O.bot - 1.6, -T * 0.32);
    h.closePath();
  }, 0.8);
  h.strokeStyle = 'rgba(255,255,255,.22)';
  h.lineWidth = 0.4;
  h.beginPath();
  h.moveTo(4.6, -T + 1.6);
  h.lineTo(O.bot - 1.4, -T * 0.36);
  h.stroke();
  // Padded shoulders: the light across their tops.
  for (const s of [-1, 1]) {
    h.strokeStyle = 'rgba(255,255,255,.16)';
    h.lineWidth = 0.7;
    h.beginPath();
    h.moveTo(s * 2.5, -T - 1.4);
    h.quadraticCurveTo(s * (W - 0.6), -T - 1.6, s * (W - 0.4), -T + 1.4);
    h.stroke();
  }
  // The white silk scarf, both ends down the chest, a fold of light, fringed.
  for (const [x0, x1] of [[-1.4, -2.4], [4.4, 4.9]]) {
    inked(h, '#efe9dc', () => {
      h.moveTo(x0 - 0.9, -T + 0.2);
      h.lineTo(x0 + 0.9, -T + 0.2);
      h.lineTo(x1 + 0.9, -T * 0.22);
      h.lineTo(x1 - 0.9, -T * 0.22);
      h.closePath();
    }, 0.8);
    h.strokeStyle = 'rgba(170,160,145,.7)';
    h.lineWidth = 0.3;
    h.beginPath();
    h.moveTo(x0 + 0.3, -T + 0.6);
    h.lineTo(x1 + 0.3, -T * 0.28);
    h.stroke();
    for (let k = -0.6; k <= 0.6; k += 0.4) {
      h.beginPath();
      h.moveTo(x1 + k, -T * 0.22);
      h.lineTo(x1 + k, -T * 0.22 + 1);
      h.stroke();
    }
  }
  // The sable collar across the shoulders: tufts, then the guard hairs catching the light.
  const fur = [[-W + 0.6, -T + 0.4], [-W + 3, -T - 1.2], [-1.8, -T - 1.6], [1, -T - 1.7], [3.8, -T - 1.4], [W - 2.6, -T - 1], [W - 0.4, -T + 0.6]];
  for (const [x, y] of fur) inked(h, FUR, () => h.ellipse(x, y, 2.4, 1.9, 0, 0, TAU), 0.9);
  for (const [x, y] of fur) ell(h, FUR, x, y, 2.1, 1.6);
  h.lineWidth = 0.3;
  for (const [i, [x, y]] of fur.entries()) {
    for (let k = -1; k <= 1; k++) {
      h.strokeStyle = (i + k) % 2 ? FUR_T : 'rgba(150,130,110,.6)';
      h.beginPath();
      h.moveTo(x + k * 0.8, y + 0.6);
      h.lineTo(x + k * 1.1 - 0.3, y - 1.4);
      h.stroke();
    }
  }
  h.restore();
}
function bossArm(h, r, shape) {
  arm(h, r.nS, r.nearArm, COAT, true, shape);
  const a = angOf(r.nearArm.j, r.nearArm.e);
  const [x, y] = r.nearArm.e;
  const p = rot(O.handR * 0.4, -O.handR * 0.55, a);
  inked(h, GOLD, () => h.ellipse(x + p[0], y + p[1], 1.2, 0.8, a, 0, TAU), 0.6);
  ell(h, '#b81c1c', x + p[0], y + p[1], 0.55, 0.45);
}
// His head's middle when seated (units, facing right, feet at 0): where a film puts the hat it knocks off, and the crown it takes.
export function bossHeadAt() {
  const P = seated();
  const sh = rot(0, -O.torso, P.lean);
  const hd = rot(1, -(O.headRy - 1.5), P.lean * 0.5);
  return [P.hx + sh[0] + hd[0], P.hy + sh[1] + hd[1]];
}
// Where the crown sits on him, the same units.
export const bossCrownAt = () => {
  const [x, y] = bossHeadAt();
  return [x + O.headRx * 0.05, y - O.headRy - 1];
};

// The Boss seated facing right, feet on the floor at 0, in body units. lift 0-1 brings the cigar hand to his mouth (the film draws the
// cigar). hat false: off (knocked off; lost for good once `bare`, Area 3 on); without it the crown shows on his head unless `bare`.
export function bossBody(g, { lift = 0, t = 0, bare = false, hat = !bare, pose = null, reach = null, hurt = false }) {
  const C = {
    id: `boss${bare ? 'N' : ''}${hat ? '' : 'h'}${hurt ? 'w' : ''}`,
    maxK: SHARP,
    back: (h, P, r) => {
      arm(h, r.fS, r.farArm, COAT_D, false, 'fist');
      legs(h, P, r, '#1e1f25', '#141519');
      // The overcoat's skirt over his lap to the knee.
      const kn = r.legs[0].j;
      const hp = r.hip;
      inked(h, COAT_D, () => {
        h.moveTo(hp[0] - O.bot - 0.6, hp[1] - 2);
        h.lineTo(kn[0] - 0.5, kn[1] - 2.6);
        h.quadraticCurveTo(kn[0] + 1.6, kn[1], kn[0] - 0.6, kn[1] + 2.6);
        h.lineTo(hp[0] - O.bot - 1.4, hp[1] + 4.5);
        h.closePath();
      }, 1.4);
      bossSuit(h, P, r, 4, GOLD);
    },
    front: (h, r) => bossArm(h, r, 'grip'),
    head: hurt ? hurtHead(bossHead({ hat, crown: !bare })) : bossHead({ hat, crown: !bare }),
  };
  sniperBody(g, { t, pose: pose ?? seated() }, 0, 0, false, LOOK, reach ?? [FAR_REST, bossGrip(lift)], null, null, C);
}

// ---------- The Boss on his feet (Area 2's vault, Nov 16): the fight, and the hotel's films ----------
// Dec 16 (Adrian: "use our mafia clothes as reference ... yes you are changing his appearance ... wear him a cape too so that he is more
// intimidating"): on his feet he wears the Don's pieces (wardrobe.js), the Undertaker Fedora over his own face (no Black Silk: the
// mustache is his), the Pallbearer Double, the Wake Pinstripes and the Widow's Cape let down to his calves. His gold ring stays. Seated
// he keeps the old overcoat for now. The length and flare are mine, unseen.
const BOSS_W = { cap: 1, mask: 0, top: 2, bot: 1, back: 2 };
let capeFlare = 0;
let cigar = false;
// His poster (poster.js): the cape thrown out behind him and a lit cigar under the mustache; everything else draws it hanging, no cigar.
// on: true, or how far out the cape is thrown (0-1; his live poster lets the gust do the rest, wardrobe.js `capeWind`).
export const bossPoster = (on) => {
  capeFlare = on === true ? 1 : +on || 0;
  cigar = !!on;
};
const asDon = (f) => wearDon(BOSS_W, { len: capeFlare ? 12 : 9, flare: capeFlare }, f);
export const BOSS_STAND = {
  id: 'bossS',
  maxK: SHARP,
  back: (h, P, r, t, look) => asDon(() => SNIPER_C.back(h, P, r, t, { ...look, slung: false, holster: false })),
  front: (h, r, shape) => {
    asDon(() => SNIPER_C.front(h, r, shape));
    const a = angOf(r.nearArm.j, r.nearArm.e);
    const [x, y] = r.nearArm.e;
    const p = rot(O.handR * 0.4, -O.handR * 0.55, a);
    inked(h, GOLD, () => h.ellipse(x + p[0], y + p[1], 1.2, 0.8, a, 0, TAU), 0.6);
    ell(h, '#b81c1c', x + p[0], y + p[1], 0.55, 0.45);
  },
  head: bossHead({ hat: true, don: true }),
};
// In the fight (heroes.js stampHero, MAFIA with `o.boss`), and on his feet in films after it: Area 3 on, the crown gone (the Illusionist
// kicked his hat off and took it); he picks the hat back up before the fight (Through the Wall), so it looks the same as BOSS_STAND.
const BOSS_BARE = { ...BOSS_STAND, id: 'bossB' };
// Bareheaded, between the kick and picking the hat back up.
const BOSS_HATLESS = { ...BOSS_STAND, id: 'bossH', head: bossHead({ hat: false, crown: false, don: true }) };
export const stampBoss = (g, o, look, gun) => stampSniper(g, o, { ...look, cape: 'none' }, gun, BOSS_BARE);
// o.bare: the crown gone; o.hatless: the hat off too.
export const bossStandBody = (g, o, reach = null, gun = null, draw = null, look = LOOK) => sniperBody(g, o, 0, 0, false, { ...look, cape: 'none' }, reach, gun, draw, o.hatless ? BOSS_HATLESS : o.bare ? BOSS_BARE : BOSS_STAND);

// ---------- His five captains and the Messenger (the hotel's War Room, Nov 16) ----------
// Adrian: five, "make them look like real captains"; the looks below are mine (confirmed Nov 16). Films only, drawn with captainBody.
// 0 the Accountant: grey hair, round glasses, waistcoat, sleeves rolled. 1 the Enforcer: huge (the film draws him big), jacket off, a
// shoulder holster, his broken nose taped. 2 the Old Man: white hair, a medal on the lapel (the film gives him the cane). 3 the Smoker:
// a scar through one brow (the film gives him the cigar; his hat is on the table). 4 the Young One: slick hair, gold watch, light suit.
// 5 the Messenger: younger, no hat, messy hair, tie pulled loose, waistcoat open, sleeves rolled; the film makes him sweat.
const SHIRT = '#ece6d8';
const SHIRT_D = '#c9c2b2';
function glasses(g, rx, ry) {
  g.strokeStyle = INK;
  g.lineWidth = 0.75;
  const a = 3.1;
  const b = 2.8;
  for (const [x, r] of [[-rx * 0.06, a], [rx * 0.46, b]]) {
    g.fillStyle = 'rgba(220,235,255,.18)';
    g.beginPath();
    g.ellipse(x, ry * 0.42, r, r * 0.86, 0, 0, TAU);
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.moveTo(-rx * 0.06 + a, ry * 0.4);
  g.quadraticCurveTo(rx * 0.2, ry * 0.3, rx * 0.46 - b, ry * 0.4);
  g.moveTo(-rx * 0.06 - a, ry * 0.4);
  g.lineTo(-rx * 0.62, ry * 0.3);
  g.stroke();
  ell(g, 'rgba(255,255,255,.55)', -rx * 0.06 + 1.2, ry * 0.42 - 1.2, 0.8, 0.4, -0.5);
}
// Seddy's (Nov 17, Adrian): big round silver rims, apart, joined by a straight bar across the nose.
function seddyGlasses(g, rx, ry) {
  const y = ry * 0.42;
  const L = [[-rx * 0.12, 3.4], [rx * 0.56, 3.1]];
  const path = () => {
    g.beginPath();
    for (const [x, r] of L) {
      g.moveTo(x + r, y);
      g.ellipse(x, y, r, r, 0, 0, TAU);
    }
    g.moveTo(L[0][0] + L[0][1], y);
    g.lineTo(L[1][0] - L[1][1], y);
    g.moveTo(L[0][0] - L[0][1], y);
    g.lineTo(-rx * 0.66, y - ry * 0.08);
  };
  g.fillStyle = 'rgba(220,235,255,.16)';
  for (const [x, r] of L) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  path();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  g.strokeStyle = '#c9ced6';
  g.lineWidth = 0.7;
  g.stroke();
  ell(g, 'rgba(255,255,255,.6)', L[0][0] + 1.3, y - 1.4, 0.9, 0.45, -0.5);
  ell(g, 'rgba(255,255,255,.5)', L[1][0] + 1.2, y - 1.3, 0.8, 0.4, -0.5);
}
// Seddy's hair: a high hairline for a big forehead, parted on the far side and swept over in one heavy lock toward the front.
function sideSwept(g, rx, ry, fill) {
  // Nov 17 (Adrian): lower, a smaller forehead.
  g.save();
  g.translate(0, ry * 0.2);
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * 0.1);
  g.quadraticCurveTo(-rx * 0.7, -ry * 0.55, -rx * 0.1, -ry * 0.78);
  g.quadraticCurveTo(rx * 0.5, -ry * 0.86, rx * 0.95, -ry * 0.62);
  g.lineTo(rx * 1.2, -ry * 1.3);
  g.lineTo(-rx * 1.2, -ry * 1.3);
  g.closePath();
  g.fill();
  // The lock swept over from the part, its tip hanging a little at the front.
  g.beginPath();
  g.moveTo(-rx * 0.45, -ry * 0.98);
  g.quadraticCurveTo(rx * 0.35, -ry * 1.12, rx * 0.95, -ry * 0.72);
  g.quadraticCurveTo(rx * 1.02, -ry * 0.5, rx * 0.86, -ry * 0.4);
  g.quadraticCurveTo(rx * 0.6, -ry * 0.62, -rx * 0.05, -ry * 0.74);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(-rx * 0.3, -ry * 0.9);
  g.quadraticCurveTo(rx * 0.35, -ry * 0.98, rx * 0.85, -ry * 0.62);
  g.stroke();
  // The part.
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.moveTo(-rx * 0.5, -ry * 0.98);
  g.lineTo(-rx * 0.85, -ry * 0.6);
  g.stroke();
  g.restore();
}
function holster(h, P, r) {
  const T = O.torso;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  h.strokeStyle = INK;
  h.lineWidth = 2.2;
  h.beginPath();
  h.moveTo(-3.6, -T + 0.6);
  h.quadraticCurveTo(-1, -T * 0.55, -4.8, -T * 0.3);
  h.moveTo(3.4, -T + 0.8);
  h.quadraticCurveTo(0.6, -T * 0.6, -4.8, -T * 0.3);
  h.stroke();
  h.strokeStyle = '#5a3a22';
  h.lineWidth = 1.2;
  h.stroke();
  inked(h, '#4a2e1a', () => h.roundRect(-7.2, -T * 0.42, 3.6, 5.6, 1), 0.9);
  inked(h, '#1a1b20', () => h.rect(-6.6, -T * 0.42 - 1.4, 2.2, 2), 0.6);
  h.restore();
}
function waistcoat(h, P, r, cloth, dark, open = false) {
  const T = O.torso;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  inked(h, cloth, () => {
    h.moveTo(-O.bot + 0.4, 0.6);
    h.lineTo(-O.top + 0.4, -T + 1.2);
    h.lineTo(open ? -0.2 : 0.8, -T * 0.5);
    h.lineTo(open ? 0.4 : 1.8, -T * 0.5);
    h.lineTo(O.top - 0.2, -T + 1.4);
    h.lineTo(O.bot - 0.6, 0.6);
    h.closePath();
  }, 1.1);
  if (!open) for (let k = 0; k < 3; k++) ell(h, dark, 1.6, -T * 0.42 + k * 2.6, 0.45, 0.45);
  h.restore();
}
function medal(h, P, r) {
  const T = O.torso;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  inked(h, '#9a1c18', () => h.rect(-3.4, -T * 0.78, 1.8, 2.4), 0.5);
  inked(h, '#e8c25a', () => h.arc(-2.5, -T * 0.6, 1.3, 0, TAU), 0.6);
  h.restore();
}
const CAPTAINS = [
  {
    id: 'cap0', hair: '#8e8a84',
    back: (h, P, r, look) => {
      arm(h, r.fS, r.farArm, SHIRT_D, false, 'fist', true);
      legs(h, P, r, '#2c2a28', '#1c1a18');
      jacket(h, P, r, { cloth: SHIRT, dark: SHIRT_D, hem: 2, stripes: false, tie: '#2a3a5a', bar: false, square: null });
      waistcoat(h, P, r, '#6b5a44', '#3e3224');
    },
    sleeve: SHIRT, rolled: true, out: (h, rx, ry) => glasses(h, rx, ry),
  },
  {
    id: 'cap1', hair: '#1c1612', buzz: true,
    back: (h, P, r, look) => {
      arm(h, r.fS, r.farArm, SHIRT_D, false, 'fist', true);
      legs(h, P, r, '#26272c', '#18191d');
      jacket(h, P, r, { cloth: SHIRT, dark: SHIRT_D, hem: 2, stripes: false, tie: look.color, bar: false, square: null });
      holster(h, P, r);
    },
    sleeve: SHIRT, rolled: true,
    out: (h, rx, ry) => {
      // The tape across his broken nose.
      const x = rx * 0.2;
      const y = ry * 0.55;
      inked(h, '#efe6d2', () => h.roundRect(x - 2.6, y - 0.7, 5.2, 1.4, 0.4), 0.5);
      inked(h, '#efe6d2', () => h.roundRect(x - 0.7, y - 2.4, 1.4, 4.8, 0.4), 0.5);
    },
  },
  {
    id: 'cap2', hair: '#e8e4dc', tufts: true,
    back: (h, P, r, look) => {
      arm(h, r.fS, r.farArm, '#1e2026', false, 'fist');
      legs(h, P, r, '#24252b', '#17181c');
      jacket(h, P, r, { cloth: '#2c2e36', dark: '#1e2026', hem: 6, stripes: true, tie: '#5a1414', bar: true, square: '#efe9dc' });
      medal(h, P, r);
    },
    sleeve: '#2c2e36',
  },
  {
    id: 'cap3', hair: '#120e0b', scar: true,
    back: (h, P, r, look) => {
      arm(h, r.fS, r.farArm, '#2a2020', false, 'fist');
      legs(h, P, r, '#26201f', '#181413');
      jacket(h, P, r, { cloth: '#3e3130', dark: '#2a2020', hem: 5.5, stripes: true, tie: look.color, bar: true, square: '#d9a441' });
    },
    sleeve: '#3e3130',
    out: (h, rx, ry) => {
      h.strokeStyle = 'rgba(240,206,186,.95)';
      h.lineWidth = 0.8;
      h.beginPath();
      h.moveTo(rx * 0.3, ry * 0.02);
      h.lineTo(rx * 0.62, ry * 0.7);
      h.stroke();
    },
  },
  {
    id: 'cap4', hair: '#2a1a10', shine: true,
    back: (h, P, r, look) => {
      arm(h, r.fS, r.farArm, '#454852', false, 'fist');
      legs(h, P, r, '#4a4d56', '#34363d');
      jacket(h, P, r, { cloth: '#62666f', dark: '#454852', hem: 5, stripes: false, tie: look.color, bar: true, square: '#ece6d8' });
    },
    sleeve: '#62666f', watch: true,
  },
  {
    id: 'msg', hair: '#141216', side: true,
    back: (h, P, r, look) => {
      arm(h, r.fS, r.farArm, SHIRT_D, false, 'open', true);
      legs(h, P, r, '#33302c', '#22201d');
      jacket(h, P, r, { cloth: SHIRT, dark: SHIRT_D, hem: 2, stripes: false, tie: '#5a2a1a', bar: false, square: null });
      waistcoat(h, P, r, '#3a3e48', '#22252c', true);
    },
    // Nov 17 (Adrian): Seddy wears real nerd round glasses.
    sleeve: SHIRT, rolled: true, out: seddyGlasses,
  },
];
const capHair = (m) => (h, rx, ry) => {
  if (m.buzz) return ell(h, m.hair, -rx * 0.2, -ry * 0.55, rx * 1.05, ry * 0.62);
  if (m.side) return sideSwept(h, rx, ry, m.hair);
  slick(h, rx, ry, m.hair, m.messy ? -0.36 : -0.48);
  if (m.messy) {
    h.fillStyle = m.hair;
    for (const [x, y, a] of [[-0.6, -0.95, -0.5], [-0.1, -1.05, 0.2], [0.35, -0.92, 0.7], [0.75, -0.6, 1.1]]) {
      h.beginPath();
      h.ellipse(rx * x, ry * y, rx * 0.22, ry * 0.12, a, 0, TAU);
      h.fill();
    }
  }
  if (m.tufts) ell(h, m.hair, -rx * 0.92, ry * 0.2, rx * 0.22, ry * 0.32);
  if (m.shine) ell(h, 'rgba(255,255,255,.3)', -rx * 0.1, -ry * 0.62, rx * 0.4, ry * 0.08, -0.3);
};
const CAP_C = CAPTAINS.map((m) => ({
  id: m.id,
  maxK: SHARP,
  back: (h, P, r, t, look) => m.back(h, P, r, look),
  front: (h, r, shape) => {
    arm(h, r.nS, r.nearArm, m.sleeve, true, shape, m.rolled);
    if (m.watch) {
      const c = lerpPt(r.nearArm.j, r.nearArm.e, 0.78);
      inked(h, '#e8c25a', () => h.ellipse(c[0], c[1], 1.6, 1.3, angOf(r.nearArm.j, r.nearArm.e), 0, TAU), 0.6);
    }
  },
  head: headOf(m.id === 'cap2' ? '#e6bc98' : '#ecc29c', capHair(m), (h, rx, ry) => m.out?.(h, rx, ry)),
}));
// k: 0-4 the captains, 5 the Messenger. o: { t, pose, walkD, face }. reach: [far, near] hand points; gun / draw: what's in the near hand.
export const MESSENGER = 5;
export const CAPTAIN_NAMES = ['The Accountant', 'The Enforcer', 'The Old Man', 'The Smoker', 'The Young One', 'Seddy'];
// Nov 16 (Adrian): every one of them in a fedora, the Messenger too, until a shot knocks it off (o.hat; the film flies the loose one,
// `drawFedora`). Same fedora as the window fight's men.
const CAP_H = CAPTAINS.map((m, i) => ({
  ...CAP_C[i],
  id: `${m.id}h`,
  head: headOf(m.id === 'cap2' ? '#e6bc98' : '#ecc29c', capHair(m), (h, rx, ry) => {
    m.out?.(h, rx, ry);
    mobHat(h);
  }),
}));
// Dec 15 (Adrian: "so cheap looking"): the five captains are redrawn in captains.js; the Messenger keeps his look here.
const capC = (k, hat) => (k < MESSENGER ? CAPTAIN_LOOKS[k][hat ? 'hat' : 'bare'] : (hat ? CAP_H : CAP_C)[k]);
export const captainBody = (g, k, o, reach = null, gun = null, draw = null, color = '#c8423a') =>
  sniperBody(g, o, 0, 0, false, { color, warm: false, cape: 'none' }, reach, gun, draw, capC(k, o.hat));
export { capHat };
// The fedora on its own, its brim's middle at 0,0 (body units, like the head it came off).
export function drawFedora(g, ...colours) {
  g.save();
  g.translate(0, -O.headRy * BRIM_Y);
  mobHat(g, ...colours);
  g.restore();
}
// The seated pose the room uses (his chair at the long table).
export const seatedPose = seated;
