// Area 5's blacksmith's, inside (Nov 22, Adrian: you can enter it, it looks like a blacksmith's, an old man sitting there: Vador). It uses
// the road's `shops` (campaign.js): the room is far left of the road, held still on the whole of it between the bars (client.js
// `forgeCam`). Nov 22, later (Adrian: triple A, shaders, shadows and light like the War Room's): lit the War Room's way.
//   drawForgeRoom (under everyone): the room, baked once at the zoom's pixels in daylight (larchfall.js `paintForgeRoom`); Vador
//     (larchfolk.js `drawVador`); the shadows the fire throws of you and him up the wall, and where you stand.
//   drawForgeOver (over everyone, client.js `drawHookOver`): the light map (`bakeForgeLight`: dark, the hearth's pool, the lantern's,
//     the window's cold shaft) multiplied over the room, him and you; then, untouched: the coals' flames, sparks up the hood, the fire's
//     breathing light, smoke into the hood, motes, the lantern; last the near dark (posts, a barrel, scrap) and the corners down.
// Everything mine, unseen.
import { stamp } from './heroes.js';
import { woodsGlowSprite } from './art.js';
import { hiSprite } from './outfit.js';
import { paintForgeRoom } from './larchfall.js';
import { drawVador } from './larchfolk.js';
import { FORGE_ROOM } from './campaign.js';
import { canvas, glow, vgrad } from './paint.js';

export const FORGE_CEIL = 240;
export const FORGE_ZOOM = 1.6;
const FLOOR = 420;
// Where things stand in the room, from its left (the floor at 0, up is negative): the door [x, w, h], the window [x, y, w, h], the coal
// bin, the bellows, the hearth, the slack tub, the anvil, the blades, the lantern, the bear trap, Vador's stool (campaign.js
// `FORGE_ROOM.vador`), his cask, the tool wall, the bench.
export const FORGE_ART = { w: FORGE_ROOM.w, ceil: FORGE_CEIL, door: [40, 38, 78], window: [112, -186, 30, 38], coal: 104, bellows: 140, hearth: 270, trough: 352, anvil: 402, blades: 368, lamp: 466, trap: 548, vador: FORGE_ROOM.vador, cask: 506, tools: 512, bench: 525 };
const A = FORGE_ART;
const BOX = [-20, -A.ceil - 30, A.w + 40, A.ceil + 64];

const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const roomSprite = (k) => hiSprite('forgeroom', [BOX[0], FLOOR + BOX[1], BOX[2], BOX[3]], k, (g) => (g.translate(0, FLOOR), paintForgeRoom(g, A)));

// ---------- The light map, the War Room's way (hotel.js `bakeWarLight`): baked once at half size ----------
let light = null;
function bakeForgeLight() {
  if (light) return light;
  const k = 0.5;
  light = canvas(Math.ceil(BOX[2] * k), Math.ceil(BOX[3] * k));
  const g = light.getContext('2d');
  g.scale(k, k);
  g.translate(-BOX[0], -BOX[1]);
  // The room's own dark: warm-grey, a little cool, the corners deeper.
  g.fillStyle = 'rgb(76,68,80)';
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  g.globalCompositeOperation = 'lighter';
  const hx = A.hearth;
  // The hearth: its pool up the breast and the hood, wide over the room, bright across the floor before it.
  glow(g, '255,150,70', hx, -52, 190, 0.78, 140);
  glow(g, '240,110,50', hx, -90, 330, 0.55, 210);
  glow(g, '255,170,90', hx, -2, 260, 0.55, 34);
  glow(g, '255,190,120', hx, -74, 90, 0.5, 16);
  // The lantern over his stool.
  glow(g, '255,196,130', A.lamp, -150, 120, 0.6, 140);
  glow(g, '255,190,120', A.lamp, -30, 70, 0.45, 50);
  glow(g, '255,180,110', A.lamp, -2, 110, 0.32, 20);
  // The window's cold morning, down and across; the door's cracks.
  const [wx, wy, ww, wh] = A.window;
  glow(g, '150,170,215', wx + ww / 2, wy + wh / 2, 50, 0.6, 50);
  g.fillStyle = 'rgba(110,130,180,.32)';
  g.beginPath();
  g.moveTo(wx, wy + wh);
  g.lineTo(wx + ww, wy);
  g.lineTo(wx + ww + 150, 0);
  g.lineTo(wx + 70, 0);
  g.closePath();
  g.fill();
  const [dx, dw, dh] = A.door;
  glow(g, '150,170,215', dx + dw / 2, -dh / 2, 34, 0.35, 60);
  g.globalCompositeOperation = 'source-over';
  // The window glass keeps the morning's own light.
  g.fillStyle = 'rgb(236,240,250)';
  g.fillRect(wx, wy, ww, wh);
  return light;
}

// A soft round shadow, baked once: dark in the middle, gone at the edge.
let blobC = null;
function blob() {
  if (blobC) return blobC;
  blobC = canvas(64, 64);
  const g = blobC.getContext('2d');
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(12,6,4,1)');
  rg.addColorStop(0.55, 'rgba(12,6,4,.6)');
  rg.addColorStop(1, 'rgba(12,6,4,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  return blobC;
}
function shade(g, x, y, rx, ry, a) {
  if (a <= 0.01) return;
  g.globalAlpha = a;
  g.drawImage(blob(), x - rx, y - ry, rx * 2, ry * 2);
  g.globalAlpha = 1;
}
// Someone standing at (x, FLOOR) in the fire's light: their shadow up the wall away from the hearth, longer and fainter the further they
// stand from it, flickering with it; and the dark where their feet are.
function castBy(g, rx, x, now, tall = 1) {
  const d = x - (rx + A.hearth);
  const f = 0.88 + 0.12 * Math.sin(now / 90) * Math.sin(now / 37);
  const far = Math.min(1, Math.abs(d) / 260);
  shade(g, x + d * 0.42, FLOOR - 40 * tall - far * 14, 13 + far * 6, (34 + far * 14) * tall, (0.42 - far * 0.18) * f);
  shade(g, x, FLOOR - 1, 16, 3.4, 0.55);
}

function halo(g, x, y, s, a) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.translate(x, y);
  g.scale(s, s);
  stamp(g, woodsGlowSprite());
  g.restore();
}
function tongue(g, x, y, w, h, lean, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w, y - h * 0.5, x + lean, y - h);
  g.quadraticCurveTo(x + w, y - h * 0.5, x + w, y);
  g.closePath();
  g.fill();
}

// ---------- The near dark: posts, a barrel, scrap in silhouette along the edges, the corners down; baked once ----------
let nearC = null;
function nearSprite() {
  if (nearC) return nearC;
  const k = 2;
  nearC = canvas(Math.ceil(BOX[2] * k), Math.ceil(BOX[3] * k));
  const g = nearC.getContext('2d');
  g.scale(k, k);
  g.translate(-BOX[0], -BOX[1]);
  const ink = '#070504';
  const rim = 'rgba(255,170,100,.45)';
  // A post at the left edge with a hanging chain, a beam's end across the top.
  g.fillStyle = ink;
  g.fillRect(-20, -A.ceil - 30, 22, A.ceil + 70);
  g.fillRect(-20, -A.ceil - 30, A.w + 40, 18);
  g.fillStyle = rim;
  g.fillRect(1, -A.ceil - 12, 1.2, A.ceil + 12);
  for (let y = -A.ceil - 12; y < -150; y += 7) {
    g.fillStyle = ink;
    g.beginPath();
    g.ellipse(14, y, 2.2, 3.6, 0, 0, Math.PI * 2);
    g.fill();
  }
  // A water barrel at the right edge, a hammer's haft and a broom over its rim.
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(A.w - 14, 40);
  g.quadraticCurveTo(A.w - 20, -14, A.w - 10, -44);
  g.lineTo(A.w + 22, -44);
  g.lineTo(A.w + 22, 40);
  g.closePath();
  g.fill();
  g.fillRect(A.w - 2, -92, 3, 50);
  g.fillRect(A.w + 8, -110, 2.5, 68);
  g.fillStyle = rim;
  g.fillRect(A.w - 10, -44.5, 32, 1);
  // The corners down, the screen's edge darkest.
  const v = g.createRadialGradient(A.w / 2, -A.ceil / 2, A.ceil * 0.45, A.w / 2, -A.ceil / 2, A.w * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = v;
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  g.fillStyle = vgrad(g, -A.ceil - 30, -A.ceil + 30, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(BOX[0], BOX[1], BOX[2], 60);
  return nearC;
}

// near: you're at his stool (the room's `vd`); you: [x, y] or null.
export function drawForgeRoom(g, road, view, now, quality, near, you) {
  const rx = road.shop.room.x;
  const k = Math.min(3, Math.round(quality * FORGE_ZOOM * 2) / 2);
  g.fillStyle = '#030202';
  g.fillRect(view.l - 30, view.t - 30, view.w + 60, view.h + 60);
  stamp(g, roomSprite(k), rx);
  // Shadows first: his and yours up the wall, then where you both stand; then him.
  castBy(g, rx, rx + A.vador, now, 0.72);
  if (you && you[1] > FLOOR - 40) castBy(g, rx, you[0], now);
  drawVador(g, rx + A.vador, FLOOR, now, near);
}

export function drawForgeOver(g, road, view, now) {
  const t = now / 1000;
  const rx = road.shop.room.x;
  // The light over the room and everyone in it.
  g.globalCompositeOperation = 'multiply';
  g.drawImage(bakeForgeLight(), rx + BOX[0], FLOOR + BOX[1], BOX[2], BOX[3]);
  g.globalCompositeOperation = 'source-over';
  // The fire breathing: the whole room brighter and dimmer with it, a hotter core over the coals.
  const hx = rx + A.hearth;
  const top = FLOOR - 53;
  const breath = 0.32 + 0.08 * Math.sin(t * 6.3) + 0.05 * Math.sin(t * 13.1) + 0.03 * Math.sin(t * 23.7);
  halo(g, hx, top - 20, 5.2, breath);
  halo(g, hx, top, 1.8, 0.55 + 0.1 * Math.sin(t * 9));
  // The coal bed's flames, out of step.
  for (let i = 0; i < 6; i++) {
    const x = hx + (i - 2.5) * 12;
    const f = 0.7 + 0.3 * Math.sin(t * (8 + i * 1.9) + i * 2) * Math.sin(t * 3.1 + i);
    const lean = Math.sin(t * 4 + i * 1.3) * 2;
    tongue(g, x, top, 6, 18 * f, lean, '#e8541a');
    tongue(g, x, top, 4, 12 * f, lean * 0.8, '#ff9a2e');
    tongue(g, x, top, 2, 6 * f, lean * 0.5, '#ffe28a');
  }
  // Sparks up into the hood, dying before they reach it.
  for (let i = 0; i < 12; i++) {
    const u = (t * (0.6 + hash(i) * 0.5) + hash(i + 9)) % 1;
    g.fillStyle = `rgba(255,${170 + Math.round(hash(i + 3) * 70)},80,${((1 - u) * 0.95).toFixed(2)})`;
    g.fillRect(hx + (hash(i + 5) - 0.5) * 64 + Math.sin(t * 3 + i) * 5, top - 4 - u * 64, 1.5, 1.5);
  }
  // Smoke curling up off the coals into the hood's mouth.
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.22 + i / 6) % 1;
    g.fillStyle = `rgba(70,62,60,${(0.06 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.beginPath();
    g.arc(hx + Math.sin(t * 0.8 + i * 1.7) * (8 + u * 14), top - 10 - u * 60, 6 + u * 14, 0, Math.PI * 2);
    g.fill();
  }
  // Motes turning in the fire's light and in the window's.
  for (let i = 0; i < 16; i++) {
    const u = (t / (11 + hash(i) * 7) + hash(i + 2)) % 1;
    const warm = i % 2 === 0;
    g.fillStyle = warm ? '#ffd8a0' : '#e8f0ff';
    g.globalAlpha = Math.sin(u * Math.PI) * (warm ? 0.5 : 0.35);
    const x = warm ? hx - 120 + hash(i * 3.1) * 240 + Math.sin(t * 0.6 + i) * 8 : rx + A.window[0] + 20 + u * 90 + hash(i * 3.1) * 30;
    g.fillRect(x, FLOOR - 20 - u * 150, 1.4, 1.4);
  }
  g.globalAlpha = 1;
  // The lantern on its hook, swaying a little; its flame untouched by the dark.
  const lx = rx + A.lamp;
  const ly = FLOOR - A.ceil + 18;
  const sway = Math.sin(t * 1.1) * 0.05;
  g.save();
  g.translate(lx, ly);
  g.rotate(sway);
  g.strokeStyle = '#1a1614';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 26);
  g.stroke();
  g.fillStyle = '#0a0808';
  g.fillRect(-6.5, 25, 13, 4);
  g.fillRect(-6, 42, 12, 3);
  g.fillRect(-5.5, 28, 11, 15);
  g.fillStyle = '#ffd27a';
  g.fillRect(-4, 29, 8, 12);
  g.fillStyle = '#fff2c0';
  g.fillRect(-1.5, 33, 3, 6);
  g.restore();
  halo(g, lx - Math.sin(sway) * 35, ly + 35, 1.3, 0.4 + 0.05 * Math.sin(t * 11));
  // The near dark and the corners.
  g.drawImage(nearSprite(), rx + BOX[0], FLOOR + BOX[1], BOX[2], BOX[3]);
}
