// Vesper, the Moth Queen (Dec 14): how she looks. The event boss of the Rose Window (vesper.js, rosewindow.js).
// Dec 15, matched to the Workbench (the user: "Workbench", after "it looks so bad" and a redraw that "doesnt look like it fit our game"):
// she is one of the cast now. The Sniper's body (sniper.js `stampSniper`) in her own costume, the way Seedea and Tether wear theirs: the
// same round head, ink eyes (drawFace, no brows), black limbs and hands, the same ink edge, stamped at BUFF times a hero like the other
// bosses (Bourbon 1.15). Hers is 1.2: a queen, a head taller than you, not a giant. Her box in the rules is unchanged (sim.js VESPER_K).
// The costume: a long charcoal gown to the ankles with a gold hem and waist, a cream fur ruff like a moth's, ash-silver hair under a sheer
// cream veil, a thin gold circlet with a small gold moth at its front and two feathered antennae, long sleeves with lace cuffs. On springs
// (springs.js `swayer`): the veil off the back of her head (four links), the gown's train (three links). Live behind her (C.under): two
// pairs of cream moth wings, a brown band, a dark margin dotted cream and a gold eye spot on each, beating slowly while she hovers, folded
// over her back when she's down. CLAUDE.md: black and gold, no purple, no coloured glows. Every shape and number here is mine.
import { O, STATES, INK, TAU, lerp, add, stand, airPose, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper } from './sniper.js';
import { swayer, downIn, chain } from './springs.js';
import { glow, clamp01 } from './paint.js';
import { CANDLE, DROP } from './vesper.js';

export const BUFF = 1.2;
const LIGHT = '243,223,162';
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r, 0, TAU);
  g.fill();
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
const SKIN = ['#f3e8da', '#dccab4', '#a8927a'];
const HAIR = ['#e6e0d4', '#b9b0a0', '#7e7466'];
const GOWN = ['#4a3e3a', '#312826', '#1c1615'];
const GOWN_FAR = '#2a2220';
const GOLD = ['#f2cf86', '#e2b062', '#a9732f'];
const FUR = ['#faf3e4', '#e4d6ba', '#b6a080'];
const LACE = '#efe5d0';
const VEIL = 'rgba(240,232,214,.42)';
const VEIL_EDGE = 'rgba(28,24,22,.5)';
const WING = ['#f1e7d1', '#dcc8a6', '#ad936c'];
const WING_FAR = ['#cfc1a4', '#b3a07e', '#857254'];
const BAND = 'rgba(112,84,58,.75)';
const MARGIN = '#3a2e27';
const PLUME = ['#ead29c', '#b8945c', '#6e5232'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW;
  LEG_W = O.limbW;
  HAND = O.handR * 0.9;
  addVesperStates();
};
let STAMP = false;

// ---------- Head ----------
// Her hair over the crown in the head's frame (facing right): sleek, swept back from a low side parting, cut at the jaw behind the ear.
function hairPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-0.9, 0.7));
  g.quadraticCurveTo(...P(-1.16, 0), ...P(-0.88, -0.74));
  g.bezierCurveTo(...P(-0.52, -1.22), ...P(0.5, -1.2), ...P(0.92, -0.6));
  g.quadraticCurveTo(...P(1.06, -0.3), ...P(0.98, -0.06));
  // The fringe swept back off the brow in one long curve.
  g.quadraticCurveTo(...P(0.66, -0.46), ...P(0.2, -0.46));
  g.quadraticCurveTo(...P(-0.2, -0.44), ...P(-0.36, -0.08));
  g.quadraticCurveTo(...P(-0.46, 0.34), ...P(-0.72, 0.52));
  g.quadraticCurveTo(...P(-0.74, 0.66), ...P(-0.9, 0.7));
  g.closePath();
}
// One feathered antenna from the circlet (x0, y0): a stem curving up and back, short barbs either side, longest at its middle.
function antenna(g, x0, y0, len, lean, far) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    pts.push([x0 + Math.sin(u * 1.6) * lean * len * 0.5 - u * u * len * 0.32, y0 - u * len]);
  }
  const barbs = (c, w) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 1; i < 8; i++) {
      const [x, y] = pts[i];
      const b = Math.sin((i / 8) * Math.PI) * 1.9 + 0.4;
      g.moveTo(x, y);
      g.lineTo(x + b * 0.9, y - b * 0.55);
      g.moveTo(x, y);
      g.lineTo(x - b * 0.9, y - b * 0.35);
    }
    g.stroke();
  };
  const stem = (c, w) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  };
  barbs(INK, 1.7);
  stem(INK, 2);
  barbs(far ? PLUME[2] : PLUME[1], 0.6);
  stem(far ? PLUME[2] : PLUME[0], 0.7);
}
function vesperHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (!STAMP) veil(g, [[-0.5, 0.86], [-0.34, 0.94], [-0.22, 0.97], [-0.14, 0.99]]);
  // The far antenna behind the head.
  antenna(g, -rx * 0.12, -ry * 0.98, 13, -0.5, true);
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.3, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(200,120,110,.14)', rx * 0.68, ry * 0.64, rx * 0.2, ry * 0.12);
  ell(g, 'rgba(60,40,40,.18)', -rx * 0.1, ry * 0.98, rx * 0.9, ry * 0.28);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look, false);
  inked(g, grad(g, rx * 0.4, -ry * 1.2, -rx * 0.8, ry * 0.6, ...HAIR), () => hairPath(g, rx, ry), 1.5);
  g.save();
  g.beginPath();
  hairPath(g, rx, ry);
  g.clip();
  g.strokeStyle = 'rgba(90,80,70,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [a, b, c, d, e, f] of [[0.72, -0.56, 0.2, -1.0, -0.62, -0.66], [0.4, -0.42, -0.1, -0.7, -0.8, -0.1], [0.0, -0.44, -0.42, -0.24, -0.72, 0.46]]) {
    g.moveTo(a * rx, b * ry);
    g.quadraticCurveTo(c * rx, d * ry, e * rx, f * ry);
  }
  g.stroke();
  curve(g, 'rgba(255,252,244,.7)', 1.2, rx * 0.46, -ry * 0.94, -rx * 0.1, -ry * 1.08, -rx * 0.6, -ry * 0.86);
  g.restore();
  // The veil over the back of the crown: sheer, its edge a fine gold line.
  g.beginPath();
  g.moveTo(-rx * 1.08, ry * 0.3);
  g.quadraticCurveTo(-rx * 1.2, -ry * 0.66, -rx * 0.5, -ry * 1.1);
  g.quadraticCurveTo(-rx * 0.3, -ry * 1.18, -rx * 0.2, -ry * 1.14);
  g.quadraticCurveTo(-rx * 0.66, -ry * 0.5, -rx * 0.92, ry * 0.42);
  g.closePath();
  g.fillStyle = VEIL;
  g.fill();
  curve(g, 'rgba(226,176,98,.85)', 0.7, -rx * 0.2, -ry * 1.14, -rx * 0.66, -ry * 0.5, -rx * 0.92, ry * 0.42);
  // The circlet: a thin gold band over the crown, a small gold moth at its front.
  curve(g, INK, 2.3, -rx * 0.54, -ry * 0.84, rx * 0.1, -ry * 1.18, rx * 0.76, -ry * 0.7);
  curve(g, GOLD[1], 1.1, -rx * 0.54, -ry * 0.84, rx * 0.1, -ry * 1.18, rx * 0.76, -ry * 0.7);
  g.save();
  g.translate(rx * 0.3, -ry * 1.04);
  g.rotate(0.3);
  for (const s of [-1, 1]) {
    inked(g, grad(g, 0, -3, 0, 2, GOLD[0], GOLD[2]), () => {
      g.moveTo(0, 0);
      g.quadraticCurveTo(s * 3.4, -3.6, s * 4.4, -1);
      g.quadraticCurveTo(s * 3.6, 1.6, 0, 0.8);
      g.closePath();
    }, 0.8);
  }
  ell(g, INK, 0, 0.2, 0.9, 1.6);
  ell(g, GOLD[0], 0, 0.1, 0.5, 1.2);
  g.restore();
  // The near antenna in front.
  antenna(g, rx * 0.34, -ry * 1.06, 13, 1.7, false);
}

// The long veil off the back of her head (head frame) on four links: sheer cream, wider as it falls, a gold thread along its foot.
const VEIL_LENS = [7, 8, 8, 7];
function veil(g, dirs) {
  const root = [-O.headRx * 0.7, -O.headRy * 0.5];
  const p = chain(root, dirs, VEIL_LENS);
  const [L, R] = strip(p, dirs, [9, 11, 13, 14.5, 15.5]);
  g.beginPath();
  g.moveTo(L[0][0], L[0][1]);
  through(g, L);
  g.lineTo(R[R.length - 1][0], R[R.length - 1][1]);
  for (let i = R.length - 2; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath();
  g.fillStyle = VEIL;
  g.fill();
  g.strokeStyle = VEIL_EDGE;
  g.lineWidth = 0.9;
  g.stroke();
  g.strokeStyle = 'rgba(226,176,98,.85)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(L[L.length - 1][0], L[L.length - 1][1]);
  g.lineTo(R[R.length - 1][0], R[R.length - 1][1]);
  g.stroke();
}
function strip(p, dirs, ws) {
  const L = [];
  const R = [];
  p.forEach((q, i) => {
    const d = dirs[Math.min(i, dirs.length - 1)];
    const n = [-d[1], d[0]];
    L.push([q[0] + (n[0] * ws[i]) / 2, q[1] + (n[1] * ws[i]) / 2]);
    R.push([q[0] - (n[0] * ws[i]) / 2, q[1] - (n[1] * ws[i]) / 2]);
  });
  return [L, R];
}
const through = (g, pts) => {
  for (let i = 1; i < pts.length; i++) g.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2);
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
};

// ---------- Body ----------
// The bodice and the long skirt in the torso's frame (hip at 0, up -y, facing +x): fitted to the waist, then falling to her ankles, wider at
// the hem and longer behind. hem: how far below the hip the front of the skirt comes (shorter when she kneels, so it pools on the stone).
function gownPath(g, T, hem) {
  g.moveTo(-O.bot - 0.2, 0);
  g.quadraticCurveTo(-O.bot + 0.8, -T * 0.45, -O.top - 0.6, -T);
  g.quadraticCurveTo(0, -T - 1.6, O.top + 0.6, -T);
  g.quadraticCurveTo(O.bot + 0.8, -T * 0.45, O.bot + 0.2, 0);
  g.quadraticCurveTo(O.bot + 3.6, hem * 0.5, O.bot + 5.4, hem);
  hemLine(g, hem);
  g.quadraticCurveTo(-O.bot - 4.4, hem * 0.5, -O.bot - 0.2, 0);
  g.closePath();
}
const hemLine = (g, hem) => {
  g.quadraticCurveTo(O.bot + 2, hem + 1.6, 2, hem + 1.2);
  g.quadraticCurveTo(-2.6, hem + 2.6, -O.bot - 6.4, hem + 2.2);
};
function ruff(g, T) {
  for (const [x, y, a, b] of [[-4.6, -T + 0.6, 3.2, 2.6], [4.4, -T + 0.8, 3.2, 2.4], [-2, -T - 0.4, 3.4, 2.8], [1.8, -T - 0.4, 3.4, 2.8]]) {
    inked(g, grad(g, x, y - b, x, y + b, ...FUR), () => g.ellipse(x, y, a, b, 0, 0, TAU), 1.1);
  }
  g.strokeStyle = 'rgba(150,128,96,.6)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (const x of [-5.4, -3.4, -1.2, 1, 3.2, 5.2]) {
    g.moveTo(x, -T + 1.6);
    g.lineTo(x + 0.4, -T + 3);
  }
  g.stroke();
}
function vesperTorso(g, P, r) {
  const T = O.torso;
  const hem = P.kneel ? 8.5 : 15;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, grad(g, O.bot, -T, -O.bot, hem, GOWN[0], GOWN[1], GOWN[2]), () => gownPath(g, T, hem), 1.6);
  g.save();
  g.beginPath();
  gownPath(g, T, hem);
  g.clip();
  // Shade down her back, a little light on the front of the bodice, long folds down the skirt.
  ell(g, 'rgba(0,0,0,.3)', -O.bot + 0.4, -T * 0.3, 3, T * 1.1);
  ell(g, 'rgba(255,240,220,.1)', 2.4, -T * 0.62, 2, 3.6, 0.3);
  g.strokeStyle = 'rgba(8,6,6,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const [x0, x1] of [[-3, -5.8], [0.4, 0.2], [3.6, 6]]) {
    g.moveTo(x0, 1);
    g.quadraticCurveTo(x0 + 0.4, hem * 0.5, x1, hem + 1.4);
  }
  g.stroke();
  g.strokeStyle = 'rgba(214,170,120,.16)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(2, 2);
  g.quadraticCurveTo(2.6, hem * 0.5, 3, hem);
  g.stroke();
  // The gold hem.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(O.bot + 5.4, hem);
  hemLine(g, hem);
  g.stroke();
  g.strokeStyle = GOLD[1];
  g.lineWidth = 1.1;
  g.stroke();
  g.restore();
  // The gold waist and its lacing up the bodice.
  inked(g, grad(g, 0, -4, 0, -1.4, ...GOLD), () => {
    g.moveTo(-O.bot - 0.4, -3.6);
    g.quadraticCurveTo(0, -4.2, O.bot + 0.6, -3.7);
    g.lineTo(O.bot + 0.7, -1.8);
    g.quadraticCurveTo(0, -1.2, -O.bot - 0.5, -1.6);
    g.closePath();
  }, 1.1);
  g.strokeStyle = 'rgba(226,176,98,.8)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 0; i < 3; i++) {
    const y = -5.6 - i * 2.2;
    g.moveTo(1.2, y);
    g.lineTo(3.6, y - 1.6);
    g.moveTo(3.6, y);
    g.lineTo(1.2, y - 1.6);
  }
  g.stroke();
  ruff(g, T);
  g.restore();
}
function vesperLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  shoe(g, L.e, P.feet[i].ang || 0, near, GOLD[2]);
}
// An arm: a long sleeve to the wrist, a lace cuff flaring over the hand.
function vesperArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  const c = near ? GOWN[1] : GOWN_FAR;
  tube(g, S, A.j, Math.hypot(A.j[0] - S[0], A.j[1] - S[1]), c, 1.4);
  tube(g, A.j, A.e, Math.hypot(A.e[0] - A.j[0], A.e[1] - A.j[1]) * 0.7, c, 1);
  const a = angOf(A.j, A.e);
  const at = [lerp(A.j[0], A.e[0], 0.74), lerp(A.j[1], A.e[1], 0.74)];
  g.save();
  g.translate(at[0], at[1]);
  g.rotate(a);
  inked(g, near ? LACE : FUR[2], () => {
    g.moveTo(-0.6, -2.6);
    g.lineTo(2.6, -3.8);
    g.quadraticCurveTo(3.4, 0, 2.6, 3.8);
    g.lineTo(-0.6, 2.6);
    g.closePath();
  }, 1.1);
  g.restore();
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, a, near);
}
function vesperBack(g, P, r) {
  if (!STAMP) {
    wingsAt(g, r, 0.8, 0);
    train(g, r, DOWN(3));
  }
  const hs = P.hands || [];
  vesperArm(g, r.fS, r.farArm, false, hs[1] || 'open');
  vesperLeg(g, P, r, 1);
  vesperLeg(g, P, r, 0);
  vesperTorso(g, P, r);
}
function vesperFront(g, r, shape, P) {
  vesperArm(g, r.nS, r.nearArm, true, (P?.hands || [])[0] || shape);
}
const DOWN = (n) => Array.from({ length: n }, () => [0, 1]);

// The gown's train off the back of her hip on three links, widening, gold along its foot.
const TRAIN_LENS = [7, 7, 6];
function train(g, r, dirs) {
  const root = add(r.hip, r.R(-O.bot + 2.6, 3));
  const p = chain(root, dirs, TRAIN_LENS);
  const [L, R] = strip(p, dirs, [7, 9, 11, 12.5]);
  inked(g, GOWN[2], () => {
    g.moveTo(L[0][0], L[0][1]);
    through(g, L);
    g.lineTo(R[R.length - 1][0], R[R.length - 1][1]);
    for (let i = R.length - 2; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
  }, 1.4);
  curve(g, 'rgba(0,0,0,.4)', 0.6, p[0][0], p[0][1], p[1][0], p[1][1], p[3][0], p[3][1]);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(L[3][0], L[3][1]);
  g.lineTo(R[3][0], R[3][1]);
  g.stroke();
  g.strokeStyle = GOLD[2];
  g.lineWidth = 1;
  g.stroke();
}

// ---------- Wings ----------
// One forewing and one hindwing out from the root (0, 0), +x outward, -y up. The forewing up and out with a hooked tip; the hindwing round,
// a short tail at its foot.
function forePath(g) {
  g.moveTo(0, 0);
  g.bezierCurveTo(4, -12, 16, -26, 30, -31);
  g.quadraticCurveTo(34, -32, 33, -27);
  g.bezierCurveTo(31, -17, 26, -7, 18, -2);
  g.quadraticCurveTo(9, 2, 0, 2.5);
  g.closePath();
}
function hindPath(g) {
  g.moveTo(0, 2);
  g.bezierCurveTo(9, 0, 20, 3, 23, 10);
  g.bezierCurveTo(25, 16, 20, 21, 16, 22);
  g.quadraticCurveTo(16.2, 25, 15.4, 28);
  g.quadraticCurveTo(12.8, 25.6, 11.6, 22.2);
  g.bezierCurveTo(6, 21, 2, 13, 0, 6);
  g.closePath();
}
function spot(g, x, y, k, far) {
  ell(g, INK, x, y, 3.4 * k, 3.4 * k);
  ell(g, far ? GOLD[2] : GOLD[1], x, y, 2.6 * k, 2.6 * k);
  ell(g, MARGIN, x + 0.2, y + 0.2, 1.3 * k, 1.3 * k);
  ell(g, 'rgba(255,250,236,.9)', x - 0.5 * k, y - 0.6 * k, 0.6 * k, 0.6 * k);
}
function wingPart(g, path, W, far, edge, spotAt, k) {
  inked(g, grad(g, 0, 0, 30, -20, ...W), () => path(g), 1.4);
  g.save();
  g.beginPath();
  path(g);
  g.clip();
  // The brown band across it, the dark margin along its edge, faint veins from the root.
  g.strokeStyle = BAND;
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(...edge[0]);
  g.quadraticCurveTo(...edge[1], ...edge[2]);
  g.stroke();
  g.strokeStyle = far ? '#2c231e' : MARGIN;
  g.lineWidth = 5;
  g.beginPath();
  path(g);
  g.stroke();
  g.strokeStyle = 'rgba(90,70,50,.35)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (const [x, y] of edge.slice(3)) {
    g.moveTo(0, 1);
    g.quadraticCurveTo(x * 0.4, y * 0.6, x, y);
  }
  g.stroke();
  g.restore();
  g.beginPath();
  path(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.stroke();
  spot(g, spotAt[0], spotAt[1], k, far);
}
const FORE_EDGE = [[10, -18], [16, -8], [24, -2], [26, -26], [22, -10], [14, -4]];
const HIND_EDGE = [[6, 4], [12, 12], [10, 20], [20, 8], [16, 18], [8, 16]];
// Dots of cream along the margins.
function dots(g, pts, far) {
  for (const [x, y] of pts) ell(g, far ? 'rgba(200,186,160,.8)' : 'rgba(250,242,224,.95)', x, y, 0.8, 0.8);
}
// One side's pair at the canvas's origin, opened by `open` (0 folded, 1 spread): spread less, the wing is seen more edge on.
function wingPair(g, open, far) {
  const W = far ? WING_FAR : WING;
  g.save();
  g.rotate(lerp(0.5, 0, open));
  g.scale(lerp(0.4, 1, open), 1);
  wingPart(g, hindPath, W, far, HIND_EDGE, [14, 11], 0.85);
  dots(g, [[21, 12], [19, 17], [15, 24]], far);
  g.restore();
  g.save();
  g.rotate(lerp(0.9, 0, open));
  g.scale(lerp(0.45, 1, open), 1);
  wingPart(g, forePath, W, far, FORE_EDGE, [17, -15], 1);
  dots(g, [[30, -28.5], [30.4, -22], [28, -15], [23.4, -8]], far);
  g.restore();
}
// Both pairs from her upper back, behind her: the far pair (her front side) small and darker, the near pair (her back side) out wide. open
// 0-1; fold > 0 lays them back over her like a resting moth's.
function wingsAt(g, r, open, fold) {
  const root = add(r.sh, r.R(-O.top * 0.6, 3));
  g.save();
  g.translate(root[0], root[1]);
  g.scale(1.3, 1.3);
  // Far pair, out over her front shoulder and mostly hidden by her.
  if (fold < 0.5) {
    g.save();
    g.rotate(-0.5);
    g.scale(0.78, 0.9);
    wingPair(g, open, true);
    g.restore();
  }
  // Near pair, out behind her.
  g.save();
  g.scale(-1, 1);
  g.rotate(-0.06 + fold * 0.8);
  g.scale(1 - fold * 0.25, 1);
  wingPair(g, Math.max(open, fold * 0.6), false);
  g.restore();
  g.restore();
}

// ---------- On springs ----------
// The veil's four links, then the train's three: light and slow, they trail far behind her flight.
const sway = swayer([
  [7, 2.0, 2.0, 1.5, 0], [8, 2.2, 1.9, 1.8, 60], [8, 2.4, 1.8, 2.1, 55], [7, 2.6, 1.7, 2.3, 50],
  [7, 1.6, 2.4, 1.2, 0], [7, 1.8, 2.2, 1.5, 60], [6, 2.0, 2.0, 1.7, 55],
]);
const VEIL_I = 0;
const TRAIN_I = 4;
// What the room has her doing (o.kit, from drawVesper): how far her wings are open and how far folded.
function wingState(o) {
  const t = (o.t ?? 0) / 1000;
  const md = o.kit?.md ?? 'fly';
  if (md === 'ground') return [0.2, 1];
  if (md === 'fall') return [0.35 + Math.sin(t * 9) * 0.1, 0.3];
  const beat = md === 'out' ? 3.4 : md === 'rise' ? 1.6 : 0.95;
  return [0.62 + 0.38 * Math.sin(t * TAU * beat), 0];
}
// Behind her baked back (sniper.js C.under): her wings, the train, the veil off the head.
function vesperUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  const [open, fold] = wingState(o);
  g.save();
  g.translate(dx, 0);
  wingsAt(g, r, open, fold);
  train(g, r, S.th.slice(TRAIN_I, TRAIN_I + 3).map((th) => downIn(g, th)));
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  veil(g, S.th.slice(VEIL_I, VEIL_I + 4).map((th, i) => {
    const d = downIn(g, th);
    // A little spring of its own, back off the head.
    const k = [0.4, 0.22, 0.1, 0.04][i];
    const x = d[0] - k;
    const l = Math.hypot(x, d[1]) || 1;
    return [x / l, d[1] / l];
  }));
  g.restore();
}

// ---------- Her poses ----------
const LEG = O.thigh + O.shin;
// Hovering: legs together, toes pointed down, the near hand a little out, the far one low, a slow rise and fall in the arms. k 0-1.
function hoverPose(k) {
  const P = airPose(1, 0);
  const s = Math.sin(k * TAU);
  P.hy = -O.hipH;
  P.feet = [
    { x: 2.4, y: P.hy + LEG * 0.97 + O.ankleH, ang: 0.95, st: false },
    { x: -0.8, y: P.hy + LEG * 0.94 + O.ankleH, ang: 0.8, st: false },
  ];
  P.lean = 0.04;
  P.pist = [0.62 + s * 0.08, 0.9, 0];
  P.arms = [P.arms[0], [0.32 - s * 0.06, 0.88]];
  P.hands = ['open', 'open'];
  P.face = 'calm';
  P.free = true;
  P.air = true;
  return P;
}
// The Lure: the near arm out straight, palm up, beckoning; the far arm back. k 0-1, a slow curl of the hand.
function lurePose(k) {
  const P = hoverPose(0.25);
  P.pist = [1.5 + Math.sin(k * TAU) * 0.06, 0.98, 0];
  P.arms = [P.arms[0], [-0.35, 0.86]];
  P.lean = -0.05;
  P.face = 'focus';
  return P;
}
// Down on the stone with her lanterns out: kneeling, slumped forward, the near hand on her knee.
function downPose(k) {
  const P = stand();
  P.hy = -O.hipH * 0.58;
  P.lean = 0.3 + Math.sin(k * TAU) * 0.03;
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -8, y: 0, ang: 1.1, st: false }];
  P.pist = [0.4, 0.95, 0];
  P.arms = [P.arms[0], [0.95, 0.8]];
  P.hands = ['open', 'open'];
  P.face = 'grit';
  P.free = true;
  P.kneel = true;
  return P;
}
// Falling (her last): limp, arms thrown up behind her.
function fallPose(k) {
  const P = airPose(1, 0);
  P.pist = [2.5 + Math.sin(k * TAU) * 0.1, 0.92, 0];
  P.arms = [P.arms[0], [2.8, 0.92]];
  P.lean = -0.22;
  P.hands = ['open', 'open'];
  P.face = 'ko';
  P.free = true;
  return P;
}
let added = false;
export function addVesperStates() {
  if (added) return;
  added = true;
  Object.assign(STATES, {
    vqhover: [8, (i) => hoverPose(i / 8)],
    vqlure: [6, (i) => lurePose(i / 6)],
    vqdown: [4, (i) => downPose(i / 4)],
    vqfall: [4, (i) => fallPose(i / 4)],
  });
}
function vesperState(o) {
  const t = o.t ?? 0;
  const md = o.kit?.md ?? 'fly';
  const f = (state, ms) => [state, Math.floor(((((t / ms) % 1) + 1) % 1) * STATES[state][0])];
  if (md === 'ground') return f('vqdown', 2600);
  if (md === 'fall') return f('vqfall', 900);
  if (o.kit?.lure) return f('vqlure', 1400);
  return f('vqhover', 3200);
}
const VESPER_C = { id: 'vq', back: vesperBack, front: vesperFront, head: vesperHead, state: vesperState, under: vesperUnder };

// Her body with her feet at (x, y), facing f. md: what the room has her doing.
function body(g, x, y, f, now, md, lure) {
  init();
  const o = { t: now, x, y, f: f < 0 ? -1 : 1, vx: 0, vy: 0, ground: md === 'ground', id: 'vesper', noGun: true, gun: 0, kit: { md, lure } };
  g.save();
  g.translate(x, y);
  g.scale(o.f * BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { color: '#e2b062', warm: false, drawn: false, cape: 'none' }, () => {}, VESPER_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}

// Her, in the arena. (x, y) her feet; f the way she faces; `c` the room's camp (vesper.js), for what she's doing.
export function drawVesper(g, x, y, now, f, c) {
  const vq = c?.vq;
  const md = vq?.md ?? 'fly';
  const lit = vq?.la?.some((hp) => hp > 0);
  const flying = md === 'fly' || md === 'rise' || md === 'out';
  const fade = md === 'out' ? 0.35 + 0.35 * Math.abs(Math.sin(now / 70)) : 1;
  const bob = flying ? Math.sin(now / 520) * 2 : 0;
  g.save();
  g.globalAlpha *= fade;
  // A faint warm light round her, a little brighter while her lanterns burn.
  glow(g, LIGHT, x, y - 40, 70, md === 'ground' ? 0.06 : lit ? 0.2 : 0.12, 76);
  body(g, x, y + bob, f, now, md, vq?.lu?.[0] === 1);
  // In flight, gold dust sifting off her wings.
  if (flying) {
    for (let k = 0; k < 6; k++) {
      const u = ((now / 1500 + k / 6) % 1 + 1) % 1;
      const sx = x + (k % 2 ? 1 : -1) * (10 + ((k * 17) % 34)) + Math.sin(now / 340 + k) * 3;
      g.fillStyle = `rgba(242,207,134,${((1 - u) * 0.6).toFixed(3)})`;
      g.fillRect(sx, y - 50 + u * 60, 1.6, 1.6);
    }
  }
  // Her shield while any lantern burns: a thin gold ring.
  if (lit && md === 'fly') {
    g.strokeStyle = `rgba(242,207,134,${(0.22 + 0.08 * Math.sin(now / 300)).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x, y - 34 + bob, 44, 50, 0, 0, TAU);
    g.stroke();
  }
  g.restore();
}

// Her still, for a card or a picture: (x, y) her feet, `s` a scale.
export function drawVesperStill(g, x, y, s = 1, dead = false, now = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  body(g, 0, 0, 1, now, dead ? 'ground' : 'fly', false);
  g.restore();
}

// Her last fall (the room's 'fall', 3 s): from where she was, a slow spiral down into the crossing well, wings folding, gold dust peeling
// off, until the chapel candle at its foot takes her light with it. `u` 0-1 through the scene.
export function drawVesperDeath(g, from, u, now) {
  const tx = DROP.x + DROP.w / 2;
  const ty = CANDLE.y - 10;
  const e = u * u;
  const spin = u * TAU * 1.5;
  const x = from.x + (tx - from.x) * e + Math.sin(spin) * 40 * (1 - u);
  const y = from.y + (ty - from.y) * e;
  const k = 1 - clamp01((u - 0.7) / 0.3);
  g.save();
  g.globalAlpha *= k;
  glow(g, LIGHT, x, y - 40, 60, 0.2 * k);
  g.translate(x, y);
  g.rotate(Math.sin(spin) * 0.4 * (1 - u));
  const s = 1 - 0.4 * u;
  g.scale(s, s);
  body(g, 0, 0, 1, now, 'fall', false);
  g.restore();
  for (let n = 0; n < 24; n++) {
    const a = clamp01(u * 1.4 - n / 40);
    if (a <= 0) continue;
    const px = from.x + (tx - from.x) * (n / 24) ** 2 + Math.sin(n * 2.3 + now / 400) * 30 * a;
    const py = from.y + (ty - from.y) * (n / 24) ** 2 - a * 40;
    g.fillStyle = `rgba(${n % 3 ? '240,226,196' : '226,176,98'},${((1 - a) * 0.8).toFixed(3)})`;
    g.fillRect(px, py, 2, 2);
  }
}
