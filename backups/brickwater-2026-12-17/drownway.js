// Area 14, The Drowned Way, retextured (Nov 29; Adrian: Rods' brick like Areas 11-13 for the first half, then Shade's black. His picks:
// the whole road; the brick dying into black around the raft and the lookouts' bank; her arena's look past it, near-black cut stone
// with candles and pale masks in niches; brick from the start, the far side of the door you leave Area 13 by). Built the way Area 13's
// drains are (huntart.js): the far wall, piers at the middle depth, the vault nearest you, the floors as mossart.js blocks with
// sunkart.js's brick faces and tops, the water; then the War Room's light, a baked map multiplied over the world and everyone in it, the
// lamps and candles added. The layout and rules are campaign.js HOOK_ROAD's, untouched. Every shape, colour and number mine, unseen.
import { sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, ease, glow, hgrad, mix, seeded, vgrad } from './paint.js';
import { DZ, onPlane, pr, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { bakeAhead, drawPieceAt, h2, lip, nearWater, paintNow, pieceFrame, trimTop, vn } from './mossart.js';
import { ashlar, brickFace, brickTop, brickWall, drainLamp, drawWater, railArt, soften } from './sunkart.js';
import { WATER_Y as SUNK_WATER } from './sunkmap.js';
import { paintDrainWall } from './huntart.js';
import { HOODS, HOOD_R, LIVE, drownRoof } from './drownart.js';
import { FLASHES } from './fx.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const D = 2 * DZ;
// The water stands here (the raft floats at 480); sunkart.js's water and walls are drawn for its own, so they're shifted down by DROP.
export const WATER = 490;
const DROP = WATER - SUNK_WATER;
// Where the brick gives way to Shade's stone: all brick left of the first, all hers right of the second (backdrop, light).
const INK = [4300, 5300];
const inkAt = (x) => ease(clamp01((x - INK[0]) / (INK[1] - INK[0])));
// The floors: brick up to here (sooted on the lookouts' bank, inkAt), her cut stone from here.
const STONE_FROM = 5100;

// ---------- Colours ----------
const BR = [[74, 38, 27], [102, 55, 37], [128, 72, 48], [152, 98, 68]];
const COPE = { lit: [240, 232, 212], top: [214, 204, 182], mid: [178, 168, 146], dark: [110, 100, 84], seam: [62, 54, 44] };
// Shade's stone: her arena's near-black, a cold grey on what the light finds.
export const SH = { seam: [6, 8, 9], dark: [22, 26, 28], mid: [50, 56, 58], lit: [86, 94, 94], sun: [132, 140, 138] };
const IRON = ['#0c0b0a', '#1f1d1b', '#37332f', '#57514a', '#857c70'];
const WAX = ['#efe6cf', '#cfc2a2', '#8e8068'];

// ---------- The layout of the picture (the road's own is campaign.js HOOK_ROAD) ----------
// The door you came through from Area 13, at the back of the first walk.
const DOOR = { x: 470, y: 345 };
// The drains' iron lamps: [x, floor y].
// Nov 29, later: the one at 2030 moved to 1860, clear of the first gate.
const LAMPS = [[170, 345], [1330, 345], [1860, 345], [2680, 345], [3990, 420]];
// Shade's candles, at the back of her floors: [x, floor y].
const CANDLES = [[5400, 195], [5900, 270], [5985, 270], [6190, 345], [6480, 345], [6740, 345], [7090, 345], [7310, 345], [7735, 270], [8060, 270], [8420, 345], [9060, 270]]; // 9440 went with the end wall (Dec 1): the Veiled Gate's stands burn there
// Piers standing in the water at the middle depth, and the street grates in the vault with daylight down them.
const RIBS = [960, 1495, 2145, 3020, 3460, 4420, 5080, 5720, 6845, 7520, 8145, 8640];
const GRATES = [1000, 2480, 3340];

// ---------- A cache of big pictures, keyed on their sharpness ----------
const CACHE = new Map();
let Q = 1;
const sharp = (k = 1) => Math.max(0.5, Math.round(Math.min(1.75, Q * k) * 4) / 4);
let made = 0;
function baked(key, box, paint, q = sharp()) {
  let e = CACHE.get(key);
  if (!(e?.q >= q)) {
    made++;
    const c = canvas(Math.ceil(box[2] * q), Math.ceil(box[3] * q));
    const g = c.getContext('2d');
    g.scale(q, q);
    g.translate(-box[0], -box[1]);
    paint(g);
    e = { c, box, q };
    CACHE.set(key, e);
  }
  return e;
}
const put = (g, e) => g.drawImage(e.c, e.box[0], e.box[1], e.box[2], e.box[3]);
function evict(l, r) {
  for (const [k, e] of CACHE) if (e.box[0] > r + 1700 || e.box[0] + e.box[2] < l - 1700) CACHE.delete(k);
}
// Paints a box as brick, as Shade's stone, or as both laid over each other through INK, so the change never happens on a line.
function byKind(g, box, paint) {
  const [x, y, w, h] = box;
  if (x + w < INK[0]) return paint(g, 0);
  if (x > INK[1]) return paint(g, 1);
  paint(g, 0);
  const q = g.getTransform().a || 1;
  const c = canvas(Math.ceil(w * q), Math.ceil(h * q));
  const cg = c.getContext('2d');
  cg.setTransform(q, 0, 0, q, -x * q, -y * q);
  paint(cg, 1);
  cg.globalCompositeOperation = 'destination-in';
  cg.fillStyle = hgrad(cg, INK[0], INK[1], [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,.6)'], [1, '#000']]);
  cg.fillRect(x, y, w, h);
  g.drawImage(c, x, y, w, h);
}
export const BWT = 640;
const WZ = 92;
const RIB_Z = 50;
const tiles = (vx, l, right, z, pad) => {
  const s = sOf(z);
  return [Math.floor((vx + (l - vx) / s - pad) / BWT), Math.floor((vx + (right - vx) / s + pad) / BWT)];
};

// ---------- Shade's things: a pale mask in a niche, her smoke daubed on the stone, a candle ----------
export function mask(g, x, y, k = 1) {
  // A plain pale face, no mouth: two slits for eyes, the brow cut sharp.
  ell(g, 'rgba(0,0,0,.45)', x + 1, y + 1.5, 7.5 * k, 10 * k);
  g.fillStyle = vgrad(g, y - 10 * k, y + 10 * k, [[0, '#f1efe6'], [0.6, '#c9c7bd'], [1, '#8e8c84']]);
  g.beginPath();
  g.moveTo(x, y - 10 * k);
  g.bezierCurveTo(x + 8 * k, y - 10 * k, x + 8 * k, y + 2 * k, x, y + 10 * k);
  g.bezierCurveTo(x - 8 * k, y + 2 * k, x - 8 * k, y - 10 * k, x, y - 10 * k);
  g.fill();
  for (const d of [-1, 1]) fillPts(g, '#0b0d0e', [[x + d * 1.4 * k, y - 2.4 * k], [x + d * 5.6 * k, y - 3.8 * k], [x + d * 5 * k, y - 1.2 * k], [x + d * 1.6 * k, y - 0.6 * k]]);
  seg(g, 'rgba(255,255,250,.55)', 0.8, [[x - 4 * k, y - 7.5 * k], [x - 1 * k, y - 9 * k]]);
}
export function candle(g, x, y, h, w = 3.2, lit = false) {
  ell(g, 'rgba(0,0,0,.4)', x + 1, y + 0.6, w + 3, 1.6);
  // Wax pooled at the foot, the stick, drips down it, the wick.
  ell(g, WAX[2], x, y - 0.6, w + 2.6, 1.6);
  ell(g, WAX[1], x - 0.4, y - 1.2, w + 1.8, 1.1);
  g.fillStyle = hgrad(g, x - w, x + w, [[0, WAX[2]], [0.35, WAX[0]], [1, WAX[1]]]);
  g.fillRect(x - w, y - h, w * 2, h - 0.8);
  ell(g, WAX[0], x, y - h, w, 1.1);
  for (const d of [-0.6, 0.5]) {
    const len = h * (0.25 + 0.4 * h2(x + d, 3));
    seg(g, WAX[0], 1.3, [[x + d * w * 1.4, y - h + 0.4], [x + d * w * 1.5, y - h + len]]);
  }
  seg(g, '#1a1410', 0.9, [[x, y - h - 0.6], [x + 0.3, y - h - 3]]);
  if (lit) {
    glow(g, '255,190,110', x, y - h - 6, 12, 0.5);
    ell(g, '#ffcf72', x + 0.2, y - h - 5.4, 1.9, 3.6);
    ell(g, '#fff6dc', x + 0.1, y - h - 4.6, 0.9, 1.8);
  }
}
// Her lantern posts in the dark (Nov 30, Adrian: the old hook posts looked cheap and were drawn over him). A stone foot, a tapered iron
// post with collars and a finial, a scrolled arm, a caged lantern hanging from it. Stood at the back of the floor before the fighters
// (drawDrownBack); only a lit lantern's flame and glow go over the dark, after everyone (snuffLight). Mine, unseen.
const LANT = [19, -102];
const snuffPostArt = () =>
  sprite('dk-post', [-16, -152, 52, 158], (g) => {
    ell(g, 'rgba(0,0,0,.5)', 1, 1, 15, 3);
    // The foot: one block of her stone, lit on top.
    fillPts(g, rgb(SH.dark), [[-9, 0], [9, 0], [8, -11], [-8, -11]]);
    fillPts(g, rgb(SH.mid), [[-8, -11], [8, -11], [6, -14], [-6, -14]]);
    seg(g, rgb(SH.sun, 0.35), 0.8, [[-6, -13.6], [6, -13.6]]);
    g.fillStyle = hgrad(g, -9, 9, [[0, 'rgba(0,0,0,.45)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(-9, -11, 18, 11);
    // The post, tapering, lit down its left side.
    g.fillStyle = hgrad(g, -3, 3, [[0, IRON[3]], [0.35, IRON[2]], [1, IRON[0]]]);
    fillPts(g, g.fillStyle, [[-2.8, -14], [2.8, -14], [1.9, -134], [-1.9, -134]]);
    for (const [cy, w] of [[-18, 4.6], [-76, 3.6], [-128, 3.4]]) {
      fillPts(g, IRON[1], [[-w, cy - 2], [w, cy - 2], [w, cy + 2], [-w, cy + 2]]);
      seg(g, IRON[4], 0.7, [[-w, cy - 1.6], [w, cy - 1.6]]);
    }
    ell(g, IRON[1], 0, -137, 3, 3.4);
    ell(g, IRON[3], -0.8, -138, 1.2, 1.4);
    // The arm out to the lantern, and the scroll under it.
    seg(g, IRON[1], 2.6, [[0, -124], [LANT[0] + 2, -124]]);
    seg(g, IRON[3], 0.7, [[0, -125], [LANT[0] + 2, -125]]);
    g.strokeStyle = IRON[1];
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(1, -108);
    g.bezierCurveTo(6, -110, 14, -116, 14, -122);
    g.moveTo(1, -108);
    g.bezierCurveTo(-1, -114, 5, -118, 7, -114);
    g.bezierCurveTo(8, -112, 6, -111, 5, -112);
    g.stroke();
    // The lantern: ring, pyramid cap, the glass in a cage of four bars, a dish under it.
    const lx = LANT[0];
    g.strokeStyle = IRON[2];
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(lx, -121, 1.8, 2.4, 0, 0, TAU);
    g.stroke();
    fillPts(g, IRON[1], [[lx, -119], [lx + 8, -112], [lx - 8, -112]]);
    seg(g, IRON[3], 0.7, [[lx, -118.6], [lx - 7, -112.4]]);
    fillPts(g, IRON[2], [[lx - 8.5, -112], [lx + 8.5, -112], [lx + 8.5, -110], [lx - 8.5, -110]]);
    g.fillStyle = '#100e0c';
    g.fillRect(lx - 6.5, -110, 13, 16);
    g.fillStyle = 'rgba(160,170,170,.12)';
    g.fillRect(lx - 5.5, -109, 2, 14);
    for (const bx of [-6.5, -2.2, 2.2, 6.5]) seg(g, IRON[1], 1.1, [[lx + bx, -110], [lx + bx, -94]]);
    fillPts(g, IRON[2], [[lx - 8, -94], [lx + 8, -94], [lx + 5, -91], [lx - 5, -91]]);
    ell(g, IRON[1], lx, -89.6, 1.6, 1.6);
  });
// A lit lantern: its flame behind the glass and its glow, over the dark. On the post's plane, so it sits in its cage.
const snuffFlame = () =>
  sprite('dk-flame', [-10, -14, 20, 22], (g) => {
    g.fillStyle = vgrad(g, -10, 6, [[0, '#ffe7b0'], [1, '#e8a04a']]);
    g.fillRect(-6.5, -8, 13, 16);
    ell(g, '#fff6dc', 0, 2, 2, 4);
    for (const bx of [-6.5, -2.2, 2.2, 6.5]) seg(g, IRON[1], 1.1, [[bx, -8], [bx, 8]]);
  });
export function snuffPost(g, vx, x, y) {
  onPlane(g, vx, DZ - 5, () => stamp(g, snuffPostArt(), x, y));
}
export function snuffLight(g, vx, x, y, now) {
  onPlane(g, vx, DZ - 5, () => {
    const lx = x + LANT[0];
    const ly = y + LANT[1];
    glow(g, '255,200,120', lx, ly, 46 + Math.sin(now / 140 + x) * 2, 0.5);
    stamp(g, snuffFlame(), lx, ly);
  });
}
// A cluster of two or three, short and tall.
const candles = (x) =>
  sprite(`dk-cand${x}`, [-22, -40, 44, 44], (g) => {
    const n = 2 + Math.floor(h2(x, 1) * 2);
    for (let i = 0; i < n; i++) candle(g, (i - (n - 1) / 2) * 9 + (h2(x, i + 4) - 0.5) * 4, (i % 2) * 1.6, 10 + h2(x, i + 7) * 20, 2.6 + h2(x, i) * 1.2);
  });
export function niche(g, x, y, lit) {
  // The opening, cut in the courses: arched, black inside, its rim stones catching a little light.
  const w = 19;
  const h = 46;
  for (let a = 0; a < 9; a++) {
    const a0 = Math.PI + (a / 9) * Math.PI;
    const a1 = Math.PI + ((a + 0.86) / 9) * Math.PI;
    fillPts(g, rgb(blend(SH.mid, SH.lit, 0.2 + h2(a, x) * 0.4)), [[x + Math.cos(a0) * w, y - h + w + Math.sin(a0) * w], [x + Math.cos(a1) * w, y - h + w + Math.sin(a1) * w], [x + Math.cos(a1) * (w + 7), y - h + w + Math.sin(a1) * (w + 7)], [x + Math.cos(a0) * (w + 7), y - h + w + Math.sin(a0) * (w + 7)]]);
  }
  g.fillStyle = vgrad(g, y - h, y, [[0, '#020303'], [1, '#0b0e0f']]);
  g.beginPath();
  g.moveTo(x - w, y);
  g.lineTo(x - w, y - h + w);
  g.arc(x, y - h + w, w, Math.PI, 0);
  g.lineTo(x + w, y);
  g.fill();
  // Its sill, worn pale.
  fillPts(g, rgb(SH.lit), [[x - w - 5, y], [x + w + 5, y], [x + w + 3, y + 5], [x - w - 3, y + 5]]);
  seg(g, rgb(SH.sun, 0.5), 1, [[x - w - 5, y + 0.4], [x + w + 5, y + 0.4]]);
  if (lit) glow(g, '255,186,110', x, y - 16, 30, 0.35, 26);
  mask(g, x, y - 26, 1.05);
  if (lit) {
    candle(g, x - 11, y, 9, 2, true);
    candle(g, x + 12, y, 6, 2, true);
  }
}
// Her smoke-curl, daubed in grey ash on the stone (the one on the barricade's planks), run where it was laid on thick.
export function daub(g, x, y) {
  g.strokeStyle = 'rgba(176,182,186,.42)';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 26, y + 8);
  g.bezierCurveTo(x - 34, y - 18, x + 10, y - 24, x + 6, y - 4);
  g.bezierCurveTo(x + 3, y + 8, x - 14, y + 2, x - 8, y - 8);
  g.moveTo(x + 16, y + 12);
  g.bezierCurveTo(x + 30, y + 2, x + 24, y - 14, x + 34, y - 18);
  g.stroke();
  g.lineCap = 'butt';
  for (const [dx, len] of [[-26, 22], [-4, 14], [16, 30]]) {
    g.fillStyle = vgrad(g, y + 8, y + 8 + len, [[0, 'rgba(176,182,186,.36)'], [1, 'rgba(176,182,186,0)']]);
    g.fillRect(x + dx - 1.2, y + 8, 2.4, len);
  }
}
export function chains(g, x, top, len) {
  for (const [d, l] of [[-7, len], [7, len * 0.7]]) {
    for (let y = top, n = 0; y < top + l; y += 9, n++) {
      g.strokeStyle = n % 2 ? '#262a2c' : '#3a3f42';
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(x + d, y, n % 2 ? 1.3 : 3, 5, 0, 0, TAU);
      g.stroke();
    }
    seg(g, '#3a3f42', 2.6, [[x + d, top + l], [x + d + 3, top + l + 7], [x + d - 2, top + l + 10]]);
  }
}
export function web(g, x, y, r, dir) {
  g.strokeStyle = 'rgba(200,206,208,.16)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let a = 0; a <= 4; a++) {
    const t = (a / 4) * (Math.PI / 2);
    g.moveTo(x, y);
    g.lineTo(x + dir * Math.cos(t) * r, y + Math.sin(t) * r);
  }
  for (let k = 1; k <= 3; k++) {
    for (let a = 0; a <= 4; a++) {
      const t = (a / 4) * (Math.PI / 2);
      const rr = r * k * 0.3 * (1 - 0.08 * Math.sin(a * 2));
      a ? g.lineTo(x + dir * Math.cos(t) * rr, y + Math.sin(t) * rr) : g.moveTo(x + dir * rr, y);
    }
  }
  g.stroke();
}

// ---------- The far wall ----------
// Shade's: her stone in big cut courses, a pier every bay a shade paler, and one thing a bay: a mask in a niche (a candle in some), her
// daub, chains, a web in a corner. Wide margins, so nothing is cut at a tile's edge.
export function shadeWall(g, i) {
  const x0 = i * BWT;
  const x1 = x0 + BWT;
  ashlar(g, x0 - 2, x1 + 2, -560, 800, 61, SH, false);
  for (let k = Math.floor((x0 - 240) / 233); k * 233 < x1 + 240; k++) {
    const px = k * 233;
    for (let y = -560, n = 0; y < 800; y += 26, n++) {
      const w = n % 2 ? 26 : 40;
      g.fillStyle = rgb(blend(SH.mid, SH.dark, 0.2 + h2(n, k) * 0.3));
      g.fillRect(px - w / 2, y + 1.5, w, 23);
      g.fillStyle = rgb(SH.sun, 0.12);
      g.fillRect(px - w / 2, y + 1.5, w, 1.2);
    }
  }
  for (let k = Math.floor((x0 - 200) / 233); k * 233 < x1 + 200; k++) {
    const cx = k * 233 + 116;
    const v = h2(k, 71);
    const y = 262 + (h2(k, 72) - 0.5) * 50;
    if (v < 0.46) niche(g, cx, y, v < 0.22);
    else if (v < 0.64) daub(g, cx, y - 50);
    else if (v < 0.82) chains(g, cx, -40, 150 + h2(k, 73) * 120);
    if (h2(k, 74) < 0.5) web(g, k * 233 + 22, 40 + h2(k, 75) * 60, 30, 1);
  }
  // Seep down to the water, and the water's old mark.
  const r = seeded(i * 31 + 9);
  for (let x = x0 + r() * 40; x < x1; x += 40 + r() * 90) {
    const len = 30 + r() * 120;
    g.fillStyle = vgrad(g, WATER - len, WATER, [[0, 'rgba(30,40,40,0)'], [1, `rgba(30,40,40,${(0.25 + r() * 0.3).toFixed(2)})`]]);
    g.fillRect(x, WATER - len, 5 + r() * 14, len);
  }
  g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(2,3,4,.8)'], [0.55, 'rgba(6,8,9,.5)'], [1, 'rgba(2,3,4,.8)']]);
  g.fillRect(x0 - 2, -560, BWT + 4, 1360);
  soften(g, 1.5);
}
const wallTile = (i) =>
  baked(`dk-wall${i}`, [i * BWT - 2, -560, BWT + 4, 1360], (g) =>
    byKind(g, [i * BWT - 2, -560, BWT + 4, 1360], (c, k) => {
      if (k) return shadeWall(c, i);
      c.save();
      c.translate(0, DROP);
      paintDrainWall(c, i);
      c.restore();
    }), sharp(0.75));

// ---------- The Veiled Gate (Dec 1, Adrian's pick of three looks): Area 14's way out and Area 15's way in, one door on both sides ----------
// A tall pointed arch of her cut stone: quoined jambs on plinths, an impost, ring stones under a hood, a keystone with a pale mask whose
// eyes open as someone nears, chains either side, an iron candle stand each side. A heavy shroud hangs in the doorway on the hall's cloth
// (shroud.js `drawGateCloth`). Foot at (0, 0), the opening's middle at x 0. Every shape and number mine, unseen.
export const GR = 21; // half the opening
export const GS = -60; // the spring line
const GT = 12; // the ring stones' depth
export const GSTAND = GR + GT + 22;
const STAND_H = 56;
const FLAMES = [[-7, 14], [0, 20], [7, 11]];
const gateTop = (d) => GS - Math.sqrt((2 * GR + d) ** 2 - GR * GR);
const KEY = gateTop(GT) - 4;
// The arch's outline, `d` out from the opening; from the foot (`foot` below the spring) or, with foot null, only the arch above the spring.
export function gatePath(g, d, ox = 0, oy = 0, foot = 0) {
  const r = 2 * GR + d;
  if (foot === null) g.moveTo(ox - GR - d, oy + GS);
  else {
    g.moveTo(ox - GR - d, oy + foot);
    g.lineTo(ox - GR - d, oy + GS);
  }
  g.arc(ox + GR, oy + GS, r, Math.PI, 2 * Math.PI - Math.acos(-GR / r));
  g.arc(ox - GR, oy + GS, r, -Math.acos(GR / r), 0);
  if (foot !== null) g.lineTo(ox + GR + d, oy + foot);
}
function stand(g, x) {
  const I = ['#0c0b0a', '#1f1d1b', '#37332f', '#57514a'];
  ell(g, 'rgba(0,0,0,.5)', x + 1, 0.5, 13, 2.4);
  // Three splayed feet, the shaft with two collars, the dish, its wax and candles.
  for (const d of [-1, 0, 1]) seg(g, I[d ? 1 : 2], 2.2, [[x, -11], [x + d * 4, -4], [x + d * 10, 0]]);
  g.fillStyle = hgrad(g, x - 2, x + 2, [[0, I[0]], [0.4, I[3]], [1, I[1]]]);
  g.fillRect(x - 1.8, -STAND_H, 3.6, STAND_H - 9);
  for (const y of [-14, -38]) fillPts(g, I[2], [[x - 3.6, y - 2], [x + 3.6, y - 2], [x + 3, y + 2], [x - 3, y + 2]]);
  fillPts(g, I[2], [[x - 13, -STAND_H - 1], [x + 13, -STAND_H - 1], [x + 8, -STAND_H + 4], [x - 8, -STAND_H + 4]]);
  seg(g, I[3], 1, [[x - 13, -STAND_H - 0.6], [x + 13, -STAND_H - 0.6]]);
  ell(g, WAX[2], x, -STAND_H - 1.4, 11, 1.8);
  // Old wax run over the dish's lip.
  for (const d of [-9, 4]) seg(g, WAX[1], 1.4, [[x + d, -STAND_H], [x + d + 0.4, -STAND_H + 4 + h2(x, d) * 6]]);
  for (const [dx, h] of FLAMES) candle(g, x + dx, -STAND_H - 1, h, 2.3, false);
}
export const gateArt = () =>
  sprite('dk-gate', [-GSTAND - 18, KEY - 70, 2 * GSTAND + 36, 70 - KEY + 8], (g) => {
    const tone = (n, s) => rgb(blend(SH.mid, SH.lit, 0.2 + h2(n, s) * 0.4));
    // Shadow thrown round it on the wall, so it stands off the stone.
    g.save();
    g.beginPath();
    gatePath(g, GT + 14);
    g.fillStyle = 'rgba(2,3,4,.45)';
    g.fill();
    g.restore();
    chains(g, -GR - GT - 3, KEY - 70, 70 - KEY + GS - 16);
    chains(g, GR + GT + 3, KEY - 70, 70 - KEY + GS - 26);
    // The ring: mortar first, then each stone, the hood over it.
    g.beginPath();
    gatePath(g, GT + 1, 0, 0, null);
    g.lineTo(GR, GS);
    g.fillStyle = rgb(SH.seam);
    g.fill();
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const a0 = Math.PI + ((k + 0.06) / 6) * (Math.PI / 3);
        const a1 = Math.PI + ((k + 0.94) / 6) * (Math.PI / 3);
        const pt = (a, r) => [side * -(GR + Math.cos(a) * r), GS + Math.sin(a) * r];
        fillPts(g, tone(k, 5 + side), [pt(a0, 2 * GR), pt(a1, 2 * GR), pt(a1, 2 * GR + GT), pt(a0, 2 * GR + GT)]);
        seg(g, rgb(SH.sun, 0.28), 1, [pt(a0, 2 * GR + GT - 0.6), pt(a1, 2 * GR + GT - 0.6)]);
      }
      // The jambs: quoins long and short, so the edge is never a ruled line; a plinth under, the impost over.
      for (let y = 0, n = 0; y > GS + 3; n++) {
        const h = 13 + h2(n, 8 + side) * 4;
        const top = Math.max(GS + 3, y - h);
        const w = GT + (n % 2 ? 0 : 7);
        const x0 = side * GR;
        const x1 = side * (GR + w);
        fillPts(g, tone(n, 9 + side), [[x0, y - 1], [x1, y - 1 + (h2(n, 3) - 0.5)], [x1, top + 1], [x0, top + 1]]);
        seg(g, rgb(SH.sun, 0.22), 1, [[x0, top + 1.6], [x1, top + 1.6]]);
        y = top;
      }
      fillPts(g, tone(1, 12 + side), [[side * (GR - 2), 0], [side * (GR + GT + 10), 0], [side * (GR + GT + 9), -10], [side * (GR - 1), -10]]);
      seg(g, rgb(SH.sun, 0.35), 1.2, [[side * (GR - 1), -9.4], [side * (GR + GT + 9), -9.4]]);
      fillPts(g, tone(2, 14 + side), [[side * (GR - 3), GS + 3], [side * (GR + GT + 10), GS + 3], [side * (GR + GT + 9), GS - 4], [side * (GR - 2), GS - 4]]);
      seg(g, rgb(SH.sun, 0.45), 1.2, [[side * (GR - 2), GS - 3.4], [side * (GR + GT + 9), GS - 3.4]]);
    }
    // The hood: one lit moulding over the ring, its shadow under it.
    g.beginPath();
    gatePath(g, GT + 3.5, 0, 0, null);
    g.strokeStyle = rgb(SH.lit);
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    gatePath(g, GT + 1.6, 0, 0, null);
    g.strokeStyle = 'rgba(2,3,4,.6)';
    g.lineWidth = 1.2;
    g.stroke();
    // The opening: black, its inner faces just caught, a candle far back in the passage.
    g.save();
    g.beginPath();
    gatePath(g, 0, 0, 0, 2);
    g.fillStyle = vgrad(g, gateTop(0), 0, [[0, '#010202'], [1, '#080b0c']]);
    g.fill();
    g.clip();
    g.strokeStyle = rgb(SH.dark);
    g.lineWidth = 7;
    g.stroke();
    g.strokeStyle = 'rgba(2,3,4,.8)';
    g.lineWidth = 3;
    g.stroke();
    glow(g, '255,176,96', 5, -20, 20, 0.22, 16);
    g.restore();
    // The keystone, standing proud of the ring, and her mask on it.
    fillPts(g, rgb(SH.seam), [[-8, gateTop(0) + 3], [8, gateTop(0) + 3], [12.5, KEY - 13], [-12.5, KEY - 13]]);
    fillPts(g, tone(3, 20), [[-6.5, gateTop(0) + 2], [6.5, gateTop(0) + 2], [11, KEY - 12], [-11, KEY - 12]]);
    seg(g, rgb(SH.sun, 0.5), 1.2, [[-11, KEY - 11.4], [11, KEY - 11.4]]);
    mask(g, 0, KEY + 1, 1.05);
    // The threshold: one worn step across it, paler where feet go.
    fillPts(g, rgb(SH.mid), [[-GR - GT - 9, -3], [GR + GT + 9, -3], [GR + GT + 8, 2], [-GR - GT - 8, 2]]);
    ell(g, rgb(SH.lit, 0.6), 0, -1.6, GR * 0.8, 1.2);
    seg(g, rgb(SH.sun, 0.5), 1.1, [[-GR - GT - 9, -2.5], [GR + GT + 9, -2.5]]);
    stand(g, -GSTAND);
    stand(g, GSTAND);
    // Her smoke spilling out across the step.
    for (const [x, y, rx, a] of [[-10, -6, 30, 0.22], [14, -8, 26, 0.18], [-34, -3, 22, 0.14], [36, -4, 22, 0.14]]) {
      const puff = g.createRadialGradient(x, y, 2, x, y, rx);
      puff.addColorStop(0, `rgba(176,182,188,${a})`);
      puff.addColorStop(1, 'rgba(176,182,188,0)');
      g.fillStyle = puff;
      g.fillRect(x - rx, y - rx * 0.5, rx * 2, rx);
    }
  });
// What burns on it: the six candles (leaning with the cloth's swing, `lean`) and her mask's eyes, open 0..1. Drawn over the light and dark.
export function drawGateLight(g, x, foot, lean, open, now) {
  for (const side of [-1, 1]) {
    const sx = x + side * GSTAND;
    glow(g, '255,160,80', sx, foot - STAND_H - 20, 64, 0.16);
    FLAMES.forEach(([dx, h], i) => {
      const cx = sx + dx;
      const cy = foot - STAND_H - 1 - h - 3;
      const f = 0.8 + 0.2 * Math.sin(now / 70 + cx) * Math.sin(now / 23 + i);
      const ln = lean + Math.sin(now / 410 + cx * 0.1) * 0.6;
      glow(g, '255,190,110', cx, cy - 3, 14, 0.42 * f);
      g.fillStyle = '#ffc766';
      g.beginPath();
      g.moveTo(cx - 2.1, cy);
      g.quadraticCurveTo(cx - 2.2 + ln * 0.3, cy - 4 * f, cx + ln, cy - 7.5 * f);
      g.quadraticCurveTo(cx + 2.2 + ln * 0.3, cy - 4 * f, cx + 2.1, cy);
      g.quadraticCurveTo(cx, cy + 1.6, cx - 2.1, cy);
      g.fill();
      ell(g, '#fff4d8', cx + ln * 0.3, cy - 1.8, 0.9, 2 * f);
    });
  }
  if (open <= 0.02) return;
  const ey = foot + KEY + 1 - 2.6;
  glow(g, '223,230,226', x, ey, 18, 0.3 * open, 10);
  g.fillStyle = `rgba(236,244,238,${(0.9 * open).toFixed(2)})`;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + d * 3.4, ey, 1.9, 0.4 + 0.8 * open, d * -0.25, 0, TAU);
    g.fill();
  }
}
// Area 14's end: her stone wall across the floor's end with the gate in it, a block whose left side runs back to the far wall in courses.
const EW = { l: -GSTAND - 40, r: 460, t: -330, deep: 230, floorEnd: 200 };
const endWallArt = () =>
  sprite('dk-endwall', [EW.l - 26, EW.t, EW.r - EW.l + 26, EW.deep - EW.t], (g) => {
    g.save();
    g.beginPath();
    g.moveTo(EW.l, EW.t);
    g.lineTo(EW.r, EW.t);
    g.lineTo(EW.r, EW.deep);
    g.lineTo(EW.floorEnd, EW.deep);
    g.lineTo(EW.floorEnd, 0);
    g.lineTo(EW.l, 0);
    g.clip();
    ashlar(g, EW.l, EW.r, EW.t, EW.deep, 777, SH, false);
    for (let k = 0; k < 3; k++) niche(g, 150 + k * 110, -40 - (k % 2) * 30, k === 1);
    // Darker away from the gate's candles.
    g.fillStyle = hgrad(g, EW.l, EW.r, [[0, 'rgba(2,3,4,.2)'], [0.3, 'rgba(2,3,4,.1)'], [1, 'rgba(2,3,4,.7)']]);
    g.fillRect(EW.l, EW.t, EW.r - EW.l, EW.deep - EW.t);
    g.fillStyle = vgrad(g, EW.t, 0, [[0, 'rgba(2,3,4,.75)'], [0.6, 'rgba(2,3,4,0)']]);
    g.fillRect(EW.l, EW.t, EW.r - EW.l, -EW.t);
    g.restore();
    // Quoins down its end, long and short.
    for (let y = EW.t, n = 0; y < 0; y += 22, n++) {
      const w = n % 2 ? 13 : 24;
      fillPts(g, rgb(blend(SH.mid, SH.lit, 0.25 + h2(n, 31) * 0.35)), [[EW.l, y + 1], [EW.l + w, y + 1 + (h2(n, 3) - 0.5) * 1.2], [EW.l + w, Math.min(0, y + 21)], [EW.l, Math.min(0, y + 21) + (h2(n, 4) - 0.5) * 1.2]]);
      g.fillStyle = rgb(SH.sun, 0.14);
      g.fillRect(EW.l, y + 1, w, 1.3);
    }
  });
function drawEndWall(g, vx, x, foot) {
  // Its left side, toward you, carried back to the far wall in courses: the front's own quoins turned round the corner first.
  const X = x + EW.l;
  for (let y = EW.t, n = 0; y < 0; y += 22, n++) {
    const y1 = Math.min(0, y + 21);
    for (let z = 0, k = 0; z < WZ; k++) {
      const len = k === 0 ? (n % 2 ? 13 : 24) : 30 + h2(n * 5 + k, 33) * 40;
      const z1 = Math.min(WZ, z + len - 1.2);
      const back = z / WZ;
      const c = k === 0 ? blend(blend(SH.mid, SH.lit, 0.25 + h2(n, 31) * 0.35), SH.seam, 0.35) : blend(blend(SH.dark, SH.mid, h2(n + k, 34)), SH.seam, 0.3 + back * 0.5);
      fillPts(g, rgb(c), [pr(vx, X, foot + y + 1, z), pr(vx, X, foot + y + 1, z1), pr(vx, X, foot + y1, z1), pr(vx, X, foot + y1, z)]);
      z += len;
    }
  }
  stamp(g, endWallArt(), x, foot);
  stamp(g, gateArt(), x, foot);
}

// ---------- The vault nearest you: brick with street grates letting daylight down; her half, black cut stone with chains ----------
function vaultArt(g, road, x0, x1, k) {
  const roof = (x) => drownRoof(road, x);
  g.save();
  g.beginPath();
  g.moveTo(x0 - 4, -640);
  for (let x = x0 - 4; x <= x1 + 4; x += 4) g.lineTo(x, roof(x) + (vn(x / 7, 44) - 0.5) * 2);
  g.lineTo(x1 + 4, -640);
  g.closePath();
  g.clip();
  if (k) ashlar(g, x0 - 4, x1 + 4, -640, 200, 83, SH, false);
  else brickWall(g, x0 - 4, x1 + 4, -640, 200, 700, { bw: 26, bh: 10, render: 0 });
  for (let n = Math.floor((x0 - 240) / 233); n * 233 < x1 + 240; n++) {
    const px = n * 233;
    g.fillStyle = vgrad(g, roof(px) - 120, roof(px) + 4, [[0, 'rgba(0,0,0,0)'], [1, k ? rgb(SH.dark) : rgb(COPE.dark)]]);
    g.fillRect(px - 12, -640, 24, roof(px) + 644);
  }
  // The arch's ring along the underside: voussoirs.
  for (let x = x0 - (x0 % 15); x < x1 + 15; x += 15) {
    const a = roof(x);
    const b = roof(x + 15);
    fillPts(g, k ? rgb(blend(SH.mid, SH.lit, 0.15 + h2(x, 3) * 0.3)) : rgb(blend(BR[2], COPE.mid, 0.25 + h2(x, 3) * 0.2)), [[x + 1, a - 13], [x + 14, b - 13], [x + 14, b + 1], [x + 1, a + 1]]);
    seg(g, k ? 'rgba(200,210,210,.12)' : 'rgba(255,232,196,.16)', 0.8, [[x + 1, a - 1], [x + 14, b - 1]]);
  }
  if (!k) {
    for (const gx of GRATES) {
      if (gx < x0 - 60 || gx > x1 + 60) continue;
      const y = roof(gx) - 14;
      fillPts(g, '#1a1410', [[gx - 40, y + 2], [gx + 40, y + 2], [gx + 34, y - 26], [gx - 34, y - 26]]);
      g.fillStyle = 'rgba(214,226,238,.9)';
      g.fillRect(gx - 30, y - 24, 60, 18);
      for (let b = gx - 28; b < gx + 30; b += 7) seg(g, '#15110d', 2.4, [[b, y - 25], [b, y - 5]]);
      seg(g, '#15110d', 2.4, [[gx - 31, y - 15], [gx + 31, y - 15]]);
    }
  }
  // Dark going up into the vault, measured from its own edge (Dec 5: where it rises over the Sluice's shaft a fixed band left it black).
  const DK = [[0, 'rgba(3,2,2,.96)'], [0.75, 'rgba(3,2,2,.42)'], [1, 'rgba(3,2,2,0)']];
  for (let x = x0 - 4; x < x1 + 4; x += 16) {
    const b = Math.min(90, roof(x + 8) + 10);
    g.fillStyle = vgrad(g, b - 390, b, DK);
    g.fillRect(x, -640, 16.5, b + 640);
  }
  g.restore();
  const r = seeded(x0 * 13 + 5 + k);
  if (k) {
    // Chains hung from the vault, and webs in its bays.
    for (let x = x0 + r() * 120; x < x1; x += 150 + r() * 220) chains(g, x, roof(x) - 4, 20 + r() * 50);
    for (let x = x0 + r() * 60; x < x1; x += 120 + r() * 160) web(g, x, roof(x) - 2, 18 + r() * 12, r() < 0.5 ? 1 : -1);
  } else {
    // Roots and slime through the joints.
    for (let x = x0 + r() * 90; x < x1; x += 70 + r() * 150) {
      const y = roof(x) - 2;
      const len = 8 + r() * 34;
      curve(g, r() < 0.5 ? 'rgba(66,84,40,.8)' : 'rgba(44,35,24,.9)', 0.8 + r() * 1.2, x, y, x + (r() - 0.5) * 8, y + len * 0.6, x + (r() - 0.5) * 12, y + len);
    }
  }
  for (let x = x0; x < x1; x += 6) if (vn(x / 27, 45) > 0.5) seg(g, k ? 'rgba(200,210,210,.1)' : 'rgba(232,214,180,.16)', 1, [[x, roof(x) - 1], [x + 6, roof(x + 6) - 1]]);
}
const roofTile = (road, i) =>
  baked(`dk-roof${i}`, [i * BWT, -640, BWT + 1, 860], (g) => byKind(g, [i * BWT, -640, BWT + 1, 860], (c, k) => vaultArt(c, road, i * BWT, i * BWT + BWT, k)), sharp(0.85));

// ---------- Piers at the middle depth: brick in Rods' half, her cut stone in hers ----------
const pierArt = (road, x) => {
  const top = drownRoof(road, x) - 60;
  const k = x > (INK[0] + INK[1]) / 2 ? 1 : 0;
  return baked(`dk-rib${x}`, [x - 180, top - 20, 360, WATER + 220 - top], (g) => {
    const w = k ? 26 : 30;
    // Nov 30 (Adrian: the fall "doesnt even connect well with the water"): the pier stops at the waterline, the canal in front of it
    // showing round its foot, its reflection broken on the water below. It used to run on 200 px over the water.
    const WB = WATER + 3;
    g.save();
    g.beginPath();
    g.rect(x - 180, top - 20, 360, WB - top + 20);
    g.clip();
    // Its shade on the wall either side, fading out (was a hard-edged box).
    g.fillStyle = hgrad(g, x - w - 22, x + w + 22, [[0, 'rgba(4,3,2,0)'], [0.25, 'rgba(4,3,2,.4)'], [0.75, 'rgba(4,3,2,.4)'], [1, 'rgba(4,3,2,0)']]);
    g.fillRect(x - w - 22, top, 2 * w + 44, WB - top);
    // Its courses kept inside its own edges: brickWall lays whole bricks, which ran ragged past both sides ("excess bricks", Nov 30).
    g.save();
    g.beginPath();
    g.rect(x - w, top - 20, 2 * w, WB - top + 20);
    g.clip();
    if (k) ashlar(g, x - w, x + w, top, WATER + 200, x, SH, false);
    else brickWall(g, x - w, x + w, top, WATER + 200, x, { bw: 22, bh: 9, render: 0 });
    g.restore();
    // Quoins down both edges, long and short, so no edge is a ruled line.
    for (let y = top, n = 0; y < WATER + 200; y += 20, n++) {
      const ww = n % 2 ? 13 : 21;
      for (const d of [-1, 1]) {
        g.fillStyle = k ? rgb(blend(SH.mid, SH.lit, 0.2 + h2(n, x + d) * 0.3)) : rgb(blend(COPE.dark, BR[1], 0.45 + h2(n, x + d) * 0.3));
        g.fillRect(d < 0 ? x - w : x + w - ww, y + 1, ww, 18);
        g.fillStyle = k ? 'rgba(200,210,210,.1)' : 'rgba(255,230,194,.12)';
        g.fillRect(d < 0 ? x - w : x + w - ww, y + 1, ww, 1.4);
      }
    }
    // The vault springing off it both ways.
    for (const d of [-1, 1]) {
      g.strokeStyle = k ? rgb(SH.dark) : rgb(COPE.dark);
      g.lineWidth = 15;
      g.beginPath();
      g.moveTo(x + d * w, top + 92);
      g.quadraticCurveTo(x + d * (w + 36), top + 18, x + d * (w + 118), top - 8);
      g.stroke();
    }
    if (k && h2(x, 5) < 0.6) {
      // A sconce on her columns: an iron cup, a candle in it.
      seg(g, '#2b2f31', 2.4, [[x, 300], [x + 9, 292]]);
      fillPts(g, '#2b2f31', [[x + 3, 292], [x + 15, 292], [x + 13, 297], [x + 5, 297]]);
      candle(g, x + 9, 292, 10, 2.2, true);
    }
    g.fillStyle = hgrad(g, x - w, x + w, [[0, 'rgba(4,3,2,.6)'], [0.45, 'rgba(4,3,2,0)'], [0.8, 'rgba(255,220,170,.07)'], [1, 'rgba(4,3,2,.34)']]);
    g.fillRect(x - w, top, 2 * w, WATER + 200 - top);
    // The wet mark where the water has stood.
    g.fillStyle = vgrad(g, WATER - 50, WATER + 4, [[0, 'rgba(16,24,14,0)'], [0.3, 'rgba(16,24,14,.6)'], [1, 'rgba(10,14,10,.8)']]);
    g.fillRect(x - w, WATER - 50, 2 * w, WATER + 200 - (WATER - 50));
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = k ? 'rgba(4,6,8,.4)' : 'rgba(20,13,9,.46)';
    g.fillRect(x - 180, top - 20, 360, WATER + 400 - top);
    g.globalCompositeOperation = 'source-over';
    g.restore();
    for (let yy = WB, n = 0; yy < WB + 46; yy += 4, n++) {
      const al = 0.34 * (1 - (yy - WB) / 46);
      g.fillStyle = k ? `rgba(6,8,9,${al.toFixed(3)})` : `rgba(26,15,9,${al.toFixed(3)})`;
      g.fillRect(x - w + Math.sin(n * 1.7 + x) * 2.4, yy, 2 * w, 2.6);
    }
    // The water lapping round its foot: a wet dark band just above the line, then a broken pale ripple across it and past both sides.
    g.fillStyle = vgrad(g, WB - 10, WB, [[0, 'rgba(6,8,6,0)'], [1, 'rgba(6,8,6,.45)']]);
    g.fillRect(x - w, WB - 10, 2 * w, 10);
    for (let rx = x - w - 8; rx < x + w + 8; rx += 7 + h2(rx, 9) * 6) seg(g, 'rgba(196,218,208,.34)', 1, [[rx, WB + 0.4 + h2(rx, 8) * 1.2], [rx + 4 + h2(rx, 7) * 4, WB + 0.4 + h2(rx, 6) * 1.2]]);
    soften(g, 1);
  }, sharp(0.75));
};

// ---------- The start: the back wall of the first walk; the shaft in the roof you drop in from (Dec 10, later) ----------
const HEAD = [-320, 650];
const headArt = (road) => {
  const top = Math.min(drownRoof(road, HEAD[0]), drownRoof(road, HEAD[1])) - 40;
  return baked('dk-head', [HEAD[0] - 30, top, HEAD[1] - HEAD[0] + 60, WATER + 60 - top], (g) => {
    const [a, b] = HEAD;
    const { x, y } = DOOR;
    brickWall(g, a, b, top, WATER + 60, 47, { bw: 28, bh: 10 });
    // A plinth course of the pale stone where the wall meets the walk, and a stone string course higher up.
    // Its courses settle a little along their length and lose a stone here and there, never one ruled band.
    for (const [y0, h, s] of [[y - 16, 16, 3]]) {
      const wv = (x) => y0 + (vn(x / 90, s) - 0.5) * 2.4;
      for (let x = a; x < b; x += 46) {
        if (h2(x, s) < 0.12) continue;
        const x1 = Math.min(b, x + 45);
        fillPts(g, rgb(blend(COPE.mid, COPE.dark, h2(x, s + 1) * 0.35)), [[x, wv(x)], [x1, wv(x1)], [x1, wv(x1) + h], [x, wv(x) + h]]);
        seg(g, rgb(COPE.lit, 0.55), 1, [[x + 1, wv(x) + 0.6], [x1 - 1, wv(x1) + 0.6]]);
        g.fillStyle = vgrad(g, wv(x) + h, wv(x) + h + 10, [[0, 'rgba(8,5,3,.4)'], [1, 'rgba(8,5,3,0)']]);
        g.fillRect(x, wv(x) + h, x1 - x, 10);
      }
    }
    // Pipes in a run along it, bracketed, turning down into the water past the walk's end.
    for (const [lw, col] of [[15, '#16110d'], [11, '#46392c'], [3, '#74604a']]) {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(a - 10, y - 150);
      g.lineTo(b - 50, y - 150);
      g.quadraticCurveTo(b - 24, y - 150, b - 24, y - 124);
      g.lineTo(b - 24, WATER + 40);
      g.stroke();
    }
    for (const fx of [a + 60, 150, 310, b - 90]) {
      g.fillStyle = '#231b15';
      g.fillRect(fx - 3, y - 160, 6, 20);
      g.fillStyle = vgrad(g, y - 140, y - 70, [[0, 'rgba(120,64,30,.45)'], [1, 'rgba(120,64,30,0)']]);
      g.fillRect(fx - 3, y - 141, 5, 70);
    }
    // A valve wheel on the run.
    g.strokeStyle = '#8a4a22';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(250, y - 150, 9, 0, TAU);
    g.stroke();
    for (let q = 0; q < 4; q++) seg(g, '#8a4a22', 1.8, [[250, y - 150], [250 + Math.cos((q * TAU) / 4 + 0.4) * 8, y - 150 + Math.sin((q * TAU) / 4 + 0.4) * 8]]);
    // An iron ladder up to a hatch in the vault.
    for (const d of [-12, 12]) {
      seg(g, '#14100d', 5, [[60 + d, top + 20], [60 + d, y - 2]]);
      seg(g, '#7a6450', 1.3, [[61 + d, top + 20], [61 + d, y - 2]]);
    }
    for (let ry = y - 20; ry > top + 24; ry -= 22) seg(g, '#6a5644', 2.6, [[48, ry], [72, ry]]);
    // Rods' net, hung up to dry on two pegs, and a coil of his line.
    g.strokeStyle = 'rgba(196,178,132,.75)';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let k = 0; k <= 8; k++) {
      const nx = 300 + k * 9;
      g.moveTo(nx, y - 118);
      g.quadraticCurveTo(nx + 2, y - 80, nx - 4 + k * 0.6, y - 46 - Math.abs(4 - k) * 3);
    }
    for (let k = 0; k < 7; k++) {
      g.moveTo(300, y - 112 + k * 10);
      g.quadraticCurveTo(336, y - 104 + k * 11, 372, y - 112 + k * 10);
    }
    g.stroke();
    for (const px of [300, 372]) ell(g, '#2a2018', px, y - 120, 3, 3);
    // (Dec 10, later, Adrian: you come in from the ceiling now, down the Garage's floor grate: the door that stood here is gone; the
    // shaft is `shaftArt`, over the roof.)
    // The end wall at the left, where the drain was bricked up: it carries on down into the water.
    g.fillStyle = vgrad(g, WATER - 50, WATER + 4, [[0, 'rgba(16,24,14,0)'], [0.3, 'rgba(16,24,14,.6)'], [1, 'rgba(10,14,10,.8)']]);
    g.fillRect(a, WATER - 50, b - a, 110);
    // Warm at the door, dark into the corners.
    g.fillStyle = vgrad(g, top, y, [[0, 'rgba(10,6,4,.6)'], [0.6, 'rgba(10,6,4,.12)'], [1, 'rgba(10,6,4,.25)']]);
    g.fillRect(a, top, b - a, y - top);
    g.fillStyle = vgrad(g, y, WATER + 60, [[0, 'rgba(10,6,4,.35)'], [1, 'rgba(6,4,3,.85)']]);
    g.fillRect(a, y, b - a, WATER + 60 - y);
    // Its right end broken back in steps along the courses, a shade in each step, where the drain opens out: no ruled edge.
    // Toothing: every other pair of courses a brick further out, the whole end leaning back as it rises.
    const end = (qy) => b - 6 - (Math.floor((qy + 2000) / 20) % 2) * 15 - h2(Math.floor((qy + 2000) / 80), 5) * 8 - Math.max(0, (y - qy) / 9);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.moveTo(b + 40, top);
    for (let qy = top - ((top + 2000) % 20); qy <= WATER + 60; qy += 20) {
      g.lineTo(end(qy), qy);
      g.lineTo(end(qy), qy + 20);
    }
    g.lineTo(b + 40, WATER + 70);
    g.fill();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = hgrad(g, b - 90, b, [[0, 'rgba(6,4,3,0)'], [1, 'rgba(6,4,3,.55)']]);
    g.fillRect(b - 90, top, 90, WATER + 60 - top);
    g.globalCompositeOperation = 'source-over';
  }, sharp(1));
};

// The shaft you drop in from, out of the Garage's floor grate (Dec 10, later, Adrian's pick): a square mouth in the roof over the start,
// iron framed, its grate hung open on one hinge, the Garage's warm light down it. Mine, every look.
const SHAFT = { x: 520, w: 56 };
const shaftArt = (road) => {
  const r = drownRoof(road, SHAFT.x);
  const { x, w } = SHAFT;
  return baked('dk-shaft', [x - w, r - 80, w * 2 + 40, 200], (g) => {
    // The light down it, then its mouth: black at the back, the frame's iron round it.
    g.fillStyle = vgrad(g, r - 70, r + 110, [[0, 'rgba(255,200,130,.32)'], [1, 'rgba(255,200,130,0)']]);
    g.beginPath();
    g.moveTo(x - w / 2 + 4, r);
    g.lineTo(x + w / 2 - 4, r);
    g.lineTo(x + w / 2 + 18, r + 110);
    g.lineTo(x - w / 2 - 18, r + 110);
    g.closePath();
    g.fill();
    fillPts(g, IRON[0], [[x - w / 2 - 5, r - 22], [x + w / 2 + 5, r - 22], [x + w / 2 + 5, r + 6], [x - w / 2 - 5, r + 6]]);
    g.fillStyle = vgrad(g, r - 20, r + 4, [[0, '#4a2c14'], [1, '#08070a']]);
    g.fillRect(x - w / 2, r - 18, w, 22);
    for (const [y0, y1] of [[r - 22, r - 18], [r + 2, r + 6]]) {
      g.fillStyle = IRON[3];
      g.fillRect(x - w / 2 - 5, y0, w + 10, y1 - y0);
    }
    for (const bx of [x - w / 2 - 2, x + w / 2 + 2]) ell(g, IRON[4], bx, r + 4, 1.4, 1.4);
    // The grate, hung open from its far hinge: bars down at a slant.
    g.save();
    g.translate(x + w / 2, r + 4);
    g.rotate(1.25);
    fillPts(g, IRON[1], [[0, -2], [w, -2], [w, 3], [0, 3]]);
    for (let k = 0; k <= 6; k++) seg(g, IRON[3], 2, [[k * (w / 6), -2], [k * (w / 6), 3]]);
    seg(g, IRON[4], 1, [[0, -2], [w, -2]]);
    g.restore();
  });
};

// ---------- The floors: 2.5D blocks, higher ones further back. Rods' half brick, the lookouts' bank sooted, hers cut stone ----------
// Soot over what's already painted: the brick going black where her stone begins.
function soot(g, x, y, w, h, a) {
  if (a <= 0.01) return;
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(6,7,8,${a.toFixed(3)})`;
  g.fillRect(x, y, w, h);
  g.restore();
}
function stoneFace(g, p, xa, xb, foot) {
  const at = () => p.y;
  ashlar(g, xa, xb, p.y - 12, foot + 6, (p.x0 % 97) + 3, SH, false);
  const r = seeded(p.x0 + 23);
  // Damp in broad soft sheets down the courses, so no row of blocks reads all one tone.
  for (let x = xa + r() * 60; x < xb; x += 70 + r() * 120) glow(g, r() < 0.5 ? '2,3,4' : '70,80,84', x, p.y + 50 + r() * 90, 40 + r() * 50, 0.3, 60);
  // Under each of her candles, wax run over the edge: short drips with a bead at the end, never long points.
  for (const [cx, cy] of CANDLES) {
    if (cy !== p.y || cx < xa + 10 || cx > xb - 10) continue;
    for (let k = 0; k < 3; k++) {
      const x = cx + (k - 1) * 5 + (r() - 0.5) * 3;
      const len = 4 + r() * 9;
      seg(g, 'rgba(214,204,176,.7)', 2.2, [[x, p.y + 6], [x + 0.3, p.y + 6 + len]]);
      ell(g, 'rgba(226,216,190,.8)', x + 0.3, p.y + 6 + len, 1.8, 1.5);
    }
  }
  // Pale at the top where the candles reach, darker going down, black at the water.
  g.fillStyle = vgrad(g, p.y, p.y + 60, [[0, 'rgba(190,200,200,.08)'], [1, 'rgba(190,200,200,0)']]);
  g.fillRect(xa, p.y, xb - xa, 60);
  g.fillStyle = vgrad(g, p.y + 40, Math.min(foot, WATER), [[0, 'rgba(2,3,4,0)'], [1, 'rgba(2,3,4,.8)']]);
  g.fillRect(xa, p.y + 40, xb - xa, foot - p.y - 34);
  g.fillStyle = vgrad(g, WATER - 50, WATER + 4, [[0, 'rgba(14,20,18,0)'], [0.3, 'rgba(14,20,18,.5)'], [1, 'rgba(6,10,10,.85)']]);
  g.fillRect(xa, WATER - 50, xb - xa, foot - WATER + 56);
  trimTop(g, at, xa, xb);
  lip(g, at, xa, xb, 'slate', p.x0, { k: 0.9 });
}
// Her slabs seen from above: grey cut stone in two rows, cracked, wax spots, soot at the back.
function stoneTop(g, p) {
  const a = p.x0;
  const b = p.x1;
  const T = D;
  const r = seeded(a * 7 + b + 11);
  g.save();
  g.beginPath();
  g.rect(a, 0, b - a, T);
  g.clip();
  // Her arena's slab tops: the floor top stays the brightest line, cold grey.
  g.fillStyle = vgrad(g, 0, T, [[0, '#262c2e'], [0.45, '#465052'], [1, '#6d7675']]);
  g.fillRect(a, 0, b - a, T);
  for (let row = 0; row < 2; row++) {
    const y0 = row * (T / 2);
    for (let x = a - r() * 40; x < b; ) {
      const w = 38 + r() * 46;
      const tone = blend([58, 66, 67], [124, 132, 130], 0.2 + r() * 0.45 + row * 0.3);
      const j = () => (r() - 0.5) * 1.6;
      fillPts(g, rgb(tone), [[x + 1.2 + j(), y0 + 1 + j() * 0.4], [x + w - 1.2 + j(), y0 + 1 + j() * 0.4], [x + w - 1.2 + j(), y0 + T / 2 - 1], [x + 1.2 + j(), y0 + T / 2 - 1]]);
      seg(g, rgb(SH.sun, 0.3), 0.8, [[x + 2, y0 + T / 2 - 1.4], [x + w - 2, y0 + T / 2 - 1.4]]);
      if (r() < 0.3) seg(g, rgb(SH.seam, 0.7), 0.8, [[x + w * 0.2, y0 + 2], [x + w * 0.35, y0 + T / 4], [x + w * 0.3, y0 + T / 2 - 2]]);
      x += w;
    }
  }
  for (let i = 0; i < (b - a) / 60; i++) ell(g, 'rgba(232,222,196,.4)', a + r() * (b - a), 2 + r() * 8, 1.4 + r() * 2.4, 0.8);
  for (let x = a + r() * 14; x < b; x += 18 + r() * 30) if (vn(x / 60, 93) > 0.45) ell(g, 'rgba(10,12,14,.32)', x, T / 2 + (r() - 0.5) * 8, 8 + r() * 16, 1.6 + r() * 2);
  g.fillStyle = vgrad(g, 0, 10, [[0, 'rgba(4,5,6,.7)'], [1, 'rgba(4,5,6,0)']]);
  g.fillRect(a, 0, b - a, 10);
  g.fillStyle = vgrad(g, T - 7, T, [[0, 'rgba(220,228,228,0)'], [1, 'rgba(220,228,228,.24)']]);
  g.fillRect(a, T - 7, b - a, 7);
  g.restore();
}
let PIECES = null;
let piecesOf_ = null;
function pieces(road) {
  if (piecesOf_ === road) return PIECES;
  piecesOf_ = road;
  const spots = [...road.checks, ...(road.gates ?? []), ...(road.foes ?? []), ...LAMPS.map(([x, y]) => ({ x, y })), ...CANDLES.map(([x, y]) => ({ x, y }))];
  PIECES = road.platforms
    .filter((pl) => !pl.crumble)
    .map((pl) => {
      const stone = pl.x >= STONE_FROM;
      const ink = stone ? 1 : inkAt(pl.x + pl.w / 2) * 0.48;
      const face = stone ? stoneFace : ink ? (g, p, xa, xb, foot) => (brickFace(g, p, xa, xb, foot), soot(g, xa, p.y - 20, xb - xa, foot - p.y + 30, ink)) : brickFace;
      const paintTop = stone ? stoneTop : ink ? (g, p) => (brickTop(g, p), soot(g, p.x0 - 2, 0, p.w + 4, D, ink * 0.8)) : brickTop;
      const p = { x0: pl.x, x1: pl.x + pl.w, y: pl.y, rp: 0, k: 'walk', w: pl.w, key: 'dk', top: 'mossy', cave: false, float: false, pl, u: 1, brick: !stone, plain: true, face, paintTop, foot: WATER + 90, stone };
      p.busy = (x) => spots.some((c) => c.y === pl.y && Math.abs(x - c.x) < 34);
      return p;
    });
  for (const p of PIECES) {
    p.jl = PIECES.find((q) => q.x1 === p.x0 && q.y === p.y) ?? null;
    p.jr = PIECES.find((q) => q.x0 === p.x1 && q.y === p.y) ?? null;
  }
  return PIECES;
}

// ---------- What the page calls ----------
const sky = () =>
  sprite('dk-sky', [0, 0, 4, 540], (g) => {
    g.fillStyle = vgrad(g, 0, 540, [[0, '#0c0806'], [0.55, '#17110c'], [1, '#211811']]);
    g.fillRect(0, 0, 4, 540);
  });
const skyDark = () =>
  sprite('dk-sky2', [0, 0, 4, 540], (g) => {
    g.fillStyle = vgrad(g, 0, 540, [[0, '#030405'], [0.55, '#07090a'], [1, '#0b0e0f']]);
    g.fillRect(0, 0, 4, 540);
  });
let ahead = 0;
// Her candles' flames, each on its own flicker. Behind the fighters (Dec 5, Adrian: the fire went over the player); the light map's warm
// pools round them keep them bright under it.
function candleFlames(g, vx, l, right, now) {
  onPlane(g, vx, DZ - 5, () => {
    for (const [x, y] of CANDLES) {
      if (x < l - 40 || x > right + 40) continue;
      const n = 2 + Math.floor(h2(x, 1) * 2);
      for (let i = 0; i < n; i++) {
        const cx = x + (i - (n - 1) / 2) * 9 + (h2(x, i + 4) - 0.5) * 4;
        const cy = y + (i % 2) * 1.6 - (10 + h2(x, i + 7) * 20) - 3;
        const f = 0.8 + 0.2 * Math.sin(now / 70 + cx) * Math.sin(now / 23 + i);
        const lean = Math.sin(now / 410 + cx * 0.1) * 0.8;
        glow(g, '255,190,110', cx, cy - 3, 14, 0.4 * f);
        g.fillStyle = '#ffc766';
        g.beginPath();
        g.moveTo(cx - 2.1, cy);
        g.quadraticCurveTo(cx - 2.2, cy - 4 * f, cx + lean, cy - 7.5 * f);
        g.quadraticCurveTo(cx + 2.2, cy - 4 * f, cx + 2.1, cy);
        g.quadraticCurveTo(cx, cy + 1.6, cx - 2.1, cy);
        g.fill();
        ell(g, '#fff4d8', cx + lean * 0.3, cy - 1.8, 0.9, 2 * f);
      }
    }
  });
}
// Behind everyone: the wall, the water, the piers, the vault, the floors, their lamps and candles. seen: the camera's box in the world.
export function drawDrownBack(g, road, seen, now) {
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  Q = g.getTransform().a || 1;
  pieceFrame(g, l, right);
  evict(l, right);
  const ink = inkAt(vx);
  LIVE.length = 0;
  g.drawImage(sky(), l - 20, seen.t - 40, seen.w + 40, seen.h + 80);
  if (ink > 0) {
    g.globalAlpha = ink;
    g.drawImage(skyDark(), l - 20, seen.t - 40, seen.w + 40, seen.h + 80);
    g.globalAlpha = 1;
  }
  const last = Math.ceil(road.end / BWT);
  onPlane(g, vx, WZ, () => {
    const [a, b] = tiles(vx, l, right, WZ, 20);
    for (let i = Math.max(-2, a); i <= Math.min(b, last); i++) put(g, wallTile(i));
  });
  g.save();
  g.translate(0, DROP);
  drawWater(g, l, right, now);
  g.restore();
  for (const x of RIBS) {
    const px = vx + (x - vx) * sOf(RIB_Z);
    if (px + 200 > l && px - 200 < right) onPlane(g, vx, RIB_Z, () => put(g, pierArt(road, x)));
  }
  drawPours(g, road, vx, l, right, now);
  if (l < HEAD[1] + 100) onPlane(g, vx, DZ + 4, () => put(g, headArt(road)));
  onPlane(g, vx, -DZ - 4, () => {
    const [a, b] = tiles(vx, l, right, -DZ - 4, 40);
    for (let i = Math.max(-2, a); i <= Math.min(b, last); i++) put(g, roofTile(road, i));
  });
  if (l < SHAFT.x + 200 && right > SHAFT.x - 200) onPlane(g, vx, -DZ - 4, () => put(g, shaftArt(road)));
  // The floors, higher (further back) first.
  const list = pieces(road);
  const order = list.filter((p) => p.x1 + 160 > l && p.x0 - 160 < right).sort((m, n) => m.y - n.y || m.x0 - n.x0);
  for (const p of order) {
    drawPieceAt(g, vx, p, 0, false, l, right);
    // An iron rail at the back of the drains' walks (not the first: the wall stands there).
    if (!p.stone && p.w > 130 && p.x0 > 0) onPlane(g, vx, DZ - 2, () => put(g, railArt(p)));
  }
  drawBulks(g, road, vx, l, right);
  for (const [x, y] of LAMPS) if (x > l - 60 && x < right + 60) onPlane(g, vx, DZ - 5, () => stamp(g, drainLamp(), x, y));
  for (const [x, y] of CANDLES) if (x > l - 40 && x < right + 40) onPlane(g, vx, DZ - 5, () => stamp(g, candles(x), x, y));
  candleFlames(g, vx, l, right, now);
  for (const p of road.snuff ?? []) if (p.x > l - 60 && p.x < right + 60) snuffPost(g, vx, p.x, p.y);
  // The end: her wall with the Veiled Gate in it, over the floor's back half; the vault stays in front of it.
  const gx = road.goal.x;
  if (right > gx + EW.l - 120) {
    drawEndWall(g, vx, gx, road.goal.y);
    onPlane(g, vx, -DZ - 4, () => {
      const [, b] = tiles(vx, l, right, -DZ - 4, 40);
      for (let i = Math.floor((gx + EW.l - 300) / BWT); i <= Math.min(b, last); i++) put(g, roofTile(road, i));
    });
  }
  drawLife(g, road, vx, l, right, now);
  // One picture just out of sight is baked every few frames, so nothing has to be the frame it comes in.
  if (++ahead % 3 === 0) warm(vx, l, right, road);
}
function warm(vx, l0, r0, road) {
  const was = made;
  const done = (e) => made !== was && (paintNow(e.c), true);
  const l = l0 - 400;
  const right = r0 + 800;
  const last = Math.ceil(road.end / BWT);
  for (const [z, pad, tile] of [[WZ, 20, wallTile], [-DZ - 4, 40, (i) => roofTile(road, i)]]) {
    const [a, b] = tiles(vx, l, right, z, pad);
    for (let i = Math.max(-2, a); i <= Math.min(b, last); i++) if (done(tile(i))) return;
  }
  for (const x of RIBS) if (x > l && x < right && done(pierArt(road, x))) return;
  for (const p of pieces(road)) {
    if (p.x1 + 160 < l || p.x0 - 160 > right) continue;
    if (bakeAhead(p, vx, false, l, right)) return;
  }
}

// ---------- Life (Nov 29, later; Adrian: "add more life, and alot of entertainment ... i dont want it being boring") ----------
// All drawn only, nothing touches you. Rats on the drains' walks that bolt when you come and dive in; fish jumping in the open water;
// bats hung under the vault that drop off and flap away as you pass; junk drifting on the water; outfalls pouring from the piers.
// Shade's half keeps its own quiet (he loves it as it is). Spots, timings and looks mine.
// Open water: the gaps between floors, from the road's own floors.
let GAPS = null;
let gapsOf = null;
function gaps(road) {
  if (gapsOf === road) return GAPS;
  gapsOf = road;
  const fl = road.platforms.filter((p) => !p.side).sort((a, b) => a.x - b.x);
  GAPS = [];
  for (let i = 0; i + 1 < fl.length; i++) {
    const a = fl[i].x + fl[i].w + 30;
    const b = fl[i + 1].x - 30;
    if (b - a > 60 && a < INK[1]) GAPS.push([a, b]);
  }
  return GAPS;
}
// Rats: [x, floor y, which way it faces].
const RATS = [[360, 345, 1], [1240, 345, -1], [2470, 345, 1], [3880, 420, -1], [4060, 420, 1], [4790, 420, -1]];
// Easter egg (Dec 10, Adrian's idea, after GTA VI's): behind the start, four plain pond turtles round an open pizza box and a rat.
// No masks, no weapons, no names: if you know, you know. Adrian, later: real turtles, walking about, not scared; the rat stays and
// stands up on its hind legs as you come near. Paths, looks and numbers mine.
const PIZZA = 132;
const EGG_Y = 345;
const EGG_RAT = 64;
// Each turtle: circling the box (R wide, r deep, P seconds a lap, which way) or pacing (c, A, P).
const TURTLES = [
  { o: 'circle', R: 30, r: 7, P: 26, dir: 1, ph: 0.4 },
  { o: 'circle', R: 44, r: 9, P: 34, dir: -1, ph: 2.6 },
  { o: 'pace', c: 96, A: 13, P: 12, ph: 1, z: 13 },
  { o: 'pace', c: 184, A: 15, P: 14, ph: 4, z: -3 },
];
const SHELL = '#4b3f26';
const SCUTE = '#64563a';
const SKIN = '#6e6c46';
const STRIPE = '#c9b34a';
function turtle(g, x, y, f, w, now) {
  const bob = Math.sin(w * 2) * 0.35;
  const leg = (lx, ph, c) => {
    const lift = Math.max(0, Math.sin(w + ph)) * 1.3;
    const sw = Math.cos(w + ph) * 1.5 * f;
    ell(g, c, x + lx + sw, y - 1.7 - lift, 2.3, 2.4);
    for (const t of [-1, 0, 1]) ell(g, '#2c2a1c', x + lx + sw + f * 1.4 + t * 0.8, y - 0.2 - lift, 0.45, 0.4);
  };
  ell(g, 'rgba(0,0,0,.38)', x, y + 0.6, 12, 1.8);
  leg(f * 4.5, Math.PI, '#4e4c32');
  leg(-f * 7, 0, '#4e4c32');
  fillPts(g, SKIN, [[x - f * 9, y - 3.4], [x - f * 13.5, y - 1.8], [x - f * 9, y - 1.6]]);
  // Neck and head, striped yellow like a slider's.
  g.lineCap = 'round';
  seg(g, SKIN, 3.4, [[x + f * 7, y - 3.8], [x + f * 11.6, y - 5.4 + bob]]);
  seg(g, STRIPE, 0.7, [[x + f * 7.4, y - 3.4], [x + f * 11.4, y - 4.8 + bob]]);
  ell(g, SKIN, x + f * 13.2, y - 5.8 + bob, 3.3, 2.3);
  fillPts(g, SKIN, [[x + f * 15, y - 7], [x + f * 17.2, y - 5.6 + bob], [x + f * 15, y - 4.4 + bob]]);
  seg(g, STRIPE, 0.8, [[x + f * 10.8, y - 6 + bob], [x + f * 13.2, y - 5.2 + bob]]);
  seg(g, '#2c2a1c', 0.6, [[x + f * 13.8, y - 4.6 + bob], [x + f * 16.8, y - 5.4 + bob]]);
  ell(g, '#14100c', x + f * 14.4, y - 6.5 + bob, 0.8, 0.8);
  ell(g, '#efe6cf', x + f * 14.6, y - 6.8 + bob, 0.28, 0.28);
  // Belly plate, near legs, then the domed shell over them.
  ell(g, '#b8a066', x, y - 2.4, 10, 1.6);
  leg(f * 6, 0, SKIN);
  leg(-f * 5.5, Math.PI, SKIN);
  const dome = (rx, ry, cy, lean) => {
    const p = [];
    for (let k = 0; k <= 14; k++) {
      const a = (Math.PI * k) / 14;
      p.push([x + rx * Math.cos(a) + f * lean * Math.sin(a), cy - ry * Math.sin(a)]);
    }
    return p;
  };
  ell(g, '#33291a', x, y - 3, 11, 1.7);
  for (let t = -9; t <= 9; t += 3) seg(g, '#221a10', 0.6, [[x + t, y - 4.3], [x + t, y - 1.6]]);
  fillPts(g, SHELL, dome(10.4, 7.6, y - 3.2, 1.2));
  fillPts(g, SCUTE, dome(7.2, 5.4, y - 3.9, 1));
  // The plates: three down the spine, the side ones fanning to the rim.
  for (const a of [0.45, 1.05, 2.09, 2.69]) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    seg(g, '#2a2114', 0.75, [[x + 7.2 * c + f * s, y - 3.9 - 5.4 * s], [x + 10.4 * c + f * 1.2 * s, y - 3.2 - 7.6 * s]]);
  }
  for (const a of [1.25, 1.89]) seg(g, '#2a2114', 0.75, [[x + 4.2 * Math.cos(a) + f, y - 5.6], [x + 7.2 * Math.cos(a) + f, y - 3.9 - 5.4 * Math.sin(a)]]);
  seg(g, '#2a2114', 0.75, dome(7.2, 5.4, y - 3.9, 1).slice(2, 13));
  seg(g, 'rgba(236,214,160,.28)', 0.9, dome(8.6, 6.6, y - 3.4, 1.1).slice(5, 11));
}
function turtleAt(t, s) {
  if (t.o === 'circle') {
    const a = t.ph + (t.dir * s * Math.PI * 2) / t.P;
    return { x: PIZZA + t.R * Math.cos(a), z: 4 + t.r * Math.sin(a), f: -Math.sin(a) * t.dir < 0 ? -1 : 1, w: a * t.dir * t.R * 0.45 };
  }
  const a = t.ph + (s * Math.PI * 2) / t.P;
  const x = t.c + t.A * Math.sin(a);
  return { x, z: t.z, f: Math.cos(a) < 0 ? -1 : 1, w: x * 0.45 * (Math.cos(a) < 0 ? -1 : 1) };
}
// A rat that rises onto its hind legs (up 0 to 1) and sniffs at you.
function standingRat(g, x, y, f, up, now) {
  const a = up * 1.25;
  const px = x - f * 2;
  const py = y - 2.6;
  const dx = f * Math.cos(a);
  const dy = -Math.sin(a);
  const rot = (k) => Math.atan2(-Math.sin(a * k), f * Math.cos(a * k));
  const oval = (c, cx, cy, rx, ry, r) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, r, 0, TAU);
    g.fill();
  };
  ell(g, 'rgba(0,0,0,.35)', x, y + 0.5, 7 - up * 2, 1.4);
  curve(g, '#4a3a32', 1, x - f * 4, y - 1.6, x - f * 10, y - 0.4, x - f * 16, y - 0.6 + Math.sin(now / 260) * 1.2);
  ell(g, '#2a221c', x - f * 0.6, y - 0.6, 3, 0.9);
  oval('#2e2620', px + dx * 3.6, py + dy * 3.6, 6.6, 3.6, rot(1));
  oval('#4a3e34', px + dx * 4.2 + f * 1.2 * Math.sin(a), py + dy * 4.2 + Math.cos(a) * 0.8, 4.4 * up + 0.01, 2.2, rot(1));
  const sniff = Math.sin(now / 90) * 0.45 * up + Math.sin(now / 160) * 0.5 * (1 - up);
  const hr = rot(0.5);
  const hx = Math.cos(hr);
  const hy = Math.sin(hr);
  const ux = f * hy;
  const uy = -f * hx;
  const H = [px + dx * 9.2 + f * up * 1.2 + hx * sniff, py + dy * 9.2 + hy * sniff];
  oval('#3e342c', H[0], H[1], 3.6, 2.5, hr);
  ell(g, '#5a4a40', H[0] - hx * 1.1 + ux * 2.3, H[1] - hy * 1.1 + uy * 2.3, 1.3, 1.5);
  ell(g, '#c88c84', H[0] + hx * 3.6, H[1] + hy * 3.6, 0.7, 0.6);
  ell(g, '#0c0a08', H[0] + hx * 1.2 + ux * 0.8, H[1] + hy * 1.2 + uy * 0.8, 0.65, 0.65);
  ell(g, '#e8d8c0', H[0] + hx * 1.4 + ux * 1, H[1] + hy * 1.4 + uy * 1, 0.22, 0.22);
  // Front paws: on the ground, or held up at its chest.
  const cx = px + dx * 6.2 + f * 2.2;
  const cy = py + dy * 6.2 + 1.2;
  const fx = x + f * 4.5 + (cx - x - f * 4.5) * up;
  const fy = y - 0.4 + (cy - y + 0.4) * up;
  seg(g, '#2a221c', 1, [[px + dx * 5.4, py + dy * 5.4], [fx, fy]]);
  ell(g, '#c88c84', fx + f * 0.4, fy, 0.9, 0.7);
}
function pizza(g, x, y) {
  ell(g, 'rgba(0,0,0,.35)', x, y + 0.5, 9, 1.4);
  fillPts(g, '#8e6e46', [[x - 8, y - 2.4], [x + 8, y - 2.4], [x + 6.4, y - 15], [x - 6.4, y - 15]]);
  fillPts(g, '#c4a476', [[x - 6.6, y - 3.4], [x + 6.6, y - 3.4], [x + 5.4, y - 13.8], [x - 5.4, y - 13.8]]);
  fillPts(g, '#a4825a', [[x - 8.6, y], [x + 8.6, y], [x + 8, y - 2.6], [x - 8, y - 2.6]]);
  ell(g, '#d89a42', x, y - 3, 6.6, 1.5);
  ell(g, '#e6b85a', x + 0.6, y - 3.2, 5.2, 1);
  for (const [dx, dy] of [[-3.2, 0.1], [0.4, -0.3], [3.4, 0.2], [-1.2, 0.5]]) ell(g, '#a83a26', x + dx, y - 3 + dy, 0.9, 0.4);
  fillPts(g, '#a4825a', [[x + 2, y - 2.6], [x + 6.6, y - 2.6], [x + 5.6, y - 4]]); // one slice gone
}
function drawHideout(g, vx, now) {
  const s = now / 1000;
  const up = ease(clamp01((300 - Math.abs(vx - EGG_RAT)) / 140));
  const all = [
    { z: 4, draw: () => pizza(g, PIZZA, EGG_Y) },
    { z: 4.5, draw: () => standingRat(g, EGG_RAT, EGG_Y, 1, up, now) },
    ...TURTLES.map((t) => {
      const p = turtleAt(t, s);
      return { z: p.z, draw: () => turtle(g, p.x, EGG_Y, p.f, p.w, now) };
    }),
  ];
  // Back to front, so they walk behind and in front of the box.
  for (const it of all.sort((a, b) => b.z - a.z)) onPlane(g, vx, it.z, it.draw);
}
const BATS = [1240, 2330, 3200, 3480, 4020];
const fled = new Map();
const flown = new Map();
function rat(g, x, y, f, run, now) {
  const step = run ? Math.sin(now / 28) : 0;
  const sniff = run ? 0 : Math.sin(now / 160) * 0.6;
  ell(g, 'rgba(0,0,0,.35)', x, y + 0.5, 7, 1.4);
  curve(g, '#4a3a32', 1, x - f * 6, y - 3, x - f * 12, y - 3 + Math.sin(now / 200) * 2, x - f * 17, y - 1 + step);
  ell(g, '#2e2620', x, y - 3.4, 6.4, 3.4);
  ell(g, '#3e342c', x + f * 5.4, y - 3.6 + sniff, 3.4, 2.4);
  ell(g, '#5a4a40', x + f * 4.2, y - 6 + sniff, 1.3, 1.5);
  ell(g, '#e8d8c0', x + f * 7.6, y - 4 + sniff, 0.6, 0.6);
  for (const d of [-3, 3]) seg(g, '#2a221c', 1, [[x + d, y - 1], [x + d + step * f * 1.5, y + 0.4]]);
}
function bat(g, x, y, flap, hang) {
  if (hang) {
    seg(g, '#1a1614', 0.8, [[x, y], [x, y + 3]]);
    fillPts(g, '#161210', [[x - 3.4, y + 3], [x + 3.4, y + 3], [x + 2, y + 12], [x, y + 14], [x - 2, y + 12]]);
    return;
  }
  const w = 7 + 5 * flap;
  fillPts(g, '#120e0c', [[x, y - 1], [x - w, y - 4 * flap], [x - w * 0.6, y + 1], [x - w * 0.3, y + 0.4], [x, y + 3], [x + w * 0.3, y + 0.4], [x + w * 0.6, y + 1], [x + w, y - 4 * flap]]);
  ell(g, '#1c1612', x, y + 1, 2, 2.6);
}
function drawLife(g, road, vx, l, right, now) {
  const cx = vx;
  // Rats bolt from you along the walk, off its end, and in.
  if (l < 260) drawHideout(g, vx, now);
  onPlane(g, vx, DZ - 6, () => {
    for (const [i, [x, y, f0]] of RATS.entries()) {
      if (x < l - 400 || x > right + 400) {
        if (Math.abs(cx - x) > 1400) fled.delete(i);
        continue;
      }
      if (!fled.has(i) && Math.abs(cx - x) < 240) fled.set(i, now);
      const t0 = fled.get(i);
      const pl = road.platforms.find((p) => p.y === y && x >= p.x && x <= p.x + p.w);
      if (t0 === undefined || !pl) {
        rat(g, x, y, f0, false, now);
        continue;
      }
      const dir = x >= cx ? 1 : -1;
      const edge = dir > 0 ? pl.x + pl.w + 4 : pl.x - 4;
      const run = Math.abs(edge - x) / 0.32;
      const e = now - t0;
      if (e < run) rat(g, x + dir * e * 0.32, y, dir, true, now);
      else if (e < run + 420) {
        const u = (e - run) / 420;
        g.save();
        g.translate(edge + dir * u * 30, y + u * (WATER - y) - Math.sin(u * Math.PI) * 18);
        g.rotate(dir * u * 1.4);
        rat(g, 0, 0, dir, true, now);
        g.restore();
      } else if (e < run + 1400) {
        const u = (e - run - 420) / 980;
        g.strokeStyle = `rgba(200,224,212,${(0.5 * (1 - u)).toFixed(3)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(edge + dir * 30, WATER + 1, 3 + u * 22, 1 + u * 4, 0, 0, TAU);
        g.stroke();
      }
    }
  });
  // Bats hung under the vault drop off and flap away up the tunnel as you come.
  onPlane(g, vx, -DZ - 2, () => {
    for (const [i, x] of BATS.entries()) {
      if (x < l - 500 || x > right + 500) {
        if (Math.abs(cx - x) > 1500) flown.delete(i);
        continue;
      }
      const top = drownRoof(road, x) + 2;
      if (!flown.has(i) && Math.abs(cx - x) < 300) flown.set(i, now + h2(i, 3) * 300);
      const t0 = flown.get(i);
      if (t0 === undefined || now < t0) {
        bat(g, x, top, 0, true);
        continue;
      }
      const u = (now - t0) / 2600;
      if (u > 1) continue;
      const dir = i % 2 ? 1 : -1;
      bat(g, x + dir * u * 700 + Math.sin(u * 9) * 14, top + 14 + Math.sin(u * Math.PI) * 60 - u * 40, Math.abs(Math.sin(now / 45 + i)), false);
    }
  });
  // Fish leaping in the open water: two of them on their own clocks.
  const open = gaps(road).filter(([a, b]) => b > l && a < right);
  if (open.length) {
    onPlane(g, vx, -DZ + 2, () => {
      for (const [k, per] of [[0, 2900], [1, 4100]]) {
        const slot = Math.floor(now / per + k * 0.37);
        const e = now - (slot - k * 0.37) * per;
        const [a, b] = open[Math.floor(h2(slot, k) * open.length)];
        const x0 = Math.max(a, l + 40) + h2(slot, k + 4) * Math.max(10, Math.min(b, right - 40) - Math.max(a, l + 40) - 60);
        const dir = h2(slot, k + 8) < 0.5 ? 1 : -1;
        const dur = 760;
        const hgt = 40 + h2(slot, k + 9) * 46;
        if (e < dur) {
          const u = e / dur;
          const x = x0 + dir * u * 60;
          const y = WATER - Math.sin(u * Math.PI) * hgt;
          g.save();
          g.translate(x, y);
          g.rotate(dir * (u - 0.5) * 2.2 + (dir < 0 ? Math.PI : 0));
          ell(g, '#5e6a6e', 0, 0, 8, 2.8);
          ell(g, '#c4d0d2', 1, -0.8, 5, 1);
          fillPts(g, '#4a5458', [[-7, 0], [-12, -4], [-11, 0], [-12, 4]]);
          g.restore();
        }
        for (const [sx, s0] of [[x0, 0], [x0 + dir * 60, dur]]) {
          const v = (e - s0) / 900;
          if (v < 0 || v > 1) continue;
          g.strokeStyle = `rgba(206,228,218,${(0.55 * (1 - v)).toFixed(3)})`;
          g.lineWidth = 1;
          g.beginPath();
          g.ellipse(sx, WATER + 1, 3 + v * 20, 0.8 + v * 3.6, 0, 0, TAU);
          g.stroke();
          if (v < 0.4) for (let d = 0; d < 4; d++) ell(g, 'rgba(220,236,230,.7)', sx + (d - 1.5) * 4 * (1 + v * 3), WATER - Math.sin(v / 0.4 * Math.PI) * (6 + d * 2), 0.9, 0.9);
        }
      }
    });
    // Junk on the water: planks, a bottle, a crate lid, drifting and bobbing.
    onPlane(g, vx, -DZ + 6, () => {
      for (const [a, b] of open) {
        for (let n = 0; n < Math.floor((b - a) / 160) + 1; n++) {
          const k = Math.floor(a / 7) + n;
          const x = a + (b - a) * ((h2(k, 1) + now / 90000 * (0.5 + h2(k, 2))) % 1);
          const y = WATER + 2 + Math.sin(now / 900 + k) * 1.2;
          const rot = Math.sin(now / 1300 + k) * 0.08 + (h2(k, 3) - 0.5) * 0.4;
          g.save();
          g.translate(x, y);
          g.rotate(rot);
          const kind = Math.floor(h2(k, 4) * 3);
          if (kind === 0) {
            fillPts(g, '#4a3420', [[-16, -1.5], [16, -2], [16, 2], [-16, 2]]);
            seg(g, 'rgba(255,236,200,.25)', 0.8, [[-15, -1.4], [15, -1.8]]);
          } else if (kind === 1) {
            ell(g, '#2e4a34', 0, -1, 7, 2.6);
            ell(g, '#7aa486', -2, -2.4, 3, 0.7);
            fillPts(g, '#2e4a34', [[6, -2], [11, -1.6], [11, 0.4], [6, 0.4]]);
          } else {
            fillPts(g, '#5a4028', [[-12, -1], [12, -1], [11, 2], [-11, 2]]);
            for (const d of [-6, 0, 6]) seg(g, 'rgba(30,18,8,.6)', 0.6, [[d, -1], [d, 2]]);
          }
          g.restore();
          ell(g, 'rgba(190,214,206,.25)', x, y + 2, 18, 1.4);
        }
      }
    });
  }
}
// Outfalls (Nov 30, Adrian: the old side-on pipes looked stuck on and unfinished, "blend them, blur them"): a culvert mouth let into
// the pier's own brick, its arch ring, the green stain it has run down the brick, and the water falling out of it as a soft sheet whose
// edges fade into the dark, so it sits in the wall. Foam where it lands.
const POURS = [[1495, 270], [3020, 300], [3460, 250], [4420, 290]];
const PW2 = 22;
const stream = () =>
  sprite('dk-pour3', [0, 0, PW2, 600], (g) => {
    g.fillStyle = hgrad(g, 0, PW2, [[0, 'rgba(96,90,70,.24)'], [0.5, 'rgba(150,142,114,.36)'], [1, 'rgba(96,90,70,.24)']]);
    g.fillRect(0, 0, PW2, 600);
    // Long broken streaks, repeating every 200 down a 600 tall strip, so one drawImage covers any fall at any scroll: no join.
    for (let i = 0; i < 34; i++) {
      const x = 2 + h2(i, 1) * (PW2 - 4);
      for (let y = h2(i, 2) * 60; y < 200; y += 26 + h2(i, y) * 46) {
        g.fillStyle = h2(i, 3) < 0.5 ? 'rgba(206,200,172,.14)' : 'rgba(46,40,28,.16)';
        const w = 0.6 + h2(i, 4) * 1.1;
        const len = 18 + h2(i, y + 1) * 34;
        g.fillRect(x, y, w, len);
        for (const d of [-200, 200, 400]) g.fillRect(x, y + d, w, len);
      }
    }
    // Soft both sides: the fall thins to nothing at its edges.
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hgrad(g, 0, PW2, [[0, 'rgba(0,0,0,0)'], [0.28, 'rgba(0,0,0,.8)'], [0.5, '#000'], [0.72, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, 0, PW2, 600);
    g.globalCompositeOperation = 'source-over';
  });
// The mouth and its stain, baked once per outfall.
const mouthArt = (x, y) =>
  sprite(`dk-mouth${x}`, [-30, -24, 60, WATER - y + 28], (g) => {
    const R = 10;
    // The stain: a wet patch under the sill and a few slime runs of different lengths down the brick, each fading out; never a wedge.
    g.fillStyle = vgrad(g, 6, 40, [[0, 'rgba(18,24,12,.55)'], [1, 'rgba(18,24,12,0)']]);
    g.beginPath();
    g.ellipse(0, 8, R + 6, 30, 0, 0, Math.PI);
    g.fill();
    for (let i = 0; i < 5; i++) {
      const sx = (h2(x, i + 20) - 0.5) * 2 * (R + 4);
      const len = 40 + h2(x, i + 30) * (WATER - y - 50);
      g.fillStyle = vgrad(g, 8, 8 + len, [[0, 'rgba(30,40,18,.45)'], [1, 'rgba(30,40,18,0)']]);
      g.fillRect(sx - 1.5, 8, 2.4 + h2(x, i + 40) * 2.5, len);
    }
    // The dark of the culvert, deeper at its back.
    g.fillStyle = vgrad(g, -R, R, [[0, '#030202'], [1, '#0d0907']]);
    g.beginPath();
    g.arc(0, 0, R, Math.PI, 0);
    g.lineTo(R, 6);
    g.lineTo(-R, 6);
    g.closePath();
    g.fill();
    // The tunnel going back: its far ring, smaller and dimmer, and the wet floor of it catching a little light.
    g.strokeStyle = 'rgba(150,120,90,.16)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 2, R * 0.55, Math.PI, 0);
    g.stroke();
    ell(g, 'rgba(150,160,140,.18)', 0, 4.4, R * 0.6, 1);
    // Its arch ring: seven voussoirs in the coping's stone, a keystone proud at the top, the sill under the water's lip.
    for (let a = 0; a < 7; a++) {
      const a0 = Math.PI + (a / 7) * Math.PI + 0.03;
      const a1 = Math.PI + ((a + 1) / 7) * Math.PI - 0.03;
      const k = a === 3 ? 2 : 0;
      const c = rgb(blend(COPE.dark, COPE.mid, 0.25 + h2(a, x) * 0.45));
      fillPts(g, c, [[Math.cos(a0) * R, Math.sin(a0) * R], [Math.cos(a1) * R, Math.sin(a1) * R], [Math.cos(a1) * (R + 7 + k), Math.sin(a1) * (R + 7 + k)], [Math.cos(a0) * (R + 7 + k), Math.sin(a0) * (R + 7 + k)]]);
      seg(g, 'rgba(255,236,206,.22)', 0.8, [[Math.cos(a0) * (R + 7 + k), Math.sin(a0) * (R + 7 + k)], [Math.cos(a1) * (R + 7 + k), Math.sin(a1) * (R + 7 + k)]]);
    }
    fillPts(g, rgb(blend(COPE.dark, COPE.mid, 0.4)), [[-R - 6, 5], [R + 6, 5], [R + 4, 10], [-R - 4, 10]]);
    seg(g, 'rgba(255,236,206,.2)', 0.8, [[-R - 6, 5.4], [R + 6, 5.4]]);
    // Wet sheen on the sill where the water goes over.
    ell(g, 'rgba(170,176,150,.3)', 0, 5.6, R - 2, 1.2);
    soften(g, 0.5);
  });
function drawPours(g, road, vx, l, right, now) {
  for (const [x, y] of POURS) {
    if (x < l - 100 || x > right + 100 || inkAt(x) > 0.5) continue;
    // On the pier's own plane, so the mouth is in its brick.
    onPlane(g, vx, RIB_Z, () => {
      stamp(g, mouthArt(x, y), x, y);
      const top = y + 5;
      const h = WATER - top;
      const off = (now * 0.24) % 200;
      g.save();
      // Out over the sill, then straight down, widening a little as it falls.
      g.beginPath();
      g.moveTo(x - 9, top);
      g.lineTo(x + 9, top);
      g.quadraticCurveTo(x + 12, top + 10, x + 11, top + 26);
      g.lineTo(x + 12, WATER);
      g.lineTo(x - 12, WATER);
      g.lineTo(x - 11, top + 26);
      g.quadraticCurveTo(x - 12, top + 10, x - 9, top);
      g.closePath();
      g.clip();
      // One image, never tiled (falls are under 400 tall): tiles of a see-through strip always showed a line where they met.
      g.drawImage(stream(), x - PW2 / 2 - 1, top - 200 + off, PW2 + 2, 600);
      g.restore();
      // A soft haze round the whole fall and where it lands, so it reads as water in the air, not a pole.
      glow(g, '160,156,130', x, top + h / 2, 16, 0.12, h / 2);
      for (let k = 0; k < 3; k++) glow(g, '210,206,180', x + Math.sin(now / 120 + k * 2) * 5, WATER - 2, 16 + k * 5, 0.3, 6);
      // Where it hits the canal: a churned patch of foam and a few drops thrown up out of it.
      ell(g, 'rgba(206,214,196,.32)', x, WATER + 1, 14, 2.6);
      ell(g, 'rgba(236,240,226,.4)', x + Math.sin(now / 90) * 2, WATER, 7, 1.6);
      for (let k = 0; k < 4; k++) {
        const u = ((now / 520 + k * 0.25) % 1 + 1) % 1;
        const dx = (k % 2 ? 1 : -1) * (4 + k * 3) * u;
        ell(g, `rgba(220,226,210,${(0.5 * (1 - u)).toFixed(3)})`, x + dx, WATER - 2 - Math.sin(u * Math.PI) * (6 + k * 2), 1.1, 1.1);
      }
      for (let k = 0; k < 2; k++) {
        const u = ((now / 900 + k * 0.5) % 1 + 1) % 1;
        g.strokeStyle = `rgba(206,220,206,${(0.4 * (1 - u)).toFixed(3)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(x, WATER + 1, 8 + u * 26, 1.4 + u * 4, 0, 0, TAU);
        g.stroke();
      }
    });
  }
}

// ---------- The light (the War Room's way) ----------
const LK = 0.25;
const MAP_BOX = [-700, -560, 10700, 1360];
let LM = null;
let lmRoad = null;
function lightMap(road) {
  if (LM && lmRoad === road) return LM;
  lmRoad = road;
  const [bx, by, bw, bh] = MAP_BOX;
  const M = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const A = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  for (const g of [m, a]) {
    g.scale(LK, LK);
    g.translate(-bx, -by);
  }
  const list = pieces(road);
  // Ambient: dim and brown in Rods' drains, darker under the vault and toward the water; cold and near black in Shade's half.
  for (let x = bx; x < bx + bw; x += 16) {
    const k = inkAt(x);
    const top = drownRoof(road, x);
    const at = (y) => clamp01((y - by) / bh);
    const c = (warm, cold) => rgb(blend(warm, cold, k));
    m.fillStyle = vgrad(m, by, by + bh, [
      [0, c([52, 42, 36], [20, 22, 28])],
      [at(top - 30), c([86, 72, 62], [44, 48, 58])],
      [at(top + 120), c([204, 182, 154], [140, 146, 162])],
      [at(370), c([224, 204, 176], [168, 174, 190])],
      [at(WATER + 10), c([118, 102, 86], [72, 78, 90])],
      [1, c([44, 36, 30], [20, 22, 28])],
    ]);
    m.fillRect(x, by, 17, bh);
  }
  m.globalCompositeOperation = 'multiply';
  for (const p of list) {
    for (let x = p.x0 + 14; x < p.x1; x += 34) {
      glow(m, '82,74,70', x, p.y + 42, 46, 0.24, 26);
      glow(m, '62,56,54', x, p.y + 132, 70, 0.42, 80);
    }
    const under = list.filter((o) => o.y > p.y + 30 && o.x0 < p.x1 && o.x1 > p.x0).sort((s, t) => s.y - t.y)[0];
    if (under) glow(m, '60,52,48', (Math.max(p.x0, under.x0) + Math.min(p.x1, under.x1)) / 2, under.y - 2, (Math.min(p.x1, under.x1) - Math.max(p.x0, under.x0)) * 0.6, 0.45, 14);
  }
  m.globalCompositeOperation = 'lighten';
  for (const [x, y] of LAMPS) {
    glow(m, '244,214,170', x, y - 22, 260, 0.76, 220);
    glow(m, '255,238,206', x, y - 58, 112, 0.82, 96);
  }
  // The door's warm light out onto the walk, and the lamp over it.
  glow(m, '240,196,140', DOOR.x, DOOR.y - 40, 200, 0.85, 150);
  const shaft = (g, x, fill, spread) => {
    const top = drownRoof(road, x) - 20;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(x - 30, top);
    g.lineTo(x + 30, top);
    g.lineTo(x + 30 + spread, top + 420);
    g.lineTo(x - 30 + spread * 0.1, top + 420);
    g.fill();
  };
  for (const x of GRATES) {
    shaft(m, x, 'rgba(214,226,240,.82)', 70);
    glow(m, '206,222,236', x + 50, 360, 120, 0.6, 40);
  }
  // Her candles: small warm pools in the cold.
  for (const [x, y] of CANDLES) {
    glow(m, '236,190,140', x, y - 28, 120, 0.8, 90);
    glow(m, '255,222,180', x, y - 20, 46, 0.9, 36);
  }
  for (const x of RIBS) if (x > (INK[0] + INK[1]) / 2 && h2(x, 5) < 0.6) glow(m, '210,170,130', x + 9, 270, 70, 0.6, 60);
  // Enough to see a fighter by on every floor.
  for (const p of list) for (let x = p.x0 + 20; x < p.x1; x += 70) glow(m, p.stone ? '196,200,212' : '212,198,176', x, p.y - 22, 80, p.stone ? 0.7 : 0.5, 48);
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPS) {
    glow(a, '255,158,70', x, y - 36, 220, 0.2, 200);
    glow(a, '255,190,104', x, y - 66, 78, 0.28, 70);
    glow(a, '255,160,80', x, y, 120, 0.16, 12);
  }
  glow(a, '255,150,60', DOOR.x, DOOR.y - 30, 110, 0.22, 80);
  glow(a, '255,170,80', DOOR.x, DOOR.y - 127, 50, 0.3, 40);
  for (const x of GRATES) shaft(a, x, 'rgba(190,214,240,.07)', 70);
  // Each lamp's light falling in a soft cone to the walk under it, the haze in the air catching it.
  for (const [x, y] of LAMPS) {
    a.fillStyle = vgrad(a, y - 70, y, [[0, 'rgba(255,176,96,.16)'], [1, 'rgba(255,176,96,0)']]);
    a.beginPath();
    a.moveTo(x - 8, y - 70);
    a.lineTo(x + 8, y - 70);
    a.lineTo(x + 70, y);
    a.lineTo(x - 70, y);
    a.fill();
  }
  for (const [x, y] of CANDLES) {
    glow(a, '255,150,60', x, y - 24, 90, 0.16, 70);
    glow(a, '255,180,100', x, y - 30, 30, 0.22, 24);
  }
  const softly = (c, px) => {
    const s = canvas(c.width, c.height);
    const g = s.getContext('2d');
    g.filter = `blur(${px}px)`;
    g.drawImage(c, 0, 0);
    return s;
  };
  LM = { M: softly(M, 5), A: softly(A, 6) };
  return LM;
}
let M = null;
// Over everyone: the near water, the light, flames, motes and drips, the dark at the edges.
// Dec 5 (Adrian: roofs on the gates, like Bourbon's, so they don't stand alone): behind each gatehouse a thick wall of the hall's own
// brick (her stone past INK) from the vault to the floor, as Bourbon's rock buttress stands behind his gates; it splays out at its foot,
// its sides carried round the corner, the dark way through it behind the bars. At the floor's back (BULK_Z). Mine.
const BULK_Z = DZ - 5;
const BULK_W = 104;
// Waisted: it sweeps out into the vault above the lintel and splays at its foot, never a plumb line.
const bulkEdge = (y, top, foot, d) => {
  const t = clamp01((y - top) / (foot - top));
  const up = clamp01((foot - 270 - y) / 300);
  return d * (BULK_W + 150 * up ** 1.6 + 26 * clamp01((t - 0.55) / 0.45) ** 2 + (h2(Math.floor(y / 30), d + 7) - 0.5) * 3);
};
const BULK_PAD = 200;
const bulkArt = (q) =>
  baked(`dk-bulk${q.x}`, [q.x - BULK_W - BULK_PAD, q.y - 640, BULK_W * 2 + BULK_PAD * 2, 646], (g) => {
    const top = q.y - 640;
    const foot = q.y + 2;
    const shape = (inset) => {
      g.beginPath();
      for (let y = top; y <= foot; y += 6) g.lineTo(q.x + bulkEdge(y, top, foot, 1) - inset, y);
      for (let y = foot; y >= top; y -= 6) g.lineTo(q.x + bulkEdge(y, top, foot, -1) + inset, y);
      g.closePath();
    };
    byKind(g, [q.x - BULK_W - BULK_PAD, top, BULK_W * 2 + BULK_PAD * 2, 646], (c, k) => {
      const was = g;
      g = c;
      g.save();
      shape(0);
      g.clip();
      if (k) ashlar(g, q.x - BULK_W - BULK_PAD, q.x + BULK_W + BULK_PAD, top, foot, 83, SH, false);
      else brickWall(g, q.x - BULK_W - BULK_PAD, q.x + BULK_W + BULK_PAD, top, foot, 700, { bw: 26, bh: 10, render: 0 });
      // The sides: the face carried round the corner, darker, a lit arris where they meet.
      for (let y = top; y < foot; y += 6)
        for (const d of [-1, 1]) {
          const e = q.x + bulkEdge(y + 3, top, foot, d);
          g.fillStyle = hgrad(g, e, e - d * 40, [[0, 'rgba(3,2,2,.8)'], [0.35, 'rgba(3,2,2,.55)'], [0.4, 'rgba(3,2,2,.3)'], [1, 'rgba(3,2,2,0)']]);
          g.fillRect(Math.min(e, e - d * 40), y, 40, 6.5);
        }
      for (const d of [-1, 1])
        for (let y = top; y < foot; y += 6)
          seg(g, k ? 'rgba(200,210,210,.09)' : 'rgba(255,226,186,.12)', 1, [[q.x + bulkEdge(y, top, foot, d) - d * 15, y], [q.x + bulkEdge(y + 6, top, foot, d) - d * 15, y + 6]]);
      // The way through behind the bars: dark, a little light at its floor.
      g.fillStyle = vgrad(g, q.y - 250, q.y, [[0, 'rgba(2,2,2,.98)'], [0.8, 'rgba(6,7,7,.95)'], [1, 'rgba(22,22,20,.9)']]);
      g.fillRect(q.x - 54, q.y - 250, 108, 252);
      // Up top it goes into the vault's dark.
      g.fillStyle = vgrad(g, top, q.y - 300, [[0, 'rgba(3,2,2,.95)'], [1, 'rgba(3,2,2,0)']]);
      g.fillRect(q.x - BULK_W - BULK_PAD, top, BULK_W * 2 + BULK_PAD * 2, 400);
      g.restore();
      g = was;
    });
  });
function drawBulks(g, road, vx, l, right) {
  const s = sOf(BULK_Z);
  for (const q of HOODS(road)) {
    const a = vx + (q.x - BULK_W - BULK_PAD - vx) * s;
    const b = vx + (q.x + BULK_W + BULK_PAD - vx) * s;
    if (b < l || a > right) continue;
    onPlane(g, vx, BULK_Z, () => {
      g.save();
      g.globalAlpha = 0.5;
      glow(g, '0,0,0', q.x, q.y - 0.5, BULK_W + 30, 0.6, 7);
      g.restore();
      put(g, bulkArt(q));
    });
  }
}
// Dec 5 (Adrian: roofs on the gates, like Bourbon's): the vault where it comes down onto a gate (drownart.js `roofDip`), drawn again
// after the gates so it sits over their heads. Above every fighter: its lowest edge is the lintel's top, out of reach of a jump.
function drawGateHoods(g, road, vx, l, right) {
  const z = -DZ - 4;
  const last = Math.ceil(road.end / BWT);
  for (const q of HOODS(road)) {
    const s = sOf(z);
    const a = vx + (q.x - HOOD_R - vx) * s;
    const b = vx + (q.x + HOOD_R - vx) * s;
    if (b < l || a > right) continue;
    onPlane(g, vx, z, () => {
      g.save();
      g.beginPath();
      g.rect(q.x - HOOD_R, -700, HOOD_R * 2, 1100);
      g.clip();
      for (let i = Math.floor((q.x - HOOD_R) / BWT); i <= Math.min(last, Math.floor((q.x + HOOD_R) / BWT)); i++) put(g, roofTile(road, i));
      g.restore();
    });
  }
}
export function drawDrownOver(g, road, seen, now) {
  const l = seen.l;
  const right = seen.l + seen.w;
  drawGateHoods(g, road, (l + right) / 2, l, right);
  // The near water, its edge broken by the swell, lapping the walls' feet.
  const near = yAt(WATER, -DZ);
  const deep = Math.max(325, yAt(WATER, -DZ) + 330 - near);
  g.save();
  g.beginPath();
  g.moveTo(l - 30, near + deep + 5);
  for (let x = Math.floor(l / 16) * 16 - 32; x <= right + 32; x += 16) g.lineTo(x, near + Math.sin(x / 47 + now / 420) * 2.6 + Math.sin(x / 19 - now / 270) * 1.4);
  g.lineTo(right + 40, near + deep + 5);
  g.closePath();
  g.clip();
  g.drawImage(nearWater(1), l - 20, near - 5, seen.w + 40, deep);
  g.restore();
  for (let n = Math.floor(l / 21); n * 21 < right; n++) {
    const x = n * 21 + h2(n, 71) * 14;
    const k = Math.sin(now / 520 + n * 2.3);
    g.fillStyle = `rgba(196,222,200,${((0.16 + 0.18 * k * h2(n, 72)) * (1 - 0.6 * inkAt(x))).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x + k * 3, near + Math.sin(x / 47 + now / 420) * 2.6, Math.max(0.5, 4 + 4 * k), 0.9, 0, 0, TAU);
    g.fill();
  }

  // The light: the baked map for what the camera shows, multiplied over everything, the lamps' and candles' warmth added.
  const w = Math.ceil(seen.w * LK) + 2;
  const h = Math.ceil(seen.h * LK) + 2;
  if (!M || M.width !== w || M.height !== h) M = canvas(w, h);
  const m = M.getContext('2d');
  const L = lightMap(road);
  const [bx, by] = MAP_BOX;
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-over';
  m.fillStyle = '#14100e';
  m.fillRect(0, 0, w, h);
  m.drawImage(L.M, (l - bx) * LK, (seen.t - by) * LK, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(M, 0, 0, w, h, l, seen.t, w / LK, h / LK);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(L.A, (l - bx) * LK, (seen.t - by) * LK, w, h, l, seen.t, w / LK, h / LK);
  // The lamps' flames flicker, their light broken on the water under them.
  for (const [x, y] of LAMPS) {
    if (x < l - 80 || x > right + 80) continue;
    const k = 0.75 + 0.25 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y);
    glow(g, '255,170,80', x, y - 64, 34, 0.24 * k);
    glow(g, '255,150,60', x, near + 26, 26, 0.12 * k, 40);
    for (let i = 0; i < 10; i++) {
      const dy = 4 + h2(i, x) * 70;
      const sway = (h2(i, x + 1) - 0.5) * (10 + dy * 0.5) + Math.sin(now / 380 + i * 1.7) * 4;
      const fw = 1.5 + (2.5 + Math.sin(now / 260 + i * 2.9)) * h2(i, x + 2) * 2;
      g.fillStyle = `rgba(255,176,90,${(0.3 * k * (1 - dy / 90)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x + sway, near + dy, Math.max(0.5, fw), 0.9, 0, 0, TAU);
      g.fill();
    }
  }
  // What the baked map can't know: the raft's lantern where it is now, gate lamps lit by their plates, a fuse, a blast.
  for (const [x, y, r, c, a] of LIVE) {
    if (x + r < l || x - r > right) continue;
    const k = 0.85 + 0.15 * Math.sin(now / 70 + x) * Math.sin(now / 23 + y);
    glow(g, c, x, y, r, a * 0.45 * k);
    glow(g, c, x, y, r * 0.35, a * 0.5 * k);
  }
  for (let i = FLASHES.length - 1; i >= 0; i--) {
    const f = FLASHES[i];
    const e = now - f.at;
    if (e > 3200) {
      FLASHES.splice(i, 1);
      continue;
    }
    // The flash lights the whole tunnel, then the fire in the planks burns down.
    const hit = Math.max(0, 1 - e / 260);
    const burn = Math.max(0, 1 - e / 3200) * (0.8 + 0.2 * Math.sin(now / 40));
    glow(g, '255,236,200', f.x, f.y, 700, hit * 0.9);
    glow(g, '255,150,60', f.x, f.y + 40, 260, 0.6 * burn);
    glow(g, '255,190,110', f.x, f.y + 60, 90, 0.5 * burn);
  }
  g.globalCompositeOperation = 'source-over';
  const vx = (l + right) / 2;
  // Moths round the drains' lamps.
  for (const [x, y] of LAMPS) {
    if (x < l - 80 || x > right + 80) continue;
    onPlane(g, vx, DZ - 5, () => {
      for (let i = 0; i < 4; i++) {
        const a = now / (380 + i * 90) + i * 1.9;
        const mx = x + Math.cos(a) * (10 + i * 4) + Math.sin(now / 170 + i) * 2;
        const my = y - 66 + Math.sin(a * 1.3) * (6 + i * 2);
        const flap = Math.abs(Math.sin(now / 26 + i * 3));
        ell(g, 'rgba(236,222,190,.85)', mx, my, 0.6 + flap * 1.6, 0.9);
      }
    });
  }
  // Motes in the grates' light, drips off the vault, mist on the water.
  g.globalCompositeOperation = 'lighter';
  for (const gx of GRATES) {
    if (gx < l - 160 || gx > right + 160) continue;
    const top = drownRoof(road, gx);
    for (let i = 0; i < 22; i++) {
      const u = ((now / (8000 + i * 340) + h2(i, gx)) % 1 + 1) % 1;
      const x = gx + (h2(i, 2) - 0.5) * 60 * (0.5 + u) + u * 44 + Math.sin(now / 1200 + i) * 5;
      g.fillStyle = `rgba(220,232,246,${(0.45 * Math.sin(u * Math.PI)).toFixed(3)})`;
      g.fillRect(x, top + u * 320, 1.4, 1.4);
    }
  }
  g.globalCompositeOperation = 'source-over';
  for (let n = Math.floor(l / 290); n * 290 < right; n++) {
    const per = 1500 + h2(n, 4) * 1700;
    const u = ((now + h2(n, 5) * per) % per) / per;
    const x = n * 290 + h2(n, 6) * 260;
    if (u < 0.62) {
      g.fillStyle = 'rgba(196,214,206,.5)';
      g.fillRect(x, mix(drownRoof(road, x), WATER, (u / 0.62) ** 2), 1.2, 4);
    } else {
      const r = (u - 0.62) / 0.38;
      g.strokeStyle = `rgba(196,220,206,${(0.36 * (1 - r)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, WATER + 1, 2 + r * 14, 0.6 + r * 2.6, 0, 0, TAU);
      g.stroke();
    }
  }
  for (let n = Math.floor((l - 200) / 170); n * 170 < right + 200; n++) {
    const x = n * 170 + Math.sin(now / 2600 + n * 1.7) * 40;
    glow(g, inkAt(x) > 0.5 ? '120,126,132' : '150,146,128', x, WATER + 3, 130, 0.08 + 0.04 * Math.sin(now / 1900 + n), 13);
  }
  // The corners down.
  g.drawImage(vignette(), l - 4, seen.t - 4, seen.w + 8, seen.h + 8);
}
let VIG = null;
function vignette() {
  if (VIG) return VIG;
  VIG = canvas(240, 135);
  const g = VIG.getContext('2d');
  const f = g.createRadialGradient(120, 64, 40, 120, 64, 156);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.7, 'rgba(0,0,0,.18)');
  f.addColorStop(1, 'rgba(0,0,0,.62)');
  g.fillStyle = f;
  g.fillRect(0, 0, 240, 135);
  return VIG;
}
