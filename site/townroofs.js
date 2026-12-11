// Lantern Row's right side: the roofs and the valley stair (Dec 12, Adrian: "fix all of it", the /rate list for x 8510-14070, triple A, the
// War Room's light). town.js and townground.js call in here; everything new on the right side is drawn here so the left and middle
// sessions' files stay theirs. Every shape, colour and number here is mine, unseen by him.
//  - The roof houses: each a townhouse of its own (four looks: dark boards, olive plaster, white plaster over boards, red-brown lattice),
//    storeys of mixed bays (paper, lattice, blinds, rain doors, slat windows, balconies) under pent eaves, on a fitted-stone footing in the
//    canal with boat doors; the roof's tiled skirt as rolls and tile ends, not a comb; its end carried round; a silver cedar drying deck; a
//    stacked ridge with end tiles.
//  - Things on the decks (laundry frames, fire buckets, tubs, pines, a roof shrine, skylights, futons, spare tiles), at the back of the deck.
//  - The lanes between the houses: the canal running back between their footings, far walls with a lit door, a little bridge.
//  - The fire tower, its bell, the drying deck on posts and the firewall (campaign.js `FIRE`).
//  - The far sky over the roofs: two ranges, the castle on its hill, a watchtower, thin cloud.
//  - Life: pigeons on the ridges, a cat, windows that go out and come on.
//  - The valley stair: three kinds of stone lantern lit one by one ahead of you, pines of their own shapes, a painted maple and cherry, the
//    clan's banners waving in strips, the fox at the gate, her figure on the gate, the valley beyond.
import { INK, outlined, sprite, stamp } from './heroes.js';
import { seeded, glow } from './paint.js';
import { DZ, OVER, onPlane, drawTop, pr, sOf } from './depth.js';
import { addTownLight, addTownShade } from './townlight.js';

const WATER = 492;
// The footing's top: a course over the quay's height.
const BASE = 436;
const LAC = ['#4a3528', '#2a1c14', '#120b07'];
const TRIM = '#c9a24a';
const TILE = ['#3e4553', '#20252e', '#0c0f14'];
const LIT = ['#ffe6a8', '#f0b65e', '#b07028'];
const NIGHT = '#0b1424';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hash = (n, k = 0) => {
  const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const vf = (g, y0, y1, ...c) => {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((col, i) => gr.addColorStop(i / Math.max(1, c.length - 1), col));
  return gr;
};
const hf = (g, x0, x1, ...c) => {
  const gr = g.createLinearGradient(x0, 0, x1, 0);
  c.forEach((col, i) => gr.addColorStop(i / Math.max(1, c.length - 1), col));
  return gr;
};
const rgb = (c, d = 0, a = 1) => `rgba(${c.map((v) => Math.round(clamp(v + d, 0, 255))).join(',')},${a})`;
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const ell = (g, fill, x, y, rx, ry, rot = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fill();
};
const ln = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) (i ? g.lineTo : g.moveTo).call(g, pts[i], pts[i + 1]);
  g.stroke();
};
const quad = (g, fill, q) => {
  g.fillStyle = fill;
  g.beginPath();
  q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};

// ---------- The roof houses' plan, from each roof's own numbers ----------
// Four looks, turned so no two neighbours match. wall: plaster or boards; frame: the posts and beams; kinds: what fills a bay.
const LOOKS = [
  { k: 'boards', wall: [[70, 54, 40], [44, 33, 24], [22, 16, 11]], frame: LAC, kinds: ['koshi', 'shoji', 'amado', 'koshi', 'sudare', 'shoji'] },
  { k: 'plaster', wall: [[142, 135, 118], [96, 90, 76], [54, 50, 42]], frame: LAC, kinds: ['shoji', 'mushiko', 'shoji', 'sudare', 'round', 'shoji'] },
  { k: 'white', wall: [[206, 200, 184], [156, 149, 132], [94, 90, 78]], frame: ['#3a2a20', '#1c140e', '#0a0705'], kinds: ['bars', 'shoji', 'amado', 'bars', 'shoji'] },
  { k: 'bengara', wall: [[118, 58, 40], [80, 36, 24], [40, 18, 12]], frame: ['#4a2418', '#26120a', '#100704'], kinds: ['koshi', 'shoji', 'koshi', 'sudare'] },
];
const CLOTH = ['#3d5d86', '#c4442e', '#e6dfcc', '#a8643e', '#2e6a5e', '#d8a83c', '#5a3a2a'];

const PLANS = new Map();
export function roofPlan(pl, i = 0) {
  let P = PLANS.get(pl.x);
  if (P) return P;
  const r = seeded(9100 + pl.x);
  const look = LOOKS[(i + Math.floor(pl.x / 977)) % LOOKS.length];
  const eave = pl.y + 34;
  const n = Math.max(1, Math.round((BASE - 6 - eave) / 94));
  const sh = (BASE - 6 - eave) / n;
  const x0 = pl.x + 4;
  const x1 = pl.x + pl.w - 4;
  // Bays of uneven width, every storey the same posts (a frame is one frame).
  const nb = Math.max(2, Math.round((x1 - x0) / (88 + r() * 24)));
  const cuts = [x0];
  for (let k = 1; k < nb; k++) cuts.push(x0 + ((x1 - x0) * (k + (r() - 0.5) * 0.36)) / nb);
  cuts.push(x1);
  const storeys = [];
  for (let s = 0; s < n; s++) {
    const y0 = eave + s * sh;
    const y1 = y0 + sh;
    const balcony = s < n - 1 && sh > 70 && r() < 0.4;
    const bays = [];
    let last = '';
    for (let k = 0; k < nb; k++) {
      let kind = look.kinds[Math.floor(r() * look.kinds.length)];
      if (kind === last) kind = look.kinds[(look.kinds.indexOf(kind) + 1) % look.kinds.length];
      last = kind;
      bays.push({ a: cuts[k] + 4, b: cuts[k + 1] - 4, kind, lit: r() < 0.62, blind: r(), pot: r() < 0.3, cloth: CLOTH[Math.floor(r() * CLOTH.length)] });
    }
    storeys.push({ y0, y1, balcony, bays, laundry: balcony && r() < 0.6 });
  }
  // A boat door in the footing on the wider houses; a lantern on one top corner; a hanging sign on some.
  P = {
    look,
    eave,
    x0,
    x1,
    cuts,
    storeys,
    boat: pl.w > 200 && r() < 0.55 ? x0 + (x1 - x0) * (0.25 + r() * 0.5) : null,
    lamp: r() < 0.6 ? (r() < 0.5 ? x0 + 10 : x1 - 10) : null,
    sign: pl.w > 220 && r() < 0.5 ? cuts[1 + Math.floor(r() * (cuts.length - 2))] : null,
    flareL: !pl.noFlareL,
    seed: 9100 + pl.x,
  };
  PLANS.set(pl.x, P);
  return P;
}
// The windows that throw light, for the town's light map and the ones that go out and come on.
function windowsOf(pl, i) {
  const P = roofPlan(pl, i);
  const out = [];
  for (const s of P.storeys) {
    const wy0 = s.y0 + 16;
    const wy1 = s.y1 - (s.balcony ? 30 : 22);
    for (const b of s.bays) if (b.lit && (b.kind === 'shoji' || b.kind === 'koshi' || b.kind === 'sudare' || b.kind === 'round')) out.push({ x: b.a, y: wy0, w: b.b - b.a, h: wy1 - wy0 });
  }
  return out;
}

// ---------- Painters (baked) ----------
// A row of round tiles seen from the front, x0..x1, from y0 (top) to y1 (the eave): rolls with a lit flank, staggered laps across them,
// tile ends along the eave with their faces, and the eave's line under. Moss now and then; never one even comb.
function tiles(g, x0, x1, y0, y1, r, curlL = 10, curlR = 10) {
  g.save();
  g.beginPath();
  g.moveTo(x0 - curlL, y1 - (curlL ? 7 : 0));
  g.quadraticCurveTo(x0 + 6, y1 + 1, x0 + 10, y0);
  g.lineTo(x1 - 10, y0);
  g.quadraticCurveTo(x1 - 6, y1 + 1, x1 + curlR, y1 - (curlR ? 7 : 0));
  g.lineTo(x1 + curlR - 3, y1 + 2);
  g.lineTo(x0 - curlL + 3, y1 + 2);
  g.closePath();
  g.fillStyle = vf(g, y0, y1, '#4a5262', TILE[0], TILE[1]);
  g.fill();
  g.clip();
  // Rolls: each its own width and tone, a lit flank toward the moon, a dark valley on the other side.
  const rolls = [];
  for (let x = x0 - curlL; x < x1 + curlR; ) {
    const w = 7 + r() * 2.4;
    rolls.push([x, w, (r() - 0.5) * 16]);
    x += w;
  }
  for (const [x, w, t] of rolls) {
    g.fillStyle = rgb([58, 64, 78], t);
    g.fillRect(x, y0, w, y1 - y0 + 2);
    g.fillStyle = rgb([120, 130, 150], t, 0.34);
    g.fillRect(x + w * 0.18, y0, w * 0.22, y1 - y0);
    g.fillStyle = 'rgba(4,6,10,.62)';
    g.fillRect(x + w - 1.3, y0, 1.3, y1 - y0 + 2);
  }
  // The laps: each tile's foot over the one below, staggered roll to roll.
  for (const [x, w] of rolls) {
    for (let y = y0 + 4 + r() * 6; y < y1 - 3; y += 8 + r() * 3) {
      g.fillStyle = 'rgba(4,6,10,.4)';
      g.beginPath();
      g.ellipse(x + w / 2, y, w / 2 - 0.6, 1.5, 0, 0, Math.PI);
      g.fill();
    }
  }
  // Moon sheen high on the slope, and the slope darker toward the eave.
  g.fillStyle = vf(g, y0, y1, 'rgba(200,210,230,.14)', 'rgba(200,210,230,0)', 'rgba(0,0,0,.25)');
  g.fillRect(x0 - curlL, y0, x1 - x0 + curlL + curlR, y1 - y0 + 2);
  for (let k = 0; k < (x1 - x0) / 60; k++) if (r() < 0.6) ell(g, r() < 0.5 ? 'rgba(78,104,66,.55)' : 'rgba(104,122,76,.4)', x0 + r() * (x1 - x0), y0 + 4 + r() * (y1 - y0 - 8), 2.5 + r() * 4, 1.2 + r() * 1.2);
  g.restore();
  // Tile ends: round faces with a lit rim and a mark, along the eave line.
  g.fillStyle = INK;
  g.fillRect(x0 - curlL + 2, y1, x1 - x0 + curlL + curlR - 4, 2.6);
  for (const [x, w] of rolls) {
    const cx = x + w / 2;
    if (cx < x0 - curlL + 4 || cx > x1 + curlR - 4) continue;
    ell(g, TILE[2], cx, y1 + 1.2, 3.1, 3.1);
    ell(g, '#3a4250', cx - 0.4, y1 + 0.8, 2.3, 2.3);
    ell(g, 'rgba(170,180,200,.4)', cx - 0.9, y1 + 0.2, 1, 0.8);
  }
}
// The small pent eave between storeys (hisashi): a shallow tiled skirt on brackets, its shade on the wall under it.
function pent(g, x0, x1, y, r) {
  g.fillStyle = vf(g, y + 10, y + 26, 'rgba(6,6,10,.5)', 'rgba(6,6,10,0)');
  g.fillRect(x0, y + 10, x1 - x0, 16);
  tiles(g, x0, x1, y, y + 10, r, 7, 7);
  for (let x = x0 + 10; x < x1 - 6; x += 46 + r() * 20) ln(g, LAC[2], 2, x, y + 11, x + 5, y + 20);
}
// One bay's window, by kind, at [a, b] x [y0, y1].
function bay(g, B, y0, y1, look, r) {
  const { a, b, kind, lit } = B;
  const w = b - a;
  const h = y1 - y0;
  const F = look.frame;
  const paper = (x, y, ww, hh, on) => {
    g.fillStyle = on ? vf(g, y, y + hh, LIT[0], LIT[1], LIT[2]) : vf(g, y, y + hh, '#5a5446', '#36322a');
    g.fillRect(x, y, ww, hh);
    // Mullions: three across, four down, not ruled to the pixel.
    g.fillStyle = on ? 'rgba(80,46,16,.6)' : 'rgba(20,16,10,.55)';
    for (let k = 1; k < 3; k++) g.fillRect(x + (ww * k) / 3 - 0.5, y, 1, hh);
    for (let k = 1; k < 4; k++) g.fillRect(x, y + (hh * k) / 4 - 0.5, ww, 1);
    if (on) {
      g.fillStyle = 'rgba(255,240,200,.25)';
      g.fillRect(x + 1, y + 1, ww * 0.4, 1.2);
    }
  };
  if (kind === 'shoji' || kind === 'round') {
    if (kind === 'round') {
      // A round window in the plaster with its lattice.
      const cx = (a + b) / 2;
      const cy = (y0 + y1) / 2;
      const rr = Math.min(w, h) * 0.38;
      outlined(g, lit ? vf(g, cy - rr, cy + rr, LIT[0], LIT[1]) : '#4a4436', () => g.arc(cx, cy, rr, 0, Math.PI * 2), 2);
      g.save();
      g.beginPath();
      g.arc(cx, cy, rr - 1, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = 'rgba(40,24,10,.65)';
      for (const d of [-rr / 2, 0, rr / 2]) g.fillRect(cx + d - 0.5, cy - rr, 1, rr * 2);
      g.fillRect(cx - rr, cy - 0.5, rr * 2, 1);
      g.restore();
      return;
    }
    outlined(g, F[2], () => g.rect(a - 1, y0 - 1, w + 2, h + 2), 1.4);
    paper(a, y0, w, h, lit);
    if (B.blind < 0.3) {
      // A blind rolled half down.
      const bh = h * (0.3 + B.blind);
      g.fillStyle = vf(g, y0, y0 + bh, '#9a8456', '#6a5634');
      g.fillRect(a, y0, w, bh);
      g.fillStyle = 'rgba(30,20,10,.35)';
      for (let y = y0 + 2; y < y0 + bh; y += 2.4) g.fillRect(a, y, w, 0.7);
      ln(g, TRIM, 0.8, (a + b) / 2, y0 + bh, (a + b) / 2, y0 + bh + 4);
    }
  } else if (kind === 'koshi') {
    // A lattice front: fine bars, warm light behind, the bars' shade.
    g.fillStyle = lit ? vf(g, y0, y1, 'rgba(240,170,90,.85)', 'rgba(150,84,34,.85)') : '#1a120c';
    g.fillRect(a, y0, w, h);
    for (let x = a + 1.5; x < b - 1; x += 3.4 + (hash(x, 3) - 0.5) * 0.4) {
      g.fillStyle = F[1];
      g.fillRect(x, y0, 1.7, h);
      g.fillStyle = 'rgba(255,220,170,.08)';
      g.fillRect(x, y0, 0.5, h);
    }
    g.fillStyle = F[1];
    g.fillRect(a, y0 + h * 0.28, w, 1.6);
    outlined(g, 'rgba(0,0,0,0)', () => g.rect(a, y0, w, h), 1.2);
  } else if (kind === 'sudare') {
    paper(a, y0, w, h, lit);
    g.fillStyle = vf(g, y0, y1, '#b09a66', '#7a6440');
    g.fillRect(a - 2, y0 - 2, w + 4, h * 0.86);
    g.fillStyle = 'rgba(40,26,10,.4)';
    for (let y = y0; y < y0 + h * 0.86; y += 2.6) g.fillRect(a - 2, y, w + 4, 0.8);
    g.fillStyle = 'rgba(255,220,160,.12)';
    if (lit) g.fillRect(a - 2, y0, w + 4, h * 0.86);
    ln(g, '#3a2a1a', 1, a + 4, y0 - 2, a + 4, y0 + h * 0.86);
    ln(g, '#3a2a1a', 1, b - 4, y0 - 2, b - 4, y0 + h * 0.86);
  } else if (kind === 'amado') {
    // Rain doors slid shut: boards, a dark rail top and foot.
    g.fillStyle = vf(g, y0, y1, '#4a3a2c', '#241a12');
    g.fillRect(a, y0, w, h);
    const pw = w / Math.max(2, Math.round(w / 22));
    for (let x = a + pw; x < b - 2; x += pw) {
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(x - 0.6, y0, 1.2, h);
      g.fillStyle = 'rgba(255,230,190,.07)';
      g.fillRect(x + 0.6, y0, 0.8, h);
    }
    for (const y of [y0, y1 - 3]) {
      g.fillStyle = F[1];
      g.fillRect(a - 2, y, w + 4, 3);
    }
  } else if (kind === 'mushiko') {
    // Slats in the plaster: thick plastered bars, a dim light between.
    g.fillStyle = lit ? 'rgba(255,200,120,.55)' : 'rgba(30,22,14,.9)';
    g.fillRect(a + 4, y0 + 4, w - 8, h - 8);
    const wall = look.wall;
    for (let x = a + 6; x < b - 6; x += 8) {
      g.fillStyle = rgb(wall[0], -6);
      g.fillRect(x, y0 + 4, 4.6, h - 8);
      g.fillStyle = rgb(wall[0], 16, 0.6);
      g.fillRect(x, y0 + 4, 1, h - 8);
    }
    outlined(g, 'rgba(0,0,0,0)', () => g.roundRect(a + 3, y0 + 3, w - 6, h - 6, 3), 1.4);
  } else if (kind === 'bars') {
    // A small square window with iron bars and a heavy shutter beside it.
    const ww = Math.min(w * 0.5, 34);
    const cx = (a + b) / 2;
    const yy = y0 + h * 0.2;
    const hh = h * 0.55;
    outlined(g, lit ? 'rgba(240,180,100,.7)' : '#1c1a18', () => g.rect(cx - ww / 2, yy, ww, hh), 1.8);
    for (let x = cx - ww / 2 + 5; x < cx + ww / 2 - 2; x += 6) ln(g, '#141210', 1.6, x, yy, x, yy + hh);
    outlined(g, hf(g, cx + ww / 2, cx + ww / 2 + 14, '#4a4440', '#1c1a18'), () => g.rect(cx + ww / 2 + 2, yy - 2, 12, hh + 4), 1.2);
  }
}
// One fitted stone of the footing.
function footStone(g, x, y, w, h, t, d) {
  const c = mix([104, 104, 108], [52, 56, 64], d);
  const hue = t < 0.15 ? mix(c, [116, 104, 92], 0.3) : t > 0.85 ? mix(c, [88, 96, 106], 0.3) : c;
  const j = (k) => (hash(x + k, y) - 0.5) * 3;
  const pts = [[x + 1 + j(1), y + 1 + j(2)], [x + w * 0.5, y + 0.6 + j(3) * 0.4], [x + w - 1 + j(4), y + 1 + j(5)], [x + w - 0.8, y + h * 0.5], [x + w - 1 + j(6), y + h - 1 + j(7)], [x + w * 0.5, y + h - 0.6], [x + 1 + j(8), y + h - 1 + j(9)], [x + 0.8, y + h * 0.5]];
  const path = () => {
    g.beginPath();
    pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  g.fillStyle = rgb(hue, (t - 0.5) * 18);
  path();
  g.fill();
  g.save();
  path();
  g.clip();
  g.fillStyle = rgb(c, 22, 0.5);
  g.fillRect(x, y, w, 1.8);
  g.fillStyle = rgb(c, 10, 0.35);
  g.fillRect(x, y, 2.2, h);
  g.fillStyle = 'rgba(0,0,0,.24)';
  g.fillRect(x, y + h - 3.2, w, 3.2);
  g.restore();
}
// The footing: fitted stones from the sill down past the water, bigger toward the foot, the wet line, weed, a boat door.
function footing(g, x0, x1, P, seed) {
  const r = seeded(seed);
  g.fillStyle = '#1e2026';
  g.fillRect(x0, BASE, x1 - x0, WATER + 50 - BASE);
  for (let y = BASE; y < WATER + 50; ) {
    const h = 10 + ((y - BASE) / 110) * 9 + r() * 6;
    for (let x = x0 - r() * 20; x < x1; ) {
      const w = h * (1 + r() * 1.7);
      footStone(g, x, y, w, h, r(), clamp((y - BASE) / 80, 0, 1));
      x += w;
    }
    y += h;
  }
  // Its cap: a dressed course under the sill.
  g.fillStyle = vf(g, BASE - 2, BASE + 6, '#8a8a8c', '#4a4c52');
  g.fillRect(x0 - 2, BASE - 2, x1 - x0 + 4, 7);
  g.fillStyle = 'rgba(230,226,214,.3)';
  g.fillRect(x0 - 2, BASE - 2, x1 - x0 + 4, 1.2);
  // Darker toward the water, then the wet band and its weed, ragged.
  g.fillStyle = vf(g, BASE + 6, WATER, 'rgba(10,14,30,0)', 'rgba(10,14,30,.42)');
  g.fillRect(x0, BASE + 6, x1 - x0, WATER - BASE);
  g.fillStyle = 'rgba(14,24,30,.4)';
  g.beginPath();
  g.moveTo(x0, WATER + 50);
  for (let x = x0; x <= x1 + 5; x += 5) g.lineTo(x, WATER - 12 - hash(Math.floor(x / 5), 3) * 7 - Math.sin(x / 41) * 3);
  g.lineTo(x1 + 5, WATER + 50);
  g.fill();
  g.fillStyle = 'rgba(46,76,60,.5)';
  g.beginPath();
  g.moveTo(x0, WATER + 50);
  for (let x = x0; x <= x1 + 4; x += 4) g.lineTo(x, WATER - 3 - hash(Math.floor(x / 4), 5) * 5);
  g.lineTo(x1 + 4, WATER + 50);
  g.fill();
  if (P.boat !== null) {
    // A boat door: an arch in the footing, dark water inside, a lamp far in, the bow of a punt moored in its mouth.
    const cx = P.boat;
    const w = 54;
    const top = WATER - 44;
    g.save();
    g.beginPath();
    g.moveTo(cx - w / 2, WATER + 50);
    g.lineTo(cx - w / 2, top + 16);
    g.quadraticCurveTo(cx - w / 2, top, cx, top);
    g.quadraticCurveTo(cx + w / 2, top, cx + w / 2, top + 16);
    g.lineTo(cx + w / 2, WATER + 50);
    g.closePath();
    g.fillStyle = vf(g, top, WATER, '#06070a', '#0c1018');
    g.fill();
    g.clip();
    glowIn(g, cx + 8, WATER - 18, 18);
    g.restore();
    // The arch's stones.
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI + (k / 6) * Math.PI;
      const px = cx + Math.cos(a) * (w / 2 + 4);
      const py = top + 16 + Math.sin(a) * 18;
      outlined(g, rgb([116, 116, 118], (hash(k, cx) - 0.5) * 20), () => g.ellipse(px, py, 5.5, 4, a + Math.PI / 2, 0, Math.PI * 2), 0.8);
    }
    // The punt's bow and its rope to a ring.
    g.fillStyle = '#2a1c12';
    g.beginPath();
    g.moveTo(cx - 20, WATER - 6);
    g.lineTo(cx + 14, WATER - 6);
    g.quadraticCurveTo(cx + 28, WATER - 10, cx + 30, WATER - 16);
    g.lineTo(cx + 24, WATER + 2);
    g.lineTo(cx - 20, WATER + 2);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,220,170,.18)';
    g.fillRect(cx - 20, WATER - 6, 36, 1.2);
    ln(g, '#8a7a5a', 1, cx + 28, WATER - 14, cx + w / 2 + 12, WATER - 30);
    g.strokeStyle = '#1a1b1f';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx + w / 2 + 12, WATER - 34, 4.5, 0, Math.PI * 2);
    g.stroke();
  }
}
function glowIn(g, x, y, rr) {
  const gr = g.createRadialGradient(x, y, 0, x, y, rr);
  gr.addColorStop(0, 'rgba(255,190,110,.55)');
  gr.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = gr;
  g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
}
// A storey's wall and frame, then its bays, then its balcony.
function storey(g, P, s, r, last) {
  const { look, x0, x1, cuts } = P;
  const W = look.wall;
  g.fillStyle = vf(g, s.y0, s.y1, rgb(W[0]), rgb(W[1]), rgb(W[2]));
  g.fillRect(x0, s.y0 - 2, x1 - x0, s.y1 - s.y0 + 4);
  if (look.k === 'boards') {
    // Boards with battens, each board its own tone.
    for (let x = x0 + 2; x < x1; x += 7 + hash(x, 9) * 3) {
      g.fillStyle = `rgba(0,0,0,${(0.18 + hash(x, 2) * 0.16).toFixed(2)})`;
      g.fillRect(x, s.y0, 1.1, s.y1 - s.y0);
    }
  } else if (look.k === 'white') {
    // The lower half in black boards (as a storehouse), the upper plaster; the join a moulded band.
    const mid = s.y0 + (s.y1 - s.y0) * 0.62;
    g.fillStyle = vf(g, mid, s.y1, '#2e241c', '#120c08');
    g.fillRect(x0, mid, x1 - x0, s.y1 - mid);
    for (let x = x0 + 3; x < x1; x += 8) {
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x, mid, 1, s.y1 - mid);
    }
    g.fillStyle = '#d8d2c0';
    g.fillRect(x0, mid - 3, x1 - x0, 3);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0, mid, x1 - x0, 1.5);
  } else {
    // Plaster: a few big soft stains, never a pattern.
    for (let k = 0; k < (x1 - x0) / 80; k++) ell(g, 'rgba(30,24,16,.07)', x0 + r() * (x1 - x0), s.y0 + r() * (s.y1 - s.y0), 20 + r() * 30, 10 + r() * 16);
  }
  const wy0 = s.y0 + 16;
  const wy1 = s.y1 - (s.balcony ? 30 : 22);
  if (wy1 - wy0 > 14) for (const b of s.bays) bay(g, b, wy0, wy1, look, r);
  // The frame: a beam under the eave, the tie beam at the sills, the posts.
  const F = look.frame;
  outlined(g, vf(g, s.y0, s.y0 + 7, F[0], F[2]), () => g.rect(x0 - 2, s.y0, x1 - x0 + 4, 7), 1.2);
  if (wy1 - wy0 > 14) outlined(g, vf(g, wy1 + 2, wy1 + 7, F[0], F[2]), () => g.rect(x0, wy1 + 2, x1 - x0, 5), 1);
  for (const [k, x] of cuts.entries()) {
    const pw = k === 0 || k === cuts.length - 1 ? 8 : 6;
    const px = k === 0 ? x : k === cuts.length - 1 ? x - pw : x - pw / 2;
    outlined(g, hf(g, px, px + pw, F[0], F[2]), () => g.rect(px, s.y0, pw, s.y1 - s.y0), 1.1);
    g.fillStyle = 'rgba(255,230,190,.1)';
    g.fillRect(px + 0.8, s.y0, 1, s.y1 - s.y0);
  }
  if (s.balcony) {
    // A narrow balcony: a floor on brackets, a rail and its balusters, pots, and laundry over it now and then.
    const fy = s.y1 - 22;
    outlined(g, vf(g, fy, fy + 5, F[0], F[2]), () => g.rect(x0 - 6, fy, x1 - x0 + 12, 5), 1.2);
    for (let x = x0 + 14; x < x1 - 6; x += 54) ln(g, F[2], 2.4, x, fy + 5, x + 8, fy + 14);
    outlined(g, F[1], () => g.rect(x0 - 4, fy - 18, x1 - x0 + 8, 3), 1);
    for (let x = x0; x <= x1; x += 9) {
      g.fillStyle = F[2];
      g.fillRect(x - 0.8, fy - 15, 1.6, 15);
    }
    if (s.laundry) {
      ln(g, '#7a6a4a', 1.2, x0 + 6, fy - 40, x1 - 6, fy - 40);
      for (let x = x0 + 14; x < x1 - 30; x += 34 + r() * 30) {
        const c = CLOTH[Math.floor(r() * CLOTH.length)];
        const cw = 14 + r() * 10;
        const ch = 18 + r() * 14;
        outlined(g, vf(g, fy - 40, fy - 40 + ch, c, rgbDark(c)), () => {
          g.moveTo(x, fy - 40);
          g.lineTo(x + cw, fy - 40);
          g.lineTo(x + cw - 1, fy - 40 + ch);
          g.quadraticCurveTo(x + cw / 2, fy - 38 + ch, x + 1, fy - 40 + ch);
          g.closePath();
        }, 0.9);
      }
    }
    for (const b of s.bays) if (b.pot) potAt(g, (b.a + b.b) / 2 + (hash(b.a) - 0.5) * 20, fy, r);
  } else if (!last) {
    for (const b of s.bays) {
      if (!b.pot || b.kind === 'amado' || b.kind === 'bars') continue;
      // A box of plants under the sill.
      const y = wy1 + 7;
      outlined(g, vf(g, y, y + 6, LAC[0], LAC[2]), () => g.rect(b.a + 3, y, b.b - b.a - 6, 6), 1);
      for (let k = 0; k < (b.b - b.a) / 6; k++) ell(g, hash(k, b.a) < 0.35 ? ['#e8503c', '#f292a8', '#f2c444', '#f6eedc'][k % 4] : k % 2 ? '#2e5a30' : '#3e6a3a', b.a + 6 + k * 6, y - 1 - hash(k, 3) * 3, 2.6, 2.2);
    }
  }
}
const rgbDark = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) * 0.5},${((n >> 8) & 255) * 0.5},${(n & 255) * 0.5})`;
};
function potAt(g, x, y, r) {
  outlined(g, vf(g, y - 10, y, '#6a5a4a', '#2a221a'), () => {
    g.moveTo(x - 6, y - 10);
    g.lineTo(x + 6, y - 10);
    g.lineTo(x + 4.4, y);
    g.lineTo(x - 4.4, y);
    g.closePath();
  }, 1.1);
  if (r() < 0.5) {
    ln(g, '#3a2a1a', 1.6, x, y - 10, x - 2, y - 18, x + 3, y - 24);
    for (const [dx, dy, s] of [[-5, -18, 6], [4, -24, 5], [0, -28, 4]]) ell(g, '#24402c', x + dx, y + dy, s, 2.6);
  } else for (let k = 0; k < 5; k++) ell(g, k % 2 ? '#2e5a30' : ['#e8503c', '#f2c444', '#f292a8'][k % 3], x - 5 + k * 2.6, y - 13 - (k % 2) * 2, 2.4, 2);
}
// A hanging sign on a bracket: a dark board, a gold mark, no writing.
function hangSign(g, x, y) {
  ln(g, LAC[2], 2.4, x, y, x + 22, y);
  ln(g, '#6a5a3a', 0.8, x + 6, y, x + 6, y + 6);
  ln(g, '#6a5a3a', 0.8, x + 18, y, x + 18, y + 6);
  outlined(g, vf(g, y + 6, y + 46, '#3a2a1e', '#160e08'), () => g.rect(x + 2, y + 6, 20, 40), 1.4);
  outlined(g, TRIM, () => g.arc(x + 12, y + 20, 5, 0, Math.PI * 2), 0.8);
  g.fillStyle = TRIM;
  g.fillRect(x + 11, y + 30, 2, 10);
}

// The front of a roof's house: deck beam, tiled skirt, storeys, footing. World numbers.
const frontSprite = (pl, i) =>
  sprite(`trf3_${pl.x}`, [pl.x - 30, pl.y - 4, pl.w + 60, WATER + 54 - pl.y], (g) => {
    const P = roofPlan(pl, i);
    const r = seeded(P.seed + 1);
    footing(g, P.x0 - 2, P.x1 + 2, P, P.seed + 2);
    // The sill beam on the footing.
    outlined(g, vf(g, BASE - 8, BASE - 1, P.look.frame[0], P.look.frame[2]), () => g.rect(P.x0 - 4, BASE - 8, P.x1 - P.x0 + 8, 7), 1.2);
    P.storeys.forEach((s, k) => storey(g, P, s, r, k === P.storeys.length - 1));
    // Pent eaves between storeys (each over the one under it), painted after so they lap the posts.
    P.storeys.forEach((s, k) => {
      if (k < P.storeys.length - 1) pent(g, P.x0 - 10, P.x1 + 10, s.y1 - 10, r);
    });
    if (P.sign !== null && P.storeys.length > 1) hangSign(g, P.sign, P.storeys[1].y0 + 8);
    // Under the skirt: its deep shade on the top storey.
    g.fillStyle = vf(g, P.eave, P.eave + 18, 'rgba(4,4,8,.55)', 'rgba(4,4,8,0)');
    g.fillRect(P.x0, P.eave, P.x1 - P.x0, 18);
    tiles(g, pl.x - 2, pl.x + pl.w + 2, pl.y + 6, P.eave, r, P.flareL ? 16 : 0, 16);
    // The deck's front beam along the top of the tiles.
    g.fillStyle = vf(g, pl.y - 1, pl.y + 7, '#5a5048', '#1e160f');
    g.fillRect(pl.x, pl.y - 1, pl.w, 8);
    g.fillStyle = 'rgba(255,236,206,.34)';
    g.fillRect(pl.x, pl.y - 1, pl.w, 1.4);
  });
// The end of a roof's house facing the screen's middle: the skirt's end in section, the side wall with a post and a small window a storey,
// the footing carried round, darker away from the moon.
const SIDE = 2 * DZ;
const endSprite = (pl, i, side) =>
  sprite(`tre3_${pl.x}${side}`, [0, pl.y - 2, SIDE, WATER + 50 - pl.y], (g) => {
    const P = roofPlan(pl, i);
    const r = seeded(P.seed + (side === 'R' ? 5 : 7));
    const W = P.look.wall;
    // Footing.
    g.fillStyle = '#1e2026';
    g.fillRect(0, BASE, SIDE, WATER + 50 - BASE);
    for (let y = BASE; y < WATER + 50; ) {
      const h = 10 + ((y - BASE) / 110) * 9 + r() * 6;
      for (let u = -r() * 10; u < SIDE; ) {
        const w = 8 + r() * 10;
        footStone(g, u, y, w, h, r(), clamp((y - BASE) / 80, 0, 1));
        u += w;
      }
      y += h;
    }
    g.fillStyle = vf(g, BASE - 2, BASE + 6, '#8a8a8c', '#4a4c52');
    g.fillRect(0, BASE - 2, SIDE, 7);
    // The side wall: always plaster on a side (boards only on the boarded houses), a post in the middle, a small window a storey.
    for (const s of P.storeys) {
      g.fillStyle = vf(g, s.y0, s.y1, rgb(W[1]), rgb(W[2]));
      g.fillRect(0, s.y0 - 2, SIDE, s.y1 - s.y0 + 4);
      if (P.look.k === 'boards') for (let u = 3; u < SIDE; u += 6) {
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(u, s.y0, 1, s.y1 - s.y0);
      }
      g.fillStyle = P.look.frame[1];
      g.fillRect(0, s.y0, SIDE, 5);
      g.fillRect(SIDE / 2 - 2, s.y0, 4, s.y1 - s.y0);
      if (s.y1 - s.y0 > 60) {
        const wy = s.y0 + 20;
        g.fillStyle = hash(s.y0, pl.x) < 0.5 ? 'rgba(240,170,90,.5)' : '#1a140e';
        g.fillRect(4, wy, 8, 22);
        g.fillStyle = P.look.frame[2];
        for (let u = 5; u < 12; u += 3) g.fillRect(u, wy, 1, 22);
      }
      // The pent eave's end: a wedge of tiles in section.
      quad(g, TILE[1], [[0, s.y1 - 12], [SIDE, s.y1 - 12], [SIDE, s.y1 - 4], [0, s.y1 - 2]]);
    }
    // The skirt's end: tiles in section under the barge board.
    quad(g, vf(g, pl.y + 4, P.eave, '#3a4250', TILE[2]), [[0, pl.y + 6], [SIDE, pl.y + 6], [SIDE, P.eave + 2], [0, P.eave + 2]]);
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let y = pl.y + 10; y < P.eave; y += 5) g.fillRect(0, y, SIDE, 1);
    g.fillStyle = vf(g, pl.y - 1, pl.y + 7, '#5a5048', '#1e160f');
    g.fillRect(0, pl.y - 1, SIDE, 8);
    // Darker toward the water, and turning into shade away from the moon.
    g.fillStyle = vf(g, BASE, WATER, 'rgba(10,14,30,0)', 'rgba(10,14,30,.4)');
    g.fillRect(0, BASE, SIDE, WATER - BASE);
    g.fillStyle = hf(g, 0, SIDE, `rgba(8,10,22,${side === 'R' ? 0.08 : 0.28})`, `rgba(8,10,22,${side === 'R' ? 0.36 : 0.56})`);
    g.fillRect(0, pl.y - 2, SIDE, WATER + 50 - pl.y);
  });
// A face that runs back from -DZ to DZ at x, laid in strips (town.js's way): u across the picture is depth.
function layEnd(g, c, vx, vy, X) {
  const [, y0, bw, bh] = c.box;
  const k = c.width / bw;
  const n = 10;
  g.save();
  g.beginPath();
  const q = [pr(vx, X, y0, -DZ, vy), pr(vx, X, y0, DZ, vy), pr(vx, X, y0 + bh, DZ, vy), pr(vx, X, y0 + bh, -DZ, vy)];
  q.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  for (let i = 0; i < n; i++) {
    const za = -DZ + (2 * DZ * i) / n;
    const zb = -DZ + (2 * DZ * (i + 1)) / n;
    const ft = pr(vx, X, y0, za, vy);
    const bt = pr(vx, X, y0, zb, vy);
    const fb = pr(vx, X, y0 + bh, za, vy);
    const u0 = ((za + DZ) / (2 * DZ)) * bw;
    const u1 = ((zb + DZ) / (2 * DZ)) * bw;
    g.save();
    g.transform((bt[0] - ft[0]) / (u1 - u0), (bt[1] - ft[1]) / (u1 - u0), 0, (fb[1] - ft[1]) / bh, ft[0], ft[1]);
    g.drawImage(c, u0 * k, 0, Math.min((u1 - u0 + 0.6) * k, c.width - u0 * k), c.height, 0, 0, u1 - u0 + 0.6, bh);
    g.restore();
  }
  g.restore();
}
// The drying deck: silver cedar boards along it, joints staggered, nail rows, a worn middle, the ridge's shade at the back.
const deckSprite = (pl) =>
  sprite(`trd3_${pl.x}`, [pl.x, 0, pl.w, 2 * DZ], (g) => {
    const D = 2 * DZ;
    const r = seeded(7700 + pl.x);
    g.fillStyle = '#1a1a1c';
    g.fillRect(pl.x, 0, pl.w, D);
    for (let v = 0.4; v < D; v += 5.3) {
      for (let x = pl.x - r() * 70; x < pl.x + pl.w; ) {
        const w = 50 + r() * 100;
        const t = (r() - 0.5) * 20 - (1 - v / D) * 12;
        g.fillStyle = rgb([118, 116, 110], t);
        g.fillRect(x + 0.5, v, w - 1, 4.4);
        g.fillStyle = rgb([150, 148, 140], t, 0.5);
        g.fillRect(x + 0.5, v, w - 1, 0.9);
        // Grain: a long darker streak now and then.
        if (r() < 0.5) {
          g.fillStyle = 'rgba(40,36,30,.25)';
          g.fillRect(x + w * r() * 0.5, v + 1.6 + r() * 1.6, w * (0.2 + r() * 0.4), 0.7);
        }
        g.fillStyle = 'rgba(20,18,16,.5)';
        g.fillRect(x + 2, v + 2, 1, 1);
        g.fillRect(x + w - 3, v + 2, 1, 1);
        x += w;
      }
    }
    // Leaves blown against the back, the ridge's shade, a worn middle, the lit nosing.
    for (let k = 0; k < pl.w / 30; k++) {
      g.fillStyle = r() < 0.6 ? 'rgba(170,110,50,.6)' : 'rgba(220,190,150,.5)';
      g.fillRect(pl.x + r() * pl.w, r() ** 2 * D * 0.5, 2.2, 1.1);
    }
    g.fillStyle = vf(g, 0, D, 'rgba(6,8,14,.55)', 'rgba(6,8,14,.06)', 'rgba(6,8,14,0)');
    g.fillRect(pl.x, 0, pl.w, D);
    g.fillStyle = 'rgba(230,228,220,.07)';
    g.fillRect(pl.x, D / 2 - 5, pl.w, 10);
    g.fillStyle = 'rgba(255,244,222,.5)';
    g.fillRect(pl.x, D - 1.6, pl.w, 1.6);
  });
// The ridge along the back: stacked flat tiles (three courses) on a plaster bed, round tiles on top, an end tile at each end.
const ridgeSprite = (pl) =>
  sprite(`trr3_${pl.x}`, [pl.x - 10, pl.y - 30, pl.w + 20, 32], (g) => {
    const x0 = pl.x + 4;
    const x1 = pl.x + pl.w - 4;
    const y = pl.y;
    g.fillStyle = '#c8c2b0';
    g.fillRect(x0, y - 4, x1 - x0, 4);
    for (const [k, yy] of [[0, -8], [1, -12], [2, -16]]) {
      g.fillStyle = rgb([56, 62, 74], -k * 4);
      g.fillRect(x0 + k * 2, y + yy, x1 - x0 - k * 4, 4.4);
      g.fillStyle = 'rgba(190,200,220,.28)';
      g.fillRect(x0 + k * 2, y + yy, x1 - x0 - k * 4, 0.9);
      g.fillStyle = 'rgba(0,0,0,.45)';
      for (let x = x0 + 9 + k * 4; x < x1 - 4; x += 12) g.fillRect(x, y + yy, 0.8, 4.4);
    }
    // The round cap.
    g.fillStyle = vf(g, y - 22, y - 16, '#5a6274', TILE[2]);
    g.beginPath();
    g.moveTo(x0 + 6, y - 16);
    g.quadraticCurveTo(x0 + 6, y - 22, x0 + 12, y - 22);
    g.lineTo(x1 - 12, y - 22);
    g.quadraticCurveTo(x1 - 6, y - 22, x1 - 6, y - 16);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(210,220,236,.36)';
    g.fillRect(x0 + 10, y - 22, x1 - x0 - 20, 1.2);
    // The end tiles: a squat block with a raised face, curling up.
    for (const [x, d] of [[x0 + 2, -1], [x1 - 2, 1]]) {
      outlined(g, vf(g, y - 28, y, '#4a5262', TILE[2]), () => {
        g.moveTo(x - d * 8, y);
        g.lineTo(x - d * 8, y - 20);
        g.quadraticCurveTo(x - d * 4, y - 28, x + d * 6, y - 27);
        g.lineTo(x + d * 4, y);
        g.closePath();
      }, 1.3);
      outlined(g, 'rgba(0,0,0,0)', () => g.arc(x - d * 1.5, y - 12, 3.4, 0, Math.PI * 2), 0.9);
    }
  });

// ---------- Things on the decks, at the back of each deck ----------
const DECK_KIT = ['laundry', 'buckets', 'tub', 'pines', 'shrine', 'skylight', 'futon', 'tiles', 'laundry', 'pines', 'chimney'];
function deckThings(pl, i, keep) {
  const r = seeded(4300 + pl.x);
  const out = [];
  const want = Math.max(1, Math.round(pl.w / 150));
  for (let k = 0, tries = 0; k < want && tries < 20; tries++) {
    const kind = DECK_KIT[(Math.floor(r() * DECK_KIT.length) + i) % DECK_KIT.length];
    const w = { laundry: 80, buckets: 34, tub: 30, pines: 40, shrine: 34, skylight: 46, futon: 60, tiles: 28, chimney: 16 }[kind];
    const x = pl.x + 26 + r() * (pl.w - 52 - w);
    if (keep.some(([a, b]) => x < b && x + w > a) || out.some((o) => x < o.x + o.w + 16 && x + w + 16 > o.x) || out.some((o) => o.kind === kind)) continue;
    out.push({ kind, x, w });
    k++;
  }
  return out;
}
const thingsSprite = (pl, i, keep) =>
  sprite(`trk_${pl.x}`, [pl.x, pl.y - 120, pl.w, 124], (g) => {
    const r = seeded(5300 + pl.x);
    const y = pl.y;
    for (const o of deckThings(pl, i, keep)) {
      const { x, w } = o;
      // Its shade on the boards.
      ell(g, 'rgba(0,0,0,.35)', x + w / 2, y - 1, w / 2 + 4, 3);
      if (o.kind === 'laundry') {
        for (const px of [x + 4, x + w - 4]) outlined(g, LAC[1], () => g.rect(px - 1.6, y - 62, 3.2, 62), 0.9);
        ln(g, '#9a8a5c', 2.4, x - 2, y - 60, x + w + 2, y - 60);
        for (let cx = x + 10; cx < x + w - 14; cx += 18 + r() * 8) {
          const c = CLOTH[Math.floor(r() * CLOTH.length)];
          const ch = 22 + r() * 16;
          const cw = 12 + r() * 8;
          outlined(g, vf(g, y - 60, y - 60 + ch, c, rgbDark(c)), () => {
            g.moveTo(cx, y - 60);
            g.lineTo(cx + cw, y - 60);
            g.lineTo(cx + cw + 1, y - 60 + ch);
            g.quadraticCurveTo(cx + cw / 2, y - 57 + ch, cx - 1, y - 60 + ch);
            g.closePath();
          }, 0.9);
          g.fillStyle = 'rgba(255,255,255,.1)';
          g.fillRect(cx + 1, y - 59, 1.4, ch - 2);
        }
      } else if (o.kind === 'buckets') {
        // Fire buckets in a pyramid on a little stand.
        outlined(g, LAC[1], () => g.rect(x, y - 6, w, 6), 1);
        for (const [dx, dy] of [[4, 0], [13, 0], [22, 0], [8.5, -9], [17.5, -9], [13, -18]]) outlined(g, vf(g, y - 16 + dy, y - 6 + dy, '#b04a32', '#6a2418'), () => g.roundRect(x + dx - 4, y - 15 + dy, 8.4, 9, 1.4), 0.9);
      } else if (o.kind === 'tub') {
        outlined(g, vf(g, y - 26, y, '#7a5a3a', '#3a2414'), () => g.roundRect(x, y - 26, w, 26, 3), 1.4);
        for (const yy of [y - 22, y - 8]) outlined(g, '#2a2a2e', () => g.rect(x - 1, yy, w + 2, 3), 0.8);
        g.fillStyle = 'rgba(160,190,220,.35)';
        g.fillRect(x + 3, y - 26, w - 6, 2);
      } else if (o.kind === 'pines') {
        potAt(g, x + 10, y, () => 0.2);
        potAt(g, x + 30, y, () => 0.8);
      } else if (o.kind === 'shrine') {
        // A small roof shrine on a stand: a box under a curved roof, a little gate in front, a sakaki sprig.
        outlined(g, LAC[1], () => g.rect(x + 6, y - 12, w - 12, 12), 1);
        outlined(g, vf(g, y - 34, y - 12, '#b8a888', '#6a5c44'), () => g.rect(x + 9, y - 32, w - 18, 20), 1.2);
        outlined(g, TILE[1], () => {
          g.moveTo(x + 2, y - 30);
          g.quadraticCurveTo(x + w / 2, y - 44, x + w - 2, y - 30);
          g.lineTo(x + w - 6, y - 32);
          g.quadraticCurveTo(x + w / 2, y - 40, x + 6, y - 32);
          g.closePath();
        }, 1.2);
        ln(g, '#b0402c', 1.6, x + w / 2 - 6, y, x + w / 2 - 6, y - 10, x + w / 2 + 6, y - 10, x + w / 2 + 6, y);
        ell(g, '#2e5a30', x + 4, y - 16, 3.6, 5);
      } else if (o.kind === 'skylight') {
        // A raised skylight frame, the room's light coming up through it.
        quad(g, vf(g, y - 16, y, '#3a3028', '#161008'), [[x, y], [x + 4, y - 14], [x + w - 4, y - 14], [x + w, y]]);
        g.fillStyle = 'rgba(255,200,120,.7)';
        g.fillRect(x + 7, y - 12, w - 14, 8);
        g.fillStyle = LAC[2];
        for (let px = x + 12; px < x + w - 8; px += 8) g.fillRect(px, y - 12, 1.2, 8);
      } else if (o.kind === 'futon') {
        ln(g, LAC[1], 2.4, x, y, x, y - 28, x + w, y - 28, x + w, y);
        const c = CLOTH[Math.floor(r() * CLOTH.length)];
        outlined(g, vf(g, y - 30, y - 6, c, rgbDark(c)), () => {
          g.moveTo(x + 4, y - 26);
          g.quadraticCurveTo(x + w / 2, y - 34, x + w - 4, y - 26);
          g.lineTo(x + w - 3, y - 8);
          g.quadraticCurveTo(x + w / 2, y - 4, x + 3, y - 8);
          g.closePath();
        }, 1);
        for (let px = x + 10; px < x + w - 6; px += 10) ell(g, 'rgba(255,255,255,.18)', px, y - 18, 2, 1.2);
      } else if (o.kind === 'tiles') {
        for (let k = 0; k < 4; k++) outlined(g, vf(g, y - 6 - k * 5, y - k * 5, '#5a6274', TILE[2]), () => g.roundRect(x + k * 1.5, y - 5 - k * 5, w - k * 3, 5, 2), 0.8);
      } else if (o.kind === 'chimney') {
        outlined(g, vf(g, y - 40, y, '#6a5a4a', '#2a201a'), () => g.rect(x + 3, y - 38, 10, 38), 1.2);
        outlined(g, TILE[1], () => g.rect(x, y - 42, 16, 5), 1);
      }
    }
  });

// ---------- The lanes between houses ----------
// Where a gap runs between two roofs: the canal going back between their footings to the next row, its far walls dim, a door lit, a little
// arched bridge over it. On a plane behind the houses' ends.
const LANE_Z = DZ + 46;
const laneSprite = (a, b, top) =>
  sprite(`tln_${a}`, [a - 40, top - 40, b - a + 80, WATER + 60 - top], (g) => {
    const r = seeded(6100 + a);
    const w = b - a;
    // The far row: its roofs a low ragged line of eaves (never a ruled top), its walls in shade under them.
    g.fillStyle = vf(g, top - 40, WATER, '#0e1626', '#070b14');
    g.beginPath();
    g.moveTo(a - 40, WATER + 60);
    for (let x = a - 40; x <= b + 40; ) {
      const rw = 30 + r() * 40;
      const ry = top - 20 + r() * 34;
      g.lineTo(x, ry + 6);
      g.quadraticCurveTo(x + 4, ry, x + 10, ry - 2);
      g.lineTo(x + rw - 10, ry - 2);
      g.quadraticCurveTo(x + rw - 4, ry, x + rw, ry + 6);
      x += rw;
    }
    g.lineTo(b + 40, WATER + 60);
    g.closePath();
    g.fill();
    for (let x = a - 30; x < b + 30; x += 40 + r() * 30) {
      const hh = 30 + r() * 80;
      g.fillStyle = 'rgba(255,255,255,.025)';
      g.fillRect(x, top + 20 + r() * 40, 3, hh);
    }
    // A lit door low down, its light on the water.
    const dx = a + w * (0.3 + r() * 0.4);
    g.fillStyle = 'rgba(255,190,110,.55)';
    g.fillRect(dx - 7, WATER - 46, 14, 26);
    g.fillStyle = 'rgba(40,26,12,.8)';
    g.fillRect(dx - 1, WATER - 46, 2, 26);
    glowIn(g, dx, WATER - 32, 34);
    // A small window or two higher up.
    for (let k = 0; k < 2; k++) if (r() < 0.7) {
      const wx = a + 10 + r() * (w - 20);
      const wy = top + 20 + r() * (WATER - top - 110);
      g.fillStyle = 'rgba(255,200,130,.32)';
      g.fillRect(wx - 5, wy, 10, 12);
    }
    // The canal between the footings: dark water with the door's light broken on it.
    g.fillStyle = '#060a12';
    g.fillRect(a - 40, WATER - 14, w + 80, 74);
    for (let k = 0; k < 6; k++) {
      g.fillStyle = `rgba(255,190,110,${(0.32 - k * 0.04).toFixed(2)})`;
      g.fillRect(dx - 6 + (hash(k, a) - 0.5) * 6, WATER - 10 + k * 6, 12 - k, 1.4);
    }
    // The little bridge over it, far back: an arch, a deck, a rail.
    const by = WATER - 34 - r() * 20;
    g.strokeStyle = '#1a140e';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(a - 30, by + 16);
    g.quadraticCurveTo(a + w / 2, by - 6, b + 30, by + 16);
    g.stroke();
    g.fillStyle = '#140e0a';
    g.fillRect(a - 30, by - 2, w + 60, 4);
    for (let x = a - 26; x < b + 28; x += 12) g.fillRect(x, by - 12, 1.6, 10);
    g.fillRect(a - 30, by - 13, w + 60, 2);
    // Deeper is darker.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vf(g, top - 40, WATER + 60, 'rgba(4,6,12,.3)', 'rgba(4,6,12,0)', 'rgba(4,6,12,.4)');
    g.fillRect(a - 40, top - 40, w + 80, WATER + 100 - top);
    g.globalCompositeOperation = 'source-over';
  });

// ---------- The fire tower, the drying deck and the firewall (campaign.js FIRE) ----------
// The tower: four legs braced in X's, three landings, a ladder up its front corner, a little roof on top with the alarm bell under it.
const towerFrame = (F, z) =>
  sprite(`tfire${z}`, [F.x - 20, -20, F.w + 40, 330], (g) => {
    const x0 = F.x + 2;
    const x1 = F.x + F.w - 2;
    const foot = 300;
    const top = F.lands.at(-1);
    const back = z > 0;
    const wood = back ? ['#3a2c20', '#1a120c'] : ['#5a4430', '#24180e'];
    // Legs, splayed a little toward the foot.
    for (const [a, b] of [[x0, x0 - 6], [x1, x1 + 6]]) {
      g.fillStyle = hf(g, Math.min(a, b) - 3, Math.max(a, b) + 3, wood[0], wood[1]);
      g.beginPath();
      g.moveTo(a - 3, top - 70);
      g.lineTo(a + 3, top - 70);
      g.lineTo(b + 3.4, foot);
      g.lineTo(b - 3.4, foot);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.stroke();
    }
    // X braces between the landings.
    const ys = [foot, ...F.lands];
    for (let k = 0; k < ys.length - 1; k++) {
      const ya = ys[k];
      const yb = ys[k + 1];
      ln(g, wood[1], 2.6, x0 + 2, ya - 4, x1 - 2, yb + 6);
      ln(g, wood[1], 2.6, x1 - 2, ya - 4, x0 + 2, yb + 6);
      ln(g, 'rgba(255,230,190,.08)', 0.8, x0 + 2, ya - 5, x1 - 2, yb + 5);
    }
    // The top's rail and the roof posts.
    if (!back) {
      for (const x of [x0 + 2, x1 - 2]) ln(g, wood[1], 3, x, top, x, top - 70);
      outlined(g, LAC[1], () => g.rect(x0 - 2, top - 22, x1 - x0 + 4, 3), 1);
    }
  });
const towerRoof = (F) =>
  sprite('tfireroof', [F.x - 30, F.lands.at(-1) - 110, F.w + 60, 50], (g) => {
    const x0 = F.x;
    const x1 = F.x + F.w;
    const y = F.lands.at(-1) - 70;
    // A hipped roof, tiles and a finial.
    outlined(g, vf(g, y - 30, y + 4, '#4a5262', TILE[2]), () => {
      g.moveTo(x0 - 18, y + 4);
      g.quadraticCurveTo(x0 + 4, y + 2, (x0 + x1) / 2 - 6, y - 28);
      g.lineTo((x0 + x1) / 2 + 6, y - 28);
      g.quadraticCurveTo(x1 - 4, y + 2, x1 + 18, y + 4);
      g.lineTo(x1 + 12, y + 8);
      g.lineTo(x0 - 12, y + 8);
      g.closePath();
    }, 1.6);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = x0 - 8; x < x1 + 10; x += 6) g.fillRect(x, y - 10 + Math.abs(x - (x0 + x1) / 2) * 0.5, 1, 14);
    outlined(g, TRIM, () => g.rect((x0 + x1) / 2 - 1.5, y - 40, 3, 13), 0.8);
    outlined(g, TRIM, () => g.arc((x0 + x1) / 2, y - 41, 3, 0, Math.PI * 2), 0.8);
  });
const bellSprite = () =>
  sprite('tfirebell', [-14, -6, 28, 34], (g) => {
    ln(g, '#2a2420', 1.4, 0, -6, 0, 0);
    outlined(g, vf(g, 0, 24, '#c09a52', '#6a4a20', '#3a2410'), () => {
      g.moveTo(-6, 2);
      g.quadraticCurveTo(-7, 0, -4, -0.5);
      g.lineTo(4, -0.5);
      g.quadraticCurveTo(7, 0, 6, 2);
      g.lineTo(9, 22);
      g.quadraticCurveTo(0, 25, -9, 22);
      g.closePath();
    }, 1.4);
    for (const y of [8, 15]) ln(g, 'rgba(40,24,8,.6)', 1, -7.5 + y * 0.08, y, 7.5 - y * 0.08, y);
    ell(g, 'rgba(255,230,170,.35)', -3.6, 10, 1.4, 6);
  });
const plankSprite = (key, x, w) =>
  sprite(key, [x, 0, w, 2 * DZ], (g) => {
    const D = 2 * DZ;
    g.fillStyle = '#20160e';
    g.fillRect(x, 0, w, D);
    for (let v = 0; v < D; v += 5.4) {
      g.fillStyle = rgb([104, 84, 62], (hash(v, x) - 0.5) * 18 - (1 - v / D) * 14);
      g.fillRect(x + 0.4, v + 0.5, w - 0.8, 4.4);
    }
    g.fillStyle = vf(g, 0, D, 'rgba(6,6,10,.4)', 'rgba(6,6,10,0)');
    g.fillRect(x, 0, w, D);
    g.fillStyle = 'rgba(255,236,206,.42)';
    g.fillRect(x, D - 1.4, w, 1.4);
  });
// The drying deck on its posts: posts front and back down to the roof, braces, a beam, a rail at the back, bamboo poles with washing.
const hoshiPosts = (H, z) =>
  sprite(`thoshi${z}`, [H.x - 10, H.y - 4, H.w + 20, 306 - H.y], (g) => {
    const back = z > 0;
    const c = back ? ['#3a2c20', '#18100a'] : ['#5a4430', '#24180e'];
    for (let x = H.x + 6; x < H.x + H.w; x += (H.w - 12) / 3) {
      outlined(g, hf(g, x - 3, x + 3, c[0], c[1]), () => g.rect(x - 3, H.y, 6, 300 - H.y), 1);
    }
    const mid = (H.y + 300) / 2;
    for (let x = H.x + 6; x < H.x + H.w - 20; x += (H.w - 12) / 3) ln(g, c[1], 2.4, x, mid + 40, x + (H.w - 12) / 3, mid - 30);
    outlined(g, vf(g, H.y, H.y + 9, c[0], c[1]), () => g.rect(H.x - 4, H.y, H.w + 8, 9), 1.2);
    if (!back) {
      g.fillStyle = 'rgba(255,236,206,.3)';
      g.fillRect(H.x - 4, H.y, H.w + 8, 1.2);
    }
  });
const hoshiRail = (H) =>
  sprite('thoshirail', [H.x - 8, H.y - 80, H.w + 16, 84], (g) => {
    for (let x = H.x; x <= H.x + H.w; x += H.w / 4) outlined(g, LAC[1], () => g.rect(x - 1.5, H.y - 30, 3, 30), 0.8);
    outlined(g, LAC[0], () => g.rect(H.x - 4, H.y - 31, H.w + 8, 3), 0.9);
    // Bamboo poles on forked stands, the washing on them.
    for (const x of [H.x + 20, H.x + H.w - 20]) ln(g, '#5a4a30', 2, x, H.y, x - 6, H.y - 72, x, H.y, x + 6, H.y - 72);
    ln(g, '#a8a060', 2.6, H.x + 6, H.y - 70, H.x + H.w - 6, H.y - 70);
    g.fillStyle = 'rgba(255,255,220,.25)';
    for (let x = H.x + 20; x < H.x + H.w - 10; x += 28) g.fillRect(x, H.y - 71, 2, 2.4);
    const r = seeded(331);
    // A kimono hung on its pole through the sleeves, then cloths.
    const kx = H.x + 46;
    outlined(g, vf(g, H.y - 70, H.y - 20, '#3d5d86', '#1a2a40'), () => {
      g.moveTo(kx - 30, H.y - 70);
      g.lineTo(kx + 30, H.y - 70);
      g.lineTo(kx + 28, H.y - 52);
      g.lineTo(kx + 16, H.y - 52);
      g.lineTo(kx + 15, H.y - 18);
      g.lineTo(kx - 15, H.y - 18);
      g.lineTo(kx - 16, H.y - 52);
      g.lineTo(kx - 28, H.y - 52);
      g.closePath();
    }, 1.1);
    ln(g, '#e6dfcc', 1.6, kx - 6, H.y - 70, kx + 2, H.y - 44);
    ln(g, '#d8a83c', 3, kx - 15, H.y - 38, kx + 15, H.y - 38);
    for (let x = kx + 44; x < H.x + H.w - 30; x += 26 + r() * 10) {
      const col = CLOTH[Math.floor(r() * CLOTH.length)];
      const ch = 20 + r() * 14;
      outlined(g, vf(g, H.y - 70, H.y - 70 + ch, col, rgbDark(col)), () => g.rect(x, H.y - 70, 14 + r() * 6, ch), 0.9);
    }
  });
// The firewall at the fire roof's end: a white plaster wall on a black-boarded foot, its tiled cap, standing the deck's depth.
const wallFront = (F) =>
  sprite('tfirewall', [F.wall - 12, F.top - 18, 54, 302 - F.top + 18], (g) => {
    const x0 = F.wall;
    const x1 = F.wall + 30;
    g.fillStyle = vf(g, F.top, 300, '#d8d2c0', '#a8a290', '#6a6658');
    g.fillRect(x0, F.top, 30, 300 - F.top);
    // Its foot in black boards, a moulded band over them.
    g.fillStyle = vf(g, 230, 300, '#2e241c', '#120c08');
    g.fillRect(x0, 230, 30, 70);
    for (let x = x0 + 4; x < x1; x += 6) {
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x, 230, 1, 70);
    }
    g.fillStyle = '#e6e0ce';
    g.fillRect(x0, 226, 30, 4);
    // Old plaster: a few soft stains and a crack.
    ell(g, 'rgba(40,34,24,.1)', x0 + 12, 130, 10, 30);
    ln(g, 'rgba(40,34,24,.4)', 0.8, x0 + 20, 90, x0 + 17, 112, x0 + 21, 128);
    // Its frame showing through the plaster: two tie beams and their bolts, so it reads as a wall, not a post.
    for (const y of [F.top + 58, F.top + 128]) {
      outlined(g, vf(g, y, y + 7, LAC[0], LAC[2]), () => g.rect(x0, y, 30, 7), 1);
      for (const bx of [x0 + 8, x0 + 22]) ell(g, '#8a7a5a', bx, y + 3.5, 1.4, 1.4);
    }
    // A crest in the middle, the clan's, faded.
    outlined(g, 'rgba(0,0,0,0)', () => g.arc(x0 + 15, F.top + 96, 8, 0, Math.PI * 2), 1.2);
    ell(g, 'rgba(60,40,30,.35)', x0 + 15, F.top + 96, 5, 5);
    // The edges' timber, the cap's shade.
    for (const x of [x0, x1 - 4]) {
      g.fillStyle = LAC[1];
      g.fillRect(x, F.top, 4, 300 - F.top);
    }
    g.fillStyle = vf(g, F.top, F.top + 14, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)');
    g.fillRect(x0, F.top, 30, 14);
    // The cap: a little tiled roof over the wall, flared both ways.
    tiles(g, x0 - 2, x1 + 2, F.top - 12, F.top, seeded(77), 8, 8);
  });

// ---------- Drawing: called by town.js ----------
let ROOFS = null;
let lit = false;
// Every roof, in order, with its neighbours (a roof's left edge against the storehouse gets no flare: its eave dies into the wall).
function roofsOf(road) {
  if (ROOFS && ROOFS.src === road.platforms) return ROOFS;
  const list = road.platforms.filter((p) => p.roof).sort((a, b) => a.x - b.x);
  const kura = road.town.houses.find((h) => h.kind === 'kura');
  for (const pl of list) if (kura && Math.abs(kura.x + kura.w - pl.x) < 8) pl.noFlareL = true;
  // Where nothing on the deck may stand: flags, the throwing star's post, the umbrella, the fire tower and its deck.
  const keep = [
    ...road.checks.map((c) => [c.x - 70, c.x + 70]),
    ...road.props.filter((p) => p.k === 'post').map((p) => [p.x - 50, p.x + 50]),
    ...road.teases.filter((e) => e.at).map((e) => [e.at.x - 60, e.at.x + 60]),
    ...(road.fire ? [[road.fire.x - 30, road.fire.x + road.fire.w + 30], [road.fire.hoshi.x - 10, road.fire.hoshi.x + road.fire.hoshi.w + 10], [road.fire.wall - 30, road.fire.wall + 40]] : []),
  ];
  ROOFS = { src: road.platforms, list, keep, index: new Map(list.map((p, i) => [p, i])) };
  return ROOFS;
}
// The lights the roofs throw, given once to the town's one light map.
function lightRoofs(road) {
  if (lit) return;
  lit = true;
  const R = roofsOf(road);
  R.list.forEach((pl, i) => {
    for (const w of windowsOf(pl, i)) addTownLight({ x: w.x + w.w / 2, y: w.y + w.h / 2, r: Math.max(26, w.w * 0.7), ry: 30, color: '255,196,120', k: 0.55 });
    const P = roofPlan(pl, i);
    if (P.boat !== null) addTownLight({ x: P.boat, y: WATER - 24, r: 40, color: '255,180,100', k: 0.5 });
    // Under each skirt the top storey sits in its eave's shade.
    addTownShade({ x0: pl.x, y0: P.eave, x1: pl.x + pl.w, y1: P.eave + 26, k: 0.35 });
  });
  // The lanes are dark, but for their doors.
  for (let i = 1; i < R.list.length; i++) {
    const a = R.list[i - 1].x + R.list[i - 1].w;
    const b = R.list[i].x;
    addTownShade({ x0: a + 8, y0: Math.max(R.list[i - 1].y, R.list[i].y) + 40, x1: b - 8, y1: WATER, k: 0.4 });
  }
  if (road.fire) addTownLight({ x: road.fire.bell[0], y: road.fire.bell[1] + 10, r: 60, color: '255,210,150', k: 0.25 });
  lightStair(road);
}
// The lanes behind every gap, under everything else on the roofs.
export function drawRoofLanes(g, road, view, vx) {
  const R = roofsOf(road);
  lightRoofs(road);
  for (let i = 1; i < R.list.length; i++) {
    const A = R.list[i - 1];
    const B = R.list[i];
    const a = A.x + A.w;
    const b = B.x;
    if (b + 60 < view.l || a - 60 > view.l + view.w) continue;
    // The far row stays under the lower of the two decks: it never shows over a roof as a block.
    const top = Math.max(A.y, B.y) + 50;
    onPlane(g, vx, LANE_Z, () => stamp(g, laneSprite(a, b, top)), Math.max(A.y, B.y) - OVER);
  }
}
// A roof: its ends facing the middle, its front, its deck, its ridge, the things on its deck. Then, on the fire roof, the firewall,
// the tower and the drying deck.
export function drawRoofHouse(g, road, pl, vx, now) {
  const R = roofsOf(road);
  const i = R.index.get(pl) ?? 0;
  const vy = pl.y - OVER;
  for (const side of ['L', 'R']) {
    const X = side === 'R' ? pl.x + pl.w : pl.x;
    if (side === 'R' ? vx <= X : vx >= X) continue;
    if (side === 'L' && pl.noFlareL) continue;
    layEnd(g, endSprite(pl, i, side), vx, vy, X);
  }
  onPlane(g, vx, -DZ, () => stamp(g, frontSprite(pl, i)), vy);
  drawWindowsLive(g, pl, i, vx, vy, now);
  drawTop(g, vx, deckSprite(pl), pl.y, 8, vy);
  onPlane(g, vx, DZ - 2, () => stamp(g, ridgeSprite(pl)), vy);
  onPlane(g, vx, DZ - 6, () => stamp(g, thingsSprite(pl, i, R.keep)), vy);
  if (pl.fire && road.fire) drawFire(g, road.fire, vx, vy, now);
}
// Windows that go out and come on: two a house, each on its own slow clock.
function drawWindowsLive(g, pl, i, vx, vy, now) {
  const ws = windowsOf(pl, i);
  if (!ws.length) return;
  onPlane(g, vx, -DZ, () => {
    for (let k = 0; k < 2; k++) {
      const w = ws[Math.floor(hash(pl.x, k + 1) * ws.length)];
      const period = 9000 + hash(pl.x, k + 7) * 9000;
      const u = ((now + hash(pl.x, k + 3) * period) % period) / period;
      // Out for a stretch, then on again; a short fade each way.
      const off = u < 0.3 ? clamp(u / 0.02, 0, 1) * clamp((0.3 - u) / 0.02, 0, 1) : 0;
      if (off <= 0) continue;
      g.globalAlpha = off * 0.85;
      g.fillStyle = '#2a2218';
      g.fillRect(w.x, w.y, w.w, w.h);
      g.globalAlpha = 1;
    }
  }, vy);
}
function drawFire(g, F, vx, vy, now) {
  // The firewall: its side toward the middle, then its front, then the top of its cap.
  const X0 = F.wall;
  const X1 = F.wall + 30;
  const sideX = vx < X0 ? X0 : vx > X1 ? X1 : null;
  if (sideX !== null) {
    const q = [pr(vx, sideX, F.top, -DZ, vy), pr(vx, sideX, F.top, DZ, vy), pr(vx, sideX, 300, DZ, vy), pr(vx, sideX, 300, -DZ, vy)];
    quad(g, sideX === X0 ? '#8a8474' : '#a8a292', q);
    const q2 = [pr(vx, sideX, 230, -DZ, vy), pr(vx, sideX, 230, DZ, vy), pr(vx, sideX, 300, DZ, vy), pr(vx, sideX, 300, -DZ, vy)];
    quad(g, '#1a120c', q2);
    g.fillStyle = 'rgba(8,10,22,.3)';
    quad(g, 'rgba(8,10,22,.25)', q);
  }
  const capTop = [pr(vx, X0 - 6, F.top - 10, -DZ - 3, vy), pr(vx, X1 + 6, F.top - 10, -DZ - 3, vy), pr(vx, X1 + 6, F.top - 10, DZ + 3, vy), pr(vx, X0 - 6, F.top - 10, DZ + 3, vy)];
  quad(g, '#3e4656', capTop);
  onPlane(g, vx, -DZ, () => stamp(g, wallFront(F)), vy);
  // The tower: back frame, landings, front frame, roof, bell.
  onPlane(g, vx, DZ - 3, () => stamp(g, towerFrame(F, 1)), vy);
  const H = F.hoshi;
  onPlane(g, vx, DZ - 4, () => stamp(g, hoshiPosts(H, 1)), vy);
  onPlane(g, vx, DZ - 2, () => stamp(g, hoshiRail(H)), H.y - OVER);
  for (const y of F.lands) drawTop(g, vx, plankSprite('tfireplank', F.x - 4, F.w + 8), y, 6, y - OVER);
  drawTop(g, vx, plankSprite('thoshiplank', H.x, H.w), H.y, 8, H.y - OVER);
  onPlane(g, vx, -DZ + 3, () => stamp(g, towerFrame(F, -1)), vy);
  onPlane(g, vx, -DZ + 4, () => stamp(g, hoshiPosts(H, -1)), vy);
  // The ladder up the front-left leg: rails and rungs from the roof to the top landing.
  onPlane(g, vx, -DZ + 1, () => {
    const x = F.x + 8;
    ln(g, '#3a2a1a', 2, x, 300, x, F.lands.at(-1));
    ln(g, '#3a2a1a', 2, x + 12, 300, x + 12, F.lands.at(-1));
    for (let y = 296; y > F.lands.at(-1); y -= 12) ln(g, '#5a4430', 1.6, x, y, x + 12, y);
  }, vy);
  onPlane(g, vx, 0, () => {
    stamp(g, towerRoof(F));
    // The bell swings a little in the wind, more when it's struck (town.js passes no state: it always breathes).
    g.save();
    g.translate(F.bell[0], F.bell[1] - 6);
    g.rotate(Math.sin(now * 0.0021) * 0.05);
    stamp(g, bellSprite());
    g.restore();
  }, vy);
}

// ---------- Life on the roofs: pigeons on the ridges, a cat ----------
const FLOCKS = [[9060, 4], [10230, 3], [12160, 5], [10700, 3]];
const flocks = FLOCKS.map(([x, n]) => ({ x, n, up: 0 }));
const CAT = { x: 9420, dir: 1, run: 0, gone: 0 };
function birdShape(g, x, y, flap, s = 1) {
  g.fillStyle = '#1a1c22';
  g.beginPath();
  g.ellipse(x, y, 4.6 * s, 3 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(x + 4 * s, y - 2.4 * s, 2.2 * s, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#5a6070';
  g.fillRect(x - 2 * s, y - 1.6 * s, 3.4 * s, 1 * s);
  if (flap !== null) {
    g.fillStyle = '#2a2c34';
    g.beginPath();
    g.moveTo(x - 2, y - 1);
    g.lineTo(x - 9 * s, y - 1 - flap * 8 * s);
    g.lineTo(x + 2, y - 2);
    g.closePath();
    g.fill();
  }
}
export function drawRoofLife(g, road, view, vx, youX, youY, now) {
  const R = roofsOf(road);
  for (const fl of flocks) {
    const pl = R.list.find((p) => fl.x >= p.x && fl.x < p.x + p.w);
    if (!pl || fl.x < view.l - 100 || fl.x > view.l + view.w + 100) continue;
    if (!fl.up && Math.abs(youX - fl.x) < 170 && Math.abs(youY - pl.y) < 120) fl.up = now;
    const ridge = pl.y - 22;
    onPlane(g, vx, DZ - 2, () => {
      for (let k = 0; k < fl.n; k++) {
        const bx = fl.x + k * 13 - fl.n * 6;
        if (!fl.up) birdShape(g, bx, ridge - 2 + Math.sin(now * 0.004 + k) * 0.6, null, 0.9);
        else {
          const t = (now - fl.up) / 1000;
          if (t > 4) continue;
          const dir = youX < fl.x ? 1 : -1;
          birdShape(g, bx + dir * t * (90 + k * 20), ridge - t * (70 + k * 14) - t * t * 10, Math.sin(now * 0.04 + k), 0.9);
        }
      }
    }, pl.y - OVER);
  }
  // The cat on the second roof's ridge: sits, sees you, runs off the far end and is gone.
  const cp = R.list.find((p) => CAT.x >= p.x - 200 && CAT.x < p.x + p.w + 200);
  if (cp && !CAT.gone && CAT.x > view.l - 60 && CAT.x < view.l + view.w + 60) {
    if (!CAT.run && Math.abs(youX - CAT.x) < 220 && Math.abs(youY - cp.y) < 100) {
      CAT.run = now;
      CAT.dir = youX < CAT.x ? 1 : -1;
    }
    const t = CAT.run ? (now - CAT.run) / 1000 : 0;
    const x = CAT.x + CAT.dir * t * 260;
    if (CAT.run && (x < cp.x - 10 || x > cp.x + cp.w + 10)) CAT.gone = 1;
    onPlane(g, vx, DZ - 3, () => {
      const y = cp.y - 22;
      g.fillStyle = '#16120e';
      if (!CAT.run) {
        ell(g, '#16120e', x, y - 7, 7, 8);
        ell(g, '#16120e', x + 3, y - 17, 5, 4.6);
        quad(g, '#16120e', [[x, y - 21], [x + 1.5, y - 26], [x + 3.5, y - 21]]);
        quad(g, '#16120e', [[x + 4, y - 21], [x + 6, y - 26], [x + 7.5, y - 20]]);
        ln(g, '#16120e', 2, x - 6, y - 2, x - 12, y - 4 + Math.sin(now * 0.003) * 2, x - 10, y - 12);
        ell(g, '#d8c060', x + 5.5, y - 17.5, 0.9, 0.7);
      } else {
        const ph = Math.sin(now * 0.03);
        ell(g, '#16120e', x, y - 8, 11, 4.4);
        ell(g, '#16120e', x + CAT.dir * 10, y - 11, 4.6, 4);
        ln(g, '#16120e', 2, x - CAT.dir * 10, y - 9, x - CAT.dir * 18, y - 14 - ph * 3);
        for (const d of [-6, 6]) ln(g, '#16120e', 2, x + d, y - 6, x + d + ph * 3 * Math.sign(d), y);
      }
    }, cp.y - OVER);
  }
}
// A new run of the road: the birds back on their ridges, the cat home.
export function resetRoofs() {
  for (const fl of flocks) fl.up = 0;
  Object.assign(CAT, { x: 9420, run: 0, gone: 0 });
  for (const s of STAIR_LAMPS) s.on = 0;
  FOX.run = 0;
  MAE_GATE.at = 0;
}

// ---------- The far sky over the roofs ----------
// Two ranges of hills far off (the farther paler in the haze), the castle on its hill with a few lit windows, a watchtower, a hill village's
// lights; thin cloud lying across the sky, one band across the moon. They hardly move as you walk (most of the way to the sky).
const FAR_P = 0.88;
const FAR_W = 2600;
const rangeSprite = (k) =>
  sprite(`tfar${k}`, [0, -40, FAR_W, 420], (g) => {
    const r = seeded(800 + k * 17);
    const base = 380;
    // Quiet: a step over the sky's own navy, the nearer range a little lighter.
    const col = k ? ['#172238', '#111829'] : ['#1d2a44', '#162036'];
    g.fillStyle = vf(g, 40, base, col[0], col[1]);
    g.beginPath();
    g.moveTo(0, base);
    let y = 240 + k * 40;
    for (let x = 0; x <= FAR_W; x += 30) {
      y = clamp(y + (r() - 0.5) * 30 + Math.sin(x / (240 + k * 90)) * 6, 150 + k * 60, 300 + k * 30);
      g.lineTo(x, y);
    }
    g.lineTo(FAR_W, base);
    g.closePath();
    g.fill();
    // The moon's side of each rise faintly lit; a haze along the foot.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vf(g, 200, base, 'rgba(150,170,210,0)', `rgba(150,170,210,${k ? 0.08 : 0.14})`, 'rgba(150,170,210,0)');
    g.fillRect(0, 200, FAR_W, base - 200);
    g.globalCompositeOperation = 'source-over';
    if (k) {
      // The castle on its hill: a stone base, three tiers, white walls, dark roofs, a few windows lit.
      const cx = 820;
      const by = 232;
      g.fillStyle = '#18223a';
      // Its hill runs down into the range under it: no bottom edge in the sky.
      g.fillStyle = vf(g, by - 6, base, '#18223a', col[1]);
      g.beginPath();
      g.moveTo(cx - 220, base);
      g.quadraticCurveTo(cx - 150, by + 50, cx - 40, by);
      g.quadraticCurveTo(cx, by - 8, cx + 50, by - 2);
      g.quadraticCurveTo(cx + 170, by + 50, cx + 240, base);
      g.closePath();
      g.fill();
      for (const [w, h, y0] of [[74, 22, by - 26], [56, 18, by - 46], [40, 16, by - 64]]) {
        g.fillStyle = '#2a3654';
        g.fillRect(cx - w / 2, y0, w, h);
        g.fillStyle = '#0e1424';
        g.beginPath();
        g.moveTo(cx - w / 2 - 10, y0 + 2);
        g.quadraticCurveTo(cx, y0 - 12, cx + w / 2 + 10, y0 + 2);
        g.lineTo(cx + w / 2 + 4, y0 + 5);
        g.lineTo(cx - w / 2 - 4, y0 + 5);
        g.closePath();
        g.fill();
        for (let x = cx - w / 2 + 6; x < cx + w / 2 - 4; x += 9) if (hash(x, y0) < 0.35) {
          g.fillStyle = 'rgba(255,200,130,.6)';
          g.fillRect(x, y0 + h * 0.45, 3, 4);
        }
      }
      // A watchtower on the next rise, a lamp in it.
      const tx = 1880;
      g.fillStyle = '#121a2e';
      g.fillRect(tx - 5, 210, 3, 46);
      g.fillRect(tx + 6, 210, 3, 46);
      g.fillRect(tx - 9, 200, 22, 10);
      g.beginPath();
      g.moveTo(tx - 13, 202);
      g.lineTo(tx + 2, 186);
      g.lineTo(tx + 17, 202);
      g.fill();
      g.fillStyle = 'rgba(255,190,110,.7)';
      g.fillRect(tx, 203, 3, 4);
      // A village on the far slope: warm specks, in loose clusters.
      for (let k2 = 0; k2 < 26; k2++) {
        const vx = 1300 + r() * 420;
        const vy = 270 + r() * 60;
        g.fillStyle = `rgba(255,${180 + Math.floor(r() * 40)},110,${(0.3 + r() * 0.4).toFixed(2)})`;
        g.fillRect(vx, vy, 2, 2);
      }
    }
  });
const cloudSprite = (k) =>
  sprite(`tcloud${k}`, [-260, -20, 520, 40], (g) => {
    const r = seeded(70 + k);
    // A thin wisp: many soft puffs along a gently bending line, thickest in its middle and frayed at both ends, never a ruled bar; the
    // top of each puff faintly lit by the moon.
    const bend = r() * 6;
    for (let i = 0; i < 46; i++) {
      const u = i / 45;
      const taper = Math.sin(Math.PI * u) ** 0.7;
      const x = -236 + u * 472 + (r() - 0.5) * 14;
      const y = Math.sin(u * 3 + bend) * 5 + (r() - 0.5) * 5 * taper;
      const rx = 10 + r() * 22 * taper;
      const ry = 1.5 + r() * 5 * taper;
      g.fillStyle = `rgba(52,64,96,${(0.1 + 0.14 * taper).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      if (r() < 0.5) {
        g.fillStyle = `rgba(160,178,216,${(0.05 + 0.07 * taper).toFixed(3)})`;
        g.beginPath();
        g.ellipse(x - 3, y - ry * 0.5, rx * 0.6, ry * 0.4, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
export function drawRoofSky(g, road, view, now) {
  const t = road.town;
  if (!t) return;
  // Over the roofs and the stair: faded in from the empty end, out past the gate (the valley's own sky takes it).
  const mid = view.l + view.w / 2;
  const k = clamp((mid - (t.roofs - 900)) / 600, 0, 1);
  if (k <= 0) return;
  g.globalAlpha = k;
  // Their ridges just over the back row's roofs (world y 120 and down), so the near town stands in front of them; a little height parallax.
  // Far off, they sit still on the screen as you climb (the castle always under the moon, never over it), and the ground under them is
  // filled down past the screen's foot, so they never end on a line.
  for (const [n, p, y0, foot] of [[1, FAR_P, -6, '#111829'], [0, 0.93, 70, '#162036']]) {
    const ox = view.l * p;
    const from = Math.floor((view.l - ox - FAR_W) / FAR_W);
    const y = view.t + y0;
    g.fillStyle = foot;
    for (let j = from; j <= from + 2; j++) {
      const x = j * FAR_W + ox + (n ? 700 : 0);
      stamp(g, rangeSprite(n), x, y);
      g.fillRect(x, y + 379, FAR_W, view.h);
    }
  }
  // Cloud: three thin wisps drifting slowly across, in the screen (the sky's own).
  for (let c = 0; c < 3; c++) {
    const span = view.w + 600;
    const x = view.l - 300 + ((hash(c, 4) * span + now * (0.004 + c * 0.002)) % span);
    const y = view.t + 60 + c * 46 + hash(c, 9) * 20;
    g.globalAlpha = k * (0.9 - c * 0.2);
    stamp(g, cloudSprite(c), x, y);
  }
  g.globalAlpha = 1;
}

// ---------- The valley stair ----------
// Three kinds of stone lantern (tall kasuga, wide snow-viewing yukimi, low oki), each dark until someone ahead of you has lit it: they come
// on one by one up the stair as you climb, a spark and the paper warming. Pines in their own shapes. Mine.
const STAIR_LAMPS = [
  { k: 'kasuga', x: 12870 },
  { k: 'oki', x: 13176 },
  { k: 'yukimi', x: 13372 },
  { k: 'kasuga', x: 13560 },
  { k: 'oki', x: 13690 },
  { k: 'yukimi', x: 13940 },
].map((o) => ({ ...o, on: 0 }));
const STAIR_PINES = [
  { k: 'cloud', x: 13050 },
  { k: 'tall', x: 13470 },
  { k: 'low', x: 13790 },
];
const stairY = (road, x) => road.platforms.find((p) => p.stair && x >= p.x && x < p.x + p.w)?.y ?? 420;
function lightStair(road) {
  for (const s of STAIR_LAMPS) {
    const y = stairY(road, s.x);
    addTownShade({ x0: s.x - 30, y0: y - 6, x1: s.x + 30, y1: y + 4, k: 0.25 });
  }
}
function paintLantern(g, k, on) {
  const stone = ['#9a9a94', '#5a5b5e', '#34353a'];
  const paper = on ? vf(g, -60, -44, LIT[0], LIT[1]) : vf(g, -60, -44, '#4a463c', '#2a2822');
  if (k === 'kasuga') {
    outlined(g, vf(g, -8, 0, stone[0], stone[2]), () => g.roundRect(-16, -8, 32, 8, 2), 1.4);
    outlined(g, hf(g, -5, 5, stone[0], stone[2]), () => g.rect(-5, -40, 10, 32), 1.4);
    outlined(g, vf(g, -46, -40, stone[0], stone[2]), () => g.roundRect(-13, -46, 26, 6, 2), 1.2);
    outlined(g, paper, () => g.rect(-9, -62, 18, 16), 1.3);
    ln(g, 'rgba(40,24,10,.7)', 1, 0, -62, 0, -46);
    outlined(g, vf(g, -76, -62, stone[0], stone[2]), () => {
      g.moveTo(-20, -62);
      g.quadraticCurveTo(-8, -66, -3, -76);
      g.lineTo(3, -76);
      g.quadraticCurveTo(8, -66, 20, -62);
      g.closePath();
    }, 1.4);
    outlined(g, stone[1], () => g.arc(0, -79, 3.4, 0, Math.PI * 2), 1);
  } else if (k === 'yukimi') {
    // Wide hat on three curved legs.
    for (const d of [-1, 0, 1]) ln(g, stone[2], 3.4, d * 4, -26, d * 16, 0);
    outlined(g, vf(g, -34, -26, stone[0], stone[2]), () => g.roundRect(-12, -34, 24, 8, 2), 1.2);
    outlined(g, paper, () => g.rect(-8, -48, 16, 14), 1.2);
    outlined(g, vf(g, -60, -48, stone[0], stone[2]), () => {
      g.moveTo(-30, -48);
      g.quadraticCurveTo(-10, -52, -4, -60);
      g.lineTo(4, -60);
      g.quadraticCurveTo(10, -52, 30, -48);
      g.lineTo(27, -45);
      g.lineTo(-27, -45);
      g.closePath();
    }, 1.4);
    outlined(g, stone[1], () => g.arc(0, -63, 3, 0, Math.PI * 2), 1);
  } else {
    // Low oki: a squat box on a stone.
    outlined(g, vf(g, -10, 0, stone[0], stone[2]), () => g.roundRect(-14, -10, 28, 10, 4), 1.4);
    outlined(g, paper, () => g.rect(-8, -24, 16, 14), 1.2);
    outlined(g, vf(g, -32, -24, stone[0], stone[2]), () => {
      g.moveTo(-15, -24);
      g.lineTo(-6, -32);
      g.lineTo(6, -32);
      g.lineTo(15, -24);
      g.closePath();
    }, 1.3);
  }
  // Moss on the north side of the stone.
  ell(g, 'rgba(70,96,60,.5)', -6, -6, 5, 2);
}
const lanternSprite = (k, on) => sprite(`tsl${k}${on}`, [-34, -86, 68, 88], (g) => paintLantern(g, k, on));
const glowAt = { kasuga: -54, yukimi: -41, oki: -17 };
// Pines in three shapes: a cloud-pruned one leaning off the stair, a tall black pine, a low spreading juniper. Pads in two greens, lit on top.
function pad(g, x, y, w, h) {
  ell(g, '#0c1a12', x, y + 1, w, h);
  ell(g, '#1e3a28', x, y, w * 0.96, h * 0.86);
  ell(g, '#2e5238', x - w * 0.15, y - h * 0.35, w * 0.7, h * 0.45);
  for (let k = -2; k <= 2; k++) ell(g, 'rgba(120,160,120,.22)', x + k * w * 0.3, y - h * 0.55, w * 0.14, h * 0.2);
}
const pineSprite = (k) =>
  sprite(`tsp${k}`, [-80, -170, 160, 172], (g) => {
    const trunk = (pts, w) => {
      g.strokeStyle = '#1a120c';
      g.lineWidth = w + 2;
      g.lineCap = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.strokeStyle = '#4a3424';
      g.lineWidth = w;
      g.stroke();
      g.strokeStyle = 'rgba(200,160,120,.2)';
      g.lineWidth = w * 0.3;
      g.stroke();
    };
    if (k === 'cloud') {
      trunk([[0, 0], [4, -30], [-10, -60], [8, -90], [20, -104]], 7);
      trunk([[-6, -58], [-34, -66]], 4);
      trunk([[6, -86], [38, -92]], 3.5);
      pad(g, -40, -70, 22, 8);
      pad(g, 42, -96, 20, 7);
      pad(g, 18, -112, 26, 9);
      pad(g, -4, -46, 16, 6);
    } else if (k === 'tall') {
      trunk([[0, 0], [-4, -60], [4, -120], [0, -150]], 8);
      for (const [x, y, w] of [[-26, -60, 30], [24, -84, 28], [-20, -110, 24], [14, -134, 20], [0, -154, 14]]) {
        trunk([[0, y + 8], [x * 0.8, y + 2]], 3);
        pad(g, x, y, w, 9);
      }
    } else {
      trunk([[0, 0], [10, -14], [34, -20]], 6);
      trunk([[2, -8], [-26, -18]], 4);
      pad(g, -32, -24, 26, 10);
      pad(g, 38, -26, 32, 11);
      pad(g, 6, -32, 22, 9);
    }
    ell(g, 'rgba(0,0,0,.3)', 0, 1, 24, 3);
  });
// A maple and a cherry painted as masses: a lobed outline in three tones (shade under, mid, moonlit top), a few clusters breaking the edge,
// the trunk and two limbs showing through. No stacked circles.
function lobed(g, cx, cy, rx, ry, n, jag, seed) {
  g.beginPath();
  for (let i = 0; i <= n * 4; i++) {
    const a = (i / (n * 4)) * Math.PI * 2;
    const lobe = Math.abs(Math.sin((a * n) / 2));
    const k = 1 - jag + jag * lobe + (hash(i, seed) - 0.5) * 0.08;
    const x = cx + Math.cos(a) * rx * k;
    const y = cy + Math.sin(a) * ry * k;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
}
const treeSprite = (k) =>
  sprite(`tst${k}`, [-110, -230, 220, 232], (g) => {
    const cols = k === 'maple' ? ['#4a1c10', '#8a3a1c', '#c0602a', '#e8a050'] : ['#6a3a48', '#b87888', '#e8b4c0', '#fbe4ea'];
    g.strokeStyle = '#1a100a';
    g.lineCap = 'round';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-6, -60, 4, -110);
    g.stroke();
    g.strokeStyle = '#3e2a1c';
    g.lineWidth = 7;
    g.stroke();
    ln(g, '#3e2a1c', 4, 2, -90, -40, -130);
    ln(g, '#3e2a1c', 3.4, 4, -100, 46, -146);
    // Masses: back, then front clusters, each lit on top.
    const masses = k === 'maple' ? [[-46, -150, 52, 34], [40, -160, 56, 36], [0, -188, 50, 30], [-6, -138, 60, 30]] : [[-50, -146, 50, 30], [44, -156, 52, 32], [0, -184, 46, 28], [0, -132, 56, 26]];
    masses.forEach(([x, y, rx, ry], i) => {
      g.fillStyle = cols[0];
      lobed(g, x, y + 4, rx, ry, 7, 0.2, i);
      g.fill();
      g.fillStyle = cols[1];
      lobed(g, x - 2, y, rx * 0.94, ry * 0.86, 7, 0.22, i + 9);
      g.fill();
      g.fillStyle = cols[2];
      lobed(g, x - 8, y - ry * 0.3, rx * 0.66, ry * 0.5, 6, 0.25, i + 19);
      g.fill();
      g.fillStyle = cols[3];
      lobed(g, x - 12, y - ry * 0.5, rx * 0.3, ry * 0.2, 5, 0.3, i + 29);
      g.globalAlpha = 0.7;
      g.fill();
      g.globalAlpha = 1;
    });
    // Clusters breaking the outline: small leaf groups, as pointed fans on a maple, five-petal dots on a cherry.
    const r = seeded(k === 'maple' ? 41 : 43);
    for (let i = 0; i < 40; i++) {
      const a = r() * Math.PI * 2;
      const [mx, my, rx, ry] = masses[i % masses.length];
      const x = mx + Math.cos(a) * rx * (0.9 + r() * 0.2);
      const y = my + Math.sin(a) * ry * (0.9 + r() * 0.2);
      g.fillStyle = cols[1 + Math.floor(r() * 3)];
      if (k === 'maple') {
        g.beginPath();
        for (let p = 0; p < 5; p++) {
          const b = -Math.PI / 2 + (p - 2) * 0.55;
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(b - 0.2) * 4, y + Math.sin(b - 0.2) * 4);
          g.lineTo(x + Math.cos(b) * 6, y + Math.sin(b) * 6);
          g.lineTo(x + Math.cos(b + 0.2) * 4, y + Math.sin(b + 0.2) * 4);
        }
        g.fill();
      } else ell(g, g.fillStyle, x, y, 2.4, 2);
    }
    // Fallen leaves round its foot.
    for (let i = 0; i < 18; i++) ell(g, cols[1 + (i % 3)], (r() - 0.5) * 90, -1 + r() * 2, 2.4, 1.1);
  });
// The fox at the gate: sits and watches; when you come up the last flight it turns and trots off past the gate.
const FOX = { x: 13990, run: 0 };
function drawFox(g, x, y, f, now, running) {
  const c = ['#d08840', '#8a4a1c', '#f2e2c4'];
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  if (!running) {
    ell(g, c[1], -9, -6, 12, 5, -0.3);
    ell(g, c[2], -18, -6, 4, 3);
    ell(g, c[0], 0, -12, 7, 11);
    ell(g, c[2], 2, -14, 3.6, 6);
    ell(g, c[0], 3, -26, 6, 5.4);
    quad(g, c[0], [[0, -30], [1, -38], [4.5, -30]]);
    quad(g, c[0], [[4, -30], [7, -37], [8.5, -29]]);
    quad(g, c[2], [[6, -26], [13, -24], [6, -22]]);
    ell(g, '#1a1008', 6, -27, 0.9, 0.9);
    ln(g, c[1], 2, -2, 0, -2, -6);
    ln(g, c[1], 2, 4, 0, 4, -6);
  } else {
    const ph = Math.sin(now * 0.03);
    ell(g, c[0], 0, -12, 12, 5);
    ell(g, c[2], 2, -10, 6, 2.6);
    ell(g, c[0], 12, -16, 5.4, 4.4);
    quad(g, c[0], [[11, -20], [12, -26], [14.5, -20]]);
    quad(g, c[2], [[15, -16], [21, -15], [15, -13]]);
    ell(g, c[1], -16, -16 + ph * 2, 10, 4, -0.3);
    ell(g, c[2], -24, -18 + ph * 2, 3.4, 2.4);
    for (const d of [-7, 7]) ln(g, c[1], 2, d, -9, d + ph * 4 * Math.sign(d), 0);
  }
  g.restore();
}
// Her figure on the gate's top beam for a moment as you reach the last terrace, then petals where she stood.
const MAE_GATE = { at: 0 };
const PETALS = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * Math.PI * 2, v: 30 + hash(i, 5) * 60, s: 2 + hash(i, 6) * 2.4, sp: (hash(i, 7) - 0.5) * 12 }));
// The banners in strips, the wind running down them; town.js passes each banner's cloth.
export function drawWavingCloth(g, c, x, y, now) {
  const [bx, by, bw, bh] = c.box;
  const n = 10;
  const k = c.height / bh;
  for (let i = 0; i < n; i++) {
    const v0 = (i * bh) / n;
    const v1 = ((i + 1) * bh) / n;
    const u = (i + 0.5) / n;
    const dx = Math.sin(now * 0.0024 - u * 3.2 + x * 0.01) * 3.2 * u + Math.sin(now * 0.0061 + i) * 0.5 * u;
    const sx = 1 - 0.06 * u * (0.5 + 0.5 * Math.sin(now * 0.0024 - u * 3.2 + x * 0.01 + 1.2));
    g.drawImage(c, 0, v0 * k, c.width, (v1 - v0) * k + 0.6, x + bx + dx, y + by + v0, bw * sx, v1 - v0 + 0.6);
  }
}
export function drawStairWorld(g, road, view, vx, youX, youY, now, shadow) {
  const t = road.town;
  if (view.l + view.w < t.stair - 200) return;
  // The lanterns: each lights when you're within reach of the one before it, a beat apart.
  STAIR_LAMPS.forEach((s, i) => {
    if (!s.on && youX > s.x - 420 - (i === 0 ? 120 : 0) && (i === 0 || (STAIR_LAMPS[i - 1].on && now - STAIR_LAMPS[i - 1].on > 450))) s.on = now;
  });
  for (const p of STAIR_PINES) {
    if (p.x < view.l - 100 || p.x > view.l + view.w + 100) continue;
    const y = stairY(road, p.x);
    onPlane(g, vx, DZ - 4, () => {
      g.save();
      g.translate(p.x, y);
      g.transform(1, 0, Math.sin(now * 0.0009 + p.x) * 0.015, 1, 0, 0);
      stamp(g, pineSprite(p.k));
      g.restore();
    }, y - OVER);
  }
  for (const [k, x] of [['maple', 13210], ['cherry', 14000]]) {
    if (x < view.l - 140 || x > view.l + view.w + 140) continue;
    const y = stairY(road, x);
    onPlane(g, vx, DZ - 4, () => {
      g.save();
      g.translate(x, y);
      g.transform(1, 0, Math.sin(now * 0.0007 + x) * 0.01, 1, 0, 0);
      stamp(g, treeSprite(k));
      g.restore();
    }, y - OVER);
  }
  for (const s of STAIR_LAMPS) {
    if (s.x < view.l - 60 || s.x > view.l + view.w + 60) continue;
    const y = stairY(road, s.x);
    onPlane(g, vx, DZ - 5, () => stamp(g, lanternSprite(s.k, s.on ? 1 : 0), s.x, y), y - OVER);
  }
  // The fox.
  const fy = stairY(road, FOX.x);
  if (!FOX.run && youX > 13560) FOX.run = now;
  const ft = FOX.run ? (now - FOX.run) / 1000 : 0;
  const fx = FOX.x + (ft > 0.7 ? (ft - 0.7) * 300 : 0);
  if (fx < view.l + view.w + 60 && fx < 14600) onPlane(g, vx, DZ - 6, () => drawFox(g, fx, fy, ft > 0.4 || !FOX.run ? 1 : -1, now, ft > 0.7), fy - OVER);
  // Her, on the gate: there as you reach the last terrace, gone in petals after a breath.
  if (!MAE_GATE.at && youX > 13600 && youY <= 280) MAE_GATE.at = now;
  if (MAE_GATE.at && shadow) {
    const a = (now - MAE_GATE.at) / 1000;
    const gx = road.goal.x + 8;
    const gy = 270 - 168;
    onPlane(g, vx, DZ - 8, () => {
      if (a < 2.4) {
        g.globalAlpha = clamp(a / 0.4, 0, 1);
        shadow(g, gx, gy);
        g.globalAlpha = 1;
      } else if (a < 4.4) {
        const u = (a - 2.4) / 2;
        for (const p of PETALS) {
          const out = 1 - (1 - u) * (1 - u);
          g.globalAlpha = 1 - u;
          ell(g, '#f2c4cc', gx + Math.cos(p.a + u * 2) * p.v * out, gy - 30 + Math.sin(p.a + u * 2) * p.v * out * 0.6 + u * u * 50, p.s, p.s * 0.6, p.sp * u);
        }
        g.globalAlpha = 1;
      }
    }, 270 - OVER);
  }
}

// The stair lanterns' light, over the town's light map (town.js draws it after drawTownLight, so the night doesn't grey it).
export function drawStairGlow(g, road, view, now) {
  if (view.l + view.w < road.town.stair - 200) return;
  const vx = view.l + view.w / 2;
  g.globalCompositeOperation = 'lighter';
  for (const s of STAIR_LAMPS) {
    if (!s.on || s.x < view.l - 80 || s.x > view.l + view.w + 80) continue;
    const y = stairY(road, s.x);
    const a = now - s.on;
    const gy = y + glowAt[s.k];
    // The spark as it catches, then the warm light, breathing a little; its pool on the terrace.
    const k = clamp(a / 600, 0, 1) * (0.92 + 0.08 * Math.sin(now * 0.008 + s.x));
    onPlane(g, vx, DZ - 5, () => {
      glow(g, '255,170,90', s.x, gy, 60, 0.32 * k, 52);
      glow(g, '255,214,150', s.x, gy, 12, 0.55 * k, 10);
      glow(g, '255,160,80', s.x, y - 2, 56, 0.22 * k, 9);
      if (a < 400) glow(g, '255,240,200', s.x, gy, 20 * (1 - a / 400) + 4, 1 - a / 400, 20 * (1 - a / 400) + 4);
    }, y - OVER);
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- The valley past the gate ----------
// From the stair: the land falling away beyond the gate into a deep valley, ridge behind ridge paling into haze, a river catching the moon
// down its floor, the valley road's pale line going down from the gate, and far off the warm specks of a place by the water. Behind the
// stair, faded in as the stair comes on screen.
const VAL_W = 1500;
const valleySprite = () =>
  sprite('tvalley', [0, 0, VAL_W, 520], (g) => {
    const r = seeded(919);
    const ridges = [['#2a3a5a', 150, 0.5], ['#20304c', 200, 0.65], ['#18243c', 250, 0.8], ['#121a2c', 300, 1]];
    ridges.forEach(([c, base, depth], i) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, 520);
      // Each ridge falls toward the valley's middle (x about 900) from both sides.
      for (let x = 0; x <= VAL_W; x += 20) {
        const v = Math.abs(x - 900) / 900;
        const y = base + 40 + (1 - v) * 120 * depth - Math.sin(x / (90 + i * 40) + i) * 10 - r() * 6;
        g.lineTo(x, y);
      }
      g.lineTo(VAL_W, 520);
      g.closePath();
      g.fill();
      // Haze along each ridge's foot.
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = vf(g, base + 60, base + 200, 'rgba(150,170,210,.1)', 'rgba(150,170,210,0)');
      g.fillRect(0, base + 60, VAL_W, 140);
      g.globalCompositeOperation = 'source-over';
    });
    // The river: a thin winding ribbon on the valley floor, lit by the moon.
    g.strokeStyle = 'rgba(200,214,240,.5)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(640, 520);
    g.bezierCurveTo(760, 470, 700, 430, 860, 400);
    g.bezierCurveTo(960, 380, 900, 350, 1000, 330);
    g.stroke();
    g.strokeStyle = 'rgba(200,214,240,.18)';
    g.lineWidth = 5;
    g.stroke();
    // The valley road: a pale thread down from the left (the gate) into the valley.
    g.strokeStyle = 'rgba(180,170,150,.35)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(40, 330);
    g.bezierCurveTo(200, 360, 260, 420, 420, 410);
    g.bezierCurveTo(560, 400, 600, 440, 700, 450);
    g.stroke();
    // A place by the water: warm specks, a pagoda's tip.
    for (let k = 0; k < 18; k++) {
      g.fillStyle = `rgba(255,${180 + Math.floor(r() * 50)},110,${(0.35 + r() * 0.4).toFixed(2)})`;
      g.fillRect(920 + r() * 90, 330 + r() * 26, 2, 2);
    }
    g.fillStyle = '#0e1424';
    g.fillRect(972, 300, 6, 30);
    for (const [w, y] of [[22, 312], [18, 302], [14, 292]]) {
      g.beginPath();
      g.moveTo(975 - w / 2, y);
      g.lineTo(975, y - 6);
      g.lineTo(975 + w / 2, y);
      g.fill();
    }
    // Its ends fade into the night: no edge where it starts or stops.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hf(g, 0, 420, 'rgba(0,0,0,1)', 'rgba(0,0,0,0)');
    g.fillRect(0, 0, 420, 520);
    g.fillStyle = hf(g, VAL_W - 260, VAL_W, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)');
    g.fillRect(VAL_W - 260, 0, 260, 520);
    g.globalCompositeOperation = 'source-over';
  });
export function drawValley(g, road, view) {
  const t = road.town;
  const near = clamp((view.l + view.w - (t.stair + 200)) / 600, 0, 1);
  if (near <= 0) return;
  g.globalAlpha = near;
  // Nearly fixed to the sky, so it reads as far: it slides in from the right as the stair comes up.
  const x = view.l + view.w * 0.5 - (view.l - t.stair) * 0.06;
  stamp(g, valleySprite(), x, view.t + view.h * 0.12);
  g.globalAlpha = 1;
}
export const ROOF_LIFE_RESET = resetRoofs;
export const sOfDZ = sOf(DZ);
export const NIGHT_C = NIGHT;
