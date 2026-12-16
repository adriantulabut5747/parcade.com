// The Rose Window: Vesper's arena for the event below the shop (vesper.js). Rebuilt Dec 15 after the user's note on PR 17 ("doesnt look
// natural"), to the way Ken's Rise, Bourbon's Hall and the Fishery are built (/mnt/project-files/vesper-arena-v3/analysis.md): the
// floors are separate standing pieces with sky between them, each showing what holds it up. The two eaves are the ruined nave walls, the
// gargoyle ledges stand on piers, the sills are timber scaffold decks lashed to poles, and the hood is the keystone of a broken arch over
// the drop. Ruined towers frame both edges; the cathedral's west front with its rose window stands behind, pale and hazed. Every ledge
// stands on stone or timber (nothing floats); only her light bridges hang in the air, and they're light. The pieces are in roseruin.js.
// Layers, the Ken's Rise way (docs/2.5d.md): the sky, moon and city are live behind the bake (they change by life); the ruin is baked
// once with an alpha (art.js `setArenaBake`, `clear`); the lanterns, bridges and the night's dark are live over it, before the fighters;
// her gust, lure, column, moths, health and the vignette go over everyone. Floors at DZ 16, the camera at the arena's middle.
// Style: flat painted, black and gold, her light cream and gold (CLAUDE.md: no purple, no coloured glows). Shapes and colours mine.
import { canvas, seeded, glow, light, vgrad, clamp01, TAU } from './paint.js';
import { drawGrain, drawVignette } from './filmfx.js';
import { LANTERN_UP, MAPS, ROSE_WINDOW } from './sim.js';
import { DZ, pr, sOf } from './depth.js';
import { drawVesperDeath, drawVesperStill } from './vesperart.js';
import { GARGOYLE_MOUTHS, bakeRoseRuin, drawWestFront } from './roseruin.js';
import { BRIDGES, CANDLE, DROP, FALL_SCENE, GUST_CROSS, GUST_REACH, GUST_TALL, LANTERNS, LIFE_NAMES, ROSE, SPOKES, lightFloor } from './vesper.js';

const VX = 480;
const VY = -300;
const P = (x, y, z) => pr(VX, x, y, z, VY);
// Colours. Her light is cream and gold; the stone is cool charcoal under the moon, warm only where her light reaches.
const LIGHT = '243,223,162';
const CREAM = '#e9dcc0';
const GOLD = '#f3dfa2';
// The sky by life: top, middle, horizon. Dec 15 (matched to the Workbench, the user's pick): a navy night from the first life, the
// dusk only a low warm band at the horizon; twilight slate, nightfall and midnight navy to black, eclipse near black.
const SKIES = [
  ['#16233e', '#31436a', '#a8875e'],
  ['#121d35', '#28385a', '#6c6458'],
  ['#0e1729', '#1e2b46', '#394258'],
  ['#09101c', '#131d30', '#242d3e'],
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

// A face from screen points (the light bridges' slabs).
function face(g, pts, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}

// ---------- The ruin (baked once; roseruin.js) ----------
export { GARGOYLE_MOUTHS };
export function bakeRoseWindow(g, view, left, top, wide, tall) {
  bakeRoseRuin(g, left, top, wide, tall);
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
  m.fillStyle = vgrad(m, LBOX[1], LBOX[1] + LBOX[3], [[0, '#c6ccda'], [0.5, '#c4c8d2'], [0.66, '#bcbcc2'], [0.76, '#a2a2aa'], [1, '#6c6c74']]);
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
  // World units to the card: the rose window's middle at 84% across (72% until Dec 16: the card got narrower and her wing met the
  // words), a little above halfway; k world units a card pixel.
  const k = h / 400;
  const z = sOf(60);
  const rx = VX + (ROSE.x - VX) * z;
  const ry = VY + (ROSE.y - VY) * z;
  const cx = w * 0.84;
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
  drawWestFront(b, false);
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
    gr.addColorStop(0.55, 'rgba(8,10,14,.6)');
    gr.addColorStop(0.72, 'rgba(8,10,14,0)');
    return gr;
  })();
  g.fillRect(0, 0, w, h);
  drawVignette(g, { l: 0, t: 0, w, h }, 0.6);
}
