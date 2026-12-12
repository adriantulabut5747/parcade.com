// The Sprinter, rebuilt (Dec 12, Adrian: "reconstruct both of them and their abilities too"; the Dextar and Shifter lesson the same day: he
// has to look like he belongs, so the shared body, head, face, legs, outline and palette). A track runner who wears his power: a round head
// with the shared ink eyes (drawFace) and no brows (Adrian, Dec 12), flame-orange hair swept straight back into points by the wind; racing goggles up on the
// brow on a black strap, snapped down over his eyes while Overdrive runs (`skin`), when his hair burns gold. A yellow racing top with royal
// blue sides and a red bolt, blue short sleeves, white wristbands; navy tights with a gold stripe; red spikes with white soles. A scarf in his
// team's colour (his one team thing) wound at the neck, its two tails long behind him. The Overdrive Coil: a brass cell between his shoulders
// with four copper rings, strapped over his chest to a brass plate he slams to start it; its rings light when Overdrive starts and go dark
// one by one as its six seconds run out (o.od, 1 to 0).
// Gear (Dec 12, Adrian: "add more to their character, like backpacks"): the coil now rides on a pale courier pack with a blue flap, a gold
// reflector strip and a whip antenna raked back; thick white soles with a gold stripe, and sparks off them while Overdrive runs. A bib,
// a wrist stopwatch and knee pads were tried and cut: his arm and gun hide the chest, wrist and knees at fight size.
// On springs (springs.js `swayer`): the scarf's tails (three links each): they stream on a run, flick up on a jump and drop on a landing.
// Live in a fight (`under`, `over`); portraits and films draw them still (`STAMP`). Every shape, colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, add, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';

export const BUFF = 1.0;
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
const curve = (g, c, w, x0, y0, cx, cy, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
};
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};
const SKIN = ['#fde0c6', '#eab48c', '#ad7656'];
const HAIR = ['#ffb45a', '#f2701a', '#b8400c'];
const HAIR_LIT = ['#fffbcc', '#ffe04a', '#f0a018'];
const TOP = ['#ffe55a', '#f4b81c', '#c4860c'];
const BLUE = ['#3d4fc4', '#26328a', '#161e5a'];
const BOLT = '#e8321e';
const TIGHTS = ['#25306e', '#141b48'];
const STRIPE = '#ffd23a';
const SHOE = ['#ff5a44', '#c21f12'];
const BRASS = ['#fff0b0', '#d9a83a', '#8a5a14'];
const COPPER = '#b8622c';
const PACK = ['#ece6d6', '#c2b9a2', '#8a8170'];
const LENS = ['#bdf4ff', '#3fb8de', '#1a6a9a'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW;
  LEG_W = O.limbW + 0.1;
  HAND = O.handR;
};
let STAMP = false;

function band(g, L, u0, u1, w, fill) {
  const a = [lerp(L.j[0], L.e[0], u0), lerp(L.j[1], L.e[1], u0)];
  const b = [lerp(L.j[0], L.e[0], u1), lerp(L.j[1], L.e[1], u1)];
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.4;
  g.stroke();
}

// ---------- Head ----------
// The hair in the head's frame (facing right): a low line on the brow, over the crown, swept back by the wind into four points.
function hairPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(0.96, -0.36));
  g.quadraticCurveTo(...P(0.8, -0.46), ...P(0.66, -0.26));
  g.quadraticCurveTo(...P(0.46, -0.48), ...P(0.18, -0.4));
  g.quadraticCurveTo(...P(-0.24, -0.34), ...P(-0.4, 0.04));
  g.quadraticCurveTo(...P(-0.5, 0.34), ...P(-0.72, 0.52));
  g.lineTo(...P(-1.3, 0.5));
  g.lineTo(...P(-1.02, 0.22));
  g.lineTo(...P(-1.62, 0.04));
  g.lineTo(...P(-1.1, -0.22));
  g.lineTo(...P(-1.7, -0.52));
  g.lineTo(...P(-1.06, -0.66));
  g.lineTo(...P(-1.46, -1.02));
  g.quadraticCurveTo(...P(-0.8, -1.1), ...P(-0.5, -1.06));
  g.bezierCurveTo(...P(0.0, -1.24), ...P(0.74, -1.12), ...P(0.96, -0.36));
  g.closePath();
}
// The goggles: up on the brow, or down over the eyes (the eyes show through the glass).
function goggles(g, rx, ry, down, look) {
  const y = down ? ry * 0.4 : -ry * 0.5;
  const lx = down ? look * rx * 0.1 : 0;
  const x0 = -rx * 0.06 + lx - 4.4;
  const x1 = rx * 0.46 + lx + 4;
  // The strap round the head.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-rx * 0.98, y - ry * 0.1);
  g.quadraticCurveTo(-rx * 0.5, y - ry * 0.14, x0 + 0.6, y - 0.4);
  g.stroke();
  g.strokeStyle = '#2a2a34';
  g.lineWidth = 1.5;
  g.stroke();
  // One wide racing lens in a dark rim: up on the brow it shows its blue; down, his eyes show through it.
  const lens = () => g.roundRect(x0, y - 3.3, x1 - x0, 6.6, 3.2);
  inked(g, '#2a2a34', () => g.roundRect(x0 - 1, y - 4.2, x1 - x0 + 2, 8.4, 4), 1.4);
  if (down) {
    g.fillStyle = 'rgba(150,230,250,.42)';
    g.beginPath();
    lens();
    g.fill();
  } else {
    g.fillStyle = grad(g, 0, y - 3, 0, y + 3, ...LENS);
    g.beginPath();
    lens();
    g.fill();
  }
  g.save();
  g.beginPath();
  lens();
  g.clip();
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath();
  g.moveTo(x0 + 3, y + 3.4);
  g.lineTo(x0 + 6, y - 3.4);
  g.lineTo(x0 + 8, y - 3.4);
  g.lineTo(x0 + 5, y + 3.4);
  g.closePath();
  g.fill();
  g.restore();
  line(g, 'rgba(255,255,255,.8)', 0.7, x0 + 1, y - 2.2, x1 - 2, y - 2.6);
}
function sprinterHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.3, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(236,120,96,.24)', rx * 0.68, ry * 0.62, rx * 0.2, ry * 0.12);
  ell(g, 'rgba(80,40,30,.16)', -rx * 0.1, ry * 0.98, rx * 0.9, ry * 0.28);
  // A few freckles over the nose.
  for (const [x, y] of [[0.22, 0.6], [0.3, 0.68], [0.62, 0.66], [0.7, 0.58]]) ell(g, 'rgba(170,90,50,.5)', x * rx, y * ry, 0.45, 0.45);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look, false);
  // The hair, gold while Overdrive burns.
  const H = skin ? HAIR_LIT : HAIR;
  inked(g, grad(g, rx * 0.4, -ry * 1.1, -rx * 1.4, ry * 0.3, ...H), () => hairPath(g, rx, ry), 1.5);
  g.save();
  g.beginPath();
  hairPath(g, rx, ry);
  g.clip();
  g.strokeStyle = skin ? 'rgba(200,120,10,.45)' : 'rgba(130,40,6,.45)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const [a, b, c, d, e, f] of [[0.6, -0.7, -0.2, -0.9, -1.3, -0.84], [0.3, -0.46, -0.4, -0.5, -1.4, -0.3], [-0.1, -0.3, -0.5, -0.1, -1.2, 0.3]]) {
    g.moveTo(a * rx, b * ry);
    g.quadraticCurveTo(c * rx, d * ry, e * rx, f * ry);
  }
  g.stroke();
  curve(g, 'rgba(255,240,200,.75)', 1.2, rx * 0.5, -ry * 0.92, -rx * 0.2, -ry * 1.1, -rx * 0.9, -ry * 0.9);
  g.restore();
  goggles(g, rx, ry, !!skin, look);
}

// ---------- Body ----------
function topPath(g, T) {
  g.moveTo(-O.bot + 0.2, 1);
  g.quadraticCurveTo(-O.bot + 0.6, -T * 0.45, -O.top - 0.6, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top + 0.6, -T);
  g.quadraticCurveTo(O.bot + 0.6, -T * 0.45, O.bot - 0.2, 1);
  g.quadraticCurveTo(0, 2.2, -O.bot + 0.2, 1);
  g.closePath();
}
// The Overdrive Coil between his shoulders (torso frame): a brass cell, four copper rings. lit: how many rings glow.
// rings: only the lit rings, drawn live over the baked back (they stop short of his back's edge).
function coil(g, T, lit, t, rings = false) {
  g.save();
  g.translate(-O.bot - 5.2, -T + 5.4);
  g.rotate(-0.12);
  g.scale(0.74, 0.74);
  if (!rings) {
    inked(g, grad(g, -3, 0, 3, 0, ...BRASS), () => g.roundRect(-3, -3.4, 6, 13, 2.4), 1.3);
    inked(g, BRASS[2], () => g.roundRect(-2.2, -5, 4.4, 2, 0.8), 0.9);
  }
  const x1 = rings ? 1.2 : 3.6;
  for (let i = 0; i < 4; i++) {
    const y = -1.6 + i * 2.8;
    const on = i >= 4 - lit;
    if (rings && !on) continue;
    if (on) ell(g, `rgba(255,220,80,${(0.3 + 0.15 * Math.sin(t * 20 + i)).toFixed(2)})`, -1.6, y, 4.6, 2.2);
    line(g, INK, 2.4, -3.6, y, x1, y);
    line(g, on ? '#fff2a0' : COPPER, 1.4, -3.6, y, x1, y);
  }
  if (!rings) line(g, 'rgba(255,255,255,.4)', 0.6, -1.6, -2.6, -1.6, 8.6);
  g.restore();
}
// The courier pack on his back (torso frame), below his head so it shows: pale canvas, a blue flap with a brass buckle, a whip antenna raked
// back; the coil rides on its back face as its battery.
function pack(g, T) {
  const x0 = -O.bot - 11;
  const y0 = -T + 2.4;
  line(g, INK, 2, x0 + 2, y0 + 1, x0 - 9, y0 - 6.4);
  line(g, '#9aa0ae', 0.9, x0 + 2, y0 + 1, x0 - 9, y0 - 6.4);
  inked(g, BOLT, () => g.arc(x0 - 9.3, y0 - 6.6, 1.4, 0, TAU), 0.9);
  inked(g, grad(g, x0, 0, x0 + 10, 0, ...PACK), () => g.roundRect(x0, y0, 12, T - 0.6, 3), 1.5);
  inked(g, BLUE[1], () => g.roundRect(x0 + 0.4, y0 + 0.2, 11.2, 4.4, 2.4), 1);
  inked(g, BRASS[1], () => g.roundRect(x0 + 1.4, y0 + 3.2, 2.4, 2.6, 0.6), 0.8);
  line(g, 'rgba(255,255,255,.18)', 0.6, x0 + 1.6, y0 + 1, x0 + 10.4, y0 + 1);
  // A gold reflector strip along the bottom.
  g.fillStyle = STRIPE;
  g.fillRect(x0 + 1, y0 + T - 3.4, 10, 1);
}
function sprinterTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  pack(g, T);
  if (STAMP || !look.skin) coil(g, T, 0, 0);
  else coil(g, T, 4, 0);
  inked(g, grad(g, O.bot, -T, -O.bot, 2, TOP[0], TOP[1], TOP[2]), () => topPath(g, T), 1.6);
  g.save();
  g.beginPath();
  topPath(g, T);
  g.clip();
  // Royal blue down the back side, a thin one down the front.
  g.fillStyle = BLUE[1];
  g.fillRect(-O.bot - 1, -T - 2, 3.2, T + 5);
  g.fillStyle = BLUE[0];
  g.fillRect(O.bot - 1.8, -T * 0.7, 1.6, T + 3);
  ell(g, 'rgba(255,255,255,.2)', 2.2, -T * 0.66, 2, 3.4, 0.3);
  if (WARM) ell(g, WARMC + '.24)', 0, 1, 7, 2.2);
  // The red bolt across the chest.
  inked(g, BOLT, () => {
    g.moveTo(3.4, -T + 1.6);
    g.lineTo(-1.6, -T * 0.46);
    g.lineTo(1.2, -T * 0.46);
    g.lineTo(-0.4, -2.4);
    g.lineTo(4.6, -T * 0.58);
    g.lineTo(1.8, -T * 0.58);
    g.closePath();
  }, 0.9);
  g.restore();
  // The coil's strap over the near shoulder to the brass plate on his chest.
  for (const [c, w] of [[INK, 2.8], ['#2a2a34', 1.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'butt';
    g.beginPath();
    g.moveTo(-O.top - 0.6, -T + 1);
    g.quadraticCurveTo(0, -T - 1, O.top - 0.4, -T * 0.74);
    g.stroke();
  }
  inked(g, grad(g, 0, -T * 0.8, 0, -T * 0.6, ...BRASS), () => g.arc(O.top - 0.2, -T * 0.72, 2.1, 0, TAU), 1);
  ell(g, look.skin && !STAMP ? '#fff2a0' : COPPER, O.top - 0.2, -T * 0.72, 0.9, 0.9);
  // The waistband in navy.
  inked(g, TIGHTS[0], () => g.roundRect(-O.bot + 0.2, -1.6, O.bot * 2 - 0.4, 2.6, 0.8), 1);
  if (look.holster) {
    g.save();
    g.translate(-1, 1.4);
    g.rotate(0.25);
    inked(g, '#1a1a24', () => g.roundRect(-1.3, -1, 2.8, 5.2, 1), 0.9);
    g.restore();
  }
  g.restore();
}
// The scarf wound at his neck (torso frame), the knot at the back of it; its tails hang live (`tails`).
function neckScarf(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, grad(g, 0, -T, 0, -T + 4.4, SCARF, SCARF_DARK), () => {
    g.moveTo(-O.top - 1.6, -T + 0.2);
    g.quadraticCurveTo(0, -T - 1.4, O.top + 1.8, -T + 0.2);
    g.lineTo(O.top + 1.6, -T + 3.8);
    g.quadraticCurveTo(0, -T + 2.6, -O.top - 1.6, -T + 4);
    g.closePath();
  }, 1.2);
  curve(g, 'rgba(0,0,0,.25)', 0.6, -O.top, -T + 2.2, 0, -T + 1, O.top, -T + 2.2);
  inked(g, SCARF_DARK, () => g.ellipse(-O.top - 1.8, -T + 2.2, 2, 2.2, 0, 0, TAU), 1);
  g.restore();
}
const KNOT_AT = (r) => add(r.hip, r.R(-O.top - 2.2, -O.torso + 2.4));
// The scarf's two tails from the knot, along dirs (three links each).
function tails(g, root, dirsA, dirsB, flick) {
  for (const [dirs, lens, w] of [[dirsB, [8, 8, 7], 3.6], [dirsA, [9, 9, 8], 4.2]]) {
    const pts = chain(root, dirs, lens);
    const L = [];
    const R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.min(i + 1, pts.length - 1)];
      const b = pts[Math.max(i - 1, 0)];
      const ang = angOf(b, a) + Math.PI / 2 + Math.sin(flick + i * 1.4) * 0.12;
      const ww = (w * (1 - i * 0.1)) / 2;
      L.push([p[0] + Math.cos(ang) * ww, p[1] + Math.sin(ang) * ww]);
      R.push([p[0] - Math.cos(ang) * ww, p[1] - Math.sin(ang) * ww]);
    });
    const n = pts.length - 1;
    const d = dirs[dirs.length - 1];
    inked(g, SCARF, () => {
      g.moveTo(...L[0]);
      for (let i = 1; i <= n; i++) g.quadraticCurveTo(...L[i - 1], (L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2);
      g.lineTo(...L[n]);
      // The end cut straight, a fringe of three threads.
      g.lineTo(...R[n]);
      for (let i = n; i > 0; i--) g.quadraticCurveTo(...R[i], (R[i - 1][0] + R[i][0]) / 2, (R[i - 1][1] + R[i][1]) / 2);
      g.lineTo(...R[0]);
      g.closePath();
    }, 1.1);
    line(g, 'rgba(0,0,0,.22)', 0.6, pts[0][0], pts[0][1], pts[n][0], pts[n][1]);
    for (const k of [-0.6, 0, 0.6]) {
      const b = [lerp(L[n][0], R[n][0], 0.5 + k * 0.5), lerp(L[n][1], R[n][1], 0.5 + k * 0.5)];
      line(g, SCARF_DARK, 0.6, b[0], b[1], b[0] + d[0] * 1.6, b[1] + d[1] * 1.6);
    }
  }
}
// His spikes: red, a white sole and a white flash down the side.
function spike(g, a, ang, near) {
  const [L, h] = O.boot;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? SHOE[0] : SHOE[1], () => {
    g.moveTo(-L * 0.3, h * 0.55);
    g.lineTo(L * 0.52, h * 0.55);
    g.quadraticCurveTo(L * 0.74, h * 0.5, L * 0.7, h * 0.05);
    g.quadraticCurveTo(L * 0.6, -h * 0.4, L * 0.16, -h * 0.5);
    g.lineTo(-L * 0.1, -h * 0.5);
    g.quadraticCurveTo(-L * 0.32, -h * 0.5, -L * 0.32, h * 0.05);
    g.closePath();
  }, 1.4);
  // A thick white sole with a gold stripe through it, and a gold flash down the side.
  inked(g, near ? '#ffffff' : '#c8c8cc', () => g.roundRect(-L * 0.34, h * 0.22, L * 1.06, h * 0.46, 1.2), 1);
  g.fillStyle = near ? GOLD : '#b8902a';
  g.fillRect(-L * 0.3, h * 0.4, L * 0.98, h * 0.1);
  g.fillStyle = INK;
  for (const x of [0.1, 0.3, 0.5]) g.fillRect(x * L - 0.4, h * 0.68, 0.8, 0.9);
  if (near) {
    g.strokeStyle = GOLD;
    g.lineWidth = 0.9;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-L * 0.16, h * 0.02);
    g.lineTo(L * 0.1, -h * 0.18);
    g.lineTo(L * 0.14, h * 0.0);
    g.lineTo(L * 0.42, -h * 0.3);
    g.stroke();
  }
  g.restore();
}
function sprinterLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? TIGHTS[0] : TIGHTS[1], 1);
  band(g, L, 0, 0.9, LEG_W - 0.2, near ? TIGHTS[0] : TIGHTS[1]);
  if (near) {
    // The gold stripe down the outside of the leg.
    g.strokeStyle = STRIPE;
    g.lineWidth = 0.7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(r.hips[i][0] + 1.4, r.hips[i][1] + 1);
    g.lineTo(L.j[0] + 1.6, L.j[1]);
    g.lineTo(lerp(L.j[0], L.e[0], 0.86) + 1.2, lerp(L.j[1], L.e[1], 0.86));
    g.stroke();
  }
  spike(g, L.e, P.feet[i].ang || 0, near);
}
// An arm: a short sleeve in the top's yellow with a blue seam at the shoulder, bare to the wrist, a white wristband.
function sprinterArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  tube(g, S, A.j, 4.6, near ? TOP[1] : TOP[2], 1.2);
  tube(g, S, A.j, 1.4, near ? BLUE[0] : BLUE[2], 1.4);
  const a = [lerp(S[0], A.j[0], 0.55), lerp(S[1], A.j[1], 0.55)];
  g.lineCap = 'round';
  g.strokeStyle = near ? SKIN[1] : SKIN[2];
  g.lineWidth = ARM_W - 0.6;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(A.j[0], A.j[1]);
  g.lineTo(lerp(A.j[0], A.e[0], 0.66), lerp(A.j[1], A.e[1], 0.66));
  g.stroke();
  band(g, A, 0.64, 0.82, ARM_W + 0.8, near ? '#ffffff' : '#bdbdc4');
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
}
function sprinterBack(g, P, r, t, look) {
  if (!STAMP) {
    const d = bend([0, 1], [-1, 0], 0.4);
    tails(g, KNOT_AT(r), [d, d, d], [d, bend(d, [0, 1], 0.4), [0, 1]], 0);
  }
  const hs = P.hands || [];
  sprinterArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  sprinterLeg(g, P, r, 1);
  sprinterLeg(g, P, r, 0);
  sprinterTorso(g, P, r, look);
  neckScarf(g, P, r);
}
function sprinterFront(g, r, shape) {
  sprinterArm(g, r.nS, r.nearArm, true, shape);
}

// ---------- On springs ----------
// The two tails' three links each: long and light, much air drag, so they stream out behind him with his speed.
const sway = swayer([[9, 2.8, 2.2, 1.5, 0], [9, 3.0, 2.0, 1.55, 55], [8, 3.2, 1.8, 1.6, 45], [8, 2.6, 2.4, 1.45, 0], [8, 2.8, 2.2, 1.5, 55], [7, 3.0, 2.0, 1.55, 45]]);
// Behind his baked back (C.under): the scarf's tails.
function sprinterUnder(g, P, r, o, dx) {
  const S = sway(o);
  const t = o.t ?? 0;
  g.save();
  g.translate(dx, 0);
  const d = S.th.map((th, i) => bend(downIn(g, th), [-1, 0], [0.4, 0.25, 0.15, 0.35, 0.2, 0.1][i]));
  tails(g, KNOT_AT(r), d.slice(0, 3), d.slice(3), t * 0.02 * clamp(Math.abs(S.vx) / 150, 0.2, 1.5));
  g.restore();
}
// Over his back (C.over): while Overdrive runs, the coil's lit rings, and a crackle off it now and then.
function sprinterOver(g, P, r, o, dx) {
  if (!o.skin) return;
  const t = o.t ?? 0;
  // Sparks off his soles while he runs.
  if (Math.abs(o.vx ?? 0) > 3 && o.ground !== false) {
    g.save();
    g.translate(dx, 0);
    for (let i = 0; i < 2; i++) {
      const f = r.legs[i].e;
      const k = ((t + i * 170) % 260) / 260;
      const s = Math.floor((t + i * 170) / 260);
      const x = f[0] - 3 - k * 9;
      const y = f[1] + 2 - Math.sin(k * Math.PI) * 4 - (s % 3);
      g.globalAlpha = 1 - k;
      line(g, GOLD, 1.1, x, y, x - 2.4, y + 0.6 + (s % 2));
      ell(g, '#fffbe0', x, y, 0.7, 0.7);
    }
    g.restore();
  }
  const lit = Math.max(1, Math.ceil(clamp(o.od ?? 1, 0, 1) * 4));
  g.save();
  g.translate(r.hip[0] + dx, r.hip[1]);
  g.rotate(P.lean);
  coil(g, O.torso, lit, t / 1000, true);
  g.restore();
  const k = (t % 420) / 420;
  if (k > 0.35) return;
  const base = add(r.hip, r.R(-O.bot - 1.6, -O.torso + 6));
  const seed = Math.floor(t / 420);
  g.save();
  g.translate(dx, 0);
  g.globalAlpha *= 1 - k / 0.35;
  g.lineJoin = 'round';
  for (const [c, w] of [[INK, 2.2], [GOLD, 1.2], ['#fffbe0', 0.5]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(base[0], base[1]);
    for (let i = 1; i <= 3; i++) g.lineTo(base[0] - i * 3.4, base[1] + Math.sin(seed * 3.1 + i * 2.3) * 3 - i);
    g.stroke();
  }
  g.restore();
}

// While Overdrive runs and he's moving, two gold afterimages behind him (sniper.js draws them).
const trail = (o) => (o.skin && Math.abs(o.vx ?? 0) > 3 ? '#ffd23a' : null);
const SPRINTER_C = { id: 'sp', back: sprinterBack, front: sprinterFront, head: sprinterHead, under: sprinterUnder, over: sprinterOver, trail };
export function stampSprinter(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, SPRINTER_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
export function sprinterBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, SPRINTER_C);
  g.restore();
}
