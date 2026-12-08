// Area 1's power line (Nov 27, Adrian: posts and wires like Larchfall's along the whole of Area 1, and the reason the floors go after the
// brute). Timber poles down the mountain to the hotel, each on the floor under it (campaign.js `DROP_SNOW.line`); in the middle of the
// snow bridge a steel lattice tower rising out of the clouds, its timber service deck round it a row over the bridge (the arena's top
// floor); the arena dressed for a fight: floodlights on tripods, the generator that feeds them, a cable drum, the card game's leavings, a
// junction box. When Juno goes over he takes the tower's cable with him: the tower goes over (`setTower`), the deck with it, and the line
// drags every pole after it as its floor tips (snow.js `tipOf`). Painted flat like the rest of Area 1: ink outlines, night blues, snow on
// every top. Every shape, colour, spot and number here is mine, unseen.
import { POWDER_BOX, POWDER_FOOT, RADIO_AT, SWING_BEAM, drawNotes, drawSwing, paintPowder } from './powder.js';
import { INK, sprite, stamp } from './heroes.js';
import { DZ, VY, drawTop, onPlane, quad, sOf, sides } from './depth.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function seeded(n) {
  let s = Math.max(1, Math.floor(Math.abs(n)) % 2147483646);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const hash = (x) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
function pts(g, list) {
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.closePath();
}
function ink(g, fill, draw, w = 1.4) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
const ell = (g, c, x, y, a, b, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r, 0, TAU);
  g.fill();
};
function line(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
const softOf = new Map();
const soft = (rgb) =>
  softOf.get(rgb) ??
  softOf.set(rgb, sprite(`wiresoft${rgb}`, [-64, -64, 128, 128], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    f.addColorStop(0, `rgba(${rgb},1)`);
    f.addColorStop(0.45, `rgba(${rgb},.4)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-64, -64, 128, 128);
  })).get(rgb);
export function glow(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.004) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(soft(rgb), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = 1;
}
// Snow lying along a top from x0 to x1 at y, thicker in the middle, a lit crest.
function snowCap(g, x0, x1, y, th = 2.6) {
  g.beginPath();
  g.moveTo(x0 - 1, y + 0.5);
  g.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y - th, (x0 + x1) / 2, y - th * 1.1);
  g.quadraticCurveTo(x0 + (x1 - x0) * 0.8, y - th, x1 + 1, y + 0.5);
  g.closePath();
  g.fillStyle = '#e8eff9';
  g.fill();
  line(g, 'rgba(255,255,255,.9)', 0.8, [[x0 + 1, y - th * 0.5], [(x0 + x1) / 2, y - th * 1.05], [x1 - 1, y - th * 0.5]]);
}
function icicles(g, x0, x1, y, r, n = 4) {
  for (let k = 0; k < n; k++) {
    const x = x0 + (x1 - x0) * ((k + 0.5) / n) + (r() - 0.5) * 3;
    const len = 3 + r() * 8;
    g.fillStyle = 'rgba(205,222,245,.9)';
    pts(g, [[x - 1.2, y], [x + 1.2, y], [x, y + len]]);
    g.fill();
  }
}

// ---------- The poles ----------
// Timber, cracked and dark with the wet, tarred at the foot, bolted crossarm with two glass insulators; some carry a lamp, a junction box,
// a guy wire to a stake, a step bolt ladder, a tin plate. Snow on every top. Height and kind from the x (`hash`), so play and films agree.
export const POLE_Z = 10;
const KINDS = ['arm', 'lamp', 'box', 'guy', 'arm', 'twin'];
// Dec 5, later (/rate): the two poles either side of Juno's stack (campaign.js DROP_SNOW.line, BRUTE_DX + 200 and + 770) stand 240 tall,
// so the span between them clears his shelter's roof instead of sagging through the table, the radio and the swing.
const TALL = new Set([4400, 4970]);
export const poleOf = (x) => ({ h: TALL.has(x) ? 240 : 150 + Math.round(hash(x + 0.3) * 26), kind: KINDS[Math.floor(hash(x + 0.7) * KINDS.length)], lean: (hash(x + 0.9) - 0.5) * 0.05 });
// The two points the wires hang from, relative to the pole's foot.
export const armsOf = (x) => {
  const { h, lean } = poleOf(x);
  return [-16, 16].map((dx) => [dx - h * lean, -h + 6 + dx * lean]);
};
export const POLE_BOX = [-60, -262, 120, 274];
export function paintPole(g, x, y, r) {
  const { h, kind, lean } = poleOf(x);
  g.save();
  g.translate(x, y);
  // Its shadow on the snow (the moon on the left).
  ell(g, 'rgba(40,56,96,.35)', 9, 1, 14, 2.2);
  if (kind === 'guy') {
    // The guy wire down to a stake behind, a striped guard on it.
    line(g, '#1b1d24', 0.9, [[-h * lean * 0.8, -h * 0.82], [-46, 0]]);
    ink(g, '#d9cdb0', () => g.rect(-44, -10, 3, 10), 0.6);
    ell(g, '#e8eff9', -44, 0, 6, 1.6);
  }
  g.rotate(lean);
  // The post: a tapered timber, lit down its left, a crack or two, the tarred foot, step bolts.
  ink(g, '#4a3a2c', () => pts(g, [[-4.2, 2], [-2.8, -h], [2.8, -h], [4.2, 2]]), 1.4);
  g.fillStyle = 'rgba(170,150,120,.35)';
  pts(g, [[-3.6, 0], [-2.4, -h + 2], [-0.8, -h + 2], [-1.4, 0]]);
  g.fill();
  g.fillStyle = '#1e1a16';
  g.fillRect(-4.1, -16, 8.2, 16);
  line(g, 'rgba(10,8,6,.6)', 0.6, [[0.8, -h * 0.7], [1.4, -h * 0.5], [0.6, -h * 0.35]]);
  for (let k = 0; k < 6; k++) line(g, '#8a8f99', 1, [[k % 2 ? 2.8 : -2.8, -36 - k * 14], [k % 2 ? 6 : -6, -36 - k * 14]]);
  // The plate: a tin sign with a bolt on it, no words.
  ink(g, '#c9b98a', () => g.rect(-3.5, -h * 0.55, 7, 9), 0.7);
  pts(g, [[0.6, -h * 0.55 + 1.5], [-1.4, -h * 0.55 + 5], [0.4, -h * 0.55 + 5], [-0.6, -h * 0.55 + 8]]);
  g.strokeStyle = '#2a2420';
  g.lineWidth = 0.7;
  g.stroke();
  // The crossarm, braces, insulators.
  const arm = (yy, w) => {
    ink(g, '#3e3024', () => g.rect(-w, yy - 2.4, w * 2, 4.8), 1.1);
    line(g, '#3e3024', 1.2, [[-w * 0.5, yy + 2], [0, yy + 12]]);
    line(g, '#3e3024', 1.2, [[w * 0.5, yy + 2], [0, yy + 12]]);
    for (const dx of [-16, 16]) {
      ink(g, '#7fa7a0', () => g.roundRect(dx - 1.8, yy - 7.5, 3.6, 5.5, 1), 0.7);
      ell(g, 'rgba(255,255,255,.5)', dx - 0.6, yy - 6, 0.7, 1.6);
    }
    snowCap(g, -w, w, yy - 2.4, 2);
  };
  arm(-h + 13, 20);
  if (kind === 'twin') arm(-h + 30, 15);
  if (kind === 'lamp') {
    // A street lamp on a curved bracket, its hood snowed on; the light is live.
    line(g, '#1b1d24', 1.6, [[2, -h * 0.62], [10, -h * 0.68], [16, -h * 0.66]]);
    ink(g, '#2a2c33', () => {
      g.moveTo(10, -h * 0.66);
      g.quadraticCurveTo(16, -h * 0.71, 22, -h * 0.66);
      g.closePath();
    }, 1);
    ell(g, '#ffe2a8', 16, -h * 0.655, 3, 1.4);
    snowCap(g, 10, 22, -h * 0.69, 1.6);
  }
  if (kind === 'box') {
    // A junction box, its door shut on a padlock, cable down into the snow.
    ink(g, '#56606e', () => g.roundRect(-10, -h * 0.42, 9, 14, 1.4), 1);
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.fillRect(-9, -h * 0.42 + 1, 1.2, 12);
    ell(g, '#c9a25e', -5.5, -h * 0.42 + 8, 1, 1.2);
    line(g, '#15171c', 1.4, [[-5.5, -h * 0.42 + 14], [-6, -2]]);
    snowCap(g, -10, -1, -h * 0.42, 1.6);
  }
  // The snow caught on the top and on the step bolts.
  snowCap(g, -3, 3, -h, 2.2);
  g.restore();
  // A drift banked at the foot.
  g.save();
  g.translate(x, y);
  ink(g, '#e6edf8', () => {
    g.moveTo(-12, 1);
    g.quadraticCurveTo(-6, -6, 0, -5);
    g.quadraticCurveTo(7, -6, 13, 1);
    g.closePath();
  }, 0.8);
  g.restore();
  void r;
}

// ---------- The tower and its deck ----------
// Steel lattice out of the cloud sea in the bridge's middle, legs splaying down into the mist, X bracing in panels, two crossarms with
// strings of insulators, a warning plate, an amber lamp at the peak. Its deck (the arena's top floor) is timber planks on steel brackets
// bolted round it, a row over the bridge, a railing along its back, a transformer and a fuse box on it, icicles off its front.
export const TOWER_BASE = 560;
const TOP = -420;
// Crossarm ends, relative to the base: the wires hang from the lower one's.
export const TOWER_ARMS = [[-50, -350], [50, -350]];
const LEG = (u) => 40 - 30 * u ** 0.8;
export const TOWER_BOX = [-90, TOP - 30, 180, -TOP + 40];
export function paintTower(g) {
  const r = seeded(4242);
  // The four legs (two seen), each a steel angle lit on its left.
  const at = (u) => [LEG(u), TOP * u];
  const legs = [];
  for (let k = 0; k <= 12; k++) legs.push(at(k / 12));
  for (const s of [-1, 1]) {
    line(g, INK, 4.2, legs.map(([w, y]) => [s * w, y]));
    line(g, s < 0 ? '#7d8aa6' : '#3c4660', 2.4, legs.map(([w, y]) => [s * w, y]));
  }
  // The bracing: panels of X, each a thin angle.
  for (let k = 0; k < 11; k++) {
    const [w0, y0] = at(k / 12);
    const [w1, y1] = at((k + 1) / 12);
    line(g, INK, 2, [[-w0, y0], [w1, y1]]);
    line(g, INK, 2, [[w0, y0], [-w1, y1]]);
    line(g, '#5d6a86', 1, [[-w0, y0], [w1, y1]]);
    line(g, '#4a556f', 1, [[w0, y0], [-w1, y1]]);
    line(g, INK, 1.6, [[-w1, y1], [w1, y1]]);
    line(g, '#6c7895', 0.8, [[-w1, y1], [w1, y1]]);
    if (r() < 0.6) icicles(g, -w1 + 2, w1 - 2, y1 + 1, r, 2);
    // Snow caught on each horizontal.
    snowCap(g, -w1, w1, y1 - 0.6, 1.4);
  }
  // The peak.
  ink(g, '#4a556f', () => pts(g, [[-10, TOP + 6], [0, TOP - 22], [10, TOP + 6]]), 1.4);
  // The crossarms, insulator strings hanging off their ends.
  for (const [w, y] of [[66, -390], [50, -350]]) {
    ink(g, '#4a556f', () => g.rect(-w, y - 3, w * 2, 6), 1.4);
    line(g, '#7d8aa6', 1, [[-w + 2, y - 2], [w - 2, y - 2]]);
    line(g, INK, 1.4, [[-w * 0.5, y + 3], [-10, y + 26]]);
    line(g, INK, 1.4, [[w * 0.5, y + 3], [10, y + 26]]);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) ell(g, '#8fb3ad', s * (w - 4), y + 5 + k * 3.2, 3.4, 1.4);
      line(g, 'rgba(255,255,255,.4)', 0.6, [[s * (w - 4) - 2, y + 5], [s * (w - 4) - 2, y + 15]]);
    }
    snowCap(g, -w, w, y - 3, 2.4);
    icicles(g, -w + 6, w - 6, y + 3, r, 6);
  }
  // The warning plate: a lightning bolt on yellow, no words.
  ink(g, '#d9b44a', () => g.rect(-9, -150, 18, 16), 1);
  ink(g, '#1b1d24', () => pts(g, [[2, -147], [-4, -141], [0, -141], [-2, -136], [4, -142], [0, -142]]), 0.4);
  // The lamp at the peak (lit live).
  ink(g, '#3a3220', () => g.rect(-3, TOP - 26, 6, 5), 1);
  // The foot lost in the cloud sea's haze.
  const f = g.createLinearGradient(0, -120, 0, 0);
  f.addColorStop(0, 'rgba(36,46,74,0)');
  f.addColorStop(1, 'rgba(36,46,74,.95)');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = f;
  g.fillRect(-90, -120, 180, 140);
  g.globalCompositeOperation = 'source-over';
}
const towerSprite = () => sprite('wiretower', TOWER_BOX, paintTower);

// The deck's top seen from above (depth.js drawTop): planks across, gaps between them, snow drifted along the back and in the corners,
// trampled down the middle, the tower's square hole with its legs through.
const deckTopSprite = (pl) =>
  sprite(`wiredecktop${pl.x}`, [pl.x - 2, 0, pl.w + 4, 2 * DZ], (g) => {
    const r = seeded(pl.x + 11);
    const x0 = pl.x - 2;
    const x1 = pl.x + pl.w + 2;
    const T = 2 * DZ;
    g.fillStyle = '#5a4634';
    g.beginPath();
    g.roundRect(x0, 0, x1 - x0, T, 3);
    g.fill();
    g.save();
    g.clip();
    for (let x = x0; x < x1; x += 9) {
      const k = r();
      g.fillStyle = k < 0.5 ? `rgba(255,230,200,${(0.04 + k * 0.1).toFixed(3)})` : `rgba(0,0,0,${(0.05 + (k - 0.5) * 0.25).toFixed(3)})`;
      g.fillRect(x, 0, 9, T);
      g.fillStyle = 'rgba(20,12,6,.7)';
      g.fillRect(x + 8.2, 0, 0.8, T);
      // Nail heads where the planks cross the joists.
      g.fillStyle = 'rgba(30,30,36,.8)';
      for (const t of [3, T - 3]) g.fillRect(x + 4, t, 1, 1);
    }
    // Snow along the back under the railing, a thin drift into each end, packed grey-blue down the middle where they walk.
    for (let x = x0; x < x1; x += 20 + r() * 30) ell(g, 'rgba(226,234,246,.75)', x, 1.5 + r() * 2, 14 + r() * 20, 2 + r() * 1.5);
    for (const [cx, d] of [[x0, 1], [x1, -1]]) {
      g.fillStyle = 'rgba(214,226,244,.8)';
      g.beginPath();
      g.moveTo(cx, 0);
      g.quadraticCurveTo(cx + d * 14, T * 0.3, cx + d * 4, T);
      g.lineTo(cx, T);
      g.closePath();
      g.fill();
    }
    for (let x = x0 + 20; x < x1 - 20; x += 24 + r() * 40) ell(g, 'rgba(170,186,214,.35)', x, DZ + (r() - 0.5) * 3, 10 + r() * 14, 2);
    // The tower's four legs coming up through the planks, each in its collar, snow banked round it.
    const cx = (pl.x + pl.x + pl.w) / 2;
    for (const s of [-1, 1]) {
      for (const t of [4, T - 4]) {
        ell(g, 'rgba(20,14,10,.45)', cx + s * 21 + 2, t + 1, 5, 2);
        ell(g, '#2a3042', cx + s * 21, t, 3.4, 2.2);
        ell(g, '#7d8aa6', cx + s * 21 - 1, t - 0.6, 1.6, 0.9);
        ell(g, 'rgba(232,240,250,.7)', cx + s * 21 - s * 3, t + 1.4, 3, 0.9);
      }
    }
    g.fillStyle = '#ffffff';
    g.fillRect(x0, T - 1.2, x1 - x0, 1.2);
    g.restore();
  });
// Its front on the plane z = -DZ: the plank ends, a steel channel under them, brackets back to the tower, icicles, the snow's lip.
const DECK_FACE = 11;
const deckFrontSprite = (pl) =>
  sprite(`wiredeckfront${pl.x}`, [pl.x - 6, pl.y - 4, pl.w + 12, 70], (g) => {
    const r = seeded(pl.x + 29);
    const x0 = pl.x;
    const x1 = pl.x + pl.w;
    const y = pl.y;
    const cx = (x0 + x1) / 2;
    // Brackets down from under it to the tower's legs.
    for (const s of [-1, 1]) {
      const ex = s < 0 ? x0 + 14 : x1 - 14;
      line(g, INK, 4, [[ex, y + DECK_FACE], [cx + s * 22, y + 56]]);
      line(g, '#4a556f', 2, [[ex, y + DECK_FACE], [cx + s * 22, y + 56]]);
    }
    ink(g, '#4f3d2d', () => g.rect(x0, y, x1 - x0, DECK_FACE - 4), 1.2);
    for (let x = x0 + 3; x < x1; x += 9) {
      g.fillStyle = 'rgba(20,12,6,.55)';
      g.fillRect(x, y + 1, 0.8, DECK_FACE - 6);
    }
    ink(g, '#3a4459', () => g.rect(x0 - 2, y + DECK_FACE - 4, x1 - x0 + 4, 5), 1.2);
    g.fillStyle = 'rgba(160,178,214,.45)';
    g.fillRect(x0 - 1, y + DECK_FACE - 3.4, x1 - x0 + 2, 0.9);
    for (let x = x0 + 10; x < x1 - 6; x += 26) {
      g.fillStyle = '#9aa3b4';
      g.fillRect(x, y + DECK_FACE - 2.4, 1.4, 1.4);
    }
    snowCap(g, x0 - 2, x1 + 2, y + 0.5, 2.4);
    for (let x = x0 + 8; x < x1 - 8; x += 7 + r() * 10) {
      if (r() < 0.45) continue;
      const len = 4 + r() * 14;
      g.fillStyle = 'rgba(205,222,245,.88)';
      pts(g, [[x - 1.3, y + DECK_FACE + 1], [x + 1.3, y + DECK_FACE + 1], [x, y + DECK_FACE + 1 + len]]);
      g.fill();
    }
    g.fillStyle = '#ffffff';
    g.fillRect(x0 - 2, y - 0.6, x1 - x0 + 4, 1.2);
  });
// What stands on the deck, at its back: a railing, the transformer (two drums with fins), the fuse box. On the plane DECK_BACK_Z.
const DECK_BACK_Z = 12;
const deckKitSprite = (pl) =>
  sprite(`wiredeckkit${pl.x}`, [pl.x - 4, pl.y - 60, pl.w + 8, 64], (g) => {
    const r = seeded(pl.x + 5);
    const x0 = pl.x + 4;
    const x1 = pl.x + pl.w - 4;
    const y = pl.y;
    const cx = (pl.x + pl.x + pl.w) / 2;
    // The railing: posts and two rails, snow on the top rail.
    for (let x = x0; x <= x1; x += (x1 - x0) / 8) line(g, '#2a2c33', 1.8, [[x, y], [x, y - 22]]);
    for (const yy of [y - 22, y - 12]) {
      line(g, INK, 2.4, [[x0, yy], [x1, yy]]);
      line(g, '#596580', 1.2, [[x0, yy], [x1, yy]]);
    }
    snowCap(g, x0, x1, y - 23, 1.8);
    // The transformer left of the tower: two drums, fins, bushings on top.
    const tx = cx - 70;
    for (const dx of [-11, 11]) {
      ink(g, '#5f6b74', () => g.roundRect(tx + dx - 10, y - 38, 20, 38, 4), 1.4);
      for (let k = 0; k < 5; k++) line(g, 'rgba(0,0,0,.35)', 1, [[tx + dx - 8 + k * 4, y - 34], [tx + dx - 8 + k * 4, y - 4]]);
      g.fillStyle = 'rgba(255,255,255,.18)';
      g.fillRect(tx + dx - 8, y - 36, 2, 32);
      ink(g, '#8fb3ad', () => g.roundRect(tx + dx - 2, y - 46, 4, 8, 1), 0.8);
      snowCap(g, tx + dx - 10, tx + dx + 10, y - 38, 2.2);
    }
    // The fuse box right of it, its door ajar, a lever.
    const fx = cx + 64;
    ink(g, '#56606e', () => g.roundRect(fx - 12, y - 30, 24, 30, 2), 1.4);
    ink(g, '#3e4652', () => pts(g, [[fx + 12, y - 30], [fx + 20, y - 27], [fx + 20, y - 3], [fx + 12, y]]), 1);
    line(g, '#c9a25e', 1.6, [[fx - 4, y - 18], [fx + 2, y - 24]]);
    snowCap(g, fx - 12, fx + 12, y - 30, 2);
    void r;
  });
const DECK_K = 12;
// The deck, from `pl` (its floor): ends, top, front, its kit at the back. vx: the camera's x (depth.js).
function drawDeck(g, vx, pl) {
  const out = [[pl.x, pl.y], [pl.x + pl.w, pl.y], [pl.x + pl.w, pl.y + DECK_K], [pl.x, pl.y + DECK_K]];
  for (const f of sides(vx, out)) quad(g, f.q, f.n[0] < 0 ? '#6b5440' : '#2f241a');
  drawTop(g, vx, deckTopSprite(pl), pl.y, 16);
  onPlane(g, vx, -DZ, () => stamp(g, deckFrontSprite(pl)));
}

// The tower's fall: null standing; ms since it started going over, and which way (dir).
let towerAt = null;
let towerDir = 1;
export const setTower = (ms, dir = towerDir) => {
  towerAt = ms;
  towerDir = dir || 1;
};
export const TOWER_FALL = 2600;
// Where it is: turned a about its base, sunk dy, faded to alpha. Null once it's under the clouds.
export function towerPose(ms = towerAt) {
  if (ms === null) return { a: 0, dy: 0, alpha: 1 };
  if (ms >= TOWER_FALL) return null;
  const u = ms / 1300;
  // A shudder first, then over like a felled tree, then sinking into the clouds.
  const a = towerDir * (ms < 260 ? 0.02 * Math.sin(ms / 18) : Math.min(1.45, 1.45 * ((ms - 260) / 1100) ** 2));
  const dy = ms > 1100 ? 0.0006 * (ms - 1100) ** 2 : 0;
  return { a, dy, alpha: 1 - clamp((ms - 1800) / 800, 0, 1), u };
}
// A point on the tower (relative to its base), where it is now (plane POLE_Z).
export function towerPoint(tx, vx, [px, py], ms = towerAt) {
  const T = towerPose(ms);
  if (!T) return null;
  const s = sOf(POLE_Z);
  const bx = vx * (1 - s) + tx * s;
  const by = VY * (1 - s) + TOWER_BASE * s;
  const c = Math.cos(T.a);
  const n = Math.sin(T.a);
  return [bx + (px * c - py * n) * s, by + T.dy + (px * n + py * c) * s];
}
// The tower and its deck, with the deck's floor `deck` (or null: no deck in this road's list, it's drawn from the tower's spot).
export function drawTower(g, vx, tx, deck) {
  const T = towerPose();
  if (!T) return;
  g.save();
  if (T.alpha < 1) g.globalAlpha = T.alpha;
  const s = sOf(POLE_Z);
  const bx = vx * (1 - s) + tx * s;
  const by = VY * (1 - s) + TOWER_BASE * s;
  g.translate(bx, by + T.dy);
  g.rotate(T.a);
  g.translate(-bx, -by);
  // The deck's railing and kit stand at its back, behind the tower's legs.
  // Its back face first, on a plane further back and in shade, so the camera's perspective shows it a tower of four legs, not a cut-out.
  const a = g.globalAlpha;
  g.globalAlpha = a * 0.5;
  onPlane(g, vx, POLE_Z + 14, () => stamp(g, towerSprite(), tx, TOWER_BASE));
  g.globalAlpha = a;
  if (deck) onPlane(g, vx, DECK_BACK_Z, () => stamp(g, deckKitSprite(deck)));
  onPlane(g, vx, POLE_Z, () => stamp(g, towerSprite(), tx, TOWER_BASE));
  if (deck) drawDeck(g, vx, deck);
  g.restore();
}

// ---------- The arena's things ----------
// Each painted at its foot (x, y) on its floor's top. Sizes for snow.js's props.
export const ARENA_BOX = { ...POWDER_BOX, boulder: [-20, -36, 40, 40], flood: [-40, -100, 80, 104], gen: [-36, -44, 72, 48], drum: [-24, -40, 48, 44], cards: [-34, -16, 68, 20], jbox: [-16, -54, 32, 58], pole: POLE_BOX, sled: [-36, -26, 72, 30], ladder: [-40, -14, 80, 18], lantern: [-12, -50, 24, 54], toolbox: [-18, -20, 36, 24], shed: [-50, -84, 100, 88], cairn: [-22, -44, 44, 48], spool: [-22, -30, 44, 34] };
export const ARENA_FOOT = { ...POWDER_FOOT, boulder: 14, flood: 18, gen: 26, drum: 16, cards: 0, jbox: 6, pole: 6, sled: 26, ladder: 30, lantern: 4, toolbox: 14, shed: 40, cairn: 16, spool: 16 };
export function paintArena(g, p, r) {
  const { x, y } = p;
  const f = p.f ?? 1;
  if (p.k === 'pole') return paintPole(g, x, y, r);
  if (POWDER_BOX[p.k]) return paintPowder(g, p, r);
  if (p.k === 'boulder') return stamp(g, boulderSprite(), x, y);
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  ell(g, 'rgba(40,56,96,.35)', 6, 1, 20, 2.4);
  if (p.k === 'flood') {
    // A floodlight on a tripod, two lamps in a cage aimed in and down, its cable off to the generator.
    for (const dx of [-14, 0, 12]) line(g, INK, 2.2, [[dx, 0], [0, -64]]);
    for (const dx of [-14, 0, 12]) line(g, '#596580', 1, [[dx, 0], [0, -64]]);
    line(g, '#1b1d24', 2, [[0, -64], [0, -76]]);
    // The lamp: one deep square housing on a yoke, its lit face toward the floor, barn doors open over and under it.
    line(g, INK, 2.4, [[-9, -76], [-9, -84]]);
    line(g, INK, 2.4, [[9, -76], [9, -84]]);
    g.save();
    g.translate(0, -84);
    g.rotate(0.4);
    ink(g, '#2a2c33', () => g.roundRect(-12, -11, 18, 22, 2.5), 1.4);
    ink(g, '#fff1d0', () => g.roundRect(4, -9, 5, 18, 1.4), 0.9);
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.fillRect(5, -7, 1.4, 14);
    line(g, '#15171c', 0.6, [[4, -3], [9, -3]]);
    line(g, '#15171c', 0.6, [[4, 3], [9, 3]]);
    ink(g, '#3a3d46', () => pts(g, [[7, -11], [15, -15], [16, -13], [8, -9]]), 0.8);
    ink(g, '#3a3d46', () => pts(g, [[7, 11], [15, 15], [16, 13], [8, 9]]), 0.8);
    for (let k = 0; k < 4; k++) line(g, 'rgba(0,0,0,.35)', 0.7, [[-10, -7 + k * 4.5], [2, -7 + k * 4.5]]);
    snowCap(g, -12, 6, -11, 2);
    g.restore();
    line(g, '#15171c', 1.6, [[0, -64], [-4, -20], [-14, 0], [-34, 0]]);
  } else if (p.k === 'gen') {
    // A generator on skids, its tank on top, the exhaust stack (smoke live), snow on the tank.
    ink(g, '#1e1f25', () => g.rect(-32, -4, 64, 4), 1);
    ink(g, '#4c5a52', () => g.roundRect(-28, -30, 56, 26, 3), 1.4);
    g.fillStyle = 'rgba(0,0,0,.3)';
    for (let k = 0; k < 6; k++) g.fillRect(-22 + k * 5, -26, 2.4, 16);
    g.fillStyle = 'rgba(255,255,255,.18)';
    g.fillRect(-26, -28, 3, 22);
    ink(g, '#6a7a70', () => g.roundRect(-18, -40, 30, 10, 4), 1.2);
    ink(g, '#2a2c33', () => g.rect(16, -44, 5, 14), 1);
    ink(g, '#c9a25e', () => g.arc(-14, -16, 2.4, 0, TAU), 0.6);
    ell(g, '#d24a2a', 8, -16, 1.6, 1.6);
    snowCap(g, -18, 12, -40, 2.2);
    snowCap(g, -28, -18, -30, 1.4);
  } else if (p.k === 'drum') {
    // A cable drum on its edge: two wooden flanges, black cable wound on, a tail running off.
    ink(g, '#6a4a2c', () => g.ellipse(0, -18, 18, 18, 0, 0, TAU), 1.4);
    ell(g, '#15171c', 0, -18, 12, 12);
    for (let k = 0; k < 4; k++) line(g, 'rgba(255,255,255,.12)', 0.7, [[-11, -24 + k * 4], [11, -24 + k * 4]]);
    ink(g, '#8a6a44', () => g.ellipse(0, -18, 4, 4, 0, 0, TAU), 1);
    line(g, '#15171c', 1.6, [[10, -10], [20, -2], [30, 0]]);
    snowCap(g, -12, 12, -36, 2.4);
  } else if (p.k === 'cards') {
    // The card game's leavings: cards face up and down in the snow, a few coins, a bottle on its side.
    for (let k = 0; k < 9; k++) {
      g.save();
      g.translate(-26 + k * 6.5 + (r() - 0.5) * 4, -1.5 - r() * 2);
      g.rotate((r() - 0.5) * 1.6);
      ink(g, r() < 0.5 ? '#f2ece0' : '#7a1d1d', () => g.rect(-2.6, -1.4, 5.2, 2.8), 0.5);
      g.restore();
    }
    for (let k = 0; k < 4; k++) ell(g, '#d9b44a', 10 + k * 3, -1, 1.6, 0.8);
    g.save();
    g.translate(-18, -3);
    g.rotate(-0.15);
    ink(g, '#2a4a2a', () => g.roundRect(-8, -2.6, 13, 5.2, 2), 0.8);
    ink(g, '#2a4a2a', () => g.rect(5, -1.2, 4, 2.4), 0.6);
    g.restore();
  } else if (p.k === 'sled') {
    // A lineman's sled: two bent runners, slats, coils of wire and a tarp lashed on, its tow rope in the snow.
    line(g, INK, 2.6, [[-30, -2], [26, -2], [32, -8]]);
    line(g, '#8a8f99', 1.2, [[-30, -2], [26, -2], [32, -8]]);
    for (const x of [-20, 0, 18]) line(g, '#3e3024', 2, [[x, -2], [x, -8]]);
    ink(g, '#6a4a2c', () => g.rect(-28, -11, 52, 4), 1.1);
    for (const [x, r0] of [[-14, 7], [2, 8]]) {
      ink(g, '#1b1d24', () => g.ellipse(x, -17, r0 + 2, r0 * 0.8 + 1.5, 0, 0, TAU), 1);
      ell(g, '#3a3d46', x, -17, r0 - 1, r0 * 0.6);
      ell(g, '#0c0d10', x, -17, r0 - 4, r0 * 0.6 - 3);
    }
    ink(g, '#4b5a4a', () => pts(g, [[10, -11], [24, -11], [22, -21], [12, -22]]), 1);
    line(g, '#c9b98a', 0.8, [[-28, -14], [24, -14]]);
    line(g, '#c9b98a', 1, [[-30, -4], [-36, 0]]);
    snowCap(g, -16, 22, -24, 2);
  } else if (p.k === 'ladder') {
    // A wooden ladder lying in the snow, half drifted over.
    line(g, INK, 3.2, [[-36, -4], [34, -8]]);
    line(g, INK, 3.2, [[-34, -10], [36, -13]]);
    line(g, '#7a5a3a', 1.8, [[-36, -4], [34, -8]]);
    line(g, '#7a5a3a', 1.8, [[-34, -10], [36, -13]]);
    for (let k = 0; k < 7; k++) line(g, '#5a4230', 1.4, [[-30 + k * 10, -4.4 - k * 0.6], [-29 + k * 10, -10.4 - k * 0.4]]);
    ink(g, '#e6edf8', () => {
      g.moveTo(-8, 1);
      g.quadraticCurveTo(4, -10, 16, -9);
      g.quadraticCurveTo(24, -6, 28, 1);
      g.closePath();
    }, 0.8);
  } else if (p.k === 'lantern') {
    // A storm lantern hung on a stake (lit live).
    line(g, INK, 2.6, [[0, 0], [0, -44]]);
    line(g, '#5a4230', 1.4, [[0, 0], [0, -44]]);
    line(g, INK, 1.6, [[0, -42], [7, -42]]);
    line(g, '#1b1d24', 0.8, [[7, -42], [7, -38]]);
    ink(g, '#2a2c33', () => g.rect(4, -38, 6, 2), 0.7);
    ink(g, '#ffd98a', () => g.roundRect(4.2, -36, 5.6, 8, 1.6), 0.9);
    ink(g, '#2a2c33', () => g.rect(3.6, -28, 6.8, 2), 0.7);
    snowCap(g, -2, 2, -44, 1.4);
    snowCap(g, 3.6, 10.4, -38, 1.2);
  } else if (p.k === 'toolbox') {
    // A steel toolbox, its lid up, a coil and a spanner beside it.
    ink(g, '#7a1d1d', () => g.rect(-12, -10, 22, 10), 1.2);
    ink(g, '#5a1414', () => pts(g, [[-12, -10], [10, -10], [12, -18], [-10, -18]]), 1);
    ink(g, '#8a8f99', () => g.rect(-5, -13, 6, 2), 0.6);
    line(g, '#8a8f99', 1.4, [[12, -1], [17, -4]]);
    ink(g, '#1b1d24', () => g.ellipse(-16, -2, 4, 2, 0, 0, TAU), 0.8);
    snowCap(g, -12, 10, -10, 1.4);
  } else if (p.k === 'shed') {
    // The line crew's shed: a timber box on skids, a snow-loaded lean-to roof, a door on a hasp, a stovepipe, a tin plate with a bolt.
    ink(g, '#1e1f25', () => g.rect(-38, -4, 76, 4), 1);
    ink(g, '#5a4634', () => g.rect(-34, -56, 68, 52), 1.4);
    for (let x = -30; x < 34; x += 8) line(g, 'rgba(20,12,6,.5)', 0.8, [[x, -55], [x, -5]]);
    g.fillStyle = 'rgba(255,230,190,.12)';
    g.fillRect(-33, -55, 6, 50);
    ink(g, '#3e3024', () => g.rect(-6, -44, 18, 40), 1.2);
    ell(g, '#8a8f99', 9, -24, 1.2, 1.2);
    ink(g, '#c9b98a', () => g.rect(-26, -40, 12, 10), 0.8);
    pts(g, [[-19, -39], [-22, -35], [-20, -35], [-21, -31]]);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.7;
    g.stroke();
    ink(g, '#2a2c33', () => g.rect(22, -78, 5, 20), 1);
    ink(g, '#3a3d46', () => pts(g, [[-42, -54], [42, -64], [42, -58], [-42, -48]]), 1.2);
    ink(g, '#eef3fa', () => {
      g.moveTo(-44, -52);
      g.quadraticCurveTo(-20, -66, 0, -64);
      g.quadraticCurveTo(26, -70, 44, -64);
      g.lineTo(44, -60);
      g.lineTo(-44, -48);
      g.closePath();
    }, 1);
    icicles(g, -40, 40, -50, seeded(p.x), 8);
    ink(g, '#e6edf8', () => {
      g.moveTo(-40, 1);
      g.quadraticCurveTo(-20, -10, 0, -4);
      g.quadraticCurveTo(24, -12, 42, 1);
      g.closePath();
    }, 0.8);
  } else if (p.k === 'cairn') {
    // A cairn of slate stones, snow on each ledge, a pole of a marker stuck in its top.
    const stones = [[-14, -6, 9, 6], [4, -6, 11, 6], [-6, -16, 10, 6], [10, -16, 7, 5], [0, -26, 8, 5], [-4, -34, 6, 4]];
    for (const [x, y, w, h] of stones) {
      ink(g, '#3a4459', () => g.ellipse(x, y, w, h, 0, 0, TAU), 1.1);
      ell(g, 'rgba(160,182,224,.3)', x - w * 0.3, y - h * 0.3, w * 0.5, h * 0.4);
      ell(g, '#eef3fa', x - 1, y - h + 1, w * 0.7, 1.4);
    }
    line(g, INK, 2, [[-2, -38], [-1, -50]]);
    line(g, '#c9a25e', 1, [[-2, -38], [-1, -50]]);
  } else if (p.k === 'spool') {
    // A small spool of line on its side, the end of the wire looped round a stake.
    ink(g, '#6a4a2c', () => g.ellipse(-8, -12, 6, 12, 0, 0, TAU), 1.2);
    ink(g, '#1b1d24', () => g.rect(-8, -10, 16, 16), 1);
    for (let k = 0; k < 4; k++) line(g, 'rgba(255,255,255,.14)', 0.6, [[-7, -8 + k * 4], [7, -8 + k * 4]]);
    ink(g, '#8a6a44', () => g.ellipse(8, -12, 6, 12, 0, 0, TAU), 1.2);
    ell(g, '#3e3024', 8, -12, 2, 4);
    line(g, '#15171c', 1, [[8, -4], [16, -1], [18, -10]]);
    snowCap(g, -8, 8, -24, 1.6);
  } else if (p.k === 'jbox') {
    // A junction box on a short post, cables in at the bottom.
    line(g, INK, 3, [[0, 0], [0, -30]]);
    line(g, '#4a3a2c', 1.6, [[0, 0], [0, -30]]);
    ink(g, '#56606e', () => g.roundRect(-9, -50, 18, 22, 2), 1.2);
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.fillRect(-8, -49, 1.4, 20);
    ink(g, '#d9b44a', () => g.rect(-3, -46, 6, 5), 0.5);
    line(g, '#15171c', 1.4, [[-4, -28], [-10, -6], [-16, 0]]);
    line(g, '#15171c', 1.4, [[4, -28], [8, -2]]);
    snowCap(g, -9, 9, -50, 1.8);
  }
  g.restore();
}

// ---------- Live ----------
// Floodlights' lamps and their beams through the falling snow (behind the play plane, faint: art-upgrade), the generator's exhaust, the
// tower's lamp, the poles' street lamps.
export function drawArenaLive(g, vx, props, now, tx) {
  g.globalCompositeOperation = 'lighter';
  for (const p of props) {
    if (p.k === 'flood' && !p.gone) {
      onPlane(g, vx, p.z, () => {
        const f = p.f ?? 1;
        const hx = p.x + f * 4;
        const hy = p.y - 84 + p.dy;
        const flick = 0.92 + 0.08 * Math.sin(now / 53 + p.x);
        glow(g, '255,244,220', hx, hy, 26, 0.5 * flick);
        for (const [w, a] of [[70, 0.03], [40, 0.045], [16, 0.05]]) {
          g.fillStyle = `rgba(255,244,220,${(a * flick).toFixed(3)})`;
          g.beginPath();
          g.moveTo(hx - 6, hy - 4);
          g.lineTo(hx + 6, hy + 4);
          g.lineTo(hx + f * 160 + w, p.y + p.dy);
          g.lineTo(hx + f * 160 - w, p.y + p.dy);
          g.closePath();
          g.fill();
        }
        glow(g, '255,244,220', p.x + f * 150, p.y + p.dy, 90, 0.16 * flick, 12);
      });
    } else if (p.k === 'lantern' && !p.gone) {
      const k = 0.85 + 0.15 * Math.sin(now / 130 + p.x);
      onPlane(g, vx, p.z, () => {
        glow(g, '255,200,120', p.x + 7, p.y - 32 + p.dy, 14, 0.6 * k);
        glow(g, '255,190,110', p.x + 7, p.y + p.dy, 34, 0.18 * k, 6);
      });
    } else if (p.k === 'bench' && !p.gone) {
      // Juno's radio (Dec 5): its dial's glow.
      onPlane(g, vx, p.z, () => glow(g, '255,200,120', p.x + RADIO_AT[0], p.y - 29 + p.dy, 9, 0.45));
    } else if (p.k === 'pole' && poleOf(p.x).kind === 'lamp' && !p.gone) {
      const { h } = poleOf(p.x);
      onPlane(g, vx, p.z, () => glow(g, '255,206,140', p.x + 16, p.y - h * 0.65 + 3 + p.dy, 18, 0.5));
    }
  }
  if (tx !== null && towerPose()) {
    const top = towerPoint(tx, vx, [0, TOP - 24]);
    if (top && Math.floor(now / 900) % 2) glow(g, '255,190,90', top[0], top[1], 14, 0.8);
  }
  g.globalCompositeOperation = 'source-over';
  for (const p of props) {
    if (p.gone) continue;
    // The swing bed rocking under the shelter's roof, the radio's notes (Dec 5, powder.js).
    if (p.k === 'swing') onPlane(g, vx, p.z, () => drawSwing(g, p.x, p.y + SWING_BEAM + p.dy, now));
    if (p.k === 'bench') onPlane(g, vx, p.z, () => drawNotes(g, p.x + RADIO_AT[0], p.y + RADIO_AT[1] + p.dy, now));
    if (p.k !== 'gen') continue;
    onPlane(g, vx, p.z, () => {
      for (let i = 0; i < 4; i++) {
        const a = ((now + i * 520) % 2100) / 2100;
        glow(g, '120,126,140', p.x + 18 + a * 14, p.y - 46 - a * 36 + p.dy, 3 + a * 9, (1 - a) * 0.4);
      }
    });
  }
}

// The wires: each span between two poles' arms (their points `at(i)` in the frame: null for a pole that's gone), sagging; a span whose far
// end is gone hangs from the near end, swinging. pts: [[left arm, right arm] or null] in order along the line.
export function drawWires(g, list, now) {
  const span = (a, b, k) => {
    const sag = 10 + Math.abs(b[0] - a[0]) * 0.05;
    for (const [c, w] of [[INK, 1.6], ['#3a4459', 0.7]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2 + k, b[0], b[1]);
      g.stroke();
    }
  };
  const hang = (a, d, i) => {
    const sw = Math.sin(now / 420 + i) * 10;
    for (const [c, w] of [[INK, 1.6], ['#3a4459', 0.7]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.quadraticCurveTo(a[0] + d * 30, a[1] + 40, a[0] + d * 8 + sw, a[1] + 110);
      g.stroke();
    }
  };
  for (let i = 0; i + 1 < list.length; i++) {
    const A = list[i];
    const B = list[i + 1];
    if (A && B) {
      span(A[1], B[0], 0);
      span(A[0], B[1], 3);
    } else if (A && !B) {
      hang(A[1], 1, i);
      hang(A[0], 1, i + 2);
    } else if (!A && B) {
      hang(B[0], -1, i);
      hang(B[1], -1, i + 3);
    }
  }
}

// ---------- The crossing mast and the boulders (Nov 27) ----------
// Where the line crosses the gap after the last slab it needs a mast tall enough to reach over it: a heavy timber mast twice a pole's
// girth, two crossarms, step bolts, a tin plate. Foot at 0, 0, upright (snow.js turns it). Its arms, relative to its top.
export const MAST_H = 296;
export const MAST_ARMS = [[-24, 12], [24, 12]];
export const mastSprite = () =>
  sprite('wiremast', [-44, -MAST_H - 16, 88, MAST_H + 22], (g) => {
    const h = MAST_H;
    ink(g, '#4a3a2c', () => pts(g, [[-7, 2], [-4.4, -h], [4.4, -h], [7, 2]]), 1.6);
    g.fillStyle = 'rgba(170,150,120,.32)';
    pts(g, [[-6, 0], [-3.8, -h + 2], [-1.4, -h + 2], [-2.4, 0]]);
    g.fill();
    for (let y = -40; y > -h + 30; y -= 60) line(g, 'rgba(10,8,6,.55)', 0.7, [[1.4, y], [2.2, y - 22], [1.2, y - 40]]);
    g.fillStyle = '#1e1a16';
    g.fillRect(-6.8, -18, 13.6, 18);
    for (let k = 0; k < 18; k++) line(g, '#8a8f99', 1.2, [[k % 2 ? 4 : -4, -40 - k * 18], [k % 2 ? 8.5 : -8.5, -40 - k * 18]]);
    ink(g, '#c9b98a', () => g.rect(-5, -h * 0.5, 10, 12), 0.8);
    for (const [yy, w] of [[-h + 14, 30], [-h + 40, 24]]) {
      ink(g, '#3e3024', () => g.rect(-w, yy - 3, w * 2, 6), 1.2);
      line(g, '#3e3024', 1.4, [[-w * 0.5, yy + 3], [0, yy + 16]]);
      line(g, '#3e3024', 1.4, [[w * 0.5, yy + 3], [0, yy + 16]]);
      for (const dx of [-w + 6, w - 6]) {
        ink(g, '#7fa7a0', () => g.roundRect(dx - 2, yy - 10, 4, 7, 1), 0.7);
        ell(g, 'rgba(255,255,255,.5)', dx - 0.6, yy - 8, 0.7, 2);
      }
      snowCap(g, -w, w, yy - 3, 2.2);
    }
    snowCap(g, -4.4, 4.4, -h, 2.6);
    ink(g, '#e6edf8', () => {
      g.moveTo(-16, 1);
      g.quadraticCurveTo(-8, -8, 0, -7);
      g.quadraticCurveTo(9, -8, 17, 1);
      g.closePath();
    }, 0.8);
  });
// A boulder fallen on a cornice from the ridge: round slate, a cap of snow, a lit flank. 16 round, its foot at its spot (it rolls as
// the room's `barrels`). Painted at 0, 0 = its foot.
export const BOULDER_R = 16;
const boulderSprite = () =>
  sprite('wireboulder', [-20, -36, 40, 40], (g) => {
    ink(g, '#3a4459', () => g.ellipse(0, -BOULDER_R, BOULDER_R, BOULDER_R * 0.96, 0, 0, TAU), 1.4);
    ell(g, 'rgba(160,182,224,.32)', -5, -BOULDER_R - 4, 7, 6);
    ell(g, 'rgba(2,4,10,.3)', 5, -BOULDER_R + 6, 8, 5);
    line(g, 'rgba(6,8,16,.6)', 0.8, [[-6, -24], [-1, -18], [-4, -10]]);
    ink(g, '#eef3fa', () => {
      g.moveTo(-12, -24);
      g.quadraticCurveTo(-4, -34, 6, -31);
      g.quadraticCurveTo(12, -28, 12, -24);
      g.quadraticCurveTo(0, -27, -12, -24);
      g.closePath();
    }, 0.9);
  });
// A rolling one (the room's barrel b: x, y its foot, vx), turning as it goes.
export function drawSnowBoulder(g, b, mix) {
  const x = b.x + b.vx * mix;
  g.save();
  g.translate(x, b.y - BOULDER_R);
  g.rotate(x / BOULDER_R);
  g.translate(0, BOULDER_R);
  stamp(g, boulderSprite());
  g.restore();
  // Snow kicked up behind it.
  g.fillStyle = 'rgba(236,242,250,.7)';
  for (let i = 0; i < 4; i++) g.fillRect(x + Math.sign(b.vx || -1) * -(10 + i * 5), b.y - 2 - ((x * 0.37 + i * 3) % 6), 2, 2);
}
