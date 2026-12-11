// Area 15, Shade's fight: the Shroud Hall (Nov 30). Adrian's picks: the Shroud Hall from three looks (a high vault full of hanging grey
// shrouds moving in a draft; when she's hidden the cloth parts where she walks through; some shrouds have a body-shaped dent that isn't
// her); the floors' layout kept; tells while she's hidden (flames lean, her steps, a heartbeat as she nears); all six fixed parts (Area 14's
// stone, the War Room's light, the tells, darker with every life she loses, scare beats, Area 16 later). Every shape, number, colour and
// sound here is mine, unseen by him.
//
// Built like Rods' Fishery (fishery.js): `bakeShroud` is the arena's picture (Area 14's wall of her cut stone at the back with two
// tall arches, the water, two rows of far shrouds in the haze, the hall's side walls with the door you come in by on the left, then
// art.js's 2.5D floors); `drawShroudLive` the near shrouds that sway and part, the dents, grit, smoke, the front arch; `note` reads the
// snapshot each frame (who parts what, her steps, landings, heartbeat, candles out for good); `drawShroudOver` the light map over
// everyone and her eyes at your back (Behind You) over that.
import { sprite, stamp } from './heroes.js';
import { canvas, clamp01, ease, glow, hgrad, mix, seeded, vgrad } from './paint.js';
import { DZ, onPlane, pr, sOf, yAt } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { LURK_WARN, MAPS, PROC_WARN, SHADE, STEPS_PER_SEC, W } from './sim.js';
import { HUSH_CANDLES, LAVA_Y, candleLit, candleWax, hushSlab, hushStructure, setCandleLook } from './art.js';
import { BWT, GR, GS, GSTAND, SH, drawGateLight, gateArt, gatePath, shadeWall, snuffLight, snuffPost } from './drownway.js';
import { ashlar } from './sunkart.js';
import { h2, vn } from './mossart.js';
import { play, playAt, setSongLevel } from './audio.js';
import { positionOf } from './fx.js';
import { mouthRock } from './homeart.js';

const { rgb, blend, ell, seg, fillPts } = J;
export const HUSH_MAP = MAPS.findIndex((m) => m.name === 'The Hush');
const PL = MAPS[HUSH_MAP].platforms;
const [FLOOR, MID, LEFT, RIGHT, HIGH] = PL;
const VX = W / 2;
const P = (x, y, z) => pr(VX, x, y, z);
// The far wall's depth, the two rows of far shrouds, the hall's side walls (their inner faces at these x, the play line's own units).
const BACK = 250;
const ROWS = [170, 90];
const WALL_L = 54;
const WALL_R = 946;
const BASE = { hi: [170, 168, 158], mid: [122, 121, 113], low: [80, 79, 74], deep: [38, 39, 38], damp: [50, 47, 40] };

// ---------- Cloth ----------
// One shroud: gathered on rings at the top, its sides wavering and flaring a little, a ragged hem with torn strips, folds across it, damp
// darkening the foot, now and then a stain or a tear. `k` 1 near (outlined), less for the far rows (flatter, no outline).
function clothPath(g, cx, top, w, len, seed, tongue = 26) {
  const half = w / 2;
  const flare = w * 0.08;
  const rings = Math.max(2, Math.round(w / 11));
  const n = 7;
  g.beginPath();
  g.moveTo(cx - half, top + 1);
  for (let i = 1; i <= rings; i++) {
    const x = cx - half + (w * i) / rings;
    g.quadraticCurveTo(x - w / rings / 2, top + 4.5, x, top + 1);
  }
  for (let j = 1; j <= n; j++) g.lineTo(cx + half + flare * (j / n) + (h2(seed, j) - 0.5) * 2.4, top + len * (j / n) * 0.96);
  // The hem: a slow wave with small uneven steps, now and then a torn tongue hanging lower (an even zigzag read as a saw).
  const xr = cx + half + flare;
  const xl = cx - half - flare;
  const foot = (x) => top + len + (vn(x / 11 + seed * 0.37, 57) - 0.5) * 9;
  for (let x = xr, k = 0; x > xl; k++) {
    const nx = Math.max(xl, x - 3 - h2(seed + 11, k) * 6);
    if (h2(seed + 7, k) < 0.14 && x - xl > 7 && xr - x > 7) {
      const sl = Math.min(tongue, 8 + h2(seed + 9, k) * 18);
      const m = (x + nx) / 2;
      g.lineTo(x, foot(x));
      g.lineTo(m + 1.2, foot(m) + sl * 0.55);
      g.lineTo(m - 0.4, foot(m) + sl);
      g.lineTo(m - 1.6, foot(m) + sl * 0.45);
    } else g.lineTo(x, foot(x) + (h2(seed + 3, k) - 0.5) * 2.4);
    x = nx;
  }
  g.lineTo(xl, foot(xl));
  for (let j = n; j >= 1; j--) g.lineTo(cx - half - flare * (j / n) + (h2(seed + 1, j) - 0.5) * 2.4, top + len * (j / n) * 0.96);
  g.closePath();
}
function paintCloth(g, cx, top, w, len, seed, k = 1, tone = 0, tongue = 26) {
  const half = w / 2 + w * 0.08;
  const C = (u) => rgb(blend(blend(BASE.low, BASE.hi, u), BASE.deep, tone));
  const folds = 3 + Math.floor(h2(seed, 21) * 3);
  const stops = [];
  for (let f = 0; f <= folds * 2; f++) stops.push([f / (folds * 2), C(f % 2 ? 0.15 + h2(seed, f) * 0.2 : 0.55 + h2(seed, f + 30) * 0.35)]);
  clothPath(g, cx, top, w, len, seed, tongue);
  g.fillStyle = hgrad(g, cx - half, cx + half, stops);
  g.fill();
  // In the vault's shadow at the top, damp at the foot.
  g.fillStyle = vgrad(g, top, top + len + 20, [[0, 'rgba(4,5,5,.55)'], [0.28, 'rgba(4,5,5,0)'], [0.8, rgb(BASE.damp, 0.12)], [1, rgb(BASE.damp, 0.55)]]);
  g.fill();
  if (k < 1) return;
  g.save();
  g.clip();
  // Two broad, faint creases from the rings, and a stain.
  for (const d of [-0.22, 0.27]) {
    g.strokeStyle = 'rgba(10,11,11,.13)';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(cx + d * w * 0.6, top + 4);
    g.quadraticCurveTo(cx + d * w * 1.1, top + len * 0.5, cx + d * w + (h2(seed, d * 9) - 0.5) * 6, top + len);
    g.stroke();
  }
  ell(g, rgb(BASE.damp, 0.16), cx + (h2(seed, 41) - 0.5) * w * 0.5, top + len * (0.45 + h2(seed, 42) * 0.35), w * 0.22, 9 + h2(seed, 43) * 10);
  if (h2(seed, 44) < 0.45) {
    // A tear: a ragged hole, its frayed edge catching a little light.
    const tx = cx + (h2(seed, 45) - 0.5) * w * 0.4;
    const ty = top + len * (0.3 + h2(seed, 46) * 0.4);
    const pts = [];
    for (let a = 0; a < 9; a++) {
      const r = (3 + h2(seed, 50 + a) * 3.5) * (a % 2 ? 0.6 : 1);
      pts.push([tx + Math.cos((a / 9) * Math.PI * 2) * r, ty + Math.sin((a / 9) * Math.PI * 2) * r * 1.8]);
    }
    fillPts(g, 'rgba(4,6,6,.9)', pts);
    seg(g, 'rgba(200,198,186,.25)', 0.9, [...pts.slice(5), pts[0]]);
  }
  g.restore();
  clothPath(g, cx, top, w, len, seed, tongue);
  g.strokeStyle = 'rgba(6,7,7,.85)';
  g.lineWidth = 1.6;
  g.stroke();
}

// Someone standing behind the cloth: a head and shoulders pressed into it, lit along their tops, shade round them.
function dentShape(g, s = 1) {
  g.beginPath();
  g.arc(0, 4 * s, 7.5 * s, 0, Math.PI * 2);
  g.moveTo(-15 * s, 24 * s);
  g.quadraticCurveTo(-14 * s, 13 * s, -3 * s, 12 * s);
  g.lineTo(3 * s, 12 * s);
  g.quadraticCurveTo(14 * s, 13 * s, 15 * s, 24 * s);
  g.lineTo(11 * s, 54 * s);
  g.lineTo(-11 * s, 54 * s);
  g.closePath();
}
const dentSprite = () =>
  sprite('shroud-dent', [-24, -10, 48, 70], (g) => {
    g.filter = 'blur(1.8px)';
    g.save();
    g.scale(1.14, 1.06);
    dentShape(g);
    g.fillStyle = 'rgba(6,7,7,.34)';
    g.fill();
    g.restore();
    dentShape(g);
    g.fillStyle = 'rgba(206,204,192,.2)';
    g.fill();
    g.strokeStyle = 'rgba(236,234,222,.26)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 4, 7, Math.PI * 1.1, Math.PI * 1.9);
    g.moveTo(-14, 22);
    g.quadraticCurveTo(-13, 14, -3, 13);
    g.moveTo(3, 13);
    g.quadraticCurveTo(13, 14, 14, 22);
    g.stroke();
    g.filter = 'none';
    // Only the head and shoulders press in; below the chest it's lost in the folds (a whole outline read as a tombstone).
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, 20, 44, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
    g.fillRect(-30, 20, 60, 50);
    g.globalCompositeOperation = 'source-over';
  });

// ---------- The bake ----------
function farWall(g, left, wide) {
  const s = sOf(BACK);
  const xa = VX + (left - VX) / s - 40;
  const xb = VX + (left + wide - VX) / s + 40;
  // Area 14's own wall of her stone (drownway.js), on its own layer: shadeWall softens the whole canvas it paints on.
  const c = canvas(g.canvas.width, g.canvas.height);
  const w = c.getContext('2d');
  w.setTransform(g.getTransform());
  onPlane(w, VX, BACK, () => {
    for (let i = 0; xa + i * 640 < xb; i++) {
      w.save();
      w.translate(xa + i * 640 - (9 + i) * 640, 0);
      shadeWall(w, 9 + i);
      w.restore();
    }
    // Two tall piers, the bay between them framing her shelf, pointed arches going up out of sight.
    for (const px of [VX - 150, VX + 150, VX - 450, VX + 450]) pier(w, px);
    for (const [a, b] of [[VX - 450, VX - 150], [VX - 150, VX + 150], [VX + 150, VX + 450]]) arch(w, a + 22, b - 22);
  });
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(c, 0, 0);
  g.restore();
  // A cold pale light far behind her shelf, from nowhere.
  glow(g, '176,196,192', VX, 190, 360, 0.12, 300);
}
function pier(g, x, seed = Math.round(x) + 7) {
  const hw = 22;
  ashlar(g, x - hw, x + hw, -120, LAVA_Y + 30, seed, SH, false);
  for (let y = -120, n = 0; y < LAVA_Y + 30; y += 21, n++) {
    for (const d of [-1, 1]) {
      const ww = (n + (d > 0 ? 1 : 0)) % 2 ? 12 : 20;
      g.fillStyle = rgb(blend(SH.mid, SH.lit, 0.15 + h2(n, x + d) * 0.3));
      g.fillRect(d < 0 ? x - hw : x + hw - ww, y + 1, ww, 19);
      g.fillStyle = rgb(SH.sun, 0.1);
      g.fillRect(d < 0 ? x - hw : x + hw - ww, y + 1, ww, 1.3);
    }
  }
  g.fillStyle = hgrad(g, x - hw, x + hw, [[0, 'rgba(3,4,5,.55)'], [0.4, 'rgba(3,4,5,0)'], [0.85, 'rgba(200,210,206,.05)'], [1, 'rgba(3,4,5,.4)']]);
  g.fillRect(x - hw, -120, hw * 2, LAVA_Y + 150);
}
// An iron candle ring hung on three chains from the vault, its two candles at its ends (their flames are HUSH_CANDLES 10-13, art.js).
function crown(g, i) {
  const [[xa, ya], [xb, yb]] = [HUSH_CANDLES[10 + i * 2], HUSH_CANDLES[11 + i * 2]];
  const cx = (xa + xb) / 2;
  const cy = (ya + yb) / 2 + 2;
  const rx = (xb - xa) / 2 + 3;
  const hook = [cx + (i ? 6 : -5), cy - 230];
  for (const d of [-1, 0, 1]) {
    const [ex, ey] = [cx + d * rx * 0.86, cy + (d ? 0 : -4)];
    const n = Math.floor(Math.hypot(ex - hook[0], ey - hook[1]) / 6);
    for (let j = 0; j < n; j++) {
      const u = j / n;
      g.strokeStyle = j % 2 ? '#1b1f21' : '#2e3436';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(mix(hook[0], ex, u), mix(hook[1], ey, u), j % 2 ? 0.8 : 2, 3, Math.atan2(ex - hook[0], hook[1] - ey) * -1, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // The ring: its far half, then its near half lit along the top, cups at the ends, old wax hanging off it.
  g.lineWidth = 3.4;
  g.strokeStyle = '#121517';
  g.beginPath();
  g.ellipse(cx, cy, rx, 5, 0, Math.PI, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#1d2224';
  g.beginPath();
  g.ellipse(cx, cy, rx, 5, 0, 0, Math.PI);
  g.stroke();
  g.strokeStyle = 'rgba(170,176,172,.4)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(cx, cy - 1, rx, 5, 0, 0.2, Math.PI - 0.2);
  g.stroke();
  for (const [x, y] of [[xa, ya], [xb, yb]]) {
    fillPts(g, '#24292b', [[x - 6, y], [x + 6, y], [x + 4, y + 5], [x - 4, y + 5]]);
    seg(g, 'rgba(170,176,172,.35)', 0.8, [[x - 6, y + 0.4], [x + 6, y + 0.4]]);
  }
  for (let j = 0; j < 5; j++) {
    const x = cx + (h2(j, i + 5) - 0.5) * rx * 1.6;
    seg(g, 'rgba(226,216,190,.7)', 1.3, [[x, cy + 4], [x, cy + 6 + h2(j, i + 9) * 9]]);
  }
}
function arch(g, a, b) {
  const m = (a + b) / 2;
  const spring = 230;
  const apex = 10;
  const at = (u) => {
    // A pointed arch: two arcs meeting at the apex.
    const side = u < 0.5 ? -1 : 1;
    const v = side < 0 ? u * 2 : (1 - u) * 2;
    const x = side < 0 ? mix(a, m, Math.sin((v * Math.PI) / 2) ** 0.8) : mix(b, m, Math.sin((v * Math.PI) / 2) ** 0.8);
    return [x, mix(spring, apex, 1 - (1 - v) ** 1.7)];
  };
  const N = 22;
  for (let i = 0; i < N; i++) {
    const [x0, y0] = at(i / N);
    const [x1, y1] = at((i + 0.9) / N);
    const nx0 = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0);
    const ny0 = -(x1 - x0) / Math.hypot(x1 - x0, y1 - y0);
    const t = 18;
    fillPts(g, rgb(blend(SH.mid, SH.lit, 0.12 + h2(i, a) * 0.3)), [[x0, y0], [x1, y1], [x1 - nx0 * t, y1 - ny0 * t], [x0 - nx0 * t, y0 - ny0 * t]]);
    seg(g, 'rgba(200,210,206,.1)', 0.9, [[x0, y0], [x1, y1]]);
  }
}
// A row of far shrouds on the plane at z, hazed, some trailing into the water; the near row has two dents of its own that never move.
// Dec 5 (Adrian: no water in her hall): they hang into the dark under the floors.
function farRow(g, z, seedBase, dents) {
  const s = sOf(z);
  onPlane(g, VX, z, () => farCloths(g, z, rowOf(seedBase, VX + (WALL_L - 40 - VX) / s, VX + (WALL_R + 40 - VX) / s), dents));
}
// A row's shrouds from xa to xb on its plane: [x, w, len, top, seed, i].
function rowOf(seedBase, xa, xb) {
  const list = [];
  let x = xa + h2(seedBase, 1) * 30;
  for (let i = 0; x < xb; i++) {
    const w = 22 + h2(seedBase + i, 2) * 26;
    list.push([x, w, 150 + h2(seedBase + i, 3) * 340, 10 + h2(seedBase + i, 4) * 30, seedBase * 31 + i, i]);
    x += w + 10 + h2(seedBase + i, 5) * 34;
  }
  return list;
}
function farCloths(g, z, list, dents) {
  const foot = LAVA_Y;
  for (const [x, w, len, top, seed, i] of list) {
    g.save();
    g.beginPath();
    g.rect(x - 60, top - 20, 120, foot - top + 18);
    g.clip();
    paintCloth(g, x, top, w, Math.min(len, foot - top + 30), seed, 0, 0.25 + (z / BACK) * 0.4);
    g.restore();
    if (dents.includes(i)) {
      g.globalAlpha = 0.8;
      stamp(g, dentSprite(), x, Math.min(top + len, foot) - 64);
      g.globalAlpha = 1;
    }
  }
}
// The hall's side walls: the front face cut toward you (the left one with the door), the inner face carried back to the far wall in
// courses that run to the vanishing point, darker as they go.
function sideWall(g, X, dir, top, left, wide) {
  const yTop = top - 60;
  // The inner face goes down to the water at every depth; the front face on under it (the water's front covers it).
  const yBot = LAVA_Y + 2;
  const face = [P(X, yTop, -DZ), P(X, yTop, BACK), P(X, yBot, BACK), P(X, yBot, -DZ)];
  fillPts(g, rgb(SH.seam), face);
  let y = yTop;
  for (let row = 0; y < yBot; row++) {
    const h = 20 + h2(row, 3 + dir) * 14;
    let z = -DZ - h2(row, 5) * 40;
    for (let k = 0; z < BACK; k++) {
      const len = 38 + h2(row * 7 + k, 6 + dir) * 60;
      const z0 = Math.max(-DZ, z + 1.4);
      const z1 = Math.min(BACK, z + len - 1.4);
      if (z1 > z0) {
        const back = clamp01((z0 + z1) / 2 / BACK);
        const v = h2(row + k * 3, 9 + dir);
        const tone = blend(blend(SH.dark, v > 0.88 ? SH.lit : SH.mid, 0.05 + v * 0.8), SH.seam, back * 0.55);
        fillPts(g, rgb(tone), [P(X, y + 1, z0), P(X, y + 1, z1), P(X, y + h - 1, z1), P(X, y + h - 1, z0)]);
        seg(g, rgb(SH.sun, 0.09 * (1 - back)), 1, [P(X, y + 1.4, z0), P(X, y + 1.4, z1)]);
      }
      z += len;
    }
    y += h;
  }
  // Seep and the water's mark at its foot.
  fillPts(g, 'rgba(14,22,20,.5)', [P(X, LAVA_Y - 40, -DZ), P(X, LAVA_Y - 40, BACK), P(X, yBot, BACK), P(X, yBot, -DZ)]);
  // The front face, toward you: her stone in courses, quoins down the corner so the edge is never a ruled line.
  onPlane(g, VX, -DZ, () => {
    const s = sOf(-DZ);
    const far = dir < 0 ? VX + (left - 20 - VX) / s : VX + (left + wide + 20 - VX) / s;
    const [xa, xb] = dir < 0 ? [far, X] : [X, far];
    g.save();
    g.beginPath();
    const foot = LAVA_Y + 60;
    g.rect(xa, yTop, xb - xa, foot - yTop);
    g.clip();
    ashlar(g, xa, xb, yTop, foot, 300 + dir, SH, false);
    g.fillStyle = hgrad(g, xa, xb, dir < 0 ? [[0, 'rgba(2,3,4,.7)'], [1, 'rgba(2,3,4,.15)']] : [[0, 'rgba(2,3,4,.15)'], [1, 'rgba(2,3,4,.7)']]);
    g.fillRect(xa, yTop, xb - xa, foot - yTop);
    g.restore();
  });
  // Quoins down the corner, each carried round onto the inner face by its own length, long and short, so the corner is never a
  // ruled line.
  for (let yy = yTop, n = 0; yy < LAVA_Y + 60; yy += 22, n++) {
    const ww = n % 2 ? 13 : 24;
    const c = blend(SH.mid, SH.lit, 0.25 + h2(n, X) * 0.35);
    const back = Math.min(BACK, -DZ + (n % 2 ? 24 : 11));
    if (yy < LAVA_Y) fillPts(g, rgb(blend(c, SH.seam, 0.3)), [P(X, yy + 1, -DZ), P(X, yy + 1, back), P(X, Math.min(LAVA_Y, yy + 21), back), P(X, Math.min(LAVA_Y, yy + 21), -DZ)]);
    onPlane(g, VX, -DZ, () => {
      const x0 = dir < 0 ? X - ww : X;
      fillPts(g, rgb(c), [[x0, yy + 1], [x0 + ww, yy + 1 + (h2(n, 3) - 0.5) * 1.2], [x0 + ww, yy + 21], [x0, yy + 21 + (h2(n, 4) - 0.5) * 1.2]]);
      g.fillStyle = rgb(SH.sun, 0.14);
      g.fillRect(x0, yy + 1, ww, 1.3);
    });
  }
}
// The way in from Area 14 is the Veiled Gate (Dec 1, the same door as Area 14's end, drownway.js); you walk out of it along the left
// ledge (entrance.js `youX` starts at its middle). Dec 9 (Adrian: flat on the wall's front it "doesn't look real"; the Way Down's
// tunnel headwall, larchfall.js PORTAL, his reference for the angle, the gate's look and size kept, the ledge fitted to it): the left
// wall's corner is cut by a face from the front line (z -DZ) back to the wall's inner face, at the tunnel's slant (SL_M x per z), its
// foot crossing the play line at x 0, just short of the ledge's end, so the door opens onto the ledge. The face is painted in its own
// units u (the gate's x as it was) and laid on that plane: in strips for the bake, one transform at the door for what moves. Under the
// ledge's top the wall stays square; the cut corner's floor is the ledge's stone. Numbers mine.
const GATE_X = 12;
const SL_M = 2.67;
const SL = { ua: GATE_X - 75, ub: GATE_X + 75, xa: -SL_M * DZ, xb: WALL_L, zb: WALL_L / SL_M };
const slantP = (u, y) => {
  const t = (u - SL.ua) / (SL.ub - SL.ua);
  return P(mix(SL.xa, SL.xb, t), y, mix(-DZ, SL.zb, t));
};
// The face round u as one transform, exact at height y0 (pr keeps x at every height, so uprights stay upright).
function slantM(u, y0) {
  const p = slantP(u, y0);
  const pu = slantP(u + 1, y0);
  const d = p[1] - slantP(u, y0 - 1)[1];
  const a = pu[0] - p[0];
  const b = pu[1] - p[1];
  return [a, b, 0, d, p[0] - a * u, p[1] - b * u - d * y0];
}
function onSlant(g, fn, n = 1) {
  for (let i = 0; i < n; i++) {
    const a = mix(SL.ua, SL.ub, i / n);
    const b = mix(SL.ua, SL.ub, (i + 1) / n);
    g.save();
    g.transform(...slantM(n > 1 ? (a + b) / 2 : GATE_X, LEFT.y));
    if (n > 1) {
      g.beginPath();
      g.rect(a - 0.3, -3000, b - a + 0.6, 6000);
      g.clip();
    }
    fn();
    g.restore();
  }
}
// Someone on the play line in the face's units, so the door's cloth parts for them.
const toSlant = (o) => {
  const [a, b, , d, e, f] = slantM(GATE_X, LEFT.y);
  const u = (o.x - e) / a;
  return { x: u, y: (o.y - f - b * u) / d };
};
// The face: her stone, quoins down its front corner (never a ruled line against the front face), darker going back, the gate on it.
function slantFace(g, top) {
  const { ua, ub } = SL;
  const yTop = top - 60;
  const foot = LEFT.y + 2;
  g.save();
  g.beginPath();
  g.rect(ua, yTop, ub - ua, foot - yTop);
  g.clip();
  ashlar(g, ua - 4, ub + 4, yTop, foot, 305, SH, false);
  g.fillStyle = hgrad(g, ua, ub, [[0, 'rgba(2,3,4,.3)'], [1, 'rgba(2,3,4,.55)']]);
  g.fillRect(ua, yTop, ub - ua, foot - yTop);
  g.restore();
  for (let y = yTop, n = 0; y < foot; y += 22, n++) {
    const w = n % 2 ? 13 : 24;
    const y1 = Math.min(foot, y + 21);
    fillPts(g, rgb(blend(SH.mid, SH.lit, 0.25 + h2(n, 77) * 0.35)), [[ua, y + 1], [ua + w, y + 1 + (h2(n, 3) - 0.5) * 1.2], [ua + w, y1], [ua, y1 + (h2(n, 4) - 0.5) * 1.2]]);
    g.fillStyle = rgb(SH.sun, 0.14);
    g.fillRect(ua, y + 1, w, 1.3);
  }
  stamp(g, gateArt(), GATE_X, LEFT.y);
}
// The cut corner's floor: the ledge's own stone and shading carried back to the face's foot (the ledge draws over its part), a joint or
// two, the face's shade along its foot.
function slantSill(g) {
  const y = LEFT.y;
  // Dec 9 (Adrian: the floor and then the platform's side "should be the same"): the ledge itself carried on to the wall's front, its
  // top, front and coping drawn by the ledge's own code (art.js `hushSlab`); the cut corner's floor behind it in the ledge's gradient;
  // the face's shade only a thin line at its foot.
  g.save();
  g.beginPath();
  for (const [px, py] of [P(SL.xa, y, -DZ), P(SL.xb, y, SL.zb), P(WALL_L, y, -DZ)]) g.lineTo(px, py);
  g.clip();
  g.fillStyle = vgrad(g, yAt(y, DZ), yAt(y, -DZ), [[0, '#30383a'], [0.55, '#4f5859'], [1, '#646d6c']]);
  g.fill();
  g.restore();
  hushSlab(g, { x: SL.xa, y, w: LEFT.x - SL.xa + 12 }, seeded(4219), 20);
  fillPts(g, 'rgba(2,3,4,.25)', [P(SL.xa, y, -DZ), P(SL.xb, y, SL.zb), P(SL.xb, y, SL.zb - 2.5), P(SL.xa + 6, y, -DZ)]);
}

export function bakeShroud(g, view, left, top, wide, tall) {
  g.fillStyle = '#030405';
  g.fillRect(left, top, wide, tall);
  farWall(g, left, wide);
  g.fillStyle = 'rgba(5,7,8,.45)';
  g.fillRect(left, top, wide, tall);
  farRow(g, ROWS[0], 11, []);
  g.fillStyle = vgrad(g, top, LAVA_Y, [[0, 'rgba(5,7,8,.5)'], [0.6, 'rgba(10,13,14,.3)'], [1, 'rgba(14,18,18,.4)']]);
  g.fillRect(left, top, wide, LAVA_Y - top);
  farRow(g, ROWS[1], 23, [2, 9]);
  g.fillStyle = 'rgba(6,8,9,.18)';
  g.fillRect(left, top, wide, tall);
  // No water (Dec 5, Adrian): the hall goes down into the dark under its floors.
  g.fillStyle = vgrad(g, LAVA_Y - 70, LAVA_Y + 50, [[0, 'rgba(3,4,5,0)'], [1, '#030405']]);
  g.fillRect(left, LAVA_Y - 70, wide, top + tall - LAVA_Y + 70);
  sideWall(g, WALL_L, -1, view.t, left, wide);
  sideWall(g, WALL_R, 1, view.t, left, wide);
  hallFront(g, view.t, PL);
}
// What stands in front of her hall's back: the rings, the floors (art.js's, Area 15's since Nov 28; the left ledge runs into the door, so
// its wall end has no chains) and the Veiled Gate on its turned face over the left ledge's end, its step and stands on the ledge's top.
function hallFront(g, top, floors) {
  slantSill(g);
  crown(g, 0);
  crown(g, 1);
  hushStructure(g, seeded(4217 + HUSH_MAP * 991), top - 40, floors, true, true);
  onSlant(g, () => slantFace(g, top), 12);
  // The ledge's candle stands in front of the face: drawn again over it.
  candleWax(g, ...HUSH_CANDLES[6]);
}

// ---------- Area 16 (Dec 5): the hall at the start of William's road, open into her stone past it ----------
// The road moves the hall left by `hx` (campaign.js HOME_ROAD `hall`). Adrian, later that day: no right wall and no door (the gate looked
// bad), a smooth way from one to the other. So on the road the hall has no right wall: its back (her stone, the piers and pointed arches,
// both rows of far shrouds, the haze) runs on, in live perspective, the whole way to his back hall, and the hall's right ledge just
// carries on, hung on its chains, over the drop to the first floor. Only the left wall, the rings and the hall's floors are one baked picture.
const HALL_L = -400;
// The right ledge, on to where the stretch begins (the sill floor in campaign.js).
const LEDGE_TO = 1060;
const hallSprite = (hx, top) =>
  sprite(`hall16_${hx}_${top}`, [hx + HALL_L, top, LEDGE_TO + 60 - HALL_L, LAVA_Y + 70 - top], (g) => {
    g.translate(hx, 0);
    sideWall(g, WALL_L, -1, top + 40, HALL_L, LEDGE_TO - HALL_L);
    hallFront(g, top + 40, PL.map((p) => (p === RIGHT ? { ...p, w: LEDGE_TO - p.x } : p)));
  });
// Where the stretch ends: his back hall (homeart.js draws from there).
const STRETCH_TO = 1520;
const STONE_TO = 1430;
// The hall's piers on her far wall, 300 apart, carried on along the stretch; a pointed arch between each two. Plane x, hall's own.
const PIERS = Array.from({ length: 15 }, (_, k) => VX - 450 + k * 300);
// Her stone at the far wall's depth, a tile at a time, with the piers and arches that fall on it. Painted as tile i + 20 moved back, so
// its seed never goes negative (`seeded` loops forever on one).
const backTile = (i, hx) =>
  sprite(`hall16w${i}_${hx}`, [i * BWT - 2, -360, BWT + 4, 1000], (g) => {
    g.save();
    g.translate(-20 * BWT, 0);
    shadeWall(g, i + 20);
    g.restore();
    const x0 = i * BWT - 340;
    const x1 = (i + 1) * BWT + 340;
    PIERS.forEach((p, k) => {
      const px = p + hx;
      if (px > x0 && px < x1) pier(g, px, 4000 + k * 13);
      const q = PIERS[k + 1] + hx;
      if (k + 1 < PIERS.length && q > x0 && px < x1) arch(g, px + 22, q - 22);
    });
  });
// Both rows of far shrouds along the whole way, in chunks of their plane.
const CH = 600;
const ROW_SEEDS = [11, 23];
let rows = null;
// Far back and hazed, so baked at 0.8 px a unit, not the screen's sharpness: tall chunks along the whole way stay small (about 2 MB each).
const LOW = new Map();
function lowBake(key, box, paint, k = 0.8) {
  let c = LOW.get(key);
  if (!c) {
    c = canvas(Math.ceil(box[2] * k), Math.ceil(box[3] * k));
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    LOW.set(key, c);
  }
  return c;
}
const rowChunk = (r, j, hx) =>
  lowBake(`hall16r${r}_${j}_${hx}`, [j * CH, -400, CH, LAVA_Y + 410], (g) => {
    const list = rows[r].filter(([x]) => x > j * CH - 70 && x < (j + 1) * CH + 70);
    // The near row keeps the hall's two still dents where they stand in her fight, and has a few more along the way.
    farCloths(g, ROWS[r], list, list.filter(([, , , , , i]) => (r === 1 && (i === 2 || i === 9)) || (r === 1 && i > 20 && h2(i, 77) < 0.08)).map(([, , , , , i]) => i));
  });
let haze = null;
let deep = null;
let roadShrouds = null;
// They hang from one height on the road, so the camera rising or dropping never moves or restarts them (Dec 5, Adrian).
const CLOTH_TOP = -480;
export function drawHallRoad(g, road, seen, who, now) {
  const hx = road.hall;
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = (l + right) / 2;
  if (l < STRETCH_TO) {
    const a0 = Math.max(l, hx + HALL_L) - 4;
    const b0 = Math.min(right, STRETCH_TO);
    const t0 = seen.t - 50;
    const h0 = seen.h + 100;
    g.save();
    g.beginPath();
    g.rect(a0, t0, b0 - a0, h0);
    g.clip();
    g.fillStyle = '#030405';
    g.fillRect(a0, t0, b0 - a0, h0);
    const tiles = (z, w) => {
      const s = sOf(z);
      return [Math.floor((vx + (a0 - vx) / s - 20) / w), Math.floor((vx + (b0 - vx) / s + 20) / w)];
    };
    const [a, b] = tiles(BACK, BWT);
    onPlane(g, vx, BACK, () => {
      for (let i = a; i <= b; i++) stamp(g, backTile(i, hx));
    });
    glow(g, '176,196,192', VX + hx, 190, 360, 0.12, 300);
    g.fillStyle = 'rgba(5,7,8,.45)';
    g.fillRect(a0, t0, b0 - a0, h0);
    if (!rows) {
      const s0 = sOf(ROWS[0]);
      const s1 = sOf(ROWS[1]);
      // Hung from far up, past where the camera ever looks, the hems where her fight has them: from the high stones no row of tops shows.
      const up = (list) => list.map(([x, w, len, top, seed, i]) => [x, w, len + top + 380, -380, seed, i]);
      rows = [up(rowOf(ROW_SEEDS[0], VX + (WALL_L - 40 - VX) / s0 + hx, (STRETCH_TO + 900) / s0)), up(rowOf(ROW_SEEDS[1], VX + (WALL_L - 40 - VX) / s1 + hx, (STRETCH_TO + 900) / s1))];
    }
    for (let r = 0; r < 2; r++) {
      if (r === 1) {
        haze ??= vgrad(g, -360, LAVA_Y, [[0, 'rgba(5,7,8,.5)'], [0.6, 'rgba(10,13,14,.3)'], [1, 'rgba(14,18,18,.4)']]);
        g.fillStyle = haze;
        g.fillRect(a0, Math.max(t0, -360), b0 - a0, LAVA_Y - Math.max(t0, -360));
      }
      const [c, d] = tiles(ROWS[r], CH);
      onPlane(g, vx, ROWS[r], () => {
        for (let j = c; j <= d; j++) stamp(g, rowChunk(r, j, hx));
      });
    }
    g.fillStyle = 'rgba(6,8,9,.18)';
    g.fillRect(a0, t0, b0 - a0, h0);
    // No water (Dec 5, Adrian): down into the dark under the floors.
    deep ??= vgrad(g, LAVA_Y - 70, LAVA_Y + 50, [[0, 'rgba(3,4,5,0)'], [1, '#030405']]);
    g.fillStyle = deep;
    g.fillRect(a0, LAVA_Y - 70, b0 - a0, Math.max(0, seen.t + seen.h + 50 - LAVA_Y + 70));
    // Her stone ends in his mountain's rock before his back hall (Dec 5, Adrian: it was a black band; homeart.js `mouthRock`).
    if (right > 1250) stamp(g, mouthRock());
    g.restore();
    for (const [x, y] of road.lanterns ?? []) {
      if (x < l - 60 || x > right + 60) continue;
      snuffPost(g, vx, x, y);
      snuffLight(g, vx, x, y, now);
    }
  }
  if (l < hx + LEDGE_TO + 60) stamp(g, hallSprite(hx, -360));
  // The hall's own cloth where it hangs in her fight, and more over the stretch's floors (Adrian loves them): each over a floor with none
  // above it, off the dogs, flags and lanterns.
  roadShrouds ??= hangShrouds(
    [
      ...NEAR.map((n) => [n.x + hx, n.on.y, n.w]),
      [-430, 420, 32], [-175, 120, 28], [-40, 195, 30], [150, 75, 32], [245, 195, 30], [335, 120, 26],
      [500, 55, 30], [730, 165, 26], [845, 255, 30], [1120, 432, 34], [1390, 432, 30],
    ],
    'home'
  );
  drawShrouds(g, roadShrouds, seen, who, now, CLOTH_TOP);
}

// ---------- The near shrouds, on the play line ----------
// Each hangs over a floor, its hem just above it, where whoever walks along there walks through it. `dent`: someone stands behind it now
// and then (never while it's parted).
const NEAR = [
  { x: 92, w: 34, on: LEFT, dent: false },
  { x: 196, w: 30, on: FLOOR, dent: true },
  { x: 290, w: 38, on: MID, dent: false },
  { x: 480, w: 34, on: HIGH, dent: false },
  { x: 670, w: 36, on: MID, dent: true },
  { x: 772, w: 28, on: FLOOR, dent: false },
  { x: 872, w: 32, on: RIGHT, dent: true },
].map((s, i) => ({ ...s, i, seed: 900 + i * 17, hem: s.on.y - 6 - Math.round(h2(i, 3) * 4), part: 0, sim: null }));
const nearSprite = (s, top) =>
  sprite(`shroud-near${s.i}_${Math.round(top)}`, [-s.w / 2 - 10, -70, s.w + 20, s.hem - top + 110], (g) => {
    // Its pole and the two chains it hangs by, up into the dark.
    for (const d of [-0.36, 0.36]) {
      g.strokeStyle = '#1d2123';
      g.lineWidth = 1.8;
      for (let y = -70; y < 0; y += 6) {
        g.beginPath();
        g.ellipse(d * s.w + ((y / 6) % 2 ? 0.6 : -0.6), y + 3, 1.2, 3, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    fillPts(g, '#1a1d1f', [[-s.w / 2 - 5, -2], [s.w / 2 + 5, -2], [s.w / 2 + 4, 2], [-s.w / 2 - 4, 2]]);
    seg(g, 'rgba(150,160,158,.25)', 0.8, [[-s.w / 2 - 4, -1.6], [s.w / 2 + 4, -1.6]]);
    // Its torn tongues end on the floor, never through it.
    paintCloth(g, 0, 0, s.w, s.hem - top, s.seed, 1, 0.12, s.on.y - s.hem - 2);
    // A torn notch up into the hem at each tear (clothOf's strips), so every strip ends tapered, never square where it meets the next.
    const n = s.w >= 34 ? 4 : 3;
    for (let j = 1; j < n; j++) {
      const x = -s.w / 2 - 10 + (j * (s.w + 20)) / n;
      const y = s.hem - top + (vn(x / 11 + s.seed * 0.37, 57) - 0.5) * 9;
      const up = 6 + h2(s.seed, 80 + j) * 5;
      const notch = [[x - 2.6, y + 4], [x - 0.3, y - up], [x + 0.3, y - up], [x + 2.4, y + 4]];
      g.globalCompositeOperation = 'destination-out';
      fillPts(g, '#000', notch);
      // Its outline only on the cloth, never hanging below the hem.
      g.globalCompositeOperation = 'source-atop';
      seg(g, 'rgba(6,7,7,.85)', 1.4, notch);
      g.globalCompositeOperation = 'source-over';
    }
  });
// How wide the cloth is pushed apart at y, for a body whose head's top is at `by` (head, neck, shoulders, body).
const GAP = [[-6, 0], [2, 8], [10, 7], [18, 13], [30, 12], [52, 10]];
function gapAt(u) {
  if (u <= GAP[0][0]) return 0;
  for (let i = 1; i < GAP.length; i++) if (u < GAP[i][0]) return mix(GAP[i - 1][1], GAP[i][1], (u - GAP[i - 1][0]) / (GAP[i][0] - GAP[i - 1][0]));
  return GAP[GAP.length - 1][1];
}
// The draft through the hall: a slow sway each, and a gust now and then that moves them all a little after each other.
const draft = (s, now) => Math.sin(now * 0.00063 + s.seed) * 0.012 + Math.sin(now * 0.00151 + s.seed * 2) * 0.005 + Math.max(0, Math.sin(now * 0.00021 - s.x * 0.002)) ** 6 * 0.03;
// The cloth's own physics (Nov 30, Adrian: "it doesn't even feel right"): the old shroud leaned as one stiff picture and had a body-shaped
// hole cut in it. Now each shroud is a grid of Verlet points hanging from its rings: whole across its top part, torn into strips below
// (each tear starting at its own height). Gravity, the hall's draft (reaching the hem a moment after the top), air damping, a capped speed.
// A body walking through pushes the strips it meets ahead of it, sweeps them to its back once it's past their middle, and lets them go;
// they swing back past hanging straight and settle in a swing or two. Rows are closer near the hem, where bodies bend the cloth. Each
// strip is a slice of the baked picture, every segment drawn sheared onto its two points.
const CG = 2000; // px/s², heavier than real so it doesn't float
const STEP = 1 / 120;
const DAMP = 0.986;
const ROWS_N = 14;
const rowAt = (u) => u * (1.6 - 0.6 * u); // 0..1 down the cloth, rows four times closer at the hem than at the rings
function clothOf(s, top) {
  if (s.sim?.top === top) return s.sim;
  const n = s.w >= 34 ? 4 : 3;
  const y0 = top + 1;
  const end = s.on.y + 4;
  const sw = (s.w + 20) / n;
  const ry = [];
  for (let r = 0; r <= ROWS_N; r++) ry.push(y0 + (end - y0) * rowAt(r / ROWS_N));
  // Where each tear between neighbours starts (rows above it are joined).
  const join = [];
  for (let j = 0; j < n - 1; j++) join.push(4 + Math.floor(h2(s.seed, 70 + j) * 3));
  const strips = [];
  for (let j = 0; j < n; j++) {
    const cx = s.x - s.w / 2 - 10 + (j + 0.5) * sw;
    const pts = [];
    for (let r = 0; r <= ROWS_N; r++) {
      // A new top (the view moved on): keep how far each point had swung.
      const was = s.sim?.strips[j]?.pts[r];
      const d = was ? was.x - s.sim.strips[j].cx : 0;
      const dv = was ? was.x - was.ox : 0;
      pts.push({ x: cx + d, y: ry[r], ox: cx + d - dv, oy: ry[r] });
    }
    strips.push({ j, cx, pts, side: 0 });
  }
  s.sim = { top, y0, end, sw, ry, join, strips, t: 0 };
  return s.sim;
}
function stepCloth(s, c, now) {
  if (!c.t || now - c.t > 250) c.t = now - STEP * 1000;
  const { ry, strips, join, sw } = c;
  let steps = 0;
  while (now - c.t >= STEP * 1000 && steps < 6) {
    c.t += STEP * 1000;
    steps++;
    for (const st of strips) {
      const P = st.pts;
      for (let r = 1; r <= ROWS_N; r++) {
        const p = P[r];
        // The draft: what the top feels now, the hem a moment later; each strip a little out of step with the next.
        const ax = CG * draft(s, c.t - r * 60 + st.j * 45) * 1.5;
        const vx = Math.max(-5, Math.min(5, (p.x - p.ox) * DAMP));
        const vy = Math.max(-5, Math.min(5, (p.y - p.oy) * DAMP));
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx + ax * STEP * STEP;
        p.y += vy + CG * STEP * STEP;
      }
      // Bodies: whoever stands in the strip pushes it aside. The side is set by where they are against the strip's middle, so a walker
      // drives it ahead, then sweeps it behind once past (never back and forth while they stand in it).
      for (const b of bodies) {
        const dx = st.cx - b.x;
        if (Math.abs(dx) > 40 || b.y < c.y0 || b.y - 60 > c.end) continue;
        if (Math.abs(dx) > 3 || !st.side) st.side = dx >= 0 ? 1 : -1;
        for (let r = 1; r <= ROWS_N; r++) {
          const p = P[r];
          const u = p.y - (b.y - 50);
          if (u < -6 || u > 56) continue;
          const hw = gapAt(u) + sw * 0.4 + 1;
          if ((p.x - b.x) * st.side >= hw) continue;
          // Pushed, not flung: it slides at most 2.5 a step (a walker is 1.6), so a strip swept from ahead to behind slides across the
          // body's front instead of jumping, and only a tenth of the push stays in it as speed.
          const mv = Math.max(-2.5, Math.min(2.5, b.x + st.side * hw - p.x));
          p.x += mv;
          p.ox += mv * 0.9;
        }
      }
    }
    for (let it = 0; it < 6; it++) {
      for (const st of strips) {
        const P = st.pts;
        P[0].x = st.cx;
        P[0].y = c.y0;
        for (let r = 0; r < ROWS_N; r++) link(P[r], P[r + 1], ry[r + 1] - ry[r], r === 0, 1);
        // A weak second link keeps it from kinking over a shoulder.
        for (let r = 0; r < ROWS_N - 1; r++) link(P[r], P[r + 2], ry[r + 2] - ry[r], r === 0, 0.12);
      }
      // Above its tear the cloth is one piece.
      for (let j = 0; j < join.length; j++) for (let r = 1; r <= join[j]; r++) link(strips[j].pts[r], strips[j + 1].pts[r], sw, false, 1);
    }
  }
}
function link(a, b, len, pinA, k) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  if (k < 1 && d <= len) return;
  const f = ((d - len) / d) * k;
  const fa = pinA ? 0 : 0.5;
  a.x += dx * f * fa;
  a.y += dy * f * fa;
  b.x -= dx * f * (1 - fa);
  b.y -= dy * f * (1 - fa);
}
// Whether the points between r0 and r2 sit where one straight draw from r0 to r2 would put them.
function straight(P, ry, r0, r2) {
  const a = P[r0];
  const b = P[r2];
  for (let k = r0 + 1; k < r2; k++) {
    const t = (ry[k] - ry[r0]) / (ry[r2] - ry[r0]);
    if (Math.abs(a.x + (b.x - a.x) * t - P[k].x) > 0.5 || Math.abs(a.y + (b.y - a.y) * t - P[k].y) > 0.5) return false;
  }
  return true;
}
// The same picture in shade, laid over a strip turned out of the hanging plane (away from the light). The shade fades in smoothly from
// the tears down, in the picture itself, so it never steps from one segment to the next.
const nearDark = (s, top, c) =>
  sprite(`shroud-neardk${s.i}_${Math.round(top)}`, [-s.w / 2 - 10, -70, s.w + 20, s.hem - top + 110], (g) => {
    stamp(g, nearSprite(s, top), 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, c.ry[2] - top, c.ry[8] - top, [[0, 'rgba(6,7,7,0)'], [1, 'rgb(6,7,7)']]);
    g.fillRect(-s.w / 2 - 10, -70, s.w + 20, s.hem - top + 110);
    g.globalCompositeOperation = 'source-over';
  });
function drawNear(g, s, top, now, fall = 0) {
  const spr = nearSprite(s, top);
  const c = clothOf(s, top);
  const dk = nearDark(s, top, c);
  if (!fall) stepCloth(s, c, now);
  g.save();
  if (fall > 0) {
    // Her Procession: off its rod, down onto the floor it hung over, gone into the figure standing up there.
    // The cloth only: its pole and chains stay up there.
    const drop = fall * fall * (s.on.y - top);
    g.beginPath();
    g.rect(s.x - 120, top + 4 + drop, 240, Math.max(0, s.on.y - top - 4 - drop));
    g.clip();
    g.translate(0, drop);
  }
  // The rod and chains, fixed.
  const sc = spr.width / spr.box[2];
  const head = c.y0 + 0.6 - top - spr.box[1];
  g.drawImage(spr, 0, 0, spr.width, head * sc, s.x + spr.box[0], top + spr.box[1], spr.box[2], head);
  const B = g.getTransform();
  const set = (a, b, cc, d, e, f) => g.setTransform(B.a * a + B.c * b, B.b * a + B.d * b, B.a * cc + B.c * d, B.b * cc + B.d * d, B.a * e + B.c * f + B.e, B.b * e + B.d * f + B.f);
  const { ry, sw, join, strips } = c;
  // How far each strip has turned against the rest (the whole sheet leaning doesn't turn it from the light): one shade per strip.
  const mean = [];
  for (let r = 0; r <= ROWS_N; r++) mean.push(strips.reduce((m, st) => m + st.pts[r].x - st.cx, 0) / strips.length);
  for (const st of strips) {
    const sx = st.j * sw * sc;
    const P = st.pts;
    let off = 0;
    for (let r = 6; r <= ROWS_N; r++) off += Math.abs(P[r].x - st.cx - mean[r]);
    const sa = Math.min(0.5, Math.max(0, off / (ROWS_N - 5) / 12 - 0.04));
    // Segments that lie on one line (within half a unit) go in one draw: a shroud hanging nearly still costs a draw or two a strip.
    for (let r0 = 0, r1; r0 < ROWS_N; r0 = r1) {
      const a = P[r0];
      for (r1 = r0 + 1; r1 < ROWS_N && straight(P, ry, r0, r1 + 1); r1++);
      const b = P[r1];
      const sy = (ry[r0] - top - spr.box[1]) * sc;
      // A hair of overlap down and across so no seam shows between draws or strips.
      const v = 1 + 0.6 / (ry[r1] - ry[r0]);
      const sh = Math.min((ry[r1] - ry[r0]) * sc * v, spr.height - sy);
      set(1, 0, b.x - a.x, b.y - a.y, a.x - sw / 2 - 0.3, a.y);
      g.drawImage(spr, sx, sy, sw * sc, sh, 0, 0, sw + 0.6, v);
      if (sa > 0.02) {
        g.globalAlpha = sa;
        g.drawImage(dk, sx, sy, sw * sc, sh, 0, 0, sw + 0.6, v);
        g.globalAlpha = 1;
      }
    }
  }
  g.setTransform(B);
  // The tears: the cloth's own outline where it's split, dark only as far as the two strips have come apart.
  g.lineWidth = 1;
  for (let j = 0; j < join.length; j++) {
    const L = strips[j];
    const R = strips[j + 1];
    // In runs of the same darkness (five steps), one path per edge a run.
    for (let r = join[j], r1; r < ROWS_N && ry[r + 1] < s.hem - 4; r = r1) {
      const step = (q) => Math.min(5, Math.round(Math.abs(L.pts[q + 1].x - L.cx - (R.pts[q + 1].x - R.cx)) / 1.4));
      const lv = step(r);
      for (r1 = r + 1; r1 < ROWS_N && ry[r1 + 1] < s.hem - 4 && step(r1) === lv; r1++);
      g.strokeStyle = `rgba(6,7,7,${(0.12 + lv * 0.11).toFixed(2)})`;
      g.beginPath();
      for (const [st, d] of [[L, 1], [R, -1]]) {
        g.moveTo(st.pts[r].x + (d * sw) / 2, st.pts[r].y);
        for (let q = r + 1; q <= r1; q++) g.lineTo(st.pts[q].x + (d * sw) / 2, st.pts[q].y);
      }
      g.stroke();
    }
  }
  g.restore();
  const k = draft(s, now);
  if (s.dent && s.part < 0.05 && !fall) {
    const per = 17000 + s.i * 3100;
    const lap = Math.floor((now + s.i * 5300) / per);
    const u = ((now + s.i * 5300) % per) / 3800;
    if (u < 1) {
      const a = Math.sin(u * Math.PI) ** 0.7;
      const dx = (h2(lap, s.i) - 0.5) * s.w * 0.3;
      const y = s.on.y - 58;
      g.globalAlpha = a;
      stamp(g, dentSprite(), s.x + dx + k * (y - top), y);
      // Every third time, eyes in it for a moment.
      if (lap % 3 === 1 && u > 0.42 && u < 0.56) {
        g.fillStyle = '#e8f0ea';
        g.globalAlpha = a * 0.7;
        g.beginPath();
        g.arc(s.x + dx + k * (y - top) - 3, y + 4, 1.1, 0, Math.PI * 2);
        g.arc(s.x + dx + k * (y - top) + 3, y + 4, 1.1, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }
  }
}

// The same cloth hung anywhere else (Dec 1, Adrian: Area 14's Shade stretch gets the hall's curtains): [x, floor y, width] each, `id`
// keeps their pictures apart from the hall's. `who` is everyone who can walk through them ({ x, y } at the feet).
export const hangShrouds = (list, id) =>
  list.map(([x, y, w], k) => ({ x, w, on: { y }, dent: false, i: `${id}${k}`, seed: 1300 + k * 23, hem: y - 6 - Math.round(h2(k, 3) * 4), part: 0, sim: null }));
export function drawShrouds(g, list, view, who, now, fixed = null) {
  const top = fixed ?? Math.floor((view.t - 8) / 48) * 48;
  const was = bodies;
  bodies = who;
  for (const s of list) if (s.x + s.w > view.l - 40 && s.x - s.w < view.l + view.w + 40) drawNear(g, s, top, now);
  bodies = was;
}

// ---------- The Veiled Gate's shroud (the stone and candles are drownway.js's, on both sides of the door) ----------
// The cloth hangs from a rod just over the impost, clipped to the opening; it parts for whoever walks through and the stands' flames lean
// as it swings. `foot` the gate's foot, `x` its middle; Area 14's on the play line, the hall's on its turned face (`onSlant`).
export const gateCloth = (id, x, foot) => ({ x, foot, top: foot + GS - 8, s: { x, w: 2 * GR - 14, on: { y: foot }, dent: false, i: `gate-${id}`, seed: 1471, hem: foot - 4, part: 0, sim: null } });
const GATE15 = gateCloth('hall', GATE_X, LEFT.y);
// Her entrance's walk out of it (entrance.js): the film draws you, not the room, so it says where you are.
let walker = null;
export const gateWalker = (x, y) => (walker = { x, y, at: performance.now() });
export function drawGateCloth(g, gate, who, now) {
  g.save();
  g.beginPath();
  gatePath(g, 0, gate.x, gate.foot, 2);
  g.clip();
  const was = bodies;
  bodies = who;
  drawNear(g, gate.s, gate.top, now);
  bodies = was;
  g.restore();
}
export function drawGateGlow(g, gate, who, now) {
  const c = gate.s.sim;
  let lean = 0;
  if (c) for (const st of c.strips) lean += (st.pts[ROWS_N].x - st.cx) / c.strips.length;
  let near = Infinity;
  for (const b of who) near = Math.min(near, Math.hypot(b.x - gate.x, b.y - gate.foot));
  drawGateLight(g, gate.x, gate.foot, Math.max(-2.5, Math.min(2.5, lean * 0.4)), clamp01(1 - (near - 60) / 240), now);
}
// The hall's gate is on its turned face: everyone's feet moved onto it (`toSlant`).
let gateWho = [];

// The hall's front arch, nearest you, over the tops of the near shrouds.
const ringSprite = (view) =>
  sprite(`shroud-ring${Math.round(view.l)},${Math.round(view.t)},${Math.round(view.w)}`, [view.l - 60, view.t - 90, view.w + 120, 190], (g) => {
    const under = (x) => view.t - 26 + ((x - VX) / (view.w / 2 + 60)) ** 2 * 96;
    const a = view.l - 60;
    const b = view.l + view.w + 60;
    g.fillStyle = '#050607';
    g.beginPath();
    g.moveTo(a, view.t - 90);
    for (let x = a; x <= b; x += 6) g.lineTo(x, under(x) - 22);
    g.lineTo(b, view.t - 90);
    g.fill();
    for (let x = a; x < b; x += 16) {
      const y0 = under(x);
      const y1 = under(x + 15);
      fillPts(g, rgb(blend(SH.dark, SH.mid, 0.3 + h2(x, 61) * 0.4)), [[x + 1, y0 - 22], [x + 15, y1 - 22], [x + 15, y1], [x + 1, y0]]);
      seg(g, rgb(SH.sun, 0.14), 0.9, [[x + 1, y0 - 0.6], [x + 15, y1 - 0.6]]);
    }
    g.fillStyle = vgrad(g, view.t - 90, view.t + 40, [[0, 'rgba(2,3,3,.9)'], [1, 'rgba(2,3,3,0)']]);
    g.fillRect(a, view.t - 90, b - a, 130);
  });

// ---------- What happens in the hall: read off the snapshot each frame ----------
let on = false;
let bodies = [];
let shade = null;
let lurks = [];
let lurkMix = 0;
// Candles out for good as she loses lives: these, in this order (the wall's sconces, then the floor's, the ledges'); her shelf's and the
// middle floor's stay lit to the end. How many are out at 0-4 lives lost.
const ORDER = [10, 13, 11, 12, 0, 3, 1, 2, 6, 7];
const OUT = [0, 2, 4, 7, 10];
const AMB = [1, 0.88, 0.76, 0.64, 0.52];
const outAt = [];
let shown = 0;
let lost = 0;
const smokes = [];
const grit = [];
let her = { g: true, x: 0, y: 0, dist: 0, beat: 0 };
let wasDark = false;
// Her Procession: the figures where the view has them, and when the shrouds came down (they stay down for the rest of the fight).
let procs = [];
let procAt = 0;
const FALL_MS = (PROC_WARN / STEPS_PER_SEC) * 1000 * 0.7;

const rank = new Map(ORDER.map((i, k) => [i, k]));
const dim = (i) => {
  const k = rank.get(i);
  if (k === undefined || k >= shown) return 1;
  return 1 - clamp01((performance.now() - outAt[k]) / 260);
};
const lean = (i) => {
  if (!shade?.hid) return 0;
  const dx = HUSH_CANDLES[i][0] - shade.x;
  const dy = HUSH_CANDLES[i][1] - shade.y;
  const d = Math.hypot(dx, dy * 1.5);
  return d > 90 ? 0 : Math.sign(dx || 1) * (1 - d / 90) * 7;
};

export function off() {
  if (!on) return;
  on = false;
  setCandleLook(null, null);
  shown = 0;
  outAt.length = 0;
  smokes.length = 0;
  grit.length = 0;
  procs = [];
  procAt = 0;
  wasDark = false;
}

export function note(b, a, mix01, myId, now) {
  if (!on) {
    on = true;
    setCandleLook(dim, lean);
  }
  bodies = [];
  shade = null;
  for (const p of b.p) {
    if (p.lives <= 0 || p.hero === null) continue;
    const q = a.p.find((o) => o.id === p.id) || p;
    const at = p.id === myId ? positionOf(myId) : null;
    const x = at ? at.x : mix(q.x, p.x, mix01);
    const y = at ? at.y : mix(q.y, p.y, mix01);
    bodies.push({ x, y });
    if (p.hero === SHADE && p.id !== myId) shade = { x, y, g: p.g, hid: p.iv > 0 && !(p.wu > 0), dark: p.iv > 0 || p.vr > 0, lives: p.lives };
  }
  lurks = b.lk ?? [];
  lurkMix = mix01;
  procs = (b.pc ?? []).map((f) => {
    const o = a.pc?.find((q) => q.id === f.id) || f;
    return { id: f.id, x: mix(o.x, f.x, mix01), y: mix(o.y, f.y, mix01), t: f.t - 1 + mix01 };
  });
  if (procs.length && !procAt) procAt = now;
  // A rematch: the shrouds hang again.
  if (!procs.length && shade && shade.lives > 1) procAt = 0;
  // Which shrouds are being walked through, and where.
  for (const s of NEAR) {
    const hit = bodies.find((o) => Math.abs(o.x - s.x) < s.w / 2 + 6 && o.y - 50 < s.hem && o.y > s.hem - 200);
    if (hit) s.part += (1 - s.part) * 0.35;
    else s.part *= 0.93;
  }
  // Her lives: candles out for good, the music thinner.
  lost = shade ? Math.max(0, Math.min(4, 5 - shade.lives)) : lost;
  const want = OUT[lost];
  if (want < shown) {
    shown = want;
    outAt.length = want;
  }
  for (let j = 0; shown < want; shown++, j++) outAt[shown] = now + 600 + j * 420;
  for (let k = 0; k < shown; k++) {
    if (outAt[k] > 0 && now >= outAt[k] && !smokes.some((m) => m.k === k)) {
      const [x, foot, h] = HUSH_CANDLES[ORDER[k]];
      smokes.push({ k, x, y: foot - h - 4, at: now });
      play('snuff');
    }
  }
  const me = positionOf(myId);
  // Her body down: client.js holds the song silent until the absorb.
  // Dec 9 (Adrian): while she's unseen the music all but goes (her flickers between bolts count as unseen), so her steps and your heart
  // are all there is; when she's out it comes back up over 1.5 s under her reveal. Mine: 0.06, the speeds.
  const fought = !/^(settle|death|list|claim)$/.test(b.camp?.ph);
  if (fought) setSongLevel(AMB[lost] * (shade?.dark ? 0.06 : 1), shade?.dark ? 0.12 : 0.5);
  // Her reveal, unless she came out of a curl or a figure (those have their own sounds in fx.js).
  if (fought && wasDark && shade && !shade.dark && !b.x?.some((f) => /^(lurkout|lurkbreak|procout)$/.test(f.k))) play('shadeout');
  wasDark = !!shade?.dark;
  if (!shade?.hid || !me) {
    her = { g: shade?.g ?? true, x: shade?.x ?? 0, y: shade?.y ?? 0, dist: 0, beat: her.beat };
    return;
  }
  // The tells: her soft steps from her side of you, grit where she lands, your heart as she nears.
  const pan = (shade.x - me.x) / 420;
  const far = Math.hypot(shade.x - me.x, shade.y - me.y);
  const vol = Math.max(0.22, 1 - far / 700);
  if (shade.g) {
    her.dist += Math.abs(shade.x - her.x);
    if (her.dist > 34) {
      her.dist = 0;
      playAt('hushstep', pan, vol);
    }
    if (!her.g) {
      playAt('grit', pan, vol);
      for (let i = 0; i < 10; i++) grit.push({ x: shade.x + (Math.random() - 0.5) * 14, y: shade.y - 1, vx: (Math.random() - 0.5) * 1.8, vy: -0.6 - Math.random() * 1.4, at: now });
      grit.push({ x: shade.x, y: shade.y, puff: true, at: now });
    }
  }
  if (far < 260 && now - her.beat > mix(430, 1150, far / 260)) {
    her.beat = now;
    play('heartbeat');
  }
  her.g = shade.g;
  her.x = shade.x;
  her.y = shade.y;
}

// A figure of the Procession: a shroud standing up empty, hooded, the hollow of its face dark, its ragged foot never touching the floor.
const figSprite = (v) =>
  sprite(`shroud-fig${v}`, [-20, -56, 40, 62], (g) => {
    const seed = 700 + v * 13;
    const path = () => {
      g.beginPath();
      g.moveTo(0, -52);
      g.bezierCurveTo(9 + v, -52, 11, -42, 10, -34);
      g.quadraticCurveTo(13, -20, 15 + v * 0.6, -6);
      for (let x = 15, k = 0; x > -15; k++) {
        const nx = Math.max(-15, x - 3 - h2(seed, k) * 4);
        g.lineTo(x, (vn(x / 6 + v, 57) - 0.5) * 6 + (h2(seed + 2, k) < 0.18 ? 8 : 0));
        x = nx;
      }
      g.lineTo(-15 - v * 0.6, -6);
      g.quadraticCurveTo(-13, -20, -10, -34);
      g.bezierCurveTo(-11, -42, -9 - v, -52, 0, -52);
      g.closePath();
    };
    path();
    g.fillStyle = hgrad(g, -16, 16, [[0, rgb(BASE.low)], [0.22, rgb(BASE.hi)], [0.4, rgb(BASE.mid)], [0.58, rgb(BASE.hi)], [0.8, rgb(BASE.low)], [1, rgb(BASE.deep)]]);
    g.fill();
    // Damp and fading away at the foot, so it floats.
    g.fillStyle = vgrad(g, -52, 6, [[0, 'rgba(4,5,5,.3)'], [0.3, 'rgba(4,5,5,0)'], [0.75, rgb(BASE.damp, 0.25)], [1, rgb(BASE.damp, 0.7)]]);
    g.fill();
    g.strokeStyle = 'rgba(6,7,7,.85)';
    g.lineWidth = 1.6;
    g.stroke();
    // The hood's edge and the hollow under it.
    ell(g, '#030404', 0, -39, 6, 7.5);
    seg(g, 'rgba(200,198,186,.3)', 1.2, [[-7, -44], [-3, -48.5], [3, -48.5], [7, -44]]);
    for (const d of [-0.3, 0.32]) seg(g, 'rgba(10,11,11,.2)', 2.6, [[d * 14, -30], [d * 22, -2]]);
  });
const bob = (f, now) => Math.sin(now * 0.004 + f.id * 1.7) * 2.5;
export function drawProcession(g, now) {
  for (const f of procs) {
    const rise = ease(clamp01(f.t / PROC_WARN));
    if (rise <= 0) continue;
    g.save();
    g.translate(f.x, f.y - 6 + bob(f, now) * rise);
    g.scale(1, rise);
    g.globalAlpha = 0.6 + 0.4 * rise;
    stamp(g, figSprite(f.id % 3), 0, 0);
    g.restore();
  }
}

const puffSprite = () =>
  sprite('shroud-puff', [-24, -12, 48, 24], (g) => {
    g.filter = 'blur(3px)';
    ell(g, 'rgba(170,176,172,.5)', 0, 0, 16, 6);
    g.filter = 'none';
  });
const smokeSprite = () =>
  sprite('shroud-smoke', [-8, -8, 16, 16], (g) => {
    g.filter = 'blur(2px)';
    ell(g, 'rgba(190,194,190,.6)', 0, 0, 4, 4);
    g.filter = 'none';
  });

export function drawShroudLive(g, view, now) {
  // The shrouds hang from above the view's top, in steps, so a moving view doesn't rebake them or restart their swing.
  const top = Math.floor((view.t - 8) / 48) * 48;
  const fall = procAt ? (now - procAt) / FALL_MS : 0;
  if (fall < 1) for (const s of NEAR) drawNear(g, s, top, now, fall);
  gateWho = bodies.map(toSlant);
  if (walker && performance.now() - walker.at < 200) gateWho.push(toSlant(walker));
  onSlant(g, () => drawGateCloth(g, GATE15, gateWho, now));
  stamp(g, ringSprite(view), 0, 0);
  // A thread of smoke off each candle just put out for good.
  for (let i = smokes.length - 1; i >= 0; i--) {
    const m = smokes[i];
    const age = now - m.at;
    if (age > 3200) continue;
    for (let j = 0; j < 6; j++) {
      const u = (age / 3200 + j / 6) % 1;
      if (u * 3200 > age) continue;
      g.globalAlpha = (1 - u) * 0.5;
      stamp(g, smokeSprite(), m.x + Math.sin(u * 7 + j) * 4 * u, m.y - u * 60);
    }
    g.globalAlpha = 1;
  }
  // Grit kicked up where she landed, and its dust.
  for (let i = grit.length - 1; i >= 0; i--) {
    const p = grit[i];
    const age = (now - p.at) / 16.7;
    if (age > 50) {
      grit.splice(i, 1);
      continue;
    }
    if (p.puff) {
      g.globalAlpha = (1 - age / 50) * 0.7;
      g.save();
      g.translate(p.x, p.y - 2);
      g.scale(0.6 + age / 30, 0.6 + age / 50);
      stamp(g, puffSprite(), 0, 0);
      g.restore();
    } else {
      g.globalAlpha = 1 - age / 50;
      g.fillStyle = '#b8bcb6';
      g.fillRect(p.x + p.vx * age, Math.min(p.y, p.y + p.vy * age + 0.05 * age * age), 1.4, 1.4);
    }
  }
  g.globalAlpha = 1;
}

// ---------- The light ----------
// The War Room's way: a small map multiplied over everything (the vault dark, the play line lit enough to fight by, the water dark, a
// cold light behind her shelf), the candles' warm light added round each. Darker by a step for every life she has lost.
const LK = 0.25;
let M = null;
let A = null;
let ambKey = '';
let amb = null;
function ambient(eye) {
  const key = `${Math.round(eye.l)},${Math.round(eye.t)},${Math.round(eye.w)},${Math.round(eye.h)},${lost}`;
  if (ambKey === key) return amb;
  const c = canvas(eye.w * LK + 2, eye.h * LK + 2);
  const m = c.getContext('2d');
  m.scale(LK, LK);
  m.translate(-eye.l, -eye.t);
  const stop = (y, col) => [clamp01((y - eye.t) / eye.h), rgb(col.map((v) => v * AMB[lost]))];
  m.fillStyle = vgrad(m, eye.t, eye.t + eye.h, [stop(eye.t, [44, 48, 54]), stop(110, [92, 98, 102]), stop(200, [150, 154, 154]), stop(300, [176, 178, 172]), stop(430, [172, 172, 166]), stop(LAVA_Y, [92, 100, 100]), stop(eye.t + eye.h, [40, 46, 48])].sort((p, q) => p[0] - q[0]));
  m.fillRect(eye.l, eye.t, eye.w, eye.h);
  glow(m, '196,212,208', VX, 230, 260, 0.4 * AMB[lost], 220);
  // Deep under the side ledges and the shelf: darker.
  for (const pl of [LEFT, RIGHT, HIGH]) glow(m, '10,12,14', pl.x + pl.w / 2, pl.y + 60, pl.w * 0.8, 0.5, 60);
  ambKey = key;
  amb = c;
  return c;
}
const vig = () =>
  sprite('shroud-vig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 80, 36, 128, 80, 168);
    f.addColorStop(0, 'rgba(2,3,4,0)');
    f.addColorStop(0.55, 'rgba(2,3,4,.3)');
    f.addColorStop(1, 'rgba(2,3,4,.82)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

export function drawShroudOver(g, eye, now) {
  const w = Math.ceil(eye.w * LK) + 2;
  const h = Math.ceil(eye.h * LK) + 2;
  if (!M || M.width !== w || M.height !== h) {
    M = canvas(w, h);
    A = canvas(w, h);
  }
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.drawImage(ambient(eye), 0, 0);
  a.setTransform(1, 0, 0, 1, 0, 0);
  a.fillStyle = '#000';
  a.fillRect(0, 0, w, h);
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-eye.l, -eye.t);
  }
  a.globalCompositeOperation = 'lighter';
  const lamps = [];
  for (let i = 0; i < HUSH_CANDLES.length; i++) {
    const k = candleLit(i) * (1 + Math.sin(now * 0.019 + i * 1.7) * 0.06);
    if (k < 0.02) continue;
    const [x, foot, hh] = HUSH_CANDLES[i];
    const y = foot - hh - 6;
    const r = i >= 10 ? 0.75 : 1;
    lamps.push([x, y, k * r]);
    glow(m, '232,208,170', x, y + 16, 150 * r, 0.42 * k, 110 * r);
    glow(a, '255,150,70', x, y + 10, 110 * r, 0.1 * k, 90 * r);
    glow(a, '255,190,116', x, y, 34 * r, 0.16 * k, 30 * r);
  }
  // The Veiled Gate's two candle stands, never put out.
  for (const side of [-1, 1]) {
    const [x, y] = slantP(GATE_X + side * GSTAND, LEFT.y - 78);
    lamps.push([x, y, 1]);
    glow(m, '232,208,170', x, y + 16, 120, 0.4, 100);
    glow(a, '255,150,70', x, y + 10, 90, 0.1, 80);
  }
  a.globalCompositeOperation = 'source-over';
  for (const c of [m, a]) c.setTransform(1, 0, 0, 1, 0, 0);
  m.drawImage(vig(), 0, 0, w, h);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(M, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  // The warm light added in one piece: boxes cut round each candle showed their neighbours' glow cut off at the edges.
  if (lamps.length) {
    g.globalCompositeOperation = 'lighter';
    g.drawImage(A, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  }
  g.globalCompositeOperation = 'source-over';
  onSlant(g, () => drawGateGlow(g, GATE15, gateWho, now));
  // Every figure's eyes, the same, so they tell you nothing.
  for (const f of procs) {
    const e = ease(clamp01((f.t - PROC_WARN * 0.6) / (PROC_WARN * 0.4)));
    if (e <= 0) continue;
    const ey = f.y - 6 + bob(f, now) - 39;
    glow(g, '223,230,226', f.x, ey, 14, 0.18 * e, 10);
    g.globalAlpha = 0.85 * e;
    g.fillStyle = '#eef6f0';
    g.beginPath();
    g.arc(f.x - 2.6, ey, 1.2, 0, Math.PI * 2);
    g.arc(f.x + 2.6, ey, 1.2, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
  // Behind You: her eyes open at your back, over the dark, before she steps out of the curl.
  for (const lk of lurks) {
    const u = clamp01((lk.t - 1 + lurkMix) / LURK_WARN);
    const e = ease(clamp01((u - 0.3) / 0.5));
    if (e <= 0) continue;
    const ex = lk.x + (lk.f || 1) * 2;
    const ey = lk.y - 44;
    glow(g, '223,230,226', ex, ey, 22, 0.25 * e, 16);
    g.globalAlpha = e;
    g.fillStyle = '#eef6f0';
    g.beginPath();
    g.arc(ex - 4, ey, 1.8, 0, Math.PI * 2);
    g.arc(ex + 4, ey, 1.8, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
}

// ---------- Area 16's light (Dec 5): the hall's way on William's road, as far as his back hall ----------
// One map in world space multiplied over everything (the vault dark, the floors lit enough to read, the water dark), the candles and her
// lanterns added warm. Nothing is made per frame but the two small maps' contents: the height profile is one baked column.
let RM = null;
let RA = null;
let rFade = null;
const R_TOP = -800;
const R_H = 1400;
const roadAmb = () =>
  sprite('hall16-amb', [0, R_TOP, 1, R_H], (g) => {
    const st = (y, c) => [clamp01((y - R_TOP) / R_H), rgb(c)];
    g.fillStyle = vgrad(g, R_TOP, R_TOP + R_H, [st(-800, [26, 28, 32]), st(-200, [50, 54, 60]), st(-40, [104, 108, 114]), st(60, [134, 138, 142]), st(220, [150, 154, 154]), st(440, [168, 168, 162]), st(LAVA_Y, [90, 98, 98]), st(600, [40, 46, 48])]);
    g.fillRect(0, R_TOP, 1, R_H);
  });
export function drawHallOver(g, road, eye, now) {
  if (eye.l > STRETCH_TO) return;
  const hx = road.hall;
  const w = Math.ceil(eye.w * LK) + 2;
  const h = Math.ceil(eye.h * LK) + 2;
  if (!RM || RM.width !== w || RM.height !== h) {
    RM = canvas(w, h);
    RA = canvas(w, h);
    rFade = null;
  }
  const m = RM.getContext('2d');
  const a = RA.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.drawImage(roadAmb(), 0, (R_TOP - eye.t) * LK, w, R_H * LK);
  a.setTransform(1, 0, 0, 1, 0, 0);
  a.fillStyle = '#000';
  a.fillRect(0, 0, w, h);
  for (const c of [m, a]) c.setTransform(LK, 0, 0, LK, -eye.l * LK, -eye.t * LK);
  const r = eye.l + eye.w;
  const near = (x, pad) => x > eye.l - pad && x < r + pad;
  // Deep under the floors: darker.
  for (const pl of road.platforms) if (pl.x < STRETCH_TO && pl.x + pl.w > eye.l - 100 && pl.x < r + 100) glow(m, '10,12,14', pl.x + pl.w / 2, pl.y + 70, pl.w * 0.7, 0.45, 60);
  a.globalCompositeOperation = 'lighter';
  const warm = (x, y, k, rad) => {
    glow(m, '232,208,170', x, y + 16, rad, 0.42 * k, rad * 0.75);
    glow(a, '255,150,70', x, y + 10, rad * 0.72, 0.1 * k, rad * 0.6);
    glow(a, '255,190,116', x, y, 34, 0.16 * k, 30);
  };
  for (let i = 0; i < HUSH_CANDLES.length; i++) {
    const [x, foot, hh] = HUSH_CANDLES[i];
    if (!near(x + hx, 160)) continue;
    warm(x + hx, foot - hh - 6, (i >= 10 ? 0.75 : 1) * (1 + Math.sin(now * 0.019 + i * 1.7) * 0.06), i >= 10 ? 112 : 150);
  }
  // Both doors' candle stands.
  for (const side of [-1, 1]) {
    const [x, y] = slantP(GATE_X + side * GSTAND, LEFT.y - 78);
    if (near(x + hx, 140)) warm(x + hx, y, 1, 120);
  }
  for (const [x, y] of road.lanterns ?? []) if (near(x, 220)) warm(x + 19, y - 102, 1 + Math.sin(now / 140 + x) * 0.04, 190);
  a.globalCompositeOperation = 'source-over';
  // His back hall has its own light (homeart.js): this one gives way to it, white past her stone.
  rFade ??= hgrad(m, STONE_TO - 60, STONE_TO, [[0, 'rgba(255,255,255,0)'], [1, '#fff']]);
  if (r > STONE_TO - 60) {
    m.fillStyle = rFade;
    m.fillRect(STONE_TO - 60, eye.t - 10, 60, eye.h + 20);
    m.fillStyle = '#fff';
    m.fillRect(STONE_TO, eye.t - 10, Math.max(0, r - STONE_TO + 20), eye.h + 20);
    a.fillStyle = '#000';
    a.fillRect(STONE_TO, eye.t - 10, Math.max(0, r - STONE_TO + 20), eye.h + 20);
  }
  for (const c of [m, a]) c.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(RM, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(RA, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  g.globalCompositeOperation = 'source-over';
}
