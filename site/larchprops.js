// Area 5, Larchfall's square, redrawn (Dec 6, Adrian: "the chickens, the logs, the haybale and that tent all look so cheap, revamp all of
// it"; then the blacksmith, the bakery and the leather shop dressed so you know what each is from the road). Baked into larchfall.js's
// chunks under its light map, except the hens (live). Flat painted, lit from the low sun on the right: every piece has a lit edge on its
// right or top, a shade on its left or bottom, a dark gap behind it and a contact shadow. Every shape, colour and word here is mine, unseen.
import { vgrad, hgrad, TAU } from './paint.js';
import { plank, beam, logV, logH, drawStone, strap, barrel } from './larchfall.js';

const PI = Math.PI;
const LINE = 'rgba(24,15,9,.82)';
const IRON = '#2a2624';
const OAK = '#4a3222';
const WOOD = '#6a4a30';
const ell = (g, c, x, y, rx, ry, rot = 0, a0 = 0, a1 = TAU) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, a0, a1);
  g.fill();
};
const seg = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.lineCap = 'butt';
};
const shape = (g, pts, fill, stroke = null, lw = 1) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
};
// A soft line through points: straight to the first, then curves through the midpoints.
function through(g, pts, move = true) {
  if (move) g.moveTo(pts[0][0], pts[0][1]);
  else g.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  const e = pts[pts.length - 1];
  g.lineTo(e[0], e[1]);
}

// ---------- Snow lying on a top edge: lumpy crown, a cornice lip over the edge, a blue underside, now and then an icicle ----------
export function snowCap(g, x0, x1, y, t, r) {
  if (t < 0.6 || x1 - x0 < 3) return;
  const n = Math.max(2, Math.round((x1 - x0) / 7));
  const top = [];
  const bot = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const end = i === 0 || i === n;
    top.push([x, y - (end ? 0.4 : t * (0.7 + r() * 0.5))]);
    bot.push([x, y + (end ? 0.3 : 0.5 + r() * t * 0.4)]);
  }
  g.beginPath();
  through(g, top);
  through(g, bot.reverse(), false);
  g.closePath();
  g.fillStyle = '#e4eaf3';
  g.fill();
  // The underside in the blue of the sky, the crown lit warm on its right.
  g.beginPath();
  through(g, bot);
  g.strokeStyle = 'rgba(118,138,182,.75)';
  g.lineWidth = 0.8;
  g.stroke();
  g.beginPath();
  through(g, top.slice(Math.floor(n * 0.35)));
  g.strokeStyle = 'rgba(255,250,240,.95)';
  g.lineWidth = 0.8;
  g.stroke();
  for (let i = 1; i < n; i++) {
    if (r() > 0.22) continue;
    const [bx, by] = bot[i];
    const len = 2 + r() * 4;
    shape(g, [[bx - 0.9, by - 0.3], [bx + 0.9, by - 0.3], [bx + 0.1, by + len]], 'rgba(214,228,244,.9)');
  }
}

// ---------- Cordwood: split pieces stacked ends out, each its own shape (round, half, quarter), bark on its curved side ----------
const FRESH = ['#c69c69', '#bc9160', '#cfa877', '#b48a5c', '#a98a6a', '#c2a47e'];
function piece(g, x, y, R, kind, rot, tone, r) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // Centre each shape on its own middle, the pith where the tree's was.
  let px = 0;
  let py = 0;
  const path = () => {
    g.beginPath();
    if (kind === 0) g.arc(px, py, R, 0, TAU);
    else if (kind === 1) {
      g.moveTo(px - R, py);
      g.arc(px, py, R, PI, TAU);
      g.closePath();
    } else {
      g.moveTo(px, py);
      g.arc(px, py, R * 1.2, -PI / 2, 0);
      g.closePath();
    }
  };
  if (kind === 1) py = R * 0.42;
  if (kind === 2) [px, py] = [-R * 0.5, R * 0.5];
  path();
  g.lineJoin = 'round';
  g.lineWidth = 2.4;
  g.strokeStyle = '#1a110a';
  g.stroke();
  g.fillStyle = tone;
  g.fill();
  g.save();
  g.clip();
  // Heartwood, rings round the pith, one check out from it.
  ell(g, 'rgba(150,92,44,.3)', px, py, R * 0.55, R * 0.55);
  g.strokeStyle = 'rgba(112,72,40,.45)';
  g.lineWidth = 0.5;
  for (const k of [0.28, 0.52, 0.76]) {
    g.beginPath();
    g.arc(px, py, R * k, 0, TAU);
    g.stroke();
  }
  const ca = kind === 2 ? -PI / 4 + (r() - 0.5) : kind === 1 ? -PI / 2 + (r() - 0.5) * 1.6 : r() * TAU;
  seg(g, 'rgba(46,26,12,.75)', 0.7, [[px, py], [px + Math.cos(ca) * R * 0.9, py + Math.sin(ca) * R * 0.9]]);
  // The bark on its curved side.
  g.strokeStyle = '#4a3020';
  g.lineWidth = 1.9;
  g.beginPath();
  if (kind === 0) g.arc(px, py, R - 0.7, 0, TAU);
  else if (kind === 1) g.arc(px, py, R - 0.7, PI, TAU);
  else g.arc(px, py, R * 1.2 - 0.7, -PI / 2, 0);
  g.stroke();
  // The sun up and right in the world, whatever way the piece lies.
  const dx = Math.cos(rot) * 0.7 - Math.sin(rot) * 0.7;
  const dy = -Math.sin(rot) * 0.7 - Math.cos(rot) * 0.7;
  const gr = g.createLinearGradient(-dx * R, -dy * R, dx * R, dy * R);
  gr.addColorStop(0, 'rgba(24,12,6,.42)');
  gr.addColorStop(0.5, 'rgba(24,12,6,0)');
  gr.addColorStop(1, 'rgba(255,232,196,.34)');
  g.fillStyle = gr;
  g.fillRect(-R * 1.6, -R * 1.6, R * 3.2, R * 3.2);
  g.restore();
  g.restore();
}
// A stack from x0 to x1 on the ground at yb, `rows` high; `o.rad` the pieces' size, `o.ragged` how uneven its top row is. Returns the top.
export function cordwood(g, x0, x1, yb, rows, r, o = {}) {
  const R0 = o.rad ?? 6;
  const rh = R0 * 1.78;
  const top = yb - rows * rh;
  // The dark between the pieces, so nothing behind shows through.
  g.beginPath();
  g.roundRect(x0 + 1, top + rh * 0.35, x1 - x0 - 2, yb - top - rh * 0.35, 3);
  g.fillStyle = '#1c130c';
  g.fill();
  for (let row = 0; row < rows; row++) {
    const yc = yb - R0 * 0.95 - row * rh;
    const last = row === rows - 1;
    let x = x0 + R0 * (row % 2 ? 1.5 : 1) + r() * 1.5;
    const end = last ? x1 - R0 - r() * (x1 - x0) * (o.ragged ?? 0.25) : x1 - R0 * 0.8;
    while (x < end) {
      const R = R0 * (0.78 + r() * 0.42);
      const k = r();
      piece(g, x, yc + (r() - 0.5) * 1.6, R, k < 0.25 ? 0 : k < 0.65 ? 1 : 2, r() * TAU, FRESH[Math.floor(r() * FRESH.length)], r);
      x += R * 1.72 + r() * 1.2;
    }
  }
  return top;
}

// ---------- The chopping block: a broad stump on its roots, end grain on top cut to pieces by the axe, chips round its foot ----------
export const BLOCK_H = 18;
export function chopBlock(g, x, y, r) {
  ell(g, 'rgba(10,8,14,.34)', x + 1, y + 0.5, 19, 2.6);
  const h = BLOCK_H;
  // The roots flaring into the ground.
  for (const [rx, d] of [[-13, -1], [12, 1], [-4, -1], [6, 1]]) shape(g, [[x + rx - 3 * d, y - 6], [x + rx + 7 * d, y + 0.5], [x + rx - 2 * d, y + 0.8]], '#3a281a', LINE, 0.6);
  g.beginPath();
  g.moveTo(x - 14, y + 0.6);
  g.quadraticCurveTo(x - 11, y - 6, x - 12, y - h);
  g.lineTo(x + 12, y - h);
  g.quadraticCurveTo(x + 11, y - 6, x + 14.5, y + 0.6);
  g.closePath();
  g.fillStyle = hgrad(g, x - 14, x + 14, [[0, '#251810'], [0.4, '#4e3624'], [0.78, '#7a5a3a'], [1, '#55392a']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  // Bark in long furrows, lit ones on the sun's side.
  for (let k = 0; k < 8; k++) {
    const bx = x - 10 + k * 3 + (r() - 0.5);
    seg(g, k > 4 ? 'rgba(255,220,170,.22)' : 'rgba(14,8,4,.5)', 0.7, [[bx, y - h + 2], [bx + (r() - 0.5) * 2, y - h * 0.5], [bx + (bx - x) * 0.12, y - 1]]);
  }
  // The top: end grain, rings, the axe's cuts, the bark's rim.
  ell(g, '#2a1c12', x, y - h, 12.6, 4);
  ell(g, '#b08a5e', x, y - h, 11.4, 3.3);
  g.strokeStyle = 'rgba(112,72,40,.45)';
  g.lineWidth = 0.5;
  for (const k of [0.3, 0.6, 0.85]) {
    g.beginPath();
    g.ellipse(x - 1, y - h + 0.2, 11.4 * k, 3.3 * k, 0, 0, TAU);
    g.stroke();
  }
  for (let k = 0; k < 5; k++) {
    const cx = x - 7 + k * 3.4 + r() * 1.5;
    seg(g, 'rgba(36,20,10,.8)', 0.8, [[cx - 1.6, y - h - 1.6 + r()], [cx + 1.6, y - h + 1.4 - r()]]);
  }
  ell(g, 'rgba(255,236,200,.35)', x + 4, y - h - 1.2, 5, 1, 0, PI, TAU);
  // A round waiting its turn, lying at the foot; chips everywhere.
  logH(g, x + 13, x + 27, y - 5, 5, r);
  for (let k = 0; k < 16; k++) {
    const cx = x - 22 + r() * 48;
    const a = r() * PI;
    shape(g, [[cx, y - 0.6], [cx + Math.cos(a) * 2.6, y - 0.6 - Math.abs(Math.sin(a)) * 1.2], [cx + 1.2, y + 0.4]], r() < 0.6 ? '#d6b484' : '#a8845a');
  }
}

// ---------- The market stall (x its left end): a timber frame, a striped canvas awning under snow, a counter of the village's goods ----------
const RED = ['#8e3a2a', '#6e2a1e'];
const CREAM = ['#e2d6bc', '#b8aa8c'];
export function stall(g, x, y, r, sn) {
  ell(g, 'rgba(10,8,14,.3)', x + 56, y + 0.5, 66, 3);
  // The back: two rear posts and a curtain of dark cloth, so the stall has an inside.
  for (const px of [x + 8, x + 100]) logV(g, px, y - 92, y - 30, 4);
  g.beginPath();
  g.moveTo(x + 8, y - 88);
  for (let k = 0; k <= 8; k++) g.lineTo(x + 8 + k * 12, y - 88 + (k % 2) * 1.5);
  g.lineTo(x + 104, y - 34);
  g.lineTo(x + 8, y - 34);
  g.closePath();
  g.fillStyle = hgrad(g, x + 8, x + 104, [[0, '#2e1a14'], [0.7, '#4a2a1e'], [1, '#3a2018']]);
  g.fill();
  for (let k = 1; k < 8; k++) seg(g, k % 2 ? 'rgba(10,4,2,.45)' : 'rgba(255,200,160,.08)', 2.2, [[x + 8 + k * 12, y - 86], [x + 9 + k * 12, y - 35]]);
  // Strings of garlic and dried sausage on the back rail.
  beam(g, x + 6, y - 82, x + 106, y - 82, 3, OAK);
  for (let k = 0; k < 5; k++) {
    const hx = x + 20 + k * 17;
    seg(g, '#8a7a5a', 0.6, [[hx, y - 82], [hx, y - 76]]);
    if (k % 2) for (let j = 0; j < 4; j++) ell(g, j % 2 ? '#6e2a1e' : '#7e3424', hx + (j % 2) * 1.4, y - 74 + j * 4.2, 2, 2.6);
    else for (let j = 0; j < 4; j++) {
      ell(g, '#3a2c20', hx, y - 74 + j * 4, 2.8, 2.4);
      ell(g, '#e8dcc4', hx, y - 74.3 + j * 4, 2.3, 2);
      seg(g, 'rgba(160,140,110,.8)', 0.4, [[hx, y - 76 + j * 4], [hx, y - 72.5 + j * 4]]);
    }
  }
  // The counter: a box of boards, its top seen from above, its right end in shade, a pelt draped over its front.
  plank(g, x + 2, y - 34, 108, 34, '#5a3c26');
  for (let k = 1; k < 7; k++) seg(g, 'rgba(14,8,4,.55)', 0.8, [[x + 2 + k * 15.4, y - 32], [x + 2 + k * 15.4, y - 1]]);
  g.fillStyle = vgrad(g, y - 34, y, [[0, 'rgba(10,6,4,.35)'], [0.3, 'rgba(10,6,4,0)'], [1, 'rgba(10,6,4,.3)']]);
  g.fillRect(x + 2, y - 34, 108, 34);
  shape(g, [[x + 110, y - 34], [x + 115, y - 38], [x + 115, y - 3], [x + 110, y]], '#3a2618', LINE, 0.7);
  shape(g, [[x - 1, y - 34], [x + 4, y - 40], [x + 116, y - 40], [x + 113, y - 34]], '#8a6646', LINE, 0.7);
  seg(g, 'rgba(255,228,190,.4)', 0.8, [[x + 5, y - 39.4], [x + 115, y - 39.4]]);
  // A grey wolf skin over the counter's front, legs hanging.
  g.beginPath();
  g.moveTo(x + 58, y - 35);
  g.quadraticCurveTo(x + 76, y - 37, x + 96, y - 35);
  g.lineTo(x + 98, y - 22);
  g.lineTo(x + 94, y - 14);
  g.lineTo(x + 90, y - 21);
  g.quadraticCurveTo(x + 78, y - 18, x + 66, y - 21);
  g.lineTo(x + 62, y - 13);
  g.lineTo(x + 58, y - 21);
  g.closePath();
  g.fillStyle = hgrad(g, x + 58, x + 98, [[0, '#6a6460'], [0.6, '#9a948a'], [1, '#7a746c']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.stroke();
  // Fur, not cloth: a dark spine down its middle, tufts along every hanging edge, the guard hairs lit on the sun's side.
  ell(g, 'rgba(40,34,30,.45)', x + 78, y - 30, 14, 3.2);
  g.strokeStyle = 'rgba(70,64,60,.8)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 18; k++) {
    const fx = x + 59 + k * 2.2;
    const fy = k < 3 || k > 15 ? y - 20 : y - 20 + Math.sin(k * 1.7) * 1.4;
    g.moveTo(fx, fy - 2);
    g.lineTo(fx + (r() - 0.5) * 2, fy + 2.4 + r() * 1.6);
  }
  g.stroke();
  g.strokeStyle = 'rgba(232,226,214,.55)';
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const fx = x + 76 + k * 2;
    g.moveTo(fx, y - 34);
    g.lineTo(fx + 1.2, y - 30 - r() * 2);
  }
  g.stroke();
  // The goods on the counter, left to right: cheese wheels and a cut one, a basket of round loaves, honey jars, a crate of apples, a scale.
  const cy = y - 38;
  for (const [cx, w] of [[x + 12, 9], [x + 22, 8]]) {
    ell(g, '#5a3c14', cx, cy - 3, w + 0.8, 5);
    g.fillStyle = vgrad(g, cy - 8, cy, [[0, '#e6b84e'], [1, '#a87a26']]);
    g.beginPath();
    g.roundRect(cx - w, cy - 7, w * 2, 7, 2);
    g.fill();
    ell(g, '#f0d07a', cx, cy - 7, w, 2.2);
  }
  ell(g, '#f0d07a', x + 17, cy - 13, 7, 2);
  shape(g, [[x + 10, cy - 13], [x + 24, cy - 13], [x + 23, cy - 8], [x + 11, cy - 8]], '#d8a840', LINE, 0.5);
  shape(g, [[x + 17, cy - 13], [x + 24, cy - 13], [x + 22, cy - 15]], '#fae2a0');
  // The basket.
  shape(g, [[x + 32, cy - 10], [x + 54, cy - 10], [x + 51, cy], [x + 35, cy]], '#8a6a3a', LINE, 0.7);
  for (let k = 0; k < 3; k++) seg(g, 'rgba(40,24,10,.55)', 0.6, [[x + 33 + k * 0.6, cy - 7 + k * 3], [x + 53 - k * 0.6, cy - 7 + k * 3]]);
  for (const [lx, ly] of [[x + 38, cy - 12], [x + 46, cy - 13], [x + 42, cy - 16], [x + 50, cy - 11]]) {
    ell(g, '#4a2a12', lx, ly, 5, 3.6);
    ell(g, '#b8783a', lx, ly - 0.4, 4.4, 3);
    seg(g, 'rgba(255,226,170,.65)', 0.6, [[lx - 1.6, ly - 1.4], [lx + 1.8, ly - 2]]);
  }
  // Honey: two jars, cloth tied over their mouths.
  for (const jx of [x + 60, x + 68]) {
    g.beginPath();
    g.roundRect(jx - 3.4, cy - 10, 6.8, 10, 1.6);
    g.fillStyle = '#b8741e';
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.6;
    g.stroke();
    seg(g, 'rgba(255,220,140,.7)', 0.8, [[jx + 1.8, cy - 8], [jx + 1.8, cy - 2]]);
    shape(g, [[jx - 4.2, cy - 10], [jx + 4.2, cy - 10], [jx + 3, cy - 13], [jx - 3, cy - 13]], '#e2d6bc', LINE, 0.5);
    seg(g, '#8e3a2a', 0.7, [[jx - 3.6, cy - 10.6], [jx + 3.6, cy - 10.6]]);
  }
  // The apples.
  plank(g, x + 76, cy - 8, 18, 8, '#7a5a38');
  for (let k = 0; k < 6; k++) {
    const ax = x + 79 + (k % 3) * 5.4 + (k > 2 ? 2.6 : 0);
    const ay = cy - 9 - (k > 2 ? 3 : 0);
    ell(g, '#5a1610', ax, ay, 2.8, 2.6);
    ell(g, k % 2 ? '#b8382a' : '#a8442a', ax, ay - 0.2, 2.3, 2.1);
    ell(g, 'rgba(255,220,190,.6)', ax + 0.8, ay - 0.9, 0.7, 0.5);
  }
  // A brass scale on its post.
  seg(g, '#5a4020', 1.2, [[x + 102, cy], [x + 102, cy - 18]]);
  seg(g, '#c9a04a', 1, [[x + 96, cy - 17], [x + 108, cy - 18]]);
  for (const [px, py] of [[x + 96, cy - 17], [x + 108, cy - 18]]) {
    seg(g, 'rgba(200,170,90,.7)', 0.4, [[px, py], [px - 2.4, py + 6], [px + 2.4, py + 6], [px, py]]);
    ell(g, '#b08a3a', px, py + 6.4, 3, 0.9);
  }
  // The front posts, the beam the awning hangs from.
  for (const px of [x - 2, x + 108]) logV(g, px, y - 98, y + 1, 5.5);
  plank(g, x - 6, y - 98, 124, 5, OAK);
  // The awning: its top falls toward you from the back rail (seen from above), canvas in red and cream stripes, under snow; the
  // scalloped valance hangs off its front edge.
  const back = y - 112;
  const front = y - 96;
  const N = 9;
  const W0 = 118;
  const W1 = 132;
  for (let k = 0; k < N; k++) {
    const u0 = k / N;
    const u1 = (k + 1) / N;
    const bx0 = x - 4 + u0 * W0;
    const bx1 = x - 4 + u1 * W0;
    const fx0 = x - 11 + u0 * W1;
    const fx1 = x - 11 + u1 * W1;
    const c = k % 2 ? CREAM : RED;
    shape(g, [[bx0, back], [bx1, back], [fx1, front], [fx0, front]], c[0]);
    // Each panel sags a little between its seams: shade on its left.
    shape(g, [[bx0, back], [bx0 + 2.4, back], [fx0 + 3, front], [fx0, front]], 'rgba(20,8,4,.22)');
  }
  shape(g, [[x - 4, back], [x + 114, back], [x + 121, front], [x - 11, front]], null, LINE, 0.8);
  // The valance: scallops in the same stripes.
  for (let k = 0; k < N; k++) {
    const fx0 = x - 11 + (k / N) * W1;
    const fx1 = x - 11 + ((k + 1) / N) * W1;
    const c = k % 2 ? CREAM : RED;
    g.beginPath();
    g.moveTo(fx0, front);
    g.lineTo(fx1, front);
    g.lineTo(fx1, front + 7);
    g.quadraticCurveTo((fx0 + fx1) / 2, front + 14, fx0, front + 7);
    g.closePath();
    g.fillStyle = vgrad(g, front, front + 12, [[0, c[0]], [1, c[1]]]);
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.6;
    g.stroke();
    // Its hem, a gold cord.
    g.beginPath();
    g.moveTo(fx1, front + 7);
    g.quadraticCurveTo((fx0 + fx1) / 2, front + 14, fx0, front + 7);
    g.strokeStyle = 'rgba(200,160,74,.8)';
    g.lineWidth = 0.7;
    g.stroke();
  }
  seg(g, 'rgba(255,230,200,.35)', 0.8, [[x - 10, front + 0.6], [x + 120, front + 0.6]]);
  g.fillStyle = 'rgba(10,6,4,.4)';
  g.fillRect(x - 2, front + 8, 114, 3);
  // The snow on the canvas: most of the top, its front edge lumpy over the valance's seam.
  if (sn > 0.3) {
    g.beginPath();
    g.moveTo(x - 2, back + 1);
    g.lineTo(x + 112, back + 1);
    const pts = [];
    for (let k = 0; k <= 12; k++) pts.push([x + 119 - (k / 12) * 128, front - 2.5 + (k % 2 ? 1.6 : -0.6) + r() * 1.2]);
    through(g, pts, false);
    g.closePath();
    g.fillStyle = vgrad(g, back, front, [[0, '#c8d2e2'], [1, '#e8eef6']]);
    g.fill();
    g.beginPath();
    through(g, pts);
    g.strokeStyle = 'rgba(255,252,246,.95)';
    g.lineWidth = 0.9;
    g.stroke();
  }
  // Under it, on the ground: a sack of meal and a basket of turnips.
  g.beginPath();
  g.moveTo(x + 116, y);
  g.quadraticCurveTo(x + 113, y - 12, x + 118, y - 17);
  g.lineTo(x + 124, y - 17);
  g.quadraticCurveTo(x + 130, y - 12, x + 127, y);
  g.closePath();
  g.fillStyle = hgrad(g, x + 113, x + 130, [[0, '#8a7a5a'], [0.65, '#d2c29c'], [1, '#a89670']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.stroke();
  seg(g, '#6a5030', 0.9, [[x + 117, y - 15], [x + 125, y - 15]]);
}

// ---------- The hay wagon (x its middle): staked sideboards, big spoked wheels, a heap of hay, a fork stuck in it ----------
function wheel(g, cx, cy, R, r, far = false) {
  g.save();
  if (far) g.globalAlpha = 0.85;
  // The iron tyre, the felloes inside it, spokes to the hub.
  ell(g, '#1a1612', cx, cy, R + 0.6, R + 0.6);
  ell(g, far ? '#2a2420' : '#3a3632', cx, cy, R, R);
  ell(g, far ? '#3a2818' : '#5e4228', cx, cy, R - 1.8, R - 1.8);
  ell(g, '#1a120c', cx, cy, R - 4.6, R - 4.6);
  const n = 10;
  const a0 = r() * 0.6;
  for (let k = 0; k < n; k++) {
    const a = a0 + (k * TAU) / n;
    const lit = Math.cos(a) > 0.2 && Math.sin(a) < 0.3;
    seg(g, '#1a120c', 2.6, [[cx + Math.cos(a) * 3, cy + Math.sin(a) * 3], [cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)]]);
    seg(g, far ? '#4a3220' : lit ? '#9a7650' : '#6e4e32', 1.5, [[cx + Math.cos(a) * 3, cy + Math.sin(a) * 3], [cx + Math.cos(a) * (R - 4.2), cy + Math.sin(a) * (R - 4.2)]]);
  }
  if (!far) {
    g.strokeStyle = 'rgba(255,232,200,.4)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(cx, cy, R - 0.4, -1.3, 0.5);
    g.stroke();
    g.strokeStyle = 'rgba(255,220,180,.25)';
    g.beginPath();
    g.arc(cx, cy, R - 2.4, -1.2, 0.4);
    g.stroke();
  }
  ell(g, '#1a1410', cx, cy, 4.6, 4.6);
  ell(g, '#5a3e28', cx, cy, 3.6, 3.6);
  ell(g, '#3a3632', cx, cy, 2, 2);
  ell(g, 'rgba(255,236,210,.5)', cx + 0.7, cy - 0.8, 0.8, 0.8);
  g.restore();
}
function hayHeap(g, x, y0, w, h, r, sn) {
  const n = 16;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = PI + (i / n) * PI;
    const b = i === 0 || i === n ? 1 : 1 + (r() - 0.5) * 0.14;
    pts.push([x + Math.cos(a) * w * b, y0 + Math.sin(a) * h * b * (0.8 + 0.2 * Math.abs(Math.cos(a)))]);
  }
  const path = () => {
    g.beginPath();
    through(g, pts);
    g.closePath();
  };
  path();
  g.fillStyle = '#5a4416';
  g.save();
  g.translate(-1, 1.5);
  g.fill();
  g.restore();
  path();
  g.fillStyle = '#b8943e';
  g.fill();
  g.save();
  path();
  g.clip();
  ell(g, 'rgba(92,64,18,.55)', x - w * 0.62, y0 + 2, w * 0.66, h * 0.92);
  ell(g, 'rgba(110,80,24,.35)', x, y0 + 4, w * 1.1, h * 0.3);
  ell(g, 'rgba(238,212,128,.75)', x + w * 0.22, y0 - h * 0.72, w * 0.56, h * 0.34, -0.15);
  ell(g, 'rgba(255,236,170,.4)', x + w * 0.32, y0 - h * 0.8, w * 0.3, h * 0.16, -0.15);
  // Strands along the heap's curve, light on the crown, dark in the shade.
  const ink = [[], [], []];
  for (let k = 0; k < 190; k++) {
    const a = PI + r() * PI;
    const d = Math.sqrt(r());
    const px = x + Math.cos(a) * w * d;
    const py = y0 + Math.sin(a) * h * d * 0.95;
    const t = a + PI / 2 + (r() - 0.5) * 0.7;
    const len = 3 + r() * 4;
    const k3 = px > x - w * 0.1 && py < y0 - h * 0.45 ? 0 : px < x - w * 0.35 || py > y0 - h * 0.15 ? 2 : 1;
    ink[k3].push([px, py, px + Math.cos(t) * len, py + Math.sin(t) * len]);
  }
  for (const [k3, col] of [[0, 'rgba(255,240,180,.7)'], [1, 'rgba(120,86,28,.5)'], [2, 'rgba(60,40,10,.55)']]) {
    g.strokeStyle = col;
    g.lineWidth = 0.6;
    g.beginPath();
    for (const [a, b, c, d] of ink[k3]) {
      g.moveTo(a, b);
      g.quadraticCurveTo((a + c) / 2 + 0.8, (b + d) / 2 - 0.8, c, d);
    }
    g.stroke();
  }
  g.restore();
  // Wisps off the edge.
  g.strokeStyle = '#c8a24a';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 1; i < n; i++) {
    const [px, py] = pts[i];
    const a = PI + (i / n) * PI;
    for (let k = 0; k < 2; k++) {
      const t = a + (r() - 0.5) * 0.9;
      g.moveTo(px - Math.cos(a) * 2, py - Math.sin(a) * 2);
      g.lineTo(px + Math.cos(t) * (3 + r() * 4), py + Math.sin(t) * (3 + r() * 4));
    }
  }
  g.stroke();
  // Snow on its crown.
  if (sn > 0.3) {
    const top = pts.filter(([px, py]) => py < y0 - h * 0.62);
    if (top.length > 2) {
      g.beginPath();
      through(g, top.map(([px, py]) => [px, py - 1.6]));
      through(g, top.slice().reverse().map(([px, py], i, A) => [px, py + 3 + Math.sin((i / (A.length - 1)) * PI) * 5 + r() * 2]), false);
      g.closePath();
      g.fillStyle = '#e4eaf3';
      g.fill();
      g.beginPath();
      through(g, top.slice(Math.floor(top.length / 2)).map(([px, py]) => [px, py - 1.6]));
      g.strokeStyle = 'rgba(255,252,244,.95)';
      g.lineWidth = 0.8;
      g.stroke();
    }
  }
}
export function wagon(g, x, y, r, sn) {
  ell(g, 'rgba(10,8,14,.32)', x + 6, y + 0.6, 66, 3);
  // The far wheels, then the shafts on the ground with a stone at their ends.
  wheel(g, x - 26, y - 19, 15, r, true);
  wheel(g, x + 38, y - 19, 15, r, true);
  beam(g, x + 46, y - 24, x + 92, y - 2, 3.6, OAK);
  beam(g, x + 50, y - 27, x + 96, y - 4, 3, '#3a2818');
  drawStone(g, x + 88, y - 5, 12, 6, [116, 112, 104], r);
  // The hay: one heap over the sideboards, its shade low on the left, its crown lit, strands laid along its curve, wisps off its edge.
  hayHeap(g, x, y - 46, 62, 52, r, sn);
  // The fork, stuck in at a lean.
  beam(g, x + 26, y - 80, x + 44, y - 128, 2.4, '#9a7a52');
  seg(g, '#1a1612', 1.1, [[x + 23, y - 80], [x + 26, y - 74]]);
  // The bed: three boards with a dark seam, stakes up past them holding the hay, iron straps on each.
  plank(g, x - 60, y - 48, 120, 24, '#6a4a30');
  for (let k = 1; k < 3; k++) seg(g, 'rgba(14,8,4,.6)', 0.9, [[x - 59, y - 48 + k * 8], [x + 59, y - 48 + k * 8]]);
  g.fillStyle = vgrad(g, y - 48, y - 24, [[0, 'rgba(255,226,186,.12)'], [1, 'rgba(10,6,4,.3)']]);
  g.fillRect(x - 60, y - 48, 120, 24);
  for (const sx of [x - 58, x - 30, x, x + 30, x + 54]) {
    plank(g, sx, y - 60, 4.6, 38, '#5a3c24', true);
    strap(g, sx - 1, sx + 5.6, y - 43);
    strap(g, sx - 1, sx + 5.6, y - 29);
  }
  // Wisps hanging over the boards and lying on the ground under them.
  g.strokeStyle = '#c4a04a';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 14; k++) {
    const wx = x - 52 + r() * 104;
    g.moveTo(wx, y - 49);
    g.quadraticCurveTo(wx + (r() - 0.5) * 4, y - 44, wx + (r() - 0.5) * 6, y - 38 - r() * 6);
  }
  for (let k = 0; k < 10; k++) {
    const wx = x - 50 + r() * 100;
    g.moveTo(wx, y - 0.4);
    g.lineTo(wx + 4 + r() * 4, y - 0.6 - r());
  }
  g.stroke();
  // The axle's shade under the bed, the near wheels.
  g.fillStyle = 'rgba(8,6,10,.5)';
  g.fillRect(x - 56, y - 24, 112, 4);
  wheel(g, x - 32, y - 17, 17, r);
  wheel(g, x + 32, y - 17, 17, r);
}

// ---------- Hens (live): plump, a fan of tail feathers, a scalloped wing, hackles, comb and wattle; they walk, peck and scratch ----------
// Each hen's day: walk, peck three times, scratch twice, walk, stand and look. `henAt` where she is and what she's doing.
const HEN_T = 9000;
export function henAt(home, now, i) {
  const t = now + i * 2900;
  const p = ((t % HEN_T) + HEN_T) % HEN_T / HEN_T;
  const walked = Math.floor(t / HEN_T) * 0.46 + Math.min(p, 0.28) + Math.max(0, Math.min(p, 0.84) - 0.66);
  const d = (walked * HEN_T) / 1000 * 13;
  const act = p < 0.28 || (p > 0.66 && p < 0.84) ? 'walk' : p < 0.52 ? 'peck' : p < 0.66 ? 'scratch' : 'look';
  return { x: home + 24 * Math.sin(d / 24 + i), f: Math.cos(d / 24 + i) >= 0 ? 1 : -1, act, u: p, d };
}
export function henDraw(g, x, y, f, now, i, col, act = 'peck') {
  const [body, wing, tail, hackle = wing, speck = null] = col;
  let peck = 0;
  let stepA = 0;
  let kick = 0;
  let bob = 0;
  if (act === 'walk') {
    stepA = Math.sin(now / 95 + i);
    bob = Math.sin(now / 95 + i) * 1.4;
  } else if (act === 'peck') peck = Math.max(0, Math.sin(now / 300 + i * 2.1)) ** 4;
  else if (act === 'scratch') kick = Math.max(0, Math.sin(now / 140 + i)) ** 2;
  else bob = Math.sin(now / 900 + i) * 0.8;
  const tilt = peck * 0.32;
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  ell(g, 'rgba(10,8,14,.3)', 0, 0.4, 8.5, 1.6);
  // Legs: yellow shanks, three toes forward, one back; the scratching foot rakes back.
  const leg = (hx, fx, lift) => {
    seg(g, '#1a120a', 1.9, [[hx, -5], [fx, -lift]]);
    seg(g, '#d89a28', 1.1, [[hx, -5], [fx, -lift]]);
    for (const [tx, ty] of [[2.6, 0.6], [1.6, 0.9], [-1.6, 0.4]]) seg(g, '#c88a22', 0.7, [[fx, -lift], [fx + tx, -lift + ty]]);
  };
  leg(-1.2, -1.6 + stepA * 1.8 - kick * 4, Math.max(0, -stepA) * 1.6 + kick * 1.4);
  leg(1.6, 1.8 - stepA * 1.8, Math.max(0, stepA) * 1.6);
  if (kick > 0.3) for (let k = 0; k < 3; k++) ell(g, k % 2 ? '#e6ecf4' : '#8a7458', -7 - k * 2.6 - kick * 3, -1.5 - k * 1.2 * kick, 0.7, 0.6);
  g.rotate(tilt);
  // The tail: a fan of feathers up and back.
  for (const [tx, ty, w] of [[-13.4, -17, 2.8], [-11.6, -20, 3], [-14.6, -13.6, 2.6]]) {
    g.beginPath();
    g.moveTo(-6, -11);
    g.quadraticCurveTo(tx + 1, ty + 1 - w, tx, ty);
    g.quadraticCurveTo(tx + 3, ty + w + 2, -5, -7);
    g.closePath();
    g.fillStyle = tail;
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.55;
    g.stroke();
  }
  // The body: an egg, breast forward; its belly shaded, its back lit.
  g.beginPath();
  g.moveTo(-8.4, -8);
  g.bezierCurveTo(-8.6, -13, -3, -15.2, 2.5, -14);
  g.bezierCurveTo(7.6, -13.4, 9.4, -9, 7, -6);
  g.bezierCurveTo(5, -3, -2, -2.4, -5.6, -4);
  g.bezierCurveTo(-7.6, -4.8, -8.4, -6.4, -8.4, -8);
  g.closePath();
  g.fillStyle = body;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(30,18,12,.28)', 0, -2.6, 9, 3.6);
  ell(g, 'rgba(255,244,222,.3)', 1.6, -13.4, 6, 2);
  if (speck) for (let k = 0; k < 9; k++) ell(g, speck, -6 + ((k * 37) % 13), -12 + ((k * 23) % 8), 0.6, 0.45);
  g.restore();
  g.strokeStyle = LINE;
  g.lineWidth = 0.6;
  g.stroke();
  // The wing folded on her side, its flight feathers scalloped at the back.
  g.beginPath();
  g.moveTo(4.4, -11.4);
  g.quadraticCurveTo(-1, -12.6, -6.2, -9.4);
  g.quadraticCurveTo(-5.2, -7.6, -6, -6.6);
  g.quadraticCurveTo(-4.4, -6.4, -3.8, -5.6);
  g.quadraticCurveTo(-2, -5.8, -1.4, -5.2);
  g.quadraticCurveTo(3.4, -6.4, 4.4, -11.4);
  g.closePath();
  g.fillStyle = wing;
  g.fill();
  g.strokeStyle = 'rgba(24,15,9,.6)';
  g.lineWidth = 0.5;
  g.stroke();
  seg(g, 'rgba(255,240,214,.4)', 0.6, [[3.6, -11], [-2, -11.2]]);
  seg(g, 'rgba(24,15,9,.35)', 0.4, [[1, -9.6], [-3.6, -7.4]]);
  // Neck and head: down to the ground when she pecks.
  const hx = 6.2 + peck * 5 + bob * 0.8;
  const hy = -15.6 + peck * 13.4;
  seg(g, hackle, 4.6, [[3.6, -12], [hx - 0.8, hy + 1]]);
  for (let k = 0; k < 4; k++) {
    const u = k / 3;
    const nx = 3.4 + (hx - 4.2) * u;
    const ny = -11.4 + (hy + 2 + 11.4) * u;
    shape(g, [[nx - 1.6, ny - 1], [nx + 1.6, ny - 1], [nx - 0.6, ny + 3]], hackle, 'rgba(24,15,9,.45)', 0.4);
  }
  ell(g, LINE, hx, hy, 3.2, 3.1);
  ell(g, hackle, hx, hy, 2.7, 2.6);
  ell(g, '#c43a2a', hx + 1.2, hy + 0.2, 1.4, 1.5);
  // Comb, wattle, beak, eye.
  for (let k = 0; k < 4; k++) ell(g, '#c8302a', hx - 1.8 + k * 1.3, hy - 2.8 - (k === 1 || k === 2 ? 0.6 : 0), 0.95, 1.2);
  ell(g, '#b02820', hx + 2, hy + 2.8, 0.9, 1.4);
  shape(g, [[hx + 2.4, hy - 0.8], [hx + 5.4, hy + 0.4], [hx + 2.4, hy + 1]], '#e2a83a', 'rgba(24,15,9,.5)', 0.4);
  ell(g, '#120c08', hx + 1.3, hy - 0.5, 0.65, 0.65);
  ell(g, 'rgba(255,255,255,.85)', hx + 1.5, hy - 0.75, 0.22, 0.22);
  g.restore();
}

// ---------- Shopfronts: a carved board with its name, cloth banners with the trade's mark, things out front ----------
// The board: oak, a dark bevel, gold letters cut in (Sora, Adrian's rule where Tourney's K would misread), iron brackets.
export function shopBoard(g, cx, y, w, h, text, small, r) {
  const x = cx - w / 2;
  for (const bx of [x + 10, x + w - 14]) {
    seg(g, IRON, 1.4, [[bx, y - 4], [bx + 2, y + 2]]);
    ell(g, '#55504a', bx, y - 4, 1, 1);
  }
  g.beginPath();
  g.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 3);
  g.fillStyle = '#1a100a';
  g.fill();
  g.beginPath();
  g.roundRect(x, y, w, h, 2.2);
  g.fillStyle = vgrad(g, y, y + h, [[0, '#4a3220'], [1, '#2e1e12']]);
  g.fill();
  for (let k = 1; k < 3; k++) seg(g, 'rgba(14,8,4,.5)', 0.6, [[x + 2, y + (h * k) / 3], [x + w - 2, y + (h * k) / 3]]);
  g.strokeStyle = 'rgba(255,226,180,.28)';
  g.lineWidth = 0.8;
  g.strokeRect(x + 2, y + 2, w - 4, h - 4);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const big = h * (small ? 0.46 : 0.58);
  const ty = y + h * (small ? 0.65 : 0.53);
  g.font = `800 ${big.toFixed(1)}px Sora, sans-serif`;
  const fit = Math.min(1, (w - 10) / Math.max(1, g.measureText(text).width));
  g.save();
  g.translate(cx, ty);
  g.scale(fit, 1);
  g.fillStyle = '#120a06';
  g.fillText(text, 0.5, 0.7);
  g.fillStyle = '#f2d68a';
  g.fillText(text, 0, 0);
  g.restore();
  if (small) {
    g.font = `700 ${(h * 0.22).toFixed(1)}px Sora, sans-serif`;
    g.fillStyle = 'rgba(236,224,196,.92)';
    g.fillText(small, cx, y + h * 0.27);
  }
  g.textAlign = 'start';
  g.textBaseline = 'alphabetic';
  // Nail heads at the corners.
  for (const [nx, ny] of [[x + 3.6, y + 3.6], [x + w - 3.6, y + 3.6], [x + 3.6, y + h - 3.6], [x + w - 3.6, y + h - 3.6]]) ell(g, '#2a2420', nx, ny, 0.9, 0.9);
  if (r) r();
}
// A banner hanging from a pole bracketed to the wall: cloth with a swallowtail, a trim, the trade's mark; its folds shaded.
export function shopBanner(g, x, y, w, h, cloth, trim, mark) {
  seg(g, IRON, 1.6, [[x - 4, y], [x + w + 4, y]]);
  ell(g, '#c9a04a', x - 4, y, 1.4, 1.4);
  ell(g, '#c9a04a', x + w + 4, y, 1.4, 1.4);
  const pts = [[x, y + 1], [x + w, y + 1], [x + w, y + h], [x + w / 2, y + h - w * 0.4], [x, y + h]];
  shape(g, pts, '#120a06');
  shape(g, pts.map(([px, py], i) => [px + (i === 0 || i === 4 ? 0.8 : i === 3 ? 0 : -0.8), py + (i < 2 ? 0.8 : -1)]), cloth);
  g.save();
  g.beginPath();
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  // Folds: soft dark and light bands down the cloth.
  for (let k = 0; k < 3; k++) {
    const fx = x + w * (0.18 + k * 0.32);
    g.fillStyle = hgrad(g, fx - w * 0.14, fx + w * 0.14, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(10,4,2,.28)'], [1, 'rgba(255,230,200,.1)']]);
    g.fillRect(fx - w * 0.14, y, w * 0.28, h);
  }
  // The trim: a gold band inside the edge and across the top.
  g.strokeStyle = trim;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + 2.4, y + 4);
  g.lineTo(x + 2.4, y + h - 3);
  g.lineTo(x + w / 2, y + h - w * 0.4 - 2.6);
  g.lineTo(x + w - 2.4, y + h - 3);
  g.lineTo(x + w - 2.4, y + 4);
  g.stroke();
  g.fillStyle = trim;
  g.fillRect(x, y + 3.6, w, 1.2);
  g.restore();
  mark(g, x + w / 2, y + h * 0.42, w * 0.34);
}
// The trades' marks, drawn in cream and gold: the smith's anvil under crossed hammers, the baker's sheaf, the leather shop's jacket.
const MARK = '#e8d6a6';
export function markAnvil(g, cx, cy, s) {
  for (const d of [-1, 1]) {
    g.save();
    g.translate(cx, cy - s * 0.5);
    g.rotate(d * 0.7);
    seg(g, '#c9a04a', s * 0.16, [[0, s * 0.2], [0, -s * 0.9]]);
    shape(g, [[-s * 0.34, -s * 0.94], [s * 0.34, -s * 0.94], [s * 0.34, -s * 0.66], [-s * 0.34, -s * 0.66]], MARK);
    g.restore();
  }
  shape(g, [[cx - s, cy], [cx + s * 0.9, cy], [cx + s * 0.6, cy + s * 0.28], [cx + s * 0.25, cy + s * 0.34], [cx + s * 0.38, cy + s * 0.72], [cx - s * 0.38, cy + s * 0.72], [cx - s * 0.25, cy + s * 0.34], [cx - s * 0.6, cy + s * 0.28], [cx - s * 0.95, cy + s * 0.12]], MARK);
}
export function markSheaf(g, cx, cy, s) {
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.13;
    seg(g, '#c9a04a', s * 0.07, [[cx + Math.sin(a) * s * 0.2, cy + s * 0.8], [cx + Math.sin(a) * s * 0.9, cy - s * 0.4]]);
    ell(g, MARK, cx + Math.sin(a) * s * 0.98, cy - s * 0.56, s * 0.1, s * 0.26, a);
  }
  seg(g, MARK, s * 0.14, [[cx - s * 0.34, cy + s * 0.2], [cx + s * 0.34, cy + s * 0.2]]);
}
export function markJacket(g, cx, cy, s) {
  shape(g, [[cx - s * 0.3, cy - s * 0.8], [cx - s * 0.95, cy - s * 0.4], [cx - s * 0.8, cy + s * 0.1], [cx - s * 0.5, cy - s * 0.1], [cx - s * 0.5, cy + s * 0.8], [cx + s * 0.5, cy + s * 0.8], [cx + s * 0.5, cy - s * 0.1], [cx + s * 0.8, cy + s * 0.1], [cx + s * 0.95, cy - s * 0.4], [cx + s * 0.3, cy - s * 0.8], [cx, cy - s * 0.3]], MARK);
  seg(g, '#5a3a22', s * 0.08, [[cx, cy - s * 0.3], [cx, cy + s * 0.8]]);
}

// ---------- The smith's wares out front ----------
const STEEL = (g, x0, x1) => hgrad(g, x0, x1, [[0, '#5e625e'], [0.35, '#d8dbd2'], [0.55, '#9ca09a'], [1, '#4a4e4a']]);
// A sword stood point down: pommel at (x, top), a leather grip, a guard, the blade with its fuller and a lit edge (sunkworks.js's make).
function sword(g, x, top, len, o = {}) {
  const w = o.w ?? 2.6;
  const gy = top + 11;
  const tip = gy + len;
  const brass = o.iron ? '#8a8478' : '#c9a04a';
  const bw = o.broad ? 1.3 : 0.8;
  shape(g, [[x - w - 1, gy], [x + w + 1, gy], [x + w * bw + 1, tip - 9], [x, tip + 1.4], [x - w - 1, tip - 7]], '#141010');
  shape(g, [[x - w, gy + 1], [x + w, gy + 1], [x + w * bw, tip - 9], [x, tip], [x - w, tip - 7]], STEEL(g, x - w, x + w));
  seg(g, 'rgba(40,44,42,.6)', 0.9, [[x, gy + 3], [x, gy + len * 0.68]]);
  seg(g, 'rgba(255,255,248,.75)', 0.6, [[x + w - 0.5, gy + 2], [x + w * 0.7, tip - 9]]);
  seg(g, '#141010', 3.4, [[x - 7, gy - 0.6], [x + 7, gy - 0.6]]);
  seg(g, brass, 2.2, [[x - 7, gy - 0.6], [x + 7, gy - 0.6]]);
  for (const d of [-1, 1]) ell(g, brass, x + d * 7.4, gy - 1.6, 1.4, 1.4);
  shape(g, [[x - 2.1, gy - 1.4], [x - 1.8, top + 2.2], [x + 1.8, top + 2.2], [x + 2.1, gy - 1.4]], '#141010');
  shape(g, [[x - 1.3, gy - 1.6], [x - 1.1, top + 2.8], [x + 1.1, top + 2.8], [x + 1.3, gy - 1.6]], '#3a2414');
  for (let yy = top + 3.6; yy < gy - 2; yy += 1.7) seg(g, 'rgba(200,150,100,.45)', 0.5, [[x - 1.2, yy + 0.8], [x + 1.2, yy - 0.2]]);
  ell(g, '#141010', x, top + 1, 2.9, 2.9);
  ell(g, brass, x, top + 1, 2.2, 2.2);
  ell(g, 'rgba(255,248,214,.7)', x + 0.7, top + 0.3, 0.7, 0.7);
}
// A sword rack (x its left end, on the ground at y): splayed feet, a notched rail the hilts hang in, a tray the points stand in;
// four blades and an axe.
export function swordRack(g, x, y, r) {
  ell(g, 'rgba(10,8,14,.32)', x + 34, y + 0.5, 40, 2.4);
  for (const px of [x + 2, x + 64]) {
    plank(g, px, y - 62, 5, 62, WOOD, true);
    plank(g, px - 6, y - 3, 17, 3, OAK);
    ell(g, '#c9a04a', px + 2.5, y - 62, 2.4, 2.4);
  }
  // A long axe leaning on the left post behind the rest.
  beam(g, x - 2, y - 1, x + 6, y - 74, 2.6, '#8a6a46');
  shape(g, [[x + 3, y - 76], [x + 12, y - 80], [x + 14, y - 66], [x + 6, y - 68]], STEEL(g, x + 3, x + 14), '#141010', 0.8);
  const blades = [[x + 14, y - 66, {}], [x + 27, y - 63, { broad: true, w: 3.2 }], [x + 40, y - 64, { w: 2.8 }], [x + 53, y - 67, { iron: true, w: 2.4 }]];
  for (const [sx, top, o] of blades) sword(g, sx, top, y - 8 - (top + 11), o);
  plank(g, x, y - 48, 70, 4.4, OAK);
  for (const [sx] of blades) shape(g, [[sx - 2.4, y - 48.4], [sx + 2.4, y - 48.4], [sx + 1.6, y - 45], [sx - 1.6, y - 45]], '#1a120a');
  plank(g, x + 1, y - 9, 68, 8, '#5a3c26');
  seg(g, 'rgba(255,226,180,.35)', 1, [[x + 2, y - 8.4], [x + 68, y - 8.4]]);
  void r;
}
// An armour stand: a cross of timber with a mail shirt on it, a helmet on top, a round shield leaning at its foot.
export function armourStand(g, x, y) {
  ell(g, 'rgba(10,8,14,.32)', x, y + 0.5, 16, 2.2);
  plank(g, x - 2, y - 66, 4, 66, OAK, true);
  plank(g, x - 13, y - 2.5, 26, 3, OAK);
  plank(g, x - 14, y - 58, 28, 3.6, WOOD);
  // The mail: rows of little rings in a coat shape, short sleeves.
  const coat = [[x - 9, y - 58], [x - 16, y - 54], [x - 15, y - 42], [x - 10, y - 44], [x - 11, y - 22], [x + 11, y - 22], [x + 10, y - 44], [x + 15, y - 42], [x + 16, y - 54], [x + 9, y - 58], [x, y - 54]];
  shape(g, coat, '#141010');
  shape(g, coat.map(([px, py]) => [px + (px > x ? -0.8 : 0.8), py + 0.6]), STEEL(g, x - 16, x + 16));
  g.save();
  g.beginPath();
  coat.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  g.strokeStyle = 'rgba(30,32,32,.5)';
  g.lineWidth = 0.5;
  for (let yy = y - 56; yy < y - 22; yy += 2.2) {
    g.beginPath();
    for (let xx = x - 16 + ((yy * 0.9) % 2.2); xx < x + 16; xx += 2.2) {
      g.moveTo(xx + 1, yy);
      g.arc(xx, yy, 1, 0, PI);
    }
    g.stroke();
  }
  g.fillStyle = vgrad(g, y - 58, y - 22, [[0, 'rgba(255,255,255,.08)'], [1, 'rgba(10,10,14,.35)']]);
  g.fillRect(x - 16, y - 58, 32, 36);
  g.restore();
  seg(g, '#5a3a22', 2, [[x - 10.6, y - 32], [x + 10.6, y - 32]]);
  ell(g, '#c9a04a', x + 3, y - 32, 1.3, 1.3);
  // The helmet: a rounded cap, a nasal bar, a brim band.
  g.beginPath();
  g.moveTo(x - 8, y - 64);
  g.quadraticCurveTo(x - 8, y - 77, x, y - 77);
  g.quadraticCurveTo(x + 8, y - 77, x + 8, y - 64);
  g.closePath();
  g.fillStyle = STEEL(g, x - 8, x + 8);
  g.fill();
  g.strokeStyle = '#141010';
  g.lineWidth = 0.9;
  g.stroke();
  seg(g, '#141010', 2.6, [[x - 8.4, y - 64.4], [x + 8.4, y - 64.4]]);
  seg(g, '#8a8478', 1.6, [[x - 8.2, y - 64.4], [x + 8.2, y - 64.4]]);
  seg(g, '#141010', 2.2, [[x + 1, y - 66], [x + 1, y - 58]]);
  seg(g, '#9a9488', 1.1, [[x + 1, y - 66], [x + 1, y - 58.6]]);
  ell(g, 'rgba(255,255,248,.6)', x + 3.6, y - 72, 1.4, 2.4, -0.4);
  // The shield at its foot, leaning back.
  ell(g, '#141010', x + 15, y - 11, 10.6, 11.6, 0.18);
  ell(g, '#6a2a1e', x + 15, y - 11, 9.4, 10.4, 0.18);
  ell(g, 'rgba(10,4,2,.3)', x + 13, y - 9, 7, 8, 0.18);
  ell(g, '#8a8478', x + 15, y - 11, 2.8, 3, 0.18);
  g.strokeStyle = '#8a8478';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(x + 15, y - 11, 9.6, 10.6, 0.18, 0, TAU);
  g.stroke();
  seg(g, 'rgba(255,240,214,.4)', 0.8, [[x + 21, y - 19], [x + 24, y - 12]]);
}
// Horseshoes nailed in a row to a board on the wall, a ring hung by them: the smith's own advertising.
export function shoeBoard(g, x, y) {
  plank(g, x, y, 46, 12, '#5a3c26');
  for (let k = 0; k < 4; k++) {
    const sx = x + 7 + k * 11;
    g.strokeStyle = '#141010';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(sx, y + 5, 3.4, 0.25, PI - 0.25, true);
    g.stroke();
    g.strokeStyle = '#7a7670';
    g.lineWidth = 1.4;
    g.stroke();
    ell(g, '#2a2420', sx, y + 1.4, 0.7, 0.7);
  }
}

// ---------- The smokehouse: soot up its logs from the eaves, hams and fish on hooks under them ----------
export function smokeDress(g, L) {
  const { h, base, top } = L;
  g.fillStyle = vgrad(g, top, top + 40, [[0, 'rgba(10,8,8,.55)'], [1, 'rgba(10,8,8,0)']]);
  g.fillRect(h.x - 6, top, h.w + 12, 40);
  const D = L.door;
  const hooks = [D.x - 9, D.x + D.w + 8];
  for (const [k, hx] of hooks.entries()) {
    seg(g, IRON, 0.8, [[hx, top + 4], [hx, top + 10]]);
    if (k === 0) {
      // A ham in its net, smoked dark.
      shape(g, [[hx - 1, top + 10], [hx + 1, top + 10], [hx + 5, top + 22], [hx + 2, top + 30], [hx - 3, top + 30], [hx - 5, top + 22]], '#5a2a18', LINE, 0.6);
      seg(g, 'rgba(255,200,150,.3)', 0.8, [[hx + 2.4, top + 14], [hx + 3.4, top + 26]]);
      for (let j = 0; j < 4; j++) seg(g, 'rgba(200,180,140,.45)', 0.4, [[hx - 4, top + 16 + j * 4], [hx + 4, top + 14 + j * 4]]);
    } else
      for (const [dx, dy] of [[-2.4, 0], [0, 1.6], [2.4, 0]]) {
        seg(g, '#8a7a5a', 0.4, [[hx, top + 10], [hx + dx, top + 12 + dy]]);
        shape(g, [[hx + dx, top + 12 + dy], [hx + dx + 1.6, top + 16 + dy], [hx + dx, top + 25 + dy], [hx + dx - 1.6, top + 16 + dy]], '#a8743a', LINE, 0.4);
        shape(g, [[hx + dx, top + 24 + dy], [hx + dx - 1.6, top + 27 + dy], [hx + dx + 1.6, top + 27 + dy]], '#7a5428');
      }
  }
  void base;
}

// ---------- A clay crock on the ground ----------
export function crock(g, x, y) {
  g.beginPath();
  g.moveTo(x - 3.4, y - 12);
  g.quadraticCurveTo(x - 9.4, y - 7, x - 4.6, y);
  g.lineTo(x + 4.6, y);
  g.quadraticCurveTo(x + 9.4, y - 7, x + 3.4, y - 12);
  g.closePath();
  g.fillStyle = hgrad(g, x - 8, x + 8, [[0, '#5a2e18'], [0.55, '#9a5632'], [0.85, '#b8703e'], [1, '#7a4024']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.7;
  g.stroke();
  seg(g, 'rgba(40,18,8,.5)', 0.7, [[x - 7, y - 6], [x + 7, y - 6]]);
  ell(g, '#3a1e10', x, y - 12, 4, 1.3);
  ell(g, '#c8844c', x, y - 12.6, 4, 0.9);
  ell(g, 'rgba(255,226,190,.4)', x + 3.4, y - 7.6, 0.9, 2.4);
}

// ---------- The trap yard, the Rise and the range (Dec 6, Adrian: "do the same here, especially the islands, so boring") ----------
// Every shape and colour mine, unseen. y is the ground the thing stands on.
const shadowAt = (g, x, y, w) => ell(g, 'rgba(10,8,16,.32)', x, y + 0.5, w, 2.6);
const STRAW = ['#d8b868', '#c8a454', '#b8923e'];
function strawBed(g, x0, x1, y, r) {
  ell(g, '#8a6a30', (x0 + x1) / 2, y, (x1 - x0) / 2, 2.4);
  for (let x = x0 + 1; x < x1 - 1; x += 1.6) seg(g, STRAW[Math.floor(r() * 3)], 0.6, [[x, y + 1], [x + (r() - 0.5) * 5, y - 1.5 - r() * 2.5]]);
}
// A row of shingles over [x0, x1] from y down h, the snow on its top.
function shingleRoof(g, x0, x1, y, h, r, sn) {
  shape(g, [[x0, y + h], [x0 + 3, y], [x1 - 3, y], [x1, y + h]], '#4a3628', LINE, 0.8);
  for (let row = 0; row < 3; row++) {
    const yy = y + (row * h) / 3;
    for (let x = x0 + 2 + (row % 2) * 3; x < x1 - 2; x += 6) {
      shape(g, [[x, yy], [x + 5.5, yy], [x + 5.5, yy + h / 3 + 0.6], [x, yy + h / 3 + 0.6]], ['#5e4634', '#56402e', '#664c38'][Math.floor(r() * 3)]);
      seg(g, 'rgba(14,8,4,.55)', 0.5, [[x, yy + h / 3 + 0.6], [x + 5.5, yy + h / 3 + 0.6]]);
      seg(g, 'rgba(255,226,190,.22)', 0.5, [[x + 5, yy + 0.5], [x + 5, yy + h / 3]]);
    }
  }
  g.fillStyle = 'rgba(8,6,12,.4)';
  g.fillRect(x0 + 2, y + h, x1 - x0 - 4, 2.2);
  snowCap(g, x0 + 1, x1 - 1, y, 2.2 + sn * 1.2, r);
}

// The rabbit hutches: one long hutch of three pens on braced legs under a shingle lean-to, each pen's door a frame with iron hinges and a
// turn-button latch (the mesh and the rabbits are live, larchfolk.js `drawYard`: the openings stay where they were), straw inside, a hay
// rack at the end, a feed sack and a water dish under it.
export function hutches(g, x, y, r, sn) {
  shadowAt(g, x + 44, y, 56);
  for (const lx of [x - 2, x + 28, x + 58, x + 85]) logV(g, lx, y - 12, y + 1, 4);
  beam(g, x - 1, y - 2, x + 30, y - 11, 2.2, OAK);
  beam(g, x + 58, y - 11, x + 88, y - 2, 2.2, OAK);
  // Under it: a feed sack slumped against a leg, a dish of water.
  shape(g, [[x + 36, y], [x + 52, y], [x + 51, y - 9], [x + 46, y - 12], [x + 40, y - 11], [x + 36, y - 6]], '#b8a27a', LINE, 0.7);
  seg(g, 'rgba(60,40,20,.5)', 0.6, [[x + 41, y - 9], [x + 48, y - 9]]);
  ell(g, 'rgba(255,240,210,.35)', x + 48, y - 6, 1.2, 3);
  ell(g, '#3a3632', x + 70, y - 1.4, 6, 2);
  ell(g, '#5e7888', x + 70, y - 2.2, 4.8, 1.1);
  // The body: boards across, darker between the pens.
  plank(g, x - 4, y - 38, 95, 28, '#6e4e32', false);
  for (let k = 1; k < 4; k++) seg(g, 'rgba(14,8,4,.4)', 0.6, [[x - 3, y - 38 + k * 7], [x + 90, y - 38 + k * 7]]);
  for (let i = 0; i < 3; i++) {
    const hx = x + i * 30;
    g.fillStyle = '#120c08';
    g.fillRect(hx + 3, y - 32, 20, 18);
    g.fillStyle = vgrad(g, y - 32, y - 14, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(60,40,20,.2)']]);
    g.fillRect(hx + 3, y - 32, 20, 18);
    strawBed(g, hx + 4, hx + 22, y - 15, r);
    // The door's frame, hinged on its left, a turn-button on its right.
    g.strokeStyle = '#4a3220';
    g.lineWidth = 2;
    g.strokeRect(hx + 2, y - 33, 22, 20);
    g.strokeStyle = 'rgba(255,226,190,.25)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(hx + 25, y - 33);
    g.lineTo(hx + 25, y - 13);
    g.stroke();
    for (const hy of [y - 30, y - 17]) {
      g.fillStyle = IRON;
      g.fillRect(hx, hy - 1, 6, 2);
      ell(g, '#55504a', hx + 1, hy, 0.6, 0.6);
    }
    plank(g, hx + 23, y - 25, 3, 6, '#8a6a46', true);
    if (i < 2) plank(g, hx + 26, y - 38, 3, 28, '#4a3220', true);
  }
  // The hay rack on the end, hay poking through its slats.
  for (let k = 0; k < 4; k++) seg(g, '#5a3e28', 1.4, [[x + 91 + k * 3, y - 36], [x + 93 + k * 3.6, y - 18]]);
  for (let k = 0; k < 14; k++) seg(g, STRAW[k % 3], 0.6, [[x + 91 + r() * 12, y - 34 + r() * 14], [x + 93 + r() * 14, y - 30 + r() * 14]]);
  ell(g, 'rgba(10,8,16,.3)', x + 44, y - 10, 46, 1.6);
  shingleRoof(g, x - 9, x + 105, y - 46, 8, r, sn);
}

// The bear's cage cart: a heavy bed on iron-tyred wheels, corner posts banded in iron, a plank roof under snow, a chained door with a
// padlock, claw scars on the posts, the tongue down on a block. Inside dark, straw on its floor (the bear and the bars are live).
export function cageCart(g, x, y, r, sn) {
  shadowAt(g, x + 56, y, 70);
  // Inside: dark, a little light on the back wall's boards.
  g.fillStyle = '#0c0806';
  g.fillRect(x, y - 86, 102, 64);
  for (let k = 1; k < 9; k++) seg(g, 'rgba(90,64,40,.18)', 0.6, [[x + k * 11.4, y - 85], [x + k * 11.4, y - 24]]);
  g.fillStyle = vgrad(g, y - 86, y - 22, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(70,46,24,.18)']]);
  g.fillRect(x, y - 86, 102, 64);
  strawBed(g, x + 3, x + 99, y - 24, r);
  // The tongue, down on a block.
  beam(g, x + 104, y - 18, x + 136, y - 7, 4, OAK);
  plank(g, x + 128, y - 7, 14, 7, '#5a3e28', false);
  seg(g, IRON, 1.6, [[x + 136, y - 11], [x + 141, y - 13]]);
  // The bed: a heavy beam banded and bolted, the axle under it.
  plank(g, x - 6, y - 24, 114, 9, '#5a3e28', false);
  for (const bx of [x + 6, x + 50, x + 94]) {
    g.fillStyle = IRON;
    g.fillRect(bx - 2, y - 24, 4, 9);
    for (const by of [y - 21, y - 18]) ell(g, '#6a645c', bx, by, 0.7, 0.7);
  }
  seg(g, '#1a1410', 3, [[x + 10, y - 13], [x + 92, y - 13]]);
  // Corner posts and a middle one by the door, banded in iron, scored by claws.
  for (const px of [x - 6, x + 54, x + 101]) {
    plank(g, px, y - 92, 7, 70, '#5e4228', true);
    for (const by of [y - 88, y - 30]) {
      g.fillStyle = IRON;
      g.fillRect(px - 0.5, by, 8, 3);
      ell(g, '#6a645c', px + 3.5, by + 1.5, 0.6, 0.6);
    }
  }
  for (const [px, py] of [[x + 56, y - 64], [x + 103, y - 56]]) for (let k = 0; k < 3; k++) seg(g, 'rgba(230,200,160,.5)', 0.5, [[px + k * 1.4, py + k], [px + 1.5 + k * 1.4, py + 12 + k]]);
  // The door: a chain across the middle post, a padlock.
  g.strokeStyle = '#4a4644';
  g.lineWidth = 1.1;
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.ellipse(x + 50 + k * 3, y - 56 + Math.sin(k * 0.8) * 1.2, 1.6, 1, 0.2, 0, TAU);
    g.stroke();
  }
  shape(g, [[x + 60, y - 54], [x + 66, y - 54], [x + 66, y - 46], [x + 60, y - 46]], '#6a5a3a', LINE, 0.6);
  g.strokeStyle = '#4a4644';
  g.beginPath();
  g.arc(x + 63, y - 54, 2.2, PI, TAU);
  g.stroke();
  ell(g, '#1a1410', x + 63, y - 50, 0.7, 1);
  // The roof: planks over the top, an eave's shade, the snow.
  plank(g, x - 10, y - 98, 122, 7, '#5a3e28', false);
  for (let k = 1; k < 8; k++) seg(g, 'rgba(14,8,4,.45)', 0.6, [[x - 10 + k * 15.2, y - 98], [x - 10 + k * 15.2, y - 91]]);
  g.fillStyle = 'rgba(8,6,12,.45)';
  g.fillRect(x, y - 91, 102, 3);
  snowCap(g, x - 9, x + 111, y - 98, 2.6 + sn * 1.4, r);
  // A bucket hung off the back post.
  seg(g, '#7a6a52', 0.7, [[x - 4, y - 74], [x - 8, y - 66]]);
  shape(g, [[x - 13, y - 66], [x - 3, y - 66], [x - 4.5, y - 56], [x - 11.5, y - 56]], '#6a4a30', LINE, 0.7);
  g.fillStyle = IRON;
  g.fillRect(x - 13, y - 63, 10, 1.4);
  // The wheels, near ones over the bed.
  for (const wx of [x + 22, x + 80]) wheel(g, wx, y - 12, 12, r);
}

// The goats' pen: a wattle fence of hazel woven through stakes, snow along its top, a hurdle gate, a hay manger in the corner.
export function goatPen(g, x, y, r, sn) {
  shadowAt(g, x + 65, y, 70);
  // The manger at the back right: a V of slats on legs, hay in it.
  for (const lx of [x + 100, x + 122]) logV(g, lx, y - 26, y + 1, 3);
  shape(g, [[x + 98, y - 30], [x + 127, y - 30], [x + 120, y - 18], [x + 104, y - 18]], '#4a3220', LINE, 0.7);
  for (let k = 0; k < 18; k++) seg(g, STRAW[k % 3], 0.7, [[x + 101 + r() * 24, y - 28 + r() * 4], [x + 99 + r() * 28, y - 36 - r() * 6]]);
  for (let k = 0; k < 5; k++) seg(g, '#5a3e28', 1.1, [[x + 101 + k * 6, y - 30], [x + 106 + k * 3.5, y - 18]]);
  // The stakes, then hazel woven over and under them, each rod lit along its top.
  for (let px = x; px <= x + 126; px += 18) logV(g, px - 1, y - 44, y + 2, 5, 3);
  for (let row = 0; row < 5; row++) {
    const y0 = y - 8 - row * 7;
    const pts = [];
    for (let px = x - 2; px <= x + 132; px += 9) pts.push([px, y0 + (Math.floor((px - x) / 9 + row) % 2 ? -1.6 : 1.6) + Math.sin(px * 0.1 + row) * 0.5]);
    g.beginPath();
    through(g, pts);
    g.strokeStyle = '#2e2014';
    g.lineWidth = 4.2;
    g.stroke();
    g.strokeStyle = row % 2 ? '#7a5a3a' : '#8a6a46';
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    through(g, pts.map(([px, py]) => [px, py - 0.9]));
    g.strokeStyle = 'rgba(255,228,190,.28)';
    g.lineWidth = 0.6;
    g.stroke();
  }
  // Loose rod ends sticking out, a hurdle gate tied to the middle stake with a rope.
  for (const [ex, ey] of [[x + 40, y - 37], [x + 96, y - 23], [x + 12, y - 16]]) seg(g, '#7a5a3a', 1.2, [[ex, ey], [ex + 4, ey - 5]]);
  seg(g, '#c8b88e', 1, [[x + 72, y - 30], [x + 74, y - 26], [x + 71, y - 22]]);
  snowCap(g, x - 2, x + 132, y - 41, 1.6 + sn, r);
  // The hitching post right of the pen (the mule's lead rope is live).
  logV(g, x + 212, y - 40, y + 2, 6, 2);
  ell(g, 'rgba(10,8,16,.3)', x + 215, y + 0.5, 6, 1.6);
}

// The boys' straw men: a stake in a mound of snow, a burlap body tied at the neck and waist, straw out of its seams and a split; arms of
// a crossbar hung with rags; a painted ring on one's chest, an old pot helmet on another, a hatchet left in the third's shoulder.
export function dummies(g, x, y, r) {
  for (let i = 0; i < 3; i++) {
    const dx = x + i * 50;
    const lean = i === 2 ? 0.14 : 0;
    shadowAt(g, dx, y, 14);
    g.save();
    g.translate(dx, y);
    g.rotate(lean);
    logV(g, -2.5, -52, 2, 5);
    beam(g, -19, -41, 19, -41, 3.6, '#5a3e28');
    // Rags on the arms.
    for (const s of [-1, 1]) shape(g, [[s * 12, -42], [s * 18, -42], [s * 17, -32], [s * 15, -35], [s * 13, -31]], ['#6a5a48', '#8a3b2b', '#5d6f8a'][i], LINE, 0.5);
    // The body: burlap, a centre seam stitched, straw out of the hem.
    const body = [[-9, -47], [9, -47], [11.5, -27], [9, -14], [-9, -14], [-11.5, -27]];
    shape(g, body, '#c2a46c', LINE, 0.9);
    g.save();
    g.beginPath();
    body.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.clip();
    ell(g, 'rgba(60,40,10,.28)', -8, -30, 6, 18);
    ell(g, 'rgba(255,240,200,.25)', 6, -38, 3, 8);
    g.strokeStyle = 'rgba(110,84,36,.45)';
    g.lineWidth = 0.4;
    g.beginPath();
    for (let q = -10; q < 12; q += 1.6) {
      g.moveTo(q, -47);
      g.lineTo(q + 0.6, -14);
    }
    for (let q = -46; q < -14; q += 1.6) {
      g.moveTo(-12, q);
      g.lineTo(12, q + 0.4);
    }
    g.stroke();
    g.restore();
    g.setLineDash([1, 1]);
    seg(g, 'rgba(60,40,16,.7)', 0.5, [[0.5, -46], [0.5, -15]]);
    g.setLineDash([]);
    for (let k = 0; k < 9; k++) seg(g, STRAW[k % 3], 0.7, [[-8 + k * 2, -14.5], [-9 + k * 2.2 + r() * 2, -9 - r() * 3]]);
    seg(g, '#7a5a3a', 1.4, [[-11, -30], [11, -30]]);
    // A split in the side, straw out of it.
    seg(g, '#3a2810', 0.9, [[-9.5, -38], [-8, -33]]);
    for (let k = 0; k < 4; k++) seg(g, STRAW[k % 3], 0.6, [[-9, -36 + k], [-13 - r() * 2, -37 + k * 1.6]]);
    // Holes from the boys' rounds.
    for (let k = 0; k < 3 + i; k++) ell(g, '#1a1008', -5 + r() * 10, -42 + r() * 24, 0.7, 0.7);
    if (i === 0) for (const [rr, c] of [[5.2, '#e8e0cc'], [3.8, '#a83828'], [2.4, '#e8e0cc'], [1.1, '#a83828']]) ell(g, c, 1, -36, rr, rr);
    // The head: a sack tied off at the neck, straw out the top.
    ell(g, '#b4965e', 0, -55, 8.5, 8.5);
    g.strokeStyle = LINE;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(0, -55, 8.5, 8.5, 0, 0, TAU);
    g.stroke();
    ell(g, 'rgba(60,40,10,.25)', -3.5, -54, 4.5, 7);
    ell(g, 'rgba(255,240,200,.3)', 3, -59, 3, 1.6);
    seg(g, '#7a5a3a', 1.6, [[-6, -47.5], [6, -47.5]]);
    if (i === 1) {
      // An old iron pot for a helmet, dented, its rim lit.
      shape(g, [[-10, -57], [-8.5, -64], [-3, -67], [4, -66.5], [8.5, -63], [10, -57]], '#4a4a4e', LINE, 0.8);
      seg(g, 'rgba(255,236,210,.45)', 0.7, [[2, -66], [8, -62]]);
      g.fillStyle = '#2a2a2e';
      g.fillRect(-11, -58, 22, 2);
      ell(g, 'rgba(0,0,0,.3)', -3, -62, 2, 1.4);
    } else for (let k = 0; k < 7; k++) seg(g, STRAW[k % 3], 0.7, [[-3 + k, -62], [-5 + k * 1.6 + r(), -67 - r() * 3]]);
    if (i === 2) {
      // The hatchet left in his shoulder.
      seg(g, '#1a1410', 2.4, [[7, -44], [16, -54]]);
      seg(g, '#8a6a46', 1.4, [[7, -44], [16, -54]]);
      shape(g, [[4, -46], [9, -49], [10.5, -45], [6, -42]], '#8a8c90', LINE, 0.6);
    }
    g.restore();
  }
}

// The shooting bench: a plank top on two trestles, a sandbag rest, an open box of rounds, a spyglass, an oil rag.
export function shootBench(g, x, y, r) {
  shadowAt(g, x, y, 38);
  for (const lx of [x - 28, x + 22]) {
    beam(g, lx - 5, y + 1, lx + 2, y - 30, 3, OAK);
    beam(g, lx + 9, y + 1, lx + 2, y - 30, 3, OAK);
    beam(g, lx - 2, y - 12, lx + 6, y - 12, 2, '#5a3e28');
  }
  plank(g, x - 36, y - 35, 72, 5.5, '#7a5838', false);
  seg(g, 'rgba(14,8,4,.4)', 0.5, [[x - 35, y - 32.5], [x + 35, y - 32.5]]);
  // The sandbag rest: two bags tied, the rope.
  for (const [bx, w] of [[x + 2, 9], [x + 12, 8]]) {
    g.beginPath();
    g.ellipse(bx, y - 39.5, w, 4.6, 0, 0, TAU);
    g.fillStyle = '#a89268';
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.7;
    g.stroke();
    ell(g, 'rgba(255,240,210,.3)', bx + 2, y - 42, w * 0.5, 1.2);
    ell(g, 'rgba(60,40,16,.25)', bx - 3, y - 38, w * 0.5, 2);
  }
  seg(g, '#c8b88e', 0.8, [[x + 7, y - 44], [x + 7, y - 35]]);
  // An open box of rounds.
  plank(g, x - 30, y - 41, 14, 6, '#6a4a30', false);
  for (let k = 0; k < 6; k++) {
    g.fillStyle = '#c9a24a';
    g.fillRect(x - 28.5 + k * 2, y - 44, 1.2, 3.4);
    g.fillStyle = '#7a6a5a';
    g.fillRect(x - 28.5 + k * 2, y - 45, 1.2, 1);
  }
  // The spyglass lying across the right end, the rag hanging off the edge.
  seg(g, '#1a1410', 3.6, [[x + 21, y - 37], [x + 33, y - 38]]);
  seg(g, '#8a6a3a', 2.4, [[x + 21, y - 37], [x + 33, y - 38]]);
  seg(g, '#c9a24a', 1, [[x + 25, y - 39], [x + 25, y - 35.5]]);
  shape(g, [[x - 14, y - 35], [x - 6, y - 35], [x - 7, y - 26], [x - 10, y - 28], [x - 13, y - 25]], '#c8bca0', LINE, 0.5);
}

// A straw boss: coiled straw lit on its right, a painted canvas face (cream, black ring, red, gold eye), holes, a wooden rim.
function boss(g, bx, by, rr, r) {
  ell(g, '#2e2014', bx, by, rr + 2.2, rr + 2.2);
  ell(g, '#c8a860', bx, by, rr + 0.8, rr + 0.8);
  g.strokeStyle = 'rgba(120,90,40,.55)';
  g.lineWidth = 0.5;
  for (let k = 1; k < 4; k++) {
    g.beginPath();
    g.arc(bx, by, rr + 0.8 - k * 0.15 * rr * 0.2, 0, TAU);
    g.stroke();
  }
  ell(g, '#ece4d0', bx, by, rr * 0.86, rr * 0.86);
  ell(g, '#2a2420', bx, by, rr * 0.68, rr * 0.68);
  ell(g, '#ece4d0', bx, by, rr * 0.6, rr * 0.6);
  ell(g, '#a83828', bx, by, rr * 0.44, rr * 0.44);
  ell(g, '#ece4d0', bx, by, rr * 0.28, rr * 0.28);
  ell(g, '#d8a838', bx, by, rr * 0.15, rr * 0.15);
  ell(g, 'rgba(60,30,10,.22)', bx - rr * 0.35, by + rr * 0.2, rr * 0.5, rr * 0.7);
  ell(g, 'rgba(255,248,226,.3)', bx + rr * 0.3, by - rr * 0.35, rr * 0.3, rr * 0.16, -0.5);
  for (let k = 0; k < 4; k++) {
    const a = r() * TAU;
    const d = r() * rr * 0.7;
    ell(g, '#1a1008', bx + Math.cos(a) * d, by + Math.sin(a) * d, 0.7, 0.7);
  }
}
// The big target on its easel, and the row of three on posts with bottles and tins on a log under them.
export function rangeTarget(g, x, y, r, sn, row) {
  if (!row) {
    shadowAt(g, x, y, 18);
    beam(g, x + 2, y + 1, x + 9, y - 46, 2.4, '#5a3e28');
    beam(g, x - 12, y, x - 2, y - 54, 3, OAK);
    beam(g, x + 12, y, x + 2, y - 54, 3, OAK);
    beam(g, x - 9, y - 22, x + 9, y - 22, 2, '#5a3e28');
    boss(g, x, y - 58, 15, r);
    snowCap(g, x - 12, x + 12, y - 73, 1 + sn, r);
    return;
  }
  shadowAt(g, x + 30, y, 40);
  // A log on two stones, bottles and tins along it.
  for (const sx of [x - 4, x + 58]) drawStone(g, sx, y - 7, 10, 7, '#6a6a70', r);
  logH(g, x - 6, x + 68, y - 11, 3.4, r);
  const ITEMS = [['b', '#3e6a4a'], ['t', '#8a8c90'], ['b', '#6a4a2a'], ['t', '#a8844a'], ['b', '#4a5a6a'], ['b', '#3e6a4a']];
  ITEMS.forEach(([k, c], i) => {
    const bx = x + 2 + i * 11;
    if (k === 'b') {
      shape(g, [[bx - 2.4, y - 14], [bx + 2.4, y - 14], [bx + 2.4, y - 22], [bx + 1, y - 24], [bx + 1, y - 27], [bx - 1, y - 27], [bx - 1, y - 24], [bx - 2.4, y - 22]], c, LINE, 0.5);
      seg(g, 'rgba(240,250,240,.55)', 0.6, [[bx + 1.4, y - 21], [bx + 1.4, y - 16]]);
    } else {
      shape(g, [[bx - 2.6, y - 14], [bx + 2.6, y - 14], [bx + 2.6, y - 21], [bx - 2.6, y - 21]], c, LINE, 0.5);
      seg(g, 'rgba(255,255,255,.4)', 0.5, [[bx + 1.6, y - 20.5], [bx + 1.6, y - 15]]);
      seg(g, 'rgba(0,0,0,.3)', 0.5, [[bx - 2.6, y - 18], [bx + 2.6, y - 18]]);
    }
  });
  for (let i = 0; i < 3; i++) {
    const px = x + i * 30;
    logV(g, px - 2.5, y - 44, y + 2, 5);
    boss(g, px, y - 56, 11, r);
    snowCap(g, px - 9, px + 9, y - 67, 0.8 + sn * 0.8, r);
  }
}

// The gong: two carved posts capped, a beam with upturned ends lashed on, the bronze plate on cords with a raised boss and hammered
// rings, lit on its right; a padded mallet hung on a peg.
export function gong(g, x, y, r, sn) {
  shadowAt(g, x, y, 36);
  for (const px of [x - 30, x + 23]) {
    logV(g, px, y - 94, y + 2, 7);
    plank(g, px - 1.5, y - 98, 10, 4, '#3a2818', false);
    for (const by of [y - 30, y - 70]) seg(g, 'rgba(14,8,4,.5)', 0.7, [[px + 0.5, by], [px + 6.5, by + 1]]);
  }
  g.beginPath();
  g.moveTo(x - 40, y - 104);
  g.quadraticCurveTo(x - 34, y - 96, x - 24, y - 96);
  g.lineTo(x + 24, y - 96);
  g.quadraticCurveTo(x + 34, y - 96, x + 40, y - 104);
  g.lineTo(x + 40, y - 99);
  g.quadraticCurveTo(x + 34, y - 90, x + 24, y - 90);
  g.lineTo(x - 24, y - 90);
  g.quadraticCurveTo(x - 34, y - 90, x - 40, y - 99);
  g.closePath();
  g.fillStyle = vgrad(g, y - 104, y - 90, [[0, '#8a6844'], [1, '#3a2818']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.8;
  g.stroke();
  for (const lx of [x - 27, x + 26]) for (let k = 0; k < 3; k++) seg(g, '#c8b88e', 0.8, [[lx - 2, y - 97 + k * 2], [lx + 3, y - 96 + k * 2]]);
  snowCap(g, x - 26, x + 26, y - 96, 1.6 + sn, r);
  for (const s of [-1, 1]) seg(g, '#c8b88e', 0.9, [[x + s * 9, y - 90], [x + s * 7, y - 73]]);
  const gy = y - 56;
  ell(g, '#1a1410', x, gy, 19.5, 19.5);
  g.beginPath();
  g.arc(x, gy, 18, 0, TAU);
  g.fillStyle = hgrad(g, x - 18, x + 18, [[0, '#5a3e1c'], [0.55, '#a8783a'], [0.85, '#d8a858'], [1, '#8a6028']]);
  g.fill();
  g.strokeStyle = 'rgba(40,24,8,.55)';
  g.lineWidth = 0.5;
  for (const rr of [15, 12, 9.5]) {
    g.beginPath();
    g.arc(x, gy, rr, 0, TAU);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,236,190,.5)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(x, gy, 17.2, -1.2, 0.4);
  g.stroke();
  ell(g, '#3a2810', x, gy, 6.4, 6.4);
  ell(g, '#b8884a', x + 0.4, gy - 0.4, 5.4, 5.4);
  ell(g, 'rgba(255,240,200,.55)', x + 2, gy - 2.2, 2, 1.2, -0.5);
  // The mallet on its peg.
  seg(g, IRON, 1.2, [[x + 30, y - 66], [x + 34, y - 66]]);
  seg(g, '#1a1410', 2.6, [[x + 33, y - 66], [x + 35, y - 42]]);
  seg(g, '#9a7a52', 1.4, [[x + 33, y - 66], [x + 35, y - 42]]);
  ell(g, '#1a1410', x + 35.4, y - 39, 4.6, 4);
  ell(g, '#c8bca0', x + 35.4, y - 39, 3.6, 3);
  ell(g, 'rgba(255,255,255,.35)', x + 36.4, y - 40.4, 1.4, 0.8);
}

// The range boys' cover on the islands: three kinds, so no two islands look alike. 0: a log breastwork lashed between forked stakes
// with sharpened stakes leaning out in front; 1: a woven hurdle propped on poles with sacks heaped against it; 2: crates and a barrel
// under a lashed hide. All about 64 wide and 40 high; the boy stands right of it.
export function cover(g, x, y, r, sn, kind) {
  shadowAt(g, x, y, 38);
  if (kind === 0) {
    for (const px of [x - 32, x + 28]) {
      logV(g, px, y - 42, y + 2, 5);
      seg(g, '#3a2818', 2, [[px + 2.5, y - 40], [px - 1, y - 47]]);
      seg(g, '#3a2818', 2, [[px + 2.5, y - 40], [px + 6, y - 47]]);
    }
    for (let k = 0; k < 3; k++) logH(g, x - 30, x + 32, y - 7 - k * 11, 5.6, r);
    for (const lx of [x - 24, x + 20]) for (let k = 0; k < 4; k++) seg(g, '#c8b88e', 0.8, [[lx, y - 40 + k * 9], [lx + 4, y - 37 + k * 9]]);
    // Sharpened stakes leaning out toward you.
    for (const sx of [x - 20, x - 4, x + 12]) {
      beam(g, sx + 6, y + 1, sx - 8, y - 22, 3, '#6a4a30');
      shape(g, [[sx - 9.5, y - 21], [sx - 6.5, y - 23], [sx - 11, y - 28]], '#d8c4a0', LINE, 0.5);
    }
    snowCap(g, x - 29, x + 32, y - 34, 2 + sn, r);
  } else if (kind === 1) {
    for (const [a, b] of [[x - 30, x - 22], [x + 30, x + 22]]) beam(g, a, y + 1, b, y - 42, 2.6, '#5a3e28');
    // The hurdle: upright rods with withies woven through.
    shape(g, [[x - 28, y - 2], [x + 28, y - 2], [x + 26, y - 42], [x - 26, y - 42]], '#3a2a1a', LINE, 0.8);
    for (let px = x - 25; px <= x + 25; px += 7) seg(g, '#5a3e28', 2, [[px, y - 2], [px - 0.4, y - 43]]);
    for (let row = 0; row < 6; row++) {
      const y0 = y - 6 - row * 6;
      const pts = [];
      for (let px = x - 27; px <= x + 27; px += 7) pts.push([px, y0 + ((Math.floor((px - x + 27) / 7) + row) % 2 ? -1.2 : 1.2)]);
      g.beginPath();
      through(g, pts);
      g.strokeStyle = row % 2 ? '#7a5a3a' : '#8e6c46';
      g.lineWidth = 3.2;
      g.stroke();
      g.beginPath();
      through(g, pts.map(([px, py]) => [px, py - 0.9]));
      g.strokeStyle = 'rgba(255,228,190,.25)';
      g.lineWidth = 0.5;
      g.stroke();
    }
    snowCap(g, x - 26, x + 26, y - 42, 1.6 + sn, r);
    // Sacks heaped at its foot.
    for (const [bx, by, w] of [[x - 16, y - 6, 13], [x + 8, y - 6, 14], [x - 4, y - 16, 12]]) {
      g.beginPath();
      g.ellipse(bx, by, w, 6.4, 0, 0, TAU);
      g.fillStyle = '#a89268';
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 0.8;
      g.stroke();
      ell(g, 'rgba(60,40,16,.3)', bx - w * 0.4, by + 1.6, w * 0.5, 3);
      ell(g, 'rgba(255,240,210,.3)', bx + w * 0.3, by - 3.6, w * 0.4, 1.3);
      seg(g, '#c8b88e', 0.8, [[bx + w * 0.7, by - 3], [bx + w * 0.9, by - 6]]);
    }
    snowCap(g, x - 12, x + 4, y - 22, 1 + sn * 0.6, r);
  } else {
    // Two crates, a barrel, a hide lashed over the top.
    for (const [cx, cy, w, h] of [[x - 32, y - 26, 28, 26], [x - 6, y - 22, 22, 22]]) {
      plank(g, cx, cy, w, h, '#7a5a3c', false);
      for (let k = 1; k < 3; k++) seg(g, 'rgba(14,8,4,.4)', 0.6, [[cx + 1, cy + (h * k) / 3], [cx + w - 1, cy + (h * k) / 3]]);
      beam(g, cx + 2, cy + h - 2, cx + w - 2, cy + 2, 2.6, '#5a3e28');
      g.strokeStyle = LINE;
      g.lineWidth = 0.7;
      g.strokeRect(cx + 2, cy + 2, w - 4, h - 4);
    }
    barrel(g, x + 16, y - 30, 17, 30);
    g.beginPath();
    g.moveTo(x - 34, y - 26);
    g.quadraticCurveTo(x - 14, y - 34, x - 4, y - 24);
    g.quadraticCurveTo(x + 8, y - 34, x + 33, y - 30);
    g.lineTo(x + 30, y - 18);
    g.quadraticCurveTo(x + 22, y - 22, x + 18, y - 16);
    g.lineTo(x + 6, y - 20);
    g.quadraticCurveTo(x - 2, y - 14, x - 10, y - 18);
    g.quadraticCurveTo(x - 22, y - 14, x - 33, y - 16);
    g.closePath();
    g.fillStyle = '#8a6a4a';
    g.fill();
    g.strokeStyle = LINE;
    g.lineWidth = 0.8;
    g.stroke();
    ell(g, 'rgba(255,236,200,.25)', x + 10, y - 30, 14, 1.6);
    ell(g, 'rgba(40,24,10,.3)', x - 20, y - 20, 10, 2.4);
    for (const lx of [x - 20, x + 12]) seg(g, '#c8b88e', 1, [[lx, y - 31], [lx + 2, y - 1]]);
    snowCap(g, x - 30, x + 30, y - 32, 1.6 + sn, r);
  }
}

// A stack of crates by the range's shed: planked, braced, rope handles, a coil of rope and a lantern on top.
export function crateStack(g, x, y, r, sn) {
  shadowAt(g, x - 2, y, 32);
  for (const [ox, oy, w] of [[-28, 0, 27], [1, 0, 25], [-14, 27, 26]]) {
    const cx = x + ox;
    const cy = y - oy - w;
    plank(g, cx, cy, w, w, ['#8a6a48', '#7e6040', '#94724e'][Math.floor(r() * 3)], false);
    for (let k = 1; k < 3; k++) seg(g, 'rgba(14,8,4,.38)', 0.6, [[cx + 1, cy + (w * k) / 3], [cx + w - 1, cy + (w * k) / 3]]);
    for (const bx of [cx, cx + w - 3]) plank(g, bx, cy, 3, w, '#5a3e28', true);
    beam(g, cx + 3, cy + w - 2, cx + w - 3, cy + 2, 2.4, '#6a4a30');
    seg(g, '#c8b88e', 0.9, [[cx + w / 2 - 3, cy + 5], [cx + w / 2, cy + 3], [cx + w / 2 + 3, cy + 5]]);
  }
  const top = y - 53;
  snowCap(g, x - 14, x + 12, top, 1.4 + sn, r);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = '#2a1c10';
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(x - 4, top - 2.5 - k * 1.4, 6, 2, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#c8b88e';
    g.lineWidth = 1.1;
    g.stroke();
  }
}

// In the river between the islands: a rowboat on its painter, oars shipped, a bailer; and the stumps of an old jetty's piles with a rope
// between them, weed at the waterline (the water's surface is drawn over their feet).
export function rowboat(g, x, wy, r, sn) {
  const hull = () => {
    g.moveTo(x - 30, wy - 10);
    g.quadraticCurveTo(x - 24, wy + 4, x, wy + 4);
    g.quadraticCurveTo(x + 24, wy + 4, x + 33, wy - 12);
    g.lineTo(x + 30, wy - 8);
    g.quadraticCurveTo(x, wy - 6, x - 28, wy - 7);
    g.closePath();
  };
  // The oars across it, the far one first.
  seg(g, '#1a1410', 2.4, [[x - 20, wy - 13], [x + 26, wy - 6]]);
  seg(g, '#9a7a52', 1.4, [[x - 20, wy - 13], [x + 26, wy - 6]]);
  ell(g, '#9a7a52', x - 22, wy - 13.5, 4, 1.4, 0.15);
  g.beginPath();
  hull();
  g.fillStyle = vgrad(g, wy - 12, wy + 4, [[0, '#6a5a48'], [0.3, '#4a5a5a'], [1, '#22302e']]);
  g.fill();
  g.strokeStyle = LINE;
  g.lineWidth = 0.9;
  g.stroke();
  g.save();
  g.beginPath();
  hull();
  g.clip();
  for (let k = 0; k < 3; k++) seg(g, 'rgba(10,14,14,.45)', 0.6, [[x - 28, wy - 4 + k * 3], [x + 30, wy - 6 + k * 3]]);
  // A band of old red paint along the sheer.
  g.fillStyle = 'rgba(150,56,40,.75)';
  g.fillRect(x - 32, wy - 10, 66, 2.6);
  g.restore();
  seg(g, 'rgba(255,230,190,.4)', 0.7, [[x - 26, wy - 7.6], [x + 30, wy - 9.2]]);
  seg(g, '#1a1410', 2.4, [[x - 12, wy - 3], [x + 18, wy - 14]]);
  seg(g, '#9a7a52', 1.4, [[x - 12, wy - 3], [x + 18, wy - 14]]);
  snowCap(g, x - 24, x + 2, wy - 7.4, 0.8 + sn * 0.6, r);
  // Its painter, slack to the island on its left.
  g.beginPath();
  g.moveTo(x - 29, wy - 9);
  g.quadraticCurveTo(x - 44, wy - 2, x - 58, wy - 12);
  g.strokeStyle = '#c8b88e';
  g.lineWidth = 0.9;
  g.stroke();
}
export function piles(g, x, wy, r, sn) {
  const P = [[x - 26, 30, 7], [x - 6, 40, 8], [x + 18, 24, 6.5]];
  for (const [px, h, w] of P) {
    logV(g, px - w / 2, wy - h, wy + 6, w);
    // Grey, weathered, slick and green at the waterline.
    g.fillStyle = 'rgba(160,170,170,.22)';
    g.fillRect(px - w / 2, wy - h, w, h);
    g.fillStyle = 'rgba(40,70,40,.6)';
    g.fillRect(px - w / 2, wy - 6, w, 6);
    ell(g, '#5a4a38', px, wy - h, w / 2, 1.4);
    ell(g, '#8a7a60', px + 0.5, wy - h - 0.3, w / 2 - 1, 0.8);
    snowCap(g, px - w / 2, px + w / 2, wy - h, 1.4 + sn, r);
  }
  // The old rope between them, frayed.
  g.beginPath();
  g.moveTo(P[0][0] + 3, wy - 24);
  g.quadraticCurveTo(P[0][0] + 12, wy - 14, P[1][0] - 3, wy - 30);
  g.moveTo(P[1][0] + 3, wy - 32);
  g.quadraticCurveTo(P[1][0] + 12, wy - 20, P[2][0] - 2, wy - 20);
  g.strokeStyle = '#b8a47e';
  g.lineWidth = 1;
  g.stroke();
  seg(g, '#b8a47e', 0.8, [[P[2][0] + 3, wy - 18], [P[2][0] + 6, wy - 8]]);
  // A crossbeam's broken stub on the tallest.
  beam(g, P[1][0] + 3, wy - 34, P[1][0] + 16, wy - 31, 3, '#6a5a48');
}

// The bunkhouse's front (Dec 6): a bench by the door with boots drying on it and a pair under, a long gun leaned by the door.
function boot(g, x, y, s, col) {
  shape(g, [[x - 2.4 * s, y - 12 * s], [x + 2.4 * s, y - 12 * s], [x + 2.6 * s, y - 3 * s], [x + 6.5 * s, y - 2.4 * s], [x + 6.8 * s, y], [x - 2.6 * s, y]], col, LINE, 0.6);
  seg(g, 'rgba(255,230,200,.3)', 0.5, [[x + 2 * s, y - 11 * s], [x + 2.2 * s, y - 4 * s]]);
  g.fillStyle = '#1a1410';
  g.fillRect(x - 2.6 * s, y - 1, 9.4 * s, 1);
}
export function bunkDress(g, L) {
  const { base } = L;
  const bx = L.door.x - 48;
  shadowAt(g, bx, base, 22);
  for (const lx of [bx - 16, bx + 13]) logV(g, lx, base - 13, base + 1, 3.4);
  plank(g, bx - 20, base - 16, 40, 4.4, '#7a5838', false);
  boot(g, bx - 10, base - 16, 1, '#4a3020');
  boot(g, bx - 4, base - 16, 1, '#3e2818');
  boot(g, bx + 8, base, 0.9, '#5a3a22');
  shape(g, [[bx + 12, base - 16], [bx + 20, base - 16], [bx + 20, base - 26], [bx + 12, base - 26]], '#3a3a40', LINE, 0.6);
  ell(g, 'rgba(255,255,255,.25)', bx + 18, base - 22, 0.8, 3);
  const gx = L.door.x + 40;
  seg(g, '#1a1410', 3, [[gx, base], [gx + 6, base - 46]]);
  seg(g, '#6a4a30', 1.8, [[gx, base], [gx + 2.4, base - 18]]);
  seg(g, '#4a4a50', 1.4, [[gx + 2.4, base - 18], [gx + 6, base - 46]]);
  shape(g, [[gx - 2, base], [gx + 3, base], [gx + 3.6, base - 10], [gx - 0.6, base - 12]], '#6a4a30', LINE, 0.5);
}
