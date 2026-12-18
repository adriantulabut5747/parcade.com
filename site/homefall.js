// Area 16: the waterfall in William's garden (Dec 2, Adrian: from so high you can't see where, in the black hollow behind the cistern).
// A background: "subtler, less decorated, won't attract too much attention unless you look at it" (the first build, tiers, side falls,
// boulders and bright foam, was "too much, overdesigned", the bottom "too shiny"; he liked the top). One fall out of the dark, broken
// once on a ledge, dim all the way, into a dark lake behind the cistern. Drawn by homeart.js: `paintFallRock` in the cavern's bake behind
// that bank, `drawFall` behind the rooms, `lightFall` in the light map. Art only.
// The water falls as water does: a row of it at depth h left the lip T(h) seconds ago, so the picture is read by that time and stretches
// as it speeds up, in clots and strings, and what left the lip together lands together.
import { TAU, canvas, glow, hgrad, seeded, vgrad } from './paint.js';
import { onPlane } from './depth.js';
import { sprite, stamp } from './heroes.js';
import { JUNGLE as J } from './rootwater.js';
import { BULBS } from './garden.js';
import { LAWN } from './homemap.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const Z = 40;
const TOP = -850;
const G = 300;
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Each fall: its middle, lip and foot, widths there, how fast it leaves the lip, how it leans as it drops, how thick it is, and the
// rocks standing in it [x, y, r].
const FALLS = [
  { x: 4134, top: TOP, bot: -152, w0: 62, w1: 108, v0: 150, lean: 10, a: 1, seed: 1, rocks: [[4118, -470, 9], [4160, -300, 11], [4128, -236, 8]] },
  { x: 4168, top: -146, bot: 388, w0: 80, w1: 104, v0: 60, lean: -6, a: 0.55, seed: 2, rocks: [] },
];
// Where a fall lands: [x, y, half width, how hard].
const LANDS = [[4144, -150, 56, 0.4], [4162, 389, 52, 0.22]];
// The ledge: left, right, height, thickness.
const LEDGES = [[4078, 4236, -146, 24]];

const wander = (r, amp, len) => {
  const p = [r() * TAU, r() * TAU, r() * TAU];
  return (x) => amp * (0.55 * Math.sin((x / len) * TAU + p[0]) + 0.3 * Math.sin((x / len) * 2.3 * TAU + p[1]) + 0.15 * Math.sin((x / len) * 5.1 * TAU + p[2]));
};

// ---------- The rock ----------
// A wet stone: its outline wanders, its top catches the light, its foot goes dark, a glint where it's wettest.
export function stone(g, x, y, w, h, c, r, glint = 0.3) {
  const n = 11;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU - Math.PI;
    const k = 0.84 + r() * 0.26;
    return [x + Math.cos(t) * w * k, y + Math.sin(t) * h * k * (Math.sin(t) > 0 ? 0.8 : 1)];
  });
  g.fillStyle = vgrad(g, y - h, y + h, [[0, rgb(blend(c, [196, 214, 216], 0.34))], [0.28, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.66))]]);
  fillPts(g, g.fillStyle, pts);
  curve(g, `rgba(206,224,226,${glint})`, 1.2, x - w * 0.62, y - h * 0.52, x - w * 0.1, y - h * 1.04, x + w * 0.5, y - h * 0.6);
}
export function mossMat(g, x, y, w, r) {
  for (let k = 0; k < 8 + w * 0.9; k++) {
    const u = (r() + r() - 1) * 0.5;
    ell(g, rgb(blend([16, 26, 15], [46, 66, 32], r() * r()), 0.8), x + u * w, y + (r() - 0.3) * 8 * (1 - Math.abs(u)), 0.9 + r() * 2, 0.9 + r() * 2.2);
  }
}
// The chute the water has cut in the hollow, for the cavern's bake: dark wet rock in leaning faces and the one ledge. Dim: the cavern's own.
export function paintFallRock(g) {
  const r = seeded(6161);
  const wl = [wander(r, 13, 210), wander(r, 5, 60)];
  const wr = [wander(r, 13, 230), wander(r, 5, 54)];
  const L = (y) => 4034 + (430 - y) * 0.03 + wl[0](y) + wl[1](y);
  const R = (y) => 4316 - (430 - y) * 0.075 + wr[0](y) + wr[1](y);
  // Soft at its edges: the recess in four steps in.
  for (const [inset, a] of [[-12, 0.35], [-5, 0.5], [2, 0.7], [9, 1]]) {
    const pts = [];
    for (let y = TOP; y <= 424; y += 14) pts.push([L(y) + inset, y]);
    for (let y = 424; y >= TOP; y -= 14) pts.push([R(y) - inset, y]);
    g.fillStyle = vgrad(g, TOP, 424, [[0, `rgba(3,4,5,${a})`], [0.4, `rgba(9,12,13,${a})`], [0.8, `rgba(17,21,21,${a})`], [1, `rgba(20,24,23,${a})`]]);
    fillPts(g, g.fillStyle, pts);
  }
  g.save();
  g.beginPath();
  for (let y = TOP; y <= 424; y += 14) g.lineTo(L(y) - 4, y);
  for (let y = 424; y >= TOP; y -= 14) g.lineTo(R(y) + 4, y);
  g.clip();
  // Faces of it: tall, leaning, broken across, each its own tone, lit down one edge; dimmer the higher.
  for (let k = 0; k < 110; k++) {
    const y = TOP + 120 + Math.sqrt(r()) * (400 - TOP - 120);
    const x = L(y) + r() * (R(y) - L(y));
    const w = 16 + r() * 34;
    const hh = 20 + r() * 46;
    const lean = (r() - 0.45) * 9;
    const lit = Math.max(0.1, Math.min(0.34, (y + 500) / 1400));
    const c = blend([18, 23, 24], blend([34, 40, 40], [74, 82, 80], r()), lit * (0.4 + r() * 0.6));
    const q = [[x - w * 0.46 + (r() - 0.5) * 4, y + r() * 5], [x + (r() - 0.5) * w * 0.5, y - 2 - r() * 4], [x + w * 0.46, y + r() * 6], [x + w * 0.5 + lean, y + hh * (0.85 + r() * 0.2)], [x + lean * 0.6 + (r() - 0.5) * w * 0.4, y + hh + r() * 5], [x - w * 0.5 + lean, y + hh * (0.8 + r() * 0.2)]];
    g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, rgb(blend(c, [190, 208, 208], 0.12 * lit))], [0.4, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.5))]]);
    fillPts(g, g.fillStyle, q);
    seg(g, `rgba(176,198,200,${(0.1 * lit).toFixed(3)})`, 1, [q[0], q[1], q[2]]);
    seg(g, 'rgba(0,0,0,.4)', 1.4, [q[3], q[4], q[5]]);
  }
  g.restore();
  // The ledges, shelves the hard beds left: a broken top, a ragged underside, the shade they throw.
  for (const [a, b, y, t] of LEDGES) {
    const tw = wander(r, 4, 90);
    const bw = wander(r, 8, 70);
    const taper = (x) => Math.min(1, Math.min(x - a, b - x) / 34 + 0.12);
    glow(g, '0,0,0', (a + b) / 2, y + t + 14, (b - a) / 2 + 10, 0.55, 26);
    const pts = [];
    for (let x = a; x <= b; x += 7) pts.push([x + (r() - 0.5) * 2, y + tw(x) + (1 - taper(x)) * 8]);
    for (let x = b; x >= a; x -= 7) pts.push([x + (r() - 0.5) * 3, y + tw(x) + (1 - taper(x)) * 8 + taper(x) * (t + bw(x)) + r() * 4]);
    g.fillStyle = vgrad(g, y - 4, y + t + 8, [[0, '#4c5555'], [0.14, '#2e3537'], [0.5, '#1a2021'], [1, '#080b0c']]);
    fillPts(g, g.fillStyle, pts);
    g.save();
    fillPts(g, 'rgba(0,0,0,0)', pts);
    g.clip();
    for (let x = a + r() * 18; x < b; x += 14 + r() * 24) {
      seg(g, 'rgba(0,0,0,.5)', 1.6, [[x, y - 4], [x + (r() - 0.5) * 8, y + t * 0.5], [x + (r() - 0.5) * 14, y + t + 8]]);
      seg(g, 'rgba(190,210,210,.06)', 1, [[x + 1.6, y + 2], [x + 3, y + t * 0.6]]);
    }
    g.restore();
  }
}

// ---------- The lake it falls into (Dec 2, Adrian: "should be a good lake here, why grass? it should be water, where the waterfall came") ----------
// From the rock's foot forward to the cistern, wider than it, grass only as its shores. Dark and calm; the fall's own rings, a pale smear
// of it and his bulbs in the water. Its still part is in the cavern's bake, over the bank.
const LAKE = [3948, 4412];
const shoreY = (() => {
  const r = seeded(929);
  const w = [wander(r, 2.4, 90), wander(r, 1.2, 34)];
  const c = (LAKE[0] + LAKE[1]) / 2;
  return (x) => LAWN - 54 + 56 * Math.abs((x - c) / ((LAKE[1] - LAKE[0]) / 2)) ** 4 + w[0](x) + w[1](x);
})();
const lakePath = (g) => {
  g.beginPath();
  for (let x = LAKE[0]; x <= LAKE[1]; x += 8) g.lineTo(x, shoreY(x));
  g.lineTo(LAKE[1], 470);
  g.lineTo(LAKE[0], 470);
  g.closePath();
};
export function paintLake(g) {
  const r = seeded(930);
  // Wet earth round it, then the water: the rock's dark in it at the far side, a little of the garden's light nearer.
  g.lineJoin = 'round';
  for (const [w, c] of [[9, 'rgba(16,14,10,.5)'], [4.5, 'rgba(10,9,7,.8)']]) {
    lakePath(g);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  lakePath(g);
  g.fillStyle = vgrad(g, LAWN - 56, LAWN + 18, [[0, '#0c1315'], [0.2, '#131f21'], [0.6, '#1c2c2e'], [1, '#162324']]);
  g.fill();
  g.save();
  lakePath(g);
  g.clip();
  // The rock standing in it, upside down and soft.
  for (let k = 0; k < 16; k++) glow(g, '4,7,8', 4050 + r() * 250, LAWN - 50 + r() * 16, 16 + r() * 22, 0.4, 8 + r() * 9);
  for (let k = 0; k < 40; k++) {
    const x = LAKE[0] + r() * (LAKE[1] - LAKE[0]);
    const y = LAWN - 46 + r() * 64;
    seg(g, r() < 0.6 ? 'rgba(140,172,174,.05)' : 'rgba(0,0,0,.14)', 1, [[x, y], [x + 14 + r() * 40, y + (r() - 0.5)]]);
  }
  g.restore();
  // Low stones at the rock's foot, half under; grass over the near ends of the shore.
  for (let k = 0; k < 9; k++) {
    const x = 4046 + k * 29 + r() * 16;
    if (Math.abs(x - 4162) < 50) continue;
    const s = 4 + r() * 8;
    const y = shoreY(x) + 2;
    g.fillStyle = vgrad(g, y - s * 0.7, y + 3, [[0, '#3a4242'], [0.5, '#222829'], [1, '#0c1011']]);
    fillPts(g, g.fillStyle, [[x - s * 1.3, y + 2], [x - s * 0.9, y - s * 0.4], [x - s * 0.1, y - s * 0.7], [x + s * 0.9, y - s * 0.3], [x + s * 1.3, y + 2]]);
    seg(g, 'rgba(150,178,180,.14)', 1, [[x - s * 1.4, y + 2.6], [x + s * 1.4, y + 2.6]]);
  }
  for (let k = 0; k < 90; k++) {
    const u = r();
    const x = k % 2 ? LAKE[0] + u * u * 92 : LAKE[1] - u * u * 92;
    const y = shoreY(x) + 2;
    const s = 4 + r() * 9;
    curve(g, rgb(blend([18, 27, 13], [50, 66, 31], r()), 0.85), 1.1, x, y + 2, x + (r() - 0.5) * 2, y - s * 0.6, x + (r() - 0.5) * 7, y - s);
  }
}
function lakeLive(g, now) {
  g.save();
  lakePath(g);
  g.clip();
  // The fall in the water: a pale smear, broken by the ripples.
  for (let k = 0; k < 9; k++) {
    const y = 393 + k * 5.4;
    const w = 58 - k * 3 + Math.sin(now / 700 + k * 1.9) * 9;
    g.fillStyle = `rgba(150,178,184,${(0.1 * (1 - k / 10)).toFixed(3)})`;
    g.fillRect(4162 - w + Math.sin(now / 520 + k * 2.3) * 5, y, w * 2, 1.4 + (k % 3) * 0.5);
  }
  // Its rings, spreading and dying.
  g.lineWidth = 1;
  for (let k = 0; k < 5; k++) {
    const u = (now / 5200 + k / 5) % 1;
    g.strokeStyle = `rgba(170,196,198,${(0.17 * (1 - u) * Math.min(1, u * 8)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(4162, 391, 44 + u * 150, 3 + u * 26, 0, 0, TAU);
    g.stroke();
  }
  // His bulbs, and a few slow glints.
  for (const [x] of BULBS) {
    if (x < LAKE[0] + 60 || x > LAKE[1] - 60) continue;
    const y = LAWN - 30 + h2(x, 1) * 24;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = `rgba(255,206,140,${(0.1 * (1 - i * 0.2) + 0.04 * Math.sin(now / 380 + x + i * 1.4)).toFixed(3)})`;
      const w = 3 + 2.5 * h2(x, i + 3);
      g.fillRect(x - w / 2 + Math.sin(now / 330 + x + i * 2) * 1.8, y + i * 3.2, w, 1);
    }
  }
  for (let k = 0; k < 12; k++) {
    const a = 0.1 * Math.max(0, Math.sin(now / (1500 + 500 * h2(k, 2)) + k * 2.4));
    if (a < 0.01) continue;
    g.fillStyle = `rgba(176,202,204,${a.toFixed(3)})`;
    g.fillRect(LAKE[0] + 40 + h2(k, 5) * (LAKE[1] - LAKE[0] - 80) + Math.sin(now / 2600 + k) * 6, LAWN - 40 + h2(k, 7) * 52, 10 + 16 * h2(k, 9), 1);
  }
  g.restore();
}

// ---------- The water ----------
const TW = 110;
const TH = 820;
const TILES = [];
// A tile of falling water, read by time of fall (down the tile is earlier off the lip), wrapped in itself and laid twice so any stretch of
// it can be read in one piece. 0 the thin body, 1 strings, 2 clots with their tails.
function tile(kind, v) {
  const key = kind * 4 + v;
  if (TILES[key]) return TILES[key];
  const c = canvas(TW, TH * 2);
  const g = c.getContext('2d');
  const r = seeded(700 + key * 37);
  const each = (fn) => {
    for (const oy of [-TH, 0, TH, TH * 2]) {
      g.save();
      g.translate(0, oy);
      fn();
      g.restore();
    }
  };
  // Thickest toward the middle, but never evenly.
  const px = () => TW * (0.5 + (r() - 0.5) * (0.5 + r() * 0.5));
  if (kind === 0) {
    g.fillStyle = 'rgba(112,138,146,.2)';
    g.fillRect(TW * 0.12, 0, TW * 0.76, TH * 2);
    for (let k = 0; k < 56; k++) {
      const [x, y, w, l, a] = [px(), r() * TH, 4 + r() * 12, 60 + r() * 150, 0.05 + r() * 0.11];
      const col = blend([96, 124, 134], [176, 198, 204], r());
      each(() => ell(g, rgb(col, a), x, y, w, l));
    }
    // Where it thins to the rock behind.
    g.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 20; k++) {
      const [x, y, w, l, a] = [r() * TW, r() * TH, 2 + r() * 6, 40 + r() * 100, 0.25 + r() * 0.4];
      each(() => ell(g, `rgba(0,0,0,${a})`, x, y, w, l));
    }
  } else if (kind === 1) {
    for (let k = 0; k < 150; k++) {
      const [x, y, w, l, a, sway] = [px(), r() * TH, 0.5 + r() * 1.7, 34 + r() * 120, 0.1 + r() * 0.3, (r() - 0.5) * 7];
      const col = blend([150, 174, 182], [226, 236, 238], r());
      each(() => curve(g, rgb(col, a), w, x, y - l, x + sway, y, x + sway * 0.3, y + l));
    }
  } else {
    for (let k = 0; k < 30; k++) {
      const [x, y, s, l] = [px(), r() * TH, 1.4 + r() * 4, 44 + r() * 90];
      const a = 0.2 + r() * 0.34;
      each(() => {
        g.fillStyle = vgrad(g, y - l, y + s, [[0, 'rgba(232,240,242,0)'], [0.7, `rgba(232,240,242,${a * 0.5})`], [1, `rgba(244,249,250,${a})`]]);
        g.beginPath();
        g.moveTo(x - s * 0.15, y - l);
        g.quadraticCurveTo(x - s * 1.1, y - l * 0.2, x - s * 0.8, y + s * 0.2);
        g.quadraticCurveTo(x, y + s * 3, x + s * 0.8, y + s * 0.1);
        g.quadraticCurveTo(x + s * 1.1, y - l * 0.3, x + s * 0.15, y - l);
        g.fill();
      });
    }
    for (let k = 0; k < 60; k++) {
      const [x, y, s] = [r() * TW, r() * TH, 0.5 + r()];
      each(() => ell(g, 'rgba(240,247,248,.45)', x, y, s, s * 3.4));
    }
  }
  // Its sides fray: thinner, then strings and nothing.
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = hgrad(g, 0, TW, [[0, 'rgba(0,0,0,0)'], [0.16, 'rgba(0,0,0,.6)'], [0.32, 'rgba(0,0,0,1)'], [0.68, 'rgba(0,0,0,1)'], [0.84, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(0, 0, TW, TH * 2);
  g.globalCompositeOperation = 'destination-out';
  if (kind < 2) for (let k = 0; k < 30; k++) {
    const side = k % 2;
    const [x, y, w, l] = [side ? TW - r() * 20 : r() * 20, r() * TH, 2 + r() * 6, 26 + r() * 90];
    each(() => ell(g, 'rgba(0,0,0,.6)', x, y, w, l));
  }
  return (TILES[key] = c);
}
const BUFS = new Map();
const FS = 1.25;
// Seconds since the water at depth h left the lip.
const since = (h, v0) => (Math.sqrt(v0 * v0 + 2 * G * h) - v0) / G;
export function drawOne(g, f, now, t0, t1) {
  const y0 = Math.max(f.top, t0);
  const y1 = Math.min(f.bot + 6, t1);
  if (y1 - y0 < 4) return;
  const H = f.bot + 6 - f.top;
  const bw = f.w1 + 44;
  const bx = f.x + Math.min(0, f.lean) - bw / 2;
  const W = Math.ceil((bw + Math.abs(f.lean)) * FS);
  const HH = Math.ceil((y1 - y0) * FS);
  let c = BUFS.get(f);
  if (!c || c.width !== W || c.height < HH) {
    c = canvas(W, Math.max(HH, c?.height ?? 0));
    BUFS.set(f, c);
  }
  const o = c.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-over';
  o.globalAlpha = 1;
  o.clearRect(0, 0, W, HH);
  const step = f.soft ? 8 : 11;
  const mid = (y) => {
    const u = (y - f.top) / H;
    return f.x + f.lean * u + Math.sin(u * 8 + f.seed * 2) * 3.2 * Math.sqrt(u) + Math.sin(now / 1500 + u * 4 + f.seed) * 2.6 * u;
  };
  const wide = (y) => {
    const u = (y - f.top) / H;
    return f.w0 + (f.w1 - f.w0) * u ** 0.8 + Math.sin(u * 9 + f.seed) * 3 * u + Math.sin(now / 620 + u * 7 + f.seed * 3) * 2 * u;
  };
  // The lip: a glassy lap of water rounding over, before it breaks into strings.
  if (f.top !== TOP && !f.soft && y0 < f.top + 40) {
    o.setTransform(FS, 0, 0, FS, -bx * FS, -y0 * FS);
    for (let k = 0; k < 6; k++) {
      const v = (k + 0.5) / 6 - 0.5;
      glow(o, '150,176,186', f.x + v * f.w0 * 0.9, f.top + 8 + h2(k, f.seed) * 5, f.w0 * 0.16, 0.5 * f.a, 13 + h2(k, 3) * 9);
    }
    glow(o, '214,230,234', f.x, f.top + 1.5, f.w0 * 0.52, 0.5 * f.a, 3.2);
    o.setTransform(1, 0, 0, 1, 0, 0);
  }
  const layers = [
    { c: tile(0, f.seed % 3), k: 360, a: 1, w: 1.06, dx: 0 },
    { c: tile(1, f.seed % 3), k: 400, a: 0.95, w: 1, dx: 0 },
    { c: tile(2, f.seed % 3), k: 430, a: 0.9, w: 0.96, dx: -2 },
  ].slice(0, f.soft ? 2 : 3);
  for (const q of layers) {
    const s = (now / 1000) * q.k;
    for (let y = y0; y < y1; y += step) {
      const yb = Math.min(y1, y + step);
      const ta = since(Math.max(0, y - f.top), f.v0) * q.k;
      const tb = since(yb - f.top, f.v0) * q.k;
      const sy = (((ta - s) % TH) + TH) % TH;
      const ma = mid(y) + q.dx;
      const mb = mid(yb) + q.dx;
      const w = wide((y + yb) / 2) * q.w;
      const u = (y - f.top) / H;
      // The top of the long fall comes out of the dark.
      o.globalAlpha = q.a * f.a * (f.top === TOP ? Math.min(1, Math.max(0, (y - TOP - 60) / 330)) : f.soft ? Math.min(1, (y + 2 - f.top) / (f.soft > 1 ? f.soft : 14)) : Math.min(1, 0.45 + (y - f.top) / 40)) * Math.min(1, (f.bot + 8 - y) / Math.min(44, H * 0.4));
      if (o.globalAlpha < 0.01) continue;
      const py = Math.round((y - y0) * FS);
      const ph = Math.round((yb - y0) * FS) - py;
      const sh = ph > 0 ? ((mb - ma) * FS) / ph : 0;
      o.setTransform(1, 0, sh, 1, (ma - w / 2 - bx) * FS - sh * py, 0);
      o.drawImage(q.c, 0, sy, TW, Math.max(1, tb - ta), 0, py, w * FS, ph);
    }
  }
  // Round the rocks standing in it: it parts and closes again below.
  o.setTransform(FS, 0, 0, FS, -bx * FS, -y0 * FS);
  o.globalAlpha = 1;
  o.globalCompositeOperation = 'destination-out';
  for (const [x, y, rr] of f.rocks) {
    const sx = Math.sin(now / 260 + y) * 1.2;
    for (let k = 0; k < 5; k++) glow(o, '0,0,0', x + sx * k * 0.5 + (h2(k, x) - 0.5) * rr * 0.5, y + rr * (0.2 + k * 0.85), rr * (1.15 - k * 0.17), 0.95 - k * 0.17, rr * 1.05);
  }
  g.drawImage(c, 0, 0, W, HH, bx, y0, W / FS, HH / FS);
}
const rockArt = () =>
  sprite('hf-rocks', [4050, -490, 240, 860], (g) => {
    const r = seeded(414);
    for (const f of FALLS) for (const [x, y, rr] of f.rocks) {
      stone(g, x, y, rr * 1.05, rr * 0.95, blend([36, 42, 43], [62, 70, 70], r()), r, 0.42);
      if (r() < 0.5) mossMat(g, x, y + rr * 0.2, rr, r);
    }
  });
// Water over a rock: broken white where it strikes, beads off either shoulder.
export function rockSplash(g, x, y, rr, now) {
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7 - 0.5;
    const p = 0.5 + 0.5 * Math.sin(now / (90 + 40 * h2(k, x)) + k * 2.2);
    glow(g, '224,237,241', x + u * rr * 1.9, y - rr * (0.85 - u * u * 2) - p, 2.6 + p * 2, 0.26 + 0.3 * p, 2 + p * 1.2);
  }
  for (let k = 0; k < 6; k++) {
    const d = k % 2 ? 1 : -1;
    const u = (now / 420 + h2(k, x)) % 1;
    g.fillStyle = `rgba(226,238,240,${(0.5 * (1 - u)).toFixed(2)})`;
    g.fillRect(x + d * (rr * 0.5 + u * rr * 1.6), y - rr * 0.8 - u * 6 + u * u * 16, 1.3, 1.6);
  }
}
// Where a fall lands: white water heaping and dropping, drops thrown up and out, mist breathing off it.
export function landing(g, [x, y, hw, k], now) {
  glow(g, '176,198,206', x, y - 2, hw * 1.15, 0.3 * k, 5 + 5 * k);
  const n = Math.round(8 + hw * 0.42);
  for (let i = 0; i < n; i++) {
    const u = (h2(i, x) + h2(i, 31) - 1) * 0.98;
    const q = now / (240 + 170 * h2(i, 5)) + h2(i, 8) * 7;
    const b = Math.max(0, Math.sin(q));
    const up = (1 - Math.abs(u)) * (4 + 9 * h2(i, 6)) * (0.35 + 0.65 * k) * b;
    const s = 3.6 + 7 * h2(i, 7) * (0.4 + 0.6 * b) * (0.5 + 0.5 * k);
    glow(g, '222,235,239', x + u * hw + Math.sin(q * 0.6) * 1.5, y + (h2(i, 9) - 0.6) * 4 - up, s * 1.5, (0.12 + 0.22 * b) * (0.2 + 0.8 * k), s * (0.6 + b * 0.5));
  }
  for (let i = 0; i < 4; i++) {
    const u = (now / (900 + 400 * h2(i, 3)) + h2(i, x + 4)) % 1;
    const sx = x + (h2(i, 14) - 0.5) * hw * 1.5;
    glow(g, '206,222,228', sx + (h2(i, 15) - 0.5) * 16 * u, y - 3 - u * (10 + 22 * k), 5 + hw * 0.1 + u * 10, 0.3 * k * (1 - u), 6 + u * 12);
  }
  const drops = Math.round(9 * k);
  for (let i = 0; i < drops; i++) {
    const life = 0.55 + 0.4 * h2(i, 4);
    const q = now / 1000 / life + h2(i, x);
    const u = q % 1;
    const s = h2(i, Math.floor(q) % 61);
    const t = u * life;
    const vx = (s - 0.5) * (70 + 60 * k);
    const vy = 50 + 80 * h2(i, (Math.floor(q) % 53) + 9) * k;
    const px = x + (h2(i, (Math.floor(q) % 47) + 3) - 0.5) * hw * 1.7 + vx * t;
    const py = y - 2 - vy * t + 150 * t * t;
    if (py > y + 8) continue;
    const z = 0.8 + s * 1.2;
    ell(g, `rgba(220,234,238,${(0.6 * (1 - u)).toFixed(2)})`, px, py, z * 0.6, z * 0.95);
  }
  for (let i = 0; i < 3; i++) {
    const u = (now / (3400 + 900 * h2(i, 2)) + h2(i, x + 1)) % 1;
    glow(g, '168,188,194', x + (h2(i, 8) - 0.5) * hw * 1.6 + Math.sin(now / 2100 + i * 2) * 8 + u * 10, y - 4 - u * 46 * (0.6 + k * 0.5), 18 + hw * 0.4 + u * 30, 0.24 * k * Math.sin(Math.PI * u), 12 + u * 20);
  }
}
// Everything that moves on the far plane, in one small picture redrawn 30 times a second (the game's own steps) and stamped every frame:
// drawn straight it cost a frame of its own.
const X0 = 3960;
const XW = 430;
const PIC = { c: null, at: -1e9, t: 0, b: 0 };
const stale = (p, now) => !p.c || now - p.at >= 32 || now < p.at;
function drawFar(g, t, b, now) {
  const s = 20;
  for (const f of FALLS) drawOne(g, f, now, t, b);
  stamp(g, rockArt());
  for (const f of FALLS) for (const [x, y, rr] of f.rocks) if (y > t - s && y < b + s) rockSplash(g, x, y, rr, now);
  for (const q of LANDS) if (q[1] > t - 80 && q[1] < b + 40) landing(g, q, now);
}
const open = (p, w, hh, x, y) => {
  if (!p.c || p.c.width !== w || p.c.height < hh) p.c = canvas(w, hh);
  const o = p.c.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.clearRect(0, 0, p.c.width, p.c.height);
  o.setTransform(FS, 0, 0, FS, -x * FS, -y * FS);
  return o;
};
// Behind the rooms, right after the cavern. `t`, `b`: the top and bottom of what the camera shows.
export function drawFall(g, vx, t, b, now) {
  onPlane(g, vx, Z, () => {
    if (b > 380) lakeLive(g, now);
    if (stale(PIC, now) || Math.max(TOP, t) < PIC.t || Math.min(400, b) > PIC.b) {
      PIC.t = Math.max(TOP, t - 24);
      PIC.b = Math.min(460, b + 24);
      PIC.at = now;
      PIC.h = Math.max(1, Math.ceil((PIC.b - PIC.t) * FS));
      drawFar(open(PIC, Math.ceil(XW * FS), PIC.h, X0, PIC.t), PIC.t, PIC.b, now);
      PIC.b = b + 24;
    }
    g.drawImage(PIC.c, 0, 0, PIC.c.width, PIC.h, X0, Math.max(TOP, PIC.t), PIC.c.width / FS, PIC.h / FS);
  });
}
// For the light map: hardly more than the dark round it, so it's there when you look.
export function lightFall(m) {
  for (let y = -420; y < 420; y += 70) glow(m, '150,172,184', 4158, y, 96, 0.13, 92);
}
