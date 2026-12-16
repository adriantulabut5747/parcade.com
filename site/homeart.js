// Area 16, Mechanic Cave: William's secret factory under the mountain (Nov 29, Adrian's drawing). Three storeys you walk in a
// switchback, his garden cavern through the middle with a bridge over it, every room one he really uses. Built like Areas 11-14: the
// rooms' back walls at the floors' back edge, the floors as mossart.js blocks, props at the back of their floor, his machines and cameras
// live, then the War Room's light (a baked map multiplied over the world and everyone in it, his lamps added). Layout homemap.js, rules
// homerun.js. Every shape, colour and spot mine, unseen by Adrian.
import { sprite, stamp } from './heroes.js';
import { PHONE, TAU, canvas, cueKey, glow, hgrad, seeded, vgrad } from './paint.js';
import { DZ, drawTop, onPlane, pr, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { drawPieceAt, h2, lip, pieceFrame, vn } from './mossart.js';
import { brickFace, brickTop, brickWall } from './sunkart.js';
import * as HM from './homemap.js';
import { cycle, moverAt, shutAt, steaming } from './homerun.js';
import { lineItems } from './homemap.js';
import { footShadow, lampBeam } from './hotel.js';
import * as GD from './garden.js';
import * as FL from './homefall.js';
import * as SV from './servers.js';
import * as FO from './foundry.js';
import * as MS from './machineshop.js';
import { CAR, carRopes, carShaft, drawCar } from './worklift.js';
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

const { rgb, blend, ell, seg, fillPts, curve } = J;
const { L1, L2, L3, LAWN } = HM;
const D = 2 * DZ;
const ROOF = L3 - 260;
// The top of everything baked behind his storeys.
const TOP = ROOF - 280;
// The underside of the storey over a point, where his cameras, shaft and pot rail hang from.
const ceilOver = (y) => (y > L2 ? L2 + HM.DECK : y > L3 ? L3 + HM.DECK : ROOF);
const WALL_Z = DZ + 2;
const PROP_Z = DZ - 5;
// Ground floors' foundations go down past the lowest the camera looks (client.js roadCam's `low`).
const FOOT = 700;
// Where his factory starts: Shade's cave left of it, fading into his rock.
const FROM = 1420;

// ---------- Colours (quiet: steel, brass, his warm wood, the forge's orange) ----------
const ST = [[14, 15, 18], [28, 30, 35], [46, 49, 55], [72, 76, 82], [118, 122, 128]];
const BR = [[66, 46, 18], [116, 84, 34], [168, 128, 60], [214, 176, 100]];
const CO = [[38, 36, 34], [60, 57, 53], [86, 82, 76], [120, 114, 104], [160, 152, 138]];
const WD = [[40, 25, 15], [70, 44, 26], [104, 68, 38], [142, 98, 58]];
const ROCK = [[12, 11, 10], [24, 21, 18], [38, 34, 29], [58, 52, 44]];
const RED = [118, 34, 26];

// ---------- A cache of big pictures, keyed on their sharpness (drownway.js's) ----------
const CACHE = new Map();
let Q = 1;
const sharp = (k = 1) => Math.max(0.5, Math.round(Math.min(1.75, Q * k) * 4) / 4);
function baked(key, box, paint, q = sharp()) {
  let e = CACHE.get(key);
  if (!(e?.q >= q)) {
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
  for (const [k, e] of CACHE) if (e.box[0] > r + 1800 || e.box[0] + e.box[2] < l - 1800) CACHE.delete(k);
}

// ---------- The rooms (x0..x1 on floor y, ceiling at top) ----------
const ROOMS = [
  { x0: 1500, x1: 2020, y: L1, top: L2, k: 'rock' },
  { x0: 2020, x1: 2860, y: L1, top: L2, k: 'garage' },
  { x0: 2860, x1: 3600, y: L1, top: L2, k: 'store' },
  { x0: 4700, x1: 5650, y: L1, top: L2, k: 'forge' },
  { x0: 5650, x1: 6600, y: L1, top: L2, k: 'shop' },
  { x0: 6600, x1: 7000, y: L1, top: L3, k: 'stair' },
  { x0: 5650, x1: 6600, y: L2, top: L3, k: 'pattern' },
  { x0: 4700, x1: 5650, y: L2, top: L3, k: 'loft' },
  { x0: 2750, x1: 3600, y: L2, top: L3, k: 'range' },
  // Nov 30 (Adrian): the stairs where the beam hall was, the beam hall over the range, the balcony wing over his rooms.
  { x0: 2345, x1: 2750, y: L2, top: ROOF, k: 'stair' },
  { x0: 2750, x1: 3600, y: L3, top: ROOF, k: 'lab' },
  { x0: 4700, x1: 5650, y: L3, top: ROOF, k: 'watch' },
  { x0: 5650, x1: 6600, y: L3, top: ROOF, k: 'lock' },
];
// The vent stack he breathes through, up all three storeys from the forge's hood to the roof (Nov 30, realism).
const STACK = 5585;
// His lamps: [x, y, colour, strength]. The pendants hang a little under each ceiling.
const LAMPS = [
  [1760, L1 - 220, 'warm', 0.7], [2200, L1 - 220, 'cold', 0.9], [2620, L1 - 220, 'cold', 0.9], [3050, L1 - 220, 'warm', 0.8], [3420, L1 - 220, 'warm', 0.8],
  [4950, L1 - 220, 'warm', 0.6], [5380, L1 - 220, 'warm', 0.6], [5900, L1 - 220, 'warm', 1.4], [6380, L1 - 220, 'warm', 1.4], [6632, L2 - 170, 'warm', 0.7],
  [5880, L2 - 220, 'warm', 1], [6330, L2 - 220, 'warm', 0.9], [4930, L2 - 220, 'warm', 0.8], [5420, L2 - 220, 'warm', 0.6],
  // Dec 5: the control room's two, warm (it's the works, not an office) and up under its ceiling, clear of the tube cabinet.
  [2960, L2 - 252, 'warm', 0.8], [3370, L2 - 252, 'warm', 0.8], [2560, L3 - 120, 'warm', 0.6],
  [2950, ROOF + 70, 'cold', 1], [3400, ROOF + 70, 'cold', 0.9],
  [4880, ROOF + 70, 'warm', 0.9], [5420, ROOF + 70, 'cold', 0.8], [5880, ROOF + 70, 'bare', 1], [6330, ROOF + 70, 'bare', 1],
];
// The garden's lamp: his pole by the cistern (Dec 1, the kitchen garden: his string of bulbs does the rest, garden.js BULBS), and
// where the faint daylight comes down from a crack far up in the cavern's roof.
const POSTS = [4040];
const CRACK = { x: 3980, y: ROOF - 110, to: 4180 };
const FURNACE = 5010;
// Water through his rock (Nov 30, realism): where drops fall into the gutters, [x, where they leave the rock].
const DRIPS = [[1560, L2 + 40], [1690, L2 + 40], [1930, L2 + 40], [3660, L3 + 40], [3880, L3 - 80], [4140, L3 + 10], [4560, L3 - 40]];
// The sump pump runs this often, this long (steps), and the pipe it fills climbs to the tank.
const PUMP_EVERY = 620;
const PUMP_ON = 110;
const PIPE_X = 4364;
const PIPE_WALL = 4650;
const PIPE_TOP = L3 - 130;
// It lies along the gutter at the foot, where the ferns cover it, and only climbs at the far wall.
const PIPE_RUN = [[4057, LAWN - 60, 4057, LAWN - 9], [PIPE_WALL, LAWN - 9, PIPE_WALL, PIPE_TOP], [PIPE_WALL, PIPE_TOP, PIPE_X, PIPE_TOP], [PIPE_X, PIPE_TOP, PIPE_X, L3 + 14], [PIPE_X, L3 + 14, 4352, L3 + 14]];
// Dec 1 (Adrian picked the kitchen garden): his fig, and a pear trained flat on a rebar frame.
const TREES = [{ x: 3770, h: 250, k: 'fig' }, { x: 4525, h: 200, k: 'espalier' }];

// ---------- Small painters ----------
// A mass of rock: a rounded outline that wanders, its lit side a little paler, its foot darker.
// Nov 30 (/rate: "lumpy blobs"): its outline wanders on two waves, not a jittered polygon; a lit rim along its top-left, a dark
// rim under it, a crack or two, so each reads as a rounded stone face.
function mass(g, x, y, w, h, c, r, lit = 0.12) {
  const pts = [];
  const p1 = r() * TAU;
  const p2 = r() * TAU;
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * TAU;
    const j = 0.86 + 0.09 * Math.sin(a * 2 + p1) + 0.05 * Math.sin(a * 5 + p2);
    pts.push([x + Math.cos(a) * w * 0.5 * j, y + Math.sin(a) * h * 0.5 * j]);
  }
  const path = () => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  g.fillStyle = vgrad(g, y - h / 2, y + h / 2, [[0, rgb(blend(c, [255, 240, 210], lit))], [0.5, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.35))]]);
  path();
  g.fill();
  g.save();
  path();
  g.clip();
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, rgb(blend(c, [255, 240, 210], lit * 0.8), 0.5)], [0.35, rgb(c, 0)], [0.75, rgb(c, 0)], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x - w / 2, y - h / 2, w, h);
  g.strokeStyle = rgb(blend(c, [0, 0, 0], 0.5), 0.6);
  g.lineWidth = 1.2;
  for (let k = 0; k < 2; k++) {
    const cx = x + (r() - 0.5) * w * 0.5;
    const cy = y + (r() - 0.5) * h * 0.4;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + (r() - 0.5) * w * 0.3, cy + r() * h * 0.25);
    g.lineTo(cx + (r() - 0.5) * w * 0.4, cy + h * 0.3);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = rgb(blend(c, [255, 240, 210], lit * 1.6), 0.45);
  g.lineWidth = 1.4;
  g.beginPath();
  pts.slice(14, 25).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.stroke();
}
function rivets(g, x0, x1, y, step = 12, c = 'rgba(200,190,170,.22)') {
  for (let x = x0 + step / 2; x < x1; x += step) {
    ell(g, 'rgba(0,0,0,.4)', x + 0.6, y + 0.8, 1.4, 1.2);
    ell(g, c, x, y, 1.2, 1);
  }
}
// Riveted plate in panels, each its own tone, a soft seam between, lighter at the top where the lamps reach.
function plates(g, x0, x1, y0, y1, P, seed, pw = 110) {
  const r = seeded(seed);
  g.fillStyle = rgb(P[1]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let x = x0 - r() * pw; x < x1; ) {
    const w = pw * (0.8 + r() * 0.5);
    g.fillStyle = rgb(blend(P[1], P[2], 0.15 + r() * 0.45));
    g.fillRect(x + 1.5, y0, w - 3, y1 - y0);
    seg(g, rgb(P[0], 0.6), 1.2, [[x, y0], [x, y1]]);
    seg(g, rgb(P[3], 0.25), 0.8, [[x + 1.6, y0], [x + 1.6, y1]]);
    rivets(g, x + 4, x + w - 4, y0 + 6, 14);
    x += w;
  }
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(255,236,200,.06)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.32)']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
// An H-column bolted to the wall, a brass cap where it meets the girder.
function column(g, x, y0, y1) {
  g.fillStyle = hgrad(g, x - 9, x + 9, [[0, rgb(ST[0])], [0.35, rgb(ST[3])], [0.6, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x - 9, y0, 18, y1 - y0);
  seg(g, rgb(ST[4], 0.3), 1, [[x - 3, y0], [x - 3, y1]]);
  g.fillStyle = rgb(BR[2]);
  g.fillRect(x - 11, y0 + 2, 22, 4);
  g.fillStyle = rgb(BR[1]);
  g.fillRect(x - 11, y1 - 6, 22, 5);
}
// The girder under a ceiling: an I-beam's web and flange, rivets along it.
function girder(g, x0, x1, y) {
  g.fillStyle = vgrad(g, y, y + 16, [[0, rgb(ST[3])], [0.2, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x0, y, x1 - x0, 16);
  seg(g, rgb(ST[4], 0.35), 1, [[x0, y + 1.5], [x1, y + 1.5]]);
  rivets(g, x0, x1, y + 9, 16);
}
// A pipe run along a wall: body, the lit top, its brackets and now and then a valve wheel.
function pipe(g, x0, x1, y, rad, col, seed) {
  const r = seeded(seed);
  g.fillStyle = vgrad(g, y - rad, y + rad, [[0, rgb(blend(col, [255, 240, 210], 0.35))], [0.4, rgb(col)], [1, rgb(blend(col, [0, 0, 0], 0.6))]]);
  g.fillRect(x0, y - rad, x1 - x0, rad * 2);
  for (let x = x0 + 40 + r() * 60; x < x1; x += 120 + r() * 80) {
    g.fillStyle = rgb(ST[0]);
    g.fillRect(x - 3, y - rad - 2, 6, rad * 2 + 10);
    if (r() < 0.35) {
      g.strokeStyle = rgb(RED);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x + 20, y - rad - 7, 6, 0, TAU);
      g.stroke();
      seg(g, rgb(RED), 1.4, [[x + 14, y - rad - 7], [x + 26, y - rad - 7]]);
    }
  }
}
// His camera cables: black runs sagging between clips, heading to his watch room.
function cables(g, x0, x1, y, n, seed) {
  const r = seeded(seed);
  for (let k = 0; k < n; k++) {
    const yy = y + k * 3;
    g.strokeStyle = k % 2 ? '#0b0b0c' : '#141416';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x0, yy);
    for (let x = x0; x < x1; x += 70) g.quadraticCurveTo(x + 35, yy + 4 + r() * 3, Math.min(x1, x + 70), yy);
    g.stroke();
  }
  for (let x = x0 + 35; x < x1; x += 140) {
    g.fillStyle = rgb(BR[1]);
    g.fillRect(x - 2, y - 2, 4, n * 3 + 3);
  }
}
// A lamp's own light on the wall behind it: a soft warm or cold fan.
function wallWash(g, x, y, k, a = 1) {
  const c = k === 'cold' ? '196,214,230' : k === 'red' ? '220,90,60' : '255,214,160';
  glow(g, c, x, y + 30, 130, 0.16 * a, 110);
  glow(g, c, x, y + 4, 40, 0.3 * a, 22);
}
// One thing on a parts-store shelf standing on y, from bx with `room` left before the post (Dec 1): a taped card box (some with a
// smaller one on it, some with his label), a run of steel parts bins, a slatted crate, a drawer cabinet, a cable reel, tins, a long
// box on its side. Never wider than the room left, never taller than the shelf; returns the width used, 0 when nothing fits.
function storeItem(g, bx, y, room, r) {
  if (room < 12) return 0;
  const shade = (c, x0, x1, y0, y1) => {
    g.fillStyle = vgrad(g, y0, y1, [[0, rgb(blend(c, [255, 236, 200], 0.16))], [0.25, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.45))]]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(x1 - 2, y0, 2, y1 - y0);
  };
  const card = (x0, w, h, base) => {
    const c = blend([96, 70, 42], [124, 92, 56], r());
    shade(c, x0, x0 + w, base - h, base);
    seg(g, rgb(blend(c, [0, 0, 0], 0.4)), 1, [[x0 + 1, base - h + 3], [x0 + w - 1, base - h + 3]]);
    g.fillStyle = rgb(blend(c, [230, 210, 170], 0.22));
    g.fillRect(x0 + w / 2 - 2.5, base - h, 5, Math.min(h, 7));
    if (r() < 0.55) {
      g.fillStyle = 'rgba(226,216,186,.8)';
      const lx = x0 + 3 + r() * Math.max(0, w - 15);
      g.fillRect(lx, base - h * 0.55, 10, 6);
      g.fillStyle = 'rgba(40,30,20,.6)';
      g.fillRect(lx + 2, base - h * 0.55 + 1.6, 6, 0.9);
      g.fillRect(lx + 2, base - h * 0.55 + 3.4, 4, 0.9);
    }
  };
  const pick = r();
  if (pick < 0.3 || room < 18) {
    const w = Math.min(room, 18 + r() * 16);
    const h = 16 + r() * 14;
    card(bx, w, h, y);
    if (h < 28 && r() < 0.45) card(bx + 2 + r() * 3, w * (0.55 + r() * 0.3), 8 + r() * (30 - h), y - h);
    return w;
  }
  if (pick < 0.5) {
    // His steel parts bins in a run, one colour, hopper fronts, a tag on each, the bits showing over the lip.
    const c = [[58, 64, 58], [86, 44, 32], [46, 52, 62], [70, 66, 48]][Math.floor(r() * 4)];
    const n = Math.max(1, Math.min(2 + Math.floor(r() * 3), Math.floor(room / 20)));
    const h = 13 + r() * 5;
    for (let k = 0; k < n; k++) {
      const x0 = bx + k * 20;
      ell(g, rgb(blend(c, [200, 190, 160], 0.25)), x0 + 9, y - h - 1, 6, 2.2);
      for (let d = 0; d < 3; d++) ell(g, rgb(blend([150, 140, 110], [90, 80, 60], r())), x0 + 5 + d * 4, y - h - 1.5 - r() * 1.5, 1.6, 1.2);
      g.fillStyle = vgrad(g, y - h, y, [[0, rgb(blend(c, [255, 240, 210], 0.2))], [1, rgb(blend(c, [0, 0, 0], 0.5))]]);
      fillPts(g, g.fillStyle, [[x0, y - h + 3], [x0 + 18, y - h], [x0 + 18, y], [x0, y]]);
      seg(g, rgb(blend(c, [255, 240, 210], 0.35)), 1, [[x0, y - h + 3], [x0 + 18, y - h]]);
      g.fillStyle = 'rgba(226,216,186,.75)';
      g.fillRect(x0 + 5, y - h * 0.5, 8, 4);
    }
    return n * 20 - 2;
  }
  if (pick < 0.62 && room >= 30) {
    // A slatted crate.
    const w = Math.min(room, 30 + r() * 8);
    const h = 22 + r() * 8;
    const c = blend([92, 66, 38], [70, 50, 30], r());
    g.fillStyle = '#0c0a08';
    g.fillRect(bx, y - h, w, h);
    for (let sy = y - h; sy < y - 3; sy += 7) shade(c, bx + 3, bx + w - 3, sy + 0.5, sy + 5.5);
    for (const px of [bx, bx + w - 4]) shade(blend(c, [0, 0, 0], 0.2), px, px + 4, y - h, y);
    seg(g, rgb(blend(c, [0, 0, 0], 0.3)), 2, [[bx + 4, y - 3], [bx + w - 4, y - h + 3]]);
    return w;
  }
  if (pick < 0.72 && room >= 28) {
    // A small drawer cabinet of his: steel, four drawers, brass pulls, a card in each.
    const w = 28;
    const h = 30 + r() * 8;
    shade([52, 56, 60], bx, bx + w, y - h, y);
    for (let k = 0; k < 4; k++) {
      const dy = y - h + 3 + k * ((h - 5) / 4);
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(bx + 2, dy + (h - 5) / 4 - 1.2, w - 4, 1.2);
      g.fillStyle = 'rgba(226,216,186,.6)';
      g.fillRect(bx + 5, dy + 2, 7, 3);
      seg(g, rgb(BR[3]), 1.6, [[bx + 16, dy + 3.5], [bx + 23, dy + 3.5]]);
    }
    return w;
  }
  if (pick < 0.8 && room >= 24) {
    // A reel of cable.
    const cx = bx + 12;
    const cy = y - 12;
    ell(g, '#0d0d0e', cx, cy, 12, 12);
    for (let k = 0; k < 4; k++) ell(g, k % 2 ? '#5a3418' : '#7a4a22', cx, cy, 10 - k * 1.6, 10 - k * 1.6);
    ell(g, rgb(ST[2]), cx, cy, 3.4, 3.4);
    ell(g, '#08090a', cx, cy, 1.4, 1.4);
    curve(g, 'rgba(255,200,140,.25)', 1, cx - 8, cy - 4, cx - 5, cy - 9, cx, cy - 10);
    return 24;
  }
  if (pick < 0.9 && room >= 20) {
    // Tins, a few, not alike.
    const n = Math.min(2 + Math.floor(r() * 3), Math.floor(room / 10));
    for (let k = 0; k < n; k++) {
      const x0 = bx + k * 10;
      const h = 9 + r() * 7;
      const c = r() < 0.5 ? blend(BR[1], BR[2], r()) : blend([60, 70, 66], [90, 40, 30], r());
      g.fillStyle = hgrad(g, x0, x0 + 9, [[0, rgb(blend(c, [0, 0, 0], 0.4))], [0.35, rgb(blend(c, [255, 240, 210], 0.25))], [1, rgb(blend(c, [0, 0, 0], 0.55))]]);
      g.fillRect(x0, y - h, 9, h);
      ell(g, rgb(blend(c, [255, 240, 210], 0.3)), x0 + 4.5, y - h, 4.5, 1.4);
      g.fillStyle = 'rgba(226,216,186,.55)';
      g.fillRect(x0 + 1, y - h * 0.6, 7, 3);
    }
    return n * 10 - 1;
  }
  // A long box on its side.
  const w = Math.min(room, 36 + r() * 16);
  card(bx, w, 10 + r() * 4, y);
  return w;
}
// A shelf of his things: boards on brackets, jars, tins, boxes and books, nothing in a row.
function shelf(g, x0, x1, y, seed) {
  const r = seeded(seed);
  g.fillStyle = rgb(WD[2]);
  g.fillRect(x0, y, x1 - x0, 2.5);
  g.fillStyle = rgb(WD[0]);
  g.fillRect(x0, y + 2.5, x1 - x0, 1.2);
  for (const x of [x0 + 10, x1 - 14]) fillPts(g, rgb(ST[1]), [[x, y + 3.7], [x + 3, y + 3.7], [x + 3, y + 11]]);
  // Dec 1: jars and tins at your size (you stand about 52).
  for (let x = x0 + 3; x < x1 - 8; ) {
    const k = r();
    const w = 3 + r() * 4;
    const h = 4 + r() * 6;
    if (k < 0.3) {
      fillPts(g, 'rgba(150,170,160,.45)', [[x, y], [x + w, y], [x + w, y - h], [x, y - h]]);
      g.fillStyle = rgb(BR[1]);
      g.fillRect(x, y - h - 1.2, w, 1.6);
    } else if (k < 0.55) {
      for (let b = 0; b < 3; b++) {
        g.fillStyle = rgb([[78, 40, 26], [40, 52, 40], [70, 54, 26]][b]);
        g.fillRect(x + b * 2.6, y - h - 2, 2.3, h + 2);
      }
      x += 8 - w;
    } else if (k < 0.8) {
      g.fillStyle = rgb(blend(ST[2], BR[1], r()));
      g.fillRect(x, y - h * 0.7, w, h * 0.7);
      seg(g, 'rgba(255,240,210,.18)', 0.6, [[x, y - h * 0.7], [x + w, y - h * 0.7]]);
    } else x += 2;
    x += w + 1.5 + r() * 4;
  }
}
// Dec 5 (Adrian: no reason for a kitchen; his pick, a pattern shop): the wooden patterns the forge's moulds are rammed round. Pale
// shellacked pine, core prints painted black, the way pattern makers mark them. One standing on (x, y), about `s` tall.
const PINE = [[120, 84, 46], [172, 128, 76], [206, 166, 108], [232, 204, 150]];
function patternPiece(g, x, y, k, s) {
  const pine = (y0, y1) => vgrad(g, y0, y1, [[0, rgb(PINE[3])], [0.35, rgb(PINE[2])], [1, rgb(PINE[1])]]);
  const rad = s / 2;
  if (k === 'gear' || k === 'fly') {
    // A wheel stood on edge, face on: rim, teeth or spokes, the hub and its black core print.
    const cx = x + rad;
    const cy = y - rad;
    g.fillStyle = pine(y - s, y);
    g.beginPath();
    g.arc(cx, cy, rad, 0, TAU);
    g.fill();
    if (k === 'gear') for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ell(g, rgb(PINE[1]), cx + Math.cos(a) * rad * 0.92, cy + Math.sin(a) * rad * 0.92, 0.9, 0.9);
    } else {
      g.fillStyle = rgb(PINE[0], 0.85);
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.arc(cx, cy, rad * 0.74, (i / 4) * TAU + 0.28, ((i + 1) / 4) * TAU - 0.28);
        g.arc(cx, cy, rad * 0.32, ((i + 1) / 4) * TAU - 0.5, (i / 4) * TAU + 0.5, true);
        g.fill();
      }
    }
    ell(g, '#1a1816', cx, cy, rad * 0.2, rad * 0.2);
    seg(g, 'rgba(255,240,210,.35)', 0.7, [[cx - rad * 0.7, cy - rad * 0.7], [cx - rad * 0.2, cy - rad * 0.95]]);
    return s;
  }
  if (k === 'elbow') {
    // A pipe elbow, its two black core prints sticking out of its ends.
    g.fillStyle = pine(y - s, y);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y - s * 0.55);
    g.quadraticCurveTo(x, y - s, x + s * 0.55, y - s);
    g.lineTo(x + s * 0.55, y - s * 0.55);
    g.quadraticCurveTo(x + s * 0.45, y - s * 0.45, x + s * 0.45, y);
    g.closePath();
    g.fill();
    g.fillStyle = '#1a1816';
    g.fillRect(x + 0.5, y - 2, s * 0.45 - 1, 2);
    g.fillRect(x + s * 0.55, y - s, 2.5, s * 0.45);
    return s * 0.6;
  }
  // A core box: an open block, the half-round its core is rammed in.
  g.fillStyle = pine(y - s * 0.6, y);
  g.fillRect(x, y - s * 0.6, s * 1.3, s * 0.6);
  g.fillStyle = rgb(PINE[0]);
  g.beginPath();
  g.ellipse(x + s * 0.65, y - s * 0.6, s * 0.42, s * 0.32, 0, 0, Math.PI);
  g.fill();
  seg(g, 'rgba(255,240,210,.3)', 0.7, [[x, y - s * 0.6], [x + s * 0.2, y - s * 0.6]]);
  return s * 1.3;
}
// A shelf of finished patterns, nothing in a row.
function patternShelf(g, x0, x1, y, seed) {
  const r = seeded(seed);
  g.fillStyle = rgb(WD[2]);
  g.fillRect(x0, y, x1 - x0, 2.5);
  g.fillStyle = rgb(WD[0]);
  g.fillRect(x0, y + 2.5, x1 - x0, 1.2);
  for (let x = x0 + 30; x < x1; x += 140) fillPts(g, rgb(ST[1]), [[x, y + 3.7], [x + 3, y + 3.7], [x + 3, y + 11]]);
  for (let x = x0 + 4 + r() * 6; x < x1 - 24; ) {
    // Mostly boxes and elbows, a wheel now and then, a few gaps where one's out at the forge.
    const k = ['gear', 'fly', 'elbow', 'elbow', 'box', 'box', 'box'][Math.floor(r() * 7)];
    x += r() < 0.12 ? 18 + r() * 30 : patternPiece(g, x, y, k, (k === 'box' ? 8 : 9) + r() * (k === 'fly' ? 12 : 8)) + 2 + r() * 12;
  }
}
// A pegboard of his tools (Dec 2, Adrian: revamp it): a framed hardboard with its shadow on the plate, holes in a true grid, every
// tool on its own steel hook casting its own shadow: graded spanner sets, a claw hammer, a mallet, screwdrivers in a rack, pliers,
// a file, a coil of copper wire, a saw. Shuffled per board so no two read alike.
function toolBoard(g, x0, y0, w, h, seed) {
  const r = seeded(seed);
  const SH = 'rgba(8,5,3,.42)';
  const LIT = blend(ST[4], [236, 238, 240], 0.35);
  // Its shadow on the plate.
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x0 + 2, y0 + 5, w + 4, h + 3);
  g.fillStyle = 'rgba(0,0,0,.18)';
  g.fillRect(x0, y0 + 9, w + 9, h + 4);
  // The hardboard, lit from the lamp over it.
  const face = [96, 64, 38];
  g.fillStyle = vgrad(g, y0, y0 + h, [[0, rgb(blend(face, [255, 224, 176], 0.14))], [0.5, rgb(face)], [1, rgb(blend(face, [0, 0, 0], 0.3))]]);
  g.fillRect(x0, y0, w, h);
  for (let y = y0 + 5; y < y0 + h - 2; y += 6.5) for (let x = x0 + 5; x < x0 + w - 2; x += 6.5) {
    ell(g, 'rgba(255,226,180,.13)', x + 0.3, y + 0.7, 0.9, 0.8);
    ell(g, 'rgba(22,12,5,.8)', x, y, 0.85, 0.85);
  }
  // Steel with the light down its middle, or a flat shadow on the shadow pass.
  const steel = (sh, a, b, lo = ST[2]) => (sh ? SH : hgrad(g, a, b, [[0, rgb(lo)], [0.45, rgb(LIT)], [1, rgb(ST[1])]]));
  const wood = (sh, a, b) => (sh ? SH : hgrad(g, a, b, [[0, rgb(WD[1])], [0.4, rgb(WD[3])], [1, rgb(WD[0])]]));
  const TOOL = {
    // A set of open-ended spanners, longest first: a ring at the top, the jaw open at the foot.
    spanners: [22, (x, t, L, sh) => {
      for (let i = 0; i < 3; i++) {
        const cx = x - 6 + i * 6;
        const l = L * (1 - i * 0.16);
        const rr = 3 - i * 0.4;
        fillPts(g, steel(sh, cx - 1.6, cx + 1.6), [[cx - 1.5, t + rr], [cx + 1.5, t + rr], [cx + 1.1, t + l - rr], [cx - 1.1, t + l - rr]]);
        g.strokeStyle = steel(sh, cx - rr - 1, cx + rr + 1);
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(cx, t, rr, 0, TAU);
        g.stroke();
        g.beginPath();
        g.arc(cx, t + l, rr + 0.3, Math.PI / 2 + 0.6, Math.PI / 2 - 0.6);
        g.stroke();
      }
    }],
    // A claw hammer hung by its head.
    hammer: [20, (x, t, L, sh) => {
      fillPts(g, wood(sh, x - 2, x + 2), [[x - 1.4, t + 2], [x + 1.4, t + 2], [x + 2, t + L - 2], [x, t + L], [x - 2, t + L - 2]]);
      if (!sh) seg(g, 'rgba(255,232,190,.25)', 0.5, [[x - 0.4, t + 5], [x - 0.1, t + L - 4]]);
      g.fillStyle = sh ? SH : vgrad(g, t - 3, t + 3, [[0, rgb(LIT)], [0.5, rgb(ST[3])], [1, rgb(ST[1])]]);
      g.fillRect(x - 6, t - 2.5, 9, 5);
      g.fillRect(x - 8.5, t - 3.2, 3, 6.4);
      fillPts(g, sh ? SH : rgb(ST[3]), [[x + 3, t - 2.5], [x + 7, t - 1], [x + 9.5, t + 3.5], [x + 7.4, t + 2.4], [x + 3, t + 2.5]]);
    }],
    // A mallet: a hide-faced head, black, on a short handle.
    mallet: [18, (x, t, L, sh) => {
      L *= 0.8;
      fillPts(g, wood(sh, x - 2, x + 2), [[x - 1.5, t + 3], [x + 1.5, t + 3], [x + 1.8, t + L], [x - 1.8, t + L]]);
      g.fillStyle = sh ? SH : vgrad(g, t - 3.5, t + 3.5, [[0, '#4a4642'], [0.4, '#2a2826'], [1, '#111']]);
      g.fillRect(x - 7, t - 3.5, 14, 7);
      if (!sh) for (const e of [-7, 5.6]) {
        g.fillStyle = rgb(BR[1]);
        g.fillRect(x + e, t - 3.5, 1.4, 7);
      }
    }],
    // Screwdrivers dropped through a steel rack.
    drivers: [26, (x, t, L, sh) => {
      const H = [[150, 108, 40], [26, 26, 28], [206, 190, 150], RED];
      for (let i = 0; i < 4; i++) {
        const cx = x - 9 + i * 6;
        const l = 9 + ((i * 7 + seed) % 4) * 2.5;
        fillPts(g, steel(sh, cx - 0.7, cx + 0.7), [[cx - 0.6, t + 4], [cx + 0.6, t + 4], [cx + 0.6, t + 4 + l], [cx, t + 5 + l], [cx - 0.6, t + 4 + l]]);
        g.fillStyle = sh ? SH : hgrad(g, cx - 1.8, cx + 1.8, [[0, rgb(blend(H[i], [0, 0, 0], 0.45))], [0.4, rgb(blend(H[i], [255, 240, 210], 0.2))], [1, rgb(blend(H[i], [0, 0, 0], 0.55))]]);
        g.fillRect(cx - 1.8, t - 5, 3.6, 8);
      }
      g.fillStyle = sh ? SH : vgrad(g, t + 2, t + 5, [[0, rgb(LIT)], [1, rgb(ST[1])]]);
      g.fillRect(x - 13, t + 2.5, 26, 2.6);
    }],
    // Pliers, jaws up, red dipped grips splayed.
    pliers: [14, (x, t, L, sh) => {
      L = Math.min(L, 30);
      const p = t + 8;
      fillPts(g, steel(sh, x - 2, x + 2), [[x, t], [x + 2.2, p], [x - 2.2, p]]);
      seg(g, sh ? SH : rgb(ST[3]), 1.6, [[x - 1.4, p], [x - 4, t + L * 0.45]]);
      seg(g, sh ? SH : rgb(ST[3]), 1.6, [[x + 1.4, p], [x + 4, t + L * 0.45]]);
      seg(g, sh ? SH : rgb(RED), 2.6, [[x - 4, t + L * 0.45], [x - 5.2, t + L]]);
      seg(g, sh ? SH : rgb(RED), 2.6, [[x + 4, t + L * 0.45], [x + 5.2, t + L]]);
      ell(g, sh ? SH : rgb(LIT), x, p, 1.4, 1.4);
    }],
    // A file: a wooden handle, a brass ferrule, its dark cut blade.
    file: [8, (x, t, L, sh) => {
      fillPts(g, wood(sh, x - 2, x + 2), [[x - 1.4, t], [x + 1.4, t], [x + 2, t + 9], [x - 2, t + 9]]);
      g.fillStyle = sh ? SH : rgb(BR[2]);
      g.fillRect(x - 2, t + 9, 4, 1.8);
      fillPts(g, sh ? SH : hgrad(g, x - 1.8, x + 1.8, [[0, '#26282c'], [0.5, '#5a5e64'], [1, '#1a1c1e']]), [[x - 1.7, t + 10.8], [x + 1.7, t + 10.8], [x + 0.6, t + L], [x - 0.6, t + L]]);
      if (!sh) for (let y = t + 13; y < t + L - 3; y += 2.2) seg(g, 'rgba(0,0,0,.35)', 0.4, [[x - 1.2, y], [x + 1.2, y + 0.8]]);
    }],
    // A coil of copper wire on a peg.
    coil: [18, (x, t, L, sh) => {
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = sh ? SH : rgb(i % 2 ? BR[1] : blend(BR[2], [220, 120, 60], 0.3));
        g.lineWidth = 1.1;
        g.beginPath();
        g.ellipse(x + (i - 2) * 0.5, t + 9 + i * 0.4, 7 - i * 0.3, 8.5, 0, 0, TAU);
        g.stroke();
      }
    }],
    // A hand saw hung by its handle, the teeth along the blade's edge.
    saw: [16, (x, t, L, sh) => {
      const b = t + 9;
      fillPts(g, steel(sh, x - 6, x + 6, ST[3]), [[x - 6, b], [x + 5, b], [x + 2, t + L + 6], [x - 6, t + L + 6]]);
      if (!sh) for (let y = b + 1; y < t + L + 5; y += 2) fillPts(g, rgb(ST[1]), [[x - 6, y], [x - 7.4, y + 1], [x - 6, y + 2]]);
      fillPts(g, wood(sh, x - 6, x + 6), [[x - 6, t], [x + 5, t], [x + 6, b + 1], [x - 7, b + 1]]);
      ell(g, sh ? SH : rgb(face), x - 0.5, t + 4.5, 2.6, 2.2);
      if (!sh) for (const yy of [b - 1, b + 1.5]) ell(g, rgb(BR[2]), x + 2.6, yy, 0.8, 0.8);
    }],
  };
  // Deal the tools out shuffled, none twice in a row, at heights and gaps that never repeat.
  const deck = Object.keys(TOOL);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  let x = x0 + 8;
  for (let i = 0; ; i++) {
    const [wk, paint] = TOOL[deck[i % deck.length]];
    if (x + wk > x0 + w - 6) break;
    const cx = x + wk / 2;
    const t = y0 + 9 + r() * 10;
    const L = Math.min(24 + r() * 22, y0 + h - 8 - t);
    g.save();
    g.translate(1.6, 2.6);
    paint(cx, t, L, true);
    g.restore();
    // Its hook.
    seg(g, rgb(ST[1]), 1.4, [[cx + 1, t - 1.5], [cx + 1, t - 4.5], [cx - 1, t - 5]]);
    seg(g, rgb(LIT), 0.6, [[cx + 0.6, t - 1.8], [cx + 0.6, t - 4.2]]);
    paint(cx, t, L, false);
    x += wk + 3 + r() * 7;
  }
  // The light falling off toward the foot.
  g.fillStyle = vgrad(g, y0 + h * 0.4, y0 + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.22)']]);
  g.fillRect(x0, y0 + h * 0.4, w, h * 0.6);
  // A batten frame round it, its brass screws.
  const rail = (rx, ry, rw, rh, vert) => {
    g.fillStyle = vert ? hgrad(g, rx, rx + rw, [[0, rgb(WD[3])], [0.35, rgb(WD[2])], [1, rgb(WD[0])]]) : vgrad(g, ry, ry + rh, [[0, rgb(WD[3])], [0.35, rgb(WD[2])], [1, rgb(WD[0])]]);
    g.fillRect(rx, ry, rw, rh);
  };
  rail(x0 - 4, y0, 5, h, true);
  rail(x0 + w - 1, y0, 5, h, true);
  rail(x0 - 4, y0 - 4, w + 8, 5, false);
  rail(x0 - 4, y0 + h - 1, w + 8, 5, false);
  seg(g, 'rgba(255,236,200,.35)', 0.7, [[x0 - 4, y0 - 3.6], [x0 + w + 4, y0 - 3.6]]);
  for (const [sx, sy] of [[x0 - 1.5, y0 - 1.5], [x0 + w + 1.5, y0 - 1.5], [x0 - 1.5, y0 + h + 1.5], [x0 + w + 1.5, y0 + h + 1.5]]) {
    ell(g, 'rgba(0,0,0,.5)', sx + 0.3, sy + 0.4, 1.3, 1.3);
    ell(g, rgb(BR[2]), sx, sy, 1.1, 1.1);
  }
}
// A blueprint pinned up: dark paper, pale lines of one of his machines.
function blueprint(g, x, y, w, h, r, what) {
  g.fillStyle = '#1f3448';
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(200,220,232,.55)';
  g.lineWidth = 0.8;
  g.strokeRect(x + 3, y + 3, w - 6, h - 6);
  g.beginPath();
  if (what === 'camera') {
    g.rect(x + w * 0.25, y + h * 0.35, w * 0.4, h * 0.3);
    g.moveTo(x + w * 0.65, y + h * 0.4);
    g.lineTo(x + w * 0.82, y + h * 0.3);
    g.lineTo(x + w * 0.82, y + h * 0.7);
    g.lineTo(x + w * 0.65, y + h * 0.6);
    g.moveTo(x + w * 0.4, y + h * 0.35);
    g.lineTo(x + w * 0.4, y + h * 0.12);
  } else {
    g.arc(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.3, 0, TAU);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      g.moveTo(x + w * 0.5 + Math.cos(a) * Math.min(w, h) * 0.3, y + h * 0.5 + Math.sin(a) * Math.min(w, h) * 0.3);
      g.lineTo(x + w * 0.5 + Math.cos(a) * Math.min(w, h) * 0.38, y + h * 0.5 + Math.sin(a) * Math.min(w, h) * 0.38);
    }
  }
  for (let k = 0; k < 4; k++) {
    g.moveTo(x + 6, y + h - 8 - k * 3);
    g.lineTo(x + 6 + w * (0.2 + r() * 0.3), y + h - 8 - k * 3);
  }
  g.stroke();
  ell(g, rgb(BR[3]), x + 4, y + 4, 1.6, 1.6);
  ell(g, rgb(BR[3]), x + w - 4, y + 4, 1.6, 1.6);
}
function clock(g, x, y, rad) {
  ell(g, rgb(WD[1]), x, y, rad + 3, rad + 3);
  ell(g, '#d8ccb0', x, y, rad, rad);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    seg(g, '#3a2e20', 1, [[x + Math.cos(a) * rad * 0.8, y + Math.sin(a) * rad * 0.8], [x + Math.cos(a) * rad * 0.92, y + Math.sin(a) * rad * 0.92]]);
  }
  seg(g, '#1a140e', 1.6, [[x, y], [x + rad * 0.5, y - rad * 0.3]]);
  seg(g, '#1a140e', 1.2, [[x, y], [x - rad * 0.1, y - rad * 0.75]]);
}

// ---------- His books and puzzles (Dec 1, Adrian: a genius's house, a lot of books, puzzle cubes, what a genius uses) ----------
const SPINES = [[96, 36, 28], [44, 62, 46], [36, 46, 70], [128, 96, 46], [74, 50, 32], [156, 146, 120], [32, 30, 28], [102, 74, 52], [60, 30, 26], [86, 92, 70]];
const CUBE = [[224, 218, 200], [214, 178, 64], [170, 50, 38], [204, 112, 42], [46, 86, 150], [54, 122, 72]];
// A puzzle cube n by n, s wide, its foot at (x, y): its front and its top seen from a little above. `mix`: half solved.
function puzzleCube(g, x, y, s, n, seed, mix = true) {
  const r = seeded(seed);
  const t = s * 0.3;
  const k = t * 0.25;
  const col = (face) => rgb(mix ? CUBE[Math.floor(r() * 6)] : CUBE[face]);
  // The top's corners: near left, near right, far right, far left; a point on it at (u across, v back).
  const at = (u, v) => [x + k * v + u * (s - 2 * k * v), y - s - t * v];
  ell(g, 'rgba(0,0,0,.4)', x + s / 2, y, s * 0.6, 1.6);
  g.fillStyle = '#121110';
  g.fillRect(x, y - s, s, s);
  fillPts(g, '#121110', [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]);
  const c = s / n;
  const gap = Math.max(0.5, c * 0.1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = col(4);
    g.fillRect(x + i * c + gap, y - s + j * c + gap, c - gap * 2, c - gap * 2);
    const u0 = (i + 0.12) / n;
    const u1 = (i + 0.88) / n;
    const v0 = (j + 0.14) / n;
    const v1 = (j + 0.86) / n;
    const top = mix ? CUBE[Math.floor(r() * 6)] : CUBE[0];
    fillPts(g, rgb(blend(top, [255, 250, 236], 0.18)), [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
  }
  seg(g, 'rgba(255,250,236,.25)', 0.8, [at(0, 0), at(1, 0)]);
}
// A painter drawn at (x, y) at a smaller scale.
function small(g, x, y, k, paint) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  paint(g, 0, 0);
  g.restore();
}
// A wall shelf of books on two or more brackets, x0..x1, its board at y.
function bookShelf(g, x0, x1, y, seed) {
  books(g, x0 + 4, x1 - 4, y, 14, seed);
  g.fillStyle = vgrad(g, y, y + 3, [[0, rgb(WD[3])], [0.35, rgb(WD[2])], [1, rgb(WD[0])]]);
  g.fillRect(x0, y, x1 - x0, 3);
  for (let x = x0 + 14; x < x1 - 10; x += 230) fillPts(g, rgb(WD[1]), [[x, y + 3], [x + 3, y + 3], [x + 3, y + 12]]);
  fillPts(g, rgb(WD[1]), [[x1 - 17, y + 3], [x1 - 14, y + 3], [x1 - 14, y + 12]]);
}
// A crumpled drawing, (x, y) where it rests: a creased paper ball, faceted, its lit side up, a line of his ink on it.
function crumple(g, x, y, s) {
  const cy = y - s * 0.8;
  const pts = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU + 0.3;
    const d = s * (0.78 + ((k * 37) % 5) * 0.07);
    pts.push([x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85]);
  }
  ell(g, 'rgba(0,0,0,.35)', x, y, s, 1.4);
  fillPts(g, '#b8ae94', pts);
  fillPts(g, '#e2d9c0', [pts[3], pts[4], pts[5], [x + s * 0.1, cy - s * 0.1]]);
  fillPts(g, '#cfc5aa', [pts[5], pts[6], [x + s * 0.1, cy - s * 0.1]]);
  seg(g, 'rgba(60,50,36,.5)', 0.6, [[x - s * 0.5, cy + s * 0.1], [x + s * 0.1, cy - s * 0.1], [x + s * 0.3, cy + s * 0.5]]);
  seg(g, 'rgba(40,60,90,.55)', 0.6, [[x - s * 0.3, cy + s * 0.35], [x + s * 0.2, cy + s * 0.3]]);
}
// A brass gear standing on its edge, (x, y) its foot.
function brassGear(g, x, y, rad) {
  const cy = y - rad;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    ell(g, rgb(BR[1]), x + Math.cos(a) * rad * 0.92, cy + Math.sin(a) * rad * 0.92, rad * 0.2, rad * 0.2);
  }
  ell(g, rgb(BR[2]), x, cy, rad * 0.86, rad * 0.86);
  ell(g, rgb(BR[1]), x, cy, rad * 0.4, rad * 0.4);
  ell(g, rgb(BR[3], 0.5), x - rad * 0.3, cy - rad * 0.35, rad * 0.3, rad * 0.16, -0.6);
}
// A run of books standing on y from x0 to x1, at most h tall: spines in his colours, gilt bands, the pages' tops, one leaning now and
// then, a stack lying flat, a puzzle cube or a gear in a gap. Nothing in a row.
function books(g, x0, x1, y, h, seed) {
  const r = seeded(seed);
  const pick = () => SPINES[Math.floor(r() * SPINES.length)];
  let lean = 0;
  // Dec 1 (Adrian: "why is the book the same size as me?"): sized to you, who stand about 52: a book 8 to 14 tall, its spine 2 to 3.6.
  for (let x = x0 + 0.5 + r() * 2; x < x1 - 2; ) {
    const k = r();
    if (k < 0.05 && x1 - x > 16 && !lean) {
      let yy = y;
      for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) {
        const w = 9 + r() * 3;
        const th = 1.6 + r();
        const dx = x + r() * 1.5;
        g.fillStyle = rgb(pick());
        g.fillRect(dx, yy - th, w, th);
        g.fillStyle = 'rgba(226,212,178,.6)';
        g.fillRect(dx + w - 1.2, yy - th + 0.4, 0.8, th - 0.8);
        yy -= th;
      }
      if (r() < 0.4 && h > 10) puzzleCube(g, x + 3, yy, 4.5, 3, (seed + x) | 0, r() < 0.7);
      x += 15;
      continue;
    }
    if (k < 0.08 && h > 8 && !lean) {
      const s = Math.min(h * 0.45, 5.5);
      puzzleCube(g, x + 1, y, s, 3, (seed + x) | 0, r() < 0.75);
      x += s + 3;
      continue;
    }
    if (k < 0.1 && h > 9 && !lean) {
      brassGear(g, x + 4, y, 3.5);
      x += 9;
      continue;
    }
    const bw = 2 + r() * 1.6;
    const bh = h * (0.62 + r() * 0.36);
    const c = blend(pick(), [0, 0, 0], r() * 0.25);
    // Leaning: its foot here, its top over toward the next, which holds it up.
    const sl = !lean && k < 0.16 && x > x0 + 6 ? bh * 0.38 : 0;
    fillPts(g, rgb(c), [[x, y], [x + bw, y], [x + bw + sl, y - bh], [x + sl, y - bh]]);
    seg(g, 'rgba(0,0,0,.35)', 0.4, [[x + bw - 0.2, y], [x + bw + sl - 0.2, y - bh]]);
    fillPts(g, 'rgba(226,212,178,.55)', [[x + sl, y - bh], [x + bw + sl, y - bh], [x + bw + sl, y - bh + 0.6], [x + sl, y - bh + 0.6]]);
    if (r() < 0.35 && bh > 7) for (const v of [0.14, 0.84]) {
      const yy = y - bh * v;
      seg(g, rgb(BR[2], 0.75), 0.6, [[x + sl * v + 0.3, yy], [x + bw + sl * v - 0.3, yy]]);
    }
    lean = sl > 0;
    x += bw + sl + (r() < 0.12 ? 0.6 : 0.2);
  }
}
// A bookcase from the floor (yB) up to yT, x0..x1: a crown, a plinth, side boards with their inner faces in shade, a board per bay
// with the board above's shadow over the books' tops.
function bookcase(g, x0, x1, yT, yB, seed, bay = 20, lid = 0) {
  const r = seeded(seed);
  const side = 6;
  const top = yT + 12;
  const foot = yB - 8;
  const bt = 2.5;
  ell(g, 'rgba(0,0,0,.45)', (x0 + x1) / 2, yB, (x1 - x0) * 0.56, 3);
  g.fillStyle = rgb([28, 18, 11]);
  g.fillRect(x0, yT, x1 - x0, yB - yT);
  const ys = [];
  for (let y = foot; y > top + bay * 0.6; y -= bay + r() * 2 - 1) ys.push(y);
  ys.forEach((y, i) => {
    const up = (ys[i + 1] ?? top - bt) + bt;
    books(g, x0 + side + 1.5, x1 - side - 1.5, y, y - up - 2.5, Math.floor(r() * 1e6));
    g.fillStyle = vgrad(g, up, up + 7, [[0, 'rgba(8,5,3,.6)'], [1, 'rgba(8,5,3,0)']]);
    g.fillRect(x0 + side, up, x1 - x0 - side * 2, 7);
  });
  for (const y of ys) {
    g.fillStyle = vgrad(g, y, y + bt, [[0, rgb(WD[3])], [0.35, rgb(WD[2])], [1, rgb(WD[0])]]);
    g.fillRect(x0 + side, y, x1 - x0 - side * 2, bt);
  }
  for (const [a, d] of [[x0 + side, 1], [x1 - side, -1]]) {
    g.fillStyle = hgrad(g, a, a + d * 4, [[0, 'rgba(6,4,2,.6)'], [1, 'rgba(6,4,2,0)']]);
    g.fillRect(Math.min(a, a + d * 4), top, 4, foot - top);
  }
  for (const a of [x0, x1 - side]) {
    g.fillStyle = hgrad(g, a, a + side, [[0, rgb(WD[1])], [0.35, rgb(WD[3])], [1, rgb(WD[1])]]);
    g.fillRect(a, yT + 6, side, yB - yT - 6);
  }
  g.fillStyle = vgrad(g, foot, yB, [[0, rgb(WD[2])], [0.2, rgb(WD[1])], [1, rgb(WD[0])]]);
  g.fillRect(x0 - 2, foot, x1 - x0 + 4, yB - foot);
  g.fillStyle = vgrad(g, yT, yT + 6, [[0, rgb(WD[3])], [1, rgb(WD[2])]]);
  g.fillRect(x0 - 6, yT, x1 - x0 + 12, 6);
  g.fillStyle = vgrad(g, yT + 6, top, [[0, rgb(WD[2])], [1, rgb(WD[0])]]);
  g.fillRect(x0 - 3, yT + 6, x1 - x0 + 6, top - yT - 6);
  seg(g, 'rgba(255,230,190,.3)', 1, [[x0 - 6, yT + 0.5], [x1 + 6, yT + 0.5]]);
  // A low case is under your eye: its top shows, running back to the wall.
  if (lid) {
    fillPts(g, rgb(blend(WD[2], WD[3], 0.5)), [[x0 - 6, yT], [x1 + 6, yT], [x1 + 3, yT - lid], [x0 - 3, yT - lid]]);
    seg(g, 'rgba(255,230,190,.35)', 1, [[x0 - 6, yT - 0.4], [x1 + 6, yT - 0.4]]);
    g.fillStyle = vgrad(g, yT - lid, yT, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x0 - 3, yT - lid, x1 - x0 + 6, lid);
  }
}
// His rolling library ladder: hooked on a brass rail along the case, its wheels on the floor.
function ladder(g, x0, x1, xf, yf, yt) {
  seg(g, rgb(BR[2]), 2.6, [[x0, yt], [x1, yt]]);
  seg(g, rgb(BR[3], 0.5), 1, [[x0, yt - 1], [x1, yt - 1]]);
  const lean = 0.18 * (yf - yt);
  // Rungs a step apart for you (about 11).
  for (let y = yf - 10; y > yt + 6; y -= 11) {
    const u = (yf - y) / (yf - yt);
    seg(g, rgb(WD[2]), 1.4, [[xf - 6 - lean * u, y], [xf + 6 - lean * u, y]]);
  }
  for (const dx of [-7, 7]) {
    seg(g, rgb(WD[1]), 2.4, [[xf + dx, yf - 2], [xf + dx - lean, yt + 3]]);
    seg(g, rgb(WD[3], 0.6), 0.6, [[xf + dx - 0.9, yf - 2], [xf + dx - lean - 0.9, yt + 3]]);
    curve(g, rgb(BR[2]), 1.4, xf + dx - lean, yt + 3, xf + dx - lean + 1.5, yt - 4, xf + dx - lean - 3, yt - 3);
    ell(g, rgb(BR[1]), xf + dx, yf - 2, 2, 2);
  }
}
// A chalkboard in a wood frame, a chalk tray under it. 'gears': the sums of two meshing gears; 'shrink': a pattern's allowances.
function chalkboard(g, x, y, w, h, seed, what) {
  const r = seeded(seed);
  g.fillStyle = vgrad(g, y - 6, y + h + 6, [[0, rgb(WD[3])], [0.1, rgb(WD[2])], [1, rgb(WD[0])]]);
  g.fillRect(x - 6, y - 6, w + 12, h + 12);
  g.fillStyle = vgrad(g, y, y + h, [[0, '#2a3430'], [1, '#1c2420']]);
  g.fillRect(x, y, w, h);
  for (let k = 0; k < 3; k++) glow(g, '220,224,214', x + 10 + r() * (w - 20), y + 10 + r() * (h - 20), 26 + r() * 20, 0.07, 10 + r() * 8);
  const chalk = 'rgba(232,230,216,.8)';
  g.strokeStyle = chalk;
  g.fillStyle = chalk;
  g.lineWidth = 1;
  const gear = (cx, cy, rad, n, a0) => {
    g.beginPath();
    g.arc(cx, cy, rad, 0, TAU);
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * TAU;
      g.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      g.lineTo(cx + Math.cos(a) * (rad + 3.5), cy + Math.sin(a) * (rad + 3.5));
    }
    g.moveTo(cx + rad * 0.25, cy);
    g.arc(cx, cy, rad * 0.25, 0, TAU);
    g.stroke();
  };
  g.font = 'italic 400 8.5px Sora, sans-serif';
  g.textAlign = 'left';
  if (what === 'gears') {
    gear(x + 28, y + h * 0.48, 18, 16, 0);
    gear(x + 28 + 18 + 12 + 3, y + h * 0.48, 12, 10, 0.3);
    g.beginPath();
    g.arc(x + 28, y + h * 0.48, 26, -2.4, -1.4);
    g.moveTo(x + 61 + 18, y + h * 0.48 - 8);
    g.arc(x + 61, y + h * 0.48, 19, -0.5, 0.6);
    g.stroke();
    ['ω₁ r₁ = ω₂ r₂', 'τ = F · r', 'P = τ ω', 'η ≈ 0.94'].forEach((s, i) => g.fillText(s, x + 84, y + 16 + i * 14));
    g.fillText('n₁ : n₂ = 16 : 10', x + 8, y + h - 8);
  } else {
    // 'shrink' (Dec 5, the pattern shop): a flywheel's half section with its draft, and the allowances a pattern is made over size by.
    const by = y + 44;
    g.beginPath();
    g.moveTo(x + 8, by);
    for (const [dx, dy] of [[8, -26], [20, -26], [22, -8], [40, -8], [42, -22], [56, -22], [56, 0]]) g.lineTo(x + dx, by + dy);
    g.stroke();
    seg(g, chalk, 0.6, [[x + 6, by + 4], [x + 60, by + 4]]);
    g.fillText('1°', x + 24, by - 12);
    ['Ø 480 + 1/96', 'core Ø 60', 'draft 1°'].forEach((s, i) => g.fillText(s, x + 64, y + 16 + i * 14));
    g.fillText('cast iron: 1/8 in. per ft', x + 8, y + h - 8);
  }
  g.fillStyle = vgrad(g, y + h + 6, y + h + 11, [[0, rgb(WD[3])], [1, rgb(WD[0])]]);
  g.fillRect(x - 4, y + h + 6, w + 8, 5);
  g.fillStyle = '#e6e2d4';
  g.fillRect(x + w * 0.2, y + h + 4, 9, 2.4);
  g.fillRect(x + w * 0.27, y + h + 4.4, 5, 2);
  g.fillStyle = rgb(WD[1]);
  g.fillRect(x + w * 0.66, y + h + 1, 18, 5);
}
// A cork board over his desk: sketches and two blueprints pinned up at angles, brass pins.
function corkBoard(g, x, y, w, h, seed) {
  const r = seeded(seed);
  g.fillStyle = rgb(WD[1]);
  g.fillRect(x - 4, y - 4, w + 8, h + 8);
  g.fillStyle = rgb([150, 112, 70]);
  g.fillRect(x, y, w, h);
  blueprint(g, x + 6, y + 6, 46, 32, r, 'camera');
  blueprint(g, x + w - 44, y + h - 34, 38, 28, r, 'gear');
  for (const [px, py, a] of [[x + 66, y + 10, 0.08], [x + 14, y + 46, -0.1], [x + 58, y + 44, 0.04]]) {
    g.save();
    g.translate(px, py);
    g.rotate(a);
    g.fillStyle = '#ddd2b6';
    g.fillRect(0, 0, 26, 30);
    for (let k = 0; k < 4; k++) seg(g, 'rgba(40,34,26,.5)', 0.7, [[4, 7 + k * 5], [8 + r() * 14, 7 + k * 5]]);
    g.strokeStyle = 'rgba(40,34,26,.55)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(15, 22, 5, 0, TAU);
    g.stroke();
    ell(g, rgb(BR[3]), 13, 2, 1.6, 1.6);
    g.restore();
  }
}
// A brass orrery on a dark wooden foot: the sun, three planets on their arms.
function orrery(g, x, y) {
  ell(g, 'rgba(0,0,0,.4)', x, y, 16, 2);
  fillPts(g, rgb(WD[0]), [[x - 13, y], [x + 13, y], [x + 9, y - 6], [x - 9, y - 6]]);
  seg(g, rgb(BR[2]), 2, [[x, y - 6], [x, y - 34]]);
  for (const [rx, a, c, s] of [[12, 0.3, [150, 140, 120], 2], [20, 2.4, [70, 100, 120], 3], [28, 4.2, [170, 70, 44], 2.6]]) {
    g.strokeStyle = rgb(BR[2], 0.55);
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(x, y - 34, rx, rx * 0.28, 0, 0, TAU);
    g.stroke();
    const px = x + Math.cos(a) * rx;
    const py = y - 34 + Math.sin(a) * rx * 0.28;
    seg(g, rgb(BR[1]), 1, [[x, y - 32], [px, py + 4], [px, py]]);
    ell(g, rgb(c), px, py, s, s);
  }
  ell(g, rgb(BR[3]), x, y - 36, 5, 5);
  ell(g, 'rgba(255,240,200,.5)', x - 1.6, y - 37.6, 1.8, 1.8);
}
// A row of steel balls on threads in a frame.
function cradle(g, x, y) {
  ell(g, 'rgba(0,0,0,.4)', x, y, 22, 2);
  g.fillStyle = rgb(WD[0]);
  g.fillRect(x - 20, y - 4, 40, 4);
  for (const dx of [-17, 17]) seg(g, rgb(ST[4]), 1.4, [[x + dx, y - 4], [x + dx, y - 32]]);
  seg(g, rgb(ST[4]), 1.4, [[x - 17, y - 32], [x + 17, y - 32]]);
  for (let k = -2; k <= 2; k++) {
    const bx = x + k * 5.2;
    seg(g, 'rgba(220,214,200,.5)', 0.5, [[bx - 2, y - 32], [bx, y - 12]]);
    seg(g, 'rgba(220,214,200,.5)', 0.5, [[bx + 2, y - 32], [bx, y - 12]]);
    ell(g, rgb(ST[3]), bx, y - 10, 2.6, 2.6);
    ell(g, 'rgba(240,240,236,.6)', bx - 0.8, y - 10.9, 0.9, 0.9);
  }
}

// A run of round steel duct between two points: a lit edge, a shaded edge, bands where its sections meet.
function duct(g, x0, y0, x1, y1, rad = 16) {
  const v = x0 === x1;
  const [a, b] = v ? [x0 - rad, x0 + rad] : [y0 - rad, y0 + rad];
  const stops = [[0, rgb(ST[1])], [0.28, rgb(ST[4])], [0.45, rgb(ST[3])], [1, rgb(ST[0])]];
  g.fillStyle = v ? hgrad(g, a, b, stops) : vgrad(g, a, b, stops);
  if (v) g.fillRect(a, Math.min(y0, y1), rad * 2, Math.abs(y1 - y0));
  else g.fillRect(Math.min(x0, x1), a, Math.abs(x1 - x0), rad * 2);
  const len = v ? Math.abs(y1 - y0) : Math.abs(x1 - x0);
  for (let k = 40; k < len; k += 90) {
    const p = (v ? Math.min(y0, y1) : Math.min(x0, x1)) + k;
    g.fillStyle = v ? hgrad(g, a - 2, b + 2, [[0, rgb(ST[0])], [0.3, rgb(ST[4])], [1, rgb(ST[0])]]) : vgrad(g, a - 2, b + 2, [[0, rgb(ST[0])], [0.3, rgb(ST[4])], [1, rgb(ST[0])]]);
    if (v) g.fillRect(a - 2, p, rad * 2 + 4, 5);
    else g.fillRect(p, a - 2, 5, rad * 2 + 4);
  }
}
// A fan's round housing on the stack (its blades turn live).
function fanRing(g, x, y) {
  ell(g, rgb(ST[0]), x, y, 30, 30);
  g.strokeStyle = rgb(ST[3]);
  g.lineWidth = 4;
  g.beginPath();
  g.arc(x, y, 28, 0, TAU);
  g.stroke();
  g.strokeStyle = rgb(BR[2], 0.7);
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(x, y, 31, -2.6, -0.6);
  g.stroke();
  rivets(g, x - 24, x + 24, y - 31, 12);
}

// ---------- The back walls, one picture a room ----------
// ---------- The right stairwell as his hall (Dec 4, Adrian: upgrade the whole room, paintings on the wall) ----------
// Warm plaster, tall oak panelling raking up the first flight and round the landing with the handrail on it, an oak string along the
// second; his pictures: Greg and a pear between the flights with a sconce, three up the second flight, a big landscape over the
// landing in its picture light, a propeller he carved high on the left. Everything sized to you (52 tall).
// Dec 4: and one in the left stairwell, between its flights, for the pendant that hung through its upper flight.
const SCONCES = [[6712, 252], [6968, 160], [2640, -104]];
const PIC = { x: 2655, y: -440, w: 96, h: 64 };
const SOLDIER = { x: 2692, y: -122, w: 52, h: 68 };
const PICTURES = {
  // Greg: dark brown, white chest, muzzle and paws, his red collar, a white tip on his tail; sitting, oils on a dark ground.
  dog(g, x, y, w, h) {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#2e3226'], [1, '#18190f']]);
    g.fillRect(x, y, w, h);
    glow(g, '210,180,120', x + w * 0.6, y + h * 0.35, w * 0.6, 0.2);
    g.fillStyle = '#3a3024';
    g.fillRect(x, y + h * 0.82, w, h * 0.18);
    const s = w / 30;
    const cx = x + w * 0.56;
    const fy = y + h * 0.86;
    const P = (pts) => pts.map(([u, v]) => [cx + u * s, fy + v * s]);
    ell(g, '#3e2818', cx + 3 * s, fy - 7 * s, 7 * s, 7 * s);
    fillPts(g, '#4a301c', P([[-6, 0], [-5, -16], [1, -19], [6, -10], [8, 0]]));
    fillPts(g, '#d8cfbc', P([[-5.5, -2], [-4.6, -14], [-2, -15], [-1.5, -2]]));
    fillPts(g, '#4a301c', P([[-1.5, 0], [0.8, 0], [0.8, -9], [-1.5, -9]]));
    for (const u of [-5.4, -0.8]) ell(g, '#e4dccb', cx + u * s, fy - 0.6 * s, 1.6 * s, 0.9 * s);
    ell(g, '#4e341e', cx - 4 * s, fy - 21 * s, 4.6 * s, 4 * s);
    fillPts(g, '#d8cfbc', P([[-7, -22.5], [-13.5, -19.5], [-13, -16.8], [-6.5, -18]]));
    ell(g, '#120e0a', cx - 13.4 * s, fy - 18.8 * s, 1 * s, 0.9 * s);
    fillPts(g, '#2e1e10', P([[-3, -24], [0.6, -22.5], [0.8, -15.5], [-1.6, -16.5]]));
    ell(g, '#0e0a08', cx - 6 * s, fy - 21.8 * s, 0.8 * s, 0.8 * s);
    seg(g, '#8a2a20', 1.4 * s, [[cx - 6.6 * s, fy - 16.6 * s], [cx - 0.4 * s, fy - 17.6 * s]]);
    curve(g, '#3a2414', 1.6 * s, cx + 8 * s, fy - 2 * s, cx + 13 * s, fy - 2 * s, cx + 12.4 * s, fy - 8 * s);
    ell(g, '#e4dccb', cx + 12.4 * s, fy - 8.4 * s, 0.9 * s, 1.2 * s);
    curve(g, 'rgba(230,190,120,.4)', 1.1 * s, cx - 7 * s, fy - 24.4 * s, cx - 1 * s, fy - 26 * s, cx + 1.4 * s, fy - 18 * s);
  },
  // A pear and one of his gears on a table.
  pear(g, x, y, w, h) {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#2a2218'], [1, '#120e0a']]);
    g.fillRect(x, y, w, h);
    glow(g, '230,190,130', x + w * 0.35, y + h * 0.5, w * 0.5, 0.18);
    g.fillStyle = '#4a3220';
    g.fillRect(x, y + h * 0.7, w, h * 0.3);
    seg(g, 'rgba(210,160,100,.4)', 0.8, [[x, y + h * 0.7], [x + w, y + h * 0.7]]);
    const px = x + w * 0.36;
    const py = y + h * 0.74;
    ell(g, 'rgba(0,0,0,.4)', px + 2, py, 6, 1.2);
    ell(g, '#86883a', px, py - 5.5, 5, 6);
    ell(g, '#92943f', px, py - 12, 3.2, 4);
    ell(g, 'rgba(240,232,170,.5)', px - 2, py - 8.6, 1.3, 3);
    seg(g, '#3a2614', 0.8, [[px, py - 15.6], [px + 1, py - 18.6]]);
    brassGear(g, x + w * 0.7, py - 4, 4.2);
  },
  // A mountain at dusk: navy sky, the last gold, a snow peak.
  peak(g, x, y, w, h) {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#1a2240'], [0.5, '#3e4458'], [0.72, '#b08a50'], [1, '#2a2620']]);
    g.fillRect(x, y, w, h);
    ell(g, '#f0d08a', x + w * 0.7, y + h * 0.6, w * 0.08, w * 0.08);
    fillPts(g, '#262830', [[x, y + h * 0.72], [x + w * 0.25, y + h * 0.42], [x + w * 0.42, y + h * 0.3], [x + w * 0.6, y + h * 0.5], [x + w * 0.8, y + h * 0.46], [x + w, y + h * 0.62], [x + w, y + h], [x, y + h]]);
    fillPts(g, '#cfcabc', [[x + w * 0.35, y + h * 0.37], [x + w * 0.42, y + h * 0.3], [x + w * 0.5, y + h * 0.4], [x + w * 0.45, y + h * 0.38], [x + w * 0.4, y + h * 0.41]]);
    fillPts(g, '#14161a', [[x, y + h * 0.86], [x + w * 0.4, y + h * 0.76], [x + w, y + h * 0.83], [x + w, y + h], [x, y + h]]);
  },
  // An engine of his drawn in brown ink on cream.
  engine(g, x, y, w, h) {
    g.fillStyle = '#d6c6a0';
    g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(80,52,30,.85)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.rect(x + w * 0.18, y + h * 0.38, w * 0.46, h * 0.26);
    g.rect(x + w * 0.62, y + h * 0.24, w * 0.18, h * 0.4);
    g.rect(x + w * 0.24, y + h * 0.2, w * 0.06, h * 0.18);
    for (const u of [0.28, 0.44, 0.6]) {
      g.moveTo(x + w * u + h * 0.12, y + h * 0.74);
      g.arc(x + w * u, y + h * 0.74, h * 0.12, 0, TAU);
    }
    g.moveTo(x + w * 0.1, y + h * 0.87);
    g.lineTo(x + w * 0.9, y + h * 0.87);
    g.stroke();
    for (let k = 0; k < 3; k++) seg(g, 'rgba(80,52,30,.5)', 0.5, [[x + w * 0.08, y + h * 0.1 + k * 1.6], [x + w * (0.26 + k * 0.08), y + h * 0.1 + k * 1.6]]);
  },
  // An old photograph: his first shed, a car in its doorway.
  photo(g, x, y, w, h) {
    g.fillStyle = '#e2dac8';
    g.fillRect(x, y, w, h);
    const [ix, iy, iw, ih] = [x + 2.5, y + 2.5, w - 5, h - 9];
    g.fillStyle = vgrad(g, iy, iy + ih, [[0, '#8a7a62'], [1, '#4e4232']]);
    g.fillRect(ix, iy, iw, ih);
    fillPts(g, '#5a4c38', [[ix, iy + ih * 0.32], [ix + iw / 2, iy + ih * 0.1], [ix + iw, iy + ih * 0.32]]);
    g.fillStyle = '#2e261c';
    g.fillRect(ix + iw * 0.15, iy + ih * 0.34, iw * 0.7, ih * 0.66);
    fillPts(g, '#7a6a52', [[ix + iw * 0.2, iy + ih * 0.92], [ix + iw * 0.22, iy + ih * 0.76], [ix + iw * 0.38, iy + ih * 0.74], [ix + iw * 0.46, iy + ih * 0.62], [ix + iw * 0.68, iy + ih * 0.62], [ix + iw * 0.78, iy + ih * 0.74], [ix + iw * 0.84, iy + ih * 0.92]]);
    for (const u of [0.33, 0.72]) ell(g, '#1e1810', ix + iw * u, iy + ih * 0.92, 2.2, 2.2);
  },
  // His big landscape: a lake under a range at first light, a mill on the far shore.
  vista(g, x, y, w, h) {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#1a2238'], [0.4, '#3c4a62'], [0.58, '#c8a46a'], [0.62, '#5a5a56'], [1, '#1a1c18']]);
    g.fillRect(x, y, w, h);
    glow(g, '255,220,150', x + w * 0.32, y + h * 0.56, w * 0.3, 0.35, h * 0.2);
    fillPts(g, '#3a4458', [[x, y + h * 0.56], [x + w * 0.12, y + h * 0.4], [x + w * 0.22, y + h * 0.46], [x + w * 0.36, y + h * 0.3], [x + w * 0.5, y + h * 0.44], [x + w * 0.62, y + h * 0.36], [x + w * 0.8, y + h * 0.48], [x + w * 0.9, y + h * 0.42], [x + w, y + h * 0.5], [x + w, y + h * 0.61], [x, y + h * 0.61]]);
    fillPts(g, '#c4c8cc', [[x + w * 0.32, y + h * 0.34], [x + w * 0.36, y + h * 0.3], [x + w * 0.41, y + h * 0.36], [x + w * 0.37, y + h * 0.35]]);
    g.fillStyle = vgrad(g, y + h * 0.6, y + h * 0.8, [[0, '#a88a5a'], [1, '#2c3444']]);
    g.fillRect(x, y + h * 0.6, w, h * 0.2);
    for (let k = 0; k < 5; k++) seg(g, 'rgba(240,220,170,.35)', 0.6, [[x + w * (0.2 + k * 0.05), y + h * (0.63 + k * 0.025)], [x + w * (0.32 + k * 0.03), y + h * (0.63 + k * 0.025)]]);
    fillPts(g, '#22281e', [[x, y + h * 0.7], [x + w * 0.18, y + h * 0.66], [x + w * 0.32, y + h * 0.76], [x + w * 0.3, y + h], [x, y + h]]);
    fillPts(g, '#1c2018', [[x + w * 0.52, y + h * 0.8], [x + w * 0.75, y + h * 0.69], [x + w, y + h * 0.66], [x + w, y + h], [x + w * 0.5, y + h]]);
    g.fillStyle = '#b0a080';
    g.fillRect(x + w * 0.76, y + h * 0.6, w * 0.07, h * 0.09);
    fillPts(g, '#7a2a20', [[x + w * 0.75, y + h * 0.6], [x + w * 0.795, y + h * 0.53], [x + w * 0.84, y + h * 0.6]]);
    g.strokeStyle = '#2a2018';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(x + w * 0.745, y + h * 0.67, h * 0.045, 0, TAU);
    g.stroke();
    for (const [u, s] of [[0.06, 1], [0.1, 0.8], [0.9, 1.1], [0.95, 0.9]]) fillPts(g, '#121610', [[x + w * u - 3 * s, y + h * 0.77], [x + w * u, y + h * (0.77 - 0.16 * s)], [x + w * u + 3 * s, y + h * 0.77]]);
  },
  // Dec 9 (Adrian's pose, eyepatch and hair; the man is no one named): an old soldier in William's oils, aiming his pistol two-handed
  // at you, long hair swept back off his face, a patch over his right eye, a grey greatcoat collar up. Loose strokes, signed "W".
  soldier(g, x, y, w, h) {
    const P = (pts) => pts.map(([u, v]) => [x + u * w, y + v * h]);
    const X = (u) => x + u * w;
    const Y = (v) => y + v * h;
    g.fillStyle = vgrad(g, y, y + h, [[0, '#4a4234'], [0.55, '#2e2a22'], [1, '#1a1814']]);
    g.fillRect(x, y, w, h);
    glow(g, '230,196,140', X(0.3), Y(0.3), w * 0.55, 0.28);
    // His loose background strokes, the brush dragged on the diagonal.
    for (const [u, v, l, c] of [[0.05, 0.12, 0.3, 'rgba(200,176,130,.22)'], [0.62, 0.08, 0.34, 'rgba(170,150,110,.18)'], [0.7, 0.62, 0.3, 'rgba(120,110,90,.2)'], [0.02, 0.5, 0.22, 'rgba(190,160,110,.16)']]) {
      seg(g, c, w * 0.05, [[X(u), Y(v + 0.06)], [X(u + l), Y(v)]]);
    }
    // The greatcoat: broad shoulders, collar turned up, his far arm along to the grip.
    fillPts(g, '#3e423c', P([[0, 1], [0.02, 0.74], [0.16, 0.62], [0.34, 0.58], [0.56, 0.6], [0.76, 0.66], [1, 0.74], [1, 1]]));
    fillPts(g, '#565a50', P([[0.16, 0.62], [0.3, 0.52], [0.36, 0.64], [0.24, 0.76]]));
    fillPts(g, '#4a4e46', P([[0.6, 0.52], [0.54, 0.62], [0.62, 0.7], [0.68, 0.6]]));
    // His near arm comes at you, foreshortened, the sleeve lit on top.
    fillPts(g, '#4c5048', P([[0.46, 0.74], [0.6, 0.6], [0.74, 0.52], [0.84, 0.56], [0.76, 0.68], [0.6, 0.82]]));
    seg(g, 'rgba(220,200,160,.3)', w * 0.03, [[X(0.52), Y(0.7)], [X(0.76), Y(0.54)]]);
    for (const [u, v] of [[0.08, 0.86], [0.3, 0.9]]) seg(g, 'rgba(0,0,0,.25)', w * 0.025, [[X(u), Y(v)], [X(u + 0.12), Y(v - 0.08)]]);
    // Neck, then his head, a square jaw tipped a little down along the sights.
    fillPts(g, '#6e4a36', P([[0.36, 0.48], [0.5, 0.48], [0.5, 0.6], [0.36, 0.6]]));
    const HEAD = P([[0.3, 0.2], [0.54, 0.19], [0.58, 0.33], [0.56, 0.45], [0.48, 0.53], [0.38, 0.53], [0.31, 0.46], [0.28, 0.33]]);
    fillPts(g, '#9c6c52', HEAD);
    // The shadow side of his face, the cheek's hollow, the jaw dark with stubble.
    g.save();
    g.beginPath();
    HEAD.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.clip();
    fillPts(g, 'rgba(60,36,26,.6)', P([[0.47, 0.18], [0.62, 0.18], [0.62, 0.56], [0.44, 0.56], [0.5, 0.42], [0.47, 0.3]]));
    fillPts(g, 'rgba(46,34,28,.55)', P([[0.28, 0.44], [0.6, 0.42], [0.6, 0.56], [0.28, 0.56]]));
    g.restore();
    // The hair: long, parted, swept back off the brow, falling past his jaw on both sides and streaming out behind.
    fillPts(g, '#251b14', P([[0.31, 0.52], [0.24, 0.4], [0.23, 0.24], [0.3, 0.13], [0.44, 0.09], [0.56, 0.12], [0.63, 0.22], [0.62, 0.4], [0.58, 0.5], [0.56, 0.3], [0.5, 0.2], [0.42, 0.2], [0.34, 0.24], [0.3, 0.36]]));
    fillPts(g, '#221811', P([[0.58, 0.14], [0.76, 0.1], [0.92, 0.15], [0.8, 0.2], [0.96, 0.27], [0.78, 0.28], [0.9, 0.36], [0.64, 0.34]]));
    for (const [a, b, c, d, e, f] of [[0.6, 0.16, 0.78, 0.08, 0.97, 0.1], [0.62, 0.28, 0.8, 0.26, 0.98, 0.34], [0.62, 0.22, 0.78, 0.18, 0.93, 0.22], [0.26, 0.3, 0.2, 0.4, 0.24, 0.5]]) {
      curve(g, 'rgba(84,62,44,.85)', w * 0.016, X(a), Y(b), X(c), Y(d), X(e), Y(f));
    }
    // Two loose locks fallen over his brow.
    for (const [a, b, c, d, e, f] of [[0.4, 0.17, 0.35, 0.25, 0.37, 0.31], [0.45, 0.17, 0.47, 0.24, 0.44, 0.29]]) {
      curve(g, '#2e2218', w * 0.02, X(a), Y(b), X(c), Y(d), X(e), Y(f));
    }
    curve(g, 'rgba(210,170,120,.4)', w * 0.014, X(0.3), Y(0.16), X(0.4), Y(0.1), X(0.54), Y(0.13));
    // The patch over his right eye (your left), its strap up across the brow into the hair and back to the temple.
    seg(g, '#100e0c', w * 0.02, [[X(0.29), Y(0.31)], [X(0.36), Y(0.33)], [X(0.57), Y(0.21)]]);
    ell(g, '#120f0c', X(0.36), Y(0.345), w * 0.06, h * 0.035, -0.25);
    ell(g, 'rgba(210,190,160,.3)', X(0.345), Y(0.335), w * 0.022, h * 0.008, -0.25);
    // His left eye narrowed down the barrel under a hard brow; the nose's shadow; the mouth a flat line.
    seg(g, '#24180f', w * 0.03, [[X(0.44), Y(0.315)], [X(0.53), Y(0.335)]]);
    ell(g, '#120c08', X(0.485), Y(0.35), w * 0.03, h * 0.011, 0.1);
    ell(g, 'rgba(230,220,200,.6)', X(0.478), Y(0.348), w * 0.007, h * 0.004);
    seg(g, 'rgba(50,30,22,.7)', w * 0.014, [[X(0.43), Y(0.36)], [X(0.42), Y(0.42)], [X(0.45), Y(0.43)]]);
    seg(g, 'rgba(36,22,16,.85)', w * 0.016, [[X(0.37), Y(0.47)], [X(0.46), Y(0.475)]]);
    // Gloved hands round the grip, the pistol pointed at you: the slide end-on, its muzzle a black hole.
    ell(g, '#1e1a15', X(0.7), Y(0.56), w * 0.12, h * 0.07, -0.4);
    ell(g, '#2a241c', X(0.64), Y(0.6), w * 0.08, h * 0.05, -0.3);
    seg(g, 'rgba(160,140,110,.35)', w * 0.012, [[X(0.62), Y(0.53)], [X(0.74), Y(0.5)]]);
    fillPts(g, '#46484c', P([[0.66, 0.5], [0.78, 0.41], [0.9, 0.43], [0.86, 0.52], [0.72, 0.56]]));
    fillPts(g, '#74767a', P([[0.66, 0.5], [0.78, 0.41], [0.9, 0.43], [0.78, 0.47]]));
    ell(g, '#5e6064', X(0.87), Y(0.47), w * 0.07, h * 0.05);
    ell(g, '#060608', X(0.87), Y(0.47), w * 0.035, h * 0.025);
    seg(g, 'rgba(240,220,180,.5)', w * 0.012, [[X(0.8), Y(0.425)], [X(0.89), Y(0.435)]]);
    // The light he gave it: gold on the lit cheek and brow; his initial bottom right.
    glow(g, '240,200,140', X(0.38), Y(0.3), w * 0.13, 0.2);
    seg(g, 'rgba(200,160,90,.75)', w * 0.012, [[X(0.83), Y(0.9)], [X(0.85), Y(0.95)], [X(0.87), Y(0.92)], [X(0.89), Y(0.95)], [X(0.91), Y(0.9)]]);
  },
};
// A picture on his wall centred at (x, y): the wire to its hook, its shadow, the frame (gilt, oak or black) bevelled lit top-left, the
// picture inside the frame's lip.
function painting(g, x, y, w, h, kind, frame = 'gilt', tilt = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  seg(g, 'rgba(20,16,10,.7)', 0.6, [[-w * 0.3, -h / 2 + 2], [0, -h / 2 - 9], [w * 0.3, -h / 2 + 2]]);
  ell(g, rgb(BR[2]), 0, -h / 2 - 9, 1.2, 1.2);
  for (const [o, al] of [[5, 0.1], [3.5, 0.16], [2, 0.24]]) {
    g.fillStyle = `rgba(0,0,0,${al})`;
    g.fillRect(-w / 2 + o * 0.5, -h / 2 + o, w, h);
  }
  const fw = frame === 'gilt' ? Math.max(3, Math.min(w, h) * 0.1) : 2.4;
  const [dk, md, lt] = frame === 'gilt' ? [BR[0], BR[1], BR[3]] : frame === 'oak' ? [WD[0], WD[1], WD[3]] : [[10, 10, 10], [26, 26, 28], [76, 76, 80]];
  const [l, t, r, b] = [-w / 2, -h / 2, w / 2, h / 2];
  g.fillStyle = rgb(md);
  g.fillRect(l, t, w, h);
  fillPts(g, rgb(lt, 0.85), [[l, t], [r, t], [r - fw, t + fw], [l + fw, t + fw]]);
  fillPts(g, rgb(blend(lt, md, 0.5), 0.85), [[l, t], [l + fw, t + fw], [l + fw, b - fw], [l, b]]);
  fillPts(g, rgb(dk), [[l, b], [r, b], [r - fw, b - fw], [l + fw, b - fw]]);
  fillPts(g, rgb(blend(dk, md, 0.4)), [[r, t], [r, b], [r - fw, b - fw], [r - fw, t + fw]]);
  if (frame === 'gilt') {
    g.strokeStyle = rgb(lt, 0.5);
    g.lineWidth = 0.6;
    g.strokeRect(l + fw * 0.45, t + fw * 0.45, w - fw * 0.9, h - fw * 0.9);
  }
  g.save();
  g.beginPath();
  g.rect(l + fw, t + fw, w - fw * 2, h - fw * 2);
  g.clip();
  PICTURES[kind](g, l + fw, t + fw, w - fw * 2, h - fw * 2);
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.fillRect(l + fw, t + fw, w - fw * 2, 1.4);
  g.fillRect(l + fw, t + fw, 1.2, h - fw * 2);
  g.restore();
  g.restore();
}
// A propeller he carved: two laminated blades with brass tips, a brass hub, its shadow on the plaster.
function propeller(g, x, y, len) {
  const blade = (d) => {
    g.beginPath();
    g.moveTo(x, y - 3);
    g.bezierCurveTo(x + d * len * 0.15, y - 6.5, x + d * len * 0.4, y - 4.5, x + d * len * 0.5, y - 1.5);
    g.quadraticCurveTo(x + d * len * 0.52, y + 1, x + d * len * 0.48, y + 2.5);
    g.bezierCurveTo(x + d * len * 0.35, y + 4.5, x + d * len * 0.15, y + 3, x, y + 3);
    g.closePath();
  };
  g.save();
  g.translate(2.5, 3.5);
  g.fillStyle = 'rgba(0,0,0,.3)';
  for (const d of [-1, 1]) {
    blade(d);
    g.fill();
  }
  g.restore();
  for (const d of [-1, 1]) {
    blade(d);
    g.fillStyle = vgrad(g, y - 6, y + 4, [[0, rgb(WD[3])], [0.45, rgb(WD[2])], [1, rgb(WD[0])]]);
    g.fill();
    g.save();
    blade(d);
    g.clip();
    for (let k = -2; k <= 2; k++) seg(g, k % 2 ? 'rgba(60,36,18,.35)' : 'rgba(220,170,110,.22)', 0.7, [[x, y + k * 1.4], [x + d * len * 0.52, y + k - 1]]);
    g.fillStyle = rgb(BR[2]);
    g.fillRect(d > 0 ? x + len * 0.42 : x - len * 0.53, y - 8, len * 0.11, 14);
    g.restore();
  }
  ell(g, rgb(BR[0]), x, y, 6, 6);
  ell(g, rgb(BR[2]), x - 0.6, y - 0.6, 4.6, 4.6);
  ell(g, rgb(BR[3]), x - 1.4, y - 1.4, 1.6, 1.6);
  for (let k = 0; k < 6; k++) ell(g, rgb(BR[0]), x + Math.cos((k / 6) * TAU) * 3.3, y + Math.sin((k / 6) * TAU) * 3.3, 0.6, 0.6);
}
// A brass wall sconce, its tulip of cream glass lit.
function sconce(g, x, y) {
  ell(g, 'rgba(0,0,0,.3)', x + 1, y + 13, 4, 6);
  ell(g, rgb(BR[0]), x, y + 12, 3.4, 5);
  ell(g, rgb(BR[2]), x - 0.6, y + 11.4, 2.4, 4);
  curve(g, rgb(BR[1]), 1.4, x, y + 12, x + 1.5, y + 7, x, y + 3);
  fillPts(g, 'rgba(250,232,196,.95)', [[x - 5, y - 6], [x + 5, y - 6], [x + 3, y + 3], [x - 3, y + 3]]);
  seg(g, rgb(BR[2]), 1.2, [[x - 3.2, y + 3], [x + 3.2, y + 3]]);
  ell(g, '#fffaec', x, y - 6, 5, 1.2);
  glow(g, '255,220,170', x, y - 4, 26, 0.35, 22);
}
function paintHall(g, R, ceil, yt, yb) {
  const { x0, x1 } = R;
  const r = seeded(6611);
  g.fillStyle = vgrad(g, yt, yb, [[0, rgb([66, 57, 46])], [0.3, rgb([90, 78, 61])], [0.7, rgb([86, 75, 59])], [1, rgb([64, 55, 44])]]);
  g.fillRect(x0 - 30, yt, x1 - x0 + 60, yb - yt);
  for (let k = 0; k < 8; k++) glow(g, k % 2 ? '0,0,0' : '255,240,214', x0 + r() * (x1 - x0), yt + 40 + r() * (yb - yt - 80), 50 + r() * 60, k % 2 ? 0.07 : 0.05, 70 + r() * 60);
  // The cornice under the slab.
  g.fillStyle = vgrad(g, ceil - 4, ceil + 14, [[0, rgb([40, 34, 28])], [0.3, rgb([132, 116, 92])], [0.55, rgb([96, 84, 66])], [0.8, rgb([120, 106, 84])], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(x0 - 30, ceil - 4, x1 - x0 + 60, 18);
  // The panelling round its floor (Dec 5: flat, now his lift stands where the flights raked up it).
  const D = R.y - 50;
  g.fillStyle = rgb(WD[1]);
  g.fillRect(x0 - 30, D, x1 - x0 + 60, yb - D);
  for (let a = x0 + 4; a < x1; a += 40) field(g, a, Math.min(a + 40, x1 + 10), D + 2, D + 2, R.y - 10);
  for (const [c, w, d] of [[rgb(WD[0]), 5, 0], [rgb(WD[2]), 2.4, -0.8], [rgb(WD[3], 0.8), 0.9, -2], ['rgba(0,0,0,.35)', 2, 3.6]]) seg(g, c, w, [[x0 - 30, D + d], [x1 + 30, D + d]]);
  propeller(g, 6700, -128, 96);
  for (const [x, y] of SCONCES) if (x > x0 && x < x1) sconce(g, x, y);
}
// His pictures, in the left stairwell since Dec 5 (Adrian: move the hall's paintings there, its top right): Greg high on the left wall
// over the clock, the pear between the flights by the sconce, three up the upper flight, the big landscape top right in its picture light.
function hallPictures(g) {
  // Greg up on the empty wall left of the peak, over the clock, a little bigger (Adrian, Dec 5; was 36x46 at 2540, -105).
  painting(g, 2452, -318, 44, 56, 'dog');
  painting(g, 2598, -92, 28, 34, 'pear', 'oak');
  painting(g, 2515, -240, 30, 40, 'peak');
  painting(g, 2590, -282, 36, 26, 'engine', 'black', -0.03);
  painting(g, 2665, -330, 26, 32, 'photo', 'oak');
  painting(g, PIC.x, PIC.y, PIC.w, PIC.h, 'vista');
  // The picture light: a brass hood on an arm over the big one, its light down the canvas.
  const py = PIC.y - PIC.h / 2 - 6;
  seg(g, rgb(BR[1]), 1.4, [[PIC.x, py - 8], [PIC.x, py]]);
  ell(g, rgb(BR[0]), PIC.x, py - 8, 2.4, 2.4);
  g.fillStyle = vgrad(g, py - 2, py + 3, [[0, rgb(BR[3])], [0.5, rgb(BR[2])], [1, rgb(BR[0])]]);
  g.fillRect(PIC.x - 22, py - 2, 44, 5);
  seg(g, 'rgba(255,244,214,.9)', 1, [[PIC.x - 20, py + 3.4], [PIC.x + 20, py + 3.4]]);
  glow(g, '255,230,180', PIC.x, py + 18, 50, 0.22, 24);
  // Dec 9: his old soldier between the flights, right of the sconce, in its own picture light.
  painting(g, SOLDIER.x, SOLDIER.y, SOLDIER.w, SOLDIER.h, 'soldier');
  const sy = SOLDIER.y - SOLDIER.h / 2 - 6;
  seg(g, rgb(BR[1]), 1.2, [[SOLDIER.x, sy - 6], [SOLDIER.x, sy]]);
  g.fillStyle = vgrad(g, sy - 2, sy + 3, [[0, rgb(BR[3])], [0.5, rgb(BR[2])], [1, rgb(BR[0])]]);
  g.fillRect(SOLDIER.x - 16, sy - 2, 32, 4);
  seg(g, 'rgba(255,244,214,.9)', 0.9, [[SOLDIER.x - 14, sy + 2.4], [SOLDIER.x + 14, sy + 2.4]]);
  glow(g, '255,230,180', SOLDIER.x, sy + 16, 36, 0.24, 22);
}
function paintWall(g, R) {
  const { x0, x1 } = R;
  const yb = R.y + 30;
  const yt = R.top - 4;
  const r = seeded(x0 * 3 + R.y + 7);
  const ceil = R.top + (R.top === ROOF ? 0 : HM.DECK + 2);
  if (R.k === 'stair' && R.y === L1) return paintHall(g, R, ceil, yt, yb);
  if (R.k === 'rock') {
    // His rock, carved square and braced: the cave becomes his house here.
    g.fillStyle = rgb(ROCK[1]);
    g.fillRect(x0 - 30, yt, x1 - x0 + 60, yb - yt);
    for (let i = 0; i < 18; i++) mass(g, x0 + r() * (x1 - x0), yt + r() * (yb - yt), 60 + r() * 90, 40 + r() * 60, blend(ROCK[1], ROCK[2], r() * 0.5), r);
    for (let x = x0 + 90; x < x1; x += 160) {
      seg(g, rgb(WD[1]), 9, [[x, ceil], [x, R.y]]);
      seg(g, rgb(WD[2], 0.5), 2, [[x - 2, ceil], [x - 2, R.y]]);
    }
    seg(g, rgb(WD[1]), 10, [[x0 - 20, ceil + 6], [x1 + 20, ceil + 6]]);
    cables(g, x0 + 40, x1 + 20, ceil + 20, 3, 11);
    if (R.y === L1) {
      // His generator's cables climbing the rock to the ceiling, clipped every so often, and the damp running down the stone.
      for (let k = 0; k < 4; k++) {
        const x = 1800 + k * 5;
        seg(g, k % 2 ? '#0b0b0c' : '#18181a', 3, [[x, R.y - 70], [x, ceil + 20]]);
      }
      for (let y = R.y - 120; y > ceil + 30; y -= 90) {
        g.fillStyle = rgb(BR[1]);
        g.fillRect(1796, y, 26, 5);
      }
      for (let k = 0; k < 9; k++) {
        const x = x0 + 40 + r() * (x1 - x0 - 80);
        g.fillStyle = vgrad(g, ceil, R.y, [[0, 'rgba(10,14,14,.0)'], [0.4, 'rgba(10,14,14,.28)'], [1, 'rgba(10,14,14,.08)']]);
        g.fillRect(x, ceil + 20, 3 + r() * 5, R.y - ceil - 20);
      }
    }
    g.fillStyle = hgrad(g, x0 - 30, x0 + 260, [[0, 'rgba(6,5,4,1)'], [1, 'rgba(6,5,4,0)']]);
    g.fillRect(x0 - 30, yt, 290, yb - yt);
    return;
  }
  if (R.k === 'forge') {
    // Dec 5 (Adrian: revamp the whole room): the wall's brick laid inside the room only (it ran ragged past its ends), the furnace,
    // its hood and tap block from foundry.js.
    g.save();
    g.beginPath();
    g.rect(x0 - 30, yt, x1 - x0 + 60, yb - yt);
    g.clip();
    brickWall(g, x0 - 30, x1 + 30, yt, yb, 4711, { bw: 26, bh: 10 });
    g.restore();
    g.fillStyle = vgrad(g, yt, yb, [[0, 'rgba(8,6,4,.75)'], [0.5, 'rgba(8,6,4,.35)'], [1, 'rgba(8,6,4,.6)']]);
    g.fillRect(x0 - 30, yt, x1 - x0 + 60, yb - yt);
    FO.paintFurnace(g);
    // The hood's duct across to his vent stack, a fan in it, and the stack going up through the ceiling.
    duct(g, FURNACE - 30, R.y - 244, STACK, R.y - 244, 15);
    duct(g, STACK, ceil, STACK, R.y - 228, 18);
    fillPts(g, rgb(ST[2]), [[STACK - 22, R.y - 262], [STACK + 22, R.y - 262], [STACK + 18, R.y - 226], [STACK - 18, R.y - 226]]);
    fanRing(g, 5300, R.y - 244);
    // Tongs and hammers on a rack over the anvil.
    small(g, 4790, R.y - 110, 0.5, (c) => toolBoard(c, 0, 0, 120, 70, 61));
    pipe(g, x0 - 30, x1 + 30, ceil + 20, 6, [92, 70, 50], 81);
    return;
  }
  if (R.k === 'pattern' || R.k === 'loft') {
    // Where he lives: panelling low, warm plaster above, a picture rail. Dec 1: the panelling waist high for you (was 70, your height).
    const rail = R.y - 34;
    g.fillStyle = rgb(R.k === 'pattern' ? [92, 80, 62] : [70, 58, 44]);
    g.fillRect(x0 - 30, yt, x1 - x0 + 60, rail - yt);
    for (let x = x0 - 30; x < x1 + 30; x += 46) {
      g.fillStyle = rgb(blend(WD[1], WD[2], 0.3 + h2(x, 3) * 0.4));
      g.fillRect(x + 1, rail, 44, yb - rail);
      g.strokeStyle = rgb(WD[0], 0.7);
      g.lineWidth = 1.2;
      g.strokeRect(x + 6, rail + 6, 34, R.y - rail - 12);
    }
    g.fillStyle = rgb(WD[3]);
    g.fillRect(x0 - 30, rail - 3, x1 - x0 + 60, 4);
    girder(g, x0 - 30, x1 + 30, ceil - 6);
    if (R.k === 'pattern') {
      // Dec 5 (Adrian: no reason for a kitchen; his pick, a pattern shop): where he makes the forge's patterns. Tins of shellac and
      // glue, a clock, the radio's shelf, his drawings of the castings at your eye.
      shelf(g, 5720, 5900, rail - 40, 31);
      shelf(g, 6000, 6160, rail - 56, 32);
      clock(g, 6520, rail - 50, 8);
      for (const [x, y, k] of [[5836, R.y - 150, 'gear'], [5874, R.y - 142, 'camera'], [6440, R.y - 150, 'gear'], [6478, R.y - 146, 'gear']]) {
        g.fillStyle = rgb(WD[0]);
        g.fillRect(x - 2, y - 2, 32, 25);
        blueprint(g, x, y, 28, 21, r, k);
      }
      // His sweep templates on nails over the bench: thin board cut to a casting's profile, a hole to hang it by.
      for (const [x, w, h, k] of [[6068, 34, 22, 0], [6110, 22, 34, 1], [6144, 40, 18, 2]]) {
        const y = R.y - 160;
        g.fillStyle = rgb(blend(PINE[2], WD[1], 0.25));
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + w, y);
        if (k === 0) g.quadraticCurveTo(x + w, y + h, x, y + h);
        else if (k === 1) g.bezierCurveTo(x + w, y + h * 0.3, x, y + h * 0.7, x + w * 0.8, y + h);
        else g.lineTo(x + w * 0.8, y + h), g.lineTo(x + w * 0.45, y + h * 0.5), g.lineTo(x + w * 0.2, y + h);
        g.lineTo(x, y + h);
        g.closePath();
        g.fill();
        seg(g, rgb(PINE[0]), 0.8, [[x, y + 0.4], [x + w, y + 0.4]]);
        ell(g, '#1a1410', x + 5, y + 4, 1.4, 1.4);
        ell(g, rgb(ST[4]), x + 5, y + 3, 0.8, 0.8);
      }
      // His contraction rule on a nail, boxwood, a little longer than a true one.
      g.fillStyle = '#d6c08a';
      g.fillRect(5928, R.y - 160, 4, 62);
      for (let y = R.y - 156; y < R.y - 100; y += 3) seg(g, 'rgba(40,30,18,.55)', 0.5, [[5928, y], [5929.6 + ((y & 6) ? 0 : 1.4), y]]);
      // Finished patterns, two long shelves the length of it under the ceiling, and the board of their sums.
      const hy = ceil + 34;
      for (const y of [hy, hy + 28]) patternShelf(g, 5700, 6570, y, y + 4501);
      small(g, 5740, R.y - 172, 0.6, (c) => chalkboard(c, 0, 0, 104, 76, 4502, 'shrink'));
    } else {
      // Dec 1 (Adrian: a genius's house): his study. Books floor to ceiling with the library ladder, the chalkboard of his gear sums,
      // a cork board of sketches over the desk, a low case behind his armchair with his puzzles and models on it, books over that.
      bookcase(g, 4734, 4914, ceil + 6, R.y, 4401);
      ladder(g, 4740, 4908, 4890, R.y, ceil + 44);
      small(g, 4952, R.y - 272, 0.75, (c) => chalkboard(c, 0, 0, 124, 96, 4402, 'gears'));
      small(g, 5100, R.y - 266, 0.7, (c) => corkBoard(c, 0, 0, 118, 80, 4403));
      // A case about your height, his small things on it at your eye.
      const ty = R.y - 58;
      bookcase(g, 5236, 5462, ty, R.y, 4404, 20, 4);
      const on = ty - 2;
      puzzleCube(g, 5248, on, 4.5, 2, 1, false);
      puzzleCube(g, 5257, on, 5.5, 3, 2);
      puzzleCube(g, 5268, on, 7, 4, 3);
      small(g, 5330, on, 0.5, orrery);
      small(g, 5392, on, 0.45, cradle);
      for (const y of [R.y - 150, R.y - 258, R.y - 236]) bookShelf(g, 5236, 5462, y, y + 4406);
      bookcase(g, 5476, 5548, ceil + 6, R.y, 4405);
      blueprint(g, 4960, R.y - 182, 54, 40, r, 'turret');
      // His vent stack up through the loft, a fan pulling the forge's air past.
      duct(g, STACK, ceil - 8, STACK, R.y + 30, 18);
      fanRing(g, STACK, R.y - 200);
    }
    return;
  }
  if (R.k === 'watch') {
    // Dec 5 (Adrian): his watch room cleared for the laser run (drawn live); bare plate, and his stack's last length to the roof.
    plates(g, x0 - 30, x1 + 30, yt, yb, [[26, 30, 34], [50, 56, 62], [74, 80, 86], [104, 110, 116], [150, 156, 160]], 77, 90);
    girder(g, x0 - 30, x1 + 30, ceil);
    duct(g, STACK, ceil, STACK, R.y + 30, 18);
    fanRing(g, STACK, R.y - 196);
    return;
  }
  // Dec 5 (Adrian): the turret bench is his control room now (servers.js; industrial, not servers).
  if (R.k === 'range') return SV.paintServerWall(g, R, ceil, { plates, girder, rivets });
  // Dec 9 (Adrian: upgrade the machine shop): its own wall, machineshop.js; its columns stand on the floor, drawn live.
  if (R.k === 'shop') return MS.paintShopWall(g, R, ceil, { girder, cables, toolBoard, small });
  // The works: riveted plate, columns, girder, pipes, his cables.
  plates(g, x0 - 30, x1 + 30, yt, yb, R.k === 'lock' ? [[30, 32, 36], [60, 63, 68], [84, 88, 92], [116, 120, 124], [160, 164, 166]] : R.k === 'lab' ? [[22, 26, 28], [44, 50, 54], [64, 72, 76], [100, 110, 112], [150, 160, 160]] : R.k === 'range' || R.k === 'stair' ? CO : ST, x0 + R.y, R.k === 'range' ? 70 : 110);
  girder(g, x0 - 30, x1 + 30, ceil);
  // Nov 30 (/rate: plain plate, walls meeting floors on a bare line): water stains down from the ceiling's seams, grime rising
  // from the floor, then a bolted kick plate along the foot that the floor runs into.
  for (let x = x0 + r() * 120; x < x1; x += 90 + r() * 160) {
    const len = 60 + r() * 160;
    g.fillStyle = vgrad(g, ceil, ceil + len, [[0, 'rgba(14,16,14,.35)'], [1, 'rgba(14,16,14,0)']]);
    g.fillRect(x, ceil, 4 + r() * 10, len);
  }
  g.fillStyle = vgrad(g, R.y - 120, R.y, [[0, 'rgba(10,8,6,0)'], [1, 'rgba(10,8,6,.45)']]);
  g.fillRect(x0 - 30, R.y - 120, x1 - x0 + 60, 120);
  g.fillStyle = vgrad(g, R.y - 26, R.y + 30, [[0, rgb(ST[3])], [0.06, rgb(ST[2])], [0.5, rgb(ST[1])], [1, rgb(ST[0])]]);
  g.fillRect(x0 - 30, R.y - 26, x1 - x0 + 60, 56);
  seg(g, 'rgba(240,236,226,.25)', 1, [[x0 - 30, R.y - 25.4], [x1 + 30, R.y - 25.4]]);
  rivets(g, x0 - 30, x1 + 30, R.y - 18, 22);
  for (let x = x0 + r() * 80; x < x1; x += 70 + r() * 120) ell(g, 'rgba(0,0,0,.25)', x, R.y - 8 - r() * 10, 14 + r() * 20, 2 + r() * 2);
  // Dec 2: no column through the garage's pegboard and bench (it ran down their middle).
  for (let x = x0 + 20; x < x1; x += 280) if (!(R.k === 'garage' && Math.abs(x - 2600) < 90)) column(g, x, ceil + 14, R.y);
  pipe(g, x0 - 30, x1 + 30, ceil + 30, 4, [120, 84, 46], x0);
  cables(g, x0 - 30, x1 + 30, ceil + 22, 3, x0 + 1);
  if (R.k === 'garage') {
    // Dec 1: his pegboards at your size (a wrench was as long as you), over the bench.
    // Dec 2 (Adrian: revamp it): raised clear of the bench lamp, the lamp's warm pool on the plate, an outlet its cord runs from,
    // and the camera he's building pinned up beside his tools.
    glow(g, '255,206,140', 2606, R.y - 58, 120, 0.2, 80);
    small(g, 2550, R.y - 116, 0.5, (c) => toolBoard(c, 0, 0, 200, 66, 21));
    blueprint(g, 2662, R.y - 114, 34, 26, seeded(2662), 'camera');
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(2665, R.y - 64, 11, 15);
    g.fillStyle = vgrad(g, R.y - 66, R.y - 52, [[0, rgb(ST[4])], [0.3, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(2663, R.y - 66, 11, 15);
    for (const yy of [R.y - 62, R.y - 56]) ell(g, '#0c0c0d', 2668.5, yy, 1.6, 1.2);
    curve(g, '#101012', 1.4, 2668.5, R.y - 56, 2664, R.y - 18, 2626, R.y - 22);
    // How the car got down here (Nov 30, Adrian's pick): a vehicle lift shaft up through the mountain, its platform parked high on
    // its chains, guide rails, a hazard sill, the call box.
    const a = 2095;
    const b = 2355;
    // Dec 2 (Adrian: the garage's background, fix its textures): the shaft's back wall is poured concrete in lifts, tie holes in
    // rows, stains down from each pour line, the room's light reaching in low; steel angle bracing with a gusset where it crosses;
    // T-section guide rails on bolted brackets; his counterweight up on its cable.
    g.fillStyle = vgrad(g, ceil, R.y, [[0, '#040405'], [0.5, '#0c0d0e'], [0.85, '#17181a'], [1, '#202123']]);
    g.fillRect(a, ceil, b - a, R.y - ceil);
    for (let y = ceil + 34; y < R.y - 4; y += 48) {
      seg(g, 'rgba(0,0,0,.55)', 1.4, [[a, y], [b, y]]);
      seg(g, 'rgba(210,206,196,.07)', 1, [[a, y + 1.6], [b, y + 1.6]]);
      for (let x = a + 26 + ((y / 48) % 2) * 20; x < b - 10; x += 44) {
        ell(g, 'rgba(0,0,0,.5)', x, y + 24, 1.8, 1.8);
        ell(g, 'rgba(210,206,196,.06)', x + 0.6, y + 25.4, 1.6, 0.8);
      }
      for (let x = a + r() * 40; x < b; x += 30 + r() * 60) {
        const len = 12 + r() * 34;
        g.fillStyle = vgrad(g, y, y + len, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
        g.fillRect(x, y + 1, 2 + r() * 6, len);
      }
    }
    // The bracing: angle steel, its lit edge, a gusset plate riveted at each crossing. Dec 2 (Adrian: the metals aren't connecting):
    // it stopped short of the rails and each panel short of the next; now it runs joint to joint, its ends under the rails' gussets.
    for (const x of [a + 14, b - 24]) {
      g.fillStyle = rgb(ST[0]);
      g.fillRect(x, ceil, 10, R.y - ceil);
    }
    for (let y = ceil + 40; y < R.y - 60; y += 110) {
      for (const [p, q] of [[[a + 19, y], [b - 19, y + 110]], [[b - 19, y], [a + 19, y + 110]]]) {
        seg(g, '#0a0a0b', 5, [p, q]);
        seg(g, rgb(ST[2]), 3.4, [p, q]);
        seg(g, rgb(ST[4], 0.55), 0.9, [[p[0], p[1] - 1.2], [q[0], q[1] - 1.2]]);
      }
      const mx = (a + b) / 2;
      const my = y + 55;
      fillPts(g, rgb(ST[2]), [[mx, my - 11], [mx + 12, my], [mx, my + 11], [mx - 12, my]]);
      seg(g, rgb(ST[4], 0.4), 0.8, [[mx - 12, my], [mx, my - 11], [mx + 12, my]]);
      for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) ell(g, rgb(ST[0]), mx + dx, my + dy, 1.3, 1.3);
    }
    // His counterweight: a stack of cast plates in a frame, high on its cable.
    const cw = R.y - 380;
    seg(g, '#0c0c0d', 1.6, [[a + 40, ceil - 200], [a + 40, cw]]);
    g.fillStyle = hgrad(g, a + 30, a + 50, [[0, '#0c0d0e'], [0.35, '#3a3d40'], [1, '#101112']]);
    g.fillRect(a + 30, cw, 20, 64);
    for (let y = cw + 6; y < cw + 60; y += 8) seg(g, 'rgba(0,0,0,.6)', 1, [[a + 31, y], [a + 49, y]]);
    // The guide rails: a dark flange on the wall, the lit blade, a bracket bolted every so often.
    for (const x of [a + 14, b - 24]) {
      g.fillStyle = hgrad(g, x + 3, x + 7, [[0, rgb(ST[2])], [0.45, rgb(ST[4])], [1, rgb(ST[1])]]);
      g.fillRect(x + 3, ceil, 4, R.y - ceil);
      for (let y = ceil + 91; y < R.y - 10; y += 110) {
        g.fillStyle = vgrad(g, y, y + 8, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
        g.fillRect(x - 3, y, 16, 8);
        ell(g, rgb(BR[2]), x, y + 4, 1.2, 1.2);
        ell(g, rgb(BR[2]), x + 10, y + 4, 1.2, 1.2);
      }
      // The gusset at each joint, over the rail and the braces' ends, pointing into the shaft.
      const s = x === a + 14 ? 1 : -1;
      const c = x + 5;
      for (let y = ceil + 40; y < R.y; y += 110) {
        const plate = [[-8, -15], [8, -15], [25, -5], [25, 5], [8, 15], [-8, 15]].map(([dx, dy]) => [c + s * dx, y + dy]);
        fillPts(g, 'rgba(0,0,0,.5)', plate.map(([qx, qy]) => [qx + 1, qy + 2]));
        fillPts(g, vgrad(g, y - 15, y + 15, [[0, rgb(ST[3])], [0.4, rgb(ST[2])], [1, rgb(ST[1])]]), plate);
        seg(g, rgb(ST[4], 0.5), 0.8, plate.slice(0, 3));
        for (const [dx, dy] of [[-4, -10], [-4, 10], [6, -9], [6, 9], [20, 0]]) ell(g, rgb(BR[2]), c + s * dx, y + dy, 1.2, 1.2);
      }
    }
    const py = R.y - 262;
    for (const x of [a + 30, b - 30]) chain(g, x, ceil - 200, py);
    g.fillStyle = vgrad(g, py, py + 18, [[0, rgb(ST[4])], [0.3, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(a + 8, py, b - a - 16, 18);
    for (let x = a + 8, k = 0; x < b - 8; x += 12, k++) fillPts(g, k % 2 ? rgb(BR[2]) : '#101010', [[x, py + 18], [x + 12, py + 18], [x + 6, py + 26], [x - 6, py + 26]]);
    glow(g, '0,0,0', (a + b) / 2, py + 60, 120, 0.5, 40);
    for (const x of [a - 10, b + 2]) {
      g.fillStyle = hgrad(g, x, x + 10, [[0, rgb(ST[1])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
      g.fillRect(x, ceil, 10, R.y - ceil);
      rivets(g, x, x + 10, R.y - 160, 5);
    }
    for (let x = a, k = 0; x < b; x += 14, k++) fillPts(g, k % 2 ? rgb(BR[2]) : '#121212', [[x, R.y - 12], [x + 14, R.y - 12], [x + 8, R.y], [x - 6, R.y]]);
    // The call box: its conduit up, a bevelled steel case, a red and a brass button in their collars, a key switch.
    seg(g, '#0c0c0d', 3, [[b + 29, ceil + 30], [b + 29, R.y - 132]]);
    g.fillStyle = vgrad(g, R.y - 132, R.y - 94, [[0, rgb(ST[3])], [0.15, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(b + 17, R.y - 132, 24, 38);
    seg(g, 'rgba(240,236,226,.25)', 1, [[b + 17, R.y - 131.4], [b + 41, R.y - 131.4]]);
    for (const [y, c] of [[R.y - 120, RED], [R.y - 108, BR[2]]]) {
      ell(g, '#08090a', b + 29, y, 4.6, 4.6);
      ell(g, rgb(c), b + 29, y, 3.2, 3.2);
      ell(g, 'rgba(255,240,220,.45)', b + 28, y - 1.2, 1.2, 0.9);
    }
    ell(g, rgb(ST[4]), b + 29, R.y - 99, 2, 2);
    seg(g, '#08090a', 0.9, [[b + 29, R.y - 100.6], [b + 29, R.y - 97.4]]);
  } else if (R.k === 'store') {
    // Racks to the ceiling (Dec 1, Adrian: boxes ran past their shelves, all alike): perforated posts, a brass beam per shelf, the
    // bay's shadow behind, and each shelf filled from post to post with only what fits (storeItem).
    for (let x = x0 + 30; x < x1 - 40; x += 170) {
      for (let y = R.y - 50; y > ceil + 20; y -= 52) {
        g.fillStyle = vgrad(g, y - 47, y, [[0, 'rgba(0,0,0,.34)'], [1, 'rgba(0,0,0,.12)']]);
        g.fillRect(x + 3, y - 47, 144, 47);
        let bx = x + 5 + r() * 5;
        while (bx < x + 140) {
          const w = storeItem(g, bx, y, x + 146 - bx, r);
          if (!w) break;
          bx += w + 1.5 + r() * 4 + (r() < 0.12 ? 10 + r() * 16 : 0);
        }
        g.fillStyle = vgrad(g, y, y + 5, [[0, rgb(BR[3])], [0.3, rgb(BR[2])], [1, rgb(BR[0])]]);
        g.fillRect(x, y, 150, 5);
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(x + 3, y + 5, 144, 3);
      }
      for (const px of [x, x + 150]) {
        g.fillStyle = hgrad(g, px - 3, px + 3, [[0, rgb(ST[1])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
        g.fillRect(px - 3, ceil + 10, 6, R.y - ceil - 10);
        g.fillStyle = 'rgba(0,0,0,.6)';
        for (let hy = ceil + 18; hy < R.y - 8; hy += 9) g.fillRect(px - 1, hy, 2, 3.5);
        g.fillStyle = rgb(ST[1]);
        g.fillRect(px - 6, R.y - 4, 12, 4);
      }
    }
  } else if (R.k === 'stair') {
    for (const px of [x0 + 40, x0 + 52]) pipe(g, px - 3, px + 3, ceil, 3, [120, 84, 46], px);
    for (const px of [x0 + 40, x0 + 52]) {
      g.fillStyle = vgrad(g, 0, 1, [[0, rgb([120, 84, 46])], [1, rgb([120, 84, 46])]]);
      g.fillStyle = hgrad(g, px - 4, px + 4, [[0, rgb([60, 40, 22])], [0.4, rgb([150, 108, 60])], [1, rgb([50, 34, 20])]]);
      g.fillRect(px - 4, ceil, 8, R.y - ceil);
    }
    g.fillStyle = rgb(ST[1]);
    g.fillRect(x1 - 90, R.y - 150, 44, 60);
    rivets(g, x1 - 88, x1 - 48, R.y - 146, 8);
    seg(g, rgb(BR[2]), 2, [[x1 - 68, R.y - 132], [x1 - 60, R.y - 112]]);
    for (const [x, y] of SCONCES) if (x > x0 && x < x1) sconce(g, x, y);
    hallPictures(g);
  } else if (R.k === 'lab') {
    for (const x of [x0 + 100, x1 - 170]) blueprint(g, x, R.y - 160, 70, 50, r, 'camera');
  } else if (R.k === 'lock') {
    // Bulkhead: heavier plate, a gold warning band at the shutters' frames.
    for (const s of HM.LOCKDOWN.shutters) {
      for (const d of [-1, 1]) {
        g.fillStyle = hgrad(g, s.x + d * 22 - 4, s.x + d * 22 + 4, [[0, rgb(ST[1])], [0.5, rgb(ST[3])], [1, rgb(ST[1])]]);
        g.fillRect(s.x + d * 22 - 4, ceil + 30, 8, R.y - ceil - 30);
      }
      g.fillStyle = vgrad(g, ceil, ceil + 32, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
      g.fillRect(s.x - 30, ceil + 2, 60, 30);
      rivets(g, s.x - 28, s.x + 28, ceil + 8, 8);
      for (let k = 0; k < 6; k++) fillPts(g, k % 2 ? rgb(BR[2]) : rgb(ST[0]), [[s.x - 30 + k * 10, ceil + 32], [s.x - 20 + k * 10, ceil + 32], [s.x - 24 + k * 10, ceil + 26], [s.x - 34 + k * 10, ceil + 26]]);
    }
    // Dec 6: his door at the road's end became his lift (drawn live, `drawTopLift`), just past this wall's end.
  }
}
const wallArt = (R) => baked(`hw-wall${R.x0},${R.y}`, [R.x0 - 40, R.top - 10, R.x1 - R.x0 + 80, R.y + 50 - R.top], (g) => paintWall(g, R));

// ---------- The mountain behind it all, and his garden's cavern ----------
const MOUNT_Z = 70;
const MT_W = 700;
function mountTile(i) {
  return baked(`hw-mt${i}`, [i * MT_W - 30, TOP, MT_W + 60, 760 - TOP], (g) => {
    const x0 = i * MT_W - 30;
    const r = seeded(i * 31 + 5);
    g.fillStyle = vgrad(g, TOP, 760, [[0, '#0a0908'], [0.45, '#17140f'], [1, '#050404']]);
    g.fillRect(x0, TOP, MT_W + 60, 760 - TOP);
    // Big faces of rock in a few tones, leaning one way, never a grid.
    for (let k = 0; k < 30; k++) mass(g, x0 + r() * (MT_W + 60), TOP + 20 + r() * (600 - TOP), 120 + r() * 200, 80 + r() * 140, blend(ROCK[1], ROCK[2], r() * 0.6), r, 0.08);
  });
}
// The cavern behind his garden (Dec 1, the kitchen garden pass: one carved wall, garden.js), the pump's pipe along its foot behind
// the ferns (its climb and its run to the tank are drawn nearer).
const caveArt = () =>
  baked('hw-cave', [HM.GARDEN[0] - 80, TOP, HM.GARDEN[1] - HM.GARDEN[0] + 160, 460 - TOP], (g) => {
    GD.paintCavern(g, HM.GARDEN[0] - 80, HM.GARDEN[1] + 80, TOP, 460, CRACK, () => {
      g.fillStyle = vgrad(g, LAWN - 14, LAWN - 6, [[0, rgb(ST[1])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
      g.fillRect(4040, LAWN - 14, PIPE_WALL - 4040 + 6, 8);
      // His waterfall's rock, behind the wall too.
      FL.paintFallRock(g);
    });
    FL.paintLake(g);
  });

// ---------- Floors as blocks (mossart.js), each look its own top and front ----------
function concreteTop(g, p) {
  const r = seeded(p.x0 * 3 + p.y);
  const T = D;
  g.fillStyle = vgrad(g, 0, T, [[0, rgb(CO[1])], [0.5, rgb(CO[2])], [1, rgb(CO[3])]]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, T);
  // Big slabs poured in bays, a joint between, oil and tyre marks where he works.
  for (let x = p.x0 + 60 + r() * 60; x < p.x1; x += 150 + r() * 60) seg(g, rgb(CO[0], 0.5), 1, [[x, 0], [x + 2, T]]);
  for (let k = 0; k < p.w / 160; k++) ell(g, 'rgba(14,12,10,.22)', p.x0 + r() * p.w, T * (0.3 + r() * 0.5), 20 + r() * 40, 2 + r() * 3);
  if (p.look === 'pit') for (let x = p.x0; x < p.x1; x += 40) seg(g, 'rgba(0,0,0,.2)', 2, [[x, 0], [x, T]]);
  // Oil where his car stands and drips (Nov 30, wear): a black pool with a sheen, tracks out of it.
  if (p.x0 <= 2500 && p.x1 >= 2320) {
    for (const [x, w] of [[2380, 46], [2440, 30], [2560, 22]]) {
      if (x < p.x0 || x > p.x1) continue;
      ell(g, 'rgba(8,7,6,.55)', x, T * 0.55, w, T * 0.22);
      ell(g, 'rgba(150,144,124,.1)', x - w * 0.2, T * 0.5, w * 0.5, T * 0.08);
    }
    for (let x = Math.max(p.x0, 2500); x < Math.min(p.x1, 2800); x += 26) ell(g, 'rgba(8,7,6,.18)', x, T * (0.35 + 0.3 * ((x / 26) % 2)), 9, 1.6);
  }
  g.fillStyle = vgrad(g, 0, 8, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, 8);
  g.fillStyle = vgrad(g, T - 6, T, [[0, 'rgba(255,240,210,0)'], [1, 'rgba(255,240,210,.22)']]);
  g.fillRect(p.x0 - 2, T - 6, p.w + 4, 6);
}
function steelTop(g, p) {
  const T = D;
  g.fillStyle = vgrad(g, 0, T, [[0, rgb(ST[1])], [0.5, rgb(ST[2])], [1, rgb(ST[3])]]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, T);
  // Tread plate: short raised bars in a herringbone, worn bright down the middle where he walks.
  for (let y = 2; y < T; y += 5) for (let x = p.x0 + ((y / 5) % 2) * 5; x < p.x1; x += 10) seg(g, (y / 5) % 2 ? 'rgba(150,156,160,.22)' : 'rgba(0,0,0,.25)', 1, [[x, y], [x + 3, y + 1.6]]);
  g.fillStyle = vgrad(g, T * 0.35, T * 0.7, [[0, 'rgba(220,214,200,0)'], [0.5, 'rgba(220,214,200,.1)'], [1, 'rgba(220,214,200,0)']]);
  g.fillRect(p.x0, T * 0.35, p.w, T * 0.35);
  for (let x = p.x0 + 80; x < p.x1; x += 160) seg(g, rgb(ST[0], 0.7), 1, [[x, 0], [x, T]]);
  // Dec 9: gold and black along the gear pit's edges, worn where he steps over.
  for (const [a, b] of [[MS.PIT.x0 - 12, MS.PIT.x0], [MS.PIT.x1, MS.PIT.x1 + 12]]) if (p.y === L1 && a < p.x1 && b > p.x0) MS.hazard(g, a, 0, b - a, T, 4, 0.7);
  g.fillStyle = vgrad(g, T - 5, T, [[0, 'rgba(255,236,200,0)'], [1, 'rgba(255,236,200,.28)']]);
  g.fillRect(p.x0 - 2, T - 5, p.w + 4, 5);
}
function boardsTop(g, p) {
  const r = seeded(p.x0 + 9);
  const T = D;
  const par = p.look === 'parquet';
  g.fillStyle = rgb(WD[2]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, T);
  if (par) {
    for (let y = 0; y < T; y += 6) for (let x = p.x0 - 12 + ((y / 6) % 2) * 6; x < p.x1; x += 12) {
      fillPts(g, rgb(blend(WD[1], WD[3], 0.25 + h2(x, y) * 0.45)), [[x, y], [x + 6, y], [x + 12, y + 6], [x + 6, y + 6]]);
    }
  } else
    for (let y = 0; y < T; y += T / 6) {
      for (let x = p.x0 - r() * 80; x < p.x1; ) {
        const w = 60 + r() * 90;
        g.fillStyle = rgb(blend(WD[1], WD[3], 0.3 + r() * 0.45));
        g.fillRect(x + 0.6, y + 0.5, w - 1.2, T / 6 - 1);
        x += w;
      }
    }
  // A rug where he sits, and the boards' polish under his lamps.
  if (!par) {
    g.fillStyle = rgb([92, 32, 24]);
    g.fillRect(5960, 4, 240, T - 8);
    g.strokeStyle = rgb(BR[2], 0.7);
    g.lineWidth = 1.4;
    g.strokeRect(5966, 7, 228, T - 14);
  }
  g.fillStyle = vgrad(g, 0, 7, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, 7);
  g.fillStyle = vgrad(g, T - 5, T, [[0, 'rgba(255,230,190,0)'], [1, 'rgba(255,230,190,.3)']]);
  g.fillRect(p.x0 - 2, T - 5, p.w + 4, 5);
}
// The front of a built floor: a nosing (steel angle, brass on his own storeys), then what holds it up.
function builtFace(g, p, xa, xb, foot) {
  const deck = foot - p.y < 60;
  const wood = p.look === 'boards' || p.look === 'parquet';
  // The nosing, its crest the brightest line in the room, dulling and brightening along it.
  g.fillStyle = vgrad(g, p.y, p.y + 6, [[0, wood ? rgb(BR[3]) : rgb(ST[4])], [0.4, wood ? rgb(BR[2]) : rgb(ST[3])], [1, rgb(ST[1])]]);
  g.fillRect(xa, p.y, xb - xa, 6);
  for (let x = xa; x < xb; x += 40) glow(g, '255,240,210', x + 20, p.y + 1, 24, 0.12 + 0.1 * vn(x / 90, 7), 2);
  if (deck) {
    // A storey's thickness (Nov 30, Adrian: thicker): the poured slab with its board marks, the steel beam it sits on, rivets, and
    // under it the joists running back into the dark between, the ceiling of the room below.
    const r = seeded(p.x0 + 17);
    const sb = p.y + 24;
    g.fillStyle = vgrad(g, p.y + 6, sb, [[0, rgb(wood ? WD[1] : CO[3])], [0.6, rgb(wood ? WD[0] : CO[2])], [1, rgb(CO[1])]]);
    g.fillRect(xa, p.y + 6, xb - xa, sb - p.y - 6);
    for (let x = xa + r() * 60; x < xb; x += 60 + r() * 70) seg(g, 'rgba(0,0,0,.18)', 1, [[x, p.y + 7], [x + 1, sb - 1]]);
    const bb = sb + 18;
    g.fillStyle = vgrad(g, sb, bb, [[0, rgb(ST[4])], [0.12, rgb(ST[3])], [0.5, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(xa, sb, xb - xa, bb - sb);
    rivets(g, xa, xb, sb + 9, 18);
    g.fillStyle = vgrad(g, bb, foot, [[0, '#0b0b0c'], [1, '#050506']]);
    g.fillRect(xa, bb, xb - xa, foot - bb);
    for (let x = xa + 22; x < xb; x += 44) {
      g.fillStyle = hgrad(g, x - 7, x + 7, [[0, rgb(ST[0])], [0.35, rgb(ST[2])], [1, rgb(ST[0])]]);
      g.fillRect(x - 7, bb, 14, foot - bb);
      seg(g, rgb(ST[3], 0.6), 1, [[x - 7, foot - 1], [x + 7, foot - 1]]);
    }
    seg(g, rgb(ST[4], 0.3), 1, [[xa, sb + 0.5], [xb, sb + 0.5]]);
    return;
  }
  // A ground floor (Dec 9, the machine shop's pass: a poured face down into the dark read as one empty slab): a poured footing, its
  // pour line and form ties, rust run down from the nosing's bolts, set on his mountain's rock (it's a cave), the rock dying into
  // the dark. The rock is laid on one grid for the whole storey, so two floors' fronts (and the pit's) meet with no seam.
  const r = seeded(p.x0 + 3);
  const fy = p.y + 46;
  const wob = (x) => 2.4 * Math.sin(x / 37 + 1.3) + 1.6 * Math.sin(x / 13.7);
  g.fillStyle = vgrad(g, fy - 8, foot, [[0, rgb(ROCK[2])], [0.25, rgb(ROCK[1])], [1, '#030303']]);
  g.fillRect(xa, fy - 8, xb - xa, foot - fy + 8);
  g.save();
  g.beginPath();
  g.rect(xa, fy - 8, xb - xa, foot - fy + 8);
  g.clip();
  for (let cx = Math.floor((xa - 90) / 76); cx * 76 < xb + 90; cx++) {
    for (let cy = 0; cy < 4; cy++) {
      const x = cx * 76 + h2(cx, cy * 7 + 1) * 60;
      const y = L1 + 60 + cy * 52 + h2(cx, cy * 7 + 2) * 30;
      if (y < fy - 10) continue;
      mass(g, x, y, 70 + h2(cx, cy * 7 + 3) * 70, 40 + h2(cx, cy * 7 + 4) * 34, blend(ROCK[1], ROCK[3], h2(cx, cy * 7 + 5) * 0.55 * (1 - cy / 4)), seeded(cx * 31 + cy * 7 + 11), 0.1);
    }
  }
  g.fillStyle = vgrad(g, fy, foot, [[0, 'rgba(3,3,3,0)'], [0.35, 'rgba(3,3,3,.45)'], [1, 'rgba(3,3,3,1)']]);
  g.fillRect(xa, fy, xb - xa, foot - fy);
  g.restore();
  // The footing: its foot wanders where it was poured onto the rock, the shade under it.
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.beginPath();
  g.moveTo(xa, fy);
  for (let x = xa; x <= xb + 4; x += 4) g.lineTo(x, fy + 5 + wob(x));
  g.lineTo(xb, fy);
  g.fill();
  g.fillStyle = vgrad(g, p.y + 6, fy + 4, [[0, rgb(CO[2])], [0.6, rgb(CO[1])], [1, rgb(blend(CO[1], CO[0], 0.6))]]);
  g.beginPath();
  g.moveTo(xa, p.y + 6);
  g.lineTo(xb, p.y + 6);
  for (let x = xb; x >= xa - 4; x -= 4) g.lineTo(x, fy + wob(x));
  g.fill();
  seg(g, 'rgba(0,0,0,.18)', 1, [[xa, p.y + 26], [xb, p.y + 26.5]]);
  seg(g, 'rgba(210,204,190,.06)', 1, [[xa, p.y + 27.5], [xb, p.y + 28]]);
  for (let x = xa + 18 + r() * 30; x < xb - 6; x += 52 + r() * 16) {
    ell(g, 'rgba(0,0,0,.45)', x, p.y + 36, 1.7, 1.7);
    ell(g, 'rgba(210,204,190,.07)', x + 0.5, p.y + 37.4, 1.5, 0.7);
  }
  for (let x = xa + 30 + r() * 80; x < xb; x += 110 + r() * 120) {
    const len = 16 + r() * 22;
    g.fillStyle = vgrad(g, p.y + 6, p.y + 6 + len, [[0, 'rgba(96,52,24,.32)'], [1, 'rgba(96,52,24,0)']]);
    g.beginPath();
    g.moveTo(x - 2, p.y + 6);
    g.lineTo(x + 2, p.y + 6);
    g.lineTo(x + 0.6, p.y + 6 + len);
    g.lineTo(x - 0.6, p.y + 6 + len);
    g.fill();
  }
  g.fillStyle = vgrad(g, p.y + 6, p.y + 16, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(xa, p.y + 6, xb - xa, 10);
}
// The bridge over his garden: a steel deck on a truss, the lattice drawn on its front.
function bridgeFace(g, p, xa, xb, foot) {
  builtFace(g, p, xa, xb, p.y + 12);
  g.fillStyle = rgb(ST[1]);
  g.fillRect(xa, p.y + 12, xb - xa, 6);
  g.fillRect(xa, foot - 6, xb - xa, 6);
  const n = Math.max(2, Math.round((xb - xa) / 46));
  const w = (xb - xa) / n;
  for (let k = 0; k < n; k++) {
    const x = xa + k * w;
    seg(g, rgb(ST[2]), 3, [[x, p.y + 15], [x + w, foot - 3]]);
    seg(g, rgb(ST[2]), 3, [[x + w, p.y + 15], [x + w, foot - 3]]);
    seg(g, rgb(ST[4], 0.25), 1, [[x + 1, p.y + 15], [x + w + 1, foot - 3]]);
  }
}
// Piece lists, cached once.
let PIECES = null;
const VSLABS = [
  { x: 1440, y: L2, w: 460, look: 'concrete' },
  // The garage's ceiling under the new stairs' first flight, and the roof over the right stairwell.
  { x: 2470, y: L2, w: 280, look: 'steel' },
  { x: 6600, y: L3, w: 400, look: 'roof' },
];
function pieces() {
  if (PIECES) return PIECES;
  const list = [...HM.FLOORS.filter((f) => ['concrete', 'steel', 'brick', 'boards', 'parquet', 'turf', 'pit', 'bridge'].includes(f.look)), ...VSLABS];
  PIECES = list.map((pl) => {
    const deck = pl.y < L1 && pl.look !== 'turf';
    const foot = pl.look === 'bridge' ? pl.y + 34 : deck ? pl.y + HM.DECK : FOOT;
    const p = { x0: pl.x, x1: pl.x + pl.w, y: pl.y, rp: 0, k: 'walk', w: pl.w, key: 'hm', top: 'turf', cave: false, float: false, pl, u: 1, brick: pl.look !== 'turf', plain: true, foot, look: pl.look };
    if (pl.look === 'turf') {
      // Dec 1 (Adrian: a hole between the floor and the lawn): the lawn starts 40 under a room floor's end at each doorway's step and
      // is drawn first, so that floor's own end, shoulder and undercut lie over it (docs/2.5d.md, Area 7's way down).
      if (HM.FLOORS.some((q) => q.y === L1 && q.look !== 'sill' && q.x + q.w === pl.x)) p.x0 -= 40;
      if (HM.FLOORS.some((q) => q.y === L1 && q.look !== 'sill' && q.x === pl.x + pl.w)) p.x1 += 40;
      p.w = p.x1 - p.x0;
      return p;
    }
    if (pl.look === 'brick') return Object.assign(p, { face: brickFace, paintTop: brickTop });
    p.face = pl.look === 'bridge' ? bridgeFace : pl.look === 'rock' ? rockFace : builtFace;
    p.paintTop = pl.look === 'steel' || pl.look === 'bridge' || pl.look === 'roof' ? steelTop : pl.look === 'boards' || pl.look === 'parquet' ? boardsTop : pl.look === 'rock' ? rockTop : concreteTop;
    return p;
  });
  for (const p of PIECES) {
    p.jl = PIECES.find((q) => q !== p && q.x1 === p.x0 && q.y === p.y) ?? null;
    p.jr = PIECES.find((q) => q !== p && q.x0 === p.x1 && q.y === p.y) ?? null;
  }
  return PIECES;
}
function rockFace(g, p, xa, xb, foot) {
  g.fillStyle = vgrad(g, p.y, foot, [[0, rgb(ROCK[3])], [0.2, rgb(ROCK[2])], [1, rgb(ROCK[0])]]);
  g.fillRect(xa, p.y, xb - xa, foot - p.y);
  lip(g, () => p.y, xa, xb, 'stone', p.x0);
}
function rockTop(g, p) {
  g.fillStyle = vgrad(g, 0, D, [[0, rgb(ROCK[1])], [1, rgb(ROCK[3])]]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, D);
}

// ---------- Props at the back of their floor ----------
// His pattern bench and his desk are tables you can stand on: a top and legs down to the floor.
function paintTable(g, pl) {
  const desk = pl.look === 'desk';
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const floor = L2;
  g.fillStyle = vgrad(g, pl.y, pl.y + 10, [[0, rgb(WD[3])], [1, rgb(WD[1])]]);
  g.fillRect(x0 - 3, pl.y, pl.w + 6, 9);
  seg(g, rgb(BR[3], 0.6), 1.2, [[x0 - 3, pl.y + 0.6], [x1 + 3, pl.y + 0.6]]);
  g.fillStyle = rgb(WD[1]);
  g.fillRect(x0 + 2, pl.y + 9, pl.w - 4, 9);
  seg(g, rgb(WD[0]), 1, [[x0 + 2, pl.y + 18], [x1 - 2, pl.y + 18]]);
  for (const x of [x0 + 5, x1 - 13]) {
    g.fillStyle = hgrad(g, x, x + 8, [[0, rgb(WD[3])], [0.5, rgb(WD[2])], [1, rgb(WD[0])]]);
    g.fillRect(x, pl.y + 18, 8, floor - pl.y - 18);
    ell(g, rgb(WD[2]), x + 4, pl.y + 34, 5, 3);
    ell(g, rgb(WD[2]), x + 4, floor - 12, 5, 3);
  }
  if (desk) {
    // His drafting board, tilted up, a lamp on an arm.
    fillPts(g, '#cfc4a8', [[x0 + 14, pl.y - 2], [x1 - 20, pl.y - 2], [x1 - 34, pl.y - 40], [x0 + 26, pl.y - 40]]);
    blueprint(g, x0 + 34, pl.y - 34, 50, 26, seeded(5), 'camera');
    seg(g, rgb(ST[3]), 2, [[x1 - 14, pl.y], [x1 - 4, pl.y - 40], [x1 - 22, pl.y - 56]]);
    fillPts(g, rgb(BR[2]), [[x1 - 30, pl.y - 60], [x1 - 14, pl.y - 60], [x1 - 18, pl.y - 50], [x1 - 26, pl.y - 50]]);
    // Dec 1: books piled at its end with a cube on them, and his crumpled tries on the floor under it.
    let yy = pl.y;
    for (const [w, th, c] of [[11, 2.4, 2], [10, 2, 0], [11, 2.6, 4]]) {
      g.fillStyle = rgb(SPINES[c]);
      g.fillRect(x0 - 2, yy - th, w, th);
      g.fillStyle = 'rgba(226,212,178,.6)';
      g.fillRect(x0 - 3.2 + w, yy - th + 0.4, 0.8, th - 0.8);
      yy -= th;
    }
    puzzleCube(g, x0 + 1, yy, 5.5, 3, 77);
    for (const [dx, s] of [[30, 3], [52, 2.5], [96, 3]]) crumple(g, x0 + dx, floor, s);
  } else {
    // Dec 5, his pattern bench (was the kitchen table): the wooden vice's jaw and screw off its end, a gear pattern half made, his
    // gouge and chisel, the shellac tin with its brush, shavings, and the cube he turns while the glue sets.
    g.fillStyle = hgrad(g, x1 - 2, x1 + 9, [[0, rgb(WD[3])], [1, rgb(WD[1])]]);
    g.fillRect(x1 - 2, pl.y - 2, 10, 24);
    seg(g, rgb(ST[3]), 1.6, [[x1 + 8, pl.y + 10], [x1 + 16, pl.y + 10]]);
    seg(g, rgb(WD[2]), 2, [[x1 + 16, pl.y + 4], [x1 + 16, pl.y + 16]]);
    patternPiece(g, x0 + 34, pl.y, 'gear', 18);
    g.fillStyle = rgb(PINE[1]);
    g.fillRect(x0 + 56, pl.y - 6, 22, 6);
    for (const [x, len] of [[x0 + 86, 16], [x0 + 92, 13]]) {
      g.fillStyle = rgb(WD[1]);
      g.fillRect(x, pl.y - 2, 7, 2);
      seg(g, rgb(ST[4]), 1, [[x + 7, pl.y - 1], [x + len, pl.y - 1]]);
    }
    g.fillStyle = rgb(BR[1]);
    g.fillRect(x0 + 112, pl.y - 7, 7, 7);
    seg(g, rgb(WD[2]), 1, [[x0 + 117, pl.y - 7], [x0 + 121, pl.y - 13]]);
    for (const dx of [14, 62, 104, 130]) {
      g.strokeStyle = rgb(PINE[3]);
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x0 + dx, pl.y - 1.6, 1.6, 0.4, 5.4);
      g.stroke();
    }
    puzzleCube(g, x0 + 128, pl.y, 5.5, 3, 91);
  }
  ell(g, 'rgba(0,0,0,.35)', (x0 + x1) / 2, floor, pl.w * 0.55, 3);
}
// Steel shelving with a top you can stand on.
function paintShelfUnit(g, pl) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const r = seeded(x0);
  // Dec 2 (Adrian: its boxes looked untextured, make them like the rest): the store racks' make, low: the bay's shadow, his things
  // from storeItem at three quarters' size so they clear each beam, brass beams, perforated posts on foot plates.
  const beams = [pl.y, Math.round((pl.y + L1) / 2), L1 - 8];
  ell(g, 'rgba(0,0,0,.4)', (x0 + x1) / 2, L1 - 1, pl.w / 2 + 6, 4);
  g.fillStyle = vgrad(g, pl.y, L1, [[0, '#15161a'], [1, '#0d0e10']]);
  g.fillRect(x0 + 2, pl.y + 2, pl.w - 4, L1 - pl.y - 5);
  const k = 0.72;
  for (let i = 1; i < beams.length; i++) {
    const y = beams[i];
    const top = beams[i - 1] + 5;
    g.fillStyle = vgrad(g, top, y, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,.14)']]);
    g.fillRect(x0 + 3, top, pl.w - 6, y - top);
    g.save();
    g.translate(x0, y);
    g.scale(k, k);
    const end = (pl.w - 6) / k;
    let bx = 6 + r() * 4;
    while (bx < end - 12) {
      const w = storeItem(g, bx, 0, end - bx, r);
      if (!w) break;
      bx += w + 1.5 + r() * 4;
    }
    g.restore();
  }
  for (const y of beams) {
    g.fillStyle = vgrad(g, y, y + 5, [[0, rgb(BR[3])], [0.3, rgb(BR[2])], [1, rgb(BR[0])]]);
    g.fillRect(x0, y, pl.w, 5);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0 + 3, y + 5, pl.w - 6, 3);
  }
  for (const px of [x0 + 3, x1 - 3]) {
    g.fillStyle = hgrad(g, px - 3, px + 3, [[0, rgb(ST[1])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(px - 3, pl.y, 6, L1 - pl.y);
    g.fillStyle = 'rgba(0,0,0,.6)';
    for (let hy = pl.y + 8; hy < L1 - 8; hy += 9) g.fillRect(px - 1, hy, 2, 3.5);
    g.fillStyle = rgb(ST[1]);
    g.fillRect(px - 6, L1 - 4, 12, 4);
  }
}
// His garden's trees, his fig's low limb (a floor) and the drums he steps across the cistern on (Dec 1, the kitchen garden: garden.js).
const paintTree = (g, t) => (t.k === 'espalier' ? GD.paintEspalier : GD.paintFig)(g, t);
const paintBranch = GD.paintFigLimb;
const paintStone = GD.paintDrumPost;
// ---------- His stairs (Dec 4, Adrian: "not a fan of these stairs", upgrade them, their textures, the whole room) ----------
// Each stairwell: its landing, the flight up to it from the floor (`lower`), the flight on from it (`upper`), the floor under them.
// The steps are drawn live, so their risers turn as you pass like the floors' ends: oak treads on painted risers, a worn red runner
// held by brass rods, a handrail on brackets along the wall; at the open side each step's end over an oak string, and under the lower
// flight and the landing a panelled cupboard down to the floor (nothing stands under a flight: Down needs a floor under you).
const lowEnd = (f) => Math.max(f.y, f.y + f.ramp);
const WELLS = HM.FLOORS.filter((f) => f.look === 'grate').map((land) => {
  const [lower, upper] = HM.FLOORS.filter((f) => f.look === 'stair' && (f.x === land.x + land.w || f.x + f.w === land.x)).sort((a, b) => lowEnd(b) - lowEnd(a));
  return { land, lower, upper, floor: lowEnd(lower), hall: lowEnd(lower) === L1 };
});
const wellOf = (pl) => WELLS.find((w) => w.land === pl || w.lower === pl || w.upper === pl);
const pitch = (f, x) => f.y + ((x - f.x) / f.w) * f.ramp;
function treads(f) {
  const n = Math.round(Math.abs(f.ramp) / 14);
  const w = f.w / n;
  return Array.from({ length: n }, (_, k) => ({ x0: f.x + k * w, x1: f.x + (k + 1) * w, y: f.y + (f.ramp * (k + 0.5)) / n }));
}
// The runner's half width across the tread, the oak string's depth, where the string's top runs under the steps' ends.
const RUN = 8;
const STRING = 18;
const strTop = (f, x) => pitch(f, x) + Math.abs(f.ramp) / treads(f).length / 2 + 2;
const SC = {
  oak: rgb([112, 76, 44]),
  oakBack: rgb([76, 50, 30]),
  nose: rgb([178, 130, 78]),
  riser: rgb([58, 40, 26]),
  runner: rgb([68, 30, 26]),
  runRiser: rgb([48, 21, 18]),
  edge: rgb(BR[2], 0.75),
  rod: rgb(BR[3]),
  seam: 'rgba(0,0,0,.25)',
};
// One flight, lowest step first: the riser up to it if it faces you, the brass rod at the foot of that riser, the tread.
function drawFlight(g, vx, f) {
  const up = f.ramp < 0;
  const S = treads(f);
  const q = (x, y, z) => pr(vx, x, y, z);
  const face = (x, y0, y1, z0, z1, c) => fillPts(g, c, [q(x, y0, z0), q(x, y1, z0), q(x, y1, z1), q(x, y0, z1)]);
  const top = (x0, x1, y, z0, z1, c) => fillPts(g, c, [q(x0, y, z0), q(x1, y, z0), q(x1, y, z1), q(x0, y, z1)]);
  let below = up ? f.y : f.y + f.ramp;
  let rod = null;
  const riser = (x, y) => {
    if (!(up ? vx < x : vx > x)) return;
    face(x, below, y, -DZ, DZ, SC.riser);
    face(x, below, y, -RUN, RUN, SC.runRiser);
    if (rod) seg(g, SC.rod, 1.5, [q(rod, below - 0.8, -RUN - 1.5), q(rod, below - 0.8, RUN + 1.5)]);
  };
  for (const s of up ? S : S.slice().reverse()) {
    const ex = up ? s.x0 : s.x1;
    riser(ex, s.y);
    top(s.x0, s.x1, s.y, DZ, -DZ, SC.oak);
    top(s.x0, s.x1, s.y, DZ, DZ - 5, SC.oakBack);
    top(s.x0, s.x1, s.y, RUN, -RUN, SC.runner);
    seg(g, SC.edge, 0.7, [q(s.x0, s.y, RUN), q(s.x1, s.y, RUN)]);
    seg(g, SC.edge, 0.7, [q(s.x0, s.y, -RUN), q(s.x1, s.y, -RUN)]);
    seg(g, SC.seam, 0.6, [q(s.x0, s.y, 12), q(s.x1, s.y, 12)]);
    seg(g, SC.nose, 1.6, [q(ex, s.y, -DZ), q(ex, s.y, DZ)]);
    below = s.y;
    rod = up ? s.x1 : s.x0;
  }
  // The half step up onto the landing or the floor at its head.
  riser(up ? f.x + f.w : f.x, up ? f.y + f.ramp : f.y);
}
function drawLanding(g, vx, land) {
  const q = (x, z) => pr(vx, x, land.y, z);
  const quad = (x0, x1, z0, z1, c) => fillPts(g, c, [q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)]);
  const [a, b] = [land.x, land.x + land.w];
  quad(a, b, DZ, -DZ, SC.oak);
  quad(a, b, DZ, DZ - 5, SC.oakBack);
  for (const z of [12, -13]) seg(g, SC.seam, 0.6, [q(a, z), q(b, z)]);
  // His rug, the runner's red, a gold border.
  quad(a + 10, b - 10, 9, -11, SC.runner);
  for (const z of [7, -9]) seg(g, SC.edge, 0.7, [q(a + 12, z), q(b - 12, z)]);
  for (const x of [a + 12, b - 12]) seg(g, SC.edge, 0.7, [q(x, 7), q(x, -9)]);
}
// The steps' ends at the open side, each over the dark of its riser, and the oak string under them.
function stepEnds(g, f) {
  for (const s of treads(f)) {
    fillPts(g, rgb([70, 48, 30]), [[s.x0, s.y], [s.x1 + 0.3, s.y], [s.x1 + 0.3, strTop(f, s.x1) + 1], [s.x0, strTop(f, s.x0) + 1]]);
    g.fillStyle = rgb(WD[2]);
    g.fillRect(s.x0, s.y, s.x1 - s.x0 + 0.3, 3.6);
    seg(g, rgb(WD[3]), 0.9, [[s.x0, s.y + 0.5], [s.x1, s.y + 0.5]]);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(s.x0, s.y + 3.6, s.x1 - s.x0, 2.4);
  }
  const [a, b] = [f.x, f.x + f.w];
  const t = (x) => strTop(f, x);
  const run = (c, w, d) => seg(g, c, w, [[a, t(a) + d], [b, t(b) + d]]);
  fillPts(g, rgb(WD[1]), [[a, t(a)], [b, t(b)], [b, t(b) + STRING], [a, t(a) + STRING]]);
  run(rgb(WD[3]), 1.2, 0.8);
  run(rgb(WD[2]), 2, 3);
  run('rgba(0,0,0,.45)', 1, 6.5);
  run(rgb(WD[2], 0.6), 0.8, 7.6);
  run('rgba(0,0,0,.6)', 1.2, STRING - 0.6);
}
// A raised and fielded panel between a and b, its top raking from ta to tb, its foot at bot.
function field(g, a, b, ta, tb, bot) {
  if (bot - Math.max(ta, tb) < 14 || b - a < 12) return;
  const c = blend(WD[1], WD[2], 0.45 + h2(a, 5) * 0.3);
  fillPts(g, rgb(c), [[a + 4, ta + 4], [b - 4, tb + 4], [b - 4, bot - 4], [a + 4, bot - 4]]);
  seg(g, rgb(WD[3], 0.7), 1, [[a + 4, ta + 4], [b - 4, tb + 4]]);
  seg(g, rgb(WD[3], 0.45), 1, [[a + 4, ta + 4], [a + 4, bot - 4]]);
  seg(g, rgb(WD[0]), 1.2, [[a + 4, bot - 4], [b - 4, bot - 4]]);
  seg(g, rgb(WD[0], 0.8), 1, [[b - 4, tb + 4], [b - 4, bot - 4]]);
  if (bot - Math.max(ta, tb) > 26 && b - a > 24) fillPts(g, rgb(blend(c, WD[3], 0.25)), [[a + 9, ta + 9], [b - 9, tb + 9], [b - 9, bot - 9], [a + 9, bot - 9]]);
}
// What's in front at the open side under the landing: the lower flight's steps and string, the landing's edge, the cupboard.
const wellFront = (w) => {
  const { lower: f, land, floor } = w;
  const xa = Math.min(f.x, land.x);
  const xb = Math.max(f.x + f.w, land.x + land.w);
  return sprite(`hw-wellfront${land.x}`, [xa - 4, land.y - 12, xb - xa + 8, floor - land.y + 14], (g) => {
    g.save();
    g.beginPath();
    g.rect(xa - 4, land.y - 12, xb - xa + 8, floor - land.y + 12);
    g.clip();
    const fy = land.y + STRING;
    const head = land.x >= f.x + f.w - 1 ? land.x : land.x + land.w;
    const onLand = (x) => x >= land.x - 0.5 && x <= land.x + land.w + 0.5;
    const tAt = (x) => (onLand(x) ? fy : strTop(f, x) + STRING);
    const line = head === land.x ? [[f.x, tAt(f.x)], [head, strTop(f, head) + STRING], [head, fy], [xb, fy]] : [[xa, fy], [head, fy], [head, strTop(f, head) + STRING], [xb, tAt(xb)]];
    fillPts(g, rgb(WD[1]), [...line, [xb, floor], [xa, floor]]);
    // The panels: raked under the flight, square under the landing either side of the cupboard's door.
    const dx = land.x + land.w / 2;
    const dw = 32;
    const dh = 58;
    const bot = floor - 12;
    const nb = Math.round(f.w / 46);
    for (let i = 0; i < nb; i++) {
      const a = f.x + (f.w * i) / nb;
      const b = f.x + (f.w * (i + 1)) / nb;
      field(g, a, b, tAt(a + 0.6), tAt(b - 0.6), bot);
    }
    field(g, land.x, dx - dw / 2 - 4, fy, fy, bot);
    field(g, dx + dw / 2 + 4, land.x + land.w, fy, fy, bot);
    field(g, dx - dw / 2 - 4, dx + dw / 2 + 4, fy, fy, floor - dh - 6);
    // The skirting.
    g.fillStyle = vgrad(g, floor - 12, floor, [[0, rgb(WD[2])], [0.3, rgb(WD[1])], [1, rgb(WD[0])]]);
    g.fillRect(xa, floor - 12, xb - xa, 12);
    seg(g, rgb(WD[3], 0.7), 0.9, [[xa, floor - 11.6], [xb, floor - 11.6]]);
    // The cupboard's door: its architrave, a louvre high up, a fielded panel, brass knob and hinges.
    const dl = dx - dw / 2;
    const dt = floor - dh;
    g.fillStyle = rgb(WD[3]);
    g.fillRect(dl - 4, dt - 4, dw + 8, dh + 4);
    g.fillStyle = rgb(WD[0]);
    g.fillRect(dl - 1, dt - 1, dw + 2, dh + 1);
    g.fillStyle = hgrad(g, dl, dl + dw, [[0, rgb(WD[2])], [0.6, rgb(blend(WD[1], WD[2], 0.5))], [1, rgb(WD[1])]]);
    g.fillRect(dl, dt, dw, dh);
    for (let y = dt + 6; y < dt + 20; y += 3.2) {
      seg(g, rgb(WD[0]), 1.2, [[dl + 6, y], [dl + dw - 6, y]]);
      seg(g, rgb(WD[3], 0.5), 0.6, [[dl + 6, y + 1.2], [dl + dw - 6, y + 1.2]]);
    }
    g.strokeStyle = rgb(WD[0]);
    g.lineWidth = 1;
    g.strokeRect(dl + 5, dt + 25, dw - 10, dh - 31);
    seg(g, rgb(WD[3], 0.6), 0.8, [[dl + 5.5, dt + 25.6], [dl + dw - 5.5, dt + 25.6]]);
    const ky = dt + dh * 0.55;
    ell(g, rgb(BR[1]), dl + dw - 6, ky, 2.4, 2.4);
    ell(g, rgb(BR[3]), dl + dw - 6.6, ky - 0.6, 1.1, 1.1);
    g.fillStyle = '#0c0a08';
    g.fillRect(dl + dw - 6.4, ky + 4, 0.9, 2);
    for (const y of [dt + 7, dt + dh - 13]) {
      g.fillStyle = rgb(BR[1]);
      g.fillRect(dl - 0.5, y, 2, 6);
    }
    // The flight's steps and string, then the landing's edge carrying the string on round it.
    stepEnds(g, f);
    g.fillStyle = rgb(WD[2]);
    g.fillRect(land.x, land.y, land.w, 3.6);
    seg(g, rgb(WD[3]), 0.9, [[land.x, land.y + 0.5], [land.x + land.w, land.y + 0.5]]);
    g.fillStyle = rgb(WD[1]);
    g.fillRect(land.x, land.y + 3.6, land.w, STRING - 3.6);
    for (const [c, wd, d] of [[rgb(WD[2]), 2, 6], ['rgba(0,0,0,.45)', 1, 9.5], [rgb(WD[2], 0.6), 0.8, 10.6], ['rgba(0,0,0,.6)', 1.2, STRING - 0.6]]) seg(g, c, wd, [[land.x, land.y + d], [land.x + land.w, land.y + d]]);
    g.restore();
  });
};
// The flight on from the landing: its steps' ends and string, the plaster under it. Its foot dies behind the landing's edge and the lower
// flight's front (drawn after it), never on a cut line (Dec 4, Adrian: cropped textures).
const flightFront = (f) =>
  sprite(`hw-flightfront${f.x},${f.y},${f.ramp}`, [f.x - 2, Math.min(f.y, f.y + f.ramp) - 4, f.w + 4, Math.abs(f.ramp) + STRING + 20], (g) => {
    stepEnds(g, f);
    const t = (x) => strTop(f, x) + STRING;
    const [a, b] = [f.x, f.x + f.w];
    fillPts(g, rgb([70, 62, 52]), [[a, t(a)], [b, t(b)], [b, t(b) + 5], [a, t(a) + 5]]);
    seg(g, 'rgba(0,0,0,.5)', 1, [[a, t(a) + 5], [b, t(b) + 5]]);
  });
// The handrail along the wall on brass brackets, its ends turned in to the wall. The lower flight's ends short of where the flight over
// it would hide it (Dec 4: it ran in behind the upper flight's string and was cut there).
const railArt = (f, over) =>
  sprite(`hw-srail${f.x},${f.y},${f.ramp}`, [f.x - 4, Math.min(f.y, f.y + f.ramp) - 50, f.w + 8, Math.abs(f.ramp) + 64], (g) => {
    let [a, b] = [f.x + 28, f.x + f.w - 28];
    const y = (x) => pitch(f, x) - 36;
    const hid = (x) => over && y(x) < strTop(over, x) + STRING + 11;
    if (f.ramp < 0) while (b > a && hid(b)) b -= 2;
    else while (a < b && hid(a)) a += 2;
    seg(g, 'rgba(0,0,0,.28)', 3, [[a + 2, y(a) + 5], [b + 2, y(b) + 5]]);
    for (let x = a + 12; x < b; x += 62) {
      ell(g, rgb(BR[0]), x, y(x) + 10, 2.6, 2.6);
      ell(g, rgb(BR[2]), x - 0.4, y(x) + 9.6, 1.6, 1.6);
      curve(g, rgb(BR[1]), 1.4, x, y(x) + 10, x + 2, y(x) + 6, x, y(x) + 1.5);
    }
    seg(g, rgb(WD[0]), 4.2, [[a, y(a)], [b, y(b)]]);
    seg(g, rgb(WD[2]), 2.2, [[a, y(a) - 0.6], [b, y(b) - 0.6]]);
    seg(g, rgb(WD[3], 0.8), 0.9, [[a, y(a) - 1.4], [b, y(b) - 1.4]]);
    for (const x of [a, b]) {
      ell(g, rgb(WD[1]), x, y(x), 2.6, 2.6);
      ell(g, rgb(BR[2]), x, y(x), 1.3, 1.3);
    }
  });
// His long-case clock on the hall's landing (he built it: the dial is cut away to show its wheels). The pendulum swings live.
// Dec 5: on the left stairwell's landing (the hall's went with its stairs), clear of the pipes behind it.
const CLOCK = 80;
const clockArt = (x, y) =>
  sprite(`hw-clock${x}`, [x - 22, y - 86, 44, 90], (g) => {
    ell(g, 'rgba(0,0,0,.4)', x + 2, y, 19, 2.4);
    const body = (x0, x1, y0, y1) => {
      g.fillStyle = hgrad(g, x0, x1, [[0, rgb(WD[1])], [0.25, rgb(WD[3])], [0.55, rgb(WD[2])], [1, rgb(WD[0])]]);
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
      seg(g, rgb(WD[3], 0.7), 0.8, [[x0, y0 + 0.5], [x1, y0 + 0.5]]);
      seg(g, 'rgba(0,0,0,.5)', 1, [[x0, y1 - 0.5], [x1, y1 - 0.5]]);
    };
    body(x - 15, x + 15, y - 11, y);
    body(x - 11, x + 11, y - 50, y - 11);
    body(x - 15, x + 15, y - 76, y - 50);
    // The trunk's glass, dark inside, and the hood's arch with two brass finials.
    g.fillStyle = '#120d08';
    g.fillRect(x - 5, y - 45, 10, 30);
    g.strokeStyle = rgb(BR[1]);
    g.lineWidth = 0.8;
    g.strokeRect(x - 5, y - 45, 10, 30);
    fillPts(g, rgb(WD[1]), [[x - 16, y - 76], [x - 10, y - 82], [x + 10, y - 82], [x + 16, y - 76]]);
    seg(g, rgb(WD[3], 0.6), 0.8, [[x - 10, y - 81.5], [x + 10, y - 81.5]]);
    for (const d of [-13, 13]) ell(g, rgb(BR[2]), x + d, y - 80, 1.8, 1.8);
    // The dial: cream ring, his wheels in the middle, hands.
    ell(g, rgb(BR[1]), x, y - 63, 10, 10);
    ell(g, '#d8ccb0', x, y - 63, 8.6, 8.6);
    ell(g, '#1a140e', x, y - 63, 5.4, 5.4);
    brassGear(g, x - 1.5, y - 64, 3.4);
    brassGear(g, x + 2.4, y - 61, 2);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      seg(g, '#3a2e20', 0.8, [[x + Math.cos(a) * 6.4, y - 63 + Math.sin(a) * 6.4], [x + Math.cos(a) * 8, y - 63 + Math.sin(a) * 8]]);
    }
    seg(g, '#0e0a06', 1.2, [[x, y - 63], [x + 4.6, y - 66]]);
    seg(g, '#0e0a06', 0.9, [[x, y - 63], [x - 1, y - 70]]);
  });
function drawPendulum(g, x, y, now) {
  g.save();
  g.beginPath();
  g.rect(x - 5, y - 45, 10, 30);
  g.clip();
  const a = 0.08 * Math.sin((now / 1000) * Math.PI);
  const [bx, by] = [x + Math.sin(a) * 26, y - 48 + Math.cos(a) * 26];
  seg(g, rgb(BR[2]), 0.8, [[x, y - 48], [bx, by]]);
  ell(g, rgb(BR[1]), bx, by, 3.4, 3.4);
  ell(g, rgb(BR[3]), bx - 0.8, by - 0.8, 1.4, 1.4);
  seg(g, 'rgba(255,240,210,.18)', 1, [[x - 3, y - 44], [x + 3, y - 17]]);
  g.restore();
}
// A stairwell, back to front: the lower flight's rail and steps, the landing (and the hall's clock), the flight on from the landing,
// then the cupboard, the landing's edge and the lower flight's step ends over that flight's foot.
function drawWell(g, vx, w, now) {
  const { lower, upper, land } = w;
  onPlane(g, vx, DZ - 1, () => stamp(g, railArt(lower, upper)));
  drawFlight(g, vx, lower);
  drawLanding(g, vx, land);
  onPlane(g, vx, PROP_Z, () => {
    stamp(g, clockArt(land.x + CLOCK, land.y));
    drawPendulum(g, land.x + CLOCK, land.y, now);
  });
  onPlane(g, vx, DZ - 1, () => stamp(g, railArt(upper)));
  drawFlight(g, vx, upper);
  onPlane(g, vx, -DZ, () => stamp(g, flightFront(upper)));
  onPlane(g, vx, -DZ, () => stamp(g, wellFront(w)));
}
// Chains from a hang point up into the cavern's dark: links drawn as little lit ovals, fading as they climb.
function chain(g, x, y0, y1) {
  for (let y = y1; y > y0; y -= 9) {
    const u = (y1 - y) / (y1 - y0);
    g.globalAlpha = Math.max(0, 1 - u * 1.1);
    ell(g, (y / 9) % 2 < 1 ? rgb(ST[3]) : rgb(ST[2]), x, y, (y / 9) % 2 < 1 ? 2.6 : 1.4, 4.4);
  }
  g.globalAlpha = 1;
}
// Across the cavern (Nov 30). His grow-light rig: a steel frame you land on, tubes under it lighting the garden, hung on four chains.
function paintRig(g, pl) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  for (const x of [x0 + 8, x1 - 8]) chain(g, x, ROOF - 100, pl.y);
  // The frame's top: grating with a lit nosing, the angle under it.
  g.fillStyle = vgrad(g, pl.y, pl.y + 8, [[0, rgb(ST[4])], [0.3, rgb(ST[3])], [1, rgb(ST[1])]]);
  g.fillRect(x0, pl.y, pl.w, 8);
  for (let x = x0 + 3; x < x1; x += 5) seg(g, rgb(ST[0], 0.7), 1, [[x, pl.y + 2], [x, pl.y + 7]]);
  seg(g, 'rgba(255,240,210,.5)', 1, [[x0, pl.y + 0.5], [x1, pl.y + 0.5]]);
  g.fillStyle = vgrad(g, pl.y + 8, pl.y + 22, [[0, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(x0 + 2, pl.y + 8, pl.w - 4, 14);
  rivets(g, x0 + 2, x1 - 2, pl.y + 15, 12);
  // The tubes in their reflectors, warm white, and the cable feeding them.
  for (let k = 0; k < 3; k++) {
    const y = pl.y + 26 + k * 7;
    g.fillStyle = 'rgba(255,248,226,.95)';
    g.fillRect(x0 + 8, y, pl.w - 16, 3);
    seg(g, rgb(ST[3]), 1, [[x0 + 6, y - 1], [x1 - 6, y - 1]]);
  }
  for (const x of [x0 + 4, x1 - 8]) {
    g.fillStyle = rgb(ST[1]);
    g.fillRect(x, pl.y + 22, 4, 26);
  }
  curve(g, '#0c0c0c', 2, x1 - 6, pl.y + 4, x1 + 20, pl.y - 40, x1 + 6, ROOF - 60);
}
// The tank his sprinklers drink from: a riveted drum with a domed lid you stand on, bands, a gauge, slung on two chains.
function paintTank(g, pl) {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const h = 96;
  for (const x of [x0 + 10, x1 - 10]) chain(g, x, ROOF - 100, pl.y + 4);
  g.fillStyle = hgrad(g, x0, x1, [[0, rgb(blend(ST[1], [40, 60, 64], 0.3))], [0.3, rgb(blend(ST[4], [120, 150, 150], 0.25))], [0.55, rgb(blend(ST[2], [60, 80, 84], 0.3))], [1, rgb(ST[0])]]);
  g.fillRect(x0, pl.y + 4, pl.w, h);
  ell(g, rgb(blend(ST[3], [120, 150, 150], 0.2)), (x0 + x1) / 2, pl.y + 4, pl.w / 2, 5);
  seg(g, 'rgba(255,240,210,.55)', 1.2, [[x0 + 2, pl.y + 1], [x1 - 2, pl.y + 1]]);
  for (const y of [pl.y + 20, pl.y + 58, pl.y + 92]) {
    g.fillStyle = vgrad(g, y - 3, y + 3, [[0, rgb(ST[4])], [1, rgb(ST[0])]]);
    g.fillRect(x0 - 2, y - 3, pl.w + 4, 6);
    rivets(g, x0, x1, y, 10);
  }
  // A long streak of rust from a weep under the top band.
  g.fillStyle = vgrad(g, pl.y + 24, pl.y + 90, [[0, 'rgba(120,60,26,.5)'], [1, 'rgba(120,60,26,0)']]);
  g.fillRect(x0 + 24, pl.y + 24, 5, 66);
  ell(g, rgb(ST[0]), x1 - 22, pl.y + 40, 9, 9);
  ell(g, '#d8ccb0', x1 - 22, pl.y + 40, 7, 7);
  seg(g, '#1a140e', 1.2, [[x1 - 22, pl.y + 40], [x1 - 18, pl.y + 35]]);
  // Its drain cock under it, and the hose down to the sprinklers.
  g.fillStyle = rgb(BR[1]);
  g.fillRect(x0 + pl.w / 2 - 4, pl.y + h + 4, 8, 10);
  curve(g, '#141414', 3, x0 + pl.w / 2, pl.y + h + 14, x0 + pl.w / 2 - 20, pl.y + h + 80, x0 + pl.w / 2 - 6, pl.y + h + 170);
}
const odd = (pl) => ['shelf', 'coal', 'branch', 'stone', 'table', 'desk', 'stair', 'grate', 'rig', 'tank'].includes(pl.look);
const hung = (pl) => pl.look === 'rig' || pl.look === 'tank';
const oddArt = (pl) =>
  sprite(`hw-odd${pl.x},${pl.y},${pl.look},${pl.ramp ?? 0}`, hung(pl) ? [pl.x - 60, ROOF - 120, pl.w + 120, pl.y - ROOF + 300] : [pl.x - 120, Math.min(pl.y, pl.y + (pl.ramp ?? 0)) - 120, pl.w + 240, Math.max(L1, pl.y + Math.abs(pl.ramp ?? 0)) - Math.min(pl.y, pl.y + (pl.ramp ?? 0)) + 140], (g) => {
    ({ shelf: paintShelfUnit, coal: FO.paintCoalBin, branch: paintBranch, stone: paintStone, table: paintTable, desk: paintTable, rig: paintRig, tank: paintTank })[pl.look](g, pl);
  });

// Things he uses, standing at the back of their floor: [x, floor, kind].
const GARDEN_PROPS = ['coop', 'drumbed', 'can', 'pole', 'shed'];
const PROPS = [
  [2080, L1, 'drum'], [2140, L1, 'tyres'], [2600, L1, 'bench'], [2760, L1, 'hoist'], [3020, L1, 'crates'],
  // Dec 1, the kitchen garden (garden.js): his hens' coop, a drum cut into a bed, his can, the pole by the cistern, his shed.
  [3706, LAWN, 'coop'], [3885, LAWN, 'drumbed'], [3948, LAWN, 'can'], [4040, LAWN, 'pole'], [4600, LAWN, 'shed'],
  [4790, L1, 'anvil'], [5500, L1, 'quench'], [5600, L1, 'crucibles'],
  // Dec 9: the machine shop's (machineshop.js), the drill off the pit.
  ...MS.MACHINES.map(([x, k]) => [x, L1, k]),
  // Dec 5, the pattern shop (was his kitchen): his band saw, the finished patterns waiting by the wall, shavings under the bench.
  [6280, L2, 'bandsaw'], [6480, L2, 'patterns'], [6125, L2, 'shavings'], [5860, L2, 'bed'], [5720, L2, 'radio'],
  // Dec 1 (Adrian: a genius's house): books piled on the floor, his globe, the chess he plays himself, the bin of crumpled tries.
  [5300, L2, 'armchair'], [5372, L2, 'chess'], [5228, L2, 'bin'], [4986, L2, 'stack'], [5512, L2, 'globe'],
  [2860, L3, 'emitter'], [3530, L3, 'emitter'],
  // Nov 30, realism (Adrian's picks): his generator, the garden's sump pump, fire extinguishers on every floor.
  [1740, L1, 'generator'], [4005, LAWN, 'pump'],
  [2812, L1, 'ext'], [4735, L1, 'ext'], [6552, L1, 'ext'], [5688, L2, 'ext'],
  // Dec 5 (Adrian: crates in the lift's hall): a pallet waiting by the shaft, two more up on the landing.
  [6688, L1, 'liftcrates'], [6705, L2, 'crates'],
];
// One slatted crate, `s` wide and `h` tall, standing on y0: planked with gaps, framed, braced (`flip` the other way), nailed.
function crateBox(g, r, x, y0, s, h, flip, W = WD) {
  g.save();
  g.translate(0, y0);
  g.fillStyle = '#0d0a07';
  g.fillRect(x, -h, s, h);
  for (let py = -h + 2; py < -2; py += 8) {
    const c = blend(W[2], W[3], r() * 0.5);
    g.fillStyle = vgrad(g, py, py + 6.5, [[0, rgb(blend(c, [255, 236, 200], 0.15))], [0.3, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.35))]]);
    g.fillRect(x + 1, py, s - 2, 6.5);
    seg(g, rgb(blend(c, [0, 0, 0], 0.3), 0.6), 0.6, [[x + 3 + r() * 6, py + 2 + r() * 3], [x + s - 4 - r() * 8, py + 2 + r() * 3]]);
  }
  const fr = (x0, y0, x1, y1) => {
    g.fillStyle = vgrad(g, y0, y1, [[0, rgb(W[2])], [1, rgb(W[0])]]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  fr(x, -h, x + 4, 0);
  fr(x + s - 4, -h, x + s, 0);
  fr(x, -h, x + s, -h + 4);
  fr(x, -4, x + s, 0);
  seg(g, rgb(W[0]), 4, flip ? [[x + 4, -h + 4], [x + s - 4, -4]] : [[x + 4, -4], [x + s - 4, -h + 4]]);
  seg(g, rgb(W[2], 0.8), 1, flip ? [[x + 4, -h + 2.5], [x + s - 3, -5.5]] : [[x + 4, -5.5], [x + s - 3, -h + 2.5]]);
  for (const [nx, ny] of [[x + 2, -h + 2], [x + s - 2, -h + 2], [x + 2, -2], [x + s - 2, -2]]) ell(g, '#1a1a1a', nx, ny, 0.9, 0.9);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x + s - 3, -h, 3, h);
  g.restore();
}
function paintProp(g, k) {
  if (GARDEN_PROPS.includes(k)) {
    // Its door toward the house (Dec 2: moved off the wall, half behind the beans).
    if (k === 'coop') g.scale(-1, 1);
    return GD.paintGardenProp(g, k);
  }
  if (FO.PROPS[k]) return FO.PROPS[k](g);
  if (MS.MACHINES.some((m) => m[1] === k)) return MS.paintMachine(g, k);
  const r = seeded(k.length * 13);
  // Dec 1: his study's things drawn at your size (you stand about 52), so a pile of books is knee high, not as tall as you.
  // Same day ("continue"): his stove, icebox and armchair were about twice your scale; now yours too.
  // Then (Adrian: zoom in, everything smaller, like an interior): the rest of his house too, machines and all.
  const k0 = {
    stack: 0.4, globe: 0.55, chess: 0.7, bin: 0.55, armchair: 0.6, bandsaw: 1.35,
    drum: 0.75, tyres: 0.8, bench: 0.7, hoist: 0.65, crates: 0.8, liftcrates: 0.8,
    generator: 0.75, pump: 0.8, ext: 0.5, radio: 0.6, stand: 0.8, panel: 0.6,
  }[k];
  if (k0) {
    g.save();
    g.scale(k0, k0);
  }
  if (k === 'drum') for (const [x, c] of [[-14, [70, 54, 30]], [14, [50, 46, 40]]]) {
    g.fillStyle = hgrad(g, x - 12, x + 12, [[0, rgb(blend(c, [0, 0, 0], 0.5))], [0.4, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.6))]]);
    g.fillRect(x - 12, -38, 24, 38);
    seg(g, 'rgba(0,0,0,.4)', 1.5, [[x - 12, -26], [x + 12, -26]]);
    seg(g, 'rgba(0,0,0,.4)', 1.5, [[x - 12, -12], [x + 12, -12]]);
    ell(g, rgb(blend(c, [255, 240, 210], 0.2)), x, -38, 12, 3);
  }
  else if (k === 'tyres') {
    // Dec 2 (Adrian: revamp them): four old tyres stacked a little off true, seen from just above: each one's tread face round its
    // side, grooves turning with it, the sidewall on top with its bead and a worn ring, the hole down into the one under; the top one
    // still on its steel wheel. Their shadow on the floor.
    ell(g, 'rgba(0,0,0,.5)', 1, 0, 27, 4.5);
    const H = 11;
    [0, 2.5, -1.5, 1].forEach((dx, i) => {
      const bot = -6 - i * H;
      const top = bot - H;
      const R = 22;
      // The tread face: rubber with a dull sheen across it, rounded under.
      g.fillStyle = hgrad(g, dx - R, dx + R, [[0, '#060606'], [0.3, '#2e2e2e'], [0.45, '#3a3a38'], [0.7, '#161616'], [1, '#050505']]);
      g.beginPath();
      g.moveTo(dx - R, top);
      g.lineTo(dx - R, bot);
      g.ellipse(dx, bot, R, 7, 0, Math.PI, 0, true);
      g.lineTo(dx + R, top);
      g.closePath();
      g.fill();
      for (let t = -1.35; t <= 1.36; t += 0.27) {
        const x = dx + Math.sin(t) * R;
        const sh = Math.cos(t);
        seg(g, `rgba(0,0,0,${(0.35 + 0.35 * sh).toFixed(2)})`, 0.6 + sh * 1.2, [[x, top + 3.5], [x, bot + sh * 6.4]]);
      }
      seg(g, 'rgba(0,0,0,.6)', 1, [[dx - R + 1, top + 2.5], [dx + R - 1, top + 2.5]]);
      // The sidewall on top, the bead, a worn ring, the hole.
      ell(g, '#1c1c1c', dx, top, R, 7);
      g.strokeStyle = 'rgba(255,255,255,.07)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(dx, top, 17, 5.2, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.14)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(dx, top, R - 0.6, 6.6, 0, Math.PI * 1.05, Math.PI * 1.6);
      g.stroke();
      ell(g, '#030303', dx, top, 11, 3.4);
      ell(g, 'rgba(60,60,58,.5)', dx, top - 1.3, 9, 1.2);
      if (i === 3) {
        // His old steel wheel still in the top one: the dish, its holes, the hub.
        ell(g, '#3a3c3e', dx, top - 0.5, 11, 3.4);
        ell(g, '#5c6064', dx, top - 1, 8, 2.4);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          ell(g, '#16171a', dx + Math.cos(a) * 6, top - 1 + Math.sin(a) * 1.8, 1.3, 0.6);
        }
        ell(g, '#9a9ea2', dx, top - 1.4, 2.6, 0.9);
      }
    });
  }
  else if (k === 'bench') {
    // Dec 2 (Adrian: revamp the bench and the tools on it): a laminated top seen from above on drawered aprons and timber legs, a
    // shelf under it (his black toolbox, a tin of gold paint, a cable coil), the vice at its end with brass in its jaws, a sprung
    // lamp clamped at the back throwing its pool on the half-built camera, wires out of its open back, a screwdriver, screws, a rag
    // and his mug.
    const hw = 60;
    const T = -42;
    const LIT = blend(ST[4], [236, 238, 240], 0.35);
    const woodV = (a, b) => vgrad(g, a, b, [[0, rgb(WD[3])], [0.35, rgb(WD[2])], [1, rgb(WD[0])]]);
    ell(g, 'rgba(0,0,0,.4)', 0, -1, hw + 6, 4);
    // Back legs in the dark under the top.
    for (const x of [-hw + 9, hw - 13]) {
      g.fillStyle = rgb(blend(WD[0], [0, 0, 0], 0.45));
      g.fillRect(x, T - 4, 4, -T);
    }
    // The shelf and what's on it.
    fillPts(g, rgb(blend(WD[2], [255, 236, 200], 0.08)), [[-hw + 4, -12], [hw - 4, -12], [hw - 8, -17], [-hw + 8, -17]]);
    g.fillStyle = woodV(-12, -8);
    g.fillRect(-hw + 4, -12, 2 * hw - 8, 4);
    g.fillStyle = vgrad(g, -30, -15, [[0, '#3a3c40'], [0.15, '#25272a'], [1, '#0e0f10']]);
    g.fillRect(-46, -29, 32, 14);
    g.fillStyle = '#2e3034';
    g.fillRect(-47, -31, 34, 3);
    seg(g, rgb(ST[3]), 1.4, [[-35, -31], [-35, -34], [-25, -34], [-25, -31]]);
    for (const lx of [-43, -18]) {
      g.fillStyle = rgb(BR[2]);
      g.fillRect(lx, -28.5, 2.4, 3.4);
    }
    g.fillStyle = hgrad(g, -4, 8, [[0, rgb(ST[1])], [0.4, rgb(LIT)], [1, rgb(ST[1])]]);
    g.fillRect(-4, -26, 12, 11);
    ell(g, rgb(ST[3]), 2, -26, 6, 1.6);
    fillPts(g, rgb(BR[3]), [[6.5, -26], [8, -26], [7.8, -20], [7, -18.5], [6.4, -21]]);
    g.fillStyle = 'rgba(40,24,10,.55)';
    g.fillRect(-2, -23, 8, 5);
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = i % 2 ? '#0c0c0d' : '#1c1c1e';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(30, -21 + i * 0.3, 9 - i * 0.6, 4.5, 0, 0, TAU);
      g.stroke();
    }
    // Front legs with their feet.
    for (const x of [-hw + 2, hw - 8]) {
      g.fillStyle = hgrad(g, x, x + 6, [[0, rgb(WD[1])], [0.35, rgb(WD[3])], [1, rgb(WD[0])]]);
      g.fillRect(x, T + 8, 6, -T - 8);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x, -3, 6, 3);
    }
    // The apron and its two drawers, brass pulls.
    g.fillStyle = vgrad(g, T + 8, T + 18, [[0, rgb(WD[1])], [1, rgb(WD[0])]]);
    g.fillRect(-hw + 2, T + 8, 2 * hw - 4, 10);
    for (const dx of [-40, 6]) {
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(dx - 0.6, T + 9.4, 35.2, 7.6);
      g.fillStyle = vgrad(g, T + 10, T + 17, [[0, rgb(blend(WD[2], [255, 236, 200], 0.1))], [1, rgb(WD[1])]]);
      g.fillRect(dx, T + 10, 34, 6.4);
      g.fillStyle = rgb(BR[2]);
      g.fillRect(dx + 13, T + 12.4, 8, 1.8);
      seg(g, rgb(BR[3]), 0.5, [[dx + 13, T + 12.5], [dx + 21, T + 12.5]]);
    }
    // The top: laminated, its face lit at the edge, its surface seen.
    fillPts(g, vgrad(g, T - 7, T, [[0, rgb(blend(WD[2], [0, 0, 0], 0.2))], [1, rgb(blend(WD[3], [255, 236, 200], 0.12))]]), [[-hw, T], [hw, T], [hw - 4, T - 7], [-hw + 4, T - 7]]);
    for (const [sx, sw] of [[-28, 10], [18, 7]]) ell(g, 'rgba(30,16,6,.25)', sx, T - 3.2, sw, 1.6);
    g.fillStyle = woodV(T, T + 8);
    g.fillRect(-hw, T, 2 * hw, 8);
    for (const ly of [T + 2.7, T + 5.4]) seg(g, 'rgba(30,16,6,.3)', 0.5, [[-hw + 1, ly], [hw - 1, ly]]);
    seg(g, 'rgba(255,236,200,.45)', 0.8, [[-hw, T + 0.4], [hw, T + 0.4]]);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-hw, T + 8, 2 * hw, 1.5);
    // The lamp's pool on the top.
    glow(g, '255,214,150', 14, T - 3, 34, 0.5, 6);
    // His mug, the rag, a screwdriver and screws.
    g.fillStyle = hgrad(g, -30, -22, [[0, '#8a8272'], [0.4, '#d8ccb0'], [1, '#6a6254']]);
    g.fillRect(-30, T - 13, 8, 10);
    ell(g, '#2a1a10', -26, T - 13, 4, 1.2);
    g.strokeStyle = '#a89c84';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(-21.6, T - 8, 2.6, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    fillPts(g, '#bfb39a', [[-16, T - 2], [-6, T - 3], [-3, T - 6], [-8, T - 8], [-12, T - 6], [-17, T - 5]]);
    seg(g, 'rgba(60,40,20,.45)', 0.6, [[-14, T - 4], [-8, T - 6.4]]);
    seg(g, rgb(LIT), 0.9, [[36, T - 4], [46, T - 2.5]]);
    seg(g, rgb(RED), 2.4, [[40, T - 3.4], [46, T - 2.4]]);
    for (const [sx, sy] of [[-2, T - 2], [1.5, T - 3.5], [34, T - 2]]) ell(g, rgb(LIT), sx, sy, 0.9, 0.6);
    // The half-built camera: dark body, brass top plate, its lens out to the right, wires from its open back.
    curve(g, rgb(RED), 0.9, 6, T - 9, -1, T - 4, 5, T - 2);
    curve(g, rgb(BR[2]), 0.9, 6, T - 7, 0, T - 2, 10, T - 1.5);
    g.fillStyle = vgrad(g, T - 16, T - 3, [[0, '#3c3e42'], [0.2, '#26282b'], [1, '#101113']]);
    g.fillRect(6, T - 16, 24, 13);
    g.fillStyle = vgrad(g, T - 18, T - 15, [[0, rgb(BR[3])], [1, rgb(BR[1])]]);
    g.fillRect(6, T - 18, 24, 3);
    g.fillStyle = '#1e3326';
    g.fillRect(9, T - 13, 7, 7);
    for (const [cx, cy] of [[10.5, T - 11], [13.5, T - 9]]) {
      g.fillStyle = '#0a0a0a';
      g.fillRect(cx, cy, 2, 1.6);
    }
    g.fillStyle = hgrad(g, 30, 37, [[0, '#121314'], [0.5, '#3a3c40'], [1, '#18191b']]);
    g.fillRect(30, T - 14, 7, 9);
    g.fillStyle = rgb(BR[2]);
    g.fillRect(33, T - 14, 1.2, 9);
    ell(g, '#0c1418', 38, T - 9.5, 2.4, 4.6);
    ell(g, '#8fb8c4', 38.4, T - 9.5, 1.8, 3.8);
    ell(g, 'rgba(255,255,255,.7)', 38.8, T - 11.2, 0.6, 1);
    // The vice over the left end, brass rod in its jaws, its handle bar through the screw.
    g.fillStyle = vgrad(g, T - 6, T, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(-hw + 2, T - 5, 22, 5);
    g.fillStyle = hgrad(g, -hw + 13, -hw + 23, [[0, rgb(ST[2])], [0.4, rgb(LIT)], [1, rgb(ST[1])]]);
    g.fillRect(-hw + 13, T - 17, 10, 13);
    g.fillStyle = hgrad(g, -hw - 1, -hw + 9, [[0, rgb(ST[1])], [0.5, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(-hw - 1, T - 16, 9, 11);
    g.fillStyle = hgrad(g, -hw + 9, -hw + 12, [[0, rgb(BR[1])], [0.5, rgb(BR[3])], [1, rgb(BR[1])]]);
    g.fillRect(-hw + 9, T - 24, 3, 14);
    for (const jx of [-hw + 7.6, -hw + 12.2]) {
      g.fillStyle = '#18191b';
      g.fillRect(jx, T - 16, 1.4, 6);
    }
    seg(g, rgb(LIT), 1.2, [[-hw - 8, T - 10], [-hw - 1, T - 10]]);
    seg(g, rgb(ST[3]), 1.3, [[-hw - 7, T - 19], [-hw - 7, T + 1]]);
    for (const by of [T - 19, T + 1]) ell(g, rgb(LIT), -hw - 7, by, 1.6, 1.6);
    // The lamp, clamped at the back, sprung arms, its shade on the camera.
    g.fillStyle = rgb(ST[1]);
    g.fillRect(hw - 16, T - 9, 8, 4);
    const arm = (ax, ay, bx, by) => {
      seg(g, rgb(ST[3]), 1.6, [[ax, ay], [bx, by]]);
      seg(g, rgb(LIT), 0.5, [[ax - 1.6, ay - 0.6], [bx - 1.6, by - 0.6]]);
      seg(g, rgb(ST[1]), 0.6, [[ax + 1.8, ay + 0.4], [bx + 1.8, by + 0.4]]);
    };
    arm(hw - 12, T - 9, hw - 18, T - 44);
    arm(hw - 18, T - 44, 22, T - 52);
    ell(g, rgb(BR[2]), hw - 18, T - 44, 1.8, 1.8);
    fillPts(g, vgrad(g, T - 54, T - 42, [[0, '#2e3034'], [1, '#101113']]), [[14, T - 54], [26, T - 54], [30, T - 42], [10, T - 42]]);
    seg(g, rgb(BR[2]), 1.2, [[10, T - 42], [30, T - 42]]);
    ell(g, '#fff2cc', 20, T - 41.4, 6, 1.6);
    glow(g, '255,220,160', 20, T - 40, 14, 0.6, 5);
  } else if (k === 'hoist') {
    // His engine crane (Dec 2, Adrian: "idk what those are, upgrade em"; was a bare A-frame and a riveted box): box-section legs on
    // casters, the mast with its gusset, the boom out over the floor, a brass ram with its pump handle between them, the chain and
    // hook, a leveller bar, and the engine he pulled hanging from it: block, head, brass rocker cover, pulley and belt, sump.
    const LIT = blend(ST[4], [236, 238, 240], 0.3);
    const box = (pts, a, b) => {
      fillPts(g, '#0a0a0b', pts.map(([x, y]) => [x + 0.8, y + 1]));
      fillPts(g, vgrad(g, a, b, [[0, rgb(ST[4])], [0.4, rgb(ST[3])], [1, rgb(ST[2])]]), pts);
    };
    const beam = (p, q, w) => {
      seg(g, '#08090a', w + 1.6, [p, q]);
      seg(g, rgb(ST[3]), w, [p, q]);
      seg(g, rgb(LIT, 0.7), 0.8, [[p[0], p[1] - w / 2 + 0.6], [q[0], q[1] - w / 2 + 0.6]]);
    };
    ell(g, 'rgba(0,0,0,.4)', 6, -1, 50, 4);
    // Legs and casters.
    box([[-34, -10], [48, -10], [48, -5], [-34, -5]], -10, -5);
    for (const cx of [-30, 44]) {
      g.fillStyle = rgb(ST[1]);
      g.fillRect(cx - 2, -5, 4, 2);
      ell(g, '#0c0c0d', cx, -2.6, 3, 2.6);
      ell(g, rgb(ST[3]), cx, -2.6, 1, 1);
    }
    // The mast, its foot gusset.
    fillPts(g, rgb(ST[1]), [[-24, -10], [-12, -10], [-20, -24]]);
    box([[-24, -100], [-17, -100], [-17, -10], [-24, -10]], -100, -10);
    seg(g, rgb(LIT, 0.4), 0.8, [[-23, -99], [-23, -11]]);
    for (let y = -90; y < -14; y += 14) ell(g, '#08090a', -20.5, y, 1, 1);
    // The boom, pivoted at the mast's head.
    beam([-20, -96], [42, -112], 6);
    ell(g, rgb(BR[2]), -20, -96, 2.2, 2.2);
    // The ram: brass barrel, chrome rod, the pump handle.
    seg(g, '#0a0a0b', 6, [[-18, -40], [-4, -78]]);
    seg(g, rgb(BR[2]), 5, [[-18, -40], [-6, -72]]);
    seg(g, rgb(BR[3]), 1, [[-19.4, -41], [-7.4, -73]]);
    seg(g, rgb(LIT), 2.4, [[-6, -72], [6, -102]]);
    seg(g, rgb(ST[3]), 1.6, [[-17, -46], [-32, -64]]);
    ell(g, '#111', -32, -64, 1.8, 1.8);
    // Chain, hook, leveller.
    for (let y = -110; y < -82; y += 4) ell(g, (y / 4) % 2 ? rgb(ST[3]) : rgb(ST[2]), 40, y, (y / 4) % 2 ? 1.6 : 0.8, 2.2);
    curve(g, rgb(LIT), 1.6, 40, -82, 44, -78, 40, -76);
    beam([24, -76], [56, -76], 3);
    for (const hx of [28, 52]) seg(g, '#1a1a1c', 1, [[hx, -75], [hx + (hx < 40 ? 2 : -2), -64]]);
    // The engine.
    g.fillStyle = vgrad(g, -64, -38, [[0, '#7c776e'], [0.25, '#5c5851'], [1, '#2c2a27']]);
    g.fillRect(24, -64, 30, 22);
    fillPts(g, '#2a2825', [[26, -42], [52, -42], [49, -34], [29, -34]]);
    g.fillStyle = vgrad(g, -70, -64, [[0, rgb(BR[3])], [1, rgb(BR[1])]]);
    g.fillRect(26, -70, 26, 6);
    for (let x = 29; x < 51; x += 4) seg(g, rgb(BR[0]), 0.7, [[x, -69], [x, -65]]);
    for (const x of [30, 38, 46]) ell(g, '#0a0a0a', x, -56, 2, 2.6);
    for (const y of [-48, -44]) seg(g, 'rgba(0,0,0,.4)', 0.7, [[25, y], [53, y]]);
    ell(g, '#0c0c0d', 22, -52, 5.4, 5.4);
    ell(g, rgb(ST[3]), 22, -52, 4, 4);
    ell(g, '#0c0c0d', 22, -52, 1.4, 1.4);
    seg(g, '#0c0c0d', 1.2, [[18, -55], [24, -62]]);
    ell(g, 'rgba(255,240,220,.3)', 21, -53.6, 1.4, 1);
  } else if (k === 'crates') {
    // Dec 1 (Adrian: too plain): two crates not alike, planked with gaps, framed, braced the other way each, nailed, his stencil on
    // one; a taped card box on top.
    const r = seeded(3020);
    for (const [x, s, h, flip] of [[-32, 36, 34, false], [6, 30, 30, true]]) crateBox(g, r, x, 0, s, h, flip);
    g.fillStyle = 'rgba(20,14,8,.55)';
    g.font = 'bold 7px Sora, sans-serif';
    g.fillText('W.', -26, -9);
    // The card box on top, taped, a label.
    const c = [112, 84, 50];
    g.fillStyle = vgrad(g, -58, -34, [[0, rgb(blend(c, [255, 236, 200], 0.18))], [0.3, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.4))]]);
    g.fillRect(-20, -58, 30, 24);
    seg(g, rgb(blend(c, [0, 0, 0], 0.4)), 1, [[-19, -55], [9, -55]]);
    g.fillStyle = rgb(blend(c, [230, 210, 170], 0.25));
    g.fillRect(-7.5, -58, 5, 9);
    g.fillStyle = 'rgba(226,216,186,.8)';
    g.fillRect(-16, -46, 11, 7);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(8, -58, 2, 24);
  } else if (k === 'liftcrates') {
    // Dec 5 (Adrian: crates in the lift's hall, make it alive; the pile mine): a pallet of three waiting to go up, the top one across,
    // a strap round the bottom two with its buckle, and a loose tall one leaning on the pile, a chalked tally on it.
    const r = seeded(6690);
    g.fillStyle = '#0d0a07';
    g.fillRect(-46, -7, 76, 7);
    for (let x = -45; x < 29; x += 11) {
      g.fillStyle = vgrad(g, -7, -4, [[0, rgb(blend(WD[2], [255, 236, 200], 0.1))], [1, rgb(WD[1])]]);
      g.fillRect(x, -7, 9, 3);
    }
    for (const x of [-44, -10, 24]) {
      g.fillStyle = rgb(WD[0]);
      g.fillRect(x, -4, 6, 4);
    }
    crateBox(g, r, -44, -7, 34, 30, false, PINE);
    crateBox(g, r, -8, -7, 36, 34, true, PINE);
    crateBox(g, r, -30, -41, 40, 26, true, PINE);
    seg(g, rgb([46, 42, 34]), 2.4, [[-45, -24], [29, -26]]);
    g.fillStyle = rgb(BR[1]);
    g.fillRect(-12, -28, 6, 6);
    g.save();
    g.translate(46, 0);
    g.rotate(-0.12);
    crateBox(g, r, -12, 0, 22, 48, false, PINE);
    for (const [a, b, c, d] of [[-7, -36, -7, -30], [-4, -36, -4, -30], [-1, -36, -1, -30], [-9, -31, 2, -35]]) seg(g, 'rgba(230,222,200,.6)', 1, [[a, b], [c, d]]);
    g.restore();
  }
  else if (k === 'can') {
    // His watering can and Greg's ball on the lawn.
    fillPts(g, rgb([92, 104, 90]), [[-8, 0], [8, 0], [7, -14], [-7, -14]]);
    seg(g, rgb([92, 104, 90]), 2, [[7, -10], [18, -18]]);
    ell(g, rgb(RED), 34, -4, 4, 4);
  } else if (k === 'pots') for (const [x, h] of [[-20, 16], [0, 22], [22, 14]]) {
    fillPts(g, rgb([120, 66, 40]), [[x - 7, 0], [x + 7, 0], [x + 9, -h * 0.6], [x - 9, -h * 0.6]]);
    J.fern(g, x, -h * 0.6, 0.35 + h / 80, r);
  }
  else if (k === 'shed') {
    // His potting shed: glass frames on timber, seed trays inside.
    g.fillStyle = rgb(WD[1]);
    g.fillRect(-40, -70, 80, 70);
    g.fillStyle = 'rgba(160,190,170,.28)';
    for (const x of [-34, -4]) g.fillRect(x, -62, 26, 34);
    fillPts(g, rgb(WD[0]), [[-46, -70], [0, -96], [46, -70]]);
    g.fillStyle = rgb([60, 80, 40]);
    g.fillRect(-36, -30, 72, 6);
  }
  else if (k === 'generator') {
    // His generator (Nov 30, Adrian's pick of power): a diesel set on skids, louvred housing, fuel tank, exhaust up into the rock.
    ell(g, 'rgba(0,0,0,.5)', 0, 0, 74, 6);
    g.fillStyle = rgb(ST[0]);
    g.fillRect(-66, -8, 132, 8);
    g.fillStyle = vgrad(g, -72, -8, [[0, rgb([86, 82, 64])], [0.15, rgb([62, 60, 48])], [1, rgb([30, 30, 26])]]);
    g.beginPath();
    g.roundRect(-60, -72, 96, 64, 5);
    g.fill();
    seg(g, 'rgba(240,230,200,.35)', 1, [[-56, -71.4], [32, -71.4]]);
    for (let y = -62; y < -20; y += 7) seg(g, 'rgba(0,0,0,.55)', 2, [[-50, y], [-6, y]]);
    for (let y = -62; y < -20; y += 7) seg(g, 'rgba(255,240,210,.1)', 1, [[-50, y + 1.6], [-6, y + 1.6]]);
    g.fillStyle = rgb(ST[1]);
    g.fillRect(4, -60, 26, 34);
    ell(g, '#d8ccb0', 12, -50, 5, 5);
    ell(g, '#d8ccb0', 24, -50, 5, 5);
    ell(g, rgb(BR[2]), 17, -34, 3, 3);
    g.fillStyle = hgrad(g, 40, 64, [[0, rgb([60, 30, 22])], [0.4, rgb([110, 50, 34])], [1, rgb([40, 18, 12])]]);
    g.fillRect(40, -44, 24, 36);
    g.fillStyle = rgb(BR[2]);
    g.fillRect(48, -50, 8, 6);
    g.fillStyle = hgrad(g, -46, -36, [[0, rgb(ST[1])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(-46, -200, 10, 128);
    g.fillStyle = vgrad(g, -210, -196, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(-50, -208, 18, 10);
    glow(g, '0,0,0', -41, -205, 26, 0.6, 30);
  } else if (k === 'pump') {
    // The garden's sump pump: a motor on a plinth, its riser pipe and valve (it kicks on now and then; the shake is live).
    ell(g, 'rgba(0,0,0,.45)', 0, 0, 34, 4);
    g.fillStyle = rgb(CO[1]);
    g.fillRect(-28, -8, 56, 8);
    g.fillStyle = hgrad(g, -22, 10, [[0, rgb([40, 56, 52])], [0.35, rgb([86, 110, 100])], [1, rgb([22, 30, 28])]]);
    g.beginPath();
    g.roundRect(-22, -34, 32, 26, 6);
    g.fill();
    for (let x = -18; x < 8; x += 4) seg(g, 'rgba(0,0,0,.35)', 1, [[x, -32], [x, -10]]);
    g.fillStyle = hgrad(g, 12, 22, [[0, rgb(BR[0])], [0.4, rgb(BR[2])], [1, rgb(BR[0])]]);
    g.fillRect(12, -60, 10, 52);
    g.fillRect(12, -64, 40, 8);
    g.strokeStyle = rgb(RED);
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(17, -40, 7, 0, TAU);
    g.stroke();
  } else if (k === 'ext') {
    // A fire extinguisher on its wall bracket (Dec 2, Adrian: upgrade it): a domed cylinder lit down one side, a cream band with
    // its label, the steel strap round it, valve, lever and carry handle, a gauge, the hose to a horn clipped at its side, the pin's
    // ring, and its sign over it.
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-6, -84, 16, 16);
    g.fillStyle = rgb(RED);
    g.fillRect(-8, -86, 16, 16);
    g.fillStyle = '#e6dcc4';
    fillPts(g, '#e6dcc4', [[-3, -74], [3, -74], [3, -79], [5, -79], [0, -83], [-5, -79], [-3, -79]]);
    g.fillStyle = rgb(ST[1]);
    g.fillRect(-2, -62, 4, 8);
    const red = hgrad(g, -8, 8, [[0, rgb([60, 14, 10])], [0.3, rgb([176, 52, 34])], [0.42, rgb([214, 96, 70])], [0.55, rgb([150, 40, 26])], [1, rgb([40, 10, 6])]]);
    g.fillStyle = red;
    g.beginPath();
    g.roundRect(-8, -48, 16, 46, [7, 7, 3, 3]);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-8, -4, 16, 2);
    g.fillStyle = hgrad(g, -8, 8, [[0, '#8e8470'], [0.35, '#e6dcc4'], [1, '#6e6454']]);
    g.fillRect(-8, -32, 16, 12);
    for (const ly of [-29, -26, -23]) seg(g, 'rgba(40,30,20,.55)', 0.7, [[-5, ly], [ly === -29 ? 5 : 3, ly]]);
    g.fillStyle = hgrad(g, -9, 9, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(-9, -40, 18, 3);
    g.fillStyle = hgrad(g, -3, 3, [[0, rgb(BR[1])], [0.5, rgb(BR[3])], [1, rgb(BR[1])]]);
    g.fillRect(-3, -54, 6, 7);
    seg(g, rgb(ST[3]), 2, [[-2, -54], [8, -57]]);
    seg(g, rgb(ST[2]), 2, [[-2, -52], [8, -53]]);
    g.strokeStyle = rgb(BR[3]);
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(-4.5, -56, 1.6, 0, TAU);
    g.stroke();
    ell(g, '#0c0c0d', -5, -50, 3, 3);
    ell(g, '#e6dcc4', -5, -50, 2.2, 2.2);
    seg(g, rgb(RED), 0.6, [[-5, -50], [-4, -51.6]]);
    curve(g, '#0c0c0c', 2, 3, -50, 14, -44, 11, -18);
    fillPts(g, '#141414', [[9.4, -18], [12.6, -18], [14, -9], [8, -9]]);
    g.fillStyle = rgb(ST[3]);
    g.fillRect(8, -16, 6, 1.4);
  } else if (k === 'bandsaw') {
    // Dec 5, the pattern shop: his band saw at your size (about 2 m), cast iron on a cabinet: the upper wheel's guard on a C-frame,
    // the blade down to the table, a plank half cut on it, its dust at the foot.
    ell(g, 'rgba(0,0,0,.4)', 0, 0, 26, 3);
    ell(g, rgb(PINE[2], 0.55), -10, -1, 16, 2.4);
    g.fillStyle = hgrad(g, -16, 16, [[0, rgb(ST[1])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(-16, -28, 32, 28);
    seg(g, 'rgba(0,0,0,.5)', 1, [[-12, -24], [-12, -4], [8, -4], [8, -24], [-12, -24]]);
    ell(g, rgb(BR[2]), 4, -14, 1.2, 1.2);
    g.fillStyle = hgrad(g, 9, 16, [[0, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(9, -64, 7, 34);
    g.fillStyle = vgrad(g, -66, -36, [[0, rgb(ST[4])], [0.3, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.beginPath();
    g.arc(-2, -51, 15, 0, TAU);
    g.fill();
    g.strokeStyle = rgb(ST[1]);
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(-2, -51, 12, 0, TAU);
    g.stroke();
    ell(g, rgb(ST[1]), -2, -51, 3, 3);
    g.fillStyle = rgb(BR[2]);
    g.fillRect(-8, -42, 12, 3);
    seg(g, 'rgba(232,234,238,.95)', 1.3, [[-8, -37], [-8, -28]]);
    g.fillStyle = rgb(ST[2]);
    g.fillRect(-10, -40, 4, 4);
    g.fillStyle = vgrad(g, -32, -28, [[0, rgb(ST[4])], [1, rgb(ST[2])]]);
    g.fillRect(-24, -32, 44, 4);
    g.fillStyle = vgrad(g, -37, -32, [[0, rgb(PINE[3])], [1, rgb(PINE[1])]]);
    g.fillRect(-22, -37, 16, 5);
    seg(g, rgb(PINE[0]), 0.7, [[-8, -37], [-13, -34], [-22, -33.6]]);
  } else if (k === 'patterns') {
    // Finished patterns waiting for the forge, against the wall: a flywheel leaning, a gear, a core box.
    ell(g, 'rgba(0,0,0,.4)', 2, 0, 36, 3);
    g.save();
    g.translate(-18, 0);
    g.rotate(-0.1);
    patternPiece(g, -22, 0, 'fly', 44);
    g.restore();
    patternPiece(g, 2, 0, 'gear', 24);
    patternPiece(g, 22, 0, 'box', 13);
  } else if (k === 'shavings') {
    // Curled shavings and sawdust swept under his bench.
    const r2 = seeded(907);
    ell(g, rgb(PINE[1], 0.8), 0, -1, 26, 3);
    for (let i = 0; i < 16; i++) {
      const x = (r2() - 0.5) * 44;
      const y = -2 - r2() * 4;
      g.strokeStyle = rgb(PINE[2 + (i & 1)]);
      g.lineWidth = 0.9;
      g.beginPath();
      g.arc(x, y, 1.4 + r2() * 1.6, r2() * TAU, r2() * TAU + 4.5);
      g.stroke();
    }
  } else if (k === 'bed') {
    // Greg's bed: a tyre with a blanket in it (the dog himself is the page's).
    ell(g, '#151515', 0, -6, 34, 8);
    ell(g, rgb([92, 32, 24]), 0, -8, 28, 5);
    ell(g, '#d8c8a0', 46, -3, 8, 3);
  } else if (k === 'radio') {
    g.fillStyle = rgb(WD[1]);
    g.fillRect(-16, -30, 32, 30);
    g.fillStyle = rgb([200, 170, 110]);
    g.fillRect(-12, -26, 24, 8);
    ell(g, rgb(WD[0]), 0, -10, 7, 7);
  } else if (k === 'armchair') {
    g.fillStyle = rgb([70, 30, 22]);
    g.fillRect(-26, -60, 52, 34);
    g.fillRect(-32, -36, 64, 24);
    g.fillStyle = rgb([92, 42, 30]);
    g.fillRect(-26, -28, 52, 8);
    g.fillStyle = rgb(WD[0]);
    g.fillRect(-28, -12, 5, 12);
    g.fillRect(23, -12, 5, 12);
  } else if (k === 'stack') {
    // Piles of books on the floor, the top one open.
    for (const [x, n] of [[-30, 7], [2, 11], [30, 5]]) {
      let y = 0;
      for (let i = 0; i < n; i++) {
        const w = 24 + r() * 6;
        const th = 4.5 + r() * 2.5;
        const dx = x - w / 2 + (r() - 0.5) * 4;
        g.fillStyle = rgb(blend(SPINES[Math.floor(r() * SPINES.length)], [0, 0, 0], r() * 0.2));
        g.fillRect(dx, y - th, w, th);
        g.fillStyle = 'rgba(226,212,178,.55)';
        g.fillRect(dx + w - 3, y - th + 1, 2, th - 2);
        seg(g, 'rgba(255,240,210,.16)', 0.8, [[dx, y - th + 0.4], [dx + w, y - th + 0.4]]);
        y -= th;
      }
      if (n === 11) {
        fillPts(g, '#e2d8bf', [[x - 14, y], [x, y - 3], [x + 14, y], [x, y + 1]]);
        seg(g, 'rgba(60,50,36,.5)', 0.6, [[x, y - 3], [x, y + 1]]);
      }
      if (n === 5) puzzleCube(g, x - 6, y, 12, 3, 61);
    }
  } else if (k === 'globe') {
    // His globe on a wooden stand, a brass ring round it.
    for (const dx of [-12, 12]) seg(g, rgb(WD[1]), 3, [[dx, 0], [dx * 0.4, -22]]);
    seg(g, rgb(WD[1]), 3, [[0, 0], [0, -22]]);
    ell(g, rgb(WD[2]), 0, -24, 8, 3);
    ell(g, rgb([52, 78, 86]), 0, -46, 18, 18);
    for (const [x, y, a, b] of [[-6, -54, 7, 5], [5, -42, 5, 8], [-9, -38, 3, 4], [9, -56, 4, 3]]) ell(g, rgb([150, 128, 82]), x, y, a, b, 0.4);
    ell(g, 'rgba(255,250,236,.18)', -6, -54, 8, 6);
    ell(g, 'rgba(0,0,0,.3)', 6, -40, 12, 12);
    g.strokeStyle = rgb(BR[2]);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, -46, 21, -2.4, 2.4);
    g.stroke();
  } else if (k === 'chess') {
    // A small round table, a game he plays against himself half done.
    seg(g, rgb(WD[1]), 4, [[0, 0], [0, -32]]);
    ell(g, rgb(WD[1]), 0, -1, 10, 2.4);
    ell(g, rgb(WD[0]), 0, -32, 19, 4);
    ell(g, rgb(WD[2]), 0, -34, 19, 4);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? '#d8ccb0' : '#2a2018';
      g.fillRect(-12 + i * 6, -37 + j * 2, 6, 2);
    }
    for (const [x, h, c] of [[-10, 5, '#d8ccb0'], [-4, 7, '#d8ccb0'], [3, 6, '#1a1410'], [8, 8, '#1a1410'], [11, 4, '#d8ccb0']]) {
      fillPts(g, c, [[x - 1.6, -37], [x + 1.6, -37], [x + 0.8, -37 - h], [x - 0.8, -37 - h]]);
      ell(g, c, x, -37 - h, 1.6, 1.6);
    }
  } else if (k === 'bin') {
    // His waste basket, full of crumpled drawings, two on the floor.
    fillPts(g, rgb(ST[2]), [[-10, 0], [10, 0], [13, -26], [-13, -26]]);
    for (let x = -9; x < 10; x += 4) seg(g, 'rgba(0,0,0,.35)', 0.8, [[x, -1], [x * 1.25, -25]]);
    ell(g, rgb(ST[3]), 0, -26, 13, 2.4);
    for (const [x, y, s] of [[-6, -24, 6], [4, -25, 7], [9, -23, 5], [21, 0, 5.5]]) crumple(g, x, y, s);
  } else if (k === 'ammo') for (const [x, y] of [[-20, 0], [10, 0], [-6, -16]]) {
    g.fillStyle = rgb([58, 62, 44]);
    g.fillRect(x - 14, y - 16, 28, 16);
    g.fillStyle = rgb(BR[2]);
    g.fillRect(x - 4, y - 14, 8, 3);
  }
  else if (k === 'emitter') {
    g.fillStyle = rgb(ST[1]);
    g.fillRect(-6, -200, 12, 200);
    for (let y = -190; y < 0; y += 40) ell(g, 'rgba(200,60,40,.6)', 0, y, 2, 2);
  } else if (k === 'panel') {
    g.fillStyle = rgb(ST[1]);
    g.fillRect(-30, -90, 60, 90);
    rivets(g, -28, 28, -86, 8);
    for (let k2 = 0; k2 < 6; k2++) ell(g, k2 % 2 ? 'rgba(120,200,120,.6)' : 'rgba(220,170,80,.6)', -18 + (k2 % 3) * 18, -64 + Math.floor(k2 / 3) * 14, 2.4, 2.4);
  }
  ell(g, 'rgba(0,0,0,.3)', 0, 0, 40, 3);
  if (k0) g.restore();
}
const propArt = (k) => sprite(`hw-prop${k}`, [-120, -240, 240, 250], (g) => paintProp(g, k));

// ---------- What the page calls: behind everyone ----------
export function drawHomeBack(g, road, seen, camp, now, you) {
  const l = seen.l;
  const right = seen.l + seen.w;
  if (right < FROM) return;
  const vx = (l + right) / 2;
  Q = g.getTransform().a || 1;
  pieceFrame(g, l, right);
  evict(l, right);
  // The mountain. Dec 5: it starts behind his back hall's wall, so the rock outside his door (`mouthRock`) shows, not its edge.
  g.save();
  if (l < HM.HOUSE + 400) {
    g.beginPath();
    g.rect(HM.HOUSE, -2000, 1e5, 4000);
    g.clip();
  }
  onPlane(g, vx, MOUNT_Z, () => {
    for (let i = Math.floor((l - 300) / MT_W); i * MT_W < right + 300; i++) if (i * MT_W + MT_W > FROM - 100) put(g, mountTile(i));
  });
  g.restore();
  if (l < HM.GARDEN[1] + 200 && right > HM.GARDEN[0] - 200) {
    onPlane(g, vx, 40, () => put(g, caveArt()));
    if (l < 4400 && right > 3940) FL.drawFall(g, vx, seen.t, seen.t + seen.h, now);
  }
  // Dec 1, the kitchen garden: his beans climbing strings to the bridge's underside, strawberries in buckets off it, and his string
  // of bulbs across the cavern, all at the back of the lawn, behind his trees.
  if (l < HM.GARDEN[1] + 100 && right > HM.GARDEN[0] - 100) {
    onPlane(g, vx, PROP_Z + 4, () => stamp(g, sprite('hw-climbers', [3560, -10, 1180, LAWN + 20], (c) => GD.paintClimbers(c, L2 + 36))));
    onPlane(g, vx, PROP_Z + 3, () => stamp(g, sprite('hw-festoon', [3590, 190, 1120, 110], GD.paintFestoon)));
  }
  // His rooms' back walls, at the floors' back edge.
  onPlane(g, vx, WALL_Z, () => {
    for (const R of ROOMS) {
      if (R.x1 + 60 < l || R.x0 - 60 > right) continue;
      // Beside the garden a back wall ends inside its pier (Dec 2: it peeked out past it).
      const over = R.y === L3 ? 0 : 20;
      const x0 = R.x0 === HM.GARDEN[1] ? R.x0 - over : R.x0 - 60;
      const x1 = R.x1 === HM.GARDEN[0] ? R.x1 + over : R.x1 + 60;
      const e = wallArt(R);
      const [bx, by, bw, bh] = e.box;
      const a = Math.max(x0, bx);
      const w = Math.min(x1, bx + bw) - a;
      g.drawImage(e.c, (a - bx) * e.q, 0, w * e.q, e.c.height, a, by, w, bh);
    }
  });
  // Dec 4: his rock past the right stairwell's end wall.
  if (right > 7030) onPlane(g, vx, WALL_Z, () => stamp(g, endRock()));
  // His back hall's door in the rock (Dec 5): a rough jamb over where the hall's back wall begins, so it doesn't end on a line.
  if (l < DOOR_JAMB + 80) onPlane(g, vx, WALL_Z, () => stamp(g, doorJamb()));
  // The ceiling over the top storey: his rock, a girder along it (over the beam hall and the stairs, and over the balcony wing).
  for (const [a, b] of [[2330, 3620], [4680, 7010]]) {
    if (!(l < b && right > a)) continue;
    put(g, roofRock(a, b));
    girder(g, Math.max(l, a), Math.min(right, b), ROOF - 2);
  }
  // The lamps' wash on the walls, and his garden trees behind the lawn.
  onPlane(g, vx, WALL_Z - 1, () => {
    for (const [x, y, k, a] of LAMPS) if (x > l - 200 && x < right + 200) wallWash(g, x, y, k, a);
  });
  // The walls' shade on the back walls (Dec 2).
  onPlane(g, vx, WALL_Z - 1, () => {
    for (const w of SEPS) if (w.x + 120 > l && w.x - 120 < right) put(g, pierShade(w));
  });
  // The floors, higher (further back) first, and the odd ones (shelves, tables, stairs) in their place.
  const list = pieces();
  // The lawn goes in before the ground floor it steps down from, so that floor's end lies over it.
  // Dec 4: a stairwell goes in whole, just after the floor it stands on.
  const z = (p) => (p.look === 'turf' ? L1 - 0.5 : p.look === 'shelf' ? L1 + 0.5 : p.look === 'stair' || p.look === 'grate' ? wellOf(p).floor + 0.25 : p.y);
  const order = [...list.filter((p) => p.x1 + 160 > l && p.x0 - 160 < right), ...HM.FLOORS.filter((pl) => odd(pl) && pl.look !== 'stone' && pl.x + pl.w + 140 > l && pl.x - 140 < right)].sort((a, b) => z(a) - z(b));
  // Each storey's jambs stand on its floors, behind its stairs, low shelves and props.
  const storeys = [L3, L2, L1];
  const jambs = () => {
    const y = storeys.shift();
    if (y === L1) drawSill(g, vx, l, right);
    drawJambs(g, vx, l, right, y);
  };
  for (const p of order) {
    while (storeys.length && (z(p) > storeys[0] || (p.x0 === undefined && z(p) === storeys[0]))) jambs();
    if (p.x0 !== undefined) drawPieceAt(g, vx, p, 0, false, l, right);
    else if (p.look === 'stair' || p.look === 'grate') {
      if (p === wellOf(p).lower) drawWell(g, vx, wellOf(p), now);
    } else stamp(g, oddArt(p));
  }
  while (storeys.length) jambs();
  // The pond between the stepping stones.
  if (l < HM.POND[1] + 100 && right > HM.POND[0] - 100) GD.drawCistern(g, vx, now, () => {
    for (const pl of HM.FLOORS) if (pl.look === 'stone') stamp(g, oddArt(pl));
  });
  // The gear pit under his shop's sliding bed (Dec 9: its walls, rails and meshed gears, machineshop.js).
  if (l < 6300 && right > 5800) MS.drawPit(g, vx, camp?.hm?.st ?? now / 33);
  if (l < 6300 && right > 5800) onPlane(g, vx, -DZ, () => put(g, pitFace()));
  // His garden's trees, his things at the back of their floors, and the garden's lamp posts.
  if (l < HM.GARDEN[1] + 300 && right > HM.GARDEN[0] - 300) onPlane(g, vx, PROP_Z + 2, () => {
    // Never through the outside walls.
    g.beginPath();
    g.rect(HM.GARDEN[0] + 2, TOP, HM.GARDEN[1] - HM.GARDEN[0] - 4, 900 - TOP);
    g.clip();
    for (const t of TREES) if (t.x > l - 300 && t.x < right + 300) stamp(g, sprite(`hw-tree${t.x}`, [t.x - 260, LAWN - t.h - 200, 520, t.h + 220], (c) => paintTree(c, t)));
  });
  onPlane(g, vx, PROP_Z, () => {
    SV.drawServerBack(g, l, right, now, you);
    for (const [x, y, k] of PROPS) if (x > l - 140 && x < right + 140) stamp(g, propArt(k), x, y);
  });
  // The machine shop's columns, on its floor (Dec 9).
  if (l < 6300 && right > 5800) MS.drawColumns(g, vx, l, right);
  // His hens on the left lawn (Dec 1), out of your way when you come near.
  if (l < 4100 && right > 3600) onPlane(g, vx, 4, () => GD.drawHens(g, now, you));
  // The pump's pipe (Nov 30): along the gutter, up the cavern's far wall, across under the roof and down into his tank.
  if (l < 4700 && right > 3990) onPlane(g, vx, PROP_Z, () => {
    for (const [x0, y0, x1, y1] of PIPE_RUN) {
      const v = x0 === x1;
      const st = [[0, rgb(BR[0])], [0.35, rgb(BR[2])], [0.6, rgb(BR[1])], [1, rgb(BR[0])]];
      g.fillStyle = v ? hgrad(g, x0 - 5, x0 + 5, st) : vgrad(g, y0 - 5, y0 + 5, st);
      if (v) g.fillRect(x0 - 5, Math.min(y0, y1) - 5, 10, Math.abs(y1 - y0) + 10);
      else g.fillRect(Math.min(x0, x1) - 5, y0 - 5, Math.abs(x1 - x0) + 10, 10);
    }
    for (let y = L1 - 120; y > PIPE_TOP; y -= 120) {
      g.fillStyle = rgb(ST[1]);
      g.fillRect(PIPE_WALL - 9, y, 18, 5);
    }
  });
  drawLive(g, vx, l, right, camp, now, you);
  // The walls between his rooms (Nov 30): over the lines' ends, so what they carry goes through the wall, not out of the air.
  for (const w of [...HM.WALLS, END_WALL]) if (w.x + 60 > l && w.x - 60 < right) drawWall(g, vx, w);
  // A soft shadow under your feet and his dogs' (the War Room's), fainter the higher you are over the floor.
  if (you && you.x > FROM) {
    const fy = floorUnder(you.x, you.y);
    if (fy - you.y < 90) footShadow(g, you.x, fy, 15, fy - you.y);
  }
  for (const d of camp?.dg ?? []) if (d[0] > l - 40 && d[0] < right + 40) footShadow(g, d[0], d[1], 22);
}

// Under the gear pit its floor's front, the same footing on the same rock as the floors either side (Dec 9).
const pitFace = () => baked('hw-pitface', [MS.PIT.x0, MS.PIT.bot - 2, MS.PIT.x1 - MS.PIT.x0, FOOT - MS.PIT.bot + 4], (g) => builtFace(g, { x0: MS.PIT.x0, x1: MS.PIT.x1, w: MS.PIT.x1 - MS.PIT.x0, y: MS.PIT.bot, look: 'concrete' }, MS.PIT.x0, MS.PIT.x1, FOOT));
// ---------- Live: what moves ----------
// His lift's height as the room last sent it (Dec 5): it moves on J, not on the clock.
let liftY = L1;
const moverNow = (m, t, st) => (m.call ? { x: m.x, y: liftY, k: 0 } : moverAt(m, m.shop ? st : t));
function drawLive(g, vx, l, right, camp, now, you) {
  const hm = camp?.hm;
  const t = hm?.t ?? Math.floor(now / 33);
  const st = hm?.st ?? t;
  liftY = hm?.lf ?? L1;
  // His moving floors.
  for (const m of HM.MOVERS) {
    const at = moverNow(m, t, st);
    if (at.x + m.w + 80 < l || at.x - 80 > right) continue;
    onPlane(g, vx, 0, () => drawMover(g, m, at, now, vx));
  }
  // J in his lift, while it'll go (Dec 5): the keycap over its call panel.
  if (camp?.lj && HM.LIFT_X < right + 60) keycap(g, HM.LIFT_X + 26, liftY - 98 + Math.sin(now / 260) * 1.5);
  // His lift up to the Workbench (Dec 6), and J over its call box once you're in it.
  if (HM.TOP_LIFT.x < right + 80 && HM.TOP_LIFT.x + CAR.w > l - 80) drawTopLift(g);
  if (camp?.tj && !topLift.hide) keycap(g, HM.TOP_LIFT.x + CAR.w - 15, L3 - 84 + Math.sin(now / 260) * 1.5);
  // The line shaft in his shop: the shaft, pulleys turning, belts down to each machine.
  if (l < 6650 && right > 5600) onPlane(g, vx, PROP_Z, () => {
    const y = HM.L1 - 214;
    for (const hx of [5700, 6000, 6300, 6560]) seg(g, rgb(ST[2]), 2.4, [[hx, ceilOver(y)], [hx, y]]);
    seg(g, rgb(ST[3]), 5, [[5660, y], [6600, y]]);
    // Dec 1: down to the pulleys of the machines as scaled to you (paintProp k0).
    for (const [x, to] of MS.BELTS) {
      const a = (st * 0.18) % TAU;
      ell(g, rgb(ST[2]), x, y, 12, 12);
      seg(g, rgb(BR[2]), 2, [[x + Math.cos(a) * 10, y + Math.sin(a) * 10], [x - Math.cos(a) * 10, y - Math.sin(a) * 10]]);
      // The belt, its stitch running down one side and up the other.
      for (const s of [-1, 1]) {
        seg(g, '#3a2a1c', 3, [[x + s * 11, y], [x + s * 8, HM.L1 + to]]);
        const u = ((st * 0.05 * s) % 1 + 1) % 1;
        const yy = y + (HM.L1 + to - y) * u;
        seg(g, 'rgba(220,190,140,.5)', 2, [[x + s * (11 - 3 * u), yy], [x + s * (11 - 3 * u), yy + 5]]);
      }
    }
  });
  // The saws coming up out of the bench.
  for (const s of HM.SAWS) {
    if (s.x < l - 60 || s.x > right + 60) continue;
    const c = cycle(s, st);
    const up = c.on ? 1 : c.warn;
    onPlane(g, vx, 0, () => MS.drawSaw(g, vx, s, up, now));
  }
  // The forge's launder, the iron running, the pour and the moulds (Dec 5 revamp, foundry.js; the ladle is a line item, lineItem).
  FO.drawForgeLive(g, vx, t, now, l, right, WALL_Z);
  // His control room's relay cabinets (Dec 5, were sandbags against the turret, gone now): cover from its camera (servers.js).
  onPlane(g, vx, 0, () => SV.drawServerCover(g, HM.BAGS, l, right, now));
  // The laser run (Dec 5): his housings at both ends, a roof track hung from the ceiling and a floor track between them, and each
  // laser's two heads riding them (its beam is drawn over you, in drawHomeOver).
  const LZ = HM.LASERS;
  if (LZ.x1 + 40 > l && LZ.x0 - 40 < right) onPlane(g, vx, 0, () => {
    const top = LZ.y - LZ.h;
    for (let x = LZ.x0 + 40; x < LZ.x1; x += 150) {
      g.fillStyle = rgb(ST[1]);
      g.fillRect(x - 1.5, ROOF, 3, top - 4 - ROOF);
    }
    g.fillStyle = vgrad(g, top - 6, top, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(LZ.x0, top - 6, LZ.x1 - LZ.x0, 6);
    g.fillStyle = vgrad(g, LZ.y - 4, LZ.y, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(LZ.x0, LZ.y - 4, LZ.x1 - LZ.x0, 4);
    // The housings: each laser comes out of the left pair and goes into the right.
    for (const [hx, y, hh] of [[LZ.x0 - 26, top - 16, 26], [LZ.x0 - 26, LZ.y - 22, 22], [LZ.x1, top - 16, 26], [LZ.x1, LZ.y - 22, 22]]) {
      g.fillStyle = hgrad(g, hx, hx + 26, [[0, rgb(ST[1])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
      g.fillRect(hx, y, 26, hh);
      rivets(g, hx + 4, hx + 22, y + 4, 9);
    }
    for (const x of HM.lasersAt(t, HM.laserGap(hm?.lz ?? 0))) {
      g.fillStyle = rgb(ST[2]);
      g.fillRect(x - 5, top - 8, 10, 9);
      g.fillRect(x - 5, LZ.y - 8, 10, 6);
      g.fillStyle = '#ff5a3a';
      g.fillRect(x - 1.5, top, 3, 1.5);
      g.fillRect(x - 1.5, LZ.y - 9.5, 3, 1.5);
    }
  });
  // The lockdown: his shutters dropping one after the other, a lamp turning.
  const sh = hm?.sh ?? -1;
  for (const s of HM.LOCKDOWN.shutters) {
    if (s.x < l - 60 || s.x > right + 60) continue;
    const u = shutAt(s, sh, t);
    onPlane(g, vx, 0, () => {
      const top = HM.L3 - 232;
      const y = top + u * 232;
      g.fillStyle = rgb(ST[1]);
      g.fillRect(s.x - 20, top - 6, 40, 8);
      if (u > 0) {
        g.fillStyle = rgb(ST[2]);
        g.fillRect(s.x - 16, top, 32, y - top);
        for (let yy = top + 6; yy < y; yy += 8) seg(g, rgb(ST[0], 0.6), 1, [[s.x - 16, yy], [s.x + 16, yy]]);
        g.fillStyle = rgb(BR[2]);
        g.fillRect(s.x - 16, y - 6, 32, 6);
      }
    });
  }
  if (sh >= 0) {
    const x = HM.LOCKDOWN.shutters[0].x - 80;
    if (x > l - 60 && x < right + 60) glow(g, '255,90,50', x, ROOF + 60, 60, 0.3 + 0.3 * Math.sin(now / 90), 30);
  }
  // His levers, down while they work.
  HM.LEVERS.forEach((lv, i) => {
    if (lv.x < l - 60 || lv.x > right + 60) return;
    const on = lv.kind === 'brake' ? hm?.br > 0 : hm?.ms > 0;
    onPlane(g, vx, PROP_Z, () => {
      g.fillStyle = rgb(ST[1]);
      g.fillRect(lv.x - 12, lv.y - 60, 24, 40);
      rivets(g, lv.x - 10, lv.x + 10, lv.y - 56, 6);
      const a = on ? 0.9 : -0.6;
      seg(g, rgb(ST[4]), 3, [[lv.x, lv.y - 40], [lv.x + Math.sin(a) * 26, lv.y - 40 - Math.cos(a) * 26]]);
      ell(g, rgb(RED), lv.x + Math.sin(a) * 26, lv.y - 40 - Math.cos(a) * 26, 4, 4);
    });
    if (camp?.hl === i) keycap(g, lv.x, lv.y - 82 + Math.sin(now / 260) * 1.5);
  });
  // Nov 30, realism. His vent stack's fans, turning.
  if (l < STACK + 80 && right > 4900) onPlane(g, vx, WALL_Z - 1, () => {
    for (const [x, y] of [[5300, L1 - 244], [STACK, L2 - 200], [STACK, L3 - 196]]) {
      const a0 = (now / 260) % TAU;
      for (let k = 0; k < 5; k++) {
        const a1 = a0 + (k / 5) * TAU;
        fillPts(g, rgb(ST[3]), [[x, y], [x + Math.cos(a1 - 0.25) * 25, y + Math.sin(a1 - 0.25) * 25], [x + Math.cos(a1 + 0.2) * 25, y + Math.sin(a1 + 0.2) * 25]]);
      }
      ell(g, rgb(BR[2]), x, y, 4, 4);
    }
  });
  // Water through the rock: drops falling into his gutters, a ring where each lands.
  for (const [x, top] of DRIPS) {
    if (x < l - 20 || x > right + 20) continue;
    const per = 1500 + (x % 7) * 230;
    const u = ((now + x * 37) % per) / per;
    const fall = Math.min(1, u / 0.45);
    if (u < 0.45) {
      const y = top + (L1 - 6 - top) * fall * fall;
      g.fillStyle = 'rgba(200,220,226,.75)';
      g.fillRect(x - 0.8, y - 3, 1.6, 4);
    } else if (u < 0.7) {
      const k = (u - 0.45) / 0.25;
      g.strokeStyle = `rgba(200,220,226,${(0.5 * (1 - k)).toFixed(2)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, L1 - 5, 2 + k * 8, 0.8 + k * 1.6, 0, 0, TAU);
      g.stroke();
    }
  }
  // The sump pump kicks on now and then: it shudders, its lamp on, a pulse up the pipe to the tank.
  const pumping = t % PUMP_EVERY < PUMP_ON;
  if (pumping && l < 4100 && right > 3900) onPlane(g, vx, PROP_Z, () => {
    const jig = Math.sin(now / 18) * 0.8;
    stamp(g, propArt('pump'), 4005 + jig, LAWN);
    glow(g, '255,200,120', 3999, LAWN - 40, 6, 0.8, 3);
  });
  if (pumping && l < 4700 && right > 3990) {
    const u = ((t % PUMP_EVERY) / PUMP_ON * 2) % 1;
    const y = LAWN - 9 + (PIPE_TOP - LAWN + 9) * u;
    onPlane(g, vx, PROP_Z, () => glow(g, '200,230,236', PIPE_WALL, y, 10, 0.35, 8));
  }
  // His generator: running, so it trembles a hair, its lamp lit, a breath of exhaust at the rock.
  if (l < 1880 && right > 1600) {
    onPlane(g, vx, PROP_Z, () => glow(g, '255,190,110', 1757, L1 - 50, 5, 0.9, 2));
    for (let k = 0; k < 4; k++) {
      const u = ((now / 2200 + k / 4) % 1);
      glow(g, '120,116,108', 1699 + Math.sin(u * 5 + k) * 6, L1 - 210 - u * 50, 8 + u * 16, 0.16 * (1 - u), 10 + u * 10);
    }
  }
  // His overhead lines (Nov 30): the rail, then each item on its hook, its shadow on the floor where you hide under it.
  for (const L of HM.LINES) {
    if (L.x1 + 60 < l || L.x0 - 60 > right) continue;
    const items = lineItems(L, L.shop ? st : t);
    const floor = L.y > L2 ? L1 : L2;
    const ry = L.y - L.h - 26;
    onPlane(g, vx, 0, () => {
      // Dec 9: never on the air over the gear pit, only on its bed.
      const pit = L.shop && L.y > L2;
      if (pit) {
        const bed = moverNow(HM.MOVERS.find((m) => m.look === 'bed'), t, st);
        g.save();
        g.beginPath();
        g.rect(l - 200, floor - 20, MS.PIT.x0 - l + 200, 40);
        g.rect(bed.x, floor - 20, 110, 40);
        g.rect(MS.PIT.x1, floor - 20, right - MS.PIT.x1 + 200, 40);
        g.clip();
      }
      for (const ix of items) {
        if (ix + L.w < L.x0 - 2 || ix > L.x1 + 2) continue;
        const a = Math.max(L.x0, ix);
        const b = Math.min(L.x1, ix + L.w);
        if (b - a < 8) continue;
        g.fillStyle = 'rgba(0,0,0,.42)';
        g.beginPath();
        g.ellipse((a + b) / 2, floor, (b - a) / 2, 5, 0, 0, TAU);
        g.fill();
      }
      if (pit) g.restore();
    });
    onPlane(g, vx, 0, () => {
      for (let hx = L.x0 + 60; hx < L.x1; hx += 240) seg(g, rgb(ST[2]), 2, [[hx, ceilOver(ry)], [hx, ry]]);
      girder(g, L.x0 - 20, L.x1 + 20, ry - 8);
      g.save();
      g.beginPath();
      g.rect(L.x0, ry - 20, L.x1 - L.x0, L.h + 60 + (L.crane?.drop ?? 0));
      g.clip();
      for (const ix of items) if (ix + L.w > l - 20 && ix < right + 20) lineItem(g, L, ix, ry, now, L.shop ? st : t);
      g.restore();
    });
  }
  // His cameras: brass bodies on jointed arms, each turned where it looks, a ring over each filling as it makes you out.
  HM.WATCH.forEach((w, i) => {
    const [x, a, heat] = camp?.sv?.w?.[i] ?? [w.x, w.a, 0];
    if (x < l - 80 || x > right + 80) return;
    onPlane(g, vx, 0, () => drawCamera(g, w, x, a, hm?.ms > 0, now, heat ?? 0));
  });
}
// One thing on a line, hanging from its trolley at the rail.
function lineItem(g, L, ix, ry, now, t) {
  const cx = ix + L.w / 2;
  const top = L.y - L.h;
  const sway = L.look === 'wash' ? Math.sin(now / 700 + ix / 90) * 2 : 0;
  g.fillStyle = rgb(ST[1]);
  g.fillRect(cx - 12, ry - 4, 24, 8);
  for (const d of [-7, 7]) ell(g, rgb(ST[0]), cx + d, ry - 3, 3.5, 3.5);
  if (L.look === 'ladle') return FO.drawLadle(g, L, cx, ry, top, t);
  if (L.look === 'door') {
    // A car door, primer or his red, its window empty (the wall shows through), a handle, hung by two hooks through the frame.
    const red = Math.abs(Math.round(ix / L.gap)) % 3 === 0;
    const c = red ? RED : [92, 94, 90];
    for (const d of [-L.w * 0.3, L.w * 0.3]) seg(g, rgb(ST[3]), 2, [[cx, ry + 4], [cx + d, top + 10]]);
    const win = [[ix + 12, top + 12], [ix + L.w - 18, top + 12], [ix + L.w - 8, top + 28], [ix + 10, top + 28]];
    g.beginPath();
    [[ix + 6, top + 6], [ix + L.w - 14, top + 6], [ix + L.w - 2, top + 30], [ix + L.w - 2, L.y], [ix + 2, L.y], [ix + 2, top + 30]].forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    win.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = vgrad(g, top + 6, L.y, [[0, rgb(blend(c, [0, 0, 0], 0.3))], [0.3, rgb(blend(c, [255, 240, 220], 0.2))], [0.6, rgb(c)], [1, rgb(blend(c, [0, 0, 0], 0.4))]]);
    g.fill('evenodd');
    g.strokeStyle = rgb(blend(c, [255, 240, 220], 0.3));
    g.lineWidth = 1.2;
    g.beginPath();
    win.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.stroke();
    seg(g, 'rgba(255,240,220,.35)', 1, [[ix + 4, top + 32.5], [ix + L.w - 4, top + 32.5]]);
    seg(g, rgb(blend(c, [0, 0, 0], 0.5)), 1, [[ix + 4, top + 50], [ix + L.w - 4, top + 48]]);
    g.fillStyle = rgb(ST[4]);
    g.fillRect(ix + L.w - 30, top + 40, 14, 3);
    return;
  }
  if (L.look === 'pattern') {
    // Dec 5, the pattern shop (was his cooking arm, same rail and size, so the same cover): a riveted carriage on the rail with two
    // chain blocks, and slung tight under it a flywheel's half pattern on its board: the rim's two ends, the web, the hub, the hub's
    // black core print, carried between his bench and the patterns by the wall.
    g.fillStyle = vgrad(g, top, top + 34, [[0, rgb(ST[4])], [0.15, rgb(ST[3])], [0.6, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.beginPath();
    g.roundRect(ix + 4, top, L.w - 8, 34, 8);
    g.fill();
    rivets(g, ix + 8, ix + L.w - 8, top + 6, 12);
    seg(g, rgb(BR[2]), 2, [[ix + 8, top + 26], [ix + L.w - 8, top + 26]]);
    for (const x of [ix + 22, ix + L.w - 22]) {
      ell(g, rgb(ST[1]), x, top + 16, 6, 6);
      ell(g, rgb(ST[3]), x, top + 16, 2, 2);
      seg(g, rgb(ST[4]), 1.6, [[x, top + 32], [x, L.y - 24]]);
    }
    const b = L.y - 8;
    g.fillStyle = vgrad(g, b, L.y, [[0, rgb(PINE[2])], [1, rgb(PINE[0])]]);
    g.fillRect(ix + 6, b, L.w - 12, 8);
    seg(g, 'rgba(255,240,210,.35)', 0.8, [[ix + 6, b + 0.5], [ix + L.w - 6, b + 0.5]]);
    g.fillStyle = vgrad(g, L.y - 26, b, [[0, rgb(PINE[3])], [0.4, rgb(PINE[2])], [1, rgb(PINE[1])]]);
    g.beginPath();
    g.moveTo(ix + 10, b);
    for (const [x, y] of [[ix + 12, L.y - 24], [ix + 24, L.y - 24], [ix + 26, b - 4], [cx - 14, b - 4], [cx - 12, L.y - 22], [cx - 5, L.y - 22]]) g.lineTo(x, y);
    for (const [x, y] of [[cx + 5, L.y - 22], [cx + 12, L.y - 22], [cx + 14, b - 4], [ix + L.w - 26, b - 4], [ix + L.w - 24, L.y - 24], [ix + L.w - 12, L.y - 24], [ix + L.w - 10, b]]) g.lineTo(x, y);
    g.closePath();
    g.fill();
    g.fillStyle = '#1a1816';
    g.fillRect(cx - 5, L.y - 26, 10, 4);
    return;
  }
  // His drawings drying on the rail: a board, a blueprint pinned to it, a clip.
  seg(g, rgb(ST[3]), 1.6, [[cx, ry + 4], [cx, top + 4]]);
  g.fillStyle = rgb(WD[1]);
  g.fillRect(ix + 4, top + 6, L.w - 8, L.h - 6);
  blueprint(g, ix + 10, top + 12, L.w - 20, L.h - 20, seeded(Math.abs(Math.round(ix / L.gap)) + 3), Math.round(ix / L.gap) % 2 ? 'camera' : 'gear');
  g.fillStyle = rgb(BR[2]);
  g.fillRect(cx - 6, top + 2, 12, 7);
}
// His lift (Dec 5, Adrian: the right stairwell becomes an elevator; its look mine): an open iron shaft up the hall, riveted posts to
// a head beam with the winding sheave, the counterweight running behind the car; the car a tread-plate floor on a box beam, two stiles
// to a crosshead girder, a brass handrail, a call panel by the gate; at each floor a brass folding gate, shut unless the car stands
// there, and a dial over it showing where the car is.
const LIFT_HEAD = L2 - 175;
const LIFT_TOP = 128;
function drawLift(g, m, at) {
  const [x0, x1] = [HM.LIFT_X, HM.LIFT_R];
  const cx = (x0 + x1) / 2;
  const R = 22;
  const k = (L1 - at.y) / (L1 - L2);
  // The counterweight behind the car, low when the car is high, its rope over the sheave's far side.
  const cw = LIFT_HEAD + 40 + k * (L1 - L2 - 80);
  seg(g, rgb(ST[0]), 1.6, [[cx + R, LIFT_HEAD - 18], [cx + R, cw]]);
  g.fillStyle = vgrad(g, cw, cw + 70, [[0, rgb(ST[2])], [1, rgb(ST[0])]]);
  g.fillRect(cx + R - 14, cw, 28, 70);
  for (let y = cw + 10; y < cw + 70; y += 12) seg(g, 'rgba(0,0,0,.35)', 1, [[cx + R - 14, y], [cx + R + 14, y]]);
  // The posts, the head beam and the sheave.
  for (const px of [x0 + 4, x1 - 4]) {
    g.fillStyle = hgrad(g, px - 5, px + 5, [[0, rgb(ST[0])], [0.35, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(px - 5, LIFT_HEAD, 10, L1 - LIFT_HEAD);
    for (let y = LIFT_HEAD + 20; y < L1; y += 28) ell(g, rgb(ST[4], 0.6), px, y, 1.4, 1.4);
  }
  girder(g, x0 - 6, x1 + 6, LIFT_HEAD - 2);
  for (const hx of [x0 + 30, x1 - 30]) seg(g, rgb(ST[2]), 2.4, [[hx, ceilOver(LIFT_HEAD)], [hx, LIFT_HEAD]]);
  ell(g, rgb(ST[0]), cx, LIFT_HEAD - 18, R + 2, R + 2);
  ell(g, rgb(ST[2]), cx, LIFT_HEAD - 18, R - 2, R - 2);
  ell(g, rgb(ST[1]), cx, LIFT_HEAD - 18, R - 8, R - 8);
  for (let s = 0; s < 4; s++) {
    const a = s * (TAU / 4) + (k * (L1 - L2)) / R;
    seg(g, rgb(ST[3]), 2, [[cx, LIFT_HEAD - 18], [cx + Math.cos(a) * (R - 3), LIFT_HEAD - 18 + Math.sin(a) * (R - 3)]]);
  }
  ell(g, rgb(BR[2]), cx, LIFT_HEAD - 18, 4, 4);
  // The car: its ropes from the sheave's near side, the crosshead, the stiles, the rail, the floor.
  const top = at.y - LIFT_TOP;
  for (const d of [-2, 2]) seg(g, rgb(ST[0]), 1.4, [[cx - R + d, LIFT_HEAD - 18], [cx - R + d, top]]);
  girder(g, at.x + 4, at.x + m.w - 4, top);
  for (const sx of [at.x + 10, at.x + m.w - 10]) {
    g.fillStyle = hgrad(g, sx - 4, sx + 4, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(sx - 4, top + 16, 8, at.y - top - 16);
  }
  seg(g, rgb(BR[1]), 3, [[at.x + 10, at.y - 40], [at.x + m.w - 10, at.y - 40]]);
  seg(g, rgb(BR[3], 0.7), 1, [[at.x + 10, at.y - 41.2], [at.x + m.w - 10, at.y - 41.2]]);
  stamp(g, deckArt(m.w), at.x, at.y);
  // The call panel on the near stile: brass, two buttons, the up one lit.
  g.fillStyle = vgrad(g, at.y - 74, at.y - 46, [[0, rgb(BR[3])], [1, rgb(BR[1])]]);
  g.fillRect(at.x + 18, at.y - 74, 16, 28);
  ell(g, k < 0.5 ? '#ffd27a' : rgb(BR[0]), at.x + 26, at.y - 66, 3, 3);
  ell(g, k >= 0.5 ? '#ffd27a' : rgb(BR[0]), at.x + 26, at.y - 54, 3, 3);
  // Each floor's gate and dial.
  for (const fy of [L1, L2]) {
    const shut = at.y !== fy;
    const gx = x0 - 8;
    if (shut) {
      for (let y = fy; y > fy - 140; y -= 14) {
        seg(g, rgb(BR[2]), 1.6, [[gx - 6, y], [gx + 6, y - 14]]);
        seg(g, rgb(BR[1]), 1.6, [[gx + 6, y], [gx - 6, y - 14]]);
      }
      for (const d of [-6, 6]) seg(g, rgb(BR[2]), 2, [[gx + d, fy], [gx + d, fy - 140]]);
    } else {
      g.fillStyle = hgrad(g, gx - 4, gx + 4, [[0, rgb(BR[0])], [0.5, rgb(BR[2])], [1, rgb(BR[0])]]);
      g.fillRect(gx - 4, fy - 140, 8, 140);
    }
    seg(g, rgb(BR[3]), 2, [[gx - 8, fy - 140], [gx + 8, fy - 140]]);
    const dy = fy - 158;
    ell(g, rgb(BR[1]), gx, dy, 10, 10);
    ell(g, '#efe6cf', gx, dy, 8, 8);
    const a = -Math.PI / 2 + (k - 0.5) * 1.8;
    seg(g, '#1a1612', 1.4, [[gx, dy], [gx + Math.cos(a) * 7, dy + Math.sin(a) * 7]]);
  }
}
// His lift up to the Workbench (Dec 6, Adrian: the door is a lift now): the car at the balcony's end with its gate open, two guides
// and its ropes up into the dark under the roof. liftup.js hides it while it draws the ride itself (`topLift.hide`).
export const topLift = { hide: false };
function drawTopLift(g) {
  if (topLift.hide) return;
  const x = HM.TOP_LIFT.x;
  carShaft(g, x, ROOF, L3);
  carRopes(g, x, L3, ROOF);
  drawCar(g, x, L3, 1);
}
// The J keycap over a thing you can work: cream cap, dark Sora letter.
function keycap(g, x, y) {
  // &empty (the map card stills, Dec 16): no UI in the picture.
  if (EMPTY) return;
  if (PHONE) return cueKey('J');
  g.fillStyle = 'rgba(20,18,16,.85)';
  g.fillRect(x - 13, y - 13, 26, 24);
  g.fillStyle = '#efe6cf';
  g.fillRect(x - 10, y - 10, 20, 18);
  g.fillStyle = '#1a1612';
  g.font = '700 12px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('J', x, y);
}
function drawMover(g, m, at, now, vx) {
  if (m.look === 'lift') return drawLift(g, m, at);
  if (m.look === 'car') {
    // Dec 2 (Adrian: the post stood up past the car, "remove it", fix the textures): a pit lift, no posts. Two rams up out of the
    // pit's floor, a chrome rod out of each cylinder, under a runway of tread plate on its box beam; his car on the back of it.
    const pit = HM.L1 + 75;
    for (const rx of [m.x + 36, m.x + m.w - 36]) {
      const len = HM.L1 + 22 - (at.y + 18);
      if (len > 0) g.drawImage(rodArt(), rx - 3.5, at.y + 18, 7, len);
      stamp(g, ramArt(), rx, pit);
    }
    stamp(g, deckArt(m.w), at.x, at.y);
    stamp(g, carArt(), at.x + m.w / 2, at.y - 4);
    return;
  }
  if (m.look === 'ladder') {
    // A rolling stair: wheels on the floor, steps up to its little landing.
    const x = at.x;
    g.fillStyle = rgb(ST[3]);
    for (const px of [x + 4, x + m.w - 8]) g.fillRect(px, at.y, 4, HM.L1 - at.y - 6);
    for (let k = 1; k < 5; k++) seg(g, rgb(ST[2]), 3, [[x - 6 * k, at.y + k * 15], [x, at.y + k * 15]]);
    seg(g, rgb(ST[3]), 3, [[x, at.y], [x - 30, HM.L1 - 6]]);
    g.fillStyle = vgrad(g, at.y, at.y + 6, [[0, rgb(ST[4])], [1, rgb(ST[1])]]);
    g.fillRect(x, at.y, m.w, 6);
    for (const px of [x + 6, x + m.w - 6, x - 26]) ell(g, '#0c0c0c', px, HM.L1 - 4, 4, 4);
    seg(g, rgb(BR[2]), 2, [[x + 2, at.y - 30], [x + m.w - 2, at.y - 30]]);
    return;
  }
  if (m.look === 'hook') {
    // His chain hoist on its I-beam under the cavern roof, out from the balcony: the trolley, the chain, the hook, and the steel
    // cradle slung from it in four chains, its plate the thing you land on.
    const ry = HM.L3 - 190;
    girder(g, m.x - 40, HM.GARDEN[1] + 10, ry - 8);
    const cx = at.x + m.w / 2;
    g.fillStyle = rgb(ST[2]);
    g.fillRect(cx - 16, ry + 8, 32, 14);
    for (const d of [-9, 9]) ell(g, rgb(ST[0]), cx + d, ry + 8, 5, 5);
    ell(g, rgb(BR[2]), cx, ry + 15, 3, 3);
    chain(g, cx, ry + 22, at.y - 46);
    g.strokeStyle = rgb(ST[3]);
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, at.y - 38, 8, -0.3, Math.PI + 1.2);
    g.stroke();
    for (const x of [at.x + 4, at.x + m.w - 4]) seg(g, rgb(ST[2]), 1.6, [[cx, at.y - 34], [x, at.y]]);
    g.fillStyle = vgrad(g, at.y, at.y + 9, [[0, rgb(ST[4])], [0.4, rgb(ST[2])], [1, rgb(ST[0])]]);
    g.fillRect(at.x, at.y, m.w, 9);
    seg(g, 'rgba(255,240,210,.5)', 1, [[at.x, at.y + 0.5], [at.x + m.w, at.y + 0.5]]);
    for (let x = at.x, k = 0; x < at.x + m.w; x += 8, k++) fillPts(g, k % 2 ? rgb(BR[2]) : '#121212', [[x, at.y + 9], [x + 8, at.y + 9], [x + 5, at.y + 14], [x - 3, at.y + 14]]);
    return;
  }
  if (m.look === 'bed') return MS.drawBed(g, vx, at, m.w);
  // The bridge's middle span, sliding back under the rest.
  g.fillStyle = vgrad(g, at.y, at.y + 12, [[0, rgb(ST[4])], [1, rgb(ST[1])]]);
  g.fillRect(at.x, at.y, m.w, 12);
  rivets(g, at.x, at.x + m.w, at.y + 8, 14);
  seg(g, rgb(BR[2]), 2, [[at.x, at.y - 30], [at.x + m.w, at.y - 30]]);
  for (let x = at.x + 10; x < at.x + m.w; x += 40) seg(g, rgb(ST[3]), 2, [[x, at.y], [x, at.y - 30]]);
}
// The car lift's pieces (Dec 2), baked: the runway (tread plate, its lit nose, a box beam under it with lightening holes, gold and
// black chevrons on its ends), a ram's cylinder standing on the pit floor (a bolted foot, the barrel, a brass gland, its hose), and
// a strip of chrome rod stretched to however far the ram is out.
const deckArt = (w) =>
  sprite(`hw-liftdeck${w}`, [-2, -1, w + 4, 22], (g) => {
    g.fillStyle = vgrad(g, 0, 10, [[0, rgb(ST[4])], [0.2, rgb(ST[3])], [1, rgb(ST[1])]]);
    g.fillRect(0, 0, w, 10);
    seg(g, 'rgba(255,248,232,.45)', 1, [[0, 0.5], [w, 0.5]]);
    g.fillStyle = 'rgba(255,248,232,.16)';
    for (let x = 4, k = 0; x < w - 3; x += 6, k++) {
      for (const y of [3, 7]) {
        g.save();
        g.translate(x + ((y === 7) ^ (k % 2) ? 3 : 0), y);
        g.rotate((k + y) % 2 ? 0.7 : -0.7);
        g.fillRect(-1.6, -0.45, 3.2, 0.9);
        g.restore();
      }
    }
    g.fillStyle = vgrad(g, 10, 20, [[0, rgb(ST[2])], [0.3, rgb(ST[1])], [1, rgb(ST[0])]]);
    g.fillRect(6, 10, w - 12, 10);
    for (let x = 30; x < w - 30; x += 30) ell(g, '#060607', x, 15, 5, 2.6);
    rivets(g, 8, w - 8, 12.5, 14);
    for (const x0 of [0, w - 14]) {
      g.save();
      g.beginPath();
      g.rect(x0, 10, 14, 10);
      g.clip();
      g.fillStyle = rgb(BR[2]);
      g.fillRect(x0, 10, 14, 10);
      g.fillStyle = '#101011';
      for (let k = -2; k < 4; k++) fillPts(g, '#101011', [[x0 + k * 7, 20], [x0 + k * 7 + 4, 20], [x0 + k * 7 + 14, 10], [x0 + k * 7 + 10, 10]]);
      g.restore();
    }
    seg(g, 'rgba(0,0,0,.6)', 1, [[6, 20], [w - 6, 20]]);
  });
const ramArt = () =>
  sprite('hw-liftram', [-16, -56, 32, 58], (g) => {
    curve(g, '#0a0a0b', 2.2, 7, -40, 14, -30, 13, -2);
    g.fillStyle = vgrad(g, -4, 0, [[0, rgb(ST[3])], [1, rgb(ST[0])]]);
    g.fillRect(-12, -4, 24, 4);
    for (const x of [-9, 9]) ell(g, rgb(BR[2]), x, -2, 1.3, 1.3);
    g.fillStyle = hgrad(g, -7, 7, [[0, '#0c0d0e'], [0.3, '#4a4e54'], [0.55, '#2a2d31'], [1, '#08090a']]);
    g.fillRect(-7, -50, 14, 46);
    seg(g, 'rgba(0,0,0,.5)', 1, [[-7, -30], [7, -30]]);
    g.fillStyle = vgrad(g, -54, -48, [[0, rgb(BR[3])], [1, rgb(BR[0])]]);
    g.fillRect(-8.5, -54, 17, 6);
  });
const rodArt = () =>
  sprite('hw-liftrod', [0, 0, 7, 8], (g) => {
    g.fillStyle = hgrad(g, 0, 7, [[0, '#3a3c3e'], [0.3, '#f2f4f4'], [0.55, '#a8acae'], [1, '#2a2c2e']]);
    g.fillRect(0, 0, 7, 8);
  });
// His car, half built: primer, one door his dark red, the bonnet open on its stay (Nov 30: shaded round, a lit roofline, glass, chrome).
// Dec 2 (Adrian: the old car, enhanced to fit): the same car and shape, worked on. Grey primer lit along its shoulder, patches of a
// second coat, pale filler sanded smooth on the rear quarter, bare metal where he's been at it, rust bubbling round the arches;
// the red door with its sheen and his masking tape still on; chrome trim round the glass and a chrome bumper at each end, a round
// headlamp, a tail lamp; the engine under the open bonnet; the back wheel a steel one on an old tyre; the front wheel off, the car on
// an axle stand, the brake disc and its calliper showing.
const carArt = () =>
  sprite('hw-car', [-112, -80, 224, 86], (g) => {
    const P = [[50, 52, 50], [92, 94, 90], [128, 130, 124], [176, 176, 168]];
    const r = seeded(2320);
    // The body's line is the outline the cameras' light stops at (homemap.js CAR_SHAPE, 4 lower: this sprite sits 4 over the deck).
    const shell = HM.CAR_SHAPE.slice(0, 9).map(([x, y]) => [x, y + 4]).concat([[102, 0], [-98, 0]]);
    const clipShell = () => {
      g.beginPath();
      shell.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.clip();
    };
    ell(g, 'rgba(0,0,0,.5)', 2, 1, 104, 3.5);
    // The engine first, so the open bonnet and the wing cover what they should: the block, the air filter's can, a hose, the cap.
    fillPts(g, '#0a0a0a', [[60, -36], [94, -32], [92, -26], [60, -30]]);
    g.fillStyle = vgrad(g, -44, -34, [[0, rgb(blend(RED, [255, 220, 200], 0.15))], [1, rgb(blend(RED, [0, 0, 0], 0.5))]]);
    g.fillRect(66, -42, 16, 8);
    ell(g, '#111', 86, -41, 7, 2.2);
    g.fillStyle = hgrad(g, 79, 93, [[0, '#0e0e0e'], [0.4, '#3a3a3a'], [1, '#0a0a0a']]);
    g.fillRect(79, -41, 14, 6);
    ell(g, '#9a9c9c', 86, -41.4, 6, 1.6);
    curve(g, '#151515', 2.4, 64, -38, 62, -44, 70, -45);
    ell(g, rgb(BR[2]), 75, -43, 1.6, 1);
    // The body: primer lit at the shoulder and dark under it.
    fillPts(g, rgb(P[1]), shell);
    g.save();
    clipShell();
    g.fillStyle = vgrad(g, -60, 0, [[0, rgb(P[3])], [0.25, rgb(P[2])], [0.42, rgb(blend(P[3], [255, 255, 255], 0.1))], [0.47, rgb(P[2])], [0.7, rgb(P[1])], [1, rgb(P[0])]]);
    g.fillRect(-100, -62, 204, 62);
    // A second coat in patches, pale filler on the rear quarter sanded round, bare metal where he's taken it back.
    for (let k = 0; k < 7; k++) ell(g, rgb(blend(P[2], [150, 156, 150], r()), 0.45), -90 + r() * 180, -34 + r() * 26, 8 + r() * 16, 4 + r() * 5);
    ell(g, 'rgba(196,184,166,.85)', -60, -24, 16, 7);
    ell(g, 'rgba(214,204,188,.6)', -62, -25, 10, 4);
    for (const [x, y, w] of [[-26, -18, 9], [52, -22, 6], [-84, -16, 5]]) {
      ell(g, 'rgba(200,204,206,.7)', x, y, w, w * 0.45);
      ell(g, 'rgba(240,244,246,.5)', x - w * 0.2, y - w * 0.12, w * 0.5, w * 0.18);
    }
    // The door in his red, its sheen, the shut lines, his masking tape still along its edges.
    g.fillStyle = vgrad(g, -36, -4, [[0, rgb(blend(RED, [255, 220, 200], 0.2))], [0.18, rgb(blend(RED, [255, 230, 220], 0.35))], [0.25, rgb(RED)], [1, rgb(blend(RED, [0, 0, 0], 0.45))]]);
    g.fillRect(-10, -36, 46, 32);
    seg(g, 'rgba(255,220,206,.5)', 1, [[-8, -31], [34, -31]]);
    seg(g, 'rgba(0,0,0,.55)', 1.2, [[-10, -36], [-10, -4]]);
    seg(g, 'rgba(0,0,0,.55)', 1.2, [[36, -36], [36, -4]]);
    g.fillStyle = 'rgba(222,206,160,.85)';
    g.fillRect(-13, -36, 3, 32);
    g.fillRect(36, -36, 3, 20);
    g.fillRect(-13, -4.5, 22, 2.5);
    // The handle, chrome.
    g.fillStyle = '#1a1a1a';
    g.fillRect(24, -29, 8, 2.4);
    seg(g, 'rgba(240,240,236,.8)', 0.8, [[24.5, -29.2], [31.5, -29.2]]);
    // The sill's crease, the dark under it, rust bubbling round the arches and along the sill.
    seg(g, 'rgba(255,240,220,.35)', 1, [[-96, -16], [100, -14]]);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-100, -10, 204, 10);
    for (const [cx, cy, rad] of [[-64, -2, 21], [68, -6, 20]]) {
      ell(g, '#050505', cx, cy, rad, rad);
      g.strokeStyle = 'rgba(132,66,26,.85)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(cx, cy, rad + 1.6, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI * (1.1 + r() * 0.8);
        ell(g, 'rgba(150,76,30,.75)', cx + Math.cos(a) * (rad + 3 + r() * 3), cy + Math.sin(a) * (rad + 3 + r() * 3), 1 + r() * 1.6, 0.8 + r());
      }
    }
    for (let k = 0; k < 8; k++) ell(g, 'rgba(140,70,28,.6)', -40 + r() * 80, -6 - r() * 3, 1 + r() * 2, 0.8);
    g.restore();
    // Glass with the room's lamp in it, chrome round it.
    fillPts(g, vgrad(g, -56, -38, [[0, 'rgba(80,100,110,.9)'], [1, 'rgba(30,40,46,.92)']]), [[-6, -38], [12, -56], [36, -56], [54, -38]]);
    fillPts(g, 'rgba(220,236,240,.35)', [[14, -55], [22, -55], [6, -39], [-1, -39]]);
    fillPts(g, 'rgba(220,236,240,.18)', [[38, -55], [41, -55], [27, -39], [24, -39]]);
    seg(g, rgb(P[0]), 2, [[24, -57], [24, -38]]);
    g.strokeStyle = 'rgba(214,216,214,.8)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-6, -38);
    g.lineTo(12, -56);
    g.lineTo(36, -56);
    g.lineTo(54, -38);
    g.closePath();
    g.stroke();
    seg(g, 'rgba(255,248,230,.6)', 1.2, [[-34, -37], [-12, -60], [38, -60]]);
    // The bonnet up on its stay: primer on top, its dark underside, the stay.
    fillPts(g, rgb(P[2]), [[62, -38], [96, -66], [100, -62], [70, -36]]);
    seg(g, 'rgba(255,248,230,.5)', 1, [[63, -38.5], [96.5, -66.5]]);
    fillPts(g, '#1e1f1e', [[68, -36.5], [98, -62], [99.5, -60.5], [71, -35.5]]);
    seg(g, rgb(ST[3]), 1.4, [[78, -34], [86, -56]]);
    // Chrome bumpers, a round headlamp in its ring, the tail lamp.
    for (const [x0, x1] of [[-102, -90], [94, 106]]) {
      g.fillStyle = vgrad(g, -14, -9, [[0, '#f2f2ee'], [0.4, '#9a9c9a'], [1, '#3a3c3c']]);
      g.fillRect(x0, -14, x1 - x0, 5);
    }
    ell(g, '#c8cac8', 98.5, -24, 4.4, 4);
    ell(g, 'rgba(232,226,196,.95)', 98.8, -24, 3.2, 2.9);
    ell(g, 'rgba(255,255,255,.9)', 97.8, -25.2, 1.1, 0.9);
    fillPts(g, vgrad(g, -26, -18, [[0, '#d23a2a'], [1, '#5a0a06']]), [[-98, -25], [-94, -25], [-94, -18], [-98, -18]]);
    // The back wheel: an old tyre, its worn shoulder, a steel wheel with its holes and nuts.
    ell(g, '#0b0b0b', -64, -2, 18, 18);
    g.strokeStyle = 'rgba(120,120,116,.5)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(-64, -2, 16, -2.6, -0.6);
    g.stroke();
    const rim = g.createRadialGradient(-66, -4, 1, -64, -2, 10);
    rim.addColorStop(0, rgb(ST[4]));
    rim.addColorStop(1, rgb(ST[1]));
    ell(g, rim, -64, -2, 10, 10);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + 0.3;
      ell(g, '#0c0c0c', -64 + Math.cos(a) * 6.6, -2 + Math.sin(a) * 6.6, 1.5, 1.5);
      ell(g, rgb(ST[4]), -64 + Math.cos(a + 0.63) * 3.4, -2 + Math.sin(a + 0.63) * 3.4, 0.9, 0.9);
    }
    ell(g, rgb(ST[0]), -64, -2, 2, 2);
    // The front: wheel off, the brake disc gone to rust on its face, the calliper, the hub's studs; the axle stand under the sill.
    const disc = g.createRadialGradient(66, -16, 1, 68, -14, 11);
    disc.addColorStop(0, '#8a8c8a');
    disc.addColorStop(0.6, '#5e4a3a');
    disc.addColorStop(1, '#3a2a1e');
    ell(g, disc, 68, -14, 11, 11);
    g.strokeStyle = 'rgba(0,0,0,.4)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(68, -14, 7.5, 0, TAU);
    g.stroke();
    fillPts(g, rgb(blend(RED, [0, 0, 0], 0.3)), [[57, -22], [63, -26], [65, -22], [59, -17]]);
    ell(g, rgb(ST[2]), 68, -14, 4, 4);
    for (let k = 0; k < 4; k++) ell(g, rgb(ST[4]), 68 + Math.cos(k * 1.57 + 0.78) * 2.6, -14 + Math.sin(k * 1.57 + 0.78) * 2.6, 0.8, 0.8);
    g.fillStyle = hgrad(g, 72, 80, [[0, rgb(blend(RED, [0, 0, 0], 0.4))], [0.4, rgb(RED)], [1, rgb(blend(RED, [0, 0, 0], 0.5))]]);
    g.fillRect(74, -8, 4, 8);
    seg(g, rgb(blend(RED, [0, 0, 0], 0.3)), 2, [[76, -4], [69, 0]]);
    seg(g, rgb(blend(RED, [0, 0, 0], 0.3)), 2, [[76, -4], [83, 0]]);
    g.fillStyle = rgb(ST[3]);
    g.fillRect(72, -10, 8, 2.4);
  });
// His CCTV (Dec 1, Adrian: "textures are bad", red light, more intimidating): a black weatherproof housing on a swivel, a sun hood
// over it, brass bands and a brass name plate (his make), vents, screws, the cable out of its back, a ring of red night lamps round a
// deep lens. Drawn pointing along +x from its swivel, baked once, turned where it looks. Lens at (CAM_LENS, 0).
const CAM_LENS = 34;
const camArt = () =>
  sprite('hw-cctv', [-28, -18, 80, 36], (g) => {
    curve(g, '#060607', 3, -18, 3, -24, 5, -27, 13);
    curve(g, '#2a2c30', 1, -18, 2, -23.5, 4, -26.5, 12);
    // Rear cap, the gland the cable comes through.
    fillPts(g, vgrad(g, -8, 8, [[0, '#33363b'], [0.4, '#17181b'], [1, '#060607']]), [[-15, -8], [-19, -6], [-19, 6], [-15, 8]]);
    // The housing.
    fillPts(g, vgrad(g, -9, 9, [[0, '#4a4e55'], [0.12, '#2c2f34'], [0.55, '#17181b'], [1, '#08090a']]), [[-15, -9], [26, -9], [28, -7], [28, 7], [26, 9], [-15, 9]]);
    seg(g, 'rgba(255,255,255,.22)', 1, [[-14, -8.4], [26, -8.4]]);
    seg(g, 'rgba(0,0,0,.6)', 1, [[-14, 8.5], [27, 8.5]]);
    // Panel seams, each with its lit lip.
    for (const sx of [-8, 18]) {
      seg(g, '#050506', 1, [[sx, -8.5], [sx, 8.5]]);
      seg(g, 'rgba(255,255,255,.12)', 0.8, [[sx + 1, -8], [sx + 1, 8]]);
    }
    // Brass bands.
    for (const [bx, bw] of [[-12, 3], [21, 3]]) {
      g.fillStyle = vgrad(g, -9, 9, [[0, rgb(BR[3])], [0.2, rgb(BR[2])], [0.6, rgb(BR[1])], [1, rgb(BR[0])]]);
      g.fillRect(bx, -9.2, bw, 18.4);
    }
    // Cooling slots.
    for (let k = 0; k < 4; k++) {
      seg(g, '#040405', 1.2, [[-5, -4 + k * 3], [9, -4 + k * 3]]);
      seg(g, 'rgba(255,255,255,.1)', 0.6, [[-5, -3.1 + k * 3], [9, -3.1 + k * 3]]);
    }
    // His plate, two screws.
    g.fillStyle = vgrad(g, 3.5, 7.5, [[0, rgb(BR[3])], [1, rgb(BR[1])]]);
    g.fillRect(10, 3.6, 7, 3.6);
    for (const sx of [-14, 15]) {
      ell(g, '#0a0a0b', sx + 1, -6.5, 1.1, 1.1);
      ell(g, 'rgba(255,255,255,.3)', sx + 0.7, -6.8, 0.4, 0.4);
    }
    // The sun hood: a plate on two stand-offs, out past the lens, its side shading the glass.
    for (const sx of [-2, 16]) fillPts(g, '#101113', [[sx, -9], [sx + 2, -9], [sx + 2, -11], [sx, -11]]);
    fillPts(g, vgrad(g, -14, -10, [[0, '#5a5f66'], [0.35, '#2e3136'], [1, '#0d0e10']]), [[-18, -12], [37, -12], [41, -14], [41, -11.5], [37, -10], [-18, -10]]);
    fillPts(g, 'rgba(8,9,10,.92)', [[28, -10], [37, -10], [39, -5], [28, -5]]);
    // The bezel, the night lamps round it, the lens deep in it.
    fillPts(g, hgrad(g, 28, 33, [[0, '#1e2024'], [1, '#050506']]), [[28, -8], [32, -8.5], [32, 8.5], [28, 8]]);
    for (const ly of [-6.6, -4, 4, 6.6]) ell(g, '#3a0806', 30, ly, 1.1, 0.9);
    ell(g, '#030304', CAM_LENS, 0, 3.4, 6.8);
    ell(g, '#0d0f12', CAM_LENS - 0.4, 0, 2.4, 5.2);
    ell(g, 'rgba(255,255,255,.28)', CAM_LENS + 0.6, -3, 0.7, 1.6);
  });
// What it hangs from, baked per camera (its ceiling or the garden's ground known only here): a ceiling plate, a drop tube, a junction
// box, an elbowed arm to the swivel; in the garden a pole with its foot, a box and the arm; on the rail a beam on its hangers.
const mountArt = (w) =>
  sprite(`hw-cctvm${w.x}_${w.y}`, w.rail ? [w.x - 30, w.y - 100, w.rail.to - w.x + 60, 76] : w.post ? [w.x - 16, w.y - 40, 50, L1 - w.y + 44] : [w.x - 36, ceilOver(w.y - 34) - 2, 80, w.y - ceilOver(w.y - 34) + 4], (g) => {
    const x = w.x;
    const top = w.y - 34;
    const tube = (x0, y0, x1, y1, r) => {
      seg(g, '#08090a', r + 1.6, [[x0, y0], [x1, y1]]);
      seg(g, rgb(ST[2]), r, [[x0, y0], [x1, y1]]);
      const n = Math.hypot(x1 - x0, y1 - y0) || 1;
      const ox = (-(y1 - y0) / n) * r * 0.25;
      const oy = ((x1 - x0) / n) * r * 0.25;
      seg(g, rgb(ST[4], 0.55), r * 0.3, [[x0 - ox, y0 - oy], [x1 - ox, y1 - oy]]);
    };
    const box = (bx, by, bw, bh) => {
      g.fillStyle = vgrad(g, by, by + bh, [[0, '#3c4046'], [0.3, '#22252a'], [1, '#0b0c0e']]);
      g.fillRect(bx, by, bw, bh);
      seg(g, 'rgba(255,255,255,.16)', 1, [[bx, by + 0.5], [bx + bw, by + 0.5]]);
      for (const sx of [bx + 2.5, bx + bw - 2.5]) ell(g, rgb(BR[2]), sx, by + bh - 2.5, 1, 1);
    };
    if (w.rail) {
      const y = top;
      for (let hx = w.x; hx <= w.rail.to; hx += 200) tube(hx, y - 62, hx, y, 2.4);
      g.fillStyle = vgrad(g, y - 4, y + 6, [[0, '#4a4e55'], [0.3, '#26292e'], [1, '#08090a']]);
      g.fillRect(w.x - 26, y - 4, w.rail.to - w.x + 52, 10);
      seg(g, '#040405', 1, [[w.x - 26, y + 1], [w.rail.to + 26, y + 1]]);
      return;
    }
    if (w.post) {
      // His garden has no ceiling: a pole off a footing, the box on it, the arm out to the swivel.
      g.fillStyle = hgrad(g, x + 13, x + 23, [[0, '#0c0d0f'], [0.35, '#4a4e55'], [0.6, '#24272b'], [1, '#08090a']]);
      g.fillRect(x + 14, w.y - 32, 8, L1 - w.y + 32);
      g.fillStyle = vgrad(g, L1 - 8, L1, [[0, '#5c5a52'], [1, '#26251f']]);
      fillPts(g, g.fillStyle, [[x + 8, L1], [x + 10, L1 - 8], [x + 26, L1 - 8], [x + 28, L1]]);
      box(x + 11, w.y + 30, 14, 20);
      tube(x + 18, w.y - 30, x, w.y - 30, 3.4);
      tube(x, w.y - 30, x, w.y - 8, 3.4);
      ell(g, rgb(BR[2]), x, w.y - 30, 3, 3);
      return;
    }
    const ceil = ceilOver(top);
    g.fillStyle = vgrad(g, ceil, ceil + 5, [[0, '#3c4046'], [1, '#101113']]);
    g.fillRect(x - 12, ceil, 24, 5);
    for (const sx of [x - 8, x + 8]) ell(g, rgb(BR[2]), sx, ceil + 2.5, 1.2, 1.2);
    tube(x, ceil + 5, x, top - 12, 3.2);
    box(x - 9, top - 14, 18, 11);
    curve(g, '#060607', 1.8, x + 9, top - 8, x + 20, top - 2, x + 34, top - 10);
    tube(x, top - 3, x - 9, top + 15, 3.6);
    tube(x - 9, top + 15, x, w.y - 8, 3.6);
    ell(g, '#08090a', x - 9, top + 15, 4, 4);
    ell(g, rgb(BR[2]), x - 9, top + 15, 2.6, 2.6);
  });
function drawCamera(g, w, x, a, dead, now, heat = 0) {
  stamp(g, mountArt(w));
  if (w.rail) {
    // Its trolley on the beam, the hanger down to the swivel.
    seg(g, '#08090a', 4.6, [[x, w.y - 30], [x, w.y - 8]]);
    seg(g, rgb(ST[2]), 3, [[x, w.y - 30], [x, w.y - 8]]);
    g.fillStyle = '#16181b';
    g.fillRect(x - 10, w.y - 44, 20, 9);
    for (const d of [-6, 6]) ell(g, rgb(BR[2]), x + d, w.y - 40, 2.4, 2.4);
  }
  g.save();
  g.translate(x, w.y);
  g.rotate(a);
  stamp(g, camArt());
  if (!dead) {
    // Its night lamps and the glass catch red; brighter, and quicker, the surer it is.
    const p = 0.7 + 0.3 * Math.sin(now / (heat > 0 ? 70 : 420) + x);
    g.globalCompositeOperation = 'lighter';
    for (const ly of [-6.6, -4, 4, 6.6]) glow(g, '255,40,28', 30, ly, 3, 0.7 * p);
    glow(g, '255,46,32', CAM_LENS, 0, 5 + heat * 4, 0.9, 9 + heat * 5);
    ell(g, `rgba(255,${Math.round(80 + 120 * heat)},${Math.round(60 + 100 * heat)},${(0.55 + 0.45 * p).toFixed(2)})`, CAM_LENS, 0, 1.6, 3.6);
    // Its record lamp on the back, blinking.
    if ((now + x * 7) % 1400 < 900) glow(g, '255,30,20', -12, -5, 4, 0.9);
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
  if (!dead && heat > 0) {
    // The ring filling: how sure it is, a dull red going hot.
    const y = w.y - 48;
    ell(g, 'rgba(8,6,6,.82)', x, y, 12, 12);
    g.strokeStyle = 'rgba(120,20,14,.7)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, 8, 0, TAU);
    g.stroke();
    g.strokeStyle = heat > 0.66 ? '#ff4a32' : '#c8281c';
    g.beginPath();
    g.arc(x, y, 8, -Math.PI / 2, -Math.PI / 2 + Math.min(1, heat) * TAU);
    g.stroke();
  }
}

// ---------- The light (the War Room's way) ----------
const LK = 0.25;
const MAP_BOX = [FROM - 120, TOP, 7200 - FROM + 240, 760 - TOP];
let LM = null;
// A cone of light from a lamp's shade down to y1, soft at its sides: three passes, narrower and brighter in (the War Room's).
function cone(g, c, x, y0, w0, y1, w1, a) {
  for (const [sc, k] of [[1, 0.3], [0.72, 0.35], [0.45, 0.35]]) {
    g.fillStyle = vgrad(g, y0, y1, [[0, `rgba(${c},${a * k})`], [1, `rgba(${c},${a * k * 0.3})`]]);
    g.beginPath();
    g.moveTo(x - w0 * sc, y0);
    g.lineTo(x + w0 * sc, y0);
    g.lineTo(x + w1 * sc, y1);
    g.lineTo(x - w1 * sc, y1);
    g.closePath();
    g.fill();
  }
}
// The floor under a point: the highest floor top at or below it.
function floorUnder(x, y) {
  let best = L1 + 400;
  for (const f of HM.FLOORS) if (f.look !== 'lintel' && !f.ramp && x >= f.x && x <= f.x + f.w && f.y >= y - 1 && f.y < best) best = f.y;
  return best;
}
function lightMap() {
  if (LM) return LM;
  const [bx, by, bw, bh] = MAP_BOX;
  const M = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const A = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-bx, -by);
  }
  // Nov 30 (Adrian: the War Room's light): its own cool dark between the lamps in every room (a little lower in the rock), then
  // from each lamp a soft cone down to its floor, the pool where it lands and a spill up the wall, added on top.
  m.fillStyle = 'rgb(48,50,62)';
  m.fillRect(bx, by, bw, bh);
  for (const R of ROOMS) {
    m.fillStyle = 'rgb(80,82,98)';
    m.fillRect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + 30);
  }
  // Dec 1 (Adrian: dark and underground, no sun): the garden's dark is the rooms' cool dark, a little lower; his lights make pools.
  m.fillStyle = 'rgb(60,66,74)';
  m.fillRect(HM.GARDEN[0], TOP, HM.GARDEN[1] - HM.GARDEN[0], L1 + 40 - TOP);
  // The rooms' light thins out into the garden over a few steps (Dec 2).
  for (const [x0, x1] of [[HM.GARDEN[0], HM.GARDEN[0] + 170], [HM.GARDEN[1], HM.GARDEN[1] - 170]]) {
    m.fillStyle = hgrad(m, x0, x1, [[0, 'rgba(80,82,98,1)'], [1, 'rgba(80,82,98,0)']]);
    m.fillRect(Math.min(x0, x1), L2 + HM.DECK, 170, L1 + 30 - L2 - HM.DECK);
  }
  m.globalCompositeOperation = 'lighter';
  const tone = (k) => (k === 'cold' ? '170,196,226' : k === 'bare' ? '255,214,160' : k === 'red' ? '230,120,100' : '255,190,120');
  for (const [x, y, k, s] of LAMPS) {
    const fy = floorUnder(x, y);
    cone(m, tone(k), x, y + 6, 16, fy + 4, 150, 0.8 * s);
    glow(m, tone(k), x, y + 40, 190, 0.3 * s, 140);
    glow(m, tone(k), x, fy - 10, 150, 0.55 * s, 30);
  }
  // Dec 4: his hall's sconces, the picture light on the big landscape, a little warmth over the whole stairwell.
  for (const [x, y] of SCONCES) {
    glow(m, '255,206,150', x, y + 10, 120, 0.55, 100);
    glow(m, '255,214,160', x, y, 34, 0.6, 30);
  }
  glow(m, '255,214,160', PIC.x, PIC.y, 80, 0.5, 52);
  glow(m, '255,220,170', SOLDIER.x, SOLDIER.y, 56, 0.6, 46);
  glow(m, '255,196,140', 6790, 170, 240, 0.22, 240);
  // Dec 6: his lift's roof lamp at the balcony's end, the car warm in the dark round it.
  glow(m, '255,200,140', HM.TOP_LIFT.x + CAR.w / 2, L3 - 60, 140, 1, 90);
  glow(m, '255,224,180', HM.TOP_LIFT.x + CAR.w / 2, L3 - CAR.h + 10, 40, 0.8, 26);
  // His forge: the furnace's orange through the whole room.
  glow(m, '255,170,110', FURNACE, L1 - 50, 330, 0.95, 160);
  // The garden: his string of bulbs, each a small warm light and together a warm band on the lawn under them; the red of the heat
  // lamp out of the hens' coop; the lamp over his shed door; the lamp on his pole by the cistern; the cold pale day from the crack.
  for (const [x, y] of GD.BULBS) glow(m, '255,206,150', x, y, 44, 0.62, 30);
  for (const [i, [x, y]] of GD.BULBS.entries()) if (i % 2 === 0) glow(m, '255,198,140', x, Math.max(y + 70, LAWN - 60), 70, 0.3, 50);
  glow(m, '255,112,72', 3712, LAWN - 40, 90, 0.75, 54);
  // Dec 2: a little light through the outside doors both ways, so the house's light doesn't stop on a line.
  for (const w of HM.WALLS) if (outDoor(w)) glow(m, '210,200,180', w.x, w.y - 30, 150, 0.35, 80);
  cone(m, '255,210,150', 4583, LAWN - 92, 8, LAWN + 4, 62, 0.85);
  glow(m, '255,206,150', 4583, LAWN - 6, 80, 0.5, 18);
  for (const x of POSTS) glow(m, '255,214,160', x, L1 - 70, 150, 0.85, 110);
  m.fillStyle = 'rgba(214,224,206,.42)';
  m.beginPath();
  m.moveTo(CRACK.x - 30, CRACK.y);
  m.lineTo(CRACK.x + 50, CRACK.y);
  m.lineTo(CRACK.to + 140, L1 + 20);
  m.lineTo(CRACK.to - 120, L1 + 20);
  m.fill();
  glow(m, '206,220,210', CRACK.to, L1 - 10, 180, 0.7, 40);
  // His waterfall (Dec 2).
  FL.lightFall(m);
  SV.lightServers(m);
  // Nov 30: the grow lights over his garden, a warm white wedge down onto the bridge and the lawn; the generator's lamp.
  m.fillStyle = vgrad(m, L3 + 40, L1, [[0, 'rgba(255,244,222,.85)'], [0.5, 'rgba(255,240,214,.45)'], [1, 'rgba(255,240,214,.18)']]);
  m.beginPath();
  m.moveTo(3950, L3 + 40);
  m.lineTo(4030, L3 + 40);
  m.lineTo(4220, L1);
  m.lineTo(3760, L1);
  m.fill();
  glow(m, '255,244,222', 3990, L3 + 60, 130, 0.95, 60);
  glow(m, '255,236,200', 3990, L2 - 20, 200, 0.6, 120);
  glow(m, '255,220,170', 1760, L1 - 50, 120, 0.7, 80);
  // Enough to see a fighter by on every floor.
  for (const f of HM.FLOORS) for (let x = f.x + 20; x < f.x + f.w; x += 80) glow(m, '150,148,150', x, f.y - 22, 70, 0.3, 40);
  // Dec 9, the machine shop: its own lamps, then its shade multiplied (columns, machines, the ceiling, the pit's depth).
  MS.lightShop(m);
  m.globalCompositeOperation = 'multiply';
  MS.shadeShop(m);
  // Shade's cave to the left: untouched (white), fading into his light.
  m.globalCompositeOperation = 'source-over';
  m.fillStyle = hgrad(m, bx, FROM + 260, [[0, 'rgb(255,255,255)'], [0.4, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]);
  m.fillRect(bx, by, FROM + 260 - bx, bh);
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  const warm = (k) => (k === 'cold' ? '120,150,190' : k === 'red' ? '200,40,20' : '255,150,70');
  for (const [x, y, k, s] of LAMPS) glow(a, warm(k), x, y + 4, 60, 0.22 * s, 40);
  glow(a, '255,110,40', FURNACE, L1 - 40, 200, 0.3, 90);
  for (const [x, y] of SCONCES) glow(a, '255,170,96', x, y - 2, 14, 0.4, 12);
  for (const x of POSTS) glow(a, '255,160,80', x, L1 - 90, 70, 0.22, 60);
  for (const [x, y] of GD.BULBS) glow(a, '255,170,96', x, y + 1, 14, 0.5, 14);
  glow(a, '255,90,50', 3712, LAWN - 45, 26, 0.4, 20);
  glow(a, '255,170,96', 4583, LAWN - 92, 22, 0.45, 16);
  // The day from the crack: barely there, a pale wedge and its pool on the lawn.
  a.fillStyle = vgrad(a, CRACK.y, L1, [[0, 'rgba(230,236,214,.16)'], [1, 'rgba(230,236,214,.03)']]);
  a.beginPath();
  a.moveTo(CRACK.x - 20, CRACK.y);
  a.lineTo(CRACK.x + 40, CRACK.y);
  a.lineTo(CRACK.to + 120, L1);
  a.lineTo(CRACK.to - 100, L1);
  a.fill();
  glow(a, '220,230,200', CRACK.to, L1 - 4, 120, 0.12, 14);
  // Dec 5: the laser run's red, faint over its floor (the lasers themselves are drawn live).
  glow(a, '255,60,40', (HM.LASERS.x0 + HM.LASERS.x1) / 2, L3 - 40, 380, 0.07, 60);
  SV.glowServers(a);
  MS.glowShop(a);
  glow(a, '255,236,200', 3990, L3 + 46, 80, 0.3, 30);
  a.fillStyle = vgrad(a, L3 + 46, L2, [[0, 'rgba(255,236,200,.12)'], [1, 'rgba(255,236,200,0)']]);
  a.beginPath();
  a.moveTo(3950, L3 + 46);
  a.lineTo(4030, L3 + 46);
  a.lineTo(4150, L2);
  a.lineTo(3830, L2);
  a.fill();
  const soft = (c, px) => {
    const s = canvas(c.width, c.height);
    const sg = s.getContext('2d');
    sg.filter = `blur(${px}px)`;
    sg.drawImage(c, 0, 0);
    return s;
  };
  LM = { M: soft(M, 4), A: soft(A, 5) };
  return LM;
}
let MC = null;
// ---------- Over everyone: the leaves and steam you hide in, the light, his cameras' cones, the forge's sparks ----------
export function drawHomeOver(g, road, seen, camp, now, you) {
  const l = seen.l;
  const right = seen.l + seen.w;
  if (right < FROM) return;
  const vx = (l + right) / 2;
  const hm = camp?.hm;
  const t = hm?.t ?? Math.floor(now / 33);
  // The garden's hedges, in front of whoever hides in them.
  for (const h of HM.HIDES) {
    if (h.x + h.w < l - 40 || h.x > right + 40) continue;
    if (h.kind === 'leaves') onPlane(g, vx, -DZ + 4, () => stamp(g, hedgeArt(h), h.x, h.y));
    else if (steaming(h, t)) for (let k = 0; k < 7; k++) {
      const u = ((now / 1400 + k / 7) % 1);
      glow(g, '220,224,222', h.x + 20 + h2(k, 4) * (h.w - 40), h.y - 10 - u * 90, 26 + u * 30, 0.34 * (1 - u), 20 + u * 20);
    }
  }
  // The balcony wing's rail along its front edge (Nov 30, Adrian: a balcony vibe): posts, a brass top rail, a mid rail, low enough
  // to see the fight through, and the open end over his garden.
  if (l < 6620 && right > 4680) onPlane(g, vx, -DZ + 2, () => {
    const y = L3;
    for (let x = 4702; x <= 6598; x += 96) {
      if (x < l - 20 || x > right + 20) continue;
      g.fillStyle = hgrad(g, x - 2.5, x + 2.5, [[0, rgb(ST[0])], [0.4, rgb(ST[3])], [1, rgb(ST[0])]]);
      g.fillRect(x - 2.5, y - 24, 5, 24);
    }
    const a = Math.max(l - 20, 4700);
    const b = Math.min(right + 20, 6600);
    g.fillStyle = vgrad(g, y - 27, y - 22, [[0, rgb(BR[3])], [0.5, rgb(BR[2])], [1, rgb(BR[0])]]);
    g.fillRect(a, y - 27, b - a, 5);
    seg(g, rgb(ST[3], 0.8), 1.6, [[a, y - 12], [b, y - 12]]);
    if (l < 4760) {
      g.fillStyle = hgrad(g, 4696, 4706, [[0, rgb(ST[0])], [0.4, rgb(ST[4])], [1, rgb(ST[0])]]);
      g.fillRect(4696, y - 34, 10, 34);
      ell(g, rgb(BR[3]), 4701, y - 36, 6, 4);
    }
  });
  // The light map for what the camera shows, multiplied over everything, his lamps added.
  const w = Math.ceil(seen.w * LK) + 2;
  const h = Math.ceil(seen.h * LK) + 2;
  if (!MC || MC.width !== w || MC.height !== h) MC = canvas(w, h);
  const m = MC.getContext('2d');
  const L = lightMap();
  const [bx, by] = MAP_BOX;
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-over';
  m.fillStyle = '#fff';
  m.fillRect(0, 0, w, h);
  m.drawImage(L.M, (l - bx) * LK, (seen.t - by) * LK, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(MC, 0, 0, w, h, l, seen.t, w / LK, h / LK);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(L.A, (l - bx) * LK, (seen.t - by) * LK, w, h, l, seen.t, w / LK, h / LK);
  // The laser run's beams (Dec 5), over you and under his lamps (Adrian): a soft red sheath, a hot core, a pool where each meets the floor.
  const LZ = HM.LASERS;
  if (LZ.x1 > l && LZ.x0 < right) for (const x of HM.lasersAt(t, HM.laserGap(hm?.lz ?? 0))) {
    const f = 0.85 + 0.15 * Math.sin(now / 37 + x);
    g.fillStyle = `rgba(255,50,36,${(0.2 * f).toFixed(3)})`;
    g.fillRect(x - 6, LZ.y - LZ.h, 12, LZ.h - 8);
    g.fillStyle = `rgba(255,120,96,${(0.9 * f).toFixed(3)})`;
    g.fillRect(x - 1, LZ.y - LZ.h, 2, LZ.h - 8);
    ell(g, 'rgba(255,60,40,.22)', x, LZ.y - 1, 16, 3);
  }
  // The cat's set popping (Dec 5).
  if (l < 3400 && right > 3200) SV.flashServers(g, now);
  // His lamps after the light, untouched as in the War Room: the shade and bulb, and under each its beam in the air with dust in it.
  g.globalCompositeOperation = 'source-over';
  onPlane(g, vx, PROP_Z + 1, () => {
    for (const [x, y, k, s2] of LAMPS) {
      if (x < l - 160 || x > right + 160) continue;
      lampBeam(g, x, y + 4, floorUnder(x, y) - y - 4, (k === 'cold' ? 0.07 : 0.1) * s2, now, 0, 0.85);
      stamp(g, lampArt(k, y - ceilOver(y)), x, y);
    }
  });
  g.globalCompositeOperation = 'lighter';
  // His cameras' beams, cold, amber as one makes you out, red when it has you, stopped by what's in their way; a pool where each meets
  // the floor.
  const box = [l - 400, seen.t - 400, right + 400, seen.t + seen.h + 400];
  const shapes = beamShapes(t, hm?.st ?? t, box);
  if (!(hm?.ms > 0)) HM.WATCH.forEach((wt, i) => {
    const [x, a, heat = 0, sees] = camp?.sv?.w?.[i] ?? [wt.x, wt.a, 0, 0];
    const tier = heat > 0.66 || sees && heat === 0 ? 2 : heat > 0 ? 1 : 0;
    if (x + wt.reach < l || x - wt.reach > right) return;
    const near = shapes.filter((sh) => sh.pts.some(([px, py]) => Math.abs(px - x) < wt.reach + 40 && py > wt.y - (wt.spin ? wt.reach + 40 : 40) && py < wt.y + wt.reach + 40) || sh.pts[0][0] < x && sh.pts[1][0] > x);
    // Its red spilling round it on the ceiling and the wall.
    glow(g, BEAM_RGB[tier], x, wt.y, 90, 0.1 + tier * 0.05, 60);
    drawBeam(g, wt, x, a, tier, near, now);
  });
  // The forge's ladle gives its own heat-light, brighter the fuller it is (Dec 5; were castings on a line).
  for (const L of HM.LINES) {
    if (L.look !== 'ladle' || L.x1 < l || L.x0 > right) continue;
    const c = HM.craneAt(L, t);
    glow(g, '255,140,60', c.x, L.y - L.h + c.drop * L.crane.drop, 70, 0.08 + 0.3 * c.full, 30);
  }
  // Seen (Nov 30): the house goes red, pulsing out from whatever found you.
  if (camp?.ph === 'alarm') {
    const k = 0.5 + 0.5 * Math.sin(now / 110);
    const by = camp?.sv?.by;
    if (by) glow(g, '255,60,40', by[0], by[1], 260, 0.35 + 0.25 * k, 120);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(120,14,8,${(0.14 + 0.1 * k).toFixed(3)})`;
    g.fillRect(l, seen.t, seen.w, seen.h);
    g.globalCompositeOperation = 'lighter';
  }
  // The forge: its mouth breathing, sparks off the anvil, the pour's glow.
  if (l < 5700 && right > 4700) {
    const k = 0.8 + 0.2 * Math.sin(now / 230) * Math.sin(now / 97);
    glow(g, '255,120,40', FURNACE, L1 - 30, 60, 0.4 * k, 40);
    const lc = HM.craneAt(HM.LADLE, t);
    if (lc.k === 'pour') glow(g, '255,150,60', HM.LADLE.crane.moulds[lc.m], L1 - 30, 70, 0.35, 60);
    for (const [x, y] of HM.ladleDrips(HM.LADLE, t)) glow(g, '255,150,60', x, y, 14, 0.4, 8);
    for (let i = 0; i < 12; i++) {
      const u = ((now / 900 + i * 0.37) % 1);
      const x = 4790 + (h2(i, 9) - 0.5) * 40 + u * (h2(i, 3) - 0.5) * 80;
      const y = L1 - 30 - u * 60 + u * u * 70;
      g.fillStyle = `rgba(255,${180 + Math.round(60 * (1 - u))},90,${(0.8 * (1 - u)).toFixed(2)})`;
      g.fillRect(x, y, 1.6, 1.6);
    }
  }
  // Dust in the garden's light, and a few moths at the lamps.
  if (l < HM.GARDEN[1] && right > HM.GARDEN[0]) {
    for (let i = 0; i < 26; i++) {
      const u = ((now / 9000 + i * 0.137) % 1);
      const x = CRACK.x + (CRACK.to - CRACK.x) * u + (h2(i, 2) - 0.5) * 180 + Math.sin(now / 1700 + i) * 8;
      const y = CRACK.y + (L1 - CRACK.y) * ((h2(i, 5) + now / 20000) % 1);
      g.fillStyle = `rgba(230,236,220,${(0.25 + 0.2 * Math.sin(now / 600 + i)).toFixed(2)})`;
      g.fillRect(x, y, 1.2, 1.2);
    }
    for (const x of POSTS) for (let i = 0; i < 3; i++) {
      const a0 = now / (500 + i * 130) + i * 2;
      g.fillStyle = 'rgba(255,236,200,.7)';
      g.fillRect(x + Math.cos(a0) * (12 + i * 5), L1 - 92 + Math.sin(a0 * 1.3) * 8, 1.4, 1.4);
    }
  }
  g.globalCompositeOperation = 'source-over';
  // Your sight stops at his walls, floors and rock only: a hanging tray or the car doesn't black out the room behind it.
  if (you && you.x > FROM + 80) drawSight(g, seen, you, staticOcc().filter((o) => o[2] > l - 400 && o[0] < right + 400 && o[3] > seen.t - 400 && o[1] < seen.t + seen.h + 400));
}
// A camera's beam (Nov 30: brighter, with crisp edges, so you always see where it looks). Dec 1 (Adrian: red, more intimidating,
// "fix the shaders"): red at every tier, the tier its strength (watching, making you out, has you). Baked as light in a volume: four
// nested wedges so it's thickest down its middle and soft at its sides, each fading out along its length, a hot core at the lens,
// the edges still drawn so you read where it looks.
const BEAM_RGB = ['255,44,32', '255,64,42', '255,104,80'];
const coneArt = (tier) =>
  sprite(`hw-cone${tier}`, [0, 0, 200, 136], (g) => {
    const c = BEAM_RGB[tier];
    for (const [k, a] of [[1, 0.3], [0.72, 0.28], [0.46, 0.3], [0.22, 0.36]]) {
      g.fillStyle = hgrad(g, 0, 200, [[0, `rgba(${c},${a})`], [0.3, `rgba(${c},${a * 0.72})`], [0.7, `rgba(${c},${a * 0.3})`], [1, `rgba(${c},0)`]]);
      g.beginPath();
      g.moveTo(0, 68 - 6 * k);
      g.lineTo(200, 68 - 68 * k);
      g.lineTo(200, 68 + 68 * k);
      g.lineTo(0, 68 + 6 * k);
      g.fill();
    }
    const hot = g.createRadialGradient(0, 68, 0, 0, 68, 70);
    hot.addColorStop(0, `rgba(255,${170 + tier * 30},${140 + tier * 30},${0.55 + tier * 0.12})`);
    hot.addColorStop(0.35, `rgba(${c},.22)`);
    hot.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = hot;
    g.fillRect(0, 0, 70, 136);
    g.strokeStyle = hgrad(g, 0, 200, [[0, `rgba(${c},.85)`], [0.6, `rgba(${c},.3)`], [1, `rgba(${c},0)`]]);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, 62);
    g.lineTo(200, 0);
    g.moveTo(0, 74);
    g.lineTo(200, 136);
    g.stroke();
  });
// The leaves you hide in: his runner beans on cane wigwams (Dec 1, the kitchen garden, garden.js).
const hedgeArt = (h) => sprite(`hw-hedge${h.x}`, [-24, -100, h.w + 48, 106], (g) => GD.paintBeanRow(g, h.w));

// After art.js's doors and Shade's cave: the storey slabs over each door again, so a door's head tucks in under the floor above it,
// and his rock at the factory's left end, so her cave doesn't stop on a line.
export function drawHomeLids(g, road, l, right) {
  if (right < FROM) return;
  const vx = (l + right) / 2;
  for (const v of HM.VAULTS) {
    if (v.x + 120 < l || v.x - 120 > right) continue;
    for (const p of pieces()) {
      if (!(p.y < v.y && p.x0 < v.x + 80 && p.x1 > v.x - 80 && p.foot - p.y < 60)) continue;
      g.save();
      g.beginPath();
      g.rect(v.x - 90, p.y - 40, 180, p.foot - p.y + 60);
      g.clip();
      drawPieceAt(g, vx, p, 0, false, l, right);
      g.restore();
    }
  }
  // His rock left of the new stairs (Nov 30): solid from the second floor up, a rough face where the stairwell is cut into it.
  if (l < 2420 && right > 1400) onPlane(g, vx, 0, () => stamp(g, stairRock()));
}
// A pendant lamp, hung `cord` under its ceiling: enamel shade for the cold ones, brass for the warm, a caged bulb for the bare.
// Dec 1 (Adrian: "fix the lamps all around the building", they were flat trapezoids): a ceiling cup, a cloth cord, a brass socket
// collar; the shade a real dome, lit down its left, a ribbed band, a rolled rim; under it the lit inside and the bulb's tip, a soft
// halo round the mouth. The bare one a pear bulb with its filament in a wire cage.
const lampArt = (k, cord) =>
  sprite(`hw-lamp${k}${Math.round(cord)}`, [-34, -cord - 4, 68, cord + 40], (g) => {
    const lit = k === 'cold' ? '232,244,250' : '255,232,190';
    // The ceiling cup and the cord.
    fillPts(g, vgrad(g, -cord, -cord + 5, [[0, '#3c4046'], [1, '#0e0f11']]), [[-6, -cord], [6, -cord], [4, -cord + 5], [-4, -cord + 5]]);
    seg(g, '#0a0a0b', 1.8, [[0, -cord + 5], [0, -16]]);
    seg(g, 'rgba(255,255,255,.12)', 0.6, [[-0.5, -cord + 6], [-0.5, -17]]);
    g.fillStyle = hgrad(g, -3.5, 3.5, [[0, rgb(BR[0])], [0.35, rgb(BR[3])], [1, rgb(BR[0])]]);
    g.fillRect(-3.5, -17, 7, 6);
    if (k === 'bare') {
      const halo = g.createRadialGradient(0, 4, 0, 0, 4, 22);
      halo.addColorStop(0, 'rgba(255,236,196,.55)');
      halo.addColorStop(1, 'rgba(255,236,196,0)');
      g.fillStyle = halo;
      g.fillRect(-22, -18, 44, 44);
      g.fillStyle = vgrad(g, -11, -6, [[0, rgb(BR[3])], [1, rgb(BR[1])]]);
      g.fillRect(-3, -11, 6, 5);
      const bulb = g.createRadialGradient(-1, 2, 0.5, 0, 3, 7);
      bulb.addColorStop(0, '#fffdf4');
      bulb.addColorStop(0.5, 'rgba(255,238,196,.95)');
      bulb.addColorStop(1, 'rgba(255,210,150,.75)');
      g.fillStyle = bulb;
      g.beginPath();
      g.moveTo(-2.5, -6);
      g.quadraticCurveTo(-7, 0, -5, 6);
      g.quadraticCurveTo(0, 11, 5, 6);
      g.quadraticCurveTo(7, 0, 2.5, -6);
      g.fill();
      seg(g, 'rgba(255,170,90,.9)', 0.8, [[-1.5, -4], [-2, 2], [0, 4], [2, 2], [1.5, -4]]);
      for (const d of [-8, -3, 3, 8]) curve(g, '#1a1b1e', 1, d * 0.4, -10, d * 1.15, -1, d * 0.5, 11);
      for (const yy of [-2, 5]) {
        g.strokeStyle = '#1a1b1e';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(0, yy, yy < 0 ? 7.4 : 7, 1.8, 0, 0, TAU);
        g.stroke();
      }
      ell(g, '#1a1b1e', 0, 11, 2.2, 1.2);
      return;
    }
    const [dk, md, hi] = k === 'cold' ? [[30, 40, 38], [64, 82, 76], [150, 172, 162]] : [BR[0], BR[1], BR[3]];
    // The halo under its mouth and the lit inside first, the dome over them.
    // Dec 2 (Adrian: its light was cut off above): the halo a whole soft oval, wider than tall, under the dome's mouth.
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, 24);
    halo.addColorStop(0, `rgba(${lit},.5)`);
    halo.addColorStop(0.5, `rgba(${lit},.16)`);
    halo.addColorStop(1, `rgba(${lit},0)`);
    g.save();
    g.translate(0, 7);
    g.scale(1.3, 0.8);
    g.fillStyle = halo;
    g.fillRect(-24, -24, 48, 48);
    g.restore();
    ell(g, `rgba(${lit},.95)`, 0, 2.6, 17, 3.6);
    ell(g, '#fffef8', 0, 3.2, 6, 2.2);
    g.fillStyle = hgrad(g, -19, 19, [[0, rgb(dk)], [0.22, rgb(hi)], [0.45, rgb(md)], [0.85, rgb(dk)], [1, rgb(blend(dk, [0, 0, 0], 0.4))]]);
    g.beginPath();
    g.moveTo(-4.5, -12);
    g.quadraticCurveTo(-7, -8, -11, -5);
    g.quadraticCurveTo(-18, -1, -19, 2);
    g.lineTo(19, 2);
    g.quadraticCurveTo(18, -1, 11, -5);
    g.quadraticCurveTo(7, -8, 4.5, -12);
    g.closePath();
    g.fill();
    // Its ribbed band and the highlight down its lit side.
    curve(g, rgb(blend(dk, [0, 0, 0], 0.3), 0.8), 1, -10.5, -5.5, 0, -6.6, 10.5, -5.5);
    curve(g, rgb(hi, 0.55), 0.8, -10.5, -4.6, 0, -5.7, 10.5, -4.6);
    curve(g, 'rgba(255,255,255,.35)', 1.2, -3.5, -11, -8, -6, -14, -0.5);
    // The rolled rim.
    g.strokeStyle = rgb(blend(hi, [255, 255, 255], 0.15));
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(0, 2, 19, 1.4, 0, Math.PI, TAU);
    g.stroke();
    g.strokeStyle = rgb(dk);
    g.beginPath();
    g.ellipse(0, 2.4, 19, 2.6, 0, 0, Math.PI);
    g.stroke();
  });
// ---------- Walls, what blocks sight, the cameras' beams, your line of sight (Nov 30) ----------
// The walls between his rooms, and between inside and outside. Dec 2, Adrian: "simple, maybe just thicken the wall" (a first pass in
// stone, ivy, brick and oak was "messy, unrealistic", gone): one plain thick wall, poured concrete, plaster in his own rooms. From the
// ceiling to the doorway's head at the front, its side carried back, and the same wall at the back down to the floor, so the two
// rooms' walls never meet on a line. `SEP` half its thickness; what you bump is still 40 (homemap.js).
const SEP = 24;
const outDoor = (w) => w.x === HM.GARDEN[0] || w.x === HM.GARDEN[1];
const hatchOf = (w) => HM.LINES.find((q) => q.y < w.y && q.y > w.y - 200 && (q.x0 === w.x || q.x1 === w.x));
// It reaches the roof on the top storey; outside, it goes on up to the storey over it, so its top never shows in the open.
const topOf = (w) => (w.y === L3 ? ROOF : outDoor(w) ? w.top - HM.DECK + 7 : w.top);
const wallTone = (w) => ((w.y === L2 && w.x > HM.GARDEN[1]) || w === END_WALL ? [134, 116, 90] : [116, 113, 107]);
// Dec 2 (Adrian: it doesn't look 3D, the sides barely show): a solid block. Its front lit, each corner a bevel that catches the light,
// the side its own darker tone with the pour lines running on round the corner, going darker to the back; under the header, a jamb
// with its own front and side standing on the floor; the header's shade on the jamb and the floor, the jamb's on the floor and walls.
const POUR = 46;
// Where the pour lines run: the same heights on the front, the side and the jamb, so they meet at the corners.
const pourLines = (g, x0, x1, top, bot, w) => {
  for (let y = w.y - POUR; y > top + 8; y -= POUR) {
    if (y > bot - 6) continue;
    seg(g, 'rgba(0,0,0,.34)', 1.2, [[x0, y], [x1, y]]);
    seg(g, 'rgba(255,246,226,.12)', 1, [[x0, y + 1.3], [x1, y + 1.3]]);
  }
};
function sepFront(g, w, a, b, top, bot, dim) {
  const c = blend(wallTone(w), [0, 0, 0], dim);
  g.fillStyle = vgrad(g, top, bot, [[0, rgb(blend(c, [0, 0, 0], 0.25))], [0.5, rgb(c)], [1, rgb(blend(c, [255, 246, 226], 0.06))]]);
  g.fillRect(a, top, b - a, bot - top);
  const r = seeded(Math.abs(w.x + w.y) + 11);
  for (let k = 0; k < 3; k++) glow(g, k % 2 ? '0,0,0' : '255,246,226', a + r() * (b - a), top + r() * (bot - top), 22 + r() * 16, k % 2 ? 0.14 : 0.07, 44 + r() * 30);
  pourLines(g, a, b, top, bot, w);
  for (let y = w.y - POUR / 2; y > top + 12; y -= POUR) if (y < bot - 10) for (const x of [a + 12, b - 12]) {
    ell(g, 'rgba(0,0,0,.45)', x, y, 1.5, 1.5);
    ell(g, 'rgba(255,246,226,.14)', x + 0.5, y + 1.1, 1.2, 0.6);
  }
  // The two corners' bevels.
  for (const [x, d] of [[a, 1], [b, -1]]) {
    g.fillStyle = hgrad(g, x, x + d * 4, [[0, rgb(blend(c, [255, 248, 230], 0.42))], [0.55, rgb(blend(c, [255, 248, 230], 0.2))], [1, rgb(blend(c, [255, 248, 230], 0), 0)]]);
    g.fillRect(Math.min(x, x + d * 4), top, 4, bot - top);
  }
}
const wallFace = (w) =>
  baked(`hw-wallface${w.x},${w.y}`, [w.x - SEP - 2, topOf(w), SEP * 2 + 4, w.bottom - topOf(w) + 1], (g) => {
    const [a, b] = [w.x - SEP, w.x + SEP];
    const H = w.bottom;
    const top = topOf(w);
    sepFront(g, w, a, b, top, H, 0);
    g.fillStyle = vgrad(g, w.top, w.top + 40, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
    if (top === w.top) g.fillRect(a, w.top, b - a, 40);
    // The head's own bevel, and the hard dark of its edge.
    g.fillStyle = vgrad(g, H - 6, H, [[0, 'rgba(255,248,230,0)'], [0.4, 'rgba(255,248,230,.26)'], [0.62, 'rgba(255,248,230,.1)'], [0.7, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,.8)']]);
    g.fillRect(a, H - 6, b - a, 6);
    // The hatch his line runs through, rubber strips over it.
    const L = hatchOf(w);
    if (!L) return;
    const hy = L.y - L.h - 30;
    g.fillStyle = '#060606';
    g.fillRect(w.x - 18, hy, 36, L.h + 34);
    for (let x = w.x - 17; x < w.x + 16; x += 5) seg(g, 'rgba(40,40,42,.95)', 4.2, [[x + 2, hy + 2], [x + 2, hy + L.h + 30]]);
    g.strokeStyle = rgb(ST[2]);
    g.lineWidth = 3;
    g.strokeRect(w.x - 18, hy, 36, L.h + 34);
  });
// The block's side over the header's depth (the jamb's side is its back part), u 0 the front.
const SEP_D = DZ * 2;
const JAMB = 3;
const wallSide = (w) =>
  baked(`hw-wallside${w.x},${w.y}`, [0, topOf(w), SEP_D, w.y - topOf(w)], (g) => {
    const c = wallTone(w);
    const top = topOf(w);
    g.fillStyle = hgrad(g, 0, SEP_D, [[0, rgb(blend(c, [0, 0, 0], 0.2))], [0.3, rgb(blend(c, [0, 0, 0], 0.32))], [1, rgb(blend(c, [0, 0, 0], 0.56))]]);
    g.fillRect(0, top, SEP_D, w.y - top);
    pourLines(g, 0, SEP_D, top, w.y, w);
    if (top === w.top) {
      g.fillStyle = vgrad(g, top, top + 40, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(0, top, SEP_D, 40);
    }
    g.fillStyle = vgrad(g, w.y - 30, w.y, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(0, w.y - 30, SEP_D, 30);
  });
// A side face at x, from z0 back to z1, top to bot: in strips, cut to its true outline so its head and foot run straight back.
function drawSide(g, vx, w, x, top, bot, z0, z1) {
  const e = wallSide(w);
  const box = e.box;
  g.save();
  fillPts(g, rgb(blend(wallTone(w), [0, 0, 0], 0.6)), [pr(vx, x, top, z0), pr(vx, x, top, z1), pr(vx, x, bot, z1), pr(vx, x, bot, z0)]);
  g.clip();
  const N = 10;
  const st = (z1 - z0) / N;
  for (let i = N - 1; i >= 0; i--) {
    const z = z0 + i * st;
    const [xa, ya] = pr(vx, x, top, z);
    const xb = pr(vx, x, top, z + st)[0];
    const yb = pr(vx, x, bot, z)[1];
    g.drawImage(e.c, (z + DZ) * e.q, (top - box[1]) * e.q, st * e.q, (bot - top) * e.q, Math.min(xa, xb) - 0.3, ya, Math.abs(xb - xa) + 0.6, yb - ya);
  }
  g.restore();
}
const sideOf = (vx, a, b) => (vx > b ? b : vx < a ? a : null);
function drawWall(g, vx, w) {
  const x = sideOf(vx, w.x - SEP, w.x + SEP);
  if (x !== null) drawSide(g, vx, w, x, topOf(w), w.bottom, -DZ, DZ);
  onPlane(g, vx, -DZ, () => put(g, wallFace(w)));
}
// The jambs: the back part of every separator down to the floor, and the open ends of the top storey (inside its floor's end) where a
// back wall just stopped.
// Dec 4: the right stairwell's far end, the same plain wall from the roof to the floor, his rock past it (`endRock`).
const END_WALL = { x: 7000 + SEP, y: L1, top: ROOF, bottom: L1 };
const SEPS = [...HM.WALLS, ...HM.GARDEN.map((x) => ({ x, y: L3, top: ROOF, bottom: L3 - HM.DOOR, end: true }))];
const pierSpan = (w) => (!w.end ? [w.x - SEP, w.x + SEP] : w.x === HM.GARDEN[0] ? [w.x - 50, w.x - 2] : [w.x + 2, w.x + 50]);
const pierArt = (w) =>
  baked(`hw-pier${w.x},${w.y}`, [w.x - 60, topOf(w), 120, w.y - topOf(w) + 1], (g) => {
    const [a, b] = pierSpan(w);
    const top = topOf(w);
    sepFront(g, w, a, b, top, w.y, w.end ? 0 : 0.16);
    // In the header's shade, hard under it and softer down; a little grime off the floor.
    if (!w.end) {
      g.fillStyle = vgrad(g, w.bottom - 10, w.bottom + 52, [[0, 'rgba(0,0,0,.72)'], [0.35, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(a, w.bottom - 10, b - a, 62);
    }
    g.fillStyle = vgrad(g, w.y - 26, w.y, [[0, 'rgba(8,7,6,0)'], [1, 'rgba(8,7,6,.5)']]);
    g.fillRect(a, w.y - 26, b - a, 26);
  });
// Its shade on the back walls beside it (none on the garden's side: what's behind it there is the far cavern).
const pierShade = (w) =>
  baked(`hw-piershade${w.x},${w.y}`, [w.x - 110, w.top, 220, w.y - w.top + 4], (g) => {
    const [a, b] = pierSpan(w);
    const garden = outDoor(w) ? (w.x === HM.GARDEN[0] ? 1 : -1) : 0;
    for (const [x0, d] of [[a, -1], [b, 1]]) {
      if (d === garden) continue;
      g.fillStyle = hgrad(g, x0, x0 + d * 44, [[0, 'rgba(0,0,0,.6)'], [0.4, 'rgba(0,0,0,.26)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(x0, x0 + d * 44), w.top, 44, w.y - w.top + 4);
    }
  });
// On the floor: the header's shade across it, and the jamb's, darkest at its foot. Plain shapes laid in perspective (a see-through
// sprite in `drawTop`'s strips showed every strip's overlap).
function floorShade(g, vx, w) {
  const [a, b] = pierSpan(w);
  const patch = (x0, x1, z0, z1, al) => fillPts(g, `rgba(0,0,0,${al})`, [pr(vx, x0, w.y, z0), pr(vx, x1, w.y, z0), pr(vx, x1, w.y, z1), pr(vx, x0, w.y, z1)]);
  if (!w.end) for (const m of [14, 7, 0]) patch(a - m, b + m, -DZ, DZ, 0.12);
  for (const m of [9, 5, 2]) patch(a - m, b + m, JAMB - m * 0.7, DZ, 0.2);
}
function drawJambs(g, vx, l, right, y) {
  for (const w of SEPS) {
    if (w.y !== y || w.x + 130 < l || w.x - 130 > right) continue;
    const [a, b] = pierSpan(w);
    floorShade(g, vx, w);
    const x = sideOf(vx, a, b);
    if (x !== null) drawSide(g, vx, w, x, w.end ? topOf(w) : w.bottom - 30, w.y, JAMB, DZ);
    onPlane(g, vx, JAMB, () => put(g, pierArt(w)));
  }
}
// Area 18's store room (Dec 7, later, Adrian: "reuse the walls and stuffs" of William's house): one separator anywhere, baked into
// another picture at sharpness q: its jamb at the back down to the floor and their shade, then the wall from its top to the doorway's
// head with its side. w {x, y floor, top, bottom the head}. And the poured concrete's face, for the room's ceiling slab.
export function drawSeparator(g, vx, w, q) {
  const was = Q;
  Q = q;
  const [a, b] = pierSpan(w);
  floorShade(g, vx, w);
  const x = sideOf(vx, a, b);
  if (x !== null) drawSide(g, vx, w, x, w.bottom - 30, w.y, JAMB, DZ);
  onPlane(g, vx, JAMB, () => put(g, pierArt(w)));
  drawWall(g, vx, w);
  Q = was;
}
export const concreteFace = (g, w, a, b, top, bot, dim = 0) => sepFront(g, w, a, b, top, bot, dim);
export const WALL_SEP = SEP;
// A plain sill over the one place two unlike floors meet under a wall (the forge's brick, the machine shop's steel).
const SILL = HM.WALLS.find((w) => w.x === 5650 && w.y === L1);
const sillArt = () =>
  sprite('hw-sill', [SILL.x - SEP, 0, SEP * 2, D], (g) => {
    g.fillStyle = vgrad(g, 0, D, [[0, rgb(CO[1])], [0.5, rgb(CO[2])], [1, rgb(CO[3])]]);
    g.fillRect(SILL.x - SEP, 0, SEP * 2, D);
    g.fillStyle = hgrad(g, SILL.x - SEP, SILL.x + SEP, [[0, 'rgba(0,0,0,.4)'], [0.08, 'rgba(0,0,0,0)'], [0.92, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(SILL.x - SEP, 0, SEP * 2, D);
  });
const sillFront = () =>
  baked('hw-sillfront', [SILL.x - SEP, SILL.y - 1, SEP * 2, 160], (g) => {
    const [a, y] = [SILL.x - SEP, SILL.y];
    g.fillStyle = vgrad(g, y - 1, y + 130, [[0, rgb(CO[4])], [0.05, rgb(CO[2])], [0.3, rgb(CO[1])], [1, '#050505']]);
    g.fillRect(a, y - 1, SEP * 2, 160);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, y + 40, y + 150, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    g.fillRect(a, y + 40, SEP * 2, 120);
  });
function drawSill(g, vx, l, right) {
  if (SILL.x + 90 < l || SILL.x - 90 > right) return;
  drawTop(g, vx, sillArt(), SILL.y);
  onPlane(g, vx, -DZ, () => put(g, sillFront()));
}

// What blocks sight, as boxes [x0, y0, x1, y1, floor?]: the storeys and floors, the walls, the roofs, his rock. Then the things that
// move and the line items, each frame.
let OCC = null;
function staticOcc() {
  if (OCC) return OCC;
  OCC = [];
  for (const f of [...HM.FLOORS, ...VSLABS]) {
    if (f.look === 'lintel' || f.look === 'sill' || odd(f)) continue;
    const deck = f.y < L1 && f.look !== 'turf' && f.look !== 'bridge';
    OCC.push([f.x, f.y, f.x + f.w, f.y + (f.look === 'bridge' ? 34 : deck ? HM.DECK : 400), 1]);
  }
  for (const w of HM.WALLS) OCC.push([w.x - 20, w.top - HM.DECK, w.x + 20, w.bottom, 0]);
  OCC.push([2330, ROOF - 200, 3620, ROOF, 0], [4680, ROOF - 200, 7010, ROOF, 0], [1400, ROOF - 120, 2345, L2 + 4, 0]);
  return OCC;
}
// How far a ray from (ox, oy) along (dx, dy) goes before a box stops it (boxes it starts inside don't), and which.
function cast(ox, oy, dx, dy, far, list) {
  let best = far;
  let hit = null;
  for (const o of list) {
    if (ox > o[0] && ox < o[2] && oy > o[1] && oy < o[3]) continue;
    let t0 = 0;
    let t1 = best;
    if (Math.abs(dx) < 1e-9) {
      if (ox <= o[0] || ox >= o[2]) continue;
    } else {
      const a = (o[0] - ox) / dx;
      const b = (o[2] - ox) / dx;
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
    if (Math.abs(dy) < 1e-9) {
      if (oy <= o[1] || oy >= o[3]) continue;
    } else {
      const a = (o[1] - oy) / dy;
      const b = (o[3] - oy) / dy;
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
    if (t0 < t1 && t0 < best) {
      best = t0;
      hit = o;
    }
  }
  return [best, hit];
}
// A camera's beam (Nov 30, Adrian: real light can't pass through the car; it looked glitchy): every blocker as its true outline,
// a ray to each of their corners inside the cone (and a little either side), so the shadow's edge runs exactly along the car's roof
// or a door's edge with no steps; the beam drawn inside that shape from the lens; then the light where it lands, a bright line along
// the roof, the hood, a door's top, and on the floor a pool only where light reaches it, broken by the shadows.
function beamShapes(t, st, box) {
  const out = [];
  const rect = (x0, y0, x1, y1, floor) => out.push({ pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], floor });
  for (const o of staticOcc()) if (o[2] > box[0] && o[0] < box[2] && o[3] > box[1] && o[1] < box[3]) rect(o[0], o[1], o[2], o[3], !!o[4]);
  for (const m of HM.MOVERS) {
    const at = moverNow(m, t, st);
    if (at.x > box[2] || at.x + m.w < box[0]) continue;
    if (m.look === 'car') {
      out.push({ pts: HM.CAR_SHAPE.map(([x, y]) => [at.x + m.w / 2 + x, at.y + y]) });
      // The bonnet, up on its stay.
      out.push({ pts: [[62, -42], [96, -70], [100, -66], [70, -40]].map(([x, y]) => [at.x + m.w / 2 + x, at.y + y]) });
    }
    else if (m.look === 'ladder') rect(at.x, at.y, at.x + m.w, at.y + 6, true);
    else if (m.look !== 'hook') rect(at.x, at.y, at.x + m.w, at.y + 12, true);
  }
  // His control room's relay cabinets stop its camera's light (Dec 5).
  for (const b of HM.BAGS) if (b > box[0] - 40 && b < box[2] + 40) rect(b - HM.CAB.w / 2, L2 - HM.CAB.h, b + HM.CAB.w / 2, L2);
  for (const L of HM.LINES) {
    if (L.x1 < box[0] || L.x0 > box[2]) continue;
    const top = L.y - L.h;
    for (const ix of lineItems(L, L.shop ? st : t)) {
      const cl = (x) => Math.max(L.x0, Math.min(L.x1, x));
      if (cl(ix + L.w) - cl(ix) < 2) continue;
      if (L.look === 'door') out.push({ pts: [[ix + 6, top + 6], [ix + L.w - 14, top + 6], [ix + L.w - 2, top + 30], [ix + L.w - 2, L.y], [ix + 2, L.y], [ix + 2, top + 30]].map(([x, y]) => [cl(x), y]) });
      else if (L.look === 'pattern') {
        rect(cl(ix + 4), top, cl(ix + L.w - 4), top + 34);
        rect(cl(ix + 6), L.y - 26, cl(ix + L.w - 6), L.y);
      } else if (L.crane) {
        const dy = HM.lineDrop(L, t);
        rect(cl(ix + 4), top + dy, cl(ix + L.w - 4), L.y + dy);
      }
      else rect(cl(ix + 4), top + 6, cl(ix + L.w - 4), L.y);
    }
  }
  return out;
}
// The nearest edge a ray from (ox, oy) along (dx, dy) meets within `far`: [distance, shape, edge].
function rayHit(ox, oy, dx, dy, far, shapes) {
  let best = far;
  let hs = null;
  let he = -1;
  for (const sh of shapes) {
    const P = sh.pts;
    for (let e = 0; e < P.length; e++) {
      const [ax, ay] = P[e];
      const [bx, by] = P[(e + 1) % P.length];
      const ex = bx - ax;
      const ey = by - ay;
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const tt = ((ax - ox) * ey - (ay - oy) * ex) / den;
      const u = ((ax - ox) * dy - (ay - oy) * dx) / den;
      if (tt > 0.01 && tt < best && u >= 0 && u <= 1) {
        best = tt;
        hs = sh;
        he = e;
      }
    }
  }
  return [best, hs, he];
}
function drawBeam(g, wt, x, a, tier, shapes, now) {
  const H = WATCH_HALF_ART;
  // The light leaves from the lens, not the middle of the box.
  const ox = x + Math.cos(a) * CAM_LENS;
  const oy = wt.y + Math.sin(a) * CAM_LENS;
  const far = wt.reach;
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
  const rel = [-H, H];
  for (let k = 1; k < 16; k++) rel.push(-H + (2 * H * k) / 16);
  for (const sh of shapes) for (const [px, py] of sh.pts) {
    if (Math.hypot(px - ox, py - oy) > far * 1.3) continue;
    const d = wrap(Math.atan2(py - oy, px - ox) - a);
    if (Math.abs(d) <= H) for (const e of [-0.0008, 0, 0.0008]) if (Math.abs(d + e) <= H) rel.push(d + e);
  }
  rel.sort((p, q) => p - q);
  const hits = rel.map((d) => {
    const an = a + d;
    const dx = Math.cos(an);
    const dy = Math.sin(an);
    const [tt, sh, e] = rayHit(ox, oy, dx, dy, far, shapes);
    return { x: ox + dx * tt, y: oy + dy * tt, sh, e, t: tt };
  });
  g.save();
  g.beginPath();
  g.moveTo(ox, oy);
  for (const h of hits) g.lineTo(h.x, h.y);
  g.closePath();
  g.clip();
  g.translate(ox, oy);
  g.rotate(a);
  // Once it has you it flickers, hot.
  g.globalAlpha = [0.42, 0.58, 0.72][tier] * (tier === 2 ? 0.88 + 0.12 * Math.sin(now / 45) : 1);
  g.drawImage(coneArt(tier), 0, -far * 0.34, far, far * 0.68);
  // A scan running out along it, every second and a half, and the dust hanging in it (both cut by the same shadows).
  const scan = ((now + x * 3) % 1500) / 1500;
  const d = 30 + scan * (far - 30);
  g.globalAlpha = 0.5 * (1 - scan);
  g.strokeStyle = `rgb(${BEAM_RGB[tier]})`;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, d, -H, H);
  g.stroke();
  g.fillStyle = 'rgb(255,190,170)';
  for (let k = 0; k < 9; k++) {
    const u = (now / 5200 + h2(k, Math.round(wt.x)) ) % 1;
    const r0 = 26 + u * (far - 40);
    const an = (h2(k, 7) - 0.5) * 1.7 * H + Math.sin(now / 1300 + k) * 0.03;
    g.globalAlpha = 0.55 * Math.sin(Math.PI * u);
    g.fillRect(Math.cos(an) * r0, Math.sin(an) * r0 + Math.sin(now / 900 + k * 2) * 3, 1.5, 1.5);
  }
  g.restore();
  // Where it lands: each run of rays ending along one outline (the same edge or the next one round) is one lit surface, drawn as
  // one line so it never beads; on a floor it's a pool across the lit part.
  const col = ['255,60,44', '255,84,60', '255,140,112'][tier];
  const linked = (p, q) => {
    if (!p.sh || p.sh !== q.sh) return false;
    const n = p.sh.pts.length;
    return p.e === q.e || (p.e + 1) % n === q.e || (q.e + 1) % n === p.e;
  };
  const runs = [];
  let run = null;
  for (let k = 0; k + 1 < hits.length; k++) {
    if (linked(hits[k], hits[k + 1])) {
      if (!run) runs.push((run = [hits[k]]));
      run.push(hits[k + 1]);
    } else run = null;
  }
  for (const r of runs) {
    const tmin = Math.min(...r.map((h) => h.t));
    const fall = Math.max(0, 1 - tmin / far);
    if (fall <= 0.03) continue;
    if (r[0].sh.floor && r.every((h) => h.e === 0)) {
      const x0 = Math.min(...r.map((h) => h.x));
      const x1 = Math.max(...r.map((h) => h.x));
      const rx = (x1 - x0) / 2;
      if (rx < 1.5) continue;
      g.save();
      g.fillStyle = `rgb(${col})`;
      g.globalAlpha = 0.22 * fall;
      g.beginPath();
      g.ellipse(x0 + rx, r[0].y - 1, rx + 6, 8, 0, 0, TAU);
      g.fill();
      g.globalAlpha = 0.42 * fall * [0.75, 0.9, 1][tier];
      g.beginPath();
      g.ellipse(x0 + rx, r[0].y - 1, rx, 4, 0, 0, TAU);
      g.fill();
      g.restore();
      continue;
    }
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'butt';
    g.strokeStyle = `rgb(${col})`;
    g.beginPath();
    r.forEach((h, i) => (i ? g.lineTo(h.x, h.y) : g.moveTo(h.x, h.y)));
    g.globalAlpha = 0.14 * fall;
    g.lineWidth = 5;
    g.stroke();
    g.globalAlpha = 0.5 * fall;
    g.lineWidth = 1.3;
    g.stroke();
    g.restore();
  }
}
const WATCH_HALF_ART = 0.32;
// Your line of sight (Adrian, Nov 30, his drawings): what the walls and floors hide from where you stand goes dark; from inside a
// room you see out only through its doorway. Drawn small and stretched, so its edges are soft.
let LOS = null;
export function drawSight(g, seen, you, list) {
  const K = 0.25;
  const w = Math.ceil(seen.w * K) + 2;
  const h = Math.ceil(seen.h * K) + 2;
  if (!LOS || LOS.width !== w || LOS.height !== h) LOS = canvas(w, h);
  const c = LOS.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, w, h);
  // Subtle (Adrian, Nov 30: 86% felt like a horror film): what you can't see is only a little darker.
  c.fillStyle = 'rgba(3,3,5,.3)';
  c.fillRect(0, 0, w, h);
  const ex = you.x;
  const ey = you.y - 28;
  const far = Math.hypot(seen.w, seen.h);
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  const N = 400;
  for (let k = 0; k < N; k++) {
    const an = (k / N) * TAU;
    const [tt] = cast(ex, ey, Math.cos(an), Math.sin(an), far, list);
    const px = (ex + Math.cos(an) * (tt + 6) - seen.l) * K;
    const py = (ey + Math.sin(an) * (tt + 6) - seen.t) * K;
    k ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  c.fillStyle = '#000';
  c.fill();
  c.globalCompositeOperation = 'source-over';
  g.drawImage(LOS, 0, 0, w, h, seen.l, seen.t, w / K, h / K);
}
// The rock his top storeys are cut under: masses lit faintly from the rooms below, darker as they go up, the drill's lines in its face.
const roofRock = (a, b) =>
  baked(`hw-roofrock${a}`, [a - 20, ROOF - 260, b - a + 40, 262], (g) => {
    const r = seeded(a);
    g.fillStyle = vgrad(g, ROOF - 260, ROOF, [[0, rgb(ROCK[0])], [0.6, rgb(ROCK[1])], [1, rgb(ROCK[2])]]);
    g.fillRect(a - 20, ROOF - 260, b - a + 40, 262);
    for (let k = 0; k < (b - a) / 30; k++) {
      const y = ROOF - 20 - r() * 230;
      mass(g, a + r() * (b - a), y, 60 + r() * 110, 40 + r() * 60, blend(ROCK[1], ROCK[3], 0.6 * (1 - (ROOF - y) / 260) * r()), r, 0.1);
    }
    for (let x = a + r() * 40; x < b; x += 30 + r() * 40) seg(g, 'rgba(0,0,0,.3)', 1.6, [[x, ROOF - 2], [x + (r() - 0.5) * 8, ROOF - 30 - r() * 40]]);
    g.fillStyle = vgrad(g, ROOF - 30, ROOF, [[0, 'rgba(255,220,170,0)'], [1, 'rgba(255,220,170,.1)']]);
    g.fillRect(a - 20, ROOF - 30, b - a + 40, 30);
  });
const stairRock = () =>
  sprite('hw-stairrock', [1400, ROOF - 120, 1000, L2 - ROOF + 130], (g) => {
    const r = seeded(2345);
    const edge = (y) => 2345 + 10 * Math.sin(y / 37) + 7 * Math.sin(y / 13 + 2);
    g.beginPath();
    g.moveTo(1400, ROOF - 120);
    for (let y = ROOF - 120; y <= L2 + 4; y += 8) g.lineTo(edge(y), y);
    g.lineTo(1400, L2 + 4);
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = vgrad(g, ROOF - 120, L2, [[0, rgb(ROCK[0])], [0.3, rgb(ROCK[1])], [1, rgb(ROCK[1])]]);
    g.fillRect(1400, ROOF - 120, 1000, L2 - ROOF + 130);
    for (let k = 0; k < 40; k++) mass(g, 1420 + r() * 940, ROOF - 100 + r() * (L2 - ROOF + 90), 60 + r() * 90, 44 + r() * 60, blend(ROCK[1], ROCK[3], r() * 0.45), r, 0.1);
    // Drill marks where he cut the stairwell, and the face lit a little by its lamp.
    for (let y = ROOF; y < L2 - 20; y += 26 + r() * 10) seg(g, 'rgba(0,0,0,.35)', 2, [[edge(y) - 30, y], [edge(y) - 4, y + 3]]);
    g.fillStyle = hgrad(g, 2240, 2360, [[0, 'rgba(255,214,160,0)'], [1, 'rgba(255,214,160,.12)']]);
    g.fillRect(2240, ROOF - 120, 120, L2 - ROOF + 130);
    g.restore();
    g.fillStyle = vgrad(g, L2 - 10, L2 + 4, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
    g.fillRect(1400, L2 - 10, 960, 14);
  });
// Dec 4: his rock past the right stairwell's end wall, where there was nothing.
const endRock = () =>
  sprite('hw-endrock', [7030, ROOF - 140, 520, FOOT - ROOF + 160], (g) => {
    const r = seeded(7031);
    g.fillStyle = rgb(ROCK[1]);
    g.fillRect(7030, ROOF - 140, 520, FOOT - ROOF + 160);
    for (let k = 0; k < 44; k++) mass(g, 7050 + r() * 480, ROOF - 120 + r() * (FOOT - ROOF + 120), 60 + r() * 90, 44 + r() * 60, blend(ROCK[1], ROCK[3], r() * 0.45), r, 0.1);
    g.fillStyle = hgrad(g, 7030, 7130, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(7030, ROOF - 140, 100, FOOT - ROOF + 160);
  });
// The rock his back hall's door is cut through: both edges wander, its face the mouth's stone, its right side lit by the hall.
// On his back wall's plane, over where the wall's picture begins (ROOMS 'rock' from 60 left of the door).
const DOOR_JAMB = HM.HOUSE - 52;
const doorJamb = () =>
  sprite('hw-doorjamb', [DOOR_JAMB - 60, TOP, 120, L1 - TOP + 4], (g) => {
    const r = seeded(1501);
    const x0 = DOOR_JAMB;
    const e0 = (y) => x0 - 34 + 7 * Math.sin(y / 31) + 4 * Math.sin(y / 11 + 1);
    const e1 = (y) => x0 + 30 + 8 * Math.sin(y / 27 + 2) + 4 * Math.sin(y / 9);
    g.beginPath();
    for (let y = TOP; y <= L1 + 4; y += 6) g.lineTo(e0(y), y);
    for (let y = L1 + 4; y >= TOP; y -= 6) g.lineTo(e1(y), y);
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = vgrad(g, TOP, L1, [[0, rgb(ROCK[0])], [0.6, rgb(ROCK[1])], [1, rgb(blend(ROCK[1], ROCK[2], 0.6))]]);
    g.fillRect(x0 - 60, TOP, 120, L1 - TOP + 4);
    for (let y = TOP + 20; y < L1 + 10; y += 44 + r() * 26) mass(g, x0 + (r() - 0.5) * 20, y, 70 + r() * 30, 44 + r() * 20, blend(ROCK[1], ROCK[3], 0.1 + r() * 0.2), r, 0.05);
    g.fillStyle = hgrad(g, x0 + 10, x0 + 38, [[0, 'rgba(255,214,160,0)'], [1, 'rgba(255,214,160,.1)']]);
    g.fillRect(x0 + 10, TOP, 28, L1 - TOP + 4);
    g.restore();
    // Its edges in shadow, the left one deeper (her side is dark).
    const edge = (f, c, w) => {
      const pts = [];
      for (let y = TOP; y <= L1; y += 6) pts.push([f(y), y]);
      seg(g, c, w, pts);
    };
    edge(e0, 'rgba(0,0,0,.6)', 3);
    edge(e1, 'rgba(0,0,0,.4)', 2);
  });
// Dec 5 (Adrian: the rocks outside his back door unfinished, finish them): where Shade's stone ends, his mountain's rock, from as high
// as the camera looks down to her floor. Stone faces of every size packed edge to edge (no bare fill between them), darker going up,
// split by a few wandering seams, damp running down it in soft streaks, his back hall's warm light on its foot by the door; its left
// side fades into her stone, never a line. shroud.js stamps it behind her near cloth.
const MOUTH = [1250, 1530];
export const mouthRock = () =>
  sprite('hw-mouthrock', [MOUTH[0], TOP, MOUTH[1] - MOUTH[0], FOOT - TOP], (g) => {
    const [a, b] = MOUTH;
    const r = seeded(1251);
    g.fillStyle = vgrad(g, TOP, FOOT, [[0, rgb(ROCK[0])], [0.55, rgb(ROCK[1])], [0.85, rgb(ROCK[1])], [1, rgb(ROCK[0])]]);
    g.fillRect(a, TOP, b - a, FOOT - TOP);
    // Big faces first, smaller over them, so it reads as rock packed in, lit more the lower they sit.
    for (const [n, w0, w1] of [[34, 90, 160], [70, 44, 96]]) {
      for (let k = 0; k < n; k++) {
        const y = TOP + 40 + r() * (L1 + 20 - TOP - 40);
        const low = Math.max(0, Math.min(1, (y - (L2 - 100)) / (L1 - L2 + 100)));
        mass(g, a + 20 + r() * (b - a - 20), y, w0 + r() * (w1 - w0), (w0 + r() * (w1 - w0)) * 0.7, blend(ROCK[1], ROCK[3], (0.12 + 0.5 * low) * (0.5 + r() * 0.5)), r, 0.06 + 0.08 * low);
      }
    }
    // Seams down it, wandering.
    for (const sx of [1318, 1404, 1476]) {
      const pts = [];
      for (let y = TOP + r() * 200; y < L1 + 10; y += 18) pts.push([sx + 12 * Math.sin(y / 41 + sx) + (r() - 0.5) * 6, y]);
      seg(g, 'rgba(0,0,0,.45)', 2.2, pts);
      seg(g, rgb(ROCK[3], 0.3), 0.8, pts.map(([x, y]) => [x + 2, y]));
    }
    // Damp: soft dark streaks where water runs down the face.
    for (const sx of [1360, 1452]) {
      g.fillStyle = hgrad(g, sx - 10, sx + 10, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(6,8,8,.35)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(sx - 10, L2 - 60, 20, L1 - L2 + 70);
    }
    // His back hall's light on its foot by the door, and the dark under her floor.
    glow(g, '255,206,150', b - 20, L1 - 50, 180, 0.12, 140);
    g.fillStyle = vgrad(g, L1 - 30, L1 + 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(3,4,5,.9)']]);
    g.fillRect(a, L1 - 30, b - a, FOOT - L1 + 30);
    // Fade its left side into her stone.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, a, a + 110, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(a, TOP, 110, FOOT - TOP);
    g.globalCompositeOperation = 'source-over';
  });
