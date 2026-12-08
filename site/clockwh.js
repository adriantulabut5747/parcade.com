// Area 13's warehouse, the pictures (Nov 29, fourth build, Adrian: one big underground warehouse, tall roof, big walls; forklifts, catwalks;
// triple A, the War Room's light). Every painter here is baked by clockart.js and stamped. Shapes, colours and numbers mine, unseen.
import { seeded, vgrad, hgrad, glow } from './paint.js';
import { jawTrap, hungTrap } from './trap.js';

export const TAU = Math.PI * 2;
export const INKD = '#120c08';
export const ell = (g, c, x, y, a, b, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), rot, 0, TAU);
  g.fill();
};
export const poly = (g, c, pts) => {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};
export const seg = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const box = (g, c, x, y, w, h, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
// A shaded piece: dark edge, its colour, light from the upper left, a lit top and a shaded foot.
export function panel(g, x, y, w, h, base, r = 2, k = 1) {
  box(g, INKD, x - 1.4, y - 1.4, w + 2.8, h + 2.8, r + 1);
  box(g, base, x, y, w, h, r);
  g.fillStyle = hgrad(g, x, x + w, [[0, `rgba(255,222,172,${0.16 * k})`], [0.45, 'rgba(0,0,0,0)'], [1, `rgba(6,4,3,${0.42 * k})`]]);
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
  box(g, `rgba(255,232,192,${0.24 * k})`, x + 1, y + 0.6, Math.max(0, w - 2), 1.3);
  box(g, 'rgba(4,2,1,.3)', x + 1, y + h - Math.min(4, h * 0.2), Math.max(0, w - 2), Math.min(4, h * 0.2));
}
const rivet = (g, x, y, r = 2) => {
  ell(g, '#100c09', x, y, r + 0.6, r + 0.6);
  ell(g, '#8f867a', x - 0.4, y - 0.4, r * 0.7, r * 0.7);
};
// A soft shadow where something meets the floor.
export const contact = (g, x, y, w, a = 0.5) => {
  for (const [k, al] of [[1.25, 0.3], [1, 0.4], [0.72, 0.5]]) ell(g, `rgba(4,3,2,${al * a})`, x, y, (w / 2) * k, 4.5 * k);
};
// Grime, chips and rust over a stretch: what keeps any face from being a plain fill.
function wear(g, x, y, w, h, r, n, cols = ['rgba(0,0,0,.18)', 'rgba(255,220,170,.07)', 'rgba(120,62,30,.2)']) {
  for (let i = 0; i < n; i++) ell(g, cols[(r() * cols.length) | 0], x + r() * w, y + r() * h, 1 + r() * 7, 0.8 + r() * 3, (r() - 0.5) * 0.6);
}

// ---------- Brick, plank and stone: uneven, each piece its own ----------
export function bricks(g, x, y, w, h, seed, pal, bw = 26, bh = 11) {
  const r = seeded(seed + 3);
  box(g, pal[0], x, y, w, h);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  for (let row = 0; row * bh < h + bh; row++) {
    for (let bx = x - (row % 2 ? bw / 2 : 0) - r() * 3; bx < x + w; bx += bw) {
      const yy = y + row * bh + (r() - 0.5) * 1.2;
      const c = pal[1 + ((r() * (pal.length - 1)) | 0)];
      box(g, c, bx + 1, yy + 1, bw - 1.8 - r() * 1.4, bh - 1.8 - r(), 1.8);
      box(g, 'rgba(255,214,170,.09)', bx + 2, yy + 1.2, bw - 5, 1.2);
      if (r() < 0.08) box(g, 'rgba(0,0,0,.34)', bx + 1, yy + 1, bw - 3, bh - 2.6, 2);
    }
  }
  wear(g, x, y, w, h, r, (w * h) / 2600);
  g.restore();
}
// Boards running across, butted at uneven lengths, grain and nails.
export function planks(g, x, y, w, h, seed, pal, ph = 22) {
  const r = seeded(seed + 7);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  for (let yy = y; yy < y + h; yy += ph) {
    for (let bx = x - r() * 90; bx < x + w; ) {
      const len = 70 + r() * 150;
      const c = pal[(r() * pal.length) | 0];
      box(g, INKD, bx, yy, len, ph);
      box(g, c, bx + 0.8, yy + 0.8, len - 1.6, ph - 1.8, 2);
      for (let i = 0; i < 5; i++) {
        const gy = yy + 3 + r() * (ph - 6);
        g.strokeStyle = r() < 0.6 ? 'rgba(10,5,2,.3)' : 'rgba(255,214,160,.12)';
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(bx + r() * 20, gy);
        g.bezierCurveTo(bx + len * 0.3, gy + (r() - 0.5) * 5, bx + len * 0.6, gy + (r() - 0.5) * 5, bx + len - r() * 20, gy);
        g.stroke();
      }
      if (r() < 0.3) ell(g, 'rgba(18,9,4,.5)', bx + r() * len, yy + ph / 2, 3, 2);
      rivet(g, bx + 5, yy + ph / 2, 1.2);
      bx += len;
    }
  }
  g.restore();
}
// Dressed stone in ragged courses.
export function stones(g, x, y, w, h, seed, pal) {
  const r = seeded(seed + 11);
  box(g, '#10100c', x, y, w, h);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  for (let yy = y; yy < y + h; ) {
    const rh = 22 + r() * 18;
    for (let bx = x - r() * 30; bx < x + w; ) {
      const bw = 30 + r() * 46;
      const j = () => (r() - 0.5) * 5;
      const pts = [[bx + 3 + j(), yy + 1 + j()], [bx + bw - 3 + j(), yy + 1 + j()], [bx + bw - 1, yy + rh / 2 + j()], [bx + bw - 3 + j(), yy + rh - 2 + j()], [bx + 3 + j(), yy + rh - 2 + j()], [bx + 1, yy + rh / 2 + j()]];
      poly(g, pal[(r() * pal.length) | 0], pts);
      seg(g, 'rgba(232,240,200,.16)', 1.6, [pts[5], pts[0], pts[1]]);
      seg(g, 'rgba(0,0,0,.35)', 2, [pts[2], pts[3], pts[4]]);
      bx += bw;
    }
    yy += rh;
  }
  wear(g, x, y, w, h, r, (w * h) / 1800);
  g.restore();
}
// Moss over an edge: one mat that swells and thins along it (never a string of balls), lit along its crest, a few strands off its foot.
export function moss(g, x, y, w, seed, k = 1) {
  const r = seeded(seed + 13);
  const ph = [r() * 6, r() * 6, r() * 6];
  const drop = (px) => Math.max(1.5, (6 + Math.sin(px * 0.031 + ph[0]) * 5 + Math.sin(px * 0.083 + ph[1]) * 3 + Math.sin(px * 0.17 + ph[2]) * 1.5) * k * 1.4);
  const n = Math.max(2, Math.ceil(w / 6));
  const foot = Array.from({ length: n + 1 }, (_, i) => {
    const px = x + (w * i) / n;
    // It thins to nothing at both ends.
    const end = Math.min(1, Math.min(px - x, x + w - px) / 30);
    return [px, y + drop(px) * end];
  });
  const mat = (c, off, sc) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, y - 1.5 + off);
    for (const [px] of foot) g.lineTo(px, y - 1.5 + off);
    for (let i = foot.length - 1; i >= 0; i--) g.lineTo(foot[i][0], y + off + (foot[i][1] - y) * sc);
    g.closePath();
    g.fill();
  };
  mat('#2c4a26', 0, 1);
  mat('#3e6530', 0, 0.6);
  mat('#5d873c', -0.5, 0.18);
  for (let i = 0; i < w / 26; i++) {
    const [px, py] = foot[Math.floor(r() * foot.length)];
    if (py - y < 4 * k) continue;
    seg(g, 'rgba(44,74,38,.8)', 1, [[px, py - 1], [px + (r() - 0.5) * 3, py + 6 + r() * 14 * k]]);
  }
}

// ---------- Cargo ----------
// A crate: front, the lid seen, the side in depth, frame and brace.
export function crate(g, x, y, w, h, seed = 1, tone = '#7a5530') {
  const r = seeded(seed + 17);
  const d = Math.min(14, w * 0.18);
  poly(g, INKD, [[x - 1, y + 1], [x + d - 1, y - d * 0.7 - 1], [x + w + d + 1, y - d * 0.7 - 1], [x + w + d + 1, y + h - d * 0.7], [x + w + 1, y + h + 1], [x - 1, y + h + 1]]);
  poly(g, '#a47a48', [[x, y], [x + d, y - d * 0.7], [x + w + d, y - d * 0.7], [x + w, y]]);
  poly(g, '#402a16', [[x + w, y], [x + w + d, y - d * 0.7], [x + w + d, y + h - d * 0.7], [x + w, y + h]]);
  planks(g, x, y, w, h, seed, [tone, '#6c4a28', '#865f36'], Math.max(9, h / 4));
  const f = Math.max(4, Math.min(9, w * 0.11));
  for (const [bx, by, bw, bh] of [[x, y, w, f], [x, y + h - f, w, f], [x, y, f, h], [x + w - f, y, f, h]]) panel(g, bx, by, bw, bh, '#8a6034', 1, 0.8);
  if (r() < 0.7) {
    seg(g, INKD, f + 1.6, [[x + f, y + h - f], [x + w - f, y + f]]);
    seg(g, '#8a6034', f - 1, [[x + f, y + h - f], [x + w - f, y + f]]);
    seg(g, 'rgba(255,226,180,.2)', 1.2, [[x + f, y + h - f - 2], [x + w - f - 2, y + f]]);
  }
  for (const [nx, ny] of [[f / 2, f / 2], [w - f / 2, f / 2], [f / 2, h - f / 2], [w - f / 2, h - f / 2]]) rivet(g, x + nx, y + ny, 1.4);
  wear(g, x, y, w, h, r, (w * h) / 500);
}
// An oil drum standing, round in the light, two hoops, its lid.
export function drum(g, x, y, w = 30, h = 44, tone = '#5a6a5a', seed = 1) {
  const r = seeded(seed + 19);
  box(g, INKD, x - w / 2 - 1.4, y - h - 1, w + 2.8, h + 2, 5);
  box(g, tone, x - w / 2, y - h, w, h, 4);
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, 'rgba(0,0,0,.4)'], [0.25, 'rgba(255,230,190,.3)'], [0.55, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(x - w / 2, y - h, w, h);
  for (const k of [0.3, 0.68]) {
    box(g, INKD, x - w / 2 - 2, y - h * k - 3, w + 4, 6, 3);
    box(g, 'rgba(190,200,180,.3)', x - w / 2 - 1, y - h * k - 2, w + 2, 2, 1);
  }
  ell(g, INKD, x, y - h, w / 2 + 1, 5.5);
  ell(g, tone, x, y - h, w / 2 - 0.5, 4.2);
  ell(g, 'rgba(255,236,200,.22)', x - 3, y - h - 1, w / 3, 2.2);
  wear(g, x - w / 2, y - h, w, h, r, 14);
}
// A powder keg: bellied staves, iron hoops, a red mark.
export function keg(g, x, y, w = 30, h = 36, a = 0) {
  g.save();
  g.translate(x, y - h / 2);
  g.rotate(a);
  const side = (k) => {
    g.beginPath();
    g.moveTo(-w / 2 + 3 - k, -h / 2 - k);
    g.lineTo(w / 2 - 3 + k, -h / 2 - k);
    g.quadraticCurveTo(w / 2 + 6 + k, 0, w / 2 - 3 + k, h / 2 + k);
    g.lineTo(-w / 2 + 3 - k, h / 2 + k);
    g.quadraticCurveTo(-w / 2 - 6 - k, 0, -w / 2 + 3 - k, -h / 2 - k);
    g.closePath();
  };
  side(1.5);
  g.fillStyle = INKD;
  g.fill();
  side(0);
  g.fillStyle = '#7a4e2a';
  g.fill();
  g.save();
  g.clip();
  for (let s = -w / 2; s < w / 2; s += 6) seg(g, 'rgba(14,7,3,.45)', 0.9, [[s, -h / 2], [s * 1.2, 0], [s, h / 2]]);
  g.fillStyle = hgrad(g, -w / 2, w / 2, [[0, 'rgba(0,0,0,.35)'], [0.28, 'rgba(255,214,150,.26)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(-w, -h, w * 2, h * 2);
  for (const yy of [-h * 0.32, h * 0.32]) {
    seg(g, INKD, 5, [[-w, yy], [w, yy]]);
    seg(g, '#77726a', 2, [[-w, yy - 0.6], [w, yy - 0.6]]);
  }
  g.restore();
  box(g, '#a32a1e', -7, -5, 14, 10, 2);
  seg(g, '#f2dcae', 1.6, [[-3, 2], [0, -3], [3, 2]]);
  g.restore();
}
export function sackPile(g, x, y, n, seed) {
  const r = seeded(seed + 23);
  for (let i = 0; i < n; i++) {
    const px = x + (i % 3) * 22 + (i >= 3 ? 11 : 0) + (r() - 0.5) * 3;
    const py = y - (i >= 3 ? 15 : 0);
    box(g, INKD, px - 13, py - 18, 26, 19, 8);
    box(g, ['#8a7a58', '#7a6a4a', '#968560'][(r() * 3) | 0], px - 12, py - 17, 24, 17, 7);
    ell(g, 'rgba(255,236,196,.2)', px - 4, py - 13, 7, 3);
    seg(g, 'rgba(20,14,8,.5)', 1, [[px - 9, py - 5], [px, py - 3], [px + 9, py - 7]]);
  }
}
// A forklift side on, facing f (1 right): counterweight, cab cage, mast and forks, wheels, an amber beacon. `driver` draws who's at the wheel.
export function forklift(g, x, y, f = 1, lift = 0, wheel = 0, driver = null) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  // Mast and forks, ahead.
  for (const mx of [32, 40]) panel(g, mx, -86, 5, 84, '#3a3631', 1);
  panel(g, 30, -86, 18, 5, '#57514a', 1);
  panel(g, 46, -14 - lift, 28, 5, '#77726a', 1);
  panel(g, 44, -38 - lift, 5, 29, '#57514a', 1);
  // The cab's cage.
  for (const [ax, ay, bx, by] of [[-24, -34, -18, -80], [18, -34, 12, -80], [-18, -80, 14, -80]]) {
    seg(g, INKD, 6.4, [[ax, ay], [bx, by]]);
    seg(g, '#4c4842', 3.4, [[ax, ay], [bx, by]]);
    seg(g, 'rgba(255,226,180,.3)', 1, [[ax - 1, ay], [bx - 1, by]]);
  }
  driver?.(g);
  // The body: counterweight rounded at the back, the hood, a seat, the wheel.
  const body = (grow, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-44 - grow, -8 + grow);
    g.quadraticCurveTo(-50 - grow, -40 - grow, -28, -42 - grow);
    g.lineTo(-8, -42 - grow);
    g.lineTo(-2, -32 - grow);
    g.lineTo(20 + grow, -32 - grow);
    g.lineTo(30 + grow, -22);
    g.lineTo(30 + grow, -8 + grow);
    g.closePath();
    g.fill();
  };
  body(1.6, INKD);
  body(0, '#c08a22');
  g.fillStyle = vgrad(g, -42, -8, [[0, 'rgba(255,236,180,.38)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(20,8,2,.55)']]);
  g.beginPath();
  g.moveTo(-44, -8);
  g.quadraticCurveTo(-50, -40, -28, -42);
  g.lineTo(-8, -42);
  g.lineTo(-2, -32);
  g.lineTo(20, -32);
  g.lineTo(30, -22);
  g.lineTo(30, -8);
  g.closePath();
  g.fill();
  box(g, '#211d19', -38, -28, 22, 11, 3);
  for (let i = 0; i < 4; i++) box(g, '#6a6258', -36 + i * 5, -26, 2.4, 7);
  seg(g, INKD, 3, [[8, -32], [3, -46]]);
  ell(g, INKD, 2, -47, 6, 2.4);
  wear(g, -42, -40, 68, 30, seeded(77), 22);
  // Beacon on the roof, headlamp.
  box(g, INKD, -8, -87, 10, 7, 3);
  box(g, '#ffb03a', -7, -86, 8, 5, 2);
  ell(g, INKD, 27, -26, 5, 5);
  ell(g, '#ffe8b0', 27, -26, 3.4, 3.4);
  for (const [wx, wr] of [[-26, 13], [20, 11]]) {
    ell(g, INKD, wx, -wr, wr + 1.6, wr + 1.6);
    ell(g, '#24211e', wx, -wr, wr, wr);
    ell(g, '#77726a', wx, -wr, wr * 0.48, wr * 0.48);
    for (let i = 0; i < 4; i++) {
      const a = wheel + (i * Math.PI) / 2;
      rivet(g, wx + Math.cos(a) * wr * 0.28, -wr + Math.sin(a) * wr * 0.28, 1.2);
    }
    seg(g, 'rgba(255,230,190,.18)', 2, [[wx - wr * 0.7, -wr * 1.7], [wx, -wr * 2 + 2]]);
  }
  g.restore();
}
// A steel I beam column with riveted plates and rust run down it.
export function column(g, x, y0, y1, w = 26, seed = 1) {
  panel(g, x - w / 2, y0, w, y1 - y0, '#4a4540', 1);
  box(g, '#28241f', x - w / 2 + 6, y0, w - 12, y1 - y0);
  box(g, 'rgba(255,224,178,.14)', x - w / 2 + 6, y0, 1.4, y1 - y0);
  for (let y = y0 + 16; y < y1 - 10; y += 30) {
    rivet(g, x - w / 2 + 3, y);
    rivet(g, x + w / 2 - 3, y);
  }
  const r = seeded(seed + 29);
  for (let i = 0; i < 6; i++) {
    const yy = y0 + r() * (y1 - y0 - 40);
    box(g, 'rgba(130,68,30,.28)', x - w / 2 + 2 + r() * (w - 6), yy, 1.6 + r() * 2, 14 + r() * 40, 1);
  }
  panel(g, x - w / 2 - 7, y1 - 12, w + 14, 12, '#3a3631', 1);
  for (const dx of [-w / 2 - 2, w / 2 + 2]) rivet(g, x + dx, y1 - 6);
}
// A pipe along, its flanges and brackets.
export function pipe(g, x0, x1, y, r, tone = '#5e5248') {
  box(g, INKD, x0, y - r - 1.2, x1 - x0, r * 2 + 2.4);
  box(g, tone, x0, y - r, x1 - x0, r * 2);
  g.fillStyle = vgrad(g, y - r, y + r, [[0, 'rgba(0,0,0,.2)'], [0.28, 'rgba(255,230,190,.34)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(x0, y - r, x1 - x0, r * 2);
  for (let x = x0 + 30; x < x1; x += 130) {
    panel(g, x, y - r - 3, 9, r * 2 + 6, '#6e645a', 1);
    rivet(g, x + 4.5, y - r, 1.2);
    rivet(g, x + 4.5, y + r, 1.2);
  }
}
// A chain hanging from y0 down to y1.
export function hang(g, x, y0, y1) {
  for (let y = y0, i = 0; y < y1; y += 6, i++) {
    g.strokeStyle = INKD;
    g.lineWidth = 3.4;
    g.beginPath();
    g.ellipse(x, y + 3, i % 2 ? 2.6 : 0.6, 4, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#7d756a';
    g.lineWidth = 1.4;
    g.stroke();
  }
}
// A hanging industrial lamp: the flex, an enamel shade, the bulb. (x, y) the bulb.
export function highLamp(g, x, y, drop = 60) {
  hang(g, x, y - drop, y - 14);
  poly(g, INKD, [[x - 21, y + 1], [x - 8, y - 16], [x + 8, y - 16], [x + 21, y + 1]]);
  poly(g, '#3e4a40', [[x - 19, y], [x - 7, y - 14.5], [x + 7, y - 14.5], [x + 19, y]]);
  seg(g, 'rgba(255,232,190,.4)', 1.4, [[x - 16, y - 1], [x - 6, y - 13]]);
  ell(g, '#fff0c4', x, y + 2, 7, 4);
}
// Parcademy's banner (the road flag's): black swallowtail, gold trim, a laurel round a cream point, tassels. `mourn`: a black ribbon over it.
export function banner(g, x, y, s = 1, mourn = false) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  panel(g, -26, -4, 52, 6, '#c39c46', 2);
  const tail = () => {
    g.beginPath();
    g.moveTo(-20, 2);
    g.lineTo(20, 2);
    g.lineTo(20, 70);
    g.lineTo(0, 56);
    g.lineTo(-20, 70);
    g.closePath();
  };
  tail();
  g.strokeStyle = INKD;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#17141a';
  g.fill();
  g.save();
  g.clip();
  for (const [px, al] of [[-12, 0.1], [3, 0.07], [15, 0.12]]) box(g, `rgba(255,236,200,${al})`, px, 0, 4, 74);
  g.restore();
  seg(g, '#c39c46', 1.6, [[-16, 5], [-16, 61], [0, 51], [16, 61], [16, 5]]);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + d * (0.35 + i * 0.42);
      ell(g, '#d6ad48', Math.cos(a) * 11, 27 + Math.sin(a) * 11, 3.4, 1.6, a + Math.PI / 2 + d * 0.5);
    }
    seg(g, '#c39c46', 1, [[d * 22, 2], [d * 23, 22]]);
    ell(g, '#d6ad48', d * 23, 26, 2.6, 4.6);
  }
  ell(g, '#efe4c6', 0, 26, 3.4, 3.4);
  if (mourn) {
    poly(g, '#050405', [[-20, 2], [-8, 2], [20, 40], [20, 52]]);
    seg(g, 'rgba(255,255,255,.14)', 1, [[-14, 3], [20, 46]]);
  }
  g.restore();
}
// A bare wall lamp in its cage.
export function cageLamp(g, x, y) {
  panel(g, x - 4, y - 16, 8, 7, '#57514a', 1);
  ell(g, '#ffe6a8', x, y - 3, 5, 7);
  for (const dx of [-5.5, 0, 5.5]) seg(g, INKD, 1.4, [[x + dx, y - 11], [x + dx * 0.8, y + 5]]);
  seg(g, INKD, 1.4, [[x - 6, y - 3], [x + 6, y - 3]]);
}

// ---------- The far wall, a tile `w` wide at x0: brick below, cladding and windows above, columns, pipes, offices, banners ----------
export function farWall(g, x0, w, n) {
  const r = seeded(n * 97 + 5000);
  // Upper wall: big riveted sheets, each its own tone.
  g.fillStyle = vgrad(g, -520, 200, [[0, '#14110f'], [0.5, '#241e1b'], [1, '#33291f']]);
  g.fillRect(x0, -520, w, 720);
  for (let y = -470; y < 190; y += 110) {
    for (let x = x0 + ((y / 110) & 1 ? 60 : 0); x < x0 + w; x += 160) {
      box(g, r() < 0.5 ? 'rgba(255,214,170,.045)' : 'rgba(0,0,0,.12)', x + 2, y + 2, 156, 106, 3);
      for (const [dx, dy] of [[9, 9], [149, 9], [9, 99], [149, 99]]) rivet(g, x + dx, y + dy, 1.6);
    }
  }
  wear(g, x0, -470, w, 660, r, 150);
  // Lower wall: old brick up to the sheets, a stone string course between.
  bricks(g, x0, 170, w, 270, n * 7, ['#1c120d', '#4a2b1f', '#573324', '#41261b', '#5e3a28']);
  panel(g, x0 - 4, 158, w + 8, 13, '#6e6252', 1, 0.8);
  // A tall arched window high up, night behind it, mullions.
  const wx = x0 + 160 + (n % 2) * 30;
  const arch = (grow) => {
    g.beginPath();
    g.moveTo(wx - 46 - grow, 40 + grow);
    g.lineTo(wx - 46 - grow, -130);
    g.arc(wx, -130, 46 + grow, Math.PI, 0);
    g.lineTo(wx + 46 + grow, 40 + grow);
    g.closePath();
  };
  arch(10);
  g.fillStyle = '#5a4a3a';
  g.fill();
  arch(3);
  g.fillStyle = INKD;
  g.fill();
  arch(0);
  g.fillStyle = vgrad(g, -180, 40, [[0, '#3b5878'], [1, '#162334']]);
  g.fill();
  g.save();
  arch(0);
  g.clip();
  for (let i = 0; i < 10; i++) box(g, 'rgba(200,222,250,.07)', wx - 46 + r() * 90, -170 + r() * 190, 6 + r() * 12, 30);
  for (const dx of [-15, 15]) seg(g, '#171310', 4, [[wx + dx, -180], [wx + dx, 42]]);
  for (let y = -130; y < 40; y += 42) seg(g, '#171310', 4, [[wx - 48, y], [wx + 48, y]]);
  g.restore();
  panel(g, wx - 58, 40, 116, 11, '#7a6c58', 1);
  // An office on a gallery, its windows lit, on every other tile; ducting and a fan on the rest.
  const ox = x0 + 470;
  if (n % 2 === 0) {
    panel(g, ox - 92, -56, 184, 112, '#3a2f26', 3);
    for (let i = 0; i < 4; i++) {
      const lit = r() < 0.65;
      panel(g, ox - 82 + i * 43, -40, 34, 50, lit ? '#d9a85a' : '#1a1a20', 1, lit ? 0.4 : 1);
      if (lit && r() < 0.6) {
        ell(g, 'rgba(40,26,14,.8)', ox - 66 + i * 43, -8, 7, 7);
        box(g, 'rgba(40,26,14,.8)', ox - 76 + i * 43, -2, 20, 12, 4);
      }
      seg(g, INKD, 1.6, [[ox - 65 + i * 43, -40], [ox - 65 + i * 43, 10]]);
    }
    panel(g, ox - 104, 56, 208, 12, '#57514a', 1);
    for (let x = ox - 98; x <= ox + 98; x += 28) seg(g, '#6a635a', 2.4, [[x, 56], [x, 32]]);
    seg(g, '#8a8278', 3, [[ox - 102, 32], [ox + 102, 32]]);
    for (const d of [-1, 1]) seg(g, '#2c2824', 6, [[ox + d * 84, 68], [ox + d * 52, 108]]);
  } else {
    pipe(g, ox - 110, ox + 110, -60, 17, '#4e5650');
    ell(g, INKD, ox, 30, 43, 43);
    ell(g, '#4a443c', ox, 30, 40, 40);
    ell(g, '#0b0908', ox, 30, 32, 32);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + n;
      poly(g, '#5e574e', [[ox, 30], [ox + Math.cos(a) * 30, 30 + Math.sin(a) * 30], [ox + Math.cos(a + 0.6) * 28, 30 + Math.sin(a + 0.6) * 28]]);
    }
    for (let y = 8; y < 60; y += 13) seg(g, '#2a2622', 2.4, [[ox - 34, y], [ox + 34, y]]);
    rivet(g, ox, 30, 6);
  }
  // Columns, pipes across, a banner, painted bay number, sagging cable.
  pipe(g, x0, x0 + w, 120, 8);
  pipe(g, x0, x0 + w, 141, 4.5, '#7d5a1e');
  for (const cx of [x0 + 8, x0 + 328]) column(g, cx, -520, 440, 30, n * 3 + cx);
  if (n % 3 === 0) banner(g, x0 + 328, -96, 1.5);
  g.globalAlpha = 0.4;
  g.fillStyle = '#d8ccaa';
  g.font = '800 42px Sora, sans-serif';
  g.textAlign = 'center';
  g.fillText(String(((n % 9) + 9) % 9 + 1), x0 + 328, 268);
  g.textAlign = 'start';
  g.globalAlpha = 1;
  for (const [cy, sag] of [[-300, 34], [-246, 22]]) {
    g.strokeStyle = INKD;
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(x0, cy);
    g.quadraticCurveTo(x0 + w / 2, cy + sag * 2, x0 + w, cy);
    g.stroke();
  }
  // The roof truss across the top.
  for (const y of [-448, -396]) panel(g, x0 - 4, y, w + 8, 10, '#3a3530', 1);
  for (let x = x0; x < x0 + w; x += 80) {
    seg(g, '#2c2824', 6, [[x, -440], [x + 40, -390], [x + 80, -440]]);
    rivet(g, x, -442, 2.4);
  }
  // Air: haze at the foot, dark at the top.
  g.fillStyle = vgrad(g, 250, 440, [[0, 'rgba(110,96,84,0)'], [1, 'rgba(118,104,90,.34)']]);
  g.fillRect(x0, 250, w, 190);
}

// ---------- What stands about on the floor, mid distance (drawn once each, at (0, 0) on the floor) ----------
export const PROP = {
  // [left, top, width, height], painter
  crates: [[-70, -130, 160, 134], (g) => {
    contact(g, 6, 0, 140);
    crate(g, -62, -46, 54, 46, 3);
    crate(g, -2, -38, 46, 38, 5, '#6c4a28');
    crate(g, -48, -84, 44, 38, 9, '#865f36');
    crate(g, 46, -30, 30, 30, 11);
  }],
  tall: [[-60, -190, 140, 194], (g) => {
    contact(g, 8, 0, 130);
    crate(g, -52, -56, 62, 56, 21);
    crate(g, 14, -52, 50, 52, 25, '#6c4a28');
    crate(g, -38, -108, 56, 52, 27, '#865f36');
    crate(g, -26, -146, 38, 38, 29);
  }],
  drums: [[-56, -104, 120, 108], (g) => {
    contact(g, 6, 0, 108);
    drum(g, -32, 0, 32, 48, '#5a6a56', 1);
    drum(g, 2, 0, 32, 48, '#8a3e2a', 2);
    drum(g, 36, 0, 32, 48, '#4a5a68', 3);
    drum(g, -14, -48, 30, 44, '#8a6a2a', 4);
  }],
  sacks: [[-34, -50, 90, 54], (g) => {
    contact(g, 12, 0, 80);
    sackPile(g, -10, 0, 5, 7);
  }],
  rack: [[-86, -214, 172, 218], (g) => {
    contact(g, 0, 0, 170);
    for (const x of [-78, 74]) panel(g, x, -210, 7, 210, '#3c5468', 1);
    for (const y of [-152, -88, -24]) {
      crate(g, -66, y - 40, 42, 40, y + 400);
      sackPile(g, -6, y, 2, y + 3);
      crate(g, 36, y - 32, 30, 32, y + 409, '#6c4a28');
      panel(g, -82, y, 168, 8, '#b4641e', 1);
    }
    seg(g, '#3c5468', 3, [[-74, -20], [76, -146]]);
  }],
  lift: [[-56, -92, 140, 96], (g) => {
    contact(g, 6, 0, 120);
    forklift(g, 0, 0, 1, 0);
  }],
  liftUp: [[-90, -140, 150, 144], (g) => {
    contact(g, -4, 0, 120);
    forklift(g, 0, 0, -1, 52);
    crate(g, -76, -98, 34, 32, 41);
  }],
  tarp: [[-72, -76, 150, 80], (g) => {
    contact(g, 4, 0, 140);
    poly(g, INKD, [[-66, 1], [-56, -46], [-18, -68], [26, -52], [60, -58], [70, 1]]);
    poly(g, '#4c5240', [[-64, 0], [-54, -44], [-18, -65], [26, -49], [58, -55], [68, 0]]);
    for (const [a, b] of [[-18, -40], [26, 8], [58, 50]]) seg(g, 'rgba(0,0,0,.35)', 3, [[a, -58], [(a + b) / 2, -30], [b, -2]]);
    seg(g, 'rgba(226,232,190,.25)', 2.4, [[-54, -43], [-18, -63], [24, -48]]);
    seg(g, '#c9a466', 1.6, [[-62, -20], [0, -34], [66, -22]]);
  }],
};

export { jawTrap, hungTrap, glow, box, rivet, wear };

// A ventilation duct along a wall under its ceiling (Dec 8, Adrian: "vents ... hang ventilation thingies" to fill the bare wall up high).
// Galvanised sheet: a rectangular trunk 15 deep, its top lit, its belly in shade and a soft shadow on the wall under it; a flanged joint
// every 50-80 with its bolts; pairs of hanger rods up to the ceiling (`t`) with a strap under the trunk; registers dropping off it on a
// short neck (louvres); a small pipe on clips running under it. Ends: `cap` a flanged end, else it runs into the wall. Sized to a 52 man.
export function duct(g, x0, x1, y, seed, { t = y - 30, regs = [], pipe = true, capL = false, capR = false } = {}) {
  const H = 15;
  const r = seeded(seed);
  // Its shadow on the wall, soft, under and a little right (the lamps are under it, so it's faint).
  g.fillStyle = vgrad(g, y + H + 5, y + H + 22, [[0, 'rgba(8,6,4,.32)'], [1, 'rgba(8,6,4,0)']]);
  g.fillRect(x0 + 4, y + H + 5, x1 - x0, 17);
  // The pipe under it first (behind the registers' necks): a thin run on clips, its top lit.
  if (pipe) {
    const py = y + H + 14;
    box(g, INKD, x0, py - 2.6, x1 - x0, 5.2, 2.6);
    box(g, '#5e5248', x0, py - 1.8, x1 - x0, 3.6, 1.8);
    box(g, 'rgba(255,232,196,.3)', x0, py - 1.6, x1 - x0, 1);
    for (let x = x0 + 30 + r() * 20; x < x1 - 10; x += 90 + r() * 40) {
      box(g, INKD, x - 2, py - 4, 4, 8, 1);
      box(g, '#7a7068', x - 1.3, py - 3.3, 2.6, 6.6, 1);
    }
  }
  // The joints, then the hangers at every other one.
  const joints = [];
  for (let x = x0 + 40 + r() * 30; x < x1 - 30; x += 50 + r() * 30) joints.push(x);
  joints.forEach((x, i) => {
    if (i % 2) return;
    for (const d of [-3, 3]) {
      seg(g, INKD, 2, [[x + d, t], [x + d, y + H + 2]]);
      seg(g, '#6a6a68', 0.9, [[x + d, t], [x + d, y + H + 2]]);
    }
  });
  // Its underside, seen from below (it's over your head): a dark band from the front's foot back to the wall, the hanger straps across it.
  box(g, INKD, x0, y + H - 1, x1 - x0, 7.4, 1.5);
  g.fillStyle = vgrad(g, y + H, y + H + 6, [[0, '#4a5054'], [1, '#2e3236']]);
  g.fillRect(x0 + 0.6, y + H, x1 - x0 - 1.2, 5.6);
  // The trunk: edge, sheet, light from above, its belly dark.
  box(g, INKD, x0, y - 1.4, x1 - x0, H + 2.8, 1.5);
  box(g, '#737a7e', x0, y, x1 - x0, H, 1);
  g.fillStyle = vgrad(g, y, y + H, [[0, 'rgba(255,240,215,.26)'], [0.25, 'rgba(255,240,215,.06)'], [0.6, 'rgba(0,0,0,.04)'], [1, 'rgba(0,0,0,.36)']]);
  g.fillRect(x0, y, x1 - x0, H);
  box(g, 'rgba(255,244,222,.5)', x0, y + 0.4, x1 - x0, 1.1);
  // A faint crease down the middle of each length (the sheet's cross-break), never ruled: a soft diagonal pair.
  for (let k = 0; k <= joints.length; k++) {
    const a = k ? joints[k - 1] : x0;
    const b = k < joints.length ? joints[k] : x1;
    if (b - a < 24) continue;
    const m = (a + b) / 2;
    seg(g, 'rgba(255,240,215,.08)', 1.4, [[a + 4, y + 2], [m, y + H / 2], [b - 4, y + 2]]);
    seg(g, 'rgba(0,0,0,.1)', 1.4, [[a + 4, y + H - 2], [m, y + H / 2 + 1], [b - 4, y + H - 2]]);
    // Some lengths duller than others (a replaced section, old zinc).
    if (r() < 0.35) box(g, 'rgba(60,50,40,.12)', a + 2, y + 1, b - a - 4, H - 2);
  }
  // The flanges: a band proud of the sheet, a bolt top and bottom; the hanger's strap under the trunk.
  joints.forEach((x, i) => {
    box(g, INKD, x - 2.6, y - 2.4, 5.2, H + 4.8, 1);
    box(g, '#868d90', x - 1.8, y - 1.6, 3.6, H + 3.2, 1);
    box(g, 'rgba(255,244,222,.4)', x - 1.6, y - 1.4, 1, H + 2.8);
    for (const by of [y + 1.4, y + H - 1.4]) ell(g, '#2a2a28', x, by, 0.9, 0.9);
    // The flange carried round the underside, then the strap under it.
    box(g, INKD, x - 2.6, y + H, 5.2, 6.4, 1);
    box(g, '#5e6466', x - 1.8, y + H + 0.6, 3.6, 5);
    if (!(i % 2)) {
      box(g, INKD, x - 5, y + H + 5.2, 10, 2.4, 1);
      box(g, '#5e6062', x - 4.4, y + H + 5.6, 8.8, 1.4);
    }
  });
  // The ends.
  for (const [on, x] of [[capL, x0], [capR, x1]]) {
    if (!on) continue;
    box(g, INKD, x - 3, y - 3, 6, H + 12, 1.5);
    box(g, '#7e8588', x - 2.2, y - 2.2, 4.4, H + 4.4, 1);
    box(g, '#565c60', x - 2.2, y + H + 2.2, 4.4, 5.6, 1);
  }
  // The registers: a neck down off the trunk's belly, a louvred grille box at its foot.
  for (const x of regs) {
    const ny = y + H + 5;
    box(g, INKD, x - 5, ny - 1, 10, 9, 1);
    box(g, '#6a7174', x - 4, ny, 8, 8);
    box(g, 'rgba(0,0,0,.25)', x + 1, ny, 3, 8);
    box(g, INKD, x - 12, ny + 7, 24, 9, 1.5);
    box(g, '#7a8184', x - 11, ny + 8, 22, 7, 1);
    for (let k = 0; k < 3; k++) {
      box(g, '#2a2c2e', x - 9, ny + 9 + k * 2, 18, 1);
      box(g, 'rgba(255,244,222,.3)', x - 9, ny + 8.4 + k * 2, 18, 0.6);
    }
    // A thread of dust streaked down the wall under it.
    g.fillStyle = vgrad(g, ny + 16, ny + 46, [[0, 'rgba(40,32,24,.14)'], [1, 'rgba(40,32,24,0)']]);
    g.fillRect(x - 8, ny + 16, 16, 30);
  }
}
