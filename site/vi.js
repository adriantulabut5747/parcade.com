// VI, redrawn (Dec 12, Adrian: "keep her, redrawn", his pick of three; the springs like Harry's lamp). A grown woman, tasteful, nothing explicit
// (CLAUDE.md), the only hero in purple. On the Sniper's body (sniper.js), slim: a fair round head with the shared ink eyes (drawFace), white
// hair parted to one side with a long lock down the front of her face, a gold circlet with an amethyst; the rest of the hair falls to her waist
// behind her on springs and rises and spreads while her power is on (`skin`). A fitted violet bodysuit with pale seams, a pale cropped jacket
// with a high collar, a thin belt in her team's colour (her one team thing) with an amethyst; violet thigh-high boots with a pale line up the
// side. Three small stones float round her waist on their own springs: they lag when she runs, swing past when she stops, pass in front of her
// and behind; her power widens their orbit and lights her hands. Live in a fight (`viUnder`, `viOver`); portraits and films draw them still
// (`STAMP`). Every shape, colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';

export const BUFF = 1.06;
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
const SUIT = ['#8f56e2', '#5a2aa6', '#2e1260'];
const SUIT_FAR = '#3e1a7c';
const BOOT = ['#5b3196', '#2a1250'];
const SEAM = '#dcc0ff';
const JACKET = ['#ffffff', '#e2dcf4', '#a99ccc'];
const HAIR = ['#ffffff', '#ece8f8', '#b9acdf'];
const SKIN = ['#fff4ec', '#f6dccd', '#cfa596'];
const AMETHYST = '#b070ff';
const STONE = ['#8a80a0', '#4e4662', '#262034'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.1;
  LEG_W = O.limbW + 0.3;
  HAND = O.handR * 0.98;
};
let STAMP = false;

function band(g, L, u0, u1, w, fill) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(u0);
  const b = at(u1);
  g.lineCap = 'round';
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
function viHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (!STAMP) mane(g, [[-0.3, 0.95], [-0.2, 0.98], [-0.12, 0.99], [-0.06, 1]], false, 0);
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(232,120,140,.22)', rx * 0.66, ry * 0.62, rx * 0.2, ry * 0.12);
  ell(g, 'rgba(90,60,140,.14)', rx * 0.2, -ry * 0.05, rx * 0.9, ry * 0.26);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // While her power is on, her eyes take its light.
  if (skin && !blink) for (const x of [-rx * 0.06, rx * 0.46]) ell(g, 'rgba(200,150,255,.45)', x + look * rx * 0.1, ry * 0.42, 2.6, 2.2);
  // The hair over the crown, parted on the far side, swept across the brow; the long lock down the front of her face.
  inked(g, grad(g, -rx * 0.5, -ry * 1.3, rx * 0.6, ry * 0.6, ...HAIR), () => {
    g.moveTo(-rx * 0.78, ry * 0.46);
    g.quadraticCurveTo(-rx * 1.16, -ry * 0.2, -rx * 0.86, -ry * 0.82);
    g.quadraticCurveTo(-rx * 0.2, -ry * 1.3, rx * 0.56, -ry * 1.02);
    g.quadraticCurveTo(rx * 1.1, -ry * 0.7, rx * 1.02, -ry * 0.04);
    // The lock down the front of her face, slim, curling in at its tip.
    g.quadraticCurveTo(rx * 1.08, ry * 0.5, rx * 0.9, ry * 0.96);
    g.quadraticCurveTo(rx * 0.84, ry * 0.5, rx * 0.86, ry * 0.02);
    // The bangs, swept across the brow from the far parting, in three soft points.
    g.quadraticCurveTo(rx * 0.74, -ry * 0.2, rx * 0.56, -ry * 0.18);
    g.quadraticCurveTo(rx * 0.44, -ry * 0.42, rx * 0.2, -ry * 0.3);
    g.quadraticCurveTo(rx * 0.06, -ry * 0.52, -rx * 0.18, -ry * 0.4);
    g.quadraticCurveTo(-rx * 0.4, -ry * 0.5, -rx * 0.52, -ry * 0.2);
    // Behind the ear.
    g.quadraticCurveTo(-rx * 0.6, ry * 0.1, -rx * 0.78, ry * 0.46);
    g.closePath();
  }, 1.5);
  // Strands and a soft gloss over the crown.
  g.strokeStyle = 'rgba(126,104,196,.5)';
  g.lineWidth = 0.75;
  g.lineCap = 'round';
  g.beginPath();
  for (const [x0, y0, cx, cy, x1, y1] of [[-0.4, -0.98, -0.9, -0.5, -0.74, 0.3], [0.1, -1.05, 0.4, -0.7, 0.42, -0.32], [0.62, -0.86, 1.0, -0.3, 0.94, 0.7]]) {
    g.moveTo(x0 * rx, y0 * ry);
    g.quadraticCurveTo(cx * rx, cy * ry, x1 * rx, y1 * ry);
  }
  g.stroke();
  line(g, 'rgba(255,255,255,.85)', 1.2, -rx * 0.42, -ry * 0.86, rx * 0.05, -ry * 1.0);
  // The gold circlet and its amethyst.
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-rx * 0.98, -ry * 0.42);
  g.quadraticCurveTo(0, -ry * 0.86, rx * 0.98, -ry * 0.5);
  g.stroke();
  g.strokeStyle = GOLD;
  g.lineWidth = 1.2;
  g.stroke();
  inked(g, AMETHYST, () => {
    g.moveTo(rx * 0.22, -ry * 0.86);
    g.lineTo(rx * 0.36, -ry * 0.66);
    g.lineTo(rx * 0.22, -ry * 0.46);
    g.lineTo(rx * 0.08, -ry * 0.66);
    g.closePath();
  }, 0.9);
  ell(g, 'rgba(255,255,255,.85)', rx * 0.2, -ry * 0.7, 0.6, 0.9);
}
// The long hair behind her: three tapered locks along the four links from the back of the head (head frame), each a little apart and its
// own shade, a gloss streak down each. Lifted, they fan out and ripple.
const LOCKS = [[-2.6, 4.4, HAIR[2], -1], [0, 5.2, HAIR[1], 0], [2.6, 4, '#f6f2ff', 1]];
function mane(g, dirs, lifted, t) {
  const rx = O.headRx;
  const ry = O.headRy;
  const root = [-rx * 0.55, -ry * 0.55];
  const p = chain(root, dirs, [8, 9, 9, 8]);
  for (const [off, w0, fill, k] of LOCKS) {
    const L = [];
    const R = [];
    const C = [];
    p.forEach((q, i) => {
      const d = dirs[Math.min(i, dirs.length - 1)];
      const n = [-d[1], d[0]];
      // The locks part a little further down, more when lifted; each ripples on its own beat.
      const o = off * (1 + i * (lifted ? 0.45 : 0.18)) + (lifted ? Math.sin(t * 4 + i * 1.3 + k) * 1.2 : Math.sin(i * 1.7 + k) * 0.5);
      const w = (w0 * (1 - i / 4.6)) / 2 + 0.3;
      const c = [q[0] + n[0] * o, q[1] + n[1] * o];
      C.push(c);
      L.push([c[0] + n[0] * w, c[1] + n[1] * w]);
      R.push([c[0] - n[0] * w, c[1] - n[1] * w]);
    });
    const e = C[C.length - 1];
    const d = dirs[dirs.length - 1];
    inked(g, fill, () => {
      g.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < L.length; i++) g.quadraticCurveTo(L[i - 1][0], L[i - 1][1], (L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2);
      // A soft pointed tip, curling a little.
      g.quadraticCurveTo(L[L.length - 1][0], L[L.length - 1][1], e[0] + d[0] * 3 - d[1] * k, e[1] + d[1] * 3 + d[0] * k);
      g.quadraticCurveTo(R[R.length - 1][0], R[R.length - 1][1], (R[R.length - 2][0] + R[R.length - 1][0]) / 2, (R[R.length - 2][1] + R[R.length - 1][1]) / 2);
      for (let i = R.length - 2; i > 0; i--) g.quadraticCurveTo(R[i][0], R[i][1], (R[i - 1][0] + R[i][0]) / 2, (R[i - 1][1] + R[i][1]) / 2);
      g.lineTo(R[0][0], R[0][1]);
      g.closePath();
    }, 1.3);
    // The gloss down the lock.
    g.strokeStyle = k === 1 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.6)';
    g.lineWidth = 0.8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(lerp(C[0][0], L[0][0], 0.4), lerp(C[0][1], L[0][1], 0.4));
    for (let i = 1; i < 3; i++) g.lineTo(lerp(C[i][0], L[i][0], 0.4), lerp(C[i][1], L[i][1], 0.4));
    g.stroke();
  }
}

// ---------- Body ----------
function viTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The bodysuit: a narrow waist.
  inked(g, grad(g, 0, -T - 1, 0, 2, SUIT[0], SUIT[1], SUIT[2]), () => {
    g.moveTo(-O.bot + 0.4, 1);
    g.quadraticCurveTo(-O.bot + 1.4, -T * 0.45, -O.top, -T);
    g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
    g.quadraticCurveTo(O.bot - 0.8, -T * 0.45, O.bot - 0.2, 1);
    g.quadraticCurveTo(0, 2.4, -O.bot + 0.4, 1);
    g.closePath();
  }, 1.6);
  ell(g, 'rgba(255,255,255,.14)', 2, -T * 0.42, 1.8, 3.2, 0.2);
  if (WARM) ell(g, WARMC + '.24)', 0, 1, 7, 2.2);
  // Pale seams following the suit's lines.
  g.strokeStyle = SEAM;
  g.lineWidth = 0.7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(O.top - 1.4, -T + 3);
  g.quadraticCurveTo(1.2, -T * 0.45, 2.6, 0.8);
  g.moveTo(-O.top + 0.4, -T + 4);
  g.quadraticCurveTo(-3.2, -T * 0.45, -3.6, 0.8);
  g.stroke();
  // The thin belt in her team's colour, the amethyst on its buckle.
  inked(g, grad(g, 0, -2.4, 0, 0.6, SCARF, SCARF_DARK), () => g.roundRect(-O.bot + 0.2, -2.2, O.bot * 2 - 0.4, 2, 0.8), 1);
  inked(g, AMETHYST, () => g.ellipse(2.4, -1.2, 1.5, 1.2, 0, 0, TAU), 0.7);
  if (look.holster) {
    g.save();
    g.translate(-1.4, 0.6);
    g.rotate(0.25);
    inked(g, '#1a1220', () => g.roundRect(-1.3, -1, 2.8, 5.2, 1), 0.9);
    g.restore();
  }
  // The pale cropped jacket: over the shoulders to under the bust, open at the front, a high collar behind her neck.
  inked(g, grad(g, 0, -T - 4, 0, -T * 0.4, ...JACKET), () => {
    g.moveTo(-O.top - 1.4, -T - 0.6);
    g.quadraticCurveTo(-O.bot + 0.6, -T * 0.6, -O.bot + 1.2, -T * 0.42);
    g.lineTo(-1, -T * 0.5);
    g.quadraticCurveTo(0.6, -T * 0.72, 1.8, -T + 1);
    g.lineTo(O.top + 0.6, -T - 0.2);
    g.quadraticCurveTo(0, -T - 2.4, -O.top - 1.4, -T - 0.6);
    g.closePath();
  }, 1.3);
  inked(g, JACKET[1], () => {
    g.moveTo(-O.top - 0.8, -T + 0.6);
    g.lineTo(-O.top - 0.2, -T - 4.4);
    g.quadraticCurveTo(0, -T - 5.2, O.top - 1, -T - 3.6);
    g.lineTo(O.top - 1.8, -T + 0.2);
    g.closePath();
  }, 1.1);
  line(g, 'rgba(110,90,160,.45)', 0.7, -O.top + 0.4, -T - 3.6, O.top - 1.6, -T - 2.8);
  g.restore();
}
function viLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  // The suit down the thigh, then the boot from above the knee to the foot, a pale line up its side.
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]) * 0.55, near ? SUIT[1] : SUIT_FAR, 1.2);
  const up = [lerp(r.hips[i][0], L.j[0], 0.5), lerp(r.hips[i][1], L.j[1], 0.5)];
  for (const [a, b] of [[up, L.j], [L.j, L.e]]) {
    g.lineCap = 'round';
    g.strokeStyle = INK;
    g.lineWidth = LEG_W + 2.6;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    g.strokeStyle = near ? BOOT[0] : BOOT[1];
    g.lineWidth = LEG_W + 0.8;
    g.stroke();
  }
  if (near) {
    g.strokeStyle = SEAM;
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(up[0] + 1.2, up[1]);
    g.lineTo(L.j[0] + 1.3, L.j[1]);
    g.lineTo(L.e[0] + 1.1, L.e[1] - 1);
    g.stroke();
  }
  // The boot's top: a cuff.
  line(g, INK, LEG_W + 2.8, up[0], up[1] - 0.4, up[0], up[1] + 0.4);
  line(g, '#7a4ac0', LEG_W + 1.2, up[0], up[1] - 0.2, up[0], up[1] + 0.2);
  shoe(g, L.e, P.feet[i].ang || 0, near);
}
// Her power gathered in a hand: rings of light, no gradients (drawn live).
function handLight(g, p, t) {
  const k = 1 + Math.sin(t * 9) * 0.12;
  for (const [rr, a] of [[9, 0.12], [6, 0.22], [3.6, 0.5]]) ell(g, `rgba(190,130,255,${a})`, p[0], p[1], rr * k, rr * k);
  ell(g, 'rgba(255,244,255,.9)', p[0], p[1], 1.6, 1.6);
}
function viBack(g, P, r, t, look) {
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, JACKET[2], 2);
  band(g, r.farArm, 0.1, 0.84, ARM_W, SUIT_FAR);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  if (look.skin) handLight(g, r.farArm.e, 0.3);
  viLeg(g, P, r, 1);
  viLeg(g, P, r, 0);
  viTorso(g, P, r, look);
  if (!STAMP) stones(g, r, [0, 0, 0, 0, 0, 0], 0.9, !!look.skin, 1, 0);
}
function viFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, JACKET[1], 2);
  band(g, r.nearArm, 0.1, 0.84, ARM_W, SUIT[1]);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

// ---------- The stones ----------
// [orbit phase, speed, size, how high]: three small stones round her waist.
const STONES = [[0, 1.1, 3.4, -4], [2.1, 0.9, 2.8, 4], [4.2, 1.25, 2.4, -10]];
// Each stone's lag (lag[2i], lag[2i+1]) in this frame; side +1 the ones in front of her, -1 those behind, 0 all.
function stones(g, r, lag, t, power, f, side) {
  const c = add(r.hip, [0, -O.torso * 0.45]);
  for (let i = 0; i < STONES.length; i++) {
    const [ph, sp, s, h] = STONES[i];
    const a = ph + t * sp * (power ? 2.2 : 0.7);
    const z = Math.sin(a);
    if (side && Math.sign(z) !== side) continue;
    const R = power ? 22 : 16;
    const x = c[0] + Math.cos(a) * R + lag[i * 2] * f;
    const y = c[1] + h + z * 3.4 + Math.sin(t * 1.7 + i * 2) * 1.6 + lag[i * 2 + 1];
    const k = s * (1 + z * 0.12);
    if (power) ell(g, 'rgba(180,120,255,.22)', x, y, k * 2.3, k * 2.3);
    inked(g, STONE[1], () => {
      g.moveTo(x - k, y + k * 0.3);
      g.lineTo(x - k * 0.5, y - k * 0.9);
      g.lineTo(x + k * 0.6, y - k * 0.8);
      g.lineTo(x + k, y + k * 0.2);
      g.lineTo(x + k * 0.2, y + k * 0.9);
      g.closePath();
    }, 1);
    ell(g, STONE[2], x + k * 0.15, y + k * 0.45, k * 0.6, k * 0.3);
    line(g, power ? 'rgba(230,200,255,.9)' : 'rgba(255,255,255,.4)', 0.6, x - k * 0.4, y - k * 0.6, x + k * 0.4, y - k * 0.55);
  }
}

// ---------- On springs ----------
// The hair's four links (each pulled toward the one above), then each stone's lag as two springs: pushed back by her speed, so it trails on a
// run and swings past when she stops.
const STONE_SPR = (i) => [
  [60 - i * 12, 5 - i * 0.6, (vx) => -vx * (0.02 + i * 0.006), -14, 14],
  [60 - i * 12, 5 - i * 0.6, (vx, vy) => -vy * (0.012 + i * 0.004), -10, 10],
];
const sway = swayer([[8, 1.0, 2.8, 1.3, 0], [9, 1.1, 2.5, 1.4, 60], [9, 1.2, 2.3, 1.5, 50], [8, 1.3, 2.1, 1.6, 40]], [0, 1, 2].flatMap(STONE_SPR));
const lagOf = (S, f) => S.s.map((v, i) => (i % 2 ? v : v * f) / BUFF);
// Behind her baked back (sniper.js C.under): the stones behind her, and the long hair off the head.
function viUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  const t = (o.t ?? 0) / 1000;
  g.save();
  g.translate(dx, 0);
  stones(g, r, lagOf(S, o.f || 1), t, !!o.skin, 1, -1);
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  // Lifted, the fall bends up and back and fans out; at rest it hangs with a little spring of its own.
  const lift = o.skin ? 0.8 : 0;
  const dirs = S.th.map((th, i) => bend(bend(downIn(g, th), [-1, 0], [0.3, 0.2, 0.12, 0.06][i]), [-0.5, -0.86 + i * 0.3], lift * (0.5 + i * 0.12)));
  mane(g, dirs, !!o.skin, t);
  g.restore();
}
// Over her baked back, under the near arm (C.over): the stones in front of her, the light in her near hand.
function viOver(g, P, r, o, dx) {
  const S = sway(o);
  const t = (o.t ?? 0) / 1000;
  g.save();
  g.translate(dx, 0);
  stones(g, r, lagOf(S, o.f || 1), t, !!o.skin, 1, 1);
  if (o.skin) handLight(g, r.nearArm.e, t);
  g.restore();
}

const VI_C = { id: 'vi', back: viBack, front: viFront, head: viHead, under: viUnder, over: viOver };
export function stampVi(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, VI_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
export function viBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, VI_C);
  g.restore();
}
