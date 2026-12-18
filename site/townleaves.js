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
import { fern } from './larchfall.js';
import { cloudPine, crown, pinePad, tuft, wood } from './towntrees.js';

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
const CEDAR = ['#102624', '#1f4038', '#3f6c58', '#7c9f84'];
const ZELK = ['#16291a', '#2c4c2c', '#587c44', '#9aae6c'];
const CAMPH = ['#11261f', '#244638', '#48745a', '#86a886'];
const MAPLE = ['#401510', '#86301a', '#cc6230', '#f0a860'];
// Warm pinks: the old ones went mauve under the night (no purple outside VI).
const CHERRY = ['#6a2c34', '#c0646a', '#f0aeac', '#ffe6dc'];
const GINKGO = ['#4c3610', '#8a661e', '#cfa038', '#f2d478'];
const BAMBOO = ['#17301c', '#34582e', '#6a8e46', '#aabf74'];
const BOX = ['#12261a', '#25462c', '#4a7044', '#86a066'];
const AZALEA = ['#14281c', '#28462e', '#4e7046', '#88a26a'];
const CAMEL = ['#0c2018', '#1a3a2a', '#386048', '#74987a'];

// ---------- Painters ----------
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

// (Dec 17: Lantern Row's own crowns are towntrees.js now; this stays for the Five Eaves and Storm Keep, which paint with it.)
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

// A Japanese black pine: a leaning, crooked trunk and limbs out to cloud-pruned pads (towntrees.js since Dec 17).
function pine(g, r, h, lean = 0.2, padW = 1) {
  footShade(g, 22);
  const pts = [[0, 0], [lean * h * 0.04 - h * 0.035, -h * 0.2], [lean * h * 0.22 + h * 0.03, -h * 0.4], [lean * h * 0.34 - h * 0.03, -h * 0.6], [lean * h * 0.55, -h * 0.8]];
  const pads = [];
  const m = 4 + Math.floor(r() * 3);
  for (let i = 0; i < m; i++) {
    const u = 0.4 + (i / m) * 0.6;
    const j = Math.min(pts.length - 1, Math.max(1, Math.round(u * (pts.length - 1))));
    const side = i % 2 ? 1 : -1;
    pads.push([pts[j][0] + side * h * (0.15 + r() * 0.15) * (1.15 - u * 0.5), pts[j][1] - h * 0.02 - r() * h * 0.06, h * (0.28 + r() * 0.12) * (1.2 - u * 0.5) * padW, j]);
  }
  pads.push([pts[4][0], pts[4][1] - 4, h * 0.27 * padW, 4]);
  cloudPine(g, r, pts, h * 0.06, pads);
}

// A Japanese cedar: a straight trunk under a tall narrow spire of drooping boughs, each a spray of hanging leaves in shade or moonlight by
// where it sits (Dec 17: the boughs were flat cut blades).
function cedar(g, r, h, hw, pal = CEDAR) {
  footShade(g, 20);
  wood(g, r, [[0, 0], [1, -h * 0.3], [-1, -h * 0.6], [0, -h * 0.93]], h * 0.05, h * 0.012, { roots: true });
  const list = [];
  for (let y = -h * 0.17; y > -h * 0.97; y -= h * (0.026 + r() * 0.018)) {
    const u = -y / h;
    const w = (hw * (1 - u) ** 0.8 + 4) * (0.72 + r() * 0.42);
    for (const side of [-1, 1]) {
      if (r() < 0.14) continue;
      const k = 0.55 + r() * 0.5;
      list.push({ x: side * w * k * 0.62, y: y + w * k * 0.2, rad: w * k * 0.6, fl: 0.42, up: side * 0.16 - 0.04 });
    }
    list.push({ x: (r() - 0.5) * w * 0.5, y: y + 3, rad: w * 0.5 + 2, fl: 0.5, up: 0.02 });
  }
  for (const c of list) tuft(g, r, c, pal, { len: 8.5, wid: 2.2, droop: 0.62, fill: 0.85 });
}

// A broadleaf: a trunk forking into limbs under masses of leaf clusters. `o.s` the leaf size, `o.bloom` [n, colours], `o.fall` [n, colours].
function broad(g, r, h, w, pal, o = {}) {
  footShade(g, w * 0.16);
  const fy = -h * (0.36 + r() * 0.08);
  const fx = (r() - 0.5) * 12;
  wood(g, r, curve(0, 0, fx, fy, (r() - 0.5) * 10, 4), h * 0.072, h * 0.05, { roots: true });
  // Round 2: a few big masses of uneven size, each one mass (`mass`), not a field of small clusters.
  const j = () => 0.85 + r() * 0.3;
  const masses = [
    [-w * 0.3 * j(), -h * 0.58 * j(), w * 0.22 * j(), h * 0.13 * j()],
    [w * 0.3 * j(), -h * 0.64, w * 0.24 * j(), h * 0.15 * j()],
    [(r() - 0.5) * w * 0.12, -h * 0.74, w * 0.36 * j(), h * 0.2 * j()],
    [(r() - 0.3) * w * 0.3, -h * 0.88, w * 0.22 * j(), h * 0.11 * j()],
  ];
  for (const [mx, my] of masses.slice(0, 3)) wood(g, r, curve(fx, fy, mx * 0.7, my + h * 0.06, (r() - 0.5) * 14, 4), h * 0.04, h * 0.015);
  for (const [mx, my, rx, ry] of masses) crown(g, r, mx, my, rx, ry, pal);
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
    // Leaf sprays (Dec 17): hanging bunches off the upper half, one always over the tip so no culm ever ends bare.
    const at = (u) => [c.x + c.bend * u + Math.sin(u * Math.PI) * c.bend * 0.3, c.top * u];
    for (let k = 0; k < 6; k++) {
      const u = k ? 0.46 + r() * 0.5 : 1;
      const [x, y] = at(u);
      const R = (15 + r() * 10) * (1.25 - u * 0.4);
      tuft(g, r, { x: x + (k ? (r() - 0.5) * 22 : 0), y: y + (k ? 4 : 2), rad: R, fl: 0.62, up: c.back ? -0.3 : 0.02 }, BAMBOO, { len: 12, wid: 1.9, droop: 0.4, fill: 0.5 });
    }
  }
}

// A clipped mound (azalea, box, camellia): leaf clusters in a dome, flowers over its top if `bloom`.
function mound(g, r, w, h, pal, bloom) {
  ell(g, 'rgba(4,6,12,.36)', 2, 0, w * 0.55, h * 0.12);
  crown(g, r, 0, -h * 0.46, w * 0.42, h * 0.38, pal);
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
  crown(g, r, 0, 3, w * 0.5, 6, IVY);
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
  for (let k = 0; k < 3; k++) fern(g, (r() - 0.5) * 8, 0, 0.7 + r() * 0.35, k % 2 ? 1 : -1);
  // In the wall's shade, not lit green (Dec 17).
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(22,32,44,.58)';
  g.fillRect(-24, -22, 48, 28);
  g.globalCompositeOperation = 'source-over';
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
    ...[2220, 2460, 2790, 3430, 6850, 7310, 7650].map((x) => [x - 96, x + 96]),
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
    // (No ginkgo or maple here since Dec 17: they stood over the cherry, two loud crowns in one.)
    empty: ['zelkova', 'pine', 'cedar', 'cedar'],
  };
  const behind = [];
  let last = '';
  for (let x = X0 + 40; x < X1 - 20; x += 150 + r() * 110) {
    // Well inside a floor (Dec 17: one at the market's end stood past the stair's top on nothing).
    const y = streetY(road, x, 70);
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
  // A shrub over each big tree's foot, where nothing else stands in front of it: the tree stands behind the street's edge, and its foot
  // showed standing on the night (Dec 17).
  for (const o of behind) {
    if (!t.houses.some((h) => o.x > h.x - 10 && o.x < h.x + h.w + 10) && !street.some((p) => Math.abs(p.x - o.x) < 30 && p.y === o.y)) {
      const k = pick(['azalea', 'box', 'camellia']);
      street.push({ k, v: Math.floor(r() * SMALL[k][0]), x: o.x, y: o.y });
    }
  }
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
    if (p.y < 400) for (let x = p.x + 40; x < p.x + p.w - 40; x += 380 + r() * 420) ferns.push({ x, y: p.y + 30 + r() * (400 - p.y), v: Math.floor(r() * 3) });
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
// Dec 17: painted by towntrees.js in a far, blue-grey ramp (they were stacked discs and a lone spire with a lit edge that read as a rock).
const FAR = ['#12203a', '#1a2d48', '#294460', '#3e5c78'];
const FAR_WOOD = { tone: ['#0c1528', '#121e34', '#1a2a44', '#26384f'], roots: true };
function farTree(g, r, k, h) {
  const o = { len: 7, wid: 3, fill: 0.7 };
  if (k === 0) {
    const w = h * 0.2;
    wood(g, r, [[0, 0], [1, -h * 0.5], [0, -h * 0.9]], 7, 2, FAR_WOOD);
    for (let u = 0.16; u < 0.99; u += 0.05) tuft(g, r, { x: (r() - 0.5) * w * 0.5, y: -h * u, rad: (w * (1 - u) ** 0.8 + 5) * (0.8 + r() * 0.35), fl: 0.5, up: -0.05 }, FAR, { ...o, droop: 0.6 });
  } else if (k === 1) {
    wood(g, r, [[0, 0], [-3, -h * 0.3], [2, -h * 0.5]], 9, 5, FAR_WOOD);
    crown(g, r, -h * 0.14, -h * 0.6, h * 0.26, h * 0.15, FAR, o);
    crown(g, r, h * 0.15, -h * 0.66, h * 0.26, h * 0.16, FAR, o);
    crown(g, r, 0, -h * 0.82, h * 0.24, h * 0.15, FAR, o);
  } else {
    const pts = [[0, 0], [-8, -h * 0.3], [4, -h * 0.55], [12, -h * 0.82]];
    wood(g, r, pts, 8, 3, FAR_WOOD);
    for (const [px, py, w] of [[-h * 0.2, -h * 0.52, h * 0.42], [h * 0.2, -h * 0.66, h * 0.44], [h * 0.06, -h * 0.87, h * 0.36]]) pinePad(g, r, px, py, w, FAR);
  }
}
// Nine trees, three kinds by three heights; the low ones for over the roofs.
const FAR_H = [[290, 230, 180], [130, 115, 100]];
const farSprite = (k, i, low) =>
  sprite(`lvfar${k}${i}${low ? 'l' : ''}`, [-150, -FAR_H[low ? 1 : 0][i] - 40, 300, FAR_H[low ? 1 : 0][i] + 48], (g) => {
    farTree(g, seeded(8100 + k * 31 + i * 7 + (low ? 3 : 0)), k, FAR_H[low ? 1 : 0][i]);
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
