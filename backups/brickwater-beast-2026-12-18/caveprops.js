// Area 14's cave half, what stands along the way (Dec 18; Adrian: "remove those fishes, like crates too cuz they dont belong here anymore, give
// me something better and add more along the way"). What the cave grew: glowing caps, a hollow log with somebody in it, great leaves. What it
// swallowed: clay jars, a stone face, the ribs of something huge, a bronze bell. And what hooks onto the plate now, a stone bound in rope, with
// a carved slab to put it on. All of it mine, unseen. What moves (frogs, a heron, the turtle's log) is cavelife.js.
import { onPlane } from './depth.js';
import { moss, root, rockFaces } from './canalart.js';
import { sprite, stamp } from './heroes.js';
import { CAVE_MOSS, cushion, vn } from './mossart.js';
import { TAU, glow, hgrad, seeded, vgrad } from './paint.js';
import { JUNGLE as J } from './rootwater.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
export const INKY = '#0d100c';
export const h2 = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const under = (g, w, x = 0, a = 0.6) => glow(g, '0,0,0', x, 0, w, a, 5);
// A shape filled inside an ink edge, then whatever `inside` paints kept within it.
function solid(g, path, fill, inside, edge = 2.4) {
  path();
  g.lineJoin = 'round';
  g.strokeStyle = INKY;
  g.lineWidth = edge;
  g.stroke();
  g.fillStyle = fill;
  g.fill();
  if (!inside) return;
  g.save();
  path();
  g.clip();
  inside();
  g.restore();
}

// ---------- The glowing caps ----------
// [x, height, cap's half width, lean], the back ones first.
const CAPS = [[-22, 44, 15, -5], [20, 56, 18, 6], [-3, 78, 25, -3], [34, 26, 10, 4], [-36, 22, 9, -3], [10, 17, 7, 1]];
function paintCaps(g) {
  under(g, 46);
  for (const [x, h, w, lean] of CAPS) {
    const top = -h;
    const tx = x + lean;
    const sw = 2 + w * 0.13;
    solid(g, () => {
      g.beginPath();
      g.moveTo(x - sw * 1.5, 2);
      g.quadraticCurveTo(x - sw * 0.6, top * 0.5, tx - sw * 0.8, top + 4);
      g.lineTo(tx + sw * 0.8, top + 4);
      g.quadraticCurveTo(x + sw * 1.2, top * 0.5, x + sw * 1.7, 2);
      g.closePath();
    }, hgrad(g, x - sw * 1.5, x + sw * 1.6, [[0, '#d8d4a8'], [0.5, '#a49f78'], [1, '#54563f']]), () => {
      for (let k = 0; k < 4; k++) curve(g, 'rgba(50,48,30,.35)', 0.6, x - sw + k * sw * 0.7, 0, x + k, top * 0.5, tx - sw * 0.6 + k * sw * 0.4, top);
      g.fillStyle = vgrad(g, -16, 2, [[0, 'rgba(20,34,20,0)'], [1, 'rgba(20,34,20,.65)']]);
      g.fillRect(x - 20, -16, 40, 20);
    }, 2);
    // The ring of skin, then the gills, lit from inside, then the cap.
    ell(g, '#c9c497', tx - lean * 0.2, top * 0.62, sw * 1.35, 1.8);
    ell(g, INKY, tx, top + 3, w + 1, w * 0.3 + 1);
    ell(g, '#b9e6a4', tx, top + 3, w * 0.95, w * 0.28);
    for (let k = -6; k <= 6; k++) seg(g, 'rgba(60,110,66,.6)', 0.7, [[tx + (k / 6) * w * 0.28, top + 2], [tx + (k / 6) * w * 0.9, top + 3 + w * 0.2 * (1 - (k / 6) ** 2)]]);
    solid(g, () => {
      g.beginPath();
      g.moveTo(tx - w, top + 3);
      g.bezierCurveTo(tx - w * 1.02, top - w * 0.56, tx - w * 0.42, top - w * 0.94, tx + 1, top - w * 0.92);
      g.bezierCurveTo(tx + w * 0.5, top - w * 0.9, tx + w * 1.04, top - w * 0.5, tx + w, top + 3);
      g.quadraticCurveTo(tx, top - w * 0.12, tx - w, top + 3);
    }, hgrad(g, tx - w, tx + w, [[0, '#8fd0b4'], [0.35, '#5aa592'], [1, '#1f4a48']]), () => {
      for (let k = 0; k < 9; k++) ell(g, 'rgba(218,246,214,.75)', tx + (h2(k, w) - 0.55) * w * 1.6, top - w * (0.16 + h2(k, w + 1) * 0.66), 0.8 + h2(k, w + 2) * w * 0.09, 0.6 + h2(k, w + 2) * w * 0.06);
      curve(g, 'rgba(236,255,232,.55)', 1.6, tx - w * 0.82, top - w * 0.24, tx - w * 0.6, top - w * 0.76, tx - w * 0.06, top - w * 0.84);
      g.fillStyle = vgrad(g, top - w * 0.4, top + 4, [[0, 'rgba(6,24,24,0)'], [1, 'rgba(6,24,24,.4)']]);
      g.fillRect(tx - w, top - w, w * 2, w * 1.2);
    });
  }
  cushion(g, [[-46, 1], [-20, -2], [14, -1], [44, 1]], 31, CAVE_MOSS, 0.9);
}

// ---------- The hollow log ----------
function paintLog(g) {
  const r = seeded(611);
  under(g, 72);
  // Lying across the walk, its broken end to you on the left, a stub of a branch up its back.
  solid(g, () => {
    g.beginPath();
    g.moveTo(30, -38);
    g.quadraticCurveTo(34, -56, 46, -62);
    g.lineTo(53, -58);
    g.quadraticCurveTo(44, -48, 46, -32);
    g.closePath();
  }, '#4a3a26');
  solid(g, () => {
    g.beginPath();
    g.moveTo(-50, -42);
    g.bezierCurveTo(-20, -48, 20, -41, 62, -36);
    g.lineTo(74, -31);
    g.lineTo(68, -24);
    g.lineTo(78, -17);
    g.lineTo(69, -9);
    g.lineTo(72, 0);
    g.bezierCurveTo(30, 3, -20, 2, -50, 2);
    g.closePath();
  }, vgrad(g, -46, 2, [[0, '#8a6e48'], [0.32, '#5f4a30'], [0.75, '#33281b'], [1, '#1c170f']]), () => {
    // Bark: long split plates, not lines: each a lit top edge and a dark crack under it.
    for (let k = 0; k < 34; k++) {
      const x = -48 + r() * 112;
      const y = -42 + r() * 42;
      const w = 12 + r() * 24;
      fillPts(g, rgb(blend([52, 40, 26], [128, 104, 68], r() * (1 - (y + 42) / 60)), 0.75), [[x, y], [x + w * 0.4, y - 1.6], [x + w, y + 0.6], [x + w * 0.86, y + 3.4], [x + w * 0.2, y + 3]]);
      seg(g, 'rgba(14,10,6,.6)', 1, [[x + 1, y + 3.6], [x + w * 0.5, y + 4], [x + w * 0.9, y + 3.6]]);
    }
  });
  // The open end: the cut's pale ring of wood, then the dark inside.
  solid(g, () => (g.beginPath(), g.ellipse(-50, -20, 15, 22.5, 0.05, 0, TAU)), '#a5875a', () => {
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * TAU;
      seg(g, 'rgba(62,42,22,.5)', 0.8, [[-50 + Math.cos(a) * 10, -20 + Math.sin(a) * 16], [-50 + Math.cos(a) * 15, -20 + Math.sin(a) * 23]]);
    }
  });
  fillPts(g, '#060705', Array.from({ length: 22 }, (_, k) => {
    const a = (k / 22) * TAU;
    const w = 1 + (h2(k, 4) - 0.5) * 0.14;
    return [-49 + Math.cos(a) * 11 * w, -20 + Math.sin(a) * 17.5 * w];
  }));
  // Shelves of fungus down its side, moss along its back, a fern out of the branch's foot.
  for (const [x, y, w] of [[-18, -22, 9], [-8, -15, 11], [4, -22, 8], [44, -18, 9], [52, -12, 7]]) {
    fillPts(g, INKY, [[x - w - 1, y], [x - w * 0.5, y - 4.6], [x + w * 0.5, y - 4.6], [x + w + 1, y], [x, y + 4]]);
    ell(g, '#c98d4e', x, y - 0.8, w, 3);
    ell(g, '#f0d39a', x - w * 0.1, y + 0.7, w * 0.86, 1.3);
    ell(g, '#8e5930', x, y - 2.2, w * 0.6, 1.1);
  }
  cushion(g, [[-46, -42], [-18, -45], [14, -42], [40, -38]], 12, CAVE_MOSS, 1.5, 0.5);
  cushion(g, [[50, -36], [66, -33]], 14, CAVE_MOSS, 0.9);
  J.fern(g, 36, -38, 17, r);
  J.fern(g, 76, 2, 15, r);
  cushion(g, [[-66, 2], [-40, 1], [10, 1], [80, 2]], 17, CAVE_MOSS, 0.8);
}

// ---------- The great leaves ----------
function paintLeaves(g) {
  const r = seeded(77);
  under(g, 50);
  for (const [x, y, s] of [[-30, 0, 20], [30, 0, 22], [0, 0, 15]]) J.fern(g, x, y, s, r);
  for (const [x, h, a, w] of [[-4, 62, -0.5, 24], [4, 74, 0.34, 27], [-8, 40, -0.95, 19], [10, 42, 0.95, 20], [0, 26, 0.1, 14]]) {
    const tx = x + Math.sin(a) * h * 0.7;
    const ty = -h * 0.86;
    curve(g, INKY, 4.6, x * 0.4, 0, x, ty * 0.6, tx, ty);
    curve(g, '#6d8a44', 2.6, x * 0.4, 0, x, ty * 0.6, tx, ty);
    g.save();
    g.translate(tx, ty);
    g.rotate(a * 0.9);
    // A heart of a leaf, hung from its stalk, its near half lit.
    const leaf = () => {
      g.beginPath();
      g.moveTo(0, w * 0.06);
      g.bezierCurveTo(-w * 0.3, -w * 0.62, -w * 1.05, -w * 0.36, -w * 0.84, w * 0.34);
      g.bezierCurveTo(-w * 0.62, w * 0.9, -w * 0.14, w * 1.2, 0, w * 1.74);
      g.bezierCurveTo(w * 0.14, w * 1.2, w * 0.66, w * 0.86, w * 0.84, w * 0.34);
      g.bezierCurveTo(w * 1.05, -w * 0.36, w * 0.3, -w * 0.62, 0, w * 0.06);
      g.closePath();
    };
    solid(g, leaf, '#284b27', () => {
      fillPts(g, '#3c6a31', [[0, -w], [-w * 1.2, -w], [-w * 1.2, w * 2], [0, w * 2]]);
      g.fillStyle = vgrad(g, -w * 0.5, w * 1.5, [[0, 'rgba(214,236,140,.34)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(4,18,10,.5)']]);
      g.fillRect(-w * 1.2, -w, w * 2.4, w * 3);
      for (const d of [-1, 1]) for (let k = 0; k < 4; k++) curve(g, d < 0 ? 'rgba(206,230,140,.6)' : 'rgba(150,190,104,.42)', 0.9, 0, w * (0.1 + k * 0.24), d * w * 0.4, w * (-0.02 + k * 0.26), d * w * 0.86, w * (-0.06 + k * 0.32));
      seg(g, 'rgba(226,242,170,.85)', 1.3, [[0, w * 0.06], [0, w * 1.44]]);
      if (w > 20) for (const [hx, hy] of [[-w * 0.44, w * 0.5], [w * 0.5, w * 0.18]]) ell(g, '#101a10', hx, hy, 2.2, 1.7);
    }, 2.2);
    g.restore();
  }
  cushion(g, [[-30, 1], [0, 0], [30, 1]], 41, CAVE_MOSS, 0.9);
}

// ---------- The jars ----------
function jar(g, x, w, h, o = {}) {
  g.save();
  g.translate(x, 0);
  g.rotate(o.lean ?? 0);
  const neck = w * 0.36;
  const path = () => {
    g.beginPath();
    g.moveTo(-neck, -h);
    g.bezierCurveTo(-neck * 0.9, -h * 0.84, -w, -h * 0.82, -w * 0.96, -h * 0.5);
    g.bezierCurveTo(-w * 0.9, -h * 0.2, -w * 0.56, 0, -w * 0.46, 0);
    g.lineTo(w * 0.46, 0);
    g.bezierCurveTo(w * 0.56, 0, w * 0.9, -h * 0.2, w * 0.96, -h * 0.5);
    g.bezierCurveTo(w, -h * 0.82, neck * 0.9, -h * 0.84, neck, -h);
    g.closePath();
  };
  solid(g, path, hgrad(g, -w, w, [[0, '#d09a66'], [0.3, '#a86a40'], [0.72, '#6c3e26'], [1, '#38201a']]), () => {
    // A painted band: waves, worn off in places.
    for (let k = -3; k <= 3; k++) if (h2(k, w) > 0.2) curve(g, 'rgba(238,214,160,.72)', 1.5, k * w * 0.32, -h * 0.56, k * w * 0.32 + w * 0.08, -h * 0.68, k * w * 0.32 + w * 0.2, -h * 0.56);
    for (const y of [-h * 0.46, -h * 0.72]) curve(g, 'rgba(60,26,16,.75)', 1.8, -w, y - 1, 0, y + 3, w, y - 1);
    g.fillStyle = vgrad(g, -h * 0.3, 0, [[0, 'rgba(14,26,14,0)'], [1, 'rgba(14,26,14,.7)']]);
    g.fillRect(-w, -h * 0.3, w * 2, h * 0.3);
    if (o.hole) {
      fillPts(g, '#0a0806', [[-w * 0.2, -h * 0.72], [w * 0.36, -h * 0.64], [w * 0.5, -h * 0.34], [w * 0.1, -h * 0.2], [-w * 0.1, -h * 0.4]]);
      seg(g, 'rgba(240,206,156,.7)', 1.1, [[-w * 0.2, -h * 0.72], [w * 0.36, -h * 0.64], [w * 0.5, -h * 0.34]]);
    } else seg(g, 'rgba(30,14,8,.7)', 0.9, [[w * 0.1, -h * 0.86], [w * 0.3, -h * 0.66], [w * 0.16, -h * 0.5], [w * 0.4, -h * 0.3]]);
  });
  ell(g, INKY, 0, -h, neck + 3.4, 3.8);
  ell(g, '#c08854', 0, -h - 0.4, neck + 2.2, 2.7);
  ell(g, '#160c08', 0, -h - 0.5, neck, 1.6);
  g.restore();
}
function paintJars(g) {
  const r = seeded(93);
  under(g, 50);
  jar(g, 22, 17, 46);
  jar(g, -14, 21, 60, { lean: -0.05, hole: true });
  // What grows out of the broken one: ferns, and small pale flowers.
  J.fern(g, -15, -60, 19, r);
  for (let k = 0; k < 7; k++) {
    const x = -14 + (h2(k, 1) - 0.4) * 34;
    const y = -62 - h2(k, 2) * 20;
    curve(g, '#5e7a3c', 1.1, -14, -59, x * 0.8, y + 8, x, y);
    for (let p = 0; p < 5; p++) ell(g, k % 3 ? '#f1ead0' : '#e8c15a', x + Math.cos((p / 5) * TAU) * 2.2, y + Math.sin((p / 5) * TAU) * 2, 1.5, 1.3);
    ell(g, '#b9772a', x, y, 1.1, 1);
  }
  g.save();
  g.translate(48, -9);
  g.rotate(1.42);
  jar(g, 0, 12, 30);
  g.restore();
  for (const [x, a] of [[-40, 0.2], [-46, -0.3], [6, 0.1]]) fillPts(g, '#8a5634', [[x, 1], [x + 5, -4 + a * 4], [x + 10, 0], [x + 6, 2]]);
  moss(g, 18, -42, 22, 7, r, 14);
  moss(g, -30, -34, 14, 8, r, 10);
  cushion(g, [[-50, 2], [-18, 0], [16, 0], [58, 2]], 57, CAVE_MOSS, 0.9);
}

// ---------- The stone face ----------
function paintFace(g) {
  const r = seeded(204);
  under(g, 74, 0, 0.7);
  g.save();
  g.beginPath();
  g.rect(-112, -140, 224, 141);
  g.clip();
  g.translate(0, -62);
  g.rotate(-0.24);
  const head = () => {
    g.beginPath();
    g.moveTo(-54, 58);
    g.bezierCurveTo(-66, 20, -64, -32, -38, -52);
    g.bezierCurveTo(-16, -66, 26, -64, 44, -46);
    g.lineTo(52, -36);
    g.lineTo(50, -24);
    g.bezierCurveTo(62, 6, 58, 40, 50, 64);
    g.closePath();
  };
  solid(g, head, '#5c6656', () => {
    rockFaces(g, -70, 70, -70, 70, 515, { tone: [[62, 72, 60], [92, 102, 82], [120, 130, 102], [186, 192, 152]], grain: 230, big: 0.9, moss: 0.04 });
    g.fillStyle = hgrad(g, -64, 60, [[0, 'rgba(236,236,180,.3)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(4,10,9,.66)']]);
    g.fillRect(-70, -70, 140, 140);
    // The brow: one heavy ledge over both eyes, its own shade under it.
    fillPts(g, 'rgba(6,10,8,.72)', [[-50, -10], [-24, -14], [-6, -6], [8, -8], [26, -16], [50, -10], [46, 8], [26, 9], [8, 2], [-8, 3], [-28, 9], [-48, 8]]);
    fillPts(g, '#a3ab84', [[-54, -14], [-30, -25], [-7, -14], [8, -15], [30, -26], [54, -14], [50, -8], [28, -16], [8, -6], [-8, -5], [-28, -15], [-50, -7]]);
    seg(g, 'rgba(240,240,196,.75)', 1.6, [[-54, -14], [-30, -25], [-7, -14], [8, -15], [30, -26], [50, -16]]);
    // Shut eyes, long lids.
    for (const x of [-27, 29]) {
      ell(g, '#8c9674', x, 2, 14, 7.5);
      curve(g, 'rgba(236,236,190,.6)', 1.3, x - 12, -1, x, -8, x + 12, -1);
      curve(g, '#141a14', 2.6, x - 14, 3, x, 11, x + 14, 3);
      for (const d of [-8, 0, 8]) seg(g, '#1c231a', 1.2, [[x + d, 7.4 - Math.abs(d) * 0.2], [x + d * 1.15, 11]]);
    }
    // The nose, a wedge lit down one side; the wide mouth, a lip over it.
    fillPts(g, '#9aa27e', [[-5, -8], [4, -8], [13, 28], [6, 33], [-10, 33], [-13, 27]]);
    fillPts(g, 'rgba(8,14,11,.5)', [[4, -8], [13, 28], [6, 33], [2, 30]]);
    for (const x of [-6, 6]) ell(g, '#10150f', x, 31, 3, 1.8);
    curve(g, '#10150f', 5, -24, 47, 0, 42, 26, 48);
    curve(g, 'rgba(226,228,184,.55)', 1.5, -24, 51, 0, 48, 26, 52);
    // A spiral cut into each cheek, a band of teeth across the forehead.
    for (const [cx, d] of [[-40, 1], [43, -1]]) {
      for (const [c, o, w] of [['rgba(10,14,10,.85)', 0, 2.6], ['rgba(232,232,190,.4)', 1.3, 0.9]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let k = 0; k <= 34; k++) {
          const a = k * 0.36;
          const q = 1 + k * 0.29;
          g.lineTo(cx + Math.cos(a) * q * d + o, 29 + Math.sin(a) * q + o);
        }
        g.stroke();
      }
    }
    for (let k = -5; k <= 5; k++) fillPts(g, k % 2 ? 'rgba(14,20,14,.7)' : 'rgba(214,216,170,.34)', [[k * 8.6 - 4, -44 + Math.abs(k) * 0.9], [k * 8.6 + 4, -44 + Math.abs(k) * 0.9], [k * 8.6, -34 + Math.abs(k) * 0.9]]);
    // Cracked from the crown down past one eye.
    seg(g, '#0b0f0b', 2.6, [[12, -64], [18, -46], [9, -32], [16, -18], [11, -4], [20, 16], [15, 30]]);
    seg(g, 'rgba(236,236,196,.35)', 0.9, [[14, -64], [20, -46], [11, -32], [18, -18], [13, -4], [22, 16]]);
  }, 3);
  // Hair of moss, hanging; roots over the crown.
  cushion(g, [[-58, -24], [-40, -50], [-10, -62], [20, -61], [46, -46]], 73, CAVE_MOSS, 2, 0.7);
  g.restore();
  root(g, 60, -118, 120, 1.75, 7, r);
  root(g, 34, -126, 74, 2.6, 4.4, r);
  moss(g, -44, -44, 26, 9, r, 20);
  // Sunk in the bank: stones, ferns, moss over its chin.
  for (const [x, w] of [[-66, 15], [60, 17], [40, 10]]) solid(g, () => (g.beginPath(), g.ellipse(x, -w * 0.3, w, w * 0.62, 0, 0, TAU)), hgrad(g, x - w, x + w, [[0, '#8a9072'], [1, '#2c332c']]));
  cushion(g, [[-84, 2], [-50, -5], [-10, -4], [30, -5], [80, 2]], 88, CAVE_MOSS, 1.6, 0.5);
  J.fern(g, -72, 0, 21, r);
  J.fern(g, 70, 0, 18, r);
  J.fern(g, 16, -2, 12, r);
}

// ---------- The ribs ----------
// Something huge lay down here: ribs out of the moss, some broken, creepers strung between them.
function paintRibs(g) {
  const r = seeded(888);
  under(g, 108, 0, 0.5);
  const bone = (pts, w, dim) => {
    const at = (u) => {
      const i = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
      const f = u * (pts.length - 1) - i;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    };
    const n = 26;
    const L = [];
    const R = [];
    for (let k = 0; k <= n; k++) {
      const [x, y] = at(k / n);
      const [x2, y2] = at(Math.min(1, k / n + 0.02));
      const [x1, y1] = at(Math.max(0, k / n - 0.02));
      const d = Math.hypot(x2 - x1, y2 - y1) || 1;
      const q = w * (1 - 0.84 * (k / n) ** 1.3) * (0.92 + 0.2 * vn(k * 0.6, w));
      L.push([x - ((y2 - y1) / d) * q, y + ((x2 - x1) / d) * q]);
      R.push([x + ((y2 - y1) / d) * q, y - ((x2 - x1) / d) * q]);
    }
    const all = [...L, ...[...R].reverse()];
    g.lineJoin = 'round';
    g.strokeStyle = INKY;
    g.lineWidth = 3;
    g.beginPath();
    all.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
    g.closePath();
    g.stroke();
    fillPts(g, rgb(blend([204, 198, 160], [52, 62, 52], dim)), all);
    seg(g, rgb(blend([246, 242, 206], [80, 92, 74], dim), 0.8), w * 0.32, R.slice(1, -3).map(([x, y]) => [x - w * 0.3, y + 1]));
    seg(g, `rgba(22,30,22,${0.34 + dim * 0.2})`, w * 0.5, L.slice(1, -3).map(([x, y]) => [x + w * 0.2, y]));
  };
  // Each rib a long arc, up out of the moss, over, its point coming down to the left.
  const arc = (x, h, reach) => Array.from({ length: 13 }, (_, k) => {
    const u = k / 12;
    return [x + Math.sin(u * 2.1) * 10 - reach * u ** 2.2, -Math.sin(u * 2.25) * h];
  });
  for (const [x, h, q, w] of [[-52, 76, 44, 4.6], [-12, 92, 50, 5], [30, 98, 52, 5.2], [70, 84, 46, 4.8]]) bone(arc(x + 14, h, q), w, 0.62);
  for (const [x, h, q, w] of [[-70, 84, 50, 6.4], [-28, 106, 58, 7.2], [18, 114, 60, 7.6], [62, 104, 54, 7]]) bone(arc(x, h, q), w, 0.06);
  // One snapped short, its end lying beside it.
  bone([[98, 2], [103, -24], [101, -44]], 6.4, 0.06);
  bone([[116, -3], [100, -8], [84, -5]], 4.6, 0.1);
  for (const [x, y, w, h] of [[-78, -66, 18, 22], [-30, -104, 22, 26], [26, -112, 18, 30], [70, -92, 14, 20]]) moss(g, x, y, w, 6, r, h);
  for (const [a, b, s] of [[[-40, -98], [10, -110], 22], [[10, -108], [58, -96], 18]]) {
    const my = (a[1] + b[1]) / 2 + s * 2;
    curve(g, '#1a2414', 2.6, a[0], a[1], (a[0] + b[0]) / 2, my, b[0], b[1]);
    curve(g, '#57753a', 1.4, a[0], a[1], (a[0] + b[0]) / 2, my, b[0], b[1]);
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      const x = a[0] + (b[0] - a[0]) * u;
      const y = a[1] + (b[1] - a[1]) * u + s * 4 * u * (1 - u);
      fillPts(g, k % 2 ? '#6f9a45' : '#46702f', [[x, y], [x - 3, y + 5], [x, y + 9], [x + 3, y + 5]]);
    }
  }
  cushion(g, [[-112, 3], [-70, -5], [-20, -7], [30, -7], [80, -5], [124, 3]], 120, CAVE_MOSS, 1.8, 0.5);
  J.fern(g, -92, 0, 17, r);
  J.fern(g, 44, -3, 15, r);
  J.fern(g, 118, 1, 18, r);
}

// ---------- The bell ----------
function paintBell(g) {
  const r = seeded(321);
  under(g, 46);
  g.save();
  g.translate(0, -3);
  g.rotate(0.2);
  const path = () => {
    g.beginPath();
    g.moveTo(-34, 4);
    g.bezierCurveTo(-28, -10, -27, -34, -19, -50);
    g.bezierCurveTo(-13, -62, 13, -62, 19, -50);
    g.bezierCurveTo(27, -34, 28, -10, 34, 4);
    g.closePath();
  };
  solid(g, () => (g.beginPath(), g.roundRect(-6, -71, 12, 14, 5)), '#4f6a54');
  ell(g, '#0c100c', 0, -65, 2.6, 3);
  solid(g, path, hgrad(g, -32, 32, [[0, '#a3b88a'], [0.22, '#6f9a80'], [0.6, '#3d6a5c'], [1, '#17302c']]), () => {
    // Bronze where the green has been rubbed off; two raised bands; a row of leaves cast between them.
    for (let k = 0; k < 16; k++) ell(g, `rgba(${(170 + r() * 40) | 0},${(126 + r() * 30) | 0},62,.5)`, -26 + r() * 40, -54 + r() * 54, 2 + r() * 5, 1 + r() * 3);
    for (const y of [-42, -16]) {
      curve(g, 'rgba(8,18,16,.7)', 3.4, -32, y + 2, 0, y + 7, 32, y + 2);
      curve(g, 'rgba(214,226,170,.6)', 1.4, -32, y, 0, y + 5, 32, y);
    }
    for (let k = -3; k <= 3; k++) {
      const x = k * 7.4;
      fillPts(g, 'rgba(12,28,24,.65)', [[x, -33], [x + 3.4, -26], [x, -18], [x - 3.4, -26]]);
      seg(g, 'rgba(220,230,180,.45)', 0.8, [[x - 0.6, -32], [x - 3, -26]]);
    }
    seg(g, '#0b100e', 2.4, [[14, 4], [10, -8], [16, -17], [11, -27]]);
    for (let k = 0; k < 7; k++) seg(g, 'rgba(150,206,170,.4)', 1.1, [[-24 + k * 8, -14 + (k % 3) * 4], [-25 + k * 8, 0]]);
  }, 3);
  g.restore();
  root(g, -30, -82, 96, 1.1, 6, r);
  root(g, 26, -80, 74, 1.9, 4.4, r);
  cushion(g, [[-18, -52], [0, -60], [14, -56]], 61, CAVE_MOSS, 1.1, 0.6);
  cushion(g, [[-48, 2], [-20, -6], [18, -6], [48, 2]], 65, CAVE_MOSS, 1.6, 0.4);
  J.fern(g, -44, 1, 16, r);
  J.fern(g, 42, 1, 13, r);
}

export const CAVE_PROPS = {
  cv_caps: [[-56, -112, 112, 122], paintCaps],
  cv_log: [[-82, -78, 190, 90], paintLog],
  cv_leaves: [[-78, -108, 156, 120], paintLeaves],
  cv_jars: [[-70, -104, 150, 114], paintJars],
  cv_face: [[-112, -152, 224, 166], paintFace],
  cv_ribs: [[-134, -130, 274, 144], paintRibs],
  cv_bell: [[-70, -96, 140, 106], paintBell],
};

// ---------- The stone for the plate, and the plate ----------
// A river boulder the size of a crate, rope round it twice with an eye to hook, moss on its crown. Feet at (0, 0).
const SR = 16.5;
const boundStone = () =>
  sprite('cv-stone', [-22, -40, 44, 44], (g) => {
    const pts = Array.from({ length: 26 }, (_, k) => {
      const a = (k / 26) * TAU;
      const q = 1 + (vn((k % 25) * 0.55, 3) - 0.5) * 0.16;
      return [Math.cos(a) * SR * 1.06 * q, -SR + Math.sin(a) * SR * (Math.sin(a) > 0.7 ? 0.96 : 1) * q];
    });
    const path = () => {
      g.beginPath();
      pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
      g.closePath();
    };
    solid(g, path, '#6b7360', () => {
      rockFaces(g, -22, 22, -38, 4, 92, { tone: [[74, 82, 68], [104, 112, 90], [134, 140, 110], [200, 204, 160]], grain: 74, big: 0.5, moss: 0 });
      g.fillStyle = hgrad(g, -18, 18, [[0, 'rgba(244,240,190,.32)'], [0.42, 'rgba(0,0,0,0)'], [1, 'rgba(4,9,8,.72)']]);
      g.fillRect(-22, -38, 44, 42);
      g.fillStyle = vgrad(g, -16, 1, [[0, 'rgba(4,9,8,0)'], [1, 'rgba(4,9,8,.6)']]);
      g.fillRect(-22, -16, 44, 20);
      // The rope: over and round, twisted.
      const rope = (pt) => {
        for (const [c, w] of [['#20160c', 5.4], ['#b4935a', 3.6]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (let k = 0; k <= 20; k++) g.lineTo(...pt(k / 20));
          g.stroke();
        }
        for (let k = 0; k < 15; k++) {
          const [x, y] = pt((k + 0.5) / 15);
          seg(g, 'rgba(62,42,20,.8)', 0.9, [[x - 1.3, y + 1.4], [x + 1.3, y - 1.4]]);
        }
      };
      rope((u) => [-20 + u * 40, -15 + Math.sin(u * Math.PI) * 5]);
      rope((u) => [1 + Math.sin(u * Math.PI) * 6, -36 + u * 40]);
    });
    // The knot, and the eye the hook goes in.
    ell(g, '#20160c', 6.6, -11, 4.6, 4.2);
    ell(g, '#c8a568', 6.2, -11.6, 3.3, 2.9);
    for (const [c, w] of [['#20160c', 4.4], ['#c8a568', 2.2]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.ellipse(2, -35, 4, 3, 0, 0, TAU);
      g.stroke();
    }
    cushion(g, [[-13, -27], [-8, -32], [0, -33]], 9, CAVE_MOSS, 0.8, 0.3);
  });
export function drawBoundStone(g, vx, x, y) {
  onPlane(g, vx, 0, () => glow(g, '0,0,0', x, y - 0.5, 22, 0.55, 5));
  onPlane(g, vx, 4, () => stamp(g, boundStone(), x, y));
}
// The plate: a slab of the cave's stone let into the floor, a spiral cut in it; down, the cut lights gold. Its top seen from above, w wide,
// T deep.
export const slabTop = (w, down, T) =>
  sprite(`cv-slab${w}${down}`, [-w / 2, 0, w, T], (g) => {
    const edge = [[-w / 2 + 2, 2], [-w * 0.3, 0.6], [w * 0.1, 1.4], [w / 2 - 4, 0.4], [w / 2 - 0.6, T * 0.4], [w / 2 - 2, T - 1.2], [w * 0.2, T - 0.4], [-w * 0.24, T - 1.4], [-w / 2 + 1, T - 0.6], [-w / 2 + 0.4, T * 0.5]];
    fillPts(g, down ? '#8e9270' : '#a9ad88', edge);
    g.save();
    g.beginPath();
    edge.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
    g.clip();
    for (let k = 0; k < 14; k++) ell(g, k % 2 ? 'rgba(60,70,52,.28)' : 'rgba(226,228,184,.26)', (h2(k, 7) - 0.5) * w, h2(k, 8) * T, 4 + h2(k, 9) * 9, 1 + h2(k, 6) * 1.6);
    // Cut in it: a spiral in the middle, a run of notches either side.
    const cut = down ? '#ffd35c' : '#39402f';
    g.strokeStyle = cut;
    g.lineWidth = 1.5;
    g.beginPath();
    for (let k = 0; k <= 40; k++) g.lineTo(Math.cos(k * 0.42) * (1 + k * 0.36), T / 2 + (Math.sin(k * 0.42) * (1 + k * 0.36) * T) / 38);
    g.stroke();
    for (const d of [-1, 1]) for (let k = 0; k < 3; k++) seg(g, cut, 1.6, [[d * (22 + k * 6), T * 0.28], [d * (24.5 + k * 6), T * 0.5], [d * (22 + k * 6), T * 0.74]]);
    if (down) glow(g, '255,206,104', 0, T / 2, w * 0.5, 0.45, T);
    seg(g, 'rgba(246,244,204,.7)', 1, [[-w / 2 + 1, T - 1.4], [-w * 0.24, T - 2], [w * 0.2, T - 1.2], [w / 2 - 2, T - 2]]);
    g.restore();
    for (const x of [-w / 2 + 5, w / 2 - 7]) {
      ell(g, rgb(CAVE_MOSS[0]), x, T - 2.5, 6, 2);
      ell(g, rgb(CAVE_MOSS[1]), x + 1, T - 3.4, 4, 1.1);
    }
  });
export const slabWell = (w, T) =>
  sprite(`cv-well${w}`, [-w / 2 - 6, 0, w + 12, T], (g) => {
    ell(g, 'rgba(6,9,6,.5)', 0, T / 2, w / 2 + 6, T / 2);
    fillPts(g, '#0a0d09', [[-w / 2 - 3, 2], [w / 2 + 2, 1], [w / 2 + 3, T - 2], [-w / 2 - 2, T - 1]]);
  });
export const slabLip = (w, H) =>
  sprite(`cv-lip${w}`, [-w / 2, -H, w, H], (g) => {
    fillPts(g, '#4c5443', [[-w / 2 + 1, -H], [w / 2 - 2, -H], [w / 2 - 3, 0], [-w / 2 + 2, 0]]);
    seg(g, 'rgba(230,230,188,.35)', 0.9, [[-w / 2 + 1, -H + 0.5], [w / 2 - 2, -H + 0.5]]);
  });
