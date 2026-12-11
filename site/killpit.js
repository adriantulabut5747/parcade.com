// Area 8, The Kill Pit: Emman's fight's ground (Nov 24, Adrian: the same background as Area 7, nothing floating, his traps in Area 7's
// design; he picked "The Kill Pit" of three because Bourbon's area after it goes underground). Hunter's Hollow's ten floors exactly (sim.js
// `KILL_PIT`), drawn as a game pit Emman dug in the jungle past Rootwater's end, a long trench running off both sides of the screen:
//  - the bottom row: three earth banks shored up with log cribs, trampled tops;
//  - the second row: two pole stages he dries hides and fish on, open between the legs so a fall shows;
//  - the third row: two earth pillars he left standing, bound by roots, and in the middle the stump of a kapok he felled;
//  - the top row: his two hunting stands on stilts, a woven blind on each, the right one with the decoy's frame;
//  - under it all the trench, its floor set with sharpened stakes (a fall is onto them: a lost life, no gore), a crack in it going down
//    into the dark (Bourbon's underground next);
//  - behind, the far wall he dug (spade marks, wattle revetments, roots, his ladder), Rootwater's jungle over its rim, Rootwater's sky.
// 2.5D the Ken's Rise way (docs/2.5d.md): blocks seen a little from above, fighters on the tops' middle line, higher floors drawn behind.
// Baked once with the light the War Room's way: the world on its own layer, a low-res light map multiplied over it (the pit darker and
// cooler the deeper it goes, occlusion under every top and deck) and warm light added (sun shafts slanting in through the canopy, their
// pools, the lanterns, the fire), both masked to the world so the sky stays clean. People get the same light (`pitSun`).
// The intro, "The Perch" (perch.js), plays on the pit's left lip, past the arena's left edge (`bakePitWide`).
// Style: Areas 1-4's flat painted look (no noise). Every shape, colour and number mine, unseen by Adrian.
import { canvas, seeded, glow, light, vgrad, hgrad, mix, clamp01, TAU } from './paint.js';
import { MAPS, KILL_PIT } from './sim.js';
import { sprite, stamp } from './heroes.js';
import { drawRootBack, drawGroundOf, JUNGLE as J } from './rootwater.js';
import { plank, beam, logV, logH, lantern, drawStone } from './larchfall.js';
import { hungTrap } from './trap.js';
import { drawTop } from './depth.js';
import { groundTop, TF } from './larchground.js';
import { RISE_DX, RISE_DY } from './larchmap.js';
import { PIT_STAIR, PIT_STEP } from './mossmap.js';
import { lyingCroc } from './pitcroc.js';

const PI = Math.PI;
const { rgb, blend, LEAF, MOSS, BARK } = J;
export const PLAT = MAPS[KILL_PIT].platforms;
const [P0, P1, P2, P3, P4, P5, P6, P7, P8, P9] = PLAT;

// ---------- 2.5D ----------
const VX = 480;
const VY = -300;
const FOC = 1000;
const DZ = 16;
const ZB = DZ - 5;
const ZF = -DZ + 5;
export const sOf = (z) => FOC / (FOC + z);
// Dec 9 (Adrian: the pit runs on a long way left for Emman's new entrance, "The Wallow"): left of XJ the lean stays the lean at XJ, so the
// west stretch never skews however far it runs. The left bluff, its lip and its dressing are painted where they always were in true
// perspective (`trueP`) and moved DXL left, which lands them on that same lean.
const XJ = -50;
let trueP = false;
export const pr = (x, y, z) => {
  const s = sOf(z);
  return [x < XJ && !trueP ? x + (VX - XJ) * (1 - s) : VX + (x - VX) * s, VY + (y - VY) * s];
};
// Drawing in world units on the plane at depth z (scaled about the camera's point).
function onPlane(g, z, fn) {
  const s = sOf(z);
  g.save();
  g.translate(VX * (1 - s), VY * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
}
// One thing at x on the plane at depth z, scaled about its own place (onPlane's picture in the arena, the lean's past XJ).
function onPlaneAt(g, z, x0, fn) {
  const s = sOf(z);
  const [px] = pr(x0, 0, z);
  g.save();
  g.translate(px - x0 * s, VY * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
}

// ---------- The pit's shape (world units) ----------
// The trench's floor, where the stakes stand; a fall is a lost life just over it (art.js LAVA_Y 492).
export const TRENCH = 506;
// The jungle floor round the pit (its lips), and where the pit ends left and right, and its far wall.
export const RIM = 120;
// The far bank stands low, so Area 7's background fills the upper half behind the stands (Adrian: the same background as Area 7; a first
// go had this wall up at RIM and it hid nearly all of it). Only the two sides are high bluffs.
const FRIM = 330;
export const LIP_L = -90;
export const LIP_R = 1050;
// Dec 9: the left bluff moved DXL left (its art drawn at LIP_L, shifted); LEFT is where the pit now ends on the left.
// Dec 10 (Adrian: the run was too long; his "feeding chute" way in): 2600 to 1400.
export const DXL = -1400;
export const LEFT = LIP_L + DXL;
const FAR = 190;
const NEAR = -80;
const BOT = 660;
// The film's things on the left lip: the ferns, his line's old post, his camp (the perch rock, the sapling and the fox's cage gone Nov 30).
// hide: the ferns on the right lip he waits in, in "Already There" (Nov 29).
export const LIP = { ferns: -440, post: -104, camp: -600, hide: 1090 };
// (Nov 26, Adrian: his line, its post, his tower and the fig it was tied to are gone; Area 9 leaves the pit by Bourbon's stair, watcher.js.)

// ---------- Small helpers ----------
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const shape = (g, pts, fill) => {
  path(g, pts);
  g.fillStyle = fill;
  g.fill();
};
const seg = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const ell = (g, c, x, y, rx, ry, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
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
const hash = (x, k) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// ---------- Palette (flat painted; no purple) ----------
const EARTH = { humus: [38, 28, 20], dark: [62, 44, 30], earth: [92, 66, 44], clay: [122, 78, 48], ochre: [150, 110, 68], lite: [182, 146, 100] };
const WOOD = { dark: [44, 30, 20], mid: [86, 60, 38], lite: [132, 98, 64], pale: [196, 164, 118], cut: [214, 184, 136] };
const INKL = 'rgba(16,10,6,.85)';

// ---------- Blocks (kenrise.js's prism) ----------
function prism(pts, z0, z1) {
  const sides = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / len;
    const ny = (a[0] - b[0]) / len;
    const quad = [pr(a[0], a[1], z1), pr(b[0], b[1], z1), pr(b[0], b[1], z0), pr(a[0], a[1], z0)];
    const seen = (VX - a[0]) * nx + (VY - a[1]) * ny > 0;
    sides.push({ a, b, nx, ny, quad, seen, d: Math.hypot((a[0] + b[0]) / 2 - VX, (a[1] + b[1]) / 2 - VY) });
  }
  sides.sort((p, q) => q.d - p.d);
  return { sides, cap: pts.map(([x, y]) => pr(x, y, z0)) };
}
// The light comes from high on the right (the sun low over the canopy, late in the day).
const sunOn = (nx, ny) => clamp01(nx * 0.7 - ny * 0.45 + 0.1);

// ---------- Earth ----------
// A dug face (front planes, in world units on its plane): humus under the turf, the clay, the ochre subsoil in wavy beds; spade cuts in
// rows where he dug it; stones bedded in; fine roots; darker low down. Big shapes, then medium, then small.
function earthFace(g, pts, x0, x1, y0, y1, seed, o = {}) {
  const r = seeded(seed);
  g.save();
  path(g, pts);
  g.clip();
  g.fillStyle = vgrad(g, y0, y1, [[0, rgb(EARTH.humus)], [0.08, rgb(EARTH.dark)], [0.3, rgb(EARTH.earth)], [0.62, rgb(EARTH.clay)], [1, rgb(blend(EARTH.clay, EARTH.dark, 0.5))]]);
  g.fillRect(x0 - 40, y0 - 10, x1 - x0 + 80, y1 - y0 + 20);
  // Beds: wavy bands of lighter and darker earth.
  for (let y = y0 + 24 + r() * 10, k = 0; y < y1; y += 22 + r() * 40, k++) {
    const c = k % 2 ? blend(EARTH.ochre, EARTH.clay, r() * 0.5) : blend(EARTH.dark, EARTH.earth, r() * 0.5);
    const th = 4 + r() * 7;
    const ph = r() * TAU;
    g.fillStyle = rgb(c, 0.5);
    g.beginPath();
    for (let x = x0 - 40; x <= x1 + 40; x += 12) g.lineTo(x, y + Math.sin(x / 40 + ph) * 3 + Math.sin(x / 13 + ph * 2) * 1.2);
    for (let x = x1 + 40; x >= x0 - 40; x -= 12) g.lineTo(x, y + th + Math.sin(x / 36 + ph) * 3);
    g.fill();
  }
  // Spade cuts: short downward strokes in rows, a dark edge and a lit one (Adrian's pit is dug, so it shows).
  if (o.cuts !== false) {
    for (let y = y0 + 14; y < y1 - 10; y += 16 + r() * 10) {
      for (let x = x0 + r() * 18; x < x1 - 6; x += 12 + r() * 14) {
        if (r() < 0.35) continue;
        const h = 6 + r() * 7;
        const lean = (r() - 0.5) * 2;
        seg(g, 'rgba(20,12,6,.32)', 1.2, [[x, y], [x + lean, y + h]]);
        seg(g, 'rgba(230,196,150,.16)', 0.8, [[x + 1.3, y + 0.5], [x + 1.3 + lean, y + h - 1]]);
      }
    }
  }
  // Stones bedded in, a few, mostly low.
  for (let k = 0; k < (x1 - x0) / 40; k++) {
    const sx = x0 + r() * (x1 - x0);
    const sy = mix(y0 + 20, y1 - 6, Math.sqrt(r()));
    const w = 5 + r() * 9;
    drawStone(g, sx, sy, w, w * (0.55 + r() * 0.2), [96 + r() * 24, 90 + r() * 20, 82 + r() * 16], r);
  }
  // Fine roots out of the top, hanging and caught in the face.
  for (let k = 0; k < (x1 - x0) / 22; k++) {
    const rx = x0 + r() * (x1 - x0);
    const len = 8 + r() * 26;
    seg(g, 'rgba(58,38,22,.85)', 0.9, [[rx, y0 + 2], [rx + (r() - 0.5) * 6, y0 + len * 0.5], [rx + (r() - 0.5) * 10, y0 + len]]);
  }
  // Damp and darker toward the foot.
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(10,6,4,0)'], [0.55, 'rgba(10,6,4,.1)'], [1, 'rgba(10,6,4,.42)']]);
  g.fillRect(x0 - 40, y0, x1 - x0 + 80, y1 - y0 + 10);
  g.restore();
}
// The turf lip over a face's top: grass and moss overhanging a little, its rounded shoulder, the brightest line, blades hanging over.
function turfLip(g, x0, x1, y, r, lit = 1) {
  g.fillStyle = rgb(blend(MOSS[0], LEAF.dark, 0.3));
  g.beginPath();
  g.moveTo(x0 - 3, y - 1);
  for (let x = x0 - 3; x <= x1 + 3; x += 5) g.lineTo(x, y + 4 + Math.sin(x * 0.7) * 1.4 + hash(x, 2) * 2.4);
  g.lineTo(x1 + 3, y - 1);
  g.fill();
  g.fillStyle = rgb(blend(MOSS[1], MOSS[2], 0.3 * lit));
  g.fillRect(x0 - 2, y - 1.2, x1 - x0 + 4, 2.2);
  seg(g, `rgba(236,240,180,${0.45 + 0.3 * lit})`, 1, [[x0 - 2, y - 0.6], [x1 + 2, y - 0.6]]);
  g.strokeStyle = rgb(blend(MOSS[1], LEAF.leaf, 0.5));
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = x0; x < x1; x += 3 + r() * 5) {
    const h = 2 + r() * 5;
    g.moveTo(x, y + 2);
    g.quadraticCurveTo(x + 1, y + 2 + h * 0.6, x + (r() - 0.5) * 3, y + 3 + h);
  }
  g.stroke();
}
// A top's quad on screen (the light map lifts it: tops look up at the sky).
function topQuad(x0, x1, y, z0 = -DZ, z1 = DZ) {
  return [pr(x0, y, z1), pr(x1, y, z1), pr(x1, y, z0), pr(x0, y, z0)];
}

// ---------- Blocks the Ken's Rise way (Nov 25, Adrian: "doesn't look 3D, textures are bad"; Ken's Rise is the 9.5) ----------
// Every solid floor is painted as Ken's Rise and Rootwater paint theirs: the sides the camera sees with their material running back
// (strata, logs), the top's stuff carried round each corner, the top baked flat and laid in perspective (Rootwater's `topSprite`), the
// front in its material, then "the edge" over it (Rootwater's `edge`: the rounded shoulder, its shade, the band under it). Each layer
// leaves a soft halo on what's behind (`layerShade`), so the rows stand off the far wall and each other.
// A layer's soft shadow on what's already drawn behind it: wide dark strokes round its front and top, nudged away from the sun; the
// block covers the inner half, leaving a halo where it stands off the one behind (kenrise.js `layerShade`).
function layerShade(g, pts, y0, x0, x1) {
  const cap = pts.map(([x, y]) => pr(x, y, -DZ));
  const top = topQuad(x0, x1, y0);
  g.save();
  g.translate(-3, 2);
  g.lineJoin = 'round';
  for (const [lw, a] of [[24, 0.14], [13, 0.2], [6, 0.28]]) {
    g.strokeStyle = `rgba(4,6,10,${a})`;
    g.lineWidth = lw;
    for (const P of [cap, top]) {
      path(g, P);
      g.stroke();
    }
  }
  g.restore();
}
// A root draped over a face, Rootwater's way: its shadow on the face under it, the bark, a lit back; a smaller one forking off.
function drape(g, list, w, r, forks = true) {
  const run = (c, lw, dx, dy) => {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    list.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
    g.stroke();
  };
  run('rgba(4,6,4,.45)', w + (forks ? 3 : 0.6), forks ? 2 : 0.8, forks ? 3 : 1);
  run(rgb(BARK[1]), w, 0, 0);
  run(rgb(BARK[3], 0.5), w * 0.3, w * 0.22, -w * 0.15);
  for (let k = 1; forks && k < list.length - 1; k++) {
    if (r() < 0.7) continue;
    const [x, y] = list[k];
    const d = r() < 0.5 ? -1 : 1;
    const len = 12 + r() * 20;
    curve(g, 'rgba(4,6,4,.4)', w * 0.5 + 2, x + 2, y + 3, x + d * len * 0.6 + 2, y + len * 0.3 + 3, x + d * len + 2, y + len + 3);
    curve(g, rgb(BARK[1]), w * 0.5, x, y, x + d * len * 0.6, y + len * 0.3, x + d * len, y + len);
  }
}

// The far wall's and the lips' roots are the same.
const root = drape;

// ---------- A side is the front carried round the corner ----------
// Nov 25 (Adrian: the pillar's front "doesn't fade well with the side"; the cribs' side "missing, looks cropped"): a block's side has no
// painter of its own any more. `paint(g)` draws the front in world units on its plane and runs on past the corner; the strip past the
// corner is laid on the side from front to back in thin bands down it, each band fitted to the perspective, so stones, logs, the shoulder
// and its earth turn the corner unbroken. `xAt(y)`: the corner's x at height y; `dir` +1 for a right side, -1 for a left one. Then the
// side's light: warm toward the sun, cool and darker going back, the corner a soft bevel, never a ruled line (docs/2.5d.md, Nov 25).
function wrapSide(g, xAt, y0, y1, dir, paint) {
  const t = g.getTransform();
  const q = Math.min(3, Math.max(1, Math.hypot(t.a, t.b)));
  const D = 2 * DZ;
  const PAD = 6;
  const xr = xAt(y0);
  const c = canvas(Math.ceil((D + 2 * PAD) * q), Math.ceil((y1 - y0 + 4) * q));
  const cg = c.getContext('2d');
  cg.setTransform(dir * q, 0, 0, q, (PAD - dir * xr) * q, -(y0 - 2) * q);
  paint(cg);
  for (let ya = y0; ya < y1 - 0.01; ya += 4) {
    const yb = Math.min(y1, ya + 4);
    const xa = xAt(ya);
    const xb = xAt(yb);
    const O = pr(xa, ya, -DZ);
    const E = pr(xa, ya, DZ);
    const F = pr(xa, yb, -DZ);
    const c0 = ((xa - xr) * dir + PAD) * q;
    const r0 = (ya - y0 + 2) * q;
    const A = (E[0] - O[0]) / (D * q);
    const B = (E[1] - O[1]) / (D * q);
    const C = (F[0] - O[0]) / ((yb - ya) * q);
    const Dd = (F[1] - O[1]) / ((yb - ya) * q);
    g.save();
    path(g, [O, E, pr(xb, yb + 0.7, DZ), pr(xb, yb + 0.7, -DZ)]);
    g.clip();
    g.transform(A, B, C, Dd, O[0] - A * c0 - C * r0, O[1] - B * c0 - Dd * r0);
    g.drawImage(c, 0, 0);
    g.restore();
  }
  const N = 24;
  const ys = Array.from({ length: N + 1 }, (_, i) => mix(y0, y1, i / N));
  const front = ys.map((y) => pr(xAt(y), y, -DZ));
  const back = ys.map((y) => pr(xAt(y), y, DZ));
  const face = [...front, ...back.slice().reverse()];
  const fx = front[0][0];
  const bx = back[0][0];
  g.save();
  path(g, face);
  g.clip();
  g.fillStyle = dir > 0
    ? hgrad(g, fx, bx, [[0, 'rgba(255,226,186,.14)'], [0.5, 'rgba(8,10,18,.12)'], [1, 'rgba(8,10,18,.34)']])
    : hgrad(g, fx, bx, [[0, 'rgba(8,10,20,.34)'], [1, 'rgba(4,6,14,.6)']]);
  g.fillRect(Math.min(fx, bx) - 30, y0 - 40, Math.abs(bx - fx) + 60, y1 - y0 + 80);
  // The corner rounded: a soft lit bevel just past it.
  const bev = ys.map((y) => pr(xAt(y), y, -DZ + 3));
  shape(g, [...front, ...bev.slice().reverse()], dir > 0 ? 'rgba(255,236,204,.16)' : 'rgba(255,236,204,.05)');
  g.restore();
}
// The corner's x at height y down one side of an outline (`right`: the side with the larger x), from its points.
function cornerX(pts, y, right) {
  const mid = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const side = pts.filter((p) => (right ? p[0] >= mid : p[0] <= mid)).sort((p, q) => p[1] - q[1]);
  if (y <= side[0][1]) return side[0][0];
  for (let i = 1; i < side.length; i++) {
    const [ax, ay] = side[i - 1];
    const [bx, by] = side[i];
    if (y <= by) return mix(ax, bx, (y - ay) / (by - ay || 1));
  }
  return side[side.length - 1][0];
}
// The side the camera sees, if any, carried round from `paint`.
function seenSide(g, pts, x0, x1, y0, y1, paint) {
  if (x1 < VX) wrapSide(g, (y) => cornerX(pts, y, true), y0, y1, 1, paint);
  else if (x0 > VX) wrapSide(g, (y) => cornerX(pts, y, false), y0, y1, -1, paint);
}

// ---------- The bottom row: earth banks shored up with log cribs ----------
// Nov 25, second pass (Adrian: the logs looked cropped, the side wall missing, not connected to the platform): the crib stands inside the
// floor's ends (it used to stick 13 past them, its ends hanging in the air past the top); notched corners: one course the side logs' cut
// ends face you with the front log butting between them, the next the front log runs to the corner and its own end shows on the side,
// then the back log's; the side's logs run back, carried round by `wrapSide`. Earth on top of it all, the edge's shoulder round the corner.
const CRIB_R = 7.6;
const cribRows = (y) => {
  const out = [];
  for (let yc = TRENCH - CRIB_R, k = 0; yc > y + 12; yc -= CRIB_R * 2 + 0.8, k++) out.push([yc, k]);
  return out;
};
// A log's cut end facing you: bark rim, pale wood, rings, the heart, a check split.
function logEnd(g, x, y, rad, r) {
  ell(g, 'rgba(6,4,2,.5)', x + 1, y + 1.2, rad + 0.6, rad + 0.5);
  ell(g, rgb(BARK[1]), x, y, rad, rad * 0.96);
  ell(g, rgb(blend(WOOD.cut, WOOD.lite, 0.3 + r() * 0.3)), x - 0.3, y - 0.3, rad - 1.5, (rad - 1.5) * 0.95);
  g.strokeStyle = 'rgba(110,72,36,.45)';
  g.lineWidth = 0.6;
  for (const k of [0.65, 0.35]) {
    g.beginPath();
    g.arc(x - 0.3, y - 0.3, (rad - 1.5) * k, 0, TAU);
    g.stroke();
  }
  ell(g, rgb(BARK[0]), x - 0.3, y - 0.3, 0.9, 0.9);
  if (r() < 0.5) seg(g, 'rgba(40,24,12,.7)', 0.6, [[x - 0.3, y - 0.3], [x + (r() - 0.5) * rad * 1.4, y - rad * 0.7]]);
  seg(g, 'rgba(255,236,196,.35)', 0.7, [[x - rad * 0.6, y - rad * 0.55], [x + rad * 0.3, y - rad * 0.8]]);
}
// A log lying along x: a lit cylinder, bark ridges, a knot or two, the top's lit line, moss along it in the damp.
function logRun(g, xa, xb, yc, r) {
  const R = CRIB_R;
  g.beginPath();
  g.roundRect(xa, yc - R, xb - xa, R * 2, R * 0.8);
  g.fillStyle = vgrad(g, yc - R, yc + R, [[0, rgb(blend(WOOD.lite, WOOD.pale, 0.3))], [0.25, rgb(WOOD.lite)], [0.6, rgb(WOOD.mid)], [1, rgb(WOOD.dark)]]);
  g.fill();
  for (let x = xa + 4 + r() * 10; x < xb - 6; x += 10 + r() * 22) {
    const yy = yc - R * 0.2 + (r() - 0.5) * 3;
    seg(g, 'rgba(30,18,10,.35)', 0.7, [[x, yy], [Math.min(xb - 3, x + 8 + r() * 18), yy + (r() - 0.5) * 2]]);
  }
  for (let x = xa + 20 + r() * 30; x < xb - 10; x += 60 + r() * 80) {
    ell(g, rgb(WOOD.dark), x, yc + (r() - 0.5) * 4, 2.2, 1.6);
    ell(g, 'rgba(255,226,180,.25)', x + 0.6, yc - 1.4, 1.6, 0.7);
  }
  seg(g, 'rgba(255,232,190,.4)', 0.9, [[xa + 4, yc - R + 1.4], [xb - 4, yc - R + 1.4]]);
  for (let x = xa + r() * 20; x < xb - 4; x += 18 + r() * 34) {
    ell(g, rgb(MOSS[0], 0.75), x, yc - R + 1, 5 + r() * 7, 1.6);
    ell(g, rgb(MOSS[1], 0.5), x - 1, yc - R + 0.4, 3 + r() * 3, 0.7);
  }
}
// The whole crib on its front plane. An end the camera sees runs on past its corner (2 DZ: the side `wrapSide` lays round); a free end
// (its side hidden) stops there, its front log's end rounded past the corner, the shoulder rounding off.
function cribPaint(g, x0, x1, y, seed, edge = true) {
  const r = seeded(seed);
  const D = 2 * DZ;
  const [wl, wr] = [x0 > VX, x1 < VX];
  const L = wl ? x0 - D - 6 : x0;
  const R = wr ? x1 + D + 6 : x1;
  g.fillStyle = rgb(EARTH.humus);
  g.fillRect(L, y, R - L, TRENCH - y + 2);
  for (const [yc, k] of cribRows(y)) {
    g.fillStyle = 'rgba(14,9,5,.8)';
    g.fillRect(L, yc - CRIB_R - 1, R - L, 2.4);
    if (k % 2) {
      if (wl) logRun(g, x0 - D - 2, x0 + 2, yc, r);
      if (wr) logRun(g, x1 - 2, x1 + D + 2, yc, r);
      logRun(g, x0 + CRIB_R * 2 - 3, x1 - CRIB_R * 2 + 3, yc, r);
      logEnd(g, x0 + CRIB_R - 0.6, yc, CRIB_R * 1.02, r);
      logEnd(g, x1 - CRIB_R + 0.6, yc, CRIB_R * 1.02, r);
    } else {
      // Each front log its own length past a free corner (cut by hand), the seen corner's even with the side.
      const pl = wl ? 2.5 : 1.5 + r() * 5;
      const pr2 = wr ? 2.5 : 1.5 + r() * 5;
      logRun(g, x0 - pl, x1 + pr2, yc, r);
      for (const [on, c, d] of [[wl, x0, -1], [wr, x1, 1]]) {
        if (!on) continue;
        for (const e of [CRIB_R + 1, D - CRIB_R + 1]) logEnd(g, c + d * e, yc, CRIB_R * 0.95, r);
        // Earth squeezed out between the two ends, moss on it.
        const a = c + d * (CRIB_R * 2 + 1);
        const b = c + d * (D - CRIB_R - 2);
        ell(g, rgb(EARTH.dark), (a + b) / 2, yc + 1, Math.abs(b - a) / 2, CRIB_R * 0.7);
        ell(g, rgb(MOSS[0], 0.5), (a + b) / 2, yc - CRIB_R * 0.5, Math.abs(b - a) / 2.6, 1.4);
      }
    }
    if (r() < 0.5) curve(g, rgb(BARK[1]), 1.2, x0 + r() * (x1 - x0), yc + CRIB_R - 1, x0 + r() * (x1 - x0), yc + CRIB_R + 5, x0 + r() * (x1 - x0), yc + CRIB_R + 10);
  }
  g.fillStyle = vgrad(g, y + 30, TRENCH + 4, [[0, 'rgba(6,8,6,0)'], [1, 'rgba(6,8,6,.55)']]);
  g.fillRect(L, y + 30, R - L, TRENCH - y - 28);
  if (edge) J.edge(g, wl ? L : x0 - 0.5, wr ? R : x1 + 0.5, y, r, 'litter', [52, 38, 24]);
}
// The trench's mud heaped along a crib's foot, over the bottom log in places: it thins out past both ends and melts into the floor, so
// it never ends on a line (it was a box).
function footMud(g, x0, x1, seed) {
  const r = seeded(seed);
  const [a, b] = [x0 - 20, x1 + 20];
  const end = (x) => Math.sqrt(clamp01(Math.min(x - a, b - x) / 26));
  const top = (x) => TRENCH + 5 - end(x) * (9 + 3 * Math.sin(x / 23 + x0) + 2 * Math.sin(x / 9) + 4 * Math.max(0, Math.sin(x / 61 + 1)));
  const bot = (x) => TRENCH + 5 + end(x) * (5 + 2 * Math.sin(x / 17 + 2) + Math.sin(x / 6));
  const xs = [];
  for (let x = a; x <= b; x += 3) xs.push(x);
  shape(g, [...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, bot(x)])], vgrad(g, TRENCH - 12, TRENCH + 12, [[0, rgb(MUDC.mud)], [0.6, rgb(blend(MUDC.mud, MUDC.wet, 0.5))], [1, rgb(MUDC.wet, 0)]]));
  seg(g, 'rgba(176,146,100,.3)', 0.9, xs.slice(4, -4).map((x) => [x, top(x) + 0.5]));
  for (let k = 0; k < (b - a) / 5; k++) {
    const x = mix(a + 4, b - 4, r());
    ell(g, rgb(MUDC.leaf[Math.floor(r() * 5)], 0.85), x, mix(top(x), bot(x), r()), 2 + r() * 1.5, 0.8, r() * 3);
  }
}
function bank(g, pl, seed) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const pts = [[x0, y], [x1, y], [x1, TRENCH + 4], [x0, TRENCH + 4]];
  const paint = (c) => cribPaint(c, x0, x1, y, seed);
  layerShade(g, pts, y, x0, x1);
  seenSide(g, pts, x0, x1, y, TRENCH + 2, paint);
  drawTop(g, VX, J.topSprite(x0, x1, 'root'), y, 48);
  onPlane(g, -DZ, () => {
    g.save();
    const [el, er] = [x0 > VX ? x0 : x0 - 9, x1 < VX ? x1 : x1 + 9];
    path(g, [[el, y + 12], [Math.max(el, x0 - 0.5), y - 20], [Math.min(er, x1 + 0.5), y - 20], [er, y + 12], [er, TRENCH + 12], [el, TRENCH + 12]]);
    g.clip();
    paint(g);
    g.restore();
    footMud(g, x0, x1, seed + 5);
    // Stakes driven in front to hold it, pointed, lashed.
    const r = seeded(seed + 77);
    for (let x = x0 + 30 + r() * 20; x < x1 - 30; x += 70 + r() * 40) {
      ell(g, 'rgba(6,4,2,.45)', x + 3, TRENCH + 2, 7, 2);
      logV(g, x - 3, y + 6, TRENCH + 3, 6, 5);
      for (const yy of [y + 22, TRENCH - 24]) for (let k = 0; k < 3; k++) seg(g, '#b8a47a', 0.9, [[x - 4, yy + k * 1.6], [x + 4, yy + k * 1.6 + 0.6]]);
    }
  });
}

// A floor as one of Larchfall's runs, at its place in Larchfall (kenrise.js `larchRun`).
function larchRun(x0, x1, y) {
  const a = x0 + RISE_DX;
  const b = x1 + RISE_DX;
  const Y = y - RISE_DY;
  const prof = [];
  for (let x = a; x < b; x += 2) prof.push([x, Y]);
  prof.push([b, Y]);
  return { a, b, top: Y, prof, segs: [[a, b, Y, Y]] };
}

// ---------- The third row: two rock pillars he dug down round, bound by roots ----------
// He dug the earth away to the rock, so they're the same stone as Rootwater's boulders, Ken's Rise's crags: rounded top corners, the
// sides wandering, a little wider at the foot.
// Its sides undercut under the turf and wandering in and out in lumps as they go down, never past the top's ends (Rootwater's rule).
const pillarPts = (pl, sd) => {
  const a = pl.x;
  const b = pl.x + pl.w;
  const IN = [[0, 0], [7, 0], [15, 0.6], [21, 3], [30, 7], [46, 5], [70, 9], [100, 4], [135, 7], [170, 3], [205, 6]];
  const w = (k) => (hash(sd, k) - 0.5) * 5;
  const right = IN.map(([dy, d], i) => [b - Math.max(0, d + (i > 3 ? w(i) : 0)), pl.y + dy]);
  const left = IN.map(([dy, d], i) => [a + Math.max(0, d + (i > 3 ? w(i + 20) : 0)), pl.y + dy]).reverse();
  return [...right, [b + 2, TRENCH + 4], [a - 2, TRENCH + 4], ...left];
};
// The pillar's front and the stretch past each corner that `wrapSide` lays on its side. Nov 25, third pass (rated 7.5: the grey slabs
// read as masonry beside the warm earth): the pillars are witness columns, earth he dug round and left standing (diggers leave them to
// show the layers): the walls' own horizons at the same depth in wavy beds, his spade's cuts in rows, a few stones and a burrow, roots
// binding it and crossing its corners, moss down it in the damp, darker and wet at its foot; Larchfall's lip on top, the turf grown back.
function pillarPaint(g, x0, x1, y, seed) {
  const D = 2 * DZ + 8;
  const r = seeded(seed);
  const L = x0 - D;
  const R = x1 + D;
  const H = TRENCH + 6 - y;
  g.fillStyle = vgrad(g, y, TRENCH + 6, Array.from({ length: 9 }, (_, i) => [i / 8, rgb(soilAt(y - RIM + (H * i) / 8))]));
  g.fillRect(L, y - 2, R - L, H + 4);
  // The turf's own new humus under the lip.
  g.fillStyle = vgrad(g, y, y + 22, [[0, rgb(HOR[1][1])], [1, rgb(HOR[1][1], 0)]]);
  g.fillRect(L, y, R - L, 22);
  // Beds: wavy bands, a paler one and a darker one in turn, thick and thin.
  for (let yy = y + 26 + r() * 10, k = 0; yy < TRENCH; yy += 14 + r() * 26, k++) {
    const th = 3 + r() * 6;
    const ph = r() * TAU;
    g.fillStyle = k % 2 ? 'rgba(214,176,124,.26)' : 'rgba(40,26,16,.3)';
    g.beginPath();
    for (let x = L; x <= R; x += 8) g.lineTo(x, yy + Math.sin(x / 31 + ph) * 2.5 + Math.sin(x / 11 + ph * 2));
    for (let x = R; x >= L; x -= 8) g.lineTo(x, yy + th + Math.sin(x / 27 + ph) * 2.5);
    g.fill();
    // Its lip catches the light, its foot shades what's under it, in runs, so the beds stand out in steps.
    for (const [dy, c, w] of [[th + 1, 'rgba(24,14,8,.34)', 1.6], [0, 'rgba(255,228,184,.34)', 0.9]]) {
      let run = [];
      for (let x = L; x <= R + 8; x += 4) {
        if (x > R || Math.sin(x / 19 + ph * 3) + Math.sin(x / 7.3 + k) < -0.6) {
          if (run.length > 2) seg(g, c, w, run);
          run = [];
        } else run.push([x, yy + dy + Math.sin(x / (dy ? 27 : 31) + ph) * 2.5 + (dy ? 0 : Math.sin(x / 11 + ph * 2))]);
      }
    }
  }
  // His spade's cuts, rows of them down the column where he pared it.
  for (let yy = y + 30; yy < TRENCH - 16; yy += 15 + r() * 9) {
    for (let x = L + r() * 10; x < R - 4; x += 9 + r() * 10) {
      if (r() < 0.45) continue;
      const h = 6 + r() * 7;
      const lean = (r() - 0.5) * 1.6;
      seg(g, 'rgba(24,14,8,.42)', 1.2, [[x, yy], [x + lean, yy + h]]);
      seg(g, 'rgba(240,206,156,.22)', 0.8, [[x + 1.3, yy + 0.5], [x + 1.3 + lean, yy + h - 1]]);
    }
  }
  cobbles(g, (x, yy) => [x, yy], L, R, r, 1, 1, 0.8);
  // A few stones and a burrow.
  for (let k = 0; k < (R - L) / 26; k++) {
    const sx = L + r() * (R - L);
    const sy = mix(y + 40, TRENCH - 20, r());
    const w = 3 + r() * 5;
    ell(g, 'rgba(14,8,4,.4)', sx + 0.6, sy + w * 0.3, w * 0.6, w * 0.28);
    ell(g, rgb([[96, 70, 48], [122, 104, 82], [84, 58, 40]][Math.floor(r() * 3)]), sx, sy, w * 0.55, w * 0.36);
    ell(g, 'rgba(255,232,196,.2)', sx - w * 0.15, sy - w * 0.15, w * 0.3, w * 0.12);
  }
  {
    const bx = mix(x0 + 12, x1 - 12, r());
    const by = y + 30 + r() * 20;
    ell(g, 'rgba(10,6,3,.85)', bx, by, 3.2, 2.2);
    ell(g, 'rgba(226,186,136,.2)', bx, by + 2.4, 3.6, 0.9);
  }
  // Moss and damp streaks down it from under the turf.
  for (let x = L + 6; x < R - 6; x += 12 + r() * 22) {
    const len = 16 + r() * 60;
    g.fillStyle = vgrad(g, y + 6, y + len, [[0, rgb(MOSS[1], 0.5)], [1, rgb(MOSS[0], 0)]]);
    g.fillRect(x - 1.5 - r() * 3, y + 6, 2.5 + r() * 5, len);
  }
  // Roots binding it: thick ones down and across, crossing the corners, fine ones hanging.
  for (const [cx, d] of [[x0, -1], [x1, 1]]) {
    drape(g, [[cx - d * 26, y + 14], [cx - d * 10, y + 34], [cx + d * 2, y + 47], [cx + d * 16, y + 54], [cx + d * 34, y + 50]], 2.6, r, false);
    drape(g, [[cx - d * 8, y + 70], [cx + d * 3, y + 96], [cx + d * 20, y + 118]], 1.8, r, false);
  }
  for (let k = 0; k < 4; k++) {
    const x = mix(x0 + 10, x1 - 10, r());
    drape(g, [[x, y + 10], [x + (r() - 0.5) * 9, y + 34 + r() * 14], [x + (r() - 0.5) * 22, y + 62 + r() * 34]], 1.2 + r() * 1.2, r, false);
  }
  for (let x = L + 4; x < R - 4; x += 6 + r() * 10) seg(g, 'rgba(58,38,22,.8)', 0.8, [[x, y + 12], [x + (r() - 0.5) * 4, y + 20 + r() * 10], [x + (r() - 0.5) * 7, y + 26 + r() * 22]]);
  g.fillStyle = vgrad(g, y + 100, TRENCH + 4, [[0, 'rgba(8,6,4,0)'], [1, 'rgba(8,6,4,.5)']]);
  g.fillRect(L, y + 100, R - L, TRENCH - y - 90);
  // The late sun on it from the right and from above, so the column stands off the far wall behind.
  g.fillStyle = vgrad(g, y, y + 140, [[0, 'rgba(255,220,170,.16)'], [1, 'rgba(255,220,170,0)']]);
  g.fillRect(L, y, R - L, 140);
  g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(255,220,170,0)'], [1, 'rgba(255,220,170,.1)']]);
  g.fillRect(L, y, R - L, TRENCH - y);
  // The turf's shoulder and earth (Rootwater's edge, not Larchfall's lip: that one takes grass or bare earth from Larchfall's own map, so
  // past the corner it came out brown). A seen end runs on round the corner, a free one tapers off.
  const er = seeded(seed + 31);
  const [ea, eb] = [x0 > VX ? L : x0, x1 < VX ? R : x1];
  const foot = J.edge(g, ea, eb, y, er, 'moss', [74, 50, 32]);
  for (let x = ea + 1; x < eb - 1; x += 1.6 + er() * 2) {
    const py = y + 3 + er() * 4;
    const h = 4 + er() * 6;
    curve(g, rgb(blend(MOSS[0], MOSS[2], er())), 0.9, x, py, x + (er() - 0.5) * 2, py + h * 0.6, x + (er() - 0.5) * 4, Math.min(py + h, foot(x) + 3));
  }
}
function pillar(g, pl, seed) {
  const pts = pillarPts(pl, seed);
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const r = seeded(seed + 5);
  const paint = (c) => pillarPaint(c, x0, x1, pl.y, seed);
  layerShade(g, pts, pl.y, x0, x1);
  seenSide(g, pts, x0, x1, pl.y, TRENCH + 2, paint);
  onPlane(g, -DZ, () => {
    g.save();
    path(g, pts);
    g.clip();
    paint(g);
    g.restore();
  });
  // Ken's Rise's own turf on top (Larchfall's painter at this spot in Larchfall), its near edge on the front's top edge.
  {
    const run = larchRun(x0 - 12, x1 + 12, pl.y);
    const top = topQuad(x0, x1, pl.y);
    const dy = pr(x0, pl.y, -DZ)[1] - pl.y;
    g.save();
    path(g, [[top[0][0], top[0][1] - 26], [top[1][0], top[1][1] - 26], top[2], top[3]]);
    g.clip();
    g.translate(-RISE_DX, RISE_DY - TF + dy);
    groundTop(g, run, run.a, run.b, () => false, []);
    g.restore();
  }
  // Ferns and low bushes along its back edge, the jungle taking it back (Rootwater's hedge, smaller).
  onPlane(g, DZ - 3, () => {
    for (let x = x0 + 8 + r() * 6; x < x1 - 6; x += 13 + r() * 12) {
      if (r() < 0.55) J.fern(g, x, pl.y + 1, 11 + r() * 8, r);
      else J.bush(g, x, pl.y + 2, 10 + r() * 7, r);
    }
  });
}

// ---------- The kapok's stump (the middle of the third row) ----------
// A round trunk felled flat: the cut top an ellipse seen from above (its middle line is where you stand, its ends the floor's ends), the
// trunk a lit cylinder under it, bark ridges bending round it, buttress fins flaring to the trench.
function stump(g, pl, seed) {
  const r = seeded(seed);
  const cx = pl.x + pl.w / 2;
  const rx = pl.w / 2;
  const N = 28;
  // A point on the cylinder at angle t (0 the right end, PI/2 the front) and height y.
  const P = (t, y, k = 1) => pr(cx + rx * k * Math.cos(t), y, -DZ * k * Math.sin(t));
  const front = (y, k = 1) => Array.from({ length: N + 1 }, (_, i) => P((i / N) * PI, y, k));
  const ring = (y, k = 1) => Array.from({ length: 2 * N }, (_, i) => P((i / N) * PI, y, k));
  // Its sides wander and flare into buttresses as they go down (Nov 25: a straight drum), five ridges round it, always its own width at the top.
  const K = (t, y) => 1 + 0.02 * Math.sin(y / 17 + Math.cos(t) * 2) * smooth(pl.y + 4, pl.y + 24, y) + smooth(pl.y + 20, pl.y + 170, y) ** 1.7 * (0.1 + 0.16 * Math.max(0, Math.cos(5 * t + 0.6)));
  const B = (t, y) => P(t, y, K(t, y));
  const YS = Array.from({ length: 22 }, (_, i) => mix(pl.y, TRENCH + 2, i / 21));
  // Buttress fins behind the trunk, flaring out to each side, each a lit and a shaded face.
  // Sized to the stump's height: the arena's middle one stands about 230 tall; the film's low one (WEST) gets low fins.
  const fk = Math.min(1, (TRENCH - pl.y) / 230);
  onPlane(g, 0, () => {
    for (const [d, reach0, h0] of [[-1, 60, 120], [1, 76, 130], [-1, 30, 80], [1, 42, 90]]) {
      const [reach, h] = [reach0 * Math.max(0.45, fk), h0 * fk];
      const fx = cx + d * rx * 0.55;
      const crest = Array.from({ length: 9 }, (_, i) => [mix(fx, cx + d * (rx + reach), i / 8), mix(TRENCH - h, TRENCH + 2, (i / 8) ** 0.55)]);
      shape(g, [[fx, TRENCH - h - 10], ...crest, [fx, TRENCH + 2]], rgb(d > 0 ? BARK[2] : BARK[0]));
      shape(g, [[fx, TRENCH - h - 10], ...crest.slice(0, 5), [fx, TRENCH - h * 0.3]], rgb(d > 0 ? BARK[3] : BARK[1], 0.35));
      seg(g, rgb(d > 0 ? BARK[3] : BARK[2], 0.6), 1.2, crest);
    }
  });
  // The trunk: from its two ends at the top down to the trench, its front curving round.
  const body = [...YS.map((y) => B(0, y)), ...YS.slice().reverse().map((y) => B(PI, y)), ...front(pl.y).slice(1, -1).reverse()];
  g.save();
  g.translate(-3, 2);
  g.lineJoin = 'round';
  for (const [lw, a] of [[24, 0.14], [13, 0.2], [6, 0.28]]) {
    g.strokeStyle = `rgba(4,6,10,${a})`;
    g.lineWidth = lw;
    path(g, body);
    g.stroke();
  }
  g.restore();
  const L = P(PI, pl.y)[0];
  const R = P(0, pl.y)[0];
  shape(g, body, rgb(blend(BARK[1], [118, 110, 98], 0.4)));
  g.save();
  path(g, body);
  g.clip();
  // Kapok bark (Nov 25: even stripes read as a barrel): smooth grey-brown plates in a few big shapes, a handful of long fissures that
  // wander and stop, bending round the cylinder, the bark's lenticels in short rows across.
  for (let k = 0; k < 7; k++) {
    const t0 = PI * (0.1 + r() * 0.8);
    const y0 = pl.y + 8 + r() * 30;
    const y1 = mix(y0 + 60, TRENCH, r());
    const a = [];
    const z = [];
    const w = 0.07 + r() * 0.09;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const tt = t0 + Math.sin(u * 4 + k) * 0.03;
      a.push(B(tt - w * Math.sin(u * PI), mix(y0, y1, u)));
      z.push(B(tt + w * Math.sin(u * PI), mix(y0, y1, u)));
    }
    shape(g, [...a, ...z.reverse()], rgb(blend(BARK[2], [156, 148, 132], 0.3 + r() * 0.25), 0.34));
  }
  for (let k = 0; k < 11; k++) {
    let t = PI * (0.06 + r() * 0.88);
    const y0 = pl.y + 6 + r() * 60;
    const y1 = Math.min(TRENCH, y0 + 50 + r() * 140);
    const line = [];
    for (let y = y0; y <= y1; y += 12) {
      line.push(B(t, y));
      t += (r() - 0.5) * 0.05;
    }
    const lit = clamp01(Math.cos(t) * 0.8 + 0.4);
    seg(g, `rgba(12,7,4,${(0.62 - lit * 0.25).toFixed(2)})`, 1.6 + r() * 1.4, line);
    seg(g, rgb(BARK[3], 0.15 + lit * 0.35), 0.8, line.map(([x, y]) => [x + 1.8, y]));
  }
  for (let k = 0; k < 40; k++) {
    const t = PI * (0.08 + r() * 0.84);
    const [lx, ly] = B(t, pl.y + 12 + r() * (TRENCH - pl.y - 30));
    const w = 1.5 + r() * 3 * Math.sin(t);
    seg(g, 'rgba(20,12,6,.35)', 0.8, [[lx - w, ly], [lx + w, ly]]);
  }
  // Each buttress: its right face lit, its left in shade, both starting from nothing up the trunk and opening as it swells.
  for (let n = 0; n < 4; n++) {
    const tc = (TAU * n - 0.6) / 5;
    if (tc < 0.05 || tc > PI - 0.05) continue;
    for (const [d, c] of [[-1, 'rgba(255,214,164,'], [1, 'rgba(10,7,5,']]) {
      for (const [w, al] of [[0.34, 0.1], [0.2, 0.14], [0.1, 0.14]]) {
        const ys = YS.filter((y) => y > pl.y + 34);
        const open = (y) => smooth(pl.y + 34, pl.y + 150, y);
        shape(g, [...ys.map((y) => B(tc, y)), ...ys.slice().reverse().map((y) => B(tc + d * w * open(y), y))], `${c}${d < 0 ? al * 0.7 : al * 1.3})`);
      }
    }
  }
  // The cylinder's light: dark on the far left, a broad lit band right of the middle, the rim dark again.
  g.fillStyle = hgrad(g, L, R, [[0, 'rgba(8,5,3,.7)'], [0.2, 'rgba(8,5,3,.3)'], [0.45, 'rgba(255,214,160,0)'], [0.68, 'rgba(255,214,160,.24)'], [0.86, 'rgba(255,214,160,.1)'], [1, 'rgba(8,5,3,.5)']]);
  g.fillRect(L - 60, pl.y - 20, R - L + 120, TRENCH - pl.y + 40);
  // Moss in long streaks down its shaded side (Rootwater's way).
  onPlane(g, -DZ, () => J.mossOn(g, cx - rx * 0.55, pl.y + 20, TRENCH, rx * 0.7, r));
  g.fillStyle = vgrad(g, pl.y + 80, TRENCH, [[0, 'rgba(6,8,6,0)'], [1, 'rgba(6,8,6,.6)']]);
  g.fillRect(L - 60, pl.y + 80, R - L + 120, TRENCH - pl.y);
  // The bark's thickness under the cut, seen at the front.
  seg(g, rgb(BARK[0]), 3, front(pl.y + 2.6));
  g.restore();
  // A climber grown up its lit side.
  onPlane(g, -DZ * 0.6, () => J.climber(g, cx + rx * 0.5, pl.y + 10, TRENCH - 10, rx * 0.5, r));
  // The cut top: the bark rim, the sapwood, the heartwood in rings round an off-centre heart, radial checks, the hinge strip he left
  // standing, his iron wedge in the crack. Back half darker.
  shape(g, ring(pl.y), rgb(BARK[1]));
  shape(g, ring(pl.y, 0.95), rgb(blend(WOOD.cut, WOOD.pale, 0.4)));
  shape(g, ring(pl.y, 0.86), rgb(WOOD.cut));
  g.save();
  path(g, ring(pl.y, 0.86));
  g.clip();
  const [hx, hy] = pr(cx - 8, pl.y, 2);
  const [, ry0] = P(-PI / 2, pl.y);
  const [, ry1] = P(PI / 2, pl.y);
  const ry = (ry1 - ry0) / 2;
  for (let k = 1; k <= 11; k++) {
    g.strokeStyle = k % 3 ? 'rgba(130,86,44,.32)' : 'rgba(96,60,28,.5)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(hx, hy, (rx * 0.86 * k) / 11.5, (ry * 0.86 * k) / 11.5, 0, 0, TAU);
    g.stroke();
  }
  ell(g, rgb(WOOD.lite), hx, hy, 3, 1.1);
  for (let k = 0; k < 7; k++) {
    const t = (k / 7) * TAU + r() * 0.4;
    const [ex, ey] = P(t, pl.y, 0.9);
    seg(g, 'rgba(70,40,18,.5)', 0.8, [[mix(hx, ex, 0.15 + r() * 0.2), mix(hy, ey, 0.15)], [mix(hx, ex, 0.5 + r() * 0.3), mix(hy, ey, 0.6)]]);
  }
  g.fillStyle = vgrad(g, ry0, ry1, [[0, 'rgba(20,12,6,.3)'], [0.5, 'rgba(20,12,6,0)'], [1, 'rgba(255,236,190,.14)']]);
  g.fillRect(cx - rx, ry0 - 2, rx * 2, ry1 - ry0 + 4);
  // The crack and the wedge.
  seg(g, 'rgba(40,24,10,.85)', 1.3, [[hx, hy], [hx - 22, hy + 3], [hx - 44, hy + ry * 0.85]]);
  const [wx, wy] = pr(cx - 36, pl.y, -6);
  shape(g, [[wx - 3, wy], [wx + 3, wy], [wx + 1.5, wy - 6], [wx - 1.5, wy - 6]], '#4a4c50');
  seg(g, 'rgba(220,226,230,.6)', 0.6, [[wx - 1.2, wy - 5.6], [wx + 1.2, wy - 5.6]]);
  g.restore();
  // The hinge: a splintered strip standing proud across the top.
  {
    const [h0x, h0y] = pr(cx + 22, pl.y, -DZ * 0.8);
    const [h1x, h1y] = pr(cx + 34, pl.y, DZ * 0.8);
    shape(g, [[h0x, h0y], [h1x, h1y], [h1x + 4, h1y - 3], [h0x + 4, h0y - 3]], rgb(WOOD.pale));
    seg(g, 'rgba(255,244,214,.6)', 0.8, [[h0x + 4, h0y - 3], [h1x + 4, h1y - 3]]);
    for (let k = 0; k < 6; k++) seg(g, rgb(WOOD.lite), 0.8, [[mix(h0x, h1x, k / 6) + 3, mix(h0y, h1y, k / 6) - 3], [mix(h0x, h1x, k / 6) + 4, mix(h0y, h1y, k / 6) - 6 - r() * 3]]);
  }
  // The front rim, the brightest line on screen.
  seg(g, 'rgba(255,240,206,.75)', 1.1, front(pl.y - 0.2).slice(2, -2));
}

// ---------- Timber: the pole stages (second row) and the hunting stands (top row) ----------
// A pole post from y to the trench at depth z: lit on its right, lashings at its joints.
function pole(g, x, y, z, w, foot = TRENCH) {
  const [sx, sy] = pr(x, y, z);
  const s = sOf(z);
  logV(g, sx - (w * s) / 2, sy, pr(0, foot, z)[1], w * s);
}
function lash(g, x, y, z, w = 6) {
  const [sx, sy] = pr(x, y, z);
  for (let k = 0; k < 3; k++) seg(g, '#c8b48a', 1, [[sx - w * 0.6, sy - 2 + k * 1.8], [sx + w * 0.6, sy - 1 + k * 1.8]]);
  seg(g, 'rgba(20,12,6,.6)', 0.6, [[sx - w * 0.6, sy + 3.6], [sx + w * 0.6, sy + 4.4]]);
}
// A deck's top (kenrise.js `deckTop`): boards along x in six courses back to front, butt joints staggered, each board its own weathered
// tone with grain and now and then a knot, a lit back edge and a dark gap in front, nail pairs over the joists; worn paler down the middle.
function deckTop(g, x0, x1, y, seed) {
  const r = seeded(seed + 7);
  const xa0 = x0 - 3;
  const xb0 = x1 + 3;
  const n = 6;
  const bw = (2 * DZ) / n;
  const q = topQuad(xa0, xb0, y);
  shape(g, q, '#24180f');
  for (let i = 0; i < n; i++) {
    const za = DZ - i * bw - 0.4;
    const zb = za - bw + 1.1;
    let xa = xa0 + (i % 2 ? 0 : -r() * 40);
    while (xa < xb0) {
      const xb = Math.min(xb0, xa + 40 + r() * 60);
      const a = Math.max(xa0, xa);
      const c = 112 + r() * 26;
      const board = [pr(a, y, za), pr(xb, y, za), pr(xb, y, zb), pr(a, y, zb)];
      shape(g, board, `rgb(${Math.round(c + 8)},${Math.round(c - 10)},${Math.round(c - 36)})`);
      g.save();
      path(g, board);
      g.clip();
      for (let k = 0; k < 3; k++) {
        const zg = mix(zb, za, 0.2 + r() * 0.6);
        const xs = a + r() * 10;
        seg(g, 'rgba(50,30,14,.32)', 0.5, [pr(xs, y, zg), pr(mix(xs, xb, 0.5), y, zg + (r() - 0.5) * 1.2), pr(xb - r() * 8, y, zg)]);
      }
      if (r() < 0.25) ell(g, 'rgba(50,30,14,.45)', ...pr(mix(a, xb, 0.3 + r() * 0.4), y, (za + zb) / 2), 2.2, 0.9);
      // Moss creeping in at the back courses, in the damp.
      if (i < 2 && r() < 0.4) ell(g, rgb(MOSS[0], 0.5), ...pr(mix(a, xb, r()), y, za - 0.8), 4 + r() * 6, 0.8);
      seg(g, 'rgba(255,232,190,.32)', 0.7, [pr(a, y, za - 0.3), pr(xb, y, za - 0.3)]);
      g.restore();
      for (let jx = Math.ceil(a / 22) * 22 + 4; jx < xb - 2; jx += 22) for (const zz of [za - bw * 0.3, zb + bw * 0.3]) ell(g, '#2e2622', ...pr(jx, y, zz), 0.7, 0.5);
      if (xb < xb0) seg(g, 'rgba(20,12,6,.8)', 0.7, [pr(xb, y, za), pr(xb, y, zb)]);
      xa = xb;
    }
  }
  g.save();
  path(g, q);
  g.clip();
  g.fillStyle = vgrad(g, q[0][1], q[2][1], [[0, 'rgba(20,12,30,.22)'], [0.4, 'rgba(255,236,200,.06)'], [0.55, 'rgba(255,236,200,.1)'], [1, 'rgba(20,12,30,.08)']]);
  g.fillRect(q[3][0], q[0][1], q[2][0] - q[3][0], q[2][1] - q[0][1]);
  g.restore();
}
// The deck's slab: the end facing the middle (the boards' ends in a row), the header under the fascia with its joist ends, the fascia
// with the light along its top (kenrise.js `deckFront`).
function deckFront(g, x0, x1, y) {
  const r = seeded(x0 * 3 + y);
  const pts = [[x0 - 3, y], [x1 + 3, y], [x1 + 3, y + 8], [x0 - 3, y + 8]];
  for (const f of prism(pts, -DZ, DZ).sides) {
    if (!f.seen || f.ny < -0.6 || Math.abs(f.nx) < 0.5) continue;
    shape(g, f.quad, '#3e2a1c');
    shape(g, f.quad, `rgba(255,214,170,${(sunOn(f.nx, 0) * 0.22).toFixed(2)})`);
    for (let k = 1; k < 6; k++) seg(g, 'rgba(14,8,4,.7)', 0.6, [pr(f.a[0], y, mix(-DZ, DZ, k / 6)), pr(f.a[0], y + 8, mix(-DZ, DZ, k / 6))]);
    seg(g, 'rgba(255,232,190,.35)', 0.7, [pr(f.a[0], y + 0.4, -DZ), pr(f.a[0], y + 0.4, DZ)]);
  }
  const [hx0, hy] = pr(x0 - 1, y + 8, ZF + 2);
  const [hx1] = pr(x1 + 1, y + 8, ZF + 2);
  plank(g, hx0, hy, hx1 - hx0, 6, rgb(WOOD.dark));
  for (let bx = hx0 + 8; bx < hx1 - 4; bx += 22) {
    ell(g, rgb(blend(WOOD.lite, WOOD.cut, 0.3)), bx, hy + 3, 2.2, 2.2);
    ell(g, 'rgba(60,36,18,.6)', bx, hy + 3, 0.8, 0.8);
  }
  const [cx0, cy0] = pr(x0 - 3, y, -DZ);
  const [cx1, cy1] = pr(x1 + 3, y + 8, -DZ);
  plank(g, cx0, cy0, cx1 - cx0, cy1 - cy0, rgb(WOOD.mid));
  for (let bx = cx0 + 10 + r() * 10; bx < cx1 - 6; bx += 18 + r() * 14) seg(g, 'rgba(20,12,6,.5)', 0.6, [[bx, cy0 + 1], [bx, cy1 - 1]]);
  for (let bx = cx0 + 5; bx < cx1 - 3; bx += 16) for (const dy of [2.2, cy1 - cy0 - 2.2]) ell(g, '#2a2420', bx, cy0 + dy, 0.8, 0.8);
  seg(g, 'rgba(255,236,200,.75)', 1.2, [[cx0, cy0 + 0.4], [cx1, cy0 + 0.4]]);
}
// A pole stage (second row): four legs, X braces at the back, a pole top, lashings; one dries a hide, one fish.
function stage(g, pl, seed, kind) {
  const r = seeded(seed);
  const xs = [pl.x + 7, pl.x + pl.w - 7];
  // The back legs, the back brace, then what hangs at the back.
  for (const x of xs) pole(g, x, pl.y, ZB, 6);
  const [b0, b1] = [pr(xs[0], pl.y + 14, ZB), pr(xs[1], TRENCH - 30, ZB)];
  beam(g, b0[0], b0[1], b1[0], b1[1], 3.4, rgb(WOOD.mid));
  const [c0, c1] = [pr(xs[1], pl.y + 14, ZB), pr(xs[0], TRENCH - 30, ZB)];
  beam(g, c0[0], c0[1], c1[0], c1[1], 3.4, rgb(WOOD.mid));
  if (kind === 'hide') {
    // A hide laced into a pole frame under the deck's back.
    const [fx0, fy0] = pr(pl.x + 14, pl.y + 16, ZB - 2);
    const [fx1, fy1] = pr(pl.x + pl.w - 14, pl.y + 60, ZB - 2);
    seg(g, rgb(WOOD.mid), 2.4, [[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1], [fx0, fy0]]);
    const hide = [[fx0 + 6, fy0 + 4], [fx1 - 8, fy0 + 3], [fx1 - 4, (fy0 + fy1) / 2], [fx1 - 9, fy1 - 4], [(fx0 + fx1) / 2, fy1 - 2], [fx0 + 7, fy1 - 5], [fx0 + 3, (fy0 + fy1) / 2]];
    // A hide stretched in the frame: darker at its ragged edge, paler where it's scraped, the hair's grain down it.
    shape(g, hide, '#6e5238');
    const inner = hide.map(([hx, hy]) => [hx + (hx - (fx0 + fx1) / 2) * -0.14, hy + (hy - (fy0 + fy1) / 2) * -0.16]);
    shape(g, inner, vgrad(g, fy0, fy1, [[0, '#b08c60'], [0.6, '#96744e'], [1, '#7a5c3e']]));
    for (let k = 0; k < 14; k++) {
      const hx = mix(fx0 + 10, fx1 - 10, r());
      const hy = mix(fy0 + 8, fy1 - 14, r());
      seg(g, 'rgba(70,46,26,.35)', 0.6, [[hx, hy], [hx + 0.6, hy + 4 + r() * 4]]);
    }
    seg(g, 'rgba(255,236,200,.3)', 0.7, inner.slice(0, 3));
    for (const [hx, hy] of hide) seg(g, '#c8b48a', 0.6, [[hx, hy], [hx + Math.sign(hx - (fx0 + fx1) / 2) * 5, hy + Math.sign(hy - (fy0 + fy1) / 2) * 4]]);
  } else {
    // Fish split and hung on a rail under the deck's back.
    const [ax, ay] = pr(pl.x + 10, pl.y + 18, ZB - 2);
    const [bx] = pr(pl.x + pl.w - 10, pl.y + 18, ZB - 2);
    seg(g, rgb(WOOD.mid), 2, [[ax, ay], [bx, ay]]);
    for (let x = ax + 6; x < bx - 4; x += 9) {
      seg(g, '#c8b48a', 0.6, [[x, ay], [x, ay + 3]]);
      shape(g, [[x - 2.6, ay + 3], [x + 2.6, ay + 3], [x + 2, ay + 18 + r() * 4], [x, ay + 22 + r() * 3], [x - 2, ay + 18]], rgb(blend([150, 92, 52], [200, 140, 90], r())));
      seg(g, 'rgba(255,236,200,.4)', 0.6, [[x + 1.2, ay + 4], [x + 1, ay + 17]]);
    }
  }
  // The front legs, their knee braces, the deck.
  for (const x of xs) pole(g, x, pl.y, ZF, 7);
  for (const [x, d] of [[xs[0], 1], [xs[1], -1]]) {
    const [k0, k1] = [pr(x, pl.y + 36, ZF), pr(x + d * 26, pl.y + 9, ZF)];
    beam(g, k0[0], k0[1], k1[0], k1[1], 3, rgb(WOOD.lite));
  }
  deckTop(g, pl.x, pl.x + pl.w, pl.y, seed + 3);
  deckFront(g, pl.x, pl.x + pl.w, pl.y);
  for (const x of xs) {
    lash(g, x, pl.y + 10, ZF, 8);
    lash(g, x, pl.y + 36, ZF, 7);
  }
}
// A hunting stand (top row): four tall posts to the trench in two tiers of X braces, the deck, a rail and a woven blind at the back, a
// ladder down one side, hides over the rail, a lantern hung under the front. `decoy`: the frame his decoy sits on (perch.js dresses it).
export const LANTERNS = [];
function stand(g, pl, seed, o) {
  const r = seeded(seed);
  const xs = [pl.x + 7, pl.x + pl.w - 7];
  const mid = (pl.y + TRENCH) / 2;
  for (const x of xs) pole(g, x, pl.y, ZB, 8);
  for (const [ya, yb] of [[pl.y + 18, mid], [mid, TRENCH - 20]]) {
    for (const [xa, xb] of [[xs[0], xs[1]], [xs[1], xs[0]]]) {
      const [a0, a1] = pr(xa, ya, ZB);
      const [b0, b1] = pr(xb, yb, ZB);
      beam(g, a0, a1, b0, b1, 3.6, rgb(WOOD.mid));
    }
    const [h0, h1] = pr(xs[0], yb, ZB);
    const [h2] = pr(xs[1], yb, ZB);
    beam(g, h0, h1, h2, h1, 3.4, rgb(WOOD.mid));
  }
  // The blind: a rail at the back, a screen of woven sticks over it with leafy branches stuck in.
  const by = pl.y - 40;
  onPlane(g, DZ - 2, () => {
    for (const x of [pl.x + 4, pl.x + pl.w / 2, pl.x + pl.w - 4]) logV(g, x - 2.5, by - 4, pl.y, 5);
    g.save();
    g.beginPath();
    g.rect(pl.x, by, pl.w, pl.y - by - 12);
    g.clip();
    g.fillStyle = rgb(blend(WOOD.dark, LEAF.deep, 0.3));
    g.fillRect(pl.x, by, pl.w, 40);
    for (let k = 0; k < 7; k++) {
      const yy = by + 3 + k * 5;
      seg(g, rgb(blend(WOOD.mid, WOOD.lite, (k % 2) * 0.5)), 2.2, Array.from({ length: Math.ceil(pl.w / 8) + 1 }, (_, i) => [pl.x + i * 8, yy + ((i + k) % 2 ? 1.4 : -1.4)]));
    }
    g.restore();
    for (let k = 0; k < 9; k++) J.leafCluster(g, pl.x + r() * pl.w, by + 2 + r() * 14, 14 + r() * 8, r);
    logH(g, pl.x - 2, pl.x + pl.w + 2, pl.y - 14, 2.6, r, false);
  });
  // A hide over the rail at one end.
  const [hx, hy] = pr(o.hideAt ?? pl.x + 20, pl.y - 14, DZ - 3);
  shape(g, [[hx - 10, hy - 1], [hx + 12, hy - 2], [hx + 13, hy + 16], [hx + 6, hy + 24], [hx - 2, hy + 20], [hx - 11, hy + 14]], '#7a5a3c');
  seg(g, 'rgba(255,226,180,.25)', 1, [[hx - 8, hy], [hx + 10, hy - 1]]);
  // The decoy's frame: a stake and a crossbar, a stool by it (perch.js sits the decoy on it and blows it apart).
  if (o.decoy) {
    const [dx, dy] = pr(o.decoy, pl.y, 6);
    logV(g, dx - 2, dy - 46, dy, 4, 3);
    beam(g, dx - 12, dy - 34, dx + 12, dy - 36, 3, rgb(WOOD.mid));
    plank(g, dx - 9, dy - 12, 18, 3.5, rgb(WOOD.mid));
    logV(g, dx - 8, dy - 9, dy, 3);
    logV(g, dx + 5, dy - 9, dy, 3);
  }
  for (const x of xs) pole(g, x, pl.y, ZF, 9);
  deckTop(g, pl.x, pl.x + pl.w, pl.y, seed + 5);
  deckFront(g, pl.x, pl.x + pl.w, pl.y);
  for (const x of xs) {
    lash(g, x, pl.y + 10, ZF, 9);
    lash(g, x, mid, ZF, 8);
  }
  // The ladder down the outer side, to the stage under it.
  const lx = o.ladder;
  const foot = o.ladderTo;
  onPlane(g, -4, () => {
    for (const d of [-5, 5]) logV(g, lx + d - 1.5, pl.y - 2, foot, 3);
    for (let y = pl.y + 8; y < foot - 4; y += 12) plank(g, lx - 6, y, 12, 2.2, rgb(WOOD.lite));
  });
  // A lantern hung under the deck's front at the inner end.
  const [ax, ay] = pr(o.lantern, pl.y + 30, ZF - 2);
  seg(g, '#2a2624', 0.8, [[ax, ay - 30], [ax, ay - 18]]);
  lantern(g, ax + 12, ay, true);
  LANTERNS.push([ax + 12, ay]);
}

// ---------- The trench: Emman's croc wallow ----------
// Dec 9 (Adrian: "lots of crocs below the battle area... they will eat you"; his pick, black mud and shallow water): the stakes are gone.
// The trench is a wallow the whole way, from where it now ends far on the left to past the right bluff: water along the far wall's foot
// and the near edge, a pool where each croc lies, a mud spine down the middle (the way you run in his entrance), belly slides worn from
// it into the water with claw prints beside them, scum and leaves on the water, sedge at its edges, logs half sunk, old bones. Mine, unseen.
const MUDC = { wet: [54, 42, 30], mud: [94, 74, 52], clay: [136, 106, 72], dry: [164, 134, 94], leaf: [[132, 92, 44], [160, 120, 56], [110, 76, 40], [90, 104, 46], [178, 140, 66]] };
const WAL = { wet: [30, 25, 19], mud: [48, 39, 28], slick: [70, 58, 42], water: [33, 37, 25] };
// His crocs under the arena, lying in their pools (pitcroc.js): [x of the head, z, facing]. `watch`: awake, his head turning to whoever
// is on the bottom row near him; the rest asleep. In front of the bottom row, or behind it, cut by the blocks in front (`behindFronts`).
export const PIT_CROCS = [
  { x: 40, z: -34, f: 1, ph: 0 },
  { x: 262, z: 64, f: -1, ph: 2300, watch: true },
  { x: 430, z: -38, f: 1, ph: 4100, watch: true },
  { x: 700, z: 84, f: 1, ph: 900 },
  { x: 610, z: -30, f: -1, ph: 5200 },
  { x: 960, z: -36, f: -1, ph: 3300, watch: true },
];
// The west stretch's, Emman's entrance's (Dec 10, "The Wallow" redone; perch.js runs the ones with `chase`): 1 the one waiting by the
// chute's mouth, who goes for you as you land and runs you down; 2 the one in the near water that lunges as you pass; 3 the far one
// that lunges at the egrets. The rest lie there; the chute's bones lift their heads (perch.js).
export const WEST_CROCS = [
  { x: -1318, z: 26, f: 1, ph: 0, chase: 1 },
  { x: -1040, z: -36, f: 1, ph: 800, chase: 2 },
  { x: -880, z: 96, f: 1, ph: 2600, chase: 3 },
  { x: -1210, z: 118, f: -1, ph: 1400 },
  { x: -560, z: -40, f: -1, ph: 3100 },
  { x: -420, z: 90, f: 1, ph: 5600 },
];
// An outline lying on the floor round (x, z): w wide, d deep (world), wobbling.
function blob(x, z, w, d, r, n = 14) {
  const ph = r() * TAU;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    const k = 0.78 + 0.22 * Math.sin(a * 3 + ph) + (r() - 0.5) * 0.12;
    return pr(x + Math.cos(a) * w * 0.5 * k, TRENCH, z + Math.sin(a) * d * 0.5 * k);
  });
}
// A sheet of the wallow's water: a ring of slick mud round it, the water thick and dark, the canopy's light lying in it toward its far edge,
// scum and a leaf or two on it, its near lip a dark line.
function pool(g, x, z, w, d, r) {
  const P = blob(x, z, w, d, r, 18);
  const ys = P.map((p) => p[1]);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const cx = P.reduce((a, p) => a + p[0], 0) / P.length;
  const cy = P.reduce((a, p) => a + p[1], 0) / P.length;
  shape(g, P.map(([px, py]) => [cx + (px - cx) * 1.14, cy + (py - cy) * 1.34]), rgb(WAL.slick, 0.45));
  shape(g, P.map(([px, py]) => [cx + (px - cx) * 1.05, cy + (py - cy) * 1.12]), rgb(WAL.wet, 0.8));
  shape(g, P, rgb(WAL.water));
  g.save();
  path(g, P);
  g.clip();
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(150,162,118,.42)'], [0.45, 'rgba(104,116,84,.16)'], [1, 'rgba(10,12,8,0)']]);
  g.fillRect(cx - w * 1.5, y0 - 1, w * 3, y1 - y0 + 2);
  const s = sOf(z);
  for (let k = 0; k < 3 + w / 40; k++) {
    const sx = mix(cx - w * 0.4, cx + w * 0.4, r());
    const sy = mix(y0, y1, r());
    if (r() < 0.6) ell(g, 'rgba(96,108,58,.35)', sx, sy, (8 + r() * 22) * s, (0.8 + r()) * s);
    else ell(g, rgb(MUDC.leaf[Math.floor(r() * 5)], 0.8), sx, sy, 2.6 * s, 1 * s, r() * 3);
  }
  ell(g, 'rgba(220,226,196,.18)', cx + w * 0.15, y0 + (y1 - y0) * 0.3, w * 0.18, 0.7);
  g.restore();
  seg(g, 'rgba(6,5,3,.5)', 0.9, P.slice(0, P.length / 2 + 1));
}
// Sedge and reeds at a water's edge, stood up off the floor: [x, z], n blades.
function sedge(g, x, z, n, r) {
  const [bx, by] = pr(x, TRENCH, z);
  const s = sOf(z);
  for (let k = 0; k < n; k++) {
    const dx = (r() - 0.5) * 22 * s;
    const h = (10 + r() * 20) * s;
    const bend = (r() - 0.4) * 7 * s;
    seg(g, r() < 0.5 ? rgb([74, 96, 44]) : rgb([104, 118, 56]), 1.1 * s, [[bx + dx, by], [bx + dx + bend * 0.4, by - h * 0.6], [bx + dx + bend, by - h]]);
    if (r() < 0.12) ell(g, rgb([78, 52, 30]), bx + dx + bend, by - h + 3 * s, 1.4 * s, 3.4 * s);
  }
}
function trenchFloor(g) {
  const r = seeded(9091);
  const L = LEFT - 900;
  const R = 2400;
  const more = (LIP_R - LEFT) / (LIP_R - LIP_L);
  const q = [pr(L, TRENCH, FAR), pr(R, TRENCH, FAR), pr(R, TRENCH, NEAR), pr(L, TRENCH, NEAR)];
  // Black and wet at the far wall's foot and the near edge, a slick spine of mud down the middle.
  g.fillStyle = vgrad(g, q[0][1], q[3][1], [[0, rgb(WAL.wet)], [0.28, rgb(WAL.mud)], [0.62, rgb(blend(WAL.mud, WAL.slick, 0.55))], [0.86, rgb(WAL.mud)], [1, rgb(WAL.wet)]]);
  path(g, q);
  g.fill();
  g.save();
  path(g, q);
  g.clip();
  // Big shapes: long slick and wetter patches lying along it, flattened by the view.
  for (let k = 0; k < 46 * more; k++) {
    const z = mix(FAR - 10, NEAR + 6, r());
    const x = mix(LEFT - 200, 1900, r());
    const w = 90 + r() * 280;
    const slick = r() < 0.5;
    shape(g, blob(x, z, w, 14 + r() * 26, r, 16), rgb(slick ? blend(WAL.slick, MUDC.mud, r() * 0.5) : WAL.wet, slick ? 0.5 : 0.6));
  }
  // Moss and green slime where it stays damp.
  for (let k = 0; k < 18 * more; k++) {
    const z = mix(FAR - 20, NEAR + 20, r() ** 0.7);
    const x = mix(LEFT - 200, 1900, r());
    const w = 40 + r() * 120;
    shape(g, blob(x, z, w, 10 + r() * 16, r, 14), rgb(blend(MOSS[0], WAL.mud, 0.5), 0.5));
  }
  // The water: along the far wall's foot, along the near edge, and under each croc.
  for (let x = LEFT - 300; x < 1800; x += 110 + r() * 150) pool(g, x, FAR - 14 - r() * 16, 200 + r() * 180, 24 + r() * 16, r);
  for (let x = LEFT - 300; x < 1800; x += 130 + r() * 170) pool(g, x, NEAR + 6 + r() * 10, 220 + r() * 200, 20 + r() * 10, r);
  for (const c of [...PIT_CROCS, ...WEST_CROCS]) if (!c.spine) pool(g, c.x - c.f * 70, c.z, 300, 36, r);
  // Belly slides worn down from the spine into the water, claw prints either side of each.
  for (let k = 0; k < 26 * more; k++) {
    const x = mix(LEFT + 60, 1500, r());
    const far = r() < 0.55;
    const z0 = mix(-10, 20, r());
    const z1 = far ? FAR - 24 : NEAR + 16;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      pts.push(pr(x + Math.sin(u * 3 + k) * 10, TRENCH, mix(z0, z1, u)));
    }
    const s = sOf(z0);
    seg(g, rgb(WAL.wet, 0.55), 9 * s, pts);
    seg(g, rgb(WAL.slick, 0.35), 2 * s, pts.map(([px, py]) => [px - 3 * s, py - 0.5]));
    for (let i = 1; i < 8; i += 1) {
      const [px, py] = pts[i];
      for (const d of [-1, 1]) ell(g, 'rgba(14,10,6,.5)', px + d * 7 * s, py + (i % 2) * 1.2, 1.4 * s, 0.5 * s);
    }
  }
  // Leaf litter, twigs and stones on the mud.
  for (let k = 0; k < 600 * more; k++) {
    const z = mix(FAR - 10, NEAR, r());
    const [px, py] = pr(mix(LEFT - 200, 1900, r()), TRENCH, z);
    const s = sOf(z);
    const t = r();
    if (t < 0.6) ell(g, rgb(MUDC.leaf[Math.floor(r() * 5)], 0.75), px, py, (2.6 + r() * 2) * s, 1 * s, r() * 3);
    else if (t < 0.8) seg(g, rgb(WOOD.mid, 0.6), 0.8 * s, [[px, py], [px + (3 + r() * 6) * s, py + (r() - 0.5) * 1.4]]);
    else {
      const w = (2 + r() * 3.5) * s;
      ell(g, 'rgba(8,6,4,.4)', px + 0.8, py + 0.6, w * 1.1, w * 0.4);
      ell(g, rgb(blend(J.STONE[1], J.STONE[2], r())), px, py, w, w * 0.5);
      ell(g, 'rgba(230,226,210,.2)', px - w * 0.2, py - w * 0.2, w * 0.45, w * 0.18);
    }
  }
  // Roots snaking out across the floor from the far wall.
  for (let k = 0; k < 14 * more; k++) {
    const x = mix(LEFT, 1700, r());
    const list = [];
    let xx = x;
    for (let z = FAR - 4; z > FAR - 40 - r() * 60; z -= 10) {
      list.push(pr(xx, TRENCH, z));
      xx += (r() - 0.5) * 24;
    }
    seg(g, 'rgba(6,4,2,.45)', 3.2, list.map(([px, py]) => [px + 1, py + 1.2]));
    seg(g, rgb(BARK[1]), 2.4, list);
    seg(g, rgb(BARK[3], 0.4), 0.7, list.map(([px, py]) => [px, py - 0.7]));
  }
  // Old bones on the mud: a deer's skull, ribs, a long bone (no gore, picked clean long ago).
  for (const [x, z] of [[-2200, 30], [-1450, -16], [-720, 40], [150, 30], [860, 20]]) {
    const [bx, by] = pr(x, TRENCH, z);
    const s = sOf(z);
    for (let k = 0; k < 5; k++) seg(g, '#c8bea4', 1.2 * s, [[bx + k * 4 * s, by], [bx + (k * 4 + 3) * s, by - (5 - Math.abs(k - 2)) * s], [bx + (k * 4 + 6) * s, by]]);
    seg(g, '#bab094', 1.3 * s, [[bx - 2 * s, by - 0.5], [bx + 24 * s, by - 0.5]]);
    ell(g, '#d2c8ae', bx - 8 * s, by - 2 * s, 4 * s, 2.6 * s);
    ell(g, '#2a2218', bx - 9.4 * s, by - 2.4 * s, 1 * s, 0.8 * s);
  }
  g.restore();
  // Sedge along the water's edges.
  for (let x = LEFT - 200; x < 1800; x += 40 + r() * 90) {
    if (r() < 0.5) sedge(g, x, FAR - 40 - r() * 14, 5 + Math.floor(r() * 7), r);
    if (r() < 0.35) sedge(g, x + 30, NEAR + 22 + r() * 8, 4 + Math.floor(r() * 6), r);
  }
  // Logs half sunk in the water, lit along their tops.
  for (const [x, z, len, a] of [[-2140, 150, 120, 0.12], [-1180, 160, 90, -0.1], [-600, -60, 80, 0.2], [330, 150, 100, 0.06], [1300, 140, 120, -0.08]]) {
    const [ax, ay] = pr(x, TRENCH, z);
    const [bx2, by2] = pr(x + Math.cos(a) * len, TRENCH, z - Math.sin(a) * len);
    const s = sOf(z);
    seg(g, 'rgba(8,6,4,.5)', 9 * s, [[ax + 1, ay + 2], [bx2 + 1, by2 + 2]]);
    seg(g, rgb([58, 42, 30]), 7 * s, [[ax, ay], [bx2, by2]]);
    seg(g, rgb([112, 88, 60], 0.55), 1.6 * s, [[ax, ay - 2.4 * s], [bx2, by2 - 2.4 * s]]);
    ell(g, rgb([132, 104, 70]), bx2, by2 - 0.6, 2.6 * s, 3.4 * s);
    ell(g, 'rgba(220,226,196,.2)', (ax + bx2) / 2, (ay + by2) / 2 + 3.6 * s, len * 0.3 * s, 0.8);
  }
  // Spoil heaped at the far wall's foot: mounds standing on the floor, lit on the sun's side, dark at the foot.
  for (let x = LEFT - 100; x < 1800; x += 60 + r() * 110) {
    const [px, py] = pr(x, TRENCH, FAR - 8);
    const w = 18 + r() * 30;
    const h = 6 + r() * 7;
    ell(g, 'rgba(8,5,3,.5)', px + 2, py + 0.5, w * 1.05, 2.6);
    g.beginPath();
    g.moveTo(px - w, py);
    g.bezierCurveTo(px - w * 0.6, py - h * 1.1, px + w * 0.3, py - h * 1.3, px + w, py);
    g.closePath();
    g.fillStyle = rgb(blend(EARTH.dark, EARTH.earth, r() * 0.6));
    g.fill();
    g.save();
    g.clip();
    ell(g, rgb(EARTH.clay, 0.45), px + w * 0.25, py - h * 0.7, w * 0.55, h * 0.45);
    g.fillStyle = 'rgba(8,5,3,.35)';
    g.fillRect(px - w, py - h * 0.3, w * 2, h);
    g.restore();
  }
}
// The west stretch's floors (Dec 9, Adrian: "some platforms before you reach the pit, so that you are kinda parkouring"): one of his
// crib banks, a drying stage, a felled stump: the way up out of the mud to the arena's left bank. Art only (the film's), not floors in
// the fight. Painted as the arena's own are, about XJ in true perspective and moved to their place, which keeps the lean there.
// Dec 10: only the stump the snapped tree's butt still rests on (`fallenTree`), the way up out of the mud.
export const WEST = [{ x: -80, y: 462, w: 50, kind: 'stump' }];
function westBlock(g, pl, seed) {
  const v = { ...pl, x: XJ - pl.w / 2 };
  g.save();
  g.translate(pl.x - v.x, 0);
  trueP = true;
  if (pl.kind === 'bank') bank(g, v, seed);
  else if (pl.kind === 'stage') stage(g, v, seed, 'fish');
  else stump(g, v, seed);
  trueP = false;
  g.restore();
}

// ---------- The far wall and the lips: dug earth in relief ----------
// Nov 25, second pass (Adrian: the far bank and the bluffs "feel like Minecraft", flat walls with ruler edges; "add more carvings, more
// natural, research dig sites"). A pit dug in jungle soil (excavation sections, road cuts in tropical laterite): a root mat under the turf
// that overhangs where the face below crumbled back; a thin dark humus, brown topsoil grading into thick red-orange subsoil mottled
// paler, grey clay at the wet foot; the face stepped back in a bench (diggers bench any cut deeper than a man); rills cut down it by rain,
// each with a fan of washed soil at its foot; scars where a slab slumped away; roots, stones and old burrows in it; scree banked all along
// the foot, so no wall meets the floor on a line, and the corners rounded, so no wall meets another on one. Each face is a relief: a grid
// pushed off its plane, every cell painted far first in its soil horizon and lit by where it faces (facing up, it takes litter or moss).
// Then the rim's shoulder (docs/2.5d.md "The edge"), roots, stones, burrows, mottles, seeps and plants on it. Every number mine, unseen.
const SUN3 = (() => {
  const v = [0.6, -0.62, -0.5];
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
})();
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const bump = (t) => (Math.abs(t) >= 1 ? 0 : 0.5 + 0.5 * Math.cos(PI * t));
const lerpTable = (T, h) => {
  if (h <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) if (h <= T[i][0]) return mix(T[i - 1][1], T[i][1], (h - T[i - 1][0]) / (T[i][0] - T[i - 1][0]));
  return T[T.length - 1][1];
};
// The soil's horizons by depth under the ground they were dug from.
const HOR = [[0, [44, 32, 22]], [7, [58, 42, 28]], [20, [96, 64, 40]], [48, [126, 76, 46]], [92, [150, 92, 52]], [150, [156, 118, 78]], [230, [124, 98, 72]], [330, [100, 86, 70]], [500, [80, 72, 62]]];
function soilAt(h) {
  if (h <= 0) return HOR[0][1];
  for (let i = 1; i < HOR.length; i++) if (h <= HOR[i][0]) return blend(HOR[i - 1][1], HOR[i][1], (h - HOR[i - 1][0]) / (HOR[i][0] - HOR[i - 1][0]));
  return HOR[HOR.length - 1][1];
}
// A cell's colour before light: its horizon, a paler or darker bed now and then (the rows follow the relief, so the beds do too).
function earthCol(c, hb = c.h) {
  let col = soilAt(hb);
  const bed = Math.floor(c.h / 11);
  if (c.h > 20) col = blend(col, hash(bed, 3) < 0.5 ? [200, 164, 116] : [40, 28, 20], 0.05 + hash(bed, 4) * 0.08);
  return rgb(col);
}
// What lies on a cell facing up (laid on its own soft layer): leaf litter, mud and moss low down in the wet.
const litterOn = (damp) => (c) => [damp(c) ? [90, 80, 50] : [112, 94, 58], smooth(0.3, 0.8, c.up) * 0.8];
// The light on a cell, as a factor to multiply: by where it faces, cool in the shade.
function shadeCol(lit) {
  const k = 0.52 + 0.58 * lit;
  const a = (1 - lit) * 0.24;
  return rgb([0.32, 0.42, 0.62].map((c) => Math.min(255, (k * (1 - a) + a * c) * 255)));
}
// The smooth light cut into a few painted tones with soft edges (Areas 1-4 paint in bands; a smooth gradient read out of focus).
function tones(c, n) {
  const cg = c.getContext('2d');
  const img = cg.getImageData?.(0, 0, c.width, c.height);
  if (!img?.data) return;
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const m = Math.max(d[i], d[i + 1], d[i + 2]) / 255;
    if (m < 0.02) continue;
    const t = m * n;
    const f = Math.floor(t);
    const k = (f + smooth(0.62, 0.9, t - f)) / n / m;
    for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * (0.35 + 0.65 * k));
  }
  cg.putImageData(img, 0, 0);
}
const CAM = [VX, VY, -FOC];
// The relief: `pt(u, h)` a world point; `out` the face's outward direction (toward the pit); `keep(u0, h0, u1, h1)` drops cells. Light is
// worked out per corner (normals averaged with the neighbours) and painted on its own low-res layer, scaled up smooth and multiplied over
// the colours, so the forms read round, never as tiles.
// Kept by `name` at its sharpness: Area 9 bakes the pit twice, and a re-bake at the same sharpness is free.
const RELIEFS = new Map();
function relief(g, name, pt, us, hs, out, colAt, keep, matAt) {
  const t = g.getTransform();
  const qs = Math.max(1, Math.hypot(t.a, t.b));
  const had = RELIEFS.get(name);
  if (had?.qs === qs) return void g.drawImage(had.R, had.x, had.y, had.R.width / qs, had.R.height / qs);
  const P = hs.map((h) => us.map((u) => pt(u, h)));
  const NI = us.length;
  const NJ = hs.length;
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const lit = [];
  const up = [];
  for (let j = 0; j < NJ; j++) {
    lit.push([]);
    up.push([]);
    for (let i = 0; i < NI; i++) {
      const du = sub(P[j][Math.min(NI - 1, i + 1)], P[j][Math.max(0, i - 1)]);
      const dv = sub(P[Math.min(NJ - 1, j + 1)][i], P[Math.max(0, j - 1)][i]);
      let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
      const l = Math.hypot(...n) || 1;
      n = n.map((v) => v / l);
      if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map((v) => -v);
      lit[j].push(Math.max(0, n[0] * SUN3[0] + n[1] * SUN3[1] + n[2] * SUN3[2]));
      up[j].push(-n[1]);
    }
  }
  const cells = [];
  let bx0 = Infinity;
  let by0 = Infinity;
  let bx1 = -Infinity;
  let by1 = -Infinity;
  for (let j = 0; j < NJ - 1; j++) {
    for (let i = 0; i < NI - 1; i++) {
      if (keep && !keep(us[i], hs[j], us[i + 1], hs[j + 1])) continue;
      const corners = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]];
      const q = corners.map((p) => pr(p[0], p[1], p[2]));
      if (Math.abs((q[2][0] - q[0][0]) * (q[3][1] - q[1][1]) - (q[2][1] - q[0][1]) * (q[3][0] - q[1][0])) < 1e-4) continue;
      for (const [x, y] of q) {
        bx0 = Math.min(bx0, x);
        by0 = Math.min(by0, y);
        bx1 = Math.max(bx1, x);
        by1 = Math.max(by1, y);
      }
      const m = [(corners[0][0] + corners[2][0]) / 2, (corners[0][1] + corners[2][1]) / 2, (corners[0][2] + corners[2][2]) / 2];
      cells.push({
        q,
        lit: (lit[j][i] + lit[j][i + 1] + lit[j + 1][i] + lit[j + 1][i + 1]) / 4,
        up: (up[j][i] + up[j][i + 1] + up[j + 1][i] + up[j + 1][i + 1]) / 4,
        u: (us[i] + us[i + 1]) / 2,
        h: (hs[j] + hs[j + 1]) / 2,
        d: Math.hypot(m[0] - CAM[0], m[1] - CAM[1], m[2] - CAM[2]),
      });
    }
  }
  if (!cells.length) return;
  cells.sort((p, q) => q.d - p.d);
  bx0 -= 4;
  by0 -= 4;
  const bw = bx1 - bx0 + 8;
  const bh = by1 - by0 + 8;
  const layer = (k) => {
    const c = canvas(Math.max(1, Math.ceil(bw * k)), Math.max(1, Math.ceil(bh * k)));
    const cg = c.getContext('2d');
    cg.setTransform(k, 0, 0, k, -bx0 * k, -by0 * k);
    cg.lineJoin = 'round';
    return [c, cg];
  };
  const [R, rg] = layer(qs);
  const LO = 0.3;
  const [S, sg] = layer(LO);
  const [M, mg] = matAt ? layer(LO) : [null, null];
  rg.lineWidth = 0.7;
  sg.lineWidth = 4;
  if (mg) mg.lineWidth = 4;
  for (const c of cells) {
    if (mg) {
      const [mc, ma] = matAt(c);
      path(mg, c.q);
      mg.fillStyle = mg.strokeStyle = rgb(mc, Math.max(0.001, ma));
      mg.fill();
      mg.stroke();
    }
    const col = colAt(c);
    path(rg, c.q);
    rg.fillStyle = rg.strokeStyle = col;
    rg.fill();
    rg.stroke();
    const sc = shadeCol(c.lit);
    path(sg, c.q);
    sg.fillStyle = sg.strokeStyle = sc;
    sg.fill();
    sg.stroke();
  }
  const T = canvas(R.width, R.height);
  const tg = T.getContext('2d');
  tg.imageSmoothingEnabled = true;
  tg.imageSmoothingQuality = 'high';
  rg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'source-over'], [S, 'multiply']]) {
    if (!L) continue;
    let src = L;
    if (L === S) {
      // The tones at half the sharpness: a quarter of the pixels, the edges a touch softer.
      src = canvas(Math.max(1, T.width >> 1), Math.max(1, T.height >> 1));
      const hg = src.getContext('2d', { willReadFrequently: true });
      hg.imageSmoothingQuality = 'high';
      hg.drawImage(S, 0, 0, src.width, src.height);
      tones(src, 9);
    }
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(src, 0, 0, T.width, T.height);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(R, 0, 0);
    rg.globalCompositeOperation = op;
    rg.drawImage(T, 0, 0);
  }
  RELIEFS.set(name, { qs, R, x: bx0, y: by0 });
  g.drawImage(R, bx0, by0, R.width / qs, R.height / qs);
}
// The rim's shoulder along a face's top (docs/2.5d.md "The edge"): the turf curling over in four bands, a lit crest, its shade on the root
// mat under it, moss beards and rootlets hanging. `S(u, d)` is the screen point d under the crest at u (proud of the face).
// comb: the drips and the blades along the crest (seen close, as the lip's front is in the walk, they read as a comb: off there).
function rimShoulder(g, S, us, r, mat = 'moss', slumps = false, comb = true) {
  const C = J.SHOULDER[mat];
  const ph = [r() * TAU, r() * TAU, r() * TAU];
  const lobes = [];
  for (let k = 0; k < us.length / 14; k++) lobes.push([mix(us[0], us[us.length - 1], r()), 2 + r() * 4, 6 + r() * 14]);
  // Where the turf has slumped off, the shoulder thins to a lip of roots over bare earth.
  const slump = (u) => (slumps ? 0.3 + 0.7 * smooth(-0.5, 0.2, Math.sin(u / 47 + ph[1]) + 0.6 * Math.sin(u / 19 + ph[2])) : 1);
  const SH = (u) => (5 + 1.5 * Math.sin(u / 31 + ph[0]) + Math.sin(u / 11 + ph[1]) + 0.5 * Math.sin(u / 4.3 + ph[2]) + lobes.reduce((s, [c, h, w]) => s + h * Math.exp(-(((u - c) / w) ** 2)), 0)) * slump(u);
  const band = (f0, f1, col) => {
    g.beginPath();
    us.forEach((u, i) => (i ? g.lineTo(...S(u, f0(u))) : g.moveTo(...S(u, f0(u)))));
    for (let i = us.length - 1; i >= 0; i--) g.lineTo(...S(us[i], f1(us[i])));
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };
  band((u) => SH(u) - 1, (u) => SH(u) + 4, 'rgba(2,6,4,.42)');
  band((u) => SH(u) - 1, (u) => SH(u) + 8, 'rgba(2,6,4,.18)');
  const AT = [0, 0.22, 0.5, 0.78, 1];
  for (let i = 0; i < 4; i++) band((u) => SH(u) * AT[i] - (i ? 0.3 : 0.6), (u) => SH(u) * AT[i + 1], rgb(C[i]));
  if (!comb) return;
  for (let i = 0; i < us.length; i += 2) {
    if (r() < 0.5) continue;
    const u = us[i] + r() * 4;
    const [x, y] = S(u, SH(u) - 1);
    const len = 4 + r() * 12;
    curve(g, rgb(blend(C[1], C[2], r())), 1.4, x, y, x + (r() - 0.5) * 4, y + len * 0.6, x + (r() - 0.5) * 3, y + len);
  }
  g.strokeStyle = rgb(blend(C[0], [255, 250, 220], 0.3));
  g.lineWidth = 1.1;
  g.beginPath();
  us.forEach((u, i) => (i && Math.sin(u / 17 + ph[0]) + Math.sin(u / 6.1) > -0.7 ? g.lineTo(...S(u, -0.2)) : g.moveTo(...S(u, -0.2))));
  g.stroke();
  // Blades standing up off the crest.
  g.strokeStyle = rgb(blend(C[0], C[1], 0.4));
  g.lineWidth = 0.8;
  g.beginPath();
  for (let i = 0; i < us.length - 1; i++) {
    for (let k = 0; k < 2; k++) {
      const u = mix(us[i], us[i + 1], r());
      const [x, y] = S(u, 0.4);
      const h = 2 + r() * 4;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (r() - 0.5) * 2, y - h * 0.6, x + (r() - 0.5) * 4, y - h);
    }
  }
  g.stroke();
}
// Things on a face: a stone bedded in, a burrow, a mottle, a root hanging down it (following the relief), a seep stain.
// A stone in the face: an ironstone nodule or a pale quartz lump, half in the soil, a lit top, its own little shade.
function faceStone(g, p, s, r, lit, h) {
  const w = (2.4 + r() * 4.5) * s;
  const k = 0.5 + 0.6 * lit;
  const c = [[92, 62, 42], [120, 96, 70], [140, 128, 108]][Math.floor(r() * 3)].map((v) => v * k);
  ell(g, 'rgba(12,8,4,.4)', p[0] + 0.5 * s, p[1] + w * 0.45, w * 0.8, w * 0.3);
  ell(g, rgb(c), p[0], p[1], w * 0.75, w * 0.52, (r() - 0.5) * 0.6);
  ell(g, rgb(c.map((v) => Math.min(255, v * 1.35))), p[0] - w * 0.15, p[1] - w * 0.22, w * 0.42, w * 0.18);
  ell(g, rgb(soilAt(h).map((v) => v * k * 0.92)), p[0], p[1] + w * 0.36, w * 0.8, w * 0.2);
}
// Where spadefuls and slabs came away: hollows lying on the face (they follow the relief), darker toward their upper side, the lower lip
// catching the light, a few crumbs under it. Medium shapes between the beds and the stones.
function facets(g, at, u0, u1, hs, n, r, lit, ok = () => true) {
  for (let k = 0; k < n; k++) {
    const u = mix(u0, u1, r());
    const h = mix(hs[0], hs[1], r());
    const w = 9 + r() * 20;
    const t = 6 + r() * 13;
    if (!ok(u, h, w, t)) continue;
    const N = 11;
    const pts = Array.from({ length: N }, (_, i) => {
      const a = PI + (i / N) * TAU;
      const q = 0.72 + r() * 0.36;
      return [u + Math.cos(a) * w * q, h + Math.sin(a) * t * q];
    });
    const S = pts.map(([x, y]) => at(x, y));
    // Never where the face folds away from you (every wedge must turn the same way and not be squeezed thin): no outlines either, both
    // read as scribble.
    const C = at(u, h);
    const turn = S.map((p, q) => {
      const b = S[(q + 1) % N];
      return (p[0] - C[0]) * (b[1] - C[1]) - (p[1] - C[1]) * (b[0] - C[0]);
    });
    if (Math.min(...turn.map((v) => v * Math.sign(turn[0]))) < 6) continue;
    const inner = (k, dy) => pts.map(([x, y]) => at(mix(u, x, k), mix(h, y, k) + dy));
    shape(g, S, 'rgba(24,13,8,.15)');
    shape(g, inner(0.8, -t * 0.12), 'rgba(18,10,6,.17)');
    shape(g, inner(0.5, -t * 0.3), 'rgba(12,7,5,.17)');
    // Its lower lip, a sliver turned up to the light.
    shape(g, [...S.slice(6), ...inner(0.82, 0).slice(6).reverse()], `rgba(255,222,172,${(0.08 + 0.2 * lit).toFixed(2)})`);
    for (let c = 0; c < 4; c++) {
      const [cx, cy] = at(u + (r() - 0.5) * w * 1.2, h + t + 2 + r() * 10);
      ell(g, rgb(soilAt(h + 20).map((v) => v * (0.5 + 0.4 * lit))), cx, cy, 0.9 + r() * 1.5, 0.7 + r() * 0.7);
    }
  }
}
function burrow(g, p, s, r) {
  const w = (2.5 + r() * 3) * s;
  ell(g, 'rgba(8,5,3,.85)', p[0], p[1], w, w * 0.7);
  ell(g, 'rgba(230,190,140,.2)', p[0], p[1] + w * 0.75, w * 1.1, w * 0.3);
}
// A bed of river cobbles at one depth (world y COB) through everything he dug, the pillars and the far wall, so they read as
// one ground cut through (on the bluffs, foreshortened, it read as a string of beads): two or three deep, in runs that swell and thin out, each stone half in the soil. `at(u, y)`: the screen point.
const COB = 366;
function cobbles(g, at, u0, u1, r, s, lit, more = 0) {
  for (let u = u0 + r() * 6; u < u1; u += 4 + r() * 5) {
    const thick = Math.sin(u / 47 + 1) + 0.6 * Math.sin(u / 17) + more;
    if (thick < -0.7) continue;
    for (let k = 0; k < 1 + (thick > 0.1) + (thick > 0.9); k++) {
      const [x, y] = at(u + (r() - 0.5) * 4, COB + 3 * Math.sin(u / 39) + (k - 1) * 5 + (r() - 0.5) * 2.5);
      const w = (2.4 + r() * 2.6) * s;
      const c = [[112, 100, 84], [134, 118, 96], [92, 80, 66], [120, 92, 70]][Math.floor(r() * 4)].map((v) => v * (0.55 + 0.45 * lit));
      ell(g, 'rgba(14,8,4,.45)', x + 0.5, y + w * 0.4, w * 1.05, w * 0.6);
      ell(g, rgb(c), x, y, w, w * 0.66, (r() - 0.5) * 0.5);
      ell(g, rgb(c.map((v) => Math.min(255, v * 1.28))), x + w * 0.15, y - w * 0.22, w * 0.6, w * 0.26);
    }
  }
}
function hangRoot(g, at, u, h0, len, w, r) {
  const list = [];
  let du = 0;
  for (let h = h0; h <= h0 + len; h += 4) {
    list.push(at(u + du, h));
    du += (r() - 0.5) * 2.2;
  }
  drape(g, list, w, r, false);
}

// --- The far wall: u is x, h the depth under the far bank (FRIM), the offset toward the pit (z smaller) ---
const BENCH = 62;
const FAR_PROF = [[0, -25], [3, -27.5], [9, -27], [20, -25.5], [40, -23.5], [58, -21], [61, -19.5], [62, -16], [62.6, -6], [63.4, -3], [66, -2.5], [100, -1], [140, 1], [158, 4], [166, 9], [171, 16], [174, 23], [176, 31]];
const FAR_H = [0, 1.2, 3, 5.5, 9, 14, 20, 27, 35, 44, 52, 58, 61, 62, 62.6, 63.4, 66, 72, 80, 90, 102, 116, 130, 142, 152, 160, 166, 170, 173, 175, 176];
const FAR_GUL = (() => {
  const r = seeded(5150);
  const out = [];
  for (let x = LEFT - 50 + r() * 40; x < LIP_R + 60; x += 52 + r() * 74) out.push([x, 9 + r() * 12, 5 + r() * 8]);
  return out;
})();
const FAR_SLUMP = [[176, 30, 64, 9], [612, 28, 58, 8], [884, 34, 48, 7], [-20, 24, 40, 6]];
function farOff(u, h) {
  let o = lerpTable(FAR_PROF, h);
  o += (2.2 * Math.sin(u / 29 + 1.3) + 1.2 * Math.sin(u / 11.5)) * smooth(4, 30, h) * (h < 160 ? 1 : 0.4);
  o += 3 * Math.sin(u / 53 + 0.4) * (1 - smooth(55, 64, h));
  for (const [c, w, d] of FAR_GUL) {
    o -= 9 * bump((u - c) / (w * 1.3)) * (1 - smooth(0, 16, h));
    o -= d * bump((u - c) / w) * (0.55 + 0.45 * smooth(0, 16, h)) * (1 - smooth(140, 166, h));
    o += d * 1.7 * bump((u - c) / (w * 1.9)) * smooth(148, 176, h);
  }
  for (const [c, hc, w, d] of FAR_SLUMP) o -= d * bump((u - c) / w) * bump((h - hc) / 26);
  return o;
}
// Below the bank the far wall stops where each bluff bends into it (`xCorner`), so the two meet on the same points, never on a seam.
const RF = (h) => (40 + 10 * Math.sin(h / 24 + 1) + 5 * Math.sin(h / 9.7)) * smooth(FRIM - RIM, FRIM - RIM + 60, h);
const xCorner = (side, h) => (side < 0 ? LEFT : LIP_R) - side * RF(h);
// Area 9's picture without the right bluff (`paintWorld(g, 1)`) lets the far wall run on past it, under the road's own land.
let openRight = false;
const farPt = (u, h) => {
  const uu = h > 0.5 ? Math.min(Math.max(u, xCorner(-1, h + FRIM - RIM)), openRight ? Infinity : xCorner(1, h + FRIM - RIM)) : u;
  return [uu, FRIM + h, FAR - farOff(uu, h)];
};
const FAR_U = [];
for (let u = LEFT - 76; u <= LIP_R + 76; u += 8) FAR_U.push(u);
// Without the right bluff the far wall and bank run on under the road's land (it is drawn over them), so no gap shows between.
const FAR_UX = [...FAR_U];
for (let u = FAR_U[FAR_U.length - 1] + 8; u <= LIP_R + 420; u += 8) FAR_UX.push(u);
const farUs = () => (openRight ? FAR_UX : FAR_U);
// The west stretch's far wall (Dec 9, Adrian: the wall over the croc chase read as one long band): landmarks along it, each its own,
// none repeated, all of them his: roots hanging out of the rim, an old log culvert trickling into the wallow, croc skulls staked on the
// far rim, a hide stretched to dry, a slumped bit shored with planks; a lantern on a peg at the culvert and at the shoring (light map).
const WALL_Z = 172;
const WEST_WALL = { roots: [-1390, -1010, -470], culvert: -1250, skulls: [-1460, -1130, -640], hide: -790, shore: -1060 };
function westWall(g) {
  const r = seeded(9091);
  const ink = 'rgba(20,14,10,.9)';
  // Roots: a curtain of them out of the rim, tapering, a few looping back up, the longest reaching the water.
  for (const x of WEST_WALL.roots) {
    onPlaneAt(g, WALL_Z, x, () => {
      for (let k = 0; k < 9; k++) {
        const x0 = x + (k - 4) * 10 + (r() - 0.5) * 8;
        const len = 50 + r() * 110 + (k === 4 ? 40 : 0);
        const sw = (r() - 0.5) * 30;
        const y0 = FRIM + 2;
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          pts.push([x0 + sw * u * u + Math.sin(u * 5 + k) * 3, y0 + len * u]);
        }
        for (let i = 0; i < 12; i++) {
          const w = 4.6 * (1 - i / 12) + 0.8;
          seg(g, rgb(blend(BARK[0], [30, 22, 16], 0.5)), w, [pts[i], pts[i + 1]]);
          seg(g, rgb(BARK[2], 0.45), w * 0.35, [[pts[i][0] - w * 0.25, pts[i][1]], [pts[i + 1][0] - w * 0.25, pts[i + 1][1]]]);
        }
        if (k % 3 === 1) {
          const [ex, ey] = pts[8];
          curve(g, rgb(BARK[0]), 2, ex, ey, ex + 14, ey + 26, ex + 22, ey + 4);
        }
      }
      // Where they come out: the turf torn back over them.
      ell(g, 'rgba(18,14,10,.5)', x, FRIM + 6, 54, 7);
    });
  }
  // The culvert: a hollow log run out through the wall, dark inside, a thread of water falling from its lip into the wallow, slime and
  // a wet stain down the wall under it, and his lantern on a peg beside it.
  onPlaneAt(g, WALL_Z, WEST_WALL.culvert, () => {
    const x = WEST_WALL.culvert;
    const y = 418;
    shape(g, [[x - 12, y + 9], [x + 12, y + 9], [x + 26, TRENCH + 2], [x - 22, TRENCH + 2]], 'rgba(16,20,12,.5)');
    shape(g, [[x - 6, y + 10], [x + 6, y + 10], [x + 10, TRENCH], [x - 8, TRENCH]], 'rgba(60,84,40,.45)');
    shape(g, [[x - 14, y - 12], [x - 30, y - 9], [x - 30, y + 9], [x - 14, y + 12]], rgb(BARK[1]));
    seg(g, rgb(BARK[2], 0.6), 1.2, [[x - 30, y - 7], [x - 15, y - 10]]);
    ell(g, rgb(BARK[1]), x, y, 14, 12.5);
    ell(g, rgb(WOOD.cut, 0.55), x - 1, y, 12.5, 11);
    ell(g, '#0e0b08', x, y + 0.5, 9.5, 8.6);
    g.strokeStyle = ink;
    g.lineWidth = 1.1;
    g.beginPath();
    g.ellipse(x, y, 14, 12.5, 0, 0, TAU);
    g.stroke();
    seg(g, 'rgba(70,96,46,.8)', 2.2, [[x - 9, y + 7], [x, y + 9.6], [x + 9, y + 7]]);
    curve(g, 'rgba(196,206,190,.55)', 1.6, x + 2, y + 9, x + 5, y + 40, x + 4, TRENCH - 4);
    curve(g, 'rgba(230,236,226,.35)', 0.7, x + 1.4, y + 10, x + 4.3, y + 40, x + 3.4, TRENCH - 6);
    g.strokeStyle = 'rgba(200,210,190,.35)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(x + 4, TRENCH - 2, 9, 2, 0, 0, TAU);
    g.stroke();
    seg(g, rgb(WOOD.dark), 2.4, [[x + 30, y - 22], [x + 40, y - 24]]);
  });
  // Croc skulls staked along the far rim: his mark. A pole, the long skull lashed on, teeth, the sockets dark.
  for (const x of WEST_WALL.skulls) {
    onPlaneAt(g, FAR + 6, x, () => {
      const y = FRIM - 44 - r() * 8;
      seg(g, rgb(WOOD.dark), 3.4, [[x + 1, FRIM + 4], [x, y + 4]]);
      seg(g, rgb(WOOD.mid, 0.7), 1.1, [[x - 0.6, FRIM + 2], [x - 1, y + 6]]);
      const f = r() < 0.5 ? 1 : -1;
      const P = [[-9, -5], [-4, -7], [4, -5.4], [14, -3.4], [24, -2], [27, 0], [24, 2.4], [12, 3.4], [2, 4.6], [-6, 6], [-10, 2]].map(([a, b]) => [x + a * f, y + b]);
      shape(g, P, '#cfc4a6');
      g.strokeStyle = ink;
      g.lineWidth = 1;
      path(g, P);
      g.stroke();
      ell(g, '#2a2219', x + 1 * f, y - 2.6, 2.6, 2);
      ell(g, '#2a2219', x + 23 * f, y - 0.4, 1, 0.8);
      for (let k = 0; k < 6; k++) seg(g, '#e8e0cc', 0.9, [[x + (6 + k * 3.2) * f, y + 2.6], [x + (6.6 + k * 3.2) * f, y + 4.6]]);
      seg(g, 'rgba(60,44,30,.9)', 1.2, [[x - 2, y - 4], [x + 2, y + 5]]);
      seg(g, 'rgba(60,44,30,.9)', 1, [[x + 2, y + 5], [x + 3, y + 14]]);
      ell(g, 'rgba(232,222,196,.5)', x + 10 * f, y - 3.2, 6, 0.8);
    });
  }
  // A croc hide stretched on a pole frame on the far rim, lashed at its corners.
  onPlaneAt(g, FAR + 10, WEST_WALL.hide, () => {
    const x = WEST_WALL.hide;
    const top = FRIM - 66;
    for (const dx of [-30, 30]) seg(g, rgb(WOOD.dark), 3.2, [[x + dx, FRIM + 3], [x + dx * 0.94, top - 6]]);
    seg(g, rgb(WOOD.mid), 2.6, [[x - 34, top], [x + 34, top - 1]]);
    seg(g, rgb(WOOD.mid), 2.2, [[x - 32, FRIM - 10], [x + 32, FRIM - 10]]);
    const H = [[x - 20, top + 6], [x - 8, top + 4], [x + 8, top + 4], [x + 20, top + 6], [x + 22, top + 22], [x + 14, top + 34], [x + 6, top + 44], [x + 2, top + 54], [x - 2, top + 54], [x - 6, top + 44], [x - 14, top + 34], [x - 22, top + 22]];
    shape(g, H, '#3d4a2c');
    for (let k = 0; k < 7; k++) for (const dx of [-8, 0, 8]) if (k < 4 || dx === 0) ell(g, k % 2 ? '#56653d' : '#2e3922', x + dx * (1 - k / 9), top + 10 + k * 6, 2.6, 1.8);
    g.strokeStyle = ink;
    g.lineWidth = 1;
    path(g, H);
    g.stroke();
    for (const [a, b, c, d] of [[x - 20, top + 6, x - 30, top], [x + 20, top + 6, x + 30, top], [x - 22, top + 22, x - 30, FRIM - 10], [x + 22, top + 22, x + 30, FRIM - 10]]) seg(g, 'rgba(150,120,80,.85)', 0.8, [[a, b], [c, d]]);
  });
  // The slump he shored: grey planks stood against the wall, two poles across, the soil spilling round their ends.
  onPlaneAt(g, WALL_Z - 12, WEST_WALL.shore, () => {
    const x = WEST_WALL.shore;
    shape(g, [[x - 50, TRENCH + 2], [x - 40, 404], [x + 44, 398], [x + 56, TRENCH + 2]], 'rgba(20,16,12,.4)');
    for (let k = 0; k < 7; k++) {
      const px = x - 36 + k * 12 + (r() - 0.5) * 3;
      const t0 = 396 + r() * 14;
      shape(g, [[px - 5, t0], [px + 5, t0 + 1], [px + 6.5, TRENCH], [px - 4, TRENCH]], rgb(blend(WOOD.mid, [120, 116, 104], 0.45 + r() * 0.2)));
      seg(g, rgb(WOOD.pale, 0.35), 0.9, [[px - 3.6, t0 + 3], [px - 2.6, TRENCH - 4]]);
      seg(g, 'rgba(20,14,10,.5)', 0.8, [[px + 5, t0 + 1], [px + 6.4, TRENCH]]);
    }
    for (const y of [424, 474]) {
      seg(g, rgb(WOOD.dark), 4.4, [[x - 46, y + 2], [x + 48, y - 2]]);
      seg(g, rgb(WOOD.lite, 0.5), 1.2, [[x - 44, y], [x + 46, y - 4]]);
      for (const dx of [-30, 24]) seg(g, 'rgba(160,130,90,.8)', 0.9, [[x + dx, y - 4], [x + dx + 3, y + 5]]);
    }
    for (let k = 0; k < 9; k++) ell(g, rgb(blend(EARTH.earth, EARTH.clay, r())), x - 58 + r() * 116, TRENCH - 2 - r() * 6, 5 + r() * 7, 3 + r() * 2);
    seg(g, rgb(WOOD.dark), 2.4, [[x + 50, 438], [x + 60, 436]]);
  });
  // His lanterns on their pegs, by the culvert and the shoring (registered for the light map and the flicker).
  for (const [x, y] of [[WEST_WALL.culvert + 40, 394], [WEST_WALL.shore + 60, 436]]) {
    const [ax, ay] = pr(x, y + 18, WALL_Z - 14);
    lantern(g, ax, ay, true);
    LANTERNS.push([ax, ay]);
  }
}
// His lantern on the west stretch (Dec 10): on a pole lashed to the stump the tree rests on, over the way up.
function westLamps(g) {
  const [W1] = WEST;
  const [bx, by] = pr(W1.x + 8, TRENCH, ZB + 4);
  const [tx, ty] = pr(W1.x + 4, W1.y - 58, ZB + 4);
  seg(g, rgb(WOOD.dark), 3, [[bx, by], [tx, ty]]);
  seg(g, rgb(WOOD.lite, 0.4), 1, [[bx - 1, by - 4], [tx - 1, ty + 4]]);
  for (const y of [W1.y - 6, W1.y + 8]) {
    const [lx, ly] = pr(W1.x + 7, y, ZB + 4);
    seg(g, 'rgba(160,130,90,.85)', 1, [[lx - 3, ly - 2], [lx + 3, ly + 1]]);
  }
  seg(g, rgb(WOOD.dark), 2.2, [[tx, ty + 2], [tx + 15, ty + 4]]);
  seg(g, '#2a2624', 0.8, [[tx + 13, ty + 4], [tx + 13, ty + 14]]);
  lantern(g, tx + 13, ty + 30, true);
  LANTERNS.push([tx + 13, ty + 30]);
}
// Emman's feeding chute (Dec 10, Adrian's way in for "The Wallow"): a hollow log run down through the left bluff from a hole on the lip
// (a mat of leaves over it, perch.js) and out through the face over the wallow, where his crocs wait to be fed. Its mouth: the log's end
// standing out of the face, black inside, slime on its lip, a wet streak down the face under it, earth packed round it, his lantern on
// a peg beside it. Drawn in the left bluff's own perspective (inside its DXL move). Mine, unseen.
export const CHUTE = { x: LEFT + 22, y: 446, r: 20 };
function chuteMouth(g) {
  const r = seeded(4242);
  const cx = CHUTE.x - DXL;
  const cy = CHUTE.y;
  const R = CHUTE.r;
  const xi = cx - 30;
  const xo = cx + 4;
  const ring = (x, k = 1, n = 28) => Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU;
    return pr(x, cy + R * k * Math.sin(t), R * k * Math.cos(t));
  });
  const ink = 'rgba(20,14,10,.9)';
  // The wet streak down the face under it: slime green under the lip, dark and wet to the toe, a fan of it on the scree.
  const [sx, sy] = pr(cx - 4, cy + R, 0);
  const [bx, by] = pr(cx - 2, TRENCH + 2, 0);
  shape(g, [[sx - 11, sy - 3], [sx + 8, sy - 3], [bx + 18, by], [bx - 16, by]], 'rgba(12,16,8,.42)');
  shape(g, [[sx - 6, sy], [sx + 5, sy], [bx + 7, by - 4], [bx - 7, by - 4]], 'rgba(54,74,34,.5)');
  seg(g, 'rgba(150,170,120,.22)', 0.8, [[sx - 1, sy + 2], [bx + 1, by - 6]]);
  // A shadow the log throws on the face under it.
  ell(g, 'rgba(10,8,6,.38)', cx - 10, cy + R + 4, 22, 6);
  // The log's side: the hull of its two end rings, bark shaded round (lit on top, dark under), ridges along it.
  const A = ring(xi);
  const B = ring(xo);
  const H = hull([...A, ...B]);
  shape(g, H, rgb(BARK[1]));
  g.save();
  path(g, H);
  g.clip();
  const band = (t0, t1, c) => {
    const P = [];
    for (let i = 0; i <= 8; i++) P.push(pr(xi, cy + R * Math.sin(mix(t0, t1, i / 8)), R * Math.cos(mix(t0, t1, i / 8))));
    for (let i = 8; i >= 0; i--) P.push(pr(xo, cy + R * Math.sin(mix(t0, t1, i / 8)), R * Math.cos(mix(t0, t1, i / 8))));
    shape(g, P, c);
  };
  band(-2.2, -1.1, rgb(BARK[2], 0.8));
  band(-1.9, -1.45, rgb(BARK[3], 0.35));
  band(0.6, 1.9, rgb(BARK[0], 0.75));
  for (let k = 0; k < 9; k++) {
    const t = -2.4 + r() * 4.2;
    const a = pr(xi + r() * 6, cy + R * Math.sin(t), R * Math.cos(t));
    const b = pr(xo - r() * 6, cy + R * Math.sin(t + (r() - 0.5) * 0.3), R * Math.cos(t));
    seg(g, rgb(r() < 0.5 ? BARK[0] : BARK[3], 0.5), 0.9, [a, b]);
  }
  // Moss along its top where the wet runs off the face.
  for (let k = 0; k < 5; k++) {
    const [mx, my] = pr(xi + 4 + r() * 22, cy - R + 1, (r() - 0.5) * R);
    ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.85), mx, my, 4 + r() * 4, 1.6 + r());
  }
  g.restore();
  g.strokeStyle = ink;
  g.lineWidth = 1.1;
  path(g, H);
  g.stroke();
  // Earth packed round where it comes out, clods and stones on it, a root curling over.
  for (let k = 0; k < 14; k++) {
    const t = r() * TAU;
    const [ex, ey] = pr(xi + 2, cy + (R + 3) * Math.sin(t), (R + 3) * Math.cos(t));
    ell(g, rgb(blend(EARTH.dark, EARTH.earth, r())), ex, ey, 4 + r() * 4, 2.6 + r() * 2);
  }
  for (let k = 0; k < 4; k++) {
    const t = -PI / 2 + (r() - 0.5) * 2;
    const [ex, ey] = pr(xi + 4, cy + (R + 5) * Math.sin(t), (R + 5) * Math.cos(t));
    const w = 3 + r() * 2.5;
    drawStone(g, ex, ey, w, w * 0.65, blend(J.STONE[1], J.STONE[2], r()), r);
  }
  {
    const [ax, ay] = pr(xi - 2, cy - R - 10, -4);
    const [cx2, cy2] = pr(cx + 2, cy - R - 16, 0);
    const [ex, ey] = pr(cx + 8, cy - R - 2, 2);
    curve(g, rgb(blend(BARK[0], [30, 22, 16], 0.5)), 2.4, ax, ay, cx2, cy2, ex, ey);
    curve(g, rgb(BARK[2], 0.4), 0.8, ax, ay - 1, cx2, cy2 - 1, ex, ey - 1);
  }
  // Its end: the cut ring (worn dark and slick), then the black inside, slime on the bottom lip and a drip off it.
  shape(g, B, rgb(blend(WOOD.mid, [40, 34, 22], 0.35)));
  shape(g, ring(xo, 0.86), rgb(blend(WOOD.dark, [30, 40, 20], 0.3)));
  shape(g, ring(xo, 0.74), '#080605');
  g.strokeStyle = ink;
  g.lineWidth = 1;
  path(g, B);
  g.stroke();
  const lip = Array.from({ length: 9 }, (_, i) => {
    const t = PI / 2 - 0.9 + (i / 8) * 1.8;
    return pr(xo + 0.5, cy + R * 0.8 * Math.sin(t), R * 0.8 * Math.cos(t));
  });
  seg(g, 'rgba(84,104,52,.85)', 2.2, lip);
  seg(g, 'rgba(170,186,130,.35)', 0.7, lip.map(([x, y]) => [x, y - 0.8]));
  const [dx, dy] = lip[4];
  seg(g, 'rgba(110,128,80,.6)', 1.1, [[dx, dy], [dx + 0.6, dy + 7]]);
  ell(g, 'rgba(120,140,90,.6)', dx + 0.6, dy + 8, 1.2, 1.5);
  // His lantern on a peg in the face above it, so you see the mouth in the gloom (light map).
  const [px, py] = pr(cx - 20, cy - R - 30, -6);
  seg(g, rgb(WOOD.dark), 2.4, [[px - 6, py + 1], [px + 8, py - 1]]);
  seg(g, '#2a2624', 0.8, [[px + 6, py], [px + 6, py + 8]]);
  lantern(g, px + 6, py + 24, true);
  LANTERNS.push([px + 6 + DXL, py + 24]);
}
// A tree snapped off at the stump by the near water's edge (Dec 10, "The Wallow"'s way up, Adrian's tree): its butt still on the stump,
// its crown's end sunk in the mud to the left; you run up it out of the wallow and jump from its butt for the arena's left bank. Its
// centre line from (x0, y0) to (x1, y1), r0 to r1 round. Bark shaded round as the jungle's trunks (lit on top, dark under), ridges along
// it, moss on top in patches, broken branch stubs out of its sides and under it, the splintered butt end, the thin end in a ring of mud
// with the crown's dead branches sticking out round it. Mine, unseen.
export const TREE = { x0: -345, y0: 502, r0: 6, x1: -26, y1: 451, r1: 11 };
// The trunk's top (where a boot goes) at x.
export const treeTop = (x) => {
  const u = clamp01((x - TREE.x0) / (TREE.x1 - TREE.x0));
  return mix(TREE.y0, TREE.y1, u) - mix(TREE.r0, TREE.r1, u);
};
function fallenTree(g) {
  const r = seeded(5151);
  const { x0, y0, r0, x1, y1, r1 } = TREE;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy);
  // Up off its axis (in the picture's plane), and along it.
  const nx = dy / l;
  const ny = -dx / l;
  const ax = dx / l;
  const ay = dy / l;
  const Rof = (u) => mix(r0, r1, u) * (1 + 0.05 * Math.sin(u * 23) + 0.04 * Math.sin(u * 61));
  // A point on its surface: u along it, t round it (0 on top, -PI/2 toward you, PI/2 away).
  const P = (u, t, k = 1) => {
    const R = Rof(u) * k;
    return pr(mix(x0, x1, u) + nx * R * Math.cos(t), mix(y0, y1, u) + ny * R * Math.cos(t), R * Math.sin(t));
  };
  const ink = 'rgba(20,14,10,.9)';
  // Its shadow on the mud under it (the light from high on the right), and on the stump's top.
  const [s0x] = pr(x0 + 40, TRENCH, 0);
  shape(g, [[s0x, TRENCH - 1], [x1 - 70, TRENCH - 3], [x1 - 40, TRENCH + 2], [s0x - 10, TRENCH + 3]], 'rgba(10,10,8,.28)');
  ell(g, 'rgba(10,8,6,.3)', x1 - 12, WEST[0].y + 1, 16, 4);
  // Stubs on the far side, behind the trunk.
  const stub = (u, t, len, dirx, diry, w) => {
    const [sx, sy] = P(u, t, 0.8);
    const ex = sx + dirx * len;
    const ey = sy + diry * len;
    const qx = -diry * w;
    const qy = dirx * w;
    shape(g, [[sx + qx, sy + qy], [ex + qx * 0.45, ey + qy * 0.45], [ex - qx * 0.45, ey - qy * 0.45], [sx - qx, sy - qy]], rgb(BARK[1]));
    seg(g, rgb(BARK[2], 0.6), w * 0.5, [[sx + qx * 0.4, sy + qy * 0.4], [ex + qx * 0.2, ey + qy * 0.2]]);
    g.strokeStyle = ink;
    g.lineWidth = 0.9;
    path(g, [[sx + qx, sy + qy], [ex + qx * 0.45, ey + qy * 0.45], [ex - qx * 0.45, ey - qy * 0.45], [sx - qx, sy - qy]]);
    g.stroke();
    ell(g, rgb(WOOD.pale), ex, ey, w * 0.5, w * 0.35, Math.atan2(diry, dirx) + PI / 2);
  };
  stub(0.3, 1.3, 16, -0.5, -0.86, 2.6);
  stub(0.62, 1.4, 13, 0.2, -0.98, 2.4);
  // The body: the hull of rings along it.
  const RINGS = [];
  for (let i = 0; i <= 16; i++) for (let k = 0; k < 16; k++) RINGS.push(P(i / 16, (k / 16) * TAU));
  const H = hull(RINGS);
  shape(g, H, rgb(BARK[1]));
  g.save();
  path(g, H);
  g.clip();
  // Shaded round: one band each, the length of it (t0 to t1 round).
  const band = (t0, t1, c) => {
    const pts = [];
    for (let i = 0; i <= 20; i++) pts.push(P(i / 20, t0));
    for (let i = 20; i >= 0; i--) pts.push(P(i / 20, t1));
    shape(g, pts, c);
  };
  band(-0.9, 0.5, rgb(BARK[2], 0.85));
  band(-0.5, 0.15, rgb(BARK[3], 0.3));
  band(-PI, -2.1, rgb(BARK[0], 0.8));
  band(-PI, -2.6, 'rgba(14,10,8,.35)');
  // Bark ridges along it, wandering and stopping.
  for (let k = 0; k < 26; k++) {
    const t = -2.8 + r() * 3.4;
    const u0 = r() * 0.85;
    const u1 = Math.min(1, u0 + 0.1 + r() * 0.3);
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push(P(mix(u0, u1, i / 6), t + Math.sin(i + k) * 0.08));
    seg(g, rgb(r() < 0.55 ? BARK[0] : BARK[3], 0.45), 0.8 + r() * 0.5, pts);
  }
  // Knots: a dark eye with a lit rim.
  for (const [u, t] of [[0.2, -1.2], [0.47, -0.7], [0.78, -1.5]]) {
    const [kx, ky] = P(u, t);
    ell(g, rgb(BARK[0]), kx, ky, 3, 1.8, Math.atan2(ay, ax));
    ell(g, rgb(BARK[3], 0.5), kx - 0.4, ky - 0.8, 2, 0.6, Math.atan2(ay, ax));
  }
  // Moss in patches along its top, more toward the wet end.
  for (let k = 0; k < 10; k++) {
    const u = r() ** 1.4 * 0.9;
    const [mx, my] = P(u, -0.3 + r() * 0.5);
    ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.8), mx, my, 4 + r() * 6, 1.4 + r() * 1.2, Math.atan2(ay, ax));
  }
  g.restore();
  g.strokeStyle = ink;
  g.lineWidth = 1.2;
  path(g, H);
  g.stroke();
  // Stubs on the near side and under it, a broken one into the mud.
  stub(0.42, -2.5, 12, -0.3, 0.95, 2.4);
  stub(0.12, -2.9, 14, -0.15, 1, 2);
  stub(0.7, -1.9, 9, 0.3, 0.95, 2.2);
  // The butt end: the break's pale wood, its rings, splinters standing off it.
  const E = Array.from({ length: 20 }, (_, k) => P(1, (k / 20) * TAU));
  shape(g, E, rgb(WOOD.pale));
  const [ex, ey] = P(1, 0, 0);
  ell(g, rgb(WOOD.cut, 0.7), ex + 1, ey, 3, 6);
  ell(g, rgb(WOOD.mid, 0.7), ex + 1, ey, 1.3, 2.4);
  g.strokeStyle = ink;
  g.lineWidth = 1;
  path(g, E);
  g.stroke();
  for (let k = 0; k < 6; k++) {
    const t = -2.6 + k * 0.75 + r() * 0.3;
    const [sx, sy] = P(1, t, 0.85);
    const len = 4 + r() * 8;
    const tx = sx + ax * len + (r() - 0.5) * 3;
    const ty = sy + ay * len + (r() - 0.5) * 3;
    shape(g, [[sx - 1.4, sy], [tx, ty], [sx + 1.4, sy + 0.6]], rgb(k % 2 ? WOOD.pale : WOOD.cut));
    seg(g, 'rgba(60,40,24,.6)', 0.6, [[sx, sy], [tx, ty]]);
  }
  // The thin end sunk in a ring of mud, the crown's dead branches standing out of the mud round it.
  ell(g, rgb(EARTH.humus, 0.9), x0 + 2, TRENCH - 1, 18, 4);
  ell(g, rgb(blend(EARTH.dark, MOSS[0], 0.3), 0.7), x0 + 6, TRENCH - 3, 12, 2.4);
  for (const [bx, h, a] of [[-12, 30, -0.3], [-30, 22, 0.25], [8, 18, -0.6], [-44, 14, 0.4]]) {
    const fx = x0 + bx;
    const tx = fx + Math.sin(a) * h;
    const ty = TRENCH - Math.cos(a) * h;
    seg(g, rgb(BARK[1]), 2.4, [[fx, TRENCH], [tx, ty]]);
    seg(g, rgb(BARK[2], 0.5), 0.8, [[fx + 0.6, TRENCH - 2], [tx + 0.5, ty]]);
    seg(g, rgb(BARK[1]), 1.3, [[mix(fx, tx, 0.6), mix(TRENCH, ty, 0.6)], [mix(fx, tx, 0.6) + 8 * Math.sign(a || 1), mix(TRENCH, ty, 0.6) - 7]]);
    ell(g, rgb(WOOD.pale, 0.8), tx, ty, 1.1, 0.8);
  }
  for (let k = 0; k < 6; k++) ell(g, rgb(blend(LEAF.deep, [120, 90, 50], r()), 0.75), x0 - 40 + r() * 70, TRENCH - 1 - r() * 3, 3 + r() * 3, 1.2);
}
function farWall(g) {
  const r = seeded(3131);
  relief(g, openRight ? 'farx' : 'far', farPt, farUs(), FAR_H, [0, 0, -1], earthCol, null, litterOn((c) => c.h > 150));
  const at = (u, h) => {
    const [x, y, z] = farPt(u, h);
    return pr(x, y, z);
  };
  const sAt = (u, h) => sOf(FAR - farOff(u, h));
  const more = (LIP_R - LEFT) / (LIP_R - LIP_L);
  facets(g, at, LEFT + 50, LIP_R - 50, [16, 150], Math.round(44 * more), r, 0.5, (u, h, w, t) => h + t < 56 || h - t > 72);
  cobbles(g, (u, y) => at(u, y - FRIM), LEFT + 34, LIP_R - 34, r, 0.8, 0.7);
  // Stones and burrows in it.
  for (let k = 0; k < 28 * more; k++) {
    const u = mix(LEFT + 10, LIP_R - 10, r());
    const h = mix(14, 165, Math.sqrt(r()));
    if (h > 56 && h < 70) continue;
    faceStone(g, at(u, h), sAt(u, h), r, 0.45, h);
  }
  for (let k = 0; k < 7 * more; k++) {
    const u = mix(LEFT + 10, LIP_R - 10, r());
    const h = mix(12, 24, r());
    burrow(g, at(u, h), sAt(u, h), r);
  }
  // Roots: a mat hanging out of the rim, long ones down the face, a knot where a tree came down.
  for (let u = LEFT + 4; u < LIP_R - 4; u += 18 + r() * 34) hangRoot(g, at, u, 3, 8 + r() * (r() < 0.2 ? 52 : 22), 0.8 + r() * 1.8, r);
  for (let k = 0; k < 6; k++) hangRoot(g, at, 226 + k * 9, 4, 30 + r() * 26, 2 + r() * 2, r);
  // Plants on the bench: ferns, tufts, a sapling's start; litter on its lip.
  for (let u = LEFT + 30; u < LIP_R - 30; u += 16 + r() * 40) {
    const z = FAR - farOff(u, 63.4) + 3;
    const t = r();
    onPlaneAt(g, z, u, () => {
      if (t < 0.4) J.fern(g, u, FRIM + 63.4, 9 + r() * 7, r);
      else if (t < 0.6) J.bush(g, u, FRIM + 64, 7 + r() * 5, r);
      else for (let i = 0; i < 4; i++) curve(g, rgb(blend(MOSS[1], LEAF.lite, r() * 0.5)), 1, u + i * 2, FRIM + 63.4, u + i * 2 + 1, FRIM + 59, u + i * 3 - 3, FRIM + 56 - r() * 4);
    });
  }
  rimShoulder(g, (u, d) => {
    const [x, y, z] = farPt(u, 0);
    return pr(x, y + d, z - 1.2);
  }, farUs(), r, 'litter', true);
  // The bank's plants right at the rim, breaking its line; grass clumps curling over it.
  for (let u = FAR_U[0] + r() * 20; u < farUs()[farUs().length - 1]; u += 14 + r() * 36) {
    const z = FAR - farOff(u, 0) + 2.5;
    const t = r();
    const sz = r();
    onPlaneAt(g, z, u, () => {
      if (t < 0.32) J.fern(g, u, FRIM + 1, 8 + sz * 9, r);
      else if (t < 0.5) J.bush(g, u, FRIM + 2, 7 + sz * 6, r);
      else for (let i = 0; i < 7; i++) curve(g, rgb(blend(MOSS[1], LEAF.lite, r() * 0.5)), 1, u + i * 1.6, FRIM, u + i * 1.6 + (r() - 0.3) * 4, FRIM - 4 - sz * 3, u + i * 2.2 - 3 + r() * 5, FRIM + 3 + r() * 7);
    });
  }
  // Wattle panels held by stakes where the lower face slumped; traps hung on pegs; his ladder leaning from the floor over the bench to the
  // bank; the spade left in the scree.
  for (const [x0, w, y0] of [[70, 130, 404], [520, 110, 424], [760, 150, 400]]) {
    onPlane(g, FAR - farOff(x0 + w / 2, y0 - FRIM + 20) - 3, () => {
      for (let x = x0; x <= x0 + w; x += 22) logV(g, x - 2, y0 - 8, TRENCH - 14, 4, 3);
      g.save();
      g.beginPath();
      g.rect(x0, y0, w, TRENCH - 18 - y0);
      g.clip();
      for (let y = y0 + 3, k = 0; y < TRENCH; y += 6, k++) seg(g, rgb(blend(WOOD.mid, WOOD.lite, (k % 2) * 0.4)), 2.6, Array.from({ length: Math.ceil(w / 12) + 2 }, (_, i) => [x0 + i * 12, y + ((i + k) % 2 ? 1.8 : -1.8)]));
      g.restore();
    });
  }
  onPlane(g, FAR - farOff(632, 24) - 1, () => {
    for (const [x, d] of [[600, 12], [632, 20], [664, 9]]) {
      logV(g, x - 1.5, FRIM + 20, FRIM + 28, 3);
      hungTrap(g, x, FRIM + 24, d, 1.2);
    }
  });
  {
    const lx = 950;
    const foot = FAR - farOff(lx, 170) - 2;
    const top = FAR - farOff(lx, 0) - 4;
    const rail = (d) => [pr(lx + d, TRENCH - 2, foot), pr(lx + d, FRIM - 30, top)];
    for (const d of [-9, 9]) {
      const [a, b] = rail(d);
      seg(g, 'rgba(8,5,3,.45)', 6, [[a[0] + 2, a[1]], [b[0] + 2, b[1] + 2]]);
      beam(g, a[0], a[1], b[0], b[1], 4.6, rgb(WOOD.mid));
    }
    const [a0, a1] = rail(-9);
    const [b0, b1] = rail(9);
    for (let k = 1; k < 13; k++) {
      const t = k / 13.5;
      beam(g, mix(a0[0], a1[0], t), mix(a0[1], a1[1], t), mix(b0[0], b1[0], t), mix(b0[1], b1[1], t), 3, rgb(WOOD.lite));
    }
  }
  onPlane(g, FAR - farOff(340, 172) - 4, () => {
    seg(g, rgb(WOOD.mid), 3, [[330, TRENCH - 6], [350, TRENCH - 66]]);
    shape(g, [[324, TRENCH - 2], [336, TRENCH - 10], [342, TRENCH - 6], [332, TRENCH + 4]], '#5a5c60');
  });
}

// --- The far bank: the jungle floor beyond the pit, his spoil heaped on it ---
const BACK = 340;
// (With the right lip out of the picture its far bank runs on low: the hedge on the old height hung in the air, Nov 25.)
const groundY = (x) => (x < LEFT - 60 || (x > LIP_R + 60 && !openRight) ? RIM : FRIM);
// A heap of spoil he threw up: fresh subsoil, lit on the sun's side, rills down it, grass creeping back over its crown, clods at its foot.
function spoil(g, x, z, w, h, r) {
  const s = sOf(z);
  const [bx, by] = pr(x, FRIM, z);
  const W = (w * s) / 2;
  const H = h * s;
  ell(g, 'rgba(10,8,4,.42)', bx + 3 * s, by + 0.6 * s, W * 1.12, 3.2 * s);
  const body = () => {
    g.beginPath();
    g.moveTo(bx - W, by + 0.6 * s);
    g.bezierCurveTo(bx - W * 0.7, by - H * 0.5, bx - W * 0.45, by - H * 1.05, bx - W * 0.05, by - H);
    g.bezierCurveTo(bx + W * 0.25, by - H * 0.98, bx + W * 0.55, by - H * 0.75, bx + W * 0.7, by - H * 0.38);
    g.quadraticCurveTo(bx + W * 0.86, by - H * 0.12, bx + W, by + 0.6 * s);
    g.closePath();
  };
  body();
  g.fillStyle = rgb([112, 72, 44]);
  g.fill();
  g.save();
  body();
  g.clip();
  ell(g, rgb([150, 96, 56]), bx + W * 0.28, by - H * 0.42, W * 0.82, H * 0.82);
  ell(g, rgb([176, 124, 74]), bx + W * 0.4, by - H * 0.6, W * 0.42, H * 0.45);
  ell(g, rgb([70, 44, 28], 0.6), bx - W * 0.75, by - H * 0.2, W * 0.5, H * 0.9);
  for (let k = 0; k < 5; k++) {
    const u = (r() - 0.5) * 1.4;
    curve(g, 'rgba(60,34,20,.45)', 0.9 * s, bx + u * W, by - H * (0.85 - Math.abs(u) * 0.3), bx + u * W * 1.15, by - H * 0.45, bx + u * W * 1.25, by);
  }
  // Grass creeping back over the crown and down the shaded side.
  for (let k = 0; k < 7; k++) ell(g, rgb(blend(MOSS[1], MOSS[2], r()), 0.85), bx + (r() - 0.6) * W * 1.2, by - H * (0.75 + r() * 0.3), (6 + r() * 10) * s, (1.6 + r() * 2) * s);
  g.fillStyle = vgrad(g, by - H, by, [[0, 'rgba(255,230,190,.08)'], [1, 'rgba(10,8,4,.3)']]);
  g.fillRect(bx - W, by - H - 2, W * 2, H + 3);
  g.restore();
  for (let k = 0; k < 8; k++) {
    const cx = bx + (r() - 0.5) * W * 2.3;
    const cw = (1.6 + r() * 2.6) * s;
    ell(g, 'rgba(10,6,4,.35)', cx + 0.6, by + 1, cw, cw * 0.4);
    ell(g, rgb([140 + r() * 30, 92, 56]), cx, by - cw * 0.2, cw, cw * 0.6);
  }
  g.strokeStyle = rgb(blend(MOSS[0], LEAF.lite, 0.3));
  g.lineWidth = 0.8;
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const t = r() - 0.5;
    const px = bx + t * W * 1.6;
    const py = by - H * (1 - 4 * t * t) * 0.95;
    g.moveTo(px, py);
    g.quadraticCurveTo(px + 1, py - 2 * s, px + (r() - 0.5) * 3, py - (3 + r() * 3) * s);
  }
  g.stroke();
}
// A fallen trunk lying along the bank: its bark, moss along its top, the cut end facing the middle, a fern out of its rot.
function fallenLog(g, x0, x1, z, rad, r) {
  const [ax, ay] = pr(x0, FRIM, z);
  const [bx] = pr(x1, FRIM, z);
  const R = rad * sOf(z);
  ell(g, 'rgba(10,8,4,.4)', (ax + bx) / 2 + 3, ay + 1, (bx - ax) / 2 + R, R * 0.45);
  g.beginPath();
  g.roundRect(ax, ay - R * 2, bx - ax, R * 2, R);
  g.fillStyle = vgrad(g, ay - R * 2, ay, [[0, rgb(BARK[3])], [0.35, rgb(BARK[2])], [1, rgb(BARK[0])]]);
  g.fill();
  for (let x = ax + 6; x < bx - 6; x += 7 + r() * 9) seg(g, 'rgba(20,12,8,.4)', 0.8, [[x, ay - R * 1.7], [x + 4 + r() * 6, ay - R * 0.4]]);
  for (let x = ax + 4; x < bx - 4; x += 10 + r() * 16) ell(g, rgb(MOSS[0], 0.85), x, ay - R * 1.85, 5 + r() * 6, 1.6);
  const ex = x0 > VX ? ax + R * 0.4 : bx - R * 0.4;
  ell(g, rgb(BARK[0]), ex, ay - R, R * 0.55, R);
  ell(g, rgb([150, 110, 70]), ex, ay - R, R * 0.42, R * 0.82);
  ell(g, 'rgba(70,44,24,.6)', ex, ay - R, R * 0.18, R * 0.36);
}
function farBank(g) {
  const r = seeded(6262);
  const US = farUs();
  const front = US.map((u) => {
    const [x, y, z] = farPt(u, 0);
    return pr(x, y, z);
  });
  const xl = US[0];
  const xr = US[US.length - 1];
  const poly = [pr(xl, FRIM, BACK), pr(xr, FRIM, BACK), ...front.slice().reverse()];
  const [, yb] = pr(0, FRIM, BACK);
  const [, yf] = pr(0, FRIM, FAR + 24);
  g.fillStyle = vgrad(g, yb, yf, [[0, rgb([40, 50, 28])], [0.45, rgb([70, 78, 42])], [1, rgb([96, 92, 54])]]);
  path(g, poly);
  g.fill();
  g.save();
  path(g, poly);
  g.clip();
  // Big shapes: moss lobes and bare damp earth lying flat, then the trodden way round the rim, litter, roots, stones.
  for (let k = 0; k < 40; k++) {
    const z = mix(FAR + 30, BACK - 10, r());
    const [px, py] = pr(mix(xl, xr, r()), FRIM, z);
    const s = sOf(z);
    ell(g, k % 3 ? rgb(blend(MOSS[0], MOSS[2], r() * 0.7), 0.5) : rgb([84, 60, 38], 0.45), px, py, (30 + r() * 60) * s, (3 + r() * 5) * s);
  }
  for (let x = xl; x < xr; x += 12 + r() * 14) {
    const z = FAR + 36 + Math.sin(x / 90) * 6 + (r() - 0.5) * 6;
    const [px, py] = pr(x, FRIM, z);
    ell(g, rgb(blend([92, 70, 44], [130, 100, 62], r()), 0.45), px, py, 12 + r() * 14, 1.8 + r() * 1.6);
  }
  for (let k = 0; k < 520; k++) {
    const z = mix(FAR + 20, BACK - 10, r());
    const [px, py] = pr(mix(xl, xr, r()), FRIM, z);
    const s = sOf(z);
    if (r() < 0.8) ell(g, rgb(MUDC.leaf[Math.floor(r() * 5)], 0.85), px, py, (2.4 + r() * 1.8) * s, 0.9 * s, r() * 3);
    else {
      const w = (2 + r() * 3) * s;
      ell(g, 'rgba(8,6,4,.4)', px + 0.6, py + 0.5, w, w * 0.4);
      ell(g, rgb(blend(J.STONE[1], J.STONE[2], r())), px, py, w, w * 0.5);
    }
  }
  for (let k = 0; k < 10; k++) {
    const x = mix(xl, xr, r());
    const list = [];
    let xx = x;
    for (let z = FAR + 30 + r() * 30; z < FAR + 90 + r() * 40; z += 8) {
      list.push(pr(xx, FRIM, z));
      xx += (r() - 0.5) * 20;
    }
    seg(g, 'rgba(6,4,2,.4)', 2.6, list.map(([px, py]) => [px + 0.8, py + 1]));
    seg(g, rgb(BARK[1]), 1.9, list);
  }
  g.fillStyle = vgrad(g, yb, yb + (yf - yb) * 0.5, [[0, 'rgba(6,10,6,.5)'], [1, 'rgba(6,10,6,0)']]);
  g.fillRect(xl - 400, yb - 2, xr - xl + 800, (yf - yb) * 0.5 + 2);
  g.restore();
  // What stands on it, far first: his spoil heaps, a fallen trunk, the jungle's low plants taking the bank back.
  const items = [];
  for (const [x, z, w, h] of [[40, 262, 130, 21], [318, 248, 92, 15], [700, 276, 156, 25], [986, 254, 86, 14], [-60, 300, 100, 16], [520, 300, 80, 12]]) items.push([z, () => spoil(g, x, z, w, h, r)]);
  items.push([236, () => fallenLog(g, 450, 566, 236, 6.5, r)]);
  for (let x = xl + r() * 30; x < xr; x += 22 + r() * 46) {
    const z = mix(FAR + 44, BACK - 24, r());
    const t = r();
    const sz = r();
    items.push([z, () => onPlaneAt(g, z, x, () => {
      const y = FRIM + 2;
      if (t < 0.34) J.bush(g, x, y, 14 + sz * 14, r);
      else if (t < 0.5) J.monstera(g, x, y, 18 + sz * 10, r);
      else if (t < 0.66) J.ear(g, x, y, 16 + sz * 10, r);
      else if (t < 0.8) J.heli(g, x, y, 18 + sz * 8, r);
      else J.fern(g, x, y, 14 + sz * 10, r);
    })]);
  }
  // The hedge's own low growth spilling out over the bank's back edge, so its foot is never a ruled line.
  for (let x = xl; x < xr; x += 9 + r() * 15) {
    const z = BACK - 6 - r() ** 2 * 34;
    const t = r();
    const sz = r();
    items.push([z, () => onPlaneAt(g, z, x, () => (t < 0.5 ? J.fern(g, x, FRIM + 2, 9 + sz * 10, r) : J.bush(g, x, FRIM + 3, 8 + sz * 9, r)))]);
  }
  items.sort((a, b) => b[0] - a[0]);
  for (const [, fn] of items) fn();
  // The spade stuck in the biggest heap.
  {
    const [sx, sy] = pr(714, FRIM - 22, 276);
    seg(g, 'rgba(8,6,4,.4)', 2.4, [[sx + 2, sy + 2], [sx + 18, sy - 28]]);
    seg(g, rgb(WOOD.mid), 2, [[sx, sy], [sx + 16, sy - 30]]);
    seg(g, rgb(WOOD.lite), 3.4, [[sx + 13, sy - 31], [sx + 20, sy - 28]]);
    shape(g, [[sx - 4, sy + 1], [sx + 3, sy - 4], [sx + 6, sy + 1], [sx, sy + 6]], '#646668');
  }
}
// The jungle over the far bank: Rootwater's trunks well apart (its own background shows between them), hedges at the back; past the
// bluffs' ends the ground is theirs.
function rimJungle(g) {
  const r = seeded(6161);
  // (Dec 9: each thing on its own place, so the long west stretch keeps its lean.)
  for (let x = LEFT - 1500; x < 2600; x += 24 + r() * 30) {
    const w = 20 + r() * 16;
    onPlaneAt(g, BACK - 4, x, () => J.bush(g, x, groundY(x) + 3, w, r));
  }
  for (let x = LEFT - 1400; x < 2500; x += 120 + r() * 170) {
    const y = groundY(x);
    const k = r();
    onPlaneAt(g, 300, x, () => {
      if (k < 0.6) {
        const w = 22 + r() * 22;
        J.trunkBark(g, x, -700, y, w, r);
        J.mossOn(g, x, -700, y, w, r);
      } else if (k < 0.82) J.palm(g, x, y, 190 + r() * 90, r);
      else J.treefern(g, x, y, 80 + r() * 40, r);
    });
  }
  for (let k = 0; k < 13; k++) {
    const x = LEFT - 400 + r() * (3400 - LEFT - 400);
    onPlaneAt(g, 300, x, () => J.liana(g, x, -300, 300 + r() * 240, r));
  }
  // The hedge's dark inside behind its bushes' feet (the sky showed through in slits under them).
  {
    const [a, b] = [LEFT - 90, LIP_R + 420];
    g.beginPath();
    g.moveTo(...pr(a, FRIM + 8, BACK - 2));
    for (let x = a; x <= b; x += 6) g.lineTo(...pr(x, FRIM - 9 - 4 * Math.sin(x / 19) - 3 * Math.sin(x / 7.3 + 1), BACK - 2));
    g.lineTo(...pr(b, FRIM + 8, BACK - 2));
    g.fillStyle = rgb(blend(LEAF.dark, [0, 0, 0], 0.35));
    g.fill();
  }
  farBank(g);
}

// --- The lips: the jungle floor each side of the pit; their faces toward the arena are the bluffs ---
// z runs along a bluff, h is the depth under the lip (RIM), the offset pushes toward the arena.
// Below the bank the bluffs take the far wall's own rows, so where they meet (the bench too) every point is shared.
const SIDE_H = [0, 1.2, 3, 5.5, 9, 14, 20, 28, 38, 50, 64, 80, 98, 118, 140, 164, 188, 200, 206, ...FAR_H.map((h) => h + FRIM - RIM)];
const BANK_H = FRIM - RIM;
const PIT_H = TRENCH - RIM;
const SIDE_Z = [];
for (let z = NEAR; z <= BACK; z += 8) SIDE_Z.push(z);
if (SIDE_Z[SIDE_Z.length - 1] < BACK) SIDE_Z.push(BACK);
const SIDE_GUL = [-1, 1].map((side) => {
  const r = seeded(side < 0 ? 7070 : 7171);
  const out = [];
  for (let z = NEAR + r() * 30; z < BACK; z += 34 + r() * 40) out.push([z, 7 + r() * 10, 5 + r() * 10]);
  return out;
});
// Where a bluff meets the far wall at depth h under the lip: the far wall's own point at the bend.
const ENDS = new Map();
const endAt = (side, h) => {
  const k = side * (h + 1);
  let e = ENDS.get(k);
  if (!e) {
    e = farPt(xCorner(side, h), h - BANK_H);
    if (side < 0) e = [e[0] - DXL, e[1], e[2]];
    ENDS.set(k, e);
  }
  return e;
};
const zEnd = (side, h) => endAt(side, h)[2];
function sideOff(side, z, h) {
  let o = 2.4 * Math.sin(z / 23 + side) + 1.4 * Math.sin(z / 8.7 + side * 2);
  o -= 3.2 * bump((h - 5) / 6);
  o += 0.022 * h;
  o += 3 * Math.sin(z / 31 + side * 3) * smooth(10, 50, h);
  // Buttresses and bays the size of the wall, a slump scar or two half way down.
  o += (9 * Math.sin(z / 67 + side * 1.7 + h / 140) + 5 * Math.sin(z / 23 + side + h / 60)) * smooth(40, 140, h) * (1 - smooth(320, 370, h));
  o -= 8 * bump((z - (side < 0 ? 40 : 90)) / 46) * bump((h - 150) / 60) + 6 * bump((z - (side < 0 ? 150 : -20)) / 36) * bump((h - 250) / 50);
  for (const [c, w, d] of SIDE_GUL[side < 0 ? 0 : 1]) {
    o -= d * bump((z - c) / w) * (0.5 + 0.5 * smooth(0, 24, h)) * (1 - smooth(330, 360, h));
    o += d * 1.8 * bump((z - c) / (w * 2)) * smooth(320, PIT_H, h);
  }
  o += 18 * smooth(330, PIT_H, h) ** 1.6 * (0.7 + 0.3 * Math.sin(z / 37 + side));
  if (z > FAR) o += 6 * smooth(BANK_H - 20, BANK_H, h) * smooth(FAR, FAR + 40, z);
  return o;
}
// Under the bank's level the bluff bends into the far wall, the bend growing as it goes down (above it the bluff runs on back), and its
// last column lands exactly on the far wall's surface.
const sidePt = (side, z, h) => {
  const edge = side < 0 ? LIP_L : LIP_R;
  if (h <= BANK_H + 0.5) return [edge - side * sideOff(side, z, h), RIM + h, z];
  const E = endAt(side, h);
  const zz = Math.min(z, E[2]);
  const R = 40;
  const t = clamp01((zz - (E[2] - R)) / R);
  const x = edge - side * (sideOff(side, zz, h) + RF(h) * (1 - Math.sqrt(1 - t * t)));
  return [mix(x, E[0], t * t), RIM + h, zz];
};
// ---------- A lip's ground ----------
// Nov 30 (Adrian: the left lip you walk in on "too cheap"; it was one green fill with dots and tufts sprinkled evenly, a lawn): a jungle
// floor seen from above, painted big shapes first, then medium, then small. Humus dark under the trees, moss rises, drifts of dead leaves,
// canopy shade and sun pools; a trail trampled along the middle line out to the edge (where everyone walks); surface roots off the trees
// snaking across it; stones half bedded, some mossed; fallen sticks; litter in drifts; tufts and small ferns in clumps by the stones,
// roots and the trail's sides, never sprinkled. Everything mine, unseen.
const LITTER = [[150, 112, 58], [120, 84, 44], [96, 104, 50], [172, 134, 72], [84, 60, 36], [134, 120, 60]];
function lipFloor(g, side, edge, far) {
  const r = seeded(side < 0 ? 8383 : 8484);
  const P = (x, z) => pr(x, RIM, z);
  // Most of it near the pit, where the film looks.
  const X = (k = 0.8) => mix(edge, far, r() ** 1.25 * k);
  // A patch on the ground with a soft edge: three nested shapes, each a third of its colour (one hard-edged shape read as camouflage).
  const blob = (cx, cz, rx, rz, fill, n = 22, soft = true) => {
    const ph = r() * TAU;
    const k1 = 0.14 + r() * 0.16;
    const at = (q) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const w = (1 + k1 * Math.sin(a * 3 + ph) + 0.07 * Math.sin(a * 7 + ph * 2)) * q;
        pts.push(P(cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w));
      }
      return pts;
    };
    if (!soft) return shape(g, at(1), fill);
    g.globalAlpha = 0.34;
    for (const q of [1.18, 0.9, 0.62]) shape(g, at(q), fill);
    g.globalAlpha = 1;
  };
  // Big: the ground's own shapes, back to front.
  const big = [];
  for (let k = 0; k < 16; k++) big.push([mix(110, BACK, r()), () => 0, 'humus']);
  for (let k = 0; k < 26; k++) big.push([mix(NEAR + 10, 110, r()), () => 0, k % 3 ? 'moss' : 'bare']);
  for (let k = 0; k < 22; k++) big.push([mix(NEAR + 6, BACK - 40, r()), () => 0, 'leaf']);
  big.sort((a, b) => b[0] - a[0]);
  for (const [z, , kind] of big) {
    const x = X(kind === 'humus' ? 1 : 0.85);
    if (kind === 'humus') blob(x, z, 90 + r() * 160, 18 + r() * 26, rgb(blend(EARTH.humus, LEAF.deep, r() * 0.4), 0.7));
    else if (kind === 'moss') blob(x, z, 40 + r() * 110, 8 + r() * 14, rgb(blend(MOSS[0], MOSS[1], r() * 0.7), 0.5 + r() * 0.25));
    else if (kind === 'bare') blob(x, z, 30 + r() * 60, 6 + r() * 9, rgb(blend(EARTH.dark, EARTH.earth, r()), 0.6));
    else blob(x, z, 26 + r() * 70, 5 + r() * 10, rgb(blend(LITTER[0], LITTER[3], r()), 0.45 + r() * 0.2));
  }
  // The canopy's shade over it, and the sun pools where it breaks.
  for (let k = 0; k < 9; k++) blob(X(1), mix(NEAR, BACK, r()), 120 + r() * 200, 20 + r() * 40, 'rgba(6,12,8,.28)');
  // The near half lifted warmer and brighter than the back under the trees, so the floor reads lit, not one mid green.
  {
    const [, yb] = P(0, 120);
    const [, yf] = P(0, NEAR);
    g.fillStyle = vgrad(g, yb, yf, [[0, 'rgba(255,236,170,0)'], [0.6, 'rgba(255,236,170,.08)'], [1, 'rgba(255,236,170,.14)']]);
    g.fillRect(Math.min(P(far, NEAR)[0], P(edge, NEAR)[0]) - 50, yb, Math.abs(P(far, NEAR)[0] - P(edge, NEAR)[0]) + 100, yf - yb);
  }
  // Sun through the canopy: a few big warm pools, and dappled flecks in clusters round them (a jungle floor's light).
  for (let k = 0; k < 8; k++) {
    const z = mix(NEAR + 14, 200, r());
    const cx = X(0.7);
    const [px, py] = P(cx, z);
    const s = sOf(z);
    glow(g, '255,224,140', px, py, (70 + r() * 80) * s, 0.42, (12 + r() * 8) * s);
    glow(g, '255,244,196', px, py, (26 + r() * 26) * s, 0.32, (5 + r() * 3) * s);
    for (let m = 0, n = 8 + Math.floor(r() * 10); m < n; m++) {
      const [fx, fy] = P(cx + (r() - 0.5) * 140, z + (r() - 0.5) * 30);
      ell(g, `rgba(255,238,170,${(0.16 + r() * 0.2).toFixed(2)})`, fx, fy, (2 + r() * 5) * s, (0.8 + r() * 1.2) * s);
    }
  }
  // The trail: packed earth along the middle line, wandering, worn paler down its middle, its sides soft and ragged, moss creeping in.
  const ph = r() * TAU;
  const zc = (x) => 4 * Math.sin(x / 190 + ph) + 2 * Math.sin(x / 61 + ph * 2);
  // Where the moss has grown back over it, it narrows almost to nothing, so it reads as a worn way, not a stripe.
  const hw = (x) => (12 + 3 * Math.sin(x / 90 + ph) + 1.6 * Math.sin(x / 27) + 1.1 * Math.sin(x / 7.3 + ph) + 0.7 * Math.sin(x / 3.1)) * (0.3 + 0.7 * smooth(-0.6, 0.4, Math.sin(x / 113 + ph * 3) + 0.5 * Math.sin(x / 41)));
  const xs = [];
  for (let x = far; side < 0 ? x <= edge - 2 : x >= edge + 2; x += side < 0 ? 6 : -6) xs.push(x);
  const strip = (k, fill) => shape(g, [...xs.map((x) => P(x, zc(x) + hw(x) * k)), ...xs.slice().reverse().map((x) => P(x, zc(x) - hw(x) * k))], fill);
  strip(1.5, rgb(EARTH.dark, 0.2));
  strip(1.22, rgb(EARTH.dark, 0.32));
  strip(1, rgb(blend(EARTH.earth, EARTH.dark, 0.3), 0.75));
  strip(0.55, rgb(blend(EARTH.earth, EARTH.ochre, 0.5), 0.45));
  strip(0.25, rgb(EARTH.lite, 0.18));
  for (let k = 0; k < 14; k++) {
    const x = X(0.9);
    blob(x, zc(x) + (r() < 0.5 ? 1 : -1) * hw(x) * (0.7 + r() * 0.4), 10 + r() * 26, 3 + r() * 4, rgb(blend(MOSS[0], MOSS[1], r() * 0.5), 0.7));
  }
  // Prints along it, faint, and pebbles kicked into it.
  for (let i = 0, x = far; side < 0 ? x < edge - 10 : x > edge + 10; i++, x -= side * (13 + r() * 4)) {
    const z = zc(x) + (i % 2 ? 2.4 : -2.4);
    const [px, py] = P(x, z);
    const s = sOf(z);
    ell(g, 'rgba(52,36,22,.22)', px, py, 3.2 * s, 1.1 * s, 0.05);
    if (r() < 0.3) ell(g, rgb(blend(EARTH.lite, [150, 150, 140], r()), 0.7), px + (r() - 0.5) * 12, py + (r() - 0.5) * 3, 1.2 * s, 0.7 * s);
  }
  // Small things, sorted back to front so the near ones overlap the far.
  const items = [];
  const add = (z, fn) => items.push([z, fn]);
  // Surface roots off the trees at the back, snaking forward across the ground and the trail.
  // (Nov 30, rating: long and straight they read as poles lying there; now shorter, snaking, diving under the soil and out again.)
  for (let k = 0; k < 11; k++) {
    let x = X(0.9);
    let z = 50 + r() * 70;
    const end = z - 40 - r() * 50;
    const w0 = 2.4 + r() * 2.4;
    const drift = (r() - 0.5) * 2;
    const wph = r() * TAU;
    const pts = [];
    for (let i = 0; z > end; i++) {
      pts.push([x + Math.sin(i * 0.3 + wph) * 3, z]);
      z -= 4;
      x += drift;
    }
    const dive = (i) => Math.sin(i * 0.45 + wph * 2) < -0.55;
    add(pts[0][1], () => {
      const n = pts.length;
      for (const [dy, c, wk] of [[1.4, 'rgba(18,12,6,.45)', 1.1], [0, rgb(BARK[1]), 1], [-0.5, rgb(BARK[3], 0.55), 0.35]]) {
        for (let i = 0; i < n - 1; i++) {
          if (dive(i)) continue;
          const t = i / (n - 1);
          const [ax, ay] = P(...pts[i]);
          const [bx, by] = P(...pts[i + 1]);
          seg(g, c, Math.max(0.4, w0 * (1 - t * 0.85) * wk * sOf(pts[i][1])), [[ax, ay + dy], [bx, by + dy]]);
        }
      }
      if (r() < 0.4) {
        const [mx, my] = P(...pts[Math.floor(n * 0.3)]);
        for (let m = 0; m < 3; m++) J.mushroom(g, mx + m * 3 - 3, my - 1, 3 + r() * 1.5);
      }
    });
  }
  // Stones half bedded: their contact shade, some with a cap of moss, a tuft at the foot.
  for (let k = 0; k < 26; k++) {
    const z = mix(NEAR + 8, BACK - 30, r() ** 1.4);
    if (Math.abs(z - zc(0)) < 9 && r() < 0.7) continue;
    const x = X();
    add(z, () => {
      const [px, py] = P(x, z);
      const s = sOf(z);
      // A rounded stone half in the ground (drawStone's cut shape read as grey chips): its shade, the body, the lit top toward the sun.
      const w = (5 + r() * 10) * s;
      const h = w * (0.42 + r() * 0.18);
      const c = blend(J.STONE[1], [96, 88, 70], r() * 0.5);
      J.contact(g, px, py, w * 1.1, 0.55);
      ell(g, rgb(blend(c, [0, 0, 0], 0.35)), px, py - h * 0.35, w, h * 0.7);
      ell(g, rgb(c), px - w * 0.06, py - h * 0.5, w * 0.9, h * 0.62);
      ell(g, rgb(blend(c, [255, 240, 210], 0.28)), px + w * 0.2, py - h * 0.78, w * 0.48, h * 0.26);
      if (r() < 0.45) ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.9), px - w * 0.25, py - h * 0.82, w * 0.5, h * 0.24);
      tuft(px + w * (r() < 0.5 ? -0.9 : 0.9), py, s);
    });
  }
  // Fallen sticks, a fork on some.
  for (let k = 0; k < 16; k++) {
    const z = mix(NEAR + 6, BACK - 40, r());
    const x = X();
    const len = 10 + r() * 26;
    const a = (r() - 0.5) * 1.6;
    add(z, () => {
      const [ax, ay] = P(x, z);
      const [bx, by] = P(x + Math.cos(a) * len, z + Math.sin(a) * len * 0.6);
      const s = sOf(z);
      seg(g, 'rgba(18,12,6,.35)', 2 * s, [[ax, ay + 1], [bx, by + 1]]);
      seg(g, rgb(blend(BARK[1], BARK[2], r())), 1.5 * s, [[ax, ay], [bx, by]]);
      if (r() < 0.5) seg(g, rgb(BARK[2]), 0.9 * s, [[mix(ax, bx, 0.6), mix(ay, by, 0.6)], [mix(ax, bx, 0.6) + 6 * s, mix(ay, by, 0.6) - 3 * s]]);
    });
  }
  // Dead leaves in drifts.
  for (let k = 0; k < 34; k++) {
    const z = mix(NEAR + 6, BACK - 30, r());
    const x = X();
    const n = 6 + Math.floor(r() * 10);
    add(z, () => {
      const s = sOf(z);
      for (let m = 0; m < n; m++) {
        const [px, py] = P(x + (r() - 0.5) * 30, z + (r() - 0.5) * 8);
        J.pleaf(g, rgb(LITTER[Math.floor(r() * LITTER.length)], 0.85), px, py, (3 + r() * 3) * s, (1.4 + r()) * s * 0.6, r() * TAU);
      }
    });
  }
  // Tufts and small ferns in clumps along the trail's sides and here and there.
  const tuft = (px, py, s) => {
    for (let m = 0, n = 3 + Math.floor(r() * 4); m < n; m++) {
      const bx = px + (m - n / 2) * 1.3 * s;
      const h = (3 + r() * 5) * s;
      curve(g, rgb(blend(MOSS[1], LEAF.lite, r() * 0.6)), 0.9, bx, py, bx + (r() - 0.5) * 2, py - h * 0.6, bx + (r() - 0.5) * h * 0.8, py - h);
    }
  };
  for (let k = 0; k < 22; k++) {
    const x = X();
    const z = r() < 0.6 ? zc(x) + (r() < 0.5 ? 1 : -1) * (hw(x) + 1 + r() * 3) : mix(NEAR + 6, BACK - 40, r());
    add(z, () => {
      const [px, py] = P(x, z);
      const s = sOf(z);
      for (let m = 0, n = 2 + Math.floor(r() * 4); m < n; m++) tuft(px + (r() - 0.5) * 16 * s, py + (r() - 0.5) * 2, s);
      if (r() < 0.35) J.fern(g, px, py, (7 + r() * 6) * s, r);
    });
  }
  items.sort((a, b) => b[0] - a[0]);
  for (const [, fn] of items) fn();
}
function lip(g, side) {
  const r = seeded(side < 0 ? 8181 : 8282);
  const edge = side < 0 ? LIP_L : LIP_R;
  const far = side < 0 ? -1500 : 2500;
  // The top: from the front (NEAR) back to the far rim, its pit edge the bluff's own rim.
  const rimLine = SIDE_Z.map((z) => {
    const [x, y, zz] = sidePt(side, z, 0);
    return pr(x, y, zz);
  });
  const top = [pr(far, RIM, BACK), ...rimLine.slice().reverse(), pr(far, RIM, NEAR)];
  shape(g, top, rgb(blend(EARTH.dark, MOSS[0], 0.55)));
  g.save();
  path(g, top);
  g.clip();
  lipFloor(g, side, edge, far);
  g.fillStyle = vgrad(g, top[0][1], top[top.length - 1][1], [[0, 'rgba(8,10,6,.35)'], [1, 'rgba(255,236,190,.08)']]);
  g.fillRect(Math.min(top[0][0], far) - 400, top[0][1], 2800, top[top.length - 1][1] - top[0][1] + 40);
  g.restore();
  // The bluff toward the arena, in relief.
  const pt = (z, h) => sidePt(side, z, h);
  // Its soil counts down from the lip, the far wall's from the bank: near the bend its colour blends into the far wall's (the bed bands stay on
  // their rows, or they step like stairs), so the corner shows one soil.
  const soilH = (c) => (c.h > BANK_H ? mix(c.h, c.h - BANK_H, smooth(zEnd(side, c.h) - 80, zEnd(side, c.h), c.u)) : c.h);
  relief(g, side < 0 ? 'left' : 'right', pt, SIDE_Z, SIDE_H, [-side, 0, 0], (c) => earthCol(c, soilH(c)), (z0, h0, z1, h1) => !(h1 > BANK_H + 0.5 && z0 >= Math.max(zEnd(side, h1), h0 > BANK_H + 0.5 ? zEnd(side, h0) : 0)), litterOn((c) => c.h > 340));
  const at = (z, h) => {
    const [x, y, zz] = pt(z, h);
    return pr(x, y, zz);
  };
  const lit = side < 0 ? 0.6 : 0.05;
  const zMax = (h) => (h > BANK_H ? zEnd(side, h) : BACK);
  for (let k = 0; k < 22; k++) {
    const h = mix(14, 370, Math.sqrt(r()));
    const z = mix(NEAR, zMax(h) - 6, r());
    faceStone(g, at(z, h), sOf(z), r, lit, h);
  }
  for (let k = 0; k < 6; k++) {
    const h = mix(12, 50, r());
    const z = mix(NEAR, zMax(h) - 6, r());
    burrow(g, at(z, h), sOf(z), r);
  }
  for (let z = NEAR + r() * 10; z < BACK - 10; z += 16 + r() * 26) hangRoot(g, at, z, 3, 6 + r() * (r() < 0.2 ? 46 : 16), 0.7 + r() * 1.6, r);
  facets(g, at, NEAR + 20, BACK - 30, [22, 350], 64, r, side < 0 ? 0.85 : 0.35, (z, h, w) => z + w < zMax(h + 14) - 8);
  // Ferns rooted in it.
  for (let k = 0; k < 14; k++) {
    const h = mix(40, 330, r());
    const z = mix(NEAR + 10, zMax(h) - 10, r());
    const [x, y, zz] = pt(z, h);
    onPlane(g, zz, () => {
      J.fern(g, x, y + 1, 6 + r() * 6, r);
    });
  }
  rimShoulder(g, (z, d) => {
    const [x, y, zz] = pt(z, 0);
    return pr(x - side * 1.2, y + d, zz);
  }, SIDE_Z, r);
  // Ferns along the lip's edge, bushes further back.
  for (let z = BACK - 6; z > -40; z -= 13 + r() * 12) {
    onPlane(g, z, () => {
      const x = edge + side * (4 + r() * 10);
      if (z > 180) J.bush(g, x + side * r() * 20, RIM + 3, 20 + r() * 16, r);
      else J.fern(g, x, RIM + 2, 13 + r() * 10, r);
    });
  }
  // The front toward you, its pit end the bluff's own front edge: the same soil and beds as the bluff, so the corner is one ground turning,
  // and the jungle's edge over it (it was a dark face under a ruled turf line, cut off at the corner). The intro film shows it close.
  onPlane(g, NEAR, () => {
    const ends = SIDE_H.map((h) => [sidePt(side, NEAR, h)[0], RIM + h]);
    const [a, b] = [Math.min(far, edge) - 30, Math.max(far, edge) + 30];
    const pts = [[far, RIM], ...ends, [ends[ends.length - 1][0], BOT], [far, BOT]];
    g.save();
    path(g, pts);
    g.clip();
    g.fillStyle = vgrad(g, RIM, BOT, HOR.filter(([h]) => h <= 500).map(([h, c]) => [h / (BOT - RIM), rgb(c.map((v) => v * 0.72))]).filter(([u]) => u <= 1));
    g.fillRect(a, RIM, b - a, BOT - RIM);
    for (let h = 22, k = 0; h < BOT - RIM; h += 11 + r() * 24, k++) {
      const th = 4 + r() * 9;
      const ph = r() * TAU;
      g.fillStyle = k % 2 ? 'rgba(206,168,118,.13)' : 'rgba(30,18,12,.22)';
      g.beginPath();
      for (let x = a; x <= b; x += 10) g.lineTo(x, RIM + h + Math.sin(x / 61 + ph) * 5 + Math.sin(x / 17 + ph * 2) * 1.6);
      for (let x = b; x >= a; x -= 10) g.lineTo(x, RIM + h + th + Math.sin(x / 53 + ph) * 5);
      g.fill();
    }
    // Nov 30: the bluff's own relief on it (it was banded earth and nothing else): gullies washed down it, the facets of harder beds,
    // stones bedded in, roots hanging in bunches where the turf overhangs (they were one every few px, a comb).
    for (let x = a + r() * 60; x < b; x += 70 + r() * 130) {
      const w = 10 + r() * 22;
      const len = 60 + r() * 220;
      g.fillStyle = vgrad(g, RIM + 6, RIM + len, [[0, 'rgba(16,10,6,.32)'], [1, 'rgba(16,10,6,0)']]);
      g.beginPath();
      g.moveTo(x - w * 0.4, RIM + 6);
      g.quadraticCurveTo(x - w * 0.7, RIM + len * 0.5, x - w * 0.15 + (r() - 0.5) * 8, RIM + len);
      g.lineTo(x + w * 0.2, RIM + len);
      g.quadraticCurveTo(x + w * 0.8, RIM + len * 0.5, x + w * 0.5, RIM + 6);
      g.fill();
      seg(g, 'rgba(236,196,140,.14)', 1.4, [[x + w * 0.55, RIM + 10], [x + w * 0.7, RIM + len * 0.45]]);
    }
    facets(g, (u, h) => [u, RIM + h], a + 20, b - 20, [24, 330], Math.round((b - a) / 26), r, side < 0 ? 0.7 : 0.3);
    for (let k = 0; k < (b - a) / 36; k++) {
      const h = mix(16, 200, r());
      faceStone(g, [a + r() * (b - a), RIM + h], 1.2, r, 0.4, h);
    }
    for (let x = a + r() * 40; x < b; x += 60 + r() * 140) {
      for (let k = 0, n = 2 + Math.floor(r() * 4); k < n; k++) {
        const rx = x + (r() - 0.5) * 22;
        const len = 10 + r() * 46;
        drape(g, [[rx, RIM + 4], [rx + (r() - 0.5) * 8, RIM + len * 0.5], [rx + (r() - 0.5) * 14, RIM + len]], 0.8 + r() * 1.6, r, r() < 0.3);
      }
    }
    // The corner turning into the bluff: the light of its side coming on over the last stretch.
    g.fillStyle = hgrad(g, edge + side * 70, edge, side < 0 ? [[0, 'rgba(255,206,150,0)'], [1, 'rgba(255,206,150,.16)']] : [[0, 'rgba(8,10,20,0)'], [1, 'rgba(8,10,20,.28)']]);
    g.fillRect(Math.min(edge, edge + side * 70) - 10, RIM, 90, BOT - RIM);
    g.restore();
    // Nov 30 (Adrian: "too cheap"): its edge the bluff's own rounded turf shoulder (`rimShoulder`), so the two are one rim turning the
    // corner; it was Rootwater's straight green band with even drips, a ruled line along the bottom of the walk.
    // The crest rises and dips a little along it (a straight one is a ruled line); plants overhang it in clumps, gaps between.
    const us = [];
    for (let x = Math.min(far, ends[0][0]); x <= Math.max(far, ends[0][0]); x += 3) us.push(x);
    const ph = r() * TAU;
    const lift = (x) => 2.2 + 1.4 * Math.sin(x / 41 + ph) + 0.8 * Math.sin(x / 13 + ph * 2);
    rimShoulder(g, (x, d) => [x, RIM + d - lift(x)], us, r, 'moss', true, false);
    for (let x = us[0] + r() * 30; x < us[us.length - 1] - 10; x += 16 + r() * 54) {
      const k = r();
      const y = RIM - lift(x) + 3;
      if (k < 0.45) J.fern(g, x, y, 10 + r() * 9, r);
      else if (k < 0.65) J.bush(g, x, y + 2, 9 + r() * 7, r);
      else if (k < 0.8) J.palmetto(g, x, y, 14 + r() * 8, r);
      for (let m = 0, n = 3 + Math.floor(r() * 5); m < n; m++) {
        const bx = x + (r() - 0.5) * 20;
        const h = 4 + r() * 7;
        curve(g, rgb(blend(MOSS[1], LEAF.lite, r() * 0.6)), 1, bx, y, bx + (r() - 0.5) * 3, y - h * 0.6, bx + (r() - 0.5) * h, y - h);
      }
    }
  });
}
// What washed down and lies along the walls' feet (Nov 25: the scree met the floor on a clean edge): leaves, pebbles, clods and twigs
// spilling past the toe onto the floor, grass and the odd fern in the damp, a fallen branch now and then.
// part: 0 the far wall's foot, -1 or 1 that bluff's.
function toeDebris(g, part = 0) {
  const r = seeded(4545 + part * 7);
  // Each toe point: a clump now and then, some of it up on the scree, more spilled out over the floor.
  const toes = [];
  if (!part) for (const u of FAR_U) if (u > LEFT + 30 && u < (openRight ? LIP_R + 70 : LIP_R - 30)) toes.push([(h) => farPt(u, h - BANK_H), [0, 0, -1], 176 + BANK_H]);
  if (part) for (const z of SIDE_Z) if (z > NEAR + 6 && z < zEnd(part, PIT_H) - 4) toes.push([(h) => sidePt(part, z, h), [-part, 0, 0], PIT_H]);
  for (const [at, [dx, , dz], H] of toes) {
    if (r() < 0.45) continue;
    const n = 2 + Math.floor(r() * 7);
    for (let k = 0; k < n; k++) {
      let p;
      if (r() < 0.4) {
        const [x, y, z] = at(H - r() * 40);
        p = [pr(x, y, z), sOf(z)];
      } else {
        const [x, , z] = at(H);
        const out = r() ** 1.6 * 30;
        const j = (r() - 0.5) * 10;
        const zz = z + dz * out + j * Math.abs(dx);
        p = [pr(x + dx * out + j * Math.abs(dz), TRENCH, zz), sOf(zz)];
      }
      const [[px, py], s] = p;
      const t = r();
      if (t < 0.55) ell(g, rgb(MUDC.leaf[Math.floor(r() * 5)], 0.85), px, py, (2.4 + r() * 2) * s, 0.9 * s, r() * 3);
      else if (t < 0.75) {
        const w = (1.6 + r() * 3) * s;
        ell(g, 'rgba(8,6,4,.45)', px + 0.6, py + 0.5, w, w * 0.4);
        ell(g, rgb([[104, 92, 78], [92, 70, 50], [124, 112, 96]][Math.floor(r() * 3)]), px, py - w * 0.15, w, w * 0.55);
        ell(g, 'rgba(255,236,200,.18)', px - w * 0.2, py - w * 0.35, w * 0.5, w * 0.18);
      } else if (t < 0.86) seg(g, rgb(WOOD.mid, 0.8), 0.8 * s, [[px, py], [px + (4 + r() * 7) * s, py + (r() - 0.5) * 2]]);
      else if (t < 0.97) {
        const h = (3 + r() * 5) * s;
        for (const d of [-1, 0, 1]) curve(g, rgb(blend(MOSS[1], LEAF.lite, r() * 0.4), 0.9), 0.9, px, py, px + d * 1.4, py - h * 0.6, px + d * h * 0.5, py - h);
      }
    }
  }
  for (const [x, z, len, a] of part ? [] : [[60, 120, 40, 0.1], [700, 140, 54, -0.08], [LEFT + 30, 20, 46, 1.3], [LIP_R - 26, 70, 38, 1.9]]) {
    const [ax, ay] = pr(x, TRENCH, z);
    const [bx, by] = pr(x + Math.cos(a) * len, TRENCH, z - Math.sin(a) * len);
    seg(g, 'rgba(8,5,3,.45)', 3.2, [[ax + 1, ay + 1.2], [bx + 1, by + 1.2]]);
    seg(g, rgb(BARK[1]), 2.4, [[ax, ay], [bx, by]]);
    seg(g, rgb(BARK[3], 0.5), 0.8, [[ax, ay - 0.8], [bx, by - 0.8]]);
    seg(g, rgb(BARK[1]), 1.4, [[mix(ax, bx, 0.6), mix(ay, by, 0.6)], [mix(ax, bx, 0.6) + 6, mix(ay, by, 0.6) - 4]]);
  }
}
// What stands on the left lip at the play line: trees behind, the camp, the ferns, bushes. Nov 30 (Adrian): the fox's cage and the perch
// rock gone, the lip clear for you to walk in on (perch.js).
function lipDress(g) {
  const r = seeded(9393);
  onPlane(g, 120, () => {
    for (let x = -1500; x < -120; x += 80 + r() * 90) {
      const w = 20 + r() * 24;
      J.trunkBark(g, x, -700, RIM, w, r);
      trunkFoot(g, x, RIM, w, r);
    }
    J.kapok(g, -820, RIM, r);
  });
  onPlane(g, 60, () => camp(g, LIP.camp, r));
  // Shafts of sun slanting down through the canopy onto the lip, as over the pit (Nov 30): soft, fading in from above and out at the
  // ground, each landing on a lit patch. The pit's own shafts' slope.
  onPlane(g, 40, () => {
    for (const [x0, w, a] of [[-180, 46, 0.1], [-470, 64, 0.08], [-760, 40, 0.07], [-1080, 56, 0.06]]) {
      const top = RIM - 330;
      const dx = (RIM - top) * SLOPE;
      // Three nested widths, a third of the light each, so its sides are soft (one shape had ruled edges).
      g.fillStyle = vgrad(g, top, RIM, [[0, 'rgba(255,232,170,0)'], [0.55, `rgba(255,232,170,${a})`], [0.92, `rgba(255,236,180,${a * 1.3})`], [1, 'rgba(255,236,180,0)']]);
      g.globalAlpha = 0.4;
      for (const q of [1.3, 0.9, 0.5]) {
        g.beginPath();
        g.moveTo(x0 + dx - (w / 2) * q, top);
        g.lineTo(x0 + dx + (w / 2) * q, top);
        g.lineTo(x0 + w * 0.65 * q, RIM);
        g.lineTo(x0 - w * 0.65 * q, RIM);
        g.fill();
      }
      g.globalAlpha = 1;
      glow(g, '255,226,150', x0, RIM, w * 1.4, 0.3, 7);
    }
  });
  onPlane(g, 30, () => {
    // The ferns he waits in, tall and thick.
    for (let k = 0; k < 7; k++) J.fern(g, LIP.ferns - 40 + k * 14, RIM + 2, 36 + r() * 18, r);
    J.monstera(g, LIP.ferns + 60, RIM + 2, 34, r);
    // Undergrowth behind the trail (Nov 30: it was a hedge, one round bush after another): bushes, ferns, elephant ears and palmettos of
    // every size, in clumps with the ground showing between.
    for (let x = -1400; x < -120; x += 34 + r() * 80) {
      if (Math.abs(x - LIP.ferns) < 80) continue;
      const k = r();
      if (k < 0.12) continue;
      if (k < 0.5) J.bush(g, x, RIM + 2, 12 + r() * 20, r);
      else if (k < 0.7) J.fern(g, x, RIM + 2, 18 + r() * 16, r);
      else if (k < 0.85) J.ear(g, x, RIM + 2, 16 + r() * 12, r);
      else J.palmetto(g, x, RIM + 2, 20 + r() * 14, r);
    }
  });
}

// A tree's foot on the lip (Nov 30; it stood on a ring of flat green ovals): root flares spreading out of it each side, lit on the
// sun's side, moss up the shaded flare, a climber, its shade on the ground.
function trunkFoot(g, x, y, w, r) {
  J.contact(g, x, y, w * 1.4, 0.55);
  // Each flare's crest a concave sweep down to the ground (a root, not a tent's side), the far ones smaller and darker, a root running on.
  const fins = [[-1, 0.3 + r() * 0.2, 0.22, 0.7], [1, 0.35 + r() * 0.2, 0.2, 0.7], [-1, 0.5 + r() * 0.3, 0.32 + r() * 0.12, 1], [1, 0.6 + r() * 0.3, 0.36 + r() * 0.12, 1]];
  for (const [d, reach, h, k] of fins) {
    const fx = x + d * w * 0.32;
    const tip = x + d * w * (0.45 + reach);
    const top = y - w * h - 8;
    const C = Array.from({ length: 9 }, (_, i) => [mix(fx, tip, i / 8), mix(top, y + 1, (i / 8) ** 0.5)]);
    const lit = d > 0;
    shape(g, [...C, [fx - d * 3, y + 1]], rgb(blend(lit ? BARK[2] : BARK[1], [0, 0, 0], 1 - k)));
    shape(g, [...C.slice(0, 7), [mix(fx, tip, 0.55), y + 1], [fx, y + 1]], rgb(blend(lit ? BARK[1] : BARK[0], [0, 0, 0], 1 - k), 0.55));
    seg(g, rgb(lit ? BARK[3] : BARK[2], 0.55 * k), 1.1, C);
    g.lineCap = 'round';
    curve(g, rgb(BARK[1]), 2.6 * k, tip - d * 4, y + 0.5, tip + d * 14, y - 1, tip + d * (24 + r() * 20), y + 1.5);
    g.lineCap = 'butt';
    if (!lit) shape(g, [...C.slice(1, 6).map(([px, py]) => [px, py + 2]), [mix(fx, tip, 0.55), y], [fx, y]], rgb(blend(MOSS[0], BARK[1], 0.45), 0.7));
  }
  J.climber(g, x + w * 0.1, y - 300, y - 8, w, r);
}
// Emman's camp on the left lip (Nov 30, rebuilt; it was two flat brown shapes and a black one): a lean-to of lashed poles, its roof hides
// laid over each other and sagging between the poles, a dark inside with his bedding; a rack with a hide stretched on it; the fire ring,
// cold ash and a few embers still alive (live, drawPitLive), a log to sit on, split wood stacked. Mine, unseen.
function camp(g, cx, r) {
  const y = RIM;
  J.contact(g, cx, y, 70, 0.5);
  // Open toward you: under the ridge you look in at the roof's underside running back down to the ground, dark, its hides' seams
  // closing in toward the back; his bedroll along the front of it.
  const top = y - 58;
  shape(g, [[cx - 44, top + 2], [cx + 44, top + 2], [cx + 54, y], [cx - 54, y]], vgrad(g, top, y, [[0, '#3a2818'], [0.45, '#22160d'], [1, '#100a06']]));
  for (const u of [-0.62, -0.2, 0.22, 0.6]) seg(g, 'rgba(120,88,56,.35)', 0.9, [[cx + u * 44, top + 3], [cx + u * 30, y - 12]]);
  for (let k = 0; k < 8; k++) seg(g, 'rgba(200,170,120,.18)', 0.6, [[cx - 40 + k * 10, top + 8 + (k % 2) * 3], [cx - 39 + k * 10, top + 11 + (k % 2) * 3]]);
  g.beginPath();
  g.roundRect(cx - 24, y - 10, 44, 10, 5);
  g.fillStyle = vgrad(g, y - 10, y, [[0, '#7a6446'], [1, '#3e3020']]);
  g.fill();
  for (const t of [-12, 6]) seg(g, '#c8b48a', 1.2, [[cx + t, y - 10], [cx + t + 1, y]]);
  // Its two ends: hides laced down from the ridge to the ground, the left lit, the right in its own shade.
  for (const d of [-1, 1]) {
    const pts = [[cx + d * 42, top], [cx + d * 47, top + 10], [cx + d * 60, y], [cx + d * 46, y + 0.5]];
    shape(g, pts, vgrad(g, top, y, d < 0 ? [[0, '#a07a50'], [1, '#6a4e32']] : [[0, '#6e5236'], [1, '#3e2c1c']]));
    seg(g, d < 0 ? 'rgba(255,230,180,.4)' : 'rgba(255,230,180,.15)', 1, [[cx + d * 42, top], [cx + d * 60, y]]);
  }
  // Its mouth isn't a box: the hide hangs ragged off the ridge in front, a fern or two grown up against the corners.
  shape(g, [[cx - 46, top + 2], [cx + 46, top + 2], [cx + 44, top + 9], [cx + 30, top + 12], [cx + 12, top + 8], [cx - 6, top + 13], [cx - 26, top + 9], [cx - 44, top + 11]], vgrad(g, top, top + 13, [[0, '#9a7650'], [1, '#5e442c']]));
  for (const d of [-1, 1]) J.fern(g, cx + d * 52, y + 1, 16 + r() * 6, r);
  // The poles: two forked uprights at the front, the ridge pole, the roof's hide lapped over it, lashings.
  for (const d of [-1, 1]) logV(g, cx + d * 40 - 2.5, top - 4, y, 5);
  shape(g, [[cx - 50, top - 3], [cx + 50, top - 3], [cx + 48, top + 4], [cx - 48, top + 5]], vgrad(g, top - 3, top + 5, [[0, '#b48a5a'], [1, '#6e5034']]));
  logH(g, cx - 52, cx + 52, top, 3.2, r, true);
  for (const d of [-1, 1]) for (let k = 0; k < 3; k++) seg(g, '#c8b48a', 0.9, [[cx + d * 40 - 4, top - 2 + k * 1.6], [cx + d * 40 + 4, top - 1 + k * 1.6]]);
  // The drying rack behind, a hide laced into it.
  const rx = cx - 110;
  for (const d of [-1, 1]) logV(g, rx + d * 18 - 2, y - 46, y, 4);
  logH(g, rx - 24, rx + 24, y - 44, 2.4, r, false);
  shape(g, [[rx - 13, y - 40], [rx + 13, y - 41], [rx + 15, y - 14], [rx + 6, y - 9], [rx - 7, y - 10], [rx - 15, y - 16]], '#8e6a44');
  shape(g, [[rx - 9, y - 37], [rx + 9, y - 38], [rx + 11, y - 17], [rx - 11, y - 18]], '#a37c50');
  for (let k = 0; k < 5; k++) seg(g, '#c8b48a', 0.6, [[rx - 15 + k * 7, y - 41], [rx - 13 + k * 7, y - 37]]);
  // The fire ring: stones round a bed of ash, charred ends of wood in it.
  const fx = cx + 90;
  ell(g, 'rgba(14,10,6,.5)', fx, y - 3, 20, 4.4);
  ell(g, '#6f6a62', fx, y - 4, 13, 2.8);
  ell(g, '#8e8880', fx - 2, y - 4.6, 8, 1.6);
  for (let k = 0; k < 4; k++) beam(g, fx - 10 + k * 5, y - 4 + (k % 2), fx + 8 - k * 4, y - 7, 2.2, '#1e1610');
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    if (Math.sin(a) < -0.2) continue;
    drawStone(g, fx + Math.cos(a) * 16 - 3.5, y - 5 + Math.sin(a) * 3.2, 7, 4.5, blend(J.STONE[1], J.STONE[2], r()), r);
  }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    if (Math.sin(a) >= -0.2) continue;
    drawStone(g, fx + Math.cos(a) * 16 - 3.5, y - 5 + Math.sin(a) * 3.2, 7, 4.5, blend(J.STONE[1], J.STONE[2], r()), r);
  }
  // A log to sit on, split wood stacked against the lean-to.
  logH(g, fx + 26, fx + 66, y - 5, 4.5, r, true);
  // The stack: split lengths lying along the lean-to's side, their bark and split faces, not a wall of round ends.
  for (let k = 0; k < 6; k++) {
    const lx = cx + 44 + (k % 3) * 2 + (k > 2 ? 3 : 0);
    const ly = y - 3 - Math.floor(k / 3) * 5 - (k % 3) * 0.6;
    const len = 26 + ((k * 7) % 9);
    shape(g, [[lx, ly - 2.6], [lx + len, ly - 2.2], [lx + len + 1, ly + 2], [lx, ly + 2.2]], rgb(k % 2 ? BARK[1] : BARK[2]));
    seg(g, rgb(WOOD.lite, 0.7), 1, [[lx + 1, ly - 2.2], [lx + len - 1, ly - 1.8]]);
    shape(g, [[lx + len - 1, ly - 2.4], [lx + len + 2, ly - 1], [lx + len + 2, ly + 1.8], [lx + len - 1, ly + 2.2]], rgb(blend(WOOD.cut, WOOD.mid, 0.45)));
  }
}
// The right lip (Nov 29, mine): where Emman waits in "Already There". Tall trunks and a kapok behind, the ferns he crouches in (their
// front half is drawn live over him, `drawHideFerns`), a monstera, bushes along it, moss and roots at the edge.
function lipDressR(g) {
  const r = seeded(9494);
  onPlane(g, 120, () => {
    for (let x = LIP_R + 150; x < 2000; x += 80 + r() * 90) {
      const w = 20 + r() * 24;
      J.trunkBark(g, x, -700, RIM, w, r);
      J.mossOn(g, x, -700, RIM, w, r);
    }
    J.kapok(g, 1560, RIM, r);
  });
  onPlane(g, 60, () => {
    for (let x = LIP_R + 90; x < 2000; x += 50 + r() * 60) J.bush(g, x, RIM + 2, 22 + r() * 18, r);
    J.treefern(g, LIP.hide + 150, RIM, 80, r);
  });
  onPlane(g, 30, () => {
    for (let k = 0; k < 7; k++) J.fern(g, LIP.hide - 50 + k * 16, RIM + 2, 34 + r() * 16, r);
    J.monstera(g, LIP.hide + 80, RIM + 2, 32, r);
    for (let x = LIP_R + 40; x < 2000; x += 30 + r() * 40) if (Math.abs(x - LIP.hide) > 100) J.bush(g, x, RIM + 2, 16 + r() * 14, r);
  });
}
// The front of his ferns, over him (perch.js): baked once, darkened to the lip's light, stirring a little.
let hideFerns = null;
// lean: the ferns bent about their foot (perch.js: they shiver once as he turns his head, Dec 6).
export function drawHideFerns(g, now, lean = 0) {
  const S = 6;
  const w = 170;
  const h = 86;
  if (!hideFerns) {
    hideFerns = canvas(w * S, h * S);
    const cg = hideFerns.getContext('2d');
    cg.setTransform(S, 0, 0, S, (w / 2) * S, (h - 18) * S);
    const r = seeded(9595);
    for (let k = 0; k < 6; k++) J.fern(cg, -62 + k * 24 + r() * 8, 2, 20 + r() * 9, r);
    for (let k = 0; k < 5; k++) J.leafCluster(cg, -70 + k * 34 + r() * 10, -2, 8 + r() * 5, r);
    cg.setTransform(1, 0, 0, 1, 0, 0);
    cg.globalCompositeOperation = 'source-atop';
    cg.fillStyle = 'rgba(18,30,30,.38)';
    cg.fillRect(0, 0, hideFerns.width, hideFerns.height);
    cg.globalCompositeOperation = 'destination-out';
    cg.fillStyle = vgrad(cg, (h - 18) * S, h * S, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    cg.fillRect(0, (h - 18) * S, hideFerns.width, 18 * S);
  }
  const sway = Math.sin(now / 1500) * 0.8;
  if (!lean) return g.drawImage(hideFerns, LIP.hide - w / 2 + sway, RIM + 18 - h, w, h);
  g.save();
  g.transform(1, 0, lean, 1, -lean * (RIM + 18), 0);
  g.drawImage(hideFerns, LIP.hide - w / 2 + sway, RIM + 18 - h, w, h);
  g.restore();
}

// A sheet of colour fading in from each end over `soft`, in one piece (laid in strips, their overlaps showed as stripes).
function fadedSheet(g, x0, y0, x1, y1, soft, stops) {
  const c = canvas(Math.ceil(x1 - x0), Math.ceil(y1 - y0));
  const cg = c.getContext('2d');
  cg.fillStyle = vgrad(cg, 0, c.height, stops);
  cg.fillRect(0, 0, c.width, c.height);
  cg.globalCompositeOperation = 'destination-in';
  const k = soft / c.width;
  cg.fillStyle = hgrad(cg, 0, c.width, [[0, 'rgba(0,0,0,0)'], [k, '#000'], [1 - k, '#000'], [1, 'rgba(0,0,0,0)']]);
  cg.fillRect(0, 0, c.width, c.height);
  g.drawImage(c, x0, y0, x1 - x0, y1 - y0);
}
// ---------- The world, back to front ----------
// side 1: Area 9's picture once you're past the pit: no right lip (its land is the road's, drawn live) and no fig (drawn live with it).
function paintWorld(g, side = 0) {
  LANTERNS.length = 0;
  openRight = !!side;
  rimJungle(g);
  trenchFloor(g);
  farWall(g);
  westWall(g);
  // Haze over the far wall and the trench's back (Nov 25): lower contrast and cooler, so the play floors stand off it.
  {
    const [, yt] = pr(0, FRIM, FAR);
    const [, yb] = pr(0, TRENCH, DZ + 10);
    // (Nov 25: faded out toward each bluff, which isn't hazed, so the two never meet on a line.)
    const [xl] = pr(LEFT, FRIM, FAR);
    const [xr] = pr(LIP_R, FRIM, FAR);
    fadedSheet(g, xl - 20, yt - 2, xr + (openRight ? 420 : 20), yb, 170, [[0, 'rgba(70,88,80,.4)'], [0.6, 'rgba(56,72,68,.42)'], [1, 'rgba(46,58,58,0)']]);
  }
  // The left bluff, its lip, its camp and the ledge, painted where they always were and moved DXL left (Dec 9).
  g.save();
  g.translate(DXL, 0);
  trueP = true;
  lip(g, -1);
  toeDebris(g, -1);
  lipDress(g);
  chuteMouth(g);
  trueP = false;
  g.restore();
  if (!side) lip(g, 1);
  toeDebris(g, 0);
  if (!side) toeDebris(g, 1);
  if (!side) lipDressR(g);
  westLamps(g);
  WEST.forEach((pl, i) => westBlock(g, pl, 1701 + i * 100));
  // (The fallen tree isn't in the picture: the fight shares it and showed the tree left of its bank on a wide screen. Emman's film draws it
  // from `bakeTree`, Dec 10.)
  // The top row's stands (furthest back), their ladders down to the stages under them. (The right one's decoy frame went with "The
  // Perch", Nov 29: Emman stands there now.)
  stand(g, P8, 801, { ladder: P8.x - 8, ladderTo: P3.y, lantern: P8.x + P8.w - 18, hideAt: P8.x + 16 });
  stand(g, P9, 901, { ladder: P9.x + P9.w + 8, ladderTo: P4.y, lantern: P9.x + 10, hideAt: P9.x + P9.w - 30 });
  // The third row: the pillars and the stump.
  pillar(g, P5, 501);
  pillar(g, P7, 701);
  stump(g, P6, 601);
  // The second row: the stages.
  stage(g, P3, 301, 'fish');
  stage(g, P4, 401, 'hide');
  // The bottom row: the banks.
  bank(g, P1, 101);
  bank(g, P2, 201);
  bank(g, P0, 1);
  // What stands at the back of the banks: the fire basket on the middle one, a stump seat, a cage of sticks, a trap chain coiled.
  onPlane(g, ZB, () => {
    const fx = FIRE.x;
    for (const d of [-1, 1]) beam(g, fx, P0.y - 30, fx + d * 10, P0.y, 2.4, '#2a2624');
    shape(g, [[fx - 10, P0.y - 34], [fx + 10, P0.y - 34], [fx + 7, P0.y - 24], [fx - 7, P0.y - 24]], '#2a2624');
    for (let k = 0; k < 4; k++) seg(g, '#4a4440', 0.8, [[fx - 9 + k * 6, P0.y - 34], [fx - 6 + k * 4, P0.y - 24]]);
    J.trunkBark(g, 380, P0.y - 14, P0.y, 22, seeded(3));
    shape(g, [[369, P0.y - 15], [391, P0.y - 15], [390, P0.y - 12], [370, P0.y - 12]], rgb(WOOD.cut));
  });
}
// The fire basket on the middle bank's back (live flames, drawPitLive).
const FIRE = { x: 610, y: 0 };
FIRE.y = pr(FIRE.x, P0.y - 34, ZB)[1];
FIRE.sx = pr(FIRE.x, 0, ZB)[0];

// ---------- The light ----------
// Shafts through the canopy, slanting down to the left from high on the right: [x where the shaft is at y 0, width]. Where each lands
// it leaves a pool.
const SLOPE = 0.55;
// Dec 9: more over the west stretch, so the run goes in and out of the sun.
const SHAFTS = [[370, 44], [640, 58], [880, 46], [1080, 40], [130, 30], [-260, 40], [-660, 54], [-1120, 44], [-1580, 62], [-2040, 46], [-2440, 52]];
const shaftAt = (x, y) => {
  let s = 0;
  for (const [x0, w] of SHAFTS) {
    const cx = x0 - y * SLOPE;
    s = Math.max(s, clamp01(1 - Math.abs(x - cx) / (w * 0.6)));
  }
  return s;
};
// The sun on the world at x, y (0 shade, 1 sun) for the bodies: the shafts, a little light near the rim, nothing deep down.
export const PIT_SHADE = 0.24;
export function pitSun(x, y) {
  const open = clamp01((360 - y) / 300);
  return clamp01(shaftAt(x, y) * (0.6 + 0.4 * open) + open * 0.25);
}
const LQ = 4;
// tops: floors besides the pit's own whose tops take the sky (Area 9's stair, painted on its own layer).
// (Dec 9: the ledge stands with the left bluff, DXL left; the west stretch's floors take the sky too.)
const LEDGE_AT = () => ({ ...LEDGE, x: LEDGE.x + DXL });
function lightWorld(W, q, l, t, tops = [...PLAT, ...WEST]) {
  const lw = Math.ceil(W.width / q / LQ) + 1;
  const lh = Math.ceil(W.height / q / LQ) + 1;
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / LQ, 0, 0, 1 / LQ, -l / LQ, -t / LQ);
  const W0 = l - 40;
  const WW = lw * LQ + 80;
  // The pit darker and cooler the deeper it goes; the jungle on the rim in the open.
  mg.fillStyle = vgrad(mg, -200, 640, [[0, 'rgb(250,244,228)'], [(RIM + 200) / 840, 'rgb(238,234,216)'], [(260 + 200) / 840, 'rgb(214,214,198)'], [(420 + 200) / 840, 'rgb(184,190,178)'], [(TRENCH + 200) / 840, 'rgb(128,138,138)'], [1, 'rgb(80,88,94)']]);
  mg.fillRect(W0, t - 40, WW, lh * LQ + 80);
  // Tops look up at the sky, so they take more of it than the faces under them (Nov 25: the floors read flat; the top must be the
  // brightest thing on each block).
  mg.globalCompositeOperation = 'lighten';
  for (const pl of tops) {
    const deep = clamp01((pl.y - 195) / 225);
    mg.fillStyle = `rgb(${Math.round(240 - deep * 18)},${Math.round(236 - deep * 18)},${Math.round(218 - deep * 16)})`;
    path(mg, topQuad(pl.x - 4, pl.x + pl.w + 4, pl.y - 1, -DZ - 2, DZ));
    mg.fill();
  }
  mg.fillStyle = vgrad(mg, pr(0, TRENCH, FAR)[1], pr(0, TRENCH, NEAR)[1], [[0, 'rgb(150,156,146)'], [0.5, 'rgb(186,184,166)'], [1, 'rgb(160,160,146)']]);
  path(mg, [pr(LEFT - 900, TRENCH, FAR), pr(2400, TRENCH, FAR), pr(2400, TRENCH, NEAR), pr(LEFT - 900, TRENCH, NEAR)]);
  mg.fill();
  // The far wall pushed back into the shade.
  mg.globalCompositeOperation = 'multiply';
  // (Nov 25: in slices fading out toward each bluff, so the shade never ends on a ruled line where the walls meet.)
  fadedSheet(mg, pr(LEFT, FRIM, FAR)[0] - 20, pr(0, FRIM, FAR + 26)[1], pr(LIP_R, FRIM, FAR)[0] + (openRight ? 420 : 20), pr(0, TRENCH, FAR)[1] + 14, 190, [[0, 'rgb(156,162,160)'], [0.75, 'rgb(104,114,120)'], [1, 'rgb(255,255,255)']]);
  // Occlusion: under every top's lip down its front, under the decks onto what's below, at the posts' and blocks' feet.
  const AO = '48,56,84';
  for (const pl of [P0, P1, P2, P5, P7, ...WEST]) glow(mg, AO, ...pr(pl.x + pl.w / 2, pl.y + 26, -DZ), pl.w * 0.6, 0.45, 16);
  glow(mg, AO, ...pr(P6.x + P6.w / 2, P6.y + 40, -DZ), P6.w * 0.6, 0.4, 24);
  for (const pl of [P3, P4, P8, P9]) {
    glow(mg, AO, ...pr(pl.x + pl.w / 2, pl.y + 22, 0), pl.w * 0.66, 0.6, 18);
    // The deck's shadow slanting down-left onto whatever is under it.
    const under = [P0, P1, P2, P3, P4, P5, P6, P7].filter((p) => p.y > pl.y + 20 && p.x < pl.x + pl.w - (p.y - pl.y) * SLOPE && p.x + p.w > pl.x - (p.y - pl.y) * SLOPE).sort((a, b) => a.y - b.y)[0];
    if (under) glow(mg, AO, ...pr(pl.x + pl.w / 2 - (under.y - pl.y) * SLOPE, under.y, 0), pl.w * 0.55, 0.5, 9);
  }
  for (const pl of [...PLAT, ...WEST]) glow(mg, AO, ...pr(pl.x + pl.w / 2, TRENCH, 0), pl.w * 0.7, 0.5, 14);
  // The pit's inside corners, where the bluffs bend into the far wall, and along the scree at each bluff's foot.
  for (const side of [-1, 1]) {
    const x = side < 0 ? LEFT : LIP_R;
    glow(mg, AO, ...pr(x - side * 30, 440, FAR - 10), 90, 0.4, 60);
    glow(mg, AO, ...pr(x - side * 20, TRENCH - 20, 60), 120, 0.35, 30);
  }
  // The shafts: the map lifted to full where they fall (lighten), so the sun's patches read through the shade.
  mg.globalCompositeOperation = 'lighten';
  for (const [x0, w] of SHAFTS) {
    mg.fillStyle = 'rgb(214,208,190)';
    mg.beginPath();
    mg.moveTo(x0 - w / 2 + 200 * SLOPE, -200);
    mg.lineTo(x0 + w / 2 + 200 * SLOPE, -200);
    mg.lineTo(x0 + w / 2 - 640 * SLOPE, 640);
    mg.lineTo(x0 - w / 2 - 640 * SLOPE, 640);
    mg.fill();
  }
  // Warm added: the sun's gold where the shafts land on tops, its pools, the lanterns, the fire, the rim's last light on the right.
  ag.fillStyle = '#000';
  ag.fillRect(W0, t - 40, WW, lh * LQ + 80);
  ag.globalCompositeOperation = 'lighter';
  for (const pl of [...PLAT, ...WEST]) {
    for (let x = pl.x; x <= pl.x + pl.w; x += 8) {
      const s = shaftAt(x, pl.y);
      if (s > 0.05) glow(ag, '255,200,120', ...pr(x, pl.y, 0), 14, 0.16 * s, 6);
    }
  }
  for (const [x0] of SHAFTS) {
    const y = TRENCH;
    glow(ag, '255,214,150', ...pr(x0 - y * SLOPE, y, 20), 50, 0.2, 8);
  }
  for (const [lx, ly] of LANTERNS) {
    glow(ag, '255,160,70', lx, ly, 70, 0.5, 60);
    glow(ag, '255,150,60', lx, ly + 60, 60, 0.25, 26);
  }
  // The right pillar stands out of the shafts: a little of the open sky's light on its face, so it stands off the wall as the left one does.
  glow(ag, '226,190,130', ...pr(P7.x + P7.w / 2, P7.y + 80, -DZ), 64, 0.16, 100);
  glow(ag, '255,130,50', FIRE.sx, FIRE.y, 130, 0.6, 80);
  glow(ag, '255,170,80', FIRE.sx, P0.y - 2, 90, 0.35, 12);
  glow(ag, '255,190,130', 1000, RIM - 40, 520, 0.18, 220);
  // Soften: down to half and back.
  const soft = (c) => {
    const h = canvas(Math.max(1, Math.ceil(c.width / 2)), Math.max(1, Math.ceil(c.height / 2)));
    h.getContext('2d').drawImage(c, 0, 0, h.width, h.height);
    const cg = c.getContext('2d');
    cg.setTransform(1, 0, 0, 1, 0, 0);
    cg.globalCompositeOperation = 'copy';
    cg.drawImage(h, 0, 0, c.width, c.height);
    cg.globalCompositeOperation = 'source-over';
  };
  soft(M);
  soft(A);
  // Laid over the world layer, each masked to its own pixels so the sky behind stays clean.
  const tmp = canvas(W.width, W.height);
  const tg = tmp.getContext('2d');
  const wg = W.getContext('2d');
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(W, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
  wg.globalCompositeOperation = 'source-over';
}

// ---------- The bake ----------
// Rootwater's sky and far layers as they are at its end (the pit stands past it): the jungle's.
const OFF = J.END + 1400;
const LIFT = 250;
// art.js bakeArena: g is the arena canvas, scaled and moved to the world; left, top, wide, tall the area it covers.
export function bakeKillPit(g, view, left, top, wide, tall) {
  const q = g.getTransform().a || 1;
  const B = canvas(Math.max(1, Math.round(wide * q)), Math.max(1, Math.round(tall * q)));
  const bg = B.getContext('2d');
  bg.setTransform(q, 0, 0, q, -(left + OFF) * q, -(top + LIFT) * q);
  drawRootBack(bg, { l: left + OFF, t: top + LIFT, w: wide, h: Math.max(120, 215 - top) }, 0);
  // A little out of focus, so the sharp pit stands off it.
  const h1 = canvas(Math.max(1, Math.round(B.width / 3)), Math.max(1, Math.round(B.height / 3)));
  h1.getContext('2d').drawImage(B, 0, 0, h1.width, h1.height);
  g.drawImage(h1, left, top, wide, tall);
  // The late sun high on the right, behind the canopy.
  glow(g, '255,214,150', left + wide * 0.86, top + tall * 0.12, wide * 0.4, 0.4, tall * 0.4);
  // The world on its own layer, lit, then laid over the sky.
  const W = canvas(Math.max(1, Math.round(wide * q)), Math.max(1, Math.round(tall * q)));
  const wg = W.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  paintWorld(wg);
  lightWorld(W, q, left, top);
  // (The pit's haze lies behind the floors now, in paintWorld: laid over everything it greyed the floors too.)
  g.drawImage(W, left, top, wide, tall);
}
// The film's picture: both lips and the whole pit as one bake from WIDE_L to WIDE_R (or the arena canvas's right edge if wider), higher
// than the arena's (the sapling's top). Drawn over the arena's own picture while the film runs.
// Dec 9: from past the far left's ferns (Emman's entrance walks in there now, "The Wallow").
export const WIDE_L = LEFT - 1000;
export const WIDE_T = -260;
// Area 9's picture (and the fight's) starts here; the film draws the west stretch from its own bake (`bakePitWest`).
const ROAD_L = -900;
export const WIDE_R = 1400;
export function bakePitWide(view, q, shake) {
  const left = WIDE_L;
  const top = Math.min(WIDE_T, view.t - shake);
  const wide = Math.max(view.l + view.w, WIDE_R) + shake - left;
  const tall = view.t + view.h + shake - top;
  const c = canvas(Math.max(1, Math.round(wide * q)), Math.max(1, Math.round(tall * q)));
  const g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, -left * q, -top * q);
  bakeKillPit(g, view, left, top, wide, tall);
  return { c, l: left, t: top, w: wide, h: tall };
}

// ---------- Area 9 (Nov 25): the pit as the start of a road ----------
// Area 9 opens where you absorbed Emman. Its world is the pit's own picture without the right lip (no sky in it: Rootwater's back is
// drawn live behind it, so it runs on past the pit); the right lip's ground is the road's land, drawn live with its own perspective (Nov
// 26: one picture from the start, since nothing hides a swap any more; the film's dissolve covers the change from the fight's). Bourbon's
// stair and The Watcher are drawn live over it (watcher.js), between the picture and the land. Baked at the road's start at no more than
// 1.5 a unit, again only if the screen or the quality changes.
// `draw`: Area 9's land past the pit, drawn by mossart.js (the page sets it); without it (the film test), Rootwater's plain ground.
// `stair`: watcher.js's drawing of the stair and The Watcher (the page sets it).
// `live`: the page draws this road picture under Emman's campaign fight and film too (Nov 29, Adrian: the fight into Area 9 unnoticeable),
// so the film skips its own wide bake.
export const PIT_ROAD = { draw: null, stair: null, live: false };
// Where the trench floor crosses a block's front, on screen (the stair's cut line; where its earth lands).
export const FLOOR_FRONT = pr(0, TRENCH, -DZ)[1];
let roadB = null;
function bakeSide(side, q, left, top, wide, tall) {
  const W = canvas(Math.max(1, Math.round(wide * q)), Math.max(1, Math.round(tall * q)));
  const wg = W.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  paintWorld(wg, side);
  lightWorld(W, q, left, top);
  return { c: W, l: left, t: top, w: wide, h: tall };
}
// eye: what the camera shows (the lens's rect); road.land: its solid ground past the pit, [x0, x1, y, kind, ramp].
export function drawPitRoad(g, road, eye, view, q, now) {
  const bq = Math.min(q, 1.5);
  // Rebaked for a new view size or a sharper quality; a step down keeps the sharper one (Dec 5: each step rebaked the whole pit mid-run).
  const key = `${Math.round(view.w)},${Math.round(view.h)}`;
  if (roadB?.key !== key || roadB.q < bq) {
    const top = Math.min(-330, view.t - 80);
    // From the film's left edge: it looks over the left lip in this same picture.
    const l0 = Math.min(ROAD_L, VX - view.w / 2 - 80);
    roadB = { key, q: bq, B: bakeSide(1, bq, l0, top, LIP_R + 140 - l0, 720 - top) };
  }
  g.save();
  g.translate(-OFF, -LIFT);
  drawRootBack(g, { l: eye.l + OFF, t: eye.t + LIFT, w: eye.w, h: Math.max(120, 215 - eye.t) }, now);
  g.restore();
  const b = roadB.B;
  g.drawImage(b.c, b.l, b.t, b.w, b.h);
  PIT_ROAD.stair?.(g, eye, now, false);
  if (PIT_ROAD.draw) PIT_ROAD.draw(g, road, eye, now);
  else drawGroundOf(g, road.land, 'pit', eye.l, eye.l + eye.w, now);
  PIT_ROAD.stair?.(g, eye, now, true);
  drawPitLive(g, now);
}
// The film's west stretch (Dec 9): the world from WIDE_L to WEST_END, no sky (drawn over the page's picture of the pit, which has it
// live), its right end faded out over the road picture's start, so the two never meet on a line. q as Area 9's (its reliefs are kept).
export const WEST_END = -560;
export function bakePitWest(q) {
  const bq = Math.min(q, 1.5);
  const top = -330;
  const B = bakeSide(1, bq, WIDE_L, top, WEST_END - WIDE_L, 720 - top);
  const g = B.c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-out';
  const x0 = (WEST_END - 200 - WIDE_L) * bq;
  g.fillStyle = hgrad(g, x0, B.c.width, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
  g.fillRect(x0, 0, B.c.width - x0, B.c.height);
  g.globalCompositeOperation = 'source-over';
  return B;
}
// The fallen tree on its own layer, lit by the pit's light as if it were in the picture (Dec 10): Emman's film draws it after the crocs
// behind it and before you. Returns { c, l, t, w, h } in world units.
export function bakeTree(q) {
  const [l, t, w, h] = [TREE.x0 - 90, TREE.y1 - 80, TREE.x1 - TREE.x0 + 130, TRENCH + 24 - (TREE.y1 - 80)];
  const W = canvas(Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q)));
  const wg = W.getContext('2d');
  wg.setTransform(q, 0, 0, q, -l * q, -t * q);
  fallenTree(wg);
  lightWorld(W, q, l, t);
  return { c: W, l, t, w, h };
}
// Bourbon's stair (Area 9): each column as the pit's right pillar is painted (`pillar`), on its own layer, lit by the pit's own light
// as if it stood there, cut off at the trench floor so it can come up out of it (watcher.js draws them risen as far as the film says).
// Returns [{ c, l, t, w, h, foot }] in world units; `foot`: where the trench floor crosses the column's front, the cut line.
export function bakeStair(q) {
  return PIT_STAIR.map(([x0, x1, y], i) => {
    const pl = { x: x0, y, w: x1 - x0 };
    const l = x0 - 70;
    const t = y - 60;
    const w = x1 - x0 + 140;
    const h = TRENCH + 30 - t;
    const W = canvas(Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q)));
    const wg = W.getContext('2d');
    wg.setTransform(q, 0, 0, q, -l * q, -t * q);
    pillar(wg, pl, 1301 + i * 100);
    lightWorld(W, q, l, t, [pl]);
    return { c: W, l, t, w, h, foot: FLOOR_FRONT };
  });
}

// ---------- The Sniper's step down the left bank ----------
// Nov 30 (Adrian picked "down the bank in two short moves" for "Already There"): a crib ledge shored against the left bluff, one row
// under the lip, built as his hideout is but bare; you drop onto it, then hop and dash to the left pillar (Emman's step is his hideout's
// roof). Art only: no floor in the fight or on Area 9's road. Its place and look mine, unseen.
export const LEDGE = { x: -104, y: 195, w: 74 };
function ledge(g, pl) {
  const r = seeded(1501);
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const cy = y + 8;
  const pts = [[x0, y], [x1, y], [x1, TRENCH + 4], [x0, TRENCH + 4]];
  const paint = (c) => cribPaint(c, x0, x1, cy, 1502, false);
  layerShade(g, pts, y, x0, x1);
  seenSide(g, pts, x0, x1, cy, TRENCH + 2, paint);
  deckTop(g, x0, x1, y, 1505);
  onPlane(g, -DZ, () => {
    g.save();
    path(g, [[x0 - 9, cy + 12], [x0, cy - 4], [x1, cy - 4], [x1 + 9, cy + 12], [x1 + 9, TRENCH + 12], [x0 - 9, TRENCH + 12]]);
    g.clip();
    paint(g);
    g.restore();
    // Moss in the joints, here and there up the face.
    for (const [yc] of cribRows(cy)) {
      if (r() < 0.5) continue;
      const x = mix(x0 + 14, x1 - 10, r());
      ell(g, rgb(MOSS[0], 0.85), x, yc - CRIB_R, 5 + r() * 7, 2);
      ell(g, rgb(MOSS[1], 0.55), x - 1, yc - CRIB_R - 0.8, 3 + r() * 3, 1);
    }
    // Its corner posts, as his hideout's.
    for (const x of [x0 + 3, x1 - 3]) logV(g, x - 3.5, cy - 4, TRENCH + 2, 7);
  });
}

// ---------- Emman's hideout: Area 9's step out of the pit ----------
// Nov 26, later (Adrian picked "Emman's log crib tower": "make it really look like it was Emman's hideout", good and 3D): a tower of his
// banks' own crib (`cribPaint`) from the trench up against the right wall, roofed with his stands' planks (`deckTop`), the roof the
// floor you land on. A low door with a hide for a curtain and his lamp inside, a shooting slit, a boar's skull over the door, a pelt nailed
// up, two of his traps on pegs, his ladder up the front; at the back of the roof a woven blind, a spear against it, a rolled bedroll.
// Everything in it mine, unseen. Baked once on its own layer, lit by the pit's light (`lightWorld`); only the lamps flicker live.
const HIDE_DOOR = { x0: PIT_STEP[0] + 30, x1: PIT_STEP[0] + 66, top: TRENCH - 60 };
function hideout(g, pl) {
  const r = seeded(1401);
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const cy = y + 8;
  const pts = [[x0, y], [x1, y], [x1, TRENCH + 4], [x0, TRENCH + 4]];
  const paint = (c) => cribPaint(c, x0, x1, cy, 1402, false);
  layerShade(g, pts, y, x0, x1);
  // The roof's back: the blind on its rail, a spear leaning on it.
  const by = y - 36;
  onPlane(g, DZ - 2, () => {
    for (const x of [x0 + 6, (x0 + x1) / 2, x1 - 6]) logV(g, x - 2.5, by - 4, y, 5);
    g.save();
    g.beginPath();
    g.rect(x0 + 2, by, pl.w - 4, y - by - 10);
    g.clip();
    g.fillStyle = rgb(blend(WOOD.dark, LEAF.deep, 0.3));
    g.fillRect(x0, by, pl.w, 40);
    for (let k = 0; k < 6; k++) {
      const yy = by + 3 + k * 5;
      seg(g, rgb(blend(WOOD.mid, WOOD.lite, (k % 2) * 0.5)), 2.2, Array.from({ length: Math.ceil(pl.w / 8) + 1 }, (_, i) => [x0 + i * 8, yy + ((i + k) % 2 ? 1.4 : -1.4)]));
    }
    g.restore();
    for (let k = 0; k < 8; k++) J.leafCluster(g, x0 + 8 + r() * (pl.w - 16), by + 2 + r() * 12, 12 + r() * 8, r);
    logH(g, x0, x1, y - 12, 2.6, r, false);
    seg(g, 'rgba(6,4,2,.4)', 3, [[x1 - 22, y - 1], [x1 - 6, by - 26]]);
    seg(g, rgb(WOOD.lite), 2.2, [[x1 - 24, y], [x1 - 8, by - 24]]);
    shape(g, [[x1 - 9, by - 22], [x1 - 4, by - 36], [x1 - 6, by - 21]], '#8a8f96');
    seg(g, '#c8b48a', 1, [[x1 - 11, by - 19], [x1 - 7, by - 21]]);
  });
  seenSide(g, pts, x0, x1, cy, TRENCH + 2, paint);
  deckTop(g, x0, x1, y, 1405);
  onPlane(g, DZ - 7, () => {
    // His bedroll at the back of the roof, tied twice.
    const bx = x0 + 22;
    g.beginPath();
    g.roundRect(bx, y - 11, 40, 11, 5.5);
    g.fillStyle = vgrad(g, y - 11, y, [[0, '#9a7a56'], [0.5, '#7a5c3e'], [1, '#4e3826']]);
    g.fill();
    ell(g, '#5e4430', bx + 38, y - 5.5, 3.6, 5);
    ell(g, '#3a2a1c', bx + 38, y - 5.5, 1.6, 2.6);
    for (const t of [12, 28]) seg(g, '#c8b48a', 1.4, [[bx + t, y - 11], [bx + t + 1, y]]);
    seg(g, 'rgba(255,236,200,.3)', 1, [[bx + 4, y - 9.5], [bx + 34, y - 9.5]]);
  });
  onPlane(g, -DZ, () => {
    g.save();
    path(g, [[x0 - 9, cy + 12], [x0, cy - 4], [x1, cy - 4], [x1 + 9, cy + 12], [x1 + 9, TRENCH + 12], [x0 - 9, TRENCH + 12]]);
    g.clip();
    paint(g);
    g.restore();
    const { x0: d0, x1: d1, top } = HIDE_DOOR;
    // His two lamps' warmth on the logs round them (the door's, the one under the roof).
    glow(g, '255,150,70', (d0 + d1) / 2, TRENCH - 30, 84, 0.3, 70);
    glow(g, '255,196,120', x1 - 6, y + 46, 62, 0.24, 56);
    // Moss and a fern or two in the joints, here and there up the face.
    for (const [yc] of cribRows(cy)) {
      if (r() < 0.45) continue;
      const x = mix(x0 + 26, x1 - 14, r());
      const jy = yc - CRIB_R;
      const w = 6 + r() * 9;
      ell(g, rgb(MOSS[0], 0.85), x, jy, w, 2.2);
      ell(g, rgb(MOSS[1], 0.55), x - w * 0.2, jy - 0.8, w * 0.6, 1);
      // A strand or two hanging off it, each its own length.
      for (let k = 0, n = 1 + Math.floor(r() * 2); k < n; k++) {
        const hx = x + (r() - 0.5) * w;
        curve(g, rgb(MOSS[0], 0.7), 1.1, hx, jy + 1, hx + (r() - 0.5) * 3, jy + 4, hx + (r() - 0.5) * 4, jy + 5 + r() * 7);
      }
    }
    // His corner posts, lashed to the crib: the same poles his stands stand on.
    for (const x of [x0 + 3, x1 - 3]) {
      logV(g, x - 3.5, cy - 4, TRENCH + 2, 7);
      for (let yy = cy + 40 + (x > x0 + 10 ? 30 : 0); yy < TRENCH - 20; yy += 74) for (let k = 0; k < 3; k++) seg(g, '#c8b48a', 0.9, [[x - 5, yy + k * 1.7], [x + 5, yy + k * 1.7 + 0.7]]);
    }
    // A coil of rope on a peg.
    const [rx, ry] = [x0 + 40, cy + 150];
    ell(g, rgb(WOOD.dark), rx, ry, 2.4, 2.4);
    for (let k = 0; k < 5; k++) {
      g.strokeStyle = k % 2 ? '#a08a62' : '#bca47a';
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(rx + (k - 2) * 0.8, ry + 13 + k * 0.6, 9 - k * 0.5, 12 - k * 0.4, 0.08, 0, TAU);
      g.stroke();
    }
    seg(g, '#bca47a', 1.8, [[rx + 6, ry + 24], [rx + 9, ry + 34], [rx + 7, ry + 40]]);
    // Ivy off the roof's front, down the face in two runs.
    for (const [vx, len] of [[x0 + 58, 70], [x1 - 50, 46]]) {
      curve(g, '#24381f', 1.3, vx, cy, vx + 6, cy + len * 0.5, vx - 3, cy + len);
      for (let t = 0.08; t < 1; t += 0.09) {
        const lx = vx + 12 * t * (1 - t) - 3 * t * t + (r() - 0.5) * 6;
        const ly = cy + len * t;
        ell(g, '#1f3d22', lx + 0.8, ly + 0.8, 3.4, 2.2, r() * 3);
        ell(g, rgb(blend(LEAF.mid, LEAF.lite, r() * 0.7)), lx, ly, 3.1, 2, r() * 3);
      }
    }
    // The door: a dark low way in, his lamp's warmth inside, a hide hung across most of it and tied back at one side.
    shape(g, [[d0, TRENCH + 2], [d0, top + 4], [d0 + 4, top], [d1 - 4, top], [d1, top + 4], [d1, TRENCH + 2]], '#120c08');
    g.save();
    g.beginPath();
    g.rect(d0, top, d1 - d0, TRENCH + 2 - top);
    g.clip();
    glow(g, '255,160,80', d0 + 10, TRENCH - 18, 22, 0.55, 26);
    lantern(g, d0 + 13, TRENCH - 10, true);
    shape(g, [[d0 + 12, top + 2], [d1, top + 2], [d1, TRENCH - 2], [d1 - 6, TRENCH + 1], [d1 - 12, TRENCH - 3], [d0 + 22, TRENCH], [d0 + 18, TRENCH - 26], [d0 + 13, top + 20]], '#3e2c1e');
    shape(g, [[d0 + 15, top + 4], [d1 - 3, top + 4], [d1 - 3, TRENCH - 6], [d1 - 12, TRENCH - 6], [d0 + 22, TRENCH - 4], [d0 + 19, TRENCH - 26], [d0 + 15, top + 20]], vgrad(g, top, TRENCH, [[0, '#7a5a3c'], [0.6, '#664a32'], [1, '#4e3826']]));
    // Its leading edge caught by the lamp behind it.
    seg(g, 'rgba(255,190,120,.5)', 1.2, [[d0 + 15.5, top + 20], [d0 + 19.5, TRENCH - 26], [d0 + 22.5, TRENCH - 4]]);
    for (let k = 0; k < 10; k++) {
      const hx = mix(d0 + 22, d1 - 6, r());
      const hy = mix(top + 8, TRENCH - 12, r());
      seg(g, 'rgba(70,46,26,.35)', 0.6, [[hx, hy], [hx + 0.5, hy + 4 + r() * 4]]);
    }
    seg(g, '#c8b48a', 1.2, [[d0 + 15, TRENCH - 28], [d0 + 22, TRENCH - 26]]);
    g.restore();
    // Its frame: two posts and a lintel log, lashed.
    for (const x of [d0 - 3, d1 + 3]) logV(g, x - 3, top - 6, TRENCH + 2, 6);
    logH(g, d0 - 9, d1 + 9, top - 4, 4, r, true);
    for (const x of [d0 - 3, d1 + 3]) for (let k = 0; k < 3; k++) seg(g, '#c8b48a', 0.9, [[x - 4, top - 6 + k * 1.6], [x + 4, top - 5 + k * 1.6]]);
    // A boar's skull nailed over the door.
    const sx = (d0 + d1) / 2;
    const sy = top - 22;
    // Seen from the front: a broad brow, the long snout narrowing down, small sockets under the brow, the tusks curling up past the snout.
    const skull = [[sx - 7, sy - 6], [sx - 2, sy - 8], [sx + 2, sy - 8], [sx + 7, sy - 6], [sx + 8, sy - 1], [sx + 4.5, sy + 3], [sx + 3, sy + 9], [sx + 2.4, sy + 16], [sx, sy + 17], [sx - 2.4, sy + 16], [sx - 3, sy + 9], [sx - 4.5, sy + 3], [sx - 8, sy - 1]];
    shape(g, skull.map(([a, b]) => [a + 1.4, b + 1.8]), 'rgba(6,4,2,.45)');
    shape(g, skull, '#a89a80');
    shape(g, skull, vgrad(g, sy - 8, sy + 17, [[0, 'rgba(255,244,220,.28)'], [0.5, 'rgba(255,244,220,.06)'], [1, 'rgba(50,36,22,.4)']]));
    seg(g, 'rgba(60,44,28,.5)', 0.7, [[sx, sy - 7], [sx, sy + 14]]);
    for (const d of [-1, 1]) {
      shape(g, [[sx + d * 2.4, sy - 1.6], [sx + d * 5.8, sy - 2.2], [sx + d * 5, sy + 1.2], [sx + d * 2.8, sy + 1.4]], '#2a1c12');
      ell(g, '#3a2a1c', sx + d * 1, sy + 15, 0.6, 0.9);
      curve(g, 'rgba(6,4,2,.4)', 1.8, sx + d * 3.4, sy + 11.4, sx + d * 8.4, sy + 11.4, sx + d * 8, sy + 4.4);
      curve(g, '#e2d8bc', 1.5, sx + d * 3, sy + 11, sx + d * 8, sy + 11, sx + d * 7.6, sy + 4);
    }
    seg(g, 'rgba(255,244,220,.35)', 0.8, [[sx - 6, sy - 5.4], [sx + 5, sy - 6.6]]);
    ell(g, '#5a5a5e', sx, sy - 6.4, 1, 1);
    // The shooting slit between two courses, high up: dark, a little of the lamp in it.
    const sly = cy + 58;
    shape(g, [[x0 + 44, sly], [x0 + 80, sly - 1], [x0 + 80, sly + 5], [x0 + 44, sly + 6]], '#120c08');
    seg(g, 'rgba(255,170,90,.35)', 1, [[x0 + 48, sly + 4.5], [x0 + 76, sly + 4]]);
    // A pelt nailed up flat, legs out, on the wall end of the face.
    // A hide laced into a bent willow hoop, hung from a peg to dry: the trapper's sign.
    const [px, py] = [x1 - 36, cy + 104];
    const R = 21;
    ell(g, rgb(WOOD.dark), px, py - R - 7, 2.4, 2.4);
    seg(g, '#c8b48a', 0.9, [[px, py - R - 6], [px - 3, py - R], [px, py - R - 6], [px + 3, py - R]]);
    ell(g, 'rgba(6,4,2,.4)', px + 1.6, py + 2, R + 1.5, R + 1);
    const hide = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * TAU;
      const k = R * (0.68 + 0.1 * Math.sin(i * 2.3));
      return [px + Math.cos(a) * k, py + Math.sin(a) * k * 1.04];
    });
    shape(g, hide, vgrad(g, py - R, py + R, [[0, '#b08c60'], [0.6, '#9a7650'], [1, '#7a5c3e']]));
    shape(g, hide.map(([a, b]) => [px + (a - px) * 0.8, py + (b - py) * 0.8 + 1]), 'rgba(120,84,50,.35)');
    for (const [a, b] of hide) {
      const ang = Math.atan2(b - py, a - px);
      seg(g, '#c8b48a', 0.7, [[a, b], [px + Math.cos(ang) * (R - 1), py + Math.sin(ang) * (R - 1)]]);
    }
    g.strokeStyle = rgb(WOOD.mid);
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(px, py, R, R, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = 'rgba(255,232,190,.35)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(px, py, R - 0.6, R - 0.6, 0, -2.6, -0.6);
    g.stroke();
    // Two of his traps on pegs.
    for (const [tx, ty] of [[x1 - 62, cy + 20], [x1 - 26, cy + 28]]) {
      ell(g, rgb(WOOD.dark), tx, ty, 2.6, 2.6);
      ell(g, rgb(WOOD.cut), tx - 0.4, ty - 0.4, 1.6, 1.6);
      hungTrap(g, tx, ty + 1, 4 + r() * 6, 0.8);
    }
    footMud(g, x0, x1, 1407);
    // A few stakes sharpened and leaned at the foot, at the wall end.
    for (const [x, lean] of [[x1 - 30, 0.22], [x1 - 22, 0.12], [x1 - 14, 0.3]]) {
      seg(g, 'rgba(6,4,2,.4)', 4, [[x + 2, TRENCH + 3], [x + 2 - lean * 50, TRENCH - 47]]);
      seg(g, rgb(WOOD.mid), 3.2, [[x, TRENCH + 2], [x - lean * 50, TRENCH - 48]]);
      seg(g, rgb(WOOD.cut), 2, [[x - lean * 44, TRENCH - 42], [x - lean * 50, TRENCH - 48]]);
    }
  });
  onPlane(g, -DZ - 3, () => {
    // His ladder up the front at its pit end.
    const lx = x0 + 12;
    for (const d of [-6, 6]) logV(g, lx + d - 1.5, y - 10, TRENCH + 2, 3.2);
    for (let yy = y + 8; yy < TRENCH - 4; yy += 13) plank(g, lx - 7, yy, 14, 2.4, rgb(WOOD.lite));
    seg(g, 'rgba(6,4,2,.35)', 2, [[lx - 6, TRENCH + 3], [lx + 8, TRENCH + 4]]);
  });
  deckFront(g, x0, x1, y);
  // His lamp hung under the roof's front at the wall end.
  const [ax, ay] = pr(x1 - 14, y + 30, -DZ - 2);
  seg(g, '#2a2624', 0.8, [[ax, ay - 30], [ax, ay - 18]]);
  lantern(g, ax + 12, ay, true);
}
// The hideout baked on its own layer at the page's sharpness (q), lit as the pit is.
function bakeHideout(q) {
  const pl = { x: PIT_STEP[0], y: PIT_STEP[2], w: PIT_STEP[1] - PIT_STEP[0] };
  const l = pl.x - 70;
  const t = pl.y - 90;
  const w = pl.w + 140;
  const h = TRENCH + 40 - t;
  const W = canvas(Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q)));
  const wg = W.getContext('2d');
  wg.setTransform(q, 0, 0, q, -l * q, -t * q);
  hideout(wg, pl);
  lightWorld(W, q, l, t, [pl]);
  return { c: W, l, t, w, h };
}
let hideB = null;
// What Area 9's road draws in front of the land (client.js sets it as PIT_ROAD.stair): the hideout, and its lamps' flicker.
export function hideoutDrawer(q) {
  return (g, eye, now, front) => {
    if (!front || eye.l > PIT_STEP[1] + 100 || eye.l + eye.w < PIT_STEP[0] - 100) return;
    const bq = Math.min(q(), 1.5);
    if (!(hideB?.q >= bq)) hideB = { q: bq, ...bakeHideout(bq) };
    g.drawImage(hideB.c, hideB.l, hideB.t, hideB.w, hideB.h);
    const k = 0.75 + 0.25 * Math.sin(now / 90) * Math.sin(now / 37);
    const [dx, dy] = pr(HIDE_DOOR.x0 + 13, TRENCH - 14, -DZ);
    light(g, '255,170,90', dx, dy, 24 * k, 0.45);
    const [ax, ay] = pr(PIT_STEP[1] - 2, PIT_STEP[2] + 28, -DZ - 2);
    light(g, '255,200,120', ax, ay, 10 * k, 0.55);
  };
}

// ---------- Live ----------
// The fire's flames and smoke, the lanterns' flicker, the camp's fire on the lip (only the film sees it).
// Who's in the pit for the crocs to watch (client.js sets it each frame from the room): [{ x, y }].
let watched = [];
export const setPitWatch = (list) => (watched = list);
// The crocs under the arena (Dec 9), each on its plane: asleep, or, when someone is on the bottom row in front of him, eyes open and his
// head eased up off the water, watching (he never turns round: a flip would pop).
let crocAt = 0;
// What stands in front of a croc lying behind it (Dec 9, Adrian: crocs showed over the cribs): each block's outline on screen, the hull
// of its box's corners. Down to the trench for the cribs and the stump; the drying stage only its deck (a croc shows between its legs).
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  const up = [];
  for (const p of P) {
    while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (const p of P.slice().reverse()) {
    while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
const boxHull = (x0, x1, y0, y1) => hull([x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [-DZ - 2, DZ + 2].map((z) => pr(x, y, z)))));
// A pole or a brace between two screen points, hw half its width.
const strip = ([ax, ay], [bx, by], hw) => {
  const l = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [((by - ay) / l) * hw, (-(bx - ax) / l) * hw];
  return [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]];
};
// A drying stage: its deck, four legs, the back's X brace, the front's knee braces (stage()'s own numbers).
function stageFronts(pl) {
  const xs = [pl.x + 7, pl.x + pl.w - 7];
  const out = [boxHull(pl.x - 4, pl.x + pl.w + 4, pl.y - 6, pl.y + 14)];
  for (const x of xs) for (const [z, w] of [[ZB, 6], [ZF, 7]]) out.push(strip(pr(x, pl.y, z), pr(x, TRENCH + 4, z), w / 2 + 1));
  out.push(strip(pr(xs[0], pl.y + 14, ZB), pr(xs[1], TRENCH - 30, ZB), 2.4), strip(pr(xs[1], pl.y + 14, ZB), pr(xs[0], TRENCH - 30, ZB), 2.4));
  for (const [x, d] of [[xs[0], 1], [xs[1], -1]]) out.push(strip(pr(x, pl.y + 36, ZF), pr(x + d * 26, pl.y + 9, ZF), 2.2));
  return out;
}
// A stand on the top row: two legs on the back plane all the way down, an X brace in two tiers and a rail under each (stand()'s numbers).
function standFronts(pl) {
  const xs = [pl.x + 7, pl.x + pl.w - 7];
  const mid = (pl.y + TRENCH) / 2;
  const out = xs.map((x) => strip(pr(x, pl.y, ZB), pr(x, TRENCH + 4, ZB), 5));
  for (const [ya, yb] of [[pl.y + 18, mid], [mid, TRENCH - 20]]) {
    out.push(strip(pr(xs[0], ya, ZB), pr(xs[1], yb, ZB), 2.2), strip(pr(xs[1], ya, ZB), pr(xs[0], yb, ZB), 2.2));
    out.push(strip(pr(xs[0], yb, ZB), pr(xs[1], yb, ZB), 2.1));
  }
  return out;
}
let fronts = null;
const frontsOf = () =>
  (fronts ??= [
    ...PLAT.filter((p) => p.y >= 400).map((p) => boxHull(p.x - 4, p.x + p.w + 4, p.y - 6, TRENCH + 4)),
    boxHull(P6.x - 26, P6.x + P6.w + 26, P6.y - 4, TRENCH + 4),
    ...stageFronts(P3),
    ...stageFronts(P4),
    ...standFronts(P8),
    ...standFronts(P9),
    ...WEST.flatMap((p) => (p.kind === 'stage' ? stageFronts(p) : [boxHull(p.x - 4, p.x + p.w + 4, p.y - 6, TRENCH + 4)])),
  ].map((H) => ({ H, l: Math.min(...H.map((p) => p[0])), r: Math.max(...H.map((p) => p[0])), t: Math.min(...H.map((p) => p[1])), b: Math.max(...H.map((p) => p[1])) })));
// Runs draw with everything in front of a croc at depth z cut out of it (one clip per block, so blocks that overlap stay cut); box, the
// croc's reach on screen [l, r, t, b], keeps it to the blocks near him.
export function behindFronts(g, z, draw, box = null) {
  if (z <= ZF) return draw();
  const near = frontsOf().filter((f) => !box || (f.r > box[0] && f.l < box[1] && f.b > box[2] && f.t < box[3]));
  if (!near.length) return draw();
  g.save();
  for (const { H } of near) {
    g.beginPath();
    g.rect(-1e5, -1e5, 2e5, 2e5);
    H.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.clip('evenodd');
  }
  draw();
  g.restore();
}
// A lying croc's reach on screen, for behindFronts.
export const crocBox = (px, py, s) => [px - 340 * s, px + 340 * s, py - 90 * s, py + 20];
export function drawPitCrocs(g, now) {
  const dt = Math.min(100, Math.max(0, now - (crocAt || now)));
  crocAt = now;
  for (const c of PIT_CROCS) {
    const [px, py] = pr(c.x, TRENCH, c.z);
    let want = 0;
    if (c.watch) for (const p of watched) if (p.y >= 380 && (p.x - c.x) * c.f > -40 && Math.abs(p.x - c.x) < 420) want = 0.16;
    c.a = (c.a ?? 0) + (want - (c.a ?? 0)) * Math.min(1, dt / 600);
    behindFronts(g, c.z, () => lyingCroc(g, px, py, sOf(c.z), c.x, TRENCH, { f: c.f, alert: c.a, sleep: c.a < 0.03, ph: c.ph }, now), crocBox(px, py, sOf(c.z)));
  }
}
export function drawPitLive(g, now) {
  drawPitCrocs(g, now);
  const fx = FIRE.sx;
  const fy = FIRE.y;
  for (let i = 0; i < 6; i++) {
    const a = (((now / 4800 + i / 6) % 1) + 1) % 1;
    J.puff(g, '110,104,96', fx - 2 + a * a * 50 + Math.sin(now / 800 + i * 2) * 4, fy - 10 - a * 200, 6 + a * 26, (1 - a) * 0.3 * Math.min(1, a * 8));
  }
  flames(g, fx, fy + 2, 1, now);
  // The camp's fire (Nov 30: was a full cartoon flame): he left it a while ago; embers breathing in the ash, a thread of smoke.
  // (Dec 9: with the left bluff, DXL left, in the perspective it's painted in.)
  trueP = true;
  const [cx0, cy] = pr(LIP.camp + 90, RIM - 5, 60);
  trueP = false;
  const cx = cx0 + DXL;
  const k = 0.6 + 0.4 * Math.sin(now / 700) * Math.sin(now / 263);
  light(g, '255,120,50', cx, cy, 9 * k, 0.5);
  for (const [dx, dy, s] of [[-3, 0.4, 1.4], [2, -0.3, 1.1], [5, 0.5, 0.9]]) light(g, '255,170,80', cx + dx, cy + dy, s * (0.7 + 0.3 * k), 0.85);
  for (let i = 0; i < 5; i++) {
    const a = (((now / 6000 + i / 5) % 1) + 1) % 1;
    J.puff(g, '150,146,138', cx + a * a * 30 + Math.sin(now / 900 + i * 2) * 3, cy - 6 - a * 120, 3 + a * 16, (1 - a) * 0.22 * Math.min(1, a * 8));
  }
  for (const [lx, ly] of LANTERNS) {
    const k = 0.75 + 0.25 * Math.sin(now / 90 + lx) * Math.sin(now / 37 + ly);
    light(g, '255,200,120', lx, ly - 2, 9 * k, 0.55);
  }
}
function flames(g, x, y, s, now) {
  light(g, '255,150,60', x, y - 9 * s, 30 * s, 0.4);
  for (const [k, c, sp] of [[1, '#c8481a', 0], [0.72, '#f08a2c', 1.3], [0.44, '#ffe7a4', 2.6]]) {
    const w = 10 * s * k;
    const tip = (i) => [x + (i - 1) * w * 0.62 + Math.sin(now / 170 + i * 2.1 + sp) * 1.6 * s, y - (i === 1 ? 24 : 15) * s * k * (0.86 + 0.14 * Math.sin(now / 110 + i * 1.7 + sp))];
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - w, y - 1);
    let last = [x - w, y - 1];
    for (let i = 0; i < 3; i++) {
      const t = tip(i);
      g.bezierCurveTo(last[0] - (i ? 0 : w * 0.25), last[1] - 5 * s * k, t[0] - 2.2 * s * k, t[1] + 7 * s * k, t[0], t[1]);
      const v = i < 2 ? [x + (i - 0.5) * w * 0.7, y - 8 * s * k] : [x + w, y - 1];
      g.bezierCurveTo(t[0] + 2.4 * s * k, t[1] + 6 * s * k, v[0] + (i < 2 ? -0.5 : w * 0.25), v[1] - 4 * s * k, v[0], v[1]);
      last = v;
    }
    g.quadraticCurveTo(x, y + 3 * s * k, x - w, y - 1);
    g.fill();
  }
}

// ---------- Over ----------
// Over the fight: the sun shafts breathing, motes in them, a few leaves falling, fireflies low in the pit's shade, the canopy hanging in
// from the top and the near bank's leaves along the bottom (Rootwater's own strips), the vignette.
const rayK = (i, now) => 0.55 + 0.45 * Math.sin(now / 4300 + i * 1.7);
// A shaft as a sprite at the pit's own slant, w wide, from y -200 to the trench, faint at both ends (baked once a width).
const shaftSprite = (w) =>
  sprite(`kpray${w}`, [-700 * SLOPE - w, -200, 900 * SLOPE + w * 2, 900], (g) => {
    for (const [k, a] of [[1, 0.16], [0.6, 0.22], [0.3, 0.26]]) {
      const f = g.createLinearGradient(0, -200, 0, 700);
      f.addColorStop(0, 'rgba(255,240,190,0)');
      f.addColorStop(0.3, `rgba(255,240,190,${a})`);
      f.addColorStop(0.8, `rgba(255,230,170,${a * 0.5})`);
      f.addColorStop(1, 'rgba(255,230,170,0)');
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(200 * SLOPE - (w * k) / 2, -200);
      g.lineTo(200 * SLOPE + (w * k) / 2, -200);
      g.lineTo(-700 * SLOPE + w * k * 0.7, 700);
      g.lineTo(-700 * SLOPE - w * k * 0.7, 700);
      g.closePath();
      g.fill();
    }
  });
// k: how much of it shows (Area 9 fades it out as the camera leaves the pit for the land, whose own overlay takes over).
export function drawPitOver(g, view, now, k = 1) {
  if (k < 0.01) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  SHAFTS.forEach(([x0, w], i) => {
    g.globalAlpha = 0.24 * rayK(i, now) * k;
    stamp(g, shaftSprite(w), x0, 0);
  });
  g.globalAlpha = k;
  // Motes turning in the shafts.
  for (let i = 0; i < 54; i++) {
    const [x0, w] = SHAFTS[i % SHAFTS.length];
    const y = view.t + ((((i * 97.1 + now * 0.008 * (1 + (i % 3))) % view.h) + view.h) % view.h);
    const x = x0 - y * SLOPE + Math.sin(now / 1500 + i * 2.3) * w * 0.35;
    g.fillStyle = `rgba(255,238,190,${(0.3 + 0.3 * Math.sin(now / 500 + i)).toFixed(3)})`;
    g.fillRect(x, y, 1.3, 1.3);
  }
  // Fireflies low in the pit.
  for (let i = 0; i < 14; i++) {
    const x = view.l + ((i * 173.3 + Math.sin(now / 1900 + i) * 50) % view.w);
    const y = 330 + Math.sin(now / 1300 + i * 2) * 50 + (i % 4) * 34;
    const k = Math.max(0, Math.sin(now / 560 + i * 1.9));
    J.puff(g, '255,220,120', x, y, 7, 0.45 * k, 7);
    g.fillStyle = `rgba(255,240,170,${k.toFixed(3)})`;
    g.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
  }
  g.restore();
  g.globalAlpha = k;
  // Leaves drifting down, turning.
  for (let i = 0; i < 9; i++) {
    const u = ((now / 9000 + i * 0.137) % 1 + 1) % 1;
    const x = view.l + ((i * 211.7) % view.w) + Math.sin(now / 900 + i) * 26 - u * 60;
    const y = view.t + u * (view.h + 40) - 20;
    const a = now / 400 + i;
    J.ell(g, rgb(blend([140, 100, 40], [190, 150, 60], (i % 3) / 2), 0.85), x, y, 3.2 * Math.abs(Math.cos(a)) + 0.6, 1.4, a * 0.3);
  }
  // The canopy over the top, the near leaves along the bottom (lower than Rootwater's: the bottom floors stay clear).
  // Not in the film's close-ups: the strips are world-sized, so they'd fill the frame.
  const far = clamp01((view.w - 700) / 200) * k;
  if (far > 0.01) {
  g.globalAlpha = far;
  const k = 1.12;
  const ox = -(((view.l * (k - 1)) % J.STRIP_W) + J.STRIP_W) % J.STRIP_W;
  for (let x = view.l + ox - J.STRIP_W; x < view.l + view.w; x += J.STRIP_W) stamp(g, J.canopyStrip(1), x, Math.min(view.t - 10, -60));
  const kf = 1.3;
  const of = -(((view.l * (kf - 1)) % J.STRIP_W) + J.STRIP_W) % J.STRIP_W;
  g.globalAlpha = 0.9 * far;
  for (let x = view.l + of - J.STRIP_W; x < view.l + view.w; x += J.STRIP_W) stamp(g, J.frontStrip(0), x, view.t + view.h - 62);
  }
  g.globalAlpha = k;
  g.drawImage(J.vigSprite(), view.l, view.t, view.w, view.h);
  g.globalAlpha = 1;
}
