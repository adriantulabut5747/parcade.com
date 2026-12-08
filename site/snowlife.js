// Area 1's life on the way down (Nov 27, Adrian: "so bland after I land, there's no life", as much as possible, it's the first impression;
// he picked "mixed beats": wild things early, The Boss's men's work later). The animals that run when you come near (ravens on a dead
// tree, a hare that hops the crevasse ahead of you, two goats on a crag over the slope, a stag in the open before the tent), and the props
// of the beats (the dead tree, the crag, the broken footbridge over the frozen creek and its frozen fall, the logging yard's hauler, log
// stack and sawhorse). snow.js stamps the props (`paintLife`) and calls `drawLife` after the floors. Every shape, spot and timing mine.
import { INK } from './heroes.js';
import { onPlane } from './depth.js';
import { play } from './audio.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
function contact(g, x, y, w, a = 0.45) {
  g.save();
  g.translate(x, y + 1);
  g.scale(1, 0.16);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, w);
  f.addColorStop(0, `rgba(10,16,32,${a})`);
  f.addColorStop(1, 'rgba(10,16,32,0)');
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, w, 0, TAU);
  g.fill();
  g.restore();
}
const SNOW = '#eef3fa';

// ---------- Props (baked once, stamped by snow.js) ----------
export const LIFE_BOX = { snag: [-50, -160, 100, 166], crag: [-60, -72, 120, 76], fbridge: [-16, -42, 46, 170], fstub: [-24, -36, 36, 76], icefall: [-34, -4, 68, 172], cat: [-70, -82, 124, 86], logs: [-48, -36, 96, 40], saw: [-36, -34, 72, 38] };
export const LIFE_FOOT = { snag: 8, crag: 30, fbridge: 4, fstub: 4, icefall: 0, cat: 46, logs: 30, saw: 18 };
// How far back on its floor each stands (2.5D). The frozen fall hangs on the floor's front, just before its rock.
export const LIFE_Z = { snag: 12, crag: 14, fbridge: 2, fstub: 2, icefall: -16.5, cat: 12, logs: 10, saw: 5 };
// How much room each needs clear of trees.
export const LIFE_ROOM = { snag: 40, crag: 70, fbridge: 30, fstub: 30, icefall: 40, cat: 90, logs: 60, saw: 40 };

// The dead tree's branches: [height, reach]; the ravens sit near their ends.
const BRANCHES = [[-96, -30], [-112, 26], [-128, -18], [-84, 34]];
const perchOf = ([h, reach]) => [reach * 0.78, h - 3 - Math.abs(reach) * 0.12];
function snag(g, x, y) {
  contact(g, x, y, 22);
  g.save();
  g.translate(x, y);
  ink(g, '#4b4741', () => {
    g.moveTo(-7, 1);
    g.quadraticCurveTo(-5, -60, -3, -138);
    g.lineTo(-1, -146);
    g.lineTo(1, -139);
    g.lineTo(3, -150);
    g.lineTo(4, -134);
    g.quadraticCurveTo(5, -60, 8, 1);
    g.closePath();
  });
  // Bark split along the trunk, moonlit on the left.
  line(g, 'rgba(170,184,210,.45)', 1.2, [[-5, -4], [-4, -70], [-2.5, -128]]);
  line(g, 'rgba(20,18,16,.6)', 0.8, [[2, -10], [2.5, -60], [1.5, -110]]);
  for (const [h, reach] of BRANCHES) {
    const d = Math.sign(reach);
    const sx = d * 2.5;
    g.lineCap = 'round';
    line(g, INK, 4.2, [[sx, h + 4], [reach * 0.5, h - 2], [reach, h - 4 - Math.abs(reach) * 0.15]]);
    line(g, '#57524b', 2.4, [[sx, h + 4], [reach * 0.5, h - 2], [reach, h - 4 - Math.abs(reach) * 0.15]]);
    // A twig off each, and snow along the top.
    line(g, '#57524b', 1.2, [[reach * 0.55, h - 2], [reach * 0.75, h - 14]]);
    line(g, 'rgba(240,245,252,.9)', 1.4, [[reach * 0.2, h - 0.5], [reach * 0.6, h - 3.6]]);
    g.lineCap = 'butt';
  }
  ell(g, SNOW, 0, 0, 13, 2.6);
  ell(g, 'rgba(240,245,252,.9)', -1, -147, 2.4, 1.2);
  g.restore();
}
// A crag on the slope's far side, two snowy ledges for the goats.
const CRAG_PERCH = [[-17, -60], [17, -46]];
function crag(g, x, y, sl = 0) {
  contact(g, x, y, 58, 0.5);
  g.save();
  g.translate(x, y);
  // On a slope (`sl`, drop per unit x) its foot follows the ground; the rock stays upright.
  g.transform(1, sl, 0, 1, 0, 0);
  const out = [[-56, 2], [-50, -26], [-38, -48], [-26, -62], [-8, -61], [0, -50], [8, -47], [26, -48], [42, -30], [52, -10], [56, 2]];
  ink(g, '#2b3550', () => pts(g, out), 1.6);
  // Facets: the moon's side lit, the far side deep, a crack or two at the rock's one tilt.
  for (const [c, list] of [
    ['rgba(132,150,190,.42)', [[-50, -26], [-38, -48], [-26, -62], [-22, -40], [-34, -18]]],
    ['rgba(132,150,190,.3)', [[0, -50], [8, -47], [12, -30], [2, -26]]],
    ['rgba(6,9,18,.5)', [[26, -48], [42, -30], [52, -10], [56, 2], [30, 2], [22, -24]]],
    ['rgba(6,9,18,.35)', [[-8, -61], [0, -50], [2, -26], [-10, -14], [-22, -40]]],
  ])
    pts(g, list), (g.fillStyle = c), g.fill();
  line(g, 'rgba(4,6,12,.6)', 1.1, [[-30, -10], [-14, -30], [-6, -44]]);
  line(g, 'rgba(4,6,12,.5)', 1, [[14, -8], [24, -26]]);
  // Snow on the ledges, curled over their lips.
  for (const [a, b, top] of [[-34, -4, -62], [2, 32, -48]]) {
    ink(g, SNOW, () => {
      g.moveTo(a, top + 4);
      g.quadraticCurveTo((a + b) / 2, top - 3.5, b, top + 3);
      g.quadraticCurveTo(b - 2, top + 7, b - 6, top + 6);
      g.quadraticCurveTo((a + b) / 2, top + 3, a + 4, top + 7);
      g.closePath();
    }, 1);
    ell(g, 'rgba(140,160,200,.55)', (a + b) / 2 + 3, top + 5, (b - a) * 0.36, 1.2);
  }
  // A drift banked at its foot.
  ink(g, '#e6edf8', () => {
    g.moveTo(-58, 2);
    g.quadraticCurveTo(-36, -10, -10, -2);
    g.quadraticCurveTo(24, -8, 58, 2);
    g.closePath();
  }, 1);
  g.restore();
}
// The broken footbridge over the frozen creek: its near post on the bank, the rest hanging down the gorge on its ropes.
const PLANKS = [[6, 8, 0.2], [9, 26, -0.15], [11, 44, 0.12], [12, 62, -0.1], [13, 80, 0.16], [13.5, 98, -0.06]];
function fbridge(g, x, y) {
  g.save();
  g.translate(x, y);
  ink(g, '#33261a', () => g.rect(-10, -26, 4.5, 27), 1);
  ink(g, '#4a3424', () => g.rect(-3, -34, 6, 35), 1.2);
  ell(g, SNOW, 0, -34, 4.5, 1.6);
  ell(g, SNOW, -7.8, -26, 3.5, 1.3);
  // The ropes: tied round the post, down over the lip, hanging straight into the gorge.
  for (const [dx, c] of [[0, '#b9ab8a'], [4, '#8e8168']]) line(g, c, 1.2, [[1, -30], [8 + dx, -6], [11 + dx, 30], [13 + dx, 120]]);
  for (const [px, py, a] of PLANKS) {
    g.save();
    g.translate(px + 2, py);
    g.rotate(a + 1.45);
    ink(g, '#5a4029', () => g.rect(-9, -2.4, 18, 4.8), 0.9);
    g.restore();
  }
  line(g, 'rgba(240,245,252,.8)', 1.2, [[5, -14], [9, -4]]);
  g.restore();
}
function fstub(g, x, y) {
  g.save();
  g.translate(x, y);
  ink(g, '#4a3424', () => g.rect(-3, -30, 6, 31), 1.2);
  ell(g, SNOW, 0, -30, 4.5, 1.6);
  for (const [dx, c] of [[0, '#b9ab8a'], [-4, '#8e8168']]) line(g, c, 1.2, [[-1, -26], [-8 + dx, -4], [-11 + dx, 22], [-10 + dx, 34]]);
  for (const [px, py, a] of [[-11, 8, -0.3], [-13, 24, 0.2]]) {
    g.save();
    g.translate(px, py);
    g.rotate(a + 1.5);
    ink(g, '#5a4029', () => g.rect(-8, -2.2, 16, 4.4), 0.9);
    g.restore();
  }
  // Frayed rope ends.
  for (const dx of [-1, 1.5, 3]) line(g, '#b9ab8a', 0.6, [[-10, 34], [-10 + dx, 38]]);
  g.restore();
}
// The creek froze where it went over the ledge: a curtain of ice down the rock, columns bulging, icicles at their feet.
function icefall(g, x, y, r) {
  g.save();
  g.translate(x, y);
  // Columns of every width and length, overlapping, each narrow where it leaves the lip, swelling, then dripping to a point, so the edge is
  // ragged and nothing reads as a sheet (Nov 27, rated: a backing sheet and even columns read as a hung banner). Long ones in the middle.
  const cols = [];
  for (let i = 0; i < 9; i++) {
    const cx = -24 + i * 6 + (r() - 0.5) * 3;
    const mid = 1 - Math.abs(i - 4) / 5;
    cols.push({ cx, w: 3 + r() * 3.5 + mid * 2, len: 28 + mid * 100 + r() * 36, sw: 0.45 + r() * 0.3 });
  }
  cols.sort((a, b) => a.len - b.len);
  for (const { cx, w, len, sw } of cols) {
    const side = (d) => {
      const out = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const bulge = Math.sin(u * Math.PI * (2 + sw * 2)) * 0.8;
        const ww = w * (0.55 + Math.sin(Math.min(1, u / sw) * Math.PI * 0.5) * 0.45 - u * u * 0.6) + bulge;
        out.push([cx + d * Math.max(0.6, ww), 7 + u * len]);
      }
      return out;
    };
    const L = side(-1);
    const R = side(1).reverse();
    ink(g, '#bcd3ec', () => {
      g.moveTo(L[0][0], L[0][1]);
      for (const [px, py] of L.slice(1)) g.lineTo(px, py);
      g.lineTo(cx, 7 + len + 8);
      for (const [px, py] of R) g.lineTo(px, py);
      g.closePath();
    }, 0.9);
    line(g, 'rgba(250,253,255,.9)', 1.1, L.slice(1, 6).map(([px, py]) => [px + 1.3, py]));
    line(g, 'rgba(96,128,178,.6)', 1, R.slice(2, 8).map(([px, py]) => [px - 1.2, py]));
    // Frozen bulges where the water piled up as it went.
    for (let n = 0; n < 2; n++) ell(g, 'rgba(232,242,252,.8)', cx + (r() - 0.6) * w, 14 + r() * len * 0.7, w * 0.55, 2.2);
  }
  // Snow-ice heaped over the lip where the creek went over, no rim.
  ell(g, 'rgba(226,238,250,.95)', 0, 6, 27, 4.4);
  ell(g, 'rgba(255,255,255,.9)', -8, 4.6, 11, 1.4);
  g.restore();
}
// The logging yard's tracked hauler (Nov 27): cab at the front (facing left, up the road you come down), a log bed behind, headlights on,
// engine idling (its exhaust is live). Worn ochre paint, snow on the roof and the load.
const CAT_LAMP = [-55, -31];
function cat(g, x, y) {
  contact(g, x - 6, y, 70, 0.55);
  g.save();
  g.translate(x, y);
  // The load bed: stakes, three logs chained down.
  ink(g, '#3e3022', () => g.rect(-12, -30, 56, 5), 1.1);
  for (const sx of [-8, 16, 40]) ink(g, '#2e241a', () => g.rect(sx - 1.6, -56, 3.2, 27), 0.9);
  for (const [lx, ly, len] of [[-10, -38, 52], [-8, -46, 50], [0, -54, 40]]) {
    ink(g, '#5a3f2a', () => g.roundRect(lx, ly, len, 8, 4), 1);
    line(g, 'rgba(30,20,12,.6)', 0.6, [[lx + 6, ly + 4], [lx + len - 6, ly + 4.4]]);
    ell(g, '#c9a676', lx + 2, ly + 4, 2.6, 3.4);
    ell(g, 'rgba(120,80,40,.6)', lx + 2, ly + 4, 1.2, 1.6);
  }
  line(g, '#6b6f78', 1, [[-6, -55], [6, -30]]);
  line(g, '#6b6f78', 1, [[30, -50], [38, -30]]);
  ink(g, SNOW, () => {
    g.moveTo(-1, -54);
    g.quadraticCurveTo(20, -59, 41, -54);
    g.lineTo(40, -52);
    g.quadraticCurveTo(20, -55, 0, -52);
    g.closePath();
  }, 0.8);
  // The chassis and the cab.
  ink(g, '#6e5620', () => g.rect(-56, -27, 100, 11), 1.2);
  ink(g, '#9a7a32', () => pts(g, [[-54, -27], [-52, -50], [-46, -58], [-14, -59], [-11, -27]]), 1.4);
  ink(g, '#1b2433', () => pts(g, [[-49, -50], [-44, -55], [-31, -55], [-31, -38], [-50, -38]]), 1);
  ink(g, '#1b2433', () => pts(g, [[-28, -55], [-15, -55], [-14, -38], [-28, -38]]), 1);
  line(g, 'rgba(120,140,180,.5)', 1.4, [[-46, -40], [-38, -53]]);
  line(g, 'rgba(255,200,120,.25)', 3, [[-26, -40], [-17, -40]]);
  // Worn paint and the moon on the cab's left edge.
  line(g, 'rgba(250,226,160,.45)', 1.2, [[-53, -28], [-51.5, -49]]);
  g.fillStyle = 'rgba(40,30,10,.25)';
  g.fillRect(-52, -34, 40, 2);
  // The roof's light bar (off) and its snow.
  ink(g, '#2a2a2e', () => g.rect(-44, -63, 26, 4), 0.9);
  for (let k = 0; k < 3; k++) ell(g, '#8a5a1a', -40 + k * 9, -61, 2, 1.2);
  ell(g, SNOW, -30, -63.5, 16, 2);
  // The exhaust stack behind the cab.
  ink(g, '#24262c', () => g.rect(-14, -74, 3.4, 16), 0.9);
  ink(g, '#24262c', () => g.rect(-15.2, -76, 5.8, 3), 0.8);
  // Headlights and grille.
  for (const dy of [0, 8]) {
    ink(g, '#fff4d6', () => g.arc(CAT_LAMP[0], CAT_LAMP[1] + dy, 3, 0, TAU), 1);
  }
  for (let k = 0; k < 3; k++) line(g, 'rgba(20,16,10,.7)', 0.8, [[-55, -45 + k * 3], [-52, -45 + k * 3]]);
  // The tracks: a rubber band round five road wheels, lugs underneath, snow packed in front.
  ink(g, '#1a1d24', () => g.roundRect(-60, -17, 106, 17, 8), 1.4);
  for (let k = 0; k < 5; k++) {
    const wx = -46 + k * 19;
    ink(g, '#3a3f4a', () => g.arc(wx, -8.5, 5.6, 0, TAU), 0.9);
    ell(g, '#8a8f98', wx, -8.5, 1.8, 1.8);
  }
  for (let k = 0; k < 13; k++) {
    g.fillStyle = '#0d0f14';
    g.fillRect(-54 + k * 8, -1.6, 4, 1.6);
  }
  ell(g, SNOW, -58, -3, 7, 3.4);
  ell(g, 'rgba(238,243,250,.85)', -40, -17, 12, 1.4);
  g.restore();
}
function logs(g, x, y) {
  contact(g, x, y, 48);
  g.save();
  g.translate(x, y);
  for (const sx of [-40, 38]) ink(g, '#3e2a18', () => g.rect(sx - 1.8, -30, 3.6, 31), 1);
  // Three logs lying along the road, stacked, their cut ends to the moon.
  for (const row of [0, 1, 2]) {
    const yy = -9 - row * 8;
    const x0 = -36 + row * 4;
    ink(g, '#5a3f2a', () => g.roundRect(x0, yy, 72 - row * 8, 8.5, 4.2), 1);
    line(g, 'rgba(30,20,12,.55)', 0.6, [[x0 + 8, yy + 3], [x0 + 60 - row * 8, yy + 3.4]]);
    line(g, 'rgba(160,130,90,.35)', 0.6, [[x0 + 12, yy + 6], [x0 + 50 - row * 8, yy + 6]]);
    ell(g, '#c9a676', x0 + 2, yy + 4.2, 3, 4);
    g.strokeStyle = 'rgba(110,74,40,.7)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.ellipse(x0 + 2, yy + 4.2, 1.5, 2.1, 0, 0, TAU);
    g.stroke();
  }
  ell(g, SNOW, 2, -26, 30, 2.2);
  ell(g, 'rgba(238,243,250,.85)', -2, -17.4, 32, 1.2);
  ell(g, 'rgba(238,243,250,.85)', 0, -9.2, 34, 1);
  g.restore();
}
function saw(g, x, y) {
  contact(g, x, y, 30);
  g.save();
  g.translate(x, y);
  // A sawbuck: crossed legs each end, a log across, a bow saw hung on it.
  for (const sx of [-18, 18]) {
    line(g, INK, 3.4, [[sx - 8, 0], [sx + 6, -24]]);
    line(g, INK, 3.4, [[sx + 8, 0], [sx - 6, -24]]);
    line(g, '#6b4a2e', 2, [[sx - 8, 0], [sx + 6, -24]]);
    line(g, '#6b4a2e', 2, [[sx + 8, 0], [sx - 6, -24]]);
  }
  ink(g, '#5a3f2a', () => g.roundRect(-30, -22, 58, 8, 4), 1);
  ell(g, '#c9a676', -28, -18, 2.6, 3.6);
  ell(g, SNOW, -2, -22.5, 24, 1.6);
  // The saw: a dark bow, the blade a pale line, hung off the log's end.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(22, -16);
  g.quadraticCurveTo(36, -6, 26, 4);
  g.stroke();
  g.strokeStyle = '#7a2e22';
  g.lineWidth = 1.4;
  g.stroke();
  line(g, '#c8ccd4', 1, [[22, -16], [26, 4]]);
  g.restore();
}
export function paintLife(g, p, r) {
  if (p.k === 'snag') snag(g, p.x, p.y);
  else if (p.k === 'crag') crag(g, p.x, p.y, p.sl);
  else if (p.k === 'fbridge') fbridge(g, p.x, p.y);
  else if (p.k === 'fstub') fstub(g, p.x, p.y);
  else if (p.k === 'icefall') icefall(g, p.x, p.y, r);
  else if (p.k === 'cat') cat(g, p.x, p.y);
  else if (p.k === 'logs') logs(g, p.x, p.y);
  else if (p.k === 'saw') saw(g, p.x, p.y);
}
// The hauler's lamps, for snow.js's light map: [x, y] of the lower lamp for a hauler at (x, y).
export const catLamp = (x, y) => [x + CAT_LAMP[0], y + CAT_LAMP[1] + 4];

// ---------- The animals (live) ----------
function raven(g, x, y, f, fly, ph, look) {
  g.save();
  g.translate(x, y);
  // Big enough to read against the night (Nov 27, rated: at 1x they were specks).
  g.scale(f * 1.6, 1.6);
  const c = '#0d1017';
  if (!fly) {
    pts(g, [[-3, -6], [-11, -1.5], [-9.5, 0.5], [-1, -3]]);
    g.fillStyle = c;
    g.fill();
    ell(g, c, 0, -6, 6.2, 3.8, -0.45);
    ell(g, c, 4.6 + look, -10.4, 2.9, 2.7);
    pts(g, [[7 + look, -11.2], [11 + look, -10.2], [7 + look, -9]]);
    g.fillStyle = '#23272f';
    g.fill();
    line(g, 'rgba(170,190,228,.75)', 0.9, [[-6, -7.5], [-1, -9.4], [3, -12.2]]);
    line(g, c, 0.8, [[0, -2.6], [0.4, 0.5]]);
  } else {
    const s = Math.sin(ph);
    // The far wing, then the body, then the near wing over it.
    pts(g, [[1, -1], [-3, -1 - 10 * s - 2], [-7, -1 - 7 * s], [-2, 0]]);
    g.fillStyle = '#1a1f29';
    g.fill();
    pts(g, [[-4, 0], [-11, 2], [-10, -1.5]]);
    g.fillStyle = c;
    g.fill();
    ell(g, c, 0, 0, 6.4, 2.4);
    ell(g, c, 6, -1.2, 2.4, 2.2);
    pts(g, [[8, -1.8], [11.5, -1], [8, -0.2]]);
    g.fillStyle = '#23272f';
    g.fill();
    pts(g, [[2, 0], [-1, -13 * s], [-9, -9 * s + 1], [-4, 1]]);
    g.fillStyle = c;
    g.fill();
    line(g, 'rgba(170,190,228,.7)', 0.8, [[2, 0], [-1, -13 * s]]);
    line(g, 'rgba(170,190,228,.6)', 0.7, [[-5, -1.6], [5, -1.8]]);
  }
  g.restore();
}
function goat(g, x, y, f, head, air) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const legs = air ? [[8, 9, -4], [11, 12, -3], [-9, -14, -4], [-6, -11, -3]] : [[8, 8, 0], [11, 11.5, 0], [-9, -9, 0], [-6, -6.5, 0]];
  for (const [a, b, lift] of legs) {
    line(g, INK, 3.2, [[a, -12], [b, lift]]);
    line(g, '#d9d5ca', 1.8, [[a, -12], [(a + b) / 2, (lift - 12) / 2]]);
    line(g, '#2a2a2e', 1.8, [[(a + b) / 2, (lift - 12) / 2], [b, lift]]);
  }
  ink(g, '#ece9e0', () => g.ellipse(0, -17, 14, 7.5, 0, 0, TAU), 1.3);
  // The shaggy belly fringe and the shade under it.
  g.fillStyle = '#c3bfb4';
  g.beginPath();
  g.moveTo(-12, -14);
  for (let k = 0; k <= 8; k++) g.lineTo(-12 + k * 3, -11 + (k % 2) * 2.4);
  g.lineTo(12, -15);
  g.closePath();
  g.fill();
  ell(g, '#f8f6f0', -4, -21, 7, 2.2, -0.1);
  ell(g, '#ece9e0', -13.5, -19, 2.2, 1.6);
  // Neck and head, lowered to graze by `head` (0 up, 1 down).
  const hx = 15 + head * 3;
  const hy = -25 + head * 15;
  ink(g, '#ece9e0', () => pts(g, [[8, -22], [hx - 3, hy - 3], [hx + 1, hy + 2], [11, -14]]), 1.1);
  ink(g, '#ece9e0', () => g.ellipse(hx + 2, hy, 5.2, 3.4, 0.35 + head * 0.6, 0, TAU), 1.1);
  pts(g, [[hx + 3, hy + 2], [hx + 5, hy + 8], [hx + 1, hy + 3.4]]);
  g.fillStyle = '#d9d5ca';
  g.fill();
  g.lineCap = 'round';
  line(g, '#141418', 1.6, [[hx, hy - 2.6], [hx - 3, hy - 7], [hx - 6, hy - 7.6]]);
  g.lineCap = 'butt';
  ell(g, '#141418', hx + 3, hy - 0.8, 0.9, 0.9);
  g.restore();
}
function stag(g, x, y, f, head, run, u) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  // Legs: standing straight, or gathered and stretched through a bound.
  const st = Math.sin(u * TAU);
  const legs = run
    ? [[12, 12 + 12 * st, -6 + 4 * Math.abs(st)], [16, 18 + 14 * st, -4], [-14, -14 - 14 * st, -5], [-10, -12 - 12 * st, -3 + 3 * Math.abs(st)]]
    : [[12, 12, 0], [16, 16.5, 0], [-14, -14, 0], [-10, -10.5, 0]];
  legs.forEach(([a, b, lift], i) => {
    const c = i % 2 ? '#4a3524' : '#3a2a1c';
    line(g, INK, 3.6, [[a, -28], [(a + b) / 2 + (i < 2 ? 1.5 : -1.5), (lift - 28) / 2], [b, lift]]);
    line(g, c, 2.2, [[a, -28], [(a + b) / 2 + (i < 2 ? 1.5 : -1.5), (lift - 28) / 2], [b, lift]]);
    ell(g, '#141110', b, lift - 0.5, 1.8, 1.2);
  });
  ink(g, '#6b4a30', () => g.ellipse(0, -35, 22, 10, -0.04, 0, TAU), 1.4);
  ell(g, '#a07a52', 2, -29, 16, 3.4);
  ell(g, '#e8dcc4', -19, -36, 4, 6);
  line(g, 'rgba(230,200,160,.4)', 1.2, [[-16, -43], [6, -45], [16, -41]]);
  // Neck and head: up, alert; down to the snow when grazing.
  g.save();
  g.translate(14, -40);
  g.rotate(head * 1.05 - (run ? 0.25 : 0));
  ink(g, '#6b4a30', () => pts(g, [[-5, 2], [4, -18], [11, -17], [6, 6]]), 1.3);
  ink(g, '#5e4029', () => g.ellipse(11, -20, 7.5, 4.4, 0.25, 0, TAU), 1.2);
  pts(g, [[15, -19], [21, -15.5], [19, -13], [13, -16]]);
  g.fillStyle = '#4a3220';
  g.fill();
  ell(g, '#141110', 20, -15, 1.3, 1.1);
  ell(g, '#141110', 11, -21.5, 1.1, 1.1);
  ink(g, '#5e4029', () => g.ellipse(5, -24, 4.4, 1.8, -0.7, 0, TAU), 0.9);
  // Antlers: a beam back and up, three tines each, the far one darker.
  g.lineCap = 'round';
  for (const [dx, c, w] of [[3, '#7d6a50', 1.6], [0, '#d8c8a8', 2]]) {
    const beam = [[8 + dx, -24], [4 + dx, -36], [0 + dx, -46], [-6 + dx, -54]];
    line(g, INK, w + 1.6, beam);
    line(g, c, w, beam);
    for (const [bx, by, tx, ty] of [[5, -33, 13, -38], [1, -43, 8, -50], [-3, -50, -1, -60]]) {
      line(g, INK, w + 1.2, [[bx + dx, by], [tx + dx, ty]]);
      line(g, c, w - 0.4, [[bx + dx, by], [tx + dx, ty]]);
    }
  }
  g.lineCap = 'butt';
  g.restore();
  g.restore();
}
function hare(g, x, y, f, air, twitch) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  if (air) {
    ink(g, '#eef1f6', () => g.ellipse(0, -7, 10.5, 4.6, -0.1, 0, TAU), 1.1);
    line(g, INK, 2, [[-7, -4], [-13, -2]]);
  } else {
    ink(g, '#eef1f6', () => g.ellipse(-1, -7, 8, 6.2, 0, 0, TAU), 1.1);
    ell(g, '#b7c2d6', 0, -3, 6, 2);
  }
  ink(g, '#eef1f6', () => g.ellipse(7, air ? -9 : -11, 4.2, 3.6, 0, 0, TAU), 1);
  for (const [dx, c] of [[0, '#eef1f6'], [-2.4, '#d6dce8']]) {
    g.save();
    g.translate(6 + dx, air ? -12 : -14);
    g.rotate(air ? -1.1 : -0.35 + twitch * 0.15);
    ink(g, c, () => g.ellipse(0, -6, 1.8, 6.4, 0, 0, TAU), 0.9);
    ell(g, '#1a1c22', 0, -11, 1.4, 1.6);
    g.restore();
  }
  ell(g, '#1a1c22', 9, air ? -9.6 : -11.6, 0.9, 0.9);
  ell(g, '#ffffff', -8.5, air ? -7 : -6, 2.4, 2.2);
  g.restore();
}

// Where you were last frame (snow.js passes it from drawSnowOver), and each animal's state: when it bolted, or null.
let me = null;
export const noteMe = (m) => (me = m && m.lives !== 0 ? { x: m.x, y: m.y } : null);
const fled = new Map();
// How close you get before each one goes, and how long its run takes (s).
const NEAR = { raven: 230, hare: 170, goat: 260, stag: 330 };
const RUN_S = { raven: 3, hare: 2, goat: 2.4, stag: 2.4 };
// `life`: [kind, x] from the road's `snow.life`. `groundAt(x)`: the floor's height there. `vx`: the page's vanishing x.
export function drawLife(g, road, l, right, vx, now, groundAt) {
  const s = road.snow;
  for (const [k, x] of s.life ?? []) {
    if (x < l - 500 || x > right + 500) continue;
    const key = k + x;
    let at = fled.get(key) ?? null;
    // Back where it was once you're long gone (a flag far behind it), or when the clock has jumped (a film's).
    if (at !== null && (now < at || (now - at > 9000 && (!me || Math.abs(me.x - x) > 1100)))) fled.set(key, (at = null));
    if (at === null && me && Math.abs(me.y - groundAt(x)) < 220 && me.x > x - NEAR[k] && me.x < x + 400) {
      fled.set(key, (at = now));
      play(k === 'raven' ? 'flock' : 'rustle');
    }
    const t = at === null ? -1 : (now - at) / 1000;
    if (t > RUN_S[k]) continue;
    const gy = groundAt(x);
    // Ravens on the dead tree, goats on the crag: each at its prop's depth and x.
    if (k === 'raven') drawRavens(g, vx, x, gy, LIFE_Z.snag, t, now);
    else if (k === 'goat') drawGoats(g, vx, x, gy, LIFE_Z.crag, t, now, groundAt);
    else if (k === 'stag') drawStag(g, vx, x, gy, t, now, groundAt);
    else if (k === 'hare') drawHare(g, vx, x, gy, t, now, groundAt);
  }
}
function drawRavens(g, vx, x, gy, z, t, now) {
  onPlane(g, vx, z, () => {
    BRANCHES.forEach((b, i) => {
      const [px, py] = perchOf(b);
      const tt = t < 0 ? -1 : t - i * 0.13;
      if (tt < 0) {
        const look = Math.sin(now / 1400 + i * 2.3) > 0.6 ? -1 : 0;
        const f = Math.sin(now / 2300 + i * 1.7) > 0 ? 1 : -1;
        const bob = t >= 0 ? -1.5 : Math.max(0, Math.sin(now / 520 + i * 3)) * 0.8;
        raven(g, x + px, gy + py - bob, f, false, 0, look);
        return;
      }
      // Up and away to the right, flapping hard, then gliding out of sight.
      const fx = x + px + (46 + i * 16) * tt + 10 * Math.sin(tt * 2 + i);
      const fy = gy + py - 60 * tt - 26 * tt * tt;
      g.globalAlpha = clamp(1 - (tt - 2.2) / 0.6, 0, 1);
      raven(g, fx, fy, 1, true, now / (tt < 1.2 ? 60 : 110) + i * 1.7, 0);
      g.globalAlpha = 1;
    });
  });
}
function drawGoats(g, vx, x, gy, z, t, now, ground) {
  CRAG_PERCH.forEach(([px, py], i) => {
    const tt = t < 0 ? -1 : t - i * 0.18;
    if (tt < 0) {
      // One grazing the ledge's moss, one watching; they swap now and then.
      const graze = Math.sin(now / 3100 + i * Math.PI) > 0.2;
      const head = graze ? 0.6 + 0.4 * Math.max(0, Math.sin(now / 340)) : 0;
      onPlane(g, vx, z - 1, () => goat(g, x + px, gy + py, i ? -1 : 1, t >= 0 ? 0 : head, false));
      return;
    }
    // Bounding off up the ridge behind, each hop further back.
    // Off the ledge and away down the slope, hop by hop, at the crag's depth (Nov 27, rated: going back lifted them into the sky).
    const k = tt / 0.42;
    const u = k % 1;
    const gx = x + px + 46 * k;
    const base = ground(gx) + Math.max(0, 1 - k) * (gy + py - ground(x + px));
    const yy = base - 18 * 4 * u * (1 - u);
    g.globalAlpha = clamp(1 - (k - 3.4) / 1.2, 0, 1);
    onPlane(g, vx, z - 1, () => goat(g, gx, yy, 1, 0, u > 0.1 && u < 0.9));
    g.globalAlpha = 1;
  });
}
function drawStag(g, vx, x, gy, t, now, ground) {
  if (t < 0) {
    // Grazing, head coming up to listen every few seconds.
    const c = (now / 1000) % 7;
    const head = c < 4 ? 1 - clamp((c - 3.4) / 0.4, 0, 1) : c < 6.4 ? 0 : clamp((c - 6.4) / 0.6, 0, 1);
    onPlane(g, vx, 12, () => stag(g, x, gy, 1, head, false, 0));
    return;
  }
  // A beat with his head up, then bounding off right and back into the trees.
  const go = Math.max(0, t - 0.25);
  const k = go / 0.36;
  const u = k % 1;
  const sx = x + 64 * k;
  const yy = ground(sx) - (go > 0 ? 16 * 4 * u * (1 - u) : 0);
  g.globalAlpha = clamp(1 - (k - 4) / 1.6, 0, 1);
  onPlane(g, vx, 12, () => stag(g, sx, yy, 1, 0, go > 0, u));
  g.globalAlpha = 1;
}
// The hare's way out: a few hops, the long one over the crevasse ahead (it shows you how), then into the brush.
const HARE_HOPS = [0, 55, 105, 215, 270, 325];
const HARE_UP = [14, 14, 32, 14, 14];
function drawHare(g, vx, x, gy, t, now, groundAt) {
  let hx = x;
  let hy = gy;
  let air = false;
  if (t >= 0) {
    const k = t / 0.27;
    const n = Math.min(HARE_HOPS.length - 2, Math.floor(k));
    const u = Math.min(1, k - n);
    hx = x + HARE_HOPS[n] + (HARE_HOPS[n + 1] - HARE_HOPS[n]) * u;
    const a = groundAt(x + HARE_HOPS[n]);
    const b = groundAt(x + HARE_HOPS[n + 1]);
    hy = a + (b - a) * u - HARE_UP[n] * 4 * u * (1 - u);
    air = u > 0.05 && u < 0.95;
    g.globalAlpha = clamp(1 - (k - 4.4) / 0.8, 0, 1);
  }
  onPlane(g, vx, 3, () => hare(g, hx, hy, 1, air, Math.sin(now / 160) > 0.7 ? 1 : 0));
  g.globalAlpha = 1;
}
// The live bits of the props: the hauler's headlight flare and exhaust, the meltwater glinting down the frozen fall.
export function drawPropsLive(g, road, l, right, vx, now, groundAt) {
  for (const [k, x] of road.snow.kit ?? []) {
    if (x < l - 160 || x > right + 160) continue;
    const y = groundAt(x);
    if (k === 'cat') {
      onPlane(g, vx, LIFE_Z.cat, () => {
        for (let i = 0; i < 4; i++) {
          const a = ((now / 1700 + i / 4) % 1);
          g.globalAlpha = (1 - a) * 0.28;
          ell(g, '#9aa3b4', x - 12.5 - a * 8 + Math.sin(a * 6 + i) * 2, y - 78 - a * 34, 2.5 + a * 7, 2 + a * 6);
        }
        g.globalAlpha = 1;
        const [lx, ly] = catLamp(x, y);
        for (const dy of [-8, 0]) ell(g, 'rgba(255,240,200,.95)', lx, ly + dy, 2.2, 2.2);
      });
    } else if (k === 'icefall') {
      onPlane(g, vx, LIFE_Z.icefall, () => {
        for (let i = 0; i < 3; i++) {
          const a = ((now / 2400 + i * 0.37) % 1);
          g.globalAlpha = Math.sin(a * Math.PI) * 0.8;
          ell(g, '#ffffff', x - 12 + i * 11, y + 8 + a * 110, 0.9, 2.4);
        }
        g.globalAlpha = 1;
      });
    }
  }
}
