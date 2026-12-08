// Area 16's garden cavern as William's kitchen garden (Dec 1, Adrian's pick of my three looks: a mechanic's kitchen garden, his food,
// built from scrap; dark and underground, no sun). Painters only: homeart.js bakes them, places them and lights them (the War Room's
// light map). The layout and every rule are homemap.js's and untouched. Every shape, colour and spot mine, unseen by Adrian.
import { TAU, glow, hgrad, seeded, vgrad } from './paint.js';
import { sprite, stamp } from './heroes.js';
import { JUNGLE as J } from './rootwater.js';
import { DZ, onPlane, pr, yAt } from './depth.js';
import * as HM from './homemap.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const { LAWN } = HM;
// The cistern's water as drawn, a little under its coping (a fall in is still homemap.js PITS'), and the coping's top at its front.
const WATER = LAWN + 10;
const RIM = LAWN + 6;

// A smooth wander: three waves with random phases, never a jitter.
const waves = (r, amp, len) => {
  const p = [r() * TAU, r() * TAU, r() * TAU];
  return (x) => amp * (0.55 * Math.sin((x / len) * TAU + p[0]) + 0.3 * Math.sin((x / len) * 2.7 * TAU + p[1]) + 0.15 * Math.sin((x / len) * 6.3 * TAU + p[2]));
};
// A shape whose outline wanders round a centre.
function blob(g, c, x, y, rx, ry, r, amt = 0.18, n = 22) {
  const w = [r() * TAU, r() * TAU];
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const k = 1 + amt * (0.6 * Math.sin(a * 3 + w[0]) + 0.4 * Math.sin(a * 5 + w[1]));
    const px = x + Math.cos(a) * rx * k;
    const py = y + Math.sin(a) * ry * k;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.fill();
}
// A tapered limb along a curve: a dark body, its lit side, a thin highlight. `side` -1 lights the left of the way it runs, 1 the right.
// `fade` [solid y, clear y]: it melts out upward between them (the fig's trunk into its limbs, Dec 5: no cut end at the fork).
function limb(g, x0, y0, cx, cy, x1, y1, w0, w1, pal, side = -1, fade) {
  const P = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    P.push([x, y, w0 + (w1 - w0) * u]);
  }
  const off = (k, f) =>
    P.map(([x, y, w], i) => {
      const [ax, ay] = P[Math.max(0, i - 1)];
      const [bx, by] = P[Math.min(P.length - 1, i + 1)];
      const d = Math.hypot(bx - ax, by - ay) || 1;
      return [x - ((by - ay) / d) * w * k * f, y + ((bx - ax) / d) * w * k * f];
    });
  const col = (c, a = 1) => (fade ? vgrad(g, fade[1], fade[0], [[0, rgb(c, 0)], [1, rgb(c, a)]]) : rgb(c, a));
  const band = (k0, k1, c) => fillPts(g, c, [...off(k0, side), ...off(k1, side).reverse()]);
  band(-0.5, 0.5, col(pal[0]));
  band(-0.1, 0.42, col(pal[1]));
  band(0.22, 0.4, col(pal[2], 0.8));
}

// ---------- The cavern behind the garden: one carved wall ----------
// Two great buttresses of his rock lean in over the garden like an arch, a further chamber opens between them in mist, faults and a
// few long wet streaks run down them, moss only low where his lamps reach. Values pressed together, darker and cooler than the floors,
// nothing on it with a lit top (docs/2.5d.md). At its foot the ground rises in a low bank.
export function paintCavern(g, x0, x1, top, bot, crack, under = () => {}) {
  const r = seeded(4471);
  const mid = (x0 + x1) / 2;
  g.fillStyle = vgrad(g, top, bot, [[0, '#060707'], [0.45, '#0c0e0d'], [0.8, '#121411'], [1, '#0b0c0a']]);
  g.fillRect(x0, top, x1 - x0, bot - top);
  // The further chamber: a tall dark hollow between the buttresses, the faint shapes of more rock in it, mist at two depths.
  const hw = waves(r, 26, 300);
  const hole = [];
  for (let y = bot; y >= top + 260; y -= 20) hole.push([mid - 150 + 0.08 * (y - bot) * -0.6 + hw(y), y]);
  for (let y = top + 260; y <= bot; y += 20) hole.push([mid + 160 - 0.05 * (bot - y) + hw(y + 900), y]);
  fillPts(g, '#040505', hole);
  for (const [dx, w, tone] of [[-60, 90, '#0a0c0c'], [70, 70, '#090b0b'], [5, 50, '#0c0e0d']]) {
    const sw = waves(r, 10, 200);
    const pts = [];
    for (let y = bot; y > top + 380; y -= 24) pts.push([mid + dx - w / 2 + sw(y), y]);
    for (let y = top + 380; y <= bot; y += 24) pts.push([mid + dx + w / 2 + sw(y + 300), y]);
    fillPts(g, tone, pts);
  }
  glow(g, '96,108,104', mid, bot - 120, 230, 0.12, 46);
  glow(g, '96,108,104', mid + 20, top + 640, 170, 0.08, 60);
  // The buttresses. Inner edges wander and lean toward each other going up.
  const lw = [waves(r, 60, 760), waves(r, 18, 170)];
  const rw = [waves(r, 60, 760), waves(r, 18, 170)];
  const inL = (y) => 3850 + (bot - y) * 0.11 + lw[0](y) + lw[1](y);
  const inR = (y) => 4330 - (bot - y) * 0.1 + rw[0](y) + rw[1](y);
  const rock = [[22, 22, 20], [31, 31, 28], [40, 39, 35], [52, 50, 44]];
  for (const [outer, inner, s] of [[x0 - 10, inL, 1], [x1 + 10, inR, -1]]) {
    const pts = [[outer, top - 10]];
    for (let y = top; y <= bot; y += 16) pts.push([inner(y), y]);
    pts.push([outer, bot + 10]);
    const ix = inner(bot - 200);
    g.fillStyle = hgrad(g, outer, ix, [[0, rgb(rock[0])], [0.65, rgb(rock[1])], [1, rgb(rock[2])]]);
    fillPts(g, g.fillStyle, pts);
    g.save();
    fillPts(g, 'rgba(0,0,0,0)', pts);
    g.clip();
    // Big faces of rock: long facets leaning one way, each a little lighter or darker, never a grid.
    for (let k = 0; k < 14; k++) {
      const fy = top + 40 + r() * (bot - top - 60);
      const fx = s > 0 ? x0 + r() * (inner(fy) - x0) : inner(fy) + r() * (x1 - inner(fy));
      const fw = 90 + r() * 140;
      const fh = 120 + r() * 220;
      const lean = (r() - 0.3) * 60 * s;
      const tone = blend(rock[1], rock[3], r() * 0.5);
      fillPts(g, rgb(tone, 0.35 + r() * 0.2), [[fx - fw / 2, fy], [fx + fw / 2, fy + fh * 0.12], [fx + fw / 2 + lean, fy + fh], [fx - fw / 2 + lean + 10, fy + fh * 0.9]]);
      // Its lower edge turns away: a soft dark under it.
      seg(g, 'rgba(6,6,6,.35)', 3, [[fx + fw / 2 + lean, fy + fh], [fx - fw / 2 + lean + 10, fy + fh * 0.9]]);
    }
    // Strata: a few broad bands dipping the same way, tone only, broken off part way.
    for (let k = 0; k < 4; k++) {
      const by = top + 200 + k * ((bot - top) / 4.4) + r() * 60;
      const bw = waves(r, 8, 180);
      const a0 = s > 0 ? x0 : inner(by) - 40;
      const a1 = s > 0 ? inner(by) + 40 : x1;
      const band = [];
      for (let x = a0; x <= a1; x += 14) band.push([x, by + (x - a0) * 0.07 * s + bw(x)]);
      for (let x = a1; x >= a0; x -= 14) band.push([x, by + 18 + r() * 4 + (x - a0) * 0.07 * s + bw(x + 90)]);
      fillPts(g, k % 2 ? 'rgba(8,8,8,.22)' : 'rgba(70,68,58,.08)', band);
    }
    // Faults: dark wandering cracks, thick to thin, a faint lit lip on one side.
    for (let k = 0; k < 6; k++) {
      const cy = top + 80 + r() * (bot - top - 200);
      let cx = s > 0 ? x0 + 30 + r() * (inner(cy) - x0 - 40) : inner(cy) + 10 + r() * (x1 - inner(cy) - 40);
      let y = cy;
      const len = 4 + Math.floor(r() * 5);
      for (let i = 0; i < len; i++) {
        const nx = cx + (r() - 0.5) * 30;
        const ny = y + 24 + r() * 30;
        const w = 2.6 * (1 - i / len) + 0.6;
        seg(g, 'rgba(4,4,4,.8)', w, [[cx, y], [nx, ny]]);
        seg(g, 'rgba(120,116,100,.07)', 1, [[cx + w, y], [nx + w, ny]]);
        cx = nx;
        y = ny;
      }
    }
    // Wet streaks: one smooth sheen each, from a fault down.
    for (let k = 0; k < 3; k++) {
      const sy = top + 300 + r() * (bot - top - 500);
      const sx = s > 0 ? inner(sy) - 30 - r() * 120 : inner(sy) + 30 + r() * 120;
      const len = 140 + r() * 160;
      g.fillStyle = vgrad(g, sy, sy + len, [[0, 'rgba(150,160,150,.08)'], [1, 'rgba(150,160,150,0)']]);
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + 9, sy + len * 0.5, sx + 2, sy + len);
      g.quadraticCurveTo(sx - 5, sy + len * 0.5, sx, sy);
      g.fill();
    }
    g.restore();
    // The inner rim turns toward the garden's lamps: a faint warm edge low down, gone by the bridge.
    for (let y = bot - 20; y > bot - 340; y -= 12) {
      const a = 0.11 * (1 - (bot - y) / 340);
      seg(g, `rgba(150,130,100,${a.toFixed(3)})`, 5, [[inner(y) - 3 * s, y], [inner(y - 12) - 3 * s, y - 12]]);
    }
    // Moss low on the rock where the light reaches: swelling mats, never a row of balls.
    for (let k = 0; k < 4; k++) {
      const my = bot - 90 - r() * 200;
      const mx = s > 0 ? inner(my) - 30 - r() * 120 : inner(my) + 30 + r() * 120;
      const mw = 34 + r() * 50;
      blob(g, rgb([26, 34, 20], 0.85), mx, my, mw, mw * 0.32, r, 0.28);
      blob(g, rgb([50, 64, 32], 0.45), mx - 4 * s, my - mw * 0.12, mw * 0.8, mw * 0.18, r, 0.3);
    }
  }
  // The crack far up: a pale sliver of the outside, roots and creepers down from it.
  fillPts(g, 'rgba(190,198,184,.42)', [[crack.x - 30, crack.y + 20], [crack.x, crack.y], [crack.x + 60, crack.y + 6], [crack.x + 20, crack.y + 26]]);
  for (let k = 0; k < 11; k++) {
    const x = crack.x - 130 + k * 30 + r() * 14;
    const len = 140 + r() * 260;
    curve(g, rgb([24, 30, 20]), 2 + r() * 1.5, x, crack.y + 20, x + (r() - 0.5) * 30, crack.y + len * 0.5, x + (r() - 0.5) * 40, crack.y + len);
  }
  // What lies behind the ground's crest (the waterfall's rock).
  under();
  // Dec 2 (Adrian: not a fan of the brick wall there, nor the black gap under it): the dry-stone wall is gone. The ground runs back from
  // the lawn and up in a low bank to the cavern's foot: dim turf, earth showing low down, short grass along its crest. Quiet.
  const rise = [waves(r, 9, 520), waves(r, 4, 130)];
  const crest = (x) => LAWN - 35 + rise[0](x) + rise[1](x);
  const pts = [];
  for (let x = x0; x <= x1; x += 10) pts.push([x, crest(x)]);
  pts.push([x1, bot], [x0, bot]);
  g.fillStyle = vgrad(g, LAWN - 50, LAWN + 24, [[0, '#1b2416'], [0.25, '#18200f'], [0.6, '#141a0e'], [1, '#12140c']]);
  fillPts(g, g.fillStyle, pts);
  g.save();
  fillPts(g, 'rgba(0,0,0,0)', pts);
  g.clip();
  for (let k = 0; k < 150; k++) {
    const x = x0 + r() * (x1 - x0);
    const y = LAWN - 36 + r() * 48;
    blob(g, rgb(r() < 0.3 ? [34, 27, 18] : blend([18, 25, 13], [40, 52, 26], r()), 0.35), x, y, 18 + r() * 46, 3 + r() * 6, r, 0.3);
  }
  g.restore();
  for (let x = x0; x < x1; x += 2.5 + r() * 4) {
    const y = crest(x) + r() * r() * 34;
    const s = 3 + r() * 5;
    curve(g, rgb(blend([20, 29, 14], [52, 68, 32], r()), 0.75), 1, x, y + 2, x + (r() - 0.5) * 2, y - s * 0.6, x + (r() - 0.5) * 6, y - s);
  }
  for (let x = x0 + 40; x < x1 - 40; x += 90 + r() * 150) J.fern(g, x, crest(x) + 4, 0.4 + r() * 0.3, r);
}

// ---------- His trees ----------
// A fig leaf: five lobes off one point, the middle longest.
function figLeaf(g, x, y, s, a, c) {
  g.fillStyle = c;
  g.beginPath();
  for (const [da, len, wid] of [[0, 1, 0.3], [-0.8, 0.8, 0.27], [0.8, 0.8, 0.27], [-1.55, 0.5, 0.2], [1.55, 0.5, 0.2]]) {
    const aa = a + da;
    const ca = Math.cos(aa);
    const sa = Math.sin(aa);
    const L = s * len;
    const W = s * wid * 1.5;
    const mx = x + ca * L * 0.5;
    const my = y + sa * L * 0.5;
    g.moveTo(x, y);
    g.quadraticCurveTo(mx - sa * W, my + ca * W, x + ca * L, y + sa * L);
    g.quadraticCurveTo(mx + sa * W, my - ca * W, x, y);
  }
  g.fill();
}
// A plain pointed leaf (pear, bean, strawberry).
function leaf(g, x, y, s, a, c, wid = 0.38) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const W = s * wid;
  const mx = x + ca * s * 0.45;
  const my = y + sa * s * 0.45;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(mx - sa * W * 1.4, my + ca * W * 1.4, x + ca * s, y + sa * s);
  g.quadraticCurveTo(mx + sa * W * 1.4, my - ca * W * 1.4, x, y);
  g.fill();
}
// A crown of leaves in clumps: a dark mass under each, then every leaf shaded by where it sits on its clump (the light's side lit,
// the underside dark), drawn dark to light, the edge leaves pointing out so the outline is leaves, not an ellipse.
function crown(g, clumps, light, pal, r, paint, size) {
  for (const [cx, cy, cr] of clumps) blob(g, rgb(pal[0]), cx, cy + cr * 0.08, cr * 0.8, cr * 0.7, r, 0.22);
  const leaves = [];
  for (const [cx, cy, cr] of clumps) {
    const n = Math.round((cr * cr) / 15);
    for (let i = 0; i < n; i++) {
      const th = r() * TAU;
      const d = Math.sqrt(r()) * 1.04;
      const x = cx + Math.cos(th) * cr * d;
      const y = cy + Math.sin(th) * cr * d * 0.86;
      const out = d > 0.7;
      let a = out ? th + (r() - 0.5) * 1.1 : r() * TAU;
      if (Math.sin(th) > 0.2) a = a * 0.5 + (Math.PI / 2) * 0.5;
      let v = (Math.cos(th) * light[0] + Math.sin(th) * light[1]) * d * 0.55 + d * 0.15 + (r() - 0.5) * 0.4;
      v -= Math.max(0, Math.sin(th)) * d * 0.35;
      leaves.push([x, y, size * (0.8 + r() * 0.45), a, v]);
    }
  }
  leaves.sort((p, q) => p[4] - q[4]);
  for (const [x, y, s, a, v] of leaves) {
    const u = Math.max(0, Math.min(1, v + 0.45));
    const c = u < 0.5 ? blend(pal[0], pal[1], u * 2) : blend(pal[1], pal[2], (u - 0.5) * 2);
    paint(g, x, y, s, a, rgb(c));
    if (u > 0.82) seg(g, rgb(pal[1], 0.55), 0.8, [[x, y], [x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8]]);
  }
}
const FIG_BARK = [[34, 33, 31], [66, 63, 58], [104, 100, 90]];
const FIG_LEAF = [[14, 24, 14], [42, 66, 32], [104, 136, 62]];
// His fig: a smooth grey trunk that forks low, limbs out to clumps of big lobed leaves, green figs under them. The low limb you stand
// on is its own floor (paintFigLimb).
export function paintFig(g, t) {
  const r = seeded(t.x * 7 + 3);
  const x = t.x;
  const fy = LAWN - 95;
  // Roots flaring into the lawn, then the trunk up to its fork.
  for (const [dx, w] of [[-44, 9], [-20, 7], [26, 8], [48, 6]]) limb(g, x + dx * 0.15, LAWN - 34, x + dx * 0.5, LAWN - 6, x + dx, LAWN + 3, w, 2, FIG_BARK, 1);
  const clumps = [[-78, -200, 46], [-30, -240, 52], [36, -246, 54], [90, -206, 46], [2, -192, 50], [-110, -160, 32], [114, -160, 30]].map(([dx, dy, cr]) => [x + dx, LAWN + dy, cr]);
  // Three main limbs out of the fork, each splitting to its clumps inside the crown (seen in the gaps between them). They start deep
  // in the trunk, which is painted over them after and melts out at the fork (Dec 5, Adrian: the trunk looked cut there).
  const mains = [[x - 58, LAWN - 182, [0, 5]], [x + 4, LAWN - 214, [1, 4]], [x + 58, LAWN - 188, [2, 3, 6]]];
  for (const [mx, my, to] of mains) {
    limb(g, x - 2, fy + 36, x + (mx - x) * 0.15, fy - 30, mx, my, 17, 8, FIG_BARK, mx < x ? 1 : -1);
    for (const i of to) {
      const [cx, cy] = clumps[i];
      limb(g, mx, my, (mx + cx) / 2, Math.min(my, cy) - 8, mx + (cx - mx) * 0.8, my + (cy - my) * 0.8, 8, 3, FIG_BARK, cx < mx ? 1 : -1);
    }
  }
  limb(g, x - 2, LAWN + 2, x - 6, LAWN - 50, x - 2, fy - 14, 32, 22, FIG_BARK, 1, [fy + 24, fy - 14]);
  // Elephant-skin creases where the trunk forks.
  for (let k = 0; k < 6; k++) curve(g, 'rgba(30,28,26,.5)', 1, x - 10 + r() * 20, fy + 4 + r() * 30, x + (r() - 0.5) * 8, fy + 10 + r() * 30, x - 10 + r() * 20, fy + 8 + r() * 34);
  crown(g, clumps, [0.55, -0.83], FIG_LEAF, r, figLeaf, 15);
  // His figs, the green kind, hanging under the clumps.
  for (let k = 0; k < 9; k++) {
    const [cx, cy, cr] = clumps[k % clumps.length];
    const fx = cx + (r() - 0.5) * cr;
    const fy2 = cy + cr * (0.35 + r() * 0.3);
    ell(g, rgb([18, 26, 14]), fx + 1, fy2 + 1, 4, 5);
    ell(g, rgb([120, 132, 58]), fx, fy2, 3.6, 4.6);
    ell(g, rgb([176, 180, 96], 0.8), fx - 1.2, fy2 - 1.6, 1.3, 1.6);
  }
  // Leaves he hasn't swept, under the tree.
  for (let k = 0; k < 7; k++) figLeaf(g, x - 70 + r() * 140, LAWN - 1 - r() * 2, 7, -Math.PI / 2 + (r() - 0.5) * 1.4, rgb([70, 64, 34], 0.8));
}
// The fig's low limb, a floor (homemap.js 'branch'): out of the trunk under the fork, its top worn smooth where he stands to pick.
export function paintFigLimb(g, pl) {
  const r = seeded(19);
  // Its own lit band is its top: a ruled highlight here floated over the curve (Dec 5).
  limb(g, pl.x - 32, pl.y + 34, pl.x + 30, pl.y + 2, pl.x + pl.w + 12, pl.y + 3, 15, 8, FIG_BARK, -1);
  crown(g, [[pl.x + pl.w + 18, pl.y - 18, 26], [pl.x + 50, pl.y - 26, 18]], [0.55, -0.83], FIG_LEAF, r, figLeaf, 12);
}
const PEAR_BARK = [[46, 38, 30], [84, 70, 54], [126, 108, 84]];
const PEAR_LEAF = [[16, 26, 14], [44, 70, 32], [112, 140, 64]];
// His pear, trained flat against a frame of welded rebar in four tiers (an espalier): it takes no room off the lawn.
export function paintEspalier(g, t) {
  const r = seeded(t.x * 3 + 1);
  const x = t.x;
  const tiers = [LAWN - 52, LAWN - 96, LAWN - 140, LAWN - 182];
  const reach = 74;
  // The frame: two posts and a bar for each tier, rust on the steel, a weld at every joint, the ribs of the bar.
  const rust = [[52, 30, 20], [98, 56, 32], [140, 86, 50]];
  for (const px of [x - reach - 8, x + reach + 8]) {
    g.fillStyle = hgrad(g, px - 2.5, px + 2.5, [[0, rgb(rust[0])], [0.4, rgb(rust[1])], [1, rgb(rust[0])]]);
    g.fillRect(px - 2.5, tiers[3] - 16, 5, LAWN - tiers[3] + 16);
    ell(g, 'rgba(0,0,0,.4)', px, LAWN, 7, 2);
  }
  for (const ty of tiers) {
    seg(g, rgb(rust[1]), 2.6, [[x - reach - 8, ty], [x + reach + 8, ty]]);
    seg(g, rgb(rust[2], 0.5), 0.8, [[x - reach - 8, ty - 0.9], [x + reach + 8, ty - 0.9]]);
    for (let bx = x - reach - 4; bx < x + reach + 6; bx += 6) seg(g, rgb(rust[0], 0.6), 0.7, [[bx, ty - 1.2], [bx + 1.5, ty + 1.2]]);
    for (const px of [x - reach - 8, x + reach + 8]) ell(g, rgb(rust[2]), px, ty, 3, 2.4);
  }
  // The tree: a straight stem, each tier two arms along the bar, turned up a little at the tips, spurs along them.
  limb(g, x, LAWN + 2, x - 1, LAWN - 100, x, tiers[3] - 10, 9, 4, PEAR_BARK, 1);
  const arms = [];
  for (const ty of tiers)
    for (const s of [-1, 1]) {
      const len = reach - 4 - r() * 6;
      limb(g, x, ty + 1, x + s * len * 0.6, ty + 1, x + s * len, ty - 7, 5, 2.4, PEAR_BARK, -1);
      arms.push([ty, s, len]);
    }
  // Ties holding each arm to its bar.
  for (const [ty, s, len] of arms) for (let k = 1; k < 4; k++) seg(g, 'rgba(210,196,160,.75)', 1.2, [[x + s * len * k * 0.25, ty - 2.6], [x + s * len * k * 0.25 + 1, ty + 2.6]]);
  // Leaves along every arm, lit on top, darker under; then the pears.
  const leaves = [];
  for (const [ty, s, len] of arms)
    for (let d = 6; d < len + 6; d += 2.6 + r() * 2.2) {
      const ax = x + s * d;
      const ay = ty - (d / len) ** 3 * 7;
      const up = r() < 0.62;
      const a = up ? -Math.PI / 2 + s * (0.3 + r() * 0.8) : Math.PI / 2 + s * -(0.2 + r() * 0.8);
      leaves.push([ax, ay, 9 + r() * 5, a, (up ? 0.25 : -0.3) + (r() - 0.5) * 0.5]);
    }
  leaves.sort((p, q) => p[4] - q[4]);
  for (const [lx, ly, s, a, v] of leaves) {
    const u = Math.max(0, Math.min(1, v + 0.5));
    leaf(g, lx, ly, s, a, rgb(u < 0.5 ? blend(PEAR_LEAF[0], PEAR_LEAF[1], u * 2) : blend(PEAR_LEAF[1], PEAR_LEAF[2], (u - 0.5) * 2)), 0.42);
  }
  for (const [ty, s, len] of arms)
    for (let k = 0; k < 1 + Math.floor(r() * 2); k++) {
      const px = x + s * (16 + r() * (len - 22));
      const py = ty + 10 + r() * 3;
      seg(g, rgb(PEAR_BARK[0]), 1, [[px, ty + 1], [px + 1, py - 5]]);
      ell(g, rgb([20, 22, 10]), px + 0.8, py + 1.2, 4.4, 4.8);
      ell(g, rgb([116, 116, 52]), px, py + 1, 3.8, 4.3);
      ell(g, rgb([116, 116, 52]), px, py - 3, 2.3, 2.6);
      ell(g, rgb([150, 86, 44], 0.35), px + 1.6, py + 1.6, 2.1, 2.4);
      ell(g, rgb([190, 184, 110], 0.55), px - 1.3, py - 0.6, 0.9, 1.4);
    }
  // Mulch round its foot, and a couple of his herb tins.
  blob(g, rgb([30, 22, 16]), x, LAWN - 1, 30, 3.5, r, 0.3);
  for (const [dx, h] of [[-46, 13], [40, 10]]) {
    g.fillStyle = hgrad(g, x + dx - 7, x + dx + 7, [[0, rgb([70, 72, 72])], [0.4, rgb([140, 144, 140])], [1, rgb([60, 62, 62])]]);
    g.fillRect(x + dx - 7, LAWN - h, 14, h);
    for (let k = 0; k < 6; k++) leaf(g, x + dx + (r() - 0.5) * 8, LAWN - h, 6 + r() * 3, -Math.PI / 2 + (r() - 0.5) * 1.6, rgb([60, 96, 44]), 0.3);
  }
}

// ---------- His runner beans ----------
// A trifoliate leaf: three leaflets off one stalk.
function beanLeaf(g, x, y, s, a, c) {
  leaf(g, x, y, s, a, c, 0.46);
  leaf(g, x, y, s * 0.75, a - 0.9, c, 0.46);
  leaf(g, x, y, s * 0.75, a + 0.9, c, 0.46);
}
const BEAN = [[12, 22, 12], [44, 74, 34], [100, 140, 60]];
// A row of beans on cane wigwams, in a bed edged with a scaffold board: dense enough to hide in (homemap.js HIDES, 'leaves').
// Local: x 0..w on the floor at 0.
export function paintBeanRow(g, w) {
  const r = seeded(w * 17 + 5);
  // Dark behind the leaves so nothing shows through (docs/2.5d.md rule 7).
  blob(g, rgb(BEAN[0]), w / 2, -38, w / 2 + 6, 36, r, 0.16);
  // The canes, three to a wigwam, tied at the top.
  for (const cx of [w * 0.18, w * 0.5, w * 0.82]) {
    for (const dx of [-15, -3, 13]) {
      seg(g, rgb([62, 54, 36]), 2.6, [[cx + dx, 0], [cx + (r() - 0.5) * 2, -86]]);
      seg(g, rgb([176, 156, 104], 0.8), 1.2, [[cx + dx - 0.6, 0], [cx - 0.6, -86]]);
    }
    seg(g, 'rgba(200,186,150,.8)', 1.6, [[cx - 3, -80], [cx + 3, -78]]);
  }
  // Leaves: thick low, thinning toward the cane tops, the top ones catching his lamps.
  const L = [];
  for (let i = 0; i < 150; i++) {
    const u = r();
    const y = -6 - u * u * 76;
    const half = (w / 2 + 6) * (1 - u * 0.5);
    const x = w / 2 + (r() * 2 - 1) * half;
    L.push([x, y, 7 + r() * 3, r() * TAU, -0.25 + u * 0.7 + (r() - 0.5) * 0.4]);
  }
  L.sort((p, q) => p[4] - q[4]);
  for (const [x, y, s, a, v] of L) {
    const u = Math.max(0, Math.min(1, v + 0.4));
    beanLeaf(g, x, y, s, a, rgb(u < 0.5 ? blend(BEAN[0], BEAN[1], u * 2) : blend(BEAN[1], BEAN[2], (u - 0.5) * 2)));
  }
  // Scarlet flower sprays, and pods hanging.
  for (let i = 0; i < 16; i++) {
    const x = 6 + r() * (w - 12);
    const y = -30 - r() * 46;
    for (let k = 0; k < 4; k++) ell(g, rgb(k ? [196, 58, 36] : [236, 104, 70]), x + k * 1.6, y - k * 2.2, 1.6, 1.4);
  }
  for (let i = 0; i < 10; i++) {
    const x = 6 + r() * (w - 12);
    const y = -20 - r() * 40;
    curve(g, rgb([96, 130, 54]), 2, x, y, x + 2, y + 8, x - 1, y + 16);
  }
  // The bed's front: a scaffold board, its grain, the soil over it.
  g.fillStyle = vgrad(g, -12, 0, [[0, rgb([126, 98, 62])], [0.25, rgb([96, 72, 44])], [1, rgb([48, 34, 22])]]);
  g.fillRect(-6, -12, w + 12, 12);
  for (let k = 0; k < 4; k++) curve(g, 'rgba(40,26,14,.5)', 0.8, -4, -9 + k * 2.4, w * 0.5, -10 + k * 2.4 + (r() - 0.5) * 2, w + 4, -9 + k * 2.4);
  for (const bx of [-4, w + 2]) {
    g.fillStyle = rgb([60, 62, 64]);
    g.fillRect(bx, -14, 3, 14);
  }
  blob(g, rgb([34, 24, 18]), w / 2, -12, w / 2 + 4, 2.5, r, 0.3);
}

// Strings he runs from the beds up to the bridge's underside, beans climbing them part way; two buckets of strawberries hung off it
// on chains. World space, the back of the lawn. Not over the bridge's sliding span (3852-4190): nothing to tie to while it's away.
export function paintClimbers(g, under) {
  const r = seeded(73);
  for (const x of [3842, 3900, 4308, 4362, 4618]) {
    const tx = x + (r() - 0.5) * 70;
    const foot = LAWN - 30;
    seg(g, 'rgba(150,136,100,.55)', 0.9, [[x, foot], [tx, under]]);
    // The vine winds up the string to its height, its leaves thinner as it climbs.
    const h = 130 + r() * 200;
    const pts = [];
    for (let d = 0; d < h; d += 6) {
      const u = d / (foot - under);
      pts.push([x + (tx - x) * u + Math.sin(d / 9 + x) * 2.2, foot - d]);
    }
    seg(g, rgb([46, 70, 32]), 1.2, pts);
    for (let d = 4; d < h; d += 8 + (d / h) * 14) {
      const [px, py] = pts[Math.min(pts.length - 1, Math.floor(d / 6))];
      const v = (d / h) * 0.5 + (r() - 0.5) * 0.4;
      const u = Math.max(0, Math.min(1, v + 0.3));
      beanLeaf(g, px + (r() - 0.5) * 4, py, 6 + r() * 2.5 - (d / h) * 2, r() * TAU, rgb(u < 0.5 ? blend(BEAN[0], BEAN[1], u * 2) : blend(BEAN[1], BEAN[2], (u - 0.5) * 2)));
      if (r() < 0.07) for (let k = 0; k < 3; k++) ell(g, rgb([196, 58, 36]), px + 3 + k * 1.4, py - 3 - k * 2, 1.4, 1.2);
    }
  }
  // Two buckets of strawberries on chains.
  for (const [bx, by] of [[3700, under + 110], [4470, under + 96]]) {
    for (const dx of [-11, 0, 11]) seg(g, 'rgba(60,60,58,.9)', 1, [[bx, under], [bx + dx, by - 18]]);
    g.fillStyle = hgrad(g, bx - 13, bx + 13, [[0, rgb([70, 74, 76])], [0.35, rgb([150, 154, 152])], [1, rgb([58, 60, 62])]]);
    fillPts(g, g.fillStyle, [[bx - 13, by - 18], [bx + 13, by - 18], [bx + 10, by], [bx - 10, by]]);
    seg(g, rgb([180, 184, 180], 0.7), 1.2, [[bx - 13, by - 18], [bx + 13, by - 18]]);
    for (let k = 0; k < 14; k++) {
      const a = r() * Math.PI;
      const lx = bx + Math.cos(a) * 14;
      const ly = by - 18 + r() * 4;
      leaf(g, lx, ly - 2, 6 + r() * 3, -Math.PI / 2 + (r() - 0.5) * 2.4, rgb(blend(BEAN[1], BEAN[2], r() * 0.6)), 0.5);
    }
    // Runners trailing over the rim, a few berries on them.
    for (const s of [-1, 1]) {
      const ex = bx + s * (16 + r() * 6);
      const ey = by + 20 + r() * 26;
      curve(g, rgb([60, 84, 40]), 1, bx + s * 10, by - 12, bx + s * 18, by, ex, ey);
      leaf(g, ex, ey, 6, Math.PI / 2, rgb(BEAN[1]), 0.5);
      ell(g, rgb([176, 40, 30]), ex - s * 3, ey - 6, 2.2, 2.6);
      ell(g, 'rgba(255,200,180,.6)', ex - s * 3 - 0.6, ey - 7, 0.6, 0.8);
    }
  }
}

// ---------- His string of bulbs ----------
// Strung from a bracket on the left wall to his pole by the cistern, to the camera's post, to the right wall, each span sagging.
// Bulbs a little under the wire on short drops. Their light is the light map's (homeart.js), so they're drawn before it.
const SPANS = [
  [[3604, 212], [4058, 206], 58],
  [[4058, 206], [4438, 202], 44],
  [[4438, 202], [4696, 216], 30],
];
const sag = ([[ax, ay], [bx, by], s], u) => [ax + (bx - ax) * u, ay + (by - ay) * u + 4 * s * u * (1 - u)];
export const BULBS = SPANS.flatMap((sp) => {
  const n = Math.round((sp[1][0] - sp[0][0]) / 32);
  return Array.from({ length: n - 1 }, (_, i) => {
    const [x, y] = sag(sp, (i + 1) / n);
    return [x, y + 8];
  });
});
export function paintFestoon(g) {
  for (const sp of SPANS) {
    const pts = [];
    for (let i = 0; i <= 30; i++) pts.push(sag(sp, i / 30));
    seg(g, '#100e0c', 1.6, pts);
    seg(g, 'rgba(200,180,140,.12)', 0.6, pts.map(([x, y]) => [x, y - 0.8]));
  }
  for (const [x, y] of [[3604, 212], [4696, 216]]) {
    g.fillStyle = '#1a1816';
    g.fillRect(x - 4, y - 3, 8, 6);
  }
  for (const [x, y] of BULBS) {
    seg(g, '#100e0c', 1, [[x, y - 8], [x, y - 3]]);
    g.fillStyle = '#1c1a18';
    g.fillRect(x - 1.8, y - 4, 3.6, 3);
    ell(g, '#ffd9a0', x, y + 1.4, 2.4, 3);
    ell(g, '#fff6e0', x - 0.4, y + 0.8, 1.1, 1.5);
  }
}

// ---------- The cistern: his water, sunk in the lawn ----------
// A riveted steel tank let into the ground, its coping just over the lawn, turf curling over its ends. You see over its front rim into
// it: the far wall, then the water (lily pads, his carp, his lamps in it); its front wall is the tank's, down to its footing.
let CIS = null;
export function drawCistern(g, vx, now, between = () => {}) {
  const [a, b] = HM.POND;
  const P = (x, y, z) => pr(vx, x, y, z);
  // The far wall inside, over the water.
  onPlane(g, vx, DZ, () => stamp(g, sprite('gd-cis-back', [a - 4, LAWN - 2, b - a + 8, WATER - LAWN + 6], (g) => {
    g.fillStyle = vgrad(g, LAWN, WATER, [[0, '#3a3c3a'], [0.3, '#24262a'], [1, '#101214']]);
    g.fillRect(a, LAWN, b - a, WATER - LAWN + 1);
    for (let x = a + 40; x < b; x += 60) seg(g, 'rgba(0,0,0,.4)', 1, [[x, LAWN + 2], [x, WATER]]);
    for (let x = a + 8; x < b; x += 12) ell(g, 'rgba(160,160,150,.25)', x, LAWN + 4, 0.9, 0.9);
    seg(g, 'rgba(120,90,60,.35)', 3, [[a, WATER - 2], [b, WATER - 2]]);
  })));
  // The end walls inside: whichever faces you.
  for (const [x, show] of [[a, vx > a + 6], [b, vx < b - 6]]) {
    if (!show) continue;
    const q = [P(x, LAWN, DZ), P(x, LAWN, -DZ), P(x, WATER + 2, -DZ), P(x, WATER + 2, DZ)];
    fillPts(g, '#1a1c1e', q);
  }
  // The water's face.
  const w0 = P(a, WATER, DZ);
  const w1 = P(b, WATER, DZ);
  const w2 = P(b, WATER, -DZ);
  const w3 = P(a, WATER, -DZ);
  fillPts(g, '#0f1c1a', [w0, w1, w2, w3]);
  fillPts(g, 'rgba(0,0,0,.35)', [w0, w1, [w1[0], w1[1] + 3], [w0[0], w0[1] + 3]]);
  g.save();
  fillPts(g, 'rgba(0,0,0,0)', [w0, w1, w2, w3]);
  g.clip();
  const ym = (w0[1] + w3[1]) / 2;
  // His lamp and his bulbs in the water: short warm streaks, trembling.
  for (const [lx, ly] of [[4058, LAWN - 110], ...BULBS.filter(([x]) => x > a && x < b)]) {
    const k = 0.6 + 0.4 * Math.sin(now / 420 + lx);
    for (let i = 0; i < 3; i++) {
      const dx = Math.sin(now / 260 + i * 2 + lx) * 1.5;
      g.fillStyle = `rgba(255,214,150,${((ly > 300 ? 0.5 : 0.28) * k * (1 - i * 0.28)).toFixed(3)})`;
      g.fillRect(lx - 3 + dx + i, w0[1] + 1 + i * 3, 6 - i * 1.5, 1.6);
    }
  }
  // Carp under the surface.
  for (let k = 0; k < 3; k++) {
    const t = now / (3000 + k * 700) + k * 2.1;
    const fx = (a + b) / 2 + Math.cos(t) * (b - a) * 0.36;
    const fy = ym + 1 + Math.sin(t * 1.3) * 2;
    const dir = -Math.sin(t) >= 0 ? 1 : -1;
    const c = [[220, 120, 50], [230, 222, 206], [200, 90, 40]][k];
    ell(g, rgb(c, 0.55), fx, fy, 6, 1.8);
    fillPts(g, rgb(c, 0.5), [[fx - dir * 5, fy], [fx - dir * 10, fy - 2.4], [fx - dir * 9, fy + 2.4]]);
    if (k === 1) ell(g, 'rgba(200,70,40,.6)', fx + dir * 2, fy - 0.4, 1.6, 1);
  }
  // Lily pads and two flowers, still on the water.
  CIS ??= (() => {
    const r = seeded(4051);
    return Array.from({ length: 7 }, (_, i) => [a + 20 + (i / 7) * (b - a - 30) + r() * 18, r(), 8 + r() * 5, r() * TAU, r() < 0.3]);
  })();
  for (const [px, d, s, rot, fl] of CIS) {
    const py = w0[1] + 2 + d * (w3[1] - w0[1] - 4);
    g.fillStyle = rgb([34, 62, 30]);
    g.beginPath();
    g.ellipse(px, py, s, s * 0.26, 0, rot, rot + TAU - 0.5);
    g.lineTo(px, py);
    g.fill();
    g.fillStyle = 'rgba(120,160,80,.35)';
    g.beginPath();
    g.ellipse(px, py - 0.5, s * 0.9, s * 0.16, 0, rot, rot + TAU - 0.5);
    g.lineTo(px, py - 0.5);
    g.fill();
    if (fl) {
      for (let k = 0; k < 5; k++) leaf(g, px, py - 1, 4, -Math.PI / 2 + (k - 2) * 0.45, 'rgba(236,230,214,.95)', 0.4);
      ell(g, '#e8c060', px, py - 1.5, 1.2, 1);
    }
  }
  // Rings where something touched the water.
  for (let k = 0; k < 3; k++) {
    const u = (now / 2600 + k * 0.33) % 1;
    g.strokeStyle = `rgba(190,220,210,${(0.28 * (1 - u)).toFixed(3)})`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(a + 50 + k * 70, ym, 4 + u * 18, 0.8 + u * 2.4, 0, 0, TAU);
    g.stroke();
  }
  g.restore();
  // What stands in the water (his drum posts) goes between the water and the tank's front.
  between();
  // The front: the tank's rolled coping a little under the lawn, a hand of riveted steel under it, then the same ground the lawn
  // stands on (earth, then rock), so it reads as a tank let into the ground, not a box (Dec 1, /rate).
  onPlane(g, vx, -DZ, () => stamp(g, sprite('gd-cis-front', [a - 30, LAWN - 12, b - a + 60, 340], (g) => {
    const r = seeded(77);
    const steel = RIM + 13;
    g.fillStyle = vgrad(g, RIM, steel, [[0, '#3c3e3e'], [1, '#1c1e20']]);
    g.fillRect(a, RIM, b - a, steel - RIM);
    for (let x = a + 6; x < b - 4; x += 10) ell(g, 'rgba(170,170,160,.28)', x, RIM + 8, 0.9, 0.9);
    for (let x = a + 30; x < b; x += 46 + r() * 30) {
      g.fillStyle = vgrad(g, RIM + 4, steel + 16, [[0, 'rgba(120,64,30,.5)'], [1, 'rgba(120,64,30,0)']]);
      g.fillRect(x, RIM + 4, 4 + r() * 4, steel - RIM + 12);
    }
    // Earth under it, darkest just under the steel, a ragged foot, stones in it; rock below.
    const fw = waves(r, 5, 70);
    const earth = [[a, steel]];
    for (let x = a; x <= b; x += 8) earth.push([x, steel + 34 + fw(x)]);
    earth.push([b, steel]);
    g.fillStyle = '#100c09';
    g.fillRect(a, steel, b - a, 320);
    g.fillStyle = vgrad(g, steel, steel + 44, [[0, '#1a130d'], [0.3, '#3a2a1c'], [1, '#2a1f16']]);
    fillPts(g, g.fillStyle, earth);
    glow(g, '0,0,0', (a + b) / 2, steel + 1, (b - a) / 2, 0.6, 5);
    for (let k = 0; k < 6; k++) {
      const x = a + 14 + (k / 6) * (b - a - 28) + r() * 20;
      const y = steel + 10 + r() * 18;
      const sw = 5 + r() * 7;
      const pts = Array.from({ length: 7 }, (_, i) => {
        const t = (i / 7) * TAU;
        const k2 = 0.75 + r() * 0.35;
        return [x + Math.cos(t) * sw * k2, y + Math.sin(t) * sw * 0.55 * k2];
      });
      fillPts(g, '#0c0907', pts.map(([px, py]) => [px + 0.8, py + 1]));
      fillPts(g, rgb(blend([44, 40, 34], [70, 64, 54], r())), pts);
      seg(g, 'rgba(160,150,130,.18)', 0.8, pts.slice(3, 6));
    }
    for (let k = 0; k < 5; k++) {
      const x = a + 10 + r() * (b - a - 20);
      curve(g, 'rgba(60,44,30,.8)', 1.2, x, steel + 2, x + (r() - 0.5) * 10, steel + 14, x + (r() - 0.5) * 18, steel + 28 + r() * 10);
    }
    // The rock under the earth: big dark faces, a lit lip under the earth's foot.
    for (let k = 0; k < 6; k++) {
      const x = a + (k / 6) * (b - a) + r() * 10;
      const w = (b - a) / 5;
      fillPts(g, rgb(blend([30, 28, 25], [46, 42, 37], r())), [[x, steel + 40 + r() * 8], [x + w, steel + 42 + r() * 8], [x + w - 6, steel + 160], [x + 4, steel + 150]]);
    }
    // Its ground runs on into the lawns' either side: a soft shade over their fronts, no seam on a line (docs/2.5d.md rule 6).
    for (const [x0, x1, u0, u1] of [[a - 30, a, 0, 1], [b, b + 30, 1, 0]]) {
      g.fillStyle = hgrad(g, x0, x1, [[0, `rgba(12,9,7,${u0 * 0.85})`], [1, `rgba(12,9,7,${u1 * 0.85})`]]);
      g.fillRect(x0, steel + 6, x1 - x0, 300);
      g.fillStyle = hgrad(g, x0, x1, [[0, `rgba(12,9,7,${u0 * 0.4})`], [1, `rgba(12,9,7,${u1 * 0.4})`]]);
      g.fillRect(x0, LAWN + 14, x1 - x0, steel - LAWN - 8);
    }
    // The coping: a rolled steel lip, lit along its crest.
    g.fillStyle = vgrad(g, RIM - 4, RIM + 4, [[0, '#8a8c88'], [0.35, '#5a5c5a'], [1, '#222426']]);
    g.beginPath();
    g.roundRect(a - 2, RIM - 4, b - a + 4, 8, 3.5);
    g.fill();
    seg(g, 'rgba(230,226,210,.35)', 1, [[a + 3, RIM - 3.2], [b - 3, RIM - 3.2]]);
    // Turf curling down over the tank's ends from the lawn either side.
    for (const [ex, sd] of [[a, 1], [b, -1]]) for (let k = 0; k < 8; k++) curve(g, rgb(blend([40, 60, 28], [90, 118, 52], r())), 1.4, ex - sd * 3, LAWN - 1, ex + sd * (3 + r() * 5), LAWN - 4 - r() * 4, ex + sd * (5 + r() * 9), RIM - 1 + r() * 5);
  })));
}
// A stepping post in the cistern: an oil drum he filled with concrete, standing in the water, its top worn where he steps.
export function paintDrumPost(g, pl) {
  const c = pl.x + pl.w / 2;
  const rx = pl.w / 2 + 2;
  const tb = yAt(pl.y, DZ);
  const tf = yAt(pl.y, -DZ);
  const wl = WATER;
  // The drum: faded green paint, rust where it's chipped, two rolling hoops.
  g.fillStyle = hgrad(g, c - rx, c + rx, [[0, '#16201c'], [0.3, '#3a4e42'], [0.55, '#4c6050'], [1, '#121a16']]);
  g.fillRect(c - rx, (tb + tf) / 2, rx * 2, wl - (tb + tf) / 2);
  for (const hy of [pl.y + 6]) {
    seg(g, 'rgba(0,0,0,.4)', 1.4, [[c - rx, hy + 1], [c + rx, hy + 1]]);
    seg(g, 'rgba(170,190,170,.22)', 1, [[c - rx, hy], [c + rx, hy]]);
  }
  g.fillStyle = 'rgba(130,70,34,.55)';
  g.fillRect(c - rx * 0.7, pl.y + 3, 5, 5);
  // Wet band at the water, a ripple round it.
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(c - rx, wl - 4, rx * 2, 4);
  g.strokeStyle = 'rgba(190,220,210,.3)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(c, wl, rx + 4, 2.4, 0, 0, Math.PI);
  g.stroke();
  // Its top: the rim, the concrete in it, worn pale in the middle.
  const cy = (tb + tf) / 2;
  const ry = (tf - tb) / 2;
  // The rolled rim, dark steel lit along its near edge; the concrete inside it, sunk a little, darker at the back; a crack, a stone.
  ell(g, '#141816', c, cy + 0.8, rx, ry + 1.2);
  ell(g, '#3a4440', c, cy, rx - 0.6, ry);
  ell(g, '#262a28', c, cy - 0.6, rx - 3, ry - 1.8);
  g.save();
  g.beginPath();
  g.ellipse(c, cy - 0.6, rx - 3, ry - 1.8, 0, 0, TAU);
  g.clip();
  g.fillStyle = vgrad(g, tb, tf, [[0, '#2a2a26'], [0.55, '#45443e'], [1, '#55534a']]);
  g.fillRect(c - rx, tb, rx * 2, tf - tb);
  // Worn paler where his boots land, off centre; one hairline crack running to the rim (no dots: two marks on a disc read as a face).
  ell(g, 'rgba(120,118,106,.35)', c + 4, cy + 1.5, rx * 0.45, ry * 0.4);
  seg(g, 'rgba(14,14,12,.55)', 0.8, [[c - rx + 6, cy + 1], [c - rx + 11, cy - 1.5], [c - rx + 15, cy - 0.5]]);
  g.restore();
  g.strokeStyle = 'rgba(200,200,186,.3)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(c, cy, rx - 0.6, ry, 0, 0.15, Math.PI - 0.15);
  g.stroke();
  seg(g, 'rgba(230,226,210,.3)', 1, [[c - rx + 3, tf - 0.5], [c + rx - 3, tf - 0.5]]);
}

// ---------- The things in his garden, standing at the back of the lawn ----------
// Local: x round 0 on the floor at 0.
export function paintGardenProp(g, k) {
  const r = seeded(k.length * 29 + 7);
  const plank = (x, y, w, h, c) => {
    g.fillStyle = vgrad(g, y, y + h, [[0, rgb(blend(c, [220, 200, 160], 0.15))], [0.3, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.45))]]);
    g.fillRect(x, y, w, h);
    curve(g, rgb(blend(c, [0, 0, 0], 0.5), 0.5), 0.7, x + 2, y + h * 0.5, x + w * 0.5, y + h * 0.5 + (r() - 0.5) * 2, x + w - 2, y + h * 0.5);
  };
  const tin = (x0, x1, y0, y1, base) => {
    // Corrugated sheet: soft ribs, lit and dark in turn, rust running down from the top.
    for (let x = x0; x < x1; x += 4) {
      g.fillStyle = rgb(blend(base, x % 8 < 4 ? [190, 190, 180] : [0, 0, 0], 0.18));
      g.fillRect(x, y0, Math.min(4, x1 - x), y1 - y0);
    }
    for (let k2 = 0; k2 < 4; k2++) {
      const x = x0 + r() * (x1 - x0 - 8);
      g.fillStyle = vgrad(g, y0, y0 + 30, [[0, 'rgba(120,60,28,.55)'], [1, 'rgba(120,60,28,0)']]);
      g.fillRect(x, y0, 4 + r() * 5, 30);
    }
  };
  if (k === 'coop') {
    // His hens' house: crate wood on legs, a tin roof, a slatted ramp down, the red of the heat lamp in its window.
    ell(g, 'rgba(0,0,0,.5)', 0, 0, 40, 3);
    for (const x of [-30, 26]) {
      g.fillStyle = rgb([40, 30, 20]);
      g.fillRect(x, -16, 5, 16);
    }
    for (let y = -62; y < -14; y += 8) plank(-34, y, 68, 7.4, blend([96, 72, 46], [120, 92, 58], r()));
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(-34, -16, 68, 3);
    // Nest box out of the left side.
    for (let y = -46; y < -22; y += 8) plank(-48, y, 15, 7.4, [92, 70, 44]);
    fillPts(g, rgb([70, 72, 70]), [[-50, -46], [-33, -54], [-33, -48], [-50, -42]]);
    // Window, the heat lamp's red behind wire.
    g.fillStyle = '#5a1a10';
    g.fillRect(-20, -52, 18, 14);
    g.fillStyle = 'rgba(255,120,70,.85)';
    g.fillRect(-18, -50, 14, 10);
    for (let x = -18; x < -4; x += 3) seg(g, 'rgba(30,20,16,.7)', 0.6, [[x, -50], [x, -40]]);
    // The pop-hole and its ramp.
    g.fillStyle = '#120c08';
    g.beginPath();
    g.roundRect(8, -34, 14, 18, [6, 6, 0, 0]);
    g.fill();
    for (let i = 0; i < 6; i++) {
      const u = i / 6;
      seg(g, rgb([110, 84, 52]), 2, [[16 + u * 26 - 5, -16 + u * 16], [16 + u * 26 + 5, -16 + u * 16]]);
    }
    seg(g, rgb([70, 52, 32]), 2, [[16, -16], [44, 0]]);
    // Tin roof, one slope, overhanging.
    g.save();
    g.beginPath();
    g.moveTo(-40, -74);
    g.lineTo(40, -64);
    g.lineTo(40, -60);
    g.lineTo(-40, -69);
    g.closePath();
    g.clip();
    tin(-40, 40, -76, -58, [96, 96, 92]);
    g.restore();
    seg(g, 'rgba(0,0,0,.45)', 2, [[-38, -68], [38, -59]]);
  } else if (k === 'drumbed') {
    // A drum cut lengthwise, a trough on welded angle-iron legs: kale, lettuces, carrot tops.
    for (const [x0, x1] of [[-26, -14], [-14, -26], [14, 26], [26, 14]]) seg(g, rgb([66, 50, 36]), 2.6, [[x0, 0], [x1, -26]]);
    ell(g, 'rgba(0,0,0,.45)', 0, 0, 30, 2.6);
    const rim = -44;
    g.fillStyle = vgrad(g, rim, -24, [[0, '#56707e'], [0.4, '#3a5260'], [1, '#18242c']]);
    g.beginPath();
    g.moveTo(-34, rim);
    g.lineTo(34, rim);
    g.quadraticCurveTo(34, -22, 0, -22);
    g.quadraticCurveTo(-34, -22, -34, rim);
    g.fill();
    for (const x of [-12, 12]) seg(g, 'rgba(0,0,0,.35)', 2, [[x, rim + 1], [x, -24]]);
    for (let k2 = 0; k2 < 5; k2++) {
      g.fillStyle = 'rgba(130,64,30,.5)';
      g.fillRect(-30 + r() * 56, rim + 4 + r() * 10, 3 + r() * 4, 2 + r() * 3);
    }
    seg(g, 'rgba(200,210,214,.35)', 1, [[-33, rim + 0.5], [33, rim + 0.5]]);
    blob(g, '#24180f', 0, rim, 32, 3, r, 0.2);
    // Kale on the left, tall and dark, ruffled.
    for (let i = 0; i < 9; i++) leaf(g, -18 + (r() - 0.5) * 8, rim, 14 + r() * 8, -Math.PI / 2 + (r() - 0.5) * 1.7, rgb(blend([30, 52, 44], [70, 100, 82], r() * 0.8)), 0.36);
    // Lettuces, round and pale.
    for (const lx of [4, 20]) for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i / 8) * Math.PI;
      leaf(g, lx, rim + 1, 7 + r() * 3, a, rgb(blend([70, 108, 46], [150, 180, 90], r() * 0.7)), 0.6);
    }
    // Carrot tops at the end.
    for (let i = 0; i < 6; i++) curve(g, rgb([70, 112, 44]), 1, 30, rim, 30 + (r() - 0.5) * 6, rim - 8, 30 + (r() - 0.5) * 14, rim - 14 - r() * 6);
  } else if (k === 'can') {
    // His watering can, galvanised, its rose on, and Greg's ball left on the lawn.
    ell(g, 'rgba(0,0,0,.45)', 0, 0, 13, 2.2);
    g.fillStyle = hgrad(g, -10, 10, [[0, '#4a4e4e'], [0.35, '#9a9e9c'], [1, '#3a3e3e']]);
    g.beginPath();
    g.roundRect(-10, -20, 20, 20, 3);
    g.fill();
    seg(g, 'rgba(0,0,0,.3)', 1, [[-10, -10], [10, -10]]);
    seg(g, '#6a6e6c', 2.4, [[8, -6], [24, -22]]);
    ell(g, '#7a7e7c', 25, -23, 3, 2);
    curve(g, '#5a5e5c', 2, -8, -20, 0, -32, 8, -20);
    ell(g, rgb([118, 34, 26]), 30, -4, 4, 4);
    ell(g, 'rgba(255,190,170,.4)', 29, -5.4, 1.4, 1.4);
  } else if (k === 'shed') {
    // His potting shed out of scrap: a timber frame, tin walls and roof, an old car door for its door, seed trays in the window,
    // a lamp over the door, herbs in tins on a shelf, a hose on its reel.
    ell(g, 'rgba(0,0,0,.5)', 0, 0, 44, 3);
    g.fillStyle = rgb([30, 24, 18]);
    g.fillRect(-40, -88, 80, 88);
    tin(-38, 38, -86, 0, [86, 88, 86]);
    for (const x of [-40, 36]) {
      g.fillStyle = hgrad(g, x, x + 4, [[0, rgb([96, 72, 46])], [1, rgb([50, 36, 24])]]);
      g.fillRect(x, -88, 4, 88);
    }
    // The car door: its panel, window, handle, a crease along it.
    g.fillStyle = vgrad(g, -76, 0, [[0, '#3e5650'], [0.5, '#2c403c'], [1, '#18241f']]);
    g.beginPath();
    g.roundRect(-32, -76, 30, 76, [8, 3, 0, 0]);
    g.fill();
    g.fillStyle = 'rgba(150,180,180,.22)';
    g.beginPath();
    g.roundRect(-29, -72, 24, 24, [6, 2, 2, 2]);
    g.fill();
    seg(g, 'rgba(220,230,220,.3)', 1, [[-27, -70], [-12, -54]]);
    seg(g, 'rgba(0,0,0,.4)', 1, [[-31, -36], [-3, -36]]);
    seg(g, 'rgba(200,210,200,.25)', 1, [[-31, -37], [-3, -37]]);
    g.fillStyle = '#9a9e9a';
    g.fillRect(-10, -42, 6, 2);
    // Window with his seedlings in their trays.
    g.fillStyle = '#16140e';
    g.fillRect(4, -70, 28, 22);
    g.fillStyle = 'rgba(255,214,150,.25)';
    g.fillRect(5, -69, 26, 20);
    for (let x = 7; x < 30; x += 4) for (const y of [-56, -52]) ell(g, rgb([96, 140, 60]), x, y, 1.6, 1.4);
    seg(g, rgb([70, 52, 34]), 2, [[4, -59], [32, -59]]);
    // The lamp over the door.
    seg(g, '#1a1816', 2, [[-17, -88], [-17, -94]]);
    fillPts(g, '#2a2826', [[-24, -94], [-10, -94], [-13, -100], [-21, -100]]);
    ell(g, '#ffe0a8', -17, -92.5, 3.4, 1.6);
    // Roof: tin, one slope back, overhanging both ends.
    g.save();
    g.beginPath();
    g.moveTo(-48, -86);
    g.lineTo(48, -100);
    g.lineTo(48, -95);
    g.lineTo(-48, -81);
    g.closePath();
    g.clip();
    tin(-48, 48, -102, -80, [100, 100, 96]);
    g.restore();
    seg(g, 'rgba(0,0,0,.5)', 2.4, [[-46, -80], [46, -94]]);
    // A shelf of herbs in tins by the door, his hose on its reel at the other end.
    seg(g, rgb([90, 66, 42]), 3, [[4, -30], [34, -30]]);
    for (const x of [9, 19, 29]) {
      g.fillStyle = '#7a7e7c';
      g.fillRect(x - 4, -40, 8, 10);
      for (let i = 0; i < 5; i++) leaf(g, x + (r() - 0.5) * 4, -40, 5 + r() * 3, -Math.PI / 2 + (r() - 0.5) * 1.8, rgb(blend([50, 90, 40], [110, 150, 70], r())), 0.32);
    }
    g.lineWidth = 3;
    g.strokeStyle = '#1d3a24';
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(46, -16, 9 - i * 2, 9 - i * 2, 0, 0, TAU);
      g.stroke();
    }
    ell(g, '#3a3c3a', 46, -16, 2.4, 2.4);
    seg(g, '#3a3c3a', 2, [[46, -16], [46, 0]]);
  } else if (k === 'pole') {
    // His pole by the cistern: scaffold tube, clamps, a cage lamp turned to the water, the bulbs' wire at its top, a junction box.
    ell(g, 'rgba(0,0,0,.5)', 0, 0, 10, 2.4);
    g.fillStyle = hgrad(g, -3, 3, [[0, '#26282a'], [0.4, '#6a6e70'], [1, '#1c1e20']]);
    g.fillRect(-3, -226, 6, 226);
    for (const y of [-220, -118, -60]) {
      g.fillStyle = '#4a4e50';
      g.fillRect(-5, y, 10, 5);
      ell(g, '#8a8e8e', 4, y + 2.5, 1.2, 1.2);
    }
    g.fillStyle = '#2a2c2c';
    g.fillRect(-12, -66, 9, 12);
    seg(g, '#1a1a1a', 1.4, [[-8, -54], [-8, -4], [-2, 0]]);
    seg(g, '#3a3c3e', 2.4, [[3, -116], [16, -110]]);
    g.save();
    g.translate(18, -108);
    g.rotate(0.5);
    fillPts(g, '#222426', [[-6, -6], [6, -6], [8, 6], [-8, 6]]);
    ell(g, '#fff0cc', 0, 6, 6, 2);
    for (const x of [-5, 0, 5]) seg(g, '#111', 0.8, [[x, -6], [x * 1.3, 8]]);
    g.restore();
  }
}

// ---------- His hens ----------
// Three of them scratching about the left lawn. They keep out of your way: come near and they run, wings going.
const HENS = [
  { x: 3720, d: 1, c: [150, 82, 40] },
  { x: 3830, d: -1, c: [214, 200, 172] },
  { x: 3940, d: 1, c: [120, 64, 34] },
];
const HEN_L = 3654;
const HEN_R = 4030;
let henT = 0;
export function drawHens(g, now, you) {
  const dt = Math.min(0.1, henT ? (now - henT) / 1000 : 0);
  henT = now;
  for (const [i, h] of HENS.entries()) {
    const near = you && Math.abs(you.y - LAWN) < 50 && Math.abs(you.x - h.x) < 90;
    h.run = near ? 1 : Math.max(0, (h.run ?? 0) - dt * 1.4);
    if (near) h.d = you.x < h.x ? 1 : -1;
    else if (Math.sin(now / 2300 + i * 2.7) > 0.93) h.d = Math.sin(now / 5000 + i) > 0 ? 1 : -1;
    const walk = h.run > 0 ? 150 * h.run : Math.max(0, Math.sin(now / 900 + i * 1.7)) * 16;
    h.x = Math.max(HEN_L, Math.min(HEN_R, h.x + h.d * walk * dt));
    if (h.x === HEN_L || h.x === HEN_R) h.d = -h.d;
    paintHen(g, h, now / 1000 + i * 1.3, walk);
  }
}
function paintHen(g, h, t, walk) {
  const { x, d, c, run } = h;
  const y = LAWN - 1;
  const peck = !run && walk < 4 && Math.sin(t * 2.4) > 0.5;
  const step = Math.sin(t * (run ? 26 : 9)) * (walk > 1 ? 1 : 0);
  const hop = run ? Math.abs(Math.sin(t * 13)) * 3 : 0;
  ell(g, 'rgba(0,0,0,.35)', x, y + 0.5, 9, 1.6);
  g.save();
  g.translate(x, y - hop);
  g.scale(d, 1);
  seg(g, '#c89a3a', 1.2, [[-1, -6], [-1 + step * 2.4, 0]]);
  seg(g, '#c89a3a', 1.2, [[2, -6], [2 - step * 2.4, 0]]);
  // Body, tail up behind, the darker wing over it (beating when she runs).
  const ink = '#1a120c';
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(0, -10, 9.4, 6.4, -0.1, 0, TAU);
  g.fill();
  fillPts(g, ink, [[-6, -12], [-13, -21], [-10, -9]]);
  ell(g, rgb(c), 0, -10, 8.2, 5.2, -0.1);
  fillPts(g, rgb(blend(c, [0, 0, 0], 0.25)), [[-6, -12], [-12, -19.5], [-9, -9.5]]);
  const flap = run ? Math.sin(t * 30) * 0.9 : 0;
  g.save();
  g.translate(-1, -11);
  g.rotate(-0.15 - Math.max(0, flap));
  ell(g, rgb(blend(c, [0, 0, 0], 0.3)), -1, 0, 5.4, 3.2);
  g.restore();
  ell(g, rgb(blend(c, [255, 240, 210], 0.3), 0.7), 2, -13, 4, 1.6);
  // Head: down to the ground when she pecks.
  const hx = peck ? 9 : 7;
  const hy = peck ? -3 : -16 + (run ? -1 : 0);
  seg(g, rgb(c), 3.4, [[5, -12], [hx - 1, hy + 1]]);
  ell(g, ink, hx, hy, 3.6, 3.4);
  ell(g, rgb(c), hx, hy, 2.8, 2.6);
  ell(g, '#c0281c', hx - 0.4, hy - 3, 1.8, 1.4);
  ell(g, '#c0281c', hx + 1.6, hy + 2.6, 0.9, 1.2);
  fillPts(g, '#d8a840', [[hx + 2.4, hy - 0.8], [hx + 5.4, hy + 0.4], [hx + 2.4, hy + 1.2]]);
  ell(g, '#0b0a0a', hx + 0.8, hy - 0.6, 0.8, 0.8);
  g.restore();
}
