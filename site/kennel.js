// Area 13's cell as the Kennel Block (Dec 8, docs/kennel.md). Adrian's: the Kennel Block, underground, lots of kennel cages with dogs on
// top of them, a torture corner with chairs and blood (fresh and dried), people hung upside down (some of them the Boss's men), the Boss
// there and badly hurt; the hanging cage and the gear kept. Every shape, colour and number here mine, unseen.
// Painters only: clockart.js bakes them (the vault in its space bake, the back wall in its room bake, the floor in its floor bake, the
// props after the floors) and cage.js draws what moves. Offsets from the cell (clockmap.js CELL), y the world's.
import { CELL } from './clockmap.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { seeded, vgrad, hgrad } from './paint.js';
import { TAU, INKD, ell, poly, seg, panel, contact, bricks, stones, box, rivet, wear, sackPile } from './clockwh.js';
import { drawHound, DOG } from './dog.js';

const F = CELL.y;
const X = (d) => CELL.x + d;
// The back wall's foot, and the floor's near edge.
const WB = F + ROOM_BACK;
const WF = F + ROOM_FRONT;
const mix = (a, b, u) => a + (b - a) * u;
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Where everything is (offsets from the cell). Dec 9 (Adrian): the stair and its high doorway are gone; Calli's ink doors open on the
// left instead (cage.js), and everyone leaves by the floor's own doorway, the way you go.
export const KB = {
  chair2: -468,
  rack: -386,
  tray: -366,
  table: -318,
  chair: -250,
  drain: -208,
  bucket: -184,
  reel: -145,
  under: -95,
  beacon: -145,
  beaconY: -200,
  lampY: -150,
  rail: -252,
  // Dec 8: over the left bay and the chair's bay, where the shots are (behind the gear no one saw them).
  hang: [-462, -418, -196],
};
// The kennel under your cage (on the floor, the one Kalpe gets up on): width and height.
export const UNDER = { w: 56, h: 40 };
// The kennel stacks along the back wall: where each starts, its columns' widths, its tiers' heights, what's in each box (row by row from
// the floor). d: a dog asleep, m: a man, e: empty, o: its door hanging open.
const STACKS = [
  { x: -140, w: [62, 70, 56, 66], h: [46, 42], in: ['dmeo', 'emde'] },
  { x: 352, w: [66, 58], h: [44, 46], in: ['md', 'em'] },
  { x: 500, w: [64], h: [44], in: ['d'] },
];
// The tops dogs lie on (cage.js): [x, y] at each box's top, its width.
export const TOPS = [];
for (const s of STACKS) {
  let x = X(s.x);
  const top = WB - s.h.reduce((a, b) => a + b, 0);
  for (const w of s.w) {
    TOPS.push([x + w / 2, top, w]);
    x += w;
  }
}
// The dogs on top (their indices in TOPS).
export const TOP_DOGS = [1, 3, 4];

// ---------- The vault: a brick arcade dug into the rock (the space's bake, over the rock clockart.js tiles in) ----------
const BRICK = ['#170f0b', '#4b3124', '#553829', '#432e27', '#5c3e2d', '#4f3426'];
const CELL_PIERS = [-588, -380, -145, 155, 345, 650];
const SPRING = F - 166;
// o.piers (Dec 8): another room's piers (the store room, station.js), and no chair-bay hooks there.
export function vaultWall(g, s, rock, o = {}) {
  const PIERS = o.piers ?? CELL_PIERS;
  const t = s.y - s.h;
  const w = s.x1 - s.x0;
  const bot = s.y + 28;
  // The brick face over all of it, then each bay cut back into the raw rock.
  bricks(g, s.x0, t, w, bot - t, 913, BRICK, 24, 10);
  for (let i = 0; i < PIERS.length - 1; i++) {
    const a = X(PIERS[i]) + 22;
    const b = X(PIERS[i + 1]) - 22;
    const cx = (a + b) / 2;
    const rx = (b - a) / 2;
    const ry = Math.min(86, rx * 0.72);
    const bay = () => {
      g.beginPath();
      g.moveTo(a, bot);
      g.lineTo(a, SPRING);
      g.ellipse(cx, SPRING, rx, ry, 0, Math.PI, TAU);
      g.lineTo(b, bot);
      g.closePath();
    };
    // The rock behind: darker up under the arch, where it's dug deepest; seep down it from the crown.
    g.save();
    bay();
    g.clip();
    g.fillStyle = '#1b1613';
    g.fillRect(a, SPRING - ry, b - a, bot - SPRING + ry);
    rock(g, a, SPRING - ry, b - a, bot - SPRING + ry);
    g.fillStyle = vgrad(g, SPRING - ry, bot, [[0, 'rgba(4,3,2,.62)'], [0.45, 'rgba(4,3,2,.3)'], [1, 'rgba(4,3,2,.12)']]);
    g.fillRect(a, SPRING - ry, b - a, bot - SPRING + ry);
    const r = seeded(31 + i * 7);
    for (let k = 0; k < 3; k++) {
      const sx = cx + (r() - 0.5) * rx * 1.2;
      const sw = 5 + r() * 9;
      const len = 60 + r() * 120;
      const y0 = SPRING - ry * 0.7 + r() * 20;
      g.fillStyle = vgrad(g, y0, y0 + len, [[0, 'rgba(0,0,0,.34)'], [1, 'rgba(0,0,0,0)']]);
      g.beginPath();
      g.moveTo(sx - sw / 2, y0);
      g.quadraticCurveTo(sx - sw * 0.2, y0 + len * 0.6, sx + (r() - 0.5) * 6, y0 + len);
      g.quadraticCurveTo(sx + sw * 0.2, y0 + len * 0.6, sx + sw / 2, y0);
      g.fill();
      seg(g, 'rgba(190,200,205,.07)', 1, [[sx - 1, y0 + 6], [sx, y0 + len * 0.7]]);
    }
    // The reveal: the arch's thickness seen inside it, lit on the left (the lamps), shaded on the right.
    g.lineWidth = 7;
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.beginPath();
    g.ellipse(cx, SPRING, rx - 3, ry - 3, 0, Math.PI * 1.45, TAU);
    g.lineTo(b - 3, bot);
    g.stroke();
    g.strokeStyle = 'rgba(255,214,170,.06)';
    g.beginPath();
    g.moveTo(a + 3, bot);
    g.lineTo(a + 3, SPRING);
    g.ellipse(cx, SPRING, rx - 3, ry - 3, 0, Math.PI, Math.PI * 1.4);
    g.stroke();
    g.restore();
    // The ring: voussoirs of brick round the arch, a pale keystone at its crown.
    const n = Math.max(9, Math.round((Math.PI * (rx + ry)) / 2 / 13));
    for (let k = 0; k < n; k++) {
      const u0 = Math.PI + (k / n) * Math.PI;
      const u1 = Math.PI + ((k + 1) / n) * Math.PI;
      const P = (u, d) => [cx + Math.cos(u) * (rx + d), SPRING + Math.sin(u) * (ry + d)];
      const mid = k === Math.floor(n / 2);
      const q = [P(u0 + 0.01, 0), P(u1 - 0.01, 0), P(u1 - 0.01, mid ? 24 : 18), P(u0 + 0.01, mid ? 24 : 18)];
      poly(g, INKD, q.map(([x, y]) => [x, y + 0.6]));
      poly(g, mid ? '#7c7266' : BRICK[1 + ((k * 7 + i) % 5)], q);
      seg(g, 'rgba(255,220,180,.12)', 1, [q[3], q[0]]);
    }
    // An iron tie across two of the bays at the springing, a turnbuckle in it.
    if (i === 2 || i === 4) {
      seg(g, INKD, 4.4, [[a - 6, SPRING + 4], [b + 6, SPRING + 4]]);
      seg(g, '#4c4642', 2.4, [[a - 6, SPRING + 4], [b + 6, SPRING + 4]]);
      seg(g, 'rgba(255,230,200,.18)', 0.8, [[a, SPRING + 3], [b, SPRING + 3]]);
      panel(g, cx - 9, SPRING + 1, 18, 6, '#3e3a36', 2);
    }
  }
  // The piers: the brick face lit down its left, shaded down its right, its shade thrown into the bay; a stone plinth, two iron straps.
  for (const p of PIERS) {
    const x = X(p);
    g.fillStyle = hgrad(g, x - 22, x + 22, [[0, 'rgba(255,222,180,.12)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x - 22, t, 44, bot - t);
    g.fillStyle = hgrad(g, x + 22, x + 52, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x + 22, SPRING, 30, bot - SPRING);
    stones(g, x - 25, WB - 34, 50, 40, (p + 999) | 0, ['#4a4640', '#55504a', '#3e3a35']);
    for (const y of [SPRING - 22, F - 92]) {
      panel(g, x - 24, y, 48, 6, '#3a3632', 1);
      rivet(g, x - 16, y + 3, 1.3);
      rivet(g, x + 16, y + 3, 1.3);
    }
  }
  // The roof: the rock lip over the arcade and the dark under it; the corners deepest.
  g.fillStyle = vgrad(g, t, t + 70, [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(s.x0, t, w, 70);
  g.fillStyle = hgrad(g, s.x0, s.x0 + 90, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(s.x0, t, 90, bot - t);
  g.fillStyle = hgrad(g, s.x1 - 90, s.x1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(s.x1 - 90, t, 90, bot - t);
  // Hooks and chains down out of the chair's bay, for the men they hang there; a cable and its lamp drop over the chair (cage.js swings it).
  // In the store room, chains with a lead's clip on the end.
  for (const [dx, len] of o.hooks ?? [[-330, 66], [-296, 92]]) {
    const x = X(dx);
    const y0 = SPRING - 60;
    for (let y = y0, k = 0; y < y0 + len; y += 6, k++) {
      g.strokeStyle = INKD;
      g.lineWidth = 3.2;
      g.beginPath();
      g.ellipse(x, y + 3, k % 2 ? 2.4 : 0.6, 3.8, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = '#6e665c';
      g.lineWidth = 1.3;
      g.stroke();
    }
    g.strokeStyle = INKD;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x + 3, y0 + len + 5, 5, Math.PI * 0.9, Math.PI * 2.4);
    g.stroke();
    g.strokeStyle = '#8a8278';
    g.lineWidth = 1.4;
    g.stroke();
  }
}

// ---------- The back wall's things (the room's bake) ----------
// A man sat in a box, his back to the wall, knees up, his head down on them, an arm over them.
function prisoner(g, x, y, f, sd) {
  const r = seeded(sd);
  const shirt = ['#8a8478', '#6e6a62', '#7a5e4c'][sd % 3];
  g.save();
  g.translate(x, y);
  g.scale(f * 0.82, 0.82);
  seg(g, INKD, 8, [[-9, -2], [5, -17], [11, -1]]);
  seg(g, '#2e2e34', 5.6, [[-9, -2], [5, -17], [11, -1]]);
  ell(g, INKD, 12, -1.5, 4.4, 2.6);
  poly(g, INKD, [[-13, -1], [-16, -27], [-6, -33], [5, -22], [3, -3]]);
  poly(g, shirt, [[-12, -2], [-14.6, -26], [-6, -31.4], [3.6, -22], [2, -4]]);
  poly(g, 'rgba(0,0,0,.3)', [[-12, -2], [-14.6, -26], [-10, -28], [-8, -3]]);
  ell(g, 'rgba(96,14,12,.75)', -7, -15 + r() * 4, 2.6 + r() * 2, 3.4 + r() * 2);
  ell(g, INKD, 3, -28, 7.6, 7.2);
  ell(g, '#a87c60', 3, -28, 6.4, 6);
  ell(g, '#1a1410', 1.5, -31.5, 6.4, 3.8);
  seg(g, INKD, 4.8, [[-7, -25], [5, -18], [12, -9]]);
  seg(g, shirt, 3.2, [[-7, -25], [5, -18], [12, -9]]);
  ell(g, '#a87c60', 12.5, -8.5, 2.2, 2);
  g.restore();
}
// One box of a kennel stack: the dark inside, straw, what's in it, then the frame, the bars, the door's lock; its top seen if it's the top.
export function kennel(g, x, foot, w, h, kind, sd, top) {
  const r = seeded(sd);
  box(g, '#0d0a09', x, foot - h, w, h);
  g.fillStyle = vgrad(g, foot - h, foot, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(70,52,30,.22)']]);
  g.fillRect(x, foot - h, w, h);
  for (let i = 0; i < 9; i++) {
    const sx = x + 3 + r() * (w - 8);
    seg(g, r() < 0.5 ? '#7a6438' : '#5e4e2c', 1, [[sx, foot - 3 - r() * 3], [sx + 4 + r() * 5, foot - 2 - r() * 4]]);
  }
  if (kind === 'd') drawHound(g, x + w / 2, foot - 3, r() < 0.5 ? 1 : -1, DOG.SLEEP, sd % 4, 0.6, 1, 1000 + sd * 333);
  if (kind === 'm') prisoner(g, x + w * 0.5, foot - 3, r() < 0.5 ? 1 : -1, sd);
  if (kind === 'e' && r() < 0.6) {
    ell(g, INKD, x + w * 0.7, foot - 4, 6.4, 2.6);
    ell(g, '#7c7e7e', x + w * 0.7, foot - 4.6, 5.4, 2);
    ell(g, 'rgba(80,16,12,.5)', x + w * 0.3, foot - 2.5, 8, 1.6);
  }
  // The frame in angle iron, then the bars.
  panel(g, x - 1, foot - h - 2, w + 2, 4, '#4a4d50', 1);
  panel(g, x - 1, foot - 4, w + 2, 4, '#3c3f42', 1);
  const bars = (x0, x1) => {
    for (let bx = x0 + 5; bx < x1 - 2; bx += 6.4) {
      seg(g, INKD, 2.6, [[bx, foot - h], [bx, foot - 3]]);
      seg(g, '#5d6266', 1.2, [[bx - 0.3, foot - h], [bx - 0.3, foot - 3]]);
    }
    seg(g, INKD, 3.2, [[x0, foot - h * 0.55], [x1, foot - h * 0.55]]);
    seg(g, '#565a5e', 1.6, [[x0, foot - h * 0.55], [x1, foot - h * 0.55]]);
  };
  if (kind === 'o') {
    // Its door torn half off its hinges, hanging out across the next box's front at a slant.
    bars(x, x + 6);
    g.save();
    g.translate(x + 4, foot - h + 2);
    g.rotate(0.12);
    for (let bx = 4; bx < w - 6; bx += 6.4) {
      seg(g, INKD, 2.6, [[bx, 0], [bx, h - 6]]);
      seg(g, '#5d6266', 1.2, [[bx - 0.3, 0], [bx - 0.3, h - 6]]);
    }
    seg(g, INKD, 3.2, [[0, h * 0.45], [w - 6, h * 0.45]]);
    seg(g, '#565a5e', 1.6, [[0, h * 0.45], [w - 6, h * 0.45]]);
    g.restore();
  } else {
    bars(x, x + w);
    panel(g, x + w - 13, foot - h * 0.55 - 3, 6, 8, '#6e6038', 1);
    seg(g, INKD, 1.6, [[x + w - 11.5, foot - h * 0.55 - 3], [x + w - 11.5, foot - h * 0.55 - 7], [x + w - 8.5, foot - h * 0.55 - 7], [x + w - 8.5, foot - h * 0.55 - 3]]);
  }
  for (const px of [x - 2, x + w - 2]) panel(g, px, foot - h - 2, 4, h + 2, '#45484b', 1);
  wear(g, x, foot - h, w, h, r, 4, ['rgba(110,52,24,.3)', 'rgba(0,0,0,.2)']);
  if (top) {
    // The top: mesh seen from above, back edge darker.
    poly(g, INKD, [[x - 2, foot - h - 1], [x + 3, foot - h - 8], [x + w + 4, foot - h - 8], [x + w + 1, foot - h - 1]]);
    poly(g, '#3a3d40', [[x - 1, foot - h - 1.5], [x + 3.4, foot - h - 7.2], [x + w + 3.4, foot - h - 7.2], [x + w, foot - h - 1.5]]);
    for (let k = 1; k < w / 7; k++) seg(g, 'rgba(0,0,0,.4)', 0.8, [[x + k * 7, foot - h - 1.5], [x + k * 7 + 3.4, foot - h - 7.2]]);
    seg(g, 'rgba(255,230,200,.25)', 1, [[x - 1, foot - h - 1.6], [x + w, foot - h - 1.6]]);
  }
}
// The glazed tiles on the wall behind the chair, gone grey with grime, cracked, some gone, old blood down them and fresh over it. Dec 8:
// their top and ends are a rounded capping tile, as a real tiled wall has (a ragged stepped top read as blocks).
function tileWall(g) {
  const x0 = X(-358);
  const x1 = X(-167);
  const r = seeded(404);
  for (let y = WB - 10, row = 0; y > F - 98; y -= 10, row++) {
    for (let x = x0 + (row % 2 ? 7 : 0); x < x1 - 2; x += 14) {
      if (r() < 0.05) {
        box(g, 'rgba(0,0,0,.5)', x + 0.5, y + 0.5, 13, 9, 1);
        continue;
      }
      const c = ['#8e8e82', '#86877a', '#939184', '#7c7d70'][(r() * 4) | 0];
      const w = Math.min(14, x1 - x);
      box(g, '#2e2c28', x, y, w, 10, 1);
      box(g, c, x + 0.8, y + 0.8, w - 1.6, 8.4, 1);
      box(g, 'rgba(255,255,245,.13)', x + 1.6, y + 1.4, Math.min(6, w - 3), 1.2, 1);
      // Grime darker toward the floor.
      box(g, `rgba(30,26,20,${(0.05 + 0.3 * (1 - (F - y) / 98)).toFixed(3)})`, x + 0.8, y + 0.8, w - 1.6, 8.4, 1);
      if (r() < 0.12) seg(g, 'rgba(40,30,24,.6)', 0.8, [[x + 2 + r() * 8, y + 1], [x + 4 + r() * 8, y + 5], [x + 3 + r() * 9, y + 9]]);
    }
  }
  // The rounded capping along the top and down both ends: ink, its body, a shine on its round, chipped in two places.
  const top = F - 98;
  const capPath = [[x0 - 3, WB + 1], [x0 - 3, top - 2], [x1 + 3, top - 2], [x1 + 3, WB + 1]];
  seg(g, INKD, 5, capPath);
  seg(g, '#4e4e46', 3.2, capPath);
  seg(g, 'rgba(255,250,235,.12)', 1, [[x0 - 4, WB], [x0 - 4, top - 3.2], [x1 + 2, top - 3.2]]);
  for (const [cx, cy] of [[x0 + 52, top - 2], [x1 + 3, top + 34]]) ell(g, '#2a2824', cx, cy, 2.6, 1.8);
  // Old blood, brown, wiped down the tiles; fresh, dark red, sprayed up and run.
  g.globalAlpha = 0.55;
  for (const [x, y, w, h] of [[-300, -70, 38, 30], [-226, -52, 24, 40], [-340, -40, 30, 20]]) {
    g.fillStyle = vgrad(g, F + y, F + y + h, [[0, 'rgba(78,30,18,.7)'], [1, 'rgba(78,30,18,0)']]);
    g.beginPath();
    g.ellipse(X(x), F + y + h / 2, w / 2, h / 2, 0.2, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  const rr = seeded(77);
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * (0.15 + rr() * 0.7);
    const d = 6 + rr() * 30;
    ell(g, rr() < 0.5 ? '#5a0a0a' : '#7a1210', X(-262) + Math.cos(a) * d * 1.4, F - 40 + Math.sin(a) * d, 0.8 + rr() * 2.2, 0.8 + rr() * 1.8);
  }
  for (const [x, y, len] of [[-270, -62, 38], [-252, -70, 52], [-238, -58, 30], [-284, -50, 24]]) {
    seg(g, '#5a0a0a', 2, [[X(x), F + y], [X(x) + 0.6, F + y + len]]);
    ell(g, '#5a0a0a', X(x) + 0.6, F + y + len, 1.6, 2.2);
  }
  // Shackles bolted through the tiles: a ring plate, a short chain, an open cuff.
  for (const dx of [-336, -186]) {
    const x = X(dx);
    const y = F - 76;
    panel(g, x - 5, y - 5, 10, 10, '#4a4846', 2);
    rivet(g, x, y, 1.6);
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = INKD;
      g.lineWidth = 2.8;
      g.beginPath();
      g.ellipse(x + (k % 2 ? 0.6 : 0), y + 7 + k * 5, k % 2 ? 0.6 : 2.2, 3.2, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = '#7a746c';
      g.lineWidth = 1.2;
      g.stroke();
    }
    g.strokeStyle = INKD;
    g.lineWidth = 3.4;
    g.beginPath();
    g.ellipse(x, y + 31, 5, 3.6, 0, 0.3, Math.PI * 1.75);
    g.stroke();
    g.strokeStyle = '#8a847a';
    g.lineWidth = 1.6;
    g.stroke();
  }
}
// The rack on the left pier: a board on the pier with pegs (your pistol is cage.js's, till William takes it).
function rack(g) {
  const x = X(KB.rack);
  panel(g, x - 20, F - 102, 40, 34, '#5a3e26', 2);
  for (let y = F - 98; y < F - 70; y += 7) seg(g, 'rgba(30,18,8,.4)', 1, [[x - 18, y], [x + 18, y]]);
  for (const dx of [-12, 0, 12]) {
    seg(g, INKD, 3, [[x + dx, F - 90], [x + dx + 3, F - 87]]);
    seg(g, '#9a9ea0', 1.4, [[x + dx, F - 90], [x + dx + 3, F - 87]]);
  }
}
// The hose reel on the pier, its tap and pipe up into the roof.
function reel(g) {
  const x = X(KB.reel);
  const y = F - 78;
  // Its feed: up the wall and along it to the tank by the cage (cage.js, Dec 8), on brackets.
  const feed = [[x + 12, y], [x + 12, SPRING - 30], [X(166), SPRING - 30]];
  g.lineJoin = 'round';
  seg(g, INKD, 5, feed);
  seg(g, '#6a6258', 3, feed);
  seg(g, 'rgba(255,236,206,.16)', 0.8, [[x + 11, SPRING - 31.4], [X(160), SPRING - 31.4]]);
  for (let bx = x + 60; bx < X(160); bx += 74) panel(g, bx - 3, SPRING - 34, 6, 8, '#3a3632', 1);
  panel(g, x + 7, y - 4, 10, 8, '#7a2a1c', 2);
  panel(g, x - 3, y - 2, 18, 4, '#3a3632', 1);
  ell(g, INKD, x, y, 15, 15);
  ell(g, '#2e2a26', x, y, 13.4, 13.4);
  for (const [rr, c] of [[12, '#6a2218'], [9.6, '#5a1c14'], [7.2, '#6e2419'], [4.8, '#561a12']]) {
    g.strokeStyle = c;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x, y, rr, 0, TAU);
    g.stroke();
  }
  ell(g, '#8a8278', x, y, 2.4, 2.4);
}
// The red alarm lamp in its cage on a bracket off the pier (cage.js turns it once the boom comes).
function beaconBox(g) {
  const x = X(KB.beacon);
  const y = F + KB.beaconY;
  panel(g, x - 4, y - 18, 8, 12, '#3a3c3e', 1);
  ell(g, INKD, x, y, 9, 7.4);
  ell(g, '#5e1a14', x, y, 7.6, 6);
  ell(g, 'rgba(255,150,130,.25)', x - 2, y - 2, 3, 2);
  for (const dx of [-5, 0, 5]) seg(g, '#2a2a2a', 1.2, [[x + dx, y - 6], [x + dx, y + 6]]);
  seg(g, '#2a2a2a', 1.2, [[x - 8, y], [x + 8, y]]);
}
// The ceiling rails the men hang from: a short I-beam on two hangers over each pair, one over the chair's bay.
function hangRail(g) {
  const y = F + KB.rail;
  for (const [a, b] of [[X(KB.hang[0] - 30), X(KB.hang[1] + 30)], [X(KB.hang[2] - 30), X(KB.hang[2] + 30)]]) {
    for (const x of [a + 10, b - 10]) {
      seg(g, INKD, 4, [[x, y], [x, y - 40]]);
      seg(g, '#4e4a46', 2, [[x, y], [x, y - 40]]);
    }
    panel(g, a, y - 4, b - a, 8, '#4a4744', 1);
    seg(g, 'rgba(255,230,200,.2)', 1, [[a + 2, y - 3], [b - 2, y - 3]]);
  }
}
export function kennelWall(g) {
  tileWall(g);
  rack(g);
  reel(g);
  beaconBox(g);
  hangRail(g);
  let sd = 11;
  for (const s of STACKS) {
    let x = X(s.x);
    s.w.forEach((w, c) => {
      let foot = WB;
      s.h.forEach((h, row) => {
        const kind = s.in[row]?.[c] ?? 'e';
        kennel(g, x, foot, w, h, kind, sd++, row === s.h.length - 1);
        foot -= h;
      });
      x += w;
    });
    // The stack's shade on the wall either side of it.
    const x0 = X(s.x);
    const x1 = x;
    const top = WB - s.h.reduce((a, b) => a + b, 0);
    g.fillStyle = hgrad(g, x1, x1 + 26, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x1, top, 26, WB - top);
    g.fillStyle = hgrad(g, x0 - 14, x0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.28)']]);
    g.fillRect(x0 - 14, top, 14, WB - top);
  }
  // A handprint dragged down a kennel's front, and old blood dried down another.
  g.globalAlpha = 0.7;
  for (const [dx, dy] of [[0, 0], [5, -2], [9, -1], [12, 2], [3, 6]]) ell(g, '#5a120e', X(-40) + dx, F - 56 + dy, 2, 3.2);
  ell(g, '#5a120e', X(-34), F - 47, 6, 5);
  seg(g, '#4a100c', 2, [[X(-34), F - 44], [X(-33), F - 22]]);
  g.globalAlpha = 1;
}

// ---------- The floor: wet stone flags, the tiled apron round the chair, the drain, blood fresh and old ----------
export function kennelFloor(g, f, yb, yf) {
  const at = (x, u) => mix(yb(x), yf(x), u);
  const r = seeded(808);
  // Flags: irregular slabs, each its own tone, joints leaning back like the room's.
  for (let x = f.x + 10; x < f.x + f.w - 30; ) {
    const w = 46 + r() * 60;
    if (x + w > X(-366) && x < X(-150)) {
      x = X(-150);
      continue;
    }
    g.globalAlpha = 0.18;
    poly(g, r() < 0.5 ? '#2a2620' : '#8a8274', [[x + 3, at(x + 3, 0.08)], [x + w - 4, at(x + w - 4, 0.1)], [x + w - 2, at(x + w - 2, 0.9)], [x + 2, at(x + 2, 0.92)]]);
    g.globalAlpha = 1;
    seg(g, 'rgba(0,0,0,.35)', 1.1, [[x + w + 1, yb(x + w) + 1], [x + w - 1, yf(x + w) - 1]]);
    x += w;
  }
  // The apron: white tile, grimed, sloped to the drain.
  const a0 = X(-366);
  const a1 = X(-150);
  poly(g, '#8e8a80', [[a0, yb(a0) + 1], [a1, yb(a1) + 1], [a1, yf(a1) - 1], [a0, yf(a0) - 1]]);
  g.fillStyle = vgrad(g, yb(a0), yf(a0), [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(255,245,230,.08)']]);
  g.fillRect(a0, yb(a0), a1 - a0, yf(a0) - yb(a0));
  for (const u of [0.33, 0.66]) seg(g, 'rgba(40,34,28,.45)', 0.9, [[a0, at(a0, u)], [a1, at(a1, u)]]);
  for (let x = a0 + 12; x < a1; x += 12) seg(g, 'rgba(40,34,28,.45)', 0.9, [[x + 1.5, yb(x) + 1], [x - 1.5, yf(x) - 1]]);
  // Old blood dried into the grout, in wide brown stains.
  g.globalAlpha = 0.5;
  for (const [dx, w] of [[-330, 34], [-200, 26], [-176, 18]]) ell(g, '#4a1c12', X(dx), at(X(dx), 0.5), w, 5);
  g.globalAlpha = 1;
  // The drain: a round grate in a dished ring, the tiles wet round it.
  const dx = X(KB.drain);
  const dy = at(dx, 0.55);
  ell(g, 'rgba(0,0,0,.35)', dx, dy, 17, 6);
  ell(g, INKD, dx, dy, 12, 4.6);
  ell(g, '#4a4a46', dx, dy - 0.4, 10.6, 3.8);
  ell(g, '#0c0a08', dx, dy, 8.4, 3);
  for (let k = -3; k <= 3; k++) seg(g, '#5a5a54', 1, [[dx + k * 2.4, dy - 2.6 + Math.abs(k) * 0.3], [dx + k * 2.4, dy + 2.6 - Math.abs(k) * 0.3]]);
  // Fresh blood: the pool under the chair, wet and dark, its runs down the slope to the drain along the grout.
  const px = X(KB.chair) - 4;
  const py = at(px, 0.5);
  ell(g, '#3e0606', px, py + 0.4, 26, 6.4);
  ell(g, '#5a0a08', px, py, 23, 5.4);
  ell(g, '#7a1410', px - 6, py - 1.2, 9, 1.6);
  ell(g, 'rgba(255,200,190,.22)', px - 9, py - 1.8, 4, 0.8);
  for (const [o, w] of [[0.36, 1.8], [0.55, 2.4], [0.7, 1.4]]) {
    g.strokeStyle = '#4e0806';
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(px + 16, at(px + 16, o));
    g.quadraticCurveTo(mix(px, dx, 0.6), at(mix(px, dx, 0.6), o + 0.06), dx - 7, dy + (o - 0.55) * 6);
    g.stroke();
  }
  // Water standing round the bucket and off the hose, catching the lamp.
  ell(g, 'rgba(150,170,175,.16)', X(KB.bucket) + 10, at(X(KB.bucket), 0.6), 26, 3.4);
  seg(g, 'rgba(230,236,240,.2)', 1, [[X(KB.bucket) - 6, at(X(KB.bucket), 0.5)], [X(KB.bucket) + 16, at(X(KB.bucket), 0.52)]]);
  // Straw kicked out of the kennels, and a dark run down a joint near your cage.
  for (let i = 0; i < 30; i++) {
    const sx = X(-130) + r() * 700;
    if (sx > X(140) && sx < X(330)) continue;
    const u = r() * 0.5;
    seg(g, r() < 0.5 ? 'rgba(140,116,66,.7)' : 'rgba(110,90,50,.7)', 1, [[sx, at(sx, u)], [sx + 3 + r() * 5, at(sx, u + 0.06)]]);
  }
}
export const KENNEL_FACE = ['#5c564c', '#302c26'];

// ---------- On the floor, in front of the wall (drawn after the floors) ----------
// A steel chair bolted down over the drain's slope: plates and bolts at its feet, a slatted back, arms, the straps (open on the empty one).
export function steelChair(g, x, empty) {
  const fy = F - 2;
  contact(g, x, fy + 1, 40, 0.8);
  for (const dx of [-12, 10]) {
    panel(g, x + dx - 4, fy - 2, 9, 3, '#3a3a38', 1);
    rivet(g, x + dx - 2, fy - 0.5, 0.9);
    rivet(g, x + dx + 3, fy - 0.5, 0.9);
  }
  const iron = (pts, w = 3.4) => {
    seg(g, INKD, w + 2, pts);
    seg(g, '#5e6266', w, pts);
    seg(g, 'rgba(255,240,220,.22)', w * 0.3, pts.map(([a, b]) => [a - w * 0.25, b - w * 0.25]));
  };
  // Dec 8: low, at the height The Boss's seated pose sits (boss.js `seated`: hip 11 over his feet, hands on arms 15.5 up).
  iron([[x - 12, fy - 2], [x - 12, fy - 9]]);
  iron([[x + 10, fy - 2], [x + 10, fy - 9]]);
  iron([[x - 12, fy - 9], [x - 16, fy - 48]], 3.6);
  iron([[x - 7, fy - 9], [x - 10, fy - 44]], 2.6);
  for (const y of [-40, -32, -24]) iron([[x - 15.4 + (y + 40) * 0.04, fy + y], [x - 9.4 + (y + 40) * 0.04, fy + y]], 2.2);
  poly(g, INKD, [[x - 15, fy - 12.5], [x + 15, fy - 12.5], [x + 15, fy - 7], [x - 15, fy - 7]]);
  poly(g, '#53575b', [[x - 14, fy - 11.6], [x + 14, fy - 11.6], [x + 14, fy - 8], [x - 14, fy - 8]]);
  seg(g, 'rgba(255,240,220,.3)', 1, [[x - 14, fy - 11.6], [x + 14, fy - 11.6]]);
  iron([[x - 11, fy - 15.5], [x + 12, fy - 15.5], [x + 12, fy - 11]], 2.6);
  // Straps: on the empty chair they hang open off the arm and a leg, buckles down; the Boss's are drawn over him (cage.js).
  if (empty) {
    seg(g, INKD, 3.4, [[x + 4, fy - 15.5], [x + 6, fy - 10], [x + 3, fy - 4]]);
    seg(g, '#5a3a22', 2.2, [[x + 4, fy - 15.5], [x + 6, fy - 10], [x + 3, fy - 4]]);
    seg(g, INKD, 3.4, [[x + 10, fy - 7], [x + 13, fy - 1]]);
    seg(g, '#5a3a22', 2.2, [[x + 10, fy - 7], [x + 13, fy - 1]]);
    box(g, '#8a8270', x + 2.4, fy - 6, 2.4, 3);
    ell(g, 'rgba(70,24,14,.6)', x - 2, fy - 11, 8, 1.2);
  }
}
// The steel table: its top lit along the front, legs and a shelf; the drill and its snapped bits, the stethoscope.
function table(g) {
  const x = X(KB.table);
  const fy = F - 3;
  contact(g, x, fy + 1, 60, 0.7);
  for (const dx of [-24, 22]) {
    seg(g, INKD, 4.6, [[x + dx, fy], [x + dx, fy - 30]]);
    seg(g, '#5a5e62', 2.8, [[x + dx, fy], [x + dx, fy - 30]]);
  }
  panel(g, x - 26, fy - 12, 52, 3, '#44484c', 1);
  poly(g, INKD, [[x - 30, fy - 30], [x - 26, fy - 36], [x + 30, fy - 36], [x + 30, fy - 30]]);
  poly(g, '#80868a', [[x - 29, fy - 30.6], [x - 25.6, fy - 35.2], [x + 29, fy - 35.2], [x + 29, fy - 30.6]]);
  panel(g, x - 30, fy - 31, 60, 4, '#5e6468', 1);
  seg(g, 'rgba(255,245,230,.55)', 1, [[x - 29, fy - 31], [x + 29, fy - 31]]);
  // Bits snapped on the case, scattered: short steel slivers, two broken in half.
  const r = seeded(51);
  for (let i = 0; i < 7; i++) {
    const bx = x + 8 + r() * 18;
    const by = fy - 33 + r() * 2.4;
    const a = (r() - 0.5) * 1.2;
    seg(g, INKD, 2, [[bx, by], [bx + Math.cos(a) * 5, by + Math.sin(a) * 1.4]]);
    seg(g, '#b8bcc0', 0.9, [[bx, by], [bx + Math.cos(a) * 5, by + Math.sin(a) * 1.4]]);
  }
  // The drill on its side at the table's right end.
  panel(g, x + 14, fy - 41, 16, 6, '#7a3a1c', 2);
  panel(g, x + 20, fy - 37, 5, 6, '#3a3a3a', 1);
  seg(g, INKD, 2.4, [[x + 14, fy - 38], [x + 7, fy - 38]]);
  seg(g, '#b8bcc0', 1, [[x + 14, fy - 38], [x + 8, fy - 38]]);
  // The stethoscope coiled at the left end, its bell down.
  g.strokeStyle = INKD;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(x - 24, fy - 34);
  g.quadraticCurveTo(x - 30, fy - 46, x - 18, fy - 40);
  g.quadraticCurveTo(x - 12, fy - 36, x - 16, fy - 34);
  g.stroke();
  g.strokeStyle = '#2a2a2a';
  g.lineWidth = 1.4;
  g.stroke();
  ell(g, INKD, x - 16, fy - 34, 3.2, 1.8);
  ell(g, '#a8acae', x - 16, fy - 34.4, 2.4, 1.2);
}
// The tray on its trolley: pliers, a hammer, a rag soaked through, his rings in a dish; a battery and clamps on the shelf under.
function tray(g) {
  const x = X(KB.tray);
  const fy = F - 4;
  contact(g, x, fy + 1, 34, 0.6);
  for (const dx of [-12, 12]) {
    seg(g, INKD, 3.4, [[x + dx, fy - 3], [x + dx, fy - 30]]);
    seg(g, '#6a6e72', 1.8, [[x + dx, fy - 3], [x + dx, fy - 30]]);
    ell(g, INKD, x + dx, fy - 2, 2.6, 2.6);
  }
  panel(g, x - 16, fy - 14, 32, 3, '#55595c', 1);
  panel(g, x - 10, fy - 23, 16, 9, '#2e2e30', 1);
  seg(g, '#9a2a1a', 1.4, [[x - 6, fy - 23], [x - 4, fy - 27], [x + 6, fy - 22]]);
  panel(g, x - 17, fy - 33, 34, 4, '#6e7478', 1);
  seg(g, 'rgba(255,245,230,.45)', 1, [[x - 16, fy - 33], [x + 16, fy - 33]]);
  // Pliers.
  seg(g, INKD, 2.6, [[x - 14, fy - 35], [x - 4, fy - 37.5]]);
  seg(g, '#9aa0a4', 1.2, [[x - 14, fy - 35], [x - 4, fy - 37.5]]);
  seg(g, INKD, 2.6, [[x - 14, fy - 36.5], [x - 4, fy - 35.5]]);
  seg(g, '#9aa0a4', 1.2, [[x - 14, fy - 36.5], [x - 4, fy - 35.5]]);
  // The rag.
  poly(g, '#6a1410', [[x - 2, fy - 34], [x + 6, fy - 38], [x + 9, fy - 34.5]]);
  poly(g, 'rgba(170,150,130,.6)', [[x + 1, fy - 34.5], [x + 4, fy - 36.6], [x + 5, fy - 34.5]]);
  // The dish and his rings in it, gold, one with its red stone.
  ell(g, INKD, x + 12, fy - 34, 5.6, 2);
  ell(g, '#8a8c8e', x + 12, fy - 34.5, 4.6, 1.4);
  for (const [dx, c] of [[-2, '#c9a24a'], [1.4, '#d8b25a'], [3.6, '#b8902e']]) {
    g.strokeStyle = c;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x + 12 + dx, fy - 35.4, 1.5, 0.9, 0, 0, TAU);
    g.stroke();
  }
  ell(g, '#b81c1c', x + 13.4, fy - 36.2, 0.7, 0.6);
}
// A galvanised bucket, water in it.
function bucket(g, x) {
  const fy = F - 3;
  contact(g, x, fy + 1, 22, 0.6);
  poly(g, INKD, [[x - 9, fy - 17], [x + 9, fy - 17], [x + 7, fy + 0.5], [x - 7, fy + 0.5]]);
  poly(g, '#7e8486', [[x - 8, fy - 16], [x + 8, fy - 16], [x + 6.2, fy - 0.2], [x - 6.2, fy - 0.2]]);
  poly(g, 'rgba(0,0,0,.3)', [[x + 2, fy - 16], [x + 8, fy - 16], [x + 6.2, fy - 0.2], [x + 1.4, fy - 0.2]]);
  for (const y of [-11, -5]) seg(g, 'rgba(0,0,0,.3)', 1, [[x - 7.6, fy + y], [x + 7.4, fy + y]]);
  ell(g, INKD, x, fy - 17, 9, 2.4);
  ell(g, '#3a4a4e', x, fy - 17, 7.6, 1.6);
  ell(g, 'rgba(220,235,240,.25)', x - 2, fy - 17.3, 3, 0.6);
  g.strokeStyle = INKD;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, fy - 17, 8, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();
}
// The kennel under your cage: its inside and straw, then its top (the dog and the bars are cage.js's, live).
function underBack(g) {
  const x = X(KB.under) - UNDER.w / 2;
  const foot = F - 1;
  contact(g, X(KB.under), foot + 1, UNDER.w + 10, 0.8);
  box(g, '#0d0a09', x, foot - UNDER.h, UNDER.w, UNDER.h);
  g.fillStyle = vgrad(g, foot - UNDER.h, foot, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(70,52,30,.25)']]);
  g.fillRect(x, foot - UNDER.h, UNDER.w, UNDER.h);
  const r = seeded(919);
  for (let i = 0; i < 8; i++) {
    const sx = x + 3 + r() * (UNDER.w - 8);
    seg(g, '#7a6438', 1, [[sx, foot - 3 - r() * 3], [sx + 5, foot - 2 - r() * 4]]);
  }
}
// The bars of it, in front of the dog.
export function underFront(g) {
  const x = X(KB.under) - UNDER.w / 2;
  const foot = F - 1;
  const h = UNDER.h;
  for (let bx = x + 5; bx < x + UNDER.w - 2; bx += 6.4) {
    seg(g, INKD, 2.6, [[bx, foot - h], [bx, foot - 3]]);
    seg(g, '#5d6266', 1.2, [[bx - 0.3, foot - h], [bx - 0.3, foot - 3]]);
  }
  seg(g, INKD, 3.2, [[x, foot - h * 0.55], [x + UNDER.w, foot - h * 0.55]]);
  seg(g, '#565a5e', 1.6, [[x, foot - h * 0.55], [x + UNDER.w, foot - h * 0.55]]);
  panel(g, x - 1, foot - h - 2, UNDER.w + 2, 4, '#4a4d50', 1);
  panel(g, x - 1, foot - 4, UNDER.w + 2, 4, '#3c3f42', 1);
  for (const px of [x - 2, x + UNDER.w - 2]) panel(g, px, foot - h - 2, 4, h + 2, '#45484b', 1);
  poly(g, INKD, [[x - 2, foot - h - 1], [x + 3, foot - h - 8], [x + UNDER.w + 4, foot - h - 8], [x + UNDER.w + 1, foot - h - 1]]);
  poly(g, '#3a3d40', [[x - 1, foot - h - 1.5], [x + 3.4, foot - h - 7.2], [x + UNDER.w + 3.4, foot - h - 7.2], [x + UNDER.w, foot - h - 1.5]]);
  for (let k = 1; k < UNDER.w / 7; k++) seg(g, 'rgba(0,0,0,.4)', 0.8, [[x + k * 7, foot - h - 1.5], [x + k * 7 + 3.4, foot - h - 7.2]]);
  seg(g, 'rgba(255,230,200,.3)', 1, [[x - 1, foot - h - 1.6], [x + UNDER.w, foot - h - 1.6]]);
}
export function kennelProps(g) {
  steelChair(g, X(KB.chair2), true);
  tray(g);
  table(g);
  steelChair(g, X(KB.chair), false);
  bucket(g, X(KB.bucket));
  underBack(g);
}
export const PROPS_BOX = [X(-520), F - 70, 520, 84];

// The light map's lamps here (clockart.js `lights`): the one warm lamp over the chair, a cold bulb on the left, a little on your cage so
// you're seen, the men in a cold wash, The rest is the dark.
export function kennelLights() {
  return [
    { x: X(KB.chair), y: F + KB.lampY, fy: F - 4, pend: true, r: 180, ry: 150, rgb: '255,196,130', a: 1.15, beam: 0 },
    { x: X(KB.chair), y: F - 90, r: 230, ry: 120, rgb: '255,170,110', a: 0.35 },
    { x: X(-470), y: F - 170, r: 150, ry: 120, rgb: '140,165,210', a: 0.5 },
    { x: X(0), y: F - 125, r: 140, ry: 110, rgb: '255,186,126', a: 0.42 },
    { x: X(-440), y: F - 160, r: 120, ry: 90, rgb: '130,155,200', a: 0.32 },
    // Dec 12 (/rate: Calli and Mae stood in the room's darkest corner, hard to see): a cold fill low on the left bay's floor.
    { x: X(-475), y: F - 50, r: 150, ry: 80, rgb: '140,160,205', a: 0.42 },
    { x: X(240), y: F - 170, r: 130, ry: 110, rgb: '255,180,120', a: 0.25 },
  ];
}

// ---------- The kennel stores (Dec 8, Adrian: the lamp room didn't belong; "an equipment room for dogs", empty cages, the walls redone;
// the racks still come down). The room left of the cell (station.js `lampRoom`, clockmap.js `STATION` 'lamp'): the cell's vault carried
// on, its kit on iron racks (the falling things, `storeGear`), feed, the spare kennels, a transport cage, the leads by the door, the
// feeding bench (the 'wick' floor). Every shape and colour mine, unseen. ----------
const STORE_PIERS = [-1318, -1100, -870, -592];
const ROCKISH = ['#2a241f', '#352d27', '#231e1a', '#3c332c'];
// The room's wall and what stands against it. r: the room (x0, x1, y floor, h); rock: the rock tiler (station.js passes clockart's).
export function storeWall(g, r, rock) {
  vaultWall(g, { x0: r.x0 - 30, x1: r.x1 + 20, y: r.y, h: r.h }, rock, { piers: STORE_PIERS, hooks: [[-1206, 54], [-742, 70]] });
  const fy = F - 2;
  // Under the left rack: the feed bin (a lidded timber bin, iron-cornered, its lid propped on a stick), sacks slumped by it.
  {
    const x = X(-1262);
    contact(g, x + 32, fy + 1, 76, 0.8);
    box(g, INKD, x - 1, fy - 46, 66, 47, 3);
    box(g, '#4e3a28', x, fy - 45, 64, 45, 2);
    for (let k = 1; k < 4; k++) seg(g, 'rgba(0,0,0,.35)', 1, [[x + 1, fy - 45 + k * 11], [x + 63, fy - 45 + k * 11]]);
    seg(g, 'rgba(255,232,200,.14)', 1, [[x + 2, fy - 44], [x + 62, fy - 44]]);
    for (const cx of [x, x + 58]) panel(g, cx, fy - 46, 6, 46, '#3a3836', 1);
    // The lid up, on its stick; kibble heaped inside, a scoop in it.
    poly(g, INKD, [[x - 2, fy - 46], [x + 66, fy - 46], [x + 60, fy - 72], [x + 4, fy - 70]]);
    poly(g, '#5a4430', [[x, fy - 47], [x + 64, fy - 47], [x + 58.6, fy - 70.6], [x + 5, fy - 68.6]]);
    seg(g, INKD, 2.4, [[x + 56, fy - 46], [x + 58, fy - 68]]);
    for (let k = 0; k < 12; k++) ell(g, k % 2 ? '#7a4a24' : '#5e3a1e', x + 8 + ((k * 37) % 48), fy - 47 - ((k * 13) % 4), 2.6, 1.6);
    seg(g, INKD, 3, [[x + 20, fy - 49], [x + 30, fy - 58]]);
    seg(g, '#8a8e92', 1.6, [[x + 20, fy - 49], [x + 30, fy - 58]]);
    sackPile(g, X(-1182), fy, 4, 17);
  }
  // Under the left rack's right end: a spare kennel, its door hanging open, nothing in it.
  kennel(g, X(-1148), fy, 54, 42, 'o', 61, true);
  // Against the first pier: a transport cage on castors, empty, its door swung open; a lead looped over its top.
  {
    const x = X(-1082);
    const w = 74;
    const h = 52;
    const foot = fy - 8;
    contact(g, x + w / 2, fy + 1, w + 12, 0.8);
    for (const cx of [x + 8, x + w - 8]) {
      ell(g, INKD, cx, fy - 4, 5, 5);
      ell(g, '#55585a', cx, fy - 4, 3.4, 3.4);
      seg(g, INKD, 2.4, [[cx, fy - 8], [cx, foot]]);
    }
    box(g, '#0d0a09', x, foot - h, w, h);
    g.fillStyle = vgrad(g, foot - h, foot, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(70,52,30,.2)']]);
    g.fillRect(x, foot - h, w, h);
    panel(g, x - 2, foot - 4, w + 4, 5, '#4a4d50', 1);
    panel(g, x - 2, foot - h - 3, w + 4, 5, '#55585b', 1);
    for (let bx = x + 6; bx < x + w - 4; bx += 6.6) {
      seg(g, INKD, 2.4, [[bx, foot - h], [bx, foot - 4]]);
      seg(g, '#62676b', 1.1, [[bx - 0.3, foot - h], [bx - 0.3, foot - 4]]);
    }
    for (const px of [x - 2, x + w - 2]) panel(g, px, foot - h - 3, 4, h + 3, '#4a4d50', 1);
    // The door: swung out toward you, seen nearly edge on, off its right side.
    poly(g, INKD, [[x + w, foot - h + 2], [x + w + 16, foot - h + 8], [x + w + 16, foot - 2], [x + w, foot - 4]]);
    for (let k = 1; k < 4; k++) seg(g, '#62676b', 1, [[x + w + k * 4, foot - h + 3 + k * 1.5], [x + w + k * 4, foot - 4]]);
    // The lead over its top: a leather strap looping down its front, a brass clip.
    g.strokeStyle = INKD;
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(x + 14, foot - h - 3);
    g.quadraticCurveTo(x + 22, foot - h + 24, x + 34, foot - h - 3);
    g.stroke();
    g.strokeStyle = '#6a3e22';
    g.lineWidth = 2;
    g.stroke();
    panel(g, x + 21, foot - h + 16, 4, 6, '#b8902e', 1);
  }
  // On the pier over it: harnesses on three pegs.
  for (let k = 0; k < 3; k++) {
    const x = X(-1112) + k * 13;
    const y = F - 150 + (k % 2) * 4;
    panel(g, x - 2, y - 3, 4, 5, '#3a3632', 1);
    g.strokeStyle = INKD;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(x, y + 12, 6, 13, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = ['#5a3420', '#3e2a1c', '#6a2a1c'][k];
    g.lineWidth = 1.8;
    g.stroke();
    panel(g, x - 3, y + 18, 6, 4, '#a08038', 1);
  }
  // The right bay, under its rack: spare kennels two high, empty, one door open.
  {
    let x = X(-850);
    for (const [w, kinds] of [[68, ['e', 'o']], [74, ['o', 'e']]]) {
      let foot = WB;
      [46, 42].forEach((h, row) => {
        kennel(g, x, foot, w, h, kinds[row], 140 + Math.round(x) % 97 + row, row === 1);
        foot -= h;
      });
      x += w;
    }
  }
  // The wash tub by them: galvanised, on the floor, a brush on its rim, water in it.
  {
    const x = X(-684);
    contact(g, x, fy + 1, 52, 0.7);
    poly(g, INKD, [[x - 25, fy - 22], [x + 25, fy - 22], [x + 21, fy + 0.5], [x - 21, fy + 0.5]]);
    poly(g, '#7a8082', [[x - 24, fy - 21], [x + 24, fy - 21], [x + 20.2, fy - 0.4], [x - 20.2, fy - 0.4]]);
    poly(g, 'rgba(0,0,0,.28)', [[x + 6, fy - 21], [x + 24, fy - 21], [x + 20.2, fy - 0.4], [x + 5, fy - 0.4]]);
    for (const y of [-15, -7]) seg(g, 'rgba(0,0,0,.3)', 1, [[x - 22.6, fy + y], [x + 22, fy + y]]);
    ell(g, INKD, x, fy - 22, 25, 4);
    ell(g, '#3a4a4e', x, fy - 22, 23.4, 3);
    ell(g, 'rgba(220,235,240,.22)', x - 6, fy - 22.4, 8, 0.9);
    for (const d of [-25, 25]) panel(g, x + d - 3, fy - 20, 6, 4, '#5a5e60', 1);
    panel(g, x + 4, fy - 30, 14, 5, '#6a4a2a', 2);
    for (let k = 0; k < 6; k++) seg(g, '#c9b88a', 0.8, [[x + 5 + k * 2.2, fy - 25], [x + 5 + k * 2.2, fy - 22]]);
  }
  // By the door to the cell: the leads board. Leads hung looped on its pegs, two choke chains, a muzzle; a lead dropped below.
  {
    const x0 = X(-656);
    const y = F - 118;
    contact(g, x0 + 30, y + 40, 70, 0.4);
    box(g, INKD, x0 - 1, y - 1, 64, 12, 2);
    box(g, '#4a3624', x0, y, 62, 10, 2);
    seg(g, 'rgba(255,232,200,.16)', 1, [[x0 + 2, y + 1.5], [x0 + 60, y + 1.5]]);
    const cols = ['#6a3e22', '#3e2a1c', '#7a2a1c', '#5a4a2a'];
    for (let k = 0; k < 5; k++) {
      const px = x0 + 7 + k * 12;
      ell(g, INKD, px, y + 5, 2, 2);
      if (k === 2) {
        // The choke chain: a column of small links, a ring at its foot.
        for (let n = 0; n < 7; n++) {
          g.strokeStyle = INKD;
          g.lineWidth = 2.2;
          g.beginPath();
          g.ellipse(px + (n % 2) * 0.5, y + 9 + n * 4, n % 2 ? 0.6 : 1.8, 2.4, 0, 0, TAU);
          g.stroke();
          g.strokeStyle = '#8a857c';
          g.lineWidth = 0.9;
          g.stroke();
        }
        ell(g, INKD, px, y + 40, 3.4, 3.4);
        ell(g, 'rgba(0,0,0,0)', px, y + 40, 2, 2);
        continue;
      }
      if (k === 4) {
        // A muzzle: a wire basket on its strap.
        seg(g, INKD, 2.2, [[px, y + 6], [px, y + 14]]);
        g.strokeStyle = INKD;
        g.lineWidth = 2.6;
        g.beginPath();
        g.ellipse(px, y + 22, 6, 9, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = '#7a7e80';
        g.lineWidth = 1;
        g.stroke();
        for (const d of [-3, 0, 3]) seg(g, '#5a5e60', 0.8, [[px + d, y + 14], [px + d * 1.2, y + 30]]);
        continue;
      }
      const len = 26 + k * 5;
      g.strokeStyle = INKD;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(px - 1.5, y + 6);
      g.quadraticCurveTo(px - 7, y + len, px, y + len + 4);
      g.quadraticCurveTo(px + 7, y + len, px + 1.5, y + 6);
      g.stroke();
      g.strokeStyle = cols[k];
      g.lineWidth = 1.9;
      g.stroke();
      panel(g, px - 2, y + len + 3, 4, 5, '#b8902e', 1);
    }
    // One fallen off its peg, lying coiled on the floor under the board.
    g.strokeStyle = INKD;
    g.lineWidth = 3.2;
    g.beginPath();
    g.ellipse(x0 + 36, fy - 2.5, 11, 3, 0.04, 0, TAU);
    g.stroke();
    g.strokeStyle = '#6a3e22';
    g.lineWidth = 1.8;
    g.stroke();
  }
}

// One piece of kit on a rack, its foot at (x, y), as clockmap.js lays them (`LAMPS`: kind 0-5, a seed, widths 12 or 17 at this scale):
// 0 a tall feed tin, 1 a coiled lead, 2 a wire muzzle, 3 a brown medicine bottle, 4 a stack of steel bowls, 5 a choke chain in a heap.
const TIN = ['#5a5650', '#6a3020', '#3e4a3a', '#4e4a44', '#5a4632'];
const LEATHER = ['#6a3e22', '#3e2a1c', '#7a2a1c', '#5a4a2a'];
const KIT_S = 0.65;
export function storeGear(g, x, y, kind, lr) {
  const tone = lr();
  const s = (0.88 + lr() * 0.24) * KIT_S;
  const tilt = kind !== 5 && lr() < 0.2 ? (lr() - 0.5) * 0.14 : 0;
  g.save();
  g.translate(x, y);
  if (tilt) g.rotate(tilt);
  g.scale(s, s);
  const shine = (bx, by, h) => seg(g, 'rgba(255,240,215,.22)', 1.2, [[bx, by], [bx, by + h]]);
  if (kind === 0) {
    const h = 26 + tone * 8;
    const c = TIN[Math.floor(tone * TIN.length)];
    box(g, INKD, -9, -h, 18, h, 2);
    box(g, c, -8, -h + 1, 16, h - 2, 1.5);
    box(g, 'rgba(225,212,180,.55)', -8, -h * 0.62, 16, h * 0.26, 0);
    seg(g, 'rgba(0,0,0,.3)', 1, [[-8, -h * 0.62], [8, -h * 0.62]]);
    shine(-5, -h + 3, h - 6);
    ell(g, INKD, 0, -h, 9.6, 2.6);
    ell(g, '#8a8680', 0, -h - 0.4, 8.4, 1.8);
  } else if (kind === 1) {
    const c = LEATHER[Math.floor(tone * LEATHER.length)];
    for (let k = 0; k < 3; k++) {
      g.strokeStyle = INKD;
      g.lineWidth = 4.4;
      g.beginPath();
      g.ellipse(k - 1, -4 - k * 3.6, 10 - k, 3.6, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = 2.6;
      g.stroke();
    }
    seg(g, INKD, 3, [[9, -8], [13, -2]]);
    box(g, INKD, 11, -3, 6, 4, 1);
    box(g, '#b8902e', 11.6, -2.4, 4.8, 2.8, 1);
  } else if (kind === 2) {
    g.strokeStyle = INKD;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, -13, 8, 12, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#7a7e80';
    g.lineWidth = 1.2;
    g.stroke();
    for (const d of [-4.5, 0, 4.5]) seg(g, '#5e6264', 1, [[d * 0.8, -24], [d * 1.3, -13], [d * 0.8, -2]]);
    for (const yy of [-18, -8]) seg(g, '#5e6264', 1, [[-7, yy], [7, yy]]);
    g.strokeStyle = INKD;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, -24, 6, Math.PI, 0);
    g.stroke();
    g.strokeStyle = LEATHER[Math.floor(tone * LEATHER.length)];
    g.lineWidth = 1.8;
    g.stroke();
  } else if (kind === 3) {
    const h = 24 + tone * 6;
    box(g, INKD, -7, -h, 14, h, 3);
    box(g, '#4a2a14', -6, -h + 1, 12, h - 2, 2.5);
    box(g, 'rgba(230,218,190,.6)', -6, -h * 0.6, 12, h * 0.3, 0);
    shine(-3.5, -h + 3, h - 6);
    poly(g, INKD, [[-7, -h + 1], [-3, -h - 5], [3, -h - 5], [7, -h + 1]]);
    box(g, INKD, -3, -h - 10, 6, 6, 1);
    box(g, '#8a6a44', -2.2, -h - 9.4, 4.4, 4.6, 1);
  } else if (kind === 4) {
    for (let k = 0; k < 3; k++) {
      const yy = -k * 5;
      poly(g, INKD, [[-14, yy - 6], [14, yy - 6], [10, yy + 0.5], [-10, yy + 0.5]]);
      poly(g, k === 2 ? '#8a9092' : '#6e7476', [[-13, yy - 5.4], [13, yy - 5.4], [9.4, yy - 0.2], [-9.4, yy - 0.2]]);
      seg(g, 'rgba(255,250,240,.35)', 1, [[-12, yy - 5.2], [12, yy - 5.2]]);
    }
    ell(g, INKD, 0, -16, 14, 2.6);
    ell(g, '#4a5052', 0, -16, 12.6, 1.8);
  } else {
    for (let k = 0; k < 9; k++) {
      const a = k * 0.9;
      const cx = Math.cos(a) * (4 + k * 0.9);
      const cy = -3.2 - Math.abs(Math.sin(a)) * 3.4;
      g.strokeStyle = INKD;
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(cx, cy, k % 2 ? 0.8 : 2.4, 2.2, a, 0, TAU);
      g.stroke();
      g.strokeStyle = '#8a857c';
      g.lineWidth = 1;
      g.stroke();
    }
    ell(g, INKD, 12, -3, 3.6, 3.6);
    ell(g, '#8a857c', 12, -3, 2.4, 2.4);
    ell(g, INKD, 12, -3, 1.2, 1.2);
  }
  g.restore();
}
// What's left on the floor once a piece has come down: it lies on its side, small bits round it (kibble from a tin, pills from a bottle).
export function storeGearDown(g, x, y, kind, seed, lr) {
  const r = seeded(seed + 3);
  if (kind === 0 || kind === 3) {
    for (let n = 0; n < 7; n++) ell(g, kind === 0 ? (n % 2 ? '#7a4a24' : '#5e3a1e') : '#d8d0b8', x + (r() - 0.5) * 26, y - 1, 1.6, 1);
  }
  g.save();
  g.translate(x + (r() - 0.5) * 8, y - 1);
  if (kind !== 1 && kind !== 4 && kind !== 5) g.rotate((Math.PI / 2) * (seed % 2 ? 1 : -1));
  g.translate(kind !== 1 && kind !== 4 && kind !== 5 ? -6 : 0, 0);
  storeGear(g, 0, 0, kind, lr);
  g.restore();
}
// The feeding bench (the 'wick' floor, 40 up: the step to jump the dogs from): steel-topped like the cell's table, a shelf under it with
// bowls; on top a spring scale with its pan, a stack of bowls, a scoop in a tin.
export function storeBench(g, x0, x1, y, base) {
  const w = x1 - x0;
  for (const dx of [8, w - 14]) panel(g, x0 + dx, y + 4, 6, base - y - 4, '#4a4e52', 1);
  panel(g, x0 + 4, base - 16, w - 8, 4, '#4a4e52', 1);
  for (let k = 0; k < 3; k++) {
    const bx = x0 + 20 + k * 22;
    poly(g, INKD, [[bx - 9, base - 22], [bx + 9, base - 22], [bx + 6, base - 16], [bx - 6, base - 16]]);
    poly(g, '#6e7476', [[bx - 8, base - 21.4], [bx + 8, base - 21.4], [bx + 5.4, base - 16.6], [bx - 5.4, base - 16.6]]);
  }
  panel(g, x0 - 3, y - 2, w + 6, 8, '#6a7074', 2);
  seg(g, 'rgba(255,245,230,.45)', 1, [[x0 - 2, y - 1.2], [x1 + 2, y - 1.2]]);
  // The scale: a post, its round dial, a pan on top.
  const sx = x0 + 24;
  panel(g, sx - 6, y - 6, 12, 5, '#3a3c3e', 1);
  panel(g, sx - 2, y - 22, 4, 17, '#4a4e52', 1);
  ell(g, INKD, sx, y - 16, 7.4, 7.4);
  ell(g, '#d8d0b8', sx, y - 16, 6, 6);
  seg(g, '#7a1a14', 1.1, [[sx, y - 16], [sx + 3.4, y - 19]]);
  poly(g, INKD, [[sx - 13, y - 25], [sx + 13, y - 25], [sx + 9, y - 21], [sx - 9, y - 21]]);
  poly(g, '#9a9e9e', [[sx - 12, y - 24.4], [sx + 12, y - 24.4], [sx + 8.4, y - 21.6], [sx - 8.4, y - 21.6]]);
  // Bowls stacked, the scoop's tin.
  storeGear(g, x0 + 56, y - 1, 4, seeded(5));
  const tx = x0 + 82;
  box(g, INKD, tx - 7, y - 16, 14, 15, 2);
  box(g, '#5a5650', tx - 6, y - 15, 12, 13, 1.5);
  seg(g, INKD, 2.6, [[tx + 1, y - 15], [tx + 6, y - 24]]);
  seg(g, '#9a9e9e', 1.2, [[tx + 1, y - 15], [tx + 6, y - 24]]);
}
