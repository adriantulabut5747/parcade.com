// Area 14's canal, its painters (Dec 17; canal.js draws with them, the layout and rules are canalrun.js's). Adrian: "an underground
// abandoned sewer", "more like overgrown, mosses, leaves, plants, rustic", "the lights should be like sunlights only", "some part would be
// caves", "lots of random objects that gotten into the sewer". Old mossy brick broken through to the rock it was dug in, roots and ferns
// where the street above has fallen in, caves between, and what a town has lost down its drains. Every shape and colour mine.
import { roomVY } from './depth.js';
import { stone } from './homefall.js';
import { JUNGLE as J } from './rootwater.js';
import { ashlar, brickSteps, brickWall } from './sunkart.js';
import { SH, niche } from './drownway.js';
import { BED, CAVES, LIP, SIZE, TOP, inCave } from './canalrun.js';
import { TAU, INK, canvas, glow, hgrad, ink, line, mix, oval, poly as shape, seeded, vgrad } from './paint.js';

const { rgb, blend, ell, fillPts } = J;
// The far wall's plane, the near edge of what's built across the canal, the vanishing height.
export const BACK = 60;
export const FRONT = -15;
export const VY = roomVY(BED);
export const WALL_TOP = -120;
// Where the river leaves the mossy cave and goes in under the rock (beast.js brings you in by it).
export const MOUTH = -330;
export const poly = (g, pts) => (g.beginPath(), shape(g, pts));
export const h1 = (i, n = 0) => {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// Smooth noise along a line, 0-1.
export const vn = (x, s = 0) => {
  const i = Math.floor(x);
  const u = x - i;
  return mix(h1(i, s), h1(i + 1, s), u * u * (3 - 2 * u));
};

// ---------- Bakes, kept while they're at least as sharp as asked ----------
const BAKED = new Map();
export const px = { k: 1 };
export function bake(key, x, y, w, h, paint, k = px.k) {
  let e = BAKED.get(key);
  if (!e || e.k < k) {
    const c = canvas(Math.ceil(w * k), Math.ceil(h * k));
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-x, -y);
    paint(g);
    BAKED.set(key, (e = { c, x, y, w, h, k }));
  }
  return e;
}
// The big ones are painted in steps (a paint that's a generator): `bakeSteps` takes one of them a call, true once it's done; asked for
// before that, `bake` finishes it at once.
const JOBS = new Map();
export function bakeSteps(key, x, y, w, h, paint, k = px.k) {
  if (BAKED.get(key)?.k >= k) return true;
  let j = JOBS.get(key);
  if (!(j?.e.k >= k)) {
    const c = canvas(Math.ceil(w * k), Math.ceil(h * k));
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-x, -y);
    JOBS.set(key, (j = { e: { c, x, y, w, h, k }, it: paint(g) }));
  }
  if (!j.it.next().done) return false;
  JOBS.delete(key);
  BAKED.set(key, j.e);
  return true;
}
const stepped = (...a) => (bakeSteps(...a) || (() => { while (!bakeSteps(...a)); })(), BAKED.get(a[0]));
export const put = (g, e, dx = 0, dy = 0) => g.drawImage(e.c, e.x + dx, e.y + dy, e.w, e.h);

// ---------- Where the sun gets in: [x, half width]. The street fallen in, a crack in a cave ----------
export const SUNS = [[250, 60], [1010, 36], [1640, 74], [2330, 44], [2985, 26], [3590, 80], [4330, 52], [4900, 58], [5150, 22], [6660, 50], [7020, 60]];
// The towpath has fallen into the canal here.
const GONE = [[-2400, 372], [520, 640], [1190, 1420], [1980, 2110], [2420, 3560], [3880, 3990], [4480, 4720], [4960, 6560], [6760, 9000]];
const pathAt = (x) => !GONE.some(([a, b]) => x > a && x < b);
// Brick torn off the wall, the rock and roots behind it: [x, y, rx, ry].
const BREAKS = [[250, -60, 130, 74], [890, 150, 74, 60], [1300, 10, 120, 80], [1660, -70, 150, 66], [1500, 250, 110, 50], [2060, 130, 90, 84], [2330, -60, 100, 60], [3600, -60, 170, 80], [3760, 190, 80, 56], [4090, 230, 120, 64], [4330, -70, 110, 60], [4600, 120, 100, 90], [4890, -50, 110, 70], [6660, -60, 130, 70]];

// ---------- Rock ----------
const ROCK = [[26, 33, 31], [44, 52, 47], [70, 78, 68], [104, 110, 92]];
// One face of it, leaning and broken across, its own tone; lit from the sun's side (up and left), mossy where it faces up.
export function rockFace(g, r, x, y, seed, o = {}) {
  const P = o.tone ?? ROCK;
  const w = (18 + r() * 46) * (o.big ?? 1);
  const h = (10 + r() * 46) * (o.big ?? 1);
  const lean = (r() - 0.4) * 12;
  const big = vn(x / 150, seed % 97) * 0.6 + vn(y / 90 + x / 400, (seed % 89) + 3) * 0.4;
  const c = blend(P[0], big > 0.5 ? P[2] : P[1], 0.25 + big * 0.7 * (0.5 + r() * 0.5));
  const j = () => 0.6 + r() * 0.6;
  const q = [[x - w * 0.46 * j(), y + r() * h * 0.3], [x + (r() - 0.5) * w * 0.7, y - r() * h * 0.2], [x + w * 0.5 * j(), y + r() * h * 0.4], [x + w * 0.46 * j() + lean, y + h * j()], [x + lean * 0.6, y + h * (0.9 + r() * 0.35)], [x - w * 0.5 * j() + lean, y + h * j()]];
  fillPts(g, hgrad(g, x - w / 2, x + w / 2, [[0, rgb(blend(c, P[3], 0.24))], [0.4, rgb(c)], [1, rgb(blend(c, [4, 7, 7], 0.46))]]), q);
  // Its under half falls away into shade, so it's a stone and not a card.
  fillPts(g, vgrad(g, y, y + h, [[0, 'rgba(3,6,6,0)'], [0.45, 'rgba(3,6,6,.06)'], [1, 'rgba(3,6,6,.5)']]), q);
  line(g, rgb(P[3], 0.22), 1, [q[0], q[1], q[2]]);
  line(g, 'rgba(3,6,6,.4)', 1.4, [q[3], q[4], q[5]]);
  if (r() < (o.moss ?? 0.3)) moss(g, x, y, w * 0.7, 5, r);
}
export function rockFaces(...a) {
  for (const _ of rockSteps(...a));
}
function* rockSteps(g, xa, xb, ya, yb, seed, o = {}) {
  const r = seeded(seed);
  g.fillStyle = rgb((o.tone ?? ROCK)[0]);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  const n = ((xb - xa) * (yb - ya)) / (o.grain ?? 640);
  for (let k = 0; k < n; k++) {
    rockFace(g, r, xa + r() * (xb - xa), ya + r() * (yb - ya), seed, o);
    if (k % 60 === 59) yield;
  }
}
// Moss lying along something: a dark mat, lit tufts on it, a few strands hanging off.
const MOSS = [[24, 40, 20], [46, 70, 30], [82, 108, 44], [132, 154, 66]];
export function moss(g, x, y, w, h, r, hang = 0) {
  for (let k = 0; k < 4 + w * 0.5; k++) {
    const u = (r() + r() - 1) * 0.5;
    const t = r();
    ell(g, rgb(blend(MOSS[0], MOSS[1], t), 0.9), x + u * w, y + (r() - 0.3) * h * (1.1 - Math.abs(u)), 1.6 + r() * 4, 1.2 + r() * 2.2);
  }
  for (let k = 0; k < w * 0.4; k++) {
    const u = (r() + r() - 1) * 0.46;
    ell(g, rgb(blend(MOSS[1], r() < 0.25 ? MOSS[3] : MOSS[2], r()), 0.85), x + u * w, y - h * 0.3 + (r() - 0.5) * h * 0.6, 0.9 + r() * 1.8, 0.7 + r());
  }
  if (hang) for (let k = 0; k < w / 7; k++) {
    const a = x + (r() - 0.5) * w * 0.9;
    line(g, rgb(blend(MOSS[0], MOSS[2], r()), 0.8), 0.8 + r() * 1.2, [[a, y], [a + (r() - 0.5) * 3, y + hang * (0.3 + r() * 0.7)]]);
  }
}
// A root: one tapering curve, thick where it comes out, wandering and forking as it goes, its lit edge up and left.
export function root(g, x, y, len, a, w, r, deep = 0) {
  const n = Math.max(10, Math.round(len / 9));
  const [s1, s2] = [r() * 50, r() * 50];
  const pts = [[x, y, a]];
  let d = a;
  for (let k = 1; k <= n; k++) {
    d += (vn(k * 0.42, s1) - 0.5) * 0.62 + (vn(k * 1.1, s2) - 0.5) * 0.3 + (Math.PI / 2 - d) * 0.05;
    const [px0, py0] = pts[k - 1];
    pts.push([px0 + (Math.cos(d) * len) / n, py0 + (Math.sin(d) * len) / n, d]);
  }
  const at = (k) => w * 0.5 * (1 - k / n) ** 0.8 * (0.86 + 0.3 * vn(k * 0.7, s2));
  const skin = (e, side) => pts.map(([q, v, t], k) => [q - Math.sin(t) * (at(k) + e) * side, v + Math.cos(t) * (at(k) + e) * side]);
  fillPts(g, '#130e09', [...skin(1.1, 1), ...skin(1.1, -1).reverse()]);
  if (w > 2) for (let k = 2; k < n - 1; k++) if (r() < 2.6 / n) root(g, pts[k][0], pts[k][1], len * (1 - k / n) * (0.55 + r() * 0.4) + 12, pts[k][2] + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.55), at(k) * 1.5, r, deep);
  fillPts(g, deep ? '#43341f' : '#58462e', [...skin(0, 1), ...skin(0, -1).reverse()]);
  g.lineJoin = g.lineCap = 'round';
  line(g, 'rgba(208,182,128,.34)', Math.max(0.5, w * 0.16), pts.slice(0, Math.ceil(n * 0.7)).map(([q, v, t], k) => [q + Math.sin(t) * at(k) * 0.45, v - Math.cos(t) * at(k) * 0.45]));
}

// ---------- The far wall, in lengths of SEG; a buttress stands over each join ----------
export const SEG = 1240;
// The brick's broken end against a cave: stepped by its own courses, never a line.
const tooth = (row, s) => (vn(row * 0.23, s) - 0.5) * 90 + (h1(row, s + 4) - 0.5) * 26;
function brickPath(g, a, b) {
  g.beginPath();
  const rows = [];
  for (let y = WALL_TOP; y < 330; y += 10) rows.push(y);
  let from = -2000;
  for (const [c0, c1] of [...CAVES, [1e5, 1e5]]) {
    if (c0 > a - 200 && from < b + 200) {
      for (const y of rows) {
        const x = from < -1000 ? from : from + tooth(y / 10, from);
        if (y === WALL_TOP) g.moveTo(x, y);
        g.lineTo(x, y), g.lineTo(x, y + 10);
      }
      for (const y of [...rows].reverse()) {
        const x = c0 > 9e4 ? c0 : c0 + tooth(y / 10, c0);
        g.lineTo(x, y + 10), g.lineTo(x, y);
      }
      g.closePath();
    }
    from = c1;
  }
  // The torn places in it (filled and clipped evenodd, so they're left open).
  for (const [x, y, rx, ry] of BREAKS) {
    if (x + rx < a - 60 || x - rx > b + 60) continue;
    const L = [];
    const R = [];
    for (let yy = Math.ceil((y - ry) / 10) * 10; yy < y + ry; yy += 10) {
      const half = rx * Math.sqrt(Math.max(0, 1 - ((yy + 5 - y) / ry) ** 2));
      L.push([x - half + (h1(yy, x) - 0.5) * 30, yy]);
      R.push([x + half + (h1(yy, x + 9) - 0.5) * 30, yy]);
    }
    L.forEach(([q, yy], i) => (i ? g.lineTo(q, yy) : g.moveTo(q, yy), g.lineTo(q, yy + 10)));
    R.reverse().forEach(([q, yy]) => (g.lineTo(q, yy + 10), g.lineTo(q, yy)));
    g.closePath();
  }
}
// An arched way in the wall: a drowned side drain, a walled-up door. `bars` rusted across it.
function archway(g, x, w, top, foot, bars, r) {
  const ring = (d) => {
    g.beginPath();
    g.moveTo(x - w - d, foot);
    g.lineTo(x - w - d, top + w);
    g.arc(x, top + w, w + d, Math.PI, 0);
    g.lineTo(x + w + d, foot);
    g.closePath();
  };
  g.save();
  g.translate(2, 3);
  ring(10);
  g.fillStyle = 'rgba(6,5,3,.45)';
  g.fill();
  g.restore();
  for (let k = 0; k < 11; k++) {
    const a0 = Math.PI + (k / 11) * Math.PI;
    const a1 = Math.PI + ((k + 0.86) / 11) * Math.PI;
    const t = 0.75 + r() * 0.5;
    fillPts(g, `rgb(${94 * t | 0},${84 * t | 0},${62 * t | 0})`, [[w, a0], [w, a1], [w + 9, a1], [w + 9, a0]].map(([d, a]) => [x + Math.cos(a) * d, top + w + Math.sin(a) * d]));
  }
  for (let y = top + w; y < foot; y += 11) for (const s of [-1, 1]) {
    const t = 0.7 + r() * 0.5;
    g.fillStyle = `rgb(${94 * t | 0},${84 * t | 0},${62 * t | 0})`;
    g.fillRect(s < 0 ? x - w - 9 : x + w, y + 0.6, 9, 9.8);
  }
  ring(0);
  g.fillStyle = vgrad(g, top, foot, [[0, '#030404'], [1, '#0a0f0d']]);
  g.fill();
  line(g, 'rgba(190,176,120,.22)', 1.6, [[x + w - 1, foot], [x + w - 1, top + w]]);
  if (bars) for (let k = x - w + 7; k < x + w; k += 9) {
    if (r() < 0.2) continue;
    const up = top + w - Math.sqrt(Math.max(0, w * w - (k - x) ** 2));
    const bend = r() < 0.3 ? (r() - 0.5) * 14 : 0;
    line(g, '#0c0908', 4, [[k, up], [k + bend, foot - r() * 14]]);
    line(g, '#6b432a', 2.4, [[k, up], [k + bend, foot - 6]]);
  }
  moss(g, x, top - 8, w * 1.8, 6, r, 16);
}
const outfall = (g, x, y, q, r) => {
  fillPts(g, vgrad(g, y, y + 110, [[0, 'rgba(62,84,36,.7)'], [1, 'rgba(62,84,36,0)']]), [[x - q * 0.8, y], [x - q * 1.2, y + 60], [x - q * 0.5, y + 108], [x + q * 0.4, y + 92], [x + q * 1.2, y + 40], [x + q * 0.8, y]]);
  oval(g, 'rgba(6,5,3,.5)', x + 1.5, y + 2.5, q + 6, q + 6);
  oval(g, '#5a4632', x, y, q + 4, q + 4);
  oval(g, '#050706', x + 0.5, y + 0.8, q, q);
  moss(g, x, y - q - 2, q * 2.4, 5, r, 10);
};
// Rusted mains along the wall, sprung off their brackets and broken.
function mains(g, a, b) {
  for (const [x0, x1, y0, y1, w] of [[430, 880, -48, -40, 9], [980, 1480, -44, -58, 9], [1560, 2260, -50, -50, 9], [3640, 4240, -48, -38, 9], [4420, 4860, -50, -54, 9], [6520, 6900, -46, -30, 9], [440, 700, -66, -66, 5], [1700, 2500, -64, -70, 5]]) {
    if (x1 < a || x0 > b) continue;
    const p = [[x0, y0], [x1, y1]];
    g.lineCap = 'butt';
    line(g, '#0d0906', w + 3, p);
    line(g, '#5d3c28', w, p);
    line(g, 'rgba(214,150,96,.4)', w * 0.22, p.map(([x, y]) => [x, y - w * 0.26]));
    line(g, 'rgba(14,8,5,.5)', w * 0.3, p.map(([x, y]) => [x, y + w * 0.3]));
    const r = seeded(x0 + 900);
    for (let x = x0 + 40; x < x1; x += 90 + r() * 90) {
      const y = mix(y0, y1, (x - x0) / (x1 - x0));
      g.fillStyle = '#2b1c13';
      g.fillRect(x, y - w / 2 - 2, 8, w + 4);
      g.fillStyle = vgrad(g, y + w / 2, y + 50, [[0, 'rgba(136,66,28,.5)'], [1, 'rgba(136,66,28,0)']]);
      g.fillRect(x + 1, y + w / 2, 4, 44);
      if (r() < 0.5) moss(g, x + 20, y - w / 2, 34, 4, r, 18);
    }
    oval(g, '#060504', x1, y1, w * 0.3, w * 0.5);
  }
}
const far = (i) => [`far${i}`, i * SEG, WALL_TOP, SEG, 460, function* (g) {
    const a = i * SEG;
    const b = a + SEG;
    const near = (x, w = 120) => x > a - w && x < b + w;
    yield* rockSteps(g, a, b, WALL_TOP, 340, 3100 + (i + 2) * 37, { moss: 0.34 });
    // Roots through the rock before the brick goes over them.
    for (let k = 0; k < 14; k++) {
      const r = seeded(k * 77 + (i + 2) * 901 + 5);
      root(g, a + r() * SEG, WALL_TOP + r() * 90, 90 + r() * 170, 1.2 + r() * 0.8, 3 + r() * 6, r, 1);
    }
    g.save();
    brickPath(g, a, b);
    // The thickness of the broken brick: a shade thrown on the rock behind.
    g.save();
    g.shadowColor = 'rgba(0,0,0,.85)';
    g.shadowBlur = 14 * px.k;
    g.fillStyle = '#2c2218';
    g.fill('evenodd');
    g.restore();
    g.clip('evenodd');
    yield* brickSteps(g, a, b, WALL_TOP, 340, 75 + i * 17, { bw: 25, bh: 10, render: 0 });
    // A hundred years of damp: the red gone out of it, green and black in sheets.
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = '#8f9a78';
    g.fillRect(a, WALL_TOP, SEG, 460);
    g.globalCompositeOperation = 'source-over';
    const r = seeded(i * 53 + 117);
    for (let k = 0; k < 54; k++) glow(g, k % 3 ? '34,52,28' : '12,16,12', a + r() * SEG, WALL_TOP + r() * 420, 40 + r() * 90, 0.5 + r() * 0.35, 26 + r() * 70);
    // Courses that have slipped, bricks that have gone.
    for (let k = 0; k < 60; k++) {
      const x = a + Math.floor(r() * (SEG / 25)) * 25;
      const y = WALL_TOP + Math.floor(r() * 44) * 10;
      g.fillStyle = 'rgba(5,7,6,.75)';
      g.fillRect(x + 1, y + 1, 12 + (k % 2) * 11, 8);
      if (r() < 0.4) moss(g, x + 12, y + 9, 22, 4, r, 12);
    }
    // Cracks running down it.
    for (let k = 0; k < 6; k++) {
      let x = a + r() * SEG;
      const pts = [[x, WALL_TOP]];
      for (let y = WALL_TOP; y < 300; y += 10 + r() * 16) pts.push([(x += (r() - 0.5) * 22), y]);
      line(g, 'rgba(4,5,4,.6)', 2, pts);
      line(g, 'rgba(176,170,120,.1)', 1, pts.map(([p, q]) => [p + 1.5, q]));
    }
    g.restore();
    yield;
    const q = seeded(i * 131 + 269);
    for (const [x, w, top, foot, bars] of [[580, 23, -26, 38, 1], [1120, 28, 160, 320, 1], [1840, 18, -22, 38, 0], [2060, 30, 150, 320, 1], [3820, 26, 170, 320, 1], [4190, 24, -28, 38, 1], [4790, 19, -20, 38, 0], [6820, 25, 160, 320, 1], [480, 30, 168, 320, 1]]) if (near(x)) archway(g, x, w, top, foot, bars, q);
    for (const [x, y, w] of [[690, -6, 11], [735, 4, 6], [1530, -10, 13], [2290, 4, 8], [3700, -8, 12], [4560, -4, 9], [6880, -12, 10]]) if (near(x)) outfall(g, x, y, w, q);
    mains(g, a, b);
    // Iron rungs, some gone.
    for (const x of [330, 1960, 4010]) if (near(x)) for (let y = -60; y < 240; y += 12) {
      if (h1(y, x) < 0.25) continue;
      line(g, 'rgba(4,5,4,.7)', 3, [[x - 9, y + 2], [x + 9, y + 2 + h1(y, 3) * 3]]);
      line(g, '#70482d', 2.2, [[x - 9, y], [x + 9, y + h1(y, 3) * 3]]);
    }
    yield;
    towpath(g, a, b);
    yield;
    // The caves' own: shelves with boulders at the water, dripstone.
    for (let k = Math.floor((a - 100) / 58); k < (b + 100) / 58; k++) {
      const x = k * 58 + h1(k, 61) * 40;
      const c = seeded(k * 19 + 4600);
      if (!inCave(x) && pathAt(x)) continue;
      const w = 16 + c() * 30;
      stone(g, x, 46 + c() * 12, w, 12 + c() * 16, blend([44, 52, 44], [84, 88, 70], c()), c, 0.25);
      moss(g, x - 2, 38 + c() * 6, w * 1.5, 6, c, 14);
      if (c() < 0.4) J.fern(g, x + 8, 40, 15 + c() * 14, c);
    }
    for (let k = Math.floor((a - 60) / 33); k < (b + 60) / 33; k++) {
      const x = k * 33 + h1(k, 63) * 26;
      if (!inCave(x)) continue;
      const len = 26 + h1(k, 64) * 90;
      drip(g, x, -70 - h1(k, 65) * 30, 8 + h1(k, 66) * 12, len, 1);
    }
    yield;
    // Under the water: weed and slime down from the old levels, silt banked at the foot.
    const u = seeded(i * 17 + 340);
    for (let x = a + u() * 20; x < b; x += 13 + u() * 26) {
      const len = 24 + u() * 90;
      const col = blend([28, 50, 26], [80, 110, 46], u());
      g.lineCap = 'round';
      for (let s = 0; s < 3; s++) line(g, rgb(col, 0.5), 1 + u() * 2, [[x + s * 3, 50], [x + s * 3 + 3, 50 + len * 0.5], [x + s * 4 + 8 + u() * 6, 50 + len]]);
    }
    for (let x = a; x < b; x += 24 + u() * 30) glow(g, '22,30,22', x, 322, 50 + u() * 40, 0.8, 26 + u() * 22);
    g.fillStyle = vgrad(g, 190, 330, [[0, 'rgba(4,9,8,0)'], [1, 'rgba(4,9,8,.62)']]);
    g.fillRect(a, 190, SEG, 160);
    yield;
    greens(g, a, b);
    // Up into the dark.
    g.fillStyle = vgrad(g, WALL_TOP, -24, [[0, 'rgba(2,4,3,.9)'], [1, 'rgba(2,4,3,0)']]);
    g.fillRect(a, WALL_TOP, SEG, 100);
  }];
export const farArt = (i) => stepped(...far(i));
export const farSteps = (i) => bakeSteps(...far(i));
export function drip(g, x, y, w, len, lit) {
  const pts = [[x - w, y], [x - w * 0.62, y + len * 0.3], [x - w * 0.24, y + len * 0.7], [x, y + len], [x + w * 0.2, y + len * 0.66], [x + w * 0.55, y + len * 0.32], [x + w, y]];
  fillPts(g, hgrad(g, x - w, x + w, [[0, '#5d6656'], [0.35, '#3f4a42'], [1, '#111817']]), pts);
  if (lit) line(g, 'rgba(196,204,158,.2)', 1, pts.slice(0, 4));
}
// The towpath: worn flags and their edge stones, heaved up, broken off where it fell in, moss over all of it, things left on it.
function towpath(g, a, b) {
  const runs = [];
  let x0 = -900;
  for (const [p, q] of GONE) runs.push([x0, p]), (x0 = q);
  for (const [p, q] of runs) {
    if (q < a - 80 || p > b + 80) continue;
    const r = seeded(p + 5000);
    const sag = (x) => (vn(x / 90, 12) - 0.5) * 5 + Math.max(0, 26 - (q - x)) * 0.24 + Math.max(0, 26 - (x - p)) * 0.24;
    g.fillStyle = 'rgba(5,7,5,.6)';
    g.fillRect(p, 8, q - p, 30);
    for (let x = p; x < q; ) {
      const w = Math.min(q - x, 24 + r() * 22);
      const t = 0.62 + r() * 0.34;
      const y = sag(x + w / 2);
      fillPts(g, `rgb(${118 * t | 0},${114 * t | 0},${84 * t | 0})`, [[x + 4, 36 + y], [x + w + 3, 36 + y + r()], [x + w - 1, 50 + y], [x, 50 + y + r()]]);
      // Its edge stone, deeper than the flag, a corner gone.
      const s = 0.8 + r() * 0.3;
      fillPts(g, `rgb(${126 * s | 0},${120 * s | 0},${88 * s | 0})`, [[x, 50 + y], [x + w - 1.4 - r() * 3, 50 + y], [x + w - 1.2, 53 + y], [x + w - 1.6, 64 + y], [x + 1 + r() * 3, 65 + y]]);
      line(g, 'rgba(238,232,180,.34)', 1.1, [[x + 1, 50.6 + y], [x + w - 4, 50.6 + y]]);
      line(g, 'rgba(6,8,5,.55)', 2, [[x + 2, 64 + y], [x + w - 2, 63 + y]]);
      if (r() < 0.72) moss(g, x + w / 2, 50 + y, w * (0.7 + r() * 0.6), 6, r, 18);
      if (r() < 0.42) moss(g, x + w * 0.4, 40 + y, w, 6, r);
      x += w;
    }
    for (let k = 0; k < 4; k++) for (const e of [p, q]) stone(g, e + (r() - 0.5) * 44, 60 + r() * 14, 8 + r() * 12, 6 + r() * 8, [84, 82, 62], r, 0.2);
  }
}
// Everything growing on the wall: ferns on the path and the ledges, ivy down the brick, big leaves and roots under each hole in the roof.
function greens(g, a, b) {
  for (let k = Math.floor((a - 80) / 47); k < (b + 80) / 47; k++) {
    const r = seeded(k * 7 + 9300);
    const x = k * 47 + r() * 40;
    const sun = Math.max(...SUNS.map(([s, w]) => 1 - Math.abs(s + 30 - x) / (w * 3.4)), 0);
    const lush = 0.34 + sun * 0.66;
    if (r() < lush) J.fern(g, x, 40 + r() * 8, 13 + r() * 12 + sun * 10, r);
    if (r() < lush * 0.7) J.climber(g, x + 12, -90 + r() * 30, 34 + r() * 18, 16 + r() * 18, r);
    if (sun > 0.25 && r() < 0.5) J.ear(g, x, 44, 15 + sun * 13, r);
    if (sun > 0.2 && r() < 0.5) J.leafCluster(g, x, -60 + r() * 26, 20 + r() * 18, r);
    if (r() < 0.16) for (let m = 0; m < 4; m++) shroom(g, x + m * 5, 48 + r() * 4, 3 + r() * 4);
  }
  for (const [x, w] of SUNS) {
    if (x < a - 200 || x > b + 200) continue;
    const r = seeded(Math.abs(x) * 3 + 1);
    for (let k = 0; k < 6; k++) root(g, x + (r() - 0.5) * w * 3.4, WALL_TOP + 10, 100 + r() * 130, 1.1 + r(), 3 + r() * 5, r);
    for (let k = 0; k < 5; k++) J.leafCluster(g, x + (r() - 0.5) * w * 3.6, -82 + r() * 40, 24 + r() * 20, r);
  }
}
// The drains' own mushrooms: pale caps on thin stems.
export function shroom(g, x, y, s) {
  line(g, '#a59f80', s * 0.24, [[x, y], [x + 0.6, y - s]]);
  oval(g, '#2d2a1d', x + 0.6, y - s + 0.7, s * 0.66, s * 0.4);
  oval(g, '#c9bf94', x + 0.4, y - s, s * 0.6, s * 0.34);
}

// What stands over a join: a brick pier heaved by roots, or the cave's own column.
export const buttressArt = (cave) =>
  bake(`butt${cave}`, -60, WALL_TOP, 120, 460, (g) => {
    const r = seeded(60 + cave);
    const L = (y) => -30 - (cave ? 16 * Math.abs((y - 110) / 200) ** 1.6 : 0) + (vn(y / 24, 5 + cave) - 0.5) * (cave ? 18 : 5);
    const R = (y) => 30 + (cave ? 18 * Math.abs((y - 110) / 200) ** 1.6 : 0) + (vn(y / 26, 8 + cave) - 0.5) * (cave ? 18 : 5);
    const pts = [];
    for (let y = WALL_TOP; y <= 340; y += 8) pts.push([L(y), y]);
    for (let y = 340; y >= WALL_TOP; y -= 8) pts.push([R(y), y]);
    poly(g, pts);
    g.save();
    g.clip();
    if (cave) rockFaces(g, -60, 60, WALL_TOP, 340, 707, { moss: 0.5, grain: 380 });
    else {
      brickWall(g, -60, 60, WALL_TOP, 340, 93, { bw: 22, bh: 10, render: 0 });
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#929c7c';
      g.fillRect(-60, WALL_TOP, 120, 460);
      g.globalCompositeOperation = 'source-over';
      for (let k = 0; k < 9; k++) glow(g, '34,54,28', (r() - 0.5) * 70, WALL_TOP + r() * 440, 34, 0.7, 40);
    }
    g.fillStyle = hgrad(g, -44, 46, [[0, 'rgba(240,232,180,.14)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(2,5,4,.62)']]);
    g.fillRect(-60, WALL_TOP, 120, 460);
    g.restore();
    for (let k = 0; k < 3; k++) root(g, -20 + k * 20, WALL_TOP + 20, 200 + r() * 120, 1.5, 6, r);
    moss(g, 0, 60, 74, 12, r, 40);
    J.climber(g, -14, -100, 60, 26, r);
    J.climber(g, 16, -100, 90, 22, r);
    g.fillStyle = vgrad(g, WALL_TOP, -24, [[0, 'rgba(2,4,3,.9)'], [1, 'rgba(2,4,3,0)']]);
    g.globalCompositeOperation = 'source-atop';
    g.fillRect(-60, WALL_TOP, 120, 100);
    g.globalCompositeOperation = 'source-over';
  });
// The side of anything built across the canal, carried back along it: wet brick, or rock.
export const sideArt = (cave) =>
  bake(`side${cave}`, 0, WALL_TOP, 80, 460, (g) => {
    if (cave) rockFaces(g, 0, 80, WALL_TOP, 340, 333, { moss: 0.2, grain: 420 });
    else {
      brickWall(g, 0, 80, WALL_TOP, 340, 333, { bw: 20, bh: 10, render: 0 });
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#8b967a';
      g.fillRect(0, WALL_TOP, 80, 460);
      g.globalCompositeOperation = 'source-over';
    }
    g.fillStyle = 'rgba(6,12,10,.46)';
    g.fillRect(0, WALL_TOP, 80, 460);
  });

// The bed from straight above, its far edge first: silt over old setts, drifts, lost bricks, leaves.
export const bedArt = () =>
  bake('bed', 0, 0, 800, 120, (g) => {
    const r = seeded(404);
    g.fillStyle = '#4a4c34';
    g.fillRect(0, 0, 800, 120);
    for (let y = 0; y < 120; y += 12) for (let x = (y / 12) % 2 ? -12 : 0; x < 800; x += 25) {
      const t = r();
      g.fillStyle = `rgba(${t < 0.5 ? '24,28,20' : '138,134,96'},${(0.08 + t * 0.2).toFixed(2)})`;
      g.beginPath();
      g.roundRect(x + 1, y + 1, 22, 10, 4);
      g.fill();
    }
    for (let k = 0; k < 70; k++) {
      const [x, y, w] = [r() * 800, r() * 120, 24 + r() * 70];
      for (const o of [-800, 0, 800]) oval(g, r() < 0.6 ? 'rgba(84,84,54,.55)' : 'rgba(26,32,22,.5)', x + o, y, w, 3 + r() * 8);
    }
    for (let k = 0; k < 120; k++) {
      g.save();
      g.translate(14 + r() * 770, 6 + r() * 108);
      g.rotate((r() - 0.5) * 1.2);
      g.fillStyle = 'rgba(8,10,6,.5)';
      g.fillRect(-6, -1, 14, 5);
      g.fillStyle = ['#6a4632', '#7a5640', '#86806a', '#54624a'][k % 4];
      g.fillRect(-7, -3, 5 + r() * 9, 4 + r() * 2);
      g.fillStyle = 'rgba(244,236,190,.16)';
      g.fillRect(-7, -3, 8, 1);
      g.restore();
    }
    for (let k = 0; k < 90; k++) ell(g, ['#6f7a3a', '#8a6a30', '#5a6a34'][k % 3], r() * 800, r() * 120, 2 + r() * 3, 1 + r(), r() * 3);
    for (let k = 0; k < 26; k++) moss(g, r() * 800, r() * 120, 30 + r() * 30, 5, r);
    g.fillStyle = vgrad(g, 0, 120, [[0, 'rgba(4,9,7,.66)'], [0.5, 'rgba(4,9,7,.06)'], [1, 'rgba(4,9,7,.3)']]);
    g.fillRect(0, 0, 800, 120);
  });

// ---------- Live greens, each a small picture that sways ----------
// Hanging from the vault: 0 a vine, 1 a root's tangle, 2 a curtain of ivy, 3 a fern with moss under it. Top at (0, 0).
export const hangArt = (i) =>
  bake(`hang${i}`, -44, -6, 88, 210, (g) => {
    const r = seeded(i * 11 + 70);
    if (i === 0) {
      for (const x of [-9, 3, 12]) {
        const len = 100 + r() * 90;
        line(g, '#26321c', 2.2, [[x, -4], [x + 5, len * 0.5], [x - 2, len]]);
        for (let y = 10; y < len; y += 11) J.leafCluster(g, x + (r() - 0.5) * 8, y, 9 + r() * 6, r);
      }
    } else if (i === 1) for (let k = 0; k < 7; k++) root(g, -18 + k * 6, -4, 90 + r() * 100, 1.45 + (r() - 0.5) * 0.5, 2 + r() * 4, r);
    else if (i === 2) for (let k = 0; k < 5; k++) J.climber(g, -26 + k * 13, -4, 70 + r() * 100, 11, r);
    else {
      moss(g, 0, 4, 60, 12, r, 60);
      for (let k = 0; k < 3; k++) J.fern(g, -16 + k * 16, 12, 24 + r() * 10, r);
      for (let k = 0; k < 5; k++) line(g, '#3c5128', 1.2, [[-20 + k * 10, 6], [-22 + k * 10 + r() * 6, 60 + r() * 90]]);
    }
  });
// Standing in the silt, streaming down the current. Foot at (0, 0).
export const weedArt = (i) =>
  bake(`weed${i}`, -24, -104, 140, 110, (g) => {
    const r = seeded(i * 13 + 90);
    for (let k = 0; k < 11; k++) {
      const x = -13 + k * 2.6;
      const len = (i === 2 ? 46 : 74) + r() * (i === 2 ? 26 : 56);
      const c = blend([20, 42, 24], i === 1 ? [112, 116, 44] : [70, 116, 58], r());
      // Upright at the foot, streaming right by its tip, a slow wave along it.
      const ph = r() * 6;
      const p = [[x, 3, -Math.PI / 2]];
      const n = 16;
      for (let m = 1; m <= n; m++) {
        const u = m / n;
        const a = -Math.PI / 2 + (0.35 + 0.95 * u ** 0.8) * (0.8 + k * 0.03) + Math.sin(u * 7 + ph) * 0.34 * u;
        p.push([p[m - 1][0] + (Math.cos(a) * len) / n, p[m - 1][1] + (Math.sin(a) * len) / n, a]);
      }
      const w = i === 0 ? 2.6 + r() * 1.6 : 1.1 + r() * 0.6;
      const side = (q) => p.map(([X, Y, a], m) => [X - Math.sin(a) * w * q * Math.sin(Math.PI * Math.min(1, 0.25 + (m / n) * 0.75)), Y + Math.cos(a) * w * q * Math.sin(Math.PI * Math.min(1, 0.25 + (m / n) * 0.75))]);
      fillPts(g, rgb(c), [...side(1), ...side(-1).reverse()]);
      line(g, rgb(blend(c, [196, 206, 120], 0.4), 0.5), 0.6, p.slice(3, 13));
      if (i) for (let m = 3; m < n; m++) for (const q of [-1, 1]) ell(g, rgb(blend(c, i === 1 ? [186, 176, 84] : [120, 160, 84], 0.2 + r() * 0.3)), p[m][0] - Math.sin(p[m][2]) * 3 * q, p[m][1] + Math.cos(p[m][2]) * 3 * q, 3.6, 1.2, p[m][2] + q * 0.6);
    }
  });

// ---------- What the town has lost down its drains. Each stands at (0, 0) on its foot, about right beside a man of 52 ----------
const W = '#7a5a38';
const JUNK = {
  bike: [-34, -40, 68, 44, (g) => {
    for (const x of [-18, 18]) {
      for (const [c, w] of [[INK, 5], ['#7d5136', 2.6]]) (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.arc(x, -13, 12, 0.4, TAU - (x > 0 ? 0.5 : 0)), g.stroke();
      for (let k = 0; k < 7; k++) line(g, 'rgba(200,170,130,.35)', 0.6, [[x, -13], [x + Math.cos(k) * 11, -13 + Math.sin(k) * 11]]);
    }
    for (const [c, w] of [[INK, 5], ['#4f6a52', 2.6]]) {
      line(g, c, w, [[-18, -13], [-6, -30], [12, -30], [2, -13], [-18, -13]]);
      line(g, c, w, [[-6, -30], [2, -13]]), line(g, c, w, [[18, -13], [11, -36], [5, -38]]);
    }
    ink(g, '#2c2018', () => g.ellipse(-8, -34, 7, 2.6, -0.1, 0, TAU));
  }],
  tub: [-30, -34, 62, 38, (g) => {
    ink(g, '#b9b7a0', () => (g.moveTo(-26, -24), g.quadraticCurveTo(-24, -3, -10, -3), g.lineTo(13, -3), g.quadraticCurveTo(25, -4, 27, -28), g.lineTo(23, -29), g.quadraticCurveTo(20, -24, -26, -24)), 2);
    oval(g, '#262c26', -1, -24, 23, 3);
    line(g, 'rgba(255,255,230,.5)', 1.4, [[-23, -20], [-19, -9]]);
    for (const x of [-15, 14]) ink(g, '#5a4632', () => (g.moveTo(x - 4, -4), g.lineTo(x + 4, -4), g.lineTo(x + 1, 1), g.lineTo(x - 2, 1)), 1.2);
    for (const x of [-12, 4, 16]) line(g, 'rgba(120,62,28,.55)', 2.4, [[x, -23], [x + 1, -12]]);
  }],
  chair: [-18, -38, 36, 42, (g) => {
    for (const [a, b] of [[[-10, -36], [-12, 0]], [[-10, -16], [10, -16]], [[10, -16], [13, 0]], [[4, -15], [5, 0]], [[-12, -32], [-2, -34]]]) line(g, INK, 5.4, [a, b]), line(g, W, 3, [a, b]);
    ink(g, '#7c3f33', () => (g.moveTo(-11, -20), g.lineTo(12, -20), g.lineTo(13, -14), g.lineTo(-11, -14)), 1.6);
    line(g, '#d9c08c', 1, [[-8, -18.6], [9, -18.6]]);
  }],
  clock: [-14, -70, 28, 74, (g) => {
    ink(g, '#5b3c26', () => (g.moveTo(-9, 0), g.lineTo(-9, -44), g.lineTo(-11, -46), g.lineTo(-11, -62), g.quadraticCurveTo(0, -74, 11, -62), g.lineTo(11, -46), g.lineTo(9, -44), g.lineTo(9, 0)), 2);
    line(g, 'rgba(240,190,130,.4)', 1.2, [[-7.4, -2], [-7.4, -43]]);
    ink(g, '#d8cda6', () => g.arc(0, -55, 7.4, 0, TAU), 1.6);
    line(g, INK, 1.3, [[0, -55], [0, -60.4]]), line(g, INK, 1.3, [[0, -55], [4, -53]]);
    ink(g, '#131512', () => g.rect(-5, -38, 10, 28), 1.4);
    line(g, '#b08a44', 1.2, [[1, -38], [3, -21]]), oval(g, '#c9a24a', 3, -19, 3, 3);
  }],
  umbrella: [-22, -34, 46, 38, (g) => {
    line(g, INK, 3.6, [[0, -28], [5, 0]]), line(g, '#8a6a44', 1.8, [[0, -28], [5, 0]]);
    ink(g, '#39463f', () => (g.moveTo(-20, -14), g.quadraticCurveTo(-14, -32, 0, -31), g.quadraticCurveTo(15, -31, 21, -15), g.quadraticCurveTo(15, -19, 11, -14), g.quadraticCurveTo(5, -19, 0, -14), g.quadraticCurveTo(-6, -19, -10, -14), g.quadraticCurveTo(-15, -18, -20, -14)), 1.8);
    for (const x of [-10, 1, 11]) line(g, 'rgba(190,210,180,.3)', 0.9, [[0, -30], [x, -15]]);
  }],
  wheel: [-22, -42, 44, 46, (g) => {
    for (const [c, w] of [[INK, 8], ['#6e4c30', 5]]) (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.arc(0, -19, 17, 0, TAU), g.stroke();
    for (let k = 0; k < 8; k++) if (k !== 3) line(g, INK, 4, [[0, -19], [Math.cos(k * 0.785) * 15, -19 + Math.sin(k * 0.785) * 15]]), line(g, '#835d3a', 2.2, [[0, -19], [Math.cos(k * 0.785) * 15, -19 + Math.sin(k * 0.785) * 15]]);
    ink(g, '#463020', () => g.arc(0, -19, 4.4, 0, TAU), 1.6);
  }],
  bucket: [-12, -24, 24, 26, (g) => {
    ink(g, '#7d8478', () => (g.moveTo(-9, -15), g.lineTo(9, -15), g.lineTo(6.4, 0), g.lineTo(-6.4, 0)), 1.8);
    oval(g, '#1b211d', 0, -15, 8.4, 2);
    g.strokeStyle = INK, g.lineWidth = 1.6, g.beginPath(), g.arc(0, -15, 9, Math.PI * 1.1, Math.PI * 1.75), g.stroke();
    line(g, 'rgba(140,70,30,.6)', 2, [[-3, -12], [-2, -3]]);
  }],
  cage: [-14, -36, 28, 40, (g) => {
    for (let k = -2; k <= 2; k++) line(g, '#a5803f', 1.2, [[k * 4.4, 0], [k * 4.6, -20], [k * 2, -28], [0, -30]]);
    for (const y of [-1, -10, -20]) line(g, '#c09a50', 1.5, [[-10, y], [10, y]]);
    ink(g, '#5a4426', () => g.rect(-11, -3, 22, 4), 1.4);
    line(g, '#c09a50', 1.4, [[0, -30], [0, -33]]), line(g, '#8a6a34', 1.6, [[-6, -10], [6, -10]]);
  }],
  door: [-20, -68, 40, 72, (g) => {
    ink(g, '#46604f', () => (g.moveTo(-16, 0), g.lineTo(-16, -64), g.lineTo(15, -64), g.lineTo(15, -10), g.lineTo(9, 0)), 2);
    for (const [x, y, w, h] of [[-12, -60, 10, 24], [1, -60, 10, 24], [-12, -32, 10, 26], [1, -32, 10, 20]]) ink(g, '#375041', () => g.rect(x, y, w, h), 1), line(g, 'rgba(210,226,180,.24)', 1, [[x, y + h], [x, y], [x + w, y]]);
    oval(g, '#c9a24a', 11.6, -32, 2, 2);
    for (let k = 0; k < 6; k++) line(g, '#8a7a58', 1.6, [[-14 + k * 5, -4 - k * 9], [-12 + k * 5, -12 - k * 9]]);
  }],
  trunk: [-22, -26, 44, 28, (g) => {
    ink(g, '#6a4a2e', () => (g.moveTo(-18, 0), g.lineTo(-18, -15), g.quadraticCurveTo(0, -25, 18, -15), g.lineTo(18, 0)), 2);
    for (const x of [-11, 9]) (g.fillStyle = '#2f2a22'), g.fillRect(x, -21, 3.4, 21);
    line(g, INK, 1.6, [[-18, -13], [18, -13]]), line(g, 'rgba(244,206,150,.3)', 1.2, [[-15, -17], [0, -21], [14, -17.6]]);
    ink(g, '#b8924a', () => g.rect(-2.6, -15, 5.2, 6), 1.2);
  }],
  lamp: [-12, -92, 26, 96, (g) => {
    for (const [c, w] of [[INK, 6.4], ['#34403a', 3.6]]) line(g, c, w, [[0, 0], [0, -72]]);
    for (const y of [-6, -34, -64]) line(g, '#46544b', 6, [[-2.6, y], [2.6, y]]);
    ink(g, '#3c4a44', () => (g.moveTo(-5, -72), g.lineTo(5, -72), g.lineTo(8, -86), g.lineTo(-8, -86)), 1.8);
    line(g, 'rgba(200,214,190,.5)', 1, [[-3, -74], [-5, -84]]), line(g, INK, 1.4, [[1, -73], [4, -80], [0, -85]]);
  }],
  gram: [-20, -44, 42, 48, (g) => {
    ink(g, '#5d3d25', () => g.rect(-12, -12, 24, 12), 1.8);
    line(g, INK, 4, [[6, -12], [8, -22]]), line(g, '#b08a44', 2.2, [[6, -12], [8, -22]]);
    ink(g, '#a8803c', () => (g.moveTo(8, -20), g.quadraticCurveTo(2, -28, -16, -27), g.quadraticCurveTo(-10, -34, -6, -42), g.quadraticCurveTo(6, -38, 12, -24)), 1.8);
    oval(g, '#33240f', -11, -34, 3.6, 8.4, 0.5), line(g, 'rgba(255,236,170,.6)', 1, [[-4, -39], [6, -30]]);
    oval(g, '#15120f', -2, -13, 9, 1.8);
  }],
  churn: [-11, -32, 22, 34, (g) => {
    ink(g, '#8b9184', () => (g.moveTo(-8, 0), g.lineTo(-9, -16), g.lineTo(-5, -23), g.lineTo(-6, -28), g.lineTo(6, -28), g.lineTo(5, -23), g.lineTo(9, -16), g.lineTo(8, 0)), 1.8);
    line(g, 'rgba(250,252,226,.55)', 1.6, [[-5.4, -2], [-6, -15]]), line(g, '#5c6258', 1.6, [[-8.6, -8], [8.6, -8]]);
    line(g, 'rgba(140,70,30,.6)', 2.4, [[3, -16], [4, -4]]);
  }],
  bust: [-15, -38, 30, 42, (g) => {
    ink(g, '#a8a68e', () => (g.moveTo(-12, 0), g.quadraticCurveTo(-13, -10, -5, -13), g.lineTo(-5, -17), g.quadraticCurveTo(-9, -34, 1, -35), g.quadraticCurveTo(10, -33, 7, -24), g.lineTo(9, -20), g.lineTo(6, -18), g.lineTo(5, -13), g.quadraticCurveTo(13, -10, 12, 0)), 1.8);
    for (let k = 0; k < 5; k++) line(g, '#6c7050', 1.8, [[-6 + k * 2.6, -32 + (k % 2) * 1.6], [-4.6 + k * 2.6, -35]]);
    line(g, '#55573f', 1.2, [[3, -26], [6, -26.6]]), line(g, 'rgba(255,255,226,.4)', 1.2, [[-5, -29], [-5.4, -20]]);
  }],
  piano: [-30, -46, 62, 50, (g) => {
    ink(g, '#33261d', () => (g.moveTo(-26, 0), g.lineTo(-26, -42), g.lineTo(24, -42), g.lineTo(24, 0)), 2.2);
    ink(g, '#4a3628', () => g.rect(-28, -24, 56, 6), 1.6);
    for (let k = 0; k < 15; k++) {
      if (h1(k, 3) < 0.2) continue;
      g.fillStyle = k % 3 === 1 ? '#171512' : '#d8d0ae';
      g.fillRect(-25 + k * 3.4, -23 + (h1(k, 8) < 0.2 ? 2 : 0), 2.6, 4);
    }
    ink(g, '#241a14', () => g.rect(-20, -38, 38, 10), 1);
    for (const x of [-22, 20]) line(g, '#5d4432', 4, [[x, -17], [x, -1]]);
    line(g, 'rgba(236,206,160,.4)', 1.4, [[-25, -41], [22, -41]]);
  }],
  boat: [-64, -34, 128, 40, (g) => {
    ink(g, '#54614c', () => (g.moveTo(-60, -24), g.quadraticCurveTo(-40, 2, 0, 2), g.quadraticCurveTo(38, 1, 60, -30), g.lineTo(52, -27), g.quadraticCurveTo(20, -14, -56, -20)), 2.4);
    for (const y of [-12, -5]) line(g, 'rgba(10,14,10,.55)', 1.4, [[-46, y - 3], [0, y + 2], [44, y - 5]]);
    ink(g, '#0c110e', () => (g.moveTo(-14, -9), g.lineTo(-4, -12), g.lineTo(8, -8), g.lineTo(4, -1), g.lineTo(-10, -2)), 1.4);
    for (const x of [-34, -18, 20, 36]) line(g, INK, 4, [[x, -10], [x + 3, -25 - Math.abs(x) * 0.1]]), line(g, '#8a7450', 2.4, [[x, -10], [x + 3, -25 - Math.abs(x) * 0.1]]);
  }],
  sign: [-22, -52, 46, 56, (g) => {
    line(g, INK, 6, [[0, 0], [1, -48]]), line(g, W, 3.6, [[0, 0], [1, -48]]);
    for (const [y, d] of [[-44, 1], [-30, -1]]) ink(g, '#8f7a50', () => (g.moveTo(-d * 12, y - 5), g.lineTo(d * 14, y - 5), g.lineTo(d * 20, y), g.lineTo(d * 14, y + 5), g.lineTo(-d * 12, y + 5)), 1.6), line(g, 'rgba(30,22,12,.6)', 1.6, [[-d * 7, y - 1], [d * 10, y - 1]]);
  }],
  pram: [-24, -40, 50, 44, (g) => {
    ink(g, '#4b4438', () => (g.moveTo(-18, -28), g.lineTo(20, -28), g.quadraticCurveTo(17, -12, 0, -12), g.quadraticCurveTo(-15, -12, -18, -28)), 1.8);
    ink(g, '#35302a', () => (g.moveTo(-2, -28), g.lineTo(-18, -28), g.quadraticCurveTo(-18, -40, -6, -39), g.lineTo(-2, -28)), 1.6);
    line(g, INK, 2.6, [[20, -28], [26, -36]]);
    for (const x of [-10, 12]) for (const [c, w] of [[INK, 4], ['#8a6a44', 1.8]]) (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.arc(x, -6, 6, 0, TAU), g.stroke();
  }],
  bottle: [-6, -18, 12, 20, (g) => {
    ink(g, '#4f7a56', () => (g.moveTo(-4, 0), g.lineTo(-4, -9), g.lineTo(-1.6, -12), g.lineTo(-1.6, -16), g.lineTo(1.6, -16), g.lineTo(1.6, -12), g.lineTo(4, -9), g.lineTo(4, 0)), 1.4);
    line(g, 'rgba(230,255,220,.7)', 1, [[-2.4, -1.4], [-2.4, -8]]);
  }],
  boot: [-10, -20, 22, 22, (g) => {
    ink(g, '#4d3524', () => (g.moveTo(-6, -17), g.lineTo(3, -17), g.lineTo(3, -8), g.quadraticCurveTo(11, -6, 10, 0), g.lineTo(-6, 0)), 1.8);
    line(g, '#c9b48a', 1, [[0, -14], [3, -13]]), line(g, '#c9b48a', 1, [[0, -10], [3, -9]]), line(g, INK, 2.2, [[-6, -0.4], [10, -0.4]]);
  }],
};
export const junkArt = (kind) => {
  const [x, y, w, h, paint] = JUNK[kind];
  return bake(`junk-${kind}`, x - 3, y - 3, w + 6, h + 8, (g) => {
    g.lineJoin = g.lineCap = 'round';
    paint(g);
    // Years down here: slime on its upper side, a green cast over all of it.
    const r = seeded(kind.length * 31 + w);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(96,104,62,.2)';
    g.fillRect(x - 3, y - 3, w + 6, h + 8);
    for (let k = 0; k < 4; k++) moss(g, x + r() * w, y + h * (0.1 + r() * 0.7), 6 + r() * 9, 4, r, 7);
    g.globalCompositeOperation = 'source-over';
  });
};
// Where it all lies: [what, x, depth, turn, how far it has sunk, flipped]. On the bed, behind where you swim; the last list on the path.
export const ON_BED = [['bike', 90, 34, 0.1, 4], ['wheel', 380, 44, 0.5, 8], ['clock', 560, 30, 1.2, 10], ['bucket', 640, 18, 2, 3], ['piano', 900, 40, -0.16, 8], ['chair', 1070, 26, 0.5, 5], ['lamp', 1400, 46, -0.5, 10], ['tub', 1640, 30, -0.08, 6], ['boot', 1720, 16, 0.3, 1], ['door', 1980, 46, 0.34, 10], ['pram', 2110, 34, -0.2, 6], ['boat', 2640, 44, 0.06, 5], ['bust', 2900, 26, 0.3, 4], ['cage', 3120, 24, -0.4, 3], ['churn', 3220, 40, 1.3, 3], ['gram', 3480, 34, -0.2, 4], ['sign', 3660, 42, 0.26, 6], ['trunk', 3800, 24, 0.1, 5], ['bike', 3960, 44, -0.3, 10, 1], ['wheel', 4120, 20, -0.3, 10], ['piano', 4400, 44, 0.12, 10, 1], ['bust', 4560, 22, -0.6, 4, 1], ['umbrella', 5110, 24, 0.5, 2], ['chair', 5300, 36, -1.2, 4, 1], ['tub', 5560, 42, 0.14, 8, 1], ['boat', 5800, 40, -0.1, 8, 1], ['churn', 5960, 18, 0.2, 3], ['clock', 6080, 42, 0.5, 10], ['trunk', 6240, 34, -0.2, 6], ['cage', 6360, 28, 0.4, 3], ['lamp', 6560, 48, 0.6, 12, 1], ['gram', 7020, 30, 0.2, 5]];
// Small things between them, wherever there's room.
for (let k = 0; k < 46; k++) {
  const x = 60 + k * 152 + h1(k, 121) * 90;
  if (x < LIP - 120 && !ON_BED.some((o) => Math.abs(o[1] - x) < 46)) ON_BED.push([['bottle', 'boot', 'bucket', 'umbrella', 'cage', 'churn', 'bottle', 'wheel', 'trunk', 'bust', 'gram', 'chair'][Math.floor(h1(k, 122) * 12)], x, 10 + h1(k, 123) * 34, (h1(k, 124) - 0.5) * 1.6, 2 + h1(k, 125) * 4, h1(k, 126) < 0.5 ? 1 : 0]);
}
// None over the turtle's shaft.
for (let i = ON_BED.length - 1; i >= 0; i--) if (ON_BED[i][1] > -190 && ON_BED[i][1] < 290) ON_BED.splice(i, 1);
ON_BED.sort((a, b) => b[2] - a[2]);
export const ON_PATH = [['churn', 700, 0], ['sign', 820, 0.16], ['bucket', 960, 0], ['bike', 1100, -0.06], ['umbrella', 1500, 0.2], ['clock', 1790, -0.22], ['gram', 2200, 0], ['churn', 2380, 0.06], ['door', 3680, -0.3], ['tub', 3800, 0], ['pram', 4080, 0.04], ['lamp', 4250, 0.12], ['bust', 4420, 0], ['cage', 4880, 0], ['chair', 6620, 0.1], ['bucket', 6730, 0]];

// ---------- What the current carries ----------
export const looseArt = (k) =>
  bake(`loose-${k}`, -62, -30, 126, 60, (g) => {
    const [w, h] = SIZE[k];
    g.lineJoin = g.lineCap = 'round';
    if (k === 'tub' || k === 'chair' || k === 'clock') {
      g.save();
      if (k === 'clock') g.rotate(Math.PI / 2), g.translate(0, 34);
      else g.translate(0, h + 2);
      put(g, junkArt(k));
      g.restore();
    } else if (k === 'barrel') {
      const hull = () => (g.moveTo(-w, -h * 0.72), g.quadraticCurveTo(0, -h * 1.25, w, -h * 0.72), g.lineTo(w, h * 0.72), g.quadraticCurveTo(0, h * 1.25, -w, h * 0.72), g.closePath());
      ink(g, '#8a6038', hull, 2.4);
      g.save();
      g.beginPath();
      hull();
      g.clip();
      for (let y = -h; y < h; y += 5.2) line(g, 'rgba(34,20,10,.6)', 1, [[-w, y * 0.8], [0, y * 1.12], [w, y * 0.8]]);
      g.fillStyle = 'rgba(255,232,180,.28)';
      g.fillRect(-w, -h, w * 2, 5);
      g.fillStyle = 'rgba(14,10,4,.42)';
      g.fillRect(-w, h * 0.4, w * 2, h);
      for (const x of [-11, 9]) {
        g.fillStyle = '#4a3426';
        g.fillRect(x, -h * 1.2, 4, h * 2.4);
        g.fillStyle = 'rgba(230,160,100,.4)';
        g.fillRect(x, -h * 1.2, 1.2, h * 2.4);
      }
      moss(g, -2, -h * 0.9, 26, 5, seeded(3), 8);
      g.restore();
    } else if (k === 'crate') {
      ink(g, '#6d4c2d', () => g.rect(-w, -h, w * 2, h * 2), 2.4);
      for (let y = -h; y < h; y += 7.5) {
        g.fillStyle = h1(y, 2) < 0.5 ? '#80592f' : '#93683c';
        g.fillRect(-w + 0.5, y, w * 2 - 1, 6.6);
        g.fillStyle = 'rgba(255,232,180,.2)';
        g.fillRect(-w + 0.5, y, w * 2 - 1, 1);
      }
      line(g, INK, 6.4, [[-w + 3, h - 3], [w - 3, -h + 3]]), line(g, '#a67a46', 4.2, [[-w + 3, h - 3], [w - 3, -h + 3]]);
      for (const x of [-w, w - 5]) (g.fillStyle = '#a67a46'), g.fillRect(x, -h, 5, h * 2), line(g, 'rgba(20,10,4,.7)', 1, [[x + (x < 0 ? 5 : 0), -h], [x + (x < 0 ? 5 : 0), h]]);
      moss(g, 0, -h + 1, 28, 5, seeded(4), 8);
    } else if (k === 'plank') {
      ink(g, '#927046', () => shape(g, [[-w, -h + 1], [w - 6, -h], [w, -h + 4], [w - 4, h - 3], [w - 9, h], [-w + 4, h], [-w - 2, 1]]), 2.2);
      line(g, 'rgba(255,236,190,.5)', 1.2, [[-w + 2, -h + 1.8], [w - 7, -h + 1]]);
      line(g, 'rgba(34,20,10,.5)', 1, [[-w + 4, 1], [w - 10, 0]]);
      for (const x of [-24, 18]) oval(g, '#2c1c12', x, 0, 1.2, 1.2);
    } else {
      // The ram log: a black baulk shod with iron, spikes all round it. The one thing you can't knock aside.
      for (const [x, a] of [[-34, -1], [-12, -1], [12, -1], [34, -1], [-24, 1], [0, 1], [24, 1]]) ink(g, '#ddd6c0', () => shape(g, [[x - 5, a * (h - 4)], [x, a * (h + 8)], [x + 5, a * (h - 4)]]), 2);
      const hull = () => g.roundRect(-w, -h + 1, w * 2, h * 2 - 2, 9);
      ink(g, '#46301f', hull, 2.8);
      g.save();
      g.beginPath();
      hull();
      g.clip();
      for (let y = -h; y < h; y += 5) line(g, 'rgba(12,7,3,.55)', 1.2, [[-w, y], [-10, y + 1.5], [w, y - 1]]);
      g.fillStyle = 'rgba(236,200,150,.2)';
      g.fillRect(-w, -h, w * 2, 6);
      g.fillStyle = 'rgba(8,4,2,.45)';
      g.fillRect(-w, h - 9, w * 2, 9);
      moss(g, -22, -h + 3, 34, 6, seeded(5), 12);
      moss(g, 18, -h + 3, 24, 5, seeded(6), 10);
      for (const x of [-42, -4, 34]) {
        g.fillStyle = '#4b3122';
        g.fillRect(x, -h, 8, h * 2);
        g.fillStyle = 'rgba(236,160,96,.45)';
        g.fillRect(x, -h, 1.6, h * 2);
        for (const y of [-9, 0, 9]) oval(g, '#b98a5c', x + 4.4, y, 1.3, 1.3);
      }
      g.restore();
      ink(g, '#c4bca6', () => shape(g, [[w - 2, -h + 4], [w + 10, 0], [w - 2, h - 4]]), 2);
    }
  });

// ---------- Built across the canal ----------
// A cross wall down from the vault to `y` (a mass of hanging rock in the caves), its foot broken and pale, so the way under reads.
export const archArt = (o, i) =>
  bake(`arch${i}`, o.x - 14, WALL_TOP, o.w + 28, o.y - WALL_TOP + 8, (g) => {
    const { x, w, y } = o;
    const cave = inCave(x);
    const r = seeded(i * 9 + 800);
    const edge = [];
    const out = (yy, s) => (cave ? 3 + vn(yy / 22, i + s) * 7 : (Math.floor(yy / 10) % 2 ? 1.4 : 0) + (h1(Math.floor(yy / 10), i + s) < 0.12 ? -5 : 0));
    for (let yy = WALL_TOP; yy < y - 6; yy += 5) edge.push([x - out(yy, 1), yy]);
    const foot = [];
    if (cave) for (let k = 0; k <= 7; k++) foot.push([mix(x - 2, x + w + 2, k / 7) + (k % 7 ? (h1(k, i + 4) - 0.5) * 6 : 0), y - h1(k, i) * 13]);
    else for (let q = x - 2, k = 0; q < x + w; k++) {
      const n = Math.min(x + w + 2, q + 6 + h1(k, i + 6) * 13);
      const up = [0, 0, 4, 9, 2, 11][Math.floor(h1(k, i + 8) * 6)];
      foot.push([q, y - up - h1(k, 2)], [n, y - up - h1(k, 3) * 2]);
      q = n;
    }
    const back = [];
    for (let yy = y - 8; yy >= WALL_TOP; yy -= 5) back.push([x + w + out(yy, 2), yy]);
    const all = [...edge, ...foot, ...back];
    poly(g, all);
    g.save();
    g.clip();
    if (cave) rockFaces(g, x - 14, x + w + 14, WALL_TOP, y + 4, 620 + i, { grain: 260, moss: 0.5, tone: [[26, 33, 30], [52, 60, 52], [88, 96, 80], [142, 148, 116]] });
    else {
      brickWall(g, x - 14, x + w + 14, WALL_TOP, y + 4, 200 + i * 7, { bw: 22, bh: 10, render: 0 });
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#a9b08c';
      g.fillRect(x - 14, WALL_TOP, w + 28, 500);
      g.globalCompositeOperation = 'source-over';
      for (let k = 0; k < 12; k++) glow(g, '32,52,26', x + r() * w, WALL_TOP + r() * (y - WALL_TOP), 26, 0.7, 34);
    }
    g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(250,240,190,.16)'], [0.35, 'rgba(0,0,0,0)'], [1, 'rgba(2,5,4,.5)']]);
    g.fillRect(x - 14, WALL_TOP, w + 28, 500);
    // The foot, worn pale by the current.
    g.fillStyle = vgrad(g, y - 20, y, [[0, 'rgba(206,204,158,0)'], [1, 'rgba(206,204,158,.5)']]);
    g.fillRect(x - 14, y - 20, w + 28, 22);
    g.fillStyle = vgrad(g, WALL_TOP, -24, [[0, 'rgba(2,4,3,.9)'], [1, 'rgba(2,4,3,0)']]);
    g.fillRect(x - 14, WALL_TOP, w + 28, 100);
    g.restore();
    poly(g, all);
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    g.lineJoin = 'round';
    g.stroke();
    moss(g, x + w / 2, TOP + 4, w + 14, 12, r, 50);
    J.climber(g, x + w * 0.3, -100, 50 + r() * 40, w * 0.6, r);
    J.climber(g, x + w * 0.8, -100, 20 + r() * 60, w * 0.5, r);
    for (let k = 0; k < 3; k++) root(g, x + r() * w, WALL_TOP, 150 + r() * 120, 1.5, 4 + r() * 3, r);
    if (r() < 0.8) J.fern(g, x + w * 0.5, 30, 22, r);
  });
// One up from the bed to `y`: a fallen wall with its moss, or boulders heaped in the caves.
export const sillArt = (o, i) =>
  bake(`sill${i}`, o.x - 16, o.y - 30, o.w + 32, BED - o.y + 50, (g) => {
    const { x, w, y } = o;
    const r = seeded(i * 7 + 60);
    if (inCave(x)) {
      for (let yy = BED + 12, n = 0; yy > y + 10; yy -= 20, n++) {
        const spread = 1 + (yy - y) * 0.0016;
        for (const u of n % 2 ? [0.2, 0.72] : [0.02, 0.5, 0.94]) stone(g, x + w * (0.5 + (u - 0.5) * spread), yy - 6, w * 0.34, 17, blend([62, 70, 58], [116, 118, 92], r()), r, 0.35);
      }
      stone(g, x + w * 0.5, y + 12, w * 0.56, 14, [128, 130, 100], r, 0.6);
    } else {
      const L = (yy) => x + (h1(Math.floor(yy / 12), i) - 0.5) * 6;
      const R = (yy) => x + w + (h1(Math.floor(yy / 12), i + 5) - 0.5) * 6;
      const pts = [];
      for (let yy = BED + 14; yy >= y + 4; yy -= 6) pts.push([L(yy), yy]);
      pts.push([x + w * 0.2, y + 1], [x + w * 0.42, y + 3.4], [x + w * 0.5, y], [x + w * 0.86, y + 1.4]);
      for (let yy = y + 6; yy <= BED + 14; yy += 6) pts.push([R(yy), yy]);
      poly(g, pts);
      g.save();
      g.clip();
      brickWall(g, x - 8, x + w + 8, y - 4, BED + 16, 140 + i, { bw: 22, bh: 12, render: 0 });
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#b4ba94';
      g.fillRect(x - 10, y - 6, w + 20, 300);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(250,240,190,.16)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(2,5,4,.5)']]);
      g.fillRect(x - 10, y - 6, w + 20, 300);
      g.restore();
      poly(g, pts);
      g.strokeStyle = INK;
      g.lineWidth = 1.8;
      g.lineJoin = 'round';
      g.stroke();
    }
    line(g, 'rgba(224,222,170,.5)', 1.4, [[x + 2, y + 3], [x + w * 0.5, y + 1.4], [x + w - 3, y + 3]]);
    moss(g, x + w / 2, y + 3, w + 6, 8, r, 34);
    moss(g, x + w * 0.3, y + 50, w * 0.8, 8, r, 20);
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const a = x + r() * w;
      const [p, q] = [8 + r() * 10, 16 + r() * 12];
      g.strokeStyle = rgb(blend([40, 66, 34], [118, 136, 58], r()));
      g.lineWidth = 1 + r();
      g.beginPath();
      g.moveTo(a, y + 4);
      g.quadraticCurveTo(a + 1, y - p, a + q, y - p * 0.7);
      g.stroke();
    }
  });
// A rusted main across the canal, broken through where we look in.
export const pipeArt = (R) =>
  bake(`pipe${R}`, -R - 8, -R - 8, R * 2 + 16, R * 2 + 16, (g) => {
    ink(g, '#8a5636', () => g.arc(0, 0, R, 0, TAU), 3);
    g.save();
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.clip();
    oval(g, 'rgba(240,186,124,.5)', -R * 0.3, -R * 0.5, R * 0.9, R * 0.6);
    oval(g, 'rgba(34,18,9,.55)', R * 0.4, R * 0.6, R, R * 0.6);
    g.restore();
    const r = seeded(R);
    ink(g, '#070b0a', () => {
      for (let k = 0; k < 14; k++) {
        const d = R - 4 - r() * 3;
        g.lineTo(Math.cos((k / 14) * TAU) * d, Math.sin((k / 14) * TAU) * d);
      }
      g.closePath();
    }, 1.6);
    moss(g, 0, -R + 2, R * 1.7, 6, r, 8);
  });
// Broken iron out of the bed; stalagmites in the caves; past the gate its own iron. Torn edges bright, so they read as harm.
export const teethArt = (o, i, row) =>
  bake(`teeth${i}-${row}`, o.x - 12, BED - 54, o.w + 24, 64, (g) => {
    const r = seeded(i * 31 + row * 7);
    const plate = i === 0;
    const cave = inCave(o.x);
    g.lineJoin = 'round';
    for (let x = o.x + 4 + r() * 8; x < o.x + o.w - 6; x += 13 + r() * 13) {
      const h = (plate ? 26 : 20) + r() * 16;
      const l = (r() - 0.35) * (plate ? 34 : 14);
      const w = plate ? 7 + r() * 6 : cave ? 6 + r() * 4 : 3.4 + r() * 2;
      const pts = [[x - w, BED + 6], [x - w * 0.6 + l * 0.5, BED - h * 0.55], [x - w * 0.3 + l, BED - h], [x + w * 0.25 + l, BED - h * 0.82], [x + w * 0.5 + l * 0.7, BED - h * 0.93], [x + w, BED + 6]];
      ink(g, cave ? ['#7c8468', '#6a745c'][Math.floor(r() * 2)] : ['#7a4a2e', '#8c5a38', '#603a26'][Math.floor(r() * 3)], () => shape(g, pts), 1.8);
      line(g, cave ? '#e2e2b4' : '#ffcf94', 1.3, pts.slice(1, 5));
      if (plate) {
        line(g, 'rgba(20,10,5,.5)', w * 0.5, [[x + w * 0.4, BED + 4], [x + w * 0.2 + l * 0.6, BED - h * 0.6]]);
        for (const u of [0.2, 0.42, 0.64]) oval(g, '#c08a58', x - w * 0.3 + l * u, BED - h * u, 1.5, 1.5);
      }
      if (r() < 0.4) moss(g, x, BED - 4, 14, 5, r);
    }
    // Their feet go down into the silt.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, BED - 7, BED + 6, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
    g.fillRect(o.x - 12, BED - 7, o.w + 24, 20);
    g.globalCompositeOperation = 'source-over';
  });

// ---------- Light ----------
// The sun down a hole: warm, in broken shafts, slanting the way all of them do.
export const sunArt = () =>
  bake('sun', -110, 0, 420, 470, (g) => {
    const r = seeded(21);
    for (let k = 0; k < 9; k++) {
      const x = -92 + k * 21 + r() * 10;
      const w = 6 + r() * 20;
      const a = 0.1 + r() * 0.22;
      g.fillStyle = vgrad(g, 0, 470, [[0, `rgba(255,238,190,${a})`], [0.34, `rgba(246,236,184,${a * 0.8})`], [0.6, `rgba(170,214,168,${a * 0.5})`], [1, 'rgba(120,190,160,0)']]);
      poly(g, [[x, 0], [x + w, 0], [x + w * 1.7 + 120, 470], [x + 104, 470]]);
      g.fill();
    }
  }, 0.5);

// ---------- Past the edge: the great hollow the water falls into, Shade's shore at its foot ----------
export const LAKE = 1060;
export const SHORE = 7640;
export const HOLLOW_Z = 130;
// The far side of it, on HOLLOW_Z: rock going up out of sight, the hole the sun comes by, her black stone low on the right.
const hollow = () => ['hollow', 6700, -260, 1560, 1800, function* (g) {
    const r = seeded(808);
    yield* rockSteps(g, 6700, 8260, -260, 1540, 4242, { grain: 1000, big: 1.25, moss: 0.24, tone: [[22, 30, 29], [36, 46, 42], [52, 62, 54], [88, 98, 80]] });
    // Great bays and swells in it, and a further hollow opening in the middle, misty and paler.
    for (let k = 0; k < 26; k++) glow(g, k % 3 ? '4,8,9' : '104,122,96', 6700 + r() * 1560, -200 + r() * 1400, 130 + r() * 160, k % 3 ? 0.6 : 0.13, 180 + r() * 180);
    // Further back still: the rock paler and softer, bay behind bay, where the sun gets down to it.
    for (const [cx, cy, rx, ry, a] of [[7420, 60, 260, 300, 0.3], [7640, 300, 220, 330, 0.24], [7380, 620, 200, 280, 0.2], [7900, 120, 160, 240, 0.14]]) glow(g, '150,178,142', cx, cy, rx, a, ry);
    for (let k = 0; k < 9; k++) {
      // Great ribs of rock standing out of it.
      const x = 7180 + k * 118 + r() * 50;
      const [y0, y1, w] = [-260, 500 + r() * 640, 26 + r() * 34];
      const L = [];
      const Q = [];
      for (let y = y0; y <= y1; y += 16) {
        const u = (y - y0) / (y1 - y0);
        const q = w * (1 - u * u) + 3;
        const m = x + (vn(y / 130, k + 60) - 0.5) * 90;
        L.push([m - q * (0.8 + vn(y / 34, k + 70) * 0.4), y]);
        Q.push([m + q * (0.8 + vn(y / 30, k + 80) * 0.4), y]);
      }
      const all = [...L, ...Q.reverse()];
      g.save();
      poly(g, all);
      g.shadowColor = 'rgba(0,0,0,.7)';
      g.shadowBlur = 18;
      g.fillStyle = '#1c2523';
      g.fill();
      g.shadowBlur = 0;
      g.clip();
      yield* rockSteps(g, x - w - 60, x + w + 60, y0, y1, 5200 + k, { grain: 900, moss: 0.34, tone: [[26, 35, 33], [42, 53, 47], [60, 72, 60], [98, 108, 86]] });
      g.fillStyle = hgrad(g, x - w - 40, x + w + 40, [[0, 'rgba(150,160,124,.16)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(3,6,7,.62)']]);
      g.fillRect(x - w - 60, y0, w * 2 + 120, y1 - y0);
      g.restore();
    }
    // Ledges with their own little gardens.
    for (const [x, y, w] of [[7330, 190, 120], [7820, 60, 170], [7900, 330, 150], [7300, 560, 110], [7800, 640, 190], [8060, 480, 150], [7380, 860, 120], [8080, 800, 130], [7960, -90, 150]]) {
      for (let k = 0; k < 7; k++) stone(g, x + (k / 6 - 0.5) * w, y + 8 + r() * 10, 20 + r() * 12, 13 + r() * 8, blend([40, 48, 42], [78, 84, 66], r()), r, 0.2);
      moss(g, x, y - 2, w, 10, r, 60);
      for (let k = 0; k < 5; k++) (k % 2 ? J.fern : J.ear)(g, x + (r() - 0.5) * w, y, 20 + r() * 16, r);
      for (let k = 0; k < 4; k++) J.climber(g, x + (r() - 0.5) * w, y, y + 60 + r() * 90, 14, r);
    }
    yield;
    // Roots down the whole height of it.
    for (let k = 0; k < 16; k++) root(g, 6900 + r() * 1300, -260, 300 + r() * 420, 1.5, 6 + r() * 9, r);
    for (let k = 0; k < 12; k++) J.leafCluster(g, 7560 + (r() - 0.5) * 520, -230 + r() * 90, 34 + r() * 26, r);
    yield;
    // Her stone: black courses coming out of the rock, a niche with her mask, its candles dead.
    g.save();
    g.beginPath();
    for (let y = 760; y <= 1540; y += 14) g.lineTo(SHORE + 44 + (vn(y / 30, 3) - 0.5) * 70 + Math.max(0, 900 - y) * 0.9, y);
    g.lineTo(8260, 1540);
    g.lineTo(8260, 760);
    g.closePath();
    g.clip();
    ashlar(g, SHORE - 60, 8260, 740, 1540, 61, SH, false);
    niche(g, SHORE + 300, LAKE - 94, false);
    niche(g, SHORE + 470, LAKE - 94, false);
    g.restore();
    for (let k = 0; k < 9; k++) moss(g, SHORE + 60 + k * 16 + r() * 60, 780 + r() * 250, 50, 9, r, 40);
    // Dark gathering down on her side.
    g.fillStyle = hgrad(g, SHORE, 8260, [[0, 'rgba(2,4,6,0)'], [0.6, 'rgba(2,4,6,.5)'], [1, 'rgba(2,4,6,.8)']]);
    g.fillRect(SHORE, 600, 700, 940);
  }, Math.min(1.1, px.k)];
export const hollowArt = () => stepped(...hollow());
export const hollowSteps = () => bakeSteps(...hollow());
// The cliff under the canal, cut where we look in, its right edge the fall's back.
export const cliffArt = () =>
  bake('cliff', LIP - 760, BED - 6, 800, 1100, (g) => {
    const r = seeded(52);
    const [y0, y1] = [BED - 6, BED + 1096];
    const E = (y) => LIP + 4 + (vn(y / 46, 71) - 0.5) * 26 - Math.max(0, y - 900) * 0.2;
    const pts = [[LIP - 770, y0]];
    for (let y = y0; y <= y1; y += 10) pts.push([E(y), y]);
    pts.push([LIP - 770, y1]);
    poly(g, pts);
    g.save();
    g.clip();
    rockFaces(g, LIP - 770, LIP + 90, y0, y1, 901, { grain: 760, moss: 0.4, tone: [[18, 24, 22], [38, 46, 40], [66, 74, 60], [116, 122, 94]] });
    g.fillStyle = hgrad(g, LIP - 760, LIP, [[0, 'rgba(2,4,4,.9)'], [0.75, 'rgba(2,4,4,.3)'], [1, 'rgba(2,4,4,0)']]);
    g.fillRect(LIP - 770, y0, 800, 1100);
    g.restore();
    poly(g, pts);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    for (let y = y0 + 30; y < y1 - 20; y += 60 + r() * 70) moss(g, E(y) - 12, y, 40, 10, r, 46), r() < 0.6 && J.fern(g, E(y) - 10, y, 20 + r() * 12, r);
  }, Math.min(1.5, px.k));
// Her shore: black stone out of the lake, a candle at its end.
export const shoreArt = () =>
  bake('shore', SHORE - 12, LAKE - 24, 720, 330, (g) => {
    const T = (x) => LAKE - 16 + (vn(x / 60, 5) - 0.5) * 2.4;
    ashlar(g, SHORE, SHORE + 710, LAKE - 14, LAKE + 310, 64, SH, false);
    g.fillStyle = vgrad(g, LAKE, LAKE + 260, [[0, 'rgba(2,5,7,0)'], [1, 'rgba(2,5,7,.85)']]);
    g.fillRect(SHORE, LAKE, 720, 310);
    const r = seeded(6);
    for (let x = SHORE - 4; x < SHORE + 700; ) {
      const w = 34 + r() * 26;
      fillPts(g, vgrad(g, LAKE - 17, LAKE - 3, [[0, rgb(SH.sun)], [0.3, rgb(SH.lit)], [1, rgb(SH.mid)]]), [[x + 1, T(x)], [x + w - 2, T(x + w)], [x + w - 1.5, LAKE - 4], [x + 2, LAKE - 3]]);
      x += w;
    }
    moss(g, SHORE + 20, LAKE - 14, 60, 7, r, 22);
    moss(g, SHORE + 120, LAKE - 14, 40, 5, r, 10);
  });

// ---------- The turtle's own way on (Dec 18, his: "maybe theres a tunnel below and he goes there, but i cant go there") ----------
// A washed-out shaft going down to the right from a hole in the bed. Along it `s` from its middle at the bed, across it `q`, the roof's
// side plus.
const TUN = { x: 60, a: 0.7, up: 110, down: 126 };
export const inTunnel = (s, q) => [TUN.x + Math.cos(TUN.a) * s + Math.sin(TUN.a) * q, BED + Math.sin(TUN.a) * s - Math.cos(TUN.a) * q];
export const ROOF_Q = TUN.up;
export const FLOOR_Q = -TUN.down;
const lipS = (q) => q / Math.tan(TUN.a);
export const HOLE = [inTunnel(lipS(FLOOR_Q), FLOOR_Q)[0], inTunnel(lipS(ROOF_Q), ROOF_Q)[0]];
const FAR_S = 820;
// One side of it from the lip down, as water wore it.
const side1 = (q, seed) => {
  const pts = [];
  for (let s = lipS(q); s <= FAR_S; s += 11) {
    const u = Math.min(1, (s - lipS(q)) / 40);
    pts.push(inTunnel(s, q + ((vn(s / 62, seed) - 0.5) * 30 + (vn(s / 19, seed + 3) - 0.5) * 11) * u));
  }
  return pts;
};
// Its floor: where it meets the far wall, and the edge we look in over.
export const SHAFT_FLOOR = [side1(FLOOR_Q - 2, 20), side1(FLOOR_Q, 30)];
// Its far wall, dark, the hole's back edge in the bed.
export const tunnelArt = () =>
  bake('tunnel', -190, BED - 14, 900, 540, (g) => {
    const r = seeded(61);
    poly(g, [...side1(FLOOR_Q - 10, 20), ...side1(ROOF_Q + 10, 21).reverse()]);
    g.save();
    g.clip();
    rockFaces(g, -190, 710, BED - 14, BED + 526, 5151, { grain: 620, big: 1.1, moss: 0.06, tone: [[20, 27, 25], [40, 50, 44], [64, 75, 62], [104, 114, 88]] });
    const [x0, y0] = inTunnel(0, 0);
    const [x1, y1] = inTunnel(430, 0);
    const c = g.createLinearGradient(x0, y0, x1, y1);
    for (const [u, a] of [[0, 0.3], [0.45, 0.72], [1, 0.97]]) c.addColorStop(u, `rgba(2,6,6,${a})`);
    g.fillStyle = c;
    g.fillRect(-190, BED - 14, 900, 540);
    g.restore();
    for (let x = HOLE[0] - 8; x < HOLE[1] + 10; x += 16 + r() * 12) stone(g, x, BED + 2 + (r() - 0.5) * 9, 12 + r() * 17, 6 + r() * 10, blend([34, 41, 34], [74, 80, 62], r()), r, 0.3), r() < 0.55 && moss(g, x, BED - 3, 26, 6, r, 12 + r() * 12);
  }, Math.min(1.25, px.k));
// The ground under the bed, cut where we look in, the shaft open through it and getting darker the deeper it goes.
const under = () => ['under', MOUTH - 30, BED - 22, 1160, 540, function* (g) {
  const r = seeded(62);
  const top = (x) => BED + 3 + (vn(x / 40, 81) - 0.5) * 8 + (vn(x / 13, 82) - 0.5) * 4 + 46 * Math.max(0, (x - 520) / 300) ** 2;
  const [f, c] = [side1(FLOOR_Q, 30), side1(ROOF_Q, 31)];
  const L = [];
  for (let x = MOUTH - 34; x < f[0][0] - 6; x += 9) L.push([x, top(x)]);
  const low = [...L, ...f, [inTunnel(FAR_S, FLOOR_Q)[0], BED + 530], [MOUTH - 34, BED + 530]];
  const T = [];
  for (let x = 830; x > c[0][0] + 6; x -= 9) T.push([x, top(x)]);
  const up = [...T, ...c, [840, BED + 530], [840, top(830)]];
  g.save();
  g.beginPath();
  shape(g, low), shape(g, up);
  g.clip();
  yield* rockSteps(g, MOUTH - 34, 840, BED - 20, BED + 524, 6161, { grain: 620, big: 1.1, moss: 0.1, tone: [[24, 31, 28], [48, 58, 49], [78, 89, 70], [126, 134, 102]] });
  g.fillStyle = vgrad(g, BED, BED + 330, [[0, 'rgba(3,8,7,0)'], [1, 'rgba(3,8,7,.8)']]);
  g.fillRect(MOUTH - 34, BED - 20, 1180, 560);
  g.restore();
  // The shaft's own dark, over whatever goes down it.
  poly(g, [...f, ...[...c].reverse()]);
  const [a, b] = [inTunnel(20, 0), inTunnel(400, 0)];
  const d = g.createLinearGradient(...a, ...b);
  for (const [u, v] of [[0, 0], [0.4, 0.34], [0.75, 0.8], [1, 0.98]]) d.addColorStop(u, `rgba(2,7,7,${v})`);
  g.fillStyle = d;
  g.fill();
  g.lineJoin = 'round';
  for (const p of [[...L, ...f], [...T, ...c]]) {
    g.strokeStyle = INK;
    g.lineWidth = 2.4;
    g.beginPath();
    for (const q of p) g.lineTo(...q);
    g.stroke();
  }
  // Its worn lips catch what light there is.
  line(g, 'rgba(206,216,166,.4)', 1.6, f.slice(0, 16).map(([x, y]) => [x - 1.5, y + 3]));
  yield;
  for (let x = MOUTH - 20; x < 700; x += 22 + r() * 34) if (x < HOLE[0] - 4 || x > HOLE[1] + 6) moss(g, x, top(x) - 1, 26 + r() * 18, 6, r, 14 + r() * 12);
  for (let k = 0; k < 7; k++) root(g, HOLE[1] + 8 + k * 26, BED + 14 + k * 22, 60 + r() * 90, 1.7 + r() * 0.5, 3.5 + r() * 2.5, r);
  moss(g, HOLE[0] - 8, BED + 4, 44, 9, r, 34);
  moss(g, HOLE[1] + 14, BED + 5, 50, 9, r, 40);
}, Math.min(1.25, px.k)];
export const underArt = () => stepped(...under());
export const underSteps = () => bakeSteps(...under());
// A boulder off its roof.
export const boulderArt = (i) =>
  bake(`boulder${i}`, -58, -50, 116, 100, (g) => {
    const r = seeded(70 + i);
    const pts = Array.from({ length: 10 }, (_, k) => {
      const a = (k / 10) * TAU;
      const d = 0.84 + r() * 0.2;
      return [Math.cos(a) * 52 * d, Math.sin(a) * 43 * d];
    });
    poly(g, pts);
    g.save();
    g.clip();
    rockFaces(g, -58, 58, -50, 50, 880 + i, { grain: 300, big: 1.2, moss: i ? 0.1 : 0.3, tone: [[52, 62, 52], [90, 102, 82], [130, 142, 110], [186, 194, 148]] });
    g.fillStyle = vgrad(g, -44, 46, [[0, 'rgba(230,236,180,.16)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(2,6,5,.66)']]);
    g.fillRect(-58, -50, 116, 100);
    g.restore();
    poly(g, pts);
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.stroke();
  });

// ---------- The mouth: where the river leaves the mossy cave and goes in under the rock (beast.js brings you in by it) ----------
// The vault's edge over the water where we look in: low over the way in, up out of sight once you're inside.
export const crown = (x) => -66 - 14 * Math.max(0, Math.min(1, (x - 40) / 260)) ** 1.5 + (vn(x / 34, 31) - 0.5) * 13 + (vn(x / 11, 37) - 0.5) * 5;
const MX = [MOUTH - 26, 1010];
const mouth = () => ['mouth', MX[0], -900, MX[1] - MX[0], 900, function* (g) {
  const r = seeded(911);
  const edge = (y) => MOUTH + (vn(y / 46, 51) - 0.5) * 24 + (vn(y / 15, 57) - 0.5) * 7;
  const pts = [];
  for (let y = -900; y < -62; y += 9) pts.push([edge(y), y]);
  for (let x = MOUTH + 6; x < MX[1]; x += 9) pts.push([x, crown(x)]);
  pts.push([MX[1], -900]);
  poly(g, pts);
  g.save();
  g.clip();
  yield* rockSteps(g, MX[0], MX[1], -900, 0, 4141, { grain: 900, big: 1.15, moss: 0.3, tone: [[20, 27, 24], [38, 47, 41], [62, 72, 58], [112, 120, 92]] });
  // Cut rock: dark in the middle of it, its own light only along its edges.
  g.fillStyle = hgrad(g, MOUTH, MOUTH + 420, [[0, 'rgba(3,6,5,.1)'], [0.35, 'rgba(3,6,5,.34)'], [1, 'rgba(3,6,5,.8)']]);
  g.fillRect(MX[0], -900, MX[1] - MX[0], 900);
  g.fillStyle = vgrad(g, -190, -30, [[0, 'rgba(120,128,96,0)'], [1, 'rgba(120,128,96,.16)']]);
  g.fillRect(MX[0], -190, MX[1] - MX[0], 190);
  g.restore();
  poly(g, pts);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.stroke();
  yield;
  for (let x = MOUTH + 10; x < 360; x += 26 + r() * 30) moss(g, x, crown(x) - 3, 36 + r() * 16, 9, r, 18 + r() * 30);
  for (let y = -860; y < -50; y += 40 + r() * 40) moss(g, edge(y) + 9, y, 30, 12, r, 30), r() < 0.5 && J.fern(g, edge(y) + 6, y, 16 + r() * 10, r);
  for (const x of [MOUTH + 20, MOUTH + 90, MOUTH + 190, -40, 70]) J.climber(g, x, crown(x) - 40, crown(x) + 22 + r() * 22, 14, r);
}, Math.min(1.25, px.k)];
export const mouthArt = () => stepped(...mouth());
export const mouthSteps = () => bakeSteps(...mouth());
// Over the line where the cave is cut and the tunnel starts: the rock's broken edge, and under it the near post of Harry's gate, old dressed
// stone with the hinge still on it. Painted in the cave's own light, for it goes over both places' lights.
export const lipArt = () =>
  bake('mouthlip', MOUTH - 96, -900, 230, 1290, (g) => {
    const r = seeded(377);
    const E = (y) => MOUTH - 30 + (vn(y / 74, 61) - 0.5) * 62 + (vn(y / 21, 67) - 0.5) * 18 - 16 * Math.max(0, 1 - Math.abs(y + 110) / 120);
    const pts = [];
    for (let y = -900; y < -62; y += 8) pts.push([E(y), y]);
    for (let x = MOUTH - 30; x < MOUTH + 140; x += 9) pts.push([x, crown(x) + 4]);
    pts.push([MOUTH + 140, -900]);
    // The post, course by course: long and short, each a little off the one under it.
    const post = (y0, h, k) => {
      const [a, w] = [MOUTH - 38 + (k % 2 ? 7 : 0) + (r() - 0.5) * 5, 66 + (k % 2 ? -10 : 0) + (r() - 0.5) * 6];
      const c = blend([44, 54, 45], [78, 88, 68], r());
      ink(g, rgb(c), () => g.roundRect(a, y0, w, h - 1.5, 3.5), 2.2);
      g.save();
      g.beginPath();
      g.roundRect(a, y0, w, h - 1.5, 3.5);
      g.clip();
      g.fillStyle = hgrad(g, a, a + w, [[0, 'rgba(196,208,160,.3)'], [0.28, 'rgba(0,0,0,0)'], [1, 'rgba(2,6,5,.72)']]);
      g.fillRect(a, y0, w, h);
      for (let q = 0; q < 8; q++) oval(g, r() < 0.5 ? 'rgba(10,16,12,.34)' : 'rgba(190,200,150,.16)', a + r() * w, y0 + r() * h, 2 + r() * 7, 1 + r() * 3);
      for (let q = 0; q < 2; q++) line(g, 'rgba(8,12,9,.5)', 1, [[a + r() * w, y0], [a + r() * w, y0 + h * 0.5], [a + r() * w, y0 + h]]);
      g.restore();
      line(g, 'rgba(214,222,176,.34)', 1.3, [[a + 4, y0 + 2], [a + w * 0.6, y0 + 2]]);
    };
    for (let y = -84, k = 0; y < 390; k++) {
      const h = 26 + r() * 12;
      post(y, h, k);
      y += h;
    }
    // What's under the water goes down into the dark of it.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, TOP - 4, 360, [[0, 'rgba(12,30,25,.35)'], [0.3, 'rgba(8,24,21,.62)'], [1, 'rgba(3,10,10,.92)']]);
    g.fillRect(MOUTH - 96, TOP - 4, 230, 400);
    g.globalCompositeOperation = 'source-over';
    poly(g, pts);
    g.save();
    g.clip();
    rockFaces(g, MOUTH - 96, MOUTH + 140, -900, -40, 4147, { grain: 420, big: 1.1, moss: 0.4, tone: [[16, 23, 20], [34, 44, 37], [58, 70, 55], [104, 116, 86]] });
    g.fillStyle = hgrad(g, MOUTH - 80, MOUTH + 134, [[0, 'rgba(150,168,118,.2)'], [0.34, 'rgba(3,7,5,.1)'], [1, 'rgba(3,7,5,.78)']]);
    g.fillRect(MOUTH - 96, -900, 240, 870);
    g.fillStyle = vgrad(g, -150, -60, [[0, 'rgba(3,7,5,0)'], [1, 'rgba(3,7,5,.5)']]);
    g.fillRect(MOUTH - 96, -150, 240, 100);
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 2.4;
    g.lineJoin = 'round';
    g.beginPath();
    for (const [x, y] of pts.slice(0, -1)) g.lineTo(x, y);
    g.stroke();
    // Its right half goes into the cut rock behind it.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, MOUTH + 44, MOUTH + 130, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
    g.fillRect(MOUTH + 40, -900, 100, 1290);
    g.globalCompositeOperation = 'source-over';
    for (let y = -870; y < -70; y += 34 + r() * 46) moss(g, E(y) + 8, y, 34 + r() * 14, 11, r, 30), r() < 0.45 && J.fern(g, E(y) + 4, y, 15 + r() * 12, r);
    for (const k of [0, 1]) root(g, MOUTH - 14 + k * 20, -420 + k * 90, 250 - k * 60, 1.5, 5 - k, r);
    for (let x = MOUTH - 34; x < MOUTH + 40; x += 22) moss(g, x, crown(x) + 2, 34, 9, r, 26 + r() * 20);
    J.climber(g, MOUTH - 18, -84, 10, 22, r);
    moss(g, MOUTH - 6, TOP - 2, 74, 8, r, 22);
    // The hinge the gate hung on, and the one it tore out.
    for (const x of [-26, 4, 18]) moss(g, MOUTH + x, -40 + r() * 70, 26, 8, r, 34);
    for (const [y, w] of [[-20, 24], [44, 15]]) {
      ink(g, '#4a3226', () => g.roundRect(MOUTH - 4, y - 7, w, 14, 3), 2.2);
      line(g, 'rgba(214,158,108,.3)', 1.4, [[MOUTH, y - 4], [MOUTH + w - 8, y - 4]]);
      for (const q of [3, 13]) oval(g, '#7f5a3e', MOUTH + q, y + 1, 1.9, 1.9);
    }
  });
// The cave's end wall over it, going back to the cave's far side: 112 deep.
export const MOUTH_Z = [92, FRONT];
export const mouthSide = () =>
  bake('mouthside', 0, -900, 112, 1240, (g) => {
    rockFaces(g, 0, 112, -900, 340, 737, { moss: 0.34, grain: 560, tone: [[26, 34, 30], [46, 57, 48], [74, 86, 68], [122, 132, 100]] });
    const r = seeded(72);
    for (let k = 0; k < 16; k++) moss(g, r() * 112, -880 + k * 60, 60, 10, r, 36);
    for (let k = 0; k < 3; k++) root(g, 20 + k * 34, -880, 620 + r() * 160, 1.5, 9, r);
    g.fillStyle = 'rgba(6,12,10,.32)';
    g.fillRect(0, -900, 112, 1240);
  }, Math.min(1.25, px.k));
