// Area 3's end, the cable house (Nov 18, Adrian: pick B). Out of the basement's last door at the foot of the Grand Hotel: a snowy service
// ledge along the gorge, his private cable car station at its end over the drop; the car gone, both ropes cut and hanging, a black card
// wedged in the lever. Drawn for lastcall.js `createLedge` (the film):
//  - `cableFar`: the far layer, drawn with its own parallax (the dawn sky (Nov 18: sunrise, Kalpe's duel's colours), the sun's glow, the range, the gorge's far wall and the far station, the mist).
//  - `cableWorld`: the world, baked in two pieces at the film's sharpness (the hotel's foundation and ground storeys; the ledge, the cliff,
//    the lamp post, the station). The ledge, its face and the rock are drawn from x alone (`hsh`), so the two pieces meet without a seam.
//  - `cableLight`: the War Room's light (hotel.js `bakeWarLight`): one low-res map multiplied over the world and everyone in it, dawn
//    ambient, dark under the station's roof and down the rock, warm pools at the door, its lantern, the lamp post and the station's lamp.
//  - live: the door, steam, the phone's handset, the lever and the card, the cut ropes (`drawCableLive`); the lamps drawn after the light
//    map, untouched (`drawCableLamps`); the gorge's mist over everyone (`drawCableMist`); a dark foreground strip (`drawCableFront`).
// Every shape, colour, spot and number mine, unseen by Adrian.
// rig.js SKY[1], Kalpe's arena's dawn (copied: rig.js pulls in art.js, and this file imports only paint.js).
const SKY = [null, ['#040a20', '#09132c', '#121e38', '#21293e', '#4b3737', '#955330', '#c8783e']];
import { DW, DH, TAU, canvas, seeded, mix, clamp01, vgrad, hgrad, glow, light, line, oval, ink, INK } from './paint.js';
import { ROOM_BACK as TB, ROOM_FRONT as TF, OVER, sOf } from './depth.js';
// 2.5D (Nov 22, Areas 1-3's rule; docs/2.5d.md "Rooms"): the ledge's top runs from the hotel's foot (TB) to its near edge (TF), everyone
// on its middle line 0; the built face and the rock hang under TF. The station's deck the same depth, its posts to the rock.
export { TB, TF };

export const CH = {
  L: -1150,
  CORNER: -236,
  DOOR: [-420, -376],
  DOOR_TOP: -68,
  LANTERN: [-398, -94],
  POST: -60,
  POST_H: 98,
  ST: [258, 458],
  ROOF: -128,
  CLIFF: 300,
  EDGE: 470,
  LEVER: [360, -18],
  LEVER_R: 18,
  LAMP: [352, -124],
  CHAIN: 20,
  WHEEL: [404, -78, 30],
  PULLEY: [[466, -48], [466, -108]],
  ROPES: [150, 104],
  PHONE: [288, -66],
  CARD_IN: [365, -23],
};
const MIST = '150,118,124';
const hsh = (i, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// The snow's top along the ledge, from x alone.
// (2.5D: the trodden middle of the top, so it stays near 0.)
export const snowTop = (x) => -0.6 - 0.5 * Math.sin(x / 37) - 0.3 * Math.sin(x / 13 + 1.7);

// ---------- Painters shared by the pieces (Nov 28 pass, Adrian: "triple A", textures, plants, fog; docs/2.5d.md) ----------
const fp = (g, c, pts) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
};
// One rock-faced block: chamfered corners, a facet or two across its face, a lit top bevel and the sun's side (right), dark under it,
// tool pits, a cap of the snow caught on its top (snow: the share of blocks that hold some). n, row: its hash keys; base: its grey.
// One rock-faced block: small chamfered corners, its face bulging (lit top right, shade bottom left), a break across some, a lit top
// bevel and the sun's side (right), dark under it, a cap of the snow caught on its top (snow: the share of blocks that hold some).
// n, row: its hash keys; base: its grey.
function stoneBlock(g, x, y, w, h, n, row, base, snow = 0, cool = 12) {
  const k = (s) => hsh(n * 7 + row * 131 + 0.5, s);
  // A small chamfer (big ones leave diamonds where four corners meet), each corner its own.
  const c = Math.min(1.8, Math.min(w, h) * 0.08) * (0.6 + k(1) * 0.8);
  const t = base + Math.round((k(2) - 0.5) * 22);
  const warm = Math.round((k(14) - 0.5) * 8);
  const P = [[x + c, y + (k(3) - 0.5) * 0.8], [x + w - c, y], [x + w, y + c], [x + w + (k(12) - 0.5) * 0.8, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x + (k(13) - 0.5) * 0.8, y + c]];
  fp(g, `rgb(${t + warm},${t + 3},${t + cool - warm})`, P);
  // Rock-faced: the face bulges, lit toward the top right, falling into shade at the bottom left, with a break across it on some.
  fp(g, 'rgba(190,204,234,.13)', [[x + w * (0.15 + k(4) * 0.2), y + 1], [x + w - 1.5, y + 1], [x + w - 1.5, y + h * (0.4 + k(5) * 0.4)], [x + w * (0.55 + k(6) * 0.2), y + h * 0.45]]);
  fp(g, 'rgba(0,0,0,.18)', [[x + 1.2, y + h * (0.35 + k(7) * 0.3)], [x + w * (0.35 + k(8) * 0.3), y + h * 0.62], [x + w * (0.45 + k(15) * 0.3), y + h - 1.4], [x + 1.2, y + h - 1.4]]);
  if (k(16) < 0.35) {
    const cx = x + w * (0.3 + k(17) * 0.4);
    line(g, 'rgba(0,0,0,.4)', 0.6, [[cx, y + 1], [cx + (k(18) - 0.5) * 4, y + h * 0.5], [cx + (k(19) - 0.5) * 6, y + h * (0.6 + k(20) * 0.3)]]);
  }
  // Bevels: the top and the sun's side (right) lit, the foot and the left dark.
  fp(g, 'rgba(206,218,244,.34)', [[x + c, y], [x + w - c, y], [x + w - c - 0.8, y + 1.2], [x + c + 0.8, y + 1.2]]);
  fp(g, 'rgba(244,204,172,.2)', [[x + w, y + c], [x + w, y + h - c], [x + w - 1.2, y + h - c - 0.8], [x + w - 1.2, y + c + 0.8]]);
  fp(g, 'rgba(0,0,0,.42)', [[x + c, y + h], [x + w - c, y + h], [x + w - c - 0.8, y + h - 1.5], [x + c + 0.8, y + h - 1.5]]);
  fp(g, 'rgba(0,0,0,.22)', [[x, y + c], [x, y + h - c], [x + 1.1, y + h - c - 0.8], [x + 1.1, y + c + 0.8]]);
  if (k(9) < snow) {
    const a = x + c + k(10) * w * 0.4;
    const b = Math.min(x + w - c, a + w * (0.2 + k(11) * 0.35));
    const pts = [[a - 0.6, y + 0.3]];
    for (let u = 0; u <= 1.001; u += 0.25) pts.push([mix(a, b, u), y - 0.2 - (0.4 + 0.9 * Math.sin(u * Math.PI)) * (0.7 + k(30 + u * 5) * 0.6)]);
    pts.push([b + 0.6, y + 0.3]);
    fp(g, '#e2eaf6', pts);
  }
}
// Coursed stone from `from` (the hash's origin, so two pieces meet) drawn where it crosses x0..x1. rows: [y, h]; long: block length
// over height. Each block sits a little high or low in its bed and comes a little short, so no joint runs ruled across the wall.
function ashlar(g, from, x0, x1, rows, base, snow, seed, long = 1.3, cool = 12) {
  rows.forEach(([y, h], row) => {
    let x = from - 60 + hsh(row, seed) * 50;
    let n = 0;
    while (x < x1) {
      const w = h * (long + hsh(n, seed + row * 3 + 1) * 1.6);
      if (x + w > x0) {
        const dy = (hsh(n, seed + row * 3 + 2) - 0.5) * h * 0.1;
        const dh = hsh(n, seed + row * 3 + 3) * h * 0.08;
        stoneBlock(g, x + 0.8, y + 0.8 + dy + dh * 0.5, w - 1.6, h - 1.6 - dh, n + seed * 31, row, base, snow, cool);
      }
      x += w;
      n++;
    }
  });
}
// Dead grass through the snow: blades leaning with the wind, straw toned, a seed head on some, a collar of snow and its blue shade.
function tuft(g, x, y, s, n) {
  const k = (q) => hsh(n, 300 + q);
  oval(g, 'rgba(84,98,140,.28)', x - 1.2 * s, y + 0.5, 3.4 * s, 0.8 * s);
  const blades = 4 + Math.floor(k(0) * 4);
  for (let b = 0; b < blades; b++) {
    const u = blades > 1 ? b / (blades - 1) - 0.5 : 0;
    const h = s * (3 + k(b + 1) * 6);
    const lean = (u * 3.2 - 1.4 - k(b + 9) * 1.2) * s;
    const col = ['#a88d5c', '#8a7048', '#c4aa78', '#6e5838'][Math.floor(k(b + 17) * 4)];
    g.strokeStyle = col;
    g.lineWidth = 0.55 * s;
    g.beginPath();
    g.moveTo(x + u * 2 * s, y);
    g.quadraticCurveTo(x + u * 2 * s + lean * 0.3, y - h * 0.6, x + u * 2 * s + lean, y - h);
    g.stroke();
    if (k(b + 25) < 0.3) oval(g, col, x + u * 2 * s + lean, y - h - 0.6 * s, 0.5 * s, 1.1 * s, -0.4);
    if (k(b + 33) < 0.25) oval(g, 'rgba(240,246,255,.8)', x + u * 2 * s + lean * 0.6, y - h * 0.7, 0.6 * s, 0.3 * s);
  }
  oval(g, '#dfe8f4', x, y + 0.2, 2.4 * s, 0.8 * s);
}
// A young spruce in the snow: drooping tiers, snow loaded on each tier's top, the low sun on its right edge. dark: in silhouette.
function spruce(g, x, y, h, n, dark = 0) {
  const k = (q) => hsh(n, 400 + q);
  const tiers = 5 + Math.floor(k(0) * 3);
  const green = dark ? '#0a0f12' : '#17261f';
  const lit = dark ? 'rgba(0,0,0,0)' : 'rgba(150,170,120,.22)';
  line(g, dark ? '#0a0f12' : '#2a1e16', Math.max(0.8, h * 0.035), [[x, y], [x, y - h * 0.2]]);
  for (let t = 0; t < tiers; t++) {
    const u = t / tiers;
    const ty = y - h + h * u * 0.86;
    const tw = h * (0.07 + 0.3 * u) * (0.85 + k(t + 1) * 0.3);
    const th = h / tiers * 1.5;
    const droop = th * 0.35;
    const pts = [[x, ty], [x + tw * 0.5, ty + th * 0.55], [x + tw, ty + th + droop * 0.3], [x + tw * 0.55, ty + th * 0.85], [x, ty + th * 0.9], [x - tw * 0.55, ty + th * 0.85], [x - tw, ty + th + droop * 0.3], [x - tw * 0.5, ty + th * 0.55]];
    fp(g, green, pts);
    fp(g, lit, [[x + 0.5, ty + 1], [x + tw * 0.5, ty + th * 0.55], [x + tw, ty + th + droop * 0.3], [x + tw * 0.6, ty + th * 0.8]]);
    // Snow on the tier: a lump on each side, blue under, bright on top.
    const snowA = dark ? 0.3 : 1;
    for (const sd of [-1, 1]) {
      const sx = x + sd * tw * 0.45;
      const sy = ty + th * 0.5;
      g.globalAlpha = snowA;
      fp(g, '#9fb0d0', [[sx - tw * 0.4, sy + 1.2], [sx, sy - 0.6], [sx + tw * 0.4, sy + 1.2], [sx, sy + 1.8]]);
      fp(g, '#eef4fb', [[sx - tw * 0.42, sy + 0.6], [sx - tw * 0.1, sy - 1.2 - k(t + 40) * 0.8], [sx + tw * 0.38, sy + 0.4], [sx, sy + 0.9]]);
      g.globalAlpha = 1;
    }
  }
  fp(g, dark ? 'rgba(220,230,245,.3)' : '#eef4fb', [[x - h * 0.04, y - h + 1.5], [x, y - h - 0.6], [x + h * 0.04, y - h + 1.5]]);
}
// A dead creeper up a wall from (x, y): a woody stem that wanders, side shoots, a few dry leaves hanging on, frost on the stems.
function creeper(g, x, y, h, n) {
  const r = seeded(9000 + n);
  const grow = (sx, sy, len, a, w, depth) => {
    let px = sx;
    let py = sy;
    const pts = [[px, py]];
    for (let s = 0; s < len; s += 6) {
      a += (r() - 0.5) * 0.7;
      a = mix(a, -Math.PI / 2, 0.15);
      px += Math.cos(a) * 6;
      py += Math.sin(a) * 6;
      pts.push([px, py]);
      if (depth < 2 && r() < 0.18) grow(px, py, len * (0.25 + r() * 0.3), a + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.5), w * 0.6, depth + 1);
      if (r() < 0.22) {
        const lx = px + (r() - 0.5) * 6;
        const ly = py + 1 + r() * 3;
        oval(g, ['#5a3a22', '#6e4a2a', '#3e2a1a'][Math.floor(r() * 3)], lx, ly, 1.6, 1, r() * 3);
        oval(g, 'rgba(226,236,250,.45)', lx - 0.3, ly - 0.5, 1, 0.35);
      }
    }
    line(g, '#1e1610', w, pts);
    line(g, 'rgba(210,224,246,.25)', w * 0.35, pts.map(([qx, qy]) => [qx + w * 0.3, qy - w * 0.2]));
  };
  for (let s = 0; s < 3; s++) grow(x + (r() - 0.5) * 10, y, h * (0.6 + r() * 0.4), -Math.PI / 2 + (r() - 0.5) * 0.8, 1.6 - s * 0.3, 0);
}
// A soft cone of lamplight through falling snow, baked once (warm at the top, nothing at the foot, its edges soft); drawn added.
let coneC = null;
function coneSprite() {
  if (coneC) return coneC;
  coneC = canvas(128, 256);
  const g = coneC.getContext('2d');
  for (let i = 0; i < 6; i++) {
    const w = 10 + i * 9;
    g.globalAlpha = 0.2;
    g.fillStyle = vgrad(g, 0, 256, [[0, 'rgba(255,200,140,1)'], [0.55, 'rgba(255,180,120,.35)'], [1, 'rgba(255,170,110,0)']]);
    g.beginPath();
    g.moveTo(64 - w * 0.25, 0);
    g.lineTo(64 + w * 0.25, 0);
    g.lineTo(64 + w, 256);
    g.lineTo(64 - w, 256);
    g.closePath();
    g.fill();
  }
  return coneC;
}
function cone(g, x, y, len, wide, a, turn = 0) {
  if (a <= 0.004) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.translate(x, y);
  g.rotate(turn);
  g.drawImage(coneSprite(), -wide, 0, wide * 2, len);
  g.restore();
}

// ---------- The far layer ----------
// Far units, drawn in frame space with a zoom of its own (lastcall.js `drawFar`). Its own light: no map over it.
export const FB = [-1000, -640, 2000, 1160];
let far = null;
export function cableFar(px) {
  const k = Math.min(1.3, Math.max(0.6, px * 0.55));
  if (far?.k === k) return far;
  const c = canvas(FB[2] * k, FB[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-FB[0], -FB[1]);
  const [L, T, W, H] = FB;
  const r = seeded(7731);
  // Sunrise (Nov 18, Adrian: about 6:00, Kalpe's duel's sky): rig.js SKY[1] from high up down to its orange band at the horizon, the sun's
  // glow low on the right over the gorge, a few stars left only high up, long thin cloud dark on top and lit orange from under.
  g.fillStyle = vgrad(g, T, 80, SKY[1].map((c, i) => [[0, 0.25, 0.42, 0.6, 0.75, 0.88, 1][i], c]));
  g.fillRect(L, T, W, H);
  const SUN = [640, 40];
  glow(g, '255,176,96', SUN[0], SUN[1], 760, 0.5, 10);
  glow(g, '255,200,130', SUN[0], SUN[1], 200, 0.4, 10);
  for (let i = 0; i < 160; i++) {
    const a = r();
    const x = L + r() * W;
    const y = T + r() * 280;
    const fade = (1 - (y - T) / 300) * (1 - clamp01(1 - Math.abs(x - SUN[0]) / 900) * 0.7);
    g.fillStyle = `rgba(232,236,240,${((0.2 + a * 0.5) * fade).toFixed(2)})`;
    g.fillRect(x, y, a > 0.9 ? 1.6 : 1, a > 0.9 ? 1.6 : 1);
  }
  for (let i = 0; i < 16; i++) {
    const x = L + r() * W;
    const y = -380 + r() * 300;
    const w = 70 + r() * 190;
    const h = 2.4 + r() * 4;
    const warm = clamp01(1 - Math.abs(x - SUN[0]) / 1100) * clamp01((y + 390) / 300);
    oval(g, `rgba(28,30,52,${(0.35 + r() * 0.2).toFixed(2)})`, x, y, w, h);
    oval(g, `rgba(${235 + Math.floor(r() * 20)},${120 + Math.floor(warm * 60)},${70 + Math.floor(r() * 20)},${(0.12 + warm * 0.4).toFixed(2)})`, x + 4, y + h * 0.6, w * 0.92, h * 0.5);
  }
  // Ranges from placed peaks [x, top, slope, snow depth] (Nov 20, Adrian: the flat low-poly look read cheap, he wants triple A): a ridge
  // broken by grit that grows with height; off each summit a jagged spur splits the peak into its lit face and its shaded one (away from
  // the low sun), with smaller facets cut into both; snow above a ragged line with tongues down the gullies and thin streaks below;
  // strata dipping across the rock; the range darker toward its foot and lost in haze there. The far range stays pale, the nearer darker.
  const range = (peaks, base, seed, rock, snow, shade, lit) => {
    const rr = seeded(seed);
    const N = 1024;
    const noise = Array.from({ length: N }, () => rr() - 0.5);
    const nz = (x, sc) => {
      const u = (x - L) / sc + seed * 17;
      const i = Math.floor(u);
      const f = u - i;
      const a = noise[((i % N) + N) % N];
      const b = noise[(((i + 1) % N) + N) % N];
      return a + (b - a) * f * f * (3 - 2 * f);
    };
    const ridge = (x) => {
      let y = base;
      for (const [px, py, s] of peaks) y = Math.min(y, py + Math.abs(x - px) * s);
      const hgt = clamp01((base - y) / 300);
      return y + (nz(x, 46) * 16 + nz(x, 15) * 7 + nz(x, 5) * 2.4) * (0.3 + hgt);
    };
    const shape = () => {
      g.beginPath();
      g.moveTo(L - 40, T + H);
      for (let x = L - 40; x <= L + W + 40; x += 3) g.lineTo(x, ridge(x));
      g.lineTo(L + W + 40, T + H);
      g.closePath();
    };
    shape();
    g.fillStyle = rock;
    g.fill();
    g.save();
    shape();
    g.clip();
    // Strata: faint bands dipping across the faces.
    for (let i = 0; i < 140; i++) {
      const x = L + rr() * W;
      const y = ridge(x) + 10 + rr() * 260;
      const len = 14 + rr() * 40;
      line(g, `rgba(0,0,0,${(0.05 + rr() * 0.08).toFixed(2)})`, 0.6 + rr() * 1.1, [[x - len, y + len * 0.22], [x + len, y - len * 0.22]]);
      if (rr() < 0.3) line(g, `rgba(${lit},${(0.05 + rr() * 0.06).toFixed(2)})`, 0.6, [[x - len * 0.6, y + len * 0.13 - 1.2], [x + len * 0.6, y - len * 0.13 - 1.2]]);
    }
    for (const [px, py, s, cap] of peaks) {
      // Snow: from the ridge down to a ragged line under the summit, tongues down the gullies, thin streaks below them.
      const w = (cap / s) * 1.7;
      g.fillStyle = snow;
      g.beginPath();
      for (let x = px - w; x <= px + w; x += 3) g.lineTo(x, ridge(x) - 1.5);
      for (let x = px + w; x >= px - w; x -= 3) {
        const d = Math.abs(x - px) / w;
        // A gully now and then carries the snow further down; irregular, never a row of teeth.
        const gully = Math.max(0, nz(x, 17) * 2 - 0.25) * cap * 0.8;
        g.lineTo(x, ridge(x) + cap * Math.pow(Math.max(0, 1 - d), 1.3) * (0.6 + 0.7 * Math.abs(nz(x, 23))) + gully * (1 - d));
      }
      g.closePath();
      g.fill();
      // Snow lying on ledges below the line: short flat patches, never streaks (thin streaks read as icicles).
      for (let k = 0; k < 7; k++) {
        const gx = px + (rr() - 0.5) * w * 2.2;
        const y0 = ridge(gx) + cap * (0.9 + rr() * 0.9) * (1 - Math.min(1, Math.abs(gx - px) / (w * 1.2))) + 6;
        g.fillStyle = snow;
        g.globalAlpha = 0.4 + rr() * 0.3;
        g.beginPath();
        g.ellipse(gx, y0, 4 + rr() * 7, 1.2 + rr(), (rr() - 0.5) * 0.5, Math.PI, 0);
        g.fill();
        g.globalAlpha = 1;
      }
      // The shaded face: everything left of a jagged spur down from the summit.
      const d = base + 400 - py;
      const spur = [[px, py - 10]];
      for (let y = py + 8, x = px; y < base + 400; y += 9 + rr() * 8) {
        x += (y - py) < 40 ? 0.6 + (rr() - 0.4) * 3 : 1.6 + (rr() - 0.45) * 7;
        spur.push([x, y]);
      }
      g.fillStyle = shade;
      g.beginPath();
      g.moveTo(spur[0][0], spur[0][1]);
      for (const p of spur) g.lineTo(p[0], p[1]);
      g.lineTo(px - (d / s) * 1.15, base + 400);
      g.closePath();
      g.fill();
      // Smaller facets: spurs off the main one into the lit face (a sliver of shade each), lit ridgelets in the shaded face.
      for (let j = 1; j < 4; j++) {
        const i0 = Math.min(spur.length - 2, Math.floor(spur.length * (0.12 + j * 0.16)));
        const [sx, sy] = spur[i0];
        const len = 18 + rr() * 40;
        const pts = [[sx, sy]];
        for (let q = 1; q <= 5; q++) pts.push([sx + (len * q) / 5 + (rr() - 0.5) * 4, sy + (len * q) / 5 * 0.9 + (rr() - 0.5) * 4]);
        g.fillStyle = shade;
        g.globalAlpha = 0.55;
        g.beginPath();
        g.moveTo(sx, sy);
        for (const p of pts) g.lineTo(p[0], p[1]);
        g.lineTo(sx + len * 0.25, sy + len * 1.1);
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
        const ly = sy + 6;
        line(g, `rgba(${lit},.22)`, 0.8, [[sx - 3, ly], [sx - 3 - len * 0.5, ly + len * 0.7 + (rr() - 0.5) * 6]]);
      }
      // The lit edge down the sunny side of the summit ridge.
      g.strokeStyle = `rgba(${lit},.55)`;
      g.lineWidth = 1;
      g.beginPath();
      for (let x = px; x <= px + w * 1.4; x += 3) (x === px ? g.moveTo : g.lineTo).call(g, x, ridge(x) + 0.6);
      g.stroke();
    }
    // Darker toward the foot, then the haze.
    g.fillStyle = vgrad(g, base - 220, base + 60, [[0, 'rgba(10,8,22,0)'], [1, 'rgba(10,8,22,.35)']]);
    g.fillRect(L, base - 220, W, 280);
    g.restore();
  };
  range([[-830, -150, 0.8, 60], [-570, -240, 0.9, 85], [-330, -140, 0.75, 55], [-80, -215, 0.85, 75], [170, -270, 0.95, 95], [440, -180, 0.8, 65], [700, -235, 0.9, 80], [940, -150, 0.8, 55]], 60, 3, '#4c4660', 'rgba(244,206,184,.94)', 'rgba(30,22,52,.42)', '255,214,186');
  g.fillStyle = vgrad(g, -140, 80, [[0, 'rgba(210,130,90,0)'], [1, 'rgba(210,130,90,.5)']]);
  g.fillRect(L, -140, W, 220);
  range([[-720, -40, 0.62, 28], [-440, -85, 0.66, 38], [-170, -25, 0.55, 22], [100, -65, 0.6, 32], [360, -15, 0.5, 22], [620, -55, 0.6, 30], [880, -30, 0.55, 24]], 110, 9, '#2a2638', 'rgba(222,170,150,.62)', 'rgba(14,10,30,.45)', '240,170,140');
  // The gorge's far wall on the right (Nov 20: it was a flat block): rock in buttresses up to a rim of pines, each buttress lit down its
  // right edge by the low sun, snow on its ledges, frozen seeps; the far station on it with a lit window and the two ropes running down
  // from it into the mist toward us (cut this side).
  const rim = (x) => -34 - Math.sin(x / 41) * 5 - hsh(x) * 6;
  // Nov 28: its left end a broken spur in steps and overhangs, not three straight cuts.
  const SPUR = [[170, T + H], [176, 300], [168, 240], [184, 196], [180, 150], [196, 118], [192, 92], [214, 66], [210, 44], [234, 30], [238, 12], [256, 2], [262, -2]];
  const wallPath = () => {
    g.beginPath();
    g.moveTo(SPUR[0][0], SPUR[0][1]);
    for (const [x, y] of SPUR) g.lineTo(x, y);
    for (let x = 262; x <= L + W; x += 18) g.lineTo(x, rim(x));
    g.lineTo(L + W, T + H);
    g.closePath();
  };
  g.fillStyle = '#141a2a';
  wallPath();
  g.fill();
  g.save();
  g.clip();
  // Stacked blocks of mixed size and slant (full-height stripes read as corrugated metal: docs/art-upgrade.md), a few lit edges, ledges.
  for (let x = 200; x < L + W; ) {
    const w = 22 + r() * 46;
    let y = rim(x) + 2 + r() * 8;
    let ox = 0;
    while (y < 420) {
      const h = 22 + r() * 54;
      const tone = 18 + Math.floor(r() * 9);
      const sl = (r() - 0.5) * 6;
      g.fillStyle = `rgb(${tone},${tone + 6},${tone + 19})`;
      g.beginPath();
      g.moveTo(x + ox, y + sl);
      g.lineTo(x + ox + w, y - sl);
      g.lineTo(x + ox + w + 3, y + h);
      g.lineTo(x + ox + 2, y + h);
      g.closePath();
      g.fill();
      line(g, 'rgba(0,0,0,.35)', 0.9, [[x + ox, y + sl], [x + ox + w, y - sl]]);
      if (r() < 0.4) line(g, 'rgba(150,140,170,.16)', 1, [[x + ox + w - 0.5, y - sl + 2], [x + ox + w + 2, y + h * (0.4 + r() * 0.5)]]);
      if (r() < 0.35) {
        g.fillStyle = 'rgba(206,216,236,.36)';
        g.beginPath();
        g.ellipse(x + ox + w * (0.3 + r() * 0.4), y + 1, 3 + r() * 7, 1, 0, Math.PI, 0);
        g.fill();
      }
      y += h;
      ox += (r() - 0.5) * 6;
    }
    x += w;
  }
  g.restore();
  // Nov 28 (the wall read as a flat dark block): air between us and it, the mist rising up its foot, the sun behind it catching its rim
  // and the spur's edge.
  g.save();
  wallPath();
  g.clip();
  g.fillStyle = vgrad(g, -50, 260, [[0, 'rgba(96,78,104,.3)'], [0.4, `rgba(${MIST},.36)`], [1, `rgba(${MIST},.7)`]]);
  g.fillRect(160, -60, L + W - 160, 340);
  for (let i = 0; i < 6; i++) glow(g, MIST, 300 + r() * 600, 30 + r() * 90, 120 + r() * 140, 0.22, 10 + r() * 8);
  g.restore();
  line(g, 'rgba(255,176,120,.4)', 1.2, [...SPUR.slice(4), ...Array.from({ length: 40 }, (_, k) => [262 + k * 18, rim(262 + k * 18) + 0.6])]);
  // Pines along the rim in two depths: a hazier back row, then the near one; each in drooping tiers with snow along every tier's top.
  const pine = (x, y, h, c, snowA) => {
    const tiers = 4;
    for (let k = 0; k < tiers; k++) {
      const ty = y - h + (h * k) / tiers * 0.95;
      const tw = h * (0.12 + 0.07 * k);
      const th = h * 0.36;
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x, ty);
      g.quadraticCurveTo(x + tw * 0.4, ty + th * 0.55, x + tw, ty + th);
      g.quadraticCurveTo(x, ty + th * 0.8, x - tw, ty + th);
      g.quadraticCurveTo(x - tw * 0.4, ty + th * 0.55, x, ty);
      g.fill();
      g.strokeStyle = `rgba(214,224,240,${snowA})`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x - tw * 0.85, ty + th * 0.92);
      g.quadraticCurveTo(x - tw * 0.3, ty + th * 0.4, x + 0.5, ty + 1);
      g.stroke();
    }
    g.fillStyle = c;
    g.fillRect(x - 0.8, y - h * 0.12, 1.6, h * 0.14);
  };
  for (let x = 280; x < L + W; x += 7 + r() * 10) if (Math.abs(x - 520) > 46) pine(x, rim(x) - 5, 12 + r() * 14, '#1a2234', 0.3);
  for (let x = 270; x < L + W; x += 10 + r() * 15) if (Math.abs(x - 520) > 40) pine(x, rim(x) + 1, 18 + r() * 22, '#0b111e', 0.55);
  // The far station: a stone hut with a slate roof, one window lit, a beacon dark red on its mast.
  const S = [520, -38];
  // Nov 22 (Adrian: a gap showed under its floor): a knoll of the wall's rock under it, down into the rim, a stone plinth on that, snow.
  g.fillStyle = '#141a2a';
  g.beginPath();
  g.moveTo(S[0] - 52, rim(S[0] - 52) + 6);
  g.quadraticCurveTo(S[0] - 40, S[1] + 2, S[0] - 28, S[1] + 1);
  g.lineTo(S[0] + 28, S[1] + 1);
  g.quadraticCurveTo(S[0] + 40, S[1] + 2, S[0] + 52, rim(S[0] + 52) + 6);
  for (let x = S[0] + 52; x >= S[0] - 52; x -= 4) g.lineTo(x, Math.max(rim(x), S[1]) + 7);
  g.closePath();
  g.fill();
  line(g, 'rgba(206,216,236,.42)', 1.2, [[S[0] - 50, rim(S[0] - 50) + 5], [S[0] - 36, S[1] + 2], [S[0] - 27, S[1] + 1]]);
  line(g, 'rgba(206,216,236,.42)', 1.2, [[S[0] + 27, S[1] + 1], [S[0] + 36, S[1] + 2], [S[0] + 50, rim(S[0] + 50) + 5]]);
  g.fillStyle = '#20263a';
  g.fillRect(S[0] - 27, S[1] - 1, 54, 5);
  for (const x of [-19, -8, 3, 14]) line(g, 'rgba(0,0,0,.4)', 0.6, [[S[0] + x, S[1] - 1], [S[0] + x, S[1] + 4]]);
  line(g, 'rgba(206,216,236,.5)', 0.9, [[S[0] - 27, S[1] - 1], [S[0] + 27, S[1] - 1]]);
  for (const [x, h] of [[-44, 15], [-36, 11], [38, 13], [46, 17]]) pine(S[0] + x, S[1] + 4, h, '#0b111e', 0.5);
  g.fillStyle = '#1c2132';
  g.fillRect(S[0] - 24, S[1] - 22, 48, 22);
  g.fillStyle = '#0e1220';
  g.beginPath();
  g.moveTo(S[0] - 30, S[1] - 20);
  g.lineTo(S[0], S[1] - 36);
  g.lineTo(S[0] + 30, S[1] - 20);
  g.closePath();
  g.fill();
  line(g, 'rgba(220,232,250,.6)', 1.6, [[S[0] - 30, S[1] - 21], [S[0], S[1] - 37], [S[0] + 30, S[1] - 21]]);
  g.fillStyle = '#ffc77a';
  g.fillRect(S[0] - 14, S[1] - 15, 7, 8);
  glow(g, '255,190,110', S[0] - 10, S[1] - 11, 40, 0.35);
  line(g, '#0e1220', 1, [[S[0] + 18, S[1] - 22], [S[0] + 18, S[1] - 48]]);
  oval(g, 'rgba(200,60,40,.9)', S[0] + 18, S[1] - 49, 1.6, 1.6);
  glow(g, '220,70,40', S[0] + 18, S[1] - 49, 14, 0.35);
  for (const dy of [-12, -4]) {
    g.strokeStyle = 'rgba(12,16,26,.9)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(S[0] - 24, S[1] + dy);
    g.quadraticCurveTo(220, 150 + dy, -40, 210 + dy * 0.6);
    g.stroke();
  }
  // The gorge's mist: bands of it, then thick and pale toward the bottom.
  for (let i = 0; i < 14; i++) glow(g, MIST, L + r() * W, 70 + r() * 120, 200 + r() * 260, 0.18 + r() * 0.12, 26 + r() * 30);
  g.fillStyle = vgrad(g, 40, 420, [[0, `rgba(${MIST},0)`], [0.3, `rgba(${MIST},.55)`], [1, `rgba(${MIST},1)`]]);
  g.fillRect(L, 40, W, T + H - 40);
  return (far = { c, k });
}

// ---------- The world ----------
// The ledge's top along the whole film, its built face, the rock under it to the mist; drawn from x alone between x0 and x1.
function ledgeAndRock(g, x0, x1) {
  const { L, CLIFF } = CH;
  const a = Math.max(L, x0 - 4);
  const b = Math.min(CLIFF + 10, x1 + 4);
  if (b <= a) return;
  g.save();
  g.translate(0, TF);
  // The rock (Nov 28 pass): leaning columns of slate falling into the gorge, each its own tone; seams that wander, never ruled; the low
  // sun down their right bevels; fractures across at the rock's tilt with snow caught on their lips and icicles off them; plants in the
  // cracks; seeps; down into the mist.
  const edgeAt = (y) => CLIFF - (y - 46) * 0.2 - Math.sin(y / 23) * 6;
  g.save();
  g.beginPath();
  g.moveTo(L - 10, 40);
  for (let y = 40; y <= 400; y += 10) g.lineTo(edgeAt(y), y);
  g.lineTo(L - 10, 400);
  g.closePath();
  g.clip();
  g.fillStyle = '#141822';
  g.fillRect(a, 40, b - a, 360);
  const TILT = 0.18;
  let x = L - 30;
  let n = 0;
  const saplings = [];
  while (x < b) {
    const w = 22 + hsh(n, 1) * 44;
    if (x + w > a) {
      const top = 44 + hsh(n, 2) * 6;
      const lean = (hsh(n, 3) - 0.3) * 16;
      const shade = 26 + Math.round(hsh(n, 4) * 16);
      const seam = (u, s) => [x + lean * u + (u > 0 && u < 1 ? (hsh(n, s + u * 10) - 0.5) * 6 : 0), top + (400 - top) * u];
      const left = [0, 0.18, 0.4, 0.62, 0.85, 1].map((u) => seam(u, 50));
      fp(g, `rgb(${shade},${shade + 4},${shade + 16})`, [...left, [x + w + lean, 400], [x + w, top + hsh(n, 5) * 5]]);
      // Its right bevel in the sun, its left in shade, the seam dark.
      fp(g, 'rgba(236,190,160,.14)', [[x + w - 5, top + 2], [x + w, top + 2], [x + w + lean * 0.6, 260], [x + w + lean * 0.6 - 4, 260]]);
      fp(g, 'rgba(0,0,0,.2)', [...left, ...left.slice().reverse().map(([px, py]) => [px + 4 + hsh(n, py) * 3, py])]);
      line(g, 'rgba(2,4,10,.75)', 1.4, left);
      // A facet down its face: lit or dark.
      const fx = x + w * (0.3 + hsh(n, 6) * 0.4);
      fp(g, hsh(n, 7) < 0.5 ? 'rgba(170,186,222,.07)' : 'rgba(0,0,0,.12)', [[fx, top + 4], [x + w - 2, top + 30 + hsh(n, 8) * 40], [fx + lean * 0.5 + 6, 300], [fx + lean * 0.4 - 3, 300]]);
      for (let yy = top + 26 + hsh(n, 9) * 30, f = 0; yy < 330; yy += 34 + hsh(n, 10 + f) * 50, f++) {
        const yb = yy + w * TILT;
        const xa = x + lean * ((yy - top) / (400 - top));
        line(g, 'rgba(2,4,10,.65)', 1.2, [[xa, yy], [xa + w * 0.5, (yy + yb) / 2 + (hsh(n, 20 + f) - 0.5) * 3], [xa + w, yb]]);
        line(g, 'rgba(170,188,226,.3)', 1, [[xa + 1, yy + 1.5], [xa + w - 1, yb + 1.5]]);
        if (hsh(n, 30 + f) < 0.5 && yy < 230) {
          // Snow caught on the lip, icicles off it.
          const u0 = hsh(n, 40 + f) * 0.4;
          const u1 = u0 + 0.25 + hsh(n, 45 + f) * 0.3;
          const p = (u) => [xa + w * u, yy + (yb - yy) * u];
          const [ax, ay] = p(u0);
          const [bx, by] = p(u1);
          fp(g, 'rgba(228,236,250,.88)', [[ax, ay + 0.5], [ax + 2.5, ay - 2], [bx - 2.5, by - 2.2], [bx, by + 0.5]]);
          for (let q = 0; q < 3; q++) {
            const [ix, iy] = p(u0 + (u1 - u0) * (0.2 + hsh(n, 50 + f * 3 + q) * 0.6));
            const len = 3 + hsh(n, 60 + f * 3 + q) * 9;
            fp(g, 'rgba(200,218,244,.8)', [[ix - 1.1, iy + 0.8], [ix + 1.1, iy + 0.8], [ix, iy + len]]);
          }
        } else if (hsh(n, 70 + f) < 0.3 && yy < 200) saplings.push([xa + w * (0.3 + hsh(n, 75 + f) * 0.4), yy + w * TILT * 0.5, n * 10 + f]);
      }
    }
    x += w;
    n++;
  }
  // Seeps: wet dark down the face from the masonry's foot, a frozen pale run in the middle of each, fading out.
  for (let i = Math.floor(a / 90) - 1; i < b / 90 + 1; i++) {
    if (hsh(i, 42) < 0.5) continue;
    const sx = i * 90 + hsh(i, 40) * 60;
    const len = 50 + hsh(i, 41) * 110;
    g.fillStyle = vgrad(g, 46, 46 + len, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(sx - 4, 46, 9, len);
    g.fillStyle = vgrad(g, 46, 46 + len * 0.7, [[0, 'rgba(200,218,244,.4)'], [1, 'rgba(200,218,244,0)']]);
    g.fillRect(sx - 0.8, 46, 2, len * 0.7);
  }
  // Young spruces clinging in the cracks, leaning out over the gorge.
  for (const [sx, sy, sn] of saplings) if (sx > a - 20 && sx < b + 20) spruce(g, sx, sy, 14 + hsh(sn, 1) * 12, sn);
  // Down into the mist.
  g.fillStyle = vgrad(g, 150, 380, [[0, `rgba(${MIST},0)`], [0.6, `rgba(${MIST},.55)`], [1, `rgba(${MIST},.95)`]]);
  g.fillRect(a, 150, b - a, 250);
  g.restore();
  // The built face under the ledge: rough coursed stone under the snow's shoulder (a built edge: no crust, docs/2.5d.md "The edge"); the
  // bottom course wanders and breaks back into the rock, snow and grit lodged in the seam, dead grass hanging out of the joints.
  const fa = Math.max(L, x0 - 4);
  const fb = Math.min(CLIFF + 2, x1 + 4);
  if (fb > fa) {
    const foot = (q) => 46 + 2.5 * Math.sin(q / 29) + 1.5 * Math.sin(q / 9 + 1) + hsh(Math.floor(q / 6), 77) * 1.5;
    g.save();
    g.beginPath();
    g.moveTo(fa, -1);
    for (let q = fa; q <= fb; q += 4) g.lineTo(q, foot(q));
    g.lineTo(fb, -1);
    g.closePath();
    g.clip();
    g.fillStyle = '#1c1f27';
    g.fillRect(fa, -1, fb - fa, 52);
    ashlar(g, L, fa, fb, [[1, 14], [15, 11], [26, 13], [39, 11]], 54, 0.25, 61, 1.1);
    // Its own shading: darker going down, a soot-dark band under the shoulder.
    g.fillStyle = vgrad(g, 0, 50, [[0, 'rgba(6,8,16,.35)'], [0.25, 'rgba(6,8,16,0)'], [0.7, 'rgba(6,8,16,.1)'], [1, 'rgba(6,8,16,.4)']]);
    g.fillRect(fa, 0, fb - fa, 50);
    g.restore();
    // What's lodged where the stone meets the rock: snow lumps, grit, a shadow on the rock under it.
    g.fillStyle = vgrad(g, 44, 58, [[0, 'rgba(2,4,10,.5)'], [1, 'rgba(2,4,10,0)']]);
    g.fillRect(fa, 44, fb - fa, 14);
    for (let i = Math.floor(fa / 11); i < fb / 11; i++) {
      const q = i * 11 + hsh(i, 80) * 8;
      const k = hsh(i, 81);
      if (k < 0.35) {
        const w = 2 + hsh(i, 82) * 5;
        fp(g, '#d6e0ee', [[q - w, foot(q) + 1], [q - w * 0.4, foot(q) - 1.6], [q + w * 0.5, foot(q) - 1.2], [q + w, foot(q) + 1.2], [q, foot(q) + 2.2]]);
        line(g, 'rgba(255,255,255,.7)', 0.5, [[q - w * 0.5, foot(q) - 1.2], [q + w * 0.4, foot(q) - 1]]);
      } else if (k < 0.55) oval(g, '#3a4256', q, foot(q) + 0.6, 1.2 + hsh(i, 83) * 1.6, 0.9);
      else if (k < 0.68) {
        // Dead grass hanging out of the joint.
        const len = 4 + hsh(i, 84) * 8;
        for (let s = -1; s <= 1; s++) line(g, ['#8a7048', '#a88d5c', '#6e5838'][s + 1], 0.5, [[q + s, foot(q)], [q + s * 2 + 1, foot(q) + len * 0.6], [q + s * 3 + 2.5, foot(q) + len]]);
      }
    }
  }
  g.restore();
  // The snow on top, then its shoulder curling over the face.
  const sa = Math.max(L, x0 - 4);
  const sb = Math.min(CLIFF, x1 + 4);
  if (sb > sa) {
    snowDeckTop(g, sa, sb, 1);
    ledgeShoulder(g, sa, Math.min(CLIFF + 2, x1 + 4));
  }
}
// The shoulder (docs/2.5d.md "The edge", snow.js `snowEdge`'s way, from x alone): the top's snow curling over the near edge in four bands
// from a lit crest to blue under it, swelling into pillows that hang out with their shadow on the stone; wind ripples; icicles in
// clusters under the pillows; the crest the brightest line on screen.
const SHOULDER_BANDS = [[252, 253, 255], [228, 236, 248], [186, 200, 228], [124, 138, 178]];
const SHOULDER_AT = [0, 0.22, 0.5, 0.78, 1];
function ledgeShoulder(g, x0, x1) {
  const pillows = [];
  for (let i = Math.floor(x0 / 130) - 1; i <= Math.ceil(x1 / 130) + 1; i++) pillows.push([i * 130 + hsh(i, 201) * 90, 2.5 + hsh(i, 202) * 5, 9 + hsh(i, 203) * 14]);
  const end = (q) => Math.sqrt(clamp01((CH.CLIFF + 3 - q) / 8));
  const SH = (q) => (5.2 + 1.6 * Math.sin(q / 37 + 0.7) + 0.9 * Math.sin(q / 13 + 2.1) + 0.45 * Math.sin(q / 5.3 + 4.2) + pillows.reduce((s, [c, h, w]) => s + h * Math.exp(-(((q - c) / w) ** 2)), 0)) * end(q);
  const y = TF;
  g.save();
  const band = (f0, f1, c) => {
    g.beginPath();
    for (let q = x0; q <= x1; q += 2) g.lineTo(q, f0(q));
    for (let q = x1; q >= x0; q -= 2) g.lineTo(q, f1(q));
    g.closePath();
    g.fillStyle = c;
    g.fill();
  };
  // Its shadow on the stone under it.
  for (const [c, h, w] of pillows) if (c > x0 - 20 && c < x1 + 20) oval(g, 'rgba(4,6,14,.35)', c + 2, y + SH(c) + 4, w * 1.1, h * 0.7);
  band((q) => y + SH(q) - 1, (q) => y + SH(q) + 3.5, 'rgba(2,4,12,.45)');
  band((q) => y + SH(q) - 1, (q) => y + SH(q) + 8, 'rgba(2,4,12,.2)');
  for (let q = x0 - 1; q < x1; q += 3) {
    const qb = Math.min(x1, q + 3.6);
    for (let i = 0; i < 4; i++) {
      const ya = (u) => y + SH(u) * SHOULDER_AT[i] - (i ? 0.3 : 0.5);
      const yb = (u) => y + SH(u) * SHOULDER_AT[i + 1];
      const c = SHOULDER_BANDS[i];
      fp(g, `rgb(${c[0]},${c[1]},${c[2]})`, [[q, ya(q)], [qb, ya(qb)], [qb, yb(qb)], [q, yb(q)]]);
    }
  }
  for (let i = Math.floor(x0 / 14); i < x1 / 14; i++) {
    const q = i * 14 + hsh(i, 210) * 10;
    const sh = SH(q);
    if (sh < 5 || hsh(i, 211) < 0.4) continue;
    const yy = y + sh * (0.3 + hsh(i, 212) * 0.3);
    const w = 4 + hsh(i, 213) * 8;
    line(g, 'rgba(150,170,210,.4)', 0.7, [[q, yy], [q + w * 0.5, yy + 0.7], [q + w, yy]]);
  }
  g.fillStyle = '#ffffff';
  g.fillRect(x0, y - 0.6, x1 - x0, 1.3);
  const icicles = (lx, cnt, s) => {
    for (let k = 0; k < cnt; k++) {
      const ix = lx + (k - (cnt - 1) / 2) * 3 + (hsh(s, k) - 0.5) * 2;
      if (ix < x0 || ix > x1) continue;
      const iy = y + SH(ix) - 1.5;
      const len = 3 + hsh(s, k + 10) * 12;
      fp(g, 'rgba(205,222,245,.88)', [[ix - 1.4, iy], [ix + 1.4, iy], [ix, iy + len]]);
      line(g, 'rgba(255,255,255,.7)', 0.6, [[ix - 0.5, iy + 1], [ix - 0.2, iy + len * 0.7]]);
    }
  };
  pillows.forEach(([c]) => icicles(c, 4, Math.round(c)));
  for (let i = Math.floor(x0 / 16); i < x1 / 16; i++) if (hsh(i, 220) < 0.12) icicles(i * 16 + hsh(i, 221) * 8, 2, i + 900);
  g.restore();
}
// A snow top from a to b (the ledge, or the station's deck when ledge is 0). Nov 28 pass: big shapes first (blue in the wall's shade at
// the back, long wind-carved drifts lit along their crests with a blue lee), then medium (the trodden middle, sastrugi, stones humped
// under the snow where it blew thin), then small (prints, dead grass and seed heads through it, sparkle). No pasted bars.
function snowDeckTop(g, sa, sb, ledge) {
  const d = TF - TB;
  g.save();
  g.beginPath();
  g.rect(sa, TB - 2, sb - sa, d + 40);
  g.clip();
  g.fillStyle = vgrad(g, TB, TF, [[0, '#94a0bc'], [0.3, '#b4c0d8'], [1, '#d2dcec']]);
  g.fillRect(sa, TB, sb - sa, d);
  // Big: wind-carved drifts, the wind off the gorge from the right: a lee in blue on the left of each, the crest lit, a fine bright line.
  for (let i = Math.floor(sa / 90) - 1; i < sb / 90 + 1; i++) {
    const cx = i * 90 + hsh(i, 101) * 50;
    const cy = TB + 3 + hsh(i, 102) * d * 0.6;
    const w = 26 + hsh(i, 103) * 40;
    const h = 1.2 + hsh(i, 104) * 1.6;
    fp(g, 'rgba(92,108,152,.17)', [[cx - w, cy + 0.6], [cx - w * 0.4, cy - h * 0.3], [cx + w * 0.2, cy - h * 0.6], [cx + w * 0.1, cy + h * 0.5], [cx - w * 0.5, cy + h * 0.7]]);
    fp(g, 'rgba(250,252,255,.4)', [[cx - w * 0.2, cy - h * 0.6], [cx + w * 0.5, cy - h], [cx + w, cy + 0.3], [cx + w * 0.4, cy + h * 0.2]]);
    line(g, 'rgba(255,255,255,.55)', 0.45, [[cx - w * 0.15, cy - h * 0.65], [cx + w * 0.5, cy - h * 1.02], [cx + w * 0.95, cy + 0.2]]);
  }
  // Medium: the trodden middle, greyer in patches, never a stripe; sastrugi in small groups.
  for (let i = Math.floor(sa / 23); i < sb / 23; i++) {
    if (hsh(i, 110) < 0.4) continue;
    g.fillStyle = 'rgba(110,122,150,.15)';
    g.beginPath();
    g.ellipse(i * 23 + hsh(i, 111) * 10, (hsh(i, 112) - 0.5) * 3, 9 + hsh(i, 113) * 10, 2.2, 0, 0, TAU);
    g.fill();
  }
  for (let i = Math.floor(sa / 37); i < sb / 37; i++) {
    if (hsh(i, 115) < 0.55) continue;
    const gx = i * 37 + hsh(i, 116) * 20;
    const gy = TB + 2 + hsh(i, 117) * (d - 6);
    for (let k = 0; k < 3; k++) {
      const w = 3 + hsh(i, 118 + k) * 5;
      const yy = gy + k * 1.3;
      line(g, 'rgba(110,128,172,.3)', 0.45, [[gx + k * 1.5, yy], [gx + k * 1.5 + w * 0.5, yy - 0.5], [gx + k * 1.5 + w, yy]]);
    }
  }
  // Small: boot prints in pairs.
  for (let i = Math.floor(sa / 9); i < sb / 9; i++) {
    if (hsh(i, 120) < 0.55) continue;
    const px = i * 9 + hsh(i, 121) * 4;
    const py = (i % 2 ? -1.8 : 1.8) + (hsh(i, 122) - 0.5);
    oval(g, 'rgba(70,82,116,.4)', px, py, 2.4, 0.8);
    oval(g, 'rgba(255,255,255,.35)', px + 0.6, py - 0.6, 1.6, 0.3);
  }
  if (ledge) {
    // Stones of the old paving under the snow where it blew thin: a low rounded bump, lit on top, its blue shade on the near side.
    for (let i = Math.floor(sa / 61); i < sb / 61; i++) {
      if (hsh(i, 130) < 0.6) continue;
      const px = i * 61 + hsh(i, 131) * 30;
      const py = TB + d * (0.25 + hsh(i, 132) * 0.6);
      const w = 4 + hsh(i, 133) * 6;
      oval(g, 'rgba(84,100,146,.28)', px - 0.8, py + 0.6, w, 1.1);
      oval(g, 'rgba(250,252,255,.55)', px + 0.6, py - 0.3, w * 0.75, 0.7);
      if (hsh(i, 134) < 0.4) oval(g, '#4a5164', px - w * 0.2, py + 0.9, w * 0.35, 0.35);
    }
    // Dead grass and seed heads through the snow: thick along the wall's foot and the lip, a few out in the open.
    for (let i = Math.floor(sa / 9); i < sb / 9; i++) {
      const k = hsh(i, 140);
      const band = hsh(i, 141);
      let ty;
      if (band < 0.45 && k < 0.42) ty = TB + 1.5 + hsh(i, 142) * 4;
      else if (band > 0.8 && k < 0.3) ty = TF - 1.5 - hsh(i, 142) * 3;
      else if (k < 0.04) ty = TB + 6 + hsh(i, 142) * (d - 10);
      else continue;
      // Not across the door's sill or where the station's deck starts.
      const tx = i * 9 + hsh(i, 143) * 6;
      if ((tx > CH.DOOR[0] - 14 && tx < CH.DOOR[1] + 14) || tx > CH.ST[0] - 4) continue;
      tuft(g, tx, ty, 0.55 + hsh(i, 144) * 0.45, i);
    }
  }
  // Sparkle: a few bright grains.
  for (let i = Math.floor(sa / 7); i < sb / 7; i++) {
    if (hsh(i, 60) > 0.3) continue;
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.fillRect(i * 7 + hsh(i, 61) * 6, TB + 1 + hsh(i, 62) * (d - 2), 0.7, 0.5);
  }
  // The back in shade.
  g.fillStyle = vgrad(g, TB, TB + 7, [[0, 'rgba(40,48,80,.5)'], [1, 'rgba(40,48,80,0)']]);
  g.fillRect(sa, TB, sb - sa, 7);
  if (!ledge) {
    // The deck's near edge rounds over: the top's own snow carried a little past TF in soft lobes, a thin lit line, shade under it.
    g.fillStyle = '#d2dcec';
    g.beginPath();
    g.moveTo(sa, TF - 0.5);
    for (let sx = sa; sx <= sb; sx += 4) g.lineTo(sx, TF + 1.2 + 1.2 * Math.max(0, Math.sin(sx / 9)) + 0.8 * hsh(Math.floor(sx / 4), 50));
    g.lineTo(sb, TF - 0.5);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(80,96,140,.35)';
    g.fillRect(sa, TF + 1.6, sb - sa, 1.2);
    g.fillStyle = 'rgba(248,251,255,.85)';
    g.fillRect(sa, TF - 0.9, sb - sa, 0.8);
    for (let i = Math.floor(sa / 6); i < sb / 6; i++) {
      const h = hsh(i, 70);
      // In clusters where the eave drips, not a row of teeth.
      if (h < 0.5 || Math.sin(i * 0.37) + Math.sin(i * 0.13 + 1) < 0.4) continue;
      const ix = i * 6 + hsh(i, 71) * 4;
      const len = 3 + (h - 0.5) * 26;
      const top = TF + 2.4;
      fp(g, 'rgba(206,222,240,.82)', [[ix - 1.4, top], [ix, top + len], [ix + 1.4, top]]);
      line(g, 'rgba(255,255,255,.7)', 0.4, [[ix + 0.5, top + 0.5], [ix + 0.2, top + len * 0.7]]);
    }
  }
  g.restore();
}

// The hotel: its foundation, the ground and first storeys, the corner's quoins, the service door's arch, its lantern's bracket, the
// drainpipe, the coal chute, the vent, crates and a cask by the door, drifts along the wall's foot.
function paintHotel(g) {
  const r = seeded(5521);
  const { L, CORNER, DOOR, DOOR_TOP } = CH;
  const W = CORNER - L;
  // The upper storeys, out of most shots: dark stone, a cornice, lit windows up to the roof.
  g.fillStyle = vgrad(g, -960, -360, [[0, '#0e1018'], [1, '#22252f']]);
  g.fillRect(L, -960, W, 600);
  for (let y = -880; y < -380; y += 20) {
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.fillRect(L, y, W, 1);
  }
  for (const [x, y, lit] of [[-1060, -820, 1], [-960, -820, 0], [-860, -820, 1], [-700, -820, 1], [-560, -820, 0], [-420, -820, 1], [-1060, -720, 0], [-860, -720, 1], [-700, -720, 0], [-560, -720, 1], [-420, -720, 1], [-320, -720, 0]]) {
    g.fillStyle = '#0a0b10';
    g.fillRect(x - 2, y - 2, 28, 44);
    g.fillStyle = lit ? vgrad(g, y, y + 40, [[0, '#ffd59a'], [1, '#b8692e']]) : '#141824';
    g.fillRect(x, y, 24, 40);
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(x + 11, y, 2, 40);
    g.fillRect(x, y + 18, 24, 2);
    if (lit) glow(g, '255,190,120', x + 12, y + 20, 34, 0.25);
    line(g, 'rgba(220,232,250,.7)', 2, [[x - 4, y + 42], [x + 28, y + 42]]);
  }
  // Cornice over the ground storey's top band.
  g.fillStyle = '#2c2f3a';
  g.fillRect(L, -372, W, 14);
  g.fillStyle = 'rgba(150,166,200,.18)';
  g.fillRect(L, -372, W, 2);
  line(g, 'rgba(226,236,250,.85)', 3, [[L, -374], [CORNER, -374]]);
  // Ground storey: dressed stone, tall arched windows lit warm, curtains, keystones, sills with snow; pilasters between the bays.
  g.fillStyle = '#2c2f3b';
  g.fillRect(L, -358, W, 232);
  g.fillStyle = '#1c1e25';
  g.fillRect(L, -358, W, 232);
  // Nov 28 pass: dressed ashlar, each block its own grey with a lit top bevel, the sun's side and a dark foot (was ruled lines).
  ashlar(g, L, L, CORNER, Array.from({ length: 11 }, (_, k) => [-358 + k * 21.1, 21.1]), 44, 0.12, 17, 2.2, 10);
  // Soot and wet down from the cornice in long soft streaks.
  for (let k = 0; k < 14; k++) {
    const sx = L + r() * W;
    const len = 40 + r() * 120;
    g.fillStyle = vgrad(g, -358, -358 + len, [[0, 'rgba(4,6,10,.3)'], [1, 'rgba(4,6,10,0)']]);
    g.fillRect(sx, -358, 4 + r() * 10, len);
  }
  for (const px of [-1110, -910, -710, -510, -300]) {
    g.fillStyle = '#343846';
    g.fillRect(px - 9, -358, 18, 232);
    g.fillStyle = 'rgba(150,166,200,.14)';
    g.fillRect(px + 7, -358, 2, 232);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(px - 9, -358, 2, 232);
    g.fillStyle = '#3a3e4c';
    g.fillRect(px - 12, -358, 24, 10);
  }
  const arched = (cx, lit, curtain) => {
    const w = 54;
    const y0 = -330;
    const y1 = -170;
    // The reveal (deep, dark), the glass, mullions, curtains, a keystone, the sill.
    g.fillStyle = '#0b0c12';
    g.beginPath();
    g.moveTo(cx - w / 2 - 5, y1 + 4);
    g.lineTo(cx - w / 2 - 5, y0 + w / 2);
    g.arc(cx, y0 + w / 2, w / 2 + 5, Math.PI, 0);
    g.lineTo(cx + w / 2 + 5, y1 + 4);
    g.closePath();
    g.fill();
    g.save();
    g.beginPath();
    g.moveTo(cx - w / 2, y1);
    g.lineTo(cx - w / 2, y0 + w / 2);
    g.arc(cx, y0 + w / 2, w / 2, Math.PI, 0);
    g.lineTo(cx + w / 2, y1);
    g.closePath();
    g.clip();
    g.fillStyle = lit ? vgrad(g, y0, y1, [[0, '#ffe2ae'], [0.5, '#f0a95c'], [1, '#8a4a22']]) : vgrad(g, y0, y1, [[0, '#1a2034'], [1, '#0c0f1a']]);
    g.fillRect(cx - w, y0, w * 2, y1 - y0);
    if (lit) {
      // Inside: a chandelier's glow, a figure-less room, a picture rail.
      glow(g, '255,236,190', cx, y0 + 40, 30, 0.6);
      g.fillStyle = 'rgba(90,40,20,.35)';
      g.fillRect(cx - w, y1 - 40, w * 2, 40);
    } else {
      line(g, 'rgba(160,180,220,.25)', 2, [[cx - w / 2 + 6, y1 - 10], [cx + w / 2 - 10, y0 + 30]]);
    }
    if (curtain) {
      for (const s of [-1, 1]) {
        g.fillStyle = lit ? '#5a1e16' : '#22121a';
        g.beginPath();
        g.moveTo(cx + s * (w / 2 + 1), y0);
        g.quadraticCurveTo(cx + s * (w / 2 - 14), y0 + 60, cx + s * (w / 2 - 9), y1);
        g.lineTo(cx + s * (w / 2 + 1), y1);
        g.closePath();
        g.fill();
        line(g, 'rgba(0,0,0,.35)', 0.8, [[cx + s * (w / 2 - 4), y0 + 6], [cx + s * (w / 2 - 6), y1]]);
      }
    }
    g.fillStyle = 'rgba(10,8,8,.85)';
    g.fillRect(cx - 1.5, y0, 3, y1 - y0);
    for (let y = y0 + 34; y < y1; y += 32) g.fillRect(cx - w / 2, y, w, 2.2);
    g.restore();
    // Frost in the bottom corners, the keystone, the sill and its snow.
    glow(g, '220,232,250', cx - w / 2 + 4, y1 - 4, 14, 0.4, 8);
    glow(g, '220,232,250', cx + w / 2 - 4, y1 - 4, 14, 0.4, 8);
    g.fillStyle = '#3c404e';
    g.beginPath();
    g.moveTo(cx - 7, y0 - 8);
    g.lineTo(cx + 7, y0 - 8);
    g.lineTo(cx + 5, y0 + 6);
    g.lineTo(cx - 5, y0 + 6);
    g.closePath();
    g.fill();
    g.fillStyle = '#3a3e4c';
    g.fillRect(cx - w / 2 - 9, y1 + 2, w + 18, 7);
    g.fillStyle = '#e4ecf6';
    g.beginPath();
    g.moveTo(cx - w / 2 - 9, y1 + 3);
    g.quadraticCurveTo(cx, y1 - 4, cx + w / 2 + 9, y1 + 3);
    g.closePath();
    g.fill();
    if (lit) glow(g, '255,190,120', cx, y1 + 30, 70, 0.22, 30);
  };
  arched(-1010, 1, 1);
  arched(-810, 1, 1);
  arched(-610, 0, 1);
  arched(-405, 1, 0);
  // The plinth: rusticated granite (Nov 28 pass: rock-faced blocks with chamfers, facets and snow caught on their tops; deep joints;
  // frost up from the snow; wet staining under the band).
  g.fillStyle = '#1a1c23';
  g.fillRect(L, -126, W, 126);
  ashlar(g, L, L, CORNER, [[-122, 30], [-92, 30], [-62, 31], [-31, 31]], 50, 0.22, 23, 1.2);
  g.fillStyle = vgrad(g, -40, 0, [[0, 'rgba(206,220,244,0)'], [1, 'rgba(206,220,244,.2)']]);
  g.fillRect(L, -40, W, 40);
  for (let k = 0; k < 18; k++) {
    const sx = L + r() * W;
    const len = 20 + r() * 50;
    g.fillStyle = vgrad(g, -122, -122 + len, [[0, 'rgba(4,6,10,.35)'], [1, 'rgba(4,6,10,0)']]);
    g.fillRect(sx, -122, 3 + r() * 8, len);
  }
  g.fillStyle = '#353946';
  g.fillRect(L, -132, W, 10);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(L, -122, W, 4);
  g.fillStyle = '#e2eaf5';
  g.beginPath();
  g.moveTo(L, -131);
  for (let x = L; x <= CORNER; x += 8) g.lineTo(x, -134 - 1.2 * Math.sin(x / 17));
  g.lineTo(CORNER + 2, -131);
  g.closePath();
  g.fill();
  for (let x = L + 4; x < CORNER; x += 7) {
    const h = r() < 0.5 ? 0 : 3 + r() * 10;
    if (!h) continue;
    g.fillStyle = 'rgba(206,222,240,.75)';
    g.beginPath();
    g.moveTo(x - 1, -122);
    g.lineTo(x, -122 + h);
    g.lineTo(x + 1, -122);
    g.closePath();
    g.fill();
  }
  // The corner: quoins, long and short (Nov 28: dressed blocks with bevels), and the wall carried round the corner a little, the same
  // blocks in its shade (docs/2.5d.md: a side is the front carried round).
  for (let y = -950, i = 0; y < 0; y += 26, i++) {
    const w = i % 2 ? 22 : 34;
    stoneBlock(g, CORNER - w, y + 0.7, w - 0.7, 24.6, i, 50, 60, 0.5);
    stoneBlock(g, CORNER, y + 0.7, 5.5, 24.6, i, 51, 34, 0.3, 16);
  }
  line(g, 'rgba(236,200,170,.3)', 1, [[CORNER - 0.6, -950], [CORNER - 0.6, 0]]);
  // The service door: a stone arch, the passage behind (warm, casks on its walls), the threshold worn.
  const [d0, d1] = DOOR;
  const dm = (d0 + d1) / 2;
  const dw = d1 - d0;
  g.fillStyle = '#34384a';
  g.beginPath();
  g.moveTo(d0 - 12, 0);
  g.lineTo(d0 - 12, DOOR_TOP + dw / 2);
  g.arc(dm, DOOR_TOP + dw / 2, dw / 2 + 12, Math.PI, 0);
  g.lineTo(d1 + 12, 0);
  g.closePath();
  g.fill();
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI + (k / 8) * Math.PI;
    line(g, 'rgba(0,0,0,.45)', 1, [[dm + Math.cos(a) * (dw / 2), DOOR_TOP + dw / 2 + Math.sin(a) * (dw / 2)], [dm + Math.cos(a) * (dw / 2 + 12), DOOR_TOP + dw / 2 + Math.sin(a) * (dw / 2 + 12)]]);
  }
  g.save();
  g.beginPath();
  g.moveTo(d0, 0);
  g.lineTo(d0, DOOR_TOP + dw / 2);
  g.arc(dm, DOOR_TOP + dw / 2, dw / 2, Math.PI, 0);
  g.lineTo(d1, 0);
  g.closePath();
  g.clip();
  g.fillStyle = vgrad(g, DOOR_TOP, 0, [[0, '#7a4a24'], [0.6, '#c48446'], [1, '#e3a868']]);
  g.fillRect(d0, DOOR_TOP, dw, -DOOR_TOP);
  g.fillStyle = 'rgba(40,20,10,.75)';
  g.fillRect(dm - 9, DOOR_TOP + 14, 18, -DOOR_TOP - 14);
  glow(g, '255,220,170', dm, DOOR_TOP + 22, 12, 0.7);
  for (const s of [-1, 1]) oval(g, 'rgba(50,26,12,.8)', dm + s * 14, -10, 6, 8);
  g.restore();
  g.fillStyle = '#4a4e5c';
  g.fillRect(d0 - 14, -3, dw + 28, 4);
  // The lantern's bracket over the door (the lantern itself is live).
  const [lx, ly] = CH.LANTERN;
  line(g, '#0e0f12', 2, [[lx, ly - 14], [lx, ly - 22], [lx - 12, ly - 22]]);
  line(g, '#0e0f12', 1.2, [[lx - 12, ly - 14], [lx - 2, ly - 22]]);
  // The drainpipe, iron, its brackets with icicles, a frozen spill at its foot.
  const px = -300;
  g.fillStyle = '#16181e';
  g.fillRect(px - 3, -950, 6, 950);
  g.fillStyle = 'rgba(150,170,210,.3)';
  g.fillRect(px + 1.5, -950, 1, 950);
  for (let y = -900; y < 0; y += 120) {
    g.fillStyle = '#0e0f13';
    g.fillRect(px - 5, y, 10, 4);
    for (let k = 0; k < 3; k++) {
      const h = 4 + r() * 12;
      g.fillStyle = 'rgba(206,222,240,.8)';
      g.beginPath();
      g.moveTo(px - 4 + k * 4, y + 4);
      g.lineTo(px - 3 + k * 4, y + 4 + h);
      g.lineTo(px - 2 + k * 4, y + 4);
      g.closePath();
      g.fill();
    }
  }
  g.fillStyle = 'rgba(190,210,236,.55)';
  g.beginPath();
  g.ellipse(px + 4, -1, 14, 2.4, 0, 0, TAU);
  g.fill();
  // The coal chute's iron hatch in the plinth, rust down from its hinges.
  g.fillStyle = '#1a1612';
  g.fillRect(-566, -46, 42, 30);
  ink(g, '#2c241c', () => g.rect(-563, -43, 36, 24), 1);
  for (const x of [-558, -532]) {
    g.fillStyle = '#4a2c18';
    g.fillRect(x, -46, 3, 4);
    g.fillStyle = 'rgba(120,60,30,.3)';
    g.fillRect(x, -42, 3, 26);
  }
  // The vent grille the steam comes out of (live).
  ink(g, '#14161c', () => g.rect(-282, -160, 26, 16), 1);
  for (let k = 0; k < 5; k++) line(g, '#2a2e38', 1.4, [[-280, -157 + k * 3], [-258, -157 + k * 3]]);
  // Dead creepers up the plinth and the wall, frost on their stems (Nov 28).
  creeper(g, -1080, TB + 2, 230, 1);
  creeper(g, -592, TB + 2, 170, 2);
  creeper(g, -700, TB + 2, 120, 3);
  // Crates and a cask left of the door, snow on their tops.
  const crate = (x, y, w, h) => {
    // Nov 28: its lid seen from above, snow on it, planks on its face.
    ink(g, '#2a1e14', () => (g.moveTo(x, y - h), g.lineTo(x + 3, y - h - 4), g.lineTo(x + w + 3, y - h - 4), g.lineTo(x + w, y - h), g.closePath()), 1);
    ink(g, '#3a2a1c', () => g.rect(x, y - h, w, h), 1.2);
    for (let py = y - h + 6; py < y - 2; py += 6) line(g, 'rgba(0,0,0,.25)', 0.5, [[x + 1, py], [x + w - 1, py]]);
    line(g, 'rgba(255,214,170,.12)', 0.8, [[x + w - 1.5, y - h + 1], [x + w - 1.5, y - 1]]);
    line(g, 'rgba(0,0,0,.4)', 1, [[x + 2, y - h / 2], [x + w - 2, y - h / 2]]);
    line(g, 'rgba(0,0,0,.35)', 1, [[x + 3, y - 3], [x + w - 3, y - h + 3]]);
    g.fillStyle = 'rgba(255,220,170,.08)';
    g.fillRect(x + 1, y - h + 1, w - 2, 2);
    fp(g, '#e2eaf4', [[x - 0.5, y - h + 0.4], [x + 2, y - h - 4.6], [x + w * 0.5, y - h - 6.2], [x + w + 3.4, y - h - 4.4], [x + w + 1, y - h + 0.6], [x + w * 0.5, y - h - 0.4]]);
    line(g, '#f8fbff', 0.6, [[x + 2.2, y - h - 4.6], [x + w * 0.5, y - h - 6], [x + w + 3, y - h - 4.4]]);
  };
  // (2.5D: against the wall, on the top's back edge.)
  const W0 = TB + 3;
  crate(-512, W0, 30, 24);
  crate(-480, W0, 26, 22);
  crate(-504, W0 - 24, 26, 20);
  ink(g, '#3a2414', () => g.ellipse(-458, W0 - 14, 9, 14, 0, 0, TAU), 1.2);
  for (const dy of [-22, -6]) line(g, '#1a1410', 1.4, [[-467, W0 - 14 + dy * 0.5], [-449, W0 - 14 + dy * 0.5]]);
  g.fillStyle = '#e2eaf4';
  g.fillRect(-466, W0 - 29, 16, 3);
  // A shovel stood in the drift by the pipe.
  line(g, '#3a2a1c', 1.6, [[-318, W0 - 2], [-324, W0 - 58]]);
  ink(g, '#22262e', () => g.rect(-322, W0 - 14, 10, 12), 0.8);
}
// Drifts against the wall's foot, over the ledge's snow (Nov 28: a blue body, a lit crest, wind-scoured hollow at the wall); a box
// shrub in a stone urn by the door, under its snow.
function hotelDrifts(g) {
  const { L, CORNER, DOOR } = CH;
  const [d0, d1] = DOOR;
  const top = (x) => TB + 1 - Math.max(0, Math.sin(x / 47)) * 10 - Math.max(0, Math.sin(x / 13 + 1)) * 1.5 - (x > d0 - 20 && x < d1 + 20 ? -6 : 0);
  const pts = [[L, TB + 5]];
  for (let x = L; x <= CORNER + 30; x += 4) pts.push([x, top(x)]);
  pts.push([CORNER + 30, TB + 5]);
  fp(g, '#b8c4da', pts);
  // Lit on top, blue low down where it meets the ledge's snow, a bright crest.
  const lit = [[L, top(L) + 1.2]];
  for (let x = L; x <= CORNER + 30; x += 4) lit.push([x, top(x) + 0.2]);
  for (let x = CORNER + 30; x >= L; x -= 4) lit.push([x, Math.min(TB + 3, top(x) + 2 + Math.max(0, Math.sin(x / 47)) * 4)]);
  fp(g, '#dde6f2', lit);
  line(g, 'rgba(255,255,255,.85)', 0.6, pts.slice(1, -1).filter((p, i) => i % 2 === 0));
  // The urn by the door: a pedestal, the bowl with its lip, the clipped box under a cap of snow.
  const x = -352;
  const y = TB + 2;
  oval(g, 'rgba(40,50,84,.4)', x + 2, y + 1, 16, 2.4);
  stoneBlock(g, x - 7, y - 9, 14, 9, 3, 70, 60, 0);
  fp(g, '#3a3e4a', [[x - 12, y - 21], [x + 12, y - 21], [x + 7, y - 9], [x - 7, y - 9]]);
  fp(g, 'rgba(240,198,168,.16)', [[x + 9, y - 21], [x + 12, y - 21], [x + 7, y - 9], [x + 5, y - 9]]);
  fp(g, 'rgba(0,0,0,.25)', [[x - 12, y - 21], [x - 9, y - 21], [x - 5, y - 9], [x - 7, y - 9]]);
  oval(g, '#474b58', x, y - 21, 13, 2.2);
  oval(g, 'rgba(196,210,238,.35)', x + 1, y - 21.8, 11, 0.8);
  const r = seeded(318);
  oval(g, '#14221a', x, y - 32, 12, 11);
  for (let k = 0; k < 26; k++) {
    const a = r() * TAU;
    const d = r() * 9;
    const cx = x + Math.cos(a) * d;
    const cy = y - 32 + Math.sin(a) * d * 0.9;
    oval(g, cx > x + 2 ? '#2c4532' : '#1d3024', cx, cy, 2.4 + r() * 1.6, 2 + r() * 1.2);
  }
  fp(g, '#9fb0d0', [[x - 11, y - 34], [x - 6, y - 41], [x + 4, y - 43], [x + 11, y - 36], [x + 9, y - 33], [x, y - 35], [x - 7, y - 32]]);
  fp(g, '#eef4fb', [[x - 11, y - 35], [x - 7, y - 42], [x + 1, y - 44.5], [x + 9, y - 41], [x + 12, y - 36.5], [x + 7, y - 37], [x + 2, y - 38.5], [x - 4, y - 37], [x - 8, y - 34.5]]);
  line(g, '#ffffff', 0.6, [[x - 7, y - 42], [x + 1, y - 44.4], [x + 9, y - 41]]);
  for (const [cx, cy] of [[x - 9, y - 31], [x + 6, y - 28], [x - 2, y - 26]]) oval(g, '#e6eef8', cx, cy, 2, 0.9);
  // Snow banked against the pedestal.
  fp(g, '#d6e0ee', [[x - 14, y + 1], [x - 9, y - 4], [x - 5, y - 3], [x - 4, y + 1]]);
  fp(g, '#d6e0ee', [[x + 4, y + 1], [x + 6, y - 2.5], [x + 11, y - 2], [x + 15, y + 1]]);
}
// The ledge's own things from the corner on: the lamp post, a stone bench, the station.
// Firewood under a lean-to against the station's left post (Nov 20, Adrian: the old pile floated and didn't touch): a plank back wall so
// it isn't hung on the sky, a shed roof under snow, the cordwood end on, each row nested in the hollows of the one under it, on a sill
// The platform over the drop (CLIFF to EDGE): a timber deck the ledge's depth, snow on it like the ledge's, its near edge a squared
// fascia beam with the joist ends under it, the steel struts from under it into the face. Drawn after the back wall, before what stands on it (the wheel, the lever, the dock post).
function stationDeck(g, r) {
  const { CLIFF, EDGE } = CH;
  const f = TF;
  // Steel struts from under the deck into the face, shoes at the top.
  for (const [x0, x1] of [[CLIFF + 34, CLIFF - 28], [CLIFF + 96, CLIFF - 22], [EDGE - 16, CLIFF - 6]]) {
    const y1 = 120 + TF + (x0 - CLIFF) * 0.4;
    line(g, '#0c0d10', 4.2, [[x0, f + 9], [x1, y1]]);
    line(g, '#24272f', 2.4, [[x0, f + 9], [x1, y1]]);
    line(g, 'rgba(160,180,220,.35)', 0.6, [[x0 + 1, f + 10], [x1 + 1, y1]]);
  }
  for (const x of [CLIFF + 20, CLIFF + 90, EDGE - 12]) {
    g.fillStyle = '#0e0f12';
    g.fillRect(x - 3, f + 8, 6, 5);
  }
  // The deck's underside in shadow, joist ends along the fascia.
  g.fillStyle = '#16110d';
  g.fillRect(CLIFF - 2, f, EDGE - CLIFF + 2, 9);
  g.fillStyle = '#3a2a1c';
  g.fillRect(CLIFF - 2, f, EDGE - CLIFF + 2, 5.5);
  for (let x = CLIFF + 4 + r() * 6; x < EDGE - 2; x += 26 + r() * 30) line(g, 'rgba(0,0,0,.5)', 0.6, [[x, f], [x, f + 5.5]]);
  g.fillStyle = 'rgba(255,214,170,.14)';
  g.fillRect(CLIFF - 2, f + 0.4, EDGE - CLIFF + 2, 0.8);
  for (let x = CLIFF + 6; x < EDGE - 4; x += 16) {
    g.fillStyle = '#2c2016';
    g.fillRect(x, f + 5.5, 5, 3.5);
    oval(g, '#56504a', x + 2.5, f + 2.8, 0.7, 0.7);
  }
  // From the station's first post, so the ledge's snow and the deck's meet behind it.
  snowDeckTop(g, CH.ST[0], EDGE, 0);
  // The dock's end: a brass edge up the deck's end, two bumpers on the fascia.
  g.fillStyle = '#8a6a30';
  g.fillRect(EDGE - 2.5, f, 2.5, 5.5);
  // The snow pillowed round the deck's end.
  g.fillStyle = '#c4cee2';
  g.beginPath();
  g.ellipse(EDGE - 1, (TB + TF) / 2, 2.6, (TF - TB) / 2 + 0.6, 0, -Math.PI / 2, Math.PI / 2);
  g.fill();
  for (const y of [f + 1, f + 6]) ink(g, '#1a1a1e', () => g.rect(EDGE - 2, y, 5, 4), 0.6);
}

// timber, split ends lit, snow caps on top and a drift banked over its foot; the chopping block by it with the axe in it. Mine, unseen.
function woodshed(g) {
  const r = seeded(4410);
  const X0 = 212;
  const X1 = 256;
  const roofAt = (x) => mix(-42, -52, (x - X0) / (X1 - X0));
  // The back wall: dark boards in the shade under the roof.
  for (let x = X0 - 2; x < X1; x += 6) {
    const s = 24 + Math.round(r() * 9);
    const top = roofAt(x);
    g.fillStyle = `rgb(${s + 6},${s},${s - 5})`;
    g.fillRect(x, top, 6, -top);
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(x, top, 0.7, -top);
    if (r() < 0.6) oval(g, 'rgba(0,0,0,.3)', x + 2 + r() * 2, top + 6 + r() * 20, 0.6, 1.2);
  }
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.moveTo(X0 - 2, roofAt(X0));
  g.lineTo(X1, roofAt(X1));
  g.lineTo(X1, roofAt(X1) + 12);
  g.lineTo(X0 - 2, roofAt(X0) + 9);
  g.closePath();
  g.fill();
  // The left post, a knee brace up to the roof.
  ink(g, '#2c2018', () => g.rect(X0 - 7, roofAt(X0) - 1, 5, -roofAt(X0) + 1), 0.9);
  line(g, 'rgba(255,220,170,.1)', 0.7, [[X0 - 3.4, roofAt(X0)], [X0 - 3.4, -1]]);
  line(g, '#2c2018', 2.4, [[X0 - 3, roofAt(X0) + 9], [X0 + 6, roofAt(X0 + 6) + 1]]);
  // The sill timber the pile stands on.
  ink(g, '#3a2818', () => g.rect(X0 - 1, -4, X1 - X0 + 1, 4), 0.7);
  line(g, 'rgba(255,214,160,.14)', 0.5, [[X0, -3.6], [X1, -3.6]]);
  // The cordwood, end on: rows 7 apart, each row half a log over so it sits in the hollows; some split into halves and quarters.
  const D = 7;
  const RH = 6.1;
  const tops = [];
  for (let row = 0; row < 6; row++) {
    const y = -4 - 3.5 - row * RH;
    const n = row < 4 ? 6 - (row % 2) : row === 4 ? 4 : 2;
    for (let k = 0; k < n; k++) {
      const x = X0 + 3.6 + (row % 2) * 3.5 + k * D + (row > 3 ? 7 : 0);
      if (x > X1 - 2) continue;
      const R = 3.45 + (r() - 0.5) * 0.4;
      const split = r();
      const turn = r() * TAU;
      const shade = Math.round(row * 3 + r() * 10);
      const face = `rgb(${158 - shade},${116 - shade},${72 - shade})`;
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      const path = () => {
        if (split < 0.25) g.arc(0, 0, R, 0, Math.PI);
        else if (split < 0.4) g.arc(0, 0, R, 0, Math.PI / 2);
        else g.arc(0, 0, R, 0, TAU);
        if (split < 0.4) g.lineTo(0, 0);
        g.closePath();
      };
      // Bark round the rim, the cut end inside it, growth rings, a check, the pith.
      g.fillStyle = '#2a1c12';
      g.beginPath();
      path();
      g.fill();
      g.save();
      g.beginPath();
      path();
      g.clip();
      oval(g, face, 0, 0, R - 0.75, R - 0.75);
      g.strokeStyle = 'rgba(88,56,28,.55)';
      g.lineWidth = 0.28;
      for (const k2 of [0.55, 0.28]) {
        g.beginPath();
        g.arc(0.2, 0.1, R * k2, 0, TAU);
        g.stroke();
      }
      line(g, 'rgba(40,24,12,.7)', 0.35, [[0.2, 0.1], [R - 0.9, 0.6]]);
      oval(g, 'rgba(60,36,16,.8)', 0.2, 0.1, 0.35, 0.35);
      g.restore();
      g.restore();
      // Light off the snow from below-right; a dark crescent where the log over it sits.
      g.fillStyle = 'rgba(255,230,190,.12)';
      g.beginPath();
      g.arc(x, y, R - 0.8, -0.4, 1.2);
      g.lineTo(x, y);
      g.closePath();
      g.fill();
      tops.push([x, y - R, R, row]);
    }
  }
  // Snow on what's uncovered on top: a cap on each top log.
  for (const [x, y, R, row] of tops) {
    const covered = tops.some(([ox, oy, , orow]) => orow === row + 1 && Math.abs(ox - x) < 5);
    if (covered) continue;
    g.fillStyle = '#e4ecf6';
    g.beginPath();
    g.ellipse(x, y + 0.6, R * 0.95, 1.6 + r() * 0.6, 0, Math.PI, TAU);
    g.closePath();
    g.fill();
    line(g, '#f6f9fd', 0.5, [[x - R * 0.6, y - 0.4], [x + R * 0.6, y - 0.4]]);
  }
  // The roof: a slanting plank fascia, snow heaped on it and curling over its low end, icicles.
  ink(g, '#2a1e16', () => {
    g.moveTo(X0 - 11, roofAt(X0) - 1);
    g.lineTo(X1 + 2, roofAt(X1) - 1);
    g.lineTo(X1 + 2, roofAt(X1) + 3);
    g.lineTo(X0 - 11, roofAt(X0) + 3);
    g.closePath();
  }, 0.9);
  g.fillStyle = '#dfe7f2';
  g.beginPath();
  g.moveTo(X0 - 13, roofAt(X0) + 1);
  for (let x = X0 - 12; x <= X1 + 2; x += 3) g.lineTo(x, roofAt(x) - 1 - 3.2 - 1.6 * Math.sin((x - X0) / 9) - hsh(Math.floor(x), 96) * 1.2);
  g.lineTo(X1 + 2, roofAt(X1) - 1);
  g.lineTo(X0 - 11, roofAt(X0) - 1);
  g.quadraticCurveTo(X0 - 15, roofAt(X0) + 1, X0 - 13, roofAt(X0) + 3);
  g.closePath();
  g.fill();
  line(g, '#f6f9fd', 0.8, [[X0 - 10, roofAt(X0) - 5.6], [X1, roofAt(X1) - 5.6]]);
  for (let x = X0 - 9; x < X1; x += 4) {
    const h = hsh(Math.floor(x), 97);
    if (h < 0.4) continue;
    const top = roofAt(x) + 3;
    g.fillStyle = 'rgba(206,222,240,.8)';
    g.beginPath();
    g.moveTo(x - 1, top);
    g.lineTo(x, top + 2 + (h - 0.4) * 12);
    g.lineTo(x + 1, top);
    g.closePath();
    g.fill();
  }
  // The drift banked over the sill and the bottom row's feet, as deep as the ledge's snow, so the pile stands in it.
  g.fillStyle = '#ccd6e6';
  g.beginPath();
  g.moveTo(X0 - 10, 2);
  for (let x = X0 - 10; x <= X1 + 2; x += 2) g.lineTo(x, Math.min(snowTop(x), -3.5 - 1.6 * Math.max(0, Math.sin((x - X0) / 6.5)) - (x < X0 ? (X0 - x) * -0.25 : 0)));
  g.lineTo(X1 + 2, 2);
  g.closePath();
  g.fill();
  g.strokeStyle = '#f4f8fd';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = X0 - 8; x <= X1; x += 2) (x === X0 - 8 ? g.moveTo : g.lineTo).call(g, x, Math.min(snowTop(x), -3.5 - 1.6 * Math.max(0, Math.sin((x - X0) / 6.5))) + 0.4);
  g.stroke();
  // The chopping block: a round of trunk sunk in the snow, its cut top, the axe bitten in it; chips round it.
  const CB = 197;
  ink(g, '#3e2a1a', () => g.rect(CB - 6, -12, 12, 12), 0.8);
  for (const sx of [-4, -1.5, 2, 4.4]) line(g, 'rgba(18,10,4,.55)', 0.5, [[CB + sx, -11], [CB + sx + 0.4, -1]]);
  line(g, 'rgba(255,214,160,.14)', 0.8, [[CB + 5, -11], [CB + 5, -2]]);
  oval(g, '#2a1c12', CB, -12, 6.3, 1.9);
  oval(g, '#a07a4c', CB, -12, 5.4, 1.4);
  g.strokeStyle = 'rgba(88,56,28,.6)';
  g.lineWidth = 0.25;
  g.beginPath();
  g.ellipse(CB, -12, 3, 0.8, 0, 0, TAU);
  g.stroke();
  line(g, '#5e4024', 1.5, [[CB + 1, -12.4], [CB - 7, -26]]);
  line(g, 'rgba(255,214,160,.25)', 0.4, [[CB + 0.6, -13], [CB - 7, -25.6]]);
  ink(g, '#3a3e48', () => {
    g.moveTo(CB - 1, -14.5);
    g.lineTo(CB + 4, -13);
    g.lineTo(CB + 4.4, -11.6);
    g.lineTo(CB - 0.4, -11.6);
    g.closePath();
  }, 0.6);
  line(g, 'rgba(220,230,245,.7)', 0.4, [[CB + 3.8, -12.9], [CB + 4.1, -11.8]]);
  g.fillStyle = '#e4ecf6';
  g.beginPath();
  g.ellipse(CB - 2.6, -12.3, 2.6, 0.9, 0, Math.PI, TAU);
  g.fill();
  g.fillStyle = '#ccd6e6';
  g.beginPath();
  g.moveTo(CB - 10, 1);
  g.quadraticCurveTo(CB - 7, -4.5, CB, -3.6);
  g.quadraticCurveTo(CB + 7, -4.5, CB + 10, 1);
  g.closePath();
  g.fill();
  for (let k = 0; k < 7; k++) {
    const x = CB - 12 + r() * 26;
    g.fillStyle = r() < 0.5 ? '#a07a4c' : '#7a5632';
    g.save();
    g.translate(x, snowTop(x) + 0.6);
    g.rotate((r() - 0.5) * 1.4);
    g.fillRect(-1, -0.35, 2, 0.7);
    g.restore();
  }
}

function paintStation(g) {
  const r = seeded(9077);
  const { ST, ROOF, EDGE, CLIFF } = CH;
  // The power line from the hotel's corner to the station's roof, on porcelain insulators, a bead of snow along it.
  g.strokeStyle = '#0d0e12';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(CH.CORNER + 4, -214);
  g.quadraticCurveTo(10, -120, ST[0] + 4, -150);
  g.stroke();
  g.strokeStyle = 'rgba(226,236,250,.6)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(CH.CORNER + 4, -215);
  g.quadraticCurveTo(10, -121, ST[0] + 4, -151);
  g.stroke();
  oval(g, '#c8ccd4', CH.CORNER + 4, -214, 2, 3);
  // The lamp post: base, fluted shaft, the crossbar, the lantern head (its glass is live), snow on the cap.
  const P = CH.POST;
  const H = CH.POST_H;
  ink(g, '#16181e', () => {
    g.moveTo(P - 7, 0);
    g.lineTo(P - 5, -12);
    g.lineTo(P - 2.5, -16);
    g.lineTo(P - 2, -H + 14);
    g.lineTo(P + 2, -H + 14);
    g.lineTo(P + 2.5, -16);
    g.lineTo(P + 5, -12);
    g.lineTo(P + 7, 0);
    g.closePath();
  }, 1);
  line(g, 'rgba(150,170,210,.3)', 0.6, [[P + 1, -16], [P + 1, -H + 14]]);
  line(g, '#16181e', 1.4, [[P - 9, -H + 16], [P + 9, -H + 16]]);
  ink(g, '#16181e', () => {
    g.moveTo(P - 8, -H + 2);
    g.lineTo(P + 8, -H + 2);
    g.lineTo(P, -H - 6);
    g.closePath();
  }, 1);
  g.fillStyle = '#e8eef7';
  g.beginPath();
  g.moveTo(P - 9, -H + 2);
  g.quadraticCurveTo(P, -H - 12, P + 9, -H + 2);
  g.closePath();
  g.fill();
  // A stone bench by it (Nov 28: was a box): two splayed legs on their feet, a slab seat with its thickness and its top seen, a cushion of
  // snow on it rounded over both ends with icicles, drifts against the legs, its shadow on the snow.
  const BX = P + 47;
  oval(g, 'rgba(60,72,110,.35)', BX + 3, -1, 32, 2.6);
  for (const lx of [BX - 17, BX + 17]) {
    fp(g, '#2e323e', [[lx - 4.5, 0], [lx - 3.4, -11], [lx + 3.4, -11], [lx + 4.5, 0]]);
    fp(g, 'rgba(240,198,168,.18)', [[lx + 2.4, -11], [lx + 3.4, -11], [lx + 4.5, 0], [lx + 3.2, 0]]);
    fp(g, 'rgba(0,0,0,.3)', [[lx - 4.5, 0], [lx - 3.4, -11], [lx - 2.2, -11], [lx - 3, 0]]);
    fp(g, '#d6e0ee', [[lx - 8, 1], [lx - 4.5, -3], [lx - 2, -2.4], [lx + 1, 1]]);
    fp(g, '#d6e0ee', [[lx + 1, 1], [lx + 4, -1.6], [lx + 7, 1]]);
  }
  // The seat's top, seen from above (2.5D), then its front edge.
  fp(g, '#3c404e', [[BX - 26, -17], [BX - 23, -20.5], [BX + 27, -20.5], [BX + 26, -17]]);
  stoneBlock(g, BX - 26, -17, 52, 6, 9, 72, 54, 0);
  fp(g, '#e6eef8', [[BX - 27.5, -16.4], [BX - 26, -21], [BX - 16, -24], [BX, -25], [BX + 16, -24.2], [BX + 27, -21], [BX + 28, -16.6], [BX + 22, -17.4], [BX, -18.2], [BX - 20, -17.4]]);
  fp(g, 'rgba(150,166,204,.5)', [[BX - 27.5, -16.4], [BX - 20, -17.4], [BX, -18.2], [BX + 22, -17.4], [BX + 28, -16.6], [BX + 22, -15.6], [BX - 20, -15.8]]);
  line(g, '#ffffff', 0.6, [[BX - 25, -21.6], [BX - 16, -24.3], [BX, -25.2], [BX + 16, -24.4], [BX + 26, -21.4]]);
  for (const [ix, len] of [[BX - 22, 3], [BX - 9, 5], [BX + 4, 2.5], [BX + 19, 4]]) fp(g, 'rgba(206,222,240,.85)', [[ix - 1, -11.2], [ix + 1, -11.2], [ix, -11.2 + len]]);
  // The lamp post stands in a drift ringed round its foot.
  fp(g, '#d6e0ee', [[P - 13, 1], [P - 8, -3.5], [P - 4, -4.5], [P + 4, -4], [P + 9, -2.6], [P + 14, 1]]);
  line(g, '#ffffff', 0.5, [[P - 8, -3.5], [P - 4, -4.5], [P + 4, -4]]);
  // Along the ledge's back between the corner and the woodshed: snowed boulders, dead shrubs, a young spruce (Nov 28: the stretch was
  // bare against the sky).
  const boulder = (bx, w, h, n) => {
    oval(g, 'rgba(60,72,110,.3)', bx + 2, TB + 2.5, w * 0.7, 1.8);
    fp(g, '#2c3240', [[bx - w * 0.5, TB + 2], [bx - w * 0.42, TB + 2 - h * 0.6], [bx - w * 0.1, TB + 2 - h], [bx + w * 0.3, TB + 2 - h * 0.9], [bx + w * 0.5, TB + 2 - h * 0.35], [bx + w * 0.48, TB + 2]]);
    fp(g, 'rgba(240,198,168,.14)', [[bx + w * 0.3, TB + 2 - h * 0.9], [bx + w * 0.5, TB + 2 - h * 0.35], [bx + w * 0.48, TB + 2], [bx + w * 0.3, TB + 2]]);
    fp(g, '#e8f0f8', [[bx - w * 0.46, TB + 2 - h * 0.55], [bx - w * 0.12, TB + 2 - h - 2], [bx + w * 0.32, TB + 2 - h * 0.95 - 1.2], [bx + w * 0.44, TB + 2 - h * 0.5], [bx + w * 0.1, TB + 2 - h * 0.7], [bx - w * 0.3, TB + 2 - h * 0.45]]);
    fp(g, '#d6e0ee', [[bx - w * 0.7, TB + 3], [bx - w * 0.4, TB - 1], [bx + w * 0.4, TB - 0.5], [bx + w * 0.7, TB + 3]]);
  };
  const shrub = (sx, h, n) => {
    const rr = seeded(n);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (rr() - 0.5) * 1.8;
      const len = h * (0.5 + rr() * 0.5);
      const ex = sx + Math.cos(a) * len;
      const ey = TB + 1 + Math.sin(a) * len;
      line(g, '#2a1e16', 0.7, [[sx, TB + 1], [(sx + ex) / 2 + (rr() - 0.5) * 2, (TB + 1 + ey) / 2], [ex, ey]]);
      if (rr() < 0.5) line(g, 'rgba(230,238,250,.7)', 0.5, [[ex - 1, ey + 0.5], [ex + 0.6, ey + 0.2]]);
    }
    fp(g, '#d6e0ee', [[sx - 6, TB + 3], [sx - 3, TB - 0.5], [sx + 3, TB - 0.5], [sx + 6, TB + 3]]);
  };
  boulder(-188, 20, 11, 1);
  shrub(-160, 13, 71);
  boulder(-118, 11, 6, 2);
  shrub(30, 10, 72);
  boulder(84, 26, 14, 3);
  spruce(g, 128, TB + 2, 46, 7);
  fp(g, '#d6e0ee', [[116, TB + 3], [122, TB - 1], [134, TB - 1], [140, TB + 3]]);
  shrub(152, 11, 73);
  woodshed(g);
  // The station: back wall of dark boards, posts, braces, the tie beam, the roof under heavy snow, icicles along the eave.
  const [s0, s1] = ST;
  // The back wall stands on the deck's back edge (TB).
  g.fillStyle = '#211913';
  g.fillRect(s0, ROOF, s1 - s0, TB - ROOF);
  for (let x = s0; x < s1; x += 9) {
    const s = 28 + Math.round(r() * 10);
    g.fillStyle = `rgb(${s + 6},${s},${s - 6})`;
    g.fillRect(x + 0.6, ROOF, 8, TB - ROOF);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(x, ROOF, 0.8, TB - ROOF);
    for (let k = 0; k < 3; k++) oval(g, 'rgba(0,0,0,.25)', x + 2 + r() * 5, ROOF + 10 + r() * 110, 0.8, 1.6);
  }
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(s0, -46, s1 - s0, 46 + TB);
  line(g, '#6a5428', 1, [[s0, -46], [s1, -46]]);
  stationDeck(g, r);
  // The board over the controls: THE CROWN, PRIVATE LINE, a small crown.
  ink(g, '#0e0d0c', () => g.rect(276, -116, 96, 22), 1);
  g.strokeStyle = '#a8843a';
  g.lineWidth = 0.8;
  g.strokeRect(278.5, -113.5, 91, 17);
  g.fillStyle = '#d9b45a';
  g.font = 'italic 700 9px Tourney, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('THE CROWN', 330, -107);
  g.fillStyle = '#e9dcb8';
  g.font = '600 3.6px Sora, sans-serif';
  g.fillText('PRIVATE LINE', 330, -99.5);
  line(g, '#d9b45a', 0.8, [[286, -104], [286, -110], [289, -107], [292, -111], [295, -107], [298, -110], [298, -104], [286, -104]]);
  // The telephone box on the wall (its handset hangs live), two brass bells.
  const [phx, phy] = CH.PHONE;
  ink(g, '#3a2414', () => g.rect(phx - 7, phy - 14, 14, 24), 1);
  oval(g, '#c9a24a', phx - 3, phy - 10, 2.6, 2.6);
  oval(g, '#c9a24a', phx + 3, phy - 10, 2.6, 2.6);
  oval(g, '#1a1612', phx, phy + 2, 2.2, 2.2);
  line(g, '#0e0d0c', 1, [[phx + 7, phy - 2], [phx + 9, phy - 2]]);
  // Two gauges, cream faces, needles on nought.
  for (const gx of [318, 336]) {
    oval(g, '#0e0d0c', gx, -80, 6.2, 6.2);
    oval(g, '#e9dcb8', gx, -80, 5, 5);
    line(g, '#7a1a12', 0.7, [[gx, -80], [gx - 3.6, -77.6]]);
    oval(g, '#b08a3e', gx, -80, 0.9, 0.9);
  }
  // The wheel: an A-frame, the big spoked sheave, its hub; the two ropes off it to the pulleys at the dock's end.
  const [wx, wy, wr] = CH.WHEEL;
  for (const lx of [wx - 24, wx + 24]) {
    line(g, '#0c0d10', 5, [[lx, 0], [wx, wy]]);
    line(g, '#2a2d36', 3, [[lx, 0], [wx, wy]]);
  }
  line(g, '#2a2d36', 2.4, [[wx - 14, -36], [wx + 14, -36]]);
  g.lineWidth = 5;
  g.strokeStyle = '#0c0d10';
  g.beginPath();
  g.arc(wx, wy, wr, 0, TAU);
  g.stroke();
  g.lineWidth = 3;
  g.strokeStyle = '#2c2f38';
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(170,190,230,.45)';
  g.beginPath();
  g.arc(wx, wy, wr + 1, -1.3, -0.2);
  g.stroke();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3;
    line(g, '#1a1c22', 2.2, [[wx, wy], [wx + Math.cos(a) * wr, wy + Math.sin(a) * wr]]);
  }
  oval(g, '#0c0d10', wx, wy, 6, 6);
  oval(g, '#a8843a', wx, wy, 4, 4);
  oval(g, '#e6c876', wx - 1, wy - 1, 1.4, 1.4);
  const [[p1x, p1y], [p2x, p2y]] = CH.PULLEY;
  line(g, '#0a0a0c', 1.8, [[wx + 2, wy + wr], [p1x, p1y + 4]]);
  line(g, '#0a0a0c', 1.8, [[wx + 2, wy - wr], [p2x, p2y - 4]]);
  // The dock's post and its two guide pulleys.
  line(g, '#0c0d10', 5, [[462, 0], [462, -118]]);
  line(g, '#2a2d36', 3, [[462, 0], [462, -118]]);
  for (const [x, y] of CH.PULLEY) {
    ink(g, '#2a2d36', () => g.arc(x, y, 5, 0, TAU), 1);
    oval(g, '#a8843a', x, y, 1.4, 1.4);
  }
  // The loose chain off the post.
  g.strokeStyle = '#2a2d36';
  g.lineWidth = 1.2;
  g.setLineDash([2, 1.2]);
  g.beginPath();
  g.moveTo(462, -30);
  g.quadraticCurveTo(466, -10, 460, 0);
  g.stroke();
  g.setLineDash([]);
  // The lever's pedestal and quadrant (the arm is live).
  // Nov 20 (Adrian: it read as broken): one cast-iron piece, a bolted foot, a column, a notched quadrant plate the arm rides in.
  const [vx, vy] = CH.LEVER;
  ink(g, '#23262e', () => g.roundRect(vx - 9, -2.6, 18, 2.8, 0.8), 0.8);
  for (const bx of [vx - 6.5, vx + 6.5]) oval(g, '#6a6e78', bx, -1.3, 0.7, 0.7);
  ink(g, '#262a33', () => {
    g.moveTo(vx - 5.2, -2.4);
    g.quadraticCurveTo(vx - 3, vy + 9, vx - 2.4, vy + 3);
    g.lineTo(vx + 2.4, vy + 3);
    g.quadraticCurveTo(vx + 3, vy + 9, vx + 5.2, -2.4);
    g.closePath();
  }, 0.8);
  line(g, 'rgba(170,190,230,.22)', 0.6, [[vx + 2.2, vy + 4], [vx + 3.6, -3]]);
  ink(g, '#8a6a30', () => g.rect(vx - 2, -10, 4, 2.4), 0.4);
  // The quadrant: a sector of plate over the pivot, its arc notched where the arm locks.
  const q0 = Math.PI * 1.12;
  const q1 = Math.PI * 1.88;
  ink(g, '#2c3039', () => {
    g.moveTo(vx, vy);
    g.arc(vx, vy, 12.5, q0, q1);
    g.closePath();
  }, 0.9);
  g.fillStyle = '#1a1c22';
  for (let k = 0; k <= 6; k++) {
    const a = q0 + 0.06 + (k / 6) * (q1 - q0 - 0.12);
    g.beginPath();
    g.arc(vx + Math.cos(a) * 12.4, vy + Math.sin(a) * 12.4, 0.9, 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(170,190,230,.25)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.arc(vx, vy, 10.6, q0 + 0.1, q1 - 0.1);
  g.stroke();
  // Posts, braces, the tie beam.
  for (const x of [s0, s1]) {
    ink(g, '#2c2018', () => g.rect(x - 4, ROOF, 8, -ROOF), 1);
    line(g, 'rgba(255,220,170,.08)', 1, [[x + 2.5, ROOF], [x + 2.5, 0]]);
    g.fillStyle = '#16181e';
    g.fillRect(x - 5, ROOF + 8, 10, 4);
    g.fillRect(x - 5, -8, 10, 4);
  }
  line(g, '#2c2018', 4, [[s0, ROOF + 28], [s0 + 26, ROOF + 2]]);
  line(g, '#2c2018', 4, [[s1, ROOF + 28], [s1 - 26, ROOF + 2]]);
  ink(g, '#2c2018', () => g.rect(s0 - 14, ROOF - 8, s1 - s0 + 28, 10), 1);
  // The roof seen from its side: slate courses up to the ridge, snow piled on it and curling over both ends, icicles.
  ink(g, '#1a1c24', () => {
    g.moveTo(s0 - 24, ROOF - 6);
    g.lineTo(s1 + 24, ROOF - 6);
    g.lineTo(s1 + 14, ROOF - 40);
    g.lineTo(s0 - 14, ROOF - 40);
    g.closePath();
  }, 1.2);
  for (let y = ROOF - 12; y > ROOF - 40; y -= 6) {
    line(g, 'rgba(0,0,0,.45)', 0.8, [[s0 - 20, y], [s1 + 20, y]]);
    for (let x = s0 - 16 + ((y / 6) % 2) * 5; x < s1 + 16; x += 10) line(g, 'rgba(0,0,0,.35)', 0.6, [[x, y], [x, y + 5]]);
  }
  g.fillStyle = '#dde6f2';
  g.beginPath();
  g.moveTo(s0 - 28, ROOF - 36);
  for (let x = s0 - 28; x <= s1 + 28; x += 6) g.lineTo(x, ROOF - 50 - 4 * Math.sin((x - s0) / 34) - hsh(Math.floor(x / 6), 80) * 2);
  g.quadraticCurveTo(s1 + 36, ROOF - 40, s1 + 26, ROOF - 34);
  g.lineTo(s0 - 26, ROOF - 34);
  g.quadraticCurveTo(s0 - 36, ROOF - 40, s0 - 28, ROOF - 36);
  g.closePath();
  g.fill();
  line(g, '#f6f9fd', 1, [[s0 - 26, ROOF - 50], [s1 + 26, ROOF - 50]]);
  g.fillStyle = 'rgba(110,128,168,.35)';
  g.fillRect(s0 - 26, ROOF - 38, s1 - s0 + 52, 3);
  for (let x = s0 - 22; x < s1 + 22; x += 5) {
    const h = hsh(Math.floor(x), 90);
    if (h < 0.35) continue;
    const len = 3 + (h - 0.35) * 30;
    g.fillStyle = 'rgba(206,222,240,.82)';
    g.beginPath();
    g.moveTo(x - 1.3, ROOF - 6);
    g.lineTo(x, ROOF - 6 + len);
    g.lineTo(x + 1.3, ROOF - 6);
    g.closePath();
    g.fill();
  }
}

// The world in two baked pieces: [box, painter]. The film draws both at its sharpness.
const PIECES = [
  [[CH.L, -960, CH.CORNER + 6 - CH.L, 562], (g) => paintHotel(g)],
  [[CH.L, -400, CH.CORNER + 6 - CH.L, 800], (g, b) => (paintHotel(g), ledgeAndRock(g, b[0], b[0] + b[2]), hotelDrifts(g))],
  [[CH.CORNER, -420, 560 - CH.CORNER, 820], (g, b) => (ledgeAndRock(g, b[0], b[0] + b[2]), paintStation(g))],
];
let world = null;
export function cableWorld(px) {
  const k = Math.min(px, 2.4);
  if (world?.k === k) return world;
  const out = PIECES.map(([b, paint], i) => {
    const kk = i === 0 ? Math.min(k, 1.2) : k;
    const c = canvas(b[2] * kk, b[3] * kk);
    const g = c.getContext('2d');
    g.scale(kk, kk);
    g.translate(-b[0], -b[1]);
    g.save();
    g.beginPath();
    g.rect(b[0], b[1], b[2], b[3]);
    g.clip();
    paint(g, b);
    g.restore();
    // The night's light baked in: the map multiplied over the piece, its own shape kept (the sky behind it is never touched).
    const keep = canvas(c.width, c.height);
    keep.getContext('2d').drawImage(c, 0, 0);
    lightOver(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(keep, 0, 0);
    g.globalCompositeOperation = 'source-over';
    return { c, b };
  });
  return (world = { k, out });
}
export function drawCableWorld(g, px) {
  for (const { c, b } of cableWorld(px).out) g.drawImage(c, b[0], b[1], b[2], b[3]);
}

// ---------- The light ----------
const LB = [CH.L, -960, 1960, 1360];
const LK = 0.25;
let lightMap = null;
export function cableLight() {
  if (lightMap) return lightMap;
  const c = canvas(LB[2] * LK, LB[3] * LK);
  const g = c.getContext('2d');
  g.scale(LK, LK);
  g.translate(-LB[0], -LB[1]);
  const [x0, y0, w, h] = LB;
  // The dawn's ambient (Nov 18: sunrise) over the world and everyone in it, darker low down. Only the world's pieces and the bodies are lit with
  // it (the sky and the far layer keep their own light).
  g.fillStyle = vgrad(g, -400, 360, [[0, '#c0a8b0'], [0.45, '#b29ca8'], [0.65, '#9c8698'], [1, '#62546e']]);
  g.fillRect(x0, y0, w, h);
  g.globalCompositeOperation = 'multiply';
  // The station's roof shades everything under it; the hotel's mass deepens toward its far end.
  g.fillStyle = 'rgb(170,172,196)';
  g.fillRect(CH.ST[0] - 20, CH.ROOF - 50, CH.ST[1] - CH.ST[0] + 40, 180);
  g.fillStyle = hgrad(g, x0, x0 + 600, [[0, 'rgb(150,150,175)'], [1, 'rgb(255,255,255)']]);
  g.fillRect(x0, y0, 600, h);
  g.globalCompositeOperation = 'lighter';
  // The sun, low over the gorge, on the platform's end; the corner.
  glow(g, '200,120,70', CH.EDGE + 120, -40, 420, 0.45, 300);
  glow(g, '120,80,70', CH.CORNER, -300, 60, 0.3, 300);
  // The lights: the door and its lantern, the lamp post, the station's lamp at rest, the lit windows.
  const [lx, ly] = CH.LANTERN;
  glow(g, '255,170,100', lx, ly + 10, 190, 0.55, 150);
  glow(g, '255,186,120', lx, -10, 130, 0.5, 40);
  glow(g, '255,178,110', CH.POST, -CH.POST_H + 6, 170, 0.5, 140);
  glow(g, '255,186,120', CH.POST, -4, 120, 0.42, 32);
  glow(g, '255,182,112', CH.LAMP[0], CH.LAMP[1] + 40, 150, 0.5, 120);
  glow(g, '255,190,124', CH.LAMP[0], -4, 120, 0.45, 30);
  for (const x of [-1010, -810, -405]) glow(g, '255,180,110', x, -230, 90, 0.5, 120);
  g.globalCompositeOperation = 'source-over';
  // Windows lit from inside keep their own light.
  g.fillStyle = '#ffffff';
  for (const x of [-1010, -810, -405]) g.fillRect(x - 27, -330, 54, 160);
  for (const [x, y] of [[-1060, -820], [-860, -820], [-700, -820], [-420, -820], [-860, -720], [-560, -720], [-420, -720]]) g.fillRect(x, y, 24, 40);
  g.fillRect(CH.DOOR[0], CH.DOOR_TOP, CH.DOOR[1] - CH.DOOR[0], -CH.DOOR_TOP);
  return (lightMap = { c, box: LB });
}
// The map multiplied over whatever g holds, in world space (a baked piece, a body's layer).
export function lightOver(g) {
  const L = cableLight();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Live ----------
// The station's lamp swing (radians) at now; gust 0-1 adds a shove.
export const lampSwing = (now, gust = 0) => 0.1 * Math.sin(now / 1300) + 0.04 * Math.sin(now / 510 + 1) + gust * 0.2 * Math.sin(now / 420);
export const lampAt = (now, gust) => {
  const a = lampSwing(now, gust);
  return [CH.LAMP[0] + Math.sin(a) * CH.CHAIN, CH.LAMP[1] + Math.cos(a) * CH.CHAIN, a];
};
// Where a cut rope's end hangs: i 0 the lower, 1 the upper; a its swing; taut 0-1 pulls it straight down and right, longer.
export function ropeEnd(i, a, taut = 0) {
  const [px, py] = CH.PULLEY[i];
  const len = CH.ROPES[i] * (1 + taut * 0.12);
  const ang = mix(a, 0.32, taut);
  return [px + 6 + Math.sin(ang) * len, py + Math.cos(ang) * len];
}
// The lever's handle (a 0 upright; + leans to the dock, the rest is 0.45).
export const leverTip = (a) => [CH.LEVER[0] + Math.sin(a) * CH.LEVER_R, CH.LEVER[1] - Math.cos(a) * CH.LEVER_R];

// A black card with its gold edge, face (0-1 how far it's turned to its back with the words), at x, y, turned a, s its size.
export function blackCard(g, x, y, a, s = 1, face = 0, crush = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  if (crush > 0) {
    // Crushed: a black wad, the gold edge broken into flecks.
    const k = 1 - crush * 0.55;
    ink(g, '#0d0d10', () => {
      g.moveTo(-3 * k, -4 * k);
      g.lineTo(1 * k, -4.6 * k);
      g.lineTo(3.6 * k, -2 * k);
      g.lineTo(2.6 * k, 1 * k);
      g.lineTo(3.2 * k, 3.8 * k);
      g.lineTo(-0.6 * k, 4.4 * k);
      g.lineTo(-3.4 * k, 2 * k);
      g.lineTo(-2.4 * k, -0.6 * k);
      g.closePath();
    }, 0.5);
    for (const [fx, fy] of [[-2, -3], [2, -1], [1, 3], [-2.4, 1.6]]) {
      g.fillStyle = '#c9a24a';
      g.fillRect(fx * k, fy * k, 0.9, 0.5);
    }
    g.restore();
    return;
  }
  const flip = Math.cos(face * Math.PI);
  g.scale(Math.max(0.04, Math.abs(flip)), 1);
  g.fillStyle = '#0d0d10';
  g.fillRect(-3, -4.4, 6, 8.8);
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 0.35;
  g.strokeRect(-2.5, -3.9, 5, 7.8);
  if (flip > 0) {
    // Its face: a small gold crown pierced by a line (theirs; mine).
    line(g, '#c9a24a', 0.35, [[-1.4, 0.6], [-1.4, -0.6], [-0.7, 0], [0, -0.9], [0.7, 0], [1.4, -0.6], [1.4, 0.6], [-1.4, 0.6]]);
    line(g, '#c9a24a', 0.25, [[-2, 1.6], [2, -1.8]]);
  } else {
    // Its back, two words in a pale hand.
    g.fillStyle = '#e8e0cc';
    g.font = 'italic 600 0.95px Sora, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Last call.', 0, 0.2);
  }
  g.restore();
}

// o: { door 0-1 open, lever (angle), cardIn, ropes: [a0, a1], taut, phone (swing), steam } at now.
export function drawCableLive(g, now, o = {}) {
  // The door's leaf: oak with iron straps, hinged on its left, swinging out toward us (its face narrows as it turns).
  const [d0, d1] = CH.DOOR;
  const dw = d1 - d0;
  const open = o.door ?? 0;
  const vis = Math.cos(open * 1.45);
  if (vis > 0.03) {
    const w = dw * vis;
    g.save();
    g.beginPath();
    g.moveTo(d0, TB);
    g.lineTo(d0, CH.DOOR_TOP + dw / 2);
    g.arc((d0 + d1) / 2, CH.DOOR_TOP + dw / 2, dw / 2, Math.PI, 0);
    g.lineTo(d1, TB);
    g.closePath();
    g.clip();
    g.fillStyle = '#3a2414';
    g.fillRect(d0, CH.DOOR_TOP, w, -CH.DOOR_TOP);
    for (let x = d0 + 7; x < d0 + w; x += 7 * vis) line(g, 'rgba(0,0,0,.45)', 0.7, [[x, CH.DOOR_TOP], [x, 0]]);
    for (const y of [-56, -34, -12]) {
      g.fillStyle = '#16181e';
      g.fillRect(d0, y, w * 0.9, 3);
      oval(g, '#2a2d36', d0 + w * 0.8, y + 1.5, 0.9, 0.9);
    }
    g.restore();
  }
  if (open > 0.03) {
    // Its edge, standing out toward us, and the warm light past it on the snow.
    const ex = d0 + dw * vis;
    line(g, '#1c120a', 2.4 * Math.sin(open * 1.45), [[ex, CH.DOOR_TOP + 6], [ex, TB]]);
  }
  // Steam out of the vent grille, curling up the wall.
  for (let i = 0; i < 6; i++) {
    const u = ((now / 2600 + i / 6) % 1);
    glow(g, '200,208,224', -269 + Math.sin(u * 5 + i) * 6 + u * 18, -150 - u * 70, 8 + u * 20, (1 - u) * 0.22 * (o.steam ?? 1), 6 + u * 14);
  }
  // The phone's handset, hanging off its cord.
  const ps = o.phone ?? Math.sin(now / 900) * 0.3;
  const [phx, phy] = CH.PHONE;
  const hx = phx + 9 + Math.sin(ps) * 16;
  const hy = phy - 2 + Math.cos(ps) * 16;
  g.strokeStyle = '#0e0d0c';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(phx + 9, phy - 2);
  g.quadraticCurveTo(phx + 10, hy - 2, hx, hy);
  g.stroke();
  g.save();
  g.translate(hx, hy);
  g.rotate(ps + 1.4);
  ink(g, '#141414', () => g.roundRect(-4, -1, 8, 2, 1), 0.5);
  oval(g, '#141414', -4, 0.6, 1.6, 1.4);
  oval(g, '#141414', 4, 0.6, 1.6, 1.4);
  g.restore();
  // The lever's arm and grip; the card wedged in the quadrant's slot.
  // The card first, tucked in a notch behind the arm; then the arm: a flat bar, its latch rod, a wooden grip, the pivot's boss.
  const la = o.lever ?? 0.45;
  if (o.cardIn) blackCard(g, CH.CARD_IN[0], CH.CARD_IN[1], 0.5, 0.6);
  g.save();
  g.translate(CH.LEVER[0], CH.LEVER[1]);
  g.rotate(la);
  const L = CH.LEVER_R;
  ink(g, '#30343e', () => g.roundRect(-1.3, -L + 3, 2.6, L - 1, 0.8), 0.7);
  line(g, 'rgba(180,200,240,.3)', 0.4, [[0.6, -L + 4], [0.6, -1]]);
  line(g, '#0c0d10', 0.6, [[-2, -L + 5], [-2, -3]]);
  ink(g, '#16181d', () => g.rect(-2.6, -L + 4.2, 1.8, 1.4), 0.3);
  ink(g, '#5a3420', () => g.roundRect(-1.9, -L - 1.6, 3.8, 5.6, 1.6), 0.6);
  line(g, 'rgba(255,210,160,.3)', 0.5, [[0.8, -L - 0.6], [0.8, -L + 3]]);
  g.restore();
  oval(g, '#0c0d10', CH.LEVER[0], CH.LEVER[1], 2.4, 2.4);
  oval(g, '#a8843a', CH.LEVER[0], CH.LEVER[1], 1.2, 1.2);
  // The cut ropes, hanging from the pulleys over the drop; frayed ends.
  const ropes = o.ropes ?? [0, 0];
  for (let i = 0; i < 2; i++) {
    // hide: ropes a film draws itself (standoff.js swings on the lower one).
    if (o.hide?.[i]) continue;
    const [px, py] = CH.PULLEY[i];
    const tt = i === 0 ? (o.taut ?? 0) : 0;
    const [ex, ey] = ropeEnd(i, ropes[i], tt);
    const sag = (1 - tt) * (ropes[i] * -30 + 6);
    g.strokeStyle = '#0a0a0c';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(px + 5, py);
    g.quadraticCurveTo(px + 8 + sag, (py + ey) / 2, ex, ey);
    g.stroke();
    g.strokeStyle = 'rgba(160,180,220,.3)';
    g.lineWidth = 0.5;
    g.stroke();
    for (let k = -1; k <= 1; k++) line(g, '#1a1a1e', 0.5, [[ex, ey], [ex + k * 2.2 + Math.sin(now / 300 + k) * 0.6, ey + 4 + Math.abs(k)]]);
  }
}
// The lamps over the light map, untouched: the door's lantern, the lamp post's head, the station's cage lamp swinging on its chain. Each
// with its own light added round it.
export function drawCableLamps(g, now, o = {}) {
  const flick = 0.88 + 0.08 * Math.sin(now / 97) + 0.05 * Math.sin(now / 37);
  const [lx, ly] = CH.LANTERN;
  ink(g, '#14151a', () => g.rect(lx - 5, ly - 14, 10, 14), 0.8);
  g.fillStyle = `rgba(255,214,150,${0.85 * flick})`;
  g.fillRect(lx - 3.6, ly - 12, 7.2, 10);
  line(g, '#14151a', 0.8, [[lx, ly - 12], [lx, ly - 2]]);
  ink(g, '#14151a', () => (g.moveTo(lx - 7, ly - 14), g.lineTo(lx + 7, ly - 14), g.lineTo(lx, ly - 20), g.closePath()), 0.8);
  light(g, '255,190,120', lx, ly - 7, 38, 0.3 * flick);
  // Nov 28: each lamp's light through the falling snow, a soft cone down to the ground.
  cone(g, lx, ly - 2, 84, 18, 0.2 * flick);
  light(g, '255,170,100', lx, -6, 60 + (o.door ?? 0) * 40, (0.06 + (o.door ?? 0) * 0.1) * flick, 12);
  if ((o.door ?? 0) > 0.05) light(g, '255,176,104', (CH.DOOR[0] + CH.DOOR[1]) / 2 + 30, -18, 90, 0.16 * o.door * flick, 40);
  const P = CH.POST;
  const py = -CH.POST_H;
  g.fillStyle = `rgba(255,214,150,${0.82 * flick})`;
  g.fillRect(P - 6, py + 2, 12, 12);
  line(g, '#16181e', 0.8, [[P - 6, py + 2], [P - 6, py + 14], [P + 6, py + 14], [P + 6, py + 2]]);
  line(g, '#16181e', 0.7, [[P, py + 2], [P, py + 14]]);
  light(g, '255,190,120', P, py + 8, 34, 0.28 * flick);
  cone(g, P, py + 13, CH.POST_H - 12, 26, 0.3 * flick);
  // The station's lamp: chain, a cage over a bulb, its light moving with it over the platform and whoever's on it.
  const [bx, by, a] = lampAt(now, o.gust ?? 0);
  line(g, '#0c0d10', 0.8, [CH.LAMP, [bx, by]]);
  g.save();
  g.translate(bx, by);
  g.rotate(-a);
  ink(g, '#1a1c22', () => (g.moveTo(-6, 2), g.lineTo(6, 2), g.lineTo(2, -2), g.lineTo(-2, -2), g.closePath()), 0.7);
  const on = o.lampOn ?? 1;
  oval(g, on > 0.5 ? '#fff0c8' : '#4a4030', 0, 6, 3.4, 4);
  for (const x of [-3.6, 0, 3.6]) line(g, '#1a1c22', 0.6, [[x * 0.6, 2], [x, 9.5]]);
  line(g, '#1a1c22', 0.6, [[-3.6, 9.5], [3.6, 9.5]]);
  g.restore();
  if (on > 0.5) {
    light(g, '255,214,160', bx, by + 6, 26, 0.45 * flick);
    cone(g, bx, by + 9, 128, 30, 0.24 * flick, -a);
    light(g, '255,186,120', bx, by + 40, 110, 0.07 * flick, 90);
    light(g, '255,196,130', bx + Math.sin(a) * 120, -4, 70, 0.07 * flick, 14);
  }
}
// The gorge's mist over everyone: slow banks drifting below the ledge and past the dock, never over the floor; Nov 28: a low ground fog
// creeping along the ledge at boot height and over its face, thin enough to read everyone through.
export function drawCableMist(g, now, l, r) {
  for (let i = 0; i < 14; i++) {
    const s = (i * 0.618034) % 1;
    const span = 1400;
    const x = ((((s * span + now * (0.006 + s * 0.008)) % span) + span) % span) - 400;
    if (x < l - 260 || x > r + 260) continue;
    const y = 70 + ((i * 0.414) % 1) * 180;
    const over = x > CH.EDGE - 40 ? 1 : clamp01((y - 60) / 80);
    glow(g, MIST, x, y, 180 + s * 120, (0.16 + s * 0.1) * over, 30 + s * 30);
  }
  for (let i = 0; i < 9; i++) {
    const s = (i * 0.7548) % 1;
    const span = 1700;
    const x = ((((s * span - now * (0.008 + s * 0.01)) % span) + span) % span) - 1200;
    if (x < l - 200 || x > r + 200) continue;
    glow(g, '206,196,210', x, 4 + s * 18, 110 + s * 90, 0.16 + s * 0.1, 7 + s * 7);
  }
  // A thin bank rolling over the dock's end, under its deck.
  glow(g, '200,150,140', CH.EDGE + 60 + Math.sin(now / 4000) * 30, 40, 140, 0.18, 26);
}
// Dark snow mounds, dead grass, a young spruce or two and an old chain fence along the bottom of the frame, sliding past faster than the
// world (depth), baked once (Nov 28: soft, the camera's focus is on the ledge). cx: the camera's x; a: how much of it shows (none once
// the camera looks down into the gorge).
const FRONT = [-1700, -60, 2800, 260];
let frontC = null;
function frontSprite() {
  if (frontC) return frontC;
  const K = 1.2;
  frontC = canvas(FRONT[2] * K, FRONT[3] * K);
  const g = frontC.getContext('2d');
  g.scale(K, K);
  g.translate(-FRONT[0], -FRONT[1]);
  const base = 106;
  const ridge = (x) => base - 18 - Math.max(0, Math.sin(x / 90)) * 16 - Math.sin(x / 31) * 4;
  // Young spruces behind the mounds' crest, in silhouette.
  for (const [x, h, n] of [[-1260, 74, 11], [-620, 58, 12], [-560, 40, 13], [140, 66, 14], [820, 52, 15]]) spruce(g, x, ridge(x) + 6, h, n, 1);
  g.fillStyle = '#07080c';
  g.beginPath();
  g.moveTo(-1700, 200);
  for (let x = -1700; x <= 1100; x += 10) g.lineTo(x, ridge(x));
  g.lineTo(1100, 200);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(240,170,130,.35)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = -1700; x <= 1100; x += 10) (x === -1700 ? g.moveTo : g.lineTo).call(g, x, ridge(x));
  g.stroke();
  // Dead grass along the crest: tall blades bent by the wind, seed heads, the low sun on a few.
  const r = seeded(6060);
  for (let x = -1700; x < 1100; x += 6 + r() * 16) {
    if (r() < 0.35) continue;
    const y = ridge(x) + 1;
    const blades = 3 + Math.floor(r() * 5);
    for (let k = 0; k < blades; k++) {
      const h = 8 + r() * 22;
      const lean = -4 - r() * 8 + (k - blades / 2) * 1.5;
      const bx = x + (k - blades / 2) * 1.2;
      g.strokeStyle = '#07080c';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(bx, y);
      g.quadraticCurveTo(bx + lean * 0.2, y - h * 0.6, bx + lean, y - h);
      g.stroke();
      if (r() < 0.2) oval(g, '#07080c', bx + lean, y - h - 1.2, 0.9, 2, -0.3);
      if (r() < 0.15) line(g, 'rgba(240,170,130,.3)', 0.5, [[bx + lean * 0.4 + 0.4, y - h * 0.55], [bx + lean + 0.4, y - h]]);
    }
  }
  // The old chain fence on its posts.
  for (let x = -1600; x < 1100; x += 230) {
    line(g, '#07080c', 4, [[x, base], [x + 2, base - 62]]);
    line(g, 'rgba(150,170,210,.3)', 0.8, [[x + 1.8, base - 4], [x + 3.5, base - 62]]);
    oval(g, 'rgba(220,230,245,.5)', x + 2, base - 63, 3, 1.2);
    g.strokeStyle = '#07080c';
    g.lineWidth = 1.4;
    g.setLineDash([2.4, 1.4]);
    g.beginPath();
    g.moveTo(x + 2, base - 54);
    g.quadraticCurveTo(x + 115, base - 30, x + 232, base - 54);
    g.stroke();
    g.setLineDash([]);
  }
  return frontC;
}
export function drawCableFront(g, cx, cy, a = 1) {
  if (a <= 0.01) return;
  const k = 0.4;
  g.save();
  // Nov 22 (Adrian: the fence under the platform read as land below the drop): the near ground ends at the cliff, its end breaking away.
  g.beginPath();
  g.moveTo(-5000, cy - 2000);
  g.lineTo(CH.CLIFF + 30, cy - 2000);
  g.lineTo(CH.CLIFF + 30, cy + 40);
  g.lineTo(CH.CLIFF - 50, cy + 400);
  g.lineTo(-5000, cy + 400);
  g.clip();
  g.globalAlpha = a;
  g.translate(-(cx - 0) * k, -(cy + 40) * k * 0.3);
  g.drawImage(frontSprite(), FRONT[0], FRONT[1], FRONT[2], FRONT[3]);
  g.fillStyle = '#07080c';
  g.fillRect(FRONT[0], FRONT[1] + FRONT[3] - 0.5, FRONT[2], 200);
  g.restore();
}
// A soft shadow on the snow under someone; lift: how far above it they are.
export function footShade(g, x, w = 16, lift = 0) {
  glow(g, '10,14,30', x, 0, w * (1 + lift / 80), 0.5 * Math.max(0, 1 - lift / 90), 3);
}
// The far layer in frame space: zoom of its own and a slow parallax. B: filmKit's frame (K.B), cam the film's camera.
export function drawCableFar(g, B, cam, px, now = performance.now()) {
  const F = cableFar(px);
  const zf = 0.62 + 0.11 * cam.z;
  const p = 0.16;
  g.setTransform(B.a * zf, 0, 0, B.a * zf, B.e + B.a * (DW / 2 - cam.x * p * zf), B.f + B.a * (DH / 2 - cam.y * p * zf));
  g.drawImage(F.c, FB[0], FB[1], FB[2], FB[3]);
  // Nov 28: fog banks drifting along the gorge in front of the far wall and the range's foot, slow, each its own pace.
  for (let i = 0; i < 7; i++) {
    const s = (i * 0.618034) % 1;
    const x = ((s * 2400 + now * (0.004 + s * 0.006)) % 2400) - 1000;
    glow(g, MIST, x, 40 + ((i * 0.414) % 1) * 90, 260 + s * 200, 0.2 + s * 0.12, 22 + s * 18);
  }
}
