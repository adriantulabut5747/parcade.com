// Netting (Dec 8, Adrian: a netted bear, log, person and croc, "smooth and real looking, no gaps or errors, netted properly"): every net
// that has hold of something is one diamond mesh laid over that thing's own outline. The outline is read off its sprite (the alpha, per
// column), then a ball is rolled over it, so the net bridges what's narrower than the ball (between the ears, the neck) and follows the
// rest, never inside the body and never off it. Two ways a net holds:
//   drape: thrown over: across the back, down the flanks to a hem under the body, brass weights along it (Ken's thrown net).
//   wrap:  bound round: over the top and under the belly, gathered and knotted at both ends, the tails hanging.
// The mesh bunches where the body turns away (its crest, its ends), so it reads as wrapped round something round. Baked per shape in
// FRAMES frames (the cords stretching and easing as the thing inside strains) and stamped; `netLife` drops it on and lets it go.
// Every look here is mine, unseen.
import { sprite, stamp } from './heroes.js';
import { hgrad, vgrad } from './paint.js';

const FRAMES = 6;
const FRAME_MS = 115;
const LINE_D = 'rgba(36,24,10,.78)';
const LINE = '#cdbb8c';
const KNOT_D = '#2b1f10';
const KNOT = '#c8b37e';

// A sprite's outline: for every world column from its box's left, the highest and lowest opaque point (null where it's clear).
const colCache = new WeakMap();
export function columnsOf(c) {
  let o = colCache.get(c);
  if (o) return o;
  const [bx, by, bw] = c.box;
  const sc = c.width / bw;
  const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
  const t = [];
  const b = [];
  for (let X = 0; X <= Math.floor(bw); X++) {
    let top = null;
    let bot = null;
    for (let px = Math.max(0, Math.round(X * sc) - 1); px <= Math.min(c.width - 1, Math.round(X * sc) + 1); px++) {
      for (let py = 0; py < c.height; py++) {
        if (d[(py * c.width + px) * 4 + 3] < 110) continue;
        const y = by + py / sc;
        if (top === null || y < top) top = y;
        if (bot === null || y > bot) bot = y;
      }
    }
    t.push(top);
    b.push(bot);
  }
  o = { x0: bx, t, b };
  colCache.set(c, o);
  return o;
}

// The ball rolled over a profile ys (one per unit), from above (up) or from below: what a cord stretched over it rests on.
function rolled(ys, R, up) {
  const f = up ? ys : ys.map((y) => -y);
  const n = f.length;
  const cen = new Array(n);
  for (let i = 0; i < n; i++) {
    let m = Infinity;
    for (let d = -R; d <= R; d++) {
      const k = i + d;
      if (k < 0 || k >= n) continue;
      m = Math.min(m, f[k] - Math.sqrt(R * R - d * d));
    }
    cen[i] = m;
  }
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    let m = -Infinity;
    for (let d = -R; d <= R; d++) {
      const k = i + d;
      if (k < 0 || k >= n) continue;
      m = Math.max(m, cen[k] + Math.sqrt(R * R - d * d));
    }
    out[i] = Math.min(m, f[i]);
  }
  return up ? out : out.map((y) => -y);
}
const at = (arr, i) => {
  const k = Math.max(0, Math.min(arr.length - 1.001, i));
  const j = Math.floor(k);
  return arr[j] + (arr[j + 1] - arr[j]) * (k - j);
};
const ease = (u) => u * u * (3 - 2 * u);

// The net's shape over a body: its columns (columnsOf, or made by hand), how it holds, how big its mesh.
// o: { mode: 'drape' | 'wrap', cell, R (the ball), ground (drape: the hem's y), lift (how far off the body), gather (wrap: the knots
// out past each end) }.
function shapeOf(cols, o) {
  const idx = [];
  cols.t.forEach((y, i) => y !== null && idx.push(i));
  const i0 = idx[0];
  const i1 = idx.at(-1);
  const G = o.ground ?? 0;
  const lift = o.lift ?? 1.2;
  const top = [];
  const bot = [];
  for (let i = i0; i <= i1; i++) {
    top.push(cols.t[i] ?? G);
    bot.push(cols.b[i] ?? cols.t[i] ?? G);
  }
  const T = rolled(top, o.R ?? 7, true).map((y) => y - lift);
  // A drape's hem runs under the body: a ball rolled along the underside bridges between the legs, and the hem sags from that toward
  // the ground under its weights (under the chin, under the belly), never below it.
  const B = o.mode === 'wrap' ? rolled(bot, o.R ?? 7, false).map((y) => y + lift) : rolled(bot, o.Rb ?? 16, false).map((y) => Math.min(G, y + (G - y) * (o.sag ?? 0.3)));
  // A drape closes round each end (the snout, the rump, the shoulders) in a round cap: no straight edge anywhere.
  const cap = o.mode === 'wrap' ? 0 : o.cap ?? 6;
  const ends = (e) => {
    const out = [];
    for (let d = cap; d >= 1; d--) {
      const h = Math.sqrt(1 - (d / (cap + 0.5)) ** 2);
      const mid = T[e] + (B[e] - T[e]) * 0.6;
      out.push([mid - (mid - T[e]) * h, mid + (B[e] - mid) * h]);
    }
    return out;
  };
  const head = ends(0);
  const tail = ends(T.length - 1).reverse();
  const TT = [...head.map((p) => p[0]), ...T, ...tail.map((p) => p[0])];
  const BB = [...head.map((p) => p[1]), ...B, ...tail.map((p) => p[1])];
  return { x0: cols.x0 + i0 - cap, x1: cols.x0 + i1 + cap, T: TT, B: BB, G, mode: o.mode, cell: o.cell ?? 8, gather: o.mode === 'wrap' ? o.gather ?? 8 : 0 };
}

// A point of the mesh: u along the body, v from its crest (0) down to the hem or round to its underside (1). ph: the strain's phase.
function meshAt(S, u, v, ph) {
  const W = S.x1 - S.x0;
  let x;
  let y;
  if (S.mode === 'drape') {
    x = S.x0 + W * (0.5 * u + 0.5 * (0.5 - 0.5 * Math.cos(Math.PI * u)));
    const t = at(S.T, x - S.x0);
    y = t + (at(S.B, x - S.x0) - t) * (0.65 * v + 0.35 * (1 - Math.cos((Math.PI * v) / 2)));
    // The hem scallops: down at each weight, drawn up between them.
    y -= 1.7 * Math.cos((Math.PI * u * S.nu) / S.every) ** 2 * v ** 3;
    // The skirt swings a little, the cords over the back breathe.
    x += Math.sin(ph) * 0.9 * v * v + Math.cos(ph + v * 6) * 0.35 * Math.sin(Math.PI * u);
    y += Math.sin(ph + u * 9) * 0.55 * Math.sin(Math.PI * v) * (1 - v * 0.6);
  } else {
    const g = S.gather;
    x = S.x0 - g + (W + 2 * g) * u;
    const i = x - S.x0;
    let t;
    let b;
    if (i < 0 || i > W) {
      // Out past the end, the net closes to its knot.
      const e = i < 0 ? 0 : S.T.length - 1;
      const k = ease(Math.min(1, Math.abs(i < 0 ? i : i - W) / g));
      const mid = (S.T[e] + S.B[e]) / 2;
      t = S.T[e] + (mid - S.T[e]) * k;
      b = S.B[e] + (mid - S.B[e]) * k;
    } else {
      t = at(S.T, i);
      b = at(S.B, i);
    }
    y = t + (b - t) * (0.5 - 0.5 * Math.cos(Math.PI * v));
    y += Math.sin(ph + u * 11) * 0.45 * Math.sin(Math.PI * v);
  }
  return [x, y];
}

// How many meshes along (nu) and down (nv), and a weight every so many along the hem (about every 17 units; meshAt scallops between).
function gridOf(S) {
  const W = S.x1 - S.x0 + 2 * S.gather;
  const H = Math.max(...S.B.map((b, i) => b - S.T[i]));
  S.nu = Math.max(2, Math.round((W * (S.mode === 'drape' ? 1.29 : 1)) / S.cell));
  S.every = Math.max(2, Math.round(17 / (W / S.nu)));
  return { W, nu: S.nu, nv: Math.max(2, Math.round((H * (S.mode === 'drape' ? 1.0 : 1.45)) / (S.cell * 1.15))), every: S.every };
}

function paintNet(g, S, f) {
  const ph = (f / FRAMES) * Math.PI * 2;
  const { W, nu, nv } = gridOf(S);
  const P = (i, j) => meshAt(S, i / nu, j / nv, ph);
  // Every cord: the two diagonal families, the crest (v 0), and the ends of a drape.
  const cords = [];
  for (let c = -nv; c <= nu; c++) {
    const a = Math.max(0, -c);
    const b = Math.min(nv, nu - c);
    if (b > a) cords.push(Array.from({ length: Math.ceil((b - a) * 8) + 1 }, (_, k) => P(c + a + Math.min(b - a, k / 8), a + Math.min(b - a, k / 8))));
  }
  for (let c = 0; c <= nu + nv; c++) {
    const a = Math.max(0, c - nu);
    const b = Math.min(nv, c);
    if (b > a) cords.push(Array.from({ length: Math.ceil((b - a) * 8) + 1 }, (_, k) => P(c - a - Math.min(b - a, k / 8), a + Math.min(b - a, k / 8))));
  }
  cords.push(Array.from({ length: nu * 6 + 1 }, (_, k) => P(k / 6, 0)));
  if (S.mode === 'wrap') cords.push(Array.from({ length: nu * 6 + 1 }, (_, k) => P(k / 6, nv)));
  const stroke = (style, w, dx = 0, dy = 0) => {
    g.strokeStyle = style;
    g.lineWidth = w;
    g.beginPath();
    for (const pts of cords) {
      pts.forEach(([x, y], k) => (k ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
    }
    g.stroke();
  };
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // Its shadow on the body under it, the cord's dark edge, the hemp.
  stroke('rgba(6,4,2,.22)', 2, 0.4, 1);
  stroke(LINE_D, 1.5);
  stroke(LINE, 0.8);
  // The knots where the cords cross.
  const knots = [];
  for (let j = 0; j <= nv * 2; j++) for (let i = 0; i <= nu * 2; i++) if ((i + j) % 2 === 0) knots.push(P(i / 2, j / 2));
  for (const [x, y] of knots) {
    g.fillStyle = KNOT_D;
    g.beginPath();
    g.arc(x, y, 1.15, 0, Math.PI * 2);
    g.fill();
  }
  for (const [x, y] of knots) {
    g.fillStyle = KNOT;
    g.beginPath();
    g.arc(x - 0.15, y - 0.2, 0.68, 0, Math.PI * 2);
    g.fill();
  }
  // Light from above on the cords over the back; those low on the flank and round the ends in the body's shade.
  const top = Math.min(...S.T) - 3;
  const low = Math.max(...S.B) + 3;
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, top, low, [[0, 'rgba(255,246,214,.32)'], [0.3, 'rgba(255,246,214,0)'], [0.62, 'rgba(26,17,8,.12)'], [1, 'rgba(26,17,8,.5)']]);
  g.fillRect(S.x0 - S.gather - 8, top - 4, W + 16, low - top + 8);
  g.fillStyle = hgrad(g, S.x0 - S.gather, S.x1 + S.gather, [[0, 'rgba(26,17,8,.4)'], [0.14, 'rgba(26,17,8,0)'], [0.86, 'rgba(26,17,8,0)'], [1, 'rgba(26,17,8,.4)']]);
  g.fillRect(S.x0 - S.gather - 8, top - 4, W + 16, low - top + 8);
  g.globalCompositeOperation = 'source-over';
  if (S.mode === 'drape') {
    // The hem: a heavier rope along the ground, its lay showing, brass weights on it every other mesh.
    const hem = Array.from({ length: nu * 6 + 1 }, (_, k) => P(k / 6, nv));
    for (const [w, c] of [[2.6, LINE_D], [1.4, '#cdb889']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      hem.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    g.strokeStyle = 'rgba(60,42,20,.55)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = 1; k < hem.length - 1; k += 1) {
      const [x, y] = hem[k];
      g.moveTo(x - 0.7, y - 0.8);
      g.lineTo(x + 0.7, y + 0.8);
    }
    g.stroke();
    for (let i = Math.max(1, Math.round(S.every / 2)); i < nu; i += S.every) {
      const [x, y] = P(i, nv);
      g.fillStyle = '#3a2a12';
      g.beginPath();
      g.ellipse(x, y - 0.2, 2.6, 2.1, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#b8913e';
      g.beginPath();
      g.ellipse(x, y - 0.4, 1.8, 1.4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,236,170,.75)';
      g.beginPath();
      g.ellipse(x - 0.6, y - 1, 0.6, 0.4, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // The gathers: each end drawn shut in a fat knot, its two tails hanging.
    for (const [u, s] of [[0, -1], [1, 1]]) {
      const [x, y] = P(u * nu, nv / 2);
      for (const [w, c] of [[2.2, LINE_D], [1.1, LINE]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + s * 3, y + 3, x + s * 1.5 + Math.sin(ph) * 0.8, y + 6, x + s * 2.5 + Math.sin(ph) * 1.5, y + 10);
        g.moveTo(x, y);
        g.bezierCurveTo(x + s * 1, y + 3, x - s * 1 + Math.sin(ph + 1) * 0.8, y + 5, x + Math.sin(ph + 1) * 1.2, y + 8);
        g.stroke();
      }
      g.fillStyle = KNOT_D;
      g.beginPath();
      g.ellipse(x, y, 3.4, 2.9, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#cdb889';
      g.beginPath();
      g.ellipse(x - 0.3, y - 0.3, 2.5, 2, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(60,42,20,.7)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x - 1.8, y - 0.6);
      g.quadraticCurveTo(x, y + 0.8, x + 1.8, y - 0.6);
      g.stroke();
    }
  }
}

const shapes = new Map();
const shapeFor = (key, body, o) => shapes.get(key) ?? shapes.set(key, shapeOf(body.box ? columnsOf(body) : body, o)).get(key);
// The same net as plain points, for one run live (Dec 9, mechnet.js: Mech William saws out of it): at(u, v) is the knot u meshes
// along, v down (halves allowed), in the body's frame.
export function netGrid(key, body, o) {
  const S = shapeFor(key, body, o);
  const { nu, nv, every } = gridOf(S);
  return { nu, nv, every, at: (u, v) => meshAt(S, u / nu, v / nv, 0) };
}
// The net on `body` (a sprite, or columns made by hand), stamped in the body's own frame. key: one per distinct body and way of holding.
// life: netLife's answer (null draws nothing).
export function stampNet(g, key, body, o, now, life) {
  if (!life) return;
  const S = shapeFor(key, body, o);
  const f = Math.floor(now / FRAME_MS) % FRAMES;
  const lowY = Math.max(...S.B);
  const topY = Math.min(...S.T);
  // A body with no outline read (nothing opaque, or a test's stub canvas) has no net.
  if (!(lowY >= topY)) return;
  const c = sprite(`net:${key}:${f}`, [S.x0 - S.gather - 14, topY - 8, S.x1 - S.x0 + 2 * S.gather + 28, lowY - topY + 24], (g2) => paintNet(g2, S, f));
  const ax = (S.x0 + S.x1) / 2;
  const ay = lowY;
  const a = g.globalAlpha;
  g.save();
  if (life.gone > 0) {
    // Let go: it slumps off and fades.
    const k = life.gone;
    g.translate(ax, ay);
    g.scale(1 + 0.06 * k, 1 - 0.3 * k);
    g.translate(-ax, -ay);
    g.globalAlpha = a * (1 - k);
  } else if (life.age < 600) {
    // Thrown on: it comes down over the body a little wide and high, and draws tight with a small overshoot.
    const k = life.age / 1000;
    const e = 1 - Math.exp(-k * 13) * Math.cos(k * 15);
    g.translate(ax, ay - 14 * (1 - e));
    g.scale(1 + 0.28 * (1 - e), 1 + 0.2 * (1 - e));
    g.translate(-ax, -ay);
    g.globalAlpha = a * Math.min(1, life.age / 80);
  }
  stamp(g, c);
  g.restore();
  g.globalAlpha = a;
}

// How long a thing has been netted, and how far through being let go (0 to 1 over GONE_MS). null once it's off.
const GONE_MS = 320;
const lives = new Map();
export function netLife(id, on, now) {
  let L = lives.get(id);
  if (on) {
    if (!L || L.end) lives.set(id, (L = { at: now, end: 0 }));
    return { age: now - L.at, gone: 0 };
  }
  if (!L) return null;
  L.end ||= now;
  if (now - L.end < GONE_MS) return { age: now - L.at, gone: (now - L.end) / GONE_MS };
  lives.delete(id);
  return null;
}
