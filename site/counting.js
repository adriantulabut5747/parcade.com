// Area 2's Counting House drawn (Nov 17; rules bank.js, docs/hotel.md). The Boss's private bank under the hotel, after midnight: green-black
// marble, walnut, brass, gold, one warm lamp at a time and dark between them (the War Room's palette, hotel.js). Left to right: the room's
// end wall with the second vent low in it and its grille on the floor, the oak door marked WINERY under a stone arch, the black card, the
// coat check, the pneumatic tube's brass receiver, the teller line behind brass grilles, the first coin chute, the counting floor (sorting
// machines, a belt of coins, the split-flap board of the night's takings, the counting gallery on brass posts), the second chute, the card
// table, the cash cage, the deposit boxes, the sleeper's chair.
// Made to docs/art-upgrade.md: the play plane darkest and most saturated, the floor's top the brightest line, light behind the play plane
// and faint, contact shadows, something alive, a foreground. The back is baked in tiles at the zoom (like crown.js); live bits are cheap.
// Every shape, colour, word and spot here is mine, unconfirmed.
import { canvas, glow, light, ink, line, oval, vgrad, hgrad, mix, ease, clamp01, TAU, INK } from './paint.js';
import { lampBeam } from './hotel.js';
import { ROOM_BACK, ROOM_FRONT, sOf, OVER } from './depth.js';
// 2.5D (Nov 22): the floor's top runs from TB (the wall's foot) to TF (its near edge) round FLOOR; a post at the front of a deck
// (z -12) stands on the floor at FLOOR + POST_FOOT.
const TB = FLOOR + ROOM_BACK;
const TF = FLOOR + ROOM_FRONT;
const POST_FOOT = OVER * (sOf(-12) - 1);
import { sprite, stamp } from './heroes.js';
import { play } from './audio.js';
import { addShake } from './fx.js';
import { drawKnockedOut } from './clubfolk.js';
import { BANK_PLATFORMS, BOARD, CAGE, CARD, CEIL, COATS, DAIS, DOOR, DOOR_X, DRAWER, FLOOR, PITS, ROOM, TUBE, VENT, ZOOM } from './bank.js';

const WAL = '#2a1a12';
const WAL_L = '#3e2819';
const WAL_D = '#170e09';
const BRASS = '#b88a3e';
const BRASS_L = '#e6c06a';
const BRASS_D = '#6e4f22';
const GOLD = '#d9b45a';
const MARB = '#101814';
const MARB_L = '#1a2620';
const FONT = (s, w = 700) => `${w} ${s}px Sora, system-ui, sans-serif`;
// The picture's top and bottom (world y) and the tiles' width.
const TOP = 110;
const BOTTOM = 560;
const TILE = 512;
const LEFT = ROOM.L - 420;
const RIGHT = ROOM.R + 420;
// The pendant lamps (x), hung from the coffers; light pools on the wall and the floor under each. Warmth 0-1.
const LAMPS = [[150, 0.8], [520, 0.9], [715, 1], [1070, 0.85], [1260, 1], [1490, 0.85], [1960, 1], [2165, 0.8], [2440, 0.7]];
const LAMP_Y = CEIL + 64;
// The coin belts under the sorting machines, and the card table.
const BELTS = [[1000, 1110], [1390, 1630]];
const TABLE = 1960;
// Columns in the foreground, passing in front at 1.25x (x at the room's middle).
const FRONT = [-200, 900, 2100, 3300];
const FRONT_K = 1.25;
const hash = (a, b = 0, c = 0) => {
  const h = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return h - Math.floor(h);
};
const hit = (x0, x1, a, b) => b > x0 && a < x1;
const lampAt = (x) => LAMPS.reduce((m, [lx, w]) => Math.max(m, w * Math.max(0, 1 - ((x - lx) / 230) ** 2)), 0);

// ---------- Pieces ----------
function rect(g, fill, x, y, w, h, lw = 1) {
  ink(g, fill, () => g.rect(x, y, w, h), lw);
}
// Green-black marble: veins that wander, a few pale, most dark.
function marble(g, x0, x1, y0, y1, seed) {
  g.fillStyle = vgrad(g, y0, y1, [[0, MARB_L], [1, MARB]]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let cx = Math.floor(x0 / 40) * 40; cx < x1; cx += 40) {
    for (let k = 0; k < 2; k++) {
      const r = (n) => hash(cx, seed + k, n);
      const pale = r(1) < 0.3;
      g.strokeStyle = pale ? `rgba(200,214,196,${0.05 + r(2) * 0.06})` : `rgba(0,0,0,${0.18 + r(2) * 0.15})`;
      g.lineWidth = 0.4 + r(3) * 0.7;
      g.beginPath();
      let x = cx + r(4) * 40;
      let y = y0 + r(5) * (y1 - y0);
      g.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        const nx = x + (r(6 + s) - 0.3) * 30;
        const ny = y + (r(10 + s) - 0.5) * 34;
        g.quadraticCurveTo((x + nx) / 2 + (r(14 + s) - 0.5) * 10, (y + ny) / 2, nx, ny);
        x = nx;
        y = ny;
      }
      g.stroke();
    }
  }
}
// A walnut panel with grain and a sunk gold inlay frame.
function panel(g, x, y, w, h, seed, inlay = true) {
  g.fillStyle = vgrad(g, y, y + h, [[0, WAL_L], [1, WAL]]);
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(0,0,0,.2)';
  g.lineWidth = 0.6;
  for (let k = 0; k < w / 3; k++) {
    const gx = x + hash(seed, k) * w;
    g.beginPath();
    g.moveTo(gx, y + 2);
    g.bezierCurveTo(gx + (hash(seed, k, 1) - 0.5) * 6, y + h * 0.3, gx + (hash(seed, k, 2) - 0.5) * 6, y + h * 0.7, gx, y + h - 2);
    g.stroke();
  }
  if (inlay) {
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 1.2;
    g.strokeRect(x + 4, y + 4, w - 8, h - 8);
    g.strokeStyle = 'rgba(217,180,90,.42)';
    g.lineWidth = 0.6;
    g.strokeRect(x + 5, y + 5, w - 10, h - 10);
  }
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.strokeRect(x, y, w, h);
}
// A fluted walnut pilaster with a brass capital and base.
function pilaster(g, x, y0, y1, w = 22) {
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, WAL_D], [0.4, WAL_L], [1, WAL_D]]);
  g.fillRect(x - w / 2, y0, w, y1 - y0);
  for (let k = -2; k <= 2; k++) {
    line(g, 'rgba(0,0,0,.45)', 1.2, [[x + k * 4, y0 + 14], [x + k * 4, y1 - 14]]);
    line(g, 'rgba(255,220,160,.07)', 0.6, [[x + k * 4 + 1, y0 + 14], [x + k * 4 + 1, y1 - 14]]);
  }
  rect(g, BRASS, x - w / 2 - 4, y0, w + 8, 8, 1);
  line(g, BRASS_L, 0.8, [[x - w / 2 - 3, y0 + 1.5], [x + w / 2 + 3, y0 + 1.5]]);
  rect(g, BRASS_D, x - w / 2 - 3, y1 - 8, w + 6, 8, 1);
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.strokeRect(x - w / 2, y0, w, y1 - y0);
}
function crownMark(g, x, y, s, fill = GOLD) {
  ink(g, fill, () => {
    g.moveTo(x - s, y + s * 0.5);
    g.lineTo(x - s, y - s * 0.3);
    g.lineTo(x - s * 0.5, y + s * 0.05);
    g.lineTo(x, y - s * 0.6);
    g.lineTo(x + s * 0.5, y + s * 0.05);
    g.lineTo(x + s, y - s * 0.3);
    g.lineTo(x + s, y + s * 0.5);
    g.closePath();
  }, 0.8);
  for (const dx of [-s, 0, s]) oval(g, fill, x + dx, y - (dx ? s * 0.38 : s * 0.7), s * 0.14, s * 0.14);
}
function plate(g, x, y, w, text, size = 7) {
  rect(g, '#0e0c0a', x - w / 2 - 2, y - size - 4, w + 4, size + 9, 1);
  rect(g, BRASS, x - w / 2, y - size - 2, w, size + 5, 0.8);
  g.fillStyle = 'rgba(255,240,200,.25)';
  g.fillRect(x - w / 2 + 1, y - size - 1.4, w - 2, 1);
  for (const dx of [-w / 2 + 3, w / 2 - 3]) oval(g, BRASS_D, x + dx, y - size / 2 + 0.5, 0.9, 0.9);
  g.fillStyle = '#1a1208';
  g.font = FONT(size, 800);
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText(text, x, y + 0.5);
}
// A soft contact shadow on the floor under something standing on it.
function contact(g, x, w, a = 0.5, y = FLOOR) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.16);
  glow(g, '0,0,0', 0, 0, w, a * 1.6);
  g.restore();
}

// ---------- The room, painted over [x0, x1] (a tile's span; everything is placed, so tiles meet) ----------
function paintRoom(g, x0, x1) {
  // Black outside the room's ends.
  g.fillStyle = '#040303';
  g.fillRect(x0, TOP, x1 - x0, BOTTOM - TOP);
  const a = Math.max(x0, ROOM.L);
  const b = Math.min(x1, ROOM.R);
  if (b > a) {
    // The coffered ceiling, its cornice and the frieze.
    g.fillStyle = vgrad(g, TOP, CEIL, [[0, '#0a0706'], [1, '#1a110c']]);
    g.fillRect(a, TOP, b - a, CEIL - TOP);
    for (let cx = Math.floor(a / 80) * 80; cx < b; cx += 80) {
      rect(g, '#120c08', cx + 6, TOP + 20, 68, CEIL - TOP - 30, 1);
      g.fillStyle = 'rgba(217,180,90,.18)';
      g.fillRect(cx + 9, CEIL - 14, 62, 1);
      oval(g, 'rgba(217,180,90,.3)', cx + 40, CEIL - 34, 4, 2.4);
    }
    rect(g, '#21160f', a, CEIL - 6, b - a, 14, 1.2);
    g.fillStyle = '#0c0806';
    for (let dx = Math.floor(a / 9) * 9; dx < b; dx += 9) g.fillRect(dx, CEIL + 2, 4, 4);
    line(g, GOLD, 1, [[a, CEIL + 8], [b, CEIL + 8]]);
    // Upper wall: marble between pilasters.
    marble(g, a, b, CEIL + 9, FLOOR - 52, 7);
    // Wainscot: walnut panels under a brass rail.
    for (let px = Math.floor(a / 60) * 60; px < b; px += 60) panel(g, px, FLOOR - 50, 60, 50, px, true);
    rect(g, BRASS, a, FLOOR - 54, b - a, 5, 1);
    line(g, BRASS_L, 0.6, [[a, FLOOR - 53], [b, FLOOR - 53]]);
    for (let px = Math.floor((a - 120) / 240) * 240 + 120; px < b + 20; px += 240) if (px > ROOM.L + 20 && px < CAGE.x1 && px !== TUBE) pilaster(g, px, CEIL + 9, FLOOR - 54);
  }
  // The floor: dark marble, a brass nosing (the brightest line), gold inlay, its face falling away to black.
  for (const pl of BANK_PLATFORMS) {
    if (pl.y !== FLOOR || !hit(x0, x1, pl.x, pl.x + pl.w)) continue;
    const fa = Math.max(x0, pl.x);
    const fb = Math.min(x1, pl.x + pl.w);
    // Nov 22 (2.5D, Adrian: Area 2 like Area 1): the floor's top seen from above, from the wall's foot (TB) to its near edge (TF), everyone
    // on its middle line (FLOOR): dark green marble in big slabs, a vein or two, two gold inlay bands, the lamps in the polish, the brass
    // nosing on the near edge (the brightest line); then its face falling away to black. Placed by x (hash), so the tiles meet.
    marble(g, fa, fb, TF, BOTTOM, 31);
    // Darker than the wall: the play plane is the darkest thing on screen (docs/art-upgrade.md).
    g.fillStyle = vgrad(g, TF, BOTTOM, [[0, 'rgba(2,4,3,.55)'], [0.3, 'rgba(2,3,3,.75)'], [1, 'rgba(0,0,0,.97)']]);
    g.fillRect(fa, TF, fb - fa, BOTTOM - TF);
    line(g, 'rgba(217,180,90,.35)', 0.8, [[fa, TF + 12], [fb, TF + 12]]);
    for (let dx = Math.ceil(fa / 46) * 46; dx < fb; dx += 46) oval(g, 'rgba(217,180,90,.35)', dx, TF + 12, 1.6, 1.6);
    const fd = TF - TB;
    g.fillStyle = vgrad(g, TB, TF, [[0, '#0a0f0d'], [0.5, '#16211c'], [1, '#1f2d26']]);
    g.fillRect(fa, TB, fb - fa, fd);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(fa, TB, fb - fa, 1.8);
    for (let dx = Math.ceil(fa / 92) * 92; dx < fb; dx += 92) line(g, 'rgba(0,0,0,.5)', 0.7, [[dx, TB], [dx, TF]]);
    for (let dx = Math.ceil(fa / 37) * 37; dx < fb; dx += 37) {
      if (hash(dx, 41) > 0.45) continue;
      const vy0 = TB + 2 + hash(dx, 42) * (fd - 4);
      line(g, 'rgba(190,214,200,.08)', 0.5, [[dx, vy0], [dx + 18 + hash(dx, 43) * 30, vy0 + (hash(dx, 44) - 0.5) * 6]]);
    }
    for (const k of [0.16, 0.84]) line(g, 'rgba(217,180,90,.42)', 0.7, [[fa, TB + fd * k], [fb, TB + fd * k]]);
    for (const [lx, w] of LAMPS) if (lx > fa - 60 && lx < fb + 60) glow(g, '255,214,150', lx, FLOOR, 46, 0.14 * w, fd * 0.32);
    rect(g, BRASS, fa, TF - 1, fb - fa, 4, 0.8);
    line(g, '#f6e2a6', 1.2, [[fa, TF - 0.6], [fb, TF - 0.6]]);
  }
  // The chutes: brass-lipped holes in the floor, the shaft falling away into the dark, a faint gold far down.
  for (const [pa, pb] of PITS) {
    if (!hit(x0, x1, pa - 20, pb + 20)) continue;
    // A hole through the floor's top: dark from the wall's foot down (2.5D, Nov 22).
    g.fillStyle = '#020202';
    g.fillRect(pa, TB, pb - pa, BOTTOM - TB);
    glow(g, '217,170,70', (pa + pb) / 2, BOTTOM + 20, (pb - pa) * 0.7, 0.25, 70);
    for (const [ex, d] of [[pa, 1], [pb, -1]]) {
      g.fillStyle = hgrad(g, ex, ex + d * 16, [[0, 'rgba(60,44,24,.9)'], [1, 'rgba(20,14,8,0)']]);
      g.fillRect(Math.min(ex, ex + d * 16), FLOOR + 3, 16, 90);
      rect(g, BRASS, ex - (d > 0 ? 6 : 0), TB, 6, TF - TB + 4, 1);
      for (let ry = FLOOR + 20; ry < FLOOR + 90; ry += 12) oval(g, 'rgba(184,138,62,.35)', ex + d * 3, ry, 0.9, 0.9);
    }
  }

  // ---------- The end walls: dressed stone, past them black ----------
  for (const [ex, d] of [[ROOM.L, -1], [ROOM.R, 1]]) {
    if (!hit(x0, x1, ex - 60, ex + 60)) continue;
    const xa = d < 0 ? ex - 40 : ex;
    g.fillStyle = hgrad(g, xa, xa + 40, d < 0 ? [[0, '#0a0807'], [1, '#2a221c']] : [[0, '#2a221c'], [1, '#0a0807']]);
    g.fillRect(xa, CEIL - 10, 40, FLOOR - CEIL + 10);
    for (let y = CEIL; y < FLOOR; y += 26) {
      const off = (Math.floor(y / 26) % 2) * 20;
      for (let bx = xa - off; bx < xa + 40; bx += 40) {
        g.strokeStyle = 'rgba(0,0,0,.6)';
        g.lineWidth = 1;
        g.strokeRect(Math.max(xa, bx), y, Math.min(40, xa + 40 - Math.max(xa, bx)), 26);
      }
    }
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.strokeRect(xa, CEIL - 10, 40, FLOOR - CEIL + 10);
  }
  // The vent high in the left wall's face (its grille on the floor is live, drawGrille: the vent film drops it there).
  if (hit(x0, x1, VENT.x0 - 20, VENT.x1 + 20)) {
    rect(g, '#2a2c30', VENT.x0 - 5, VENT.y0 - 5, VENT.x1 - VENT.x0 + 10, VENT.y1 - VENT.y0 + 10, 1.2);
    g.fillStyle = '#030303';
    g.fillRect(VENT.x0, VENT.y0, VENT.x1 - VENT.x0, VENT.y1 - VENT.y0);
    g.fillStyle = vgrad(g, VENT.y0, VENT.y1, [[0, 'rgba(60,64,70,.5)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(VENT.x0, VENT.y0, VENT.x1 - VENT.x0, 6);
    rect(g, '#141518', VENT.x0 + 10, VENT.y0 + 7, VENT.x1 - VENT.x0 - 20, VENT.y1 - VENT.y0 - 12, 0.8);
    g.fillStyle = '#020202';
    g.fillRect(VENT.x0 + 18, VENT.y0 + 12, VENT.x1 - VENT.x0 - 36, VENT.y1 - VENT.y0 - 20);
    for (const [ax, bx] of [[VENT.x0, VENT.x0 + 10], [VENT.x1, VENT.x1 - 10]]) line(g, 'rgba(120,126,134,.35)', 0.7, [[ax, VENT.y0], [bx, VENT.y0 + 7]]);
    for (const [sx, sy] of [[VENT.x0 - 2, VENT.y0 - 2], [VENT.x1 + 2, VENT.y0 - 2], [VENT.x0 - 2, VENT.y1 + 2], [VENT.x1 + 2, VENT.y1 + 2]]) oval(g, '#6a6e74', sx, sy, 1, 1);
  }
  // ---------- The door marked WINERY: a stone arch, oak planks, iron straps and studs, a brass sign; lamps either side ----------
  if (hit(x0, x1, DOOR.x0 - 60, DOOR.x1 + 60)) {
    // It's in the wall: cut at the floor's back edge (2.5D, Nov 22).
    g.save();
    g.beginPath();
    g.rect(DOOR.x0 - 80, TOP, DOOR.x1 - DOOR.x0 + 160, TB - TOP);
    g.clip();
    const { x0: dx0, x1: dx1, top } = DOOR;
    const mid = DOOR_X;
    const w = dx1 - dx0;
    // The arch: dressed stone blocks round the opening, a keystone with his crown.
    ink(g, '#2b2420', () => {
      g.moveTo(dx0 - 16, FLOOR);
      g.lineTo(dx0 - 16, top + 30);
      g.arc(mid, top + 30, w / 2 + 16, Math.PI, 0);
      g.lineTo(dx1 + 16, FLOOR);
      g.closePath();
    }, 1.4);
    g.strokeStyle = 'rgba(0,0,0,.55)';
    g.lineWidth = 1;
    for (let k = 0; k <= 8; k++) {
      const an = Math.PI + (k / 8) * Math.PI;
      g.beginPath();
      g.moveTo(mid + Math.cos(an) * (w / 2), top + 30 + Math.sin(an) * (w / 2));
      g.lineTo(mid + Math.cos(an) * (w / 2 + 16), top + 30 + Math.sin(an) * (w / 2 + 16));
      g.stroke();
    }
    for (let y = top + 44; y < FLOOR; y += 22) for (const sx of [dx0 - 16, dx1]) line(g, 'rgba(0,0,0,.55)', 1, [[sx, y], [sx + 16, y]]);
    rect(g, '#3a312a', mid - 9, top - 22, 18, 22, 1.2);
    crownMark(g, mid, top - 9, 5, BRASS);
    // The door: oak planks under the arch.
    g.save();
    g.beginPath();
    g.moveTo(dx0, FLOOR);
    g.lineTo(dx0, top + 30);
    g.arc(mid, top + 30, w / 2, Math.PI, 0);
    g.lineTo(dx1, FLOOR);
    g.closePath();
    g.clip();
    g.fillStyle = hgrad(g, dx0, dx1, [[0, '#2a1a10'], [0.5, '#3a2616'], [1, '#22150c']]);
    g.fillRect(dx0, top - 30, w, FLOOR - top + 30);
    for (let px = dx0; px < dx1; px += 14) {
      line(g, 'rgba(0,0,0,.55)', 1.2, [[px, top - 30], [px, FLOOR]]);
      for (let k = 0; k < 4; k++) {
        const gx = px + 2 + hash(px, k) * 10;
        line(g, 'rgba(0,0,0,.2)', 0.5, [[gx, top - 20], [gx + (hash(px, k, 2) - 0.5) * 3, FLOOR]]);
      }
    }
    for (const sy of [top + 40, FLOOR - 40]) {
      rect(g, '#1a1a1c', dx0, sy, w, 7, 1);
      for (let sx = dx0 + 6; sx < dx1; sx += 12) oval(g, '#4a4a4e', sx, sy + 3.5, 1.4, 1.4);
    }
    g.restore();
    ink(g, null, () => {
      g.moveTo(dx0, FLOOR);
      g.lineTo(dx0, top + 30);
      g.arc(mid, top + 30, w / 2, Math.PI, 0);
      g.lineTo(dx1, FLOOR);
    }, 1.6);
    // The ring pull.
    ink(g, null, () => g.arc(dx1 - 18, FLOOR - 70, 5, 0, TAU), 1.6);
    g.strokeStyle = '#4a4a4e';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(dx1 - 18, FLOOR - 70, 5, 0, TAU);
    g.stroke();
    // WINERY on a brass sign over the arch (Adrian's word).
    plate(g, mid, top - 30, 60, 'WINERY', 8);
    contact(g, mid, w * 0.7, 0.35);
    // Wall lamps either side: brass arms, cream shades.
    for (const sx of [dx0 - 34, dx1 + 34]) {
      line(g, BRASS, 1.6, [[sx, top + 50], [sx, top + 36]]);
      ink(g, '#f0dca8', () => {
        g.moveTo(sx - 6, top + 36);
        g.lineTo(sx + 6, top + 36);
        g.lineTo(sx + 4, top + 26);
        g.lineTo(sx - 4, top + 26);
        g.closePath();
      }, 0.8);
      light(g, '255,206,130', sx, top + 32, 40, 0.35, 34);
    }
    g.restore();
  }
  // ---------- The coat check: an alcove, a half door with a ledge, coats on pegs, hats on a shelf, a brass plate ----------
  if (hit(x0, x1, COATS - 60, COATS + 60)) {
    const ax0 = COATS - 44;
    const ax1 = COATS + 44;
    const at = FLOOR - 128;
    rect(g, '#0b0807', ax0, at, ax1 - ax0, FLOOR - at - 50, 1.2);
    glow(g, '255,190,110', COATS, at + 40, 50, 0.18, 40);
    line(g, BRASS, 1.4, [[ax0 + 4, at + 22], [ax1 - 4, at + 22]]);
    // Coats: long dark shapes, one camel, hung from the rail.
    const COAT = ['#1d1f26', '#2a2622', '#5a4630', '#1a1c22', '#2c2f38'];
    for (let k = 0; k < 5; k++) {
      const cx = ax0 + 12 + k * 16;
      if (Math.abs(cx - COATS) < 6) continue;
      ink(g, COAT[k], () => {
        g.moveTo(cx - 5, at + 24);
        g.lineTo(cx + 5, at + 24);
        g.lineTo(cx + 8, at + 70);
        g.lineTo(cx - 8, at + 70);
        g.closePath();
      }, 0.9);
      line(g, 'rgba(0,0,0,.4)', 0.7, [[cx, at + 26], [cx, at + 68]]);
    }
    // The shelf over them, two hats.
    rect(g, WAL, ax0 + 2, at + 8, ax1 - ax0 - 4, 4, 0.8);
    for (const hx of [ax0 + 16, ax1 - 18]) {
      ink(g, '#1e1f25', () => g.ellipse(hx, at + 6, 7, 4, 0, Math.PI, 0), 0.8);
      ink(g, '#17181d', () => g.ellipse(hx, at + 7, 10, 1.6, 0, 0, TAU), 0.8);
    }
    // The half door, its ledge, and a bell on it.
    panel(g, ax0 - 4, FLOOR - 50, ax1 - ax0 + 8, 50, 909);
    rect(g, WAL_L, ax0 - 8, FLOOR - 54, ax1 - ax0 + 16, 6, 1);
    line(g, 'rgba(255,220,160,.2)', 0.6, [[ax0 - 7, FLOOR - 53], [ax1 + 7, FLOOR - 53]]);
    ink(g, BRASS, () => g.arc(ax1 - 6, FLOOR - 54, 3.5, Math.PI, 0), 0.8);
    plate(g, COATS, at - 6, 38, 'COATS', 6);
  }
  // ---------- The pneumatic tube: brass pipes down from the ceiling into a receiver with a bell mouth, a wire basket under it ----------
  if (hit(x0, x1, TUBE - 50, TUBE + 50)) {
    for (const dx of [-8, 8]) {
      rect(g, BRASS_D, TUBE + dx - 3.5, CEIL + 8, 7, FLOOR - 120 - CEIL, 1);
      line(g, 'rgba(255,230,170,.3)', 0.8, [[TUBE + dx - 1.5, CEIL + 8], [TUBE + dx - 1.5, FLOOR - 112]]);
      for (let y = CEIL + 30; y < FLOOR - 120; y += 34) rect(g, BRASS, TUBE + dx - 5, y, 10, 3, 0.6);
    }
    ink(g, BRASS, () => {
      g.moveTo(TUBE - 14, FLOOR - 112);
      g.lineTo(TUBE + 14, FLOOR - 112);
      g.lineTo(TUBE + 20, FLOOR - 92);
      g.lineTo(TUBE - 20, FLOOR - 92);
      g.closePath();
    }, 1.2);
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(TUBE - 17, FLOOR - 95, 34, 3);
    line(g, BRASS_L, 0.7, [[TUBE - 12, FLOOR - 110], [TUBE + 12, FLOOR - 110]]);
    plate(g, TUBE, FLOOR - 120, 34, 'POST', 5);
    // The basket, on a bracket.
    line(g, '#3a3c40', 1.4, [[TUBE - 18, FLOOR - 66], [TUBE + 18, FLOOR - 66]]);
    g.strokeStyle = '#4a4c52';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(TUBE - 16, FLOOR - 82);
    g.lineTo(TUBE - 14, FLOOR - 66);
    g.lineTo(TUBE + 14, FLOOR - 66);
    g.lineTo(TUBE + 16, FLOOR - 82);
    for (let k = -12; k <= 12; k += 6) {
      g.moveTo(TUBE + k * 1.1, FLOOR - 82);
      g.lineTo(TUBE + k, FLOOR - 66);
    }
    g.stroke();
  }
  // ---------- The teller line: a marble counter with a brass kick, brass grilles with arched windows, green lamps behind ----------
  if (hit(x0, x1, 620, 810)) {
    const tx0 = 630;
    const tx1 = 792;
    const ct = FLOOR - 62;
    // Behind the grilles: the tellers' dark room, a lamp at each window.
    g.fillStyle = '#080605';
    g.fillRect(tx0 + 4, CEIL + 50, tx1 - tx0 - 8, ct - CEIL - 50);
    for (let k = 0; k < 3; k++) {
      const wx = tx0 + 27 + k * 54;
      glow(g, '160,220,150', wx, ct - 16, 30, 0.22, 20);
      ink(g, '#1f6a3e', () => g.ellipse(wx, ct - 16, 8, 3.5, 0, Math.PI, 0), 0.8);
      line(g, BRASS, 1, [[wx, ct - 16], [wx, ct - 2]]);
      g.fillStyle = 'rgba(255,240,190,.75)';
      g.fillRect(wx - 5, ct - 16.5, 10, 1);
      // The grille: an arched window, bars, a brass frame, the teller's slot.
      g.strokeStyle = BRASS;
      g.lineWidth = 1;
      for (let bx = wx - 20; bx <= wx + 20; bx += 5) {
        g.beginPath();
        g.moveTo(bx, ct - 4);
        g.lineTo(bx, ct - 58 + Math.abs(bx - wx) * 0.5);
        g.stroke();
      }
      ink(g, null, () => {
        g.moveTo(wx - 22, ct - 4);
        g.lineTo(wx - 22, ct - 50);
        g.quadraticCurveTo(wx, ct - 72, wx + 22, ct - 50);
        g.lineTo(wx + 22, ct - 4);
      }, 1.4);
      g.strokeStyle = BRASS_L;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(wx - 22, ct - 50);
      g.quadraticCurveTo(wx, ct - 72, wx + 22, ct - 50);
      g.stroke();
      rect(g, '#050403', wx - 12, ct - 8, 24, 5, 0.8);
      g.fillStyle = 'rgba(217,180,90,.7)';
      g.font = FONT(4.2, 800);
      g.textAlign = 'center';
      g.fillText(String(k + 1), wx, ct - 60);
    }
    // Panels between the windows, up to the frieze.
    for (const px of [tx0, tx0 + 51, tx0 + 105, tx1 - 4]) rect(g, WAL, px, CEIL + 46, 6, ct - CEIL - 46, 1);
    rect(g, WAL_L, tx0 - 4, CEIL + 40, tx1 - tx0 + 8, 10, 1.2);
    plate(g, (tx0 + tx1) / 2, CEIL + 36, 50, 'TELLERS', 5.5);
    // The counter.
    marble(g, tx0 - 6, tx1 + 6, ct, FLOOR, 61);
    rect(g, null, tx0 - 6, ct, tx1 - tx0 + 12, FLOOR - ct, 1.2);
    rect(g, WAL_L, tx0 - 10, ct - 5, tx1 - tx0 + 20, 6, 1.2);
    line(g, 'rgba(255,220,160,.25)', 0.7, [[tx0 - 9, ct - 4], [tx1 + 9, ct - 4]]);
    rect(g, BRASS, tx0 - 6, FLOOR - 8, tx1 - tx0 + 12, 8, 1);
    // A pen on its chain, a ledger, a stack of slips on the ledge.
    rect(g, '#efe6cf', tx0 + 70, ct - 8, 12, 3, 0.6);
    rect(g, '#3a1a14', tx0 + 120, ct - 9, 16, 4, 0.7);
    contact(g, (tx0 + tx1) / 2, 100, 0.45);
  }
  // ---------- The counting floor ----------
  // The board of the night's takings, high on the wall: a black frame, its brass rim and lettering (the flaps are live).
  if (hit(x0, x1, BOARD - 120, BOARD + 120)) {
    rect(g, '#0a0908', BOARD - 104, CEIL + 22, 208, 70, 1.4);
    rect(g, BRASS, BOARD - 108, CEIL + 18, 216, 5, 1);
    rect(g, BRASS_D, BOARD - 108, CEIL + 90, 216, 5, 1);
    g.fillStyle = GOLD;
    g.font = FONT(6.5, 800);
    g.textAlign = 'center';
    g.fillText('TONIGHT', BOARD, CEIL + 33);
    crownMark(g, BOARD - 88, CEIL + 30, 5);
    crownMark(g, BOARD + 88, CEIL + 30, 5);
  }
  // The sorting machines along the back: brass cabinets with hoppers, gauges and chutes, a belt of coins under them (live).
  for (const mx of [1040, 1430, 1550]) {
    if (!hit(x0, x1, mx - 60, mx + 60)) continue;
    const my = FLOOR - 140;
    ink(g, '#2a2420', () => {
      g.moveTo(mx - 26, my);
      g.lineTo(mx + 26, my);
      g.lineTo(mx + 10, my + 24);
      g.lineTo(mx - 10, my + 24);
      g.closePath();
    }, 1.2);
    g.fillStyle = 'rgba(217,170,70,.5)';
    for (let k = 0; k < 9; k++) oval(g, `rgba(${200 + hash(mx, k) * 40},${150 + hash(mx, k, 1) * 40},60,.9)`, mx - 18 + hash(mx, k, 2) * 36, my + 3 + hash(mx, k, 3) * 4, 3, 1.2);
    g.fillStyle = hgrad(g, mx - 30, mx + 30, [[0, BRASS_D], [0.35, BRASS], [0.6, BRASS_L], [1, BRASS_D]]);
    g.fillRect(mx - 30, my + 24, 60, 70);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(mx - 30, my + 24, 60, 70);
    for (let k = 0; k < 4; k++) rect(g, '#1a1410', mx - 24 + k * 13, my + 70, 9, 22, 0.8);
    oval(g, '#efe6cf', mx - 14, my + 40, 6, 6);
    ink(g, null, () => g.arc(mx - 14, my + 40, 6, 0, TAU), 1);
    line(g, '#b8322a', 0.9, [[mx - 14, my + 40], [mx - 10, my + 36]]);
    for (let k = 0; k < 3; k++) rect(g, '#1a1410', mx + 4 + k * 7, my + 34, 4, 12, 0.6);
    rect(g, '#2a2420', mx - 32, FLOOR - 50, 64, 6, 1);
    contact(g, mx, 40, 0.5);
  }
  // The belt: a dark band on rollers along the back under the machines.
  for (const [ba, bb] of BELTS) {
    if (!hit(x0, x1, ba, bb)) continue;
    rect(g, '#141210', ba, FLOOR - 50, bb - ba, 8, 1);
    for (let rx = ba + 6; rx < bb; rx += 18) oval(g, '#3a342c', rx, FLOOR - 46, 3, 3);
  }
  // The counting gallery: a walnut deck on brass posts, its edge gold-lined, the counting table on it with the stacks and a green lamp.
  if (hit(x0, x1, DAIS.x0 - 20, DAIS.x1 + 20)) {
    const { x0: g0, x1: g1, y } = DAIS;
    // 2.5D (Nov 22): the deck's top seen from above (walnut boards from its back edge to its near edge, you on its middle line), its
    // fascia under the near edge, brass posts from there down to the floor's near half.
    const db = y + ROOM_BACK;
    const df = y + ROOM_FRONT;
    const foot = FLOOR + POST_FOOT;
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(g0, df + 10, g1 - g0, 26);
    for (let px = g0 + 14; px < g1; px += 48) {
      g.fillStyle = hgrad(g, px - 3, px + 3, [[0, BRASS_D], [0.5, BRASS_L], [1, BRASS_D]]);
      g.fillRect(px - 3, df + 10, 6, foot - df - 10);
      g.strokeStyle = INK;
      g.lineWidth = 0.9;
      g.strokeRect(px - 3, df + 10, 6, foot - df - 10);
      rect(g, BRASS, px - 5, foot - 5, 10, 5, 0.8);
      contact(g, px, 10, 0.5, foot);
    }
    g.fillStyle = vgrad(g, db, df, [[0, WAL_D], [1, WAL_L]]);
    g.fillRect(g0, db, g1 - g0, df - db);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(g0, db, g1 - g0, 1.6);
    for (let k = 1; k < 4; k++) line(g, 'rgba(0,0,0,.45)', 0.6, [[g0, db + ((df - db) * k) / 4], [g1, db + ((df - db) * k) / 4]]);
    for (let k = 0; k < 4; k++) for (let px = g0 + 20 + hash(k, 51) * 60; px < g1; px += 70 + hash(px, k) * 50) line(g, 'rgba(0,0,0,.4)', 0.6, [[px, db + ((df - db) * k) / 4], [px, db + ((df - db) * (k + 1)) / 4]]);
    g.fillStyle = vgrad(g, df, df + 11, [[0, WAL_L], [1, WAL_D]]);
    g.fillRect(g0, df, g1 - g0, 11);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(g0, df, g1 - g0, 11);
    line(g, '#f6e2a6', 1.1, [[g0, df + 0.6], [g1, df + 0.6]]);
    line(g, 'rgba(217,180,90,.5)', 0.7, [[g0, df + 7], [g1, df + 7]]);
    // The counting table: a green baize top on turned legs.
    const tx = (g0 + g1) / 2 + 30;
    rect(g, WAL, tx - 44, y - 30, 88, 6, 1.2);
    g.fillStyle = '#1e4a32';
    g.fillRect(tx - 42, y - 31, 84, 2);
    for (const lx of [tx - 38, tx + 38]) rect(g, WAL_D, lx - 2, y - 24, 4, 24, 0.8);
    // Stacks of notes in bands, columns of coin, a ledger open.
    for (let k = 0; k < 6; k++) {
      const sx = tx - 34 + k * 10;
      const h = 4 + Math.floor(hash(k, 3) * 5) * 2;
      for (let s = 0; s < h; s += 2) {
        g.fillStyle = s % 4 ? '#6f8a5e' : '#5f7a50';
        g.fillRect(sx, y - 32 - s - 2, 8, 2);
      }
      g.fillStyle = '#efe6cf';
      g.fillRect(sx + 3, y - 32 - h, 2, h);
    }
    for (let k = 0; k < 3; k++) {
      const cx = tx + 30 + k * 4;
      for (let s = 0; s < 4 + k * 2; s++) oval(g, s % 2 ? '#e6c06a' : '#c89a3e', cx, y - 33 - s * 1.4, 2, 0.8);
    }
    ink(g, '#efe6cf', () => g.rect(tx - 60, y - 33, 14, 3), 0.6);
    // His green lamp on the table.
    line(g, BRASS, 1, [[tx + 8, y - 31], [tx + 8, y - 44]]);
    ink(g, '#1f6a3e', () => g.ellipse(tx + 8, y - 44, 10, 4.5, 0, Math.PI, 0), 0.9);
    glow(g, '170,230,160', tx + 8, y - 36, 44, 0.22, 16);
  }
  // ---------- The back: the card table, the cash cage, the deposit boxes, the sleeper's chair ----------
  if (hit(x0, x1, TABLE - 100, TABLE + 70)) {
    const tx = TABLE;
    // Table and its hanging lamp's pool; chips, cards, a bottle, an ashtray.
    rect(g, '#14301f', tx - 38, FLOOR - 34, 76, 5, 1.2);
    rect(g, WAL, tx - 40, FLOOR - 29, 80, 4, 1);
    for (const lx of [tx - 32, tx + 32]) rect(g, WAL_D, lx - 2, FLOOR - 25, 4, 25, 0.8);
    for (let k = 0; k < 5; k++) rect(g, '#efe6cf', tx - 22 + k * 7, FLOOR - 36, 5, 2, 0.4);
    for (let k = 0; k < 4; k++) oval(g, ['#b8322a', '#efe6cf', '#1e1f25', '#d9b45a'][k], tx + 16 + k * 4, FLOOR - 36 - (k % 2), 2, 0.9);
    rect(g, '#2a3a24', tx - 30, FLOOR - 50, 5, 16, 0.8);
    rect(g, '#2a3a24', tx - 29, FLOOR - 54, 3, 5, 0.6);
    oval(g, '#3a3c40', tx + 4, FLOOR - 35, 5, 1.4);
    // A second chair, pushed back.
    rect(g, WAL, tx + 50, FLOOR - 48, 4, 48, 0.8);
    rect(g, WAL, tx + 40, FLOOR - 24, 16, 4, 0.8);
    contact(g, tx, 50, 0.5);
  }
  if (hit(x0, x1, CAGE.x0 - 20, CAGE.x1 + 20)) {
    const { x0: c0, x1: c1, y } = CAGE;
    // Inside: money sacks with his crown on them, a stack of gold bars.
    const cb = y + ROOM_BACK;
    const cf = y + ROOM_FRONT;
    const foot = FLOOR + POST_FOOT;
    g.fillStyle = '#070605';
    g.fillRect(c0, cf + 8, c1 - c0, foot - cf - 8);
    for (let k = 0; k < 7; k++) {
      const sx = c0 + 22 + k * 32 + hash(k, 9) * 8;
      const sh = 26 + hash(k, 10) * 14;
      ink(g, '#6a5a40', () => {
        g.moveTo(sx - 13, FLOOR);
        g.quadraticCurveTo(sx - 16, FLOOR - sh * 0.6, sx - 5, FLOOR - sh);
        g.lineTo(sx + 5, FLOOR - sh);
        g.quadraticCurveTo(sx + 16, FLOOR - sh * 0.6, sx + 13, FLOOR);
        g.closePath();
      }, 1);
      line(g, '#2a2018', 1.4, [[sx - 6, FLOOR - sh + 3], [sx + 6, FLOOR - sh + 3]]);
      crownMark(g, sx, FLOOR - sh * 0.45, 3.4, 'rgba(217,180,90,.65)');
    }
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) rect(g, k % 2 ? '#e6c06a' : '#c89a3e', c1 - 70 + k * 14 + r * 7, FLOOR - 7 - r * 7, 13, 7, 0.7);
    // The mesh and its frame (2.5D, Nov 22): the cage's roof is the floor you stand on up there, its top seen from above (riveted steel
    // plate from its back edge to its near edge, you on its middle line), its frame under the near edge; the mesh and posts down the
    // cage's front to the floor's near half.
    g.strokeStyle = 'rgba(120,124,132,.55)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let mx = c0; mx < c1; mx += 7) {
      g.moveTo(mx, cf + 8);
      g.lineTo(mx + 30, foot);
      g.moveTo(mx + 30, cf + 8);
      g.lineTo(mx, foot);
    }
    g.stroke();
    for (const px of [c0, (c0 + c1) / 2, c1 - 6]) rect(g, '#2c2f34', px, cf + 8, 6, foot - cf - 8, 1);
    g.fillStyle = vgrad(g, cb, cf, [[0, '#1c1e22'], [1, '#33363c']]);
    g.fillRect(c0 - 4, cb, c1 - c0 + 8, cf - cb);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(c0 - 4, cb, c1 - c0 + 8, 1.6);
    for (let rx = c0 + 4; rx < c1; rx += 12) {
      oval(g, 'rgba(170,176,186,.4)', rx, cb + 2.4, 0.9, 0.6);
      oval(g, 'rgba(170,176,186,.5)', rx, cf - 2.4, 0.9, 0.6);
    }
    for (let sx = c0 + 60; sx < c1; sx += 64) line(g, 'rgba(0,0,0,.45)', 0.7, [[sx, cb], [sx, cf]]);
    rect(g, '#33363c', c0 - 4, cf, c1 - c0 + 8, 8, 1.2);
    line(g, '#f6e2a6', 1.1, [[c0 - 4, cf - 0.4], [c1 + 4, cf - 0.4]]);
    for (let rx = c0 + 4; rx < c1; rx += 12) oval(g, 'rgba(170,176,186,.5)', rx, cf + 4, 0.9, 0.9);
    // The cage door, padlocked.
    rect(g, '#1c1d20', c0 + 60, FLOOR - 8, 4, 8, 0.6);
    ink(g, BRASS, () => g.roundRect(c0 + 64, FLOOR - 46, 7, 8, 1.5), 0.8);
    contact(g, (c0 + c1) / 2, (c1 - c0) * 0.6, 0.5);
  }
  if (hit(x0, x1, CAGE.x1, ROOM.R)) {
    // The deposit boxes: rows of small brass doors from the wainscot to the frieze, each with its keyhole and number.
    const bx0 = CAGE.x1 + 16;
    const bx1 = ROOM.R - 6;
    rect(g, '#0e0b08', bx0 - 4, CEIL + 20, bx1 - bx0 + 8, FLOOR - 54 - CEIL - 20, 1.4);
    let n = 1;
    for (let y = CEIL + 26; y < FLOOR - 70; y += 22) {
      for (let x = bx0; x < bx1 - 26; x += 30) {
        const w = 26;
        const lit = 0.5 + hash(x, y) * 0.25;
        g.fillStyle = hgrad(g, x, x + w, [[0, BRASS_D], [0.5, `rgba(${Math.round(184 * lit)},${Math.round(138 * lit)},${Math.round(62 * lit)},1)`], [1, BRASS_D]]);
        g.fillRect(x, y, w, 18);
        g.strokeStyle = INK;
        g.lineWidth = 0.8;
        g.strokeRect(x, y, w, 18);
        oval(g, '#1a1208', x + w - 6, y + 9, 1.4, 1.8);
        g.fillStyle = 'rgba(26,18,8,.7)';
        g.font = FONT(4, 700);
        g.textAlign = 'center';
        g.fillText(String(n++), x + 9, y + 11);
        // One stands open, empty.
        if (n === 23) {
          g.fillStyle = '#050403';
          g.fillRect(x + 1, y + 1, w - 2, 16);
        }
      }
    }
    // The sleeper's chair, a side table, a radio with its dial lit.
    const cx = 2440;
    ink(g, '#3a1f16', () => g.roundRect(cx - 18, FLOOR - 60, 36, 40, 6), 1.2);
    ink(g, '#4a2a1c', () => g.roundRect(cx - 22, FLOOR - 26, 44, 12, 4), 1.2);
    for (const lx of [cx - 18, cx + 16]) rect(g, WAL_D, lx, FLOOR - 14, 3, 14, 0.7);
    rect(g, WAL, cx + 34, FLOOR - 40, 26, 4, 1);
    rect(g, WAL_D, cx + 45, FLOOR - 36, 4, 36, 0.8);
    rect(g, '#3a2414', cx + 36, FLOOR - 56, 22, 16, 1);
    rect(g, '#d8b878', cx + 40, FLOOR - 52, 9, 5, 0.5);
    glow(g, '255,200,120', cx + 44, FLOOR - 50, 16, 0.3, 10);
    contact(g, cx + 10, 50, 0.55);
  }
  // A clock over the teller line: brass bezel, cream face, five past one.
  if (hit(x0, x1, 700, 740)) {
    const cx = 715;
    const cy = CEIL + 50;
    ink(g, BRASS, () => g.arc(cx, cy - 22, 14, 0, TAU), 1.2);
    ink(g, '#efe6cf', () => g.arc(cx, cy - 22, 11, 0, TAU), 0.8);
    for (let k = 0; k < 12; k++) {
      const an = (k / 12) * TAU;
      line(g, '#2a2018', k % 3 ? 0.5 : 1, [[cx + Math.cos(an) * 9, cy - 22 + Math.sin(an) * 9], [cx + Math.cos(an) * 10.5, cy - 22 + Math.sin(an) * 10.5]]);
    }
    line(g, '#1a1208', 1.2, [[cx, cy - 22], [cx + Math.cos(-Math.PI / 2 + TAU / 12 + 0.04) * 6, cy - 22 + Math.sin(-Math.PI / 2 + TAU / 12 + 0.04) * 6]]);
    line(g, '#1a1208', 0.8, [[cx, cy - 22], [cx + Math.cos(-Math.PI / 2 + TAU / 12) * 9, cy - 22 + Math.sin(-Math.PI / 2 + TAU / 12) * 9]]);
  }
  // The frieze's words, once in each stretch.
  for (const [fx, text] of [[BOARD, 'COUNTING HOUSE'], [470, 'THE CROWN'], [2165, 'THE CROWN']]) {
    if (!hit(x0, x1, fx - 80, fx + 80)) continue;
    g.fillStyle = 'rgba(217,180,90,.55)';
    g.font = FONT(6, 800);
    g.textAlign = 'center';
    g.fillText(text.split('').join(' '), fx, CEIL + 6.5);
  }

  // ---------- The light: dark between the lamps, warm pools on the wall and the floor under each ----------
  if (b > a) {
    for (let sx = Math.floor(a / 6) * 6; sx < b; sx += 6) {
      const k = lampAt(sx + 3);
      g.fillStyle = `rgba(3,2,2,${0.12 + 0.68 * (1 - k)})`;
      g.fillRect(sx, CEIL - 10, 6, FLOOR - CEIL + 10);
      g.fillStyle = `rgba(3,2,2,${0.6 * (1 - k)})`;
      g.fillRect(sx, FLOOR + 3, 6, BOTTOM - FLOOR);
    }
    for (const [lx, w] of LAMPS) {
      if (!hit(x0, x1, lx - 260, lx + 260)) continue;
      // The cone down the wall, the pool on the wainscot, the polished floor's long reflection under the lamp.
      const cone = g.createLinearGradient(0, LAMP_Y, 0, FLOOR);
      cone.addColorStop(0, `rgba(255,200,130,${0.07 * w})`);
      cone.addColorStop(1, 'rgba(255,200,130,0)');
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(lx - 14, LAMP_Y + 8);
      g.lineTo(lx + 14, LAMP_Y + 8);
      g.lineTo(lx + 100, FLOOR - 4);
      g.lineTo(lx - 100, FLOOR - 4);
      g.closePath();
      g.fill();
      g.restore();
      light(g, '255,196,120', lx, LAMP_Y + 60, 150, 0.1 * w, 120);
      light(g, '255,190,110', lx, FLOOR - 26, 130, 0.14 * w, 40);
      light(g, '255,200,130', lx, FLOOR + 30, 26, 0.22 * w, 70);
      light(g, '255,214,150', lx, FLOOR - 1, 120, 0.1 * w, 6);
    }
  }
}

// ---------- Tiles at the zoom ----------
const tiles = new Map();
let tilesK = 0;
function tile(tx, k) {
  let c = tiles.get(tx);
  if (c) return c;
  c = canvas(TILE * k, (BOTTOM - TOP) * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-tx * TILE, -TOP);
  g.beginPath();
  g.rect(tx * TILE, TOP, TILE, BOTTOM - TOP);
  g.clip();
  paintRoom(g, tx * TILE - 1, (tx + 1) * TILE + 1);
  tiles.set(tx, c);
  return c;
}
export function drawBack(g, lens, view, q) {
  const k = Math.min(2.4, q * ZOOM);
  if (k !== tilesK) {
    tiles.clear();
    tilesK = k;
  }
  const l = lens ? lens.l : view.l;
  const t = lens ? lens.t : view.t;
  const w = lens ? view.w / lens.z : view.w;
  const h = lens ? view.h / lens.z : view.h;
  g.fillStyle = '#030202';
  g.fillRect(l - 20, t - 20, w + 40, h + 40);
  const x0 = Math.max(LEFT, l);
  const x1 = Math.min(RIGHT, l + w);
  for (let tx = Math.floor(x0 / TILE); tx * TILE < x1; tx++) g.drawImage(tile(tx, k), tx * TILE, TOP, TILE, BOTTOM - TOP);
  // One tile ahead each frame, either side, so walking on never waits.
  for (const ax of [x1 + TILE * 0.5, x0 - TILE * 0.5]) {
    const tx = Math.floor(ax / TILE);
    if (ax > LEFT && ax < RIGHT && !tiles.has(tx)) {
      tile(tx, k);
      break;
    }
  }
}

// ---------- The camera: in close like the War Room, the room's height held so floor to ceiling sits between the bars ----------
const cam = { x: null };
export function reset() {
  cam.x = null;
  Object.assign(state, { tubeAt: -1e9, noteAt: -1e9, cardAt: -1e9, keyAt: -1e9, gotAt: -1e9, lockAt: -1e9, openAt: -1, kos: new Map() });
}
export function camera(you, f, view) {
  const vw = view.w / ZOOM;
  const lo = ROOM.L - 40 + vw / 2;
  const hi = ROOM.R + 40 - vw / 2;
  const want = hi > lo ? Math.max(lo, Math.min(hi, you[0] + f * 60)) : (lo + hi) / 2;
  cam.x = cam.x === null ? want : cam.x + (want - cam.x) * 0.12;
  return { x: cam.x, y: FLOOR - 110, z: ZOOM, high: 600 };
}
// The road's own view sits round the camera, so the lens is never held off it.
export const roadView = (view) => (cam.x === null ? view.l : cam.x - view.w / 2);

// ---------- Live: behind the play plane ----------
const state = { tubeAt: -1e9, noteAt: -1e9, cardAt: -1e9, keyAt: -1e9, gotAt: -1e9, lockAt: -1e9, openAt: -1, kos: new Map() };
const lampSprite = () =>
  sprite('bklamp', [-14, -8, 28, 22], (g) => {
    ink(g, '#1f5a36', () => {
      g.moveTo(-12, 8);
      g.quadraticCurveTo(-11, -4, 0, -5);
      g.quadraticCurveTo(11, -4, 12, 8);
      g.closePath();
    }, 1);
    g.fillStyle = 'rgba(190,240,190,.18)';
    g.fillRect(-8, -2, 4, 8);
    rect(g, BRASS, -2.5, -8, 5, 4, 0.6);
    g.fillStyle = '#fff4cc';
    g.beginPath();
    g.ellipse(0, 8.5, 9, 1.8, 0, 0, TAU);
    g.fill();
  });
const DIGITS = 9;
function flap(g, x, y, ch, u) {
  rect(g, '#16140f', x, y, 10, 15, 0.6);
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x, y + 7.2, 10, 0.8);
  g.fillStyle = '#efe6cf';
  g.font = FONT(10, 800);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.save();
  g.beginPath();
  g.rect(x, y, 10, 15);
  g.clip();
  g.translate(x + 5, y + 7.5);
  g.scale(1, u < 1 ? Math.abs(Math.cos(u * Math.PI)) : 1);
  g.fillText(ch, 0, 0.6);
  g.restore();
  g.textBaseline = 'alphabetic';
}
// The vent's grille where it landed: flat on the floor, a little skewed.
export const GRILLE_X = 150;
export function drawGrille(g, x = GRILLE_X, y = FLOOR - 2, rot = -0.04) {
  contact(g, x, 46, 0.5, y + 2);
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  rect(g, '#3a3c42', -36, -4, 72, 4, 1);
  for (let k = -30; k <= 30; k += 6) line(g, '#1c1d20', 1, [[k, -3.5], [k, -0.5]]);
  g.restore();
}
// The room for the vent film (vent.js), in the room's own coordinates: its tiles over [l, r] and the live layer, no men.
export function drawFilm(g, l, r, q, now, grille) {
  const k = Math.min(2.4, q * ZOOM);
  if (k !== tilesK) {
    tiles.clear();
    tilesK = k;
  }
  for (let tx = Math.floor(Math.max(LEFT, l) / TILE); tx * TILE < Math.min(RIGHT, r); tx++) g.drawImage(tile(tx, k), tx * TILE, TOP, TILE, BOTTOM - TOP);
  drawLive(g, null, { l, w: r - l }, now, grille);
}
export function drawLive(g, camp, view, now, grille = true) {
  const bk = camp?.bk;
  const l = view.l - 80;
  const r = view.l + view.w + 80;
  if (grille && GRILLE_X > l && GRILLE_X < r) drawGrille(g);
  // The lamps on their rods (the rods go up out of the picture), swaying a little; the bulb's flicker.
  for (const [lx] of LAMPS) {
    if (lx < l || lx > r) continue;
    const sw = Math.sin(now / 2300 + lx) * 0.6;
    line(g, '#1a1612', 1, [[lx, CEIL - 40], [lx + sw, LAMP_Y]]);
    g.save();
    g.translate(lx + sw, LAMP_Y);
    g.scale(1.35, 1.35);
    stamp(g, lampSprite());
    g.restore();
    const fl = 0.85 + 0.15 * Math.sin(now / 90 + lx * 3) * Math.sin(now / 37 + lx);
    glow(g, '255,220,150', lx + sw, LAMP_Y + 10, 26, 0.35 * fl, 10);
  }
  // The board: the night's takings, one flap turning every so often.
  if (BOARD > l && BOARD < r) {
    const base = 1204880 + Math.floor(now / 2600) * 37;
    const txt = base.toLocaleString('en-US').padStart(DIGITS + 2, ' ');
    const turn = (now % 2600) / 260;
    for (let k = 0; k < txt.length; k++) flap(g, BOARD - 66 + k * 12, CEIL + 50, txt[k], k >= txt.length - 2 ? turn : 1);
  }
  // Coins riding the belts to the right.
  for (const [ba, bb] of BELTS) {
    if (bb < l || ba > r) continue;
    for (let k = 0; k < 7; k++) {
      const x = ba + (((now / 22 + k * 37) % (bb - ba)) + (bb - ba)) % (bb - ba);
      oval(g, k % 3 ? '#e6c06a' : '#c89a3e', x, FLOOR - 53, 2.6, 1.1);
    }
  }
  // Now and then a coin glints falling down a chute.
  for (const [pa, pb] of PITS) {
    if (pb < l || pa > r) continue;
    const u = (now % 1900) / 1900;
    const cx = mix(pa + 20, pb - 20, hash(Math.floor(now / 1900), pa));
    if (u < 0.5) glow(g, '255,214,120', cx, FLOOR + 6 + u * 160, 4, 0.7 * (1 - u * 2), 4);
  }
  // The door: chained and padlocked until it opens.
  if (DOOR.x1 > l && DOOR.x0 < r) {
    const open = state.openAt > 0 ? clamp01((now - state.openAt) / 700) : 0;
    const shake = now - state.lockAt < 400 ? Math.sin((now - state.lockAt) / 30) * 2 * (1 - (now - state.lockAt) / 400) : 0;
    if (!open) {
      g.strokeStyle = '#5a5c62';
      g.lineWidth = 1.6;
      g.beginPath();
      for (let k = 0; k <= 10; k++) {
        const x = mix(DOOR.x0 + 14, DOOR.x1 - 14, k / 10);
        const y = FLOOR - 70 + Math.sin((k / 10) * Math.PI) * 10;
        if (k % 2) g.ellipse(x, y, 4, 2.2, 0, 0, TAU);
        else g.ellipse(x, y, 2.2, 3.4, 0, 0, TAU);
      }
      g.stroke();
      ink(g, BRASS, () => g.roundRect(DOOR_X - 6 + shake, FLOOR - 62, 12, 13, 2), 1);
      ink(g, null, () => g.arc(DOOR_X + shake, FLOOR - 62, 4, Math.PI, 0), 1.6);
      oval(g, '#1a1208', DOOR_X + shake, FLOOR - 56, 1.2, 2);
    } else {
      // Swung in: black behind, a cold breath of cellar air.
      g.fillStyle = `rgba(2,2,3,${open})`;
      g.beginPath();
      g.moveTo(DOOR.x0, TB);
      g.lineTo(DOOR.x0, DOOR.top + 30);
      g.arc(DOOR_X, DOOR.top + 30, (DOOR.x1 - DOOR.x0) / 2, Math.PI, 0);
      g.lineTo(DOOR.x1, TB);
      g.closePath();
      g.fill();
    }
  }
  // The canister: shoots down into the basket, then sits there until read.
  const tb = bk?.tb ?? 0;
  if (tb === 1 && TUBE > l && TUBE < r) {
    const u = clamp01((now - state.tubeAt) / 260);
    const y = mix(FLOOR - 160, FLOOR - 74, u * u);
    g.save();
    g.translate(TUBE + (u >= 1 ? 2 : 0), y);
    g.rotate(u >= 1 ? 1.2 : 0);
    rect(g, BRASS, -4, -9, 8, 18, 0.9);
    rect(g, '#3a2414', -4.5, -9, 9, 3, 0.7);
    rect(g, '#3a2414', -4.5, 6, 9, 3, 0.7);
    g.restore();
    glow(g, '255,220,150', TUBE, FLOOR - 74, 14, 0.25 + 0.2 * Math.sin(now / 300), 8);
  }
  // The black card on the floor, a glint across it now and then.
  if (!bk?.cd && CARD > l && CARD < r) {
    g.save();
    g.translate(CARD, FLOOR - 1.2);
    g.rotate(0.12);
    rect(g, '#0b0b0e', -6, -1.6, 12, 1.8, 0.6);
    g.restore();
    const gl = (now % 3200) / 3200;
    if (gl < 0.12) light(g, '255,240,200', CARD - 6 + gl * 100, FLOOR - 2, 6, 0.5, 2);
  }
  // The coat check's fedora on its peg, until taken; the teller's drawer, pulled out once opened.
  const cs = camp?.cs ?? [];
  if (COATS > l && COATS < r && !cs[1]) {
    const y = FLOOR - 92;
    line(g, BRASS, 1, [[COATS, y - 14], [COATS, y - 6]]);
    ink(g, '#141418', () => {
      g.moveTo(COATS - 7, y);
      g.lineTo(COATS - 6, y - 9);
      g.quadraticCurveTo(COATS - 3, y - 12, COATS, y - 10);
      g.quadraticCurveTo(COATS + 3, y - 12, COATS + 6, y - 9);
      g.lineTo(COATS + 7, y);
      g.closePath();
    }, 0.9);
    g.fillStyle = '#7a1420';
    g.fillRect(COATS - 7, y - 3, 14, 2);
    ink(g, '#101014', () => g.ellipse(COATS, y, 12, 2.2, 0, 0, TAU), 0.9);
    const gl = (now % 2700) / 2700;
    if (gl < 0.1) light(g, '255,230,170', COATS - 8 + gl * 160, y - 6, 5, 0.4, 3);
  }
  if (DRAWER > l && DRAWER < r) {
    const out = cs[0] ? 1 : 0;
    rect(g, WAL_L, DRAWER - 14, FLOOR - 38 + out * 2, 28, 10, 1);
    rect(g, BRASS, DRAWER - 3, FLOOR - 34 + out * 2, 6, 2, 0.5);
    if (out) {
      g.fillStyle = '#050403';
      g.fillRect(DRAWER - 13, FLOOR - 38, 26, 2);
    }
  }
  // His men out cold, where they dropped.
  for (const ko of bk?.ko ?? []) {
    if (ko[0] < l || ko[0] > r) continue;
    if (!state.kos.has(ko[3])) state.kos.set(ko[3], now);
    drawKnockedOut(g, ko, now, state.kos.get(ko[3]));
  }
  // The key: it drops and bounces where the last one went out, then turns slowly, glinting, until you take it.
  if (bk?.key) {
    const [kx, ky] = bk.key;
    if (state.keyAt < 0) state.keyAt = now;
    const u = (now - state.keyAt) / 1000;
    const bounce = u < 0.45 ? -60 * (1 - u / 0.45) ** 2 : u < 0.7 ? -Math.sin(((u - 0.45) / 0.25) * Math.PI) * 10 : 0;
    const bob = u > 0.7 ? Math.sin(now / 380) * 2 - 4 : 0;
    const y = ky - 8 + bounce + bob;
    glow(g, '255,214,120', kx, y, 26, 0.35 + 0.15 * Math.sin(now / 300), 18);
    g.save();
    g.translate(kx, y);
    g.scale(Math.cos(now / 520), 1);
    ink(g, BRASS_L, () => g.arc(-5, 0, 3.6, 0, TAU), 1);
    oval(g, '#2a1a0a', -5, 0, 1.4, 1.4);
    rect(g, BRASS_L, -1.6, -1, 10, 2, 0.8);
    rect(g, BRASS_L, 5, 1, 1.6, 3, 0.6);
    rect(g, BRASS_L, 7.4, 1, 1.6, 2.4, 0.6);
    g.restore();
    contact(g, kx, 8, 0.4 * clamp01(1 - Math.abs(bounce) / 30), ky);
  } else state.keyAt = -1;
}

// ---------- Over the play plane: dust in the lamplight, smoke off the card table, the foreground columns, a vignette ----------
// The light as a map (low resolution, all soft): a cool dark, gentler than the War Room's since the bake already darkens the walls between
// the lamps; a warm pool under each lamp on the wall and the floor, the lamp itself kept bright.
let lightC = null;
function lightMap() {
  if (lightC) return lightC;
  const box = [LEFT, CEIL - 30, RIGHT - LEFT, FLOOR + 50 - (CEIL - 30)];
  const k = 0.25;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  g.fillStyle = 'rgb(124,120,146)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.globalCompositeOperation = 'lighter';
  for (const [lx, w] of LAMPS) {
    glow(g, '255,230,190', lx, LAMP_Y + 4, 34, 0.9, 18);
    glow(g, '255,190,120', lx, FLOOR - 80, 170, 0.45 * w, 120);
    glow(g, '255,206,150', lx, FLOOR - 10, 130, 0.5 * w, 30);
  }
  return (lightC = { c, box });
}
const columnSprite = () =>
  sprite('bkcol', [-30, TOP - 40, 60, BOTTOM - TOP + 80], (g) => {
    g.fillStyle = hgrad(g, -16, 16, [[0, '#040303'], [0.7, '#0c0907'], [1, '#050404']]);
    g.fillRect(-16, TOP - 40, 32, BOTTOM - TOP + 80);
    // Its flutes and a faint warm rim on the lamp side, so it reads as a column, not a hole (docs/art-upgrade.md).
    for (let k = -10; k <= 8; k += 6) line(g, 'rgba(255,220,170,.035)', 1, [[k, TOP - 40], [k, BOTTOM + 40]]);
    line(g, 'rgba(255,200,130,.22)', 1, [[15, TOP - 40], [15, BOTTOM + 40]]);
    g.fillStyle = '#0e0b08';
    g.fillRect(-20, FLOOR + 40, 40, 14);
  });
const vigSprite = () =>
  sprite('bkvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 80, 40, 128, 80, 160);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,0,0,.14)');
    f.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });
export function drawOver(g, view, lens, now) {
  const l = lens ? lens.l : view.l;
  const t = lens ? lens.t : view.t;
  const w = lens ? view.w / lens.z : view.w;
  const h = lens ? view.h / lens.z : view.h;
  // The room's light over the play plane, his men and you too (Adrian, Nov 17: the War Room's treatment): the map multiplied over it,
  // then each lamp's beam in the air with the dust turning in it.
  const L = lightMap();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
  for (const [lx, lw] of LAMPS) {
    if (lx < l - 160 || lx > l + w + 160) continue;
    lampBeam(g, lx + Math.sin(now / 2300 + lx) * 0.6, LAMP_Y + 12, FLOOR - LAMP_Y - 12, 0.09 * lw, now + lx * 7, 0, 0.75);
  }
  // Smoke curling off the ashtray at the card table, up into the lamp.
  if (TABLE > l - 60 && TABLE < l + w + 60) {
    for (let k = 0; k < 9; k++) {
      const u = ((now / 3800 + k / 9) % 1);
      const x = TABLE + 4 + Math.sin(u * 6 + k) * (3 + u * 10);
      const y = FLOOR - 38 - u * 120;
      glow(g, '200,196,186', x, y, 4 + u * 10, 0.1 * (1 - u), 4 + u * 8);
    }
  }
  // The columns in front, sliding by faster than the room.
  const mid = l + w / 2;
  for (const cx of FRONT) {
    const x = cx + (cx - mid) * (FRONT_K - 1);
    if (x < l - 40 || x > l + w + 40) continue;
    stamp(g, columnSprite(), x, 0);
  }
  g.drawImage(vigSprite(), l, t, w, h);
}

// ---------- Screen space: the canister's note and the card, in close; the key taken ----------
export function drawUi(g, view, now) {
  const cx = view.l + view.w / 2;
  const cy = view.t + view.h * 0.42;
  const card = (at, dur, draw) => {
    const e = now - at;
    if (e < 0 || e > dur) return;
    const a = Math.min(1, e / 220, (dur - e) / 300);
    g.save();
    g.globalAlpha = a;
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(view.l, view.t, view.w, view.h);
    g.translate(cx, cy + (1 - ease(Math.min(1, e / 300))) * 20);
    g.rotate(-0.03);
    draw();
    g.restore();
  };
  // A cream slip from upstairs. Words mine.
  card(state.noteAt, 3600, () => {
    rect(g, '#efe6cf', -120, -46, 240, 92, 2);
    line(g, 'rgba(120,20,30,.6)', 1, [[-108, -30], [108, -30]]);
    g.fillStyle = '#7a1420';
    g.font = FONT(8, 800);
    g.textAlign = 'left';
    g.fillText('FROM THE WAR ROOM', -108, -35);
    g.fillStyle = '#1a1208';
    g.font = FONT(15, 700);
    g.fillText('Roof. War Room.', -108, -6);
    g.fillText('One man.', -108, 16);
    g.font = FONT(8, 600);
    g.fillStyle = 'rgba(26,18,8,.6)';
    g.fillText('Sent 1:02', -108, 36);
  });
  // The Illusionist's card: black, a gold edge, one gold eye. No words.
  card(state.cardAt, 2800, () => {
    ink(g, '#0b0b0e', () => g.roundRect(-38, -56, 76, 112, 6), 2);
    g.strokeStyle = GOLD;
    g.lineWidth = 1;
    g.strokeRect(-32, -50, 64, 100);
    ink(g, '#e8dcc0', () => g.ellipse(0, 0, 16, 9, 0, 0, TAU), 1.2);
    oval(g, GOLD, 0, 0, 6, 6);
    oval(g, '#0b0b0e', 0, 0, 2.6, 2.6);
  });
  // The key taken: a small plaque at the top.
  const e = now - state.gotAt;
  if (e >= 0 && e < 2400) {
    g.save();
    g.globalAlpha = Math.min(1, e / 200, (2400 - e) / 400);
    const y = view.t + view.h * 0.16;
    rect(g, '#1a1814', cx - 70, y - 13, 140, 26, 2);
    line(g, GOLD, 1, [[cx - 50, y + 8], [cx + 50, y + 8]]);
    g.fillStyle = '#efe6cf';
    g.font = FONT(10, 700);
    g.textAlign = 'center';
    g.fillText('Winery key', cx, y + 4);
    g.restore();
  }
  // Tried without it: a word at the door.
  const lk = now - state.lockAt;
  if (lk >= 0 && lk < 1300) {
    g.save();
    g.globalAlpha = Math.min(1, lk / 120, (1300 - lk) / 300);
    g.fillStyle = '#efe6cf';
    g.font = FONT(11, 700);
    g.textAlign = 'center';
    g.fillText('Locked.', cx, view.t + view.h * 0.16);
    g.restore();
  }
}

// ---------- Effects from the room ----------
export const FX = new Set(['bkstartle', 'bktube', 'bknote', 'bkcard', 'bklocked', 'bkunlock', 'bkkey', 'bkgotkey']);
export function trigger(f, now) {
  if (f.k === 'bkstartle') play('gunsup');
  else if (f.k === 'bktube') {
    state.tubeAt = now;
    play('swoosh');
    setTimeout(() => play('thunk'), 240);
  } else if (f.k === 'bknote') {
    state.noteAt = now;
    play('paper');
  } else if (f.k === 'bkcard') {
    state.cardAt = now;
    play('cardflick');
  } else if (f.k === 'bklocked') {
    state.lockAt = now;
    play('chain');
    play('clank');
  } else if (f.k === 'bkunlock') {
    state.openAt = now;
    play('chainsnap');
    play('door');
    addShake(2);
  } else if (f.k === 'bkkey') {
    state.keyAt = now;
    setTimeout(() => play('coinflick'), 420);
  } else if (f.k === 'bkgotkey') {
    state.gotAt = now;
    play('pickup');
  }
}
