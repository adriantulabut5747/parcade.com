// Area 13's buildings (Nov 29, fourth build): each room's inside (its own back wall, ceiling, things, as its owner left them), its front
// wall (seen from the warehouse floor, windows you can barely see through), and what spills out by its door. Adrian's: the rooms, whose they
// are, their things outside, the beaten four's left as they were, Kalpe's empty with the tea still steaming. Everything drawn is mine, unseen.
// All painted in world coordinates and baked by clockart.js. No words on any door (Adrian: the signed doorways were confusing).
import { seeded, vgrad, hgrad, glow } from './paint.js';
import { TAU, INKD, ell, poly, seg, panel, rivet, contact, wear, bricks, planks, stones, moss, crate, drum, keg, sackPile, pipe, hang, banner, cageLamp, jawTrap, hungTrap, box } from './clockwh.js';

// A room's top (under its roof) and the floor's back edge, where its things stand.
export const TOP = 170;
export const FOOT = 409;

// The lamps in each room, [dx from x0, y, strength]: the light map and the glows.
export const ROOM_LAMPS = {
  cell: [[322, 250, 1], [600, 238, 0.7], [900, 214, 0.6]],
  barracks: [[160, 232, 0.85], [520, 232, 0.6], [880, 232, 0.85], [1250, 232, 0.7]],
  ken: [[230, 236, 1], [760, 236, 0.9]],
  emman: [[200, 236, 0.9], [690, 236, 1]],
  moss: [[180, 300, 0.4], [930, 286, 0.5]],
  rods: [[220, 236, 1], [820, 236, 0.8]],
  kalpe: [[170, 252, 0.8], [450, 340, 1], [740, 252, 0.8]],
  powder: [[180, 262, 0.7], [600, 262, 0.7], [990, 262, 0.7]],
  trophy: [[180, 232, 0.9], [440, 232, 1], [720, 232, 0.8]],
};
// The light's own colour in each, 'r,g,b', for the light map.
export const ROOM_TONE = {
  cell: '178,150,120', barracks: '150,140,124', ken: '178,146,108', emman: '170,148,116', moss: '124,158,132', rods: '130,160,158', kalpe: '170,128,100', powder: '156,132,106', trophy: '172,144,108',
};

// ---------- Shared pieces ----------
// The ceiling: joists running back, a beam along the front, the corners' shade, the floor's back shadow.
function shell(g, x0, x1, kind) {
  const wood = kind === 'wood';
  g.fillStyle = vgrad(g, TOP, TOP + 46, [[0, '#140e09'], [1, wood ? '#33220f' : '#2a241e']]);
  g.fillRect(x0, TOP, x1 - x0, 40);
  for (let x = x0 + 40; x < x1; x += 112) {
    const lean = (x - (x0 + x1) / 2) * 0.05;
    poly(g, INKD, [[x - 13, TOP], [x + 13, TOP], [x + 8 - lean, TOP + 42], [x - 8 - lean, TOP + 42]]);
    poly(g, wood ? '#5a3c20' : '#4a433a', [[x - 11, TOP], [x + 11, TOP], [x + 6.5 - lean, TOP + 40], [x - 6.5 - lean, TOP + 40]]);
    seg(g, 'rgba(255,214,160,.2)', 1.4, [[x - 10, TOP + 1], [x - 6 - lean, TOP + 39]]);
  }
  panel(g, x0, TOP, x1 - x0, 13, wood ? '#6a4626' : '#575046', 1);
  // The two side walls, in depth.
  for (const [x, d] of [[x0, 1], [x1, -1]]) {
    poly(g, 'rgba(10,6,3,.62)', [[x, TOP], [x + d * 26, TOP + 30], [x + d * 26, 300], [x, 318]]);
    seg(g, 'rgba(255,214,160,.14)', 1.4, [[x + d * 26, TOP + 30], [x + d * 26, 300]]);
    g.fillStyle = hgrad(g, x, x + d * 90, [[0, 'rgba(6,4,2,.6)'], [1, 'rgba(6,4,2,0)']]);
    g.fillRect(Math.min(x, x + d * 90), TOP, 90, FOOT - TOP);
  }
  g.fillStyle = vgrad(g, FOOT - 30, FOOT + 2, [[0, 'rgba(8,5,3,0)'], [1, 'rgba(8,5,3,.6)']]);
  g.fillRect(x0, FOOT - 30, x1 - x0, 32);
}
function table(g, x, w, h = 34, tone = '#7a5230') {
  contact(g, x, FOOT, w);
  for (const d of [-1, 1]) panel(g, x + d * (w / 2 - 10) - 4, FOOT - h, 8, h, '#553818', 1);
  panel(g, x - w / 2, FOOT - h - 7, w, 9, tone, 2);
}
function lanternOn(g, x, y) {
  panel(g, x - 6, y - 4, 12, 4, '#57514a', 1);
  box(g, '#ffdc8a', x - 5, y - 18, 10, 14, 4);
  seg(g, INKD, 1.4, [[x, y - 18], [x, y - 4]]);
  panel(g, x - 4, y - 23, 8, 5, '#57514a', 2);
}
const tin = (g, x, y) => {
  ell(g, INKD, x, y, 8, 3.4);
  ell(g, '#a7adb4', x, y - 0.6, 6.6, 2.4);
};
// A window in a room's back wall: night in the warehouse beyond it.
function inWindow(g, x, y, w, h) {
  panel(g, x - 5, y - 5, w + 10, h + 10, '#4a3a28', 2);
  box(g, '#1c2c40', x, y, w, h);
  box(g, 'rgba(255,176,90,.14)', x, y + h * 0.6, w, h * 0.4);
  seg(g, INKD, 3, [[x + w / 2, y], [x + w / 2, y + h]]);
  seg(g, INKD, 3, [[x, y + h / 2], [x + w, y + h / 2]]);
}

// ---------- The insides ----------
export const INSIDE = {
  // William's workshop and his loft: the brick, the struck board, tools, the bench; the stair-high deck the four talk on.
  cell(g, x0, x1) {
    bricks(g, x0, TOP, x1 - x0, FOOT - TOP, 201, ['#1d120d', '#5a3426', '#67402c', '#4f2e22', '#6e4632']);
    shell(g, x0, x1, 'wood');
    const cell = x0 + 560;
    // Loft: under it, shelves and his stores.
    for (const [x, y] of [[x0 + 46, FOOT], [x0 + 96, FOOT]]) crate(g, x, y - 34, 38, 34, x);
    sackPile(g, x0 + 170, FOOT, 4, 3);
    drum(g, x0 + 260, FOOT, 30, 46, '#4a5a68', 4);
    // The deck: joists, boards, posts with braces, the rail.
    const L = x0;
    const R = cell - 216;
    for (const x of [L + 16, L + 168, R - 14]) {
      panel(g, x - 7, 312, 14, FOOT - 312, '#5a3c20', 1);
      seg(g, INKD, 7, [[x, 336], [x - 30, 314]]);
      seg(g, '#6a4626', 4, [[x, 336], [x - 30, 314]]);
    }
    planks(g, L, 308, R - L, 12, 71, ['#8a5c30', '#7a5028'], 12);
    panel(g, L, 319, R - L, 7, '#4a3018', 1);
    for (let x = L + 8; x <= R - 4; x += 42) panel(g, x, 282, 4.5, 26, '#6a4626', 1);
    panel(g, L, 280, R - L, 6, '#8a5c30', 2);
    // Right of the cell's middle: the wall he works at. A pegboard of tools, the bench under it, blueprints.
    const bx = cell + 360;
    panel(g, bx - 92, 222, 184, 106, '#7a5a38', 3);
    for (let i = 0; i < 40; i++) ell(g, 'rgba(20,10,4,.6)', bx - 84 + (i % 10) * 18.6, 232 + ((i / 10) | 0) * 26, 1.4, 1.4);
    for (let i = 0; i < 7; i++) {
      const x = bx - 74 + i * 24;
      seg(g, INKD, 5.4, [[x, 238], [x, 278 + (i % 3) * 12]]);
      seg(g, i % 2 ? '#a7adb4' : '#9a6a3c', 3, [[x, 238], [x, 278 + (i % 3) * 12]]);
      ell(g, INKD, x, 238, 6, 4);
      ell(g, '#8a8f96', x, 237, 4.4, 2.6);
    }
    table(g, bx, 190, 40);
    crate(g, bx - 70, FOOT - 70, 28, 22, 5);
    lanternOn(g, bx + 54, FOOT - 47);
    // The struck board: the four names gone, as pictures crossed in red.
    const sx = cell + 536;
    panel(g, sx - 66, 214, 132, 76, '#3a2a1a', 3);
    for (let i = 0; i < 4; i++) {
      const x = sx - 50 + i * 33;
      panel(g, x - 13, 228, 26, 34, '#d8ccaa', 1, 0.5);
      ell(g, '#4a3a28', x, 240, 7, 7);
      box(g, '#4a3a28', x - 9, 248, 18, 12, 4);
      seg(g, '#b8241c', 3, [[x - 12, 230], [x + 12, 260]]);
      seg(g, '#b8241c', 3, [[x + 12, 230], [x - 12, 260]]);
      rivet(g, x, 226, 2);
    }
    banner(g, cell - 150, 214, 0.9);
    cageLamp(g, x0 + 600, 238);
    cageLamp(g, x0 + 900, 214);
    // His stove under the loft, its pipe up through the deck.
    panel(g, cell - 236, FOOT - 46, 46, 46, '#3a3631', 4);
    box(g, '#ff8a3a', cell - 226, FOOT - 28, 26, 12, 3);
    pipe(g, cell - 220, cell - 206, FOOT - 54, 8);
    // The beam the pulley hangs from.
    panel(g, cell - 90, TOP + 40, 220, 16, '#4a4540', 2);
    for (let x = cell - 82; x < cell + 130; x += 30) rivet(g, x, TOP + 48);
  },

  // Whitewashed brick over a dark wainscot: bunks, lockers, the stove, the mess end.
  barracks(g, x0, x1) {
    bricks(g, x0, TOP, x1 - x0, 170, 301, ['#4c453a', '#9a9078', '#a89e84', '#8c8470', '#b0a68c']);
    planks(g, x0, 328, x1 - x0, FOOT - 328, 303, ['#3e4a38', '#364232', '#465240'], 27);
    panel(g, x0, 322, x1 - x0, 9, '#6a5438', 2);
    shell(g, x0, x1, 'wood');
    const bunk = (x) => {
      contact(g, x, FOOT, 110);
      for (const d of [-50, 46]) panel(g, x + d, FOOT - 132, 6, 132, '#4c5056', 1);
      for (const y of [FOOT - 22, FOOT - 70, FOOT - 118]) {
        panel(g, x - 46, y - 4, 92, 10, '#57514a', 2);
        panel(g, x - 44, y - 15, 88, 12, '#cfc4a4', 5, 0.7);
        panel(g, x - 44, y - 17, 54, 15, '#8a2420', 5);
        panel(g, x + 26, y - 20, 18, 9, '#e8dec2', 4, 0.6);
      }
      for (let y = FOOT - 108; y < FOOT - 14; y += 20) seg(g, '#77726a', 2.4, [[x + 32, y], [x + 46, y]]);
    };
    bunk(x0 + 130);
    bunk(x0 + 560);
    // Lockers between, one left open.
    for (let i = 0; i < 3; i++) {
      const x = x0 + 196 + i * 30;
      contact(g, x + 13, FOOT, 30);
      panel(g, x, FOOT - 112 + (i % 2) * 4, 27, 112 - (i % 2) * 4, i === 1 ? '#242a22' : '#56624a', 2);
      for (let y = FOOT - 98; y < FOOT - 80; y += 5) seg(g, 'rgba(0,0,0,.5)', 1.6, [[x + 6, y], [x + 21, y]]);
      if (i !== 1) rivet(g, x + 21, FOOT - 56, 2.4);
      else {
        panel(g, x + 26, FOOT - 112, 9, 108, '#4a5640', 1);
        box(g, '#8a2420', x + 4, FOOT - 70, 19, 34, 3);
      }
    }
    for (const x of [96, 190, 300, 610]) {
      panel(g, x0 + x - 20, FOOT - 20, 40, 20, '#5a6248', 3);
      box(g, '#c39c46', x0 + x - 4, FOOT - 15, 8, 6, 1);
    }
    // A peg rail: coats with their collars and sleeves, a helmet, a belt, a towel; no two hung alike. Boots under.
    panel(g, x0 + 640, 246, 180, 8, '#5a3c20', 2);
    const coat = (x, y, len, tone) => {
      rivet(g, x, y - 4, 2.6);
      poly(g, INKD, [[x - 5, y - 1], [x + 5, y - 1], [x + 16, y + 10], [x + 13, y + len], [x - 13, y + len], [x - 16, y + 10]]);
      poly(g, tone, [[x - 4, y], [x + 4, y], [x + 14.6, y + 10], [x + 11.6, y + len - 1.4], [x - 11.6, y + len - 1.4], [x - 14.6, y + 10]]);
      for (const d of [-1, 1]) seg(g, INKD, 1.4, [[x + d * 9, y + 14], [x + d * 10, y + len * 0.72]]);
      seg(g, 'rgba(255,230,190,.22)', 1.6, [[x - 13, y + 11], [x - 10, y + len - 6]]);
      poly(g, '#0e0f12', [[x - 5, y], [x, y + 13], [x + 5, y]]);
      box(g, '#8a1c1c', x - 14, y + 20, 7, 4);
    };
    coat(x0 + 664, 256, 76, '#24262c');
    coat(x0 + 714, 256, 58, '#33382e');
    coat(x0 + 788, 256, 70, '#1e2026');
    ell(g, INKD, x0 + 748, 266, 15, 11);
    ell(g, '#4a5048', x0 + 748, 265, 13.4, 9.6);
    ell(g, 'rgba(255,230,190,.3)', x0 + 744, 261, 5, 3);
    for (const [x, h] of [[668, 15], [690, 12], [740, 16], [786, 11]]) {
      poly(g, INKD, [[x0 + x, FOOT], [x0 + x, FOOT - h], [x0 + x + 9, FOOT - h], [x0 + x + 10, FOOT - 6], [x0 + x + 15, FOOT - 5], [x0 + x + 15, FOOT]]);
    }
    // The mess end: a range with its hood, pots, shelves of tins, the long table and benches.
    const mx = x0 + 1170;
    panel(g, mx - 52, FOOT - 54, 104, 54, '#3a3631', 4);
    box(g, '#ff8a3a', mx - 38, FOOT - 30, 30, 14, 3);
    poly(g, '#4c5056', [[mx - 62, 264], [mx + 62, 264], [mx + 30, 226], [mx - 30, 226]]);
    pipe(g, mx - 9, mx + 9, 216, 12);
    for (const d of [-24, 22]) {
      panel(g, mx + d - 17, FOOT - 74, 34, 21, '#8a8f96', 4);
      ell(g, INKD, mx + d, FOOT - 74, 18, 4);
      ell(g, '#5e3a24', mx + d, FOOT - 74, 15, 3);
    }
    for (const y of [262, 296]) {
      panel(g, x0 + 1260, y, 120, 7, '#6a4626', 1);
      for (let i = 0; i < 6; i++) panel(g, x0 + 1266 + i * 19, y - 18, 13, 18, ['#8a5a32', '#6a7a5a', '#a7adb4'][i % 3], 3);
    }
    table(g, x0 + 745, 180, 30);
    for (let i = 0; i < 5; i++) tin(g, x0 + 676 + i * 34, FOOT - 39);
    inWindow(g, x0 + 380, 228, 74, 54);
    inWindow(g, x0 + 960, 224, 74, 54);
    banner(g, x0 + 480, 200, 0.9);
    // A rack of drying socks over the stove's warmth.
    seg(g, '#c9a466', 1.4, [[x0 + 1060, 232], [x0 + 1140, 240]]);
    for (let i = 0; i < 4; i++) box(g, '#7a7a6a', x0 + 1070 + i * 18, 236 + i, 9, 18, 3);
  },

  // Ken's net-mending room: timber, nets hung, the snare bench, rope coils, antlers, his hat's peg empty.
  ken(g, x0, x1) {
    planks(g, x0, TOP, x1 - x0, FOOT - TOP, 401, ['#5a3c20', '#664628', '#4e3319', '#6e4c2a'], 26);
    shell(g, x0, x1, 'wood');
    const net = (x, y, w, h) => {
      g.save();
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + w / 2, y + 14, x + w, y);
      g.quadraticCurveTo(x + w * 0.86, y + h * 0.6, x + w * 0.7, y + h);
      g.quadraticCurveTo(x + w / 2, y + h * 0.8, x + w * 0.24, y + h * 0.96);
      g.quadraticCurveTo(x + w * 0.1, y + h * 0.5, x, y);
      g.clip();
      box(g, 'rgba(20,12,6,.35)', x, y, w, h + 10);
      for (let k = -h; k < w + h; k += 13) {
        seg(g, '#c9a466', 1.1, [[x + k, y - 4], [x + k + h * 0.8, y + h + 4]]);
        seg(g, '#b8935a', 1.1, [[x + k, y - 4], [x + k - h * 0.8, y + h + 4]]);
      }
      g.restore();
      seg(g, '#e2c88a', 2.4, [[x - 4, y - 3], [x + w / 2, y + 9], [x + w + 4, y - 3]]);
      for (let i = 0; i < 6; i++) ell(g, '#6a6e74', x + 14 + (i * (w - 28)) / 5, y + h - 4 - (i % 2) * 8, 3.4, 4.4);
      for (const px of [x - 4, x + w + 4]) rivet(g, px, y - 3, 3.4);
    };
    net(x0 + 60, 214, 190, 130);
    net(x0 + 700, 222, 220, 104);
    // The bench with a half-tied snare, knife, twine; the stool pushed back.
    table(g, x0 + 400, 150, 38);
    g.strokeStyle = '#e2c88a';
    g.lineWidth = 2;
    for (const [dx, rr] of [[-38, 13], [-30, 9]]) {
      g.beginPath();
      g.ellipse(x0 + 400 + dx, FOOT - 49, rr, 4, 0, 0, TAU);
      g.stroke();
    }
    seg(g, '#a7adb4', 3, [[x0 + 410, FOOT - 47], [x0 + 434, FOOT - 49]]);
    seg(g, '#6a4626', 4, [[x0 + 432, FOOT - 49], [x0 + 446, FOOT - 50]]);
    lanternOn(g, x0 + 466, FOOT - 45);
    panel(g, x0 + 314, FOOT - 22, 30, 7, '#6a4626', 2);
    for (const d of [3, 23]) panel(g, x0 + 314 + d, FOOT - 15, 4, 15, '#4a3018', 1);
    // Coils on pegs, antlers, the empty hat peg and his feather in a jar.
    for (const [x, y] of [[300, 262], [336, 270], [520, 256]]) {
      rivet(g, x0 + x, y - 22, 3.4);
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = k % 2 ? '#c9a466' : '#8a6a3c';
        g.lineWidth = 2.6;
        g.beginPath();
        g.ellipse(x0 + x + k - 2, y, 15 - k, 21 - k, 0, 0, TAU);
        g.stroke();
      }
    }
    const ax = x0 + 676;
    panel(g, ax - 16, 240, 32, 20, '#4a3018', 6);
    for (const d of [-1, 1]) {
      seg(g, '#e2d2aa', 4.4, [[ax + d * 6, 244], [ax + d * 28, 230], [ax + d * 34, 206]]);
      seg(g, '#e2d2aa', 3, [[ax + d * 24, 233], [ax + d * 46, 228]]);
    }
    rivet(g, x0 + 590, 262, 4);
    panel(g, x0 + 638, FOOT - 70, 24, 6, '#6a4626', 1);
    panel(g, x0 + 644, FOOT - 92, 12, 22, '#8aa4a8', 3, 0.5);
    seg(g, '#b8402a', 3, [[x0 + 650, FOOT - 90], [x0 + 660, FOOT - 112]]);
    // Floats in a basket, a half barrel of twine.
    drum(g, x0 + 880, FOOT, 44, 34, '#6a4626', 5);
    for (let i = 0; i < 6; i++) ell(g, ['#b8402a', '#e2c88a', '#5a7a6a'][i % 3], x0 + 866 + (i % 3) * 14, FOOT - 40 - ((i / 3) | 0) * 7, 7, 7);
    banner(g, x0 + 300, 186, 0.75, true);
  },

  // Emman's hunting workshop: dark boards, pelts on frames, his traps on the wall, the whetstone, the axe's empty rack, wood.
  emman(g, x0, x1) {
    planks(g, x0, TOP, x1 - x0, FOOT - TOP, 501, ['#3a3020', '#443826', '#30281a', '#4c3e28'], 30);
    shell(g, x0, x1, 'wood');
    const pelt = (x, y, w, h, tone, seed) => {
      const r = seeded(seed);
      for (const [a, b] of [[[x - w / 2, y], [x + w / 2, y]], [[x - w / 2, y + h], [x + w / 2, y + h]], [[x - w / 2, y], [x - w / 2, y + h]], [[x + w / 2, y], [x + w / 2, y + h]]]) {
        seg(g, INKD, 6, [a, b]);
        seg(g, '#7a5a34', 3.4, [a, b]);
      }
      const pts = [[-0.3, 0.1], [-0.42, 0.04], [-0.36, 0.26], [-0.26, 0.5], [-0.38, 0.84], [-0.24, 0.9], [-0.08, 0.72], [0, 0.94], [0.1, 0.72], [0.24, 0.9], [0.38, 0.84], [0.26, 0.5], [0.36, 0.26], [0.42, 0.04], [0.3, 0.1], [0, 0.04]];
      poly(g, INKD, pts.map(([u, v]) => [x + u * w * 1.04, y + v * h]));
      poly(g, tone, pts.map(([u, v]) => [x + u * w, y + v * h + 1]));
      for (let i = 0; i < 60; i++) {
        const px = x + (r() - 0.5) * w * 0.5;
        const py = y + 0.15 * h + r() * h * 0.6;
        seg(g, r() < 0.5 ? 'rgba(255,224,180,.22)' : 'rgba(0,0,0,.3)', 1, [[px, py], [px + (r() - 0.5) * 3, py + 4]]);
      }
      for (const [u, v] of [[-0.42, 0.04], [0.42, 0.04], [-0.38, 0.84], [0.38, 0.84]]) seg(g, '#c9a466', 1.2, [[x + u * w, y + v * h], [x + Math.sign(u) * (w / 2), y + (v < 0.5 ? 0 : h)]]);
    };
    pelt(x0 + 120, 212, 110, 128, '#8a5a32', 3);
    pelt(x0 + 262, 222, 92, 106, '#6a6a5e', 9);
    // Traps on their board.
    panel(g, x0 + 356, 214, 168, 118, '#6a5434', 4);
    for (const [dx, d] of [[390, 34], [440, 58], [492, 28]]) {
      rivet(g, x0 + dx, 224, 3.4);
      hungTrap(g, x0 + dx, 222, d, 1.5);
    }
    // The axe rack: two pegs and the pale shape where it hung.
    const ax = x0 + 640;
    panel(g, ax - 56, 236, 112, 66, '#56422a', 4);
    for (const d of [-30, 30]) {
      panel(g, ax + d - 5, 256, 10, 22, '#3a2a18', 2);
      seg(g, INKD, 8, [[ax + d, 266], [ax + d, 282], [ax + d + 9, 280]]);
      seg(g, '#a7adb4', 4, [[ax + d, 266], [ax + d, 282], [ax + d + 9, 280]]);
    }
    // The axe's leather mask, left on its peg.
    seg(g, '#3a2414', 2.4, [[ax + 34, 280], [ax + 40, 298]]);
    poly(g, INKD, [[ax + 24, 296], [ax + 54, 292], [ax + 58, 316], [ax + 42, 328], [ax + 26, 316]]);
    poly(g, '#7a4a28', [[ax + 26, 298], [ax + 52, 294], [ax + 55, 315], [ax + 42, 325], [ax + 28, 315]]);
    // The whetstone on its trestle, a can of water.
    const wx = x0 + 750;
    contact(g, wx, FOOT, 80);
    for (const d of [-1, 1]) seg(g, '#5a3c20', 7, [[wx + d * 32, FOOT], [wx + d * 8, FOOT - 36]]);
    ell(g, INKD, wx, FOOT - 42, 26, 26);
    ell(g, '#8a8478', wx, FOOT - 42, 24, 24);
    ell(g, 'rgba(255,240,210,.18)', wx - 7, FOOT - 49, 12, 10);
    rivet(g, wx, FOOT - 42, 5);
    seg(g, '#a7adb4', 3.4, [[wx, FOOT - 42], [wx + 30, FOOT - 30], [wx + 30, FOOT - 22]]);
    table(g, x0 + 320, 130, 36);
    jawTrap(g, x0 + 300, FOOT - 43, false, 1.3);
    lanternOn(g, x0 + 366, FOOT - 43);
    // Split wood stacked to the eaves at the far end.
    const r = seeded(31);
    for (let row = 0; row < 4; row++) {
      for (let x = x0 + 818 + row * 13 + (row % 2) * 6; x < x1 - 22 - row * 6; x += 19) {
        if (x > x0 + 838 && x < x0 + 846) continue;
        const rr = 9 + r() * 2;
        const y = FOOT - 9 - row * 16;
        ell(g, INKD, x, y, rr + 1, rr + 1);
        ell(g, '#5a3c20', x, y, rr, rr);
        ell(g, '#b8915a', x, y, rr - 2.4, rr - 2.4);
        seg(g, 'rgba(90,56,24,.7)', 1, [[x, y], [x + (r() - 0.5) * 10, y - rr + 3]]);
      }
    }
    banner(g, x0 + 560, 186, 0.75, true);
  },

  // Bourbon's stone garden: dressed stone gone green, a skylight's shaft, the huge stone seat, ferns, a pool.
  moss(g, x0, x1) {
    stones(g, x0, TOP, x1 - x0, FOOT - TOP, 601, ['#46503e', '#505a46', '#3c4636', '#5a624c', '#4a5444']);
    shell(g, x0, x1, 'stone');
    for (const x of [80, 380, 760, 1000]) moss(g, x0 + x - 60, TOP + 12, 120, x, 1.4);
    const wr = seeded(606);
    for (let i = 0; i < 14; i++) moss(g, x0 + 30 + wr() * 1020, TOP + 60 + wr() * 150, 26 + wr() * 50, i * 7, 0.5 + wr() * 0.5);
    for (let i = 0; i < 9; i++) {
      const x = x0 + 50 + wr() * 980;
      const y = TOP + 56 + wr() * 130;
      const w = 22 + wr() * 26;
      ell(g, 'rgba(0,0,0,.4)', x + 4, y + 13, w / 2, 7);
      panel(g, x - w / 2, y, w, 13 + wr() * 7, '#5e6a52', 5);
    }
    for (let i = 0; i < 7; i++) {
      let x = x0 + 60 + wr() * 960;
      let y = TOP + 50 + wr() * 90;
      for (let k = 0; k < 4; k++) {
        const nx = x + (wr() - 0.5) * 22;
        const ny = y + 10 + wr() * 18;
        seg(g, 'rgba(6,10,6,.7)', 2.4 - k * 0.4, [[x, y], [nx, ny]]);
        x = nx;
        y = ny;
      }
    }
    // The skylight.
    const sx = x0 + 500;
    panel(g, sx - 70, TOP, 140, 34, '#5a624c', 2);
    box(g, '#9ac0dc', sx - 60, TOP + 6, 120, 22);
    for (const dx of [-20, 20]) seg(g, INKD, 4, [[sx + dx, TOP + 6], [sx + dx, TOP + 28]]);
    // The seat: one piece of a mountain.
    const cx = x0 + 800;
    contact(g, cx, FOOT, 210);
    poly(g, INKD, [[cx - 84, FOOT + 1], [cx - 92, FOOT - 62], [cx - 66, FOOT - 74], [cx - 60, FOOT - 158], [cx - 20, FOOT - 186], [cx + 46, FOOT - 172], [cx + 66, FOOT - 76], [cx + 94, FOOT - 66], [cx + 86, FOOT + 1]]);
    poly(g, '#68705a', [[cx - 82, FOOT], [cx - 90, FOOT - 60], [cx - 64, FOOT - 72], [cx - 58, FOOT - 156], [cx - 19, FOOT - 183], [cx + 44, FOOT - 170], [cx + 64, FOOT - 74], [cx + 92, FOOT - 64], [cx + 84, FOOT]]);
    poly(g, '#3e4636', [[cx - 60, FOOT - 62], [cx + 62, FOOT - 64], [cx + 56, FOOT - 30], [cx - 56, FOOT - 28]]);
    poly(g, '#848c70', [[cx - 58, FOOT - 154], [cx - 19, FOOT - 182], [cx + 44, FOOT - 168], [cx + 30, FOOT - 152], [cx - 30, FOOT - 158]]);
    seg(g, 'rgba(0,0,0,.4)', 2.4, [[cx - 24, FOOT - 160], [cx - 10, FOOT - 112], [cx - 22, FOOT - 84]]);
    // Its planes: the lit left, the shaded right, the arms, the seat's hollow, chisel marks.
    poly(g, 'rgba(220,232,190,.16)', [[cx - 82, FOOT], [cx - 90, FOOT - 60], [cx - 64, FOOT - 72], [cx - 58, FOOT - 156], [cx - 40, FOOT - 166], [cx - 44, FOOT - 74], [cx - 62, FOOT - 56], [cx - 58, FOOT]]);
    poly(g, 'rgba(0,0,0,.34)', [[cx + 22, FOOT - 166], [cx + 44, FOOT - 170], [cx + 64, FOOT - 74], [cx + 92, FOOT - 64], [cx + 84, FOOT], [cx + 50, FOOT], [cx + 44, FOOT - 70]]);
    for (const d of [-1, 1]) {
      panel(g, cx + d * 66 - 19, FOOT - 82, 38, 18, d < 0 ? '#7e866a' : '#5a624e', 7);
      seg(g, 'rgba(0,0,0,.4)', 2, [[cx + d * 56, FOOT - 60], [cx + d * 60, FOOT - 8]]);
    }
    const cr = seeded(613);
    for (let i = 0; i < 46; i++) {
      const px = cx - 54 + cr() * 108;
      const py = FOOT - 150 + cr() * 140;
      seg(g, cr() < 0.5 ? 'rgba(14,20,10,.45)' : 'rgba(226,236,196,.2)', 1.4, [[px, py], [px + 3 + cr() * 6, py + (cr() - 0.5) * 5]]);
    }
    moss(g, cx - 66, FOOT - 160, 80, 7);
    moss(g, cx - 94, FOOT - 66, 70, 8, 0.8);
    // The pool at the skylight's foot, ferns round it.
    ell(g, INKD, sx, FOOT - 6, 96, 12);
    ell(g, '#2e5a5a', sx, FOOT - 7, 92, 10);
    ell(g, 'rgba(190,230,240,.3)', sx - 18, FOOT - 9, 36, 3);
    const fern = (x, h, seed) => {
      const r = seeded(seed);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.28 + (r() - 0.5) * 0.2;
        const len = h * (0.6 + r() * 0.5);
        const ex = x + Math.cos(a) * len;
        const ey = FOOT - 2 + Math.sin(a) * len + Math.abs(i - 4) * 4;
        g.strokeStyle = ['#3c6a2e', '#55883a', '#6e9e48'][(r() * 3) | 0];
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, FOOT - 2);
        g.quadraticCurveTo((x + ex) / 2, ey - 16, ex, ey);
        g.stroke();
      }
    };
    for (const [x, h] of [[380, 46], [612, 58], [670, 36], [950, 52], [80, 40]]) fern(x0 + x, h, x);
    // Carved stones and a bench of his tools.
    for (const [x, h] of [[128, 64], [166, 46]]) {
      contact(g, x0 + x, FOOT, 34);
      panel(g, x0 + x - 15, FOOT - h, 30, h, '#68705a', 9);
      g.strokeStyle = 'rgba(20,26,16,.7)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x0 + x, FOOT - h + 18, 8, 0.6, 5.4);
      g.stroke();
    }
    crate(g, x0 + 948, FOOT - 30, 44, 30, 8, '#5a4a2e');
    banner(g, x0 + 880, 190, 0.75, true);
  },

  // Rods' tackle room: tarred boards, rods racked, fish drying, the yellow oilskin on its hook, a boat on trestles, nets.
  rods(g, x0, x1) {
    planks(g, x0, TOP, x1 - x0, FOOT - TOP, 701, ['#2a3434', '#324040', '#243030', '#384644'], 24);
    shell(g, x0, x1, 'wood');
    // The rack of rods.
    for (let i = 0; i < 7; i++) {
      const x = x0 + 80 + i * 22;
      seg(g, INKD, 5, [[x, FOOT - 6], [x + 8, 204 + (i % 3) * 14]]);
      seg(g, i % 2 ? '#a8773a' : '#c9a466', 2.6, [[x, FOOT - 6], [x + 8, 204 + (i % 3) * 14]]);
      ell(g, INKD, x + 3, FOOT - 46, 7, 7);
      ell(g, '#a7adb4', x + 3, FOOT - 46, 4.4, 4.4);
    }
    panel(g, x0 + 70, 268, 170, 9, '#5a3c20', 2);
    panel(g, x0 + 70, FOOT - 16, 170, 16, '#5a3c20', 2);
    // Fish drying on a line.
    seg(g, '#c9a466', 1.6, [[x0 + 270, 228], [x0 + 365, 244], [x0 + 470, 230]]);
    for (let i = 0; i < 6; i++) {
      const x = x0 + 292 + i * 32;
      const y = 236 + Math.sin((i / 5) * Math.PI) * 8;
      ell(g, INKD, x, y + 18, 7.4, 17);
      ell(g, '#9aaab0', x, y + 18, 6, 15.6);
      ell(g, 'rgba(255,250,230,.4)', x - 2, y + 14, 2, 9);
      poly(g, '#77888e', [[x, y + 33], [x - 7, y + 43], [x + 7, y + 43]]);
      ell(g, INKD, x, y + 7, 1.4, 1.4);
    }
    // The oilskin and sou'wester.
    const ox = x0 + 942;
    rivet(g, ox, 244, 4);
    poly(g, INKD, [[ox - 23, 254], [ox + 23, 254], [ox + 30, 356], [ox - 30, 356]]);
    poly(g, '#d8a82a', [[ox - 21, 256], [ox + 21, 256], [ox + 28, 354], [ox - 28, 354]]);
    seg(g, 'rgba(90,60,8,.6)', 2, [[ox, 262], [ox + 2, 352]]);
    seg(g, 'rgba(255,240,180,.4)', 4, [[ox - 15, 264], [ox - 20, 340]]);
    for (const y of [282, 304, 326]) rivet(g, ox + 7, y, 2.4);
    ell(g, INKD, ox, 249, 24, 9);
    ell(g, '#c89a22', ox, 247, 22, 7.4);
    ell(g, '#e8bc3a', ox, 242, 13, 8);
    // The boat on trestles, oars across.
    const bx = x0 + 786;
    contact(g, bx, FOOT, 200);
    for (const d of [-56, 56]) {
      panel(g, bx + d - 15, FOOT - 24, 30, 7, '#5a3c20', 1);
      for (const s of [-1, 1]) seg(g, '#4a3018', 5, [[bx + d + s * 8, FOOT - 20], [bx + d + s * 18, FOOT]]);
    }
    poly(g, INKD, [[bx - 108, FOOT - 66], [bx + 106, FOOT - 62], [bx + 74, FOOT - 23], [bx - 76, FOOT - 23]]);
    poly(g, '#7a4a2c', [[bx - 105, FOOT - 64], [bx + 102, FOOT - 60], [bx + 72, FOOT - 25], [bx - 74, FOOT - 25]]);
    for (const dy of [-52, -39]) seg(g, 'rgba(20,8,2,.55)', 1.6, [[bx - 92, FOOT + dy], [bx + 88, FOOT + dy + 2]]);
    panel(g, bx - 108, FOOT - 70, 214, 8, '#a8773a', 3);
    for (const d of [0, 14]) {
      seg(g, INKD, 6, [[bx - 90 + d, FOOT - 74 - d], [bx + 80 + d, FOOT - 84 - d]]);
      seg(g, '#c9a466', 3.4, [[bx - 90 + d, FOOT - 74 - d], [bx + 80 + d, FOOT - 84 - d]]);
      ell(g, '#c9a466', bx + 86 + d, FOOT - 84 - d, 13, 4.4, -0.06);
    }
    inWindow(g, x0 + 520, 220, 70, 52);
    lanternOn(g, x0 + 250, FOOT - 20);
    banner(g, x0 + 676, 190, 0.75, true);
  },

  // Kalpe's tea room: dark lacquer, paper screens lit from behind, the low table, the blades on their stand, masks. Nobody.
  kalpe(g, x0, x1) {
    planks(g, x0, TOP, x1 - x0, FOOT - TOP, 801, ['#1e1210', '#261714', '#1a0f0e', '#2c1a16'], 34);
    shell(g, x0, x1, 'wood');
    const screen = (x, w) => {
      panel(g, x - 5, 216, w + 10, FOOT - 216, '#3a1c14', 2);
      g.fillStyle = vgrad(g, 220, FOOT, [[0, '#d8c090'], [0.6, '#f0dcae'], [1, '#b89a6a']]);
      g.fillRect(x, 221, w, FOOT - 227);
      for (let px = x + w / 3; px < x + w - 4; px += w / 3) seg(g, '#3a1c14', 3, [[px, 221], [px, FOOT - 6]]);
      for (let y = 256; y < FOOT - 10; y += 36) seg(g, '#3a1c14', 2.4, [[x, y], [x + w, y]]);
    };
    screen(x0 + 70, 150);
    screen(x0 + 672, 150);
    // A painted mountain and moon between them.
    panel(g, x0 + 380, 220, 140, 116, '#d8c8a0', 2, 0.4);
    poly(g, '#3a4a5a', [[x0 + 386, 322], [x0 + 430, 260], [x0 + 452, 288], [x0 + 480, 248], [x0 + 514, 322]]);
    poly(g, '#e8e4d4', [[x0 + 466, 268], [x0 + 480, 248], [x0 + 494, 276], [x0 + 482, 268]]);
    ell(g, '#c8402a', x0 + 408, 244, 11, 11);
    panel(g, x0 + 372, 214, 156, 9, '#5a2a1a', 3);
    // The low table, the pot, two cups, the cushions; one pushed back.
    const tx = x0 + 450;
    for (const [dx, w] of [[-92, 54], [104, 54]]) {
      ell(g, INKD, tx + dx, FOOT - 7, w / 2 + 1, 10);
      ell(g, '#8a2420', tx + dx, FOOT - 9, w / 2, 8.4);
      ell(g, 'rgba(255,214,160,.2)', tx + dx - 8, FOOT - 12, 12, 3.4);
    }
    contact(g, tx, FOOT, 130);
    for (const d of [-50, 44]) panel(g, tx + d, FOOT - 20, 7, 20, '#3a1c14', 1);
    panel(g, tx - 62, FOOT - 28, 124, 9, '#5a2a1a', 3);
    ell(g, INKD, tx - 8, FOOT - 39, 15, 12);
    ell(g, '#3e5a52', tx - 8, FOOT - 39, 13.4, 10.4);
    ell(g, 'rgba(220,250,230,.35)', tx - 13, FOOT - 43, 5, 3);
    seg(g, '#3e5a52', 4, [[tx + 3, FOOT - 40], [tx + 18, FOOT - 47]]);
    seg(g, INKD, 2.4, [[tx - 18, FOOT - 47], [tx - 8, FOOT - 56], [tx + 2, FOOT - 47]]);
    for (const d of [26, -40]) {
      panel(g, tx + d - 6, FOOT - 38, 12, 10, '#cfc4a4', 3, 0.6);
      ell(g, '#6a8a3a', tx + d, FOOT - 38, 4.6, 1.6);
    }
    // The sword stand: two blades, one place empty.
    const sx = x0 + 280;
    panel(g, sx - 44, FOOT - 16, 88, 16, '#3a1c14', 3);
    for (const d of [-34, 30]) panel(g, sx + d, FOOT - 68, 6, 54, '#3a1c14', 1);
    for (const y of [FOOT - 56, FOOT - 36]) {
      seg(g, INKD, 7, [[sx - 52, y + 2], [sx + 44, y - 3], [sx + 56, y - 9]]);
      seg(g, '#c8d0d8', 3, [[sx - 18, y], [sx + 44, y - 3], [sx + 55, y - 8]]);
      seg(g, '#1a1a1e', 5, [[sx - 50, y + 2], [sx - 20, y]]);
      ell(g, '#c39c46', sx - 18, y, 2.4, 5);
    }
    // Masks.
    for (const [i, tone] of [[0, '#e8e2d2'], [1, '#b8241c'], [2, '#2a2a30']]) {
      const x = x0 + 590 + i * 30;
      const y = 248 + (i % 2) * 18;
      ell(g, INKD, x, y, 13, 16);
      ell(g, tone, x, y, 11.6, 14.6);
      for (const d of [-4.5, 4.5]) ell(g, INKD, x + d, y - 3, 3, 1.6, d * 0.06);
      seg(g, INKD, 1.4, [[x - 4, y + 7], [x + 4, y + 7]]);
    }
    banner(g, x0 + 280, 188, 0.75);
  },

  // The powder store: a brick vault, kegs racked to the spring, sand buckets, caged lamps.
  powder(g, x0, x1) {
    bricks(g, x0, TOP, x1 - x0, FOOT - TOP, 901, ['#160e0a', '#46281c', '#512f20', '#3c2218', '#5a3826']);
    for (let x = x0; x < x1; x += 270) {
      g.strokeStyle = INKD;
      g.lineWidth = 24;
      g.beginPath();
      g.ellipse(x + 135, 300, 135, 92, 0, Math.PI, TAU);
      g.stroke();
      g.strokeStyle = '#7a6a56';
      g.lineWidth = 17;
      g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.45)';
      g.lineWidth = 2;
      for (let a = Math.PI + 0.18; a < TAU; a += 0.2) seg(g, 'rgba(10,6,4,.6)', 2, [[x + 135 + Math.cos(a) * 126, 300 + Math.sin(a) * 83], [x + 135 + Math.cos(a) * 144, 300 + Math.sin(a) * 101]]);
      panel(g, x - 13, 296, 26, FOOT - 296, '#6a5c4a', 2);
    }
    shell(g, x0, x1, 'stone');
    const racks = (x, n) => {
      contact(g, x + (n * 31) / 2 - 15, FOOT, n * 34);
      for (let i = 0; i < n; i++) keg(g, x + i * 31, FOOT, 29, 36);
      panel(g, x - 18, FOOT - 42, n * 31 + 6, 6, '#5a3c20', 1);
      for (let i = 0; i < n - 1; i++) keg(g, x + 15 + i * 31, FOOT - 42, 29, 36);
    };
    racks(x0 + 100, 5);
    racks(x0 + 560, 4);
    for (const x of [300, 330, 760]) {
      drum(g, x0 + x, FOOT, 22, 22, '#8a2a20', x);
      ell(g, '#d8b878', x0 + x, FOOT - 23, 8, 3);
    }
    for (const x of [180, 600, 990]) cageLamp(g, x0 + x, 262);
    sackPile(g, x0 + 700, FOOT, 5, 41);
  },

  // The last room: their trophies, glass cases, the banner, where your things are.
  trophy(g, x0, x1) {
    planks(g, x0, TOP, x1 - x0, FOOT - TOP, 951, ['#3c2416', '#46291a', '#331e12', '#4e301e'], 28);
    shell(g, x0, x1, 'wood');
    for (const [i, x] of [150, 480, 720].entries()) {
      const cx = x0 + x;
      contact(g, cx, FOOT, 100);
      panel(g, cx - 46, FOOT - 40, 92, 40, '#5a2e1a', 3);
      panel(g, cx - 42, FOOT - 128, 84, 88, '#24323a', 2, 0.6);
      seg(g, 'rgba(220,240,250,.3)', 6, [[cx - 30, FOOT - 120], [cx - 6, FOOT - 50]]);
      for (const d of [-42, 42]) seg(g, '#c39c46', 3, [[cx + d, FOOT - 128], [cx + d, FOOT - 40]]);
      panel(g, cx - 46, FOOT - 134, 92, 8, '#c39c46', 2);
      panel(g, cx - 18, FOOT - 52, 36, 12, '#5a3a20', 2);
      if (i === 0) {
        // A cup with two handles.
        for (const d of [-1, 1]) {
          seg(g, INKD, 6, [[cx + d * 14, FOOT - 102], [cx + d * 26, FOOT - 96], [cx + d * 13, FOOT - 82]]);
          seg(g, '#d6ad48', 3, [[cx + d * 14, FOOT - 102], [cx + d * 26, FOOT - 96], [cx + d * 13, FOOT - 82]]);
        }
        poly(g, INKD, [[cx - 18, FOOT - 109], [cx + 18, FOOT - 109], [cx + 10, FOOT - 80], [cx + 3, FOOT - 75], [cx + 3, FOOT - 62], [cx + 12, FOOT - 52], [cx - 12, FOOT - 52], [cx - 3, FOOT - 62], [cx - 3, FOOT - 75], [cx - 10, FOOT - 80]]);
        poly(g, '#d6ad48', [[cx - 16, FOOT - 107], [cx + 16, FOOT - 107], [cx + 9, FOOT - 81], [cx + 1.6, FOOT - 76], [cx + 1.6, FOOT - 61], [cx + 9, FOOT - 53], [cx - 9, FOOT - 53], [cx - 1.6, FOOT - 61], [cx - 1.6, FOOT - 76], [cx - 9, FOOT - 81]]);
        seg(g, 'rgba(255,246,200,.7)', 3, [[cx - 10, FOOT - 103], [cx - 6, FOOT - 84]]);
      } else if (i === 1) {
        // A war drum, its skin and lacing.
        box(g, INKD, cx - 22, FOOT - 92, 44, 40, 10);
        box(g, '#8a2a20', cx - 20, FOOT - 90, 40, 36, 8);
        for (let x = -18; x < 18; x += 9) seg(g, '#e2c88a', 1.4, [[cx + x, FOOT - 86], [cx + x + 4.5, FOOT - 58], [cx + x + 9, FOOT - 86]]);
        ell(g, INKD, cx, FOOT - 90, 22, 7);
        ell(g, '#e8dcc0', cx, FOOT - 91, 20, 5.4);
        for (const y of [-87, -57]) seg(g, '#c39c46', 3, [[cx - 20, FOOT + y], [cx + 20, FOOT + y]]);
      } else {
        // A war horn on its rest.
        g.strokeStyle = INKD;
        g.lineCap = 'round';
        for (const [w, c] of [[17, INKD], [14, '#d8c8a0']]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(cx - 24, FOOT - 62);
          g.quadraticCurveTo(cx + 10, FOOT - 58, cx + 22, FOOT - 96);
          g.stroke();
        }
        for (const [px, py] of [[cx - 14, FOOT - 62], [cx + 14, FOOT - 80]]) ell(g, '#c39c46', px, py, 4, 8.4, 0.5);
      }
    }
    for (const x of [290, 600]) {
      panel(g, x0 + x - 44, 228, 88, 76, '#4a2a16', 30);
      for (const d of [-1, 1]) {
        seg(g, INKD, 8, [[x0 + x - d * 30, 296], [x0 + x + d * 28, 236]]);
        seg(g, '#c8d0d8', 3.6, [[x0 + x - d * 12, 277], [x0 + x + d * 29, 235]]);
        seg(g, '#6a4626', 4.4, [[x0 + x - d * 30, 296], [x0 + x - d * 14, 280]]);
        seg(g, '#c39c46', 3, [[x0 + x - d * 20, 274], [x0 + x - d * 8, 286]]);
      }
      rivet(g, x0 + x, 266, 5);
    }
    banner(g, x0 + 380, 190, 1.3);
    for (const x of [180, 440, 720]) cageLamp(g, x0 + x, 232);
  },
};

// ---------- The front walls, seen from the warehouse floor ----------
// What each is built of; `windows` [dx, y, w, h] are cut through.
const FRONT = {
  cell: { brick: ['#1c120d', '#4a2b1f', '#573324', '#41261b', '#5e3a28'], roof: '#4a3a2e', windows: [[300, 250, 70, 56], [700, 250, 70, 56], [960, 250, 70, 56]] },
  barracks: { plank: ['#3e4a38', '#364232', '#465240'], roof: '#4c5646', windows: [[150, 254, 76, 50], [420, 254, 76, 50], [700, 254, 76, 50], [980, 254, 76, 50], [1220, 254, 76, 50]] },
  ken: { plank: ['#6a4626', '#5a3c20', '#76502c'], roof: '#6a5030', windows: [[180, 248, 90, 62], [660, 248, 90, 62]] },
  emman: { plank: ['#40341f', '#362c1a', '#4a3c24'], roof: '#4a4028', windows: [[170, 252, 82, 56], [640, 252, 82, 56]] },
  moss: { stone: ['#4a5440', '#545e48', '#404a38', '#5c664e'], roof: '#54604a', windows: [[230, 240, 54, 70], [760, 240, 54, 70]] },
  rods: { plank: ['#2a3838', '#334444', '#243232'], roof: '#384a48', windows: [[220, 250, 70, 58], [660, 250, 70, 58]] },
  kalpe: { plank: ['#2a1814', '#331d18', '#22130f'], roof: '#5a2a1a', windows: [[130, 244, 110, 88], [400, 244, 100, 88], [660, 244, 110, 88]] },
  powder: { brick: ['#160e0a', '#3e241a', '#4a2a1e', '#341e15', '#52321f'], roof: '#46423c', windows: [[260, 262, 40, 32], [720, 262, 40, 32]] },
  trophy: { brick: ['#1c120d', '#4a2b1f', '#573324', '#41261b', '#5e3a28'], roof: '#5a4226', windows: [[200, 254, 60, 56], [600, 254, 60, 56]] },
};
// How wide the doorway at each end is: the front wall stops short of it.
export const DOORWAY = 48;
export function front(g, k, x0, x1) {
  const f = FRONT[k];
  const a = x0 + DOORWAY;
  const b = x1 - DOORWAY;
  const foot = 434;
  if (f.brick) bricks(g, a, TOP + 10, b - a, foot - TOP - 10, x0 % 997, f.brick);
  else if (f.stone) stones(g, a, TOP + 10, b - a, foot - TOP - 10, x0 % 997, f.stone);
  else planks(g, a, TOP + 10, b - a, foot - TOP - 10, x0 % 997, f.plank, 24);
  // Posts that hold it up, a stone footing.
  for (let x = a; x <= b; x += Math.max(200, (b - a) / Math.max(1, Math.round((b - a) / 280)))) {
    const px = Math.min(Math.max(x - 9, a), b - 18);
    panel(g, px, TOP + 10, 18, foot - TOP - 10, f.roof, 2);
    for (let y = TOP + 34; y < foot - 20; y += 44) rivet(g, px + 9, y, 2.6);
  }
  stones(g, a, 404, b - a, foot - 404, x0 % 89, ['#5a544a', '#66604f', '#4e483e']);
  panel(g, a, 400, b - a, 7, '#77705f', 2, 0.8);
  // Shade under the roof, and the warehouse's grime up from the floor.
  g.fillStyle = vgrad(g, TOP + 10, TOP + 70, [[0, 'rgba(6,4,2,.66)'], [1, 'rgba(6,4,2,0)']]);
  g.fillRect(a, TOP + 10, b - a, 60);
  g.fillStyle = vgrad(g, 380, foot, [[0, 'rgba(6,4,2,0)'], [1, 'rgba(6,4,2,.42)']]);
  g.fillRect(a, 380, b - a, foot - 380);
  // The doorway jambs and the end's own side, seen in depth.
  for (const [x, d] of [[a, -1], [b, 1]]) {
    panel(g, x - 7, TOP + 10, 14, foot - TOP - 10, f.roof, 2);
    poly(g, 'rgba(8,5,3,.7)', [[x + d * 7, TOP + 12], [x + d * 17, TOP + 26], [x + d * 17, 412], [x + d * 7, foot]]);
  }
  // A lamp by each door, its warmth on the wall.
  for (const [x, d] of [[a, 1], [b, -1]]) {
    glow(g, '255,184,96', x + d * 30, 300, 70, 0.34, 80);
    cageLamp(g, x + d * 30, 290);
  }
  // The windows: frames, then cut through, then glass and bars.
  for (const [dx, y, w, h] of f.windows) {
    const x = x0 + dx;
    if (x + w > b - 20) continue;
    panel(g, x - 8, y - 8, w + 16, h + 16, '#5e5040', 3);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'source-over';
    box(g, k === 'kalpe' ? 'rgba(236,206,150,.62)' : 'rgba(20,26,36,.5)', x, y, w, h);
    seg(g, 'rgba(220,236,250,.22)', 7, [[x + 8, y + h - 6], [x + w * 0.5, y + 4]]);
    for (let px = x + w / 3; px < x + w - 2; px += w / 3) seg(g, INKD, 3.4, [[px, y], [px, y + h]]);
    seg(g, INKD, 3.4, [[x, y + h / 2], [x + w, y + h / 2]]);
    panel(g, x - 13, y + h + 8, w + 26, 8, '#77705f', 2);
  }
  if (k === 'moss') for (let x = a + 40; x < b; x += 170) moss(g, x, TOP + 12, 110, x, 1.5);
  if (k === 'kalpe') banner(g, x0 + 320, 222, 0.9);
  if (k === 'barracks' || k === 'trophy' || k === 'powder') banner(g, x0 + 330, 214, 1.1);
  if (k === 'ken' || k === 'emman' || k === 'moss' || k === 'rods') banner(g, (a + b) / 2 - 10, 216, 1, true);
}
// The roof over a room, seen always: the eave, its tiles' ends, the parapet's lit top.
export function roof(g, k, x0, x1) {
  const f = FRONT[k];
  poly(g, INKD, [[x0 - 18, TOP + 15], [x0 - 2, TOP - 24], [x1 + 2, TOP - 24], [x1 + 18, TOP + 15]]);
  poly(g, f.roof, [[x0 - 15, TOP + 13], [x0, TOP - 22], [x1, TOP - 22], [x1 + 15, TOP + 13]]);
  g.fillStyle = vgrad(g, TOP - 22, TOP + 13, [[0, 'rgba(255,226,186,.26)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(x0, TOP - 22, x1 - x0, 35);
  for (let x = x0 + 4; x < x1; x += 26) {
    seg(g, 'rgba(8,5,3,.5)', 2.4, [[x + 5, TOP - 20], [x - 1, TOP + 10]]);
    ell(g, INKD, x + 12, TOP + 13, 11, 6);
    ell(g, f.roof, x + 12, TOP + 12, 9.6, 4.6);
  }
  panel(g, x0 - 2, TOP - 30, x1 - x0 + 4, 9, '#8a7c66', 3, 0.8);
  // A stovepipe or two through it, and a cable strung off.
  for (const x of [x0 + 120, x1 - 180]) {
    panel(g, x, TOP - 62, 17, 32, '#4c5056', 3);
    panel(g, x - 4, TOP - 67, 25, 8, '#6a6e74', 3);
  }
}
// What each one left lying about outside its door (Adrian: their things outside too). Painted at (x, floor's back edge).
export const SPILL = {
  ken(g, x, y) {
    // Nets strung up to dry on two poles.
    for (const d of [-90, 50]) panel(g, x + d, y - 132, 6, 132, '#5a3c20', 1);
    g.save();
    g.beginPath();
    g.moveTo(x - 86, y - 126);
    g.quadraticCurveTo(x - 18, y - 104, x + 52, y - 126);
    g.quadraticCurveTo(x + 36, y - 60, x + 18, y - 36);
    g.quadraticCurveTo(x - 20, y - 52, x - 60, y - 32);
    g.closePath();
    g.clip();
    for (let k = -180; k < 220; k += 12) {
      seg(g, '#c9a466', 1, [[x - 90 + k, y - 130], [x - 10 + k, y - 20]]);
      seg(g, '#b8935a', 1, [[x - 10 + k, y - 130], [x - 90 + k, y - 20]]);
    }
    g.restore();
    seg(g, '#e2c88a', 2.4, [[x - 86, y - 126], [x - 18, y - 113], [x + 52, y - 126]]);
    contact(g, x + 30, y, 60);
    drum(g, x + 34, y, 34, 26, '#6a4626', 2);
  },
  emman(g, x, y) {
    const r = seeded(77);
    contact(g, x - 30, y, 110);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 5 - row; i++) {
        const px = x - 70 + row * 10 + i * 21;
        const py = y - 10 - row * 17;
        ell(g, INKD, px, py, 11, 11);
        ell(g, '#5a3c20', px, py, 10, 10);
        ell(g, '#b8915a', px, py, 7, 7);
        seg(g, 'rgba(90,56,24,.7)', 1, [[px, py], [px + (r() - 0.5) * 8, py - 6]]);
      }
    panel(g, x + 36, y - 104, 7, 104, '#4a3018', 1);
    for (const d of [34, 62]) hungTrap(g, x + 40 + (d > 40 ? 14 : -12), y - 100, d, 0.8);
  },
  moss(g, x, y) {
    contact(g, x, y, 120);
    for (const [dx, w, h] of [[-36, 50, 34], [16, 62, 48], [48, 34, 22]]) {
      panel(g, x + dx - w / 2, y - h, w, h, '#68705a', 13);
      moss(g, x + dx - w / 2 + 4, y - h + 1, w - 8, dx + 90, 0.7);
    }
    moss(g, x - 70, y - 4, 140, 5, 0.5);
  },
  rods(g, x, y) {
    contact(g, x, y, 130);
    for (const [dx, a] of [[-44, -0.18], [-30, -0.08]]) {
      seg(g, INKD, 7, [[x + dx, y], [x + dx - a * -120, y - 128]]);
      seg(g, '#c9a466', 4, [[x + dx, y], [x + dx - a * -120, y - 128]]);
      ell(g, '#c9a466', x + dx - a * -128, y - 134, 6, 15, a);
    }
    keg(g, x + 8, y, 32, 40);
    keg(g, x + 42, y, 28, 34);
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = k % 2 ? '#c9a466' : '#8a6a3c';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(x - 4, y - 6 - k * 2, 20 - k * 2, 6 - k, 0, 0, TAU);
      g.stroke();
    }
  },
  kalpe(g, x, y) {
    panel(g, x - 3, y - 128, 6, 128, '#3a1c14', 1);
    seg(g, '#3a1c14', 5, [[x, y - 122], [x + 40, y - 122]]);
    seg(g, INKD, 1.6, [[x + 36, y - 122], [x + 36, y - 102]]);
    ell(g, INKD, x + 36, y - 86, 15, 19);
    ell(g, '#e8a84a', x + 36, y - 86, 13.4, 17.4);
    for (const dy of [-8, 0, 8]) seg(g, 'rgba(120,40,10,.6)', 1.4, [[x + 23, y - 86 + dy], [x + 49, y - 86 + dy]]);
    panel(g, x + 28, y - 108, 16, 5, '#2a1410', 2);
    panel(g, x + 28, y - 70, 16, 5, '#2a1410', 2);
    // His chain hung over a rail.
    hang(g, x - 34, y - 92, y - 20);
    panel(g, x - 62, y - 96, 44, 6, '#3a1c14', 2);
    ell(g, INKD, x - 34, y - 14, 9, 9);
    ell(g, '#6a6e74', x - 34, y - 14, 7.4, 7.4);
  },
};
