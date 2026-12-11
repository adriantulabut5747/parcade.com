// Area 13's train (Dec 9, Adrian: like Area 1's train, roofless cars, cargo cars, every car its own and decorated, making sense): the
// freight Parcademy hauls behind the Boss's coaches, and the engine at the front; the oncoming train on the far line. station.js draws
// the coaches and calls these for the rest. Every car is drawn in the world's units, its left end at 0, its tops where clockmap.js
// CAR_TOPS has them (`ROOF + dy`), the rails at BED. The couplers and buffers are all at one height, as on any line. Mine, all of it.
import { canvas, glow, vgrad, hgrad, seeded } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { INKD, TAU, ell, poly, seg, box, panel, rivet, contact, wear } from './clockwh.js';
import { BED, ROOF, TRAIN, CAR_TOPS, ONCOMING } from './clockmap.js';

const BK = ROOM_BACK;
const FR = ROOM_FRONT;
const W = TRAIN.car;
const SOLE = ROOF + 122;
const mix = (a, b, u) => a + (b - a) * u;
const h2 = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const CREAMS = '#e2d6b8';
const GOLD = '#b08a3e';

const CACHE = new Map();
function baked(key, bx, q, paint) {
  let e = CACHE.get(key);
  if (e?.q === q) return e;
  const c = canvas(Math.max(1, Math.ceil(bx[2] * q)), Math.max(1, Math.ceil(bx[3] * q)));
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(-bx[0], -bx[1]);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  paint(g);
  e = { c, box: bx, q };
  CACHE.set(key, e);
  return e;
}
const put = (g, e, x = 0, y = 0) => g.drawImage(e.c, e.box[0] + x, e.box[1] + y, e.box[2], e.box[3]);
const CAR_BOX = [-24, ROOF - 70, W + 48, BED - ROOF + 80];
// The motor car's waist: black above, his oxblood below.
const gy0Top = (roofT) => roofT + 26;

// ---------- Shared pieces ----------
// A top seen back to front (every floor here is one), its lit front crest.
function topFace(g, x0, x1, y, c, lit = 0.5, ramp = 0) {
  const ya = y;
  const yb = y + ramp;
  poly(g, c, [[x0, ya + BK], [x1, yb + BK], [x1, yb + FR], [x0, ya + FR]]);
  g.save();
  g.beginPath();
  g.moveTo(x0, ya + BK);
  g.lineTo(x1, yb + BK);
  g.lineTo(x1, yb + FR);
  g.lineTo(x0, ya + FR);
  g.closePath();
  g.clip();
  const lo = Math.min(ya, yb);
  g.fillStyle = vgrad(g, lo + BK, Math.max(ya, yb) + FR, [[0, 'rgba(0,0,0,.4)'], [0.55, 'rgba(0,0,0,.06)'], [1, 'rgba(255,240,215,.1)']]);
  g.fillRect(x0, lo + BK, x1 - x0, Math.abs(yb - ya) + FR - BK);
  g.restore();
  seg(g, `rgba(255,238,210,${lit})`, 1.4, [[x0 + 1, ya + FR - 0.4], [x1 - 1, yb + FR - 0.4]]);
}
// The steel underframe every wagon stands on: the solebar, its rivets, the buffer beams, the truss under the middle.
function underframe(g, x0 = 0, x1 = W, truss = true) {
  if (truss) {
    const pts = [[x0 + 96, SOLE + 14], [x0 + 150, SOLE + 27], [x1 - 150, SOLE + 27], [x1 - 96, SOLE + 14]];
    seg(g, INKD, 3.6, pts);
    seg(g, '#2c3036', 1.8, pts);
    for (const x of [x0 + 150, x1 - 150]) seg(g, '#2c3036', 2.4, [[x, SOLE + 13], [x, SOLE + 27]]);
  }
  panel(g, x0, SOLE, x1 - x0, 14, '#25272b', 2, 0.6);
  for (let x = x0 + 10; x < x1 - 6; x += 23) rivet(g, x, SOLE + 7, 1.05);
  // Stencilled lettering on the solebar is just two cream ticks and a panel, worn.
  box(g, 'rgba(226,214,184,.35)', x0 + 20, SOLE + 4, 30, 6, 1);
  for (const [x, d] of [[x0, -1], [x1, 1]]) panel(g, d < 0 ? x - 7 : x + 1, SOLE - 4, 6, 22, '#6e2219', 1.4, 0.8);
}
// A crate: planked, battened at the ends, a brace across, Parcademy's mark stencilled, its top's boards.
function crate(g, x0, x1, top, foot, seed, tone = '#97754a') {
  const r = seeded(seed);
  const y0 = top + FR;
  const h = foot - y0;
  panel(g, x0, y0, x1 - x0, h, tone, 2, 0.8);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, h);
  g.clip();
  for (let y = y0 + 9 + r() * 3; y < foot - 3; y += 10 + r() * 3) seg(g, 'rgba(40,24,10,.5)', 1, [[x0, y], [x1, y]]);
  for (let i = 0; i < (x1 - x0) / 9; i++) ell(g, r() < 0.5 ? 'rgba(60,36,14,.22)' : 'rgba(255,230,180,.08)', x0 + r() * (x1 - x0), y0 + r() * h, 3 + r() * 9, 0.8 + r() * 1.4);
  g.restore();
  // The battens up each end and the brace.
  for (const x of [x0 + 1, x1 - 9]) panel(g, x, y0 + 1, 8, h - 2, '#7a5c36', 1, 0.7);
  seg(g, INKD, 5, [[x0 + 9, foot - 4], [x1 - 9, y0 + 4]]);
  seg(g, '#80603a', 3.2, [[x0 + 9, foot - 4], [x1 - 9, y0 + 4]]);
  for (const [x, y] of [[x0 + 5, y0 + 5], [x1 - 5, y0 + 5], [x0 + 5, foot - 5], [x1 - 5, foot - 5]]) rivet(g, x, y, 1);
  // Stencils: Parcademy's mark (a laurel round a point) and the up arrows, black, half worn off.
  const cx = (x0 + x1) / 2 + 6;
  const cy = y0 + h * 0.42;
  if (h > 34 && x1 - x0 > 50) {
    g.strokeStyle = 'rgba(20,14,10,.62)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(cx, cy, 8, 0.3, Math.PI - 0.3);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 8, Math.PI + 0.5, TAU - 0.5);
    g.stroke();
    poly(g, 'rgba(20,14,10,.62)', [[cx, cy - 5], [cx + 3, cy + 3], [cx - 3, cy + 3]]);
    for (const d of [-14, 14]) seg(g, 'rgba(20,14,10,.5)', 1.6, [[cx + d * 1.6, cy + 6], [cx + d * 1.6, cy - 4], [cx + d * 1.6 - 3, cy - 1], [cx + d * 1.6, cy - 4], [cx + d * 1.6 + 3, cy - 1]]);
  }
  // Its top: the lid's boards, a lit front edge.
  topFace(g, x0, x1, top, '#a8845a', 0.42);
  for (let x = x0 + 14; x < x1 - 4; x += 14 + r() * 4) seg(g, 'rgba(50,30,12,.4)', 1, [[x, top + BK + 1], [x - 1, top + FR - 1]]);
}
// A ratchet strap from a top corner down to the solebar: dark canvas, a buckle.
function strap(g, pts) {
  seg(g, INKD, 4.2, pts);
  seg(g, '#3a3a2e', 2.6, pts);
  const [a, b] = pts.slice(-2);
  const m = [mix(a[0], b[0], 0.55), mix(a[1], b[1], 0.55)];
  box(g, INKD, m[0] - 3.5, m[1] - 2.5, 7, 5, 1);
  box(g, '#8a8a84', m[0] - 2.5, m[1] - 1.5, 5, 3, 1);
}
// A chain in links, from a to b, sagging.
function chain(g, a, b, sag = 6) {
  const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = mix(a[0], b[0], u);
    const y = mix(a[1], b[1], u) + Math.sin(u * Math.PI) * sag;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ell(g, INKD, x, y, i % 2 ? 3.2 : 2.2, i % 2 ? 1.6 : 2.2, ang);
    ell(g, i % 2 ? '#7a7c80' : '#5e6064', x, y, i % 2 ? 2.2 : 1.3, i % 2 ? 0.8 : 1.3, ang);
  }
}
// A ladder: two stiles and rungs.
function ladder(g, x, y0, y1, w = 12) {
  for (const dx of [0, w]) {
    seg(g, INKD, 3, [[x + dx, y0], [x + dx, y1]]);
    seg(g, '#4a4e54', 1.5, [[x + dx, y0], [x + dx, y1]]);
  }
  for (let y = y0 + 6; y < y1 - 2; y += 11) {
    seg(g, INKD, 2.6, [[x, y], [x + w, y]]);
    seg(g, '#6a6e74', 1.2, [[x, y - 0.4], [x + w, y - 0.4]]);
  }
}
// Rust and grime running down from an edge.
function streaks(g, x0, x1, y0, y1, r, c = 'rgba(120,58,26,.22)', n = 12) {
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0);
    const len = (y1 - y0) * (0.25 + r() * 0.7);
    g.fillStyle = vgrad(g, y0, y0 + len, [[0, c], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x, y0, 1.5 + r() * 3, len);
  }
}

// ---------- 7: the flat wagon (crates lashed at both ends, the deck low between) ----------
function flat(g) {
  const T = CAR_TOPS.flat;
  const D = ROOF + T[1][2];
  // The stakes standing in their pockets at the back edge (behind the load).
  for (const x of [8, 120, 318, 440]) {
    seg(g, INKD, 4.4, [[x, D + BK + 2], [x, D - 46]]);
    seg(g, '#3c3e42', 2.6, [[x, D + BK + 2], [x, D - 46]]);
  }
  underframe(g);
  // The deck: planks running the length, their ends on the front, scuffed.
  topFace(g, 0, W, D, '#6e5234', 0.5);
  const r = seeded(71);
  for (let y = D + BK + 4; y < D + FR - 2; y += 4.6) seg(g, 'rgba(36,22,10,.38)', 0.8, [[1, y], [W - 1, y]]);
  for (let i = 0; i < 9; i++) ell(g, 'rgba(20,12,6,.25)', r() * W, D + BK + r() * (FR - BK), 8 + r() * 20, 1.4);
  panel(g, 0, D + FR, W, SOLE - D - FR + 2, '#4a3420', 1.4, 0.6);
  for (let x = 6; x < W; x += 9 + r() * 3) seg(g, 'rgba(20,10,4,.45)', 0.8, [[x, D + FR + 1], [x, SOLE + 1]]);
  // The stake pockets on the solebar.
  for (let x = 8; x < W; x += 56) box(g, '#141518', x - 3, SOLE + 1, 6, 9, 1);
  // The load: a big crate under a tarp on the left; on the right a low one and a stack of two.
  const left = T[0];
  crate(g, left[0], left[0] + left[1], ROOF + left[2], D + FR, 3);
  const lo = T[2];
  const hi = T[3];
  crate(g, lo[0], lo[0] + lo[1], ROOF + lo[2], D + FR, 5, '#8e6c44');
  crate(g, hi[0], hi[0] + hi[1], ROOF + lo[2] + 2, D + FR, 7, '#9a7a4e');
  crate(g, hi[0] + 2, hi[0] + hi[1] - 2, ROOF + hi[2], ROOF + lo[2] + 2 + FR, 9, '#a0805a');
  // The tarp: olive canvas thrown over the big crate's right half, falling down its front in folds, roped.
  const tx0 = left[0] + 46;
  const tx1 = left[0] + left[1] + 6;
  const ty = ROOF + left[2];
  poly(g, INKD, [[tx0 - 2, ty + BK - 1], [tx1 + 1, ty + BK - 1], [tx1 + 4, D + FR - 8], [tx1 - 20, D + FR - 2], [tx0 + 30, D + FR - 16], [tx0 + 8, ty + FR + 26]]);
  poly(g, '#4a5034', [[tx0, ty + BK], [tx1, ty + BK], [tx1 + 2, D + FR - 9], [tx1 - 20, D + FR - 4], [tx0 + 30, D + FR - 17], [tx0 + 9, ty + FR + 24]]);
  g.fillStyle = vgrad(g, ty, D + FR, [[0, 'rgba(255,240,200,.14)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.beginPath();
  g.moveTo(tx0, ty + BK);
  g.lineTo(tx1, ty + BK);
  g.lineTo(tx1 + 2, D + FR - 9);
  g.lineTo(tx1 - 20, D + FR - 4);
  g.lineTo(tx0 + 30, D + FR - 17);
  g.lineTo(tx0 + 9, ty + FR + 24);
  g.closePath();
  g.fill();
  for (const [a, b] of [[[tx0 + 18, ty + FR + 2], [tx0 + 26, D + FR - 16]], [[tx0 + 40, ty + FR], [tx0 + 44, D + FR - 10]], [[tx1 - 10, ty + FR], [tx1 - 14, D + FR - 5]]]) seg(g, 'rgba(20,24,12,.45)', 2, [a, b]);
  seg(g, 'rgba(255,240,200,.2)', 1, [[tx0 + 2, ty + FR - 1], [tx1 - 2, ty + FR - 1]]);
  // The ropes round it and the straps down to the pockets.
  for (const x of [tx0 + 22, tx1 - 12]) seg(g, '#8a7a56', 1.6, [[x, ty + BK + 1], [x + 2, D + FR - 4]]);
  strap(g, [[left[0] + 8, ty + FR + 2], [left[0] - 2, SOLE + 2]]);
  strap(g, [[hi[0] + hi[1] - 6, ROOF + hi[2] + FR + 2], [W + 2, SOLE + 2]]);
  strap(g, [[lo[0] + 6, ROOF + lo[2] + FR + 2], [lo[0] - 12, SOLE + 2]]);
  // On the open deck: a coil of rope, a loose chain, two chocks, a lamp left lit.
  const cx = 168;
  for (let k = 0; k < 4; k++) ell(g, k % 2 ? '#7a6a48' : '#5e5036', cx, D - 2 - k * 2.2, 15 - k, 5 - k * 0.3);
  ell(g, '#2a2216', cx, D - 9, 5, 1.6);
  chain(g, [200, D + 2], [262, D + 5], 1.5);
  for (const x of [236, 290]) poly(g, '#5a4024', [[x, D + 4], [x + 12, D + 4], [x + 10, D - 4], [x + 2, D - 4]]);
  box(g, INKD, 280, D - 15, 9, 13, 2);
  box(g, '#3a3c40', 281, D - 14, 7, 11, 1.5);
  box(g, '#ffd890', 282.5, D - 11, 4, 6, 1);
  contact(g, 168, D + 2, 34, 0.6);
}

// ---------- The crate loads among the coaches (Dec 9, Adrian: five room cars in a row were boring; crate loads tied together, as on
// Area 1's train). Flat wagons like car 7's, each load end to end to the tops clockmap.js CAR_TOPS gives; dark, no lit rooms. Mine. ----------
const DECK = ROOF + 108;
const TONES = ['#97754a', '#8a6a42', '#a0805a', '#8e7048', '#9c7a50'];
// The wagon: stakes behind the load, the underframe, the planked deck and its front, the stake pockets.
function crateDeck(g, seed) {
  for (const x of [8, 442]) {
    seg(g, INKD, 4.4, [[x, DECK + BK + 2], [x, DECK - 40]]);
    seg(g, '#3c3e42', 2.6, [[x, DECK + BK + 2], [x, DECK - 40]]);
  }
  underframe(g);
  topFace(g, 0, W, DECK, '#6e5234', 0.5);
  const r = seeded(seed);
  for (let y = DECK + BK + 4; y < DECK + FR - 2; y += 4.6) seg(g, 'rgba(36,22,10,.38)', 0.8, [[1, y], [W - 1, y]]);
  panel(g, 0, DECK + FR, W, SOLE - DECK - FR + 2, '#4a3420', 1.4, 0.6);
  for (let x = 6; x < W; x += 9 + r() * 3) seg(g, 'rgba(20,10,4,.45)', 0.8, [[x, DECK + FR + 1], [x, SOLE + 1]]);
  for (let x = 8; x < W; x += 56) box(g, '#141518', x - 3, SOLE + 1, 6, 9, 1);
}
// A load up to `top`: one crate, or one stacked on another when it stands tall; the upper a hair narrower.
function pile(g, x0, x1, top, seed, i) {
  const foot = DECK + FR;
  if (DECK - top > 70) {
    const mid = top + Math.round((DECK - top) * (0.46 + (i % 2) * 0.08));
    crate(g, x0, x1, mid, foot, seed, TONES[i % TONES.length]);
    crate(g, x0 + 4, x1 - 4, top, mid + FR, seed + 7, TONES[(i + 2) % TONES.length]);
  } else crate(g, x0, x1, top, foot, seed, TONES[i % TONES.length]);
}
// An olive tarp thrown over a load, falling down its front in folds, roped across; its top is the load's top.
// /rate, Dec 9 (the first cut read as flat green slabs with ruled sides): cloth now. Its shoulders round over the load's top corners,
// it hangs two thirds down the front, its hem pulled up where each rope holds it and drooping between, the crates showing under it;
// each bay between two ropes bellies out (lighter in its middle), creases fan from the ropes.
function tarp(g, x0, x1, top, seed) {
  const r = seeded(seed);
  const foot = DECK + FR;
  const y0 = top + BK;
  const yf = top + FR;
  const low = yf + (foot - yf) * 0.64;
  const ropes = [x0 + 22, (x0 + x1) / 2 + (r() - 0.5) * 18, x1 - 22];
  // The hem, right to left: up at the corners and at each rope, down between.
  const hem = [[x1 + 3, low - 6]];
  for (let i = ropes.length - 1; i >= 0; i--) {
    hem.push([ropes[i], low - 12 - r() * 3]);
    const next = i > 0 ? ropes[i - 1] : x0 - 3;
    if (i > 0) hem.push([(ropes[i] + next) / 2 + (r() - 0.5) * 10, low + 4 + r() * 7]);
  }
  hem.push([x0 - 3, low - 4]);
  const shape = (h) => {
    h.beginPath();
    h.moveTo(x0 + 6, y0);
    h.lineTo(x1 - 6, y0);
    h.quadraticCurveTo(x1 + 3, y0 + 1, x1 + 3, yf + 8);
    h.lineTo(hem[0][0], hem[0][1]);
    // The hem in soft scallops through its points.
    for (let i = 1; i < hem.length; i++) {
      const [ax, ay] = hem[i - 1];
      const [bx, by] = hem[i];
      h.quadraticCurveTo((ax + bx) / 2, Math.max(ay, by) + 3, bx, by);
    }
    h.lineTo(x0 - 3, yf + 8);
    h.quadraticCurveTo(x0 - 3, y0 + 1, x0 + 6, y0);
    h.closePath();
  };
  shape(g);
  g.fillStyle = '#4a5034';
  g.fill();
  g.save();
  shape(g);
  g.clip();
  // Each bay bellies out between its ropes: lighter in its middle, darker into the ropes.
  const edges = [x0 - 3, ...ropes, x1 + 3];
  for (let i = 0; i < edges.length - 1; i++) {
    const [a, b] = [edges[i], edges[i + 1]];
    g.fillStyle = hgrad(g, a, b, [[0, 'rgba(10,14,6,.32)'], [0.45, 'rgba(255,246,210,.07)'], [1, 'rgba(10,14,6,.3)']]);
    g.fillRect(a, yf, b - a, foot - yf);
  }
  g.fillStyle = vgrad(g, yf, low + 10, [[0, 'rgba(255,240,200,.1)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.34)']]);
  g.fillRect(x0 - 4, yf, x1 - x0 + 8, low + 12 - yf);
  // Its top face, a shade lighter, the light along its front shoulder.
  g.fillStyle = vgrad(g, y0, yf + 3, [[0, '#4c5436'], [1, '#5c6644']]);
  g.fillRect(x0 - 4, y0, x1 - x0 + 8, yf + 3 - y0);
  // Creases: fanning down from each rope, and a droop between two.
  for (const x of ropes)
    for (const d of [-1, 1]) {
      const pts = [[x + d * 3, yf + 4], [x + d * (10 + r() * 8), low - 6 - r() * 8]];
      seg(g, 'rgba(18,22,10,.4)', 1.6, pts);
      seg(g, 'rgba(255,246,210,.06)', 1, pts.map(([px, py]) => [px + d * 2, py]));
    }
  for (let i = 0; i < ropes.length - 1; i++) {
    const m = (ropes[i] + ropes[i + 1]) / 2;
    g.strokeStyle = 'rgba(18,22,10,.34)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(ropes[i] + 8, low - 18);
    g.quadraticCurveTo(m, low - 4, ropes[i + 1] - 8, low - 18);
    g.stroke();
  }
  g.restore();
  shape(g);
  g.strokeStyle = INKD;
  g.lineWidth = 2;
  g.stroke();
  // The lit edge along its front shoulder.
  g.strokeStyle = 'rgba(255,240,200,.22)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x0 + 4, yf - 0.5);
  g.quadraticCurveTo((x0 + x1) / 2, yf + 1, x1 - 4, yf - 0.5);
  g.stroke();
  // The ropes: over the top, down the front pulling the hem up, on to the stake pockets.
  for (const x of ropes) {
    const pts = [[x - 2, y0 + 1], [x, yf + 2], [x + 1, low - 12], [x + 4, foot - 2]];
    seg(g, INKD, 3, pts);
    seg(g, '#8a7a56', 1.6, pts);
  }
}
// Three crates chained into one load, the middle one tallest; straps from its top down to the solebar.
function lashed(g) {
  const T = CAR_TOPS.lashed;
  crateDeck(g, 31);
  T.forEach(([x, w, dy], i) => pile(g, x + 2, x + w - 2, ROOF + dy, 41 + i * 3, i));
  // The chain binding all three: round the front at the low crates' middle height, hooked at the stakes.
  const cy = DECK - 26;
  chain(g, [6, cy], [W / 2, cy + 2], 3);
  chain(g, [W / 2, cy + 2], [W - 6, cy], 3);
  const [, mw, mdy] = T[1];
  strap(g, [[T[1][0] + 10, ROOF + mdy + FR + 2], [T[1][0] - 26, SOLE + 2]]);
  strap(g, [[T[1][0] + mw - 10, ROOF + mdy + FR + 2], [T[1][0] + mw + 30, SOLE + 2]]);
}
// Crates stacked into steps: up to the third, down to the fourth; a strap over each step.
function stack(g) {
  const T = CAR_TOPS.stack;
  crateDeck(g, 37);
  T.forEach(([x, w, dy], i) => pile(g, x + 2, x + w - 2, ROOF + dy, 51 + i * 3, i + 1));
  for (let i = 0; i < T.length - 1; i++) {
    const [a, b] = [T[i], T[i + 1]];
    const hi = a[2] < b[2] ? a : b;
    const lo = hi === a ? b : a;
    const ex = hi === a ? a[0] + a[1] - 8 : b[0] + 8;
    const lx = lo === a ? a[0] + a[1] - 30 : b[0] + 30;
    strap(g, [[ex, ROOF + hi[2] + FR + 2], [lx, ROOF + lo[2] + FR + 6]]);
  }
  strap(g, [[T[0][0] + 8, ROOF + T[0][2] + FR + 2], [-2, SOLE + 2]]);
  strap(g, [[W - 8, ROOF + T[3][2] + FR + 2], [W + 2, SOLE + 2]]);
}
// Two long loads under roped tarps, a low crate chained in the dip between.
function bundle(g) {
  const T = CAR_TOPS.bundle;
  crateDeck(g, 43);
  T.forEach(([x, w, dy], i) => pile(g, x + 2, x + w - 2, ROOF + dy, 61 + i * 3, i + 2));
  tarp(g, T[0][0] + 2, T[0][0] + T[0][1] - 2, ROOF + T[0][2], 5);
  tarp(g, T[2][0] + 2, T[2][0] + T[2][1] - 2, ROOF + T[2][2], 9);
  const [x, w, dy] = T[1];
  chain(g, [x - 2, ROOF + dy + FR + 10], [x + w + 2, ROOF + dy + FR + 10], 4);
}

// ---------- 8: the boxcar (planked, braced, its door sealed) ----------
function boxcar(g, blown = false) {
  const y0 = ROOF + CAR_TOPS.box[0][2] + FR;
  const r = seeded(83);
  underframe(g);
  // The planked body.
  const tone = ['#5a2a22', '#542620', '#60302a', '#4e2420'];
  box(g, INKD, -1, y0 - 1, W + 2, SOLE - y0 + 2, 2);
  for (let x = 0; x < W; x += 9) {
    box(g, tone[(r() * tone.length) | 0], x, y0, 9, SOLE - y0);
    seg(g, 'rgba(10,4,2,.6)', 0.9, [[x + 0.4, y0], [x + 0.4, SOLE]]);
  }
  g.fillStyle = vgrad(g, y0, SOLE, [[0, 'rgba(255,220,180,.14)'], [0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.42)']]);
  g.fillRect(0, y0, W, SOLE - y0);
  wear(g, 0, y0, W, SOLE - y0, r, 60);
  streaks(g, 4, W - 4, y0, SOLE, r, 'rgba(14,8,6,.3)', 16);
  // The steel frame on it: corner posts, the posts, a brace in each panel leaning to the door (a Howe truss), the chords.
  const steel = (pts, w = 5) => {
    seg(g, INKD, w + 1.6, pts);
    seg(g, '#2c2628', w, pts);
    seg(g, 'rgba(255,220,190,.14)', 1, pts.map(([x, y]) => [x - 1, y - 0.6]));
  };
  steel([[2, y0 + 3], [W - 2, y0 + 3]], 4);
  steel([[2, SOLE - 3], [W - 2, SOLE - 3]], 4);
  const posts = [4, 62, 118, 166, 284, 332, 388, 446];
  for (const x of posts) steel([[x, y0 + 3], [x, SOLE - 3]], 4);
  for (let i = 0; i < posts.length - 1; i++) {
    const [a, b] = [posts[i], posts[i + 1]];
    if (a === 166) continue;
    const toDoor = a < 166;
    steel(toDoor ? [[a, SOLE - 3], [b, y0 + 3]] : [[a, y0 + 3], [b, SOLE - 3]], 3.4);
  }
  for (const x of posts) for (let y = y0 + 12; y < SOLE - 6; y += 18) rivet(g, x, y, 0.9);
  // The sliding door: its own boards, proud of the side, on its track; the handle, the seal, a padlock.
  const dx0 = 170;
  const dx1 = 280;
  box(g, 'rgba(0,0,0,.45)', dx0 - 3, y0 + 6, dx1 - dx0 + 6, SOLE - y0 - 8, 2);
  panel(g, dx0, y0 + 5, dx1 - dx0, SOLE - y0 - 9, '#5e2c24', 1.5, 0.7);
  for (let x = dx0 + 9; x < dx1; x += 9) seg(g, 'rgba(10,4,2,.55)', 0.9, [[x, y0 + 6], [x, SOLE - 5]]);
  steel([[dx0 + 2, y0 + 8], [dx1 - 2, SOLE - 8]], 3);
  steel([[dx0 + 2, SOLE - 8], [dx1 - 2, y0 + 8]], 3);
  seg(g, INKD, 4, [[dx0 - 12, y0 + 4], [dx1 + 14, y0 + 4]]);
  seg(g, '#5a5e64', 2, [[dx0 - 12, y0 + 3.4], [dx1 + 14, y0 + 3.4]]);
  seg(g, INKD, 4, [[dx0 - 12, SOLE - 2], [dx1 + 14, SOLE - 2]]);
  box(g, INKD, dx1 - 10, mix(y0, SOLE, 0.5) - 12, 6, 24, 2);
  box(g, '#7a7e84', dx1 - 9, mix(y0, SOLE, 0.5) - 11, 4, 22, 1.5);
  box(g, INKD, dx1 - 15, mix(y0, SOLE, 0.5) + 6, 10, 12, 3);
  box(g, '#a88a3e', dx1 - 14, mix(y0, SOLE, 0.5) + 7, 8, 10, 2.5);
  seg(g, '#c84028', 1.6, [[dx1 - 6, mix(y0, SOLE, 0.5) - 4], [dx1 + 2, mix(y0, SOLE, 0.5) + 8]]);
  // Its data panel and Parcademy's mark, stencilled cream, worn.
  box(g, 'rgba(226,214,184,.5)', 22, y0 + 18, 30, 3, 1);
  box(g, 'rgba(226,214,184,.42)', 22, y0 + 25, 22, 3, 1);
  box(g, 'rgba(226,214,184,.38)', 22, y0 + 32, 26, 3, 1);
  g.strokeStyle = 'rgba(226,214,184,.5)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(360, y0 + 44, 13, 0.3, Math.PI - 0.3);
  g.stroke();
  g.beginPath();
  g.arc(360, y0 + 44, 13, Math.PI + 0.45, TAU - 0.45);
  g.stroke();
  poly(g, 'rgba(226,214,184,.55)', [[360, y0 + 36], [365, y0 + 49], [355, y0 + 49]]);
  // The grab irons at the ends, the brake wheel on its staff at the back end.
  for (const x of [12, W - 22]) for (let y = y0 + 20; y < SOLE - 8; y += 14) seg(g, '#8a8e94', 1.4, [[x, y], [x + 10, y]]);
  seg(g, INKD, 3, [[-4, y0 + 6], [-4, ROOF - 6]]);
  ell(g, INKD, -4, ROOF - 8, 9, 3.2);
  ell(g, '#4a4e54', -4, ROOF - 8, 7.6, 2.2);
  // The roof: its sheets' seams across, the running board's planks down the middle, the lit crest.
  topFace(g, 0, W, ROOF + CAR_TOPS.box[0][2], '#3a3432', 0.55);
  const rt = ROOF + CAR_TOPS.box[0][2];
  for (let x = 30; x < W; x += 42) seg(g, 'rgba(255,230,200,.12)', 1.6, [[x, rt + BK + 1], [x - 1, rt + FR - 1]]);
  poly(g, '#5a4a38', [[0, rt - 4], [W, rt - 4], [W, rt + 4], [0, rt + 4]]);
  for (let x = 6; x < W; x += 16) seg(g, 'rgba(20,12,6,.45)', 0.8, [[x, rt - 4], [x, rt + 4]]);
  seg(g, 'rgba(255,236,200,.22)', 1, [[0, rt + 3.6], [W, rt + 3.6]]);
  if (!blown) return;
  // Blown (Dec 9: the gunner's round): the front end torn open, its planks splintered out, scorched round the hole.
  const hx = W - 30;
  const hy = mix(y0, SOLE, 0.38);
  g.fillStyle = hgrad(g, hx - 110, W, [[0, 'rgba(10,6,4,0)'], [0.5, 'rgba(10,6,4,.55)'], [1, 'rgba(10,6,4,.85)']]);
  g.fillRect(hx - 110, y0, W - hx + 110, SOLE - y0);
  const hole = [[W + 2, y0 - 2], [W - 18, y0 + 6], [W - 44, y0 + 2], [W - 52, hy - 8], [W - 38, hy + 4], [W - 58, hy + 20], [W - 30, SOLE - 20], [W + 2, SOLE - 12]];
  poly(g, INKD, hole);
  poly(g, '#0a0604', hole.map(([x, y]) => [x + 2, y]));
  for (let i = 0; i < 9; i++) {
    const y = y0 + 6 + i * ((SOLE - y0 - 20) / 9);
    const x = W - 46 + h2(i, 4) * 20;
    poly(g, '#7a4a34', [[x, y], [x + 16 + h2(i, 5) * 14, y + 2 + h2(i, 6) * 5], [x + 4, y + 5]]);
  }
}

// ---------- 9: the well wagon with the Boss's motor car chained on it ----------
function well(g) {
  // The flat tops in their old order (the ramps left out): an end, the well's floor, boot, roof, bonnet, floor, the other end.
  const T = CAR_TOPS.well.filter((q) => !q[3]);
  const E = ROOF + T[0][2];
  const F = ROOF + T[1][2];
  const r = seeded(91);
  // Dec 10 (Adrian: the ends looked cropped, flat boxes cut off square): each end deck slopes down into the well, its front carried down
  // the slope to the solebar in one piece, and a headstock closes the car's outer end. The tops' ramps are clockmap.js's.
  const A = [CAR_TOPS.well[1][0], CAR_TOPS.well[2][0]];
  const B = [CAR_TOPS.well[7][0], CAR_TOPS.well[8][0]];
  underframe(g, 0, A[1], false);
  underframe(g, B[0], W, false);
  for (const front of [
    [[0, E + FR], [A[0], E + FR], [A[1], F + FR], [A[1], SOLE + 2], [0, SOLE + 2]],
    [[W, E + FR], [B[1], E + FR], [B[0], F + FR], [B[0], SOLE + 2], [W, SOLE + 2]],
  ]) {
    poly(g, INKD, front.map(([x, y]) => [x + (x === 0 ? -1.4 : x === W ? 1.4 : x < W / 2 ? 1.4 : -1.4), y - 1.4]));
    poly(g, '#2e3034', front);
    seg(g, 'rgba(255,238,210,.16)', 1, front.slice(0, 3).map(([x, y]) => [x, y + 1.6]));
    g.fillStyle = vgrad(g, E + FR, SOLE, [[0, 'rgba(255,220,180,.06)'], [1, 'rgba(0,0,0,.35)']]);
    g.beginPath();
    front.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  }
  topFace(g, 0, A[0], E, '#4a4440', 0.45);
  topFace(g, A[0], A[1], E, '#4a4440', 0.45, F - E);
  topFace(g, B[1], W, E, '#4a4440', 0.45);
  topFace(g, B[0], B[1], F, '#4a4440', 0.45, E - F);
  // The headstocks: a steel end plate standing a little proud of the deck, its top rounded, so the car ends in iron, not a cut.
  for (const x of [-3, W - 4]) {
    panel(g, x, E + BK - 3, 7, SOLE - E - BK + 6, '#26282c', 2.5, 0.7);
    seg(g, 'rgba(255,238,210,.2)', 1, [[x + 1.5, E + BK - 1], [x + 1.5, SOLE]]);
  }
  const belly = [[A[1], F + FR], [B[0], F + FR], [B[0], F + FR + 10], [W - 110, BED - 14], [126, BED - 14], [A[1], F + FR + 10]];
  poly(g, INKD, belly.map(([x, y], i) => [x + (i === 0 || i === 5 ? -1.5 : i < 3 ? 1.5 : 0), y + (i > 2 ? 1.5 : -1.5)]));
  poly(g, '#2a2c30', belly);
  g.fillStyle = vgrad(g, F + FR, BED - 14, [[0, 'rgba(255,220,180,.12)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.beginPath();
  belly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  for (let x = A[1] + 10; x < B[0] - 6; x += 22) rivet(g, x, F + FR + 5, 1);
  for (let x = 140; x < W - 120; x += 46) seg(g, 'rgba(0,0,0,.4)', 2, [[x, F + FR + 10], [x, BED - 16]]);
  box(g, 'rgba(226,214,184,.4)', 200, BED - 30, 34, 4, 1);
  // The well's floor between, steel chequer plate.
  topFace(g, A[1], B[0], ROOF + T[1][2], '#3c3a38', 0.4);
  for (let x = A[1] + 4; x < B[0] - 4; x += 7) for (let y = F + BK + 3; y < F + FR - 1; y += 6) seg(g, 'rgba(255,240,220,.08)', 1, [[x, y], [x + 3, y - 1.5]]);
  // The motor car (about 6 m, to the Sniper's 1.8): long black bonnet to the front (the train's way), the tall cabin, the boot; a gold
  // coachline, chrome, wire wheels with white walls.
  const X0 = T[2][0];
  const X1 = T[4][0] + T[4][1];
  const bootT = ROOF + T[2][2] + FR;
  const roofT = ROOF + T[3][2] + FR;
  const bonT = ROOF + T[4][2] + FR;
  const base = F + 2;
  // Dec 9 (/rate): smaller wheels (a 0.8 m wheel to a 6 m car), so the body reads as a car, not a cart on cycle wheels.
  const wy = base - 11;
  const wheel = (x) => {
    ell(g, INKD, x, wy, 12, 12);
    ell(g, '#d8d2c6', x, wy, 10.8, 10.8);
    ell(g, '#141414', x, wy, 8, 8);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      seg(g, 'rgba(200,204,210,.6)', 0.7, [[x, wy], [x + Math.cos(a) * 7.4, wy + Math.sin(a) * 7.4]]);
    }
    ell(g, '#c8ccd2', x, wy, 3, 3);
    ell(g, '#ffffff', x - 1, wy - 1, 1.3, 1.3);
    // Chocks.
    for (const d of [-16, 8]) poly(g, '#6a4a28', [[x + d, base + 1], [x + d + 8, base + 1], [x + d + (d < 0 ? 8 : 0), base - 7]]);
  };
  const rear = X0 + 30;
  const front = X1 - 26;
  const body = [
    [X0 - 2, base - 24], [X0, base - 36], [X0 + 5, bootT - 1], [X0 + T[2][1] - 4, bootT - 3],
    [X0 + T[2][1] + 4, roofT + 4], [X0 + T[2][1] + 10, roofT - 1], [T[4][0] - 10, roofT - 1], [T[4][0] - 2, roofT + 5],
    [T[4][0] + 6, bonT - 2], [X1 - 2, bonT + 1], [X1 + 2, base - 34], [X1 + 4, base - 22], [X0 - 2, base - 22],
  ];
  // Its shadow on the well floor first.
  contact(g, (X0 + X1) / 2, base + 1, X1 - X0 + 10, 0.8);
  // Two-tone: his oxblood body, black wings and roof (painted after).
  poly(g, INKD, body.map(([x, y]) => [x + (x < (X0 + X1) / 2 ? -1.5 : 1.5), y - 1.5]));
  poly(g, '#7a2620', body);
  g.save();
  g.beginPath();
  body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.clip();
  g.fillStyle = vgrad(g, roofT, base - 20, [[0, 'rgba(150,170,200,.3)'], [0.22, 'rgba(60,70,90,.15)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(X0 - 10, roofT - 6, X1 - X0 + 20, base - roofT);
  // The roof and the boot's and bonnet's tops in black, down to the waist.
  g.fillStyle = '#23262b';
  g.fillRect(X0 - 10, roofT - 8, X1 - X0 + 20, gy0Top(roofT) - roofT + 8);
  // The tunnel's lamps catching the roof, the boot's and the bonnet's tops (it was a black shape on a black wagon).
  g.fillStyle = vgrad(g, roofT - 2, roofT + 10, [[0, 'rgba(200,214,236,.42)'], [1, 'rgba(200,214,236,0)']]);
  g.fillRect(X0 - 10, roofT - 2, X1 - X0 + 20, 12);
  for (const t of [bootT, bonT]) {
    g.fillStyle = vgrad(g, t - 2, t + 7, [[0, 'rgba(200,214,236,.36)'], [1, 'rgba(200,214,236,0)']]);
    g.fillRect(X0 - 10, t - 2, X1 - X0 + 20, 9);
  }
  // The long sheen down its flank, the darker sill.
  poly(g, 'rgba(190,206,230,.16)', [[X0 + 4, base - 33], [X1, base - 38], [X1, base - 34], [X0 + 4, base - 29]]);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(X0 - 4, base - 28, X1 - X0 + 10, 6);
  g.restore();
  // The cabin's glass: dark, a warm curtain drawn in the back, the tunnel's light catching it; the pillars between.
  const gy0 = roofT + 4;
  const gy1 = gy0 + 19;
  const ga = X0 + T[2][1] + 12;
  const gb = T[4][0] - 6;
  const glass = [[ga - 4, gy1], [ga + 2, gy0], [gb - 4, gy0], [gb + 2, gy1]];
  poly(g, INKD, glass);
  poly(g, '#1e2630', glass.map(([x, y]) => [x + (x < (ga + gb) / 2 ? 1.2 : -1.2), y + (y === gy0 ? 1.2 : -1.2)]));
  poly(g, 'rgba(130,40,30,.65)', [[ga, gy1 - 1], [ga + 4, gy0 + 2], [ga + 14, gy0 + 2], [ga + 12, gy1 - 1]]);
  poly(g, 'rgba(220,230,250,.24)', [[ga + 34, gy1 - 1], [ga + 44, gy0 + 1], [ga + 52, gy0 + 1], [ga + 42, gy1 - 1]]);
  for (const x of [ga + 28, ga + 60]) seg(g, '#141619', 3, [[x, gy0], [x, gy1]]);
  // The coachline in gold the length of it, the doors' shut lines and handles, the running board and mudguards.
  seg(g, GOLD, 1.3, [[X0 + 2, base - 33], [X1, base - 37.5]]);
  for (const x of [ga + 26, ga + 62]) seg(g, 'rgba(0,0,0,.6)', 1, [[x, gy0 - 2], [x - 1, base - 22]]);
  for (const x of [ga + 18, ga + 54]) box(g, '#c8ccd2', x, base - 30, 7, 2, 1);
  for (const x of [rear, front]) {
    poly(g, INKD, [[x - 21, base - 16], [x - 16, wy - 11], [x + 16, wy - 11], [x + 22, base - 16]]);
    poly(g, '#1c1f23', [[x - 19, base - 17], [x - 15, wy - 9.6], [x + 15, wy - 9.6], [x + 20, base - 17]]);
    seg(g, 'rgba(190,206,230,.4)', 1, [[x - 14, wy - 9], [x + 12, wy - 9]]);
  }
  box(g, INKD, rear + 22, base - 20, front - rear - 44, 5, 1);
  box(g, '#2a2c30', rear + 23, base - 19, front - rear - 46, 3, 1);
  wheel(rear);
  wheel(front);
  // The chrome: the grille upright at the nose, the headlamp's bowl, the bumpers; the spare wheel on the boot's flank.
  box(g, INKD, X1 - 6, bonT, 10, base - 22 - bonT, 2);
  for (let y = bonT + 2; y < base - 26; y += 3) seg(g, '#b8bcc4', 1, [[X1 - 5, y], [X1 + 3, y]]);
  ell(g, INKD, X1 - 12, base - 40, 6.4, 6.4);
  ell(g, '#d8dce2', X1 - 12, base - 40, 5, 5);
  ell(g, '#fff6d8', X1 - 11, base - 40, 2.6, 2.6);
  box(g, INKD, X1 - 4, base - 22, 16, 5, 2);
  box(g, '#c8ccd2', X1 - 3, base - 21, 14, 3, 1.5);
  box(g, INKD, X0 - 10, base - 22, 14, 5, 2);
  box(g, '#c8ccd2', X0 - 9, base - 21, 12, 3, 1.5);
  ell(g, INKD, X0 + 14, base - 40, 10.6, 10.6);
  ell(g, '#101214', X0 + 14, base - 40, 9.2, 9.2);
  ell(g, '#c8ccd2', X0 + 14, base - 40, 2.6, 2.6);
  // Its tops: the boot, the roof, the bonnet (what you stand on), the bonnet's louvres and its mascot.
  // Dec 9 (/rate: three flat boxes read as crates on a car): each top a rounded panel, lit along its crown, the coachwork's black.
  const carTop = (x0, x1, y) => {
    g.beginPath();
    g.roundRect(x0 - 1.5, y + BK - 1.5, x1 - x0 + 3, FR - BK + 1.5, [6, 6, 0, 0]);
    g.fillStyle = INKD;
    g.fill();
    g.beginPath();
    g.roundRect(x0, y + BK, x1 - x0, FR - BK, [5, 5, 0, 0]);
    g.fillStyle = vgrad(g, y + BK, y + FR, [[0, '#191b20'], [0.5, '#30353f'], [1, '#23262b']]);
    g.fill();
    seg(g, 'rgba(210,222,240,.45)', 1.2, [[x0 + 8, y + (BK + FR) / 2 - 3], [x1 - 8, y + (BK + FR) / 2 - 3]]);
    seg(g, 'rgba(255,238,210,.4)', 1.2, [[x0 + 6, y + FR - 0.6], [x1 - 6, y + FR - 0.6]]);
  };
  carTop(X0 + 5, X0 + T[2][1] - 3, ROOF + T[2][2]);
  carTop(T[3][0] + 6, T[3][0] + T[3][1] - 6, ROOF + T[3][2]);
  carTop(T[4][0] + 4, X1 - 3, ROOF + T[4][2]);
  for (let x = T[4][0] + 12; x < X1 - 10; x += 5) seg(g, 'rgba(255,255,255,.14)', 1, [[x, bonT + 4], [x, bonT + 11]]);
  box(g, '#d8c070', X1 - 3, ROOF + T[4][2] - 5, 3, 6, 1);
  // Chained down to the well's eyes, front and back.
  chain(g, [rear - 16, wy - 4], [72, F + 2], 3);
  chain(g, [front + 18, wy - 4], [W - 52, F + 2], 3);
  for (const x of [72, W - 52]) {
    ell(g, INKD, x, F + 3, 3.6, 3.6);
    ell(g, '#5a5e64', x, F + 3, 2.4, 2.4);
  }
  wear(g, 0, F + FR, W, BED - F, r, 16);
}

// ---------- 10: the covered hopper (the gunner's roof walk) ----------
function hopper(g) {
  const top = ROOF + CAR_TOPS.hopper[0][2];
  const y0 = top + FR;
  const yb = ROOF + 98;
  const r = seeded(101);
  underframe(g, 0, W, false);
  // The three bays under the body, each a V to its gate.
  for (const cx of [118, 225, 332]) {
    const v = [[cx - 52, yb - 2], [cx + 52, yb - 2], [cx + 14, BED - 18], [cx - 14, BED - 18]];
    poly(g, INKD, v.map(([x, y]) => [x + (x < cx ? -1.5 : 1.5), y + 1]));
    poly(g, '#4e524e', v);
    g.fillStyle = hgrad(g, cx - 52, cx + 52, [[0, 'rgba(255,230,200,.12)'], [0.5, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']]);
    g.beginPath();
    v.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    panel(g, cx - 16, BED - 20, 32, 7, '#2e3032', 1, 0.6);
    seg(g, '#7a7e84', 1.6, [[cx - 22, BED - 15], [cx + 22, BED - 15]]);
  }
  // The body: steel sheets between outside posts, grey-green, rust and grain dust run down it.
  const ends = [[0, y0 + 10], [10, y0], [W - 10, y0], [W, y0 + 10], [W, yb], [0, yb]];
  poly(g, INKD, ends.map(([x, y]) => [x + (x < W / 2 ? -1.4 : 1.4), y + (y < yb ? -1.4 : 1.4)]));
  poly(g, '#5c625c', ends);
  g.save();
  g.beginPath();
  ends.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.clip();
  g.fillStyle = vgrad(g, y0, yb, [[0, 'rgba(255,236,210,.18)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(0, y0, W, yb - y0);
  for (let i = 0; i < 12; i++) {
    const a = 6 + i * 37.5;
    g.fillStyle = hgrad(g, a, a + 37, [[0, 'rgba(255,236,210,.08)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.18)']]);
    g.fillRect(a, y0, 37, yb - y0);
  }
  streaks(g, 4, W - 4, y0, yb, r, 'rgba(130,64,28,.3)', 22);
  streaks(g, 4, W - 4, y0 + 4, yb, r, 'rgba(226,214,184,.1)', 10);
  wear(g, 0, y0, W, yb - y0, r, 70);
  g.restore();
  for (let i = 0; i <= 12; i++) {
    const x = 6 + i * 37.5;
    if (x > W - 4) break;
    seg(g, INKD, 5, [[x, y0 + 2], [x, yb]]);
    seg(g, '#4a504a', 3, [[x, y0 + 2], [x, yb]]);
    seg(g, 'rgba(255,236,210,.18)', 0.8, [[x - 1.2, y0 + 2], [x - 1.2, yb]]);
  }
  seg(g, INKD, 5, [[0, yb], [W, yb]]);
  seg(g, '#3a3e3a', 3, [[0, yb], [W, yb]]);
  // Stencils: its load panel, Parcademy's mark; a ladder at each end up to the walk.
  box(g, 'rgba(226,214,184,.55)', 60, y0 + 22, 52, 4, 1);
  box(g, 'rgba(226,214,184,.45)', 60, y0 + 30, 36, 4, 1);
  g.strokeStyle = 'rgba(226,214,184,.55)';
  g.lineWidth = 2.2;
  for (const [a0, a1] of [[0.3, Math.PI - 0.3], [Math.PI + 0.45, TAU - 0.45]]) {
    g.beginPath();
    g.arc(300, y0 + 40, 15, a0, a1);
    g.stroke();
  }
  poly(g, 'rgba(226,214,184,.6)', [[300, y0 + 31], [306, y0 + 46], [294, y0 + 46]]);
  ladder(g, 14, y0 - 2, yb + 12);
  ladder(g, W - 26, y0 - 2, yb + 12);
  // The roof walk: its loading hatches' lids, the grating down the middle, the handrail posts at the ends.
  topFace(g, 0, W, top, '#4a4e4a', 0.5);
  for (const x of [70, 175, 280, 385]) {
    ell(g, INKD, x, top, 22, 6.4);
    ell(g, '#5e625e', x, top - 0.6, 20.5, 5.2);
    ell(g, 'rgba(255,236,210,.2)', x - 4, top - 2, 12, 2);
  }
  poly(g, '#3a3a36', [[0, top - 3], [W, top - 3], [W, top + 3], [0, top + 3]]);
  for (let x = 3; x < W; x += 5) seg(g, 'rgba(0,0,0,.4)', 0.8, [[x, top - 3], [x - 1, top + 3]]);
  for (const x of [3, W - 3]) {
    seg(g, INKD, 3, [[x, top + 2], [x, top - 22]]);
    seg(g, '#6a6e74', 1.4, [[x, top + 2], [x, top - 22]]);
  }
}

// ---------- 11: the tank wagon (lamp oil) ----------
function tank(g) {
  const T = CAR_TOPS.tank;
  const crown = ROOF + T[0][2];
  const r = seeded(111);
  underframe(g);
  // The walkway along the frame, its stanchions and rail.
  panel(g, 6, SOLE - 9, W - 12, 6, '#3a3c40', 1, 0.6);
  for (let x = 16; x < W - 10; x += 52) {
    seg(g, INKD, 2.4, [[x, SOLE - 9], [x, SOLE - 30]]);
    seg(g, '#5a5e64', 1.2, [[x, SOLE - 9], [x, SOLE - 30]]);
  }
  // The barrel: its crown at the walk's height, round in section (lit band high, dark low), round at its ends; black with oil's sheen.
  const top = crown + FR - 2;
  const bot = SOLE - 10;
  const x0 = 14;
  const x1 = W - 14;
  const rad = (bot - top) / 2;
  const barrel = () => {
    g.beginPath();
    g.moveTo(x0 + 18, top);
    g.lineTo(x1 - 18, top);
    g.quadraticCurveTo(x1 + 4, top, x1 + 4, top + rad);
    g.quadraticCurveTo(x1 + 4, bot, x1 - 18, bot);
    g.lineTo(x0 + 18, bot);
    g.quadraticCurveTo(x0 - 4, bot, x0 - 4, top + rad);
    g.quadraticCurveTo(x0 - 4, top, x0 + 18, top);
    g.closePath();
  };
  barrel();
  g.strokeStyle = INKD;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#1c2220';
  g.fill();
  g.save();
  barrel();
  g.clip();
  g.fillStyle = vgrad(g, top, bot, [[0, 'rgba(255,236,210,.06)'], [0.16, 'rgba(200,214,220,.3)'], [0.3, 'rgba(120,130,140,.08)'], [0.62, 'rgba(0,0,0,.1)'], [0.9, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(x0 - 6, top, x1 - x0 + 12, bot - top);
  // The ends round off.
  g.fillStyle = hgrad(g, x0 - 4, x0 + 40, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0 - 4, top, 44, bot - top);
  g.fillStyle = hgrad(g, x1 - 40, x1 + 4, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(x1 - 40, top, 44, bot - top);
  // Oil run down it from the dome, and grime low.
  for (let i = 0; i < 7; i++) {
    const x = 200 + r() * 50;
    const len = 20 + r() * 40;
    g.fillStyle = vgrad(g, top, top + len, [[0, 'rgba(8,8,6,.55)'], [1, 'rgba(8,8,6,0)']]);
    g.fillRect(x, top, 2 + r() * 3, len);
  }
  wear(g, x0, top, x1 - x0, bot - top, r, 30, ['rgba(0,0,0,.25)', 'rgba(200,214,220,.06)', 'rgba(90,60,30,.18)']);
  // Its seams round it.
  for (const x of [96, 176, 274, 354]) seg(g, 'rgba(0,0,0,.45)', 1.2, [[x, top], [x, bot]]);
  g.restore();
  // The bands holding it down to the frame.
  for (const x of [120, 330]) {
    seg(g, INKD, 5, [[x, top - 1], [x, bot + 9]]);
    seg(g, '#3e4246', 3, [[x, top - 1], [x, bot + 9]]);
    rivet(g, x, bot + 7, 1.4);
  }
  // Its placard: a diamond, a flame on it; Parcademy's mark under.
  const px = 70;
  const py = top + rad;
  poly(g, INKD, [[px, py - 15], [px + 15, py], [px, py + 15], [px - 15, py]]);
  poly(g, '#d86a24', [[px, py - 13], [px + 13, py], [px, py + 13], [px - 13, py]]);
  poly(g, '#1a1410', [[px, py - 7], [px + 4, py + 2], [px + 1, py + 6], [px - 4, py + 4], [px - 3, py - 1]]);
  g.strokeStyle = 'rgba(226,214,184,.5)';
  g.lineWidth = 1.8;
  for (const [a0, a1] of [[0.3, Math.PI - 0.3], [Math.PI + 0.45, TAU - 0.45]]) {
    g.beginPath();
    g.arc(380, py, 12, a0, a1);
    g.stroke();
  }
  poly(g, 'rgba(226,214,184,.55)', [[380, py - 7], [385, py + 5], [375, py + 5]]);
  // The crown, what you walk along: its lit top.
  for (const i of [0, 2]) topFace(g, T[i][0], T[i][0] + T[i][1], crown, '#262c2a', 0.5);
  // The dome and its platform: a grating round it, handrails, the cap, a valve.
  const [dx, dw, ddy] = T[1];
  const dt = ROOF + ddy;
  poly(g, '#3a3c3e', [[dx - 12, crown - 2], [dx + dw + 12, crown - 2], [dx + dw + 12, crown + FR], [dx - 12, crown + FR]]);
  for (let x = dx - 10; x < dx + dw + 12; x += 4) seg(g, 'rgba(0,0,0,.45)', 0.8, [[x, crown - 2], [x - 1, crown + FR]]);
  box(g, INKD, dx + 4, dt + FR - 2, dw - 8, crown - dt + 2, 4);
  box(g, '#262c2a', dx + 6, dt + FR - 1, dw - 12, crown - dt, 3);
  g.fillStyle = hgrad(g, dx + 6, dx + dw - 6, [[0, 'rgba(0,0,0,.4)'], [0.3, 'rgba(200,214,220,.2)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(dx + 6, dt + FR - 1, dw - 12, crown - dt);
  topFace(g, dx, dx + dw, dt, '#30363a', 0.5);
  box(g, INKD, dx + dw / 2 - 5, dt - 8, 10, 8, 2);
  box(g, '#a88a3e', dx + dw / 2 - 4, dt - 7, 8, 6, 1.5);
  for (const x of [dx - 10, dx + dw + 10]) {
    seg(g, INKD, 2.6, [[x, crown + 2], [x, crown - 24]]);
    seg(g, '#6a6e74', 1.2, [[x, crown + 2], [x, crown - 24]]);
  }
  seg(g, INKD, 2.4, [[dx - 10, crown - 24], [dx + dw + 10, crown - 24]]);
  seg(g, '#6a6e74', 1.1, [[dx - 10, crown - 24], [dx + dw + 10, crown - 24]]);
  // The ladder up its flank from the walkway.
  ladder(g, dx - 18, crown + 2, SOLE - 9, 10);
}

// ---------- 12: the open coal wagon (roofless, heaped) ----------
function gondola(g) {
  const T = CAR_TOPS.gondola;
  const rim = ROOF + 66;
  const r = seeded(121);
  underframe(g);
  // The coal, heaped over the rim: lumps over a dark mass, each lump lit on its top, a few glints.
  const topY = (x) => {
    const [a, b] = x < T[1][0] ? [T[0], T[0]] : [T[1], T[1]];
    return ROOF + a[2] + ((Math.max(a[0], Math.min(a[0] + a[1], x)) - a[0]) / a[1]) * (b[3] ?? 0);
  };
  const heap = [];
  for (let x = 4; x <= W - 4; x += 6) heap.push([x, topY(x) + BK + 2 + h2(x, 3) * 2]);
  heap.push([W - 4, rim + 4], [4, rim + 4]);
  poly(g, '#0e0d0e', heap);
  for (let i = 0; i < 300; i++) {
    const x = 8 + r() * (W - 16);
    const t = topY(x) + BK + 3;
    const y = t + r() * (rim + 2 - t);
    const s = 2 + r() * 3.6;
    ell(g, i % 3 ? '#1a191c' : '#232226', x, y, s, s * 0.7, r() * 3);
    ell(g, 'rgba(150,160,180,.18)', x - s * 0.2, y - s * 0.35, s * 0.6, s * 0.25);
  }
  for (let i = 0; i < 18; i++) {
    const x = 10 + r() * (W - 20);
    ell(g, 'rgba(210,220,240,.55)', x, topY(x) + BK + 4 + r() * 10, 0.9, 0.9);
  }
  // Its top (what you walk on): the heap's crest, lit.
  topFace(g, T[0][0], T[0][0] + T[0][1], ROOF + T[0][2], 'rgba(30,29,32,.0)', 0.32, T[0][3]);
  topFace(g, T[1][0], T[1][0] + T[1][1], ROOF + T[1][2], 'rgba(30,29,32,.0)', 0.32, T[1][3]);
  // The sides: riveted steel plate, dull oxide, the stakes outside, the rim's angle, a drop door; chalk marks.
  const y0 = rim;
  panel(g, 0, y0, W, SOLE - y0 + 2, '#4a2a20', 2, 0.8);
  g.save();
  g.beginPath();
  g.rect(0, y0, W, SOLE - y0);
  g.clip();
  streaks(g, 4, W - 4, y0, SOLE, r, 'rgba(150,72,30,.3)', 26);
  wear(g, 0, y0, W, SOLE - y0, r, 60);
  for (let x = 0; x < W; x += 75) seg(g, 'rgba(0,0,0,.4)', 1, [[x, y0], [x, SOLE]]);
  g.restore();
  for (let x = 8; x < W; x += 37.5) {
    seg(g, INKD, 5, [[x, y0 - 1], [x, SOLE]]);
    seg(g, '#3a2018', 3, [[x, y0 - 1], [x, SOLE]]);
    for (let y = y0 + 6; y < SOLE - 3; y += 10) rivet(g, x, y, 0.8);
  }
  panel(g, -2, y0 - 4, W + 4, 6, '#3a2018', 1.5, 0.9);
  seg(g, 'rgba(255,226,196,.3)', 1, [[0, y0 - 3.6], [W, y0 - 3.6]]);
  panel(g, 196, y0 + 6, 58, SOLE - y0 - 10, '#52302a', 1.4, 0.7);
  for (const x of [204, 246]) {
    box(g, INKD, x - 3, SOLE - 12, 6, 8, 1);
    box(g, '#6a6e74', x - 2, SOLE - 11, 4, 6, 1);
  }
  seg(g, 'rgba(240,236,226,.55)', 1.6, [[300, y0 + 12], [318, y0 + 12], [312, y0 + 22]]);
  seg(g, 'rgba(240,236,226,.45)', 1.4, [[60, y0 + 18], [74, y0 + 26]]);
  seg(g, 'rgba(240,236,226,.45)', 1.4, [[74, y0 + 18], [60, y0 + 26]]);
}

// ---------- 15: the engine (a tank engine, chimney first) ----------
// Its body baked; its wheels and rods live (`drawEngineRunning`).
function engine(g) {
  const T = CAR_TOPS.engine;
  const cabTop = ROOF + T[0][2];
  const tankTop = ROOF + T[1][2];
  const plate = ROOF + 106;
  const r = seeded(131);
  // The boiler between the tanks (its crown above them, behind), the dome, the safety valves, the chimney with its copper cap.
  const by = tankTop - 16;
  box(g, INKD, 128, by - 1, 300, 40, 18);
  box(g, '#16181b', 130, by, 296, 38, 17);
  g.fillStyle = vgrad(g, by, by + 38, [[0, 'rgba(200,214,230,.3)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(130, by, 296, 38);
  for (const x of [190, 260, 330]) seg(g, GOLD, 1, [[x, by + 2], [x, by + 22]]);
  const dome = (x, w, h, c) => {
    poly(g, INKD, [[x - w / 2 - 1.5, by + 4], [x - w / 2 + 4, by - h - 1], [x + w / 2 - 4, by - h - 1], [x + w / 2 + 1.5, by + 4]]);
    poly(g, c, [[x - w / 2, by + 4], [x - w / 2 + 5, by - h], [x + w / 2 - 5, by - h], [x + w / 2, by + 4]]);
    g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, 'rgba(0,0,0,.4)'], [0.35, 'rgba(255,240,200,.35)'], [1, 'rgba(0,0,0,.5)']]);
    g.beginPath();
    g.moveTo(x - w / 2, by + 4);
    g.lineTo(x - w / 2 + 5, by - h);
    g.lineTo(x + w / 2 - 5, by - h);
    g.lineTo(x + w / 2, by + 4);
    g.closePath();
    g.fill();
  };
  dome(300, 34, 14, '#b08a3e');
  dome(214, 16, 10, '#a07a34');
  const cx = 404;
  poly(g, INKD, [[cx - 13, by + 4], [cx - 11, ROOF - 2], [cx + 11, ROOF - 2], [cx + 13, by + 4]]);
  poly(g, '#14161a', [[cx - 11.5, by + 4], [cx - 9.6, ROOF], [cx + 9.6, ROOF], [cx + 11.5, by + 4]]);
  box(g, INKD, cx - 15, ROOF - 9, 30, 9, 3);
  box(g, '#a8642e', cx - 13.5, ROOF - 8, 27, 7, 2.5);
  g.fillStyle = hgrad(g, cx - 13, cx + 13, [[0, 'rgba(0,0,0,.4)'], [0.35, 'rgba(255,220,170,.4)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(cx - 13.5, ROOF - 8, 27, 7);
  // The footplate along its length, its valance lined, the red buffer beam at the front with its lamp and buffers.
  panel(g, -2, plate, W + 6, 8, '#141618', 1.4, 0.7);
  seg(g, GOLD, 1, [[2, plate + 5], [W, plate + 5]]);
  panel(g, W - 2, plate - 8, 10, 24, '#7a2218', 1.4, 0.9);
  for (const y of [plate + 2, plate + 12]) {
    box(g, INKD, W + 7, y - 3, 10, 6, 2);
    box(g, '#5a5e64', W + 8, y - 2, 8, 4, 1.5);
  }
  box(g, INKD, W - 4, plate - 22, 14, 14, 3);
  box(g, '#2a2c30', W - 3, plate - 21, 12, 12, 2.5);
  ell(g, '#fff4d4', W + 3, plate - 15, 4, 4);
  // The smokebox at the front: round, its door's dart; the cylinder under it.
  box(g, INKD, 384, tankTop - 2, 44, plate - tankTop + 3, 6);
  box(g, '#121315', 386, tankTop - 1, 40, plate - tankTop + 1, 5);
  ell(g, 'rgba(255,255,255,.1)', 404, tankTop + 14, 14, 18);
  seg(g, '#5a5e64', 1.6, [[420, tankTop + 16], [430, tankTop + 16]]);
  panel(g, 376, plate + 8, 50, 20, '#1a1c20', 3, 0.7);
  seg(g, GOLD, 1, [[380, plate + 12], [422, plate + 12]]);
  // The side tanks: riveted, lined in gold; Parcademy's mark on them in gold.
  const t0 = 134;
  const t1 = 380;
  panel(g, t0, tankTop + FR, t1 - t0, plate - tankTop - FR, '#16181b', 3, 0.8);
  g.fillStyle = vgrad(g, tankTop + FR, plate, [[0, 'rgba(200,214,230,.18)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(t0, tankTop + FR, t1 - t0, plate - tankTop - FR);
  g.strokeStyle = GOLD;
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(t0 + 8, tankTop + FR + 7, t1 - t0 - 16, plate - tankTop - FR - 14, 5);
  g.stroke();
  for (let x = t0 + 4; x < t1; x += 14) {
    rivet(g, x, tankTop + FR + 3, 0.9);
    rivet(g, x, plate - 3, 0.9);
  }
  g.strokeStyle = 'rgba(200,164,80,.85)';
  g.lineWidth = 2.2;
  for (const [a0, a1] of [[0.3, Math.PI - 0.3], [Math.PI + 0.45, TAU - 0.45]]) {
    g.beginPath();
    g.arc(257, mix(tankTop + FR, plate, 0.5), 15, a0, a1);
    g.stroke();
  }
  poly(g, 'rgba(226,190,100,.9)', [[257, mix(tankTop + FR, plate, 0.5) - 9], [263, mix(tankTop + FR, plate, 0.5) + 6], [251, mix(tankTop + FR, plate, 0.5) + 6]]);
  wear(g, t0, tankTop + FR, t1 - t0, plate - tankTop - FR, r, 24, ['rgba(0,0,0,.2)', 'rgba(200,214,230,.05)', 'rgba(120,70,30,.12)']);
  topFace(g, T[1][0], T[1][0] + T[1][1], tankTop, '#202326', 0.5);
  // The cab: its side sheet, the cut-out, the window lit by the firebox, the driver's head against it; the roof overhanging.
  const c0 = 4;
  const c1 = 134;
  panel(g, c0, cabTop + FR, c1 - c0, plate - cabTop - FR, '#16181b', 3, 0.8);
  g.fillStyle = vgrad(g, cabTop + FR, plate, [[0, 'rgba(200,214,230,.16)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(c0, cabTop + FR, c1 - c0, plate - cabTop - FR);
  g.strokeStyle = GOLD;
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(c0 + 7, cabTop + FR + 40, c1 - c0 - 14, plate - cabTop - FR - 46, 4);
  g.stroke();
  const win = [c0 + 28, cabTop + FR + 8, 50, 28];
  box(g, INKD, win[0] - 2, win[1] - 2, win[2] + 4, win[3] + 4, 8);
  g.fillStyle = vgrad(g, win[1], win[1] + win[3], [[0, '#ffcf7a'], [0.6, '#d86a24'], [1, '#5a200c']]);
  g.beginPath();
  g.roundRect(win[0], win[1], win[2], win[3], 7);
  g.fill();
  ell(g, '#120c08', win[0] + 34, win[1] + win[3] - 4, 12, 9);
  ell(g, '#120c08', win[0] + 34, win[1] + win[3] - 16, 6, 7);
  box(g, '#120c08', win[0] + 27, win[1] + win[3] - 24, 14, 3, 1);
  seg(g, '#5a5e64', 2, [[c0 + 18, cabTop + FR + 44], [c0 + 18, plate - 4]]);
  topFace(g, -6, c1 + 8, cabTop, '#1e2023', 0.55);
  seg(g, GOLD, 1, [[-4, cabTop + FR + 3], [c1 + 6, cabTop + FR + 3]]);
}
// The engine's wheels and rods: three coupled drivers, the trailing wheel under the cab, the rods turning with the run.
export function drawEngineRunning(g, x, ang) {
  const R = 25;
  const ay = BED - R - 1;
  const drivers = [176, 248, 320];
  const wheel = (cx, rr, k) => {
    // A steel tyre lit along its top, the centre in the line's red, its spokes turning, the hub.
    ell(g, INKD, cx, ay + R - rr, rr + 1.6, rr + 1.6);
    ell(g, '#5a5e66', cx, ay + R - rr, rr, rr);
    ell(g, 'rgba(255,240,215,.22)', cx, ay + R - rr - rr * 0.45, rr * 0.8, rr * 0.4);
    ell(g, '#5e1a14', cx, ay + R - rr, rr - 3.5, rr - 3.5);
    for (let i = 0; i < 12; i++) {
      const a = ang + (i / 12) * TAU;
      seg(g, '#8a2a1e', 2, [[cx, ay + R - rr], [cx + Math.cos(a) * (rr - 4), ay + R - rr + Math.sin(a) * (rr - 4)]]);
    }
    ell(g, '#2a2c30', cx, ay + R - rr, 5, 5);
    ell(g, '#8a8e96', cx - 1, ay + R - rr - 1, 2, 2);
    if (k) {
      const a = ang + Math.PI;
      ell(g, '#2a2c30', cx + Math.cos(a) * (rr - 8), ay + R - rr + Math.sin(a) * (rr - 8), 7, 7);
    }
  };
  g.save();
  g.translate(x, 0);
  wheel(62, 17, false);
  wheel(412, 14, false);
  for (const cx of drivers) wheel(cx, R, true);
  // The coupling rod through the crank pins, and the connecting rod from the crosshead at the cylinder.
  const pin = (cx) => [cx + Math.cos(ang) * 13, ay + Math.sin(ang) * 13];
  const p0 = pin(drivers[0]);
  const p2 = pin(drivers[2]);
  seg(g, INKD, 6, [p0, p2]);
  seg(g, '#9aa0a8', 3.4, [p0, p2]);
  const ch = [390 + Math.cos(ang) * 10, ay - 2];
  const p1 = pin(drivers[1]);
  seg(g, INKD, 6, [p1, ch]);
  seg(g, '#b8bec6', 3.2, [p1, ch]);
  for (const p of [p0, p1, p2]) ell(g, '#d0d4da', p[0], p[1], 2.4, 2.4);
  g.restore();
}

const PAINTERS = { flat, box: boxcar, boxb: (g) => boxcar(g, true), well, hopper, tank, gondola, engine, lashed, stack, bundle };
export const FREIGHT = new Set(['flat', 'box', 'well', 'hopper', 'tank', 'gondola', 'engine', 'lashed', 'stack', 'bundle']);
// A freight car's picture (its wheels are station.js's, the engine's `drawEngineRunning`).
export function drawFreight(g, kind, x, bob, q) {
  const paint = PAINTERS[kind];
  if (!paint) return;
  put(g, baked(`fr-${kind}`, CAR_BOX, q, paint), x, bob);
}

// ---------- The oncoming train (Dec 9, Adrian's pick) ----------
// On the far line behind ours, smaller (further off), the other way at both trains' speed: its engine's headlamp first, then its cars, a
// blur of lit windows. Its rails are in the tunnel's own tile (station.js). Baked once a quality; the light it throws is station.js's.
// Dec 9 (its lamp showed through our cars and its windows sat on the coal): higher and smaller, so it runs past above the freight.
export const FAR_BED = BED - 84;
export const FS = 0.72;
// Its headlamp, high on the nose (local y over its rails).
export const ONC_LAMP = [12, -100];
const oncCar = (q) =>
  baked('onc-car', [0, FAR_BED - 140, ONCOMING.car + 4, 146], q, (g) => {
    const L = ONCOMING.car;
    const top = FAR_BED - 128;
    const sb = FAR_BED - 24;
    box(g, INKD, 0, top - 2, L, sb - top + 4, 4);
    box(g, '#20242a', 1.5, top, L - 3, sb - top, 3);
    g.fillStyle = vgrad(g, top, sb, [[0, 'rgba(180,196,220,.25)'], [0.2, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
    g.fillRect(1.5, top, L - 3, sb - top);
    // The windows: a long band, warm, blurred by the speed (smeared back, the way it's going: left, so the smear trails right).
    for (let x = 16; x < L - 30; x += 38) {
      g.fillStyle = hgrad(g, x, x + 46, [[0, 'rgba(255,214,150,.95)'], [0.6, 'rgba(255,190,120,.6)'], [1, 'rgba(255,190,120,0)']]);
      g.fillRect(x, top + 22, 46, 26);
    }
    seg(g, 'rgba(176,138,62,.8)', 1.4, [[4, top + 54], [L - 4, top + 54]]);
    box(g, '#30343a', 0, top - 6, L, 8, 3);
    box(g, '#101214', 6, sb, L - 12, 14, 2);
    for (const bx of [44, L - 44]) for (const d of [-14, 14]) {
      ell(g, INKD, bx + d, FAR_BED - 10, 10, 10);
      ell(g, '#2a2e34', bx + d, FAR_BED - 10, 8.4, 8.4);
    }
  });
const oncEngine = (q) =>
  baked('onc-eng', [-60, FAR_BED - 150, ONCOMING.eng + 70, 156], q, (g) => {
    const L = ONCOMING.eng;
    const sb = FAR_BED - 24;
    // A big engine, its front (left: it comes at us) a rounded nose with its headlamp and plough.
    const body = [[22, sb], [0, sb - 14], [6, FAR_BED - 112], [40, FAR_BED - 132], [L - 4, FAR_BED - 132], [L, FAR_BED - 120], [L, sb]];
    poly(g, INKD, body.map(([x, y]) => [x + (x < L / 2 ? -1.5 : 1.5), y + (y < sb ? -1.5 : 1)]));
    poly(g, '#1a1c20', body);
    g.fillStyle = vgrad(g, FAR_BED - 132, sb, [[0, 'rgba(200,210,226,.3)'], [0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
    g.beginPath();
    body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    // Its stripes, the cab windows high up front, the grilles.
    seg(g, '#8a2a1c', 4, [[8, FAR_BED - 60], [L - 2, FAR_BED - 60]]);
    seg(g, GOLD, 1.2, [[8, FAR_BED - 54], [L - 2, FAR_BED - 54]]);
    poly(g, '#ffd28a', [[14, FAR_BED - 108], [44, FAR_BED - 124], [66, FAR_BED - 124], [66, FAR_BED - 100], [16, FAR_BED - 96]]);
    for (let x = 120; x < L - 30; x += 12) seg(g, 'rgba(0,0,0,.5)', 3, [[x, FAR_BED - 116], [x, FAR_BED - 76]]);
    box(g, INKD, 2, FAR_BED - 110, 20, 18, 4);
    ell(g, '#fffbe8', 12, FAR_BED - 100, 7, 7);
    poly(g, '#4a4e54', [[22, sb], [-6, sb + 6], [-6, sb + 14], [30, sb + 14]]);
    box(g, '#101214', 20, sb, L - 30, 14, 2);
    for (const bx of [70, 150, L - 120, L - 50]) {
      ell(g, INKD, bx, FAR_BED - 10, 11, 11);
      ell(g, '#2a2e34', bx, FAR_BED - 10, 9.4, 9.4);
    }
  });
// Where it is: its nose's x (world, the train standing) at `u` steps since it came.
export function oncomingX(x0, u) {
  return x0 - ONCOMING.v * u;
}
export const oncomingLen = () => ONCOMING.eng + ONCOMING.n * (ONCOMING.car + ONCOMING.gap);
export function drawOncoming(g, nose, l, right, q) {
  if (nose > right + 80 || nose + oncomingLen() * FS < l - 80) return;
  g.save();
  // Smaller about its nose on its rails (further off).
  g.translate(nose, FAR_BED);
  g.scale(FS, FS);
  g.translate(-nose, -FAR_BED);
  const L = (x) => nose + (x - nose) * FS;
  if (L(nose + ONCOMING.eng) > l - 80) put(g, oncEngine(q), nose, 0);
  const c = oncCar(q);
  for (let k = 0; k < ONCOMING.n; k++) {
    const x = nose + ONCOMING.eng + ONCOMING.gap + k * (ONCOMING.car + ONCOMING.gap);
    if (L(x) > right + 40 || L(x + ONCOMING.car) < l - 40) continue;
    put(g, c, x, 0);
  }
  g.restore();
}
