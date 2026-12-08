// Jen, the outfitter's merchant in Area 16 (Adrian, Nov 15: a woman on the counter, a ninja, a hot one, with glasses; his reference: a big pale
// round head, an auburn bob with bangs swept across, a pink headband, big round orange glasses). On the Sniper's body (sniper.js) like Mae:
// a fitted navy wrap top edged in pink, a mask scarf pulled down round her neck, a dark obi with a pink cord and a kunai pouch, navy trousers,
// arm guards with a gold plate, cream shin wraps. She's a grown woman: confident, never explicit. Nobody's side: just a merchant (Adrian).
// Her poses behind the counter: hands on it, watching you, pushing her glasses up, flipping a kunai, folding cloth, looking up when you come
// in, a hand on her hip when she talks (`o.kit`). Every colour, pose and size here is mine, unconfirmed.
import { O, STATES, TAU, INK, GOLD, clamp, lerp, smooth, stand, inked, limb, hand, shoe, tube, headPath, torsoPath, angOf, stampSniper } from './sniper.js';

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
// Set in addJenStates: O isn't there yet when this file loads (the import cycle).
let ARM_W, LEG_W, HAND;
const HAIR = ['#c8683a', '#9a4422', '#4e1c0c'];
const SHINE = 'rgba(255,200,160,.5)';
const NAVY = ['#343c5c', '#161a2a'];
const CLOTH = { near: '#2a3048', far: '#1a1e30' };
const PINK = '#ec6f92';
const PINK_DARK = '#a8405e';
const LENS = '#f2601e';
const WRAP = '#efe4d2';

// ---------- Poses ----------
// Hands resting on the counter top (about 22 over her feet).
function onCounter(br = 0) {
  const P = stand(br);
  P.pist = [0.86, 0.66, 0];
  P.arms[1] = [0.92, 0.64];
  P.hands = ['open', 'open'];
  P.free = true;
  return P;
}
// u 0-1 through each move.
const POSES = {
  idle: (u) => {
    const P = onCounter(Math.sin(u * TAU));
    P.tilt = Math.sin(u * TAU) * 0.04;
    return P;
  },
  // Watching you: a little lean in, her eyes on you.
  watch: (u) => {
    const P = onCounter(Math.sin(u * TAU));
    P.lean = 0.07;
    P.look = 1;
    P.tilt = 0.04;
    return P;
  },
  // Pushing her glasses up with one finger, eyes shut a moment.
  glasses: (u) => {
    const P = onCounter();
    const k = smooth(clamp(u / 0.35, 0, 1)) * (1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)));
    P.pist = [lerp(0.86, 2.72, k), lerp(0.66, 0.6, k), 0];
    P.hands = [k > 0.5 ? 'open' : 'open', 'open'];
    P.tilt = -0.06 * k;
    P.face = k > 0.6 ? 'shut' : 'calm';
    P.over = k > 0.4;
    return P;
  },
  // A kunai turning over her open hand (the kunai is drawn live, outfit.js).
  kunai: (u) => {
    const P = onCounter();
    const k = smooth(clamp(u / 0.15, 0, 1)) * (1 - smooth(clamp((u - 0.85) / 0.15, 0, 1)));
    P.pist = [lerp(0.86, 1.95, k), lerp(0.66, 0.66, k), 0];
    P.face = k > 0.5 ? 'focus' : 'calm';
    P.look = -0.5 * k;
    return P;
  },
  // Folding a cloth on the counter: hands in and out.
  fold: (u) => {
    const P = onCounter();
    const s = Math.sin(u * TAU * 2);
    P.pist = [0.9 + s * 0.12, 0.6 + s * 0.1, 0];
    P.arms[1] = [0.95 - s * 0.12, 0.6 - s * 0.08];
    P.lean = 0.1;
    P.look = -0.5;
    return P;
  },
  // You came in: she looks up, then the smirk.
  up: (u) => {
    const P = onCounter();
    P.look = 1;
    P.lean = -0.04 + 0.08 * u;
    P.face = u < 0.4 ? 'surprised' : 'smirk';
    return P;
  },
  // Talking: a hand on her hip, the other on the counter, the smirk.
  talk: (u) => {
    const P = onCounter(Math.sin(u * TAU));
    P.arms[1] = [-0.34, 0.74];
    P.hands = ['open', 'fist'];
    P.lean = 0.05;
    P.look = 1;
    P.tilt = 0.06;
    P.face = 'smirk';
    return P;
  },
};
// Frames each move is baked in.
const FRAMES = { idle: 8, watch: 8, glasses: 8, kunai: 6, fold: 8, up: 4, talk: 8 };
let added = false;
export function addJenStates() {
  if (added) return;
  added = true;
  ARM_W = O.limbW + 0.2;
  LEG_W = O.limbW + 0.4;
  HAND = O.handR;
  for (const [k, n] of Object.entries(FRAMES)) STATES[`jen${k}`] = [n, (i) => POSES[k](i / n)];
}
// o.kit: { k: one of POSES, u: 0-1 }.
const jenState = (o) => {
  const k = o.kit?.k ?? 'idle';
  const n = FRAMES[k];
  return [`jen${k}`, Math.min(n - 1, Math.floor(clamp(o.kit?.u ?? 0, 0, 0.999) * n))];
};

// ---------- Her ----------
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
function armGuard(g, A, near) {
  wrapSeg(g, A.j, A.e, 0.4, 0.86, ARM_W, near ? '#232838' : '#161a26');
  const m = [lerp(A.j[0], A.e[0], 0.62), lerp(A.j[1], A.e[1], 0.62)];
  g.save();
  g.translate(m[0], m[1]);
  g.rotate(angOf(A.j, A.e));
  inked(g, grad(g, 0, -1.5, 0, 1.5, '#ffe9a0', '#b8862a'), () => g.roundRect(-1.8, -1.3, 3.6, 2.6, 0.6), 0.7);
  g.restore();
}
function sleeve(g, s, A, near) {
  tube(g, s, A.j, Math.hypot(A.j[0] - s[0], A.j[1] - s[1]), near ? CLOTH.near : CLOTH.far, 2.2);
}

function jenHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  // The bob behind the head, down to her jaw, the ends turned under.
  inked(g, grad(g, 0, -ry * 1.2, 0, ry * 1.1, ...HAIR), () => {
    g.moveTo(-rx * 0.2, -ry * 1.12);
    g.bezierCurveTo(-rx * 1.1, -ry * 1.1, -rx * 1.42, -ry * 0.1, -rx * 1.3, ry * 0.7);
    g.quadraticCurveTo(-rx * 1.24, ry * 1.06, -rx * 0.86, ry * 1.04);
    g.quadraticCurveTo(-rx * 0.7, ry * 0.9, -rx * 0.5, ry * 1.0);
    g.quadraticCurveTo(-rx * 0.2, ry * 1.1, rx * 0.1, ry * 0.9);
    g.lineTo(rx * 0.1, -ry * 0.6);
    g.closePath();
  }, 1.6);
  // The face: pale, a little blush.
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sk.addColorStop(0, '#fff4ea');
  sk.addColorStop(0.55, '#f8e2d0');
  sk.addColorStop(1, '#d2a688');
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(120,60,30,.14)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  ell(g, 'rgba(255,120,120,.24)', rx * 0.72, ry * 0.68, rx * 0.16, ry * 0.09);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // Her own face (Adrian, Nov 15: like his reference): tall ink eyes set in the middle of the face, inside the glasses (drawn after the
  // hair), a short brow over a rim only when she reacts, a small mouth only when she talks back.
  const lx = look * rx * 0.08;
  const sq = ry / 12;
  const eyes = [[-rx * 0.2 + lx, ry * 0.28, 1], [rx * 0.42 + lx, ry * 0.28, 0.86]];
  g.fillStyle = INK;
  g.strokeStyle = INK;
  g.lineCap = 'round';
  for (const [x, y, w] of eyes) {
    if (blink || face === 'shut') {
      g.lineWidth = 0.9 * sq;
      g.beginPath();
      g.moveTo(x - 1.5 * w * sq, y + 0.4 * sq);
      g.quadraticCurveTo(x, y + 1.5 * sq, x + 1.5 * w * sq, y + 0.4 * sq);
      g.stroke();
    } else {
      const big = face === 'surprised' ? 1.15 : 1;
      ell(g, INK, x, y, 1.3 * w * sq * big, 2.7 * sq * big);
    }
  }
  const brow = (i, lift, tilt) => {
    const [x, y, w] = eyes[i];
    g.save();
    g.translate(x, y - 6.6 * sq - lift);
    g.rotate(tilt);
    g.beginPath();
    g.ellipse(0, 0, 1.9 * w * sq, 0.45 * sq, 0, 0, TAU);
    g.fill();
    g.restore();
  };
  if (face === 'surprised') (brow(0, 1.2, 0), brow(1, 1.2, 0));
  if (face === 'focus') (brow(0, 0, 0.25), brow(1, 0, -0.25));
  if (face === 'smirk') brow(1, 1, -0.3);
  const mx = rx * 0.12 + lx * 0.5;
  const my = ry * 0.78;
  if (face === 'surprised') inked(g, '#c0504a', () => g.ellipse(mx, my, 0.9 * sq, 1.2 * sq, 0, 0, TAU), 0.8 * sq);
  if (face === 'smirk') {
    g.lineWidth = 0.9 * sq;
    g.beginPath();
    g.moveTo(mx - 1.5 * sq, my + 0.1 * sq);
    g.quadraticCurveTo(mx + 0.2 * sq, my + 1 * sq, mx + 1.8 * sq, my - 0.7 * sq);
    g.stroke();
  }
  // Over the crown and the back, and a lock down the front of her cheek.
  inked(g, grad(g, -rx * 0.6, -ry * 1.4, rx * 0.8, ry * 0.4, ...HAIR), () => {
    g.moveTo(-rx * 1.1, ry * 0.4);
    g.quadraticCurveTo(-rx * 1.22, -ry * 0.6, -rx * 0.6, -ry * 1.08);
    g.bezierCurveTo(-rx * 0.1, -ry * 1.36, rx * 0.84, -ry * 1.2, rx * 1.06, -ry * 0.36);
    g.quadraticCurveTo(rx * 1.14, ry * 0.2, rx * 0.98, ry * 0.72);
    g.quadraticCurveTo(rx * 0.86, ry * 0.3, rx * 0.84, -ry * 0.12);
    // The bangs swept across from her far side, the edge low over the brow.
    g.quadraticCurveTo(rx * 0.5, -ry * 0.1, rx * 0.2, -ry * 0.02);
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.1, -rx * 0.34, -ry * 0.3);
    g.quadraticCurveTo(-rx * 0.5, ry * 0.0, -rx * 0.56, ry * 0.5);
    g.quadraticCurveTo(-rx * 0.86, ry * 0.62, -rx * 1.1, ry * 0.4);
    g.closePath();
  }, 1.6);
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(78,28,12,.55)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (const [x0, y0, cx, cy, x1, y1] of [[-0.3, -1.22, 0.1, -0.6, 0.55, -0.12], [0.2, -1.2, 0.6, -0.7, 0.84, -0.2], [-0.7, -0.9, -0.95, -0.3, -0.9, 0.4]]) {
    g.moveTo(x0 * rx, y0 * ry);
    g.quadraticCurveTo(cx * rx, cy * ry, x1 * rx, y1 * ry);
  }
  g.stroke();
  line(g, SHINE, 1.1, -rx * 0.55, -ry * 1.0, -rx * 0.05, -ry * 1.2);
  line(g, SHINE, 1, rx * 0.4, -ry * 1.05, rx * 0.78, -ry * 0.72);
  // The pink headband over the crown, ear to ear.
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = 5.4;
  g.beginPath();
  g.moveTo(-rx * 0.86, ry * 0.18);
  g.bezierCurveTo(-rx * 0.9, -ry * 0.9, rx * 0.1, -ry * 1.38, rx * 0.7, -ry * 0.96);
  g.stroke();
  g.strokeStyle = PINK;
  g.lineWidth = 3.6;
  g.stroke();
  g.strokeStyle = 'rgba(255,220,230,.5)';
  g.lineWidth = 0.7;
  g.stroke();
  // The glasses as in his reference: two big round orange rims, thin, a fine ink edge, clear lenses, a short bridge, the arm back to her hair.
  const rim = (x, y, w) => g.ellipse(x, y, 5.2 * w, 5.2, 0, 0, TAU);
  const [[ax, ay, aw], [bx, by, bw]] = eyes;
  for (const [c, wd] of [[INK, 2.1], [LENS, 1.2]]) {
    g.strokeStyle = c;
    g.lineWidth = wd;
    g.lineCap = 'round';
    g.beginPath();
    rim(ax, ay, aw);
    g.moveTo(bx + 5.2 * bw, by);
    rim(bx, by, bw);
    g.moveTo(ax + 5.2 * aw, ay - 0.8);
    g.quadraticCurveTo((ax + bx) / 2, ay - 2, bx - 5.2 * bw, by - 0.8);
    g.moveTo(ax - 5.2 * aw, ay - 0.6);
    g.lineTo(-rx * 0.86, ay - 1.6);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,.55)';
  g.lineWidth = 0.6;
  for (const [x, y, w] of eyes) {
    g.beginPath();
    g.arc(x, y, 3.9 * w, -2.5, -1.9);
    g.stroke();
  }
}

function jenTorso(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T - 2, 0, 2, ...NAVY);
  g.fill();
  g.save();
  g.clip();
  // The wrap crossed over the chest, edged in pink; a soft light on it.
  for (const [x0, y0, x1, y1] of [[-O.top + 0.4, -T + 0.2, O.top + 1, -T * 0.42], [O.top - 0.2, -T + 0.2, 0.4, -T * 0.66]]) {
    line(g, INK, 2.8, x0, y0, x1, y1);
    line(g, PINK, 1.3, x0, y0, x1, y1);
  }
  ell(g, 'rgba(255,255,255,.13)', O.top * 0.45, -T * 0.72, 1.7, 2.6, 0.3);
  ell(g, 'rgba(10,8,20,.3)', -O.bot, -T * 0.45, 3.2, T * 0.8);
  // The obi, dark, a pink cord along it.
  g.fillStyle = grad(g, 0, -6.6, 0, 0, '#2a2236', '#0e0c14');
  g.fillRect(-12, -6.6, 24, 6.4);
  line(g, INK, 1, -12, -6.6, 12, -6.6);
  line(g, PINK, 0.9, -12, -3.4, 12, -3.4);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The kunai pouch at her hip, the cord's knot at the front.
  inked(g, grad(g, 0, -4, 0, 4, '#4a3a2c', '#1e1610'), () => g.roundRect(-O.bot - 1.2, -3.6, 4.4, 5.6, 1), 1);
  inked(g, PINK, () => g.arc(O.bot - 1.6, -3.4, 1.2, 0, TAU), 0.8);
  // The mask scarf pulled down round her neck.
  inked(g, grad(g, 0, -T - 3, 0, -T + 3, '#4a5068', '#22263a'), () => g.roundRect(-O.top - 1.6, -T - 3, O.top * 2 + 3.4, 5.4, 2.6), 1.4);
  line(g, 'rgba(0,0,0,.4)', 0.8, -O.top, -T - 0.6, O.top + 1, -T - 1);
  g.restore();
}
function jenLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? CLOTH.near : CLOTH.far, 2.6);
  wrapSeg(g, L.j, L.e, 0.4, 0.8, LEG_W, WRAP);
  shoe(g, L.e, P.feet[i].ang || 0, near);
}
function jenBack(g, P, r) {
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  sleeve(g, r.fS, r.farArm, false);
  armGuard(g, r.farArm, false);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  jenLeg(g, P, r, 1);
  jenLeg(g, P, r, 0);
  jenTorso(g, P, r);
}
function jenFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  sleeve(g, r.nS, r.nearArm, true);
  armGuard(g, r.nearArm, true);
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}
const JEN_C = { id: 'jn', back: jenBack, front: jenFront, head: jenHead, state: jenState };

// Stamped from sprites. The caller has moved to her feet and turned her (o.f). o: { id, t, x, y, f, kit }.
export function stampJen(g, o) {
  addJenStates();
  stampSniper(g, { ground: true, vx: 0, vy: 0, noGun: true, ...o }, { color: PINK, cape: 'none', warm: false }, null, JEN_C);
}
export const JEN_POSES = Object.keys(FRAMES);
