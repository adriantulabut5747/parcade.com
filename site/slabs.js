// Natural rock slabs: leaning columns, each its own sloping beds. Moved here from mossart.js on Dec 5 so Larchfall's Way Down can use
// them without an import loop (mossart.js imports larchfall.js). mossart.js wraps it with its moss (`o.mat`); helpers copied from it.
import { mix, vgrad } from './paint.js';

const smooth = (u) => u * u * (3 - 2 * u);
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vn = (x, s = 0) => {
  const i = Math.floor(x);
  return mix(h2(i, s), h2(i + 1, s), smooth(x - i));
};
const rgb = (c, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
const blend = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
function fillPts(g, c, list) {
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.closePath();
  g.fillStyle = c;
  g.fill();
}
function seg(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
// leaning columns, each its own sloping beds, some out, some back, a lit ledge on top, the sun on the right
// of each, facets and fractures. Edges wander; no two beds line up.
// Dec 18 (Area 11's speed pass): in steps, a block each, so a wall can be painted ahead over many frames; `slabs` paints it at once.
export function slabs(...a) {
  for (const _ of slabsSteps(...a));
}
export function* slabsSteps(g, xa, xb, ya, yb, P, seed, o = {}) {
  const CW = o.cw ?? 84;
  const BH = o.bh ?? 60;
  // `wob` (Dec 5, the Way Down): how far the joints between columns lean and wander (1 as Area 9 has them).
  const W = o.wob ?? 1;
  // Dec 13 (speed, the same pixels): the hashes that hang on a column or a bed alone are worked out once each, not on every call.
  const memo = (f) => {
    const m = new Map();
    return (a) => {
      let v = m.get(a);
      if (v === undefined) m.set(a, (v = f(a)));
      return v;
    };
  };
  const c0 = memo((i) => h2(i, seed));
  const c3 = memo((i) => h2(i, seed + 3));
  const c2 = memo((i) => h2(i, seed + 2));
  const c1 = memo((j) => h2(j, seed + 1));
  const bx = (i, y) => i * CW + (c0(i) - 0.5) * CW * 0.55 + y * (c3(i) - 0.5) * 0.24 * W + (vn(y / 41 + i * 9.1, seed + 5) - 0.5) * 18 * W + (vn(y / 10 + i * 3.3, seed + 6) - 0.5) * 4 * W;
  const by = (i, k, x) => k * BH + (c1(i * 7 + k) - 0.5) * BH * 0.7 + (x - i * CW) * (c2(i) - 0.5) * 0.32 + (vn(x / 27 + k * 5.7 + i * 2.1, seed + 4) - 0.5) * 11 + (vn(x / 8 + k, seed + 8) - 0.5) * 2.4;
  g.fillStyle = rgb(P.seam);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  // Dec 13 (speed, the same pixels): only the blocks that can reach what this canvas shows: its own edges, the strip being painted
  // (`g.cull`, larchfall.js `sliced`), and `o.top`, the highest a caller's clip lets through. The loops' own margins still apply.
  // Each bound narrows the blocks with the same margin the range has (a block leans up to that far past its column).
  let [v0, v1, w0, w1] = [-Infinity, Infinity, o.top ?? -Infinity, Infinity];
  const m = g.getTransform();
  if (!m.b && !m.c && m.a > 0 && m.d > 0) {
    v0 = Math.max(-m.e / m.a, g.cull?.[0] ?? -Infinity);
    v1 = Math.min((g.canvas.width - m.e) / m.a, g.cull?.[1] ?? Infinity);
    w0 = Math.max(w0, -m.f / m.d);
    w1 = (g.canvas.height - m.f) / m.d;
  }
  const i0 = Math.max(Math.floor((xa - 70) / CW) - 1, Math.floor((v0 - 70) / CW) - 1);
  const i1 = Math.min(Math.ceil((xb + 70) / CW), Math.ceil((v1 + 70) / CW));
  const k0 = Math.max(Math.floor((ya - 40) / BH) - 1, Math.floor((w0 - 40) / BH) - 1);
  const k1 = Math.min(Math.ceil((yb + 40) / BH), Math.ceil((w1 + 40) / BH));
  const after = [];
  for (let i = i0; i <= i1; i++) {
    for (let k = k0; k <= k1; k++) {
      const N = 6;
      const top = [];
      const bot = [];
      // The block's corners worked out once (the same numbers as before, far fewer noise calls: Nov 26, the hall's bakes were slow).
      const a0 = bx(i, k * BH);
      const b0 = bx(i + 1, k * BH);
      const a1 = bx(i, (k + 1) * BH);
      const b1 = bx(i + 1, (k + 1) * BH);
      for (let n = 0; n <= N; n++) {
        const t = n / N;
        const yt = by(i, k, mix(a0, b0, t));
        top.push([mix(bx(i, yt), bx(i + 1, yt), t), yt]);
        const yb2 = by(i, k + 1, mix(a1, b1, t));
        bot.push([mix(bx(i, yb2), bx(i + 1, yb2), t), yb2]);
      }
      const v = h2(i * 31 + k * 17, seed + 9);
      const out = v > 0.66;
      const back = v < 0.28;
      const M = 4;
      const ends = [[by(i, k, a0), by(i, k + 1, a1)], [by(i, k, b0), by(i, k + 1, b1)]];
      const side = (j, t) => {
        const [ya, yb] = ends[j - i];
        const y = mix(ya, yb, t);
        return [bx(j, y), y];
      };
      const poly = [...top, ...Array.from({ length: M - 1 }, (_, n) => side(i + 1, (n + 1) / M)), ...bot.slice().reverse(), ...Array.from({ length: M - 1 }, (_, n) => side(i, 1 - (n + 1) / M))];
      const base = blend(blend(P.dark, P.mid, 0.3 + 0.7 * h2(i * 13 + k * 5, seed + 10)), back ? P.seam : P.lit, back ? 0.42 : out ? 0.3 : 0.06);
      const y0 = Math.min(top[0][1], top[N][1]);
      const y1 = Math.max(bot[0][1], bot[N][1]);
      fillPts(g, vgrad(g, y0, y1, [[0, rgb(blend(base, P.lit, out ? 0.34 : 0.14))], [0.35, rgb(base)], [1, rgb(blend(base, P.seam, 0.34))]]), poly);
      g.save();
      g.beginPath();
      poly.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.clip();
      // A facet or two.
      for (let f = 0; f < 2; f++) {
        if (h2(i * 3 + k * 11 + f, seed + 11) < 0.35) continue;
        const a = top[1 + Math.floor(h2(i + k, seed + 12 + f) * 4)];
        const b = bot[1 + Math.floor(h2(i + k * 3, seed + 13 + f) * 4)];
        const r = side(i + (f ? 0 : 1), 0.5);
        fillPts(g, f ? 'rgba(8,10,14,.16)' : `rgba(255,226,180,${(0.05 + 0.08 * h2(k, i)).toFixed(3)})`, [a, [mix(a[0], b[0], 0.5) + (h2(i, k + f) - 0.5) * 16, mix(a[1], b[1], 0.5)], b, f ? bot[0] : bot[N], r, f ? top[0] : top[N]]);
      }
      // The sun's side and the shaded one.
      for (const [j, c, w] of [[i + 1, 'rgba(255,224,176,.16)', 7], [i, 'rgba(6,8,12,.3)', 11]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let n = 0; n <= 6; n++) {
          const [x, y] = side(j, n / 6);
          n ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
      if (back) {
        g.strokeStyle = 'rgba(4,6,10,.5)';
        g.lineWidth = 20;
        g.beginPath();
        top.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
      // A fracture.
      if (h2(i * 5 + k * 7, seed + 15) < 0.5) {
        const a = top[1 + Math.floor(h2(k, i + 3) * 4)];
        const pts = [a];
        let [x, y] = a;
        for (let n = 0; n < 3; n++) pts.push([(x += (h2(i + n, k + seed) - 0.5) * 18), (y += 8 + h2(k + n, i) * 12)]);
        seg(g, 'rgba(6,8,10,.5)', 1.2, pts);
        seg(g, 'rgba(255,232,196,.14)', 0.7, pts.map(([px, py]) => [px + 1.2, py + 0.4]));
      }
      g.restore();
      // A lit ledge along the top of what stands out, and its shadow on what's under it (drawn after, over the next bed).
      if (!back) {
        g.strokeStyle = rgb(blend(P.lit, P.sun, out ? 0.6 : 0.1), out ? 0.8 : 0.34);
        g.lineWidth = out ? 2.2 : 1.1;
        g.lineJoin = 'round';
        g.beginPath();
        top.slice(0, N + 1).forEach(([x, y], n) => (n ? g.lineTo(x, y + 1) : g.moveTo(x + 2, y + 1)));
        g.stroke();
      }
      if (out) after.push([bot, top, i, k]);
      yield;
    }
  }
  for (const [bot, top, i, k] of after) {
    for (const [w, a] of [[16, 0.16], [8, 0.22]]) {
      g.strokeStyle = `rgba(4,6,10,${a})`;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      bot.forEach(([x, y], n) => (n ? g.lineTo(x - 1, y + w * 0.42) : g.moveTo(x + 3, y + w * 0.42)));
      g.stroke();
    }
    if (o.mat && o.moss && h2(i * 9 + k, seed + 20) < o.moss) o.mat(g, top, seed + i * 3 + k);
    yield;
  }
}
