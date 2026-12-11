// Larchfall's far land, "The Great Falls" (Nov 29, Adrian's pick of three; for the whole road, he asked for epic mountains and many more
// houses and decorations): far to near, a massif under alpenglow, a forested range, the escarpment with its tiered falls, cliff towns and
// rope bridges, the valley floor with the river, and a near wood. Baked once per screen sharpness; only the falls move. larchfall.js
// `drawLarchBack` places it (Ken's Rise keeps the old back). Every shape, colour, number and building mine, unseen by Adrian.
import { canvas, seeded, glow, vgrad, mix, TAU } from './paint.js';
import { bakeHenry, farTree } from './henry.js';

const PI = Math.PI;
const trace = (g, pts) => {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
};
const shape = (g, pts, fill) => {
  trace(g, pts);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
};
const seg = (g, color, w, pts) => {
  trace(g, pts);
  g.strokeStyle = color;
  g.lineWidth = w;
  g.stroke();
};
const ell = (g, color, x, y, rx, ry) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fill();
};
// A broken line through the points (midpoint displacement), so no edge in the land is ruled.
function jag(r, pts, rough, n = 4) {
  let a = rough;
  for (let k = 0; k < n; k++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      out.push([(ax + bx) / 2 + (r() - 0.5) * a * 0.6, (ay + by) / 2 + (r() - 0.5) * a], pts[i]);
    }
    pts = out;
    a *= 0.55;
  }
  return pts;
}
function layer(W, H, px, paint) {
  const c = canvas(Math.ceil(W * px), Math.ceil(H * px));
  const g = c.getContext('2d');
  g.scale(px, px);
  paint(g);
  return { c, W, H };
}
// Haze over what's painted, thicker toward the foot.
function haze(g, W, H, y0, rgb, a0, a1) {
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, y0, H, [[0, `rgba(${rgb},${a0})`], [1, `rgba(${rgb},${a1})`]]);
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Trees, houses, towers ----------
function pine(g, x, y, h, col, lit) {
  const w = h * 0.34;
  shape(g, [[x - w, y], [x - w * 0.42, y - h * 0.34], [x - w * 0.7, y - h * 0.34], [x - w * 0.22, y - h * 0.66], [x - w * 0.42, y - h * 0.66], [x, y - h], [x + w * 0.42, y - h * 0.66], [x + w * 0.22, y - h * 0.66], [x + w * 0.7, y - h * 0.34], [x + w * 0.42, y - h * 0.34], [x + w, y]], col);
  if (lit) shape(g, [[x + w * 0.04, y - h * 0.94], [x + w * 0.42, y - h * 0.66], [x + w * 0.16, y - h * 0.64], [x + w * 0.66, y - h * 0.34], [x + w * 0.32, y - h * 0.32], [x + w * 0.9, y - 1], [x + w * 0.3, y - 2]], lit);
}
const GREEN = { dark: ['#1d3535', '#24403c', '#2b4a40'], gold: ['#6e6430', '#877636'] };
// A wood from top(x) down `depth`: a dark mass, then rows of crowns, nearer rows over farther, gold larch in drifts, a few round crowns.
function wood(g, r, x0, x1, top, depth, s, tint = GREEN, rim = 'rgba(255,206,140,.32)') {
  const edge = [];
  for (let x = x0; x <= x1; x += 8) edge.push([x, top(x) + s * 0.7]);
  shape(g, [...edge, [x1, top(x1) + depth], [x0, top(x0) + depth]], tint.dark[0]);
  for (let row = 0; row * s * 0.62 < depth; row++) {
    for (let x = x0 + r() * s; x < x1; x += s * (0.5 + r() * 0.5)) {
      const y = top(x) + row * s * 0.62 + r() * s * 0.5 + s * 0.4;
      const drift = Math.sin(x / (s * 9) + row * 0.7) + Math.sin(x / (s * 23)) > 1.15;
      const h = s * (0.75 + r() * 0.65);
      if (r() < 0.08) {
        ell(g, tint.dark[2], x, y - h * 0.4, h * 0.36, h * 0.4);
        ell(g, rim, x + h * 0.1, y - h * 0.52, h * 0.18, h * 0.18);
      } else pine(g, x, y, h, drift ? tint.gold[r() < 0.5 ? 0 : 1] : tint.dark[Math.floor(r() * 3)], r() < 0.55 ? rim : null);
    }
  }
}
// A far house standing on (x, y): limewash, stone or timber walls, a steep roof with its sun side, lit windows, smoke.
function cot(g, r, x, y, s, smoke = r() < 0.4) {
  const w = (12 + r() * 9) * s;
  const two = r() < 0.4;
  const h = (two ? 15 : 9) * s;
  const wall = ['#c4b494', '#9a948a', '#8a6a4a'][Math.floor(r() * 3)];
  const roofc = ['#a8844a', '#6a4a3a', '#8a4a34', '#4e5466'][Math.floor(r() * 4)];
  g.fillStyle = wall;
  g.fillRect(x - w / 2, y - h, w, h + 1);
  g.fillStyle = 'rgba(16,20,44,.34)';
  g.fillRect(x - w / 2, y - h, w * 0.36, h + 1);
  if (two) {
    g.fillStyle = '#4a3426';
    g.fillRect(x - w / 2 - 0.8 * s, y - h * 0.55, w + 1.6 * s, 1.4 * s);
    for (let k = 1; k < 3; k++) g.fillRect(x - w / 2 + (w * k) / 3, y - h, 1 * s, h * 0.45);
  }
  const rh = (7 + r() * 5) * s;
  const o = 2.4 * s;
  shape(g, [[x - w / 2 - o, y - h + s], [x - w * 0.22, y - h - rh], [x + w * 0.22, y - h - rh], [x + w / 2 + o, y - h + s]], roofc);
  shape(g, [[x, y - h - rh], [x + w * 0.22, y - h - rh], [x + w / 2 + o, y - h + s], [x + w * 0.08, y - h + s]], 'rgba(255,204,140,.24)');
  g.fillStyle = 'rgba(14,16,34,.4)';
  g.fillRect(x - w / 2, y - h + s, w, 1.6 * s);
  for (let k = 0; k < (two ? 4 : 2); k++) {
    g.fillStyle = r() < 0.65 ? '#ffd078' : '#2c2a34';
    g.fillRect(x - w * 0.3 + (k % 2) * w * 0.42, y - h * (k < 2 ? (two ? 0.36 : 0.68) : 0.86), 2.4 * s, 2.8 * s);
  }
  if (smoke) {
    const cx = x + w * 0.24;
    g.fillStyle = '#5c565a';
    g.fillRect(cx - 1.4 * s, y - h - rh - 2 * s, 2.8 * s, rh * 0.8);
    for (let q = 0; q < 6; q++) glow(g, '206,208,224', cx + q * q * 0.35 * s, y - h - rh - (4 + q * 6) * s, (2 + q * 1.3) * s, 0.24 - q * 0.032);
  }
}
// A stone tower with a spire, its windows lit; `fire` puts a beacon on it instead.
function tower(g, x, y, w, h, fire = false) {
  shape(g, [[x - w / 2 - 1.5, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 + 1.5, y]], '#8e8a8c');
  shape(g, [[x - w / 2 - 1.5, y], [x - w / 2, y - h], [x - w * 0.1, y - h], [x - w * 0.1, y]], 'rgba(20,24,52,.38)');
  g.fillStyle = '#5a5660';
  g.fillRect(x - w / 2 - 2, y - h - 3, w + 4, 4);
  g.fillStyle = '#ffd078';
  for (let k = 0; k < 3; k++) g.fillRect(x + (k % 2 ? -1 : w * 0.12), y - h + 7 + k * (h / 4), 2, 3.4);
  if (fire) {
    for (let k = 0; k < 4; k++) g.fillRect(x - w / 2 - 1 + (k * (w + 2)) / 3.4, y - h - 7, 2.6, 4);
    // 'cold': one of the beacons that light as you come (`BEACONS`), its fire drawn live.
    if (fire === 'cold') return;
    glow(g, '255,170,80', x, y - h - 9, 22, 0.75);
    shape(g, [[x - 3, y - h - 4], [x - 1, y - h - 12], [x + 1, y - h - 8], [x + 2.5, y - h - 15], [x + 4, y - h - 4]], '#ffc860');
    return;
  }
  shape(g, [[x - w / 2 - 3, y - h - 2], [x, y - h - w * 1.5], [x + w / 2 + 3, y - h - 2]], '#5a3a34');
  shape(g, [[x, y - h - w * 1.5], [x + w / 2 + 3, y - h - 2], [x + w * 0.08, y - h - 2]], 'rgba(255,200,140,.28)');
  seg(g, '#2a2028', 1, [[x, y - h - w * 1.5], [x, y - h - w * 1.5 - 8]]);
  shape(g, [[x, y - h - w * 1.5 - 8], [x + 9, y - h - w * 1.5 - 5.5], [x, y - h - w * 1.5 - 3]], '#c8a040');
}

// ---------- The beacons (Nov 30) ----------
// The chain that carries word of you to King Henry's palace (henry.js): [x, y of the fire, which step it lights at, foot of its post
// (none: it sits on a tower)]. Two lines run in from either side and meet at the palace, which answers last (`PALACE_GLOW`).
export const BEACONS = [[790, 168, 0, 186], [1750, 150, 0, 167], [990, 74, 1, 92], [1590, 35, 1, 0]];
const PALACE_GLOW = [1200, -20, 2];
const BEACON_STEP = 1400;
// An iron basket on a pole, on the crag's crown.
function brazier(g, x, y, base) {
  seg(g, '#1e1a1e', 1.6, [[x, base], [x, y + 4]]);
  seg(g, '#1e1a1e', 0.8, [[x - 4, base], [x, y + 10], [x + 4, base]]);
  shape(g, [[x - 4.5, y], [x + 4.5, y], [x + 2.5, y + 4.5], [x - 2.5, y + 4.5]], '#2a2228');
}
// The fires, live: each flares as it catches, then burns; t0 is when the chain started (null: not yet). ox, oy: the layer's tile.
export function drawBeacons(g, ox, oy, l, r, now, t0) {
  if (t0 == null) return;
  for (const [x, y, k] of BEACONS) {
    const t = now - t0 - k * BEACON_STEP;
    const X = ox + x;
    if (t < 0 || X < l - 60 || X > r + 60) continue;
    const Y = oy + y;
    const grow = Math.min(1, t / 700);
    const f = 0.85 + 0.1 * Math.sin(now / 80 + x) + 0.05 * Math.sin(now / 33 + x * 2);
    if (t < 600) glow(g, '255,226,160', X, Y - 4, 46 * (1 - t / 600) + 8, 0.85 * (1 - t / 600));
    glow(g, '255,150,60', X, Y - 5, 30 * grow * f, 0.7);
    const h = 9 * grow * f;
    shape(g, [[X - 3.2, Y], [X - 1.6, Y - h * 0.7], [X - 0.2, Y - h * 0.45], [X + 0.8, Y - h], [X + 2.2, Y - h * 0.5], [X + 3.2, Y]], '#ffc050');
    shape(g, [[X - 1.4, Y], [X, Y - h * 0.55], [X + 1.4, Y]], '#fff0b0');
  }
  // The palace answers: a slow gold swell round the dome, then it holds.
  const [px, py, pk] = PALACE_GLOW;
  const t = now - t0 - pk * BEACON_STEP;
  const X = ox + px;
  if (t > 0 && X > l - 200 && X < r + 200) {
    const u = Math.min(1, t / 2500);
    glow(g, '255,190,90', X, oy + py, 160, 0.34 * u + 0.4 * Math.max(0, 1 - Math.abs(t - 1200) / 1200));
  }
}

// ---------- Mountains ----------
// A range W wide (it repeats, so it starts and ends at `base`): each summit has its own broken spur, lit flank and shaded flank, gullies,
// and a snow cap with tongues running down. o: { base, peaks: [[x, y]], col, lit, shade, snow, snowShade, haze, rim }.
function range(g, r, W, H, o) {
  const ctrl = [[0, o.base]];
  const tops = [];
  for (const [i, [x, y]] of o.peaks.entries()) {
    if (i) {
      const [px, py] = o.peaks[i - 1];
      ctrl.push([mix(px, x, 0.4 + r() * 0.2), mix(Math.max(py, y), o.base, 0.35 + r() * 0.35)]);
    }
    tops.push(ctrl.length);
    ctrl.push([x, y]);
  }
  ctrl.push([W, o.base]);
  const runs = [];
  for (let i = 1; i < ctrl.length; i++) runs.push(jag(r, [ctrl[i - 1], ctrl[i]], Math.min(48, Math.abs(ctrl[i][0] - ctrl[i - 1][0]) * 0.2)));
  const line = runs.flatMap((q, i) => (i ? q.slice(1) : q));
  const outline = () => {
    trace(g, [[0, H], ...line, [W, H]]);
    g.closePath();
  };
  outline();
  g.fillStyle = vgrad(g, 0, H, [[0, o.col[0]], [1, o.col[1]]]);
  g.fill();
  g.save();
  outline();
  g.clip();
  for (const t of tops) {
    const [px, py] = ctrl[t];
    const left = runs[t - 1];
    const right = runs[t];
    const spur = jag(r, [[px, py], [px + (r() - 0.65) * 70, mix(py, o.base, 0.4)], [px + (r() - 0.6) * 60, mix(py, o.base, 0.75)], [px + (r() - 0.7) * 120, o.base + 70]], 26);
    shape(g, [...left, ...spur.slice(1), [ctrl[t - 1][0], H], ctrl[t - 1]], o.shade);
    shape(g, [...right, [ctrl[t + 1][0], H], ...spur.slice().reverse()], o.lit);
    // Ribs down both flanks.
    for (const [run, dir] of [[left, -1], [right, 1]]) {
      for (let k = 0; k < 3; k++) {
        const [ax, ay] = run[Math.floor((0.15 + r() * 0.7) * (run.length - 1))];
        const len = 40 + r() * 110;
        const rib = jag(r, [[ax, ay], [ax + (r() - 0.6) * 40, ay + len]], 16, 3);
        shape(g, [...rib, [ax + dir * (8 + r() * 14), ay + len * 0.8], [ax + dir * 5, ay + 6]], dir > 0 ? 'rgba(30,40,88,.22)' : 'rgba(255,214,180,.1)');
      }
    }
    if (!o.snow) continue;
    // The cap: the ridge near the summit, closed by a ragged foot that runs down in tongues.
    const depth = (o.base - py) * (0.3 + r() * 0.14);
    const crown = [...left, ...right.slice(1)].filter(([, y]) => y < py + depth);
    if (crown.length < 3) continue;
    const a = crown[0][0];
    const b = crown[crown.length - 1][0];
    const foot = [];
    for (let x = b; x > a; ) {
      const reach = Math.max(0, 1 - Math.abs(x - px) / Math.max(1, b - a));
      const step = 5 + r() * 15;
      foot.push([x, py + depth * (0.5 + r() * 0.3)]);
      if (r() < 0.6) foot.push([x - step * (0.3 + r() * 0.4), py + depth * (0.85 + r() * r() * 1.6 * reach)]);
      x -= step;
    }
    foot.push([a, py + depth * 0.7]);
    const cap = [...crown, ...foot];
    shape(g, cap, o.snow);
    g.save();
    trace(g, cap);
    g.clip();
    shape(g, [[a - 60, py - 20], [px, py - 4], ...spur.slice(1), [a - 60, o.base]], o.snowShade);
    g.restore();
  }
  g.fillStyle = vgrad(g, o.base - 150, H, [[0, `rgba(${o.haze},0)`], [0.55, `rgba(${o.haze},.62)`], [1, `rgba(${o.haze},.75)`]]);
  g.fillRect(0, 0, W, H);
  g.restore();
  // The sun along the ridges that face it.
  g.strokeStyle = o.rim;
  g.lineWidth = 1.3;
  g.beginPath();
  for (let i = 0; i < line.length - 1; i++) {
    if (line[i + 1][1] > line[i][1]) {
      g.moveTo(line[i][0], line[i][1]);
      g.lineTo(line[i + 1][0], line[i + 1][1]);
    }
  }
  g.stroke();
}

// ---------- The escarpment and its falls ----------
// A crag from `top` to `foot`: broken sides, a lit face and a shaded one, standing ribs, ledges with growth on them, a wooded crown.
// Returns the ledge line at a height, so towns can sit on it.
function crag(g, r, x, top, foot, wTop, wFoot) {
  const L = jag(r, [[x - wTop / 2, top + 8], [x - wTop / 2 - 16, mix(top, foot, 0.32)], [x - wFoot / 2 + 18, mix(top, foot, 0.68)], [x - wFoot / 2, foot]], 30);
  const R = jag(r, [[x + wTop / 2, top + 6], [x + wTop / 2 + 22, mix(top, foot, 0.36)], [x + wFoot / 2 - 12, mix(top, foot, 0.7)], [x + wFoot / 2, foot]], 30);
  const crest = jag(r, [[x - wTop / 2, top + 8], [x - wTop * 0.2, top - 6], [x + wTop * 0.12, top + 3], [x + wTop / 2, top + 6]], 14);
  const body = [...crest, ...R.slice(1), ...L.slice().reverse()];
  shape(g, body, vgrad(g, top, foot, [[0, '#8a8088'], [0.45, '#635f72'], [1, '#3e4258']]));
  g.save();
  trace(g, body);
  g.clip();
  // The face broken into blocks of rock, each its own shape and lean: a shadow under and left, a lit cap toward the sun.
  for (let by = top - 10; by < foot; by += 30) {
    for (let bx = x - wFoot / 2 - 20 + r() * 30; bx < x + wFoot / 2 + 20; bx += 24 + r() * 30) {
      const cx = bx + (r() - 0.5) * 16;
      const cy = by + r() * 26;
      const w = 12 + r() * 22;
      const h = 12 + r() * 30;
      const lean = (r() - 0.4) * 14;
      const P = (u, v) => [cx + u * w + v * lean + (r() - 0.5) * 6, cy + v * h + (r() - 0.5) * 6];
      const block = [P(-0.7, -0.4), P(-0.1, -0.9), P(0.7, -0.6), P(0.9, 0.2), P(0.4, 0.9), P(-0.5, 0.7)];
      shape(g, block.map(([px, py]) => [px - 4, py + 5]), 'rgba(16,18,42,.26)');
      shape(g, block, `rgba(${r() < 0.5 ? '146,132,140' : '104,104,132'},.42)`);
      if (r() < 0.75) shape(g, [block[0], block[1], block[2], block[3], P(0.3, -0.25), P(-0.3, -0.3)], 'rgba(255,200,148,.2)');
    }
  }
  for (let k = 0; k < wTop / 50; k++) {
    const sx = x - wTop / 2 + r() * wTop;
    const sy = top + 20 + r() * (foot - top - 60);
    seg(g, 'rgba(20,18,38,.4)', 1, jag(r, [[sx, sy], [sx + (r() - 0.5) * 50, sy + 26 + r() * 40]], 18, 3));
  }
  // Ledges: short, broken, never the whole face: a lit lip, its shadow under it, bushes and a pine or two.
  for (let k = 0; k < Math.round((wTop * (foot - top)) / 4200); k++) {
    const lw = 18 + r() * 46;
    const lx = x - wFoot / 2 + r() * (wFoot - lw);
    const ly = mix(top + 26, foot - 30, r());
    const lip = jag(r, [[lx, ly], [lx + lw / 2, ly - 3 - r() * 3], [lx + lw, ly + 2]], 6, 3);
    shape(g, [...lip, ...lip.slice().reverse().map(([px, py], i) => [px - 2, py + 5 + 5 * Math.sin((i / lip.length) * PI)])], 'rgba(16,18,40,.42)');
    seg(g, 'rgba(255,214,166,.5)', 1.3, lip);
    for (let q = 0; q < lw / 7; q++) {
      const bx = lx + r() * lw;
      if (r() < 0.24) farTree(g, bx, ly, 9 + r() * 8, '#24403c', 'rgba(255,206,140,.35)', r() < 0.3);
      else ell(g, ['#2c4a3a', '#3e5a3e', '#70662e'][Math.floor(r() * 3)], bx, ly - 2, 3 + r() * 4, 2.4 + r() * 3);
    }
  }
  // The sun on the right edge, the left falling into shade.
  shape(g, [...R, ...R.slice().reverse().map(([px, py], i) => [px - 12 - 8 * Math.sin(i * 0.9), py])], 'rgba(255,190,140,.2)');
  shape(g, [...L, ...L.slice().reverse().map(([px, py], i) => [px + 20 + 9 * Math.sin(i * 0.7), py])], 'rgba(16,20,50,.34)');
  g.restore();
  seg(g, 'rgba(255,214,170,.6)', 1.2, R);
  // Dec 5 (Adrian: full trees, clean, with trunks): a few whole trees along the top in two ranks, not a cropped wood.
  grove(g, r, x - wTop / 2 + 6, x + wTop / 2 - 6, (q) => top + 1 + Math.sin(q / 23) * 1.5);
}
// A fall from (x, y0) to y1, w0 wide at the lip and w1 at the foot, bowing out of the rock; foam and spray where it lands. Kept in
// `falls` so its water can move.
function fall(g, r, falls, x, y0, y1, w0, w1, lean = 0) {
  const side = (k) => jag(r, [[x + (k * w0) / 2, y0], [x + k * mix(w0, w1, 0.3) * 0.62 + lean * 0.4, mix(y0, y1, 0.36)], [x + k * mix(w0, w1, 0.7) * 0.46 + lean * 0.8, mix(y0, y1, 0.72)], [x + (k * w1) / 2 + lean, y1]], 3 + w0 * 0.12, 4);
  const left = side(-1);
  const right = side(1);
  const path = (dx) => {
    trace(g, [...left, ...right.slice().reverse()].map(([px, py]) => [px + dx, py]));
    g.closePath();
  };
  path(-4);
  g.fillStyle = 'rgba(14,18,44,.4)';
  g.fill();
  path(0);
  g.fillStyle = vgrad(g, y0, y1, [[0, '#f2f6fa'], [0.6, '#c2d6e6'], [1, '#e6eef6']]);
  g.fill();
  g.save();
  path(0);
  g.clip();
  for (let k = 0; k < w1 * 0.9; k++) {
    const u = r() - 0.5;
    const ya = mix(y0, y1, r());
    const len = 8 + r() * 26;
    seg(g, r() < 0.5 ? 'rgba(96,140,184,.42)' : 'rgba(255,255,255,.8)', 0.7 + r(), [[x + u * mix(w0, w1, (ya - y0) / (y1 - y0)) + lean * ((ya - y0) / (y1 - y0)), ya], [x + u * mix(w0, w1, (ya + len - y0) / (y1 - y0)) + lean * ((ya + len - y0) / (y1 - y0)), ya + len]]);
  }
  g.restore();
  // Dark rock nosing into the lip and breaking the stream lower down.
  const nub = (nx, ny, nr) => {
    const pts = Array.from({ length: 7 }, (_, i) => [nx + Math.cos((i / 7) * TAU) * nr * (0.7 + r() * 0.6), ny + Math.sin((i / 7) * TAU) * nr * 0.66 * (0.7 + r() * 0.6)]);
    shape(g, pts, '#66617a');
    shape(g, [pts[4], pts[5], pts[6], pts[0], [nx, ny]], 'rgba(255,200,150,.34)');
    for (let q = -1; q <= 1; q += 2) seg(g, 'rgba(255,255,255,.8)', 1.4, [[nx + q * nr * 0.6, ny - nr * 0.4], [nx + q * nr * 1.1, ny + nr * 0.8], [nx + q * nr * 1.2, ny + nr * 2]]);
  };
  seg(g, 'rgba(255,240,214,.9)', 1.4, jag(r, [[x - w0 / 2 - 1, y0], [x + w0 / 2 + 1, y0]], 5, 3));
  for (const u of [-0.56, 0.52]) nub(x + u * w0 + (r() - 0.5) * 4, y0 + r() * 4, 2 + w0 * (0.03 + r() * 0.1));
  if (w0 > 24) {
    nub(x + (r() - 0.5) * w0 * 0.4, y0 + 2 + r() * 6, 2 + w0 * (0.02 + r() * 0.08));
    nub(x + lean * 0.5 + (r() - 0.5) * w1 * 0.5, mix(y0, y1, 0.45 + r() * 0.2), 4 + w0 * 0.08);
  }
  for (let k = 0; k < w1 * 0.8; k++) {
    const u = r() - 0.5;
    const fx = x + lean + u * w1 * 1.5;
    const fy = y1 + 4 - r() * r() * (8 + w1 * 0.2) * (1 - Math.abs(u));
    const n = 1 + r() * 3.4;
    shape(g, [[fx - n * 1.6, fy], [fx - n * 0.3, fy - n], [fx + n * 0.6, fy - n * 0.5], [fx + n * 1.7, fy + n * 0.3], [fx, fy + n * 0.7]], `rgba(240,246,252,${(0.4 + r() * 0.45).toFixed(2)})`);
  }
  glow(g, '230,238,248', x + lean, y1 - 2, w1 * 1.6, 0.62, w1 * 0.55 + 8);
  falls.push({ x, y0, y1, w0, w1, lean });
}
// A rope bridge sagging from a to b, its planks, hangers and two lanterns.
function rope(g, [ax, ay], [bx, by], sag) {
  const at = (u, up) => [mix(ax, bx, u), mix(ay, by, u) + 4 * sag * u * (1 - u) - up];
  const line = (up) => Array.from({ length: 25 }, (_, i) => at(i / 24, up));
  seg(g, '#2c2026', 2.6, line(0));
  seg(g, 'rgba(222,184,130,.8)', 1, line(1.4));
  seg(g, '#2c2026', 0.8, line(9));
  for (let k = 1; k < 18; k++) seg(g, 'rgba(44,32,38,.8)', 0.6, [at(k / 18, 0), at(k / 18, 9)]);
  for (const u of [0.28, 0.72]) {
    const [x, y] = at(u, 6);
    glow(g, '255,190,100', x, y, 9, 0.75);
    g.fillStyle = '#ffd890';
    g.fillRect(x - 1, y - 1.4, 2, 2.8);
  }
}
// A hamlet on a shelf of planks against the rock, on struts.
function shelf(g, r, x0, x1, y, n) {
  for (let x = x0 + 6; x < x1; x += 22) {
    seg(g, '#3a2a24', 2, [[x, y + 2], [x - 9, y + 20 + r() * 6]]);
    seg(g, '#3a2a24', 1.4, [[x, y + 2], [x + 1, y + 14]]);
  }
  shape(g, [[x0 - 3, y], [x1 + 3, y - 1], [x1, y + 4], [x0, y + 4]], '#6e4c34');
  seg(g, 'rgba(255,212,160,.65)', 1, [[x0 - 3, y], [x1 + 3, y - 1]]);
  for (let k = 0; k < n; k++) cot(g, r, mix(x0 + 10, x1 - 10, n > 1 ? k / (n - 1) : 0.5) + (r() - 0.5) * 6, y, 0.85 + r() * 0.25);
  for (let x = x0; x <= x1; x += 6) seg(g, '#3a2a24', 0.7, [[x, y - 3.5], [x, y]]);
  seg(g, '#3a2a24', 0.8, [[x0, y - 3.5], [x1, y - 4]]);
}
function windmill(g, x, y) {
  shape(g, [[x - 11, y], [x - 7, y - 30], [x + 7, y - 30], [x + 11, y]], '#b4a68c');
  shape(g, [[x - 11, y], [x - 7, y - 30], [x - 1, y - 30], [x - 1, y]], 'rgba(20,24,52,.34)');
  shape(g, [[x - 10, y - 29], [x, y - 40], [x + 10, y - 29]], '#6a4030');
  g.fillStyle = '#ffd078';
  g.fillRect(x - 1.5, y - 13, 3, 4.5);
  for (let k = 0; k < 4; k++) {
    g.save();
    g.translate(x + 1, y - 28);
    g.rotate(0.4 + (k * PI) / 2);
    seg(g, '#2e2222', 1.6, [[0, 0], [30, 0]]);
    shape(g, [[7, 1], [30, 1], [28, 9], [9, 7]], 'rgba(214,196,160,.92)');
    for (let q = 11; q < 29; q += 5) seg(g, 'rgba(60,40,30,.6)', 0.6, [[q, 1], [q, 8]]);
    g.restore();
  }
}
// The town along a crown: houses in two ranks and a few trees.
function town(g, r, x0, x1, y, n) {
  for (let k = 0; k < n; k++) cot(g, r, mix(x0, x1, (k + 0.5) / n) + (r() - 0.5) * 10, y - 9 - r() * 7, 0.8);
  for (let k = 0; k < n; k++) cot(g, r, mix(x0, x1, k / n) + r() * 12, y + r() * 4, 1);
  for (let k = 0; k < n; k++) farTree(g, mix(x0, x1, r()), y + 6, 13 + r() * 8, GREEN.dark[Math.floor(r() * 3)], 'rgba(255,206,140,.3)', r() < 0.35);
}
// Whole trees along top(x), spaced, the back rank smaller, nearer ones over farther, gold larch now and then.
function grove(g, r, x0, x1, top) {
  const list = [];
  for (const [step, dy, hs] of [[10, -3, 0.85], [8, 3, 1]]) {
    for (let x = x0 + r() * step; x < x1; x += step * (0.7 + r() * 0.8)) list.push([x, top(x) + dy + r() * 3, (13 + r() * 9) * hs, r() < 0.3]);
  }
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h, round] of list) farTree(g, x, y, h, r() < 0.18 ? GREEN.gold[r() < 0.5 ? 0 : 1] : GREEN.dark[Math.floor(r() * 3)], r() < 0.7 ? 'rgba(255,206,140,.3)' : null, round);
}
// The landmark: W 3600. The Great Falls stand at 1200 (on screen from the gorge's bridge), a keep and its fall at 2750, a beacon on
// its crag at 250.
function falls3(g, r, W, H, falls) {
  const hill = (x) => 236 + 30 * Math.sin((x / W) * TAU * 3 + 1) + 16 * Math.sin((x / W) * TAU * 8);
  wood(g, r, 0, W, hill, H - 200, 11);
  // The far hills sit back: hazed before the crags go over them.
  haze(g, W, H, 180, '128,150,186', 0.5, 0.4);

  crag(g, r, 250, 190, 440, 70, 190);
  tower(g, 250, 188, 16, 46, true);
  cot(g, r, 222, 196, 1);
  cot(g, r, 282, 197, 0.9);

  // The Great Falls.
  crag(g, r, 1205, 104, 440, 330, 430);
  crag(g, r, 760, 186, 440, 130, 250);
  crag(g, r, 1690, 168, 440, 150, 260);
  crag(g, r, 945, 92, 440, 200, 260);
  crag(g, r, 1490, 66, 440, 220, 290);
  fall(g, r, falls, 1200, 103, 210, 46, 58);
  fall(g, r, falls, 1196, 214, 304, 66, 82, 6);
  fall(g, r, falls, 1206, 308, 410, 96, 128, -4);
  fall(g, r, falls, 1128, 108, 214, 7, 12, -6);
  fall(g, r, falls, 1278, 106, 306, 6, 14, 8);
  fall(g, r, falls, 1004, 120, 288, 13, 22, 5);
  fall(g, r, falls, 1586, 112, 352, 11, 24, -6);
  fall(g, r, falls, 742, 200, 366, 8, 17, 3);
  town(g, r, 868, 978, 92, 7);
  windmill(g, 1032, 98);
  town(g, r, 1406, 1566, 66, 9);
  tower(g, 1476, 62, 17, 54);
  tower(g, 1590, 70, 11, 30, 'cold');
  for (const [x, y, , base] of BEACONS) if (base) brazier(g, x, y, base);
  town(g, r, 712, 806, 186, 4);
  town(g, r, 1640, 1740, 168, 5);
  // Nov 30: the falls' crown is King Henry's palace now (henry.js, laid over this layer sharper than it).
  shelf(g, r, 860, 976, 200, 5);
  shelf(g, r, 1420, 1548, 172, 5);
  shelf(g, r, 1300, 1382, 258, 3);
  shelf(g, r, 1040, 1108, 286, 3);
  shelf(g, r, 1460, 1556, 300, 4);
  shelf(g, r, 880, 950, 324, 3);
  rope(g, [976, 200], [1150, 192], 16);
  rope(g, [1252, 176], [1420, 172], 18);
  rope(g, [1108, 286], [1300, 258], 22);
  rope(g, [806, 238], [880, 232], 8);
  rope(g, [1556, 300], [1652, 268], 12);
  // The stair cut up the right crag, a lantern at each turn.
  const stair = [[1380, 400], [1440, 372], [1404, 340], [1458, 314]];
  seg(g, '#d0ac80', 1.6, stair);
  seg(g, 'rgba(26,20,34,.7)', 2.4, stair.map(([x, y]) => [x, y + 2.4]));
  for (const [x, y] of stair) glow(g, '255,190,100', x, y - 3, 8, 0.7);

  // The keep on its rock, its own fall below the gate.
  crag(g, r, 2660, 170, 440, 130, 260);
  crag(g, r, 2800, 112, 440, 170, 250);
  g.fillStyle = '#8a8690';
  g.fillRect(2736, 80, 128, 34);
  g.fillStyle = 'rgba(20,24,52,.3)';
  g.fillRect(2736, 80, 44, 34);
  for (let x = 2736; x < 2862; x += 12) {
    g.fillStyle = '#8a8690';
    g.fillRect(x, 74, 7, 7);
  }
  tower(g, 2740, 112, 22, 66);
  tower(g, 2864, 112, 22, 58);
  tower(g, 2800, 92, 30, 66);
  g.fillStyle = '#ffd078';
  for (let x = 2756; x < 2850; x += 14) g.fillRect(x, 94, 3, 5);
  g.fillStyle = '#2a2028';
  g.beginPath();
  g.arc(2800, 104, 8, PI, 0);
  g.lineTo(2808, 114);
  g.lineTo(2792, 114);
  g.fill();
  fall(g, r, falls, 2800, 116, 250, 14, 24, -3);
  fall(g, r, falls, 2794, 254, 404, 28, 52, 4);
  fall(g, r, falls, 2640, 182, 380, 7, 16, -4);
  town(g, r, 2610, 2710, 170, 5);
  shelf(g, r, 2700, 2766, 250, 3);
  shelf(g, r, 2842, 2912, 222, 3);
  rope(g, [2712, 170], [2738, 150], 6);
  rope(g, [2766, 250], [2842, 222], 16);

  // Between the groups: hill farms and a lookout.
  for (const [x, n] of [[430, 4], [2050, 6], [2290, 3], [3120, 5], [3420, 4]]) town(g, r, x, x + n * 22, hill(x) + 30, n);
  tower(g, 2140, hill(2140) + 20, 12, 40);

  // The spray and mist the falls throw, and the crags' feet lost in it.
  haze(g, W, H, 300, '150,170,204', 0, 0.85);
  for (const [x, w] of [[1200, 330], [760, 140], [1590, 150], [2795, 200], [250, 130], [2100, 260], [3300, 240]]) glow(g, '214,224,244', x, 412, w, 0.5, 34);
  haze(g, W, H, 0, '112,134,184', 0.2, 0.2);
  haze(g, W, H, 0, '146,164,200', 0.3, 0.35); // Dec 5: more fog behind the village (Adrian)
}

// ---------- The valley floor ----------
function floor(g, r, W, H) {
  const lip = (x) => 34 + 15 * Math.sin((x / W) * TAU * 4) + 9 * Math.sin((x / W) * TAU * 11) + 5 * Math.sin((x / W) * TAU * 29);
  const edge = [];
  for (let x = 0; x <= W; x += 10) edge.push([x, lip(x)]);
  shape(g, [...edge, [W, H], [0, H]], vgrad(g, 20, H, [[0, '#5c7462'], [0.4, '#425c4a'], [1, '#253c34']]));
  wood(g, r, 0, W, (x) => lip(x) - 9, 16, 10);
  // Fields: soft irregular patches with furrows following their own curve, hedges round them.
  for (let k = 0; k < 150; k++) {
    const x = r() * W;
    const y = 40 + r() * 110;
    const w = 24 + r() * 50;
    const h = 5 + r() * 9;
    const patch = jag(r, [[x - w, y], [x - w * 0.3, y - h], [x + w * 0.8, y - h * 0.6], [x + w, y + h * 0.3], [x + w * 0.1, y + h], [x - w, y]], 6, 2);
    shape(g, patch, ['#7c8456', '#9a8c50', '#5e7c50', '#6c8a5c', '#8a7048', '#a89a5c'][Math.floor(r() * 6)]);
    for (let q = -1; q <= 1; q++) seg(g, 'rgba(40,44,24,.28)', 0.7, [[x - w * 0.7, y + q * h * 0.4], [x, y + q * h * 0.4 - 2], [x + w * 0.7, y + q * h * 0.4]]);
    for (let q = 0; q < 5; q++) ell(g, '#253c30', x - w + r() * w * 2, y + h * 0.8, 2 + r() * 2.4, 2 + r() * 2);
  }
  // The river from the falls' pool, winding and widening, holding the sunrise.
  const mid = (x) => 68 + 24 * Math.sin((x / W) * TAU * 5 + 0.6) + 13 * Math.sin((x / W) * TAU * 11);
  const wide = (x) => 4 + 9 * Math.max(0, Math.sin((x / W) * TAU * 4 + 1)) + 2 * Math.sin((x / W) * TAU * 23);
  const bank = (s, extra) => Array.from({ length: W / 10 + 1 }, (_, i) => [i * 10, mid(i * 10) + s * (wide(i * 10) + extra)]);
  shape(g, [...bank(-1, 3), ...bank(1, 3).reverse()], '#2e4436');
  shape(g, [...bank(-1, 0), ...bank(1, 0).reverse()], '#7c9cbc');
  for (let x = 0; x < W; x += 7 + r() * 12) seg(g, r() < 0.6 ? 'rgba(255,216,150,.85)' : 'rgba(220,236,255,.7)', 1, [[x, mid(x) + (r() - 0.5) * wide(x)], [x + 4 + r() * 12, mid(x + 8) + (r() - 0.5) * wide(x)]]);
  // Stone bridges over it, boats with their lanterns.
  for (const bx of [380, 1240, 2080, 2900]) {
    const y = mid(bx) + wide(bx);
    g.fillStyle = '#9a9290';
    g.beginPath();
    g.moveTo(bx - 30, y);
    g.quadraticCurveTo(bx, y - 34, bx + 30, y);
    g.lineTo(bx + 20, y + 1);
    g.arc(bx, y + 1, 13, 0, PI, true);
    g.closePath();
    g.fill();
    seg(g, 'rgba(255,214,164,.75)', 1.2, [[bx - 30, y - 1], [bx - 13, y - 14], [bx, y - 17], [bx + 13, y - 14], [bx + 30, y - 1]]);
  }
  for (const bx of [140, 700, 1100, 1420, 1760, 2440, 2720, 3300]) {
    const y = mid(bx) + 1;
    shape(g, [[bx - 9, y - 2], [bx + 10, y - 2], [bx + 6, y + 2], [bx - 6, y + 2]], '#3a2a26');
    seg(g, '#3a2a26', 0.8, [[bx, y - 2], [bx, y - 12]]);
    shape(g, [[bx + 1, y - 11], [bx + 8, y - 4], [bx + 1, y - 4]], '#d8c8a4');
    glow(g, '255,186,96', bx - 6, y - 4, 7, 0.8);
  }
  // Villages along the banks, farms with haystacks between, then the woods closing in toward the near edge.
  for (const [x, n, below] of [[210, 6, 1], [560, 4, 0], [960, 9, 1], [1500, 7, 0], [1880, 5, 1], [2280, 8, 0], [2640, 4, 1], [3140, 9, 0], [3480, 4, 1]]) {
    const y = below ? mid(x) + 34 : mid(x) - 14;
    town(g, r, x - n * 9, x + n * 9, y, n);
  }
  for (let k = 0; k < 26; k++) {
    const x = r() * W;
    const y = 100 + r() * 40;
    cot(g, r, x, y, 1.15);
    for (let q = 0; q < 2; q++) {
      ell(g, '#c0a45a', x + 18 + q * 9, y - 2, 4, 5);
      ell(g, 'rgba(255,224,150,.5)', x + 19.4 + q * 9, y - 4, 1.8, 2.4);
    }
  }
  wood(g, r, 0, W, (x) => 136 + 26 * Math.sin((x / W) * TAU * 5 + 2) + 12 * Math.sin((x / W) * TAU * 13), H - 110, 13);
  haze(g, W, H, 10, '128,150,190', 0.5, 0.2);
}

// ---------- The near wood ----------
function near(g, r, W, H) {
  const hill = (x) => 60 + 22 * Math.sin((x / W) * TAU * 3 + 1.1) + 12 * Math.sin((x / W) * TAU * 7);
  const tint = { dark: ['#132428', '#182c2e', '#1f3634'], gold: ['#544a24', '#66582a'] };
  wood(g, r, 0, W, hill, H - 50, 24, tint, 'rgba(255,196,130,.3)');
  for (const x of [190, 560, 1010, 1430, 1900, 2260]) {
    cot(g, r, x, hill(x) + 34, 1.7, true);
    cot(g, r, x + 34, hill(x) + 40, 1.4);
    for (let q = -3; q < 5; q++) pine(g, x + q * 17 + r() * 8, hill(x) + 52 + r() * 8, 20 + r() * 14, tint.dark[1], 'rgba(255,196,130,.25)');
  }
  tower(g, 800, hill(800) + 34, 20, 66, true);
  haze(g, W, H, 90, '110,132,170', 0.15, 0.6);
}

// The cumulus banks of the dawn: slate on top, their bellies lit gold from below.
function clouds(g, r, W) {
  for (let k = 0; k < 9; k++) {
    const cx = (k + 0.2 + r() * 0.6) * (W / 9);
    const cy = 70 + r() * 120;
    const w = 90 + r() * 170;
    const one = canvas(Math.ceil(w * 2.4), 120);
    const o = one.getContext('2d');
    for (let q = 0; q < 22; q++) {
      const u = r() * 2 - 1;
      const rad = (1 - u * u * 0.7) * (12 + r() * 22);
      ell(o, '#fff', w * 1.2 + u * w, 82 - rad * 0.62, rad * 1.35, rad * 0.8);
    }
    o.globalCompositeOperation = 'source-in';
    o.fillStyle = vgrad(o, 34, 96, [[0, '#3a4c74'], [0.5, '#6a7092'], [0.74, '#d09a78'], [1, '#ffc478']]);
    o.fillRect(0, 0, one.width, 120);
    g.globalAlpha = 0.5 + r() * 0.35;
    if (cx - w * 1.2 > 0 && cx + w * 1.2 < W) g.drawImage(one, cx - w * 1.2, cy - 82);
    g.globalAlpha = 1;
  }
}

// The layers, far to near: p how much of the camera's move each follows, y where it sits, mist where its drifting bank lies (0-1).
export function bakeVista(px) {
  const falls = [];
  const massif = [[180, 150], [420, 96], [640, 190], [880, 46], [1120, 170], [1330, 128], [1560, 204], [1840, 76], [2090, 168], [2330, 118], [2600, 214], [2860, 62], [3060, 176]];
  const second = [[150, 130], [360, 74], [610, 150], [830, 104], [1090, 176], [1300, 60], [1540, 140], [1790, 166], [2010, 88], [2260, 152], [2490, 108]];
  return {
    clouds: layer(2400, 230, px * 0.7, (g) => clouds(g, seeded(4021), 2400)),
    layers: [
      { p: 0.04, y: 40, mist: 0.68, ...layer(3200, 620, px, (g) => { range(g, seeded(8111), 3200, 620, { base: 330, peaks: massif, col: ['#8890b4', '#56689a'], lit: 'rgba(255,182,124,.34)', shade: 'rgba(28,40,92,.4)', snow: '#d6dcf0', snowShade: 'rgba(104,128,190,.62)', haze: '156,170,206', rim: 'rgba(255,214,160,.55)' }); haze(g, 3200, 620, 0, '150,166,202', 0.2, 0.5); }) },
      { p: 0.08, y: 158, mist: 0.6, ...layer(2700, 520, px, (g) => {
        const r = seeded(9127);
        range(g, r, 2700, 520, { base: 250, peaks: second, col: ['#4e628c', '#354a6c'], lit: 'rgba(255,174,124,.24)', shade: 'rgba(18,28,64,.36)', snow: 'rgba(214,224,248,.9)', snowShade: 'rgba(76,100,160,.6)', haze: '128,148,186', rim: 'rgba(255,200,156,.7)' });
        wood(g, r, 0, 2700, (x) => 222 + 30 * Math.sin((x / 2700) * TAU * 4) + 14 * Math.sin((x / 2700) * TAU * 11), 240, 8, { dark: ['#2c4458', '#33506a', '#3a5868'], gold: ['#6a6a58', '#7a7458'] }, 'rgba(255,200,150,.25)');
        haze(g, 2700, 520, 0, '128,150,190', 0.3, 0.7);
      }) },
      { p: 0.14, y: 112, mist: 0.8, falls, top: bakeHenry(px), ...layer(3600, 520, px, (g) => falls3(g, seeded(1553), 3600, 520, falls)) },
      { p: 0.24, y: 392, mist: 0.05, ...layer(3600, 340, px, (g) => floor(g, seeded(2719), 3600, 340)) },
      { p: 0.36, y: 424, mist: 0.36, ...layer(2400, 320, px, (g) => near(g, seeded(3307), 2400, 320)) },
    ],
  };
}

// Easter egg (Dec 10, Adrian's pick, after a famous film): a little clapboard house carried by a bunch of balloons, drifting across
// the Great Falls and rising as it goes. No names, no people: if you know, you know. Its look, path and timing mine, unseen.
// Dec 10 later (Adrian: "I barely saw it"): it starts hidden behind the palace and leaves off screen to the right. Baked once at 2.8x (2x at its drawn size, near its layer's sharpness) (origin: the house's foot), pivoting under the balloons so it swings like a pendulum.
// K: drawn this much bigger than the cliff towns' houses, so it reads up in the sky (Adrian: "I barely saw it").
const UP = { S: 2.8, K: 1.4, L: 24, T: 66, W: 48, H: 70, PY: -46 };
let upSprite = null;
function bakeUp() {
  const { S, L, T, W, H } = UP;
  const c = canvas(W * S, H * S);
  const g = c.getContext('2d');
  g.scale(S, S);
  g.translate(L, T);
  const r = seeded(6417);
  // The balloons: back ones shaded first, then the front, each with the low sun on its right.
  const cols = ['#d4685a', '#e0b048', '#6a98cc', '#78b468', '#d8869a', '#e08a3e', '#86b6c6', '#c8be66', '#e6d8c0'];
  const bal = [];
  for (let i = 0; i < 96; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r());
    bal.push({ x: Math.cos(a) * d * 17, y: -46 + Math.sin(a) * d * 14, c: cols[Math.floor(r() * cols.length)], back: i < 44 });
  }
  // The strings, gathered to the chimney.
  g.strokeStyle = 'rgba(40,36,48,.45)';
  g.lineWidth = 0.3;
  g.beginPath();
  for (const b of bal) if (b.y > -50 || r() < 0.3) { g.moveTo(b.x, b.y + 3); g.lineTo(3.4, -21); }
  g.stroke();
  for (const b of bal.sort((p, q) => p.back - q.back ? q.back - p.back : p.y - q.y)) {
    ell(g, b.c, b.x, b.y, 2.7, 3.2);
    if (b.back) ell(g, 'rgba(20,26,56,.34)', b.x, b.y, 2.7, 3.2);
    else ell(g, 'rgba(20,26,56,.22)', b.x - 0.9, b.y + 0.6, 1.8, 2.4);
    ell(g, 'rgba(255,222,170,.4)', b.x + 1.1, b.y - 1.1, 0.8, 1);
    shape(g, [[b.x - 0.6, b.y + 3.5], [b.x + 0.6, b.y + 3.5], [b.x, b.y + 2.9]], b.c);
  }
  // The house: one storey and an attic, a porch on the left, a chimney.
  const wall = '#b49a7a';
  shape(g, [[-8, 0], [-8, -10], [8, -10], [8, 0]], wall);
  shape(g, [[-8, 0], [-8, -10], [-3, -10], [-3, 0]], 'rgba(16,20,44,.3)');
  g.fillStyle = 'rgba(90,70,60,.3)';
  for (let y = -8.5; y < 0; y += 2) g.fillRect(-8, y, 16, 0.4);
  shape(g, [[-10, -9.4], [-4.5, -19], [-1, -19], [10, -9.4]], '#6a4a3a');
  shape(g, [[-1.2, -19], [10, -9.4], [1, -9.4]], 'rgba(255,204,140,.28)');
  shape(g, [[-3, -10], [0, -16], [3, -10]], '#d8c8a8');
  g.fillStyle = '#5c565a';
  g.fillRect(2.4, -21, 2, 6);
  g.fillStyle = '#ffd078';
  g.fillRect(-0.8, -14.6, 1.6, 2);
  g.fillRect(3.4, -7.6, 2.4, 3);
  g.fillStyle = '#2c2a34';
  g.fillRect(-1.6, -7.4, 2.2, 7.4);
  shape(g, [[-12, -5.6], [-8, -6.6], [-8, -5.6]], '#5a3e30');
  g.fillStyle = '#8a7a64';
  g.fillRect(-11.6, -5.6, 0.6, 5.6);
  g.fillRect(-12, -0.6, 4, 0.8);
  // The same fog as the falls behind it.
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(146,164,200,.4)';
  g.fillRect(-L, -T, W, H);
  return c;
}
const UP_LAP = 100000;
const UP_RIDE = 90000;
// ox, oy: the falls' layer tile; l, r the screen's sides.
export function drawUp(g, ox, oy, l, r, now) {
  const u = (now % UP_LAP) / UP_RIDE;
  if (u >= 1) return;
  const x = ox + 1210 + 1090 * u;
  // Out from behind the palace (drawn over it), then up and right over the open sky above the right-hand town.
  // Behind the palace's body at first (its foot at 100), it rises fast out over the roof, then eases.
  const y = oy + 100 - 190 * (1 - (1 - u) ** 3) + 2 * Math.sin(now / 1400);
  if (x + 40 < l || x - 40 > r) return;
  upSprite ||= bakeUp();
  const was = g.globalAlpha;
  g.globalAlpha = was * Math.min(1, u * 30, (1 - u) * 30);
  g.save();
  g.translate(x, y + UP.PY * UP.K);
  g.scale(UP.K, UP.K);
  g.rotate(0.05 * Math.sin(now / 1900));
  g.drawImage(upSprite, -UP.L, -UP.T - UP.PY, UP.W, UP.H);
  g.restore();
  g.globalAlpha = was;
}

// The water falling: short pale streaks sliding down each fall in view and the spray breathing at its foot. ox, oy: where the layer's
// tile starts in the world; l, r the screen's sides.
export function drawFalls(g, list, ox, oy, l, r, now) {
  g.lineWidth = 1.6;
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.beginPath();
  for (const f of list) {
    const x = ox + f.x;
    if (x + f.w1 + 20 < l || x - f.w1 - 20 > r) continue;
    const H = f.y1 - f.y0;
    const n = Math.max(2, Math.round(f.w1 / 9));
    for (let i = 0; i < n * 2; i++) {
      const u = (now / (380 + H * 3.2) + i * 0.381966) % 1;
      const v = Math.min(1, u + 0.07);
      const across = ((i * 0.618034) % 1) - 0.5;
      const at = (q) => x + across * mix(f.w0, f.w1, q) * 0.9 + f.lean * q;
      g.moveTo(at(u * u), oy + f.y0 + H * u * u);
      g.lineTo(at(v * v), oy + f.y0 + H * v * v);
    }
  }
  g.stroke();
  for (const f of list) {
    const x = ox + f.x + f.lean;
    if (f.w1 < 20 || x + f.w1 * 2 < l || x - f.w1 * 2 > r) continue;
    const k = 0.5 + 0.5 * Math.sin(now / 700 + f.x);
    glow(g, '236,242,252', x, oy + f.y1 - 4 - k * 5, f.w1 * (0.8 + k * 0.2), 0.22, f.w1 * 0.36);
  }
}
