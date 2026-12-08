// Area 5, Larchfall: the parrots of the den on the watchtower (Nov 23, Adrian: they looked cheap; make them feel triple A, add anything).
// What was lacking: no anatomy (ellipses and a triangle: no hooked beak, no bare face, a stub of a tail, wings with no feathers), no light
// (flat colours while everything round them is lit), uneven ink, and a mechanical flap on fixed loops with no takeoff, glide, bank or
// landing. Now: each pose painted once (gradients, every feather of the wing in three rows, the face, the beak) and lit like the people
// (`sunAt` buckets, a warm rim from the low sun on the right, the cool underside), then stamped. A flap in 8 frames (spread going down,
// folded coming up), a glide and a landing flare; perched: idle, head tilt, preening, a squawk, a stretch. Each bird flies its own round
// between two perches on a smooth spline (Catmull-Rom), banking into it, flapping to climb and gliding down, flaring to land; a squawk and
// wing beats when you're near; now and then a feather drifts down from the den. Three colourings, no purple. Every shape, colour, route
// and timing mine, unseen.
import { sprite, stamp } from './heroes.js';
import { sunAt } from './larchfall.js';
import { DECKS, HOUSES, groundAt } from './larchmap.js';
import { HOUSE_Y } from './larchground.js';
import { play } from './audio.js';

const PI = Math.PI;
const TAU = PI * 2;
const INK = '#1a1410';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TOWER = DECKS.find((d) => d.k === 'tower');
// The den (larchfall.js `deck`): its middle and its platform's top.
const CX = TOWER.x + TOWER.w / 2 - 6;
const PY = TOWER.y - 48;

// ---------- Colourings ----------
// back/body/belly the body top to bottom; cov the wing's coverts (tip their edge), sec and prim the flight feathers (base, tip); tail
// (base, tip); head, crown (forehead), face (bare skin) and its lines; beak upper and lower.
const KINDS = [
  // Scarlet: red, gold coverts edged green, blue flight feathers, red tail tipped blue, a pale upper beak.
  { back: '#b8241f', body: '#d6332b', belly: '#c42a24', cov: ['#e9b52e', '#5a9a3e'], sec: ['#2f74bc', '#1f4e8e'], prim: ['#2c66b0', '#16386a'], tail: ['#cc2e28', '#2e6cb6'], band: 0.7, head: '#da3a2e', crown: '#e2452f', face: '#f4ece4', lines: 0, beak: ['#efe4cc', '#2a2420'] },
  // Blue and gold: blue over, gold under, a green forehead, a lined white face, a black throat, a black beak.
  { back: '#2a6fb8', body: '#2f7cc4', belly: '#f0b42e', cov: ['#3384cc', '#2a6fb0'], sec: ['#2a64aa', '#173f74'], prim: ['#245a9c', '#132f5c'], tail: ['#2f7cc4', '#1e4f8a'], head: '#2f7cc4', crown: '#4aa850', face: '#f4f2ee', lines: 1, beak: ['#28231f', '#1a1612'], throat: '#1e1a18' },
  // Green: green, a red forehead, blue flight feathers, a rust tail tipped blue, a dark beak.
  { back: '#3f8a34', body: '#4f9c3e', belly: '#6aae48', cov: ['#56a444', '#3f8a34'], sec: ['#2f74bc', '#1f4e8e'], prim: ['#2c66b0', '#16386a'], tail: ['#a8582e', '#2e6cb6'], band: 0.7, head: '#4f9c3e', crown: '#d2352c', face: '#f2dccf', lines: 1, beak: ['#3a3430', '#26221e'] },
];

// ---------- Painting (once per pose, facing right, then stamped) ----------
const hexRgb = (h) => (h[0] === '#' ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : h.match(/[\d.]+/g).slice(0, 3).map(Number));
const shade = (h, k) => {
  const [r, g, b] = hexRgb(h);
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k + (1 - k) * 18)})`;
};
function lin(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}
// One feather from its base to its tip: a long leaf, base colour to tip colour, an ink edge, the shaft lighter.
function feather(g, bx, by, tx, ty, w, c0, c1, lw = 0.45, band = 0) {
  const dx = tx - bx;
  const dy = ty - by;
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * w * 0.8;
  const ny = (dx / L) * w * 0.8;
  g.beginPath();
  g.moveTo(bx, by);
  g.quadraticCurveTo(bx + dx * 0.5 + nx, by + dy * 0.5 + ny, tx, ty);
  g.quadraticCurveTo(bx + dx * 0.5 - nx, by + dy * 0.5 - ny, bx, by);
  // band: the tip in its own colour from there on, a clean edge (a red to blue blend would pass through purple).
  g.fillStyle = lin(g, bx, by, tx, ty, band ? [[0, c0], [band, shade(c0, 0.85)], [band, c1], [1, shade(c1, 0.8)]] : [[0, c0], [1, c1]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.2)';
  g.lineWidth = 0.3;
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(bx + dx * 0.85, by + dy * 0.85);
  g.stroke();
}
const dir = (a) => [Math.cos(a), Math.sin(a)];
// The trailing side of a wing's bone pointing along angle a: the perpendicular that points back (or down when it points straight back).
function trail(a) {
  let n = [-Math.sin(a), Math.cos(a)];
  if (n[0] > 0.05 || (Math.abs(n[0]) <= 0.05 && n[1] < 0)) n = [-n[0], -n[1]];
  return n;
}
// A smooth closed outline through points (midpoint quadratics), filled and inked.
function blob(g, P) {
  const n = P.length;
  g.beginPath();
  const m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
  const s0 = m(n - 1);
  g.moveTo(s0[0], s0[1]);
  for (let i = 0; i < n; i++) {
    const q = m(i);
    g.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]);
  }
  g.closePath();
}
// A wing from the shoulder: e its lift (-1 down, 1 up), sp its spread (0 folded along the back, 1 open), far the one behind the body.
// One broad shape (leading edge, the hand to its tip, back along the primaries' and secondaries' tips), filled from the coverts' colour at
// the shoulder through the secondaries' to the primaries' at the tip, inked once round; inside it the feathers as soft rows, each its own
// shade with a fine dark parting, the coverts over the arm with a scalloped edge, the leading edge in the light.
function wing(g, C, e, sp, far) {
  const k = far ? 0.8 : 1;
  const dim = far ? 0.6 : 1;
  const col = (c, m = 1) => shade(c, dim * m);
  const S = far ? [0.4, -2.8] : [1.6, -2];
  const a1 = Math.atan2(-e, -0.45 - 0.55 * (1 - Math.abs(e)));
  const L1 = 6.8 * k * (0.8 + 0.2 * sp);
  const W = [S[0] + Math.cos(a1) * L1, S[1] + Math.sin(a1) * L1];
  const back = e >= 0 ? -PI + 0.18 : PI - 0.18;
  const a2 = a1 * sp + back * (1 - sp);
  const L2 = (6.5 + 5.5 * sp) * k;
  const T = [W[0] + Math.cos(a2) * L2, W[1] + Math.sin(a2) * L2];
  const t1 = trail(a1);
  const t2 = trail(a2);
  const d2 = dir(a2);
  const prim = [];
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    const b = [W[0] + (T[0] - W[0]) * (0.7 - u * 0.62), W[1] + (T[1] - W[1]) * (0.7 - u * 0.62)];
    const v = [d2[0] * (1 - u * 0.6) + t2[0] * (0.25 + u * 0.8) * (0.45 + 0.55 * sp), d2[1] * (1 - u * 0.6) + t2[1] * (0.25 + u * 0.8) * (0.45 + 0.55 * sp)];
    const vl = Math.hypot(v[0], v[1]) || 1;
    const len = (8.8 - u * 2.6) * (0.72 + 0.28 * sp) * k;
    prim.push([b, [b[0] + (v[0] / vl) * len, b[1] + (v[1] / vl) * len]]);
  }
  const sec = [];
  for (let i = 0; i < 6; i++) {
    const u = 1 - i / 5;
    const b = [S[0] + (W[0] - S[0]) * (0.1 + u * 0.9), S[1] + (W[1] - S[1]) * (0.1 + u * 0.9)];
    const v = [t1[0] - Math.cos(a1) * 0.3, t1[1] - Math.sin(a1) * 0.3];
    const vl = Math.hypot(v[0], v[1]) || 1;
    const len = (6.2 - (1 - u) * 1.4) * (0.7 + 0.3 * sp) * k;
    sec.push([b, [b[0] + (v[0] / vl) * len, b[1] + (v[1] / vl) * len]]);
  }
  // The outline: shoulder, along the arm's leading edge, the hand to the tip, back along the tips.
  const lead = [S[0] - t1[0] * 1.6, S[1] - t1[1] * 1.6];
  const wrist = [W[0] - t1[0] * 1.1, W[1] - t1[1] * 1.1];
  const outline = [lead, wrist, ...prim.map(([, q]) => q), ...sec.map(([, q]) => q), [S[0] + t1[0] * 1.5, S[1] + t1[1] * 1.5]];
  blob(g, outline);
  g.fillStyle = lin(g, S[0], S[1], T[0], T[1], [[0, col(C.sec[0])], [0.45, col(C.prim[0])], [1, col(C.prim[1])]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.6;
  g.stroke();
  g.save();
  blob(g, outline);
  g.clip();
  // The feathers inside, outer primaries last so they lie over the inner ones; each a soft shade, a fine parting, a lit edge.
  const rows = [...sec.map((f, i) => [f, C.sec, 1.9, 0.92 + (i % 2) * 0.1]), ...prim.slice().reverse().map((f, i) => [f, C.prim, 1.6, 0.9 + (i % 2) * 0.12])];
  for (const [[b, q], [c0, c1], w, m] of rows) {
    const dx = q[0] - b[0];
    const dy = q[1] - b[1];
    const L = Math.hypot(dx, dy) || 1;
    const nx = (-dy / L) * w;
    const ny = (dx / L) * w;
    g.beginPath();
    g.moveTo(b[0] + nx, b[1] + ny);
    g.quadraticCurveTo(b[0] + dx * 0.6 + nx * 1.1, b[1] + dy * 0.6 + ny * 1.1, q[0], q[1]);
    g.quadraticCurveTo(b[0] + dx * 0.6 - nx * 1.1, b[1] + dy * 0.6 - ny * 1.1, b[0] - nx, b[1] - ny);
    g.closePath();
    g.fillStyle = lin(g, b[0], b[1], q[0], q[1], [[0, col(c0, m)], [1, col(c1, m)]]);
    g.fill();
    g.strokeStyle = 'rgba(16,10,8,.38)';
    g.lineWidth = 0.32;
    g.stroke();
    g.strokeStyle = far ? 'rgba(255,240,220,.06)' : 'rgba(255,240,220,.18)';
    g.lineWidth = 0.3;
    g.beginPath();
    g.moveTo(b[0] + nx * 0.5, b[1] + ny * 0.5);
    g.lineTo(b[0] + dx * 0.8 + nx * 0.4, b[1] + dy * 0.8 + ny * 0.4);
    g.stroke();
  }
  // The coverts: a rounded band over the arm, a scallop of small feathers along its edge.
  const cw = 3.8 * k;
  const band = [lead, wrist, [W[0] + t1[0] * cw * 0.6, W[1] + t1[1] * cw * 0.6], [(S[0] + W[0]) / 2 + t1[0] * cw * 1.05, (S[1] + W[1]) / 2 + t1[1] * cw * 1.05], [S[0] + t1[0] * cw, S[1] + t1[1] * cw]];
  blob(g, band);
  g.fillStyle = lin(g, S[0] - t1[0] * 2, S[1] - t1[1] * 2, S[0] + t1[0] * cw, S[1] + t1[1] * cw, [[0, col(C.cov[0], 1.08)], [1, col(C.cov[0], 0.85)]]);
  g.fill();
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const x = band[4][0] + (band[2][0] - band[4][0]) * u + t1[0] * Math.sin(u * PI) * cw * 0.12;
    const y = band[4][1] + (band[2][1] - band[4][1]) * u + t1[1] * Math.sin(u * PI) * cw * 0.12;
    g.beginPath();
    g.ellipse(x, y, 1.4 * k, 1 * k, a1, 0, TAU);
    g.fillStyle = col(C.cov[1]);
    g.fill();
    g.strokeStyle = 'rgba(16,10,8,.35)';
    g.lineWidth = 0.28;
    g.stroke();
  }
  g.restore();
  // The leading edge catches the light.
  g.strokeStyle = far ? 'rgba(255,230,190,.1)' : 'rgba(255,236,200,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(lead[0] + t1[0] * 0.5, lead[1] + t1[1] * 0.5);
  g.quadraticCurveTo((S[0] + W[0]) / 2 - t1[0] * 1.4, (S[1] + W[1]) / 2 - t1[1] * 1.4, wrist[0] + t1[0] * 0.4, wrist[1] + t1[1] * 0.4);
  g.stroke();
}
// A wing folded at rest along the back (in the body's frame, head to the right): coverts at the shoulder, secondaries, then the primaries
// running back over the tail to a point, every row's edge notched; one outline.
function foldedWing(g, C) {
  const out = [[5, -3.2], [0, -5], [-6, -4.4], [-12, -2.2], [-16.5, 0.4], [-11, 1.8], [-4, 2.6], [2.2, 1.6], [4.6, -0.6]];
  blob(g, out);
  g.fillStyle = lin(g, 5, 0, -16, 0, [[0, C.cov[0]], [0.3, C.sec[0]], [0.65, C.prim[0]], [1, C.prim[1]]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.6;
  g.stroke();
  g.save();
  blob(g, out);
  g.clip();
  // The rows: primaries' tips stepping back, secondaries' edges, the coverts' scallops.
  g.strokeStyle = 'rgba(16,10,8,.4)';
  g.lineWidth = 0.35;
  for (let i = 0; i < 5; i++) {
    const x = -6 - i * 2.2;
    g.beginPath();
    g.moveTo(x + 4, -3.8 + i * 0.5);
    g.quadraticCurveTo(x, -1 + i * 0.3, x - 1.4, 1.6 - i * 0.2);
    g.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const x = 2 - i * 2.4;
    g.beginPath();
    g.moveTo(x + 1.4, -3.6);
    g.quadraticCurveTo(x - 0.6, -0.6, x - 1.6, 2.2);
    g.stroke();
  }
  g.fillStyle = shade(C.cov[0], 1.06);
  g.beginPath();
  g.ellipse(2.4, -2.2, 3.6, 2.6, -0.3, 0, TAU);
  g.fill();
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(4 - i * 2, -0.2 + i * 0.1, 1.3, 1, 0.3, 0, TAU);
    g.fillStyle = C.cov[1];
    g.fill();
    g.strokeStyle = 'rgba(16,10,8,.35)';
    g.lineWidth = 0.28;
    g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(255,236,200,.45)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(4.4, -3.4);
  g.quadraticCurveTo(-1, -5.4, -8, -4.4);
  g.stroke();
}
// The tail from the vent: two long middle feathers and shorter ones each side; droop bends it down, fan spreads it.
function tail(g, C, droop, fan, len = 1) {
  const V = [-5.8, 1.4];
  const parts = [[-2, 0.7], [2, 0.7], [-1, 0.86], [1, 0.86], [0, 1]];
  for (const [i, l] of parts) {
    const a = PI + 0.12 + droop + i * (0.045 + fan * 0.12);
    const L = 18 * l * len;
    feather(g, V[0], V[1], V[0] + Math.cos(a) * L, V[1] + Math.sin(a) * L, 2.6, i ? shade(C.tail[0], 0.86) : C.tail[0], C.tail[1], 0.4, C.band ?? 0);
  }
}
// The body, a teardrop from chest (right) to vent, dark back to pale belly.
function bodyShape(g, C) {
  g.beginPath();
  g.moveTo(7.4, -1.2);
  g.bezierCurveTo(7.4, -5.6, 0.5, -5.9, -4.6, -3.1);
  g.bezierCurveTo(-7.8, -1.6, -7.8, 1.8, -4.8, 2.8);
  g.bezierCurveTo(-0.5, 5.2, 7.4, 4.2, 7.4, -1.2);
  g.closePath();
  g.fillStyle = lin(g, 0, -5.6, 0, 4.6, [[0, C.back], [0.45, C.body], [1, C.belly]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.6;
  g.stroke();
  // Breast feathers: a few soft scallops.
  g.strokeStyle = 'rgba(20,10,6,.18)';
  g.lineWidth = 0.4;
  for (const [x, y] of [[4.5, 0.4], [2.4, 1.8], [5.4, 2.2], [0.4, 2.8]]) {
    g.beginPath();
    g.arc(x, y, 1.2, 0.3, PI - 0.3);
    g.stroke();
  }
}
// The head at hx, hy (facing right): skull, forehead, bare face with its lines, the eye with its pale ring, the hooked beak (open: a squawk).
function head(g, C, hx, hy, open = 0) {
  if (C.throat) {
    g.beginPath();
    g.ellipse(hx + 1.2, hy + 3.2, 2.2, 1.3, 0.3, 0, TAU);
    g.fillStyle = C.throat;
    g.fill();
  }
  g.beginPath();
  g.arc(hx, hy, 3.9, 0, TAU);
  g.fillStyle = lin(g, hx + 2, hy - 4, hx - 2, hy + 4, [[0, shade(C.head, 1.08)], [0.5, C.head], [1, shade(C.head, 0.7)]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.6;
  g.stroke();
  g.beginPath();
  g.ellipse(hx + 1.2, hy - 2.6, 2.6, 1.4, -0.3, 0, TAU);
  g.fillStyle = C.crown;
  g.fill();
  // The bare face round the eye.
  g.beginPath();
  g.ellipse(hx + 1.3, hy + 0.3, 2.4, 1.9, 0.15, 0, TAU);
  g.fillStyle = C.face;
  g.fill();
  if (C.lines) {
    g.strokeStyle = 'rgba(30,26,22,.65)';
    g.lineWidth = 0.28;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(hx - 0.4 + i * 0.6, hy + 1.2 + i * 0.25);
      g.lineTo(hx + 1.8 + i * 0.6, hy + 1.6 + i * 0.25);
      g.stroke();
    }
  }
  g.beginPath();
  g.arc(hx + 1.4, hy - 0.2, 1.05, 0, TAU);
  g.fillStyle = '#e8d48a';
  g.fill();
  g.beginPath();
  g.arc(hx + 1.5, hy - 0.2, 0.6, 0, TAU);
  g.fillStyle = '#120c08';
  g.fill();
  g.beginPath();
  g.arc(hx + 1.75, hy - 0.5, 0.22, 0, TAU);
  g.fillStyle = '#fff';
  g.fill();
  // The beak: a deep hooked upper over a dark lower; open, the lower swings down and the mouth shows.
  const bx = hx + 2.9;
  const by = hy - 1.4;
  if (open) {
    g.save();
    g.translate(bx - 0.3, by + 2.9);
    g.rotate(0.45 * open);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(2.2, 0.4, 2.7, 1.2);
    g.quadraticCurveTo(1.6, 2.2, -0.3, 1.2);
    g.closePath();
    g.fillStyle = C.beak[1];
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.4;
    g.stroke();
    g.restore();
    g.beginPath();
    g.moveTo(bx - 0.2, by + 2.9);
    g.lineTo(bx + 2.6, by + 3.2);
    g.lineTo(bx + 1.4, by + 4.6 * open + 3.1);
    g.closePath();
    g.fillStyle = '#3a1414';
    g.fill();
  } else {
    g.beginPath();
    g.moveTo(bx - 0.3, by + 2.9);
    g.quadraticCurveTo(bx + 1.8, by + 3.4, bx + 2.6, by + 3.5);
    g.quadraticCurveTo(bx + 1.6, by + 4.8, bx - 0.6, by + 3.9);
    g.closePath();
    g.fillStyle = C.beak[1];
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.4;
    g.stroke();
  }
  g.beginPath();
  g.moveTo(bx - 0.2, by);
  g.bezierCurveTo(bx + 3.2, by - 0.9, bx + 4.9, by + 2.4, bx + 3.4, by + 4.7);
  g.lineTo(bx + 2.6, by + 3.4);
  g.bezierCurveTo(bx + 2.3, by + 2.5, bx + 1.2, by + 2.6, bx - 0.3, by + 2.9);
  g.closePath();
  g.fillStyle = lin(g, bx, by, bx + 3, by + 4.6, [[0, C.beak[0]], [1, shade(C.beak[0], 0.72)]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.5;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(bx + 0.4, by + 0.2);
  g.quadraticCurveTo(bx + 2.6, by - 0.2, bx + 3.4, by + 1.8);
  g.stroke();
}
// The feet: grey, two toes forward and two back round a perch (or tucked up, or hanging to land).
function feet(g, x, y, how) {
  g.strokeStyle = '#4a4a50';
  g.lineCap = 'round';
  if (how === 'hang') {
    g.lineWidth = 0.9;
    for (const d of [0, 1.4]) {
      g.beginPath();
      g.moveTo(x + d, y);
      g.lineTo(x + d + 1.4, y + 4);
      g.lineTo(x + d + 3, y + 4.6);
      g.stroke();
    }
  } else {
    g.lineWidth = 1;
    for (const d of [-0.8, 0.8]) {
      g.beginPath();
      g.moveTo(x + d, y - 2.6);
      g.lineTo(x + d, y);
      g.stroke();
    }
    g.fillStyle = '#5a5a62';
    for (const [dx, rx] of [[2.2, 1.6], [-1.9, 1.3]]) {
      g.beginPath();
      g.ellipse(x + dx, y + 0.5, rx, 0.9, 0, 0, TAU);
      g.fill();
    }
  }
  g.lineCap = 'butt';
}
// A flying pose: e lift, sp spread, fan the tail, legs down to land.
function paintFlying(g, C, e, sp, fan, land) {
  wing(g, C, e, sp, true);
  tail(g, C, land ? 0.35 : 0.08, fan);
  if (land) feet(g, -0.5, 3.6, 'hang');
  bodyShape(g, C);
  head(g, C, 8.2, -3.2);
  wing(g, C, e, sp, false);
}
// A perched pose (origin the feet on the perch): the body upright, wings folded along it, the tail hanging; the head by `pose`.
const UP = -1.12;
function paintPerched(g, C, pose) {
  g.save();
  g.translate(-0.4, -8.2);
  g.rotate(UP);
  tail(g, C, -0.05, pose === 'stretch' ? 0.5 : 0, 1.05);
  g.save();
  g.scale(1, 1.3);
  bodyShape(g, C);
  g.restore();
  if (pose !== 'stretch') foldedWing(g, C);
  g.restore();
  // The stretch: one wing up and open over the back.
  if (pose === 'stretch') {
    g.save();
    g.translate(-1.8, -12.6);
    g.rotate(0.35);
    wing(g, C, 0.95, 0.9, false);
    g.restore();
  }
  feet(g, 0, 0, 'perch');
  // The head on the neck at the top of the body: level, tilted, turned back to preen, or squawking.
  if (pose === 'preen') {
    g.save();
    g.translate(-1.6, -13.8);
    g.scale(-1, 1);
    g.rotate(0.6);
    head(g, C, 0, 0);
    g.restore();
  } else {
    g.save();
    g.translate(2.4, -17.2);
    if (pose === 'tilt') g.rotate(-0.45);
    if (pose === 'squawk') g.rotate(-0.2);
    head(g, C, 0, 0, pose === 'squawk' ? 1 : 0);
    g.restore();
  }
}
// Light, as the people get it: blue in shade, a warm rim on the sun's side (right, whichever way the bird faces), the underside cooler.
function light(g, box, tint) {
  g.globalCompositeOperation = 'source-atop';
  const [x0, y0, w, h] = box;
  g.fillStyle = lin(g, x0 + w, 0, x0 + w * 0.45, 0, [[0, 'rgba(255,196,120,.38)'], [1, 'rgba(255,196,120,0)']]);
  g.fillRect(x0, y0, w, h);
  g.fillStyle = lin(g, 0, y0 + h, 0, y0 + h * 0.4, [[0, 'rgba(24,30,70,.3)'], [1, 'rgba(24,30,70,0)']]);
  g.fillRect(x0, y0, w, h);
  const s = tint / 3;
  if (s < 0.98) {
    g.fillStyle = `rgba(36,48,104,${(0.4 * (1 - s)).toFixed(3)})`;
    g.fillRect(x0, y0, w, h);
  }
  if (s > 0.02) {
    g.fillStyle = `rgba(255,170,90,${(0.07 * s).toFixed(3)})`;
    g.fillRect(x0, y0, w, h);
  }
  g.globalCompositeOperation = 'source-over';
}
const FLY_BOX = [-34, -26, 64, 50];
const PERCH_BOX = [-20, -30, 36, 54];
// pose: 'f0'..'f7' (the flap), 'glide', 'flare'; or 'p-idle', 'p-tilt', 'p-preen', 'p-squawk', 'p-stretch'.
function birdSprite(ci, pose, f, tint) {
  const perched = pose[0] === 'p';
  const box = perched ? PERCH_BOX : FLY_BOX;
  // The box is mirrored for a bird facing left, so the light lands on the world's right either way.
  const wbox = f > 0 ? box : [-(box[0] + box[2]), box[1], box[2], box[3]];
  return sprite(`parrot|${ci}|${pose}|${f}|${tint}`, wbox, (g) => {
    const C = KINDS[ci];
    g.save();
    g.scale(f, 1);
    if (perched) paintPerched(g, C, pose.slice(2));
    else if (pose === 'glide') paintFlying(g, C, 0.42, 1, 0.3, false);
    else if (pose === 'flare') paintFlying(g, C, 0.92, 1, 1, true);
    else {
      const ph = +pose.slice(1) / 8;
      paintFlying(g, C, Math.cos(ph * TAU), 0.725 + 0.275 * Math.sin(ph * TAU), 0.1, false);
    }
    g.restore();
    light(g, wbox, tint);
  });
}

// ---------- Where they go ----------
// Hessa's roof (larchfall.js `layoutOf` and `roofY`, the same sums): its ridge, and the top of her chimney.
const HESSA = (() => {
  const h = HOUSES.find((q) => q.name === 'hessa');
  const top = (groundAt(h.x + h.w / 2) ?? 170) + HOUSE_Y - h.floors[0];
  const rl = h.x - 22;
  const rr = h.x + h.w + 22;
  const rh = Math.min(135, h.w * 0.56);
  const ridge = Math.max(0, rr - rl - rh * 2.1);
  const cx = (rl + rr) / 2;
  const cxm = h.x + h.w * h.chim;
  const d = Math.max(0, cxm - (cx + ridge / 2));
  return { ridge: [cx - 4, top - rh - 1.5], chim: [cxm, top - rh * (1 - Math.min(1, d / ((rr - rl - ridge) / 2))) - 38] };
})();
// Perches (feet): the perch's two ends, the den's tuft, the platform's end, the nest's edge, the tower's rail, Hessa's ridge and chimney.
// One bird to a perch, so none lands on another.
const SPOT = {
  perchL: [CX - 40, PY - 27.4],
  perchR: [CX + 40, PY - 27.4],
  tuft: [CX + 3, PY - 41],
  platL: [TOWER.x - 8, PY],
  nest: [TOWER.x + TOWER.w + 2, PY],
  ridge: HESSA.ridge,
  chim: HESSA.chim,
  rail: [TOWER.x - 2, TOWER.y - 24],
};
// Each bird: its colouring, its two perches, how long it sits, the far points of its round (out over the gorge, the yard, up high).
const BIRDS = [
  { ci: 0, a: 'perchL', b: 'platL', sit: [7.5, 5.2], via: [[CX - 150, PY - 90], [CX - 300, PY - 20], [CX - 120, PY + 30]], off: 0 },
  { ci: 0, a: 'perchR', b: 'nest', sit: [6.4, 8.8], via: [[CX + 120, PY - 100], [CX + 260, PY - 30], [CX + 90, PY + 10]], off: 3.1 },
  { ci: 1, a: 'tuft', b: 'ridge', sit: [9.5, 6.5], via: [[CX - 30, PY - 150], [CX - 230, PY - 120], [CX - 200, PY - 40]], off: 7.7 },
  { ci: 2, a: 'chim', b: 'rail', sit: [5.6, 4.2], via: [[CX - 260, PY - 160], [CX - 420, PY - 60], [CX - 250, PY + 50], [CX - 100, PY - 80]], off: 12.4 },
];
// A Catmull-Rom curve through the points (ends repeated), its length measured, read by distance so the speed is even.
function spline(P) {
  const pts = [P[0], ...P, P[P.length - 1]];
  const at = (u) => {
    const n = P.length - 1;
    const s = clamp(u, 0, 1) * n;
    const i = Math.min(n - 1, Math.floor(s));
    const t = s - i;
    const [p0, p1, p2, p3] = [pts[i], pts[i + 1], pts[i + 2], pts[i + 3]];
    const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
  };
  const N = 120;
  const cum = [0];
  let prev = at(0);
  for (let k = 1; k <= N; k++) {
    const q = at(k / N);
    cum.push(cum[k - 1] + Math.hypot(q[0] - prev[0], q[1] - prev[1]));
    prev = q;
  }
  const len = cum[N];
  const byDist = (d) => {
    const D = clamp(d, 0, len);
    let k = 1;
    while (k < N && cum[k] < D) k++;
    const u = (k - 1 + (D - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1])) / N;
    return at(u);
  };
  return { len, byDist };
}
const SPEED = 105;
// Body centre over the feet when it lands or takes off.
const LIFT = 9;
for (const B of BIRDS) {
  const A = SPOT[B.a];
  const Bp = SPOT[B.b];
  const out = (p, q) => {
    const d = Math.sign(q[0] - p[0]) || 1;
    return [p[0] + d * 26, p[1] - LIFT - 30];
  };
  const go = [[A[0], A[1] - LIFT], out(A, B.via[0]), ...B.via, out(Bp, B.via[B.via.length - 1]), [Bp[0], Bp[1] - LIFT]];
  const back = [[Bp[0], Bp[1] - LIFT], out(Bp, B.via[B.via.length - 1]), ...B.via.slice().reverse().map(([x, y]) => [x + 40, y - 20]), out(A, B.via[0]), [A[0], A[1] - LIFT]];
  B.legs = [spline(go), spline(back)];
  B.T = [B.sit[0], B.legs[0].len / SPEED, B.sit[1], B.legs[1].len / SPEED];
  B.cycle = B.T.reduce((a, b) => a + b, 0);
  B.f = 1;
}
// Where a bird is at time t (s): perched at a spot (and for how long), or flying a leg (and how far along).
function stateOf(B, t) {
  let u = (((t + B.off) % B.cycle) + B.cycle) % B.cycle;
  for (let i = 0; i < 4; i++) {
    if (u < B.T[i]) {
      if (i % 2 === 0) return { perch: i === 0 ? B.a : B.b, u: u / B.T[i], dur: B.T[i] };
      const leg = B.legs[(i - 1) / 2];
      return { leg, d: u * SPEED, left: (B.T[i] - u) * SPEED, i };
    }
    u -= B.T[i];
  }
  return { perch: B.a, u: 0, dur: B.T[0] };
}
// What a sitting bird does over its stay.
function perchPose(u, i) {
  const q = (u + i * 0.13) % 1;
  if (q > 0.18 && q < 0.3) return 'tilt';
  if (q > 0.42 && q < 0.58) return 'preen';
  if (q > 0.68 && q < 0.73) return 'squawk';
  if (q > 0.84 && q < 0.9) return 'stretch';
  return 'idle';
}
// Perched birds face out from the den; the ridge sitter faces the tower.
const FACE = { perchL: -1, perchR: 1, tuft: 1, platL: -1, nest: 1, ridge: 1, chim: 1, rail: -1 };

const LAST = new Map();
let feathers = [];
let nextFeather = 0;
// Down knocked loose when a bird takes off or lands: small tufts in its colours, thrown out and falling, gone in under a second.
let puffs = [];
const puff = (now, x, y, C, n) => {
  for (let k = 0; k < n; k++) {
    const a = PI + (k / (n - 1 || 1)) * PI + (Math.random() - 0.5) * 0.5;
    puffs.push({ t: now, x, y, vx: Math.cos(a) * (18 + Math.random() * 16), vy: Math.sin(a) * 12 - 6, r: 0.9 + Math.random() * 0.8, c: k % 2 ? C.belly : C.body });
  }
};
// Where in its beat a gliding bird holds its wings: up and spread, between the flap's frames 1 and 2 (the 'glide' pose is drawn there).
const GLIDE_PH = 0.18;
const frac = (v) => v - Math.floor(v);
export function drawParrots(g, l, r, now, you) {
  if (CX + 520 < l || CX - 560 > r) return;
  const t = now / 1000;
  const near = you && !you.out && Math.abs(you.x - CX) < 520 && you.y < 260;
  for (const [i, B] of BIRDS.entries()) {
    const dt = clamp((now - (B.at ?? now)) / 1000, 0, 0.1);
    B.at = now;
    const st = stateOf(B, t);
    let key;
    let x;
    let y;
    let rot = 0;
    if (st.perch) {
      const [px, py] = SPOT[st.perch];
      const pose = perchPose(st.u, i);
      let f = FACE[st.perch];
      if (pose === 'tilt' || (st.u > 0.6 && st.u < 0.66)) f = -f;
      B.f = f;
      x = px;
      y = py - (pose === 'idle' ? Math.max(0, Math.sin(now / 700 + i)) * 0.4 : 0);
      key = birdSprite(B.ci, 'p-' + pose, f, Math.round(sunAt(px, py - 10) * 3));
      // A contact shadow on what it stands on.
      g.fillStyle = 'rgba(10,8,14,.25)';
      g.beginPath();
      g.ellipse(px - 1, py + 0.6, 5, 1.1, 0, 0, TAU);
      g.fill();
      const was = LAST.get(i);
      if (near && pose === 'squawk' && was !== 'squawk') play('squawk');
      // Just landed: down off the feet.
      if (was === 'fly' && st.u * st.dur < 0.3) puff(now, px, py - 4, KINDS[B.ci], 5);
      LAST.set(i, pose);
      Object.assign(B, { rot: 0, gl: false, held: false });
    } else {
      const { leg, d, left } = st;
      const p = leg.byDist(d);
      // The heading over a longer stretch, so a kink in the curve can't flick the pose.
      const q = leg.byDist(d + 14);
      const vx = q[0] - p[0];
      const vy = q[1] - p[1];
      if (Math.abs(vx) > 1.5) B.f = vx > 0 ? 1 : -1;
      const f = B.f;
      const climb = Math.atan2(vy, Math.abs(vx) + 1e-6);
      let aim = f * clamp(climb, -0.7, 0.7) * 0.55;
      const takeoff = d < 60;
      // Glide once the way runs down, flap again once it levels: two thresholds, so it doesn't flicker between them.
      const slope = vy / (Math.abs(vx) + 1);
      if (takeoff || left < 90 || slope < 0.04) B.gl = false;
      else if (slope > 0.2) B.gl = true;
      // The beat is the bird's own: into a glide it runs on until the wings come up and spread, then holds; out of it, it picks up there.
      const was0 = B.ph ?? i * 0.37;
      let ph = was0;
      if (!(B.gl && B.held)) ph += dt / (takeoff ? 0.16 : 0.23);
      if (B.gl && !B.held && Math.floor(was0 - GLIDE_PH) !== Math.floor(ph - GLIDE_PH)) {
        ph = Math.floor(ph - GLIDE_PH) + GLIDE_PH;
        B.held = true;
      }
      if (!B.gl) B.held = false;
      // Now and then a feather comes loose on the downstroke.
      if (Math.floor(ph) !== Math.floor(was0) && Math.random() < 0.05) {
        const C = KINDS[B.ci];
        feathers.push({ t: now, x: p[0], y0: p[1] + 2, c: [C.prim[0], C.tail[0], C.cov[0]][Math.floor(Math.random() * 3)] });
      }
      B.ph = ph;
      let pose;
      if (left < 34) {
        pose = 'flare';
        aim *= 0.3;
      } else pose = B.held ? 'glide' : 'f' + (Math.floor(frac(ph) * 8) % 8);
      // The bob follows the beat, so it doesn't jump when the wings hold.
      p[1] -= Math.sin(frac(ph) * TAU) * 1.3;
      B.rot = (B.rot ?? aim) + (aim - (B.rot ?? aim)) * Math.min(1, dt * 7);
      rot = B.rot;
      x = p[0];
      y = p[1];
      key = birdSprite(B.ci, pose, f, Math.round(sunAt(x, y) * 3));
      const was = LAST.get(i);
      if (was && was !== 'fly' && d < 40) {
        if (near) play(Math.abs(you.x - x) < 300 ? 'flap' : 'squawk');
        // Just took off: down off the perch it left.
        const [sx, sy] = SPOT[st.i === 1 ? B.a : B.b];
        puff(now, sx, sy - 4, KINDS[B.ci], 6);
      }
      LAST.set(i, 'fly');
    }
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    stamp(g, key);
    g.restore();
  }
  // One looks out of the den's left hole now and then, clipped to the hole.
  const peek = clamp(Math.sin(now / 1900) * 3 - 1, 0, 1);
  if (peek > 0) {
    g.save();
    g.beginPath();
    g.ellipse(CX - 13, PY - 12, 6.2, 5.6, 0, 0, TAU);
    g.clip();
    stamp(g, birdSprite(2, Math.sin(now / 900) > 0.6 ? 'p-tilt' : 'p-idle', -1, Math.round(sunAt(CX, PY) * 3)), CX - 10.6, PY + 5.2 + (1 - peek) * 9);
    g.restore();
  }
  // Now and then a feather drifts down from the den, rocking, to the ground under the tower.
  if (now > nextFeather) {
    nextFeather = now + 6000 + ((now * 13) % 5000);
    const ci = Math.floor((now / 7) % 3);
    feathers.push({ t: now, x: CX - 10 + ((now * 7) % 40), y0: PY, c: [KINDS[ci].prim[0], KINDS[ci].tail[0], KINDS[ci].cov[0]][Math.floor((now / 3) % 3)] });
  }
  feathers = feathers.filter((F) => now - F.t < 9000);
  for (const F of feathers) {
    const k = (now - F.t) / 1000;
    // Over the gorge there's no ground: it drifts on down and fades.
    const ground = F.ground ??= groundAt(F.x) ?? 1e4;
    const y = Math.min(ground - 1, F.y0 + k * 22);
    const x = F.x + Math.sin(k * 1.9) * 9 - k * 4;
    const a = Math.sin(k * 1.9 + 0.8) * 0.9;
    g.save();
    g.translate(x, y);
    g.rotate(y >= ground - 1 ? 1.4 : a);
    g.globalAlpha = clamp((9 - k) / 1.5, 0, 1);
    g.beginPath();
    g.moveTo(0, -3.4);
    g.quadraticCurveTo(1.6, -0.5, 0, 3.4);
    g.quadraticCurveTo(-1.6, -0.5, 0, -3.4);
    g.fillStyle = F.c;
    g.fill();
    g.strokeStyle = 'rgba(26,20,16,.6)';
    g.lineWidth = 0.35;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)';
    g.beginPath();
    g.moveTo(0, -3);
    g.lineTo(0, 3.2);
    g.stroke();
    g.restore();
  }
  puffs = puffs.filter((P) => now - P.t < 900);
  for (const P of puffs) {
    const k = (now - P.t) / 1000;
    g.globalAlpha = clamp(1 - k / 0.9, 0, 1) * 0.85;
    g.fillStyle = P.c;
    g.beginPath();
    g.arc(P.x + P.vx * k * (1 - k * 0.5), P.y + P.vy * k + 30 * k * k, P.r * (1 + k * 0.6), 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
// One pose stamped at x, y (films or a sheet can use it): ci the colouring, pose as birdSprite takes it, f facing.
export function drawParrotPose(g, ci, pose, f, x, y, tint = 3) {
  stamp(g, birdSprite(ci, pose, f, tint), x, y);
}
