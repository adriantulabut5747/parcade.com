// Every dog: Greg, William's pack, the house dogs, the pup (Dec 1, Adrian: realistic, smooth, real animation, Greg above all).
// A jointed skeleton (hip, stifle, hock, paw; shoulder, elbow, wrist, paw) solved by two-bone IK, drawn as one inked silhouette with painted
// shading, markings and fur per coat, and a face that shows what he feels. Each pose is a cycle sampled into sprites (drawn once, stamped).
// Shapes, breeds, gaits and timings are mine, unseen by Adrian.
import { INK, GOLD, sprite, stamp } from './heroes.js';

const TAU = Math.PI * 2;
const mix = (a, b, u) => a + (b - a) * u;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const at = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const ease = (u) => u * u * (3 - 2 * u);
const wave = (u, k = 1, ph = 0) => Math.sin(TAU * (u * k + ph));

// Greg (Adrian, Nov 7): dark brown, white chest, muzzle and paws, a red collar, a white tip on his tail. The pack wear other coats and a
// studded guard collar; each coat is its own build (ears, tail, muzzle, markings).
export const DOG_COATS = [
  { coat: '#4a2a15', lit: '#71482a', shade: '#2a170a', light: '#f3ebdc', lightShade: '#cfc3ae', ear: '#2b180b', collar: '#d8261c', eye: '#5a3212',
    ears: 'fold', tail: 'plume', muzzle: 1, chest: true, socks: true, blaze: true, tip: true, fur: true, friendly: true },
  { coat: '#1e1d22', lit: '#3b3a43', shade: '#0a0a0d', light: '#9c6434', lightShade: '#6e431f', ear: '#121116', collar: '#3a2616', eye: '#5a3a14',
    ears: 'prick', tail: 'saber', muzzle: 1.14, points: true },
  { coat: '#70757c', lit: '#90959c', shade: '#464a50', light: '#cdd1d6', lightShade: '#a2a7ad', ear: '#575b61', collar: '#2a2420', eye: '#7a5a20',
    ears: 'drop', tail: 'whip', muzzle: 1.1, chest: true, lean: true },
  { coat: '#a8733a', lit: '#c99252', shade: '#74491f', light: '#e8cf9c', lightShade: '#c4a670', ear: '#2e1f13', collar: '#2a2420', eye: '#4a2a0e',
    ears: 'prick', tail: 'brush', muzzle: 1.06, saddle: '#2b1d12', mask: '#2e1f14', fur: true },
  { coat: '#e6dfd2', lit: '#faf6ee', shade: '#b8ae9c', light: '#ffffff', lightShade: '#d8d0c2', ear: '#34261a', collar: '#2a2420', eye: '#4a2a10',
    ears: 'drop', tail: 'whip', muzzle: 1.08, spots: '#34261a' },
];

// ---------- Geometry ----------

// A smooth closed (or open) curve through points (Catmull-Rom as Béziers).
function curve(g, P, closed = true) {
  const n = P.length;
  const p = (i) => P[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  g.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) g.closePath();
}
// A limb segment: two circles and the lines that touch both.
export function taper(g, a, ra, b, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 0.001;
  const ang = Math.atan2(dy, dx);
  const s = Math.asin(Math.max(-1, Math.min(1, (ra - rb) / d)));
  g.arc(a[0], a[1], ra, ang + Math.PI / 2 + s, ang + (3 * Math.PI) / 2 - s);
  g.arc(b[0], b[1], rb, ang - Math.PI / 2 - s, ang + Math.PI / 2 + s);
  g.closePath();
}
// Two-bone IK: the joint between a and b. side 1 bends it backward (an elbow), -1 forward (a stifle). Returns [joint, end].
export function knee(a, b, l1, l2, side) {
  let d = sub(b, a);
  let n = Math.hypot(d[0], d[1]) || 0.001;
  const u = [d[0] / n, d[1] / n];
  n = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(n, l1 + l2 - 0.01));
  const along = (l1 * l1 - l2 * l2 + n * n) / (2 * n);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return [[a[0] + u[0] * along - side * u[1] * h, a[1] + u[1] * along + side * u[0] * h], [a[0] + u[0] * n, a[1] + u[1] * n]];
}
const foreLeg = (s, [paw, v]) => {
  const [e, w] = knee(s, sub(paw, v), 9.5, 9, 1);
  return [s, e, w, add(w, v)];
};
const hindLeg = (h, [paw, v]) => {
  const [st, k] = knee(h, sub(paw, v), 10.5, 10.5, -1);
  return [h, st, k, add(k, v)];
};

// ---------- Painting ----------

const OUT = 1.25;
// Every shape inked first, then every fill: overlapping parts read as one body with one outline. A part with no path is paint laid
// between the fills (shading that later parts cover).
export function group(g, parts) {
  g.fillStyle = INK;
  g.strokeStyle = INK;
  g.lineWidth = OUT * 2;
  for (const [path] of parts) {
    if (!path) continue;
    g.beginPath();
    path();
    g.fill();
    g.stroke();
  }
  for (const [path, fill] of parts) {
    if (!path) {
      fill();
      continue;
    }
    g.beginPath();
    path();
    g.fillStyle = fill;
    g.fill();
  }
}
export const clipTo = (g, path, draw) => {
  g.save();
  g.beginPath();
  path();
  g.clip();
  draw();
  g.restore();
};
const stroke = (g, color, w, pts, closed = false) => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  curve(g, pts, closed);
  g.stroke();
};
const blob = (g, color, x, y, rx, ry, a = 0) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, TAU);
  g.fill();
};
// Fur: soft locks along a run of points (out: which side, 1 the run's left as you walk it), each leaning toward the run's end the way fur lies.
function fringe(g, pts, depth, out) {
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) for (const k of [0, 0.5]) P.push(at(pts[i], pts[i + 1], k));
  P.push(pts[pts.length - 1]);
  g.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const n = Math.hypot(dx, dy) || 1;
    const k = depth * (i % 2 ? 0.65 : 1) * Math.min(1, (i + 1) / 2);
    const o = [(dy / n) * out, (-dx / n) * out];
    g.quadraticCurveTo(a[0] + o[0] * k, a[1] + o[1] * k, b[0] + o[0] * k * 0.8 + (dx / n) * k * 0.7, b[1] + o[1] * k * 0.8 + (dy / n) * k * 0.7);
    g.quadraticCurveTo(b[0] + o[0] * k * 0.3, b[1] + o[1] * k * 0.3, b[0], b[1]);
  }
  for (let i = P.length - 1; i >= 0; i--) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    g.lineTo(P[i][0] - ((b[1] - a[1]) / n) * 2.4 * out, P[i][1] + ((b[0] - a[0]) / n) * 2.4 * out);
  }
  g.closePath();
}

function paintDog(g, c, P) {
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const { H, S } = P;
  const L = Math.hypot(S[0] - H[0], S[1] - H[1]);
  const ax = [(S[0] - H[0]) / L, (S[1] - H[1]) / L];
  const nx = [-ax[1], ax[0]];
  const sq = P.squash ?? 1;
  const B = (x, y) => [H[0] + ax[0] * x + nx[0] * y * (y > 0 ? sq : 1), H[1] + ax[1] * x + nx[1] * y * (y > 0 ? sq : 1)];
  const arch = P.arch ?? 0, br = P.br ?? 0, hack = P.hack ?? 0;
  const tuck = (P.tuck ?? 0) + (c.lean ? 1.6 : 0);
  const body = [
    B(-4.6, -4.6), B(0.4, -6.4), B(L * 0.3, -6.5 - arch), B(L * 0.62, -6.6 - arch * 0.6 - br * 0.35), B(L * 0.92, -7.8 - hack * 1.2),
    B(L + 2.6, -6.4 - hack * 0.6), B(L + 5.8, -1.6), B(L + 5.1, 3.4 + br * 0.4), B(L * 0.8, 9.7 + br * 0.5), B(L * 0.47, 7.4 - tuck),
    B(L * 0.17, 4.8 - tuck * 0.7), B(-2.4, 3.9), B(-7.4, 0.2),
  ];
  const bodyPath = () => curve(g, body);
  const legs = {
    hf: hindLeg(B(0, 0), P.hf),
    ff: foreLeg(B(L, 0), P.ff),
    hn: hindLeg(B(0, 0), P.hn),
    fn: foreLeg(B(L, 0), P.fn),
  };
  // The head's own frame: x toward the nose, rotated by a (positive: nose down). The muzzle's length is the coat's.
  const mz = c.muzzle;
  const hd = (x, y) => {
    const X = x > 3 ? 3 + (x - 3) * mz : x;
    const ca = Math.cos(P.a), sa = Math.sin(P.a);
    return [P.C[0] + X * ca - y * sa, P.C[1] + X * sa + y * ca];
  };
  const jawA = (P.jaw ?? 0) * 0.62;
  const jw = (x, y) => {
    const dx = x - 2.4, dy = y - 2.6;
    return hd(2.4 + dx * Math.cos(jawA) - dy * Math.sin(jawA), 2.6 + dx * Math.sin(jawA) + dy * Math.cos(jawA));
  };
  const snarl = P.snarl ?? 0;
  const neckA = B(L + 0.6, -2.6);
  const neckB = hd(-3, 1.2);
  const tail = tailPoints(c, B(-4.6, -4.4), P.tail);

  // Far legs, a shade back.
  const farLow = c.socks ? c.lightShade : c.points ? c.lightShade : c.shade;
  group(g, [...legParts(g, legs.hf, true, c.shade, farLow, c), ...legParts(g, legs.ff, false, c.shade, farLow, c)]);

  const nearLow = c.socks || c.points ? c.light : c.coat;
  const parts = [];
  parts.push(...tailParts(g, c, tail));
  if (c.ears === 'prick') parts.push([() => ear(g, c, P, hd, 1.8), c.shade]);
  // A goat's far horn, behind the skull.
  if (c.goat) parts.push(...horn(g, hd, [1.4, 0.5]).map((p) => [p, c.hornShade]));
  parts.push([bodyPath, c.coat]);
  if (hack > 0.05) parts.push([() => fringe(g, [B(L * 0.25, -6.6), B(L * 0.5, -6.8), B(L * 0.75, -7.6), B(L * 0.95, -7.9)], 2.2 * hack, 1), c.coat]);
  if (c.fur) {
    // A ruff down the chest and feathering behind the thighs.
    parts.push([() => fringe(g, [B(L + 4.6, -2.4), B(L + 5.6, -0.6), B(L + 5, 3.6), B(L + 2, 7.6), B(L * 0.8, 9.4)], 2, 1), c.chest ? c.light : c.coat]);
    const [h, st, k] = legs.hn;
    const back = (p, d) => [p[0] - d, p[1]];
    parts.push([() => fringe(g, [B(-7, 0.4), back(at(h, st, 0.5), 3), back(at(st, k, 0.2), 2.6), back(at(st, k, 0.55), 1.6)], 1.9, -1), c.coat]);
  }
  // A goat's shaggy skirt along the belly.
  if (c.goat) parts.push([() => fringe(g, [B(L * 0.92, 9.6), B(L * 0.64, 8.8), B(L * 0.36, 6.8), B(L * 0.08, 4.8), B(-3, 3.6)], 2.8, 1), c.coat]);
  // Light on the back, shade under the belly, the markings; laid before the near legs and the head cover them.
  parts.push([null, () => clipTo(g, bodyPath, () => {
    stroke(g, c.lit, 3.6, [B(-3, -3.6), B(L * 0.3, -5.4 - arch), B(L * 0.62, -5.6 - arch * 0.6), B(L * 0.95, -6.6)]);
    stroke(g, c.shade, 7, [B(-4, 4), B(L * 0.2, 7.4), B(L * 0.5, 9.4), B(L * 0.85, 11.6)]);
    if (c.saddle) blob(g, c.saddle, ...B(L * 0.45, -5.4), L * 0.58, 4.6, Math.atan2(ax[1], ax[0]));
    if (c.chest) blob(g, c.light, ...B(L + 5.4, 2.6), 3.4, 7.4, Math.atan2(ax[1], ax[0]) - 0.25);
    if (c.points) {
      blob(g, c.light, ...B(L + 3.4, 2.4), 2.2, 1.8);
      blob(g, c.light, ...B(L + 1.4, 3.4), 2.2, 1.8);
    }
    if (c.spots) for (const [x, y, r] of [[0.1, -2, 2.6], [0.38, -3.6, 3.2], [0.66, 0.6, 2.2], [0.86, -4.4, 1.8], [0.24, 2.8, 1.6], [0.52, 5.4, 1.4]]) blob(g, c.spots, ...B(L * x, y), r * 1.25, r);
  })]);
  parts.push([() => taper(g, neckA, 6.6, neckB, 4.8), c.coat]);
  // The white runs up the throat to the chin.
  if (c.chest && neckB[1] < neckA[1] - 2) {
    const nd = sub(neckB, neckA);
    const na = Math.atan2(nd[1], nd[0]);
    parts.push([null, () => clipTo(g, () => taper(g, neckA, 6.6, neckB, 4.8), () => blob(g, c.light, ...add(at(neckA, neckB, 0.68), [Math.cos(na + Math.PI / 2) * 4.6, Math.sin(na + Math.PI / 2) * 4.6]), 5.4, 3, na))]);
  }
  parts.push(...legParts(g, legs.hn, true, c.coat, nearLow, c));
  if (c.spots) parts.push([null, () => clipTo(g, () => taper(g, legs.hn[0], 7.4, legs.hn[1], 3.6), () => blob(g, c.spots, ...at(legs.hn[0], legs.hn[1], 0.35), 2.6, 2.1))]);
  parts.push(...legParts(g, legs.fn, false, c.coat, nearLow, c));
  // The head: the skull, the mouth's inside, the tongue, the lower jaw, the upper muzzle.
  const skull = () => {
    const [x, y] = hd(0, 0);
    g.ellipse(x, y, 6.4, 5.5, P.a, 0, TAU);
  };
  parts.push([skull, c.coat]);
  if (jawA > 0.03) parts.push([() => curve(g, [hd(3.6, 3), hd(12.3, 2.3 - snarl), jw(11.2, 2.9), jw(4, 3.2)]), '#3c0e10']);
  const tongue = P.tongue ?? 0;
  if (tongue > 0.02) {
    // Its own outline, drawn with its fill: in the group's shared outline pass, the neck and chest painted over it wherever it hung in
    // front of them, and the pink ran into his coat (Adrian, Dec 6: every Greg). The jaw and muzzle still cover its root.
    const tonguePath = () => curve(g, [jw(4.6, 3), jw(10.6, 3), jw(12.4 + tongue * 1.2, 3.6 + tongue * 1.2), jw(12.6 + tongue * 0.6, 6 + tongue * 3.4), jw(10.4 + tongue * 0.4, 6.4 + tongue * 2.6), jw(10, 4.6), jw(5.4, 4)]);
    parts.push([null, () => {
      g.beginPath();
      tonguePath();
      g.fillStyle = INK;
      g.strokeStyle = INK;
      g.lineWidth = OUT * 2;
      g.fill();
      g.stroke();
      g.fillStyle = '#d65e68';
      g.fill();
    }]);
  }
  const jaw = () => curve(g, [jw(2, 2.2), jw(11.2, 2.7), jw(11.7, 3.7), jw(9, 4.8), jw(3, 5.4), jw(0.4, 4)]);
  parts.push([jaw, c.coat]);
  // A goat's beard off the chin.
  if (c.goat) parts.push([() => curve(g, [jw(3, 4.6), jw(9, 4.2), jw(8.2, 6.6), jw(6.4, 10.4), jw(4.6, 11), jw(3.4, 8.2), jw(2.2, 5.8)]), c.light]);
  const muzzle = () =>
    curve(g, [hd(3.2, -4), hd(8, -3.2), hd(11.8, -2.4), hd(13.1, -0.4), hd(12.5, 2.4 - snarl * 1.2), hd(9, 3 - snarl), hd(5.2, 3.4 - snarl * 0.5), hd(1.5, 2.8)]);
  parts.push([muzzle, c.coat]);
  group(g, parts);

  limbShade(g, c, legs.hn, true);
  // Sitting, the haunch rounds out over the thigh.
  if (P.haunch) {
    g.globalAlpha = 0.6;
    g.strokeStyle = c.shade;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(H[0] + 0.6, H[1] + 0.4, 7.8, -Math.PI * 0.92, -Math.PI * 0.12);
    g.stroke();
    g.globalAlpha = 1;
  }
  limbShade(g, c, legs.fn, false);
  // The collar round the neck, Greg's tag or the pack's studs.
  if (!c.goat) collar(g, c, at(neckA, neckB, 0.5), neckA, neckB);
  face(g, c, P, hd, jw, skull, muzzle, jaw, snarl, tongue);
  ear(g, c, P, hd, 0, true);
  if (c.goat) {
    // The near horn over the ear: black, ringed with the years, a dull shine down its front.
    group(g, horn(g, hd, [0, 0]).map((p) => [p, c.horn]));
    g.globalAlpha = 0.5;
    stroke(g, '#6a6668', 0.7, [hd(1, -5.6), hd(-1.6, -8.6), hd(-5, -10.6)]);
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(0,0,0,.55)';
    g.lineWidth = 0.5;
    for (const [a, b] of [[[-0.4, -6.4], [1.6, -5.6]], [[-1.6, -7.8], [0.2, -7.4]], [[-3.2, -9], [-2.4, -10.2]]]) {
      g.beginPath();
      g.moveTo(...hd(...a));
      g.lineTo(...hd(...b));
      g.stroke();
    }
  }
}
// A goat's horn in the head's frame, rising off the brow and sweeping back: tapered segments (o shifts the far one).
function horn(g, hd, [ox, oy]) {
  const P = [[1, -4.6], [-0.4, -7.6], [-2.6, -10], [-5.4, -11.2], [-8, -10.6]].map(([x, y]) => hd(x + ox, y + oy));
  const R = [1.9, 1.5, 1.1, 0.7, 0.35];
  return P.slice(1).map((p, i) => () => taper(g, P[i], R[i], p, R[i + 1]));
}

function legParts(g, [a, b, cJ, d], hind, upper, lower, c) {
  const top = hind ? (c.lean ? 6.6 : 7.4) : 5.2;
  const parts = [
    [() => taper(g, a, top, b, hind ? 3.6 : 3), upper],
    [() => taper(g, b, hind ? 3.8 : 3, cJ, hind ? 1.9 : 2.2), upper],
    [() => taper(g, cJ, hind ? 1.9 : 2.1, d, 2), lower],
  ];
  // The paw: flat on the floor, tilted with the pastern in the air.
  const v = sub(d, cJ);
  const down = d[1] > -2.3;
  const ang = down ? 0 : Math.atan2(v[1], v[0]) - Math.PI / 2;
  if (c.goat) parts.push([() => g.ellipse(d[0] + Math.cos(ang) * 0.6, d[1] + Math.sin(ang) * 0.6, 2.4, 2, ang, 0, TAU), c.hoof]);
  else parts.push([() => g.ellipse(d[0] + Math.cos(ang) * 0.9, d[1] + Math.sin(ang) * 0.9, 3.3, 2.1, ang, 0, TAU), lower]);
  return parts;
}
function limbShade(g, c, [a, b, cJ, d], hind) {
  // Where a leg lies over the body a real dog shows only a crease: the stifle's line down the flank, the elbow behind the forearm.
  const dir = (p, q) => {
    const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / n, (q[1] - p[1]) / n];
  };
  const u = dir(a, b);
  const v = dir(b, cJ);
  const off = (p, w, k) => [p[0] + w[0] * k, p[1] + w[1] * k];
  g.globalAlpha = 0.6;
  if (hind) {
    const front = [u[1], -u[0]];
    stroke(g, c.shade, 1.1, [off(at(a, b, 0.3), front, 5.4), off(off(b, front, 3.3), u, -0.8), off(off(b, front, 2), v, 2.4)]);
  } else {
    const back = [-u[1], u[0]];
    stroke(g, c.shade, 1, [off(off(b, back, 1.6), u, -3.4), off(b, back, 2.7), off(off(b, back, 1.6), v, 2.6)]);
  }
  g.globalAlpha = 1;
  // Toes on the near paws.
  if (d[1] > -2.3) {
    g.strokeStyle = INK;
    g.lineWidth = 0.6;
    for (const k of c.goat ? [0.6] : [1.6, 3]) {
      g.beginPath();
      g.moveTo(d[0] + k, d[1] + 0.2);
      g.lineTo(d[0] + k - 0.3, d[1] + 1.8);
      g.stroke();
    }
  }
}

function tailPoints(c, base, [a0, curl, len = 1]) {
  const kind = c.tail;
  const seg = (kind === 'brush' ? 3.3 : kind === 'plume' ? 3.1 : 3) * len;
  const pts = [base];
  let a = a0;
  for (let i = 0; i < 6; i++) {
    pts.push(add(pts[i], [Math.cos(a) * seg, Math.sin(a) * seg]));
    a += curl;
  }
  return pts;
}
function tailParts(g, c, pts) {
  const r0 = c.tail === 'brush' ? 2.9 : c.tail === 'plume' ? 2.5 : 2.2;
  const r1 = c.tail === 'brush' ? 1.5 : 0.8;
  const parts = [];
  // The plume and the brush hang their fur under the tail.
  if (c.tail === 'plume' || c.tail === 'brush') {
    const under = pts.slice(1).map((p, i) => [p[0], p[1] + (c.tail === 'brush' ? 1.4 : 1.1) + i * 0.1]);
    parts.push([() => fringe(g, under, c.tail === 'brush' ? 2.2 : 2.4, 1), c.coat]);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const tipSeg = c.tip && i >= pts.length - 3;
    parts.push([() => taper(g, pts[i], mix(r0, r1, i / (pts.length - 1)), pts[i + 1], mix(r0, r1, (i + 1) / (pts.length - 1))), tipSeg ? c.light : c.tail === 'brush' && i > 2 ? c.shade : c.coat]);
  }
  return parts;
}

// Ears: Greg's fold over, the guards' stand, the hounds' drop. ear: 0 easy, 1 pinned back; up: 0 slack, 1 alert.
function ear(g, c, P, hd, back, near = false) {
  const pin = P.ear ?? 0.2, up = P.up ?? 0.5;
  const base = c.ears === 'prick' ? hd(-1.4 - back * 0.4, -5 + back * 0.3) : hd(-1.2, -3.8);
  const lift = c.ears === 'prick' ? 0 : up;
  const ang = c.ears === 'goat' ? P.a + Math.PI + 0.15 - up * 0.25 + (P.flap ?? 0) : P.a + (c.ears === 'prick' ? mix(-0.15, 1.25, pin) - up * 0.1 : mix(0.15 - lift * 0.5, 1.1, pin)) + (P.flap ?? 0);
  const shape =
    c.ears === 'goat'
      ? [[-1, 1], [2, -1.4], [6, -1.4], [8.4, 0.2], [6, 1.8], [2, 2]]
      : c.ears === 'prick'
      ? [[-2.8, 0.4], [-1.6, -5], [-0.4, -10], [0.6, -9.4], [2.4, -4], [2.8, 0]]
      : c.ears === 'fold'
        ? [[-2.4, 0.2], [1.4, -1.2 - lift], [4.2, 0.8 - lift], [3.6, 4.4], [1.8, 6.6], [-0.6, 5.4], [-2.4, 2.6]]
        : [[-2.6, -0.4], [1.4, -1.2], [3.8, 1.6], [4, 6.4], [2.4, 10.2], [-0.6, 10.4], [-2.8, 5.6]];
  const pts = shape.map(([x, y]) => [base[0] + x * Math.cos(ang) - y * Math.sin(ang), base[1] + x * Math.sin(ang) + y * Math.cos(ang)]);
  if (!near) return curve(g, pts);
  g.beginPath();
  curve(g, pts);
  g.fillStyle = c.ear;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.stroke();
  // The inside of a standing ear, the fold's crease on the others.
  g.save();
  g.beginPath();
  curve(g, pts);
  g.clip();
  if (c.ears === 'prick') {
    const inner = [[-1.2, 0], [-0.6, -5.6], [0.4, -7.6], [1.4, -3.6], [1.2, 0]].map(([x, y]) => [base[0] + x * Math.cos(ang) - y * Math.sin(ang), base[1] + x * Math.sin(ang) + y * Math.cos(ang)]);
    g.beginPath();
    curve(g, inner);
    g.fillStyle = c.lightShade;
    g.globalAlpha = 0.55;
    g.fill();
  } else {
    // Light catches the fold along its top.
    g.globalAlpha = 0.45;
    stroke(g, c.lit === c.ear ? c.light : c.lit, 1.4, [pts[0], pts[1], pts[2]]);
  }
  g.restore();
}

function collar(g, c, m, a, b) {
  const d = sub(b, a);
  const n = Math.hypot(d[0], d[1]) || 1;
  const u = [d[0] / n, d[1] / n];
  const p = [-u[1], u[0]];
  const r = 5.6;
  const top = [m[0] - p[0] * r, m[1] - p[1] * r];
  const bot = [m[0] + p[0] * r, m[1] + p[1] * r];
  const mid = [m[0] - u[0] * 0.8, m[1] - u[1] * 0.8];
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(...top);
  g.quadraticCurveTo(...mid, ...bot);
  g.stroke();
  g.strokeStyle = c.collar;
  g.lineWidth = 1.8;
  g.stroke();
  if (c.friendly) {
    g.beginPath();
    g.arc(bot[0] + 0.4, bot[1] + 1.8, 1.4, 0, TAU);
    g.fillStyle = GOLD;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.stroke();
  } else {
    g.fillStyle = '#c9cdd2';
    for (const k of [0.25, 0.5, 0.75]) {
      const q = [mix(top[0], bot[0], k) - u[0] * 0.5, mix(top[1], bot[1], k) - u[1] * 0.5];
      g.fillRect(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2);
    }
  }
}

function face(g, c, P, hd, jw, skull, muzzle, jaw, snarl, tongue) {
  // The skull's light and shade, then the markings: Greg's white muzzle and blaze, the black dog's tan, the shepherd's mask.
  clipTo(g, skull, () => {
    blob(g, c.lit, ...hd(1, -3.4), 4, 2, P.a);
    blob(g, c.shade, ...hd(-4.6, 1.6), 3, 4.4, P.a);
  });
  const mark = c.blaze || c.points ? c.light : c.mask;
  if (mark) {
    clipTo(g, muzzle, () => {
      g.beginPath();
      curve(g, [hd(c.blaze ? 5 : 6.4, -4), hd(14, -4), hd(14, 4), hd(c.blaze ? 4 : 6, 4)]);
      g.fillStyle = mark;
      g.fill();
    });
    clipTo(g, jaw, () => {
      g.beginPath();
      curve(g, [jw(0, 1), jw(13, 1), jw(13, 7), jw(0, 7)]);
      g.fillStyle = mark;
      g.fill();
    });
    if (c.blaze) {
      clipTo(g, skull, () => {
        g.beginPath();
        curve(g, [hd(5.4, -1.6), hd(3, -3.2), hd(-1.6, -5.8), hd(0, -6.2), hd(4, -4.4), hd(6.4, -3)]);
        g.fillStyle = c.light;
        g.fill();
      });
    }
  }
  if (c.spots) clipTo(g, skull, () => blob(g, c.spots, ...hd(-2.6, -1), 3, 2.6, P.a));
  // Nose leather, the lip line, whisker spots.
  const nose = hd(12.6, -0.9);
  if (c.goat) blob(g, '#3e393a', ...nose, 1.4, 1.1, P.a);
  else {
    blob(g, INK, ...nose, 2, 1.55, P.a);
    blob(g, '#6b6b72', ...hd(12.1, -1.6), 0.7, 0.38, P.a);
  }
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.beginPath();
  curve(g, [hd(5.2, 3.4 - snarl * 0.5), hd(9, 3 - snarl), hd(12.5, 2.4 - snarl * 1.2)], false);
  g.stroke();
  if (!c.goat) for (const [x, y] of [[8.4, 1.2], [9.6, 1], [9, 0.2]]) blob(g, 'rgba(0,0,0,.35)', ...hd(x, y), 0.35, 0.35);
  // A snarl: the lip up off the teeth, gums, the canines, wrinkles on the nose.
  if (snarl > 0.05) {
    g.beginPath();
    curve(g, [hd(5.6, 3.2 - snarl * 0.5), hd(9, 2.8 - snarl), hd(12.3, 2.2 - snarl * 1.2), hd(12.3, 2.6), hd(9, 3.4), hd(5.6, 3.6)]);
    g.fillStyle = '#b7495a';
    g.fill();
    g.fillStyle = '#f2ecdf';
    g.beginPath();
    curve(g, [hd(6, 3.3 - snarl * 0.25), hd(12.2, 2.6 - snarl * 0.6), hd(12.2, 3.1), hd(6, 3.7)]);
    g.fill();
    for (const [x, len] of [[11.2, 2.4], [6.8, 1.6]]) {
      g.beginPath();
      g.moveTo(...hd(x - 0.6, 2.6 - snarl * 0.5));
      g.lineTo(...hd(x + 0.6, 2.6 - snarl * 0.5));
      g.lineTo(...hd(x, 2.6 + len * snarl));
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.4;
      g.stroke();
    }
    if ((P.jaw ?? 0) > 0.1) {
      g.beginPath();
      g.moveTo(...jw(10.2, 2.8));
      g.lineTo(...jw(11, 2.8));
      g.lineTo(...jw(10.6, 1));
      g.closePath();
      g.fill();
    }
    g.strokeStyle = c.shade;
    g.lineWidth = 0.7;
    for (const x of [6.4, 7.8, 9.2]) {
      g.beginPath();
      curve(g, [hd(x - 0.8, -2.4), hd(x, -3.4), hd(x + 0.8, -2.6)], false);
      g.stroke();
    }
  }
  if (tongue > 0.02) {
    g.strokeStyle = '#a63c4a';
    g.lineWidth = 0.6;
    g.beginPath();
    // The crease starts where the tongue hangs out past the jaw: from under it (x 7) it ran across his chin (Adrian, Dec 6).
    curve(g, [jw(11, 4.6 + tongue), jw(11.8, 5.4 + tongue * 2.4)], false);
    g.stroke();
  }
  // The eye: almond, dark brown with a ring, a shine; shut, a soft line. The brow above it.
  const open = P.eye ?? 1;
  const E = hd(4.3, -2.3);
  if (open > 0.15) {
    const w = 3, h = 1.9 * open;
    g.save();
    g.translate(...E);
    g.rotate(P.a - 0.12);
    g.beginPath();
    g.moveTo(-w / 2, 0);
    g.quadraticCurveTo(0, -h, w / 2, -0.2);
    g.quadraticCurveTo(0, h * 0.9, -w / 2, 0);
    g.closePath();
    g.fillStyle = '#1b0f07';
    g.fill();
    g.clip();
    blob(g, c.eye, 0.35, 0, 1.15, 1.15);
    blob(g, INK, 0.35, 0, c.goat ? 1 : 0.62, c.goat ? 0.32 : 0.62);
    blob(g, '#ffffff', 0.85, -0.45, 0.38, 0.3);
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 0.7;
    g.beginPath();
    g.save();
    g.translate(...E);
    g.rotate(P.a - 0.12);
    g.moveTo(-w / 2 - 0.2, 0.1);
    g.quadraticCurveTo(0, -h - 0.2, w / 2 + 0.2, -0.3);
    g.restore();
    g.stroke();
  } else {
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.beginPath();
    curve(g, [hd(2.8, -2.2), hd(4.3, -1.5), hd(5.8, -2.2)], false);
    g.stroke();
  }
  const brow = P.brow ?? 0;
  g.strokeStyle = c.points ? c.light : c.shade;
  g.lineWidth = c.points ? 1.6 : 1.1;
  g.beginPath();
  curve(g, [hd(2.4, -4.2 - brow * 0.3 + Math.max(0, -brow) * 0.4), hd(4, -4.9 + brow * 0.1), hd(5.8, -4.1 + brow * 0.9 - Math.max(0, -brow) * 0.9)], false);
  g.stroke();
}

// ---------- Poses ----------
// Each takes the cycle's 0..1 and the coat and returns the skeleton: hip H and shoulder S, each paw with its pastern (wrist or hock to paw),
// the head's centre C and angle a, and the face.

const PAW = -2;
const base = (c) => ({
  H: [-12, -21], S: [10, -21.5], arch: 0, br: 0, hack: 0,
  hf: [[-10, PAW], [2.6, 6.6]], hn: [[-14.4, PAW], [2.6, 6.6]], ff: [[7.6, PAW], [1, 3.6]], fn: [[10.8, PAW], [1, 3.6]],
  C: [18.6, -33.6], a: 0, jaw: 0, tongue: 0, snarl: 0, ear: 0.2, up: 0.5, eye: 1, brow: 0, tail: [Math.PI + 0.4, 0.1],
  ...(c.friendly ? {} : { up: 1, ear: 0.05 }),
});
const blink = (u, at = 0.9) => (Math.abs(u - at) < 0.022 ? 0.05 : Math.abs(u - at) < 0.04 ? 0.5 : 1);

// Gaits: every paw's stance slides back at one speed (r over beta), so feet stay planted. Ground speed is 2r / (beta * ms) at size 1:
// the gallop about 190 px/s (dogs chase at 210-270), the trot about 105 (Greg trots at 110), the walk about 60 (house dogs patrol at 48 x 0.8).
const GAITS = {
  run: { beta: 0.3, r: 10.5, off: [0, 0.09, 0.42, 0.5], lift: 1, ms: 370 },
  trot: { beta: 0.46, r: 9, off: [0.5, 0, 0, 0.5], lift: 0.6, ms: 380 },
  walk: { beta: 0.62, r: 9, off: [0.5, 0, 0.75, 0.25], lift: 0.42, ms: 480 },
};
// Keys through the swing: [s, x off the centre in r, height], and the pastern through it.
const SWING = {
  hind: [[0, -1, 0], [0.25, -1.2, 7], [0.55, -0.25, 10], [0.8, 1.15, 5], [1, 1, 0]],
  fore: [[0, -1, 0], [0.25, -0.9, 9], [0.5, 0.1, 10], [0.78, 1.45, 5], [1, 1, 0]],
  hindV: [[0, -1, 6.8], [0.3, 2, 6.2], [0.55, 4.8, 4.6], [0.8, 3.6, 5.8], [1, 2.6, 6.6]],
  foreV: [[0, 0.2, 3.7], [0.25, -3, 2.3], [0.5, -1.5, 3.2], [0.78, 2.6, 2.8], [1, 1, 3.6]],
};
function keyed(keys, s) {
  let i = 0;
  while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const k = ease((s - a[0]) / (b[0] - a[0]));
  return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
}
function stride(G, u, hind, anchor, center) {
  const s0 = ((u % 1) + 1) % 1;
  if (s0 < G.beta) {
    const k = s0 / G.beta;
    const v = hind ? [mix(2.6, -1, k), mix(6.6, 6.8, k)] : [mix(1.2, 0.2, k), 3.6];
    return [[anchor + center + G.r * (1 - 2 * k), PAW], v];
  }
  const s = (s0 - G.beta) / (1 - G.beta);
  const [x, y] = keyed(hind ? SWING.hind : SWING.fore, s);
  const v = keyed(hind ? SWING.hindV : SWING.foreV, s);
  const low = 0.45 + G.lift * 0.55;
  return [[anchor + center + x * G.r, PAW - y * G.lift], [mix(hind ? 2.6 : 1, v[0], low), mix(hind ? 6.6 : 3.6, v[1], low)]];
}
function gait(name, u, c) {
  const G = GAITS[name];
  const P = base(c);
  const run = name === 'run';
  const e = run ? Math.cos(TAU * (u - 0.3)) : 0;
  const L = 22 + 3 * e;
  const bob = run ? -1.7 * Math.cos(2 * TAU * (u - 0.3)) : name === 'trot' ? 0.9 * Math.cos(2 * TAU * (u - 0.23)) : 0.45 * Math.cos(2 * TAU * (u - 0.3));
  const pitch = run ? -0.09 * wave(u, 1, 0.05) : 0.02 * wave(u, 2);
  const M = [-1, -21.5 + bob + (name === 'walk' && !c.friendly ? 0.8 : 0)];
  P.H = [M[0] - (Math.cos(pitch) * L) / 2, M[1] - (Math.sin(pitch) * L) / 2];
  P.S = [M[0] + (Math.cos(pitch) * L) / 2, M[1] + (Math.sin(pitch) * L) / 2];
  P.arch = Math.max(0, -e) * 2.4;
  const [hf, hn, ff, fn] = G.off;
  P.hf = stride(G, u - hf, true, -12, run ? 2.5 : 0);
  P.hn = stride(G, u - hn, true, -12, run ? 2 : -1);
  P.ff = stride(G, u - ff, false, 10, run ? -1.5 : 0);
  P.fn = stride(G, u - fn, false, 10, run ? -1 : 0.8);
  if (run) {
    P.C = add(P.S, [9.6, -8.6 + 1.2 * wave(u)]);
    P.a = 0.12 + 0.05 * wave(u, 1, 0.25);
    P.ear = 0.8 + 0.12 * wave(u);
    P.flap = 0.12 * wave(u, 1, 0.2);
    P.tail = [Math.PI + 0.1 + 0.18 * wave(u), 0.1, 0.95];
    if (c.friendly) Object.assign(P, { jaw: 0.42, tongue: 0.75 + 0.25 * wave(u, 2), brow: 0.1 });
    else Object.assign(P, { jaw: 0.34, snarl: 0.8, brow: 0.9, ear: 0.95 });
  } else {
    const nod = name === 'trot' ? wave(u, 2) : wave(u, 2, 0.1);
    P.C = add(P.S, name === 'walk' && !c.friendly ? [10, -9 + 0.6 * nod] : [9, -11.6 + 0.7 * nod]);
    P.a = (name === 'walk' && !c.friendly ? 0.18 : 0) + 0.03 * nod;
    P.eye = blink(u, 0.7);
    if (c.friendly) Object.assign(P, { jaw: 0.3, tongue: 0.55, tail: [Math.PI + 0.6 + 0.3 * wave(u, 2), 0.14] });
    else P.tail = [Math.PI + 0.22 + 0.05 * wave(u, 2), 0.05];
  }
  return P;
}

const POSES = {
  run: (u, c) => gait('run', u, c),
  trot: (u, c) => gait('trot', u, c),
  walk: (u, c) => gait('walk', u, c),
  // Standing: breathing; Greg pants and wags, the guards stand alert, ears up, tail steady; both blink and look about.
  stand(u, c) {
    const P = base(c);
    const look = ease(Math.max(0, Math.min(1, Math.sin(TAU * (u - 0.35)) * 2)));
    if (c.friendly) {
      const pant = wave(u, 6);
      Object.assign(P, { br: (pant + 1) * 0.5, jaw: 0.3 + 0.06 * pant, tongue: 0.7 + 0.08 * pant, tail: [Math.PI + 0.42 + 0.4 * wave(u, 8), 0.22] });
    } else Object.assign(P, { br: (wave(u, 2) + 1) * 0.4, brow: 0.35, tail: [Math.PI + 0.24 + 0.05 * wave(u, 1), 0.06] });
    P.C = add(P.C, [0.6 * look, -0.8 * look]);
    P.a = (c.friendly ? 0.04 : -0.06) - 0.08 * look;
    P.eye = blink(u);
    return P;
  },
  // Sitting: haunches down, front legs straight, the tail along the floor (Greg's sweeps it), a tilt of the head.
  sit(u, c) {
    const P = base(c);
    P.H = [-10, -8.8];
    P.S = [4, -24.4];
    P.haunch = true;
    P.hn = [[-3.6, PAW], [7, 0.4]];
    P.hf = [[-1.2, PAW - 0.4], [7, 0.4]];
    P.fn = [[7.4, PAW], [0.9, 3.6]];
    P.ff = [[4.4, PAW], [0.9, 3.6]];
    const tilt = ease(Math.max(0, Math.min(1, Math.sin(TAU * (u - 0.45)) * 2.4)));
    P.C = add(P.S, [7.6, -12.4 - 0.6 * tilt]);
    P.a = (c.friendly ? 0 : -0.08) + 0.16 * tilt;
    P.eye = blink(u, 0.2);
    if (c.friendly) {
      const pant = wave(u, 6);
      Object.assign(P, { br: (pant + 1) * 0.5, jaw: 0.32 + 0.06 * pant, tongue: 0.75 + 0.08 * pant, tail: [Math.PI - 1.15 + 0.07 * wave(u, 4), 0.25, 0.75] });
    } else Object.assign(P, { br: (wave(u, 2) + 1) * 0.4, brow: 0.3, tail: [Math.PI - 1.15, 0.25, 0.75] });
    return P;
  },
  // Asleep: lying down, chin on the paws, eyes shut, the slow rise of breathing, an ear that twitches once.
  sleep(u, c) {
    const P = base(c);
    const b = (wave(u, 1) + 1) / 2;
    P.H = [-12, -8.6 - b * 0.5];
    P.S = [9, -9 - b * 0.4];
    P.squash = 0.66;
    P.br = b;
    P.hn = [[-7.6, PAW], [7, 0.4]];
    P.hf = [[-5, PAW - 0.4], [7, 0.4]];
    P.fn = [[21.6, PAW], [3.6, 0.2]];
    P.ff = [[18.4, PAW - 0.4], [3.6, 0.2]];
    P.C = [20.6, -7.6 - b * 0.3];
    P.a = 0.14;
    Object.assign(P, { eye: 0, ear: 0.7, up: 0, brow: -0.2, tail: [Math.PI - 0.72, 0.17, 0.78] });
    P.flap = u > 0.6 && u < 0.66 ? -0.25 : 0;
    return P;
  },
  // In the air: forelegs reaching, hind legs trailing, ears streaming; the guards lunge with their teeth bared.
  leap(u, c) {
    const P = base(c);
    P.H = [-12, -25];
    P.S = [10, -27.5];
    P.fn = [add(P.S, [17, 6]), [3, 1.5]];
    P.ff = [add(P.S, [14, 9]), [2.6, 2.4]];
    P.hn = [add(P.H, [-17, 9]), [-5, 2]];
    P.hf = [add(P.H, [-14, 12]), [-4.5, 3]];
    P.C = add(P.S, [10, -7]);
    P.a = 0.05;
    P.ear = 0.95;
    P.flap = 0.14 * wave(u);
    P.tail = [Math.PI + 0.08 + 0.06 * wave(u), 0.03];
    if (c.friendly) Object.assign(P, { jaw: 0.45, tongue: 0.7 });
    else Object.assign(P, { jaw: 0.6, snarl: 1, brow: 1 });
    return P;
  },
  // A bark: braced on the front feet, the head thrown up and forward, the mouth wide, then shut.
  bark(u, c) {
    const P = base(c);
    const k = u < 0.4 ? Math.sin((Math.PI * u) / 0.4) : 0;
    P.H = [-12.4, -20.6];
    P.S = [10, -21.8 - 0.8 * k];
    P.fn = [[13.6, PAW], [1.8, 3.5]];
    P.ff = [[10.6, PAW], [1.8, 3.5]];
    P.C = add(P.S, [9 + 2 * k, -12.4 - 1.4 * k]);
    P.a = -0.08 - 0.22 * k;
    Object.assign(P, { jaw: 0.08 + 0.84 * k, snarl: c.friendly ? 0.3 * k : 0.85, brow: c.friendly ? 0.4 : 0.9, up: 1, ear: c.friendly ? 0.1 : 0.4, hack: c.friendly ? 0 : 0.6 });
    P.tail = [Math.PI + 0.75 + 0.08 * wave(u, 2), 0.08];
    return P;
  },
  // A growl: crouched, head low, ears flat, the lip up off the teeth, the hackles raised, trembling.
  growl(u, c) {
    const P = base(c);
    const q = wave(u, 2) * 0.25;
    P.H = [-12.6, -19.2 + q * 0.3];
    P.S = [9, -18.2];
    P.fn = [[12.4, PAW], [1.6, 3.4]];
    P.ff = [[9.2, PAW], [1.6, 3.4]];
    P.hn = [[-15.6, PAW], [2.8, 6.4]];
    P.C = add(P.S, [10.4, -7.2]);
    P.a = -0.06;
    Object.assign(P, { jaw: 0.14 + q * 0.1, snarl: 0.92 + q * 0.3, brow: 1, ear: 1, up: 0, eye: 0.72, hack: 1, tail: [Math.PI - 0.22, 0.02] });
    return P;
  },
  // Sniffing the floor: nose down, working left and right, the tail going slowly.
  sniff(u, c) {
    const P = base(c);
    P.S = [10, -20.4];
    P.C = add(P.S, [11.4 + 1.6 * wave(u), 12.6 + 0.4 * wave(u, 8)]);
    P.a = 0.85 + 0.04 * wave(u, 8);
    Object.assign(P, { ear: 0.15, up: 0.2, eye: 0.8, tail: [Math.PI + 0.3 + 0.16 * wave(u, 2), 0.08] });
    return P;
  },
  // Swimming: the head up, the forelegs paddling under the chest, the hind legs kicking, the tail straight back.
  swim(u, c) {
    const P = base(c);
    P.H = [-12, -16];
    P.S = [10, -19.6];
    const paddle = (ph, s) => [add(s, [5 + 6 * Math.cos(TAU * (u + ph)), 10 + 4 * Math.sin(TAU * (u + ph))]), [2.4, 2.8]];
    P.fn = paddle(0, P.S);
    P.ff = paddle(0.5, P.S);
    const kick = (ph) => [add(P.H, [-6 + 6 * Math.cos(TAU * (u + ph)), 12 + 3 * Math.sin(TAU * (u + ph))]), [2.2, 5.6]];
    P.hn = kick(0.25);
    P.hf = kick(0.75);
    P.C = add(P.S, [8.6, -12.4]);
    P.a = -0.24;
    Object.assign(P, { ear: 0.55, up: 0, tail: [Math.PI + 0.04, 0.01] });
    return P;
  },
};

// Old frame numbers (0, 1 run; 2 stand; 3 leap; 4 asleep; 5 sit) still work; 6 on are new.
const FRAMES = ['run', 'run', 'stand', 'leap', 'sleep', 'sit', 'bark', 'growl', 'sniff', 'trot', 'walk', 'swim'];
export const DOG = { RUN: 0, STAND: 2, LEAP: 3, SLEEP: 4, SIT: 5, BARK: 6, GROWL: 7, SNIFF: 8, TROT: 9, WALK: 10, SWIM: 11 };
// [frames in a cycle, cycle ms]
const CYCLE = { run: [14, 370], trot: [12, 380], walk: [16, 480], stand: [32, 2400], sit: [32, 2400], sleep: [16, 3600], leap: [4, 260], bark: [12, 640], growl: [8, 560], sniff: [16, 1600], swim: [12, 680] };
const BOX = [-46, -58, 96, 62];

const dogSprite = (name, k, look) =>
  sprite(`hd${name}${k}c${look}`, BOX, (g) => {
    const c = DOG_COATS[look];
    paintDog(g, c, POSES[name](k / CYCLE[name][0], c));
  });

// f: facing (1 right, -1 left). t: the clock the cycles run on (the page's by default). Dogs of other coats and sizes run out of step.
export function drawHound(g, x, y, f, frame, look = 0, size = 1, alpha = 1, t = performance.now()) {
  const name = FRAMES[frame] ?? 'stand';
  const [n, ms] = CYCLE[name];
  const k = ((Math.floor((t / ms + look * 0.29 + size * 0.37) * n) % n) + n) % n;
  g.save();
  g.translate(x, y);
  g.scale(f * size, size);
  if (alpha !== 1) g.globalAlpha *= alpha;
  stamp(g, dogSprite(name, k, look));
  g.restore();
}

// ---------- Goats ----------
// The mountain goats on Area 7's way down (Dec 1, Adrian: the old ones looked cheap, make them like the dogs): the dogs' skeleton, gaits
// and painting with a goat's build: a shaggy cream coat with a shoulder hump and a skirt, black horns swept back, a beard, ears out under
// the horns, a tuft of a tail, black hooves, amber eyes with a bar for a pupil. Mine, unseen.
export const GOAT = {
  coat: '#e6dcc6', lit: '#fbf6ea', shade: '#ada085', light: '#f4ede0', lightShade: '#cfc4ab', ear: '#ddd2bb', eye: '#c08f2e',
  horn: '#2a2728', hornShade: '#1a1819', hoof: '#242022', ears: 'goat', tail: 'stub', muzzle: 1.22, fur: true, goat: true,
};
// stand: breathing, looking about; graze: head down, cropping; walk and leap: the dogs'.
const GOAT_CYCLE = { stand: [32, 3200], graze: [16, 2400], walk: CYCLE.walk, leap: CYCLE.leap };
function goatPose(name, u) {
  const P = POSES[name === 'graze' ? 'stand' : name](u, GOAT);
  if (name === 'graze') {
    P.C = add(P.S, [10.6 + 0.8 * wave(u), 12.8 + 0.5 * wave(u, 2)]);
    P.a = 0.95 + 0.05 * wave(u, 2);
    P.eye = blink(u, 0.4);
  }
  const chew = name === 'graze' ? 0.05 * (1 + wave(u, 8)) : 0;
  Object.assign(P, { jaw: chew, tongue: 0, snarl: 0, brow: 0, hack: 0.6, ear: 0.3, tail: [Math.PI + 1.2 + 0.12 * wave(u, 3), 0.1, 0.45] });
  return P;
}
const goatSprite = (name, k) => sprite(`hgoat${name}${k}`, BOX, (g) => paintDog(g, GOAT, goatPose(name, k / GOAT_CYCLE[name][0])));
// pose: 'stand', 'graze', 'walk' or 'leap'. seed puts goats out of step.
export function drawGoat(g, x, y, f, pose = 'stand', size = 1, t = performance.now(), seed = 0) {
  const [n, ms] = GOAT_CYCLE[pose];
  const k = ((Math.floor((t / ms + seed * 0.37) * n) % n) + n) % n;
  g.save();
  g.translate(x, y);
  g.scale(f * size, size);
  stamp(g, goatSprite(pose, k));
  g.restore();
}
