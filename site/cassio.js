// Cassio, rebuilt (Dec 12, Adrian: "full reconstruction", keep the biker and Road King). On the Sniper's body (sniper.js), built bigger
// and heavier than the rest: thicker arms and legs, a broad back. Tanned, a short dark boxed beard, a dark red bandana over
// the crown knotted at the back. A black-brown leather jacket worn open over a grey tee, a belt in his team's colour (his one team thing)
// with a brass buckle, faded denim, black engineer boots with a brass strap. On springs: the bandana's two knot tails behind his head,
// and the wallet chain swinging from the belt. Road King (`skin`): he rides his own bike, a grounded black and gunmetal cruiser drawn here
// (drawBike, also the one he throws), its wheels turning with the ground covered, its suspension giving under him, exhaust behind. On the
// bike he has his own moves: idling, cruising, rising and dropping, tucked low on a dash, rocked back by a hit. Live in a fight
// (`under`, `over`), still in portraits and films (`STAMP`). Every shape, colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, add, rot, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody, STATES } from './sniper.js';
import { swayer, downIn, chain } from './springs.js';
import { sprite } from './heroes.js';

export const BUFF = 1.16;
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
const SKIN = ['#e2a679', '#c48655', '#8f5a35'];
const SKIN_FAR = '#9c6440';
const BEARD = ['#3e2c20', '#21170f'];
const BANDANA = ['#a8302a', '#76201b', '#4a1410'];
const LEATHER = ['#3b2f2a', '#241c18', '#120d0b'];
const LEATHER_FAR = '#16100d';
const TEE = ['#9aa0a8', '#767c86', '#4e535b'];
const DENIM = ['#56709a', '#3c5276', '#26364f'];
const DENIM_FAR = '#25334a';
const BRASS = ['#f2d38a', '#c69a44', '#7a5a22'];
const CHROME = ['#e9edf2', '#a7aeb8', '#5b616b'];
const CUT = ['#5a6c88', '#3e4f6b', '#26334a'];
const DUFFEL = ['#8a5e3c', '#5e3b24', '#3a2214'];
let ARM_W, LEG_W, HAND;
// On first use, not at load: sniper.js and heroes.js import each other, so O and STATES may not be there yet when this file loads.
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 1;
  LEG_W = O.limbW + 1.3;
  HAND = O.handR + 0.3;
  STATES.cride = [16, ridePose];
};
let STAMP = false;

function band(g, L, u0, u1, w, fill, shine) {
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
  if (shine) {
    const n = angOf(a, b) - Math.PI / 2;
    const o = [Math.cos(n) * w * 0.26, Math.sin(n) * w * 0.26];
    line(g, shine, w * 0.2, a[0] + o[0], a[1] + o[1], b[0] + o[0], b[1] + o[1]);
  }
}

// ---------- Head ----------
function beardPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-0.5, 0.18));
  g.quadraticCurveTo(...P(-0.42, 0.62), ...P(-0.1, 0.64));
  g.quadraticCurveTo(...P(0.3, 0.6), ...P(0.86, 0.6));
  g.quadraticCurveTo(...P(1.0, 0.86), ...P(0.72, 1.06));
  g.quadraticCurveTo(...P(0.2, 1.22), ...P(-0.42, 1.0));
  g.quadraticCurveTo(...P(-0.8, 0.7), ...P(-0.72, 0.2));
  g.closePath();
}
function bandanaPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-1.1, 0.04));
  g.bezierCurveTo(...P(-1.16, -0.92), ...P(-0.36, -1.2), ...P(0.3, -1.12));
  g.quadraticCurveTo(...P(0.98, -0.94), ...P(1.06, -0.3));
  g.quadraticCurveTo(...P(0.2, -0.5), ...P(-0.5, -0.32));
  g.quadraticCurveTo(...P(-0.9, -0.2), ...P(-1.1, 0.04));
  g.closePath();
}
// The knot at the back of the bandana, in the head's frame.
const KNOT = () => [-O.headRx * 0.98, -O.headRy * 0.22];
function cassioHead(g, face, blink, look) {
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
  ell(g, 'rgba(90,45,25,.24)', -rx * 0.1, ry * 0.95, rx * 0.9, ry * 0.3);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  // The beard: short and boxed along the jaw, a little stubble shade above it.
  ell(g, 'rgba(60,40,25,.18)', rx * 0.25, ry * 0.62, rx * 0.8, ry * 0.2);
  inked(g, grad(g, 0, ry * 0.5, 0, ry * 1.2, ...BEARD), () => beardPath(g, rx, ry), 1.1);
  curve(g, 'rgba(255,220,190,.16)', 0.6, -rx * 0.3, ry * 0.8, rx * 0.2, ry * 0.95, rx * 0.7, ry * 0.86);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The lip clear of the beard, so his mouth reads.
  const lx = look * rx * 0.1;
  ell(g, '#a86a46', rx * 0.22 + lx, ry * 0.8, rx * 0.2, ry * 0.07);
  // No brows (Adrian, Dec 12: brows on Dextar only).
  drawFace(g, face, blink, look, false);
  // The bandana over the crown, a fold line, a faint worn pattern of dots, the knot at the back.
  inked(g, grad(g, rx * 0.3, -ry * 1.15, -rx * 0.6, 0, ...BANDANA), () => bandanaPath(g, rx, ry), 1.5);
  g.save();
  g.beginPath();
  bandanaPath(g, rx, ry);
  g.clip();
  curve(g, 'rgba(0,0,0,.35)', 0.8, -rx * 0.9, -ry * 0.2, -rx * 0.1, -ry * 0.5, rx * 0.9, -ry * 0.4);
  curve(g, 'rgba(255,210,190,.25)', 0.9, -rx * 0.2, -ry * 1.04, rx * 0.4, -ry * 1.06, rx * 0.86, -ry * 0.72);
  g.fillStyle = 'rgba(240,220,200,.35)';
  for (const [x, yy] of [[-0.6, -0.62], [-0.2, -0.86], [0.24, -0.9], [0.62, -0.7], [-0.3, -0.5], [0.2, -0.62]]) {
    g.beginPath();
    g.arc(x * rx, yy * ry, 0.55, 0, TAU);
    g.fill();
  }
  g.restore();
  // Riding goggles pushed up onto the bandana: the strap round the crown, two amber lenses in brass rims.
  curve(g, INK, 2.4, -rx * 1.0, -ry * 0.32, -rx * 0.2, -ry * 0.64, rx * 0.4, -ry * 0.6);
  curve(g, '#3a2a20', 1.3, -rx * 1.0, -ry * 0.32, -rx * 0.2, -ry * 0.64, rx * 0.4, -ry * 0.6);
  for (const [x, y, rr] of [[rx * 0.82, -ry * 0.52, 2.5], [rx * 0.3, -ry * 0.62, 3]]) {
    inked(g, grad(g, 0, y - rr, 0, y + rr, ...BRASS), () => g.arc(x, y, rr, 0, TAU), 1.2);
    ell(g, '#b8702a', x, y, rr * 0.64, rr * 0.64);
    ell(g, 'rgba(255,240,200,.7)', x - rr * 0.25, y - rr * 0.25, rr * 0.22, rr * 0.18);
  }
  const [kx, ky] = KNOT();
  inked(g, BANDANA[1], () => g.ellipse(kx, ky, 2.2, 1.8, 0.3, 0, TAU), 1.1);
}
// The knot's tails: two short strips of cloth. dirs: each one's two links' directions.
function tails(g, at, dirs) {
  for (const [k, d] of dirs.entries()) {
    const pts = chain(at, d, k ? [3.4, 3] : [4, 3.6]);
    const w = k ? 2.6 : 3.2;
    for (const [c, ww] of [[INK, w + 1.8], [k ? BANDANA[2] : BANDANA[1], w]]) {
      g.strokeStyle = c;
      g.lineWidth = ww;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(...pts[0]);
      g.quadraticCurveTo(...pts[1], ...pts[2]);
      g.stroke();
    }
  }
}

// ---------- Body ----------
function teePath(g, T) {
  g.moveTo(-O.bot - 0.6, 2.4);
  g.quadraticCurveTo(-O.bot - 0.2, -T * 0.55, -O.top - 2.2, -T + 0.4);
  g.quadraticCurveTo(0, -T - 2.2, O.top + 2.2, -T + 0.2);
  g.quadraticCurveTo(O.bot + 2.6, -T * 0.6, O.bot + 1.4, -T * 0.25);
  g.quadraticCurveTo(O.bot + 1.6, -1, O.bot + 1.2, 2.4);
  g.quadraticCurveTo(0, 3.2, -O.bot - 0.6, 2.4);
  g.closePath();
}
// The jacket's back panel and sleeve cap, behind the tee's front: open down the front, so the tee shows from the chest to the belt.
function jacketPath(g, T) {
  g.moveTo(-O.bot - 1.4, 3.2);
  g.quadraticCurveTo(-O.bot - 1, -T * 0.55, -O.top - 2.8, -T + 0.2);
  g.quadraticCurveTo(-O.top + 1, -T - 2.6, O.top + 1.6, -T - 0.6);
  g.lineTo(O.top + 0.6, -T * 0.6);
  g.quadraticCurveTo(O.bot - 2.6, -T * 0.25, O.bot - 1.6, 3);
  g.quadraticCurveTo(-1, 4, -O.bot - 1.4, 3.2);
  g.closePath();
}
function cassioTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // A rolled leather duffel slung across his back, two straps round it with brass buckles.
  g.save();
  g.translate(-O.bot - 3.8, -T * 0.6);
  g.rotate(-0.25);
  inked(g, grad(g, 0, -8, 0, 7, ...DUFFEL), () => g.roundRect(-4, -8, 8, 15, 3.6), 1.4);
  ell(g, 'rgba(255,230,200,.16)', -1.6, -3, 1, 4.4);
  for (const y of [-4, 3]) {
    line(g, INK, 2.2, -4, y, 4, y);
    line(g, '#2a1a10', 1.1, -4, y, 4, y);
    ell(g, BRASS[1], 2.6, y, 0.8, 0.7);
  }
  g.restore();
  inked(g, grad(g, O.bot, -T, -O.bot, 2, ...TEE), () => teePath(g, T), 1.8);
  inked(g, grad(g, O.bot, -T, -O.bot - 2, 2, ...LEATHER), () => jacketPath(g, T), 1.8);
  g.save();
  g.beginPath();
  jacketPath(g, T);
  g.clip();
  // The leather's sheen across the shoulder blade, a seam down the back, a darker yoke.
  curve(g, 'rgba(255,235,215,.22)', 1.4, -O.top - 1.6, -T + 2.4, -2, -T * 0.6, -O.bot + 1, -T * 0.2);
  curve(g, 'rgba(0,0,0,.55)', 0.7, -O.bot + 1.4, 2, -O.bot + 2, -T * 0.5, -O.top + 0.6, -T - 1);
  ell(g, 'rgba(0,0,0,.25)', -1, -T + 1, 8, 2.4);
  if (WARM) ell(g, WARMC + '.22)', 0, 2, 9, 2.4);
  // A sleeveless denim cut over the leather: its front edge runs from the shoulder down to the belt, stitched along the hem.
  const cutEdge = () => {
    g.moveTo(-O.bot - 3, 5);
    g.lineTo(-O.top - 3.6, -T - 2);
    g.lineTo(-O.top + 3.2, -T - 2.4);
    g.quadraticCurveTo(-0.4, -T * 0.45, -0.2, 5);
    g.closePath();
  };
  g.fillStyle = grad(g, 0, -T, 0, 2, ...CUT);
  g.beginPath();
  cutEdge();
  g.fill();
  g.strokeStyle = 'rgba(230,220,190,.45)';
  g.lineWidth = 0.5;
  g.setLineDash([0.9, 0.7]);
  g.beginPath();
  g.moveTo(-O.top + 2.4, -T - 1.6);
  g.quadraticCurveTo(-1.2, -T * 0.45, -1, 4);
  g.stroke();
  g.setLineDash([]);
  g.restore();
  curve(g, INK, 1.4, -O.top + 3.2, -T - 2.4, -0.4, -T * 0.45, -0.2, 3.2);
  // His own patch on the back of the cut: a wheel with wings, stitched in rust on cream.
  const pc = [-O.bot + 1.2, -T * 0.55];
  inked(g, '#e6d9bb', () => g.arc(pc[0], pc[1], 2.8, 0, TAU), 1);
  g.strokeStyle = '#8a2a20';
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(pc[0], pc[1], 1.5, 0, TAU);
  g.moveTo(pc[0] - 1.5, pc[1]);
  g.lineTo(pc[0] + 1.5, pc[1]);
  g.moveTo(pc[0], pc[1] - 1.5);
  g.lineTo(pc[0], pc[1] + 1.5);
  g.stroke();
  for (const d of [-1, 1]) curve(g, '#8a2a20', 0.8, pc[0] + d * 1.6, pc[1] - 0.6, pc[0] + d * 2.6, pc[1] - 2, pc[0] + d * 3.6, pc[1] - 1.6);
  // The lapel's edge down the open front, with three steel snaps.
  curve(g, INK, 2.4, O.top + 1.4, -T - 0.4, O.top + 0.4, -T * 0.5, O.bot - 1.8, 2.6);
  curve(g, '#4a3c34', 1, O.top + 1.4, -T - 0.4, O.top + 0.4, -T * 0.5, O.bot - 1.8, 2.6);
  for (const k of [0.25, 0.5, 0.75]) ell(g, CHROME[1], lerp(O.top + 0.6, O.bot - 2, k) - 0.8, lerp(-T, 2, k), 0.6, 0.6);
  // The tee's shade at the belt, the light on the chest.
  ell(g, 'rgba(255,255,255,.18)', O.bot - 0.4, -T * 0.6, 1.4, 2.6);
  // The duffel's strap over the near shoulder and across the chest.
  curve(g, INK, 2.6, O.top + 0.6, -T - 0.6, 2.4, -T * 0.5, -O.bot - 1.6, -T * 0.18);
  curve(g, '#3a2416', 1.4, O.top + 0.6, -T - 0.6, 2.4, -T * 0.5, -O.bot - 1.6, -T * 0.18);
  // The belt in his colour, the brass buckle at the front.
  inked(g, grad(g, 0, -4.6, 0, -0.6, SCARF, SCARF_DARK), () => {
    g.moveTo(-O.bot - 1, -3.8);
    g.quadraticCurveTo(0, -4.6, O.bot + 1.6, -4.1);
    g.lineTo(O.bot + 1.6, -0.6);
    g.quadraticCurveTo(0, -0.2, -O.bot - 1.2, -0.6);
    g.closePath();
  }, 1.4);
  curve(g, 'rgba(255,255,255,.28)', 0.6, -O.bot + 1, -3.3, 0, -3.9, O.bot, -3.5);
  inked(g, grad(g, 0, -5, 0, 0, ...BRASS), () => g.roundRect(O.bot - 2.6, -5, 4.2, 4.6, 0.9), 1);
  ell(g, BRASS[2], O.bot - 0.5, -2.7, 0.9, 1.2);
  // A wrench in the back pocket, its head out over the belt.
  g.save();
  g.translate(-O.bot + 0.4, 1.4);
  g.rotate(-0.35);
  inked(g, grad(g, -1, 0, 1, 0, ...CHROME), () => g.roundRect(-0.8, -7, 1.6, 7, 0.6), 1);
  inked(g, CHROME[1], () => g.arc(0, -7.6, 1.8, 0, TAU), 1);
  ell(g, '#1a1310', 0, -8.3, 0.8, 1);
  g.restore();
  if (look.holster) {
    g.save();
    g.translate(-1, 0.6);
    g.rotate(0.2);
    inked(g, '#1a1310', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 0.9);
    g.restore();
  }
  g.restore();
}
function cassioLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  const fill = near ? DENIM[1] : DENIM_FAR;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), fill, 2.2);
  band(g, L, 0, 0.74, LEG_W + 1.2, fill, near ? 'rgba(210,225,255,.2)' : null);
  // A faded patch at the knee.
  if (near) ell(g, 'rgba(200,215,240,.22)', L.j[0] + 0.6, L.j[1], 1.6, 2.2, angOf(r.hips[i], L.j));
  shoe(g, L.e, P.feet[i].ang || 0, near);
  // The engineer boot's black shaft up the shin, its brass strap.
  band(g, L, 0.5, 0.94, LEG_W + 1.6, near ? '#1d1815' : '#100c0a', near ? 'rgba(255,255,255,.18)' : null);
  band(g, L, 0.6, 0.66, LEG_W + 1.9, near ? BRASS[1] : BRASS[2]);
}
// An arm: the leather sleeve to the forearm, a pushed-up cuff, a bare wrist, the shared hand.
function cassioArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  tube(g, S, A.j, Math.hypot(A.j[0] - S[0], A.j[1] - S[1]), near ? LEATHER[1] : LEATHER_FAR, 2.4);
  band(g, A, 0, 0.52, ARM_W + 1.4, near ? LEATHER[1] : LEATHER_FAR, near ? 'rgba(255,235,215,.22)' : null);
  band(g, A, 0.46, 0.58, ARM_W + 1.8, near ? LEATHER[0] : '#1f1814');
  band(g, A, 0.58, 0.84, ARM_W + 0.4, near ? SKIN[1] : SKIN_FAR);
  // The fingerless glove's leather cuff, a snap on it; a chunky brass ring on the near fist.
  band(g, A, 0.84, 0.98, ARM_W + 0.9, near ? LEATHER[0] : '#1f1814');
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
  if (near) {
    const a = angOf(A.j, A.e);
    const q = [A.e[0] + Math.cos(a) * HAND * 0.55 - Math.sin(a) * HAND * 0.3, A.e[1] + Math.sin(a) * HAND * 0.55 + Math.cos(a) * HAND * 0.3];
    inked(g, grad(g, 0, q[1] - 1.2, 0, q[1] + 1.2, ...BRASS), () => g.ellipse(q[0], q[1], 1, 1.3, a, 0, TAU), 0.7);
  }
}

// ---------- The bike ----------
// World units, facing right, the ground at 0: the rear wheel at -30, the front at 33, both 10.5 across the tyre.
const WHEELS = [[-30, -10.5], [33, -10.5]];
function wheelArt(g) {
  inked(g, '#141518', () => g.arc(0, 0, 10.5, 0, TAU), 2);
  ell(g, '#2a2c31', 0, 0, 8.4, 8.4);
  ell(g, '#101114', 0, 0, 7.4, 7.4);
  // Cast spokes, five, and the hub.
  g.fillStyle = '#5d636d';
  for (let k = 0; k < 5; k++) {
    g.save();
    g.rotate((k * TAU) / 5);
    g.beginPath();
    g.moveTo(-0.9, 0);
    g.lineTo(-0.6, -7.2);
    g.lineTo(0.6, -7.2);
    g.lineTo(0.9, 0);
    g.closePath();
    g.fill();
    g.restore();
  }
  ell(g, CHROME[1], 0, 0, 2.4, 2.4);
  ell(g, '#3a3e46', 0, 0, 1, 1);
  // A worn tread line on the tyre's face.
  g.strokeStyle = 'rgba(255,255,255,.08)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(0, 0, 9.5, 0, TAU);
  g.stroke();
}
function bikeArt(g, color, colorDark) {
  const chrome = grad(g, 0, -34, 0, 0, ...CHROME);
  const tube2 = (w, pts, fill = '#3a3d44') => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [c, ww] of [[INK, w + 2], [fill, w]]) {
      g.strokeStyle = c;
      g.lineWidth = ww;
      g.beginPath();
      g.moveTo(...pts[0]);
      for (const p of pts.slice(1)) g.lineTo(...p);
      g.stroke();
    }
  };
  // The far fork leg and the far exhaust, darker, behind.
  tube2(2, [[31, -12], [19, -36]], '#3b3f47');
  tube2(2.2, [[-2, -7], [-22, -6], [-40, -9.5]], '#4b5058');
  // The rear fender over the back wheel, matte black.
  inked(g, '#1b1c20', () => {
    g.moveTo(-43, -9);
    g.quadraticCurveTo(-42, -23.5, -26, -23);
    g.lineTo(-20, -19);
    g.quadraticCurveTo(-34, -19.4, -37, -8.6);
    g.closePath();
  }, 1.6);
  // The frame: a backbone under the tank, a down tube, the swingarm to the rear axle, a shock.
  tube2(2.6, [[-30, -10.5], [-10, -8], [10, -9], [17, -32]]);
  tube2(2.2, [[-30, -10.5], [-16, -20], [14, -28]]);
  tube2(1.6, [[-27, -14], [-19, -24]], '#8b6a2e');
  // The engine: two cylinders in a V with their fins, the case below, a round cover.
  g.save();
  for (const [x, a] of [[-4, -0.35], [5, 0.35]]) {
    g.save();
    g.translate(x, -11);
    g.rotate(a);
    inked(g, grad(g, -4, 0, 4, 0, '#8a9099', '#5a5f68', '#30333a'), () => g.roundRect(-3.4, -12, 6.8, 12, 1.4), 1.3);
    g.fillStyle = 'rgba(10,10,14,.65)';
    for (let y = -10.6; y < -1.5; y += 2.2) g.fillRect(-3.2, y, 6.4, 0.9);
    inked(g, '#2a2d33', () => g.roundRect(-3.8, -13.6, 7.6, 2.6, 1), 1);
    g.restore();
  }
  g.restore();
  inked(g, grad(g, 0, -12, 0, -1, '#5c616a', '#2b2e34'), () => g.roundRect(-9, -11, 19, 9, 3), 1.5);
  inked(g, chrome, () => g.arc(-4.4, -6.4, 3.2, 0, TAU), 1.1);
  ell(g, 'rgba(255,255,255,.5)', -5.4, -7.6, 1, 0.6);
  // The near exhaust: two slim pipes from the cylinders down and back past the rear wheel's hub to a short slash-cut muffler.
  tube2(1.7, [[-7, -12], [-10, -6.4], [-24, -8.6], [-30, -11]], '#b8bec7');
  tube2(1.7, [[6, -12], [1, -4.4], [-24, -6.4], [-30, -8.6]], '#9aa1ab');
  inked(g, chrome, () => {
    g.moveTo(-29, -13);
    g.lineTo(-42, -14.4);
    g.lineTo(-44.6, -9.6);
    g.lineTo(-29, -7.2);
    g.closePath();
  }, 1.3);
  line(g, 'rgba(255,255,255,.6)', 0.7, -30, -12, -41, -13.2);
  // The tank: a matte black teardrop with a pinstripe in his colour and a brass badge.
  const tank = () => {
    g.moveTo(-6, -23);
    g.quadraticCurveTo(-5, -33.5, 7, -34);
    g.quadraticCurveTo(19, -34, 20.5, -27.5);
    g.quadraticCurveTo(13, -22, -6, -23);
    g.closePath();
  };
  inked(g, grad(g, 0, -35, 0, -22, '#3a3c42', '#18191d', '#0d0d10'), tank, 1.8);
  g.save();
  g.beginPath();
  tank();
  g.clip();
  curve(g, color, 1.1, -5, -25.4, 7, -27.6, 19.6, -27.2);
  curve(g, colorDark, 0.5, -5, -24.4, 7, -26.6, 19.2, -26.2);
  curve(g, 'rgba(255,255,255,.35)', 1.2, -2, -30.6, 6, -33, 14, -32.4);
  g.restore();
  inked(g, grad(g, 0, -30, 0, -25, ...BRASS), () => g.ellipse(7, -28, 2.6, 1.8, 0, 0, TAU), 0.9);
  // The seat: low, dark brown leather, a ridge of stitching.
  inked(g, grad(g, 0, -27, 0, -20, '#4a3426', '#22160e'), () => {
    g.moveTo(-24, -21.5);
    g.quadraticCurveTo(-17, -28, -5, -24.4);
    g.lineTo(-4.4, -21.2);
    g.quadraticCurveTo(-15, -20, -24, -21.5);
    g.closePath();
  }, 1.6);
  g.setLineDash([1, 1]);
  curve(g, 'rgba(255,220,180,.35)', 0.5, -21, -22.6, -15, -25.6, -6.4, -23.4);
  g.setLineDash([]);
  // The near fork, toned chrome, raked out to the axle; the front fender; the risers and bar; the headlight.
  tube2(2.4, [[33, -10.5], [20, -35]], '#c3c9d1');
  line(g, 'rgba(255,255,255,.55)', 0.7, 31.5, -12, 19.4, -34);
  inked(g, '#1b1c20', () => {
    g.moveTo(24, -15);
    g.quadraticCurveTo(33, -24, 42, -16);
    g.lineTo(40, -14.6);
    g.quadraticCurveTo(33, -20.6, 26, -13.6);
    g.closePath();
  }, 1.3);
  tube2(1.8, [[19, -36], [15, -43], [8, -44]], '#2b2d33');
  inked(g, '#141416', () => g.roundRect(4.4, -45.6, 6.4, 3.4, 1.4), 1.1);
  inked(g, chrome, () => g.arc(25.6, -30.6, 4.6, 0, TAU), 1.5);
  ell(g, '#ffe4a2', 26.8, -30.6, 2.8, 3.2);
  ell(g, 'rgba(255,255,255,.75)', 26, -32, 1, 0.8);
}
const BIKE_BOX = [-48, -50, 94, 52];
const WHEEL_BOX = [-12, -12, 24, 24];
// The bike at the ground, facing right. spin: the wheels' turn (radians). Also the one he throws (fx.js), with no colour of his.
export function drawBike(g, spin, thrown = false, color = '#8c3a2e', colorDark = '#5a2018') {
  const body = sprite(`cbike|${color}`, BIKE_BOX, (h) => bikeArt(h, color, colorDark));
  const wheel = sprite('cwheel', WHEEL_BOX, wheelArt);
  const put = (c, x, y) => g.drawImage(c, x + c.box[0], y + c.box[1], c.box[2], c.box[3]);
  for (const [k, [x, y]] of WHEELS.entries()) {
    g.save();
    g.translate(x, y);
    g.rotate(spin + k * 0.7);
    put(wheel, 0, 0);
    g.restore();
  }
  put(body, 0, 0);
  if (thrown) ell(g, 'rgba(255,240,190,.5)', 26.8, -30.6, 5, 5);
}

// ---------- On springs ----------
// The bandana's two tails (two links each) and the wallet chain (three), as pendulums; the bike's suspension and pitch as springs.
const sway = swayer(
  [[5, 1.6, 2.4, 1.6, 0], [5, 1.7, 2.4, 1.7, 70], [4, 1.6, 2.6, 1.6, 0], [4, 1.7, 2.6, 1.7, 70], [3, 0.6, 3.2, 1.2, 0], [3, 0.6, 3.2, 1.2, 80], [3, 0.6, 3.2, 1.2, 80]],
  [
    [220, 11, (vx, vy, ax, ay) => clamp(-ay * 0.0016, -2.2, 2.6), -3, 3],
    [160, 10, (vx, vy, ax, ay, f) => clamp(-ax * f * 0.00006 - vy * 0.0016, -0.08, 0.08), -0.1, 0.1],
  ],
);
const tailDirs = (g, S) => [[downIn(g, S.th[0] - 0.9), downIn(g, S.th[1] - 0.7)], [downIn(g, S.th[2] - 0.5), downIn(g, S.th[3] - 0.35)]];
// Rest directions for still pictures.
const TAIL_STILL = [[[-0.8, 0.6], [-0.7, 0.72]], [[-0.5, 0.86], [-0.36, 0.93]]];
const CHAIN_AT = (r) => [add(r.hip, r.R(1.6, -1)), add(r.hip, r.R(-O.bot + 0.6, 0.4))];
function wallet(g, a, b, dirs) {
  // A sagging chain from the belt's front to the back pocket: the first two links hang from the front, the last meets the pocket.
  const pts = chain(a, dirs.slice(0, 2), [1.5, 1.5]);
  const mid = pts[2];
  g.setLineDash([1, 0.7]);
  for (const [c, w] of [[INK, 1.5], [CHROME[1], 0.7]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(...a);
    g.quadraticCurveTo(...pts[1], ...mid);
    g.quadraticCurveTo(...add(mid, [(b[0] - mid[0]) * 0.4, 1]), ...b);
    g.stroke();
  }
  g.setLineDash([]);
}

function cassioBack(g, P, r, t, look) {
  if (!STAMP) {
    if (look.skin) {
      g.save();
      g.scale(1 / BUFF, 1 / BUFF);
      drawBike(g, 0, false, SCARF, SCARF_DARK);
      g.restore();
    }
    const h = r.head;
    const k = rot(...KNOT(), P.lean * 0.25 + (P.tilt || 0));
    tails(g, add(h, k), TAIL_STILL);
  }
  const hs = P.hands || [];
  cassioArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  cassioLeg(g, P, r, 1);
  cassioTorso(g, P, r, look);
  cassioLeg(g, P, r, 0);
  if (!STAMP) {
    const [a, b] = CHAIN_AT(r);
    wallet(g, a, b, [[0.3, 0.95], [0.1, 1]]);
  }
}
function cassioFront(g, r, shape) {
  cassioArm(g, r.nS, r.nearArm, true, shape);
}

// Exhaust puffs, per player: born at the muffler, drifting back and up.
const PUFFS = new Map();
function cassioUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  const t = o.t ?? 0;
  g.save();
  g.translate(dx, 0);
  if (o.skin) {
    // The bike, under the rider: its wheels turn with the ground covered, it sinks on its springs and pitches a touch with the throttle.
    const f = o.f || 1;
    const spin = ((o.x ?? 0) * f) / 10.5;
    g.save();
    g.scale(1 / BUFF, 1 / BUFF);
    // Exhaust: a puff every so often, more often on the move.
    const id = o.id ?? -1;
    let list = PUFFS.get(id);
    if (!list) PUFFS.set(id, (list = { at: t, p: [] }));
    const gap = Math.abs(o.vx ?? 0) > 1 ? 70 : 190;
    if (t - list.at > gap || t < list.at) {
      list.at = t;
      list.p.push({ t, x: o.x ?? 0, f });
      if (list.p.length > 8) list.p.shift();
    }
    for (const p of list.p) {
      const a = (t - p.t) / 600;
      if (a < 0 || a > 1) continue;
      const back = ((o.x ?? 0) - p.x) * f;
      ell(g, `rgba(150,150,155,${(1 - a) * 0.35})`, -45 - back - a * 10, -11 - a * 9, 1.6 + a * 4, 1.4 + a * 3.4);
    }
    g.translate(-30, 0);
    g.rotate(S.s[1]);
    g.translate(30, S.s[0] * (o.ground === false ? 0.3 : 1));
    drawBike(g, spin, false, SCARF, SCARF_DARK);
    g.restore();
  } else PUFFS.delete(o.id ?? -1);
  // The bandana's tails from the knot, where the head sprite goes.
  const [hx, hy, ht] = head;
  const k = rot(...KNOT(), ht);
  tails(g, [hx - dx + k[0], hy + k[1]], tailDirs(g, S));
  g.restore();
}
// The wallet chain, live, over the body.
function cassioOver(g, P, r, o, dx) {
  const S = sway(o);
  const [a, b] = CHAIN_AT(r);
  g.save();
  g.translate(dx, 0);
  wallet(g, a, b, [downIn(g, S.th[4]), downIn(g, S.th[5])]);
  g.restore();
}

// ---------- On the bike ----------
// i: 0-3 idling, 4-7 cruising, 8 rising, 9 dropping, 10-11 coming down on it, 12-13 tucked on a dash, 14-15 rocked by a hit.
function ridePose(i) {
  const mode = i < 4 ? 'idle' : i < 8 ? 'go' : i === 8 ? 'rise' : i === 9 ? 'drop' : i < 12 ? 'land' : i < 14 ? 'dash' : 'hit';
  const ph = (i % 4) / 4;
  const bob = mode === 'idle' ? Math.sin(ph * TAU) * 0.35 : mode === 'go' ? Math.sin(ph * TAU * 2) * 0.3 : 0;
  const seat = { idle: 0, go: 0, rise: -0.8, drop: -0.4, land: i === 10 ? 2 : 1, dash: 0.6, hit: 0 }[mode];
  const lean = { idle: 0.24, go: 0.34, rise: 0.2, drop: 0.3, land: 0.42, dash: 0.62, hit: 0.02 + (i === 14 ? -0.08 : 0) }[mode];
  const P = {
    hx: -12, hy: -19 + bob + seat, lean, tilt: mode === 'dash' ? 0.12 : mode === 'hit' ? -0.12 : 0, vx: 0,
    feet: [{ x: -2.6, y: -5.2 + (mode === 'rise' ? -0.6 : 0), ang: -0.1, st: false }, { x: -4.6, y: -5.6, ang: -0.1, st: false }],
    pist: [0.9, 0.84, 0],
    face: { idle: 'calm', go: 'focus', rise: 'focus', drop: 'focus', land: 'grit', dash: 'grit', hit: 'hurt' }[mode],
    hands: ['fist', 'fist'],
    gunBob: [mode === 'dash' ? 4 : 2, (mode === 'dash' ? -4 : -7) + seat * 0.5],
  };
  // The far hand on the grips (world (8, -44) on the bike, in his units).
  const sh = add([P.hx, P.hy], rot(0, -O.torso, P.lean));
  const s = add(sh, rot(-O.top * 0.35, 1.5, P.lean));
  const grip = [8 / BUFF, -43.6 / BUFF + (mode === 'land' ? seat * 0.4 : 0)];
  const ddx = grip[0] - s[0];
  const ddy = grip[1] - s[1];
  P.arms = [[0.3, 0.84], [Math.atan2(ddx, ddy), clamp(Math.hypot(ddx, ddy) / (O.upper + O.fore), 0.55, 0.99)]];
  return P;
}
function cassioState(o, L) {
  if (!o.skin) return null;
  const t = o.t ?? 0;
  if ((o.hitAgo ?? 1e9) < 480) return ['cride', 14 + Math.min(1, Math.floor((o.hitAgo ?? 0) / 240))];
  if (o.dash) return ['cride', 12 + (Math.floor(t / 80) % 2)];
  if (!o.ground) return ['cride', (o.vy ?? 0) < 0 ? 8 : 9];
  if (t - L.landAt < 220) return ['cride', 10 + Math.min(1, Math.floor((t - L.landAt) / 110))];
  if (Math.abs(o.vx ?? 0) > 1) return ['cride', 4 + (Math.floor(t / 70) % 4)];
  return ['cride', Math.floor(t / 90) % 4];
}

const CASSIO_C = { id: 'cs', back: cassioBack, front: cassioFront, head: cassioHead, under: cassioUnder, over: cassioOver, state: cassioState };
// In a fight, stamped from sprites like the Sniper. look: { color, warm }.
export function stampCassio(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, CASSIO_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films; on the bike, his riding pose. A film's reach points are world points, so they're scaled back to land where the film put them.
export function cassioBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  const oo = o.skin && !o.pose ? { ...o, pose: ridePose(0) } : o;
  sniperBody(g, oo, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, CASSIO_C);
  g.restore();
}
