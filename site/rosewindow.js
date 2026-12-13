// The Rose Window (Dec 14): Vesper's arena for the event below the shop (vesper.js). A cathedral's roof over a sleeping city at dusk,
// going to eclipse across her five lives. The user's pick, "Rose Window", built to the approved design: the two eaves are the nave roofs'
// parapets, the drop between them the crossing well with the chapel candle at its foot, the gargoyle ledges stand on pinnacles off the
// eaves, the sills jut from the facade under its lancets and the hood stone crowns the rose window. Every ledge stands on stone (nothing
// floats); only her light bridges hang in the air, and they're light, not stone.
// Layers, the Ken's Rise way (docs/2.5d.md): the sky, moon and city are live behind the bake (they change by life); the cathedral is baked
// once with an alpha (art.js `setArenaBake`, `clear`); the lanterns, bridges and the night's dark are live over it, before the fighters;
// her gust, lure, column, moths, health and the vignette go over everyone. Floors at DZ 16, the camera at the arena's middle.
// Style: flat painted, black and gold, her light cream and gold (CLAUDE.md: no purple, no coloured glows). Shapes and colours mine.
import { canvas, seeded, glow, light, vgrad, clamp01, TAU } from './paint.js';
import { LANTERN_UP, MAPS, ROSE_WINDOW } from './sim.js';
import { DZ, pr, sOf } from './depth.js';
import { drawVesperDeath } from './vesperart.js';
import { BRIDGES, CANDLE, DROP, FALL_SCENE, GUST_CROSS, GUST_REACH, GUST_TALL, LANTERNS, LIFE_NAMES, ROSE, SPOKES, lightFloor } from './vesper.js';

const VX = 480;
const VY = -300;
const P = (x, y, z) => pr(VX, x, y, z, VY);
// Colours. Her light is cream and gold; the stone is cool charcoal under the moon, warm only where her light reaches.
const LIGHT = '243,223,162';
const CREAM = '#e9dcc0';
const GOLD = '#f3dfa2';
const ASH = '#8d8577';
const INKY = '#0d1013';
const STONE = ['#20262a', '#2e353a', '#3f474c', '#59625f', '#8a8c80', '#b9b29c'];
const LEAD = ['#1b2125', '#262d32', '#343c42', '#4a535a'];
// The sky by life: top, middle, horizon. Dusk orange, twilight rose-slate, nightfall blue-black, midnight, eclipse.
const SKIES = [
  ['#27303c', '#6a5c5a', '#cf9560'],
  ['#1e2530', '#4d4a50', '#93706a'],
  ['#10161f', '#1c2634', '#34404e'],
  ['#090c12', '#111820', '#1e2731'],
  ['#040506', '#090b0d', '#121518'],
];
// How dark the night lies over the stone, by life (eclipse leaves the ledges as faint cream outlines).
const NIGHT = [0, 0.12, 0.26, 0.38, 0.62];
const SKY_TOP = -260;
const SKY_BOT = 760;
const HORIZON = 470;
const plats = () => MAPS[ROSE_WINDOW].platforms;
const lifeOf = (vq) => Math.max(1, Math.min(5, vq?.l ?? 1));

// ---------- Sky, moon, city (live, behind the bake) ----------
const skyStrips = [];
function skyStrip(i) {
  if (skyStrips[i]) return skyStrips[i];
  const c = canvas(4, 256);
  const g = c.getContext('2d');
  const [a, b, h] = SKIES[i];
  const u = (y) => (y - SKY_TOP) / (SKY_BOT - SKY_TOP);
  g.fillStyle = vgrad(g, 0, 256, [[0, a], [u(180), b], [u(HORIZON - 30), h], [u(HORIZON + 60), b], [1, a]]);
  g.fillRect(0, 0, 4, 256);
  return (skyStrips[i] = c);
}
let moonC = null;
function moonSprite() {
  if (moonC) return moonC;
  const c = canvas(96, 96);
  const g = c.getContext('2d');
  g.translate(48, 48);
  g.fillStyle = '#efe4c8';
  g.beginPath();
  g.arc(0, 0, 30, 0, TAU);
  g.fill();
  // Seas: a few flat shapes, no noise.
  g.fillStyle = 'rgba(176,164,138,.55)';
  for (const [x, y, r] of [[-9, -6, 9], [7, 4, 7], [-3, 12, 5], [12, -11, 4], [-15, 8, 3]]) {
    g.beginPath();
    g.ellipse(x, y, r, r * 0.8, 0.4, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(255,250,232,.5)';
  g.beginPath();
  g.arc(-6, -8, 18, Math.PI * 1.05, Math.PI * 1.6);
  g.arc(-6, -8, 12, Math.PI * 1.6, Math.PI * 1.05, true);
  g.fill();
  return (moonC = c);
}
const MOON = { x: 790, y: 70, r: 30 };
// Stars from nightfall on, scattered once.
const STARS = (() => {
  const r = seeded(9137);
  return Array.from({ length: 70 }, () => [-280 + r() * 1520, -240 + r() * 520, 0.6 + r() * 1.1, r() * 6]);
})();

// The sleeping city under the hill: three rows of roofs, and its windows by block (one block wakes for every lantern of hers you break).
const CITY_W = 1700;
const CITY_X = -370;
const CITY_Y = 420;
let cityC = null;
const WINDOW_BLOCKS = [];
function citySprite() {
  if (cityC) return cityC;
  const c = canvas(CITY_W, 360);
  const g = c.getContext('2d');
  const r = seeded(5521);
  const rows = [
    { base: 70, h: [40, 90], col: '#2b333b', roof: '#353e46', far: 1 },
    { base: 140, h: [50, 110], col: '#1d242a', roof: '#262e35', far: 0.6 },
    { base: 230, h: [60, 130], col: '#12171b', roof: '#1a2025', far: 0.3 },
  ];
  rows.forEach((row, ri) => {
    let x = -20;
    while (x < CITY_W) {
      const w = 34 + r() * 70;
      const h = row.h[0] + r() * (row.h[1] - row.h[0]);
      const top = row.base - h * 0.3;
      g.fillStyle = row.col;
      g.fillRect(x, top, w, 400);
      // A pitched roof, sometimes a stepped gable or a little dome.
      g.fillStyle = row.roof;
      const kind = r();
      g.beginPath();
      if (kind < 0.6) {
        g.moveTo(x - 3, top);
        g.lineTo(x + w / 2, top - 14 - r() * 18);
        g.lineTo(x + w + 3, top);
      } else if (kind < 0.85) {
        g.moveTo(x, top);
        g.lineTo(x, top - 10);
        g.lineTo(x + w * 0.3, top - 10);
        g.lineTo(x + w * 0.3, top - 20);
        g.lineTo(x + w * 0.7, top - 20);
        g.lineTo(x + w * 0.7, top - 10);
        g.lineTo(x + w, top - 10);
        g.lineTo(x + w, top);
      } else {
        g.arc(x + w / 2, top, w * 0.32, Math.PI, 0);
      }
      g.fill();
      if (r() < 0.5) g.fillRect(x + w * (0.2 + r() * 0.5), top - 30 - r() * 10, 5, 22);
      // Its windows, dark tonight; a block is one house's worth.
      if (ri < 2 && r() < 0.8) {
        const block = [];
        const cols = Math.max(1, Math.floor((w - 10) / 12));
        const floors = Math.max(1, Math.min(4, Math.floor(h / 22)));
        for (let a = 0; a < cols; a++) for (let b = 0; b < floors; b++) if (r() < 0.55) block.push([CITY_X + x + 6 + a * 12, CITY_Y + top + 8 + b * 20, 5, 8]);
        if (block.length) WINDOW_BLOCKS.push({ w: block, k: r(), row: ri });
        g.fillStyle = 'rgba(8,10,12,.6)';
        for (const [wx, wy, ww, wh] of block) g.fillRect(wx - CITY_X, wy - CITY_Y, ww, wh);
      }
      x += w + 2 + r() * 6;
    }
    // Haze over each row, lighter further away.
    g.fillStyle = `rgba(120,118,112,${0.08 * row.far})`;
    g.fillRect(0, 0, CITY_W, 360);
  });
  // A clock tower on the left and a far spire, so the city reads as a city.
  g.fillStyle = '#2a3239';
  g.fillRect(250, 10, 30, 200);
  g.beginPath();
  g.moveTo(244, 12);
  g.lineTo(265, -30);
  g.lineTo(286, 12);
  g.fill();
  g.fillStyle = '#3a4248';
  g.beginPath();
  g.arc(265, 36, 9, 0, TAU);
  g.fill();
  g.fillStyle = '#29313a';
  g.beginPath();
  g.moveTo(1390, 60);
  g.lineTo(1400, -40);
  g.lineTo(1410, 60);
  g.fill();
  // The blocks wake nearest the cathedral first.
  WINDOW_BLOCKS.sort((a, b) => Math.abs(a.w[0][0] - 480) - Math.abs(b.w[0][0] - 480) + (a.row - b.row) * 200);
  return (cityC = c);
}

// The sky, the moon going to eclipse, the stars, the city and its waking windows. Before the arena's bake.
export function drawRoseSky(g, view, now, c) {
  const vq = c?.vq;
  const life = lifeOf(vq);
  const k = life - 1;
  g.drawImage(skyStrip(k), view.l - 40, SKY_TOP, view.w + 80, SKY_BOT - SKY_TOP);
  // Stars come out from nightfall.
  const st = clamp01((life - 2) / 2);
  if (st > 0) {
    for (const [x, y, s, ph] of STARS) {
      g.fillStyle = `rgba(233,220,192,${(st * (0.45 + 0.35 * Math.sin(now / 900 + ph))).toFixed(3)})`;
      g.fillRect(x, y, s, s);
    }
  }
  // The moon: a halo while it's whole, then the shadow comes across it; at the eclipse a thin cream ring is all that's left.
  const shade = [1.9, 1.35, 0.9, 0.45, 0][k];
  glow(g, LIGHT, MOON.x, MOON.y, 110, 0.32 * clamp01(shade / 1.2) + 0.05);
  g.drawImage(moonSprite(), MOON.x - 48, MOON.y - 48);
  g.fillStyle = SKIES[k][0];
  g.beginPath();
  g.arc(MOON.x - shade * MOON.r, MOON.y + shade * 4, MOON.r + 1.5, 0, TAU);
  g.fill();
  if (life === 5) {
    g.strokeStyle = `rgba(233,220,192,${(0.6 + 0.2 * Math.sin(now / 700)).toFixed(3)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(MOON.x, MOON.y, MOON.r + 1, 0, TAU);
    g.stroke();
    glow(g, LIGHT, MOON.x, MOON.y, 60, 0.18);
  }
  g.drawImage(citySprite(), CITY_X, CITY_Y);
  // The night over the city, deeper each life.
  if (NIGHT[k] > 0) {
    g.fillStyle = `rgba(4,6,9,${(NIGHT[k] * 0.8).toFixed(3)})`;
    g.fillRect(view.l - 40, CITY_Y - 60, view.w + 80, SKY_BOT - CITY_Y + 60);
  }
  // Every lantern you've broken wakes one house.
  const n = Math.min(WINDOW_BLOCKS.length, vq?.wn ?? 0);
  for (let b = 0; b < n; b++) {
    const blk = WINDOW_BLOCKS[b];
    const fl = 0.85 + 0.15 * Math.sin(now / 1300 + blk.k * 9);
    g.fillStyle = `rgba(243,214,150,${(fl * (blk.row ? 0.75 : 0.9)).toFixed(3)})`;
    for (const [wx, wy, ww, wh] of blk.w) g.fillRect(wx, wy, ww, wh);
    const [wx, wy] = blk.w[0];
    glow(g, '243,200,130', wx + 8, wy + 8, 36, 0.16 * fl);
  }
}

// ---------- The cathedral (baked once) ----------
// A face from four screen points.
function face(g, pts, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}
// A stone ledge in 2.5D: its top (flags, the brightest line on screen at its front lip), its front (a cornice: a lit band, a dark
// undercut, a moulding), and the end facing the middle. `deep`: how far its front face runs down.
function ledge(g, pl, deep, r, o = {}) {
  const { x, y, w } = pl;
  const x1 = x + w;
  const bl = P(x, y, DZ);
  const br = P(x1, y, DZ);
  const fl = P(x, y, -DZ);
  const fr = P(x1, y, -DZ);
  // The end that faces the middle.
  const endX = x1 < VX ? x1 : x > VX ? x : null;
  if (endX !== null) {
    const a = P(endX, y, DZ);
    const b = P(endX, y, -DZ);
    const c = P(endX, y + deep, -DZ);
    const d = P(endX, y + deep, DZ);
    face(g, [a, b, c, d], STONE[1]);
    g.fillStyle = 'rgba(0,0,0,.25)';
    face(g, [a, b, [b[0], b[1] + 4], [a[0], a[1] + 4]], STONE[2]);
  }
  // The top: worn flags.
  face(g, [bl, br, fr, fl], o.top ?? STONE[4]);
  g.save();
  g.beginPath();
  g.moveTo(bl[0], bl[1]);
  g.lineTo(br[0], br[1]);
  g.lineTo(fr[0], fr[1]);
  g.lineTo(fl[0], fl[1]);
  g.closePath();
  g.clip();
  g.strokeStyle = 'rgba(32,36,38,.35)';
  g.lineWidth = 0.8;
  const step = o.flag ?? 26;
  for (let fx = x + step * (0.4 + r() * 0.4); fx < x1 - 4; fx += step * (0.7 + r() * 0.6)) {
    const [ax, ay] = P(fx, y, DZ);
    const [bx, by] = P(fx + (r() - 0.5) * 4, y, -DZ);
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
  // A seam along the middle, and wear where everyone stands (abs z under 6).
  const [m0x, m0y] = P(x, y, 0);
  const [m1x, m1y] = P(x1, y, 0);
  g.beginPath();
  g.moveTo(m0x, m0y + 0.5);
  g.lineTo(m1x, m1y + 0.5);
  g.stroke();
  g.fillStyle = 'rgba(255,248,226,.09)';
  face(g, [P(x, y, 6), P(x1, y, 6), P(x1, y, -6), P(x, y, -6)], 'rgba(255,248,226,.09)');
  // Moss and soot in the back corners.
  for (let i = 0; i < Math.max(2, w / 60); i++) {
    const sx = x + r() * w;
    const [px, py] = P(sx, y, DZ - 3);
    g.fillStyle = r() < 0.5 ? 'rgba(70,82,64,.35)' : 'rgba(20,22,24,.3)';
    g.beginPath();
    g.ellipse(px, py, 6 + r() * 12, 1.6, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  // The front: lit lip, the cornice, its undercut.
  const lip = 4;
  face(g, [fl, fr, [fr[0], fr[1] + lip], [fl[0], fl[1] + lip]], STONE[5]);
  face(g, [[fl[0], fl[1] + lip], [fr[0], fr[1] + lip], [fr[0], fr[1] + deep * sOf(-DZ)], [fl[0], fl[1] + deep * sOf(-DZ)]], o.front ?? STONE[2]);
  const fy = fl[1];
  const fx0 = fl[0];
  const fx1 = fr[0];
  // Moulding bands.
  g.fillStyle = STONE[3];
  g.fillRect(fx0, fy + lip + 2, fx1 - fx0, 2);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(fx0, fy + lip + 4, fx1 - fx0, 3);
  if (deep > 22) {
    // A corbel table: a row of little arches under the eave.
    g.fillStyle = STONE[1];
    for (let ax = fx0 + 6; ax < fx1 - 10; ax += 16) {
      g.beginPath();
      g.arc(ax + 6, fy + lip + 14, 5, Math.PI, 0);
      g.lineTo(ax + 11, fy + lip + 20);
      g.lineTo(ax + 1, fy + lip + 20);
      g.closePath();
      g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(fx0, fy + lip + 20, fx1 - fx0, 4);
  }
  // Shade under the lip on whatever is below.
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(fx0, fy + deep * sOf(-DZ), fx1 - fx0, 5);
}

// A pinnacle: a square stone shaft with a gabled cap and a little spire, standing from `top` down to `foot`.
function pinnacle(g, x, top, foot, w, z, r, spire = 46) {
  const s = sOf(z);
  const X = (u) => VX + (u - VX) * s;
  const Y = (v) => VY + (v - VY) * s;
  g.fillStyle = STONE[2];
  g.fillRect(X(x - w / 2), Y(top), w * s, (foot - top) * s);
  g.fillStyle = STONE[3];
  g.fillRect(X(x - w / 2), Y(top), 3 * s, (foot - top) * s);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(X(x + w / 2 - 4), Y(top), 4 * s, (foot - top) * s);
  // Courses.
  g.fillStyle = 'rgba(0,0,0,.22)';
  for (let v = top + 14 + r() * 8; v < foot; v += 18 + r() * 6) g.fillRect(X(x - w / 2), Y(v), w * s, 1.2);
  // Cap and spire with crockets.
  g.fillStyle = STONE[3];
  g.beginPath();
  g.moveTo(X(x - w / 2 - 3), Y(top));
  g.lineTo(X(x), Y(top - 16));
  g.lineTo(X(x + w / 2 + 3), Y(top));
  g.fill();
  g.fillStyle = STONE[2];
  g.beginPath();
  g.moveTo(X(x - 5), Y(top - 10));
  g.lineTo(X(x), Y(top - 10 - spire));
  g.lineTo(X(x + 5), Y(top - 10));
  g.fill();
  g.fillStyle = STONE[3];
  for (let v = top - 18; v > top - 6 - spire; v -= 10) {
    const u = (top - 10 - v) / spire;
    g.fillRect(X(x - 5 * (1 - u) - 3), Y(v), 3, 2);
    g.fillRect(X(x + 5 * (1 - u)), Y(v), 3, 2);
  }
  g.fillStyle = CREAM;
  g.beginPath();
  g.arc(X(x), Y(top - 12 - spire), 2, 0, TAU);
  g.fill();
}

// A gargoyle's head under the outer end of its ledge, mouth open toward the arena's side (moth dust pours from it before a gust).
export const GARGOYLE_MOUTHS = [
  [146, 362],
  [814, 362],
];
function gargoyle(g, x, y, dir) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  // Neck out of the stone, a heavy brow, horns, the open jaw.
  g.fillStyle = STONE[2];
  g.beginPath();
  g.moveTo(18, -6);
  g.quadraticCurveTo(4, -12, -10, -8);
  g.quadraticCurveTo(-20, -6, -24, 2);
  g.lineTo(-30, 4);
  g.lineTo(-24, 8);
  g.quadraticCurveTo(-14, 6, -10, 12);
  g.quadraticCurveTo(-2, 20, 18, 16);
  g.closePath();
  g.fill();
  g.fillStyle = STONE[3];
  g.beginPath();
  g.moveTo(-6, -10);
  g.quadraticCurveTo(-2, -22, 6, -24);
  g.quadraticCurveTo(2, -16, 2, -9);
  g.fill();
  g.fillStyle = INKY;
  g.beginPath();
  g.moveTo(-28, 5);
  g.lineTo(-16, 3);
  g.lineTo(-18, 10);
  g.closePath();
  g.fill();
  // A cold eye, and the lit brow.
  g.fillStyle = 'rgba(233,220,192,.5)';
  g.beginPath();
  g.arc(-12, -3, 1.6, 0, TAU);
  g.fill();
  g.strokeStyle = STONE[4];
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-22, 0);
  g.quadraticCurveTo(-12, -9, 4, -8);
  g.stroke();
  // Wings folded down its back.
  g.fillStyle = STONE[1];
  g.beginPath();
  g.moveTo(6, -4);
  g.lineTo(20, -18);
  g.lineTo(16, 6);
  g.closePath();
  g.fill();
  g.restore();
}

// The facade behind the play floors: the gable, two pinnacles, the lancets over the sills, the rose window under the hood stone.
function facade(g, r) {
  const z = 70;
  const s = sOf(z);
  const X = (u) => VX + (u - VX) * s;
  const Y = (v) => VY + (v - VY) * s;
  const L = 226;
  const R = 734;
  // The wall and its gable.
  g.fillStyle = STONE[1];
  g.beginPath();
  g.moveTo(X(L), Y(700));
  g.lineTo(X(L), Y(40));
  g.lineTo(X(480), Y(-120));
  g.lineTo(X(R), Y(40));
  g.lineTo(X(R), Y(700));
  g.closePath();
  g.fill();
  // Courses of stone, wider low down.
  g.strokeStyle = 'rgba(0,0,0,.18)';
  g.lineWidth = 1;
  for (let v = -100; v < 700; v += 16) {
    g.beginPath();
    g.moveTo(X(L), Y(v));
    g.lineTo(X(R), Y(v));
    g.stroke();
    const off = (v / 16) % 2 ? 0 : 20;
    for (let u = L + off; u < R; u += 40) {
      g.beginPath();
      g.moveTo(X(u), Y(v));
      g.lineTo(X(u), Y(v + 16));
      g.stroke();
    }
  }
  // Keep the courses off the sky over the gable.
  g.save();
  g.globalCompositeOperation = 'destination-out';
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(X(480), Y(-121));
    g.lineTo(X(480 + side * 260), Y(-121));
    g.lineTo(X(480 + side * 260), Y(41));
    g.closePath();
    g.fill();
  }
  g.restore();
  // The gable's coping, lit.
  g.strokeStyle = STONE[4];
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(X(L - 6), Y(44));
  g.lineTo(X(480), Y(-124));
  g.lineTo(X(R + 6), Y(44));
  g.stroke();
  // A little statue niche at the gable's top: the cathedral's own Lady of the Lamp, her lamp dark.
  g.fillStyle = INKY;
  g.beginPath();
  g.moveTo(X(466), Y(-10));
  g.lineTo(X(466), Y(-50));
  g.quadraticCurveTo(X(480), Y(-70), X(494), Y(-50));
  g.lineTo(X(494), Y(-10));
  g.fill();
  g.fillStyle = STONE[3];
  g.beginPath();
  g.ellipse(X(480), Y(-44), 4, 5, 0, 0, TAU);
  g.fill();
  g.fillRect(X(476), Y(-40), 8, 28);
  // Pinnacles at its corners.
  pinnacle(g, L - 2, -10, 700, 26, z, r, 70);
  pinnacle(g, R + 2, -10, 700, 26, z, r, 70);
  // The lancets over the sills: tall, pointed, dark glass with lead lines, a dim warm light deep inside.
  for (const cx of [340, 620]) {
    const top = 120;
    const bot = 262;
    g.fillStyle = STONE[3];
    g.beginPath();
    g.moveTo(X(cx - 40), Y(bot));
    g.lineTo(X(cx - 40), Y(top + 30));
    g.quadraticCurveTo(X(cx - 40), Y(top - 8), X(cx), Y(top - 22));
    g.quadraticCurveTo(X(cx + 40), Y(top - 8), X(cx + 40), Y(top + 30));
    g.lineTo(X(cx + 40), Y(bot));
    g.fill();
    g.fillStyle = '#151a1e';
    g.beginPath();
    g.moveTo(X(cx - 32), Y(bot));
    g.lineTo(X(cx - 32), Y(top + 30));
    g.quadraticCurveTo(X(cx - 32), Y(top - 2), X(cx), Y(top - 14));
    g.quadraticCurveTo(X(cx + 32), Y(top - 2), X(cx + 32), Y(top + 30));
    g.lineTo(X(cx + 32), Y(bot));
    g.fill();
    // Dull panes, cream and amber, no colour that glows.
    for (let v = top; v < bot - 6; v += 14) {
      for (const u of [-24, -8, 8]) {
        g.fillStyle = r() < 0.5 ? 'rgba(160,140,104,.28)' : 'rgba(110,102,88,.25)';
        g.fillRect(X(cx + u), Y(v), 15 * s, 12 * s);
      }
    }
    g.fillStyle = STONE[3];
    g.fillRect(X(cx - 1.5), Y(top - 12), 3 * s, (bot - top + 12) * s);
  }
}

// The rose window: tracery round its middle, twelve petals, a ring of quatrefoils, dark glass lit from behind by her.
function roseWindow(g) {
  const z = 60;
  const s = sOf(z);
  const [cx, cy] = [VX + (ROSE.x - VX) * s, VY + (ROSE.y - VY) * s];
  const R = 112 * s;
  // The deep stone ring, then the glass.
  g.fillStyle = STONE[3];
  g.beginPath();
  g.arc(cx, cy, R + 12, 0, TAU);
  g.fill();
  g.fillStyle = STONE[0];
  g.beginPath();
  g.arc(cx, cy, R + 4, 0, TAU);
  g.fill();
  g.fillStyle = '#1a1d1f';
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  // Glass: warm cream panes, brighter to the middle, where her lamp is behind it.
  for (let ring = 0; ring < 3; ring++) {
    const r0 = (R * ring) / 3;
    const r1 = (R * (ring + 1)) / 3;
    for (let k = 0; k < 12 * (ring + 1); k++) {
      const a0 = (k / (12 * (ring + 1))) * TAU;
      const a1 = ((k + 1) / (12 * (ring + 1))) * TAU;
      const warm = 0.42 - ring * 0.1 + ((k * 7) % 5) * 0.025;
      g.fillStyle = `rgba(${k % 3 ? '214,190,138' : '178,158,120'},${warm.toFixed(3)})`;
      g.beginPath();
      g.arc(cx, cy, r1 - 1.2, a0 + 0.02, a1 - 0.02);
      g.arc(cx, cy, r0 + 1.2, a1 - 0.02, a0 + 0.02, true);
      g.closePath();
      g.fill();
    }
  }
  // Tracery: twelve spokes, petal arcs, the hub.
  g.strokeStyle = STONE[4];
  g.lineCap = 'round';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU - Math.PI / 2;
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * R * 0.18, cy + Math.sin(a) * R * 0.18);
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.stroke();
    const b = a + TAU / 24;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx + Math.cos(b) * R * 0.66, cy + Math.sin(b) * R * 0.66, R * 0.2, 0, TAU);
    g.stroke();
  }
  g.lineWidth = 2.4;
  for (const k of [0.33, 1]) {
    g.beginPath();
    g.arc(cx, cy, R * k, 0, TAU);
    g.stroke();
  }
  g.fillStyle = STONE[4];
  g.beginPath();
  g.arc(cx, cy, R * 0.12, 0, TAU);
  g.fill();
  // Her light behind it.
  light(g, LIGHT, cx, cy, R * 1.25, 0.22);
  g.lineCap = 'butt';
}

// The nave roofs behind the eaves: lead, ribbed, rising toward the facade; under each eave the clerestory wall down out of sight.
function nave(g, pl, r, left) {
  const { x, y, w } = pl;
  const x1 = x + w;
  // The roof's far slope over the eave, seen at a grazing angle.
  const b0 = P(x, y, DZ);
  const b1 = P(x1, y, DZ);
  const t0 = P(x, y - 46, DZ + 120);
  const t1 = P(x1, y - 46, DZ + 120);
  face(g, [t0, t1, b1, b0], LEAD[1]);
  g.strokeStyle = LEAD[3];
  g.lineWidth = 1;
  for (let u = x + 14; u < x1; u += 22) {
    const a = P(u, y, DZ);
    const b = P(u, y - 46, DZ + 120);
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
  }
  g.fillStyle = 'rgba(233,220,192,.06)';
  face(g, [t0, t1, P(x1, y - 40, DZ + 100), P(x, y - 40, DZ + 100)], 'rgba(233,220,192,.07)');
  // The clerestory under the eave: wall, buttresses, tall dark windows.
  const f0 = P(x, y + 26, -DZ);
  const f1 = P(x1, y + 26, -DZ);
  g.fillStyle = STONE[1];
  g.fillRect(f0[0], f0[1], f1[0] - f0[0], 480);
  for (let u = x + 30; u < x1 - 20; u += 70) {
    const [wx, wy] = P(u, y + 60, -DZ);
    g.fillStyle = INKY;
    g.beginPath();
    g.moveTo(wx, wy + 90);
    g.lineTo(wx, wy + 14);
    g.quadraticCurveTo(wx + 12, wy - 6, wx + 24, wy + 14);
    g.lineTo(wx + 24, wy + 90);
    g.fill();
    g.fillStyle = 'rgba(160,140,104,.16)';
    g.fillRect(wx + 3, wy + 18, 8, 70);
    g.fillRect(wx + 13, wy + 18, 8, 70);
    // A buttress beside it.
    g.fillStyle = STONE[2];
    g.fillRect(wx + 40, wy - 10, 14, 200);
    g.fillStyle = STONE[3];
    g.fillRect(wx + 40, wy - 10, 3, 200);
  }
  // The outer corner: a tower's edge into the gap, lit by the moon on the right side.
  const ex = left ? f0[0] : f1[0] - 18;
  g.fillStyle = left ? STONE[2] : STONE[3];
  g.fillRect(ex, f0[1] - 4, 18, 480);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(ex + (left ? 14 : 0), f0[1] - 4, 4, 480);
  // Long shade down the wall from the cornice.
  g.fillStyle = 'rgba(0,0,0,.2)';
  g.fillRect(f0[0], f0[1], f1[0] - f0[0], 10);
}

// The crossing well between the eaves: its walls going down into the dark, the chapel candle at the foot.
function well(g) {
  const a = P(DROP.x, 420, -DZ);
  const b = P(DROP.x + DROP.w, 420, -DZ);
  g.fillStyle = '#0b0e10';
  g.fillRect(a[0], a[1] + 20, b[0] - a[0], 400);
  // Its far wall, faintly lit from below.
  g.fillStyle = 'rgba(243,223,162,.05)';
  g.fillRect(a[0] + 10, a[1] + 60, b[0] - a[0] - 20, 300);
  // A small altar, and the candle on it (its flame is live).
  const [cx, cy] = P(CANDLE.x, CANDLE.y, 30);
  g.fillStyle = STONE[2];
  g.fillRect(cx - 26, cy, 52, 40);
  g.fillStyle = STONE[3];
  g.fillRect(cx - 30, cy - 3, 60, 5);
  g.fillStyle = CREAM;
  g.fillRect(cx - 3, cy - 18, 6, 18);
  g.fillStyle = 'rgba(233,220,192,.55)';
  g.fillRect(cx - 3, cy - 18, 2, 18);
}

// The bake: the cathedral over transparency (the sky and city are drawn live behind it).
export function bakeRoseWindow(g, view, left, top, wide, tall) {
  const r = seeded(7714);
  const pl = plats();
  const [eaveL, eaveR, gargL, gargR, sillL, sillR, hood] = pl;
  facade(g, r);
  roseWindow(g);
  well(g);
  nave(g, eaveL, r, true);
  nave(g, eaveR, r, false);
  // The pinnacles under the gargoyle ledges, standing on the eaves (a short spire behind each, at the back of its floor).
  for (const gl of [gargL, gargR]) {
    const cx = gl.x + gl.w / 2;
    pinnacle(g, cx, gl.y - 2, eaveL.y, 44, 8, r, 0);
    pinnacle(g, cx, gl.y - 62, gl.y, 16, DZ + 6, r, 34);
  }
  // Corbels under the sills and the hood stone, into the wall.
  for (const sl of [sillL, sillR, hood]) {
    for (const u of [sl.x + 14, sl.x + sl.w - 26]) {
      const [cx, cy] = P(u, sl.y + 14, -DZ + 6);
      g.fillStyle = STONE[2];
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + 12, cy);
      g.lineTo(cx + 12, cy + 22);
      g.quadraticCurveTo(cx + 6, cy + 10, cx, cy + 4);
      g.closePath();
      g.fill();
    }
  }
  // Higher floors behind lower ones.
  for (const l of [hood, sillL, sillR]) ledge(g, l, 14, r, { flag: 22 });
  for (const l of [gargL, gargR]) ledge(g, l, 16, r, { flag: 22 });
  gargoyle(g, GARGOYLE_MOUTHS[0][0] + 10, GARGOYLE_MOUTHS[0][1] - 2, 1);
  gargoyle(g, GARGOYLE_MOUTHS[1][0] - 10, GARGOYLE_MOUTHS[1][1] - 2, -1);
  ledge(g, eaveL, 30, r, { flag: 30 });
  ledge(g, eaveR, 30, r, { flag: 30 });
  // The lanterns' iron brackets, baked; the lanterns themselves are live.
  for (const l of LANTERNS) {
    const [bx, by] = P(l.x, l.y, DZ - 6);
    g.fillStyle = '#1a1c1e';
    g.fillRect(bx - 1.5, by - 4, 3, 4);
    g.fillRect(bx - 7, by - 1, 14, 2);
  }
  // Her light from the window over the stone near it, and the moon's cool rim on the right, then a vignette into the dark below.
  light(g, LIGHT, VX, 300, 330, 0.08, 260);
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, 380, top + tall, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,.75)']]);
  g.fillRect(left, 380, wide, top + tall - 380);
  g.restore();
}
bakeRoseWindow.clear = true;

// ---------- Live, over the bake and under the fighters ----------
const BEAM_H = 7;
// A lantern: an iron cage with a pointed cap; lit, a cream flame and her glow; cracked, flickering; out, dark glass and a wisp of smoke.
function lanternAt(g, l, hp, now, i) {
  const x = l.x;
  const y = l.y - LANTERN_UP;
  const lit = hp > 0;
  const fl = lit ? (hp < 3 ? 0.55 + 0.45 * Math.abs(Math.sin(now / (hp === 1 ? 45 : 90) + i)) : 0.9 + 0.1 * Math.sin(now / 200 + i)) : 0;
  if (lit) glow(g, LIGHT, x, y, 46, 0.5 * fl);
  // The cage.
  g.fillStyle = '#16181a';
  g.fillRect(x - 8, y - 12, 16, 3);
  g.fillRect(x - 8, y + 10, 16, 3);
  g.beginPath();
  g.moveTo(x - 9, y - 12);
  g.lineTo(x, y - 22);
  g.lineTo(x + 9, y - 12);
  g.fill();
  g.fillRect(x - 2, y - 26, 4, 4);
  g.fillStyle = lit ? `rgba(243,223,162,${(0.45 + 0.4 * fl).toFixed(3)})` : 'rgba(40,46,50,.85)';
  g.fillRect(x - 6, y - 9, 12, 19);
  if (lit) {
    g.fillStyle = `rgba(255,248,226,${fl.toFixed(3)})`;
    g.beginPath();
    g.moveTo(x, y - 6 - 2 * fl);
    g.quadraticCurveTo(x + 3, y + 1, x, y + 4);
    g.quadraticCurveTo(x - 3, y + 1, x, y - 6 - 2 * fl);
    g.fill();
  }
  g.fillStyle = '#16181a';
  g.fillRect(x - 7, y - 10, 2, 21);
  g.fillRect(x + 5, y - 10, 2, 21);
  g.fillRect(x - 1, y - 10, 2, 21);
  // Cracks, one per shot taken.
  g.strokeStyle = lit ? 'rgba(255,248,226,.9)' : 'rgba(140,146,148,.7)';
  g.lineWidth = 0.8;
  const cracks = 3 - Math.max(0, hp);
  for (let c = 0; c < cracks; c++) {
    g.beginPath();
    g.moveTo(x - 5 + c * 4, y - 8);
    g.lineTo(x - 2 + c * 3, y - 1);
    g.lineTo(x - 4 + c * 4, y + 8);
    g.stroke();
  }
  if (!lit) {
    for (let k = 0; k < 3; k++) {
      const a = ((now / 2600 + k / 3) % 1 + 1) % 1;
      glow(g, '120,118,112', x + Math.sin(now / 700 + k) * 4 + a * 6, y - 26 - a * 50, 5 + a * 10, (1 - a) * 0.3);
    }
  }
  // Its pips: one per shot left.
  for (let k = 0; k < 3; k++) {
    g.fillStyle = k < hp ? GOLD : 'rgba(141,133,119,.5)';
    g.fillRect(x - 7 + k * 5, y + 16, 4, 2);
  }
}
// A light bridge or spoke: lit glass, a cream top and a thin bright edge. st 0 the warning outline, 1 solid, 2 flickering out.
// `a` steps into that state, `of` its length; trap: hairline cracks from the moment it's solid, so a careful eye can read it.
function beam(g, i, st, a, trap, of, now) {
  const pl = lightFloor(i);
  const spoke = i >= BRIDGES.length;
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const fl = P(x0, y, -DZ * 0.6);
  const fr = P(x1, y, -DZ * 0.6);
  const bl = P(x0, y, DZ * 0.6);
  const br = P(x1, y, DZ * 0.6);
  if (st === 0) {
    const u = clamp01(a / Math.max(1, of));
    g.strokeStyle = `rgba(243,223,162,${(0.25 + 0.55 * u * (0.6 + 0.4 * Math.sin(now / 60))).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(bl[0], bl[1]);
    g.lineTo(br[0], br[1]);
    g.lineTo(fr[0], fr[1]);
    g.lineTo(fl[0], fl[1]);
    g.closePath();
    g.stroke();
    g.setLineDash([]);
    return;
  }
  let k = 1;
  if (st === 2) k = 0.35 + 0.65 * (Math.sin(now / 28) > 0 ? 1 : 0.15) * (1 - a / Math.max(1, of));
  // Spokes burning down: flicker faster near their end.
  glow(g, LIGHT, (x0 + x1) / 2, y, (x1 - x0) * 0.7, 0.32 * k, 26);
  face(g, [bl, br, fr, fl], `rgba(243,223,162,${(0.55 * k).toFixed(3)})`);
  face(g, [fl, fr, [fr[0], fr[1] + BEAM_H], [fl[0], fl[1] + BEAM_H]], `rgba(233,220,192,${(0.35 * k).toFixed(3)})`);
  g.fillStyle = `rgba(255,250,236,${(0.9 * k).toFixed(3)})`;
  g.fillRect(fl[0], fl[1] - 0.6, fr[0] - fl[0], 1.4);
  // Light motes rising off it.
  for (let m = 0; m < (spoke ? 2 : 4); m++) {
    const u = ((now / 1400 + m * 0.27 + i * 0.13) % 1 + 1) % 1;
    g.fillStyle = `rgba(255,248,226,${((1 - u) * 0.7 * k).toFixed(3)})`;
    g.fillRect(x0 + ((m * 53 + i * 31) % pl.w), y - 3 - u * 22, 1.5, 1.5);
  }
  if (trap) {
    g.strokeStyle = `rgba(40,36,30,${(0.7 * k).toFixed(3)})`;
    g.lineWidth = 0.9;
    for (const u of [0.25, 0.55, 0.8]) {
      const cx = x0 + pl.w * u;
      g.beginPath();
      g.moveTo(cx - 6, fl[1] - 3);
      g.lineTo(cx + 1, fl[1] + 1);
      g.lineTo(cx - 3, fl[1] + 5);
      g.stroke();
    }
  }
}

// After the bake, under everyone: the night's dark over the stone (and the eclipse's faint ledge outlines), the chapel candle, the
// lanterns, the bridges and spokes, the moth dust from the gargoyles before a gust.
export function drawRoseLive(g, view, now, c) {
  const vq = c?.vq;
  const life = lifeOf(vq);
  const night = NIGHT[life - 1];
  if (night > 0) {
    g.fillStyle = `rgba(5,7,9,${night.toFixed(3)})`;
    g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
  }
  if (life === 5) {
    // The eclipse: the ledges kept as faint cream lines so you can still read where to stand.
    g.strokeStyle = `rgba(233,220,192,${(0.42 + 0.08 * Math.sin(now / 600)).toFixed(3)})`;
    g.lineWidth = 1.3;
    for (const pl of plats()) {
      const a = P(pl.x, pl.y, -DZ);
      const b = P(pl.x + pl.w, pl.y, -DZ);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
  }
  // The chapel candle at the foot of the well; it goes out as she reaches it in her last fall.
  const out = c?.ph === 'done' || (c?.ph === 'fall' && c.t >= FALL_SCENE * 0.85);
  if (!out) {
    const [cx, cy] = P(CANDLE.x, CANDLE.y - 18, 30);
    const k = 0.85 + 0.15 * Math.sin(now / 160) * Math.sin(now / 71);
    glow(g, LIGHT, cx, cy, 70, 0.3 * k);
    g.fillStyle = `rgba(255,248,226,${k.toFixed(3)})`;
    g.beginPath();
    g.ellipse(cx, cy - 3, 2.6, 6 * k, 0, 0, TAU);
    g.fill();
  }
  if (!vq) {
    // Before the room's first word (the page building): the lanterns lit.
    LANTERNS.forEach((l, i) => lanternAt(g, l, 3, now, i));
    return;
  }
  vq.la?.forEach((hp, i) => lanternAt(g, LANTERNS[i], hp, now, i));
  if (vq.mp) beam(g, 0, 1, 0, 0, 1, now);
  for (const [i, st, a, trap, of] of vq.br ?? []) beam(g, i, st, a, trap, of, now);
  // Moth dust pouring from both gargoyles' mouths while a gust is coming.
  if (vq.gu && vq.gu[0] === 0) {
    const u = clamp01(vq.gu[1] / Math.max(1, vq.gu[2]));
    for (const [mx, my] of GARGOYLE_MOUTHS) {
      const dir = mx < 480 ? -1 : 1;
      for (let k = 0; k < 14; k++) {
        const a = ((now / 900 + k / 14) % 1 + 1) % 1;
        const px = mx + dir * a * 40 + Math.sin(now / 200 + k) * 3;
        const py = my + a * 30 + Math.cos(now / 260 + k * 2) * 4;
        g.fillStyle = `rgba(214,204,182,${((1 - a) * 0.8 * u).toFixed(3)})`;
        g.fillRect(px, py, 2, 1.5);
      }
    }
  }
}

// ---------- Over everyone ----------
let vigC = null;
function vignette() {
  if (vigC) return vigC;
  const c = canvas(256, 144);
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 72, 40, 128, 72, 150);
  rg.addColorStop(0, 'rgba(0,0,0,0)');
  rg.addColorStop(1, 'rgba(0,0,0,.7)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 256, 144);
  return (vigC = c);
}
let barC = null;
let barKey = '';
// Her name, the life she's on, and her health, at the top of the arena.
function healthBar(g, view, vq) {
  const life = lifeOf(vq);
  const key = `${life}`;
  if (key !== barKey) {
    barKey = key;
    barC = canvas(360, 22);
    const bg = barC.getContext('2d');
    bg.font = '800 13px Sora, sans-serif';
    bg.textAlign = 'center';
    bg.fillStyle = CREAM;
    bg.fillText(`VESPER · ${LIFE_NAMES[life - 1].toUpperCase()}`, 180, 15);
  }
  const cx = view.l + view.w / 2;
  const y = view.t + 16;
  g.drawImage(barC, cx - 180, y - 2);
  const w = 260;
  g.fillStyle = 'rgba(13,16,19,.8)';
  g.fillRect(cx - w / 2 - 2, y + 22, w + 4, 8);
  g.fillStyle = GOLD;
  g.fillRect(cx - w / 2, y + 24, w * clamp01(vq.hp ?? 1), 4);
  // Her lives left, as five small marks.
  for (let k = 0; k < 5; k++) {
    g.fillStyle = k >= life - 1 ? CREAM : 'rgba(141,133,119,.45)';
    g.fillRect(cx - 22 + k * 10, y + 34, 6, 3);
  }
  // A shield mark while any lantern burns: she takes a quarter.
  if (vq.la?.some((hp) => hp > 0) && vq.md === 'fly') {
    g.strokeStyle = 'rgba(243,223,162,.8)';
    g.lineWidth = 1.2;
    g.strokeRect(cx - w / 2 - 4, y + 20, w + 8, 12);
  }
}
// A small cream moth, wings beating.
export function moth(g, x, y, now, k = 1, s = 1) {
  const beat = Math.abs(Math.sin(now / 45 + x * 0.1));
  glow(g, LIGHT, x, y, 14 * s, 0.35 * k);
  g.fillStyle = `rgba(233,220,192,${(0.95 * k).toFixed(3)})`;
  for (const dir of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + dir * 4 * s * beat, y - 1, 4.5 * s * (0.3 + 0.7 * beat), 3.2 * s, dir * 0.5, 0, TAU);
    g.fill();
  }
  g.fillStyle = `rgba(42,51,55,${k.toFixed(3)})`;
  g.fillRect(x - 0.8, y - 3, 1.6, 6);
}

export function drawRoseOver(g, view, now, c) {
  const vq = c?.vq;
  if (!vq) return;
  if (c.ph === 'fall' && c.vf) drawVesperDeath(g, c.vf, clamp01(c.t / FALL_SCENE), now);
  // The gust: a pale band of dust and wind sweeping out from her along your row, both ways.
  if (vq.gu && vq.gu[0] === 1) {
    const [, a, , row, gx] = vq.gu;
    const reach = (a / GUST_CROSS) * GUST_REACH;
    const fade = 1 - clamp01((a - GUST_CROSS * 0.7) / (GUST_CROSS * 0.3));
    for (const dir of [-1, 1]) {
      const x0 = gx;
      const x1 = gx + dir * reach;
      g.fillStyle = `rgba(214,204,182,${(0.14 * fade).toFixed(3)})`;
      g.fillRect(Math.min(x0, x1), row - GUST_TALL, Math.abs(x1 - x0), GUST_TALL);
      // Its front: streaks.
      for (let k = 0; k < 9; k++) {
        const fx = x1 - dir * ((k * 23) % 60);
        const fy = row - 6 - ((k * 17) % (GUST_TALL - 8));
        g.fillStyle = `rgba(233,220,192,${((0.6 - k * 0.05) * fade).toFixed(3)})`;
        g.fillRect(Math.min(fx, fx - dir * 26), fy, 26, 1.4);
      }
    }
  }
  // The lure: thin lines of her light drawn in toward her.
  if (vq.lu) {
    const [st, a, warn] = vq.lu;
    const me = vq.me;
    const k = st === 0 ? clamp01(a / Math.max(1, warn)) * 0.5 : 1;
    if (me) {
      for (let n = 0; n < 5; n++) {
        const u = ((now / 600 + n / 5) % 1 + 1) % 1;
        const x = me.x + (vq.x - me.x) * u;
        const y = me.y - 18 + (vq.y - 44 - (me.y - 18)) * u;
        g.fillStyle = `rgba(243,223,162,${(k * (1 - u) * 0.8).toFixed(3)})`;
        g.beginPath();
        g.arc(x, y, 2.2, 0, TAU);
        g.fill();
      }
    }
  }
  // Candle fall's column over the drop, then the burst.
  if (vq.cw) {
    const [ph, a] = vq.cw;
    const x = DROP.x;
    const w = DROP.w;
    if (ph === 0) {
      const k = (0.25 + 0.35 * clamp01(a / 30)) * (0.75 + 0.25 * Math.sin(now / 50));
      g.fillStyle = `rgba(243,223,162,${(k * 0.5).toFixed(3)})`;
      g.fillRect(x, view.t - 40, w, view.h + 80);
      g.strokeStyle = `rgba(255,248,226,${k.toFixed(3)})`;
      g.lineWidth = 2;
      g.strokeRect(x, view.t - 40, w, view.h + 80);
    } else {
      const k = 1 - clamp01(a / 15);
      g.fillStyle = `rgba(255,248,226,${(0.8 * k).toFixed(3)})`;
      g.fillRect(x - 20 * (1 - k), view.t - 40, w + 40 * (1 - k), view.h + 80);
    }
  }
  for (const [x, y, a] of vq.mo ?? []) moth(g, x, y, now + a * 10);
  // Ash and the odd moth drifting through the night.
  for (let i = 0; i < 16; i++) {
    const u = ((now / 11000 + i * 0.173) % 1 + 1) % 1;
    const x = view.l + ((i * 197.3) % view.w) + Math.sin(now / 1100 + i) * 30;
    const y = view.t + u * (view.h + 30) - 15;
    g.fillStyle = `rgba(214,204,182,${(0.35 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.fillRect(x, y, 1.6, 1.6);
  }
  g.globalAlpha = 0.55 + NIGHT[lifeOf(vq) - 1] * 0.5;
  g.drawImage(vignette(), view.l, view.t, view.w, view.h);
  g.globalAlpha = 1;
  if (vq.md !== 'dead') healthBar(g, view, vq);
}

// The event card's picture (trail.js's lobby): the rose window at dusk with her shape in front of it. On a 2D canvas of any size.
export function paintEventCard(c, now = 0) {
  const g = c.getContext('2d');
  const w = c.width;
  const h = c.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = vgrad(g, 0, h, [[0, SKIES[0][0]], [0.6, SKIES[0][1]], [1, SKIES[0][2]]]);
  g.fillRect(0, 0, w, h);
  const s = h / 140;
  const cx = w * 0.72;
  const cy = h * 0.55;
  // The window.
  g.fillStyle = STONE[1];
  g.beginPath();
  g.arc(cx, cy, 64 * s, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(214,190,138,.45)';
  g.beginPath();
  g.arc(cx, cy, 54 * s, 0, TAU);
  g.fill();
  g.strokeStyle = STONE[4];
  g.lineWidth = 2 * s;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * 54 * s, cy + Math.sin(a) * 54 * s);
    g.stroke();
  }
  glow(g, LIGHT, cx, cy, 80 * s, 0.4);
  // Her outline: wings wide, a long gown.
  g.fillStyle = '#1b2023';
  g.beginPath();
  g.moveTo(cx, cy - 26 * s);
  g.quadraticCurveTo(cx - 60 * s, cy - 50 * s, cx - 70 * s, cy - 6 * s);
  g.quadraticCurveTo(cx - 40 * s, cy + 4 * s, cx - 8 * s, cy + 10 * s);
  g.lineTo(cx - 14 * s, cy + 50 * s);
  g.lineTo(cx + 14 * s, cy + 50 * s);
  g.lineTo(cx + 8 * s, cy + 10 * s);
  g.quadraticCurveTo(cx + 40 * s, cy + 4 * s, cx + 70 * s, cy - 6 * s);
  g.quadraticCurveTo(cx + 60 * s, cy - 50 * s, cx, cy - 26 * s);
  g.fill();
  g.fillStyle = CREAM;
  for (const dx of [-3, 3]) g.fillRect(cx + dx * s - 1, cy - 20 * s, 2 * s, 1.5 * s);
  for (let i = 0; i < 6; i++) moth(g, w * (0.1 + i * 0.1), h * (0.3 + ((i * 37) % 50) / 100), now + i * 300, 0.8, s * 0.8);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(0, h * 0.86, w, h * 0.14);
}
