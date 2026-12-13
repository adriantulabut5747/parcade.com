// Area 5, Larchfall, drawn (Nov 20, Adrian: Ken's village, medieval, lived in by trapping, sunrise about 6:00, triple A, the War Room's
// light; layout larchmap.js). Nov 21, second pass (Adrian: textures unfinished, gaps between the stones, animals untextured, props badly
// placed and sized, houses bad; "triple A", the War Room's shaders, shadows and light). Straight on from The Way Down (descent.js): the same
// sunrise, the sun low ahead of you on the right. Four layers:
//  - the back (`drawLarchBack`): the sky, cloud, three ranges, a forested ridge, mist, the sun and its faint rays, birds, each at its own
//    depth, also when the camera climbs with you;
//  - the world (`drawLarchWorld`), baked in chunks as you come to them, then lit (`lightChunk`, the War Room's way: a low-res light map
//    multiplied over the chunk and a warm one added, both masked to what's drawn so the sky stays clean). The light is real: the low sun
//    on the right throws every cliff's, house's and tree's shadow long to the left (`sunAt`), the rock darkens with depth, ambient
//    occlusion under eaves, jetties, decks and at every foot, warm pools under the lit windows, lanterns and the forge. What's drawn: one
//    rock body per run of ground (no seams) in strata with bevels, grain, stains and lichen; dry-stone terrace walls and cut steps; turf;
//    houses of coursed rubble, oak frames over limewash, and logs, with thatch, shingle or turf roofs in courses, real eaves, windows,
//    doors and the trappers' dressing; trees in clumps and boughs; the Long Stair as a timber stair tower; every prop in wood, iron and
//    stone with grain;
//  - live (`drawLarchLive`): the falls, the water, the mill wheel, smoke, the forge, the hens, goats and the mule, lit by where they stand;
//  - over everyone (`drawLarchOver`): lamps, motes, flakes, breath, mist out of the drops, the near ground, a vignette. People are lit
//    like the world (`litHero`, client.js): cooler in shade, a warm rim on the sun's side.
// Imports only paint.js and larchmap.js (art.js imports this). Every shape, colour and number mine, unseen by Adrian.
import { bakeVista, drawBeacons, drawFalls, drawUp } from './larchvista.js';
import { canvas, seeded, glow, light, vgrad, hgrad, mix, clamp01, TAU, PHONE } from './paint.js';
import { GROUND, RAMPS, DECKS, SWITCH, STAIR_X, FALLS, CASCADE, HOUSES, PROPS, TREES, CAVE, FLAGS, LF_LAVA, LF_END, GANGWAY, RIVER, WAY, groundAt } from './larchmap.js';
import { snowAt, groundTopSteps, groundLip, rockFace, earthFoot, endsOf, drawGroundEnds, boulder, zOff, vnoise, TF, TB, HOUSE_Y, LIFT, LAND, landBackSteps, landFrontSteps, landOn, LAND_FROM } from './larchground.js';
import { DZ, OVER, sOf, FOC, DUCT_BACK, DUCT_FRONT } from './depth.js';
import { slabs } from './slabs.js';
import { hungTrap, paintTrap } from './trap.js';
import { snowCap, cordwood, chopBlock, stall, wagon, henAt, henDraw, swordRack, armourStand, shoeBoard, shopBoard, shopBanner, markAnvil, markSheaf, markJacket, smokeDress, crock, hutches, cageCart, goatPen, dummies, shootBench, rangeTarget, gong, cover, crateStack, rowboat, piles, bunkDress } from './larchprops.js';

const PI = Math.PI;
const TOP = -460;
const BOT = 640;
// Nov 30: The Way Down's chunks (left of 0) reach up to the mountain over the tunnel's mouth.
const WTOP = -1000;
const topOf = (i) => (i < 0 ? WTOP : TOP);
// The world's outline: dark brown and thin, so it doesn't read as the people's ink.
const LINE = 'rgba(24,15,9,.82)';
const INK = '#1a1410';
const css = (c, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const shape = (g, pts, fill, stroke = null, lw = 1) => {
  path(g, pts);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
};
const seg = (g, color, w, pts) => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const ell = (g, color, x, y, rx, ry, rot = 0, a0 = 0, a1 = TAU) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, a0, a1);
  g.fill();
};
// Nov 23 (2.5D, Adrian: houses real blocks): a house's front stands behind the top's back edge; the tavern's stays on the play line, so
// you still walk under its arches. Nov 23, later (Adrian: they floated): up on the terrace behind the path (larchground.js `HOUSE_Y`).
const baseOf = (h) => (groundAt(h.x + h.w / 2) ?? 420) + (h.style === 'tavern' ? 0 : HOUSE_Y);
const near = (x0, x1, a, b) => x1 > a && x0 < b;

// ======================================================================================================================================
// ---------- Textures (baked once) and materials ----------
// Fine grain (two octaves of noise, light and dark specks), wood fibre (long streaks and knots), limewash (blotches and pits). Laid over
// stone, wood and plaster as patterns at a fixed world scale.
const TILES = new Map();
function tileOf(name) {
  let c = TILES.get(name);
  if (c) return c;
  const r = seeded(name.length * 977 + name.charCodeAt(0) * 13);
  if (name === 'grain') {
    const N = 128;
    const G = 16;
    c = canvas(N, N);
    const g = c.getContext('2d');
    const d = g.createImageData(N, N);
    const grid = Array.from({ length: G * G }, () => r());
    const at = (i, j) => grid[((j + G) % G) * G + ((i + G) % G)];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const u = (x / N) * G;
        const v = (y / N) * G;
        const i = Math.floor(u);
        const j = Math.floor(v);
        const coarse = mix(mix(at(i, j), at(i + 1, j), u - i), mix(at(i, j + 1), at(i + 1, j + 1), u - i), v - j);
        const n = coarse * 0.55 + r() * 0.45;
        const k = (y * N + x) * 4;
        const lit = n > 0.5;
        d.data[k] = d.data[k + 1] = d.data[k + 2] = lit ? 255 : 0;
        d.data[k + 3] = lit ? (n - 0.5) * 2 * 55 : (0.5 - n) * 2 * 100;
      }
    }
    g.putImageData(d, 0, 0);
  } else if (name === 'fiber') {
    c = canvas(256, 64);
    const g = c.getContext('2d');
    for (let k = 0; k < 90; k++) {
      const y = r() * 64;
      const x0 = r() * 256;
      const len = 30 + r() * 220;
      const dark = r() < 0.62;
      g.strokeStyle = dark ? `rgba(24,12,4,${(0.14 + r() * 0.3).toFixed(2)})` : `rgba(255,232,196,${(0.06 + r() * 0.14).toFixed(2)})`;
      g.lineWidth = 0.5 + r() * 1.1;
      const amp = r() * 1.5;
      const ph = r() * 6;
      for (const ox of [0, -256]) {
        g.beginPath();
        for (let x = 0; x <= len; x += 8) {
          const yy = y + Math.sin((x / len) * 3 + ph) * amp;
          if (x) g.lineTo(x0 + ox + x, yy);
          else g.moveTo(x0 + ox, yy);
        }
        g.stroke();
      }
    }
    for (let k = 0; k < 2; k++) {
      const kx = 40 + r() * 170;
      const ky = 12 + r() * 40;
      g.strokeStyle = 'rgba(30,14,4,.35)';
      g.lineWidth = 0.8;
      for (let q = 1; q <= 3; q++) {
        g.beginPath();
        g.ellipse(kx, ky, q * 3.2, q * 1.3, 0, 0, TAU);
        g.stroke();
      }
      ell(g, 'rgba(30,14,4,.55)', kx, ky, 1.6, 0.9);
    }
  } else {
    c = canvas(256, 256);
    const g = c.getContext('2d');
    for (let k = 0; k < 70; k++) glow(g, r() < 0.55 ? '110,86,50' : '255,250,236', r() * 256, r() * 256, 14 + r() * 40, 0.1 + r() * 0.18);
    for (let k = 0; k < 900; k++) {
      g.fillStyle = `rgba(60,44,24,${(0.12 + r() * 0.25).toFixed(2)})`;
      g.fillRect(r() * 256, r() * 256, 0.6 + r() * 0.9, 0.6 + r() * 0.9);
    }
  }
  TILES.set(name, c);
  return c;
}
// Fills the current path with a texture at alpha a; s is world units per texture pixel, rot in degrees (90 for upright wood).
// Nov 21, later (Adrian: some textures too realistic; use Areas 1-4's styling): their pictures are flat shapes with a few drawn lines and no
// noise, so the grain is gone and the wood fibre and limewash are only a hint (`TEX`).
const TEX = { grain: 0, fiber: 0.22, plaster: 0.3 };
export function patFill(g, name, a, s = 0.5, rot = 0) {
  a *= TEX[name] ?? 1;
  if (a <= 0.01) return;
  const p = g.createPattern(tileOf(name), 'repeat');
  if (!p) return;
  if (p.setTransform && typeof DOMMatrix === 'function') p.setTransform(new DOMMatrix().rotateSelf(rot).scaleSelf(s, s));
  const was = g.globalAlpha;
  g.globalAlpha = was * a;
  g.fillStyle = p;
  g.fill();
  g.globalAlpha = was;
}
const WOOD = '#6a4a30';
const OAK = '#4a3222';
const OLDW = '#76685a';
const IRON = '#2a2624';
const ROCK = '#4a494e';
// A board or post: its grain, the sun's edge (top, or right when upright), the shade (bottom or left), a thin dark edge.
export function plank(g, x, y, w, h, base, vert = h > w) {
  g.beginPath();
  g.rect(x, y, w, h);
  g.fillStyle = base;
  g.fill();
  patFill(g, 'fiber', 0.85, 0.45, vert ? 90 : 0);
  g.fillStyle = 'rgba(255,224,186,.26)';
  if (vert) g.fillRect(x + w - Math.min(1.1, w * 0.3), y, Math.min(1.1, w * 0.3), h);
  else g.fillRect(x, y, w, Math.min(1, h * 0.3));
  g.fillStyle = 'rgba(12,6,2,.42)';
  if (vert) g.fillRect(x, y, Math.min(1.3, w * 0.3), h);
  else g.fillRect(x, y + h - Math.min(1.4, h * 0.3), w, Math.min(1.4, h * 0.3));
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.strokeRect(x, y, w, h);
}
export function beam(g, x0, y0, x1, y1, w, base) {
  g.save();
  g.translate(x0, y0);
  g.rotate(Math.atan2(y1 - y0, x1 - x0));
  plank(g, 0, -w / 2, Math.hypot(x1 - x0, y1 - y0), w, base, false);
  g.restore();
}
// A stone: an irregular octagon, lit along its top and right (the sun's side), dark along its bottom and left.
export function drawStone(g, x, y, w, h, col, r) {
  const c = Math.min(w, h) * 0.32;
  const j = () => 0.4 + r() * c;
  const p = [[x + j(), y], [x + w - j(), y + r() * 1.2], [x + w, y + j()], [x + w - r() * 1.2, y + h - j()], [x + w - j(), y + h], [x + j(), y + h - r() * 1.2], [x, y + h - j()], [x + r() * 1.2, y + j()]];
  shape(g, p, css(col));
  seg(g, 'rgba(255,236,212,.2)', 0.9, [[p[7][0] + 0.8, p[7][1] + 0.6], [p[0][0] + 0.4, p[0][1] + 0.8], [p[1][0] - 0.4, p[1][1] + 0.8], [p[2][0] - 0.8, p[2][1] + 0.4], [p[3][0] - 0.8, p[3][1] - 0.4]]);
  seg(g, 'rgba(8,6,10,.26)', 1, [[p[3][0] - 0.6, p[3][1] - 0.6], [p[4][0] - 0.4, p[4][1] - 0.7], [p[5][0] + 0.4, p[5][1] - 0.7], [p[6][0] + 0.7, p[6][1] - 0.4], [p[7][0] + 0.7, p[7][1] + 0.4]]);
}
// Coursed stone: rows of stones bottom up over a mortar or a dark gap, dressed quoins on the given corners, grain over it all.
export function masonry(g, x, top, w, h, r, o = {}) {
  g.save();
  g.beginPath();
  g.rect(x, top, w, h);
  g.clip();
  g.fillStyle = o.mortar ?? '#1d1b1e';
  g.fillRect(x, top, w, h);
  const base = o.tone ?? 122;
  // Areas 1-4's stone: bigger, calmer, close in tone; the light does the rest.
  const spread = (o.spread ?? 38) * 0.45;
  for (let y = top + h; y > top - 2; ) {
    const rh = ((o.course ?? 9) + r() * (o.vary ?? 7)) * 1.35;
    for (let bx = x - r() * 14; bx < x + w; ) {
      const bw = Math.max(8, rh * (1.1 + r() * 1.6));
      const c = base + (r() - 0.5) * spread;
      const warm = r() * 12;
      drawStone(g, bx + 0.5, y - rh + 0.5, bw - 1, rh - 1, [c + warm, c + warm * 0.35, c - 8 + (r() - 0.5) * 8], r);
      if (o.moss && r() < o.moss) ell(g, r() < 0.5 ? 'rgba(84,112,52,.8)' : 'rgba(110,138,62,.65)', bx + bw * (0.2 + r() * 0.6), y - rh + 1.2, 3 + r() * 5, 1.4 + r());
      bx += bw;
    }
    y -= rh;
  }
  for (const qx of o.quoins ?? []) {
    let alt = 0;
    for (let y = top + h; y > top; ) {
      const qh = 12 + r() * 3;
      const qw = alt++ % 2 ? 15 : 25;
      const x0 = qx < x + w / 2 ? x : x + w - qw;
      const c = 150 + r() * 20;
      drawStone(g, x0 + 0.5, y - qh + 0.5, qw - 1, qh - 1, [c + 6, c + 2, c - 8], r);
      y -= qh;
    }
  }
  g.fillStyle = vgrad(g, top, top + h, [[0, 'rgba(255,236,214,.08)'], [0.5, 'rgba(255,236,214,0)'], [1, 'rgba(8,8,18,.22)']]);
  g.fillRect(x, top, w, h);
  g.restore();
}
// A log end: end grain in rings, a check, a dark rim.
function woodEnd(g, x, y, rad, r) {
  ell(g, '#3a2818', x, y, rad * 0.78 + 0.8, rad + 0.8);
  ell(g, '#a88460', x, y, rad * 0.78, rad);
  g.strokeStyle = 'rgba(110,74,42,.7)';
  g.lineWidth = 0.6;
  for (const k of [0.68, 0.42, 0.18]) {
    g.beginPath();
    g.ellipse(x + 0.3, y + 0.2, rad * 0.78 * k, rad * k, 0, 0, TAU);
    g.stroke();
  }
  seg(g, 'rgba(50,30,14,.8)', 0.7, [[x, y], [x + (r() - 0.5) * rad, y - rad * 0.9]]);
  seg(g, 'rgba(255,230,190,.4)', 0.8, [[x + rad * 0.4, y - rad * 0.7], [x + rad * 0.7, y - rad * 0.1]]);
}
// A log lying along x: round shading top to bottom, bark grain, its end showing on the right.
export function logH(g, x0, x1, yc, rad, r, end = true) {
  g.beginPath();
  g.roundRect(x0, yc - rad, x1 - x0, rad * 2, rad * 0.7);
  g.fillStyle = vgrad(g, yc - rad, yc + rad, [[0, '#94714c'], [0.35, '#6c4c32'], [1, '#2c1e14']]);
  g.fill();
  patFill(g, 'fiber', 0.55, 0.45);
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  if (end) woodEnd(g, x1 - rad * 0.3, yc, rad * 0.95, r);
}
// An upright log: lit on its right.
export function logV(g, x, y0, y1, w, point = 0) {
  g.beginPath();
  g.moveTo(x, y1);
  g.lineTo(x, y0 + point);
  g.lineTo(x + w / 2, y0);
  g.lineTo(x + w, y0 + point);
  g.lineTo(x + w, y1);
  g.closePath();
  g.fillStyle = hgrad(g, x, x + w, [[0, '#2e2016'], [0.45, '#5c412c'], [0.85, '#86653f'], [1, '#6a4c30']]);
  g.fill();
  patFill(g, 'fiber', 0.5, 0.45, 90);
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
}
export function barrel(g, x, y, w, h) {
  g.beginPath();
  g.moveTo(x + w * 0.08, y);
  g.quadraticCurveTo(x - w * 0.06, y + h / 2, x + w * 0.08, y + h);
  g.lineTo(x + w * 0.92, y + h);
  g.quadraticCurveTo(x + w * 1.06, y + h / 2, x + w * 0.92, y);
  g.closePath();
  g.fillStyle = hgrad(g, x, x + w, [[0, '#2e2014'], [0.5, '#6e4e30'], [0.82, '#94704a'], [1, '#5a3e26']]);
  g.fill();
  patFill(g, 'fiber', 0.5, 0.45, 90);
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  for (let k = 1; k < 5; k++) seg(g, 'rgba(20,12,6,.45)', 0.6, [[x + (w * k) / 5, y + 1], [x + (w * k) / 5 + (k - 2.5) * 0.6, y + h - 1]]);
  for (const v of [0.16, 0.84]) {
    g.fillStyle = IRON;
    g.fillRect(x - 0.5, y + h * v - 1.6, w + 1, 3.2);
    g.fillStyle = 'rgba(255,230,200,.25)';
    g.fillRect(x - 0.5, y + h * v - 1.6, w + 1, 0.8);
  }
  ell(g, '#3a2818', x + w / 2, y, w * 0.42, 2.2);
}
// An iron hinge strap with nails.
export function strap(g, x0, x1, y) {
  g.fillStyle = IRON;
  g.fillRect(Math.min(x0, x1), y - 1.6, Math.abs(x1 - x0), 3.2);
  g.fillStyle = 'rgba(255,230,200,.22)';
  g.fillRect(Math.min(x0, x1), y - 1.6, Math.abs(x1 - x0), 0.8);
  for (let x = Math.min(x0, x1) + 3; x < Math.max(x0, x1) - 1; x += 6) ell(g, '#55504a', x, y, 0.7, 0.7);
}

// ======================================================================================================================================
// ---------- The back: sky, cloud, ranges, a forested ridge, the sun, birds ----------
// Layers baked once (per screen height), drawn at their own depth: p is how much of the camera's move they follow.
const SUN_X = 0.8;
let backKey = '';
let sky = null;
let ranges = null;
let clouds = null;
function ridgeOf(r, ctrl, rough, n) {
  let pts = ctrl.map((p) => [...p]);
  let a = rough;
  for (let k = 0; k < n; k++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      out.push([(ax + bx) / 2, (ay + by) / 2 + (r() - 0.5) * a], pts[i]);
    }
    pts = out;
    a *= 0.55;
  }
  return pts;
}
// A range of peaks, W wide (it repeats), H tall, its foot at H: faces lit on the right (the sun's side), blue on the left, snow up high.
function rangeSprite(W, H, seed, o) {
  const c = canvas(W * o.px, H * o.px);
  const g = c.getContext('2d');
  g.scale(o.px, o.px);
  const r = seeded(seed);
  const ctrl = [[0, o.y0]];
  for (let x = o.step * 0.5; x < W - o.step * 0.4; x += o.step * (0.7 + r() * 0.6)) ctrl.push([x, o.y0 - o.amp * (0.45 + r() * 0.55)], [x + o.step * 0.35, o.y0 - o.amp * (0.1 + r() * 0.3)]);
  ctrl.push([W, o.y0]);
  const pts = ridgeOf(r, ctrl, o.rough, 5);
  const outline = () => {
    g.beginPath();
    g.moveTo(0, H);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(W, H);
    g.closePath();
  };
  outline();
  g.fillStyle = vgrad(g, o.y0 - o.amp, H, [[0, o.col[0]], [1, o.col[1]]]);
  g.fill();
  g.save();
  outline();
  g.clip();
  if (o.snow) {
    g.fillStyle = o.snow;
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, o.y0 - o.amp * 0.45 + Math.sin(x / 13) * 6 + (r() - 0.5) * 9);
    g.lineTo(W, 0);
    g.closePath();
    g.fill();
  }
  for (let i = 1; i < ctrl.length - 1; i++) {
    const [px, py] = ctrl[i];
    if (py > ctrl[i - 1][1] || py > ctrl[i + 1][1]) continue;
    const [lx, ly] = ctrl[i - 1];
    const [rx, ry] = ctrl[i + 1];
    const sx = px + (r() - 0.7) * 16;
    const sy = py + (Math.max(ly, ry) - py) * 1.05;
    shape(g, [[px, py], [rx, ry], [sx, sy]], o.lit);
    shape(g, [[px, py], [lx, ly], [sx, sy]], o.shade);
    // Gullies down both faces.
    for (let k = 0; k < 6; k++) {
      const u = 0.15 + r() * 0.7;
      const side = r() < 0.5 ? lx : rx;
      const ax = mix(px, side, u * 0.6);
      const ay = mix(py, ly, u * 0.6);
      seg(g, o.shade, 0.8, [[ax, ay], [ax + (side < px ? -4 : 3) - r() * 6, ay + 10 + r() * 22]]);
    }
  }
  // Haze at the foot of the range.
  g.fillStyle = vgrad(g, o.y0 - o.amp * 0.35, H, [[0, 'rgba(220,206,210,0)'], [1, o.haze ?? 'rgba(220,206,210,.35)']]);
  g.fillRect(0, 0, W, H);
  g.restore();
  g.strokeStyle = o.rim;
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i + 1][1] > pts[i][1]) {
      g.moveTo(pts[i][0], pts[i][1]);
      g.lineTo(pts[i + 1][0], pts[i + 1][1]);
    }
  }
  g.stroke();
  return { c, W, H };
}
// The Valley Below (Nov 21, Adrian's pick): what the village lacks around it, scale, farmland, a river and a living valley. Three layers
// under the ranges, all in Areas 1-4's flat painted way, hazed by the distance: the far side of the valley (forest in bands of dark
// spruce and gold larch, hay meadows, a cliff with a big waterfall, a watchtower on its crag, a hamlet), the valley floor (fields in
// strips, hedgerows, a river catching the sun under stone bridges, farmsteads with lit windows and smoke, haystacks, a mill), and the
// near forest edge under the village that shows in its drops.
function hazed(g, W, H, y0, a) {
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, y0, H, [[0, `rgba(214,200,210,${a[0]})`], [1, `rgba(214,200,210,${a[1]})`]]);
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
}
function spruceDot(g, x, y, h, col, rim) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x - h * 0.32, y);
  g.lineTo(x, y - h);
  g.lineTo(x + h * 0.32, y);
  g.fill();
  if (rim) {
    g.fillStyle = rim;
    g.beginPath();
    g.moveTo(x, y - h);
    g.lineTo(x + h * 0.32, y);
    g.lineTo(x + h * 0.12, y);
    g.fill();
  }
}
function valleySide(W, H, seed, px) {
  const c = canvas(W * px, H * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  const r = seeded(seed);
  const ridge = (x) => 64 + 34 * Math.sin((x / W) * TAU * 2 + 0.7) + 16 * Math.sin((x / W) * TAU * 5 + 1.3) + 6 * Math.sin((x / W) * TAU * 13);
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) g.lineTo(x, ridge(x));
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = vgrad(g, 20, H, [[0, '#45605e'], [0.5, '#36504f'], [1, '#2a4242']]);
  g.fill();
  g.save();
  g.clip();
  // The sun's side of each swell of the hill a little warmer.
  for (let x = 0; x < W; x += 6) {
    const d = ridge(x + 6) - ridge(x);
    if (d > 0.4) {
      g.fillStyle = `rgba(255,200,150,${Math.min(0.12, d * 0.05).toFixed(3)})`;
      g.fillRect(x, ridge(x), 6, H);
    }
  }
  // Hay meadows in the forest.
  for (let k = 0; k < 9; k++) {
    const x = r() * W;
    const y = ridge(x) + 60 + r() * 90;
    g.fillStyle = r() < 0.5 ? 'rgba(122,148,86,.75)' : 'rgba(150,154,92,.7)';
    g.beginPath();
    g.ellipse(x, y, 50 + r() * 70, 12 + r() * 10, (r() - 0.5) * 0.2, 0, TAU);
    g.fill();
  }
  // Forest: spruce everywhere, larch in gold bands.
  for (let k = 0; k < W * 1.2; k++) {
    const x = r() * W;
    const top = ridge(x);
    const y = top + 4 + Math.pow(r(), 1.6) * (H - top - 30);
    const band = Math.sin(x / 140 + y / 60) > 0.55;
    const h = 7 + r() * 7;
    if (band) spruceDot(g, x, y, h * 0.9, r() < 0.5 ? '#a08844' : '#b8984c', 'rgba(240,206,120,.55)');
    else spruceDot(g, x, y, h, r() < 0.5 ? '#21393a' : '#29433f', 'rgba(255,200,150,.22)');
  }
  g.restore();
  // A rocky outcrop under the forest with a tall waterfall down it into mist.
  const fx = W * 0.34;
  const cy = ridge(fx) + 26;
  const foot = H * 0.84;
  const out = [[fx - 58, foot], [fx - 52, cy + 40], [fx - 40, cy + 14], [fx - 22, cy + 4], [fx - 6, cy - 2], [fx + 14, cy + 6], [fx + 30, cy + 20], [fx + 44, cy + 52], [fx + 52, foot]];
  shape(g, out, '#454852');
  shape(g, [[fx - 6, cy - 2], [fx + 14, cy + 6], [fx + 30, cy + 20], [fx + 44, cy + 52], [fx + 52, foot], [fx + 10, foot]], 'rgba(255,196,150,.16)');
  for (let k = 0; k < 4; k++) seg(g, 'rgba(20,22,30,.35)', 1, [[fx - 44 + k * 4, cy + 30 + k * 24], [fx + 40 - k * 2, cy + 36 + k * 24]]);
  for (let k = 0; k < 14; k++) spruceDot(g, fx - 56 + r() * 108, cy + 4 + r() * 14, 7 + r() * 5, '#21393a', 'rgba(255,200,150,.22)');
  g.fillStyle = vgrad(g, cy, foot, [[0, 'rgba(232,242,248,.9)'], [1, 'rgba(232,242,248,.55)']]);
  g.beginPath();
  g.moveTo(fx - 4, cy + 2);
  g.lineTo(fx + 3, cy + 2);
  g.lineTo(fx + 6, foot);
  g.lineTo(fx - 7, foot);
  g.closePath();
  g.fill();
  seg(g, 'rgba(150,190,210,.5)', 1, [[fx - 3, cy + 4], [fx - 5, foot]]);
  glow(g, '236,242,246', fx, foot, 60, 0.75, 18);
  // The watchtower on its crag, its lamp still lit.
  const tx = W * 0.72;
  const ty = ridge(tx) + 6;
  shape(g, [[tx - 20, ty + 30], [tx - 12, ty - 6], [tx + 10, ty - 10], [tx + 22, ty + 30]], '#3e4448');
  g.fillStyle = '#5a5452';
  g.fillRect(tx - 6, ty - 38, 12, 30);
  shape(g, [[tx - 9, ty - 38], [tx, ty - 50], [tx + 9, ty - 38]], '#4a3a30');
  g.fillStyle = 'rgba(255,190,110,.95)';
  g.fillRect(tx - 1.5, ty - 30, 3, 4);
  glow(g, '255,180,100', tx, ty - 28, 12, 0.5);
  // A hamlet up on the far slope.
  for (let k = 0; k < 6; k++) {
    const hx = W * 0.56 + k * 15 + (r() - 0.5) * 6;
    const hy = ridge(hx) + 90 + (k % 2) * 8;
    g.fillStyle = '#8c8070';
    g.fillRect(hx - 5, hy - 5, 10, 5);
    shape(g, [[hx - 7, hy - 5], [hx, hy - 10], [hx + 7, hy - 5]], k % 2 ? '#6a5040' : '#8a7448');
    if (r() < 0.6) {
      g.fillStyle = 'rgba(255,196,110,.9)';
      g.fillRect(hx - 1, hy - 3.5, 1.6, 1.6);
    }
  }
  hazed(g, W, H, 0, [0.12, 0.42]);
  return { c, W, H };
}
function valleyFloor(W, H, seed, px) {
  const c = canvas(W * px, H * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  const r = seeded(seed);
  const far = 30;
  g.fillStyle = vgrad(g, far, H, [[0, '#4a6250'], [0.35, '#3a5242'], [1, '#243a32']]);
  g.fillRect(0, far, W, H - far);
  // Fields in strips, smaller and flatter the further off; hedgerows between with their trees.
  const FIELD = ['#7c8056', '#8a845a', '#5e7a4e', '#6e8458', '#566a48', '#62584a', '#868660'];
  for (let row = 0; row < 5; row++) {
    const y0 = far + 4 + row * row * 2 + row * 7;
    const y1 = far + 4 + (row + 1) * (row + 1) * 2 + (row + 1) * 7;
    for (let x = -r() * 50; x < W; ) {
      const w = (30 + r() * 60) * (0.6 + row * 0.2);
      const sk = (r() - 0.5) * 20;
      g.fillStyle = FIELD[Math.floor(r() * FIELD.length)];
      g.beginPath();
      g.moveTo(x, y0);
      g.lineTo(x + w, y0);
      g.lineTo(x + w + sk, y1);
      g.lineTo(x + sk, y1);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(40,40,20,.12)';
      g.lineWidth = 0.7;
      g.beginPath();
      for (let q = 1; q < 4; q++) {
        g.moveTo(x + 2, y0 + ((y1 - y0) * q) / 4);
        g.lineTo(x + w + sk * (q / 4) - 2, y0 + ((y1 - y0) * q) / 4);
      }
      g.stroke();
      seg(g, '#26382c', 0.8 + row * 0.2, [[x + w, y0], [x + w + sk * 0.5, y1]]);
      if (r() < 0.4) for (let q = 0; q < 3; q++) ell(g, '#22342a', x + w + sk * 0.5 * r(), mix(y0, y1, r()), 1.6 + row * 0.4, 1.6 + row * 0.35);
      x += w;
    }
    seg(g, '#26382c', 0.8 + row * 0.2, [[0, y1], [W, y1]]);
  }
  // Below the fields the valley's own slope, wooded, falling toward the village's foot.
  for (let k = 0; k < W * 0.8; k++) {
    const x = r() * W;
    const y = far + 80 + r() * (H - far - 80);
    spruceDot(g, x, y, 7 + (y - far) / 18 + r() * 5, r() < 0.5 ? '#1e3230' : '#253a36', 'rgba(255,200,150,.14)');
  }
  // The river, winding across, the sun on it; two stone bridges; a mill on its bank.
  const riv = (x) => far + 24 + 12 * Math.sin((x / W) * TAU * 1.5 + 0.4) + 6 * Math.sin((x / W) * TAU * 4);
  g.beginPath();
  for (let x = 0; x <= W; x += 10) g.lineTo(x, riv(x) - 2.6);
  for (let x = W; x >= 0; x -= 10) g.lineTo(x, riv(x) + 2.6);
  g.closePath();
  g.fillStyle = '#7aa4b4';
  g.fill();
  seg(g, 'rgba(255,236,200,.8)', 1.2, Array.from({ length: W / 10 + 1 }, (_, i) => [i * 10, riv(i * 10) - 1.5]));
  seg(g, 'rgba(30,50,60,.5)', 1, Array.from({ length: W / 10 + 1 }, (_, i) => [i * 10, riv(i * 10) + 4]));
  for (const bx of [W * 0.22, W * 0.68]) {
    const by = riv(bx);
    g.fillStyle = '#8a8680';
    g.beginPath();
    g.moveTo(bx - 22, by - 3);
    g.quadraticCurveTo(bx, by - 13, bx + 22, by - 3);
    g.lineTo(bx + 22, by + 4);
    g.lineTo(bx + 14, by + 4);
    g.arc(bx, by + 4, 14, 0, PI, true);
    g.lineTo(bx - 22, by + 4);
    g.closePath();
    g.fill();
    seg(g, 'rgba(255,220,180,.5)', 1, [[bx - 22, by - 3.5], [bx, by - 9.5], [bx + 22, by - 3.5]]);
  }
  // Farmsteads: limewash walls, thatch or shingle, lit windows, smoke straight up; haystacks by them.
  for (let k = 0; k < 14; k++) {
    const hx = r() * W;
    const hy = far + 10 + r() * 50;
    const s = 0.55 + (hy - far) / 120;
    g.fillStyle = '#cfc0a0';
    g.fillRect(hx - 8 * s, hy - 7 * s, 16 * s, 7 * s);
    g.fillStyle = 'rgba(20,24,40,.25)';
    g.fillRect(hx - 8 * s, hy - 7 * s, 5 * s, 7 * s);
    shape(g, [[hx - 10 * s, hy - 7 * s], [hx - 3 * s, hy - 14 * s], [hx + 4 * s, hy - 14 * s], [hx + 11 * s, hy - 7 * s]], r() < 0.6 ? '#a88a52' : '#6a5040');
    if (r() < 0.7) {
      g.fillStyle = 'rgba(255,196,110,.95)';
      g.fillRect(hx + 2 * s, hy - 5 * s, 2 * s, 2 * s);
    }
    for (let q = 0; q < 5; q++) glow(g, '220,222,230', hx + 4 * s + q * 0.6, hy - 16 * s - q * 7 * s, (2 + q * 1.4) * s, 0.22 - q * 0.035, (3 + q * 1.2) * s);
    for (let q = 0; q < 2; q++) {
      const sx = hx + (14 + q * 8) * s;
      g.fillStyle = '#b89a52';
      g.beginPath();
      g.ellipse(sx, hy - 1, 3.4 * s, 4.6 * s, 0, PI, TAU);
      g.fill();
    }
  }
  const mx = W * 0.4;
  const my = riv(mx) - 6;
  g.fillStyle = '#b8a888';
  g.fillRect(mx - 9, my - 12, 18, 12);
  shape(g, [[mx - 11, my - 12], [mx, my - 20], [mx + 11, my - 12]], '#6a5040');
  g.strokeStyle = '#4a3a2a';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(mx + 12, my - 4, 6, 0, TAU);
  g.stroke();
  // Haze thickest far off, so the fields sit down in the valley.
  hazed(g, W, H, far, [0.4, 0.14]);
  return { c, W, H };
}
// The forest edge below the village: spruce tops crowded together, gold larch among them, the sun on their edges, mist in front.
function treeline(W, H, seed, px) {
  const c = canvas(W * px, H * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  const r = seeded(seed);
  const hill = (x) => 40 + 14 * Math.sin((x / W) * TAU * 3 + 1.1) + 8 * Math.sin((x / W) * TAU * 7);
  g.fillStyle = '#18282c';
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 6) g.lineTo(x, hill(x) + 20);
  g.lineTo(W, H);
  g.closePath();
  g.fill();
  for (let x = 0; x < W; x += 5 + r() * 7) {
    const h = 26 + r() * 40;
    const y = hill(x) + 24 + r() * 10;
    if (r() < 0.16) spruceDot(g, x, y, h * 0.85, '#6c5e2e', 'rgba(240,200,110,.5)');
    else spruceDot(g, x, y, h, r() < 0.5 ? '#1a2e30' : '#203638', 'rgba(255,196,150,.3)');
  }
  hazed(g, W, H, 60, [0, 0.5]);
  return { c, W, H };
}
// Larchfall's upper houses on the slope behind the village (Nov 21, Adrian: more depth everywhere): a row of small houses far enough to be
// hazed, limewash and timber, thatch and shingle, a lit window here and there, smoke, spruces between, a path with a fence, on a hillside
// that sinks into mist under it.
function backVillage(W, H, seed, px) {
  const c = canvas(W * px, H * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  const r = seeded(seed);
  const base = 112;
  const hill = (x) => base + 16 * Math.sin(x / 260) + 6 * Math.sin(x / 90);
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 6) g.lineTo(x, hill(x) - 2);
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = vgrad(g, base - 6, H, [[0, '#3e544a'], [0.3, '#33473f'], [1, '#26352f']]);
  g.fill();
  // Spruces down the slope under the houses.
  for (let k = 0; k < W * 0.5; k++) {
    const x = r() * W;
    const y = hill(x) + 30 + Math.pow(r(), 0.8) * (H - hill(x) - 30);
    spruceDot(g, x, y, 10 + (y - base) / 14 + r() * 6, r() < 0.5 ? '#22382f' : '#28403a', 'rgba(255,200,150,.18)');
  }
  for (let x = 20; x < W - 40; ) {
    if (r() < 0.45) {
      const n = 3 + Math.floor(r() * 6);
      for (let q = 0; q < n; q++) spruceDot(g, x + q * 7 + r() * 4, hill(x + q * 7) + 3, 14 + r() * 14, r() < 0.5 ? '#203632' : '#26403a', 'rgba(255,200,150,.25)');
      x += n * 7 + 10 + r() * 30;
      continue;
    }
    const w = 20 + r() * 20;
    const y0 = hill(x + w / 2);
    const two = r() < 0.4;
    const f1 = 12 + r() * 5;
    const f2 = two ? 10 + r() * 3 : 0;
    const stone = r() < 0.5;
    g.fillStyle = stone ? '#7c7a76' : '#a89c86';
    g.fillRect(x, y0 - f1, w, f1);
    if (two) {
      g.fillStyle = '#b4a88e';
      g.fillRect(x - 3, y0 - f1 - f2, w + 6, f2);
      g.fillStyle = '#4a3a2c';
      for (let q = 0; q <= w + 6; q += 9 + r() * 6) g.fillRect(x - 3 + q, y0 - f1 - f2, 1.6, f2);
      g.fillRect(x - 3, y0 - f1 - 1.5, w + 6, 2);
    }
    const top = y0 - f1 - f2;
    const rh = w * 0.5;
    const thatch = r() < 0.6;
    shape(g, [[x - 8, top + 2], [x + w * 0.3, top - rh], [x + w * 0.7, top - rh], [x + w + 8, top + 2]], thatch ? '#8e7a52' : '#5a4a40');
    shape(g, [[x + w / 2, top - rh], [x + w * 0.7, top - rh], [x + w + 8, top + 2], [x + w / 2, top + 2]], 'rgba(255,200,150,.16)');
    shape(g, [[x - 8, top + 2], [x + w * 0.3, top - rh], [x + w / 2, top - rh], [x + w / 2, top + 2]], 'rgba(20,24,50,.18)');
    g.fillStyle = 'rgba(20,24,40,.3)';
    g.fillRect(x, top + 2, w, 4);
    for (let q = 0; q < Math.max(1, Math.round(w / 16)); q++) {
      const wx = x + 4 + q * 12 + r() * 3;
      for (const wy of two ? [y0 - f1 * 0.6, top + f2 * 0.35] : [y0 - f1 * 0.6]) {
        g.fillStyle = r() < 0.45 ? '#ffcf86' : '#2a2a30';
        g.fillRect(wx, wy, 3, 3.5);
      }
    }
    g.fillStyle = '#3a2a1e';
    g.fillRect(x + w * 0.45, y0 - 8, 4, 8);
    if (r() < 0.5) {
      const cx = x + w * (0.2 + r() * 0.6);
      g.fillStyle = '#6a6460';
      g.fillRect(cx - 2, top - rh * 0.7 - 6, 4, 8);
      for (let q = 0; q < 6; q++) glow(g, '214,216,226', cx + q, top - rh * 0.7 - 10 - q * 6, 2 + q * 1.4, 0.22 - q * 0.03, 3 + q * 1.4);
    }
    x += w + 6 + r() * 20;
  }
  // The path along the slope and its fence.
  g.strokeStyle = 'rgba(40,30,20,.7)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 0; x < W; x += 12) {
    g.moveTo(x, hill(x) + 6);
    g.lineTo(x, hill(x) - 2);
  }
  g.moveTo(0, hill(0));
  for (let x = 0; x <= W; x += 12) g.lineTo(x, hill(x) + 1);
  g.stroke();
  hazed(g, W, H, 0, [0.4, 0.46]);
  return { c, W, H };
}
// Thin cloud in streaks (descent.js's way): cool and dark on top, lit warm underneath.
function cloudSprite(px) {
  const W = 2400;
  const H = 220;
  const c = canvas(W * px, H * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  const r = seeded(551);
  for (let i = 0; i < 12; i++) {
    const y = 40 + r() * 150;
    const x = r() * W;
    const w = 110 + r() * 200;
    glow(g, '70,80,112', x, y - 3, w, 0.34, 4 + r() * 5);
    glow(g, '255,186,150', x + 8, y + 2, w * 0.85, 0.26 + r() * 0.2, 2.6 + r() * 3);
  }
  return { c, W, H };
}
function bakeBack(h, dawn) {
  const key = `${Math.round(h)} ${dawn}`;
  if (key === backKey) return;
  backKey = key;
  const px = PHONE ? 0.9 : 1.2;
  // The sky: navy overhead, warming to gold low down (descent.js's colours).
  sky = canvas(4, 512);
  const sg = sky.getContext('2d');
  sg.fillStyle = vgrad(sg, 0, 512, [[0, '#0e1832'], [0.25, '#1e3256'], [0.48, '#46608a'], [0.62, '#9a9cac'], [0.72, '#dcac8a'], [0.8, '#f2c896'], [0.9, '#f8dcb4'], [1, '#e2d0bc']]);
  sg.fillRect(0, 0, 4, 512);
  clouds = cloudSprite(px * 0.7);
  // The road draws larchvista.js's layers instead (dawn): don't bake these for it.
  if (dawn) return;
  // mist: where its bank lies on the layer (0-1 of its height).
  ranges = [
    { p: 0.04, y: 20, mist: 0.75, ...rangeSprite(3000, 460, 811, { px, y0: 420, amp: 310, step: 190, rough: 40, col: ['#8a8eaa', '#6a7494'], snow: 'rgba(240,232,236,.94)', lit: 'rgba(255,190,156,.4)', shade: 'rgba(40,48,92,.32)', rim: 'rgba(255,214,186,.85)', haze: 'rgba(226,206,204,.5)' }) },
    { p: 0.1, y: 150, mist: 0.72, ...rangeSprite(2600, 380, 977, { px, y0: 330, amp: 170, step: 170, rough: 26, col: ['#52688a', '#3c506c'], snow: 'rgba(214,220,234,.8)', lit: 'rgba(255,182,150,.28)', shade: 'rgba(24,36,70,.32)', rim: 'rgba(255,206,176,.6)', haze: 'rgba(214,200,206,.45)' }) },
    { p: 0.2, y: 214, mist: 0.55, ...valleySide(3200, 320, 1203, px) },
    { p: 0.3, y: 412, mist: 0.02, ...valleyFloor(4200, 300, 1307, px) },
    { p: 0.4, y: 440, mist: 0.3, ...treeline(1800, 260, 1409, px) },
    { p: 0.58, y: 78, mist: 0.3, until: 4300, ...backVillage(3000, 460, 1511, px) },
  ];
}
// Dec 13 (speed, the same picture): where a layer's paint starts (t0) and the row from which it's solid to its foot (op), in its own units,
// read once off a copy. drawLarchBack draws each layer only from t0 down to where a nearer solid layer covers it.
function rowsOf(R) {
  const { c } = R;
  const k = c.height / R.H;
  // Read back in 128-row strips off a scratch copy, only as far as needed (the layer itself is never read: that can move it off the
  // GPU). Once a page, while the loading mark holds.
  const W = c.width;
  const S = 128;
  const t = canvas(W, S);
  const tg = t.getContext('2d');
  let at = -1;
  let d = null;
  const rowAt = (y) => {
    const s0 = y - (y % S);
    if (s0 !== at) {
      tg.clearRect(0, 0, W, S);
      tg.drawImage(c, 0, s0, W, S, 0, 0, W, S);
      d = new Uint32Array(tg.getImageData(0, 0, W, S).data.buffer);
      at = s0;
    }
    return (y - s0) * W;
  };
  // Little-endian RGBA: alpha is the top byte.
  const any = (y) => {
    for (let i = rowAt(y), e = i + W; i < e; i++) if (d[i] >>> 24) return true;
    return false;
  };
  const all = (y) => {
    for (let i = rowAt(y), e = i + W; i < e; i++) if (d[i] >>> 24 !== 255) return false;
    return true;
  };
  let top = 0;
  while (top < c.height && !any(top)) top++;
  let op = c.height;
  while (op > 0 && all(op - 1)) op--;
  return { t0: top / k, op: (op + 1) / k };
}
// Dec 13 (speed, the same picture): the sky and the sun's glows sit still on the screen sideways, so they're one screen-sized picture,
// painted again only when the camera's height, the scale or the screen changes (they were 2.4 screens of pixels a frame, now 1).
let skyPic = null;
// A long soft wedge of light, and a bank of mist (both behind the world).
const raySprite = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(64, 256);
    const g = c.getContext('2d');
    g.fillStyle = hgrad(g, 0, 64, [[0, 'rgba(255,230,190,0)'], [0.5, 'rgba(255,230,190,1)'], [1, 'rgba(255,230,190,0)']]);
    g.beginPath();
    g.moveTo(30, 0);
    g.lineTo(34, 0);
    g.lineTo(64, 256);
    g.lineTo(0, 256);
    g.fill();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vgrad(g, 0, 256, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, 0, 64, 256);
    return c;
  };
})();
const mistSprite = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(256, 48);
    const g = c.getContext('2d');
    for (let i = 0; i < 7; i++) glow(g, '246,238,232', 30 + i * 33, 24 + Math.sin(i * 1.9) * 5, 46, 0.55, 16);
    return c;
  };
})();
// The road's land (larchvista.js), baked on first sight.
let vista = null;
// Nov 30: the beacons start once the screen's middle passes here (the palace well in view, coming up to the gorge's bridge), once a
// page load; campaign.js `LF_TALK` has your line on it.
const BEACON_X = 4300;
let beaconT = null;
// seen: the world rectangle on screen ({ l, t, w, h }).
export function drawLarchBack(g, seen, now, dawn = false) {
  bakeBack(seen.h, dawn);
  if (dawn && !vista) {
    vista = bakeVista(PHONE ? 0.9 : 1.2);
    for (const R of vista.layers) Object.assign(R, rowsOf(R));
  }
  const { l, t, w, h } = seen;
  // The sky follows the camera a little when it climbs: higher up, more of the navy.
  const s0 = t * 0.75 - 380;
  const s1 = s0 + 1100;
  // The sun, low ahead on the right, behind the far range.
  const sunX = l + w * SUN_X;
  const sunY = t * 0.95 + 236;
  const paintSky = (g) => {
    g.fillStyle = '#0e1832';
    if (s0 > t - 20) g.fillRect(l - 20, t - 20, w + 40, s0 - t + 21);
    g.drawImage(sky, 0, 0, 4, 512, l - 20, s0, w + 40, s1 - s0);
    g.fillStyle = '#e2d0bc';
    if (s1 < t + h + 20) g.fillRect(l - 20, s1 - 1, w + 40, t + h + 21 - s1);
    // Nov 29 (Adrian: 6am, sunrise): the road's horizon burns over the peaks. Not Ken's Rise, which bakes this sky too.
    if (dawn) glow(g, '255,160,70', l + w * 0.62, t + h * 0.34, w * 0.75, 0.6, h * 0.24);
    glow(g, '255,200,150', sunX, sunY, w * 0.6, 0.42, 300);
    glow(g, '255,224,176', sunX, sunY, 180, 0.6, 130);
    // At dawn its core stays gold through the night tint (white read as a blue-white dot).
    glow(g, dawn ? '255,196,104' : '255,248,232', sunX, sunY, 26, 1, 26, true);
  };
  const m = g.getTransform();
  const C = g.canvas;
  // Only a plain scale-and-move onto a canvas we can match (the road's screen); anything else paints as before.
  if (!m.b && !m.c && C.width > 0) {
    const r2 = (v) => Math.round(v * 2);
    const key = [C.width, C.height, m.a.toFixed(4), m.d.toFixed(4), r2(s0 * m.d + m.f), r2(sunX * m.a + m.e), r2(sunY * m.d + m.f), r2(w * m.a), r2(h * m.d), dawn ? 1 : 0].join();
    if (skyPic?.key !== key) {
      if (!skyPic || skyPic.c.width !== C.width || skyPic.c.height !== C.height) skyPic = { c: canvas(C.width, C.height) };
      const sg = skyPic.c.getContext('2d');
      sg.setTransform(1, 0, 0, 1, 0, 0);
      sg.clearRect(0, 0, C.width, C.height);
      sg.setTransform(m);
      paintSky(sg);
      skyPic.key = key;
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(skyPic.c, 0, 0);
    g.restore();
  } else paintSky(g);
  // Stars still out at the top (over the sun's haze now, too faint to tell).
  for (let i = 0; i < 30; i++) {
    const x = l + ((((i * 0.618 * w - l * 0.02) % w) + w) % w);
    const y = s0 + ((i * 0.37) % 1) * 260;
    if (y > t + h * 0.4) continue;
    g.fillStyle = `rgba(236,240,255,${(0.2 + ((i * 0.29) % 1) * 0.4).toFixed(2)})`;
    g.fillRect(x, y, 1.2, 1.2);
  }
  // Cloud drifting slowly, lit underneath.
  {
    const p = 0.03;
    const C = dawn ? vista.clouds : clouds;
    const cx0 = l * (1 - p) - now * 0.003;
    const off = ((cx0 % C.W) + C.W) % C.W;
    const cy = t * 0.9 + (dawn ? 6 : 40);
    for (let x = cx0 - off - C.W; x < l + w + C.W; x += C.W) if (x + C.W > l - 40) g.drawImage(C.c, x, cy, C.W, C.H);
  }
  // Nov 30 (Adrian: the blend into Ken's sunrise popped in): the road keeps this one backdrop to its end; the film takes it from there.
  const layers = dawn ? vista.layers : ranges;
  const fadeOf = (R) => (R.until ? clamp01((R.until - l) / 500) : 1);
  const yOf = (R) => t * (1 - R.p * 1.6) + R.y - 20;
  // The road's layers slide at their own depth; Ken's Rise's still bake keeps the old placing.
  const xOf = (R) => (dawn ? l - ((((l * R.p) % R.W) + R.W) % R.W) - R.W : l * (1 - R.p) - ((l * (1 - R.p)) % R.W) - R.W);
  for (const [n, R] of layers.entries()) {
    const x0 = xOf(R);
    const y0 = yOf(R);
    // A layer that belongs to one part of the valley fades out past it.
    const fade = fadeOf(R);
    if (fade <= 0) continue;
    g.globalAlpha = fade;
    // Dec 13 (speed): from just above its first paint to just under where a nearer layer drawn whole and solid covers it (`rowsOf`).
    let top = 0;
    let bot = R.H;
    if (R.op != null) {
      top = Math.max(0, R.t0 - 3);
      // A nearer solid band [its solid row, its foot] hides this layer's rows inside it; trim the foot while a band holds it.
      for (let pass = 0, moved = true; moved && pass < 4; pass++) {
        moved = false;
        for (let j = n + 1; j < layers.length; j++) {
          const L = layers[j];
          if (L.op == null || L.op >= L.H || fadeOf(L) < 1) continue;
          const a = yOf(L) + L.op + 3 - y0;
          if (a < bot && yOf(L) + L.H >= y0 + bot) (bot = Math.max(top, a)), (moved = true);
        }
      }
    }
    // Whole source rows: a fractional source edge resamples the layer differently.
    const ks = R.c.height / R.H;
    const r0 = Math.floor(top * ks);
    const r1 = Math.min(R.c.height, Math.ceil(bot * ks));
    if (r1 > r0) for (let x = x0; x < l + w + R.W; x += R.W) if (x + R.W > l - 20) g.drawImage(R.c, 0, r0, R.c.width, r1 - r0, x, y0 + r0 / ks, R.W, (r1 - r0) / ks);
    // Where two tiles of a nearer layer meet, their edge pixels are half see-through: the hidden rows still show there, in a thin slice.
    if (r1 < R.c.height) {
      g.save();
      g.beginPath();
      for (let j = n + 1; j < layers.length; j++) {
        const L = layers[j];
        for (let x = xOf(L); x < l + w + L.W; x += L.W) if (x > l - 20) g.rect(x - 2, y0 + r1 / ks - 1, 4, R.H - r1 / ks + 1);
      }
      g.clip();
      for (let x = x0; x < l + w + R.W; x += R.W) if (x + R.W > l - 20) g.drawImage(R.c, 0, r1, R.c.width, R.c.height - r1, x, y0 + r1 / ks, R.W, R.H - r1 / ks);
      g.restore();
    }
    // Nov 30: King Henry's palace on the big fall (henry.js), baked sharper than its layer.
    const T = R.top;
    // Dec 10: the balloon house (larchvista.js `drawUp`) rises from behind the palace, so it goes under it.
    if (R.falls) for (let x = x0; x < l + w + R.W; x += R.W) if (x + R.W > l - 20) drawUp(g, x, y0, l, l + w, now);
    if (T) for (let x = x0; x < l + w + R.W; x += R.W) if (x + T.x + T.W > l && x + T.x < l + w) g.drawImage(T.c, x + T.x, y0 + T.y, T.W, T.H);
    if (T) {
      if (beaconT === null && l + w / 2 > BEACON_X) beaconT = now;
      for (let x = x0; x < l + w + R.W; x += R.W) if (x + R.W > l - 20) drawBeacons(g, x, y0, l, l + w, now, beaconT);
    }
    if (R.falls) for (let x = x0; x < l + w + R.W; x += R.W) if (x + R.W > l - 20) drawFalls(g, R.falls, x, y0, l, l + w, now);
    g.globalAlpha = 1;
    if (R.p > 0.08) {
      g.globalAlpha = 0.32;
      for (let i = 0; i < 3; i++) {
        const xx = l - 300 + ((((now * (0.004 + i * 0.002) + i * 400 - l * 0.1) % (w + 700)) + w + 700) % (w + 700));
        g.drawImage(mistSprite(), xx - 360, y0 + R.H * R.mist - 30 + i * 14, 760, 70);
      }
      g.globalAlpha = 1;
    }
  }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(sunX, sunY);
    g.rotate(-0.95 + (i - 1.5) * 0.2 + Math.sin(now / 5000 + i * 1.7) * 0.03);
    g.globalAlpha = 0.018 + 0.008 * Math.sin(now / 3100 + i);
    g.drawImage(raySprite(), -30 - i * 8, 0, 60 + i * 16, 700);
    g.restore();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  riverBack(g, l, w, now);
  // Rooks crossing the valley now and then, far off.
  const cyc = 26000;
  const u = (now % cyc) / cyc;
  if (u < 0.6) {
    const bx = l - 60 + (u / 0.6) * (w + 160);
    const by = t + h * 0.24 + Math.sin(now / 2300) * 12;
    g.strokeStyle = 'rgba(30,30,44,.8)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const x = bx - (i % 3) * 22 - i * 9;
      const y = by + ((i * 37) % 23) - 10;
      const f = Math.sin(now / 110 + i * 1.7) * 3;
      g.beginPath();
      g.moveTo(x - 5, y - f);
      g.quadraticCurveTo(x - 2, y - 1, x, y + 1);
      g.quadraticCurveTo(x + 2, y - 1, x + 5, y - f);
      g.stroke();
    }
  }
  if (dawn) underFog(g, seen, now, false);
}

// Dec 5 (Adrian: more fog under the floors you stand on, like smoke, so it feels high up; then: the soft glows read as lights, bad):
// flat painted banks, the land's way: a bumpy top lit along its rim, a solid slate body, each a seamless tile so a rank is one bank.
// Behind the world (`front` false) two ranks fill the gorges; in front one rank eases to stay 80 under the lowest ground on screen,
// so it never reaches anyone standing.
const FOG_W = 640;
const FOG_H = 300;
const FOG_FOOT = ['#2e3a58', '#343f5f'];
const fogSprite = (() => {
  const made = [];
  return (k) => {
    if (made[k]) return made[k];
    const c = canvas(FOG_W / 2, FOG_H / 2);
    const g = c.getContext('2d');
    g.scale(0.5, 0.5);
    const r = seeded(7700 + k * 31);
    const puffs = [];
    for (let x = 0; x < FOG_W - 20; x += 26 + r() * 30) puffs.push([x, 46 + r() * 26, 22 + r() * 26]);
    const body = (dy, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      for (const [x, y, rad] of puffs) {
        for (const o of [-FOG_W, 0, FOG_W]) {
          g.moveTo(x + o + rad, y + dy);
          g.arc(x + o, y + dy, rad, 0, TAU);
        }
      }
      g.rect(0, 60 + dy, FOG_W, FOG_H);
      g.fill();
    };
    body(0, k ? '#5a6890' : '#4e5c82');
    body(5, k ? '#465478' : '#3c4a6c');
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, 60, FOG_H - 30, [[0, 'rgba(30,38,64,0)'], [1, 'rgba(30,38,64,.45)']]);
    g.fillRect(0, 0, FOG_W, FOG_H);
    return (made[k] = c);
  };
})();
let fogY = null;
function fogRank(g, l, w, t, h, k, y, drift) {
  const x0 = l - ((((l - drift) % FOG_W) + FOG_W) % FOG_W);
  for (let x = x0; x < l + w; x += FOG_W) g.drawImage(fogSprite(k), x, y, FOG_W, FOG_H);
  if (y + FOG_H < t + h) {
    g.fillStyle = FOG_FOOT[k];
    g.fillRect(l, y + FOG_H - 1, w, t + h - y - FOG_H + 1);
  }
}
function underFog(g, seen, now, front) {
  const { l, t, w, h } = seen;
  if (!front) {
    g.globalAlpha = 0.7;
    fogRank(g, l, w, t, h, 0, 236, now * 0.004);
    fogRank(g, l, w, t, h, 1, 324, now * 0.007 + 260);
    g.globalAlpha = 1;
    return;
  }
  let low = LF_LAVA - 150;
  for (let x = l - 40; x < l + w + 40; x += 30) {
    const gy = groundAt(x);
    if (gy != null && gy > low) low = gy;
  }
  const want = Math.min(low + 40, LF_LAVA);
  fogY = fogY === null ? want : fogY + (want - fogY) * 0.06;
  // Never over a floor on screen, even while easing down to a lower one.
  const y = Math.max(fogY, want - 20);
  if (y >= LF_LAVA - 10) return;
  g.globalAlpha = 0.5;
  fogRank(g, l, w, t, h, 1, y, now * 0.011 + 120);
  g.globalAlpha = 1;
}

// ======================================================================================================================================
// ---------- The light: where the low sun reaches ----------
// The sun is low on the right (about 19 degrees), so anything higher to your right throws its shadow down to the left: a higher cliff
// (`terrain`, onto everything under its line), a house, a tree, a tall post (onto what stands on the ground to its left, not onto the rock
// faces below, which face you). Worked out once per column of 4 units; `sunAt` reads it (0 shade, 1 sun) with a soft edge that widens
// with distance.
const SUN_K = 0.34;
const GX0 = WAY.L - 600;
const GS = 4;
const GN = Math.ceil((LF_END + 1600 - GX0) / GS) + 1;
const SW = 28;
const SH = 11;
function topAt(x) {
  const y = groundAt(x);
  // The mountain over the tunnel's mouth: one top for the light, so its face darkens the same either side. Dec 6: only up to its face (the
  // brow's overhang past it counted as rock, and lit everything under it as inside the mountain, a hard edge at the mouth).
  if (x < WAY.L + 8) return Math.min(y ?? LF_LAVA, wayMassTop(x));
  if (y != null) return y;
  if (x >= LF_END) return LF_LAVA;
  return LF_LAVA;
}
const colOf = (x) => Math.max(0, Math.min(GN - 1, Math.round((x - GX0) / GS)));
let LT = null;
function lt() {
  if (LT) return LT;
  const tops = new Float32Array(GN);
  for (let i = 0; i < GN; i++) tops[i] = topAt(GX0 + i * GS);
  const ts = new Float32Array(GN);
  const td = new Float32Array(GN);
  for (let i = 0; i < GN; i++) {
    const own = tops[i];
    let best = 1e9;
    let d = 0;
    for (let j = i + 1; j < GN; j++) {
      const dx = (j - i) * GS;
      if (dx > 3200 || dx * SUN_K - 600 > best) break;
      const y = tops[j];
      if (y < own - 2) {
        const v = y + dx * SUN_K;
        if (v < best) {
          best = v;
          d = dx;
        }
      }
    }
    ts[i] = best;
    td[i] = d;
  }
  // The Way Down (Dec 1): a higher block's own column saw no shadow while the one past its cliff did, so the light stopped on a vertical
  // line down the rock under every cliff. The shadow's edge carries on left of the cliff, falling steeply, a slanted edge instead.
  for (let i = GN - 2; i >= 0; i--) {
    if (GX0 + i * GS >= WAY.END) continue;
    const v = ts[i + 1] + GS * 1.4;
    if (ts[i + 1] < 1e8 && v < ts[i]) {
      ts[i] = v;
      td[i] = td[i + 1] + GS;
    }
  }
  // Dec 6 (the Hunting grounds' ravines): a ravine's column took its shadow from any lower floor past it, a floor's didn't, so every lip
  // stood on a vertical light edge. On the Way Down the shadow line and how much a column is a hole are blended over 80 either way.
  // Past the end too, over the last ramp down to the village shelf (it ended in a light edge at WAY.END).
  const wayCols = Math.max(0, Math.min(GN, Math.round((WAY.END + 400 - GX0) / GS)));
  const blur = (src, k, cap) => {
    const out = new Float32Array(src);
    for (let i = 0; i < wayCols; i++) {
      let sum = 0;
      let n = 0;
      for (let j = Math.max(0, i - k); j <= Math.min(GN - 1, i + k); j++) {
        sum += Math.min(src[j], cap);
        n++;
      }
      out[i] = sum / n;
    }
    return out;
  };
  // A lit column counts as shaded from 260 under the nearest ground down (dark there from depth anyway), not from 1600: blended against
  // 1600 the line still dropped near vertically at the last shaded column, a hard tone edge down every ravine. Every column, lit too.
  const near = new Float32Array(GN);
  const lip = new Float32Array(GN);
  for (let i = 0; i < wayCols; i++) {
    let m = LF_LAVA;
    for (let j = Math.max(0, i - 40); j <= Math.min(GN - 1, i + 40); j++) m = Math.min(m, tops[j]);
    lip[i] = m;
    near[i] = Math.min(ts[i], m + 260);
  }
  // The ground's top smoothed over 48 either way (a hole counts as its higher lip), for "under the ground" on the Way Down: switched
  // per column it drew a vertical tone edge at every step down, through whatever stood at its foot.
  // The mountain over the mouth stays out of it (its own top, and the floor's beside it): mixed in, it lit a band down its face.
  const inMass = (i) => GX0 + i * GS < WAY.L + 8;
  const tsm = blur(tops.map((t, i) => (inMass(i) ? WAY.MOUTH.y : t >= LF_LAVA ? lip[i] : t)), 12, 1e9);
  for (let i = 0; i < wayCols && inMass(i); i++) tsm[i] = tops[i];
  const ts2 = blur(near, 50, 1600);
  // Handed back to the village's own over the last 200 (switched, it drew a vertical edge down the shelf's rock at -80).
  for (let i = 0; i < wayCols; i++) ts[i] = ts2[i] + (Math.min(ts[i], 1600) - ts2[i]) * smooth01((i - wayCols + 50) / 50);
  const holeAt = new Float32Array(GN);
  for (let i = 0; i < wayCols; i++) holeAt[i] = GX0 + i * GS > WAY.L + 8 && tops[i] >= LF_LAVA ? 1 : 0;
  const holeF = blur(holeAt, 12, 1);
  const { hard, soft } = occluders();
  const sweep = (list) => {
    const s = new Float32Array(GN);
    const d = new Float32Array(GN);
    list.sort((p, q) => q[0] - p[0]);
    let j = 0;
    let best = Infinity;
    let bestL = 0;
    for (let i = GN - 1; i >= 0; i--) {
      const x = GX0 + i * GS;
      while (j < list.length && list[j][0] > x) {
        if (list[j][1] < best) {
          best = list[j][1];
          bestL = list[j][0];
        }
        j++;
      }
      s[i] = best === Infinity ? 1e9 : best - x * SUN_K;
      d[i] = bestL - x;
    }
    return [s, d];
  };
  const [os, od] = sweep(hard);
  const [ss, sd] = sweep(soft);
  // The ground's height smoothed, for how deep into the rock a point is.
  const stop = new Float32Array(GN);
  const savg = new Float32Array(GN);
  for (let i = 0; i < GN; i++) {
    let sum = 0;
    let n = 0;
    for (let j = Math.max(0, i - 20); j <= Math.min(GN - 1, i + 20); j++) {
      sum += Math.min(tops[j], LF_LAVA);
      n++;
    }
    savg[i] = sum / n;
    stop[i] = Math.min(tops[i], sum / n);
  }
  // The Way Down (Dec 1): each block's rock went dark from its own top, so under every cliff the face changed tone on a vertical line.
  // Its faces read depth from the higher ground's top carried down and away at half a unit a unit instead, one smooth falloff.
  const wstop = new Float32Array(GN);
  for (let i = 0; i < GN; i++) wstop[i] = stop[i];
  for (let i = 1; i < GN; i++) wstop[i] = Math.min(wstop[i], wstop[i - 1] + GS * 0.5);
  for (let i = GN - 2; i >= 0; i--) wstop[i] = Math.min(wstop[i], wstop[i + 1] + GS * 0.5);
  return (LT = { tops, ts, td, os, od, ss, sd, stop, savg, wstop, holeF, lip, wayCols, tsm });
}
// What stands up in the sun's way, as [left edge, min(y + x * SUN_K) over its outline]: houses (roof, chimney, tower) and tall posts
// hard, trees and the Long Stair's frame soft (light through them).
function occluders() {
  const hard = [];
  const soft = [];
  const add = (list, pts) => {
    let left = Infinity;
    let c = Infinity;
    for (const [px, py] of pts) {
      left = Math.min(left, px);
      c = Math.min(c, py + px * SUN_K);
    }
    list.push([left, c]);
  };
  for (const L of LAYOUT) {
    const R = L.roof;
    const pts = [[R.rl, R.y], [R.cx - R.ridge / 2, R.y - R.rh], [R.cx + R.ridge / 2, R.y - R.rh], [R.rr, R.y]];
    if (L.chim) pts.push([L.chim.x, L.chim.y1]);
    if (L.tower) pts.push([L.tower.x - 16, L.tower.top - 36], [L.tower.x + 23, L.tower.top - 72]);
    add(hard, pts);
  }
  for (const [k, x, s] of TREES) {
    // The Way Down's wood (Dec 1): a tree's cast shade here ran to the left on a hard vertical edge, a box on the floor; its foot shade only.
    if (x < WAY.END) continue;
    const y = groundAt(x) ?? 420;
    const h = (k === 'pine' ? 150 : k === 'larch' ? 170 : k === 'birch' ? 125 : 120) * s;
    add(soft, [[x, y - h], [x - h * 0.32, y - h * 0.3]]);
  }
  for (const d of DECKS) if (d.k === 'tower') add(hard, [[d.x - 14, d.y - 46], [d.x + d.w / 2, d.y - 84]]);
  // The Way Down's rows: no cast shade (Dec 1: the sweep shades everything left of an occluder, which put a box with a hard vertical edge
  // on the floor under each ledge); the occlusion glow under each deck does that job.
  const TALL = { palisade: [-6, 172], gate: [-12, 160], gong: [-30, 92], horn: [-4, 104], antlerarch: [-36, 150], stall: [-4, 80], wagon: [-52, 84], cagecart: [-2, 88], board: [-16, 140], netpost: [-6, 94], pelts: [-30, 86], racks: [-2, 86], washing: [-32, 82], dummies: [-14, 62], gamepole: [-30, 94], blades: [-2, 70], armour: [-4, 78] };
  for (const [k, x] of PROPS) {
    const t = TALL[k];
    if (t) add(hard, [[x + t[0], (groundAt(x) ?? 420) - t[1]]]);
  }
  add(soft, [[STAIR_X[0], 40], [STAIR_X[1], 40]]);
  return { hard, soft };
}
export function sunAt(x, y) {
  const T = lt();
  const i = colOf(x);
  let s = 1;
  // Dec 5: on the Way Down a soft edge (sharp, it ran as a straight dark line across the holes and the faces under them).
  // Dec 6 (Adrian: the shadowing confusing): no ground casts a shadow on the Way Down; a cliff's threw diagonal wedges over the bank
  // and woods far behind it. Its ravines darken by depth alone; the cast shade comes back over 200 past WAY.END + 200.
  const cast = x < WAY.END + 200 ? 0 : clamp01((x - WAY.END - 200) / 200);
  if (cast > 0 && T.ts[i] < 1e8) s = 1 - cast * (1 - clamp01((T.ts[i] - y) / ((x < WAY.END + 400 ? 70 : 3) + T.td[i] * 0.03) + 0.5));
  // Trees' and posts' shade the same: none on the Way Down (it slanted over the woods behind too), back with the cast shade. It stops at
  // the ground's top, over 30: on the Way Down's end the smoothed top (`tsm`; cut off at each column's own it drew a vertical tone edge
  // at each lip).
  const way = i < T.wayCols;
  const k = (way ? cast : 1) * clamp01(1 - (y - (way ? T.tsm[i] : T.tops[i]) - TF - 3) / 30);
  if (k > 0) {
    if (T.os[i] < 1e8) s = Math.min(s, 1 - k * 0.65 * (1 - clamp01((T.os[i] - y) / (6 + T.od[i] * 0.06) + 0.5)));
    if (T.ss[i] < 1e8) s = Math.min(s, 1 - k * 0.5 * (1 - clamp01((T.ss[i] - y) / (6 + T.sd[i] * 0.05) + 0.5)));
  }
  return s;
}
// One point's light: out[0..2] the multiplied colour, out[3] the sun's added warmth.
const L0 = [0, 0, 0, 0];
const L1 = [0, 0, 0, 0];
function pixLight(T, x, y, out) {
  const s = sunAt(x, y);
  // Nov 21, later (triple A pass): the rock falls off into the dark faster, so the ground's top line stands out more.
  const ci = colOf(x);
  const hf = x < WAY.END ? T.holeF[ci] : 0;
  // How far under the ground's top: on the Way Down from the smoothed top (`tsm`), eased over 30, so a step down slants.
  const way = x < WAY.END;
  // Dec 9: over a hole too, from its lips' smoothed line (counted as under all the way up, the bank's snow over each hole went dark
  // and cold on a vertical line at the lip).
  const under = way ? clamp01((y - T.tsm[ci] - TF - 3) / 30) : y > T.tops[ci] + TF + 3 ? 1 : 0;
  const vW = y - T.wstop[ci] - TF - 6;
  const vS = y - (way ? T.savg[ci] : T.stop[ci]) - TF - 6;
  const dW = clamp01(vW / 250);
  let depth = way ? clamp01(vS / 250) * (1 - under) + dW * under : clamp01(vS / 250);
  // Dec 6: a hole's depth and its floor's blended over its lip (`holeF`), they met on a vertical line through whatever stood there.
  // Dec 9 (/rate): hf 1 (a hole wider than the blend, 96) was skipped too, so its middle went bright on a vertical edge (a pale box).
  if (way && hf > 0) depth += (dW - depth) * hf;
  // (Dec 6 to Dec 9 the old headwall's wing reached 72 past the mountain and the shelf darkened to meet it; the turned wall ends at
  // the mountain's corner, and mirrored onto the tunnel's sill that darkening showed as a band at the join.)
  // Dec 9 (Adrian: Area 9's cliffs and their shadowing, "use them instead"): on the Way Down the faces and holes go as dark as Area 9's
  // (mossart.js `greenFace`: nothing for the first 40 under the top, then down to about a fifth of the light 340 under it), easing back to
  // the village's over the 300 before its end.
  const fW = way ? 1 - smooth01((x - WAY.END + 300) / 300) : 0;
  let dk = 1 - 0.54 * depth;
  let bl = 1 - 0.3 * depth;
  if (fW > 0) {
    let v = Math.max(0, vS) * (1 - under) + Math.max(0, vW) * under;
    if (hf > 0) v += (Math.max(0, vW) - v) * hf;
    const d9 = smooth01((v - 40) / 300);
    dk = mix(dk, 1 - 0.8 * d9, fW);
    bl = mix(bl, 1 - 0.72 * d9, fW);
  }
  out[0] = (146 + 109 * s) * dk;
  out[1] = (156 + 90 * s) * dk;
  out[2] = (206 + 26 * s) * bl;
  // The sun's gold mostly on what stands up and the ground's top; rock faces keep their grey.
  // Down a hole the sun's gold fades out with depth (a hard switch drew a slanted line there).
  // Dec 6: blended into a hole's over 80 either side of a lip (`holeF`), not switched.
  const own = under > 0 ? 1 - 0.6 * under : 1;
  const face = hf > 0 ? own + (1 - 0.6 * clamp01((y - T.wstop[ci] - TF) / 90) - own) * hf : own;
  const wv = s * face * (1 - depth) * (0.45 + 0.55 * clamp01((330 - y) / 420));
  out[3] = wv;
}
// The light baked over one chunk: M (multiplied: sun warm, shade blue, darker with depth into the rock, then ambient occlusion) and A
// (added: the sun's warmth where it reaches, warm pools at the windows, lanterns and forge), each masked to the chunk's own pixels.
const LQ = 4;
let lightTmp = null;
function* lightChunk(c, i) {
  yield* lightSteps(c, i * CH - MG, topOf(i), CH + MG * 2, BOT - topOf(i));
}
// The same light over any baked piece of the world (a chunk, or a house's roof in house3D): c covers x0..x0+W, y0..y0+H.
function lightArea(c, x0, y0, W, H, shared) {
  drain(lightSteps(c, x0, y0, W, H, shared));
}
// Dec 5: in steps (a band of rows, the shade, the warmth, the blend) so a chunk baked ahead is spread over frames (`bakeNext`).
function* lightSteps(c, x0, y0, W, H, shared = c.width * c.height > 1e6) {
  const T = lt();
  const lw = Math.ceil(W / LQ);
  const lh = Math.ceil(H / LQ);
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  const md = mg.createImageData(lw, lh);
  const ad = ag.createImageData(lw, lh);
  for (let py = 0; py < lh; py++) {
    const y = y0 + (py + 0.5) * LQ;
    for (let px = 0; px < lw; px++) {
      const x = x0 + (px + 0.5) * LQ;
      const k = (py * lw + px) * 4;
      pixLight(T, x, y, L0);
      // Dec 9 (/rate): the mountain's toe reaches past its last column (about WAY.L + 2, as the grid rounds) and lit as open air there it stood on a vertical
      // tone edge; its light eases from the mountain's over 70 across and 24 down to the floor's back (the bank beside it a little
      // shaded too).
      const f = x >= WAY.L - 2 && x < WAY.L + 72 ? (1 - smooth01((x - WAY.L + 2) / 74)) * smooth01((WAY.MOUTH.y + TB - 2 - y) / 24) : 0;
      if (f > 0) {
        pixLight(T, WAY.L - 8, y, L1);
        for (let j = 0; j < 4; j++) L0[j] += (L1[j] - L0[j]) * f;
      }
      md.data[k] = L0[0];
      md.data[k + 1] = L0[1];
      md.data[k + 2] = L0[2];
      md.data[k + 3] = 255;
      ad.data[k] = 62 * L0[3];
      ad.data[k + 1] = 34 * L0[3];
      ad.data[k + 2] = 8 * L0[3];
      ad.data[k + 3] = 255;
    }
    if (py % 24 === 23) yield;
  }
  mg.putImageData(md, 0, 0);
  ag.putImageData(ad, 0, 0);
  for (const q of [mg, ag]) q.setTransform(1 / LQ, 0, 0, 1 / LQ, -x0 / LQ, -y0 / LQ);
  mg.globalCompositeOperation = 'multiply';
  occlusion(mg, x0 - 160, x0 + W + 160);
  yield;
  ag.globalCompositeOperation = 'lighter';
  warmth(ag, x0 - 200, x0 + W + 200);
  yield;
  // The chunks share one scratch canvas; a roof (small, rare) gets its own.
  const chunk = shared;
  let tmp = chunk ? lightTmp : null;
  if (!tmp || tmp.width !== c.width || tmp.height !== c.height) tmp = canvas(c.width, c.height);
  if (chunk) lightTmp = tmp;
  const tg = tmp.getContext('2d');
  const cg = c.getContext('2d');
  cg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, c.width, c.height);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(c, 0, 0);
    cg.globalCompositeOperation = op;
    cg.drawImage(tmp, 0, 0);
  }
  cg.globalCompositeOperation = 'source-over';
  tg.globalCompositeOperation = 'source-over';
}
const AO = '58,62,104';
function occlusion(g, a, b) {
  for (const L of LAYOUT) {
    if (L.x1 < a || L.x0 > b) continue;
    const { h, base } = L;
    glow(g, AO, L.cx, base, L.w * 0.62 + 20, 0.75, 9);
    if (h.style === 'open') {
      g.fillStyle = vgrad(g, L.top, base, [[0, 'rgba(58,62,104,.85)'], [0.6, 'rgba(58,62,104,.5)'], [1, 'rgba(58,62,104,.35)']]);
      g.fillRect(h.x, L.top, h.w, base - L.top);
      continue;
    }
    // Under the eaves, and under each jetty.
    g.fillStyle = vgrad(g, L.top, L.top + 30, [[0, 'rgba(58,62,104,.9)'], [1, 'rgba(58,62,104,0)']]);
    g.fillRect(L.left - 2, L.top, L.w + 4, 30);
    for (const F of L.floors) {
      if (F.i === 0 || h.style === 'log') continue;
      const y = F.y + F.h;
      g.fillStyle = vgrad(g, y, y + 20, [[0, 'rgba(58,62,104,.8)'], [1, 'rgba(58,62,104,0)']]);
      g.fillRect(F.x + 8, y, F.w - 16, 20);
    }
    if (L.door) glow(g, AO, L.door.x + 17, base - 30, 22, 0.7, 34);
    // The tavern's arcade: the room in its own shade, darkest up under the beams and in the back corners.
    if (h.style === 'tavern') for (const [p, q] of TAVERN.bays) {
      g.fillStyle = vgrad(g, TAVERN.top, base, [[0, 'rgba(58,62,104,.95)'], [0.45, 'rgba(58,62,104,.6)'], [1, 'rgba(58,62,104,.3)']]);
      g.fillRect(p, TAVERN.top, q - p, base - TAVERN.top);
    }
  }
  for (const [, x, s] of TREES) glow(g, AO, x, groundAt(x) ?? 420, 30 * s, 0.6, 6);
  for (const [k, x] of PROPS) if (x > a - 100 && x < b + 100 && k !== 'wheel') glow(g, AO, x + (PROP_FOOT[k] ?? 0), groundAt(x) ?? 420, PROP_W[k] ?? 26, 0.7, 6);
  for (const d of DECKS) {
    if (d.k === 'cave' || d.x > b || d.x + d.w < a) continue;
    glow(g, AO, d.x + d.w / 2, d.y + 16, d.w * 0.55, 0.55, 18);
  }
  // At the foot of every step up.
  for (let i = 0; i + 1 < GROUND.length; i++) {
    const s = GROUND[i];
    const n = GROUND[i + 1];
    if (n[0] !== s[1] || s[1] < a || s[1] > b) continue;
    if (n[2] < s[2]) glow(g, AO, s[1], s[2], 26, 0.6, 9);
    else if (n[2] > s[2]) glow(g, AO, n[0], n[2], 26, 0.6, 9);
  }
  // The Rise's switchback: under the landing and along under each walk.
  if (near(STAIR_X[0], STAIR_X[1], a, b)) {
    for (const d of [SWITCH.land, SWITCH.top]) glow(g, AO, d.x + d.w / 2, d.y + 12, d.w * 0.55, 0.5, 10);
    for (const [x0, x1, y0, y1] of [SWITCH.a, SWITCH.b]) for (let u = 0.15; u < 1; u += 0.25) glow(g, AO, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 12, 30, 0.45, 9);
  }
  // The cave behind the gorge fall.
  if (near(CAVE.x, CAVE.x + CAVE.w, a, b)) glow(g, '20,24,40', CAVE.x + CAVE.w / 2, CAVE.y - 30, CAVE.w * 0.7, 0.9, 50);
}
function warmth(g, a, b) {
  for (const L of LAYOUT) {
    if (L.x1 < a || L.x0 > b) continue;
    for (const W of L.wins) {
      if (!W.lit) continue;
      glow(g, '255,150,60', W.x + W.w / 2, W.y + W.h / 2, 58, 0.5, 46);
      glow(g, '255,140,50', W.x + W.w / 2, W.y + W.h + 16, 40, 0.25, 22);
    }
    if (L.lantern) {
      glow(g, '255,160,70', L.lantern[0], L.lantern[1], 70, 0.55, 60);
      glow(g, '255,150,60', L.lantern[0], L.base, 60, 0.3, 14);
    }
    // The tavern: the hearth's fire across the room and the floor, each arch's lamp, the oriel's glow on the gallery.
    if (L.h.style === 'tavern') {
      const [hx, hy] = TAVERN.hearth;
      glow(g, '255,120,40', hx, hy - 20, 150, 0.8, 90);
      glow(g, '255,150,60', hx, hy, 190, 0.4, 20);
      for (const [lx, ly] of TAVERN.lamps) {
        glow(g, '255,160,70', lx, ly, 46, 0.55, 40);
        glow(g, '255,150,60', lx, TAVERN.base - 4, 40, 0.3, 12);
      }
      glow(g, '255,150,60', L.cx, TAVERN.rail, 70, 0.4, 36);
    }
    // The blacksmith's open bay: the hearth's fire up the hood and out across the road in front (the first warm light after the tunnel).
    if (L.h.smithy) {
      const { hearth: hx, base, x0, x1 } = FORGE_BAY;
      glow(g, '255,110,40', hx, base - 34, 120, 0.9, 80);
      glow(g, '255,140,50', (x0 + x1) / 2 + 20, base, 210, 0.5, 20);
    }
  }
  for (const [x, y, on] of BULBS) if (on && x > a && x < b) glow(g, '255,170,80', x, y, 26, 0.4, 22);
  for (const [x, y] of LAMPS) if (x > a && x < b) {
    glow(g, '255,170,80', x, y, 60, 0.5, 40);
    glow(g, '255,160,70', x, y + 60, 70, 0.35, 70);
  }
  for (const [x, y] of GROUND_LANTERNS) if (x > a && x < b) glow(g, '255,160,70', x, y, 34, 0.5, 20);
  // The switchback's two lanterns (longStair).
  if (near(STAIR_X[0], STAIR_X[1], a, b)) for (const [x, y] of [[SWITCH.land.x + 22, SWITCH.land.y - 46], [SWITCH.top.x + 6, SWITCH.top.y - 52]]) glow(g, '255,170,80', x, y, 50, 0.5, 34);
  if (near(2440, 2620, a, b)) glow(g, '255,110,40', 2526, SHED_Y - 17, 120, 0.75, 70);
  if (near(1380, 1520, a, b)) glow(g, '255,120,50', 1460, 405, 50, 0.35, 20);
  // The Way Down: the lantern you set down at the tunnel's mouth, its pool on the snow and up the rock.
  if (near(WAY.L - 100, WAY.L + 200, a, b)) {
    glow(g, '255,150,60', WAY_LAMP[0], WAY_LAMP[1] - 8, 90, 0.55, 70);
    glow(g, '255,140,50', WAY_LAMP[0] + 10, WAY_LAMP[1], 70, 0.35, 16);
  }
}

// ======================================================================================================================================
// ---------- The world, baked in chunks ----------
const CH = 640;
// Each chunk is baked MG wider on both sides and drawn overlapping its neighbours, so no hairline of sky shows where two meet.
const MG = 2;
const cache = new Map();
// Dec 5 (Adrian: laggy, stutters; the fix mine): a chunk took 100-160 ms to bake on his PC (about half a second on a slow one), all in
// one frame, once every few seconds of walking, and every quality step threw them all away. Now the next chunk the way you're walking
// is baked a slice at a time (`bakeSteps`, about BUDGET ms a frame) well before it shows; a chunk baked sharper than now is kept when
// quality steps down, and one baked blunter is drawn until its rebake comes round.
const BUDGET = 4;
let lastPx = 1.5;
let job = null;
let lastL = null;
let dir = 1;
let slow = 0;
const fresh = (c, px) => !!c && c.px >= px - 1e-6;
const inWorld = (i) => (i + 1) * CH >= WAY.L - 700 && i * CH <= LF_END + 400;
function drain(it) {
  let s;
  while (!(s = it.next()).done);
  return s.value;
}
// all: bake every chunk in view now (kenrise.js bakes the last island into the Rise once; the road spreads its bakes over frames).
export function drawLarchWorld(g, l, r, q, all = false) {
  // Dec 13 (Adrian's friends: "so laggy, unplayable" on entry): in steps of 0.05. The road's zoom eases by a sliver every frame for hundreds
  // of frames, so under the cap (a laptop screen, a phone, a PC that stepped quality down) every bake keyed on this rebaked every frame.
  const px = Math.min(Math.floor(q * 20 + 1e-6) / 20, PHONE ? 1.3 : 1.7);
  lastPx = px;
  const a = Math.floor(l / CH);
  const b = Math.floor(r / CH);
  if (lastL !== null && l !== lastL) dir = l > lastL ? 1 : -1;
  lastL = l;
  let baked = 0;
  const seen = [];
  for (let i = a; i <= b; i++) {
    if (!inWorld(i)) continue;
    let c = cache.get(i);
    if ((!c || (all && !fresh(c, px))) && (all || baked < 2)) {
      // Not ready in time (a jump, the first frame): the slice in hand finishes now, any other is baked whole.
      c = job?.i === i && job.px >= px ? drain(job.it) : bakeChunk(i, px);
      if (job?.i === i) job = null;
      cache.set(i, c);
      baked++;
    }
    if (!c) continue;
    seen.push(i, c);
    // Nov 23, later: the land behind the path first, under the houses' sides.
    if (c.land) g.drawImage(c.land, i * CH - MG, c.land.y0, CH + MG * 2, c.land.H);
  }
  drawBigTrees(g, l, r);
  drawNearTrees(g, l, r, px);
  // Nov 23 (2.5D): the houses' sides, roofs and chimneys, under the chunks (their fronts are in them).
  drawHouses3D(g, l, r, px);
  for (let k = 0; k < seen.length; k += 2) g.drawImage(seen[k + 1], seen[k] * CH - MG, topOf(seen[k]), CH + MG * 2, BOT - topOf(seen[k]));
  const chunkAt = (x) => {
    const i = Math.floor(x / CH);
    const c = cache.get(i);
    return c && [c, i * CH - MG, topOf(i), CH + MG * 2, BOT - topOf(i)];
  };
  drawWayPortal(g, l, r, px, chunkAt);
  drawMouthRocks(g, l, r, portalP);
  // Nov 22 (2.5D): the ends of the ground facing the screen's middle, live (larchground.js).
  // Dec 6: each end gets the chunk it ends in, to carry its top and lip round the corner.
  drawGroundEnds(g, ENDS, l, r, px, (x) => {
    const i = Math.floor(x / CH);
    const c = cache.get(i);
    return c && [c, i * CH - MG, topOf(i), CH + MG * 2, BOT - topOf(i)];
  });
  if (!all && !baked) bakeNext(a, b, px);
  if (cache.size > 7) for (const k of [...cache.keys()]) if (k < a - 2 || k > b + 2) cache.delete(k);
}
// The next chunk that's missing (two ahead the way you're walking, one behind), else one on screen or near baked blunter than now.
function bakeNext(a, b, px) {
  if (job && (job.px < px || job.i < a - 2 || job.i > b + 2)) job = null;
  if (!job) {
    const near = dir > 0 ? [b + 1, b + 2, a - 1] : [a - 1, a - 2, b + 1];
    const on = [];
    for (let i = a; i <= b; i++) on.push(i);
    const i = [...near.filter((k) => !cache.has(k)), ...on, ...near].find((k) => inWorld(k) && !fresh(cache.get(k), px));
    if (i === undefined) return;
    job = { i, px, it: bakeSteps(i, px) };
  }
  // The chunk next to the screen the way you're walking bakes every frame; any other (further out, behind you, or only blunter than
  // now) every third (on a slow PC baking every frame kept the frames long enough to drop the quality).
  if (job.i !== (dir > 0 ? b + 1 : a - 1) && ++slow % 3) return;
  const t0 = performance.now();
  while (performance.now() - t0 < BUDGET) {
    const s = job.it.next();
    if (s.done) {
      cache.set(job.i, s.value);
      job = null;
      return;
    }
  }
}
// ---------- The gate (Nov 23, Adrian: make it feel 3D, like you're really going in; tall, no roof, no skulls) ----------
// A deep frame standing on its own (Nov 23, later, Adrian: the walls looked bad, remove them): two square posts a full floor deep with a
// lintel on them and LARCHFALL hung under it. The front (posts, lintel, sign, lantern) is baked once and put on the floor's front edge
// live (depth.js), each post's side and the lintel's snowy top drawn as flat faces turning toward the screen's middle as you walk. The
// front's lower part goes over you as you pass between the posts (never your name tag). Shapes and sizes mine.
const GATE = PROPS.find(([k]) => k === 'palisade');
const GX = GATE ? GATE[1] : 0;
const GY = groundAt(GX) ?? 395;
const GP = [GX - 6, GX + 66];
const G_W = 16;
const G_Z = DZ - 2;
const G_LIN = GY - 166;
const G_VY = GY - OVER;
const G_FRONT = [GP[0] - 44, G_LIN - 30, GP[1] - GP[0] + 96, GY - G_LIN + 36];
let gateBake = null;
function bakeGateSprites(px) {
  const tint = sunAt(GX + 30, GY - 70);
  const mk = (box, fn) => {
    const c = canvas(Math.ceil(box[2] * px), Math.ceil(box[3] * px));
    const g = c.getContext('2d');
    g.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
    fn(g, seeded(Math.round(box[0])));
    // Lit like the chunk under it: blue in shade, warm in the sun (the people's way, larchfolk.js).
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = tint < 0.98 ? `rgba(36,48,104,${(0.36 * (1 - tint)).toFixed(3)})` : 'rgba(255,170,90,.07)';
    g.fillRect(box[0], box[1], box[2], box[3]);
    c.box = box;
    return c;
  };
  const snowCap = (g, x, y, w) => {
    shape(g, [[x - w / 2 - 1, y + 1], [x - w / 2 + 1, y - 2.5], [x, y - 4], [x + w / 2 - 1, y - 2.5], [x + w / 2 + 1, y + 1.5], [x + w / 4, y + 3.2], [x - w / 4, y + 2.2]], '#f2f4f6', 'rgba(140,160,190,.6)', 0.6);
  };
  const front = mk(G_FRONT, (g, r) => {
    // Knee braces behind the posts, the posts, the lower rail, the lintel over all, the sign under the rail.
    for (const [p, d] of [[GP[0], 1], [GP[1], -1]]) beam(g, p + d * 6, G_LIN + 64, p + d * 28, G_LIN + 18, 4.5, OAK);
    for (const p of GP) logV(g, p - G_W / 2, G_LIN - 2, GY + 2, G_W);
    plank(g, GP[0] + 6, G_LIN + 22, GP[1] - GP[0] - 12, 6, OAK);
    logH(g, GP[0] - 30, GP[1] + 30, G_LIN, 9, r);
    // Rope lashed round each joint.
    g.strokeStyle = '#b8a47e';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const p of GP) for (let k = 0; k < 4; k++) {
      g.moveTo(p - G_W / 2 - 1, G_LIN - 6 + k * 3.2);
      g.lineTo(p + G_W / 2 + 1, G_LIN - 4 + k * 3.2);
    }
    g.stroke();
    // One drift along the lintel's top, a soft lip and a few icicles under it.
    const sx0 = GP[0] - 29;
    const sx1 = GP[1] + 27;
    const drift = [[sx0, G_LIN - 5]];
    for (let x = sx0; x <= sx1; x += 6) drift.push([x, G_LIN - 9.5 - Math.sin((x - sx0) / 13) * 0.9 - Math.sin((x - sx0) / 5.3) * 0.4]);
    drift.push([sx1, G_LIN - 5]);
    for (let x = sx1; x >= sx0; x -= 6) drift.push([x, G_LIN - 6 + Math.sin(x / 4.1) * 0.6]);
    shape(g, drift, '#f2f4f6', 'rgba(130,150,180,.55)', 0.6);
    seg(g, 'rgba(150,170,200,.5)', 1, [[sx0 + 3, G_LIN - 5.4], [sx1 - 3, G_LIN - 5.4]]);
    for (let x = sx0 + 8; x < sx1 - 4; x += 9 + ((x * 7) % 5)) shape(g, [[x - 1, G_LIN - 0.5], [x + 0.2, G_LIN + 3 + ((x * 3) % 4)], [x + 1.2, G_LIN - 0.5]], 'rgba(220,234,248,.85)');
    // LARCHFALL burnt into a board hung on two chains from the rail (Nov 21, later, Adrian: the name over the gate).
    g.font = 'italic 700 13px Tourney, Georgia, serif';
    const word = 'LARCHFALL';
    const bw = g.measureText(word).width + 26;
    const cx = (GP[0] + GP[1]) / 2;
    const bx = cx - bw / 2;
    const by = G_LIN + 40;
    for (const px of [bx + 8, bx + bw - 8]) seg(g, IRON, 1, [[px, G_LIN + 28], [px, by]]);
    plank(g, bx, by, bw, 24, '#8a6a46');
    g.fillStyle = 'rgba(20,12,6,.3)';
    g.fillRect(bx + 1, by + 21, bw - 2, 2);
    for (const px of [bx + 4, bx + bw - 4]) ell(g, '#2a2624', px, by + 12, 1.4, 1.4);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,230,196,.35)';
    g.fillText(word, cx + 0.6, by + 12.9);
    g.fillStyle = '#2a170a';
    g.fillText(word, cx, by + 12.2);
    g.textAlign = 'start';
    g.textBaseline = 'alphabetic';
    snowCap(g, cx, by + 1, bw - 6);
    // A lantern lit on the right post, for whoever comes down from the pass.
    lantern(g, GP[1] + 22, GY - 108, true);
  });
  return { front, key: px };
}
const onZ = (g, vx, z, fn) => {
  const s = sOf(z);
  g.save();
  g.translate(vx * (1 - s), G_VY * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
};
const gp = (vx, x, y, z) => {
  const s = sOf(z);
  return [vx + (x - vx) * s, G_VY + (y - G_VY) * s];
};
const stampBox = (g, c) => g.drawImage(c, c.box[0], c.box[1], c.box[2], c.box[3]);
// Under everyone: the back, the posts' sides and tops and the lintel's top, the front.
function drawGate(g, l, r, now) {
  if (!GATE || GX + 200 < l || GX - 200 > r) return;
  const px = lastPx;
  if (!(gateBake?.key >= px)) gateBake = bakeGateSprites(px);
  const vx = (l + r) / 2;
  const quad = (q, fill, edge) => {
    shape(g, q, fill);
    if (edge) seg(g, edge, 0.8, [q[0], q[3]]);
  };
  for (const p of GP) {
    // The side facing the screen's middle, then the top, snow on it.
    const xs = vx > p ? p + G_W / 2 : p - G_W / 2;
    if (Math.abs(vx - p) > G_W / 2) quad([gp(vx, xs, GY, -G_Z), gp(vx, xs, G_LIN, -G_Z), gp(vx, xs, G_LIN, G_Z), gp(vx, xs, GY, G_Z)], vx > p ? '#4e3826' : '#3a2a1c', 'rgba(255,224,186,.25)');
  }
  // The lintel's top, a floor deep, under snow, its far edge in blue shade.
  const lt = [gp(vx, GP[0] - 30, G_LIN - 8, -G_Z), gp(vx, GP[1] + 30, G_LIN - 8, -G_Z), gp(vx, GP[1] + 30, G_LIN - 8, G_Z), gp(vx, GP[0] - 30, G_LIN - 8, G_Z)];
  shape(g, lt, '#eef1f4');
  seg(g, 'rgba(150,170,200,.6)', 0.8, [lt[3], lt[2]]);
  // The lintel's end facing the middle.
  const ex = vx > GX + 30 ? GP[1] + 30 : GP[0] - 30;
  if (Math.abs(vx - ex) > 40) quad([gp(vx, ex, G_LIN + 9, -G_Z), gp(vx, ex, G_LIN - 8, -G_Z), gp(vx, ex, G_LIN - 8, G_Z), gp(vx, ex, G_LIN + 9, G_Z)], '#5a4030');
  onZ(g, vx, -G_Z, () => stampBox(g, gateBake.front));
  const f = 0.85 + 0.15 * Math.sin(now / 130) * Math.sin(now / 47);
  onZ(g, vx, -G_Z, () => {
    light(g, '255,200,120', GP[1] + 22, GY - 108, 12 * f, 0.55);
    glow(g, '255,180,100', GP[1] + 22, GY - 104, 46, 0.18 * f);
  });
}
// Over everyone: the front again, only from under the name tag down, so whoever walks through is between the posts.
function gateFront(g, l, r) {
  if (!gateBake || GX + 200 < l || GX - 200 > r) return;
  const vx = (l + r) / 2;
  onZ(g, vx, -G_Z, () => {
    g.beginPath();
    g.rect(G_FRONT[0], GY - 64, G_FRONT[2], 70);
    g.clip();
    stampBox(g, gateBake.front);
  });
}
const bakeChunk = (i, px) => drain(bakeSteps(i, px, false));
// A chunk's bake in steps (Dec 5): each ground run, tree, house, deck and prop, the light in bands, the land behind run by run; split:
// the ground's biggest painters in halves too (`sliced`), only when baked ahead (a third more work, spread over two frames).
let SPLIT = false;
function* bakeSteps(i, px, split = true) {
  SPLIT = split;
  const c = canvas((CH + MG * 2) * px, (BOT - topOf(i)) * px);
  const g = c.getContext('2d');
  g.setTransform(px, 0, 0, px, -(i * CH - MG) * px, -topOf(i) * px);
  yield* paintWorld(g, i * CH - 80, (i + 1) * CH + 80);
  yield* lightChunk(c, i);
  c.land = yield* landChunk(i, px);
  c.px = px;
  return c;
}
// Nov 23, later (Adrian: the houses floated, no land under them): the terrace behind the path (larchground.js `landBack`), baked per chunk
// on its own canvas (only as tall as it needs) and lit the same way, drawn under the houses' 3D sides.
let LAND_O = null;
function landOpts() {
  if (LAND_O) return LAND_O;
  const clear = [
    ...LAYOUT.filter((L) => L.door && L.h.style !== 'tavern').map((L) => [L.door.x - 10, L.door.x + L.door.w + 10]),
    ...LAYOUT.filter((L) => L.h.style === 'open' || L.h.style === 'tavern').map((L) => [L.left - 8, L.left + L.w + 8]),
    ...TREES.map(([, x, s]) => [x - 24 * s, x + 24 * s]),
  ];
  if (FORGE_BAY) clear.push([FORGE_BAY.x0 - 6, FORGE_BAY.x1 + 6]);
  return (LAND_O = {
    homes: LAYOUT.map((L) => [L.x0 + 30, L.x1 - 30]),
    doors: LAYOUT.filter((L) => L.door && L.h.style !== 'tavern').map((L) => [L.door.x + L.door.w / 2, L.door.w]),
    clear: (x, w) => clear.some(([p, q]) => x + w > p && x - w < q),
    canopy,
    spruce,
    birch,
    fern,
    ivy,
  });
}
function* landChunk(i, px) {
  const a = i * CH - 80;
  const b = (i + 1) * CH + 80;
  const runs = RUNS.filter((run) => landOn(run) && near(run.a, run.b, a, b));
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const run of runs) for (const [x, y] of run.prof) if (x > a && x < b) {
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  if (y0 === Infinity) return null;
  y0 = Math.floor(y0 + TB - LIFT - LAND - 140);
  y1 = Math.ceil(y1 + TB + 6);
  const x0 = i * CH - MG;
  const W = CH + MG * 2;
  const H = y1 - y0;
  const c = canvas(Math.ceil(W * px), Math.ceil(H * px));
  const g = c.getContext('2d');
  g.setTransform(px, 0, 0, px, -x0 * px, -y0 * px);
  for (const run of runs) {
    const p = Math.max(a, run.a - 30);
    yield* sliced(g, p, Math.min(b, run.b + 30), (u, v) => landBackSteps(g, run, u, v, landOpts()), Math.max(run.a, p, LAND_FROM));
  }
  yield* lightSteps(c, x0, y0, W, H, false);
  c.y0 = y0;
  c.H = H;
  return c;
}
// Dec 5: a painter of an x range in two halves, each clipped to its own strip on whole pixels (no seam) and painted PAD further either
// side, so every pixel gets the strokes one whole call gives it (the ground's painters place everything by absolute x, except a few
// strips stepped from where the painter starts, 3, 4 or 8 apart: base is that start, and the second half starts a multiple of 24 on).
const PAD = 160;
// Dec 13: a painter may be a generator (larchground.js `landBackSteps`); its own steps are passed on, so one strip isn't one frame.
function* sliced(g, a, b, paint, base = a) {
  if (!SPLIT || b - a < 400) {
    const it = paint(a, b);
    if (it?.next) yield* it;
    yield;
    return;
  }
  const m = g.getTransform();
  const cut = (Math.round(((a + b) / 2) * m.a + m.e) - m.e) / m.a;
  const a2 = base + Math.floor((cut - PAD - base) / 24) * 24;
  for (const [x0, x1] of [[a - 1e4, cut], [cut, b + 1e4]]) {
    g.save();
    g.beginPath();
    g.rect(x0, -1e5, x1 - x0, 2e5);
    g.clip();
    // What can't reach the strip isn't drawn (larchground.js `landBack` reads it).
    g.cull = [x0, x1];
    const it = paint(x1 > cut ? Math.max(a, a2) : a, Math.min(b, x1 + PAD));
    if (it?.next) yield* it;
    g.cull = null;
    g.restore();
    yield;
  }
}
function* paintWorld(g, a, b) {
  if (a < WAY.END) wayBack(g, a, b), yield;
  if (near(2870, 3000, a, b)) wheelPit(g);
  for (const run of RUNS) if (near(run.a - 20, run.b + 20, a, b)) yield* sliced(g, Math.max(a, run.a - 20), Math.min(b, run.b + 20), (p, q) => runRock(g, run, p, q));
  if (near(CAVE.x - 20, CAVE.x + CAVE.w + 20, a, b)) caveMouth(g);
  if (near(2960, 3010, a, b)) culvert(g);
  // Dec 6: only the Way Down's trees are baked here; the village's stand behind the houses (`drawNearTrees`).
  for (const t of TREES) if (t[1] < WAY.END && near(t[1] - 110, t[1] + 110, a, b)) tree(g, t), yield;
  for (const run of RUNS) if (near(run.a - 30, run.b + 30, a, b)) {
    const p = Math.max(a, run.a - 30);
    const q = Math.min(b, run.b + 30);
    yield* sliced(g, p, q, function* (u, v) {
      yield* groundTopSteps(g, run, u, v, busy, TREES);
      if (u < BARE_TO) wayBare(g, run, u, v);
    }, Math.max(run.a, p));
    yield* sliced(g, p, q, (u, v) => groundLip(g, run, u, v, ivy), Math.max(run.a, p));
  }
  for (const L of LAYOUT) if (near(L.x0, L.x1, a, b)) {
    house(g, L);
    eaveHangers(g, L);
    yield;
  }
  for (const run of RUNS) if (near(run.a - 30, run.b + 30, a, b)) yield* landFrontSteps(g, run, a, b, landOpts()), yield;
  bakeWires(g, a, b);
  yield;
  for (const d of DECKS) if (near(d.x - 60, d.x + d.w + 60, a, b)) deck(g, d), yield;
  if (near(GANGWAY[0] - 20, GANGWAY[1] + 20, a, b)) gangway(g);
  if (near(STAIR_X[0] - 60, STAIR_X[1] + 40, a, b)) longStair(g), yield;
  for (const p of PROPS) if (near(p[1] - 150, p[1] + 150, a, b)) prop(g, p), yield;
  for (const c of CLUTTER) if (near(c[1] - 40, c[1] + 40, a, b)) clutter(g, c);
  if (a < WAY.END) wayFront(g, a, b);
}

// ---------- The Way Down (Nov 30) ----------
// Area 4's last stretch at Larchfall's left end (larchmap.js `WAY`; Adrian: his sketch, 2-3 rows a block, holes, catwalks, plain mountain,
// Larchfall's look). Behind the four blocks the mountain stands as one wall stepping down with them, so every ledge and catwalk comes out
// of something and nothing floats; its crest is snowed, with spruce on it and Larchfall's big trees showing over it. At the left, the
// mountain over the tunnel's mouth: the brow the frozen fall hangs from, the timber set, the lantern you set down. The ledges are runs
// (the ground's rock, snow and live ends); the catwalks are timber on posts down to whatever is under them, a trestle over the Old Line's
// gap. All lit by the chunk's light map like the rest of Larchfall. Shapes and numbers mine, unseen.
const WAY_LAMP = [WAY.L + 22, WAY.MOUTH.y];
// The mountain's top line over the mouth, left to right (wayMountain's outline), for the light.
// Dec 6 (/rate: one straight diagonal with an even snow band read as a roof): stepped crags, flat treads and steep risers by turns.
const WAY_RIDGE = [[-260, -910], [-232, -880], [-214, -886], [-184, -842], [-158, -846], [-134, -806], [-104, -794], [-88, -770], [-62, -766], [-40, -736], [-14, -730], [8, -708], [34, -704], [56, -686], [74, -682], [92, -662]].map(([x, y]) => [WAY.L + x, y]);
// The brow's underside from its tip back to the face: a rounded knob, icicles along it.
const WAY_BROW = [[96, -652], [90, -642], [76, -638], [58, -632], [40, -622], [22, -606]].map(([x, y]) => [WAY.L + x, y]);
// Its corner beside the tunnel's wall, brow to shelf (Dec 9, Adrian: the straight line there "so sharp, more natural, curves"): a
// buttress that wanders out in knuckles and lies down into a snowed toe behind the shelf's back edge. Numbers mine.
const WAY_TOE = [[16, -594], [21, -578], [15, -562], [20, -546], [14, -530], [19, -513], [27, -497], [23, -481], [31, -466], [43, -452], [39, -442], [57, -433], [75, -427], [97, -422], [120, -413]].map(([x, y]) => [WAY.L + x, y]);
const WAY_MASS_TOP = [[WAY.L - 400, -1000], ...WAY_RIDGE];
function wayMassTop(x) {
  const P = WAY_MASS_TOP;
  if (x <= P[0][0]) return P[0][1];
  for (let k = 1; k < P.length; k++) if (x <= P[k][0]) return P[k - 1][1] + ((P[k][1] - P[k - 1][1]) * (x - P[k - 1][0])) / (P[k][0] - P[k - 1][0]);
  return LF_LAVA;
}
// Each block: [x0, x1, its top row, how far the crest stands over that row]. Dec 1 (Adrian: the wall behind covered the background and
// looked bad; woods instead): a low snowy bank now, the woods standing on it and behind it, the valley showing over and between them.
// Dec 5: each step in the middle of its hole.
// Dec 6 (the Hunting grounds): each block's row is its highest floor (the tree stand's in the bridge's), the crest a little over it.
const WAY_BLOCKS = [[WAY.L, -3880, -405, 58], [-3880, -3300, -320, 54], [-3300, -2990, -380, 56], [-2990, -2470, -260, 52], [-2470, -1440, -175, 54], [-1440, -1060, -235, 52], [-1060, -610, -30, 46]];
const WAY_LAST = WAY_BLOCKS.length - 1;
const WAY_TO = WAY_BLOCKS[WAY_LAST][1] + 440;
const smooth01 = (u) => {
  const v = clamp01(u);
  return v * v * (3 - 2 * v);
};
// The bank's foot: the back edge of the floor in front of it, or far down past a drop.
const wayFoot = (x) => {
  const y = groundAt(x);
  return y == null ? BOT : y + TB + 3;
};
// Its crest: each block's height, rounding down over a shoulder into the next, then into the shelf's bank past the last.
function wayCrest(x) {
  const base = (k) => WAY_BLOCKS[k][2] - WAY_BLOCKS[k][3];
  let y = base(0);
  for (let k = 1; k <= WAY_LAST; k++) y += (base(k) - base(k - 1)) * smooth01((x - WAY_BLOCKS[k][0] + 40) / 130);
  const end = smooth01((x - WAY_BLOCKS[WAY_LAST][1]) / 440);
  y += ((groundAt(x) ?? 195) + TB - base(WAY_LAST)) * end;
  return y + (7 * Math.sin(x / 53) + 4 * Math.sin(x / 17 + 1) + 2 * Math.sin(x / 6.3)) * (1 - end);
}
// The nearest floor under (x, y): the ground, a ledge or a catwalk; null over a drop.
function wayUnder(x, y) {
  let best = groundAt(x);
  if (best != null && best <= y + 2) best = null;
  for (const o of DECKS) if ((o.k === 'ledge' || o.k === 'walk') && x >= o.x && x <= o.x + o.w && o.y > y + 2 && (best == null || o.y < best)) best = o.y;
  return best;
}
// The far wood's spruce: cooler, paler, less contrast (haze).
const FAR_PINE = ['#34485a', '#46606e', 'rgba(255,200,150,.22)', 0.92];
// The woods (Dec 1): a hazed wood beyond the crest, the bank (rock seen only over a drop, a snow mantle over it, drifts, stones, stumps),
// then spruce and larch standing down its face, each with its foot in the snow. Gaps on purpose: the valley shows through.
// Dec 5 (Adrian: the cliffs' straight flat lines out, natural, with variation; Area 9's code): the Way Down's rock is Area 9's leaning slabs
// (slabs.js) in Larchfall's cool grey, snow on the ledges that stand out; the mountain over the tunnel, the faces and the bank seen down
// the holes all one stone. Over the ramp onto the shelf it fades into the village's beds (`WAY_JOIN`). Colours and sizes mine.
const WAY_ROCK = { seam: [30, 31, 40], dark: [58, 59, 70], mid: [90, 89, 98], lit: [130, 126, 130], sun: [180, 168, 144] };
const WAY_BACK_ROCK = { seam: [18, 20, 30], dark: [36, 39, 52], mid: [54, 57, 72], lit: [78, 80, 96], sun: [104, 104, 112] };
const WAY_JOIN = [-600, -430];
function snowLedge(g, top, sd) {
  const r = seeded(Math.abs(Math.round(sd)) * 7 + 3);
  const n = top.length - 1;
  const lift = 2.5 + r() * 3.5;
  const up = top.map(([x, y], i) => [x, y - 1 - Math.sqrt(Math.sin((i / n) * PI)) * lift]);
  const dn = top.map(([x, y], i) => [x, y + 1.2 + Math.sin((i / n) * PI) * 1.4]);
  shape(g, dn.map(([x, y]) => [x, y + 2.5]).concat(dn.slice().reverse()), 'rgba(40,52,84,.28)');
  shape(g, [...dn, ...up.slice().reverse()], '#d6deea');
  seg(g, 'rgba(250,252,255,.9)', 1, up.map(([x, y]) => [x, y + 0.6]));
}
// Dec 6 (Adrian: the stones, the sizes): smaller slabs, closer to a person's size (a block was a house wide).
function wayRock(g, xa, xb, y0, y1, P = WAY_ROCK, snow = 0.3, top) {
  // Dec 9 (Adrian: Area 9's cliffs): its calm joints (wob 1) and near its size (84 by 60; a little smaller, his Dec 6 call on sizes).
  slabs(g, xa, xb, y0, y1, P, 431, { cw: 72, bh: 50, wob: 1, moss: snow, mat: snowLedge, top });
}
// The join between the slabs and the village's beds: the slabs run on through it and the beds fade in over them, painted once on their
// own canvas at the chunk's sharpness. Dec 6: the other way round, the faded strip laid fresh slabs from its own start, a cut down the
// rock at -600.
function wayRockFade(g, run, y0, y1) {
  const [j0, j1] = WAY_JOIN;
  const q = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
  const c = canvas(Math.ceil((j1 - j0) * q), Math.ceil((y1 - y0) * q));
  const cg = c.getContext('2d');
  cg.setTransform(q, 0, 0, q, -j0 * q, -y0 * q);
  rockFace(cg, run, j0, j1, run.top + TF);
  cg.setTransform(1, 0, 0, 1, 0, 0);
  cg.globalCompositeOperation = 'destination-in';
  cg.fillStyle = hgrad(cg, 0, c.width, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
  cg.fillRect(0, 0, c.width, c.height);
  g.drawImage(c, j0, y0, j1 - j0, y1 - y0);
}
// A ravine's rim (Dec 9): knots 28-46 apart, each at its own height, a 5 deeper notch at about one in six, straight between them.
const jag = (x) => {
  const C = 28;
  const kx = (i) => i * C + hash(i, 301) * 18;
  const ky = (i) => (hash(i, 302) - 0.5) * 8 + (hash(i, 303) < 0.18 ? 5 : 0);
  let i = Math.floor(x / C);
  if (x < kx(i)) i--;
  return mix(ky(i), ky(i + 1), (x - kx(i)) / (kx(i + 1) - kx(i)));
};
// The Way Down's holes as [left lip, right lip].
const WAY_HOLES = [];
for (let i = 0; i + 1 < GROUND.length; i++) if (GROUND[i][1] < GROUND[i + 1][0] && GROUND[i][1] < WAY.END) WAY_HOLES.push([GROUND[i][1], GROUND[i + 1][0]]);
const footBy = (x) => (wayFoot(x) < BOT ? Math.max(...[x - 45, x, x + 45].map(wayFoot).filter((y) => y < BOT)) : BOT);
function wayBack(g, a, b) {
  const xa = Math.max(a, WAY.L - 4);
  const xb = Math.min(b, WAY_TO);
  if (xb > xa) {
    const top = [];
    // Beside a cliff the bank's top keeps the lower floor's foot 45 into the higher one too (`footBy`): it stepped down on the cliff's
    // own x and its lit crest line ran down the cliff as a ruled white line.
    for (let x = xa; x <= xb; x += 4) top.push([x, Math.min(wayCrest(x), footBy(x))]);
    // Beyond the crest: two thin rows of far spruce, hazed, their feet behind the crest's snow. Seeded by place, so chunks agree.
    // Thinned so the valley and the far peaks still show between them (Adrian: the wall hid the background).
    for (const [step, k0, sc, sn, up, gap] of [[46, 71, 0.38, 0.75, 14, 0.5], [58, 81, 0.52, 0.85, 5, 0.42]]) {
      for (let x = Math.floor((xa - 80) / step) * step; x < xb + 80; x += step) {
        if (hash(x, k0) < gap || (hash(Math.floor(x / 300), k0 + 9) < 0.3 && hash(x, k0 + 3) < 0.7)) continue;
        const tx = x + (hash(x, k0 + 1) - 0.5) * step * 0.8;
        if (tx < WAY.L + 150 || tx > WAY_TO - 200) continue;
        spruce(g, tx, wayCrest(tx) - up, sc + hash(x, k0 + 2) * sc * 0.7, seeded(Math.round(Math.abs(x) * 7 + k0)), sn, FAR_PINE);
      }
    }
    const P = [...top];
    // Dec 5: down to the bottom everywhere (the floors cover it), so a hole's back wall has no straight sides where the floors tuck in.
    P.push([xb, BOT], [xa, BOT]);
    g.save();
    shape(g, P, '#3d3f48');
    g.clip();
    // The rock (seen only where the bank goes down past a drop), set back cool and dark.
    // Dec 13: nothing above the bank's top shows through its clip, so the rock starts there (`top`).
    wayRock(g, xa - 4, xb + 4, -660, BOT, WAY_BACK_ROCK, 0.15, Math.min(...top.map((p) => p[1])));
    g.beginPath();
    g.rect(xa - 4, WTOP, xb - xa + 8, BOT - WTOP);
    patFill(g, 'grain', 0.6);
    g.fillStyle = vgrad(g, -660, 300, [[0, 'rgba(40,52,90,.2)'], [0.6, 'rgba(22,28,56,.38)'], [1, 'rgba(10,14,34,.58)']]);
    g.fillRect(xa - 4, WTOP, xb - xa + 8, BOT - WTOP);
    // Dec 9, later (Area 9's halo, mossart.js `bakePiece`): down a hole the back wall goes dark beside each floor's side, so the floors
    // stand off it; from 45 behind the lip (the sides wander in up to about 36), over 110.
    for (const [l, r] of WAY_HOLES) {
      if (r + 120 < xa || l - 120 > xb) continue;
      const yl = Math.min(groundAt(l - 1), groundAt(r)) + TB;
      for (const [x, d] of [[l - 45, 1], [r + 45, -1]]) {
        g.fillStyle = hgrad(g, x, x + d * 110, [[0, 'rgba(4,6,14,.62)'], [0.4, 'rgba(4,6,14,.3)'], [1, 'rgba(4,6,14,0)']]);
        g.fillRect(Math.min(x, x + d * 110), yl - 10, 110, BOT - yl + 10);
      }
    }
    // The snow mantle: from the crest down to a ragged hem, the rock showing under it only past a drop.
    // Dec 5: thin where the bank falls steeply into a hole (a full mantle there read as one smooth tan mass), so the rock shows.
    const steep = (x) => clamp01((Math.abs(wayCrest(x + 6) - wayCrest(x - 6)) / 12 - 0.35) / 0.6);
    // Dec 9 (Adrian: the rocks broke the 3D): behind a floor the snow comes down to its back edge (a band of bare rock there read as a
    // cardboard row of teeth); over a hole it slopes back up off each lip to the crest's hem, which keeps only its long waves.
    const reach0 = (x) => {
      // Across a hole down to the lower lip's line, sagging a little in the middle (rising off the lips it stood as a jagged rock mass
      // over the floors; run from lip to lip it read as the higher floor's face slanting away); the higher floor's own face shows.
      // (The 45 either side is `reach`'s, once: the cliff's own and a hole's alike; taken twice it ran across a narrow floor into the hole.)
      if (wayFoot(x) < BOT) return wayFoot(x) + 4;
      const lipAt = (d) => {
        for (let k = 8; k <= 400; k += 8) if (wayFoot(x + d * k) < BOT) return [k, wayFoot(x + d * k)];
        return null;
      };
      const L = lipAt(-1);
      const R = lipAt(1);
      if (!L && !R) return -Infinity;
      const y = L && R ? Math.max(L[1], R[1]) : (L || R)[1];
      const d = Math.min(L ? L[0] : 1e9, R ? R[0] : 1e9);
      // Dec 9, later (Adrian: the ravines' curves unnatural; real ravines break along the rock's joints): the rim the snow stops on is
      // straight runs between knots at their own heights, a notch now and then (`jag`); still sagging toward the middle, a V.
      return y + 4 + d * 0.15 + jag(x);
    };
    // Dec 9, later: beside a cliff or a hole the hem carries the lower line 45 into the higher floor (it stepped on the cliff's or lip's own
    // x, snow beside rock in a ruled line wherever the face wanders in); that floor's face hides the step everywhere else.
    const reach = (x) => Math.max(reach0(x - 45), reach0(x), reach0(x + 45));
    const hem = (x) => Math.max(reach(x), wayCrest(x) + (58 + 16 * Math.sin(x / 41) + 9 * Math.sin(x / 13 + 2)) * (1 - 0.8 * steep(x)));
    const M = top.map(([x, y]) => [x, y - 1]);
    for (let k = top.length - 1; k >= 0; k--) M.push([top[k][0], Math.max(top[k][1], hem(top[k][0]))]);
    g.fillStyle = vgrad(g, -480, 260, [[0, '#b7c2d8'], [0.5, '#9aa7c2'], [1, '#7c88a6']]);
    path(g, M);
    g.fill();
    // Its shading: the hem's shadow on the rock under it, a lighter swell on each rise, blue in the hollows.
    seg(g, 'rgba(30,40,70,.35)', 3, M.slice(top.length).map(([x, y]) => [x, y + 2]));
    // Dec 6: the swells clipped to the mantle (where it narrowed down a steep face they lay on the bare rock as pale ghosts).
    g.save();
    path(g, M);
    g.clip();
    for (let x = Math.ceil(xa / 37) * 37; x < xb; x += 37) {
      const cy = wayCrest(x);
      const room = hem(x) - cy;
      if (room < 24) continue;
      const w = 16 + hash(x, 91) * 30;
      const y = cy + 10 + hash(x, 92) * (room - 20);
      ell(g, hash(x, 93) < 0.5 ? 'rgba(230,238,250,.32)' : 'rgba(70,84,124,.22)', x, y, w, 3 + hash(x, 94) * 4);
    }
    g.restore();
    // Rocks and stumps through the snow: dark, a lit sun-side edge, a snow cap, a blue shadow to their left.
    for (let x = Math.ceil(xa / 53) * 53; x < xb; x += 53) {
      if (hash(x, 95) < 0.55) continue;
      const cy = wayCrest(x);
      const room = hem(x) - cy;
      if (room < 30) continue;
      const y = cy + 14 + hash(x, 96) * (room - 26);
      const w = 8 + hash(x, 97) * 14;
      ell(g, 'rgba(40,50,84,.3)', x - w * 0.6, y + 1.5, w * 1.2, 2.6);
      if (hash(x, 98) < 0.3) {
        shape(g, [[x - 4.5, y + 1], [x - 4, y - 9], [x - 1, y - 11], [x + 2, y - 9.5], [x + 4.5, y - 10], [x + 5, y + 1]], '#4a3626', LINE, 0.6);
        ell(g, '#eef2f7', x, y - 10.4, 5, 1.8);
        // A woodcutter's axe left in one now and then (the boys' woodpile is on this road).
        if (hash(x, 99) < 0.25) {
          seg(g, '#5a4028', 1.6, [[x + 1, y - 10], [x + 9, y - 22]]);
          shape(g, [[x - 1.5, y - 12.5], [x + 3.5, y - 10.5], [x + 2.5, y - 8], [x - 2, y - 10]], '#6a6e78', LINE, 0.5);
        }
      } else boulder(g, x, y + 1, w * 2, w * 1.1, hash(x, 100), Math.round(Math.abs(x) * 3 + 11), 'snow');
    }
    g.restore();
    // The crest's lit snow line, softly lumpy.
    const S = top.map(([x, y]) => [x, y - 1.5]);
    for (let k = top.length - 1; k >= 0; k--) {
      const [x, y] = top[k];
      S.push([x, y + 4 + 2 * Math.sin(x / 11) + 1.4 * Math.sin(x / 4.3)]);
    }
    shape(g, S, '#dbe3ef');
    seg(g, 'rgba(255,255,255,.75)', 1, top.map(([x, y]) => [x, y - 1]));
    // The slope's wood (Dec 5, Adrian: bigger, more kinds, more natural): a back row on the crest, cooler, then the low things through
    // the snow, then a near row down the mantle. Spruce mostly, thin firs, larches in gold, bare birches, a dead snag, a snapped top;
    // foot in the snow with a shadow, never over a drop. Seeded by place, so chunks agree.
    const wood = (step, k0, far) => {
      for (let x = Math.floor((xa - 110) / step) * step; x < xb + 110; x += step) {
        if (hash(x, k0) < (far ? 0.3 : 0.24)) continue;
        const tx = x + (hash(x, k0 + 1) - 0.5) * step * 0.7;
        const cy = wayCrest(tx);
        const room = Math.min(hem(tx), wayFoot(tx) - 30) - cy;
        if (room < 16 || tx < WAY.L + 160 || tx > WAY_TO - 260) continue;
        const ty = far ? cy + 3 + hash(x, k0 + 2) * Math.min(10, room - 12) : cy + 12 + hash(x, k0 + 2) * (room - 14);
        // Dec 6 (Adrian: the sizes bad): two to three of you, not five.
        const h = far ? 92 + hash(x, k0 + 3) * 50 : 118 + hash(x, k0 + 3) * 66;
        const r = seeded(Math.round(Math.abs(x) * 5 + k0 * 31));
        const v = hash(x, k0 + 4);
        ell(g, 'rgba(36,46,80,.35)', tx - h * 0.05, ty + 2, h * 0.11, 3.2);
        if (v < 0.46) wildSpruce(g, tx, ty, h, r, 0.9, { pal: far ? SPRUCE_FAR : SPRUCE_NEAR });
        else if (v < 0.58) wildSpruce(g, tx, ty, h * 1.05, r, 0.9, { thin: true, pal: far ? SPRUCE_FAR : SPRUCE_NEAR });
        else if (v < 0.76) larchTree(g, tx, ty, h / 165, r, 0.8);
        else if (v < 0.86) bareBirch(g, tx, ty, h * 0.8, r, 0.9);
        else if (v < 0.93) snag(g, tx, ty, h * 0.75, r, 0.9);
        else wildSpruce(g, tx, ty, h, r, 0.9, { broken: true, pal: far ? SPRUCE_FAR : SPRUCE_NEAR });
        ell(g, '#c8d2e4', tx, ty + 1, h * 0.05, 2.2);
      }
    };
    wood(74, 141, true);
    // Low things through the snow: juniper, dry grass, a fallen log now and then, a cairn by the trail.
    for (let x = Math.ceil(xa / 29) * 29; x < xb; x += 29) {
      const cy = wayCrest(x);
      const room = Math.min(hem(x), wayFoot(x) - 6) - cy;
      if (room < 22 || x < WAY.L + 160 || x > WAY_TO - 220) continue;
      const y = cy + 12 + hash(x, 121) * (room - 16);
      const v = hash(x, 122);
      const r = seeded(Math.round(Math.abs(x) * 11 + 5));
      if (v < 0.22) juniper(g, x, y, 16 + hash(x, 123) * 14, r, 0.9);
      else if (v < 0.5) dryGrass(g, x, y, r);
      else if (v < 0.555 && room > 30 && groundAt(x - 40) != null && groundAt(x + 40) != null) fallenLog(g, x, y, 46 + hash(x, 124) * 40, 3.4 + hash(x, 125) * 2, r);
      else if (v < 0.57) cairn(g, x, y, r);
    }
    wood(96, 161, false);
  }
  if (a < WAY.L + 260) wayMountain(g);
}
// The old line's adit at the Way Down's start (Dec 6): x0..x1 the opening's outer edges, y its sill, top the cap's top.
// lean (Dec 9): the bore turns back to the left (the wall is seen turned, larchfall.js `drawWayPortal`): its rings, the set behind and
// the rails slide left going in, so the right reveal shows, warmed by the lantern.
function portal(g, x0, x1, y, top, r, lean = 0) {
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  // The headwall: coursed dry stone a little wider than the set, its top rounded down at the shoulders.
  const arc = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16;
    arc.push([x0 - 34 + u * (w + 64), top - 26 - Math.sin(u * PI) * 16 + (r() - 0.5) * 5]);
  }
  // Dec 6 (/rate: each side was one straight vertical line cap to floor): a battered wing either side racking down in steps, each course
  // a little shorter, to the ground.
  const wing = (from, d) => {
    const [fx, fy] = from;
    const out = [];
    for (let k = 1; k <= 6; k++) {
      const u = k / 6;
      const yy = fy + (y + 2 - fy) * (1 - Math.cos((u * PI) / 2));
      const xx = fx + d * 46 * Math.sin((u * PI) / 2);
      out.push([xx - d * 4, yy - 3 + (r() - 0.5) * 2], [xx + d, yy + (r() - 0.5) * 2]);
    }
    return out;
  };
  const left = wing(arc[0], -1);
  const right = wing(arc[arc.length - 1], 1);
  const hw = [[x0 - 84, y + 2], ...left.slice().reverse(), ...arc, ...right, [x1 + 80, y + 2]];
  g.save();
  path(g, hw);
  g.clip();
  masonry(g, x0 - 90, top - 50, w + 176, y - top + 54, r, { tone: 92, spread: 30, course: 10, vary: 6, mortar: '#17151a' });
  // Wet stain down from the cap's ends, shade at the wall's foot.
  g.fillStyle = vgrad(g, y - 40, y + 2, [[0, 'rgba(10,10,20,0)'], [1, 'rgba(10,10,20,.4)']]);
  g.fillRect(x0 - 90, y - 40, w + 176, 44);
  g.restore();
  seg(g, 'rgba(10,8,12,.7)', 1, hw.slice(1, -1));
  // Snow on each step of the wings, then along the wall's top, thicker in the middle.
  for (const W of [left, right]) for (let k = 0; k + 1 < W.length; k += 2) {
    const [[ax, ay], [bx, by]] = [W[k], W[k + 1]];
    shape(g, [[ax, ay - 1], [bx, by - 1.5], [bx, by + 2], [ax, ay + 2]], '#e6ecf4');
  }
  const sn = arc.map(([x, yy]) => [x, yy - 1.5]);
  for (let k = sn.length - 1; k >= 0; k--) sn.push([sn[k][0], sn[k][1] + 3 + Math.sin((k / (sn.length - 1)) * PI) * 4 + r() * 1.5]);
  shape(g, sn, '#e6ecf4');
  seg(g, 'rgba(255,255,255,.85)', 1, arc.map(([x, yy]) => [x, yy - 1.6]));
  // The opening: rock going back into the dark, ring by ring, the rails running in and meeting far back.
  const open = (inset) => {
    const lx = -lean * inset;
    return openAt(inset).map(([x, yy]) => [x + lx, yy]);
  };
  const openAt = (inset) => {
    const pts = [[x0 + 10 + inset, y + 1]];
    pts.push([x0 + 9 + inset + r() * 2, top + 22 + inset * 0.6]);
    for (let k = 1; k < 8; k++) pts.push([x0 + 10 + inset + ((w - 20 - inset * 2) * k) / 8, top + 18 + inset * 0.7 + (r() - 0.5) * 4]);
    pts.push([x1 - 9 - inset - r() * 2, top + 22 + inset * 0.6]);
    pts.push([x1 - 10 - inset, y + 1]);
    return pts;
  };
  const o0 = open(0);
  shape(g, o0, lean ? '#3a2c28' : '#231e24');
  g.save();
  path(g, o0);
  g.clip();
  shape(g, open(9), '#18141a');
  shape(g, open(19), '#100d12');
  shape(g, open(31), '#09070a');
  // The set behind, darker and smaller.
  const bx0 = x0 + 36 - lean * 36;
  const bx1 = x1 - 36 - lean * 36;
  const btop = top + 44;
  plank(g, bx0, btop, 7, y - btop, '#21160e', true);
  plank(g, bx1 - 7, btop, 7, y - btop, '#21160e', true);
  plank(g, bx0 - 4, btop - 6, bx1 - bx0 + 8, 7, '#21160e');
  // The floor going in: sleepers and the two rails converging on the dark.
  g.fillStyle = vgrad(g, y - 14, y + 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(50,40,36,.6)']]);
  g.fillRect(x0, y - 14, w, 16);
  for (let k = 0; k < 5; k++) {
    const u = k / 5;
    const yy = y - u * 12;
    const half = (w * 0.36) * (1 - u * 0.55);
    const sx = -lean * u * 30;
    seg(g, '#2a1e16', 2.2 - u, [[cx + sx - half, yy], [cx + sx + half, yy]]);
  }
  for (const d of [-1, 1]) seg(g, '#6a5e54', 1.3, [[cx + d * w * 0.2, y + 1], [cx - lean * 30 + d * w * 0.08, y - 13]]);
  // Cold drips in the dark, the lantern's warmth on the floor near the mouth.
  for (let k = 0; k < 5; k++) seg(g, 'rgba(140,180,210,.14)', 1, [[x0 + 24 + k * (w - 44) / 4 + r() * 4, top + 34 + r() * 10], [x0 + 25 + k * (w - 44) / 4 + r() * 4, top + 52 + r() * 14]]);
  g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(255,170,90,0)'], [0.75, 'rgba(255,170,90,.08)'], [1, 'rgba(255,170,90,.18)']]);
  g.fillRect(x0, y - 40, w, 42);
  g.restore();
  // The front set: two posts on sills, the log cap over them, knee braces, iron dogs at the joints.
  const pw = 13;
  for (const px of [x0 + 2, x1 - pw - 2]) {
    plank(g, px - 3, y - 6, pw + 6, 7, '#3a2818');
    logV(g, px, top + 8, y - 5, pw);
  }
  for (const [px, d] of [[x0 + 2 + pw, 1], [x1 - pw - 2, -1]]) beam(g, px, top + 40, px + d * 26, top + 14, 6, OAK);
  logH(g, x0 - 10, x1 + 10, top + 6, 9, r, true);
  shape(g, [[x0 - 12, top - 1], [x0 - 10, top - 8], [x0 - 4, top - 6]], '#3a2818', LINE, 0.6);
  for (const px of [x0 + 2 + pw / 2, x1 - 2 - pw / 2]) {
    seg(g, IRON, 2.2, [[px - 7, top + 14], [px + 7, top + 14]]);
    for (const d of [-5, 5]) ell(g, '#4a4440', px + d, top + 14, 1.3, 1.3);
  }
  // Snow on the cap, icicles off it, a drift banked against each post's foot.
  const cap = [];
  for (let x = x0 - 9; x <= x1 + 9; x += 4) cap.push([x, top - 3 - Math.sin(((x - x0 + 9) / (w + 18)) * PI) * 2.5 - r() * 1.2]);
  const capS = [...cap];
  for (let k = cap.length - 1; k >= 0; k--) capS.push([cap[k][0], top + 1.5]);
  shape(g, capS, '#eef2f8');
  seg(g, 'rgba(255,255,255,.9)', 1, cap);
  for (let x = x0 - 4; x < x1 + 6; x += 4 + r() * 6) shape(g, [[x - 1.5, top + 14], [x + 1.5, top + 14], [x + (r() - 0.5), top + 18 + r() * 14]], 'rgba(220,236,250,.9)');
  for (const [px, d] of [[x0 + 2, -1], [x1 - 2, 1]]) {
    g.fillStyle = '#e4eaf2';
    g.beginPath();
    g.moveTo(px - d * 2, y + 1);
    g.quadraticCurveTo(px + d * 4, y - 14, px + d * 22, y + 1);
    g.closePath();
    g.fill();
  }
}
// The mountain over the tunnel's mouth: its face, the brow the frozen fall hangs from, the tunnel going back into the dark, its timber.
function wayMountain(g) {
  const L = WAY.L;
  const Y = WAY.MOUTH.y;
  const r = seeded(4301);
  // Dec 6: the brow juts less (out past the face it read as a slab roof).
  const mass = [[L - 900, BOT], [L - 900, WTOP], [L - 400, WTOP], ...WAY_RIDGE, ...WAY_BROW, ...WAY_TOE, [L + 3, BOT]];
  g.save();
  // The ground's own rock and beds (seeded from the same run start), so the mountain and the shelf under you are one stone.
  shape(g, mass, ROCK);
  g.clip();
  wayRock(g, L - 900, L + 160, WTOP, BOT);
  g.beginPath();
  g.rect(L - 900, WTOP, 1060, BOT - WTOP);
  patFill(g, 'grain', 0.75);
  g.restore();
  // The tunnel's mouth. Dec 6 (Adrian: the exit bad, make it bigger): the old line's adit, three of you high and wide: a dry-stone
  // headwall round a heavy timber set (posts, a log cap, knee braces, lagging over it), the rails running out onto the sill, a second set
  // in the dark behind, snow on the cap and the wall's top, icicles off the cap. Shapes and sizes mine.
  // Dec 9: the headwall is drawn live, turned to face the path (`drawWayPortal`).
  // Snow lies on the crags' flat treads only, a cushion on each, thin at its ends; the risers stay bare rock. Icicles under the brow.
  for (const line of [WAY_RIDGE, WAY_TOE]) for (let k = 1; k < line.length; k++) {
    const [x0, y0] = line[k - 1];
    const [x1, y1] = line[k];
    if (Math.abs(y1 - y0) > (x1 - x0) * 0.7) continue;
    const C = [];
    for (let j = 0; j <= 6; j++) {
      const u = j / 6;
      C.push([x0 - 2 + (x1 - x0 + 4) * u, y0 + (y1 - y0) * u - 1.5 - Math.sin(u * PI) * 3.5]);
    }
    for (let j = 6; j >= 0; j--) {
      const u = j / 6;
      C.push([x0 - 2 + (x1 - x0 + 4) * u, y0 + (y1 - y0) * u + 1 + Math.sin(u * PI) * (4 + r() * 3)]);
    }
    shape(g, C, '#eef2f7');
    seg(g, 'rgba(255,255,255,.85)', 1, C.slice(0, 7));
  }
  for (let x = L + 26; x < L + 92; x += 5 + r() * 5) {
    let t = WAY_BROW[0][1];
    for (let k = 1; k < WAY_BROW.length; k++) {
      const [ax, ay] = WAY_BROW[k - 1];
      const [bx, by] = WAY_BROW[k];
      if (x <= ax && x >= bx) t = ay + ((by - ay) * (x - ax)) / (bx - ax);
    }
    shape(g, [[x - 2, t - 1], [x + 2, t - 1], [x + (r() - 0.5), t + 5 + r() * 14]], 'rgba(220,236,250,.92)');
  }
  // The lantern you set down at the mouth.
  const [lx, ly] = WAY_LAMP;
  ell(g, 'rgba(8,6,12,.35)', lx, ly + 1, 9, 2);
  shape(g, [[lx - 5, ly], [lx + 5, ly], [lx + 4, ly - 14], [lx - 4, ly - 14]], IRON);
  shape(g, [[lx - 3, ly - 2], [lx + 3, ly - 2], [lx + 2.5, ly - 12], [lx - 2.5, ly - 12]], '#ffd88a');
  ell(g, '#fff4d0', lx, ly - 7, 1.3, 2.6);
  shape(g, [[lx - 6, ly - 14], [lx, ly - 19], [lx + 6, ly - 14]], IRON);
  seg(g, IRON, 1.2, [[lx - 3, ly - 19], [lx, ly - 23], [lx + 3, ly - 19]]);
}
// The tunnel's headwall, turned (Dec 9, Adrian: "why is that cave facing us, this is 2.5D, no one should be facing us"; his pick of two:
// slanted 3/4). The adit runs back into the mountain to the left, so its headwall faces the path: a plane from the front line (z -DZ) at
// its left end to 70 behind it at the mountain's corner, drawn live through the floors' own perspective (its far end swings with the
// camera like the ends do, and the sill's back rises with the tops' slant). Painted once flat on a sprite (`portal`, its bore leaning
// back left so the right reveal shows), laid on that plane in strips (`onFace`); a snow sill on the ground in front of it. Numbers mine.
const PORTAL = { xa: WAY.L - 236, za: -DZ, xb: WAY.L - 6, zb: 70, FW: 330, FH: 236 };
let portalSpr = null;
function portalSprite(q) {
  if (portalSpr?.q >= q) return portalSpr.c;
  const { FW, FH } = PORTAL;
  const H = FH + 4;
  const c = canvas(Math.ceil(FW * q), Math.ceil(H * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  portal(g, 85, 245, FH - 2, FH - 174, seeded(4301), 0.9);
  // Its light: turned toward the low sun a little, the top in the mountain's shade, the lantern's warmth low on the right.
  litFace(g, FW, H, 0.3);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, 0, H, [[0, 'rgba(14,16,40,.45)'], [0.55, 'rgba(14,16,40,.12)'], [1, 'rgba(14,16,40,0)']]);
  g.fillRect(0, 0, FW, H);
  glow(g, '255,170,90', FW - 30, FH - 10, 120, 0.22, 80);
  g.fillStyle = hgrad(g, 0, 70, [[0, 'rgba(10,10,24,.4)'], [1, 'rgba(10,10,24,0)']]);
  g.fillRect(0, 0, 70, H);
  g.globalCompositeOperation = 'source-over';
  portalSpr = { q, c };
  return c;
}
// A point at x, depth z, h over the sill, on screen. Dec 9 (Adrian: "don't make it move when I move"): seen from a fixed point where you
// stand at the mouth (it was the view's middle), so the wall and its sill hold still.
function portalP(x, z, h = 0) {
  const vx = WAY.L + 30;
  const k = sOf(z) / sOf(-DZ);
  return [x + (vx - x) * (1 - k), WAY.MOUTH.y + TF + ((z + DZ) / (2 * DZ)) * (TB - TF) - h * k];
}
function drawWayPortal(g, l, r, q, chunkOf) {
  const { xa, za, xb, zb, FW, FH } = PORTAL;
  if (l > WAY.L + 40 || r < xa - 40) return;
  const Y = WAY.MOUTH.y;
  const P = portalP;
  const along = (u) => [xa + (xb - xa) * u, za + (zb - za) * u];
  // The sill: packed snow from the front line back to the wall's foot and round to the shelf's top.
  const F0 = P(xa, za);
  const F1 = P(xb, zb);
  // To 8 past the join: the shelf's first few units are darker in its bake (its top ends on a soft column, the rock behind showing);
  // mirrored from there they showed as a dark band at the join, so the sill covers them and mirrors from past them.
  const J = WAY.L + 8;
  const back = [J, Y + TB];
  const front = [J, Y + TF];
  // Dec 9 (Adrian: "why two floor colours", the tunnel's floor must be what you stand on): the shelf's own baked top, lit, laid over
  // the sill in rows going back (every other one mirrored so no seam shows), and the shelf's own lip along its near edge.
  const ch = chunkOf(WAY.L + 120);
  // Its top edge against the mountain's toe a drift, bulging and dipping, not a ruled slant (Dec 9, /rate).
  const nx = back[1] - F1[1];
  const ny = F1[0] - back[0];
  const nl = Math.hypot(nx, ny);
  const drift = [];
  for (let k = 1; k < 8; k++) {
    const t = k / 8;
    const b = (2.2 + 1.6 * Math.sin(k * 2.3)) * Math.sin(t * PI);
    drift.push([mix(F1[0], back[0], t) + (nx / nl) * b, mix(F1[1], back[1], t) + (ny / nl) * b]);
  }
  const sill = [F0, F1, ...drift, back, front];
  if (ch) {
    const [img, cx0, cy0, cw] = ch;
    const sc = img.width / cw;
    // Mirrored across the join (J), so the snow, the lantern's warmth on it and the lip run on without a seam.
    const sw = J - xa + 8;
    const t0 = Y + TB + 3;
    const bh = TF - TB - 6;
    const src = (y, h) => [(J - cx0) * sc, (y - cy0) * sc, sw * sc, h * sc];
    g.save();
    path(g, sill);
    g.clip();
    g.translate(2 * J, 0);
    g.scale(-1, 1);
    for (let k = 0, y = Y + TF - 3; y > F1[1] - bh; k++, y -= bh) {
      g.save();
      if (k % 2) {
        g.translate(0, 2 * y - bh);
        g.scale(1, -1);
      }
      g.drawImage(img, ...src(t0, bh), J, y - bh - 0.6, sw, bh + 1.2);
      g.restore();
    }
    g.restore();
    g.save();
    g.translate(2 * J, 0);
    g.scale(-1, 1);
    g.drawImage(img, ...src(Y + TF - 3, 22), J - 0.5, Y + TF - 3, sw, 22);
    g.restore();
  } else shape(g, sill, '#fffbe4');
  // The wall's shade on the snow at its foot only.
  shape(g, [F0, F1, [mix(F1[0], back[0], 0.18), mix(F1[1], back[1], 0.18)], [mix(F0[0], front[0], 0.12), mix(F0[1], front[1], 0.12) - 2]], 'rgba(40,44,84,.22)');
  // A drift banked along the wall's foot, lumpy, and your prints out of the mouth to the shelf.
  const D = [];
  for (let k = 0; k <= 16; k++) {
    const [x, z] = along(k / 16);
    D.push(P(x, z, 0));
  }
  for (let k = 16; k >= 0; k--) {
    const [x, z] = along(k / 16);
    const [px, py] = P(x - 4, z - 8, 0);
    D.push([px, py + 1.5 * Math.sin(k * 1.7)]);
  }
  shape(g, D, 'rgba(255,255,255,.35)');
  seg(g, 'rgba(255,255,255,.7)', 1, D.slice(17));
  for (let k = 0; k < 9; k++) {
    const t = (k + 0.5) / 9;
    const [x0, z0] = along(0.5);
    const z = mix(z0 - 10, -2, t);
    const [px, py] = P(mix(x0 + 10, WAY.L + 16, t), z, 0);
    ell(g, 'rgba(70,74,110,.32)', px + (k % 2 ? 3 : -3), py + (k % 2 ? 2 : -2), 3.2, 1.3);
  }
  if (!ch) seg(g, 'rgba(255,255,255,.85)', 1, [[F0[0], Y + TF - 0.4], [WAY.L, Y + TF - 0.4]]);
  // The wall on its plane, its foot on the sill.
  onFace(g, portalSprite(q), portalSpr.q, FW, FH + 4, 12, (u, v) => {
    const [x, z] = along(u / FW);
    return P(x, z, FH - 2 - v);
  });
  // The drift's lit rim. (Its far end's dark line up the mountain went Dec 9: a ruled slant, /rate.)
  seg(g, 'rgba(255,255,255,.7)', 0.9, [F1, ...drift, back]);
}
// Dec 9 (Adrian: outside the mouth the ground looked flat; rocks, variation, curves of dirt going into the shelf's stone): round the
// mouth the snow is worn through in patches with broken edges, a blue melt ring, frozen earth, the shelf's own grey rock bare in their
// middles, grit; it fades out down the ramp. Baked into the shelf's top (so the sill, which mirrors that top, carries it too). Mine.
const BARE_TO = -3880;
const bareAt = (x, z) => {
  const fade = smooth01((BARE_TO - x) / 160);
  if (fade <= 0) return 0;
  const n = vnoise(x / 74, z / 11, 61) * 0.82 + vnoise(x / 22, z / 5, 62) * 0.18;
  return ((n - 0.5) * 2.2 + 0.4 + Math.max(0, 1 - Math.abs(z + 2) / 8) * 0.16 - Math.max(0, z - 9) * 0.03) * fade;
};
function wayBare(g, run, u, v) {
  const a = Math.max(run.a, u - 20);
  const b = Math.min(BARE_TO + 10, v + 20);
  if (b <= a) return;
  const at = (x, z) => profY(run, x) + zOff(z);
  g.save();
  g.beginPath();
  for (let x = a; x <= b + 4; x += 4) g.lineTo(Math.min(x, b), profY(run, Math.min(x, b)) + TB + 1);
  for (let x = b; x >= a - 4; x -= 4) g.lineTo(Math.max(x, a), profY(run, Math.max(x, a)) + TF - 0.5);
  g.closePath();
  g.clip();
  const L = [[], [], [], [], []];
  const rock = [];
  for (let x = Math.ceil((a - 14) / 5) * 5; x < b + 14; x += 5) {
    for (let z = -15; z <= 15.1; z += 2.5) {
      const e = bareAt(x, z);
      if (e < 0.5) continue;
      const jx = x + (hash(x * 5 + z * 7, 64) - 0.5) * 2;
      const y = at(jx, z);
      const r = 4 + clamp01((e - 0.5) * 2.5) * 6;
      L[0].push([jx, y + 0.5, r + 2.6]);
      if (e < 0.56) continue;
      L[1].push([jx, y, r + 0.6]);
      if (e > 0.64) L[2].push([jx + 0.8, y - 0.4, r * 0.6]);
      if (e > 0.72) L[3].push([jx, y, r - 0.4]), rock.push([jx, y, r]);
      if (e > 0.82) L[4].push([jx - 0.6, y - 0.6, r * 0.55]);
    }
  }
  const fills = ['rgba(92,100,130,.3)', '#4a3e38', 'rgba(112,94,78,.45)', '#686874', 'rgba(160,158,166,.45)'];
  L.forEach((list, i) => {
    if (!list.length) return;
    g.beginPath();
    for (const [x, y, r] of list) {
      g.moveTo(x + r, y);
      g.ellipse(x, y, r, r * 0.42, 0, 0, TAU);
    }
    g.fillStyle = fills[i];
    g.fill();
  });
  // The bare rock's joints: short broken seams, a lit edge under each.
  for (const [x, y, r] of rock) {
    if (hash(x * 3 + y, 65) > 0.14) continue;
    const d = (hash(x, 66) - 0.5) * 1.2;
    seg(g, 'rgba(30,28,36,.55)', 0.7, [[x - r, y + d], [x - r * 0.2, y + d * 0.3 - 0.4], [x + r * 0.9, y - d]]);
    seg(g, 'rgba(210,206,206,.3)', 0.5, [[x - r * 0.8, y + d + 0.8], [x + r * 0.8, y - d + 0.8]]);
  }
  // Grit and small stones on the earth.
  for (let x = Math.ceil((a - 10) / 3) * 3; x < b + 10; x += 3) {
    const z = mix(-14, 14, hash(x, 67));
    const e = bareAt(x, z);
    if (e < 0.58 || hash(x, 68) < 0.4) continue;
    const y = at(x, z);
    const c = 74 + hash(x, 69) * 46;
    ell(g, 'rgba(20,16,14,.35)', x + 0.4, y + 0.5, 1.6 + hash(x, 70) * 1.4, 0.7);
    ell(g, `rgb(${c | 0},${(c - 3) | 0},${(c - 8) | 0})`, x, y, 1 + hash(x, 70) * 1.4, 0.6 + hash(x, 71) * 0.5);
  }
  g.restore();
}
// The rocks round the mouth, drawn live (the sill copies the shelf's top in rows, so anything standing baked into it would repeat):
// [x, z, width, height, tone, snow cap?]. On the sill they sit on its plane; past the join on the shelf's top. Placed by me,
// clear of the flag (-4262) and the lantern.
const MOUTH_ROCKS = [
  [-4470, -8, 30, 16, 0.3, 1], [-4402, 5, 14, 8, 0.55, 1], [-4336, 14, 40, 22, 0.4, 1],
  [-4224, 12, 34, 18, 0.45, 1], [-4150, -11, 14, 7, 0.3, 0], [-4098, 11, 22, 12, 0.6, 1], [-4066, -9, 18, 9, 0.2, 0],
];
// (Dec 9, Adrian: "floating rock": the two on the ramp down sat level on a slope, one side in the air. Rocks stay on the flat.)
function drawMouthRocks(g, l, r, P) {
  if (l > BARE_TO + 40 || r < WAY.L - 260) return;
  const J = WAY.L + 8;
  const list = MOUTH_ROCKS.map(([x, z, w, h, v, cap]) => {
    const [px, py] = x < J ? P(x, z) : [x, groundAt(x) + zOff(z)];
    return [px, py, w * sOf(z), h * sOf(z), v, cap, x];
  }).sort((p, q) => p[1] - q[1]);
  for (const [x, y, w, h, v, cap, sx] of list) {
    if (x + w < l || x - w > r) continue;
    boulder(g, x, y, w, h, v, Math.round(-sx * 3 + 17), cap ? 'snow' : null);
  }
}
// The hunters' footbridge (Dec 6, Adrian: the wood pathway and its railings revamped): two log stringers from lip to lip on cribbed
// abutments, one splayed bent in the middle going down into the dark, a deck of split planks laid across (each its own tone, a few
// gaps, snow on the back half), and a railing along its back: peeled poles lashed to posts, a rope sagging between them. Mine.
function catwalk(g, d) {
  const r = seeded(Math.round(Math.abs(d.x) * 3 + 11));
  const x0 = d.x;
  const x1 = d.x + d.w;
  const y = d.y;
  const mid = (x0 + x1) / 2;
  // The bent: two legs splayed down from under the deck, X braced, walings across; nothing under them but the ravine.
  for (const [dx, sp] of [[-26, -1], [26, 1]]) beam(g, mid + dx * 0.4, y + 8, mid + dx + sp * 34, BOT, 7, OAK);
  for (let yy = y + 40; yy < y + 340; yy += 92) {
    const k = (yy - y) / 300;
    beam(g, mid - 12 - k * 46, yy, mid + 12 + k * 46, yy + 70, 3, '#3a2818');
    beam(g, mid + 12 + k * 46, yy, mid - 12 - k * 46, yy + 70, 3, '#3a2818');
    beam(g, mid - 14 - k * 50, yy, mid + 14 + k * 50, yy, 4, '#5a3e28');
  }
  // The abutments: a crib of short logs on each lip, a big stone under the stringers' ends.
  for (const [ex, s] of [[x0, -1], [x1, 1]]) {
    for (let k = 0; k < 3; k++) logH(g, ex + s * (6 + k * 3) - 15, ex + s * (6 + k * 3) + 15, y + 12 + k * 7, 3.4, r, s > 0);
    drawStone(g, ex + s * 4 - 13, y + 30, 26, 15, [84, 84, 92], r);
  }
  // The stringers under the deck, the front one seen whole.
  logH(g, x0 - 18, x1 + 18, y + DUCT_FRONT + 7, 5.5, r, true);
  // The deck: split planks laid across.
  g.fillStyle = '#5e4a34';
  g.fillRect(x0 - 6, y + DUCT_BACK, d.w + 12, DUCT_FRONT - DUCT_BACK + 2);
  for (let x = x0 - 6; x < x1 + 6; ) {
    const pw = 7 + r() * 4;
    const t = 0.85 + r() * 0.3;
    g.fillStyle = `rgb(${Math.round(128 * t)},${Math.round(104 * t)},${Math.round(76 * t)})`;
    g.fillRect(x + 0.6, y + DUCT_BACK + (r() - 0.5), pw - 1.2, DUCT_FRONT - DUCT_BACK + 1.5);
    seg(g, 'rgba(255,228,190,.25)', 0.6, [[x + pw - 1.4, y + DUCT_BACK], [x + pw - 1.4, y + DUCT_FRONT]]);
    x += pw + (r() < 0.08 ? 1.6 : 0);
  }
  // Its front: the plank ends over the stringer, ragged, a dark line under.
  for (let x = x0 - 6; x < x1 + 6; x += 3 + r() * 4) seg(g, 'rgba(40,26,14,.6)', 0.7, [[x, y + DUCT_FRONT + 1], [x + 0.4, y + DUCT_FRONT + 3]]);
  seg(g, LINE, 0.9, [[x0 - 6, y + DUCT_FRONT + 2.5], [x1 + 6, y + DUCT_FRONT + 2.5]]);
  // Snow on the back half and along the front stringer, icicles off it.
  for (let x = x0 - 3; x < x1 + 3; x += 4 + r() * 5) if (r() < 0.75) ell(g, 'rgba(240,244,250,.95)', x, y + DUCT_BACK + 1.4, 2.4 + r() * 4, 1 + r() * 0.8);
  for (let x = x0 - 10; x < x1 + 10; x += 6 + r() * 12) {
    ell(g, 'rgba(236,242,250,.9)', x, y + DUCT_FRONT + 2, 2 + r() * 3, 1);
    if (r() < 0.5) shape(g, [[x - 1.2, y + DUCT_FRONT + 12], [x + 1.2, y + DUCT_FRONT + 12], [x + (r() - 0.5), y + DUCT_FRONT + 15 + r() * 8]], 'rgba(220,236,250,.85)');
  }
  // The railing along its back: posts, a peeled pole on top lashed at each, a rope sagging between them halfway down.
  const n = Math.max(2, Math.round(d.w / 62));
  const posts = [];
  for (let i = 0; i <= n; i++) posts.push(x0 + 4 + ((d.w - 8) * i) / n + (i > 0 && i < n ? (r() - 0.5) * 6 : 0));
  const yb = y + DUCT_BACK;
  const ry = (x) => yb - 30 + Math.sin(x / 37) * 0.8;
  for (let i = 0; i + 1 < posts.length; i++) {
    const [a, b] = [posts[i], posts[i + 1]];
    const rope = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      rope.push([a + (b - a) * u, yb - 15 + Math.sin(u * PI) * 6]);
    }
    seg(g, '#3a2c1c', 1.6, rope);
    seg(g, 'rgba(220,196,150,.5)', 0.6, rope.map(([x, yy]) => [x, yy - 0.6]));
  }
  for (const px of posts) {
    logV(g, px - 2.6, yb - 34, yb + 2, 5.2, 2);
    ell(g, 'rgba(244,248,252,.95)', px, yb - 34, 3, 1.2);
  }
  g.save();
  g.translate(x0 - 4, ry(x0));
  g.rotate(Math.atan2(ry(x1) - ry(x0), d.w + 8));
  g.beginPath();
  g.roundRect(0, -2.4, d.w + 8, 4.8, 2.4);
  g.fillStyle = vgrad(g, -2.4, 2.4, [[0, '#c8b08a'], [0.5, '#9a7c58'], [1, '#5a4430']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.stroke();
  g.restore();
  for (const px of posts) for (let k = 0; k < 3; k++) seg(g, '#3a2c1c', 0.9, [[px - 3.4, ry(px) - 2 + k * 1.6], [px + 3.4, ry(px) - 1 + k * 1.6]]);
  for (let x = x0; x < x1; x += 9 + r() * 10) if (r() < 0.6) ell(g, 'rgba(244,248,252,.95)', x, ry(x) - 2.2, 2 + r() * 3, 0.9);
}
// The hunter's tree stand at the footbridge's far end (Dec 6): a plank platform on four poles, the near pair splayed, a ladder up the
// left one, a waist rail round its back hung with cut spruce boughs for a blind, a pelt over the rail. The only way on up it. Mine.
function treeStand(g, d) {
  const r = seeded(Math.round(Math.abs(d.x) * 5 + 3));
  const x0 = d.x;
  const x1 = d.x + d.w;
  const y = d.y;
  const foot = (x) => (groundAt(x) ?? 492) + 2;
  // The back pair, then the front pair splayed out, braced.
  // Its right pair stands on the lip, straight (the ravine starts there).
  for (const [px, sp, w] of [[x0 + 8, -4, 5], [x1 - 8, 0, 5], [x0 + 4, -12, 6.5], [x1 - 4, 0, 6.5]]) beam(g, px, y + 2, px + sp, foot(px + sp), w, w > 6 ? OAK : '#3a2818');
  for (const yy of [y + 34, y + 66]) {
    const k = (yy - y) / 95;
    beam(g, x0 + 4 - 12 * k, yy, x1 - 4, yy, 3.2, '#5a3e28');
  }
  beam(g, x0, y + 30, x1 - 4, y + 82, 2.6, '#4a3222');
  // The ladder up the left: two rails and rungs.
  const lx = x0 - 10;
  for (const dx of [0, 12]) beam(g, lx + dx, y + 4, lx + dx - 6, foot(lx), 3, OAK);
  for (let yy = y + 14; yy < foot(lx) - 6; yy += 13) {
    const k = (yy - y) / (foot(lx) - y);
    beam(g, lx - k * 6, yy, lx + 12 - k * 6, yy, 2.4, '#7a5a3a');
  }
  // The platform: planks across, a front board.
  g.fillStyle = '#6a5038';
  g.fillRect(x0 - 4, y + DUCT_BACK, d.w + 8, DUCT_FRONT - DUCT_BACK + 1);
  for (let x = x0 - 4; x < x1 + 4; x += 6 + r() * 3) seg(g, 'rgba(30,18,8,.5)', 0.7, [[x, y + DUCT_BACK], [x, y + DUCT_FRONT]]);
  plank(g, x0 - 5, y + DUCT_FRONT, d.w + 10, 5, '#5a3e28');
  for (let x = x0 - 2; x < x1 + 2; x += 4 + r() * 5) ell(g, 'rgba(242,246,252,.95)', x, y + DUCT_BACK + 1.2, 2 + r() * 3, 0.9);
  // The rail round its back, boughs tied along it, a pelt thrown over one end.
  const yb = y + DUCT_BACK;
  for (const px of [x0 + 2, x1 - 2]) logV(g, px - 2.4, yb - 28, yb + 1, 4.8, 2);
  beam(g, x0, yb - 26, x1, yb - 26, 4, '#8a6a46');
  for (let x = x0 + 6; x < x1 - 4; x += 9 + r() * 4) {
    const h = 16 + r() * 10;
    const lean = (r() - 0.5) * 6;
    shape(g, [[x - 5, yb - 26], [x + lean, yb - 26 - h], [x + 5, yb - 26]], r() < 0.5 ? '#2a4434' : '#355440', LINE, 0.5);
    seg(g, 'rgba(255,214,160,.3)', 0.8, [[x + lean * 0.5 + 1, yb - 26 - h * 0.6], [x + 4, yb - 27]]);
    if (r() < 0.5) ell(g, 'rgba(240,244,250,.9)', x + lean * 0.7, yb - 26 - h + 2, 2.5, 1);
  }
  pelt(g, x1 - 14, yb - 27, 0.42, '#8a6440', r);
}
// The Way Down's cliffs between blocks (Dec 1, Adrian: the 3D looked bad): where the ground drops more than 60 a tumble of boulders,
// big at the foot and smaller up the face, leans on the cliff, snow on each, so its corner never stands as one ruled line.
const WAY_CLIFFS = [];
for (let i = 0; i + 1 < GROUND.length; i++) {
  const [, x1, y] = GROUND[i];
  const [x0n, , yn] = GROUND[i + 1];
  if (x1 === x0n && x1 < WAY.END && Math.abs(yn - y) > 60) WAY_CLIFFS.push({ x: x1, hi: Math.min(y, yn), lo: Math.max(y, yn), d: yn > y ? 1 : -1 });
}
// Dec 9 (Adrian: the tan stacks broke the 3D): no stacks; each cliff's corner wanders in under the snow and its side turns with you
// (`cliffIn`, carried round live by larchground.js `carrySide`). How far the cliff's edge stands in from its top's corner at height y:
// nothing at the shoulder and at the foot, lumps between.
// Dec 9, later (Adrian: Area 9's cliffs): Area 9's kind of side (`wayIn`), easing back out over the last quarter to meet the floor under it.
function cliffIn(c, y) {
  const d = y - c.hi - TF;
  const t = d / (c.lo - c.hi);
  return wayIn(d, Math.abs(c.x) * 0.7 + 5) * smooth01((1 - t) / 0.25);
}
// One snow-capped stone at the back of the floor under each cliff, clear of the camp.
function wayCliffs(g, a, b) {
  for (const c of WAY_CLIFFS) {
    const x = c.x + c.d * (44 + hash(c.x, 31) * 26);
    if (x < a - 60 || x > b + 60 || PROPS.some(([, px]) => Math.abs(px - x) < 90) || TREES.some(([, tx]) => Math.abs(tx - x) < 40) || WAY.ICE.some(([ix]) => Math.abs(ix - x) < 50)) continue;
    boulder(g, x, c.lo + TB + 5, 22 + hash(c.x, 32) * 8, 11 + hash(c.x, 33) * 4, 0.1, Math.round(Math.abs(c.x) + 17), 'snow');
  }
}
// Over the runs: icicles under each ledge's lip.
function wayFront(g, a, b) {
  wayCliffs(g, a, b);
  for (const d of DECKS) {
    if (d.k !== 'ledge' || d.x > b || d.x + d.w < a) continue;
    const r = seeded(Math.round(Math.abs(d.x) * 7 + 3));
    for (let x = d.x + 10; x < d.x + d.w - 10; x += 6 + r() * 9) {
      const e = clamp01(Math.min(x - d.x, d.x + d.w - x) / 26);
      const uy = d.y + TF + 3 + (LEDGE_TH - 3) * Math.sqrt(e) + Math.sin(x / 9 + d.x) * 2.2 * e + Math.sin(x / 23) * 3 * e - 1.5;
      shape(g, [[x - 1.6, uy], [x + 1.6, uy], [x + (r() - 0.5), uy + 4 + r() * 12]], 'rgba(220,236,250,.9)');
    }
  }
}

// ---------- The ground ----------
// Runs: ground that touches is one body of rock, painted once, so a step or a terrace never leaves a seam. Its outline: the left face up,
// the tops left to right, the right face down; faces over a drop are ragged.
// The ground's pieces, floors and ramps alike, as [x0, x1, y at x0, y at x1, kind], left to right.
const PIECES = [...GROUND.map(([a, b, y, k]) => [a, b, y, y, k]), ...RAMPS.map(([a, b, y0, y1]) => [a, b, y0, y1, 'ramp'])].sort((p, q) => p[0] - q[0]);
const RUNS = [];
// Nov 21 (Adrian: the steps felt like blocks, then: too bumpy, walk them): the flights are ramps you walk (larchmap.js `RAMPS`), and each
// run's top is one line over floors and ramps alike, its corners eased over RISE either side, a cliff (a drop of more than 60) kept sheer.
const RISE = 13;
const hash = (x, k) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
// Dec 9 (Adrian: the Way Down's cliffs "so bad and unnatural, some perfect curves, some too straight"; Area 9's, "use them instead"):
// a free side's outline the way mossart.js `inset` draws Area 9's: straight down the shoulder, then wandering in by value-noise lumps
// that grow going down. Never a sine wave (read as perfect curves) and never a ruled drop. d how far under its top.
const vn9 = (x, s) => {
  const i = Math.floor(x);
  return mix(hash(i, s), hash(i + 1, s), smooth01(x - i));
};
// Plus joints (real ravine walls break along them): blocks 26-56 tall standing out or set back up to 10, each step eased over 5.
const jointStep = (d, s) => {
  const L = 26 + hash(Math.floor(s), 311) * 30;
  const t = d / L;
  const i = Math.floor(t);
  const f = (t - i) * L;
  const h = (k) => (hash(k, s + 313) - 0.5) * 10;
  return mix(h(i), h(i + 1), smooth01((f - L + 5) / 5));
};
// The Way Down's own (its cliffs are 90-140 tall, where Area 9's faces run 450: its slow bulge made one big scoop there): less of the
// slow bulge, more joints and short lumps.
const wayIn = (d, s) => {
  const u = clamp01(d / 120);
  return Math.max(0, (17 * (0.3 + 0.7 * u) * (0.5 + 0.8 * vn9(d / 40, s)) + (vn9(d / 11, s + 7) - 0.5) * 6 + jointStep(d, s) * 1.5 * clamp01(d / 40)) * clamp01((d - 9) / 16));
};
// The surface of a run at x: flat floors level, ramps straight between their ends.
function surfY(segs, x) {
  let k = segs.findIndex(([, b]) => x < b);
  if (k < 0) k = segs.length - 1;
  const [x0, x1, y0, y1] = segs[k];
  return y0 + (y1 - y0) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
}
const profY = (run, x) => run.prof[Math.max(0, Math.min(run.prof.length - 1, Math.round((x - run.a) / 2)))][1];
for (const s of PIECES) {
  const last = RUNS[RUNS.length - 1];
  if (last && last.segs[last.segs.length - 1][1] === s[0]) {
    last.segs.push(s);
    last.b = s[1];
  } else RUNS.push({ segs: [s], a: s[0], b: s[1] });
}
// The Way Down's rock ledges (Nov 30): runs of their own, LEDGE_TH thick under the face's top, their underside ragged and tucked in,
// so the same rock, turf, snow and ends paint them.
const LEDGE_TH = 24;
for (const d of DECKS) if (d.k === 'ledge') RUNS.push({ segs: [[d.x, d.x + d.w, d.y, d.y, 'ledge']], a: d.x, b: d.x + d.w, ledge: true });
for (const run of RUNS) {
  const r = seeded(run.a * 31 + 7);
  const segs = run.segs;
  run.top = Math.min(...segs.map((s) => Math.min(s[2], s[3])));
  const y0 = segs[0][2];
  const y1 = segs[segs.length - 1][3];
  // Nov 22 (2.5D): the face hangs from the top's near edge (TF under the play line); its sides straight, the live ends meet them.
  // Nov 23, later (Adrian: lots of curves, nothing ruler-straight): the face's ends swell out in curves going down; the top's corner
  // stays on the run's end, where the live end meets it.
  // Nov 23, later (Adrian: the range's islands, natural, no flat sides): a side over the river bellies out under the turf's lip, then
  // tucks in, lump by lump, down to the water, so each island stands on a narrower foot; the Rise's cliff under the bridge only a little.
  const tuckT = (o) => (run.a < RIVER.x ? 8 : 18 + hash(run.a + o, 5) * 18);
  const wetSide = (o) => (o < 0 ? run.a : run.b) > RIVER.x;
  // Dec 5 (Adrian: the Way Down's cliffs had straight vertical lines; natural, with variation): a side over one of its holes bellies out
  // under the snow, then tucks in going down, lump by lump, with a bench standing out here and there, each its own.
  const waySide = (o) => !run.ledge && (o < 0 ? run.a > WAY.L && run.a < WAY.END : run.b < WAY.END);
  // Dec 9: those ends' back corners rounded off (larchground.js `groundTop`, `drawGroundEnds`).
  run.roundA = waySide(-1);
  run.roundB = waySide(1);
  run.side = (y, top, o) => {
    const d = y - top;
    // Dec 9, later: Area 9's kind of side (`wayIn`); the old deep tucks, benches and sine lumps read as perfect curves.
    if (waySide(o)) return -o * wayIn(d, Math.abs(run.a) * 0.7 + o * 31);
    if (wetSide(o)) {
      const sd = run.a * 0.37 + o * 11;
      const u = clamp01(d / Math.max(30, RIVER.y + 10 - top));
      const lumps = (6 * Math.sin(d / 19 + sd) + 3.5 * Math.sin(d / 7.3 + sd * 1.7) + 1.6 * Math.sin(d / 3.1 + sd * 2.3)) * Math.min(1, d / 16);
      return o * (5 * Math.max(0, 1 - Math.abs(d - 9) / 13) - tuckT(o) * u * u * (3 - 2 * u) + lumps);
    }
    return o * Math.max(0, Math.min(1, d / 28)) * Math.max(0, 6 + 4 * Math.sin(d / 23 + run.a + o) + 3 * Math.sin(d / 9 + run.a * 0.7 + o));
  };
  const pts = [];
  if (!run.ledge) for (let y = BOT; y > y0 + TF; y -= 6) pts.push([run.a + run.side(y, y0 + TF, -1), y]);
  // The top line: the surface, its corners eased over RISE either side (a ramp's foot and head round into the floors), never across a
  // cliff (a drop of more than 60 stays sheer).
  const raw = [];
  for (let x = run.a; x < run.b; x += 2) raw.push([x, surfY(segs, x)]);
  raw.push([run.b, y1]);
  const k = Math.round(RISE / 2);
  run.prof = raw.map(([x, y], i) => {
    let sum = 0;
    let n = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(raw.length - 1, i + k); j++) {
      if (Math.abs(raw[j][1] - y) > 60) continue;
      sum += raw[j][1];
      n++;
    }
    return [x, sum / n];
  });
  // Dec 9: a cliff's step made truly upright (its two samples 2 apart left the top a 2-wide sliver of snow down the whole cliff).
  for (let i = 0; i + 1 < run.prof.length; i++) if (Math.abs(run.prof[i + 1][1] - run.prof[i][1]) > 60) run.prof[i][0] = run.prof[i + 1][0] - 0.01;
  pts.push([run.a, y0 + TF]);
  for (let i = 0; i < run.prof.length; i++) {
    const [x, y] = run.prof[i];
    pts.push([x, y + TF]);
    // Dec 9: down a Way Down cliff the edge wanders in under the shoulder (`cliffIn`), the same curve its live side follows.
    const nx = run.prof[i + 1];
    const c = nx && Math.abs(nx[1] - y) > 60 && WAY_CLIFFS.find((q) => Math.abs(q.x - nx[0]) <= 2);
    if (!c) continue;
    const down = nx[1] > y;
    for (let k = 1; k < 40; k++) {
      const yy = down ? y + TF + ((nx[1] - y) * k) / 40 : y + TF - ((y - nx[1]) * k) / 40;
      pts.push([c.x - c.d * cliffIn(c, yy), yy]);
    }
  }
  pts.push([run.b, y1 + TF]);
  if (run.ledge) {
    // Its underside: in from each end in a curve, lumpy, a little deeper in the middle where it meets the mountain.
    run.bot = y0 + TF + LEDGE_TH;
    for (let x = run.b; x >= run.a; x -= 5) {
      const e = clamp01(Math.min(x - run.a, run.b - x) / 26);
      pts.push([x, y0 + TF + 3 + (LEDGE_TH - 3) * Math.sqrt(e) + Math.sin(x / 9 + run.a) * 2.2 * e + Math.sin(x / 23) * 3 * e]);
    }
  } else for (let y = y1 + TF + 6; y <= BOT; y += 6) pts.push([run.b + run.side(y, y1 + TF, 1), y]);
  run.pts = pts;
  // Made once so every chunk draws the same: water stains under the ledges, lichen, ferns in the cracks.
  const span = run.b - run.a;
  run.streaks = Array.from({ length: Math.round(span / 60) }, () => [run.a + r() * span, 20 + r() * 170, 3 + r() * 8, 50 + r() * 150, 0.12 + r() * 0.16]);
  run.lichen = Array.from({ length: Math.round(span / 22) }, () => [run.a + r() * span, 8 + r() * 180, r(), r()]);
  run.ferns = Array.from({ length: Math.round(span / 140) }, () => [run.a + r() * span, 30 + r() * 120, 0.7 + r() * 0.5, r() < 0.5 ? -1 : 1]);
}
// Where the ground ends at a drop or steps up a cliff (drawn live, turning with the camera).
const ENDS = endsOf(RUNS);
// The Way Down: a run that starts over a drop left of 0 (the yard over the Old Line's gap) gets its left end too; a ledge's ends stop at
// its underside.
for (const run of RUNS) if (run.a < 0 && run.a > WAY.L && !run.ledge) ENDS.push({ x: run.a, y: profY(run, run.a), bot: BOT, d: -1 });
// A cliff between two blocks with the lower block's top ledge starting right at it: its live side would stand over the ledge, so the
// cliff keeps only its painted face there. (Dec 1 to Dec 9 the Way Down's cliffs had boulder stacks and no live side; Dec 9 their side is
// back, carried round from the front.)
for (let k = ENDS.length - 1; k >= 0; k--) {
  const e = ENDS[k];
  if (e.x < 0 && e.bot < BOT && DECKS.some((d) => d.k === 'ledge' && d.x === e.x && d.y > e.y && d.y < e.bot)) ENDS.splice(k, 1);
}
for (const run of RUNS) if (run.ledge) {
  const y = run.segs[0][2];
  for (const e of ENDS) if (e.x === run.b && Math.abs(e.y - y) < 2) e.bot = run.bot;
  // A ledge going on from the ground at its own height (the brow's): one body, no faces where they meet.
  if (groundAt(run.a - 1) === y) {
    for (let k = ENDS.length - 1; k >= 0; k--) if (ENDS[k].x === run.a && Math.abs(ENDS[k].y - y) < 2) ENDS.splice(k, 1);
  } else ENDS.push({ x: run.a, y: profY(run, run.a), bot: run.bot, d: -1 });
}
// The ends over the river are drawn as the islands' natural sides (larchground.js `wetEnd`), following the front's own curve.
for (const e of ENDS) {
  const run = e.x > RIVER.x && RUNS.find((q) => q.a === e.x || q.b === e.x);
  if (run) Object.assign(e, { wet: RIVER.y, side: (y) => run.side(y, e.y + TF, e.d) });
}
// Dec 5: the Way Down's ends over its holes the same way, snow on top, going down into the dark.
for (const e of ENDS) {
  if (e.wet || e.x >= WAY.END || e.x <= WAY.L) continue;
  // Dec 9: a cliff's side, down to the floor under it, along its wandering edge.
  const c = e.bot < BOT && WAY_CLIFFS.find((q) => q.x === e.x);
  if (c) {
    Object.assign(e, { wet: e.bot + TF, snow: true, side: (y) => -e.d * cliffIn(c, y) });
    continue;
  }
  // A ledge's end too (it was a ruled box): down to its own underside.
  const run = RUNS.find((q) => (q.a === e.x || q.b === e.x) && (q.ledge ? Math.abs(q.segs[0][2] - e.y) < 2 : e.bot === BOT));
  if (run) Object.assign(e, { wet: run.ledge ? e.bot : BOT - 6, snow: true, round: !run.ledge, side: (y) => run.side(y, e.y + TF, e.d) });
}
// Something stands there (a house, a prop, a tree, a flag, the Long Stair): the top's big stones and mounds keep off it. Built on first use
// (PROP_W and LAYOUT come later in this file).
let BUSY = null;
function busy(x, w) {
  BUSY ??= [
    ...LAYOUT.map((L) => [L.x0 - 8, L.x1 + 8]),
    ...PROPS.map(([k, px]) => {
      const f = px + (PROP_FOOT[k] ?? 0);
      const pw = (PROP_W[k] ?? 26) * 0.75;
      return [f - pw, f + pw];
    }),
    ...TREES.map(([, tx, s]) => [tx - 24 * s, tx + 24 * s]),
    ...FLAGS.map(([fx]) => [fx - 18, fx + 18]),
    ...DECKS.map((d) => [d.x - 12, d.x + d.w + 12]),
    [STAIR_X[0] - 10, STAIR_X[1] + 10],
    [GANGWAY[0] - 10, GANGWAY[1] + 10],
  ];
  return BUSY.some(([p, q]) => x + w > p && x - w < q);
}
export function fern(g, x, y, s, d) {
  g.strokeStyle = '#2c4a22';
  g.lineWidth = 0.9;
  for (let k = 0; k < 5; k++) {
    const a = -PI / 2 + d * (0.3 + k * 0.22);
    const len = (14 - k * 1.6) * s;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len * 0.8 + k * 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo((x + ex) / 2, Math.min(y, ey) - 3 * s, ex, ey);
    g.stroke();
    for (let q = 1; q < 5; q++) {
      const u = q / 5;
      const lx = mix(x, ex, u);
      const ly = mix(y, ey, u) - Math.sin(u * PI) * 3 * s;
      ell(g, q % 2 ? '#3f6a2c' : '#5a8a3a', lx, ly, 2.4 * s * (1 - u * 0.5), 1 * s, a + 0.6);
    }
  }
}
// ---------- The range's islands in the river (Nov 23, later, Adrian: water under the range like Ken's Rise, isolated islands, natural,
// lots of variety; the shapes, colours and numbers mine, unseen) ----------
// On the face itself (clipped to it): wet and dark over the water with a green scum line and a pale tide mark, lichen in rust and sulphur
// rosettes, moss in the hollows, drip stains.
function wetFace(g, run, xa, xb) {
  const Y = RIVER.y;
  const a = Math.max(xa, run.a > RIVER.x ? run.a - 40 : RIVER.x - 60);
  if (xb <= a) return;
  g.fillStyle = vgrad(g, Y - 34, Y + 4, [[0, 'rgba(8,14,18,0)'], [0.5, 'rgba(8,16,20,.32)'], [1, 'rgba(6,12,16,.66)']]);
  g.fillRect(a - 20, Y - 34, xb - a + 40, 38);
  g.fillStyle = 'rgba(226,220,196,.13)';
  g.fillRect(a - 20, Y - 27, xb - a + 40, 1.6);
  for (let x = Math.floor(a / 5) * 5; x < xb + 10; x += 5) {
    const h = hash(x, 31);
    ell(g, h < 0.5 ? 'rgba(62,92,50,.6)' : 'rgba(96,120,58,.45)', x, Y - 11 - h * 6, 3 + h * 4, 1.3 + h * 1.2);
  }
  for (let x = Math.floor(a / 9) * 9; x < xb + 20; x += 9) {
    const h = hash(x, 32);
    if (h > 0.55) continue;
    const top = (groundAt(x) ?? run.top) + earthFoot(x) + 6;
    const y = top + hash(x, 33) * Math.max(10, Y - top - 40);
    if (h < 0.12) {
      // A lichen rosette: rust or sulphur, a paler rim.
      const c = hash(x, 34) < 0.5 ? '196,120,52' : '200,190,84';
      ell(g, `rgba(${c},.55)`, x, y, 3 + hash(x, 35) * 5, 2 + hash(x, 36) * 3);
      ell(g, `rgba(${c},.3)`, x + 1.5, y - 0.8, 5 + hash(x, 35) * 6, 3 + hash(x, 36) * 3);
    } else if (h < 0.34) ell(g, 'rgba(64,94,46,.5)', x, y, 5 + hash(x, 37) * 10, 2 + hash(x, 38) * 3);
    else {
      g.fillStyle = vgrad(g, y, y + 40, [[0, 'rgba(10,10,16,.3)'], [1, 'rgba(10,10,16,0)']]);
      g.fillRect(x - 1.5, y, 3 + hash(x, 39) * 3, 40);
    }
  }
}
// Off the face (made once a run, so every chunk draws the same): boulders round its foot in the water, roots and ivy over the lip,
// ferns and tufts in the cracks, now and then a rowan leaning out of the side with its berries, driftwood caught at a foot.
function wetItems(run) {
  if (run.wet) return run.wet;
  const r = seeded(run.a * 17 + 3);
  const Y = RIVER.y;
  const out = [];
  const a = Math.max(run.a, RIVER.x - 20);
  const b = run.b;
  const ends = [];
  if (run.a > RIVER.x) ends.push([run.a, -1]);
  ends.push([run.b, 1]);
  const topAtEnd = (ex, o) => (groundAt(ex - o) ?? run.top) + TF;
  for (const [ex, o] of ends) {
    const foot = ex + run.side(Y, topAtEnd(ex, o), o);
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) out.push(['rock', foot + o * (r() * 26 - 8) - o * k * 12, Y + 2 + r() * 4, 14 + r() * 24, 7 + r() * 12, r(), Math.floor(r() * 1e6)]);
    if (r() < 0.7) out.push(['rowan', ex - o * (6 + r() * 10), topAtEnd(ex, o) + 26 + r() * 24, o, Math.floor(r() * 1e6)]);
  }
  for (let x = a + 24; x < b - 24; x += 26 + r() * 40) if (r() < 0.45) out.push(['rock', x, Y + 3 + r() * 3, 10 + r() * 16, 5 + r() * 7, r(), Math.floor(r() * 1e6)]);
  for (let x = a + 4; x < b - 4; x += 10 + r() * 22) {
    const k = r();
    const len = 8 + r() * 40;
    const seed = Math.floor(r() * 1e6);
    if (k < 0.35) out.push(['ivy', x, len, seed]);
    else if (k < 0.65) out.push(['root', x, len * 0.7, seed]);
  }
  const inA = run.a > RIVER.x ? run.a + 34 : a + 30;
  for (let k = 0; k < (b - a) / 40; k++) {
    const x = inA + r() * Math.max(1, b - 34 - inA);
    out.push(['fern', x, 14 + r() * 50, 0.6 + r() * 0.5, r() < 0.5 ? -1 : 1]);
  }
  if (ends.length && r() < 0.5) {
    const [ex, o] = ends[Math.floor(r() * ends.length)];
    out.push(['drift', ex + run.side(Y, topAtEnd(ex, o), o) + o * 6, o, Math.floor(r() * 1e6)]);
  }
  return (run.wet = out);
}
// A rowan grown out of a crack in the side, leaning out over the water (o its way): a crooked trunk, feathery leaf clumps, red berries.
// Ken's Rise grows them on its crags too (kenrise.js).
export function rowan(g, x, y, o, seed) {
  const r = seeded(seed);
  const tx = x + o * (18 + r() * 10);
  const ty = y - 26 - r() * 10;
  const trunk = [[x, y], [x + o * 6, y - 8], [tx - o * 6, ty + 8], [tx, ty]];
  seg(g, INK, 4, trunk);
  seg(g, '#5e4a3a', 2.6, trunk);
  seg(g, 'rgba(255,226,190,.35)', 0.8, trunk.map(([px, py]) => [px, py - 1]));
  for (let k = 0; k < 7; k++) {
    const cx = tx + (r() - 0.5) * 26 + o * 4;
    const cy = ty + (r() - 0.6) * 16;
    ell(g, '#2f4a26', cx, cy + 1.5, 7 + r() * 4, 4 + r() * 2);
    ell(g, k % 2 ? '#4f7a34' : '#5f8a3a', cx, cy, 6 + r() * 3, 3.4 + r() * 1.6);
    ell(g, 'rgba(200,220,140,.35)', cx + 2, cy - 1.4, 3, 1.2);
  }
  for (let k = 0; k < 9; k++) ell(g, k % 3 ? '#c8322a' : '#e0502e', tx + (r() - 0.5) * 22, ty + 4 + r() * 8, 1.3, 1.3);
}
// Where the last island meets the water, in Larchfall's numbers (kenrise.js foams it on the Rise).
export const lastFoot = () => feetOf(RUNS[RUNS.length - 1]).at(-1);
function wetDress(g, run, xa, xb) {
  const Y = RIVER.y;
  for (const it of wetItems(run)) {
    const x = it[1];
    if (x < xa - 80 || x > xb + 80) continue;
    const lip = (groundAt(x) ?? groundAt(x - 4) ?? groundAt(x + 4) ?? run.top) + earthFoot(x) - 2;
    if (it[0] === 'rock') {
      boulder(g, x, it[2], it[3], it[4], it[5], it[6], it[5] < 0.6 ? 'moss' : null);
      // Wet at its waterline.
      ell(g, 'rgba(8,14,18,.35)', x, it[2] - 1.5, it[3] * 0.48, 2.4);
    } else if (it[0] === 'ivy') ivy(g, x, lip, it[2], seeded(it[3]));
    else if (it[0] === 'root') {
      const r = seeded(it[3]);
      const sw = (r() - 0.5) * 8;
      const pts = [[x, lip], [x + sw * 0.4, lip + it[2] * 0.4], [x + sw, lip + it[2] * 0.75], [x + sw * 1.3, lip + it[2]]];
      seg(g, '#3a2818', 1.6, pts);
      seg(g, 'rgba(150,112,72,.6)', 0.6, pts.map(([px, py]) => [px + 0.5, py]));
      seg(g, '#3a2818', 0.8, [pts[1], [pts[1][0] - sw * 0.6 - 3, pts[1][1] + it[2] * 0.3]]);
    } else if (it[0] === 'fern') fern(g, x, lip + it[2], it[3], it[4]);
    else if (it[0] === 'rowan') rowan(g, x, it[2], it[3], it[4]);
    else if (it[0] === 'drift') {
      // A bleached branch caught against the foot, half in the water.
      const o = it[2];
      const x0 = Math.min(x, x + o * 64);
      logH(g, x0, x0 + 64, Y - 2, 3.4, seeded(it[3]));
      g.fillStyle = 'rgba(220,214,196,.25)';
      g.fillRect(x0, Y - 5, 64, 1.2);
    }
  }
}
function runRock(g, run, a, b) {
  const xa = Math.max(run.a - 12, a);
  const xb = Math.min(run.b + 12, b);
  if (xb <= xa) return;
  g.save();
  path(g, run.pts);
  g.fillStyle = ROCK;
  g.fill();
  g.clip();
  if (xa < WAY_JOIN[1]) wayRock(g, xa, Math.min(xb, WAY_JOIN[1]), run.top + TF - 8, BOT + 4);
  if (xb > WAY_JOIN[1]) rockFace(g, run, Math.max(xa, WAY_JOIN[1]), xb, run.top + TF);
  if (xa < WAY_JOIN[1] && xb > WAY_JOIN[0]) wayRockFade(g, run, run.top + TF - 8, BOT + 4);
  for (const [x, dy, w, len, al] of run.streaks) {
    if (x < xa - 10 || x > xb + 10) continue;
    const y = (groundAt(x) ?? run.top) + TF + dy;
    g.fillStyle = vgrad(g, y, y + len, [[0, `rgba(14,12,18,${(al * 0.6).toFixed(2)})`], [1, 'rgba(14,12,18,0)']]);
    // Dec 6: a stain that wanders and narrows as it runs (a plain rectangle read as a ruled stripe down the rock).
    const L = [];
    const R = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      const cx = x + Math.sin(u * 4 + x * 0.37) * w * 0.35;
      const hw = (w / 2) * (1 - 0.6 * u);
      L.push([cx - hw, y + u * len]);
      R.push([cx + hw, y + u * len]);
    }
    path(g, [...L, ...R.reverse()]);
    g.fill();
  }
  // A few big patches of moss where water runs, instead of speckle.
  for (const [x, dy, k] of run.lichen) {
    if (k > 0.12 || x < xa - 20 || x > xb + 20) continue;
    ell(g, 'rgba(70,96,52,.38)', x, (groundAt(x) ?? run.top) + TF + dy, 10 + k * 60, 4 + k * 20);
  }
  // Shade under the lip (the turf hangs over it), following the ground's curve.
  const P = run.prof.filter(([x]) => x >= xa - 4 && x <= xb + 4);
  // Nov 23: from the earth's foot down (it used to start at the top and hide behind the earth).
  for (const [d, al] of [[28, 0.16], [17, 0.18], [8, 0.26]]) ribbon(g, P, TF, (x) => earthFoot(x) + d, `rgba(8,6,14,${al})`);
  for (const [x, dy, s, d] of run.ferns) if (x > xa && x < xb && s > 0.95) fern(g, x, (groundAt(x) ?? run.top) + TF + dy, s, d);
  if (run.a > RIVER.x) wetFace(g, run, xa, xb);
  // Dec 9 (Area 9's, mossart.js `bakePiece`): a soft bevel down each free corner over a Way Down hole, so the front turns into its side:
  // dark on the left, warm on the right.
  // Strokes along the wandering edge itself (clipped to the face, so only their inner half shows).
  if (!run.ledge) for (const [free, x, o, yc] of [[run.roundA, run.a, -1, run.segs[0][2]], [run.roundB, run.b, 1, run.segs[run.segs.length - 1][3]]]) {
    if (!free || x < xa - 40 || x > xb + 40) continue;
    const E = [];
    for (let y = yc + TF + 3; y <= BOT; y += 6) E.push([x + run.side(y, yc + TF, o), y]);
    g.lineJoin = 'round';
    for (const [w, al] of [[30, 0.09], [16, 0.1], [7, 0.12]]) seg(g, o < 0 ? `rgba(6,8,14,${al * 1.2})` : `rgba(255,230,184,${al * 0.7})`, w, E);
  }
  g.restore();
  if (run.b > RIVER.x) wetDress(g, run, xa, xb);
  // The faces: lit when they look right (toward the sun), a dark edge when they look left.
  const segs = run.segs;
  for (let k = 0; k + 1 < segs.length; k++) {
    const s = [segs[k][0], segs[k][1], segs[k][3]];
    const n = segs[k + 1];
    if (s[1] < xa || s[1] > xb || Math.abs(s[2] - n[2]) <= 60 || s[1] < WAY.END) continue;
    if (s[2] < n[2]) seg(g, 'rgba(255,212,168,.5)', 1.4, [[s[1] - 0.8, s[2] + TF + 3], [s[1] - 0.8, n[2] + TF]]);
    else seg(g, 'rgba(6,5,12,.6)', 1.6, [[n[0] + 0.8, n[2] + TF + 3], [n[0] + 0.8, s[2] + TF]]);
  }
  const yr = segs[segs.length - 1][3] + TF;
  if (!run.ledge && run.b > xa && run.b < xb + 10) {
    const edge = [];
    for (let y = yr; y <= yr + 110; y += 6) edge.push([run.b - 1 + run.side(y, yr, 1), y]);
    seg(g, 'rgba(255,212,168,.45)', 1.5, edge);
  }
}
// A band between two offsets under a profile (P: [[x, y]...]); off0/off1 numbers or functions of x.
export function ribbon(g, P, off0, off1, fill) {
  const o = (f, x) => (typeof f === 'function' ? f(x) : f);
  // Dec 9, later: one piece per side of a cliff (a profile steps more than 60 there): one band through the step closed on itself and its
  // zero-wide sliver drew a hairline down the whole cliff.
  g.beginPath();
  for (let s0 = 0; s0 < P.length; ) {
    let s1 = s0 + 1;
    while (s1 < P.length && Math.abs(P[s1][1] - P[s1 - 1][1]) <= 60) s1++;
    for (let i = s0; i < s1; i++) (i > s0 ? g.lineTo : g.moveTo).call(g, P[i][0], P[i][1] + o(off0, P[i][0]));
    for (let i = s1 - 1; i >= s0; i--) g.lineTo(P[i][0], P[i][1] + o(off1, P[i][0]));
    g.closePath();
    s0 = s1;
  }
  g.fillStyle = fill;
  g.fill();
}
export function ivy(g, x, y, len, r) {
  const pts = [];
  for (let k = 0; k <= len; k += 6) pts.push([x + Math.sin(k / 9 + x) * 3 + (r() - 0.5) * 2, y + k]);
  seg(g, 'rgba(40,52,26,.9)', 1, pts);
  for (const [px, py] of pts) {
    if (r() < 0.25) continue;
    const s = 1 + r() * 0.8;
    const side = r() < 0.5 ? -1 : 1;
    ell(g, '#2f5424', px + side * 2.4, py + 1, 2.8 * s, 2 * s, side * 0.6);
    ell(g, '#4f7e34', px + side * 2.2, py + 0.4, 1.8 * s, 1.2 * s, side * 0.6);
  }
}
// Nov 30 (Adrian: the village showed through the gap behind the mill wheel): the wheel pit's back wall, dry stone in the shade, from the
// lower floor's edge up a rough slope to under the bench's culvert. Painted before the rock so both faces lap over its sides.
function wheelPit(g) {
  const r = seeded(2937);
  const top = [[2878, 402], [2884, 372], [2893, 344], [2904, 322]];
  for (let x = 2918; x < 2996; x += 13 + r() * 6) top.push([x, 316 - (x - 2904) * 0.22 + (r() - 0.5) * 7]);
  top.push([2998, 290]);
  g.save();
  g.beginPath();
  g.moveTo(2878, 500);
  for (const [x, y] of top) g.lineTo(x, y);
  g.lineTo(2998, 500);
  g.closePath();
  g.clip();
  masonry(g, 2870, 280, 132, 220, r, { tone: 78, mortar: '#121114', moss: 0.12 });
  g.restore();
  // Capstones along its edge, so it ends in whole stones, not a cut.
  for (let k = 0; k < top.length - 1; k++) {
    const [x0, y0] = top[k];
    const [x1, y1] = top[k + 1];
    const w = Math.max(10, Math.hypot(x1 - x0, y1 - y0) + 3);
    drawStone(g, (x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - 5, w, 9 + r() * 3, [96 + r() * 10, 92 + r() * 6, 84], r);
    if (r() < 0.5) ell(g, 'rgba(84,112,52,.85)', (x0 + x1) / 2, (y0 + y1) / 2 - 4, 4 + r() * 4, 1.6);
  }
}
// Where the leat comes out under the bench: a stone culvert mouth in its left face, the water spouting from it (live, millWater).
function culvert(g) {
  const r = seeded(2991);
  const x = 2990;
  const y = 232;
  g.fillStyle = '#05070a';
  g.beginPath();
  g.ellipse(x, y, 5, 9, 0, PI / 2, PI * 1.5);
  g.fill();
  for (let k = 0; k < 7; k++) {
    const a = PI / 2 + (PI * k) / 6;
    drawStone(g, x + Math.cos(a) * 10 - 3.5, y + Math.sin(a) * 13 - 3, 7, 6, [118, 116, 110], r);
  }
  g.fillStyle = 'rgba(60,110,90,.6)';
  g.fillRect(x - 6, y + 8, 6, 30);
}
// The mill's gangway (Nov 21, later, Adrian: a slope that takes you up, for the bridge; the stone arch gone): one long timber ramp from
// the mill's door up over the race to the bench. A stringer under it, plank deck with cleats, posts to the ground or into the race braced
// between, a rope rail on short stanchions along its near side.
function gangway(g) {
  const [x0, x1, y0, y1] = GANGWAY;
  const yAt = (x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  const posts = [];
  for (let x = x0 + 46; x < x1 - 10; x += 62) posts.push(x);
  for (const [i, x] of posts.entries()) {
    const foot = x < 2880 ? 398 : LF_LAVA + 16;
    logV(g, x - 3.5, yAt(x) + 4, foot, 7);
    const n = posts[i + 1];
    if (n) beam(g, x + 2, yAt(x) + 14, n - 2, Math.min(n < 2880 ? 392 : LF_LAVA, yAt(n) + 70), 3.2, OAK);
  }
  boards(g, x0, y0, x1, y1);
  // The rope rail.
  const tops = [];
  for (let x = x0 + 16; x < x1; x += 62) {
    plank(g, x - 1.5, yAt(x) - 24, 3, 24, WOOD, true);
    tops.push([x, yAt(x) - 23]);
  }
  g.strokeStyle = '#9a845e';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(tops[0][0], tops[0][1]);
  for (let i = 1; i < tops.length; i++) g.quadraticCurveTo((tops[i - 1][0] + tops[i][0]) / 2, (tops[i - 1][1] + tops[i][1]) / 2 + 5, tops[i][0], tops[i][1]);
  g.stroke();
}
// A walk of planks from x0, y0 to x1, y1 on a stringer, the joints dark, cleats across a slope so boots don't slip, its edge in the sun.
function boards(g, x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  g.save();
  g.translate(x0, y0);
  g.rotate(Math.atan2(y1 - y0, x1 - x0));
  plank(g, -4, 3, len + 8, 9, OAK);
  plank(g, -4, -1, len + 8, 5, '#7a5838');
  for (let d = 4; d < len; d += 9) {
    g.fillStyle = 'rgba(20,12,6,.45)';
    g.fillRect(d, -1, 0.8, 5);
  }
  if (y0 !== y1) for (let d = 10; d < len - 4; d += 22) plank(g, d, -3, 3.2, 2.4, '#5e4228');
  g.fillStyle = 'rgba(255,226,190,.45)';
  g.fillRect(-4, -1.2, len + 8, 1);
  g.restore();
}
// A rail along a walk: posts and a top beam the walk's slope, `y` the walk's line.
function walkRail(g, x0, y0, x1, y1, gap = 58) {
  const yAt = (x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  const n = Math.max(1, Math.round((x1 - x0 - 12) / gap));
  for (let i = 0; i <= n; i++) {
    const x = x0 + 6 + ((x1 - x0 - 12) * i) / n;
    plank(g, x - 1.8, yAt(x) - 24, 3.6, 24, WOOD, true);
  }
  beam(g, x0 + 4, yAt(x0 + 4) - 24, x1 - 4, yAt(x1 - 4) - 24, 3.6, WOOD);
  beam(g, x0 + 4, yAt(x0 + 4) - 12, x1 - 4, yAt(x1 - 4) - 12, 2, '#6a4a30');
}
function caveMouth(g) {
  // A ragged hollow in the rock behind the fall: broken all round, rock behind rock going back into the dark, teeth from its roof,
  // boulders round its mouth, wet stones on its floor, moss at its lip. (Nov 29: its flat black shape and straight sides went.)
  const { x, top, y, w } = CAVE;
  const r = seeded(5151);
  const arch = (in_, drop) => {
    const pts = [[x - 4 + in_, y + 2]];
    for (let k = 1; k <= 3; k++) pts.push([x - 4 + in_ + (r() - 0.35) * 12, y - (k * (y - top - 30 - drop)) / 3.4]);
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      pts.push([x - 4 + in_ + u * (w + 10 - in_ * 2), top + 24 + drop - Math.sin(u * PI) * 30 + (r() - 0.5) * 11]);
    }
    for (let k = 3; k >= 1; k--) pts.push([x + w + 6 - in_ + (r() - 0.65) * 12, y - (k * (y - top - 30 - drop)) / 3.4]);
    pts.push([x + w + 6 - in_, y + 2]);
    return pts;
  };
  const rim = arch(0, 0);
  shape(g, rim, '#282a36');
  g.save();
  path(g, rim);
  g.clip();
  shape(g, arch(10, 9), '#1a1b26');
  shape(g, arch(22, 19), '#101119');
  shape(g, arch(34, 30), '#07080c');
  for (let k = 0; k < 9; k++) {
    const tx = x + 4 + k * 11 + r() * 6;
    const ty = top + 2 + r() * 8 + Math.abs(k - 4) * 2;
    shape(g, [[tx - 3 - r() * 2, ty - 8], [tx + 3 + r() * 2, ty - 8], [tx + (r() - 0.5) * 2, ty + 5 + r() * 9]], '#30323e');
  }
  for (let k = 0; k < 5; k++) seg(g, 'rgba(140,180,210,.18)', 1, [[x + 12 + k * 19 + r() * 6, top + 18 + r() * 14], [x + 13 + k * 19 + r() * 6, top + 34 + r() * 20]]);
  g.restore();
  seg(g, 'rgba(150,190,220,.32)', 1.2, rim.slice(4, -4));
  for (let k = 3; k < rim.length - 3; k += 2) {
    const [px, py] = rim[k];
    const sz = 9 + r() * 10;
    drawStone(g, px - sz / 2, py - sz * 0.45, sz, sz * (0.55 + r() * 0.3), [66 + r() * 16, 66 + r() * 16, 78 + r() * 14], r);
  }
  for (let k = 0; k < 6; k++) drawStone(g, x + 2 + k * 16 + r() * 4, y - 5 - r() * 5, 11 + r() * 7, 7 + r() * 4, [70 + k * 4, 72 + k * 4, 80 + k * 4], r);
  g.fillStyle = '#4a4c54';
  g.fillRect(x, y, w, 4);
  for (let k = 0; k < 9; k++) ell(g, k % 2 ? '#3f6a2c' : '#5a8a3a', x + r() * w, top + r() * 12, 4 + r() * 4, 1.8 + r());
}

// ---------- Trees ----------
function tree(g, [k, x, s], y = groundAt(x) ?? 420) {
  const r = seeded(Math.round(x * 13 + 5));
  // The Way Down's pines are the new bough spruce (Dec 5, Adrian: the tiered ones looked cheap there); the village keeps its own.
  // Dec 6 (Adrian: the sizes bad): smaller there, three to four of you, not six.
  if (k === 'pine' && x < WAY.END) wildSpruce(g, x, y, 128 * s, r, snowAt(x), { broken: s > 1.25 && r() < 0.3 });
  else if (k === 'larch' && x < WAY.END) larchTree(g, x, y, s * 0.78, r, snowAt(x));
  else if (k === 'pine') spruce(g, x, y, s, r, snowAt(x));
  else if (k === 'larch') larchTree(g, x, y, s, r, snowAt(x));
  else if (k === 'birch') birch(g, x, y, s, r);
  else broadleaf(g, x, y, s, r);
}
// A spruce in drooping tiers: each tier casts on the one below, its sun side lighter, needles along its edges, snow on top near the start.
export function spruce(g, x, y, s, r, sn, pal = ['#1b3530', '#2b4c3e', 'rgba(255,196,140,.45)', 1]) {
  const h = 150 * s;
  shape(g, [[x - 4 * s, y + 3], [x - 1.6, y - h * 0.5], [x + 1.6, y - h * 0.5], [x + 4 * s, y + 3]], '#3a2a1e', LINE, 0.8);
  seg(g, 'rgba(255,214,170,.3)', 1, [[x + 3 * s, y], [x + 1.4, y - h * 0.3]]);
  const tiers = 8 + Math.round(s * 2);
  for (let t = 0; t < tiers; t++) {
    const u = t / tiers;
    const ty = y - h * 0.12 - h * 0.83 * u;
    const th = (h * 0.86) / tiers;
    const hw = (h * 0.31 * (1 - u) ** 0.85 + 2.5) * pal[3];
    const lx = x - hw * (0.9 + r() * 0.2);
    const rx = x + hw * (0.9 + r() * 0.2);
    const apex = [x + (r() - 0.5) * 2, ty - th * 1.5];
    const n = 4 + Math.round(hw / 6);
    const lower = [];
    for (let q = 0; q <= n; q++) {
      const droop = q === 0 || q === n ? th * 0.48 : (q % 2 ? th * 0.08 : th * 0.32) + r() * th * 0.14;
      lower.push([mix(lx, rx, q / n), ty + droop]);
    }
    const pts = [apex, [mix(apex[0], lx, 0.55) - 2, mix(apex[1], ty, 0.6)], ...lower, [mix(apex[0], rx, 0.55) + 2, mix(apex[1], ty, 0.6)]];
    shape(g, pts.map(([px, py]) => [px - 1, py + 4]), 'rgba(4,12,14,.38)');
    shape(g, pts, pal[0]);
    g.save();
    path(g, pts);
    g.clip();
    shape(g, [[apex[0] - 1, apex[1] - 2], [rx + 6, ty - 4], [rx + 6, ty + th], [x + hw * 0.1, ty + th]], pal[1]);
    g.strokeStyle = 'rgba(6,18,18,.75)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let q = 0; q < hw / 1.4; q++) {
      const xx = lx + r() * (rx - lx);
      const yy = ty + th * (0.02 + r() * 0.3);
      g.moveTo(xx, yy - 3);
      g.lineTo(xx + (r() - 0.5) * 2, yy + 2.5);
    }
    g.stroke();
    g.strokeStyle = 'rgba(140,176,120,.35)';
    g.beginPath();
    for (let q = 0; q < hw / 2.5; q++) {
      const xx = x + r() * (rx - x);
      const yy = ty - th * r() * 0.9;
      g.moveTo(xx, yy);
      g.lineTo(xx + 2, yy - 2);
    }
    g.stroke();
    g.restore();
    seg(g, pal[2], 1, [[apex[0] + 1, apex[1] + 2], [pts[pts.length - 1][0], pts[pts.length - 1][1]], [rx - 1, ty + th * 0.3]]);
    if (sn > 0.02) {
      shape(g, [[apex[0], apex[1] - 0.5], [pts[pts.length - 1][0] + 1, pts[pts.length - 1][1] - 0.5], [rx, ty + th * 0.36], [rx - hw * 0.25, ty + th * 0.2], [x, ty - th * 0.9]], `rgba(255,242,230,${(0.95 * sn).toFixed(2)})`);
      shape(g, [[apex[0], apex[1] - 0.5], [pts[1][0] - 1, pts[1][1] - 0.5], [lx, ty + th * 0.36], [lx + hw * 0.25, ty + th * 0.2], [x, ty - th * 0.9]], `rgba(196,208,234,${(0.95 * sn).toFixed(2)})`);
    }
  }
}
// A larch (Dec 5, Adrian: the old one was a spruce's tiers in gold and looked cheap): a straight trunk seen to the top through airy
// branches that sweep out and droop at the tips, needles in soft tufts along them; gold, amber or green-gold, some near bare in snow.
const LARCH_PAL = [
  ['#6a5420', '#9c7e30', '#cfae58'],
  ['#684424', '#98682e', '#c88e4a'],
  ['#50542a', '#7c7e36', '#aaa450'],
];
export function larchTree(g, x, y, s, r, sn = 0) {
  const h = 165 * s;
  const hw = h * (0.2 + r() * 0.06);
  const [dark, mid, lit] = LARCH_PAL[Math.floor(r() * 3)];
  const full = sn > 0.4 && r() < 0.35 ? 0.3 : 0.85 + r() * 0.15;
  const bend = (r() - 0.5) * 6 * s;
  const tw = Math.max(1.6, 4.4 * s);
  const tx = (u) => x + bend * u * u;
  shape(g, [[x - tw * 1.5, y + 3], [x - tw, y - h * 0.1], [tx(1) - 0.6, y - h], [tx(1) + 0.6, y - h], [x + tw, y - h * 0.1], [x + tw * 1.5, y + 3]], '#3e2c1e', LINE, 0.7);
  seg(g, 'rgba(255,214,170,.32)', 1, [[x + tw * 0.9, y], [tx(0.6) + tw * 0.35, y - h * 0.6]]);
  const n = 12 + Math.round(s * 5);
  const tufts = [];
  for (let k = 0; k < n; k++) {
    const u = 0.16 + 0.8 * ((k + r() * 0.6) / n);
    const ax = tx(u);
    const ay = y - h * u;
    const side = k % 2 ? 1 : -1;
    const L = hw * (1 - u) ** 0.8 * (0.65 + r() * 0.55) + 5 * s;
    const ex = ax + side * L;
    const ey = ay + L * (0.18 + r() * 0.16);
    const cx = ax + side * L * 0.5;
    const cy = ay - L * (0.22 + r() * 0.1);
    g.strokeStyle = '#3a2a1c';
    g.lineWidth = Math.max(0.6, 1.3 * s * (1 - u * 0.6));
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo(cx, cy, ex, ey);
    g.stroke();
    if (sn > 0.05) seg(g, `rgba(240,244,250,${(0.85 * sn).toFixed(2)})`, Math.max(0.8, 1.6 * s), [[ax, ay - 1], [mix(ax, cx, 0.6), mix(ay, cy, 0.6) - 1], [mix(cx, ex, 0.3), mix(cy, ey, 0.3) - 1]]);
    // Hanging twigs off the branch, the needles on them in small brushes (Dec 5: one row of big tufts read as stacked plates).
    const m = Math.round((4 + L / 3.2) * full);
    const ts = Math.max(0.55, s);
    for (let q = 0; q < m; q++) {
      const t = 0.2 + 0.8 * ((q + r() * 0.8) / Math.max(1, m));
      const px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * ey;
      const hang = (2 + r() * 9) * ts * (0.4 + t * 0.6);
      if (r() < 0.5) seg(g, 'rgba(58,42,28,.8)', 0.5, [[px, py], [px + side * hang * 0.2, py + hang]]);
      tufts.push([px + side * hang * 0.2 * r(), py + hang * r(), (1.5 + r() * 1.3) * ts, side, r()]);
      if (r() < 0.45) tufts.push([px + (r() - 0.5) * 3 * ts, py - r() * 2 * ts, (1.3 + r()) * ts, side, r()]);
    }
  }
  // Brushes after every branch, so the near ones sit over the far branches: shade under, the brush, its sun side, needles hanging.
  for (const [px, py, rr] of tufts) ell(g, dark, px - 0.5, py + rr * 0.5, rr * 1.15, rr * 0.8);
  for (const [px, py, rr, side, v] of tufts) {
    ell(g, v < 0.55 ? mid : dark, px, py, rr, rr * 0.75);
    if (side > 0 ? v > 0.25 : v > 0.75) ell(g, lit, px + rr * 0.3, py - rr * 0.3, rr * 0.5, rr * 0.38);
    g.strokeStyle = side > 0 && v > 0.4 ? lit : mid;
    g.lineWidth = 0.5;
    g.beginPath();
    for (const dx of [-0.6, 0, 0.6]) {
      g.moveTo(px + dx * rr, py);
      g.lineTo(px + dx * rr * 1.3, py + rr * (1.2 + v));
    }
    g.stroke();
    if (sn > 0.3 && v < 0.12) ell(g, '#eef2f7', px, py - rr * 0.5, rr * 0.6, rr * 0.28);
  }
  seg(g, '#3a2a1c', 0.9, [[tx(0.96), y - h * 0.96], [tx(1), y - h - 4 * s]]);
}

// The Way Down's wood (Dec 5, Adrian: the small trees looked cheap; bigger, more kinds, more natural): spruce from single boughs,
// each tree its own width, lean and gaps, snow lying on some boughs, not every tier; thin firs; dead snags; bare birches.
const SPRUCE_NEAR = ['#132826', '#1c3832', '#284a40', 'rgba(255,206,150,.26)'];
const SPRUCE_FAR = ['#24384a', '#2e4652', '#3a565c', 'rgba(255,200,150,.16)'];
// One bough from the trunk at (ax, ay) to its tip (tx, ty), t thick: a drooping spray, its underside in hanging teeth.
function spray(g, ax, ay, tx, ty, t, r, col, edge, snow, lit) {
  const at = (n, d) => [mix(ax, tx, n), mix(ay, ty, n) + d];
  const top = (n) => -t * (1 - n) ** 0.6;
  const pts = [at(0, top(0)), at(0.4, top(0.4)), at(0.75, top(0.75)), [tx, ty], at(0.86, t * (0.5 + r() * 0.4)), at(0.72, t * 0.3), at(0.6, t * (0.9 + r() * 0.6)), at(0.45, t * 0.5), at(0.3, t * (1.2 + r() * 0.6)), at(0.15, t * 0.6), at(0, t * 0.8)];
  shape(g, pts.map(([px, py]) => [px - 0.5, py + t * 0.6]), 'rgba(4,12,14,.3)');
  shape(g, pts, col);
  if (edge) seg(g, edge, 0.8, [pts[1], pts[2], pts[3]]);
  if (!snow) return;
  const a = 0.08 + r() * 0.2;
  const b = Math.min(0.92, a + 0.35 + r() * 0.4);
  const hi = 0.6 + t * 0.55;
  const up = [];
  const dn = [];
  for (let k = 0; k <= 6; k++) {
    const n = mix(a, b, k / 6);
    const [px, py] = at(n, top(n));
    up.push([px, py - hi * Math.sin((PI * k) / 6) - 0.3]);
    dn.unshift([px, py + t * 0.3]);
  }
  shape(g, [...up, ...dn], lit ? '#e8edf4' : '#b4c2da');
}
export function wildSpruce(g, x, y, h, r, sn = 0, o = {}) {
  const pal = o.pal ?? SPRUCE_NEAR;
  const hw = h * (o.thin ? 0.16 : 0.26) * (0.85 + r() * 0.3);
  const lean = (r() - 0.5) * 0.5;
  const top = o.broken ? 0.76 + r() * 0.1 : 1;
  const tw = Math.max(1.8, h * 0.028);
  shape(g, [[x - tw * 1.7, y + 3], [x - tw, y - h * 0.08], [x - 0.7, y - h * top], [x + 0.7, y - h * top], [x + tw, y - h * 0.08], [x + tw * 1.7, y + 3]], '#30221a');
  seg(g, 'rgba(255,214,170,.28)', 1, [[x + tw * 1.1, y], [x + tw * 0.4, y - h * 0.3]]);
  if (o.broken) {
    // Snapped: a bare grey spike over the last live boughs, splintered.
    shape(g, [[x - 1.6, y - h * top], [x - 1.2, y - h * (top + 0.08)], [x - 0.2, y - h * (top + 0.05)], [x + 0.5, y - h * (top + 0.11)], [x + 1.6, y - h * top]], '#8a8078', LINE, 0.6);
  }
  const N = Math.max(8, Math.round(h / 6.5));
  const u0 = (o.thin ? 0.14 : 0.07) + r() * 0.06;
  for (let k = 0; k < N; k++) {
    const u = u0 + (top - u0 - 0.03) * (k / (N - 1));
    const by = y - h * u;
    const w0 = hw * ((top - u) / (top - u0)) ** 0.85 + 3;
    const t = 1.4 + w0 * 0.1;
    for (const side of [-1, 1]) {
      if (u < 0.72 && r() < (o.thin ? 0.24 : 0.09)) continue;
      const w = w0 * (1 + side * lean) * (0.7 + r() * 0.45);
      const lit = side > 0;
      const col = lit ? (r() < 0.45 ? pal[2] : pal[1]) : r() < 0.3 ? pal[1] : pal[0];
      spray(g, x + side * 0.5, by - r() * 2, x + side * w, by + w * (0.16 + r() * 0.2), t, r, col, lit ? pal[3] : null, sn > 0.05 && r() < 0.3 + sn * 0.35, lit);
    }
    // A bough coming toward you over the trunk, every other row.
    if (k % 2 === 0 && u < top - 0.08) {
      const ox = x + (r() - 0.5) * w0 * 0.5;
      spray(g, ox, by - 3, ox + (r() - 0.45) * w0 * 0.7, by + 3 + r() * 3, t * 0.85, r, r() < 0.5 ? pal[1] : pal[0], null, sn > 0.05 && r() < sn * 0.4, true);
    }
  }
  if (!o.broken) shape(g, [[x - 2.4, y - h * 0.95], [x + 0.4, y - h - 5], [x + 2.4, y - h * 0.94]], pal[1]);
}
// A dead spruce: grey, bark gone in strips, its top snapped, stubs of branches, snow on them.
export function snag(g, x, y, h, r, sn = 0) {
  const tw = Math.max(2.2, h * 0.032);
  const T = y - h;
  const pts = [[x - tw * 1.7, y + 3], [x - tw, y - h * 0.1], [x - tw * 0.45, T + 9], [x - tw * 0.3, T + 2], [x - 0.4, T + 6], [x + 0.6, T - 3], [x + tw * 0.4, T + 7], [x + tw * 0.5, T + 10], [x + tw, y - h * 0.1], [x + tw * 1.7, y + 3]];
  for (let k = 0; k < 7 + h / 30; k++) {
    const u = 0.25 + r() * 0.68;
    const side = r() < 0.5 ? -1 : 1;
    const len = 3 + (5 + r() * 12) * (1 - u * 0.5) * (h / 200);
    const by = y - h * u;
    seg(g, INK, 2, [[x, by], [x + side * len, by + len * 0.4]]);
    seg(g, '#6a625a', 1.2, [[x, by], [x + side * len, by + len * 0.4]]);
    if (sn > 0.2 && r() < 0.6) seg(g, '#e8edf4', 1.1, [[x + side * 1, by - 1], [x + side * len * 0.8, by + len * 0.3 - 1]]);
  }
  shape(g, pts, '#5e5650', LINE, 0.7);
  g.save();
  path(g, pts);
  g.clip();
  g.fillStyle = 'rgba(214,204,190,.32)';
  g.fillRect(x + tw * 0.15, T - 4, tw * 2, h + 8);
  g.strokeStyle = 'rgba(30,24,20,.45)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 0; k < 5; k++) {
    const gx = x + (r() - 0.5) * tw * 1.6;
    g.moveTo(gx, y - h * (0.05 + r() * 0.2));
    g.lineTo(gx + (r() - 0.5), y - h * (0.5 + r() * 0.4));
  }
  g.stroke();
  // Bark left on its foot, in a ragged band.
  shape(g, [[x - tw * 2, y + 3], [x - tw * 2, y - h * (0.12 + r() * 0.08)], [x - tw * 0.2, y - h * (0.18 + r() * 0.1)], [x + tw * 0.6, y - h * 0.09], [x + tw * 2, y - h * (0.1 + r() * 0.05)], [x + tw * 2, y + 3]], '#3c2c22');
  g.restore();
  ell(g, '#1a1612', x - 0.4, y - h * (0.5 + r() * 0.2), 1.4, 2);
  if (sn > 0.2) ell(g, '#eef2f7', x, T + 6, tw * 0.6, 1.4);
}
// A bare birch in winter: one to three white stems, black marks, a fan of fine twigs, snow in the forks.
export function bareBirch(g, x, y, h, r, sn = 0) {
  const stems = 1 + Math.floor(r() * 3);
  const twig = (px, py, a, len, w, d) => {
    const ex = px + Math.cos(a) * len;
    const ey = py + Math.sin(a) * len;
    seg(g, d > 1 ? '#4a3c32' : 'rgba(74,60,50,.7)', w, [[px, py], [ex, ey]]);
    if (d > 0) for (const da of [-0.3 - r() * 0.3, 0.25 + r() * 0.3]) twig(ex, ey, a + da, len * (0.62 + r() * 0.12), w * 0.62, d - 1);
    else if (sn > 0.3 && r() < 0.15) ell(g, '#e8edf4', ex, ey, 1.3, 0.7);
  };
  for (let i = 0; i < stems; i++) {
    const off = i - (stems - 1) / 2;
    const bx = x + off * 5;
    const hh = h * (0.78 + r() * 0.22) * (off ? 0.88 : 1);
    const lean = (r() - 0.5) * 0.12 + off * 0.1;
    const top = [bx + lean * hh, y - hh];
    const bw = Math.max(1.8, h * 0.022);
    for (let k = 0; k < 6; k++) {
      const u = 0.42 + k * 0.1 + r() * 0.04;
      const side = k % 2 ? 1 : -1;
      twig(bx + lean * hh * u, y - hh * u, -PI / 2 + side * (0.55 + r() * 0.35), hh * 0.2 * (1 - u * 0.45), bw * 0.6, 3);
    }
    g.beginPath();
    g.moveTo(bx - bw, y + 2);
    g.lineTo(top[0] - 0.5, top[1]);
    g.lineTo(top[0] + 0.5, top[1]);
    g.lineTo(bx + bw, y + 2);
    g.closePath();
    g.fillStyle = hgrad(g, bx - bw, bx + bw, [[0, '#8e8a80'], [0.6, '#dcd8ce'], [1, '#eeeae2']]);
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.6;
    g.stroke();
    for (let t = 0; t < 9; t++) {
      const u = 0.06 + t * 0.09 + r() * 0.04;
      const px = bx + lean * hh * u;
      seg(g, '#2a2622', 0.8 + r(), [[px - bw * (1 - u) * 0.8, y - hh * u], [px + r() * bw * 0.6, y - hh * u + r()]]);
    }
  }
}
// Low things through the snow: a juniper mound, a tuft of dry grass, a fallen log, a cairn.
function juniper(g, x, y, w, r, sn) {
  for (let k = 0; k < 7; k++) {
    const cx = x + (r() - 0.5) * w;
    const rr = w * (0.18 + r() * 0.14);
    const cy = y - rr * 0.5 - (1 - Math.abs(cx - x) / w) * w * 0.25;
    ell(g, '#122420', cx - 0.6, cy + 1.4, rr, rr * 0.7);
    ell(g, k % 2 ? '#1e3a30' : '#26463a', cx, cy, rr * 0.9, rr * 0.6);
    if (sn > 0.2 && r() < 0.7) ell(g, cx > x ? '#e8edf4' : '#b8c6de', cx + rr * 0.1, cy - rr * 0.45, rr * 0.6, rr * 0.24);
  }
}
function dryGrass(g, x, y, r) {
  g.strokeStyle = 'rgba(178,150,96,.85)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 7; k++) {
    const a = -PI / 2 + (r() - 0.5) * 1.2;
    const len = 5 + r() * 7;
    g.moveTo(x + (r() - 0.5) * 4, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.6, x + Math.cos(a) * len + (r() - 0.5) * 3, y + Math.sin(a) * len);
  }
  g.stroke();
}
function fallenLog(g, x, y, len, rad, r) {
  ell(g, 'rgba(36,46,80,.32)', x - 3, y + 1.5, len * 0.55, 2.6);
  logH(g, x - len / 2, x + len / 2, y - rad, rad, r);
  // A snapped branch stub, then the snow along its top.
  seg(g, '#3a2a1c', 1.6, [[x - len * 0.15, y - rad * 1.7], [x - len * 0.15 - 4, y - rad * 2.6]]);
  const up = [];
  const dn = [];
  for (let k = 0; k <= 8; k++) {
    const px = x - len / 2 + 2 + ((len - rad - 4) * k) / 8;
    up.push([px, y - rad * 2 - 1 - 1.4 * Math.sin((PI * k) / 8) - r() * 0.6]);
    dn.unshift([px, y - rad * 1.55]);
  }
  shape(g, [...up, ...dn], '#e8edf4');
}
function cairn(g, x, y, r) {
  let yy = y;
  for (let k = 0; k < 5; k++) {
    const w = 15 - k * 2.4 + r() * 2;
    const h = 5.5 - k * 0.5 + r() * 1.2;
    const c = 92 + r() * 22;
    drawStone(g, x - w / 2 + (r() - 0.5) * 2, yy - h, w, h, [c, c, c + 6], r);
    yy -= h - 0.6;
  }
  ell(g, '#eef2f7', x, yy + 0.8, 3.4, 1.4);
}
export function birch(g, x, y, s, r) {
  const h = 125 * s;
  g.beginPath();
  g.moveTo(x - 3.6 * s, y + 2);
  g.lineTo(x - 2, y - h);
  g.lineTo(x + 2, y - h);
  g.lineTo(x + 3.6 * s, y + 2);
  g.closePath();
  g.fillStyle = hgrad(g, x - 4, x + 4, [[0, '#8e8a80'], [0.6, '#e6e2d8'], [1, '#f6f2ea']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.stroke();
  for (let t = 0; t < 12; t++) {
    const yy = y - 6 - t * (h / 13) - r() * 4;
    seg(g, '#2a2622', 1.2 + r(), [[x - 3 + r() * 2, yy], [x + r() * 3, yy + r() * 1.5]]);
  }
  seg(g, '#5a4a3a', 1.2, [[x, y - h * 0.6], [x - 14 * s, y - h * 0.82]]);
  seg(g, '#5a4a3a', 1.2, [[x, y - h * 0.7], [x + 12 * s, y - h * 0.9]]);
  canopy(g, x, y - h * 0.86, 26 * s, 20 * s, 9, s * 0.75, r, ['#4a6a2a', '#7a9a42', '#b8c868']);
}
// A clumped canopy: dark under, the clumps, their sun side lit, leaves broken out along every edge so no clump is a circle.
// Dec 6 (Adrian: the trees looked like balls): each clump a lobed mass (a cauliflower of circles), dark, then mid offset to the sun,
// then lit lobes on its upper right; leaves stick out of its rim so no outline is a circle. Top clumps first, so each lower one's lit
// crown stands against the shade under the one above.
export function canopy(g, cx, cy, rx, ry, n, s, r, [dark, mid, lit]) {
  const cl = [];
  for (let k = 0; k < n; k++) {
    const a = r() * TAU;
    const d = Math.sqrt(r());
    const rr = (13 + r() * 11) * s;
    const m = 5 + Math.floor(r() * 3);
    const lobes = [];
    for (let j = 0; j < m; j++) {
      const b = (j / m) * TAU + r() * 0.6;
      lobes.push([Math.cos(b) * rr * (0.44 + r() * 0.14), Math.sin(b) * rr * (0.36 + r() * 0.12), rr * (0.42 + r() * 0.16), b]);
    }
    lobes.push([0, 0, rr * 0.6, 0]);
    const leaves = Array.from({ length: 16 }, () => [r() * TAU, 0.84 + r() * 0.2, r()]);
    cl.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rr, lobes, leaves]);
  }
  cl.sort((p, q) => p[1] - q[1]);
  const blob = (x, y, lobes, k, dx, dy) => {
    g.beginPath();
    for (const [lx, ly, lr] of lobes) {
      g.moveTo(x + dx + lx * k + lr * k, y + dy + ly * k);
      g.arc(x + dx + lx * k, y + dy + ly * k, Math.max(0.1, lr * k), 0, TAU);
    }
    g.fill();
  };
  const lw = 2.6 * s + 0.6;
  const lh = 1.3 * s + 0.4;
  for (const [x, y, rr, lobes, leaves] of cl) {
    // The rim's leaves first, under the mass: shade below, mid above.
    for (const tone of [dark, mid]) {
      g.fillStyle = tone;
      g.beginPath();
      for (const [b, d] of leaves) {
        if ((Math.sin(b) > -0.1) !== (tone === dark)) continue;
        const lx = x + Math.cos(b) * rr * d;
        const ly = y + Math.sin(b) * rr * d * 0.86;
        g.moveTo(lx + Math.cos(b) * lw, ly + Math.sin(b) * lw);
        g.ellipse(lx, ly, lw, lh, b, 0, TAU);
      }
      g.fill();
    }
    g.fillStyle = dark;
    blob(x, y, lobes, 1, 0, 0);
    g.fillStyle = mid;
    blob(x, y, lobes, 0.8, rr * 0.1, -rr * 0.12);
    g.fillStyle = lit;
    blob(x, y, lobes.filter(([lx, ly]) => lx > -rr * 0.12 && ly < rr * 0.06), 0.5, rr * 0.26, -rr * 0.28);
    // Leaf marks along the light's edge and the shade's, not dotted over the middle.
    g.fillStyle = lit;
    g.beginPath();
    for (const [b, d, v] of leaves) {
      if (Math.cos(b) < 0 || Math.sin(b) > 0.2) continue;
      const lx = x + rr * 0.1 + Math.cos(b) * rr * 0.62 * d;
      const ly = y - rr * 0.12 + Math.sin(b) * rr * 0.55 * d;
      g.moveTo(lx + lw * 0.8, ly);
      g.ellipse(lx, ly, lw * 0.8, lh * 0.8, b + v, 0, TAU);
    }
    g.fill();
    g.fillStyle = dark;
    g.beginPath();
    for (const [b, d, v] of leaves) {
      if (Math.cos(b) > 0.3 || Math.sin(b) < 0) continue;
      const lx = x + rr * 0.1 + Math.cos(b) * rr * 0.66 * d;
      const ly = y - rr * 0.12 + Math.sin(b) * rr * 0.6 * d;
      g.moveTo(lx + lw * 0.8, ly);
      g.ellipse(lx, ly, lw * 0.8, lh * 0.8, b + v, 0, TAU);
    }
    g.fill();
  }
}
export function broadleaf(g, x, y, s, r) {
  const h = 115 * s;
  shape(g, [[x - 7 * s, y + 3], [x - 4 * s, y - h * 0.45], [x - 16 * s, y - h * 0.7], [x - 12 * s, y - h * 0.73], [x - 1 * s, y - h * 0.55], [x + 9 * s, y - h * 0.78], [x + 13 * s, y - h * 0.75], [x + 4 * s, y - h * 0.45], [x + 8 * s, y + 3]], '#4a3628', LINE, 0.8);
  g.strokeStyle = 'rgba(20,12,8,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const bx = x - 4 * s + k * 1.6 * s;
    g.moveTo(bx, y);
    g.lineTo(bx + (r() - 0.5) * 2, y - h * 0.42);
  }
  g.stroke();
  seg(g, 'rgba(255,214,170,.35)', 1.2, [[x + 7 * s, y], [x + 3.6 * s, y - h * 0.44]]);
  canopy(g, x, y - h * 0.8, 36 * s, 24 * s, 12, s, r, ['#22391c', '#3d6628', '#6f9a44']);
}

// ---------- Houses ----------
// Nov 29 (Adrian: big trees on the background, as tall as the houses or a little more): behind the houses on the terrace, three kinds
// baked once and stamped, cooled so they sit back. Spacing, sizes and colours mine, unseen.
// Painted for their size (the small trees blown up showed a ruled line down each spruce and polka dots on the oak): boughs and leaf
// clumps at the same scale as the rest of the village's.
function bigConifer(g, x, y, h, hw, r, [dark, mid, lit], snow = false) {
  g.fillStyle = '#33241a';
  g.beginPath();
  g.moveTo(x - 17, y + 4);
  g.quadraticCurveTo(x - 8, y - 14, x - 7, y - 60);
  g.lineTo(x - 2, y - h * 0.8);
  g.lineTo(x + 2, y - h * 0.8);
  g.lineTo(x + 7, y - 60);
  g.quadraticCurveTo(x + 9, y - 14, x + 19, y + 4);
  g.fill();
  // One bough from (ax, ay) out to its tip, its underside in hanging teeth.
  const bough = (ax, ay, tx, ty, col, edge) => {
    const at = (n, d) => [mix(ax, tx, n), mix(ay, ty, n) + d];
    const pts = [[ax, ay - 7], at(0.45, -6), at(0.8, -3), [tx, ty], at(0.82, 4 + r() * 3), at(0.68, 3), at(0.56, 8 + r() * 5), at(0.4, 5), at(0.24, 11 + r() * 5), [ax, ay + 7]];
    shape(g, pts.map(([px, py]) => [px - 1, py + 4]), 'rgba(4,12,14,.34)');
    shape(g, pts, col);
    if (edge) seg(g, edge, 1, [pts[1], pts[2], pts[3]]);
    if (snow) shape(g, [pts[0], pts[1], pts[2], pts[3], [pts[2][0], pts[2][1] + 3], [pts[1][0], pts[1][1] + 6 + r() * 3], [pts[0][0], pts[0][1] + 3]], tx > ax ? 'rgba(246,244,246,.92)' : 'rgba(196,210,234,.92)');
  };
  const N = 24;
  for (let k = 0; k < N; k++) {
    const u = k / N;
    const by = y - h * 0.15 - h * 0.8 * u;
    const w = hw * (1 - u) ** 0.8 + 7;
    for (const side of [-1, 1]) bough(x + (r() - 0.5) * 8, by - 6 - r() * 6, x + side * w * (0.72 + r() * 0.42), by + 5 + r() * 10, side > 0 ? (r() < 0.4 ? lit : mid) : r() < 0.3 ? mid : dark, side > 0 ? 'rgba(255,206,150,.3)' : null);
    // A bough coming toward you, over the trunk, leaning either way.
    const ox = x + (r() - 0.5) * w * 0.7;
    bough(ox, by - 12, ox + (r() - 0.45) * w * 0.7, by + 8 + r() * 6, r() < 0.5 ? mid : dark, null);
  }
  shape(g, [[x - 7, y - h * 0.93], [x + 1, y - h], [x + 7, y - h * 0.92]], mid);
}
function bigBroadleaf(g, x, y, r, cols) {
  g.fillStyle = '#463226';
  g.beginPath();
  g.moveTo(x - 27, y + 4);
  g.bezierCurveTo(x - 10, y - 14, x - 15, y - 90, x - 6, y - 175);
  g.lineTo(x + 7, y - 175);
  g.bezierCurveTo(x + 6, y - 90, x + 13, y - 18, x + 29, y + 4);
  g.fill();
  g.lineCap = 'round';
  for (const [dx, dy, w] of [[-62, -200, 8], [58, -212, 9], [-18, -240, 7]]) {
    g.strokeStyle = '#463226';
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y - 140);
    g.quadraticCurveTo(x + dx * 0.25, y - 175, x + dx, y + dy);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.lineWidth = 0.9;
  for (let k = 0; k < 16; k++) {
    const bx = x - 9 + r() * 18;
    const by = y - 8 - r() * 130;
    g.strokeStyle = bx > x ? 'rgba(255,206,160,.22)' : 'rgba(20,12,8,.5)';
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + 3 - r() * 6, by - 10, bx + (r() - 0.5) * 4, by - 18 - r() * 14);
    g.stroke();
  }
  canopy(g, x - 62, y - 188, 44, 30, 14, 0.85, r, cols);
  canopy(g, x + 60, y - 200, 46, 32, 14, 0.85, r, cols);
  canopy(g, x - 4, y - 236, 70, 56, 40, 0.9, r, cols);
}
const BIG = [
  { W: 260, H: 390, paint: (g, x, y, r) => bigConifer(g, x, y, 360, 96, r, ['#142c2a', '#224038', '#355a48']) },
  { W: 240, H: 360, paint: (g, x, y, r) => bigConifer(g, x, y, 325, 86, r, ['#3a461e', '#55662a', '#76863a']) },
  { W: 290, H: 350, paint: (g, x, y, r) => bigBroadleaf(g, x, y, r, ['#1e341c', '#355a28', '#5c843c']) },
  { W: 260, H: 390, paint: (g, x, y, r) => bigConifer(g, x, y, 370, 80, r, ['#11262a', '#1c383a', '#2e5250']) },
  { W: 290, H: 350, paint: (g, x, y, r) => bigBroadleaf(g, x, y, r, ['#403c18', '#6a5c22', '#968034']) },
  // Last: the snowy start's, never in the turn of the others.
  { W: 260, H: 390, paint: (g, x, y, r) => bigConifer(g, x, y, 355, 92, r, ['#142c2a', '#224038', '#355a48'], true) },
];
const BIG_TREES = (() => {
  const r = seeded(9011);
  const out = [];
  let v = 0;
  // Up to the last solid ground before the range's river.
  // Nov 30: from The Way Down's mouth (seen over its mountain's crest).
  for (let x = WAY.L + 90; x < 8460; x += 180 + r() * 170) {
    const ys = [x - 30, x, x + 30].map(groundAt);
    if (!ys.includes(undefined) && !ys.includes(null)) out.push({ x, y: Math.max(...ys) + HOUSE_Y - 6, v: (v = (v + 1 + Math.floor(r() * (BIG.length - 2))) % (BIG.length - 1)), s: 0.9 + r() * 0.2 });
  }
  return out;
})();
let bigKey = 0;
let bigSpr = [];
// Dec 6 (Adrian: a tree was behind a house, then in front of it as you walked): the village's trees were baked into the chunks, which
// are drawn over the houses' live roofs and sides, so a tree's crown covered a roof or a side wall whenever the camera turned it into
// view. Each is its own sprite now, standing on the land behind the path like the big trees, drawn before the houses; cooled a little,
// as the chunk's light used to.
const NEAR_TREES = TREES.filter((t) => t[1] >= WAY.END).map((t) => ({ t, y: (groundAt(t[1]) ?? 420) + HOUSE_Y - 6, W: 180 * t[2], H: 250 * t[2] }));
const nearSpr = new Map();
function drawNearTrees(g, l, r, px) {
  let baked = 0;
  for (const T of NEAR_TREES) {
    const x = T.t[1];
    const on = x + T.W / 2 > l && x - T.W / 2 < r;
    let c = nearSpr.get(T);
    if (c && x + T.W < l - 2400 || c && x - T.W > r + 2400) nearSpr.delete(T), (c = null);
    // Dec 13: missing on screen bakes now; blunter than now, or coming up, one a frame (it keeps showing the blunter one meanwhile).
    if ((!c && on) || ((!c || c.px < px) && baked < 1 && x + T.W > l - 700 && x - T.W < r + 700)) {
      c = canvas(Math.ceil(T.W * px), Math.ceil(T.H * px));
      const t = c.getContext('2d');
      // Painted at its own x, so its seed and its snow are the ones it always had.
      t.setTransform(px, 0, 0, px, (T.W / 2 - x) * px, 0);
      tree(t, T.t, T.H - 14);
      t.setTransform(1, 0, 0, 1, 0, 0);
      t.globalCompositeOperation = 'source-atop';
      t.fillStyle = 'rgba(28,46,86,.16)';
      t.fillRect(0, 0, c.width, c.height);
      c.px = px;
      nearSpr.set(T, c);
      baked++;
    }
    if (c && on) g.drawImage(c, x - T.W / 2, T.y - (T.H - 14), T.W, T.H);
  }
}
function drawBigTrees(g, l, r) {
  // Dec 13: baked once at the cap (six sprites, about 7 MB), drawn scaled; they used to rebake whole on every rise in sharpness.
  if (!bigKey) {
    const px = (bigKey = PHONE ? 1.3 : 1.7);
    bigSpr = BIG.map((T, i) => {
      const c = canvas(Math.ceil(T.W * px), Math.ceil(T.H * px));
      const t = c.getContext('2d');
      t.scale(px, px);
      T.paint(t, T.W / 2, T.H - 8, seeded(71 + i * 13));
      t.globalCompositeOperation = 'source-atop';
      t.fillStyle = 'rgba(28,46,86,.34)';
      t.fillRect(0, 0, T.W, T.H);
      return c;
    });
  }
  for (const q of BIG_TREES) {
    const v = snowAt(q.x) > 0.3 ? BIG.length - 1 : q.v;
    const { W, H } = BIG[v];
    if (q.x + (W / 2) * q.s > l && q.x - (W / 2) * q.s < r) g.drawImage(bigSpr[v], q.x - (W / 2) * q.s, q.y - (H - 8) * q.s, W * q.s, H * q.s);
  }
}
// Laid out once (the bake, the light and the smoke all read it): storeys bottom up, the jetties, the roof, windows, door, chimney.
function layoutOf(h) {
  const base = baseOf(h);
  const r = seeded(h.x * 7 + 13);
  const L = { h, base, floors: [], wins: [], cx: h.x + h.w / 2 };
  if (h.style === 'open') {
    const top = base - h.floors[0];
    Object.assign(L, { top, left: h.x, w: h.w, total: h.floors[0] });
    L.roof = { rl: h.x - 16, rr: h.x + h.w + 16, y: top, rh: Math.min(70, h.w * 0.36), ridge: Math.max(0, h.w + 32 - Math.min(70, h.w * 0.36) * 2.1), cx: L.cx };
  } else {
    let y = base;
    let left = h.x;
    let w = h.w;
    const stoneN = h.style === 'log' ? 0 : 1;
    for (const [i, fh] of h.floors.entries()) {
      if (i > 0 && h.style !== 'log') {
        left -= 8;
        w += 16;
      }
      const top = y - fh;
      const kind = i < stoneN ? (h.style === 'tavern' ? 'arcade' : 'stone') : h.style === 'log' || h.style === 'lodge' ? 'log' : 'daub';
      L.floors.push({ x: left, y: top, w, h: fh, kind, i });
      const n = Math.max(1, Math.round(w / 105));
      for (let k = 0; k < n; k++) {
        const wx = left + (w * (k + 0.5)) / n - 11 + (r() - 0.5) * 16;
        const lit = !!h.lit && (h.style === 'tavern' || r() < 0.65);
        // The tavern: no windows in the arcade, the oriel in the middle of the storey over it.
        if (h.style === 'tavern' && (i === 0 || Math.abs(wx + 11 - (left + w / 2)) < 74)) continue;
        if (i === 0 && h.door != null && Math.abs(wx + 11 - (h.x + h.w * h.door)) < 48) continue;
        if (i === 0 && h.sideDoor && wx + 22 > h.x + h.w - 40) continue;
        // The blacksmith's open forge bay takes the left of its ground floor.
        if (i === 0 && h.smithy && wx < h.x + 170) continue;
        L.wins.push({ x: wx, y: y - fh * 0.62 - 4, w: 22, h: 24, lit, f: i });
      }
      y = top;
    }
    Object.assign(L, { top: y, left, w, total: base - y });
    const eave = 22;
    const rl = left - eave;
    const rr = left + w + eave;
    const rh = Math.min(135, w * (h.horns ? 0.5 : 0.56));
    L.roof = { rl, rr, y, rh, ridge: Math.max(0, rr - rl - rh * 2.1), cx: (rl + rr) / 2 };
    if (h.door != null) {
      L.door = { x: h.x + h.w * h.door - 17, w: 34, h: 64 };
      if (h.lantern) L.lantern = [L.door.x + 46, base - 62];
    }
    if (h.tower) {
      const tx = h.tower === 'l' ? h.x - 56 : h.x + h.w + 10;
      L.tower = { x: tx, top: base - L.total - 40 };
    }
  }
  // Nov 23 (2.5D): a block D deep behind its front, about as deep as its roof is tall (so the roof's pitch front to back is a roof's, not
  // a wall's). Seen from just over its own ridge, not from the floor's camera OVER up: from that high a roof this tall would be a thin
  // wedge and its ends slivers; from here the hips read as triangles and the sides narrow going back. The ridge sits at half the depth,
  // raised in the world so it's drawn where the flat roof's ridge was (shadows, smoke and the tavern's dormers stay put).
  // Nov 23, later (Adrian: the side walls too thick, they swung as you walked past): about half that, 30-52.
  L.D = Math.round(Math.max(30, Math.min(52, L.roof.rh * 0.42)));
  L.F = FOC + (h.style === 'tavern' ? 0 : DZ);
  L.vy = Math.min((groundAt(L.cx) ?? 420) - 330, L.roof.y - L.roof.rh - 40);
  L.roof.yr = L.vy + (L.roof.y - L.roof.rh - L.vy) / kOf(L, L.D / 2);
  // The chimney: a stone box through the front slope near the ridge, its top clear of the ridge.
  if (h.chim != null) {
    const x = L.left + L.w * h.chim;
    const hw = h.smithy ? 17 : 10;
    const dc = L.D * 0.34;
    const cd = Math.min(hw * 0.8, L.D * 0.3);
    const yt = Math.min(roofAt(L, x, dc) - (h.smithy ? 60 : 36), L.roof.yr - (h.smithy ? 34 : 16));
    const k = kOf(L, dc - cd);
    L.chim = { x, hw, dc, cd, yt, k, y1: L.vy + (yt - L.vy) * k };
  }
  L.x0 = Math.min(L.roof.rl, L.tower?.x ?? Infinity, h.leanto ? h.x - 64 : Infinity, h.gallery === 'l' ? L.left - 50 : Infinity) - 30;
  L.x1 = Math.max(L.roof.rr, (L.tower?.x ?? 0) + 70, h.gallery === 'r' ? L.left + L.w + 50 : 0) + 30;
  return L;
}
function roofY(R, x) {
  const a = R.cx - R.ridge / 2;
  const b = R.cx + R.ridge / 2;
  const half = (R.rr - R.rl - R.ridge) / 2;
  const d = x < a ? a - x : x > b ? x - b : 0;
  return R.y - R.rh * (1 - Math.min(1, d / half));
}
// How much a point d behind a house's front is drawn toward the view's middle (1 at the front).
function kOf(L, d) {
  return L.F / (L.F + d);
}
// A house's point (x, y, d behind its front) on screen, the view's middle at vx.
function prj(L, vx, x, y, d) {
  const k = kOf(L, d);
  return [vx + (x - vx) * k, L.vy + (y - L.vy) * k];
}
// The roof's top in the world at x, d: the front and back slopes up to the ridge at half the depth, the hips up to its ends.
function roofAt(L, x, d) {
  const R = L.roof;
  const m = L.D / 2;
  const half = (R.rr - R.rl - R.ridge) / 2;
  const out = Math.max(0, R.cx - R.ridge / 2 - x, x - R.cx - R.ridge / 2);
  return R.y - (R.y - R.yr) * Math.max(0, Math.min(1 - Math.abs(d - m) / m, 1 - out / half));
}
const LAYOUT = HOUSES.map(layoutOf);
// The smith's shed's floor, for its coals (they were at 395 when it stood on the play line).
const SHED_Y = LAYOUT.find((L) => L.h.forge)?.base ?? 395;
// The top of the blacksmith's stack, for its sparks: [x, y, k], drawn at vx + (x - vx) * k.
const FORGE_STACK = (() => {
  const c = LAYOUT.find((L) => L.h.smithy)?.chim;
  return c ? [c.x, c.y1, c.k] : [0, 0, 1];
})();
// Where each lived-in house's smoke comes out (live smoke), [x, y, k] like the stack.
export const SMOKE = LAYOUT.filter((L) => L.h.chim != null || L.h.smokehole).map((L) =>
  L.chim ? [L.chim.x, L.chim.y1 - 4, L.chim.k] : [L.roof.cx, L.roof.y - L.roof.rh - 6, kOf(L, L.D / 2)],
);

function house(g, L) {
  const { h, base } = L;
  const r = seeded(h.x * 7 + 31);
  if (h.style === 'open') return shed(g, L, r);
  if (L.tower) timberTower(g, L, r);
  if (h.leanto) leanTo(g, L, r);
  // The plinth it stands on, a little proud of the walls, lit along its top.
  {
    const F = L.floors[0];
    masonry(g, F.x - 5, base - 8, F.w + 10, 10, r, { mortar: '#2a2622', tone: 124, spread: 30, course: 6, vary: 2 });
    g.fillStyle = 'rgba(255,232,204,.3)';
    g.fillRect(F.x - 5, base - 8, F.w + 10, 1.4);
  }
  for (const F of L.floors) {
    if (F.kind === 'arcade') {
      arcade(g, F, L, r);
      continue;
    }
    wallOf(g, F, L, r);
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    g.strokeRect(F.x, F.y, F.w, F.h);
  }
  // The jetties: the bressumer the storey above stands on, its joists' ends, a bracket at each corner.
  for (const F of L.floors) {
    if (F.i === 0 || h.style === 'log') continue;
    const y = F.y + F.h;
    for (let x = F.x + 12; x < F.x + F.w - 8; x += 13) {
      plank(g, x, y + 1, 7, 6, OAK);
      ell(g, 'rgba(255,220,180,.2)', x + 3.5, y + 3.5, 2, 1.6);
    }
    plank(g, F.x - 2, y - 5, F.w + 4, 7, OAK);
    for (const bx of [F.x + 9, F.x + F.w - 9]) beam(g, bx, y + 2, bx + (bx < L.cx ? 10 : -10), y + 22, 4, OAK);
  }
  if (h.smithy) forgeBay(g, L, r);
  for (const W of L.wins) windowAt(g, W, L.floors[W.f].kind, r, h);
  if (L.door) doorAt(g, L, r);
  if (h.sideDoor) {
    const x = h.x + h.w - 34;
    plank(g, x - 3, h.sideDoor - 66, 34, 66, OAK);
    for (let k = 0; k < 4; k++) plank(g, x + k * 7, h.sideDoor - 63, 7, 63, '#5a3c24', true);
    strap(g, x, x + 22, h.sideDoor - 50);
    strap(g, x, x + 22, h.sideDoor - 16);
  }
  if (h.gallery) gallery(g, L, r);
  // The eaves throw a shadow down the wall.
  g.fillStyle = vgrad(g, L.top, L.top + 18, [[0, 'rgba(10,8,14,.55)'], [1, 'rgba(10,8,14,0)']]);
  g.fillRect(L.left, L.top, L.w, 18);
  // The roof and chimney are live now (house3D), under the chunk; the tavern's dormers and cross gable stay here, over them.
  if (h.style === 'tavern') tavernFront(g, L, r);
  if (h.smithy) sign(g, L.door.x - 36, base - 108, 'forge');
  dress(g, L, r);
}
// One storey's wall by its kind (the front in the chunk, the sides in house3D's sprites).
function wallOf(g, F, L, r) {
  if (F.kind === 'stone' || F.kind === 'arcade') {
    masonry(g, F.x, F.y, F.w, F.h, r, { mortar: '#8c8474', tone: 104, spread: 44, course: 8, vary: 6, moss: F.i === 0 ? 0.05 : 0, quoins: [F.x, F.x + F.w] });
    // Damp up from the ground.
    const b = F.y + F.h;
    g.fillStyle = vgrad(g, b - 26, b, [[0, 'rgba(30,34,24,0)'], [1, 'rgba(30,34,24,.45)']]);
    g.fillRect(F.x, b - 26, F.w, 26);
  } else if (F.kind === 'log') logWall(g, F, r);
  else if (F.kind === 'boards') {
    for (let x = F.x; x < F.x + F.w; x += 12) plank(g, x, F.y, 12.4, F.h, ['#4a3422', '#42301e', '#4e3826'][Math.floor(r() * 3)], true);
    plank(g, F.x, F.y, F.w, 6, OAK);
  } else daubWall(g, F, L, r);
}
// Limewash between oak timbers: sole plate, top plate, corner posts, studs that miss the windows, a rail, curved braces; stains under the
// sills, damp at the foot.
function daubWall(g, F, L, r) {
  const { x, y, w, h } = F;
  g.beginPath();
  g.rect(x, y, w, h);
  g.fillStyle = '#d6c49c';
  g.fill();
  patFill(g, 'plaster', 1, 0.7);
  patFill(g, 'grain', 0.35);
  g.fillStyle = vgrad(g, y + h - 18, y + h, [[0, 'rgba(90,76,50,0)'], [1, 'rgba(90,76,50,.4)']]);
  g.fillRect(x, y + h - 18, w, 18);
  const wins = L.wins.filter((W) => W.f === F.i);
  for (const W of wins) {
    g.fillStyle = vgrad(g, W.y + W.h, W.y + W.h + 26, [[0, 'rgba(90,70,40,.35)'], [1, 'rgba(90,70,40,0)']]);
    g.fillRect(W.x + 2, W.y + W.h, W.w - 4, 26);
  }
  const clear = (px) => !wins.some((W) => px > W.x - 18 && px < W.x + W.w + 12);
  const rail = y + h * (0.42 + r() * 0.12);
  for (let px = x + 26 + r() * 10; px < x + w - 20; px += 24 + r() * 20) if (clear(px)) plank(g, px - 2.5, y, 5 + r() * 1.5, h, OAK, true);
  for (const bx of [x, x + w]) {
    if (!clear(bx + (bx === x ? 18 : -18))) continue;
    const d = bx === x ? 1 : -1;
    g.strokeStyle = LINE;
    g.lineWidth = 5.6;
    g.beginPath();
    g.moveTo(bx + d * 4, y + h - 3);
    g.quadraticCurveTo(bx + d * 6, rail + 2, bx + d * 30, rail);
    g.stroke();
    g.strokeStyle = OAK;
    g.lineWidth = 4.2;
    g.stroke();
  }
  plank(g, x, rail - 2.5, w, 5, OAK);
  plank(g, x, y + h - 6, w, 6, OAK);
  plank(g, x, y, w, 6, OAK);
  plank(g, x, y, 7, h, OAK, true);
  plank(g, x + w - 7, y, 7, h, OAK, true);
  for (let k = 0; k < w / 24; k++) ell(g, 'rgba(30,20,10,.7)', x + 3 + r() * (w - 6), rail, 0.8, 0.8);
}
// ---------- The tavern (Nov 21, Adrian: the Long Hall made a tavern, the grandest house and the first you notice; its ground floor an open
// arcade you walk through, the drinkers and the band in it, larchfolk.js; a storey over it) ----------
// Four bays between stone piers under round arches; the room behind (oak panelling, smoked limewash, the beams, the band's wall, the
// hearth, shelves of mugs and jugs, the casks behind the bar); a jettied storey with a gallery along its front, banners off its rail, an
// oriel in the middle under a cross gable (its stag's rack gone, Adrian, Nov 21), a tall thatch with two dormers and the ridge's crossed horns. Mine, unseen.
const TAV = HOUSES.find((h) => h.style === 'tavern');
export const TAVERN = (() => {
  const x0 = TAV.x;
  const base = groundAt(TAV.x + TAV.w / 2) ?? 345;
  const top = base - TAV.floors[0];
  const PW = 20;
  const n = 4;
  const step = (TAV.w - PW) / n;
  const piers = Array.from({ length: n + 1 }, (_, i) => x0 + i * step);
  const bays = piers.slice(0, n).map((p) => [p + PW, p + step]);
  const spring = base - 92;
  const crown = (b) => spring - (b[1] - b[0]) / 2;
  return {
    x0, x1: x0 + TAV.w, base, top, PW, piers, bays, spring,
    // The gallery: its deck (where the people on it stand) and its rail's top (what hides their legs).
    deck: top, rail: top - 24,
    hearth: [(bays[1][0] + bays[1][1]) / 2, base],
    bar: [bays[3][0] + 4, bays[3][1] - 2],
    lamps: bays.map((b) => [(b[0] + b[1]) / 2, crown(b) + 22]),
  };
})();
function arcade(g, F, L, r) {
  const T = TAVERN;
  const { x, y, w, h } = F;
  const base = y + h;
  const dado = base - 46;
  // The room: limewash browned with smoke toward the beams, oak panelling under a rail, the floor's flags.
  g.fillStyle = vgrad(g, y, dado, [[0, '#2a1e16'], [0.3, '#6e5a44'], [1, '#9a8264']]);
  g.fillRect(x, y, w, dado - y);
  patFill(g, 'plaster', 0.45, 0.7);
  for (let px = x, k = 0; px < x + w; px += 15, k++) plank(g, px, dado, 15, base - dado, ['#4e3826', '#563e2a', '#4a3422'][k % 3], true);
  for (let px = x + 7; px < x + w; px += 30) {
    g.strokeStyle = 'rgba(14,8,4,.35)';
    g.lineWidth = 0.8;
    g.strokeRect(px, dado + 8, 22, base - dado - 18);
  }
  plank(g, x, dado - 5, w, 6, OAK);
  g.fillStyle = '#2a2420';
  g.fillRect(x, base - 6, w, 6);
  for (let px = x - r() * 10; px < x + w; px += 14 + r() * 10) drawStone(g, px, base - 6, 12 + r() * 8, 5.5, [96 + r() * 16, 90, 84], r);
  // The beams over it, their ends toward us.
  g.fillStyle = '#1e1610';
  g.fillRect(x, y, w, 12);
  for (let px = x + 6; px < x + w; px += 19) {
    plank(g, px, y + 2, 10, 12, '#3a2a1c');
    ell(g, 'rgba(255,210,160,.16)', px + 5, y + 8, 3, 3);
  }
  // Bay 1, the band's wall: a hunting horn and a lute on pegs, a hanging cloth with the village's mark.
  {
    const [a, b] = T.bays[0];
    const cx = (a + b) / 2;
    shape(g, [[cx - 14, y + 26], [cx + 14, y + 26], [cx + 14, y + 74], [cx, y + 66], [cx - 14, y + 74]], '#7a3328', LINE, 0.8);
    seg(g, 'rgba(230,200,140,.8)', 2, [[cx, y + 58], [cx, y + 38], [cx - 7, y + 32]]);
    seg(g, 'rgba(230,200,140,.8)', 2, [[cx, y + 44], [cx + 7, y + 36]]);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(cx - 14, y + 26, 4, 46);
    ell(g, '#5a3a22', a + 10, dado - 22, 7, 9, 0.3);
    seg(g, '#3a2414', 2, [[a + 12, dado - 30], [a + 22, dado - 58]]);
    ell(g, '#1a1008', a + 10, dado - 22, 2.4, 2.4);
    g.strokeStyle = '#c8b48a';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(b - 14, dado - 34, 9, PI * 0.15, PI * 1.25);
    g.stroke();
    seg(g, '#c8b48a', 2.2, [[b - 21, dado - 40], [b - 32, dado - 50]]);
  }
  // Bay 2, the hearth: stone jambs, the opening black, an oak mantel with jugs on it, the stone hood up into the beams.
  {
    const hx = T.hearth[0];
    const oh = 40;
    const hood = [[hx - 22, base - oh - 8], [hx + 22, base - oh - 8], [hx + 15, y + 10], [hx - 15, y + 10]];
    g.save();
    path(g, hood);
    g.clip();
    masonry(g, hx - 22, y + 10, 44, base - oh - 18 - y, r, { mortar: '#4a443c', tone: 104, spread: 30, course: 6, vary: 3 });
    g.restore();
    shape(g, hood, null, LINE, 0.8);
    g.fillStyle = vgrad(g, y + 10, y + 60, [[0, 'rgba(10,6,4,.7)'], [1, 'rgba(10,6,4,0)']]);
    g.fillRect(hx - 22, y + 10, 44, 50);
    masonry(g, hx - 28, base - oh - 4, 56, oh + 4, r, { mortar: '#3a342e', tone: 112, spread: 30, course: 6, vary: 3 });
    g.fillStyle = '#0a0604';
    g.beginPath();
    g.moveTo(hx - 17, base);
    g.lineTo(hx - 17, base - oh + 10);
    g.quadraticCurveTo(hx, base - oh - 4, hx + 17, base - oh + 10);
    g.lineTo(hx + 17, base);
    g.fill();
    g.fillStyle = vgrad(g, base - 18, base, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,140,50,.55)']]);
    g.fillRect(hx - 17, base - 18, 34, 18);
    logH(g, hx - 13, hx + 13, base - 5, 3.4, r, true);
    plank(g, hx - 32, base - oh - 10, 64, 7, OAK);
    for (const [jx, c] of [[hx - 24, '#8a5a3a'], [hx - 14, '#c8b48a'], [hx + 18, '#6a6a5a']]) {
      shape(g, [[jx - 3.5, base - oh - 10], [jx + 3.5, base - oh - 10], [jx + 3, base - oh - 19], [jx + 1.5, base - oh - 22], [jx - 1.5, base - oh - 22], [jx - 3, base - oh - 19]], c, LINE, 0.6);
    }
    seg(g, IRON, 1.4, [[hx - 4, base - oh + 4], [hx - 4, base - 20]]);
    ell(g, '#2a2624', hx - 4, base - 16, 7, 5);
  }
  // Bay 3: shelves of mugs and jugs, a stag's rack, a round of cheese.
  {
    const [a, b] = T.bays[2];
    for (const sy of [y + 44, y + 72]) {
      plank(g, a + 4, sy, b - a - 8, 4, WOOD);
      for (const bx of [a + 8, b - 10]) beam(g, bx, sy + 3, bx + (bx < (a + b) / 2 ? 6 : -6), sy + 12, 2, OAK);
      for (let mx = a + 9; mx < b - 8; mx += 9 + r() * 3) {
        const tall = r() < 0.3;
        const c = ['#8a6a4a', '#b8a47e', '#6a5a4a', '#9a7a5a'][Math.floor(r() * 4)];
        if (tall) shape(g, [[mx - 3, sy], [mx + 3, sy], [mx + 3.5, sy - 9], [mx + 1.5, sy - 13], [mx - 1.5, sy - 13], [mx - 3.5, sy - 9]], c, LINE, 0.5);
        else {
          shape(g, [[mx - 3, sy], [mx + 3, sy], [mx + 3, sy - 8], [mx - 3, sy - 8]], c, LINE, 0.5);
          seg(g, 'rgba(20,12,6,.6)', 0.9, [[mx + 3, sy - 6], [mx + 5, sy - 5], [mx + 3, sy - 2]]);
        }
        g.fillStyle = 'rgba(255,230,190,.25)';
        g.fillRect(mx + 1, sy - 7, 1, 5);
      }
    }
    antlerRack(g, (a + b) / 2, y + 22, 0.62);
    ell(g, '#d8b860', b - 14, dado - 8, 8, 5);
    ell(g, '#b89840', b - 14, dado - 6, 8, 3, 0, 0, PI);
  }
  // Bay 4, behind the bar: three casks on a rack with their taps, bottles on a shelf over them.
  {
    const [a, b] = T.bays[3];
    plank(g, a + 2, base - 54, b - a - 4, 4, WOOD);
    for (let k = 0; k < 3; k++) {
      const cx = a + 12 + k * ((b - a - 24) / 2);
      g.save();
      g.translate(cx, base - 72);
      ell(g, '#6a4a30', 0, 0, 11, 11);
      for (const rr of [10.5, 7]) {
        g.strokeStyle = rr > 8 ? '#2a2420' : 'rgba(30,20,12,.5)';
        g.lineWidth = rr > 8 ? 1.6 : 0.6;
        g.beginPath();
        g.arc(0, 0, rr, 0, TAU);
        g.stroke();
      }
      ell(g, 'rgba(255,220,180,.18)', 3, -4, 5, 3);
      plank(g, -1.5, 8, 3, 6, '#8a7a5a');
      g.restore();
    }
    plank(g, a + 2, y + 34, b - a - 4, 4, WOOD);
    for (let bx = a + 8; bx < b - 6; bx += 7) {
      const c = ['#3a5a3a', '#5a3a2a', '#2a3a4a', '#6a5a2a'][Math.floor(r() * 4)];
      shape(g, [[bx - 2.5, y + 34], [bx + 2.5, y + 34], [bx + 2.5, y + 25], [bx + 1, y + 22], [bx + 1, y + 18], [bx - 1, y + 18], [bx - 1, y + 22], [bx - 2.5, y + 25]], c, LINE, 0.5);
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(bx + 0.8, y + 25, 0.8, 7);
    }
  }
  // The front: stone over the arches, the piers, the arches' voussoirs, a keystone each, a lamp hung from it.
  g.save();
  g.beginPath();
  g.rect(x - 2, y, w + 4, T.spring - y);
  for (const [a, b] of T.bays) {
    const cx = (a + b) / 2;
    g.moveTo(b, T.spring);
    g.arc(cx, T.spring, (b - a) / 2, 0, PI, true);
    g.closePath();
  }
  g.clip('evenodd');
  masonry(g, x - 2, y, w + 4, T.spring - y, r, { mortar: '#8c8474', tone: 112, spread: 40, course: 7, vary: 4 });
  g.restore();
  for (const px of T.piers) {
    masonry(g, px, y, T.PW, h, r, { mortar: '#8c8474', tone: 118, spread: 34, course: 8, vary: 4, quoins: [px, px + T.PW] });
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    g.strokeRect(px, T.spring, T.PW, base - T.spring);
    drawStone(g, px - 3, T.spring - 6, T.PW + 6, 7, [150, 144, 132], r);
    drawStone(g, px - 3, base - 12, T.PW + 6, 12, [132, 126, 116], r);
    g.fillStyle = 'rgba(255,230,200,.16)';
    g.fillRect(px + T.PW - 4, T.spring, 3, base - T.spring - 12);
  }
  for (const [a, b] of T.bays) {
    const cx = (a + b) / 2;
    const rad = (b - a) / 2;
    const N = 9;
    for (let k = 0; k < N; k++) {
      const a0 = PI + (PI * k) / N;
      const a1 = PI + (PI * (k + 1)) / N;
      const out = k === 4 ? 14 : 10;
      const pts = [[a0, rad], [a0, rad + out], [a1, rad + out], [a1, rad]].map(([t, rr]) => [cx + Math.cos(t) * rr, T.spring + Math.sin(t) * rr]);
      const c = 140 + ((k * 7 + Math.floor(a)) % 18);
      shape(g, pts, css([c + 6, c, c - 12]), 'rgba(20,16,18,.7)', 0.8);
    }
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, T.spring, rad - 1.5, PI, 0);
    g.stroke();
  }
  for (const [lx, ly] of T.lamps) hangLamp(g, lx, ly, ly - 22);
}
// An iron lamp hung on a chain: cap, cage, lit glass. y its glass's middle; from where the chain is fixed.
function hangLamp(g, x, y, from) {
  seg(g, IRON, 0.9, [[x, from], [x, y - 9]]);
  shape(g, [[x - 6, y - 7], [x, y - 12], [x + 6, y - 7]], IRON);
  shape(g, [[x - 5, y - 7], [x + 5, y - 7], [x + 4, y + 7], [x - 4, y + 7]], IRON);
  shape(g, [[x - 3.4, y - 5], [x + 3.4, y - 5], [x + 2.8, y + 5], [x - 2.8, y + 5]], '#ffd88a');
  ell(g, '#fff4d0', x, y, 1.3, 2.4);
  seg(g, IRON, 0.8, [[x, y - 5], [x, y + 5]]);
  shape(g, [[x - 5, y + 7], [x + 5, y + 7], [x, y + 10]], IRON);
}
// Over the storey and the roof: the gallery and its banners, the oriel, the cross gable, the dormers, the sign.
function tavernFront(g, L, r) {
  const T = TAVERN;
  const F1 = L.floors[1];
  const R = L.roof;
  const gx = R.cx;
  // The dormers (Nov 21, later, Adrian: they stood off the roof): each sits well inside the roof's face, its thatch swept down into the
  // roof's on both sides, a shadow under its eave, its foot buried in the thatch.
  for (const dx of [gx - 112, gx + 112]) {
    const foot = R.y - 12;
    const top = R.y - 44;
    const peak = top - 18;
    // The thatch swept up round it, then its cheeks.
    shape(g, [[dx - 30, foot + 4], [dx - 22, top + 6], [dx, peak - 4], [dx + 22, top + 6], [dx + 30, foot + 4]], '#8c6c38');
    g.strokeStyle = 'rgba(58,38,14,.45)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      g.moveTo(dx - 28 + k * 2, foot + 2 - k * 6);
      g.lineTo(dx - 24 + k * 2, foot - 2 - k * 6);
      g.moveTo(dx + 28 - k * 2, foot + 2 - k * 6);
      g.lineTo(dx + 24 - k * 2, foot - 2 - k * 6);
    }
    g.stroke();
    shape(g, [[dx - 14, foot], [dx - 14, top], [dx + 14, top], [dx + 14, foot]], '#d6c49c', LINE, 0.8);
    plank(g, dx - 14, top, 4, foot - top, OAK, true);
    plank(g, dx + 10, top, 4, foot - top, OAK, true);
    windowAt(g, { x: dx - 7, y: top + 5, w: 14, h: 16, lit: true }, 'daub', r, L.h);
    g.fillStyle = 'rgba(20,14,8,.4)';
    g.fillRect(dx - 14, top, 28, 5);
    shape(g, [[dx - 21, top + 3], [dx, peak], [dx + 21, top + 3], [dx + 16, top + 5], [dx, peak + 7], [dx - 16, top + 5]], ROOF.thatch, LINE, 0.8);
    g.strokeStyle = 'rgba(230,200,140,.4)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let k = 1; k < 5; k++) {
      g.moveTo(dx - 21 + k * 4.2, top + 3 - k * 3.6);
      g.lineTo(dx - 19 + k * 4.2, top + 7 - k * 3.6);
    }
    g.stroke();
    // Where it meets the roof below: the thatch tucked over its sill.
    shape(g, [[dx - 18, foot + 5], [dx - 12, foot - 2], [dx + 12, foot - 2], [dx + 18, foot + 5]], '#9e7e46', LINE, 0.6);
  }
  // The cross gable: its face of oak over limewash (tie beam, king post, raking struts), a round window lit, its thatch's thick edge.
  const gy = R.y;
  const gw = 64;
  const gh = 88;
  g.fillStyle = 'rgba(20,14,8,.3)';
  path(g, [[gx - gw - 12, gy + 2], [gx - 10, gy - gh - 10], [gx - 24, gy - gh + 6], [gx - gw - 26, gy + 2]]);
  g.fill();
  const face = [[gx - gw, gy], [gx, gy - gh], [gx + gw, gy]];
  shape(g, face, '#d6c49c');
  g.save();
  path(g, face);
  g.clip();
  patFill(g, 'plaster', 1, 0.7);
  g.fillStyle = vgrad(g, gy - gh, gy, [[0, 'rgba(20,14,10,.35)'], [1, 'rgba(20,14,10,0)']]);
  g.fillRect(gx - gw, gy - gh, gw * 2, gh);
  plank(g, gx - gw, gy - 7, gw * 2, 7, OAK);
  plank(g, gx - 3, gy - gh, 6, gh, OAK, true);
  beam(g, gx - 3, gy - 30, gx - 40, gy - 4, 4, OAK);
  beam(g, gx + 3, gy - 30, gx + 40, gy - 4, 4, OAK);
  g.restore();
  ell(g, OAK, gx, gy - 50, 11, 11);
  ell(g, '#0c0806', gx, gy - 50, 8.5, 8.5);
  g.fillStyle = vgrad(g, gy - 58, gy - 42, [[0, '#ffe6a6'], [1, '#d08038']]);
  g.beginPath();
  g.arc(gx, gy - 50, 7.4, 0, TAU);
  g.fill();
  seg(g, OAK, 1.6, [[gx - 8, gy - 50], [gx + 8, gy - 50]]);
  seg(g, OAK, 1.6, [[gx, gy - 58], [gx, gy - 42]]);
  for (const s of [-1, 1]) {
    const pts = [[gx + s * (gw + 10), gy + 4], [gx, gy - gh - 9], [gx, gy - gh + 3], [gx + s * (gw - 2), gy + 4]];
    shape(g, pts, '#8c6c38', LINE, 0.9);
    g.strokeStyle = 'rgba(230,200,140,.45)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let k = 1; k < 9; k++) {
      const u = k / 9;
      const px = mix(gx + s * (gw + 4), gx, u);
      const py = mix(gy + 4, gy - gh - 3, u);
      g.moveTo(px, py - 3);
      g.lineTo(px + s * 2, py + 4);
    }
    g.stroke();
  }
  shape(g, [[gx - 4, gy - gh - 9], [gx, gy - gh - 22], [gx + 4, gy - gh - 9]], OAK, LINE, 0.8);
  // The oriel: a box of leaded lights out over the gallery on corbels, a small lead roof on it.
  {
    const ow = 60;
    const ot = F1.y + 14;
    const ob = F1.y + F1.h - 30;
    plank(g, gx - ow / 2 - 4, ot - 6, ow + 8, ob - ot + 12, OAK);
    for (const [wx, ww] of [[gx - ow / 2 + 2, 26], [gx + 2, 26]]) windowAt(g, { x: wx, y: ot + 2, w: ww - 4, h: ob - ot - 6, lit: true }, 'daub', r, L.h);
    shape(g, [[gx - ow / 2 - 8, ot - 6], [gx + ow / 2 + 8, ot - 6], [gx + ow / 2 + 2, ot - 14], [gx - ow / 2 - 2, ot - 14]], '#5a6470', LINE, 0.8);
    seg(g, 'rgba(220,230,240,.35)', 1, [[gx - ow / 2 - 2, ot - 13], [gx + ow / 2 + 2, ot - 13]]);
    for (const cx of [gx - ow / 2 + 4, gx, gx + ow / 2 - 4]) shape(g, [[cx - 4, ob + 6], [cx + 4, ob + 6], [cx + 1.5, ob + 14], [cx - 1.5, ob + 14]], OAK, LINE, 0.6);
  }
  // The gallery: a deck on the jetty, turned balusters, a rail, two banners hung over the piers.
  {
    const a = F1.x + 6;
    const b = F1.x + F1.w - 6;
    plank(g, a - 2, T.deck - 4, b - a + 4, 7, WOOD);
    for (let px = a + 2; px < b - 2; px += 8) {
      plank(g, px, T.rail + 4, 3, T.deck - T.rail - 8, '#6a4a30', true);
      ell(g, '#7a5838', px + 1.5, T.rail + 12, 2.4, 1.6);
      ell(g, 'rgba(255,220,180,.2)', px + 2.2, T.rail + 11.4, 0.8, 0.8);
    }
    for (const px of [a, (a + b) / 2 - 3, b - 6]) plank(g, px, T.rail - 4, 6, T.deck - T.rail, OAK, true);
    plank(g, a - 3, T.rail, b - a + 6, 5, WOOD);
    seg(g, 'rgba(255,220,180,.3)', 0.8, [[a - 3, T.rail + 0.6], [b + 3, T.rail + 0.6]]);
    for (const [i, px] of [[0, T.piers[1]], [1, T.piers[3]]]) {
      const cx = px + T.PW / 2;
      const col = ['#8a3b2b', '#3e5878'][i];
      const top = T.rail + 2;
      const bot = T.spring - 12;
      shape(g, [[cx - 10, top], [cx + 10, top], [cx + 10, bot], [cx, bot - 7], [cx - 10, bot]], col, LINE, 0.8);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(cx - 10, top, 4, bot - top);
      g.fillStyle = 'rgba(255,230,200,.14)';
      g.fillRect(cx + 5, top, 3, bot - top - 4);
      seg(g, '#c9a24a', 1.4, [[cx - 10, top + 4], [cx + 10, top + 4]]);
      seg(g, 'rgba(240,220,170,.85)', 1.6, [[cx, bot - 14], [cx, top + 14], [cx - 5, top + 9]]);
      seg(g, 'rgba(240,220,170,.85)', 1.6, [[cx, top + 20], [cx + 5, top + 14]]);
    }
  }
  sign(g, T.x0 - 18, T.spring - 22, 'tavern');
}
// Logs laid up with chinking between, round in the light, their ends crossing out at both corners.
// ---------- The blacksmith's (Nov 22, Adrian: in the tavern's old place, the first of the blacksmiths where you level your gear; you go
// in, an old man, Vador, sitting inside). Mine, unseen: outside, a stone ground floor with the forge's open bay on its left (the hearth
// under its hood, the bellows, tools on the back wall), a daub storey, a wide stone stack, the anvil sign by the door; out front the
// anvil on its stump, the quench tub, the grindstone, bar iron against the wall (`PROPS`). Inside (forge.js bakes `paintForgeRoom`):
// the hearth and hood, the bellows, the anvil, the quench trough, the tool wall, the bench and vise, the coal heap, his stool. ----------
const SMITHY = HOUSES.find((h) => h.smithy);
export const FORGE_BAY = SMITHY && { x0: SMITHY.x + 16, x1: SMITHY.x + 146, top: baseOf(SMITHY) - 86, base: baseOf(SMITHY), hearth: SMITHY.x + 58 };
// Tongs hanging from a rail at (x, y): two long reins from a pivot, the jaws at the bottom.
function tongs(g, x, y, len) {
  seg(g, IRON, 1.3, [[x, y], [x - 2.5, y + len]]);
  seg(g, IRON, 1.3, [[x, y], [x + 2.5, y + len]]);
  ell(g, '#55504a', x, y + len * 0.72, 1.4, 1.4);
  seg(g, IRON, 1.6, [[x - 2.5, y + len], [x - 1, y + len + 5]]);
  seg(g, IRON, 1.6, [[x + 2.5, y + len], [x + 1, y + len + 5]]);
}
// A hammer hanging head down from a peg at (x, y).
function hammerHung(g, x, y, len, head) {
  seg(g, '#6a4a30', 2, [[x, y], [x, y + len]]);
  plank(g, x - head / 2, y + len, head, 5, '#3a3a3e');
  seg(g, 'rgba(255,230,200,.35)', 0.8, [[x - head / 2, y + len + 0.6], [x + head / 2, y + len + 0.6]]);
}
// Bellows from x0 to x1, top at y: two boards and the leather between, the nozzle to the left.
function bellows(g, x0, x1, y, r) {
  const w = x1 - x0;
  plank(g, x0, y, w, 4, OAK);
  shape(g, [[x0 + 2, y + 4], [x1 - 2, y + 4], [x1 - 6, y + 15], [x0 + 6, y + 17]], '#5a3a22', LINE, 0.7);
  for (let k = 1; k < 4; k++) seg(g, 'rgba(20,10,6,.45)', 0.7, [[x0 + 4 + k * 2, y + 4 + k * 3.4], [x1 - 4 - k * 2, y + 4 + k * 3.2]]);
  plank(g, x0 + 4, y + 16, w - 8, 4, OAK);
  shape(g, [[x0 - 10, y + 9], [x0 + 2, y + 6], [x0 + 2, y + 13]], IRON, LINE, 0.6);
}
function forgeBay(g, L, r) {
  const { x0, x1, top, base, hearth: hx } = FORGE_BAY;
  g.save();
  g.beginPath();
  g.rect(x0, top, x1 - x0, base - top);
  g.clip();
  // The room in its own dark, the back wall's stone barely there, warmer low down.
  masonry(g, x0, top, x1 - x0, base - top, r, { mortar: '#120c0a', tone: 60, spread: 20, course: 8, vary: 4 });
  g.fillStyle = vgrad(g, top, base, [[0, 'rgba(12,7,5,.92)'], [0.6, 'rgba(34,14,6,.6)'], [1, 'rgba(46,18,6,.42)']]);
  g.fillRect(x0, top, x1 - x0, base - top);
  // The hood over the hearth, up into the stack.
  shape(g, [[hx - 32, base - 44], [hx + 32, base - 44], [hx + 15, top], [hx - 15, top]], '#3a302a', LINE, 0.9);
  g.fillStyle = 'rgba(255,150,70,.3)';
  g.fillRect(hx - 32, base - 45, 64, 2);
  // The hearth: a stone bed, the coals in its hollow (they breathe live, `drawLarchLive`).
  masonry(g, hx - 28, base - 34, 56, 34, r, { mortar: '#24140e', tone: 74, spread: 20, course: 7, vary: 3 });
  // Fired brick, soot-dark at the top.
  g.fillStyle = 'rgba(150,60,34,.42)';
  g.fillRect(hx - 28, base - 34, 56, 34);
  g.fillStyle = vgrad(g, base - 34, base - 20, [[0, 'rgba(16,8,6,.6)'], [1, 'rgba(16,8,6,0)']]);
  g.fillRect(hx - 28, base - 34, 56, 14);
  shape(g, [[hx - 22, base - 35], [hx + 22, base - 35], [hx + 18, base - 31], [hx - 18, base - 31]], '#1a0a06');
  for (let k = 0; k < 9; k++) ell(g, k % 3 ? '#c8461a' : '#ff9a3a', hx - 17 + k * 4.3 + r() * 2, base - 35 + r(), 2.4, 1.3);
  // The bellows right of it on two posts, the lever's pole up into the dark.
  for (const px of [hx + 46, hx + 64]) plank(g, px, base - 22, 4, 22, OAK, true);
  bellows(g, hx + 36, hx + 76, base - 44, r);
  beam(g, hx + 56, base - 46, hx + 64, top + 8, 3, '#5a3e28');
  // Tools on the back wall: a rail, tongs and hammers.
  plank(g, hx + 30, top + 14, x1 - hx - 36, 3, OAK);
  tongs(g, hx + 36, top + 17, 26);
  hammerHung(g, hx + 48, top + 17, 14, 8);
  tongs(g, hx + 60, top + 17, 22);
  hammerHung(g, hx + 72, top + 17, 11, 10);
  g.restore();
  // The lintel: one heavy oak beam; the jambs in dressed stone.
  for (const jx of [x0 - 7, x1 + 1]) for (let y = base; y > top + 2; y -= 14) drawStone(g, jx, y - 13, 6, 12.5, [150, 146, 136], r);
  plank(g, x0 - 9, top - 9, x1 - x0 + 18, 10, OAK);
  g.fillStyle = 'rgba(10,6,4,.5)';
  g.fillRect(x0, top + 1, x1 - x0, 5);
}

// Inside, baked once at the zoom (forge.js): the floor at y 0, x from 0 to R.w, the ceiling at -R.ceil. R: forge.js `FORGE_ART`.
// Nov 22, later (Adrian: triple A, the War Room's light): painted at full daylight, flat shapes, no dark baked in: forge.js multiplies its
// light map over this and everyone in the room. What's here: a timber frame (posts, the top plate, a rail, braces) over rubble below and
// daub above, smoke-stained toward the beams; the chimney breast in dressed stone with the iron hood and the fired-brick hearth; the coal
// bin, the bellows, the slack tub, the anvil, blades and a bear trap on the wall, chains, horseshoes, the bench and its tools, his stool and
// cask; shadows on the wall thrown away from the fire. Mine, unseen.
export function paintForgeRoom(g, R) {
  const r = seeded(5150);
  const { w, ceil: H, hearth: hx } = R;
  const RAIL = -88;
  const PLATE = -H + 16;
  const BREAST = [hx - 70, hx + 70];
  const POSTS = [0, BREAST[0] - 16, BREAST[1] + 2, w - 14];
  // ---- The wall: rubble to the rail, daub over it, the breast's dressed stone. ----
  masonry(g, -20, RAIL, w + 40, -RAIL, r, { mortar: '#4a4038', tone: 112, spread: 34, course: 7, vary: 8 });
  g.fillStyle = '#b4a48a';
  g.fillRect(-20, PLATE, w + 40, RAIL - PLATE);
  g.beginPath();
  g.rect(-20, PLATE, w + 40, RAIL - PLATE);
  patFill(g, 'plaster', 1, 0.6);
  // Old patches, cracks and damp in the daub.
  for (let i = 0; i < 9; i++) {
    const px = 20 + r() * (w - 40);
    if (px > BREAST[0] - 20 && px < BREAST[1] + 20) continue;
    const py = PLATE + 20 + r() * (RAIL - PLATE - 40);
    ell(g, `rgba(${r() < 0.5 ? '120,104,84' : '196,184,160'},.35)`, px, py, 10 + r() * 18, 6 + r() * 9, r());
    seg(g, 'rgba(70,56,44,.5)', 0.7, [[px, py], [px + (r() - 0.5) * 18, py + 6 + r() * 8], [px + (r() - 0.5) * 24, py + 14 + r() * 10]]);
  }
  // Smoke up the wall toward the beams, heaviest round the breast.
  g.fillStyle = vgrad(g, PLATE, RAIL, [[0, 'rgba(40,30,24,.55)'], [1, 'rgba(40,30,24,0)']]);
  g.fillRect(-20, PLATE, w + 40, RAIL - PLATE);
  // Shadows the fire throws onto the wall, away from it, soft (three passes), before anything that stands in front.
  const throwShadow = (x0, x1, h) => {
    const cx = (x0 + x1) / 2;
    const sh = (cx - hx) * 0.32;
    for (const [k, a] of [[1.55, 0.12], [1.4, 0.12], [1.25, 0.14]]) {
      shape(g, [[x0 + 2, 0], [x1 - 2, 0], [x1 + sh * k, -h * k], [x0 + sh * k * 0.8, -h * k]], `rgba(30,18,12,${a})`);
    }
  };
  throwShadow(R.coal - 28, R.coal + 28, 30);
  throwShadow(R.bellows - 4, R.bellows + 60, 84);
  throwShadow(R.trough - 16, R.trough + 16, 24);
  throwShadow(R.anvil - 24, R.anvil + 24, 38);
  throwShadow(R.vador - 14, R.vador + 14, 22);
  throwShadow(R.cask - 11, R.cask + 11, 30);
  throwShadow(R.bench, w - 6, 40);
  // The breast: dressed stone from the floor through the ceiling, soot spreading up it from the hood.
  masonry(g, BREAST[0], -H - 20, BREAST[1] - BREAST[0], H + 20, r, { mortar: '#3a342e', tone: 128, spread: 22, course: 10, vary: 4, quoins: BREAST });
  g.fillStyle = vgrad(g, -H, -60, [[0, 'rgba(24,18,14,.75)'], [0.6, 'rgba(24,18,14,.45)'], [1, 'rgba(24,18,14,.05)']]);
  g.fillRect(BREAST[0], -H, BREAST[1] - BREAST[0], H - 60);
  // ---- The timber frame. ----
  for (const px of POSTS) plank(g, px, PLATE, 14, -PLATE, '#5a3e28', true);
  for (const [a, b] of [[POSTS[0] + 14, POSTS[1]], [POSTS[2] + 14, POSTS[3]]]) {
    plank(g, a, RAIL - 6, b - a, 9, '#5a3e28');
    // A brace in each daub panel.
    beam(g, a + 4, RAIL - 6, a + 50, PLATE + 16, 7, '#4e3624');
    beam(g, b - 4, RAIL - 6, b - 50, PLATE + 16, 7, '#4e3624');
  }
  // The top plate and the joists over it, the boards dark between them.
  g.fillStyle = '#2a1e16';
  g.fillRect(-20, -H - 20, w + 40, PLATE + H + 20);
  for (let x = 8; x < w; x += 46) {
    if (x > BREAST[0] - 10 && x < BREAST[1] - 4) continue;
    plank(g, x, -H - 20, 12, PLATE + H + 20, '#4a3424', true);
  }
  plank(g, -20, PLATE, w + 40, 16, '#5a3e28');
  for (let x = 30; x < w; x += 80) ell(g, '#3a3632', x, PLATE + 8, 1.6, 1.6);
  // Horseshoes nailed along the plate, points down for luck's sake; chains off it.
  for (let k = 0; k < 4; k++) {
    const sx = 52 + k * 22;
    g.strokeStyle = '#5a5a60';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(sx, PLATE + 30, 6, PI * 0.2, PI * 0.8, true);
    g.stroke();
  }
  for (const [cx, len] of [[POSTS[1] - 30, 52], [R.anvil + 22, 40]]) {
    for (let y = PLATE + 16; y < PLATE + 16 + len; y += 6) ell(g, '#4a4a50', cx, y + 3, 1.6, 2.8);
    g.strokeStyle = '#4a4a50';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx + 3, PLATE + 20 + len, 4, PI * 0.9, PI * 2.2);
    g.stroke();
  }
  // ---- The door you came in by, the morning in its cracks; the window high on the left. ----
  const [dx, dw, dh] = R.door;
  plank(g, dx - 8, -dh - 8, dw + 16, 8, '#5a3e28');
  for (const jx of [dx - 8, dx + dw]) plank(g, jx, -dh, 8, dh, '#5a3e28', true);
  for (let k = 0; k < 4; k++) plank(g, dx + (k * dw) / 4, -dh, dw / 4, dh, ['#7a5a3c', '#84603e', '#76563a', '#805e3e'][k], true);
  for (let k = 1; k < 4; k++) seg(g, 'rgba(230,238,252,.7)', 0.9, [[dx + (k * dw) / 4, -dh + 3], [dx + (k * dw) / 4, -3]]);
  strap(g, dx + 2, dx + dw - 6, -dh + 14);
  strap(g, dx + 2, dx + dw - 6, -18);
  ell(g, IRON, dx + dw - 7, -dh / 2, 2.4, 2.4);
  const [wx, wy, ww, wh] = R.window;
  plank(g, wx - 5, wy - 5, ww + 10, wh + 10, '#5a3e28');
  g.fillStyle = '#c8d8ea';
  g.fillRect(wx, wy, ww, wh);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(wx, wy, ww, wh * 0.4);
  seg(g, '#3a2818', 2, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]]);
  seg(g, '#3a2818', 2, [[wx, wy + wh / 2], [wx + ww, wy + wh / 2]]);
  plank(g, wx - 8, wy + wh + 4, ww + 16, 5, '#5a3e28');
  // ---- The coal bin: a plank box heaped over, a shovel in it. ----
  const cb = R.coal;
  for (let k = 0; k < 3; k++) plank(g, cb - 26, -26 + k * 8.6, 52, 8.6, ['#6a4a30', '#5e4229', '#664830'][k]);
  for (const px of [cb - 28, cb + 23]) plank(g, px, -30, 5, 30, '#4e3624', true);
  shape(g, [[cb - 25, -26], [cb - 16, -38], [cb - 2, -44], [cb + 14, -39], [cb + 24, -26]], '#1e1c22', LINE, 0.8);
  for (let k = 0; k < 16; k++) ell(g, k % 2 ? '#2e2c34' : '#3e3c46', cb - 20 + r() * 40, -29 - r() * 11, 2.6, 1.8);
  beam(g, cb + 8, -36, cb + 24, -82, 2.4, '#7a5a3a');
  shape(g, [[cb + 2, -32], [cb + 14, -36], [cb + 11, -44], [cb + 1, -42]], '#5a5a60', LINE, 0.6);
  // ---- The bellows on their frame, the leather in folds, the rocker's pole and chain. ----
  const bx = R.bellows;
  for (const px of [bx + 6, bx + 48]) plank(g, px, -50, 6, 50, '#5a3e28', true);
  plank(g, bx + 2, -54, 56, 5, '#5a3e28');
  plank(g, bx, -80, 62, 5, '#6a4a30');
  shape(g, [[bx + 2, -75], [bx + 60, -75], [bx + 54, -60], [bx + 8, -58]], '#7a4e2e', LINE, 0.8);
  for (let k = 1; k < 4; k++) seg(g, 'rgba(40,20,10,.5)', 0.8, [[bx + 4 + k * 2, -75 + k * 4], [bx + 58 - k * 2, -75 + k * 4]]);
  plank(g, bx + 6, -59, 50, 5, '#6a4a30');
  shape(g, [[bx + 62, -70], [hx - 50, -64], [hx - 50, -59], [bx + 62, -64]], '#4a4a50', LINE, 0.7);
  beam(g, bx + 30, -82, bx + 4, -150, 3.4, '#6a4a30');
  for (let y = -150; y > PLATE + 16; y -= 6) ell(g, '#4a4a50', bx + 4, y, 1.4, 2.6);
  // ---- The hearth: fired brick, waist high; the coal bed in its top; the tuyere's mouth; a poker leaning. ----
  const brick = (x, y, bw, bh) => {
    for (let row = 0, yy = y + bh; yy > y; row++, yy -= 8) {
      for (let xx = x - (row % 2) * 9; xx < x + bw; xx += 18) {
        const x0 = Math.max(x, xx);
        const x1 = Math.min(x + bw, xx + 18);
        const c = 94 + r() * 20;
        shape(g, [[x0 + 0.6, yy - 7.4], [x1 - 0.6, yy - 7.4], [x1 - 0.6, yy - 0.6], [x0 + 0.6, yy - 0.6]], css([c, c * 0.5, c * 0.4]));
        g.fillStyle = 'rgba(255,220,190,.25)';
        g.fillRect(x0 + 0.6, yy - 7.4, x1 - x0 - 1.2, 1);
      }
    }
  };
  g.fillStyle = '#3a2620';
  g.fillRect(hx - 54, -48, 108, 48);
  brick(hx - 54, -48, 108, 48);
  g.fillStyle = vgrad(g, -48, -30, [[0, 'rgba(20,10,6,.6)'], [1, 'rgba(20,10,6,0)']]);
  g.fillRect(hx - 54, -48, 108, 18);
  plank(g, hx - 58, -52, 116, 6, '#4a4a50');
  shape(g, [[hx - 40, -53], [hx + 40, -53], [hx + 34, -46], [hx - 34, -46]], '#1a0a06');
  for (let k = 0; k < 18; k++) ell(g, k % 3 ? '#b83c16' : '#ff8a30', hx - 34 + k * 4 + r() * 2, -52 + r() * 1.5, 2.6, 1.4);
  ell(g, '#1a1a1e', hx - 50, -62, 4, 4);
  beam(g, hx + 36, -50, hx + 50, -4, 2.2, '#3a3a40');
  // ---- The hood: riveted sheet iron, broad over the fire, narrowing into the breast; its lip catches the coals. ----
  shape(g, [[hx - 64, -74], [hx + 64, -74], [hx + 30, -150], [hx - 30, -150]], '#4a4a52', LINE, 1.2);
  g.fillStyle = vgrad(g, -150, -74, [[0, 'rgba(10,8,8,.55)'], [1, 'rgba(10,8,8,0)']]);
  g.beginPath();
  g.moveTo(hx - 64, -74);
  g.lineTo(hx + 64, -74);
  g.lineTo(hx + 30, -150);
  g.lineTo(hx - 30, -150);
  g.closePath();
  g.fill();
  for (const t of [0.25, 0.6]) seg(g, 'rgba(20,18,20,.6)', 1, [[hx - 64 + 34 * t * 2.2, -74 - 76 * t], [hx + 64 - 34 * t * 2.2, -74 - 76 * t]]);
  for (let k = 0; k < 9; k++) ell(g, '#6a6a72', hx - 56 + k * 14, -78, 1.3, 1.3);
  plank(g, hx - 68, -78, 136, 6, '#3a3a40');
  seg(g, 'rgba(255,190,140,.6)', 1.2, [[hx - 66, -72.5], [hx + 66, -72.5]]);
  // ---- The slack tub: a cut barrel of dark water, a rag over its rim. ----
  barrel(g, R.trough - 16, -24, 32, 24);
  g.fillStyle = '#22323c';
  g.fillRect(R.trough - 13, -25, 26, 3);
  seg(g, 'rgba(200,220,236,.55)', 0.8, [[R.trough - 10, -24.6], [R.trough + 6, -24.6]]);
  shape(g, [[R.trough + 8, -25], [R.trough + 16, -25], [R.trough + 17, -12], [R.trough + 12, -14]], '#8a6a4a', LINE, 0.6);
  // ---- The anvil on its stump, horn to the fire, hardy hole, a hammer and tongs on it. ----
  const ax = R.anvil;
  logV(g, ax - 13, -28, 1, 26);
  g.fillStyle = IRON;
  g.fillRect(ax - 14, -18, 28, 3);
  shape(g, [[ax - 30, -42], [ax + 16, -42], [ax + 28, -36], [ax + 14, -33], [ax + 10, -30], [ax - 14, -30], [ax - 20, -35]], '#4a4a54', LINE, 1);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(ax - 12, -36, 22, 6);
  seg(g, 'rgba(255,230,200,.6)', 1.2, [[ax - 28, -41.3], [ax + 16, -41.3]]);
  g.fillStyle = '#141416';
  g.fillRect(ax + 8, -41, 3, 2);
  seg(g, '#7a5a3a', 2.2, [[ax - 10, -44], [ax + 18, -47]]);
  plank(g, ax - 15, -49, 7, 9, '#4a4a54');
  seg(g, '#3a3a40', 1.2, [[ax - 26, -43], [ax - 40, -36]]);
  seg(g, '#3a3a40', 1.2, [[ax - 24, -43], [ax - 39, -38]]);
  // ---- On the wall right of the breast: finished blades on pegs, a big bear trap hung open (a trappers' village). ----
  for (let k = 0; k < 3; k++) {
    const kx = R.blades + k * 20;
    plank(g, kx - 1.5, -170, 3, 3, IRON);
    shape(g, [[kx - 2.6, -166], [kx + 2.6, -166], [kx + 2.6, -122 + k * 5], [kx, -113 + k * 5], [kx - 2.6, -122 + k * 5]], '#9a9aa2', LINE, 0.7);
    seg(g, 'rgba(255,245,230,.55)', 0.6, [[kx + 1.4, -164], [kx + 1.4, -124 + k * 5]]);
    plank(g, kx - 5, -166, 10, 3, '#7a5a3a');
  }
  // The trap hangs closed by its chain: Emman's one design (trap.js), shut, its springs out either side.
  const tx = R.trap;
  const ty = -150;
  for (let y = -170; y < ty - 20; y += 6) ell(g, '#4a4a52', tx, y, 1.4, 2.6);
  g.save();
  g.translate(tx, ty);
  g.scale(1.4, 1.4);
  paintTrap(g, true, false);
  g.restore();
  // ---- The tool wall over the bench: a rail of tongs and hammers, a shelf of shoes and hoops. ----
  const tl = R.tools;
  plank(g, tl, -126, w - tl - 16, 4, '#5a3e28');
  for (let k = 0; k < 6; k++) {
    const x = tl + 12 + k * 13;
    if (k % 2) hammerHung(g, x, -122, 15 + (k % 3) * 3, 9 + (k % 2) * 3);
    else tongs(g, x, -122, 26 + (k % 3) * 4);
  }
  plank(g, tl - 4, -176, w - tl - 10, 5, '#5a3e28');
  for (const sx of [tl + 4, w - 30]) beam(g, sx, -171, sx + 12, -158, 3, '#4e3624');
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = '#5a5a60';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(tl + 6 + k * 9, -182, 4, PI * 0.2, PI * 0.8, true);
    g.stroke();
  }
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = '#4a4a50';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(tl + 44 + k * 5, -188, 8, 11, 0, 0, TAU);
    g.stroke();
  }
  // ---- The bench: a thick top, a vise at its end, a file, a half-made blade, iron bars under it. ----
  const bn = R.bench;
  for (let k = 0; k < 4; k++) seg(g, k % 2 ? '#4a4a50' : '#3a3a40', 2.4, [[bn + 12 + k * 5, -2], [bn + 18 + k * 5, -28]]);
  plank(g, bn, -40, w - bn - 6, 8, '#6a4a30');
  for (const lx of [bn + 6, w - 16]) plank(g, lx, -32, 6, 32, '#4e3624', true);
  shape(g, [[bn + 2, -56], [bn + 16, -56], [bn + 16, -40], [bn + 2, -40]], '#4a4a54', LINE, 0.7);
  seg(g, IRON, 1.6, [[bn - 4, -50], [bn + 22, -50]]);
  shape(g, [[bn + 26, -42], [bn + 56, -43], [bn + 62, -41], [bn + 26, -40.6]], '#9a9aa2', LINE, 0.6);
  // ---- His stool and the cask with his cup (he's drawn live, larchfolk.js `drawVador`). ----
  const vx = R.vador;
  plank(g, vx - 12, -22, 24, 4, '#7a5a3a');
  for (const [a, b] of [[-10, -14], [10, 14]]) beam(g, vx + a, -18, vx + b, 0, 2.6, '#5a3e28');
  barrel(g, R.cask - 11, -30, 22, 30);
  shape(g, [[R.cask - 4, -37], [R.cask + 3, -37], [R.cask + 3, -30], [R.cask - 4, -30]], '#8a7a6a', LINE, 0.6);
  // ---- The skirting and the floor line: the wall comes down to the floor (flat floors); the ground below in the dark. ----
  g.fillStyle = vgrad(g, -22, 0, [[0, 'rgba(20,14,10,0)'], [1, 'rgba(20,14,10,.45)']]);
  g.fillRect(-20, -22, w + 40, 22);
  g.fillStyle = '#1a1310';
  g.fillRect(-20, 0, w + 40, 40);
  seg(g, 'rgba(255,214,170,.45)', 1, [[-20, 0.5], [w + 20, 0.5]]);
}
function logWall(g, F, r) {
  const { x, y, w, h } = F;
  const lh = 11;
  g.fillStyle = '#b4a486';
  g.fillRect(x, y, w, h);
  for (let ly = y + h; ly > y + 1; ly -= lh) {
    const top = Math.max(y, ly - lh);
    const c = top + (ly - top) / 2;
    const rad = (ly - top) / 2 - 0.6;
    const odd = Math.round((ly - y) / lh) % 2;
    // Nov 30 (Adrian: the corners had gaps): each log runs on past the corner to its own end, so the crossed ends sit on bark, not on air.
    const [el, er] = [x - (odd ? 7 : 4) - r() * 2, x + w + (odd ? 7 : 4) + r() * 2];
    g.beginPath();
    g.roundRect(el, c - rad, er - el, rad * 2, rad * 0.8);
    g.fillStyle = vgrad(g, c - rad, c + rad, [[0, '#94704a'], [0.35, '#704e32'], [1, '#2e2014']]);
    g.fill();
    patFill(g, 'fiber', 0.55, 0.45);
    g.strokeStyle = 'rgba(24,14,8,.7)';
    g.lineWidth = 0.6;
    g.stroke();
    for (const ex of [el, er]) woodEnd(g, ex, c, rad + 0.3, r);
  }
}
function windowAt(g, W, kind, r, h) {
  const { x, y, w, h: hh, lit } = W;
  // Shutters folded back, plank and Z-brace, strap hinges.
  const tint = ['#5a3c26', '#5a3c26', '#6a3a2e', '#4e5636'][Math.floor(r() * 4)];
  for (const sx of [x - 15, x + w + 3]) {
    for (let k = 0; k < 3; k++) plank(g, sx + k * 4, y - 1, 4, hh + 2, tint, true);
    beam(g, sx + 1, y + 3, sx + 11, y + hh - 3, 2.2, tint);
    strap(g, sx + (sx < x ? 9 : 0), sx + (sx < x ? 13 : 4), y + 4);
    strap(g, sx + (sx < x ? 9 : 0), sx + (sx < x ? 13 : 4), y + hh - 4);
  }
  if (kind === 'stone') {
    drawStone(g, x - 4, y - 6, w + 8, 6, [150, 146, 136], r);
  }
  plank(g, x - 3, y - 3, w + 6, hh + 6, OAK);
  g.fillStyle = '#0c0806';
  g.fillRect(x, y, w, hh);
  if (lit) {
    g.fillStyle = vgrad(g, y, y + hh, [[0, '#ffe6a6'], [0.6, '#f2b05a'], [1, '#c2702e']]);
    g.fillRect(x + 1.5, y + 1.5, w - 3, hh - 3);
    // Leaded diamonds.
    g.save();
    g.beginPath();
    g.rect(x + 1.5, y + 1.5, w - 3, hh - 3);
    g.clip();
    g.strokeStyle = 'rgba(70,36,12,.65)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = -hh; k < w + hh; k += 5) {
      g.moveTo(x + k, y);
      g.lineTo(x + k + hh, y + hh);
      g.moveTo(x + k, y + hh);
      g.lineTo(x + k + hh, y);
    }
    g.stroke();
    g.restore();
    g.fillStyle = 'rgba(20,10,4,.35)';
    g.fillRect(x + 1.5, y + 1.5, w - 3, 2.5);
    g.fillRect(x + 1.5, y + 1.5, 2.5, hh - 3);
  } else {
    g.fillStyle = '#161a24';
    g.fillRect(x + 1.5, y + 1.5, w - 3, hh - 3);
    shape(g, [[x + 4, y + hh - 2], [x + 10, y + 2], [x + 14, y + 2], [x + 8, y + hh - 2]], 'rgba(170,190,230,.16)');
  }
  g.fillStyle = OAK;
  g.fillRect(x + w / 2 - 1, y, 2, hh);
  g.fillRect(x, y + hh / 2 - 1, w, 2);
  // The sill, and its shadow.
  if (kind === 'stone') drawStone(g, x - 5, y + hh + 1, w + 10, 5, [156, 150, 140], r);
  else plank(g, x - 5, y + hh + 1, w + 10, 4, WOOD);
  ell(g, 'rgba(10,8,12,.3)', x + w / 2, y + hh + 7, w * 0.6, 1.6);
  if (h.name === 'hessa' && W.f === 0) for (let k = 0; k < 3; k++) {
    ell(g, ['#5a7a8a', '#8a5a3a', '#6a8a5a'][k], x + 4 + k * 7, y + hh - 2, 2.4, 3.4);
    ell(g, 'rgba(255,255,255,.4)', x + 3.4 + k * 7, y + hh - 3.4, 0.6, 1.2);
  }
}
function doorAt(g, L, r) {
  const { h, base } = L;
  const D = L.door;
  const dx = D.x;
  const stone = L.floors[0].kind === 'stone';
  const arch = (pad) => {
    g.beginPath();
    g.moveTo(dx - pad, base);
    g.lineTo(dx - pad, base - 47);
    g.arc(dx + 17, base - 47, 17 + pad, PI, 0);
    g.lineTo(dx + 34 + pad, base);
    g.closePath();
  };
  if (stone) {
    for (let k = 0; k <= 8; k++) {
      const a = PI + (PI * k) / 8;
      const x0 = dx + 17 + Math.cos(a) * 18;
      const y0 = base - 47 + Math.sin(a) * 18;
      const x1 = dx + 17 + Math.cos(a) * 27;
      const y1 = base - 47 + Math.sin(a) * 27;
      const a2 = a + PI / 8;
      const x2 = dx + 17 + Math.cos(a2) * 27;
      const y2 = base - 47 + Math.sin(a2) * 27;
      const x3 = dx + 17 + Math.cos(a2) * 18;
      const y3 = base - 47 + Math.sin(a2) * 18;
      if (k < 8) shape(g, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]], css([150 + ((k * 7) % 14), 144, 132]), 'rgba(20,16,18,.7)', 0.8);
    }
    for (const jx of [dx - 9, dx + 34]) for (let y = base; y > base - 47; y -= 12) drawStone(g, jx + 0.4, y - 11.6, 8.2, 11.2, [146, 140, 128], r);
  } else {
    plank(g, dx - 6, base - 70, 6, 70, OAK, true);
    plank(g, dx + 34, base - 70, 6, 70, OAK, true);
    plank(g, dx - 8, base - 74, 50, 6, OAK);
  }
  arch(1.5);
  g.fillStyle = '#0a0705';
  g.fill();
  g.save();
  arch(0);
  g.clip();
  for (let k = 0; k < 4; k++) plank(g, dx + k * 8.5, base - 66, 8.5, 66, ['#5e3e24', '#563820', '#62422a', '#5a3a22'][k], true);
  strap(g, dx, dx + 30, base - 50);
  strap(g, dx, dx + 30, base - 14);
  g.fillStyle = vgrad(g, base - 66, base - 40, [[0, 'rgba(8,6,4,.6)'], [1, 'rgba(8,6,4,0)']]);
  g.fillRect(dx, base - 66, 34, 26);
  g.restore();
  g.strokeStyle = '#3a3430';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(dx + 27, base - 30, 2.6, 0, TAU);
  g.stroke();
  // The doorstep, worn.
  drawStone(g, dx - 5, base - 3, 44, 5, [146, 142, 134], r);
  if (h.lantern) lantern(g, L.lantern[0], L.lantern[1], true);
  // Dec 6: the bakery's and the leather shop's names are on boards over their doors now (`shopFront`).
  if ((h.sign || h.bakery) && h.name !== 'cottage' && h.name !== 'tanner') sign(g, dx - 30, base - 84, h.name);
}
export function lantern(g, x, y, lit) {
  seg(g, IRON, 1.6, [[x - 12, y - 18], [x, y - 18], [x, y - 12]]);
  seg(g, IRON, 1.2, [[x - 12, y - 8], [x - 4, y - 18]]);
  shape(g, [[x - 5, y - 12], [x + 5, y - 12], [x + 4, y + 5], [x - 4, y + 5]], IRON);
  shape(g, [[x - 3.5, y - 9.5], [x + 3.5, y - 9.5], [x + 2.8, y + 3], [x - 2.8, y + 3]], lit ? '#ffd88a' : '#2a2a30');
  if (lit) ell(g, '#fff4d0', x, y - 2, 1.4, 2.6);
  shape(g, [[x - 6, y - 12], [x, y - 17], [x + 6, y - 12]], IRON);
}
// A hanging sign: on an iron bracket, the trade burnt into it.
function sign(g, x, y, name) {
  seg(g, IRON, 2, [[x + 30, y], [x - 10, y]]);
  seg(g, IRON, 1.2, [[x + 30, y + 10], [x + 14, y]]);
  seg(g, IRON, 0.8, [[x - 6, y], [x - 6, y + 4]]);
  seg(g, IRON, 0.8, [[x + 16, y], [x + 16, y + 4]]);
  plank(g, x - 12, y + 4, 34, 22, '#7a5a3a');
  g.strokeStyle = '#2a1a0e';
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  g.beginPath();
  if (name === 'tavern') {
    // A tankard with its head of foam.
    g.moveTo(x - 1, y + 11);
    g.lineTo(x - 1, y + 23);
    g.lineTo(x + 11, y + 23);
    g.lineTo(x + 11, y + 11);
    g.moveTo(x + 11, y + 13);
    g.quadraticCurveTo(x + 17, y + 14, x + 11, y + 20);
    g.moveTo(x - 2, y + 11);
    g.quadraticCurveTo(x + 1, y + 6, x + 4, y + 9);
    g.quadraticCurveTo(x + 7, y + 5, x + 12, y + 11);
  } else if (name === 'tanner') {
    // A jacket: the leather shop (Nov 21, later).
    g.moveTo(x + 1, y + 8);
    g.lineTo(x - 5, y + 12);
    g.lineTo(x - 3, y + 17);
    g.lineTo(x, y + 15);
    g.lineTo(x, y + 24);
    g.lineTo(x + 10, y + 24);
    g.lineTo(x + 10, y + 15);
    g.lineTo(x + 13, y + 17);
    g.lineTo(x + 15, y + 12);
    g.lineTo(x + 9, y + 8);
    g.lineTo(x + 5, y + 13);
    g.closePath();
    g.moveTo(x + 5, y + 13);
    g.lineTo(x + 5, y + 24);
  } else if (name === 'forge') {
    // An anvil, a hammer raised over it: the blacksmith's (Nov 22).
    g.moveTo(x - 5, y + 16);
    g.lineTo(x + 15, y + 16);
    g.lineTo(x + 11, y + 19);
    g.lineTo(x + 8, y + 19);
    g.lineTo(x + 9, y + 23);
    g.lineTo(x + 1, y + 23);
    g.lineTo(x + 2, y + 19);
    g.lineTo(x - 1, y + 19);
    g.closePath();
    g.moveTo(x + 12, y + 13);
    g.lineTo(x + 3, y + 7);
    g.moveTo(x + 1, y + 6);
    g.lineTo(x + 5, y + 10);
  } else if (name === 'hessa') {
    // A mortar and its pestle, a leaf over it: the herbalist's (Nov 23).
    g.moveTo(x - 3, y + 15);
    g.quadraticCurveTo(x + 5, y + 27, x + 13, y + 15);
    g.closePath();
    g.moveTo(x + 2, y + 22);
    g.lineTo(x + 1, y + 24);
    g.lineTo(x + 9, y + 24);
    g.lineTo(x + 8, y + 22);
    g.moveTo(x + 7, y + 16);
    g.lineTo(x + 14, y + 7);
    g.moveTo(x - 2, y + 11);
    g.quadraticCurveTo(x, y + 5, x + 6, y + 6);
    g.quadraticCurveTo(x + 3, y + 11, x - 2, y + 11);
  } else if (name === 'cottage') {
    // A loaf and a pretzel: the bakehouse.
    g.moveTo(x - 4, y + 22);
    g.quadraticCurveTo(x - 4, y + 13, x + 5, y + 13);
    g.quadraticCurveTo(x + 14, y + 13, x + 14, y + 22);
    g.closePath();
    g.moveTo(x, y + 17);
    g.lineTo(x + 2, y + 15);
    g.moveTo(x + 4, y + 17);
    g.lineTo(x + 6, y + 15);
    g.moveTo(x + 8, y + 17);
    g.lineTo(x + 10, y + 15);
  } else {
    g.moveTo(x + 5, y + 22);
    g.lineTo(x + 5, y + 14);
    g.lineTo(x - 3, y + 7);
    g.moveTo(x + 5, y + 14);
    g.lineTo(x + 13, y + 7);
    g.moveTo(x + 1, y + 11);
    g.lineTo(x - 3, y + 12);
    g.moveTo(x + 9, y + 11);
    g.lineTo(x + 13, y + 12);
  }
  g.stroke();
  g.lineCap = 'butt';
}
function roofPath(g, R) {
  const a = R.cx - R.ridge / 2;
  const b = R.cx + R.ridge / 2;
  const top = R.y - R.rh;
  // The hips sag a little; a hip end's own edges bulge instead (`bulge` -1), so they tuck under the front slope with no gap between.
  const s = R.bulge ?? 1;
  g.beginPath();
  g.moveTo(R.rl, R.y + 4);
  g.quadraticCurveTo((R.rl + a) / 2 + 6 * s, (R.y + top) / 2 + 7 * s, a, top);
  g.lineTo(b, top);
  g.quadraticCurveTo((b + R.rr) / 2 - 6 * s, (R.y + top) / 2 + 7 * s, R.rr, R.y + 4);
  g.closePath();
}
const ROOF = { thatch: '#9e7e46', shingle: '#5a4434', sod: '#4f6c30' };
function roof(g, L, r) {
  const { h } = L;
  const R = L.roof;
  const kind = h.roofc || 'thatch';
  const top = R.y - R.rh;
  roofPath(g, R);
  g.fillStyle = ROOF[kind];
  g.fill();
  g.save();
  g.clip();
  if (kind === 'thatch') {
    // Courses of straw in broad bands, each with a soft scalloped lip and its shadow on the next; greyer up high. A few long straws.
    let n = 0;
    for (let yy = R.y + 2; yy > top - 6; yy -= 13, n++) {
      g.fillStyle = n % 2 ? 'rgba(255,226,160,.07)' : 'rgba(60,40,14,.05)';
      g.fillRect(R.rl, yy - 13, R.rr - R.rl, 13);
      const lip = [];
      for (let x = R.rl - 4; x <= R.rr + 8; x += 9) lip.push(x);
      g.fillStyle = 'rgba(58,38,14,.26)';
      g.beginPath();
      g.moveTo(R.rl - 4, yy - 2);
      for (const x of lip) g.quadraticCurveTo(x + 4.5, yy + 2.6, x + 9, yy - 2);
      g.lineTo(R.rr + 8, yy - 5);
      g.lineTo(R.rl - 4, yy - 5);
      g.fill();
      g.strokeStyle = 'rgba(232,200,130,.35)';
      g.lineWidth = 1;
      g.beginPath();
      for (let x = R.rl + r() * 20; x < R.rr; x += 22 + r() * 30) {
        g.moveTo(x, yy - 4);
        g.lineTo(x + (x < R.cx ? -1.5 : 1.5), yy - 11);
      }
      g.stroke();
    }
    g.fillStyle = vgrad(g, top, R.y, [[0, 'rgba(110,108,96,.3)'], [0.5, 'rgba(110,108,96,.08)'], [1, 'rgba(110,108,96,0)']]);
    g.fillRect(R.rl, top, R.rr - R.rl, R.rh + 6);
    // Nov 23 (triple A pass): seen from above now, so it wears: older patches gone grey-brown, the odd newer one golden, moss low down
    // where the drip keeps it damp, and the sweep of the straw toward the eave.
    for (let k = 0; k < (R.rr - R.rl) / 26; k++) {
      const px = R.rl + r() * (R.rr - R.rl);
      const py = top + 10 + r() * (R.rh - 10);
      ell(g, r() < 0.7 ? 'rgba(92,72,40,.2)' : 'rgba(236,196,120,.16)', px, py, 10 + r() * 22, 4 + r() * 6);
    }
    for (let x = R.rl + 10; x < R.rr - 10; x += 16 + r() * 22) ell(g, 'rgba(86,110,50,.3)', x, R.y - 3 - r() * 8, 6 + r() * 10, 2.5 + r() * 2);
    g.strokeStyle = 'rgba(70,48,20,.22)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let n = 0; n < (R.rr - R.rl) / 3; n++) {
      const x = R.rl + r() * (R.rr - R.rl);
      const y = top + 6 + r() * R.rh;
      g.moveTo(x, y);
      g.lineTo(x + (x - R.cx) * 0.04, y + 5 + r() * 4);
    }
    g.stroke();
  } else if (kind === 'shingle') {
    // Rows of shingles: a clean shadow under each row, the odd joint, a few weathered silver ones.
    for (let yy = R.y + 4, row = 0; yy > top - 10; yy -= 9, row++) {
      for (let x = R.rl - (row % 2) * 7; x < R.rr; ) {
        const w = 13 + r() * 8;
        if (r() < 0.12) {
          g.fillStyle = 'rgba(150,138,124,.12)';
          g.fillRect(x, yy - 9, w - 1, 9);
        }
        g.fillStyle = 'rgba(14,8,6,.2)';
        g.fillRect(x + w - 1, yy - 8, 1, 7);
        x += w;
      }
      g.fillStyle = 'rgba(14,8,6,.32)';
      g.fillRect(R.rl, yy - 1.6, R.rr - R.rl, 1.6);
      g.fillStyle = 'rgba(255,220,180,.1)';
      g.fillRect(R.rl, yy - 9, R.rr - R.rl, 1);
    }
    for (let k = 0; k < (R.rr - R.rl) / 70; k++) ell(g, 'rgba(92,124,56,.5)', R.rl + r() * (R.rr - R.rl) * 0.5, R.y - r() * R.rh * 0.4, 8 + r() * 8, 3);
  } else {
    // Turf: soft green, rows of rounded tufts, a few blades and flowers.
    g.fillStyle = vgrad(g, top, R.y, [[0, 'rgba(140,170,80,.25)'], [1, 'rgba(20,40,10,.2)']]);
    g.fillRect(R.rl, top, R.rr - R.rl, R.rh + 6);
    for (let yy = R.y; yy > top; yy -= 11) {
      g.fillStyle = 'rgba(30,50,16,.22)';
      g.beginPath();
      g.moveTo(R.rl, yy);
      for (let x = R.rl; x < R.rr; x += 10) g.quadraticCurveTo(x + 5, yy - 5, x + 10, yy);
      g.lineTo(R.rr, yy + 2);
      g.lineTo(R.rl, yy + 2);
      g.fill();
    }
    g.strokeStyle = '#86aa48';
    g.lineWidth = 1;
    g.beginPath();
    for (let n = 0; n < (R.rr - R.rl) / 4; n++) {
      const x = R.rl + r() * (R.rr - R.rl);
      const y = top + r() * (R.rh + 6);
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 3, y - 4);
    }
    g.stroke();
  }
  // The sky on the slope: a touch lighter toward the ridge, which sees more of it. (The sun's side and the shade are the hip ends now.)
  g.fillStyle = vgrad(g, top, R.y, [[0, 'rgba(200,214,240,.12)'], [1, 'rgba(200,214,240,0)']]);
  g.fillRect(R.rl - 4, top - 4, R.rr - R.rl + 8, R.rh + 10);
  if (h.moss) for (let k = 0; k < 6; k++) ell(g, 'rgba(84,120,52,.7)', R.cx - (R.rr - R.rl) * 0.32 + k * (R.rr - R.rl) * 0.12, R.y - 6 - ((k * 7) % 3) * 14, 10 + (k % 3) * 4, 4);
  g.restore();
  roofPath(g, R);
  g.strokeStyle = LINE;
  g.lineWidth = 1.2;
  g.stroke();
  // The eave: thatch shows its thickness in cut ends; shingle and turf a fascia board, turf with grass hanging.
  if (kind === 'thatch') {
    const pts = [[R.rl - 1, R.y + 1]];
    for (let x = R.rl; x <= R.rr; x += 8) pts.push([x, R.y + 9 + r() * 2.5]);
    pts.push([R.rr + 1, R.y + 1]);
    shape(g, pts, '#7a5a2c', LINE, 0.8);
    g.strokeStyle = 'rgba(210,176,110,.5)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let x = R.rl + 1; x < R.rr; x += 6) {
      g.moveTo(x, R.y + 2);
      g.lineTo(x + (r() - 0.5), R.y + 7 + r() * 3);
    }
    g.stroke();
    // The ridge: a roll of straw held by crossed hazel, its lower edge cut in scallops.
    const a = R.cx - R.ridge / 2 - 16;
    const b = R.cx + R.ridge / 2 + 16;
    const rp = [];
    for (let x = a; x <= b; x += 4) rp.push([x, roofY(R, x)]);
    shape(g, [...rp.map(([x, y]) => [x, y - 2]), ...rp.slice().reverse().map(([x, y]) => [x, y + 11])], '#8c6c38', LINE, 0.8);
    for (let k = 0; k + 1 < rp.length; k += 2) ell(g, '#7a5a2c', rp[k][0] + 2, rp[k][1] + 11, 4, 3, 0, 0, PI);
    g.strokeStyle = 'rgba(230,200,140,.55)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k + 2 < rp.length; k += 2) {
      g.moveTo(rp[k][0], rp[k][1] + 1);
      g.lineTo(rp[k + 2][0], rp[k + 2][1] + 8);
      g.moveTo(rp[k][0], rp[k][1] + 8);
      g.lineTo(rp[k + 2][0], rp[k + 2][1] + 1);
    }
    g.stroke();
  } else {
    plank(g, R.rl, R.y + 1, R.rr - R.rl, 5, kind === 'sod' ? '#4a3626' : OAK);
    if (kind === 'sod') {
      g.fillStyle = '#d8d0c0';
      g.fillRect(R.rl, R.y - 1, R.rr - R.rl, 2);
      g.strokeStyle = '#4c7030';
      g.lineWidth = 0.9;
      g.beginPath();
      for (let x = R.rl; x < R.rr; x += 2.5) {
        g.moveTo(x, R.y);
        g.lineTo(x + (r() - 0.5) * 2, R.y + 4 + r() * 5);
      }
      g.stroke();
    } else plank(g, R.cx - R.ridge / 2 - 10, top - 3, R.ridge + 20, 5, '#3a2a1e');
  }
  if (kind !== 'thatch') for (let x = R.rl + 6; x < R.rr - 4; x += 15) plank(g, x, R.y + 6, 3.2, 5, OAK);
  if (h.horns) for (const ex of [R.cx - R.ridge / 2, R.cx + R.ridge / 2]) {
    beam(g, ex - 4, top + 8, ex + 14, top - 22, 4.5, OAK);
    beam(g, ex + 4, top + 8, ex - 14, top - 22, 4.5, OAK);
  }
  const sn = snowAt(R.cx);
  if (sn > 0) {
    g.fillStyle = `rgba(250,246,244,${sn.toFixed(2)})`;
    g.beginPath();
    g.moveTo(R.rl + 8, R.y - 1);
    for (let x = R.rl + 8; x <= R.rr - 8; x += 6) g.lineTo(x, roofY(R, x) - 2);
    for (let x = R.rr - 8; x >= R.rl + 8; x -= 6) g.lineTo(x, roofY(R, x) + 6 + Math.sin(x / 9) * 2);
    g.closePath();
    g.fill();
  }
}
// ======================================================================================================================================
// ---------- The houses in 3D (Nov 23, Adrian: every house a real block, its side turning as you walk; "triple A") ----------
// The front stays in the baked chunk, on the top's back edge (the tavern's on the play line). The rest is drawn live just before the
// chunks, so whatever stands in front (the front itself, props, trees, wires, people) still covers it: the ground carried on behind the
// house beside a side wall that shows, the side walls facing the view's middle, the roof (its front slope seen from above, the hip ends the high
// camera sees, the back slope when it's low enough to show) and the chimney through it. Each face is baked once per sharpness and lit
// (the roof's front by the village's own light map, a side warm when it faces the low sun, blue in the shade when it doesn't), then laid
// on its plane in strips. Every shape, colour and number mine, unseen.

// A baked face on its plane: pos(u, v) is where the sprite's point (u, v) (world units) lands on screen. Cut in n strips along u (or along
// v, whichever way its depth runs), each placed exactly by three of its corners, so neighbouring strips meet with no step.
function onFace(g, img, q, W, H, n, pos, alongV) {
  for (let i = 0; i < n; i++) {
    const u0 = alongV ? 0 : (W * i) / n;
    const u1 = alongV ? W : (W * (i + 1)) / n;
    const v0 = alongV ? (H * i) / n : 0;
    const v1 = alongV ? (H * (i + 1)) / n : H;
    const p = pos(u0, v0);
    const pu = pos(u1, v0);
    const pv = pos(u0, v1);
    const du = u1 - u0;
    const dv = v1 - v0;
    // A hair past each strip's far edge, so no seam shows.
    const eu = alongV ? 0 : Math.min(0.7, W - u1);
    const ev = alongV ? Math.min(0.7, H - v1) : 0;
    g.save();
    g.transform((pu[0] - p[0]) / du, (pu[1] - p[1]) / du, (pv[0] - p[0]) / dv, (pv[1] - p[1]) / dv, p[0], p[1]);
    g.drawImage(img, u0 * q, v0 * q, (du + eu) * q, (dv + ev) * q, 0, 0, du + eu, dv + ev);
    g.restore();
  }
}
// A face's light, over what's painted only: sun 1 faces the low sun (warm), 0 is in the shade (blue, as the light map's shade).
function litFace(g, W, H, sun, shade = 0.46) {
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(28,34,80,${(shade * (1 - sun)).toFixed(3)})`;
  g.fillRect(0, 0, W, H);
  g.fillStyle = `rgba(255,178,100,${(0.2 * sun).toFixed(3)})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
}
// A storey's side, D wide (its front corner at 0): the wall of its kind, a window where there's room, the eave's or the jetty's shadow
// along its top, the ground's shade at its foot, darker going back, the corner's edge.
function sideSprite(L, F, last, right, q) {
  const { h, D } = L;
  const c = canvas(Math.ceil(D * q), Math.ceil(F.h * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  const r = seeded(h.x * 13 + F.i * 7 + (right ? 3 : 0));
  const wins = D >= 84 && F.h > 60 && F.kind !== 'arcade' && F.kind !== 'boards' ? [{ x: D / 2 - 11, y: F.h * 0.38 - 4, w: 22, h: 24, lit: !!h.lit && r() < 0.6, f: F.i }] : [];
  wallOf(g, { x: 0, y: 0, w: D, h: F.h, kind: F.kind, i: F.i }, { wins }, r);
  for (const W of wins) windowAt(g, W, F.kind, r, h);
  g.strokeStyle = LINE;
  g.lineWidth = 1;
  g.strokeRect(0, 0, D, F.h);
  const sh = last ? 26 : 14;
  g.fillStyle = vgrad(g, 0, sh, [[0, `rgba(10,8,14,${last ? 0.62 : 0.45})`], [1, 'rgba(10,8,14,0)']]);
  g.fillRect(0, 0, D, sh);
  if (F.i === 0) {
    g.fillStyle = vgrad(g, F.h - 16, F.h, [[0, 'rgba(24,28,50,0)'], [1, 'rgba(24,28,50,.5)']]);
    g.fillRect(0, F.h - 16, D, 16);
  }
  g.fillStyle = hgrad(g, 0, D, [[0, 'rgba(14,16,34,0)'], [1, 'rgba(14,16,34,.24)']]);
  g.fillRect(0, 0, D, F.h);
  const sun = right ? sunAt(F.x + F.w + 4, F.y + F.h / 2) : 0;
  litFace(g, D, F.h, sun);
  g.fillStyle = right ? `rgba(255,226,186,${(0.2 + 0.45 * sun).toFixed(2)})` : 'rgba(0,0,0,.35)';
  g.fillRect(0, 0, 1.4, F.h);
  return c;
}
// A hip end seen square on: D wide, the eave along its foot, its apex at the ridge's depth. Its edges bulge a little (`bulge`), so they
// tuck under the front slope's.
function hipSprite(L, right, q) {
  const R = L.roof;
  const Hw = R.y - R.yr;
  const W = L.D;
  // Only a sliver of the eave's thickness: the end is nearly edge-on from this high, so a full eave band would hang off it like a flap.
  const H = Hw + 4;
  const c = canvas(Math.ceil(W * q), Math.ceil(H * q));
  const g = c.getContext('2d');
  const x0 = L.cx - W / 2;
  g.setTransform(q, 0, 0, q, -x0 * q, 0);
  roof(g, { h: { ...L.h, horns: 0 }, roof: { rl: x0, rr: x0 + W, y: Hw, rh: Hw, ridge: 0, cx: L.cx, bulge: -1 } }, seeded(L.h.x * 7 + (right ? 5 : 9)));
  g.setTransform(q, 0, 0, q, 0, 0);
  // Lit near the front slope's light (it faces up as much as sideways), the sun's end warmer, the other a little blue.
  litFace(g, W, H, right ? sunAt(R.rr - 24, R.y - R.rh * 0.3) : 0, 0.2);
  return { c, H };
}
// The roof's front, painted as before (where the flat roof was) and lit by the light map like a chunk.
function roofSprite(L, q) {
  const R = L.roof;
  const x0 = Math.floor((R.rl - 40) / LQ) * LQ;
  const x1 = Math.ceil((R.rr + 40) / LQ) * LQ;
  const y0 = Math.floor((R.y - R.rh - 52) / LQ) * LQ;
  const y1 = Math.ceil((R.y + 18) / LQ) * LQ;
  const c = canvas(Math.ceil((x1 - x0) * q), Math.ceil((y1 - y0) * q));
  const g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, -x0 * q, -y0 * q);
  roof(g, L, seeded(L.h.x * 7 + 31));
  lightArea(c, x0, y0, x1 - x0, y1 - y0);
  return { c, x0, y0, W: x1 - x0, H: y1 - y0 };
}
// The chimney's front: coursed stone, soot under the cap, its sun-side edge lit, flashing where it goes into the roof.
function chimSprite(L, q) {
  const C = L.chim;
  const W = C.hw * 2;
  const df = C.dc - C.cd;
  const H = Math.max(roofAt(L, C.x - C.hw, df), roofAt(L, C.x + C.hw, df)) + 4 - C.yt;
  const c = canvas(Math.ceil(W * q), Math.ceil(H * q));
  const g = c.getContext('2d');
  g.scale(q, q);
  const r = seeded(L.h.x * 3 + 17);
  masonry(g, 0, 0, W, H, r, { mortar: '#6a6458', tone: 112, spread: 36, course: 6, vary: 3 });
  g.fillStyle = vgrad(g, 0, 16, [[0, 'rgba(10,8,8,.6)'], [1, 'rgba(10,8,8,0)']]);
  g.fillRect(0, 0, W, 16);
  g.fillStyle = 'rgba(40,30,22,.7)';
  g.fillRect(0, H - 7, W, 3);
  g.strokeStyle = LINE;
  g.lineWidth = 1;
  g.strokeRect(0, 0, W, H);
  litFace(g, W, H, sunAt(C.x, C.yt) * 0.5);
  g.fillStyle = 'rgba(255,214,186,.5)';
  g.fillRect(W - 1.4, 0, 1.4, H);
  return c;
}
function bake3D(L, q) {
  const fl = L.floors.length ? L.floors : [{ x: L.h.x, y: L.top, w: L.h.w, h: L.base - L.top, kind: 'boards', i: 0 }];
  L.spr = {
    q,
    floors: fl,
    sides: fl.map((F, i) => [false, true].map((right) => sideSprite(L, F, i === fl.length - 1, right, q))),
    hip: [hipSprite(L, false, q), hipSprite(L, true, q)],
    roof: roofSprite(L, q),
    chim: L.chim && chimSprite(L, q),
  };
}
// The house's shade on the terrace beside a side wall that shows (Nov 23, later: the land itself is the terrace now, larchground.js
// `landBack`), darkest at the wall.
function foot(g, L, F, xs, o, vx) {
  const y = F.y + F.h;
  const M = 9;
  const P = (x, d) => prj(L, vx, x, y, d);
  const q = [P(xs, -2), P(xs + o * M, -2), P(xs + o * M, L.D + 3), P(xs, L.D + 3)];
  shape(g, q, o < 0 ? 'rgba(30,38,80,.3)' : 'rgba(30,38,80,.12)');
  shape(g, [P(xs, -2), P(xs + o * 4, -2), P(xs + o * 4, L.D + 3), P(xs, L.D + 3)], 'rgba(20,24,48,.35)');
}
function house3D(g, L, vx, q) {
  const S = L.spr;
  const R = L.roof;
  const m = L.D / 2;
  const P = (x, y, d) => prj(L, vx, x, y, d);
  // The side of each storey that faces the view's middle (a jettied storey's sits further out than the one under it).
  for (const [i, F] of S.floors.entries()) {
    const right = vx > F.x + F.w;
    if (!right && vx >= F.x) continue;
    const xs = right ? F.x + F.w : F.x;
    if (Math.abs(vx - xs) * (1 - kOf(L, L.D)) < 0.6) continue;
    if (i === 0 && L.h.style !== 'tavern') foot(g, L, F, xs, right ? 1 : -1, vx);
    onFace(g, S.sides[i][right ? 1 : 0], q, L.D, F.h, 5, (u, v) => P(xs, F.y + v, u));
  }
  const a = R.cx - R.ridge / 2;
  const b = R.cx + R.ridge / 2;
  const Hw = R.y - R.yr;
  // The back slope, only when the roof's low enough for the camera to see it over the ridge.
  if (L.vy + (R.y - L.vy) * kOf(L, L.D) < R.y - R.rh) {
    shape(g, [P(a, R.yr, m), P(b, R.yr, m), P(R.rr, R.y, L.D), P(R.rl, R.y, L.D)], ROOF[L.h.roofc || 'thatch'], LINE, 1);
    shape(g, [P(a, R.yr, m), P(b, R.yr, m), P(R.rr, R.y, L.D), P(R.rl, R.y, L.D)], 'rgba(20,24,56,.3)');
  }
  // The hip ends the camera sees (from this high it sees over the roof, so often both), the far one first.
  const seeL = (R.y - L.vy) * (a - R.rl) > (vx - R.rl) * Hw;
  const seeR = (R.y - L.vy) * (R.rr - b) > (R.rr - vx) * Hw;
  const hip = (right) => {
    const H = S.hip[right ? 1 : 0];
    const ex = right ? R.rr : R.rl;
    const run = (right ? b : a) - ex;
    onFace(g, H.c, q, L.D, H.H, 8, (u, v) => {
      const t = Hw - v;
      return P(ex + (t * run) / Hw, R.y - t, u);
    });
  };
  // Nov 29 (Adrian: holes in the roofs): the two faces don't quite meet, so roof goes under them, from the front slope's own edge
  // (roofPath's curve, placed as the slope places it) out to the back corner.
  const under = (ex, end) => {
    const top = R.y - R.rh;
    const inward = ex < end ? 1 : -1;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const n = i / 8;
      const x = (1 - n) ** 2 * ex + 2 * n * (1 - n) * ((ex + end) / 2 + 6 * inward) + n * n * end;
      const y = (1 - n) ** 2 * (R.y + 4) + 2 * n * (1 - n) * ((R.y + top) / 2 + 7) + n * n * top;
      pts.push([vx + (x + 2 * inward - vx) * kOf(L, m * clamp01((R.y - y) / R.rh)), y]);
    }
    pts.push(P(ex, R.y, L.D));
    shape(g, pts, ROOF[L.h.roofc || 'thatch'], LINE, 1);
    shape(g, pts, 'rgba(20,24,56,.3)');
  };
  if (seeL) under(R.rl, a);
  if (seeR) under(R.rr, b);
  for (const right of vx < R.cx ? [true, false] : [false, true]) if (right ? seeR : seeL) hip(right);
  // The front slope: each row at its own depth, eave to ridge.
  const F = S.roof;
  onFace(g, F.c, q, F.W, F.H, 12, (u, v) => {
    const y = F.y0 + v;
    const k = kOf(L, m * clamp01((R.y - y) / R.rh));
    return [vx + (F.x0 + u - vx) * k, y];
  }, true);
  // The chimney through it: the side facing the middle, its front, the cap seen from above and the flue.
  const C = L.chim;
  if (C) {
    const df = C.dc - C.cd;
    const db = C.dc + C.cd;
    const xl = C.x - C.hw;
    const xr = C.x + C.hw;
    const sx = vx < xl ? xl : vx > xr ? xr : null;
    if (sx != null) {
      const side = [P(sx, C.yt, df), P(sx, C.yt, db), P(sx, roofAt(L, sx, db) + 2, db), P(sx, roofAt(L, sx, df) + 2, df)];
      shape(g, side, sx === xr ? '#9c8c78' : '#4e4c58', LINE, 0.8);
      for (let y = C.yt + 7; y < roofAt(L, sx, df); y += 7) seg(g, 'rgba(20,16,14,.35)', 0.6, [P(sx, y, df), P(sx, y, db)]);
    }
    const k = kOf(L, df);
    const [fx, fy] = P(xl, C.yt, df);
    const hb = Math.max(roofAt(L, xl, df), roofAt(L, xr, df)) + 2 - C.yt;
    const sh = Math.min(S.chim.height / q, hb);
    g.drawImage(S.chim, 0, 0, S.chim.width, sh * q, fx, fy, C.hw * 2 * k, sh * k);
    const e = 2.5;
    shape(g, [P(xl - e, C.yt, df - e), P(xr + e, C.yt, df - e), P(xr + e, C.yt, db + e), P(xl - e, C.yt, db + e)], '#8e8a82', LINE, 0.8);
    shape(g, [P(xl + 3, C.yt, df + 3), P(xr - 3, C.yt, df + 3), P(xr - 3, C.yt, db - 3), P(xl + 3, C.yt, db - 3)], '#120c0a');
  }
}
// Every house in view (and the next one coming, one a frame), drawn under the chunks from the screen's edges in, so a house nearer the
// middle covers the side of one further out.
function drawHouses3D(g, l, r, q) {
  const vx = (l + r) / 2;
  const on = LAYOUT.filter((L) => L.x1 + 80 > l && L.x0 - 80 < r);
  let ahead = 0;
  for (const L of LAYOUT) {
    if (L.spr?.q >= q) continue;
    // Dec 13: a house on screen with no sprite bakes now; one only blunter than now waits its turn (one a frame) and shows meanwhile.
    if (on.includes(L) && !L.spr) bake3D(L, q);
    else if (ahead < 1 && L.x1 + 900 > l && L.x0 - 900 < r) {
      bake3D(L, q);
      ahead++;
    }
  }
  on.sort((p, s) => Math.abs(s.cx - vx) - Math.abs(p.cx - vx));
  for (const L of on) house3D(g, L, vx, L.spr.q);
}
function gallery(g, L, r) {
  const { h, base } = L;
  const fy = base - h.floors[0];
  const bx = h.gallery === 'r' ? L.left + L.w : L.left - 46;
  plank(g, bx, fy - 4, 46, 6, WOOD);
  for (let x = bx + 3; x < bx + 44; x += 10) plank(g, x, fy + 2, 4, 5, OAK);
  const sx = h.gallery === 'r' ? bx + 4 : bx + 42;
  beam(g, sx, fy + 2, h.gallery === 'r' ? bx + 30 : bx + 16, fy + 2, 4, OAK);
  beam(g, h.gallery === 'r' ? bx + 2 : bx + 44, fy + 28, h.gallery === 'r' ? bx + 30 : bx + 16, fy + 3, 4, OAK);
  for (let px = bx + 2; px <= bx + 42; px += 8) plank(g, px, fy - 26, 3, 22, WOOD, true);
  plank(g, bx - 1, fy - 28, 48, 4, WOOD);
  // A hide airing over the rail.
  pelt(g, bx + 23, fy - 26, 0.8, '#9b7a55', r);
}
// A stretched hide: legs, a darker rim, the fur's grain, the cords to its frame.
// A hide hung by its nose (Dec 6, Adrian's "do the same": it read as a coffin): the head narrow at the top, the forelegs and hind legs
// out as tabs, the body between, the tail hanging; a soft curved outline, a dark stripe down the back, lit on its right, the fur combed
// in smooth strokes, the thong it hangs from.
export function pelt(g, x, y, s, col, r) {
  const H = [[0, 0], [4, 3], [5.5, 9], [13, 11], [15.5, 15], [9, 17], [10.5, 27], [9.5, 35], [15, 39], [14, 44], [7, 42], [3, 46], [1.4, 56], [0, 59]];
  const pts = [...H, ...H.slice(0, -1).reverse().map(([px, py]) => [-px, py])].map(([px, py]) => [x + px * s, y + py * s * 0.8]);
  const outline = () => {
    g.beginPath();
    g.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    for (let i = 1; i <= pts.length; i++) {
      const p = pts[i % pts.length];
      const q = pts[(i + 1) % pts.length];
      g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    g.closePath();
  };
  seg(g, '#3a2414', 0.9, [[x, y - 5], [x, y + 1]]);
  outline();
  g.fillStyle = col;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(30,18,10,.3)', x - 9 * s, y + 28 * s, 7 * s, 26 * s);
  ell(g, 'rgba(255,232,196,.2)', x + 8 * s, y + 26 * s, 6 * s, 22 * s);
  // The darker stripe down the back.
  ell(g, 'rgba(30,18,10,.3)', x, y + 26 * s, 3 * s, 22 * s);
  g.strokeStyle = 'rgba(40,24,12,.32)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 0; k < 16; k++) {
    const px = x + (r() - 0.5) * 20 * s;
    const py = y + 6 * s + r() * 36 * s;
    g.moveTo(px, py);
    g.quadraticCurveTo(px + Math.sign(px - x) * 1.2, py + 2.4, px + Math.sign(px - x) * 1.8, py + 4.6);
  }
  g.stroke();
  g.restore();
  outline();
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  // The eye holes.
  for (const ex of [-2, 2]) ell(g, 'rgba(20,12,6,.7)', x + ex * s, y + 3.8 * s, 0.6 * s, 0.8 * s);
}
// A jaw trap hanging by its chain: Emman's one design (trap.js).
export const trap = (g, x, y) => hungTrap(g, x, y, 8, 0.78);
// A stag's skull and rack: bone, branching tines, an ink edge under the bone.
export function antlerRack(g, x, y, s) {
  const tines = [
    [[0, 0], [-10, -8], [-22, -12], [-30, -24]],
    [[-14, -9], [-16, -22]],
    [[-22, -12], [-24, -26]],
    [[-26, -18], [-36, -18]],
  ];
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, col] of [[4.4 * s, '#2a1e14'], [2.8 * s, '#e2d6bc']]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    for (const side of [-1, 1]) for (const t of tines) t.forEach(([px, py], i) => (i ? g.lineTo(x + side * -px * s, y + py * s) : g.moveTo(x + side * -px * s, y + py * s)));
    g.stroke();
  }
  g.lineCap = 'butt';
  shape(g, [[x - 5 * s, y - 3 * s], [x + 5 * s, y - 3 * s], [x + 3.5 * s, y + 12 * s], [x, y + 15 * s], [x - 3.5 * s, y + 12 * s]], '#e8dcc4', LINE, 0.8);
  ell(g, '#2a2420', x - 2.2 * s, y + 2 * s, 1.2 * s, 1.6 * s);
  ell(g, '#2a2420', x + 2.2 * s, y + 2 * s, 1.2 * s, 1.6 * s);
}
// The trappers' dressing on each house: hides nailed up, traps on pegs, a rack over the door, herbs under the eaves, snowshoes.
// Dec 6 (Adrian: let people see from the road which house is the blacksmith, the bakery, the clothes shop; banners, a sign, things out
// front): a carved board over the trade's door with its name, two cloth banners with its mark on the upper storey, its wares out front
// (larchprops.js). The smokehouse's soot and hooks too. Words, colours and places mine.
function bannerSpots(L, w) {
  const F = L.floors[1];
  if (!F) return [];
  const xs = [];
  for (let x = F.x + 8; x + w < F.x + F.w - 8; x += 2) if (!L.wins.some((W) => W.f === 1 && x + w > W.x - 6 && x < W.x + W.w + 6)) xs.push(x);
  if (!xs.length) return [];
  const a = xs[0];
  const b = xs[xs.length - 1];
  return b - a > w + 10 ? [a, b] : [a];
}
function shopFront(g, L, r) {
  const { h, base } = L;
  if (h.name === 'smokehouse') return smokeDress(g, L);
  const T = h.smithy
    ? { board: ['BLACKSMITH', 'LARCHFALL'], cloth: '#6e2a1e', trim: '#c9a04a', mark: markAnvil }
    : h.bakery
      ? { board: ['BAKERY', 'BREAD · PIES · HONEY CAKE'], cloth: '#7a3a1e', trim: '#d8b25a', mark: markSheaf }
      : h.name === 'tanner'
        ? { board: ['CLOTHES', 'LEATHER · FUR · BOOTS'], cloth: '#4a3020', trim: '#c9a04a', mark: markJacket }
        : null;
  if (!T) return;
  const F1 = L.floors[1];
  for (const x of bannerSpots(L, 22)) shopBanner(g, x, F1.y + 7, 22, Math.min(58, F1.h - 14), T.cloth, T.trim, T.mark);
  const D = L.door;
  if (h.smithy) {
    const B = FORGE_BAY;
    shopBoard(g, (B.x0 + B.x1) / 2, base - 117, 120, 20, ...T.board);
    shoeBoard(g, B.x1 + 9, base - 76);
    return;
  }
  shopBoard(g, D.x + 17, base - 93, 80, 18, ...T.board);
  if (h.bakery) {
    // A canvas awning over the trestle of loaves, in the bread's own ochre and cream, on two poles; a tall basket of long loaves.
    const tx = D.x + 46;
    for (const px of [tx - 7, tx + 57]) plank(g, px, base - 58, 2.6, 58, OAK, true);
    for (let k = 0; k < 6; k++) {
      const u0 = k / 6;
      const u1 = (k + 1) / 6;
      const c = k % 2 ? '#e6d8b8' : '#b8843a';
      shape(g, [[tx - 4 + u0 * 60, base - 70], [tx - 4 + u1 * 60, base - 70], [tx - 9 + u1 * 70, base - 58], [tx - 9 + u0 * 70, base - 58]], c, LINE, 0.5);
      const f0 = tx - 9 + u0 * 70;
      const f1 = tx - 9 + u1 * 70;
      g.beginPath();
      g.moveTo(f0, base - 58);
      g.lineTo(f1, base - 58);
      g.lineTo(f1, base - 54);
      g.quadraticCurveTo((f0 + f1) / 2, base - 49, f0, base - 54);
      g.closePath();
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 0.5;
      g.stroke();
    }
    seg(g, 'rgba(255,236,200,.35)', 0.7, [[tx - 8, base - 57.6], [tx + 60, base - 57.6]]);
    g.fillStyle = 'rgba(12,8,4,.35)';
    g.fillRect(tx - 2, base - 51, 56, 3);
    const bx = tx + 64;
    for (let k = 0; k < 5; k++) beam(g, bx - 4 + k * 2.2, base - 12, bx - 7 + k * 3.4, base - 38 - (k % 2) * 4, 3.2, k % 2 ? '#c8904a' : '#b8803e');
    shape(g, [[bx - 7, base - 18], [bx + 7, base - 18], [bx + 5.4, base], [bx - 5.4, base]], '#8a6a3a', LINE, 0.7);
    for (let k = 0; k < 3; k++) seg(g, 'rgba(40,24,10,.55)', 0.6, [[bx - 6.4 + k * 0.4, base - 14 + k * 5], [bx + 6.4 - k * 0.4, base - 14 + k * 5]]);
  }
  if (h.name === 'tanner') {
    // Under the caps: a bench with two pairs of riding boots, belts hung off the caps' board; a hide laced in its frame at the house's end.
    const px = D.x + 44;
    plank(g, px, base - 16, 40, 3, OAK);
    for (const lx of [px + 3, px + 34]) plank(g, lx, base - 13, 3, 13, OAK, true);
    const boot = (x, yb, col) => {
      shape(g, [[x - 2.6, yb - 14], [x + 2.6, yb - 14], [x + 2.8, yb - 4], [x + 7, yb - 3], [x + 7.4, yb], [x - 2.8, yb]], col, LINE, 0.6);
      seg(g, 'rgba(255,220,180,.3)', 0.7, [[x + 2, yb - 13], [x + 2.2, yb - 4]]);
      seg(g, 'rgba(10,6,4,.6)', 1, [[x - 2.6, yb - 12], [x + 2.6, yb - 12]]);
    };
    for (const [bx, col] of [[px + 8, '#4a2c18'], [px + 13, '#3e2414'], [px + 25, '#6a4428'], [px + 30, '#5e3c22']]) boot(bx, base - 16, col);
    for (const [k, col] of ['#5a3a22', '#7a5232', '#3a2818'].entries()) {
      const bx = px + 8 + k * 12;
      plank(g, bx, base - 54, 3.4, 16 + k * 2, col, true);
      shape(g, [[bx - 0.6, base - 40 + k * 2], [bx + 4, base - 40 + k * 2], [bx + 4, base - 36 + k * 2], [bx - 0.6, base - 36 + k * 2]], null, '#c9a04a', 0.8);
    }
    const F0 = L.floors[0];
    const fx = F0.x + F0.w - 30;
    if (fx > px + 60) {
      for (const [x0, y0, x1, y1] of [[fx - 14, base, fx - 12, base - 50], [fx + 14, base, fx + 12, base - 50], [fx - 16, base - 46, fx + 16, base - 46], [fx - 15, base - 8, fx + 15, base - 8]]) beam(g, x0, y0, x1, y1, 2.6, '#7a5a3a');
      pelt(g, fx, base - 44, 0.9, '#9b7a55', r);
      g.strokeStyle = 'rgba(200,184,150,.7)';
      g.lineWidth = 0.4;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        g.moveTo(fx - 13, base - 42 + k * 6);
        g.lineTo(fx - 8, base - 41 + k * 6);
        g.moveTo(fx + 13, base - 42 + k * 6);
        g.lineTo(fx + 8, base - 41 + k * 6);
      }
      g.stroke();
    }
  }
}
function dress(g, L, r) {
  const { h, base } = L;
  const F0 = L.floors[0];
  const free = (x) => !L.wins.some((W) => W.f === 0 && x > W.x - 26 && x < W.x + W.w + 26) && !(L.door && x > L.door.x - 30 && x < L.door.x + 64);
  if (h.antlers && L.door) antlerRack(g, L.door.x + 17, base - 88, h.name === 'lodge' ? 1.3 : 1);
  if (['woodcutter', 'tanner', 'bunkhouse', 'pip', 'lodge', 'winch'].includes(h.name)) {
    for (let x = F0.x + 18; x < F0.x + F0.w - 14; x += 44) {
      if (!free(x)) continue;
      if (r() < 0.5) pelt(g, x, F0.y + 10, 0.75, ['#9b7a55', '#7a5a3e', '#b0946a', '#6a5a4a'][Math.floor(r() * 4)], r);
      else {
        plank(g, x - 1.5, F0.y + 8, 3, 3, IRON);
        trap(g, x, F0.y + 10);
      }
    }
  }
  if (h.name === 'hessa' || h.name === 'cottage') {
    for (let x = L.left + 6; x < L.left + L.w - 6; x += 14 + r() * 8) {
      const len = 10 + r() * 8;
      seg(g, '#5a4a3a', 0.7, [[x, L.top + 1], [x, L.top + 4]]);
      shape(g, [[x - 3, L.top + 4], [x + 3, L.top + 4], [x + 1.5, L.top + 4 + len], [x - 1.5, L.top + 4 + len]], ['#6a7a3a', '#8a7a4a', '#7a5a5a'][Math.floor(r() * 3)], LINE, 0.5);
    }
  }
  // Nov 21, later (Adrian: make them shops): the bakehouse's trestle of loaves under its window, a flour sack, the peel against the wall;
  // the leather shop's jacket on a stand by its door and caps on a peg board.
  if (h.bakery) {
    const tx = L.door.x + 46;
    for (const px of [tx + 3, tx + 44]) plank(g, px, base - 26, 3.4, 26, OAK, true);
    plank(g, tx - 2, base - 30, 54, 5, '#7a5838');
    for (let k = 0; k < 5; k++) {
      const lx = tx + 6 + k * 9.5;
      ell(g, '#3a2414', lx, base - 33, 5.2, 3.6);
      ell(g, k % 2 ? '#b8823e' : '#c8944a', lx, base - 33.6, 4.6, 3);
      seg(g, 'rgba(255,230,180,.6)', 0.7, [[lx - 2, base - 35], [lx + 1, base - 36]]);
    }
    ell(g, '#5a3a20', tx + 26, base - 40, 9, 4.4);
    for (let k = 0; k < 3; k++) ell(g, '#c8944a', tx + 22 + k * 4, base - 42, 2.6, 2);
    shape(g, [[L.door.x - 26, base], [L.door.x - 12, base], [L.door.x - 13, base - 18], [L.door.x - 19, base - 22], [L.door.x - 25, base - 18]], '#d8ccb0', LINE, 0.8);
    seg(g, '#8a7a5a', 0.8, [[L.door.x - 24, base - 17], [L.door.x - 14, base - 17]]);
    beam(g, L.door.x - 34, base, L.door.x - 30, base - 52, 2.6, '#9a7a52');
    ell(g, '#9a7a52', L.door.x - 30, base - 56, 4, 6);
  }
  shopFront(g, L, r);
  if (h.herbs) {
    herbalist(g, L, r);
    sign(g, L.left - 30, base - 84, h.name);
  }
  if (h.name === 'tanner') {
    const jx = L.door.x - 22;
    logV(g, jx - 2, base - 50, base, 4);
    plank(g, jx - 12, base - 2, 24, 3, OAK);
    plank(g, jx - 12, base - 50, 24, 3, OAK);
    leatherJacket(g, jx, base - 49, '#6a4428');
    const px = L.door.x + 44;
    plank(g, px, base - 70, 40, 16, '#5e4228');
    for (const [k, col] of ['#7a5232', '#5a3a22', '#8a6038'].entries()) leatherCap(g, px + 7 + k * 13, base - 60, col);
  }
  if (h.name === 'bunkhouse') {
    bunkDress(g, L);
    for (const sx of [F0.x + F0.w - 30, F0.x + F0.w - 18]) {
      ell(g, '#3a2818', sx, base - 26, 6, 20);
      ell(g, '#8a7050', sx, base - 26, 4.6, 18.6);
      g.strokeStyle = 'rgba(40,24,12,.7)';
      g.lineWidth = 0.6;
      g.beginPath();
      for (let k = -14; k < 16; k += 4) {
        g.moveTo(sx - 4, base - 26 + k);
        g.lineTo(sx + 4, base - 26 + k + 2);
      }
      g.stroke();
    }
  }
  if (h.name === 'winch') {
    logH(g, F0.x + F0.w + 4, F0.x + F0.w + 34, base - 22, 9, r);
    g.strokeStyle = '#b8a47e';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      g.moveTo(F0.x + F0.w + 8 + k * 4, base - 31);
      g.lineTo(F0.x + F0.w + 10 + k * 4, base - 13);
    }
    g.stroke();
  }
}
// Hessa's herbalist (Nov 23, Adrian: the house looked dead, make it a shop, a herbalist): a serving hatch in the wall right of the door,
// its top shutter propped up as an awning and its bottom one down as a shelf, lit inside, shelves of jars and bundles; a counter under
// it with a mortar, jars, a basket of roots, a bunch drying and a small scale; a rack of bundles on the wall left of the door; boxes of
// herbs along the plinth. Hessa works the counter (larchfolk.js). Every shape mine, unseen.
export const HERB = { x0: 0, x1: 0, top: 0, base: 0 };
const JARS = ['#5a7a5a', '#8a6a3a', '#6a8a7a', '#a8844a', '#4e6a6a', '#7a5a3a'];
function bundle(g, x, y, len, col, r) {
  seg(g, '#5a4a3a', 0.7, [[x, y - 3], [x, y]]);
  shape(g, [[x - 3.2, y], [x + 3.2, y], [x + 1.4, y + len], [x - 1.4, y + len]], col, LINE, 0.5);
  for (let k = 0; k < 3; k++) seg(g, 'rgba(255,240,200,.25)', 0.5, [[x - 1.6 + k * 1.6, y + 2], [x - 0.8 + k * 0.8, y + len - 2]]);
  seg(g, '#c8b88e', 0.9, [[x - 2.4, y + 1.5], [x + 2.4, y + 1.5]]);
}
function herbalist(g, L, r) {
  const { base } = L;
  const hx0 = L.door.x + L.door.w + 14;
  const hx1 = Math.min(L.left + L.w - 8, hx0 + 58);
  const ht = base - 72;
  const hb = base - 40;
  Object.assign(HERB, { x0: hx0, x1: hx1, top: ht, base });
  // The hatch: dark, warm inside, two shelves of jars, bundles hanging from its head.
  plank(g, hx0 - 4, ht - 4, hx1 - hx0 + 8, hb - ht + 8, OAK);
  g.fillStyle = '#2a1a10';
  g.fillRect(hx0, ht, hx1 - hx0, hb - ht);
  g.fillStyle = 'rgba(255,170,90,.28)';
  g.fillRect(hx0, ht, hx1 - hx0, hb - ht);
  for (const y of [ht + 13, hb - 3]) {
    plank(g, hx0, y, hx1 - hx0, 2.4, '#6a4a30');
    for (let x = hx0 + 4; x < hx1 - 4; x += 6.5 + r() * 2) {
      const c = JARS[Math.floor(r() * JARS.length)];
      const jh = 5 + r() * 4;
      shape(g, [[x - 2.2, y], [x + 2.2, y], [x + 2.2, y - jh + 1.5], [x + 1.2, y - jh], [x - 1.2, y - jh], [x - 2.2, y - jh + 1.5]], c, LINE, 0.4);
      g.fillStyle = 'rgba(255,240,210,.4)';
      g.fillRect(x - 1.4, y - jh + 2, 0.7, jh - 3);
    }
  }
  for (let x = hx0 + 6; x < hx1 - 4; x += 10) bundle(g, x, ht + 1, 6 + r() * 3, ['#6a7a3a', '#8a7a4a', '#5a6a3a'][Math.floor(r() * 3)], r);
  // The top shutter propped up on two sticks, the bottom one down as a shelf on chains.
  shape(g, [[hx0 - 6, ht - 2], [hx1 + 6, ht - 2], [hx1 + 12, ht - 20], [hx0 - 2, ht - 22]], '#6a4a30', LINE, 0.8);
  for (let x = hx0 - 2; x < hx1 + 8; x += 7) seg(g, 'rgba(20,12,6,.35)', 0.6, [[x, ht - 2], [x + 4, ht - 21]]);
  for (const x of [hx0 + 2, hx1 - 2]) seg(g, '#5a3e28', 1.6, [[x, ht + 6], [x + 4, ht - 18]]);
  plank(g, hx0 - 4, hb, hx1 - hx0 + 8, 4, '#7a5838');
  // The counter under it on trestles, and what's on it.
  const cy = base - 32;
  for (const x of [hx0 - 2, hx1 - 4]) {
    beam(g, x, base, x + 6, cy + 4, 2.6, OAK);
    beam(g, x + 6, base, x, cy + 4, 2.6, OAK);
  }
  plank(g, hx0 - 8, cy, hx1 - hx0 + 16, 5, '#7a5838');
  // The mortar (Hessa's pestle is live), a jar, a basket of roots, a bunch drying, a small scale.
  shape(g, [[hx0 + 2, cy - 7], [hx0 + 14, cy - 7], [hx0 + 12, cy - 1], [hx0 + 4, cy - 1]], '#8a8478', LINE, 0.7);
  ell(g, '#5a544c', hx0 + 8, cy - 7, 6, 1.4);
  for (const [x, c] of [[hx0 + 20, '#5a7a5a'], [hx0 + 25, '#a8844a']]) {
    shape(g, [[x - 2.4, cy], [x + 2.4, cy], [x + 2.4, cy - 6], [x - 2.4, cy - 6]], c, LINE, 0.4);
    plank(g, x - 2.6, cy - 7.5, 5.2, 1.6, '#c8b88e');
  }
  ell(g, '#6a4a2a', hx0 + 37, cy - 3, 7, 3.6);
  for (let k = 0; k < 4; k++) ell(g, ['#a07848', '#c8a878', '#8a6a3a'][k % 3], hx0 + 33 + k * 3, cy - 6, 2.2, 1.6, 0.4 * k);
  ell(g, 'rgba(40,24,12,.5)', hx0 + 37, cy - 2, 6.6, 1);
  seg(g, IRON, 1, [[hx1 - 2, cy - 1], [hx1 - 2, cy - 14]]);
  seg(g, IRON, 0.9, [[hx1 - 9, cy - 13], [hx1 + 5, cy - 13]]);
  for (const x of [hx1 - 8, hx1 + 4]) {
    seg(g, IRON, 0.5, [[x, cy - 13], [x - 2, cy - 7], [x + 2, cy - 7], [x, cy - 13]]);
    ell(g, '#8a7a5a', x, cy - 7, 3, 0.9);
  }
  // Boxes of herbs along the plinth under the hatch, leafy tufts in them.
  plank(g, hx0 - 6, base - 10, hx1 - hx0 + 12, 8, '#5a3e28');
  for (let x = hx0 - 2; x < hx1 + 4; x += 5 + r() * 3) {
    const c = r() < 0.5 ? '#4f7a34' : '#6a8a3a';
    for (let k = -1; k <= 1; k++) seg(g, c, 1.4, [[x, base - 9], [x + k * 2.4, base - 16 - r() * 4]]);
  }
  // A broom by the door.
  beam(g, L.door.x - 6, base, L.door.x - 2, base - 50, 1.8, '#9a7a52');
  shape(g, [[L.door.x - 9, base], [L.door.x - 2, base], [L.door.x - 3, base - 14], [L.door.x - 7, base - 14]], '#b8a070', LINE, 0.5);
}
// A leather jacket hung by its shoulders at (x, y): body, sleeves, collar, a seam and a row of horn buttons.
function leatherJacket(g, x, y, col, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  shape(g, [[-8, 1], [-15, 6], [-17, 26], [-13, 27], [-11, 11], [-10, 34], [10, 34], [11, 11], [13, 27], [17, 26], [15, 6], [8, 1], [0, 7]], col, LINE, 1);
  shape(g, [[-8, 1], [0, 7], [8, 1], [5, 0], [0, 4], [-5, 0]], '#3a2414', LINE, 0.6);
  g.fillStyle = 'rgba(0,0,0,.22)';
  g.fillRect(-10, 11, 4, 23);
  g.fillStyle = 'rgba(255,226,190,.18)';
  g.fillRect(4, 10, 4, 22);
  seg(g, 'rgba(20,10,4,.6)', 0.6, [[0, 7], [0, 34]]);
  for (let k = 0; k < 4; k++) ell(g, '#d8c8a0', 2, 11 + k * 6, 0.9, 0.9);
  seg(g, 'rgba(20,10,4,.45)', 0.6, [[-10, 22], [10, 22]]);
  g.restore();
}
// A leather cap on a peg, brim to the right.
function leatherCap(g, x, y, col) {
  plank(g, x - 1, y - 6, 2, 3, IRON);
  shape(g, [[-6, 4], [-5, -2], [0, -5], [5, -2], [6, 4]].map(([a, b]) => [x + a, y + b]), col, LINE, 0.8);
  shape(g, [[x + 2, y + 3], [x + 10, y + 4], [x + 9, y + 6], [x + 1, y + 5]], '#3a2414', LINE, 0.6);
  seg(g, 'rgba(255,226,190,.35)', 0.6, [[x - 2, y - 3], [x + 2, y - 4]]);
}
// The Rise's lookout beside the lodge: four posts braced in X, a plank cabin, a shingle hat.
function timberTower(g, L, r) {
  const { x, top } = L.tower;
  const base = L.base;
  beam(g, x + 4, base - 10, x + 42, top + 20, 3.5, OAK);
  beam(g, x + 42, base - 10, x + 4, top + 20, 3.5, OAK);
  beam(g, x + 4, (base + top) / 2, x + 42, top + 20, 3, OAK);
  for (const lx of [x, x + 40]) plank(g, lx, top, 7, base - top, WOOD, true);
  for (let k = 0; k < 6; k++) plank(g, x - 8 + k * 10.5, top - 34, 10.5, 34, ['#6a4a30', '#5e4228', '#72523a'][k % 3], true);
  g.fillStyle = '#100a06';
  g.fillRect(x + 4, top - 26, 38, 10);
  plank(g, x - 10, top - 2, 66, 5, OAK);
  shape(g, [[x - 18, top - 32], [x + 23, top - 72], [x + 64, top - 32]], ROOF.shingle, LINE, 1);
  g.save();
  path(g, [[x - 18, top - 32], [x + 23, top - 72], [x + 64, top - 32]]);
  g.clip();
  for (let y = top - 32; y > top - 74; y -= 6) {
    g.fillStyle = 'rgba(14,8,6,.45)';
    g.fillRect(x - 20, y - 1, 90, 1.2);
  }
  g.fillStyle = 'rgba(255,196,140,.14)';
  g.fillRect(x + 23, top - 74, 44, 44);
  g.restore();
  void r;
}
function leanTo(g, L, r) {
  const { h, base } = L;
  const wx = h.x;
  const ex = h.x - 58;
  // Its post and the wood stand on whatever ground is under them (it reaches out over the lower terrace).
  const pf = groundAt(ex + 2) ?? base;
  plank(g, ex, base - 44, 5, pf - base + 44, WOOD, true);
  // Split firewood stacked to the eaves, ends out (Dec 6, Adrian: the logs looked cheap; larchprops.js `cordwood`).
  const fy = groundAt(ex + 30) ?? base;
  ell(g, 'rgba(10,8,14,.3)', ex + 30, fy + 0.5, 34, 2.4);
  cordwood(g, ex + 6, wx + 1, fy, Math.max(3, Math.round((fy - base + 40) / 11)), r, { rad: 6.2, ragged: 0.1 });
  // The roof: shingles in two staggered courses on a rafter, snow along it.
  beam(g, wx + 2, base - 70, ex - 6, base - 40, 3, OAK);
  g.save();
  g.translate(wx + 2, base - 72);
  g.rotate(Math.atan2(30, -(wx + 2 - ex + 6)));
  const len = Math.hypot(30, wx + 8 - ex);
  for (const [row, y0] of [[0, -4.4], [1, -1]]) for (let k = 0, sx = row * 3.4; sx < len; k++) {
    const w = 6 + r() * 2.4;
    plank(g, sx, y0, Math.min(w, len - sx), 4.2, k % 3 === 1 ? '#4e3a2c' : k % 3 ? '#5a4434' : '#644c3a');
    sx += w;
  }
  snowCap(g, 0, len, -4.6, 3.4 * snowAt(ex), r);
  g.restore();
}
// Open sheds: posts and a back wall of boards in their own dark, a roof, and what each is for.
function shed(g, L, r) {
  const { h, base, top } = L;
  for (let x = h.x + 4; x < h.x + h.w - 4; x += 12) plank(g, x, top + 4, 12, base - top - 4, ['#4a3422', '#42301e', '#4e3826'][Math.floor(r() * 3)], true);
  g.fillStyle = 'rgba(8,6,6,.45)';
  g.fillRect(h.x + 4, top + 4, h.w - 8, base - top - 4);
  if (h.forge) {
    masonry(g, h.x + 6, base - 34, 46, 34, r, { mortar: '#2a2422', tone: 96, spread: 30, course: 7, vary: 3 });
    g.fillStyle = '#1a0e08';
    g.fillRect(h.x + 12, base - 36, 34, 4);
    shape(g, [[h.x + 4, top + 10], [h.x + 54, top + 10], [h.x + 44, base - 52], [h.x + 14, base - 52]], '#3a3430', LINE, 0.8);
    shape(g, [[h.x + 58, base - 26], [h.x + 82, base - 34], [h.x + 82, base - 18]], '#6a4a30', LINE, 0.8);
    for (let k = 0; k < 4; k++) {
      seg(g, IRON, 1.4, [[h.x + 60 + k * 7, top + 10], [h.x + 60 + k * 7, top + 34 + (k % 2) * 6]]);
      ell(g, '#4a4440', h.x + 60 + k * 7, top + 36 + (k % 2) * 6, 2.4, 3.6);
    }
  }
  if (h.larder) {
    // Dec 6 (they read as coffins): a hare hung by its hind feet, a cured ham, a string of fish, a second hare; a rail they hang from.
    beam(g, h.x + 8, top + 8, h.x + h.w - 8, top + 8, 3, OAK);
    const hare = (x, y, c) => {
      seg(g, '#cbbf9e', 0.8, [[x, y - 4], [x, y + 2]]);
      seg(g, INK, 3, [[x - 2, y + 2], [x - 1, y + 10]]);
      seg(g, INK, 3, [[x + 2, y + 2], [x + 1, y + 10]]);
      seg(g, c, 1.8, [[x - 2, y + 2], [x - 1, y + 10]]);
      seg(g, c, 1.8, [[x + 2, y + 2], [x + 1, y + 10]]);
      g.beginPath();
      g.ellipse(x, y + 22, 6, 13, 0, 0, TAU);
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 0.7;
      g.stroke();
      ell(g, '#e8e0d0', x + 1.5, y + 22, 2.4, 9);
      ell(g, 'rgba(30,18,10,.3)', x - 3.5, y + 22, 2, 10);
      g.beginPath();
      g.ellipse(x, y + 38, 4, 4.6, 0, 0, TAU);
      g.fillStyle = c;
      g.fill();
      g.stroke();
      for (const ex of [-1.6, 1.6]) {
        g.beginPath();
        g.ellipse(x + ex, y + 47, 1.4, 5.4, ex * 0.08, 0, TAU);
        g.fillStyle = c;
        g.fill();
        g.stroke();
      }
      ell(g, '#120c08', x + 2, y + 38, 0.6, 0.6);
    };
    hare(h.x + 22, top + 10, '#9a8670');
    hare(h.x + h.w - 22, top + 10, '#a8927a');
    // The ham: a drop of cured meat, its rind dark, the bone knuckle at the top, a twine loop.
    const mx = h.x + h.w / 2 - 14;
    seg(g, '#cbbf9e', 0.8, [[mx, top + 6], [mx, top + 16]]);
    g.beginPath();
    g.moveTo(mx - 2.4, top + 18);
    g.quadraticCurveTo(mx - 12, top + 36, mx - 7, top + 50);
    g.quadraticCurveTo(mx, top + 56, mx + 7, top + 50);
    g.quadraticCurveTo(mx + 12, top + 36, mx + 2.4, top + 18);
    g.closePath();
    g.fillStyle = '#7a3a26';
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.8;
    g.stroke();
    ell(g, '#c8806a', mx + 2, top + 42, 5, 8);
    ell(g, '#e8c0a8', mx + 2.5, top + 43, 2.6, 5);
    ell(g, 'rgba(255,230,200,.35)', mx + 5, top + 30, 1.4, 7);
    ell(g, '#e8dcc4', mx, top + 17, 2.8, 2.2);
    // The string of fish.
    const fx = h.x + h.w / 2 + 14;
    seg(g, '#cbbf9e', 0.8, [[fx, top + 6], [fx, top + 50]]);
    for (let k = 0; k < 4; k++) {
      const fy = top + 16 + k * 10;
      const d = k % 2 ? 1 : -1;
      g.beginPath();
      g.ellipse(fx + d * 5, fy, 6, 2.4, d * 0.25, 0, TAU);
      g.fillStyle = k % 2 ? '#8a9aa0' : '#9aa8a8';
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 0.6;
      g.stroke();
      shape(g, [[fx + d * 10.5, fy + d * 1.4], [fx + d * 14, fy - 1.6 + d * 1.4], [fx + d * 14, fy + 2.6 + d * 1.4]], '#6a7a80', LINE, 0.5);
      ell(g, 'rgba(255,255,255,.4)', fx + d * 5, fy - 1, 3.4, 0.6, d * 0.25);
      ell(g, '#120c08', fx + d * 1.2, fy - 0.4, 0.5, 0.5);
    }
  }
  if (h.hides) for (let i = 0; i < 3; i++) {
    const x = h.x + 30 + i * 46;
    seg(g, OAK, 2, [[x - 16, top + 10], [x + 16, top + 10]]);
    pelt(g, x, top + 12, 1.1, ['#9b7a55', '#7a5a3e', '#b0946a'][i], r);
  }
  if (h.name === 'range') {
    plank(g, h.x + 14, base - 30, h.w - 28, 5, WOOD);
    for (const lx of [h.x + 20, h.x + h.w - 26]) plank(g, lx, base - 26, 5, 26, OAK, true);
    for (let k = 0; k < 4; k++) beam(g, h.x + 40 + k * 12, base - 30, h.x + 46 + k * 12, top + 24, 2.4, '#5a3e28');
  }
  for (const x of [h.x, h.x + h.w / 2 - 4, h.x + h.w - 8]) plank(g, x, top, 8, base - top, WOOD, true);
  plank(g, h.x - 4, top - 2, h.w + 8, 7, OAK);
}

// ---------- Decks, bridges, the Long Stair ----------
function deck(g, d) {
  const r = seeded(d.x * 5 + 1);
  if (d.k === 'bridge') {
    // The rope bridge's anchors, on solid ground each side: a post sunk into the turf, lashed, its stay rope back to a stake (the deck and
    // ropes are live, drawBridge).
    for (const side of [-1, 1]) {
      const px = side < 0 ? d.x - 14 : d.x + d.w + 14;
      const sx = px + side * 34;
      logV(g, sx - 3, d.y - 16, d.y + 2, 6, 3);
      seg(g, '#9a845e', 1.3, [[px, d.y - 46], [sx, d.y - 12]]);
      seg(g, '#9a845e', 1.3, [[px, d.y - 30], [sx, d.y - 8]]);
      logV(g, px - 6, d.y - 54, d.y + 3, 12, 5);
      g.strokeStyle = '#b8a47e';
      g.lineWidth = 1.2;
      g.beginPath();
      for (const yy of [d.y - 47, d.y - 31, d.y - 4]) for (let q = 0; q < 3; q++) {
        g.moveTo(px - 6, yy + q * 2);
        g.lineTo(px + 6, yy + q * 2 + 1.2);
      }
      g.stroke();
      ell(g, 'rgba(8,6,12,.35)', px, d.y + 1, 12, 2);
    }
    return;
  }
  if (d.k === 'cave' || d.k === 'landing' || d.k === 'topwalk' || d.k === 'ledge') return;
  if (d.k === 'walk') return catwalk(g, d);
  if (d.k === 'stand') return treeStand(g, d);
  if (d.k === 'tower') {
    // The watchtower past the bridge: two legs braced, a plank deck with a rail, the parrots' den on top.
    const foot = groundAt(d.x + d.w / 2) ?? 195;
    beam(g, d.x + 6, d.y + 10, d.x + d.w - 6, foot - 10, 3, OAK);
    beam(g, d.x + d.w - 6, d.y + 10, d.x + 6, foot - 10, 3, OAK);
    for (const x of [d.x + 2, d.x + d.w - 8]) logV(g, x, d.y, foot, 6);
    plank(g, d.x - 6, d.y, d.w + 12, 7, WOOD);
    for (const x of [d.x - 4, d.x + d.w + 1]) plank(g, x, d.y - 46, 4, 46, WOOD, true);
    plank(g, d.x - 6, d.y - 24, d.w + 12, 3.5, WOOD);
    // Nov 23 (Adrian: add anything unique up there, a parrots' den, eggs, parrots flying): the hat is gone; on a platform over the rail
    // a woven roost, a dome of wattle with two round holes, bright feathers caught in the weave, a tuft of thatch on top, a perch through
    // it either side, and an open nest on the platform's end with three eggs. The birds are live (parrots.js). Shapes mine, unseen.
    const py = d.y - 48;
    const cx = d.x + d.w / 2 - 6;
    plank(g, d.x - 14, py, d.w + 28, 5, '#5a3e28');
    for (const x of [d.x - 10, d.x + d.w + 6]) beam(g, x, py + 5, x + (x < d.x ? 10 : -10), py + 22, 2.6, OAK);
    // The den's shadow on the platform, and husks the birds dropped.
    ell(g, 'rgba(10,8,14,.4)', cx - 4, py + 0.6, 40, 2.2);
    for (let k = 0; k < 9; k++) ell(g, k % 3 ? '#c8a870' : '#8a6a3a', d.x - 10 + r() * (d.w + 24), py + 0.4, 1, 0.5);
    // Perches: crooked branches through the den, bark, a lit top, a knot; drawn first so the weave covers where they go in.
    for (const s of [-1, 1]) {
      const pts = [[cx + s * 14, py - 25], [cx + s * 30, py - 26.5 - s * 0.5], [cx + s * 47, py - 28]];
      seg(g, INK, 4.2, pts);
      seg(g, '#6a4c30', 3, pts);
      seg(g, 'rgba(255,226,186,.4)', 0.8, pts.map(([x, y]) => [x, y - 1]));
      ell(g, '#3a2818', cx + s * 38, py - 27.2, 1.2, 0.9);
      seg(g, '#6a4c30', 1.2, [[cx + s * 40, py - 28], [cx + s * 44, py - 33]]);
      ell(g, '#5f8a3a', cx + s * 44.6, py - 34, 1.8, 1, -0.6 * s);
    }
    // The dome: a basket of withies woven over and under upright stakes, lit from the sun's side, darker toward the platform.
    const dome = [];
    for (let k = 0; k <= 24; k++) {
      const a = PI + (k / 24) * PI;
      dome.push([cx + Math.cos(a) * 34, py + Math.sin(a) * 34 * (1 - 0.05 * Math.sin(k * 1.3))]);
    }
    shape(g, dome, '#6e5030');
    g.save();
    path(g, dome);
    g.clip();
    g.fillStyle = hgrad(g, cx - 34, cx + 34, [[0, 'rgba(20,14,24,.35)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(255,200,130,.25)']]);
    g.fillRect(cx - 36, py - 36, 72, 36);
    for (let row = 0, y = py - 33; y < py + 2; y += 3.4, row++) {
      for (let x = cx - 36 + (row % 2) * 4.5; x < cx + 36; x += 9) {
        const lit = clamp01((x - cx + 34) / 68);
        ell(g, `rgb(${110 + lit * 60 | 0},${78 + lit * 44 | 0},${44 + lit * 22 | 0})`, x, y, 4.6, 1.5, Math.sin(row + x) * 0.05);
        seg(g, `rgba(255,230,190,${(0.15 + lit * 0.35).toFixed(2)})`, 0.5, [[x - 3.2, y - 1], [x + 3.2, y - 1]]);
        seg(g, 'rgba(30,18,8,.45)', 0.5, [[x - 3.6, y + 1.2], [x + 3.6, y + 1.2]]);
      }
    }
    g.fillStyle = vgrad(g, py - 10, py, [[0, 'rgba(10,8,14,0)'], [1, 'rgba(10,8,14,.45)']]);
    g.fillRect(cx - 36, py - 10, 72, 10);
    g.restore();
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    g.beginPath();
    dome.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    // Two holes: deep, a lip of bent withies, the lower lip lit, a smear of wear under the busy one.
    for (const [hx, hy, rr] of [[cx - 13, py - 12, 6.5], [cx + 12, py - 20, 5.5]]) {
      ell(g, '#3a2614', hx, hy + 1.6, rr + 2.2, rr * 0.9 + 1.8);
      ell(g, '#0c0806', hx, hy, rr, rr * 0.9);
      ell(g, 'rgba(60,40,24,.6)', hx + rr * 0.3, hy + rr * 0.35, rr * 0.6, rr * 0.35);
      g.strokeStyle = '#a07a48';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(hx, hy, rr + 1, rr * 0.9 + 1, 0, 0.15 * PI, 0.85 * PI);
      g.stroke();
      g.strokeStyle = '#5a3e22';
      g.beginPath();
      g.ellipse(hx, hy, rr + 1, rr * 0.9 + 1, 0, 0.85 * PI, 2.15 * PI);
      g.stroke();
    }
    ell(g, 'rgba(232,226,210,.5)', cx - 13, py - 3.4, 3, 1.4);
    // Two feathers caught in the weave, tucked, not stuck on.
    for (const [fx, fy, c, a] of [[cx - 25, py - 7, '#c8322a', 0.9], [cx + 24, py - 6, '#2f7cc4', -0.8]]) {
      g.save();
      g.translate(fx, fy);
      g.rotate(a);
      shape(g, [[0, 0], [1.4, -3.4], [0, -8], [-1.4, -3.4]], c, LINE, 0.4);
      seg(g, 'rgba(255,255,255,.4)', 0.35, [[0, -0.5], [0, -7.4]]);
      g.restore();
    }
    // A cap of straw on top: strands, the lit side warm.
    shape(g, [[cx - 14, py - 31], [cx - 8, py - 41], [cx - 1, py - 43], [cx + 7, py - 44], [cx + 12, py - 38], [cx + 15, py - 30]], ROOF.thatch, LINE, 0.8);
    for (let k = 0; k < 12; k++) {
      const x = cx - 12 + k * 2.3;
      seg(g, k % 2 ? 'rgba(255,226,170,.5)' : 'rgba(90,60,24,.5)', 0.6, [[x, py - 30.5], [x + 1 + (k % 3), py - 40 + Math.abs(k - 6) * 0.6]]);
    }
    // The open nest on the platform's end: a bowl of twigs, dark inside, down caught in it, three eggs, shaded, speckled.
    const nx = d.x + d.w + 12;
    ell(g, '#2a1a0e', nx, py - 2, 11, 4.5);
    for (const [ex, c] of [[-4.6, '#efe6d0'], [0.4, '#d6e6e4'], [5, '#efe6d0']]) {
      g.fillStyle = vgrad(g, py - 9, py - 1, [[0, '#fffaf0'], [0.5, c], [1, 'rgba(120,110,96,1)']]);
      g.beginPath();
      g.ellipse(nx + ex, py - 5, 2.7, 3.4, 0.1, 0, TAU);
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 0.4;
      g.stroke();
      for (let q = 0; q < 4; q++) ell(g, 'rgba(110,80,50,.55)', nx + ex - 1 + r() * 2.4, py - 6 + r() * 3, 0.35, 0.3);
      ell(g, 'rgba(255,255,255,.75)', nx + ex + 0.9, py - 7, 0.7, 1);
    }
    ell(g, 'rgba(240,236,226,.8)', nx - 8, py - 3.4, 1.6, 0.8);
    g.strokeStyle = '#8a6438';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let k = 0; k < 14; k++) {
      const u = k / 13;
      g.moveTo(nx - 12 + u * 24, py + 0.8);
      g.lineTo(nx - 10 + u * 20 + (k % 2 ? 2 : -2), py - 3.4 - Math.sin(u * PI) * 0.8);
    }
    g.stroke();
    seg(g, '#b8925a', 1.3, [[nx - 12, py - 1.6], [nx, py - 2.6], [nx + 12, py - 1.8]]);
    seg(g, 'rgba(255,230,190,.5)', 0.6, [[nx - 10, py - 2.8], [nx + 10, py - 3]]);
    return;
  }
  // The mill's lean-to roof, its gallery, the flume.
  if (d.k === 'gallery') {
    for (let x = d.x + 6; x < d.x + d.w; x += 14) plank(g, x, d.y + 5, 7, 6, OAK);
    plank(g, d.x, d.y, d.w, 6, WOOD);
    for (let x = d.x + 2; x <= d.x + d.w - 2; x += 9) plank(g, x, d.y - 24, 3, 24, WOOD, true);
    plank(g, d.x, d.y - 27, d.w, 4, WOOD);
    for (let x = d.x + 10; x < d.x + d.w; x += 76) beam(g, x, d.y + 30, x + 18, d.y + 6, 4, OAK);
    return;
  }
  if (d.k === 'flume') {
    // A wooden channel of water on trestles, its lip running off into the fall (the water is live).
    const foot = LF_LAVA + 20;
    for (let x = d.x + 6; x < d.x + d.w; x += 38) logV(g, x - 3, d.y + 7, foot, 6);
    beam(g, d.x + 6, d.y + 30, d.x + d.w - 8, d.y + 90, 3, OAK);
    plank(g, d.x, d.y - 12, d.w, 5, '#5a3e28');
    plank(g, d.x, d.y, d.w, 7, WOOD);
    plank(g, d.x, d.y - 13, 4, 20, OAK, true);
    return;
  }
  // The lean-to: a shingled board roof on two posts.
  const foot = groundAt(d.x + d.w / 2) ?? 420;
  for (let x = d.x + 4; x < d.x + d.w; x += 44) logV(g, x - 3, d.y + 6, foot, 6);
  plank(g, d.x, d.y, d.w, 7, WOOD);
}
function longStair(g) {
  // Nov 23 (Adrian: not a fan of the stairs; slanted, two switchback ramps): a timber frame against the Rise, the first ramp up to a
  // landing bolted to the cliff, the second back up to the top walk onto the Rise, a rail along each, cleats on the slopes, X braces
  // behind, iron straps into the rock, a lantern at the landing and one at the top. Every shape mine, unseen.
  const { a, b, land, top } = SWITCH;
  const FOOT = 272;
  const posts = [top.x + 6, 6625, 6712, 6800, land.x + land.w - 10];
  // Braces first, behind everything: an X in each bay, then a girt under each walk.
  for (let i = 0; i < posts.length - 1; i++) {
    const [p, q] = [posts[i], posts[i + 1]];
    beam(g, p + 3, 70, q - 3, FOOT - 14, 3, '#4e3624');
    beam(g, q - 3, 70, p + 3, FOOT - 14, 3, '#4e3624');
  }
  for (const px of posts) logV(g, px - 5, top.y + 4, FOOT, 10);
  // The first ramp, its rail on the near side, a post under its middle.
  logV(g, 6720 - 3, 214, FOOT, 7);
  boards(g, a[0], a[2], a[1], a[3]);
  walkRail(g, a[0], a[2], a[1], a[3]);
  // The landing on a beam out of the rock, a knee brace under it.
  plank(g, land.x - 6, land.y + 6, land.w + 10, 8, OAK);
  beam(g, land.x + 8, land.y + 46, land.x + land.w - 4, land.y + 10, 4, OAK);
  boards(g, land.x - 4, land.y, land.x + land.w + 2, land.y);
  // The second ramp back up over the first.
  boards(g, b[0], b[2], b[1], b[3]);
  walkRail(g, b[0], b[2], b[1], b[3]);
  // The top walk onto the Rise, a beam under it, its rail.
  plank(g, top.x - 4, top.y + 8, top.w + 8, 6, '#4a3420');
  boards(g, top.x - 4, top.y, top.x + top.w + 4, top.y);
  walkRail(g, top.x, top.y, top.x + top.w - 8, top.y, 60);
  // Iron straps into the rock at each walk's height.
  for (const y of [top.y, land.y, 230]) {
    plank(g, STAIR_X[1] - 10, y + 2, 13, 8, '#33302c');
    ell(g, '#8a8c92', STAIR_X[1] - 1, y + 6, 1.6, 1.6);
  }
  // A coil of rope on the landing's post, a lantern under the top walk over the landing, one at the top.
  ell(g, '#8a7656', land.x + land.w - 10, land.y - 30, 6, 7);
  ell(g, '#6a5a40', land.x + land.w - 10, land.y - 30, 3, 4);
  lantern(g, land.x + 22, land.y - 44, true);
  logV(g, top.x + 4, top.y - 40, top.y, 5);
  lantern(g, top.x + 6, top.y - 50, true);
}

// ---------- Props ----------
// Where each prop's foot shadow sits and how wide (the light's occlusion pass).
const PROP_W = { camp: 60, brewpot: 22, palisade: 100, stall: 60, trough: 34, board: 70, racks: 56, pen: 70, hutches: 48, cagecart: 58, netpost: 18, dummies: 60, rail: 34, target: 14, gong: 30, row3: 44, cover: 34, horn: 10, gate: 40, antlerarch: 36, woodpile: 34, block: 14, handcart: 34, wagon: 56, gamepole: 30, barrels: 30, anvil: 18, anvilbig: 30, quench: 16, grind: 24, bariron: 14, pelts: 30, washing: 34, sledge: 34, crates: 30, bush: 20, blades: 38, armour: 18, boat: 34, piles: 30 };
const PROP_FOOT = { palisade: -15, stall: 55, blades: 34, trough: 30, board: 65, racks: 52, pen: 63, hutches: 42, cagecart: 50, row3: 30, woodpile: 26, gamepole: 20 };
const COVERS = PROPS.filter(([k]) => k === 'cover').map(([, x]) => x);
// Ken's rock-fall (Dec 6, Adrian: "the rocks he pulls down, his kit"): a heap of boulders on a cliff's lip, held back on the drop side by
// two driven stakes and a slanted log brace, lashed over the top to a stake behind; one pull on the brace and it goes (sim.js
// `slideFrom`). f: the way it would fall. Shapes and sizes mine.
export function rockRig(g, x, y, f, r) {
  ell(g, 'rgba(8,6,12,.32)', x, y + 0.5, 36, 3);
  const stone = (dx, base, w, h) => {
    const c = 90 + r() * 28;
    drawStone(g, x + f * dx - w / 2, base - h + 1, w, h, [c + 6, c + 2, c - 8], r);
  };
  // Bottom row on the ground, two on them, one on top.
  stone(-18, y, 28, 18);
  stone(4, y, 26, 17);
  stone(-30, y, 18, 12);
  stone(-10, y - 15, 22, 15);
  stone(10, y - 13, 18, 13);
  stone(-1, y - 27, 16, 12);
  // The stakes on the drop side and the brace leaning on the heap.
  logV(g, x + f * 22 - 3, y - 24, y + 1, 6, 1);
  logV(g, x + f * 30 - 3, y - 18, y + 1, 5, 1);
  beam(g, x + f * 34, y, x + f * 6, y - 30, 4, '#6a4a30');
  // The lashing: from the front stake over the heap to a stake behind, a turn round each.
  logV(g, x - f * 40 - 2, y - 14, y + 1, 4, 1);
  for (const [c, w] of [['#24180e', 2], ['#c8b48a', 0.9]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x + f * 22, y - 22);
    g.quadraticCurveTo(x + f * 2, y - 48, x - f * 40, y - 12);
    g.stroke();
  }
  for (const sx of [x + f * 22, x - f * 40]) for (let k = 0; k < 2; k++) seg(g, '#c8b48a', 0.8, [[sx - 3, y - 20 + k * 3 + (sx === x - f * 40 ? 8 : 0)], [sx + 3, y - 19 + k * 3 + (sx === x - f * 40 ? 8 : 0)]]);
  // Its loose end, the one he pulls, coiled at the brace's foot.
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = k % 2 ? '#c8b48a' : '#8a7452';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(x + f * 40, y - 1.5, 6 - k * 1.4, 2 - k * 0.4, 0, 0, TAU);
    g.stroke();
  }
}
function prop(g, [k, x, f = 1]) {
  const y = groundAt(x) ?? 420;
  const r = seeded(Math.round(x * 3 + 7));
  switch (k) {
    case 'palisade':
      // Nov 23: the gate is drawn live (drawGate), its front over you.
      return;
    case 'camp': {
      // The Way Down's hunters' camp (Dec 6): a lean-to of poles thatched with spruce boughs at the back, its open side to the fire; a ring
      // of stones, charred ends, a tripod and a black kettle; a split-log seat; a hide stretched on a hoop; their packs. Fire live.
      const yb = y + TB + 3;
      const lx = x - 52;
      beam(g, lx - 4, yb + 2, lx + 30, yb - 46, 4, '#5a3e28');
      beam(g, lx + 38, yb + 2, lx + 30, yb - 46, 3.4, '#4a3222');
      beam(g, lx - 10, yb - 2, lx + 40, yb - 2, 3, '#4a3222');
      for (let k = 0; k < 9; k++) {
        const u = k / 8;
        const bx = lx - 2 + u * 30;
        const by = yb - u * 44;
        shape(g, [[bx - 9, by + 4], [bx + 2 + r() * 3, by - 12 - r() * 4], [bx + 10, by + 2]], k % 2 ? '#24392c' : '#2e4a38', LINE, 0.5);
        seg(g, 'rgba(255,214,160,.28)', 0.8, [[bx + 2, by - 9], [bx + 8, by + 1]]);
        if (r() < 0.55) ell(g, 'rgba(240,244,250,.92)', bx + 1, by - 9, 4 + r() * 3, 1.4);
      }
      ell(g, 'rgba(10,8,16,.35)', lx + 18, yb + 1, 26, 3);
      // Bedrolls and a pack under it.
      logH(g, lx + 2, lx + 26, yb - 4, 4, r, false);
      shape(g, [[lx + 24, yb], [lx + 26, yb - 14], [lx + 36, yb - 16], [lx + 38, yb]], '#5a4a34', LINE, 0.6);
      // The fire ring: stones, charred ends crossed, ash.
      ell(g, '#3a3436', x, y + 1, 15, 3.6);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        drawStone(g, x + Math.cos(a) * 14 - 3.5, y + Math.sin(a) * 3.2 - 3, 7, 5, [100 + k * 3, 98 + k * 3, 96 + k * 2], r);
      }
      for (const d of [-1, 1]) beam(g, x - d * 9, y - 1, x + d * 3, y - 5, 3, '#241810');
      // The tripod and kettle.
      for (const [fx, d] of [[x - 16, 1], [x + 16, -1]]) beam(g, fx, y + 1, x + d, y - 44, 2.4, '#6a4a30');
      seg(g, IRON, 0.9, [[x, y - 42], [x, y - 24]]);
      shape(g, [[x - 7, y - 24], [x + 7, y - 24], [x + 6, y - 15], [x - 6, y - 15]], '#26221e', LINE, 0.7);
      ell(g, '#3a3430', x, y - 24, 7, 1.6);
      // The seat: a split log on two rounds, right of the fire.
      for (const sx of [x + 26, x + 46]) logV(g, sx - 4, y - 8, y + 1, 8);
      logH(g, x + 20, x + 54, y - 10, 3.6, r, true);
      // A hide stretched on a bent hoop, propped at the back.
      const hx = x + 30;
      const hy = yb - 24;
      g.strokeStyle = '#5a4028';
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(hx, hy, 13, 19, 0.08, 0, TAU);
      g.stroke();
      pelt(g, hx, hy - 16, 0.6, '#9a7450', r);
      beam(g, hx + 4, hy + 16, hx + 12, yb + 2, 2, '#5a4028');
      return;
    }
    case 'brewpot': {
      // Hessa's brew (Nov 23): a ring of stones, charred logs, a tripod of poles, a black pot on its chain (fire and steam live).
      for (let k = 0; k < 6; k++) drawStone(g, x - 15 + k * 6, y - 4, 6, 4.5, [96 + k * 4, 92 + k * 4, 86 + k * 4], r);
      for (const d of [-1, 1]) beam(g, x - d * 10, y - 3, x + d * 4, y - 6, 3, '#2a1c12');
      for (const [fx, d] of [[x - 18, 1], [x + 18, -1]]) beam(g, fx, y, x + d * 1, y - 58, 2.6, '#7a5838');
      beam(g, x + 3, y + 1, x, y - 58, 2.4, '#6a4a30');
      seg(g, IRON, 0.9, [[x, y - 56], [x, y - 30]]);
      shape(g, [[x - 11, y - 30], [x + 11, y - 30], [x + 9, y - 18], [x + 4, y - 14], [x - 4, y - 14], [x - 9, y - 18]], '#26221e', LINE, 0.8);
      ell(g, '#3a3430', x, y - 30, 11, 2.2);
      ell(g, '#5a6a3a', x, y - 30.4, 9, 1.4);
      seg(g, 'rgba(255,240,220,.2)', 1, [[x - 8, y - 27], [x - 6, y - 19]]);
      return;
    }
    case 'stall':
      // Dec 6 (Adrian: it looked cheap): larchprops.js.
      return stall(g, x, y, r, snowAt(x));
    case 'blades':
      return swordRack(g, x, y, r);
    case 'armour':
      return armourStand(g, x, y);
    case 'trough': {
      // A trough hewn from a log, on stone, a spout off a post (its water live).
      drawStone(g, x + 4, y - 8, 14, 8, [130, 126, 118], r);
      drawStone(g, x + 44, y - 8, 14, 8, [124, 120, 112], r);
      logH(g, x, x + 62, y - 17, 9, r);
      g.fillStyle = '#2a4a54';
      g.fillRect(x + 4, y - 25, 52, 4);
      seg(g, 'rgba(190,226,236,.6)', 0.8, [[x + 6, y - 25], [x + 54, y - 25]]);
      logV(g, x + 52, y - 74, y - 20, 8);
      beam(g, x + 52, y - 46, x + 32, y - 42, 4, OAK);
      return;
    }
    case 'board': {
      // The village board (Nov 21, later, Adrian: bigger, and you read it; noticeboard.js has it up close): two stout posts, a wide board of
      // planks under a shingled hood, notices pinned in layers, a red bounty, a sketch of a stag, a map, a ribbon of seals, a lantern.
      const W = 130;
      for (const px of [x + 4, x + W - 12]) logV(g, px, y - 118, y + 2, 8);
      plank(g, x - 4, y - 112, W + 8, 64, '#6a4a30');
      for (let k = 0; k < 8; k++) plank(g, x - 2 + k * 16.5, y - 110, 16.5, 60, ['#7a5838', '#6e5032', '#80603e'][k % 3], true);
      plank(g, x - 6, y - 48, W + 12, 5, OAK);
      plank(g, x - 6, y - 114, W + 12, 5, OAK);
      const notes = [[6, -106, 22, 26, '#e8dcc0', 0.05], [30, -104, 18, 22, '#d8ccb0', -0.06], [52, -107, 24, 30, '#efe4ca', 0.02], [80, -105, 20, 24, '#e0d4b6', -0.04], [102, -106, 22, 20, '#d4c8a8', 0.07], [10, -78, 20, 22, '#d8ccb0', -0.08], [34, -80, 26, 26, '#e8d8c0', 0.03], [64, -76, 18, 20, '#efe4ca', -0.05], [86, -82, 30, 28, '#dcd0b2', 0.04], [112, -80, 12, 18, '#c8bca0', -0.1]];
      for (const [i, [nx, ny, nw, nh, col, rot]] of notes.entries()) {
        g.save();
        g.translate(x + nx + nw / 2, y + ny + nh / 2);
        g.rotate(rot);
        g.fillStyle = 'rgba(14,8,4,.35)';
        g.fillRect(-nw / 2 + 1.2, -nh / 2 + 1.6, nw, nh);
        shape(g, [[-nw / 2, -nh / 2], [nw / 2, -nh / 2 + 0.4], [nw / 2 - 0.4, nh / 2], [-nw / 2 + 0.6, nh / 2 - 0.3]], col, LINE, 0.4);
        g.strokeStyle = i === 2 ? '#8a2a20' : 'rgba(40,30,20,.55)';
        g.lineWidth = 0.6;
        g.beginPath();
        const top = i === 2 ? -nh / 2 + 13 : -nh / 2 + 4;
        for (let q = top; q < nh / 2 - 3; q += 3) {
          g.moveTo(-nw / 2 + 2.5, q);
          g.lineTo(nw / 2 - 2.5 - ((q * 7) % 5), q);
        }
        g.stroke();
        if (i === 2) {
          // The bounty: a wolf's head in red over the lines.
          shape(g, [[-5, -nh / 2 + 10], [-6, -nh / 2 + 3], [-2, -nh / 2 + 6], [2, -nh / 2 + 6], [6, -nh / 2 + 3], [5, -nh / 2 + 10], [0, -nh / 2 + 12]], '#8a2a20');
        } else if (i === 8) {
          // A map: the river, the village's dot.
          seg(g, '#5d6f8a', 1, [[-nw / 2 + 3, -4], [-4, 0], [3, -3], [nw / 2 - 3, 4]]);
          ell(g, '#8a2a20', 2, 2, 1.6, 1.6);
        } else if (i === 6) {
          // A stag in charcoal.
          ell(g, '#3a2e24', 0, 3, 6, 3);
          seg(g, '#3a2e24', 1, [[4, 1], [7, -5], [5, -9], [9, -8]]);
        }
        ell(g, i % 3 ? '#8a2a20' : '#c9a24a', 0, -nh / 2 + 1.6, 1.2, 1.2);
        g.restore();
      }
      // A string of wax seals and a tag on twine across the bottom.
      seg(g, '#c8b88e', 0.6, [[x + 6, y - 55], [x + W / 2, y - 52], [x + W - 6, y - 56]]);
      for (let k = 0; k < 5; k++) ell(g, ['#8a2a20', '#c9a24a', '#5d6f8a'][k % 3], x + 16 + k * 24, y - 52 + Math.sin(k) * 1.5, 2.2, 2.2);
      // The hood: shingles in two courses, lit on its right.
      shape(g, [[x - 16, y - 112], [x + W / 2, y - 140], [x + W + 16, y - 112]], ROOF.shingle, LINE, 1);
      g.save();
      path(g, [[x - 16, y - 112], [x + W / 2, y - 140], [x + W + 16, y - 112]]);
      g.clip();
      for (let yy = y - 116; yy > y - 142; yy -= 6) {
        g.fillStyle = 'rgba(20,12,8,.45)';
        g.fillRect(x - 20, yy, W + 40, 1.2);
        for (let xx = x - 16 + ((yy / 6) % 2) * 5; xx < x + W + 16; xx += 10) g.fillRect(xx, yy - 5, 0.8, 5);
      }
      g.fillStyle = 'rgba(255,214,170,.18)';
      g.fillRect(x + W / 2, y - 142, W, 32);
      g.restore();
      lantern(g, x + W + 10, y - 92, true);
      return;
    }
    case 'racks':
      // Hides on stretching frames, laced into them.
      for (let i = 0; i < 3; i++) {
        const fx = x + i * 38;
        for (const px of [fx, fx + 30]) plank(g, px, y - 84, 4, 84, OAK, true);
        plank(g, fx - 2, y - 84, 36, 4, OAK);
        plank(g, fx - 2, y - 22, 36, 4, OAK);
        pelt(g, fx + 17, y - 78, 1.15, ['#9b7a55', '#7a5a3e', '#b0946a'][i], r);
        g.strokeStyle = 'rgba(200,184,150,.7)';
        g.lineWidth = 0.5;
        g.beginPath();
        for (let q = 0; q < 6; q++) {
          g.moveTo(fx + 4, y - 74 + q * 9);
          g.lineTo(fx + 8, y - 72 + q * 9);
          g.moveTo(fx + 30, y - 74 + q * 9);
          g.lineTo(fx + 26, y - 72 + q * 9);
        }
        g.stroke();
      }
      return;
    // Dec 6 (Adrian: "do the same here"): the yard, the Rise and the range redrawn (larchprops.js).
    case 'pen':
      return goatPen(g, x, y, r, snowAt(x));
    case 'hutches':
      return hutches(g, x, y, r, snowAt(x));
    case 'cagecart':
      return cageCart(g, x, y, r, snowAt(x));
    case 'netpost':
      // Nets hung to dry from a post's arm, their mesh sagging, floats of wood.
      logV(g, x - 4, y - 94, y + 2, 8);
      beam(g, x, y - 88, x + 44, y - 88, 4, OAK);
      g.strokeStyle = 'rgba(206,192,160,.75)';
      g.lineWidth = 0.6;
      g.beginPath();
      for (let k = 0; k <= 8; k++) {
        g.moveTo(x + 4 + k * 5, y - 86);
        g.quadraticCurveTo(x + 6 + k * 5, y - 60, x + 2 + k * 4.6, y - 36 - (k % 2) * 4);
      }
      for (let q = 0; q < 6; q++) {
        g.moveTo(x + 4, y - 80 + q * 8);
        g.quadraticCurveTo(x + 24, y - 76 + q * 9, x + 44 - q * 2, y - 80 + q * 8);
      }
      g.stroke();
      for (let k = 0; k < 4; k++) ell(g, '#c8a870', x + 8 + k * 10, y - 38 - (k % 2) * 4, 2.4, 1.6);
      return;
    case 'hoist': {
      // The game hoist off the Long Stair's top: a jib, a brace, a pulley, the rope, a barred crate with a hare in it hanging over the yard.
      beam(g, STAIR_X[0] + 10, 40, x - 30, 34, 7, OAK);
      beam(g, STAIR_X[0] + 10, 92, x - 4, 38, 4, OAK);
      ell(g, '#2a1c12', x, 44, 7, 7);
      ell(g, '#6a4a30', x, 44, 5, 5);
      ell(g, '#8a8c92', x, 44, 1.6, 1.6);
      seg(g, '#c8b88e', 1.2, [[x, 50], [x, 206]]);
      seg(g, '#c8b88e', 0.9, [[x - 13, 210], [x, 200], [x + 13, 210]]);
      plank(g, x - 17, 210, 34, 6, '#4a3420');
      plank(g, x - 17, 258, 34, 6, '#4a3420');
      g.fillStyle = '#100a06';
      g.fillRect(x - 15, 216, 30, 42);
      ell(g, '#a08a70', x - 2, 251, 8, 5.4);
      ell(g, '#a08a70', x + 5, 245, 3.6, 3.2);
      ell(g, '#9a8468', x + 4, 239, 1.1, 4, 0.2);
      for (let bx = x - 15; bx <= x + 13; bx += 6) plank(g, bx, 216, 2.4, 42, '#5a4a3a', true);
      return;
    }
    case 'dummies':
      return dummies(g, x, y, r);
    case 'wheel':
      return;
    case 'rail':
      return shootBench(g, x, y, r);
    case 'target':
    case 'row3':
      return rangeTarget(g, x, y, r, snowAt(x), k === 'row3');
    case 'gong':
      return gong(g, x, y, r, snowAt(x));
    case 'cover':
      return cover(g, x, y, r, snowAt(x), COVERS.indexOf(x) % 3);
    // In the river between the islands (Dec 6): a rowboat on its painter, an old jetty's piles.
    case 'boat':
      return rowboat(g, x, RIVER.y, r, snowAt(x - 80));
    case 'piles':
      return piles(g, x, RIVER.y, r, snowAt(x - 80));
    case 'horn':
      // The range's horn on its post: a long ram's horn, bound in leather.
      logV(g, x - 4, y - 102, y + 2, 7);
      g.lineCap = 'round';
      for (const [w, col] of [[9, '#2a1e14'], [7, '#d8c8a2']]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x + 2, y - 92);
        g.quadraticCurveTo(x + 30, y - 112, x + 44, y - 90);
        g.stroke();
      }
      g.lineCap = 'butt';
      ell(g, '#2a1e14', x + 44, y - 89, 5, 4);
      for (const u of [0.3, 0.6]) seg(g, '#5a3a22', 2, [[x + 6 + u * 34, y - 104 + u * 6], [x + 9 + u * 34, y - 96 + u * 6]]);
      return;
    case 'gate':
      // The far gate: two posts, a beam, skulls, a rack on top.
      logV(g, x, y - 120, y + 2, 11);
      logV(g, x + 50, y - 120, y + 2, 11);
      logH(g, x - 12, x + 74, y - 126, 7, r);
      for (const sx of [x + 5, x + 55]) {
        ell(g, '#e8dcc4', sx, y - 104, 6, 5);
        ell(g, '#2a2420', sx - 2, y - 105, 1.3, 1.6);
        ell(g, '#2a2420', sx + 2, y - 105, 1.3, 1.6);
      }
      antlerRack(g, x + 30, y - 134, 1.1);
      return;
    case 'antlerarch': {
      // An arch of shed antlers wired along a bent pole between two posts.
      logV(g, x - 34, y - 100, y + 2, 8);
      logV(g, x + 26, y - 100, y + 2, 8);
      g.lineCap = 'round';
      for (const [w, col] of [[5, '#2a1e14'], [3.4, '#e2d6bc']]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x - 30, y - 96);
        g.quadraticCurveTo(x, y - 146, x + 30, y - 96);
        for (let k = 1; k < 9; k++) {
          const u = k / 9;
          const ax = mix(x - 30, x + 30, u);
          const ay = y - 96 - Math.sin(u * PI) * 25;
          g.moveTo(ax, ay);
          g.lineTo(ax + (u - 0.5) * 18, ay - 12 - (k % 3) * 3);
        }
        g.stroke();
      }
      g.lineCap = 'butt';
      return;
    }
    case 'woodpile': {
      // Dec 6 (Adrian: the logs looked cheap): a cord of split wood, each piece its own (larchprops.js `cordwood`), between two stakes,
      // under a lean of boards with snow on it.
      ell(g, 'rgba(10,8,14,.32)', x + 30, y + 0.5, 36, 2.6);
      cordwood(g, x + 3, x + 57, y, 4, r, { rad: 6.2, ragged: 0.15 });
      for (const px of [x - 1, x + 57]) logV(g, px, y - 56, y + 1, 4.4, 2);
      beam(g, x - 6, y - 50, x + 66, y - 58, 4.4, OLDW);
      beam(g, x - 4, y - 54, x + 64, y - 62, 3.4, '#8a7a68');
      snowCap(g, x - 5, x + 65, y - 60.5, 3.6 * snowAt(x), r);
      return;
    }
    case 'block':
      // Dec 6: the stump on its roots (larchprops.js); the woodcutter's axe is in his hands now (larchfolk.js), the log he splits live.
      return chopBlock(g, x, y, r);
    case 'handcart':
      plank(g, x - 30, y - 32, 52, 14, WOOD);
      beam(g, x + 20, y - 26, x + 50, y - 12, 3.4, OAK);
      for (let k = 0; k < 3; k++) logH(g, x - 28, x + 18, y - 37 - k * 6, 3.2, r);
      ell(g, '#2a1c12', x - 6, y - 12, 12, 12);
      ell(g, WOOD, x - 6, y - 12, 9, 9);
      for (let q = 0; q < 6; q++) seg(g, '#3a2818', 1.3, [[x - 6, y - 12], [x - 6 + Math.cos(q) * 9, y - 12 + Math.sin(q) * 9]]);
      return;
    case 'wagon':
      // Dec 6 (Adrian: the haybale looked cheap): larchprops.js.
      return wagon(g, x, y, r, snowAt(x));
    case 'gamepole':
      // A pole with the day's catch hung from its arm: hares and grouse.
      logV(g, x - 3, y - 94, y + 2, 7);
      beam(g, x - 8, y - 90, x + 48, y - 90, 4, OAK);
      for (let i = 0; i < 4; i++) {
        const gx = x + 4 + i * 13;
        seg(g, '#c8b88e', 0.7, [[gx, y - 88], [gx, y - 82]]);
        if (i % 2) {
          ell(g, '#6a5a44', gx, y - 70, 4.4, 10);
          ell(g, '#4a3a2c', gx - 1.6, y - 72, 2, 7);
          ell(g, '#6a5a44', gx, y - 58, 3, 3);
        } else {
          ell(g, '#9a8670', gx, y - 68, 4, 12);
          ell(g, '#9a8670', gx, y - 82, 2, 3);
          ell(g, '#e8dcc8', gx + 1, y - 60, 2.4, 3);
        }
      }
      return;
    case 'barrels':
      barrel(g, x - 22, y - 28, 20, 28);
      barrel(g, x + 1, y - 28, 20, 28);
      barrel(g, x - 10, y - 55, 20, 27);
      return;
    case 'crates':
      return crateStack(g, x, y, r, snowAt(x));
    // The blacksmith's front (Nov 22): the quench tub, the grindstone on its frame, bar iron leaning on the wall.
    case 'quench':
      barrel(g, x - 14, y - 18, 28, 18);
      g.fillStyle = '#16222a';
      g.fillRect(x - 11, y - 19, 22, 2.4);
      seg(g, 'rgba(180,210,230,.5)', 0.8, [[x - 8, y - 18.6], [x + 6, y - 18.6]]);
      seg(g, IRON, 1.3, [[x + 4, y - 18], [x + 12, y - 40]]);
      seg(g, IRON, 1.3, [[x + 6, y - 18], [x + 14, y - 39]]);
      return;
    case 'grind':
      for (const [a, b] of [[-16, -10], [16, 10]]) beam(g, x + a, y, x + b, y - 26, 3, OAK);
      plank(g, x - 18, y - 28, 36, 4, WOOD);
      ell(g, '#2a2624', x, y - 32, 15.5, 15.5);
      ell(g, '#8a8478', x, y - 32, 14, 14);
      ell(g, '#a09a8c', x - 2, y - 34, 9, 9);
      ell(g, '#5a5650', x, y - 32, 2.6, 2.6);
      seg(g, IRON, 1.6, [[x, y - 32], [x + 13, y - 40]]);
      seg(g, '#6a4a30', 2.4, [[x + 13, y - 40], [x + 13, y - 33]]);
      return;
    case 'bariron':
      for (let k = 0; k < 5; k++) seg(g, k % 2 ? '#4a4a50' : '#3a3a3e', 2.2, [[x - 8 + k * 4, y], [x - 2 + k * 3.4, y - 54 + (k % 3) * 4]]);
      seg(g, 'rgba(255,230,200,.3)', 0.6, [[x - 7, y - 1], [x - 1, y - 53]]);
      return;
    // The blacksmith's own, out front (Nov 22, later): the same anvil, full size, on a banded stump.
    case 'anvilbig':
      g.save();
      g.translate(x, y);
      g.scale(1.55, 1.55);
      logV(g, -9, -21, 1.5, 18);
      g.fillStyle = IRON;
      g.fillRect(-10, -14, 20, 2.4);
      shape(g, [[-21, -31], [12, -31], [22, -26], [10, -23], [7, -21], [-10, -21], [-15, -25]], '#3e3e46', LINE, 0.7);
      seg(g, 'rgba(255,230,200,.45)', 0.8, [[-19, -30.5], [12, -30.5]]);
      seg(g, '#6a4a30', 1.4, [[-6, -33], [12, -35]]);
      g.fillStyle = '#3a3a40';
      g.fillRect(-10, -36, 5, 6);
      g.restore();
      return;
    case 'anvil':
      logV(g, x - 8, y - 20, y + 2, 16);
      shape(g, [[x - 20, y - 30], [x + 12, y - 30], [x + 22, y - 25], [x + 10, y - 22], [x + 6, y - 20], [x - 10, y - 20], [x - 14, y - 24]], '#3a3a3e', LINE, 0.8);
      seg(g, 'rgba(255,230,200,.4)', 1, [[x - 18, y - 29.5], [x + 12, y - 29.5]]);
      return;
    case 'pelts':
      for (const px of [x - 28, x + 22]) logV(g, px, y - 84, y + 2, 6);
      beam(g, x - 30, y - 82, x + 30, y - 82, 4, OAK);
      pelt(g, x - 8, y - 78, 1, '#9b7a55', r);
      pelt(g, x + 12, y - 78, 0.85, '#6a5a4a', r);
      return;
    case 'washing':
      for (const px of [x - 32, x + 28]) logV(g, px, y - 82, y + 2, 5);
      seg(g, '#c8b88e', 1, [[x - 30, y - 78], [x, y - 70], [x + 30, y - 78]]);
      for (let i = 0; i < 4; i++) {
        const wx = x - 24 + i * 14;
        const sag = y - 76 + Math.sin(((i + 0.5) / 4) * PI) * 7;
        const col = ['#8a3b2b', '#e6dcc4', '#5d6f8a', '#a89a7a'][i];
        shape(g, [[wx, sag], [wx + 11, sag + 0.5], [wx + 12, sag + 18 + (i % 2) * 6], [wx - 0.5, sag + 17 + (i % 2) * 6]], col, LINE, 0.5);
        g.fillStyle = 'rgba(20,12,8,.2)';
        g.fillRect(wx, sag, 3, 18);
      }
      return;
    case 'sledge':
      // A hauling sled, runners curled up at the front, a load of furs lashed on.
      seg(g, '#2a1c12', 3.4, [[x - 34, y - 3], [x + 26, y - 3]]);
      g.strokeStyle = '#2a1c12';
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(x + 26, y - 3);
      g.quadraticCurveTo(x + 40, y - 4, x + 36, y - 18);
      g.stroke();
      for (const px of [x - 26, x + 14]) plank(g, px, y - 14, 4, 11, OAK, true);
      plank(g, x - 34, y - 18, 62, 5, WOOD);
      ell(g, '#7a5a3e', x - 8, y - 26, 24, 9);
      ell(g, '#9b7a55', x - 2, y - 30, 16, 6);
      seg(g, '#c8b88e', 1, [[x - 22, y - 18], [x - 14, y - 34]]);
      seg(g, '#c8b88e', 1, [[x + 8, y - 18], [x + 12, y - 34]]);
      return;
    case 'bush':
      canopy(g, x, y - 12, 18, 7, 5, 0.6, r, ['#22391c', '#3d6628', '#6f9a44']);
      return;
    case 'rockrig':
      rockRig(g, x, y, f, r);
      return;
    default:
  }
}

// ======================================================================================================================================
// ---------- Poles and wires, things on the ground, things hung up (Nov 21, Adrian: the village alive; posts with cables along almost
// all the path, some lit festoons, some only wire, varied; more on the floor; more hanging) ----------
// Where a pole or a thing on the ground may not go: in a house, on the Long Stair, on a prop, on a flag, at the watchtower.
const AVOID = [];
for (const L of LAYOUT) AVOID.push([L.roof.rl - 16, L.roof.rr + 16, 'house']);
AVOID.push([STAIR_X[0] - 40, STAIR_X[1] + 10]);
for (const [k, x] of PROPS) {
  const w = PROP_W[k] ?? 20;
  const f = PROP_FOOT[k] ?? 0;
  AVOID.push([x + f - w - 10, x + f + w + 10]);
}
for (const [x] of FLAGS) AVOID.push([x - 24, x + 24]);
for (const d of DECKS) if (d.k === 'tower') AVOID.push([d.x - 24, d.x + d.w + 24]);
const segAt = (x, m) => GROUND.find(([a, b, , k]) => x >= a + m && x < b - m && k !== 'step');
const free = (x, list, m = 0) => !list.some(([a, b]) => x > a - m && x < b + m);
// Poles: a type each (crossarm, single bracket, lamp, junction box, twin arms), some leaning, some with a guy wire.
const POLES = (() => {
  const r = seeded(9091);
  const out = [];
  for (let x = -420; x < LF_END - 120; ) {
    let px = null;
    for (let d = 0; d < 170 && px == null; d += 6) {
      if (segAt(x + d, 16) && free(x + d, AVOID)) px = x + d;
      else if (x - d > (out[out.length - 1]?.x ?? -1e9) + 170 && segAt(x - d, 16) && free(x - d, AVOID)) px = x - d;
    }
    if (px == null) {
      x += 170;
      continue;
    }
    const v = r();
    const type = v < 0.32 ? 'cross' : v < 0.52 ? 'single' : v < 0.72 ? 'lamp' : v < 0.86 ? 'box' : 'twin';
    out.push({ x: px, y: groundAt(px), h: 146 + r() * 28, type, lean: r() < 0.3 ? (r() - 0.5) * 0.09 : 0, guy: r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0, r: r() });
    x = px + 250 + r() * 170;
  }
  return out;
})();
// A point up a pole (along its lean): u units up, ox units across.
const poleAt = (P, u, ox = 0) => [P.x + Math.sin(P.lean) * u + Math.cos(P.lean) * ox, P.y - Math.cos(P.lean) * u + Math.sin(P.lean) * ox];
const wiresOf = (P) => {
  const h = P.h;
  if (P.type === 'cross') return [poleAt(P, h - 9, -15), poleAt(P, h - 9, 0), poleAt(P, h - 9, 15)];
  if (P.type === 'twin') return [poleAt(P, h - 7, -11), poleAt(P, h - 21, 11)];
  if (P.type === 'box') return [poleAt(P, h - 3, 5), poleAt(P, h - 17, -5)];
  return [poleAt(P, h - 3, 5)];
};
// Spans between neighbours (no more than 900 apart, the gorge's included): plain wire, or a festoon of bulbs on the first, sometimes a
// heavier cable hanging low as well. Each wire a catenary: [x0, y0, x1, y1, sag].
const SPANS = [];
const BULBS = [];
{
  const r = seeded(7717);
  for (let i = 0; i + 1 < POLES.length; i++) {
    const A = POLES[i];
    const B = POLES[i + 1];
    const dx = B.x - A.x;
    if (dx > 900) continue;
    const wa = wiresOf(A);
    const wb = wiresOf(B);
    const n = Math.min(wa.length, wb.length);
    const festoon = r() < 0.45;
    // The lowest the ground gets under the span (a span over a gap measures from the banks).
    let low = Math.min(A.y, B.y);
    for (let x = A.x; x <= B.x; x += 20) {
      const gy = groundAt(x);
      if (gy != null) low = Math.min(low, gy);
    }
    for (let k = 0; k < n; k++) {
      const room = low - 100 - Math.max(wa[k][1], wb[k][1]);
      const sag = Math.max(2, Math.min(room, Math.min(festoon && k === 0 ? 22 : 26, 6 + dx * (festoon && k === 0 ? 0.04 : 0.035) + r() * 6)));
      const w = [wa[k][0], wa[k][1], wb[k][0], wb[k][1], sag, festoon && k === 0 ? 'festoon' : 'wire'];
      SPANS.push(w);
      if (w[5] === 'festoon') {
        const m = Math.floor(dx / 24);
        for (let q = 1; q < m; q++) {
          const u = q / m;
          const [x, y] = catAt(w, u);
          BULBS.push([x, y + 5, r() < 0.08 ? 0 : 1, r() < 0.15 ? 'amber' : 'warm']);
        }
      }
    }
    if (r() < 0.3) {
      const a = poleAt(A, A.h * 0.62, 3);
      const b = poleAt(B, B.h * 0.62, -3);
      SPANS.push([a[0], a[1], b[0], b[1], Math.max(2, Math.min(30, low - 70 - Math.max(a[1], b[1]), 12 + dx * 0.05)), 'cable']);
    }
  }
}
function catAt([x0, y0, x1, y1, sag], u) {
  return [mix(x0, x1, u), mix(y0, y1, u) + sag * 4 * u * (1 - u)];
}
// Lamps on their arms, and the drops from a pole to a lit house nearby.
const LAMPS = POLES.filter((P) => P.type === 'lamp').map((P) => {
  const d = P.r < 0.5 ? 1 : -1;
  const [x, y] = poleAt(P, P.h - 10, d * 26);
  return [x, y + 14, d];
});
const DROPS = [];
for (const L of LAYOUT) {
  if (!L.h.lit || L.h.style === 'open') continue;
  const P = POLES.filter((q) => Math.abs(q.y - (groundAt(L.cx) ?? 0)) < 6 && (q.x < L.left - 10 ? L.left - q.x : q.x - L.left - L.w) < 240 && (q.x < L.left - 10 || q.x > L.left + L.w + 10)).sort((p, q) => Math.abs(p.x - L.cx) - Math.abs(q.x - L.cx))[0];
  if (!P) continue;
  const [px, py] = wiresOf(P).at(-1);
  const hx = P.x < L.left ? L.left + 4 : L.left + L.w - 4;
  DROPS.push([px, py, hx, L.top + 16, 6 + Math.abs(hx - px) * 0.05]);
}
function drawWire(g, w, col, lw) {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.beginPath();
  for (let q = 0; q <= 24; q++) {
    const [x, y] = catAt(w, q / 24);
    if (q) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
}
function drawPole(g, P) {
  const sn = snowAt(P.x);
  g.save();
  g.translate(P.x, P.y);
  g.rotate(P.lean);
  if (P.guy) {
    g.restore();
    const [gx, gy] = poleAt(P, P.h * 0.75);
    seg(g, 'rgba(30,26,24,.85)', 0.8, [[gx, gy], [P.x + P.guy * 46, P.y]]);
    logV(g, P.x + P.guy * 46 - 2, P.y - 6, P.y + 2, 4, 2);
    g.save();
    g.translate(P.x, P.y);
    g.rotate(P.lean);
  }
  logV(g, -4, -P.h, 3, 8, 0);
  // Climbing pegs, a tag, the cap.
  for (let k = 0; k < 4; k++) plank(g, k % 2 ? 2 : -6, -40 - k * 16, 4, 2, '#3a3430');
  ell(g, '#3a3430', 0, -P.h, 4.6, 1.6);
  if (sn > 0) ell(g, `rgba(250,246,244,${sn.toFixed(2)})`, 0, -P.h - 1, 4.6, 1.8, 0, PI, TAU);
  const h = P.h;
  const insul = (x, y) => {
    g.fillStyle = '#2a2624';
    g.fillRect(x - 0.8, y, 1.6, 4);
    ell(g, P.r < 0.5 ? '#d8d4c8' : '#5a8a78', x, y - 1, 2.4, 3);
    ell(g, 'rgba(255,255,255,.5)', x + 0.8, y - 2, 0.7, 1.3);
  };
  if (P.type === 'cross') {
    plank(g, -19, -h + 9, 38, 4, '#5a4030');
    beam(g, -12, -h + 22, -2, -h + 13, 2, '#4a3424');
    beam(g, 12, -h + 22, 2, -h + 13, 2, '#4a3424');
    for (const ox of [-15, 0, 15]) insul(ox, -h + 5);
  } else if (P.type === 'twin') {
    plank(g, -14, -h + 7, 14, 3, '#5a4030');
    plank(g, 0, -h + 21, 14, 3, '#5a4030');
    insul(-11, -h + 3);
    insul(11, -h + 17);
  } else if (P.type === 'box') {
    plank(g, 0, -h + 2, 8, 2, '#3a3430');
    plank(g, -8, -h + 16, 8, 2, '#3a3430');
    insul(5, -h);
    insul(-5, -h + 14);
    // A junction box, its door, a dented sign.
    g.fillStyle = '#4a4e4c';
    g.fillRect(-7, -h * 0.5 - 10, 14, 18);
    g.strokeStyle = LINE;
    g.lineWidth = 0.7;
    g.strokeRect(-7, -h * 0.5 - 10, 14, 18);
    g.fillStyle = 'rgba(255,230,200,.25)';
    g.fillRect(-7, -h * 0.5 - 10, 14, 1.4);
    g.fillStyle = '#c8b24a';
    g.fillRect(-4, -h * 0.5 - 5, 8, 5);
    seg(g, '#1a1614', 1, [[0, -h * 0.5 + 8], [0, -h * 0.5 + 30], [5, -h * 0.5 + 34]]);
  } else {
    plank(g, 0, -h + 2, 9, 2, '#3a3430');
    insul(5, -h);
  }
  g.restore();
  if (P.type === 'lamp') {
    // A curved iron arm out from the pole, an enamel shade, its bulb.
    const d = P.r < 0.5 ? 1 : -1;
    const [ax, ay] = poleAt(P, P.h - 10);
    const [ex, ey] = poleAt(P, P.h - 10, d * 26);
    g.strokeStyle = IRON;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(ax, ay + 6);
    g.quadraticCurveTo(ax + d * 4, ay - 8, ex, ey);
    g.lineTo(ex, ey + 6);
    g.stroke();
    shape(g, [[ex - 7, ey + 12], [ex - 3, ey + 6], [ex + 3, ey + 6], [ex + 7, ey + 12]], '#2c4a40', LINE, 0.7);
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.fillRect(ex - 2, ey + 7, 2, 4);
    ell(g, '#fff0c8', ex, ey + 13.5, 2.4, 2);
  }
}
function bakeWires(g, a, b) {
  for (const P of POLES) if (P.x > a - 60 && P.x < b + 60) drawPole(g, P);
  for (const w of SPANS) {
    if (Math.max(w[0], w[2]) < a || Math.min(w[0], w[2]) > b) continue;
    if (w[5] === 'cable') drawWire(g, w, '#15120f', 1.6);
    else drawWire(g, w, '#1c1814', w[5] === 'festoon' ? 0.9 : 0.8);
  }
  for (const w of DROPS) if (Math.max(w[0], w[2]) > a && Math.min(w[0], w[2]) < b) {
    drawWire(g, w, '#1c1814', 0.8);
    ell(g, '#d8d4c8', w[2], w[3], 1.6, 1.6);
  }
  for (const [x, y, on] of BULBS) {
    if (x < a - 10 || x > b + 10) continue;
    seg(g, '#1c1814', 0.6, [[x, y - 5], [x, y - 2]]);
    g.fillStyle = '#2a2420';
    g.fillRect(x - 1.2, y - 3, 2.4, 1.6);
    ell(g, on ? '#fff0c4' : '#5a5650', x, y + 0.6, 1.9, 2.3);
  }
}

// Things on the ground, scattered once along every floor: stones, stumps, buckets, baskets, sacks, logs, crates, lanterns, tall grass,
// mushrooms, benches, pots, a barrow, skulls, traps, fence ends. Small, so they never hide you. [kind, x, variation]
const WILD = ['rocks', 'tuft', 'stump', 'logs', 'skull', 'jtrap', 'rocks'];
const CLUTTER = (() => {
  const r = seeded(6161);
  const out = [];
  const near = [...AVOID.filter((s) => s[2] !== 'house'), ...POLES.map((P) => [P.x - 12, P.x + 12])];
  const doors = LAYOUT.filter((L) => L.door).map((L) => [L.door.x - 26, L.door.x + 60]);
  const KIND = ['rocks', 'rocks', 'tuft', 'tuft', 'stump', 'bucket', 'basket', 'sacks', 'logs', 'crate', 'lantern', 'mush', 'bench', 'pot', 'barrow', 'skull', 'jtrap', 'fence', 'tuft', 'rocks'];
  for (const [a, b, , k] of GROUND) {
    if (k === 'step' || b - a < 50) continue;
    for (let x = a + 18 + r() * 40; x < b - 18; x += 46 + r() * 80) {
      const kind = KIND[Math.floor(r() * KIND.length)];
      // The Way Down: a mountain path, nothing of the village's.
      if (x < WAY.END && !WILD.includes(kind)) continue;
      const half = kind === 'bench' || kind === 'fence' || kind === 'barrow' ? 26 : 10;
      if (x - half < a + 4 || x + half > b - 4) continue;
      if (!free(x, near, half) || !free(x, doors, half)) continue;
      out.push([kind, x, r()]);
    }
  }
  return out;
})();
const GROUND_LANTERNS = CLUTTER.filter(([k]) => k === 'lantern').map(([, x]) => [x, (groundAt(x) ?? 400) - 8]);
function clutter(g, [k, x, v]) {
  const y = groundAt(x) ?? 400;
  const r = seeded(Math.round(x * 11 + 3));
  ell(g, 'rgba(8,6,12,.3)', x, y + 0.5, k === 'bench' || k === 'fence' || k === 'barrow' ? 26 : 10, 2);
  switch (k) {
    case 'rocks':
      for (let q = 0; q < 2 + Math.floor(v * 2); q++) {
        const w = 6 + r() * 8;
        const h = 4 + r() * 5;
        const c = 100 + r() * 30;
        drawStone(g, x - 8 + q * 7 + r() * 3, y - h + 1, w, h, [c + 4, c + 2, c - 6], r);
      }
      if (v < 0.4) seg(g, '#527f32', 1, [[x - 2, y], [x - 1, y - 6]]);
      return;
    case 'tuft':
      g.strokeStyle = v < 0.5 ? '#3f6a2a' : '#5a8a3a';
      g.lineWidth = 1.1;
      g.beginPath();
      for (let q = 0; q < 9; q++) {
        g.moveTo(x - 4 + q, y);
        g.quadraticCurveTo(x - 4 + q + (q - 4) * 0.8, y - 7, x - 4 + q + (q - 4) * 1.6, y - 10 - ((q * 5) % 6));
      }
      g.stroke();
      if (v > 0.6) for (let q = 0; q < 3; q++) ell(g, ['#f2e8c8', '#e8c860', '#a8b8e0'][q], x - 3 + q * 3, y - 12 - (q % 2) * 2, 1.3, 1.2);
      return;
    case 'stump':
      logV(g, x - 7, y - 11, y + 1, 14);
      ell(g, '#a88460', x, y - 11, 7, 2.2);
      g.strokeStyle = 'rgba(110,74,42,.7)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.ellipse(x, y - 11, 4, 1.2, 0, 0, TAU);
      g.stroke();
      if (v < 0.4) {
        beam(g, x + 1, y - 12, x + 9, y - 26, 2, '#8a6a46');
        shape(g, [[x - 3, y - 15], [x + 4, y - 12], [x + 3, y - 8], [x - 3, y - 11]], '#7a7e86', LINE, 0.5);
      }
      return;
    case 'bucket':
      shape(g, [[x - 5, y - 11], [x + 5, y - 11], [x + 4, y], [x - 4, y]], '#6e5034', LINE, 0.7);
      g.fillStyle = IRON;
      g.fillRect(x - 5, y - 9, 10, 1.3);
      g.fillRect(x - 4.4, y - 3, 8.8, 1.3);
      g.strokeStyle = IRON;
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x, y - 11, 5, PI, TAU);
      g.stroke();
      if (v < 0.5) ell(g, '#3a6a74', x, y - 10.6, 4.4, 1);
      return;
    case 'basket':
      ell(g, '#9a7a46', x, y - 5, 8, 5.5, 0, 0, PI);
      g.fillStyle = '#9a7a46';
      g.fillRect(x - 8, y - 9, 16, 4);
      g.strokeStyle = 'rgba(60,40,16,.6)';
      g.lineWidth = 0.6;
      g.beginPath();
      for (let q = -6; q < 8; q += 3) {
        g.moveTo(x + q, y - 9);
        g.lineTo(x + q + 1, y);
      }
      g.stroke();
      for (let q = 0; q < 4; q++) ell(g, v < 0.5 ? '#b83a2a' : '#c8a070', x - 5 + q * 3.4, y - 9.6 - (q % 2), 2, 1.8);
      return;
    case 'sacks':
      for (const [ox, h] of [[-5, 14], [5, 11]]) {
        g.beginPath();
        g.moveTo(x + ox - 6, y);
        g.quadraticCurveTo(x + ox - 7, y - h * 0.7, x + ox - 2, y - h);
        g.lineTo(x + ox + 2, y - h);
        g.quadraticCurveTo(x + ox + 7, y - h * 0.7, x + ox + 6, y);
        g.closePath();
        g.fillStyle = '#b8a47a';
        g.fill();
        g.strokeStyle = LINE;
        g.lineWidth = 0.7;
        g.stroke();
        g.fillStyle = 'rgba(30,20,10,.2)';
        g.fillRect(x + ox - 6, y - h * 0.5, 4, h * 0.5);
        seg(g, '#5a4a30', 1, [[x + ox - 2, y - h + 2], [x + ox + 2, y - h + 2]]);
      }
      return;
    case 'logs':
      for (const [ox, oy] of [[-6, 0], [6, 0], [0, -9]]) logH(g, x + ox - 12, x + ox + 10, y - 4.5 + oy, 4.5, r);
      return;
    case 'crate':
      plank(g, x - 8, y - 14, 16, 14, '#8a6a48');
      beam(g, x - 7, y - 1, x + 7, y - 13, 2, '#6a4a30');
      if (v < 0.4) plank(g, x - 4, y - 22, 12, 8, '#7a5a3a');
      return;
    case 'lantern':
      lantern(g, x, y - 8, true);
      return;
    case 'mush':
      for (let q = 0; q < 4; q++) {
        const mx = x - 6 + q * 4;
        const h = 3 + ((q * 3) % 4);
        g.fillStyle = '#e8dcc4';
        g.fillRect(mx - 0.8, y - h, 1.6, h);
        ell(g, v < 0.5 ? '#b83a2a' : '#8a5a34', mx, y - h, 2.8, 1.8, 0, PI, TAU);
        if (v < 0.5) ell(g, '#f2ead8', mx - 0.8, y - h - 0.8, 0.5, 0.5);
      }
      return;
    case 'bench':
      logV(g, x - 18, y - 8, y + 1, 7);
      logV(g, x + 11, y - 8, y + 1, 7);
      logH(g, x - 24, x + 24, y - 10, 3.6, r);
      return;
    case 'pot':
      return crock(g, x, y);
    case 'barrow':
      shape(g, [[x - 20, y - 16], [x + 8, y - 16], [x + 4, y - 7], [x - 16, y - 7]], '#6a4a30', LINE, 0.8);
      beam(g, x + 6, y - 14, x + 24, y - 8, 2, '#4a3424');
      seg(g, '#3a2818', 1.6, [[x + 2, y - 7], [x + 2, y]]);
      ell(g, '#2a1c12', x - 14, y - 5, 5, 5);
      ell(g, '#6a4a30', x - 14, y - 5, 3.4, 3.4);
      if (v < 0.5) for (let q = 0; q < 3; q++) logH(g, x - 18 + q * 7, x - 10 + q * 7, y - 18, 2.6, r);
      return;
    case 'skull':
      ell(g, '#e2d6bc', x, y - 3, 5, 3.4);
      ell(g, '#2a2420', x - 1.5, y - 3.4, 0.9, 1);
      g.lineCap = 'round';
      for (const [w, col] of [[3, '#2a1e14'], [1.8, '#e2d6bc']]) seg(g, col, w, [[x + 3, y - 5], [x + 9, y - 12], [x + 14, y - 12], [x + 10, y - 9]]);
      g.lineCap = 'butt';
      return;
    case 'jtrap':
      g.strokeStyle = '#3a3430';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(x, y - 1.5, 7, 2, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = '#6a625a';
      g.lineWidth = 0.6;
      g.beginPath();
      for (let q = -6; q <= 6; q += 2) {
        g.moveTo(x + q, y - 2.5);
        g.lineTo(x + q, y - 4.5);
      }
      g.stroke();
      seg(g, IRON, 0.7, [[x + 7, y - 1], [x + 14, y], [x + 17, y - 1]]);
      return;
    case 'fence':
      for (const ox of [-22, 0, 22]) logV(g, x + ox - 2, y - 22, y + 1, 4, 2);
      beam(g, x - 24, y - 17, x + 24, y - 15, 2.6, '#6a4a30');
      beam(g, x - 24, y - 8, x + 24, y - 9, 2.6, '#5e4228');
      return;
    default:
  }
}
// Hung from the eaves: a lantern, a bird in a cage, a bone chime, a braid of garlic, a basket.
function eaveHangers(g, L) {
  if (L.h.style === 'open') return;
  const r = seeded(L.h.x * 5 + 77);
  const n = 1 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) {
    const x = L.left + 14 + r() * (L.w - 28);
    if (L.door && x > L.door.x - 10 && x < L.door.x + 44) continue;
    if (L.wins.some((W) => W.f === L.floors.length - 1 && x > W.x - 18 && x < W.x + W.w + 18)) continue;
    const y = L.top + 4;
    const kind = r();
    if (kind < 0.25) {
      seg(g, IRON, 0.8, [[x, y], [x, y + 8]]);
      lantern(g, x, y + 20, L.h.lit);
    } else if (kind < 0.45) {
      seg(g, IRON, 0.8, [[x, y], [x, y + 6]]);
      g.strokeStyle = '#5a5048';
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x, y + 13, 6, PI, TAU);
      for (let q = -5; q <= 5; q += 2.5) {
        g.moveTo(x + q, y + 13 - Math.sqrt(Math.max(0, 36 - q * q)));
        g.lineTo(x + q, y + 20);
      }
      g.moveTo(x - 6, y + 20);
      g.lineTo(x + 6, y + 20);
      g.stroke();
      ell(g, '#c8a040', x, y + 17, 2.4, 1.8);
      ell(g, '#c8a040', x + 2, y + 15.6, 1.3, 1.3);
    } else if (kind < 0.65) {
      seg(g, '#b8a47e', 0.7, [[x, y], [x, y + 4]]);
      seg(g, '#5a4030', 1.4, [[x - 8, y + 4], [x + 8, y + 4]]);
      for (let q = -6; q <= 6; q += 3) {
        seg(g, '#b8a47e', 0.5, [[x + q, y + 4], [x + q, y + 10 + ((q * 7) % 5)]]);
        ell(g, '#e2d6bc', x + q, y + 12 + ((q * 7) % 5), 1, 2.4);
      }
    } else if (kind < 0.82) {
      seg(g, '#b8a47e', 0.7, [[x, y], [x, y + 4]]);
      for (let q = 0; q < 5; q++) ell(g, q % 2 ? '#e8e0cc' : '#d8ccb0', x + (q % 2 ? 1 : -1), y + 7 + q * 3.4, 2.6, 2.2);
    } else {
      seg(g, '#b8a47e', 0.7, [[x - 4, y + 8], [x, y], [x + 4, y + 8]]);
      ell(g, '#9a7a46', x, y + 12, 6, 4.4, 0, 0, PI);
      g.fillStyle = '#9a7a46';
      g.fillRect(x - 6, y + 8, 12, 4);
    }
  }
}
// Lines strung between neighbouring houses (live, they sway): pennants, drying fish, washing, bone chimes.
const LINES = (() => {
  const r = seeded(4343);
  const out = [];
  const hs = LAYOUT.filter((L) => L.h.style !== 'open');
  for (let i = 0; i + 1 < hs.length; i++) {
    const A = hs[i];
    const B = hs[i + 1];
    const x0 = A.left + A.w;
    const x1 = B.left;
    if (x1 - x0 < 50 || x1 - x0 > 280 || Math.abs(A.base - B.base) > 30) continue;
    const y0 = A.top + 12;
    const y1 = B.top + 12;
    const kind = ['pennants', 'fish', 'washing', 'pennants', 'bones'][Math.floor(r() * 5)];
    out.push({ w: [x0, y0, x1, y1, 10 + (x1 - x0) * 0.08], kind, seed: r() });
  }
  return out;
})();
const DYE = ['#8a3b2b', '#e6dcc4', '#5d6f8a', '#b08a3e', '#4a6a3a', '#7a4a5a'];
// Wind (Nov 21, Adrian): every 6-10 s a gust leans the washing, the pennants, the smoke and the hanging lines the same way at once, then it
// settles. 0 still, 1 the top of a gust; the same for everything that reads it (larchfolk.js too). Mine.
export function gust(now) {
  const t = now / 1000;
  const n = Math.floor(t / 8.2);
  const len = 2.6 + ((n * 0.618) % 1) * 1.6;
  const u = (t - n * 8.2 - ((n * 0.371) % 1) * 2.4) / len;
  if (u <= 0 || u >= 1) return 0;
  const k = 0.65 + ((n * 0.437) % 1) * 0.35;
  return k * Math.sin(u * PI) ** 2 * (1 + 0.15 * Math.sin(t * 9));
}
function drawLines(g, l, r, now) {
  const wind = gust(now);
  for (const { w, kind, seed } of LINES) {
    if (w[2] < l - 20 || w[0] > r + 20) continue;
    drawWire(g, w, '#3a2c1c', 0.9);
    const n = Math.floor((w[2] - w[0]) / (kind === 'washing' ? 26 : 15));
    for (let q = 1; q < n; q++) {
      const u = q / n;
      const [x, y] = catAt(w, u);
      const sway = Math.sin(now / 650 + q * 0.8 + seed * 9) * (0.18 - 0.08 * wind) + wind * 0.75;
      g.save();
      g.translate(x, y);
      g.rotate(sway);
      if (kind === 'pennants') shape(g, [[-5, 0], [5, 0], [0, 11]], DYE[(q + Math.floor(seed * 6)) % DYE.length], LINE, 0.5);
      else if (kind === 'fish') {
        seg(g, '#b8a47e', 0.5, [[0, 0], [0, 3]]);
        g.beginPath();
        g.moveTo(0, 3);
        g.quadraticCurveTo(3, 9, 0, 16);
        g.quadraticCurveTo(-3, 9, 0, 3);
        g.fillStyle = '#9aa4aa';
        g.fill();
        shape(g, [[0, 15], [-2.5, 19], [2.5, 19]], '#7a848a');
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillRect(0.6, 6, 0.8, 7);
      } else if (kind === 'washing') {
        const col = DYE[(q * 2 + Math.floor(seed * 6)) % DYE.length];
        shape(g, [[-7, 0], [7, 0], [8, 15], [-8, 15]], col, LINE, 0.5);
        g.fillStyle = 'rgba(20,12,8,.2)';
        g.fillRect(-7, 0, 3, 15);
      } else {
        seg(g, '#b8a47e', 0.5, [[0, 0], [0, 5]]);
        ell(g, '#e2d6bc', 0, 8, 1.2, 3);
      }
      g.restore();
    }
  }
}

// ======================================================================================================================================
// ---------- Live: water, the wheel, smoke, fire, the animals ----------
// A pour of water off a lip (Nov 21, Adrian: the falls felt flat and unreal): it leaves the lip toward dir with a little speed, so it
// curves out and then drops, widening as it goes; streaks run down along the curve, the side toward the sun bright and the other side
// in shade, the lip curls over white, and where it lands there's foam, mist and spray.
function pour(g, x0, y0, foot, w0, dir, now, k = 2.2, land = true) {
  const s = 0.6 + 0.4 * sunAt(x0, (y0 + foot) / 2);
  const H = foot - y0;
  const at = (dy) => x0 + dir * k * Math.sqrt(Math.max(0, dy));
  const wd = (dy) => w0 * (1 + dy / 320);
  const L = [];
  const R = [];
  for (let dy = 0; dy <= H + 0.1; dy += Math.max(4, H / 40)) {
    const c = at(dy);
    const w = wd(dy) / 2;
    L.push([c - w, y0 + dy]);
    R.push([c + w, y0 + dy]);
  }
  const body = [...L, ...R.reverse()];
  shape(g, body, `rgba(176,214,228,${(0.5 * s).toFixed(2)})`);
  g.save();
  path(g, body);
  g.clip();
  // Darker water down the shaded side, a bright sheet down the sun's side.
  g.fillStyle = `rgba(40,90,110,${(0.3 * s).toFixed(2)})`;
  g.beginPath();
  L.forEach(([x, y], i) => (i ? g.lineTo(x + wd(y - y0) * 0.25, y) : g.moveTo(x, y)));
  for (let i = L.length - 1; i >= 0; i--) g.lineTo(L[i][0], L[i][1]);
  g.fill();
  g.lineCap = 'round';
  for (let q = 0; q < 7; q++) {
    const f = -0.42 + q * 0.14;
    g.strokeStyle = q % 2 ? `rgba(240,250,252,${(0.75 * s).toFixed(2)})` : `rgba(210,236,244,${(0.55 * s).toFixed(2)})`;
    g.lineWidth = q % 2 ? 1.3 : 0.9;
    g.setLineDash(q % 3 ? [16, 22] : [26, 14]);
    g.lineDashOffset = -now * (0.16 + q * 0.012) - q * 17;
    g.beginPath();
    for (let dy = 0; dy <= H; dy += 6) {
      const x = at(dy) + f * wd(dy);
      if (dy) g.lineTo(x, y0 + dy);
      else g.moveTo(x, y0);
    }
    g.stroke();
  }
  g.setLineDash([]);
  g.lineCap = 'butt';
  g.restore();
  seg(g, `rgba(255,240,220,${(0.5 * s).toFixed(2)})`, 1, (dir < 0 ? R : L).slice().reverse());
  seg(g, 'rgba(30,60,80,.35)', 1, dir < 0 ? L : R.slice().reverse());
  // The lip curling over.
  g.strokeStyle = `rgba(246,252,255,${(0.9 * s).toFixed(2)})`;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(x0 - dir * 8, y0 - 1);
  g.quadraticCurveTo(x0, y0 - 2.5, at(10), y0 + 10);
  g.stroke();
  if (!land) return;
  const fx = at(H);
  const fw = wd(H);
  for (let q = 0; q < 6; q++) {
    const u = ((now / 520 + q / 6) % 1 + 1) % 1;
    ell(g, `rgba(246,252,255,${(0.7 * (1 - u)).toFixed(2)})`, fx + (q - 2.5) * fw * 0.3 + Math.sin(now / 300 + q) * 2, foot - 2 - u * 5, fw * 0.22 * (0.6 + u), 2.4 * (1 - u * 0.5));
  }
  for (let q = 0; q < 7; q++) {
    const u = ((now * 0.0005 + q / 7) % 1 + 1) % 1;
    glow(g, '240,246,250', fx + Math.sin(q * 2.3 + now / 700) * fw * (0.4 + u), foot - 6 - u * 46, fw * (0.5 + u), 0.45 * Math.sin(u * PI) * s, fw * 0.4 * (0.6 + u));
  }
  for (let q = 0; q < 10; q++) {
    const u = ((now / 700 + q * 0.37) % 1 + 1) % 1;
    const sx = fx + (q % 2 ? 1 : -1) * u * fw * 0.9;
    g.fillStyle = `rgba(250,254,255,${(0.8 * (1 - u)).toFixed(2)})`;
    g.fillRect(sx, foot - 4 - Math.sin(u * PI) * 14, 1.3, 1.3);
  }
}
// A brook on the ground's top running toward a lip, its surface moving, foam where it goes over.
function brook(g, x0, y, len, dir, now) {
  const x1 = x0 - dir * len;
  const a = Math.min(x0, x1);
  g.fillStyle = 'rgba(54,112,126,.95)';
  g.fillRect(a, y - 3, len, 4.5);
  g.fillStyle = 'rgba(20,40,50,.5)';
  g.fillRect(a, y + 0.5, len, 1);
  g.strokeStyle = 'rgba(226,246,250,.8)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let x = ((now * 0.05) % 14); x < len; x += 14) {
    const px = x0 - dir * (len - x);
    g.moveTo(px, y - 2.4);
    g.lineTo(px - dir * 5, y - 2.4);
  }
  g.stroke();
  for (let q = 0; q < 3; q++) ell(g, 'rgba(246,252,255,.8)', x0 - dir * (2 + q * 3), y - 2 + Math.sin(now / 160 + q) * 0.6, 2.2, 1.2);
}
// Where a spring leaves the rock: a dark split in the face, wet stone darkened down from it, moss either side, the water shoving out.
function cleft(g, x, y, dir, now) {
  // Into the rock: the water leaves going `dir`, so the split runs back the other way.
  const e = -dir;
  const bx = x + e * 1;
  shape(g, [[bx, y - 16], [bx + e * 7, y - 9], [bx + e * 9, y + 2], [bx + e * 6, y + 10], [bx, y + 14], [bx - e * 3, y + 4], [bx - e * 2, y - 8]], '#14181c', 'rgba(150,190,210,.35)', 1);
  shape(g, [[bx + e * 1, y + 12], [bx + e * 6, y + 10], [bx + e * 10, y + 60], [bx + e * 3, y + 90], [bx - e * 1, y + 40]], 'rgba(20,30,40,.35)');
  for (const [dx, dy, rx] of [[-4, -18, 6], [7, -14, 5], [10, 6, 4], [-5, 14, 5]]) ell(g, dy < 0 ? '#4f7a34' : '#3f6a2c', bx + e * dx, y + dy, rx, 2.4);
  // A glint running on the wet stone under it.
  const u = ((now / 1400) % 1 + 1) % 1;
  ell(g, `rgba(220,240,250,${(0.5 * (1 - u)).toFixed(2)})`, bx + e * 4, y + 16 + u * 50, 0.9, 2.4);
}
let waterFill = null;
function waterOf(g) {
  if (!waterFill) waterFill = vgrad(g, LF_LAVA, BOT, [[0, '#356e72'], [0.15, '#1e4a52'], [0.5, '#0e2a32'], [1, '#06141a']]);
  return waterFill;
}
// The animals that live here, from the props list: hens in the square, goats in their pen, the pack mule.
// Dec 6 (Adrian: the chickens looked cheap): drawn by larchprops.js `henDraw`; three breeds (body, wing, tail, hackle, speckle): a red
// hen with a dark tail, a white one with a black tail and striped hackles, a buff one. Each walks, pecks, scratches and stands (`henAt`).
const HENS = [
  [1638, ['#a85a2e', '#7e3c1c', '#26302a', '#d08a42']],
  [1602, ['#ece6d8', '#d6cdbc', '#2a2a2a', '#4a4844', 'rgba(40,40,40,.55)']],
  [1546, ['#d6a05a', '#b8803e', '#8a5424', '#e8bc76']],
];
const PEN_X = 4300;
export function hen(g, x, y, f, now, i, col, s, act) {
  henDraw(g, x, y, f, now, i, col, act);
  void s;
}
// Dec 6 (Adrian: "do the same here"): the goats and the mule redrawn: real bodies (withers, a dipped back, a round rump, a belly), jointed
// legs with knees and hocks, coats in two tones with a lit back and a shaded belly, the goats' horns, beards and shaggy fringe, the mule's
// mane, long ears, halter, a striped blanket under a sawbuck pack frame with wicker panniers. Flat shapes only (drawn every frame).
const leg4 = (g, x0, y0, kx, ky, hx, hy, w, col) => {
  seg(g, '#1a1410', w + 1.4, [[x0, y0], [kx, ky], [hx, hy]]);
  seg(g, col, w, [[x0, y0], [kx, ky], [hx, hy - 0.6]]);
  ell(g, '#1a1410', hx + 0.4, hy - 0.6, w * 0.6, w * 0.4);
};
function goat(g, x, y, f, now, i, col, s) {
  const graze = Math.max(0, Math.sin(now / 1700 + i * 3)) ** 2;
  const tail = Math.sin(now / 260 + i) * 1.2;
  const ear = Math.max(0, Math.sin(now / 900 + i * 5)) ** 10;
  const chew = graze > 0.8 ? Math.sin(now / 120) * 0.6 : 0;
  const [coat, patch] = col;
  const far = 'rgba(0,0,0,.28)';
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  // Far legs, darker.
  leg4(g, -11, -15, -12, -8, -11, 0, 2.2, coat);
  leg4(g, 9, -15, 10, -8, 9.5, 0, 2.2, coat);
  seg(g, far, 2.2, [[-11, -14], [-12, -8], [-11, -1]]);
  seg(g, far, 2.2, [[9, -14], [10, -8], [9.5, -1]]);
  // The body.
  const body = () => {
    g.moveTo(-17, -20);
    g.quadraticCurveTo(-17, -27, -11, -27.5);
    g.quadraticCurveTo(-3, -26, 4, -27);
    g.quadraticCurveTo(10, -29, 14, -26);
    g.quadraticCurveTo(17, -21, 14, -16);
    g.quadraticCurveTo(6, -12, -2, -12.5);
    g.quadraticCurveTo(-12, -12.5, -15, -15);
    g.quadraticCurveTo(-17.5, -17, -17, -20);
    g.closePath();
  };
  g.beginPath();
  body();
  g.fillStyle = coat;
  g.fill();
  g.save();
  g.clip();
  ell(g, patch, -6 + i * 3, -21, 7, 5.5, 0.3);
  ell(g, 'rgba(20,14,10,.3)', 0, -12.5, 17, 3.4);
  ell(g, 'rgba(20,14,10,.18)', -14, -19, 4, 7);
  ell(g, 'rgba(255,240,215,.3)', 3, -27, 10, 1.6);
  g.restore();
  g.beginPath();
  body();
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  // The shaggy fringe under the belly.
  g.strokeStyle = coat;
  g.lineWidth = 1;
  g.beginPath();
  for (let k = -12; k < 12; k += 2.2) {
    g.moveTo(k, -13);
    g.lineTo(k - 0.6, -10.6 - (k & 1) * 0.6);
  }
  g.stroke();
  // The tail, short and up.
  shape(g, [[-16, -24], [-20, -29 + tail], [-18.5, -30 + tail], [-15, -26]], patch, LINE, 0.5);
  // Near legs, with knees and hocks.
  leg4(g, -8, -15, -9.5, -7.5, -8, 0, 2.4, coat);
  leg4(g, 12, -16, 13, -8, 12, 0, 2.4, coat);
  // The neck and head, down to the grass when it grazes.
  const hx = 18 + graze * 2;
  const hy = -31 + graze * 20;
  shape(g, [[10, -27], [hx - 3, hy - 2], [hx + 3, hy + 3], [15, -18]], coat, LINE, 0.7);
  ell(g, 'rgba(255,240,215,.22)', (hx + 12) / 2, (hy - 27) / 2, 2.4, 1, -0.8 + graze);
  // Horns swept back, ridged.
  for (const [c, w] of [['#1a1410', 2.4], ['#8a7a62', 1.5]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(hx, hy - 2);
    g.quadraticCurveTo(hx - 3, hy - 9, hx - 8.5, hy - 6.5);
    g.stroke();
  }
  g.lineCap = 'butt';
  seg(g, 'rgba(255,240,210,.5)', 0.4, [[hx - 2, hy - 6], [hx - 4.5, hy - 7.5]]);
  // The head: a long face, a pale muzzle, the beard.
  g.beginPath();
  g.moveTo(hx - 2, hy - 2.6);
  g.quadraticCurveTo(hx + 3, hy - 4, hx + 6.6, hy + 1.6);
  g.quadraticCurveTo(hx + 7.4, hy + 4.4, hx + 5, hy + 4.6 + chew);
  g.quadraticCurveTo(hx + 1, hy + 3.4, hx - 2.4, hy + 1.4);
  g.closePath();
  g.fillStyle = coat;
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.stroke();
  ell(g, 'rgba(255,236,220,.35)', hx + 5.2, hy + 2.6, 1.6, 1.4);
  ell(g, '#1a1410', hx + 6.4, hy + 2, 0.5, 0.4);
  shape(g, [[hx + 3.2, hy + 4], [hx + 4, hy + 8.6 + chew], [hx + 5.2, hy + 4.4]], patch, LINE, 0.4);
  // The ear, out sideways and down, flicking.
  shape(g, [[hx - 0.6, hy - 1.2], [hx - 5.6, hy + 0.8 - ear * 2], [hx - 4.6, hy + 2 - ear * 2], [hx - 0.2, hy + 0.6]], patch, LINE, 0.5);
  ell(g, '#d8b860', hx + 2.4, hy - 0.8, 0.9, 0.7);
  seg(g, '#1a1410', 0.6, [[hx + 1.8, hy - 0.8], [hx + 3, hy - 0.8]]);
  g.restore();
  void s;
}
const MULE = '#6a5240';
function mule(g, x, y, now, s) {
  const tail = Math.sin(now / 520) * 3;
  const bob = Math.sin(now / 1400) * 1.5;
  const ear = Math.max(0, Math.sin(now / 1300)) ** 8;
  g.save();
  g.translate(x, y);
  // Far legs.
  leg4(g, -18, -22, -19, -11, -17, 0, 3.2, '#4e3c2e');
  leg4(g, 12, -22, 13, -11, 12, 0, 3.2, '#4e3c2e');
  // The tail: a dock and a long switch of dark hair.
  g.strokeStyle = '#1e1610';
  g.lineWidth = 3.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-24, -36);
  g.quadraticCurveTo(-29, -30, -28 + tail * 0.3, -22 + tail);
  g.stroke();
  g.strokeStyle = '#2a2018';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = -1; k <= 1; k++) {
    g.moveTo(-27.5, -25 + tail);
    g.quadraticCurveTo(-29 + k + tail * 0.3, -18 + tail, -27.5 + k * 1.4 + tail * 0.4, -12 + tail);
  }
  g.stroke();
  g.lineCap = 'butt';
  // The body: a round rump, a long back, the withers, the barrel of the belly.
  const body = () => {
    g.moveTo(-25, -30);
    g.quadraticCurveTo(-26, -42, -15, -43);
    g.quadraticCurveTo(-2, -40, 12, -42);
    g.quadraticCurveTo(22, -45, 25, -35);
    g.quadraticCurveTo(26, -24, 17, -21);
    g.quadraticCurveTo(0, -17, -14, -20);
    g.quadraticCurveTo(-24, -22, -25, -30);
    g.closePath();
  };
  g.beginPath();
  body();
  g.fillStyle = MULE;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(20,14,10,.32)', 0, -19, 24, 4);
  ell(g, 'rgba(20,14,10,.2)', -21, -30, 5, 10);
  ell(g, 'rgba(255,226,190,.25)', 4, -42, 16, 2);
  ell(g, '#8a7260', 2, -21, 12, 2.2);
  g.restore();
  g.beginPath();
  body();
  g.strokeStyle = LINE;
  g.lineWidth = 0.9;
  g.stroke();
  // Near legs, with hocks behind and knees in front.
  leg4(g, -14, -24, -16, -11, -13, 0, 3.6, MULE);
  leg4(g, 16, -24, 17, -11, 16, 0, 3.6, MULE);
  // The blanket, red with cream stripes, under the sawbuck frame and its panniers of hides.
  shape(g, [[-12, -44], [12, -44], [14, -28], [-14, -28]], '#8a3b2b', LINE, 0.7);
  for (const yy of [-36, -31]) {
    g.fillStyle = '#e2d6bc';
    g.fillRect(-13.5, yy, 27, 1.4);
  }
  for (const sx of [-6, 6]) {
    seg(g, '#2a1c12', 2.6, [[sx - 5, -44], [sx + 5, -54]]);
    seg(g, '#2a1c12', 2.6, [[sx + 5, -44], [sx - 5, -54]]);
    seg(g, '#8a6a46', 1.4, [[sx - 5, -44], [sx + 5, -54]]);
    seg(g, '#8a6a46', 1.4, [[sx + 5, -44], [sx - 5, -54]]);
  }
  // Panniers: wicker baskets hung either side (the near one shows), a rolled hide on top.
  shape(g, [[-16, -42], [-2, -42], [-3, -26], [-15, -26]], '#9a7a48', LINE, 0.7);
  g.strokeStyle = 'rgba(60,40,16,.55)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let yy = -40; yy < -26; yy += 2.6) {
    g.moveTo(-15.5, yy);
    g.lineTo(-2.5, yy);
  }
  for (let xx = -14; xx < -2; xx += 3) {
    g.moveTo(xx, -42);
    g.lineTo(xx, -26);
  }
  g.stroke();
  ell(g, 'rgba(255,236,200,.3)', -6, -40, 4, 1);
  g.beginPath();
  g.ellipse(4, -52, 12, 4.6, 0, 0, TAU);
  g.fillStyle = '#9b7a55';
  g.fill();
  g.stroke();
  ell(g, '#7a5a3e', 15, -52, 2, 4.4);
  ell(g, 'rgba(255,236,200,.3)', 6, -55, 8, 1);
  seg(g, '#c8b88e', 0.9, [[-2, -57], [-2, -47]]);
  seg(g, '#c8b88e', 0.9, [[9, -57], [9, -47]]);
  seg(g, '#c8b88e', 0.9, [[-14, -28], [14, -28]]);
  // The neck, up and forward, its dark mane; the head long, a pale muzzle, the halter.
  const hx = 32;
  const hy = -52 + bob;
  shape(g, [[16, -42], [hx - 5, hy - 3], [hx + 1, hy + 5], [24, -28]], MULE, LINE, 0.8);
  ell(g, 'rgba(255,226,190,.2)', 23, -42 + bob / 2, 2.4, 6, -0.7);
  g.strokeStyle = '#1e1610';
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(17, -43);
  g.lineTo(hx - 5, hy - 4);
  g.stroke();
  g.lineCap = 'butt';
  g.beginPath();
  g.moveTo(hx - 4, hy - 3);
  g.quadraticCurveTo(hx + 3, hy - 5, hx + 9, hy + 5);
  g.quadraticCurveTo(hx + 10, hy + 9, hx + 6, hy + 9);
  g.quadraticCurveTo(hx, hy + 8, hx - 3, hy + 4);
  g.closePath();
  g.fillStyle = MULE;
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  ell(g, '#a89480', hx + 6.6, hy + 6.6, 3.2, 2.6, 0.6);
  ell(g, '#1a1410', hx + 8.4, hy + 6, 0.6, 0.5);
  // The long ears, one turning.
  for (const [ex, a] of [[-1.5, -0.35 - ear * 0.5], [1.4, 0.05]]) {
    g.beginPath();
    g.ellipse(hx + ex, hy - 8, 1.8, 7, a, 0, TAU);
    g.fillStyle = MULE;
    g.fill();
    g.stroke();
    ell(g, 'rgba(30,20,14,.4)', hx + ex + 0.3, hy - 8, 0.7, 4.6, a);
  }
  ell(g, '#120c08', hx + 2.6, hy, 0.8, 0.8);
  ell(g, 'rgba(255,255,255,.5)', hx + 2.9, hy - 0.3, 0.3, 0.3);
  // The halter: a noseband and a cheek strap, a ring under the jaw; the lead rope to the hitching post.
  seg(g, '#3a2414', 1, [[hx + 2, hy + 3.5], [hx + 8.6, hy + 4.6]]);
  seg(g, '#3a2414', 1, [[hx - 1, hy - 3], [hx + 2, hy + 3.5]]);
  ell(g, '#8a8478', hx + 4, hy + 7.6, 1, 1);
  g.beginPath();
  g.moveTo(hx + 4, hy + 8);
  g.quadraticCurveTo(hx + 12, hy + 26, 42, -34);
  g.strokeStyle = '#c8b88e';
  g.lineWidth = 0.9;
  g.stroke();
  g.restore();
  void s;
}
// The mill's water as one chain: out of the culvert in the bench's face, onto the flume, along it, down the chute onto the wheel's top
// (an overshot wheel: it turns the way the water falls), off the wheel into the race.
function millWater(g, now) {
  // Nov 21, later (Adrian: the water looked cheap, cut off in places): one stream, no ends in the air. Out of the culvert in a curve that
  // lands on the wheel's top (the paddles drawn over its end), along the wheel's buckets down its right side (`millSheet`, over the
  // wheel), off its foot into the race with a splash. Until the miller opens the sluice, only a thread falls straight past into the race.
  const on = millT0 == null ? 0 : clamp01((now - millT0) / 1400);
  if (on < 1) {
    g.save();
    g.globalAlpha = 1 - on;
    pour(g, 2986, 237, LF_LAVA, 3.5, -1, now, 0.3, true);
    g.restore();
  }
  if (on > 0) {
    g.save();
    g.globalAlpha = on;
    pour(g, 2987, 236, 360, 7.5, -1, now, 2.3, false);
    g.restore();
  }
  // Wet stone under the culvert's lip, catching the light.
  g.fillStyle = 'rgba(150,200,214,.22)';
  g.fillRect(2984, 238, 5, 26);
}
// The water riding the wheel's buckets down its right side, then spilling off its foot into the race.
function millSheet(g, now) {
  const on = millT0 == null ? 0 : clamp01((now - millT0) / 1400);
  if (on <= 0) return;
  const [cx, cy] = MILL_WHEEL;
  g.save();
  g.globalAlpha = on;
  g.fillStyle = 'rgba(150,204,222,.32)';
  g.beginPath();
  g.arc(cx, cy, 59, -1.05, 1.25);
  g.arc(cx, cy, 45, 1.25, -1.05, true);
  g.closePath();
  g.fill();
  g.lineCap = 'round';
  for (let q = 0; q < 4; q++) {
    g.strokeStyle = q % 2 ? 'rgba(240,250,252,.75)' : 'rgba(200,232,242,.55)';
    g.lineWidth = q % 2 ? 1.3 : 0.9;
    g.setLineDash([10 + q * 3, 14]);
    g.lineDashOffset = -now * 0.11 - q * 9;
    g.beginPath();
    g.arc(cx, cy, 47 + q * 3.4, -1.0, 1.2);
    g.stroke();
  }
  g.setLineDash([]);
  g.lineCap = 'butt';
  // Spray where the stream hits the buckets.
  for (let q = 0; q < 6; q++) {
    const u = ((now / 380 + q / 6) % 1 + 1) % 1;
    g.fillStyle = `rgba(246,252,255,${(0.8 * (1 - u)).toFixed(2)})`;
    g.fillRect(2961 + (q - 2.5) * 3 + u * (q % 2 ? 9 : -6), 356 - Math.sin(u * PI) * 9, 1.3, 1.3);
  }
  pour(g, cx + 16, cy + 50, LF_LAVA, 11, 1, now, 0.8, true);
  g.restore();
}
const MILL_WHEEL = [2935, 398];
// The rope bridge over the gorge, live (Nov 21, Adrian: walking it should move well): a row of springs under the planks. It hangs in a
// shallow sag, dips in a V under whoever stands on it (deepest mid-span), lags behind as you walk, and bounces when you land on it. You
// sink with it (`bridgeDip`, client.js through `litHero`); the floor you stand on is still the flat one.
// The mill's wheel stands still until the miller opens the sluice (larchfolk.js, the morning), then runs up to speed.
let millT0 = null;
export const startMill = (t) => (millT0 ??= t);
export const resetMill = () => (millT0 = null);
function millTurn(now) {
  if (millT0 == null) return 0;
  const dt = Math.max(0, now - millT0);
  return dt / 900 - (2500 / 900) * (1 - Math.exp(-dt / 2500));
}
// Nov 23, later (Adrian): the range's bridge is a rope bridge like this one; every 'bridge' deck springs the same way, a plank per 11.
const BRIDGES = DECKS.filter((d) => d.k === 'bridge').map((d) => {
  const n = Math.round(d.w / 11);
  const plank = Array.from({ length: n }, (_, i) => ['#7a5838', '#6a4a30', '#5e4228', '#806040'][(i * 7 + (i >> 2) + d.x) % 4]);
  return { x: d.x, y: d.y, w: d.w, n, Y: new Float32Array(n + 1), V: new Float32Array(n + 1), on: [], seen: [], t: 0, plank };
});
// The gorge's: Pip's dare is on it.
const BRIDGE = BRIDGES[0];
function stepBridge(B, now) {
  const dt = Math.min(0.05, Math.max(0, (now - B.t) / 1000));
  B.t = now;
  const { n: BN, Y: BRY, V: BRV } = B;
  const load = B.on.splice(0);
  const tri = (x, xr) => (x < xr ? (x - B.x) / Math.max(1, xr - B.x) : (B.x + B.w - x) / Math.max(1, B.x + B.w - xr));
  for (const xr of load) {
    if (B.seen.some((o) => Math.abs(o - xr) < 40)) continue;
    for (let i = 1; i < BN; i++) BRV[i] += 70 * tri(B.x + (i / BN) * B.w, xr);
  }
  B.seen = load;
  for (let i = 1; i < BN; i++) {
    const u = i / BN;
    const x = B.x + u * B.w;
    let target = 5 * Math.sin(u * PI) + 0.6 * Math.sin(now / 900 + i * 0.35) * Math.sin(u * PI);
    for (const xr of load) target += (3 + 6 * Math.sin(((xr - B.x) / B.w) * PI)) * tri(x, xr);
    BRV[i] += (90 * (target - BRY[i]) - 7 * BRV[i]) * dt;
    BRY[i] += BRV[i] * dt;
  }
}
// Someone else on the bridge (larchfolk.js: Pip), and a shake from its post (his dare).
export const bridgeLoad = (x) => BRIDGE.on.push(x);
export function shakeBridge(amp) {
  for (let i = 1; i < BRIDGE.n; i++) BRIDGE.V[i] += amp * Math.sin((i / BRIDGE.n) * PI) * (i % 2 ? 1 : 0.6);
}
export const BRIDGE_SPAN = [BRIDGE.x, BRIDGE.x + BRIDGE.w, BRIDGE.y];
function dipOn(B, x) {
  const u = (x - B.x) / B.w;
  if (u <= 0 || u >= 1) return 0;
  const f = u * B.n;
  const i = Math.floor(f);
  return mix(B.Y[i], B.Y[Math.min(B.n, i + 1)], f - i);
}
export const bridgeDip = (x) => dipOn(BRIDGE, x);
function drawBridge(g, B, now) {
  stepBridge(B, now);
  const { x: bx, y: by, w: bw, n: BN, Y: BRY, plank: PLANK } = B;
  const s = sunAt(bx + bw / 2, by - 20);
  const P = (i) => [bx + (i / BN) * bw, by + BRY[i]];
  const posts = [bx - 14, bx + bw + 14];
  // The hand ropes, back one first, darker; they hang from the posts' tops and give with the deck.
  for (const [off, col, w] of [[-4, '#3a2c1c', 1.6], [0, `rgba(${180 * (0.7 + 0.3 * s) | 0},${152 * (0.7 + 0.3 * s) | 0},${106 * (0.7 + 0.3 * s) | 0},1)`, 1.6]]) {
    for (const top of [by - 46, by - 30]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(posts[0], top + off);
      for (let i = 0; i <= BN; i += 2) {
        const u = i / BN;
        g.lineTo(bx + u * bw, top + off + 12 * Math.sin(u * PI) + BRY[i] * 0.6);
      }
      g.lineTo(posts[1], top + off);
      g.stroke();
    }
  }
  // The foot ropes under the planks, tied to the posts' feet.
  g.strokeStyle = '#3a2c1c';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(posts[0], by - 3);
  for (let i = 0; i <= BN; i++) {
    const [x, y] = P(i);
    g.lineTo(x, y + 3.5);
  }
  g.lineTo(posts[1], by - 3);
  g.stroke();
  // Suspender cords from hand rope to deck.
  g.strokeStyle = 'rgba(168,142,100,.85)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let i = 2; i < BN; i += 3) {
    const u = i / BN;
    const [x, y] = P(i);
    g.moveTo(x, by - 30 + 12 * Math.sin(u * PI) + BRY[i] * 0.6);
    g.lineTo(x, y);
  }
  g.stroke();
  // The planks, each tilted with the deck under it, a gap between them.
  for (let i = 0; i < BN; i++) {
    const [x0, y0] = P(i);
    const [x1, y1] = P(i + 1);
    g.save();
    g.translate((x0 + x1) / 2, (y0 + y1) / 2);
    g.rotate(Math.atan2(y1 - y0, x1 - x0));
    g.fillStyle = PLANK[i];
    g.fillRect(-4.6, -1, 9.2, 4.6);
    g.fillStyle = `rgba(255,224,184,${(0.15 + 0.2 * s).toFixed(2)})`;
    g.fillRect(-4.6, -1, 9.2, 1);
    g.fillStyle = 'rgba(10,6,2,.4)';
    g.fillRect(-4.6, 2.6, 9.2, 1);
    g.strokeStyle = LINE;
    g.lineWidth = 0.6;
    g.strokeRect(-4.6, -1, 9.2, 4.6);
    g.restore();
  }
}
// ---------- The river under the range (Nov 23, later, Adrian: water there like Ken's Rise, the islands standing in it) ----------
// Its far reach, behind the world: the sky's light on it toward the horizon, darker nearer, slow light ripples. Behind the Rise's rock it's
// hidden; it shows between the islands. Shapes and colours mine, unseen.
let riverFar = null;
function riverBack(g, l, w, now) {
  const a = Math.max(l - 20, RIVER.x - 120);
  const b = l + w + 20;
  if (b <= a) return;
  const Y = RIVER.y;
  riverFar ??= vgrad(g, Y - 18, Y + 4, [[0, '#a4b6b8'], [0.35, '#729094'], [1, '#3e5c62']]);
  g.fillStyle = riverFar;
  g.fillRect(a, Y - 18, b - a, 22);
  g.fillStyle = 'rgba(236,242,240,.3)';
  for (let i = 0; i < 26; i++) {
    const x = a + ((((i * 0.618 * (b - a) - now * 0.006 * (1 + (i % 3))) % (b - a)) + (b - a)) % (b - a));
    g.fillRect(x, Y - 15 + ((i * 0.37) % 1) * 15, 6 + (i % 4) * 5, 0.7);
  }
}
// Where each island meets the water, for the foam (made once).
const feetOf = (run) => (run.feet ??= [
  ...(run.a > RIVER.x ? [run.a + run.side(RIVER.y, (groundAt(run.a) ?? run.top) + TF, -1)] : []),
  run.b + run.side(RIVER.y, (groundAt(run.b - 1) ?? run.top) + TF, 1),
]);
// The near water, over everyone (a fall goes under it): its left edge the Rise's cliff under the bridge, following the cliff's own curve
// (nothing of it in front of the Rise), the islands and the bridge mirrored in it and swaying, the sun's glints, ripples drifting downstream, foam lapping at every foot, mist off it.
let riverFill = null;
function riverFront(g, l, t, w, h, now) {
  const X = RIVER.x;
  const Y = RIVER.y;
  const r = l + w + 30;
  const bot = t + h + 30;
  if (r < X - 40 || bot < Y) return;
  const cliff = RUNS.find((q) => q.a < X && q.b > X);
  const ctop = (groundAt(cliff.b - 1) ?? cliff.top) + TF;
  const bank = (y) => cliff.b + cliff.side(y, ctop, 1);
  riverFill ??= vgrad(g, Y, Y + 150, [[0, '#4e7074'], [0.22, '#2c474c'], [1, '#0c1a1e']]);
  const wave = (x) => Y + Math.sin(x / 31 + now / 600) * 1.1 + Math.sin(x / 13 - now / 380) * 0.5;
  const x0 = Math.max(bank(Y), l - 30);
  const water = new Path2D();
  water.moveTo(x0, wave(x0));
  for (let x = x0; x <= r; x += 10) water.lineTo(x, wave(x));
  water.lineTo(r, bot);
  for (let y = bot; y >= Y; y -= 4) water.lineTo(bank(y), y);
  water.closePath();
  g.fillStyle = riverFill;
  g.fill(water);
  g.save();
  g.clip(water);
  // The islands and the Rise's cliff mirrored, squashed, swaying in slices of the current.
  const sw = (y) => Math.sin((y - Y) / 7 + now / 420) * (0.6 + (y - Y) * 0.03);
  for (const run of RUNS) {
    if (run.b < X || run.b < l - 40 || run.a > r) continue;
    const pts = [];
    for (const [x, y] of run.pts) if (y <= Y && x > l - 60 && x < r + 30) pts.push([x, y]);
    if (pts.length < 3) continue;
    const m = (y) => Y + (Y - y) * 0.6;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x + sw(m(y)), m(y)) : g.moveTo(x + sw(m(y)), m(y))));
    g.closePath();
    g.fillStyle = 'rgba(10,24,28,.5)';
    g.fill();
    g.strokeStyle = 'rgba(86,112,66,.45)';
    g.lineWidth = 2;
    g.beginPath();
    let on = false;
    for (const [x, y] of run.prof) {
      if (x < l - 40 || x > r || x < X - 40) continue;
      const my = m(y + TF);
      on ? g.lineTo(x + sw(my), my) : g.moveTo(x + sw(my), my);
      on = true;
    }
    g.stroke();
  }
  for (const B of BRIDGES) {
    if (B.x < X || B.x > r || B.x + B.w < l) continue;
    const my = Y + (Y - B.y) * 0.6;
    g.strokeStyle = 'rgba(18,26,26,.55)';
    g.lineWidth = 2.4;
    g.beginPath();
    for (let i = 0; i <= B.n; i += 2) g.lineTo(B.x + (i / B.n) * B.w + sw(my), my - B.Y[i] * 0.6);
    g.stroke();
  }
  // Glints toward the sun, drifting; ripples carried downstream (right to left).
  const sunX = l + w * SUN_X;
  for (let i = 0; i < 26; i++) {
    const u = ((i * 0.618 + now / 26000) % 1 + 1) % 1;
    const x = sunX - 260 + u * 520;
    const y = Y + 4 + ((i * 0.37) % 1) * 34;
    const a = (1 - Math.abs(x - sunX) / 260) * (0.4 + 0.4 * Math.sin(now / 300 + i * 2.1));
    if (a <= 0.02) continue;
    g.fillStyle = `rgba(255,214,150,${a.toFixed(2)})`;
    g.fillRect(x, y, 6 + (i % 4) * 3, 1);
  }
  g.fillStyle = 'rgba(214,236,240,.22)';
  const span = w + 200;
  for (let i = 0; i < 30; i++) {
    const x = l - 100 + ((((i * 0.618 * span - now * 0.02 * (1 + (i % 3) * 0.4)) % span) + span) % span);
    g.fillRect(x, Y + 6 + ((i * 0.414) % 1) * (bot - Y - 30), 10 + (i % 5) * 6, 1);
  }
  g.restore();
  // The surface's lit line, foam at every foot and along the shore.
  g.strokeStyle = 'rgba(220,236,236,.6)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = x0; x <= r; x += 10) g.lineTo(x, wave(x) - 0.5);
  g.stroke();
  for (const run of RUNS) {
    if (run.b < X || run.b < l - 40 || run.a > r) continue;
    for (const fx of feetOf(run)) {
      for (let k = 0; k < 3; k++) glow(g, '236,244,246', fx + Math.sin(now / 500 + k * 2 + fx) * 5, Y + 1 + k * 3, 16 - k * 4, 0.4, 4);
      ell(g, `rgba(240,248,250,${(0.4 + 0.25 * Math.sin(now / 300 + fx)).toFixed(2)})`, fx, Y + 1, 9 + Math.sin(now / 420 + fx) * 2, 1.2);
    }
  }
  // Mist drifting low over it.
  for (let i = 0; i < 6; i++) {
    const u = ((now / 30000 + i / 6) % 1 + 1) % 1;
    const mx = l - 200 + u * (w + 400);
    if (mx < X - 100) continue;
    glow(g, '236,238,242', mx, Y - 10 - Math.sin(i * 1.7) * 8, 140, 0.16, 24);
  }
}
const SMOKE_PTS = () => SMOKE;
export function drawLarchLive(g, l, r, now) {
  drawGate(g, l, r, now);
  for (const B of BRIDGES) if (B.x + B.w + 40 > l && B.x - 40 < r) drawBridge(g, B, now);
  drawLines(g, l, r, now);
  // Water in the gaps: the mill race, the gorge, the ravine, the range's gaps, its surface moving, foam along its edges.
  for (let k = 0; k < PIECES.length; k++) {
    const s = PIECES[k];
    const n = PIECES[k + 1];
    if (!n || n[0] - s[1] < 10) continue;
    const a = s[1];
    const b = n[0];
    // The range's gaps are over the river (riverFront).
    if (b < l || a > r || a >= RIVER.x) continue;
    g.fillStyle = waterOf(g);
    g.fillRect(a - 6, LF_LAVA - 2, b - a + 12, BOT - LF_LAVA + 2);
    g.strokeStyle = 'rgba(214,240,246,.7)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (let x = a; x <= b; x += 8) g.lineTo(x, LF_LAVA - 1 + Math.sin(x / 17 + now / 400) * 1.4);
    g.stroke();
    g.strokeStyle = 'rgba(214,240,246,.25)';
    g.lineWidth = 1;
    for (let q = 0; q < 3; q++) {
      const yy = LF_LAVA + 8 + q * 9;
      const off = (now * (0.01 + q * 0.006)) % 40;
      g.beginPath();
      for (let x = a + off; x < b; x += 40) {
        g.moveTo(x, yy);
        g.lineTo(x + 14, yy);
      }
      g.stroke();
    }
    for (const ex of [a, b]) glow(g, '236,244,248', ex, LF_LAVA + 2, 18, 0.4, 5);
  }
  // The falls: the ravine's fed by its brook along the ground; the gorge's (Nov 23) bursts out of a cleft in the stone under the bridge.
  for (const [x, y, foot, w, dir, spring] of FALLS) {
    if (x + 120 < l || x - 120 > r) continue;
    if (spring) cleft(g, x, y, dir, now);
    else brook(g, x, y, 90, dir, now);
    pour(g, x, y, foot, w, dir, now, spring ? 3.4 : 2.4);
  }
  if (2990 > l - 120 && 2880 < r + 120) millWater(g, now);
  // Snowmelt trickling over the first steps: thin threads with a bead of light running down them.
  for (const [x, y] of CASCADE) {
    if (x < l - 40 || x > r + 40) continue;
    g.strokeStyle = 'rgba(190,226,240,.65)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x + 2, y - 1);
    g.quadraticCurveTo(x + 4, y + 4, x + 3.5, y + 25);
    g.stroke();
    const u = ((now / 600 + x) % 1 + 1) % 1;
    ell(g, 'rgba(250,254,255,.9)', x + 3.6, y + u * 24, 1.1, 2);
    glow(g, '236,244,248', x + 4, y + 25, 7, 0.5, 2.4);
  }
  // The mill's wheel, turned by the water poured on its top: rim, spokes, paddles shedding water.
  if (2935 > l - 80 && 2935 < r + 80) {
    const a = millTurn(now);
    g.save();
    g.translate(MILL_WHEEL[0], MILL_WHEEL[1]);
    for (let k = 0; k < 8; k++) {
      const t = a + (k * PI) / 4;
      seg(g, '#3a2818', 5, [[0, 0], [Math.cos(t) * 46, Math.sin(t) * 46]]);
      seg(g, '#6a4a30', 3, [[0, 0], [Math.cos(t) * 46, Math.sin(t) * 46]]);
    }
    for (const [w, col] of [[8, '#2a1c12'], [5.4, '#5a4028']]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, 47, 0, TAU);
      g.stroke();
    }
    for (let k = 0; k < 16; k++) {
      const t = a + (k * PI) / 8;
      g.save();
      g.rotate(t);
      plank(g, 44, -2.5, 14, 5, k % 2 ? '#6a4a30' : '#5e4228');
      g.restore();
      const px = Math.cos(t) * 52;
      const py = Math.sin(t) * 52;
      if (px > 0 && py < 20 && py > -40) seg(g, 'rgba(206,236,246,.55)', 1, [[px, py + 2], [px + 1, py + 10]]);
    }
    ell(g, '#2a1c12', 0, 0, 9, 9);
    ell(g, '#6a6460', 0, 0, 4, 4);
    seg(g, 'rgba(255,220,180,.35)', 1.2, [[10, -44], [40, -24]]);
    g.restore();
  }
  if (2990 > l - 120 && 2880 < r + 120) millSheet(g, now);
  // The springs: water from the spout into the trough.
  for (const p of PROPS) {
    if (p[0] !== 'trough' || p[1] < l - 80 || p[1] > r + 80) continue;
    const y = groundAt(p[1]) ?? 420;
    const x = p[1] + 32;
    g.strokeStyle = 'rgba(200,236,246,.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y - 42);
    g.quadraticCurveTo(x - 1, y - 34, x - 2, y - 25);
    g.stroke();
    glow(g, '236,244,248', x - 2, y - 25, 6, 0.6, 2);
  }
  // Smoke from every lived-in chimney: still air at dawn, so straight up, spreading; the sun's side warm.
  // Nov 23 (2.5D): each chimney sits back on its roof, so it slides toward the view's middle like the roof does.
  const vx = (l + r) / 2;
  for (const [x, y, kz] of SMOKE_PTS()) {
    if (x < l - 100 || x > r + 100) continue;
    const sx = vx + (x - vx) * kz;
    for (let k = 0; k < 8; k++) {
      const u = ((now / 5600 + k / 8 + x * 0.01) % 1 + 1) % 1;
      const px = sx + Math.sin(u * 5 + x) * 6 * u + u * 14 - gust(now - u * 2500) * u * 90;
      const py = y - u * 170;
      const a = 0.3 * Math.sin(u * PI);
      glow(g, '196,200,212', px, py, 6 + u * 24, a, 6 + u * 20);
      glow(g, '255,214,170', px + 3 + u * 4, py - 2, 4 + u * 14, a * 0.55, 4 + u * 12);
    }
  }
  // Hessa's brew (Nov 23): the fire under the pot, steam off it bent by the gusts.
  for (const p of PROPS) {
    if ((p[0] !== 'brewpot' && p[0] !== 'camp') || p[1] < l - 80 || p[1] > r + 80) continue;
    const x = p[1];
    const y = groundAt(x) ?? 195;
    // Dec 6: the Way Down's camp fire is a bigger one, no pot over it, sparks.
    if (p[0] === 'camp') {
      const f = 0.82 + 0.18 * Math.sin(now / 64 + 2) * Math.sin(now / 27);
      for (let k = 0; k < 5; k++) {
        const fx = x - 8 + k * 4;
        const h = (8 + 5 * Math.sin(now / (80 + k * 19) + k * 1.7)) * f * (k === 2 ? 1.5 : 1);
        shape(g, [[fx - 3.4, y - 3], [fx + 3.4, y - 3], [fx + Math.sin(now / 110 + k) * 1.8, y - 3 - h]], k === 2 ? '#ffe09a' : k % 2 ? '#ffb04a' : '#e8702e');
      }
      light(g, '255,140,50', x, y - 10, 46 * f, 0.55);
      light(g, '255,214,150', x, y - 8, 14 * f, 0.8);
      for (let k = 0; k < 5; k++) {
        const u = ((now / 1300 + k / 5) % 1 + 1) % 1;
        g.fillStyle = `rgba(255,190,90,${(0.9 * (1 - u)).toFixed(2)})`;
        g.fillRect(x - 6 + k * 3 + Math.sin(now / 220 + k * 2) * 5 * u, y - 10 - u * 60, 1.3, 1.3);
      }
      continue;
    }
    const f = 0.8 + 0.2 * Math.sin(now / 70 + 1) * Math.sin(now / 31);
    for (let k = 0; k < 3; k++) {
      const fx = x - 5 + k * 5;
      const h = (6 + 3 * Math.sin(now / (90 + k * 23) + k)) * f;
      shape(g, [[fx - 3, y - 4], [fx + 3, y - 4], [fx + Math.sin(now / 120 + k) * 1.4, y - 4 - h]], k === 1 ? '#ffd27a' : '#f08a3a');
    }
    light(g, '255,140,50', x, y - 8, 22 * f, 0.6);
    for (let k = 0; k < 6; k++) {
      const u = ((now / 2600 + k / 6) % 1 + 1) % 1;
      const sx = x + Math.sin(u * 6 + k) * 4 + u * 10 - gust(now - u * 1500) * u * 40;
      glow(g, '226,230,234', sx, y - 34 - u * 70, 4 + u * 12, 0.32 * Math.sin(u * PI), 4 + u * 10);
    }
  }
  // The forge's coals in the smith's shed, breathing.
  if (2526 > l - 60 && 2526 < r + 60) {
    const f = 0.8 + 0.2 * Math.sin(now / 70) * Math.sin(now / 23);
    light(g, '255,120,40', 2529, SHED_Y - 36, 24 * f, 0.75);
    light(g, '255,220,140', 2529, SHED_Y - 35, 8 * f, 0.95);
    for (let k = 0; k < 4; k++) {
      const u = ((now / 900 + k / 4) % 1 + 1) % 1;
      g.fillStyle = `rgba(255,190,90,${(0.9 * (1 - u)).toFixed(2)})`;
      g.fillRect(2522 + k * 4 + Math.sin(now / 200 + k) * 3, SHED_Y - 39 - u * 30, 1.2, 1.2);
    }
  }
  // The blacksmith's hearth (Nov 22): the coals breathing, sparks up the hood; now and then a few out of the top of the stack.
  if (FORGE_BAY.hearth > l - 140 && FORGE_BAY.hearth < r + 140) {
    const { hearth: hx, base } = FORGE_BAY;
    const f = 0.8 + 0.2 * Math.sin(now / 80) * Math.sin(now / 29);
    light(g, '255,120,40', hx, base - 35, 34 * f, 0.8);
    light(g, '255,220,140', hx, base - 35, 12 * f, 0.95);
    for (let k = 0; k < 6; k++) {
      const u = ((now / 1100 + k / 6) % 1 + 1) % 1;
      g.fillStyle = `rgba(255,190,90,${(0.9 * (1 - u)).toFixed(2)})`;
      g.fillRect(hx - 12 + k * 5 + Math.sin(now / 240 + k) * 3, base - 38 - u * 42, 1.3, 1.3);
    }
    const sy = FORGE_STACK[1];
    const sx = (l + r) / 2 + (FORGE_STACK[0] - (l + r) / 2) * FORGE_STACK[2];
    for (let k = 0; k < 5; k++) {
      const u = ((now / 1700 + k * 0.37) % 1 + 1) % 1;
      if (Math.sin(now / 900 + k * 2) < 0.2) continue;
      g.fillStyle = `rgba(255,170,80,${(0.85 * (1 - u)).toFixed(2)})`;
      g.fillRect(sx - 8 + k * 4 + Math.sin(now / 300 + k) * 4 + u * 10, sy - 4 - u * 50, 1.4, 1.4);
    }
  }
  // Hens in the square, goats in their pen, the pack mule: each in the light where it stands.
  for (const [i, [hx, col]] of HENS.entries()) {
    const H = henAt(hx, now, i);
    if (H.x < l - 40 || H.x > r + 40) continue;
    hen(g, H.x, groundAt(H.x) ?? 395, H.f, now, i, col, sunAt(H.x, 380), H.act);
  }
  if (PEN_X > l - 160 && PEN_X < r + 160) for (let i = 0; i < 3; i++) {
    const gx = PEN_X + 22 + i * 36 + Math.sin(now / 4000 + i * 2) * 6;
    goat(g, gx, 195, i === 1 ? -1 : 1, now, i, [['#e8e2d6', '#a08a6a'], ['#8a6a4a', '#e8e2d6'], ['#d8d0c0', '#3a3028']][i], sunAt(gx, 175));
  }
  // The pen's two lowest rows of hazel again in front of them, so they stand inside it (Dec 6). Flat strokes, every frame.
  if (PEN_X > l - 160 && PEN_X < r + 160) for (let row = 0; row < 2; row++) {
    const y0 = 195 - 8 - row * 7;
    g.beginPath();
    for (let px = PEN_X - 2; px <= PEN_X + 132; px += 9) {
      const yy = y0 + (Math.floor((px - PEN_X) / 9 + row) % 2 ? -1.6 : 1.6) + Math.sin(px * 0.1 + row) * 0.5;
      if (px === PEN_X - 2) g.moveTo(px, yy);
      else g.lineTo(px, yy);
    }
    g.strokeStyle = '#2e2014';
    g.lineWidth = 4.2;
    g.stroke();
    g.strokeStyle = row % 2 ? '#6a4e32' : '#7a5c3c';
    g.lineWidth = 3;
    g.stroke();
  }
  if (PEN_X + 170 > l - 160 && PEN_X + 170 < r + 160) mule(g, PEN_X + 172, 195, now, sunAt(PEN_X + 172, 165));
}

// ======================================================================================================================================
// ---------- Over everyone: the lamps, motes, breath, mist, the near ground, the vignette ----------
// The near ground in front: rocks, grass and spruce tips in silhouette along the bottom of the screen, its top caught by the sun.
const FRONT_W = 1600;
const frontTop = (x) => 92 - 10 * Math.sin((x / FRONT_W) * TAU * 2 + 0.6) - 6 * Math.sin((x / FRONT_W) * TAU * 5 + 1.9);
const frontSprite = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(FRONT_W, 120);
    const g = c.getContext('2d');
    const r = seeded(4412);
    g.fillStyle = '#0d1220';
    g.beginPath();
    g.moveTo(0, 120);
    for (let x = 0; x <= FRONT_W; x += 8) g.lineTo(x, frontTop(x));
    g.lineTo(FRONT_W, 120);
    g.closePath();
    g.fill();
    for (let x = 60; x < FRONT_W - 40; x += 180 + r() * 220) {
      const y = frontTop(x);
      const h = 18 + r() * 26;
      for (let k = 0; k < 5; k++) shape(g, [[x - h * 0.28 * (1 - k / 5) - 1, y - h * (k / 5) + 2], [x, y - h * (k / 5) - h * 0.24], [x + h * 0.28 * (1 - k / 5) + 1, y - h * (k / 5) + 2]], '#0b101c');
    }
    for (let x = 30; x < FRONT_W - 30; x += 90 + r() * 160) {
      const y = frontTop(x) + 4;
      ell(g, '#0b0f1a', x, y, 12 + r() * 14, 7 + r() * 5, 0, PI, TAU);
      seg(g, 'rgba(255,214,186,.25)', 0.8, [[x + 2, y - 7], [x + 12, y - 4]]);
    }
    // Nov 21 (depth): bushes in rounded masses, fern fronds, a stump, a broken fence post, close to the camera, their tops caught by the sun.
    for (let x = 80 + r() * 100; x < FRONT_W - 60; x += 200 + r() * 260) {
      const y = frontTop(x) + 6;
      const kind = r();
      if (kind < 0.45) {
        for (let q = 0; q < 5; q++) {
          const bx = x - 24 + q * 12 + r() * 6;
          const br = 12 + r() * 12;
          ell(g, '#0a0e18', bx, y - br * 0.55, br, br * 0.85);
          g.strokeStyle = 'rgba(255,206,160,.28)';
          g.lineWidth = 1;
          g.beginPath();
          g.ellipse(bx, y - br * 0.55, br, br * 0.85, 0, -1.4, -0.2);
          g.stroke();
        }
      } else if (kind < 0.7) {
        for (let q = 0; q < 7; q++) {
          const a = -PI / 2 + (q - 3) * 0.32;
          const len = 30 + r() * 26;
          g.strokeStyle = '#0a0e18';
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.8, x + Math.cos(a) * len, y + Math.sin(a) * len * 0.6 + 10);
          g.stroke();
        }
      } else if (kind < 0.85) {
        shape(g, [[x - 14, y + 4], [x - 12, y - 22], [x - 4, y - 26], [x + 6, y - 22], [x + 12, y - 18], [x + 14, y + 4]], '#0a0e18');
        seg(g, 'rgba(255,206,160,.3)', 1, [[x - 4, y - 26], [x + 6, y - 22], [x + 12, y - 18]]);
      } else {
        shape(g, [[x - 4, y + 4], [x - 4, y - 52], [x + 1, y - 58], [x + 5, y - 50], [x + 5, y + 4]], '#0a0e18');
        shape(g, [[x + 5, y - 30], [x + 40, y - 34], [x + 40, y - 29], [x + 5, y - 25]], '#0a0e18');
        seg(g, 'rgba(255,206,160,.3)', 1, [[x + 5, y - 50], [x + 5, y - 30]]);
      }
    }
    g.strokeStyle = '#0d1220';
    for (let x = 4; x < FRONT_W - 4; x += 2 + r() * 4) {
      const h = 4 + r() * 10;
      const y = frontTop(x) + 2;
      g.lineWidth = 0.9 + r() * 0.8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.4) * 6, y - h);
      g.stroke();
    }
    seg(g, 'rgba(255,214,186,.35)', 1, Array.from({ length: FRONT_W / 8 + 1 }, (_, i) => [i * 8, frontTop(i * 8) - 0.5]));
    return c;
  };
})();
const vigSprite = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(256, 144);
    const g = c.getContext('2d');
    const f = g.createRadialGradient(128, 70, 50, 128, 70, 165);
    f.addColorStop(0, 'rgba(6,8,20,0)');
    f.addColorStop(0.6, 'rgba(6,8,20,.14)');
    f.addColorStop(1, 'rgba(6,8,20,.55)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
    return c;
  };
})();
// seen: the world on screen ({ l, t, w, h }); me: you ({ x, y, f, lives }) or null.
export function drawLarchOver(g, seen, now, me) {
  const { l, t, w, h } = seen;
  gateFront(g, l, l + w);
  underFog(g, seen, now, true);
  // Nov 29 (Adrian: more night, 6am): the whole picture cooled and dimmed toward navy, before the lamps so they glow through it.
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = 'rgb(186,200,220)';
  g.fillRect(l - 20, t - 20, w + 40, h + 40);
  g.globalCompositeOperation = 'source-over';
  // Lamps and lit windows, flickering, over the light.
  for (const L of LAYOUT) {
    if (L.x1 < l || L.x0 > l + w) continue;
    const f = 0.85 + 0.15 * Math.sin(now / 130 + L.h.x) * Math.sin(now / 47 + L.h.x);
    for (const W of L.wins) if (W.lit) glow(g, '255,186,110', W.x + W.w / 2, W.y + W.h / 2, 30, 0.12 * f, 26);
    if (L.lantern) {
      light(g, '255,200,120', L.lantern[0], L.lantern[1] - 2, 14 * f, 0.55);
      glow(g, '255,180,100', L.lantern[0], L.lantern[1], 50, 0.16 * f);
    }
  }
  // The tavern's lamps under its arches, and its fire's breath on the room.
  if (TAVERN.x1 > l && TAVERN.x0 < l + w) {
    for (const [i, [x, y]] of TAVERN.lamps.entries()) {
      const f = 0.85 + 0.15 * Math.sin(now / 120 + i * 2) * Math.sin(now / 53 + i);
      light(g, '255,200,120', x, y, 10 * f, 0.6);
      glow(g, '255,180,100', x, y + 6, 44, 0.14 * f);
    }
    const f = 0.8 + 0.2 * Math.sin(now / 90) * Math.sin(now / 37);
    glow(g, '255,130,50', TAVERN.hearth[0], TAVERN.hearth[1] - 30, 110 * f, 0.13, 70);
  }
  // A gust carries leaves and needles across, right to left, more the harder it blows.
  const wind = gust(now);
  if (wind > 0.05) for (let i = 0; i < 18; i++) {
    const k = 0.6 + ((i * 0.37) % 1) * 0.8;
    const x = l + w - ((((now * 0.35 * k + i * 211) % (w + 200)) + w + 200) % (w + 200)) + 100;
    const y = t + ((i * 0.414214 + 0.1) % 1) * h * 0.8 + Math.sin(now / 300 + i * 3) * 18;
    const a = wind * (0.5 + 0.4 * Math.sin(i));
    g.save();
    g.translate(x, y);
    g.rotate(now / (180 + i * 20) + i);
    g.fillStyle = i % 3 ? `rgba(196,150,60,${a.toFixed(2)})` : `rgba(120,140,70,${a.toFixed(2)})`;
    g.fillRect(-2.4 * k, -1 * k, 4.8 * k, 2 * k);
    g.restore();
  }
  // The festoons' bulbs, the lamps on their arms, the lanterns on the ground: each its own slow flicker.
  for (const [x, y, on, tint] of BULBS) {
    if (!on || x < l - 20 || x > l + w + 20 || y < t - 20 || y > t + h + 20) continue;
    const f = 0.82 + 0.18 * Math.sin(now / 170 + x) * Math.sin(now / 61 + x * 0.3);
    light(g, tint === 'amber' ? '255,170,90' : '255,214,150', x, y + 0.6, 4.5 * f, 0.85);
    glow(g, '255,190,110', x, y, 20, 0.14 * f);
  }
  for (const [x, y] of [...LAMPS, ...GROUND_LANTERNS]) {
    if (x < l - 40 || x > l + w + 40) continue;
    const f = 0.85 + 0.15 * Math.sin(now / 130 + x) * Math.sin(now / 47 + x);
    light(g, '255,206,140', x, y, 9 * f, 0.7);
    glow(g, '255,180,100', x, y, 48, 0.16 * f);
  }
  // Motes drifting in the sun, more of them up high where it reaches; a few snowflakes still about near the start.
  for (let i = 0; i < 40; i++) {
    const fx = (i * 0.618034) % 1;
    const fy = (i * 0.414214 + 0.17) % 1;
    const x = l + ((((fx * w + now * 0.006 * (1 + (i % 3)) + Math.sin(now / 1700 + i) * 20) % w) + w) % w);
    const y = t + ((((fy * h - now * 0.004 * (1 + (i % 2))) % h) + h) % h);
    const warm = clamp01((300 - y) / 250) * sunAt(x, y);
    if (warm <= 0.05) continue;
    g.fillStyle = `rgba(255,230,180,${(0.5 * warm * (0.5 + 0.5 * Math.sin(now / 600 + i))).toFixed(2)})`;
    g.fillRect(x, y, 1.4, 1.4);
  }
  const sn = snowAt(l + w * 0.4);
  if (sn > 0) {
    g.fillStyle = `rgba(248,250,255,${(0.7 * sn).toFixed(2)})`;
    for (let i = 0; i < 50; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.33) % 1;
      const k = 0.6 + ((i * 0.37) % 1) * 0.8;
      const x = l + ((((fx * w - now * 0.012 * k + Math.sin(now / 900 + i) * 12) % w) + w) % w);
      const y = t + ((fy * h + now * 0.025 * k) % h);
      g.fillRect(x, y, 1.6 * k, 1.6 * k);
    }
  }
  // Breath in the cold, down in the shade.
  if (me && me.lives > 0 && sunAt(me.x, me.y - 30) < 0.5) {
    const a = (now % 2600) / 1100;
    if (a < 1) glow(g, '235,240,248', me.x + (me.f || 1) * (12 + a * 10), me.y - 38 - a * 6, 3 + a * 7, (1 - a) * 0.4);
  }
  // Mist rising out of every drop, over the water or, from high up, at the bottom of the screen.
  for (const [a, b] of GAPS) {
    if (b < l || a > l + w) continue;
    const my = a >= RIVER.x ? RIVER.y - 6 : Math.min(LF_LAVA - 16, t + h - 40);
    const n = Math.max(3, Math.round((b - a) / 60));
    for (let i = 0; i < n; i++) {
      const u = ((now / 9000 + i / n) % 1 + 1) % 1;
      glow(g, '236,240,246', a + u * (b - a), my - Math.sin(i * 1.7) * 14 - u * 20, Math.min(90, (b - a) * 0.5), 0.3 * Math.sin(u * PI), 22);
    }
  }
  riverFront(g, l, t, w, h, now);
  riverLife(g, l, w, now);
  // The near ground, a little faster than the world; gone over the river.
  const k = 1.3;
  const ox = -(((l * (k - 1)) % FRONT_W) + FRONT_W) % FRONT_W;
  g.globalAlpha = Math.min(clamp01(1 - (l + w - (RIVER.x - 200)) / 500), clamp01((l + w * 0.5 - WAY.END + 200) / 500));
  if (g.globalAlpha > 0) for (let x = l + ox; x < l + w; x += FRONT_W) g.drawImage(frontSprite(), x, t + h - 106, FRONT_W, 120);
  g.globalAlpha = 1;
  g.drawImage(vigSprite(), l, t, w, h);
}
// On the river (Dec 6, Adrian: the islands "so boring"): plates of ice drifting down past the islands' feet, and two ducks working the
// water between them, paddling one way then the other, the drake ahead, a wake behind each. Mine, unseen.
const FLOES = [[0, 34, 0.9], [0.23, 22, 1.2], [0.41, 46, 0.7], [0.63, 28, 1], [0.82, 18, 1.3]];
function riverLife(g, l, w, now) {
  const Y = RIVER.y;
  const a = RIVER.x + 40;
  const span = LF_END + 400 - a;
  if (l + w < a || l > LF_END + 400) return;
  const wave = (x) => Y + Math.sin(x / 31 + now / 600) * 1.1 + Math.sin(x / 13 - now / 380) * 0.5;
  for (const [o, fw, sp] of FLOES) {
    const x = a + ((((o * span - now * 0.008 * sp) % span) + span) % span);
    if (x < l - 60 || x > l + w + 60) continue;
    const y = wave(x) + 1.5;
    ell(g, 'rgba(10,20,26,.35)', x, y + 1.6, fw * 0.55, 1.6);
    ell(g, '#c8d4dc', x, y, fw * 0.5, 2.2);
    ell(g, '#eef2f6', x - 1, y - 0.8, fw * 0.42, 1.2);
    ell(g, 'rgba(120,150,180,.6)', x - fw * 0.2, y + 0.6, fw * 0.2, 0.6);
  }
  for (const [x0, x1] of [[9075, 9205]]) {
    if (x1 < l - 40 || x0 > l + w + 40) continue;
    for (let i = 0; i < 2; i++) {
      const u = (Math.sin(now / 7000 + x0 + i * 0.5) + 1) / 2;
      const dir = Math.cos(now / 7000 + x0 + i * 0.5) >= 0 ? 1 : -1;
      const x = x0 + 12 + u * (x1 - x0 - 24) - dir * i * 14;
      const y = wave(x) - 0.5 + Math.sin(now / 300 + i) * 0.3;
      seg(g, 'rgba(230,240,240,.4)', 0.6, [[x - dir * 6, y + 0.8], [x - dir * 16, y - 0.6]]);
      seg(g, 'rgba(230,240,240,.4)', 0.6, [[x - dir * 6, y + 1.2], [x - dir * 16, y + 2.6]]);
      g.save();
      g.translate(x, y);
      g.scale(dir, 1);
      ell(g, i ? '#7a6248' : '#5a4a3c', 0, -2, 5.4, 2.8);
      ell(g, i ? '#9a8064' : '#d8d2c4', -1, -2.6, 3, 1.2);
      ell(g, i ? '#6a5440' : '#2e5a3a', 4.2, -5.4, 1.9, 1.8);
      shape(g, [[5.8, -5.6], [8.2, -5], [5.8, -4.6]], '#d8a838');
      ell(g, '#120c08', 4.8, -5.8, 0.4, 0.4);
      shape(g, [[-5, -2.6], [-7.4, -4], [-5, -1.4]], i ? '#6a5440' : '#3a3430');
      g.restore();
    }
  }
}
// The drops between the ground, [left, right].
const GAPS = PIECES.flatMap((s, i) => {
  const n = PIECES[i + 1];
  return n && n[0] - s[1] > 10 ? [[s[1], n[0]]] : [];
});

// ---------- People in the light (client.js, the hero draw) ----------
// draw paints the body (no name tag) into a layer the size of a person; it's tinted by the light where they stand (cool and darker in
// shade, a touch of gold in the sun), and in the sun a warm copy one unit to the right behind them is their rim. A few screens' worth of
// small pixels a frame, no filters.
let heroC = null;
let rimC = null;
const HB = [64, 108, 22];
// Returns how far they're drawn below where they stand (the rope bridge giving under them). sun: how much sun they stand in (0-1), for
// somewhere that isn't Larchfall's road (Ken's Rise, kenrise.js); no rope bridge then.
// shade: how far the shade's blue goes over a body out of the sun (Ken's Rise asks for less: its fighters stand under decks and stone).
export function litHero(g, o, draw, sun = null, shade = 0.4) {
  const s = sun ?? sunAt(o.x, o.y - 26);
  let dip = 0;
  const B = sun == null && BRIDGES.find((q) => Math.abs(o.y - q.y) < 0.6 && o.x > q.x && o.x < q.x + q.w);
  if (B) {
    B.on.push(o.x);
    dip = dipOn(B, o.x);
  }
  const m = g.getTransform();
  const k = Math.hypot(m.a, m.b) || 1;
  const W = HB[0] * 2;
  const H = HB[1] + HB[2];
  const pw = Math.ceil(W * k);
  const ph = Math.ceil(H * k);
  // Grow-only, with room to spare (Dec 12): sized to the zoom exactly, a camera easing its zoom made two new canvases every frame, and
  // the GPU stalled for 200 ms at a time (Area 7 into Emman's film). Only the top left pw x ph is used.
  if (!heroC || heroC.width < pw || heroC.height < ph) {
    heroC = canvas(Math.ceil(pw * 1.25), Math.ceil(ph * 1.25));
    rimC = canvas(heroC.width, heroC.height);
  }
  const hg = heroC.getContext('2d');
  hg.setTransform(1, 0, 0, 1, 0, 0);
  hg.clearRect(0, 0, heroC.width, heroC.height);
  hg.setTransform(k, 0, 0, k, -(o.x - HB[0]) * k, -(o.y - HB[1]) * k);
  draw(hg);
  hg.setTransform(1, 0, 0, 1, 0, 0);
  hg.globalCompositeOperation = 'source-atop';
  if (s < 0.98) {
    hg.fillStyle = `rgba(36,48,104,${(shade * (1 - s)).toFixed(3)})`;
    hg.fillRect(0, 0, pw, ph);
  }
  if (s > 0.02) {
    hg.fillStyle = `rgba(255,170,90,${(0.08 * s).toFixed(3)})`;
    hg.fillRect(0, 0, pw, ph);
  }
  hg.globalCompositeOperation = 'source-over';
  const x = o.x - HB[0];
  const y = o.y - HB[1] + dip;
  if (s > 0.05) {
    const rg = rimC.getContext('2d');
    rg.globalCompositeOperation = 'copy';
    rg.drawImage(heroC, 0, 0);
    rg.globalCompositeOperation = 'source-in';
    rg.fillStyle = 'rgb(255,212,150)';
    rg.fillRect(0, 0, pw, ph);
    rg.globalCompositeOperation = 'source-over';
    const was = g.globalAlpha;
    g.globalAlpha = was * 0.6 * s;
    g.drawImage(rimC, 0, 0, pw, ph, x + 1.3, y - 0.4, W, H);
    g.globalAlpha = was;
  }
  g.drawImage(heroC, 0, 0, pw, ph, x, y, W, H);
  return dip;
}
// Dev only (browser-tests/bake-profile.mjs, docs/area-optimizer.md): every chunk baked whole, once, to profile where a bake's time goes.
// Dev only (docs/area-optimizer.md step 5): one chunk baked whole (split: as baked ahead, in halves), to compare old and new pixels.
export const bakeOne = (i, px, split = false) => drain(bakeSteps(i, px, split));
export function bakeAll(px = 1.7) {
  for (let i = Math.floor((WAY.L - 700) / CH); i * CH <= LF_END + 400; i++) bakeChunk(i, px);
}
