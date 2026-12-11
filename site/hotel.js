// The Grand Hotel's art (Area 2, Nov 16; docs/hotel.md): The Boss's War Room on the top floor under its glass roof, the duct and the
// sitting room under it, his private lift shaft, and the vault (the fight's map and its films). Midnight, quiet black and gold: dark
// walnut and green-black marble, brass and gold inlay, one warm lamp at a time, navy night and snow outside. Every shape, colour and spot
// here is mine (Adrian confirmed the hotel's looks, Nov 16). Baked once per size; the live bits are cheap.
import { canvas, glow, light, ink, line, oval, poly, seeded, vgrad, hgrad, mix, ease, TAU, INK } from './paint.js';
import { FACADE_W, ON, ROOF, paintRoofOnly } from './factory.js';
import { ventCollar } from './ventlook.js';
import { DUCT_DZ, DZ, ROOM_BACK, ROOM_FRONT, DUCT_BACK, DUCT_FRONT, OVER, sOf, drawTop, onPlane, quad, roomVY, sides, yAt } from './depth.js';

// ---------- Palette ----------
const WAL = '#2a1a12';
const WAL_L = '#3e2819';
const WAL_D = '#170e09';
const BRASS = '#b88a3e';
const BRASS_L = '#e6c06a';
const GOLDL = '#d9b45a';
const MARBLE = '#141a17';
const NIGHT = ['#0a1430', '#0e1c40', '#16264c'];
const FONT = (s, w = 700) => `${w} ${s}px Sora, system-ui, sans-serif`;

// ---------- Shared pieces ----------
// A walnut panel with a sunk gold inlay frame and grain.
function panel(g, r, x, y, w, h, inlay = true) {
  g.fillStyle = vgrad(g, y, y + h, [[0, WAL_L], [1, WAL]]);
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(0,0,0,.18)';
  g.lineWidth = 0.6;
  for (let k = 0; k < w / 3; k++) {
    const gx = x + r() * w;
    g.beginPath();
    g.moveTo(gx, y + 2);
    g.bezierCurveTo(gx + (r() - 0.5) * 6, y + h * 0.3, gx + (r() - 0.5) * 6, y + h * 0.7, gx + (r() - 0.5) * 4, y + h - 2);
    g.stroke();
  }
  if (inlay) {
    g.strokeStyle = 'rgba(0,0,0,.55)';
    g.lineWidth = 1.6;
    g.strokeRect(x + 6, y + 6, w - 12, h - 12);
    g.strokeStyle = 'rgba(217,180,90,.55)';
    g.lineWidth = 0.7;
    g.strokeRect(x + 6.5, y + 6.5, w - 13, h - 13);
  }
  g.fillStyle = 'rgba(255,220,170,.05)';
  g.fillRect(x, y, w, 2);
}
// The night through a window: navy sky, stars, the snowy range, the moon. Clipped to the rect by the caller.
function nightOut(g, r, x0, y0, x1, y1, moon = null) {
  g.fillStyle = vgrad(g, y0, y1, [[0, NIGHT[0]], [0.6, NIGHT[1]], [1, NIGHT[2]]]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let k = 0; k < (x1 - x0) * (y1 - y0) / 900; k++) {
    g.fillStyle = `rgba(230,236,255,${0.2 + r() * 0.6})`;
    g.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0) * 0.6, 0.8, 0.8);
  }
  if (moon) {
    glow(g, '200,214,255', moon[0], moon[1], 60, 0.35);
    oval(g, '#e8ecf6', moon[0], moon[1], 11, 11);
    oval(g, 'rgba(160,170,196,.35)', moon[0] + 3, moon[1] - 2, 3, 2.4);
  }
  // Two ranges: far pale blue, near dark, both with snow on the ridges.
  for (const [base, amp, col, snow] of [[y1 - (y1 - y0) * 0.32, 60, '#2a3a5e', 'rgba(220,230,248,.5)'], [y1 - (y1 - y0) * 0.12, 46, '#141d34', 'rgba(220,230,248,.35)']]) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x0 - 10, y1 + 10);
    const pts = [];
    for (let x = x0 - 10; x <= x1 + 30; x += 18 + r() * 26) pts.push([x, base - r() * amp]);
    for (const p of pts) g.lineTo(p[0], p[1]);
    g.lineTo(x1 + 30, y1 + 10);
    g.closePath();
    g.fill();
    g.strokeStyle = snow;
    g.lineWidth = 1.4;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + 1) : g.moveTo(p[0], p[1] + 1)));
    g.stroke();
  }
}
// Gold deco fan: a sunburst over a doorway or at a pilaster's head.
function sunburst(g, x, y, r0, r1, n = 9) {
  g.strokeStyle = GOLDL;
  g.lineWidth = 0.9;
  for (let k = 0; k <= n; k++) {
    const a = Math.PI + (k / n) * Math.PI;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    g.stroke();
  }
  g.beginPath();
  g.arc(x, y, r0, Math.PI, TAU);
  g.stroke();
}
function pilaster(g, x, y0, y1, w = 22) {
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, '#1c120c'], [0.5, '#3a2618'], [1, '#160d08']]);
  g.fillRect(x - w / 2, y0, w, y1 - y0);
  g.strokeStyle = 'rgba(217,180,90,.7)';
  g.lineWidth = 0.8;
  for (const dx of [-w / 2 + 3, w / 2 - 3]) {
    g.beginPath();
    g.moveTo(x + dx, y0 + 8);
    g.lineTo(x + dx, y1 - 8);
    g.stroke();
  }
  g.fillStyle = BRASS;
  g.fillRect(x - w / 2 - 2, y0, w + 4, 5);
  g.fillRect(x - w / 2 - 2, y1 - 6, w + 4, 6);
  sunburst(g, x, y0 + 18, 3, 9, 6);
}

// ======================================================================================================================================
// The War Room (Nov 16, second pass; Adrian: "it doesn't feel connected to Area 1's building", fit the roof and walls to it). It's the top
// storey of the building you climbed: the old olive oil factory's loft (factory.js), done up by The Boss. So the inside is what the
// outside promised: the same brick, bare and warm in the lamplight; the factory's riveted steel painted the facade's olive; steel windows
// with stone lintels and sills like the facade's; a flat roof of steel girders and boards with the hipped wired-glass lantern you blew
// (factory.js `lantern`) in the middle; the lift's motor house up on the roof over his private lift at the far left. His money over it:
// walnut wainscot, oxblood velvet, brass, the long table, the rug. Side on: floor at 0, ceiling at CEIL, the lantern's ridge at RIDGE.
// The room's size and everything you play against are as before; only the left end is new (the lift, Adrian). Looks mine, unconfirmed.
// ======================================================================================================================================
export const WR = {
  // Interior height (Adrian, Nov 17): floor to ceiling fits between the bars at the room's play camera (CLAUDE.md, Interiors).
  L: 0, R: 1240, CEIL: -235, RIDGE: -327,
  // The room runs on left past the door to its end wall (LX) and his private lift (Adrian, Nov 16: the lift at the very left; second
  // pass: the corridor was long and empty, so the end wall comes in and the lift and the door are bigger and nearer).
  LX: -100,
  lift: [-40, 40],
  liftH: 104,
  door: [150, 214],
  doorH: 98,
  // Dec 7 (Adrian: the store bay's vent here too): as wide as Area 18's, taller, so you can crawl in; its collar's top meets the board's frame.
  vent: [235, 281],
  // Nov 22: raised 12 so the 2.5D floor's top (from WR.back) doesn't cover its foot.
  ventY: [-42, -16],
  board: [262, -196, 270, 140],
  table: [404, 966],
  top: -22,
  hole: 680,
  // The lantern: its well in the ceiling [x0, x1] and its ridge's ends [x2, x3].
  lantern: [596, 764, 628, 732],
  lamps: [470, 890, 1100],
  windows: [[590, 666], [740, 816], [890, 966], [1040, 1116]],
  cart: 1150,
  // The steel window at the right end: closed until your warning shot takes its low pane (PANES[pane]), by the Messenger's head.
  glass: 1240,
  pane: 2,
};
// The floor's top in 2.5D (Nov 22): from the wall's foot (back) to its near edge (front); everyone on its middle line, y 0.
WR.back = yAt(0, DZ, roomVY(0));
WR.front = yAt(0, -DZ, roomVY(0));
// The steel window's panes, top to bottom (y0, y1).
export const PANES = [[-235, -160], [-160, -90], [-90, -8]];
const DECK = WR.CEIL - 40;
const OLIVE = '#3f4b2e';
const OLIVE_L = '#5c6c40';
const OLIVE_D = '#20271a';
const STONE = '#77736a';

// Bare brick inside: factory.js's courses (7 tall, 16 long), warm, mortar sunk dark, a lit top edge, chips, old whitewash, soot up high.
// cold: the outside of the motor house, in moonlight.
function brickIn(g, r, x0, y0, x1, y1, cold = false) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  brickRows(g, r, x0, y0, x1, y1, cold);
  g.restore();
}
function brickRows(g, r, x0, y0, x1, y1, cold) {
  g.fillStyle = cold ? '#1e1618' : '#150c08';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const H = 7;
  const L = 16;
  for (let y = y0, row = 0; y < y1; y += H, row++) {
    for (let x = x0 - (row % 2 ? L / 2 : 0); x < x1; x += L) {
      const t = r();
      g.fillStyle = cold
        ? (t < 0.15 ? '#4a3330' : t < 0.5 ? '#3a2826' : t < 0.8 ? '#43302c' : '#4e3632')
        : (t < 0.1 ? '#6e3f2b' : t < 0.3 ? '#4a291c' : t < 0.55 ? '#5a3220' : t < 0.8 ? '#522e20' : '#623727');
      g.fillRect(x + 0.7, y + 0.7, L - 1.4, H - 1.4);
      g.fillStyle = cold ? `rgba(160,180,220,${0.08 + r() * 0.08})` : `rgba(255,205,150,${0.05 + r() * 0.08})`;
      g.fillRect(x + 0.7, y + 0.7, L - 1.4, 0.8);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(x + 0.7, y + H - 1.5, L - 1.4, 0.8);
      if (r() < 0.05) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(x + 2 + r() * 9, y + 1.5, 1.5 + r() * 3, 1.8);
      }
    }
  }
  if (cold) return;
  // Old whitewash from the factory days, flaking, in a few patches.
  for (let k = 0; k < (x1 - x0) / 160; k++) {
    const cx = x0 + r() * (x1 - x0);
    const cy = y0 + 20 + r() * (y1 - y0 - 40);
    g.fillStyle = 'rgba(214,200,176,.07)';
    for (let j = 0; j < 30; j++) g.fillRect(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 40, 2 + r() * 9, 1 + r() * 4);
  }
  // Soot and age: the top of the wall darker, where the lamps never reach.
  g.fillStyle = vgrad(g, y0, y0 + (y1 - y0) * 0.55, [[0, 'rgba(5,3,2,.78)'], [1, 'rgba(5,3,2,0)']]);
  g.fillRect(x0, y0, x1 - x0, (y1 - y0) * 0.55);
}
// A riveted steel column, the facade's olive, a lit flange; a brass collar where the wainscot meets it.
function column(g, x, y0, y1, w = 18) {
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, OLIVE_D], [0.3, OLIVE_L], [0.55, OLIVE], [1, '#161b10']]);
  g.fillRect(x - w / 2, y0, w, y1 - y0);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.strokeRect(x - w / 2, y0, w, y1 - y0);
  // The flanges' edges and the web between, a rivet line down each flange.
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - w / 2 + 3.4, y0, 1, y1 - y0);
  g.fillRect(x + w / 2 - 4.4, y0, 1, y1 - y0);
  g.fillStyle = 'rgba(220,230,180,.14)';
  g.fillRect(x - w / 2 + 1, y0, 1.2, y1 - y0);
  for (let y = y0 + 5; y < y1 - 3; y += 9) {
    for (const dx of [-w / 2 + 1.8, w / 2 - 1.8]) {
      oval(g, '#1a1f12', dx + x, y + 0.5, 1.1, 1.1);
      oval(g, '#7e8c5c', dx + x - 0.3, y, 0.8, 0.8);
    }
  }
  // Paint worn off the edges here and there, rust under it.
  g.fillStyle = 'rgba(120,60,30,.4)';
  for (let k = 0; k < 4; k++) g.fillRect(x - w / 2, y0 + 30 + k * 61, 1.6, 4 + k * 2);
  // Base plate and the cap's bracket.
  ink(g, OLIVE_D, () => g.rect(x - w / 2 - 4, y1 - 5, w + 8, 5), 1);
  ink(g, OLIVE_D, () => g.rect(x - w / 2 - 3, y0, w + 6, 6), 1);
}
// The roof's girder along the ceiling: a riveted plate girder, web stiffeners, knee braces down to every column.
function girder(g, x0, x1, cols) {
  const y = WR.CEIL;
  g.fillStyle = vgrad(g, y, y + 24, [[0, '#2c3520'], [0.4, OLIVE], [1, '#1e2418']]);
  g.fillRect(x0, y, x1 - x0, 24);
  line(g, INK, 1.4, [[x0, y + 24], [x1, y + 24]]);
  g.fillStyle = 'rgba(220,230,180,.18)';
  g.fillRect(x0, y + 20.5, x1 - x0, 1.2);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x0, y + 3, x1 - x0, 1.2);
  for (let x = x0 + 20; x < x1; x += 40) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x, y + 4, 2.4, 16);
    g.fillStyle = 'rgba(220,230,180,.1)';
    g.fillRect(x - 1, y + 4, 1, 16);
  }
  for (let x = x0 + 6; x < x1; x += 7) {
    oval(g, '#1a1f12', x, y + 7.5, 0.8, 0.8);
    oval(g, '#1a1f12', x, y + 17.5, 0.8, 0.8);
  }
  for (const cx of cols) {
    for (const s of [-1, 1]) {
      const a = [cx + s * 9, y + 64];
      const b = [cx + s * 46, y + 24];
      line(g, INK, 6, [a, b]);
      line(g, OLIVE, 3.6, [a, b]);
      line(g, 'rgba(220,230,180,.18)', 1, [[a[0], a[1] - 1.5], [b[0], b[1] - 1.5]]);
    }
  }
}
// A caged bulkhead lamp on a column (the factory's), warm.
function bulkhead(g, x, y) {
  ink(g, '#2a2620', () => g.rect(x - 5, y - 4, 10, 8), 1);
  ink(g, '#f2ddb0', () => g.ellipse(x, y + 8, 6, 7, 0, 0, TAU), 1);
  for (const dx of [-4, 0, 4]) line(g, '#2a2620', 1, [[x + dx, y + 2], [x + dx * 1.2, y + 15]]);
  line(g, '#2a2620', 1, [[x - 6, y + 8], [x + 6, y + 8]]);
  glow(g, '255,196,120', x, y + 8, 70, 0.32, 90);
  light(g, '255,214,160', x, y + 8, 12, 0.55);
}
// A steel window like the facade's: a stone lintel and sill, a grid of small panes in steel bars, the night through them, snow on the
// sill outside, oxblood velvet drapes either side (his).
function steelWindow(g, r, x0, x1, top, bot, moon) {
  g.save();
  g.beginPath();
  g.rect(x0, top, x1 - x0, bot - top);
  g.clip();
  nightOut(g, r, x0, top, x1, bot, moon);
  // Wired glass: a faint sheen and a cold reflection streak.
  g.fillStyle = 'rgba(170,190,220,.06)';
  g.fillRect(x0, top, x1 - x0, bot - top);
  g.fillStyle = 'rgba(220,235,255,.07)';
  g.beginPath();
  g.moveTo(x0 + 10, bot);
  g.lineTo(x0 + 22, bot);
  g.lineTo(x0 + 48, top);
  g.lineTo(x0 + 36, top);
  g.fill();
  oval(g, 'rgba(232,238,250,.85)', (x0 + x1) / 2, bot - 2, (x1 - x0) / 2, 2.4);
  g.restore();
  // The grid: 3 across, 5 down; one pane tilted open at the top (a hopper), dark at its gap.
  const cols = 3;
  const rows = 5;
  for (let i = 1; i < cols; i++) {
    const x = x0 + ((x1 - x0) * i) / cols;
    line(g, INK, 2.6, [[x, top], [x, bot]]);
    line(g, '#3a4030', 1.2, [[x, top], [x, bot]]);
  }
  for (let j = 1; j < rows; j++) {
    const y = top + ((bot - top) * j) / rows;
    line(g, INK, 2.6, [[x0, y], [x1, y]]);
    line(g, '#3a4030', 1.2, [[x0, y], [x1, y]]);
  }
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.strokeRect(x0, top, x1 - x0, bot - top);
  g.strokeStyle = OLIVE;
  g.lineWidth = 1.6;
  g.strokeRect(x0, top, x1 - x0, bot - top);
  // Stone lintel and sill (the facade's dressed stone).
  for (const [y, h, w] of [[top - 12, 12, 10], [bot, 7, 8]]) {
    ink(g, STONE, () => g.rect(x0 - w, y, x1 - x0 + w * 2, h), 1.2);
    g.fillStyle = 'rgba(255,230,190,.18)';
    g.fillRect(x0 - w, y + 0.6, x1 - x0 + w * 2, 1.4);
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(x0 - w, y + h - 2, x1 - x0 + w * 2, 2);
    for (let k = 0; k < 8; k++) g.fillRect(x0 - w + r() * (x1 - x0 + w * 2), y + 2 + r() * (h - 4), 1, 1);
  }
  // The drapes: deep oxblood velvet on a brass rail, tied back, light along their folds.
  line(g, '#e6c06a', 2, [[x0 - 20, top - 16], [x1 + 20, top - 16]]);
  for (const [dx, s] of [[x0 - 6, -1], [x1 + 6, 1]]) {
    g.fillStyle = hgrad(g, dx - 14, dx + 14, [[0, '#24090a'], [0.45, '#4e1514'], [0.7, '#3a0f0e'], [1, '#1c0707']]);
    g.beginPath();
    g.moveTo(dx - 10 * s, top - 16);
    g.quadraticCurveTo(dx + 4 * s, (top + bot) / 2 - 10, dx - 2 * s, bot - 6);
    g.quadraticCurveTo(dx - 6 * s, bot + 30, dx + 2 * s, bot + 40);
    g.lineTo(dx + 13 * s, bot + 40);
    g.quadraticCurveTo(dx + 14 * s, (top + bot) / 2, dx + 9 * s, top - 16);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.stroke();
    for (let k = 0; k < 3; k++) line(g, 'rgba(255,160,140,.12)', 0.8, [[dx + (k * 3 - 2) * s, top - 12], [dx + (k * 3 - 4) * s, bot + 34]]);
    ink(g, '#c9a24a', () => g.rect(dx - 3 * s - 2, bot - 8, 6, 3), 0.6);
  }
}
// His private lift (Adrian: at the very left): a riveted steel opening in the brick, brass doors with a gold crown on each leaf and reeded
// edges, the floor dial over them (the needle is live), the call plate beside with its button and key switch (live too).
function liftDoorway(g, r) {
  const [x0, x1] = WR.lift;
  const top = -WR.liftH;
  // The shaft's opening: steel jambs, a riveted lintel.
  ink(g, '#06080a', () => g.rect(x0 - 10, top, x1 - x0 + 20, -top), 1.4);
  for (const x of [x0 - 14, x1 + 4]) {
    g.fillStyle = hgrad(g, x, x + 10, [[0, OLIVE_D], [0.4, OLIVE_L], [1, OLIVE_D]]);
    g.fillRect(x, top - 4, 10, -top + 4);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(x, top - 4, 10, -top + 4);
    for (let y = top + 4; y < -4; y += 10) oval(g, '#7e8c5c', x + 5, y, 0.9, 0.9);
  }
  ink(g, OLIVE, () => g.rect(x0 - 18, top - 18, x1 - x0 + 36, 16), 1.4);
  for (let x = x0 - 14; x < x1 + 16; x += 7) oval(g, '#1a1f12', x, top - 10, 0.9, 0.9);
  g.fillStyle = 'rgba(220,230,180,.18)';
  g.fillRect(x0 - 18, top - 17, x1 - x0 + 36, 1.2);
  // The doors: two brass leaves, a dark seam, reeding, a crown in a ring on each.
  const mid = (x0 + x1) / 2;
  for (const [a, b] of [[x0, mid], [mid, x1]]) {
    g.fillStyle = hgrad(g, a, b, [[0, '#6e5022'], [0.3, '#c9a24a'], [0.55, '#e6c06a'], [0.8, '#a98234'], [1, '#5e431c']]);
    g.fillRect(a, top, b - a, -top);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(a, top, b - a, -top);
    for (let x = a + 4; x < b - 2; x += 4) line(g, 'rgba(60,40,10,.35)', 0.6, [[x, top + 6], [x, -6]]);
    const cx = (a + b) / 2;
    const cy = top + 26;
    oval(g, '#2a1c0c', cx, cy, 9, 9);
    oval(g, '#c9a24a', cx, cy, 7.5, 7.5);
    g.fillStyle = '#3a2810';
    g.beginPath();
    g.moveTo(cx - 4, cy + 3);
    g.lineTo(cx - 4, cy - 2);
    g.lineTo(cx - 2, cy);
    g.lineTo(cx, cy - 4);
    g.lineTo(cx + 2, cy);
    g.lineTo(cx + 4, cy - 2);
    g.lineTo(cx + 4, cy + 3);
    g.closePath();
    g.fill();
    // His reflection's warm smear down the polish.
    g.fillStyle = 'rgba(255,240,200,.16)';
    g.fillRect(a + 5, top + 6, 3, -top - 12);
  }
  line(g, INK, 1.6, [[mid, top], [mid, 0]]);
  // The dial: a brass half moon, V 1 2 3 4 5.
  const [dx, dy] = LIFT_DIAL;
  ink(g, '#2a1c0c', () => g.arc(dx, dy, 22, Math.PI, TAU), 1.2);
  ink(g, '#d9b45a', () => g.arc(dx, dy, 19, Math.PI, TAU), 0.8);
  g.fillStyle = '#efe4c6';
  g.beginPath();
  g.arc(dx, dy, 16, Math.PI, TAU);
  g.fill();
  g.font = FONT(5.5, 800);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#2a1c0c';
  DIAL_MARKS.forEach((m, i) => {
    const a = Math.PI + 0.25 + (i / (DIAL_MARKS.length - 1)) * (Math.PI - 0.5);
    g.fillText(m, dx + Math.cos(a) * 12, dy + Math.sin(a) * 12);
  });
  // The call plate: brass, PRIVATE engraved, a button, a key switch.
  const [px, py] = LIFT_PLATE;
  ink(g, '#b88a3e', () => g.roundRect(px - 7, py - 20, 14, 40, 2), 1);
  g.fillStyle = 'rgba(255,240,200,.25)';
  g.fillRect(px - 5, py - 18, 2, 36);
  oval(g, '#1a1208', px, py + 10, 3.2, 3.2);
  g.fillStyle = '#1a1208';
  g.fillRect(px - 0.6, py + 8, 1.2, 4);
  g.font = FONT(3.4, 800);
  g.fillStyle = '#3a2810';
  g.fillText('PRIVATE', px, py - 14);
  // A step of polished stone at its foot.
  ink(g, '#2a2a26', () => g.rect(x0 - 14, -3, x1 - x0 + 28, 3), 1);
  void r;
}
export const LIFT_DIAL = [(WR.lift[0] + WR.lift[1]) / 2, -WR.liftH - 22];
export const LIFT_PLATE = [WR.lift[1] + 24, -40];
const DIAL_MARKS = ['V', '1', '2', '3', '4', '5'];
// The lift's lobby (second pass, Nov 16): a gold fan behind the dial, his crown high over the doors, deco sconces either side, and brass
// posts with a velvet rope across: private. Mine, unconfirmed.
function liftDressing(g) {
  const cx = (WR.lift[0] + WR.lift[1]) / 2;
  sunburst(g, cx, LIFT_DIAL[1], 24, 46, 15);
  // The crown: gilded, five points, a band of red stones, lit from under.
  const ky = -222;
  glow(g, '255,200,120', cx, ky + 6, 60, 0.25, 40);
  ink(g, '#c9a24a', () => {
    g.moveTo(-22 + cx, ky + 12);
    g.lineTo(-24 + cx, ky - 10);
    g.lineTo(-12 + cx, ky + 1);
    g.lineTo(cx, ky - 16);
    g.lineTo(12 + cx, ky + 1);
    g.lineTo(24 + cx, ky - 10);
    g.lineTo(22 + cx, ky + 12);
    g.closePath();
  }, 1.4);
  g.fillStyle = 'rgba(255,240,190,.35)';
  g.fillRect(cx - 20, ky + 1, 40, 1.4);
  ink(g, '#a98234', () => g.rect(cx - 23, ky + 8, 46, 6), 1);
  for (const dx of [-14, 0, 14]) oval(g, '#a3201c', cx + dx, ky + 11, 2, 2);
  for (const dx of [-24, 0, 24]) oval(g, '#efe4c6', cx + dx, ky + (dx ? -11 : -17), 2.2, 2.2);
  // Sconces: a brass back plate, a frosted fan shade, warm.
  for (const s of [-1, 1]) {
    const x = cx + s * 74;
    const y = -168;
    ink(g, BRASS, () => g.roundRect(x - 4, y - 2, 8, 22, 3), 0.8);
    ink(g, '#f2e2bc', () => {
      g.moveTo(x - 11, y - 14);
      g.lineTo(x + 11, y - 14);
      g.lineTo(x + 5, y + 2);
      g.lineTo(x - 5, y + 2);
      g.closePath();
    }, 1);
    for (const dx of [-5, 0, 5]) line(g, 'rgba(160,110,40,.5)', 0.6, [[x + dx * 0.9, y - 13], [x + dx * 0.45, y + 1]]);
    light(g, '255,214,150', x, y - 6, 16, 0.6);
    glow(g, '255,190,120', x, y + 20, 44, 0.3, 70);
  }
  // Two brass posts and a sagging velvet rope across the doors.
  const [p0, p1] = [WR.lift[0] - 10, WR.lift[1] + 10];
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(p0, -28);
  g.quadraticCurveTo(cx, -10, p1, -28);
  g.stroke();
  g.strokeStyle = '#7a1612';
  g.lineWidth = 2.4;
  g.stroke();
  g.strokeStyle = 'rgba(255,150,130,.3)';
  g.lineWidth = 0.7;
  g.stroke();
  for (const x of [p0, p1]) {
    line(g, INK, 4.4, [[x, -2], [x, -30]]);
    line(g, BRASS_L, 2.2, [[x, -2], [x, -30]]);
    oval(g, INK, x, -32, 3.6, 3.6);
    oval(g, BRASS_L, x, -32, 2.8, 2.8);
    ink(g, BRASS, () => g.ellipse(x, -2, 7, 2, 0, 0, TAU), 0.8);
  }
}
// The lift lobby's dressing: a coat stand with two fedoras and an overcoat, a brass ashtray stand.
function coatStand(g, x0) {
  g.save();
  g.translate(x0, 0);
  g.scale(0.55, 0.55);
  const x = 0;
  line(g, INK, 4, [[x, -2], [x, -132]]);
  line(g, '#5a3a20', 2.4, [[x, -2], [x, -132]]);
  for (const s of [-1, 1]) line(g, '#5a3a20', 2, [[x, -124], [x + s * 12, -116]]);
  for (const s of [-1, 0, 1]) line(g, INK, 2, [[x, -4], [x + s * 14, 0]]);
  // The overcoat, hung by its collar.
  ink(g, '#1a1a20', () => {
    g.moveTo(x - 4, -118);
    g.quadraticCurveTo(x - 16, -90, x - 14, -46);
    g.lineTo(x + 2, -42);
    g.quadraticCurveTo(x + 4, -90, x + 4, -118);
    g.closePath();
  }, 1.1);
  line(g, 'rgba(255,255,255,.08)', 1, [[x - 8, -110], [x - 11, -50]]);
  // Two fedoras on the hooks.
  for (const [hx, hy, c] of [[x + 12, -120, '#2a2420'], [x, -138, '#3a3026']]) {
    ink(g, c, () => g.ellipse(hx, hy, 11, 2.6, 0, 0, TAU), 0.9);
    ink(g, c, () => g.roundRect(hx - 6.5, hy - 8, 13, 8, [4, 4, 0, 0]), 0.9);
    g.fillStyle = '#8a1a16';
    g.fillRect(hx - 6.5, hy - 2.6, 13, 1.6);
  }
  g.restore();
}
function ashStand(g, x) {
  line(g, INK, 3.4, [[x, -2], [x, -40]]);
  line(g, '#b88a3e', 1.6, [[x, -2], [x, -40]]);
  ink(g, '#b88a3e', () => g.ellipse(x, -2, 8, 2, 0, 0, TAU), 0.8);
  ink(g, '#c9a24a', () => g.ellipse(x, -41, 9, 2.6, 0, 0, TAU), 0.9);
  oval(g, '#1a1612', x, -42, 6, 1.2);
}

export function bakeWarRoom(px) {
  // Up to -500 for the roof's tank and chimney (factory.js).
  const box = [WR.LX - 70, -500, WR.R + 520 - (WR.LX - 70), 940];
  const k = Math.min(px, 4400 / box[2]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(2102);
  const x0 = WR.LX;
  const x1 = WR.R;
  const cols = [122, 560, 710, 860, 1010, 1160];
  // The night over everything: past the window at the right, over the roof, and below for the long fall.
  nightOut(g, r, box[0], box[1], box[0] + box[2], 160, [WR.R + 300, -300]);
  g.fillStyle = vgrad(g, 160, 440, [[0, '#16264c'], [0.5, '#0a1226'], [1, '#020306']]);
  g.fillRect(box[0], 160, box[2], 280);
  // Far below, the town's lights in the valley.
  for (let i = 0; i < 90; i++) {
    const x = WR.R + 30 + r() * 480;
    const y = 120 + r() * 120;
    glow(g, '255,190,120', x, y, 3 + r() * 4, 0.35);
    g.fillStyle = 'rgba(255,214,150,.9)';
    g.fillRect(x, y, 1, 1);
  }
  // ---------- The roof: Area 1's own ----------
  // Nov 30 (Adrian: the card's wide shot showed a roof unlike the one you blew): factory.js's roof (deck, tank, motor house, cowls,
  // crates, chimney, cornice) fitted end to end over the room, its things standing on DECK, the cornice's foot on the ceiling;
  // painted on its own canvas so the night grade lands on it and not the sky. The lantern is the room's own, drawn next.
  {
    const s = (x1 - x0 + 80) / (FACADE_W + 16);
    const top = ON - 180;
    const bot = ROOF + 14;
    const rc = canvas((FACADE_W + 40) * s * k, (bot - top) * s * k);
    const h = rc.getContext('2d');
    h.scale(s * k, s * k);
    h.translate(20, -top);
    paintRoofOnly(h);
    h.setTransform(1, 0, 0, 1, 0, 0);
    h.globalCompositeOperation = 'source-atop';
    h.fillStyle = vgrad(h, 0, rc.height, [[0, 'rgba(10,14,34,.5)'], [1, 'rgba(6,9,24,.6)']]);
    h.fillRect(0, 0, rc.width, rc.height);
    g.drawImage(rc, x0 - 44 - 12 * s, WR.CEIL + (top - ROOF) * s, rc.width / k, rc.height / k);
  }
  // The lantern (factory.js `lantern`) from inside: its well through the girders lined in walnut, the hipped wired glass over it with the
  // night through it, steel glazing bars, snow on the bars' feet and the ridge, the little gold crown up top.
  {
    const [l0, l1, r0, r1] = WR.lantern;
    const face = [[l0, DECK], [l1, DECK], [r1, WR.RIDGE], [r0, WR.RIDGE]];
    g.save();
    g.beginPath();
    poly(g, face);
    g.clip();
    nightOut(g, r, l0, WR.RIDGE - 10, l1, DECK + 10, [l0 + 40, WR.RIDGE + 20]);
    g.fillStyle = 'rgba(150,180,220,.08)';
    g.fillRect(l0, WR.RIDGE, l1 - l0, DECK - WR.RIDGE);
    for (let x = l0 - 60; x < l1 + 60; x += 5) {
      line(g, 'rgba(200,214,236,.09)', 0.5, [[x, DECK], [x + 40, WR.RIDGE]]);
      line(g, 'rgba(200,214,236,.07)', 0.5, [[x, DECK], [x - 40, WR.RIDGE]]);
    }
    g.restore();
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const a = [mix(l0, l1, u), DECK];
      const b = [mix(r0, r1, u), WR.RIDGE];
      line(g, INK, 3, [a, b]);
      line(g, '#4a505a', 1.4, [a, b]);
      oval(g, 'rgba(236,242,250,.9)', a[0], DECK - 1, 3.4, 1.6);
    }
    const midY = (DECK + WR.RIDGE) / 2;
    line(g, INK, 2.6, [[mix(l0, r0, 0.5), midY], [mix(l1, r1, 0.5), midY]]);
    line(g, '#4a505a', 1.2, [[mix(l0, r0, 0.5), midY], [mix(l1, r1, 0.5), midY]]);
    g.beginPath();
    poly(g, face);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    ink(g, '#3a3e46', () => g.rect(r0 - 3, WR.RIDGE - 4, r1 - r0 + 6, 5), 1);
    oval(g, 'rgba(236,242,250,.95)', (r0 + r1) / 2, WR.RIDGE - 5, (r1 - r0) / 2 + 4, 2.4);
    const cx = (r0 + r1) / 2 + 30;
    const cy = WR.RIDGE - 12;
    ink(g, '#c9a24a', () => {
      g.moveTo(cx - 6, cy + 2);
      g.lineTo(cx - 6, cy - 4);
      g.lineTo(cx - 3, cy - 1);
      g.lineTo(cx, cy - 7);
      g.lineTo(cx + 3, cy - 1);
      g.lineTo(cx + 6, cy - 4);
      g.lineTo(cx + 6, cy + 2);
      g.closePath();
    }, 0.9);
    // The well: walnut lining with a brass edge, through the roof's depth.
    for (const [a, s] of [[l0, 1], [l1, -1]]) {
      ink(g, WAL, () => g.rect(a - (s > 0 ? 8 : 0), DECK, 8, WR.CEIL - DECK), 1);
      line(g, BRASS, 1, [[a, DECK], [a, WR.CEIL]]);
    }
  }
  // ---------- The walls ----------
  brickIn(g, r, x0, WR.CEIL, x1, 0);
  // The end wall at the far left, cut through: thick brick, dark.
  g.fillStyle = '#0a0705';
  g.fillRect(x0 - 44, WR.CEIL, 44, 440 - WR.CEIL);
  for (let y = WR.CEIL; y < 440; y += 7) line(g, 'rgba(255,200,150,.04)', 0.6, [[x0 - 44, y], [x0, y]]);
  line(g, INK, 2, [[x0, WR.CEIL], [x0, 0]]);
  // His wainscot: walnut panels to a brass rail, broken at the door and the lift.
  const WAIN = -100;
  for (let x = x0; x < x1; x += 76) {
    const a = x;
    const b = Math.min(x1, x + 76);
    panel(g, r, a, WAIN, b - a, -WAIN, true);
  }
  g.fillStyle = BRASS;
  g.fillRect(x0, WAIN - 3, x1 - x0, 3);
  g.fillStyle = 'rgba(255,230,170,.35)';
  g.fillRect(x0, WAIN - 3, x1 - x0, 0.8);
  ink(g, '#120a06', () => g.rect(x0, -8, x1 - x0, 8), 1);
  g.fillStyle = 'rgba(217,180,90,.4)';
  g.fillRect(x0, -8, x1 - x0, 0.8);
  // Shade baked on the brick (Adrian, Nov 17: flat, no shadows): dark up under the girder, dark down at the wall's foot, water stains
  // under the windows' sills, and each column's shadow thrown away from the lamp nearest it.
  g.fillStyle = vgrad(g, WR.CEIL + 20, WR.CEIL + 90, [[0, 'rgba(2,1,1,.6)'], [1, 'rgba(2,1,1,0)']]);
  g.fillRect(x0, WR.CEIL + 20, x1 - x0, 70);
  g.fillStyle = vgrad(g, -22, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(x0, -22, x1 - x0, 22);
  for (const [a, b] of WR.windows) {
    for (let k = 0; k < 4; k++) {
      const sx = a + 6 + r() * (b - a - 12);
      g.fillStyle = vgrad(g, -110, -40 - r() * 30, [[0, 'rgba(10,6,4,.3)'], [1, 'rgba(10,6,4,0)']]);
      g.fillRect(sx, -110, 2 + r() * 4, 70);
    }
  }
  for (const cx of cols) {
    const lx = [...WR.lamps, 135, 1173].reduce((m, l) => (Math.abs(l - cx) < Math.abs(m - cx) ? l : m));
    const s = cx >= lx ? 1 : -1;
    g.fillStyle = hgrad(g, cx + s * 9, cx + s * 52, [[0, 'rgba(2,1,1,.5)'], [1, 'rgba(2,1,1,0)']]);
    g.fillRect(Math.min(cx + s * 9, cx + s * 52), WR.CEIL + 24, 43, -WR.CEIL - 24);
  }
  // The steel: columns and the girder with its knee braces, the lamps on the columns.
  girder(g, x0, x1, cols);
  for (const x of cols) column(g, x, WR.CEIL + 22, 0);
  for (const x of [122, 1160]) bulkhead(g, x + 13, -160);
  // The windows (facade's kind), bigger inside.
  for (const [a, b] of WR.windows) steelWindow(g, r, a, b, -192, -116, a === WR.windows[2][0] ? [(a + b) / 2 + 8, -172] : null);
  // The door on the left: walnut double doors in a steel frame, brass push plates.
  {
    const [a, b] = WR.door;
    const H = WR.doorH;
    ink(g, OLIVE_D, () => g.rect(a - 6, -H - 6, b - a + 12, H + 6), 1.4);
    for (const [p, q] of [[a, (a + b) / 2], [(a + b) / 2, b]]) panel(g, r, p + 1, -H, q - p - 2, H, false);
    for (const [p, q] of [[a, (a + b) / 2], [(a + b) / 2, b]]) {
      g.strokeStyle = 'rgba(217,180,90,.5)';
      g.lineWidth = 0.7;
      g.strokeRect(p + 4, -H + 4, q - p - 8, H * 0.42);
      g.strokeRect(p + 4, -H * 0.5, q - p - 8, H * 0.42);
    }
    for (const x of [(a + b) / 2 - 4, (a + b) / 2 + 2]) ink(g, BRASS, () => g.rect(x, -44, 2, 12), 0.6);
    line(g, INK, 1.4, [[(a + b) / 2, -H], [(a + b) / 2, 0]]);
    for (let x = a - 4; x < b + 6; x += 6) oval(g, '#7e8c5c', x, -H - 3, 0.8, 0.8);
    // Brass kick plates, and a gold fan over the frame.
    for (const [p, q] of [[a, (a + b) / 2], [(a + b) / 2, b]]) ink(g, BRASS, () => g.rect(p + 3, -9, q - p - 6, 7), 0.6);
    sunburst(g, (a + b) / 2, -H - 6, 5, 22, 11);
  }
  // His lift (the left end), the lobby's coat stand and ashtray.
  liftDoorway(g, r);
  liftDressing(g);
  coatStand(g, 92);
  ashStand(g, 314);
  // The vent low in the wainscot (the grille over it is live: it comes off). Dec 7 (Adrian): Area 18's look, a riveted steel collar.
  ventCollar(g, [...WR.vent, ...WR.ventY], 6);
  // The board: The Boss's list, cork in a gold frame, twenty numbered cards on red string, no faces, no names, 20 down to 1, the 1 a "?".
  {
    const [x, y, w, h] = WR.board;
    ink(g, '#1a1009', () => g.rect(x - 8, y - 8, w + 16, h + 16), 2);
    g.strokeStyle = GOLDL;
    g.lineWidth = 1.2;
    g.strokeRect(x - 5, y - 5, w + 10, h + 10);
    g.fillStyle = '#5a3e24';
    g.fillRect(x, y, w, h);
    for (let k2 = 0; k2 < 900; k2++) {
      g.fillStyle = r() < 0.5 ? 'rgba(30,18,8,.35)' : 'rgba(150,110,70,.25)';
      g.fillRect(x + r() * w, y + r() * h, 1, 1);
    }
    // The title (Adrian, Nov 17: the board was too bare): PARCADEMY stencilled on a strip of card tacked across the top.
    g.save();
    g.translate(x + w / 2, y + 9);
    g.rotate(-0.012);
    ink(g, '#e6dcc0', () => g.rect(-62, -7, 124, 14), 0.8);
    g.fillStyle = 'rgba(120,90,50,.18)';
    g.fillRect(-62, 3, 124, 4);
    g.fillStyle = '#1e1712';
    g.font = FONT(10, 800);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.letterSpacing = '3px';
    g.fillText('PARCADEMY', 1.5, 0.8);
    g.letterSpacing = '0px';
    for (const s of [-1, 1]) oval(g, '#c22a22', s * 56, -3.5, 1.6, 1.6);
    g.restore();
    const rows = [[1], [2, 3], [4, 5, 6], [7, 8, 9, 10, 11], [12, 13, 14, 15, 16, 17, 18, 19, 20].slice(0, 9)];
    const spots = new Map();
    rows.forEach((row, i) => {
      const cy = y + 32 + (i * (h - 46)) / 4;
      row.forEach((n, j) => spots.set(n, [x + w / 2 + (j - (row.length - 1) / 2) * (w / (row.length + 0.6)), cy]));
    });
    // Notes pinned in the empty corners, tied to the cards by string: what his men know about the ones on it. Words mine but Adrian's
    // three ("The Mechanic", "The Titan", "Unknown").
    const notes = [
      { x: x + 26, y: y + 40, w: 30, h: 34, a: -0.06, photo: true, text: 'UNKNOWN', to: 2 },
      { x: x + 30, y: y + 82, w: 40, h: 16, a: 0.05, text: 'THE TITAN', to: 7 },
      { x: x + w - 30, y: y + 38, w: 42, h: 22, a: 0.07, text: 'THE MECHANIC', gear: true, to: 3 },
      { x: x + w - 26, y: y + 78, w: 34, h: 26, a: -0.04, clip: true, to: 11 },
      { x: x + 70, y: y + 22, w: 28, h: 12, a: 0.1, text: 'WHO?', red: true, to: 1 },
    ];
    g.strokeStyle = 'rgba(163,32,28,.85)';
    g.lineWidth = 0.7;
    for (const n of notes) {
      const [tx, ty] = spots.get(n.to);
      g.beginPath();
      g.moveTo(n.x, n.y - n.h / 2 + 1.5);
      g.quadraticCurveTo((n.x + tx) / 2, (n.y + ty) / 2 + 8, tx, ty - 8);
      g.stroke();
    }
    for (const n of notes) {
      g.save();
      g.translate(n.x, n.y);
      g.rotate(n.a);
      oval(g, 'rgba(0,0,0,.3)', 1.5, 1.5, n.w / 2 + 1, n.h / 2 + 1);
      ink(g, n.photo ? '#ece6d6' : n.clip ? '#d8d0bc' : '#efe2b8', () => g.rect(-n.w / 2, -n.h / 2, n.w, n.h), 0.7);
      if (n.photo) {
        // A grainy photo: a figure in a hat by a lamp post, his face scratched out.
        g.fillStyle = '#2a2622';
        g.fillRect(-n.w / 2 + 2.5, -n.h / 2 + 2.5, n.w - 5, n.h - 12);
        g.fillStyle = '#4a443c';
        g.fillRect(-n.w / 2 + 2.5, -n.h / 2 + 14, n.w - 5, n.h - 23.5);
        oval(g, '#0e0c0a', 2, -6, 4, 4);
        g.fillStyle = '#0e0c0a';
        g.fillRect(-2.5, -3, 9, 9);
        g.fillRect(-4, -10.5, 12, 1.6);
        g.fillRect(-1, -13, 6, 3);
        line(g, '#a3201c', 1, [[-2, -9], [6, -3]]);
        line(g, '#a3201c', 1, [[6, -9], [-2, -3]]);
      }
      if (n.clip) {
        // A newspaper clipping: a headline bar and columns of grey lines.
        g.fillStyle = '#2a2622';
        g.fillRect(-n.w / 2 + 2, -n.h / 2 + 2.5, n.w - 4, 3);
        g.fillStyle = 'rgba(40,36,32,.55)';
        for (let k = 0; k < 6; k++) {
          g.fillRect(-n.w / 2 + 2, -n.h / 2 + 8 + k * 2.6, n.w / 2 - 3, 0.9);
          g.fillRect(1, -n.h / 2 + 8 + k * 2.6, n.w / 2 - 3, 0.9);
        }
        g.beginPath();
        g.ellipse(-6, 2, 8, 4, 0, 0, TAU);
        g.strokeStyle = '#a3201c';
        g.lineWidth = 0.7;
        g.stroke();
      }
      if (n.gear) {
        g.strokeStyle = '#3a2c20';
        g.lineWidth = 0.7;
        g.beginPath();
        g.arc(-n.w / 2 + 7, 2, 3.4, 0, TAU);
        g.stroke();
        for (let k = 0; k < 8; k++) line(g, '#3a2c20', 0.7, [[-n.w / 2 + 7 + Math.cos(k) * 3.4, 2 + Math.sin(k) * 3.4], [-n.w / 2 + 7 + Math.cos(k) * 5, 2 + Math.sin(k) * 5]]);
      }
      if (n.text) {
        g.fillStyle = n.red ? '#8a1a16' : '#241c16';
        // The gear note's words sit right of its gear, on the paper (Adrian, Dec 6: THE MECHANIC ran off the card).
        g.font = FONT(n.photo ? 4.2 : n.gear ? 3.4 : n.text.length > 9 ? 4.6 : 5.4, 800);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        if (n.gear) g.fillText(n.text, 5, -3, n.w - 16);
        else g.fillText(n.text, 0, n.photo ? n.h / 2 - 4.5 : 0.5);
        if (n.gear) {
          g.fillStyle = 'rgba(36,28,22,.5)';
          g.fillRect(-4, 2, 20, 0.7);
          g.fillRect(-4, 5, 15, 0.7);
        }
      }
      oval(g, '#c22a22', 0, -n.h / 2 + 1.5, 1.5, 1.5);
      g.restore();
    }
    g.strokeStyle = '#a3201c';
    g.lineWidth = 0.9;
    for (const [n, [cx, cy]] of spots) {
      if (n === 1) continue;
      const up = n <= 3 ? 1 : n <= 6 ? 2 + ((n - 4) % 2) : n <= 11 ? 4 + ((n - 7) % 3) : 7 + ((n - 12) % 5);
      const [ux, uy] = spots.get(up);
      g.beginPath();
      g.moveTo(cx, cy - 6);
      g.quadraticCurveTo((cx + ux) / 2, (cy + uy) / 2 + 6, ux, uy + 6);
      g.stroke();
    }
    for (const [n, [cx, cy]] of spots) {
      g.save();
      g.translate(cx, cy);
      g.rotate((r() - 0.5) * 0.12);
      oval(g, 'rgba(0,0,0,.3)', 1.4, 1.6, 9, 10);
      ink(g, n === 1 ? '#efe4c8' : '#e9dfc4', () => g.rect(-9, -10, 18, 20), 0.8);
      g.fillStyle = n === 1 ? '#8a1a16' : '#2a2018';
      g.font = FONT(n === 1 ? 13 : 9, 800);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(n === 1 ? '?' : String(n), 0, 1);
      oval(g, '#c22a22', 0, -9, 1.6, 1.6);
      g.restore();
    }
    // A brass picture light over it.
    ink(g, BRASS, () => g.roundRect(x + w / 2 - 40, y - 14, 80, 5, 3), 0.9);
    glow(g, '255,214,160', x + w / 2, y + 30, w * 0.6, 0.3, 60);
  }
  // A map of the mountain behind the head of the table, pins in it.
  {
    ink(g, '#1a1009', () => g.rect(156, -190, 82, 64), 1.4);
    g.fillStyle = '#c9b48a';
    g.fillRect(160, -186, 74, 56);
    for (let k2 = 0; k2 < 9; k2++) oval(g, 'rgba(90,70,40,.5)', 164 + r() * 64, -180 + r() * 44, 4 + r() * 10, 2 + r() * 6, r() * 3);
    for (let k2 = 0; k2 < 6; k2++) oval(g, '#a3201c', 164 + r() * 64, -180 + r() * 44, 1.2, 1.2);
  }
  // ---------- The floor ----------
  // Nov 22 (2.5D, Adrian: Area 2 like Area 1): wide old factory boards, oiled dark and polished, their top seen from above from the
  // wall's foot (WR.back) to the near edge (WR.front), everyone on its middle line (y 0); five courses with butt joints, the lamps and
  // windows in the polish, grain; the near edge catching the light; the cut under it plain (no hatching).
  const fb = WR.back;
  const ff = WR.front;
  const fd = ff - fb;
  g.fillStyle = vgrad(g, fb, ff, [[0, '#1c1008'], [0.45, '#2e1c0e'], [1, '#3e2714']]);
  g.fillRect(x0, fb, x1 - x0, fd);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x0, fb, x1 - x0, 1.6);
  for (let k2 = 1; k2 < 5; k2++) line(g, 'rgba(0,0,0,.5)', 0.6, [[x0, fb + (fd * k2) / 5], [x1, fb + (fd * k2) / 5]]);
  for (let row = 0; row < 5; row++) {
    for (let x = x0 + r() * 120; x < x1; x += 90 + r() * 120) line(g, 'rgba(0,0,0,.42)', 0.6, [[x, fb + (fd * row) / 5], [x, fb + (fd * (row + 1)) / 5]]);
  }
  // The lamps and windows in the polish.
  for (const x of WR.lamps) {
    glow(g, '255,200,130', x, 0, 52, 0.32, fd * 0.42);
    glow(g, '255,214,160', x, -1, 18, 0.4, fd * 0.18);
  }
  for (const [a, b] of WR.windows) glow(g, '170,190,230', (a + b) / 2, fb + fd * 0.3, (b - a) / 2, 0.18, fd * 0.3);
  for (let k2 = 0; k2 < 320; k2++) {
    const gx = x0 + r() * (x1 - x0);
    const gy = fb + 0.8 + r() * (fd - 1.6);
    line(g, r() < 0.5 ? 'rgba(0,0,0,.22)' : 'rgba(255,214,170,.06)', 0.4, [[gx, gy], [gx + 8 + r() * 24, gy + (r() - 0.5) * 0.6]]);
  }
  g.fillStyle = 'rgba(255,220,170,.24)';
  g.fillRect(x0, ff - 1, x1 - x0, 1);
  // The floor's cut and the storeys below it, dark, to the yard (for the long fall past the window).
  g.fillStyle = '#0e0806';
  g.fillRect(x0 - 44, ff, x1 - x0 + 80, 40 - ff);
  g.fillStyle = 'rgba(255,200,150,.1)';
  g.fillRect(x0 - 44, ff, x1 - x0 + 80, 0.8);
  g.fillStyle = vgrad(g, 40, 440, [[0, '#0b0807'], [1, '#020202']]);
  g.fillRect(x0 - 44, 40, x1 - x0 + 80, 400);
  for (let s = 1; s <= 3; s++) {
    const y = 40 + s * 110 - 26;
    ink(g, '#120c0a', () => g.rect(x0 - 44, y, x1 - x0 + 80, 10), 0.8);
    // A faint lit window per storey on the facade's edge.
    glow(g, '255,190,120', x1 - 40, y - 50, 60, 0.12, 30);
  }
  // The outer wall below the window and above it, cut through like the far end's: dark section, its outside face the facade's render in
  // moonlight, the olive band at each floor sticking out with snow on it (factory.js), all of it going down into the dark.
  {
    const fx0 = x1 - 4;
    const fx1 = x1 + 22;
    for (const [y0, y1] of [[0, 440]]) {
      g.fillStyle = '#0a0705';
      g.fillRect(fx0, y0, fx1 - fx0, y1 - y0);
      for (let y = y0; y < y1; y += 7) line(g, 'rgba(255,200,150,.04)', 0.6, [[fx0, y], [fx1, y]]);
      g.fillStyle = '#5e5a50';
      g.fillRect(fx1 - 2.4, y0, 2.4, y1 - y0);
      g.fillStyle = 'rgba(160,180,215,.3)';
      g.fillRect(fx1 - 0.8, y0, 0.8, y1 - y0);
    }
    for (let s = 0; s <= 3; s++) {
      const y = 14 + s * 110;
      ink(g, OLIVE, () => g.rect(fx1 - 2, y, 7, 6), 0.9);
      oval(g, 'rgba(236,242,250,.85)', fx1 + 2, y - 0.6, 4.5, 1.6);
      glow(g, '255,190,120', fx1 + 6, y + 40, 22, 0.1, 40);
    }
    g.fillStyle = vgrad(g, 120, 440, [[0, 'rgba(2,2,4,0)'], [1, 'rgba(2,2,4,.95)']]);
    g.fillRect(fx0 - 4, 120, fx1 - fx0 + 30, 320);
  }
  // The big rug under the table and a runner from the lift to the head of it (Adrian, Nov 17: they read as cut off at their ends), each
  // finished all round: bound, its gold border turning the corners, tassels off both ends onto the boards, a gap of floor between.
  rug(g, r, 386, 984, WR.back + 3.5, WR.front - 3);
  rug(g, r, -52, 346, WR.back + 3.5, WR.front - 3);
  // The table's shadow on the rug and the boards under it (the lamps are right over it), and the floor's dark along the wall's foot.
  glow(g, '0,0,0', (WR.table[0] + WR.table[1]) / 2, 1, (WR.table[1] - WR.table[0]) / 2 + 40, 0.7, 15);
  glow(g, '0,0,0', (WR.table[0] + WR.table[1]) / 2, 0, (WR.table[1] - WR.table[0]) / 2, 0.5, 9);
  // ---------- Light ----------
  // Warm pools on the brick round the lamps, the corners and the ceiling falling into the dark.
  for (const x of WR.lamps) glow(g, '255,186,110', x, -125, 190, 0.16, 140);
  glow(g, '0,0,0', x0 - 10, -125, 130, 0.45, 260);
  for (const x of [-74, 74]) glow(g, '255,190,120', x, -125, 90, 0.2, 110);
  glow(g, '0,0,0', WR.lantern[0] - 260, WR.CEIL + 30, 260, 0.35, 70);
  glow(g, '0,0,0', WR.lantern[1] + 240, WR.CEIL + 30, 240, 0.35, 70);
  // Moonlight down the lantern's well onto the table.
  glow(g, '170,190,230', WR.hole, -120, 120, 0.12, 200);
  // The head of the table: his chair, tall, buttoned leather, empty (mine). The captains' chairs behind the table.
  chair(g, 386, 1.25, true);
  for (const x of CHAIRS) chair(g, x, 1);
  // The drinks cart by the window.
  cart(g, WR.cart);
  return { c, box };
}
// A rug seen nearly edge on over [a, b], finished: a dark binding, the gold border inset all round, a row of medallions in the field, the
// pile's sheen, cream tassels off both ends, a soft shadow along its front edge.
// Nov 22 (2.5D): [ya, yb] where it lies on the floor's top, seen from above; drawn at its old size and squashed to fit.
function rug(g, r, a, b, ya = 2, yb = 13.6) {
  g.save();
  g.translate(0, ya);
  g.scale(1, (yb - ya) / 11.6);
  g.translate(0, -2);
  const y0 = 2;
  const y1 = 13.6;
  glow(g, '0,0,0', (a + b) / 2, y1 + 0.5, (b - a) / 2 + 8, 0.45, 2.5);
  for (const [e, s] of [[a, -1], [b, 1]]) {
    for (let y = y0 + 1.2; y < y1 - 0.6; y += 1.25) line(g, `rgba(226,206,164,${0.6 + r() * 0.3})`, 0.55, [[e, y], [e + s * (2.4 + r() * 1.8), y + 0.4 + r() * 0.6]]);
  }
  ink(g, '#4a1210', () => g.roundRect(a, y0, b - a, y1 - y0, 1.4), 0.9);
  g.fillStyle = '#2a0907';
  g.fillRect(a + 0.8, y0 + 0.8, b - a - 1.6, 0.9);
  g.fillRect(a + 0.8, y1 - 1.7, b - a - 1.6, 0.9);
  g.strokeStyle = GOLDL;
  g.lineWidth = 0.7;
  g.strokeRect(a + 2.4, y0 + 2.2, b - a - 4.8, y1 - y0 - 4.4);
  g.strokeStyle = 'rgba(217,180,90,.35)';
  g.lineWidth = 0.4;
  g.strokeRect(a + 3.6, y0 + 3.3, b - a - 7.2, y1 - y0 - 6.6);
  // Medallions down the field, and a corner piece at each end.
  for (let x = a + 14; x < b - 14; x += 18) {
    g.fillStyle = 'rgba(14,4,3,.4)';
    g.beginPath();
    g.ellipse(x, (y0 + y1) / 2, 4.2, 1.8, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(217,180,90,.3)';
    g.fillRect(x - 0.6, (y0 + y1) / 2 - 0.5, 1.2, 1);
  }
  for (const e of [a + 6, b - 6]) {
    g.fillStyle = 'rgba(217,180,90,.4)';
    g.beginPath();
    g.moveTo(e, y0 + 4);
    g.lineTo(e + 2, (y0 + y1) / 2);
    g.lineTo(e, y1 - 4);
    g.lineTo(e - 2, (y0 + y1) / 2);
    g.closePath();
    g.fill();
  }
  g.fillStyle = 'rgba(255,220,170,.07)';
  for (let x = a + 2; x < b - 2; x += 3) if (r() < 0.3) g.fillRect(x, y0 + 1, 1, y1 - y0 - 2);
  g.fillStyle = 'rgba(255,200,160,.14)';
  g.fillRect(a + 1, y0 + 0.3, b - a - 2, 0.6);
  g.restore();
}
// Where the seated captains' chairs are (behind the table).
export const CHAIRS = [496, 612, 728, 846];
function chair(g, x, s = 1, head = false) {
  const h = 64 * s;
  glow(g, '0,0,0', x, -1, 20 * s, 0.5, 3.5);
  ink(g, '#2a110c', () => g.roundRect(x - 14 * s, -h, 28 * s, h - 14, 6), 1.6);
  g.fillStyle = hgrad(g, x - 14 * s, x + 14 * s, [[0, 'rgba(255,200,160,.1)'], [0.4, 'rgba(255,200,160,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x - 13 * s, -h + 2, 26 * s, h - 18);
  for (let yy = -h + 12; yy < -22; yy += 12) for (let xx = -6; xx <= 6; xx += 6) {
    oval(g, '#170805', x + xx * s, yy, 1.1, 1.1);
    oval(g, 'rgba(255,200,160,.12)', x + xx * s - 0.4, yy - 0.5, 0.5, 0.5);
  }
  if (head) {
    ink(g, BRASS, () => g.rect(x - 15 * s, -h - 2, 30 * s, 3), 0.8);
    sunburst(g, x, -h + 2, 2, 7, 5);
  }
  ink(g, '#1a0a07', () => g.rect(x - 15 * s, -15, 30 * s, 5), 1.2);
  for (let xx = x - 14 * s; xx < x + 14 * s; xx += 3) oval(g, BRASS, xx, -15, 0.6, 0.6);
  for (const dx of [-11, 11]) line(g, '#120705', 3, [[x + dx * s, -10], [x + dx * s * 1.1, 0]]);
}
function cart(g, x) {
  ink(g, BRASS, () => g.rect(x - 26, -40, 52, 3), 0.8);
  ink(g, BRASS, () => g.rect(x - 26, -14, 52, 3), 0.8);
  for (const dx of [-24, 24]) line(g, BRASS, 2, [[x + dx, -42], [x + dx, -4]]);
  for (const dx of [-24, 24]) oval(g, INK, x + dx, -2, 3, 3);
  for (const [dx, c, hh] of [[-16, '#3a5a2a', 22], [-6, '#6a2a14', 26], [6, '#c9a86a', 18], [16, '#2a3a4a', 24]]) {
    ink(g, c, () => g.roundRect(x + dx - 3, -40 - hh, 6, hh, 2), 0.7);
    ink(g, c, () => g.rect(x + dx - 1.2, -40 - hh - 6, 2.4, 7), 0.6);
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.fillRect(x + dx - 2, -40 - hh + 3, 1, hh - 6);
    ink(g, '#e8dcc0', () => g.rect(x + dx - 2.4, -40 - hh * 0.55, 4.8, 5), 0.4);
  }
  for (const dx of [-14, 0, 14]) ink(g, 'rgba(220,235,245,.4)', () => g.rect(x + dx - 3, -22, 6, 8), 0.6);
  ink(g, '#c9a24a', () => g.rect(x - 22, -12, 10, 8), 0.6);
}

// The long table (drawn over the seated men). Nov 22 (2.5D, Adrian: "make the table feel like a table"): a block 24 deep (ZT each way)
// standing on the floor's middle, its top seen from above (`drawTop`): a walnut rim round a green leather field with a brass inlay, the
// lamps' sheen in the leather, papers, a map, banded cash, ashtrays and rings lying on it; the decanter and tumblers standing at its back;
// the front (on its near plane): the walnut edge with its brass lip (the brightest line), the apron with its gold inlay, three carved
// legs; three darker legs at the back; the end facing the middle of the screen drawn live. You stand on its top's middle line (WR.top).
const ZT = 12;
const WR_VY = roomVY(0);
let tableC = null;
function tableParts(px) {
  const k = Math.min(px, 3);
  if (tableC && tableC.k === k) return tableC;
  const [x0, x1] = WR.table;
  const T = WR.top;
  const bake = (box, paint) => {
    const c = canvas(box[2] * k, box[3] * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    return c;
  };
  // The top, flat from above: x across, row 0 its back edge, row 2 * ZT its front.
  const top = bake([x0 - 4, 0, x1 - x0 + 8, 2 * ZT], (g) => {
    const r = seeded(77);
    const D = 2 * ZT;
    g.fillStyle = vgrad(g, 0, D, [[0, '#2a170b'], [1, '#4a2a14']]);
    g.fillRect(x0 - 4, 0, x1 - x0 + 8, D);
    for (let x = x0; x < x1; x += 7 + r() * 9) line(g, 'rgba(0,0,0,.18)', 0.4, [[x, 0.4], [x + 3, 2.2]]);
    g.fillStyle = vgrad(g, 3, D - 3, [[0, '#17291c'], [0.55, '#1f3a27'], [1, '#26462f']]);
    g.fillRect(x0 + 4, 3, x1 - x0 - 8, D - 6);
    g.strokeStyle = BRASS;
    g.lineWidth = 0.6;
    g.strokeRect(x0 + 5.2, 4, x1 - x0 - 10.4, D - 8);
    // The lamps' sheen in the leather.
    for (const lx of WR.lamps) if (lx > x0 && lx < x1) glow(g, '200,240,210', lx, D * 0.45, 60, 0.16, D * 0.3);
    // Lying on it: papers, the map, banded cash, ashtrays and the rings glasses left.
    for (let i = 0; i < 9; i++) {
      const px0 = x0 + 30 + r() * (x1 - x0 - 90);
      g.save();
      g.translate(px0, 5 + r() * (D - 12));
      g.rotate((r() - 0.5) * 0.5);
      ink(g, '#e2d6b8', () => g.rect(-9, -5, 18 + r() * 8, 10 + r() * 3), 0.4);
      for (let l = -3; l < 4; l += 1.6) line(g, 'rgba(60,50,40,.35)', 0.3, [[-7, l], [7, l]]);
      g.restore();
    }
    g.save();
    g.translate(x0 + 420, D * 0.5);
    g.rotate(0.04);
    ink(g, '#cdbf98', () => g.rect(-30, -8, 60, 15), 0.5);
    line(g, 'rgba(90,70,40,.55)', 0.5, [[-24, 3], [-10, -3], [4, 1], [20, -4]]);
    oval(g, '#b8261c', 6, -1, 1.4, 1.4);
    oval(g, '#b8261c', -14, 2, 1.4, 1.4);
    g.restore();
    for (const [cx, cy] of [[x0 + 300, 6], [x0 + 316, 8], [x0 + 308, 14]]) {
      ink(g, '#4e6a3c', () => g.rect(cx - 6, cy - 3, 12, 6), 0.4);
      g.fillStyle = '#e8dcc0';
      g.fillRect(cx - 1, cy - 3, 2, 6);
    }
    for (const x of [x0 + 150, x0 + 470]) {
      oval(g, '#2a2a30', x, D * 0.62, 6, 4);
      oval(g, '#121216', x, D * 0.62, 4, 2.6);
      line(g, '#d8d0c0', 0.8, [[x + 2, D * 0.62], [x + 7, D * 0.62 - 1]]);
    }
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = 'rgba(150,110,60,.25)';
      g.lineWidth = 0.5;
      g.beginPath();
      g.ellipse(x0 + 60 + r() * (x1 - x0 - 120), 6 + r() * (D - 12), 3, 2, 0, 0, TAU);
      g.stroke();
    }
    // The rim's back edge in shadow; its front lip brass, the brightest line.
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(x0 - 4, 0, x1 - x0 + 8, 1.2);
    g.fillStyle = BRASS;
    g.fillRect(x0 - 4, D - 1.4, x1 - x0 + 8, 1.4);
    g.fillStyle = 'rgba(255,240,200,.6)';
    g.fillRect(x0 - 4, D - 1.4, x1 - x0 + 8, 0.4);
  });
  // Standing at its back: the decanter of whisky and two tumblers.
  const stand = bake([x0 + 220, T - 24, 40, 26], (g) => {
    const dx = x0 + 234;
    const b = T;
    const shape = () => {
      g.moveTo(dx - 2, b - 16);
      g.lineTo(dx - 2, b - 12);
      g.quadraticCurveTo(dx - 6, b - 10, dx - 5.5, b - 4);
      g.lineTo(dx - 5, b);
      g.lineTo(dx + 5, b);
      g.lineTo(dx + 5.5, b - 4);
      g.quadraticCurveTo(dx + 6, b - 10, dx + 2, b - 12);
      g.lineTo(dx + 2, b - 16);
      g.closePath();
    };
    oval(g, 'rgba(0,0,0,.35)', dx + 2, b, 8, 1.4);
    g.save();
    g.beginPath();
    shape();
    g.clip();
    g.fillStyle = '#7a4214';
    g.fillRect(dx - 7, b - 8, 14, 8);
    g.fillStyle = 'rgba(220,150,60,.8)';
    g.fillRect(dx - 7, b - 8, 14, 1.2);
    g.restore();
    ink(g, 'rgba(205,225,240,.16)', shape, 0.6);
    ink(g, '#c9d8e2', () => g.ellipse(dx, b - 18, 2.6, 2.6, 0, 0, TAU), 0.5);
    line(g, 'rgba(255,255,255,.7)', 0.6, [[dx - 4, b - 8], [dx - 4.2, b - 2]]);
    for (const tx of [dx + 11, dx + 18]) {
      g.fillStyle = '#7a4214';
      g.fillRect(tx - 2.2, b - 3.6, 4.4, 3);
      g.fillStyle = 'rgba(220,150,60,.8)';
      g.fillRect(tx - 2.2, b - 3.6, 4.4, 0.8);
      ink(g, 'rgba(205,225,240,.16)', () => g.rect(tx - 2.6, b - 6.5, 5.2, 6.5), 0.5);
      g.fillStyle = 'rgba(222,236,248,.55)';
      g.fillRect(tx - 2.4, b - 1.2, 4.8, 1.1);
      line(g, 'rgba(255,255,255,.7)', 0.45, [[tx - 1.8, b - 6], [tx - 1.8, b - 1.5]]);
    }
  });
  // A carved leg from under the apron to the floor (y 0 on its own plane), a brass shoe.
  const leg = (g, x, c) => {
    ink(g, c, () => {
      g.moveTo(x - 5, T + 16);
      g.lineTo(x + 5, T + 16);
      g.quadraticCurveTo(x + 3, -12, x + 6, -2);
      g.lineTo(x + 6, 0);
      g.lineTo(x - 6, 0);
      g.lineTo(x - 6, -2);
      g.quadraticCurveTo(x - 3, -12, x - 5, T + 16);
      g.closePath();
    }, 1.2);
    oval(g, BRASS, x, -1, 6, 1.4);
  };
  const legsAt = [x0 + 16, (x0 + x1) / 2, x1 - 16];
  const back = bake([x0 - 4, T + 8, x1 - x0 + 8, -T - 6], (g) => {
    ink(g, '#1a0c06', () => g.rect(x0 + 6, T + 9, x1 - x0 - 12, 7), 1);
    for (const x of legsAt) leg(g, x, '#2a160c');
  });
  const front = bake([x0 - 6, T - 1, x1 - x0 + 12, -T + 3], (g) => {
    ink(g, WAL, () => g.rect(x0 - 4, T, x1 - x0 + 8, 9), 1.4);
    g.fillStyle = 'rgba(255,220,170,.12)';
    g.fillRect(x0 - 2, T + 1.5, x1 - x0 + 4, 1.4);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0 - 4, T + 7, x1 - x0 + 8, 2);
    ink(g, WAL_D, () => g.rect(x0 + 6, T + 9, x1 - x0 - 12, 7), 1);
    g.fillStyle = GOLDL;
    g.fillRect(x0 + 8, T + 12, x1 - x0 - 16, 0.8);
    for (const x of legsAt) leg(g, x, WAL);
  });
  return (tableC = { k, top, stand, back, front });
}
// The ends: the walnut edge and the apron, lit on the left (the lamps over the room's middle), drawn each frame.
const TABLE_EDGE = [[WR.table[0] - 4, WR.top], [WR.table[1] + 4, WR.top], [WR.table[1] + 4, WR.top + 9], [WR.table[0] - 4, WR.top + 9]];
const TABLE_APRON = [[WR.table[0] + 6, WR.top + 9], [WR.table[1] - 6, WR.top + 9], [WR.table[1] - 6, WR.top + 16], [WR.table[0] + 6, WR.top + 16]];
export function drawTable(g, px, vx) {
  const t = tableParts(px);
  onPlane(g, vx, ZT - 2, () => g.drawImage(t.back, t.back.box[0], t.back.box[1], t.back.box[2], t.back.box[3]), WR_VY);
  for (const f of sides(vx, TABLE_APRON, ZT - 2, WR_VY)) quad(g, f.q, '#1c0e07');
  for (const f of sides(vx, TABLE_EDGE, ZT, WR_VY)) quad(g, f.q, f.n[0] < 0 ? '#5a3418' : '#3a200f');
  drawTop(g, vx, t.top, WR.top, 8, WR_VY);
  onPlane(g, vx, 5, () => g.drawImage(t.stand, t.stand.box[0], t.stand.box[1], t.stand.box[2], t.stand.box[3]), WR_VY);
  onPlane(g, vx, -ZT, () => g.drawImage(t.front, t.front.box[0], t.front.box[1], t.front.box[2], t.front.box[3]), WR_VY);
}

// The War Room's lamps: factory enamel shades (deep green outside, white inside) on brass rods from the girder; swing: radians now.
export function drawLamp(g, x, swing, on = 1, rod = 80) {
  const top = WR.CEIL + 24;
  const bx = x + Math.sin(swing) * rod;
  const by = top + Math.cos(swing) * rod;
  line(g, INK, 2.2, [[x, top], [bx, by]]);
  line(g, BRASS, 1, [[x, top], [bx, by]]);
  g.save();
  g.translate(bx, by);
  g.rotate(-swing);
  ink(g, BRASS, () => g.rect(-3, -4, 6, 4), 0.8);
  ink(g, '#1d3a28', () => {
    g.moveTo(-22, 12);
    g.quadraticCurveTo(-20, -1, -4, -2);
    g.lineTo(4, -2);
    g.quadraticCurveTo(20, -1, 22, 12);
    g.closePath();
  }, 1.4);
  g.fillStyle = 'rgba(180,230,200,.16)';
  g.fillRect(-13, 1, 5, 7);
  g.fillStyle = '#efe6d2';
  g.beginPath();
  g.ellipse(0, 12, 21, 2.4, 0, 0, TAU);
  g.fill();
  if (on > 0) oval(g, `rgba(255,240,200,${on})`, 0, 12.5, 7, 2.6);
  g.restore();
  if (on > 0) {
    light(g, '255,196,120', bx, by + 14, 34, 0.5 * on, 16);
    glow(g, '255,186,110', bx + Math.sin(swing) * 40, by + 110, 150, 0.22 * on, 120);
  }
  return [bx, by + 13];
}

// ---------- The War Room's light (Adrian, Nov 17: flat and bright, no shadows; make it cinematic) ----------
// A cone of light from a lamp's shade down to y1, soft at its sides (three passes, narrower and brighter in), fading as it falls. Bakes only.
export function cone(g, rgb, x, y0, w0, y1, w1, a) {
  for (const [s, k] of [[1, 0.3], [0.72, 0.35], [0.45, 0.35]]) {
    g.fillStyle = vgrad(g, y0, y1, [[0, `rgba(${rgb},${a * k})`], [1, `rgba(${rgb},${a * k * 0.3})`]]);
    g.beginPath();
    g.moveTo(x - w0 * s, y0);
    g.lineTo(x + w0 * s, y0);
    g.lineTo(x + w1 * s, y1);
    g.lineTo(x - w1 * s, y1);
    g.closePath();
    g.fill();
  }
}
// The room's light as a map, multiplied over everything in it, the men and you too: a cool dark between the lamps, warm cones and pools
// under each lamp, the bulkheads, the lift's sconces, the board's picture light, cold moonlight at the windows and down the lantern's
// hole. Low resolution (it's all soft). Draw it with 'multiply' over the room's box.
let warLight = null;
export function bakeWarLight() {
  if (warLight) return warLight;
  const box = [WR.LX - 44, WR.CEIL - 2, WR.glass + 24 - (WR.LX - 44), 18 - (WR.CEIL - 2)];
  const k = 0.5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  g.fillStyle = 'rgb(84,82,104)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.globalCompositeOperation = 'lighter';
  for (const x of WR.lamps) {
    cone(g, '255,190,120', x, -122, 22, 14, 150, 0.85);
    glow(g, '255,180,110', x, -80, 200, 0.35, 140);
    glow(g, '255,206,150', x, -10, 150, 0.6, 30);
  }
  for (const x of [135, 1173]) glow(g, '255,186,116', x, -146, 120, 0.55, 140);
  for (const s of [-1, 1]) glow(g, '255,196,130', s * 74, -150, 76, 0.62, 120);
  glow(g, '255,200,130', 0, -60, 90, 0.3, 70);
  glow(g, '255,206,150', WR.board[0] + WR.board[2] / 2, WR.board[1] + 50, 175, 0.5, 100);
  for (const [a, b] of WR.windows) glow(g, '140,160,210', (a + b) / 2, -150, (b - a) * 0.8, 0.5, 70);
  glow(g, '140,160,210', WR.glass - 30, -100, 170, 0.5, 130);
  cone(g, '150,170,220', WR.hole, WR.CEIL, 60, 0, 140, 0.4);
  // The door: a little of the hall's light round its edges.
  glow(g, '255,190,120', (WR.door[0] + WR.door[1]) / 2, -40, 60, 0.25, 70);
  g.globalCompositeOperation = 'source-over';
  // The night through the glass keeps its own light.
  g.fillStyle = 'rgb(230,236,255)';
  for (const [a, b] of WR.windows) g.fillRect(a + 2, -190, b - a - 4, 72);
  g.fillRect(WR.glass - 2, box[1], 30, box[3]);
  return (warLight = { c, box });
}
// A lamp's beam in the air, live (it swings with the lamp): a soft cone in light that adds, and dust turning in it. x, swing as drawLamp.
// One sprite per colour (Area 17's are amber, Dec 6).
const beamCs = new Map();
function beamSprite(rgb) {
  let beamC = beamCs.get(rgb);
  if (beamC) return beamC;
  beamC = canvas(320, 140);
  beamCs.set(rgb, beamC);
  const g = beamC.getContext('2d');
  cone(g, rgb, 160, 0, 20, 140, 150, 1);
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = vgrad(g, 0, 140, [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,1)']]);
  g.fillRect(0, 0, 320, 140);
  return beamC;
}
export function drawLampBeam(g, x, swing, on = 1, now = 0, rod = 80) {
  if (on <= 0) return;
  const top = WR.CEIL + 24;
  const bx = x + Math.sin(swing) * rod;
  const by = top + Math.cos(swing) * rod + 12;
  lampBeam(g, bx, by, Math.max(20, 6 - by), 0.11 * on, now, -swing);
}
// The beam under any hanging lamp: from (bx, by) down len, its strength a, turned rot; w scales its width. Shared with counting.js.
export function lampBeam(g, bx, by, len, a, now, rot = 0, w = 1, rgb = '255,206,150', dust = '255,232,190') {
  g.save();
  g.translate(bx, by);
  g.rotate(rot);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.drawImage(beamSprite(rgb), -160 * w, 0, 320 * w, len);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // Dust in the beam: slow, each mote its own drift.
  for (let i = 0; i < 16; i++) {
    const s = ((i * 0.6180339) % 1);
    const d = ((s * len + now * (0.004 + s * 0.004)) % len);
    const mx = (((i * 0.7548776) % 1) - 0.5) * (14 + d * 1.6) * w + Math.sin(now / 1900 + i * 2.1) * 4;
    g.fillStyle = `rgba(${dust},${Math.min(0.6, a * 4.5 * Math.sin((d / len) * Math.PI)).toFixed(3)})`;
    g.fillRect(mx, d, 0.9, 0.9);
  }
  g.restore();
}
// A soft shadow on the floor under someone standing (or the further below them they are, the fainter).
export function footShadow(g, x, y, w = 16, lift = 0) {
  glow(g, '0,0,0', x, y, w * (1 + lift / 80), 0.55 * Math.max(0, 1 - lift / 90), 3.2);
}
// The steel window at the right end: three panes high, each in small steel lights, a reflection; the broken pane (WR.pane) shows only
// its jagged teeth. cracks: from your bullet's hole (0-1).
export function drawGlassWall(g, broken, cracks = 0, now = 0) {
  const x = WR.glass;
  PANES.forEach(([y0, y1], i) => {
    const gone = i === WR.pane && broken > 0;
    if (!gone) {
      // Glass you can see: a cold tint over the night, the lamps' warm smear and a hard white edge in it, frost in the low corners.
      g.fillStyle = 'rgba(150,180,220,.26)';
      g.fillRect(x - 10, y0, 12, y1 - y0);
      g.fillStyle = 'rgba(255,200,140,.16)';
      g.fillRect(x - 9, y0 + (y1 - y0) * 0.2, 4, (y1 - y0) * 0.3);
      g.fillStyle = 'rgba(235,244,255,.55)';
      g.fillRect(x - 9, y0 + 6, 1, (y1 - y0) * 0.7);
      g.fillStyle = 'rgba(235,244,255,.3)';
      g.fillRect(x - 4, y0 + 14, 0.8, (y1 - y0) * 0.4);
      g.fillStyle = 'rgba(225,235,250,.35)';
      g.fillRect(x - 10, y1 - 7, 12, 7);
      for (let y = y0 + (y1 - y0) / 3; y < y1 - 4; y += (y1 - y0) / 3) {
        line(g, INK, 2.6, [[x - 10, y], [x + 2, y]]);
        line(g, OLIVE, 1.2, [[x - 10, y], [x + 2, y]]);
      }
    } else {
      g.fillStyle = 'rgba(190,214,236,.45)';
      g.beginPath();
      g.moveTo(x - 6, y0);
      for (let k = 0; k <= 8; k++) g.lineTo(x - 6 + (k % 2 ? 4 : 1), y0 + (k % 2 ? 6 + ((k * 7) % 10) : 2));
      g.lineTo(x, y0);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(x - 6, y1);
      for (let k = 0; k <= 8; k++) g.lineTo(x - 6 + (k % 2 ? 4 : 1), y1 - (k % 2 ? 5 + ((k * 5) % 12) : 2));
      g.lineTo(x, y1);
      g.closePath();
      g.fill();
    }
  });
  for (const y of [...PANES.map((p) => p[0]), -8]) ink(g, OLIVE_D, () => g.rect(x - 12, y - 3, 16, 6), 1);
  ink(g, OLIVE, () => g.rect(x - 13, WR.CEIL, 3, -WR.CEIL), 1);
  ink(g, OLIVE, () => g.rect(x + 1, WR.CEIL, 4, -WR.CEIL), 1.2);
  for (let y = WR.CEIL + 4; y < -6; y += 9) oval(g, '#7e8c5c', x + 1, y, 0.7, 0.7);
  ink(g, STONE, () => g.rect(x - 10, -8, 30, 8), 1.2);
  g.fillStyle = 'rgba(255,230,190,.2)';
  g.fillRect(x - 10, -8, 30, 1.4);
  if (cracks > 0) {
    g.strokeStyle = `rgba(230,240,255,${0.7 * cracks})`;
    g.lineWidth = 0.6;
    const cx = x - 3;
    const cy = -125;
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + 0.3;
      const len = (14 + ((k * 13) % 20)) * cracks;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * len * 0.15, cy + Math.sin(a) * len);
      g.lineTo(cx + Math.cos(a + 0.2) * len * 0.12, cy + Math.sin(a + 0.2) * len * 1.4);
      g.stroke();
    }
  }
  void now;
}

// The hole in the lantern's glass he comes through (age ms since it broke): jagged edges, hanging shards, the rope down through it.
export function drawRoofHole(g, x, age) {
  const w = Math.min(46, 8 + age * 0.4);
  g.fillStyle = '#060a16';
  g.beginPath();
  const y = WR.RIDGE + 6;
  for (let k = 0; k <= 12; k++) {
    const a = (k / 12) * TAU;
    const rr = w * (0.7 + ((k * 37) % 10) / 30);
    g.lineTo(x + Math.cos(a) * rr, y + 24 + Math.sin(a) * rr * 0.55);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(210,228,246,.7)';
  g.lineWidth = 0.8;
  g.stroke();
  for (let k = 0; k < 5; k++) {
    const sx = x - w * 0.7 + k * w * 0.35;
    g.fillStyle = 'rgba(190,214,236,.4)';
    g.beginPath();
    g.moveTo(sx - 3, y + 24 + w * 0.4);
    g.lineTo(sx + 3, y + 24 + w * 0.4);
    g.lineTo(sx, y + 24 + w * 0.4 + 8 + (k % 3) * 4);
    g.closePath();
    g.fill();
  }
}

// The vent's grille, live (it comes off): a brass deco grille, four screws (`screws`: how far each is out, 0 in to 1 gone). off 0-1: pulled
// away from the wall and set down leaning by it, left of the hole (warroom.js's hands follow the same path).
// `box` [x0, x1, y0, y1]: another vent's grille (Area 18's store bay, Dec 7); the War Room's by default.
export function drawVentGrille(g, off = 0, screws = [0, 0, 0, 0], tug = 0, box = null) {
  const [a, b] = box ?? WR.vent;
  const [vt, vb] = box ? box.slice(2) : WR.ventY;
  const w = b - a;
  const h = vb - vt;
  const cy = (vt + vb) / 2;
  const u = Math.max(0, off);
  const x = mix((a + b) / 2, a - 12, ease(u)) + tug;
  const y = mix(cy, cy + 3, u) - Math.sin(u * Math.PI) * 8;
  g.save();
  g.translate(x, y);
  g.rotate(ease(u) * 0.2);
  ink(g, '#2a1c0c', () => g.rect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6), 1.2);
  g.strokeStyle = BRASS;
  g.lineWidth = 2;
  g.strokeRect(-w / 2, -h / 2, w, h);
  for (let xx = -w / 2 + 4.5; xx < w / 2 - 2; xx += 4.5) {
    line(g, INK, 1.8, [[xx, -h / 2 + 2.5], [xx, h / 2 - 2.5]]);
    line(g, BRASS, 1, [[xx, -h / 2 + 2.5], [xx, h / 2 - 2.5]]);
  }
  g.fillStyle = 'rgba(255,240,200,.25)';
  g.fillRect(-w / 2 + 1, -h / 2 + 0.5, w - 2, 0.8);
  // The screws: a slot that turns as it backs out; gone ones leave their hole.
  const sy0 = h / 2 + 1.5;
  [[-w / 2 + 1.5, -sy0], [w / 2 - 1.5, -sy0], [w / 2 - 1.5, sy0], [-w / 2 + 1.5, sy0]].forEach(([sx, sy], i) => {
    const s = screws[i];
    if (s >= 1) {
      oval(g, '#1a1208', sx, sy, 1, 1);
      return;
    }
    oval(g, INK, sx, sy, 2.2, 2.2);
    oval(g, '#d9b45a', sx, sy, 1.7, 1.7);
    const ang = s * 18;
    line(g, '#3a2810', 0.6, [[sx - Math.cos(ang) * 1.4, sy - Math.sin(ang) * 1.4], [sx + Math.cos(ang) * 1.4, sy + Math.sin(ang) * 1.4]]);
  });
  g.restore();
}
// The lift's live bits: the dial's needle (at V: he's down there), the call button's lamp (buzz 0-1 flashes it red: locked).
export function drawLiftLive(g, now, buzz = 0, lit = 0) {
  const [dx, dy] = LIFT_DIAL;
  const a = Math.PI + 0.25 + Math.sin(now / 900) * 0.01;
  line(g, INK, 1.6, [[dx, dy], [dx + Math.cos(a) * 14, dy + Math.sin(a) * 14]]);
  line(g, '#8a1a16', 0.8, [[dx, dy], [dx + Math.cos(a) * 14, dy + Math.sin(a) * 14]]);
  oval(g, '#2a1c0c', dx, dy, 2, 2);
  const [px, py] = LIFT_PLATE;
  const red = buzz > 0 && Math.floor(now / 120) % 2 === 0;
  oval(g, INK, px, py - 3, 3.6, 3.6);
  oval(g, red ? '#e0402e' : lit ? '#f2ddb0' : '#e8dcc0', px, py - 3, 2.8, 2.8);
  if (red) light(g, '255,80,60', px, py - 3, 10, 0.7);
  else if (lit) light(g, '255,214,160', px, py - 3, 8, 0.4 * lit);
}

// ======================================================================================================================================
// The duct and the sitting room under it (the vent and its cutscene). Side on: the duct's floor at 0, its roof at -DUCT_H; the room's
// ceiling (the duct's floor) is 0 and the room's floor is ROOM_F. Slats at SLATS let light up into the duct.
// ======================================================================================================================================
export const DUCT_H = 40;
export const ROOM_F = 150;
export const DUCT = { from: 0, to: 1500, rises: [[300, 360, -16], [820, 880, 14]], fan: 470, slats: [960, 1040], end: 1420, regs: [640, 1340] };
// The duct floor's height at x (the rises and drops).
export function ductFloor(x) {
  let y = 0;
  for (const [a, b, dy] of DUCT.rises) {
    if (x <= a) break;
    y += dy * Math.min(1, (x - a) / (b - a));
  }
  return y;
}
export function bakeDuct(px) {
  const box = [-380, -DUCT_H - 110, DUCT.to + 460, ROOM_F + DUCT_H + 180];
  const k = Math.min(px, 4400 / box[2]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(5150);
  // Black everywhere: the duct runs in the dark between floors.
  g.fillStyle = '#020203';
  g.fillRect(box[0], box[1], box[2], box[3]);
  // Where you came in (Adrian, Nov 17: the duct's left end was cut off): the War Room past its wall, a slice of it, warm, its light
  // pouring in at the vent's mouth. The room's floor a little under the duct's, its walnut wainscot and brass rail, the brick over it, the
  // runner, a chair's legs, the grille you ripped off lying on the boards, the lamp's pool; all of it going to black further left.
  warRoomSlice(g, r);
  // The duct: galvanised sheet seen from inside, seams, rivets, a faint sheen where light catches; floor follows the rises.
  g.beginPath();
  g.moveTo(DUCT.from - 60, ductFloor(0));
  for (let x = DUCT.from - 60; x <= DUCT.to + 100; x += 10) g.lineTo(x, ductFloor(Math.max(0, x)));
  for (let x = DUCT.to + 100; x >= DUCT.from - 60; x -= 10) g.lineTo(x, ductFloor(Math.max(0, x)) - DUCT_H);
  g.closePath();
  g.fillStyle = '#0e1012';
  g.fill();
  g.save();
  g.clip();
  for (let x = DUCT.from - 60; x <= DUCT.to + 100; x += 48) {
    const y = ductFloor(Math.max(0, x));
    line(g, 'rgba(160,170,180,.12)', 1, [[x, y], [x, y - DUCT_H]]);
    for (let yy = y - DUCT_H + 4; yy < y; yy += 7) oval(g, 'rgba(180,190,200,.18)', x + 2, yy, 0.6, 0.6);
  }
  for (let k2 = 0; k2 < 120; k2++) oval(g, 'rgba(120,110,90,.18)', r() * DUCT.to, ductFloor(r() * DUCT.to) - 1 - r() * 2, 2 + r() * 6, 0.6);
  // Shading inside the sheet: dark up under its top, a dull sheen low on the far wall, dents and grime runs along it.
  for (let x = DUCT.from - 60; x <= DUCT.to + 100; x += 10) {
    const y = ductFloor(Math.max(0, x));
    g.fillStyle = vgrad(g, y - DUCT_H, y, [[0, 'rgba(0,0,0,.55)'], [0.45, 'rgba(0,0,0,.1)'], [0.8, 'rgba(150,160,175,.05)'], [1, 'rgba(0,0,0,.3)']]);
    g.fillRect(x, y - DUCT_H, 10.5, DUCT_H);
  }
  for (let k2 = 0; k2 < 40; k2++) {
    const dx = r() * DUCT.to;
    const dy = ductFloor(dx) - 8 - r() * (DUCT_H - 14);
    oval(g, r() < 0.5 ? 'rgba(0,0,0,.25)' : 'rgba(170,180,195,.06)', dx, dy, 4 + r() * 8, 2 + r() * 3, r() * 3);
  }
  for (let k2 = 0; k2 < 30; k2++) {
    const dx = r() * DUCT.to;
    const y0 = ductFloor(dx) - DUCT_H + 2;
    g.fillStyle = vgrad(g, y0, y0 + 14 + r() * 16, [[0, 'rgba(40,30,20,.35)'], [1, 'rgba(40,30,20,0)']]);
    g.fillRect(dx, y0, 1 + r() * 2, 30);
  }
  // The War Room's light in at the mouth, falling off along the sheet; the sitting room's up through the slats onto the duct's top.
  g.fillStyle = hgrad(g, DUCT.from - 60, 220, [[0, 'rgba(255,190,120,.4)'], [0.3, 'rgba(255,180,110,.14)'], [1, 'rgba(255,180,110,0)']]);
  g.fillRect(DUCT.from - 60, -DUCT_H - 20, 280, DUCT_H + 40);
  glow(g, '255,196,130', -40, -6, 90, 0.35, 16);
  glow(g, '255,190,120', (DUCT.slats[0] + DUCT.slats[1]) / 2, ductFloor(DUCT.slats[0]) - DUCT_H + 2, 70, 0.3, 10);
  g.restore();
  // The wall the duct comes through out of the War Room: brick, cut, its section hatched dark, the vent's frame at its face.
  {
    const wx0 = -60;
    const wx1 = -36;
    for (const [y0, y1] of [[-DUCT_H - 110, -DUCT_H], [0, ROOM_F + DUCT_H + 70]]) {
      g.fillStyle = '#0d0907';
      g.fillRect(wx0, y0, wx1 - wx0, y1 - y0);
      for (let y = y0; y < y1; y += 7) line(g, 'rgba(255,200,150,.05)', 0.6, [[wx0, y], [wx1, y]]);
      for (let y = y0; y < y1; y += 7) for (let x = wx0 + ((y / 7) % 2 ? 4 : 0); x < wx1; x += 16) line(g, 'rgba(0,0,0,.5)', 0.6, [[x, y], [x, y + 7]]);
    }
    line(g, INK, 1.4, [[wx0, -DUCT_H - 110], [wx0, -DUCT_H]]);
    line(g, INK, 1.4, [[wx0, 4], [wx0, ROOM_F + DUCT_H + 70]]);
    ink(g, '#3a3c42', () => g.rect(wx0 - 3, -DUCT_H - 3, 4, DUCT_H + 6), 0.9);
    for (let y = -DUCT_H + 2; y < 0; y += 9) oval(g, '#6a6e76', wx0 - 1, y, 0.8, 0.8);
  }
  for (const s of [-DUCT_H]) {
    g.strokeStyle = 'rgba(150,160,170,.35)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = DUCT.from - 60; x <= DUCT.to + 100; x += 10) {
      const y = ductFloor(Math.max(0, x)) + s;
      x === DUCT.from - 60 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }
  // The sitting room under the slats: a small private room, warm, a fire, two armchairs, a low table, a lamp, books, his paintings.
  const [s0, s1] = DUCT.slats;
  const rx0 = s0 - 260;
  const rx1 = s1 + 260;
  const top = ductFloor(s0) + 4;
  g.fillStyle = vgrad(g, top, ROOM_F, [[0, '#2a1a10'], [1, '#1a100a']]);
  g.fillRect(rx0, top, rx1 - rx0, ROOM_F - top);
  for (let x = rx0; x < rx1; x += 60) panel(g, r, x, top + 16, 60, ROOM_F - top - 50, true);
  g.fillStyle = vgrad(g, ROOM_F - 34, ROOM_F, [[0, '#1a221e'], [1, '#0c100e']]);
  g.fillRect(rx0, ROOM_F - 34, rx1 - rx0, 34);
  g.fillStyle = BRASS;
  g.fillRect(rx0, ROOM_F - 35, rx1 - rx0, 1.6);
  // The ceiling: a cornice with the slats' grille in it.
  g.fillStyle = '#120b07';
  g.fillRect(rx0, top, rx1 - rx0, 14);
  g.fillStyle = GOLDL;
  g.fillRect(rx0, top + 14, rx1 - rx0, 1);
  ink(g, '#050505', () => g.rect(s0, top, s1 - s0, 8), 1);
  for (let x = s0 + 4; x < s1; x += 8) line(g, BRASS, 1.6, [[x, top], [x, top + 8]]);
  // The fireplace (left), a painting over it, bookshelves (right), a standard lamp.
  const fx = rx0 + 70;
  ink(g, '#1a1612', () => g.rect(fx - 36, ROOM_F - 64, 72, 64), 1.6);
  ink(g, '#2a221a', () => g.rect(fx - 44, ROOM_F - 70, 88, 8), 1.2);
  ink(g, '#050302', () => g.roundRect(fx - 22, ROOM_F - 46, 44, 46, [14, 14, 0, 0]), 1);
  ink(g, '#2a2018', () => g.rect(fx - 30, ROOM_F - 134, 60, 46), 1.4);
  g.strokeStyle = GOLDL;
  g.strokeRect(fx - 27, ROOM_F - 131, 54, 40);
  g.fillStyle = '#3a4a3a';
  g.fillRect(fx - 25, ROOM_F - 129, 50, 36);
  oval(g, '#8a6a3a', fx + 6, ROOM_F - 112, 8, 6);
  const bx = rx1 - 90;
  ink(g, WAL_D, () => g.rect(bx - 40, top + 20, 80, ROOM_F - top - 20), 1.4);
  for (let y = top + 30; y < ROOM_F - 10; y += 22) {
    line(g, WAL_L, 2, [[bx - 38, y + 18], [bx + 38, y + 18]]);
    for (let x = bx - 36; x < bx + 34; x += 3 + r() * 3) {
      const hh = 12 + r() * 6;
      g.fillStyle = ['#4a1a14', '#1a3a2a', '#2a2a3a', '#5a4020', '#1a1a1a'][Math.floor(r() * 5)];
      g.fillRect(x, y + 18 - hh, 2.6, hh);
    }
  }
  // ---------- 2.5D (Nov 22, Adrian: the vents, Area 2 like Area 1) ----------
  // The sitting room's floor: its top round ROOM_F, the three seated on its middle line, a rug under the low table.
  const [rb, rf] = woodTop(g, r, rx0, rx1, ROOM_F, 24);
  rug(g, r, (s0 + s1) / 2 - 130, (s0 + s1) / 2 + 130, rb + 4, rf - 3);
  // The duct's floor seen from above: galvanised sheet from its far wall to its near edge, you crawl on the middle line; a seam across at
  // every joint with its rivets, dark under the far wall, scuffed down the middle, grime; its near edge's cut sheet lit. The slats are a
  // grille in it, the sitting room's light coming up through. Drawn last so it runs on over the room's ceiling.
  {
    const DVY = roomVY(0);
    // Thin (Adrian, Nov 22): a duct's floor is DUCT_DZ deep each way, thinner than a room's floor.
    const T = DUCT_DZ;
    const fy = (x) => ductFloor(Math.max(0, x));
    const xs = [];
    for (let x = DUCT.from - 60; x <= DUCT.to + 100; x += 5) xs.push(x);
    const edge = (z) => xs.map((x) => [x, yAt(fy(x), z, DVY)]);
    const band = (z0, z1, c) => {
      g.beginPath();
      poly(g, [...edge(z0), ...edge(z1).reverse()]);
      g.fillStyle = c;
      g.fill();
    };
    band(T, -T, '#2a2f35');
    band(T, T - 2.5, 'rgba(0,0,0,.38)');
    band(-T + 2.5, -T, 'rgba(160,172,186,.08)');
    band(1.5, -1.5, 'rgba(0,0,0,.12)');
    for (let x = DUCT.from - 60; x <= DUCT.to + 100; x += 48) {
      const y = fy(x);
      line(g, 'rgba(170,180,195,.24)', 0.8, [[x, yAt(y, T, DVY)], [x, yAt(y, -T, DVY)]]);
      for (let z = T - 1.5; z > -T; z -= 3) oval(g, 'rgba(190,200,210,.3)', x + 2.2, yAt(y, z, DVY), 0.6, 0.45);
    }
    for (let k2 = 0; k2 < 180; k2++) {
      const x = DUCT.from + r() * (DUCT.to - DUCT.from);
      oval(g, r() < 0.6 ? 'rgba(120,110,90,.16)' : 'rgba(0,0,0,.18)', x, yAt(fy(x), (r() - 0.5) * 1.8 * T, DVY), 2 + r() * 7, 0.5 + r() * 0.8);
    }
    glow(g, '255,196,130', -20, 0, 130, 0.3, 12);
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(0,0,0,.6)';
    g.beginPath();
    edge(-T).forEach(([x, y], i) => (i ? g.lineTo(x, y + 1.2) : g.moveTo(x, y + 1.2)));
    g.stroke();
    g.strokeStyle = 'rgba(190,200,212,.5)';
    g.beginPath();
    edge(-T).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    const sy = fy(s0);
    const gb = yAt(sy, T - 1.2, DVY);
    const gf = yAt(sy, -T + 1.2, DVY);
    g.fillStyle = '#0a0806';
    g.fillRect(s0 - 2, gb - 1.5, s1 - s0 + 4, gf - gb + 3);
    g.fillStyle = 'rgba(255,196,120,.6)';
    g.fillRect(s0, gb, s1 - s0, gf - gb);
    glow(g, '255,190,120', (s0 + s1) / 2, (gb + gf) / 2, 64, 0.35, 16);
    for (let x = s0 + 4; x < s1; x += 8) line(g, BRASS, 1.6, [[x, gb], [x, gf]]);
    line(g, BRASS, 1, [[s0, gb], [s1, gb]]);
    line(g, BRASS, 1, [[s0, gf], [s1, gf]]);
    // Dec 7: two floor registers into rooms below (unseen), each letting a little warm light up into the duct (vent.js ductLightMap).
    for (const rx of DUCT.regs) {
      const ry = fy(rx);
      const rb = yAt(ry, T - 1.6, DVY);
      const rf = yAt(ry, -T + 1.6, DVY);
      g.fillStyle = '#0a0806';
      g.fillRect(rx - 13, rb - 1, 26, rf - rb + 2);
      g.fillStyle = 'rgba(255,190,120,.4)';
      g.fillRect(rx - 11, rb, 22, rf - rb);
      for (let x = rx - 9; x < rx + 11; x += 4) line(g, '#3a3c42', 1.4, [[x, rb], [x, rf]]);
      line(g, '#5a5e66', 0.8, [[rx - 12, rf], [rx + 12, rf]]);
    }
  }
  return { c, box };
}
// A board floor's top in 2.5D (Nov 22): from its back edge to its near edge round the middle line y (the room's camera over floor y,
// depth.js `roomVY`): five courses of oiled boards with butt joints and grain, the wall's foot in shadow, the near edge lit, the cut
// under it `cut` deep. Returns [back, front].
function woodTop(g, r, x0, x1, y, cut = 14) {
  const vy = roomVY(y);
  const fb = yAt(y, DZ, vy);
  const ff = yAt(y, -DZ, vy);
  const fd = ff - fb;
  g.fillStyle = vgrad(g, fb, ff, [[0, '#1c1008'], [0.45, '#2e1c0e'], [1, '#3e2714']]);
  g.fillRect(x0, fb, x1 - x0, fd);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x0, fb, x1 - x0, 1.6);
  for (let k = 1; k < 5; k++) line(g, 'rgba(0,0,0,.5)', 0.6, [[x0, fb + (fd * k) / 5], [x1, fb + (fd * k) / 5]]);
  for (let row = 0; row < 5; row++) {
    for (let x = x0 + r() * 120; x < x1; x += 90 + r() * 120) line(g, 'rgba(0,0,0,.42)', 0.6, [[x, fb + (fd * row) / 5], [x, fb + (fd * (row + 1)) / 5]]);
  }
  for (let k = 0; k < (x1 - x0) / 4; k++) {
    const gx = x0 + r() * (x1 - x0);
    const gy = fb + 0.8 + r() * (fd - 1.6);
    line(g, r() < 0.5 ? 'rgba(0,0,0,.22)' : 'rgba(255,214,170,.06)', 0.4, [[gx, gy], [gx + 8 + r() * 24, gy + (r() - 0.5) * 0.6]]);
  }
  g.fillStyle = 'rgba(255,220,170,.24)';
  g.fillRect(x0, ff - 1, x1 - x0, 1);
  g.fillStyle = '#0e0806';
  g.fillRect(x0, ff, x1 - x0, cut);
  g.fillStyle = 'rgba(255,200,150,.1)';
  g.fillRect(x0, ff, x1 - x0, 0.8);
  return [fb, ff];
}
// The sitting room's furniture in front (armchairs, the low table): drawn live over the three so they sit in it.
export function drawRoomFront(g, now) {
  const [s0, s1] = DUCT.slats;
  const mid = (s0 + s1) / 2;
  const fx = s0 - 260 + 70;
  // The fire, alive.
  for (let k = 0; k < 4; k++) {
    const h = 14 + Math.sin(now * 0.011 + k * 1.9) * 5;
    g.fillStyle = k % 2 ? 'rgba(255,170,70,.9)' : 'rgba(255,226,150,.9)';
    g.beginPath();
    g.ellipse(fx - 10 + k * 7, ROOM_F - h / 2 - 2, 4, h / 2, 0, 0, TAU);
    g.fill();
  }
  light(g, '255,170,80', fx, ROOM_F - 20, 120, 0.35 + Math.sin(now * 0.013) * 0.05, 80);
  // The standard lamp by the shelves.
  const lx = s1 + 140;
  line(g, BRASS, 2, [[lx, ROOM_F], [lx, ROOM_F - 92]]);
  ink(g, '#e8d2a0', () => poly(g, [[lx - 12, ROOM_F - 92], [lx + 12, ROOM_F - 92], [lx + 7, ROOM_F - 110], [lx - 7, ROOM_F - 110]]), 1);
  light(g, '255,214,150', lx, ROOM_F - 96, 90, 0.4, 70);
  // The low table between the chairs, a decanter and three glasses, a deck of cards, a book.
  ink(g, WAL, () => g.rect(mid - 34, ROOM_F - 24, 68, 5), 1.2);
  for (const dx of [-28, 28]) line(g, WAL_D, 3, [[mid + dx, ROOM_F - 19], [mid + dx, ROOM_F]]);
  ink(g, 'rgba(200,170,110,.6)', () => g.roundRect(mid - 6, ROOM_F - 40, 10, 16, 3), 0.8);
  for (const dx of [-20, 12, 22]) ink(g, 'rgba(220,235,245,.35)', () => g.rect(mid + dx - 2, ROOM_F - 31, 4, 7), 0.6);
}
// The slice of the War Room left of the duct's mouth (bakeDuct): floor 4 under the duct's, its wainscot and brick, warm, fading to black.
function warRoomSlice(g, r) {
  const x0 = -380;
  const x1 = -60;
  // Nov 22: 16 under the duct, as the War Room's vent now sits 16 over its floor (2.5D).
  const fl = 16;
  brickRows(g, r, x0, -DUCT_H - 110, x1, fl - 100);
  for (let x = x1 - 76; x > x0 - 76; x -= 76) panel(g, r, x, fl - 100, 76, 100, true);
  g.fillStyle = BRASS;
  g.fillRect(x0, fl - 103, x1 - x0, 3);
  g.fillStyle = 'rgba(255,230,170,.35)';
  g.fillRect(x0, fl - 103, x1 - x0, 0.8);
  // A sconce on the wainscot's rail, the pool it throws.
  const sx = -170;
  ink(g, BRASS, () => g.roundRect(sx - 4, fl - 140, 8, 20, 3), 0.8);
  ink(g, '#f2e2bc', () => {
    g.moveTo(sx - 11, fl - 152);
    g.lineTo(sx + 11, fl - 152);
    g.lineTo(sx + 5, fl - 136);
    g.lineTo(sx - 5, fl - 136);
    g.closePath();
  }, 1);
  glow(g, '255,190,120', sx, fl - 110, 140, 0.4, 120);
  light(g, '255,214,150', sx, fl - 144, 18, 0.6);
  // The boards, edge on, and the runner along them.
  const [sb, sf] = woodTop(g, r, x0, x1 + 12, fl, ROOM_F + DUCT_H + 60);
  rug(g, r, -330, -120, sb + 3.5, sf - 3);
  // A chair's legs and the grille on the boards where it landed, flung.
  for (const dx of [-262, -238]) line(g, '#120705', 3, [[dx, fl - 14], [dx + (dx < -250 ? -1 : 1), fl]]);
  ink(g, '#1a0a07', () => g.rect(-268, fl - 18, 36, 5), 1.2);
  glow(g, '0,0,0', -250, fl + 1, 26, 0.5, 3);
  g.save();
  g.translate(-96, fl - 1);
  g.rotate(-0.06);
  ink(g, '#3a3c42', () => g.rect(-20, -3, 40, 3), 1);
  for (let k = -16; k <= 16; k += 5) line(g, '#1c1d20', 0.8, [[k, -2.6], [k, -0.4]]);
  g.restore();
  glow(g, '0,0,0', -96, fl + 1, 24, 0.5, 2.5);
  // Lamp light down from above, out of sight; the dark of the far end.
  glow(g, '255,196,130', -140, fl - 30, 170, 0.25, 90);
  g.fillStyle = hgrad(g, x0, x0 + 220, [[0, '#020203'], [1, 'rgba(2,2,3,0)']]);
  g.fillRect(x0, -DUCT_H - 110, 220, ROOM_F + 180);
  g.fillStyle = vgrad(g, -DUCT_H - 110, -60, [[0, '#020203'], [1, 'rgba(2,2,3,0)']]);
  g.fillRect(x0, -DUCT_H - 110, x1 - x0 + 12, 90);
}
export function drawArmchair(g, x, f) {
  ink(g, '#3a1410', () => g.roundRect(x - 22, ROOM_F - 56, 44, 40, 10), 1.6);
  ink(g, '#4a1a14', () => g.roundRect(x - 24, ROOM_F - 26, 48, 14, 5), 1.4);
  ink(g, '#4a1a14', () => g.roundRect(x - 26 * f - (f > 0 ? 0 : 8), ROOM_F - 40, 10, 26, 4), 1.2);
  for (const dx of [-18, 18]) line(g, WAL_D, 3, [[x + dx, ROOM_F - 12], [x + dx, ROOM_F]]);
}

// ======================================================================================================================================
// The lift shaft (The Boss's private lift). Side on, the car's roof at y = carY. Floors' door gaps every STOREY. Mine.
// ======================================================================================================================================
export const STOREY = 120;
export const SHAFT = { x0: -70, x1: 70, top: -STOREY * 5, floors: 5 };
// The guide rails' x (the car's frame runs on them).
const RAILS = [SHAFT.x0 + 10, SHAFT.x1 - 10];
export function bakeShaft(px) {
  // Two storeys over the top gap so the drop's camera never sees the picture end (Adrian, Nov 17: floor 7 up there too).
  const box = [SHAFT.x0 - 120, SHAFT.top - STOREY * 2 - 80, SHAFT.x1 - SHAFT.x0 + 240, STOREY * 9 + 160];
  const k = Math.min(px, 3000 / box[3]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(808);
  g.fillStyle = '#050505';
  g.fillRect(box[0], box[1], box[2], box[3]);
  // Back wall: old brick, soot, iron rails and brackets, painted floor numbers by each gap.
  bricks(g, SHAFT.x0, SHAFT.x1, box[1], box[1] + box[3], r);
  // The guide rails (Nov 22, Adrian: the lines looked unfinished): brackets bolted to the brick behind, dim, then the steel T-rail on
  // them, its blade catching a thin line of light; the car's frame runs on these (drawCar's guide shoes).
  for (const x of RAILS) {
    for (let y = box[1] + 20; y < box[1] + box[3]; y += 60) {
      g.fillStyle = '#16171a';
      g.fillRect(x - 7, y, 14, 4);
      oval(g, '#2c2e33', x - 5, y + 2, 0.9, 0.9);
      oval(g, '#2c2e33', x + 5, y + 2, 0.9, 0.9);
    }
    g.fillStyle = '#1e2024';
    g.fillRect(x - 3, box[1], 6, box[3]);
    g.fillStyle = '#2e3136';
    g.fillRect(x - 1, box[1], 2, box[3]);
    g.fillStyle = 'rgba(200,206,216,.22)';
    g.fillRect(x - 0.3, box[1], 0.6, box[3]);
  }
  // Door gaps on the left wall, a floor number painted big beside each (the hotel's six floors down to the vault).
  for (let i = -1; i <= SHAFT.floors + 1; i++) {
    const y = SHAFT.top + i * STOREY;
    // A dim warm pool spilling from each door gap onto the brick.
    glow(g, '255,190,120', SHAFT.x0 + 8, y - 30, 70, 0.16, 46);
    // Nov 22: the landing door seen edge on in the left wall (dark), its closed doors' seam leaking a dim warm light, a steel sill.
    g.fillStyle = '#0a0a0a';
    g.fillRect(SHAFT.x0 - 6, y - 62, 7, 62);
    g.fillStyle = 'rgba(255,214,150,.22)';
    g.fillRect(SHAFT.x0 - 1.4, y - 58, 1, 54);
    g.fillStyle = '#2a2c31';
    g.fillRect(SHAFT.x0 - 8, y - 2, 16, 3);
    g.fillStyle = 'rgba(200,206,216,.3)';
    g.fillRect(SHAFT.x0 - 8, y - 2, 16, 0.7);
    g.fillStyle = '#1a1b1f';
    g.fillRect(SHAFT.x0 - 8, y - 64, 16, 3);
    g.save();
    g.font = FONT(26, 900);
    g.textAlign = 'center';
    g.fillStyle = 'rgba(220,210,190,.28)';
    g.fillText(i > SHAFT.floors ? 'V' : String(SHAFT.floors + 1 - i), (SHAFT.x0 + SHAFT.x1) / 2 + 30, y - 30);
    g.restore();
  }
  // Dark in the shaft's corners and up into the top, so the brick fades away instead of stopping.
  const W = SHAFT.x1 - SHAFT.x0;
  g.fillStyle = hgrad(g, SHAFT.x0, SHAFT.x1, [[0, 'rgba(0,0,0,.55)'], [0.25, 'rgba(0,0,0,0)'], [0.75, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.7)']]);
  g.fillRect(SHAFT.x0, box[1], W, box[3]);
  g.fillStyle = vgrad(g, box[1], box[1] + 220, [[0, '#050505'], [1, 'rgba(5,5,5,0)']]);
  g.fillRect(box[0], box[1], box[2], 220);
  return { c, box };
}
function bricks(g, x0, x1, y0, y1, r) {
  g.fillStyle = '#1a1512';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0; y < y1; y += 6) {
    const off = (Math.floor(y / 6) % 2) * 7;
    for (let x = x0 - off; x < x1; x += 14) {
      g.fillStyle = `rgba(${60 + r() * 30},${40 + r() * 16},${30 + r() * 10},.5)`;
      g.fillRect(x + 0.6, y + 0.6, 12.8, 4.8);
    }
  }
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
// The wall the second duct runs through, from the shaft to the Counting House (vent.js): the shaft's brick, dark, lit only round the duct.
// box: [x, y, w, h]; ductY: the duct's floor, where the light is.
export function bakeWall(px, box, ductY) {
  const k = Math.min(px, 2400 / Math.max(box[2], box[3]));
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  bricks(g, box[0], box[0] + box[2], box[1], box[1] + box[3], seeded(919));
  // Dark everywhere but a band round the duct, and black towards the top and bottom so it never ends on an edge.
  g.fillStyle = vgrad(g, box[1], box[1] + box[3], [
    [0, '#050505'],
    [0.2, 'rgba(5,5,5,.85)'],
    [Math.min(0.83, Math.max(0.21, (ductY - 60 - box[1]) / box[3])), 'rgba(5,5,5,.45)'],
    [Math.min(0.84, Math.max(0.22, (ductY + 30 - box[1]) / box[3])), 'rgba(5,5,5,.5)'],
    [0.85, 'rgba(5,5,5,.9)'],
    [1, '#050505'],
  ]);
  g.fillRect(box[0], box[1], box[2], box[3]);
  return { c, box };
}
// The car at roof y. Nov 22 (2.5D, Adrian: the elevator too): its roof's top seen from above (the steel plate narrowing a little to the
// back, rivets round it, the hatch a square in its middle hinged at the back, the crosshead and its sheave block across the back with the
// cables up from them), the roof's near edge lit over its plate; cut away below to its room (always, Adrian, Nov 17): mahogany panels,
// the brass doors on the left, the lamp, and the car's floor seen from above, red carpet in a gold border, everyone standing on its
// middle line (y + CAR_F).
export const CAR_F = 91;
// The car's floor is shallower than a room's (Nov 28, Adrian: it looked too thick): CAR_D of the room depth each way, a thin sill.
const CAR_D = 0.6;
// One stile of the car's frame (car roof at y), its guide shoes top and bottom. vent.js draws the left one again over whoever walks
// through the doors, so it reads as the near post (Adrian, Dec 8).
export function carStile(g, y, sx = RAILS[0]) {
  const fTop = y + ROOM_BACK - 10;
  const fBot = y + CAR_F + ROOM_FRONT * CAR_D + 7;
  ink(g, '#24262b', () => g.rect(sx - 3, fTop, 6, fBot - fTop), 1);
  g.fillStyle = 'rgba(200,206,216,.12)';
  g.fillRect(sx - 2, fTop + 2, 1, fBot - fTop - 4);
  for (const sy of [fTop - 3, fBot - 6]) {
    ink(g, '#141518', () => g.rect(sx - 5, sy, 10, 9), 0.9);
    g.fillStyle = 'rgba(200,206,216,.2)';
    g.fillRect(sx - 4, sy + 1, 8, 0.8);
  }
}
export function drawCar(g, y, inside = 1, hatchOpen = 0) {
  const x0 = SHAFT.x0 + 16;
  const x1 = SHAFT.x1 - 16;
  const rb = y + ROOM_BACK;
  const rf = y + ROOM_FRONT;
  const fl = y + CAR_F;
  for (const dx of [-8, 0, 8]) line(g, '#2a2a2c', 1.4, [[dx, rb - 14], [dx, y - 900]]);
  // The frame the car hangs in (Nov 22, Adrian: the lines looked unfinished): a stile up each side on the guide rails, joined over
  // the roof by the crosshead and under the floor by the plank, guide shoes clamped round the rails at top and bottom.
  const fTop = rb - 10;
  const fBot = fl + ROOM_FRONT * CAR_D + 7;
  for (const sx of RAILS) carStile(g, y, sx);
  ink(g, '#2c2f35', () => g.rect(RAILS[0] - 3, fBot - 6, RAILS[1] - RAILS[0] + 6, 6), 1);
  ink(g, '#2c2f35', () => poly(g, [[x0 + 2, rb], [x1 - 2, rb], [x1, rf], [x0, rf]]), 1.2);
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.fillRect(x0 + 2, rb, x1 - x0 - 4, 3);
  g.fillStyle = 'rgba(190,198,210,.06)';
  g.fillRect(x0 + 1, rf - 6, x1 - x0 - 2, 5);
  for (let rx = x0 + 5; rx < x1 - 3; rx += 9) {
    oval(g, 'rgba(170,176,186,.4)', rx, rb + 2.2, 0.8, 0.6);
    oval(g, 'rgba(170,176,186,.45)', rx, rf - 2.2, 0.8, 0.6);
  }
  // The hatch: closed, its lid flush with a handle; opening, the lid swings up about its back edge.
  const hb = y - 6.5;
  const hf = y + 6.5;
  ink(g, '#0a0a0c', () => g.rect(-14, hb, 28, hf - hb), 0.8);
  const a = (Math.max(0, Math.min(1, hatchOpen)) * Math.PI) / 2;
  const free = hb + (hf - hb) * Math.cos(a) - 13 * Math.sin(a);
  ink(g, '#363a41', () => g.rect(-14, Math.min(hb, free), 28, Math.max(1, Math.abs(free - hb))), 0.8);
  if (a < 0.2) line(g, '#8a8e96', 1.2, [[-5, y + 2], [5, y + 2]]);
  // The crosshead from stile to stile across the back, the sheave block on it.
  ink(g, '#33363c', () => g.rect(RAILS[0] - 3, fTop, RAILS[1] - RAILS[0] + 6, 6), 1);
  g.fillStyle = 'rgba(200,206,216,.18)';
  g.fillRect(RAILS[0] - 2, fTop + 1, RAILS[1] - RAILS[0] + 4, 0.8);
  ink(g, '#1a1c20', () => g.rect(-11, fTop - 6, 22, 7), 1);
  oval(g, '#4a4e56', 0, fTop - 2.5, 3, 3);
  // The roof's near edge, lit, over its plate.
  g.fillStyle = 'rgba(220,226,236,.4)';
  g.fillRect(x0, rf - 0.9, x1 - x0, 0.9);
  ink(g, '#1e2024', () => g.rect(x0, rf, x1 - x0, 4), 1);
  for (let rx = x0 + 4; rx < x1 - 2; rx += 9) oval(g, 'rgba(170,176,186,.35)', rx, rf + 2, 0.7, 0.7);
  if (inside > 0) {
    g.globalAlpha = inside;
    const top = rf + 4;
    const fb = fl + ROOM_BACK * CAR_D;
    const ff = fl + ROOM_FRONT * CAR_D;
    // Inside: mahogany walls in gold-lined panels over and under a brass rail, a ceiling lamp, the brass doors on the left.
    ink(g, '#3a1a10', () => g.rect(x0, top, x1 - x0, fb - top), 1.4);
    g.fillStyle = '#1a0c08';
    g.fillRect(x0, top, x1 - x0, 4);
    const pw = (x1 - 4 - (x0 + 8)) / 3;
    for (let k = 0; k < 3; k++) {
      const px = x0 + 8 + k * pw;
      for (const [py, ph] of [[top + 8, 24], [top + 38, fb - top - 41]]) {
        g.fillStyle = '#4a2416';
        g.fillRect(px + 2, py, pw - 4, ph);
        g.strokeStyle = 'rgba(201,162,74,.45)';
        g.lineWidth = 0.8;
        g.strokeRect(px + 3.5, py + 1.5, pw - 7, ph - 3);
      }
    }
    g.fillStyle = 'rgba(255,214,150,.14)';
    g.fillRect(x0 + 6, top + 4, x1 - x0 - 10, 26);
    line(g, BRASS, 1.8, [[x0 + 6, top + 35], [x1 - 4, top + 35]]);
    ink(g, '#b88a3e', () => g.rect(x0, top, 5, fb - top), 0.8);
    line(g, '#7a5a2a', 0.8, [[x0 + 2.5, top + 2], [x0 + 2.5, fb - 2]]);
    ink(g, '#f0dca8', () => g.roundRect(-9, top + 3, 18, 3, 1.5), 0.8);
    light(g, '255,214,150', 0, top + 6, 56, 0.6, 26);
    // The car's floor from above: red carpet in a gold border, dark along the back wall, its near edge over the sill plate.
    g.fillStyle = '#4a1410';
    g.fillRect(x0, fb, x1 - x0, ff - fb);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(x0, fb, x1 - x0, 2.4);
    g.strokeStyle = 'rgba(201,162,74,.6)';
    g.lineWidth = 0.7;
    g.strokeRect(x0 + 4, fb + 3, x1 - x0 - 8, ff - fb - 6);
    g.fillStyle = 'rgba(255,190,150,.12)';
    g.fillRect(x0, ff - 1, x1 - x0, 1);
    ink(g, '#1a0c08', () => g.rect(x0 - 2, ff, x1 - x0 + 4, 3.5), 1.2);
    g.fillStyle = BRASS;
    g.fillRect(x0 - 2, ff, x1 - x0 + 4, 1);
    g.globalAlpha = 1;
  }
}

// ======================================================================================================================================
// The vault: the fight's map (The Vault, sim.js) and its films. 960 x 540 arena units, floors from sim.js. Under the hotel: steel, gold,
// one lamp. The lift on the left, the round door open on the right, Parker's rifle in a glass case on the back wall.
// ======================================================================================================================================
export const VAULT = { lift: 70, door: 900, desk: 640, lamp: 600, caseX: 480, caseY: 238 };
export function bakeVault(g, view, r, left, top, wide, tall, platforms, opts = {}) {
  // The hall: dark riveted steel plates, ribs, a faint warm haze round the lamp.
  g.fillStyle = vgrad(g, top, top + tall, [[0, '#08090a'], [0.5, '#121315'], [1, '#050505']]);
  g.fillRect(left, top, wide, tall);
  for (let x = left - (left % 64) - 64; x < left + wide; x += 64) {
    for (let y = -60; y < 470; y += 48) {
      g.fillStyle = `rgba(${30 + r() * 10},${30 + r() * 10},${34 + r() * 10},.6)`;
      g.fillRect(x + 1, y + 1, 62, 46);
      for (const [dx, dy] of [[5, 5], [57, 5], [5, 41], [57, 41]]) oval(g, 'rgba(120,124,130,.35)', x + dx, y + dy, 1.1, 1.1);
    }
  }
  // The ribs of the vault overhead, arching between steel columns.
  for (const x of [150, 330, 630, 810]) {
    g.fillStyle = hgrad(g, x - 9, x + 9, [[0, '#0a0b0c'], [0.5, '#2a2c30'], [1, '#08090a']]);
    g.fillRect(x - 9, -80, 18, 520);
    for (let y = -60; y < 440; y += 24) oval(g, 'rgba(150,150,156,.35)', x, y, 1.3, 1.3);
  }
  g.strokeStyle = '#1e2024';
  g.lineWidth = 14;
  for (const [a, b] of [[150, 330], [330, 630], [630, 810]]) {
    g.beginPath();
    g.moveTo(a, 40);
    g.quadraticCurveTo((a + b) / 2, -40, b, 40);
    g.stroke();
  }
  glow(g, '255,190,110', VAULT.lamp, 120, 360, 0.22, 300);
  // Shelves of gold behind it all: bars stacked in rows, catching the lamp.
  for (const [x0, x1, y0] of [[200, 320, 110], [660, 790, 110], [360, 420, 150], [540, 600, 150]]) {
    for (let y = y0; y < y0 + 120; y += 30) {
      ink(g, '#2a2c30', () => g.rect(x0 - 4, y + 22, x1 - x0 + 8, 4), 0.8);
      for (let x = x0; x < x1; x += 13) bar(g, x, y + 22, 0.9, r);
    }
  }
  // The rifle in its glass case on the back wall, between the shelves: a plinth, a brass plate, the rifle on two pegs.
  if (!opts.noCase) rifleCase(g, VAULT.caseX, VAULT.caseY, opts.caseBroken);
  // The lift on the left: brass deco doors in a marble frame, a floor dial over them with its needle.
  {
    const x = VAULT.lift;
    ink(g, '#0e1210', () => g.rect(x - 52, 300, 104, 120), 2);
    g.fillStyle = vgrad(g, 300, 420, [[0, '#1c2420'], [1, '#0e1210']]);
    g.fillRect(x - 48, 304, 96, 116);
    sunburst(g, x, 318, 6, 24, 11);
    if (!opts.liftOpen) liftDoors(g, x, 0);
    ink(g, BRASS, () => g.arc(x, 286, 16, Math.PI, TAU), 1);
    g.fillStyle = '#120e08';
    g.beginPath();
    g.arc(x, 286, 13, Math.PI, TAU);
    g.fill();
    for (let k = 0; k < 7; k++) {
      const a = Math.PI + (k / 6) * Math.PI;
      line(g, GOLDL, 0.8, [[x + Math.cos(a) * 9, 286 + Math.sin(a) * 9], [x + Math.cos(a) * 12, 286 + Math.sin(a) * 12]]);
    }
  }
  // The great round door, open on the right: the frame's ring of bolts, the door itself swung toward us, its thickness and gearing.
  {
    const cx = VAULT.door;
    const cy = 330;
    oval(g, '#050505', cx, cy, 70, 84);
    g.strokeStyle = '#3a3c40';
    g.lineWidth = 10;
    g.beginPath();
    g.ellipse(cx, cy, 72, 86, 0, 0, TAU);
    g.stroke();
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * TAU;
      oval(g, '#6a6c70', cx + Math.cos(a) * 72, cy + Math.sin(a) * 86, 2.2, 2.2);
    }
    // Inside: the deep store, gold glinting in the dark.
    for (let k = 0; k < 14; k++) bar(g, cx - 40 + (k % 7) * 12, cy + 30 + Math.floor(k / 7) * -8, 0.8, r);
    // The door, seen from its edge, swung out to the left of the frame.
    g.fillStyle = hgrad(g, cx - 120, cx - 70, [[0, '#4a4c52'], [1, '#2a2c30']]);
    g.beginPath();
    g.ellipse(cx - 96, cy, 24, 88, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    for (let k = 0; k < 6; k++) ink(g, '#8a8c90', () => g.rect(cx - 82, cy - 60 + k * 24, 16, 6), 0.8);
    ink(g, '#6a6c70', () => g.ellipse(cx - 108, cy, 8, 26, 0, 0, TAU), 1);
  }
  // The counting desk under the lamp: walnut, a green top, stacks of bars and cash, a ledger, an adding machine, the bell push.
  desk(g, VAULT.desk, r);
  // The gold chutes: dark mouths between the floors, rollers at their lips, a glint of gold going down (under the floors' faces).
  g.fillStyle = vgrad(g, 420, 560, [[0, '#060606'], [1, '#000']]);
  g.fillRect(left, 420 + ROOM_BACK, wide, 200);
  // The floors (2.5D): the counting floor and the landings first, then what stands on them (pallets, the gallery's posts), then higher.
  for (const pl of [...platforms].sort((p, q) => q.y - p.y)) vaultFloor(g, pl, r);
}
// One gold bar seen from the front, x its left, y its bottom.
function bar(g, x, y, s, r) {
  const w = 12 * s;
  const h = 6 * s;
  g.fillStyle = r() < 0.5 ? '#c9962e' : '#d9a83a';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.lineTo(x + w - 1.6 * s, y - h);
  g.lineTo(x + 1.6 * s, y - h);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(40,24,6,.8)';
  g.lineWidth = 0.6;
  g.stroke();
  g.fillStyle = 'rgba(255,240,180,.6)';
  g.fillRect(x + 2 * s, y - h + 0.8, w - 4 * s, 0.8);
}
export function rifleCase(g, x, y, broken = 0, gone = false) {
  ink(g, '#1a1612', () => g.rect(x - 60, y + 30, 120, 12), 1.4);
  ink(g, '#2a1a10', () => g.rect(x - 56, y - 30, 112, 60), 1.6);
  g.fillStyle = '#120b07';
  g.fillRect(x - 52, y - 26, 104, 52);
  // The rifle on two brass pegs: long, scope, worn stock (Parker's).
  line(g, BRASS, 2, [[x - 30, y - 2], [x - 30, y + 4]]);
  line(g, BRASS, 2, [[x + 26, y - 2], [x + 26, y + 4]]);
  if (gone) {
    rifleGlass(g, x, y, broken);
    ink(g, BRASS, () => g.rect(x - 16, y + 32, 32, 7), 0.6);
    return;
  }
  ink(g, '#1e1f22', () => g.rect(x - 44, y - 6, 74, 3.4), 0.8);
  ink(g, '#5a3a20', () => {
    g.moveTo(x + 18, y - 6);
    g.lineTo(x + 48, y - 8);
    g.lineTo(x + 50, y + 4);
    g.lineTo(x + 28, y + 2);
    g.lineTo(x + 18, y - 2);
    g.closePath();
  }, 0.8);
  ink(g, '#2a2c30', () => g.roundRect(x - 10, y - 14, 30, 6, 2), 0.8);
  light(g, '255,214,150', x, y - 10, 46, 0.25, 26);
  // A brass plate on the plinth.
  ink(g, BRASS, () => g.rect(x - 16, y + 32, 32, 7), 0.6);
  rifleGlass(g, x, y, broken);
}
function rifleGlass(g, x, y, broken) {
  // The glass: a box with a reflection, or broken out.
  if (broken < 1) {
    g.globalAlpha = 1 - broken;
    g.fillStyle = 'rgba(170,200,230,.1)';
    g.fillRect(x - 52, y - 26, 104, 52);
    g.fillStyle = 'rgba(230,240,255,.3)';
    g.beginPath();
    g.moveTo(x - 40, y - 26);
    g.lineTo(x - 30, y - 26);
    g.lineTo(x - 50, y + 26);
    g.lineTo(x - 52, y + 26);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  }
}
// The lift's doors: two brass leaves with a deco sunburst, open 0 to 1.
export function liftDoors(g, x, open, flat = false) {
  const half = 44 * (1 - open);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? x - 44 : x + 44 - half;
    if (half < 1) continue;
    g.fillStyle = flat ? '#a8823e' : hgrad(g, x0, x0 + half, [[0, '#8a6a32'], [0.5, '#c9a052'], [1, '#7a5a2a']]);
    g.fillRect(x0, 322, half, 98);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(x0, 322, half, 98);
    g.strokeStyle = 'rgba(40,24,6,.6)';
    g.lineWidth = 0.6;
    for (let k = 1; k < 5; k++) {
      g.beginPath();
      g.moveTo(s < 0 ? x0 + half : x0, 340);
      g.lineTo(s < 0 ? x0 + half - k * 8 * (half / 44) : x0 + k * 8 * (half / 44), 410);
      g.stroke();
    }
  }
}
function desk(g, x, r) {
  ink(g, WAL, () => g.rect(x - 70, 380, 140, 8), 1.4);
  ink(g, '#1f3424', () => g.rect(x - 68, 377, 136, 4), 1);
  ink(g, WAL_D, () => g.rect(x - 64, 388, 128, 32), 1.4);
  g.fillStyle = GOLDL;
  g.fillRect(x - 60, 392, 120, 0.8);
  for (const dx of [-36, 36]) ink(g, BRASS, () => g.rect(x + dx - 4, 402, 8, 2), 0.5);
  // On it: stacks of bars, bundles of cash, the ledger open, the adding machine.
  for (let k = 0; k < 5; k++) bar(g, x - 60 + k * 11, 377, 0.8, r);
  for (let k = 0; k < 3; k++) bar(g, x - 54 + k * 11, 372, 0.8, r);
  for (let k = 0; k < 3; k++) ink(g, '#5a7a4a', () => g.rect(x + 2 + k * 9, 370, 8, 7), 0.5);
  ink(g, '#ece4cc', () => g.rect(x + 30, 373, 22, 4), 0.5);
  ink(g, '#2a2c30', () => g.roundRect(x + 52, 366, 14, 11, 2), 0.6);
}
// The Vault's floors in 2.5D (Nov 22, Adrian: Area 2's fight map too): the room rule (depth.js `ROOM_BACK`/`ROOM_FRONT`, the same top
// on every floor, you on its middle line), each floor's top seen from above, its near face under it, and what holds it up down to the
// counting floor: a stack of bars under each pallet, posts under the gallery, brackets under the cages; the catwalks thin like the vents
// (`DUCT_BACK`/`DUCT_FRONT`) on rods from the ribs. Mine.
const V_POST = OVER * (sOf(-12) - 1);
const V_BACK = OVER * (sOf(12) - 1);
function vaultFloor(g, pl, r) {
  const { x, y, w } = pl;
  const x1 = x + w;
  const b = y + ROOM_BACK;
  const f = y + ROOM_FRONT;
  const d = f - b;
  const lip = (c = 'rgba(246,226,166,.8)') => {
    g.fillStyle = c;
    g.fillRect(x, f - 1, w, 1);
  };
  if (y === 420 && w > 300) {
    // The counting floor: green-black marble slabs from above, veins, two brass inlay bands, the brass nosing, its face into the dark.
    g.fillStyle = vgrad(g, b, f, [[0, '#090e0c'], [0.5, '#15201b'], [1, '#203029']]);
    g.fillRect(x, b, w, d);
    for (let sx = x + 92; sx < x1; sx += 92) line(g, 'rgba(0,0,0,.5)', 0.7, [[sx, b], [sx, f]]);
    g.strokeStyle = 'rgba(200,220,210,.1)';
    g.lineWidth = 0.6;
    for (let k = 0; k < 16; k++) {
      const vx = x + r() * w;
      g.beginPath();
      g.moveTo(vx, b + 1 + r() * 4);
      g.bezierCurveTo(vx + 14, b + d * 0.3, vx - 8, b + d * 0.6, vx + 20, f - 1 - r() * 3);
      g.stroke();
    }
    for (const k of [0.16, 0.84]) line(g, 'rgba(217,180,90,.4)', 0.7, [[x, b + d * k], [x1, b + d * k]]);
    g.fillStyle = vgrad(g, b, b + 5, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x, b, w, 5);
    g.fillStyle = vgrad(g, f, f + 100, [[0, '#1c2420'], [0.3, '#0e1210'], [1, '#020202']]);
    g.fillRect(x, f + 2, w, 100);
    g.strokeStyle = 'rgba(200,220,210,.07)';
    g.lineWidth = 0.8;
    for (let k = 0; k < 10; k++) {
      const vx = x + r() * w;
      g.beginPath();
      g.moveTo(vx, f + 4);
      g.bezierCurveTo(vx + 20, f + 20, vx - 10, f + 50, vx + 26, f + 80);
      g.stroke();
    }
    g.fillStyle = BRASS;
    g.fillRect(x, f - 1, w, 3);
    lip('#f6e2a6');
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(x, f + 2, w, 2);
    // The rollers at its ends, where the chutes take the gold down.
    for (const rx of [x + 4, x1 - 4]) for (let ry = f + 8; ry < f + 80; ry += 10) oval(g, '#3a3c40', rx, ry, 4, 3);
    return;
  }
  if (y === 420) {
    // The lift's landing and the door's sill: riveted steel plate from above, a brass nosing, the column under it.
    g.fillStyle = vgrad(g, b, f, [[0, '#1a1c20'], [1, '#34373c']]);
    g.fillRect(x, b, w, d);
    for (let rx = x + 5; rx < x1; rx += 10) {
      oval(g, 'rgba(170,176,186,.4)', rx, b + 2.4, 0.9, 0.6);
      oval(g, 'rgba(170,176,186,.5)', rx, f - 2.6, 0.9, 0.6);
    }
    line(g, 'rgba(0,0,0,.45)', 0.7, [[x + w / 2, b], [x + w / 2, f]]);
    g.fillStyle = vgrad(g, f, f + 100, [[0, '#2a2c30'], [1, '#050505']]);
    g.fillRect(x, f + 2, w, 100);
    for (let rx = x + 6; rx < x1; rx += 10) oval(g, 'rgba(160,160,166,.4)', rx, f + 7, 1, 1);
    g.fillStyle = BRASS;
    g.fillRect(x, f - 1, w, 3);
    lip();
    return;
  }
  if (y === 345) {
    // A pallet on a stack of bars: the stack a block standing on the counting floor (its face in rows of bars down to the floor's near
    // edge), the pallet's boards on top seen from above.
    const floorF = 420 + ROOM_FRONT;
    g.fillStyle = '#0c0a06';
    g.fillRect(x + 2, f + 6, w - 4, floorF - f - 6);
    for (let by = f + 8, row = 0; by < floorF - 3; by += 7, row++) for (let bx = x + 4; bx < x1 - 12; bx += 13) bar(g, bx + (row % 2) * 6, by + 6, 0.95, r);
    g.fillStyle = vgrad(g, f + 6, floorF, [[0, 'rgba(0,0,0,.45)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x + 2, f + 6, w - 4, floorF - f - 6);
    g.fillStyle = vgrad(g, b, f, [[0, '#2e1e10'], [1, '#5a3e24']]);
    g.fillRect(x, b, w, d);
    for (let k = 1; k < 5; k++) line(g, 'rgba(0,0,0,.5)', 0.6, [[x, b + (d * k) / 5], [x1, b + (d * k) / 5]]);
    for (const sx of [x + 3, x + w / 2 - 2, x1 - 7]) line(g, 'rgba(0,0,0,.35)', 4, [[sx + 2, b], [sx + 2, f]]);
    ink(g, '#5a3e24', () => g.rect(x, f, w, 6), 1.2);
    for (let sx = x + 10; sx < x1 - 4; sx += 20) ink(g, '#3a2614', () => g.rect(sx, f + 1.5, 6, 3), 0.5);
    lip('rgba(255,224,176,.6)');
    return;
  }
  if (y === 270 && w === 150) {
    // His gallery over the desk: a steel deck from above with a brass rim, its fascia, two back posts and two front posts down to the floor.
    for (const px of [x + 12, x1 - 12]) {
      g.fillStyle = '#0e0f11';
      g.fillRect(px - 2.5, b + 3, 5, 420 + V_BACK - b - 3);
    }
    for (const px of [x + 10, x1 - 10]) {
      ink(g, '#1e2024', () => g.rect(px - 3, f + 7, 6, 420 + V_POST - f - 7), 1);
      g.fillStyle = 'rgba(200,200,206,.12)';
      g.fillRect(px - 2, f + 7, 1, 420 + V_POST - f - 7);
      ink(g, '#6e4f22', () => g.rect(px - 5, 420 + V_POST - 4, 10, 4), 0.6);
    }
    g.fillStyle = vgrad(g, b, f, [[0, '#17191c'], [1, '#2e3136']]);
    g.fillRect(x, b, w, d);
    for (let k = 1; k < 6; k++) line(g, 'rgba(0,0,0,.4)', 0.5, [[x, b + (d * k) / 6], [x1, b + (d * k) / 6]]);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x, b, w, 1.6);
    ink(g, '#2a2c30', () => g.rect(x, f, w, 7), 1.4);
    g.fillStyle = BRASS;
    g.fillRect(x, f - 1, w, 2);
    lip('#f6e2a6');
    return;
  }
  if (y === 270) {
    // The cash cages on the walls: the cage's roof from above (the ledge), the mesh front full of bundles, an iron bracket to the wall.
    for (const bx of [x + 14, x1 - 14]) {
      line(g, INK, 4, [[bx, f + 90], [bx + (bx < x + w / 2 ? -1 : 1) * 4, f + 120]]);
      line(g, '#2a2c30', 2.4, [[bx, f + 90], [bx + (bx < x + w / 2 ? -1 : 1) * 4, f + 120]]);
    }
    ink(g, '#1e2024', () => g.rect(x, f, w, 90), 1.4);
    for (let cy = f + 8; cy < f + 86; cy += 10) for (let cx = x + 4; cx < x1 - 8; cx += 12) ink(g, r() < 0.7 ? '#4a6a3a' : '#5a7a4a', () => g.rect(cx, cy, 10, 7), 0.4);
    for (let mx = x; mx < x1; mx += 5) line(g, 'rgba(140,144,150,.45)', 0.6, [[mx, f], [mx, f + 90]]);
    g.fillStyle = vgrad(g, b, f, [[0, '#191b1f'], [1, '#33363c']]);
    g.fillRect(x, b, w, d);
    for (let rx = x + 4; rx < x1; rx += 12) oval(g, 'rgba(170,176,186,.45)', rx, f - 2.4, 0.9, 0.6);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, b, w, 1.6);
    g.fillStyle = BRASS;
    g.fillRect(x, f - 1, w, 3);
    lip();
    return;
  }
  // The catwalks under the ribs, thin like the vents: grating from above, its edge, rods up to the ribs.
  const cb = y + DUCT_BACK;
  const cf = y + DUCT_FRONT;
  for (const rx of [x + 6, x1 - 6]) line(g, '#1e2024', 2, [[rx, cb], [rx, y - 60]]);
  g.fillStyle = '#1e2024';
  g.fillRect(x, cb, w, cf - cb);
  for (let gx = x + 2; gx < x1; gx += 4) line(g, 'rgba(0,0,0,.65)', 1, [[gx, cb + 0.6], [gx, cf - 0.6]]);
  ink(g, '#2a2c30', () => g.rect(x, cf, w, 4), 1);
  g.fillStyle = 'rgba(220,220,226,.4)';
  g.fillRect(x, cf - 0.8, w, 0.8);
}
// The vault's live layer in the fight: the lamp's slow swing and pool, motes in its light, the lift's doors and dial.
// lift: { open 0-1, dial 0-1 } from the page (fx).
export function drawVaultLive(g, now, lift = { open: 0, dial: 0 }) {
  const sw = Math.sin(now / 2600) * 0.05;
  const lx = VAULT.lamp + Math.sin(sw) * 160;
  const ly = Math.cos(sw) * 160 - 60;
  line(g, INK, 1.6, [[VAULT.lamp, -60], [lx, ly]]);
  ink(g, '#1d4a32', () => {
    g.moveTo(lx - 16, ly + 10);
    g.quadraticCurveTo(lx - 14, ly, lx - 5, ly - 2);
    g.lineTo(lx + 5, ly - 2);
    g.quadraticCurveTo(lx + 14, ly, lx + 16, ly + 10);
    g.closePath();
  }, 1.2);
  oval(g, 'rgba(255,236,190,.95)', lx, ly + 11, 7, 2);
  light(g, '255,200,130', lx, ly + 14, 30, 0.6, 12);
  glow(g, '255,186,110', lx + sw * 300, 330, 200, 0.16, 120);
  for (let k = 0; k < 18; k++) {
    const t = now / 9000 + k * 0.37;
    const x = VAULT.lamp - 120 + ((k * 53) % 240) + Math.sin(t * 3 + k) * 14;
    const y = 120 + ((t * 40 + k * 31) % 260);
    g.fillStyle = 'rgba(255,226,170,.35)';
    g.fillRect(x, y, 1, 1);
  }
  if (lift.open > 0) {
    const x = VAULT.lift;
    // 2.5D: in the wall, so nothing of it below the landing's back edge.
    g.save();
    g.beginPath();
    g.rect(x - 60, 280, 120, 140 + ROOM_BACK);
    g.clip();
    g.fillStyle = '#0a0806';
    g.fillRect(x - 44, 322, 88, 98);
    light(g, '255,214,150', x, 340, 40, 0.5 * lift.open, 30);
    liftDoors(g, x, lift.open, true);
    g.restore();
  }
  // The floor dial's needle, sweeping down when he calls it.
  const a = Math.PI + 0.15 + lift.dial * (Math.PI - 0.3);
  line(g, '#e6c06a', 1, [[VAULT.lift, 286], [VAULT.lift + Math.cos(a) * 11, 286 + Math.sin(a) * 11]]);
}
