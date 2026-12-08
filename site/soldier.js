// Parcademy's soldiers (Nov 22, Adrian: two of them walk behind William in Area 4's raid; both shot by the sniper on the far station):
// the Sniper's body (sniper.js), a little bigger (BUFF 1.04). A black hood up with a dark face wrap, only the eyes showing; a black field
// coat to mid-thigh, its collar up, a belt with pouches and a holster; an armband in team colour (Parcademy red) on the near arm; dark
// grey trousers, black boots. Nameless on purpose. Every colour, size and detail here is mine, unseen by Adrian.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, sniperBody, stampSniper } from './sniper.js';

export const BUFF = 1.04;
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
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};
const COAT = ['#2c2e33', '#17181c', '#0a0a0c'];
const FAR = '#111215';
const HOOD = ['#26272c', '#0e0e11'];
const WRAP = ['#3a3b40', '#232428'];
const PANTS = '#34363b';
const PANTS_FAR = '#24262a';
const SKIN = ['#e8d2bf', '#cdb29b'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.5;
  LEG_W = O.limbW + 0.4;
  HAND = O.handR * 1.02;
};

// ---------- Head: the hood up, the wrap over the mouth, eyes in the slit between ----------
function soldierHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  g.fillStyle = grad(g, rx * 0.4, -ry, -rx * 0.2, ry, ...SKIN);
  g.fill();
  drawFace(g, face, blink, look);
  g.save();
  g.beginPath();
  headPath(g, rx + 0.3, ry + 0.3);
  g.clip();
  // The wrap, from under the eyes down, its folds.
  inked(g, grad(g, 0, ry * 0.5, 0, ry * 1.2, ...WRAP), () => {
    g.moveTo(-rx * 1.3, ry * 0.58);
    g.quadraticCurveTo(rx * 0.2, ry * 0.66, rx * 1.3, ry * 0.6);
    g.lineTo(rx * 1.3, ry * 1.3);
    g.lineTo(-rx * 1.3, ry * 1.3);
    g.closePath();
  }, 1);
  for (const y of [0.78, 0.94]) line(g, 'rgba(0,0,0,.35)', 0.6, -rx * 0.2, ry * y, rx * 0.9, ry * (y - 0.03));
  // The hood: down over the brow and round the back of the head, the eye slit left open.
  inked(g, grad(g, rx * 0.3, -ry, -rx * 0.6, ry, ...HOOD), () => {
    g.moveTo(rx * 1.3, ry * 0.2);
    g.quadraticCurveTo(rx * 0.3, ry * 0.16, -rx * 0.2, ry * 0.3);
    g.quadraticCurveTo(-rx * 0.42, ry * 0.7, -rx * 0.4, ry * 1.3);
    g.lineTo(-rx * 1.3, ry * 1.3);
    g.lineTo(-rx * 1.3, -ry * 1.3);
    g.lineTo(rx * 1.3, -ry * 1.3);
    g.closePath();
  }, 1.2);
  // Shadow under the hood's brow, a seam over the crown.
  ell(g, 'rgba(0,0,0,.28)', rx * 0.4, ry * 0.3, rx * 0.8, ry * 0.08);
  line(g, 'rgba(255,255,255,.08)', 0.8, rx * 0.5, -ry * 0.7, -rx * 0.6, -ry * 0.5);
  if (WARM) ell(g, WARMC + '.24)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
}

// ---------- Body ----------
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
}
// The coat's skirt over the thighs, split at the back, swung back with speed.
function skirt(g, P, r) {
  const s = Math.min(6, Math.max(0, (P.vx || 0) * 0.03));
  const B = add(r.hip, r.R(-O.bot - 0.4, -1));
  const A = add(r.hip, r.R(O.bot + 0.4, -1));
  const len = O.hipH * 0.55;
  inked(g, grad(g, 0, B[1], 0, B[1] + len, COAT[1], COAT[2]), () => {
    g.moveTo(A[0], A[1]);
    g.lineTo(B[0], B[1]);
    g.lineTo(B[0] - 2 - s, B[1] + len);
    g.lineTo(A[0] + 1 - s * 0.4, A[1] + len - 1);
    g.closePath();
  }, 1.4);
  line(g, 'rgba(0,0,0,.5)', 0.8, lerp(B[0], A[0], 0.4), B[1] + 2, lerp(B[0], A[0], 0.4) - s * 0.6, B[1] + len - 1);
}
function soldierTorso(g, P, r, holster) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T - 1, 0, 1, COAT[0], COAT[1]);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(0,0,0,.35)', -O.bot, -T * 0.45, 3.5, T * 0.8);
  // The coat's front: a placket and its buttons, a chest pocket.
  line(g, 'rgba(0,0,0,.55)', 0.8, 2.4, -T + 1, 2.8, 0);
  for (const y of [-T + 4, -T + 8, -T + 12]) ell(g, '#55575e', 3.4, y, 0.45, 0.45);
  inked(g, '#202126', () => g.roundRect(-3.6, -T + 3.6, 3.6, 3, 0.5), 0.6);
  if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The belt, two pouches, the holster at the hip.
  inked(g, '#121214', () => g.roundRect(-O.bot - 0.6, -3.2, O.bot * 2 + 1.2, 2.6, 0.8), 1.1);
  inked(g, '#8a8f98', () => g.roundRect(1.6, -3.4, 2, 3, 0.4), 0.6);
  for (const x of [-5.6, -2.4]) inked(g, '#25262b', () => g.roundRect(x, -3.6, 2.6, 3.4, 0.6), 0.7);
  if (holster) inked(g, '#141416', () => g.roundRect(4.4, -1.2, 2.8, 5.6, 1), 0.9);
  // The collar up behind the jaw.
  inked(g, COAT[2], () => {
    g.moveTo(-O.top - 1.4, -T + 2);
    g.lineTo(-O.top - 2, -T - 4.4);
    g.lineTo(O.top - 0.6, -T - 3);
    g.lineTo(O.top + 1.4, -T + 0.8);
    g.closePath();
  }, 1.2);
  g.restore();
}
function soldierLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, 5, near ? PANTS : PANTS_FAR, 2.2);
  band(g, L, 0, 0.7, LEG_W - 0.2, near ? PANTS : PANTS_FAR);
  shoe(g, L.e, P.feet[i].ang || 0, near);
}
function soldierBack(g, P, r, t, look) {
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, FAR, 2.4);
  band(g, r.farArm, 0.5, 0.88, ARM_W, FAR);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  soldierLeg(g, P, r, 1);
  soldierLeg(g, P, r, 0);
  skirt(g, P, r);
  soldierTorso(g, P, r, look.holster);
}
// The near arm: the sleeve, the armband in team colour over the upper arm.
function soldierFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, COAT[1], 2.4);
  band(g, r.nearArm, 0.5, 0.88, ARM_W, COAT[1]);
  const A = { j: r.nS, e: r.nearArm.j };
  band(g, A, 0.45, 0.8, ARM_W + 2, SCARF);
  band(g, A, 0.55, 0.62, ARM_W + 2, SCARF_DARK);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

const SOLDIER_C = { id: 'so', back: soldierBack, front: soldierFront, head: soldierHead };
// Films. A film's reach points are world points, so they're scaled back to land where the film put them.
export function soldierBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, SOLDIER_C);
  g.restore();
}
// In a fight (Nov 30, Adrian: Area 14's lookouts and guards are Parcademy soldiers): stamped from the sprite cache like every road foe.
export function stampSoldier(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  stampSniper(g, o, { ...look, cape: 'none' }, gun, SOLDIER_C);
  g.restore();
}
