// Area 13's handlers' room (Dec 8, Adrian: the waiting room "doesn't fit the vibe", make it belong to the Kennel Block; "go crazy").
// The room left of the kennel stores (clockmap.js `STATION` 'wait', -2200 to -1300): where the kennel men sleep, eat and break the dogs.
// The cell's vault carried on (kennel.js `vaultWall`, its piers here), bare bulbs in cages on cords, an iron stove, a bite dummy on a
// chain, a chewed bite post, a stone trough under a tap, their duty slate, Parcademy's banner on a pier; straw bales for cover.
// Every shape, colour and place mine, unseen. Painters only: station.js bakes them into the room ('wait') and its floors ('bench').
// Offsets from the cell (clockmap.js CELL: its x is O, its floor this room's), y the world's.
import { CELL } from './clockmap.js';
import { ROOM_BACK } from './depth.js';
import { seeded, vgrad, hgrad } from './paint.js';
import { TAU, INKD, ell, poly, seg, box, panel, rivet, contact } from './clockwh.js';
import { vaultWall } from './kennel.js';

const F = CELL.y;
const X = (d) => CELL.x + d;
// Things against the wall stand on the floor's back edge.
const WB = F + ROOM_BACK;
// The vault's springing (kennel.js `SPRING`) and the run of pipe along it.
const SPRING = F - 166;
const PIPE_Y = SPRING - 30;

// The arcade's piers: four bays of their own widths (cots, the dummy, the bunk and stove, the cards and trough).
const PIERS = [-2214, -2010, -1790, -1548, -1290];
const DUMMY = { x: -1880, len: 63 };
const POST = -1834;
const TROUGH = -1490;
// The stove's firebox door (station.js lights its fire live).
export const STOVE = { x: X(-1606), y: WB - 22 };
// The bulbs (bulb y off the floor): two cold over the cots and the bunk, a warm one low over the card table.
export const BULBS = [
  { x: -2112, y: -150, cold: true },
  { x: -1669, y: -190, cold: true },
  { x: -1430, y: -128, cold: false },
];

// ---------- The wall and what's against it (the room's bake) ----------
export function handlersWall(g, r, rock) {
  vaultWall(g, r, rock, { piers: PIERS, hooks: [[DUMMY.x, DUMMY.len]] });
  upper(g, r);
  pipeRun(g);
  shelf(g);
  boots(g, X(-2044));
  // Under the iron tie (it crossed the slate's top at F - 150).
  slate(g, X(-1712), F - 126);
  dummy(g, X(DUMMY.x) + 3, SPRING - 60 + DUMMY.len + 9);
  post(g, X(POST));
  stove(g);
  trough(g);
}

// Over the arches (a plain brick field till Dec 8's /rate): seep down from the roof with a pale salt bloom, a vent grate breathing in
// from the kennels, the bulbs' cable run along the roof on cleats.
export const CABLE_Y = F - 300;
function upper(g, r) {
  const rr = seeded(271);
  for (const dx of [-2150, -1905, -1708, -1452, -1352]) {
    const sx = X(dx) + (rr() - 0.5) * 20;
    const sw = 8 + rr() * 12;
    const len = 60 + rr() * 70;
    const y0 = r.y - r.h + 20;
    g.fillStyle = vgrad(g, y0, y0 + len, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    g.beginPath();
    g.moveTo(sx - sw / 2, y0);
    g.quadraticCurveTo(sx - sw * 0.2, y0 + len * 0.6, sx + (rr() - 0.5) * 5, y0 + len);
    g.quadraticCurveTo(sx + sw * 0.25, y0 + len * 0.6, sx + sw / 2, y0);
    g.fill();
    seg(g, 'rgba(190,200,205,.08)', 1, [[sx, y0 + 4], [sx + 1, y0 + len * 0.7]]);
    ell(g, 'rgba(214,208,192,.06)', sx + 4, y0 + len * 0.8, 16 + rr() * 10, 7 + rr() * 5);
  }
  // The vent grate over the pier by the stove: iron louvres on the dark.
  const vx = X(-1548);
  const vy = F - 286;
  box(g, INKD, vx - 12, vy - 8, 24, 16, 2);
  box(g, '#0c0a08', vx - 10.5, vy - 6.5, 21, 13, 1.5);
  for (let k = 0; k < 4; k++) seg(g, '#45413c', 1.4, [[vx - 10, vy - 4.5 + k * 3.2], [vx + 10, vy - 4.5 + k * 3.2]]);
  for (const dx of [-9, 9]) rivet(g, vx + dx, vy - 6, 0.9);
  g.fillStyle = vgrad(g, vy + 8, vy + 40, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(vx - 10, vy + 8, 20, 32);
  // The cable: a sagging run between iron cleats, the bulbs' cords dropping from it.
  const cleats = [-2196, -2122, -2018, -1940, -1830, -1742, -1669, -1590, -1500, -1430, -1360, -1304].map(X);
  for (let i = 0; i < cleats.length - 1; i++) {
    const a = cleats[i];
    const b = cleats[i + 1];
    g.strokeStyle = INKD;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(a, CABLE_Y);
    g.quadraticCurveTo((a + b) / 2, CABLE_Y + 3 + (b - a) * 0.02, b, CABLE_Y);
    g.stroke();
    g.strokeStyle = '#3e3a36';
    g.lineWidth = 0.9;
    g.stroke();
  }
  for (const c of cleats) panel(g, c - 2.5, CABLE_Y - 3, 5, 5, '#3a3632', 1);
}

// The water: down the trough's pipe from the run along the springing, which goes on through the wall into the stores.
function pipeRun(g) {
  const x = X(TROUGH) + 14;
  const run = [[x, WB - 34], [x, PIPE_Y], [X(-1290), PIPE_Y]];
  g.lineJoin = 'round';
  seg(g, INKD, 5.4, run);
  seg(g, '#5e564c', 3.2, run);
  seg(g, 'rgba(255,236,206,.16)', 0.8, [[x - 1, WB - 36], [x - 1, PIPE_Y + 1], [X(-1292), PIPE_Y - 1.2]]);
  for (const bx of [X(-1430), X(-1352)]) {
    panel(g, bx - 3, PIPE_Y - 4, 6, 8, '#3a3632', 1);
    rivet(g, bx, PIPE_Y - 5, 1);
  }
  panel(g, x - 4, F - 120, 8, 6, '#3a3632', 1);
  // Rust run down the rock from the joint.
  g.fillStyle = vgrad(g, PIPE_Y + 3, PIPE_Y + 70, [[0, 'rgba(110,52,24,.35)'], [1, 'rgba(110,52,24,0)']]);
  g.fillRect(x + 3, PIPE_Y + 3, 4, 67);
}

// A plank shelf on two iron brackets in the cots' bay: a lantern (cold), a mug, a folded blanket, a tin of tobacco, a whetstone.
function shelf(g) {
  const x0 = X(-2176);
  const x1 = X(-2058);
  const y = F - 112;
  for (const bx of [x0 + 14, x1 - 14]) {
    seg(g, INKD, 3, [[bx, y + 3], [bx, y + 16], [bx - 10, y + 3]]);
    seg(g, '#4a4642', 1.6, [[bx, y + 3], [bx, y + 16], [bx - 10, y + 3]]);
    rivet(g, bx, y + 14, 1.2);
  }
  ell(g, 'rgba(0,0,0,.35)', (x0 + x1) / 2 + 4, y + 8, (x1 - x0) / 2, 4);
  panel(g, x0, y, x1 - x0, 5, '#5a3e26', 1.5, 0.8);
  // The lantern: a hurricane lamp, out, its glass sooted.
  const lx = x0 + 18;
  seg(g, INKD, 1.4, [[lx - 5, y - 20], [lx, y - 25], [lx + 5, y - 20]]);
  panel(g, lx - 5, y - 20, 10, 3, '#3a3a3a', 1);
  ell(g, INKD, lx, y - 11, 5.4, 7);
  ell(g, '#4a4a46', lx, y - 11, 4.4, 6);
  ell(g, 'rgba(20,16,12,.6)', lx, y - 15, 4, 2.6);
  panel(g, lx - 6, y - 4, 12, 4, '#3a3a3a', 1);
  // The mug, a blanket folded square, a flat tin, a whetstone.
  const mx = x0 + 38;
  box(g, INKD, mx - 4, y - 10, 8, 10, 2);
  box(g, '#d8d2c0', mx - 3.2, y - 9.2, 6.4, 8.4, 1.5);
  g.strokeStyle = INKD;
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(mx + 4.5, y - 5, 2.4, -1.2, 1.2);
  g.stroke();
  seg(g, '#3a5a7a', 1, [[mx - 3, y - 7], [mx + 3, y - 7]]);
  for (let k = 0; k < 3; k++) {
    box(g, INKD, x0 + 54, y - 5 - k * 5, 30, 5.6, 1.5);
    box(g, ['#5a5e58', '#646860', '#555952'][k], x0 + 54.8, y - 4.4 - k * 5, 28.4, 4.2, 1.5);
  }
  seg(g, 'rgba(255,240,215,.16)', 1, [[x0 + 56, y - 14], [x0 + 82, y - 14]]);
  panel(g, x0 + 89, y - 4, 12, 4, '#7a2a1c', 1);
  panel(g, x0 + 104, y - 3, 9, 3, '#6a6660', 1);
}

// His boots by the cots' end, one fallen over.
function boots(g, x) {
  contact(g, x + 4, WB + 1, 26, 0.6);
  poly(g, INKD, [[x - 7, WB - 26], [x, WB - 26], [x + 1, WB - 6], [x + 6, WB - 4], [x + 6, WB + 0.5], [x - 8, WB + 0.5]]);
  poly(g, '#1e1a16', [[x - 6, WB - 25], [x - 1, WB - 25], [x, WB - 5.4], [x + 5, WB - 3.4], [x + 5, WB - 0.4], [x - 7, WB - 0.4]]);
  seg(g, 'rgba(255,240,215,.16)', 1, [[x - 5, WB - 24], [x - 5.6, WB - 4]]);
  poly(g, INKD, [[x + 3, WB - 1], [x + 21, WB - 5], [x + 23, WB + 0.5], [x + 4, WB + 1.5]]);
  poly(g, '#26211c', [[x + 4, WB - 1.4], [x + 20.4, WB - 4.2], [x + 22, WB - 0.2], [x + 4.6, WB + 0.6]]);
  ell(g, '#3a2e22', x + 22, WB - 2, 2, 2.6);
}

// Their duty slate: a slate in a pine frame, the dogs' names chalked down it (scribbles), the feeds and the bites in tallies, one name
// struck through; chalk on a string, a whistle on a nail by it.
function slate(g, cx, cy) {
  panel(g, cx - 25, cy - 17, 50, 34, '#6a4a2c', 1.5, 0.8);
  box(g, '#262a2a', cx - 22, cy - 14, 44, 28, 1);
  g.fillStyle = vgrad(g, cy - 14, cy + 14, [[0, 'rgba(200,210,210,.08)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(cx - 22, cy - 14, 44, 28);
  const r = seeded(613);
  const chalk = 'rgba(226,224,214,.72)';
  seg(g, 'rgba(226,224,214,.4)', 0.7, [[cx - 6, cy - 12], [cx - 6, cy + 12]]);
  for (let k = 0; k < 5; k++) {
    const y = cy - 10 + k * 5;
    const pts = [];
    for (let i = 0; i <= 5; i++) pts.push([cx - 19 + i * 2.2, y + (r() - 0.5) * 1.6]);
    seg(g, chalk, 0.8, pts);
    const n = 1 + Math.floor(r() * 6);
    for (let i = 0; i < n; i++) seg(g, chalk, 0.7, [[cx - 3 + i * 2.4 + (i === 4 ? -9 : 0), y - 1.6], [cx - 3 + i * 2.4 + (i === 4 ? 0 : 0), y + 1.6]]);
    if (k === 3) seg(g, 'rgba(226,224,214,.85)', 0.9, [[cx - 20, y + 0.4], [cx - 7, y - 0.6]]);
    if (k === 1) ell(g, 'rgba(190,60,50,.7)', cx + 17, y, 1.4, 1.4);
  }
  seg(g, '#c9c2a8', 0.6, [[cx + 24, cy - 12], [cx + 27, cy + 2], [cx + 26, cy + 10]]);
  panel(g, cx + 24, cy + 9, 5, 3, '#e8e4d6', 1);
  // The whistle on its nail.
  const wx = cx + 36;
  rivet(g, wx, cy - 10, 1.2);
  seg(g, '#3a2a1c', 0.8, [[wx, cy - 10], [wx - 2, cy - 2], [wx + 1, cy + 4]]);
  panel(g, wx - 2, cy + 3, 9, 4, '#a8a69e', 1);
  ell(g, INKD, wx + 7, cy + 5, 2.2, 2.2);
  ell(g, '#8a8880', wx + 7, cy + 5, 1.4, 1.4);
}

// The bite dummy: a sack man stuffed with straw, hung by the neck from the chain at the height a dog leaps to, in an old dark suit jacket
// (one of the Boss's men's, his crown pin still on it), torn open by teeth, straw out of the rips, one sleeve wrapped thick for the bite.
function dummy(g, x, y) {
  g.save();
  g.translate(x, y);
  g.rotate(0.05);
  ell(g, 'rgba(0,0,0,.32)', 9, 26, 18, 26);
  // The rope from the hook.
  seg(g, INKD, 3, [[0, -10], [0, 1]]);
  seg(g, '#8a7448', 1.6, [[0, -10], [0, 1]]);
  // Under the jacket: the sack body, ragged at its foot, straw out of it.
  const legs = [[-9, 26], [9, 26], [8, 38], [5, 36], [3, 41], [-1, 37], [-4, 42], [-7, 37], [-9, 39]];
  poly(g, INKD, legs.map(([a, b]) => [a * 1.1, b + (b > 30 ? 1 : 0)]));
  poly(g, '#8a7448', legs);
  const r = seeded(77);
  for (let i = 0; i < 9; i++) {
    const sx = -7 + r() * 14;
    seg(g, r() < 0.5 ? '#c9a95a' : '#a8884a', 1, [[sx, 38 + r() * 2], [sx + (r() - 0.5) * 6, 43 + r() * 6]]);
  }
  // The arms: the left a thick bite sleeve, burlap wrapped and bound; the right torn off at the elbow.
  const arm = (pts, w, c) => {
    seg(g, INKD, w + 2.4, pts);
    seg(g, c, w, pts);
  };
  arm([[-10, 5], [-15, 18], [-15, 30]], 8, '#9a8452');
  for (const yy of [17, 23, 28]) seg(g, '#4a3420', 1.3, [[-19, yy], [-11, yy + 1]]);
  for (const [a, b] of [[-17, 20], [-13, 26]]) seg(g, 'rgba(20,12,6,.7)', 1, [[a, b], [a + 2, b + 2.4]]);
  arm([[10, 5], [14, 15]], 6, '#26262c');
  for (let i = 0; i < 5; i++) seg(g, '#c9a95a', 1, [[13 + i * 0.8, 15], [12 + i * 1.6, 19 + r() * 3]]);
  // The jacket, open down the front, torn at the hem.
  const coat = [[-6, 1], [6, 1], [11, 5], [10, 27], [7, 26], [5, 29], [2, 26], [-1, 29], [-4, 26], [-10, 28], [-11, 5]];
  poly(g, INKD, coat.map(([a, b]) => [a * 1.08, b + (b > 20 ? 0.8 : -0.6)]));
  poly(g, '#2a2a30', coat);
  poly(g, '#8a7448', [[-2, 3], [2, 3], [3, 24], [-1, 26], [-3, 24]]);
  seg(g, 'rgba(255,236,200,.1)', 2, [[-9, 6], [-8.6, 24]]);
  // The lapel, his crown pin, the tooth rips.
  poly(g, '#1e1e24', [[-6, 1], [-2, 3], [-4, 11]]);
  ell(g, '#c9a24a', -6, 8, 1.3, 1.3);
  for (const [a, b, l] of [[5, 10, 6], [-8, 16, 5], [7, 19, 4], [-5, 22, 5]]) {
    seg(g, '#8a7448', 2, [[a, b], [a + 1, b + l]]);
    seg(g, '#c9a95a', 0.8, [[a + 0.4, b + 1], [a + 1.6, b + l + 2]]);
  }
  // The head: a sack, tied at the neck, no face.
  ell(g, INKD, 0, -6, 7.6, 8.4);
  ell(g, '#9a8452', 0, -6, 6.4, 7.2);
  ell(g, 'rgba(255,236,200,.12)', -2.4, -9, 2.6, 3);
  ell(g, 'rgba(0,0,0,.22)', 3, -3, 3, 4);
  seg(g, '#4a3420', 2, [[-4, 1], [4, 1]]);
  seg(g, '#c9a95a', 1, [[3, -13], [5, -16]]);
  g.restore();
}

// The bite post: a squared timber driven into the floor, burlap bound round it at a dog's jump, chewed through; claw marks under it, an
// iron ring at its foot with a chain.
function post(g, x) {
  const top = F - 74;
  contact(g, x, WB + 1, 26, 0.7);
  panel(g, x - 5, top, 10, WB - top, '#4e3622', 1.5, 0.7);
  seg(g, 'rgba(255,230,190,.14)', 1.2, [[x - 3.4, top + 2], [x - 3.4, WB - 2]]);
  seg(g, 'rgba(0,0,0,.35)', 2, [[x + 3.6, top + 2], [x + 3.6, WB - 2]]);
  poly(g, INKD, [[x - 6, top + 1], [x + 6, top + 1], [x + 5, top - 3], [x - 5, top - 3]]);
  poly(g, '#6a4a2e', [[x - 5, top], [x + 5, top], [x + 4, top - 2.2], [x - 4, top - 2.2]]);
  const r = seeded(331);
  // Claw marks: paired scores down the wood.
  for (let k = 0; k < 4; k++) {
    const y = F - 40 + k * 6 + r() * 3;
    for (let i = 0; i < 3; i++) seg(g, 'rgba(225,190,140,.35)', 0.7, [[x - 3 + i * 2, y], [x - 2 + i * 2 + r(), y + 6]]);
  }
  // The burlap wrap, bound with rope, torn ragged at its edges.
  const w0 = F - 66;
  const w1 = F - 44;
  const wrap = [[x - 8, w0]];
  for (let i = 0; i <= 6; i++) wrap.push([x - 8 + i * (16 / 6), w0 - (i % 2 ? 1.6 : 0)]);
  for (let i = 0; i <= 6; i++) wrap.push([x + 8 - i * (16 / 6), w1 + (i % 2 ? 2.2 : 0.4) + r()]);
  poly(g, INKD, wrap.map(([a, b]) => [a + (a > x ? 1 : -1), b]));
  poly(g, '#9a8452', wrap);
  g.fillStyle = hgrad(g, x - 8, x + 8, [[0, 'rgba(255,236,200,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x - 8, w0 - 2, 16, w1 - w0 + 5);
  for (const y of [w0 + 5, w1 - 5]) seg(g, '#4a3420', 1.6, [[x - 8, y], [x + 8, y + 1.2]]);
  for (const [a, b] of [[-4, w0 + 9], [3, w0 + 12], [-1, w0 + 15]]) poly(g, '#2a1e12', [[x + a, b], [x + a + 3, b - 1], [x + a + 2, b + 3]]);
  for (let i = 0; i < 6; i++) seg(g, '#c9a95a', 0.9, [[x - 6 + r() * 12, w1 + 1], [x - 7 + r() * 14, w1 + 4 + r() * 4]]);
  // The ring and its chain along the floor's back.
  g.strokeStyle = INKD;
  g.lineWidth = 2.8;
  g.beginPath();
  g.ellipse(x + 7, WB - 6, 3.4, 4, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = '#6e665c';
  g.lineWidth = 1.2;
  g.stroke();
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = INKD;
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(x + 12 + k * 5, WB - 2.4 + k * 0.4, 3, k % 2 ? 0.8 : 1.8, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#6e665c';
    g.lineWidth = 1;
    g.stroke();
  }
}

// The stove: a pot-bellied iron stove on three legs, its door open on the coals (lit live), a blackened kettle on its plate, a scuttle of
// coal by it; its flue up the bay into the rock, soot round the collar.
function stove(g) {
  const x = STOVE.x;
  const b = WB;
  // The flue: straight up the bay into the rock under the arch (Dec 8: an elbow crossed the iron tie), soot spread up the ring over it.
  const top = F - 210;
  g.fillStyle = vgrad(g, top - 50, top + 30, [[0, 'rgba(10,8,6,0)'], [0.6, 'rgba(10,8,6,.5)'], [1, 'rgba(10,8,6,.2)']]);
  g.beginPath();
  g.ellipse(x, top - 12, 20, 40, 0, 0, TAU);
  g.fill();
  seg(g, INKD, 7.4, [[x, b - 46], [x, top]]);
  seg(g, '#2e2c2a', 5.2, [[x, b - 46], [x, top]]);
  seg(g, 'rgba(255,236,206,.14)', 1, [[x - 1.6, b - 48], [x - 1.6, top + 6]]);
  for (const y of [F - 84, F - 128, F - 172]) panel(g, x - 4.4, y, 8.8, 3, '#3a3836', 1);
  panel(g, x - 6, top - 2, 12, 6, '#2a2826', 1.5);
  ell(g, 'rgba(0,0,0,.5)', x, top - 3, 6, 1.6);
  // Its glow on the rock and the floor's back behind it (soft, painted: the light map does the rest).
  g.fillStyle = 'rgba(255,140,60,.07)';
  g.beginPath();
  g.ellipse(x, b - 18, 40, 26, 0, 0, TAU);
  g.fill();
  contact(g, x, b + 1, 40, 0.8);
  // Three splayed legs, the base plate.
  for (const [dx, sx] of [[-10, -14], [0, 0], [10, 14]]) seg(g, INKD, 3, [[x + dx, b - 6], [x + sx, b]]);
  panel(g, x - 14, b - 9, 28, 4, '#2a2826', 1);
  // The belly.
  const belly = [[-9, -9], [-14, -16], [-15.5, -24], [-14, -33], [-10, -38], [10, -38], [14, -33], [15.5, -24], [14, -16], [9, -9]];
  poly(g, INKD, belly.map(([a, c]) => [x + a * 1.1, b + c + (c > -20 ? 0.6 : -0.6)]));
  poly(g, '#2e2c2a', belly.map(([a, c]) => [x + a, b + c]));
  g.save();
  g.beginPath();
  belly.forEach(([a, c], i) => (i ? g.lineTo(x + a, b + c) : g.moveTo(x + a, b + c)));
  g.closePath();
  g.clip();
  g.fillStyle = hgrad(g, x - 15, x + 15, [[0, 'rgba(255,236,206,.16)'], [0.35, 'rgba(255,236,206,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x - 16, b - 40, 32, 32);
  g.restore();
  for (const y of [b - 31, b - 13]) seg(g, '#1a1816', 1.6, [[x - 13, y], [x + 13, y]]);
  // The open door: the firebox's mouth on the coals, the leaf swung back on its hinge.
  const dy = STOVE.y;
  box(g, INKD, x - 6.5, dy - 6, 13, 11, 2);
  box(g, '#3a0e04', x - 5.4, dy - 5, 10.8, 9, 1.5);
  g.fillStyle = vgrad(g, dy - 5, dy + 4, [[0, '#7a2a0c'], [0.6, '#d8602a'], [1, '#ffb060']]);
  g.fillRect(x - 5, dy - 1, 10, 5);
  for (const [a, c] of [[-3, 2], [1, 1], [3.5, 2.6]]) ell(g, '#ffd890', x + a, dy + c, 1.2, 0.8);
  poly(g, INKD, [[x - 7, dy - 6], [x - 14, dy - 4.5], [x - 14, dy + 3.5], [x - 7, dy + 5]]);
  poly(g, '#3a3836', [[x - 7.6, dy - 5], [x - 13, dy - 3.8], [x - 13, dy + 2.8], [x - 7.6, dy + 4]]);
  // The plate, the kettle on it.
  panel(g, x - 12, b - 42, 24, 5, '#3a3836', 1.5, 0.7);
  const kx = x + 2;
  const ky = b - 42;
  ell(g, INKD, kx, ky - 6, 8.4, 6.6);
  ell(g, '#2a2624', kx, ky - 6, 7.2, 5.6);
  ell(g, 'rgba(255,236,206,.18)', kx - 3, ky - 8.6, 2.6, 1.6);
  seg(g, INKD, 2.4, [[kx + 6, ky - 6], [kx + 12, ky - 11]]);
  seg(g, '#2a2624', 1.2, [[kx + 6, ky - 6], [kx + 12, ky - 11]]);
  g.strokeStyle = INKD;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(kx, ky - 10, 6, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
  // The scuttle and its coal; coal and ash spilt on the flags.
  const sx = x + 26;
  contact(g, sx, b + 1, 22, 0.6);
  poly(g, INKD, [[sx - 9, b - 15], [sx + 6, b - 19], [sx + 9, b + 0.5], [sx - 8, b + 0.5]]);
  poly(g, '#3a3c3e', [[sx - 8, b - 14], [sx + 5.4, b - 18], [sx + 8, b - 0.4], [sx - 7, b - 0.4]]);
  for (const [a, c, rr] of [[-4, -16, 2.6], [0, -18, 2.8], [3.4, -19, 2.2], [-1.6, -20.4, 2]]) ell(g, '#141210', sx + a, b + c, rr, rr * 0.8);
  seg(g, 'rgba(255,240,215,.2)', 1, [[sx - 7, b - 13], [sx + 5, b - 16.6]]);
  for (const [a, rr] of [[-20, 1.6], [-17, 1.2], [16, 1.4], [40, 1.8]]) ell(g, '#141210', x + a, b - 1, rr, rr * 0.7);
  ell(g, 'rgba(120,116,110,.3)', x - 6, b - 0.4, 10, 1.6);
}

// The stone trough under its tap: a dressed stone box, the water dark with the bulb's light on it, the tap dripping into it.
function trough(g) {
  const x = X(TROUGH);
  const b = WB;
  const w = 48;
  contact(g, x, b + 1, w + 8, 0.8);
  // The tap off the pipe.
  const tx = x + 14;
  panel(g, tx - 3, b - 38, 6, 6, '#8a6a32', 1);
  seg(g, INKD, 3, [[tx, b - 33], [tx - 4, b - 29], [tx - 4, b - 25]]);
  seg(g, '#b08a48', 1.6, [[tx, b - 33], [tx - 4, b - 29], [tx - 4, b - 25]]);
  panel(g, tx - 1, b - 42, 8, 3, '#b08a48', 1);
  seg(g, 'rgba(200,220,230,.5)', 0.8, [[tx - 4, b - 23], [tx - 4, b - 19]]);
  // The stone: its front lit on top, chipped at a corner; its rim.
  box(g, INKD, x - w / 2 - 1, b - 18, w + 2, 19, 3);
  box(g, '#7a7466', x - w / 2, b - 17, w, 17, 2.5);
  g.fillStyle = vgrad(g, b - 17, b, [[0, 'rgba(255,240,220,.12)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x - w / 2, b - 17, w, 17);
  seg(g, 'rgba(0,0,0,.35)', 1, [[x - 6, b - 16], [x - 7, b - 1]]);
  seg(g, 'rgba(0,0,0,.25)', 1, [[x + 12, b - 16], [x + 13, b - 1]]);
  poly(g, '#3e3a34', [[x + w / 2, b - 17], [x + w / 2 - 5, b - 17], [x + w / 2, b - 11]]);
  // Slime green low down where it's always wet.
  g.fillStyle = vgrad(g, b - 8, b, [[0, 'rgba(60,80,40,0)'], [1, 'rgba(60,80,40,.4)']]);
  g.fillRect(x - w / 2, b - 8, w, 8);
  panel(g, x - w / 2 - 2, b - 20, w + 4, 4, '#8e887a', 1.5, 0.8);
  ell(g, '#1a2226', x, b - 18.6, w / 2 - 4, 1.4);
  seg(g, 'rgba(220,235,245,.35)', 0.8, [[x - 12, b - 18.8], [x + 4, b - 18.8]]);
  g.strokeStyle = 'rgba(220,235,245,.3)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.ellipse(tx - 4, b - 18.6, 4, 0.8, 0, 0, TAU);
  g.stroke();
  // Wet flags in front of it.
  ell(g, 'rgba(150,170,175,.14)', x + 4, b + 3, 30, 3);
}

// ---------- Hung from the vault: a bare bulb on its cord in a wire cage (`by` the bulb), cold or warm ----------
// The cord drops from the cable run (`CABLE_Y`), not the roof, with a junction box where it leaves it.
export function cordBulb(g, x, t, by, cold) {
  const y0 = Math.max(t, CABLE_Y);
  seg(g, INKD, 2.4, [[x, y0], [x, by - 11]]);
  seg(g, '#3e3a36', 1, [[x, y0], [x, by - 11]]);
  panel(g, x - 4, y0 - 3, 8, 7, '#34302c', 1.5);
  panel(g, x - 3.6, by - 13, 7.2, 5, '#4a4744', 1);
  ell(g, cold ? '#e4ecf6' : '#ffe6a8', x, by - 2.4, 4, 5.4);
  for (const dx of [-4.6, 0, 4.6]) seg(g, INKD, 1.1, [[x + dx * 0.7, by - 9], [x + dx, by - 2], [x + dx * 0.6, by + 4]]);
  seg(g, INKD, 1.1, [[x - 5, by - 2.5], [x + 5, by - 2.5]]);
  ell(g, INKD, x, by + 4.6, 2.6, 1.2);
}

// ---------- Floors: the straw bales they stack for cover (the 'bench' floor, 40 up; rounds stop in it) ----------
const STRAW = ['#b89a52', '#a8884a', '#c4a65e'];
export function bales(g, x0, x1, y, base) {
  contact(g, (x0 + x1) / 2, base, x1 - x0 + 14, 0.8);
  const rows = 2;
  const bh = (base - y) / rows;
  const r = seeded(919);
  for (let k = 0; k < rows; k++) {
    const yy = base - (k + 1) * bh;
    // Two bales a course, the top course set over the joint, ends a little proud.
    const cuts = k ? [x0 - 2, x0 + 30, x1 + 2] : [x0 - 4, x0 + 44, x1 + 4];
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i];
      const b = cuts[i + 1];
      const shape = [[a + 1, yy + 1], [b - 1, yy], [b + 1, yy + bh * 0.5], [b - 0.5, yy + bh], [a, yy + bh + 0.5], [a - 1, yy + bh * 0.5]];
      poly(g, INKD, shape.map(([p, q]) => [p + (p > (a + b) / 2 ? 1 : -1), q + (q > yy + bh / 2 ? 1 : -1)]));
      poly(g, STRAW[(k + i) % 3], shape);
      g.save();
      g.beginPath();
      shape.forEach(([p, q], j) => (j ? g.lineTo(p, q) : g.moveTo(p, q)));
      g.closePath();
      g.clip();
      g.fillStyle = vgrad(g, yy, yy + bh, [[0, 'rgba(255,240,200,.2)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
      g.fillRect(a - 2, yy - 1, b - a + 4, bh + 2);
      // The straw: short strokes along the bale, the cut ends' stubble.
      for (let s = 0; s < (b - a) * 0.6; s++) {
        const sx = a + r() * (b - a);
        const sy = yy + 2 + r() * (bh - 4);
        seg(g, r() < 0.5 ? 'rgba(90,64,24,.35)' : 'rgba(255,236,180,.28)', 0.7, [[sx, sy], [sx + 3 + r() * 4, sy + (r() - 0.5) * 1.4]]);
      }
      g.restore();
      // The twine, two bands round it.
      for (const u of [0.3, 0.7]) seg(g, '#5a4026', 1.2, [[a + (b - a) * u, yy + 0.5], [a + (b - a) * u + 1, yy + bh]]);
      for (let s = 0; s < 4; s++) seg(g, STRAW[s % 3], 0.8, [[b, yy + 3 + s * (bh / 4)], [b + 2 + r() * 2, yy + 3 + s * (bh / 4) + (r() - 0.5) * 2]]);
    }
  }
  // Loose straw on the top and kicked out round the foot.
  for (let i = 0; i < 10; i++) {
    const sx = x0 + r() * (x1 - x0);
    seg(g, STRAW[i % 3], 0.9, [[sx, y + 0.5], [sx + 3 + r() * 4, y - 1 - r() * 1.6]]);
  }
  for (let i = 0; i < 12; i++) {
    const sx = x0 - 14 + r() * (x1 - x0 + 28);
    seg(g, STRAW[i % 3], 0.9, [[sx, base + 1 + r() * 4], [sx + 3 + r() * 5, base + 1 + r() * 4]]);
  }
}
