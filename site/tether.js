// Tether, rebuilt (Dec 12, Adrian: "full reconstruction", keep the spider climber and Zip Line). On the Sniper's body (sniper.js), a touch
// lean. A navy climbing hood over the shared round head, a dark plated mask where the face is, and his eight eyes (his allowed extra): two
// big amber ones where everyone's eyes sit, six small round them. A fitted navy climbing suit with rust-red side panels, a rust harness
// in a Y to a brass ring at the chest, a climbing belt in his team's colour (his one team thing) with a steel carabiner, rust-red legs
// with navy shin plates, steel launchers on both wrists, a compact pack with two spools of silk. No web pattern and no eye patches (the
// rule in CLAUDE.md). On springs: a short end of rope off the back of the harness, always; while Zip Line shows (`skin`), four plated
// climbing legs unfolded from the pack, each a two-link limb that trails on a run, splays on a jump and folds in on a landing. His own
// moves on top of the shared body's: the zip (stretched out flat along the line, both hands on it) and a three-point landing. Live in a
// fight (`under`), still in portraits and films (`STAMP`). Every shape, colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, add, rot, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody, STATES, stand, airPose } from './sniper.js';
import { swayer, downIn, chain } from './springs.js';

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
const SUIT = ['#3d5296', '#263770', '#141d40'];
const SUIT_FAR = '#1b2650';
const RUST = ['#b0442f', '#82291c', '#511710'];
const RUST_FAR = '#5e1d14';
const MASK = ['#2a3046', '#151a2a', '#080a12'];
const AMBER = '#f2b440';
const STEEL = ['#e6ebf2', '#9aa3b0', '#59616d'];
const BRASS = ['#f4d488', '#c99a3e', '#7a5a1e'];
const SILK = '#efe9da';
const ROPE = '#d6c49a';
const WRAP = ['#dfe2e8', '#b0b5c1', '#7f8593'];
let ARM_W, LEG_W, HAND;
// On first use, not at load: sniper.js and heroes.js import each other, so O and STATES may not be there yet when this file loads.
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW;
  LEG_W = O.limbW + 0.2;
  HAND = O.handR;
  STATES.tzip = [4, (i) => zipPose(i)];
  STATES.tperch = [12, (i) => perchPose(1 + Math.floor(i / 6), ((i % 6) + 0.5) / 6)];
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

// ---------- Head: the hood, the plated mask, eight eyes ----------
// The mask in the head's frame (facing right): the front of the face from brow to chin, a little in from the hood's edge.
function maskPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-0.34, -0.2));
  g.quadraticCurveTo(...P(0.3, -0.36), ...P(0.94, -0.12));
  g.quadraticCurveTo(...P(1.04, 0.42), ...P(0.8, 0.8));
  g.quadraticCurveTo(...P(0.38, 1.04), ...P(-0.08, 0.92));
  g.quadraticCurveTo(...P(-0.42, 0.66), ...P(-0.34, -0.2));
  g.closePath();
}
// Eight eyes laid out as a jumping spider's: the two big ones where the shared body's eyes are, a small pair above and outside each,
// and two tiny ones low between. [x, y, r] in the head's frame before the look shift.
const EYES = [[-0.06, 0.42, 1.75], [0.46, 0.42, 1.55], [-0.24, 0.16, 0.8], [0.62, 0.14, 0.75], [0.1, 0.12, 0.65], [0.32, 0.12, 0.6], [0.06, 0.7, 0.55], [0.34, 0.7, 0.5]];
function tetherHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  // A grey silk wrap round the neck, under the jaw; its loose end hangs off the back on springs (wrapEnd).
  inked(g, grad(g, 0, ry * 0.72, 0, ry * 1.26, ...WRAP), () => g.ellipse(-rx * 0.12, ry * 1.0, rx * 0.84, ry * 0.25, 0, 0, TAU), 1.3);
  curve(g, 'rgba(255,255,255,.4)', 0.6, -rx * 0.6, ry * 0.92, -rx * 0.1, ry * 0.86, rx * 0.5, ry * 0.94);
  // The hood: the shared head's shape, navy, lit from the front and above.
  g.beginPath();
  headPath(g, rx, ry);
  const hd = g.createRadialGradient(rx * 0.35, -ry * 0.45, 0, rx * 0.1, 0, rx * 1.35);
  SUIT.forEach((c, i) => hd.addColorStop(i / 2, c));
  g.fillStyle = hd;
  g.fill();
  g.save();
  g.clip();
  // A seam over the crown to the nape, the hood's shade under the jaw, the lava's warmth.
  curve(g, 'rgba(8,12,30,.55)', 0.9, rx * 0.2, -ry * 1.02, -rx * 0.5, -ry * 0.7, -rx * 0.86, ry * 0.4);
  curve(g, 'rgba(150,170,230,.22)', 0.6, rx * 0.26, -ry * 0.96, -rx * 0.44, -ry * 0.64, -rx * 0.8, ry * 0.36);
  ell(g, 'rgba(5,8,20,.35)', -rx * 0.2, ry * 0.95, rx * 0.9, ry * 0.3);
  if (WARM) ell(g, WARMC + '.26)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  const lx = look * rx * 0.1;
  g.save();
  g.translate(lx * 0.5, 0);
  // The rust seam round the mask, then the mask: dark plates, a seam down the middle and one across, a glint on the brow plate.
  g.save();
  g.translate(-0.4, 0);
  g.scale(1.07, 1.07);
  g.beginPath();
  maskPath(g, rx, ry);
  g.fillStyle = RUST[1];
  g.fill();
  g.restore();
  inked(g, grad(g, rx * 0.6, -ry * 0.3, -rx * 0.2, ry, ...MASK), () => maskPath(g, rx, ry), 1.2);
  g.save();
  g.beginPath();
  maskPath(g, rx, ry);
  g.clip();
  curve(g, 'rgba(0,0,0,.6)', 0.7, rx * 0.2, -ry * 0.3, rx * 0.24, ry * 0.4, rx * 0.16, ry * 1.0);
  curve(g, 'rgba(0,0,0,.5)', 0.6, -rx * 0.36, ry * 0.58, rx * 0.3, ry * 0.5, rx * 1.0, ry * 0.6);
  curve(g, 'rgba(170,190,255,.3)', 0.8, -rx * 0.1, -ry * 0.12, rx * 0.4, -ry * 0.26, rx * 0.84, -ry * 0.08);
  g.restore();
  // The eyes. Knocked out: the two big ones turn to spirals, the rest go dark. Shut or blinking: amber slits.
  const ko = face === 'ko' || face === 'coldKo';
  const shut = blink || face === 'shut';
  const sq = ['angry', 'grit', 'effort', 'focus', 'cold'].includes(face) ? 0.75 : 1;
  for (const [i, [ex, ey, r]] of EYES.entries()) {
    const x = ex * rx + lx * 0.5;
    const y = ey * ry;
    if (ko && i < 2) {
      g.strokeStyle = AMBER;
      g.lineWidth = 0.6;
      g.beginPath();
      for (let a = 0; a < 3.2 * Math.PI; a += 0.25) g.lineTo(x + Math.cos(a) * a * 0.21, y + Math.sin(a) * a * 0.21);
      g.stroke();
      continue;
    }
    if (ko) continue;
    if (shut && i < 2) {
      line(g, AMBER, 0.7, x - r, y + 0.2, x + r, y + 0.2);
      continue;
    }
    ell(g, INK, x, y, r + 0.45, r * sq + 0.45);
    ell(g, i < 2 ? AMBER : '#c98a2e', x, y, r, r * sq);
    if (i < 2) {
      ell(g, '#7a4410', x + 0.25, y + 0.35, r * 0.45, r * 0.45 * sq);
      ell(g, '#fff6dc', x - r * 0.35, y - r * 0.4 * sq, r * 0.32, r * 0.28);
    }
  }
  g.restore();
}

// ---------- Body ----------
function suitPath(g, T) {
  g.moveTo(-O.bot - 0.2, 2.4);
  g.quadraticCurveTo(-O.bot + 0.6, -T * 0.5, -O.top - 1.4, -T + 0.6);
  g.quadraticCurveTo(0, -T - 1.8, O.top + 1.6, -T + 0.4);
  g.quadraticCurveTo(O.bot + 1.6, -T * 0.6, O.bot + 0.4, -T * 0.3);
  g.quadraticCurveTo(O.bot + 0.8, -1, O.bot + 0.8, 2.4);
  g.quadraticCurveTo(0, 3.2, -O.bot - 0.2, 2.4);
  g.closePath();
}
// The pack between the shoulders: a big dark canister, a small amber lamp on a stalk at its top, behind the torso. The brass
// winch drum on its side is drawn live (winch) so it can spin on a zip.
function pack(g, T) {
  line(g, INK, 1.8, -O.bot - 2.6, -T + 0.4, -O.bot - 3.2, -T - 3.2);
  line(g, '#4a4f5e', 0.8, -O.bot - 2.6, -T + 0.4, -O.bot - 3.2, -T - 3.2);
  inked(g, AMBER, () => g.arc(-O.bot - 3.2, -T - 3.6, 1.1, 0, TAU), 0.9);
  ell(g, 'rgba(255,240,200,.8)', -O.bot - 3.5, -T - 3.9, 0.35, 0.3);
  inked(g, grad(g, 0, -T, 0, -2, '#2c3554', '#121728'), () => g.roundRect(-O.bot - 7.6, -T - 0.2, 8.8, T - 2.2, 2.8), 1.3);
  line(g, 'rgba(255,255,255,.16)', 0.6, -O.bot - 6.6, -T + 1.6, -O.bot - 6.6, -4);
  // Two buckled straps round it.
  for (const y of [-T + 2.6, -5.4]) {
    line(g, INK, 1.8, -O.bot - 7.6, y, -O.bot + 1, y);
    line(g, '#3a2a22', 0.9, -O.bot - 7.6, y, -O.bot + 1, y);
  }
}
const WINCH = (r) => add(r.hip, r.R(-O.bot - 5.2, -O.torso * 0.52));
// The winch drum: a brass rim, silk wound on it, four spokes that turn with spin.
function winch(g, c, spin) {
  inked(g, grad(g, 0, c[1] - 3.4, 0, c[1] + 3.4, ...BRASS), () => g.arc(c[0], c[1], 3.4, 0, TAU), 1.2);
  ell(g, SILK, c[0], c[1], 2.5, 2.5);
  g.strokeStyle = 'rgba(150,130,90,.5)';
  g.lineWidth = 0.35;
  for (const k of [1.4, 1.9]) {
    g.beginPath();
    g.arc(c[0], c[1], k, 0, TAU);
    g.stroke();
  }
  for (let k = 0; k < 4; k++) {
    const a = spin + (k * TAU) / 4;
    line(g, BRASS[2], 0.6, c[0], c[1], c[0] + Math.cos(a) * 2.3, c[1] + Math.sin(a) * 2.3);
  }
  inked(g, MASK[2], () => g.arc(c[0], c[1], 0.9, 0, TAU), 0.6);
}
function tetherTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  pack(g, T);
  inked(g, grad(g, O.bot + 2, -T, -O.bot, 2, SUIT[0], SUIT[1], SUIT[2]), () => suitPath(g, T), 1.7);
  g.save();
  g.beginPath();
  suitPath(g, T);
  g.clip();
  // The rust side panel down the back edge, a seam at its edge, the chest plate's light.
  g.fillStyle = RUST[1];
  g.beginPath();
  g.moveTo(-O.bot - 2, 3);
  g.quadraticCurveTo(-O.bot + 1.6, -T * 0.5, -O.top + 0.4, -T - 1);
  g.lineTo(-O.top - 4, -T - 1);
  g.lineTo(-O.bot - 4, 3);
  g.closePath();
  g.fill();
  curve(g, 'rgba(0,0,0,.45)', 0.7, -O.bot - 2, 3, -O.bot + 1.6, -T * 0.5, -O.top + 0.4, -T - 1);
  ell(g, 'rgba(160,180,240,.18)', 2.4, -T * 0.68, 3, 3.4, 0.2);
  ell(g, 'rgba(0,0,0,.25)', -O.bot + 1, -T * 0.4, 2, T * 0.7);
  if (WARM) ell(g, WARMC + '.24)', 2, 2, 8, 2.4);
  g.restore();
  // The harness: two straps over the shoulders to a brass ring at the chest, one down to the belt.
  const ring = [O.bot - 1.6, -T * 0.6];
  g.lineCap = 'round';
  for (const [a, b] of [[ring, [O.bot - 2.6, -3.6]]]) {
    for (const [c, w] of [[INK, 2.8], [RUST[0], 1.6]]) line(g, c, w, a[0], a[1], b[0], b[1]);
  }
  inked(g, grad(g, 0, ring[1] - 2, 0, ring[1] + 2, ...BRASS), () => g.arc(ring[0], ring[1], 1.9, 0, TAU), 0.9);
  ell(g, MASK[2], ring[0], ring[1], 0.8, 0.8);
  // A coil of climbing rope slung from the near shoulder to the back of the hip, a few twists marked on it.
  g.save();
  g.translate(0, -T * 0.52);
  g.rotate(-0.95);
  for (const [c, w] of [[INK, 4.2], [ROPE, 2.8]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.ellipse(0, 0, T * 0.6, 3, 0, 0, TAU);
    g.stroke();
  }
  g.strokeStyle = 'rgba(110,80,45,.6)';
  g.lineWidth = 0.55;
  g.beginPath();
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU;
    const x = Math.cos(a) * T * 0.6;
    const y = Math.sin(a) * 3;
    g.moveTo(x - 0.55, y - 0.85);
    g.lineTo(x + 0.55, y + 0.85);
  }
  g.stroke();
  g.restore();
  // The climbing belt in his colour, a rack of three carabiners on it at the front.
  inked(g, grad(g, 0, -4.6, 0, -0.6, SCARF, SCARF_DARK), () => {
    g.moveTo(-O.bot - 0.4, -3.9);
    g.quadraticCurveTo(0, -4.5, O.bot + 1.2, -4.1);
    g.lineTo(O.bot + 1.2, -0.9);
    g.quadraticCurveTo(0, -0.5, -O.bot - 0.6, -0.8);
    g.closePath();
  }, 1.3);
  curve(g, 'rgba(255,255,255,.28)', 0.6, -O.bot + 1, -3.4, 0, -3.9, O.bot, -3.5);
  for (const [k, x] of [[0, 1.6], [1, 3.4], [2, O.bot + 0.4]]) {
    g.save();
    g.translate(x, -1.2);
    g.rotate(0.12 * (k - 1));
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    g.beginPath();
    g.ellipse(0, 2, 1.1, 2.1, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = k === 1 ? BRASS[1] : STEEL[1];
    g.lineWidth = 0.8;
    g.stroke();
    g.restore();
  }
  if (look.holster) {
    g.save();
    g.translate(0, 0.6);
    g.rotate(0.25);
    inked(g, '#1a1612', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  g.restore();
}
function tetherLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? RUST[1] : RUST_FAR, 1.4);
  band(g, L, 0, 0.62, LEG_W + 0.7, near ? RUST[1] : RUST_FAR, near ? 'rgba(255,200,180,.18)' : null);
  shoe(g, L.e, P.feet[i].ang || 0, near);
  // The navy shin plate with its rust strap; a knee pad over the joint.
  band(g, L, 0.3, 0.86, LEG_W + 1.2, near ? SUIT[1] : SUIT_FAR, near ? 'rgba(170,190,255,.22)' : null);
  band(g, L, 0.62, 0.7, LEG_W + 1.6, near ? RUST[2] : '#300c08');
  inked(g, near ? RUST[1] : RUST_FAR, () => g.ellipse(L.j[0], L.j[1], LEG_W * 0.8, LEG_W * 0.7, angOf(r.hips[i], L.j), 0, TAU), 1.2);
  if (near) ell(g, 'rgba(255,210,190,.3)', L.j[0] + 0.4, L.j[1] - 0.6, LEG_W * 0.32, LEG_W * 0.22);
}
// An arm: the navy sleeve to the wrist, the steel launcher on the forearm, the shared hand.
function tetherArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  tube(g, S, A.j, Math.hypot(A.j[0] - S[0], A.j[1] - S[1]), near ? SUIT[1] : SUIT_FAR, 1.8);
  band(g, A, 0, 0.66, ARM_W + 1, near ? SUIT[1] : SUIT_FAR, near ? 'rgba(170,190,255,.22)' : null);
  band(g, A, 0.4, 0.74, ARM_W + 1.8, near ? STEEL[1] : '#4a515c', near ? 'rgba(255,255,255,.45)' : null);
  band(g, A, 0.5, 0.56, ARM_W + 2.2, near ? RUST[1] : RUST_FAR);
  // Climbing tape round the wrist.
  band(g, A, 0.8, 0.95, ARM_W + 0.6, near ? SILK : '#8f8a7e');
  if (near) band(g, A, 0.86, 0.88, ARM_W + 0.7, 'rgba(120,100,70,.45)');
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
}

// ---------- On springs ----------
// The rope's end: three links off the back of the belt.
const ROPE_AT = (r) => add(r.hip, r.R(-O.bot - 2.4, -2.6));
function ropeEnd(g, root, dirs) {
  const pts = chain(root, dirs, [4, 4, 3.6]);
  for (const [c, w] of [[INK, 2.8], ['#c9b48a', 1.5]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(...pts[0]);
    g.quadraticCurveTo(...pts[1], (pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2);
    g.quadraticCurveTo(...pts[2], ...pts[3]);
    g.stroke();
  }
  ell(g, RUST[1], pts[3][0], pts[3][1], 1.2, 1.2);
}
// The neck wrap's loose end: a strip of grey silk, two links from the back of the wrap.
const WRAP_AT = () => [-O.headRx * 0.96, O.headRy * 0.98];
function wrapEnd(g, at, dirs) {
  const pts = chain(at, dirs, [5.2, 4.6]);
  for (const [c, w] of [[INK, 4.4], [WRAP[1], 2.8]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(...pts[0]);
    g.quadraticCurveTo(...pts[1], ...pts[2]);
    g.stroke();
  }
}
const WRAP_STILL = [[-0.8, 0.6], [-0.65, 0.76]];
// The chalk bag: a small rust pouch at the back of the belt, hanging on one link, chalk at its mouth.
const CHALK_AT = (r) => add(r.hip, r.R(-O.bot + 0.8, -1.4));
function chalkBag(g, at, d) {
  const b = [at[0] + d[0] * 2.6, at[1] + d[1] * 2.6];
  line(g, INK, 1.2, at[0], at[1], b[0], b[1]);
  g.save();
  g.translate(b[0], b[1]);
  g.rotate(Math.atan2(d[1], d[0]) - Math.PI / 2);
  inked(g, grad(g, 0, 0, 0, 5, RUST[0], RUST[2]), () => g.roundRect(-2, -0.4, 4, 4.8, 1.6), 1);
  ell(g, '#f1ede4', 0, 0, 1.9, 0.7);
  g.restore();
}
// The climbing legs: from the top of the pack, each up and back to a knee, then down to a claw, [knee angle, claw angle, upper,
// lower] in the torso's frame facing +x. Odd ones are the far pair, drawn behind him.
const LEGS = [[-1.9, 2.05, 10, 15], [-2.3, 2.35, 11, 16], [-2.75, 2.55, 10, 15], [-3.05, 2.2, 8, 13]];
const LEG_ROOT = (r) => add(r.hip, r.R(-O.bot - 2.6, -O.torso * 0.66));
function climbLegs(g, r, lean, open, off, far) {
  const root = LEG_ROOT(r);
  for (const [k, [a0, b0, l1, l2]] of LEGS.entries()) {
    if (far !== (k % 2 === 1)) continue;
    const s = off[k] || 0;
    // Folded, the claws tuck back up against the knee.
    const a = a0 + lean + s;
    const b = lerp(a + Math.PI * 0.92, b0 + lean * 0.4 + s * 0.6, open);
    const knee = [root[0] + Math.cos(a) * l1 * (0.5 + 0.5 * open), root[1] + Math.sin(a) * l1 * (0.5 + 0.5 * open)];
    const tip = [knee[0] + Math.cos(b) * l2 * (0.4 + 0.6 * open), knee[1] + Math.sin(b) * l2 * (0.4 + 0.6 * open)];
    const fill = far ? '#18203f' : SUIT[1];
    for (const [p, q, w] of [[root, knee, 2.5], [knee, tip, 1.9]]) {
      line(g, INK, w + 1.8, p[0], p[1], q[0], q[1]);
      line(g, fill, w, p[0], p[1], q[0], q[1]);
      if (!far) line(g, 'rgba(170,190,255,.28)', w * 0.3, p[0], p[1] - w * 0.25, q[0], q[1] - w * 0.25);
    }
    inked(g, far ? RUST_FAR : RUST[1], () => g.arc(knee[0], knee[1], 1.5, 0, TAU), 0.8);
    // The steel claw at the tip.
    g.save();
    g.translate(tip[0], tip[1]);
    g.rotate(angOf(knee, tip));
    inked(g, far ? '#5a616c' : STEEL[1], () => {
      g.moveTo(-1, -1.1);
      g.lineTo(2.8, 0);
      g.lineTo(-1, 1.1);
      g.closePath();
    }, 0.7);
    g.restore();
  }
  inked(g, RUST[2], () => g.arc(root[0], root[1], 1.9, 0, TAU), 0.9);
  ell(g, BRASS[1], root[0], root[1], 0.7, 0.7);
}

function tetherBack(g, P, r, t, look) {
  if (!STAMP) {
    ropeEnd(g, ROPE_AT(r), [[-0.3, 0.95], [-0.15, 1], [0, 1]]);
    wrapEnd(g, add(r.head, rot(...WRAP_AT(), P.lean * 0.25 + (P.tilt || 0))), WRAP_STILL);
    if (look.skin) climbLegs(g, r, P.lean, 1, [], true);
  }
  const hs = P.hands || [];
  tetherArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  tetherLeg(g, P, r, 1);
  tetherLeg(g, P, r, 0);
  tetherTorso(g, P, r, look);
  if (!STAMP) {
    winch(g, WINCH(r), 0);
    chalkBag(g, CHALK_AT(r), [0.1, 1]);
    if (look.skin) climbLegs(g, r, P.lean, 1, [], false);
  }
}
function tetherFront(g, r, shape) {
  tetherArm(g, r.nS, r.nearArm, true, shape);
}

// The rope's three links, the neck wrap's end (two) and the chalk bag (one), then one spring per climbing leg (rest leans them back with speed, up with a fall, down with a rise).
const sway = swayer(
  [[5, 1.3, 2.8, 1.4, 0], [5, 1.4, 2.6, 1.5, 60], [5, 1.5, 2.6, 1.5, 60], [5, 1.6, 2.4, 1.6, 0], [5, 1.7, 2.4, 1.7, 70], [3, 0.8, 3, 1, 0]],
  [
    [120, 8, (vx, vy, ax, ay, f) => -0.0016 * vx * f - 0.0008 * vy, -0.7, 0.7],
    [140, 9, (vx, vy, ax, ay, f) => -0.0013 * vx * f + 0.0006 * vy, -0.6, 0.6],
    [110, 8, (vx, vy, ax, ay, f) => 0.0011 * vx * f + 0.0009 * vy - 0.00012 * ay, -0.6, 0.6],
    [130, 9, (vx, vy, ax, ay, f) => 0.0014 * vx * f + 0.0011 * vy - 0.00015 * ay, -0.6, 0.6],
  ],
);
// When the legs came out, per player, so they unfold over a third of a second.
const OPEN = new Map();
function tetherUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  const t = o.t ?? 0;
  const id = o.id ?? -1;
  g.save();
  g.translate(dx, 0);
  ropeEnd(g, ROPE_AT(r), S.th.slice(0, 3).map((th) => downIn(g, th)));
  if (head) {
    const [hx, hy, ht] = head;
    const k = rot(...WRAP_AT(), ht);
    wrapEnd(g, [hx - dx + k[0], hy + k[1]], [downIn(g, S.th[3] - 0.9), downIn(g, S.th[4] - 0.7)]);
  }
  if (o.skin) {
    if (!OPEN.has(id) || t < OPEN.get(id)) OPEN.set(id, t);
    const open = clamp((t - OPEN.get(id)) / 320, 0, 1);
    const e = 1 - Math.pow(1 - open, 3);
    // A slow walk of their own while he stands: each leg lifts and sets down in turn.
    const step = (k) => (Math.abs(o.vx ?? 0) < 1 && o.ground !== false ? Math.sin(t * 0.004 + k * 1.6) * 0.06 : 0);
    const off = S.s.map((s, k) => s + step(k));
    climbLegs(g, r, P.lean, 0.25 + 0.75 * e, off, true);
    g.restore();
    return off;
  }
  OPEN.delete(id);
  g.restore();
  return null;
}
// The near climbing legs go over the body, under the gun and the near arm.
function tetherOver(g, P, r, o, dx) {
  const S = sway(o);
  const t = o.t ?? 0;
  g.save();
  g.translate(dx, 0);
  // The drum reels silk in on a zip.
  winch(g, WINCH(r), o.zip ? t * 0.03 : 0);
  chalkBag(g, CHALK_AT(r), downIn(g, S.th[5]));
  g.restore();
  if (!o.skin) return;
  const open = clamp((t - (OPEN.get(o.id ?? -1) ?? t)) / 320, 0, 1);
  const e = 1 - Math.pow(1 - open, 3);
  const step = (k) => (Math.abs(o.vx ?? 0) < 1 && o.ground !== false ? Math.sin(t * 0.004 + k * 1.6) * 0.06 : 0);
  g.save();
  g.translate(dx, 0);
  climbLegs(g, r, P.lean, 0.25 + 0.75 * e, S.s.map((s, k) => s + step(k)), false);
  g.restore();
}

// ---------- His own moves ----------
// The zip: stretched out flat along the line, both hands forward on it, the legs trailing together. i 0-3, a little sway on the line.
function zipPose(i) {
  const LEG = O.thigh + O.shin;
  const P = airPose(0.3, 0);
  const sw = Math.sin((i / 4) * TAU);
  P.lean = 0.95 + sw * 0.04;
  P.hy = -O.hipH + 2;
  P.feet = [{ x: -LEG * 0.62, y: P.hy + LEG * 0.62, ang: 1.1, st: false }, { x: -LEG * 0.78, y: P.hy + LEG * 0.5, ang: 1.25, st: false }];
  P.arms = [P.arms[0], [2.45, 0.98]];
  P.pist = [2.25, 0.96, -0.1];
  P.face = 'focus';
  P.hands = ['fist', 'fist'];
  P.tilt = -0.5;
  return P;
}
// The three-point landing: down low on the toes of both feet, the free hand flat on the floor between them, head up. lv 1 or 2, u 0-1.
function perchPose(lv, u) {
  const dip = u < 0.25 ? u / 0.25 : 1 - Math.pow((u - 0.25) / 0.75, 1.6);
  const d = (lv === 2 ? 0.62 : 0.46) * O.hipH * dip;
  const P = stand();
  P.hy += d;
  P.lean = 0.12 + dip * 0.5;
  P.feet = [{ x: 5 + dip * 2, y: 0, ang: 0, st: true }, { x: -5 - dip * 1.5, y: 0, ang: Math.min(0.6, dip * 0.7), st: true }];
  // The far hand down to the floor ahead of the front foot.
  const sh = add([P.hx, P.hy], rot(0, -O.torso, P.lean));
  const want = [9 + dip * 2, -1.5];
  const s = add(sh, rot(-O.top * 0.35, 1.5, P.lean));
  const dx = want[0] - s[0];
  const dy = want[1] - s[1];
  P.arms = [P.arms[0], [lerp(-0.04, Math.atan2(dx, dy), dip), lerp(0.84, clamp(Math.hypot(dx, dy) / (O.upper + O.fore), 0.5, 0.99), dip)]];
  P.hands = ['fist', dip > 0.3 ? 'open' : 'fist'];
  P.face = dip > 0.4 ? 'focus' : 'calm';
  P.tilt = -dip * 0.35;
  return P;
}
const PERCH_MS = [0, 300, 420];
function tetherState(o, L) {
  const t = o.t ?? 0;
  if (o.zip) return ['tzip', Math.floor(t / 90) % 4];
  const lv = L.landLv;
  if (o.ground && !o.dash && lv >= 1 && (o.hitAgo ?? 1e9) > 480 && !o.cast && t - L.landAt < PERCH_MS[lv] && Math.abs(o.vx ?? 0) < 3) {
    return ['tperch', (lv - 1) * 6 + Math.min(5, Math.floor(((t - L.landAt) / PERCH_MS[lv]) * 6))];
  }
  return null;
}

const TETHER_C = { id: 'tt', back: tetherBack, front: tetherFront, head: tetherHead, under: tetherUnder, over: tetherOver, state: tetherState };
// In a fight, stamped from sprites like the Sniper. look: { color, warm }.
export function stampTether(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, TETHER_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them.
export function tetherBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, TETHER_C);
  g.restore();
}
