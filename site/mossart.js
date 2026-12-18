// Area 9 past the Kill Pit (Nov 25): the art. Layout mossmap.js, rules mossrun.js, what moves mosslife.js. Built to docs/2.5d.md: live
// perspective, every solid floor a block whose sides are its front carried round the corner, "the edge" on every top, no ruled lines,
// nothing cropped, higher floors further back; flat painted shapes, no noise; lit the War Room's way (one low-res light map multiplied over
// the world and everyone in it, warm light added over it, baked once).
//
// Two places. The green shelf: Areas 7-8's jungle over Ken's Rise's kind of rock, turf and dark earth. The Mosscave: folded stone. Every
// face, wall and floating stone is the same layered rock, bent into great folds (real caves' folded strata, here Bourbon's doing), thick
// moss on every ledge he's touched, the stones he pulled out of the walls still showing the wall's layers, tilted, and their sockets left
// behind them. Daylight only at the mouth and down the Garden's hole; the rest is Emman's lamps and dim moss.
// Adrian's: the cave's look is its own, floating stones only there, the last hall looks like any other part of it. Every shape, colour and
// number mine, unseen.
import { CREAM, labelSprite, sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, glow, mix, seeded, vgrad, hgrad } from './paint.js';
import { DZ, VY, onPlane, pr, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { beam as beam0, lantern, logV as logV0 } from './larchfall.js';
import { BOBS, CAVE_X, END, FLOORS, FOX, GATES, LIFTS, NOTES, PLATES, WATERS, bobY } from './mossmap.js';
import { trapSprite } from './fx.js';
import { slabsSteps as slabsSteps0 } from './slabs.js';

const { rgb, blend, ell, seg, fillPts, curve, puff, LEAF, MOSS, BARK } = J;
// Larchfall's timber, by its middle and with its colour as numbers.
const logV = (g, x, y0, y1, w, point = 0) => logV0(g, x - w / 2, y0, y1, w, point);
const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const beam = (g, x0, y0, x1, y1, w, c) => beam0(g, x0, y0, x1, y1, w, hex(c));
export const D = 2 * DZ;
const WRAP = D + 10;
const FOOT = 700;
export const smooth = (u) => u * u * (3 - 2 * u);
export const ramp = (x, a, b) => smooth(clamp01((x - a) / (b - a)));
export const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Spores pinned to the world (never the screen, Nov 27, Adrian: they followed him): one per cell, rising through it and fading in and out.
// ink(k) gives the fill for brightness k (0-1).
export function worldMotes(g, l, t, w, h, now, cell, speed, ink) {
  for (let cx = Math.floor(l / cell); cx <= Math.floor((l + w) / cell); cx++) {
    for (let cy = Math.floor(t / cell); cy <= Math.floor((t + h) / cell); cy++) {
      const u = (h2(cx, cy + 0.5) + now * speed * (1 + h2(cy, cx))) % 1;
      const x = (cx + h2(cx, cy)) * cell + Math.sin(now / 1400 + cx + cy) * 22;
      g.fillStyle = ink(Math.sin(Math.PI * u) * (0.5 + 0.5 * Math.sin(now / 520 + cx * 1.7 + cy)));
      g.fillRect(x, (cy + 1 - u) * cell, 1.5, 1.5);
    }
  }
}
// Smooth value noise along a line, 0-1; the same at a place whoever asks, so neighbours' pictures meet.
export const vn = (x, s = 0) => {
  const i = Math.floor(x);
  return mix(h2(i, s), h2(i + 1, s), smooth(x - i));
};
// How much of the cave you're in at x, 0 in the open, 1 inside.
export const caveAt = (x) => ramp(x, CAVE_X - 190, CAVE_X + 420);

// ---------- A cache of big pictures ----------
const CACHE = new Map();
let SHARP = 1;
// Nov 26: a film can hold the bakes' sharpness where play had it (`lockSharp(true)`), so its zooms never rebake anything mid-move; a range
// can be kept from eviction (`keepMoss`), and `warmMoss` bakes what a window holds without drawing it, so the film's way is ready first.
let LOCK = 0;
let LAST = 1;
let KEEP = null;
let WARM = false;
export function lockSharp(v) {
  LOCK = v === true ? LAST : v;
  if (!v) KEEP = null;
}
// k: one window [l, r] or a list of them.
export const keepMoss = (k) => (KEEP = k && (typeof k[0] === 'number' ? [k] : k));
let warmC = null;
// budget: how many new pictures one call may bake (Nov 26: a whole window in one frame was a 20-200 ms hitch by the lookout). Past it the
// pass stops where it is and returns false; call again until it returns true.
let warmLeft = Infinity;
const BUSY = {};
let made = 0;
const spend = () => {
  if (WARM && warmLeft-- <= 0) throw BUSY;
  made++;
};
// at: bake at this sharpness instead of the road's (the fight arena's, baked ahead on the road: mossrise.js warmRise).
export function warmMoss(eye, camp, now, at = 0, budget = Infinity) {
  warmC ??= canvas(2, 2);
  const g = warmC.getContext('2d');
  const q = at || LOCK || LAST;
  g.setTransform(q, 0, 0, q, -eye.l * q, -eye.t * q);
  WARM = true;
  warmLeft = budget;
  try {
    drawMossWorld(g, eye, camp, now, null);
    drawMossNear(g, eye);
    return true;
  } catch (e) {
    if (e !== BUSY) throw e;
    warmC = null; // left mid-draw with saves open: a fresh scratch next time
    return false;
  } finally {
    WARM = false;
    warmLeft = Infinity;
  }
}
const sharp = (k = 1) => Math.max(0.5, Math.round(Math.min(1.75, SHARP * k) * 4) / 4);
// A picture baked sharper serves a lower sharpness too (Nov 27: a step down in quality rebaked every picture on screen in one frame).
const fresh = (k, q) => CACHE.get(k)?.q >= q;
function baked(key, box, paint, q) {
  const k = key;
  let e = CACHE.get(k);
  if (!(e?.q >= q)) {
    spend();
    const c = canvas(box[2] * q, box[3] * q);
    const g = c.getContext('2d');
    g.scale(q, q);
    g.translate(-box[0], -box[1]);
    paint(g, c);
    e = { c, box, q };
    CACHE.set(k, e);
  }
  return e;
}
const put = (g, e, x = 0, y = 0) => g.drawImage(e.c, x + e.box[0], y + e.box[1], e.box[2], e.box[3]);
// Kept: near the camera or in one of `keepMoss`'s windows, each on its own (Nov 27: Area 11 keeps Bourbon's hall, x 10800-12900 in Area
// 9's numbers, and its own view, x -1500 to 13000; one window spanning both kept everything between).
function evict(l, r) {
  if (WARM) return;
  const out = (e, a, b) => e.box[0] > b + 1500 || e.box[0] + e.box[2] < a - 1500;
  for (const [k, e] of CACHE) if (out(e, l, r) && !KEEP?.some(([a, b]) => !out(e, a, b))) CACHE.delete(k);
}

// ---------- Pieces ----------
const SOFT_TOP = { pod: 'turf', fern: 'turf', root: 'turf', gully: 'mud', moss: 'turf', lean: 'mossy', wet: 'mossy', mouth: 'mossy', cave: 'mossy', ledge: 'mossy', float: 'mossy' };
// Nov 27: Area 11 (sunkart.js) builds its floors with these too: a piece may say `cave`, `foot`, `key` (its cache prefix), `face` and
// `paintTop` (its own painters), `busy` (spots kept clear); Area 9's pieces say none of it.
const inCave = (p) => p.cave ?? p.x0 >= CAVE_X - 5;
const solid = FLOORS.filter(([, , , k]) => k !== 'deck' && k !== 'hide');
export const PIECES = solid.map(([x0, x1, y, k, rp = 0]) => ({ x0, x1, y, rp, k, w: x1 - x0, top: SOFT_TOP[k], float: k === 'float' }));
export const bobPieces = BOBS.map(([x0, x1, y, i]) => ({ x0, x1, y, rp: 0, k: 'float', w: x1 - x0, top: 'mossy', float: true, bob: i }));
export const Y = (p, x) => p.y + (p.rp * Math.max(0, Math.min(p.w, x - p.x0))) / p.w;
for (const p of PIECES) {
  const meets = (q, x) => q !== p && !q.float && q.k !== 'lean' && q.k !== 'ledge' && !p.float && Math.abs(Y(q, x) - Y(p, x)) < 0.5;
  p.jl = PIECES.find((q) => q.x1 === p.x0 && meets(q, p.x0)) ?? null;
  p.jr = PIECES.find((q) => q.x0 === p.x1 && meets(q, p.x1)) ?? null;
}
// How deep a floating stone goes under its top.
const floatH = (p) => 46 + p.w * 0.34;
// How far in a free side is, d under its top: straight down the shoulder, then wandering in lumps; a floating stone tapers to a torn point.
export function inset(p, side, d) {
  // `p.inset`: a built end of its own (Area 13's brick walks), front and side alike.
  if (p.inset) return p.inset(side, d);
  const s = p.x0 * 0.7 + side * 31;
  if (p.float) {
    const t = clamp01(d / floatH(p));
    const own = side ? 0.55 + 0.2 * h2(p.x0, 4) : 1 - (0.55 + 0.2 * h2(p.x0, 4));
    return Math.max(0, p.w * own * t ** 1.5 + (vn(d / 9, s) - 0.5) * 9 * clamp01(d / 12) * (1 - t * 0.6));
  }
  const deep = Math.min(24, 5 + p.w * 0.06);
  const u = clamp01(d / 150);
  return Math.max(0, (deep * (0.25 + 0.75 * u) * (0.45 + 0.9 * vn(d / 46, s)) + (vn(d / 13, s + 7) - 0.5) * 7) * clamp01((d - 9) / 16));
}
const footOf = (p) => p.foot ?? (p.float ? p.y + floatH(p) : p.k === 'lean' ? 273 : FOOT);
// The front's outline, from over its crest down.
function outline(p) {
  const foot = footOf(p);
  const L = [];
  const R = [];
  const yl = p.y;
  const yr = p.y + p.rp;
  for (let d = 0; yl + d <= foot; d += 5) L.push([p.jl ? p.x0 - 1 : p.x0 + inset(p, 0, d), yl + d]);
  for (let d = 0; yr + d <= foot; d += 5) R.push([p.jr ? p.x1 + 1 : p.x1 - inset(p, 1, d), yr + d]);
  if (!p.float) {
    L.push([L[L.length - 1][0], foot + 2]);
    R.push([R[R.length - 1][0], foot + 2]);
  }
  return [[p.jl ? p.x0 - 1 : p.x0 - 1, yl - 16], [p.jr ? p.x1 + 1 : p.x1 + 1, yr - 16], ...R, ...L.reverse()];
}

// ---------- Rock ----------
const RG = { seam: [30, 30, 32], dark: [58, 58, 60], mid: [88, 86, 84], lit: [128, 120, 106], sun: [176, 160, 128] };
// Natural slabs (the green shelf): slabs.js (Dec 5), with moss lying on the ledges of what stands out (`moss` how often, `mossC` its colour).
export const slabsSteps = (g, xa, xb, ya, yb, P, seed, o = {}) => slabsSteps0(g, xa, xb, ya, yb, P, seed, { ...o, mat: (c, top, sd) => cushion(c, top, sd, o.mossC ?? MOSS) });
// A painter in steps (`yield`) painted at once; one that isn't in steps has painted already.
export const finish = (it) => {
  if (it?.next) while (!it.next().done);
};
export const slabs = (...a) => finish(slabsSteps(...a));
// Moss lying along a ledge (its points left to right): one soft mat, swelling and thinning, its shade under it, lit along its top, a ragged
// foot with threads hanging; never a string of balls.
export function cushion(g, line, seed, C = MOSS, k = 1, threads = 0.18) {
  const r = seeded(Math.abs(Math.round(seed * 97)) + 5);
  const at = (t) => {
    const f = clamp01(t) * (line.length - 1);
    const i = Math.min(line.length - 2, Math.floor(f));
    return [mix(line[i][0], line[i + 1][0], f - i), mix(line[i][1], line[i + 1][1], f - i)];
  };
  const len = Math.hypot(line.at(-1)[0] - line[0][0], line.at(-1)[1] - line[0][1]);
  const n = Math.max(6, Math.round(len / 3.2));
  const t0 = 0.02 + r() * 0.1;
  const t1 = 0.9 + r() * 0.1;
  const ph = r() * 50;
  const P = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const [x, y] = at(mix(t0, t1, u));
    const end = Math.sin(Math.PI * clamp01(u)) ** 0.55;
    const up = (1.2 + 5.2 * vn(x / 13 + ph, 3) + 1.8 * vn(x / 4 + ph, 4)) * end * k;
    const dn = (1 + 3.4 * vn(x / 9 + ph, 5) + 2.4 * vn(x / 3 + ph, 6)) * end * k;
    return [x, y, up, dn];
  });
  const mat = (f0, f1, c) => {
    g.fillStyle = c;
    g.beginPath();
    P.forEach((p, i) => (i ? g.lineTo(p[0], f0(p)) : g.moveTo(p[0], f0(p))));
    for (let i = n; i >= 0; i--) g.lineTo(P[i][0], f1(P[i]));
    g.fill();
  };
  mat((p) => p[1], (p) => p[1] + p[3] + 4.5, 'rgba(3,7,5,.34)');
  mat((p) => p[1] - p[2], (p) => p[1] + p[3], rgb(blend(C[0], [8, 18, 10], 0.34)));
  mat((p) => p[1] - p[2], (p) => p[1] + p[3] * 0.3, rgb(C[0]));
  mat((p) => p[1] - p[2], (p) => p[1] - p[2] * 0.34, rgb(blend(C[0], C[1], 0.62)));
  for (let i = 1; i < n; i++) {
    const [x, y, up, dn] = P[i];
    if (vn(x / 11 + ph, 8) > 0.42) seg(g, rgb(blend(C[1], C[2], 0.7), 0.85), 1.1, [[x - 2, y - up + 0.5], [x + 2, P[Math.min(n, i + 1)][1] - P[Math.min(n, i + 1)][2] + 0.5]]);
    if (r() < 0.5) ell(g, rgb(blend(C[0], C[1], r()), 0.8), x, y - up * 0.3 + (r() - 0.5) * dn, 1 + r() * 1.6, 0.7 + r() * 0.7);
    if (r() < threads * k) curve(g, rgb(blend(C[0], C[1], r() * 0.8)), 0.9, x, y + dn * 0.6, x + (r() - 0.5) * 3, y + dn + 4, x + (r() - 0.5) * 5, y + dn + 5 + r() * 13);
  }
}

// Cave rock (Nov 25, Adrian: "the walls are so so bad"; the first go's bent lines read as wallpaper): masses. Each crag is one lump of stone
// with a top that takes the light, a front broken into a few planes, its left in shade, its foot dark; a wall is many of them, big ones
// behind, smaller in front, with deep dark between.
export const CAVE_MOSS = [[46, 82, 40], [84, 128, 54], [142, 178, 82]];
const RC = { seam: [20, 23, 23], dark: [46, 50, 48], mid: [76, 78, 71], lit: [116, 112, 94], sun: [168, 154, 118] };
export const RW = { seam: [13, 20, 20], dark: [31, 43, 42], mid: [49, 64, 61], lit: [80, 97, 90], sun: [122, 134, 116] };
export function crag(g, x, y, w, h, P, r, o = {}) {
  // Outline: flat-ish shoulders, a broken top, a narrower foot, all corners.
  const top = [];
  const nT = 4 + Math.floor(r() * 3);
  const lean = (r() - 0.5) * w * 0.16;
  for (let i = 0; i <= nT; i++) {
    const t = i / nT;
    top.push([x - w / 2 + t * w + (i && i < nT ? (r() - 0.5) * w * 0.09 : 0), y - h / 2 + h * (0.2 * (2 * t - 1) ** 2 + (r() - 0.5) * 0.13)]);
  }
  const R = [[x + w * (0.5 + (r() - 0.5) * 0.08), y - h * 0.1], [x + w * (0.44 + r() * 0.1) + lean, y + h * 0.22]];
  const Lf = [[x - w * (0.44 + r() * 0.1) + lean, y + h * 0.24], [x - w * (0.5 + (r() - 0.5) * 0.08), y - h * 0.06]];
  const foot = [];
  const nF = 3 + Math.floor(r() * 2);
  for (let i = nF; i >= 0; i--) foot.push([x - w * 0.36 + (i / nF) * w * 0.72 + lean, y + h * (0.5 - r() * 0.1)]);
  const all = [...top, ...R, ...foot, ...Lf];
  const path = (pts) => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  // Its shade on what's behind it.
  g.lineJoin = 'round';
  g.save();
  g.filter = 'blur(5px)';
  g.translate(-3, 5);
  path(all);
  g.fillStyle = 'rgba(2,5,6,.55)';
  g.fill();
  g.restore();
  const base = blend(P.dark, P.mid, 0.35 + r() * 0.5);
  path(all);
  g.fillStyle = vgrad(g, y - h / 2, y + h / 2, [[0, rgb(blend(base, P.lit, 0.22))], [0.45, rgb(base)], [1, rgb(blend(base, P.seam, 0.72))]]);
  g.fill();
  g.save();
  path(all);
  g.clip();
  // The ridge under its top, and the planes of its front hung from it.
  const ridge = top.map(([px, py], i) => [px + (r() - 0.5) * w * 0.05, py + h * (0.12 + r() * 0.16) * (i === 0 || i === nT ? 0.5 : 1)]);
  for (let i = 0; i < nT; i++) {
    const a = ridge[i];
    const b = ridge[i + 1];
    const fa = [mix(a[0], x + lean, 0.16) + (r() - 0.5) * w * 0.14, y + h * (0.3 + r() * 0.34)];
    const fb = [mix(b[0], x + lean, 0.16) + (r() - 0.5) * w * 0.14, y + h * (0.3 + r() * 0.34)];
    const u = (i + 0.5) / nT;
    const tone = (u - 0.42) * 0.62 + (r() - 0.5) * 0.44;
    fillPts(g, tone > 0 ? rgb(P.lit, Math.min(0.5, tone)) : rgb(P.seam, Math.min(0.6, -tone * 1.3)), [a, b, fb, fa]);
    if (r() < 0.6) seg(g, rgb(P.seam, 0.5), 1 + r(), [a, [mix(a[0], fa[0], 0.5) + (r() - 0.5) * 8, mix(a[1], fa[1], 0.5)], fa]);
    if (r() < 0.5) {
      // A smaller broken plane in it.
      const c = [mix(a[0], b[0], 0.2 + r() * 0.3), mix(a[1], fa[1], 0.35 + r() * 0.3)];
      fillPts(g, r() < 0.5 ? rgb(P.seam, 0.28) : rgb(P.lit, 0.16), [c, [c[0] + w * (0.06 + r() * 0.1), c[1] - h * 0.04], [c[0] + w * 0.1, c[1] + h * (0.1 + r() * 0.12)], [c[0] + w * 0.01, c[1] + h * 0.12]]);
    }
  }
  fillPts(g, vgrad(g, y - h / 2, y - h * 0.1, [[0, rgb(blend(P.lit, P.sun, 0.5 * (o.lit ?? 1)))], [1, rgb(blend(P.mid, P.lit, 0.6))]]), [...top, ...ridge.slice().reverse()]);
  // Edge light along the ridge in runs; the left in shade, the foot in the dark.
  for (let i = 0; i < nT; i++) if (r() < 0.75) seg(g, rgb(blend(P.lit, P.sun, 0.8), 0.3 + 0.35 * r()), 1.3, [ridge[i], ridge[i + 1]]);
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, rgb(P.seam, 0.55)], [0.42, rgb(P.seam, 0.05)], [0.8, rgb(P.sun, 0.06)], [1, rgb(P.seam, 0.12)]]);
  g.fillRect(x - w, y - h, w * 2, h * 2);
  g.fillStyle = vgrad(g, y + h * 0.05, y + h * 0.5, [[0, rgb(P.seam, 0)], [1, rgb(P.seam, 0.7)]]);
  g.fillRect(x - w, y, w * 2, h);
  g.restore();
  if (r() < (o.moss ?? 0)) cushion(g, top.map(([px, py]) => [px, py + 1]), x * 0.31 + y, o.mossC ?? CAVE_MOSS, o.mossK ?? 1, 0.1);
  return top;
}
// A hanging stone: its root lost in the roof's dark, lumpy sides, a lit right edge.
export function spike(g, x, y, w, h, dim = 0, root = [12, 16, 16]) {
  const r = seeded(Math.abs(Math.round(x * 3 + h * 7)) + 1);
  const half = (t) => w * (1.9 * (1 - t) ** 4 + 0.95 * (1 - t) ** 0.8) * (1 + (vn(t * 7 + x, 3) - 0.5) * 0.34 * (1 - t));
  const bend = (r() - 0.5) * w;
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([x - half(i / 10) + bend * (i / 10) ** 2, y + h * (i / 10)]);
  for (let i = 10; i >= 0; i--) pts.push([x + half(i / 10) * 0.94 + bend * (i / 10) ** 2, y + h * (i / 10)]);
  const c = (v) => blend(v, [40, 58, 55], dim);
  fillPts(g, vgrad(g, y, y + h, [[0, rgb(root, 0.01)], [0.14, rgb(root)], [0.5, rgb(c([52, 56, 50]))], [1, rgb(c([92, 90, 74]))]]), pts);
  fillPts(g, vgrad(g, y, y + h, [[0, 'rgba(255,240,204,0)'], [0.3, 'rgba(255,240,204,.04)'], [1, `rgba(255,240,204,${(0.26 * (1 - dim)).toFixed(3)})`]]), [...pts.slice(11, 22), ...Array.from({ length: 8 }, (_, i) => [x + half(i / 7) * 0.3 + bend * (i / 7) ** 2, y + h * (i / 7)])]);
}

// ---------- The edge (docs/2.5d.md) ----------
const LIPS = {
  turf: { c: [[176, 198, 96], [112, 148, 58], [68, 102, 42], [34, 56, 26]], crest: [226, 232, 148], blade: [[58, 92, 38], [146, 176, 72]] },
  mossy: { c: [[150, 182, 86], [96, 136, 56], [58, 92, 40], [28, 48, 26]], crest: [206, 224, 136], blade: [[52, 88, 40], [120, 158, 70]] },
  bark: { c: [[188, 152, 104], [128, 96, 62], [86, 62, 40], [44, 30, 20]], crest: [222, 190, 140], blade: null },
  mud: { c: [[150, 128, 88], [106, 86, 56], [72, 56, 36], [38, 28, 18]], crest: [186, 164, 116], blade: null },
  // Area 11's hidden cave (hiddenart.js): the temple's worn cornice, and loose shale.
  stone: { c: [[196, 202, 192], [150, 158, 154], [104, 112, 114], [46, 54, 60]], crest: [238, 240, 226], blade: null },
  slate: { c: [[132, 140, 144], [96, 104, 110], [66, 74, 82], [30, 36, 42]], crest: [178, 186, 186], blade: null },
};
const LIP_AT = [0, 0.24, 0.5, 0.78, 1];
const shoulder = (x, s) => 4.6 + 3.4 * vn(x / 33, s) + 1.6 * vn(x / 9, s + 1) + 6 * Math.max(0, vn(x / 57, s + 2) - 0.6) * 2.5;
const crestY = (x, s) => (vn(x / 14, s + 3) - 0.5) * 1.7 + (vn(x / 5, s + 4) - 0.5) * 0.8;
// What was painted over the crest comes off before the lip goes on.
function trimTop(g, at, xa, xb, s = 50) {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  g.beginPath();
  g.moveTo(xa - 4, at(xa) - 60);
  for (let x = xa - 4; x <= xb + 4; x += 3) g.lineTo(x, at(x) + crestY(x, s) + 0.4);
  g.lineTo(xb + 4, at(xb) - 60);
  g.fill();
  g.restore();
}
// Drawn on the front's plane from xa to xb along `at(x)`, the top's height there.
function lip(g, at, xa, xb, mat, seed, o = {}) {
  const C = LIPS[mat];
  const r = seeded(Math.abs(Math.round(seed * 13 + xa)) + 3);
  const s = o.salt ?? 50;
  const SH = (x) => shoulder(x, s) * (o.k ?? 1);
  const T = (x) => at(x) + crestY(x, s);
  // Its shade on whatever it lies on.
  for (const [d, a] of [[9, 0.2], [4.5, 0.38]]) {
    g.fillStyle = `rgba(4,6,6,${a})`;
    g.beginPath();
    for (let x = xa; x <= xb; x += 4) g.lineTo(x, T(x) + SH(x) - 1);
    for (let x = xb; x >= xa; x -= 4) g.lineTo(x, T(x) + SH(x) + d);
    g.fill();
  }
  for (let i = 3; i >= 0; i--) {
    g.fillStyle = rgb(C.c[i]);
    g.beginPath();
    for (let x = xa; x <= xb + 2; x += 3) g.lineTo(x, T(x) + SH(x) * LIP_AT[i] - 0.4);
    for (let x = xb + 2; x >= xa; x -= 3) g.lineTo(x, T(x) + SH(x) * LIP_AT[i + 1] * (i === 3 ? 1 : 1.06) + (vn(x / 6, s + 8 + i) - 0.5) * 1.6);
    g.fill();
  }
  // The crest: the brightest line, broken, never ruled.
  g.lineCap = 'round';
  for (let x = xa; x < xb; x += 7) {
    const a = 0.45 + 0.5 * vn(x / 23, s + 9);
    g.strokeStyle = rgb(C.crest, a);
    g.lineWidth = 1 + vn(x / 11, s + 10) * 0.9;
    g.beginPath();
    g.moveTo(x, T(x));
    g.lineTo(x + 7.4, T(x + 7.4));
    g.stroke();
  }
  if (C.blade) {
    // Blades curling over it and hanging off its foot; tufts standing on it.
    for (let x = xa + 1; x < xb - 1; x += 1.7 + r() * 2.6) {
      const y = T(x) + 1 + r() * SH(x) * 0.7;
      const len = (mat === 'turf' ? 3.5 : 2) + r() * (mat === 'turf' ? 6 : 4);
      curve(g, rgb(blend(C.blade[0], C.blade[1], r()), 0.9), 0.9, x, y, x + (r() - 0.5) * 2, y + len * 0.6, x + (r() - 0.5) * 4, y + len);
    }
    for (let x = xa + 2; x < xb - 2; x += 4 + r() * 10) {
      const y = T(x) + 0.6;
      const len = (mat === 'turf' ? 2.5 : 1.4) + r() * (mat === 'turf' ? 4.5 : 2.4);
      curve(g, rgb(blend(C.blade[0], C.crest, 0.2 + r() * 0.6)), 0.8, x, y, x + (r() - 0.5) * 1.4, y - len * 0.6, x + (r() - 0.3) * 3, y - len);
    }
    for (let x = xa + 8; x < xb - 8; x += 15 + r() * 30) {
      if (r() < 0.4) continue;
      const y = T(x) + SH(x) - 1;
      const len = 5 + r() * 14;
      curve(g, rgb(C.c[2]), 1.5, x, y, x + (r() - 0.5) * 4, y + len * 0.6, x + (r() - 0.5) * 5, y + len);
      curve(g, rgb(C.c[1], 0.7), 0.7, x + 0.5, y, x + (r() - 0.5) * 4, y + len * 0.6, x + (r() - 0.5) * 5, y + len * 0.9);
    }
  }
}

// ---------- A block's face: its front and what `WRAP` past each free corner lays round its sides ----------
function soilDepth(x, s) {
  return 15 + 24 * vn(x / 66, s) + 14 * vn(x / 23, s + 1) + 5 * vn(x / 7, s + 2) - 22 * Math.max(0, vn(x / 120, s + 3) - 0.66) * 2.2;
}
function earthBands(earth, at, ft) {
  earth((x) => at(x) - 2, (x) => ft(x) + 7, 'rgba(6,6,6,.3)');
  earth((x) => at(x) - 2, ft, '#4a3524');
  earth((x) => at(x) - 2, (x) => mix(at(x), ft(x), 0.38), 'rgba(16,10,6,.55)');
  earth((x) => mix(at(x), ft(x), 0.46), (x) => mix(at(x), ft(x), 0.74), 'rgba(150,112,70,.2)');
  earth((x) => ft(x) - 2.4, ft, 'rgba(10,6,4,.5)');
}
function greenFace(g, p, xa, xb, foot) {
  const at = (x) => Y(p, x);
  const y0 = Math.min(p.y, p.y + p.rp);
  const r = seeded(p.x0 * 3 + 17);
  slabs(g, xa, xb, y0 - 4, foot + 4, RG, 211, { moss: 0.34 });
  // The earth under the turf, its foot ragged, packed down the joints, stones and roots in it, warm at its middle.
  // The stones in the pool and the leaning one are bare rock.
  const bare = p.k === 'wet' || p.k === 'lean';
  const ft = (x) => at(x) + Math.max(bare ? 3 : 9, soilDepth(x, 61) * (bare ? 0.12 : 1));
  const earth = (f0, f1, c) => {
    g.fillStyle = c;
    g.beginPath();
    for (let x = xa; x <= xb + 2; x += 3) g.lineTo(x, f0(x));
    for (let x = xb + 2; x >= xa; x -= 3) g.lineTo(x, f1(x));
    g.fill();
  };
  earthBands(earth, at, ft);
  for (let x = xa + 6; x < xb - 6; x += 8 + r() * 13) {
    const room = ft(x) - at(x) - 8;
    if (room < 5) continue;
    const w = 1.6 + r() * 3.8;
    const y = at(x) + 8 + room * r();
    ell(g, 'rgba(6,4,2,.5)', x + 0.7, y + w * 0.3, w, w * 0.6);
    ell(g, rgb(blend(RG.dark, RG.lit, r())), x, y, w * 0.95, w * 0.58);
    ell(g, 'rgba(255,236,204,.25)', x + w * 0.2, y - w * 0.18, w * 0.4, w * 0.16);
  }
  for (let x = xa + 10; x < xb - 10; x += 24 + r() * 46) {
    const y = at(x) + 7;
    const len = 18 + r() * 44;
    const bend = (r() - 0.5) * 26;
    curve(g, 'rgba(6,4,2,.4)', 2.6, x + 1.4, y + 1, x + bend * 0.2 + 1.4, y + len * 0.6, x + bend + 1.4, y + len);
    curve(g, rgb(BARK[1]), 1 + r() * 1.8, x, y, x + bend * 0.2, y + len * 0.6, x + bend, y + len);
    curve(g, rgb(BARK[3], 0.4), 0.6, x - 0.5, y, x + bend * 0.2 - 0.5, y + len * 0.6, x + bend - 0.4, y + len * 0.9);
  }
  for (let x = xa + 4; x < xb - 4; x += 9 + r() * 15) curve(g, 'rgba(70,50,32,.9)', 0.7, x, ft(x) - 3, x + (r() - 0.5) * 5, ft(x) + 6, x + (r() - 0.5) * 8, ft(x) + 8 + r() * 14);
  // Ivy and hanging ferns here and there over the rock.
  for (let x = xa + 26; x < xb - 26; x += 120 + r() * 200) {
    const y = at(x) + 8;
    const len = 50 + r() * 110;
    curve(g, '#24381f', 1.4, x, y, x + 8, y + len * 0.5, x - 4, y + len);
    for (let t = 0.08; t < 1; t += 0.07) {
      const lx = x + 12 * t * (1 - t) * 2 - 4 * t * t + (r() - 0.5) * 8;
      const ly = y + len * t;
      ell(g, '#1f3d22', lx + 0.8, ly + 0.8, 3.6, 2.4, r() * 3);
      ell(g, rgb(blend(LEAF.mid, LEAF.lite, r() * 0.8)), lx, ly, 3.3, 2.1, r() * 3);
    }
  }
  g.fillStyle = vgrad(g, y0, y0 + 190, [[0, 'rgba(255,226,170,.13)'], [1, 'rgba(255,226,170,0)']]);
  g.fillRect(xa, y0, xb - xa, 190);
  g.fillStyle = vgrad(g, y0 + 120, Math.min(foot, y0 + 400), [[0, 'rgba(6,10,12,0)'], [1, 'rgba(6,10,12,.78)']]);
  g.fillRect(xa, y0 + 120, xb - xa, foot - y0 - 110);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, p.top, p.x0);
}
const caveFace = (...a) => finish(caveFaceSteps(...a));
function* caveFaceSteps(g, p, xa, xb, foot) {
  const at = (x) => Y(p, x);
  const y0 = Math.min(p.y, p.y + p.rp);
  const r = seeded(p.x0 * 5 + 29);
  if (p.float) return floatFace(g, p, xa, xb, foot, at, r);
  yield* slabsSteps(g, xa, xb, y0 - 6, foot + 6, RC, 211, { moss: 0.4, mossC: CAVE_MOSS });
  if (!p.cave && p.x0 < CAVE_X + 340) {
    // The shelf's own stone carries on in, and cools over a long stretch: one rock, no join.
    const k = g.getTransform().a || 1;
    const c = canvas((xb - xa) * k, (foot + 16 - y0) * k);
    const cg = c.getContext('2d');
    cg.setTransform(k, 0, 0, k, -xa * k, -(y0 - 8) * k);
    slabs(cg, xa, xb, y0 - 8, foot + 8, RG, 211, { moss: 0.34 });
    cg.globalCompositeOperation = 'destination-in';
    const f = cg.createLinearGradient(CAVE_X, 0, CAVE_X + 380, 0);
    f.addColorStop(0, '#000');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    cg.fillStyle = f;
    cg.fillRect(xa, y0 - 10, xb - xa, foot + 20 - y0);
    g.drawImage(c, xa, y0 - 8, xb - xa, foot + 16 - y0);
  }
  const thin = (x) => Math.max(0.3, 1 - ramp(x, CAVE_X + 20, CAVE_X + 360));
  const ft = (x) => at(x) + Math.max(8, soilDepth(x, 61) * thin(x));
  earthBands((f0, f1, col) => {
    g.fillStyle = col;
    g.beginPath();
    for (let x = xa; x <= xb + 2; x += 3) g.lineTo(x, f0(x));
    for (let x = xb + 2; x >= xa; x -= 3) g.lineTo(x, f1(x));
    g.fill();
  }, at, ft);
  for (let x = xa + 6; x < xb - 6; x += 10 + r() * 18) {
    const room = ft(x) - at(x) - 7;
    if (room < 4) continue;
    const w = 1.6 + r() * 3.4;
    const y = at(x) + 8 + room * r();
    ell(g, 'rgba(6,4,2,.5)', x + 0.7, y + w * 0.3, w, w * 0.6);
    ell(g, rgb(blend(RC.dark, RC.lit, r())), x, y, w * 0.95, w * 0.58);
  }
  for (let x = xa + 10; x < xb - 10; x += 34 + r() * 60) {
    const len = 14 + r() * 34;
    const bend = (r() - 0.5) * 18;
    curve(g, '#33281c', 1 + r() * 1.2, x, at(x) + 7, x + bend * 0.3, at(x) + len * 0.6, x + bend, at(x) + len);
  }
  g.fillStyle = vgrad(g, y0, y0 + 150, [[0, 'rgba(255,236,190,.1)'], [1, 'rgba(255,236,190,0)']]);
  g.fillRect(xa, y0, xb - xa, 150);
  g.fillStyle = vgrad(g, y0 + 70, Math.min(foot, y0 + 330), [[0, 'rgba(3,7,8,0)'], [1, 'rgba(3,7,8,.84)']]);
  g.fillRect(xa, y0 + 70, xb - xa, foot - y0 - 60);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, 'mossy', p.x0, { k: 1.15 });
}
// A floating stone: one torn lump. A few big planes hung from under its moss, broken edges, a dark belly, earth and roots where it came away.
function floatFace(g, p, xa, xb, foot, at, r) {
  const H = foot - p.y;
  const P = RC;
  g.fillStyle = vgrad(g, p.y, foot, [[0, rgb(P.mid)], [0.5, rgb(P.dark)], [1, rgb(P.seam)]]);
  g.fillRect(xa, p.y - 4, xb - xa, H + 8);
  const n = Math.max(4, Math.round(p.w / 22));
  const tip = [mix(p.x0, p.x1, 0.55 - 0.2 * (h2(p.x0, 4) - 0.5)), foot];
  let row = Array.from({ length: n + 3 }, (_, i) => [xa + ((xb - xa) * i) / (n + 2) + (r() - 0.5) * 8, p.y + 4]);
  for (let k = 0; k < 3; k++) {
    const t = (k + 1) / 3;
    const next = row.map(([x], i) => [mix(x, tip[0], 0.3) + (r() - 0.5) * 12, p.y + H * (t * 0.86) + (r() - 0.5) * 12 + (i % 2) * 7]);
    for (let i = 0; i < row.length - 1; i++) {
      const u = i / (row.length - 1);
      const tone = (u - 0.45) * 0.8 - k * 0.14 + (r() - 0.5) * 0.5;
      const c = tone > 0 ? blend(P.mid, P.lit, Math.min(1, tone * 1.5)) : blend(P.mid, P.seam, Math.min(0.85, -tone * 1.4));
      fillPts(g, rgb(blend(c, P.seam, k * 0.2)), [row[i], row[i + 1], next[i + 1], next[i]]);
      if (tone > 0.1) seg(g, rgb(P.sun, 0.35), 1.1, [row[i], row[i + 1]]);
      seg(g, rgb(P.seam, 0.6), 1.2, [row[i + 1], next[i + 1]]);
    }
    row = next;
  }
  g.fillStyle = '#3b2b1e';
  g.beginPath();
  for (let x = xa; x <= xb; x += 3) g.lineTo(x, at(x) - 2);
  for (let x = xb; x >= xa; x -= 3) g.lineTo(x, at(x) + 9 + 8 * vn(x / 13, 5) + 3 * vn(x / 4, 6));
  g.fill();
  g.fillStyle = vgrad(g, p.y + 14, foot, [[0, 'rgba(4,8,8,0)'], [1, 'rgba(4,8,8,.55)']]);
  g.fillRect(xa, p.y + 14, xb - xa, H);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, 'mossy', p.x0, { k: 1.15 });
}

// ---------- Tops (baked flat as seen from above, row 0 the back edge) ----------
function paintTop(g, p) {
  const { x0: a, x1: b } = p;
  const T = D;
  const r = seeded(a * 7 + b + 11);
  const cave = inCave(p);
  const mat = p.top;
  g.beginPath();
  g.moveTo(a, T);
  g.lineTo(a, p.jl ? 0 : 1.5);
  for (let x = a; x <= b; x += 5) g.lineTo(x, 0.4 + 2 * vn(x / 17, 81));
  g.lineTo(b, p.jr ? 0 : 1.5);
  g.lineTo(b, T);
  g.closePath();
  g.save();
  g.clip();
  const rows = { turf: ['#3c5426', '#4b672c', '#597833', '#67883a', '#749640'], mossy: ['#2e4424', '#3a552a', '#466633', '#52753a', '#5e8440'], bark: ['#57402a', '#664b31', '#755839', '#826342', '#8e6e4a'], mud: ['#3f3222', '#4b3b28', '#57452f', '#634f36', '#6c583d'] }[mat];
  rows.forEach((c, j) => {
    g.fillStyle = c;
    g.beginPath();
    const y0 = (j * T) / rows.length;
    g.moveTo(a, y0);
    for (let x = a; x <= b + 4; x += 6) g.lineTo(x, j ? y0 + (vn(x / 21, 83 + j) - 0.5) * 5 : 0);
    g.lineTo(b, T);
    g.lineTo(a, T);
    g.fill();
  });
  const W = b - a;
  const spot = (n, fn) => {
    for (let i = 0; i < n; i++) fn(a + r() * W, r() * T);
  };
  if (mat === 'bark') {
    for (let i = 0; i < W / 4; i++) {
      const y = r() * T;
      const x = a + r() * W;
      curve(g, rgb(BARK[0], 0.6), 1, x, y, x + 12, y + (r() - 0.5) * 3, x + 26, y + (r() - 0.5) * 2);
      curve(g, rgb(BARK[3], 0.35), 0.7, x, y + 1.2, x + 12, y + 1.2, x + 24, y + 1.2);
    }
    spot(W / 12, (x, y) => ell(g, rgb(blend(MOSS[0], MOSS[2], r()), 0.8), x, y, 4 + r() * 7, 1.6 + r() * 2));
  } else if (mat === 'mud') {
    spot(W / 9, (x, y) => ell(g, rgb(blend([40, 30, 20], [120, 96, 62], r()), 0.4), x, y, 8 + r() * 18, 1.6 + r() * 2.6));
    spot(W / 14, (x, y) => {
      ell(g, 'rgba(8,6,4,.4)', x + 0.8, y + 0.8, 3, 1.6);
      ell(g, rgb(blend(RG.dark, RG.lit, r())), x, y, 2 + r() * 2.4, 1.2 + r());
    });
    spot(W / 6, (x, y) => ell(g, rgb([[132, 92, 44], [160, 120, 56], [98, 104, 48]][Math.floor(r() * 3)]), x, y, 2.2, 0.9, r() * 3));
  } else {
    // Big soft patches, then cushions, then what lies on it.
    const C = mat === 'turf' ? [[44, 66, 28], [112, 140, 58], [160, 176, 84]] : CAVE_MOSS;
    spot(W / 16, (x, y) => ell(g, r() < 0.5 ? rgb(C[0], 0.4) : rgb(C[1], 0.3), x, y, 12 + r() * 28, 2.2 + r() * 3.4));
    if (mat === 'mossy') {
      for (let y = 2; y < T; y += 3.4) for (let x = a + r() * 9; x < b; x += 8 + r() * 13) {
        const s = 2.6 + r() * 4.4;
        ell(g, 'rgba(8,16,8,.28)', x, y + s * 0.3, s * 1.2, s * 0.5);
        ell(g, rgb(blend(C[0], C[1], 0.2 + r() * 0.6), 0.85), x, y, s, s * 0.5);
        if (r() < 0.4) ell(g, rgb(C[2], 0.5), x + s * 0.25, y - s * 0.16, s * 0.42, s * 0.16);
      }
    }
    // Where everyone walks: trampled, earth in patches, never a stripe.
    for (let x = a + r() * 16; x < b; x += 15 + r() * 30) {
      if (vn(x / 60, 91) < 0.35) continue;
      const y = T / 2 + (r() - 0.5) * 9;
      const w = 8 + r() * 20;
      ell(g, mat === 'turf' ? 'rgba(86,62,38,.75)' : 'rgba(38,40,30,.6)', x, y, w, 1.8 + r() * 2.6);
      ell(g, mat === 'turf' ? 'rgba(134,104,66,.6)' : 'rgba(92,92,70,.4)', x + 2, y - 0.5, w * 0.66, 0.9 + r() * 1.2);
    }
    // Pebbles and stones, half in it.
    spot(W / 26, (x, y) => {
      const w = 2 + r() * 4.6;
      ell(g, 'rgba(8,12,8,.42)', x - 1, y + 1, w * 1.25, w * 0.55);
      ell(g, rgb(cave ? blend([60, 64, 56], [122, 116, 92], r()) : blend(RG.dark, RG.lit, r())), x, y, w, w * 0.56);
      ell(g, 'rgba(255,240,208,.3)', x + w * 0.2, y - w * 0.18, w * 0.5, w * 0.18);
    });
    if (mat === 'turf') {
      // Fallen leaves, clover, a few small flowers, blades leaning.
      spot(W / 4.5, (x, y) => ell(g, rgb([[132, 92, 44], [168, 124, 56], [110, 76, 40], [94, 108, 46]][Math.floor(r() * 4)]), x, y, 2 + r() * 1.6, 0.8 + r() * 0.5, r() * 3));
      spot(W / 46, (x, y) => [0, 1, 2].forEach((q) => ell(g, '#e8dcae', x + q * 1.9 - 2, y + (q % 2), 1, 0.7)));
      spot(W / 70, (x, y) => ell(g, '#d8923e', x, y, 1.4, 0.9));
      g.lineCap = 'round';
      for (let i = 0; i < W * 0.95; i++) {
        const x = a + r() * W;
        const y = 3 + r() * (T - 5);
        if (Math.abs(y - T / 2) < 4.5 && vn(x / 60, 91) > 0.35 && r() < 0.8) continue;
        seg(g, rgb(blend([52, 80, 34], [150, 174, 74], r() * 0.5 + (y / T) * 0.5), 0.85), 0.9, [[x, y], [x + (r() - 0.4) * 3, y - 3 - r() * 4]]);
      }
    } else {
      // Puddles holding what light there is, sprouts, small pale mushrooms.
      for (let i = 0; i < W / 170; i++) {
        const x = a + 24 + r() * (W - 48);
        const y = 7 + r() * (T - 14);
        const w = 9 + r() * 16;
        ell(g, 'rgba(12,20,16,.7)', x, y, w + 2, 3.2);
        ell(g, cave ? '#33473f' : '#5f8272', x, y, w, 2.4);
        ell(g, 'rgba(226,236,206,.4)', x - w * 0.2, y - 0.8, w * 0.46, 0.7);
      }
      spot(W / 30, (x, y) => {
        seg(g, '#c8bc94', 0.8, [[x, y], [x, y - 4]]);
        ell(g, '#e6dcb6', x, y - 4.2, 1.7, 1);
      });
      if (!cave || (!p.cave && a < CAVE_X + 420)) spot(W / 12, (x, y) => ell(g, rgb([[132, 92, 44], [160, 120, 56], [98, 104, 48]][Math.floor(r() * 3)], cave ? 0.6 : 1), x, y, 2.2, 0.9, r() * 3));
    }
  }
  // The back in the plants' shade; the near edge catching the light before the shoulder.
  g.fillStyle = vgrad(g, 0, 9, [[0, 'rgba(6,14,8,.6)'], [1, 'rgba(6,14,8,0)']]);
  g.fillRect(a, 0, W, 9);
  g.fillStyle = vgrad(g, T - 9, T, [[0, 'rgba(255,244,190,0)'], [1, 'rgba(255,244,190,.2)']]);
  g.fillRect(a, T - 9, W, 9);
  g.restore();
}

// ---------- A block, live ----------
const pieceKey = (p) => `${p.key ?? ''}${p.bob === undefined ? '' : 'b'}${p.x0},${p.y}`;
const faceBox = (p) => [p.x0 - (p.jl ? 2 : WRAP), p.x1 + (p.jr ? 2 : WRAP), Math.min(p.y, p.y + p.rp) - 16];
function startFace(p, q) {
  const foot = footOf(p);
  const [xa, xb, yt] = faceBox(p);
  const c = canvas((xb - xa) * q, (foot + 2 - yt) * q);
  const g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, -xa * q, -yt * q);
  return { key: pieceKey(p), q, c, it: (p.face ?? (inCave(p) ? caveFaceSteps : greenFace))(g, p, xa, xb, foot) };
}
// Dec 18 (Area 11's speed pass): a piece's face, its dearest part, painted ahead a few ms a call (`bakeAhead`); bakePiece takes it from
// here, finishing it if it's wanted early. Whether this call had painting to do.
let faceJob = null;
export const faceWaiting = () => !!faceJob;
function stepFace(p) {
  const q = sharp();
  const key = pieceKey(p);
  if (CACHE.get(`piece${key}`)?.q >= q) return false;
  if (faceJob?.key !== key || faceJob.q !== q) faceJob = startFace(p, q);
  if (!faceJob.it) return false;
  if (stepFor(faceJob.it)) faceJob.it = null;
  return true;
}
// Runs a painter's steps for about 4 ms. Whether it's done.
export function stepFor(it) {
  if (!it.next) return true;
  for (const t = performance.now(); performance.now() - t < 4; ) if (it.next().done) return true;
  return false;
}
function bakePiece(p) {
  const q = sharp();
  const key = pieceKey(p);
  const foot = footOf(p);
  const [xa, xb, yt] = faceBox(p);
  let e = CACHE.get(`piece${key}`);
  if (e?.q >= q) return e;
  spend();
  const job = faceJob?.key === key && faceJob.q === q ? faceJob : startFace(p, q);
  if (job === faceJob) faceJob = null;
  finish(job.it);
  const face = job.c;
  // `p.outline`: a piece with a shape of its own (Area 13's first walk, its arch under Rods' ledge).
  const out = p.outline ? p.outline(p) : outline(p);
  // The front: the face cut to the outline.
  const front = canvas((p.w + 4) * q, (foot + 2 - yt) * q);
  {
    const g = front.getContext('2d');
    g.setTransform(q, 0, 0, q, -(p.x0 - 2) * q, -yt * q);
    g.beginPath();
    out.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.clip();
    g.drawImage(face, xa, yt, xb - xa, foot + 2 - yt);
    if (p.float) hangRoots(g, p, false);
    // A soft bevel down each free corner, so the front turns into the side.
    for (const [free, x, d, yc] of [[!p.jl, p.x0, 1, p.y], [!p.jr, p.x1, -1, p.y + p.rp]]) {
      if (!free) continue;
      g.fillStyle = hgrad(g, x, x + d * 16, [[0, d > 0 ? 'rgba(6,8,14,.26)' : 'rgba(255,230,184,.18)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(x, x + d * 16), yc + 3, 16, foot - yc);
    }
  }
  // The sides: the face past each free corner, with the side's own light.
  const strip = (right) => {
    const sx = right ? p.x1 - 28 : p.x0 - D - 2;
    const sw = D + 30;
    const c = canvas(sw * q, (foot + 2 - yt) * q);
    const g = c.getContext('2d');
    g.setTransform(q, 0, 0, q, -sx * q, -yt * q);
    g.drawImage(face, xa, yt, xb - xa, foot + 2 - yt);
    return { c, sx, yt, q };
  };
  const top = canvas((p.w + 4) * q, D * q);
  {
    const g = top.getContext('2d');
    g.setTransform(q, 0, 0, q, -(p.x0 - 2) * q, 0);
    (p.paintTop ?? paintTop)(g, p);
  }
  // A soft dark halo of the whole block, so it stands off what's behind it.
  const hq = 0.25;
  const halo = canvas((p.w + 90) * hq, (foot - yt + 70) * hq);
  {
    const g = halo.getContext('2d');
    g.setTransform(hq, 0, 0, hq, -(p.x0 - 45) * hq, -(yt - 30) * hq);
    g.filter = 'blur(4px)';
    g.fillStyle = 'rgba(3,6,8,.6)';
    g.beginPath();
    out.forEach(([x, y], i) => (i ? g.lineTo(x, i === 1 ? y + 26 : y) : g.moveTo(x, y + 26)));
    g.fill();
  }
  e = { box: [xa, yt, xb - xa, foot - yt], front, top, halo, L: p.jl ? null : strip(false), R: p.jr ? null : strip(true), foot, yt, q };
  CACHE.set(`piece${key}`, e);
  return e;
}
// Roots and moss hanging off a floating stone, over its front and past its underside.
function hangRoots(g, p, past) {
  const r = seeded(p.x0 + 77);
  const H = floatH(p);
  for (let i = 0; i < p.w / 9; i++) {
    const u = 0.08 + r() * 0.84;
    const x = p.x0 + p.w * u;
    const under = p.y + H * Math.max(0.15, 1 - Math.abs(u - (0.45 + 0.2 * (0.5 - h2(p.x0, 4)))) * 1.9);
    const y = past ? under - 8 : p.y + 14 + r() * 20;
    const len = past ? 10 + r() * 26 : 14 + r() * 20;
    const c = r() < 0.5 ? rgb(BARK[1]) : rgb(CAVE_MOSS[0]);
    curve(g, c, r() < 0.3 ? 2 : 1.1, x, y, x + (r() - 0.5) * 8, y + len * 0.6, x + (r() - 0.5) * 12, y + len);
    if (r() < 0.4) curve(g, rgb(CAVE_MOSS[1], 0.7), 0.7, x + 0.6, y, x + (r() - 0.5) * 8, y + len * 0.6, x + (r() - 0.5) * 10, y + len * 0.9);
  }
}
const rootsOf = (p) => sprite(`msroots${p.x0},${p.y}`, [p.x0 - 14, p.y, p.w + 28, floatH(p) + 50], (g) => hangRoots(g, p, true));

// One side, from its baked strip, in bands down it: each band fitted to the perspective, left out where the side turns under.
function side(g, vx, p, e, right) {
  const s = right ? e.R : e.L;
  if (!s) return;
  const yc = right ? p.y + p.rp : p.y;
  const at = (d) => (right ? p.x1 - inset(p, 1, d) : p.x0 + inset(p, 0, d));
  const step = 12;
  const shadeTop = [];
  const shadeBot = [];
  for (let d = -10; yc + d < e.foot - 1; d += step) {
    const d1 = Math.min(d + step, e.foot - yc);
    const xa = d < 0 ? (right ? p.x1 : p.x0) : at(d);
    const xb = at(Math.max(0, d1));
    const ya = yc + d;
    const yb = yc + d1;
    // Facing the camera?
    const nx = right ? yb - ya : ya - yb;
    const ny = right ? xa - xb : xb - xa;
    if (nx * (vx - xa) + ny * (VY - ya) <= 0) continue;
    const O = pr(vx, xa, ya, -DZ);
    const E = pr(vx, xa, ya, DZ);
    const F = pr(vx, xb, yb, -DZ);
    const k = s.q;
    const sy = (ya - s.yt) * k;
    const sx = ((right ? xa : xa - D) - s.sx) * k;
    g.save();
    const a = (E[0] - O[0]) / D;
    const b = (E[1] - O[1]) / D;
    const c = (F[0] - O[0]) / (yb - ya);
    const dd = (F[1] - O[1]) / (yb - ya);
    if (right) g.transform(a, b, c, dd, O[0], O[1]);
    else g.transform(-a, -b, c, dd, O[0], O[1]);
    g.drawImage(s.c, Math.max(0, sx), Math.max(0, sy), D * k, (d1 - d) * k + 0.5, right ? 0 : -D, 0, D, d1 - d + 0.7);
    g.restore();
    if (d >= 0) {
      shadeTop.push(O);
      shadeBot.push(E);
    }
    if (d1 >= e.foot - yc) break;
  }
  if (shadeTop.length < 2) return;
  // Its light: warm toward the sun on the right faces, cool and dark on the left; darker going back.
  const poly = (f0, f1) => {
    g.beginPath();
    shadeTop.forEach(([x, y], i) => {
      const [bx, by] = shadeBot[i];
      const X = mix(x, bx, f0);
      const YY = mix(y, by, f0);
      i ? g.lineTo(X, YY) : g.moveTo(X, YY);
    });
    for (let i = shadeTop.length - 1; i >= 0; i--) g.lineTo(mix(shadeTop[i][0], shadeBot[i][0], f1), mix(shadeTop[i][1], shadeBot[i][1], f1));
    g.fill();
  };
  g.fillStyle = right ? 'rgba(8,12,18,.14)' : 'rgba(6,8,16,.42)';
  poly(0, 1);
  g.fillStyle = 'rgba(6,8,14,.22)';
  poly(0.5, 1);
  g.fillStyle = right ? 'rgba(255,228,182,.14)' : 'rgba(255,228,182,.05)';
  poly(0, 0.2);
}
function drawPiece(g, vx, p, dy = 0, over = null) {
  const e = bakePiece(p);
  g.save();
  if (dy) g.translate(0, dy);
  // Not over a floor it's joined to: they're one ground.
  if (p.k === 'lean') onPlane(g, vx, -DZ, () => puff(g, '4,8,6', (p.x0 + p.x1) / 2 - 6, 270, p.w * 0.72, 0.6, 10));
  else onPlane(g, vx, -DZ, () => {
    if (p.jl || p.jr) {
      g.beginPath();
      g.rect(p.jl ? p.x0 : -1e5, -1e5, 2e5 + (p.jr ? p.x1 - (p.jl ? p.x0 : -1e5) - 2e5 : 0), 2e5);
      g.clip();
    }
    g.drawImage(e.halo, p.x0 - 45 - 3, e.yt - 30 + 3, p.w + 90, e.foot - e.yt + 70);
  });
  if (p.float) onPlane(g, vx, 0, () => stamp(g, rootsOf(p)));
  if (vx > p.x1) side(g, vx, p, e, true);
  else if (vx < p.x0) side(g, vx, p, e, false);
  // The top, strip by strip, sheared on a ramp.
  const m = p.rp / p.w;
  // Fine strips: its ends slant, and 8 made stairs.
  const n = 24;
  const k = e.top.height / D;
  for (let j = 0; j < n; j++) {
    const t0 = (j * D) / n;
    const t1 = ((j + 1) * D) / n;
    const s = sOf(DZ - (t0 + t1) / 2);
    const y0 = VY + (p.y - VY) * sOf(DZ - t0);
    const y1 = VY + (p.y - VY) * sOf(DZ - t1);
    g.save();
    if (m) g.transform(1, m, 0, 1, 0, -m * (vx + (p.x0 - vx) * s));
    g.drawImage(e.top, 0, t0 * k, e.top.width, (t1 - t0) * k, vx + (p.x0 - 2 - vx) * s, y0, (p.w + 4) * s, y1 - y0 + 0.6);
    g.restore();
  }
  over?.();
  onPlane(g, vx, -DZ, () => g.drawImage(e.front, p.x0 - 2, e.yt, p.w + 4, e.foot + 2 - e.yt));
  if (p.k === 'lean') onPlane(g, vx, -DZ - 1, () => stamp(g, leanFoot(p)));
  g.restore();
}
// The leaning stone's foot: sunk in turf, earth, small stones and moss against it.
const leanFoot = (p) =>
  sprite('msleanf', [p.x0 - 30, 226, p.w + 60, 66], (g) => {
    const r = seeded(88);
    for (let x = p.x0 - 8; x < p.x1 + 8; x += 5) ell(g, 'rgba(20,14,8,.5)', x, 271 + 3 * vn(x / 9, 1), 7, 4);
    cushion(g, Array.from({ length: 22 }, (_, i) => [p.x0 - 14 + (i * (p.w + 28)) / 21, 271 + 2 * vn(i, 4)]), 8, MOSS, 1.5);
    for (let k = 0; k < 9; k++) boulder(g, p.x0 - 10 + (k * (p.w + 20)) / 8 + r() * 6, 274 + r() * 3, 4 + r() * 8, r, MOSS);
    for (let x = p.x0 - 16; x < p.x1 + 16; x += 2.6) curve(g, rgb(blend([50, 84, 36], [160, 186, 84], r())), 1, x, 276, x + 1, 270, x + (r() - 0.4) * 6, 268 - r() * 8);
    for (const x of [p.x0 - 12, p.x1 + 8]) J.fern(g, x, 274, 17, r);
  });

// ---------- What grows and stands at the back of each floor ----------
const DW = 420;
const busyAt = (x) => {
  // Kept clear: gates, flags' feet, the lift, the notes, the rack, the plates.
  for (const q of [...GATES.map((o) => [o.x, 70]), ...NOTES.map((o) => [o.x, 26]), [FOX.rack, 46], [LIFTS[0].x + 40, 90], ...PLATES.map((o) => [o.x, 30])]) if (Math.abs(x - q[0]) < q[1]) return true;
  return false;
};
function dressGreen(g, p, c0, c1) {
  const r = seeded(Math.round(c0 * 3 + p.y));
  const at = (x) => Y(p, x);
  const dens = (x) => vn(x / 150, 101) * 0.7 + vn(x / 47, 102) * 0.3;
  // The dark mass behind it all, wandering, so nothing shows through at their feet.
  g.fillStyle = '#12271a';
  g.beginPath();
  g.moveTo(c0, at(c0) + 4);
  for (let x = c0; x <= c1; x += 5) {
    const free = Math.min(p.jl ? 1 : clamp01((x - p.x0) / 40), p.jr ? 1 : clamp01((p.x1 - x) / 40));
    g.lineTo(x, at(x) + 3 - (6 + 26 * dens(x) + 9 * vn(x / 9, 103) + 4 * vn(x / 3.5, 104)) * free);
  }
  g.lineTo(c1, at(c1) + 4);
  g.fill();
  // Trees, few.
  for (let x = c0 + r() * 90; x < c1; x += 130 + r() * 170) {
    if (busyAt(x) || x < p.x0 + 24 || x > p.x1 - 24) continue;
    const t = r();
    if (t < 0.34) J.palm(g, x, at(x), 150 + r() * 110, r);
    else if (t < 0.7) J.treefern(g, x, at(x), 74 + r() * 60, r);
    else if (t < 0.88) J.fig(g, x, at(x), 760, r);
    else J.snag(g, x, at(x), 100 + r() * 70, r);
  }
  for (const row of [0, 1, 2]) {
    for (let x = c0 + r() * 16; x < c1; x += 13 + r() * 22) {
      if (x < p.x0 + 6 || x > p.x1 - 6) continue;
      const d = dens(x);
      if (busyAt(x) ? row < 2 : d < 0.2 + row * 0.1 && r() < 0.8) continue;
      const y = at(x) + row * 1.4;
      const s = (12 + 18 * d) * (1.15 - row * 0.2) * (0.75 + r() * 0.5) * (busyAt(x) ? 0.5 : 1);
      const t = r();
      if (row === 2) {
        if (t < 0.5) J.fern(g, x, y, s * 0.75, r);
        else if (t < 0.62) J.bromeliad(g, x, y, s * 0.6);
        else if (t < 0.8) J.palmetto(g, x, y, s * 0.7, r);
        else J.bush(g, x, y, s * 0.6, r, 1);
      } else if (t < 0.26) J.bush(g, x, y, s, r, row);
      else if (t < 0.4) J.ear(g, x, y, s * 1.15, r);
      else if (t < 0.52) J.heli(g, x, y, s, r);
      else if (t < 0.66) J.monstera(g, x, y, s, r);
      else if (t < 0.8) J.fern(g, x, y, s * 1.1, r);
      else if (t < 0.9) J.palmetto(g, x, y, s, r);
      else J.cane(g, x, y, s * 0.6, r);
    }
  }
  // Long grass in front of it, leaning.
  for (let x = c0; x < c1; x += 3 + r() * 5) {
    if (x < p.x0 + 2 || x > p.x1 - 2) continue;
    const len = 4 + r() * 10;
    curve(g, rgb(blend([40, 74, 34], [132, 164, 70], r())), 1, x, at(x) + 3, x + 1, at(x) - len * 0.5, x + (r() - 0.35) * 7, at(x) + 2 - len);
  }
}
function dressCave(g, p, c0, c1) {
  const r = seeded(Math.round(c0 * 5 + p.y + 3));
  const at = (x) => Y(p, x);
  const out = 1 - ramp((c0 + c1) / 2, CAVE_X + 40, CAVE_X + 520);
  // A low bank of moss and stones along the back, so floor and wall never meet on a line.
  const bank = (x) => {
    const free = Math.min(p.jl ? 1 : clamp01((x - p.x0) / 30), p.jr ? 1 : clamp01((p.x1 - x) / 30));
    return (3 + 13 * vn(x / 60, 111) ** 1.6 + 4 * vn(x / 13, 112)) * free;
  };
  g.fillStyle = '#1c2b1c';
  g.beginPath();
  g.moveTo(c0, at(c0) + 4);
  for (let x = c0; x <= c1; x += 4) g.lineTo(x, at(x) + 2 - bank(x));
  g.lineTo(c1, at(c1) + 4);
  g.fill();
  for (const [f, k] of [[1, 0.8], [0.55, 1], [0.1, 0.9]]) {
    for (let x = c0 - 10; x < c1; x += 70) {
      const line = [];
      for (let q = x; q <= x + 84; q += 7) if (q > p.x0 + 2 && q < p.x1 - 2) line.push([q, at(q) + 2 - bank(q) * f]);
      if (line.length > 3) cushion(g, line, x + f * 10, CAVE_MOSS.map((c) => blend(c, [14, 26, 18], f * 0.35)), k);
    }
  }
  for (let x = c0 + r() * 50; x < c1; x += 46 + r() * 90) {
    if (x < p.x0 + 16 || x > p.x1 - 16 || (p.busy ?? busyAt)(x)) continue;
    const y = at(x) + 2;
    const t = r();
    if (t < 0.28 * out + 0.05) J.fern(g, x, y, 16 + r() * 12, r);
    else if (t < 0.5) stalagmite(g, x, y, 8 + r() * 9, 26 + r() * 60, r);
    else if (t < 0.78) boulder(g, x, y, 12 + r() * 16, r);
    else {
      for (let k = 0; k < 4 + r() * 4; k++) mushroom(g, x + (r() - 0.5) * 22, y + r() * 2, 5 + r() * 8, r);
    }
  }
}
export function stalagmite(g, x, y, w, h, r) {
  ell(g, 'rgba(4,8,8,.5)', x, y + 1, w * 1.5, 4);
  const pts = [];
  const n = 8;
  for (let i = 0; i <= n; i++) pts.push([x - w * (1 - (i / n) ** 0.8) * (1 + 0.16 * Math.sin(i * 2.4)) - 1.4, y - h * (i / n)]);
  for (let i = n; i >= 0; i--) pts.push([x + w * (1 - (i / n) ** 0.8) * (1 + 0.16 * Math.sin(i * 2.1 + 1)) + 1.4, y - h * (i / n)]);
  fillPts(g, hgrad(g, x - w, x + w, [[0, '#35352c'], [0.5, '#66614c'], [0.8, '#8f8562'], [1, '#57523f']]), pts);
  for (let i = 1; i < 5; i += 1 + (i % 2)) curve(g, 'rgba(10,12,10,.22)', 1.4, x - w * (1 - i / 7), y - (h * i) / 7, x, y - (h * i) / 7 + 3, x + w * (1 - i / 7), y - (h * i) / 7);
  for (let i = 1; i < 4; i += 2) curve(g, 'rgba(255,240,200,.14)', 1, x, y - (h * i) / 7 + 2, x + w * 0.4, y - (h * i) / 7 + 1.6, x + w * (1 - i / 7) * 0.9, y - (h * i) / 7);
  cushion(g, [[x - w * 1.4, y], [x, y - 1], [x + w * 1.4, y]], x * 0.3 + r() * 9, CAVE_MOSS, 0.8);
}
export function boulder(g, x, y, w, r, moss = CAVE_MOSS) {
  const h = w * (0.7 + r() * 0.3);
  ell(g, 'rgba(4,8,8,.55)', x - 2, y + 1, w * 1.2, w * 0.2);
  const n = 11;
  const ph = r() * 6;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const k = 1 + (vn(i * 0.9 + ph, 7) - 0.5) * 0.34;
    return [x + Math.cos(a) * w * k, y + Math.sin(a) * h * k + (i === 0 || i === n - 1 ? 2 : 0)];
  });
  fillPts(g, hgrad(g, x - w, x + w, [[0, '#33362f'], [0.55, '#5c5d4e'], [1, '#807a60']]), pts);
  fillPts(g, 'rgba(6,8,8,.3)', [pts[0], pts[2], [x - w * 0.2, y - h * 0.4], [x - w * 0.1, y + 1]]);
  fillPts(g, 'rgba(255,236,196,.13)', [pts[8], pts[10], [x + w * 0.4, y], [x + w * 0.2, y - h * 0.5]]);
  cushion(g, pts.slice(2, 9), x * 0.7 + w, moss, 0.9);
}
export function mushroom(g, x, y, s, r) {
  ell(g, 'rgba(4,8,6,.4)', x, y + 0.6, s * 0.4, 1.2);
  seg(g, '#bdb08a', Math.max(1, s * 0.22), [[x, y], [x + (r() - 0.5) * 2, y - s * 0.7]]);
  g.fillStyle = '#d9cb9c';
  g.beginPath();
  g.ellipse(x, y - s * 0.7, s * 0.55, s * 0.42, 0, Math.PI, TAU);
  g.fill();
  ell(g, 'rgba(255,248,216,.6)', x + s * 0.12, y - s * 0.95, s * 0.24, s * 0.1);
  ell(g, 'rgba(70,56,34,.5)', x, y - s * 0.69, s * 0.5, s * 0.09);
}
function dress(g, vx, p, l, right) {
  if (p.float || p.k === 'lean' || p.k === 'wet' || p.k === 'gully' || p.k === 'root') {
    if (p.float || p.k === 'lean' || p.k === 'wet') {
      onPlane(g, vx, DZ - 3, () => stamp(g, tuftSprite(p)));
    }
    return;
  }
  onPlane(g, vx, DZ - 3, () => {
    for (let c0 = p.x0; c0 < p.x1; c0 += DW) {
      const c1 = Math.min(p.x1, c0 + DW);
      if (c1 + 220 < l || c0 - 220 > right) continue;
      put(g, baked(...dressT(p, c0, c1)));
    }
  });
}
const tuftSprite = (p) =>
  sprite(`mstuft${p.x0},${p.y}`, [p.x0 - 10, p.y - 40, p.w + 20, 46], (g) => {
    const r = seeded(p.x0 + 9);
    const n = Math.round(p.w / 13);
    for (let i = 0; i < n; i++) {
      const x = p.x0 + 8 + r() * (p.w - 16);
      const t = r();
      if (t < 0.4) J.fern(g, x, p.y + 2, 9 + r() * 9, r);
      else if (t < 0.6) mushroom(g, x, p.y + 2, 5 + r() * 5, r);
      else cushion(g, [[x - 9, p.y + 2], [x, p.y], [x + 9, p.y + 2]], x, CAVE_MOSS, 0.7);
    }
  });

// ---------- Behind the road ----------
const BW = 700;
// The land behind: the ground's height, smoothed across its gaps, a little higher, so a gap shows the far bank and not a drop.
const groundNear = (x) => {
  let s = 0;
  let n = 0;
  for (const d of [-260, -170, -90, 0, 90, 170, 260]) {
    const p = PIECES.filter((q) => !q.float && q.k !== 'lean' && q.k !== 'ledge' && q.k !== 'gully' && q.x0 <= x + d && q.x1 >= x + d).sort((a, b) => a.y - b.y)[0];
    if (!p) continue;
    s += Y(p, x + d);
    n++;
  }
  return n ? s / n : 300;
};
const BACK_MEMO = new Map();
const backLine = (x) => {
  const k = Math.round(x / 10);
  let v = BACK_MEMO.get(k);
  if (v === undefined) BACK_MEMO.set(k, (v = groundNear(k * 10)));
  return v;
};
// Where a tree on a back plane stands: its woods' ground at x (mosslife.js puts the monkeys' trees there).
export const backFoot = (x, z) => backLine(x) - (z > 120 ? 34 : 14) - 20 * vn(x / 120, z) + 12;
// The shelf's woods, two planes deep, hazing back.
function backGreen(g, i, z) {
  const x0 = i * BW;
  const x1 = x0 + BW;
  const r = seeded(i * 151 + z * 7 + 3);
  const far = z > 120;
  const line = (x) => backLine(x) - (far ? 34 : 14) - 20 * vn(x / 120, z);
  const trees = [];
  // Nov 26 (Adrian: more trunks, so the monkeys' trees aren't alone): the near plane a little thicker.
  for (let x = x0 + r() * 80; x < x1; x += (far ? 60 : 95) + r() * (far ? 80 : 140)) trees.push(x);
  for (const x of trees) {
    const y = line(x) + 12;
    const w = far ? 16 + r() * 26 : 30 + r() * 34;
    J.trunkBark(g, x, -560, y, w, r, (r() - 0.5) * 14);
    // Buttresses at the big ones' feet.
    if (!far && w > 44) for (const d of [-1, 1]) {
      fillPts(g, hgrad(g, x, x + d * w * 1.8, [[0, rgb(BARK[1])], [1, rgb(BARK[0])]]), [[x + d * w * 0.3, y - 96], [x + d * w * 0.62, y - 40], [x + d * w * 1.2, y - 12], [x + d * w * 1.9, Math.max(y + 4, line(x + d * w * 1.9) + 14)], [x + d * w * 1.2, Math.max(y + 20, line(x + d * w * 1.2) + 30)], [x + d * w * 0.2, y + 30]]);
      curve(g, rgb(BARK[3], 0.5), 1.6, x + d * w * 0.34, y - 92, x + d * w * 0.7, y - 26, x + d * w * 1.8, y + 1);
    }
    if (r() < 0.6) J.mossOn(g, x, y - 180, y, w, r);
    if (r() < 0.5) J.climber(g, x, y - 260, y, w, r);
    if (r() < 0.6) J.leafCluster(g, x + (r() - 0.5) * w, y - 150 - r() * 160, 13 + r() * 10, r);
  }
  for (let k = 0; k < (far ? 3 : 5); k++) J.liana(g, x0 + r() * BW, -560, 400 + r() * 260, r);
  // The bank they stand on, its undergrowth.
  g.fillStyle = vgrad(g, 60, 640, [[0, '#26402a'], [0.4, '#1a2e20'], [1, '#0a140f']]);
  g.beginPath();
  g.moveTo(x0 - 60, 720);
  for (let x = x0 - 60; x <= x1 + 60; x += 6) g.lineTo(x, line(x) - 8 * vn(x / 14, z + 1));
  g.lineTo(x1 + 60, 720);
  g.fill();
  for (let x = x0 - 20; x < x1 + 20; x += 12 + r() * 18) {
    const s = (far ? 14 : 18) + r() * 20;
    const y = line(x) + 8 + r() * 12;
    const t = r();
    if (t < 0.5) J.bush(g, x, y, s, r, 0);
    else if (t < 0.75) J.fern(g, x, y, s, r);
    else J.ear(g, x, y, s, r);
  }
  // Down the bank, hanging ferns and dark hollows, so a gap reads as a ravine.
  for (let k = 0; k < 34; k++) {
    const x = x0 + r() * BW;
    const y = line(x) + 36 + r() * 220;
    ell(g, 'rgba(6,12,9,.4)', x, y + 6, 20 + r() * 26, 8 + r() * 10);
    J.fern(g, x, y, 12 + r() * 16, r, [16, 40, 26], [36, 70, 40]);
  }
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = far ? 'rgba(112,146,122,.56)' : 'rgba(74,108,86,.32)';
  g.fillRect(x0 - 200, -700, BW + 400, 1500);
  g.fillStyle = vgrad(g, 120, 620, [[0, 'rgba(10,20,16,0)'], [1, 'rgba(10,20,16,.8)']]);
  g.fillRect(x0 - 200, 120, BW + 400, 700);
  g.globalCompositeOperation = 'source-over';
}

// ---------- The cave: its roof, its walls ----------
const CEIL = [[6790, -40], [6840, 22], [6900, 14], [6990, -6], [7140, 30], [7400, 62], [7640, 84], [7860, 70], [7990, -30], [8120, -150], [8250, -230], [8300, -330], [8440, -330], [8480, -230], [8700, -190], [8900, -176], [9160, -170], [9480, -168], [9720, -128], [9980, -150], [10240, -90], [10420, 10], [10640, 26], [10900, 44], [11060, 80], [11200, 86], [11600, 70], [11880, 92], [12000, 150], [12100, 214], [12300, 232], [12700, 236]];
export const HOLE = [8300, 8440];
// The roof comes down to the bars' heads at each iron gate.
// Bourbon's Hall (Nov 26): once its floor is torn up the last gate is gone, and so is the rock it stood in (`openHall`).
let OPEN_HALL = false;
export const openHall = (v) => (OPEN_HALL = !!v);
export const hallOpen = () => OPEN_HALL;
const LAST_GATE = GATES[GATES.length - 1];
const dipAt = (x) => GATES.reduce((v, q) => (q.iron && !(OPEN_HALL && q === LAST_GATE) ? Math.max(v, q.y - 212 - (Math.abs(x - q.x - 18) / 58) ** 2.4 * 34) : v), -1e9);
export function ceilAt(x) {
  let i = 1;
  while (i < CEIL.length - 1 && CEIL[i][0] < x) i++;
  const [a, b] = [CEIL[i - 1], CEIL[i]];
  const c = mix(a[1], b[1], smooth(clamp01((x - a[0]) / (b[0] - a[0]))));
  const v = Math.max(c, dipAt(x)) + (vn(x / 34, 131) - 0.5) * 14 + (vn(x / 11, 132) - 0.5) * 6;
  // The open hall: its low roof came down with its floor, so the top floor of the fight has room over it (Nov 26, mine).
  return OPEN_HALL ? mix(v, HALL_ROOF + (vn(x / 41, 133) - 0.5) * 26, hallLift(x)) : v;
}
const HALL_ROOF = -44;
const hallLift = (x) => ramp(x, 10880, 11090) * (1 - ramp(x, 12060, 12320));
// A picture whose shape follows the roof gets its own key near the open hall.
const hallKey = (x0, x1) => (OPEN_HALL && x1 > 10880 && x0 < 12320 ? 'o' : '');
// The back wall: the floors' own rock at a bigger scale, hazed; it swells out in buttresses and falls back in bays, outcrops with moss on
// them stand out of it, rubble lies along its foot; two openings onto a further cavern, their rims as thick as the wall is.
const WZ = 92;
const OPEN = [[8980, 10330, 250], [11300, 11900, 236]];
const PAL = (P, to, k) => Object.fromEntries(Object.entries(P).map(([n, c]) => [n, blend(c, to, k)]));
// The wall is the backdrop, never a place to stand: its values pressed together, darker and cooler than any floor, softened.
const RWALL = PAL(RW, [30, 42, 41], 0.42);
function rimAt(x) {
  const o = OPEN.find(([a, b]) => x > a && x < b);
  if (!o) return null;
  const [a, b, yy] = o;
  const u = (x - a) / (b - a);
  const end = clamp01(1 - Math.min(u, 1 - u) / 0.06) ** 1.4;
  // Corners, not waves: straight runs between points a stone apart.
  const k = Math.floor(x / 34);
  const t = x / 34 - k;
  const jag = mix(h2(k, 141), h2(k + 1, 141), t) * 46 + mix(h2(Math.floor(x / 13), 142), h2(Math.floor(x / 13) + 1, 142), x / 13 - Math.floor(x / 13)) * 10;
  return yy + end * 560 - 40 - 186 * Math.sin(Math.PI * u) ** 0.5 - jag;
}
// Pillars of the same rock standing out from the wall, roof to foot.
export const RIBS = [7905, 8868, 9796, 10345, 11205, 11915];
const ribSprite = (x) =>
  baked(`rib${hallKey(x, x)}${x}`, [x - 190, ceilAt(x) - 120, 380, 900], (g) => {
    const r = seeded(x);
    const c = ceilAt(x);
    const half = (y) => {
      const t = clamp01((y - c) / 480);
      return (40 + h2(x, 1) * 18) * (1 + 1.7 * (1 - t) ** 4 + 1.1 * t ** 2.4);
    };
    const mid = (y) => x + 14 * Math.sin(y / 150 + x);
    const jag = (y, s2) => {
      const k = Math.floor(y / 38);
      return mix(h2(k, s2), h2(k + 1, s2), y / 38 - k) * 22 + (h2(Math.floor(y / 12), s2 + 1) - 0.5) * 4;
    };
    const edge = (y, d) => mid(y) + d * (half(y) + jag(y, x + d) - 10);
    g.save();
    g.beginPath();
    for (let y = c - 120; y <= c + 780; y += 6) g.lineTo(edge(y, 1), y);
    for (let y = c + 780; y >= c - 120; y -= 6) g.lineTo(edge(y, -1), y);
    g.closePath();
    g.clip();
    slabs(g, x - 190, x + 190, c - 130, c + 790, PAL(RC, [34, 46, 45], 0.45), x, { cw: 66, bh: 78, moss: 0.14, mossC: CAVE_MOSS.map((q) => blend(q, [34, 46, 45], 0.5)) });
    // Round: its left going into the dark, lit right of its middle, its right edge turning away.
    g.filter = 'blur(9px)';
    const down = (f, w, col) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let y = c - 130; y <= c + 790; y += 10) g.lineTo(mid(y) + half(y) * f, y);
      g.stroke();
    };
    for (let k = 0; k < 4; k++) down(-1, 26 + k * 26, 'rgba(3,7,8,.3)');
    for (let k = 0; k < 2; k++) down(1.1, 18 + k * 14, 'rgba(3,7,8,.3)');
    down(0.42, 34, 'rgba(255,240,200,.1)');
    g.filter = 'none';
    g.fillStyle = vgrad(g, c - 30, c + 130, [[0, 'rgba(3,6,6,.8)'], [1, 'rgba(3,6,6,0)']]);
    g.fillRect(x - 190, c - 120, 380, 250);
    g.restore();
    g.fillStyle = 'rgba(16,26,26,.34)';
    g.globalCompositeOperation = 'source-atop';
    g.fillRect(x - 190, c - 120, 380, 900);
    g.globalCompositeOperation = 'source-over';
    soften(g, 1);
  }, sharp(0.75));
// A picture blurred a little in place, so the backdrop sits out of focus behind the sharp floors.
function soften(g, px) {
  const c = g.canvas;
  const t = canvas(c.width, c.height);
  const tg = t.getContext('2d');
  tg.filter = `blur(${(px * (g.getTransform().a || 1)).toFixed(2)}px)`;
  tg.drawImage(c, 0, 0);
  const m = g.getTransform();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'copy';
  g.drawImage(t, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.setTransform(m);
}
function caveWall(g, i) {
  const x0 = i * BW;
  const x1 = x0 + BW;
  const xa = x0 - 2;
  const xb = x1 + 2;
  slabs(g, xa, xb, -484, 744, RWALL, 515, { cw: 168, bh: 128, moss: 0.1, mossC: CAVE_MOSS.map((c) => blend(c, [30, 42, 41], 0.6)) });
  // The further cavern through each opening, then the rim's thickness: a dark inner edge, its lip lit.
  for (const [a, b] of OPEN) {
    if (b < x0 - 60 || a > x1 + 60) continue;
    const line = (d) => {
      g.beginPath();
      for (let x = a + 1; x < b; x += 3) g.lineTo(x, rimAt(x) + d);
      g.lineTo(b, 780);
      g.lineTo(a, 780);
      g.closePath();
    };
    g.save();
    g.filter = 'blur(8px)';
    line(-10);
    g.fillStyle = 'rgba(2,5,6,.6)';
    g.fill();
    g.restore();
    line(0);
    g.fillStyle = '#0c1413';
    g.fill();
    g.save();
    line(20);
    g.clip();
    g.fillStyle = vgrad(g, -160, 560, [[0, '#1d2f2c'], [0.4, '#48695f'], [0.68, '#7b9c88'], [0.8, '#5f8072'], [1, '#223634']]);
    g.fillRect(xa, -300, xb - xa, 1100);
    // Further pillars, each flatter and paler than the last row.
    for (const [row, tone, sp] of [[0, [98, 128, 112], 190], [1, [66, 94, 84], 250]]) for (let k = Math.floor((x0 - 300) / sp); k <= Math.ceil((x1 + 300) / sp); k++) {
      const cx = k * sp + h2(k, 61 + row) * sp * 0.6;
      const w = 22 + h2(k, 63 + row) * 30 + row * 10;
      const hw = (y) => w * (1 + 1.5 * clamp01((40 - y) / 260) ** 2 + 1.2 * clamp01((y - 250) / 300) ** 1.5) + h2(Math.floor(y / 30), k) * 12;
      g.fillStyle = hgrad(g, cx - w * 1.6, cx + w * 1.6, [[0, rgb(blend(tone, [20, 34, 32], 0.4))], [0.6, rgb(tone)], [0.85, rgb(blend(tone, [210, 226, 190], 0.2))], [1, rgb(blend(tone, [20, 34, 32], 0.15))]]);
      g.beginPath();
      for (let y = -300; y <= 780; y += 15) g.lineTo(cx - hw(y), y);
      for (let y = 780; y >= -300; y -= 15) g.lineTo(cx + hw(y + 15) * 0.94, y);
      g.fill();
    }
    g.fillStyle = vgrad(g, 60, 520, [[0, 'rgba(120,156,138,0)'], [0.62, 'rgba(150,186,164,.34)'], [1, 'rgba(70,98,88,.2)']]);
    g.fillRect(xa, 0, xb - xa, 600);
    g.restore();
    for (let x = a + 6; x < b - 6; x += 5) if (vn(x / 23, 145) > 0.4) seg(g, 'rgba(176,184,148,.4)', 1.4, [[x, rimAt(x) + 0.6], [x + 5, rimAt(Math.min(b - 2, x + 5)) + 0.6]]);
  }
  // Buttresses and bays: wide soft swells of light and dark down the wall.
  for (let x = Math.floor((x0 - 500) / 210) * 210; x < x1 + 500; x += 210) {
    const cx = x + (h2(x, 5) - 0.5) * 120;
    const cy = mix(-120, 420, h2(x, 7));
    const open = rimAt(cx);
    if (open !== null && cy > open - 60) continue;
    glow(g, h2(x, 6) < 0.5 ? '2,6,7' : '120,138,124', cx, cy, 120 + h2(x, 8) * 100, h2(x, 6) < 0.5 ? 0.6 : 0.1, 260);
  }
  // Haze, thicker low down, so the floors stand off it; darker up under the roof.
  g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(18,28,28,.3)'], [0.6, 'rgba(28,42,40,.4)'], [1, 'rgba(14,22,22,.55)']]);
  g.fillRect(xa, -484, xb - xa, 1228);
  for (let k = 0; k < 9; k++) {
    g.fillStyle = 'rgba(4,7,7,.12)';
    g.beginPath();
    g.moveTo(x0 - 4, -500);
    for (let x = x0 - 4; x <= x1 + 4; x += 8) g.lineTo(x, ceilAt(x) + 2 + k * 12 - 420 * ramp(x, HOLE[0] - 170, HOLE[0] - 20) * (1 - ramp(x, HOLE[1] + 20, HOLE[1] + 170)));
    g.lineTo(x1 + 4, -500);
    g.fill();
  }
  // The way on past the last gate: a natural passage bending away, each stretch smaller and lighter, another gate across its end.
  if (x1 > 12100) {
    for (let k = 0; k < 6; k++) {
      const q = 1 - k * 0.135;
      const cx = 12452 + k * 9;
      g.fillStyle = rgb(blend([12, 18, 17], [96, 116, 92], (k / 5) ** 1.7));
      g.beginPath();
      for (let n = 0; n <= 44; n++) {
        const a = Math.PI + (n / 44) * Math.PI;
        const rr = q * (1 + (h2(Math.floor(n / 3) + k * 7, 3) - 0.5) * 0.14);
        g.lineTo(cx + Math.cos(a) * 118 * rr, 440 + Math.sin(a) * 196 * rr);
      }
      g.fill();
    }
    glow(g, '224,234,200', 12500, 396, 60, 0.75, 76);
    glow(g, '244,244,220', 12502, 404, 30, 0.6, 44);
    g.fillStyle = 'rgba(22,30,27,.85)';
    for (let k = 0; k < 5; k++) g.fillRect(12482 + k * 9, 356 - 8 * Math.sin((k / 4) * Math.PI), 2.4, 90);
    g.fillRect(12478, 372, 46, 2.6);
    g.fillRect(12478, 408, 46, 2.6);
  }
}
// The roof, nearest you: the same slabs going up into the dark, its underside all lumps and hanging stones; at its left end the hill's side,
// crags stepping up to the right with jungle on each step.
const roofEdge = (y) => 6826 + Math.max(0, 14 - y) * 0.72 + 34 * vn(y / 64, 161) + 12 * vn(y / 19, 162);
const hillTop = (x) => 14 - Math.max(0, x - 6846) / 0.72;
function caveRoof(g, i) {
  const x0 = i * BW;
  const x1 = x0 + BW;
  g.save();
  g.beginPath();
  if (x0 < 7400) for (let y = -720; y <= ceilAt(6850) + 4; y += 8) g.lineTo(roofEdge(y), y);
  else g.moveTo(x0 - 4, -720);
  for (let x = Math.max(x0 - 4, 6856); x <= x1 + 4; x += 6) g.lineTo(x, x > HOLE[0] - 10 && x < HOLE[1] + 10 ? -720 : ceilAt(x));
  g.lineTo(x1 + 4, -720);
  g.closePath();
  g.clip();
  slabs(g, x0 - 4, x1 + 4, -724, 300, RC, 407, { cw: 104, bh: 70, moss: 0.3, mossC: CAVE_MOSS });
  for (let k = 0; k < 16; k++) {
    g.fillStyle = 'rgba(3,6,6,.1)';
    g.beginPath();
    g.moveTo(x0 - 4, -724);
    for (let x = x0 - 4; x <= x1 + 4; x += 8) g.lineTo(x, ceilAt(x) + 14 - k * 12 - 210 * (1 - ramp(x, 6900, 7360)));
    g.lineTo(x1 + 4, -724);
    g.fill();
  }
  g.restore();
  const hole = (x, m) => x > HOLE[0] - m && x < HOLE[1] + m;
  // What hangs from it is seeded by its own place, never by the picture, so two pictures meet without a seam.
  const each = (step, from, fn) => {
    for (let k = Math.floor((x0 - 200) / step); k <= Math.ceil((x1 + 200) / step); k++) {
      const q = seeded(Math.abs(k * 6151 + step * 17) + 3);
      const x = k * step + q() * step;
      if (x > from) fn(x, q);
    }
  };
  const U = { seam: [8, 12, 12], dark: [24, 29, 28], mid: [38, 43, 40], lit: [52, 56, 50], sun: [66, 68, 58] };
  for (const row of [0, 1]) each(44 + row * 6, 6866, (x, q) => {
    if (!hole(x, 64)) crag(g, x, ceilAt(x) - (row ? 16 : 26), 66 + q() * 58, 50 + q() * 40, row ? U : PAL(U, [6, 10, 10], 0.4), q, { lit: 0.2 });
  });
  each(170, 6900, (x, q) => {
    if (hole(x, 80)) return;
    const big = 24 + 64 * q();
    spike(g, x, ceilAt(x) - 12, 8 + big * 0.1, 22 + big);
    for (let k = 0; k < 1 + q() * 4; k++) {
      const sx = x + (q() < 0.5 ? -1 : 1) * (15 + q() * 32);
      spike(g, sx, ceilAt(sx) - 12, 4 + q() * 5, 14 + q() * big * 0.5);
    }
  });
  // Moss hanging in soft beards, now and then.
  // ceil: the rock's underside it hangs from; k: how long it hangs.
  const beard = (x, w, q, C, ceil = ceilAt, k = 1) => {
    const pts = [];
    for (let t = -1; t <= 1.001; t += 0.06) pts.push([x + t * w, ceil(x + t * w) + 5 + (10 + 30 * h2(Math.round(t * 17), x)) * (1 - t * t) * k]);
    g.fillStyle = rgb(blend(C[0], [6, 12, 8], 0.3));
    g.beginPath();
    for (let t = -1; t <= 1.001; t += 0.1) g.lineTo(x + t * w, ceil(x + t * w) - 2);
    for (let n = pts.length - 1; n >= 0; n--) g.lineTo(...pts[n]);
    g.fill();
    for (let t = -0.94; t < 0.95; t += 0.09) {
      const px = x + t * w;
      const len = (8 + 26 * h2(Math.round(t * 31), x + 1)) * (1 - t * t) * k;
      curve(g, rgb(blend(C[0], C[1], q() * 0.6)), 2, px, ceil(px) + 2, px + (q() - 0.5) * 3, ceil(px) + 4 + len * 0.6, px + (q() - 0.5) * 4, ceil(px) + 5 + len);
    }
    cushion(g, Array.from({ length: 10 }, (_, n) => [x - w + (n * w) / 4.5, ceil(x - w + (n * w) / 4.5) + 3]), x, C, 1, 0);
  };
  each(330, 6930, (x, q) => {
    if (!hole(x, 90)) beard(x, 22 + q() * 40, q, CAVE_MOSS.map((c) => blend(c, [14, 24, 18], 0.36)));
  });
  if (x0 < 7500 && x1 > 6700) {
    // The hill: crags stepping up, jungle on every step, trees behind them (the same whichever picture draws them).
    const q = seeded(424242);
    for (let y = -720; y < 10; y += 74) {
      const x = roofEdge(y) + 40;
      const t = q();
      if (t < 0.4) J.treefern(g, x, y + 14, 70 + q() * 50, q);
      else if (t < 0.75) J.palm(g, x, y + 14, 130 + q() * 80, q);
      else J.fig(g, x, y + 14, 360, q);
    }
    for (let y = -760; y < 30; y += 46) {
      const t = crag(g, roofEdge(y) + 46 + q() * 24, y + 22, 130 + q() * 80, 92 + q() * 44, RG, q, {});
      const set = t.filter((_, n) => n % 2 === 0);
      cushion(g, t.map(([px, py]) => [px, py + 3]), y, MOSS, 1.5, 0.12);
      for (const [px, py] of set) {
        const z = 8 + q() * 15;
        if (q() < 0.5) J.fern(g, px, py + 5, z, q);
        else J.bush(g, px, py + 8, z, q, 1);
      }
    }
    for (let k = 0; k < 12; k++) {
      const x = 6850 + q() * 130;
      const y = ceilAt(x) - 6;
      const len = 18 + q() * 46;
      curve(g, '#26401f', 1.5, x, y, x + (q() - 0.5) * 12, y + len * 0.5, x + (q() - 0.5) * 18, y + len);
      for (let t = 0.2; t < 1; t += 0.16) ell(g, rgb(blend(LEAF.mid, LEAF.lite, q())), x + (q() - 0.5) * 8, y + len * t, 3.2, 1.9, q() * 3);
    }
  }
  // The Garden's hole: its rim broken crags, grass over them, roots down.
  if (x0 < HOLE[1] + 160 && x1 > HOLE[0] - 160) {
    const q = seeded(818181);
    for (const [hx, d] of [[HOLE[0], 1], [HOLE[1], -1]]) {
      for (let y = -700; y < ceilAt(hx - d * 30) + 30; y += 40) crag(g, hx - d * (30 - 26 * q()), y, 110 + q() * 50, 78 + q() * 34, RC, q, { moss: 0.75, mossC: MOSS });
      for (let k = 0; k < 5; k++) curve(g, '#3a2f20', 1.4 + q() * 2, hx + d * 14, -260 + k * 20, hx + d * (22 + q() * 20), -160, hx + d * (10 + q() * 30), -90 + q() * 150);
    }
  }
  // Over each iron gate's head (Dec 5, Adrian: the bars ended on a ruled line under the rock, it looked unfinished): the rock's soft
  // shade falling down over the bars and out either side, and a moss beard hanging over where they run into it. On the roof's own
  // plane, since the roof is in front of the gate; last, over the hill's crags. Mine.
  for (const q of GATES) {
    if (!q.iron || (OPEN_HALL && q === LAST_GATE) || q.x + 160 < x0 || q.x - 160 > x1) continue;
    // The rock's real underside here: at the mouth the hill's lowest crag hangs below the roof line.
    const out = q.x < CAVE_X;
    const dy = out ? 44 : 0;
    const cx = q.x + 16;
    const cy = ceilAt(cx) + dy;
    const f = g.createRadialGradient(cx, cy, 0, cx, cy, 90);
    f.addColorStop(0, 'rgba(3,6,6,.62)');
    f.addColorStop(0.45, 'rgba(3,6,6,.3)');
    f.addColorStop(1, 'rgba(3,6,6,0)');
    g.save();
    g.translate(cx, cy);
    g.scale(1.3, 0.8);
    g.translate(-cx, -cy);
    g.fillStyle = f;
    g.fillRect(cx - 92, cy - 92, 184, 184);
    g.restore();
    // Along the crag's flat underside at the mouth (a little give, not the roof line's curve); inside, the roof itself.
    const under = out ? (u) => cy - 13 + (vn(u / 9, q.x) - 0.5) * 4 : ceilAt;
    beard(cx, 44, seeded(q.x + 7), (out ? MOSS : CAVE_MOSS).map((c) => blend(c, [14, 24, 18], out ? 0.2 : 0.36)), under, 0.55);
  }
}

// ---------- Water ----------
// The fish that leap out of it (mosslife.js, and Area 11's sunkart.js).
export const fishSprite = sprite.bind(null, 'msfish', [-12, -8, 24, 16], (g) => {
  const shape = (fill, draw) => {
    g.beginPath();
    draw();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = '#140f0b';
    g.lineWidth = 1;
    g.lineJoin = 'round';
    g.stroke();
  };
  shape('#b9b99a', () => g.ellipse(0, 0, 8, 3.2, 0, 0, TAU));
  shape('#9c9c80', () => {
    g.moveTo(-7, 0);
    g.lineTo(-12, -4);
    g.lineTo(-11, 4);
  });
  ell(g, 'rgba(255,255,236,.6)', 1, -1, 4, 0.9);
  ell(g, '#140f0b', 5, -0.6, 0.8, 0.8);
});
// The far water, from the back to the near edge (under the blocks); the near water in front of their feet.
export const waterTop = (cave) =>
  sprite(`mswater${cave}`, [0, 0, 256, 64], (g) => {
    const r = seeded(cave + 41);
    g.fillStyle = vgrad(g, 0, 64, cave ? [[0, '#1d332e'], [0.6, '#2d4c44'], [1, '#42685c']] : [[0, '#1f3a30'], [0.6, '#33594a'], [1, '#4d7b66']]);
    g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 60; i++) {
      const y = 2 + (i / 60) * 60;
      const x = r() * 256;
      const w = 8 + r() * 30;
      for (const o of [-256, 0, 256]) ell(g, r() < 0.5 ? 'rgba(4,10,10,.22)' : cave ? 'rgba(150,170,130,.09)' : 'rgba(214,236,206,.13)', x + o, y, w, 0.7 + (y / 64) * 1.2);
    }
  });
function drawWaterBack(g, vx, l, right, now) {
  for (const [a, b, y] of WATERS) {
    if (b < l - 60 || a > right + 60) continue;
    const c = a > CAVE_X ? 1 : 0;
    const t = yAt(y, 84);
    const f = yAt(y, -DZ);
    const pic = waterTop(c);
    // It runs on under the blocks at its ends, which stand in it; its ripples drift, two sheets at two speeds.
    g.save();
    g.beginPath();
    g.rect(a - 46, t, b - a + 92, f - t + 1);
    g.clip();
    for (const [sp, al] of [[0.011, 1], [-0.007, 0.45]]) {
      const off = ((now * sp * (c ? 0.6 : 1)) % 256 + 256) % 256;
      g.globalAlpha = al;
      for (let x = Math.floor((a - 46) / 256) * 256 - 256 + off; x < b + 46; x += 256) g.drawImage(pic, x - 0.5, t, 257, f - t + 1);
    }
    g.globalAlpha = 1;
    // Glints sliding on the far water, slower further back.
    for (let i = 0; i < (b - a) / 26; i++) {
      const d = (i % 5) / 5;
      const yy = mix(t + 2, f - 2, d);
      const x = a + ((((i * 61.7 + now * (0.004 + d * 0.01)) % (b - a + 60)) + b - a + 60) % (b - a + 60)) - 30;
      const k = 0.5 + 0.5 * Math.sin(now / (500 + (i % 4) * 140) + i * 1.7);
      g.fillStyle = c ? `rgba(170,200,170,${(0.1 + 0.16 * k).toFixed(3)})` : `rgba(226,244,226,${(0.14 + 0.2 * k).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x, yy, 4 + d * 9 + 3 * k, 0.5 + d * 0.8, 0, 0, TAU);
      g.fill();
    }
    g.restore();
    onPlane(g, vx, 84, () => stamp(g, farShore(a, b, y, c)));
  }
}
// The far shore: a low bank of rocks and moss along the water's back, two rows deep, each rock its own height in the water, the bank dying
// away at both ends.
const farShore = (a, b, y, c) =>
  sprite(`msfar${a}`, [a - 60, y - 80, b - a + 120, 120], (g) => {
    const r = seeded(a + 3);
    const end = (x) => smooth(clamp01((x - a + 60) / 90)) * smooth(clamp01((b + 60 - x) / 90));
    const top = (x) => y + 4 - (8 + 22 * vn(x / 70, a) + 8 * vn(x / 17, a + 1)) * end(x);
    for (const [d, col] of [[0, c ? '#22342f' : '#1b3024'], [7, c ? '#1a2925' : '#162a1e']]) {
      g.fillStyle = col;
      g.beginPath();
      for (let x = a - 60; x <= b + 60; x += 5) g.lineTo(x, Math.min(y + 4, top(x) + d + 5 * vn(x / 11, d)));
      for (let x = b + 60; x >= a - 60; x -= 5) g.lineTo(x, y + 3 + 3 * vn(x / 23, a + 2) * end(x));
      g.fill();
    }
    const C = c ? CAVE_MOSS.map((q) => blend(q, [40, 58, 52], 0.4)) : MOSS;
    for (const row of [0, 1]) for (let x = a - 40; x < b + 40; x += (row ? 16 : 26) + r() * 34) {
      if (r() > end(x)) continue;
      const t = r();
      const by = y + (row ? 5 : -2) + r() * 5;
      if (c && vn(x / 90, 9) > 0.68 && t < 0.5) stalagmite(g, x, by - 4, 4 + r() * 5, 18 + r() * 40, r);
      else if (t < 0.75) boulder(g, x, by, (row ? 5 : 10) + r() * (row ? 10 : 16), r, C);
      else cushion(g, [[x - 18, top(x - 18)], [x, top(x)], [x + 18, top(x + 18)]], x, C, 1.2);
      if (!c && r() < 0.4) J.fern(g, x, by, 12 + r() * 12, r);
    }
    for (let x = a - 30; x < b + 30; x += 9) if (r() < 0.5) ell(g, c ? 'rgba(150,176,150,.16)' : 'rgba(226,244,226,.28)', x, y + 9 + r() * 5, 5 + r() * 9, 0.8);
  });
export const nearWater = (c) =>
  sprite(`msnear${c}`, [0, 0, 4, 320], (g) => {
    g.fillStyle = vgrad(g, 0, 320, c ? [[0, 'rgba(58,92,80,.8)'], [0.12, 'rgba(30,52,48,.92)'], [1, 'rgba(8,14,14,1)']] : [[0, 'rgba(70,110,92,.84)'], [0.14, 'rgba(36,64,54,.93)'], [1, 'rgba(8,16,14,1)']]);
    g.fillRect(0, 0, 4, 320);
  });
function drawWaterFront(g, l, right, now) {
  for (const [a, b, y] of WATERS) {
    if (b < l - 60 || a > right + 60) continue;
    const c = a > CAVE_X ? 1 : 0;
    const f = yAt(y, -DZ);
    const sw = Math.sin(now / 1300) * 1.2;
    g.drawImage(nearWater(c), a + 8, f + sw, b - a - 16, 320);
    // Its surface line rocking.
    g.strokeStyle = c ? 'rgba(150,180,150,.32)' : 'rgba(220,240,226,.5)';
    g.lineWidth = 1.3;
    g.beginPath();
    for (let x = a + 8; x <= b - 8; x += 6) g.lineTo(x, f + sw + 1.2 * Math.sin(x / 23 + now / 420) + 0.8 * Math.sin(x / 9 - now / 300));
    g.stroke();
    // Its ends soften into the rock they lap.
    for (const [x, s] of [[a + 8, -1], [b - 8, 1]]) for (let q = 0; q < 8; q++) {
      g.globalAlpha = 1 - (q + 0.5) / 8;
      g.drawImage(nearWater(c), s < 0 ? x - (q + 1) * 6 : x + q * 6, f + q * 0.5, 6, 320);
    }
    g.globalAlpha = 1;
    // The near surface's glints, sliding; foam round what stands in it.
    for (let i = 0; i < (b - a) / 30; i++) {
      const x = a + ((i * 47.3 + now * 0.006 * (1 + (i % 3))) % (b - a));
      const w = 6 + (i % 5) * 4 + 3 * Math.sin(now / 700 + i);
      g.fillStyle = c ? `rgba(196,204,140,${(0.1 + 0.08 * Math.sin(now / 600 + i * 2)).toFixed(3)})` : `rgba(226,244,222,${(0.2 + 0.12 * Math.sin(now / 600 + i * 2)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x, f - 3 - (i % 4) * 3, Math.max(1, w), 0.8, 0, 0, TAU);
      g.fill();
    }
    for (const p of PIECES) {
      if (p.float || p.x1 < a || p.x0 > b) continue;
      const pa = Math.max(a, p.x0);
      const pb = Math.min(b, p.x1);
      g.strokeStyle = c ? 'rgba(170,184,140,.35)' : 'rgba(232,246,232,.6)';
      g.lineWidth = 1.4;
      g.beginPath();
      for (let x = pa; x <= pb; x += 5) g.lineTo(x, f + 1 + Math.sin(x / 9 + now / 340) * 0.9);
      g.stroke();
    }
  }
}

// ---------- Emman's timber: the lookout, the hide, the lift's frame ----------
function deckSprite(x0, x1, y, kind) {
  return sprite(`msdeck${x0}`, [x0 - 30, y - 120, x1 - x0 + 60, 760], (g) => {
    const r = seeded(x0 + 5);
    const w = x1 - x0;
    const B = -11;
    const F = 12;
    const foot = kind === 'hide' ? 270 : 640;
    // Back posts and bracing, then the boards seen from above, the front edge, the front posts, the rail at the back.
    for (const x of [x0 + 12, x1 - 12]) logV(g, x, y + B + 6, (kind === 'hide' ? foot - 10 : foot), 9, 0);
    const c = kind === 'hide' ? 46 : 150;
    beam(g, x0 + 14, y + 12, x1 - 14, y + c, 5, [74, 52, 34]);
    beam(g, x1 - 14, y + 12, x0 + 14, y + c, 5, [84, 60, 40]);
    if (kind !== 'hide') {
      beam(g, x0 + 14, y + c + 6, x1 - 14, y + c + 130, 5, [66, 46, 30]);
      beam(g, x1 - 14, y + c + 6, x0 + 14, y + c + 130, 5, [74, 52, 34]);
    }
    g.fillStyle = '#2a1c12';
    g.fillRect(x0 - 3, y + B, w + 6, F - B);
    for (let j = 0; j < 6; j++) {
      const ya = y + B + (j * (F - B)) / 6;
      const hh = (F - B) / 6 - 0.6;
      for (let x = x0 - 3; x < x1 + 3; ) {
        const len = Math.min(x1 + 3 - x, 40 + r() * 70);
        g.fillStyle = rgb(blend([92, 66, 42], [156, 118, 76], 0.2 + 0.12 * j + r() * 0.3));
        g.fillRect(x, ya, len - 0.8, hh);
        seg(g, 'rgba(40,26,16,.5)', 0.6, [[x + 3, ya + hh * 0.5], [x + len - 5, ya + hh * 0.45]]);
        ell(g, '#24180f', x + 3, ya + hh / 2, 0.8, 0.7);
        ell(g, '#24180f', x + len - 4, ya + hh / 2, 0.8, 0.7);
        x += len;
      }
    }
    for (let k = 0; k < w / 16; k++) ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.5), x0 + r() * w, y + B + r() * (F - B), 4 + r() * 6, 1.2 + r());
    // The front edge: board ends of their own lengths, the joists under, the light on it.
    for (let x = x0 - 3; x < x1 + 3; x += 7 + r() * 5) {
      g.fillStyle = rgb(blend([66, 46, 30], [112, 82, 52], r()));
      g.fillRect(x, y + F, 7, 6 + r() * 2.4);
    }
    g.fillStyle = 'rgba(250,222,170,.6)';
    for (let x = x0 - 3; x < x1 + 3; x += 9) g.fillRect(x, y + F - 0.8 + h2(x, 2) * 0.6, 8 + h2(x, 3) * 2, 1.1);
    g.fillStyle = 'rgba(6,6,4,.5)';
    g.fillRect(x0, y + F + 7, w, 4);
    for (const x of [x0 + 9, x1 - 9]) logV(g, x, y + F + 2, foot + (kind === 'hide' ? 8 : 20), 11, 0);
    for (const x of [x0 + 9, x1 - 9]) for (let k = 0; k < 3; k++) seg(g, '#b59a66', 1.6, [[x - 7, y + F + 8 + k * 3], [x + 7, y + F + 6 + k * 3]]);
    if (kind === 'deck') {
      for (let x = x0 + 4; x <= x1 - 2; x += (w - 6) / 4) logV(g, x, y - 34, y + B + 1, 5, 0);
      beam(g, x0 - 2, y - 33, x1 + 2, y - 31, 4.4, [120, 88, 56]);
      beam(g, x0 - 2, y - 17, x1 + 2, y - 18, 3, [104, 76, 48]);
    } else {
      // The hide: a blind of cut branches and fronds on a bent-pole frame, his blanket, a pipe, his tally cut in the post.
      for (const x of [x0 + 10, x0 + w * 0.36]) logV(g, x, y - 74, y + B + 2, 5, 0);
      curve(g, rgb(BARK[2]), 4, x0 + 8, y - 70, x0 + w * 0.2, y - 96, x0 + w * 0.4, y - 72);
      for (let k = 0; k < 70; k++) {
        const x = x0 + 4 + r() * w * 0.38;
        const ty = y - 88 + r() * 74;
        J.pleaf(g, rgb(blend([44, 66, 34], [134, 128, 62], r())), x, ty, 12 + r() * 12, 3.4, 0.9 + r() * 1.4);
      }
      g.fillStyle = '#6a3a2a';
      g.fillRect(x0 + w * 0.46, y - 12, 30, 5);
      g.fillStyle = '#8a4e38';
      g.fillRect(x0 + w * 0.46, y - 13.5, 30, 2.4);
      for (let k = 0; k < 4; k++) seg(g, '#d8c69a', 0.8, [[x0 + w * 0.46 + 4 + k * 7, y - 13], [x0 + w * 0.46 + 4 + k * 7, y - 7]]);
      ell(g, '#3a2416', x0 + w * 0.43, y - 11, 2.6, 2.2);
      seg(g, '#5a3a22', 1.4, [[x0 + w * 0.43 + 2, y - 12], [x0 + w * 0.43 + 10, y - 15]]);
      for (let k = 0; k < 5; k++) seg(g, '#e6d6ac', 1, [[x1 - 12 + k * 1.8, y - 40], [x1 - 12 + k * 1.8, y - 33]]);
      logV(g, x1 - 8, y - 60, y + B + 2, 6, 0);
    }
  });
}
// The lift's frame: two tall posts, the beam over them, its sheaves; the raft and its ropes are live.
const frameSprite = () => {
  const L = LIFTS[0];
  return sprite('msframe', [L.x - 40, L.high - 170, L.w + 80, 520], (g) => {
    logV(g, L.x - 10, L.high - 136, L.low - 4, 11, 0);
    beam(g, L.x - 26, L.high - 132, L.x + L.w + 26, L.high - 130, 12, [112, 80, 50]);
    beam(g, L.x - 8, L.high - 96, L.x + 18, L.high - 124, 5, [96, 68, 44]);
    beam(g, L.x + L.w + 8, L.high - 96, L.x + L.w - 18, L.high - 124, 5, [96, 68, 44]);
    for (const x of [L.x + 10, L.x + L.w - 10]) {
      ell(g, '#1a120b', x, L.high - 118, 9, 9);
      ell(g, '#8a6238', x, L.high - 118, 7.4, 7.4);
      ell(g, '#c69a5c', x + 1, L.high - 119, 4, 4);
      ell(g, '#1a120b', x, L.high - 118, 1.8, 1.8);
    }
    for (let k = 0; k < 4; k++) seg(g, '#b59a66', 1.6, [[L.x - 18, L.high - 128 + k * 3], [L.x - 2, L.high - 130 + k * 3]]);
  });
};
// Its right post, with its lashing, stands nearer than you (Dec 10, Adrian: it overlays you, so you go in through the frame); drawn over
// everyone by mosslife.js `drawMossOver`.
const nearPost = () => {
  const L = LIFTS[0];
  const x = L.x + L.w + 10;
  return sprite('msframepost', [x - 20, L.high - 170, 40, 520], (g) => {
    // Planted on the floor's near half, lower than your feet, as a nearer thing stands.
    ell(g, 'rgba(6,8,6,.5)', x + 1, L.low + 10, 11, 3);
    logV(g, x, L.high - 136, L.low + 10, 11, 0);
    for (let k = 0; k < 4; k++) seg(g, '#b59a66', 1.6, [[x - 8, L.high - 128 + k * 3], [x + 8, L.high - 130 + k * 3]]);
    // Turf grown up round its foot.
    for (let k = 0; k < 9; k++) {
      const bx = x - 9 + k * 2.3;
      seg(g, rgb(blend(MOSS[0], MOSS[1], (k % 3) / 2)), 1.4, [[bx, L.low + 11], [bx + (k % 2 ? 2.5 : -2), L.low + 3 - (k % 4) * 1.8]]);
    }
  });
};
// you: your position and name tag, stamped again over it (heroes.js puts it 66 over your feet), so the post never cuts it.
const STILL_TAG = typeof location !== 'undefined' && /[?&](still|empty)\b/.test(location.search);
export function drawLiftPost(g, l, right, you) {
  if (LIFTS[0].x + 160 > l && LIFTS[0].x - 80 < right) stamp(g, nearPost());
  const x = LIFTS[0].x + LIFTS[0].w + 10;
  // Dec 16: not on a card still (`&still`, `&empty` draw no you and no tag).
  if (STILL_TAG) return;
  if (you?.label && Math.abs(you.x - x) < 70) stamp(g, labelSprite(you.label, CREAM), you.x, you.y - 66);
}
const raftSprite = () =>
  sprite('msraft', [-52, -12, 104, 34], (g) => {
    // Pine logs side by side seen a little from above, their cut ends to you.
    g.fillStyle = 'rgba(4,6,4,.5)';
    g.fillRect(-42, 10, 84, 8);
    for (let j = 0; j < 3; j++) {
      const y = -8 + j * 7;
      g.fillStyle = rgb(blend([88, 62, 40], [146, 108, 68], j / 2));
      g.fillRect(-42 + (j % 2), y, 84, 7.6);
      g.fillStyle = 'rgba(255,230,180,.25)';
      g.fillRect(-42, y + 1, 84, 1.4);
      for (let k = 0; k < 5; k++) seg(g, 'rgba(36,24,14,.5)', 0.8, [[-38 + k * 17, y + 4], [-28 + k * 17, y + 4.4]]);
    }
    for (let k = 0; k < 7; k++) {
      const x = -37 + k * 12.3;
      ell(g, '#24170d', x, 14, 6.4, 5.8);
      ell(g, '#c29a64', x, 13.6, 5.2, 4.6);
      ell(g, '#9a744a', x, 13.6, 3, 2.6);
      ell(g, '#6a4a2c', x, 13.6, 1.1, 1);
    }
    g.fillStyle = 'rgba(255,236,190,.7)';
    for (let k = 0; k < 10; k++) g.fillRect(-42 + k * 8.4, 7.6 + h2(k, 3) * 0.7, 8, 1);
    for (const x of [-36, 36]) for (let k = 0; k < 4; k++) seg(g, '#d2bb84', 1.5, [[x - 4 + k * 2, -9], [x - 3 + k * 2, 16]]);
  });
function drawLift(g, y, now) {
  const L = LIFTS[0];
  stamp(g, frameSprite());
  const cx = L.x + L.w / 2;
  const sway = Math.sin(now / 900) * 0.8;
  for (const x of [L.x + 10, L.x + L.w - 10]) {
    seg(g, '#17110b', 3, [[x, L.high - 116], [x + sway, y - 8]]);
    seg(g, '#c8b48a', 1.6, [[x, L.high - 116], [x + sway, y - 8]]);
  }
  stamp(g, raftSprite(), cx, y);
}

// ---------- Plates, gates ----------
const plateSprite = (w, down, cave) =>
  sprite(`msplate${w},${down},${cave}`, [-w / 2 - 12, -12, w + 24, 28], (g) => {
    const r = seeded(w + cave * 3);
    const h = down ? 1 : 4;
    // A wooden frame sunk in the ground, the plate standing out of it: its top from above, its near edge.
    ell(g, 'rgba(6,8,6,.45)', 0, 4, w / 2 + 8, 9);
    fillPts(g, '#3a281a', [[-w / 2 - 4, -8], [w / 2 + 4, -8], [w / 2 + 7, 9], [-w / 2 - 7, 9]]);
    fillPts(g, cave ? '#6d6a58' : '#7a5c3a', [[-w / 2, -7 - h], [w / 2, -7 - h], [w / 2 + 3, 7 - h], [-w / 2 - 3, 7 - h]]);
    fillPts(g, cave ? '#4a4a3e' : '#533c25', [[-w / 2 - 3, 7 - h], [w / 2 + 3, 7 - h], [w / 2 + 3, 8], [-w / 2 - 3, 8]]);
    for (let x = -w / 2 + 4; x < w / 2 - 4; x += 10 + r() * 8) seg(g, 'rgba(30,20,12,.55)', 1, [[x, -6 - h], [x * 1.03, 6 - h]]);
    g.fillStyle = 'rgba(255,232,180,.55)';
    for (let x = -w / 2 - 2; x < w / 2 + 2; x += 8) g.fillRect(x, 6.4 - h + h2(x, 1) * 0.6, 7.4, 1.1);
    // His mark burnt in it: a jaw.
    g.strokeStyle = down ? '#e2bf6c' : 'rgba(40,24,12,.85)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(0, -h, 11, 3.6, 0, 0, TAU);
    g.stroke();
    for (let k = -2; k <= 2; k++) seg(g, g.strokeStyle, 1.2, [[k * 4, -3 - h], [k * 4 + 1.5, -0.6 - h]]);
    for (const x of [-w / 2 + 3, w / 2 - 3]) ell(g, '#2a2622', x, -h, 1.7, 1.1);
    for (let k = 0; k < 5; k++) ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.8), (r() - 0.5) * w, -4 + r() * 10, 3 + r() * 4, 1.4);
  });
const ropeC = '#b99f6c';
// A gate standing across the path, rebuilt Nov 25 (Adrian: "gate is so bad": a slab of it covered you). It crosses the floor from its back
// edge (its far post, where you meet it) to its front edge (its near post, past it), so nothing of it is ever over you. The bars hang
// between the two posts and run up into the beam (the poles) or the rock (the iron).
const FAR = [-8, -7];
const NEAR_ = [40, 6];
// The pulley on the far post's head, under the beam: the plate's line runs over it (drawn with the line, `drawRopes`).
const SHEAVE = [FAR[0] + 3, -212];
const gateAt = (u) => [mix(FAR[0], NEAR_[0], u), mix(FAR[1], NEAR_[1], u)];
function ironBar(g, x, y0, y1, w) {
  g.fillStyle = '#0c0f11';
  g.fillRect(x - w / 2 - 1, y0, w + 2, y1 - y0 + 1);
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, '#23292d'], [0.55, '#667076'], [0.75, '#8b959a'], [1, '#3a4247']]);
  g.fillRect(x - w / 2, y0, w, y1 - y0);
}
// The skull between his antlers.
function skull(g, x, y) {
  for (const [k, c] of [[1, '#1a120b'], [0.78, '#d8ccae']]) fillPts(g, c, [[x - 9 * k, y - 10 * k], [x + 9 * k, y - 10 * k], [x + 5 * k, y + 8 * k], [x, y + 13 * k], [x - 5 * k, y + 8 * k]]);
  for (const d of [-3.4, 3.4]) ell(g, '#1a120b', x + d, y - 2, 1.8, 2.4);
}
const gateFrame = (iron) =>
  sprite(`msgf${iron}`, [-70, -300, 170, 330], (g) => {
    const [fx, fy] = FAR;
    const [nx, ny] = NEAR_;
    // The sill across the floor, and the shadow the gate throws on it.
    fillPts(g, 'rgba(4,8,6,.45)', [[fx - 14, fy + 2], [fx + 10, fy + 2], [nx - 2, ny + 4], [nx - 34, ny + 4]]);
    fillPts(g, iron ? '#23282b' : '#2c1e13', [[fx - 6, fy - 1], [fx + 6, fy - 1], [nx + 8, ny + 3], [nx - 8, ny + 3]]);
    fillPts(g, iron ? '#5c666b' : '#6d4e32', [[fx - 5, fy - 2], [fx + 4, fy - 2], [nx + 5, ny + 1], [nx - 6, ny + 1]]);
    if (iron) {
      for (const [x, y, w] of [[fx, fy, 12], [nx, ny, 15]]) {
        ell(g, 'rgba(4,8,6,.5)', x, y + 2, w, 4);
        ironBar(g, x, -292, y, w);
        g.fillStyle = 'rgba(8,10,12,.55)';
        g.fillRect(x - w * 0.16, -292, w * 0.32, 292 + y);
        for (let yy = -276; yy < y - 10; yy += 34) {
          fillPts(g, '#2b3236', [[x - w / 2 - 3, yy], [x + w / 2 + 3, yy], [x + w / 2 + 3, yy + 9], [x - w / 2 - 3, yy + 9]]);
          for (const d of [-w * 0.36, w * 0.36]) {
            ell(g, '#0c0f11', x + d, yy + 4.6, 2.4, 2.4);
            ell(g, '#98a2a6', x + d + 0.3, yy + 4.1, 1.5, 1.4);
          }
        }
        fillPts(g, '#1c2124', [[x - w * 0.9, y - 12], [x + w * 0.9, y - 12], [x + w * 1.1, y + 3], [x - w * 1.1, y + 3]]);
        fillPts(g, '#4d575c', [[x - w * 0.9, y - 12], [x + w * 0.9, y - 12], [x + w * 0.96, y - 8], [x - w * 0.96, y - 8]]);
        cushion(g, [[x - w * 1.5, y + 3], [x, y + 1], [x + w * 1.5, y + 4]], x + 9, CAVE_MOSS, 1.1);
      }
    } else {
      logV(g, fx, -246 + fy, fy + 2, 14, 5);
      logV(g, nx, -250 + ny, ny + 3, 18, 6);
      // The beam across their heads, lashed, his antlers on it.
      beam(g, fx - 16, -226 + fy - 6, nx + 20, -226 + ny + 6, 15, [112, 80, 50]);
      for (const [x, y, w] of [[fx, -226 + fy, 10], [nx, -226 + ny, 12]]) for (let k = 0; k < 5; k++) seg(g, '#c9b17c', 2, [[x - w, y - 6 + k * 3], [x + w, y - 9 + k * 3.4]]);
      const ax = (fx + nx) / 2;
      for (const d of [-1, 1]) {
        curve(g, '#1a120b', 6, ax + d * 4, -240, ax + d * 22, -258, ax + d * 25, -282);
        curve(g, '#ece2c6', 3.6, ax + d * 4, -240, ax + d * 22, -258, ax + d * 25, -282);
        curve(g, '#ece2c6', 2.6, ax + d * 17, -256, ax + d * 30, -258, ax + d * 34, -268);
        curve(g, '#ece2c6', 2.4, ax + d * 22, -266, ax + d * 14, -274, ax + d * 13, -284);
      }
      skull(g, ax, -238);
      for (const [x, y] of [[fx, fy], [nx, ny]]) {
        cushion(g, [[x - 16, y + 3], [x, y + 1], [x + 16, y + 4]], x + 4, MOSS, 1.2);
        for (let k = 0; k < 9; k++) curve(g, rgb(blend([50, 84, 36], [160, 186, 84], (k % 4) / 4)), 1, x - 14 + k * 3.6, y + 3, x - 14 + k * 3.6, y - 3, x - 16 + k * 4, y - 6 - (k % 3) * 3);
      }
    }
  });
// The doorway's dark (Nov 26, Adrian: its hard edges met the rock and the floor badly): drawn in the gate's own frame, between its posts,
// so it never slides against them. It deepens from the rock's edge down, its sides go soft under the posts and onto the rock round
// them, and a shade spills along the floor either side, so neither the inside nor the outside meets it on a line.
const doorSprite = () =>
  sprite('msdoor', [-110, -260, 260, 290], (g) => {
    const [fx, fy] = FAR;
    const [nx, ny] = NEAR_;
    const top = -238;
    // The shade on the floor, out both sides, longest into the cave.
    for (const [cx, rx, a] of [[fx - 6, 70, 0.3], [nx + 14, 96, 0.36], [(fx + nx) / 2, 52, 0.4]]) {
      const r = g.createRadialGradient(cx, (fy + ny) / 2, 0, cx, (fy + ny) / 2, rx);
      r.addColorStop(0, `rgba(2,5,6,${a})`);
      r.addColorStop(0.55, `rgba(2,5,6,${a * 0.45})`);
      r.addColorStop(1, 'rgba(2,5,6,0)');
      g.save();
      g.translate(0, (fy + ny) / 2);
      g.scale(1, 0.16);
      g.translate(0, -(fy + ny) / 2);
      g.fillStyle = r;
      g.fillRect(cx - rx, (fy + ny) / 2 - rx, rx * 2, rx * 2);
      g.restore();
    }
    // The passage itself, in soft layers: a wide faint one round the posts, a deep one between them. Blurred (Dec 5, Adrian: the
    // layers' edges read as unfinished lines down the posts) and dark right up to the rock, so no lit gap shows between the bars' heads.
    g.filter = 'blur(6px)';
    for (const [pad, a] of [[22, 0.18], [12, 0.3], [4, 0.5], [-3, 0.62]]) {
      g.fillStyle = vgrad(g, top - 4, top + 60, [[0, `rgba(2,5,6,${a * 0.85})`], [1, `rgba(2,5,6,${a})`]]);
      g.beginPath();
      g.moveTo(fx - pad, fy + 1);
      g.lineTo(fx - pad * 0.7, top + 30);
      g.quadraticCurveTo(fx - pad * 0.4, top - 6 + pad * 0.4, (fx + nx) / 2, top - 10 + pad * 0.6);
      g.quadraticCurveTo(nx + pad * 0.4, top - 6 + pad * 0.4, nx + pad * 0.7, top + 30);
      g.lineTo(nx + pad, ny + 1);
      g.closePath();
      g.fill();
    }
    g.filter = 'none';
    // A cold breath of light far in, low, so it reads as depth and not a hole.
    const b = g.createRadialGradient(nx - 6, -60, 0, nx - 6, -60, 70);
    b.addColorStop(0, 'rgba(120,150,150,.08)');
    b.addColorStop(1, 'rgba(120,150,150,0)');
    g.fillStyle = b;
    g.fillRect(fx, -140, nx - fx, 140);
  });
const gatePanel = (iron) =>
  sprite(`msgp${iron}`, [-40, -250, 120, 276], (g) => {
    const r = seeded(iron ? 77 : 33);
    if (iron) {
      // The grille: thick bars, riveted bands across them with a lit upper edge, spikes into the sill, the lock's boss with his jaw on it.
      for (let k = 1; k <= 5; k++) {
        const [x, y] = gateAt(k / 6);
        ironBar(g, x, -236 + y, y - 10, 6.4);
        fillPts(g, '#0c0f11', [[x - 4.2, y - 11], [x + 4.2, y - 11], [x, y + 4]]);
        fillPts(g, '#7c878c', [[x - 2.8, y - 11], [x + 2.8, y - 11], [x, y + 1.6]]);
        for (let q = 0; q < 2; q++) {
          const ry = y - 200 + r() * 160;
          g.fillStyle = vgrad(g, ry, ry + 24, [[0, 'rgba(150,84,42,.6)'], [1, 'rgba(150,84,42,0)']]);
          g.fillRect(x - 3, ry, 6, 24);
        }
      }
      for (const hy of [-214, -158, -102, -46]) {
        const [x0, y0] = gateAt(0.04);
        const [x1, y1] = gateAt(0.96);
        fillPts(g, '#0c0f11', [[x0, y0 + hy - 1], [x1, y1 + hy - 1], [x1, y1 + hy + 13], [x0, y0 + hy + 13]]);
        fillPts(g, '#3b4449', [[x0, y0 + hy], [x1, y1 + hy], [x1, y1 + hy + 12], [x0, y0 + hy + 12]]);
        fillPts(g, '#838e93', [[x0, y0 + hy], [x1, y1 + hy], [x1, y1 + hy + 2.6], [x0, y0 + hy + 2.6]]);
        for (let k = 1; k <= 5; k++) {
          const [x, y] = gateAt(k / 6);
          ell(g, '#0c0f11', x, y + hy + 7, 3, 3);
          ell(g, '#a3adb0', x + 0.4, y + hy + 6.4, 1.8, 1.7);
        }
      }
      const [cx, cy] = gateAt(0.5);
      ell(g, '#0c0f11', cx, cy - 122, 15, 17);
      ell(g, '#4a5459', cx, cy - 122, 13, 15);
      ell(g, '#79848a', cx + 1.4, cy - 124, 9.6, 11);
      ell(g, '#3a4347', cx, cy - 122, 8.4, 9.6);
      g.strokeStyle = '#d6b468';
      g.lineWidth = 1.8;
      g.beginPath();
      g.ellipse(cx, cy - 122, 6, 4, 0, 0, TAU);
      g.stroke();
      for (let k = -1; k <= 1; k++) seg(g, '#d6b468', 1.4, [[cx + k * 3.4, cy - 125.5], [cx + k * 3.4 + 1, cy - 121]]);
      cushion(g, Array.from({ length: 6 }, (_, k) => [gateAt(0.1 + k * 0.1)[0], gateAt(0.1 + k * 0.1)[1] - 46]), 3, CAVE_MOSS, 0.8, 0.1);
    } else {
      for (let k = 1; k <= 6; k++) {
        const [x, y] = gateAt(k / 7);
        logV(g, x, y - 214 + h2(k, 3) * 16, y - 2, 8.2, 3);
      }
      for (const hy of [-178, -100, -34]) {
        const [x0, y0] = gateAt(0.06);
        const [x1, y1] = gateAt(0.94);
        beam(g, x0, y0 + hy, x1, y1 + hy, 8, [104, 74, 46]);
        for (let k = 1; k <= 6; k++) {
          const [x, y] = gateAt(k / 7);
          for (const d of [-1, 1]) seg(g, '#1a120b', 3, [[x - 4 * d, y + hy - 5], [x + 4 * d, y + hy + 5]]);
          for (const d of [-1, 1]) seg(g, '#c9b17c', 1.7, [[x - 4 * d, y + hy - 5], [x + 4 * d, y + hy + 5]]);
        }
      }
    }
  });
// Where an iron gate stands the rock closes in: a buttress of crags behind it from the roof to the floor, a lamp hung on it.
const buttress = (n) => {
  const q = GATES[n];
  return sprite(`msbut${n}`, [q.x - 190, q.y - 420, 420, 440], (g) => {
    const r = seeded(q.x);
    const P = n === 2 ? PAL(RC, [96, 92, 86], 0.4) : RC;
    const from = n === 2 ? q.y - 226 : q.y - 350;
    const edge = (y, d) => {
      const t = clamp01((q.y - y) / 300);
      const k = Math.floor(y / 36);
      return q.x + 22 + d * (72 + 46 * t ** 2 + 26 * (1 - t) ** 3 + mix(h2(k, d + q.x), h2(k + 1, d + q.x), y / 36 - k) * 26 + (h2(Math.floor(y / 11), d) - 0.5) * 4);
    };
    g.save();
    g.beginPath();
    for (let y = from; y <= q.y - 2; y += 6) g.lineTo(edge(y, 1), y);
    for (let y = q.y - 2; y >= from; y -= 6) g.lineTo(edge(y, -1), y);
    g.closePath();
    g.clip();
    slabs(g, q.x - 190, q.x + 230, q.y - 430, q.y + 10, P, q.x, { cw: 74, bh: 70, moss: 0.4, mossC: n === 2 ? MOSS : CAVE_MOSS });
    g.fillStyle = hgrad(g, q.x - 110, q.x + 150, [[0, 'rgba(3,6,7,.42)'], [0.35, 'rgba(3,6,7,0)'], [0.8, 'rgba(255,236,196,.05)'], [1, 'rgba(3,6,7,.3)']]);
    g.fillRect(q.x - 190, q.y - 430, 420, 440);
    g.fillStyle = vgrad(g, q.y - 350, q.y - 180, [[0, 'rgba(3,6,6,.7)'], [1, 'rgba(3,6,6,0)']]);
    g.fillRect(q.x - 190, q.y - 430, 420, 250);
    g.restore();
    // Outcrops break its outline; boulders and moss at its foot.
    for (let k = 0; k < 10; k++) if (Math.abs(k - 4.2) > 1.2) boulder(g, q.x - 96 + k * 26 + r() * 10, q.y - 4 + r() * 4, 10 + r() * 16, r, n === 2 ? MOSS : CAVE_MOSS);
    lantern(g, q.x - 34, q.y - 116, true);
  });
};
// Emman's lamps through the cave: on his gates, and on short posts at the back of the way.
// Nov 26: the last hall's two posts are gone: its lamps hang on its pillars now (`RIB_LAMPS`), so they're there for Bourbon's fight too.
export const POSTS = [[7330, 337], [7870, 345], [8100, 420], [9320, 120], [10146, 195], [10520, 270], [10982, 345], [12205, 420]];
export const LAMPS = [...GATES.filter((q) => q.iron).map((q) => [q.x - 34, q.y - 112]), ...POSTS.map(([x, y]) => [x, y - 62])];
const lampPost = () =>
  sprite('mslamp', [-30, -86, 60, 92], (g) => {
    ell(g, 'rgba(4,8,6,.5)', 0, 1, 11, 3);
    logV(g, 0, -74, 3, 6, 2);
    for (let k = 0; k < 3; k++) seg(g, ropeC, 1.4, [[-4, -66 + k * 2.6], [4, -67 + k * 2.6]]);
    lantern(g, 12, -56, true);
    cushion(g, [[-11, 2], [0, 0], [11, 2]], 5, CAVE_MOSS, 0.8);
  });
// Bourbon's Hall (Nov 26, Adrian: keep the lamps, one on the left and one on the right, there the whole fight): a lantern on an iron
// bracket driven into each of the last hall's two rock pillars (`RIBS`, plane 50), so they stay when its floor is torn up. In Area 9 too.
// [lantern x, its ring's y, the side it reaches out to]. Mine.
export const RIB_LAMPS = [[11205 + 44, 214, 1], [11915 - 44, 214, -1]];
export const RIB_Z = 50;
// In the bracket's own frame: the rock on the left (x -44), the lantern hanging at 0 off the arm's end (larchfall.js `lantern`, whose own
// short arm points back at the rock).
const ribLamp = () =>
  sprite('msriblamp', [-64, -64, 96, 96], (g) => {
    // A plate on the rock with two spikes, a bar out from it with a brace under it, the lantern's ring at its end.
    fillPts(g, '#0c0f11', [[-49, -30], [-42, -32], [-41, 4], [-49, 5]]);
    fillPts(g, '#3a4247', [[-48, -29], [-43, -30], [-42, 3], [-48, 3.5]]);
    for (const yy of [-23, -3]) ell(g, '#98a2a6', -45, yy, 1.4, 1.4);
    seg(g, '#0c0f11', 3.6, [[-43, -19], [-11, -19]]);
    seg(g, '#5c666b', 1.6, [[-43, -19.6], [-11, -19.6]]);
    seg(g, '#0c0f11', 2.6, [[-43, 0], [-24, -18]]);
    seg(g, '#4d575c', 1.1, [[-43, -0.6], [-24, -18.6]]);
    // Moss caught on the plate's top, a drip of rust under the bar.
    cushion(g, [[-52, -31], [-45, -34], [-39, -31]], 11, CAVE_MOSS, 0.8);
    g.fillStyle = vgrad(g, -17, -6, [[0, 'rgba(150,84,42,.5)'], [1, 'rgba(150,84,42,0)']]);
    g.fillRect(-31, -17, 2, 11);
  });
function drawRibLamps(g, vx, l, right) {
  for (const [x, y, d] of RIB_LAMPS) {
    const px = vx + (x - vx) * sOf(RIB_Z);
    if (px < l - 120 || px > right + 120) continue;
    onPlane(g, vx, RIB_Z, () => {
      g.save();
      g.translate(x, y);
      g.scale(d, 1);
      stamp(g, ribLamp());
      lantern(g, 0, 0, true);
      g.restore();
    });
  }
}
function drawGates(g, vx, camp, l, right, now, shown = () => true) {
  GATES.forEach((q, n) => {
    if (q.x < l - 240 || q.x > right + 240 || !shown('gate', q.x, q.x)) return;
    const shut = camp?.pz?.g?.[n] ?? 1;
    const up = (1 - smooth(clamp01(shut))) * 206;
    const shake = shut > 0.02 && shut < 0.98 ? Math.sin(now / 21) * 0.8 : 0;
    const iron = q.iron ? 1 : 0;
    if (iron) {
      onPlane(g, vx, DZ - 2, () => stamp(g, buttress(n)));
      stamp(g, doorSprite(), q.x, q.y);
    }
    g.save();
    if (iron) {
      // It runs up into the rock.
      g.beginPath();
      g.rect(q.x - 60, q.y - 234, 150, 270);
      g.clip();
      stamp(g, gateFrame(1), q.x, q.y);
    }
    stamp(g, gatePanel(iron), q.x + shake, q.y - up);
    g.restore();
    if (!iron) stamp(g, gateFrame(0), q.x, q.y);
  });
}
// The ropes and chains from each plate to what it works, so you see what opens what. Rebuilt Nov 26 (Adrian: "looks unreal and off"):
// it was on a plane behind the gate, so it missed the gate's pulley and ended in the air, a thin flat line. Now on the gate's own plane
// along the floor's back line (where the gate's far post stands): a ring on the plate, resting in the notch of each stake, round a
// turning wheel at the far post's foot, up the post through two staples, over the pulley under his antlers (the iron gates: up into the
// rock). Twisted rope, or chain links on the iron gates; slack until the plate is down. Shapes mine.
const quadPts = (a, c, b, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  });
const arcPts = (x, y, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(mix(a0, a1, i / n)), y + r * Math.sin(mix(a0, a1, i / n))]);
const strokePts = (g, c, w, pts, dy = 0) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)));
  g.stroke();
};
// Points every `step` along a line, each with its direction.
function along(pts, step) {
  const out = [];
  let left = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const dx = pts[i][0] - x0;
    const dy = pts[i][1] - y0;
    const len = Math.hypot(dx, dy);
    if (!len) continue;
    for (let d = left; d < len; d += step) out.push([x0 + (dx * d) / len, y0 + (dy * d) / len, dx / len, dy / len]);
    left = (left - len) % step;
    if (left < 0) left += step;
  }
  return out;
}
function rope(g, pts) {
  strokePts(g, '#120d08', 3.8, pts);
  strokePts(g, ropeC, 2.3, pts);
  strokePts(g, 'rgba(236,222,180,.7)', 0.8, pts, -0.55);
  // The lay of its strands.
  g.strokeStyle = '#5e4a2c';
  g.lineWidth = 0.9;
  g.beginPath();
  for (const [x, y, dx, dy] of along(pts, 3)) {
    g.moveTo(x - dy * 1.05 - dx * 0.9, y + dx * 1.05 - dy * 0.9);
    g.lineTo(x + dy * 1.05 + dx * 0.9, y - dx * 1.05 + dy * 0.9);
  }
  g.stroke();
}
function chain(g, pts) {
  const links = along(pts, 3.6);
  for (const [c, wFace, wEdge] of [['#0c0f11', 2.2, 3], ['#8e989c', 1, 1.3]]) {
    g.strokeStyle = c;
    g.beginPath();
    g.lineWidth = wFace;
    links.forEach(([x, y, dx, dy], i) => {
      if (i % 2) return;
      g.moveTo(x + dx * 2.6, y + dy * 2.6);
      g.ellipse(x, y, 2.6, 1.5, Math.atan2(dy, dx), 0, TAU);
    });
    g.stroke();
    g.beginPath();
    g.lineWidth = wEdge;
    links.forEach(([x, y, dx, dy], i) => {
      if (!(i % 2)) return;
      g.moveTo(x - dx * 2.2, y - dy * 2.2);
      g.lineTo(x + dx * 2.2, y + dy * 2.2);
    });
    g.stroke();
  }
}
function wheel(g, x, y, r, iron) {
  ell(g, '#120d08', x, y, r + 1.4, r + 1.4);
  ell(g, iron ? '#4d575c' : '#8a6238', x, y, r, r);
  ell(g, iron ? '#79848a' : '#b08452', x - r * 0.25, y - r * 0.3, r * 0.5, r * 0.45);
}
const hub = (g, x, y, iron) => {
  ell(g, '#120d08', x, y, 1.9, 1.9);
  ell(g, iron ? '#a3adb0' : '#c9b17c', x - 0.3, y - 0.4, 0.8, 0.8);
};
function drawRopes(g, camp, l, right) {
  PLATES.forEach((p, n) => {
    const q = GATES.find((o) => o.id === (p.looks ?? p.opens));
    if (!q || q.y !== p.y || Math.max(p.x, q.x) < l - 40 || Math.min(p.x, q.x) > right + 40) return;
    const iron = !!q.iron;
    const sag = camp?.pz?.p?.[n] ? 1.5 : 7;
    const back = q.y + FAR[1];
    // The far post's face, the turning wheel at its foot, and where the line goes at the top.
    const [sx, sy] = [q.x + SHEAVE[0], q.y + SHEAVE[1]];
    const sr = 6.4;
    const wr = 4.6;
    // The line goes up the post where it leaves the pulley.
    const px = (iron ? q.x + FAR[0] + 2 : sx - sr) - wr;
    const wy = back - 9;
    const ring = [p.x + p.w / 2 - 4, p.y - 4];
    const stakes = [];
    for (let x = p.x + p.w / 2 + 70; x < px - 50; x += 110) stakes.push(x);
    const rests = [ring, ...stakes.map((x) => [x, back - 13]), [px, wy + wr]];
    let pts = [];
    for (let i = 1; i < rests.length; i++) {
      const [a, b] = [rests[i - 1], rests[i]];
      pts.push(...quadPts(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b).slice(i > 1 ? 1 : 0));
    }
    pts.push(...arcPts(px, wy, wr, Math.PI / 2, 0).slice(1));
    const top = iron ? [px + wr, q.y - 232] : [sx - sr, sy];
    pts.push(top);
    if (!iron) pts.push(...arcPts(sx, sy, sr, Math.PI, Math.PI * 1.75).slice(1));
    // Stakes behind the line, each with its shadow and a notch the line lies in.
    for (const x of stakes) {
      ell(g, 'rgba(4,8,6,.4)', x, back + 1, 6, 1.8);
      logV(g, x, back - 14, back + 1, 5, 0);
      fillPts(g, '#1a120b', [[x - 2.6, back - 14], [x - 1, back - 17], [x, back - 14.5], [x + 1, back - 17], [x + 2.6, back - 14]]);
    }
    wheel(g, px, wy, wr, iron);
    if (!iron) wheel(g, sx, sy, sr, false);
    (iron ? chain : rope)(g, pts);
    hub(g, px, wy, iron);
    if (!iron) hub(g, sx, sy, false);
    // The ring on the plate, the lashing on each stake, the staples up the post.
    ell(g, '#120d08', ring[0], ring[1], 3.2, 2.4);
    ell(g, '#8e989c', ring[0], ring[1], 2, 1.3);
    ell(g, '#120d08', ring[0], ring[1], 0.9, 0.6);
    for (const x of stakes) for (const d of [-1.4, 1.4]) seg(g, '#3a2818', 1.1, [[x + d - 1.2, back - 16.6], [x + d + 1.2, back - 12.2]]);
    for (const f of [0.38, 0.72]) {
      const y = mix(wy, top[1], f);
      const x = mix(px + wr, top[0], f);
      seg(g, '#0c0f11', 2.6, [[x - 3.4, y - 1.4], [x - 3.4, y + 1.6], [x + 3.4, y + 1.6], [x + 3.4, y - 1.4]]);
      seg(g, '#8e989c', 1, [[x - 3.4, y + 1], [x + 3.4, y + 1]]);
    }
    if (iron) {
      fillPts(g, '#0c0f11', [[top[0] - 5, top[1] - 4], [top[0] + 5, top[1] - 4], [top[0] + 5, top[1] + 4], [top[0] - 5, top[1] + 4]]);
      fillPts(g, '#5c666b', [[top[0] - 4, top[1] - 3], [top[0] + 4, top[1] - 3], [top[0] + 4, top[1] + 3], [top[0] - 4, top[1] + 3]]);
      ell(g, '#0c0f11', top[0], top[1], 1.6, 1.6);
    }
  });
}

// ---------- Notes, the rack, what the man ahead left ----------
const noteSprite = (i) => {
  const q = NOTES[i];
  return sprite(`msnote${i}`, [q.x - 40, q.y - 96, 80, 104], (g) => {
    if (i === 2) {
      // Scratched into a slab of the wall.
      const r = seeded(9);
      boulder(g, q.x, q.y + 2, 30, r);
      g.save();
      g.beginPath();
      g.moveTo(q.x - 22, q.y - 10);
      g.lineTo(q.x - 18, q.y - 64);
      g.quadraticCurveTo(q.x, q.y - 74, q.x + 18, q.y - 62);
      g.lineTo(q.x + 24, q.y - 8);
      g.closePath();
      g.fillStyle = hgrad(g, q.x - 24, q.x + 24, [[0, '#3c3f37'], [1, '#7f795f']]);
      g.fill();
      g.restore();
      for (let k = 0; k < 4; k++) curve(g, 'rgba(228,220,180,.85)', 1.4, q.x - 12, q.y - 52 + k * 10, q.x - 2, q.y - 55 + k * 10, q.x + 8 + (k % 2) * 6, q.y - 51 + k * 10);
      cushion(g, [[q.x - 18, q.y - 64], [q.x, q.y - 72], [q.x + 18, q.y - 62]], 3, CAVE_MOSS, 1.1);
      return;
    }
    if (i === 0) logV(g, q.x, q.y - 70, q.y + 2, 8, 0);
    const y = i ? q.y - 48 : q.y - 56;
    fillPts(g, '#1a120b', [[q.x - 15, y - 13], [q.x + 14, y - 14.5], [q.x + 16, y + 14], [q.x + 4, y + 17], [q.x - 14, y + 13]]);
    fillPts(g, '#d6bd8a', [[q.x - 13.5, y - 11.5], [q.x + 12.5, y - 13], [q.x + 14.4, y + 12.6], [q.x + 3, y + 15], [q.x - 12.6, y + 11.6]]);
    for (let k = 0; k < 4; k++) seg(g, '#4a3018', 1.1, [[q.x - 9, y - 6 + k * 5], [q.x + 8 - (k % 2) * 5, y - 7 + k * 5]]);
    ell(g, '#8a8f92', q.x, y - 10, 1.8, 1.8);
  });
};
const rackSprite = () =>
  sprite('msrack', [FOX.rack - 46, FOX.y - 84, 92, 90], (g) => {
    const x = FOX.rack;
    const y = FOX.y;
    logV(g, x - 32, y - 66, y + 2, 6, 0);
    logV(g, x + 32, y - 66, y + 2, 6, 0);
    beam(g, x - 40, y - 60, x + 40, y - 60, 4.6, [110, 80, 50]);
    for (let k = 0; k < 5; k++) {
      const fx = x - 25 + k * 12.5;
      seg(g, '#c8b48a', 1, [[fx, y - 58], [fx, y - 51]]);
      ell(g, '#1a120b', fx, y - 40, 5, 12);
      ell(g, rgb([[150, 128, 92], [132, 120, 96], [168, 140, 96]][k % 3]), fx, y - 40, 4, 11);
      fillPts(g, '#6a5a42', [[fx, y - 31], [fx - 4, y - 24], [fx + 4, y - 24]]);
      ell(g, '#1a120b', fx + 1, y - 47, 0.9, 0.9);
    }
  });
// ---------- Light (the War Room's way) ----------
const LK = 0.25;
const BOX = [1000, -520, END - 900, 1260];
let maps = null;
// Where the sun gets through the canopy on the shelf, and the Garden's shaft.
export const SHAFTS = [[1480, 70], [2140, 120], [2420, 60], [3150, 90], [3420, 60], [4200, 90], [4560, 140], [4800, 60], [5380, 90], [6080, 120], [6540, 80]];
export const SLOPE = 0.36;
export const MOSS_LIGHTS = (() => {
  const out = [];
  for (let x = 7300; x < END - 100; x += 90 + h2(x, 301) * 170) {
    const p = PIECES.filter((q) => !q.float && q.x0 < x && q.x1 > x && q.k !== 'ledge').sort((a, b) => a.y - b.y)[0];
    const c = ceilAt(x);
    if (x > HOLE[0] - 180 && x < HOLE[1] + 180) continue;
    out.push([x, p && h2(x, 302) < 0.6 ? Y(p, x) - 14 - h2(x, 303) * 70 : c + 30 + h2(x, 304) * 110, 0.6 + h2(x, 305) * 0.6]);
  }
  return out;
})();
function lightMaps() {
  if (maps) return maps;
  const [bx, by, bw, bh] = BOX;
  const M = canvas(bw * LK, bh * LK);
  const A = canvas(bw * LK, bh * LK);
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  for (const g of [m, a]) {
    g.scale(LK, LK);
    g.translate(-bx, -by);
  }
  // Ambient, column by column: the shelf green-gold and deep under the lips; the cave dim and cool, darker under its roof and low down.
  for (let x = bx; x < bx + bw; x += 16) {
    const c = caveAt(x);
    const gl = backLine(x);
    const deep = clamp01((gl - 100) / 340);
    const g0 = blend([246, 242, 222], [214, 222, 196], deep);
    const g1 = blend([226, 228, 200], [184, 198, 168], deep);
    const g2 = [104, 122, 102];
    const roof = c > 0.02 ? ceilAt(x) : by;
    const k0 = [84, 98, 98];
    const k1 = [140, 154, 146];
    const k2 = [74, 86, 84];
    const stop = (y, col) => [clamp01((y - by) / bh), rgb(col)];
    m.fillStyle = vgrad(m, by, by + bh, [
      [0, rgb(blend(g0, k0, c))],
      stop(mix(by + 60, roof + 30, c), blend(g0, k0, c)),
      stop(gl - 150 + 2, blend(g1, k1, c)),
      stop(gl + 40, blend(g1, blend(k1, k2, 0.15), c)),
      stop(gl + 190, blend(g2, k2, c)),
      [1, rgb(blend([60, 72, 64], [58, 70, 68], c))],
    ].sort((p, q) => p[0] - q[0]));
    m.fillRect(x, by, 17, bh);
  }
  // Under every lip the face falls into shade; soft, never a box.
  m.globalCompositeOperation = 'multiply';
  for (const p of PIECES) {
    if (p.float) continue;
    for (let x = p.x0 + 14; x < p.x1; x += 34) {
      glow(m, '70,80,84', x, Y(p, x) + 40, 46, 0.24, 26);
      glow(m, '54,62,66', x, Y(p, x) + 130, 70, 0.4, 80);
    }
  }
  // What stands over something shades it: decks, floating stones, the ledge, the gallery; slanting left, away from the sun.
  const under = (x, y) => {
    const q = PIECES.filter((o) => !o.float && o.y > y + 20 && o.x0 < x && o.x1 > x).sort((s, t) => s.y - t.y)[0];
    return q ? Y(q, x) : null;
  };
  for (const [x0, x1, y] of [...FLOORS.filter((f) => ['float', 'deck', 'hide', 'lean', 'ledge'].includes(f[3])), ...BOBS]) {
    const cx = (x0 + x1) / 2;
    const u = under(cx - 20, y);
    glow(m, '40,48,56', cx, y + 22, (x1 - x0) * 0.62, 0.5, 18);
    if (u) glow(m, '50,58,62', cx - (u - y) * SLOPE * 0.5, u - 2, (x1 - x0) * 0.6, Math.max(0.12, 0.5 - (u - y) / 500), 10);
  }
  for (const q of GATES) glow(m, '50,58,60', q.x, q.y - 3, 44, 0.5, 8);
  for (const q of PLATES) glow(m, '60,66,60', q.x, q.y, q.w * 0.7, 0.3, 6);
  // The trunks' long shadows across the shelf, leaning left.
  const r = seeded(6161);
  for (let x = 1250; x < CAVE_X - 260; x += 70 + r() * 150) {
    const w = 12 + r() * 26;
    const y = backLine(x);
    m.fillStyle = 'rgba(148,168,150,.34)';
    m.beginPath();
    m.moveTo(x, -420);
    m.lineTo(x + w, -420);
    m.lineTo(x + w - (y + 440) * SLOPE, y + 40);
    m.lineTo(x - (y + 440) * SLOPE - w, y + 40);
    m.fill();
  }
  // The sun's shafts lift the shade to full where they fall.
  m.globalCompositeOperation = 'lighten';
  const shaft = (x, w, y, top, col, sl) => {
    m.fillStyle = col;
    m.beginPath();
    m.moveTo(x - w / 2 + (y - top) * sl, top);
    m.lineTo(x + w / 2 + (y - top) * sl, top);
    m.lineTo(x + w / 2, y);
    m.lineTo(x - w / 2, y);
    m.fill();
  };
  for (const [x, w] of SHAFTS) shaft(x, w, backLine(x) + 16, -520, 'rgb(250,244,216)', SLOPE);
  // Daylight in at the mouth, down the Garden's hole, and round every lamp.
  for (let k = 0; k < 7; k++) glow(m, '226,230,204', CAVE_X - 20 + k * 52, 240 + k * 12, 190 - k * 12, 0.4 - k * 0.05, 130);
  m.fillStyle = 'rgba(232,234,206,.8)';
  m.beginPath();
  m.moveTo(HOLE[0] + 6, -520);
  m.lineTo(HOLE[1] - 6, -520);
  m.lineTo(HOLE[1] + 66, 434);
  m.lineTo(HOLE[0] - 96, 434);
  m.fill();
  glow(m, '226,232,200', 8350, 400, 330, 0.75, 110);
  glow(m, '200,210,180', 8400, 200, 330, 0.5, 260);
  for (const [x, y] of LAMPS) {
    glow(m, '236,214,176', x, y + 50, 260, 0.7, 240);
    glow(m, '246,232,204', x, y + 20, 110, 0.75, 100);
  }
  for (const [x, y] of RIB_LAMPS) {
    glow(m, '236,214,176', x, y + 40, 230, 0.6, 220);
    glow(m, '246,232,204', x, y, 90, 0.7, 90);
  }
  for (const [x, y, s] of MOSS_LIGHTS) glow(m, '196,214,170', x, y, 100 * s, 0.6, 80 * s);
  // Enough to see a fighter by on every cave floor.
  for (const p of [...PIECES, ...bobPieces]) if (inCave(p)) for (let x = p.x0 + 20; x < p.x1; x += 70) glow(m, '214,222,206', x, Y(p, x) - 20, 84, 0.62, 46);
  glow(m, '206,214,180', 12470, 360, 190, 0.7, 140);
  // Warm added: pools where each shaft lands, flecks, lamps, the moss, the Garden's floor.
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [x, w] of SHAFTS) {
    const y = backLine(x);
    glow(a, '255,216,130', x, y, w * 1.1, 0.3, 16);
    glow(a, '255,232,176', x, y - 2, w * 0.5, 0.24, 7);
    a.fillStyle = 'rgba(255,226,150,.06)';
    a.beginPath();
    a.moveTo(x - w / 2 + (y + 520) * SLOPE, -520);
    a.lineTo(x + w / 2 + (y + 520) * SLOPE, -520);
    a.lineTo(x + w / 2, y + 10);
    a.lineTo(x - w / 2, y + 10);
    a.fill();
  }
  for (let x = 1100; x < CAVE_X - 120; x += 26 + r() * 60) glow(a, '255,220,140', x, backLine(x) - r() * 34, 14 + r() * 30, 0.16 * r(), 6 + r() * 12);
  for (const [x, y] of LAMPS) {
    glow(a, '255,138,52', x, y + 40, 230, 0.2, 220);
    glow(a, '255,170,84', x, y + 10, 90, 0.22, 80);
    // The pool it throws on the floor under it.
    const p = PIECES.filter((o) => !o.float && o.x0 < x && o.x1 > x && Y(o, x) > y).sort((m2, n2) => Y(m2, x) - Y(n2, x))[0];
    if (p) glow(a, '255,170,90', x, Y(p, x), 140, 0.18, 12);
    const q = GATES.find((o) => Math.abs(o.x - x) < 60);
    if (q) glow(a, '255,164,80', x, q.y, 120, 0.36, 18);
  }
  for (const [x, y] of RIB_LAMPS) {
    glow(a, '255,138,52', x, y + 30, 200, 0.18, 190);
    glow(a, '255,170,84', x, y, 80, 0.22, 70);
  }
  for (const [x, y, s] of MOSS_LIGHTS) glow(a, '150,166,64', x, y, 64 * s, 0.14, 52 * s);
  a.fillStyle = 'rgba(255,238,190,.1)';
  a.beginPath();
  a.moveTo(HOLE[0] + 6, -520);
  a.lineTo(HOLE[1] - 6, -520);
  a.lineTo(HOLE[1] + 50, 430);
  a.lineTo(HOLE[0] - 80, 430);
  a.fill();
  glow(a, '255,226,160', 8340, 424, 190, 0.34, 22);
  glow(a, '255,236,190', 8350, 250, 120, 0.12, 260);
  glow(a, '190,206,160', CAVE_X + 40, 250, 160, 0.16, 90);
  // Off the lip's edge the pit lights itself: both maps come in from nothing.
  m.globalCompositeOperation = 'lighten';
  m.fillStyle = hgrad(m, bx, 1190, [[0, '#fff'], [0.3, '#fff'], [1, 'rgba(255,255,255,0)']]);
  m.fillRect(bx, by, 190, bh);
  a.globalCompositeOperation = 'multiply';
  a.fillStyle = hgrad(a, bx, 1190, [[0, '#000'], [0.3, '#000'], [1, '#fff']]);
  a.fillRect(bx, by, 190, bh);
  // The Garden's light and the shafts blur out at their edges, not on a line.
  const soft = (c, px) => {
    const s = canvas(c.width, c.height);
    const g = s.getContext('2d');
    g.filter = `blur(${px}px)`;
    g.drawImage(c, 0, 0);
    return s;
  };
  return (maps = { M: soft(M, 5), A: soft(A, 6) });
}
// Off the road's left end the pit lights itself: the maps fade in over the lip.
export function drawLight(g, v) {
  const [bx, by, bw, bh] = BOX;
  const l = Math.max(bx, v.l - 20);
  const t = Math.max(by, v.t - 20);
  const r = Math.min(bx + bw, v.l + v.w + 20);
  const b = Math.min(by + bh, v.t + v.h + 20);
  if (r <= l || b <= t) return;
  // Built only once it's seen (Dec 12): Emman's film drew this over the pit's far left and its build (a blur filter) stalled the GPU.
  const L = lightMaps();
  for (const [c, op] of [[L.M, 'multiply'], [L.A, 'lighter']]) {
    g.globalCompositeOperation = op;
    g.drawImage(c, (l - bx) * LK, (t - by) * LK, (r - l) * LK, (b - t) * LK, l, t, r - l, b - t);
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- The world ----------
// The tiles, as [key, box, paint, sharpness] for `baked`, so the frame loop can bake the next one ahead (`bakeNext`).
const greenT = (z, i) => [`green${z},${i}`, [i * BW - 130, -560, BW + 260, 1280], (c) => {
    backGreen(c, i, z);
    // By the pit's lip its own walls stand: the woods come in over a ragged stretch.
    if (i * BW < 1400) {
      c.globalCompositeOperation = 'destination-in';
      const f = c.createLinearGradient(1040, 0, 1340, 0);
      f.addColorStop(0, 'rgba(0,0,0,0)');
      f.addColorStop(0.5, 'rgba(0,0,0,.6)');
      f.addColorStop(1, '#000');
      c.fillStyle = f;
      c.fillRect(i * BW - 200, -600, BW + 400, 1400);
      c.globalCompositeOperation = 'source-over';
    }
    // Inside the mouth they give way to the rock, low first.
    if ((i + 1) * BW > CAVE_X - 300) {
      c.globalCompositeOperation = 'destination-in';
      const f = c.createLinearGradient(CAVE_X - 60, 0, CAVE_X + 30, 0);
      f.addColorStop(0, '#000');
      f.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = f;
      c.fillRect(i * BW - 200, -600, BW + 400, 1400);
      c.globalCompositeOperation = 'source-over';
    }
  }, sharp(z > 100 ? 0.5 : 0.75)];
const wallT = (i) => [`wall${hallKey(i * BW, i * BW + BW)}${i}`, [i * BW - 1, -480, BW + 2, 1220], (c) => {
    caveWall(c, i);
    soften(c, 1.6);
    // Nothing of it over the hill's slope, and by the mouth it fades into the daylight and the woods outside.
    if (i * BW < 7500) {
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      c.moveTo(i * BW - 10, -700);
      for (let x = i * BW - 10; x <= i * BW + BW + 10; x += 10) c.lineTo(x, Math.min(60, hillTop(x - 60) + 70));
      c.lineTo(i * BW + BW + 10, -700);
      c.fill();
      c.globalCompositeOperation = 'source-over';
    }
    if (i * BW < CAVE_X + 200) {
      c.globalCompositeOperation = 'destination-in';
      const f = c.createLinearGradient(CAVE_X - 130, 0, CAVE_X - 70, 0);
      f.addColorStop(0, 'rgba(0,0,0,0)');
      f.addColorStop(1, '#000');
      c.fillStyle = f;
      c.fillRect(i * BW - 10, -500, BW + 20, 1300);
      c.globalCompositeOperation = 'source-over';
    }
  }, sharp(0.75)];
const roofT = (i) => [`roof${hallKey(i * BW - 200, i * BW + BW + 200)}${i}`, [i * BW, -720, BW + 1, 1100], (c) => caveRoof(c, i), sharp(0.85)];
const dressT = (p, c0, c1) => {
  const ys = [Y(p, c0), Y(p, c1)];
  const t = Math.min(...ys) - (inCave(p) ? 110 : 780);
  return [`dress${p.key ?? ''}${c0},${p.y}`, [c0 - 130, t, c1 - c0 + 260, Math.max(...ys) + 8 - t], (c) => (inCave(p) ? dressCave : dressGreen)(c, p, c0, c1), sharp(0.9)];
};
// Baked ahead, one picture a call, nearest first: a floor piece, then the woods' tiles just past either edge, the floors' dressing, the
// cave's wall and roof. Dec 5 (Adrian: the area stutters): before, only the pieces were, and every other tile (15-70 ms each) was baked
// the frame it came in, often two or three in the same frame.
function bakeNext(l, right, vx) {
  const want = (t) => !fresh(t[0], t[3]) && (baked(...t), true);
  const p = PIECES.find((q) => q.x0 < right + 900 && q.x1 > l - 500 && !fresh(`piece${q.x0},${q.y}`, sharp()));
  if (p) return void bakePiece(p);
  const span = (z, pad) => {
    const s = sOf(z);
    return [Math.floor((vx + (l - vx) / s - pad) / BW), Math.floor((vx + (right - vx) / s + pad) / BW)];
  };
  if (l <= CAVE_X + 120) for (const z of [170, 66]) {
    const [a, b] = span(z, 260);
    for (const i of [b + 1, a - 1]) if (i >= 1 && i <= Math.floor(CAVE_X / BW) && want(greenT(z, i))) return;
  }
  for (const q of PIECES) {
    if (q.float || q.k === 'lean' || q.k === 'wet' || q.k === 'gully' || q.k === 'root' || q.x1 + 900 < l || q.x0 - 900 > right) continue;
    for (let c0 = q.x0; c0 < q.x1; c0 += DW) {
      const c1 = Math.min(q.x1, c0 + DW);
      if (c1 + 900 < l || c0 - 900 > right) continue;
      if (want(dressT(q, c0, c1))) return;
    }
  }
  if (right > CAVE_X - 600) {
    const [a, b] = span(WZ, 0);
    for (const i of [b + 1, a - 1]) if (i >= Math.floor((CAVE_X - 60) / BW) && want(wallT(i))) return;
  }
  if (right > 6100) {
    const [a, b] = span(-DZ - 4, 60);
    for (const i of [b + 1, a - 1]) if (i >= Math.floor(6800 / BW) && want(roofT(i))) return;
  }
  // Then the big still pictures within reach: each gate's pieces, the decks, the cave's pillars.
  PROPS ??= [
    ...GATES.flatMap((q, n) => [
      ...(q.iron ? [[q.x, `but${n}`, () => buttress(n)], [q.x, 'door', doorSprite], [q.x, 'gf1', () => gateFrame(1)]] : [[q.x, 'gf0', () => gateFrame(0)]]),
      [q.x, `gp${q.iron ? 1 : 0}`, () => gatePanel(q.iron ? 1 : 0)],
    ]),
    ...TIMBER.map(([a, b, y, k]) => [a, `deck${a},${y}`, () => deckSprite(a, b, y, k)]),
    ...RIBS.map((x) => [x, `rib${x}`, () => ribSprite(x)]),
  ];
  for (const [x, k, make] of PROPS) {
    if (propDone.has(k) || x < l - 1400 || x > right + 1400) continue;
    propDone.add(k);
    make();
    return;
  }
}
let PROPS = null;
const propDone = new Set();
// The leaning stone stands on its floor, so it comes after it.
let ahead = 0;
const byDepth = [...PIECES].sort((a, b) => (a.k === 'lean' ? 271 : a.y) - (b.k === 'lean' ? 271 : b.y) || a.x0 - b.x0);
const TIMBER = FLOORS.filter(([, , , k]) => k === 'deck' || k === 'hide');
// eye: what the camera shows; camp: the room's; live: what moves, drawn between the back and the floors (mosslife.js).
// hide(kind, x0, x1): leave a thing out (Bourbon's Hall and its film, mosshall.js / mossrise.js: the floors it tears up, the last gate).
// How far a floating stone is down under whoever just landed on it (campaign.js `dq`: [x, dy] for each one that is).
export const dipOf = (camp, x) => camp?.dq?.find((d) => d[0] === x)?.[1] ?? 0;
export function drawMossWorld(g, eye, camp, now, live, hide = null) {
  const shown = (k, a, b) => !hide?.(k, a, b);
  const l = eye.l;
  const right = eye.l + eye.w;
  const vx = (l + right) / 2;
  SHARP = LOCK || g.getTransform().a;
  if (!WARM && !LOCK) LAST = SHARP;
  evict(l, right);
  const cave = clamp01((right - (CAVE_X - 160)) / 200) > 0;
  const all = l > CAVE_X + 120;
  // Behind: the woods, then the cave's wall over them where it stands.
  for (const z of [170, 66]) {
    if (all) break;
    onPlane(g, vx, z, () => {
      const s = sOf(z);
      const a = Math.floor((vx + (l - vx) / s - 260) / BW);
      const b = Math.floor((vx + (right - vx) / s + 260) / BW);
      for (let i = Math.max(1, a); i <= Math.min(b, Math.floor(CAVE_X / BW)); i++) put(g, baked(...greenT(z, i)));
    });
    live?.behind?.(g, z, vx);
  }
  if (cave) {
    onPlane(g, vx, WZ, () => {
      const s = sOf(WZ);
      const a = Math.floor((vx + (l - vx) / s) / BW);
      const b = Math.floor((vx + (right - vx) / s) / BW);
      for (let i = Math.max(Math.floor((CAVE_X - 60) / BW), a); i <= b; i++) {
        const e = baked(...wallT(i));
        put(g, e);
      }
    });
    for (const x of RIBS) {
      const px = vx + (x - vx) * sOf(50);
      if (px + 170 > l && px - 170 < right) onPlane(g, vx, 50, () => put(g, ribSprite(x)));
    }
    live?.behindCave?.(g, vx);
  }
  drawWaterBack(g, vx, l, right, now);
  live?.back?.(g, vx);
  // The floors, higher (further back) first, with what stands on each.
  let timber = 0;
  const list = byDepth.filter((p) => p.x1 + 160 > l && p.x0 - 160 < right && shown('piece', p.x0, p.x1));
  const T = TIMBER.filter(([a, b]) => b + 160 > l && a - 160 < right && shown('deck', a, b)).sort((a, b) => a[2] - b[2]);
  for (const p of list) {
    while (timber < T.length && T[timber][2] <= p.y) {
      const [a, b, y, k] = T[timber++];
      onPlane(g, vx, 0, () => stamp(g, deckSprite(a, b, y, k)));
    }
    drawPiece(g, vx, p, p.float ? dipOf(camp, p.x0) : 0, () => {
      dress(g, vx, p, l, right);
      live?.onFloor?.(g, vx, p);
    });
  }
  for (; timber < T.length; timber++) {
    const [a, b, y, k] = T[timber];
    stamp(g, deckSprite(a, b, y, k));
  }
  for (const p of bobPieces) {
    if (p.x1 + 60 < l || p.x0 - 60 > right || !shown('piece', p.x0, p.x1)) continue;
    drawPiece(g, vx, p, bobY(BOBS[p.bob], camp?.ms?.tk ?? 0) - p.y + dipOf(camp, p.x0), () => dress(g, vx, p, l, right));
  }
  drawWaterFront(g, l, right, now);
  // One thing just out of sight is baked ahead each few frames, so nothing has to be when it comes in.
  if (++ahead % 4 === 0 && !hide && !WARM) bakeNext(l, right, vx);
  // What's built on it.
  NOTES.forEach((q, i) => q.x > l - 60 && q.x < right + 60 && shown('note', q.x, q.x) && onPlane(g, vx, DZ - 6, () => stamp(g, noteSprite(i))));
  for (const [x, y] of POSTS) if (x > l - 40 && x < right + 40 && shown('post', x, x)) onPlane(g, vx, DZ - 5, () => stamp(g, lampPost(), x - 12, y + 1));
  drawRibLamps(g, vx, l, right);
  if (FOX.rack > l - 60 && FOX.rack < right + 60) onPlane(g, vx, DZ - 5, () => stamp(g, rackSprite()));
  PLATES.forEach((p, n) => {
    if (p.x + p.w < l || p.x - p.w > right || !shown('plate', p.x, p.x + p.w)) return;
    stamp(g, plateSprite(p.w, camp?.pz?.p?.[n] ? 1 : 0, p.x > CAVE_X ? 1 : 0), p.x, p.y);
  });
  drawGates(g, vx, camp, l, right, now, shown);
  // On the gates' own plane, after them: the line runs up the far post's face.
  if (!hide) drawRopes(g, camp, l, right);
  if (LIFTS[0].x + 160 > l && LIFTS[0].x - 80 < right) drawLift(g, camp?.pz?.l?.[0] ?? LIFTS[0].low, now);
  live?.front?.(g, vx);
}
// Over everyone: the roof. until: no tile starting right of it (Nov 27: Area 11 clips Bourbon's hall at its gate, and the tiles past
// it, never seen, baked the frame you walked up to it, over a second headless each).
export function drawMossNear(g, v, until = Infinity) {
  const l = v.l;
  const right = v.l + v.w;
  const vx = (l + right) / 2;
  if (right > 6700) {
    onPlane(g, vx, -DZ - 4, () => {
      const s = sOf(-DZ - 4);
      const a = Math.floor((vx + (l - vx) / s - 60) / BW);
      const b = Math.floor((vx + (right - vx) / s + 60) / BW);
      // The open hall's roof is its own picture.
      for (let i = Math.max(Math.floor(6800 / BW), a); i <= b && vx + (i * BW - vx) * s < until; i++) put(g, baked(...roofT(i)));
    });
  }
}

// ---------- For Bourbon's Hall and its film (Nov 26; mosshall.js, mossrise.js) ----------
// The painters its torn-up turf is made with, so it's the same ground; a floor's baked block, drawn anywhere; the last gate's pieces.
export { paintTop, lip, trimTop, earthBands, soilDepth, RC, inCave, bakePiece, floatH, caveFace };
export const pieceAt = (x0, y) => PIECES.find((p) => p.x0 === x0 && p.y === y);
export function drawPieceAt(g, vx, p, dy = 0, dressed = true, l = -1e9, right = 1e9) {
  drawPiece(g, vx, p, dy, dressed ? () => dress(g, vx, p, l, right) : null);
}
export const gateArt = (n) => ({ buttress: buttress(n), door: doorSprite(), frame: gateFrame(1), panel: gatePanel(1), at: GATES[n] });
export const postSprite = () => lampPost();
export const plateArt = (w, down, cave = 1) => plateSprite(w, down, cave);
// Area 11 (sunkart.js) draws pieces outside drawMossWorld: it sets the bakes' sharpness from its own transform and empties the cache
// of what's far from its camera, as drawMossWorld does for Area 9.
// Area 11's bake-ahead (sunkart.js warmAhead): at most one new picture of a piece or its dressing. Whether it baked one. Dec 18: it used
// to read a pixel back to have it painted there and then; that stopped the page for the graphics card, 60-340 ms a picture on a slow PC,
// and the browser paints it at the frame's end anyway.
let aheadC = null;
export function bakeAhead(p, vx, dressed, l, right) {
  if (stepFace(p)) return true;
  aheadC ??= canvas(2, 2);
  const g = aheadC.getContext('2d');
  const was = made;
  WARM = true;
  warmLeft = 1;
  try {
    drawPiece(g, vx, p, 0, dressed ? () => dress(g, vx, p, l, right) : null);
  } catch (e) {
    if (e !== BUSY) throw e;
    aheadC = null; // left mid-draw with saves open
  } finally {
    WARM = false;
    warmLeft = Infinity;
  }
  return made !== was;
}
// Runs `f` with the pieces' sharpness at v (a closer shot's, painted ahead).
export function atSharp(v, f) {
  const was = SHARP;
  SHARP = v;
  f();
  SHARP = was;
}
export function pieceFrame(g, l, right) {
  SHARP = LOCK || g.getTransform().a;
  if (!WARM && !LOCK) LAST = SHARP;
  evict(l, right);
}
