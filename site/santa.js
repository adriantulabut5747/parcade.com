// Santa, redrawn (Dec 12, Adrian: "classic, redrawn", his pick of three; the springs like Harry's lamp). On the Sniper's body (sniper.js), a
// size up and stout: a rosy round head with the shared ink eyes (drawFace), bushy white brows, a big curly white beard and moustache (his
// allowed extra), a red stocking cap with a fur band whose long tip and pompom hang back on springs. A round red coat with a belly, fur down
// its front and round its flared skirt, a holly sprig, a wide belt in his team's colour (his one team thing) with a big gold buckle, a candy
// cane through it at the back; red trousers, black boots with fur cuffs, fur at the sleeves' ends. The gift sack hangs off his far shoulder
// on a gold cord and swings on its own spring: it drags on a sprint, bounces on a landing, and goes slack and small while his gift is out
// (`skin`). Live in a fight (`santaUnder`): the cap's tip and pompom, the sack. Portraits and films draw them still (`STAMP`). Every shape,
// colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';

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
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};
const RED = ['#ec4a34', '#bc2717', '#741208'];
const RED_FAR = '#8c1a0e';
const FUR = ['#ffffff', '#f1e9da', '#cbbda6'];
const SKIN = ['#ffe8d6', '#f7c8a8', '#d4977a'];
const SACK = ['#c79458', '#8e5d2c', '#55361a'];
const HOLLY = '#2e8c42';
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.6;
  LEG_W = O.limbW + 0.9;
  HAND = O.handR * 1.08;
};
// Films and portraits: the live parts drawn still, at rest.
let STAMP = false;

// A band of fur or cloth round a limb, from u0 to u1 of the way from j to e.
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
  g.lineWidth = w + 0.4;
  g.stroke();
  // The fur's soft shade on its underside.
  if (fill === FUR[1]) line(g, 'rgba(150,130,100,.35)', w * 0.3, a[0] + 0.3, a[1] + w * 0.3, b[0] + 0.3, b[1] + w * 0.3);
}

// ---------- Head ----------
// A fluffy bar of fur from a to b, h deep: one shape, its top and bottom edges in soft bumps.
function furBar(g, a, b, h, n) {
  const at = (u, d) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + d];
  g.moveTo(...at(0, -h / 2));
  for (let i = 1; i <= n; i++) {
    const m = at((i - 0.5) / n, -h / 2 - h * 0.28);
    const e = at(i / n, -h / 2);
    g.quadraticCurveTo(m[0], m[1], e[0], e[1]);
  }
  g.quadraticCurveTo(b[0] + h * 0.55, b[1], ...at(1, h / 2));
  for (let i = n - 1; i >= 0; i--) {
    const m = at((i + 0.5) / n, h / 2 + h * 0.22);
    const e = at(i / n, h / 2);
    g.quadraticCurveTo(m[0], m[1], e[0], e[1]);
  }
  g.quadraticCurveTo(a[0] - h * 0.55, a[1], ...at(0, -h / 2));
  g.closePath();
}
function santaHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (!STAMP) capTip(g, [[-0.55, 0.84], [-0.35, 0.94]]);
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // Rosy cheeks, then the cap's shadow on the brow.
  ell(g, 'rgba(232,96,84,.42)', rx * 0.7, ry * 0.5, rx * 0.26, ry * 0.16);
  ell(g, 'rgba(232,96,84,.3)', -rx * 0.18, ry * 0.5, rx * 0.2, ry * 0.14);
  ell(g, 'rgba(120,40,20,.16)', 0, -ry * 0.3, rx, ry * 0.22);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // Bushy white brows, knit when he means it.
  const knit = ['angry', 'focus', 'grit', 'effort'].includes(face) ? 0.22 : -0.08;
  const lx = look * rx * 0.1;
  // Each a short arched tuft: an ink edge, white over it.
  for (const [x, w, s] of [[-rx * 0.06 + lx, 2.6, -1], [rx * 0.46 + lx, 2.3, 1]]) {
    const y = ry * 0.1;
    for (const [c, lw] of [[INK, 2.4], [FUR[0], 1.3]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - w, y + 0.6 + s * knit * 2);
      g.quadraticCurveTo(x, y - 1.2, x + w, y + 0.6 - s * knit * 2);
      g.stroke();
    }
  }
  // The beard: from the sideburns under the cap, round the jaw, a full curly fall to the chest.
  const B = grad(g, 0, ry * 0.2, 0, ry * 1.45, ...FUR);
  inked(g, B, () => {
    g.moveTo(-rx * 0.92, -ry * 0.3);
    g.quadraticCurveTo(-rx * 1.06, ry * 0.5, -rx * 0.7, ry * 1.0);
    g.quadraticCurveTo(-rx * 0.6, ry * 1.38, -rx * 0.18, ry * 1.32);
    g.quadraticCurveTo(rx * 0.05, ry * 1.48, rx * 0.34, ry * 1.32);
    g.quadraticCurveTo(rx * 0.66, ry * 1.42, rx * 0.84, ry * 1.16);
    g.quadraticCurveTo(rx * 1.16, ry * 0.95, rx * 1.02, ry * 0.58);
    g.quadraticCurveTo(rx * 0.78, ry * 0.8, rx * 0.5, ry * 0.76);
    g.quadraticCurveTo(rx * 0.1, ry * 0.84, -rx * 0.2, ry * 0.7);
    g.quadraticCurveTo(-rx * 0.56, ry * 0.4, -rx * 0.6, -ry * 0.3);
    g.closePath();
  }, 1.5);
  // Its curls: soft grey strokes down the fall.
  g.strokeStyle = 'rgba(150,132,104,.5)';
  g.lineWidth = 0.8;
  g.lineCap = 'round';
  g.beginPath();
  for (const [x0, y0, cx, cy, x1, y1] of [[-0.75, 0.2, -0.9, 0.7, -0.5, 1.12], [-0.3, 0.9, -0.42, 1.1, -0.12, 1.26], [0.2, 0.98, 0.08, 1.16, 0.3, 1.28], [0.66, 0.9, 0.56, 1.05, 0.76, 1.14]]) {
    g.moveTo(x0 * rx, y0 * ry);
    g.quadraticCurveTo(cx * rx, cy * ry, x1 * rx, y1 * ry);
  }
  g.stroke();
  // The moustache: two full curls under the eyes, over the beard.
  inked(g, FUR[0], () => {
    g.moveTo(rx * 0.42, ry * 0.74);
    g.quadraticCurveTo(rx * 0.06, ry * 0.68, -rx * 0.08, ry * 0.96);
    g.quadraticCurveTo(rx * 0.2, ry * 1.06, rx * 0.42, ry * 0.9);
    g.quadraticCurveTo(rx * 0.7, ry * 1.08, rx * 1.0, ry * 0.94);
    g.quadraticCurveTo(rx * 0.86, ry * 0.68, rx * 0.42, ry * 0.74);
    g.closePath();
  }, 1.1);
  line(g, 'rgba(150,132,104,.45)', 0.6, rx * 0.42, ry * 0.78, rx * 0.42, ry * 0.9);
  // The cap's crown, leaning back to where its tip leaves (the tip itself hangs live, santaUnder).
  inked(g, grad(g, 0, -ry * 1.5, 0, -ry * 0.4, RED[0], RED[1]), () => {
    g.moveTo(-rx * 1.02, -ry * 0.5);
    g.quadraticCurveTo(-rx * 0.9, -ry * 1.2, -rx * 0.55, -ry * 1.28);
    g.quadraticCurveTo(rx * 0.3, -ry * 1.5, rx * 0.98, -ry * 0.6);
    g.closePath();
  }, 1.5);
  line(g, 'rgba(255,255,255,.3)', 1.2, -rx * 0.1, -ry * 1.22, rx * 0.4, -ry * 1.1);
  line(g, 'rgba(0,0,0,.25)', 1, -rx * 0.62, -ry * 1.18, -rx * 0.8, -ry * 0.7);
  // The fur band over the brow.
  const a = [-rx * 1.02, -ry * 0.44];
  const b = [rx * 1.0, -ry * 0.58];
  inked(g, grad(g, 0, -ry * 0.8, 0, -ry * 0.25, ...FUR), () => furBar(g, a, b, ry * 0.36, 7), 1.4);
  // Soft tufts and the fur's shade along its underside.
  g.strokeStyle = 'rgba(150,132,104,.4)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let i = 1; i < 7; i++) {
    const x = lerp(a[0], b[0], i / 7);
    const y = lerp(a[1], b[1], i / 7);
    g.moveTo(x - 0.8, y + ry * 0.02);
    g.quadraticCurveTo(x, y + ry * 0.12, x + 0.9, y + ry * 0.06);
  }
  g.stroke();
  line(g, 'rgba(255,255,255,.9)', 1, a[0] + 3, a[1] - ry * 0.1, lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55) - ry * 0.1);
}
// The cap's tip and its pompom from the crown's back corner, along two directions (head frame).
function capTip(g, dirs) {
  const rx = O.headRx;
  const ry = O.headRy;
  const root = [-rx * 0.62, -ry * 1.18];
  const p = chain(root, dirs, [10, 9]);
  const n = [-dirs[0][1], dirs[0][0]];
  const m = [-dirs[1][1], dirs[1][0]];
  inked(g, RED[1], () => {
    g.moveTo(root[0] + n[0] * 5.6, root[1] + n[1] * 5.6);
    g.quadraticCurveTo(p[1][0] + n[0] * 3.2, p[1][1] + n[1] * 3.2, p[2][0] + m[0] * 1.1, p[2][1] + m[1] * 1.1);
    g.lineTo(p[2][0] - m[0] * 1.1, p[2][1] - m[1] * 1.1);
    g.quadraticCurveTo(p[1][0] - n[0] * 3.2, p[1][1] - n[1] * 3.2, root[0] - n[0] * 5.6, root[1] - n[1] * 5.6);
    g.closePath();
  }, 1.4);
  line(g, 'rgba(255,255,255,.25)', 1, root[0] + n[0] * 2.5, root[1] + n[1] * 2.5, p[1][0] + n[0] * 1.4, p[1][1] + n[1] * 1.4);
  // The pompom: a soft ball of fur.
  const [x, y] = p[2];
  inked(g, FUR[1], () => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const rr = i % 2 ? 4.1 : 4.7;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
  }, 1.1);
  ell(g, FUR[2], x + 0.8, y + 1.8, 2.2, 1.1);
  ell(g, 'rgba(255,255,255,.9)', x - 1, y - 1.4, 1.4, 0.9);
}

// ---------- The sack ----------
// Off the far shoulder on a gold cord, hanging along d (unit, in this frame); full, or slack while the gift is out.
function sack(g, root, d, slack) {
  const k = slack ? 0.72 : 1;
  const len = 18 * k;
  const w = 8.4 * k;
  g.save();
  g.translate(root[0], root[1]);
  g.rotate(Math.atan2(d[1], d[0]) - Math.PI / 2);
  // The cord up over the shoulder.
  line(g, INK, 2.4, 0, 0, 0, 4);
  line(g, GOLD, 1.2, 0, 0, 0, 4);
  // The bag: a gathered neck, then a full round belly.
  inked(g, SACK[1], () => {
    g.moveTo(-1.6, 4);
    g.quadraticCurveTo(-w * 1.15, len * 0.45, -w * 0.9, len * 0.85);
    g.quadraticCurveTo(0, len * 1.12, w * 0.9, len * 0.85);
    g.quadraticCurveTo(w * 1.15, len * 0.45, 1.6, 4);
    g.closePath();
  }, 1.6);
  // The gifts pressing out at its shoulder, its creases and a patch.
  if (!slack) {
    inked(g, '#c8301f', () => g.roundRect(-5.6, 3.2, 5, 4.4, 0.8), 1);
    line(g, GOLD, 0.9, -3.1, 3.2, -3.1, 7.6);
    inked(g, HOLLY, () => g.roundRect(1, 2.6, 4.4, 4.6, 0.8), 1);
    line(g, GOLD, 0.9, 1, 4.9, 5.4, 4.9);
  }
  g.strokeStyle = 'rgba(40,22,6,.5)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-1.2, 6);
  g.quadraticCurveTo(-w * 0.6, len * 0.5, -w * 0.3, len * 0.9);
  g.moveTo(1.6, 6.5);
  g.quadraticCurveTo(w * 0.5, len * 0.45, w * 0.6, len * 0.8);
  g.stroke();
  ell(g, SACK[2], w * 0.35, len * 0.62, w * 0.45, len * 0.26, -0.3);
  ell(g, 'rgba(255,230,180,.35)', -w * 0.45, len * 0.45, w * 0.24, len * 0.24, 0.2);
  inked(g, '#a8763e', () => g.roundRect(w * 0.15, len * 0.55, 3.4, 3, 0.6), 0.7);
  // The gold cord's knot at the neck.
  inked(g, GOLD, () => g.ellipse(0, 4.6, 2.4, 1.3, 0, 0, TAU), 0.9);
  g.restore();
}
const sackAt = (r) => add(r.sh, r.R(-O.top - 0.8, 1.2));

// ---------- Body ----------
function santaTorso(g, P, r, look) {
  const T = O.torso;
  const flare = clamp((P.vx || 0) * 0.03, 0, 3) + (P.air ? 1.2 : 0);
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The coat's skirt, flared past the hips, its fur hem.
  inked(g, grad(g, 0, -2, 0, 7, RED[1], RED[2]), () => {
    g.moveTo(-O.bot - 0.6, -1);
    g.quadraticCurveTo(-O.bot - 2.4 - flare, 3, -O.bot - 3 - flare, 6.4);
    g.lineTo(O.bot + 3.4, 6.2);
    g.quadraticCurveTo(O.bot + 2.6, 3, O.bot + 0.8, -1);
    g.closePath();
  }, 1.5);
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-O.bot - 3 - flare, 6.3);
  g.quadraticCurveTo(0, 7.4, O.bot + 3.4, 6.2);
  g.stroke();
  g.strokeStyle = FUR[1];
  g.lineWidth = 3.2;
  g.stroke();
  // The coat: a round belly out front.
  inked(g, grad(g, -4, -T - 1, 6, 1, RED[0], RED[1], RED[2]), () => {
    g.moveTo(-O.bot - 0.4, 1);
    g.quadraticCurveTo(-O.bot - 1, -T * 0.5, -O.top, -T);
    g.quadraticCurveTo(0, -T - 1.8, O.top + 0.6, -T);
    g.quadraticCurveTo(O.bot + 4.6, -T * 0.55, O.bot + 3.6, -3);
    g.quadraticCurveTo(O.bot + 2, 1.6, 0, 1.6);
    g.closePath();
  }, 1.6);
  ell(g, 'rgba(255,255,255,.16)', 3.6, -T * 0.6, 2.6, 3.6, 0.4);
  ell(g, 'rgba(0,0,0,.22)', -O.bot + 1, -T * 0.45, 2.6, T * 0.6);
  if (WARM) ell(g, WARMC + '.24)', 2, 0.5, 8, 2.5);
  // Fur down the front, two gold buttons in it.
  g.strokeStyle = INK;
  g.lineWidth = 4.6;
  g.beginPath();
  g.moveTo(O.top + 0.2, -T + 0.4);
  g.quadraticCurveTo(O.bot + 3.4, -T * 0.5, O.bot + 2.4, 0.5);
  g.stroke();
  g.strokeStyle = FUR[1];
  g.lineWidth = 2.8;
  g.stroke();
  for (const [x, y] of [[O.top + 2.6, -T + 4.5], [O.bot + 2.6, -T + 9]]) inked(g, GOLD, () => g.arc(x, y, 0.8, 0, TAU), 0.5);
  // Holly on his chest.
  for (const [x, y, a] of [[-0.6, -T + 3.6, -0.5], [1.8, -T + 3.4, 0.5]]) inked(g, HOLLY, () => g.ellipse(x, y, 2.1, 1.1, a, 0, TAU), 0.7);
  ell(g, '#d8261c', 0.6, -T + 4.4, 0.9, 0.9);
  // The candy cane through the belt at the back.
  g.save();
  g.translate(-O.bot + 1, -2);
  g.rotate(-0.25);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 6);
  g.lineTo(0, -6);
  g.arc(-2, -6, 2, 0, Math.PI, true);
  g.stroke();
  g.strokeStyle = '#fff6ea';
  g.lineWidth = 1.6;
  g.stroke();
  g.strokeStyle = '#d8261c';
  g.lineWidth = 1.6;
  g.setLineDash([1.4, 1.8]);
  g.stroke();
  g.setLineDash([]);
  g.restore();
  // The wide belt in his team's colour and its big gold buckle.
  inked(g, grad(g, 0, -4, 0, 1, SCARF, SCARF_DARK), () => g.roundRect(-O.bot - 1, -4.2, O.bot * 2 + 4.6, 3.8, 1.2), 1.3);
  inked(g, GOLD, () => g.roundRect(O.bot - 2.2, -5, 4.6, 5.2, 0.9), 1);
  inked(g, SCARF_DARK, () => g.roundRect(O.bot - 1.1, -3.7, 2.4, 2.6, 0.4), 0.6);
  line(g, 'rgba(255,255,255,.8)', 0.6, O.bot - 1.6, -4.4, O.bot + 1.6, -4.4);
  // The pistol rides at the hip when it isn't in his hand.
  if (look.holster) {
    g.save();
    g.translate(-1, 0.4);
    g.rotate(0.25);
    inked(g, '#1a1612', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The coat's high fur collar, round his neck under the beard.
  inked(g, FUR[1], () => g.ellipse(0.4, -T - 0.4, O.top + 2.2, 2.4, 0, 0, TAU), 1.2);
  g.restore();
}
function santaLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  // Red trousers to the boot.
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? RED[1] : RED_FAR, 2.4);
  band(g, L, 0, 0.55, LEG_W + 1.4, near ? RED[1] : RED_FAR);
  shoe(g, L.e, P.feet[i].ang || 0, near);
  // The boot's fur cuff.
  band(g, L, 0.6, 0.74, LEG_W + 1.8, FUR[1]);
}
function santaBack(g, P, r, t, look) {
  if (!STAMP) sack(g, sackAt(r), bend([0, 1], [-1, 0], 0.18), look.skin);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, RED_FAR, 3);
  band(g, r.farArm, 0, 0.7, ARM_W + 1.2, RED_FAR);
  band(g, r.farArm, 0.7, 0.84, ARM_W + 1.6, FUR[1]);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  santaLeg(g, P, r, 1);
  santaLeg(g, P, r, 0);
  santaTorso(g, P, r, look);
}
function santaFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, RED[1], 3);
  band(g, r.nearArm, 0, 0.7, ARM_W + 1.2, RED[1]);
  band(g, r.nearArm, 0.7, 0.84, ARM_W + 1.6, FUR[1]);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

// ---------- On springs ----------
// The sack (heavy, slow, swung wide by a turn), then the cap's tip and its pompom (light, quick, the pompom trailing the tip).
const sway = swayer([[17, 0.5, 1.5, 1.2, 0], [8, 1.3, 2.6, 1.6, 0], [7, 1.6, 2.2, 1.9, 55]]);
// The live parts, behind his baked back (sniper.js C.under). head = [x, y, tilt] where the head sprite goes.
function santaUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  g.save();
  g.translate(dx, 0);
  sack(g, sackAt(r), bend(downIn(g, S.th[0]), [-1, 0], 0.18), o.skin);
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  // The tip droops back of its own accord; the pompom follows it.
  capTip(g, [bend(downIn(g, S.th[1]), [-1, 0], 0.6), bend(downIn(g, S.th[2]), [-1, 0], 0.3)]);
  g.restore();
}

const SANTA_C = { id: 'sa', back: santaBack, front: santaFront, head: santaHead, under: santaUnder };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampSanta(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, SANTA_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them.
export function santaBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, SANTA_C);
  g.restore();
}
