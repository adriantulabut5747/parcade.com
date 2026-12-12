// Shifter, version 2 (Dec 12, Adrian: the pink starfish "doesnt feel like it belonged to the game"; of three ways to fit him in he asked
// to try this one, "starfish on the shared kit", side by side with a shapeshifting human). Still the pink starfish, now on the Sniper's
// body like the rest of the cast: the shared ink limbs, hands and shoes, the shared face with two eyes. His head is a chubby five-pointed
// star with nubs along each point, his body pink with the same nubs. Gear like the others wear: a dark diver's harness across the chest,
// a belt in his team's colour (his one team thing) with Shrink's flask clipped on at the hip. Every shape, colour and number here is
// mine, unseen. Dec 12 (Adrian: the revamped heroes "look so cheap", add gear like backpacks for personality; of three sketches the
// shell sailor went ahead): a big spiral seashell worn as a backpack on leather straps, a blue knit sailor cap with a gold pin on the
// head's top point. Shapes and colours mine.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, lerp, inked, limb, hand, shoe, drawFace, stampSniper, sniperBody } from './sniper.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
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
const PINK = ['#ffd9e2', '#ff93b0', '#e8608a', '#b23460'];
const NUB = '#ffd3de';
const DEEP = 'rgba(150,24,66,';
const HARNESS = ['#6b4428', '#3f2716'];
const SHELL = ['#fff4dc', '#f3c58a', '#c77b46', '#a3592e'];
const CAP = ['#3d74a6', '#2f5f8a'];
const BRASS = ['#ffe6a0', '#d9a441', '#8a5a1c'];
const DEG = Math.PI / 180;

// A star with round tips and soft valleys round (cx, cy): arms [deg, length, tip radius], valley the radius between them.
function starPath(g, cx, cy, arms, valley) {
  const n = arms.length;
  for (let i = 0; i < n; i++) {
    const [ad, l, r] = arms[i];
    const [bd, bl, br] = arms[(i + 1) % n];
    const a = ad * DEG;
    let b = bd * DEG;
    while (b <= a) b += TAU;
    const tx = cx + Math.cos(a) * (l - r);
    const ty = cy + Math.sin(a) * (l - r);
    if (i === 0) g.moveTo(tx + Math.cos(a - Math.PI / 2) * r, ty + Math.sin(a - Math.PI / 2) * r);
    g.arc(tx, ty, r, a - Math.PI / 2, a + Math.PI / 2);
    const m = (a + b) / 2;
    const vx = cx + Math.cos(m) * valley;
    const vy = cy + Math.sin(m) * valley;
    const px = tx + Math.cos(a + Math.PI / 2) * r;
    const py = ty + Math.sin(a + Math.PI / 2) * r;
    const ux = cx + Math.cos(b) * (bl - br) + Math.cos(b - Math.PI / 2) * br;
    const uy = cy + Math.sin(b) * (bl - br) + Math.sin(b - Math.PI / 2) * br;
    g.bezierCurveTo(lerp(px, vx, 0.7), lerp(py, vy, 0.7), lerp(ux, vx, 0.7), lerp(uy, vy, 0.7), ux, uy);
  }
  g.closePath();
}
// Nubs down a point from d0 out to its tip, smaller toward the end.
function nubs(g, cx, cy, deg, d0, l, step, r0) {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  for (let d = d0; d < l - 2.4; d += step) {
    const r = r0 * (1 - ((d - d0) / (l - d0)) * 0.45);
    ell(g, DEEP + '.32)', cx + c * d + 0.3, cy + s * d + 0.45, r * 1.1, r * 1.1);
    ell(g, NUB, cx + c * d, cy + s * d, r, r);
  }
}

// The knit cap rolled onto the head's top point, a gold pin on the roll.
function cap(g, rx, ry) {
  g.save();
  g.translate(-rx * 0.22, -ry * 1.02);
  g.rotate(-0.2);
  g.scale(1.12, 1.12);
  inked(g, CAP[1], () => {
    g.moveTo(-6, 2);
    g.quadraticCurveTo(-6.4, -6, 0, -6.6);
    g.quadraticCurveTo(6.4, -6, 6, 2);
    g.closePath();
  }, 1.3);
  // Ribs of the knit and a light on the crown.
  for (let k = -4.5; k <= 4.5; k += 1.5) curve(g, 'rgba(0,0,0,.25)', 0.4, k, -4.8, k * 1.05, -1, k * 1.1, 1.6);
  curve(g, 'rgba(255,255,255,.25)', 0.9, -3.6, -3.4, -2, -5.4, 0.6, -5.8);
  inked(g, CAP[0], () => g.roundRect(-6.6, 0.2, 13.2, 3, 1.2), 1.1);
  curve(g, 'rgba(255,255,255,.22)', 0.6, -5.6, 1.1, 0, 0.8, 5.6, 1.1);
  inked(g, GOLD, () => g.arc(3.2, 1.7, 1, 0, TAU), 0.5);
  ell(g, '#fff6c8', 2.9, 1.4, 0.35, 0.3);
  g.restore();
}
// The seashell pack on his back, in the torso's frame: a spiral whorl, ridges along the lip, a shine.
function shell(g, T) {
  const x = -O.bot - 4.4;
  const y = -T * 0.52;
  g.save();
  g.translate(-O.bot - 2, y);
  g.scale(1.4, 1.4);
  g.translate(O.bot + 2, -y);
  const f = g.createRadialGradient(x + 1, y - 2, 1, x, y, 10);
  f.addColorStop(0, SHELL[0]);
  f.addColorStop(0.6, SHELL[1]);
  f.addColorStop(1, SHELL[2]);
  inked(g, f, () => {
    g.moveTo(x + 4, y - 9);
    g.quadraticCurveTo(x - 8, y - 11, x - 8.4, y);
    g.quadraticCurveTo(x - 8, y + 9.4, x + 3.6, y + 8.4);
    g.quadraticCurveTo(x + 6.4, y, x + 4, y - 9);
    g.closePath();
  }, 1.4);
  g.strokeStyle = SHELL[3];
  g.lineWidth = 0.9;
  g.beginPath();
  for (let a = 0; a < 3.4 * Math.PI; a += 0.2) {
    const rr = 7.4 - a * 0.62;
    g.lineTo(x - 1.6 + Math.cos(a + 2.6) * rr, y + Math.sin(a + 2.6) * rr);
  }
  g.stroke();
  for (const k of [-6, -2, 2, 6]) curve(g, 'rgba(163,89,46,.55)', 0.6, x + 3.4, y + k * 1.2, x + 1, y + k, x - 2, y + k * 0.7);
  ell(g, 'rgba(255,255,255,.6)', x - 4, y - 5, 1.4, 0.8, -0.6);
  if (WARM) ell(g, WARMC + '.22)', x, y + 6, 6, 2.4);
  g.restore();
}

// ---------- Head ----------
// The head's five points: one up and a little back, one up the front, one at the chin, one at the nape, one back.
function headArms(rx) {
  return [[-100, rx * 1.42, rx * 0.34], [-28, rx * 1.36, rx * 0.34], [44, rx * 1.16, rx * 0.36], [128, rx * 1.18, rx * 0.36], [196, rx * 1.38, rx * 0.34]];
}
function head(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const A = headArms(rx);
  const path = () => starPath(g, 0, 0, A, rx * 0.98);
  g.beginPath();
  path();
  const f = g.createRadialGradient(rx * 0.25, -ry * 0.2, 0, 0, 0, rx * 1.45);
  PINK.forEach((c, i) => f.addColorStop(i / 3, c));
  g.fillStyle = f;
  g.fill();
  g.save();
  g.beginPath();
  path();
  g.clip();
  for (const [d, l] of A) nubs(g, 0, 0, d, rx * 0.86, l, 2.6, 0.95);
  // Shade under the jaw, a blush on the cheek, the lava's warmth.
  ell(g, DEEP + '.2)', -rx * 0.1, ry * 1.0, rx * 1.0, ry * 0.34);
  ell(g, 'rgba(255,90,120,.22)', rx * 0.66, ry * 0.66, rx * 0.2, ry * 0.12);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.8, ry * 0.24);
  // Light along the top-back edge.
  curve(g, 'rgba(255,245,248,.55)', 1.4, rx * 0.1, -ry * 1.05, -rx * 0.6, -ry * 0.82, -rx * 1.05, -ry * 0.2);
  g.restore();
  g.beginPath();
  path();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.lineJoin = 'round';
  g.stroke();
  drawFace(g, face, blink, look, false);
  cap(g, rx, ry);
}

// ---------- Body ----------
// In the torso's frame (hip at 0, up the torso -y, facing +x): a soft pink body, round at the bottom.
function bodyPath(g, T) {
  g.moveTo(-O.bot - 0.4, 2);
  g.quadraticCurveTo(-O.bot - 0.6, -T * 0.55, -O.top - 1.6, -T + 0.4);
  g.quadraticCurveTo(0, -T - 2.4, O.top + 1.8, -T + 0.4);
  g.quadraticCurveTo(O.bot + 1.8, -T * 0.5, O.bot + 0.8, 1.6);
  g.quadraticCurveTo(0, 4.4, -O.bot - 0.4, 2);
  g.closePath();
}
function torso(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  shell(g, T);
  const f = g.createLinearGradient(O.bot, -T, -O.bot, 2);
  f.addColorStop(0, PINK[1]);
  f.addColorStop(0.6, PINK[2]);
  f.addColorStop(1, PINK[3]);
  inked(g, f, () => bodyPath(g, T), 1.7);
  g.save();
  g.beginPath();
  bodyPath(g, T);
  g.clip();
  for (const [x, y] of [[2.6, -T + 3], [4.2, -T + 7], [0.4, -T + 6], [-2.6, -T + 4], [2.2, -5.4], [-1.8, -8.6]]) {
    ell(g, DEEP + '.3)', x + 0.3, y + 0.4, 0.85, 0.85);
    ell(g, NUB, x, y, 0.75, 0.75);
  }
  ell(g, DEEP + '.25)', -O.bot + 0.6, -T * 0.45, 2.6, T * 0.8);
  if (WARM) ell(g, WARMC + '.24)', 2, 2, 8, 2.4);
  // The shell's leather straps: one from the near shoulder down across, one over the far shoulder, a brass ring where they meet.
  g.lineCap = 'butt';
  for (const [x0, y0, x1, y1] of [[O.top + 1.2, -T + 0.2, -O.bot + 0.6, -3], [-O.top + 0.4, -T - 0.4, O.bot - 0.6, -4]]) {
    for (const [c, w] of [[INK, 3.4], [HARNESS[0], 2.2]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
  }
  g.restore();
  inked(g, BRASS[1], () => g.arc(1.2, -T * 0.55, 1.5, 0, TAU), 0.9);
  ell(g, BRASS[0], 0.8, -T * 0.55 - 0.5, 0.5, 0.4);
  // The belt in his colour with a gold buckle.
  inked(g, SCARF, () => {
    g.moveTo(-O.bot - 0.6, -4);
    g.quadraticCurveTo(0, -4.6, O.bot + 1.2, -4.2);
    g.lineTo(O.bot + 1.4, -1.2);
    g.quadraticCurveTo(0, -0.6, -O.bot - 0.8, -1);
    g.closePath();
  }, 1.3);
  curve(g, 'rgba(0,0,0,.28)', 0.7, -O.bot, -2, 0, -2.6, O.bot + 1, -2.2);
  inked(g, GOLD, () => g.roundRect(O.bot - 2.6, -4.8, 3, 4.2, 0.8), 0.9);
  ell(g, SCARF_DARK, O.bot - 1.1, -2.7, 0.6, 1);
  // Shrink's flask clipped on at the back of the hip.
  g.save();
  g.translate(-O.bot + 1.6, -0.6);
  g.rotate(-0.15);
  inked(g, '#b88a4a', () => g.roundRect(-0.9, -0.6, 1.8, 1.4, 0.4), 0.7);
  inked(g, 'rgba(150,250,220,.95)', () => {
    g.moveTo(-0.9, 0.8);
    g.quadraticCurveTo(-2.8, 2.2, -2.4, 4.6);
    g.quadraticCurveTo(0, 6.2, 2.4, 4.6);
    g.quadraticCurveTo(2.8, 2.2, 0.9, 0.8);
    g.closePath();
  }, 0.8);
  ell(g, '#2ec4a6', 0, 4.2, 1.8, 1.1);
  g.restore();
  g.restore();
}
function leg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, O.limbW, [r.hips[i], L.j, L.e], near);
  shoe(g, L.e, P.feet[i].ang || 0, near);
}
function arm(g, S, A, near, shape) {
  limb(g, O.limbW, [S, A.j, A.e], near);
  hand(g, A.e, O.handR * (near ? 1 : 0.94), shape, Math.atan2(A.e[1] - A.j[1], A.e[0] - A.j[0]), near);
}
function back(g, P, r) {
  const hs = P.hands || [];
  arm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  leg(g, P, r, 1);
  leg(g, P, r, 0);
  torso(g, P, r);
}
function front(g, r, shape) {
  arm(g, r.nS, r.nearArm, true, shape);
}

const SHF_C = { id: 'sf', back, front, head };
// In a fight, stamped from sprites like the Sniper. look: { color, warm }.
export function stampShifter(g, o, look, gun) {
  stampSniper(g, o, { ...look, cape: 'none' }, gun, SHF_C);
}
// Portraits and films.
export function shifterBody(g, o, bob, swing, air, look, reach, gun, draw) {
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, SHF_C);
}
