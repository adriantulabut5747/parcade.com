// Mae, redone (Dec 10, Adrian: "keep the red hair, redo everything, a hot looking cute attractive girl"; tasteful, nothing explicit, like
// VI). On the Sniper's body (sniper.js): a fair round head with the shared ink eyes (drawFace; Adrian, Dec 10) and a blush;
// glossy red hair with side-swept bangs, a long lock framing the face and a high ponytail to her hips tied with a bow in her team's colour
// (its two ribbon tails her one team-colour thing). A fitted jade battle dress in a qipao's cut: a mandarin collar piped in red, a red-piped
// opening across the chest with gold knot buttons, cap sleeves, a black silk sash with gold lines and a plaque and a bow at the back, the skirt
// split into front and back panels at mid-thigh, gold-trimmed, a gold plum blossom on the front panel. Bare arms, short black gloves with red cuffs and a gold
// bracelet, bare knees, glossy heeled knee boots with red soles, the kunai strapped to the far thigh, the wagasa slung on her back like a sword (gone
// with `skin`, so there's only ever one). Idle: a hand on her hip, and the hair tucked back behind her ear every few seconds.
// Live on springs in a fight, like Emman's, Ken's, Harry's and Kalpe's (`maeUnder`/`maeOver`): the ponytail as a chain of four links, the
// bow's ribbon tails, the sash bow's tails, the skirt's back and front panels (they lift a little in the air, never far). Films draw them
// still (`STAMP`). Her kit's casts: Lantern Fall's flick at the sky (`o.kit` 'call'); the glides and the Twirl stay heroes.js's
// `stampMaeAir`, on this body. Her fan guards (FAN_GUARD) wear the same body, unbuffed: below, unchanged. Every shape, colour, number and
// pose here is mine, unseen.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, smooth, win, add, stand, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, stampSniper, sniperBody } from './sniper.js';
import { drawBrolly, warFan } from './heroes.js';
import { downIn } from './emman.js';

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
const HAIR = ['#ff7a52', '#d8352f', '#7a1418'];
const HAIR_MID = '#c42c2a';
const HAIR_DARK = '#7a1418';
const SHINE = 'rgba(255,214,190,.7)';
const DRESS = ['#4a9a82', '#276352', '#133a30'];
const PIPE = '#d0303a';
const DEEP = ['#2c2228', '#0f0b0e'];
const CLOTH = { near: '#2a2530', far: '#1a171e' };
const WRAP = '#efe4d2';
const SKIN = ['#fff0e2', '#f8d6ba', '#d29a78'];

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
// Idle, 8 s round like the Sniper's: breathing, her weight on the back foot, the far hand on her hip; twice a round it comes up and tucks
// her hair behind her ear, and she looks over her shoulder once.
function idlePose(t) {
  const br = Math.sin(t * 2.6);
  const P = stand(br);
  const tuck = win(t, 2.4, 3.6, 0.35) + win(t, 6.6, 7.6, 0.3);
  const look = win(t, 4.6, 6.0, 0.3);
  P.hx = -0.6 + Math.sin(t * 0.7) * 0.5;
  P.feet = [{ x: 3.4, y: 0, ang: 0.05, st: true }, { x: -3.6, y: 0, ang: 0, st: true }];
  P.arms[1] = [lerp(-0.42, 2.85, tuck), lerp(0.74, 0.6, tuck)];
  P.tilt = 0.06 + Math.sin(t * 0.9) * 0.04 - look * 0.08;
  P.look = look * -1;
  P.face = 'calm';
  P.hands = ['fist', tuck > 0.3 ? 'open' : 'fist'];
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
  ARM_W = O.limbW + 0.3;
  LEG_W = O.limbW + 0.5;
  HAND = O.handR * 1.0;
  Object.assign(STATES, {
    maecall: [6, (i) => callPose(i / 5)],
    maeidle: [24, (i) => idlePose((i / 24) * 8)],
    fgup: [1, fanUpPose],
  });
}
// Her own idle only when nothing else is going on (a hit, a landing, a turn, a skid, a cast or a roll keep theirs).
function maeState(o, L) {
  if (o.kit?.k === 'call') return ['maecall', Math.min(5, Math.floor(o.kit.u * 6))];
  const t = o.t ?? 0;
  if (!o.ground || Math.abs(o.vx ?? 0) > 1 || o.dash || o.teeter || (o.hitAgo ?? 1e9) < 480 || o.throwing > 0 || o.cast) return null;
  if (L && (t - L.landAt < 330 || t - L.turnAt < 270 || t - L.brakeAt < 430 || t - L.dashAt < 900)) return null;
  return ['maeidle', Math.floor((((t / 8000) % 1) + 1) % 1 * 24)];
}
const guardState = (o) => (o.skin ? ['fgup', 0] : null);

// ---------- Shared parts ----------
// A fair round head with ink eyes and a little blush (her fan guards).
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
// A black forearm guard with a gold plate (her fan guards).
function armGuard(g, A, near) {
  wrapSeg(g, A.j, A.e, 0.38, 0.86, ARM_W, near ? '#2e2834' : '#1e1a22');
  const m = [lerp(A.j[0], A.e[0], 0.62), lerp(A.j[1], A.e[1], 0.62)];
  g.save();
  g.translate(m[0], m[1]);
  g.rotate(angOf(A.j, A.e));
  inked(g, grad(g, 0, -1.5, 0, 1.5, '#ffe9a0', '#b8862a'), () => g.roundRect(-1.8, -1.3, 3.6, 2.6, 0.6), 0.7);
  g.restore();
}

// ---------- Mae: the face ----------
// Her face: the shared ink eyes, brows and mouth (drawFace, the uniform every hero uses), a light blush under them.
function maeFace(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const lx = look * rx * 0.1;
  g.save();
  g.beginPath();
  headPath(g, rx, ry);
  g.clip();
  ell(g, 'rgba(255,112,124,.26)', rx * 0.62 + lx * 0.5, ry * 0.68, rx * 0.16, ry * 0.09);
  ell(g, 'rgba(255,112,124,.18)', -rx * 0.14 + lx * 0.5, ry * 0.72, rx * 0.12, ry * 0.07);
  g.restore();
  drawFace(g, face, blink, look);
}

// ---------- Mae: the head and hair ----------
// The ponytail's root at the back of her crown, and the bow tied round it (head frame).
const TAIL_ROOT = () => [-O.headRx * 0.66, -O.headRy * 0.9];
function maeHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (!STAMP) {
    ponytail(g, TAIL_ROOT(), TAIL_REST);
    ribbonTails(g, TAIL_ROOT(), [-0.5, 0.86], [-0.2, 0.98]);
  }
  // Hair behind the head: down past the nape.
  inked(g, grad(g, 0, -ry, 0, ry * 1.2, HAIR[1], HAIR[2]), () => {
    g.moveTo(-rx * 0.3, -ry * 0.9);
    g.quadraticCurveTo(-rx * 1.28, -ry * 0.6, -rx * 1.12, ry * 0.5);
    g.quadraticCurveTo(-rx * 1.04, ry * 1.08, -rx * 0.7, ry * 1.2);
    g.lineTo(-rx * 0.56, ry * 0.92);
    g.lineTo(-rx * 0.3, ry * 1.08);
    g.quadraticCurveTo(-rx * 0.1, ry * 0.4, -rx * 0.2, -ry * 0.9);
    g.closePath();
  }, 1.4);
  // The face.
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.3, -ry * 0.05, 0, rx * 0.1, 0, rx * 1.35);
  sk.addColorStop(0, SKIN[0]);
  sk.addColorStop(0.55, SKIN[1]);
  sk.addColorStop(1, SKIN[2]);
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  // The hair's shadow across the brow.
  ell(g, 'rgba(160,60,50,.16)', rx * 0.2, -ry * 0.05, rx * 1.1, ry * 0.22);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  maeFace(g, face, blink, look);
  // The crown and the side-swept bangs: full over the crown, swept from the part at the back over the brow in long pointed locks to the
  // front temple.
  const bangs = () => {
    g.moveTo(-rx * 1.08, ry * 0.4);
    g.quadraticCurveTo(-rx * 1.3, -ry * 0.62, -rx * 0.62, -ry * 1.08);
    g.bezierCurveTo(-rx * 0.1, -ry * 1.42, rx * 0.8, -ry * 1.3, rx * 1.08, -ry * 0.46);
    g.quadraticCurveTo(rx * 1.2, -ry * 0.05, rx * 1.02, ry * 0.18);
    g.quadraticCurveTo(rx * 0.84, -ry * 0.12, rx * 0.66, -ry * 0.06);
    g.quadraticCurveTo(rx * 0.56, -ry * 0.2, rx * 0.36, -ry * 0.08);
    g.quadraticCurveTo(rx * 0.24, -ry * 0.3, rx * 0.02, -ry * 0.2);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.3, -rx * 0.24, -ry * 0.06);
    g.quadraticCurveTo(-rx * 0.24, ry * 0.3, -rx * 0.32, ry * 0.62);
    g.quadraticCurveTo(-rx * 0.5, ry * 1.04, -rx * 0.84, ry * 0.86);
    g.quadraticCurveTo(-rx * 1.04, ry * 0.7, -rx * 1.08, ry * 0.4);
    g.closePath();
  };
  inked(g, grad(g, -rx * 0.4, -ry * 1.4, rx * 0.6, ry * 0.3, ...HAIR), bangs, 1.5);
  g.save();
  g.beginPath();
  bangs();
  g.clip();
  // Strands running the way the bangs sweep, and the angel ring of shine across the crown.
  g.strokeStyle = 'rgba(110,14,22,.55)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const [x0, y0, cx, cy, x1, y1] of [[-0.5, -1.15, 0.2, -1.0, 0.7, -0.15], [-0.2, -1.25, 0.5, -0.9, 0.95, 0.1], [-0.8, -0.9, -0.1, -0.6, 0.3, -0.15], [-0.95, -0.6, -0.9, 0.0, -0.75, 0.45]]) {
    g.moveTo(x0 * rx, y0 * ry);
    g.quadraticCurveTo(cx * rx, cy * ry, x1 * rx, y1 * ry);
  }
  g.stroke();
  g.strokeStyle = SHINE;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-rx * 0.62, -ry * 0.8);
  g.quadraticCurveTo(-rx * 0.1, -ry * 1.12, rx * 0.5, -ry * 0.92);
  g.stroke();
  g.strokeStyle = 'rgba(255,240,225,.5)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(-rx * 0.35, -ry * 0.98);
  g.quadraticCurveTo(-rx * 0.1, -ry * 1.04, rx * 0.15, -ry * 1.0);
  g.stroke();
  g.restore();
  // The long lock framing her face, from the temple down past the jaw, curled in at its end.
  inked(g, grad(g, 0, -ry * 0.2, 0, ry * 1.3, HAIR[1], HAIR[2]), () => {
    g.moveTo(-rx * 0.38, -ry * 0.3);
    g.quadraticCurveTo(-rx * 0.62, ry * 0.5, -rx * 0.36, ry * 1.22);
    g.quadraticCurveTo(-rx * 0.2, ry * 1.34, -rx * 0.12, ry * 1.12);
    g.quadraticCurveTo(-rx * 0.3, ry * 0.9, -rx * 0.12, ry * 0.2);
    g.quadraticCurveTo(-rx * 0.12, -ry * 0.16, -rx * 0.38, -ry * 0.3);
    g.closePath();
  }, 1.1);
  line(g, SHINE, 0.7, -rx * 0.42, ry * 0.1, -rx * 0.36, ry * 0.7);
  // The ponytail's tie: the bow in her team's colour, a gold pin through the knot (its tails and the tail itself are live in a fight).
  const [bx, by] = TAIL_ROOT();
  inked(g, SCARF, () => {
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx - 5.4, by - 6, bx - 6.6, by - 0.6);
    g.quadraticCurveTo(bx - 5, by + 2.6, bx, by);
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + 4.6, by - 6.2, bx + 6.4, by - 2.2);
    g.quadraticCurveTo(bx + 5, by + 1.4, bx, by);
  }, 1.2);
  g.strokeStyle = SCARF_DARK;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(bx - 1.4, by - 0.6);
  g.quadraticCurveTo(bx - 3.6, by - 3, bx - 5.2, by - 1.4);
  g.moveTo(bx + 1.4, by - 0.8);
  g.quadraticCurveTo(bx + 3.4, by - 3.2, bx + 5, by - 2);
  g.stroke();
  line(g, 'rgba(255,255,255,.35)', 0.7, bx - 4.6, by - 3.6, bx - 2.4, by - 4);
  inked(g, SCARF_DARK, () => g.ellipse(bx, by, 1.6, 1.8, 0, 0, TAU), 0.9);
  line(g, INK, 1.5, bx - 1.2, by + 1.4, bx + 2.6, by - 3.2);
  line(g, GOLD, 0.7, bx - 1.2, by + 1.4, bx + 2.6, by - 3.2);
  inked(g, '#d0303a', () => g.arc(bx + 2.9, by - 3.6, 0.9, 0, TAU), 0.6);
}
// The ponytail from its root at p along four links, each a direction: a tapered lock with strands down it and a shine, a pointed tip.
const TAIL_LEN = [7.5, 9, 9, 8.5];
const TAIL_W = [7, 9, 8.4, 6.4, 3.6];
const TAIL_REST = [[-0.8, 0.6], [-0.35, 0.94], [-0.12, 0.99], [-0.04, 1]];
function ponytail(g, p, dirs) {
  const pts = [p];
  for (let i = 0; i < 4; i++) {
    const q = pts[i];
    pts.push([q[0] + dirs[i][0] * TAIL_LEN[i], q[1] + dirs[i][1] * TAIL_LEN[i]]);
  }
  // Each point's normal from the links either side of it, so the edges bend smoothly.
  const nrm = pts.map((_, i) => {
    const a = dirs[Math.max(0, i - 1)];
    const b = dirs[Math.min(3, i)];
    const x = a[0] + b[0];
    const y = a[1] + b[1];
    const l = Math.hypot(x, y) || 1;
    return [-y / l, x / l];
  });
  const side = (i, k) => [pts[i][0] + nrm[i][0] * TAIL_W[i] * 0.5 * k, pts[i][1] + nrm[i][1] * TAIL_W[i] * 0.5 * k];
  const edge = (k) => {
    for (let i = 1; i <= 4; i++) {
      const a = side(i - 1, k);
      const b = side(i, k);
      g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
  };
  g.beginPath();
  g.moveTo(...side(0, 1));
  edge(1);
  // The tip: two soft locks, not a point.
  const d = dirs[3];
  const q = [-d[1], d[0]];
  const tp = pts[4];
  g.quadraticCurveTo(tp[0] + d[0] * 3 + q[0] * 1.6, tp[1] + d[1] * 3 + q[1] * 1.6, tp[0] + d[0] * 3.4 + q[0] * 0.4, tp[1] + d[1] * 3.4 + q[1] * 0.4);
  g.quadraticCurveTo(tp[0] + d[0] * 1.6, tp[1] + d[1] * 1.6, tp[0] + d[0] * 2.6 - q[0] * 1.2, tp[1] + d[1] * 2.6 - q[1] * 1.2);
  const back = [];
  for (let i = 4; i >= 1; i--) back.push([side(i, -1), side(i - 1, -1)]);
  for (const [a, b] of back) g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  g.lineTo(...side(0, -1));
  g.closePath();
  g.fillStyle = HAIR_MID;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.lineJoin = 'round';
  g.stroke();
  // A darker strand down the shade side, a shine down the lit one.
  for (const [k, c, w] of [[-0.45, HAIR_DARK, 1.1], [0.35, SHINE, 0.8]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(...side(0, k));
    for (let i = 1; i <= 3; i++) {
      const a = side(i, k);
      g.lineTo(a[0], a[1]);
    }
    g.stroke();
  }
}
// A ribbon tail from p along d: a flat strip with a forked end.
function ribbon(g, p, d, len, w, fill) {
  const q = [-d[1], d[0]];
  const at = (u, s) => [p[0] + d[0] * len * u + q[0] * s, p[1] + d[1] * len * u + q[1] * s];
  inked(g, fill, () => {
    g.moveTo(...at(0, -w / 2));
    g.quadraticCurveTo(...at(0.5, -w * 0.3 + 0.6), ...at(1, -w / 2));
    g.lineTo(...at(0.86, 0));
    g.lineTo(...at(1, w / 2));
    g.quadraticCurveTo(...at(0.5, w * 0.3 + 0.6), ...at(0, w / 2));
    g.closePath();
  }, 0.9);
}
function ribbonTails(g, p, d0, d1) {
  ribbon(g, p, d1, 9, 2.4, SCARF_DARK);
  ribbon(g, p, d0, 11.5, 2.6, SCARF);
}

// ---------- Mae: the dress ----------
// Her figure: a shaped waist between the shoulders and the hips (hip frame, up is -y).
function figure(g) {
  const T = O.torso;
  g.moveTo(-O.bot + 0.2, 1.4);
  g.quadraticCurveTo(-O.bot + 1.6, -T * 0.32, -O.top - 0.2, -T * 0.66);
  g.quadraticCurveTo(-O.top - 0.6, -T * 0.9, -O.top, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top, -T);
  g.quadraticCurveTo(O.top + 1.6, -T * 0.84, O.top + 0.9, -T * 0.6);
  g.quadraticCurveTo(O.bot - 2.4, -T * 0.4, O.bot - 0.2, 1.4);
  g.quadraticCurveTo(0, 2.6, -O.bot + 0.2, 1.4);
  g.closePath();
}
const SASH_BOW = () => [-O.bot + 0.8, -3.8];
function maeTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The wagasa slung like a sword: the grip up over her far shoulder, the tip down by her near hip.
  if (!look.skin && !look.bare) {
    g.save();
    g.translate(-13, -T - 9);
    g.rotate(2.45);
    g.scale(0.62, 0.62);
    drawBrolly(g, SCARF, false);
    g.restore();
  }
  if (!STAMP) sashTails(g, SASH_BOW(), [-0.5, 0.86], [-0.25, 0.97]);
  // The skirt's sides round the hips, under the dress (the panels hang from the sash: live in a fight).
  inked(g, grad(g, 0, -2, 0, 4, DRESS[1], DRESS[2]), () => {
    g.moveTo(-O.bot - 0.4, -2);
    g.lineTo(O.bot + 0.4, -2);
    g.quadraticCurveTo(O.bot + 1.6, 1, O.bot + 1.4, 3.6);
    g.lineTo(-O.bot - 1.4, 3.6);
    g.quadraticCurveTo(-O.bot - 1.6, 1, -O.bot - 0.4, -2);
    g.closePath();
  }, 1.3);
  g.beginPath();
  figure(g);
  g.fillStyle = grad(g, -6, -T - 2, 6, 2, ...DRESS);
  g.fill();
  g.save();
  g.clip();
  // The dress's sheen down the front and over the shoulder, its shade at the back.
  ell(g, 'rgba(255,255,255,.13)', O.top * 0.5, -T * 0.72, 1.6, 3.4, 0.25);
  ell(g, 'rgba(0,0,0,.3)', -O.bot + 0.6, -T * 0.5, 2.6, T * 0.7);
  // The opening across the chest, piped in red, two gold knot buttons along it.
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(O.top - 2.4, -T + 0.4);
  g.quadraticCurveTo(O.top - 0.6, -T * 0.82, O.top + 1.2, -T * 0.7);
  g.stroke();
  g.strokeStyle = PIPE;
  g.lineWidth = 0.9;
  g.stroke();
  for (const [x, y] of [[O.top - 1.6, -T * 0.88], [O.top + 0.3, -T * 0.74]]) {
    ell(g, INK, x, y, 1, 0.8);
    ell(g, GOLD, x, y, 0.6, 0.45);
  }
  if (WARM) ell(g, WARMC + '.26)', 0, 1.5, 8, 2.5);
  // The sash: deep red silk, gold edges, a gold plaque at the front.
  g.fillStyle = grad(g, 0, -6.4, 0, -1.6, ...DEEP);
  g.fillRect(-12, -6.4, 24, 4.8);
  line(g, INK, 0.9, -12, -6.4, 12, -6.4);
  line(g, INK, 0.9, -12, -1.6, 12, -1.6);
  line(g, GOLD, 0.6, -12, -5.7, 12, -5.7);
  line(g, GOLD, 0.6, -12, -2.3, 12, -2.3);
  g.restore();
  g.beginPath();
  figure(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  inked(g, grad(g, 0, -5.4, 0, -2.6, '#ffe9a0', '#b8862a'), () => g.roundRect(O.bot - 4.8, -5.4, 3.2, 3, 0.8), 0.7);
  // The sash's bow at the small of her back.
  const [kx, ky] = SASH_BOW();
  inked(g, DEEP[0], () => {
    g.ellipse(kx - 2.4, ky - 0.6, 2.6, 1.6, -0.4, 0, TAU);
  }, 1);
  inked(g, DEEP[0], () => g.ellipse(kx - 1.6, ky + 1.4, 2.2, 1.4, 0.5, 0, TAU), 1);
  inked(g, DEEP[1], () => g.ellipse(kx - 0.6, ky, 1.3, 1.5, 0, 0, TAU), 0.9);
  if (look.holster) {
    g.save();
    g.translate(1, -0.2);
    g.rotate(0.25);
    inked(g, '#2c2620', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  // The mandarin collar, piped in red, a gold frog clasp at the front.
  inked(g, DRESS[1], () => g.roundRect(-O.top - 0.6, -T - 3.2, O.top * 2 + 1.6, 3.6, 1.4), 1.2);
  line(g, PIPE, 0.7, -O.top, -T - 2.7, O.top + 0.6, -T - 2.7);
  ell(g, GOLD, O.top + 0.2, -T - 1.4, 0.9, 0.7);
  g.restore();
}
// Bare arm from under the cap sleeve to the short glove (sniper.js's limb stays under it as the glove and the outline).
function bareArm(g, s, A, near) {
  const g2 = [lerp(A.j[0], A.e[0], 0.66), lerp(A.j[1], A.e[1], 0.66)];
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(s[0], s[1]);
  g.lineTo(A.j[0], A.j[1]);
  g.lineTo(g2[0], g2[1]);
  g.strokeStyle = near ? SKIN[1] : SKIN[2];
  g.lineWidth = ARM_W - 1.6;
  g.stroke();
  if (near) {
    g.beginPath();
    g.moveTo(s[0] + 0.4, s[1] - 0.6);
    g.lineTo(A.j[0] + 0.4, A.j[1] - 0.6);
    g.strokeStyle = 'rgba(255,245,235,.55)';
    g.lineWidth = 0.8;
    g.stroke();
  }
}
// A cap sleeve over the top of the arm, piped in red at its hem.
function capSleeve(g, s, A, near) {
  tube(g, s, A.j, 4.2, near ? DRESS[1] : DRESS[2], 2.2);
  const a = angOf(s, A.j);
  const e = [s[0] + Math.cos(a) * 3.8, s[1] + Math.sin(a) * 3.8];
  const n = [-Math.sin(a), Math.cos(a)];
  const h = (O.limbW + 2.2) * 0.5;
  line(g, PIPE, 0.8, e[0] - n[0] * h, e[1] - n[1] * h, e[0] + n[0] * h, e[1] + n[1] * h);
}
// The glove's red cuff at the wrist, and on the near arm a gold bracelet above it.
function cuff(g, A, near) {
  wrapSeg(g, A.j, A.e, 0.7, 0.82, ARM_W - 0.4, near ? '#c22e36' : '#7e1a22');
  if (near) wrapSeg(g, A.j, A.e, 0.58, 0.63, ARM_W - 1, GOLD);
}
// A glossy heeled boot: the shaft up the shin with a red turned-down top and a gold buckle, the foot pointed, a heel, a red sole.
function boot(g, L, ang, near) {
  const fill = near ? '#1c1820' : '#121016';
  wrapSeg(g, L.j, L.e, 0.34, 1, LEG_W - 0.2, fill);
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = angOf(L.j, L.e);
  const n = [-Math.sin(a), Math.cos(a)];
  const t = at(0.38);
  const h = (LEG_W + 0.4) * 0.5;
  line(g, near ? '#a82630' : '#6e1820', 1.6, t[0] - n[0] * h, t[1] - n[1] * h, t[0] + n[0] * h, t[1] + n[1] * h);
  if (near) {
    const m = at(0.62);
    ell(g, GOLD, m[0] + n[0] * h * 0.6, m[1] + n[1] * h * 0.6, 0.8, 0.8);
    const p = at(0.46);
    const q = at(0.9);
    line(g, 'rgba(255,255,255,.22)', 0.6, p[0] - n[0] * h * 0.4, p[1] - n[1] * h * 0.4, q[0] - n[0] * h * 0.4, q[1] - n[1] * h * 0.4);
  }
  const [Lb, hb] = O.boot;
  g.save();
  g.translate(L.e[0], L.e[1]);
  g.rotate(ang);
  inked(g, fill, () => {
    g.moveTo(-Lb * 0.26, -hb * 0.5);
    g.lineTo(Lb * 0.18, -hb * 0.42);
    g.quadraticCurveTo(Lb * 0.6, -hb * 0.1, Lb * 0.74, hb * 0.42);
    g.lineTo(Lb * 0.7, hb * 0.55);
    g.lineTo(Lb * 0.16, hb * 0.38);
    g.lineTo(-Lb * 0.06, hb * 0.3);
    g.lineTo(-Lb * 0.08, hb * 0.55);
    g.lineTo(-Lb * 0.3, hb * 0.55);
    g.quadraticCurveTo(-Lb * 0.34, 0, -Lb * 0.26, -hb * 0.5);
    g.closePath();
  }, 1.2);
  line(g, '#c22e36', 0.6, Lb * 0.18, hb * 0.44, Lb * 0.66, hb * 0.56);
  if (near) line(g, 'rgba(255,255,255,.25)', 0.6, Lb * 0.1, -hb * 0.24, Lb * 0.46, -hb * 0.02);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-Lb * 0.3, hb * 0.48, Lb * 0.98, hb * 0.08);
  }
  g.restore();
}
// A leg: black, the heeled boot, and on the far thigh the kunai in its strap.
function maeLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  const hip = r.hips[i];
  limb(g, LEG_W, [hip, L.j, L.e], near);
  // Bare from under the skirt to the knee-high boot (the skirt hides the thigh on this short leg, so the knee is what shows).
  const kn = [lerp(hip[0], L.j[0], 0.45), lerp(hip[1], L.j[1], 0.45)];
  const sh = [lerp(L.j[0], L.e[0], 0.36), lerp(L.j[1], L.e[1], 0.36)];
  g.lineCap = 'butt';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(kn[0], kn[1]);
  g.lineTo(L.j[0], L.j[1]);
  g.lineTo(sh[0], sh[1]);
  g.strokeStyle = near ? SKIN[1] : SKIN[2];
  g.lineWidth = LEG_W - 1.6;
  g.stroke();
  if (near) {
    g.beginPath();
    g.moveTo(kn[0] + 0.5, kn[1]);
    g.lineTo(L.j[0] + 0.6, L.j[1] - 0.2);
    g.strokeStyle = 'rgba(255,245,235,.5)';
    g.lineWidth = 0.8;
    g.stroke();
  }
  boot(g, L, P.feet[i].ang || 0, near);
  if (!near) {
    wrapSeg(g, hip, L.j, 0.62, 0.76, LEG_W, '#3a2a22');
    const m = [lerp(hip[0], L.j[0], 0.68), lerp(hip[1], L.j[1], 0.68)];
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
// The skirt's panels, pivot at 0,0 under the sash (+y down): back (-1) or front (1). Black, a red lining glimpsed at the split, gold trim at
// the hem, the front one with a gold plum blossom.
const PANEL_LEN = 10.5;
function panel(g, side) {
  const L = PANEL_LEN;
  const [x0, x1] = side < 0 ? [-8, 1.5] : [-1.5, 7.6];
  const flare = side * 1.4;
  const shape = () => {
    g.moveTo(x0, 0);
    g.lineTo(x1, 0);
    g.quadraticCurveTo(x1 + (side > 0 ? flare : 0) * 0.6, L * 0.6, x1 + (side > 0 ? flare : 0), L);
    g.quadraticCurveTo((x0 + x1) / 2, L + 1, x0 + (side < 0 ? flare : 0), L - 0.4);
    g.quadraticCurveTo(x0 + (side < 0 ? flare : 0) * 0.6, L * 0.6, x0, 0);
    g.closePath();
  };
  g.fillStyle = side < 0 ? DRESS[2] : DRESS[1];
  g.beginPath();
  shape();
  g.fill();
  // Red lining at the split edge (the back edge of the front panel, the front edge of the back one).
  const sx = side > 0 ? x0 : x1;
  g.strokeStyle = PIPE;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(sx + side * 0.5, 1);
  g.lineTo(sx + side * 0.5, L - 0.8);
  g.stroke();
  g.strokeStyle = GOLD;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x0 + (side < 0 ? flare : 0) + 0.6, L - 1.2);
  g.quadraticCurveTo((x0 + x1) / 2, L - 0.2, x1 + (side > 0 ? flare : 0) - 0.6, L - 0.8);
  g.stroke();
  if (side > 0) {
    // The plum blossom: five gold petals round a red heart.
    const cx = 3.2;
    const cy = L * 0.52;
    for (let i = 0; i < 5; i++) ell(g, GOLD, cx + Math.cos((i * TAU) / 5) * 1.1, cy + Math.sin((i * TAU) / 5) * 1.1, 0.75, 0.75);
    ell(g, '#c22e36', cx, cy, 0.5, 0.5);
    ell(g, 'rgba(255,255,255,.1)', 4.6, L * 0.3, 1, 3, 0.1);
  }
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.lineJoin = 'round';
  g.beginPath();
  shape();
  g.stroke();
}
// A panel's swing th: sheared about its top edge, which stays under the sash (turned, its corners would ride up into it); a little shorter
// as it swings out.
const swing = (g, th) => g.transform(1, 0, -Math.tan(th), Math.cos(th), 0, 0);
const PANEL_AT = (r, side) => add(r.hip, r.R(side * 1.2, -1.9));
function sashTails(g, p, d0, d1) {
  ribbon(g, p, d1, 8, 2.6, DEEP[1]);
  ribbon(g, p, d0, 10, 3, DEEP[0]);
}
function maeBack(g, P, r, t, look) {
  if (!STAMP) {
    const p = PANEL_AT(r, -1);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(P.lean);
    swing(g, 0.06);
    panel(g, -1);
    g.restore();
  }
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  bareArm(g, r.fS, r.farArm, false);
  capSleeve(g, r.fS, r.farArm, false);
  cuff(g, r.farArm, false);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  maeLeg(g, P, r, 1);
  maeLeg(g, P, r, 0);
  maeTorso(g, P, r, look);
  if (!STAMP) {
    const p = PANEL_AT(r, 1);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(P.lean);
    panel(g, 1);
    g.restore();
  }
}
function maeFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  bareArm(g, r.nS, r.nearArm, true);
  capSleeve(g, r.nS, r.nearArm, true);
  cuff(g, r.nearArm, true);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

// ---------- On springs (Dec 10, the same physics as Emman's, Juno's, Harry's and Kalpe's; the numbers are mine) ----------
// Per player: the ponytail's four links (each a pendulum pulled toward the one above it, so a swing runs down it), the bow's two ribbon
// tails and the sash bow's two (light: dragged back by the air), and the skirt panels' swing about the sash (damped springs: they trail on
// the run, lift a little in the air and slap down on a landing, held to a modest range).
const SWAY = new Map();
const GRAV = 900;
// [length, air drag, damping, limit, pull toward the link above]: ponytail 1-4, ribbon tails 2, sash tails 2. Dec 12 (Adrian: "moves so
// fast and over reacting"): the lengths here only set the swing's pace (the drawn ones are TAIL_LEN), so they're long for a slow, heavy
// swing, damped near half of critical so a stop settles in one swing back, and the links pull on each other less, so the tip doesn't whip.
const PEND = [[18, 1.6, 6.5, 1.2, 0], [20, 1.8, 6, 1.3, 30], [20, 2, 5.5, 1.4, 25], [19, 2.2, 5, 1.5, 20], [16, 1.7, 5, 2.2, 0], [14, 1.7, 5, 2.2, 0], [15, 1.5, 5, 2.2, 0], [13, 1.5, 5, 2.2, 0]];
// A start, stop or turn throws hair and ribbon half as hard as a free bob would be thrown: hair is light and the air holds it.
const KICK = 0.4;
function swayOf(o) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  const f = o.f || 1;
  // Harry's lesson (Dec 10, springs.js): the body's own point, never the hip, which jumps with every turn and pose change.
  const x = o.x ?? 0;
  const y = o.y ?? 0;
  let S = SWAY.get(id);
  const dt0 = S ? (t - S.t) / 1000 : 0;
  // New, or back after a gap or a respawn: start at rest.
  if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
    S = { t, x, y, vx: 0, vy: 0, ax: 0, ay: 0, bk: 0.06, bkv: 0, fr: 0, frv: 0, th: PEND.map(() => 0), w: PEND.map(() => 0) };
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
  // The back panel trails and lifts behind; the front one is pressed back against her legs on the run and lifts forward in the air.
  const bkq = clamp(0.06 + 0.0018 * vx * f + 0.00012 * ax * f + 0.0003 * ay, -0.2, 0.7);
  const frq = clamp(0.0012 * vx * f + 0.0001 * ax * f - 0.00028 * ay, -0.45, 0.4);
  const pend = (th, w, len, drag, damp) => (-Math.max(GRAV - ay, GRAV * 0.5) * Math.sin(th) - (KICK * ax + drag * vx) * Math.cos(th)) / len - damp * w;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    S.bkv += (180 * (bkq - S.bk) - 10 * S.bkv) * h;
    S.bk += S.bkv * h;
    S.frv += (220 * (frq - S.fr) - 11 * S.frv) * h;
    S.fr += S.frv * h;
    for (let j = 0; j < PEND.length; j++) {
      const [len, drag, damp, lim, pull] = PEND[j];
      S.w[j] += (pend(S.th[j], S.w[j], len, drag, damp) + (pull ? pull * (S.th[j - 1] - S.th[j]) : 0)) * h;
      S.th[j] += S.w[j] * h;
      // A soft stop at the limit (springs.js), so a hard turn never slams a link there and holds it.
      if (Math.abs(S.th[j]) > lim) {
        S.th[j] = Math.sign(S.th[j]) * lim;
        if (S.w[j] * S.th[j] > 0) S.w[j] *= -0.2;
      }
    }
  }
  S.bk = clamp(S.bk, -0.25, 0.55);
  S.fr = clamp(S.fr, -0.5, 0.45);
  return S;
}
// A hang d bent toward the back (-x) by k: hair and ribbon have some spring of their own.
const backOf = (d, k) => {
  const x = d[0] - k;
  const y = d[1] - k * 0.25;
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const STIFF = [1.1, 0.45, 0.2, 0.08];
// Drawn live under her baked sprites each frame (sniper.js stampSniper, C.under): the skirt's back panel, the sash bow's tails, and off the
// head (head = where the head sprite goes, [x, y, tilt]) the ponytail and the bow's ribbon tails.
function maeUnder(g, P, r, o, dx, head) {
  const S = swayOf(o);
  const p = PANEL_AT(r, -1);
  g.save();
  g.translate(p[0] + dx, p[1]);
  g.rotate(P.lean);
  swing(g, S.bk);
  panel(g, -1);
  g.restore();
  g.save();
  g.translate(r.hip[0] + dx, r.hip[1]);
  g.rotate(P.lean);
  const [kx, ky] = SASH_BOW();
  g.translate(kx, ky);
  g.rotate(-P.lean);
  sashTails(g, [0, 0], downIn(g, S.th[6]), downIn(g, S.th[7] + 0.1));
  g.restore();
  if (head) {
    g.save();
    g.translate(head[0], head[1]);
    g.rotate(head[2]);
    const root = TAIL_ROOT();
    ponytail(g, root, S.th.slice(0, 4).map((th, i) => backOf(downIn(g, th), STIFF[i])));
    ribbonTails(g, root, backOf(downIn(g, S.th[4]), 0.5), backOf(downIn(g, S.th[5]), 0.3));
    g.restore();
  }
}
// Drawn live over her baked back (sniper.js C.over), under the near arm and the gun: the skirt's front panel.
function maeOver(g, P, r, o, dx) {
  const S = swayOf(o);
  const p = PANEL_AT(r, 1);
  g.save();
  g.translate(p[0] + dx, p[1]);
  g.rotate(P.lean);
  swing(g, S.fr);
  panel(g, 1);
  g.restore();
}
const MAE_C = { id: 'ma', back: maeBack, front: maeFront, head: maeHead, state: maeState, under: maeUnder, over: maeOver };
// Films: the live parts drawn still in the bake.
let STAMP = false;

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
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, C);
  } finally {
    STAMP = false;
    g.restore();
  }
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
