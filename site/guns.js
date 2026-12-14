// The crate guns drawn in the pistol's ink (Dec 14, Adrian: "upgrading animations and looks... same with guns"; the old ones were rounded
// blocks). Every gun lies along y, muzzle to the right at its MUZZLE (heroes.js), the near fist on its grip and the far hand on its
// fore-end where sniper.js `AIM_HOLD` puts them. A flat fill, one shade band below, one light line on top, a thin ink edge, real parts.
// No gradients: each is drawn once into a sprite (heroes.js `gunSprite`). Every shape and colour here is mine.
import { BATTLE, BELT, CARBINE, CRESCENT, DRUM, FLAME, LASER, MINIGUN, PUMP, RIFLE, ROCKET, SAWNOFF, SHOTGUN } from './sim.js';

const INK = '#060708';
const GOLD = '#ffd35c';
// Steel, gunmetal, black finish, walnut, olive drab, brass: [base, shade, light].
const STEEL = ['#b7bfca', '#7f8793', '#eef1f5'];
const METAL = ['#5a616d', '#3a3f48', '#8a929e'];
const BLACK = ['#33373f', '#22252b', '#5a606b'];
const WOOD = ['#8f5d31', '#603c1d', '#b98250'];
const OLIVE = ['#5b6647', '#3e4630', '#7f8b66'];
const BRASS = ['#d9a83e', '#9c7220', '#ffe08a'];
const RED = ['#b3361c', '#7a2210', '#e0603e'];
const BONE = ['#e9edf3', '#b9c0cb', '#ffffff'];

// Fill, the shade band clipped inside, the light line on top, the ink edge.
function shaded(g, path, [base, dark, light], box, w = 1.2) {
  const [l, t, r, b] = box;
  path();
  g.fillStyle = base;
  g.fill();
  g.save();
  path();
  g.clip();
  g.fillStyle = dark;
  g.fillRect(l - 2, t + (b - t) * 0.62, r - l + 4, b - t);
  g.fillStyle = light;
  g.fillRect(l + 1, t + 0.6, r - l - 2, 0.8);
  g.restore();
  path();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
const R = (g, x, y, w, h, r, c, lw) => shaded(g, () => (g.beginPath(), g.roundRect(x, y, w, h, r)), c, [x, y, x + w, y + h], lw);
function P(g, pts, c, lw) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  shaded(g, () => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }, c, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], lw);
}
const dot = (g, c, x, y, r = 0.6) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const lines = (g, c, w, segs) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  for (const [a, b, x, y] of segs) {
    g.moveTo(a, b);
    g.lineTo(x, y);
  }
  g.stroke();
};
// A trigger guard with a real hole, and the trigger in it.
function guard(g, x, y, c = '#3a3f4a') {
  g.beginPath();
  g.roundRect(x, y, 6.4, 4, 2);
  g.roundRect(x + 1.3, y + 0.9, 3.8, 1.9, 0.9);
  g.fillStyle = c;
  g.fill('evenodd');
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.stroke();
  lines(g, INK, 0.9, [[x + 3, y + 0.4, x + 3.6, y + 2.8]]);
}
// Wood grain: a few long faint lines along a piece.
const grain = (g, x0, x1, ys) => lines(g, 'rgba(50,28,10,.35)', 0.45, ys.map((y, i) => [x0 + i * 1.5, y, x1 - i, y + 0.4]));

// Service rifle: olive furniture, a curved magazine, a rail with a small sight, a flash hider.
function rifle(g, y) {
  P(g, [[-6, y - 2.6], [4, y - 2.2], [5, y + 1], [-5.4, y + 5], [-6.8, y + 4.6]], OLIVE);
  R(g, 4, y - 3.6, 19, 5.4, 1, METAL);
  P(g, [[13, y + 1.4], [17, y + 1.4], [18.4, y + 9], [15, y + 10.4]], BLACK, 1.1);
  P(g, [[8.6, y + 1.4], [12.6, y + 1.4], [12.4, y + 8.6], [9.4, y + 8.6]], OLIVE, 1.1);
  guard(g, 9.4, y + 1.2);
  R(g, 21, y - 2.8, 9, 5, 1.6, OLIVE);
  lines(g, 'rgba(0,0,0,.35)', 0.5, [[23, y - 2, 23, y + 1.6], [25, y - 2, 25, y + 1.6], [27, y - 2, 27, y + 1.6]]);
  R(g, 29.5, y - 1.3, 8, 2.4, 0.6, METAL, 1);
  R(g, 36.8, y - 1.9, 3.4, 3.6, 0.6, BLACK, 1);
  R(g, 5.5, y - 5, 15, 1.6, 0.4, BLACK, 0.9);
  R(g, 9, y - 8.2, 6, 3.4, 1.2, BLACK, 1);
  dot(g, '#9fe3ff', 14.2, y - 6.6, 0.8);
  R(g, 31.6, y - 4.6, 1.4, 3.4, 0.3, BLACK, 0.8);
  dot(g, GOLD, 6, y - 1, 0.6);
}
// Carbine: short and black, a wire stock folded open, a straight magazine.
function carbine(g, y) {
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(5, y - 1.6);
  g.lineTo(-4, y - 1.2);
  g.lineTo(-4.4, y + 4.4);
  g.lineTo(5, y + 1.6);
  g.stroke();
  g.strokeStyle = METAL[2];
  g.lineWidth = 1;
  g.stroke();
  R(g, 4, y - 3.2, 16, 5, 1, BLACK);
  P(g, [[12, y + 1.4], [15.6, y + 1.4], [15.6, y + 9.6], [12.2, y + 9.6]], BLACK, 1.1);
  P(g, [[7.4, y + 1.4], [11.2, y + 1.4], [11, y + 8.2], [8, y + 8.2]], METAL, 1.1);
  guard(g, 8, y + 1.2, '#2a2d33');
  R(g, 19, y - 2.4, 7.6, 4.4, 1.4, BLACK);
  R(g, 26, y - 1.1, 5, 2.2, 0.5, METAL, 1);
  R(g, 30.4, y - 1.6, 2.6, 3.2, 0.5, BLACK, 1);
  R(g, 6, y - 6, 4, 2.6, 0.8, BLACK, 0.9);
  dot(g, '#e25a3c', 9, y - 4.7, 0.7);
}
// Battle rifle: walnut stock and fore-end, steel receiver, a box magazine, a long barrel with a muzzle brake, a low scope.
function battle(g, y) {
  P(g, [[-8, y - 2.8], [6, y - 1.8], [8, y + 1.4], [12.6, y + 1.4], [12.4, y + 8.6], [9.6, y + 8.8], [7, y + 3], [-6, y + 5.4], [-8.6, y + 5]], WOOD);
  grain(g, -6, 6, [y - 0.6, y + 1.4]);
  R(g, 5, y - 3.6, 15, 5, 1, STEEL);
  R(g, 13.6, y + 1.2, 4.6, 7.4, 0.8, METAL, 1.1);
  guard(g, 9.6, y + 1.2);
  P(g, [[19, y - 2.6], [31, y - 2], [31, y + 2], [19, y + 2.6]], WOOD);
  grain(g, 20, 30, [y - 0.4]);
  R(g, 30, y - 1.2, 12, 2.4, 0.6, METAL, 1);
  R(g, 41.2, y - 2, 4, 4, 0.8, BLACK, 1);
  lines(g, INK, 0.7, [[42.4, y - 1.4, 42.4, y + 1.4], [43.8, y - 1.4, 43.8, y + 1.4]]);
  R(g, 7, y - 8, 12, 3.2, 1.4, BLACK, 1);
  R(g, 5.6, y - 8.6, 2.6, 4.4, 0.8, BLACK, 0.9);
  R(g, 18, y - 8.8, 2.8, 4.6, 0.8, BLACK, 0.9);
  dot(g, '#9fe3ff', 19.6, y - 6.6, 0.7);
}
// The shotgun (the strongest): a walnut double, side by side barrels seen as two, a rib on top, a brass bead.
function shotgun(g, y) {
  P(g, [[-10, y - 2.4], [3, y - 1.4], [6.6, y + 1], [9.6, y + 1.2], [9, y + 7.4], [6.4, y + 7.6], [4.4, y + 3], [-8.4, y + 6.4], [-10.6, y + 6]], WOOD);
  grain(g, -8, 4, [y - 0.4, y + 1.8]);
  R(g, 3.6, y - 3.4, 6, 5.4, 1, STEEL);
  dot(g, GOLD, 6.4, y - 0.8, 0.8);
  guard(g, 5.6, y + 1.4);
  R(g, 8.6, y - 4, 26, 3.2, 1, METAL, 1.1);
  R(g, 8.6, y - 0.8, 26, 3.2, 1, METAL, 1.1);
  P(g, [[12, y + 2.2], [24, y + 2.2], [23, y + 5.6], [13, y + 5.6]], WOOD, 1.1);
  lines(g, 'rgba(255,255,255,.35)', 0.5, [[10, y - 4.4, 33, y - 4.4]]);
  dot(g, GOLD, 33.8, y - 4.6, 0.9);
}
// Sawn-off: the same double cut short, the stock cut to a grip.
function sawnoff(g, y) {
  P(g, [[-2, y - 2.6], [3, y - 1.6], [6, y + 1], [8.6, y + 1.2], [7.8, y + 8.4], [5, y + 8.6], [2.6, y + 3.4], [-1.6, y + 3.8]], WOOD);
  grain(g, -1, 3, [y - 0.4]);
  R(g, 2.6, y - 3.4, 5.4, 5.4, 1, STEEL);
  guard(g, 4.4, y + 1.4);
  R(g, 7.4, y - 4, 15, 3.2, 1, METAL, 1.1);
  R(g, 7.4, y - 0.8, 15, 3.2, 1, METAL, 1.1);
  lines(g, '#cfd5de', 0.6, [[22.2, y - 3.6, 22.2, y + 2]]);
  P(g, [[10, y + 2.2], [17, y + 2.2], [16.4, y + 5.2], [10.6, y + 5.2]], WOOD, 1.1);
  dot(g, GOLD, 4.6, y - 0.8, 0.7);
}
// Pump gun: black stock, one long barrel over its magazine tube, a ribbed pump.
function pump(g, y) {
  P(g, [[-9, y - 2.4], [3, y - 1.6], [5.6, y + 1.2], [9, y + 1.2], [8.4, y + 8], [5.6, y + 8.2], [3.6, y + 3.2], [-7.6, y + 6], [-9.6, y + 5.6]], BLACK);
  R(g, 3, y - 3.4, 9, 5.4, 1, METAL);
  guard(g, 5.4, y + 1.4, '#2a2d33');
  R(g, 11, y - 2.8, 25, 2.6, 0.8, METAL, 1.1);
  R(g, 11, y - 0.1, 23, 2.2, 0.8, BLACK, 1);
  R(g, 15, y - 0.8, 10, 4.6, 1.4, BLACK, 1.1);
  lines(g, 'rgba(255,255,255,.22)', 0.6, [[17, y - 0.2, 17, y + 3.2], [19, y - 0.2, 19, y + 3.2], [21, y - 0.2, 21, y + 3.2], [23, y - 0.2, 23, y + 3.2]]);
  dot(g, GOLD, 35.2, y - 3.2, 0.8);
}
// Rocket launcher: an olive tube banded at each end, a flared back, the sight, the grip and its brace, the warhead in its mouth.
function rocket(g, y) {
  P(g, [[-14, y - 6.6], [-10, y - 5], [-10, y + 4.4], [-14, y + 6]], METAL);
  R(g, -10, y - 5.2, 43, 10, 2.4, OLIVE);
  for (const x of [-7, 27]) R(g, x, y - 5.8, 3, 11.2, 1, BLACK, 1);
  P(g, [[33, y - 3.8], [38.4, y - 2], [40.6, y], [38.4, y + 2], [33, y + 3.8]], RED, 1.2);
  R(g, 6, y + 4.4, 4, 7, 1, BLACK, 1.1);
  R(g, 16, y + 4.4, 3, 5, 1, BLACK, 1);
  guard(g, 3, y + 4.2, '#2a2d33');
  R(g, 10, y - 9.6, 8, 4, 1, BLACK, 1);
  dot(g, GOLD, 16.6, y - 7.6, 0.9);
  lines(g, 'rgba(240,230,190,.55)', 0.8, [[0, y - 1.6, 4, y - 1.6], [0, y + 0.4, 2.6, y + 0.4]]);
}
// Minigun: six barrels in a clamp, the motor housing with its brass cap, a carry handle, the box underneath.
// turn 0-2: the six barrels a third of the way to the next one's place, for the spin while it fires (heroes.js `heldGun`).
function minigun(g, y, turn = 0) {
  R(g, -7, y - 5.6, 20, 11.2, 3, METAL);
  dot(g, GOLD, -4, y - 2, 1.6);
  R(g, -1, y - 9.6, 10, 3, 1.2, BLACK, 1);
  const round = [0, 1, 2, 3, 4, 5].map((k) => ((k + turn / 3) / 6) * Math.PI * 2 + 0.3).sort((a, b) => Math.cos(a) - Math.cos(b));
  for (const a of round) R(g, 13, y - 0.2 + Math.sin(a) * 4 - 1.1, 25, 2.2, 1, Math.cos(a) > 0.2 ? STEEL : METAL, 0.9);
  for (const x of [14, 26, 35.4]) R(g, x, y - 5.6, 2.6, 11.2, 0.8, BLACK, 1);
  P(g, [[1.6, y + 5], [5.4, y + 5], [5, y + 10.4], [2, y + 10.4]], BLACK, 1.1);
  R(g, 6.4, y + 5, 7.6, 6, 1, OLIVE, 1.1);
  lines(g, 'rgba(0,0,0,.4)', 0.5, [[9, y + 6, 9, y + 10], [11.4, y + 6, 11.4, y + 10]]);
}
// Drum gun: walnut stock and grip, a finned barrel jacket, the round drum under it.
function drum(g, y) {
  P(g, [[-9, y - 2.2], [3, y - 1.8], [4.4, y + 1.6], [-8, y + 5.6], [-9.6, y + 5]], WOOD);
  grain(g, -8, 2, [y, y + 2]);
  R(g, 2.6, y - 3.4, 14, 5.2, 1, BLACK);
  P(g, [[4.6, y + 1.4], [8, y + 1.4], [7.8, y + 8.6], [5, y + 8.6]], WOOD, 1.1);
  guard(g, 5.4, y + 1.2, '#2a2d33');
  R(g, 16, y - 2.6, 18, 4.6, 1.4, METAL);
  lines(g, INK, 0.6, [[18, y - 2.4, 18, y + 1.8], [20.4, y - 2.4, 20.4, y + 1.8], [22.8, y - 2.4, 22.8, y + 1.8], [25.2, y - 2.4, 25.2, y + 1.8], [27.6, y - 2.4, 27.6, y + 1.8]]);
  R(g, 33.4, y - 1.4, 3.2, 2.8, 0.6, BLACK, 1);
  P(g, [[17.4, y + 2], [23.6, y + 2], [23, y + 6], [18, y + 6]], WOOD, 1.1);
  shaded(g, () => (g.beginPath(), g.arc(11.6, y + 6.2, 5.2, 0, Math.PI * 2)), METAL, [6.4, y + 1, 16.8, y + 11.4]);
  shaded(g, () => (g.beginPath(), g.arc(11.6, y + 6.2, 2, 0, Math.PI * 2)), STEEL, [9.6, y + 4.2, 13.6, y + 8.2], 0.9);
}
// Belt gun: a heavy perforated barrel jacket, the bipod folded under it, a belt of brass rounds hanging from its side.
function belt(g, y) {
  P(g, [[-9, y - 3], [4, y - 2.6], [5, y + 2], [-7.4, y + 5.4], [-9.6, y + 4.6]], BLACK);
  R(g, 3, y - 4.4, 17, 6.4, 1.2, METAL);
  R(g, 4, y - 6.4, 12, 2.2, 0.6, BLACK, 0.9);
  P(g, [[5.6, y + 1.8], [9, y + 1.8], [8.8, y + 9], [6, y + 9]], BLACK, 1.1);
  guard(g, 6.6, y + 1.6, '#2a2d33');
  R(g, 19, y - 3, 22, 5.4, 1.6, BLACK);
  for (let x = 21.4; x < 39; x += 3) dot(g, '#0d0e10', x, y - 0.4, 0.8);
  R(g, 40, y - 1.6, 4.6, 3.2, 0.6, METAL, 1);
  lines(g, INK, 1.6, [[24, y + 2.4, 37, y + 3.6]]);
  lines(g, METAL[2], 0.6, [[24, y + 2.4, 37, y + 3.6]]);
  for (let i = 0; i < 5; i++) {
    const x = 12 - i * 1.4;
    const yy = y + 2.6 + i * 2.2;
    R(g, x - 1.6, yy, 3.2, 2, 0.6, BRASS, 0.7);
  }
}
// Flamethrower: the red fuel tank on its brass valve, the hose, the steel wand with its heat shield, the pilot light.
function flame(g, y) {
  R(g, -10, y - 6.4, 11, 13.6, 4.8, RED);
  R(g, -6.6, y - 8.6, 4, 2.6, 0.8, BRASS, 1);
  lines(g, 'rgba(255,255,255,.3)', 0.7, [[-8, y - 4, -8, y + 4]]);
  R(g, 1, y - 2.2, 29, 4.4, 1, STEEL);
  P(g, [[5, y + 1.8], [8.6, y + 1.8], [8.2, y + 8.6], [5.6, y + 8.6]], BLACK, 1.1);
  R(g, 13, y - 3.8, 12, 7.6, 1.6, METAL);
  for (const x of [15, 18, 21]) lines(g, INK, 0.6, [[x, y - 3.4, x, y + 3.4]]);
  R(g, 29, y - 3.2, 5, 6.4, 1.2, BLACK, 1);
  dot(g, '#ff9a2e', 35.2, y - 3.6, 1.6);
  dot(g, '#fff1b8', 35.2, y - 3.8, 0.7);
}
// Laser: a white ceramic body, cyan coils round the barrel, cooling fins, a glass lens in the mouth.
function laser(g, y) {
  P(g, [[-4, y - 3.6], [8, y - 4.2], [10, y + 3], [3, y + 3.6], [-4, y + 4]], BONE);
  P(g, [[5, y + 2.6], [9, y + 2.6], [8.6, y + 9.4], [5.4, y + 9.4]], BLACK, 1.1);
  R(g, 8, y - 4.6, 12, 8, 2.4, BONE);
  for (const x of [10, 12.6, 15.2]) lines(g, '#8a929e', 0.6, [[x, y - 4, x, y + 2.8]]);
  R(g, 19, y - 1.8, 16, 3.6, 1, METAL, 1);
  for (const x of [21, 25, 29]) R(g, x, y - 3.4, 2.2, 6.8, 1, ['#58e1ff', '#2aa4c8', '#c9f6ff'], 0.9);
  R(g, 34, y - 3, 4.6, 6, 1.4, BONE, 1);
  dot(g, '#c9f6ff', 38.4, y, 1.4);
}
// Crescent: a curved steel blade held by its wrapped middle, its edges bright.
function crescent(g, y) {
  shaded(g, () => {
    g.beginPath();
    g.moveTo(12, y - 9.5);
    g.quadraticCurveTo(26, y, 12, y + 9.5);
    g.quadraticCurveTo(18.6, y, 12, y - 9.5);
    g.closePath();
  }, STEEL, [12, y - 9.5, 19.5, y + 9.5]);
  lines(g, '#ffffff', 0.7, [[14, y - 7, 18, y - 2.6]]);
  R(g, 4, y - 1.6, 12.6, 3.2, 1.4, ['#6d4524', '#4a2e16', '#9a6a40'], 1);
  lines(g, 'rgba(255,230,180,.4)', 0.5, [[6, y - 1.4, 7.4, y + 1.4], [8.6, y - 1.4, 10, y + 1.4], [11.2, y - 1.4, 12.6, y + 1.4]]);
  dot(g, GOLD, 4.6, y, 1.2);
}

const ART = { [RIFLE]: rifle, [CARBINE]: carbine, [BATTLE]: battle, [SHOTGUN]: shotgun, [SAWNOFF]: sawnoff, [PUMP]: pump, [ROCKET]: rocket, [MINIGUN]: minigun, [DRUM]: drum, [BELT]: belt, [FLAME]: flame, [LASER]: laser, [CRESCENT]: crescent };
// True if it drew this gun (the pistol, the rifle the Sniper keeps, the arc gun and the shuriken are heroes.js's).
export function drawCrateGun(g, gun, y, turn) {
  const art = ART[gun];
  if (!art) return false;
  art(g, y, turn);
  return true;
}
export const CRATE_GUNS = Object.keys(ART).map(Number);
