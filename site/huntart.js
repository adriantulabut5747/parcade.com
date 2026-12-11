// Area 13 up to the cage (Nov 29; Adrian: start in Rods' Fishery, then brick like Area 11's drains, "real mastery"). The Fishery is drawn
// by its own fight's picture (fishery.js) up to the seam; past it Area 11's brick (sunkart.js's walls, faces, copings, rail, water, lamps,
// on mossart.js's 2.5D blocks): the outfall culvert, the long drain, the sluice that slams and floods the way back, the far gallery Greg
// walks, the dog culverts, the paw prints, Greg's shadow huge on the wall, and the pump hall (two beam engines, the crane's rail across the
// vault's crown with the cage hauled up out of sight on its rope, the crewman's platform, William's iron door). Over everyone, the War Room's light:
// a baked map multiplied over the world and everyone, with the lamps (and the film's) added. The rules are huntrun.js, the layout
// huntmap.js, the catch catch.js. Every shape, colour and number mine, unseen.
import { sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, ease, glow, hgrad, mix, seeded, vgrad } from './paint.js';
import { DZ, onPlane, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { bakeAhead, drawPieceAt, h2, nearWater, paintNow, pieceFrame, vn } from './mossart.js';
import { brickFace, brickTop, brickWall, drainLamp, drawWater, railArt, soften, wetBand } from './sunkart.js';
import * as Fish from './fishery.js';
import { drawHound } from './fx.js';
import { play, playAt } from './audio.js';
import { drawShark, SHARK_SIZE } from './shark.js';
import { BEATS, CATCH, CRATES, CULVERTS, DECKS, FISH_SEAM, FLAGS, GALLERY, GRATES, HALL, HALL_LAMPS, LAMPS, PRINTS, RIBS, SHADOW, SLUICE, WATER_Y } from './huntmap.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;

// ---------- Colours ----------
const BR = [[74, 38, 27], [102, 55, 37], [128, 72, 48], [152, 98, 68]];
const COPE = { lit: [240, 232, 212], top: [214, 204, 182], mid: [178, 168, 146], dark: [110, 100, 84] };
const IRON = ['#0c0b0a', '#1f1d1b', '#37332f', '#57514a', '#857c70'];
const BRASS = ['#3a2a10', '#6e5320', '#a8833a', '#dcb768'];
// The dogs here, smaller than fx.js's everywhere else (Adrian, Nov 29: "fix greg too, its so big, make him smaller"): the pack, and Greg
// on the gallery and in the catch (catch.js).
export const PACK_SIZE = 0.64;
export const GREG_HERE = 0.84;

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
  for (const [k, e] of CACHE) if (k !== 'hu-fish' && (e.box[0] > r + 1700 || e.box[0] + e.box[2] < l - 1700)) CACHE.delete(k);
}
const BWT = 640;
const WZ = 92;
const RIB_Z = 50;
const tiles = (vx, l, right, z, pad) => {
  const s = sOf(z);
  return [Math.floor((vx + (l - vx) / s - pad) / BWT), Math.floor((vx + (right - vx) / s + pad) / BWT)];
};

// ---------- What the film tells the room's picture ----------
// door: William's door, 0 shut to 1 open. lit: how far each of the hall's lamps is on. cageGone: the film draws the cage itself.
export const FILM = { door: 0, lit: [0, 0, 0, 0, 0], flash: 0, cageGone: false };
export function resetFilm() {
  Object.assign(FILM, { door: 0, lit: [0, 0, 0, 0, 0], flash: 0, cageGone: false });
}

// ---------- The beats: when each first showed (the page's own clock), their sounds once ----------
let BT = {};
let lastBits = 0;
const dogHp = new Map();
// The shark's (4, 32) are timed to its leap in drawBreach.
const SOUNDS = { 1: ['farbark'], 2: ['growl'], 4: [], 8: [], 16: ['sluice'], 32: [], 64: ['growl'], 128: ['creak'] };
function beats(camp, now) {
  const hu = camp?.hu;
  if (!hu) return;
  for (let bit = 1; bit <= 128; bit *= 2) {
    if (!(hu.b & bit)) {
      delete BT[bit];
      continue;
    }
    if (BT[bit] !== undefined) continue;
    // Coming in to a room already past it (a reload): no sound, and it's long over.
    BT[bit] = lastBits || hu.b === bit ? now : -1e9;
    if (BT[bit] > 0) for (const s of SOUNDS[bit]) play(s);
  }
  lastBits = hu.b;
  for (const [, , , , , , hp, id] of hu.d) {
    if (dogHp.has(id) && hp < dogHp.get(id)) play('yelp');
    dogHp.set(id, hp);
  }
}
const since = (bit, now) => (BT[bit] === undefined ? -1 : now - BT[bit]);

// ---------- The roof's line ----------
// The outfall's vault is low; the drains' rises in a bay between each pair of piers; the pump hall stands tall.
function roofAt(x) {
  // No two bays rise alike; each one a clean arch (Dec 5: the old sag and break read as a wobbly band).
  const k = Math.floor((x - 116) / 233);
  const bay = Math.sin(Math.PI * ((((x - 116) % 233) + 233) % 233) / 233) * (0.55 + 0.75 * h2(k, 81));
  if (x < 1340) return 52 - 6 * bay;
  if (x < 1520) return mix(52, 82, ease(clamp01((x - 1340) / 180)));
  if (x < 5900) return 82 - 26 * bay;
  if (x < 6420) return mix(82, 40, ease(clamp01((x - 5900) / 300))) - 18 * bay;
  if (x < HALL.x0) return mix(40, HALL.roof - 150, ease(clamp01((x - 6420) / 280)));
  return HALL.roof - 150 - 34 * Math.abs(Math.sin(((x - HALL.x0) / 333) * Math.PI));
}

// ---------- The far wall ----------
// Area 11's far wall, but on one seed the whole way (a seed a tile put a tone step on every tile's edge).
const wallTile = (i) => baked(`hu-wall${i}`, [i * BWT - 2, -560, BWT + 4, 1320], (g) => paintDrainWall(g, i), sharp(0.75));
// Area 14's brick half paints its far wall with this too (drownway.js).
export function paintDrainWall(g, i) {
  {
    const x0 = i * BWT;
    const x1 = x0 + BWT;
    brickWall(g, x0 - 2, x1 + 2, -560, 760, 940, { bw: 30, bh: 11, render: 0 });
    for (let k = Math.floor((x0 - 240) / 233); k * 233 < x1 + 240; k++) {
      const px = k * 233;
      // Nov 30 (Adrian, Area 14: "excess bricks" on the pillars): one even pilaster standing proud of the wall, shade on both its sides,
      // its stones laid inside its edge. The old long-and-short blocks made a toothed outline that peeked out past the nearer piers.
      g.fillStyle = hgrad(g, px - 28, px + 28, [[0, 'rgba(8,5,3,0)'], [0.3, 'rgba(8,5,3,.4)'], [0.5, 'rgba(8,5,3,0)'], [0.7, 'rgba(8,5,3,.4)'], [1, 'rgba(8,5,3,0)']]);
      g.fillRect(px - 28, -560, 56, 1320);
      g.fillStyle = rgb(blend(BR[1], COPE.dark, 0.3));
      g.fillRect(px - 16, -560, 32, 1320);
      for (let y = -560, n = 0; y < 760; y += 22, n++) {
        const off = n % 2 ? 8 : 0;
        for (const [a, b] of [[px - 15, px - 1 + off - 4], [px + off - 3, px + 15]]) {
          g.fillStyle = rgb(blend(BR[1], COPE.dark, 0.38 + h2(n * 2 + (a > px - 10 ? 1 : 0), k) * 0.18));
          g.fillRect(a, y + 1.2, b - a - 1, 19.6);
        }
        g.fillStyle = rgb(COPE.lit, 0.08);
        g.fillRect(px - 15, y + 1.2, 30, 1);
      }
      g.fillStyle = hgrad(g, px - 16, px + 16, [[0, 'rgba(255,226,186,.1)'], [0.2, 'rgba(255,226,186,0)'], [0.8, 'rgba(8,5,3,0)'], [1, 'rgba(8,5,3,.35)']]);
      g.fillRect(px - 16, -560, 32, 1320);
    }
    // Pipes in short runs that sag between their brackets and turn into the wall at both ends, never a line right across.
    for (let k = Math.floor((x0 - 500) / 520); k * 520 < x1 + 100; k++) {
      if (h2(k, 91) < 0.35) continue;
      const a = k * 520 + 40 + h2(k, 92) * 120;
      const b = a + 180 + h2(k, 93) * 200;
      const y = h2(k, 94) < 0.5 ? 150 : 196;
      const w = h2(k, 95) < 0.5 ? 20 : 13;
      for (const [lw, col] of [[w + 3, '#16110d'], [w, '#46392c'], [w * 0.28, '#74604a']]) {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.lineCap = 'butt';
        g.beginPath();
        g.moveTo(a, y - 40);
        g.quadraticCurveTo(a, y, a + 34, y);
        g.quadraticCurveTo((a + b) / 2, y + 9, b - 34, y + 2);
        g.quadraticCurveTo(b, y + 3, b, y + 44);
        g.stroke();
      }
      for (const fx of [a + 40, (a + b) / 2, b - 40]) {
        g.fillStyle = '#231b15';
        g.fillRect(fx - 3, y - w / 2 - 4 + 3, 6, w + 8);
        g.fillStyle = vgrad(g, y + 10, y + 80, [[0, 'rgba(120,64,30,.45)'], [1, 'rgba(120,64,30,0)']]);
        g.fillRect(fx - 3, y + w / 2, 5, 70);
      }
      for (const [ex, ey] of [[a, y - 40], [b, y + 44]]) ell(g, '#1c1510', ex, ey, w * 0.75, w * 0.75);
    }
    wallDress(g, i);
    g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(14,9,6,.7)'], [0.55, 'rgba(30,21,15,.48)'], [1, 'rgba(12,8,5,.7)']]);
    g.fillRect(x0 - 2, -560, BWT + 4, 1320);
    soften(g, 1.5);
  }
}
// What breaks up the far wall, one to a bay: a side tunnel with cold light far down it, a barred outfall trickling, an iron ladder, a pipe
// elbow, a cellar's lit grate. Wide margins, so nothing is cut at a tile's edge.
function wallDress(g, i) {
  const x0 = i * BWT;
  for (let k = Math.floor((x0 - 200) / 233); k * 233 < x0 + BWT + 200; k++) {
    const cx = k * 233 + 116;
    const v = h2(k, 61);
    const y = 268 + (h2(k, 62) - 0.5) * 36;
    if (v < 0.26) {
      // A side tunnel (Adrian, Nov 29: its ghost arches of far light read as bad shadows): black inside, only its own brick showing, the
      // wall's thickness turning in round the arch on the near side, the water going in at its foot.
      for (let a = 0; a < 11; a++) {
        const a0 = Math.PI + (a / 11) * Math.PI;
        const a1 = Math.PI + ((a + 0.86) / 11) * Math.PI;
        fillPts(g, rgb(blend(BR[1], COPE.dark, 0.3 + h2(a, k) * 0.25)), [[cx + Math.cos(a0) * 50, y + Math.sin(a0) * 50], [cx + Math.cos(a1) * 50, y + Math.sin(a1) * 50], [cx + Math.cos(a1) * 64, y + Math.sin(a1) * 64], [cx + Math.cos(a0) * 64, y + Math.sin(a0) * 64]]);
      }
      const mouth = (dx, r) => {
        g.moveTo(cx + dx - r, WATER_Y + 4);
        g.lineTo(cx + dx - r, y);
        g.arc(cx + dx, y, r, Math.PI, 0);
        g.lineTo(cx + dx + r, WATER_Y + 4);
        g.closePath();
      };
      g.fillStyle = '#030202';
      g.beginPath();
      mouth(0, 50);
      g.fill();
      // The reveal: the opening's own brick seen past its left jamb and under its crown, darkening as it goes in.
      g.save();
      g.beginPath();
      mouth(0, 50);
      g.clip();
      g.fillStyle = hgrad(g, cx - 50, cx - 30, [[0, 'rgba(70,40,26,.9)'], [1, 'rgba(20,12,8,.9)']]);
      g.beginPath();
      mouth(0, 50);
      mouth(11, 46);
      g.fill('evenodd');
      g.fillStyle = vgrad(g, WATER_Y - 8, WATER_Y + 4, [[0, 'rgba(40,60,50,0)'], [1, 'rgba(40,60,50,.5)']]);
      g.fillRect(cx - 50, WATER_Y - 8, 100, 12);
      g.restore();
    } else if (v < 0.46) {
      ell(g, rgb(blend(COPE.dark, BR[2], 0.4)), cx, y, 30, 30);
      ell(g, '#050302', cx + 1, y + 2, 23, 23);
      for (let b = -18; b <= 18; b += 9) seg(g, '#55493c', 2.6, [[cx + b, y - 21], [cx + b, y + 23]]);
      g.fillStyle = vgrad(g, y + 18, WATER_Y, [[0, 'rgba(150,186,170,.5)'], [1, 'rgba(110,150,130,.08)']]);
      g.fillRect(cx - 5, y + 20, 9, WATER_Y - y - 20);
      g.fillStyle = vgrad(g, y + 24, WATER_Y, [[0, 'rgba(66,88,40,.6)'], [1, 'rgba(66,88,40,.15)']]);
      g.fillRect(cx - 22, y + 26, 15, WATER_Y - y - 26);
    } else if (v < 0.6) {
      for (const d of [-13, 13]) {
        seg(g, '#14100d', 5, [[cx + d, 20], [cx + d, WATER_Y]]);
        seg(g, '#7a6450', 1.4, [[cx + d + 1, 20], [cx + d + 1, WATER_Y]]);
      }
      for (let ry = 34; ry < WATER_Y; ry += 22) if (h2(ry, k) > 0.12) seg(g, '#6a5644', 2.6, [[cx - 13, ry], [cx + 13, ry + (h2(ry, k + 1) < 0.1 ? 5 : 0)]]);
    } else if (v < 0.8) {
      for (const [w, col] of [[19, '#120d0a'], [14, '#4a3a2c'], [4, '#806850']]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'butt';
        g.beginPath();
        g.moveTo(cx - 40, 96);
        g.lineTo(cx - 40, y - 26);
        g.quadraticCurveTo(cx - 40, y, cx - 14, y);
        g.lineTo(cx + 52, y);
        g.stroke();
      }
      for (const [fx, fy] of [[cx - 40, 160], [cx + 20, y]]) ell(g, '#8a4a22', fx, fy, 10, 10);
      g.fillStyle = vgrad(g, y + 8, y + 90, [[0, 'rgba(150,80,34,.6)'], [1, 'rgba(150,80,34,0)']]);
      g.fillRect(cx + 16, y + 8, 7, 90);
    } else {
      g.fillStyle = '#1a120c';
      g.fillRect(cx - 27, 122, 54, 34);
      g.fillStyle = vgrad(g, 125, 153, [[0, '#ffcf7a'], [1, '#b26a26']]);
      g.fillRect(cx - 23, 126, 46, 26);
      for (let b = -18; b <= 18; b += 9) seg(g, '#160f0a', 3, [[cx + b, 124], [cx + b, 154]]);
      seg(g, '#160f0a', 3, [[cx - 24, 139], [cx + 24, 139]]);
      glow(g, '255,170,80', cx, 142, 76, 0.4, 60);
    }
  }
  // Slime and seep in long tongues above the water.
  const r = seeded(i * 29 + 4);
  for (let x = x0 + r() * 40; x < x0 + BWT; x += 30 + r() * 80) {
    const len = 40 + r() * 140;
    g.fillStyle = vgrad(g, WATER_Y - len, WATER_Y, [[0, 'rgba(60,80,36,0)'], [1, `rgba(60,80,36,${(0.3 + r() * 0.35).toFixed(2)})`]]);
    g.fillRect(x, WATER_Y - len, 6 + r() * 16, len);
  }
}

// ---------- The roof: the vault's brick nearest you, street grates with daylight in them ----------
const roofTile = (i) => {
  const x0 = i * BWT;
  const x1 = x0 + BWT;
  return baked(`hu-roof${i}`, [x0, -620, BWT + 1, 780], (g) => {
    g.save();
    g.beginPath();
    g.moveTo(x0 - 4, -620);
    for (let x = x0 - 4; x <= x1 + 4; x += 4) g.lineTo(x, roofAt(x));
    g.lineTo(x1 + 4, -620);
    g.closePath();
    g.clip();
    // Long bricks (Dec 5: at 26 its mended patches split them into squares, a grid over the vault).
    brickWall(g, x0 - 4, x1 + 4, -620, 160, 700, { bw: 38, bh: 11, render: 0 });
    // The arches' ring along the underside (Dec 5): wedge stones set square to the curve, in their mortar, a dark joint above the ring
    // where the vault's brick starts, the underside's edge catching the lamps.
    const up = (x) => {
      const dy = (roofAt(x + 1) - roofAt(x - 1)) / 2;
      const n = Math.hypot(1, dy);
      return [dy / n, -1 / n];
    };
    const RT = 16;
    const ring = (x, t) => {
      const [nx, ny] = up(x);
      return [x + nx * t, roofAt(x) + ny * t];
    };
    const s0 = x0 - (((x0 % 14) + 14) % 14) - 14;
    g.fillStyle = 'rgba(24,14,9,.95)';
    g.beginPath();
    for (let x = s0; x <= x1 + 14; x += 2) g.lineTo(...ring(x, -1));
    for (let x = x1 + 14; x >= s0; x -= 2) g.lineTo(...ring(x, RT + 2.5));
    g.fill();
    for (let x = s0; x < x1 + 14; x += 14) {
      const c = blend(BR[2], COPE.mid, 0.22 + h2(x, 3) * 0.22);
      const [ax, ay] = ring(x + 0.7, 0);
      const [bx, by] = ring(x + 13.3, 0);
      const [cx, cy] = ring(x + 13.3, RT);
      const [dx, dy] = ring(x + 0.7, RT);
      fillPts(g, rgb(c), [[ax, ay], [bx, by], [cx, cy], [dx, dy]]);
      // Its face lit toward the bottom, where the lamps reach it.
      fillPts(g, 'rgba(255,232,196,.12)', [[ax, ay], [bx, by], [mix(bx, cx, 0.3), mix(by, cy, 0.3)], [mix(ax, dx, 0.3), mix(ay, dy, 0.3)]]);
      seg(g, 'rgba(255,232,196,.22)', 0.9, [[ax, ay - 0.4], [bx, by - 0.4]]);
    }
    for (const gx of GRATES) {
      if (gx < x0 - 60 || gx > x1 + 60) continue;
      const y = roofAt(gx) - 14;
      fillPts(g, '#1a1410', [[gx - 40, y + 2], [gx + 40, y + 2], [gx + 34, y - 26], [gx - 34, y - 26]]);
      g.fillStyle = 'rgba(214,226,238,.9)';
      g.fillRect(gx - 30, y - 24, 60, 18);
      for (let b = gx - 28; b < gx + 30; b += 7) seg(g, '#15110d', 2.4, [[b, y - 25], [b, y - 5]]);
      seg(g, '#15110d', 2.4, [[gx - 31, y - 15], [gx + 31, y - 15]]);
    }
    g.fillStyle = vgrad(g, -300, 90, [[0, 'rgba(3,2,2,.96)'], [0.75, 'rgba(3,2,2,.42)'], [1, 'rgba(3,2,2,0)']]);
    g.fillRect(x0 - 4, -620, BWT + 8, 780);
    g.restore();
    // Roots and drips of slime through the joints.
    const r = seeded(i * 13 + 5);
    for (let x = x0 + r() * 90; x < x1; x += 70 + r() * 150) {
      const y = roofAt(x) - 2;
      const len = 8 + r() * 34;
      curve(g, r() < 0.5 ? 'rgba(66,84,40,.8)' : 'rgba(44,35,24,.9)', 0.8 + r() * 1.2, x, y, x + (r() - 0.5) * 8, y + len * 0.6, x + (r() - 0.5) * 12, y + len);
    }
    for (let x = x0; x < x1; x += 6) if (vn(x / 27, 45) > 0.5) seg(g, 'rgba(232,214,180,.16)', 1, [[x, roofAt(x) - 1], [x + 6, roofAt(x + 6) - 1]]);
  }, sharp(0.85));
};

// ---------- Brick piers springing into the vault, at the middle depth ----------
// Dec 5 (Adrian: "tons of bricks still undone"): the old pier was the far wall's brick darkened, with a dark halo and two stroked curves
// for its arches, so it read as a see-through band. Now a pier that stands: its own brick, lit down its left, shaded down its right,
// its shadow on the wall behind, a stone impost where it springs, the arch stones running off it into the vault both ways.
// Dec 6 (Adrian: "the pillar doesn't look sunken", every one): the pier stops at the water on its own plane (it ran on down over the
// water to the near edge), with its reflection under it and live rings round its foot (drawHuntBack).
const ribArt = (x) => {
  const top = roofAt(x) - 50;
  const foot = WATER_Y + 1;
  const w = 28;
  const imp = top + 92;
  return baked(`hu-rib${x}`, [x - 180, top - 30, 360, foot + 70 - top + 30], (g) => {
    // Its shadow on the wall behind, softest away from it, more to the right (the lamps are mostly left of every pier).
    g.fillStyle = hgrad(g, x - w - 26, x - w, [[0, 'rgba(6,4,3,0)'], [1, 'rgba(6,4,3,.32)']]);
    g.fillRect(x - w - 26, imp, 26, foot - imp);
    g.fillStyle = hgrad(g, x + w, x + w + 40, [[0, 'rgba(6,4,3,.5)'], [1, 'rgba(6,4,3,0)']]);
    g.fillRect(x + w, imp, 40, foot - imp);
    // The arch stones off the impost, both ways, a ring of wedges along each curve.
    for (const d of [-1, 1]) {
      const P = (t) => {
        const u = 1 - t;
        return [u * u * (x + d * w) + 2 * u * t * (x + d * (w + 30)) + t * t * (x + d * (w + 130)), u * u * imp + 2 * u * t * (top + 14) + t * t * (top - 12)];
      };
      const N = 12;
      for (let i = 0; i < N; i++) {
        const [ax, ay] = P(i / N);
        const [bx, by] = P((i + 1) / N);
        const L = Math.hypot(bx - ax, by - ay) || 1;
        // Outward: away from the opening under it.
        const nx = (-(by - ay) / L) * -d;
        const ny = ((bx - ax) / L) * -d;
        const T = 15;
        fillPts(g, 'rgba(24,14,9,.95)', [[ax, ay], [bx, by], [bx + nx * (T + 2), by + ny * (T + 2)], [ax + nx * (T + 2), ay + ny * (T + 2)]]);
        fillPts(g, rgb(blend(BR[2], COPE.mid, 0.2 + h2(i, x + d) * 0.24)), [[ax + (bx - ax) * 0.05, ay + (by - ay) * 0.05], [bx - (bx - ax) * 0.05, by - (by - ay) * 0.05], [bx - (bx - ax) * 0.05 + nx * T, by - (by - ay) * 0.05 + ny * T], [ax + (bx - ax) * 0.05 + nx * T, ay + (by - ay) * 0.05 + ny * T]]);
        seg(g, 'rgba(255,232,196,.2)', 0.9, [[ax, ay], [bx, by]]);
      }
    }
    // The pier: its own brick, plain (edge stones read as a checkerboard), lit left, shaded right.
    g.save();
    g.beginPath();
    g.rect(x - w, imp, 2 * w, foot - imp);
    g.clip();
    brickWall(g, x - w - 4, x + w + 4, imp, foot, x, { bw: 26, bh: 11, render: 0 });
    g.fillStyle = hgrad(g, x - w, x + w, [[0, 'rgba(255,226,186,.16)'], [0.12, 'rgba(255,226,186,.04)'], [0.6, 'rgba(6,4,3,.08)'], [1, 'rgba(6,4,3,.5)']]);
    g.fillRect(x - w, imp, 2 * w, foot - imp);
    g.restore();
    seg(g, 'rgba(255,230,190,.32)', 1.2, [[x - w + 0.6, imp + 10], [x - w + 0.6, WATER_Y]]);
    // The impost: one stone course a little wider than the pier, lit on top, its shade under.
    const iw = w + 5;
    g.fillStyle = 'rgba(6,4,3,.45)';
    g.fillRect(x - iw + 2, imp + 10, 2 * iw - 2, 5);
    g.fillStyle = rgb(blend(COPE.mid, BR[1], 0.3));
    g.fillRect(x - iw, imp, 2 * iw, 10);
    g.fillStyle = 'rgba(255,240,214,.3)';
    g.fillRect(x - iw, imp, 2 * iw, 1.6);
    g.fillStyle = 'rgba(6,4,3,.35)';
    g.fillRect(x + iw - 12, imp, 12, 10);
    wetBand(g, x - w, x + w, foot);
    // Further back than the walks: a little darker, never see-through.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(20,13,9,.26)';
    g.fillRect(x - 180, top - 30, 360, foot + 60 - top);
    g.globalCompositeOperation = 'source-over';
    // Its reflection: the wet foot's dark carried down into the water, broken into wavering strips, gone in 60.
    for (let y = foot; y < foot + 60; y += 3) {
      const k = 1 - (y - foot) / 60;
      const sway = (vn(y / 7, x) - 0.5) * 6 * (1 - k);
      g.fillStyle = `rgba(8,12,8,${(0.5 * k * k).toFixed(3)})`;
      g.fillRect(x - w + sway, y, 2 * w, 2);
    }
    g.fillStyle = 'rgba(206,228,214,.32)';
    g.fillRect(x - w - 2, foot - 0.6, 2 * w + 4, 1.2);
  }, sharp(0.9));
};

// ---------- The floors: 2.5D brick blocks, higher ones further back ----------
let PIECES = null;
let piecesOf_ = null;
function pieces(road) {
  if (piecesOf_ === road) return PIECES;
  piecesOf_ = road;
  const checks = [...FLAGS, ...LAMPS.map(([x, y]) => ({ x, y }))];
  PIECES = road.platforms
    .filter((pl) => pl.ht)
    .map((pl) => {
      // `plain`: no pilasters on the face, whose edges read as ruled lines here.
      const p = { x0: pl.x, x1: pl.x + pl.w, y: pl.y, rp: 0, k: 'walk', w: pl.w, key: 'hu', top: 'mossy', cave: false, float: false, pl, u: 1, brick: true, plain: true, face: brickFace, paintTop: brickTop, foot: pl.ht === 'sill' ? 330 : WATER_Y + 90 };
      // Dec 5 (Adrian: "tons of bricks still undone"): a built end, not rock: the coping's lip, the brick set in under it, leaning in a
      // little as it goes down, each course a hair in or out.
      p.inset = (side, d) => (d < 8 ? 0 : 3 * clamp01((d - 8) / 5) + d * 0.035 + (h2(Math.floor((d - 27) / 11), pl.x + side) - 0.5) * 1.4 * clamp01((d - 27) / 6));
      p.busy = (x) => checks.some((c) => c.y === pl.y && Math.abs(x - c.x) < 34) || (pl.ht === 'hall' && x > 7080) || Math.abs(x - SLUICE.x) < 40;
      return p;
    });
  const meets = (q, p, x) => q !== p && q.y === p.y && x >= q.x0 - 0.5 && x <= q.x1 + 0.5;
  for (const p of PIECES) {
    p.jl = PIECES.find((q) => q.x1 === p.x0 && meets(q, p, p.x0)) ?? null;
    p.jr = PIECES.find((q) => q.x0 === p.x1 && meets(q, p, p.x1)) ?? null;
  }
  return PIECES;
}

// ---------- Culverts the dogs come out of (Nov 29, Adrian: a "floating circle pipe"): an iron pipe's mouth set in a brick headwall that
// stands on the walk's back edge (on the far gallery, down into the water), its ends toothed course by course, a stone cap, the stain
// and slime run down from the lip ----------
const CULV_R = 25;
const culvTop = (y, h) => y - h - CULV_R * 2 - 56;
function paintCulvert(g, x, y, h, foot) {
  const cy = y - h - CULV_R - 4;
  const top = culvTop(y, h);
  // Narrow enough to stand on its walk's end (the first culvert is 50 in from it).
  const half = 50;
  // The headwall's outline (Dec 5: its toothed ends read as unfinished brick): built square, leaning in a little to the top, each
  // course a hair in or out so neither end is a ruled line.
  const edge = (side) => {
    const pts = [];
    for (let yy = foot, n = 0; yy > top; yy -= 11, n++) {
      const d = ((foot - yy) / (foot - top)) * 3 + h2(n, x + side) * 1.2;
      const ex = x + side * (half - d);
      pts.push([ex, yy], [ex, Math.max(top, yy - 11)]);
    }
    return side < 0 ? pts : pts.reverse();
  };
  // Its shadow on the wall behind, so it stands off it.
  g.fillStyle = 'rgba(6,4,3,.4)';
  g.beginPath();
  for (const [px, py] of [...edge(-1), ...edge(1)]) g.lineTo(px + 7, py + 5);
  g.closePath();
  g.fill();
  g.save();
  g.beginPath();
  for (const [px, py] of [...edge(-1), ...edge(1)]) g.lineTo(px, py);
  g.closePath();
  g.clip();
  brickWall(g, x - half - 4, x + half + 4, top - 4, foot + 4, x * 7 + 3, { bw: 26, bh: 11, render: 0 });
  // Its two ends in shade (it stands proud of nothing; the light falls on its middle), darker down at the walk.
  g.fillStyle = hgrad(g, x - half, x + half, [[0, 'rgba(10,6,4,.55)'], [0.25, 'rgba(10,6,4,.1)'], [0.7, 'rgba(10,6,4,.05)'], [1, 'rgba(10,6,4,.6)']]);
  g.fillRect(x - half - 4, top - 4, half * 2 + 8, foot - top + 8);
  g.fillStyle = vgrad(g, top, foot, [[0, 'rgba(10,6,4,0)'], [0.7, 'rgba(10,6,4,.15)'], [1, 'rgba(10,6,4,.55)']]);
  g.fillRect(x - half - 4, top - 4, half * 2 + 8, foot - top + 8);
  // What runs out of the pipe: a green-black stain to the foot, slime either side of it.
  g.fillStyle = vgrad(g, cy + CULV_R, foot, [[0, 'rgba(34,44,24,.85)'], [1, 'rgba(34,44,24,.25)']]);
  g.beginPath();
  g.moveTo(x - 13, cy + CULV_R - 2);
  g.quadraticCurveTo(x - 9, (cy + foot) / 2, x - 17, foot);
  g.lineTo(x + 15, foot);
  g.quadraticCurveTo(x + 8, (cy + foot) / 2, x + 12, cy + CULV_R - 2);
  g.fill();
  for (let i = 0; i < 7; i++) {
    const sx = x + (h2(i, x) - 0.5) * 70;
    const len = 14 + h2(i, x + 1) * 40;
    g.fillStyle = vgrad(g, cy + CULV_R, cy + CULV_R + len, [[0, 'rgba(60,78,34,.55)'], [1, 'rgba(60,78,34,0)']]);
    g.fillRect(sx, cy + CULV_R - 4 + h2(i, 3) * 8, 3 + h2(i, 4) * 4, len);
  }
  g.restore();
  // The cap: a row of stones sitting on the top course, a little proud of both ends, each its own length, a shade under its lip.
  for (let sx = x - half - 1, n = 0; sx < x + half - 1; n++) {
    const w = Math.min(x + half + 1 - sx, 24 + h2(n, x) * 14);
    fillPts(g, rgb(blend(COPE.mid, COPE.dark, 0.25 + h2(n, x + 2) * 0.3)), [[sx, top + 9], [sx + 1, top - 1], [sx + w - 1, top - 1 + h2(n, 5)], [sx + w, top + 9]]);
    seg(g, 'rgba(255,240,214,.35)', 1, [[sx + 1.5, top], [sx + w - 1.5, top + h2(n, 5)]]);
    sx += w + 1;
  }
  g.fillStyle = 'rgba(8,5,3,.5)';
  g.fillRect(x - half, top + 9, half * 2, 3);
  // The ring of stone voussoirs the pipe is set in.
  for (let a = 0; a < 16; a++) {
    const a0 = (a / 16) * TAU;
    const a1 = ((a + 0.88) / 16) * TAU;
    const r0 = CULV_R + 4;
    const r1 = CULV_R + 15;
    fillPts(g, rgb(blend(COPE.mid, BR[1], 0.35 + h2(a, x) * 0.3)), [[x + Math.cos(a0) * r0, cy + Math.sin(a0) * r0], [x + Math.cos(a1) * r0, cy + Math.sin(a1) * r0], [x + Math.cos(a1) * r1, cy + Math.sin(a1) * r1], [x + Math.cos(a0) * r1, cy + Math.sin(a0) * r1]]);
  }
  // The pipe: its iron lip proud of the ring, and inside it the barrel going back into the dark, its lower side catching a little light.
  ell(g, IRON[0], x, cy, CULV_R + 4, CULV_R + 4);
  ell(g, IRON[2], x, cy, CULV_R + 2, CULV_R + 2);
  ell(g, '#040303', x, cy, CULV_R - 1, CULV_R - 1);
  g.save();
  g.beginPath();
  g.arc(x, cy, CULV_R - 1, 0, TAU);
  g.clip();
  g.fillStyle = 'rgba(92,72,54,.5)';
  g.beginPath();
  g.arc(x, cy, CULV_R - 1, 0, TAU);
  g.arc(x + 4, cy - 4, CULV_R - 5, 0, TAU, true);
  g.fill();
  g.fillStyle = 'rgba(50,66,40,.55)';
  g.fillRect(x - CULV_R, cy + CULV_R - 7, CULV_R * 2, 7);
  g.restore();
  glow(g, '0,0,0', x + 5, cy - 4, CULV_R * 0.7, 0.95);
  for (let a = 0; a < 10; a++) ell(g, IRON[4], x + Math.cos((a / 10) * TAU) * (CULV_R + 2.6), cy + Math.sin((a / 10) * TAU) * (CULV_R + 2.6), 1.3, 1.3);
  seg(g, 'rgba(255,230,190,.35)', 1.2, Array.from({ length: 9 }, (_, k) => [x + Math.cos(Math.PI * 1.05 + k * 0.12) * (CULV_R + 3.4), cy + Math.sin(Math.PI * 1.05 + k * 0.12) * (CULV_R + 3.4)]));
  // Rust run off the lip.
  g.fillStyle = vgrad(g, cy + CULV_R, cy + CULV_R + 36, [[0, 'rgba(140,70,30,.6)'], [1, 'rgba(140,70,30,0)']]);
  g.fillRect(x + CULV_R - 9, cy + CULV_R - 2, 4, 36);
  g.fillRect(x - CULV_R + 6, cy + CULV_R - 3, 3, 26);
}
// Each of the dogs' culverts, its headwall on the walk's back edge (the walk's top hides its foot).
const culvertArt = (c) => baked(`hu-culv${c.x}`, [c.x - 80, culvTop(c.y, c.h) - 16, 160, c.h + CULV_R * 2 + 100], (g) => paintCulvert(g, c.x, c.y, c.h, c.y + 14), sharp(0.9));
const CULV_Z = DZ + 4;
// A thin run out of a high pipe, onto the walk under it.
function trickle(g, c, now) {
  if (c.h < 20) return;
  const y0 = c.y - c.h - 6;
  for (let i = 0; i < 4; i++) {
    const u = ((now / 640 + i / 4) % 1 + 1) % 1;
    const y = mix(y0, c.y - 2, u * u);
    g.fillStyle = `rgba(170,196,170,${(0.55 * (1 - u * 0.4)).toFixed(2)})`;
    g.fillRect(c.x - 1 + Math.sin(i * 2.1) * 2, y, 1.4, 5 + u * 6);
  }
  g.fillStyle = 'rgba(170,196,170,.35)';
  g.fillRect(c.x - 0.6, y0, 1.2, c.h - 4);
  const s = (now / 640) % 1;
  g.strokeStyle = `rgba(190,214,190,${(0.5 * (1 - s)).toFixed(2)})`;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(c.x, c.y - 1, 2 + s * 9, 0.6 + s * 1.4, 0, 0, TAU);
  g.stroke();
}

// ---------- The far gallery Greg walks: an iron walk on posts standing in the channel ----------
const galleryArt = () =>
  baked('hu-gallery', [GALLERY.x0 - 20, GALLERY.y - 124, GALLERY.x1 - GALLERY.x0 + 80, WATER_Y - GALLERY.y + 140], (g) => {
    const { x0, x1, y } = GALLERY;
    for (let x = x0 + 20; x < x1; x += 120) {
      seg(g, IRON[1], 7, [[x, y + 6], [x, WATER_Y + 12]]);
      seg(g, 'rgba(255,222,180,.14)', 1.2, [[x + 2.4, y + 6], [x + 2.4, WATER_Y + 12]]);
      seg(g, IRON[1], 3.4, [[x, y + 40], [x - 26, y + 8]]);
      seg(g, IRON[1], 3.4, [[x, y + 40], [x + 26, y + 8]]);
    }
    g.fillStyle = IRON[2];
    g.fillRect(x0, y, x1 - x0, 9);
    g.fillStyle = IRON[3];
    g.fillRect(x0, y, x1 - x0, 2);
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(x0, y + 7, x1 - x0, 2);
    for (let x = x0 + 10; x < x1; x += 22) ell(g, IRON[4], x, y + 5, 1.2, 1.2);
    for (let x = x0; x <= x1; x += 44) {
      seg(g, IRON[1], 2.4, [[x, y], [x, y - 30]]);
      ell(g, IRON[3], x, y - 31, 2, 1.6);
    }
    for (const h of [29, 15]) seg(g, IRON[2], 1.8, [[x0, y - h], [x1, y - h]]);
    // The pipe it ends in, in its headwall standing down into the water.
    paintCulvert(g, GALLERY.pipe + 40, y, -2, WATER_Y + 12);
  }, sharp(0.8));

// ---------- The sluice (Nov 29, Adrian: "make it overlap me so it feels like I'm in between the pillars"): two iron posts standing in the
// channel in front of the walk, drawn over you; the header across them with its winding wheel; the plank gate hanging from the header
// over the walk, that drops into the channel and dams it. The water behind rises (the drains' own water, raised) and leaks through the
// gate's seams in jets ----------
const GATE_TOP = SLUICE.y - 206;
const GATE_FOOT = WATER_Y + 34;
// Hung up, its foot is over your head.
const GATE_LIFT = 224;
const POST_Z = -DZ - 2;
const HEAD_Y = SLUICE.y - 236;
const sluicePosts = () =>
  sprite('hu-sposts', [-46, -262, 92, WATER_Y + 90 - SLUICE.y + 262], (g) => {
    const foot = WATER_Y + 80 - SLUICE.y;
    for (const d of [-1, 1]) {
      g.fillStyle = hgrad(g, d * 25 - 7, d * 25 + 7, [[0, IRON[0]], [0.4, IRON[3]], [0.7, IRON[2]], [1, IRON[0]]]);
      g.fillRect(d * 25 - 7, -230, 14, foot + 230);
      // The slot the gate runs in, on its inner side.
      g.fillStyle = 'rgba(0,0,0,.7)';
      g.fillRect(d * 25 - (d > 0 ? 7 : -5), -212, 2, foot + 212);
      for (let y = -222; y < foot; y += 17) ell(g, IRON[4], d * 25, y, 1.4, 1.4);
      // Rust down from each joint, slime where the water stands.
      g.fillStyle = 'rgba(130,64,28,.45)';
      for (let i = 0; i < 4; i++) g.fillRect(d * 25 - 4 + h2(i, d) * 6, -200 + i * 70, 2, 14 + h2(i, d + 3) * 18);
      g.fillStyle = vgrad(g, WATER_Y - SLUICE.y - 70, foot, [[0, 'rgba(56,74,34,0)'], [0.5, 'rgba(56,74,34,.6)'], [1, 'rgba(30,40,20,.85)']]);
      g.fillRect(d * 25 - 7, WATER_Y - SLUICE.y - 70, 14, foot - WATER_Y + SLUICE.y + 70);
    }
    // The header, its shadow under it.
    g.fillStyle = vgrad(g, -236, -212, [[0, IRON[3]], [0.3, IRON[2]], [1, IRON[0]]]);
    g.fillRect(-42, -236, 84, 24);
    seg(g, 'rgba(255,226,186,.3)', 1, [[-41, -235.4], [41, -235.4]]);
    for (let x = -36; x <= 36; x += 12) ell(g, IRON[4], x, -224, 1.7, 1.7);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(-32, -212, 64, 4);
    // The winding wheel on its bracket.
    g.fillStyle = IRON[1];
    g.fillRect(-5, -246, 10, 11);
    g.strokeStyle = IRON[0];
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, -248, 12, 0, TAU);
    g.stroke();
    g.strokeStyle = BRASS[2];
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, -248, 12, 0, TAU);
    g.stroke();
    for (let a = 0; a < 6; a++) seg(g, BRASS[1], 1.6, [[0, -248], [Math.cos((a / 6) * TAU) * 11, -248 + Math.sin((a / 6) * TAU) * 11]]);
  });
const GATE_H = GATE_FOOT - GATE_TOP;
const gatePlate = () =>
  sprite('hu-gplate', [-20, -2, 40, GATE_H + 4], (g) => {
    g.fillStyle = IRON[0];
    g.fillRect(-19, 0, 38, GATE_H);
    for (let y = 1, n = 0; y < GATE_H; y += 19, n++) {
      g.fillStyle = hgrad(g, -17, 17, [[0, '#2a1e16'], [0.4, n % 2 ? '#5a3e2a' : '#4e3524'], [1, '#281b13']]);
      g.fillRect(-17, y, 34, 17);
      seg(g, 'rgba(255,220,170,.15)', 1, [[-17, y + 0.6], [17, y + 0.6]]);
      if (h2(n, 5) < 0.6) seg(g, 'rgba(10,6,3,.5)', 0.8, [[-13, y + 8], [11, y + 9]]);
    }
    for (let y = 12; y < GATE_H; y += 88) {
      g.fillStyle = IRON[2];
      g.fillRect(-19, y - 3, 38, 7);
      for (let x = -13; x <= 13; x += 8) ell(g, IRON[4], x, y + 0.5, 1.4, 1.4);
    }
    g.fillStyle = 'rgba(130,64,28,.45)';
    for (let i = 0; i < 16; i++) g.fillRect(-15 + h2(i, 6) * 28, h2(i, 7) * GATE_H * 0.6, 2, 5 + h2(i, 8) * 10);
    // Its lower part lives in the water: slime, weed.
    g.fillStyle = vgrad(g, GATE_H - 150, GATE_H, [[0, 'rgba(40,52,28,0)'], [0.4, 'rgba(40,52,28,.4)'], [1, 'rgba(22,28,16,.8)']]);
    g.fillRect(-19, GATE_H - 150, 38, 150);
  });
// How far the gate is down, and the flood's level behind it, from the slam.
const slamT = (camp, now) => (camp?.hu?.s ? since(16, now) : -1);
function gateOff(t) {
  if (t < 0) return GATE_LIFT;
  const fall = clamp01(t / 260) ** 2;
  const bounce = t > 260 && t < 520 ? Math.sin(((t - 260) / 260) * Math.PI) * 6 : 0;
  return mix(GATE_LIFT, 0, fall) + bounce;
}
function floodLevel(t) {
  if (t < 250) return WATER_Y;
  const k = t - 250;
  return mix(WATER_Y, SLUICE.high, ease(clamp01(k / 2100))) + Math.sin(k / 240) * 4 * Math.exp(-k / 1100);
}
// Behind the walks, before they're drawn: the raised water's top, the drains' own water lifted (it laps round the walks' feet).
function floodTop(g, l, right, camp, now) {
  const t = slamT(camp, now);
  if (t < 250 || l > SLUICE.x) return;
  const r = Math.min(right, SLUICE.x - 18);
  g.save();
  g.beginPath();
  g.rect(l - 30, -600, r - l + 30, 1400);
  g.clip();
  g.translate(0, floodLevel(t) - WATER_Y);
  drawWater(g, l, r, now);
  g.restore();
}
// Over you (before the light): the gate between the posts, then the posts.
function drawSluiceFront(g, vx, l, right, camp, now) {
  if (SLUICE.x < l - 80 || SLUICE.x > right + 80) return;
  const off = gateOff(slamT(camp, now));
  onPlane(g, vx, POST_Z, () => {
    g.save();
    g.beginPath();
    g.rect(SLUICE.x - 30, HEAD_Y, 60, 900);
    g.clip();
    stamp(g, gatePlate(), SLUICE.x, GATE_TOP - off);
    g.restore();
    stamp(g, sluicePosts(), SLUICE.x, SLUICE.y);
  });
}
// After the near water: the slam's splash, the churn against the gate, and the jets through its seams below the flood's level.
function drawSluiceWater(g, vx, l, right, camp, now) {
  const t = slamT(camp, now);
  if (t < 0 || SLUICE.x < l - 200 || SLUICE.x > right + 200) return;
  const lev = floodLevel(t);
  const x = SLUICE.x;
  onPlane(g, vx, POST_Z, () => {
    // The gate going into the water: a burst of spray both sides, falling back.
    const s = t - 240;
    if (s > 0 && s < 1100) {
      const u = s / 1000;
      for (let i = 0; i < 34; i++) {
        const r = seeded(i * 37 + 3);
        const side = i % 2 ? 1 : -1;
        const vx0 = side * (30 + r() * 150);
        const vy0 = -(120 + r() * 260);
        const px = x + side * 19 + vx0 * u;
        const py = WATER_Y + vy0 * u + 700 * u * u;
        if (py > WATER_Y + 2) continue;
        g.fillStyle = `rgba(214,232,220,${(0.75 * (1 - s / 1100)).toFixed(2)})`;
        g.fillRect(px - 1, py - 1, 2 + r() * 1.5, 2 + r() * 2);
      }
      glow(g, '220,236,226', x, WATER_Y - 6, 50, 0.4 * (1 - s / 1100), 16);
    }
    if (t < 250) return;
    const head = WATER_Y - lev;
    // The churn where the water piles against the gate's upstream face.
    for (let i = 0; i < 16; i++) {
      const k = 0.5 + 0.5 * Math.sin(now / 150 + i * 2.3);
      g.fillStyle = `rgba(222,236,224,${(0.5 * k * clamp01(head / 30)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x - 20 - h2(i, 1) * 40, lev + (h2(i, 2) - 0.5) * 4, 3 + 6 * k * h2(i, 3), 1.2, 0, 0, TAU);
      g.fill();
    }
    // A jet out of every seam between the flood's level and the water this side: harder the deeper it is, each wavering.
    for (let sy = GATE_TOP + 1; sy < WATER_Y - 3; sy += 19) {
      const depth = sy - lev;
      if (depth < 5) continue;
      // Out at the speed the head of water behind gives it (Torricelli, on this world's 900 a second's fall).
      const v = Math.sqrt(1800 * depth) * 0.75 * (0.94 + 0.06 * Math.sin(now / 90 + sy));
      const fallH = WATER_Y - sy;
      const T = Math.sqrt((2 * fallH) / 900);
      const x0 = x + 18;
      const xEnd = x0 + v * T;
      g.lineCap = 'round';
      for (const [w, col] of [[8, 'rgba(150,186,166,.3)'], [4.4, 'rgba(196,222,206,.6)'], [1.8, 'rgba(246,252,248,.9)']]) {
        g.strokeStyle = col;
        g.lineWidth = w * (0.8 + 0.2 * Math.sin(now / 40 + sy));
        g.beginPath();
        for (let q = 0; q <= 10; q++) {
          const tt = (q / 10) * T;
          g.lineTo(x0 + v * tt, sy + 9 + 450 * tt * tt);
        }
        g.stroke();
      }
      // It breaks into drops near its end, and churns the water where it lands.
      for (let i = 0; i < 6; i++) {
        const u = ((now / 300 + i / 6 + sy / 50) % 1 + 1) % 1;
        const tt = mix(0.6, 1, u) * T;
        g.fillStyle = 'rgba(220,236,226,.6)';
        g.fillRect(x0 + v * tt + (h2(i, sy) - 0.5) * 6, sy + 9 + 450 * tt * tt, 1.6, 2.4);
      }
      glow(g, '214,232,220', xEnd, WATER_Y - 2, 14 + v * 0.15, 0.7, 8);
      glow(g, '200,224,210', (x0 + xEnd) / 2, (sy + WATER_Y) / 2, 20 + v * 0.1, 0.18, 14);
      const rr = (now / 500 + sy / 30) % 1;
      g.strokeStyle = `rgba(214,232,220,${(0.45 * (1 - rr)).toFixed(2)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(xEnd, WATER_Y + 1, 3 + rr * 14, 0.8 + rr * 2.2, 0, 0, TAU);
      g.stroke();
    }
  });
}

// ---------- Paw prints in the wet silt: Greg's big ones, the pack's ----------
const pawsArt = (k) => {
  const [x0, x1, y, big] = PRINTS[k];
  return baked(`hu-paws${k}`, [x0 - 10, y - 8, x1 - x0 + 20, 16], (g) => {
    const r = seeded(k * 7 + 3);
    const s = big ? 1.5 : 1;
    // A dog's print: the broad heel pad and four toes fanned ahead of it, flattened by the angle we see the walk at.
    for (let x = x0, n = 0; x < x1; x += (big ? 46 : 30) + r() * 10, n++) {
      const py = y + (n % 2 ? 2.2 : -2.2);
      const mud = 'rgba(52,30,14,.72)';
      fillPts(g, mud, [[x - 4 * s, py], [x - 2 * s, py - 2.3 * s], [x + 1.4 * s, py - 1.1 * s], [x + 2 * s, py], [x + 1.4 * s, py + 1.1 * s], [x - 2 * s, py + 2.3 * s]]);
      for (const [tx, ty] of [[3.4, -2.6], [5.2, -0.95], [5.2, 0.95], [3.4, 2.6]]) ell(g, mud, x + tx * s, py + ty * s * 0.95, 1.3 * s, 0.78 * s, 0);
      ell(g, 'rgba(255,240,214,.35)', x - s, py + 2.4 * s, 2.6 * s, 0.6);
    }
  }, sharp(1));
};

// ---------- Greg's shadow, huge on the far wall (Nov 29, Adrian: "looks floating and weird, keep the shadow idea, more realistic") ----------
// A low lantern on the far ledge, hidden by the walk in front of it, throws him up the wall: a real hound's outline (deep chest, long
// legs walking four-beat, long muzzle, pricked ears), its feet on the wall's foot at the water, sharp near them and softer up high, darker
// the nearer he is to the lantern. The light stays where it is; only the shadow moves.
// His outline, facing left, feet at y 0. ph: the walk's phase; still 0-1 stood; lift: his head up, listening.
function houndShape(g, ph, still, lift) {
  g.fillStyle = '#000';
  g.strokeStyle = '#000';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const hl = -4 * lift + Math.sin(ph * 2) * 0.8 * (1 - still);
  // Legs, four-beat (hind, fore, hind, fore): [hip x, phase, fore?].
  for (const [hx, o, fore] of [[-17, Math.PI / 2, 1], [-13, (3 * Math.PI) / 2, 1], [17, 0, 0], [21, Math.PI, 0]]) {
    const s = Math.sin(ph + o) * (1 - still);
    const lifting = Math.max(0, Math.cos(ph + o)) * (1 - still);
    const a1 = fore ? -0.42 * s : 0.35 - 0.42 * s;
    const a2 = fore ? a1 + lifting * 0.95 : a1 - 0.75 - lifting * 0.3;
    const kx = hx + Math.sin(a1) * 13;
    const ky = -25 + Math.cos(a1) * 13;
    const px = kx + Math.sin(a2) * 13;
    const py = Math.min(0, ky + Math.cos(a2) * 13 - lifting * 3);
    seg(g, '#000', fore ? 6.5 : 9, [[hx, -27], [kx, ky]]);
    seg(g, '#000', 4, [[kx, ky], [px, py]]);
    ell(g, '#000', px - 1.5, py - 1, 3.6, 2);
  }
  // The body: withers, a level back, the croup, the tuck, the deep chest.
  g.beginPath();
  g.moveTo(-26, -34);
  g.quadraticCurveTo(-24, -42, -14, -42);
  g.quadraticCurveTo(4, -40, 18, -39);
  g.quadraticCurveTo(28, -39, 29, -31);
  g.quadraticCurveTo(29, -24, 22, -23);
  g.quadraticCurveTo(12, -24, 4, -21);
  g.quadraticCurveTo(-10, -18, -18, -19);
  g.quadraticCurveTo(-27, -22, -26, -34);
  g.fill();
  // The neck up to the head, the skull, the long muzzle, two pricked ears.
  fillPts(g, '#000', [[-10, -42], [-25, -55 + hl], [-38, -50 + hl], [-30, -38], [-27, -29]]);
  ell(g, '#000', -34, -51 + hl, 8.5, 6.8);
  fillPts(g, '#000', [[-39, -55 + hl], [-50, -51 + hl], [-52, -47 + hl], [-49, -44 + hl], [-37, -44 + hl]]);
  fillPts(g, '#000', [[-33, -56 + hl], [-30, -66 + hl], [-26, -55 + hl]]);
  fillPts(g, '#000', [[-29, -56 + hl], [-25, -64 + hl], [-22, -54 + hl]]);
  // The tail out behind, swinging a little as he walks.
  const tw = Math.sin(ph) * 2 * (1 - still);
  curve(g, '#000', 4.4, 27, -36, 37, -33 + tw, 42, -24 + tw);
  curve(g, '#000', 2.4, 36, -32 + tw, 41, -26 + tw, 43, -19 + tw);
}
const SH_R = 3;
const SH_PAD = 14;
const SH_L = 52;
const SH_T = 72;
const SH_W = (SH_L + 48 + SH_PAD * 2) * SH_R;
const SH_H = (SH_T + 4 + SH_PAD * 2) * SH_R;
const SH_N = 16;
const shadows = new Map();
// One frame of the walk (SH_N of them, then the stood one), baked once: soft all over, sharp near the feet.
function shadowFrame(k) {
  let c = shadows.get(k);
  if (c) return c;
  const s = canvas(SH_W, SH_H);
  const sg = s.getContext('2d');
  sg.scale(SH_R, SH_R);
  sg.translate(SH_L + SH_PAD, SH_T + SH_PAD);
  houndShape(sg, (k / SH_N) * TAU, k >= SH_N ? 1 : 0, k >= SH_N ? 1 : 0);
  c = canvas(SH_W, SH_H);
  const cg = c.getContext('2d');
  cg.filter = 'blur(8px)';
  cg.drawImage(s, 0, 0);
  cg.filter = 'none';
  const t = canvas(SH_W, SH_H);
  const tg = t.getContext('2d');
  tg.filter = 'blur(2px)';
  tg.drawImage(s, 0, 0);
  tg.filter = 'none';
  tg.globalCompositeOperation = 'destination-in';
  tg.fillStyle = vgrad(tg, 0, SH_H, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,.15)'], [0.92, '#000']]);
  tg.fillRect(0, 0, SH_W, SH_H);
  cg.drawImage(t, 0, 0);
  shadows.set(k, c);
  return c;
}
// How much bigger than him his shadow is, and how much taller still (the light is low).
const SH_M = 2.7;
const SH_UP = 1.1;
const SHADOW_MS = 4200;
function drawShadow(g, vx, now) {
  const t = since(2, now);
  if (t < 0 || t > SHADOW_MS) return;
  const u = t / SHADOW_MS;
  onPlane(g, vx, WZ, () => {
    // He comes in from the right at a walk, stops and lifts his head, and walks on into the dark.
    const x = mix(SHADOW.x1, SHADOW.x0, u < 0.4 ? ease(u / 0.4) * 0.5 : u < 0.62 ? 0.5 : 0.5 + ease((u - 0.62) / 0.38) * 0.5);
    const still = u > 0.42 && u < 0.6;
    const k = Math.min(1, u * 8, (1 - u) * 6);
    const near = clamp01(1.3 - Math.abs(x - SHADOW.lamp) / 480);
    const ph = (SHADOW.x1 - x) / (SH_M * 30);
    const frame = still ? SH_N : Math.floor(ph * SH_N) % SH_N;
    g.globalAlpha = 0.66 * k * near;
    g.drawImage(shadowFrame(frame), x - (SH_L + SH_PAD) * SH_M, WATER_Y - 2 - (SH_T + SH_PAD) * SH_M * SH_UP, (SH_W / SH_R) * SH_M, (SH_H / SH_R) * SH_M * SH_UP);
    g.globalAlpha = 1;
  });
}

// ---------- The pump hall ----------
// (Nov 29, later, Adrian: "looks so untextured", pieces floating, catwalks without rails. Rebuilt, mine, unseen.) Everything round is
// shaded as round (lit from the upper left: the bulbs and the moon windows), every casting has its lit edge and its dark underside, the
// beam drives the flywheel by a connecting rod and the piston by its rod (nothing ends in the air), and the engines and decks throw their
// shadows on the wall behind them.
const RND = ['#0b0a09', '#2c2824', '#6b6259', '#8a8073', '#3a352f', '#191714', '#0b0a09'];
const roundX = (g, x0, x1, cols = RND) => hgrad(g, x0, x1, cols.map((c, i) => [[0, 0.16, 0.34, 0.44, 0.6, 0.86, 1][i], c]));
const roundY = (g, y0, y1, cols = RND) => vgrad(g, y0, y1, cols.map((c, i) => [[0, 0.16, 0.34, 0.44, 0.6, 0.86, 1][i], c]));
const BRASSY = ['#2a1c08', '#5a4218', '#a8833a', '#e8c878', '#7a5a22', '#3a2a10', '#2a1c08'];
// A pipe along a path (`path` builds it): dark body, its middle tone, a lit line along its upper side.
function pipe(g, w, path, lit = 0.34) {
  for (const [ww, col, dy] of [[w, '#0e0b09', 0], [w * 0.78, '#3e3127', 0], [w * 0.42, '#5e4a3a', -w * 0.1], [w * 0.16, `rgba(255,214,170,${lit})`, -w * 0.24]]) {
    g.save();
    g.translate(0, dy);
    g.strokeStyle = col;
    g.lineWidth = ww;
    g.lineCap = 'round';
    g.beginPath();
    path(g);
    g.stroke();
    g.restore();
  }
}
// A flange or a bolt boss: a disc with its lit rim up left and its dark rim down right.
function boss(g, x, y, r, cols = ['#120d0a', '#3a2e24', '#6a5644']) {
  ell(g, cols[0], x + r * 0.12, y + r * 0.14, r, r);
  ell(g, cols[1], x, y, r * 0.86, r * 0.86);
  g.strokeStyle = cols[2];
  g.lineWidth = Math.max(0.8, r * 0.18);
  g.beginPath();
  g.arc(x, y, r * 0.72, Math.PI * 0.95, Math.PI * 1.6);
  g.stroke();
}
// A beam engine: the stone footing and iron bed, the flywheel behind with its crank, the fluted column, the cylinder in its lagging, the
// rocking beam (a fish-bellied casting: flanges, web, lightening holes), the piston rod and the connecting rod down to the crank pin.
function engine(g, x, base, k) {
  const r = seeded(k * 91 + 17);
  const d = k ? -1 : 1;
  const cx = x - 6 * d;
  const by = base - 262;
  const ang = k ? -0.1 : 0.13;
  const onBeam = (s) => [cx + Math.cos(ang) * s, by + Math.sin(ang) * s];
  const wx = x + 66 * d;
  const wy = base - 96;
  const crank = 30;
  const pin = [wx + d * crank * 0.8, wy - crank * 0.6];
  // The flywheel: its far rim (its thickness), the rim, tapered spokes, the hub and the crank.
  for (const [rr, col, w] of [[75, '#070606', 19]]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.arc(wx + 4 * d, wy + 3, rr, 0, TAU);
    g.stroke();
  }
  for (let a = 0; a < 6; a++) {
    const t = (a / 6) * TAU + 0.35;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const nx = -s;
    const ny = c;
    fillPts(g, IRON[1], [[wx + nx * 6, wy + ny * 6], [wx + c * 68 + nx * 3, wy + s * 68 + ny * 3], [wx + c * 68 - nx * 3, wy + s * 68 - ny * 3], [wx - nx * 6, wy - ny * 6]]);
    // The side of the spoke the light falls on.
    const lit = nx * -0.7 + ny * -0.7 > 0 ? 1 : -1;
    seg(g, 'rgba(255,224,180,.22)', 1.1, [[wx + nx * 5 * lit + c * 16, wy + ny * 5 * lit + s * 16], [wx + nx * 2.6 * lit + c * 66, wy + ny * 2.6 * lit + s * 66]]);
  }
  g.strokeStyle = IRON[1];
  g.lineWidth = 15;
  g.beginPath();
  g.arc(wx, wy, 74, 0, TAU);
  g.stroke();
  // The rim's face lit along its upper left, dark down its lower right; its inner edge a shade.
  g.lineCap = 'round';
  for (const [rr, w, col, a0, a1] of [[80, 2.4, 'rgba(255,226,186,.42)', Math.PI * 0.85, Math.PI * 1.7], [77, 4, 'rgba(255,226,186,.12)', Math.PI * 0.7, Math.PI * 1.9], [80, 2.4, 'rgba(0,0,0,.6)', Math.PI * 1.85, Math.PI * 2.75], [67.5, 2, 'rgba(0,0,0,.55)', 0, TAU]]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.arc(wx, wy, rr, a0, a1);
    g.stroke();
  }
  g.lineCap = 'butt';
  boss(g, wx, wy, 19, ['#0a0807', IRON[1], IRON[3]]);
  ell(g, BRASS[1], wx, wy, 9, 9);
  ell(g, BRASS[3], wx - 2.5, wy - 2.5, 2.6, 2.6);
  // The crank, off the axle to its pin.
  seg(g, '#0a0807', 13, [[wx, wy], pin]);
  seg(g, IRON[2], 9, [[wx, wy], pin]);
  seg(g, 'rgba(255,224,180,.25)', 1.4, [[wx - 2, wy - 3], [pin[0] - 2, pin[1] - 3]]);
  // The footing (dressed stone, its top seen) and the iron bed on it, bolted down.
  fillPts(g, rgb(blend(COPE.mid, BR[1], 0.5)), [[x - 128, base + 6], [x - 126, base - 8], [x + 128, base - 8], [x + 130, base + 6]]);
  fillPts(g, rgb(blend(COPE.top, BR[1], 0.3)), [[x - 126, base - 8], [x - 120, base - 14], [x + 122, base - 14], [x + 128, base - 8]]);
  for (let sx = x - 126; sx < x + 128; sx += 34 + r() * 16) seg(g, 'rgba(40,28,20,.5)', 1, [[sx, base - 8], [sx, base + 6]]);
  fillPts(g, IRON[0], [[x - 112, base - 12], [x - 102, base - 32], [x + 104, base - 32], [x + 114, base - 12]]);
  g.fillStyle = vgrad(g, base - 32, base - 12, [[0, IRON[3]], [0.2, IRON[2]], [1, IRON[1]]]);
  g.beginPath();
  g.moveTo(x - 109, base - 13);
  g.lineTo(x - 100, base - 30);
  g.lineTo(x + 102, base - 30);
  g.lineTo(x + 111, base - 13);
  g.fill();
  seg(g, 'rgba(255,226,186,.35)', 1.2, [[x - 99, base - 29.5], [x + 101, base - 29.5]]);
  for (let bx = x - 90; bx <= x + 104; bx += 24) boss(g, bx, base - 20, 3.2, ['#0a0807', IRON[2], IRON[4]]);
  // The column: a base that flares, the shaft round and fluted, bands, a capital under the beam's bearing.
  fillPts(g, IRON[1], [[cx - 26, base - 30], [cx - 17, base - 56], [cx + 17, base - 56], [cx + 26, base - 30]]);
  g.fillStyle = roundX(g, cx - 26, cx + 26);
  g.globalAlpha = 0.7;
  g.fillRect(cx - 26, base - 56, 52, 26);
  g.globalAlpha = 1;
  g.fillStyle = roundX(g, cx - 14, cx + 14);
  g.fillRect(cx - 14, by + 4, 28, base - 56 - by - 4);
  for (const fx of [-7, 0, 7]) seg(g, 'rgba(0,0,0,.28)', 1, [[cx + fx, by + 30], [cx + fx, base - 64]]);
  for (const yy of [base - 190, base - 110]) {
    g.fillStyle = roundX(g, cx - 18, cx + 18);
    g.fillRect(cx - 18, yy, 36, 8);
    seg(g, 'rgba(255,226,186,.3)', 1, [[cx - 17, yy + 0.5], [cx + 17, yy + 0.5]]);
  }
  g.fillStyle = roundX(g, cx - 24, cx + 24);
  g.fillRect(cx - 24, by + 2, 48, 14);
  seg(g, 'rgba(255,226,186,.32)', 1.2, [[cx - 23, by + 2.6], [cx + 23, by + 2.6]]);
  // The cylinder: lagging boards bound in brass, its cover seen from above, the gland the rod comes out of.
  const px = onBeam(-84 * d)[0];
  const top = base - 138;
  for (let bx = px - 30, n = 0; bx < px + 30; bx += 7.5, n++) {
    g.fillStyle = rgb(blend([74, 50, 32], [112, 78, 48], h2(n, k + 5)));
    g.fillRect(bx, top, 7.2, base - 32 - top);
    seg(g, 'rgba(20,12,8,.6)', 0.8, [[bx + 7.4, top], [bx + 7.4, base - 32]]);
  }
  g.fillStyle = roundX(g, px - 30, px + 30, ['rgba(0,0,0,.75)', 'rgba(0,0,0,.35)', 'rgba(255,220,170,.06)', 'rgba(255,220,170,.14)', 'rgba(0,0,0,.2)', 'rgba(0,0,0,.55)', 'rgba(0,0,0,.8)']);
  g.fillRect(px - 30, top, 60, base - 32 - top);
  for (const yy of [top + 10, top + 52, base - 46]) {
    g.fillStyle = roundX(g, px - 32, px + 32, BRASSY);
    g.fillRect(px - 32, yy, 64, 6);
  }
  for (let i = 0; i < 10; i++) {
    const sx = px - 26 + r() * 50;
    const sy = top + 18 + r() * 60;
    const len = 10 + r() * 24;
    g.fillStyle = vgrad(g, sy, sy + len, [[0, 'rgba(140,72,30,.42)'], [1, 'rgba(140,72,30,0)']]);
    g.fillRect(sx, sy, 2, len);
  }
  ell(g, IRON[0], px, top + 1, 34, 7);
  ell(g, IRON[2], px, top - 1, 32, 5.6);
  ell(g, IRON[3], px - 6, top - 2.4, 18, 2.2);
  for (let a = 0; a < 8; a++) ell(g, IRON[4], px + Math.cos((a / 8) * TAU) * 27, top - 1 + Math.sin((a / 8) * TAU) * 4.4, 1.3, 1);
  g.fillStyle = roundX(g, px - 9, px + 9);
  g.fillRect(px - 9, top - 14, 18, 13);
  ell(g, IRON[3], px, top - 14, 9, 2.4);
  // The piston rod up to the beam's end, a crosshead on it.
  const rodTop = onBeam(-84 * d);
  g.fillStyle = roundX(g, px - 3, px + 3, ['#2a2622', '#5a544c', '#c8c0b2', '#efe8dc', '#8a8378', '#4a453f', '#2a2622']);
  g.fillRect(px - 3, rodTop[1] + 6, 6, top - 14 - rodTop[1] - 6);
  g.fillStyle = roundX(g, px - 9, px + 9);
  g.fillRect(px - 9, rodTop[1] + 2, 18, 12);
  // The rocking beam on its bearing.
  g.save();
  g.translate(cx, by);
  g.rotate(ang);
  const outline = [[-134, -6], [-48, -22], [48, -22], [134, -6], [134, 10], [48, 24], [-48, 24], [-134, 10]];
  fillPts(g, '#070606', outline.map(([a, b]) => [a + 3, b + 4]));
  fillPts(g, IRON[0], outline);
  const web = [[-128, -2], [-46, -16], [46, -16], [128, -2], [128, 6], [46, 18], [-46, 18], [-128, 6]];
  g.fillStyle = vgrad(g, -18, 20, [[0, IRON[3]], [0.12, IRON[2]], [0.55, '#2b2825'], [1, '#141210']]);
  g.beginPath();
  web.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.closePath();
  g.fill();
  // The top flange catching the light, the bottom one in shade.
  seg(g, 'rgba(255,228,190,.55)', 1.8, [[-133, -5.4], [-48, -21.2], [48, -21.2], [133, -5.4]]);
  seg(g, 'rgba(255,228,190,.18)', 3, [[-128, -1], [-46, -14.5], [46, -14.5], [128, -1]]);
  seg(g, 'rgba(0,0,0,.6)', 2, [[-133, 9.5], [-48, 23.4], [48, 23.4], [133, 9.5]]);
  for (const hx of [-86, -30, 30, 86]) {
    const rr = 10 - Math.abs(hx) / 40;
    ell(g, '#050404', hx, 2, rr, rr);
    g.strokeStyle = 'rgba(255,226,186,.3)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(hx, 2, rr - 0.6, Math.PI * 0.05, Math.PI * 0.7);
    g.stroke();
  }
  for (let rx = -124; rx <= 124; rx += 13) {
    const tY = rx < -48 ? -6 + ((rx + 134) / 86) * -15 : rx > 48 ? -6 + ((134 - rx) / 86) * -15 : -21;
    ell(g, IRON[4], rx, tY + 3.4, 0.9, 0.9);
  }
  // The bearing: a brass cap on the capital, its bolts.
  fillPts(g, BRASS[0], [[-16, 14], [-12, -4], [12, -4], [16, 14]]);
  g.restore();
  boss(g, cx, by, 11, [BRASS[0], BRASS[1], BRASS[3]]);
  ell(g, BRASS[3], cx - 3, by - 3, 2.4, 2.4);
  // The connecting rod: from the beam's far end down to the crank pin, pinned at both.
  const end = onBeam(128 * d);
  seg(g, '#0a0807', 11, [end, pin]);
  g.save();
  g.translate(end[0], end[1]);
  g.rotate(Math.atan2(pin[1] - end[1], pin[0] - end[0]));
  const len = Math.hypot(pin[0] - end[0], pin[1] - end[1]);
  g.fillStyle = roundY(g, -4.5, 4.5);
  g.fillRect(0, -4.5, len, 9);
  g.restore();
  boss(g, end[0], end[1], 7, ['#0a0807', IRON[2], IRON[4]]);
  boss(g, pin[0], pin[1], 6.5, [BRASS[0], BRASS[1], BRASS[3]]);
  // A gauge on a stalk and the stop valve's wheel (red), each with its pipe into the cylinder.
  pipe(g, 4, (c) => (c.moveTo(px + 30 * d, top + 40), c.lineTo(px + 40 * d, top + 40), c.lineTo(px + 40 * d, top + 52)), 0.2);
  boss(g, px + 40 * d, base - 80, 12, ['#0a0807', BRASS[1], BRASS[3]]);
  ell(g, '#e6dcc4', px + 40 * d, base - 80, 8, 8);
  ell(g, 'rgba(0,0,0,.2)', px + 40 * d + 1, base - 79, 7, 7);
  ell(g, '#f2ead8', px + 40 * d - 0.5, base - 80.5, 6.6, 6.6);
  seg(g, '#1a1410', 1.2, [[px + 40 * d, base - 80], [px + 40 * d + 5, base - 85]]);
  pipe(g, 5, (c) => (c.moveTo(px - 30 * d, base - 66), c.lineTo(px - 40 * d, base - 66)), 0.2);
  for (const [col, w, o] of [['#3a120c', 4, 0.6], ['#8a3022', 3, 0], ['rgba(255,190,160,.4)', 1, -0.8]]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.arc(px - 42 * d + o, base - 66 + o, 10, 0, TAU);
    g.stroke();
  }
  for (let a = 0; a < 4; a++) seg(g, '#5a1c14', 2, [[px - 42 * d, base - 66], [px - 42 * d + Math.cos((a / 4) * TAU + 0.4) * 9, base - 66 + Math.sin((a / 4) * TAU + 0.4) * 9]]);
}
// A shadow thrown on the wall: what `paint` draws, as a soft dark shape moved by (dx, dy).
function castShadow(g, box, paint, dx, dy, blur, a) {
  const q = g.getTransform().a || 1;
  const c = canvas(Math.ceil(box[2] * q), Math.ceil(box[3] * q));
  const s = c.getContext('2d');
  s.scale(q, q);
  s.translate(-box[0], -box[1]);
  paint(s);
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#060404';
  s.fillRect(0, 0, c.width, c.height);
  g.save();
  g.globalAlpha = a;
  g.filter = `blur(${(blur * q).toFixed(1)}px)`;
  g.drawImage(c, box[0] + dx, box[1] + dy, box[2], box[3]);
  g.restore();
}
const PIERS = [0, 1, 2, 3, 4].map((k) => 6740 + k * 240);
const ARCHES = [0, 1, 2, 3].map((k) => 6860 + k * 240);
const SPRING = 80;
const archHole = (g, cx, grow = 0, dx = 0, dy = 0) => {
  g.moveTo(cx - 86 - grow + dx, 470);
  g.lineTo(cx - 86 - grow + dx, SPRING + dy);
  g.arc(cx + dx, SPRING + dy, 86 + grow, Math.PI, 0);
  g.lineTo(cx + 86 + grow + dx, 470);
  g.closePath();
};
const HALL_BOX = [6640, -440, 1290, 940];
const hallArt = () =>
  baked('hu-hall', HALL_BOX, (g) => {
    const [bx, by, bw, bh] = HALL_BOX;
    g.save();
    g.beginPath();
    // Dec 5: from its first pier's face on, so the pier is the join with the drains' wall (a strip of the hall's brick left of it ended
    // on a ruled line).
    g.rect(PIERS[0] - 22, by, bx + bw - (PIERS[0] - 22), bh);
    g.clip();
    brickWall(g, bx, bx + bw, by, by + bh, 4242, { bw: 30, bh: 11 });
    // Soot over each lamp, the damp rising from the floor in a soft band, stains run down from each window.
    for (const lx of HALL_LAMPS) {
      g.fillStyle = vgrad(g, LAMP_Y - 170, LAMP_Y - 6, [[0, 'rgba(10,7,5,0)'], [1, 'rgba(10,7,5,.4)']]);
      g.beginPath();
      g.ellipse(lx, LAMP_Y - 70, 30, 90, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = vgrad(g, 250, 470, [[0, 'rgba(22,30,20,0)'], [0.55, 'rgba(22,30,20,.28)'], [1, 'rgba(14,18,12,.55)']]);
    g.fillRect(bx, 250, bw, 220);
    // The blind arches: each a recess, its back in shade, the upper left of its reveal throwing a crescent of dark into it, the right jamb's
    // face catching the light; a window high in two of them.
    ARCHES.forEach((cx, k) => {
      g.save();
      g.beginPath();
      archHole(g, cx);
      g.clip();
      g.fillStyle = vgrad(g, SPRING - 86, 470, [[0, 'rgba(6,4,3,.7)'], [0.5, 'rgba(8,5,3,.5)'], [1, 'rgba(8,5,3,.42)']]);
      g.fillRect(cx - 100, SPRING - 100, 200, 400);
      g.fillStyle = 'rgba(4,3,2,.45)';
      g.beginPath();
      archHole(g, cx);
      archHole(g, cx, 0, 13, 11);
      g.fill('evenodd');
      g.fillStyle = 'rgba(150,104,72,.4)';
      g.beginPath();
      archHole(g, cx);
      archHole(g, cx, 0, -6, 0);
      g.fill('evenodd');
      g.restore();
      for (let a = 0; a < 15; a++) {
        const a0 = Math.PI + (a / 15) * Math.PI;
        const a1 = Math.PI + ((a + 0.88) / 15) * Math.PI;
        const r1 = a === 7 ? 110 : 104;
        const c = blend(COPE.mid, BR[1], 0.38 + h2(a, k) * 0.24);
        const P = (t, rr) => [cx + Math.cos(t) * rr, SPRING + Math.sin(t) * rr];
        fillPts(g, rgb(c), [P(a0, 88), P(a1, 88), P(a1, r1), P(a0, r1)]);
        // Lit on its outer face where the stone looks up and left, dark on its lower joint.
        seg(g, `rgba(255,236,206,${(0.12 + 0.3 * clamp01(-Math.sin((a0 + a1) / 2) * 0.6 - Math.cos((a0 + a1) / 2) * 0.5)).toFixed(2)})`, 1.2, [P(a0 + 0.01, r1 - 0.6), P(a1 - 0.01, r1 - 0.6)]);
        seg(g, 'rgba(14,9,6,.55)', 1, [P(a1, 88), P(a1, r1)]);
      }
      if (k % 2 === 1) {
        const wy = 64;
        boss(g, cx, wy, 40, ['#120c08', rgb(blend(COPE.mid, BR[1], 0.4)), 'rgba(255,236,206,.45)']);
        ell(g, '#0c0a0a', cx + 2, wy + 2, 32, 32);
        g.fillStyle = vgrad(g, wy - 28, wy + 28, [[0, '#a8bed2'], [0.5, '#6c86a2'], [1, '#3e5470']]);
        g.beginPath();
        g.arc(cx, wy, 28, 0, TAU);
        g.fill();
        ell(g, 'rgba(230,240,250,.35)', cx - 9, wy - 10, 9, 6);
        for (const [a, b] of [[[cx - 28, wy], [cx + 28, wy]], [[cx, wy - 28], [cx, wy + 28]], [[cx - 20, wy - 20], [cx + 20, wy + 20]], [[cx + 20, wy - 20], [cx - 20, wy + 20]]]) {
          seg(g, '#0e0c0c', 3, [a, b]);
          seg(g, 'rgba(200,214,226,.25)', 0.8, [[a[0] - 0.8, a[1] - 0.8], [b[0] - 0.8, b[1] - 0.8]]);
        }
        boss(g, cx, wy, 5, ['#0e0c0c', '#2a2826', '#6a6866']);
        // The wet run down the brick under the sill.
        g.fillStyle = vgrad(g, wy + 40, wy + 260, [[0, 'rgba(12,16,14,.4)'], [1, 'rgba(12,16,14,0)']]);
        g.fillRect(cx - 18, wy + 40, 36, 220);
      }
    });
    // The piers: proud of the wall, a lit left edge, the right side in shade and their shadow on the wall; a stone impost the arches spring
    // from, a plinth at the foot with its top worn round.
    for (const px of PIERS) {
      g.fillStyle = hgrad(g, px + 22, px + 52, [[0, 'rgba(4,3,2,.45)'], [1, 'rgba(4,3,2,0)']]);
      g.fillRect(px + 22, by, 30, 470 - by);
      g.save();
      g.beginPath();
      g.rect(px - 22, by, 44, 470 - by);
      g.clip();
      brickWall(g, px - 24, px + 24, by, 470, 4243 + px, { bw: 22, bh: 11 });
      g.fillStyle = hgrad(g, px - 22, px + 22, [[0, 'rgba(255,226,186,.2)'], [0.12, 'rgba(255,226,186,.08)'], [0.7, 'rgba(0,0,0,.06)'], [1, 'rgba(0,0,0,.42)']]);
      g.fillRect(px - 22, by, 44, 470 - by);
      g.restore();
      for (const [y0, y1, w] of [[SPRING - 9, SPRING + 5, 27], [400, 470, 27]]) {
        const st = blend(COPE.dark, BR[1], 0.45);
        g.fillStyle = vgrad(g, y0, y1, [[0, rgb(blend(st, COPE.mid, 0.55))], [0.12, rgb(st)], [1, rgb(blend(st, [20, 14, 10], 0.5))]]);
        g.beginPath();
        g.moveTo(px - w, y1);
        g.lineTo(px - w, y0 + 4);
        g.quadraticCurveTo(px - w, y0, px - w + 4, y0);
        g.lineTo(px + w - 4, y0);
        g.quadraticCurveTo(px + w, y0, px + w, y0 + 4);
        g.lineTo(px + w, y1);
        g.fill();
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(px + w - 8, y0 + 3, 8, y1 - y0 - 3);
        g.fillStyle = vgrad(g, y1, y1 + 10, [[0, 'rgba(4,3,2,.4)'], [1, 'rgba(4,3,2,0)']]);
        if (y1 < 300) g.fillRect(px - w + 2, y1, 2 * w - 4, 10);
      }
    }
    // The engines' and the decks' shadows on the wall (the bulbs and the windows are up and to the left).
    castShadow(g, [6740, 120, 360, 330], (s) => engine(s, 6900, 420, 0), 14, 12, 7, 0.55);
    castShadow(g, [7220, 120, 360, 330], (s) => engine(s, 7380, 420, 1), 14, 12, 7, 0.55);
    for (const dk of DECKS) castShadow(g, [dk.x0 - 40, CATCH.galleryY - 50, dk.x1 - dk.x0 + 80, HALL.y - CATCH.galleryY + 60], (s) => deckShape(s, dk), 10, 9, 4, 0.5);
    // The steam mains: one up out of each engine's cylinder, behind the beam, bending into the wall, flanged, rust run down from each flange.
    for (const [px, dir] of [[6808, 1], [7472, -1], [7110, 1]]) {
      const top = px === 7110 ? 60 : 290;
      pipe(g, 22, (c) => {
        c.moveTo(px, top);
        c.lineTo(px, px === 7110 ? 100 : 96);
        c.quadraticCurveTo(px, 56, px + dir * 40, 54);
        c.quadraticCurveTo(px + dir * 110, 60, px + dir * 168, 50);
        c.quadraticCurveTo(px + dir * 196, 46, px + dir * 196, 8);
      });
      for (const [fx, fy, vert] of [...(px === 7110 ? [] : [[px, 180, 1]]), [px + dir * 44, 54, 0], [px + dir * 140, 55, 0]]) {
        g.fillStyle = vert ? roundX(g, fx - 16, fx + 16) : roundY(g, fy - 16, fy + 16);
        if (vert) g.fillRect(fx - 16, fy - 4, 32, 8);
        else g.fillRect(fx - 4, fy - 16, 8, 32);
        g.fillStyle = vgrad(g, fy + 12, fy + 90, [[0, 'rgba(130,66,30,.5)'], [1, 'rgba(130,66,30,0)']]);
        g.fillRect(fx - 3, fy + 12, 5, 78);
      }
    }
    engine(g, 6900, 420, 0);
    engine(g, 7380, 420, 1);
    // The iron door's arch of brick, built proud of the wall.
    for (let a = 0; a < 9; a++) {
      const a0 = Math.PI + (a / 9) * Math.PI;
      const a1 = Math.PI + ((a + 0.86) / 9) * Math.PI;
      const [dx, dy] = [HALL.door, HALL.y - 86];
      fillPts(g, rgb(blend(COPE.mid, BR[1], 0.35 + h2(a, 33) * 0.2)), [[dx + Math.cos(a0) * 40, dy + Math.sin(a0) * 40], [dx + Math.cos(a1) * 40, dy + Math.sin(a1) * 40], [dx + Math.cos(a1) * 58, dy + Math.sin(a1) * 58], [dx + Math.cos(a0) * 58, dy + Math.sin(a0) * 58]]);
      seg(g, 'rgba(255,236,206,.25)', 1, [[dx + Math.cos(a0) * 57.4, dy + Math.sin(a0) * 57.4], [dx + Math.cos(a1) * 57.4, dy + Math.sin(a1) * 57.4]]);
    }
    for (let y = HALL.y - 86, n = 0; y < HALL.y; y += 17, n++) {
      for (const d of [-1, 1]) {
        const w = n % 2 ? 14 : 20;
        const x0 = d < 0 ? HALL.door - (n % 2 ? 54 : 60) : HALL.door + 40;
        g.fillStyle = rgb(blend(COPE.mid, BR[1], 0.4 + h2(n, d + 7) * 0.2));
        g.fillRect(x0, y + 1, w, 15);
        g.fillStyle = 'rgba(255,236,206,.2)';
        g.fillRect(x0, y + 1, w, 1.2);
      }
    }
    g.fillStyle = vgrad(g, by, by + bh, [[0, 'rgba(10,8,8,.82)'], [0.35, 'rgba(16,13,12,.4)'], [0.75, 'rgba(24,18,13,.14)'], [1, 'rgba(10,7,5,.6)']]);
    g.fillRect(bx, by, bw, bh);
    g.restore();
    soften(g, 0.5);
  }, sharp(1));

// The engines' platforms (Nov 29; Nov 29 later, Adrian: catwalks without rails, floating): a checker-plate deck with its top seen, on a
// channel with its lit lip, on square legs standing on bolted plates, cross braced, knee braced, bracketed off the engine's column; a
// toe board and a rail the whole length of its back, a post at each end; the ladder up its end with grab hoops over the top. The lever
// that lets the cage go and the cleat its rope is tied off on are on the crewman's.
const DECK_TD = 7;
function deckShape(g, { x0, x1, col }) {
  const y = CATCH.galleryY;
  const foot = HALL.y + 10;
  const legs = [x0 + 12, x0 + 96, x1 - 12];
  const bar = (ax, ay, bx2, by2, w) => {
    seg(g, IRON[0], w + 2, [[ax, ay], [bx2, by2]]);
    seg(g, IRON[2], w, [[ax, ay], [bx2, by2]]);
    seg(g, 'rgba(255,226,186,.22)', 0.8, [[ax, ay - w * 0.4], [bx2, by2 - w * 0.4]]);
  };
  // The cross braces in the first bay, behind its legs.
  bar(legs[0], y + 18, legs[1], HALL.y - 36, 2.6);
  bar(legs[1], y + 18, legs[0], HALL.y - 36, 2.6);
  bar(legs[0], HALL.y - 36, legs[1], HALL.y - 36, 2.6);
  bar(legs[1], y + 18, legs[2], y + 18, 2.4);
  for (const lx of legs) {
    g.fillStyle = hgrad(g, lx - 5, lx + 5, [[0, IRON[0]], [0.2, IRON[4]], [0.45, IRON[3]], [0.8, IRON[1]], [1, IRON[0]]]);
    g.fillRect(lx - 5, y + 9, 10, foot - y - 9);
    for (let yy = y + 22; yy < foot - 8; yy += 28) boss(g, lx, yy, 1.6, ['#0a0807', IRON[2], IRON[4]]);
    fillPts(g, IRON[0], [[lx - 12, HALL.y + 2], [lx - 10, HALL.y - 6], [lx + 10, HALL.y - 6], [lx + 12, HALL.y + 2]]);
    seg(g, 'rgba(255,226,186,.3)', 1, [[lx - 9.6, HALL.y - 5.5], [lx + 9.6, HALL.y - 5.5]]);
    for (const dd of [-6, 6]) boss(g, lx + dd, HALL.y - 2, 1.6, ['#0a0807', IRON[2], IRON[4]]);
    for (const dd of [-1, 1]) if (lx + dd * 26 > x0 && lx + dd * 26 < x1) bar(lx, y + 42, lx + dd * 24, y + 11, 2.4);
  }
  for (const dd of [-1, 1]) bar(col + dd * 15, y + 38, col + dd * 36, y + 11, 3);
  g.fillStyle = roundX(g, col - 17, col + 17);
  g.fillRect(col - 17, y + 30, 34, 9);
  // The deck: checker plate seen from above (its back edge DECK_TD up), the lit nosing, the channel under it.
  g.fillStyle = vgrad(g, y - DECK_TD, y, [[0, '#26231f'], [1, '#56504a']]);
  g.fillRect(x0, y - DECK_TD, x1 - x0, DECK_TD);
  for (let row = 0; row < 2; row++) {
    for (let x = x0 + 3 + row * 3; x < x1 - 2; x += 6) {
      const yy = y - DECK_TD + 2 + row * 3;
      seg(g, `rgba(150,140,126,${0.25 + row * 0.15})`, 0.9, [[x, yy + 1.2], [x + 2, yy]]);
    }
  }
  g.fillStyle = 'rgba(255,232,200,.5)';
  g.fillRect(x0, y - 1, x1 - x0, 1.4);
  g.fillStyle = vgrad(g, y, y + 11, [[0, IRON[3]], [0.2, IRON[2]], [0.75, IRON[1]], [1, IRON[0]]]);
  g.fillRect(x0, y, x1 - x0, 11);
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x0, y + 11, x1 - x0, 2);
  for (let x = x0 + 8; x < x1; x += 16) boss(g, x, y + 5.5, 1.5, ['#0a0807', IRON[2], IRON[4]]);
  // The bracket into the pier at its left end.
  fillPts(g, IRON[1], [[x0 - 6, y + 11], [x0 + 2, y + 11], [x0 - 6, y + 40]]);
  // The rail along its back: a toe board, posts with a post at each end, a top and a middle rail, round, lit along their tops.
  const back = y - DECK_TD;
  g.fillStyle = vgrad(g, back - 7, back, [[0, IRON[3]], [0.3, IRON[2]], [1, IRON[1]]]);
  g.fillRect(x0 + 1, back - 7, x1 - x0 - 2, 7);
  const n = Math.max(2, Math.round((x1 - x0 - 4) / 40));
  for (let i = 0; i <= n; i++) {
    const x = x0 + 2 + ((x1 - x0 - 4) * i) / n;
    seg(g, IRON[0], 3.2, [[x, back], [x, back - 34]]);
    seg(g, 'rgba(255,226,186,.3)', 0.8, [[x - 0.8, back - 1], [x - 0.8, back - 33]]);
    boss(g, x, back - 34, 2.2, ['#0a0807', IRON[2], IRON[4]]);
  }
  for (const [h, w] of [[34, 2.6], [18, 2]]) {
    seg(g, IRON[0], w + 0.8, [[x0 + 2, back - h], [x1 - 2, back - h]]);
    seg(g, IRON[2], w * 0.6, [[x0 + 2, back - h], [x1 - 2, back - h]]);
    seg(g, 'rgba(255,226,186,.35)', 0.7, [[x0 + 2, back - h - w * 0.35], [x1 - 2, back - h - w * 0.35]]);
  }
  // The ladder up its end, against the pier: stringers from the floor, rungs, the stringers bent over into grab hoops onto the deck.
  const lx = x0 - 22;
  for (let ry = HALL.y - 12; ry > y - 2; ry -= 15) {
    seg(g, IRON[0], 3, [[lx - 9, ry + 1], [lx + 9, ry + 1]]);
    seg(g, IRON[3], 1.8, [[lx - 9, ry], [lx + 9, ry]]);
  }
  for (const dd of [-9, 9]) {
    g.lineCap = 'round';
    for (const [w, col] of [[4, IRON[0]], [2.2, IRON[2]], [0.8, 'rgba(255,226,186,.35)']]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(lx + dd - (w < 1 ? 0.8 : 0), foot);
      g.lineTo(lx + dd - (w < 1 ? 0.8 : 0), y - 18);
      g.quadraticCurveTo(lx + dd, y - 34, lx + dd + 14, y - 30);
      g.lineTo(lx + dd + 18, y - DECK_TD);
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  for (const ry of [y + 30, HALL.y - 60]) seg(g, IRON[1], 2, [[lx + 9, ry], [x0 - 2, ry]]);
}
const deckArt = (i) => {
  const dk = DECKS[i];
  return baked(`hu-deck${i}`, [dk.x0 - 60, CATCH.galleryY - 70, dk.x1 - dk.x0 + 120, HALL.y + 20 - CATCH.galleryY + 70], (g) => {
    deckShape(g, dk);
    if (dk.cleat) {
      g.fillStyle = roundY(g, CLEAT.y - 2.5, CLEAT.y + 2.5);
      g.fillRect(CLEAT.x - 8, CLEAT.y - 2.5, 16, 5);
      boss(g, CLEAT.x, CLEAT.y, 3, ['#0a0807', IRON[2], IRON[4]]);
    }
  }, sharp(1));
};
// ---------- The ambush's crates (Nov 29, later): plank crates, their tops and sides seen, stacked where a man can crouch behind ----------
const CRW = 40;
const CRH = 34;
const CRX = 8;
const CRY = -6;
function crate(g, x, y, k) {
  const L = x - CRW / 2;
  const R = x + CRW / 2;
  const top = y - CRH;
  const wood = ['#2e1d10', '#5e3f24', '#7a5432', '#94693e'];
  // The side, its boards carried round the corner, in shade; the top, lit.
  fillPts(g, wood[0], [[R, y], [R + CRX, y + CRY], [R + CRX, top + CRY], [R, top]]);
  for (let b = 1; b < 3; b++) seg(g, 'rgba(0,0,0,.45)', 0.8, [[R, y - (CRH * b) / 3], [R + CRX, y - (CRH * b) / 3 + CRY]]);
  fillPts(g, wood[3], [[L, top], [R, top], [R + CRX, top + CRY], [L + CRX, top + CRY]]);
  for (let b = 1; b < 4; b++) seg(g, 'rgba(60,36,18,.6)', 0.8, [[L + (CRW * b) / 4, top], [L + (CRW * b) / 4 + CRX, top + CRY]]);
  // The face: three boards, a frame round it, the brace across.
  g.fillStyle = wood[0];
  g.fillRect(L - 0.8, top - 0.8, CRW + 1.6, CRH + 1.6);
  for (let b = 0; b < 3; b++) {
    g.fillStyle = wood[1 + ((b + k) % 2)];
    g.fillRect(L + 1, top + 1 + (b * (CRH - 2)) / 3, CRW - 2, (CRH - 2) / 3 - 0.8);
  }
  for (const [ax, ay, bx, by] of [[L + 2, top + 2, R - 2, top + 2], [L + 2, y - 3, R - 2, y - 3], [L + 3, top + 2, L + 3, y - 2], [R - 3, top + 2, R - 3, y - 2], [L + 4, y - 4, R - 4, top + 4]]) {
    seg(g, wood[0], 5, [[ax, ay], [bx, by]]);
    seg(g, wood[3], 3, [[ax, ay], [bx, by]]);
  }
  for (const [nx, ny] of [[L + 3, top + 3], [R - 3, top + 3], [L + 3, y - 3], [R - 3, y - 3]]) ell(g, '#1a120a', nx, ny, 0.9, 0.9);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(L, y - 4, CRW, 4);
}
const crateArt = (i) => {
  const c = CRATES[i];
  return baked(`hu-crates${i}`, [c.x - CRW * 1.6 - 4, c.y - CRH * c.n - 14, CRW * 3.2 + 20, CRH * c.n + 20], (g) => {
    if (c.by) crate(g, c.x + c.by * (CRW + 2), c.y, i + 1);
    for (let k = 0; k < c.n; k++) crate(g, c.x + (k % 2 ? 3 : 0), c.y - k * CRH, i + k);
  }, sharp(1));
};
// The crates on the floor (on the play line) or on a platform (its plane).
export function drawCrates(g, vx) {
  CRATES.forEach((c, i) => {
    if (c.y === HALL.y) put(g, crateArt(i));
    else onPlane(g, vx, DZ + 16, () => put(g, crateArt(i)));
  });
}
// The door, open by u: an iron frame, the leaf swinging (narrowing) over a lit stair.
function drawDoor(g, vx) {
  onPlane(g, vx, DZ + 6, () => {
    const x = HALL.door;
    const y = HALL.y;
    const u = FILM.door;
    fillPts(g, IRON[1], [[x - 36, y], [x - 36, y - 92], [x - 24, y - 104], [x + 24, y - 104], [x + 36, y - 92], [x + 36, y]]);
    fillPts(g, IRON[3], [[x - 32, y], [x - 32, y - 90], [x - 22, y - 100], [x + 22, y - 100], [x + 32, y - 90], [x + 32, y]]);
    g.fillStyle = '#0a0706';
    g.fillRect(x - 27, y - 94, 54, 94);
    if (u > 0) {
      g.fillStyle = vgrad(g, y - 94, y, [[0, '#7a4a1e'], [0.55, '#e0a050'], [1, '#8a5626']]);
      g.globalAlpha = Math.min(1, u * 1.4);
      g.fillRect(x - 27, y - 94, 54, 94);
      for (let k = 0; k < 5; k++) {
        g.fillStyle = `rgba(30,16,6,${(0.6 - k * 0.09).toFixed(2)})`;
        g.fillRect(x - 27 + k * 4, y - 12 - k * 13, 54 - k * 8, 5);
      }
      g.globalAlpha = 1;
    }
    const w = 54 * (1 - 0.82 * ease(u));
    g.fillStyle = hgrad(g, x - 27, x - 27 + w, [[0, '#2b231c'], [0.5, '#4a3b2e'], [1, '#1e1813']]);
    g.fillRect(x - 27, y - 94, w, 94);
    for (const py of [-82, -46, -12]) {
      g.fillStyle = IRON[2];
      g.fillRect(x - 27, y + py - 3, w, 6);
      for (let k = 0.15; k < 1; k += 0.25) ell(g, IRON[4], x - 27 + w * k, y + py, 1.4, 1.4);
    }
    ell(g, BRASS[2], x - 27 + w * 0.82, y - 50, 3.4, 3.4);
    // The stain under the hinges, a drip.
    g.fillStyle = 'rgba(120,60,28,.4)';
    g.fillRect(x - 26, y - 44, 3, 30);
  });
}
// The dead end: the hall's end wall, seen from inside, coming forward to the walk.
const endArt = () =>
  baked('hu-end', [HALL.x1 - 8, -440, 210, 940], (g) => {
    const x = HALL.x1;
    g.save();
    g.beginPath();
    g.moveTo(x + 6, -440);
    for (let y = -440; y <= 500; y += 10) g.lineTo(x + (vn(y / 11, 61) - 0.5) * 5, y);
    g.lineTo(x + 200, 500);
    g.lineTo(x + 200, -440);
    g.closePath();
    g.clip();
    brickWall(g, x - 8, x + 202, -440, 500, 913, { bw: 24, bh: 10, render: 0 });
    for (let y = -440, n = 0; y < 500; y += 21, n++) {
      const w = n % 2 ? 18 : 30;
      g.fillStyle = rgb(blend(blend(COPE.dark, BR[1], 0.32 + h2(n, 88) * 0.25), BR[0], 0.45));
      g.fillRect(x - 4, y + 1, w + 4, 19);
      g.fillStyle = 'rgba(255,232,200,.07)';
      g.fillRect(x - 4, y + 1, w + 4, 1.6);
    }
    g.fillStyle = hgrad(g, x, x + 190, [[0, 'rgba(20,12,8,.25)'], [0.35, 'rgba(14,9,6,.7)'], [1, 'rgba(3,2,2,1)']]);
    g.fillRect(x - 8, -440, 210, 940);
    wetBand(g, x - 8, x + 202, 500);
    g.restore();
  }, sharp(0.9));

// The cage: an iron one, deep enough to read as a box (its back bars, its floor and roof plates), a ring on top, a brass padlock.
export const CAGE_W = 82;
export const CAGE_H = 90;
// Nov 29, later (Adrian: "the cage looks unfinished, the side has gaps, it should be closed and look like grill metal, like a real cage"):
// a box of welded grille on every face, close bars both ways, an angle-iron frame round each face, the side and the top seen in depth.
// The back pass is behind you (its back, floor, right side and top); the front pass over you (its front face, frame, ring, padlock).
const CDX = 13;
const CDY = -10;
// The top of its ring, from its foot's middle (the rope ties on here).
export const RING_TOP = [CDX / 2, -CAGE_H + CDY - 13];
export const cageSprite = (front) =>
  sprite(`hu-cage2${front}`, [-CAGE_W / 2 - 10, -CAGE_H + CDY - 26, CAGE_W + CDX + 22, CAGE_H - CDY + 34], (g) => {
    const w = CAGE_W;
    const h = CAGE_H;
    const L = -w / 2;
    const R = w / 2;
    // One grille bar: ink under, iron over, a lit edge on the near ones.
    const bar = (a, b, k = 1, lit = false) => {
      seg(g, IRON[0], 3.4 * k, [a, b]);
      seg(g, k < 1 ? IRON[2] : IRON[3], 1.7 * k, [a, b]);
      if (lit) seg(g, 'rgba(255,236,200,.4)', 0.6, [[a[0] - 0.6, a[1]], [b[0] - 0.6, b[1]]]);
    };
    // An angle-iron edge of the frame.
    const angle = (a, b, k = 1) => {
      seg(g, IRON[0], 5.6 * k, [a, b]);
      seg(g, IRON[2], 3.2 * k, [a, b]);
      seg(g, 'rgba(255,236,200,.28)', 0.8, [[a[0], a[1] - 1], [b[0], b[1] - 1]]);
    };
    const VX = 8;
    const HY = 15;
    if (!front) {
      // The floor plate, seen from above.
      fillPts(g, IRON[0], [[L - 2, 1], [R + 2, 1], [R + CDX + 2, CDY], [L + CDX - 2, CDY]]);
      fillPts(g, IRON[2], [[L, -1], [R, -1], [R + CDX, CDY + 1], [L + CDX, CDY + 1]]);
      for (let x = L + 6; x < R; x += 9) seg(g, 'rgba(0,0,0,.45)', 0.8, [[x, -1], [x + CDX, CDY + 1]]);
      // The back face's grille, dimmer.
      for (let x = L + CDX; x <= R + CDX + 0.1; x += VX) bar([x, CDY], [x, -h + CDY], 0.75);
      for (let y = CDY - HY; y > -h + CDY; y -= HY) bar([L + CDX, y], [R + CDX, y], 0.75);
      // The right side face: bars across its depth and along it, closed.
      for (let k = 1; k < 3; k++) bar([R + (CDX * k) / 3, (CDY * k) / 3], [R + (CDX * k) / 3, -h + (CDY * k) / 3], 0.85);
      for (let y = -HY; y > -h; y -= HY) bar([R, y], [R + CDX, y + CDY], 0.85);
      // The left side face shows only its edge (we see the cage from its left); its rail along the top and foot.
      angle([L, 0], [L + CDX, CDY], 0.8);
      angle([R + CDX, CDY], [R + CDX, -h + CDY], 0.85);
      angle([L + CDX, CDY], [L + CDX, -h + CDY], 0.75);
      // The top: a grille seen from below its rim, closed both ways.
      fillPts(g, 'rgba(10,9,8,.35)', [[L, -h], [R, -h], [R + CDX, -h + CDY], [L + CDX, -h + CDY]]);
      for (let x = L + VX; x < R; x += VX) bar([x, -h], [x + CDX, -h + CDY], 0.8);
      for (let k = 1; k < 3; k++) bar([L + (CDX * k) / 3, -h + (CDY * k) / 3], [R + (CDX * k) / 3, -h + (CDY * k) / 3], 0.8);
      angle([L + CDX, -h + CDY], [R + CDX, -h + CDY], 0.85);
      angle([R, -h], [R + CDX, -h + CDY]);
      angle([R, 0], [R + CDX, CDY]);
      return;
    }
    // The front face: close vertical bars, horizontal bars every HY, welded where they cross.
    for (let x = L + VX; x < R - 0.1; x += VX) bar([x, -2], [x, -h + 2], 1, true);
    for (let y = -HY; y > -h; y -= HY) bar([L, y], [R, y]);
    for (let x = L + VX; x < R - 0.1; x += VX) for (let y = -HY; y > -h; y -= HY) ell(g, IRON[3], x, y, 1.3, 1.3);
    // Its frame: angle iron round the face, plates top and foot.
    for (const [y, t] of [[-h, 7], [-4, 6]]) {
      g.fillStyle = IRON[0];
      g.fillRect(L - 4, y - 2, w + 8, t + 1);
      g.fillStyle = vgrad(g, y - 1, y + t - 2, [[0, IRON[4]], [0.3, IRON[2]], [1, IRON[1]]]);
      g.fillRect(L - 3, y - 1, w + 6, t - 2);
      for (let x = L; x <= R + 0.1; x += w / 6) ell(g, IRON[4], x, y + t / 2 - 1.4, 1.3, 1.3);
    }
    angle([L, 0], [L, -h]);
    angle([R, 0], [R, -h]);
    // Rust run from the joints.
    g.fillStyle = 'rgba(150,78,34,.5)';
    for (let i = 0; i < 9; i++) g.fillRect(L + 4 + h2(i, 31) * (w - 8), -h + 6 + h2(i, 32) * (h - 20), 1.6, 5 + h2(i, 33) * 12);
    // The ring on top, on a strap to each corner of the top.
    for (const s of [-1, 1]) seg(g, IRON[0], 2.6, [[s * 24 + CDX / 2, -h + CDY / 2], [CDX / 2, RING_TOP[1] + 8]]);
    g.strokeStyle = IRON[0];
    g.lineWidth = 6;
    g.beginPath();
    g.arc(CDX / 2, RING_TOP[1] + 8, 7.5, 0, TAU);
    g.stroke();
    g.strokeStyle = IRON[3];
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(CDX / 2, RING_TOP[1] + 8, 7.5, 0, TAU);
    g.stroke();
    // The padlock on the door's hasp.
    g.fillStyle = IRON[0];
    g.fillRect(R - 12, -h * 0.52 - 1, 16, 16);
    g.fillStyle = vgrad(g, -h * 0.52, -h * 0.52 + 13, [[0, BRASS[3]], [1, BRASS[1]]]);
    g.fillRect(R - 10.5, -h * 0.52 + 0.5, 13, 13);
    ell(g, IRON[0], R - 4, -h * 0.52 + 6, 1.8, 1.8);
  });
// ---------- The cage's rig (Nov 29, Adrian: "hide it, don't show it in the middle ... it swings slantedly from the top right, the rope
// cuts, it falls"): a rope from a block hung in the hall's crown, the cage hauled up and back on it into the vault's dark at the top
// right, out of sight from the floor; the rope's other end goes down over the block to the cleat on the crewman's rail ----------
// The block is up in a shaft over the crown (the rope comes down out of the vault), so the hauled-up cage is out of every view.
export const PIVOT = { x: 7200, y: -150 };
export const ROPE = 381;
// The rope's angle from straight down while the cage is hauled up (right is positive).
export const PARKED = 1.54;
export const CLEAT = { x: CATCH.lever + 26, y: CATCH.galleryY - 28 };
// The cage on the rope at angle th: the rope's end (the top of the cage's ring), its foot's middle, its turn (it hangs along the rope).
export function hangAt(th) {
  const ax = PIVOT.x + Math.sin(th) * ROPE;
  const ay = PIVOT.y + Math.cos(th) * ROPE;
  const [rx, ry] = RING_TOP;
  return { ax, ay, x: ax - rx * Math.cos(th) - ry * Math.sin(th), y: ay + rx * Math.sin(th) - ry * Math.cos(th), rot: -th };
}
// A hemp rope from a to b, sagging by `sag`: dark under, tan over, its lay in short slants.
export function rope(g, ax, ay, bx, by, sag = 0) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2 + sag;
  for (const [w, col] of [[3.6, '#1a120a'], [2, '#8a6c44']]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo(mx, my, bx, by);
    g.stroke();
  }
  const n = Math.floor(Math.hypot(bx - ax, by - ay) / 6);
  g.strokeStyle = 'rgba(30,20,10,.6)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const x = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * mx + u * u * bx;
    const y = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * my + u * u * by;
    g.moveTo(x - 1, y - 1);
    g.lineTo(x + 1, y + 1);
  }
  g.stroke();
}
// The block it runs over, on its hook in the crown.
export function block(g) {
  const { x, y } = PIVOT;
  seg(g, IRON[0], 4, [[x, y - 60], [x, y - 14]]);
  fillPts(g, IRON[0], [[x - 9, y - 16], [x + 9, y - 16], [x + 10, y + 6], [x - 10, y + 6]]);
  ell(g, IRON[2], x, y - 4, 7.5, 7.5);
  ell(g, IRON[0], x, y - 4, 2, 2);
  seg(g, 'rgba(255,226,186,.3)', 1, [[x - 8, y - 15], [x + 8, y - 15]]);
}
// The cage, turned about its foot.
export function drawCage(g, c, front) {
  g.save();
  g.translate(c.x, c.y);
  if (c.rot) g.rotate(c.rot);
  stamp(g, cageSprite(front), 0, 0);
  g.restore();
}
// The lever on the gallery, thrown by u.
export function lever(g, u) {
  const x = CATCH.lever;
  const y = CATCH.galleryY;
  g.fillStyle = IRON[1];
  g.fillRect(x - 9, y - 9, 18, 9);
  const a = mix(-2.1, -0.9, u);
  seg(g, IRON[0], 5, [[x, y - 6], [x + Math.cos(a) * 28, y - 6 + Math.sin(a) * 28]]);
  seg(g, IRON[3], 2.4, [[x, y - 6], [x + Math.cos(a) * 28, y - 6 + Math.sin(a) * 28]]);
  ell(g, '#9a2a1e', x + Math.cos(a) * 29, y - 6 + Math.sin(a) * 29, 4.4, 4.4);
}

function drawHall(g, vx, l, right, camp, now) {
  if (right < HALL.x0 - 120 || l > HALL.x1 + 400) return;
  onPlane(g, vx, DZ + 18, () => {
    put(g, hallArt());
    HALL_LAMPS.forEach((x, i) => stamp(g, bulb(+(FILM.lit[i] > 0.2)), x, LAMP_Y));
  });
  onPlane(g, vx, DZ + 16, () => {
    put(g, deckArt(0));
    put(g, deckArt(1));
    if (!FILM.cageGone) lever(g, 0);
  });
  drawDoor(g, vx);
  block(g);
  // The crates the ambush waits behind (the film draws them itself, over the men it hides).
  if (!FILM.cageGone) drawCrates(g, vx);
  if (!FILM.cageGone && (camp?.ph ?? 'walk') === 'walk') {
    // Hauled up into the dark, a creak you'd miss; the rope down to the cleat.
    const c = hangAt(PARKED + Math.sin(now / 1700) * 0.004);
    rope(g, PIVOT.x, PIVOT.y, c.ax, c.ay, 6);
    rope(g, PIVOT.x, PIVOT.y, CLEAT.x, CLEAT.y, 10);
    drawCage(g, c, 0);
    drawCage(g, c, 1);
  }
  onPlane(g, vx, -DZ - 2, () => put(g, endArt()));
}

// ---------- The Fishery, as his fight left it ----------
const FISH_BOX = [-560, -420, 1620, 1200];
const FISH_VIEW = { l: 0, t: 0, w: 960, h: 540 };
// One frame for the Fishery's light whatever the camera does: its map is blurred once and kept (a moving one rebuilt it every frame).
const FISH_EYE = { l: -320, t: -300, w: 1480, h: 940 };
function fishPicture() {
  const [x, y, w, h] = FISH_BOX;
  return baked('hu-fish', FISH_BOX, (g) => Fish.bakeFishery(g, FISH_VIEW, x, y, w, h), sharp(1));
}
// The seam (Nov 29, Adrian: "remove this wall and just fade"): the wall with the arch and the tunnel's dark band are gone. The Fishery's
// picture and the drains' cross over F0 to F1, round FISH_SEAM: the drains are drawn under it, the Fishery's laid over them fading
// out, its light map fading to nothing there and the drains' fading in (the white flooring of his ledge runs on into the drains' walk).
// It starts where the drains' first walk does, so his ledge is whole up to it and only what's behind them crossfades.
const F0 = 945;
const F1 = 1110;
// Where his near ring starts fading (out by F0).
const ARCH_OUT = 790;
const RAMPS = [];
// 64 x 1: alpha up from left to right (k 1) or down (k 0), eased at both ends so the fade has no edge.
const ramp = (k) =>
  (RAMPS[k] ??= (() => {
    const c = canvas(64, 1);
    const x = c.getContext('2d');
    for (let i = 0; i < 64; i++) {
      const u = i / 63;
      const e = u * u * (3 - 2 * u);
      x.fillStyle = `rgba(255,255,255,${(k ? e : 1 - e).toFixed(3)})`;
      x.fillRect(i, 0, 1, 1);
    }
    return c;
  })());
let STRIP = null;
// What `paint` draws between F0 and F1 only, faded across them: `up` 1 fading in to the right, 0 fading out. Drawn in a strip of its own,
// as wide as the fade (source-over drawing only: a multiply can't be faded this way).
function faded(g, seen, up, paint, f0 = F0, f1 = F1) {
  const T = g.getTransform();
  const X0 = T.a * f0 + T.e;
  const X1 = T.a * f1 + T.e;
  const xa = Math.max(0, Math.floor(X0));
  const xb = Math.min(g.canvas.width, Math.ceil(X1));
  const ya = 0;
  const yb = g.canvas.height;
  if (xb <= xa) return;
  if (!STRIP || STRIP.width < xb - xa || STRIP.height < yb) STRIP = canvas(Math.max(STRIP?.width ?? 0, xb - xa), Math.max(STRIP?.height ?? 0, yb));
  const s = STRIP.getContext('2d');
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-over';
  s.globalAlpha = 1;
  s.clearRect(0, 0, xb - xa, yb - ya);
  s.setTransform(T.a, T.b, T.c, T.d, T.e - xa, T.f - ya);
  s.save();
  s.beginPath();
  s.rect(f0, seen.t - 80, f1 - f0, seen.h + 160);
  s.clip();
  paint(s);
  s.restore();
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'destination-in';
  s.drawImage(ramp(up), X0 - xa, 0, X1 - X0, yb - ya);
  s.globalCompositeOperation = 'source-over';
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(STRIP, 0, 0, xb - xa, yb - ya, xa, ya, xb - xa, yb - ya);
  g.restore();
}
// Draw `paint` left of F0 as it is, and faded out across the seam.
export function upToSeam(g, seen, paint) {
  if (seen.l >= F1) return;
  g.save();
  g.beginPath();
  g.rect(seen.l - 40, seen.t - 80, F0 - seen.l + 40, seen.h + 160);
  g.clip();
  paint(g);
  g.restore();
  if (seen.l + seen.w > F0) faded(g, seen, 0, paint);
}

// ---------- What the page calls ----------
const sky = () =>
  sprite('hu-sky', [0, 0, 4, 540], (g) => {
    g.fillStyle = vgrad(g, 0, 540, [[0, '#0c0806'], [0.55, '#17110c'], [1, '#211811']]);
    g.fillRect(0, 0, 4, 540);
  });
let ahead = 0;
let prevDogs = new Map();
let curDogs = new Map();
let dogCamp = null;
// Dogs: between the last two snapshots, so they run smooth.
function drawDogs(g, camp, mixT, now) {
  if (camp !== dogCamp) {
    dogCamp = camp;
    prevDogs = curDogs;
    curDogs = new Map((camp?.hu?.d ?? []).map((d) => [d[7], d]));
  }
  for (const [id, d] of curDogs) {
    const [x, y, f, st, look, air] = d;
    const p = prevDogs.get(id) ?? d;
    const px = Math.abs(x - p[0]) < 80 ? mix(p[0], x, mixT) : x;
    const py = Math.abs(y - p[1]) < 80 ? mix(p[1], y, mixT) : y;
    if (st === 4) {
      // Swimming: only its back and head show, a wake behind it.
      g.save();
      g.beginPath();
      g.rect(px - 60, py - 80, 120, 80);
      g.clip();
      drawHound(g, px, py + 10 + Math.sin(now / 160 + id) * 1.4, f, 11, look, PACK_SIZE);
      g.restore();
      for (let k = 0; k < 3; k++) {
        g.strokeStyle = `rgba(206,226,206,${(0.5 - k * 0.14).toFixed(2)})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(px - f * k * 11, WATER_Y, 13 + k * 8, 2 + k, 0, 0, TAU);
        g.stroke();
      }
      continue;
    }
    if (!air) glow(g, '0,0,0', px, py - 1, 17, 0.5, 4);
    drawHound(g, px, py, f, air || st === 3 ? 3 : st === 1 ? 2 : st === 2 ? 9 : 0, look, PACK_SIZE);
  }
}

// Greg on the far gallery (Dec 7, Adrian: he popped in and out "like teleporting"): his growl first, then out of the pipe at the
// gallery's far end at a trot, slowing to a walk, a stop well ahead of you where he stands and looks back at you and growls again, then
// he turns and trots back into the pipe, fading in its dark mouth. He keeps ahead of you: level with you, the gallery sits at the height
// of your speech bubbles and they hid him. ms from the beat, speeds px a ms. Timings mine.
const GW = { WALK: 0.06, TROT: 0.11, END: GALLERY.pipe + 34, SLOW: GALLERY.pipe - 230, AT: GALLERY.pipe - 270, HOLD: 2200 };
GW.IN = (GW.END - GW.SLOW) / GW.TROT;
GW.STOP = GW.IN + (GW.SLOW - GW.AT) / GW.WALK;
GW.GO = GW.STOP + GW.HOLD;
GW.DONE = GW.GO + (GW.END - GW.AT) / GW.TROT;
let gregGrowl = null;
// How far into the pipe's dark mouth he is: gone at its middle, whole 60 out of it.
const outOfPipe = (x) => Math.min(1, (GW.END - x) / 60);
function gregWalk(t) {
  if (!(t >= 0 && t < GW.DONE)) return null;
  if (t < GW.IN) {
    const x = GW.END - GW.TROT * t;
    return { x, f: -1, frame: 9, a: outOfPipe(x) };
  }
  if (t < GW.STOP) return { x: GW.SLOW - GW.WALK * (t - GW.IN), f: -1, frame: 10, a: 1 };
  if (t < GW.GO) return { x: GW.AT, frame: 2, a: 1, stop: true };
  const x = GW.AT + GW.TROT * (t - GW.GO);
  return { x, f: 1, frame: 9, a: outOfPipe(x) };
}

// Behind everyone. seen: the camera's box in the world; tickMix: between the last two snapshots.
export function drawHuntBack(g, road, seen, camp, now, tickMix) {
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  Q = g.getTransform().a || 1;
  beats(camp, now);
  pieceFrame(g, l, right);
  evict(l, right);
  const drains = right > F0;
  if (drains) {
    g.save();
    g.beginPath();
    g.rect(Math.max(l - 40, F0), seen.t - 60, right - Math.max(l - 40, F0) + 40, seen.h + 120);
    g.clip();
    g.drawImage(sky(), l - 20, seen.t - 40, seen.w + 40, seen.h + 80);
    onPlane(g, vx, WZ, () => {
      const [a, b] = tiles(vx, l, right, WZ, 20);
      for (let i = Math.max(1, a); i <= Math.min(b, 13); i++) put(g, wallTile(i));
    });
    drawShadow(g, vx, now);
    // Greg on the far gallery, keeping level with you.
    if (right > GALLERY.x0 - 200 && l < GALLERY.x1 + 200) {
      onPlane(g, vx, GALLERY.z, () => {
        put(g, galleryArt());
        const t = since(64, now);
        const d = gregWalk(t);
        if (d) {
          // At the stop he faces you (the lens is on you), and growls a second time.
          const f = d.stop ? (vx >= d.x ? 1 : -1) : d.f;
          if (d.stop && t >= GW.STOP + 500 && gregGrowl !== BT[64]) (gregGrowl = BT[64]), play('growl');
          drawHound(g, d.x, GALLERY.y, f, d.frame, 0, GREG_HERE, d.a);
        }
      });
    }
    drawWater(g, l, right, now);
    for (const x of RIBS) {
      const px = vx + (x - vx) * sOf(RIB_Z);
      if (px + 200 > l && px - 200 < right)
        onPlane(g, vx, RIB_Z, () => {
          put(g, ribArt(x));
          // Rings going out from its foot, one after another (their near halves: the pier hides the rest).
          for (let r = 0; r < 2; r++) {
            const q = ((now / 2600 + r * 0.5 + x * 0.013) % 1 + 1) % 1;
            g.strokeStyle = `rgba(206,228,214,${(0.3 * (1 - q)).toFixed(3)})`;
            g.lineWidth = 1.2;
            g.beginPath();
            g.ellipse(x, WATER_Y + 1, 30 + q * 34, 2.5 + q * 3.5, 0, -0.25, Math.PI + 0.25);
            g.stroke();
          }
        });
    }
    for (const c of CULVERTS) if (c.x > l - 90 && c.x < right + 90) onPlane(g, vx, CULV_Z, () => (put(g, culvertArt(c)), trickle(g, c, now)));
    for (const b of BEATS) if (b.k === 'shark' && b.at > l - 400 && b.at < right + 400) onPlane(g, vx, LEAP.z, () => drawBreach(g, b, WATER_Y, now, vx));
    drawHall(g, vx, l, right, camp, now);
    onPlane(g, vx, -DZ - 4, () => {
      const [a, b] = tiles(vx, l, right, -DZ - 4, 40);
      for (let i = Math.max(1, a); i <= Math.min(b, 13); i++) put(g, roofTile(i));
    });
    // The flood's top, raised round the walks' feet behind the sluice (they're drawn over it).
    floodTop(g, l, right, camp, now);
    // The floors, higher (further back) first.
    const list = pieces(road);
    const order = list.filter((p) => p.x1 + 160 > l && p.x0 - 160 < right).sort((m, n) => m.y - n.y || m.x0 - n.x0);
    for (const p of order) {
      drawPieceAt(g, vx, p, 0, false, l, right);
      if (p.w > 130) onPlane(g, vx, DZ - 2, () => put(g, railArt(p)));
    }
    for (let k = 0; k < PRINTS.length; k++) if (PRINTS[k][0] < right && PRINTS[k][1] > l) put(g, pawsArt(k));
    for (const [x, y] of LAMPS) if (x > l - 60 && x < right + 60) onPlane(g, vx, DZ - 5, () => stamp(g, drainLamp(), x, y));
    g.restore();
    // One picture just out of sight is baked every few frames, so nothing has to be the frame it comes in.
    if (++ahead % 3 === 0) warm(vx, l, right, road);
  }
  upToSeam(g, seen, (c) => {
    put(c, fishPicture());
    Fish.drawFisheryLive(c, FISH_VIEW, now, Fish.boatYs());
  });
  // The drains' first walk again, whole, over the fade: his ledge runs into it under one coping, and its brick never shows through the
  // ledge's (two brick faces crossfaded read as a double exposure).
  if (drains && l < F1) {
    for (const p of pieces(road)) {
      if (p.x0 >= F1 || p.x1 < l) continue;
      g.save();
      g.beginPath();
      g.rect(p.x0, seen.t - 60, right - p.x0 + 80, seen.h + 120);
      g.clip();
      drawPieceAt(g, vx, p, 0, false, l, right);
      if (p.w > 130) onPlane(g, vx, DZ - 2, () => put(g, railArt(p)));
      g.restore();
    }
  }
  // Dec 8 (Adrian): no flags drawn in Area 13; the drains' checkpoints (FLAGS) still work.
  drawDogs(g, camp, tickMix, now);
}
function warm(vx, l0, r0, road) {
  // Near the pump hall (Dec 9, Adrian: the cage's start "stutters and lags"): bake as sharp as the catch's closest shot will want (its
  // camera goes to 3.1x play's), so its zooms never rebake a tile mid-move (its first shot remade every tile on screen, 2-3 a frame,
  // and again as it pushed in).
  const was = made;
  const keep = Q;
  if (r0 > HALL.x0 - 1600 && l0 < HALL.x1 + 400) Q = keep * 3.1;
  try {
    warmAt(vx, l0, r0, road, was);
  } finally {
    Q = keep;
  }
}
function warmAt(vx, l0, r0, road, was) {
  const done = (e) => made !== was && (paintNow(e.c), true);
  const l = l0 - 400;
  const right = r0 + 800;
  for (const [z, pad, tile] of [[WZ, 20, wallTile], [-DZ - 4, 40, roofTile]]) {
    const [a, b] = tiles(vx, l, right, z, pad);
    for (let i = Math.max(1, a); i <= Math.min(b, 13); i++) if (done(tile(i))) return;
  }
  for (const x of RIBS) if (x > l && x < right && done(ribArt(x))) return;
  for (const p of pieces(road)) {
    if (p.x1 + 160 < l || p.x0 - 160 > right) continue;
    if (bakeAhead(p, vx, false, l, right)) return;
    if (p.w > 130 && done(railArt(p))) return;
  }
  if (right > HALL.x0 && l < HALL.x1 && (done(hallArt()) || done(deckArt(0)) || done(deckArt(1)) || done(endArt()))) return;
}

// ---------- The light (the War Room's way) ----------
const LK = 0.25;
const MAP_BOX = [760, -520, 7240, 1320];
let LM = null;
function lightMap(road) {
  if (LM) return LM;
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
  // Ambient: dim and brown, darker under the vault and toward the water; the pump hall colder and darker still till its lamps come on.
  for (let x = bx; x < bx + bw; x += 16) {
    const hall = clamp01((x - (HALL.x0 - 260)) / 360);
    const top = roofAt(x);
    const at = (y) => clamp01((y - by) / bh);
    const c = (warm, cold) => rgb(blend(warm, cold.map((v) => v * 1.22), hall));
    m.fillStyle = vgrad(m, by, by + bh, [
      [0, c([52, 42, 36], [16, 18, 26])],
      [at(top - 30), c([86, 72, 62], [32, 36, 50])],
      [at(top + 120), c([204, 182, 154], [92, 102, 128])],
      [at(370), c([224, 204, 176], [128, 138, 164])],
      [at(WATER_Y + 10), c([118, 102, 86], [58, 66, 82])],
      [1, c([44, 36, 30], [20, 22, 30])],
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
  // The hall: shade under each platform and round each engine's foot.
  for (const dk of DECKS) {
    glow(m, '58,58,70', (dk.x0 + dk.x1) / 2, HALL.y - 40, (dk.x1 - dk.x0) * 0.62, 0.5, 70);
    glow(m, '70,70,82', (dk.x0 + dk.x1) / 2, CATCH.galleryY + 30, (dk.x1 - dk.x0) * 0.55, 0.35, 26);
  }
  for (const ex of [6900, 7380]) glow(m, '64,64,76', ex, HALL.y - 30, 150, 0.4, 50);
  m.globalCompositeOperation = 'lighten';
  for (const [x, y] of LAMPS) {
    glow(m, '244,214,170', x, y - 22, 260, 0.76, 220);
    glow(m, '255,238,206', x, y - 58, 112, 0.82, 96);
  }
  const shaft = (g, x, fill, spread) => {
    const top = roofAt(x) - 20;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(x - 30, top);
    g.lineTo(x + 30, top);
    g.lineTo(x + 30 + spread, top + 400);
    g.lineTo(x - 30 + spread * 0.1, top + 400);
    g.fill();
  };
  for (const x of GRATES) {
    shaft(m, x, 'rgba(214,226,240,.82)', 70);
    glow(m, '206,222,236', x + 50, 350, 120, 0.6, 40);
  }
  // The hall before the trap: the round windows' moonlight down onto its floor, and a crack of warm light under William's door.
  // The moon through the round windows: a cold shaft each, slanting down onto the floor.
  const moon = (g, x, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(x - 24, 64);
    g.lineTo(x + 24, 64);
    g.lineTo(x + 130, HALL.y + 4);
    g.lineTo(x + 30, HALL.y + 4);
    g.fill();
  };
  for (const x of [7100, 7580]) {
    glow(m, '132,160,204', x, 70, 90, 0.9);
    glow(m, '120,146,190', x - 60, 330, 150, 0.7, 200);
    moon(m, x, 'rgba(150,176,214,.75)');
    glow(m, '160,186,222', x + 80, HALL.y - 4, 90, 0.8, 22);
  }
  glow(m, '200,150,96', HALL.door - 10, HALL.y - 10, 110, 0.75, 50);
  // Cold light out of the far wall's side tunnels and the cellar grates.
  // (Not out of the side tunnels any more: they're black, Nov 29.)
  // Only the warm grates high up: the cold tunnel lights low down crossed the shade under the walks and left hard-edged blobs on their faces.
  for (let k = 4; k * 233 < HALL.x0 - 100; k++) if (h2(k, 61) >= 0.8) glow(m, '244,200,140', k * 233 + 116, 140, 120, 0.65, 130);
  // The low lantern on the far ledge that throws Greg's shadow, lighting the wall from below (hidden by the walk in front of it).
  glow(m, '250,206,150', SHADOW.lamp, WATER_Y - 70, 300, 0.7, 240);
  // Enough to see a fighter by on every floor.
  for (const p of list) for (let x = p.x0 + 20; x < p.x1; x += 70) glow(m, p.x0 >= HALL.x0 ? '150,158,180' : '212,198,176', x, p.y - 22, 80, 0.5, 44);
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPS) {
    glow(a, '255,158,70', x, y - 36, 220, 0.2, 200);
    glow(a, '255,190,104', x, y - 66, 78, 0.28, 70);
    glow(a, '255,160,80', x, y, 120, 0.16, 12);
  }
  for (const x of GRATES) shaft(a, x, 'rgba(190,214,240,.07)', 70);
  for (const x of [7100, 7580]) moon(a, x, 'rgba(150,180,230,.06)');
  glow(a, '255,150,60', HALL.door, HALL.y - 4, 90, 0.2, 26);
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
// The hall's lamps: on the back wall, cold caged bulbs that snap on in the film.
const bulb = (on) =>
  sprite(`hu-bulb${on}`, [-14, -20, 28, 40], (g) => {
    g.fillStyle = IRON[2];
    g.fillRect(-9, -16, 18, 8);
    seg(g, IRON[1], 3, [[0, -16], [0, -20]]);
    ell(g, on ? '#fff4d6' : '#3a3c40', 0, 0, 6.5, 8);
    if (on) ell(g, '#ffffff', -1.5, -2, 2.4, 3);
    for (const x of [-8, -3, 3, 8]) seg(g, IRON[0], 1.2, [[x * 0.9, -9], [x, 0], [x * 0.5, 10]]);
    seg(g, IRON[0], 1.4, [[-8, 0], [8, 0]]);
  });
const LAMP_Y = 214;
let M = null;
// The near water's face from a to b, its surface at y: its edge broken by the swell, lapping the walls' feet, glints sliding on it.
function nearFront(g, a, b, near, now) {
  g.save();
  g.beginPath();
  g.rect(a, near - 40, b - a, 400);
  g.clip();
  g.beginPath();
  g.moveTo(a - 30, near + 330);
  for (let x = Math.floor(a / 16) * 16 - 32; x <= b + 32; x += 16) g.lineTo(x, near + Math.sin(x / 47 + now / 420) * 2.6 + Math.sin(x / 19 - now / 270) * 1.4);
  g.lineTo(b + 40, near + 330);
  g.closePath();
  g.clip();
  g.drawImage(nearWater(1), a - 20, near - 5, b - a + 40, 325);
  g.restore();
  for (let n = Math.floor(a / 21); n * 21 < b; n++) {
    const x = n * 21 + h2(n, 71) * 14;
    if (x < a || x > b) continue;
    const k = Math.sin(now / 520 + n * 2.3);
    g.fillStyle = `rgba(196,222,200,${(0.16 + 0.18 * k * h2(n, 72)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x + k * 3, near + Math.sin(x / 47 + now / 420) * 2.6, Math.max(0.5, 4 + 4 * k), 0.9, 0, 0, TAU);
    g.fill();
  }
}
// ---------- The shark showing off (Dec 6, Adrian: in place of the dogs, "the shark jumping kinda like showing off, to kinda surprise
// players"): out of the channel behind the walks ahead of you in one long arc against the lit wall, its jaws snapping at the top, and back
// in. Drawn on its own plane before the walks, so they take its lower half and it never crosses you. Every number mine. ----------
const LEAP = { wait: 260, ms: 1450, span: 320, high: 300, z: 54 };
const leapHeard = {};
function drawBreach(g, b, near, now, vx) {
  const t = since(b.bit, now);
  if (t < 0 || t > LEAP.wait + LEAP.ms + 1500) return;
  const x0 = b.at - b.dir * LEAP.span / 2;
  const x1 = b.at + b.dir * LEAP.span / 2;
  const u = (t - LEAP.wait) / LEAP.ms;
  // Its sounds once each, keyed to this showing (a fall back to a flag earlier shows it again).
  const key = BT[b.bit];
  const heard = leapHeard[b.bit]?.key === key ? leapHeard[b.bit] : (leapHeard[b.bit] = { key, n: 0 });
  // From its side and back behind the walk. Dec 9 (Adrian: "looks so unreal"): its own three (audio.js), each on the frame it happens:
  // its middle breaks the surface at u 0.06, the jaws shut at 0.58 (they're open 0.34-0.6), its nose goes back in at about 0.88.
  const cue = (n, at, vol, ...k) => t >= at && heard.n < n && t < at + 400 && ((heard.n = n), k.forEach((s) => playAt(s, (b.at - vx) / 600, vol)));
  cue(1, LEAP.wait + LEAP.ms * 0.05, 0.7, 'sharkbreach');
  cue(2, LEAP.wait + LEAP.ms * 0.57, 0.9, 'sharksnap');
  cue(3, LEAP.wait + LEAP.ms * 0.88, 0.55, 'sharkreentry');
  // A swell where it'll come up, the moment before.
  if (t < LEAP.wait + 80) {
    const k = clamp01(t / LEAP.wait);
    g.fillStyle = `rgba(206,228,214,${(0.12 + 0.25 * k).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x0, near + 1, 20 + 34 * k, 2 + 2 * k, 0, 0, TAU);
    g.fill();
  }
  // The fish: its middle on the arc, its nose along the way it's going, a little roll; clipped at the surface.
  if (u > -0.02 && u < 1.06) {
    const v = Math.min(1, Math.max(0, u));
    const x = mix(x0, x1, v);
    const y = near + 70 - LEAP.high * 4 * v * (1 - v);
    const a = Math.atan2(-LEAP.high * 4 * (1 - 2 * v), LEAP.span);
    const jaw = v > 0.34 && v < 0.6 ? Math.sin(((v - 0.34) / 0.26) * Math.PI) : 0;
    g.save();
    g.beginPath();
    g.rect(Math.min(x0, x1) - 220, near - LEAP.high - 160, LEAP.span + 440, LEAP.high + 162);
    g.clip();
    drawShark(g, x, y, SHARK_SIZE, b.dir, a, now, { jaw, beat: 1.6 });
    g.restore();
  }
  // Spray and rings where it leaves and where it goes back in.
  for (const [ex, at] of [[x0, LEAP.wait], [x1, LEAP.wait + LEAP.ms * 0.94]]) {
    const e = (t - at) / 1000;
    if (e < 0 || e > 1.4) continue;
    const fade = 1 - e / 1.4;
    for (let r = 0; r < 2; r++) {
      const q = e + r * 0.25;
      g.strokeStyle = `rgba(206,228,214,${(0.4 * fade * (1 - r * 0.4)).toFixed(3)})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(ex, near + 1, 24 + q * 120, 2.5 + q * 7, 0, 0, TAU);
      g.stroke();
    }
    g.fillStyle = `rgba(226,238,228,${(0.55 * fade).toFixed(3)})`;
    g.beginPath();
    g.ellipse(ex, near, 30 + e * 40, 4 + e * 3, 0, 0, TAU);
    g.fill();
    for (let i = 0; i < 18; i++) {
      const ang = -Math.PI / 2 + (h2(i, b.bit + at) - 0.5) * 2.2;
      const sp = 240 + h2(i, b.bit + 7) * 300;
      const px = ex + Math.cos(ang) * sp * e;
      const py = near - Math.sin(-ang) * sp * e + 620 * e * e;
      if (py > near + 2) continue;
      g.fillStyle = `rgba(222,236,226,${(0.75 * fade).toFixed(3)})`;
      g.beginPath();
      g.ellipse(px, py, 2.2 + h2(i, 9) * 2.4, 1.6 + h2(i, 11) * 2, ang, 0, TAU);
      g.fill();
    }
  }
}
// Over everyone: the near water, the light, drips and motes, the dark at the edges.
export function drawHuntOver(g, road, seen, camp, now) {
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  if (l < F1) {
    // The vault's near ring (lit by its own light, so before it), its light up to the seam, then the dark over the vault.
    // Dec 5 (Adrian: the join "looks weird"): his near ring fades out before the drains' ring starts, so the two never cross.
    const arch = (c) => stamp(c, Fish.nearArch(FISH_VIEW.l + FISH_VIEW.w / 2, FISH_VIEW));
    if (seen.l < ARCH_OUT) {
      g.save();
      g.beginPath();
      g.rect(seen.l - 40, seen.t - 80, ARCH_OUT - seen.l + 40, seen.h + 160);
      g.clip();
      arch(g);
      g.restore();
    }
    if (seen.l < F0 && seen.l + seen.w > ARCH_OUT) faded(g, seen, 0, arch, ARCH_OUT, F0);
    g.save();
    g.beginPath();
    g.rect(l - 40, seen.t - 80, F1 - l + 40, seen.h + 160);
    g.clip();
    Fish.drawFisheryOver(g, FISH_EYE, FISH_VIEW, now, Fish.lampsOf(480, now), { arch: false, fade: [F0, F1] });
    g.restore();
    // Above the arch the fight never shows: the vault's dark, coming down soft.
    upToSeam(g, seen, (c) => {
      c.drawImage(vaultDark(), seen.l - 40, -240, seen.w + 80, 200);
      if (seen.t - 60 < -240) {
        c.fillStyle = '#0b0a09';
        c.fillRect(seen.l - 40, seen.t - 60, seen.w + 80, -239 - seen.t + 60);
      }
    });
  }
  if (right <= F0) {
    g.drawImage(vignette(), l - 4, seen.t - 4, seen.w + 8, seen.h + 8);
    return;
  }
  const near = yAt(WATER_Y, -DZ);
  // The near water fades in over the seam.
  if (l < F1) faded(g, seen, 1, (c) => nearFront(c, F0 - 20, F1 + 20, near, now));
  const left = Math.max(l - 20, F1);
  g.save();
  g.beginPath();
  g.rect(left, seen.t - 40, right - left + 20, seen.h + 80);
  g.clip();
  // The sluice's posts and gate, over you (Nov 29), then the near water: higher behind the gate once it's down.
  drawSluiceFront(g, vx, l, right, camp, now);
  const st = slamT(camp, now);
  const gateL = SLUICE.x - 18;
  if (st >= 0 && gateL > l) {
    nearFront(g, l, Math.min(right, gateL), yAt(floodLevel(st), -DZ), now);
    if (right > gateL) nearFront(g, gateL, right, near, now);
  } else nearFront(g, l, right, near, now);
  drawSluiceWater(g, vx, l, right, camp, now);
  g.restore();

  // The light: the baked map for what the camera shows, with what's burning now laid on it, multiplied over everything.
  const w = Math.ceil(seen.w * LK) + 2;
  const h = Math.ceil(seen.h * LK) + 2;
  // Only ever grows (Dec 9: remade on every zoom step of the catch's camera, a new canvas a frame); everything below uses its 0,0,w,h corner.
  if (!M || M.width < w || M.height < h) M = canvas(Math.max(w, M?.width ?? 0) * 1.2, Math.max(h, M?.height ?? 0) * 1.2);
  const m = M.getContext('2d');
  const L = lightMap(road);
  const [bx, by] = MAP_BOX;
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-over';
  m.fillStyle = '#14100e';
  m.fillRect(0, 0, w, h);
  m.drawImage(L.M, (l - bx) * LK, (seen.t - by) * LK, w, h, 0, 0, w, h);
  m.setTransform(LK, 0, 0, LK, -l * LK, -seen.t * LK);
  m.globalCompositeOperation = 'lighter';
  HALL_LAMPS.forEach((x, i) => {
    const k = FILM.lit[i];
    if (k <= 0) return;
    glow(m, '196,170,128', x, LAMP_Y + 90, 190, 0.6 * k, 230);
    glow(m, '180,160,130', x, LAMP_Y, 80, 0.7 * k);
    glow(m, '120,100,70', x, HALL.y - 10, 120, 0.6 * k, 30);
  });
  if (FILM.door > 0) glow(m, '150,96,50', HALL.door - 50, HALL.y - 46, 150, FILM.door, 96);
  if (FILM.flash > 0) glow(m, '255,244,224', CATCH.x, CATCH.y - 50, 330, FILM.flash);
  // Nothing left of the seam (the Fishery's own light is there), fading in across it.
  if (l < F1) {
    m.globalCompositeOperation = 'source-over';
    m.drawImage(whiteOut(), F0, seen.t - 10, F1 - F0, seen.h + 20);
    m.fillStyle = '#fff';
    if (l < F0) m.fillRect(l - 10, seen.t - 10, F0 - l + 10, seen.h + 20);
  }
  g.save();
  g.beginPath();
  g.rect(Math.max(l - 20, F0), seen.t - 40, right - Math.max(l - 20, F0) + 20, seen.h + 80);
  g.clip();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(M, 0, 0, w, h, l, seen.t, w / LK, h / LK);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(L.A, (l - bx) * LK, (seen.t - by) * LK, w, h, l, seen.t, w / LK, h / LK);
  g.restore();
  g.save();
  g.beginPath();
  g.rect(left, seen.t - 40, right - left + 20, seen.h + 80);
  g.clip();
  g.globalCompositeOperation = 'lighter';
  // The lamps' flames flicker, their light broken on the water under them; the hall's bulbs bloom.
  for (const [x, y] of LAMPS) {
    if (x < l - 80 || x > right + 80) continue;
    const k = 0.75 + 0.25 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y);
    glow(g, '255,170,80', x, y - 64, 34, 0.24 * k);
    // Broken into short flecks by the swell, scattered either side, never stacked.
    glow(g, '255,150,60', x, near + 26, 26, 0.16 * k, 44);
    for (let i = 0; i < 12; i++) {
      const dy = 4 + h2(i, x) * 74;
      const sway = (h2(i, x + 1) - 0.5) * (10 + dy * 0.5) + Math.sin(now / 380 + i * 1.7) * 4;
      const w = 1.5 + (2.5 + Math.sin(now / 260 + i * 2.9)) * h2(i, x + 2) * 2;
      g.fillStyle = `rgba(255,176,90,${(0.34 * k * (1 - dy / 90)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x + sway, near + dy, Math.max(0.5, w), 0.9, 0, 0, TAU);
      g.fill();
    }
  }
  HALL_LAMPS.forEach((x, i) => {
    const k = FILM.lit[i];
    if (k <= 0) return;
    glow(g, '255,226,170', x, LAMP_Y, 52, 0.42 * k);
    glow(g, '255,200,130', x, LAMP_Y + 110, 110, 0.12 * k, 170);
  });
  // Motes in the grates' light, drips off the vault, mist on the water.
  for (const gx of GRATES) {
    if (gx < l - 160 || gx > right + 160) continue;
    for (let i = 0; i < 22; i++) {
      const u = ((now / (8000 + i * 340) + h2(i, gx)) % 1 + 1) % 1;
      const x = gx + (h2(i, 2) - 0.5) * 60 * (0.5 + u) + u * 44 + Math.sin(now / 1200 + i) * 5;
      g.fillStyle = `rgba(220,232,246,${(0.45 * Math.sin(u * Math.PI)).toFixed(3)})`;
      g.fillRect(x, roofAt(gx) + u * 300, 1.4, 1.4);
    }
  }
  g.globalCompositeOperation = 'source-over';
  for (let n = Math.floor(l / 290); n * 290 < right; n++) {
    const per = 1500 + h2(n, 4) * 1700;
    const u = ((now + h2(n, 5) * per) % per) / per;
    const x = n * 290 + h2(n, 6) * 260;
    if (u < 0.62) {
      g.fillStyle = 'rgba(196,214,206,.6)';
      g.fillRect(x, mix(roofAt(x), WATER_Y, (u / 0.62) ** 2), 1.2, 4);
    } else {
      const r = (u - 0.62) / 0.38;
      g.strokeStyle = `rgba(196,220,206,${(0.4 * (1 - r)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, WATER_Y + 1, 2 + r * 14, 0.6 + r * 2.6, 0, 0, TAU);
      g.stroke();
    }
  }
  for (let n = Math.floor((l - 200) / 170); n * 170 < right + 200; n++) {
    const x = n * 170 + Math.sin(now / 2600 + n * 1.7) * 40;
    glow(g, '150,146,128', x, WATER_Y + 3, 130, 0.08 + 0.04 * Math.sin(now / 1900 + n), 13);
  }
  // A chain now and then hung from the vault (Dec 5, Adrian: it was pinned to the screen's top and followed every zoom in the film; now
  // it hangs in the world, so only a wide shot shows it).
  for (let n = Math.floor((l - 400) / 900); n * 900 < right + 400; n++) {
    if (h2(n, 10) < 0.45) continue;
    const x = n * 900 + h2(n, 9) * 300;
    const top = roofAt(x) - 40;
    const len = 90 + h2(n, 11) * 70;
    if (top + len < seen.t || x < l - 20 || x > right + 20) continue;
    g.strokeStyle = 'rgba(6,4,3,.85)';
    g.lineWidth = 4;
    for (let y = 0; y < len; y += 11) {
      g.beginPath();
      g.ellipse(x + Math.sin(now / 1500 + n) * (y / len) * 6, top + y, (y / 11) % 2 ? 2 : 5, 7, 0, 0, TAU);
      g.stroke();
    }
  }
  g.restore();
  // The corners down, over the Fishery too.
  g.drawImage(vignette(), l - 4, seen.t - 4, seen.w + 8, seen.h + 8);
}
// The drains' light map's left end: white (no change) fading out to the right.
let WHITE = null;
function whiteOut() {
  if (WHITE) return WHITE;
  WHITE = canvas(64, 1);
  const x = WHITE.getContext('2d');
  for (let i = 0; i < 64; i++) {
    const u = i / 63;
    x.fillStyle = `rgba(255,255,255,${(1 - u * u * (3 - 2 * u)).toFixed(3)})`;
    x.fillRect(i, 0, 1, 1);
  }
  return WHITE;
}
let VAULT = null;
function vaultDark() {
  if (VAULT) return VAULT;
  VAULT = canvas(1, 64);
  const g = VAULT.getContext('2d');
  g.fillStyle = vgrad(g, 0, 64, [[0, 'rgba(11,10,9,1)'], [0.45, 'rgba(11,10,9,.94)'], [1, 'rgba(11,10,9,0)']]);
  g.fillRect(0, 0, 1, 64);
  return VAULT;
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

