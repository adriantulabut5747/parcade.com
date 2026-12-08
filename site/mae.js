// Mae, reworked (Adrian, Nov 15: keep her look, put her on the new body, buff her; no sheet, built straight into the game): the Sniper's body
// (sniper.js) as the kunoichi of look D. A fair round head with ink eyes under red hair with soft curtain bangs and a lock before the ear, the
// red bow at the crown (always red) and the high plait swinging down her back; the black wrap crop top edged in red, the bare waist, the red obi
// with its gold cord and the knot and two tails behind; black shorts, a kunai strapped to the far thigh, black arm guards with a gold plate,
// cream shin wraps. Her team colour is the neck scarf and its tails. The wagasa slung on her back like a sword (gone with `skin`, so there's
// only ever one). Buffed: drawn BUFF times the Sniper's size, a little thicker limbs and hands (the room's body box is unchanged).
// Her kit's casts: Lantern Fall's flick at the sky (`o.kit` 'call'); the glides and the Twirl stay heroes.js's `stampMaeAir`, on this body.
// Her fan guards (FAN_GUARD) wear the same body, unbuffed: below. Every pose, colour, size and timing here is mine, unconfirmed.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, smooth, add, stand, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';
import { drawBrolly, warFan } from './heroes.js';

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
// Set in addMaeStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const HAIR = ['#ff6b4a', '#d1302f', '#6e1019'];
const SHINE = 'rgba(255,190,160,.55)';
const BLACK = ['#3a3540', '#121014'];
const DEEP = ['#c22e36', '#5e0e18'];
const CLOTH = { near: '#2a2530', far: '#1a171e' };
const WRAP = '#efe4d2';

// ---------- Poses ----------
// Lantern Fall: the near hand flicked up at the sky, open, as the lanterns are let down. u 0-1 through LANTERN_WARN.
function callPose(u) {
  const P = stand();
  const k = smooth(clamp(u / 0.3, 0, 1));
  P.pist = [lerp(0.3, 2.55, k), lerp(0.84, 0.97, k), -1];
  P.arms[1] = [lerp(-0.04, -0.5, k), 0.86];
  P.lean = lerp(0.02, -0.1, k);
  P.tilt = -0.14 * k;
  P.hy -= 0.8 * k;
  P.hands = [k > 0.4 ? 'open' : 'fist', 'fist'];
  P.face = k > 0.5 ? 'focus' : 'calm';
  P.free = true;
  P.over = k > 0.5;
  return P;
}
// A fan guard with her fan raised overhead (`skin`, the formation in Mae's entrance).
function fanUpPose() {
  const P = stand();
  P.arms[1] = [3.3, 0.95];
  P.face = 'focus';
  return P;
}
let added = false;
export function addMaeStates() {
  if (added) return;
  added = true;
  ARM_W = O.limbW + 0.5;
  LEG_W = O.limbW + 0.7;
  HAND = O.handR * 1.05;
  Object.assign(STATES, {
    maecall: [6, (i) => callPose(i / 5)],
    fgup: [1, fanUpPose],
  });
}
const maeState = (o) => (o.kit?.k === 'call' ? ['maecall', Math.min(5, Math.floor(o.kit.u * 6))] : null);
const guardState = (o) => (o.skin ? ['fgup', 0] : null);

// ---------- Shared parts ----------
// A fair round head with ink eyes and a little blush.
function fairHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sk.addColorStop(0, '#fde8d4');
  sk.addColorStop(0.5, '#f6d2b2');
  sk.addColorStop(1, '#c8916c');
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(120,60,30,.16)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  ell(g, 'rgba(255,120,110,.22)', rx * 0.68, ry * 0.66, rx * 0.17, ry * 0.1);
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
}
// A band of cloth round a limb segment a-b, from u0 to u1 of the way.
function wrapSeg(g, a, b, u0, u1, w, fill) {
  const at = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const p = at(u0);
  const q = at(u1);
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(p[0], p[1]);
  g.lineTo(q[0], q[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.6;
  g.stroke();
}
// A black forearm guard with a gold plate.
function armGuard(g, A, near) {
  wrapSeg(g, A.j, A.e, 0.38, 0.86, ARM_W, near ? '#2e2834' : '#1e1a22');
  const m = [lerp(A.j[0], A.e[0], 0.62), lerp(A.j[1], A.e[1], 0.62)];
  g.save();
  g.translate(m[0], m[1]);
  g.rotate(angOf(A.j, A.e));
  inked(g, grad(g, 0, -1.5, 0, 1.5, '#ffe9a0', '#b8862a'), () => g.roundRect(-1.8, -1.3, 3.6, 2.6, 0.6), 0.7);
  g.restore();
}
// Cream wraps on the shin, crossed.
function shinWrap(g, L) {
  wrapSeg(g, L.j, L.e, 0.34, 0.8, LEG_W, WRAP);
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = angOf(L.j, L.e);
  const n = [-Math.sin(a) * LEG_W * 0.55, Math.cos(a) * LEG_W * 0.55];
  g.strokeStyle = 'rgba(120,100,70,.7)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [u0, u1] of [[0.38, 0.52], [0.54, 0.68], [0.52, 0.38], [0.68, 0.54]]) {
    const p = at(u0);
    const q = at(u1);
    g.moveTo(p[0] - n[0], p[1] - n[1]);
    g.lineTo(q[0] + n[0], q[1] + n[1]);
  }
  g.stroke();
}

// ---------- Mae ----------
function maeHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  fairHead(g, face, blink, look);
  // The hair: down the back of the head, over the crown, soft curtain bangs over the brow.
  const tips = [[rx * 1.02, ry * 0.02], [rx * 0.8, -ry * 0.2], [rx * 0.56, ry * 0.0], [rx * 0.3, -ry * 0.24], [rx * 0.06, -ry * 0.06], [-rx * 0.18, -ry * 0.3]];
  inked(g, grad(g, -rx * 0.6, -ry * 1.4, rx * 0.8, ry * 0.4, ...HAIR), () => {
    g.moveTo(-rx * 1.04, ry * 0.58);
    g.quadraticCurveTo(-rx * 1.28, -ry * 0.5, -rx * 0.72, -ry * 1.05);
    g.bezierCurveTo(-rx * 0.2, -ry * 1.4, rx * 0.72, -ry * 1.3, rx * 1.04, -ry * 0.55);
    g.quadraticCurveTo(rx * 1.16, -ry * 0.24, tips[0][0], tips[0][1]);
    for (let i = 1; i < tips.length; i++) {
      const [ax, ay] = tips[i - 1];
      const [bx, by] = tips[i];
      g.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - ry * 0.18, bx, by);
    }
    g.quadraticCurveTo(-rx * 0.46, -ry * 0.12, -rx * 0.5, ry * 0.55);
    g.quadraticCurveTo(-rx * 0.8, ry * 0.78, -rx * 1.04, ry * 0.58);
    g.closePath();
  }, 1.6);
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(110,14,24,.55)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (const [x0, y0, cx, cy, x1, y1] of [[-0.2, -1.25, -0.75, -0.9, -0.95, 0.2], [0.25, -1.25, 0.05, -0.8, -0.1, -0.35], [0.62, -1.05, 0.7, -0.6, 0.52, -0.25]]) {
    g.moveTo(x0 * rx, y0 * ry);
    g.quadraticCurveTo(cx * rx, cy * ry, x1 * rx, y1 * ry);
  }
  g.stroke();
  line(g, SHINE, 1.1, -rx * 0.5, -ry * 1.05, rx * 0.05, -ry * 1.22);
  line(g, SHINE, 1, rx * 0.45, -ry * 1.08, rx * 0.8, -ry * 0.8);
  // A lock before the ear.
  inked(g, grad(g, 0, -ry * 0.2, 0, ry * 0.9, HAIR[1], HAIR[2]), () => {
    g.moveTo(-rx * 0.34, -ry * 0.15);
    g.quadraticCurveTo(-rx * 0.5, ry * 0.4, -rx * 0.34, ry * 0.95);
    g.quadraticCurveTo(-rx * 0.2, ry * 0.45, -rx * 0.14, -ry * 0.2);
    g.closePath();
  }, 1.1);
  // The red bow at the crown, its knot gold, two short tails.
  const bx = -rx * 0.66;
  const by = -ry * 1.02;
  const red = '#d8323a';
  inked(g, red, () => {
    g.moveTo(bx + 1, by + 3);
    g.quadraticCurveTo(bx - 2, by + 8, bx - 4, by + 10);
    g.lineTo(bx - 1.6, by + 10.4);
    g.quadraticCurveTo(bx + 0.2, by + 7, bx + 2.4, by + 3);
    g.closePath();
  }, 1.1);
  inked(g, red, () => {
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx - 6, by - 6.4, bx - 7.8, by - 1);
    g.quadraticCurveTo(bx - 6, by + 3, bx, by);
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + 5, by - 6.4, bx + 7, by - 2.6);
    g.quadraticCurveTo(bx + 5.6, by + 1.6, bx, by);
  }, 1.3);
  line(g, 'rgba(255,200,190,.5)', 0.8, bx - 5.6, by - 3, bx - 2.6, by - 3.4);
  inked(g, GOLD, () => g.arc(bx, by, 1.8, 0, TAU), 1);
}

// The high plait from her crown down her back, swinging with her run: overlapping links, each with its shine, a tuft and a gold ring.
function plait(g, P, r, t) {
  const s = clamp((P.vx || 0) * 0.045, 0, 9);
  const wave = Math.sin(t * 2.4) * 2;
  const up = P.air ? 5 : 0;
  const A = add(r.head, [-O.headRx * 0.66, -O.headRy * 0.95]);
  const E = [A[0] - 9 - s * 1.5, A[1] + 33 + wave - up - s * 0.6];
  const C = [A[0] - 15 - s * 0.6, A[1] + 7];
  const N = 11;
  let prev = A;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const v = 1 - u;
    const p = [v * v * A[0] + 2 * v * u * C[0] + u * u * E[0], v * v * A[1] + 2 * v * u * C[1] + u * u * E[1]];
    const a = Math.atan2(p[1] - prev[1], p[0] - prev[0]) + (i % 2 ? 0.5 : -0.5);
    const sz = 3.8 * (1 - u * 0.38);
    inked(g, grad(g, p[0] - sz, p[1] - sz, p[0] + sz, p[1] + sz, ...HAIR), () => g.ellipse(p[0], p[1], sz, sz * 0.78, a, 0, TAU), 1.3);
    line(g, SHINE, 0.7, p[0] - sz * 0.4, p[1] - sz * 0.25, p[0] + sz * 0.3, p[1] - sz * 0.35);
    prev = p;
  }
  inked(g, grad(g, E[0], E[1], E[0], E[1] + 8, HAIR[1], HAIR[2]), () => {
    g.moveTo(E[0] - 2, E[1] + 1);
    g.quadraticCurveTo(E[0] - 4 - s * 0.3, E[1] + 5, E[0] - 2 - s * 0.5, E[1] + 8 + wave * 0.3);
    g.quadraticCurveTo(E[0], E[1] + 6, E[0] + 2, E[1] + 1);
    g.closePath();
  }, 1.1);
  inked(g, GOLD, () => g.arc(E[0], E[1] + 1, 1.7, 0, TAU), 0.9);
}
// The scarf's two tails from the back of the neck, in her team's colour.
function scarfTails(g, P, r, t) {
  const s = clamp((P.vx || 0) * 0.04, 0, 8);
  const w = Math.sin(t * 2.6) * 1.8;
  const a = add(r.sh, r.R(-O.top * 0.5, -2));
  for (const [dy, len] of [[0, 1], [2.2, 0.75]]) {
    const end = [a[0] - (11 + s) * len, a[1] + 5 + dy - s * 0.3 - w * len - (P.air ? 2 : 0)];
    inked(g, SCARF, () => {
      g.moveTo(a[0], a[1] - 1.4 + dy);
      g.quadraticCurveTo((a[0] + end[0]) / 2, a[1] - 1 + dy + w * 0.4, end[0], end[1] - 1.2);
      g.lineTo(end[0] + 0.6, end[1] + 1.6);
      g.quadraticCurveTo((a[0] + end[0]) / 2 + 1, a[1] + 2 + dy, a[0] + 1, a[1] + 1.6 + dy);
      g.closePath();
    }, 1.1);
  }
}
function maeTorso(g, P, r, look) {
  const T = O.torso;
  const s = clamp((P.vx || 0) * 0.04, 0, 8);
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The wagasa slung like a sword: the grip up over her far shoulder, the tip down by her near hip.
  if (!look.skin) {
    g.save();
    g.translate(-13, -T - 9);
    g.rotate(2.45);
    g.scale(0.62, 0.62);
    drawBrolly(g, SCARF, false);
    g.restore();
  }
  // The obi's two tails out behind.
  for (const [dy, len] of [[0, 1], [1.4, 0.72]]) {
    inked(g, grad(g, 0, -4, 0, 10, ...DEEP), () => {
      g.moveTo(-O.bot + 0.4, -4.6 + dy);
      g.quadraticCurveTo(-O.bot - 4 - s * 0.5, -2, -O.bot - (5 + s) * len, 9 * len - s * 0.4);
      g.lineTo(-O.bot - (2.6 + s) * len, 9.4 * len - s * 0.4);
      g.quadraticCurveTo(-O.bot - 2, -1, -O.bot + 0.6, -2.4 + dy);
      g.closePath();
    }, 1.1);
  }
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T * 0.45, 0, -5, '#f8d8bc', '#e4b48e');
  g.fill();
  g.save();
  g.clip();
  // The crop top: black, wrapped and crossed at the chest, edged in deep red.
  const cut = -T * 0.44;
  g.fillStyle = grad(g, 0, -T - 2, 0, cut, ...BLACK);
  g.fillRect(-12, -T - 3, 24, cut + T + 3);
  for (const [x0, y0, x1, y1] of [[-O.top + 0.4, -T + 0.2, O.top + 1.2, cut + 0.4], [O.top - 0.2, -T + 0.2, 0.6, -T * 0.68]]) {
    line(g, INK, 3, x0, y0, x1, y1);
    line(g, '#c22e36', 1.5, x0, y0, x1, y1);
  }
  line(g, INK, 1, -12, cut, 12, cut);
  ell(g, 'rgba(255,255,255,.12)', O.top * 0.4, -T * 0.78, 1.6, 2.4, 0.3);
  ell(g, 'rgba(180,110,80,.35)', 0.8, -T * 0.3, 0.4, 1.6);
  // The obi, deep red, a gold cord along it; black shorts below.
  g.fillStyle = grad(g, 0, -6.2, 0, 0.2, ...DEEP);
  g.fillRect(-12, -6.4, 24, 6.6);
  line(g, INK, 1, -12, -6.4, 12, -6.4);
  line(g, GOLD, 0.9, -12, -3.3, 12, -3.3);
  g.fillStyle = BLACK[1];
  g.fillRect(-12, 0.2, 24, 4);
  line(g, INK, 0.9, -12, 0.2, 12, 0.2);
  ell(g, 'rgba(10,8,12,.28)', -O.bot, -T * 0.45, 3.4, T * 0.8);
  if (WARM) ell(g, WARMC + '.26)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The obi's knot at the small of her back.
  inked(g, grad(g, 0, -6, 0, 0, ...DEEP), () => g.ellipse(-O.bot - 0.2, -3.2, 2, 2.7, 0, 0, TAU), 1.1);
  if (look.holster) {
    g.save();
    g.translate(1, -0.6);
    g.rotate(0.25);
    inked(g, '#2c2620', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The scarf wrapped at her neck, in her team's colour.
  inked(g, SCARF, () => g.roundRect(-O.top - 1.4, -T - 2.6, O.top * 2 + 3, 4.6, 2.2), 1.4);
  line(g, SCARF_DARK, 0.9, -O.top, -T - 0.2, O.top + 1, -T - 0.6);
  g.restore();
}
// A leg: black, short black shorts over the top of the thigh, cream shin wraps, and on the far thigh the kunai in its strap.
function maeLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  const hip = r.hips[i];
  limb(g, LEG_W, [hip, L.j, L.e], near);
  tube(g, hip, L.j, 4.6, near ? CLOTH.near : CLOTH.far, 2.6);
  shinWrap(g, L);
  shoe(g, L.e, P.feet[i].ang || 0, near);
  if (!near) {
    wrapSeg(g, hip, L.j, 0.55, 0.72, LEG_W, '#3a2a22');
    const m = [lerp(hip[0], L.j[0], 0.62), lerp(hip[1], L.j[1], 0.62)];
    g.save();
    g.translate(m[0], m[1]);
    g.rotate(angOf(hip, L.j) - 0.25);
    inked(g, '#c9ced6', () => {
      g.moveTo(1, -2.6);
      g.lineTo(7, 0);
      g.lineTo(1, 1);
      g.closePath();
    }, 0.8);
    line(g, INK, 2, -3.4, -0.8, 1, -0.8);
    inked(g, GOLD, () => g.arc(-4.2, -0.8, 1, 0, TAU), 0.6);
    g.restore();
  }
}
function maeBack(g, P, r, t, look) {
  plait(g, P, r, t);
  scarfTails(g, P, r, t);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  armGuard(g, r.farArm, false);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  maeLeg(g, P, r, 1);
  maeLeg(g, P, r, 0);
  maeTorso(g, P, r, look);
}
function maeFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  armGuard(g, r.nearArm, true);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}
const MAE_C = { id: 'ma', back: maeBack, front: maeFront, head: maeHead, state: maeState };

// ---------- Her fan guards (FAN_GUARD, Area 17): girl soldiers with war fans and pistols ----------
// Black hair with a bun and a gold pin, a cream headband with a gold plate and two tails; Mae's red under black lacquer armour edged in gold, a
// cream collar crossed like Mae's, a skirt of three plates; the sash in team colour. The open war fan in the far hand, resting by her shoulder;
// `skin` raises it overhead.
function guardHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  // The bun at the back, behind the head, its gold pin through it.
  inked(g, grad(g, 0, -ry * 1.2, 0, -ry * 0.2, '#3a2a30', '#120c10'), () => g.arc(-rx * 0.92, -ry * 0.72, ry * 0.42, 0, TAU), 1.4);
  line(g, INK, 2.4, -rx * 1.4, -ry * 1.0, -rx * 0.5, -ry * 0.42);
  line(g, GOLD, 1.1, -rx * 1.4, -ry * 1.0, -rx * 0.5, -ry * 0.42);
  // The headband's tails behind.
  for (const dy of [0, 2.4]) line(g, INK, 2.6, -rx * 0.9, -ry * 0.25 + dy, -rx * 1.65, -ry * 0.02 + dy * 1.4);
  for (const dy of [0, 2.4]) line(g, WRAP, 1.3, -rx * 0.9, -ry * 0.25 + dy, -rx * 1.65, -ry * 0.02 + dy * 1.4);
  fairHead(g, face, blink, look);
  // Straight black hair over the crown, a short fringe.
  inked(g, grad(g, 0, -ry * 1.3, 0, ry * 0.3, '#3a2a30', '#120c10'), () => {
    g.moveTo(-rx * 1.04, ry * 0.45);
    g.quadraticCurveTo(-rx * 1.24, -ry * 0.5, -rx * 0.6, -ry * 1.1);
    g.bezierCurveTo(-rx * 0.1, -ry * 1.36, rx * 0.8, -ry * 1.2, rx * 1.04, -ry * 0.4);
    g.lineTo(rx * 0.98, -ry * 0.18);
    g.lineTo(rx * 0.7, -ry * 0.34);
    g.lineTo(rx * 0.42, -ry * 0.16);
    g.lineTo(rx * 0.14, -ry * 0.34);
    g.lineTo(-rx * 0.2, -ry * 0.2);
    g.quadraticCurveTo(-rx * 0.5, ry * 0.05, -rx * 0.5, ry * 0.5);
    g.quadraticCurveTo(-rx * 0.8, ry * 0.7, -rx * 1.04, ry * 0.45);
    g.closePath();
  }, 1.5);
  line(g, 'rgba(255,230,230,.2)', 1, -rx * 0.5, -ry * 1.02, rx * 0.15, -ry * 1.15);
  // The headband over the hair, the gold plate at the front.
  g.strokeStyle = INK;
  g.lineWidth = 3.6;
  g.lineCap = 'butt';
  g.beginPath();
  g.moveTo(-rx * 1.06, -ry * 0.3);
  g.quadraticCurveTo(0, -ry * 0.9, rx * 1.06, -ry * 0.62);
  g.stroke();
  g.strokeStyle = WRAP;
  g.lineWidth = 2;
  g.stroke();
  inked(g, grad(g, 0, -ry * 0.9, 0, -ry * 0.5, '#ffe9a0', '#b8862a'), () => g.roundRect(rx * 0.42, -ry * 0.86, rx * 0.36, ry * 0.3, 0.8), 0.8);
}
function guardTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The skirt of three plates over the hips.
  for (const [x, w] of [[-O.bot - 0.8, 5.4], [-2.4, 5], [O.bot - 4.4, 5.4]]) {
    inked(g, grad(g, 0, -1, 0, 7, '#2e2824', '#0c0a09'), () => {
      g.moveTo(x, -1.2);
      g.lineTo(x + w, -1.2);
      g.lineTo(x + w + 0.6, 6);
      g.lineTo(x - 0.6, 6);
      g.closePath();
    }, 1.1);
    line(g, GOLD, 0.7, x - 0.4, 5.2, x + w + 0.4, 5.2);
  }
  // The lacquered cuirass over her red, gold at the edges, lames across.
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, -6, -T - 2, 6, 2, '#4a403a', '#1c1714', '#0c0a09');
  g.fill();
  g.save();
  g.clip();
  for (const y of [-T * 0.62, -T * 0.4, -T * 0.18]) {
    line(g, 'rgba(0,0,0,.7)', 1, -12, y, 12, y);
    line(g, 'rgba(255,211,92,.45)', 0.6, -12, y + 0.9, 12, y + 0.9);
  }
  ell(g, 'rgba(255,255,255,.12)', O.top * 0.4, -T * 0.78, 1.6, 3, 0.3);
  if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  g.strokeStyle = GOLD;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-O.top + 0.6, -T + 0.6);
  g.quadraticCurveTo(0, -T - 0.6, O.top - 0.6, -T + 0.6);
  g.stroke();
  // The sash in her team's colour.
  inked(g, SCARF, () => g.roundRect(-O.bot - 1, -3.4, O.bot * 2 + 2, 3.2, 1.2), 1.2);
  line(g, SCARF_DARK, 0.7, -O.bot, -1.2, O.bot, -1.2);
  if (look.holster) {
    g.save();
    g.translate(1, -0.6);
    g.rotate(0.25);
    inked(g, '#2c2620', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The cream collar, crossed like Mae's.
  inked(g, WRAP, () => {
    g.moveTo(-O.top - 0.6, -T - 1.6);
    g.lineTo(O.top + 1, -T - 1.6);
    g.lineTo(0.8, -T + 4.4);
    g.closePath();
  }, 1.1);
  line(g, '#9a2430', 1.2, -O.top + 1, -T - 0.8, 0.8, -T + 3.2);
  g.restore();
}
// A red sleeve over the upper arm.
function sleeve(g, s, A, near) {
  tube(g, s, A.j, Math.hypot(A.j[0] - s[0], A.j[1] - s[1]), near ? '#9a2430' : '#6a1820', 2.4);
}
function guardBack(g, P, r, t, look) {
  const hs = P.hands || [];
  // The fan under the far hand, so the hand shows gripping it: resting back by the shoulder, or straight up overhead.
  const e = r.farArm.e;
  warFan(g, e[0], e[1], look.skin ? -1.6 : -2.35, 13);
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  sleeve(g, r.fS, r.farArm, false);
  hand(g, e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, e), false);
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? '#2e2824' : '#1c1816', 2.4);
    wrapSeg(g, L.j, L.e, 0.45, 0.75, LEG_W, WRAP);
    shoe(g, L.e, P.feet[i].ang || 0, near);
  }
  guardTorso(g, P, r, look);
}
function guardFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  sleeve(g, r.nS, r.nearArm, true);
  armGuard(g, r.nearArm, true);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}
const GUARD_C = { id: 'fg', back: guardBack, front: guardFront, head: guardHead, state: guardState };

// ---------- Drawing ----------
// In a fight, stamped from sprites like the Sniper. look: { color, warm }.
function stamp(g, o, look, gun, C, k) {
  addMaeStates();
  g.save();
  g.scale(k, k);
  stampSniper(g, o, { ...look, cape: 'none' }, gun, C);
  g.restore();
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them (her umbrella's grip).
function body(g, o, bob, swing, air, look, reach, gun, draw, C, k) {
  addMaeStates();
  g.save();
  g.scale(k, k);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / k, y / k]), gun, draw, C);
  g.restore();
}
export const stampMae = (g, o, look, gun) => stamp(g, o, look, gun, MAE_C, BUFF);
export const maeBody = (g, o, bob, swing, air, look, reach, gun, draw) => body(g, o, bob, swing, air, look, reach, gun, draw, MAE_C, BUFF);
export const stampGuard = (g, o, look, gun) => stamp(g, o, look, gun, GUARD_C, 1);
// The fan raised overhead (`skin`) needs the far hand up when no film places it.
export const guardBody = (g, o, bob, swing, air, look, reach, gun, draw) =>
  body(g, o, bob, swing, air, look, reach ?? (o.skin ? [[-4, -50], [7.4, -16.6]] : null), gun, draw, GUARD_C, 1);
