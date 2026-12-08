// Kalpe, reworked (Adrian, Nov 15: keep his look, the new body, buff him): look B "The Wanderer" on the Sniper's body (sniper.js). The big round
// head under a wide black straw hat, his ink eyes in the brim's shadow over a dark cloth mask; during Smoke Step (`skin`) the hat is off and a
// close hood shows with an eye slit. A long torn navy coat open at the front, black under it, his sash in team colour with a gold cord, a long
// blade in a black scabbard across his back (hilt over the back shoulder), a chain wound round the near forearm with its iron weight, cream shin
// wraps. Drawn BUFF times the Sniper's size, thicker limbs, bigger hands (the room's body box is unchanged).
// His men (MASKED) on the same body at the Sniper's size: charcoal, the whole head wrapped with an eye slit, a lacquered plate with a gold edge
// over the lower face, the hood's tail streaming, a jacket crossed at the chest, the sash and its knot in team colour, a short blade at the hip.
// His kit's casts (Area 19): the near hand cutting the log's rope (`cut`), the far hand up on his grapple line, blade out (`line`: the Zipline
// and the Falling Hawk's haul), the hand sign before Substitution and Shadow Step (`seal`). Every pose, colour, size and timing here is mine.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, smooth, add, stand, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';

export const BUFF = 1.1;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const grad = (g, x0, y0, x1, y1, a, b) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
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
// Set in addKalpeStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const NAVY = { lit: '#3a3e52', mid: '#2b3046', dark: '#141722', far: '#1d2130', under: '#24222a', underDark: '#0c0b0e' };
const CHAR = { lit: '#4c4842', mid: '#3a3733', dark: '#1c1a18', far: '#2a2825', wrap: '#7d776c' };
const SKIN = ['#f2cba4', '#e2b48c', '#a8784e'];
const WRAP = '#a8a090';

// ---------- His poses ----------
// Swing Log: the near hand cuts the rope, a short blade from high behind down across in front. u 0-1 through TLOG_CUT.
function cutPose(u) {
  const P = stand();
  const k = smooth(clamp((u - 0.1) / 0.6, 0, 1));
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0, st: true }];
  P.hy += 1.5;
  P.pist = [lerp(2.7, 0.9, k), 0.95, 0];
  P.arms[1] = [lerp(0.6, -0.5, k), 0.85];
  P.lean = lerp(-0.08, 0.2, k);
  P.hands = ['fist', 'open'];
  P.blade = true;
  P.face = 'angry';
  P.free = true;
  P.over = k < 0.4;
  return P;
}
// On his grapple line: the far hand up on it, the near one holding his blade out ahead, knees drawn up. u unused (one frame).
function linePose() {
  const P = stand();
  P.hy -= 1;
  P.feet = [{ x: 7, y: -6, ang: 0.3, st: false }, { x: -4, y: -3, ang: 0.5, st: false }];
  P.arms[1] = [3.0, 0.98];
  P.pist = [1.35, 0.9, 0];
  P.lean = 0.12;
  P.hands = ['fist', 'fist'];
  P.blade = true;
  P.face = 'focus';
  P.free = true;
  return P;
}
// The sign: both hands brought together before his chest, sinking a little lower. u 0-1 through SUB_SEAL / SINK_DOWN.
function sealPose(u) {
  const P = stand();
  const k = smooth(clamp(u / 0.4, 0, 1));
  P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0, st: true }];
  P.hy += 3 * k;
  P.pist = [lerp(0.3, 1.25, k), lerp(0.84, 0.5, k), 0];
  P.arms[1] = [lerp(0.1, 1.45, k), lerp(0.84, 0.62, k)];
  P.lean = 0.06;
  P.hands = ['fist', 'fist'];
  P.face = k > 0.6 ? 'shut' : 'focus';
  P.free = true;
  P.over = k > 0.5;
  return P;
}
let added = false;
export function addKalpeStates() {
  if (added) return;
  added = true;
  ARM_W = O.limbW + 0.7;
  LEG_W = O.limbW + 1;
  HAND = O.handR * 1.1;
  Object.assign(STATES, {
    kacut: [6, (i) => cutPose(i / 5)],
    kaline: [1, linePose],
    kaseal: [6, (i) => sealPose(i / 5)],
  });
}
// o.kit from the room: { k, u }.
function kalpeState(o) {
  const kit = o.kit;
  if (!kit) return null;
  if (kit.k === 'cut') return ['kacut', Math.min(5, Math.floor(kit.u * 6))];
  if (kit.k === 'line') return ['kaline', 0];
  if (kit.k === 'seal') return ['kaseal', Math.min(5, Math.floor(kit.u * 6))];
  return null;
}

// ---------- Shared pieces ----------
// A cloth band round a limb, from u0 to u1 of the way from j to e.
function band(g, L, u0, u1, w, fill) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(u0);
  const b = at(u1);
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.6;
  g.stroke();
  // Two dark wraps across it.
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.6;
  const n = [-(b[1] - a[1]), b[0] - a[0]];
  const nl = Math.hypot(n[0], n[1]) || 1;
  for (const u of [0.35, 0.7]) {
    const c = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    g.beginPath();
    g.moveTo(c[0] - (n[0] / nl) * w * 0.6, c[1] - (n[1] / nl) * w * 0.6);
    g.lineTo(c[0] + (n[0] / nl) * w * 0.6 + 1, c[1] + (n[1] / nl) * w * 0.6);
    g.stroke();
  }
}
// A short steel blade from the hand, along the forearm and past it.
function heldBlade(g, L) {
  const a = angOf(L.j, L.e);
  const e = L.e;
  const tip = [e[0] + Math.cos(a) * 15, e[1] + Math.sin(a) * 15];
  line(g, INK, 3.6, e[0], e[1], tip[0], tip[1]);
  line(g, '#d6dae0', 1.8, e[0], e[1], tip[0], tip[1]);
  line(g, 'rgba(255,255,255,.7)', 0.6, e[0] + Math.cos(a) * 4, e[1] + Math.sin(a) * 4 - 0.4, tip[0] - Math.cos(a) * 2, tip[1] - Math.sin(a) * 2 - 0.4);
  inked(g, GOLD, () => g.arc(e[0] + Math.cos(a) * 3, e[1] + Math.sin(a) * 3, 1.6, 0, TAU), 0.8);
}
// Legs: black limbs, cloth over the thigh, wraps on the shin, his boots.
function legs(g, P, r, cloth, far, wrap) {
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, 6.6, near ? cloth : far, 2.6);
    band(g, L, 0.3, 0.82, LEG_W - 0.6, near ? wrap : '#7a7466');
    shoe(g, L.e, P.feet[i].ang || 0, near);
  }
}
// A sash in the team's colour at the waist, a gold cord through it; its knot's tails hang behind when tails is set.
function sash(g, T, tails, t) {
  if (tails) {
    const w = Math.sin(t * 2.2) * 1.2;
    inked(g, SCARF, () => {
      g.moveTo(-O.bot + 1, -2.6);
      g.lineTo(-O.bot - 5, 6 + w);
      g.lineTo(-O.bot - 2, 6.6 + w);
      g.lineTo(-O.bot + 2.6, -1);
      g.closePath();
    }, 1.1);
  }
  inked(g, SCARF, () => g.roundRect(-O.bot - 1, -4, O.bot * 2 + 2, 3.8, 1.3), 1.3);
  g.strokeStyle = SCARF_DARK;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-O.bot, -1);
  g.lineTo(O.bot, -1.2);
  g.stroke();
}

// ---------- Kalpe ----------
// The long blade across his back, the hilt up behind the back shoulder.
// empty: the blade is out in his hand (a film), so only the scabbard shows.
function backBlade(g, r, P, empty) {
  const at = add(r.sh, r.R(-2, 2));
  g.save();
  g.translate(at[0], at[1]);
  g.rotate(P.lean - 0.82);
  inked(g, grad(g, -3, 0, 3, 0, '#4a4550', '#060508'), () => g.roundRect(-2.2, 1, 4.4, 26, 2), 1.4);
  line(g, 'rgba(255,255,255,.18)', 0.8, -1, 4, -1, 24);
  inked(g, GOLD, () => g.roundRect(-2.4, 24.6, 4.8, 2.2, 1), 0.8);
  if (empty) {
    inked(g, '#16141a', () => g.ellipse(0, 1, 2.6, 1.1, 0, 0, TAU), 0.9);
    g.restore();
    return;
  }
  inked(g, '#26242a', () => g.ellipse(0, 0, 4.6, 1.7, 0, 0, TAU), 1.1);
  inked(g, '#16141a', () => g.roundRect(-1.8, -12, 3.6, 11, 1.2), 1.2);
  for (const y of [-10, -7, -4]) {
    line(g, '#d8d2c6', 0.8, -1.4, y, 1.4, y + 1.5);
    line(g, '#d8d2c6', 0.8, 1.4, y, -1.4, y + 1.5);
  }
  inked(g, '#9aa2ae', () => g.roundRect(-2.2, -14, 4.4, 2.3, 1), 0.9);
  g.restore();
}
// The coat's back panel, from the shoulders past the knees, torn at the hem, streaming back with speed and lifted in the air.
function coatBack(g, P, r, t) {
  const s = clamp(Math.abs(P.vx || 0) * 0.035, 0, 9);
  const wave = Math.sin(t * 2.3) * 1.6;
  const lift = P.air ? 4 : 0;
  const B = add(r.sh, r.R(-O.top - 1.4, -0.5));
  const A = add(r.sh, r.R(O.top * 0.7, 0));
  const len = O.torso + O.hipH - 3;
  const back = [B[0] - 5 - s * 1.8, B[1] + len - s * 0.9 - lift + wave];
  const front = [A[0] + 2 - s * 0.5, A[1] + len - 1 - s * 0.3 - lift * 0.5];
  inked(g, grad(g, 0, B[1], 0, back[1], NAVY.mid, NAVY.dark), () => {
    g.moveTo(A[0], A[1]);
    g.quadraticCurveTo((A[0] + B[0]) / 2, B[1] - 2.5, B[0], B[1]);
    g.quadraticCurveTo(B[0] - 4 - s * 0.7, B[1] + len * 0.5, back[0], back[1]);
    for (let k = 1; k < 6; k++) g.lineTo(lerp(back[0], front[0], k / 6), lerp(back[1], front[1], k / 6) + (k % 2 ? -4 : 0.5));
    g.lineTo(front[0], front[1]);
    g.closePath();
  }, 1.6);
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(B[0] + 2, B[1] + 3);
  g.quadraticCurveTo(B[0] - 1 - s * 0.5, B[1] + len * 0.5, lerp(back[0], front[0], 0.35), lerp(back[1], front[1], 0.35) - 3);
  g.stroke();
}
function kalpeTorso(g, P, r, t, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  // Black under the coat, a little longer than the shared torso: down over the hips.
  g.moveTo(-O.bot - 0.6, 4);
  g.quadraticCurveTo(-O.bot - 0.6, -T * 0.5, -O.top, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
  g.quadraticCurveTo(O.bot + 0.6, -T * 0.5, O.bot + 0.6, 4);
  g.quadraticCurveTo(0, 5.4, -O.bot - 0.6, 4);
  g.closePath();
  g.fillStyle = grad(g, 0, -T - 1, 0, 4, NAVY.under, NAVY.underDark);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  if (WARM) ell(g, WARMC + '.22)', 0, 3, 8, 2.4);
  sash(g, T, true, t);
  line(g, GOLD, 0.8, -O.bot, -2.2, O.bot, -2.4);
  // The coat's open front: its two edges falling from the shoulders past the hips.
  const sw = clamp(Math.abs(P.vx || 0) * 0.02, 0, 3);
  for (const [x0, x1, x2] of [[-O.top - 0.4, -O.top + 3, -O.bot - 2 - sw], [O.top + 0.6, O.top - 2.4, O.bot + 2.4 - sw * 0.5]]) {
    inked(g, grad(g, 0, -T, 0, 10, NAVY.lit, NAVY.dark), () => {
      g.moveTo(x0, -T - 0.6);
      g.lineTo(x1, -T);
      g.quadraticCurveTo(x1 + (x0 < 0 ? 1 : -1), -T * 0.4, x1 + (x0 < 0 ? 0.4 : 1.2), 9);
      g.lineTo(x2, 8);
      g.quadraticCurveTo(x0 + (x0 < 0 ? -1.6 : 1.6), -T * 0.4, x0, -T - 0.6);
      g.closePath();
    }, 1.4);
  }
  line(g, 'rgba(255,255,255,.12)', 1.2, -O.top + 1.6, -T + 1.5, -O.top + 1.8, 6);
  // The pistol in his belt when it isn't in his hand.
  if (look.holster) {
    g.save();
    g.translate(1.5, -1.5);
    g.rotate(0.25);
    inked(g, '#1c1a1e', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // A high collar.
  inked(g, NAVY.mid, () => g.roundRect(-O.top - 1.2, -T - 2.2, O.top * 2 + 2.6, 3.6, 1.6), 1.3);
  g.restore();
}
function kalpeBack(g, P, r, t, look) {
  backBlade(g, r, P, look?.drawn);
  coatBack(g, P, r, t);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5.4, NAVY.far, 2.6);
  band(g, r.farArm, 0.45, 0.85, ARM_W - 0.4, '#5c584e');
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  legs(g, P, r, NAVY.mid, NAVY.far, WRAP);
  kalpeTorso(g, P, r, t, look);
}
// The near arm: a navy sleeve, the chain wound round the forearm and its weight hanging from the wrist; his blade when a cast holds it.
function kalpeFront(g, r, shape, P) {
  const L = r.nearArm;
  limb(g, ARM_W, [r.nS, L.j, L.e], true);
  tube(g, r.nS, L.j, 5.4, NAVY.mid, 2.6);
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = angOf(L.j, L.e);
  for (let i = 0; i < 4; i++) {
    const c = at(0.2 + i * 0.19);
    inked(g, grad(g, c[0], c[1] - 2, c[0], c[1] + 2, '#cfd5de', '#4a505c'), () => g.ellipse(c[0], c[1], 1.4, ARM_W * 0.62, a, 0, TAU), 0.8);
  }
  const w = at(0.92);
  if (!P?.blade) {
    line(g, INK, 2, w[0], w[1], w[0] - 0.6, w[1] + 5);
    line(g, '#8a909c', 0.9, w[0], w[1], w[0] - 0.6, w[1] + 5);
    inked(g, grad(g, 0, w[1] + 4, 0, w[1] + 8, '#cfd5de', '#2a2e36'), () => g.roundRect(w[0] - 2.2, w[1] + 4.6, 3.4, 3.8, 1), 0.9);
  }
  hand(g, L.e, HAND, P?.blade ? 'fist' : shape, a, true);
  if (P?.blade) heldBlade(g, L);
}
// The head: pale, the cloth mask over everything under the eyes, the hat's shadow cut down over their tops, then the wide hat.
function kalpeHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (skin) return hoodHead(g, face, blink, look, NAVY, 1);
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sk.addColorStop(0, SKIN[0]);
  sk.addColorStop(0.55, SKIN[1]);
  sk.addColorStop(1, SKIN[2]);
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // Black hair at the back, under the hat.
  ell(g, '#141216', -rx * 0.95, -ry * 0.1, rx * 0.5, ry * 0.95);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // The mask: dark cloth from the nose down, wrapped round to the back.
  g.save();
  g.beginPath();
  headPath(g, rx + 0.6, ry + 0.6);
  g.clip();
  inked(g, grad(g, 0, ry * 0.6, 0, ry * 1.2, NAVY.under, NAVY.underDark), () => {
    g.moveTo(-rx * 1.2, ry * 0.5);
    g.quadraticCurveTo(0, ry * 0.68, rx * 1.2, ry * 0.6);
    g.lineTo(rx * 1.2, ry * 1.3);
    g.lineTo(-rx * 1.2, ry * 1.3);
    g.closePath();
  }, 1.3);
  line(g, 'rgba(255,255,255,.12)', 0.9, -rx * 0.2, ry * 0.72, rx * 0.8, ry * 0.68);
  // The brim's shadow over the tops of his eyes, low in the middle.
  g.fillStyle = 'rgba(10,8,12,.62)';
  g.beginPath();
  g.moveTo(-rx * 1.2, -ry * 0.2);
  g.lineTo(rx * 1.2, -ry * 0.2);
  g.lineTo(rx * 1.2, ry * 0.14);
  g.quadraticCurveTo(rx * 0.2, ry * 0.36, -rx * 1.2, ry * 0.16);
  g.closePath();
  g.fill();
  if (WARM) ell(g, WARMC + '.3)', 0, ry * 1.05, rx * 0.8, ry * 0.24);
  g.restore();
  // The hat: a wide shallow cone of blackened straw, a knob on top, tipped a little toward the way he looks.
  g.save();
  g.translate(rx * 0.1, -ry * 0.2);
  inked(g, grad(g, 0, -ry * 1.6, 0, 0, '#4a4236', '#16120e'), () => {
    g.moveTo(-rx * 1.78, ry * 0.12);
    g.quadraticCurveTo(-rx * 0.8, -ry * 0.6, 0, -ry * 1.45);
    g.quadraticCurveTo(rx * 0.9, -ry * 0.6, rx * 1.82, ry * 0.12);
    g.quadraticCurveTo(0, -ry * 0.18, -rx * 1.78, ry * 0.12);
    g.closePath();
  }, 1.8);
  g.strokeStyle = 'rgba(200,180,140,.2)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let i = 1; i < 8; i++) {
    const x = -rx * 1.78 + i * ((rx * 3.6) / 8);
    g.moveTo(0, -ry * 1.36);
    g.lineTo(x, -ry * 0.02 + Math.abs(x) * 0.012);
  }
  g.stroke();
  line(g, 'rgba(255,240,200,.18)', 1.4, -rx * 1.1, -ry * 0.2, -rx * 0.2, -ry * 1.1);
  inked(g, '#1a1612', () => g.roundRect(-1.8, -ry * 1.62, 3.6, 2.6, 1), 1);
  g.restore();
}
// A close hood over the whole head, an eye slit of skin across it. Kalpe's when his hat is off, and every masked man's (with the plate).
function hoodHead(g, face, blink, look, C, kalpe) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx + 0.4, ry + 0.4);
  g.fillStyle = grad(g, -rx, -ry, rx, ry, C.lit, C.dark);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.7;
  g.stroke();
  g.save();
  g.beginPath();
  headPath(g, rx, ry);
  g.clip();
  ell(g, 'rgba(0,0,0,.28)', -rx * 1.0, ry * 0.15, rx * 0.5, ry * 1.1);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.05, rx * 0.8, ry * 0.24);
  g.restore();
  // The slit.
  const slit = () => g.roundRect(-rx * 0.5, ry * 0.12, rx * 1.48, ry * 0.6, ry * 0.28);
  g.save();
  g.beginPath();
  slit();
  g.fillStyle = grad(g, 0, ry * 0.12, 0, ry * 0.72, SKIN[1], SKIN[0]);
  g.fill();
  g.clip();
  drawFace(g, face, blink, look);
  g.fillStyle = 'rgba(10,8,12,.35)';
  g.fillRect(-rx, ry * 0.08, rx * 2, ry * 0.12);
  g.restore();
  inked(g, 'rgba(0,0,0,0)', slit, 1.2);
  // The wrap's folds over the crown.
  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-rx * 0.7, -ry * 0.6);
  g.quadraticCurveTo(-rx * 0.1, -ry * 1.0, rx * 0.6, -ry * 0.75);
  g.moveTo(-rx * 0.85, -ry * 0.1);
  g.quadraticCurveTo(-rx * 0.2, -ry * 0.45, rx * 0.8, -ry * 0.25);
  g.stroke();
  if (kalpe) return;
  // The face plate: dark lacquer, a thin gold edge, three breathing slits.
  inked(g, grad(g, 0, ry * 0.72, 0, ry * 1.2, '#2a2622', '#0c0b0a'), () => {
    g.moveTo(-rx * 0.4, ry * 0.76);
    g.lineTo(rx * 1.0, ry * 0.74);
    g.quadraticCurveTo(rx * 0.9, ry * 1.12, rx * 0.25, ry * 1.18);
    g.quadraticCurveTo(-rx * 0.3, ry * 1.12, -rx * 0.4, ry * 0.76);
    g.closePath();
  }, 1.2);
  line(g, GOLD, 0.6, -rx * 0.34, ry * 0.8, rx * 0.94, ry * 0.78);
  for (const x of [0.12, 0.34, 0.56]) line(g, 'rgba(255,255,255,.22)', 0.6, rx * x, ry * 0.92, rx * x + 0.4, ry * 1.06);
}

// ---------- His masked men ----------
// The hood's tail from the back of the wrapped head, streaming back with speed.
function hoodTail(g, P, r, t) {
  const s = clamp(Math.abs(P.vx || 0) * 0.05, 0, 10);
  const w = Math.sin(t * 2.6) * 2;
  const a = [r.head[0] - O.headRx * 0.75, r.head[1] - O.headRy * 0.2];
  const end = [a[0] - 12 - s, a[1] + 6 - s * 0.3 - w - (P.air ? 3 : 0)];
  inked(g, grad(g, a[0], a[1], end[0], end[1], CHAR.mid, CHAR.dark), () => {
    g.moveTo(a[0], a[1] - 3);
    g.quadraticCurveTo(lerp(a[0], end[0], 0.5), lerp(a[1], end[1], 0.5) - 3 + w * 0.5, end[0], end[1]);
    g.lineTo(end[0] + 2.5, end[1] + 3);
    g.quadraticCurveTo(lerp(a[0], end[0], 0.5) + 1, lerp(a[1], end[1], 0.5) + 2.5, a[0] + 1, a[1] + 4);
    g.closePath();
  }, 1.3);
}
function maskedTorso(g, P, r, t, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The short blade at the hip, behind him: black scabbard, gold cap.
  g.save();
  g.translate(-O.bot + 1, -2);
  g.rotate(-2.1);
  inked(g, '#121110', () => g.roundRect(-1.4, 0, 2.8, 12, 1), 1.1);
  inked(g, GOLD, () => g.roundRect(-1.8, 10.6, 3.6, 2, 0.8), 0.7);
  inked(g, '#2a2826', () => g.roundRect(-1.2, -5.5, 2.4, 5.8, 0.8), 0.9);
  g.restore();
  g.beginPath();
  // The wrapped jacket, crossed at the chest.
  g.moveTo(-O.bot - 0.4, 2);
  g.quadraticCurveTo(-O.bot - 0.6, -T * 0.5, -O.top, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
  g.quadraticCurveTo(O.bot + 0.6, -T * 0.5, O.bot + 0.4, 2);
  g.quadraticCurveTo(0, 3.4, -O.bot - 0.4, 2);
  g.closePath();
  g.fillStyle = grad(g, 0, -T - 1, 0, 2, CHAR.lit, CHAR.dark);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  if (WARM) ell(g, WARMC + '.22)', 0, 1.5, 8, 2.4);
  line(g, '#5e5850', 1.4, -O.top + 0.4, -T + 0.5, O.bot - 1.2, -4.6);
  line(g, '#5e5850', 1, O.top, -T + 0.5, 0.6, -T * 0.45);
  sash(g, T, true, t);
  if (look.holster) {
    g.save();
    g.translate(1.5, -1.5);
    g.rotate(0.25);
    inked(g, '#1c1a18', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  g.restore();
}
function maskedBack(g, P, r, t, look) {
  hoodTail(g, P, r, t);
  const hs = P.hands || [];
  limb(g, O.limbW + 0.3, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 4.6, CHAR.far, 2.2);
  hand(g, r.farArm.e, O.handR, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  legs(g, P, r, CHAR.mid, CHAR.far, CHAR.wrap);
  maskedTorso(g, P, r, t, look);
}
function maskedFront(g, r, shape) {
  limb(g, O.limbW + 0.3, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 4.6, CHAR.mid, 2.2);
  band(g, r.nearArm, 0.5, 0.8, O.limbW, CHAR.wrap);
  hand(g, r.nearArm.e, O.handR, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}
const maskedHead = (g, face, blink, look) => hoodHead(g, face, blink, look, CHAR, 0);

const KALPE_C = { id: 'ka', back: kalpeBack, front: kalpeFront, head: kalpeHead, state: kalpeState };
const MASKED_C = { id: 'mk', back: maskedBack, front: maskedFront, head: maskedHead };
// In a fight, stamped from sprites like the Sniper (Kalpe BUFF times his size). look: { color, warm }.
export function stampKalpe(g, o, look, gun, masked) {
  addKalpeStates();
  g.save();
  if (!masked) g.scale(BUFF, BUFF);
  stampSniper(g, o, { ...look, cape: 'none' }, gun, masked ? MASKED_C : KALPE_C);
  g.restore();
}
// Portraits and films.
export function kalpeBody(g, o, bob, swing, air, look, reach, gun, draw, masked) {
  addKalpeStates();
  g.save();
  if (!masked) g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, masked ? MASKED_C : KALPE_C);
  g.restore();
}
