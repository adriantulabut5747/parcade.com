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
import { drawGrain, drawVignette } from './filmfx.js';
import { LANTERN_UP, MAPS, ROSE_WINDOW } from './sim.js';
import { DZ, pr, sOf } from './depth.js';
import { drawVesperDeath, drawVesperStill } from './vesperart.js';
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
// The sky by life: top, middle, horizon. Dec 15 (matched to the Workbench, the user's pick): a navy night from the first life, the
// dusk only a low warm band at the horizon; twilight slate, nightfall and midnight navy to black, eclipse near black.
const SKIES = [
  ['#111a29', '#26314a', '#6a5648'],
  ['#0e1624', '#1e283b', '#3e3d46'],
  ['#0a101a', '#152031', '#25313f'],
  ['#070b11', '#0e151e', '#19212b'],
  ['#040506', '#08090c', '#101316'],
];
// How dark the night lies over the stone, by life (eclipse leaves the ledges as faint cream outlines).
const NIGHT = [0, 0.1, 0.22, 0.32, 0.55];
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

// Cloud banks (Dec 15, the Workbench's night sky): soft navy heaps, their tops caught by the moon, drawn once.
const CLOUD_X = -360;
const CLOUD_Y = 250;
let cloudC = null;
function cloudSprite() {
  if (cloudC) return cloudC;
  const c = canvas(1700, 260);
  const g = c.getContext('2d');
  const r = seeded(6203);
  // Three rows, the far one highest and palest; each a run of overlapping round heaps over a flat foot.
  const rows = [
    { y: 120, h: [26, 52], body: '#2a3450', top: '#4a5674', a: 0.6 },
    { y: 165, h: [30, 64], body: '#212a40', top: '#414d6a', a: 0.85 },
    { y: 215, h: [34, 70], body: '#192134', top: '#36425e', a: 1 },
  ];
  for (const row of rows) {
    g.globalAlpha = row.a;
    let x = -40 + r() * 60;
    while (x < 1740) {
      const w = 70 + r() * 150;
      const h = row.h[0] + r() * (row.h[1] - row.h[0]);
      // The heap, then its lit crown: the same heap shifted down and clipped to it, so the light is a crescent along its top.
      g.fillStyle = row.top;
      g.beginPath();
      g.ellipse(x + w / 2, row.y, w / 2, h, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = row.body;
      g.beginPath();
      g.ellipse(x + w / 2 - w * 0.06, row.y + h * 0.16, w / 2 * 0.98, h * 0.9, 0, Math.PI, 0);
      g.fill();
      x += w * (0.45 + r() * 0.3);
    }
    g.fillStyle = row.body;
    g.fillRect(0, row.y - 1, 1700, 260 - row.y + 1);
  }
  g.globalAlpha = 1;
  return (cloudC = c);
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
  const shade = [2.3, 1.35, 0.9, 0.45, 0][k];
  glow(g, '220,226,240', MOON.x, MOON.y, 120, 0.16 * clamp01(shade / 1.2) + 0.04);
  g.drawImage(moonSprite(), MOON.x - 48, MOON.y - 48);
  // The earth's shadow, only ever on the moon itself (it used to show as a dark disc in the sky beside it).
  if (shade < 2) {
    g.save();
    g.beginPath();
    g.arc(MOON.x, MOON.y, MOON.r + 0.5, 0, TAU);
    g.clip();
    g.fillStyle = SKIES[k][0];
    g.beginPath();
    g.arc(MOON.x - shade * MOON.r, MOON.y + shade * 4, MOON.r + 1.5, 0, TAU);
    g.fill();
    g.restore();
  }
  if (life === 5) {
    g.strokeStyle = `rgba(233,220,192,${(0.6 + 0.2 * Math.sin(now / 700)).toFixed(3)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(MOON.x, MOON.y, MOON.r + 1, 0, TAU);
    g.stroke();
    glow(g, LIGHT, MOON.x, MOON.y, 60, 0.18);
  }
  // Low banks of cloud along the horizon, the moon's side lit, fading as the night deepens.
  g.globalAlpha = [0.95, 0.85, 0.65, 0.45, 0.2][k];
  g.drawImage(cloudSprite(), CLOUD_X, CLOUD_Y);
  g.globalAlpha = 1;
  g.drawImage(citySprite(), CITY_X, CITY_Y);
  // The city asleep under the night's blue, behind the clouds' foot.
  g.fillStyle = 'rgba(16,22,34,.38)';
  g.fillRect(view.l - 40, CITY_Y - 60, view.w + 80, SKY_BOT - CITY_Y + 60);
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
  // Dec 15 (matched to the Workbench; the house rule: big shapes, then medium, then small, never brick wallpaper): the front is built
  // of a few big pieces. Two stepped buttresses frame it; a string course under the gable ties them; the gable holds a blind arcade
  // and its coping carries crockets up to a cross. The stone between is laid in loose patches of blocks, not one even grid.
  // Loose masonry: short runs of joints, here and there a paler or darker block, thinning out toward the middle.
  for (let v = -96; v < 700; v += 18 + Math.floor(r() * 3) * 2) {
    for (let u = L + 30; u < R - 30; ) {
      const run = 30 + r() * 60;
      if (r() < 0.55) {
        g.fillStyle = `rgba(0,0,0,${(0.08 + r() * 0.1).toFixed(3)})`;
        g.fillRect(X(u), Y(v), run * s, 1);
        for (let k = u + 14 + r() * 20; k < u + run; k += 22 + r() * 22) g.fillRect(X(k), Y(v), 1, 18 * s);
        if (r() < 0.35) {
          g.fillStyle = r() < 0.5 ? 'rgba(255,248,232,.035)' : 'rgba(0,0,0,.07)';
          g.fillRect(X(u + 2), Y(v + 1), Math.min(run - 4, 26) * s, 16 * s);
        }
      }
      u += run + r() * 40;
    }
  }
  // Keep the stone off the sky over the gable.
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
  // The blind arcade across the gable: small pointed arches, dark between thin shafts, shorter toward its sides.
  for (let k = -3; k <= 3; k++) {
    const cx = 480 + k * 44;
    const hgt = 70 - Math.abs(k) * 18;
    if (hgt < 20) continue;
    const bot = 40;
    const top = bot - hgt;
    g.fillStyle = 'rgba(0,0,0,.32)';
    g.beginPath();
    g.moveTo(X(cx - 15), Y(bot));
    g.lineTo(X(cx - 15), Y(top + 12));
    g.quadraticCurveTo(X(cx - 15), Y(top), X(cx), Y(top - 6));
    g.quadraticCurveTo(X(cx + 15), Y(top), X(cx + 15), Y(top + 12));
    g.lineTo(X(cx + 15), Y(bot));
    g.fill();
    // Its lit right edge (the moon's side).
    g.fillStyle = STONE[3];
    g.fillRect(X(cx + 15), Y(top + 10), 2 * s, (bot - top - 10) * s);
  }
  // The string course under the gable: a lit top, the moulding, and a soft shadow beneath; broken by the buttresses.
  g.fillStyle = STONE[3];
  g.fillRect(X(L), Y(40), (R - L) * s, 7 * s);
  g.fillStyle = STONE[4];
  g.fillRect(X(L), Y(40), (R - L) * s, 1.6 * s);
  g.fillStyle = vgrad(g, Y(47), Y(62), [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(X(L), Y(47), (R - L) * s, 15 * s);
  // The buttresses: each a pier stepping in twice, a sloped weathering at each step, lit on its right face, shade on its left.
  for (const [x0, dir] of [[L - 4, 1], [R + 4, -1]]) {
    const steps = [[700, 236, 52], [236, 120, 42], [120, 30, 32]];
    for (const [foot, top, w] of steps) {
      const u0 = dir > 0 ? x0 : x0 - w;
      g.fillStyle = STONE[2];
      g.fillRect(X(u0), Y(top), w * s, (foot - top) * s);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(X(u0), Y(top), 5 * s, (foot - top) * s);
      g.fillStyle = STONE[3];
      g.fillRect(X(u0 + w - 4), Y(top), 4 * s, (foot - top) * s);
      // The weathering: a sloped cap, its top catching the light.
      g.fillStyle = STONE[3];
      g.beginPath();
      g.moveTo(X(u0 - 2), Y(top + 2));
      g.lineTo(X(u0 - 2), Y(top - 4));
      g.lineTo(X(u0 + w + 2), Y(top - 14));
      g.lineTo(X(u0 + w + 2), Y(top + 2));
      g.closePath();
      g.fill();
      g.fillStyle = STONE[4];
      g.beginPath();
      g.moveTo(X(u0 - 2), Y(top - 4));
      g.lineTo(X(u0 + w + 2), Y(top - 14));
      g.lineTo(X(u0 + w + 2), Y(top - 11));
      g.lineTo(X(u0 - 2), Y(top - 1));
      g.closePath();
      g.fill();
      // A few large blocks, not a grid.
      g.fillStyle = 'rgba(0,0,0,.16)';
      for (let v = top + 20 + r() * 10; v < foot - 10; v += 26 + r() * 12) g.fillRect(X(u0 + 5), Y(v), (w - 9) * s, 1);
    }
  }
  // The gable's coping, lit, with crockets climbing it and a cross at the top.
  g.fillStyle = STONE[3];
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(X(480), Y(-128));
    g.lineTo(X(480 + side * 262), Y(36));
    g.lineTo(X(480 + side * 262), Y(46));
    g.lineTo(X(480), Y(-116));
    g.closePath();
    g.fill();
  }
  g.strokeStyle = STONE[4];
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(X(L - 6), Y(36));
  g.lineTo(X(480), Y(-128));
  g.lineTo(X(R + 6), Y(36));
  g.stroke();
  for (let k = 1; k < 9; k++) {
    for (const side of [-1, 1]) {
      const u = k / 9;
      const cx = 480 + side * 262 * u;
      const cy = -128 + 164 * u;
      // A crocket: a small curled leaf of stone sitting on the coping, leaning up the slope.
      g.fillStyle = STONE[3];
      g.beginPath();
      g.moveTo(X(cx - side * 5), Y(cy - 2));
      g.quadraticCurveTo(X(cx - side * 4), Y(cy - 11), X(cx + side * 3), Y(cy - 10));
      g.quadraticCurveTo(X(cx), Y(cy - 6), X(cx + side * 3), Y(cy - 1));
      g.closePath();
      g.fill();
    }
  }
  g.fillStyle = STONE[3];
  g.fillRect(X(477), Y(-170), 6 * s, 44 * s);
  g.fillRect(X(466), Y(-158), 28 * s, 5 * s);
  g.fillStyle = STONE[4];
  g.fillRect(X(481), Y(-170), 2 * s, 44 * s);
  // Over the rose window, a row of five saints in their niches, a gallery the hood lantern lights from below.
  for (let k = -2; k <= 2; k++) {
    const cx = 480 + k * 32;
    const top = 92;
    const bot = 160;
    g.fillStyle = 'rgba(0,0,0,.38)';
    g.beginPath();
    g.moveTo(X(cx - 11), Y(bot));
    g.lineTo(X(cx - 11), Y(top + 10));
    g.quadraticCurveTo(X(cx - 11), Y(top), X(cx), Y(top - 6));
    g.quadraticCurveTo(X(cx + 11), Y(top), X(cx + 11), Y(top + 10));
    g.lineTo(X(cx + 11), Y(bot));
    g.fill();
    // The figure: a robed shape with a round head, pale stone.
    g.fillStyle = STONE[3];
    g.beginPath();
    g.arc(X(cx), Y(top + 14), 4.2 * s, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(X(cx - 5), Y(top + 20));
    g.quadraticCurveTo(X(cx), Y(top + 17), X(cx + 5), Y(top + 20));
    g.lineTo(X(cx + 7), Y(bot - 2));
    g.lineTo(X(cx - 7), Y(bot - 2));
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(X(cx - 7), Y(top + 22), 3 * s, (bot - top - 24) * s);
    // Its shelf, lit on top.
    g.fillStyle = STONE[3];
    g.fillRect(X(cx - 13), Y(bot), 26 * s, 4 * s);
    g.fillStyle = STONE[4];
    g.fillRect(X(cx - 13), Y(bot), 26 * s, 1.2 * s);
  }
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
  pinnacle(g, L + 12, -34, 24, 24, z, r, 66);
  pinnacle(g, R - 12, -34, 24, 24, z, r, 66);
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
// Where the dormers stand on an eave's roof: clear of the gargoyle pinnacle in its middle.
function dormersOf(pl) {
  const out = [];
  for (const f of [0.1, 0.66]) out.push(pl.x + pl.w * (pl.x < VX ? f : 1 - f));
  return out;
}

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
  // Weather on the lead (Dec 15, so the roof isn't one flat slab): the far slope paler where the moon catches it, darker toward the
  // gutter, a long moon sheen on the right-hand roof, pale streaks of old patina down the slope.
  g.save();
  g.beginPath();
  g.moveTo(t0[0], t0[1]);
  g.lineTo(t1[0], t1[1]);
  g.lineTo(b1[0], b1[1]);
  g.lineTo(b0[0], b0[1]);
  g.closePath();
  g.clip();
  g.fillStyle = vgrad(g, t0[1], b0[1], [[0, 'rgba(120,134,160,.22)'], [0.55, 'rgba(60,70,86,.06)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(b0[0] - 40, t0[1] - 10, b1[0] - b0[0] + 80, b0[1] - t0[1] + 20);
  if (!left) glow(g, '150,166,200', t1[0] - 40, t0[1] + 10, 200, 0.16, 30);
  for (let i = 0; i < w / 26; i++) {
    const u = x + r() * w;
    const a = P(u, y - 46, DZ + 120);
    const len = 0.3 + r() * 0.6;
    const c = P(u + 2, y - 46 + 46 * len, DZ + 120 - 120 * len);
    g.strokeStyle = r() < 0.6 ? 'rgba(150,158,166,.12)' : 'rgba(10,12,14,.22)';
    g.lineWidth = 3 + r() * 6;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(c[0], c[1]);
    g.stroke();
  }
  g.restore();
  // Two dormers on each slope, little gabled lights in the roof (their glass is lit after the light map, in the bake).
  for (const u of dormersOf(pl)) {
    const z = DZ + 64;
    const yb = y - 46 * (64 / 120);
    const [ax, ay] = P(u - 13, yb, z);
    const [bx] = P(u + 13, yb, z);
    const ww = bx - ax;
    // Its cheeks back into the roof, the front wall, the gable, the coping.
    g.fillStyle = LEAD[0];
    g.fillRect(ax - 3, ay - 24, ww + 6, 26);
    g.fillStyle = STONE[2];
    g.fillRect(ax, ay - 22, ww, 24);
    g.beginPath();
    g.moveTo(ax - 3, ay - 22);
    g.lineTo(ax + ww / 2, ay - 36);
    g.lineTo(ax + ww + 3, ay - 22);
    g.closePath();
    g.fill();
    g.strokeStyle = STONE[4];
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(ax - 4, ay - 22);
    g.lineTo(ax + ww / 2, ay - 37);
    g.lineTo(ax + ww + 4, ay - 22);
    g.stroke();
    g.fillStyle = STONE[4];
    g.fillRect(ax + ww / 2 - 1, ay - 42, 2, 6);
    g.fillStyle = INKY;
    g.beginPath();
    g.moveTo(ax + 6, ay);
    g.lineTo(ax + 6, ay - 12);
    g.quadraticCurveTo(ax + ww / 2, ay - 22, ax + ww - 6, ay - 12);
    g.lineTo(ax + ww - 6, ay);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(ax - 3, ay + 1, ww + 6, 3);
  }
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

// ---------- Props at the fight's level (Dec 15): scenery only, none of them a floor, each one hers. Candle stands the lure's light comes
// from, the rose window's broken glass, moth-eaten banners of her court hanging from the sills, silk cocoons under the gargoyle ledges,
// votive candles left on the sills. All stand at the back of their floor or hang behind it, clear of every ledge's top and lip, the
// light bridges' lanes and the gargoyles' mouths. Shapes mine.
const PROP_Z = DZ - 3;
// Candles on an iron stand: where each flame is, for the bake's light after the stone light.
function standCandles(x) {
  const r = seeded(Math.round(x) * 7 + 11);
  return [-11, -5.5, 0, 5.5, 11].map((dx) => ({ dx, h: 6 + r() * 9 }));
}
function candleStand(g, x, y) {
  const [bx, by] = P(x, y, PROP_Z);
  const top = by - 30;
  g.fillStyle = '#16181a';
  // Three splayed feet, the stem, a collar, the tray.
  for (const dx of [-9, 0, 9]) {
    g.beginPath();
    g.moveTo(bx + dx * 0.2, by - 8);
    g.lineTo(bx + dx, by);
    g.lineTo(bx + dx + (dx < 0 ? 2 : dx > 0 ? -2 : 1.5), by);
    g.lineTo(bx + dx * 0.2 + 1.5, by - 8);
    g.fill();
  }
  g.fillRect(bx - 1.2, top, 2.4, by - top - 4);
  g.fillRect(bx - 3, by - 10, 6, 3);
  g.fillRect(bx - 15, top - 1, 30, 2.5);
  g.fillStyle = '#2a2c2e';
  g.fillRect(bx - 15, top - 1, 30, 0.8);
  // The candles, wax run down over the tray's edge.
  for (const c of standCandles(x)) {
    g.fillStyle = '#d9ccad';
    g.fillRect(bx + c.dx - 1.8, top - 1 - c.h, 3.6, c.h);
    g.fillStyle = 'rgba(255,248,226,.5)';
    g.fillRect(bx + c.dx - 1.8, top - 1 - c.h, 1.1, c.h);
    g.fillStyle = '#cfc2a2';
    g.fillRect(bx + c.dx - 0.6, top + 1.5, 1.4, 2 + (c.h % 3));
    g.fillStyle = '#1a1612';
    g.fillRect(bx + c.dx - 0.3, top - 3 - c.h, 0.8, 2);
  }
}
function candleFlames(g, x, y, now = 0) {
  const [bx, by] = P(x, y, PROP_Z);
  const top = by - 30;
  for (const c of standCandles(x)) {
    const fx = bx + c.dx;
    const fy = top - 3 - c.h;
    g.fillStyle = 'rgba(255,214,150,.9)';
    g.beginPath();
    g.ellipse(fx, fy - 2, 1.4, 3, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,248,226,.95)';
    g.beginPath();
    g.ellipse(fx, fy - 1.4, 0.7, 1.5, 0, 0, TAU);
    g.fill();
  }
  light(g, '255,196,128', bx, top - 12, 46, 0.2, 60);
  glow(g, '255,206,150', bx, top - 10, 18, 0.25);
}
// Broken glass from her window, lying at the back of an eave: cream, amber and smoke panes, a bent length of lead came.
function shardPile(x) {
  const r = seeded(Math.round(x) * 13 + 5);
  return Array.from({ length: 9 }, () => ({
    dx: (r() - 0.5) * 40,
    z: PROP_Z - r() * 12,
    w: 4 + r() * 8,
    h: 3 + r() * 6,
    a: r() * TAU,
    c: ['#cdbf98', '#b98d4c', '#6d6a62', '#e2d6b6', '#8f6a3a'][Math.floor(r() * 5)],
  }));
}
function shards(g, x, y) {
  const [cx, cy] = P(x - 12, y, PROP_Z - 4);
  g.strokeStyle = '#17191b';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(cx - 10, cy);
  g.quadraticCurveTo(cx, cy - 7, cx + 12, cy - 2);
  g.stroke();
  for (const s of shardPile(x)) {
    const [px, py] = P(x + s.dx, y, s.z);
    g.fillStyle = s.c;
    g.beginPath();
    g.moveTo(px + Math.cos(s.a) * s.w, py - 0.5 + Math.sin(s.a) * s.h * 0.4);
    g.lineTo(px + Math.cos(s.a + 2.2) * s.w * 0.7, py - s.h);
    g.lineTo(px + Math.cos(s.a + 4.1) * s.w, py + 0.5);
    g.closePath();
    g.fill();
  }
}
function shardGlints(g, x, y) {
  for (const s of shardPile(x)) {
    if (s.c === '#6d6a62') continue;
    const [px, py] = P(x + s.dx, y, s.z);
    g.fillStyle = 'rgba(255,240,206,.55)';
    g.fillRect(px - 0.6, py - s.h * 0.6, 1.4, 1.2);
  }
  const [cx, cy] = P(x, y, PROP_Z);
  light(g, '255,210,150', cx, cy - 2, 22, 0.08, 30);
}
// A banner of her court, black with a gold moth, eaten through, hanging on a rod from under a sill's outer end, against the wall.
let bannerC = null;
function bannerSprite() {
  if (bannerC) return bannerC;
  const W = 26;
  const H = 56;
  const c = canvas(W * 2, H * 2);
  const g = c.getContext('2d');
  g.scale(2, 2);
  const r = seeded(4471);
  // The cloth, ragged at the foot.
  g.fillStyle = '#1b1a1c';
  g.beginPath();
  g.moveTo(2, 2);
  g.lineTo(W - 2, 2);
  let u = W - 2;
  g.lineTo(u, H - 10);
  while (u > 2) {
    const nu = Math.max(2, u - 3 - r() * 4);
    g.lineTo((u + nu) / 2, H - 4 - r() * 8);
    g.lineTo(nu, H - 10 - r() * 3);
    u = nu;
  }
  g.closePath();
  g.fill();
  // Its folds, a gold border, the moth.
  g.fillStyle = 'rgba(255,255,255,.05)';
  g.fillRect(6, 2, 3, H - 14);
  g.fillRect(16, 2, 2, H - 16);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(11, 2, 3, H - 14);
  g.strokeStyle = '#a88a4c';
  g.lineWidth = 1;
  g.strokeRect(4.5, 4.5, W - 9, H - 20);
  g.fillStyle = '#c9a65e';
  const mx = W / 2;
  const my = 20;
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.moveTo(mx, my);
    g.quadraticCurveTo(mx + sx * 9, my - 9, mx + sx * 8, my + 1);
    g.quadraticCurveTo(mx + sx * 6, my + 3, mx, my + 2);
    g.fill();
    g.beginPath();
    g.moveTo(mx, my + 2);
    g.quadraticCurveTo(mx + sx * 6, my + 4, mx + sx * 4, my + 9);
    g.lineTo(mx, my + 5);
    g.fill();
  }
  g.fillRect(mx - 0.7, my - 3, 1.4, 10);
  // Moth holes, eaten through.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.ellipse(4 + r() * (W - 8), 8 + r() * (H - 18), 0.8 + r() * 1.8, 0.6 + r() * 1.4, r(), 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return (bannerC = c);
}
function banner(g, x, y) {
  // Hung just under the sill's front, where it shows (y: the sill's foot).
  const [bx, by] = P(x, y, -DZ);
  g.fillStyle = '#16181a';
  g.fillRect(bx - 16, by, 32, 2);
  g.fillRect(bx - 1, by - 3, 2, 4);
  g.drawImage(bannerSprite(), bx - 14, by + 1, 28, 62);
}
// Silk cocoons under a gargoyle ledge, each on its thread.
function cocoons(g, x, y) {
  const r = seeded(Math.round(x) * 3 + 1);
  for (let i = 0; i < 3; i++) {
    const [tx, ty] = P(x + i * 9 - 9, y, -DZ);
    const len = 6 + r() * 12;
    g.strokeStyle = 'rgba(210,204,190,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(tx, ty + len);
    g.stroke();
    g.fillStyle = '#5e5a52';
    g.beginPath();
    g.ellipse(tx, ty + len + 6, 2.6, 6.5, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(233,220,192,.22)';
    g.beginPath();
    g.ellipse(tx - 0.8, ty + len + 5, 1, 4.6, 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(40,38,34,.4)';
    g.lineWidth = 0.5;
    for (let k = -3; k <= 3; k += 2) {
      g.beginPath();
      g.moveTo(tx - 2.4, ty + len + 6 + k);
      g.lineTo(tx + 2.4, ty + len + 6 + k + 1);
      g.stroke();
    }
  }
}
// Two or three votive candles at the back of a sill.
function votives(g, x, y) {
  for (const [dx, h] of [[-5, 7], [0, 4], [5, 9]]) {
    const [cx, cy] = P(x + dx, y, PROP_Z);
    g.fillStyle = '#d9ccad';
    g.fillRect(cx - 1.6, cy - h, 3.2, h);
    g.fillStyle = 'rgba(255,248,226,.45)';
    g.fillRect(cx - 1.6, cy - h, 1, h);
  }
}
function votiveFlames(g, x, y) {
  for (const [dx, h] of [[-5, 7], [0, 4], [5, 9]]) {
    const [cx, cy] = P(x + dx, y, PROP_Z);
    g.fillStyle = 'rgba(255,214,150,.9)';
    g.beginPath();
    g.ellipse(cx, cy - h - 2.4, 1.2, 2.6, 0, 0, TAU);
    g.fill();
  }
  const [cx, cy] = P(x, y, PROP_Z);
  light(g, '255,196,128', cx, cy - 8, 30, 0.16, 50);
}
const STANDS = [268, 692];
const SHARDS = [374, 586];
const BANNERS = [374, 586];
const COCOONS = [238, 722];
const VOTIVES = [322, 638];

// The bake: the cathedral over transparency (the sky and city are drawn live behind it).
export function bakeRoseWindow(g, view, left, top, wide, tall) {
  const r = seeded(7714);
  const pl = plats();
  const [eaveL, eaveR, gargL, gargR, sillL, sillR, hood] = pl;
  // The cathedral front is the backdrop (Dec 15, the house rule: the play plane darkest, what's behind it hazed and soft): painted on
  // its own layer at half resolution, laid back in softened, and a cool night haze over it so it sits back of the ledges.
  const q = g.canvas.width / wide;
  const back = canvas(Math.ceil(wide * q * 0.5), Math.ceil(tall * q * 0.5));
  const b = back.getContext('2d');
  b.scale(q * 0.5, q * 0.5);
  b.translate(-left, -top);
  facade(b, r);
  roseWindow(b);
  b.globalCompositeOperation = 'source-atop';
  b.fillStyle = vgrad(b, -120, 440, [[0, 'rgba(46,56,76,.5)'], [0.6, 'rgba(40,48,64,.34)'], [1, 'rgba(30,36,48,.2)']]);
  b.fillRect(left, top, wide, tall);
  g.drawImage(back, left, top, wide, tall);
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
  // The banners hang under the sills (drawn first, so the sills' fronts lap over their rods).
  for (const u of BANNERS) banner(g, u, sillL.y + 17);
  // Higher floors behind lower ones.
  for (const l of [hood, sillL, sillR]) ledge(g, l, 14, r, { flag: 22 });
  for (const u of VOTIVES) votives(g, u, sillL.y);
  for (const l of [gargL, gargR]) ledge(g, l, 16, r, { flag: 22 });
  gargoyle(g, GARGOYLE_MOUTHS[0][0] + 10, GARGOYLE_MOUTHS[0][1] - 2, 1);
  gargoyle(g, GARGOYLE_MOUTHS[1][0] - 10, GARGOYLE_MOUTHS[1][1] - 2, -1);
  ledge(g, eaveL, 30, r, { flag: 30 });
  ledge(g, eaveR, 30, r, { flag: 30 });
  for (const u of STANDS) candleStand(g, u, eaveL.y);
  for (const u of SHARDS) shards(g, u, eaveL.y);
  // The lanterns' iron brackets, baked; the lanterns themselves are live.
  for (const l of LANTERNS) {
    const [bx, by] = P(l.x, l.y, DZ - 6);
    g.fillStyle = '#1a1c1e';
    g.fillRect(bx - 1.5, by - 4, 3, 4);
    g.fillRect(bx - 7, by - 1, 14, 2);
  }
  stoneLight(g, left, top, wide, tall, pl);
  // After the light: candles inside the nave, a dim warm light in each clerestory window under the eaves (the Workbench's small
  // lamps along its foot). Over the light map, so the dark wall doesn't swallow them.
  for (const e of [eaveL, eaveR]) {
    for (let u = e.x + 30; u < e.x + e.w - 20; u += 70) {
      const [wx, wy] = P(u, e.y + 60, -DZ);
      g.fillStyle = vgrad(g, wy + 18, wy + 88, [[0, 'rgba(200,150,96,0)'], [0.5, 'rgba(200,150,96,.1)'], [1, 'rgba(226,170,110,.2)']]);
      g.fillRect(wx + 3, wy + 18, 8, 70);
      g.fillRect(wx + 13, wy + 18, 8, 70);
      light(g, '255,190,120', wx + 12, wy + 80, 30, 0.1, 40);
    }
    // The dormers' glass: a candle behind each.
    for (const u of dormersOf(e)) {
      const [ax, ay] = P(u - 13, e.y - 46 * (64 / 120), DZ + 64);
      const [bx] = P(u + 13, e.y, DZ + 64);
      const ww = bx - ax;
      g.fillStyle = vgrad(g, ay - 16, ay, [[0, 'rgba(226,176,116,.25)'], [1, 'rgba(240,190,126,.5)']]);
      g.beginPath();
      g.moveTo(ax + 7, ay - 1);
      g.lineTo(ax + 7, ay - 11);
      g.quadraticCurveTo(ax + ww / 2, ay - 20, ax + ww - 7, ay - 11);
      g.lineTo(ax + ww - 7, ay - 1);
      g.fill();
      g.fillStyle = 'rgba(20,16,12,.8)';
      g.fillRect(ax + ww / 2 - 0.6, ay - 16, 1.2, 15);
      light(g, '255,196,130', ax + ww / 2, ay - 6, 26, 0.14, 50);
    }
  }
  // The props' own light, over the light map: candle flames, votives, glints on the broken glass.
  for (const u of STANDS) candleFlames(g, u, eaveL.y);
  for (const u of VOTIVES) votiveFlames(g, u, sillL.y);
  for (const u of SHARDS) shardGlints(g, u, eaveL.y);
  // The cocoons hang in the shadow under the gargoyle ledges, so they go on after the light, in its dark.
  for (const u of COCOONS) cocoons(g, u, gargL.y + 19);
}
// The stone's light (Dec 15, the Workbench's way: one low-res map multiplied over the world, masked to it): the roof in the dark, a cool
// moon light from the right on the upper stone, her rose window's warm light on the stone round it, the chapel candle in the well, a
// little bounce off every top so whoever stands there never goes black, soft shadow under every lip, and black down past the eaves.
// The lanterns' light is live (they break). Strengths mine.
function stoneLight(g, left, top, wide, tall, pl) {
  const W = g.canvas.width;
  const H = g.canvas.height;
  const q = W / wide;
  const LK = 0.25;
  const lm = canvas(Math.ceil(W * LK), Math.ceil(H * LK));
  const m = lm.getContext('2d');
  m.scale(q * LK, q * LK);
  m.translate(-left, -top);
  m.fillStyle = vgrad(m, top, top + tall, [[0, '#6a6e7c'], [0.35, '#60646f'], [0.62, '#64636a'], [0.74, '#46434a'], [0.85, '#2c2a2f'], [1, '#18171a']]);
  m.fillRect(left, top, wide, tall);
  m.globalCompositeOperation = 'lighter';
  // The moon, high on the right: cool on the upper stone, most on the right-hand pinnacle and the facade's right shoulder.
  glow(m, '120,134,168', MOON.x, MOON.y + 60, 520, 0.42, 380);
  // Her window, warm on the stone round it and on the sills and hood under and over it.
  glow(m, '255,206,150', ROSE.x, ROSE.y, 300, 0.42, 220);
  glow(m, '255,222,180', ROSE.x, ROSE.y + 10, 150, 0.35, 110);
  // The moon catching the right-hand tower and gable edge, and the right nave roof, cool.
  glow(m, '130,146,184', 770, 120, 90, 0.4, 260);
  glow(m, '110,124,160', 800, 400, 200, 0.3, 80);
  // The candle down the well, on the well's walls.
  glow(m, '255,196,136', CANDLE.x, CANDLE.y - 40, 120, 0.5, 160);
  for (const f of pl) glow(m, '176,160,140', f.x + f.w / 2, f.y - 14, f.w / 2 + 30, 0.55, 30);
  m.globalCompositeOperation = 'source-over';
  // Under every lip: a soft dark band, three passes.
  for (const f of pl) {
    const deep = f.y >= 420 ? 30 : 16;
    for (const [grow, al] of [[0, 0.3], [8, 0.16], [18, 0.08]]) {
      m.fillStyle = vgrad(m, f.y + deep - 2, f.y + deep + 70, [[0, `rgba(8,8,11,${al})`], [1, 'rgba(8,8,11,0)']]);
      m.fillRect(f.x - grow, f.y + deep - 2, f.w + grow * 2, 72);
    }
  }
  // Multiply it over the bake, then put the bake's own edges back (multiply would paint the sky's hole).
  const keep = canvas(W, H);
  keep.getContext('2d').drawImage(g.canvas, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(lm, 0, 0, W, H);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(keep, 0, 0);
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
  // Each lit lantern's warm pool on the stone round it and the top it stands on (Dec 15, the Workbench's lamp pools; live, since they
  // break). Dimmer as it cracks.
  const has = vq?.la ?? [3, 3, 3];
  g.globalCompositeOperation = 'lighter';
  LANTERNS.forEach((l, i) => {
    const hp = has[i] ?? 0;
    if (hp <= 0) return;
    const k = (hp === 3 ? 1 : 0.55 + hp * 0.12) * (0.94 + 0.06 * Math.sin(now / 210 + i * 2));
    glow(g, '255,200,146', l.x, l.y - 14, 160, 0.28 * k, 120);
    glow(g, '255,220,174', l.x, l.y - 1, 80, 0.45 * k, 10);
  });
  g.globalCompositeOperation = 'source-over';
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

// The light over everyone (Dec 15, the Workbench's light map): the fighters and the world under one low-res map multiplied over the view,
// cool in the night, warm round her window, black down the well; the moon keeps its own light. Then each lit lantern's warm haze is
// added, so whoever stands by one is lit by it. The world's own dark is baked (stoneLight), so this one is mild.
const LBOX = [-260, -300, 1480, 1100];
const LK = 0.25;
let LMO = null;
function bakeOverLight() {
  LMO = canvas(Math.ceil(LBOX[2] * LK), Math.ceil(LBOX[3] * LK));
  const m = LMO.getContext('2d');
  m.scale(LK, LK);
  m.translate(-LBOX[0], -LBOX[1]);
  m.fillStyle = vgrad(m, LBOX[1], LBOX[1] + LBOX[3], [[0, '#c2c8d6'], [0.5, '#bfc3ce'], [0.66, '#b2b1b4'], [0.75, '#7e7c7e'], [1, '#4a494c']]);
  m.fillRect(LBOX[0], LBOX[1], LBOX[2], LBOX[3]);
  m.globalCompositeOperation = 'lighter';
  glow(m, '255,255,255', MOON.x, MOON.y, 46, 0.9);
  glow(m, '255,214,170', ROSE.x, ROSE.y, 240, 0.32, 180);
  for (const f of plats()) glow(m, '120,112,100', f.x + f.w / 2, f.y - 22, f.w / 2 + 30, 0.4, 34);
}
export function drawRoseOver(g, view, now, c) {
  const vq = c?.vq;
  if (!vq) return;
  if (c.ph === 'fall' && c.vf) drawVesperDeath(g, c.vf, clamp01(c.t / FALL_SCENE), now);
  if (!LMO) bakeOverLight();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(LMO, (view.l - LBOX[0]) * LK, (view.t - LBOX[1]) * LK, view.w * LK, view.h * LK, view.l, view.t, view.w, view.h);
  g.globalCompositeOperation = 'lighter';
  LANTERNS.forEach((l, i) => {
    const hp = vq.la?.[i] ?? 0;
    if (hp > 0) glow(g, '255,206,150', l.x, l.y - 20, 90, 0.1 * (hp === 3 ? 1 : 0.7), 70);
  });
  g.globalCompositeOperation = 'source-over';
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
  // The lens every night arena wears (the Workbench's): vignette and film grain.
  drawVignette(g, view, 0.75 + NIGHT[lifeOf(vq) - 1] * 0.3);
  drawGrain(g, view, now, 0.06);
  if (vq.md !== 'dead') healthBar(g, view, vq);
}

// The event card's picture (trail.js's lobby): a crop of her arena at the first life, the same art as the fight (Dec 15): the navy
// night and its cloud banks, the moon, the cathedral front hazed behind with the rose window lit, and her own body in front of it,
// flying. The words sit on the left, so the left is kept dark. On a 2D canvas of any size.
export function paintEventCard(c, now = 0) {
  const g = c.getContext('2d');
  const w = c.width;
  const h = c.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const [a, m, hz] = SKIES[0];
  g.fillStyle = vgrad(g, 0, h, [[0, a], [0.55, m], [1, hz]]);
  g.fillRect(0, 0, w, h);
  // World units to the card: the rose window's middle at 72% across, a little above halfway; k world units a card pixel.
  const k = h / 400;
  const z = sOf(60);
  const rx = VX + (ROSE.x - VX) * z;
  const ry = VY + (ROSE.y - VY) * z;
  const cx = w * 0.72;
  const cy = h * 0.56;
  g.save();
  g.translate(cx, cy);
  g.scale(k, k);
  g.translate(-rx, -ry);
  glow(g, '220,226,240', 790, 120, 90, 0.12);
  g.drawImage(moonSprite(), 790 - 48, 120 - 48);
  g.drawImage(cloudSprite(), CLOUD_X, CLOUD_Y + 40);
  // The front, painted as in the bake, with the same haze over it.
  const back = canvas(w, h);
  const b = back.getContext('2d');
  b.setTransform(k, 0, 0, k, cx - rx * k, cy - ry * k);
  facade(b, seeded(7714));
  roseWindow(b);
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.globalCompositeOperation = 'source-atop';
  b.fillStyle = 'rgba(40,48,64,.38)';
  b.fillRect(0, 0, w, h);
  b.fillStyle = 'rgba(8,10,14,.62)';
  b.fillRect(0, 0, w, h);
  g.restore();
  g.drawImage(back, 0, 0);
  // Her window's light, and her in front of it.
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,206,150', cx, cy, h * 0.6, 0.16);
  glow(g, '255,226,186', cx, cy, h * 0.3, 0.25);
  g.globalCompositeOperation = 'source-over';
  drawVesperStill(g, cx, cy + h * 0.34, h / 150, false, now);
  for (let i = 0; i < 5; i++) moth(g, w * (0.48 + i * 0.1), h * (0.18 + ((i * 37) % 50) / 100), now + i * 300, 0.7, h / 220);
  // The words' side and the foot kept dark.
  g.fillStyle = (() => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(8,10,14,.86)');
    gr.addColorStop(0.42, 'rgba(8,10,14,.6)');
    gr.addColorStop(0.62, 'rgba(8,10,14,0)');
    return gr;
  })();
  g.fillRect(0, 0, w, h);
  drawVignette(g, { l: 0, t: 0, w, h }, 0.6);
}
