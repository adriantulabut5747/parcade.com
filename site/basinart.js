// Area 20, the Lantern Basin (Dec 7): the painters. Every building, wall, tree and boat of the town, ported from the poster's generator
// (browser-tests/lantern-poster.mjs) to the canvas and carried further for the game's zoom: masonry laid stone by stone (no repeated
// tile), timber and lacquer with their grain, tiled roofs with their rolls and ridge, window kinds, noren, the castle keep, the pagoda.
// Painted in the poster's numbers (basin.js translates them into the world). Flat painted shapes, Areas 1-4's way, no noise; painted a
// little brighter than night, because basin.js multiplies its light map over everything (the War Room's way). Every shape, colour and
// size here is mine, unseen by him.
import { TAU, seeded } from './paint.js';

export const W = 480;
// The palette: the poster's, lifted for the light map. No purple.
export const C = {
  lac: '#3e271b', lac2: '#53352a', lacHi: '#6a4632', beam: '#26160f', wood: '#8a6240', plank: '#a8805a', plankTop: '#c39a6e', plankDk: '#6e4c30',
  tile: '#2c3547', tileHi: '#6f7f9c', tileDk: '#1a202c', plaster: '#c6bda8', plasterSh: '#9c9480', namako: '#3a3f48',
  shoji: '#ffe2a2', shojiDim: '#8e7450', kumiko: '#a07a44', stone: '#6c7280', stoneDk: '#4a4f5a', stoneTop: '#a9aeb6', stoneHi: '#c8ccd2',
  gold: '#e0b45a', red: '#d8543a', cream: '#f4ead6', leaf: '#2a4434', leafHi: '#466a50', ink: '#0e1219', rock: '#2c3442', rockHi: '#3e4858',
};

// ---------- Small helpers ----------
export const fill = (g, c, d) => {
  g.fillStyle = c;
  g.fill(typeof d === 'string' ? new Path2D(d) : d);
};
export const strokeD = (g, c, w, d, cap = 'butt') => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = cap;
  g.stroke(typeof d === 'string' ? new Path2D(d) : d);
};
export const rect = (g, c, x, y, w, h) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
export const ell = (g, c, x, y, rx, ry, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
  g.fill();
};
export const poly = (g, c, pts) => {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};
export const line = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
// A colour lighter (k > 0) or darker (k < 0), toward white or black.
export const shade = (c, k) => {
  const [r, g, b] = hex(c);
  const t = k > 0 ? 255 : 0;
  const u = Math.abs(k);
  return `rgb(${Math.round(r + (t - r) * u)},${Math.round(g + (t - g) * u)},${Math.round(b + (t - b) * u)})`;
};
export const rgba = (c, a) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};
// A seed from a place, so the same wall always gets the same stones.
export const seedAt = (x, y, k = 0) => seeded(((Math.round(x) * 73856093) ^ (Math.round(y) * 19349663) ^ (k * 83492791)) >>> 0);
const vg = (g, y0, y1, stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(u, c);
  return f;
};
const hg = (g, x0, x1, stops) => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  for (const [u, c] of stops) f.addColorStop(u, c);
  return f;
};

// ---------- Masonry and wood (fronts and walls) ----------
// Dressed stone in courses: each course its own height, each block its own length and tone, a lit top lip and a dark joint under and
// to the right of it. Painted into whatever clip is set; covers [x0, x1] x [y0, y1].
export function courses(g, x0, y0, x1, y1, r, base = C.stone, big = 1) {
  let y = y0;
  let row = 0;
  rect(g, shade(base, -0.45), x0, y0, x1 - x0, y1 - y0);
  while (y < y1) {
    const h = (20 + r() * 12) * big;
    let x = x0 - r() * 60 * big;
    while (x < x1) {
      const w = (44 + r() * 70) * big;
      const t = (r() - 0.5) * 0.16 + (row % 2 ? -0.03 : 0.02);
      rect(g, shade(base, t), x + 1.5, y + 1.5, w - 3, h - 3);
      rect(g, shade(base, t + 0.16), x + 1.5, y + 1.5, w - 3, 2.2);
      rect(g, shade(base, t - 0.14), x + w - 3.5, y + 3, 2, h - 4.5);
      // An odd stone weathered darker at its foot, or chipped at a corner.
      if (r() < 0.18) rect(g, shade(base, t - 0.1), x + 3, y + h * 0.62, w - 7, h * 0.3);
      if (r() < 0.1) poly(g, shade(base, -0.4), [[x + w - 3, y + 1.5], [x + w - 12, y + 1.5], [x + w - 3, y + 9]]);
      x += w;
    }
    y += h;
    row++;
  }
}
// Castle stone (ishigaki): big rounded stones, uneven courses that tilt a little, packed with small ones. Lit from the upper left.
export function ishi(g, x0, y0, x1, y1, r, base = '#6a6f7a') {
  rect(g, shade(base, -0.5), x0, y0, x1 - x0, y1 - y0);
  let y = y0 - 6;
  while (y < y1) {
    const h = 26 + r() * 16;
    let x = x0 - r() * 50;
    const tilt = (r() - 0.5) * 6;
    while (x < x1 + 20) {
      const w = 40 + r() * 52;
      const t = (r() - 0.5) * 0.2;
      const yy = y + tilt * ((x - x0) / 400);
      const c = shade(base, t);
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(x + 2, yy + 2, w - 4, h - 4, Math.min(10, h * 0.35));
      g.fill();
      // Lit top-left shoulder, shadowed lower-right.
      g.fillStyle = shade(base, t + 0.2);
      g.beginPath();
      g.roundRect(x + 4, yy + 3, w * 0.62, 4, 2);
      g.fill();
      g.fillStyle = shade(base, t - 0.22);
      g.beginPath();
      g.roundRect(x + w * 0.3, yy + h - 8, w * 0.66, 4, 2);
      g.fill();
      if (r() < 0.35) ell(g, shade(base, t - 0.08), x + w - 4, yy + h * 0.5, 6 + r() * 4, 5 + r() * 3);
      x += w;
    }
    y += h - 2;
  }
}
// A plank deck's fascia and its posts down to `foot`: the beam, the plank ends in it, posts with cross braces, open between them.
export function deckFront(g, x0, y, x1, foot, r) {
  const n = Math.max(2, Math.round((x1 - x0) / 92));
  for (let i = 0; i <= n; i++) {
    const px = x0 + 6 + ((x1 - x0 - 12) * i) / n;
    rect(g, C.beam, px - 5, y + 12, 10, foot - y - 12);
    rect(g, shade(C.beam, 0.18), px - 5, y + 12, 3, foot - y - 12);
    if (i < n && foot - y > 60) {
      const qx = x0 + 6 + ((x1 - x0 - 12) * (i + 1)) / n;
      line(g, shade(C.beam, 0.08), 4, [[px, y + 20], [qx, Math.min(foot - 8, y + 20 + (qx - px) * 0.7)]]);
    }
  }
  rect(g, C.plankDk, x0, y, x1 - x0, 14);
  rect(g, shade(C.plankDk, 0.3), x0, y, x1 - x0, 2.5);
  rect(g, shade(C.plankDk, -0.3), x0, y + 11, x1 - x0, 3);
  for (let px = x0 + r() * 30; px < x1; px += 26 + r() * 30) rect(g, shade(C.plankDk, -0.2), px, y + 3, 1.6, 8);
}

// ---------- Tops, seen from straight above (basin.js lays them in perspective) ----------
// Each covers [x0, x0 + w] x [0, d]: row 0 the back edge, d the front.
export function topPaving(g, x0, w, d, r, base = '#9aa0aa') {
  rect(g, base, x0, 0, w, d);
  let y = 0;
  while (y < d) {
    const h = 7 + r() * 6;
    let x = x0 - r() * 40;
    while (x < x0 + w) {
      const l = 28 + r() * 46;
      rect(g, shade(base, (r() - 0.5) * 0.14), x + 1, y + 0.8, l - 2, h - 1.6);
      x += l;
    }
    y += h;
  }
  // Toward the front the stone wears paler where people walk.
  g.fillStyle = vg(g, 0, d, [[0, 'rgba(0,0,0,.18)'], [0.55, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.1)']]);
  g.fillRect(x0, 0, w, d);
}
export function topPlaza(g, x0, w, d, r) {
  const base = '#a3a59e';
  rect(g, shade(base, -0.35), x0, 0, w, d);
  const rows = 3;
  for (let j = 0; j < rows; j++) {
    const y0 = (d * j) / rows;
    const h = d / rows;
    let x = x0 - ((j * 37) % 60);
    while (x < x0 + w) {
      const l = 56 + r() * 40;
      rect(g, shade(base, (r() - 0.5) * 0.12), x + 1.2, y0 + 1, l - 2.4, h - 2);
      x += l;
    }
  }
  g.fillStyle = vg(g, 0, d, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(255,255,255,.08)']]);
  g.fillRect(x0, 0, w, d);
}
export function topPlanks(g, x0, w, d, r) {
  rect(g, C.plankDk, x0, 0, w, d);
  const n = Math.max(3, Math.round(d / 5));
  for (let j = 0; j < n; j++) {
    const y0 = (d * j) / n;
    let x = x0 - r() * 120;
    while (x < x0 + w) {
      const l = 90 + r() * 140;
      rect(g, shade(C.plankTop, (r() - 0.5) * 0.16), x + 0.8, y0 + 0.5, l - 1.6, d / n - 1);
      x += l;
    }
  }
  g.fillStyle = vg(g, 0, d, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(255,240,210,.08)']]);
  g.fillRect(x0, 0, w, d);
}

// ---------- Roofs ----------
// A concave hip roof (the poster's), eave line at y: the field in rolls of tile, a lit roll every so often, the ridge cap with its
// curled ends, the dark drip line under the eave. Returns nothing; lanterns and lights are basin.js's.
export function roof(g, x, y, w, h, over = 26, col = C.tile) {
  const d = `M${x - over} ${y - 8}Q${x + w * 0.12} ${y - h * 0.18} ${x + w * 0.27} ${y - h}L${x + w * 0.73} ${y - h}Q${x + w * 0.88} ${y - h * 0.18} ${x + w + over} ${y - 8}Q${x + w / 2} ${y + 6} ${x - over} ${y - 8}Z`;
  const p = new Path2D(d);
  fill(g, col, p);
  g.save();
  g.clip(p);
  // Moonlight from the upper left: the left slope a shade lighter.
  g.fillStyle = hg(g, x - over, x + w + over, [[0, 'rgba(160,180,220,.16)'], [0.5, 'rgba(160,180,220,0)'], [1, 'rgba(0,0,0,.18)']]);
  g.fillRect(x - over, y - h - 10, w + over * 2, h + 20);
  // Tile rolls fanning to the ridge.
  const step = 9;
  for (let i = x - over + 6; i < x + w + over; i += step) {
    const tx = x + w / 2 + (i - x - w / 2) * 0.45;
    line(g, shade(col, -0.35), 2.6, [[i, y + 4], [tx, y - h]]);
    line(g, shade(col, 0.16), 1, [[i + 2.2, y + 4], [tx + 1, y - h]]);
  }
  // Courses across the rolls.
  for (let k = 1; k < 5; k++) {
    const yy = y - (h * k) / 5;
    line(g, shade(col, -0.25), 1.2, [[x - over, yy + 6 - k], [x + w + over, yy + 6 - k]]);
  }
  g.restore();
  strokeD(g, C.tileHi, 2.4, `M${x - over} ${y - 8}Q${x + w * 0.12} ${y - h * 0.18} ${x + w * 0.27} ${y - h}L${x + w * 0.73} ${y - h}Q${x + w * 0.88} ${y - h * 0.18} ${x + w + over} ${y - 8}`);
  // Ridge cap and its two curled ends (shachi-like scrolls, plain).
  g.fillStyle = C.tileDk;
  g.beginPath();
  g.roundRect(x + w * 0.25, y - h - 8, w * 0.5, 10, 3);
  g.fill();
  rect(g, shade(C.tileDk, 0.3), x + w * 0.25 + 3, y - h - 8, w * 0.5 - 6, 1.6);
  strokeD(g, C.tileDk, 6, `M${x + w * 0.25 - 6} ${y - h - 2}q2 -14 10 -12M${x + w * 0.75 + 6} ${y - h - 2}q-2 -14 -10 -12`, 'round');
  // The eave's front edge: round tile ends, then the drip shadow.
  for (let i = x - over + 8; i < x + w + over - 6; i += 9) {
    const u = (i - x + over) / (w + over * 2);
    const yy = y - 8 + Math.sin(u * Math.PI) * 13 - 9 * (1 - Math.sin(u * Math.PI));
    ell(g, shade(col, 0.22), i, yy + 2, 3, 2.4);
  }
  strokeD(g, '#0c1018', 5, `M${x - over + 4} ${y - 4}Q${x + w / 2} ${y + 9} ${x + w + over - 4} ${y - 4}`);
}
// A little eave between storeys.
export function hisashi(g, x, y, w, over = 14) {
  fill(g, C.tile, `M${x - over} ${y + 4}L${x + 4} ${y - 16}H${x + w - 4}L${x + w + over} ${y + 4}Q${x + w / 2} ${y + 8} ${x - over} ${y + 4}z`);
  for (let i = x - over + 5; i < x + w + over; i += 8) line(g, shade(C.tile, -0.3), 1.6, [[i, y + 4], [i + (i < x + w / 2 ? 6 : -6) * 0.5, y - 14]]);
  strokeD(g, C.tileHi, 2.2, `M${x - over} ${y + 3}L${x + 4} ${y - 15}H${x + w - 4}L${x + w + over} ${y + 3}`);
  // Its shadow on the wall below.
  rect(g, 'rgba(0,0,0,.3)', x, y + 4, w, 8);
}
// A gable end facing the water (kirizuma): bargeboards, the hanging fish.
export function gable(g, x, top, w, col = C.tile) {
  fill(g, col, `M${x - 20} ${top + 4}Q${x + w * 0.2} ${top - 30} ${x + w / 2} ${top - 74}Q${x + w * 0.8} ${top - 30} ${x + w + 20} ${top + 4}z`);
  fill(g, C.lac2, `M${x + 12} ${top}Q${x + w / 2} ${top - 52} ${x + w - 12} ${top}z`);
  // The gable's boards, lit on the left.
  g.save();
  g.clip(new Path2D(`M${x + 12} ${top}Q${x + w / 2} ${top - 52} ${x + w - 12} ${top}z`));
  for (let i = x + 16; i < x + w - 12; i += 14) rect(g, shade(C.lac2, i < x + w / 2 ? 0.08 : -0.1), i, top - 60, 1.6, 60);
  g.restore();
  strokeD(g, '#5e3a26', 7, `M${x - 20} ${top + 4}Q${x + w * 0.2} ${top - 30} ${x + w / 2} ${top - 74}Q${x + w * 0.8} ${top - 30} ${x + w + 20} ${top + 4}`, 'round');
  strokeD(g, '#8a5a3a', 1.6, `M${x - 18} ${top}Q${x + w * 0.2} ${top - 33} ${x + w / 2} ${top - 76}`);
  line(g, C.gold, 4, [[x + w / 2, top - 52], [x + w / 2, top - 40]]);
  ell(g, C.gold, x + w / 2, top - 36, 5, 5);
}

// ---------- Walls and windows ----------
// A lacquered timber wall: boards, a darker post at each end, a sill beam.
export function timberWall(g, x, top, w, bottom, r, col = C.lac) {
  rect(g, col, x, top, w, bottom - top);
  for (let i = x + 6; i < x + w; i += 7 + r() * 5) rect(g, shade(col, (r() - 0.5) * 0.12), i, top, 1.2, bottom - top);
  rect(g, shade(col, -0.35), x, top, 6, bottom - top);
  rect(g, shade(col, -0.35), x + w - 6, top, 6, bottom - top);
  rect(g, shade(col, 0.12), x + 6, top, 2, bottom - top);
}
// One window of a kind; nobody drawn behind the paper. `lit` as a number: its warmth. Pushes nothing; basin.js lights it.
export function win(g, x, y, w, h, lit, kind, r) {
  const paper = lit ? C.shoji : C.shojiDim;
  const warm = lit ? '#ffd690' : '#3a3028';
  const ink = lit ? C.kumiko : '#4a3826';
  const frame = () => {
    g.strokeStyle = C.beam;
    g.lineWidth = 4;
    g.strokeRect(x, y, w, h);
  };
  if (kind === 'mushiko') {
    rect(g, C.plaster, x, y, w, h);
    rect(g, C.plasterSh, x + w - 8, y, 8, h);
    const n = Math.max(3, Math.round((w - 12) / 13));
    const sp = (w - 12) / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = warm;
      g.beginPath();
      g.roundRect(x + 6 + i * sp + sp / 2 - 3, y + 8, 6, h - 16, 3);
      g.fill();
    }
    return;
  }
  if (kind === 'koshi') {
    rect(g, warm, x, y, w, h);
    for (let px = x + 3; px < x + w; px += 6) rect(g, '#4a3020', px - 1.7, y, 3.4, h);
    rect(g, C.beam, x, y + h * 0.3, w, 3);
    frame();
    return;
  }
  if (kind === 'maru' || kind === 'kato') {
    const cx = x + w / 2;
    const rr = Math.min(w, h) / 2 - 5;
    const cy = y + h / 2;
    rect(g, C.plaster, x, y, w, h);
    rect(g, C.plasterSh, x + w - 8, y, 8, h);
    if (kind === 'maru') {
      ell(g, paper, cx, cy, rr, rr);
      for (const dx of [-rr / 3, rr / 3]) {
        const c = Math.sqrt(rr * rr - dx * dx);
        line(g, ink, 1.5, [[cx + dx, cy - c], [cx + dx, cy + c]]);
      }
      line(g, ink, 1.5, [[cx - rr, cy], [cx + rr, cy]]);
      g.strokeStyle = C.beam;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(cx, cy, rr, 0, TAU);
      g.stroke();
    } else {
      const bw = Math.min(w - 14, rr * 1.7);
      const L = cx - bw / 2;
      const R = cx + bw / 2;
      const b = y + h - 5;
      const d = `M${L - 6} ${b}Q${L} ${b - 4} ${L} ${y + h * 0.5}Q${L} ${y + 7} ${cx} ${y + 5}Q${R} ${y + 7} ${R} ${y + h * 0.5}Q${R} ${b - 4} ${R + 6} ${b}z`;
      fill(g, paper, d);
      line(g, ink, 1.5, [[cx - bw / 4, y + 12], [cx - bw / 4, b]]);
      line(g, ink, 1.5, [[cx, y + 6], [cx, b]]);
      line(g, ink, 1.5, [[cx + bw / 4, y + 12], [cx + bw / 4, b]]);
      strokeD(g, C.beam, 4, d);
    }
    return;
  }
  rect(g, paper, x, y, w, h);
  // A lit pane is warmer in its middle.
  if (lit) {
    g.fillStyle = vg(g, y, y + h, [[0, 'rgba(255,190,110,.25)'], [0.5, 'rgba(255,240,200,.15)'], [1, 'rgba(255,170,90,.3)']]);
    g.fillRect(x, y, w, h);
  }
  if (kind === 'yoko') {
    for (let yy = y + 6; yy < y + h; yy += 7) rect(g, ink, x, yy - 0.75, w, 1.5);
    rect(g, ink, x + w / 3 - 0.75, y, 1.5, h);
    rect(g, ink, x + (2 * w) / 3 - 0.75, y, 1.5, h);
  } else {
    const cols = Math.max(2, Math.round(w / 26));
    const rows = Math.max(1, Math.round(h / 34));
    for (let i = 1; i < cols; i++) rect(g, ink, x + (w * i) / cols - 0.75, y, 1.5, h);
    for (let j = 1; j < rows; j++) rect(g, ink, x, y + (h * j) / rows - 0.75, w, 1.5);
  }
  if (kind === 'shoji' && h > 40) {
    rect(g, '#6a4630', x, y + h * 0.78, w, h * 0.22);
    rect(g, shade('#6a4630', 0.2), x, y + h * 0.78, w, 1.6);
  }
  if (kind === 'sudare') {
    const bh = h * (0.35 + r() * 0.3);
    rect(g, '#b08e58', x, y, w, bh);
    for (let yy = y + 3; yy < y + bh; yy += 4) rect(g, '#7e6038', x, yy, w, 1.2);
    rect(g, '#6a4c28', x - 2, y + bh - 3, w + 4, 4);
  }
  if (kind === 'amado') {
    const sw = w * (0.4 + r() * 0.3);
    const left = r() < 0.5;
    const sx = left ? x : x + w - sw;
    rect(g, '#5e4230', sx, y, sw, h);
    for (let px = sx + 10; px < sx + sw; px += 12) rect(g, '#46301f', px - 1, y, 2, h);
    rect(g, '#8e6a48', left ? sx + sw - 1.2 : sx - 1.2, y, 2.4, h);
  }
  frame();
}
export const WIN_KINDS = ['shoji', 'yoko', 'sudare', 'amado', 'koshi'];
export function noren(g, x, y, w, col) {
  const n = Math.max(2, Math.round(w / 18));
  for (let i = 0; i < n; i++) {
    const nx = x + (i * w) / n + 1;
    rect(g, col, nx, y, w / n - 2, 34);
    rect(g, shade(col, 0.15), nx, y, 2, 34);
    rect(g, shade(col, -0.25), nx, y + 30, w / n - 2, 4);
  }
  rect(g, '#141414', x, y - 4, w, 5);
  g.strokeStyle = C.cream;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(x + w / 2, y + 15, 7, 0, TAU);
  g.stroke();
}
// The side of a building seen toward the screen's middle, carried back and up.
export function sideFace(g, x, top, bottom, w, dir, col = '#4e3322') {
  const sx = dir < 0 ? x : x + w;
  const d = 26 * dir;
  poly(g, col, [[sx, top], [sx + d, top - 14], [sx + d, bottom - 14], [sx, bottom]]);
  for (let yy = top + 10; yy < bottom - 4; yy += 9) line(g, shade(col, -0.18), 1, [[sx, yy], [sx + d, yy - 14]]);
  poly(g, '#1a2130', [[sx, top - 6], [sx + d * 1.6, top - 26], [sx + d * 1.6, top - 12], [sx, top + 6]]);
}

// ---------- Trees ----------
export function trunk(g, x, y, h, wd, bend = 0, col = '#3c281c') {
  fill(g, col, `M${x - wd} ${y}Q${x - wd * 0.6 + bend} ${y - h * 0.5} ${x - wd * 0.3 + bend} ${y - h}H${x + wd * 0.3 + bend}Q${x + wd * 0.6 + bend} ${y - h * 0.5} ${x + wd} ${y}z`);
  // Bark: lit on its left, a few long fissures.
  fill(g, shade(col, 0.15), `M${x - wd} ${y}Q${x - wd * 0.6 + bend} ${y - h * 0.5} ${x - wd * 0.3 + bend} ${y - h}H${x - wd * 0.1 + bend}Q${x - wd * 0.3 + bend} ${y - h * 0.5} ${x - wd * 0.6} ${y}z`);
  for (let i = 0; i < 3; i++) strokeD(g, shade(col, -0.3), 1.6, `M${x - wd * 0.3 + i * wd * 0.3} ${y - 6}Q${x - wd * 0.2 + i * wd * 0.25 + bend * 0.5} ${y - h * 0.5} ${x - wd * 0.1 + i * wd * 0.15 + bend} ${y - h * 0.9}`);
}
// A crown of lobes, dark inside, lit lobes up and to the left, small leaf clusters at its rim.
export function crown(g, cx, cy, rx, ry, cols, n, r) {
  const lobes = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU;
    const rr = Math.sqrt(r());
    lobes.push([cx + Math.cos(a) * rx * rr * 0.8, cy + Math.sin(a) * ry * rr * 0.8, rx * (0.3 + r() * 0.2), ry * (0.28 + r() * 0.17)]);
  }
  lobes.sort((a, b) => b[1] - a[1]);
  ell(g, shade(cols[0], -0.3), cx, cy + ry * 0.1, rx * 0.85, ry * 0.75);
  lobes.forEach(([x, y, a, b], i) => {
    const lit = (cy - y) / ry - (x - cx) / rx * 0.5;
    ell(g, cols[Math.max(0, Math.min(cols.length - 1, Math.round((lit + 1) * (cols.length - 1) * 0.5 + (i % 2) * 0.4)))], x, y, a, b);
  });
  for (let i = 0; i < n * 2; i++) {
    const a = r() * TAU;
    ell(g, cols[cols.length - 1 - (i % 2)], cx + Math.cos(a) * rx * 0.9, cy + Math.sin(a) * ry * 0.85, 5 + r() * 5, 4 + r() * 3);
  }
}
export function ginkgo(g, x, y, s, r) {
  trunk(g, x, y, 300 * s, 22 * s, 6);
  strokeD(g, '#3c281c', 10 * s, `M${x} ${y - 180 * s}q-80 -40 -140 -30M${x + 4} ${y - 220 * s}q70 -50 150 -40`, 'round');
  crown(g, x, y - 330 * s, 230 * s, 150 * s, ['#7a5a1e', '#a67b28', '#c99a36', '#e0b84e', '#f0cf6a'], 30, r);
  // Fallen leaves round its foot.
  for (let i = 0; i < 40; i++) ell(g, ['#d9b04a', '#e8c867', '#b8892e'][i % 3], x + (r() - 0.5) * 520 * s, y - r() * 8, 3, 1.6, r());
}
export function pine(g, x, y, s, r) {
  fill(g, '#3c281c', `M${x - 10 * s} ${y}C${x - 4 * s} ${y - 70 * s} ${x + 40 * s} ${y - 90 * s} ${x + 20 * s} ${y - 160 * s}L${x + 30 * s} ${y - 160 * s}C${x + 54 * s} ${y - 90 * s} ${x + 10 * s} ${y - 70 * s} ${x + 10 * s} ${y}z`);
  for (const [dx, dy, rr] of [[-30, -60, 50], [-40, -110, 70], [60, -140, 60], [10, -180, 80]]) {
    ell(g, '#1c3024', x + dx * s, y + (dy + 6) * s, rr * s, rr * 0.34 * s);
    ell(g, C.leaf, x + dx * s, y + dy * s, rr * s, rr * 0.32 * s);
    for (let k = 0; k < 6; k++) ell(g, C.leafHi, x + (dx + (r() - 0.6) * rr * 1.3) * s, y + (dy - rr * 0.14) * s, rr * 0.22 * s, rr * 0.08 * s);
  }
}
export function cherry(g, x, y, s, r) {
  trunk(g, x, y, 170 * s, 16 * s, -10);
  strokeD(g, '#3c281c', 8 * s, `M${x - 4} ${y - 120 * s}q-60 -30 -110 -10M${x} ${y - 150 * s}q60 -40 120 -20`, 'round');
  // Warm pinks: the town's cool moonlight multiplied over them must not turn them lilac (no purple, CLAUDE.md).
  crown(g, x, y - 230 * s, 190 * s, 110 * s, ['#8a4650', '#b25e66', '#d4827e', '#eaa49a', '#f6c4b4'], 32, r);
  for (let i = 0; i < 70; i++) ell(g, '#eeb0a4', x + (r() - 0.45) * 480 * s, y - r() * 4, 2.6, 1.3, r());
}
export function willow(g, x, y, s, r) {
  trunk(g, x, y, 150 * s, 12 * s, 10);
  crown(g, x + 10, y - 170 * s, 90 * s, 50 * s, ['#1e3326', '#2a4532', '#3a5a40'], 8, r);
  for (let i = 0; i < 30; i++) {
    const sx = x + (r() * 190 - 90) * s;
    const sy = y - (140 + r() * 50) * s;
    strokeD(g, i % 3 ? '#466a4e' : '#5a8460', 2.6, `M${sx} ${sy}q${r() * 16 - 8} ${60 * s} ${r() * 16 - 10} ${(90 + r() * 60) * s}`, 'round');
  }
}
export function bamboo(g, x, y, w, h, r) {
  // A grove, not a fence: culms of every height leaning a little, shaded on one side, nodes as rings, leaves in hanging sprays of
  // narrow blades at the nodes, darker at the back. Dark earth at its foot.
  const culms = [];
  for (let i = 0; i < w / 15; i++) culms.push({ x: x + i * 15 + (r() - 0.5) * 9, h: h * (0.62 + r() * 0.38), lean: (r() - 0.5) * 0.08, d: r() });
  culms.sort((a, b) => a.d - b.d);
  const blade = (lx, ly, ang, len, col) => {
    const c = Math.cos(ang);
    const s2 = Math.sin(ang);
    const tx = lx + c * len;
    const ty = ly + s2 * len;
    fill(g, col, `M${lx} ${ly}Q${lx + c * len * 0.5 - s2 * 3.4} ${ly + s2 * len * 0.5 + c * 3.4} ${tx} ${ty}Q${lx + c * len * 0.5 + s2 * 2} ${ly + s2 * len * 0.5 - c * 2} ${lx} ${ly}z`);
  };
  for (const c of culms) {
    const back = c.d < 0.5;
    const body = back ? '#2e4632' : '#3f6040';
    const lite = back ? '#3a5638' : '#5a7e50';
    const tx = c.x + c.lean * c.h;
    fill(g, body, `M${c.x - 2.6} ${y}L${tx - 2} ${y - c.h}L${tx + 2} ${y - c.h}L${c.x + 2.6} ${y}z`);
    line(g, lite, 1.4, [[c.x - 1.4, y], [tx - 1, y - c.h]]);
    for (let k = 20 + r() * 8; k < c.h - 6; k += 24 + r() * 6) {
      const u = k / c.h;
      const nx = c.x + (tx - c.x) * u;
      rect(g, back ? '#243826' : '#2f4a30', nx - 3.2, y - k, 6.4, 2.2);
      if (u > 0.45 && r() < 0.7) {
        const dir = r() < 0.5 ? -1 : 1;
        const col = back ? '#2a4430' : r() < 0.5 ? '#3c5e3a' : '#4a6e44';
        for (let j = 0; j < 4; j++) blade(nx, y - k, (dir < 0 ? Math.PI : 0) + dir * (0.35 + j * 0.28), 15 + r() * 9, col);
      }
    }
  }
  fill(g, '#1a2418', `M${x - 10} ${y}Q${x + w * 0.5} ${y - 10} ${x + w + 10} ${y}z`);
}

// ---------- Things on the floors ----------
export function toroStone(g, x, y, s = 1) {
  fill(g, '#7a808a', `M${x - 7 * s} ${y}h${14 * s}l-3 ${-30 * s}h${-8 * s}z`);
  rect(g, '#8e949e', x - 14 * s, y - 34 * s, 28 * s, 6 * s);
  rect(g, '#7a808a', x - 10 * s, y - 58 * s, 20 * s, 24 * s);
  rect(g, '#ffe0a0', x - 6 * s, y - 54 * s, 12 * s, 14 * s);
  fill(g, '#8e949e', `M${x - 20 * s} ${y - 58 * s}Q${x} ${y - 76 * s} ${x + 20 * s} ${y - 58 * s}z`);
  ell(g, '#8e949e', x, y - 72 * s, 4 * s, 4 * s);
  rect(g, 'rgba(255,255,255,.18)', x - 10 * s, y - 58 * s, 3 * s, 24 * s);
}
export function lampPost(g, x, y) {
  rect(g, '#1c1c1c', x - 2.5, y - 86, 5, 86);
  fill(g, '#ffe6a8', `M${x - 11} ${y - 86}h22l-4 -20h-14z`);
  strokeD(g, '#1c1c1c', 3, `M${x - 11} ${y - 86}h22l-4 -20h-14z`);
  fill(g, '#1c1c1c', `M${x - 14} ${y - 106}h28l-14 -10z`);
}
export function stall(g, x, y, w, col, r) {
  rect(g, C.wood, x, y - 44, w, 44);
  for (let i = x + 4; i < x + w; i += 11) rect(g, shade(C.wood, -0.15), i, y - 40, 1.4, 38);
  rect(g, C.plankTop, x, y - 48, w, 6);
  for (let i = 0; i < w / 14; i++) ell(g, ['#e0bc5a', '#d8543a', '#f0e4c8', '#82ae6a'][i % 4], x + 8 + i * 14, y - 54, 6, 6);
  line(g, '#3a2a1c', 4, [[x - 6, y - 64], [x - 6, y - 110]]);
  line(g, '#3a2a1c', 4, [[x + w + 6, y - 64], [x + w + 6, y - 110]]);
  const n = Math.round(w / 22);
  for (let i = 0; i < n; i++) {
    const sx = x - 12 + (i * (w + 24)) / n;
    const sw = (w + 24) / n;
    fill(g, i % 2 ? col : C.cream, `M${sx} ${y - 112}h${sw}v20q${-sw / 2} 8 ${-sw} 0z`);
  }
  rect(g, 'rgba(0,0,0,.25)', x - 12, y - 92, w + 24, 4);
}
export function bench(g, x, y, w) {
  rect(g, C.plank, x, y - 22, w, 8);
  rect(g, shade(C.plank, 0.25), x, y - 22, w, 2);
  rect(g, '#3a2a1c', x + 8, y - 14, 6, 14);
  rect(g, '#3a2a1c', x + w - 14, y - 14, 6, 14);
}
export function cat(g, x, y, f = 1) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  fill(g, '#1c1612', 'M0 0q2 -12 10 -12h12q6 0 6 -6l3 -5 2 6q2 8 -6 10q-2 7 -4 7zM0 -2q-10 -2 -8 -14');
  strokeD(g, '#1c1612', 2.4, 'M0 -2q-10 -2 -8 -14', 'round');
  ell(g, '#d8c060', 27, -15, 1.2, 1);
  g.restore();
}
export function heron(g, x, y) {
  line(g, '#c7ccd2', 2, [[x, y], [x, y - 24]]);
  line(g, '#c7ccd2', 2, [[x + 6, y], [x + 6, y - 24]]);
  fill(g, '#d8dce2', `M${x - 14} ${y - 24}q10 -18 28 -8q-8 8 -26 8zM${x + 12} ${y - 30}q4 -20 -4 -28q10 -2 12 4l14 2-14 3q-2 8 0 19`);
  fill(g, '#9aa2ac', `M${x - 14} ${y - 24}q10 -8 24 -6q-8 6 -24 6z`);
}
// A boat: hull, gunwale, a lantern pole if `lit` (its lantern is basin.js's, live).
export function boat(g, x, y, w) {
  fill(g, '#3a2618', `M${x} ${y - 14}Q${x + w * 0.1} ${y + 6} ${x + w * 0.3} ${y + 6}H${x + w * 0.85}Q${x + w} ${y + 2} ${x + w + 8} ${y - 18}L${x + w * 0.9} ${y - 10}H${x + 8}z`);
  fill(g, '#4e3422', `M${x + 4} ${y - 11}Q${x + w * 0.12} ${y - 2} ${x + w * 0.3} ${y - 2}H${x + w * 0.85}Q${x + w * 0.96} ${y - 5} ${x + w + 4} ${y - 15}L${x + w * 0.9} ${y - 10}H${x + 8}z`);
  line(g, '#a8805a', 3, [[x + 8, y - 11], [x + w * 0.9, y - 11]]);
  // Its keel line in the water.
  rect(g, 'rgba(0,0,0,.3)', x + w * 0.2, y + 4, w * 0.7, 3);
}
export function rock(g, pts, col = C.rock) {
  poly(g, col, pts);
  // The lit upper-left edge of the mass.
  g.save();
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.clip();
  // Strata: short sloping ledges (lit on top, shadowed under), a few cracks, darker toward its foot; never a flat face.
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const r = seedAt(x0, y0, 17);
  const big = (x1 - x0) * (y1 - y0) > 4000;
  if (big) {
    // Broad slabs, not scratches: each a rounded plane with a lit top band and a shadow under it (thin strokes read as scribble at a distance).
    for (let y = y0 + 20 + r() * 30; y < y1; y += 60 + r() * 50) {
      for (let x = x0 - r() * 80; x < x1; x += 110 + r() * 120) {
        const len = 90 + r() * 130;
        const h = 34 + r() * 30;
        const tilt = (r() - 0.5) * 18;
        const p = `M${x + 6} ${y}Q${x + len / 2} ${y + tilt / 2 - 4} ${x + len - 6} ${y + tilt}Q${x + len + 4} ${y + tilt + h / 2} ${x + len - 10} ${y + tilt + h}L${x + 10} ${y + h}Q${x - 4} ${y + h / 2} ${x + 6} ${y}z`;
        fill(g, shade(col, r() < 0.5 ? 0.05 : -0.05), p);
        fill(g, shade(col, 0.14), `M${x + 6} ${y}Q${x + len / 2} ${y + tilt / 2 - 4} ${x + len - 6} ${y + tilt}L${x + len - 10} ${y + tilt + 7}Q${x + len / 2} ${y + tilt / 2 + 3} ${x + 8} ${y + 7}z`);
        fill(g, shade(col, -0.2), `M${x + 10} ${y + h}L${x + len - 10} ${y + tilt + h}L${x + len - 14} ${y + tilt + h + 6}L${x + 14} ${y + h + 6}z`);
      }
    }
    g.fillStyle = vg(g, y0, y1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(6,8,14,.35)']]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    if (by < ay || bx < ax) continue;
    line(g, shade(col, 0.16), 5, [[ax, ay + 3], [bx, by + 3]]);
  }
  g.restore();
}
// A torii-like gate: two posts, a tie beam, a lintel and a little roof.
export function gatePosts(g, x0, x1, base, top) {
  for (const px of [x0, x1]) {
    rect(g, '#7a2a1e', px - 6, top, 12, base - top);
    rect(g, shade('#7a2a1e', 0.2), px - 6, top, 3, base - top);
    rect(g, '#2a1c14', px - 8, base - 12, 16, 12);
  }
  rect(g, '#7a2a1e', x0 - 14, top + 18, x1 - x0 + 28, 8);
}
// The waterfall's face: a sheet in bands, paler at the lip.
export function fallSheet(g, x0, x1, top, bottom, r) {
  // Moonlit, not lit: quiet behind play (a bright sheet pulled the eye off the floors).
  g.fillStyle = vg(g, top, bottom, [[0, '#a8b8c4'], [0.2, '#7e94a4'], [1, '#4e6474']]);
  g.beginPath();
  g.moveTo(x0, top);
  g.quadraticCurveTo(x0 - 10, (top + bottom) / 2, x0 + 20, bottom);
  g.lineTo(x1 - 10, bottom);
  g.quadraticCurveTo(x1 + 10, (top + bottom) / 2, x1, top);
  g.closePath();
  g.fill();
  for (let i = 0; i < (x1 - x0) / 8; i++) {
    const fx = x0 + 4 + i * 8 + r() * 4;
    strokeD(g, i % 3 ? 'rgba(220,232,240,.3)' : 'rgba(40,60,76,.4)', 1.6 + r(), `M${fx} ${top + 4}Q${fx - 6} ${(top + bottom) / 2} ${fx + 10} ${bottom}`);
  }
}
