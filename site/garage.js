// Area 13's room 6, the Garage (Dec 9, Adrian's drawing; rules garagerun.js, layout clockmap.js `BAY`): the room's pictures, drawn by
// station.js. Painted the station's way (the War Room's, Adrian, Dec 1): every wall, floor and thing painted lit, flat painted styling, no
// noise, the floors 2.5D at the rooms' depth; then one low light map multiplied over the room and everyone in it (a cool navy dark between
// the lamps, warm cones and pools under the high bay lamps), the bulbs, beams and the forklift's beacon added on top. Everything still is
// baked once (chunks of the room, local to the window, so it rides in with it) and stamped; what moves (the cables; the
// forklift, racks, junk, men, the end door and the reward room's chest and grate, garagelive.js) is drawn each frame.
// His: the stair, the block, the cables, the forklift, the garage feel, William's walls, the dock, the stacks, the end door, the reward
// room. Mine, unseen: every shape, colour and number; a lattice runway girder along the roof that carries each cable's trolley; the back
// wall's bays, clerestory, tool wall, bench, chest, tyres, drums, compressor, tarped car; Mech William in parts where the truck was;
// Parcademy's banner on the wall (their territory flies it).
import { folkBody } from './folk.js';
import { concreteFace } from './homeart.js';
import { canvas, glow, vgrad, hgrad, seeded } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { cone, lampBeam } from './hotel.js';
import { TAU, INKD, ell, poly, seg, panel, contact, bricks, column, pipe, drum, crate, sackPile, banner, box, rivet, wear } from './clockwh.js';
import { BAY, BAY_DOWN, CABLES, MOUTH, SILL, BED, WINDOW } from './clockmap.js';
import { drawLive, forkNow, smooth } from './garagelive.js';
import { newRope, ropePins, ropeStep, ROPE_SUB } from './hookart.js';
// mechbody.js loads late (Dec 9): a static import here reorders the module graph and rescue.js reads art.js's LAVA_Y before it's
// set. The back chunks that hold his parts re-bake once it's in (the Garage comes long after the page loads).
let paintMechPart = null;
import('./mechbody.js').then((m) => {
  paintMechPart = m.paintMechPart;
  for (const k of [...CACHE.keys()]) if (k.startsWith('gb')) CACHE.delete(k);
});

const BACK = ROOM_BACK;
const FRONT = ROOM_FRONT;
const CR = BAY.crown;
const W = BAY.w;
// Dec 9, latest: the room long, all inside; past the end door only the dark of the next space (`beyond`).
const OUT = W + BAY.beyond;
// Dec 12 (Adrian: more floor after the window before the stair): the room reaches back MOUTH past its origin to the window (clockmap.js).
const L0 = -MOUTH;
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------- Cache (local to the window: drawn at the room's x) ----------
const CACHE = new Map();
let Q = 1;
const sharp = (g) => (Q = Math.max(0.75, Math.min(1.5, Math.round((g.getTransform().a || 1) * 4) / 4)));
function baked(key, bx, paint, q = Q) {
  let e = CACHE.get(key);
  if (e?.q === q) return e;
  const c = canvas(Math.max(1, Math.ceil(bx[2] * q)), Math.max(1, Math.ceil(bx[3] * q)));
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(-bx[0], -bx[1]);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  paint(g);
  e = { c, box: bx, q };
  CACHE.set(key, e);
  return e;
}
const put = (g, e, x = 0, y = 0) => g.drawImage(e.c, e.box[0] + x, e.box[1] + y, e.box[2], e.box[3]);

// ---------- The room behind the train ----------
// The lamps (bulb x, y) under the girder, between the cables; the clerestory's windows; the back wall's bays; the columns.
// Dec 9, later: past the first lamp all moved 300 on with the room's stair (clockmap.js `BAY`).
// Dec 9: one over the flight at 690 (the stair was the room's dark hole; the lamps ran 300 then 1350).
// Dec 9, latest (the room made long): the run's stretch past 3,600 gets its own, each spacing its own; the back wall's roll-up doors are
// the hall's other garages.
// Dec 10: the room 1,000 shorter (clockmap.js `BAY.w`), so only what's still inside it (`inRoom`).
const inRoom = (x) => x < BAY.w - 90;
const LAMPS = [[-170, -486], [300, -470], [690, -512], [1350, -560], [1718, -548], [2078, -562], [2436, -552], [2798, -560], [3180, -548], [3470, -470], [3890, -548], [4300, -560], [4650, -544], [5090, -562], [5460, -550], [5910, -558], [6280, -546], [6700, -560], [7130, -552], [7520, -562], [7960, -548], [8380, -500]].filter(([x]) => inRoom(x));
const CLERE = [[1300, 1550], [2130, 2380], [2900, 3150], [3700, 3950], [4560, 4810], [5600, 5850], [6480, 6730], [7380, 7630]].filter(([, b]) => inRoom(b));
const BAYS = [[1780, 1980], [2680, 2890], [4010, 4220], [4900, 5110], [5990, 6200], [6880, 7090], [7760, 7970]].filter(([, b]) => inRoom(b));
const COLS = [-250, 180, 1020, 1630, 2310, 3040, 3530, 4430, 5320, 6400, 7290, 8190].filter(inRoom);
const GIRDER = { x0: 940, x1: BAY.w - 300, y0: CR - 16, y1: CR + 26 };
const BENCH = { x: 2020, w: 120 };
// Dec 9, the texture and light pass (mine): caged bulkheads on four columns (x, y), each its own height, the light at the play line
// that the high lamps can't give; two bricked-up arches (x0, x1, crown's top, sill), the second over the roll-up door.
const BULKHEADS = [[180, -236], [1020, -262], [2310, -244], [3040, -226], [4430, -250], [5320, -232], [6400, -258], [7290, -240], [8190, -246]].filter(([x]) => inRoom(x));
const ARCHES = [[1180, 1440, -300, -186], [2680, 2890, -332, -220], [5420, 5700, -318, -204], [8240, 8460, -300, -196]].filter(([, b]) => inRoom(b));
// Where a lamp hangs from: the girder's flange, or the roof past its ends.
const hangTop = (x) => (x > GIRDER.x0 && x < GIRDER.x1 ? GIRDER.y1 : CR - 60);

function wall(g) {
  // Painted concrete block to the girder, the dado dark and scuffed under a hand-cut top, the top going dark up into the roof.
  bricks(g, L0 - 40, CR - 60, W + 44 - L0, -CR + 60, 611, ['#2e2a26', '#5e574c', '#6a6256', '#625a4e', '#706858'], 36, 15);
  const r = seeded(613);
  const r0 = seeded(617);
  const dado = [[L0 - 40, 0]];
  for (let x = L0 - 40; x < 0; x += 40) dado.push([x, -132 + (r0() - 0.5) * 3]);
  for (let x = 0; x <= W + 4; x += 40) dado.push([x, -132 + (r() - 0.5) * 3]);
  dado.push([W + 4, 0]);
  poly(g, 'rgba(34,36,40,.86)', dado);
  for (let x = 6; x < W; x += 30 + r() * 50) ell(g, 'rgba(255,240,210,.05)', x, -40 - r() * 70, 6 + r() * 16, 1 + r() * 2);
  wear(g, 0, -130, W, 128, r, 120, ['rgba(0,0,0,.25)', 'rgba(200,180,150,.06)', 'rgba(90,60,30,.18)']);
  wear(g, L0, -130, -L0, 128, r0, 8, ['rgba(0,0,0,.25)', 'rgba(200,180,150,.06)', 'rgba(90,60,30,.18)']);
  seg(g, 'rgba(200,180,140,.18)', 1.2, dado.slice(1, -1));
  // Dec 9, the texture pass (mine): the wall in big shapes. Bricked-up arches from the building's first life in two bays; an old
  // limewash band over the dado, flaking; soot fanned up over every lamp; the dark where the wall meets the floor.
  for (const [a, b, top] of ARCHES) blindArch(g, a, b, top);
  limewash(g, r);
  for (const [x, y] of LAMPS) ell(g, 'rgba(10,8,6,.22)', x, y - 70, 46 + h2(x, 2) * 20, 90);
  for (const [x, y] of BULKHEADS) ell(g, 'rgba(10,8,6,.2)', x, y - 40, 22, 50);
  g.fillStyle = vgrad(g, -44, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(L0 - 40, -44, W + 44 - L0, 44);
  g.fillStyle = vgrad(g, CR - 60, -260, [[0, 'rgba(6,6,8,.82)'], [0.55, 'rgba(6,6,8,.35)'], [1, 'rgba(6,6,8,0)']]);
  g.fillRect(L0 - 40, CR - 60, W + 44 - L0, CR + 260 + 60 - CR);
  // Grime run down from the girder's line, uneven.
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    g.fillStyle = vgrad(g, CR + 40, CR + 160 + r() * 140, [[0, 'rgba(10,8,6,.3)'], [1, 'rgba(10,8,6,0)']]);
    g.fillRect(x, CR + 40, 4 + r() * 14, 280);
  }
  // Two bays poured in William's concrete (his walls, Adrian's call): the wall isn't one brick field end to end.
  for (const [p, q] of [[1630, 2310], [3040, 3530], [4430, 5320], [6400, 7290]]) {
    concreteFace(g, { x: p, y: 0 }, p, q, CR - 60, -132, 0.18);
    tieHoles(g, p, q, -430, -132, p);
    g.fillStyle = vgrad(g, CR - 60, -300, [[0, 'rgba(6,6,8,.8)'], [1, 'rgba(6,6,8,0)']]);
    g.fillRect(p, CR - 60, q - p, -300 - CR + 60);
  }
    // The clerestory: steel lights, the night in them, a pane or two out.
  for (const [a, b] of CLERE) {
    panel(g, a - 6, -495, b - a + 12, 96, '#2a2a2e', 2, 0.6);
    g.fillStyle = vgrad(g, -489, -405, [[0, '#121a2c'], [1, '#1c2640']]);
    g.fillRect(a, -489, b - a, 84);
    glow(g, '120,140,190', a + (b - a) * 0.65, -470, 60, 0.18, 30);
    for (let x = a; x <= b; x += (b - a) / 6) seg(g, '#1a1a1e', 2.4, [[x, -489], [x, -405]]);
    for (const y of [-461, -433]) seg(g, '#1a1a1e', 2.4, [[a, y], [b, y]]);
    for (let k = 0; k < 2; k++) {
      const px = a + ((b - a) / 6) * Math.floor(h2(a, k) * 6);
      poly(g, '#05070c', [[px + 3, -487 + k * 28], [px + 30, -487 + k * 28], [px + 18, -476 + k * 28], [px + 8, -463 + k * 28]]);
    }
    panel(g, a - 10, -405, b - a + 20, 7, '#4a4540', 2, 0.8);
  }
  // The pipes under the clerestory, a conduit lower down with its boxes; the shade the pipes throw on the wall under them.
  g.fillStyle = vgrad(g, -376, -344, [[0, 'rgba(0,0,0,.32)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(0, -376, W, 32);
  pipe(g, 0, W, -380, 5, '#5a5048');
  pipe(g, 0, W, -368, 3, '#6a5a44');
  seg(g, INKD, 3, [[0, -300], [W, -300]]);
  seg(g, '#55504a', 1.4, [[0, -300], [W, -300]]);
  for (let x = 120; x < W; x += 260 + h2(x) * 160) panel(g, x, -308, 14, 16, '#4c4842', 1, 0.7);
}

// Formwork tie holes on poured concrete (Dec 9, mine): rows of small dark plugs at the shutter boards' spacing, a lit lower lip on each,
// now and then a rust run down from one. They give a big face its scale.
function tieHoles(g, a, b, top, bot, seed) {
  const r = seeded(seed);
  for (let y = top + 26; y < bot - 14; y += 58) {
    for (let x = a + 30 + (r() - 0.5) * 6; x < b - 14; x += 64) {
      ell(g, 'rgba(14,12,10,.55)', x, y, 2, 2);
      seg(g, 'rgba(255,240,214,.16)', 0.8, [[x - 2, y + 2.2], [x + 2, y + 2.2]]);
      if (r() < 0.3) {
        g.fillStyle = vgrad(g, y + 2, y + 34, [[0, 'rgba(120,64,30,.26)'], [1, 'rgba(120,64,30,0)']]);
        g.fillRect(x - 1.2, y + 2, 2.4, 14 + r() * 22);
      }
    }
  }
}
// A high-bay lamp (Dec 9, mine; the light had no source): a drop rod from the girder, its conduit box, an enamel shade (dark green out,
// white in), the bulb under its rim. About 26 wide (a shade's size against the man).
function highBay(g, x, y) {
  const top = hangTop(x);
  seg(g, INKD, 3.2, [[x, top], [x, y - 14]]);
  seg(g, '#5a5650', 1.4, [[x, top], [x, y - 14]]);
  panel(g, x - 4, y - 20, 8, 7, '#3a3a36', 2);
  poly(g, INKD, [[x - 7, y - 15], [x + 7, y - 15], [x + 15, y + 1], [x - 15, y + 1]]);
  poly(g, '#2e3a32', [[x - 6, y - 14], [x + 6, y - 14], [x + 13.6, y], [x - 13.6, y]]);
  poly(g, 'rgba(255,240,210,.22)', [[x - 6, y - 14], [x - 2, y - 14], [x - 9, y], [x - 13.6, y]]);
  ell(g, '#e8e2d2', x, y + 0.4, 13.6, 2.2);
  ell(g, '#fff3d6', x, y + 2.4, 4.4, 3.2);
}
// A caged bulkhead on a column's face (Dec 9, mine): a cast back plate, the glass dome in its cage, a conduit down to it.
function bulkhead(g, x, y) {
  seg(g, INKD, 3, [[x + 4, -300], [x + 4, y - 12]]);
  seg(g, '#4a4640', 1.4, [[x + 4, -300], [x + 4, y - 12]]);
  panel(g, x - 9, y - 12, 18, 22, '#3a3631', 4);
  ell(g, INKD, x, y + 2, 9, 8);
  ell(g, '#f2deb0', x, y + 2, 7.6, 6.6);
  ell(g, '#fff6dc', x - 1.5, y, 3.4, 2.8);
  for (const dx of [-4, 0, 4]) seg(g, 'rgba(30,26,22,.85)', 1.2, [[x + dx, y - 5], [x + dx * 1.3, y + 9]]);
  seg(g, 'rgba(30,26,22,.85)', 1.2, [[x - 8, y + 2], [x + 8, y + 2]]);
}

// A bricked-up arch (Dec 9, mine): a ring of headers on edge with a keystone, the infill a shade darker and in a smaller course, a
// stone sill under it, soot along the ring's top.
function blindArch(g, a, b, top) {
  const cx = (a + b) / 2;
  const rx = (b - a) / 2;
  const spring = top + rx * 0.55;
  const sill = -186;
  const ring = (grow) => {
    g.beginPath();
    g.moveTo(a - grow, sill);
    g.lineTo(a - grow, spring);
    g.ellipse(cx, spring, rx + grow, rx * 0.55 + grow, 0, Math.PI, TAU);
    g.lineTo(b + grow, sill);
    g.closePath();
  };
  // The ring: headers on edge, lit on their top, the keystone.
  ring(12);
  g.fillStyle = '#4e463c';
  g.fill();
  g.save();
  ring(12);
  g.clip();
  for (let k = 0; k <= 28; k++) {
    const t = Math.PI + (k / 28) * Math.PI;
    const [ox, oy] = [cx + Math.cos(t) * (rx + 12), spring + Math.sin(t) * (rx * 0.55 + 12)];
    const [ix, iy] = [cx + Math.cos(t) * rx, spring + Math.sin(t) * rx * 0.55];
    seg(g, 'rgba(14,10,8,.7)', 1.2, [[ix, iy], [ox, oy]]);
  }
  g.restore();
  g.fillStyle = vgrad(g, top - 12, spring, [[0, 'rgba(255,226,180,.14)'], [1, 'rgba(0,0,0,0)']]);
  ring(12);
  g.fill();
  panel(g, cx - 9, top - 14, 18, 18, '#6a6052', 2, 0.8);
  // The infill: smaller, darker brick, a little sunk (shade along its top and left inside the ring).
  g.save();
  ring(0);
  g.clip();
  bricks(g, a, top, b - a, sill - top, 700 + a, ['#1c1814', '#3e3830', '#443c34', '#3a342c'], 22, 9);
  g.fillStyle = vgrad(g, top, top + 30, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, top, b - a, 30);
  g.fillStyle = hgrad(g, a, a + 16, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, top, 16, sill - top);
  g.restore();
  // The sill: dressed stone, its top seen, lit.
  panel(g, a - 16, sill, b - a + 32, 9, '#7a7060', 2, 0.9);
  box(g, 'rgba(255,240,210,.3)', a - 15, sill + 0.6, b - a + 30, 1.4);
  g.fillStyle = vgrad(g, sill + 9, sill + 24, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a - 16, sill + 9, b - a + 32, 15);
}
// The old limewash over the dado (Dec 9, mine): a pale band, its top ragged where it's flaked, bare brick in holes, a gold safety stripe
// at its foot. Only on brick (William's concrete bays are poured over it).
function limewash(g, r) {
  const top = [];
  for (let x = 0; x <= W + 4; x += 18) top.push([x, -176 + Math.sin(x * 0.013) * 6 + (r() - 0.5) * 7]);
  g.beginPath();
  g.moveTo(0, -132);
  top.forEach(([x, y]) => g.lineTo(x, y));
  g.lineTo(W + 4, -132);
  g.closePath();
  g.fillStyle = 'rgba(196,186,160,.3)';
  g.fill();
  g.fillStyle = 'rgba(30,26,22,.16)';
  g.fill();
  // Flaked holes: the brick back through it, each an angular chip (round ones read as spots) with a pale broken rim along its top.
  for (let i = 0; i < 38; i++) {
    const x = r() * W;
    const y = -142 - r() * 26;
    const w = 6 + r() * 22;
    const h = 3 + r() * 6;
    const pts = [[x - w, y + r() * h * 0.4], [x - w * 0.3, y - h], [x + w * (0.4 + r() * 0.4), y - h * (0.5 + r() * 0.5)], [x + w, y + h * 0.2], [x + w * 0.1, y + h]];
    poly(g, 'rgba(104,64,44,.36)', pts);
    seg(g, 'rgba(230,220,196,.24)', 0.8, pts.slice(0, 3));
  }
  // Grime run down it from the ragged top.
  for (let i = 0; i < 40; i++) {
    const x = r() * W;
    g.fillStyle = vgrad(g, -176, -132, [[0, 'rgba(20,16,12,.22)'], [1, 'rgba(20,16,12,0)']]);
    g.fillRect(x, -176, 2 + r() * 6, 30 + r() * 14);
  }
  box(g, 'rgba(176,140,58,.55)', 0, -136, W + 4, 3.4);
  box(g, 'rgba(10,8,6,.4)', 0, -132.6, W + 4, 1);
}

// A roll-up door on the back wall, shut: its slats, guides, bottom rubber, the bollards in front.
function backDoor(g, a, b) {
  const h = 176;
  panel(g, a - 14, -h - 22, b - a + 28, 22, '#3a3632', 2, 0.8);
  for (const x of [a - 12, b + 2]) panel(g, x, -h, 10, h, '#3c3a36', 1, 0.7);
  panel(g, a, -h, b - a, h, '#5a5e62', 1, 0.6);
  for (let y = -h + 10; y < -6; y += 10) {
    seg(g, 'rgba(10,10,12,.55)', 1.4, [[a + 1, y], [b - 1, y]]);
    seg(g, 'rgba(255,250,235,.12)', 1, [[a + 1, y + 1.6], [b - 1, y + 1.6]]);
  }
  g.fillStyle = hgrad(g, a, b, [[0, 'rgba(0,0,0,.25)'], [0.5, 'rgba(255,240,210,.04)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(a, -h, b - a, h);
  box(g, '#1a1a1a', a, -7, b - a, 7, 1);
  panel(g, (a + b) / 2 - 10, -30, 20, 6, '#7a7468', 1);
  wear(g, a, -h, b - a, h, seeded(a), 30);
  // Bollards: steel, worn ochre, a black band.
  for (const x of [a - 26, b + 26]) {
    panel(g, x - 6, -34 + BACK, 12, 34, '#9a7a30', 4, 0.8);
    box(g, '#1a1816', x - 6, -24 + BACK, 12, 6);
    ell(g, 'rgba(255,230,170,.3)', x - 1, -33 + BACK, 4, 1.4);
    contact(g, x, BACK, 18, 0.6);
  }
}

// The tool wall over the bench: a pegboard, the tools hung in their outlines; the bench, its vice and lamp; the chest on castors.
function toolWall(g) {
  const { x, w } = BENCH;
  panel(g, x - 4, -128, w + 8, 66, '#4a3a28', 2, 0.8);
  for (let yy = -122; yy < -66; yy += 6) for (let xx = x + 2; xx < x + w; xx += 6) ell(g, 'rgba(10,8,6,.6)', xx, yy, 0.8, 0.8);
  const tools = [[x + 12, 'wrench'], [x + 28, 'wrench'], [x + 44, 'hammer'], [x + 62, 'saw'], [x + 90, 'pliers'], [x + 104, 'wrench']];
  for (const [tx, k] of tools) {
    if (k === 'wrench') {
      seg(g, INKD, 4, [[tx, -116], [tx, -84]]);
      seg(g, '#9a9a96', 2, [[tx, -116], [tx, -84]]);
      ell(g, '#9a9a96', tx, -118, 3, 3);
      ell(g, '#4a3a28', tx, -119, 1.4, 1.6);
    } else if (k === 'hammer') {
      seg(g, INKD, 4, [[tx, -112], [tx, -82]]);
      seg(g, '#7a5232', 2.2, [[tx, -112], [tx, -82]]);
      panel(g, tx - 7, -118, 14, 6, '#6a6a66', 1);
    } else if (k === 'saw') {
      poly(g, INKD, [[tx - 2, -120], [tx + 16, -120], [tx + 14, -84], [tx - 2, -100]]);
      poly(g, '#b0b2b0', [[tx - 1, -119], [tx + 15, -119], [tx + 13, -86], [tx - 1, -101]]);
      panel(g, tx - 6, -122, 8, 12, '#6a3a1e', 2);
    } else {
      seg(g, INKD, 3.4, [[tx - 3, -114], [tx + 1, -90], [tx + 4, -114]]);
      seg(g, '#b02a20', 1.8, [[tx - 3, -114], [tx, -100]]);
      seg(g, '#b02a20', 1.8, [[tx + 4, -114], [tx + 1, -100]]);
    }
  }
  // The bench: thick top, a shelf under, a vice at its end, a lamp on a stalk, a box of parts.
  const top = -30 + BACK;
  contact(g, x + w / 2, BACK, w + 10, 0.6);
  for (const lx of [x + 4, x + w - 10]) panel(g, lx, top, 6, -top + BACK, '#3a2a1c', 1);
  panel(g, x + 4, -12 + BACK, w - 8, 4, '#4a3624', 1);
  panel(g, x - 2, top - 6, w + 4, 7, '#7a5534', 2, 1);
  panel(g, x + w - 18, top - 16, 16, 10, '#4a5a64', 2);
  panel(g, x + w - 22, top - 12, 6, 6, '#4a5a64', 1);
  seg(g, INKD, 3, [[x + 14, top - 6], [x + 20, top - 34], [x + 34, top - 40]]);
  seg(g, '#5a5650', 1.6, [[x + 14, top - 6], [x + 20, top - 34], [x + 34, top - 40]]);
  poly(g, INKD, [[x + 28, top - 46], [x + 44, top - 44], [x + 40, top - 34], [x + 30, top - 34]]);
  poly(g, '#3e4a40', [[x + 29, top - 45], [x + 43, top - 43], [x + 39, top - 35], [x + 31, top - 35]]);
  crate(g, x + 52, top - 13, 22, 12, 7, '#6a5838');
  for (let i = 0; i < 5; i++) ell(g, i % 2 ? '#9a8a6a' : '#7a7a76', x + 58 + i * 3, top - 14, 1.6, 1.2);
  // The chest: red enamel, its drawers, castors, a rag over it.
  const cx = x + w + 30;
  contact(g, cx + 16, BACK, 44, 0.6);
  panel(g, cx, -46 + BACK, 34, 42, '#8a2a20', 3);
  for (let k = 0; k < 5; k++) {
    seg(g, 'rgba(10,4,3,.6)', 1.2, [[cx + 2, -38 + BACK + k * 7.4], [cx + 32, -38 + BACK + k * 7.4]]);
    box(g, '#c8c0b0', cx + 12, -36 + BACK + k * 7.4, 10, 1.6, 0.8);
  }
  panel(g, cx - 2, -50 + BACK, 38, 5, '#5a1a14', 2);
  for (const wx of [cx + 5, cx + 29]) ell(g, INKD, wx, BACK - 2, 3, 3);
  poly(g, '#a89a80', [[cx + 6, -50 + BACK], [cx + 20, -51 + BACK], [cx + 18, -40 + BACK], [cx + 12, -36 + BACK], [cx + 8, -42 + BACK]]);
}
// Tyres stacked, a few rolled against them.
function tyres(g, x) {
  contact(g, x + 10, BACK, 54, 0.6);
  for (let k = 0; k < 4; k++) {
    const y = BACK - 6 - k * 8.6;
    ell(g, INKD, x, y, 15, 5.6);
    ell(g, '#1e1e1e', x, y, 13.8, 4.6);
    ell(g, 'rgba(255,240,220,.1)', x - 3, y - 2, 8, 1.4);
    ell(g, '#0e0e0e', x, y - 1, 6, 2);
  }
  for (const [dx, a] of [[24, 0.2], [34, -0.1]]) {
    ell(g, INKD, x + dx, BACK - 13, 6.2, 13.6, a);
    ell(g, '#222', x + dx, BACK - 13, 5, 12.4, a);
    ell(g, '#5a5650', x + dx, BACK - 13, 2.4, 6, a);
  }
}
// The compressor: a tank on wheels, a motor, a belt guard, its hose coiled.
function compressor(g, x) {
  contact(g, x + 22, BACK, 60, 0.6);
  panel(g, x, -24 + BACK, 48, 18, '#7a2a22', 9, 0.9);
  for (const wx of [x + 8, x + 40]) ell(g, INKD, wx, BACK - 3, 4, 4);
  panel(g, x + 8, -38 + BACK, 16, 14, '#3a3c40', 3);
  panel(g, x + 26, -36 + BACK, 14, 12, '#5a5c5e', 3);
  ell(g, '#c8c0a8', x + 34, -30 + BACK, 2.6, 2.6);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = INKD;
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(x + 60, -12 + BACK, 9 - k * 2, 5 - k, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 1.2;
    g.stroke();
  }
}
// The car under its tarp at the far end: the canvas over the shape, a wheel showing, a rope round it.
function tarpCar(g, x) {
  contact(g, x + 70, BACK, 160, 0.7);
  const p = [[x, BACK - 4], [x + 6, BACK - 26], [x + 30, BACK - 34], [x + 50, BACK - 52], [x + 96, BACK - 54], [x + 116, BACK - 36], [x + 140, BACK - 30], [x + 146, BACK - 4]];
  poly(g, INKD, p.map(([a, b]) => [a + (a < x + 70 ? -1.4 : 1.4), b - 1.4]));
  poly(g, '#6a6250', p);
  g.fillStyle = vgrad(g, BACK - 54, BACK, [[0, 'rgba(255,240,210,.18)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.beginPath();
  p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.fill();
  for (const [a, b] of [[x + 40, x + 52], [x + 80, x + 88], [x + 104, x + 120]]) seg(g, 'rgba(20,16,10,.45)', 1.4, [[a, BACK - 46], [b, BACK - 8]]);
  // Dec 9: the canvas in planes, not one cut-out: the roof lit, the screen's slope and the tail in shade, a fold pulled tight over the
  // wing, the hem pooled on the floor in loose folds, dust along the top.
  poly(g, 'rgba(255,240,210,.3)', [[x + 50, BACK - 52], [x + 96, BACK - 54], [x + 92, BACK - 46], [x + 56, BACK - 45]]);
  poly(g, 'rgba(0,0,0,.32)', [[x + 30, BACK - 34], [x + 50, BACK - 52], [x + 56, BACK - 45], [x + 40, BACK - 29]]);
  poly(g, 'rgba(0,0,0,.34)', [[x + 116, BACK - 36], [x + 140, BACK - 30], [x + 146, BACK - 4], [x + 124, BACK - 8]]);
  poly(g, 'rgba(255,240,210,.2)', [[x + 6, BACK - 26], [x + 30, BACK - 34], [x + 34, BACK - 28], [x + 10, BACK - 20]]);
  for (let k = 0; k < 9; k++) {
    const fx = x + 4 + k * 17 + h2(x, k) * 6;
    seg(g, 'rgba(20,16,10,.4)', 1.2, [[fx, BACK - 12], [fx + 2, BACK - 2]]);
    seg(g, 'rgba(255,240,210,.12)', 1, [[fx + 3, BACK - 12], [fx + 5, BACK - 2]]);
  }
  for (let k = 0; k < 14; k++) ell(g, 'rgba(230,220,196,.16)', x + 52 + h2(x, k + 20) * 44, BACK - 51 + h2(x, k + 40) * 4, 2 + h2(x, k) * 3, 0.8);
  ell(g, INKD, x + 28, BACK - 6, 10, 10);
  ell(g, '#1e1e1e', x + 28, BACK - 6, 8.6, 8.6);
  ell(g, '#7a7468', x + 28, BACK - 6, 3.4, 3.4);
  seg(g, '#9a8a6a', 1.6, [[x + 2, BACK - 14], [x + 70, BACK - 20], [x + 144, BACK - 12]]);
}

// The floor: a poured slab, its top seen; oil, tyre tracks, worn bay lines, a drain, the joints cut across it on a slant.
function floorTop(g) {
  const x0 = L0;
  const x1 = W;
  poly(g, '#7a7264', [[x0, BACK], [x1, BACK], [x1, FRONT], [x0, FRONT]]);
  g.fillStyle = vgrad(g, BACK, FRONT, [[0, 'rgba(0,0,0,.32)'], [0.6, 'rgba(0,0,0,.05)'], [1, 'rgba(255,244,220,.12)']]);
  g.fillRect(x0, BACK, x1 - x0, FRONT - BACK);
  const r = seeded(631);
  for (let x = 140; x < x1; x += 280 + r() * 160) seg(g, 'rgba(30,26,22,.35)', 1, [[x, BACK + 1], [x - 6, FRONT - 1]]);
  for (let i = 0; i < 100; i++) ell(g, `rgba(14,12,10,${(0.12 + r() * 0.2).toFixed(2)})`, r() * x1, BACK + 3 + r() * (FRONT - BACK - 6), 8 + r() * 30, 2 + r() * 3);
  const r0 = seeded(633);
  for (let i = 0; i < 8; i++) ell(g, `rgba(14,12,10,${(0.12 + r0() * 0.2).toFixed(2)})`, L0 + r0() * -L0, BACK + 3 + r0() * (FRONT - BACK - 6), 8 + r0() * 30, 2 + r0() * 3);
  for (let i = 0; i < 16; i++) {
    const x = 1200 + r() * (W - 1600);
    seg(g, 'rgba(20,18,14,.18)', 3, [[x, FRONT - 4], [x + 200 + r() * 200, BACK + 6]]);
  }
  for (const x of [1520, 2200, 2860, 4320, 5240, 6060, 7020].filter(inRoom)) for (let k = 0; k < 5; k++) box(g, 'rgba(196,160,70,.55)', x - k * 1.2, BACK + 2 + k * 4.4, 4, 3, 0.8);
  for (let x = 1000; x < W - 100; x += 26 + r() * 30) box(g, 'rgba(196,160,70,.4)', x, FRONT - 4, 10 + r() * 12, 1.8, 0.6);
  // The drain.
  poly(g, '#171513', [[2400, BACK + 5], [2450, BACK + 5], [2447, FRONT - 4], [2397, FRONT - 4]]);
  for (let x = 2404; x < 2448; x += 5) seg(g, '#4a4640', 1.4, [[x, BACK + 6], [x - 2, FRONT - 5]]);
  // Dec 9: the lamps' sheen on the worn slab, each a soft warm smear with a brighter core, longer front to back than its light.
  const mid = (BACK + FRONT) / 2;
  for (const [x, y] of [...LAMPS, ...BULKHEADS]) {
    const k = y < -400 ? 1 : 0.7;
    ell(g, `rgba(255,214,160,${0.1 * k})`, x, mid, 70 * k, (FRONT - BACK) * 0.42);
    ell(g, `rgba(255,232,196,${0.14 * k})`, x + 4, mid + 1, 18 * k, (FRONT - BACK) * 0.3);
  }
  // The front shoulder: rounded, lit; its steel edge angle under it, bolted.
  box(g, '#3e3c38', x0, FRONT - 1, x1 - x0, 4);
  box(g, 'rgba(255,240,214,.22)', x0, FRONT + 0.2, x1 - x0, 0.9);
  for (let x = 30; x < x1; x += 90 + h2(x, 8) * 40) ell(g, 'rgba(10,8,6,.7)', x, FRONT + 1.4, 1, 1);
  seg(g, 'rgba(255,244,220,.5)', 1.6, [[x0, FRONT - 0.5], [x1, FRONT - 0.5]]);
}

// The stair (Dec 9, later, Adrian: solid, nothing under it, the office tower gone): one poured block from the floor to its flat head (the
// landing), the whole room's depth; its stepped front in the room's block, worn; concrete treads with steel nosing; the far handrail on
// its posts and a railing along the head's back. Mine: the look.
function stair(g) {
  const [s0, s1] = BAY.stair;
  const b = BAY.office[1];
  const t = BAY.landing;
  const n = 24;
  const run = (s1 - s0) / n;
  const yAt = (x) => (t * (x - s0)) / (s1 - s0);
  // Its shade on the wall past its head.
  g.fillStyle = hgrad(g, b, b + 70, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(b, t, 70, -t);
  // Dec 9: its shade on the wall along the flight, darkest at the treads (two soft steps, no edge).
  for (const [up, a] of [[40, 0.14], [18, 0.2]]) poly(g, `rgba(0,0,0,${a})`, [[s0 - 10, BACK], [s1, t + BACK], [s1, t + BACK - up], [s0 - 10, BACK - up]]);
  // The front: stepped under each tread's nose, down to the floor's front edge.
  const face = [[s0, FRONT]];
  for (let k = 0; k < n; k++) {
    const y = yAt(s0 + run * (k + 1)) + FRONT;
    face.push([s0 + run * k, y], [s0 + run * (k + 1), y]);
  }
  face.push([b, t + FRONT], [b, FRONT]);
  g.save();
  g.beginPath();
  face.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.clip();
  // Dec 9: poured in William's concrete (it was the wall's own brick and melted into it).
  concreteFace(g, { x: s0, y: 0 }, s0 - 4, b + 4, t + FRONT - 4, FRONT + 4, 0);
  tieHoles(g, s0, b, t + FRONT, FRONT, 645);
  // Its stringer: a cast band running up under the treads' inner corners, lit on top, a shade line at its foot; the face darker
  // the further it is below the flight.
  const sy = (x) => yAt(x + run) + FRONT;
  poly(g, 'rgba(255,240,214,.2)', [[s0 - 4, sy(s0 - 4)], [s1, sy(s1)], [s1, sy(s1) + 16], [s0 - 4, sy(s0 - 4) + 16]]);
  seg(g, 'rgba(255,240,214,.4)', 1.2, [[s0 - 4, sy(s0 - 4) + 0.5], [s1, sy(s1) + 0.5]]);
  seg(g, 'rgba(0,0,0,.35)', 1.6, [[s0 - 4, sy(s0 - 4) + 17], [s1, sy(s1) + 17]]);
  g.fillStyle = vgrad(g, t + FRONT, FRONT, [[0, 'rgba(255,236,200,.06)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.14)']]);
  g.fillRect(s0 - 4, t + FRONT - 4, b - s0 + 8, -t + 8);
  g.fillStyle = hgrad(g, s0, b, [[0, 'rgba(255,236,200,.1)'], [0.7, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(s0 - 4, t + FRONT - 4, b - s0 + 8, -t + 8);
  g.fillStyle = vgrad(g, FRONT - 40, FRONT, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(s0 - 4, FRONT - 40, b - s0 + 8, 40);
  wear(g, s0, t + FRONT, b - s0, -t, seeded(643), 50);
  g.restore();
  // The treads: concrete tops seen, a steel nosing lit along each front, the riser's shade under it.
  for (let k = 0; k < n; k++) {
    const x0 = s0 + run * k;
    const y = yAt(x0 + run);
    poly(g, '#7e766a', [[x0, y + BACK], [x0 + run + 1, y + BACK], [x0 + run + 1, y + FRONT], [x0, y + FRONT]]);
    g.fillStyle = vgrad(g, y + BACK, y + FRONT, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(255,244,220,.1)']]);
    g.fillRect(x0, y + BACK, run + 1, FRONT - BACK);
    seg(g, 'rgba(255,244,220,.5)', 1.3, [[x0, y + FRONT - 0.5], [x0 + run + 1, y + FRONT - 0.5]]);
    seg(g, 'rgba(0,0,0,.45)', 2, [[x0, y + FRONT + 1.5], [x0 + run + 1, y + FRONT + 1.5]]);
  }
  // The head: its top face, the lit shoulder, a vent cowl and a railing along the back.
  poly(g, '#8a8274', [[s1, t + BACK], [b + 4, t + BACK], [b + 4, t + FRONT], [s1, t + FRONT]]);
  g.fillStyle = vgrad(g, t + BACK, t + FRONT, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(255,244,220,.15)']]);
  g.fillRect(s1, t + BACK, b - s1 + 4, FRONT - BACK);
  seg(g, 'rgba(255,244,220,.55)', 1.6, [[s1, t + FRONT - 0.5], [b + 4, t + FRONT - 0.5]]);
  for (let x = s1 + 6; x <= b; x += 44) {
    seg(g, INKD, 3.4, [[x, t + BACK], [x, t + BACK - 30]]);
    seg(g, '#6a6660', 1.6, [[x, t + BACK], [x, t + BACK - 30]]);
  }
  seg(g, INKD, 4, [[s1 + 6, t + BACK - 30], [b, t + BACK - 30]]);
  seg(g, '#7a7670', 2, [[s1 + 6, t + BACK - 30], [b, t + BACK - 30]]);
  panel(g, b - 60, t + BACK - 26, 18, 22, '#5a5c5e', 3);
  ell(g, '#3a3c3e', b - 51, t + BACK - 28, 11, 4);
  // The far handrail and its posts, up the flight.
  for (let k = 0; k <= 6; k++) {
    const x = s0 + 10 + ((s1 - s0 - 20) * k) / 6;
    seg(g, INKD, 3.4, [[x, yAt(x) + BACK], [x, yAt(x) + BACK - 36]]);
    seg(g, '#6a6a66', 1.6, [[x, yAt(x) + BACK], [x, yAt(x) + BACK - 36]]);
  }
  seg(g, INKD, 4.4, [[s0 + 10, yAt(s0 + 10) + BACK - 36], [s1, t + BACK - 36]]);
  seg(g, '#c9a24a', 2, [[s0 + 10, yAt(s0 + 10) + BACK - 36], [s1, t + BACK - 36]]);
}

// Dec 9 (Adrian: the truck out, "add William's mech here... split the parts"): Mech William in parts, before he's built, on the same two
// steps the truck's cab and box were (clockmap.js `BAY`, rules unchanged). Mine, unseen: the low step his core (firebox and boiler
// chest, mechbody.js) in a cradle, its lid the step; the high step a build stand's deck, under it his legs hung from a spreader, his
// empty helm on a pedestal, his gun arm on a chain; the stand's rails in hazard paint. The mechanic drawn on his own.
const STAND_POSTS = [BAY.box[0] + 4, 1280, BAY.box[1] - 10];
function mechParts(g) {
  const [c0, c1] = BAY.cab;
  const [b0, b1] = BAY.box;
  const by = BAY.boxY;
  const under = by + FRONT + 12;
  const part = (k, x, y, sx = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(sx, 1);
    paintMechPart?.(g, k);
    g.restore();
  };
  const chain = (x, y0, y1) => {
    seg(g, INKD, 3.4, [[x, y0], [x, y1]]);
    seg(g, '#6e6a64', 1.6, [[x, y0], [x, y1]]);
    for (let y = y0 + 3; y < y1; y += 6) ell(g, 'rgba(255,240,214,.25)', x, y, 1.2, 2);
  };
  contact(g, (c0 + b1) / 2, 2, b1 - c0 + 40, 0.9);
  // The dark under the deck on the wall (the deck takes the high lamps' light), fading toward the floor's own pool.
  g.fillStyle = vgrad(g, under, BACK, [[0, 'rgba(0,0,0,.45)'], [0.5, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.08)']]);
  g.fillRect(b0, under, b1 - b0, BACK - under);
  // The stand's far posts and their braces, in the dark behind the parts.
  for (const x of STAND_POSTS) panel(g, x, by + BACK, 7, -by, '#24262a', 1, 0.4);
  for (let i = 0; i < STAND_POSTS.length - 1; i++) {
    const [p, q] = [STAND_POSTS[i] + 7, STAND_POSTS[i + 1]];
    for (const pts of [[[p, by + BACK + 14], [q, BACK - 6]], [[p, BACK - 6], [q, by + BACK + 14]]]) {
      seg(g, INKD, 3, pts);
      seg(g, '#34363a', 1.4, pts);
    }
  }
  // His core in a low cradle: the firebox on the floor, the boiler chest on it, its lid the step (stretched to the step's width).
  panel(g, c0 + 2, -10, c1 - c0 - 4, 10, '#2a2c30', 2, 0.6);
  part('core', c0 + 32, BAY.cabY + 128, (c1 - c0) / 76);
  // His legs hung from a spreader bar by two chains, feet just on the floor.
  const lx = b0 + 84;
  chain(lx - 26, under, -60);
  chain(lx + 26, under, -60);
  panel(g, lx - 34, -62, 68, 8, '#3a3c40', 2);
  part('legs', lx, 0);
  // His helm on a pedestal, empty.
  const hx = 1336;
  panel(g, hx - 16, -46, 32, 46, '#2e3034', 2, 0.7);
  panel(g, hx - 22, -6, 44, 6, '#24262a', 1);
  part('helm', hx - 28, 43);
  // His gun arm on a chain from the deck, belt hanging.
  chain(b1 - 93, under, -78);
  part('gun', b1 - 91, 26);
  // The deck: its front beam in hazard paint, its top seen (the step), the lit shoulder.
  panel(g, b0, by + FRONT, b1 - b0, 12, '#2e3034', 1, 0.8);
  for (let x = b0 + 4, k = 0; x < b1 - 4; x += 14, k++) if (k % 2) box(g, '#a8862e', x, by + FRONT + 3, 10, 6, 0);
  poly(g, '#4a4c50', [[b0, by + BACK], [b1, by + BACK], [b1, by + FRONT], [b0, by + FRONT]]);
  g.fillStyle = vgrad(g, by + BACK, by + FRONT, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(255,244,220,.14)']]);
  g.fillRect(b0, by + BACK, b1 - b0, FRONT - BACK);
  for (let x = b0 + 40; x < b1; x += 48) seg(g, 'rgba(20,22,26,.45)', 1, [[x, by + BACK + 1], [x, by + FRONT - 1]]);
  seg(g, 'rgba(255,244,220,.55)', 1.4, [[b0, by + FRONT - 0.5], [b1, by + FRONT - 0.5]]);
  // The near posts, in front of the parts.
  for (const x of STAND_POSTS) {
    panel(g, x, under, 8, FRONT - under, '#3a3c40', 1, 0.9);
    rivet(g, x + 4, under + 6, 1.1);
    rivet(g, x + 4, FRONT - 8, 1.1);
  }
}

// The runway girder along the roof: riveted chords, the lattice between, its bottom flange the rail the trolleys run on; its hangers up
// into the roof; each cable's trolley (the loose one's bracket half torn).
function girder(g) {
  const { x0, x1, y0, y1 } = GIRDER;
  for (let x = x0 + 60; x < x1; x += 420) {
    seg(g, INKD, 5, [[x, CR - 80], [x, y0]]);
    seg(g, '#3a3632', 2.6, [[x, CR - 80], [x, y0]]);
  }
  panel(g, x0, y0, x1 - x0, 6, '#45403a', 1, 0.8);
  panel(g, x0, y1 - 6, x1 - x0, 8, '#4a453e', 1, 0.9);
  for (let x = x0; x < x1 - 30; x += 30) {
    seg(g, INKD, 3.6, [[x, y0 + 6], [x + 15, y1 - 6], [x + 30, y0 + 6]]);
    seg(g, '#3e3a34', 1.8, [[x, y0 + 6], [x + 15, y1 - 6], [x + 30, y0 + 6]]);
  }
  for (let x = x0 + 8; x < x1; x += 16) rivet(g, x, y1 - 2, 1);
  // Each cable's trolley.
  for (const c of CABLES) {
    panel(g, c.x - 14, y1, 28, 10, '#3a3a3c', 2);
    for (const dx of [-8, 8]) {
      ell(g, INKD, c.x + dx, y1 + 1, 4.4, 4.4);
      ell(g, '#5a5a5a', c.x + dx, y1 + 1, 3, 3);
    }
    panel(g, c.x - 4, y1 + 9, 8, 8, '#2e2e30', 2);
  }
}

// Past the end door (Dec 9, latest: the next space, dark). Dec 10, later (Adrian): the reward room, played: crates, things, random ones,
// easter eggs for variety. Mine, unseen: Parcademy's seized-goods store in William's poured concrete, one caged bulb; a steel shelf, the
// strongbox's place (garagelive.js draws the box and the grate), crates. The eggs, all original nods: a briefcase glowing from inside, a
// rubber duck on a crate, a laurel cup (Parcademy's), and the game's own: Big Juno's grenade crate (Area 1), Greg's chew bone, a shark's
// tooth in a jar (Harry's), Ken's net coiled on a hook, Mae's red paper lantern folded flat.
function beyond(g) {
  const a = W + 40;
  const top = CR - 60;
  g.fillStyle = vgrad(g, top, 0, [[0, '#060608'], [0.5, '#121216'], [1, '#1c1b20']]);
  g.fillRect(W - 4, top, OUT - W + 4, -top + 4);
  concreteFace(g, { x: (a + OUT) / 2, y: 0 }, a, OUT, -420, 0, 0.25);
  tieHoles(g, a + 30, OUT - 30, -400, -40, 812);
  // The room's floor, on from the garage's, worn under the shelf and round the box; its lit front.
  poly(g, '#3a3732', [[W - 4, BACK], [OUT, BACK], [OUT, FRONT], [W - 4, FRONT]]);
  g.fillStyle = vgrad(g, BACK, FRONT, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(255,240,214,.07)']]);
  g.fillRect(W - 4, BACK, OUT - W + 4, FRONT - BACK);
  for (const [x, w] of [[7700, 90], [7905, 120], [8160, 60]]) ell(g, 'rgba(20,16,12,.35)', x, (BACK + FRONT) / 2, w / 2, 4, 0.03);
  seg(g, 'rgba(255,244,220,.25)', 1.4, [[W - 4, FRONT - 0.5], [OUT, FRONT - 0.5]]);
  // The bulb's cord from the roof, its cage.
  seg(g, INKD, 2, [[7930, top], [7930, -306]]);
  panel(g, 7922, -312, 16, 8, '#2a2a2c', 2);
  ell(g, '#ffe8b8', 7930, -298, 6, 7);
  for (const dx of [-5, 0, 5]) seg(g, 'rgba(20,20,22,.8)', 1, [[7930 + dx, -305], [7930 + dx * 1.3, -291]]);
  // The shelf: steel uprights, three boards, its things.
  const S = { x: 7650, w: 132, tops: [-62, -126, -190] };
  // In the room's depth: back uprights on the wall, front ones 12 nearer (their feet lower), each board's top seen between them.
  const D = 12;
  for (const sx of [S.x, S.x + S.w - 6]) panel(g, sx + 3, -196 + BACK, 5, 196, '#1c2328', 1, 0.6);
  contact(g, S.x + S.w / 2, BACK + D / 2, S.w + 16, 0.7);
  for (const y of S.tops) {
    poly(g, INKD, [[S.x - 4, y + BACK - 6], [S.x + S.w + 4, y + BACK - 6], [S.x + S.w + 4, y + BACK + D + 1], [S.x - 4, y + BACK + D + 1]]);
    poly(g, '#56565c', [[S.x - 3, y + BACK - 5], [S.x + S.w + 3, y + BACK - 5], [S.x + S.w + 3, y + BACK + D - 4], [S.x - 3, y + BACK + D - 4]]);
    box(g, '#3a3a3e', S.x - 3, y + BACK + D - 4, S.w + 6, 4, 0);
    seg(g, 'rgba(255,240,214,.3)', 1, [[S.x - 3, y + BACK + D - 4.5], [S.x + S.w + 3, y + BACK + D - 4.5]]);
  }
  for (const sx of [S.x - 2, S.x + S.w - 4]) panel(g, sx, -200 + BACK + D, 6, 200, '#2e3a44', 1, 0.8);
  // Things stand on a board's top, back of its middle.
  const shelfY = (k) => S.tops[k] + BACK + 2;
  // Top: the briefcase, light from its seam; the laurel cup.
  panel(g, S.x + 10, shelfY(2) - 22, 44, 22, '#2a2420', 3);
  box(g, '#c9a24a', S.x + 28, shelfY(2) - 25, 8, 4, 1);
  seg(g, 'rgba(255,214,120,.9)', 1.4, [[S.x + 12, shelfY(2) - 11], [S.x + 52, shelfY(2) - 11]]);
  glow(g, '255,200,90', S.x + 32, shelfY(2) - 11, 26, 0.45, 6);
  poly(g, '#a8862e', [[S.x + 90, shelfY(2) - 26], [S.x + 108, shelfY(2) - 26], [S.x + 104, shelfY(2) - 12], [S.x + 94, shelfY(2) - 12]]);
  box(g, '#7a5e1e', S.x + 96, shelfY(2) - 12, 6, 6, 1);
  panel(g, S.x + 90, shelfY(2) - 6, 18, 6, '#3a2a18', 1);
  for (const k of [-1, 1]) seg(g, '#c9a24a', 1.6, [[S.x + 99 + k * 9, shelfY(2) - 24], [S.x + 99 + k * 12, shelfY(2) - 17], [S.x + 99 + k * 9, shelfY(2) - 13]]);
  // Middle: Big Juno's grenade crate, the shark's tooth in its jar, the paper lantern folded.
  panel(g, S.x + 6, shelfY(1) - 26, 50, 26, '#4a5a34', 2);
  for (let k = 0; k < 3; k++) box(g, '#c9a24a', S.x + 12 + k * 15, shelfY(1) - 22, 8, 3, 0);
  ell(g, INKD, S.x + 31, shelfY(1) - 10, 5, 5);
  ell(g, '#4a5a34', S.x + 31, shelfY(1) - 10, 3.4, 3.4);
  box(g, 'rgba(200,220,230,.25)', S.x + 66, shelfY(1) - 24, 18, 24, 4);
  box(g, '#5a5a5e', S.x + 66, shelfY(1) - 27, 18, 4, 1);
  poly(g, '#f0e8d8', [[S.x + 70, shelfY(1) - 4], [S.x + 75, shelfY(1) - 18], [S.x + 80, shelfY(1) - 4]]);
  seg(g, 'rgba(255,255,255,.35)', 1, [[S.x + 69, shelfY(1) - 21], [S.x + 69, shelfY(1) - 6]]);
  // Mae's paper lantern, folded flat: its pleats, a gold rim each end, its loop of cord.
  poly(g, INKD, [[S.x + 96, shelfY(1) - 1], [S.x + 94, shelfY(1) - 10], [S.x + 98, shelfY(1) - 16], [S.x + 120, shelfY(1) - 16], [S.x + 124, shelfY(1) - 10], [S.x + 122, shelfY(1) - 1]]);
  poly(g, '#b8322a', [[S.x + 97, shelfY(1) - 2], [S.x + 95.5, shelfY(1) - 10], [S.x + 99, shelfY(1) - 15], [S.x + 119, shelfY(1) - 15], [S.x + 122.5, shelfY(1) - 10], [S.x + 121, shelfY(1) - 2]]);
  for (let k = 1; k < 6; k++) seg(g, 'rgba(60,10,8,.55)', 1, [[S.x + 96 + k * 4.5, shelfY(1) - 15], [S.x + 96 + k * 4.5, shelfY(1) - 2]]);
  for (const x of [S.x + 95, S.x + 121]) box(g, '#c9a24a', x, shelfY(1) - 14, 3, 12, 1);
  seg(g, '#2a1a10', 1, [[S.x + 122, shelfY(1) - 10], [S.x + 128, shelfY(1) - 14], [S.x + 127, shelfY(1) - 6]]);
  // Bottom: crates, a coil of rope.
  crate(g, S.x + 6, shelfY(0) - 40, 46, 38, 611, '#6a4a2a');
  ell(g, INKD, S.x + 92, shelfY(0) - 12, 20, 11);
  ell(g, '#8a6a40', S.x + 92, shelfY(0) - 12, 18, 9.5);
  ell(g, '#5e4428', S.x + 92, shelfY(0) - 12, 9, 4.5);
  for (let k = 0; k < 4; k++) seg(g, 'rgba(40,24,10,.5)', 1, [[S.x + 76 + k * 9, shelfY(0) - 19], [S.x + 80 + k * 9, shelfY(0) - 5]]);
  // Ken's net on its hook, over the box: the rope coiled over the hook, the mesh bunched hanging under it.
  seg(g, INKD, 3, [[7822, -262], [7830, -254], [7826, -250]]);
  for (let k = 0; k < 3; k++) {
    ell(g, INKD, 7826, -236 + k * 2, 13 - k, 15);
    ell(g, k % 2 ? '#8a6a40' : '#9a7a4a', 7826, -236 + k * 2, 11.5 - k, 13.5);
    ell(g, '#2a2a2e', 7826, -236 + k * 2, 8.5 - k, 10.5);
  }
  g.fillStyle = '#5a4a32';
  g.beginPath();
  g.moveTo(7818, -224);
  g.quadraticCurveTo(7808, -190, 7816, -168);
  g.lineTo(7838, -168);
  g.quadraticCurveTo(7844, -192, 7834, -224);
  g.closePath();
  g.fill();
  for (let k = 0; k < 6; k++) seg(g, 'rgba(200,180,130,.45)', 1, [[7814 + k * 4, -222], [7812 + k * 5, -170]]);
  for (let k = 0; k < 5; k++) seg(g, 'rgba(200,180,130,.35)', 1, [[7812, -214 + k * 10], [7840, -210 + k * 10]]);
  contact(g, 7826, -166, 20, 0.3);
  // Parcademy's banner over the box (their store flies it).
  banner(g, 8040, -250, 1);
  // Right: crates stacked, the duck on the top one, Greg's chew bone on the floor by them.
  contact(g, 8180, BACK, 110, 0.8);
  crate(g, 8128, -56 + BACK, 56, 54, 621, '#7a5530');
  crate(g, 8190, -44 + BACK, 34, 42, 622, '#6a4a2a');
  crate(g, 8140, -104 + BACK, 44, 46, 623, '#865f36');
  g.save();
  g.translate(8160, -104 + BACK);
  ell(g, INKD, 0, -6, 8.5, 6.5);
  ell(g, '#f2c230', 0, -6, 7, 5);
  ell(g, INKD, 5, -13, 5, 5);
  ell(g, '#f2c230', 5, -13, 3.8, 3.8);
  poly(g, '#e8782a', [[8, -13], [13, -12], [8, -11]]);
  ell(g, INKD, 6, -14, 0.9, 0.9);
  g.restore();
  g.save();
  g.translate(8090 - 70, BACK + 6);
  g.rotate(-0.2);
  box(g, INKD, -12, -3, 24, 6, 3);
  box(g, '#c8322a', -11, -2, 22, 4, 2);
  for (const k of [-1, 1]) for (const j of [-1, 1]) ell(g, '#c8322a', k * 11, j * 2.6, 3, 3);
  g.restore();
  // The room's end: William's poured wall coming forward, its face toward you in the bulb's last light, the floor running into it.
  concreteFace(g, { x: OUT - 6, y: 0 }, OUT - 30, OUT + 20, top, FRONT + 2, 0.8);
  // Its face turns away from the bulb: lit only along its near edge, then into the dark (no ruled edge, no grey strip).
  g.fillStyle = hgrad(g, OUT - 32, OUT + 20, [[0, 'rgba(255,226,180,.06)'], [0.25, 'rgba(0,0,0,.3)'], [1, 'rgba(3,3,4,1)']]);
  g.fillRect(OUT - 32, top, 52, -top + FRONT + 2);
  g.fillStyle = hgrad(g, OUT - 80, OUT - 30, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(OUT - 80, top, 50, -top + FRONT);
  contact(g, OUT - 34, FRONT - 2, 40, 0.6);
}

// The end door's panel (Dec 9, latest): a steel box on the wall left of the pier, its two buttons and key, the conduit up from it.
function doorPanel(g) {
  const { x, y } = BAY.panel;
  seg(g, INKD, 5, [[x, y - 18], [x, -BAY.door.h - 40]]);
  seg(g, '#4a4640', 3, [[x, y - 18], [x, -BAY.door.h - 40]]);
  panel(g, x - 16, y - 20, 32, 40, '#5a5c58', 3);
  panel(g, x - 12, y - 16, 24, 6, '#c9a24a', 1);
  for (let k = 0; k < 3; k++) box(g, '#1a1816', x - 10 + k * 8, y - 15, 4, 4, 0);
  ell(g, INKD, x, y + 1, 6, 6);
  ell(g, '#3a8a3a', x, y + 1, 4.6, 4.6);
  ell(g, INKD, x, y + 13, 6, 6);
  ell(g, '#b02a20', x, y + 13, 4.6, 4.6);
  contact(g, x, y + 22, 30, 0.4);
}

// The door pier: William's poured wall (homeart.js `concreteFace`), its head over the door, its jamb, a bulkhead lamp, an extinguisher.
function pier(g) {
  const w = { x: W + 20, y: 0 };
  const top = CR - 60;
  const head = -BAY.door.h;
  const [a, b] = [W - 4, W + 44];
  // The wall over the door (the opening under it shows the yard), its underside in hard shade.
  concreteFace(g, w, a, b, top, head, 0.4);
  g.fillStyle = vgrad(g, head - 6, head, [[0, 'rgba(255,248,230,0)'], [0.5, 'rgba(255,248,230,.22)'], [0.7, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,.85)']]);
  g.fillRect(a, head - 6, b - a, 6);
  // The rolled shutter in its drum under the head, its guides down either side of the opening.
  panel(g, a + 2, head, b - a - 4, 16, '#4a4c50', 7, 0.8);
  for (const gx of [a, b - 5]) panel(g, gx, head + 16, 5, -head - 16, '#3a3a3e', 1, 0.6);
  // Hazard paint on the guide's foot, worn.
  for (let k = 0; k < 4; k++) box(g, k % 2 ? '#1a1816' : '#a8862e', a - 6, -12 - k * 12, 6, 12, 0);
  panel(g, W - 34, head - 52, 18, 12, '#3a3a3a', 3);
  ell(g, '#ffe4b0', W - 25, head - 40, 6, 2.6);
  panel(g, W - 36, -70, 12, 30, '#a82820', 5);
  panel(g, W - 34, -76, 8, 6, '#2a2a2a', 1);
  // The shade either side of the pier's faces on the wall.
  g.fillStyle = hgrad(g, W - 60, W - 15, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(W - 60, top, 45, -top);
}

function paintBack(g) {
  wall(g);
  // The roof: the deck's underside in the dark, purlins across it.
  g.fillStyle = '#08080a';
  g.fillRect(L0 - 10, CR - 90, OUT + 20 - L0, 30);
  for (let x = 20 - 140 * Math.floor(MOUTH / 140); x < W; x += 140) box(g, '#16161a', x, CR - 90, 10, 30, 0);
  // Each column's shade on the wall either side of it (Dec 9), then the column, then its bulkhead if it has one.
  for (const x of COLS) {
    g.fillStyle = hgrad(g, x - 46, x + 46, [[0, 'rgba(0,0,0,0)'], [0.4, 'rgba(0,0,0,.3)'], [0.6, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x - 46, CR - 40, 92, -CR + 40 + BACK);
  }
  for (const x of COLS) column(g, x, CR - 40, BACK + 2, 26, x);
  for (const [x, y] of BULKHEADS) bulkhead(g, x, y);
  for (const [a, b] of BAYS) backDoor(g, a, b);
  // Dec 9, later: the back wall's things moved 300 on with the stair.
  g.save();
  g.translate(300, 0);
  banner(g, 2205, -400, 1.8);
  // A switchboard and the hose reel, a shelf of parts, jerry cans, drums, sacks, the engine on its stand, the tyres, the compressor.
  panel(g, 1940, -230, 46, 64, '#4a4c48', 2);
  for (let k = 0; k < 3; k++) panel(g, 1946 + k * 14, -220, 10, 18, '#2a2a2a', 1);
  seg(g, INKD, 3, [[1963, -166], [1963, -132]]);
  ell(g, INKD, 2330, -150, 17, 17);
  ell(g, '#8a2a20', 2330, -150, 15, 15);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = '#1a1a1a';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(2330, -150, 12 - k * 3, 0, TAU);
    g.stroke();
  }
  seg(g, '#1a1a1a', 2.4, [[2330, -138], [2340, -40], [2326, BACK - 2]]);
  for (const sx of [2660, 2700]) panel(g, sx, -140 + BACK, 4, 140, '#4a4a4e', 1);
  for (const [sx, y] of [[2660, -136], [2660, -92], [2660, -48]]) panel(g, sx, y + BACK, 44, 4, '#5a5a5e', 1);
  for (const [cx, y, s] of [[2664, -136, 1], [2684, -136, 2], [2666, -92, 3], [2682, -48, 4]]) crate(g, cx, y + BACK - 12, 14, 11, s, '#7a6a48');
  for (const jx of [2760, 2776, 2790]) {
    panel(g, jx, -22 + BACK, 12, 22, '#6a2a1e', 2);
    panel(g, jx + 3, -26 + BACK, 6, 4, '#2a2a2a', 1);
  }
  drum(g, 2245, BACK, 20, 30, '#2e4a5a', 3);
  drum(g, 2268, BACK, 20, 30, '#5a3a24', 4);
  drum(g, 2256, BACK - 30, 20, 30, '#3a3c40', 5);
  sackPile(g, 1092, BACK, 4, 6);
  {
    const ex = 1340;
    contact(g, ex, BACK, 40, 0.6);
    seg(g, INKD, 4, [[ex - 14, BACK], [ex, BACK - 20], [ex + 14, BACK]]);
    seg(g, '#3a3a3a', 2, [[ex - 14, BACK], [ex, BACK - 20], [ex + 14, BACK]]);
    panel(g, ex - 16, BACK - 40, 32, 22, '#4a5048', 4);
    for (let k = 0; k < 3; k++) panel(g, ex - 14 + k * 10, BACK - 48, 8, 9, '#3a403a', 2);
  }
  g.restore();
  toolWall(g);
  tyres(g, 2180);
  compressor(g, 2720);
  tarpCar(g, 3220);
  // The run's stretch (Dec 9, latest): what stands against its back wall, nothing in a row.
  tyres(g, 4680);
  compressor(g, 5720);
  tarpCar(g, 6520);
  tyres(g, 7150);
  for (const [dx, t, sd] of [[0, '#2e4a5a', 6], [23, '#5a3a24', 7]]) drum(g, 5240 + dx, BACK, 20, 30, t, sd);
  sackPile(g, 6260, BACK, 3, 9);
  banner(g, 6000, -400, 1.8);
  girder(g);
  for (const [x, y] of LAMPS) highBay(g, x, y);
  floorTop(g);
  // The stair, his mech in parts.
  stair(g);
  mechParts(g);
  beyond(g);
  pier(g);
  doorPanel(g);
  // The left end: William's wall from the roof down to the window's brick (the window is the station's own, in front).
  concreteFace(g, { x: L0 - 14, y: 0 }, L0 - 30, L0 + 6, CR - 90, -340, 0.2);
  // (Dec 12: no shade down its foot any more; the loading mouth's light comes in there.)
}

// Under the floor, in front of the train: the slab's front, then its footing down into the dark (the stopped cars go on under it).
function paintFront(g) {
  const x0 = L0 - 4;
  const f0 = WINDOW.w - 20 - MOUTH;
  const x1 = OUT;
  const bot = BED - SILL + 70;
  g.fillStyle = vgrad(g, FRONT, FRONT + 22, [[0, '#5e574c'], [1, '#3a352e']]);
  g.beginPath();
  g.moveTo(x0, FRONT);
  g.lineTo(x1, FRONT);
  g.lineTo(x1, FRONT + 22);
  g.lineTo(x0, FRONT + 22);
  g.closePath();
  g.fill();
  bricks(g, f0, FRONT + 20, x1 - f0, bot - FRONT - 20, 661, ['#120d0a', '#2e241c', '#2a2018', '#33281e'], 34, 14);
  g.fillStyle = vgrad(g, FRONT + 20, bot, [[0, 'rgba(4,3,2,.55)'], [0.4, 'rgba(4,3,2,.3)'], [1, 'rgba(4,3,2,.95)']]);
  g.fillRect(f0, FRONT + 20, x1 - f0, bot - FRONT - 20);
  // Dec 9: the slab's front in pours (a joint now and then, each its own spacing), the lit crest at its top, the shade under its foot.
  for (let x = 120; x < W; x += 260 + h2(x, 11) * 200) {
    seg(g, 'rgba(14,12,10,.55)', 1.4, [[x, FRONT + 3], [x + 1, FRONT + 20]]);
    seg(g, 'rgba(255,240,214,.12)', 0.8, [[x + 1.6, FRONT + 3], [x + 2.6, FRONT + 20]]);
  }
  g.fillStyle = vgrad(g, FRONT, FRONT + 8, [[0, 'rgba(255,236,200,.16)'], [1, 'rgba(255,236,200,0)']]);
  g.fillRect(x0, FRONT, W - x0, 8);
  g.fillStyle = vgrad(g, FRONT + 20, FRONT + 40, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(f0, FRONT + 20, W - f0, 20);
  dock(g);
}

// The loading dock (Dec 10, Adrian: you leap down, the forklift comes down after you in sparks): a bay sunk `d` into the slab, the whole
// room's depth: its far wall in poured concrete with the rubber bumpers and the lip's hazard paint, its floor's top seen, worn by wheels,
// the ramp up out of it grooved across, their fronts the slab's front carried down. In front of the train, so it hides the cars under it.
// Mine: every look.
function dock(g) {
  const { x0, x1, ramp: R, d } = BAY.dock;
  const r = seeded(907);
  // The far wall: from the slab's back edge down to the bay's, over the floor and behind the ramp.
  poly(g, '#57514a', [[x0, BACK], [R, BACK], [x1, BACK + d], [x0, BACK + d]]);
  g.fillStyle = vgrad(g, BACK, BACK + d, [[0, 'rgba(255,240,214,.1)'], [0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.beginPath();
  g.moveTo(x0, BACK);
  g.lineTo(R, BACK);
  g.lineTo(x1, BACK + d);
  g.lineTo(x0, BACK + d);
  g.closePath();
  g.fill();
  for (let x = x0 + 70; x < x1; x += 110 + r() * 60) seg(g, 'rgba(14,12,10,.4)', 1.2, [[x, BACK + 6], [x + 1, BACK + d - 2]]);
  for (let y = BACK + 34; y < BACK + d - 8; y += 30 + r() * 10) for (let x = x0 + 30 + r() * 40; x < x1 - 20; x += 70 + r() * 50) ell(g, 'rgba(20,18,14,.35)', x, y, 2.2, 2.2);
  // The bumpers: black rubber blocks, scuffed pale where the trucks backed in.
  for (const bx of [x0 + 110, x0 + 300]) {
    panel(g, bx, BACK + 18, 26, 38, '#1c1b1a', 3);
    box(g, 'rgba(255,240,214,.14)', bx + 3, BACK + 20, 20, 3, 1);
    ell(g, 'rgba(160,150,130,.25)', bx + 13, BACK + 44, 8, 5);
  }
  // The lip: a steel angle along the slab's edge, the hazard paint on it, its shade down the wall.
  box(g, '#2e2c28', x0, BACK - 2, R - x0, 5, 0);
  for (let x = x0 + 4; x < x1 + 60; x += 16) poly(g, '#c9a24a', [[x, BACK - 1], [x + 8, BACK - 1], [x + 4, BACK + 3], [x - 4, BACK + 3]]);
  g.fillStyle = vgrad(g, BACK + 3, BACK + 16, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, BACK + 3, x1 - x0, 13);
  // Its floor's top, then the ramp's, both worn; tyre tracks down the ramp and on across.
  poly(g, '#6e665a', [[x0, BACK + d], [x1, BACK + d], [x1, FRONT + d], [x0, FRONT + d]]);
  poly(g, '#746c5f', [[x1, BACK + d], [R, BACK], [R, FRONT], [x1, FRONT + d]]);
  g.fillStyle = vgrad(g, BACK + d, FRONT + d, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(255,244,220,.08)']]);
  g.fillRect(x0, BACK + d, x1 - x0, FRONT - BACK);
  for (let i = 0; i < 18; i++) ell(g, `rgba(14,12,10,${(0.12 + r() * 0.18).toFixed(2)})`, x0 + 20 + r() * (x1 - x0 - 40), BACK + d + 3 + r() * (FRONT - BACK - 6), 8 + r() * 24, 2 + r() * 2);
  // The ramp's grooves, across it.
  for (let x = x1 + 12; x < R - 6; x += 14) {
    const u = (x - x1) / (R - x1);
    seg(g, 'rgba(20,18,14,.35)', 1.2, [[x, BACK + d * (1 - u) + 1], [x - 2, FRONT + d * (1 - u) - 1]]);
  }
  for (const k of [0.32, 0.68]) {
    const y = BACK + (FRONT - BACK) * k;
    seg(g, 'rgba(20,18,14,.22)', 4, [[x0 + 30, y + d], [x1, y + d], [R, y], [R + 120, y]]);
  }
  // The fronts: the slab's front carried down into the bay and up the ramp (its lit crest, the pours), the footing under them.
  const front = [[x0, FRONT + d], [x1, FRONT + d], [R, FRONT], [R, FRONT + 22], [x1, FRONT + d + 22], [x0, FRONT + d + 22]];
  poly(g, '#4e483f', front);
  seg(g, 'rgba(255,240,214,.4)', 1.4, [[x0, FRONT + d + 0.5], [x1, FRONT + d + 0.5], [R, FRONT + 0.5]]);
  seg(g, 'rgba(14,12,10,.5)', 1.4, [[x0 + 180, FRONT + d + 3], [x0 + 181, FRONT + d + 20]]);
  // The slab's end at the lip (rate, Dec 10: it met the bay on a ruled line): its face carried round the corner, the slab's own front
  // material down to the bay's floor, its shoulder rounded and lit, the pours' joints across it, chipped along its edge; the bay's floor
  // in its shade.
  const E = 14;
  const face = [[x0, BACK + 2], [x0 + E, BACK + 6], [x0 + E, FRONT + d], [x0 + E - 3, FRONT + d + 22], [x0, FRONT + d + 22]];
  poly(g, '#5a534a', face);
  g.fillStyle = hgrad(g, x0, x0 + E, [[0, 'rgba(255,240,214,.16)'], [1, 'rgba(0,0,0,.32)']]);
  g.beginPath();
  face.forEach(([fx, fy], k) => (k ? g.lineTo(fx, fy) : g.moveTo(fx, fy)));
  g.closePath();
  g.fill();
  for (let y = BACK + 30; y < FRONT + d; y += 34 + r() * 14) seg(g, 'rgba(14,12,10,.45)', 1, [[x0 + 1, y], [x0 + E - 1, y + 3]]);
  for (let y = BACK + 12; y < FRONT + d - 6; y += 18 + r() * 20) ell(g, 'rgba(20,18,14,.4)', x0 + E - 1, y, 2.4, 3.6);
  g.lineCap = 'round';
  seg(g, 'rgba(255,240,214,.45)', 2.2, [[x0 + 1.2, BACK + 3], [x0 + 1.2, FRONT + 20]]);
  g.fillStyle = hgrad(g, x0 + E, x0 + 90, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0 + E, BACK + d, 76, FRONT - BACK + 22);
  g.fillStyle = hgrad(g, x0 + E, x0 + 60, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0 + E, BACK + 8, 46, d - 8);
  bricks(g, x0, FRONT + d + 22, R - x0, 40, 671, ['#120d0a', '#2e241c', '#2a2018', '#33281e'], 34, 14);
  g.fillStyle = 'rgba(4,3,2,.6)';
  g.fillRect(x0, FRONT + d + 22, R - x0, 40);
}

const CHUNK = 1024;
const C0 = L0 - 40;
const BACK_BOX = [C0, CR - 90, OUT + 20 - C0, -CR + 90 + FRONT + 4];
const backChunk = (n) =>
  baked(`gb${n}`, [C0 + n * CHUNK, BACK_BOX[1], CHUNK, BACK_BOX[3]], (g) => {
    g.beginPath();
    g.rect(C0 + n * CHUNK, BACK_BOX[1], CHUNK, BACK_BOX[3]);
    g.clip();
    paintBack(g);
  });
// Dec 10: from the slab's back edge, so the dock (drawn in front of the train) can cover the floor there.
const frontArt = () => baked('gf', [L0 - 10, BACK - 4, OUT + 20 - L0, BED - SILL + 80 + FRONT - BACK + 2], paintFront);

// ---------- What moves ----------
// The cables (Dec 9; back Dec 10, latest, Adrian: "the hook swings are so bad, revert my old one"): each by its kind, from its trolley to
// its end, swung by the rules (camp `gr.c`), eased between their steps; a faint shadow of each on the wall away from its nearest lamp.
// A cable from its trolley to its end, by kind (the end where your hands go). Dec 12 (Adrian: "the chains don't have physics"): drawn
// along its rope's points (hookart.js `ropeStep`, Mech William's chains), each link turned along its own stretch, the end piece along
// the last.
function cableArt(g, c, rope) {
  const P = rope.map((p) => [p.x, p.y]);
  const [ex, ey] = P[P.length - 1];
  const [dx, dy] = P[P.length - 2];
  const ang = Math.atan2(ey - dy, ex - dx);
  // The rope up to d short of its end, and that point.
  const short = (d) => {
    for (let i = P.length - 1; i > 0; i--) {
      const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      if (d <= l) {
        const u = 1 - d / (l || 1);
        const b = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u];
        return [[...P.slice(0, i), b], b];
      }
      d -= l;
    }
    return [[P[0], P[0]], P[0]];
  };
  const links = (pts) => {
    let k = 0;
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j];
      const b = pts[j + 1];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const n = Math.max(1, Math.round(L / 8));
      for (let i = 0; i < n; i++, k++) {
        const u = (i + 0.5) / n;
        g.strokeStyle = INKD;
        g.lineWidth = 4.4;
        g.beginPath();
        g.ellipse(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 5, k % 2 ? 3.2 : 1, an, 0, TAU);
        g.stroke();
        g.strokeStyle = '#b0a898';
        g.lineWidth = 2;
        g.stroke();
      }
    }
  };
  const wire = (pts, w = 4) => {
    seg(g, INKD, w + 2, pts);
    seg(g, '#9a948a', w, pts);
    g.setLineDash([2, 3]);
    seg(g, 'rgba(255,240,210,.35)', 1, pts);
    g.setLineDash([]);
  };
  const hook = (x, y) => {
    g.save();
    g.translate(x, y);
    g.rotate(ang - Math.PI / 2);
    panel(g, -4, -2, 8, 9, '#5a5650', 2);
    g.strokeStyle = INKD;
    g.lineWidth = 5.4;
    g.beginPath();
    g.arc(2, 13, 6.5, -Math.PI * 0.95, Math.PI * 0.7);
    g.stroke();
    g.strokeStyle = '#c9a24a';
    g.lineWidth = 3;
    g.stroke();
    g.restore();
  };
  if (c.k === 'chain') {
    links(P);
    hook(ex, ey);
  } else if (c.k === 'wire') {
    wire(P);
    g.save();
    g.translate(ex, ey);
    g.rotate(ang - Math.PI / 2);
    g.strokeStyle = INKD;
    g.lineWidth = 4.6;
    g.beginPath();
    g.arc(0, 5, 5, 0, Math.PI);
    g.stroke();
    g.strokeStyle = '#a8a49a';
    g.lineWidth = 2.4;
    g.stroke();
    g.restore();
  } else if (c.k === 'block') {
    const [to, b] = short(26);
    wire(to, 3.4);
    g.save();
    g.translate(b[0], b[1]);
    g.rotate(ang - Math.PI / 2);
    panel(g, -10, -4, 20, 22, '#7a6a2e', 4);
    ell(g, INKD, 0, 6, 6, 6);
    ell(g, '#5a5650', 0, 6, 4.4, 4.4);
    g.restore();
    hook(ex, ey);
  } else if (c.k === 'sling') {
    links(P);
    g.save();
    g.translate(ex, ey);
    g.rotate(ang - Math.PI / 2);
    g.strokeStyle = INKD;
    g.lineWidth = 4.4;
    g.beginPath();
    g.ellipse(0, 6, 7, 5, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#8a8276';
    g.lineWidth = 2;
    g.stroke();
    for (const d of [-1, 1]) {
      seg(g, INKD, 3, [[d * 5, 10], [d * 9, 26]]);
      seg(g, '#8a8276', 1.4, [[d * 5, 10], [d * 9, 26]]);
    }
    g.restore();
  } else if (c.k === 'ball') {
    const [to, b] = short(22);
    wire(to, 3.6);
    ell(g, INKD, b[0], b[1], 10.4, 10.4);
    ell(g, '#3a3632', b[0], b[1], 9, 9);
    ell(g, 'rgba(255,236,200,.3)', b[0] - 3, b[1] - 3, 4, 3);
    box(g, '#a8823a', b[0] - 9, b[1] - 1, 18, 2, 1);
    hook(ex, ey);
  }
}
// Each cable's rope (hookart.js), stepped by the clock: hung from its trolley, its end pulled to where the rules swing it, pinned at your
// hands on the one you hang from.
let ropes = null;
let ropeNow = 0;
function drawCables(g, gr, was, u, now) {
  const thOf = (k) => {
    const a = gr?.c?.[k] ?? 0;
    const b = was?.c?.[k];
    return (b === undefined || Math.abs(a - b) > 300 ? a : b + (a - b) * u) / 1000;
  };
  const ty = GIRDER.y1 + 14;
  let dt = now - ropeNow;
  ropeNow = now;
  if (!ropes || !(dt > 0) || dt > 250) {
    ropes = CABLES.map((c) => newRope(c.x, ty, CR + c.L - ty));
    dt = ROPE_SUB;
  }
  const subs = Math.min(4, Math.max(1, Math.round(dt / ROPE_SUB)));
  CABLES.forEach((c, k) => {
    const th = thOf(k);
    const C = CR + c.L - ty;
    // The rules hang it from the crown; drawn from its trolley.
    if (gr?.o === k) {
      const r = was?.o === k ? was.r + (gr.r - was.r) * u : gr.r;
      const hx = Math.sin(th) * r;
      const hy = CR + Math.cos(th) * r - ty;
      ropeStep(ropes[k], c.x, ty, C, ropePins(c.x, ty, C, Math.atan2(hx, hy), Math.hypot(hx, hy)), null, subs);
    } else ropeStep(ropes[k], c.x, ty, C, new Map([[0, [c.x, ty]]]), [c.x + Math.sin(th) * c.L, CR + Math.cos(th) * c.L], subs);
  });
  ropes.forEach((rope, k) => {
    const e = rope[rope.length - 1];
    const lx = LAMPS.reduce((m, [x]) => (Math.abs(x - e.x) < Math.abs(m - e.x) ? x : m), LAMPS[0][0]);
    const off = Math.max(-24, Math.min(24, (e.x - lx) * 0.12));
    seg(g, 'rgba(0,0,0,.16)', 3, rope.map((p, i) => [p.x + (off * (0.3 + (0.7 * i) / (rope.length - 1))), p.y + 6 + (8 * i) / (rope.length - 1)]));
  });
  CABLES.forEach((c, k) => cableArt(g, c, ropes[k]));
}

// The forklift, the racks, the junk, the men, the end door, the reward room: garagelive.js (Dec 10, later).
// The mechanic (was the truck's driver, Dec 9): standing at the mech's helm under the stand; cowering once the room's woken.
const DRIVE = { robe: ['#5a4a3a', '#3a2e24'], sash: '#c9a24a', hair: 'cloth' };
const MECHANIC_X = 1262;
const DRIVER = {};
function driverArt(awake) {
  const k = awake ? 'cower' : 'stand';
  if (DRIVER[k]) return DRIVER[k];
  const c = (DRIVER[k] = canvas(240, 200));
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(52, 86);
  folkBody(g, 'gdriver', DRIVE, 0, k, () => {}, {});
  return c;
}

// ---------- The page's entry points ----------
// Behind the train: the room (stamped chunk by chunk).
export function drawGarageBack(g, px, seen) {
  sharp(g);
  if (!seen(px + L0 - 20, px + OUT + 20)) return;
  for (let n = 0; C0 + n * CHUNK < OUT + 20; n++) if (seen(px + C0 + n * CHUNK, px + C0 + (n + 1) * CHUNK)) put(g, backChunk(n), px, SILL);
}
// In front of the train: the slab's front and its footing; then what moves: the mechanic, the cables, then garagelive.js's.
let grNow = null;
let grWas = null;
let grAt = 0;
export function drawGarageFront(g, px, gr, seen, now) {
  sharp(g);
  if (!seen(px + L0 - 20, px + OUT + 20)) return;
  put(g, frontArt(), px, SILL);
  g.save();
  g.translate(px, SILL);
  // The mechanic under the stand, at the helm; cowering once it's all started.
  g.drawImage(driverArt(!!gr?.a), MECHANIC_X - 52, -86, 120, 100);
  // The cables, eased between the rules' steps.
  if (gr !== grNow) [grWas, grNow, grAt] = [grNow, gr, now];
  drawCables(g, gr, grWas, Math.min(1, (now - grAt) / (1000 / 30)), now);
  drawLive(g, gr, now);
  g.restore();
}

// The screen over the room (Dec 10, client.js, world units): caught, the dark coming down, then Game Over in the Tale of the Tape's black,
// gray and gold; after the retry the fade back in.
const REASON = { fork: 'Run down.', dog: 'The pack had you.' };
export function drawGarageHud(g, view, raw, now) {
  const gr = smooth(raw, now);
  if (!gr) return;
  const s = view.h / 420;
  const cx = view.l + view.w / 2;
  const { down: D, over: O, back: B } = BAY_DOWN;
  let dark = gr.bk ? gr.bk / B : 0;
  if (gr.dn) {
    const t = gr.dn[1];
    dark = Math.max(Math.min(0.8, Math.max(0, (t - D + 30) / 30) * 0.8), Math.max(0, (t - D - O + 14) / 14));
  }
  if (dark > 0) {
    g.fillStyle = `rgba(0,0,0,${Math.min(1, dark).toFixed(3)})`;
    g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
  }
  if (gr.dn && gr.dn[1] > D - 8) {
    const t = gr.dn[1] - (D - 8);
    const a = Math.min(1, t / 8) * (1 - Math.max(0, (gr.dn[1] - D - O + 14) / 14));
    const y = view.t + view.h * 0.44;
    g.save();
    g.globalAlpha = a;
    g.fillStyle = '#050505';
    g.fillRect(view.l - 20, y - 46 * s, view.w + 40, 92 * s);
    g.fillStyle = '#3a3631';
    g.fillRect(view.l - 20, y - 46 * s, view.w + 40, 2 * s);
    g.fillRect(view.l - 20, y + 44 * s, view.w + 40, 2 * s);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `800 ${Math.round(40 * s)}px Sora, system-ui, sans-serif`;
    g.fillStyle = '#c9a24a';
    g.fillText('GAME OVER', cx, y - 10 * s);
    g.fillRect(cx - 70 * s, y + 14 * s, 140 * s, 2 * s);
    g.font = `600 ${Math.round(13 * s)}px Sora, system-ui, sans-serif`;
    g.fillStyle = '#a99f8c';
    g.fillText(REASON[gr.dn[0]] ?? '', cx, y + 30 * s);
    g.restore();
  }
}

// ---------- The light ----------
const LQ = 0.25;
// Dec 9: the play line's ambient raised toward the War Room's (84,82,104); was 50,53,68, which turned the left half to mud.
const AMB = 'rgb(78,77,96)';
// Dec 10: down to the dock's floor.
const LIGHT_BOX = [L0 - 30, CR - 90, OUT + 40 - L0, -CR + 90 + 60 + BAY.dock.d + 20];
const lightArt = (add) =>
  baked(`gl${add ? 'a' : 'm'}`, LIGHT_BOX, (g) => {
    const [x0, y0, w, h] = LIGHT_BOX;
    const at = (y) => (y - y0) / h;
    // Dec 9, the light pass (mine): the ambient in height, the War Room's mid tone at the play line, the roof falling off into the
    // dark above the lamps, the bore under the slab dark again; the room's two ends darker (the light doesn't reach the corners).
    g.fillStyle = add ? '#000' : vgrad(g, y0, y0 + h, [[0, 'rgb(26,28,42)'], [at(-470), 'rgb(50,52,70)'], [at(-80), AMB], [at(14), 'rgb(72,70,86)'], [1, 'rgb(38,38,50)']]);
    g.fillRect(x0, y0, w, h);
    if (!add) {
      g.fillStyle = hgrad(g, x0, x0 + 230, [[0, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(x0, y0, 230, h);
      g.fillStyle = hgrad(g, W - 160, W + 10, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
      g.fillRect(W - 160, y0, 170, h);
    }
    g.globalCompositeOperation = 'lighter';
    if (!add) {
      // The caged bulkheads: a round pool on the wall round each, its light down the column to a pool on the floor.
      for (const [x, y] of BULKHEADS) {
        glow(g, '255,196,130', x, y, 150, 0.55, 120);
        glow(g, '255,190,120', x, y + 90, 120, 0.3, 120);
        glow(g, '255,206,150', x, -2, 140, 0.45, 22);
      }
      // The clerestory's moon: a faint cold shaft from each window slanting down across the wall (behind everything, kept low).
      for (const [p, q] of CLERE) {
        g.fillStyle = vgrad(g, -405, -30, [[0, 'rgba(120,140,190,.16)'], [1, 'rgba(120,140,190,0)']]);
        g.beginPath();
        g.moveTo(p + 10, -405);
        g.lineTo(q - 10, -405);
        g.lineTo(q + 230, -30);
        g.lineTo(p + 250, -30);
        g.closePath();
        g.fill();
      }
      // Mech William's firebox, banked: a little warm on the cradle, the stand and the floor round it.
      glow(g, '255,140,60', BAY.cab[0] + 50, -20, 90, 0.4, 60);
      // The dock's floor (Dec 10): the lamp over it reaches down into it, its corners dark.
      glow(g, '255,200,140', (BAY.dock.x0 + BAY.dock.x1) / 2 + 40, BAY.dock.d - 4, 230, 0.45, 26);
    }
    if (!add) {
      // Past the end door (Dec 10, later: the reward room): darker than the garage, one bulb's warm cone and pool, the briefcase's glow.
      g.fillStyle = 'rgb(40,40,50)';
      g.fillRect(W + 30, y0, OUT - W, h);
      cone(g, '255,196,128', 7930, -296, 10, 6, 150, 0.7);
      glow(g, '255,200,140', 7930, -150, 230, 0.4, 150);
      glow(g, '255,206,150', 7930, -4, 200, 0.55, 26);
      glow(g, '255,190,110', 7682, -205, 40, 0.5, 20);
    }
    for (const [x, y] of LAMPS) {
      const d = -y;
      if (!add) {
        cone(g, '255,190,120', x, y + 2, 12, 6, Math.min(170, d * 0.42) * (0.7 + 0.55 * h2(x, 9)), 0.6 + 0.35 * h2(x, 4));
        glow(g, '255,180,110', x, y + d * 0.45, 220, 0.3, d * 0.6);
        glow(g, '255,206,150', x, -4, Math.min(190, d * 0.42), 0.75, 30);
        // Dec 9: a wider pool on the slab and its bounce up the low wall.
        glow(g, '255,200,140', x, -2, 250, 0.4, 24);
        glow(g, '255,190,130', x, -40, 170, 0.28, 70);
      } else {
        glow(g, '255,200,140', x, y + 2, 34, 0.55, 18);
        glow(g, '255,228,180', x, y + 1, 10, 0.75, 5, true);
      }
    }
    if (!add) {
      // The bench's lamp, the bulkhead over the door, the clerestory's faint cold on the wall under it.
      glow(g, '255,196,130', BENCH.x + 36, -40, 90, 0.6, 50);
      glow(g, '255,210,150', W - 25, -BAY.door.h - 20, 120, 0.7, 90);
      for (const [p, q] of CLERE) glow(g, '120,140,190', (p + q) / 2, -380, (q - p) * 0.6, 0.22, 70);

    } else {
      for (const [x, y] of BULKHEADS) {
        glow(g, '255,206,150', x, y + 2, 28, 0.5, 24);
        glow(g, '255,236,196', x, y + 2, 8, 0.8, 7, true);
      }
      glow(g, '255,226,170', W - 25, -BAY.door.h - 40, 12, 0.8, 5, true);
      // The reward room's bulb.
      glow(g, '255,226,170', 7930, -298, 14, 0.8, 6, true);
    }
  }, LQ);

// Over the world: the light map (multiplied over the room and everyone in it), the bulbs, beams, the forklift's beacon and headlamp, a
// warm rim on you. Clipped by the page to the room's own box.
export function drawGarageLight(g, px, gr, view, now, you) {
  if (px + L0 > view.l + view.w + 40 || px + OUT < view.l - 40) return;
  for (const add of [false, true]) {
    g.save();
    g.globalCompositeOperation = add ? 'lighter' : 'multiply';
    put(g, lightArt(add), px, SILL);
    g.restore();
  }
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.translate(px, SILL);
  for (const [x, y] of LAMPS) if (px + x > view.l - 200 && px + x < view.l + view.w + 200) lampBeam(g, x, y + 4, -y - 4, 0.055, now + x * 7, 0, Math.min(0.9, -y / 220));
  const f = gr?.a ? forkNow(gr, now) : null;
  if (f) {
    const fy = f[3] ?? 0;
    // The beacon turning: its dome, and its sweep across the wall and floor.
    const a = now / 260;
    const beat = 0.55 + 0.45 * Math.max(0, Math.cos(a));
    glow(g, '255,170,60', f[0], fy - 108, 14, 0.9 * beat);
    glow(g, '255,150,50', f[0] + Math.sin(a) * 160, fy - 120 + Math.cos(a) * 30, 150, 0.16 * beat, 90);
    // The headlamp's throw ahead of the forks, along the floor.
    glow(g, '255,236,190', f[0] + 140, fy - 30, 140, 0.22, 34);
    glow(g, '255,236,190', f[0] + 46, fy - 50, 10, 0.8, 8, true);
  }
  if (you) {
    glow(g, '172,136,92', you[0] - px, you[1] - SILL - 22, 50, 0.45, 56);
    glow(g, '255,214,160', you[0] - px - 7, you[1] - SILL - 30, 16, 0.2, 20);
  }
  g.restore();
}
// The room's box for the light (local x0, y0, w, h): what station.js cuts out of the station's own light.
// Dec 12 (rate: a hard-edged dark box on the car running under the room's near end): down to the slab's foot only, deeper over the dock;
// from the loading mouth's tunnel face, so its passage is lit as one (a seam where the station's light met the room's).
const DEEP = BAY.dock.x0 - 40;
export const GARAGE_LIT = [
  [L0 - 26, CR - 90, DEEP - L0 + 26, -CR + 90 + FRONT + 18],
  [DEEP, CR - 90, OUT - DEEP, -CR + 90 + FRONT + 18 + BAY.dock.d + 24],
];
export const garageEnd = OUT;
