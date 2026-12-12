// Area 1, The Old Drain's picture (Dec 11, Adrian: "really detailed and texturized", Area 14's water, "natural look of textures", blue
// "cuz its a snow area", snow at the entrance and drifted in through the cave, "like the hidden cave"; the War Room's light; triple A).
// Built the way Area 14's drains are (drownway.js): the far wall, piers at the middle depth, the vault nearest you, the floors as
// mossart.js blocks with sunkart.js's brick, Area 14's water; then the War Room's light, a baked map multiplied over the world and
// everyone in it. Cold: every bake is turned to the night's blue (`cool`), the map's ambient is moonlight, the only warmth the Boss's
// two lanterns and the street lamp's glow down the shaft. Snow blows in at the mouth, sifts down every street grate, and freezes where
// water runs. Layout: drainmap.js. Every shape, colour and number mine, unseen.
import { sprite, stamp } from './heroes.js';
import { TAU, bush, canvas, clamp01, fir, glow, hgrad, mix, seeded, vgrad } from './paint.js';
import { cliffFace } from './hotelcliff.js';
import { DZ, DUCT_DZ, onPlane, pr, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { bakeAhead, drawPieceAt, h2, lip, nearWater, paintNow, pieceFrame, trimTop, vn } from './mossart.js';
import { ashlar, brickFace, brickTop, brickWall, drawWater, railArt, soften } from './sunkart.js';
import { WATER_Y as SUNK_WATER } from './sunkmap.js';
import { paintDrainWall } from './huntart.js';
import { drownRoof } from './drownart.js';
import * as M from './drainmap.js';
import { play } from './audio.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const D = 2 * DZ;
const WATER = M.WATER;
const DROP = WATER - SUNK_WATER;
const BWT = 640;
const WZ = 92;
const RIB_Z = 50;
const VZ = -DZ - 4;
// Dec 12 (Adrian: the film's mouth is small, the vault so tall): past HEAD the vault's end curves down into the entry tunnel's low crown.
const roof = (road, x) => (x > M.HEAD - 140 ? M.ceilAt(x, drownRoof(road, x)) + (vn(x / 37, 93) - 0.5) * 5 * clamp01((x - M.HEAD) / 60) : drownRoof(road, x));

// ---------- Colours: the drains' brick and stone, iron, timber, snow and ice ----------
const COPE = { lit: [228, 232, 236], top: [196, 202, 208], mid: [150, 158, 166], dark: [88, 94, 102], seam: [44, 48, 54] };
const STONE = { seam: [22, 26, 32], dark: [52, 58, 68], mid: [92, 100, 112], lit: [140, 150, 162], sun: [190, 200, 214] };
const IRON = ['#0b0d10', '#1a1e24', '#2d333b', '#4a525c', '#7a848f'];
const RUST = ['#3a2418', '#5c3620', '#7e4a2a'];
const WOOD = ['#2a1f17', '#3f2e21', '#56402d', '#6e5539', '#8b6d4b'];
const SNOW = ['#9fb2cc', '#c2d2e6', '#e4ecf6', '#f6f9fd'];
const ICE = 'rgba(200,222,244,';

// ---------- A cache of big pictures, keyed on their sharpness (drownway.js's) ----------
const CACHE = new Map();
let Q = 1;
// A film can hold the bakes' sharpness where play had it (Dec 12, later: the ladder film's zoom rebaked the shaft, the vault and the floors
// two or three times on a stepped-down machine, a hitch each), as mossart.js `lockSharp` does.
let QLOCK = 0;
export function lockDrainSharp(v) {
  QLOCK = v === true ? Q : v;
}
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
const tiles = (vx, l, right, z, pad) => {
  const s = sOf(z);
  return [Math.floor((vx + (l - vx) / s - pad) / BWT), Math.floor((vx + (right - vx) / s + pad) / BWT)];
};

// ---------- The cold: every bake turned to the night's blue, keeping its own light and dark; snow by where it lies ----------
// The night's hue over what's painted in the box (only where it's opaque: call it inside a clip or on a full picture).
function cool(g, x, y, w, h, a = 0.62) {
  g.save();
  g.globalCompositeOperation = 'color';
  g.fillStyle = `rgba(58,86,128,${a})`;
  g.fillRect(x, y, w, h);
  g.globalCompositeOperation = 'source-over';
  g.restore();
}
// How much snow lies at x: blown in from the mouth (full there, gone by SNOW_TO), and sifted down each street grate.
export function snowAt(x) {
  let s = clamp01((x - M.SNOW_TO) / (M.MOUTH - M.SNOW_TO)) ** 0.9;
  for (const [gx, gw] of M.GRATES) s = Math.max(s, 0.75 * Math.exp(-(((x - gx) / (gw * 0.9)) ** 2)));
  return s;
}
// Frost on a face: soft pale bloom where the cold reaches, heavier near the snow, never a pattern.
function frost(g, xa, xb, ya, yb, seed, k = 1) {
  const r = seeded(seed);
  for (let x = xa + r() * 30; x < xb; x += 14 + r() * 30) {
    const s = snowAt(x) * k;
    if (s < 0.05) continue;
    const y = ya + r() * (yb - ya);
    glow(g, '206,220,240', x, y, 18 + r() * 30, 0.12 + s * 0.3, 8 + r() * 16);
  }
}
// Icicles off an edge from a to b: clusters, each its own length, leaning a little, a lit side; more where the snow is.
function icicles(g, a, b, at, seed, k = 1) {
  const r = seeded(seed);
  for (let x = a + r() * 10; x < b; x += 3 + r() * 7) {
    const s = Math.min(1, snowAt(x) * k);
    // Only in clusters, where the drip runs: a smooth field picks them, never an even fringe.
    const c = vn(x / 55, seed % 71);
    if (c < 0.66 - s * 0.12 || r() > s * 0.9) continue;
    const y = at(x);
    const len = (3 + r() * 16) * (0.5 + s) * (0.6 + (c - 0.5));
    const w = 0.9 + r() * 1.8;
    fillPts(g, `${ICE}${(0.45 + r() * 0.3).toFixed(2)})`, [[x - w, y], [x + w, y], [x + (r() - 0.5) * 2, y + len]]);
    seg(g, 'rgba(244,250,255,.6)', 0.6, [[x - w * 0.4, y + 0.6], [x, y + len * 0.7]]);
  }
}
// Snow lying on a top seen from above (local to a piece's top: x along, 0 at its back edge to D at its front), by snowAt: drifts banked
// against the back in lumps with gaps, a dusting over the trodden middle, a broken rim along the front lip. Never a sheet.
function snowTop(g, a, b, T, seed) {
  const r = seeded(seed);
  const lump = (x) => vn(x / 46, seed % 97) * 0.65 + vn(x / 14, seed % 89) * 0.35;
  // The dusting: barely there, so the stone or brick reads through.
  for (let x = a - 4; x < b + 4; x += 6) {
    const s = snowAt(x);
    if (s < 0.05) continue;
    g.fillStyle = `rgba(220,230,244,${(0.1 + 0.16 * s * vn(x / 23, seed % 61)).toFixed(3)})`;
    g.fillRect(x, 0, 6.4, T);
  }
  // The drifts at the back: a lumpy edge, lit on top, a blue shade at their foot.
  const depth = (x) => T * 0.5 * snowAt(x) * clamp01((lump(x) - 0.32) / 0.5);
  g.fillStyle = vgrad(g, 0, T * 0.5, [[0, 'rgba(240,246,252,.95)'], [0.7, 'rgba(206,220,240,.9)'], [1, 'rgba(150,172,206,.7)']]);
  g.beginPath();
  g.moveTo(a - 4, 0);
  for (let x = a - 4; x <= b + 4; x += 3) g.lineTo(x, depth(x));
  g.lineTo(b + 4, 0);
  g.closePath();
  g.fill();
  for (let x = a; x < b; x += 3) {
    const d = depth(x);
    if (d < 1.5) continue;
    g.fillStyle = 'rgba(90,116,160,.3)';
    g.fillRect(x, d - 0.4, 3, 1.6);
  }
  // A rim along the front lip, in patches.
  for (let x = a; x < b; x += 3) {
    const s = snowAt(x);
    const v = vn(x / 30, seed % 53);
    if (s < 0.15 || v < 0.55) continue;
    const h = 2 + 4 * s * (v - 0.5);
    g.fillStyle = 'rgba(232,240,250,.85)';
    g.fillRect(x, T - h, 3.2, h);
  }
  for (let i = 0; i < (b - a) / 9; i++) {
    const x = a + r() * (b - a);
    if (r() > snowAt(x)) continue;
    ell(g, 'rgba(255,255,255,.7)', x, r() * T, 0.7, 0.5);
  }
}
// Snow on a front's lip: a pillowed shoulder that curls over, its shade under it, by snowAt.
function snowLip(g, a, b, at, seed) {
  const r = seeded(seed);
  for (let x = a; x < b; x += 2) {
    const s = snowAt(x);
    if (s < 0.08) continue;
    const y = at(x);
    // Pillows where it caught, a gap where it didn't: the shoulder swells and dies away along the lip.
    const h = s * (2.2 + 3.6 * vn(x / 22, seed % 83) + 1.4 * vn(x / 6, seed % 79)) * clamp01((vn(x / 34, seed % 67) - 0.3) / 0.35);
    if (h < 0.6) continue;
    g.fillStyle = vgrad(g, y - 1, y + h + 2, [[0, rgb([240, 246, 252], 0.95)], [0.55, rgb([196, 212, 232], 0.9)], [1, rgb([120, 140, 176], 0.6)]]);
    g.fillRect(x, y - 1, 2.4, h + 3);
    g.fillStyle = 'rgba(30,44,70,.22)';
    g.fillRect(x, y + h + 2, 2.4, 3 + s * 2);
  }
  icicles(g, a, b, (x) => at(x) + 3 + snowAt(x) * 3, seed + 5, 0.7);
  void r;
}

// ---------- The far wall: Area 13's drain wall, turned cold, frosted toward the mouth ----------
const wallTile = (i) =>
  baked(`od-wall${i}`, [i * BWT - 2, -560, BWT + 4, 1360], (g) => {
    g.save();
    g.translate(0, DROP);
    paintDrainWall(g, i);
    g.restore();
    const x0 = i * BWT - 2;
    cool(g, x0, -560, BWT + 4, 1360, 0.66);
    frost(g, x0, x0 + BWT + 4, -100, WATER - 20, i * 7 + 3, 0.9);
    // Mineral streaks down from the joints where melt has run, pale and long, frozen at their feet near the mouth.
    const r = seeded(i * 19 + 4);
    for (let x = x0 + r() * 50; x < x0 + BWT; x += 30 + r() * 80) {
      const y = 60 + r() * 220;
      const len = 60 + r() * 220;
      g.fillStyle = vgrad(g, y, y + len, [[0, 'rgba(170,188,206,.14)'], [1, 'rgba(170,188,206,0)']]);
      g.fillRect(x, y, 2 + r() * 4, len);
    }
    g.fillStyle = vgrad(g, -300, 640, [[0, 'rgba(2,4,8,.62)'], [0.55, 'rgba(6,10,18,.3)'], [1, 'rgba(2,4,8,.66)']]);
    g.fillRect(x0, -560, BWT + 4, 1360);
  }, sharp(0.75));

// The far wall's end at the mouth: dressed stone quoins, long and short, its edge frosted, so it stops on its own stones, not a line.
const wallEndArt = () =>
  baked('od-wallend', [M.HEAD - 40, -560, 60, 1360], (g) => {
    const x = M.HEAD;
    for (let y = -560, n = 0; y < WATER + 120; y += 24, n++) {
      const ww = n % 2 ? 22 : 36;
      g.fillStyle = rgb(blend(STONE.dark, STONE.mid, 0.25 + h2(n, 5) * 0.35));
      g.fillRect(x - ww, y + 1, ww, 22);
      g.fillStyle = 'rgba(220,232,246,.14)';
      g.fillRect(x - ww, y + 1, ww, 1.4);
      g.fillStyle = 'rgba(2,3,6,.35)';
      g.fillRect(x - ww, y + 20, ww, 2);
    }
    g.fillStyle = hgrad(g, x - 40, x, [[0, 'rgba(2,4,8,.5)'], [0.6, 'rgba(2,4,8,.15)'], [1, 'rgba(190,206,230,.12)']]);
    g.fillRect(x - 40, -560, 40, 1360);
    g.fillStyle = vgrad(g, -560, WATER + 120, [[0, 'rgba(2,4,8,.9)'], [0.55, 'rgba(2,4,8,.3)'], [1, 'rgba(2,4,8,.7)']]);
    g.fillRect(x - 40, -560, 40, 1360);
    frost(g, x - 40, x, 0, WATER - 20, 717, 1.6);
  }, sharp(0.75));

// ---------- Piers at the middle depth: the vault's ribs, brick, standing in the water ----------
const pierArt = (road, x) => {
  const top = roof(road, x) - 60;
  return baked(`od-rib${x}`, [x - 180, top - 20, 360, WATER + 220 - top], (g) => {
    const w = 30;
    const WB = WATER + 3;
    g.save();
    g.beginPath();
    g.rect(x - 180, top - 20, 360, WB - top + 20);
    g.clip();
    g.fillStyle = hgrad(g, x - w - 22, x + w + 22, [[0, 'rgba(2,4,8,0)'], [0.25, 'rgba(2,4,8,.42)'], [0.75, 'rgba(2,4,8,.42)'], [1, 'rgba(2,4,8,0)']]);
    g.fillRect(x - w - 22, top, 2 * w + 44, WB - top);
    g.save();
    g.beginPath();
    g.rect(x - w, top - 20, 2 * w, WB - top + 20);
    g.clip();
    brickWall(g, x - w, x + w, top, WATER + 200, x, { bw: 22, bh: 9, render: 0 });
    g.restore();
    for (let y = top, n = 0; y < WATER + 200; y += 20, n++) {
      const ww = n % 2 ? 13 : 21;
      for (const d of [-1, 1]) {
        g.fillStyle = rgb(blend(COPE.dark, [102, 70, 52], 0.45 + h2(n, x + d) * 0.3));
        g.fillRect(d < 0 ? x - w : x + w - ww, y + 1, ww, 18);
        g.fillStyle = 'rgba(220,230,240,.1)';
        g.fillRect(d < 0 ? x - w : x + w - ww, y + 1, ww, 1.4);
      }
    }
    for (const d of [-1, 1]) {
      g.strokeStyle = rgb(COPE.dark);
      g.lineWidth = 15;
      g.beginPath();
      g.moveTo(x + d * w, top + 92);
      g.quadraticCurveTo(x + d * (w + 36), top + 18, x + d * (w + 118), top - 8);
      g.stroke();
    }
    g.fillStyle = hgrad(g, x - w, x + w, [[0, 'rgba(2,4,8,.6)'], [0.45, 'rgba(2,4,8,0)'], [0.8, 'rgba(200,220,246,.07)'], [1, 'rgba(2,4,8,.34)']]);
    g.fillRect(x - w, top, 2 * w, WATER + 200 - top);
    // The tide mark, and ice where the water has frozen up its foot near the mouth.
    g.fillStyle = vgrad(g, WATER - 50, WATER + 4, [[0, 'rgba(12,20,26,0)'], [0.3, 'rgba(12,20,26,.6)'], [1, 'rgba(8,12,16,.8)']]);
    g.fillRect(x - w, WATER - 50, 2 * w, 260);
    cool(g, x - 180, top - 20, 360, WB - top + 20, 0.6);
    frost(g, x - w, x + w, top + 40, WATER - 10, x, 1.2);
    const ice = snowAt(x);
    if (ice > 0.1) {
      g.fillStyle = vgrad(g, WB - 14 * ice, WB, [[0, 'rgba(200,220,240,0)'], [1, `rgba(214,230,246,${(0.6 * ice).toFixed(3)})`]]);
      g.fillRect(x - w - 3, WB - 14 * ice, 2 * w + 6, 14 * ice);
    }
    g.fillStyle = 'rgba(2,4,8,.4)';
    g.globalCompositeOperation = 'source-atop';
    g.fillRect(x - 180, top - 20, 360, WATER + 400 - top);
    g.globalCompositeOperation = 'source-over';
    g.restore();
    for (let yy = WB, n = 0; yy < WB + 46; yy += 4, n++) {
      const al = 0.3 * (1 - (yy - WB) / 46);
      g.fillStyle = `rgba(10,16,24,${al.toFixed(3)})`;
      g.fillRect(x - w + Math.sin(n * 1.7 + x) * 2.4, yy, 2 * w, 2.6);
    }
    for (let rx = x - w - 8; rx < x + w + 8; rx += 7 + h2(rx, 9) * 6) seg(g, 'rgba(190,212,236,.34)', 1, [[rx, WB + 0.4 + h2(rx, 8) * 1.2], [rx + 4 + h2(rx, 7) * 4, WB + 0.4 + h2(rx, 6) * 1.2]]);
    soften(g, 1);
  }, sharp(0.75));
};

// ---------- The vault nearest you: brick, street grates with the moon and snow down them, icicles; a hole over the fallen arch; the shaft ----------
const inShaft = (x) => x > M.SHAFT[0] + 6 && x < M.SHAFT[0] + 96;
function vaultArt(g, road, x0, x1) {
  const rf = (x) => roof(road, x);
  g.save();
  g.beginPath();
  g.moveTo(x0 - 4, -900);
  for (let x = x0 - 4; x <= x1 + 4; x += 4) g.lineTo(x, rf(x) + (vn(x / 7, 44) - 0.5) * 2);
  g.lineTo(x1 + 4, -900);
  g.closePath();
  g.clip();
  brickWall(g, x0 - 4, x1 + 4, -900, 200, 700, { bw: 26, bh: 10, render: 0 });
  for (let n = Math.floor((x0 - 240) / 233); n * 233 < x1 + 240; n++) {
    const px = n * 233;
    g.fillStyle = vgrad(g, rf(px) - 120, rf(px) + 4, [[0, 'rgba(0,0,0,0)'], [1, rgb(COPE.dark)]]);
    g.fillRect(px - 12, -900, 24, rf(px) + 904);
  }
  // The arch's ring along the underside: voussoirs, every one its own stone.
  for (let x = x0 - (x0 % 15) - 15; x < x1 + 15; x += 15) {
    const a = rf(x);
    const b = rf(x + 15);
    fillPts(g, rgb(blend([96, 66, 50], COPE.mid, 0.25 + h2(x, 3) * 0.2)), [[x + 1, a - 13], [x + 14, b - 13], [x + 14, b + 1], [x + 1, a + 1]]);
    seg(g, 'rgba(226,236,248,.16)', 0.8, [[x + 1, a - 1], [x + 14, b - 1]]);
  }
  // Street grates: an iron frame, the night through its bars, snow lodged on them.
  for (const [gx, gw] of M.GRATES) {
    if (gx < x0 - 80 || gx > x1 + 80) continue;
    const y = rf(gx) - 14;
    const hw = gw / 2;
    fillPts(g, '#0d1014', [[gx - hw - 10, y + 2], [gx + hw + 10, y + 2], [gx + hw + 4, y - 26], [gx - hw - 4, y - 26]]);
    g.fillStyle = vgrad(g, y - 24, y - 6, [[0, 'rgba(210,224,244,.95)'], [1, 'rgba(160,184,220,.85)']]);
    g.fillRect(gx - hw, y - 24, gw, 18);
    for (let b = gx - hw + 2; b < gx + hw; b += 7) {
      seg(g, '#101317', 2.4, [[b, y - 25], [b, y - 5]]);
      ell(g, 'rgba(240,246,252,.9)', b, y - 24.5, 1.8, 1);
    }
    seg(g, '#101317', 2.4, [[gx - hw - 1, y - 15], [gx + hw + 1, y - 15]]);
    seg(g, 'rgba(240,246,252,.7)', 1, [[gx - hw, y - 16.4], [gx + hw, y - 16.4]]);
  }
  // The hole over the fallen arch: the vault broken back to earth and roots, the night a sliver at its top.
  const [fa, fb] = M.FALLEN;
  if (x1 > fa && x0 < fb) {
    const mid = (fa + fb) / 2 + 40;
    const at = (x) => rf(x) - 4;
    const hw = 120;
    g.fillStyle = '#090a0c';
    g.beginPath();
    g.moveTo(mid - hw, at(mid - hw));
    for (let x = mid - hw; x <= mid + hw; x += 6) g.lineTo(x, at(x) - 70 * Math.sin((Math.PI * (x - mid + hw)) / (2 * hw)) ** 0.7 + (vn(x / 9, 5) - 0.5) * 10);
    g.lineTo(mid + hw, at(mid + hw));
    g.closePath();
    g.fill();
    for (let k = 0; k < 14; k++) {
      const x = mid - hw + 20 + h2(k, 31) * (2 * hw - 40);
      const top = at(x) - 60 * h2(k, 32);
      curve(g, 'rgba(70,52,38,.9)', 0.8 + h2(k, 33) * 1.4, x, top, x + (h2(k, 34) - 0.5) * 10, top + 20, x + (h2(k, 35) - 0.5) * 14, at(x) + 8 + h2(k, 36) * 26);
    }
    glow(g, '180,200,230', mid, at(mid) - 62, 40, 0.5, 6);
    for (let x = mid - hw; x < mid + hw; x += 3) if (vn(x / 11, 6) > 0.45) seg(g, 'rgba(70,58,46,.9)', 2, [[x, at(x)], [x + 3, at(x + 3) + 2]]);
  }
  // Dark going up into the vault, measured from its own edge.
  const DK = [[0, 'rgba(2,3,6,.96)'], [0.75, 'rgba(2,3,6,.42)'], [1, 'rgba(2,3,6,0)']];
  for (let x = x0 - 4; x < x1 + 4; x += 16) {
    const b = Math.min(90, rf(x + 8) + 10);
    g.fillStyle = vgrad(g, b - 390, b, DK);
    g.fillRect(x, -900, 16.5, b + 900);
  }
  cool(g, x0 - 4, -900, x1 - x0 + 8, 1100, 0.6);
  g.restore();
  // Roots and slime through the joints; frost and icicles where the cold gets in.
  const r = seeded(x0 * 13 + 5);
  for (let x = x0 + r() * 90; x < x1; x += 80 + r() * 160) {
    const y = rf(x) - 2;
    const len = 8 + r() * 30;
    curve(g, r() < 0.5 ? 'rgba(56,72,64,.8)' : 'rgba(34,32,30,.9)', 0.8 + r() * 1.2, x, y, x + (r() - 0.5) * 8, y + len * 0.6, x + (r() - 0.5) * 12, y + len);
  }
  for (let x = x0; x < x1; x += 6) if (vn(x / 27, 45) > 0.5) seg(g, 'rgba(220,232,246,.16)', 1, [[x, rf(x) - 1], [x + 6, rf(x + 6) - 1]]);
  icicles(g, x0, x1, (x) => rf(x) + 1, x0 + 77, 1);
}
const roofTile = (road, i) => baked(`od-roof${i}`, [i * BWT, -900, BWT + 1, 1120], (g) => vaultArt(g, road, i * BWT, i * BWT + BWT), sharp(0.85));

// ---------- Outside (Dec 12, Adrian: the film and the road one place; the mouth turned into the cliff like Larchfall's and Shade's doors) ----------
// The night past the mouth on its own far plane (OUT_Z): the cliff's foot (the get-off's rock, hotelcliff.js), firs and two rows of
// bushes along it, the snow between them and the bank you walk. The turned headwall's right end meets this plane, so the cliff runs on
// from it without a join.
const OUT_Z = 140;
// Its left end runs on under the turned face (Dec 12: starting at the face's right, the dark under the face's slope showed, ruled off).
const OUT_X = [M.PORTAL.xa - 200, M.ROCKS + 1100];
const outsideArt = () =>
  baked('od-out', [OUT_X[0], -1000, OUT_X[1] - OUT_X[0], 1560], (g) => {
    const [x0, x1] = OUT_X;
    const w = x1 - x0;
    g.fillStyle = vgrad(g, -1000, 560, [[0, '#03050b'], [0.5, '#0a1220'], [1, '#0a1220']]);
    g.fillRect(x0, -1000, w, 1560);
    // The rock: one tile of the cliff, its foot sunk under the snow; dark going up into the night, a cold haze at its foot.
    // The tile's rock runs 96 to 880 under its top (x0.8); its rim and its foot's ground are kept out (clip), dark rock over it.
    g.save();
    g.beginPath();
    g.rect(x0, -420, w, 980);
    g.clip();
    // Shifted (Dec 12) so the tile's dark vertical crack isn't right behind the turned face's end, where it read as the face's edge.
    cliffFace(g, x0 - 720, 372 - 880, w + 720, 0.8);
    // The tile's one pale gully (760 into it, every 1440) read as a pillar in the middle of the bank's shots: sunk in shade.
    for (let gx = x0 - 720 + 760; gx < x1; gx += 1440) {
      g.fillStyle = hgrad(g, gx - 50, gx + 50, [[0, 'rgba(6,9,16,0)'], [0.5, 'rgba(6,9,16,.8)'], [1, 'rgba(6,9,16,0)']]);
      g.fillRect(gx - 50, -420, 100, 980);
    }
    // Where the turned face ends on this plane the rock's crevices read as the face's own edge (Dec 12): sunk in shade there too.
    g.fillStyle = hgrad(g, P.xb - 150, P.xb + 150, [[0, 'rgba(6,9,16,0)'], [0.5, 'rgba(6,9,16,.75)'], [1, 'rgba(6,9,16,0)']]);
    g.fillRect(P.xb - 150, -420, 300, 980);
    g.restore();
    g.fillStyle = vgrad(g, -1000, -400, [[0, '#04060b'], [1, '#0c111b']]);
    g.fillRect(x0, -1000, w, 582);
    g.fillStyle = vgrad(g, -1000, 380, [[0, 'rgba(3,5,10,.95)'], [0.45, 'rgba(4,6,12,.55)'], [0.8, 'rgba(8,12,22,.3)'], [1, 'rgba(14,20,34,.35)']]);
    g.fillRect(x0, -1000, w, 1390);
    // Its left end goes into the turned face's right (the face fades over it): no edge of its own.
    cool(g, x0, -1000, w, 1400, 0.4);
    // Firs out of the thicket, short and few; the back row of bushes darker, mist between the rows.
    const r = seeded(4917);
    // Dec 12, later (Adrian: more foliage): taller, and a stand of big ones round the headwall's end.
    for (let x = x0 + 30; x < x1; x += 90 + r() * 140) fir(g, x, 364, 80 + r() * 100, '#080c15', 'rgba(130,146,180,.28)');
    for (const [dx, h] of [[130, 215], [290, 170], [470, 240], [700, 190]]) fir(g, P.xb + dx, 364, h, '#070a12', 'rgba(130,146,180,.3)');
    // Two tall ones over the face's end, breaking its line against the rock.
    for (const [dx, h] of [[-14, 190], [34, 150]]) fir(g, P.xb + dx, 364, h, '#080c15', 'rgba(130,146,180,.28)');
    glow(g, '80,96,132', (x0 + x1) / 2, 340, w * 0.6, 0.22, 46);
    for (let x = x0; x < x1; x += 32 + r() * 34) bush(g, x, 364, 70 + r() * 60, 46 + r() * 44, '#090e17', r, { lit: 0.05, snow: 'rgba(130,146,178,.35)', snowK: 0.35 });
    glow(g, '80,96,132', (x0 + x1) / 2, 366, w * 0.6, 0.18, 22);
    for (let x = x0 + 15; x < x1; x += 30 + r() * 36) bush(g, x, 370, 56 + r() * 56, 34 + r() * 38, r() < 0.5 ? '#0c121c' : '#0e1520', r, { lit: 0.07, snow: 'rgba(150,166,196,.42)', snowK: 0.45 });
    // The snow from the thicket's foot to the bank: back in the cliff's shade, lit toward you, wind ripples, drifts, a rock or two.
    const top = (x) => 368 + Math.sin(x * 0.02) * 2.5 + Math.sin(x * 0.053) * 1.5;
    g.fillStyle = vgrad(g, 366, 520, [[0, '#4b566c'], [0.45, '#6c788f'], [1, '#93a0b8']]);
    g.beginPath();
    g.moveTo(x0, 560);
    for (let x = x0; x <= x1; x += 12) g.lineTo(x, top(x));
    g.lineTo(x1, 560);
    g.fill();
    for (let k = 0; k < 40; k++) {
      const x = x0 + r() * w;
      const y = 380 + r() * 120;
      const l = 30 + r() * 80;
      curve(g, 'rgba(200,212,232,.12)', 1, x, y, x + l / 2, y - 2, x + l, y + 0.5);
    }
    for (let k = 0; k < 14; k++) {
      const x = x0 + r() * w;
      const y = 384 + r() * 110;
      ell(g, 'rgba(150,164,190,.3)', x, y, 40 + r() * 60, 5 + r() * 4);
    }
    soften(g, 1);
  }, sharp(0.6));

// The turned headwall (Dec 12): a plane from the closed front left of the mouth (PORTAL xa, za) to the cliff's foot at its right (xb, zb),
// drawn live through the floors' own perspective (Larchfall's `onFace`). Dec 12, later (Adrian: "it should look like im really entering
// the sewer", and like the train's cars, the inside unseen from outside): the arch stands where your path crosses the plane, sized to
// you, its crown the tunnel's; the plane left of it is in front of you, right of it behind. Two pictures, one size: `wall` (the cliff's
// rock, the old headwall of dressed stone with its corner quoins and right wing, the arch's ring, the coping and its snow, icicles,
// frozen ivy, roots, moss, the cut grate's stubs; the hole cut through) and `bore` (the dark in the hole, its right reveal, the rings
// going in). Its left end is the corner where the closed front (`frontArt`) meets it; its right end frays into the far cliff. Every
// number mine.
const P = M.PORTAL;
const FACE_Y = M.BANK[2];
// The closed front (Dec 12, later, Adrian's pick: like the train's cars): outside, the cliff over the tunnel and the near half of the
// headwall hide the inside; once you're through the arch they fade (`OPEN_S`), and come back as you go out. `setDrainYou` (client.js,
// sewer.js) says where you are. Mine: the fade's length, where it turns (a little past the arch's middle each way).
let openK = 0;
let openAt = null;
let you = null;
const OPEN_S = 0.35;
export function setDrainYou(x, y) {
  you = x === null || x === undefined ? null : [x, y];
}
function stepOpen(now) {
  const dt = openAt === null ? 0 : Math.min(0.1, Math.max(0, (now - openAt) / 1000));
  openAt = now;
  if (!you) return;
  if (you[0] < M.MOUTH - 8) openK = Math.min(1, openK + dt / OPEN_S);
  else if (you[0] > M.MOUTH + 4) openK = Math.max(0, openK - dt / OPEN_S);
}
// How much of the closed front shows: 1 outside, 0 inside, eased.
const shut = () => 1 - openK * openK * (3 - 2 * openK);
let faceSpr = null;
function faceSprites(q) {
  if (faceSpr?.q === q) return faceSpr;
  const { FW, FH, U } = P;
  const [AW, AJ] = P.ARCH;
  const HT = FH - P.HEAD;
  const AY = FH - AJ;
  const hole = (g) => {
    g.beginPath();
    g.moveTo(U - AW, FH + 4);
    g.lineTo(U - AW, AY);
    g.arc(U, AY, AW, Math.PI, 0);
    g.lineTo(U + AW, FH + 4);
    g.closePath();
  };
  const make = () => {
    const c = canvas(Math.ceil(FW * q), Math.ceil(FH * q));
    const g = c.getContext('2d');
    g.scale(q, q);
    return [c, g];
  };
  const [wall, g] = make();
  const r = seeded(7311);
  // The rock, the cliff's own tile; dark going up into the night; the face turned to the moon a little, cooler and lighter going right.
  cliffFace(g, -260, FH + 14 - 880, FW + 520, 0.8);
  g.fillStyle = vgrad(g, 0, FH, [[0, 'rgba(3,5,10,.92)'], [0.4, 'rgba(4,6,12,.5)'], [0.75, 'rgba(8,12,22,.3)'], [1, 'rgba(8,12,22,.45)']]);
  g.fillRect(0, 0, FW, FH);
  g.fillStyle = hgrad(g, 0, FW, [[0, 'rgba(2,3,6,.3)'], [0.3, 'rgba(2,3,6,.08)'], [1, 'rgba(160,184,224,.08)']]);
  g.fillRect(0, 0, FW, FH);
  // Snow on the rock's ledges over the headwall.
  for (let k = 0; k < 26; k++) {
    const u = 30 + r() * (FW - 60);
    const v = 40 + r() * (HT - 80);
    const l = 10 + r() * 30;
    fillPts(g, 'rgba(196,212,236,.5)', [[u - l, v + 2], [u - l * 0.4, v - 2.2], [u + l * 0.5, v - 1.6], [u + l, v + 2]]);
  }
  // Roots out of the rock's joints over the coping, down onto it.
  for (let k = 0; k < 12; k++) {
    const u = 10 + r() * (FW - 120);
    const v = HT - 20 - r() * 70;
    const len = HT + 6 - v;
    curve(g, r() < 0.5 ? 'rgba(52,40,30,.9)' : 'rgba(34,28,24,.95)', 1 + r() * 1.6, u, v, u + (r() - 0.5) * 14, v + len * 0.5, u + (r() - 0.5) * 18, HT + 6);
  }
  // The headwall: dressed stone from the corner at its left (the closed front's plane meets it there) to its right wing, sloping into the
  // snow and the rock.
  const stone = [[0, FH], [0, HT + 8], [FW - 96, HT + 8], [FW - 8, FH - 4], [FW - 4, FH]];
  g.save();
  g.beginPath();
  stone.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v)));
  g.closePath();
  g.clip();
  ashlar(g, 0, FW, HT, FH + 6, 7313, STONE, false);
  // The corner: quoins, long and short in turn, a shade lighter, the moon along their arrises.
  for (let v = HT + 8, k = 0; v < FH; v += 19, k++) {
    const w = k % 2 ? 16 : 28;
    g.fillStyle = rgb(blend(STONE.dark, STONE.mid, 0.35 + h2(k, 61) * 0.25));
    g.fillRect(0, v + 1, w, 17);
    g.fillStyle = 'rgba(200,216,240,.14)';
    g.fillRect(0, v + 1, w, 1.2);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(w - 1, v + 1, 1.2, 17);
  }
  // Damp under the coping, rust and soot running down, moss in the joints low down and under the coping.
  for (let k = 0; k < 12; k++) {
    const u = 10 + r() * (FW - 110);
    const h = 30 + r() * 80;
    g.fillStyle = vgrad(g, HT + 8, HT + 8 + h, [[0, 'rgba(6,8,10,.5)'], [1, 'rgba(6,8,10,0)']]);
    g.fillRect(u, HT + 8, 4 + r() * 12, h);
  }
  for (let k = 0; k < 80; k++) ell(g, r() < 0.5 ? 'rgba(40,58,42,.45)' : 'rgba(30,44,34,.5)', 4 + r() * (FW - 40), FH - 4 - r() * 26, 3 + r() * 6, 1.6 + r() * 2.4);
  for (let k = 0; k < 30; k++) ell(g, 'rgba(36,52,40,.4)', 4 + r() * (FW - 110), HT + 14 + r() * 16, 3 + r() * 7, 1.4 + r() * 2);
  g.fillStyle = hgrad(g, 0, FW, [[0, 'rgba(2,3,6,.35)'], [0.12, 'rgba(2,3,6,.08)'], [0.8, 'rgba(2,3,6,0)'], [1, 'rgba(2,3,6,.45)']]);
  g.fillRect(0, HT, FW, P.HEAD);
  cool(g, 0, HT, FW, P.HEAD, 0.45);
  g.restore();
  // The right wing's coping: a slab along its slope with snow on it.
  seg(g, '#3c3b42', 7, [[FW - 96, HT + 8], [FW - 9, FH - 6]]);
  seg(g, 'rgba(206,220,240,.85)', 3, [[FW - 96, HT + 4], [FW - 9, FH - 10]]);
  // The arch's ring: voussoirs, each its own shade, the keystone bigger, the moon on the right-hand ones; the jambs either side.
  const N = 15;
  for (let k = 0; k < N; k++) {
    const a0 = Math.PI + (k / N) * Math.PI + 0.012;
    const a1 = Math.PI + ((k + 1) / N) * Math.PI - 0.012;
    const key = k === (N - 1) / 2;
    const ro = AW + (key ? 24 : 16 + r() * 3);
    const tone = blend(STONE.dark, STONE.lit, 0.15 + r() * 0.3 + (key ? 0.15 : 0));
    fillPts(g, rgb(tone), [[U + Math.cos(a0) * AW, AY + Math.sin(a0) * AW], [U + Math.cos(a0) * ro, AY + Math.sin(a0) * ro], [U + Math.cos(a1) * ro, AY + Math.sin(a1) * ro], [U + Math.cos(a1) * AW, AY + Math.sin(a1) * AW]]);
    seg(g, `rgba(200,216,240,${(0.08 + 0.16 * (k / N)).toFixed(2)})`, 1.1, [[U + Math.cos(a0) * (ro - 0.6), AY + Math.sin(a0) * (ro - 0.6)], [U + Math.cos(a1) * (ro - 0.6), AY + Math.sin(a1) * (ro - 0.6)]]);
  }
  for (const d of [-1, 1])
    for (let v = AY, k = 0; v < FH; v += 15, k++) {
      const w = 13 + (k % 2) * 5;
      const u = d < 0 ? U - AW - w : U + AW;
      g.fillStyle = rgb(blend(STONE.dark, STONE.mid, 0.2 + h2(k, d + 5) * 0.3 + (d > 0 ? 0.15 : 0)));
      g.fillRect(u, v + 1, w, 13);
      g.fillStyle = 'rgba(200,216,240,.12)';
      g.fillRect(u, v + 1, w, 1.2);
    }
  // The hole, through.
  g.globalCompositeOperation = 'destination-out';
  hole(g);
  g.fillStyle = '#000';
  g.fill();
  g.globalCompositeOperation = 'source-over';
  // The grate still in the opening (Dec 12, Adrian: Parker cut only what he needed to get through, "leave 3 broken bars in the middle
  // only"): bars close set the full height, two flat cross bars; the middle three cut top and bottom and gone, the cross bars cut back
  // either side of the gap, their cut ends bright (Parker's, hours ahead; docs/story.md's ledger). The gap is where your path crosses.
  const BAR = 9;
  const top = (u) => AY - Math.sqrt(Math.max(0, AW * AW - (u - U) ** 2)) + 1;
  const GAP = BAR * 1.5 + 2;
  for (let du = -AW + 5; du <= AW - 5; du += BAR) {
    const u = U + du;
    const cut = Math.abs(du) < GAP;
    if (!cut) {
      seg(g, '#1f2226', 3, [[u, top(u)], [u, FH]]);
      seg(g, 'rgba(170,186,210,.35)', 0.9, [[u + 1, top(u) + 2], [u + 1, FH - 2]]);
      continue;
    }
    const t1 = top(u) + 7 + h2(du, 3) * 7;
    const b0 = FH - 6 - h2(du, 4) * 8;
    seg(g, '#1f2226', 3, [[u, top(u)], [u, t1]]);
    seg(g, '#1f2226', 3, [[u, FH], [u, b0]]);
    for (const y of [t1, b0]) ell(g, '#eef3fa', u, y, 1.6, 1);
  }
  for (const v of [AY + 8, FH - 34]) {
    const w = v < AY + 1 ? 0 : AW;
    for (const sd of [-1, 1]) {
      const a = U + sd * w;
      const b = U + sd * (GAP + 2 + h2(v, sd + 3) * 3);
      seg(g, '#1f2226', 3.4, [[a, v], [b, v + sd * 0.8]]);
      seg(g, 'rgba(170,186,210,.4)', 0.9, [[a, v - 1.4], [b, v - 1.4 + sd * 0.8]]);
      ell(g, '#eef3fa', b, v + sd * 0.8, 1.2, 1.6);
    }
  }
  // The coping: a thick slab, its top seen, a drift on it with a rounded shoulder, icicles off it in clusters.
  g.fillStyle = '#3c3b42';
  g.fillRect(0, HT, FW - 92, 12);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(0, HT + 10, FW - 92, 3);
  const crest = (u) => HT - 6 - Math.sin(((u + 10) / (FW - 70)) * Math.PI) * 5 - Math.max(0, Math.sin(u * 0.21 + 0.7)) * 3.2 - Math.max(0, Math.sin(u * 0.067 + 2.1)) * 2.4;
  g.fillStyle = '#a7b3ca';
  g.beginPath();
  g.moveTo(0, HT + 2);
  for (let u = 0; u <= FW - 80; u += 4) g.lineTo(u, crest(u));
  g.lineTo(FW - 80, HT + 3);
  g.closePath();
  g.fill();
  seg(g, 'rgba(235,242,252,.55)', 1.1, Array.from({ length: Math.floor((FW - 84) / 4) }, (_, i) => [2 + i * 4, crest(2 + i * 4) - 0.5]));
  g.save();
  g.translate(-M.MOUTH, 0);
  icicles(g, M.MOUTH + 4, M.MOUTH + FW - 86, () => HT + 13, 7321, 2);
  icicles(g, M.MOUTH + U - AW - 14, M.MOUTH + U + AW + 14, (x) => AY - Math.sqrt(Math.max(0, (AW + 16) ** 2 - (x - M.MOUTH - U) ** 2)) + 2, 7323, 1.6);
  g.restore();
  // Frozen ivy down from the coping: long over the stone either side, short over the ring so the way in stays clear.
  for (let k = 0; k < 22; k++) {
    const u0 = 4 + r() * (FW - 120);
    const over = Math.abs(u0 - U) < AW + 22;
    const len = over ? 10 + r() * 22 : 24 + r() * 80;
    const sw = (r() - 0.5) * 18;
    g.strokeStyle = '#0d1210';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(u0, HT + 10);
    g.bezierCurveTo(u0 + sw, HT + 10 + len * 0.3, u0 - sw, HT + 10 + len * 0.7, u0 + sw * 0.5, HT + 10 + len);
    g.stroke();
    for (let j = 0; j < len / 6; j++) {
      const t = j / (len / 6);
      const x = u0 + sw * 0.5 * t + (r() - 0.5) * 8;
      const y = HT + 12 + t * len;
      ell(g, r() < 0.5 ? '#121a16' : '#18221c', x, y, 2.6 + r() * 2, 1.6 + r() * 1.2);
      if (r() < 0.25) ell(g, 'rgba(206,220,240,.55)', x, y - 1.4, 1.6, 0.7);
    }
  }
  // Drifts banked against its foot, either side of the way in.
  for (const [u, w, h] of [[12, 34, 8], [U + AW + 30, 60, 9], [FW - 70, 110, 16]]) {
    ell(g, '#7e8aa2', u, FH + 2, w / 2, h);
    ell(g, 'rgba(220,230,246,.35)', u + w * 0.08, FH + 2 - h * 0.55, w * 0.3, h * 0.35);
  }
  // Its right end into the far cliff: the rock frays out over 110 to 220, wandering row by row; beside the wing it's cleared just past
  // the wing's slope, so the slope is the end there; by the coping 70, so the coping keeps its end.
  g.globalCompositeOperation = 'destination-out';
  for (let v = 0; v < HT - 24; v += 6) {
    const wv = 110 + 110 * vn(v / 90, 71) + 24 * vn(v / 17, 72);
    g.fillStyle = hgrad(g, FW - wv, FW - 4, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,.8)'], [1, '#000']]);
    g.fillRect(FW - wv, v, wv, 6.5);
  }
  g.fillStyle = hgrad(g, FW - 70, FW, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
  g.fillRect(FW - 70, HT - 24, 70, 38);
  for (let v = HT + 14; v < FH + 4; v += 4) {
    const a = Math.min(FW - 2, FW - 96 + clamp01((v - HT - 8) / (FH - 12 - HT)) * 88 + 5);
    g.fillStyle = hgrad(g, a - 2, a + 8, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
    g.fillRect(a - 2, v, FW + 6 - a, 4.5);
  }
  g.globalCompositeOperation = 'source-over';
  soften(g, 0.8);
  // The bore: the opening dark, its right reveal seen going in, lit cold off the snow at its mouth, rings going back, a lamp far in,
  // its floor wet with snow blown in.
  const [bore, b] = make();
  hole(b);
  b.fillStyle = '#040507';
  b.fill();
  b.save();
  hole(b);
  b.clip();
  b.fillStyle = hgrad(b, U - AW * 0.2, U + AW, [[0, 'rgba(60,70,90,0)'], [0.6, 'rgba(70,82,104,.35)'], [1, 'rgba(110,126,156,.5)']]);
  b.beginPath();
  b.moveTo(U + AW, FH + 2);
  b.lineTo(U + AW, AY);
  b.arc(U, AY, AW, 0, -0.9, true);
  b.lineTo(U + AW * 0.25, AY - AW * 0.3);
  b.lineTo(U + AW * 0.25, FH - 8);
  b.closePath();
  b.fill();
  for (let k = 1; k <= 5; k++) {
    const s = 1 - k * 0.14;
    const dx = -k * 8;
    b.strokeStyle = `rgba(80,74,70,${(0.4 - k * 0.06).toFixed(2)})`;
    b.lineWidth = 3 * s;
    b.beginPath();
    b.moveTo(U + dx - AW * s, FH - k * 3);
    b.lineTo(U + dx - AW * s, AY + k * 5);
    b.arc(U + dx, AY + k * 5, AW * s, Math.PI, 0);
    b.lineTo(U + dx + AW * s, FH - k * 3);
    b.stroke();
  }
  glow(b, '255,150,70', U - 26, AY + 14, 14, 0.14);
  b.fillStyle = vgrad(b, FH - 14, FH + 2, [[0, 'rgba(120,140,170,0)'], [1, 'rgba(170,190,220,.5)']]);
  b.fillRect(U - AW, FH - 14, AW * 2, 16);
  b.restore();
  soften(b, 0.6);
  faceSpr = { q, wall, bore };
  return faceSpr;
}
// A flat picture laid on a turned plane (larchfall.js's `onFace`), in a grid of cells (n along, m down), each its own affine piece:
// the face is tall enough to cross the vanishing height, where one strip's slope would step at its foot. pos(u, v) is on screen.
function onFace(g, img, q, W, H, n, m, pos) {
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const u0 = (W * i) / n;
      const u1 = (W * (i + 1)) / n;
      const v0 = (H * j) / m;
      const v1 = (H * (j + 1)) / m;
      const p = pos(u0, v0);
      const pu = pos(u1, v0);
      const pv = pos(u0, v1);
      const du = u1 - u0;
      const dv = v1 - v0;
      // A hair past each cell's far edges, so no seam shows.
      const eu = Math.min(0.7, W - u1);
      const ev = Math.min(0.7, H - v1);
      g.save();
      g.transform((pu[0] - p[0]) / du, (pu[1] - p[1]) / du, (pv[0] - p[0]) / dv, (pv[1] - p[1]) / dv, p[0], p[1]);
      g.drawImage(img, u0 * q, v0 * q, (du + eu) * q, (dv + ev) * q, 0, 0, du + eu, dv + ev);
      g.restore();
    }
}
const along = (u) => [P.xa + ((P.xb - P.xa) * u) / P.FW, P.za + ((P.zb - P.za) * u) / P.FW];
// The face's point u along it, h over the bank, seen from vx.
const faceAt = (vx, u, h) => {
  const [x, z] = along(u);
  return pr(vx, x, FACE_Y - h, z);
};
// part 'back': the bore (going with the closed front) and the plane right of the arch's middle, behind you; 'front': the plane left of
// it, in front of you, part of the closed front. Each with its stretch of the drift along the foot, none across the way in.
function drawFace(g, vx, part) {
  const k = shut();
  const q = sharp(0.9);
  const S = faceSprites(q);
  const pos = (u, v) => faceAt(vx, u, P.FH - v);
  if (part === 'back' && k > 0) {
    g.globalAlpha = k;
    onFace(g, S.bore, q, P.FW, P.FH, 12, 7, pos);
    g.globalAlpha = 1;
  }
  const X = faceAt(vx, P.U, 0)[0];
  g.save();
  g.beginPath();
  if (part === 'back') g.rect(X, -1e5, 1e5, 2e5);
  else g.rect(X - 1e5, -1e5, 1e5, 2e5);
  g.clip();
  if (part === 'front') {
    // The near half: over the tunnel's crown it always stays; under it, the way in, it goes with the closed front.
    const H = FACE_Y - M.TUNNEL_TOP;
    const a = faceAt(vx, -4, H);
    const b = faceAt(vx, P.U + 4, H);
    g.save();
    g.beginPath();
    g.moveTo(a[0], -1e5);
    g.lineTo(b[0], -1e5);
    g.lineTo(b[0], b[1]);
    g.lineTo(a[0], a[1]);
    g.closePath();
    g.clip();
    onFace(g, S.wall, q, P.FW, P.FH, 12, 7, pos);
    g.restore();
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.lineTo(b[0], 1e5);
    g.lineTo(a[0], 1e5);
    g.closePath();
    g.clip();
    g.globalAlpha = k;
  }
  onFace(g, S.wall, q, P.FW, P.FH, 12, 7, pos);
  const [AW] = P.ARCH;
  for (const [u0, u1] of [[0, P.U - AW - 2], [P.U + AW + 2, P.FW]]) {
    const top = [];
    const foot = [];
    const n = Math.max(2, Math.round((u1 - u0) / 15));
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      // Tapered to nothing at the way in and at the wing's end.
      const t = Math.min(1, i / 2, (n - i) / 3);
      foot.push(faceAt(vx, u, -1));
      top.push(faceAt(vx, u, (4 + 3 * Math.sin(u * 0.11) + 2 * Math.sin(u * 0.04)) * t));
    }
    fillPts(g, 'rgba(170,186,212,.9)', [...top, ...foot.reverse()]);
    seg(g, 'rgba(236,244,252,.7)', 1, top);
  }
  g.restore();
}
// The closed front (Dec 12, later): the cliff over the tunnel, on the plane the turned headwall starts from (FRONT_Z), from past the
// vault's end to the corner. Its right end the headwall's left wing, sloping into the snow; along its foot a drift, shrubs and dead grass
// in it; roots and a few shrubs on its ledges. Fades with `shut`.
const COVER_X = [M.HEAD - 320, P.xa];
const frontArt = () =>
  baked('od-cover', [COVER_X[0], -1000, COVER_X[1] - COVER_X[0] + 1, FACE_Y + 1040], (g) => {
    const [x0, x1] = COVER_X;
    const w = x1 - x0;
    const top = FACE_Y - P.FH;
    g.fillStyle = '#05070d';
    g.fillRect(x0, -1000, w + 1, FACE_Y + 1000);
    g.save();
    g.beginPath();
    g.rect(x0, -420, w + 1, FACE_Y + 420);
    g.clip();
    cliffFace(g, x0 - 300, FACE_Y + 14 - 880, w + 560, 0.8);
    g.restore();
    g.fillStyle = vgrad(g, -1000, FACE_Y, [[0, 'rgba(3,5,10,.97)'], [(top + 1000) / (FACE_Y + 1000), 'rgba(3,5,10,.92)'], [0.82, 'rgba(4,6,12,.5)'], [0.94, 'rgba(8,12,22,.3)'], [1, 'rgba(8,12,22,.45)']]);
    g.fillRect(x0, -1000, w + 1, FACE_Y + 1000);
    // Facing you, away from the moon: a shade darker than the turned face, darker still going left, into the vault's dark.
    g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(2,3,6,.6)'], [0.7, 'rgba(2,3,6,.2)'], [1, 'rgba(2,3,6,.12)']]);
    g.fillRect(x0, -1000, w + 1, FACE_Y + 1000);
    const r = seeded(7351);
    for (let k = 0; k < 40; k++) {
      const x = x0 + r() * w;
      const y = -360 + r() * 640;
      const l = 10 + r() * 30;
      fillPts(g, 'rgba(196,212,236,.4)', [[x - l, y + 2], [x - l * 0.4, y - 2.2], [x + l * 0.5, y - 1.6], [x + l, y + 2]]);
    }
    for (let k = 0; k < 14; k++) {
      const x = x0 + r() * w;
      const y = -200 + r() * 420;
      const len = 30 + r() * 70;
      curve(g, r() < 0.5 ? 'rgba(52,40,30,.85)' : 'rgba(34,28,24,.9)', 1 + r() * 1.5, x, y, x + (r() - 0.5) * 16, y + len * 0.5, x + (r() - 0.5) * 22, y + len);
    }
    // The headwall's left wing, round the corner: dressed stone sloping from the coping's height into the snow, a coping on its slope.
    const HT = FACE_Y - P.HEAD + 8;
    const wing = [[x1 + 1, FACE_Y], [x1 + 1, HT], [x1 - 30, HT], [x1 - 130, FACE_Y]];
    g.save();
    g.beginPath();
    wing.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.clip();
    ashlar(g, x1 - 140, x1 + 2, HT - 8, FACE_Y + 6, 7353, STONE, false);
    g.fillStyle = hgrad(g, x1 - 140, x1, [[0, 'rgba(2,3,6,.5)'], [1, 'rgba(2,3,6,.25)']]);
    g.fillRect(x1 - 140, HT - 8, 142, FACE_Y - HT + 16);
    for (let k = 0; k < 24; k++) ell(g, 'rgba(36,52,40,.45)', x1 - 120 + r() * 120, FACE_Y - 4 - r() * 24, 3 + r() * 5, 1.4 + r() * 2);
    cool(g, x1 - 140, HT - 8, 142, FACE_Y - HT + 16, 0.45);
    g.restore();
    seg(g, '#3c3b42', 7, [[x1 - 30, HT], [x1 - 126, FACE_Y - 4]]);
    seg(g, 'rgba(206,220,240,.85)', 3, [[x1 - 30, HT - 4], [x1 - 126, FACE_Y - 8]]);
    g.fillStyle = '#3c3b42';
    g.fillRect(x1 - 32, HT - 8, 34, 12);
    ell(g, '#a7b3ca', x1 - 14, HT - 9, 20, 4);
    // Shrubs and dead grass in the drift along its foot; the drift itself, lumpy, lit on its top.
    for (let x = x0 + 20 + r() * 40; x < x1 - 30; x += 60 + r() * 110) bush(g, x, FACE_Y + 2, 30 + r() * 40, 18 + r() * 22, r() < 0.5 ? '#0b1018' : '#0d131c', r, { lit: 0.06, snow: 'rgba(170,186,214,.45)', snowK: 0.5 });
    for (let x = x0 + 8; x < x1 - 20; x += 5 + r() * 9) {
      const h = 6 + r() * 14;
      curve(g, r() < 0.5 ? 'rgba(110,98,74,.75)' : 'rgba(84,76,60,.8)', 0.9, x, FACE_Y + 1, x + (r() - 0.5) * 4, FACE_Y - h * 0.6, x + (r() - 0.3) * 7, FACE_Y - h);
    }
    const drift = (x) => FACE_Y - 6 - 4 * vn(x / 40, 81) - 3 * vn(x / 11, 82);
    g.fillStyle = vgrad(g, FACE_Y - 16, FACE_Y + 4, [[0, '#c4d0e4'], [0.5, '#93a2bd'], [1, '#6c7a94']]);
    g.beginPath();
    g.moveTo(x0, FACE_Y + 4);
    for (let x = x0; x <= x1 + 1; x += 6) g.lineTo(x, drift(x));
    g.lineTo(x1 + 1, FACE_Y + 4);
    g.closePath();
    g.fill();
    seg(g, 'rgba(240,246,252,.6)', 1, Array.from({ length: Math.floor(w / 6) }, (_, i) => [x0 + i * 6, drift(x0 + i * 6) - 0.5]));
    // Its left end into the dark past the vault's end: nobody outside sees that far.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, x0, x0 + 160, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x0, -1000, 160, FACE_Y + 1040);
    g.globalCompositeOperation = 'source-over';
  }, sharp(0.7));
// Dec 12, later: only the tunnel's own shape opens (a window from its crown, `roof`, down past the floor); the rock over the crown
// stays, so nothing is cut through the cliff or the headwall. The crown's lip shows as it opens.
function drawCover(g, vx, l, road, right) {
  // Only near it (Dec 12, later: checked only against l, it was baked, evicted as far and baked again every frame left of the mouth).
  if (l > P.xa + 40 || right < COVER_X[0] - 200) return;
  const k = shut();
  const [x0, x1] = COVER_X;
  const crown = (dir) => {
    for (let x = dir > 0 ? x0 - 2 : x1 + 2; dir > 0 ? x <= x1 + 2 : x >= x0 - 2; x += dir * 12) g.lineTo(x, roof(road, Math.min(x, x1)));
  };
  onPlane(g, vx, M.FRONT_Z, () => {
    const e = frontArt();
    g.save();
    g.beginPath();
    g.moveTo(x0 - 2, -1100);
    g.lineTo(x1 + 2, -1100);
    crown(-1);
    g.closePath();
    g.clip();
    put(g, e);
    g.restore();
    if (k > 0) {
      g.save();
      g.beginPath();
      g.moveTo(x0 - 2, FACE_Y + 80);
      crown(1);
      g.lineTo(x1 + 2, FACE_Y + 80);
      g.closePath();
      g.clip();
      g.globalAlpha = k;
      put(g, e);
      g.restore();
    }
    if (k < 1) {
      g.globalAlpha = 1 - k;
      for (let x = x0 + 160; x < x1; x += 14) fillPts(g, rgb(blend(STONE.dark, STONE.mid, 0.2 + h2(x, 8) * 0.3)), [[x + 1, roof(road, x) - 12], [x + 13, roof(road, x + 14) - 12], [x + 13, roof(road, x + 14) + 1], [x + 1, roof(road, x) + 1]]);
      g.globalAlpha = 1;
    }
  });
}
// The snow heaped over the corner's foot where the closed front and the headwall's left jamb stand at the walk's edge.
const cornerDrift = () =>
  sprite('od-cornerdrift', [-110, -16, 160, 36], (g) => {
    // Dec 12, later: small, its body fading out fast, so it reads as snow at the corner's foot, not a slab over the walk's face.
    const top = (x) => -4 - 4 * vn(x / 24, 84) - 2 * vn(x / 8, 85);
    const t = (x) => Math.min(1, (x + 110) / 40, (50 - x) / 30);
    g.fillStyle = vgrad(g, -12, 16, [[0, '#c8d4e8'], [0.35, '#9aaac4'], [0.75, 'rgba(90,106,138,.45)'], [1, 'rgba(60,74,104,0)']]);
    g.beginPath();
    g.moveTo(-110, 2);
    for (let x = -110; x <= 50; x += 4) g.lineTo(x, top(x) * t(x));
    for (let x = 50; x >= -110; x -= 5) g.lineTo(x, (4 + 10 * t(x)) * t(x) + 1.5 * Math.sin(x * 0.3));
    g.closePath();
    g.fill();
    seg(g, 'rgba(244,248,253,.55)', 1, Array.from({ length: 36 }, (_, i) => [-100 + i * 4, top(-100 + i * 4) * t(-100 + i * 4) + 0.5]));
  });
// The bank's plants (Dec 12, later, Adrian: more foliage): dead grass, bramble and small snowy shrubs along its back edge (behind you)
// and low tufts along its front (over your feet), clear of the way in and the start.
const bankPlants = (front) =>
  baked(front ? 'od-plantsF' : 'od-plantsB', [M.MOUTH + 30, FACE_Y - 70, M.BANK[1] - M.MOUTH - 30, 80], (g) => {
    const r = seeded(front ? 7361 : 7363);
    const x0 = M.MOUTH + (front ? 60 : 70);
    const x1 = M.ROCKS - 40;
    const y = FACE_Y;
    for (let x = x0; x < x1; x += (front ? 26 : 14) + r() * (front ? 60 : 30)) {
      const t = r();
      if (!front && t < 0.22) bush(g, x, y + 2, 18 + r() * 26, 12 + r() * 16, r() < 0.5 ? '#1a2230' : '#1d2636', r, { lit: 0.14, snow: 'rgba(196,210,234,.6)', snowK: 0.6 });
      else if (!front && t < 0.36) {
        // Bramble: a few arching canes, thorny, a frost on the top.
        for (let j = 0; j < 4; j++) {
          const h = 10 + r() * 16;
          const w = 8 + r() * 16;
          curve(g, 'rgba(58,40,36,.9)', 1.1, x, y, x + w * 0.3, y - h, x + w, y - h * 0.3);
          ell(g, 'rgba(220,230,246,.5)', x + w * 0.35, y - h * 0.78, 2, 0.8);
        }
      } else {
        const n = front ? 4 + Math.floor(r() * 4) : 5 + Math.floor(r() * 6);
        for (let j = 0; j < n; j++) {
          const h = (front ? 4 : 7) + r() * (front ? 7 : 14);
          const bx = x + (r() - 0.5) * 8;
          curve(g, r() < 0.5 ? 'rgba(120,108,82,.8)' : 'rgba(92,84,66,.85)', 0.9, bx, y + 1, bx + (r() - 0.5) * 3, y - h * 0.6, bx + (r() - 0.3) * 7, y - h);
        }
        ell(g, 'rgba(210,222,240,.7)', x, y, 6 + r() * 4, 1.6);
      }
    }
  }, sharp(0.8));
// Close to the lens (Dec 12, later, his pick: a near frame): a few dark snowy bushes low along the bank, on a plane far in front, under
// the floor's edge so they never hide you.
const NEAR_Z = -260;
const NEAR_AT = [M.MOUTH + 300, M.MOUTH + 760, M.MOUTH + 1160];
const nearBush = (i) =>
  sprite(`od-near${i}`, [-140, -70, 280, 80], (g) => {
    const r = seeded(7371 + i);
    for (let k = 0; k < 5; k++) bush(g, -90 + k * 45 + r() * 20, 6, 70 + r() * 50, 40 + r() * 34, '#04060b', r, { lit: 0.03, snow: 'rgba(120,136,168,.35)', snowK: 0.35 });
  });
function drawNear(g, vx, l, right) {
  const s = sOf(NEAR_Z);
  NEAR_AT.forEach((x, i) => {
    const px = vx + (x - vx) * s;
    if (px + 200 < l || px - 200 > right) return;
    onPlane(g, vx, NEAR_Z, () => stamp(g, nearBush(i), x, FACE_Y - 70));
  });
}
// The rock over the tunnel's last stretch, on the vault's plane: the cliff the tunnel was cut through, going into the vault's brick.
const overArt = (road) => {
  const x0 = P.xa - 360;
  const x1 = P.xa + 30;
  return baked('od-over', [x0, -1000, x1 - x0, 1240], (g) => {
    g.save();
    g.beginPath();
    g.moveTo(x0, -560);
    for (let x = x0; x <= x1; x += 4) g.lineTo(x, roof(road, x) - 2);
    g.lineTo(x1, -560);
    g.closePath();
    g.clip();
    g.fillStyle = '#0a0e16';
    g.fillRect(x0, -1000, x1 - x0, 1240);
    cliffFace(g, x0 - 200, 214 - 880, x1 - x0 + 400, 0.8);
    g.fillStyle = vgrad(g, -1000, 240, [[0, 'rgba(3,5,10,.95)'], [0.6, 'rgba(4,6,12,.55)'], [1, 'rgba(4,6,12,.35)']]);
    g.fillRect(x0, -1000, x1 - x0, 1240);
    cool(g, x0, -1000, x1 - x0, 1240, 0.45);
    g.restore();
    // The tunnel's crown cut in it: a lip of stone along the underside, icicles off it.
    for (let x = x0; x < x1; x += 14) fillPts(g, rgb(blend(STONE.dark, STONE.mid, 0.2 + h2(x, 8) * 0.3)), [[x + 1, roof(road, x) - 12], [x + 13, roof(road, x + 14) - 12], [x + 13, roof(road, x + 14) + 1], [x + 1, roof(road, x) + 1]]);
    icicles(g, x0, x1, (x) => roof(road, x) + 1, 7331, 1.4);
    // Into the vault's brick on its left: faded over 200.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, x0, x0 + 200, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x0, -1000, 200, 1240);
    g.globalCompositeOperation = 'source-over';
  }, sharp(0.8));
};
// The drift over the sill's end where the bank begins: a long lumpy mound, lit on its crest, its lip pillowed over the face's top.
const seamDrift = () =>
  sprite('od-seam', [-110, -24, 220, 60], (g) => {
    // Dec 12: lower and in the bank top's own whites; brighter and taller it read as a pasted blob on the sill.
    const top = (x) => -2.5 - 2.5 * Math.cos((x / 110) * Math.PI * 0.5) ** 2 - 1 * Math.sin(x * 0.11) - 0.8 * Math.sin(x * 0.27 + 1);
    g.fillStyle = vgrad(g, -14, 30, [[0, '#d6e0ef'], [0.35, '#b4c3db'], [0.7, '#8696b4'], [1, 'rgba(60,74,104,0)']]);
    g.beginPath();
    g.moveTo(-108, 6);
    for (let x = -108; x <= 108; x += 4) g.lineTo(x, top(x) * Math.min(1, (108 - Math.abs(x)) / 30));
    g.lineTo(108, 6);
    // Its underside comes up to meet its top at both ends (Dec 12: they stood 8 tall, ruled).
    for (let x = 108; x >= -108; x -= 6) g.lineTo(x, (8 + 6 * Math.cos((x / 108) * Math.PI * 0.5) + 1.5 * Math.sin(x * 0.2)) * Math.min(1, (108 - Math.abs(x)) / 40));
    g.closePath();
    g.fill();
    seg(g, 'rgba(250,252,255,.45)', 1, Array.from({ length: 40 }, (_, i) => {
      const x = -80 + i * 4;
      return [x, top(x) * Math.min(1, (108 - Math.abs(x)) / 30) + 0.6];
    }));
  });
// The rock pile that ends the bank on the right: boulders fallen off the cliff, stacked, snow on them, a fir behind.
const rocksArt = () =>
  sprite('od-rocks', [-180, -240, 360, 262], (g) => {
    fir(g, 50, -60, 150, '#080c15', 'rgba(130,146,180,.3)');
    const r = seeded(7341);
    for (const [x, y, w, h] of [[-80, 0, 120, 92], [40, 0, 110, 120], [-20, -86, 96, 80], [70, -112, 70, 64], [-110, -60, 60, 50]]) {
      g.fillStyle = vgrad(g, y - h, y, [[0, '#3a4352'], [0.6, '#232a36'], [1, '#141920']]);
      // All the way round, its belly rounding under into the snow (Dec 12: a half dome on a box read as a block, its sides ruled).
      g.beginPath();
      for (let k = 0; k < 20; k++) {
        const a = Math.PI + (k / 20) * TAU;
        const rr = 1 + (r() - 0.5) * 0.16;
        const below = Math.sin(a) > 0;
        g.lineTo(x + Math.cos(a) * (w / 2) * rr * (below ? 0.94 : 1), Math.min(y + 4, y - h / 2 + Math.sin(a) * (h / 2) * rr * (below ? 1.1 : 1)));
      }
      g.closePath();
      g.fill();
      // Its shaded underside, the light off the snow just at the rim.
      g.save();
      g.clip();
      g.fillStyle = vgrad(g, y - h * 0.35, y, [[0, 'rgba(6,8,14,0)'], [1, 'rgba(6,8,14,.55)']]);
      g.fillRect(x - w, y - h, w * 2, h);
      g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, 'rgba(4,6,12,.35)'], [0.4, 'rgba(4,6,12,0)'], [1, 'rgba(140,160,200,.06)']]);
      g.fillRect(x - w, y - h, w * 2, h);
      g.restore();
      g.fillStyle = 'rgba(160,184,224,.1)';
      g.beginPath();
      g.ellipse(x + w * 0.15, y - h * 0.7, w * 0.3, h * 0.2, -0.3, 0, TAU);
      g.fill();
      // Its cap of snow, lumpy, lit.
      g.fillStyle = '#b8c6dc';
      g.beginPath();
      for (let k = 0; k <= 10; k++) {
        const a = Math.PI + 0.35 + (k / 10) * (Math.PI - 0.7);
        g.lineTo(x + Math.cos(a) * (w / 2) * 0.9, y - h / 2 + Math.sin(a) * (h / 2) * 0.98 - 3 - Math.max(0, Math.sin(k * 2.1)) * 3);
      }
      for (let k = 10; k >= 0; k--) {
        const a = Math.PI + 0.35 + (k / 10) * (Math.PI - 0.7);
        g.lineTo(x + Math.cos(a) * (w / 2) * 0.86, y - h / 2 + Math.sin(a) * (h / 2) * 0.8 + 3);
      }
      g.fill();
    }
    for (const [x, w] of [[-120, 80], [-40, 110], [60, 130], [130, 60]]) {
      ell(g, '#8f9db6', x, 4, w / 2, 11);
      ell(g, 'rgba(230,238,250,.4)', x + 6, -1, w * 0.3, 3);
    }
  });
// ---------- The floors: mossart.js blocks, the drains' brick, the mouth's old stone, stepping stones, the Boss's crates ----------
const nearMouth = (p) => p.x1 > M.SNOW_TO;
function walkFace(g, p, xa, xb, foot) {
  brickFace(g, p, xa, xb, foot);
  frost(g, xa, xb, p.y + 10, WATER - 10, p.x0 + 1, 1);
  g.fillStyle = vgrad(g, WATER - 60, WATER + 4, [[0, 'rgba(10,16,22,0)'], [0.3, 'rgba(10,16,22,.5)'], [1, 'rgba(6,10,14,.85)']]);
  g.fillRect(xa, WATER - 60, xb - xa, foot - WATER + 66);
  cool(g, xa, p.y - 14, xb - xa, foot - p.y + 20, 0.6);
  snowLip(g, xa, xb, () => p.y + 1, p.x0 + 9);
}
function walkTop(g, p) {
  brickTop(g, p);
  cool(g, p.x0, 0, p.w, D, 0.58);
  snowTop(g, p.x0 - 2, p.x1 + 2, D, p.x0 + 13);
}
// The mouth's sill and the stepping stones: older cut stone, worn round.
function stoneFace(g, p, xa, xb, foot) {
  ashlar(g, xa, xb, p.y - 12, foot + 6, (p.x0 % 97) + 3, STONE, false);
  const r = seeded(p.x0 + 23);
  for (let x = xa + r() * 60; x < xb; x += 70 + r() * 120) glow(g, r() < 0.5 ? '2,3,6' : '120,140,170', x, p.y + 50 + r() * 90, 40 + r() * 50, 0.24, 60);
  g.fillStyle = vgrad(g, p.y + 40, Math.min(foot, WATER), [[0, 'rgba(2,3,6,0)'], [1, 'rgba(2,3,6,.7)']]);
  g.fillRect(xa, p.y + 40, xb - xa, foot - p.y - 34);
  g.fillStyle = vgrad(g, WATER - 50, WATER + 4, [[0, 'rgba(10,16,22,0)'], [0.3, 'rgba(10,16,22,.5)'], [1, 'rgba(6,10,14,.85)']]);
  g.fillRect(xa, WATER - 50, xb - xa, foot - WATER + 56);
  frost(g, xa, xb, p.y + 6, WATER - 8, p.x0 + 3, 1.3);
  trimTop(g, () => p.y, xa, xb);
  lip(g, () => p.y, xa, xb, 'slate', p.x0, { k: 0.9 });
  snowLip(g, xa, xb, () => p.y + 1, p.x0 + 19);
}
function stoneTop(g, p) {
  const a = p.x0;
  const b = p.x1;
  const T = D;
  const r = seeded(a * 7 + b + 11);
  g.save();
  g.beginPath();
  g.rect(a - 2, 0, b - a + 4, T);
  g.clip();
  g.fillStyle = vgrad(g, 0, T, [[0, '#2a3038'], [0.45, '#4c5560'], [1, '#76808c']]);
  g.fillRect(a - 2, 0, b - a + 4, T);
  for (let row = 0; row < 2; row++) {
    const y0 = row * (T / 2);
    for (let x = a - r() * 40; x < b; ) {
      const w = 34 + r() * 40;
      const tone = blend([60, 68, 78], [130, 140, 152], 0.2 + r() * 0.4 + row * 0.3);
      fillPts(g, rgb(tone), [[x + 1.2, y0 + 1], [x + w - 1.2, y0 + 1], [x + w - 1.2, y0 + T / 2 - 1], [x + 1.2, y0 + T / 2 - 1]]);
      seg(g, rgb(STONE.sun, 0.3), 0.8, [[x + 2, y0 + T / 2 - 1.4], [x + w - 2, y0 + T / 2 - 1.4]]);
      x += w;
    }
  }
  g.fillStyle = vgrad(g, 0, 10, [[0, 'rgba(4,5,8,.6)'], [1, 'rgba(4,5,8,0)']]);
  g.fillRect(a - 2, 0, b - a + 4, 10);
  g.restore();
  snowTop(g, a - 2, b + 2, T, a + 29);
}
// A crate of the Boss's: framed boards, iron bands, his crown stencilled (sunk in the timber, not a sticker), lashed down.
function crateFace(g, p, xa, xb, foot) {
  const { x0, x1, y } = p;
  g.fillStyle = WOOD[1];
  g.fillRect(xa, y - 4, xb - xa, foot - y + 6);
  for (let cy = y; cy < foot - 2; cy += M.CH) {
    const r = seeded(x0 * 3 + cy);
    // Boards, each its own tone, the grain in long soft streaks.
    for (let by = cy + 4, n = 0; by < cy + M.CH - 4; by += 9, n++) {
      g.fillStyle = WOOD[2 + ((n + Math.floor(r() * 2)) % 2)];
      g.fillRect(x0 + 3, by, x1 - x0 - 6, 8.2);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(x0 + 3, by + 7.6, x1 - x0 - 6, 1);
      for (let k = 0; k < 3; k++) seg(g, 'rgba(255,236,206,.06)', 0.6, [[x0 + 6 + r() * 10, by + 2 + r() * 4], [x1 - 6 - r() * 10, by + 2 + r() * 4]]);
    }
    // The frame and its diagonal brace.
    g.fillStyle = WOOD[3];
    for (const [fx, fy, fw, fh] of [[x0, cy, x1 - x0, 5], [x0, cy + M.CH - 5, x1 - x0, 5], [x0, cy, 5, M.CH], [x1 - 5, cy, 5, M.CH]]) g.fillRect(fx, fy, fw, fh);
    g.strokeStyle = WOOD[3];
    g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(x0 + 5, cy + M.CH - 6);
    g.lineTo(x1 - 5, cy + 6);
    g.stroke();
    seg(g, 'rgba(255,236,206,.12)', 0.8, [[x0 + 1, cy + 1], [x1 - 1, cy + 1]]);
    // Iron corner plates with their nails.
    for (const [ix, iy] of [[x0, cy], [x1 - 9, cy], [x0, cy + M.CH - 9], [x1 - 9, cy + M.CH - 9]]) {
      g.fillStyle = IRON[2];
      g.fillRect(ix, iy, 9, 9);
      ell(g, IRON[4], ix + 4.5, iy + 4.5, 1, 1);
    }
    // His crown, stencilled and worn.
    if (r() < 0.7) {
      const cx = (x0 + x1) / 2 + (r() - 0.5) * 6;
      const ky = cy + M.CH / 2 + 2;
      g.fillStyle = 'rgba(16,12,10,.55)';
      g.beginPath();
      g.moveTo(cx - 9, ky + 4);
      g.lineTo(cx - 9, ky - 3);
      g.lineTo(cx - 5, ky + 1);
      g.lineTo(cx, ky - 6);
      g.lineTo(cx + 5, ky + 1);
      g.lineTo(cx + 9, ky - 3);
      g.lineTo(cx + 9, ky + 4);
      g.closePath();
      g.fill();
    }
  }
  cool(g, xa, y - 4, xb - xa, foot - y + 6, 0.45);
  g.fillStyle = vgrad(g, y, foot, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(2,3,6,.35)']]);
  g.fillRect(xa, y, xb - xa, foot - y);
}
function crateTop(g, p) {
  const T = D;
  g.fillStyle = vgrad(g, 0, T, [[0, WOOD[1]], [1, WOOD[3]]]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, T);
  for (let x = p.x0 + 4; x < p.x1 - 2; x += 9) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x, 0, 1, T);
  }
  g.fillStyle = WOOD[4];
  g.fillRect(p.x0, T - 3, p.w, 3);
  cool(g, p.x0 - 2, 0, p.w + 4, T, 0.4);
  // The top crate's lid prised a hair off true (Dec 6, his: Parker's, subtle).
  if (p.y < 340) seg(g, 'rgba(0,0,0,.6)', 1.2, [[p.x0 + 2, T * 0.62], [p.x1 - 3, T * 0.5]]);
  snowTop(g, p.x0 - 2, p.x1 + 2, T, p.x0 + 41);
}
// The bank outside (Dec 12): frozen earth and the cliff's fallen rock under a deep snow, its lip pillowed over; on top, snow all the way,
// your way along it trodden into a darker path with his prints.
function bankFace(g, p, xa, xb, foot) {
  // Its lit shoulder, then the face falling away into the dark of the drop, a few faint slabs of rock showing through the snow.
  const face = vgrad(g, p.y - 4, foot, [[0, '#2c3446'], [0.12, '#1f2638'], [0.35, '#121826'], [1, '#04060a']]);
  g.fillStyle = face;
  g.fillRect(xa, p.y - 4, xb - xa, foot - p.y + 6);
  // Its first stretch: the sill's dressed stone running on under the snow, going into the bank's rock (no join of its own).
  const SW = 150;
  if (xa < p.x0 + SW) {
    const b = Math.min(xb, p.x0 + SW);
    g.save();
    g.beginPath();
    g.rect(xa, p.y - 12, b - xa, foot - p.y + 18);
    g.clip();
    stoneFace(g, { ...p, x0: M.SILL[0], x1: p.x0 + SW }, xa, b, foot);
    g.restore();
    for (let x = p.x0; x < b; x += 6) {
      g.globalAlpha = clamp01((x - p.x0) / SW) ** 1.4;
      g.fillStyle = face;
      g.fillRect(x, p.y - 4, 6.4, foot - p.y + 6);
    }
    g.globalAlpha = 1;
  }
  const r = seeded(p.x0 + 61);
  // Dec 12: faint blobs read as blur; now the rock under the snow in slabs, a lit top edge, snow lodged on it, dark under.
  for (let x = xa + r() * 60; x < xb; x += 70 + r() * 120) {
    if (x < p.x0 + SW) continue;
    const w = 30 + r() * 60;
    const y = p.y + 18 + r() * 46;
    const h = 14 + r() * 26;
    const k = (r() - 0.5) * 6;
    const pts = [[x, y + k], [x + w * 0.3, y - 3], [x + w * 0.75, y - 2 - k * 0.5], [x + w, y + 3], [x + w * 0.92, y + h], [x + w * 0.1, y + h * 0.85]];
    fillPts(g, 'rgba(36,44,60,.55)', pts);
    fillPts(g, 'rgba(4,6,10,.35)', [[x + w * 0.1, y + h * 0.5], [x + w * 0.95, y + h * 0.55], [x + w * 0.92, y + h], [x + w * 0.1, y + h * 0.85]]);
    seg(g, 'rgba(150,170,206,.3)', 1.1, pts.slice(0, 4));
    fillPts(g, 'rgba(176,192,220,.55)', [[x + w * 0.12, y - 1], [x + w * 0.3, y - 5], [x + w * 0.62, y - 4], [x + w * 0.8, y - 1]]);
    fillPts(g, 'rgba(2,3,6,.25)', [[x + w * 0.1, y + h * 0.85], [x + w * 0.92, y + h], [x + w * 0.8, y + h + 6], [x + w * 0.2, y + h + 5]]);
  }
  frost(g, xa, xb, p.y + 6, p.y + 60, p.x0 + 5, 1.1);
  // The lip: a deep pillow of snow curling over the edge, its shade under it.
  for (let x = xa; x < xb; x += 2) {
    const h = 5 + 2.5 * vn(x / 26, 64) + 1.5 * vn(x / 7, 65);
    // From 4 over the line, as the face's fill: started lower, a ruled dark hairline showed along the edge (Dec 12).
    g.fillStyle = vgrad(g, p.y - 4, p.y + h + 2, [[0, 'rgba(236,244,252,.97)'], [0.6, 'rgba(190,206,228,.92)'], [1, 'rgba(110,130,166,.6)']]);
    g.fillRect(x, p.y - 4, 2.4, h + 6);
    g.fillStyle = 'rgba(20,30,50,.3)';
    g.fillRect(x, p.y + h + 2, 2.4, 4);
  }
}
function bankTop(g, p) {
  const T = D;
  g.fillStyle = vgrad(g, 0, T, [[0, '#9aabc6'], [0.5, '#c4d2e6'], [1, '#e2eaf6']]);
  g.fillRect(p.x0 - 2, 0, p.w + 4, T);
  // Wind ripples across it, a few lumps, the trodden way along its middle.
  const r = seeded(p.x0 + 67);
  for (let k = 0; k < p.w / 30; k++) {
    const x = p.x0 + r() * p.w;
    const y = 2 + r() * (T - 4);
    curve(g, 'rgba(110,130,168,.18)', 0.8, x, y, x + 12, y - 1, x + 26 + r() * 20, y + 0.4);
  }
  // The way along it trodden flatter and greyer, soft at its edges.
  g.fillStyle = vgrad(g, T * 0.3, T * 0.72, [[0, 'rgba(80,98,132,0)'], [0.4, 'rgba(80,98,132,.2)'], [0.6, 'rgba(80,98,132,.2)'], [1, 'rgba(80,98,132,0)']]);
  g.fillRect(p.x0, T * 0.3, p.w, T * 0.42);
  for (let i = 0; i < p.w / 7; i++) ell(g, 'rgba(255,255,255,.75)', p.x0 + r() * p.w, r() * T, 0.7, 0.5);
}
let PIECES = null;
let piecesOf_ = null;
function pieces(road) {
  if (piecesOf_ === road) return PIECES;
  piecesOf_ = road;
  const spots = [...road.checks, ...road.foes, ...(road.chests ?? []), { x: M.TROLLEY, y: 420 }];
  PIECES = road.platforms
    .filter((pl) => ['walk', 'culvert', 'step', 'shaft', 'sill', 'stone', 'ledge', 'crate', 'bank'].includes(pl.dr))
    .map((pl) => {
      const crate = pl.dr === 'crate';
      const stone = pl.dr === 'sill' || pl.dr === 'stone';
      const p = {
        x0: pl.x, x1: pl.x + pl.w, y: pl.y, rp: 0, k: 'walk', w: pl.w, key: 'od', top: 'mossy', cave: false, float: false, pl, u: 1, brick: !stone && !crate && pl.dr !== 'bank', plain: true,
        face: crate ? crateFace : pl.dr === 'bank' ? bankFace : stone ? stoneFace : walkFace,
        paintTop: crate ? crateTop : pl.dr === 'bank' ? bankTop : stone ? stoneTop : walkTop,
        foot: crate ? 420 : WATER + 90,
        crate,
        stone,
      };
      if (crate) p.outline = (q) => [[q.x0, q.y], [q.x1, q.y], [q.x1, q.foot], [q.x0, q.foot]];
      p.busy = (x) => spots.some((c) => c.y === pl.y && Math.abs(x - c.x) < 34);
      return p;
    });
  for (const p of PIECES) {
    p.jl = PIECES.find((q) => q.x1 === p.x0 && q.y === p.y && q.crate === p.crate) ?? null;
    p.jr = PIECES.find((q) => q.x0 === p.x1 && q.y === p.y && q.crate === p.crate) ?? null;
  }
  return PIECES;
}

// ---------- The iron up in the crate bay: the gallery, the valve box on it, the old main you walk along on top ----------
const g4 = (g, pts, fill) => fillPts(g, fill, pts);
// A thin slab seen from above: its top between z -dz and +dz, its front face h tall at -dz.
function slab(g, vx, x0, x1, y, dz, h, topFill, frontFill) {
  const a = pr(vx, x0, y, -dz);
  const b = pr(vx, x1, y, -dz);
  const c = pr(vx, x1, y, dz);
  const d = pr(vx, x0, y, dz);
  g4(g, [a, b, c, d], topFill);
  const e = pr(vx, x1, y + h, -dz);
  const f = pr(vx, x0, y + h, -dz);
  g4(g, [a, b, e, f], frontFill);
  // The end facing the middle.
  if (vx > x1) g4(g, [b, c, pr(vx, x1, y + h, dz), e], 'rgba(8,10,14,.9)');
  if (vx < x0) g4(g, [a, d, pr(vx, x0, y + h, dz), f], 'rgba(8,10,14,.9)');
}
// The gallery's front (its bracing under, the channel iron, rivets with rust bled from each, icicles), and the rail at its back: baked.
const galleryFront = () => {
  const [x0, x1, y] = M.GALLERY;
  return baked('od-galf', [x0 - 4, y - 4, x1 - x0 + 8, 60], (g) => {
    for (let x = x0 + 20; x < x1 - 30; x += 75) {
      seg(g, IRON[1], 2, [[x, y + 8], [x + 37, y + 24]]);
      seg(g, IRON[1], 2, [[x + 37, y + 24], [x + 75, y + 8]]);
    }
    seg(g, IRON[2], 3, [[x0 + 4, y + 24], [x1 - 4, y + 24]]);
    g.fillStyle = vgrad(g, y, y + 8, [[0, '#3a434e'], [1, '#161a20']]);
    g.fillRect(x0, y, x1 - x0, 8);
    for (let x = x0 + 8; x < x1; x += 22) {
      ell(g, IRON[4], x, y + 4, 1.1, 1.1);
      g.fillStyle = vgrad(g, y + 5, y + 20, [[0, 'rgba(110,60,32,.4)'], [1, 'rgba(110,60,32,0)']]);
      g.fillRect(x - 1, y + 5, 2, 15);
    }
    seg(g, 'rgba(190,206,226,.35)', 1, [[x0, y + 0.6], [x1, y + 0.6]]);
    icicles(g, x0, x1, () => y + 8, 4401, 1.2);
  });
};
const galleryRail = () => {
  const [x0, x1, y] = M.GALLERY;
  return baked('od-galr', [x0 - 4, y - 36, x1 - x0 + 8, 40], (g) => {
    for (let x = x0 + 6; x <= x1 - 4; x += 58) {
      seg(g, IRON[1], 2.4, [[x, y], [x, y - 30]]);
      seg(g, 'rgba(160,180,206,.25)', 0.6, [[x + 0.8, y], [x + 0.8, y - 29]]);
    }
    for (const [h, w] of [[30, 2], [16, 1.4]]) {
      g.strokeStyle = IRON[1];
      g.lineWidth = w;
      g.beginPath();
      for (let x = x0 + 6; x <= x1 - 4; x += 58) {
        if (x === x0 + 6) g.moveTo(x, y - h);
        else g.quadraticCurveTo(x - 29, y - h + 1.6, x, y - h);
      }
      g.stroke();
    }
  });
};
function drawGallery(g, vx, road) {
  const [x0, x1, y] = M.GALLERY;
  const dz = DUCT_DZ;
  // Hanger rods up into the vault.
  for (let x = x0 + 40; x < x1; x += 150) {
    const top = roof(road, x) - 6;
    for (const z of [-dz + 1, dz - 1]) {
      const [ax, ay] = pr(vx, x, top, z);
      const [bx, by] = pr(vx, x, y, z);
      seg(g, IRON[1], 2.2, [[ax, ay], [bx, by]]);
    }
  }
  onPlane(g, vx, dz - 1, () => put(g, galleryRail()));
  // The grating: flat bars across, three long bars along, snow caught where a grate's above.
  slab(g, vx, x0, x1, y, dz, 8, '#1c2128', '#262d36');
  for (let x = x0; x <= x1; x += 9) seg(g, 'rgba(120,140,166,.32)', 0.7, [pr(vx, x, y, -dz), pr(vx, x, y, dz)]);
  for (const z of [-dz + 0.5, 0, dz - 0.5]) seg(g, 'rgba(150,168,192,.45)', 0.8, [pr(vx, x0, y, z), pr(vx, x1, y, z)]);
  for (let x = x0; x < x1; x += 8) {
    const s = snowAt(x);
    if (s > 0.15) seg(g, `rgba(226,236,248,${(s * 0.8).toFixed(3)})`, 2.2, [pr(vx, x, y - 0.5, -dz + 1), pr(vx, x + 8, y - 0.5, -dz + 1)]);
  }
  onPlane(g, vx, -dz, () => put(g, galleryFront()));
}
// The valve housing: a riveted iron box on the gallery, its wheel on the front, a riser pipe up into the main behind it. Faces baked.
const boxFront = () => {
  const [x0, x1, y] = M.BOX;
  const foot = M.GALLERY[2];
  return baked('od-boxf', [x0 - 4, y - 4, x1 - x0 + 8, foot - y + 8], (g) => {
    g.fillStyle = vgrad(g, y, foot, [[0, '#3a424c'], [0.5, '#262c34'], [1, '#14181e']]);
    g.fillRect(x0, y, x1 - x0, foot - y);
    seg(g, 'rgba(200,214,232,.4)', 1, [[x0, y + 0.6], [x1, y + 0.6]]);
    for (const yy of [y + 6, foot - 6]) for (let x = x0 + 5; x < x1; x += 10) ell(g, IRON[4], x, yy, 1, 1);
    const cx = (x0 + x1) / 2;
    const cy = y + 36;
    g.strokeStyle = RUST[1];
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, 13, 0, TAU);
    g.stroke();
    for (let q = 0; q < 5; q++) seg(g, RUST[1], 2, [[cx, cy], [cx + Math.cos((q * TAU) / 5 + 0.3) * 12, cy + Math.sin((q * TAU) / 5 + 0.3) * 12]]);
    ell(g, RUST[2], cx, cy, 3, 3);
    g.strokeStyle = 'rgba(230,200,170,.25)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, cy, 13, Math.PI * 1.1, Math.PI * 1.7);
    g.stroke();
    g.fillStyle = vgrad(g, y + 40, foot, [[0, 'rgba(110,60,32,0)'], [1, 'rgba(110,60,32,.35)']]);
    g.fillRect(x0 + 4, y + 40, x1 - x0 - 8, foot - y - 40);
    icicles(g, x0, x1, () => y + 1, 4411, 1);
  });
};
const riserArt = () => {
  const [x0, x1, y] = M.BOX;
  const px = (x0 + x1) / 2;
  const top = M.MAIN[2] + 28;
  return baked('od-riser', [px - 14, top, 28, y - top + 4], (g) => {
    g.fillStyle = hgrad(g, px - 9, px + 9, [[0, IRON[1]], [0.4, IRON[3]], [1, IRON[0]]]);
    g.fillRect(px - 9, top + 2, 18, y - top);
    for (const fy of [top + 10, y - 8]) {
      g.fillStyle = IRON[2];
      g.fillRect(px - 12, fy, 24, 6);
    }
  });
};
function drawBox(g, vx) {
  const [x0, x1, y] = M.BOX;
  const foot = M.GALLERY[2];
  const z0 = -10;
  const z1 = 10;
  onPlane(g, vx, z1 - 2, () => put(g, riserArt()));
  const a = pr(vx, x0, y, z0);
  const b = pr(vx, x1, y, z0);
  const c = pr(vx, x1, y, z1);
  const d = pr(vx, x0, y, z1);
  g4(g, [a, b, c, d], '#38404a');
  if (vx > x1) g4(g, [b, c, pr(vx, x1, foot, z1), pr(vx, x1, foot, z0)], '#151a20');
  if (vx < x0) g4(g, [a, d, pr(vx, x0, foot, z1), pr(vx, x0, foot, z0)], '#151a20');
  onPlane(g, vx, z0, () => put(g, boxFront()));
}
// The old main: a riveted iron pipe a metre round, flanged every length, strapped to the vault; you walk along its top. Its body baked.
const MAIN_R = 18;
const mainArt = () => {
  const [x0, x1, y] = M.MAIN;
  const cy = y + MAIN_R;
  return baked('od-main', [x0 - 8, y - 6, x1 - x0 + 16, 2 * MAIN_R + 40], (g) => {
    g.fillStyle = vgrad(g, y, cy + MAIN_R, [[0, '#56606c'], [0.18, '#3a434e'], [0.55, '#1e242c'], [1, '#0a0d12']]);
    g.fillRect(x0, y, x1 - x0, 2 * MAIN_R);
    const r = seeded(9091);
    for (let x = x0 + r() * 40; x < x1; x += 20 + r() * 50) glow(g, r() < 0.6 ? '110,58,30' : '60,40,30', x, cy + 6, 10 + r() * 22, 0.35, 8);
    for (let x = x0 + 30; x < x1; x += 60) {
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, cy, 3, MAIN_R, 0, -Math.PI / 2, Math.PI / 2);
      g.stroke();
      for (let k = -3; k <= 3; k++) ell(g, 'rgba(160,176,196,.5)', x + Math.cos((k / 4) * (Math.PI / 2)) * 3, cy + (k / 3.4) * MAIN_R, 0.8, 0.8);
    }
    for (let x = x0 + 120; x < x1; x += 240) {
      g.fillStyle = hgrad(g, x - 5, x + 5, [[0, '#2b323b'], [0.4, '#5a6470'], [1, '#14181e']]);
      g.fillRect(x - 5, y - 3, 10, 2 * MAIN_R + 6);
      for (let k = 0; k < 5; k++) ell(g, '#8a94a0', x, y + k * ((2 * MAIN_R) / 4), 1.2, 1.2);
    }
    // Its torn end at the left: the dark inside, the plate ragged round it.
    g.fillStyle = '#05070a';
    g.beginPath();
    g.ellipse(x0 + 2, cy, 5, MAIN_R - 2, 0, 0, TAU);
    g.fill();
    for (let k = 0; k < 7; k++) fillPts(g, '#2a3038', [[x0 - 1, y + k * 5], [x0 - 5 - h2(k, 3) * 4, y + k * 5 + 2], [x0 - 1, y + k * 5 + 5]]);
    seg(g, 'rgba(200,214,232,.45)', 1, [[x0, y + 1], [x1, y + 1]]);
    for (let x = x0; x < x1; x += 4) {
      const s = snowAt(x);
      if (s > 0.12) seg(g, `rgba(226,236,248,${(s * 0.85).toFixed(3)})`, 2.6, [[x, y + 0.4], [x + 4, y + 0.4]]);
    }
    icicles(g, x0, x1, () => cy + MAIN_R - 1, 4421, 1.3);
  });
};
function drawMain(g, vx, road) {
  const [x0, x1, y] = M.MAIN;
  const cy = y + MAIN_R;
  for (let x = x0 + 60; x < x1; x += 260) {
    const top = roof(road, x) - 4;
    onPlane(g, vx, DUCT_DZ - 1, () => {
      seg(g, IRON[1], 4, [[x, top], [x, cy]]);
      seg(g, 'rgba(160,180,206,.2)', 1, [[x + 1.2, top], [x + 1.2, cy - MAIN_R]]);
    });
  }
  g4(g, [pr(vx, x0, y, -DUCT_DZ), pr(vx, x1, y, -DUCT_DZ), pr(vx, x1, y, DUCT_DZ), pr(vx, x0, y, DUCT_DZ)], '#46505c');
  onPlane(g, vx, -DUCT_DZ, () => put(g, mainArt()));
}
// The ledge: a broken pier's head under the main's torn end, the way down to the brink.
// (A brick block through the pieces, its top broken back: drawn as a piece.)

// ---------- The fallen arch: a rib and its vault down in the channel, the low way gone ----------
const RUBBLE_Z = 6;
const rubbleArt = () => {
  const [a, b] = M.FALLEN;
  return baked('od-rubble', [a - 60, 160, b - a + 120, WATER + 60 - 160], (g) => {
    const r = seeded(7123);
    const base = WATER + 6;
    const heap = (x) => {
      const u = clamp01((x - a) / (b - a));
      return base - (200 * Math.sin(Math.PI * u) ** 0.8 + 30 * vn(x / 40, 3) + 14 * vn(x / 12, 4));
    };
    // The heap's body: dark, then slabs of vault lying in it every way, brick showing on each.
    g.fillStyle = '#15120f';
    g.beginPath();
    g.moveTo(a - 40, base + 40);
    for (let x = a - 40; x <= b + 40; x += 6) g.lineTo(x, Math.min(base + 6, heap(x) + (x < a || x > b ? 200 : 0)));
    g.lineTo(b + 40, base + 40);
    g.closePath();
    g.fill();
    const slabs = [];
    for (let k = 0; k < 22; k++) {
      const x = a + 20 + r() * (b - a - 40);
      slabs.push([x, heap(x) + 10 + r() * 60, 30 + r() * 70, 14 + r() * 22, (r() - 0.5) * 1.4, r()]);
    }
    slabs.sort((s, t) => s[1] - t[1]);
    for (const [x, y, w, h, rot, v] of slabs) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      // A broken chunk: an irregular outline (one side the old face, the others torn), bricks still in their courses.
      const j = (q) => (h2(q, v * 97) - 0.5) * 0.5;
      g.beginPath();
      g.moveTo(-w / 2, -h / 2 + h * j(1));
      g.lineTo(w * (0.1 + j(2)), -h / 2);
      g.lineTo(w / 2, -h / 2 + h * (0.3 + j(3)));
      g.lineTo(w / 2 - w * (0.15 + j(4) * 0.4), h / 2);
      g.lineTo(-w / 2 + w * (0.2 + j(5) * 0.4), h / 2 - h * 0.1);
      g.closePath();
      g.clip();
      brickWall(g, -w / 2 - 30, w / 2 + 30, -h / 2 - 10, h / 2 + 10, Math.floor(v * 900), { bw: 22, bh: 9, render: 0 });
      g.fillStyle = vgrad(g, -h / 2, h / 2, [[0, 'rgba(200,214,232,.08)'], [0.3, 'rgba(0,0,0,.15)'], [1, 'rgba(2,3,6,.7)']]);
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }
    // The rib's arc, broken in three, lying across the top of it.
    g.lineCap = 'butt';
    for (const [sx, sy, ex, ey, cx, cy] of [[a + 60, heap(a + 60) + 30, a + 210, heap(a + 210) - 10, a + 120, heap(a + 130) - 50], [a + 230, heap(a + 230) - 6, a + 330, heap(a + 330) + 8, a + 290, heap(a + 290) - 40]]) {
      for (const [w, col] of [[22, '#1c1612'], [18, '#41322a']]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(sx, sy);
        g.quadraticCurveTo(cx, cy, ex, ey);
        g.stroke();
      }
    }
    // A length of fallen pipe, and small rubble, all over it; the water broken white round its foot.
    g.save();
    g.translate(b - 120, heap(b - 120) + 24);
    g.rotate(-0.5);
    g.fillStyle = vgrad(g, -10, 10, [[0, '#4a525c'], [0.5, '#22272e'], [1, '#0b0e12']]);
    g.fillRect(-60, -10, 120, 20);
    g.fillStyle = '#05070a';
    g.beginPath();
    g.ellipse(60, 0, 4, 9, 0, 0, TAU);
    g.fill();
    g.restore();
    for (let k = 0; k < 140; k++) {
      const x = a - 20 + r() * (b - a + 40);
      const y = Math.max(heap(x), base - 30) + r() * 30;
      if (y > base + 4) continue;
      ell(g, rgb(blend([40, 30, 24], [120, 90, 70], r() * 0.6)), x, y, 2 + r() * 5, 1.5 + r() * 3);
    }
    for (let x = a - 30; x < b + 30; x += 5) if (vn(x / 15, 8) > 0.4) ell(g, 'rgba(206,220,236,.4)', x, base - 2 + Math.sin(x) * 1.5, 5, 1.4);
    g.save();
    g.beginPath();
    g.moveTo(a - 40, base + 40);
    for (let x = a - 40; x <= b + 40; x += 6) g.lineTo(x, Math.min(base + 6, heap(x) + (x < a || x > b ? 200 : 0)) - 30);
    g.lineTo(b + 40, base + 40);
    g.closePath();
    g.clip();
    cool(g, a - 60, 160, b - a + 120, WATER + 60 - 160, 0.55);
    g.restore();
    // Snow that fell through the hole, on the heap's top.
    // Snow that fell through the hole, lying in the hollows of the heap's top: soft, a few places, never a row.
    for (let k = 0; k < 9; k++) {
      const x = (a + b) / 2 + 40 + (h2(k, 21) - 0.5) * 220;
      const u = Math.exp(-(((x - (a + b) / 2 - 40) / 120) ** 2));
      glow(g, '214,226,242', x, heap(x) + 10 + h2(k, 22) * 20, 10 + 14 * u, 0.45 * u, 3 + 3 * u);
    }
    soften(g, 0.6);
  }, sharp(0.8));
};

// ---------- The collapse: the brink's broken end; the culvert's mouth past the gap ----------
const brinkEndArt = () =>
  sprite('od-brinkend', [-40, -10, 70, WATER + 40 - M.BRINK[2]], (g) => {
    // Bricks hanging off the broken end, a slab half gone, grit down the face.
    const r = seeded(551);
    for (let k = 0; k < 16; k++) {
      const x = -6 + r() * 22;
      const y = 2 + r() * 40;
      g.fillStyle = rgb(blend([74, 52, 40], [120, 86, 64], r()));
      g.save();
      g.translate(x, y);
      g.rotate((r() - 0.5) * 0.8);
      g.fillRect(-6, -2.5, 12, 5);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(-6, 1.5, 12, 1);
      g.restore();
    }
    fillPts(g, '#3a2e26', [[-2, 0], [14, 2], [8, 22], [-6, 30]]);
    for (let k = 0; k < 20; k++) ell(g, 'rgba(60,46,36,.8)', -10 + r() * 20, 30 + r() * (WATER - M.BRINK[2] - 30), 1 + r(), 1 + r());
  });
// The brink's broken end (Dec 11): a slab of it hangs on over the gap until you've crossed, then it goes into the channel, turning,
// and the water takes it. Gone for good after (the room's `dk`, so a restart from the flag keeps it gone).
function drawBrinkEnd(g, vx, now) {
  const e = S.dk === null ? -1 : (now - S.dk) / 1000;
  if (e > 1.8) return;
  const x = M.BRINK[0];
  const y = M.BRINK[2];
  onPlane(g, vx, -DZ, () => stamp(g, brinkEndArt(), x, y));
  if (e < 0) {
    onPlane(g, vx, 0, () => put(g, slabArt()));
    return;
  }
  // Falling: a beat of creak (it sags), then down under gravity, turning about its middle; spray where it goes in.
  const f = Math.max(0, e - 0.25);
  const dy = 320 * f * f;
  const hit = WATER - y;
  onPlane(g, vx, 0, () => {
    if (dy < hit + 30) {
      g.save();
      g.translate(x + 10 - f * 24, y + 10 + Math.min(dy, hit + 30));
      g.rotate(-Math.min(1.3, 0.1 * Math.sin(e * 30) * (e < 0.25 ? 1 : 0) + f * 2.2));
      g.translate(-x - 10, -y - 10);
      put(g, slabArt());
      g.restore();
    }
    const th = Math.sqrt(hit / 320) + 0.25;
    if (e > th) {
      const u = (e - th) / 1.2;
      for (let k = 0; k < 14; k++) {
        const vxk = (h2(k, 3) - 0.5) * 80;
        const vy = 60 + h2(k, 4) * 90;
        const t2 = u * 1.2;
        const yy = WATER - (vy * t2 - 220 * t2 * t2);
        if (yy > WATER + 2) continue;
        ell(g, `rgba(214,226,242,${(0.7 * (1 - u)).toFixed(3)})`, x - 8 + vxk * t2, yy, 1.4, 1.4);
      }
      g.strokeStyle = `rgba(200,216,236,${(0.5 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x - 8, WATER + 2, 6 + u * 30, 1.5 + u * 5, 0, 0, TAU);
      g.stroke();
    }
  });
}
// The slab itself: brick in its courses, a coping on top with its snow, its broken faces dark.
const slabArt = () =>
  baked('od-slab', [M.BRINK[0] - 6, M.BRINK[2] - 6, 34, 46], (g) => {
    const x = M.BRINK[0];
    const y = M.BRINK[2];
    g.save();
    g.beginPath();
    g.moveTo(x - 4, y);
    g.lineTo(x + 26, y);
    g.lineTo(x + 24, y + 30);
    g.lineTo(x + 8, y + 38);
    g.lineTo(x - 2, y + 22);
    g.closePath();
    g.clip();
    brickWall(g, x - 10, x + 34, y - 6, y + 44, 911, { bw: 22, bh: 9, render: 0 });
    g.fillStyle = vgrad(g, y, y + 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(2,3,6,.6)']]);
    g.fillRect(x - 6, y, 34, 42);
    cool(g, x - 6, y - 6, 34, 50, 0.6);
    g.restore();
    fillPts(g, rgb(COPE.mid), [[x - 4, y - 3], [x + 26, y - 3], [x + 26, y + 2], [x - 4, y + 2]]);
    seg(g, 'rgba(236,244,252,.6)', 1, [[x - 4, y - 2.6], [x + 26, y - 2.6]]);
  });
// The culvert: a lower barrel of its own over the long floor, its back wall closing the channel off, rings every length.
const CUL_Z = DZ + 6;
const CROWN = 196;
// Dec 12: the entry tunnel's back wall is the same, under its own crown (`tunnelBack`).
const culvertBack = () => pipeBack('od-culvert', M.PIPE, CROWN, M.CULVERT[2], 517);
const tunnelBack = () => pipeBack('od-tunnel', [M.HEAD, M.MOUTH], M.TUNNEL_TOP + 8, M.SILL[2], 541);
function pipeBack(key, [a, b], CROWN, FLOOR, seed) {
  return baked(key, [a - 20, CROWN - 40, b - a + 40, FLOOR + 30 - CROWN + 40], (g) => {
    const top = CROWN - 40;
    brickWall(g, a - 20, b + 20, top, FLOOR + 30, seed, { bw: 24, bh: 9, render: 0 });
    // The barrel's curve: darker up into its crown and down to its foot; the floor's wet line.
    g.fillStyle = vgrad(g, top, FLOOR + 30, [[0, 'rgba(2,3,6,.9)'], [0.35, 'rgba(2,3,6,.35)'], [0.7, 'rgba(2,3,6,.15)'], [1, 'rgba(2,3,6,.6)']]);
    g.fillRect(a - 20, top, b - a + 40, FLOOR + 70 - top);
    // Rings: a course of headers every 150, proud a little, lit on top.
    for (let x = a + 40; x < b; x += 150) {
      g.fillStyle = 'rgba(160,120,90,.1)';
      g.fillRect(x - 7, top, 14, FLOOR + 30 - top);
      g.fillStyle = 'rgba(2,3,6,.18)';
      g.fillRect(x + 7, top, 4, FLOOR + 30 - top);
    }
    // Damp in sheets, slime at the foot, a dark tide line.
    const r = seeded(seed + 16);
    for (let x = a + r() * 60; x < b; x += 60 + r() * 100) glow(g, '20,28,24', x, FLOOR - 30 - r() * 60, 40 + r() * 40, 0.4, 50);
    g.fillStyle = vgrad(g, FLOOR - 30, FLOOR + 4, [[0, 'rgba(24,36,30,0)'], [1, 'rgba(24,36,30,.7)']]);
    g.fillRect(a - 20, FLOOR - 30, b - a + 40, 40);
    cool(g, a - 20, top, b - a + 40, FLOOR + 70 - top, 0.62);
    // Its top dies away into the vault's dark (never a ruled edge), and its two ends too.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, top, top + 90, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(a - 20, top, b - a + 40, 90);
    for (const [x0, x1] of [[a - 20, a + 40], [b + 20, b - 40]]) {
      g.fillStyle = hgrad(g, x0, x1, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(x0, x1), top, 60, FLOOR + 80 - top);
    }
    g.globalCompositeOperation = 'source-over';
    soften(g, 0.8);
  }, sharp(0.8));
}
// Its mouth: the culvert's headwall seen from the gap (flat tones, live), and the arch ring of its head on the vault's plane (baked).
function drawCulvertMouth(g, vx, road) {
  const x = M.PIPE[1];
  const top = roof(road, x + 30) - 30;
  const bot = WATER + 40;
  if (vx > x) {
    const q = [pr(vx, x, top, VZ), pr(vx, x, top, CUL_Z), pr(vx, x, bot, CUL_Z), pr(vx, x, bot, VZ)];
    fillPts(g, '#1d1a1c', q);
    for (let y = top; y < bot; y += 10) seg(g, 'rgba(6,6,8,.55)', 1, [pr(vx, x, y, VZ), pr(vx, x, y, CUL_Z)]);
    seg(g, 'rgba(200,214,236,.2)', 1, [q[0], q[3]]);
  }
}
// The rails along the culvert floor, its sleepers.
function drawRails(g, vx) {
  const [a, b, y] = M.CULVERT;
  for (const z of [-7, 7]) {
    seg(g, IRON[0], 2.4, [pr(vx, a + 20, y - 0.6, z), pr(vx, b - 60, y - 0.6, z)]);
    seg(g, 'rgba(170,186,206,.22)', 0.7, [pr(vx, a + 20, y - 1.6, z), pr(vx, b - 60, y - 1.6, z)]);
  }
  for (let x = a + 30; x < b - 60; x += 26) seg(g, 'rgba(20,18,16,.32)', 2.2, [pr(vx, x, y - 0.3, -10), pr(vx, x, y - 0.3, 10)]);
}
// The smuggler's trolley: its bed on four wheels, a post for his lantern at its front. Baked.
const trolleyArt = () => {
  const x = M.TROLLEY;
  const y = M.CULVERT[2];
  return baked('od-trolley', [x - 44, y - 50, 80, 52], (g) => {
    for (const wx of [x - 26, x + 14]) {
      ell(g, IRON[1], wx, y - 5, 6, 6);
      ell(g, IRON[3], wx, y - 5, 2, 2);
    }
    g.fillStyle = vgrad(g, y - 16, y - 8, [[0, '#2c333c'], [1, '#101318']]);
    g.fillRect(x - 36, y - 16, 62, 8);
    seg(g, 'rgba(180,196,216,.35)', 1, [[x - 36, y - 15.4], [x + 26, y - 15.4]]);
    seg(g, IRON[1], 2.6, [[x + 24, y - 16], [x + 24, y - 42]]);
    seg(g, IRON[1], 2, [[x + 24, y - 42], [x + 16, y - 42]]);
  });
};
function drawTrolley(g, vx) {
  onPlane(g, vx, 4, () => put(g, trolleyArt()));
}
// ---------- The shaft: the drain's end wall, the shaft up through the vault, its ladder, the street lamp's glow down it ----------
const SH_X = [M.SHAFT[0] + 10, M.SHAFT[0] + 92];
const endArt = (road) =>
  baked('od-end', [M.LEFT - 60, -700, M.SHAFT[0] - M.LEFT + 80, WATER + 760], (g) => {
    const x1 = M.SHAFT[0] - 4;
    // Whole bricks run ragged past the range they're given: kept inside the wall's own edge.
    g.beginPath();
    g.rect(M.LEFT - 60, -700, x1 + 6 - M.LEFT + 60, WATER + 760);
    g.clip();
    brickWall(g, M.LEFT - 60, x1 + 6, -700, WATER + 60, 811, { bw: 26, bh: 10, render: 0 });
    g.fillStyle = hgrad(g, M.LEFT - 60, x1, [[0, 'rgba(2,3,6,.85)'], [1, 'rgba(2,3,6,.3)']]);
    g.fillRect(M.LEFT - 60, -700, x1 - M.LEFT + 60, WATER + 760);
    cool(g, M.LEFT - 60, -700, x1 - M.LEFT + 66, WATER + 760, 0.68);
    g.fillStyle = vgrad(g, -700, WATER + 60, [[0, 'rgba(2,3,6,.9)'], [0.6, 'rgba(2,3,6,.45)'], [1, 'rgba(2,3,6,.7)']]);
    g.fillRect(M.LEFT - 60, -700, x1 - M.LEFT + 66, WATER + 760);
    frost(g, M.LEFT, x1, 100, WATER - 20, 813, 0.6);
    soften(g, 1);
    void road;
  }, sharp(0.7));
const LAD = M.LADDER;
// The neck under the cover: the cover across the slot from its left wall, 46 across (the film's), the right wall corbelling in to it
// over the top 170, course by course (the film's set, Dec 12, later).
const NECK_R = LAD.x + 48;
const faceR = (y) => SH_X[1] - (SH_X[1] - NECK_R) * clamp01((LAD.cover + 170 - y) / 170);
const shaftArt = (road) => {
  const top = roof(road, M.SHAFT[0] + 50);
  return baked('od-shaft', [SH_X[0] - 30, -760, SH_X[1] - SH_X[0] + 60, top + 790], (g) => {
    const [a, b] = SH_X;
    // Over the cover: the street's night, dark, the lamp's warmth only just over the iron, gone at the neck's sides (/rate Dec 12: a flat
    // lit box with ruled sides).
    g.fillStyle = '#04060b';
    g.fillRect(a, -760, NECK_R - a, LAD.cover + 760);
    glow(g, '255,200,140', (a + NECK_R) / 2, LAD.cover - 6, 30, 0.3, 22);
    // The shaft's walls under it, brick on its far face going down into the vault, its cheeks in shade, the right one corbelling in.
    g.save();
    g.beginPath();
    g.moveTo(a, LAD.cover);
    for (let y = LAD.cover; y <= top + 30; y += 6) g.lineTo(faceR(y), y);
    g.lineTo(a, top + 30);
    g.closePath();
    g.clip();
    brickWall(g, a, b, LAD.cover - 10, top + 30, 829, { bw: 24, bh: 10, render: 0 });
    // Warm from the cover down, the lamp's light on the brick, dark below.
    g.fillStyle = vgrad(g, LAD.cover, top + 30, [[0, 'rgba(255,196,130,.28)'], [0.25, 'rgba(2,3,6,.4)'], [0.7, 'rgba(2,3,6,.55)'], [1, 'rgba(2,3,6,.25)']]);
    g.fillRect(a, LAD.cover, b - a, top + 30 - LAD.cover);
    g.fillStyle = hgrad(g, a, a + 30, [[0, 'rgba(2,3,6,.9)'], [1, 'rgba(2,3,6,0)']]);
    g.fillRect(a, LAD.cover, 30, top + 30 - LAD.cover);
    cool(g, a, LAD.cover, b - a, top + 30 - LAD.cover, 0.6);
    g.restore();
    // The corbelled wall's mass, brick a shade darker, its face stepping in course by course, one lit edge along the steps (/rate Dec 12:
    // lit ticks alone read as a second ladder).
    const steps = [];
    for (let y = LAD.cover + 170; y >= LAD.cover; y -= 10) {
      const x = Math.round(faceR(y + 5));
      steps.push([x, y + 10], [x, y]);
    }
    g.save();
    g.beginPath();
    g.moveTo(b + 2, LAD.cover + 170);
    steps.forEach(([x, y]) => g.lineTo(x, y));
    g.lineTo(b + 2, LAD.cover);
    g.closePath();
    g.clip();
    brickWall(g, NECK_R - 4, b + 2, LAD.cover, LAD.cover + 172, 833, { bw: 24, bh: 10, render: 0 });
    g.fillStyle = hgrad(g, NECK_R, b, [[0, 'rgba(2,3,6,.25)'], [1, 'rgba(2,3,6,.7)']]);
    g.fillRect(NECK_R - 4, LAD.cover, b - NECK_R + 6, 172);
    cool(g, NECK_R - 4, LAD.cover, b - NECK_R + 6, 172, 0.6);
    g.restore();
    g.strokeStyle = 'rgba(232,204,160,.32)';
    g.lineWidth = 1;
    g.beginPath();
    steps.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    for (const [x, d] of [[b, -1]]) {
      g.fillStyle = hgrad(g, x, x + d * 30, [[0, 'rgba(2,3,6,.95)'], [0.5, 'rgba(2,3,6,.5)'], [1, 'rgba(2,3,6,0)']]);
      g.fillRect(x - 30, LAD.cover + 170, 30, top - LAD.cover - 140);
    }
    // The cover: an iron slab across the neck, its four holes (their light is live, drawLadderLight), the street's light on its top.
    let x0 = a;
    for (const e of [...LAD.holes, NECK_R + 2]) {
      const x1 = e - 1.6;
      g.fillStyle = '#26282d';
      g.fillRect(x0, LAD.cover - 8, x1 - x0, 8);
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(x0, LAD.cover - 2, x1 - x0, 2);
      g.fillStyle = 'rgba(214,206,190,.6)';
      g.fillRect(x0, LAD.cover - 9.2, x1 - x0, 1.4);
      x0 = e + 1.6;
    }
  }, sharp(0.85));
};
// The slot's edges, on the vault's own plane: stones long and short in turn, each its own shade, lit along its top, a shadow under, darker
// going up into the dark; the opening's cheeks shade in behind them.
const slotRim = (road) => {
  const top = roof(road, M.SHAFT[0] + 50);
  return baked('od-slotrim', [SH_X[0] - 20, -760, SH_X[1] - SH_X[0] + 40, top + 770], (g) => {
    const r = seeded(7381);
    for (const [x, d] of [[SH_X[0], 1], [SH_X[1], -1]]) {
      for (let y = top + 4, k = 0; y > -760; y -= 19, k++) {
        const w = (k % 2 ? 9 : 16) + r() * 3;
        const x0 = d > 0 ? x - 8 : x - w;
        const x1 = d > 0 ? x + w : x + 8;
        g.fillStyle = rgb(blend(STONE.dark, STONE.mid, 0.15 + r() * 0.25));
        g.fillRect(x0, y - 18, x1 - x0, 17);
        g.fillStyle = 'rgba(210,214,228,.16)';
        g.fillRect(x0, y - 18, x1 - x0, 1.2);
        g.fillStyle = 'rgba(0,0,0,.45)';
        g.fillRect(x0, y - 2.5, x1 - x0, 1.5);
        g.fillRect(d > 0 ? x1 - 1.4 : x0, y - 18, 1.4, 17);
      }
    }
    g.fillStyle = vgrad(g, -760, top + 10, [[0, 'rgba(2,3,6,.85)'], [0.5, 'rgba(2,3,6,.45)'], [1, 'rgba(2,3,6,.1)']]);
    g.fillRect(SH_X[0] - 20, -760, SH_X[1] - SH_X[0] + 40, top + 770);
  }, sharp(0.85));
};
// The ladder, side on against the end wall (the film's): its rail, the rungs' ends standing off it, brackets back to the wall, the street's
// light down its side. On the vault's back plane, from the landing up to the cover.
const ladderArt = () =>
  baked('od-ladder', [LAD.x - 18, LAD.cover - 12, 34, LAD.foot - LAD.cover + 14], (g) => {
    const { x, foot, cover } = LAD;
    for (let y = foot - 60; y > cover + 20; y -= 96) {
      seg(g, '#16181c', 3.2, [[x, y], [M.SHAFT[0] - 6, y]]);
      seg(g, 'rgba(220,200,170,.3)', 0.8, [[x, y - 1.4], [M.SHAFT[0] - 6, y - 1.4]]);
      ell(g, '#2c2e33', M.SHAFT[0] - 4, y, 2, 2);
    }
    // /rate Dec 12: a hairline read as a measuring stick; a real rail now, the rungs' ends standing well off it.
    seg(g, '#101215', 4.6, [[x, foot], [x, cover]]);
    g.fillStyle = vgrad(g, cover, foot, [[0, 'rgba(236,206,160,.65)'], [0.45, 'rgba(206,196,180,.3)'], [1, 'rgba(180,190,210,.18)']]);
    g.fillRect(x + 1, cover, 1.2, foot - cover);
    for (let y = foot - 12; y > cover + 6; y -= 12) {
      g.fillStyle = '#1a1c21';
      g.fillRect(x + 1.5, y - 2, 8, 4);
      g.fillStyle = 'rgba(230,206,170,.45)';
      g.fillRect(x + 1.5, y - 2, 8, 1);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x + 1.5, y + 2, 8, 1.2);
    }
    ell(g, 'rgba(0,0,0,.35)', x + 3, foot + 1, 7, 1.5);
  }, sharp(0.9));
// The cover's holes, how lit each is (the ladder film darkens them when something rolls over it, `setShaftLit`); 1 by default.
let holeLit = null;
export function setShaftLit(lit) {
  holeLit = lit;
}
let BEAM = null;
function beamSprite() {
  if (BEAM) return BEAM;
  BEAM = canvas(96, 400);
  const g = BEAM.getContext('2d');
  const f = g.createLinearGradient(0, 0, 0, 400);
  f.addColorStop(0, 'rgba(255,214,160,.9)');
  f.addColorStop(0.35, 'rgba(255,206,150,.35)');
  f.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = f;
  // Soft edges (/rate Dec 12: crisp wedges overlapping into hard shapes): blurred once, here, never per frame.
  g.filter = 'blur(7px)';
  g.beginPath();
  g.moveTo(44, 0);
  g.lineTo(52, 0);
  g.lineTo(84, 400);
  g.lineTo(12, 400);
  g.closePath();
  g.fill();
  g.filter = 'none';
  return BEAM;
}
// The lamplight down through the cover's holes, soft and spreading, breathing a little (a flame up there), onto the landing; snow sifting
// down through them. Drawn after the light map, added.
const BEAMS = [{ w: 0.9, l: 1, sk: 0.02 }, { w: 1.2, l: 1, sk: -0.015 }, { w: 0.55, l: 0.6, sk: 0.04 }, { w: 1, l: 0.9, sk: 0 }];
function drawShaftLight(g, vx, now) {
  onPlane(g, vx, CUL_Z - 4, () => {
    const len = LAD.foot - LAD.cover;
    let sum = 0;
    LAD.holes.forEach((hx, i) => {
      const k = (holeLit?.[i] ?? 1) * [0.85, 1, 0.7, 0.92][i] * (0.92 + 0.08 * Math.sin(now / 260 + i * 1.7));
      sum += k;
      const bm = BEAMS[i];
      g.globalAlpha = 0.24 * k;
      g.save();
      g.translate(hx, LAD.cover);
      g.transform(1, 0, bm.sk, 1, 0, 0);
      g.drawImage(beamSprite(), -36 * bm.w, 0, 72 * bm.w, len * bm.l);
      g.restore();
      glow(g, '255,204,150', hx, LAD.cover + 2, 7 * bm.w, 0.4 * k, 5);
    });
    g.globalAlpha = 1;
    // Where it lands: a warm pool on the landing.
    glow(g, '255,206,150', (LAD.holes[0] + LAD.holes[3]) / 2, LAD.foot - 4, 60, 0.07 * sum, 10);
  });
}
function drawShaftSnow(g, vx, now) {
  onPlane(g, vx, CUL_Z - 4, () => {
    // The lamplight seen through each hole, a thin bright slit in the iron.
    LAD.holes.forEach((hx, i) => {
      g.fillStyle = `rgba(255,226,180,${(0.85 * (holeLit?.[i] ?? 1)).toFixed(3)})`;
      g.fillRect(hx - 0.8, LAD.cover - 8, 1.6, 7);
    });
    g.fillStyle = 'rgba(230,236,246,.7)';
    const r = seeded(61);
    const len = LAD.foot - LAD.cover;
    for (let k = 0; k < 18; k++) {
      const hx = LAD.holes[k % 4];
      const v = (r() + now * 0.00009 * (0.6 + r())) % 1;
      g.fillRect(hx + v * 18 + Math.sin(now / 500 + k) * 3, LAD.cover + v * len, 1.2, 1.2);
    }
  });
}

// ---------- Lanterns: the Boss's on the crate bay's gallery, the smuggler's on his trolley ----------
function lantern(g, x, y, lit) {
  g.fillStyle = IRON[1];
  g.fillRect(x - 5, y - 14, 10, 3);
  g.fillRect(x - 4, y + 4, 8, 3);
  g.fillStyle = lit ? 'rgba(255,214,150,.95)' : '#2a2620';
  g.fillRect(x - 3.6, y - 11, 7.2, 15);
  seg(g, IRON[1], 1.2, [[x - 4, y - 11], [x - 4, y + 4]]);
  seg(g, IRON[1], 1.2, [[x + 4, y - 11], [x + 4, y + 4]]);
  g.strokeStyle = IRON[2];
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(x, y - 16, 4, Math.PI, 0);
  g.stroke();
  if (lit) ell(g, '#fff6e0', x, y - 3, 1.4, 3);
}

// ---------- What the room tells the picture (Dec 11): his lantern dropped (camp `dl`), the brink's end gone (`dk`) ----------
const S = { dl: null, dk: null, dlStep: 0, dkStep: 0 };
function live(camp, now) {
  if (!camp) return;
  if (camp.dl && camp.dl !== S.dlStep) {
    S.dlStep = camp.dl;
    S.dl = now;
    play('clank');
    setTimeout(() => play('glass'), 380);
  }
  if (!camp.dl) S.dl = null;
  if (camp.dk && camp.dk !== S.dkStep) {
    S.dkStep = camp.dk;
    S.dk = now;
    play('crumble');
    setTimeout(() => play('splash'), 900);
  }
  if (!camp.dk) S.dk = null;
}
// His lantern: on its post at the trolley's front; when he hears you it's knocked off, drops to the floor and rolls toward you, rocking.
function lanternAt(now) {
  const x0 = M.LANTERNS[1][0] + 24;
  const y0 = M.LANTERNS[1][1] - 46;
  if (S.dl === null) return [x0, y0, 0];
  const e = (now - S.dl) / 1000;
  const floor = M.CULVERT[2] - 8;
  if (e < 0.32) {
    const u = e / 0.32;
    return [x0 + 10 * u, y0 + (floor - y0) * u * u, 1.2 * u];
  }
  const r = Math.min(1, (e - 0.32) / 1.4);
  const roll = 70 * (1 - (1 - r) * (1 - r));
  return [x0 + 10 + roll, floor, 1.57 + Math.sin(e * 9) * 0.2 * (1 - r)];
}

// ---------- What the page calls ----------
const sky = () =>
  sprite('od-sky', [0, 0, 4, 540], (g) => {
    g.fillStyle = vgrad(g, 0, 540, [[0, '#04060a'], [0.55, '#080c14'], [1, '#0c121c']]);
    g.fillRect(0, 0, 4, 540);
  });
let ahead = 0;
// Behind everyone. seen: the camera's box in the world.
export function drawDrainBack(g, road, seen, now, camp) {
  live(camp, now);
  stepOpen(now);
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  Q = QLOCK || g.getTransform().a || 1;
  pieceFrame(g, l, right);
  evict(l, right);
  g.drawImage(sky(), l - 20, seen.t - 40, seen.w + 40, seen.h + 80);
  // The night outside the mouth, on its own far plane.
  if (right > M.MOUTH) onPlane(g, vx, OUT_Z, () => put(g, outsideArt()));
  const lastT = Math.floor((M.MOUTH - 1) / BWT);
  onPlane(g, vx, WZ, () => {
    const [a, b] = tiles(vx, l, right, WZ, 20);
    g.save();
    g.beginPath();
    g.rect(-1e5, -2000, 1e5 + M.HEAD, 4000);
    g.clip();
    for (let i = Math.max(-2, a); i <= Math.min(b, Math.floor((M.HEAD - 1) / BWT)); i++) put(g, wallTile(i));
    g.restore();
    if (right > M.HEAD - 300 && l < M.HEAD + 100) put(g, wallEndArt());
  });
  // The entry tunnel's back wall, from the vault's end to the portal.
  if (right > M.HEAD - 200) onPlane(g, vx, CUL_Z, () => put(g, tunnelBack()));
  g.save();
  g.beginPath();
  g.rect(-1e5, -2000, 1e5 + M.MOUTH + 400, 4000);
  g.clip();
  g.translate(0, DROP);
  drawWater(g, l, right, now);
  g.restore();
  for (const x of M.RIBS) {
    const px = vx + (x - vx) * sOf(RIB_Z);
    if (px + 200 > l && px - 200 < right) onPlane(g, vx, RIB_Z, () => put(g, pierArt(road, x)));
  }
  // The drain's end wall and the shaft's far face.
  if (l < M.SHAFT[1] + 300) {
    onPlane(g, vx, CUL_Z, () => put(g, endArt(road)));
    onPlane(g, vx, CUL_Z, () => put(g, shaftArt(road)));
  }
  if (right > M.FALLEN[0] - 200 && l < M.FALLEN[1] + 200) onPlane(g, vx, RUBBLE_Z, () => put(g, rubbleArt()));
  // The culvert's back wall closes the channel off behind the long floor.
  if (l < M.PIPE[1] + 200 && right > M.PIPE[0] - 200) onPlane(g, vx, CUL_Z, () => put(g, culvertBack()));
  // The vault nearest you, up to the mouth; the portal's ring and the shaft's hole in it.
  onPlane(g, vx, VZ, () => {
    const [a, b] = tiles(vx, l, right, VZ, 40);
    // The shaft's hole: everything up to the mouth but its column.
    g.save();
    g.beginPath();
    g.rect(-1e5, -2000, 1e5 + SH_X[0], 4000);
    g.rect(SH_X[1], -2000, M.MOUTH + 80 - SH_X[1], 4000);
    // Dec 12, later (/rate): under the roof's lip only, so the slot cuts through the lip too (it ran on across the opening).
    g.rect(SH_X[0], roof(road, M.SHAFT[0] + 50) + 16, SH_X[1] - SH_X[0], 3000);
    g.clip();
    for (let i = Math.max(-2, a); i <= Math.min(b, lastT); i++) put(g, roofTile(road, i));
    g.restore();
    if (right > P.xa - 400 && l < P.xa + 60) put(g, overArt(road));
    // The shaft's slot through the vault: quoins down both its edges (/rate Dec 12: the hole's sides were ruled lines).
    if (l < SH_X[1] + 80) put(g, slotRim(road));
  });
  // The turned headwall in the cliff (Dec 12), and the cut grate thrown down in the snow by it.
  if (right > P.xa - 60 && l < P.xb + 600) {
    drawFace(g, vx, 'back');
  }
  if (right > M.ROCKS - 200) onPlane(g, vx, 6, () => stamp(g, rocksArt(), M.ROCKS + 40, FACE_Y + 2));
  if (l < M.PIPE[1] + 200 && right > M.PIPE[1] - 200) drawCulvertMouth(g, vx, road);
  // Up in the crate bay: the main, the gallery and its box.
  if (right > M.MAIN[0] - 100 && l < M.MAIN[1] + 100) drawMain(g, vx, road);
  if (right > M.GALLERY[0] - 100 && l < M.GALLERY[1] + 100) {
    drawGallery(g, vx, road);
    drawBox(g, vx);
    // The Boss's lantern hung under the gallery over his crates.
    const [lx, ly] = M.LANTERNS[0];
    onPlane(g, vx, 0, () => {
      seg(g, '#1a1c20', 1, [[lx, M.GALLERY[2] + 8], [lx, ly - 18]]);
      lantern(g, lx, ly, true);
    });
  }
  // The floors, the low ones over the high ones; the crates stand on their walk, so they come after it.
  const list = pieces(road);
  const order = list.filter((p) => p.x1 + 160 > l && p.x0 - 160 < right).sort((m, n) => +m.crate - +n.crate || m.y - n.y || Math.abs(n.x0 - vx) - Math.abs(m.x0 - vx));
  for (const p of order) {
    drawPieceAt(g, vx, p, 0, false, l, right);
    if (!p.crate && !p.stone && p.w > 200 && p.pl.dr === 'walk') onPlane(g, vx, DZ - 2, () => put(g, railArt(p)));
  }
  // The bank's dead grass, bramble and shrubs along its back edge (Dec 12, later).
  if (right > M.MOUTH + 30) onPlane(g, vx, 12, () => put(g, bankPlants(false)));
  // The shaft's ladder (Dec 12, later), on the landing, against the end wall.
  if (l < M.SHAFT[1] + 200) onPlane(g, vx, CUL_Z, () => put(g, ladderArt()));
  // The mouth's sill goes under the bank's snow: a drift heaped over the join, top and lip (Dec 12).
  if (l < M.MOUTH + 120 && right > M.MOUTH - 120) onPlane(g, vx, -6, () => stamp(g, seamDrift(), M.MOUTH, FACE_Y));
  if (l < M.BRINK[0] + 60 && right > M.BRINK[0] - 60) drawBrinkEnd(g, vx, now);
  // The culvert's rails and what's on its floor: the trolley, his lantern (the cover went Dec 12: it stopped the dash lesson's shots).
  if (l < M.CULVERT[1] && right > M.CULVERT[0]) {
    drawRails(g, vx);
    drawTrolley(g, vx);
    const [lx, ly, la] = lanternAt(now);
    onPlane(g, vx, 4, () => {
      g.save();
      g.translate(lx, ly);
      g.rotate(la);
      lantern(g, 0, 0, true);
      g.restore();
    });
  }
  // The alcove's side pipe, its water falling past the chest onto the walk.
  if (Math.abs(M.ALCOVE - vx) < seen.w) drawAlcove(g, vx, now);
  drawLife(g, road, vx, l, right, now);
  if (++ahead % 3 === 0) warm(vx, l, right, road);
}
// The side pipe out of the wall behind the second walk, its water a thin sheet down past the chest, frozen at its edges.
const PW = 18;
const stream = () =>
  sprite('od-pour', [0, 0, PW, 600], (g) => {
    g.fillStyle = hgrad(g, 0, PW, [[0, 'rgba(150,170,196,.2)'], [0.5, 'rgba(200,216,236,.34)'], [1, 'rgba(150,170,196,.2)']]);
    g.fillRect(0, 0, PW, 600);
    for (let i = 0; i < 30; i++) {
      const x = 2 + h2(i, 1) * (PW - 4);
      for (let y = h2(i, 2) * 60; y < 200; y += 26 + h2(i, y) * 46) {
        g.fillStyle = h2(i, 3) < 0.5 ? 'rgba(230,240,252,.16)' : 'rgba(30,40,56,.16)';
        const w = 0.6 + h2(i, 4) * 1.1;
        const len = 18 + h2(i, y + 1) * 34;
        for (const d of [-200, 0, 200, 400]) g.fillRect(x, y + d, w, len);
      }
    }
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hgrad(g, 0, PW, [[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(0,0,0,.8)'], [0.5, '#000'], [0.7, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, 0, PW, 600);
    g.globalCompositeOperation = 'source-over';
  });
// The pipe out of the wall behind the chest, its lip iced: baked.
const pipeArt = () => {
  const x = M.ALCOVE + 20;
  const top = M.WALK_B[2] - 112;
  return baked('od-pipe', [x - 16, top - 44, 32, 60], (g) => {
    g.fillStyle = hgrad(g, x - 12, x + 12, [[0, IRON[0]], [0.4, IRON[3]], [1, IRON[0]]]);
    g.fillRect(x - 12, top - 40, 24, 32);
    ell(g, '#05070a', x, top - 8, 11, 4);
    icicles(g, x - 12, x + 12, () => top - 6, 991, 2);
  });
};
function drawAlcove(g, vx, now) {
  const x = M.ALCOVE + 20;
  const y = M.WALK_B[2];
  const top = y - 112;
  onPlane(g, vx, DZ + 2, () => {
    put(g, pipeArt());
    const off = (now * 0.24) % 200;
    g.save();
    g.beginPath();
    g.moveTo(x - 8, top - 8);
    g.lineTo(x + 8, top - 8);
    g.lineTo(x + 10, y);
    g.lineTo(x - 10, y);
    g.closePath();
    g.clip();
    g.drawImage(stream(), x - PW / 2 - 1, top - 200 + off, PW + 2, 600);
    g.restore();
    glow(g, '180,200,226', x, (top + y) / 2, 14, 0.12, (y - top) / 2);
    ell(g, 'rgba(206,224,244,.55)', x, y - 1, 18, 3);
    for (let k = 0; k < 4; k++) {
      const u = (((now / 520 + k * 0.25) % 1) + 1) % 1;
      ell(g, `rgba(220,232,246,${(0.5 * (1 - u)).toFixed(3)})`, x + (k % 2 ? 1 : -1) * (3 + k * 3) * u, y - 2 - Math.sin(u * Math.PI) * (5 + k * 2), 1, 1);
    }
  });
}
function warm(vx, l0, r0, road) {
  const was = made;
  const done = (e) => made !== was && (paintNow(e.c), true);
  const l = l0 - 400;
  const right = r0 + 800;
  const lastT = Math.floor((M.MOUTH - 1) / BWT);
  for (const [z, pad, tile, last] of [[WZ, 20, wallTile, Math.floor((M.HEAD - 1) / BWT)], [VZ, 40, (i) => roofTile(road, i), lastT]]) {
    const [a, b] = tiles(vx, l, right, z, pad);
    for (let i = Math.max(-2, a); i <= Math.min(b, last); i++) if (done(tile(i))) return;
  }
  if (right > M.HEAD - 200 && done(tunnelBack())) return;
  for (const x of M.RIBS) if (x > l && x < right && done(pierArt(road, x))) return;
  if (right > M.FALLEN[0] && l < M.FALLEN[1] && done(rubbleArt())) return;
  if (l < M.PIPE[1] && right > M.PIPE[0] && done(culvertBack())) return;
  if (right > M.MOUTH - 600 && (done(outsideArt()) || done(overArt(road)))) return;
  if (l < 400 && (done(endArt(road)) || done(shaftArt(road)))) return;
  for (const p of pieces(road)) {
    if (p.x1 + 160 < l || p.x0 - 160 > right) continue;
    if (bakeAhead(p, vx, false, l, right)) return;
  }
}
// ---------- Life: rats on the walks that bolt, drips, ice drifting, snow blown in at the mouth ----------
const RATS = [[3150, 420], [2880, 420], [2330, 420], [1450, 420], [980, 420]];
function rat(g, x, y, f, run, now) {
  const b = run ? Math.sin(now / 40) * 1.2 : Math.sin(now / 300) * 0.4;
  ell(g, 'rgba(0,0,0,.35)', x, y + 1, 7, 1.4);
  ell(g, '#2a2c30', x, y - 3.4 + b * 0.3, 6.4, 3.4);
  ell(g, '#33363c', x + f * 5.4, y - 4.6 + b * 0.3, 3, 2.4);
  ell(g, '#e7c6c0', x + f * 8, y - 4.4, 0.8, 0.6);
  ell(g, 'rgba(230,236,246,.8)', x + f * 6.4, y - 5.6, 0.6, 0.6);
  curve(g, '#3a3c42', 0.9, x - f * 6, y - 3, x - f * 12, y - 4 + b, x - f * 16, y - 1);
}
const ratGone = new Map();
// Where a rat went in (Dec 12, later): a ring or two and a few drops, over the near water (drawn after it).
function drawRatSplash(g, vx, l, right, now) {
  const RUN = 0.42;
  const DIVE = 0.36;
  for (const [x] of RATS) {
    const t0 = ratGone.get(x);
    if (t0 === undefined || x < l - 160 || x > right + 60) continue;
    const e = (now - t0) / 1000;
    if (e < RUN + DIVE) continue;
    const x0 = x - 150 * RUN;
    const s = (e - RUN - DIVE) / 0.8;
    if (s >= 1) continue;
    const sx = x0 - 50;
    onPlane(g, vx, -DZ - 4, () => {
      g.strokeStyle = `rgba(206,222,244,${(0.55 * (1 - s)).toFixed(3)})`;
      g.lineWidth = 1;
      for (const k of [1, 0.55]) {
        g.beginPath();
        g.ellipse(sx, WATER + 1, 3 + s * 16 * k, 0.8 + s * 3 * k, 0, 0, TAU);
        g.stroke();
      }
      if (s < 0.4)
        for (let i = 0; i < 4; i++) {
          const a = s / 0.4;
          g.fillStyle = `rgba(220,232,248,${(0.7 * (1 - a)).toFixed(3)})`;
          g.fillRect(sx + (i - 1.5) * 4 * a * 2, WATER - 10 * Math.sin(Math.PI * a) * (0.6 + 0.2 * i), 1.2, 1.2);
        }
    });
  }
}
function drawLife(g, road, vx, l, right, now) {
  // Rats: they sit until you're near (the camera's middle is near you), then run a few steps ahead of you, leap off the walk's front edge
  // and dive into the water, a ring and a few drops where they went in, and they're gone (Dec 12, later, Adrian: they floated, sinking
  // through the walk). Mine: the run, the arc, the splash.
  for (const [x, y] of RATS) {
    if (x < l - 160 || x > right + 60) continue;
    let t0 = ratGone.get(x);
    if (t0 === undefined && Math.abs(vx - x) < 200 && vx > x) ratGone.set(x, (t0 = now));
    if (t0 === undefined) {
      onPlane(g, vx, DZ - 6, () => rat(g, x, y, 1, false, now + x));
      continue;
    }
    const e = (now - t0) / 1000;
    const RUN = 0.42;
    const DIVE = 0.36;
    if (e < RUN) {
      onPlane(g, vx, DZ - 6, () => rat(g, x - 150 * e, y, -1, true, now));
      continue;
    }
    const x0 = x - 150 * RUN;
    if (e < RUN + DIVE) {
      // Off the edge: forward across the walk's top, a little up, then down into the water.
      const u = (e - RUN) / DIVE;
      const z = DZ - 6 + (-DZ - 4 - (DZ - 6)) * Math.min(1, u * 1.6);
      const py = y - 10 * Math.sin(Math.PI * Math.min(1, u * 1.4)) + Math.max(0, u - 0.45) ** 2 * (WATER + 6 - y) * 3.3;
      onPlane(g, vx, z, () => {
        g.save();
        g.translate(x0 - 50 * u, Math.min(WATER + 8, py));
        g.rotate(-0.9 * Math.max(0, u - 0.35));
        g.translate(-(x0 - 50 * u), -Math.min(WATER + 8, py));
        rat(g, x0 - 50 * u, Math.min(WATER + 8, py), -1, true, now);
        g.restore();
      });
      continue;
    }
  }
  // Plates of ice drifting downstream on the channel, toward the mouth (the water runs out).
  onPlane(g, vx, 40, () => {
    for (let k = 0; k < 10; k++) {
      const span = 3600;
      const x = ((k * 397 + now * 0.012) % span) - 100;
      if (x < l - 80 || x > right + 80) continue;
      const w = 10 + h2(k, 3) * 22;
      const y = WATER + 1 + Math.sin(now / 800 + k) * 0.6;
      ell(g, 'rgba(190,210,232,.5)', x, y, w, 2.2);
      ell(g, 'rgba(240,246,252,.5)', x - w * 0.2, y - 0.8, w * 0.6, 0.9);
    }
  });
  void road;
}

// ---------- The light (the War Room's way): moonlight cold through the mouth and the grates, the lanterns small and warm ----------
const LK = 0.25;
const MAP_BOX = [M.LEFT - 200, -900, M.END - M.LEFT + 600, 1500];
let LM = null;
let lmRoad = null;
function lightMap(road) {
  if (LM && lmRoad === road) return LM;
  lmRoad = road;
  const [bx, by, bw, bh] = MAP_BOX;
  const Mc = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const A = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = Mc.getContext('2d');
  const a = A.getContext('2d');
  for (const g of [m, a]) {
    g.scale(LK, LK);
    g.translate(-bx, -by);
  }
  const at = (y) => clamp01((y - by) / bh);
  // Ambient: night blue, darker up in the vault and down at the water; the culvert closed and darker.
  for (let x = bx; x < bx + bw; x += 16) {
    const top = x > M.MOUTH + 30 ? -500 : roof(road, x);
    const shut = x > M.PIPE[0] - 40 && x < M.PIPE[1] + 20 ? 0.84 : x > M.HEAD + 60 && x < M.MOUTH - 120 ? 0.8 : 1;
    const c = (v) => rgb(v.map((n) => Math.round(n * shut)));
    m.fillStyle = vgrad(m, by, by + bh, [
      [0, c([18, 22, 34])],
      [at(top - 30), c([40, 48, 70])],
      [at(top + 120), c([122, 138, 172])],
      [at(380), c([150, 166, 200])],
      [at(WATER - 10), c([136, 152, 186])],
      [at(WATER + 30), c([96, 112, 146])],
      [1, c([20, 24, 34])],
    ]);
    m.fillRect(x, by, 17, bh);
  }
  m.globalCompositeOperation = 'multiply';
  const list = pieces(road);
  for (const p of list) {
    for (let x = p.x0 + 14; x < p.x1; x += 34) {
      glow(m, '70,76,90', x, p.y + 42, 46, 0.24, 26);
      glow(m, '56,60,72', x, p.y + 132, 70, 0.4, 80);
    }
  }
  // Under the gallery and the main: their shade on what's below.
  for (const [x0, x1, y] of [M.GALLERY, M.MAIN]) for (let x = x0 + 20; x < x1; x += 40) glow(m, '60,66,80', x, y + 40, 50, 0.4, 30);
  m.globalCompositeOperation = 'lighten';
  // The mouth: the moon in off the snow, cold and wide.
  glow(m, '206,220,246', M.MOUTH + 40, 300, 460, 0.95, 260);
  glow(m, '230,238,252', M.MOUTH - 40, 340, 200, 0.9, 120);
  // The grates: shafts of moonlight down to the water.
  const shaft = (g, x, w, fill, spread) => {
    const top = roof(road, x) - 20;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(x - w / 2, top);
    g.lineTo(x + w / 2, top);
    g.lineTo(x + w / 2 + spread, top + 460);
    g.lineTo(x - w / 2 + spread * 0.2, top + 460);
    g.fill();
  };
  for (const [gx, gw] of M.GRATES) {
    shaft(m, gx, gw, 'rgba(206,222,246,.85)', 50);
    glow(m, '196,214,240', gx + 30, Math.min(WATER, roof(road, gx) + 300), 110, 0.6, 40);
  }
  // The hole over the fallen arch.
  glow(m, '180,198,230', (M.FALLEN[0] + M.FALLEN[1]) / 2 + 40, 300, 180, 0.7, 160);
  // The lanterns: small warm pools, nothing more.
  for (const [x, y] of [M.LANTERNS[0], [M.LANTERNS[1][0] + 24, M.LANTERNS[1][1] - 46]]) {
    glow(m, '236,200,160', x, y + 20, 150, 0.85, 110);
    glow(m, '255,226,190', x, y, 50, 0.9, 40);
  }
  // The street lamp up the shaft; its light down through the cover onto the landing and the ladder (Dec 12, later).
  glow(m, '220,200,170', (SH_X[0] + SH_X[1]) / 2, -200, 140, 0.8, 400);
  glow(m, '236,206,170', (LAD.holes[0] + LAD.holes[3]) / 2, LAD.foot - 40, 110, 0.9, 120);
  // Enough to see a fighter by on every floor.
  for (const p of list) for (let x = p.x0 + 20; x < p.x1; x += 70) glow(m, '176,190,220', x, p.y - 22, 80, 0.55, 48);
  for (const [x0, x1, y] of [M.GALLERY, M.MAIN, M.BOX]) for (let x = x0 + 20; x < x1; x += 70) glow(m, '176,190,220', x, y - 22, 80, 0.55, 48);
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  for (const [gx, gw] of M.GRATES) shaft(a, gx, gw, 'rgba(170,196,236,.07)', 50);
  glow(a, '150,180,230', M.MOUTH + 40, 330, 260, 0.12, 160);
  for (const [x, y] of [M.LANTERNS[0], [M.LANTERNS[1][0] + 24, M.LANTERNS[1][1] - 46]]) {
    glow(a, '255,160,80', x, y, 120, 0.14, 100);
    glow(a, '255,190,110', x, y, 26, 0.3, 22);
  }
  glow(a, '255,190,130', (SH_X[0] + SH_X[1]) / 2, -300, 60, 0.18, 300);
  const softly = (c, px) => {
    const s = canvas(c.width, c.height);
    const g = s.getContext('2d');
    g.filter = `blur(${px}px)`;
    g.drawImage(c, 0, 0);
    return s;
  };
  LM = { M: softly(Mc, 5), A: softly(A, 6) };
  return LM;
}
let MB = null;
// Over everyone: the near water, the light, the lanterns' flicker, snow and motes in the grates' light, drips, mist, the corners down.
export function drawDrainOver(g, road, seen, now, camp) {
  live(camp, now);
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  const near = yAt(WATER, -DZ);
  const deep = Math.max(325, near + 330 - near);
  g.save();
  g.beginPath();
  g.moveTo(l - 30, near + deep + 5);
  for (let x = Math.floor(l / 16) * 16 - 32; x <= Math.min(right + 32, M.MOUTH); x += 16) g.lineTo(x, near + Math.sin(x / 47 + now / 420) * 2.6 + Math.sin(x / 19 - now / 270) * 1.4);
  g.lineTo(Math.min(right + 40, M.MOUTH + 8), near + deep + 5);
  g.closePath();
  g.clip();
  g.drawImage(nearWater(1), l - 20, near - 5, seen.w + 40, deep);
  g.fillStyle = 'rgba(20,40,80,.35)';
  g.fillRect(l - 20, near - 5, seen.w + 40, deep);
  g.restore();
  for (let n = Math.floor(l / 21); n * 21 < Math.min(right, M.MOUTH); n++) {
    const x = n * 21 + h2(n, 71) * 14;
    const k = Math.sin(now / 520 + n * 2.3);
    g.fillStyle = `rgba(196,214,240,${(0.16 + 0.18 * k * h2(n, 72)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x + k * 3, near + Math.sin(x / 47 + now / 420) * 2.6, Math.max(0.5, 4 + 4 * k), 0.9, 0, 0, TAU);
    g.fill();
  }
  // The closed front over the tunnel and the headwall's near half (Dec 12, later), the bank's front tufts.
  drawCover(g, vx, l, road, right);
  if (right > P.xa - 60 && l < P.xb + 600) {
    drawFace(g, vx, 'front');
    onPlane(g, vx, -28, () => stamp(g, cornerDrift(), P.xa, FACE_Y));
  }
  if (right > M.MOUTH + 30) onPlane(g, vx, -14, () => put(g, bankPlants(true)));
  drawRatSplash(g, vx, l, right, now);
  // The light.
  const w = Math.ceil(seen.w * LK) + 2;
  const h = Math.ceil(seen.h * LK) + 2;
  // Reused while it's big enough (a zoom changes w and h every frame; a new canvas each time was churn).
  if (!MB || MB.width < w || MB.height < h) MB = canvas(Math.ceil(w * 1.2), Math.ceil(h * 1.2));
  const m = MB.getContext('2d');
  const L = lightMap(road);
  const [bx, by] = MAP_BOX;
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-over';
  m.fillStyle = '#0c0e14';
  m.fillRect(0, 0, w, h);
  m.drawImage(L.M, (l - bx) * LK, (seen.t - by) * LK, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(MB, 0, 0, w, h, l, seen.t, w / LK, h / LK);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(L.A, (l - bx) * LK, (seen.t - by) * LK, w, h, l, seen.t, w / LK, h / LK);
  // The lamplight down the shaft (Dec 12, later: the ladder film's light, in the drain too).
  if (l < M.SHAFT[1] + 200) drawShaftLight(g, vx, now);
  // The lanterns' flames, their light broken on the water under them.
  for (const [x, y] of [M.LANTERNS[0], lanternAt(now)]) {
    if (x < l - 80 || x > right + 80) continue;
    const k = 0.75 + 0.25 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y);
    // His, rolling: its light swings with it down the pipe.
    if (y !== M.LANTERNS[0][1]) glow(g, '255,190,110', x, y - 10, 110, 0.12 * k, 70);
    glow(g, '255,170,80', x, y - 3, 22, 0.3 * k);
    for (let i = 0; i < 8; i++) {
      const dy = 4 + h2(i, x) * 60;
      const sway = (h2(i, x + 1) - 0.5) * (10 + dy * 0.5) + Math.sin(now / 380 + i * 1.7) * 4;
      g.fillStyle = `rgba(255,176,90,${(0.22 * k * (1 - dy / 80)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x + sway, near + dy, Math.max(0.5, 1.5 + h2(i, x + 2) * 5), 0.9, 0, 0, TAU);
      g.fill();
    }
  }
  // Snow sifting down each grate's shaft, turning in the light; motes.
  for (const [gx, gw] of M.GRATES) {
    if (gx < l - 160 || gx > right + 160) continue;
    const top = roof(road, gx);
    for (let i = 0; i < 26; i++) {
      const u = ((now / (7000 + i * 300) + h2(i, gx)) % 1 + 1) % 1;
      const x = gx + (h2(i, 2) - 0.5) * gw * (0.6 + u) + u * 34 + Math.sin(now / 900 + i) * 6;
      const al = 0.6 * Math.sin(u * Math.PI);
      g.fillStyle = `rgba(236,244,252,${al.toFixed(3)})`;
      const s = 1 + h2(i, 4) * 1.2;
      g.fillRect(x, top + u * (WATER - top), s, s);
    }
  }
  // Snow blown in at the mouth, thinning as it comes.
  if (right > M.MOUTH - 700) {
    for (let i = 0; i < 70; i++) {
      const u = ((now / (5200 + h2(i, 1) * 3000) + h2(i, 2)) % 1 + 1) % 1;
      const x = M.MOUTH + 360 - u * (420 + h2(i, 3) * 520);
      const y = 120 + h2(i, 5) * 330 + Math.sin(now / 600 + i) * 12 + u * 40;
      if (x < l - 10 || x > right + 10 || (x < M.MOUTH && x > M.HEAD - 100 && (y < M.TUNNEL_TOP + 10 || y > M.SILL[2] - 2))) continue;
      const fade = x > M.MOUTH ? 1 : clamp01(1 - (M.MOUTH - x) / 600);
      g.fillStyle = `rgba(236,244,252,${(0.7 * fade * Math.sin(u * Math.PI)).toFixed(3)})`;
      g.fillRect(x, y, 1.4, 1.4);
    }
  }
  // Outside, snow falling all over the bank, slow, drifting with the wind toward the mouth.
  if (right > M.MOUTH - 40) {
    const w = right - l;
    for (let i = 0; i < 110; i++) {
      const s = 0.6 + h2(i, 11);
      const x = l + ((((h2(i, 12) * w - now * 0.014 * s + Math.sin(now / 900 + i) * 6) % w) + w) % w);
      if (x < M.MOUTH - 20) continue;
      const y = seen.t + ((h2(i, 13) * seen.h + now * 0.03 * s) % seen.h);
      g.fillStyle = `rgba(236,244,252,${(0.5 + 0.3 * h2(i, 14)).toFixed(2)})`;
      g.fillRect(x, y, 1.2 * s, 1.2 * s);
    }
  }
  g.globalCompositeOperation = 'source-over';
  if (l < M.SHAFT[1] + 200) drawShaftSnow(g, vx, now);
  // Drips off the vault, rings where they land.
  for (let n = Math.floor(l / 290); n * 290 < right; n++) {
    const per = 1500 + h2(n, 4) * 1700;
    const u = ((now + h2(n, 5) * per) % per) / per;
    const x = n * 290 + h2(n, 6) * 260;
    if (x > M.HEAD) continue;
    if (u < 0.62) {
      g.fillStyle = 'rgba(200,216,236,.5)';
      g.fillRect(x, mix(roof(road, x), WATER, (u / 0.62) ** 2), 1.2, 4);
    } else {
      const r = (u - 0.62) / 0.38;
      g.strokeStyle = `rgba(200,218,240,${(0.36 * (1 - r)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, WATER + 1, 2 + r * 14, 0.6 + r * 2.6, 0, 0, TAU);
      g.stroke();
    }
  }
  // Mist lying on the water, cold.
  for (let n = Math.floor((l - 200) / 170); n * 170 < Math.min(right + 200, M.MOUTH - 100); n++) {
    const x = n * 170 + Math.sin(now / 2600 + n * 1.7) * 40;
    glow(g, '150,170,200', x, WATER + 3, 130, 0.08 + 0.04 * Math.sin(now / 1900 + n), 13);
  }
  if (right > M.MOUTH) drawNear(g, vx, l, right);
  g.drawImage(vignette(), l - 4, seen.t - 4, seen.w + 8, seen.h + 8);
}
let VIG = null;
function vignette() {
  if (VIG) return VIG;
  VIG = canvas(240, 135);
  const g = VIG.getContext('2d');
  const f = g.createRadialGradient(120, 64, 40, 120, 64, 156);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.7, 'rgba(0,2,8,.2)');
  f.addColorStop(1, 'rgba(0,2,8,.66)');
  g.fillStyle = f;
  g.fillRect(0, 0, 240, 135);
  return VIG;
}
