// Lantern Row's trees and foliage (Dec 12, Adrian: "add more trees along all the area, all of it ... a really a lot and a lot of
// foliage", Larchfall the reference). Painted the Larchfall way (larchfall.js `canopy`: lobed leaf clusters, shade under, mid, a moonlit
// top, leaf marks along the light's edge and the shade's; never discs of colour), in the town's night palette, lit up and to the right
// like the moon. Everything is baked once into sprites and stamped. town.js calls in here; nothing in town.js is redrawn.
//  - drawTreeline: a far band of trees in front of the back row, cooled and dim (parallax LINE_P), the whole road up to the stair; over the
//    roofs it stays low so the roof houses' skirts read against the sky (parcade-2b's ask).
//  - drawLeavesBehind: big trees standing just behind the street's back edge (z DZ + 12), drawn before the houses: black pines, cedars,
//    zelkovas, camphors, maples, a ginkgo, bamboo groves. They show over the low houses and down every gap and lane.
//  - drawLeavesStreet: planting at the back of the floor (z DZ - 3): clipped azaleas and box, hydrangeas, camellias, ferns, grasses,
//    pines in pots, irises by the canals; on the valley stair's terraces too, clear of parcade-2b's lanterns, banners and trees.
//  - drawLeavesQuay: ivy hanging over the quay walls' coping, moss along it, ferns in the joints of the raised walls.
// Every kind, place, colour and number here is mine, unseen by Adrian.
import { sprite, stamp } from './heroes.js';
import { seeded } from './paint.js';
import { DZ, OVER, onPlane } from './depth.js';
import { canopy, fern } from './larchfall.js';

const TAU = Math.PI * 2;
// Lantern Row from the lift's foot to the storehouse (the roofs and the stair are parcade-2b's townroofs.js).
const X0 = 1270;
const X1 = 8500;
const WATER = 492;

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ell = (g, c, x, y, rx, ry, a = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU);
  g.fill();
};

// ---------- Palettes: [shade, mid, moonlit] ----------
const PINE = ['#13281c', '#22412c', '#43664a'];
const CEDAR = ['#0f2220', '#1b342e', '#2e4c42'];
const ZELK = ['#1a2c18', '#2f4a26', '#4f6e3a'];
const CAMPH = ['#16261e', '#284232', '#44644e'];
const MAPLE = ['#4a1a12', '#7e2e1a', '#b2502a'];
// Warm pinks: the old ones went mauve under the night (no purple outside VI).
const CHERRY = ['#6e3440', '#b4606e', '#eaa8b4', '#f6d2d8'];
const GINKGO = ['#5a4214', '#8a6620', '#c09632'];
const BOX = ['#142418', '#223e28', '#3c5e3c'];
const AZALEA = ['#16261a', '#26402a', '#405e3e'];
const CAMEL = ['#0e1c16', '#1a3226', '#30503c'];
const BARK = ['#3a2a1e', '#1c130c'];

// ---------- Painters ----------
// A limb or trunk along pts (foot first), tapering w0 to w1: bark, its moonlit right side, a rim, root flare at the foot if `roots`.
function limb(g, pts, w0, w1, roots = false) {
  const n = pts.length;
  const L = [];
  const R = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(n - 1, i + 1)];
    const tl = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / tl;
    const ny = (bx - ax) / tl;
    const u = i / (n - 1);
    const w = (w0 + (w1 - w0) * u) / 2 * (roots && i === 0 ? 1.35 : 1);
    L.push([x - nx * w, y - ny * w]);
    R.push([x + nx * w, y + ny * w]);
  });
  const path = (a, b) => {
    g.beginPath();
    g.moveTo(...a[0]);
    for (const p of a.slice(1)) g.lineTo(...p);
    for (const p of [...b].reverse()) g.lineTo(...p);
    g.closePath();
  };
  g.fillStyle = BARK[1];
  path(L, R);
  g.fill();
  // The lit half: from the middle line to the right edge.
  g.fillStyle = BARK[0];
  path(pts.map(([x, y], i) => [(x + R[i][0]) / 2 - (R[i][0] - x) * 0.2, (y + R[i][1]) / 2]), R);
  g.fill();
  g.strokeStyle = 'rgba(206,214,232,.22)';
  g.lineWidth = Math.max(0.8, w0 * 0.08);
  g.beginPath();
  g.moveTo(...R[0]);
  for (const p of R.slice(1)) g.lineTo(...p);
  g.stroke();
}
const curve = (x0, y0, x1, y1, bend, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return [x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * bend, y0 + (y1 - y0) * u];
  });
// Its shade on the ground, so nothing stands pasted on.
const footShade = (g, w) => {
  ell(g, 'rgba(4,6,12,.3)', 2, 1, w, w * 0.16);
  ell(g, 'rgba(4,6,12,.3)', 1, 0.5, w * 0.55, w * 0.1);
};

// A leaf crown as ONE mass (round 2: canopy's clusters, each shaded on its own, read as a pile of balls). One silhouette of lobes, its
// rim broken by leaves; the mid face and the moonlit face as big shapes inside it, offset up and right, the underside left dark; a few
// dark pockets and leaf marks over the faces. `pal` [shade, mid, lit, marks]; `needle` thin leaves (pine pads). Also town.js's crowns.
export function mass(g, r, cx, cy, rx, ry, pal, needle = false) {
  const [dark, mid, lit, mark = lit] = pal;
  const flat = Math.min(1, Math.max(0.3, (ry / rx) * 1.4));
  const n = Math.round(7 + (rx * ry) / 700);
  const lobes = [];
  for (let k = 0; k < n; k++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * 0.72;
    const rad = Math.sqrt(rx * ry) * (0.26 + r() * 0.2) * (1.2 - d * 0.5);
    lobes.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, rad, fl: flat * (0.85 + r() * 0.3) });
  }
  // Shrunk to fit rx, ry, so the mass keeps its painter's footprint and no sprite box crops it.
  const ex = Math.max(...lobes.map((o) => Math.abs(o.x - cx) + o.rad));
  const ey = Math.max(...lobes.map((o) => Math.abs(o.y - cy) + o.rad * o.fl));
  const fit = Math.min(1, rx / ex, ry / ey);
  for (const o of lobes) {
    o.x = cx + (o.x - cx) * fit;
    o.y = cy + (o.y - cy) * fit;
    o.rad *= fit;
  }
  const ls = Math.min(1.5, Math.max(0.55, Math.sqrt(rx * ry) / 50));
  const len = (needle ? 7 : 6) * ls;
  const wid = (needle ? 1 : 2.4) * ls;
  // Round 3: no face is a filled ellipse any more (round 2's lit discs read as puffballs): each face is a small core under a crowd of
  // leaves strewn through the lobe at random angles, so every edge, outer or inner, is leaves.
  const tuft = (o, k, dx, dy, col, core, keep) => {
    const x = o.x + dx;
    const y = o.y + dy;
    const R = o.rad * k;
    if (core) ell(g, col, x, y, R * core, R * core * o.fl);
    const count = Math.round((R * R * o.fl) / (len * wid * 0.55)) + 4;
    for (let j = 0; j < count; j++) {
      const a = r() * TAU;
      const d = Math.sqrt(r());
      if (keep && !keep(a) && d > 0.45) continue;
      const px = x + Math.cos(a) * R * d * 0.9;
      const py = y + Math.sin(a) * R * o.fl * d * 0.9;
      leaf(g, col, px, py, len * (0.6 + r() * 0.7), wid * (0.75 + r() * 0.5), a + (r() - 0.5) * 1.6);
    }
  };
  // The silhouette: one dark union, its rim leaves strewn, not a regular fringe.
  for (const o of lobes) {
    const m = Math.round((o.rad * TAU) / (needle ? 3 : 4.5));
    for (let j = 0; j < m; j++) {
      const b = r() * TAU;
      const d = 0.78 + r() * 0.2;
      leaf(g, dark, o.x + Math.cos(b) * o.rad * d, o.y + Math.sin(b) * o.rad * o.fl * d, len * (0.6 + r() * 0.8), wid * (0.7 + r() * 0.5), b + (r() - 0.5) * 1.5);
    }
  }
  g.fillStyle = dark;
  g.beginPath();
  for (const o of lobes) {
    g.moveTo(o.x + o.rad * 0.9, o.y);
    g.ellipse(o.x, o.y, o.rad * 0.9, o.rad * 0.9 * o.fl, 0, 0, TAU);
  }
  g.fill();
  // The mid face: every lobe but the bottom ones, nudged up and right; its lower left left open to the shade.
  const up = lobes.filter((o) => o.y < cy + ry * 0.3);
  for (const o of up) tuft(o, 0.8, o.rad * 0.12, -o.rad * o.fl * 0.24, mid, 0.5, (a) => Math.sin(a) < 0.5 || Math.cos(a) > 0);
  // The moonlit face: smaller crowds up and to the right.
  const hi = up.filter((o) => (o.x - cx) / rx - (o.y - cy) / ry > 0.15);
  for (const o of hi) tuft(o, 0.5, o.rad * 0.26, -o.rad * o.fl * 0.44, lit, 0.25, (a) => Math.cos(a) - Math.sin(a) > -0.3);
  // A few bright leaves at the very top of the light.
  for (const o of hi) {
    if (r() < 0.4) continue;
    for (let j = 0; j < 4; j++) {
      const b = -Math.PI * (0.2 + r() * 0.5);
      leaf(g, mark, o.x + o.rad * 0.26 + Math.cos(b) * o.rad * 0.4, o.y - o.rad * o.fl * 0.44 + Math.sin(b) * o.rad * o.fl * 0.4, len * 0.8, wid * 0.8, b + (r() - 0.5));
    }
  }
}

// A pine's pad: one flat mass of needles, dark under, moonlit along its top.
function pad(g, r, x, y, w) {
  ell(g, 'rgba(4,10,10,.4)', x + 3, y + w * 0.12, w * 0.48, w * 0.09);
  mass(g, r, x, y, w * 0.42, w * 0.15, PINE, true);
}
// A Japanese black pine: a leaning, crooked trunk and limbs out to cloud-pruned pads.
function pine(g, r, h, lean = 0.2, padW = 1) {
  footShade(g, 22);
  const top = [lean * h * 0.55, -h * 0.8];
  const pts = [[0, 0], [lean * h * 0.08 + (r() - 0.5) * 10, -h * 0.26], [lean * h * 0.3 - (r() - 0.3) * 14, -h * 0.5], [lean * h * 0.42, -h * 0.66], top];
  limb(g, pts, h * 0.07, h * 0.025, true);
  const pads = [];
  const m = 4 + Math.floor(r() * 3);
  for (let i = 0; i < m; i++) {
    const u = 0.38 + (i / m) * 0.62;
    const j = Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)));
    const [bx, by] = pts[j];
    const side = i % 2 ? 1 : -1;
    const len = h * (0.16 + r() * 0.16) * (1.1 - u * 0.5);
    const ex = bx + side * len;
    const ey = by - h * 0.04 - r() * h * 0.06;
    limb(g, curve(bx, by, ex, ey, -side * 6, 3), h * 0.026, h * 0.012);
    pads.push([ex, ey - 2, (h * (0.24 + r() * 0.1) * (1.15 - u * 0.45)) * padW]);
  }
  pads.push([top[0], top[1] - 4, h * 0.22 * padW]);
  for (const [x, y, w] of pads.sort((a, b) => a[1] - b[1])) pad(g, r, x, y, w);
}

// A Japanese cedar: a straight trunk under a tall narrow spire of drooping boughs (Larchfall's `bigConifer`, its boughs hanging lower).
function cedar(g, r, h, hw) {
  footShade(g, 20);
  limb(g, [[0, 0], [1, -h * 0.4], [0, -h * 0.85]], h * 0.034, h * 0.012, true);
  const [dark, mid, lit] = CEDAR;
  const bough = (ax, ay, tx, ty, col, edge) => {
    const at = (u, d) => [ax + (tx - ax) * u, ay + (ty - ay) * u + d];
    const pts = [[ax, ay - 6], at(0.45, -5), at(0.8, -2), [tx, ty], at(0.84, 5 + r() * 3), at(0.66, 4), at(0.54, 9 + r() * 5), at(0.38, 6), at(0.22, 11 + r() * 5), [ax, ay + 6]];
    const fill = (c, dx, dy) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (const [px, py] of pts.slice(1)) g.lineTo(px + dx, py + dy);
      g.closePath();
      g.fill();
    };
    fill('rgba(4,12,14,.34)', -1, 4);
    fill(col, 0, 0);
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(...pts[1]);
      g.lineTo(...pts[2]);
      g.lineTo(...pts[3]);
      g.stroke();
    }
  };
  // Round 2: boughs at uneven heights, each side on its own, some long, some short, a few missing (the old even sawtooth read as a comb).
  for (const side of [-1, 1]) {
    for (let y = -h * 0.14 - r() * 12; y > -h * 0.95; y -= h * (0.03 + r() * 0.05)) {
      if (r() < 0.12) continue;
      const u = -y / h;
      const w = (hw * (1 - u) ** 0.85 + 6) * (0.5 + r() * 0.7);
      bough((r() - 0.5) * 6, y - 4 - r() * 5, side * w, y + 6 + r() * 16, side > 0 ? (r() < 0.45 ? lit : mid) : r() < 0.3 ? mid : dark, side > 0 ? 'rgba(214,226,236,.2)' : null);
    }
  }
  for (let y = -h * 0.2; y > -h * 0.9; y -= h * (0.05 + r() * 0.06)) {
    const w = hw * (1 + y / h) ** 0.85;
    const ox = (r() - 0.5) * w * 0.6;
    bough(ox, y - 10, ox + (r() - 0.45) * w * 0.6, y + 9 + r() * 6, r() < 0.5 ? mid : dark, null);
  }
  bough(0, -h * 0.96, 0, -h - 6, mid, null);
}

// A broadleaf: a trunk forking into limbs under masses of leaf clusters. `o.s` the leaf size, `o.bloom` [n, colours], `o.fall` [n, colours].
function broad(g, r, h, w, pal, o = {}) {
  footShade(g, w * 0.16);
  const fy = -h * (0.36 + r() * 0.08);
  const fx = (r() - 0.5) * 12;
  limb(g, curve(0, 0, fx, fy, (r() - 0.5) * 10, 4), h * 0.075, h * 0.05, true);
  // Round 2: a few big masses of uneven size, each one mass (`mass`), not a field of small clusters.
  const j = () => 0.85 + r() * 0.3;
  const masses = [
    [-w * 0.3 * j(), -h * 0.58 * j(), w * 0.22 * j(), h * 0.13 * j()],
    [w * 0.3 * j(), -h * 0.64, w * 0.24 * j(), h * 0.15 * j()],
    [(r() - 0.5) * w * 0.12, -h * 0.74, w * 0.36 * j(), h * 0.2 * j()],
    [(r() - 0.3) * w * 0.3, -h * 0.88, w * 0.22 * j(), h * 0.11 * j()],
  ];
  for (const [mx, my] of masses.slice(0, 3)) limb(g, curve(fx, fy, mx * 0.7, my + h * 0.06, (r() - 0.5) * 14, 4), h * 0.04, h * 0.015);
  for (const [mx, my, rx, ry] of masses) mass(g, r, mx, my, rx, ry, pal);
  if (o.bloom) {
    const [n, cols] = o.bloom;
    for (let k = 0; k < n; k++) {
      const [mx, my, rx, ry] = masses[Math.floor(r() * masses.length)];
      const a = r() * TAU;
      const d = Math.sqrt(r());
      const x = mx + Math.cos(a) * rx * d * 0.95;
      const y = my + Math.sin(a) * ry * d * 0.95 - ry * 0.1;
      // More on the lit side, up and right.
      if (Math.cos(a) < -0.2 && Math.sin(a) > 0 && r() < 0.6) continue;
      ell(g, cols[k % cols.length], x, y, 1.6 + r() * 1.2, 1.3 + r() * 0.9, r());
    }
  }
  if (o.fall) {
    const [n, cols] = o.fall;
    for (let k = 0; k < n; k++) ell(g, cols[k % cols.length], (r() - 0.5) * w * 0.9, -r() * 3, 2 + r(), 0.9, r() * 0.6);
  }
}

// A slender pointed leaf from (x, y) out at angle a.
function leaf(g, c, x, y, len, wid, a) {
  const cx = Math.cos(a);
  const sy = Math.sin(a);
  const tx = x + cx * len;
  const ty = y + sy * len;
  const mx = (x + tx) / 2;
  const my = (y + ty) / 2;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(mx - sy * wid, my + cx * wid, tx, ty);
  g.quadraticCurveTo(mx + sy * wid, my - cx * wid, x, y);
  g.fill();
}
// A bamboo grove: culms with their nodes, back ones darker, sprays of slender leaves drooping from the upper half.
function bamboo(g, r, h, w) {
  footShade(g, w * 0.5);
  const culms = Array.from({ length: Math.round(w / 9) }, (_, k) => ({ x: -w / 2 + (k + 0.5) * (w / Math.round(w / 9)) + (r() - 0.5) * 6, top: -h * (0.72 + r() * 0.28), bend: (r() - 0.5) * 34, back: r() < 0.45 }));
  culms.sort((a, b) => b.back - a.back);
  for (const c of culms) {
    const pts = curve(c.x, 0, c.x + c.bend, c.top, c.bend * 0.3, 10);
    const col = c.back ? ['#1a2a18', '#2c4426', '#466238'] : ['#1c2c18', '#3c5a30', '#6a8a4a'];
    g.lineCap = 'round';
    for (const [cw, cc] of [[6, col[0]], [4, col[1]]]) {
      g.strokeStyle = cc;
      g.lineWidth = cw;
      g.beginPath();
      g.moveTo(...pts[0]);
      for (const p of pts.slice(1)) g.lineTo(...p);
      g.stroke();
    }
    g.strokeStyle = col[2];
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(pts[0][0] + 1.3, pts[0][1]);
    for (const [px, py] of pts.slice(1)) g.lineTo(px + 1.3, py);
    g.stroke();
    // Nodes.
    for (let y = -22 - r() * 8; y > c.top + 10; y -= 26 + r() * 6) {
      const u = y / c.top;
      const x = c.x + c.bend * u + Math.sin(u * Math.PI) * c.bend * 0.3;
      g.fillStyle = col[0];
      g.fillRect(x - 3, y - 1, 6, 2);
      g.fillStyle = col[2];
      g.fillRect(x - 2, y - 2.4, 4, 0.9);
    }
    g.lineCap = 'butt';
    // Leaf sprays.
    const sprays = 5 + Math.floor(r() * 5);
    for (let k = 0; k < sprays; k++) {
      const u = 0.45 + r() * 0.55;
      const y = c.top * u;
      const x = c.x + c.bend * u + Math.sin(u * Math.PI) * c.bend * 0.3;
      const side = r() < 0.5 ? -1 : 1;
      for (let j = 0; j < 5; j++) {
        const a = (side > 0 ? 0.25 : Math.PI - 0.25) + side * (0.1 + j * 0.22) + (r() - 0.5) * 0.3;
        const lit = side > 0 && j < 2;
        leaf(g, lit ? (c.back ? '#4a6a3a' : '#6f9450') : r() < 0.5 ? (c.back ? '#1e3220' : '#2c4a26') : c.back ? '#2a4426' : '#46683a', x, y, 13 + r() * 9, 2.4, a);
      }
    }
  }
}

// A clipped mound (azalea, box, camellia): leaf clusters in a dome, flowers over its top if `bloom`.
function mound(g, r, w, h, pal, bloom) {
  ell(g, 'rgba(4,6,12,.36)', 2, 0, w * 0.55, h * 0.12);
  mass(g, r, 0, -h * 0.46, w * 0.42, h * 0.38, pal);
  if (bloom) {
    const [n, cols, size = 1.8] = bloom;
    for (let k = 0; k < n; k++) {
      const a = Math.PI + r() * Math.PI;
      const d = Math.sqrt(r());
      ell(g, cols[k % cols.length], Math.cos(a) * w * 0.4 * d, -h * 0.46 + Math.sin(a) * h * 0.38 * d, size, size * 0.85);
    }
  }
}
// A hydrangea: a leafy mound under round heads of little florets, blue or cream.
function hydrangea(g, r, w, h, cols) {
  mound(g, r, w, h, BOX, null);
  const heads = Math.round(w / 9);
  for (let k = 0; k < heads; k++) {
    const x = (r() - 0.5) * w * 0.7;
    const y = -h * (0.45 + r() * 0.35);
    const rad = 5 + r() * 3;
    ell(g, cols[0], x, y + 1, rad, rad * 0.85);
    for (let j = 0; j < 9; j++) {
      const a = r() * TAU;
      const d = r() * rad * 0.8;
      ell(g, j < 6 ? cols[1] : cols[2], x + Math.cos(a) * d + 0.6, y + Math.sin(a) * d * 0.85 - 0.6, 1.6, 1.4);
    }
  }
}
// Pampas grass: arching blades, pale plumes at the top.
function grass(g, r, w, h) {
  ell(g, 'rgba(4,6,12,.3)', 1, 0, w * 0.5, 3);
  g.lineCap = 'round';
  for (let k = 0; k < 26; k++) {
    const x = (r() - 0.5) * w * 0.4;
    const ex = x + (r() - 0.5) * w * 1.1;
    const ey = -h * (0.45 + r() * 0.5);
    g.strokeStyle = k % 3 === 0 ? '#5a7a44' : k % 3 === 1 ? '#3e5a34' : '#2a4226';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, 0);
    g.quadraticCurveTo(x + (ex - x) * 0.2, ey * 0.7, ex, ey + Math.abs(ex - x) * 0.4);
    g.stroke();
  }
  for (let k = 0; k < 4; k++) {
    const x = (r() - 0.5) * w * 0.5;
    const top = -h * (0.9 + r() * 0.2);
    g.strokeStyle = '#5a6a40';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x * 0.3, 0);
    g.quadraticCurveTo(x * 0.6, top * 0.6, x, top);
    g.stroke();
    for (let j = 0; j < 7; j++) leaf(g, j % 2 ? '#d8ccae' : '#bcae8e', x, top + j * 3, 8 + r() * 4, 1.4, -Math.PI / 2 + (j % 2 ? 0.5 : -0.5) + x * 0.01);
  }
  g.lineCap = 'butt';
}
// Irises by the water: sword blades, a few blue and white flowers.
function iris(g, r, w, h) {
  ell(g, 'rgba(4,6,12,.3)', 1, 0, w * 0.5, 3);
  for (let k = 0; k < 16; k++) {
    const x = (r() - 0.5) * w * 0.7;
    leaf(g, k % 3 ? '#2e4a2a' : '#4c6e3a', x, 2, h * (0.6 + r() * 0.4), 2.2, -Math.PI / 2 + (r() - 0.5) * 0.5);
  }
  for (let k = 0; k < 4; k++) {
    const x = (r() - 0.5) * w * 0.6;
    const y = -h * (0.7 + r() * 0.3);
    const c = k % 3 === 2 ? ['#e8e4d8', '#bfb8a6'] : ['#4a6ac0', '#2e4890'];
    for (const a of [-2.3, -0.8, 0.8, 2.3]) leaf(g, c[a > 0 ? 1 : 0], x, y, 6, 2.4, a + Math.PI / 2);
    ell(g, '#e6c050', x, y - 1, 1.2, 1);
  }
}
// A pine in a glazed pot.
function potPine(g, r, h) {
  ell(g, 'rgba(4,6,12,.36)', 2, 0, 18, 3);
  g.fillStyle = '#28324a';
  g.beginPath();
  g.moveTo(-15, -16);
  g.lineTo(15, -16);
  g.lineTo(12, 0);
  g.lineTo(-12, 0);
  g.closePath();
  g.fill();
  g.fillStyle = '#3e4c6a';
  g.fillRect(-16, -18, 32, 3.5);
  g.fillStyle = 'rgba(214,222,236,.25)';
  g.fillRect(4, -15, 6, 13);
  g.translate(0, -17);
  pine(g, r, h, 0.35, 1.2);
  g.translate(0, 17);
}
// Ferns in a low clump (Larchfall's `fern`).
function ferns(g, r, w) {
  ell(g, 'rgba(4,6,12,.3)', 1, 0, w * 0.5, 3);
  for (let k = 0; k < 5; k++) fern(g, (r() - 0.5) * w * 0.6, 0, 1.2 + r() * 0.5, k % 2 ? 1 : -1);
}
// One ivy strand: a thin wandering stem, pointed leaves off it at uneven steps, smaller toward the tip (round 2: Larchfall's `ivy`, two
// ellipses at every step, read here as strings of beads).
const IVY = ['#1c3018', '#2c4824', '#46683a'];
function strand(g, r, x, y, len) {
  const pts = [];
  let px = x;
  for (let k = 0; k <= len; k += 4) {
    px += (r() - 0.5) * 1.6;
    pts.push([px + Math.sin(k / 14 + x) * 1.5, y + k]);
  }
  g.strokeStyle = '#1a2412';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(...p);
  g.stroke();
  let side = r() < 0.5 ? -1 : 1;
  for (let k = 2 + r() * 4; k < len; k += 4 + r() * 8) {
    const [lx, ly] = pts[Math.min(pts.length - 1, Math.round(k / 4))];
    const sz = (1 - (k / len) * 0.45) * (0.75 + r() * 0.5);
    const a = Math.PI / 2 - side * (1 + r() * 0.6);
    leaf(g, IVY[side > 0 && r() < 0.6 ? 2 : r() < 0.5 ? 0 : 1], lx, ly, 6 * sz, 2.6 * sz, a);
    if (r() < 0.3) leaf(g, IVY[1], lx, ly, 4.5 * sz, 2 * sz, Math.PI / 2 + side * 0.4);
    side = -side;
  }
}
// Ivy over a wall's coping: one swelling mat along the edge, strands hanging out of it to `len`.
function curtain(g, r, w, len) {
  for (let k = 0; k < Math.round(w / 11); k++) strand(g, r, -w / 2 + 6 + r() * (w - 12), 4, Math.round(len * (0.3 + r() * 0.7)));
  mass(g, r, 0, 3, w * 0.5, 6, IVY);
}

// ---------- Sprites: each kind in a few seeded variants, foot at (0, 0), boxes wide enough that nothing is ever cropped ----------
const BIG = {
  pine: [3, (g, r, v) => pine(g, r, [300, 340, 270][v], [0.3, -0.25, 0.45][v]), [-250, -390, 500, 400]],
  cedar: [2, (g, r, v) => cedar(g, r, [470, 420][v], [70, 62][v]), [-110, -490, 220, 500]],
  zelkova: [2, (g, r, v) => broad(g, r, [380, 340][v], [300, 270][v], ZELK), [-230, -410, 460, 420]],
  camphor: [2, (g, r, v) => broad(g, r, [340, 310][v], [320, 290][v], CAMPH, { s: 1.1 }), [-240, -370, 480, 380]],
  maple: [2, (g, r, v) => broad(g, r, [290, 260][v], [240, 220][v], MAPLE, { s: 0.75, bloom: [30, ['#d8803a', '#e8a050']], fall: [60, ['#b2502a', '#d8803a', '#7e2e1a']] }), [-190, -320, 380, 330]],
  ginkgo: [1, (g, r) => broad(g, r, 400, 280, GINKGO, { s: 0.85, bloom: [90, ['#e0b84a', '#f0cc5a']], fall: [110, ['#d8a83a', '#f0cc5a', '#8a5e1c']] }), [-220, -430, 440, 440]],
  bamboo: [2, (g, r, v) => bamboo(g, r, [380, 320][v], [90, 70][v]), [-110, -400, 220, 410]],
  cherry: [1, (g, r) => broad(g, r, 300, 280, CHERRY, { s: 0.8, bloom: [160, ['#f4d4dc', '#e8b4c2', '#fbe8ee']], fall: [90, ['#f2c4cc', '#e8b4be']] }), [-220, -330, 440, 340]],
};
const SMALL = {
  azalea: [3, (g, r, v) => mound(g, r, [48, 40, 56][v], [30, 26, 34][v], AZALEA, [[34, ['#d0607a', '#e88aa0']], [26, ['#e8e0d0', '#f6f0e6']], null][v]), [-44, -52, 88, 58]],
  box: [2, (g, r, v) => (mound(g, r, 30, 26, BOX, null), g.translate(v ? 22 : -22, 0), mound(g, r, 24, 20, BOX, null), g.translate(v ? -22 : 22, 0)), [-48, -40, 96, 46]],
  camellia: [2, (g, r) => mound(g, r, 46, 52, CAMEL, [18, ['#c43a3a', '#a82a2e'], 2.4]), [-40, -66, 80, 72]],
  hydrangea: [2, (g, r, v) => hydrangea(g, r, 54, 38, v ? ['#d8d6c8', '#eeece2', '#ffffff'] : ['#3e5e98', '#6c90c8', '#a8c2e4']), [-46, -60, 92, 66]],
  grass: [2, (g, r) => grass(g, r, 50, 56), [-50, -76, 100, 82]],
  iris: [2, (g, r) => iris(g, r, 40, 44), [-34, -58, 68, 62]],
  potpine: [2, (g, r) => potPine(g, r, 70), [-60, -96, 120, 100]],
  ferns: [2, (g, r) => ferns(g, r, 40), [-36, -30, 72, 34]],
};
const bigSprite = (k, v) => sprite(`lvb${k}${v}`, BIG[k][2], (g) => BIG[k][1](g, seeded(4100 + k.length * 131 + v * 17), v));
const smallSprite = (k, v) => sprite(`lvs${k}${v}`, SMALL[k][2], (g) => SMALL[k][1](g, seeded(5200 + k.length * 71 + v * 13), v));
// Ivy curtains: width, then the longest strand.
const curtainSprite = (w, len, v) => sprite(`lvq${w},${len},${v}`, [-w / 2 - 8, -12, w + 16, len + 22], (g) => curtain(g, seeded(6300 + w + len * 7 + v * 3), w, len));
const wallFernSprite = (v) => sprite(`lvwf${v}`, [-24, -22, 48, 28], (g) => {
  const r = seeded(6900 + v);
  for (let k = 0; k < 3; k++) fern(g, (r() - 0.5) * 8, 0, 0.9 + r() * 0.4, k % 2 ? 1 : -1);
});

// ---------- Where everything goes: built once per road ----------
const streetY = (road, x, m = 0) => road.platforms.find((p) => p.street && x >= p.x + m && x < p.x + p.w - m)?.y;
function plan(road) {
  if (road.town.leaves) return road.town.leaves;
  const t = road.town;
  const r = seeded(7311);
  // What not to cover: the lift, the gate, props, stalls, the lots, the outfitter's door, the town's own trees.
  const keep = [
    [1110, 1270], [1600, 1940],
    ...(road.props ?? []).filter((o) => o.x > X0 && o.x < X1).map((o) => [o.x - 48, o.x + 48]),
    ...[2220, 2790, 3430, 6850, 7310, 7650].map((x) => [x - 96, x + 96]),
    [1910, 2180], [3800, 3940], [7095, 7165], [8080, 8360],
    [6300, 6470],
    // The watchman at 4920 stays in sight (parcade-ec).
    [4860, 4980],
    ...[3930, 4220, 4680, 4880, 5960, 7122].map((x) => [x - 60, x + 60]),
  ];
  const free = (x, m = 0) => !keep.some(([a, b]) => x > a - m && x < b + m);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const district = (x) => t.districts.find((d) => x >= d.from && x < d.to)?.k;

  // Big trees behind the street's line.
  const KINDS = {
    yard: ['pine', 'cedar', 'pine', 'zelkova'],
    market: ['zelkova', 'cedar', 'camphor', 'bamboo', 'pine', 'cedar'],
    canal: ['zelkova', 'maple', 'cedar', 'camphor', 'pine', 'bamboo'],
    inn: ['cedar', 'camphor', 'pine', 'zelkova', 'bamboo', 'cedar'],
    empty: ['maple', 'pine', 'ginkgo', 'cedar'],
  };
  const behind = [];
  let last = '';
  for (let x = X0 + 40; x < X1 - 20; x += 150 + r() * 110) {
    const y = streetY(road, x, 10);
    if (y === undefined || Math.abs(x - 1480) < 150 || x > 1600 && x < 1930) continue;
    let k = pick(KINDS[district(x)] ?? KINDS.yard);
    if (k === last) k = pick(KINDS[district(x)] ?? KINDS.yard);
    last = k;
    behind.push({ k, v: Math.floor(r() * BIG[k][0]), x, y, s: 0.9 + r() * 0.22 });
  }

  // Planting at the back of the floor.
  const street = [];
  const put = (k, x, y = streetY(road, x, 22)) => {
    if (y === undefined || !free(x)) return;
    if (street.some((o) => Math.abs(o.x - x) < 34 && o.y === y)) return;
    street.push({ k, v: Math.floor(r() * SMALL[k][0]), x, y });
  };
  const SHRUBS = ['azalea', 'azalea', 'box', 'hydrangea', 'camellia', 'ferns', 'grass', 'potpine'];
  for (const h of t.houses) {
    if (h.x > X1 || h.kind === 'kura') continue;
    put(pick(SHRUBS), h.x + 16);
    put(pick(SHRUBS), h.x + h.w - 18);
    // A shut house's front: a bed along it.
    if (h.shut) for (let x = h.x + 60; x < h.x + h.w - 50; x += 48) put(pick(['azalea', 'ferns', 'grass', 'box']), x);
  }
  // The yard and the open stretches: clumps every so often.
  for (let x = X0 + 30; x < X1; x += 70 + r() * 90) {
    const d = district(x);
    if (d === 'market' || d === 'inn') continue;
    if (t.houses.some((h) => x > h.x + 40 && x < h.x + h.w - 40)) continue;
    put(pick(d === 'yard' ? ['potpine', 'grass', 'box', 'ferns', 'azalea'] : ['azalea', 'hydrangea', 'grass', 'ferns', 'camellia', 'box']), x);
  }
  // The canals' banks, clear of the bridges' decks.
  for (const [a, b] of t.canals) {
    put('iris', a - 34);
    put('grass', a - 74);
    put('iris', b + 34);
    put(pick(['ferns', 'grass']), b + 70);
  }
  // The valley stair's terraces, clear of parcade-2b's lanterns, banners, sign, pines, maple and cherry, the steps and the gate.
  const stairKeep = [
    ...[12870, 13176, 13372, 13560, 13690, 13940, 13130, 13390, 13630, 13745, 12950].map((x) => [x - 60, x + 60]),
    ...[13050, 13470, 13790, 13210].map((x) => [x - 120, x + 120]),
    [13880, 99999],
    ...road.platforms.filter((p) => p.stair).map((p) => [p.x - 90, p.x + 40]),
  ];
  const stair = [];
  for (const p of road.platforms.filter((q) => q.stair)) {
    for (let x = p.x + 30; x < p.x + p.w - 20; x += 46 + r() * 40) {
      if (stairKeep.some(([a, b]) => x > a && x < b)) continue;
      stair.push({ k: pick(['azalea', 'azalea', 'ferns', 'grass', 'box', 'camellia']), v: Math.floor(r() * 2), x, y: p.y });
    }
  }

  // Ivy over the quay walls' coping, ferns in the raised walls' joints.
  const quay = [];
  const ferns = [];
  for (const p of road.platforms) {
    if (!p.street || p.x > X1) continue;
    for (let x = Math.max(p.x + 30, X0); x < Math.min(p.x + p.w - 30, X1); x += 60 + r() * 120) {
      if (r() < 0.3) continue;
      const room = WATER - 10 - p.y;
      const w = [40, 60, 84][Math.floor(r() * 3)];
      if (x - w / 2 < p.x + 8 || x + w / 2 > p.x + p.w - 8) continue;
      const len = Math.min(room, p.y < 400 ? 70 + Math.floor(r() * 3) * 30 : 30 + Math.floor(r() * 2) * 16);
      quay.push({ x, y: p.y, w, len, v: Math.floor(r() * 2) });
    }
    if (p.y < 400) for (let x = p.x + 40; x < p.x + p.w - 40; x += 220 + r() * 240) ferns.push({ x, y: p.y + 30 + r() * (400 - p.y), v: Math.floor(r() * 3) });
  }
  street.sort((a, b) => a.x - b.x);
  t.leaves = { behind, street, stair, quay, ferns };
  return t.leaves;
}

// ---------- Drawing ----------
// Big trees just behind the street's back edge, before the houses: cooled a little, as Larchfall's near trees.
export function drawLeavesBehind(g, road, view, l, right, vx) {
  const P = plan(road);
  for (const o of P.behind) {
    if (o.x + 240 * o.s < l || o.x - 240 * o.s > right) continue;
    onPlane(g, vx, DZ + 12, () => {
      const c = bigSprite(o.k, o.v);
      const [bx, by, bw, bh] = c.box;
      g.drawImage(c, o.x + bx * o.s, o.y + by * o.s, bw * o.s, bh * o.s);
    }, o.y - OVER);
  }
}

// Planting at the back of the floor (street and stair), and the quay's ivy and ferns on the walls' fronts.
export function drawLeavesStreet(g, road, view, l, right, vx) {
  const P = plan(road);
  for (const list of [P.street, P.stair]) {
    for (const o of list) {
      if (o.x + 60 < l || o.x - 60 > right) continue;
      onPlane(g, vx, DZ - 3, () => stamp(g, smallSprite(o.k, o.v), o.x, o.y), o.y - OVER);
    }
  }
}
export function drawLeavesQuay(g, road, view, l, right, vx) {
  const P = plan(road);
  for (const o of P.quay) {
    if (o.x + o.w < l || o.x - o.w > right) continue;
    onPlane(g, vx, -DZ, () => stamp(g, curtainSprite(o.w, o.len, o.v), o.x, o.y), o.y - OVER);
  }
  for (const o of P.ferns) {
    if (o.x + 30 < l || o.x - 30 > right) continue;
    const top = streetY(road, o.x) ?? 420;
    onPlane(g, vx, -DZ, () => stamp(g, wallFernSprite(o.v), o.x, o.y), top - OVER);
  }
}


// ---------- The far treeline: trees in front of the back row, parallax LINE_P, cooled and dim ----------
// Each tree its own sprite on a list (as Larchfall's big trees), so none is ever cut at a tile's edge. Over the street they're tall (tops
// from about 150); over the roofs low (tops under 300, so the roof houses' skirts read against the sky, parcade-2b's ask).
const LINE_P = 0.3;
const LINE_FOOT = 462;
const FAR = ['#0a1618', '#102024', '#1a3034'];
function farTree(g, r, k, h) {
  if (k === 0) {
    // A cedar's spire, ragged tiers, moonlight down its right edge.
    const w = h * 0.17;
    const edge = (side) => {
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        pts.push([side * (w * (1 - u) + 3 + (i % 2) * 5), -h * u * 0.96]);
      }
      return pts;
    };
    const L = edge(-1);
    const R = edge(1);
    g.fillStyle = FAR[0];
    g.beginPath();
    g.moveTo(...L[0]);
    for (const p of L.slice(1)) g.lineTo(...p);
    g.lineTo(0, -h);
    for (const p of [...R].reverse()) g.lineTo(...p);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(150,176,200,.13)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, -h);
    for (const p of [...R].reverse()) g.lineTo(...p);
    g.stroke();
  } else if (k === 1) {
    // A round broadleaf.
    g.fillStyle = FAR[0];
    g.fillRect(-3, -h * 0.48, 6, h * 0.48);
    canopy(g, 0, -h * 0.66, h * 0.32, h * 0.22, 14, 0.9, r, FAR);
  } else {
    // A pine's pads on a leaning trunk.
    g.strokeStyle = FAR[0];
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-10, -h * 0.5, 14, -h * 0.8);
    g.stroke();
    for (const [px, py, w] of [[-h * 0.2, -h * 0.55, h * 0.4], [h * 0.18, -h * 0.68, h * 0.44], [h * 0.08, -h * 0.86, h * 0.36]]) canopy(g, px, py, w * 0.42, w * 0.11, 6, 0.6, r, FAR);
  }
}
// Nine trees, three kinds by three heights; the low ones for over the roofs.
const FAR_H = [[290, 230, 180], [130, 115, 100]];
const farSprite = (k, i, low) =>
  sprite(`lvfar${k}${i}${low ? 'l' : ''}`, [-150, -FAR_H[low ? 1 : 0][i] - 40, 300, FAR_H[low ? 1 : 0][i] + 48], (g) => {
    farTree(g, seeded(8100 + k * 31 + i * 7 + (low ? 3 : 0)), k, FAR_H[low ? 1 : 0][i]);
    // Cooled into the night.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(16,28,52,.38)';
    g.fillRect(-150, -400, 300, 420);
    g.globalCompositeOperation = 'source-over';
  });
// The undergrowth along their feet: a band 400 long whose two ends are the same height, so the pieces meet without a seam.
const bandSprite = (v) =>
  sprite(`lvband${v}`, [0, LINE_FOOT - 44, 400, 56], (g) => {
    g.fillStyle = FAR[0];
    g.beginPath();
    g.moveTo(0, LINE_FOOT + 10);
    g.lineTo(0, LINE_FOOT - 22);
    for (let x = 10; x < 400; x += 10) g.lineTo(x, LINE_FOOT - 22 - Math.sin((x / 400) * Math.PI) * hash(x + v * 97) * 18);
    g.lineTo(400, LINE_FOOT - 22);
    g.lineTo(400, LINE_FOOT + 10);
    g.closePath();
    g.fill();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(16,28,52,.38)';
    g.fillRect(0, LINE_FOOT - 44, 400, 56);
  });
// Laid out in the treeline's own space (u = screen x - view.l * LINE_P), from the lift to the stair.
let farList = null;
function farTrees(road) {
  if (farList?.road === road) return farList;
  const t = road.town;
  const r = seeded(8811);
  const u0 = X0 * (1 - LINE_P);
  const u1 = (t.stair - 260) * (1 - LINE_P);
  const trees = [];
  for (let u = u0; u < u1; u += 40 + r() * 64) {
    // Over the roofs, the low trees: where this one sits mid-screen.
    const low = u / (1 - LINE_P) > t.roofs - 200;
    trees.push({ u, k: Math.floor(r() * 3), i: Math.floor(r() * 3), low, s: 0.85 + r() * 0.3 });
  }
  // Taller ones drawn first, so the near small ones lap over them.
  trees.sort((a, b) => FAR_H[b.low ? 1 : 0][b.i] * b.s - FAR_H[a.low ? 1 : 0][a.i] * a.s);
  farList = { road, trees, u0, u1 };
  return farList;
}
export function drawTreeline(g, road, view) {
  const F = farTrees(road);
  const off = view.l * LINE_P;
  for (const o of F.trees) {
    const x = o.u + off;
    if (x + 150 * o.s < view.l || x - 150 * o.s > view.l + view.w) continue;
    const c = farSprite(o.k, o.i, o.low);
    const [bx, by, bw, bh] = c.box;
    g.drawImage(c, x + bx * o.s, LINE_FOOT + by * o.s, bw * o.s, bh * o.s);
  }
  for (let u = Math.floor(F.u0 / 400) * 400; u < F.u1; u += 400) {
    const x = u + off;
    if (x + 400 < view.l || x > view.l + view.w) continue;
    stamp(g, bandSprite(Math.floor(hash(u) * 3)), x);
  }
}
