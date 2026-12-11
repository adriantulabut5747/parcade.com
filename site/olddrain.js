// Area 1, The Old Drain's picture (Dec 11, Adrian: "really detailed and texturized", Area 14's water, "natural look of textures", blue
// "cuz its a snow area", snow at the entrance and drifted in through the cave, "like the hidden cave"; the War Room's light; triple A).
// Built the way Area 14's drains are (drownway.js): the far wall, piers at the middle depth, the vault nearest you, the floors as
// mossart.js blocks with sunkart.js's brick, Area 14's water; then the War Room's light, a baked map multiplied over the world and
// everyone in it. Cold: every bake is turned to the night's blue (`cool`), the map's ambient is moonlight, the only warmth the Boss's
// two lanterns and the street lamp's glow down the shaft. Snow blows in at the mouth, sifts down every street grate, and freezes where
// water runs. Layout: drainmap.js. Every shape, colour and number mine, unseen.
import { sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, glow, hgrad, mix, seeded, vgrad } from './paint.js';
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
const roof = (road, x) => drownRoof(road, x);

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
  baked('od-wallend', [M.MOUTH - 40, -560, 60, 1360], (g) => {
    const x = M.MOUTH;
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

// ---------- The mouth: the portal's stone, the night outside, the cut grate on its hinge ----------
// The night outside, on its own far plane: sky, the moon's glow, the snow bank under the cliff, bushes, falling snow (live).
const OUT_Z = 140;
const outsideArt = () =>
  baked('od-out', [M.MOUTH - 200, -700, 1400, 1400], (g) => {
    const x0 = M.MOUTH - 200;
    g.fillStyle = vgrad(g, -700, 700, [[0, '#04070f'], [0.45, '#0b1424'], [0.7, '#16233a'], [1, '#0a1220']]);
    g.fillRect(x0, -700, 1400, 1400);
    glow(g, '170,196,236', M.MOUTH + 520, -160, 520, 0.35, 420);
    const r = seeded(212);
    for (let k = 0; k < 90; k++) ell(g, `rgba(220,230,246,${(0.2 + r() * 0.5).toFixed(2)})`, x0 + r() * 1400, -680 + r() * 560, 0.6 + r() * 0.6, 0.6);
    // The cliff, dark against the sky, its snow on the ledges.
    g.fillStyle = '#0c121c';
    g.beginPath();
    g.moveTo(x0, -700);
    for (let x = x0; x <= x0 + 1400; x += 20) g.lineTo(x, -380 + Math.sin(x / 170) * 60 + vn(x / 40, 9) * 50 + (x - x0) * -0.12);
    g.lineTo(x0 + 1400, -700);
    g.closePath();
    g.fill();
    for (let x = x0; x < x0 + 1400; x += 7) if (vn(x / 30, 10) > 0.55) ell(g, 'rgba(190,208,232,.35)', x, -330 + Math.sin(x / 170) * 60 + vn(x / 40, 9) * 50 + (x - x0) * -0.12 + 10, 6, 1.6);
    // The bank: snow in long soft swells down to the water's edge, the moon on its crests.
    const bank = (x) => 470 + Math.sin(x / 210) * 18 + vn(x / 70, 11) * 20 - (x - M.MOUTH) * 0.16;
    g.fillStyle = vgrad(g, 160, 520, [[0, '#9fb2cc'], [0.35, '#6e83a4'], [1, '#2a3650']]);
    g.beginPath();
    g.moveTo(x0, 700);
    for (let x = x0; x <= x0 + 1400; x += 10) g.lineTo(x, bank(x));
    g.lineTo(x0 + 1400, 700);
    g.closePath();
    g.fill();
    for (let x = x0; x < x0 + 1400; x += 3) seg(g, 'rgba(236,244,252,.55)', 1.2, [[x, bank(x)], [x + 3, bank(x + 3)]]);
    // Bushes and dead stems poking through, dark, a rime of snow on top.
    for (let k = 0; k < 16; k++) {
      const x = M.MOUTH + 40 + r() * 1100;
      const y = bank(x) + 6;
      const w = 20 + r() * 40;
      g.fillStyle = '#0d131c';
      g.beginPath();
      g.ellipse(x, y - w * 0.3, w, w * 0.45, 0, Math.PI, 0);
      g.fill();
      for (let s = 0; s < 6; s++) seg(g, '#0d131c', 1.2, [[x + (r() - 0.5) * w, y - 4], [x + (r() - 0.5) * w * 1.4, y - w * 0.5 - r() * 20]]);
      ell(g, 'rgba(220,232,246,.6)', x, y - w * 0.72, w * 0.7, 2.4);
    }
    soften(g, 1.2);
  }, sharp(0.6));
// The portal from inside (Dec 11): the vault ends in the cliff's headwall, old cut stone over the opening, its arch ring along the soffit,
// icicles off it where the mouth's drip freezes. The night shows under it. Its left end fades into the vault's brick, so no seam.
const portalArt = (road) => {
  const x = M.MOUTH;
  const top = roof(road, x - 10);
  const R = 460;
  const sof = (px) => top - 4 - 16 * clamp01((px - x) / 220) + (vn(px / 30, 7) - 0.5) * 2;
  return baked('od-portal', [x - 50, -900, R + 50, top + 940], (g) => {
    g.save();
    g.beginPath();
    g.moveTo(x - 50, -900);
    g.lineTo(x + R, -900);
    for (let px = x + R; px >= x - 50; px -= 6) g.lineTo(px, sof(px));
    g.closePath();
    g.clip();
    ashlar(g, x - 50, x + R, -900, top + 20, 311, STONE, false);
    frost(g, x - 50, x + R, top - 260, top, 313, 1.4);
    g.fillStyle = vgrad(g, -900, top, [[0, 'rgba(2,3,6,.96)'], [0.7, 'rgba(2,3,6,.5)'], [1, 'rgba(2,3,6,.12)']]);
    g.fillRect(x - 50, -900, R + 50, top + 940);
    cool(g, x - 50, -900, R + 50, top + 940, 0.45);
    g.restore();
    // The ring's voussoirs along the soffit, a keystone proud over the opening's middle.
    for (let px = x - 40, k = 0; px < x + R; px += 22, k++) {
      const h = k === 6 ? 24 : 18;
      fillPts(g, rgb(blend(STONE.dark, STONE.lit, 0.2 + h2(k, 7) * 0.4)), [[px + 1, sof(px) - h], [px + 21, sof(px + 22) - h], [px + 21, sof(px + 22)], [px + 1, sof(px)]]);
      seg(g, 'rgba(220,232,246,.22)', 0.8, [[px + 1, sof(px) - 0.8], [px + 21, sof(px + 22) - 0.8]]);
    }
    icicles(g, x - 30, x + R, (px) => sof(px) + 1, 319, 2.2);
    // Its left end into the vault: faded out over the first 50.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, x - 50, x, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x - 50, -900, 50, top + 940);
    g.globalCompositeOperation = 'source-over';
  }, sharp(0.8));
};
// The bank outside the mouth, at the sill's height: snow from the portal's foot on out, its near face falling away in shade.
const apronArt = () =>
  baked('od-apron', [M.MOUTH - 10, 300, 600, WATER + 120 - 300], (g) => {
    const x0 = M.MOUTH - 10;
    const top = (px) => M.SILL[2] + 2 - Math.max(0, px - M.MOUTH) * 0.07 - vn(px / 60, 21) * 8 - vn(px / 17, 22) * 3;
    g.fillStyle = vgrad(g, 330, WATER + 120, [[0, '#c4d4e8'], [0.12, '#8396b4'], [0.5, '#2c3850'], [1, '#0c111a']]);
    g.beginPath();
    g.moveTo(x0, WATER + 120);
    for (let px = x0; px <= x0 + 600; px += 6) g.lineTo(px, top(px));
    g.lineTo(x0 + 600, WATER + 120);
    g.closePath();
    g.fill();
    for (let px = x0; px < x0 + 600; px += 3) seg(g, 'rgba(240,246,252,.7)', 1.4, [[px, top(px)], [px + 3, top(px + 3)]]);
    // Dead stems and a bush through it, a rime on each.
    const r = seeded(1213);
    for (let k = 0; k < 7; k++) {
      const px = M.MOUTH + 60 + r() * 480;
      for (let s = 0; s < 5; s++) seg(g, '#141a24', 1.1, [[px + (r() - 0.5) * 8, top(px) + 2], [px + (r() - 0.5) * 22, top(px) - 12 - r() * 24]]);
    }
    soften(g, 0.6);
  }, sharp(0.8));
// The grate, cut through and wrenched off, leaning on the bank outside the mouth half in the snow (the bright cut ends: Parker's,
// docs/story.md's ledger). Baked; on the bank's plane.
const grateArt = () =>
  baked('od-grate', [-60, -170, 120, 180], (g) => {
    g.save();
    g.rotate(-0.32);
    const w = 70;
    const h = 150;
    g.lineCap = 'round';
    for (let k = 0; k <= 7; k++) {
      const x = -w / 2 + (k * w) / 7;
      const cut = k > 1 && k < 6;
      const y1 = cut ? -30 - h2(k, 3) * 24 : 0;
      seg(g, IRON[1], 3.4, [[x, -h], [x, y1]]);
      seg(g, 'rgba(150,170,196,.4)', 0.9, [[x + 0.9, -h], [x + 0.9, y1]]);
      if (cut) ell(g, 'rgba(236,242,250,.95)', x, y1, 1.7, 1.2);
    }
    for (const y of [-h + 4, -h + 64]) {
      seg(g, IRON[1], 4, [[-w / 2 - 2, y], [w / 2 + 2, y]]);
      seg(g, 'rgba(236,244,252,.75)', 1.4, [[-w / 2, y - 1.8], [w / 2, y - 1.8]]);
    }
    for (const y of [-h + 20, -h + 110]) {
      g.fillStyle = IRON[2];
      g.fillRect(-w / 2 - 8, y - 4, 10, 8);
    }
    g.restore();
    // The snow it's sunk in, drifted against its foot.
    g.fillStyle = 'rgba(206,220,240,.95)';
    g.beginPath();
    g.ellipse(4, 2, 46, 10, 0, Math.PI, 0);
    g.fill();
    seg(g, 'rgba(250,252,255,.8)', 1.2, [[-38, -1], [44, -1]]);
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
let PIECES = null;
let piecesOf_ = null;
function pieces(road) {
  if (piecesOf_ === road) return PIECES;
  piecesOf_ = road;
  const spots = [...road.checks, ...road.foes, ...(road.chests ?? []), { x: M.TROLLEY, y: 420 }];
  PIECES = road.platforms
    .filter((pl) => ['walk', 'culvert', 'step', 'shaft', 'sill', 'stone', 'ledge', 'crate'].includes(pl.dr))
    .map((pl) => {
      const crate = pl.dr === 'crate';
      const stone = pl.dr === 'sill' || pl.dr === 'stone';
      const p = {
        x0: pl.x, x1: pl.x + pl.w, y: pl.y, rp: 0, k: 'walk', w: pl.w, key: 'od', top: 'mossy', cave: false, float: false, pl, u: 1, brick: !stone && !crate, plain: true,
        face: crate ? crateFace : stone ? stoneFace : walkFace,
        paintTop: crate ? crateTop : stone ? stoneTop : walkTop,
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
const culvertBack = () => {
  const [a, b] = M.PIPE;
  return baked('od-culvert', [a - 20, CROWN - 40, b - a + 40, M.CULVERT[2] + 30 - CROWN + 40], (g) => {
    const top = CROWN - 40;
    brickWall(g, a - 20, b + 20, top, M.CULVERT[2] + 30, 517, { bw: 24, bh: 9, render: 0 });
    // The barrel's curve: darker up into its crown and down to its foot; the floor's wet line.
    g.fillStyle = vgrad(g, top, M.CULVERT[2] + 30, [[0, 'rgba(2,3,6,.9)'], [0.35, 'rgba(2,3,6,.35)'], [0.7, 'rgba(2,3,6,.15)'], [1, 'rgba(2,3,6,.6)']]);
    g.fillRect(a - 20, top, b - a + 40, M.CULVERT[2] + 70 - top);
    // Rings: a course of headers every 150, proud a little, lit on top.
    for (let x = a + 40; x < b; x += 150) {
      g.fillStyle = 'rgba(160,120,90,.1)';
      g.fillRect(x - 7, top, 14, M.CULVERT[2] + 30 - top);
      g.fillStyle = 'rgba(2,3,6,.18)';
      g.fillRect(x + 7, top, 4, M.CULVERT[2] + 30 - top);
    }
    // Damp in sheets, slime at the foot, a dark tide line.
    const r = seeded(533);
    for (let x = a + r() * 60; x < b; x += 60 + r() * 100) glow(g, '20,28,24', x, M.CULVERT[2] - 30 - r() * 60, 40 + r() * 40, 0.4, 50);
    g.fillStyle = vgrad(g, M.CULVERT[2] - 30, M.CULVERT[2] + 4, [[0, 'rgba(24,36,30,0)'], [1, 'rgba(24,36,30,.7)']]);
    g.fillRect(a - 20, M.CULVERT[2] - 30, b - a + 40, 40);
    cool(g, a - 20, top, b - a + 40, M.CULVERT[2] + 70 - top, 0.62);
    // Its top dies away into the vault's dark (never a ruled edge), and its two ends too.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, top, top + 90, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(a - 20, top, b - a + 40, 90);
    for (const [x0, x1] of [[a - 20, a + 40], [b + 20, b - 40]]) {
      g.fillStyle = hgrad(g, x0, x1, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(x0, x1), top, 60, M.CULVERT[2] + 80 - top);
    }
    g.globalCompositeOperation = 'source-over';
    soften(g, 0.8);
  }, sharp(0.8));
};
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
const coverArt = (k) =>
  sprite(`od-cover${k}`, [-40, -70, 80, 74], (g) => {
    if (k === 0) {
      // The foot of a fallen rib: a lump of its ring, bricks still in their courses, its broken top.
      g.save();
      g.beginPath();
      g.moveTo(-18, 2);
      g.lineTo(-16, -40);
      g.lineTo(-8, -54);
      g.lineTo(4, -50);
      g.lineTo(14, -58);
      g.lineTo(18, -30);
      g.lineTo(20, 2);
      g.closePath();
      g.clip();
      brickWall(g, -40, 40, -70, 6, 77, { bw: 22, bh: 9, render: 0 });
      g.fillStyle = hgrad(g, -18, 20, [[0, 'rgba(220,230,244,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(2,3,6,.5)']]);
      g.fillRect(-20, -60, 40, 64);
      cool(g, -40, -70, 80, 74, 0.55);
      g.restore();
      for (let i = 0; i < 12; i++) ell(g, 'rgba(70,52,40,.9)', -24 + h2(i, 1) * 50, 1 - h2(i, 2) * 4, 2 + h2(i, 3) * 3, 1.2 + h2(i, 4) * 1.6);
    } else {
      // The crate that came off his trolley, on its side, a board sprung.
      const p = { x0: -24, x1: 24, y: -52, w: 48, foot: 0 };
      crateFace(g, p, -24, 24, 0);
      fillPts(g, WOOD[3], [[-20, -30], [8, -34], [10, -29], [-18, -25]]);
      ell(g, 'rgba(0,0,0,.4)', 0, 1, 26, 2.4);
    }
  });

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
const shaftArt = (road) => {
  const top = roof(road, M.SHAFT[0] + 50);
  return baked('od-shaft', [SH_X[0] - 30, -760, SH_X[1] - SH_X[0] + 60, top + 790], (g) => {
    const [a, b] = SH_X;
    // The shaft's walls going up into the dark, brick on its far face, its cheeks in shade.
    g.save();
    g.beginPath();
    g.rect(a, -760, b - a, top + 760 + 20);
    g.clip();
    brickWall(g, a, b, -760, top + 30, 829, { bw: 24, bh: 10, render: 0 });
    g.fillStyle = vgrad(g, -760, top + 30, [[0, 'rgba(255,200,140,.25)'], [0.18, 'rgba(2,3,6,.6)'], [0.7, 'rgba(2,3,6,.5)'], [1, 'rgba(2,3,6,.2)']]);
    g.fillRect(a, -760, b - a, top + 790);
    for (const [x, d] of [[a, 1], [b, -1]]) {
      g.fillStyle = hgrad(g, x, x + d * 30, [[0, 'rgba(2,3,6,.95)'], [0.5, 'rgba(2,3,6,.5)'], [1, 'rgba(2,3,6,0)']]);
      g.fillRect(Math.min(x, x + d * 30), -760, 30, top + 790);
    }
    cool(g, a, -760, b - a, top + 790, 0.7);
    g.restore();
    // The ladder: two stringers, rungs, the street's light on their tops.
    const lx = (a + b) / 2;
    for (const d of [-12, 12]) {
      seg(g, '#0c0e12', 4, [[lx + d, -760], [lx + d, M.SHAFT[2] - 2]]);
      seg(g, 'rgba(206,214,232,.3)', 0.8, [[lx + d + 1.2, -760], [lx + d + 1.2, M.SHAFT[2] - 2]]);
    }
    for (let ry = M.SHAFT[2] - 20; ry > -760; ry -= 22) {
      seg(g, '#2a2c30', 2.6, [[lx - 12, ry], [lx + 12, ry]]);
      seg(g, 'rgba(230,214,190,.3)', 0.8, [[lx - 12, ry - 1.2], [lx + 12, ry - 1.2]]);
    }
  }, sharp(0.85));
};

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
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  Q = g.getTransform().a || 1;
  pieceFrame(g, l, right);
  evict(l, right);
  g.drawImage(sky(), l - 20, seen.t - 40, seen.w + 40, seen.h + 80);
  // The night outside the mouth, on its own far plane.
  if (right > M.MOUTH - 300) onPlane(g, vx, OUT_Z, () => put(g, outsideArt()));
  const lastT = Math.floor((M.MOUTH - 1) / BWT);
  onPlane(g, vx, WZ, () => {
    const [a, b] = tiles(vx, l, right, WZ, 20);
    g.save();
    g.beginPath();
    g.rect(-1e5, -2000, 1e5 + M.MOUTH, 4000);
    g.clip();
    for (let i = Math.max(-2, a); i <= Math.min(b, lastT); i++) put(g, wallTile(i));
    g.restore();
    if (right > M.MOUTH - 300) put(g, wallEndArt());
  });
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
    g.rect(SH_X[1], -2000, M.MOUTH - SH_X[1], 4000);
    g.rect(SH_X[0], roof(road, M.SHAFT[0] + 50) - 2, SH_X[1] - SH_X[0], 3000);
    g.clip();
    for (let i = Math.max(-2, a); i <= Math.min(b, lastT); i++) put(g, roofTile(road, i));
    g.restore();
    if (right > M.MOUTH - 200) put(g, portalArt(road));
  });
  if (right > M.MOUTH - 200) {
    onPlane(g, vx, 0, () => put(g, apronArt()));
    onPlane(g, vx, 8, () => {
      g.save();
      g.translate(M.MOUTH + 90, M.SILL[2] - 6);
      put(g, grateArt());
      g.restore();
    });
  }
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
  if (l < M.BRINK[0] + 60 && right > M.BRINK[0] - 60) drawBrinkEnd(g, vx, now);
  // The culvert's rails and what's on its floor: the cover, the trolley, his lantern.
  if (l < M.CULVERT[1] && right > M.CULVERT[0]) {
    drawRails(g, vx);
    M.COVER.forEach(([x], k) => {
      if (x + 60 > l && x - 60 < right) onPlane(g, vx, 0, () => stamp(g, coverArt(k), x + 15, M.CULVERT[2]));
    });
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
  for (const [z, pad, tile] of [[WZ, 20, wallTile], [VZ, 40, (i) => roofTile(road, i)]]) {
    const [a, b] = tiles(vx, l, right, z, pad);
    for (let i = Math.max(-2, a); i <= Math.min(b, lastT); i++) if (done(tile(i))) return;
  }
  for (const x of M.RIBS) if (x > l && x < right && done(pierArt(road, x))) return;
  if (right > M.FALLEN[0] && l < M.FALLEN[1] && done(rubbleArt())) return;
  if (l < M.PIPE[1] && right > M.PIPE[0] && done(culvertBack())) return;
  if (right > M.MOUTH - 600 && (done(outsideArt()) || done(portalArt(road)) || done(apronArt()))) return;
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
function drawLife(g, road, vx, l, right, now) {
  // Rats: they sit until you're near (the camera's middle is near you), then run off ahead of you and go into the water.
  onPlane(g, vx, DZ - 6, () => {
    for (const [x, y] of RATS) {
      if (x < l - 60 || x > right + 60) continue;
      let t0 = ratGone.get(x);
      if (t0 === undefined && Math.abs(vx - x) < 200 && vx > x) ratGone.set(x, (t0 = now));
      if (t0 === undefined) rat(g, x, y, 1, false, now + x);
      else {
        const e = (now - t0) / 1000;
        const px = x - 210 * e - 60 * e * e;
        if (e < 1.4) rat(g, px, y + (e > 1 ? (e - 1) * 60 : 0), -1, true, now);
      }
    }
  });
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
    const top = roof(road, x);
    const shut = x > M.PIPE[0] - 40 && x < M.PIPE[1] + 20 ? 0.84 : 1;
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
  // The street lamp up the shaft.
  glow(m, '220,200,170', (SH_X[0] + SH_X[1]) / 2, -200, 140, 0.8, 400);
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
  for (let x = Math.floor(l / 16) * 16 - 32; x <= Math.min(right + 32, M.MOUTH + 380); x += 16) g.lineTo(x, near + Math.sin(x / 47 + now / 420) * 2.6 + Math.sin(x / 19 - now / 270) * 1.4);
  g.lineTo(Math.min(right + 40, M.MOUTH + 400), near + deep + 5);
  g.closePath();
  g.clip();
  g.drawImage(nearWater(1), l - 20, near - 5, seen.w + 40, deep);
  g.fillStyle = 'rgba(20,40,80,.35)';
  g.fillRect(l - 20, near - 5, seen.w + 40, deep);
  g.restore();
  for (let n = Math.floor(l / 21); n * 21 < Math.min(right, M.MOUTH + 380); n++) {
    const x = n * 21 + h2(n, 71) * 14;
    const k = Math.sin(now / 520 + n * 2.3);
    g.fillStyle = `rgba(196,214,240,${(0.16 + 0.18 * k * h2(n, 72)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x + k * 3, near + Math.sin(x / 47 + now / 420) * 2.6, Math.max(0.5, 4 + 4 * k), 0.9, 0, 0, TAU);
    g.fill();
  }
  // The light.
  const w = Math.ceil(seen.w * LK) + 2;
  const h = Math.ceil(seen.h * LK) + 2;
  if (!MB || MB.width !== w || MB.height !== h) MB = canvas(w, h);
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
      if (x < l - 10 || x > right + 10) continue;
      const fade = x > M.MOUTH ? 1 : clamp01(1 - (M.MOUTH - x) / 600);
      g.fillStyle = `rgba(236,244,252,${(0.7 * fade * Math.sin(u * Math.PI)).toFixed(3)})`;
      g.fillRect(x, y, 1.4, 1.4);
    }
  }
  g.globalCompositeOperation = 'source-over';
  // Drips off the vault, rings where they land.
  for (let n = Math.floor(l / 290); n * 290 < right; n++) {
    const per = 1500 + h2(n, 4) * 1700;
    const u = ((now + h2(n, 5) * per) % per) / per;
    const x = n * 290 + h2(n, 6) * 260;
    if (x > M.MOUTH) continue;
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
  for (let n = Math.floor((l - 200) / 170); n * 170 < right + 200; n++) {
    const x = n * 170 + Math.sin(now / 2600 + n * 1.7) * 40;
    glow(g, '150,170,200', x, WATER + 3, 130, 0.08 + 0.04 * Math.sin(now / 1900 + n), 13);
  }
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
