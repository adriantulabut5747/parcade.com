// Area 14's first half as a cave (Dec 17, Adrian: "for all the brick part there, were changing it to similar to this mossy cave vibe too!
// so no more bricks there now!"): the canal's overgrown rock (canalart.js), sun only. drownway.js calls these wherever it used to lay
// Rods' brick, and keeps the order, the cache and the fade into Shade's stone. Every shape, colour and number mine.
import { bake, hangArt, moss, root as bareRoot, rockFace, rockFaces, shroom, vn } from './canalart.js';
import { drownRoof } from './drownart.js';
import { stone } from './homefall.js';
import { TAU, clamp01, glow, hgrad, line, oval, seeded, vgrad } from './paint.js';
import { JUNGLE as J } from './rootwater.js';

const { rgb, blend, ell, fillPts } = J;
const h1 = (i, n = 0) => {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// Where the roof has fallen in and the sun comes down: [x, half width]. The great one stands over the two rocks where gate 2 was.
export const HOLES = [[225, 20], [1010, 46], [1600, 22], [2490, 92], [3290, 50], [3930, 26], [4560, 20], [5440, 44],
  // Over the sleeping hill, then down the turtle's run, none in its dark stretch, the last over the old sluice.
  [6390, 62], [7330, 30], [8080, 74], [9010, 40], [9790, 88], [10740, 36], [11480, 26], [13560, 64], [14390, 110]];
// Dripstone off a roof: thick where it grows, drawn in to a wandering point, ringed as it built up, wet down its sunny side.
export function drip(g, x, y, w, len, r) {
  const [s, lean] = [r() * 40, (r() - 0.5) * w * 0.5];
  const n = 9;
  const at = (u, d) => [x + lean * u + d * w * ((1 - u) ** 1.7 * 0.86 + 0.14 * (1 - u)) * (0.82 + 0.36 * vn(u * 5, s + d)), y + len * u];
  const L = Array.from({ length: n + 1 }, (_, i) => at(i / n, -1));
  const R = Array.from({ length: n + 1 }, (_, i) => at(i / n, 1));
  fillPts(g, hgrad(g, x - w, x + w, [[0, '#4d5848'], [0.3, '#36423a'], [1, '#0c1211']]), [...L, ...R.reverse()]);
  for (let i = 1; i < n - 2; i++) if (r() < 0.6) line(g, 'rgba(4,8,6,.34)', 1, [at(i / n, -0.9), [x + lean * (i / n), y + len * (i / n) + w * 0.16], at(i / n, 0.9)]);
  line(g, 'rgba(190,202,152,.16)', 1, L.slice(0, n - 1).map(([a, b]) => [a + 1.2, b]));
}
// A root out of the rock: the split it comes by, dark, with moss and a stone or two crowding it, so it never starts on a cut end.
function root(g, x, y, len, a, w, r, deep = 0) {
  ell(g, 'rgba(3,6,5,.8)', x, y, w * 0.9 + 5, w * 0.7 + 4);
  bareRoot(g, x, y, len, a, w, r, deep);
  stone(g, x - w * 0.5 - 4, y - 3, w * 0.6 + 10, w * 0.5 + 8, [42, 52, 44], r, 0.1);
  stone(g, x + w * 0.5 + 4, y - 1, w * 0.6 + 8, w * 0.5 + 7, [36, 45, 38], r, 0.1);
  moss(g, x, y - 2, w * 1.6 + 24, w * 0.6 + 6, r, 12 + w);
}
// The far wall's rock is dimmer and broader than what you walk on.
const FAR = [[30, 41, 36], [45, 58, 49], [62, 77, 62], [96, 112, 86]];
const NEAR = [[24, 31, 28], [44, 54, 46], [70, 80, 65], [112, 120, 94]];

// The heights of the far wall a camera ever sees.
export const WALL = [-470, 570];
// The wall, the roof and what's cut from the same rock are painted in steps (`yield`), so drownway.js can spread one picture over a dozen
// frames ahead of you instead of stopping one for it.
// Rock laid in world cells, so two tiles side by side paint the same stones across their join.
export function* rockSheet(g, xa, xb, ya, yb, seed, o = {}) {
  const c = o.cell ?? 30;
  let n = 0;
  g.fillStyle = rgb(o.tone[0]);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  for (let j = Math.floor(ya / c) - 2; j * c < yb + c; j++)
    for (let i = Math.floor(xa / c) - 4; i * c < xb + 4 * c; i++) {
      const r = seeded(Math.floor(h1(i, j * 7 + seed) * 1e6) + 1);
      rockFace(g, r, (i + r()) * c, (j + r()) * c, seed, o);
      if (++n % 70 === 0) yield;
    }
}

// Shade (or light) gathered along an edge, inside whatever is clipped: strokes over strokes, so it falls off without a band or a stripe.
function edgeShade(g, pts, c, wide, a) {
  g.lineJoin = 'round';
  for (let k = 1; k <= 7; k++) line(g, `rgba(${c},${(a / 7).toFixed(3)})`, (wide * 2 * k) / 7, pts);
}

// ---------- The far wall ----------
// Openings through it into the next cavern, pale with sun you can't see the source of: [x, y of the middle, half width, half height].
const ROOMS = [[820, 210, 128, 150], [1790, 250, 92, 110], [3230, 190, 190, 190], [4130, 240, 110, 120], [4960, 190, 120, 140], [5600, 120, 96, 120], [7480, 210, 150, 170], [8330, 250, 96, 110], [9560, 200, 180, 180], [10260, 240, 110, 120], [11140, 190, 130, 150], [13960, 190, 150, 170]];
function cavern(g, [x, y, rx, ry]) {
  const r = seeded(x);
  const pts = [];
  for (let a = 0; a < TAU; a += 0.13) {
    const k = 0.8 + 0.34 * vn(a * 2.1, x % 50) * (1 - 0.2 * Math.cos(a));
    pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  // The thickness of the wall round it, then what's past it.
  fillPts(g, 'rgba(3,6,5,.75)', pts.map(([p, q]) => [x + (p - x) * 1.07 + 5, y + (q - y) * 1.05 + 5]));
  g.save();
  g.beginPath();
  pts.forEach(([p, q]) => g.lineTo(p, q));
  g.clip();
  g.fillStyle = vgrad(g, y - ry, y + ry, [[0, '#8ea278'], [0.5, '#62785c'], [1, '#2c3f36']]);
  g.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4);
  glow(g, '190,206,146', x + rx * 0.2, y - ry * 0.6, rx, 0.5, ry);
  // Three rows of columns and dripstone, each nearer and darker.
  for (const [q, c] of [[0, [102, 122, 92]], [1, [72, 92, 72]], [2, [44, 60, 49]]]) {
    for (let k = 0; k < 4 + q; k++) {
      const px = x - rx * 1.1 + ((k + r() * 0.8) / (4 + q)) * rx * 2.2;
      const w = (8 + r() * 13) * (0.7 + q * 0.25);
      const whole = r() < 0.5;
      const edge = (s) => Array.from({ length: 15 }, (_, i) => {
        const u = i / 14;
        const wst = whole ? 0.45 + 2.2 * (u - 0.5) ** 2 : (1 - u) ** 1.3;
        return [px + (vn(u * 2.4 + k * 3, q + 40) - 0.5) * w * 2.2 + s * w * wst * (0.6 + vn(i * 0.9 + k, q * 9 + s + 3) * 0.8), y - ry * 1.2 + u * ry * (whole ? 2.4 : 1.1 + r() * 0.05)];
      });
      fillPts(g, rgb(c), [...edge(-1), ...edge(1).reverse()]);
    }
    glow(g, '176,198,146', x, y + ry * 0.3, rx * 1.2, 0.2, ry * 0.8);
  }
  for (let k = 0; k < 5; k++) root(g, x + (r() - 0.5) * rx * 1.6, y - ry * 1.1, ry * (0.6 + r() * 0.7), 1.5, 2 + r() * 3, r, 1);
  g.fillStyle = vgrad(g, y, y + ry, [[0, 'rgba(8,16,14,0)'], [1, 'rgba(8,16,14,.75)']]);
  g.fillRect(x - rx * 1.2, y, rx * 2.4, ry * 1.2);
  g.restore();
  // Its rim: stones stood round it, moss on the sill, ferns and creepers down its top.
  pts.forEach(([p, q], i) => {
    const up = Math.sin((i * 0.13)) > 0.3;
    if (i % 3 === 0) rockFace(g, r, p, q - 8, 41, { tone: FAR, moss: up ? 1 : 0.2 });
    if (up && i % 4 === 0) moss(g, p, q - 2, 44, 8, r, 18);
    if (up && i % 7 === 0) J.fern(g, p, q - 2, 15 + r() * 9, r);
    if (!up && q < y && i % 4 === 0) J.climber(g, p, q - 8, q + 32 + r() * 70, 15, r);
  });
}
// A rusted main along the rock, the one thing left that says who dug here: it sags, breaks off, drips moss.
const MAINS = [[120, 1330, 128, 144], [1480, 2080, 132, 120], [2700, 3020, 96, 120], [3560, 4420, 178, 196], [4760, 5560, 96, 120], [6820, 7240, 60, 84], [7900, 9200, 96, 120], [10020, 11000, 70, 96], [12300, 13500, 110, 130]];
function mains(g, a, b) {
  for (const [x0, x1, y0, y1] of MAINS) {
    if (x1 < a - 60 || x0 > b + 60) continue;
    const at = (x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + Math.sin(((x - x0) / 210) * Math.PI) ** 2 * 6;
    const p = [];
    for (let x = x0; x <= x1; x += 15) p.push([x, at(x)]);
    g.lineCap = 'butt';
    for (const [d, w, c] of [[2, 15, 'rgba(3,5,4,.55)'], [0, 11, '#150e09'], [0, 9, '#4a3324'], [-2, 2, 'rgba(190,134,90,.34)'], [3, 2.6, 'rgba(10,7,5,.5)']]) line(g, c, w, p.map(([x, y]) => [x, y + d]));
    for (let k = 0; k * 105 + x0 + 40 < x1; k++) {
      const r = seeded(x0 + k * 17);
      const x = x0 + k * 105 + 20 + r() * 40;
      fillPts(g, '#20160f', [[x, at(x) - 8], [x + 8, at(x) - 8], [x + 8, at(x) + 8], [x, at(x) + 8]]);
      g.fillStyle = vgrad(g, at(x) + 6, at(x) + 66, [[0, 'rgba(120,62,28,.42)'], [1, 'rgba(120,62,28,0)']]);
      g.fillRect(x + 1, at(x) + 6, 4, 60);
      if (r() < 0.6) moss(g, x + 30, at(x) - 4, 46, 6, r, 30);
    }
    oval(g, '#060504', x1, at(x1), 3, 5);
  }
}
export function* caveWall(g, x0, x1) {
  yield* rockSheet(g, x0, x1, WALL[0], WALL[1], 611, { tone: FAR, big: 1.7, cell: 37, moss: 0.07 });
  // Great swells and hollows in it, so it's a cavern's side and not a pile of stones.
  for (let k = Math.floor((x0 - 400) / 170); k * 170 < x1 + 400; k++) {
    const r = seeded(k * 31 + 2000);
    glow(g, '3,7,6', k * 170 + r() * 120, 60 + r() * 420, 110 + r() * 90, 0.62, 120 + r() * 120);
    if (k % 2) glow(g, '120,136,96', k * 170 + r() * 120, 40 + r() * 340, 100 + r() * 60, 0.13, 110 + r() * 60);
  }
  for (const q of ROOMS) if (q[0] + q[2] * 1.6 > x0 && q[0] - q[2] * 1.6 < x1) {
    yield;
    cavern(g, q);
  }
  yield;
  mains(g, x0, x1);
  yield;
  for (let k = Math.floor((x0 - 240) / 96); k * 96 < x1 + 240; k++) {
    const r = seeded(k * 13 + 700);
    if (k % 2) yield;
    const x = k * 96 + r() * 70;
    const clear = ROOMS.every(([q, , rx]) => Math.abs(q - x) > rx * 0.9);
    // Roots down it from above, dripstone, a ledge with its garden.
    // (Not round gate 1, x 2050: the rock built behind it would cut them off.)
    if (r() < 0.6 && Math.abs(x - 2050) > 330) root(g, x, -20 + r() * 60, 130 + r() * 190, 1.3 + r() * 0.5, 4 + r() * 7, r, 1);
    if (clear && r() < 0.3) {
      const y = 190 + r() * 170;
      for (let m = 0; m < 4; m++) stone(g, x + m * 22 - 30, y + 6 + r() * 6, 15 + r() * 9, 10 + r() * 6, blend([34, 43, 37], [62, 70, 54], r()), r, 0.16);
      moss(g, x, y - 2, 60 + r() * 50, 9, r, 18 + r() * 44);
      J.fern(g, x - 16, y, 17 + r() * 10, r);
      if (r() < 0.6) J.climber(g, x + 14, y, y + 50 + r() * 60, 20, r);
      else for (let m = 0; m < 4; m++) shroom(g, x + 8 + m * 6, y - 1 + r() * 3, 4 + r() * 4);
    }
    // Boulders at the water, slime down to it.
    stone(g, x, 478 + r() * 10, 26 + r() * 26, 18 + r() * 20, blend([34, 42, 36], [64, 70, 54], r()), r, 0.2);
    moss(g, x - 2, 466 + r() * 5, 60, 8, r, 16);
    if (r() < 0.5) J.fern(g, x + 22, 470, 16 + r() * 12, r);
  }
  g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(2,5,4,.86)'], [0.36, 'rgba(8,16,12,.4)'], [0.5, 'rgba(96,122,92,.16)'], [0.72, 'rgba(112,140,106,.2)'], [0.84, 'rgba(60,84,66,.2)'], [1, 'rgba(2,5,4,.8)']]);
  g.fillRect(x0 - 2, -560, x1 - x0 + 4, 1360);
}

// ---------- The roof nearest you ----------
const hole = (x) => HOLES.find(([q, w]) => Math.abs(x - q) < w + 30);
// A hole's two ragged sides, at height y over its mouth.
const side = ([q, w], y, d) => q + d * (w * (1 + 0.22 * clamp01(-y / 200)) + (vn(y / 21, q % 60 + d) - 0.5) * 18 + (vn(y / 7, q % 40 + d) - 0.5) * 6);
// It swells up between the things that hang from it: the rings' brackets, the gate and the iron throat keep it where they are.
const flat = new Map();
const domes = (road, x) => {
  if (!flat.has(road)) flat.set(road, [...road.rings.filter((q) => !q.pet).map((q) => [q.x, 34]), ...road.gates.map((q) => [q.x, 250]), [520, 60]]);
  let k = 1;
  for (const [q, w] of flat.get(road)) k = Math.min(k, clamp01((Math.abs(x - q) - w) / 110));
  return k * k * (3 - 2 * k);
};
export const caveRoof = (road, x) => drownRoof(road, x) - 2 - vn(x / 41, 44) * 15 - vn(x / 12, 45) * 6 - domes(road, x) * (vn(x / 130, 46) ** 1.4 * 92 + vn(x / 57, 47) * 18);
export function* caveVault(g, road, x0, x1) {
  const roof = (x) => caveRoof(road, x);
  const near = HOLES.filter(([q, w]) => q + w + 120 > x0 && q - w - 120 < x1);
  // The day up each hole.
  for (const h of near) {
    const y = roof(h[0]);
    g.fillStyle = vgrad(g, y - 420, y + 14, [[0, '#e8efc8'], [0.45, '#b9cc98'], [0.8, 'rgba(118,146,96,.7)'], [1, 'rgba(90,120,80,0)']]);
    g.beginPath();
    for (let v = 14; v > -520; v -= 8) g.lineTo(side(h, v, -1), y + v);
    for (let v = -520; v <= 14; v += 8) g.lineTo(side(h, v, 1), y + v);
    g.fill();
  }
  g.save();
  g.beginPath();
  g.moveTo(x0 - 60, -700);
  g.lineTo(x0 - 60, roof(x0 - 60));
  for (let x = x0 - 60; x <= x1 + 60; x += 4) {
    const h = near.find(([q, w]) => x > q - w - 10 && x < q + w);
    if (!h) {
      g.lineTo(x, roof(x));
      continue;
    }
    const y = roof(h[0]);
    for (let v = 0; v > -640; v -= 7) g.lineTo(side(h, v, -1), y + v);
    for (let v = -640; v <= 0; v += 7) g.lineTo(side(h, v, 1), y + v);
    x = h[0] + h[1];
  }
  g.lineTo(x1 + 60, -700);
  g.closePath();
  g.clip();
  yield* rockSheet(g, x0 - 4, x1 + 4, WALL[0], 220, 83, { tone: NEAR, cell: 27, big: 1.05, moss: 0.2 });
  for (let x = x0 - 4; x < x1 + 4; x += 3) {
    const b = Math.min(110, drownRoof(road, x) + 4);
    g.fillStyle = vgrad(g, b - 300, b, [[0, 'rgba(2,4,3,.97)'], [0.7, 'rgba(2,4,3,.5)'], [1, 'rgba(2,4,3,.04)']]);
    g.fillRect(x, -640, 3, b + 640);
  }
  // Its edge, so it reads as the roof and not more wall: a lit lip over a dark line, and its own shade thrown on what's behind it.
  const lip = [];
  for (let x = x0 - 60; x <= x1 + 60; x += 6) if (!near.some(([q, w]) => x > q - w - 14 && x < q + w + 14)) lip.push([x, roof(x)]);
    else if (lip.length && lip.at(-1)) lip.push(null);
  const runs = [[]];
  for (const q of lip) q ? runs.at(-1).push(q) : runs.push([]);
  for (const q of runs) if (q.length > 1) edgeShade(g, q.map(([a, b]) => [a, b - 5]), '150,166,118', 13, 0.5);
  // The sun on each hole's sides.
  for (const h of near) {
    const y = roof(h[0]);
    for (const d of [-1, 1]) for (let v = 0; v > -320; v -= 26) glow(g, d > 0 ? '214,222,160' : '150,170,112', side(h, v, d) + d * 6, y + v, 30, d > 0 ? 0.5 : 0.28, 24);
  }
  g.restore();
  g.save();
  g.beginPath();
  for (const q of runs) if (q.length > 1) {
    q.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b)));
    for (const [a, b] of [...q].reverse()) g.lineTo(a, b + 90);
    g.closePath();
  }
  g.clip();
  for (const q of runs) if (q.length > 1) edgeShade(g, q, '2,5,4', 62, 0.72), line(g, 'rgba(2,5,4,.8)', 3, q);
  g.restore();
  // The underside: dripstone, a fringe of moss hanging off it, roots through it; thick where the sun gets in.
  for (let k = Math.floor((x0 - 60) / 23); k * 23 < x1 + 60; k++) {
    const r = seeded(k * 41 + 90000);
    if (k % 6 === 0) yield;
    const x = k * 23 + r() * 18;
    const h = hole(x);
    if (h && Math.abs(x - h[0]) < h[1]) continue;
    const y = roof(x);
    const lush = h ? 1 : 0.34 + 0.4 * vn(x / 130, 7);
    if (r() < 0.36) {
      const w = 6 + r() * 11;
      drip(g, x, y - 12, w, 22 + r() * r() * 78, r);
      moss(g, x, y - 5, w * 2.6, 9, r, 12);
    }
    if (r() < lush) moss(g, x, y - 1, 34 + r() * 26, 8, r, 14 + r() * 46);
    if (r() < 0.16) root(g, x, y - 6, 40 + r() * 80, 1.2 + r() * 0.7, 2 + r() * 4, r);
    if (r() < lush * 0.36) J.climber(g, x, y - 6, y + 24 + r() * 50, 17, r);
  }
  for (const h of near) {
    yield;
    const r = seeded(h[0] + 3);
    const y = roof(h[0]);
    for (const d of [-1, 1]) {
      for (let v = -8; v > -330; v -= 34) {
        const x = side(h, v, d);
        moss(g, x + d * 4, y + v, 30, 12, r, 24);
        if (r() < 0.6) J.leafCluster(g, x + d * 3, y + v, 15 + r() * 13, r);
        if (r() < 0.45) J.fern(g, x + d * 2, y + v, 16 + r() * 10, r);
      }
      for (let k = 0; k < 2; k++) {
        const x = side(h, -70 * k - 20, d) + d * 10;
        root(g, x, y - 70 * k - 20, 110 + r() * 60 + h[1] * 0.5, Math.PI / 2 + d * 0.3, 3 + r() * 5, r);
        moss(g, x - d * 4, y - 70 * k - 24, 30, 14, r, 14);
      }
    }
  }
}

// ---------- A column of the cave's own, standing in the water at the middle depth ----------
export function caveRib(g, road, x, top, WATER) {
  const r = seeded(x);
  const foot = WATER + 6;
  const E = (y, d) => {
    const u = (y - top) / (foot - top);
    return x + d * (20 + 62 * clamp01(1 - u * 2.4) ** 2 + 20 * clamp01((u - 0.7) / 0.3) ** 2) + (vn(y / 30, (x % 70) + d) - 0.5) * 18;
  };
  const pts = [];
  for (let y = top; y <= foot; y += 7) pts.push([E(y, -1), y]);
  for (let y = foot; y >= top; y -= 7) pts.push([E(y, 1), y]);
  // Its shade on the air behind it.
  glow(g, '2,5,4', x + 6, (top + foot) / 2 + 40, 78, 0.55, (foot - top) * 0.55);
  g.save();
  g.beginPath();
  pts.forEach(([p, q]) => g.lineTo(p, q));
  g.clip();
  rockFaces(g, x - 110, x + 110, top, foot, x * 3 + 1, { tone: [[38, 49, 43], [60, 73, 61], [88, 102, 82], [134, 146, 112]], grain: 620, big: 1.15, moss: 0.36 });
  edgeShade(g, pts.slice(pts.length / 2), '2,5,4', 46, 0.75);
  edgeShade(g, pts.slice(0, pts.length / 2), '206,212,156', 13, 0.26);
  g.fillStyle = vgrad(g, WATER - 60, WATER, [[0, 'rgba(10,18,12,0)'], [1, 'rgba(8,14,10,.8)']]);
  g.fillRect(x - 110, WATER - 60, 220, 70);
  g.restore();
  for (let k = 0; k < 3; k++) root(g, x - 24 + k * 22, top + 60, 150 + r() * 130, 1.55, 5 + r() * 4, r, 1);
  for (let k = 0; k < 4; k++) {
    const y = top + 110 + k * 70 + r() * 30;
    if (y < WATER - 30) moss(g, x + (r() - 0.5) * 20, y, 52, 11, r, 34);
  }
  J.climber(g, x - 14, top + 70, top + 190 + r() * 60, 24, r);
  J.climber(g, x + 15, top + 60, top + 140 + r() * 60, 20, r);
  for (let k = 0; k < 8; k++) {
    const u = r() * 2 - 1;
    const h = 16 + r() * 16 * (1 - Math.abs(u));
    stone(g, x + u * 58, WATER - h * 0.3 + r() * 4, 13 + r() * 13, h, blend([32, 41, 34], [66, 76, 58], r()), r, 0.16);
    if (r() < 0.6) moss(g, x + u * 58, WATER - h * 0.9, 24, 6, r, 8);
  }
  // Where it meets the water: wet dark, then the ripple broken round it.
  for (let k = -9; k <= 9; k++) line(g, 'rgba(190,214,198,.3)', 1, [[x + k * 8 + r() * 4, WATER + 8 + r() * 3], [x + k * 8 + 5 + r() * 4, WATER + 8 + r() * 3]]);
}

// ---------- The start: the cave's end behind the first walk ----------
// Rock close behind you, broken off leaning where the cavern opens; a great shell turned to stone, the old rungs, a root as thick as a man.
export function* caveHead(g, a, b, top, y, WATER) {
  const r = seeded(47);
  const E = (q) => b - 40 - clamp01((y - 60 - q) / 260) ** 1.5 * -120 - clamp01((q - 150) / 200) * 20 + (vn(q / 34, 3) - 0.5) * 46 + (vn(q / 11, 4) - 0.5) * 14;
  g.save();
  g.beginPath();
  g.moveTo(a - 30, top);
  for (let q = top; q <= WATER + 60; q += 6) g.lineTo(E(q), q);
  g.lineTo(a - 30, WATER + 60);
  g.closePath();
  g.save();
  g.shadowColor = 'rgba(0,0,0,.8)';
  g.shadowBlur = 22;
  g.fillStyle = '#141b18';
  g.fill();
  g.restore();
  g.clip();
  yield* rockSheet(g, a - 30, b + 30, top, WATER + 60, 47, { tone: [[22, 29, 26], [38, 47, 41], [58, 67, 55], [100, 110, 86]], cell: 31, big: 1.25, moss: 0.26 });
  for (let k = 0; k < 14; k++) glow(g, k % 3 ? '4,8,6' : '130,142,98', a + r() * (b - a), top + r() * 560, 70 + r() * 90, k % 3 ? 0.55 : 0.13, 70 + r() * 90);
  // A hollow low in it, its back lost in the dark: the turtles' door.
  for (const [k, c] of [[1.14, 'rgba(4,7,6,.5)'], [1, '#070b0a']]) {
    g.fillStyle = c;
    g.beginPath();
    for (let t = 0; t <= 1.001; t += 0.06) g.lineTo(150 - Math.cos(t * Math.PI) * 66 * k, y + 3 - Math.sin(t * Math.PI) ** 0.8 * (74 + vn(t * 9, 5) * 20) * k);
    g.fill();
  }
  edgeShade(g, Array.from({ length: Math.ceil((WATER + 60 - top) / 6) }, (_, k) => [E(top + k * 6), top + k * 6]), '3,6,5', 76, 0.8);
  g.fillStyle = vgrad(g, top, y, [[0, 'rgba(3,6,5,.7)'], [0.6, 'rgba(3,6,5,.12)'], [1, 'rgba(3,6,5,.2)']]);
  g.fillRect(a - 30, top, b - a + 60, y - top);
  g.fillStyle = vgrad(g, y, WATER + 60, [[0, 'rgba(3,6,5,.35)'], [1, 'rgba(2,4,4,.86)']]);
  g.fillRect(a - 30, y, b - a + 60, WATER + 60 - y);
  g.restore();
  // The broken main down into the water past the walk's end.
  for (const [w, c] of [[14, '#120d09'], [11, '#4c3626'], [2.6, 'rgba(196,138,92,.4)']]) {
    line(g, c, w, [[a - 20, y - 162], [-90, y - 156], [96, y - 152], [236, y - 146]]);
  }
  oval(g, '#050403', 237, y - 146, 3.4, 6);
  for (const x of [-60, 110, 200]) {
    fillPts(g, '#20160f', [[x, y - 164], [x + 8, y - 164], [x + 8, y - 141], [x, y - 141]]);
    moss(g, x + 24, y - 158, 50, 7, r, 34);
  }
  // Rungs up to the dark, some gone.
  for (let q = y - 24; q > top + 30; q -= 19) {
    if (h1(Math.round(q), 60) < 0.26) continue;
    line(g, 'rgba(3,5,4,.7)', 3.6, [[46, q + 2.4], [74, q + 2.4 + h1(Math.round(q), 3) * 3]]);
    line(g, '#6a4830', 2.6, [[46, q], [74, q + h1(Math.round(q), 3) * 3]]);
  }
  // A shell as big as a wheel, turned to stone in the rock (Dec 18; Harry's net till then).
  const [sx, sy] = [336, y - 88];
  const coil = (a) => 35 * Math.exp(-0.1 * a);
  for (const [c, o, k] of [['#141b15', 1.5, 1.12], ['#8d9274', 0, 1]]) {
    g.fillStyle = c;
    g.beginPath();
    for (let a = 0; a <= TAU; a += 0.12) g.lineTo(sx + o + Math.cos(a) * coil(a) * k, sy + o + Math.sin(a) * coil(a) * k);
    for (let a = TAU; a <= TAU * 1.06; a += 0.1) g.lineTo(sx + o + Math.cos(a) * coil(0) * k, sy + o + Math.sin(a) * coil(0) * k);
    g.fill();
  }
  for (let a = 0; a < 26; a += 0.15 + a * 0.012) {
    const [q0, q1] = [coil(a + TAU) * 1.04, coil(a) * 0.97];
    const lit = 0.5 - 0.5 * Math.cos(a - 3.9);
    line(g, `rgba(${30 + 190 * lit | 0},${36 + 186 * lit | 0},${28 + 142 * lit | 0},.62)`, Math.max(0.6, q1 * 0.05), [[sx + Math.cos(a) * q0, sy + Math.sin(a) * q0], [sx + Math.cos(a + 0.1) * q1, sy + Math.sin(a + 0.1) * q1]]);
  }
  for (const [c, o, w] of [['rgba(10,15,11,.9)', 0, 2.6], ['rgba(226,228,180,.4)', -1.3, 0.9]]) line(g, c, w, Array.from({ length: 215 }, (_, k) => [sx + o + Math.cos(k * 0.13) * coil(k * 0.13), sy + o + Math.sin(k * 0.13) * coil(k * 0.13)]));
  moss(g, 322, y - 120, 46, 7, r, 16);
  J.fern(g, 372, y - 52, 16, r);
  for (let k = 0; k < 4; k++) root(g, 400 + k * 40 + (k > 2 ? 60 : 0), top + 24, 240 + r() * 120, 1.35 + r() * 0.5, k === 1 ? 17 : 5 + r() * 5, r);
  root(g, -120, top + 24, 300, 1.4, 14, r);
  for (let k = 0; k < 13; k++) {
    const x = a + 30 + k * 66 + r() * 30;
    const v = y - 70 - r() * 130;
    if (x > E(v) - 20) continue;
    moss(g, x, v, 56, 10, r, 36);
    if (k % 2) J.fern(g, x, v, 17 + r() * 10, r);
    else J.climber(g, x, v, v + 50 + r() * 50, 22, r);
  }
  for (let q = top + 60; q < WATER; q += 44) moss(g, E(q) - 12, q, 34, 10, r, 30);
}

// ---------- A spring out of the rock: a split with a mossy lip, worn pale where the water goes over. The split's lip at (0, 5) ----------
export function spring(g, x, drop) {
  const r = seeded(x + 11);
  for (let i = 0; i < 6; i++) {
    const len = 40 + r() * (drop - 40);
    g.fillStyle = vgrad(g, 8, 8 + len, [[0, 'rgba(60,84,38,.6)'], [1, 'rgba(60,84,38,0)']]);
    g.fillRect((r() - 0.5) * 34, 8, 2 + r() * 4, len);
  }
  fillPts(g, '#040706', [[-13, 7], [-11, -3], [-5, -11], [1, -8], [7, -13], [12, -3], [14, 7]]);
  for (const [sx, sy, w, h] of [[-15, -2, 11, 13], [-7, -14, 13, 10], [6, -15, 14, 10], [15, -3, 11, 14], [-8, 9, 13, 6], [8, 9, 14, 6]]) stone(g, sx, sy + h * 0.5, w, h, blend([52, 62, 50], [96, 102, 78], r()), r, 0.24);
  ell(g, 'rgba(206,218,196,.5)', 0, 6, 10, 1.6);
  moss(g, 0, -17, 46, 8, r, 12);
  moss(g, -17, 8, 20, 6, r, 26);
  moss(g, 17, 8, 20, 6, r, 22);
  J.fern(g, 15, -12, 14, r);
}

// Creepers hanging in the open off the roof, swaying: [x, which, size].
export const VINES = [[650, 0, 0.9], [905, 2, 1], [1120, 1, 1], [1480, 3, 0.9], [1690, 0, 0.8], [2370, 2, 1.1], [2420, 0, 1.2], [2590, 1, 1.2], [2640, 3, 1], [2960, 0, 1], [3190, 2, 1], [3420, 1, 1.1], [3510, 0, 0.8], [3860, 3, 1], [4030, 0, 1], [4300, 1, 0.8], [4500, 2, 0.8], [4800, 0, 1], [5020, 3, 1], [5330, 1, 1.1], [5500, 2, 1.1], [5580, 0, 1], [5780, 1, 0.9], [5960, 3, 0.9], [6130, 0, 1],
  ...Array.from({ length: 42 }, (_, i) => [6660 + i * 190 + h1(i, 31) * 130, Math.floor(h1(i, 32) * 4), 0.8 + h1(i, 33) * 0.4])];
// In the roof's own shade, so a creeper is never the brightest green in the picture.
export const vine = (k) =>
  bake(`dkvine${k}`, -44, -6, 88, 210, (g) => {
    const e = hangArt(k);
    g.drawImage(e.c, e.x, e.y, e.w, e.h);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(18,28,16,.42)';
    g.fillRect(-44, -6, 88, 210);
  });

// The roots that came down with the great hole's roof, into the water between the two rocks; on the far side of the walk.
export function greatRoots(g, x, top, foot) {
  const r = seeded(2490);
  for (const [dx, a, w, k] of [[-86, 0.8, 15, 0.9], [84, 1.8, 17, 0.94], [-60, 1.5, 26, 1], [74, 1.86, 13, 0.7], [-90, 1.5, 9, 0.5]]) root(g, x + dx, top, (foot - top) * k, a, w, r);
  for (let k = 0; k < 9; k++) moss(g, x + (r() - 0.5) * 120, top + 60 + r() * (foot - top - 120), 30 + r() * 20, 10, r, 40);
  for (let k = 0; k < 5; k++) J.climber(g, x + (r() - 0.5) * 130, top + 20, top + 130 + r() * 120, 20, r);
}

// What stands behind a gate: rock from roof to floor, waisted, the dark way through it behind the bars. The gate's foot at (x, y).
export function* caveBulk(g, x, y, top) {
  const foot = y + 2;
  const E = (v, d) => x + d * (138 + 120 * clamp01((y - 250 - v) / 240) ** 1.6 + 26 * clamp01((v - y + 90) / 90) ** 2) + (vn(v / 33, 12 + d) - 0.5) * 34 + (vn(v / 11, 16 + d) - 0.5) * 9;
  const pts = [];
  for (let v = top; v <= foot; v += 6) pts.push([E(v, -1), v]);
  for (let v = foot; v >= top; v -= 6) pts.push([E(v, 1), v]);
  g.save();
  g.beginPath();
  pts.forEach(([p, q]) => g.lineTo(p, q));
  g.clip();
  yield* rockSheet(g, x - 290, x + 290, top, foot, 702, { tone: [[34, 44, 38], [56, 68, 57], [84, 97, 78], [126, 136, 106]], cell: 27, big: 1.15, moss: 0.22 });
  edgeShade(g, pts.slice(pts.length / 2), '3,6,5', 56, 0.7);
  edgeShade(g, pts.slice(0, pts.length / 2), '3,6,5', 30, 0.4);
  edgeShade(g, pts.slice(0, pts.length / 2), '206,212,156', 6, 0.22);
  g.fillStyle = vgrad(g, y - 250, y, [[0, 'rgba(2,4,3,.98)'], [0.8, 'rgba(6,10,8,.94)'], [1, 'rgba(22,30,22,.9)']]);
  g.fillRect(x - 54, y - 250, 108, 252);
  g.fillStyle = vgrad(g, top, y - 290, [[0, 'rgba(2,4,3,.95)'], [1, 'rgba(2,4,3,0)']]);
  g.fillRect(x - 290, top, 580, y - 290 - top);
  g.restore();
  const r = seeded(x);
  for (const d of [-1, 1]) {
    for (let v = y - 230; v < y - 10; v += 46) if (r() < 0.75) moss(g, E(v, d) - d * 16, v, 40, 10, r, 30);
    J.climber(g, E(y - 200, d) - d * 22, y - 250, y - 90 - r() * 60, 22, r);
    stone(g, E(y, d) - d * 6, y - 5, 30, 24, [66, 76, 60], r, 0.2);
    moss(g, E(y, d) - d * 8, y - 18, 34, 7, r, 8);
  }
}

// A sunbeam: broken shafts slanting right, soft at both ends.
export const beam = () =>
  bake('dkbeam', 0, 0, 420, 620, (g) => {
    const r = seeded(21);
    for (let k = 0; k < 10; k++) {
      const x = 8 + k * 21 + r() * 12;
      const w = 6 + r() * 22;
      const a = 0.1 + r() * 0.2;
      g.fillStyle = vgrad(g, 0, 620, [[0, 'rgba(255,240,190,0)'], [0.3, `rgba(255,240,190,${a})`], [0.7, `rgba(216,226,164,${a * 0.62})`], [1, 'rgba(150,200,150,0)']]);
      g.beginPath();
      for (const [p, q] of [[x, 0], [x + w, 0], [x + w * 1.8 + 150, 620], [x + 130, 620]]) g.lineTo(p, q);
      g.fill();
    }
  }, 0.5);
// The shaft you drop in by: the iron throat of the Garage's drain, let down through the rock, its warm light coming down it, its grate
// hung open. The roof's edge at (x, y).
export function ironThroat(g, x, w, y) {
  const r = seeded(520);
  const h = w / 2;
  glow(g, '255,196,124', x, y + 10, 62, 0.34, 120);
  // Its inside: dark iron rings, the light a glow far up it and along its far side.
  g.fillStyle = vgrad(g, y - 190, y + 6, [[0, 'rgba(10,8,6,0)'], [0.3, '#1d130b'], [0.75, '#4b2f17'], [1, '#6e4824']]);
  g.fillRect(x - h, y - 190, w, 196);
  g.fillStyle = hgrad(g, x - h, x + h, [[0, 'rgba(5,4,3,.7)'], [0.4, 'rgba(5,4,3,0)'], [0.75, 'rgba(255,190,110,.16)'], [1, 'rgba(5,4,3,.5)']]);
  g.fillRect(x - h, y - 150, w, 156);
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = 'rgba(14,8,4,.6)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(x, y - 22 - k * 36, h, 7 - k, 0, Math.PI, TAU);
    g.stroke();
  }
  for (const d of [-1, 1]) {
    const a = x + d * h;
    g.fillStyle = vgrad(g, y - 190, y + 8, [[0, 'rgba(20,16,13,0)'], [0.35, '#1b1511'], [1, '#3a2b20']]);
    g.fillRect(Math.min(a, a + d * 7), y - 190, 7, 198);
    fillPts(g, '#2a2019', [[a - d * 2, y + 1], [a + d * 12, y + 1], [a + d * 12, y + 9], [a - d * 2, y + 9]]);
    line(g, 'rgba(220,170,110,.4)', 1, [[a - d * 2, y + 1.6], [a + d * 12, y + 1.6]]);
    for (let k = 0; k < 6; k++) {
      moss(g, a + d * (12 + r() * 12), y - 4 - k * 24, 24 + r() * 16, 10, r, 22);
      if (k % 3 === 1) J.fern(g, a + d * 12, y - k * 24, 13 + r() * 6, r);
    }
    root(g, a + d * 16, y - 60, 90 + r() * 60, Math.PI / 2 - d * 0.1, 4, r);
  }
  g.save();
  g.translate(x + h + 2, y + 8);
  g.rotate(1.32);
  fillPts(g, '#1c1713', [[0, -2.6], [w - 4, -2.6], [w - 4, 3], [0, 3]]);
  for (let k = 0; k <= 6; k++) line(g, '#6a543e', 2, [[k * 8.4, -2.4], [k * 8.4, 2.8]]);
  g.restore();
}
