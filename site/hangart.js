// Area 18's Hangar (Dec 9, Adrian: straight after the Sorting Line through its torn end wall; docs/area18.md).
// William's machine hangar cut into the cliff, open on its right to the night and the cloud sea. Parker killed a Parcademy number here
// tonight (the rider, Chapter 2's boss); only what the fight left shows, and none of it reads as a dragon: a riveted plate torn off and
// wedged in the gouged back wall, a jointed strut bent at its knuckle, a snapped drive chain, a ribbed cowling, a burnt-out furnace drum,
// scorch, cut floors, the bridge's torn end, the deck broken through.
// Dec 9, later (Adrian: "that doesn't look like an arena at all"; his pick A, "Hung freight"): an arena. The main floor in three pieces
// between a big drop either side; every floor over it a load his overhead crane left hanging mid-lift (a pallet of crates, a net of drums,
// an engine block, a riveted plate, an I-beam), the crane's bridge across the top with its walkway, the tower outside past the mouth.
// Baked: the sky past the mouth (once), the hall (per sharpness), its light map and the light in the air (War Room light: a cool dark,
// the moon in through the mouth, caged and hanging lamps, the embers' warmth). Live: embers, a thin wisp or two, the crane's hook.
// ROAD units (y down). Layout drivemap.js; rules campaign.js DRIVE_ROAD. Mine, unseen: all of it.
import { TAU, canvas, seeded, oval, line, ink, poly, vgrad, hgrad, glow, INK } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { cone, lampBeam } from './hotel.js';
import { cagedLamp, cagedLight, hangLamp, hangLight, soot, streaks } from './drivedeco.js';
import { block } from './driveroom.js';
import { HANG, HANG_X, HOLES, LOADS, MOUTH, PLATE, SIDE_HATCH, TORN } from './drivemap.js';

const FL = HANG.P1.y;
const FB = FL + ROOM_BACK;
const FF = FL + ROOM_FRONT;
// The bake: from the plate in the torn wall to past the runway's end, from high in the rock over the roof (round 1 of /rate, Dec 9,
// later: the camera on the bridge saw past its top as black) to under the cloud tops.
const BOX = [4580, -240, HANG_X[1] + 60 - 4580, 1300];
// The roof trusses (top and bottom chords) under the cut rock; the plate lining's top on the back wall. Dec 9, later: the roof 30 higher
// and the lining up to just under it, so the bridge and the loft run in front of his plate, not the bare rock.
const TRUSS = 226;
const CEIL = 270;
const LINE_TOP = 292;
// The low floors' faces; the lining carried down every drop into the dark to here (2.5d.md 12: a hole's back wall runs to the bottom).
const DEEP = 74;
const SHAFT = FF + DEEP + 180;
// The middle of the arena: a floor's end on this side of it shows its side (2.5d.md: only the side facing the middle shows).
const XC = 5380;
const TOWER = { x0: 6110, x1: 6190, top: 286 };
const JIB = { x0: 6050, x1: 6600, y: 298 };
const HOOK = 6360;
// The crane bridge's box girder under its walkway; the trolleys ride its foot.
const GIRDER = [HANG.HIGH.y + 12, HANG.HIGH.y + 36];
// The gouge in the back wall behind the middle hole (the deck that went through), where the lining was torn away to the rock.
const GOUGE = { x0: 5206, x1: 5404, y0: 486, y1: 660 };
const DRUM = { x0: 5084, x1: 5186, r: 25 };
// The caged lamps still burning: [x, y, the floor they light]: on the wall behind the loft, on the rib behind the engine, on the rib
// over the right piece.
// Round 1 of /rate: a fourth on the first rib, for the ledge in and the pallet over the drop.
const LAMPS = [[4782, 314, HANG.LOFT.y], [5480, 448, HANG.ENGINE.y], [5740, 470, FL], [TORN.x + 70, 560, FL]];
// Two of his enamel lamps hung from the bridge's girder: [x, its shade's y, what it hangs from, the floor it lights]: over the first
// piece, over the broken deck's hole.
const HANGING = [[5095, 498, GIRDER[1] + 4, FL], [5325, 486, GIRDER[1] + 4, FL]];
// Where the embers are (the drum's mouth, the wedged plate's edge, the strut's knuckle, the broken deck's lips, the bridge's torn end).
const EMBERS = [[DRUM.x1, FL - DRUM.r - 2], [5300, 560], [5492, 690], [HANG.P1.x1, FL], [HANG.P2.x0, FL], [HANG.HIGH.x0 - 40, HANG.HIGH.y + 80], [HANG.RUN[0].x1, FL]];
// How far each load's body hangs under its top (for its shade on the wall).
const LOAD_DEEP = [24, 50, 66, 16, 26];
// The night outside: base, cloud tops.
const CLOUD = 800;
const MOON = [6330, 196];
const SKY_X = MOUTH - 40;
// The moon's colour on whatever it lights, the embers'.
const MOONLIT = '150,170,215';
const EMBER = '255,128,52';

let back = null;
let sky = null;
let lightMap = null;
let air = null;
let fog = null;

function bake(px, box, draw, seed = 1809) {
  const k = Math.min(px, 3000 / box[2]);
  const c = canvas(Math.ceil(box[2] * k), Math.ceil(box[3] * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  draw(g, seeded(seed));
  return { c, px, box };
}
const blit = (g, b) => g.drawImage(b.c, b.box[0], b.box[1], b.box[2], b.box[3]);

// ---------- Pieces ----------

// Cut rock, flat painted: a base, broad facets a shade either side of it, a few cracks, the moon on the facets facing it.
function rockMass(g, r, x0, x1, y0, y1, base, lit = 0) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = base;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const n = Math.ceil(((x1 - x0) * (y1 - y0)) / 2600);
  for (let i = 0; i < n; i++) {
    const cx = x0 + r() * (x1 - x0);
    const cy = y0 + r() * (y1 - y0);
    const s = 18 + r() * 46;
    const pts = [];
    for (let k = 0, m = 4 + Math.floor(r() * 3); k < m; k++) {
      const a = (k / m) * TAU + r() * 0.6;
      pts.push([cx + Math.cos(a) * s * (0.6 + r() * 0.5), cy + Math.sin(a) * s * 0.6 * (0.6 + r() * 0.5)]);
    }
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.22)' : 'rgba(150,140,130,.06)';
    g.beginPath();
    poly(g, pts);
    g.fill();
    // Its upper right edge catches the moon, where the moon reaches.
    if (lit && r() < 0.5) line(g, `rgba(${MOONLIT},${(0.08 * lit).toFixed(3)})`, 1.2, [pts[pts.length - 1], pts[0]]);
  }
  for (let i = 0; i < n / 5; i++) {
    let x = x0 + r() * (x1 - x0);
    let y = y0 + r() * (y1 - y0);
    const pts = [[x, y]];
    for (let k = 0; k < 4; k++) pts.push([(x += (r() - 0.5) * 30), (y += 8 + r() * 16)]);
    line(g, 'rgba(0,0,0,.45)', 1, pts);
  }
  g.restore();
}

// His riveted plate lining (the Workbench's blue-grey, darker): panels laid whole, a strap every course, a scorch or two.
function lining(g, r, x0, x1, y0, y1) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = '#23272e';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let x = x0 - r() * 80; x < x1; ) {
    const w = 80 + r() * 50;
    const v = 30 + Math.floor(r() * 14);
    g.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    g.fillRect(x + 1.5, y0, w - 3, y1 - y0);
    line(g, 'rgba(0,0,0,.6)', 1.2, [[x, y0], [x, y1]]);
    line(g, 'rgba(150,160,175,.12)', 0.8, [[x + 1.8, y0], [x + 1.8, y1]]);
    for (let y = y0 + 10; y < y1; y += 16) oval(g, 'rgba(160,165,175,.2)', x + 5, y, 0.9, 0.9);
    x += w;
  }
  // Round 1 of /rate: a strap ruled across the whole wall read as a grid. Each panel's straps at its own heights, short, a few missing.
  for (let x = x0; x < x1; x += 60 + r() * 50) {
    const w = 50 + r() * 50;
    for (let y = y0 + 50 + r() * 60; y < y1 - 30; y += 90 + r() * 70) {
      if (r() < 0.25) continue;
      g.fillStyle = '#16181c';
      g.fillRect(x, y, w, 5);
      line(g, 'rgba(160,170,185,.2)', 1, [[x, y + 0.6], [x + w, y + 0.6]]);
      for (let k = x + 5; k < x + w; k += 13) oval(g, '#4a4e56', k, y + 2.8, 1, 1);
    }
  }
  // Grime low down, a darker band where the floor's wet and the soot settles, not ruled: blotches.
  for (let i = 0; i < (x1 - x0) / 14; i++) oval(g, 'rgba(0,0,0,.18)', x0 + r() * (x1 - x0), y1 - r() * 60, 10 + r() * 30, 6 + r() * 14);
  streaks(g, x0, x1, y0 + 4, 120, Math.round((x1 - x0) / 30), r);
  g.restore();
  // The lining's top edge torn back unevenly, panel by panel (the rock over it).
  for (let x = x0; x < x1; x += 30 + r() * 40) {
    const h = 6 + r() * 26;
    g.fillStyle = '#121114';
    g.beginPath();
    poly(g, [[x, y0 - 1], [x + 14 + r() * 20, y0 - 1], [x + 10 + r() * 14, y0 + h * 0.4], [x + 4, y0 + h]]);
    g.fill();
  }
}

// A hangar rib: an I-beam column from the floor's back up to the roof, its flange lit on the side toward the mouth.
function rib(g, x, top, bot) {
  ink(g, '#1b1d21', () => g.rect(x - 11, top, 22, bot - top), 1.4);
  g.fillStyle = '#2a2d33';
  g.fillRect(x - 11, top, 4, bot - top);
  g.fillRect(x + 7, top, 4, bot - top);
  line(g, `rgba(${MOONLIT},.22)`, 1, [[x + 10, top], [x + 10, bot]]);
  for (let y = top + 12; y < bot; y += 18) oval(g, '#4a4e56', x, y, 1, 1);
  // Its foot plate on the floor's back edge.
  ink(g, '#24272c', () => g.rect(x - 16, bot - 6, 32, 6), 1.1);
}

// A thin floor (Adrian, Nov 22: thin pieces thinner): a grating top seen narrow, a channel face, a rail on its back edge.
function catwalk(g, x0, x1, y, rail = true) {
  const fb = y - 6;
  const ff = y + 5;
  if (rail) {
    for (let x = x0 + 6; x <= x1 - 4; x += 54) line(g, '#15171a', 2.4, [[x, fb], [x, fb - 32]]);
    line(g, '#15171a', 2.6, [[x0 + 4, fb - 32], [x1 - 4, fb - 32]]);
    line(g, '#15171a', 1.6, [[x0 + 4, fb - 16], [x1 - 4, fb - 16]]);
    line(g, `rgba(${MOONLIT},.22)`, 0.8, [[x0 + 4, fb - 33], [x1 - 4, fb - 33]]);
  }
  g.fillStyle = vgrad(g, fb, ff, [[0, '#28282c'], [1, '#4a484e']]);
  g.fillRect(x0, fb, x1 - x0, ff - fb);
  for (let x = x0 + 2; x < x1; x += 4.5) line(g, 'rgba(0,0,0,.5)', 1, [[x, fb + 1], [x + 1.4, ff - 1]]);
  g.fillStyle = 'rgba(240,226,192,.5)';
  g.fillRect(x0, ff - 1.4, x1 - x0, 1.3);
  ink(g, '#1d1f23', () => g.rect(x0, ff, x1 - x0, 9), 1.2);
  line(g, 'rgba(0,0,0,.5)', 1, [[x0, ff + 5], [x1, ff + 5]]);
  for (let x = x0 + 8; x < x1; x += 20) oval(g, '#4e525a', x, ff + 2.6, 0.9, 0.9);
}
// The low floors in 2.5D: the Drive Room's plate block, its face carried down DEEP, scorch on its top where the fight was.
function lowFloor(g, r, x0, x1, burn = 0) {
  block(g, r, x0, x1, FL, DEEP);
  for (let i = 0; i < burn; i++) oval(g, 'rgba(6,5,5,.35)', x0 + r() * (x1 - x0), FB + 4 + r() * (FF - FB - 6), 14 + r() * 40, 1.5 + r() * 3);
}

// A torn end: bent plate lips curling down off a floor's end, a cut-bright edge with the dull ember of the heat still in it.
function tornEnd(g, r, x, s, top = FB, bot = FF + DEEP) {
  g.fillStyle = '#050505';
  g.fillRect(s > 0 ? x : x - 14, top - 1, 14, bot - top + 2);
  const pts = [[x, top]];
  for (let y = top; y < bot; y += 6 + r() * 8) pts.push([x - s * (2 + r() * 12), y]);
  pts.push([x, bot]);
  ink(g, '#2a2c31', () => poly(g, pts), 1.4);
  line(g, `rgba(${EMBER},.55)`, 1.4, pts.slice(0, -1));
  line(g, 'rgba(255,220,170,.35)', 0.7, pts.slice(0, -1));
  // A lip of the top bent down into the gap.
  const k = Math.min(1, (bot - top) / 90);
  ink(g, '#3a383c', () => poly(g, [[x, top], [x + s * 18 * k, top + 10 * k], [x + s * 22 * k, top + 26 * k], [x + s * 4, FF]]), 1.2);
}

// ---------- The wreckage (mine; nothing a dragon: no head, wing, scale, claw or tooth) ----------

// A riveted plate torn off and driven edge-first into the rock where the lining was ripped away; its torn edge still glowing.
function wedgedPlate(g) {
  const p = [[5238, 618], [5264, 520], [5360, 540], [5344, 642]];
  ink(g, '#3c4048', () => poly(g, p), 1.8);
  g.fillStyle = vgrad(g, 520, 646, [[0, 'rgba(255,150,80,.1)'], [1, 'rgba(0,0,0,.35)']]);
  g.beginPath();
  poly(g, p);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.beginPath();
  poly(g, [[5344, 642], [5360, 540], [5372, 547], [5354, 646]]);
  g.fill();
  for (const [a, b] of [[0.2, 0.15], [0.5, 0.2], [0.8, 0.25], [0.2, 0.85], [0.5, 0.8], [0.8, 0.78]]) {
    const x = p[0][0] + (p[3][0] - p[0][0]) * a + (p[1][0] - p[0][0]) * (1 - b);
    const y = p[0][1] + (p[3][1] - p[0][1]) * a + (p[1][1] - p[0][1]) * (1 - b);
    oval(g, '#555a62', x, y, 1.6, 1.6);
  }
  // Its torn edge, ragged, glowing.
  const edge = [[5264, 520], [5280, 514], [5294, 524], [5312, 516], [5330, 530], [5346, 524], [5360, 540]];
  line(g, '#141518', 4, edge);
  line(g, `rgba(${EMBER},.8)`, 1.8, edge);
  line(g, 'rgba(255,230,180,.6)', 0.8, edge);
  // A bend across it.
  line(g, 'rgba(0,0,0,.45)', 1.4, [[5250, 572], [5352, 592]]);
  line(g, 'rgba(200,205,215,.16)', 1, [[5250, 569], [5352, 589]]);
}
// A jointed strut bent at its knuckle: two box girders, lightening holes, the pin, one end up against the wall.
function strut(g) {
  const knee = [5494, 694];
  const arm = (a, b, w) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    g.save();
    g.translate(a[0], a[1]);
    g.rotate(Math.atan2(dy, dx));
    ink(g, '#2c2f35', () => g.rect(0, -w / 2, L, w), 1.6);
    g.fillStyle = 'rgba(200,205,215,.14)';
    g.fillRect(0, -w / 2, L, 1.6);
    for (let x = 22; x < L - 16; x += 26) oval(g, '#121316', x, 0, 6, w * 0.25);
    g.restore();
  };
  arm([5410, FB - 4], knee, 18);
  arm(knee, [5556, 596], 16);
  oval(g, '#1c1d21', knee[0], knee[1], 13, 13);
  oval(g, '#8a6a34', knee[0], knee[1], 5, 5);
  line(g, INK, 1, [[knee[0] - 4, knee[1]], [knee[0] + 4, knee[1]]]);
  // The snapped end, ragged and hot.
  line(g, `rgba(${EMBER},.6)`, 1.6, [[5550, 590], [5560, 598], [5554, 606], [5564, 612]]);
}
// A drive chain snapped off its sprocket, hanging from the roof truss.
function chain(g, x, top, bot) {
  for (let y = top, i = 0; y < bot; y += 9, i++) {
    const sx = x + Math.sin(y / 60) * 3;
    if (i % 2) oval(g, '#1a1b1f', sx, y, 2.2, 5);
    else {
      g.strokeStyle = '#2c2f35';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(sx, y, 3.5, 5.6, 0, 0, TAU);
      g.stroke();
    }
  }
  // The last link open, a sprocket's broken tooth still on it.
  g.strokeStyle = '#2c2f35';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x + 2, bot + 4, 4, 0.4, TAU - 0.6);
  g.stroke();
  ink(g, '#30333a', () => poly(g, [[x - 6, bot + 10], [x + 8, bot + 8], [x + 4, bot + 22]]), 1);
}
// The burnt-out furnace drum on its side on the floor's back: hoops, char, its end blown open with the last of the heat in it.
function drum(g) {
  const { x0, x1, r } = DRUM;
  const cy = FB - r;
  ink(g, '#4a3c32', () => g.rect(x0, cy - r, x1 - x0, r * 2), 1.6);
  g.fillStyle = vgrad(g, cy - r, cy + r, [[0, 'rgba(150,140,130,.18)'], [0.35, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(x0, cy - r, x1 - x0, r * 2);
  for (const x of [x0 + 16, (x0 + x1) / 2, x1 - 16]) {
    ink(g, '#2a2420', () => g.rect(x - 3, cy - r - 1, 6, r * 2 + 2), 1);
  }
  // Round 2 of /rate: eight even spots read as a pattern; three scorch patches of their own sizes instead.
  for (const [u, v, a, b] of [[0.18, -0.3, 14, 7], [0.52, 0.2, 9, 5], [0.8, -0.1, 18, 9]]) oval(g, 'rgba(8,6,5,.45)', x0 + (x1 - x0) * u, cy + r * v, a, b);
  // The blown end, facing the pit: the dark inside and its glow.
  oval(g, '#5a4a3e', x1, cy, 9, r, 0);
  oval(g, '#0a0605', x1 + 1, cy, 6, r - 4, 0);
  oval(g, `rgba(${EMBER},.55)`, x1 + 1, cy + 6, 4, r * 0.5, 0);
  line(g, `rgba(${EMBER},.7)`, 1.2, [[x1 + 6, cy - r + 4], [x1 + 9, cy - 4], [x1 + 6, cy + r - 4]]);
  // Its cradle.
  ink(g, '#1b1c1f', () => poly(g, [[x0 + 8, FB], [x0 + 14, cy + r - 6], [x0 + 26, FB]]), 1);
}

// ---------- Ends, tops and hung loads (Dec 9, later) ----------

// A floor's clean end. Facing the middle: its side, the front's face carried round the corner (2.5d.md "Making a platform": never a
// plain fill), a sliver of the top running back to it, the lip carried round. Facing away: the face shaded off at the end, no side.
function floorEnd(g, x, s) {
  const show = (x - XC) * s < 0;
  if (!show) {
    g.fillStyle = hgrad(g, x - s * 10, x, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(Math.min(x, x - s * 10), FB, 10, FF + DEEP - FB);
    // Round 2 of /rate: the corner rounded off (the lip curls down over the end), the face's end worn, never a ruled box end.
    g.fillStyle = '#060607';
    g.beginPath();
    poly(g, [[x, FF - 3], [x, FF + 3], [x - s * 4, FF]]);
    g.fill();
    line(g, 'rgba(240,226,192,.35)', 1.1, [[x - s * 7, FF - 1.4], [x - s * 3, FF - 0.6], [x - s * 1, FF + 2]]);
    for (const y of [FF + 14, FF + 38]) line(g, 'rgba(0,0,0,.5)', 1, [[x, y], [x - s * 3, y + 4], [x, y + 9]]);
    return;
  }
  const sw = 9;
  g.save();
  // u 0..1 runs from the front corner back along the side; v down its face.
  g.transform(s * sw, FB - FF, 0, 1, x, FF);
  g.fillStyle = vgrad(g, 0, DEEP, [[0, '#25272c'], [0.4, '#16171b'], [1, '#050506']]);
  g.fillRect(0, 0, 1, DEEP);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(0.6, 0, 0.4, DEEP);
  for (const v of [8, 30, 52]) line(g, 'rgba(150,150,160,.12)', 0.8, [[0.2, v], [0.8, v + 2]]);
  g.restore();
  g.fillStyle = '#4a484c';
  g.beginPath();
  poly(g, [[x, FB], [x + s * sw, FB], [x, FF]]);
  g.fill();
  line(g, 'rgba(240,226,192,.45)', 1.3, [[x, FF - 1], [x + s * sw, FB + 0.5]]);
  line(g, 'rgba(255,255,255,.05)', 2, [[x, FF], [x, FF + DEEP - 6]]);
}

// A thin top seen narrow (a load's or a pallet's), its lip the brightest line, with what's drawn across it.
function thinTop(g, x0, x1, y, c0, c1, marks) {
  const fb = y - 6;
  const ff = y + 5;
  g.fillStyle = vgrad(g, fb, ff, [[0, c0], [1, c1]]);
  g.fillRect(x0, fb, x1 - x0, ff - fb);
  marks?.(fb, ff);
  g.fillStyle = 'rgba(240,226,192,.5)';
  g.fillRect(x0, ff - 1.4, x1 - x0, 1.3);
}
// Its ends rounded off a little (a soft dark bevel, never a ruled box end).
function softEnds(g, x0, x1, t, b) {
  for (const [x, s] of [[x0, 1], [x1, -1]]) {
    g.fillStyle = hgrad(g, x, x + s * 6, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(Math.min(x, x + s * 6), t, 6, b - t);
  }
}

// A trolley on the bridge's foot (or a roof truss), its chain block with his gold and black band, the chain down to a hook at `bot`.
function hoist(g, x, top, bot) {
  ink(g, '#22252a', () => g.rect(x - 15, top, 30, 9), 1.1);
  for (const k of [-9, 9]) oval(g, '#4a4e56', x + k, top + 4.5, 2.2, 2.2);
  ink(g, '#2c2f35', () => g.roundRect(x - 8, top + 9, 16, 22, 3), 1.1);
  g.save();
  g.beginPath();
  g.rect(x - 7, top + 22, 14, 5);
  g.clip();
  g.fillStyle = '#b8923e';
  g.fillRect(x - 7, top + 22, 14, 5);
  g.fillStyle = '#111';
  for (let k = -8; k < 10; k += 6) poly(g, [[x + k, top + 27], [x + k + 3, top + 27], [x + k + 8, top + 22], [x + k + 5, top + 22]]);
  g.fill();
  g.restore();
  line(g, 'rgba(200,205,215,.18)', 0.8, [[x + 6, top + 11], [x + 6, top + 20]]);
  for (let y = top + 33, i = 0; y < bot - 10; y += 8, i++) {
    if (i % 2) oval(g, '#1a1b1f', x, y, 1.8, 4.2);
    else {
      g.strokeStyle = '#30333a';
      g.lineWidth = 1.7;
      g.beginPath();
      g.ellipse(x, y, 3, 4.8, 0, 0, TAU);
      g.stroke();
    }
  }
  ink(g, '#2a2d33', () => g.roundRect(x - 6, bot - 12, 12, 9, 2), 1);
  g.strokeStyle = '#2a2d33';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, bot + 1, 4.5, -0.3, Math.PI + 0.3);
  g.stroke();
}
// A chain or wire leg from a hook down to a lifting point.
function sling(g, a, b, wire = false) {
  line(g, wire ? '#24262b' : '#1a1b1f', wire ? 1.4 : 2, [a, b]);
  line(g, `rgba(${MOONLIT},.14)`, 0.6, [[a[0] + 0.8, a[1]], [b[0] + 0.8, b[1]]]);
}
// A crate (sized to the player: about 52 tall, so a knee-high box is 20-30): boards, a brace, its stencil band.
function crate(g, x, base, w, h) {
  ink(g, '#5a4632', () => g.rect(x, base - h, w, h), 1.3);
  g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(0,0,0,.2)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(x, base - h, w, h);
  for (let y = base - h + 7; y < base - 2; y += 7) line(g, 'rgba(0,0,0,.35)', 0.8, [[x + 1, y], [x + w - 1, y]]);
  line(g, '#3a2c20', 2, [[x + 2, base - 2], [x + w - 2, base - h + 2]]);
  ink(g, '#3a2c20', () => g.rect(x - 1, base - h, w + 2, 3), 0.6);
  g.fillStyle = 'rgba(184,146,62,.55)';
  g.fillRect(x + w * 0.3, base - h * 0.62, w * 0.4, 3);
}

// Over the left drop: a timber pallet of crates on a four-leg chain sling, hung from a roof truss.
function pallet(g) {
  const { x0, x1, y } = HANG.PALLET;
  const cx = (x0 + x1) / 2;
  const hk = y - 76;
  hoist(g, cx, CEIL + 4, hk);
  sling(g, [cx, hk + 4], [x0 + 4, y - 6]);
  sling(g, [cx, hk + 4], [x1 - 4, y - 6]);
  crate(g, x0 + 8, y - 4, 36, 28);
  crate(g, x0 + 50, y - 4, 26, 20);
  crate(g, x1 - 26, y - 4, 20, 16);
  thinTop(g, x0, x1, y, '#4a3a2a', '#6a5440', (fb, ff) => {
    for (let x = x0 + 9; x < x1; x += 13) line(g, 'rgba(0,0,0,.4)', 0.9, [[x, fb + 0.5], [x + 1.5, ff - 0.5]]);
  });
  // The deck boards' faces and the three stringer blocks under them.
  ink(g, '#3a2c20', () => g.rect(x0, y + 5, x1 - x0, 3.5), 0.8);
  for (const x of [x0 + 3, (x0 + x1) / 2 - 7, x1 - 17]) ink(g, '#34281d', () => g.rect(x, y + 8, 14, 10), 0.9);
  ink(g, '#3a2c20', () => g.rect(x0, y + 18, x1 - x0, 3.5), 0.8);
  softEnds(g, x0, x1, y - 6, y + 22);
  sling(g, [cx, hk + 4], [x0 + 9, y + 5]);
  sling(g, [cx, hk + 4], [x1 - 9, y + 5]);
}
// Four drums standing in a cargo net, the net gathered to a ring on the hook; their lids are the floor.
function drumNet(g) {
  const { x0, x1, y } = HANG.DRUMS;
  const cx = (x0 + x1) / 2;
  const ring = y - 66;
  hoist(g, cx, GIRDER[1], ring - 4);
  ink(g, '#2a2d33', () => g.arc(cx, ring, 5, 0, TAU), 1.4);
  sling(g, [cx - 3, ring + 3], [x0 + 3, y - 3]);
  sling(g, [cx + 3, ring + 3], [x1 - 3, y - 3]);
  const cols = ['#5a4632', '#2f3a44', '#7a6230', '#3c4038'];
  const w = (x1 - x0) / 4;
  for (let i = 0; i < 4; i++) {
    const x = x0 + i * w;
    ink(g, cols[i], () => g.rect(x + 1, y, w - 2, 46), 1.2);
    g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(0,0,0,.35)'], [0.35, 'rgba(255,255,255,.06)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x + 1, y, w - 2, 46);
    for (const h of [13, 31]) line(g, 'rgba(0,0,0,.45)', 1.6, [[x + 1, y + h], [x + w - 1, y + h]]);
    oval(g, 'rgba(0,0,0,.25)', x + w * 0.5, y + 22, w * 0.25, 5);
  }
  // His gold and black on the third.
  g.save();
  g.beginPath();
  g.rect(x0 + 2 * w + 1, y + 17, w - 2, 8);
  g.clip();
  g.fillStyle = '#111';
  for (let k = -10; k < w; k += 8) poly(g, [[x0 + 2 * w + k, y + 25], [x0 + 2 * w + k + 4, y + 25], [x0 + 2 * w + k + 12, y + 17], [x0 + 2 * w + k + 8, y + 17]]);
  g.fill();
  g.restore();
  // The lids, seen as the thin top.
  thinTop(g, x0, x1, y, '#3c3a3a', '#5c5856', (fb, ff) => {
    for (let i = 0; i < 4; i++) {
      oval(g, 'rgba(0,0,0,.35)', x0 + i * w + w / 2, (fb + ff) / 2, w / 2 - 3, (ff - fb) / 2 - 1);
      oval(g, 'rgba(200,200,205,.12)', x0 + i * w + w / 2 - 3, fb + 3, w / 4, 1.2);
    }
  });
  // The net over their faces: diamonds of rope, a band round the top and the foot.
  g.save();
  g.beginPath();
  g.rect(x0, y + 4, x1 - x0, 44);
  g.clip();
  for (let k = -50; k < x1 - x0 + 50; k += 15) {
    line(g, 'rgba(52,44,32,.95)', 1.3, [[x0 + k, y + 4], [x0 + k + 40, y + 48]]);
    line(g, 'rgba(52,44,32,.95)', 1.3, [[x0 + k + 40, y + 4], [x0 + k, y + 48]]);
  }
  g.restore();
  line(g, '#3a3024', 2.4, [[x0, y + 5], [x1, y + 5]]);
  line(g, '#3a3024', 2.4, [[x0 + 2, y + 45], [x1 - 2, y + 45]]);
  softEnds(g, x0, x1, y - 6, y + 47);
  sling(g, [cx - 2, ring + 4], [x0 + 8, y + 5]);
  sling(g, [cx + 2, ring + 4], [x1 - 8, y + 5]);
}
// An engine block on the crane's hook: a spreader bar, two chains to its lifting eyes; a bank of finned cylinders, the flywheel housing,
// his band on the sump. Its top is the floor.
function engine(g) {
  const { x0, x1, y } = HANG.ENGINE;
  const cx = (x0 + x1) / 2;
  const bar = y - 48;
  hoist(g, cx, GIRDER[1], bar - 6);
  ink(g, '#2a2d33', () => g.rect(x0 + 12, bar - 4, x1 - x0 - 24, 8), 1.3);
  line(g, 'rgba(200,205,215,.18)', 0.8, [[x0 + 13, bar - 3], [x1 - 13, bar - 3]]);
  for (const x of [x0 + 18, x1 - 18]) {
    sling(g, [x, bar + 4], [x, y - 8]);
    ink(g, '#2a2d33', () => g.arc(x, y - 8, 4, Math.PI, TAU), 1.4);
  }
  // The body under the top.
  ink(g, '#2a2d33', () => g.roundRect(x0, y + 5, x1 - x0, 58, 6), 1.6);
  g.fillStyle = vgrad(g, y + 5, y + 63, [[0, 'rgba(200,205,215,.1)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.beginPath();
  g.roundRect(x0, y + 5, x1 - x0, 58, 6);
  g.fill();
  // Four cylinders with their fins.
  for (let i = 0; i < 4; i++) {
    const cxl = x0 + 10 + i * 19;
    ink(g, '#33363d', () => g.roundRect(cxl, y + 8, 16, 34, 3), 1);
    for (let fy = y + 11; fy < y + 40; fy += 3.5) line(g, 'rgba(0,0,0,.5)', 0.9, [[cxl + 1, fy], [cxl + 15, fy]]);
    line(g, 'rgba(200,205,215,.16)', 0.8, [[cxl + 2, y + 9], [cxl + 2, y + 41]]);
  }
  // The flywheel housing on its right end.
  ink(g, '#30333a', () => g.arc(x1 - 26, y + 34, 22, 0, TAU), 1.4);
  ink(g, '#24262b', () => g.arc(x1 - 26, y + 34, 9, 0, TAU), 1);
  for (let a = 0; a < 6; a++) oval(g, '#555a62', x1 - 26 + Math.cos(a) * 16, y + 34 + Math.sin(a) * 16, 1.2, 1.2);
  // The sump's band, his.
  g.save();
  g.beginPath();
  g.rect(x0 + 8, y + 48, 70, 7);
  g.clip();
  g.fillStyle = '#b8923e';
  g.fillRect(x0 + 8, y + 48, 70, 7);
  g.fillStyle = '#111';
  for (let k = -10; k < 80; k += 9) poly(g, [[x0 + 8 + k, y + 55], [x0 + 12 + k, y + 55], [x0 + 19 + k, y + 48], [x0 + 15 + k, y + 48]]);
  g.fill();
  g.restore();
  // Scorch up its right side from the fight.
  oval(g, 'rgba(6,5,5,.35)', x1 - 10, y + 20, 12, 26);
  thinTop(g, x0, x1, y, '#34373e', '#56585e', (fb, ff) => {
    for (let x = x0 + 14; x < x1; x += 22) oval(g, '#6a6e76', x, (fb + ff) / 2, 1.3, 1.1);
  });
  softEnds(g, x0, x1, y - 6, y + 63);
}
// A riveted steel plate hung level on four chains to a ring, one corner torn off and still hot.
function sheet(g) {
  const { x0, x1, y } = HANG.SHEET;
  const cx = (x0 + x1) / 2;
  const ring = y - 64;
  hoist(g, cx, GIRDER[1], ring - 4);
  ink(g, '#2a2d33', () => g.arc(cx, ring, 5, 0, TAU), 1.4);
  sling(g, [cx - 3, ring + 3], [x0 + 4, y - 6]);
  sling(g, [cx + 3, ring + 3], [x1 - 4, y - 6]);
  thinTop(g, x0, x1, y, '#3c4450', '#5e6672', (fb, ff) => {
    for (let x = x0 + 8; x < x1 - 6; x += 12) oval(g, '#78808c', x, fb + 2.5, 0.9, 0.8);
  });
  // Its face, the torn corner at the right.
  const f = [[x0, y + 5], [x1 - 14, y + 5], [x1 - 6, y + 9], [x1 - 12, y + 14], [x0, y + 14]];
  ink(g, '#2c323a', () => poly(g, f), 1.1);
  for (let x = x0 + 8; x < x1 - 18; x += 12) oval(g, '#5a606a', x, y + 9.5, 0.9, 0.9);
  line(g, `rgba(${EMBER},.6)`, 1.2, [[x1 - 14, y + 5], [x1 - 6, y + 9], [x1 - 12, y + 14]]);
  softEnds(g, x0, x1 - 8, y - 6, y + 14);
  sling(g, [cx - 2, ring + 4], [x0 + 9, y + 5]);
  sling(g, [cx + 2, ring + 4], [x1 - 20, y + 5]);
}
// Over the right drop: an I-beam on two wire slings choked round it, his paint on its end.
function ibeam(g) {
  const { x0, x1, y } = HANG.BEAM;
  const cx = (x0 + x1) / 2;
  const hk = y - 86;
  hoist(g, cx, GIRDER[1], hk);
  const at = [x0 + 24, x1 - 24];
  for (const x of at) sling(g, [cx, hk + 4], [x, y - 6], true);
  // The web and the bottom flange under the top flange, stiffeners on the web.
  ink(g, '#262a30', () => g.rect(x0 + 2, y + 5, x1 - x0 - 4, 14), 1);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0 + 2, y + 5, x1 - x0 - 4, 4);
  for (let x = x0 + 16; x < x1 - 8; x += 22) line(g, '#1a1c20', 2.2, [[x, y + 6], [x, y + 18]]);
  ink(g, '#30353c', () => g.rect(x0, y + 19, x1 - x0, 5), 1);
  thinTop(g, x0, x1, y, '#353a42', '#585e66');
  // Gold and black on its right end.
  g.save();
  g.beginPath();
  g.rect(x1 - 14, y - 6, 14, 30);
  g.clip();
  g.fillStyle = '#b8923e';
  g.fillRect(x1 - 14, y - 6, 14, 30);
  g.fillStyle = '#111';
  for (let k = -24; k < 30; k += 10) poly(g, [[x1 - 14 + k, y + 24], [x1 - 9 + k, y + 24], [x1 + 1 + k, y - 6], [x1 - 4 + k, y - 6]]);
  g.fill();
  g.restore();
  softEnds(g, x0, x1, y - 6, y + 24);
  // The wire choked round it, in front.
  for (const x of at) {
    ink(g, '#1e2024', () => g.rect(x - 3, y - 6, 6, 31), 0.9);
    sling(g, [cx, hk + 4], [x + 2, y + 5], true);
  }
}

// The crane's bridge: hung from the trusses inside, out through the mouth on the portal to the tower; a box girder with its web
// panels under the walkway, his band at its middle, the trolleys' rail on its foot. Its left end torn off and hanging.
function bridge(g) {
  const { x0, x1, y } = HANG.HIGH;
  const [t, b] = GIRDER;
  for (let x = x0 + 70; x < MOUTH - 20; x += 170) {
    line(g, '#141518', 3, [[x, CEIL + 4], [x, y - 6]]);
    line(g, `rgba(${MOONLIT},.12)`, 0.8, [[x + 1.5, CEIL + 4], [x + 1.5, y - 6]]);
  }
  ink(g, '#1d2025', () => g.rect(x0, t, x1 - x0, b - t), 1.4);
  g.fillStyle = vgrad(g, t, b, [[0, 'rgba(200,205,215,.12)'], [0.35, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(x0, t, x1 - x0, b - t);
  for (let x = x0 + 34; x < x1 - 10; x += 58) {
    line(g, '#121316', 2.2, [[x, t + 2], [x, b - 2]]);
    line(g, 'rgba(200,205,215,.1)', 0.8, [[x + 2, t + 2], [x + 2, b - 2]]);
    for (let yy = t + 5; yy < b - 3; yy += 6) oval(g, '#4a4e56', x - 4, yy, 0.8, 0.8);
  }
  g.save();
  g.beginPath();
  g.rect(5400, t + 6, 90, 12);
  g.clip();
  g.fillStyle = '#b8923e';
  g.fillRect(5400, t + 6, 90, 12);
  g.fillStyle = '#111';
  for (let k = -12; k < 100; k += 12) poly(g, [[5400 + k, t + 18], [5406 + k, t + 18], [5418 + k, t + 6], [5412 + k, t + 6]]);
  g.fill();
  g.restore();
  line(g, '#15171a', 4, [[x0 + 4, b + 2], [x1, b + 2]]);
  catwalk(g, x0, x1, y);
  // The torn end, bent down off it, its grating hanging (where the fight went through it).
  const p = [[x0, y - 6], [x0, b], [x0 - 52, y + 96], [x0 - 66, y + 88]];
  ink(g, '#2a2a2e', () => poly(g, p), 1.4);
  for (let k = 0.15; k < 1; k += 0.15) line(g, 'rgba(0,0,0,.5)', 1, [[x0 - 66 * k, y - 6 + 94 * k], [x0 - 52 * k + 2, b + 60 * k]]);
  line(g, `rgba(${EMBER},.6)`, 1.4, [[x0 - 52, y + 96], [x0 - 58, y + 100], [x0 - 66, y + 88]]);
  line(g, `rgba(${EMBER},.5)`, 1.2, [[x0, t], [x0 + 3, t + 8], [x0, b]]);
}

// The crane tower outside the mouth: two chords braced in X from the runway to its head, its landings either side, the jib out over the
// runway's torn gap.
function tower(g) {
  const { x0, x1, top } = TOWER;
  const bot = FB;
  for (const x of [x0 + 8, x1 - 8]) {
    ink(g, '#17191c', () => g.rect(x - 5, top, 10, bot - top), 1.3);
    line(g, `rgba(${MOONLIT},.3)`, 1, [[x + 4, top], [x + 4, bot]]);
  }
  for (let y = top; y < bot - 20; y += 58) {
    line(g, '#17191c', 2.6, [[x0 + 10, y], [x1 - 10, y + 58]]);
    line(g, '#17191c', 2.6, [[x1 - 10, y], [x0 + 10, y + 58]]);
    line(g, '#1d2024', 3, [[x0 + 8, y], [x1 - 8, y]]);
  }
  const jy = JIB.y;
  line(g, '#15171a', 5, [[JIB.x0, jy], [JIB.x1, jy]]);
  line(g, '#15171a', 3, [[JIB.x0, jy - 22], [x0 + 20, top - 16]]);
  line(g, '#15171a', 3, [[x1 - 10, top - 16], [JIB.x1 - 10, jy - 6]]);
  for (let x = JIB.x0 + 20; x < JIB.x1 - 20; x += 34) line(g, '#15171a', 1.6, [[x, jy], [x + 17, jy - 16]]);
  line(g, `rgba(${MOONLIT},.35)`, 1, [[JIB.x0, jy - 2.5], [JIB.x1, jy - 2.5]]);
  ink(g, '#22252a', () => g.rect(JIB.x0 - 6, jy - 30, 40, 30), 1.4);
  ink(g, '#1b1d21', () => g.rect(x0 - 4, top - 26, x1 - x0 + 8, 16), 1.4);
  ink(g, '#24272c', () => g.rect(HOOK - 16, jy + 2, 32, 12), 1.2);
  oval(g, '#4a4e56', HOOK - 9, jy + 8, 2.4, 2.4);
  oval(g, '#4a4e56', HOOK + 9, jy + 8, 2.4, 2.4);
  // The landings on their brackets off the chords.
  for (const f of HANG.TOWER) {
    const left = f.x1 <= x0 + 1;
    const cx = left ? x0 + 4 : x1 - 4;
    const ox = left ? f.x0 + 12 : f.x1 - 12;
    line(g, '#15171a', 3, [[ox, f.y + 14], [cx, f.y + 44]]);
    catwalk(g, f.x0, left ? x0 + 4 : f.x1, f.y);
  }
  g.save();
  g.beginPath();
  g.rect(x0, bot - 26, x1 - x0, 20);
  g.clip();
  g.fillStyle = '#b8923e';
  g.fillRect(x0, bot - 26, x1 - x0, 20);
  g.fillStyle = '#111';
  for (let k = x0 - 30; k < x1; k += 16) poly(g, [[k, bot - 6], [k + 8, bot - 6], [k + 28, bot - 26], [k + 20, bot - 26]]);
  g.fill();
  g.restore();
}

// The night past the mouth (baked once): the sky, its stars, the moon, the range across the valley, the cloud sea under the runway.
function paintSky(g, r) {
  const [x0, y0, w, h] = [SKY_X, BOX[1], BOX[0] + BOX[2] - SKY_X, BOX[3]];
  g.fillStyle = vgrad(g, y0, CLOUD, [[0, '#070d1a'], [0.55, '#111a30'], [1, '#22304e']]);
  g.fillRect(x0, y0, w, h);
  for (let i = 0; i < 90; i++) oval(g, `rgba(220,228,255,${(0.25 + r() * 0.6).toFixed(2)})`, x0 + r() * w, y0 + r() * 420, 0.5 + r() * 0.6, 0.5 + r() * 0.6);
  glow(g, '170,186,230', MOON[0], MOON[1], 90, 0.28, 90);
  oval(g, '#e8ecf6', MOON[0], MOON[1], 15, 15);
  oval(g, 'rgba(160,170,190,.35)', MOON[0] + 4, MOON[1] - 3, 4, 3);
  oval(g, 'rgba(160,170,190,.3)', MOON[0] - 5, MOON[1] + 5, 3, 2.4);
  // The range across the valley, two layers, the moon on the near one's crests.
  const range = (base, amp, col, seed, lit) => {
    const rr = seeded(seed);
    const pts = [[x0, CLOUD + 20]];
    let y = base;
    for (let x = x0; x <= x0 + w + 20; x += 18 + rr() * 26) {
      y = Math.max(base - amp, Math.min(base + amp * 0.3, y + (rr() - 0.5) * amp * 0.5));
      pts.push([x, y]);
    }
    pts.push([x0 + w + 20, CLOUD + 20]);
    g.fillStyle = col;
    g.beginPath();
    poly(g, pts);
    g.fill();
    if (lit) line(g, `rgba(${MOONLIT},.2)`, 1, pts.slice(1, -1));
  };
  range(610, 120, '#141c30', 31, false);
  range(680, 90, '#0e1424', 37, true);
  // Haze lying on the cloud sea's far edge.
  g.fillStyle = vgrad(g, CLOUD - 60, CLOUD + 20, [[0, 'rgba(40,54,86,0)'], [1, 'rgba(40,54,86,.9)']]);
  g.fillRect(x0, CLOUD - 60, w, 80);
  // The cloud sea: its body, billows lit on their crowns, darker down to the bottom.
  g.fillStyle = vgrad(g, CLOUD, y0 + h, [[0, '#2e3a58'], [1, '#1a2238']]);
  g.fillRect(x0, CLOUD, w, y0 + h - CLOUD);
  for (let row = 0; row < 3; row++) {
    const by = CLOUD + 8 + row * 70;
    const sz = 0.8 + row * 0.45;
    for (let x = x0 - 20; x < x0 + w + 40; x += (26 + r() * 40) * sz) {
      const rx = (30 + r() * 40) * sz;
      const ry = rx * (0.38 + r() * 0.2);
      const y = by + (r() - 0.5) * 12;
      g.fillStyle = vgrad(g, y - ry, y + ry, [[0, `rgb(${70 + row * 8},${82 + row * 8},${112 + row * 8})`], [0.6, `rgb(${42 + row * 4},${52 + row * 4},${80 + row * 4})`], [1, 'rgb(30,38,60)']]);
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, TAU);
      g.fill();
    }
  }
}
// A fog strip over the cloud tops, drifting (baked once, scrolled live).
function fogStrip() {
  const c = canvas(1024, 120);
  const g = c.getContext('2d');
  const r = seeded(1818);
  for (let x = 0; x < 1024; x += 30 + r() * 50) {
    for (const dx of [0, -1024, 1024]) glow(g, '120,136,170', x + dx, 60 + (r() - 0.5) * 40, 70 + r() * 110, 0.12 + r() * 0.14, 14 + r() * 16);
  }
  return c;
}


// ---------- The hall (baked) ----------

function paintBack(g, r) {
  const x1 = MOUTH;
  const bot = BOX[1] + BOX[3];
  g.save();
  g.beginPath();
  g.rect(TORN.x, BOX[1], x1 - TORN.x, bot - BOX[1]);
  g.clip();
  // The cut rock over the roof; the lining from just under the trusses down past the floors into every drop.
  // Round 2 of /rate: from the bridge the camera shows two thirds vault; the rock a step lighter, its facets catching the moon.
  rockMass(g, r, TORN.x, x1 + 40, BOX[1], LINE_TOP + 20, '#1b1a1f', 1.2);
  // A cable tray run along the rock on its brackets, and the roof's rock bolts in rows.
  for (let x = TORN.x + 40; x < x1; x += 120) line(g, '#0e0f11', 2, [[x, TRUSS - 6], [x + 6, TRUSS - 70]]);
  ink(g, '#1c1e22', () => g.rect(TORN.x + 30, TRUSS - 82, x1 - TORN.x - 30, 12), 1.2);
  line(g, `rgba(${MOONLIT},.16)`, 1, [[TORN.x + 30, TRUSS - 82], [x1, TRUSS - 82]]);
  for (let x = TORN.x + 60; x < x1; x += 90) for (const y of [TRUSS - 150, TRUSS - 260]) oval(g, '#2e2d33', x + ((y / 10) % 2) * 45, y, 2.2, 2.2);
  lining(g, r, TORN.x + 30, x1, LINE_TOP, SHAFT);
  // Down the drops the lining goes into the dark: one sheet across the whole hall, so it stops on no edge (2.5d.md 6).
  g.fillStyle = vgrad(g, FB + 4, SHAFT, [[0, 'rgba(4,4,5,0)'], [0.4, 'rgba(4,4,5,.75)'], [1, 'rgba(4,4,5,1)']]);
  g.fillRect(TORN.x, FB + 4, x1 - TORN.x, SHAFT - FB - 4);
  g.fillStyle = '#040405';
  g.fillRect(TORN.x, SHAFT, x1 - TORN.x, bot - SHAFT);
  g.fillStyle = '#16181c';
  g.fillRect(TORN.x + 30, LINE_TOP - 6, x1 - TORN.x - 30, 8);
  line(g, `rgba(${MOONLIT},.2)`, 1, [[TORN.x + 30, LINE_TOP - 6], [x1, LINE_TOP - 6]]);
  {
    const { x0, x1: gx, y0, y1 } = GOUGE;
    const pts = [[x0 + 10, y1], [x0, y0 + 96], [x0 + 22, y0 + 70], [x0 + 18, y0 + 30], [x0 + 64, y0 + 14], [x0 + 92, y0 + 26], [x0 + 128, y0], [gx - 36, y0 + 20], [gx - 12, y0 + 58], [gx, y0 + 104], [gx - 20, y0 + 132], [gx - 6, y1]];
    g.save();
    g.beginPath();
    poly(g, pts);
    g.clip();
    rockMass(g, r, x0 - 10, gx + 10, y0 - 10, y1 + 10, '#3a2e26', 0.3);
    g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(90,40,20,.25)']]);
    g.fillRect(x0 - 10, y0 - 10, gx - x0 + 20, y1 - y0 + 20);
    g.restore();
    line(g, '#2e3238', 4, pts);
    line(g, `rgba(${EMBER},.45)`, 1.3, pts);
    soot(g, (x0 + gx) / 2, y0 + 20, 200, 110);
    // Round 1 of /rate (Dec 9, later): it was the biggest, brightest thing mid-arena; smaller and duller, clear of the drums.
    g.save();
    g.translate(5326, 574);
    g.scale(0.68, 0.68);
    g.translate(-5300, -580);
    wedgedPlate(g);
    g.restore();
  }
  // Scorch: up the wall over the broken deck and the drum, along the roof.
  soot(g, 5260, 640, 300, 110);
  soot(g, DRUM.x1, FB - 50, 90, 70);
  // The ribs, each on a floor (none in the gouge, none over a drop), the roof trusses on them.
  for (const x of [TORN.x + 70, 5100, 5480, 5740]) rib(g, x, CEIL, FB);
  g.fillStyle = '#0c0d0f';
  g.fillRect(TORN.x, TRUSS - 6, x1 - TORN.x + 6, 10);
  g.fillRect(TORN.x, CEIL - 6, x1 - TORN.x + 6, 10);
  line(g, `rgba(${MOONLIT},.18)`, 1, [[TORN.x, CEIL + 3], [x1, CEIL + 3]]);
  for (let x = TORN.x; x < x1; x += 44) {
    if (x > 5200 && x < 5420) continue;
    line(g, '#0c0d0f', 3, [[x, CEIL], [x + 22, TRUSS], [x + 44, CEIL]]);
  }
  line(g, '#0c0d0f', 4, [[5200, CEIL], [5236, CEIL + 40], [5228, CEIL + 64]]);
  line(g, '#0c0d0f', 4, [[5420, TRUSS], [5404, CEIL + 30]]);
  // The snapped drive chain over the left drop.
  chain(g, 5005, CEIL + 4, 600);
  g.restore();

  // The tool loft on the left wall, on its brackets, over the way in (the way on: his elevator door to come).
  cagedLamp(g, LAMPS[0][0], LAMPS[0][1]);
  {
    const { x0, x1: lx, y } = HANG.LOFT;
    for (const x of [x0 + 14, lx - 14]) line(g, '#15171a', 3, [[x, y + 14], [TORN.x + 34, y + 64]]);
    catwalk(g, x0, lx, y);
  }
  // The side quest's hatch in the back wall (the Scrapyard, not built): shut, its wheel, its frame.
  {
    const { x, y } = SIDE_HATCH;
    const b = y + ROOM_BACK - 4;
    ink(g, '#1d1f23', () => g.roundRect(x - 22, b - 58, 44, 58, 8), 1.6);
    ink(g, '#2c2f35', () => g.roundRect(x - 17, b - 53, 34, 50, 6), 1.2);
    g.strokeStyle = '#8a6a34';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, b - 28, 8, 0, TAU);
    g.moveTo(x - 8, b - 28);
    g.lineTo(x + 8, b - 28);
    g.moveTo(x, b - 36);
    g.lineTo(x, b - 20);
    g.stroke();
    for (const k of [-1, 1]) ink(g, '#14151a', () => g.rect(x + k * 19 - 2, b - 48, 4, 10), 0.8);
  }
  for (const [x, y] of LAMPS.slice(1)) cagedLamp(g, x, y);
  strut(g);
  drum(g);

  // The floors: the ledge in, the main floor's three pieces; the supports under them down into the dark.
  for (const x of [4745, 5175, 5465, 5715]) {
    ink(g, '#0d0e10', () => g.rect(x - 7, FF + DEEP, 14, SHAFT - FF - DEEP), 1);
    line(g, `rgba(${MOONLIT},.06)`, 1, [[x + 5, FF + DEEP], [x + 5, SHAFT]]);
  }
  lowFloor(g, r, HANG.E.x0, HANG.E.x1, 2);
  lowFloor(g, r, HANG.P1.x0, HANG.P1.x1, 8);
  lowFloor(g, r, HANG.P2.x0, HANG.P2.x1, 14);
  lowFloor(g, r, HANG.P3.x0, HANG.P3.x1, 4);
  // Cut marks across the first piece's top by the broken deck: straight, a torch's.
  for (const [a, b] of [[5226, 5272], [5240, 5276], [5252, 5274]]) line(g, `rgba(${EMBER},.35)`, 1, [[a, FB + 4], [b, FF - 3]]);
  // The broken deck's lips torn, and the right piece's; the rest clean ends.
  floorEnd(g, HANG.E.x1, 1);
  floorEnd(g, HANG.P1.x0, -1);
  tornEnd(g, r, HANG.P1.x1, 1);
  tornEnd(g, r, HANG.P2.x0, -1);
  floorEnd(g, HANG.P2.x1, 1);
  floorEnd(g, HANG.P3.x0, -1);
  tornEnd(g, r, HANG.P3.x1, 1);
  // Down each drop: a girder across far below, and a glow a long way under that.
  for (const [a, b] of HOLES) {
    const m = (a + b) / 2;
    line(g, '#0f0e0f', 6, [[a + 4, FF + 150], [b - 4, FF + 166]]);
    line(g, `rgba(${EMBER},.16)`, 1, [[a + 4, FF + 154], [b - 4, FF + 170]]);
    glow(g, '255,120,50', m, 1030, Math.min(70, (b - a) / 2), 0.45, 120);
  }

  // Out of the mouth: the rock over it, the portal column, the cliff under the runway's first stretch.
  {
    const P = MOUTH;
    const lip = [[P - 20, CEIL + 12], [P + 40, CEIL - 4], [P + 90, CEIL - 30], [P + 130, CEIL - 70], [P + 170, CEIL - 96], [P + 220, CEIL - 150], [P + 250, BOX[1]]];
    g.fillStyle = '#100f12';
    g.beginPath();
    poly(g, [[P - 20, BOX[1]], ...lip]);
    g.fill();
    g.save();
    g.beginPath();
    poly(g, [[P - 20, BOX[1]], ...lip]);
    g.clip();
    rockMass(g, seeded(77), P - 20, P + 260, BOX[1], CEIL + 20, '#121114', 1);
    g.restore();
    line(g, `rgba(${MOONLIT},.35)`, 1.4, lip.slice(0, -1));
    // The cliff's edge under the runway's first stretch, falling away left into the right drop's dark as it goes down.
    const R0 = HANG.RUN[0].x0;
    const edge = [[P + 10, FF + DEEP], [P - 4, FF + 140], [P + 14, FF + 210], [P - 10, FF + 300], [P - 26, bot]];
    g.save();
    g.beginPath();
    poly(g, [[R0, FF + DEEP], ...edge, [R0, bot]]);
    g.clip();
    rockMass(g, seeded(91), R0, P + 30, FF + DEEP, bot, '#17161b', 1.4);
    g.fillStyle = hgrad(g, R0, P + 20, [[0, 'rgba(3,3,4,.9)'], [1, 'rgba(3,3,4,0)']]);
    g.fillRect(R0, FF + DEEP, P + 20 - R0, bot - FF - DEEP);
    g.restore();
    line(g, `rgba(${MOONLIT},.45)`, 1.6, edge);
    ink(g, '#1b1d22', () => g.rect(P - 22, CEIL - 10, 34, FB - CEIL + 10), 1.6);
    g.fillStyle = hgrad(g, P - 22, P + 12, [[0, 'rgba(0,0,0,.3)'], [0.7, 'rgba(0,0,0,0)'], [1, `rgba(${MOONLIT},.25)`]]);
    g.fillRect(P - 22, CEIL - 10, 34, FB - CEIL + 10);
    for (let y = CEIL + 6; y < FB; y += 16) oval(g, '#4a4e56', P - 5, y, 1, 1);
    ink(g, '#1b1d22', () => g.rect(P - 40, CEIL - 14, 70, 16), 1.4);
    g.save();
    g.beginPath();
    g.rect(P - 22, FB - 40, 34, 34);
    g.clip();
    g.fillStyle = '#b8923e';
    g.fillRect(P - 22, FB - 40, 34, 34);
    g.fillStyle = '#111';
    for (let k = -40; k < 40; k += 12) poly(g, [[P - 22 + k, FB - 6], [P - 16 + k, FB - 6], [P + 8 + k, FB - 40], [P + 2 + k, FB - 40]]);
    g.fill();
    g.restore();
  }
  // The runway's trestle: legs down into the cloud, braced, their moon side lit.
  for (const x of [6020, 6150, 6280, 6430, 6570]) {
    ink(g, '#0f1013', () => poly(g, [[x - 7, FF + 20], [x + 7, FF + 20], [x + 16, bot], [x - 2, bot]]), 1.2);
    line(g, `rgba(${MOONLIT},.25)`, 1, [[x + 6, FF + 22], [x + 15, bot]]);
  }
  for (const [a, b] of [[6020, 6150], [6150, 6280], [6430, 6570]]) {
    for (let y = FF + 30; y < bot - 40; y += 110) {
      line(g, '#0f1013', 2.2, [[a + 4, y], [b, y + 100]]);
      line(g, '#0f1013', 2.2, [[b, y], [a + 4, y + 100]]);
    }
  }
  // Inside the mouth the runway is the hall's floor, its face as deep as the others'; out past it, a thin deck on its trestle.
  lowFloor(g, r, HANG.RUN[0].x0, MOUTH + 10, 0);
  for (const f of HANG.RUN) block(g, r, f.x0, f.x1, FL, 22);
  floorEnd(g, HANG.RUN[0].x0, -1);
  for (const f of HANG.RUN) for (let x = f.x0 + 30; x < f.x1 - 10; x += 70) oval(g, '#3a2420', x, FF - 2, 2.2, 1.4);
  tornEnd(g, r, HANG.RUN[0].x1, 1, FB, FF + 22);
  tornEnd(g, r, HANG.RUN[1].x0, -1, FB, FF + 22);
  line(g, '#141518', 5, [[HANG.RUN[0].x1 - 10, FF + 20], [HANG.RUN[0].x1 + 30, FF + 120], [HANG.RUN[0].x1 + 20, FF + 170]]);
  tower(g);

  // The crane's bridge across the top, its lamps, the loads hanging off it (and the pallet off a truss).
  bridge(g);
  for (const [x, y, top] of HANGING) hangLamp(g, x, top, y);
  pallet(g);
  drumNet(g);
  engine(g);
  sheet(g);
  ibeam(g);

  // The torn end wall (over the Sorting Line's own section): the hole's ragged head, brick and plate hanging into it; the plate driven
  // through, bent over the sill, its back the two ramps you walk.
  {
    const x = TORN.x;
    const teeth = [[x - 8, TORN.head], [x - 2, TORN.head + 14], [x + 6, TORN.head + 6], [x + 14, TORN.head + 22], [x + 22, TORN.head + 8], [x + 30, TORN.head + 16], [x + 36, TORN.head]];
    g.fillStyle = '#0d0a09';
    g.beginPath();
    poly(g, [[x - 8, TORN.head - 4], ...teeth, [x + 36, TORN.head - 4]]);
    g.fill();
    line(g, `rgba(${EMBER},.4)`, 1.2, teeth);
    // The hole's sides, down to the floor: ragged brick ends.
    for (const [sx, s] of [[x - 2, -1], [x + 32, 1]]) {
      for (let y = TORN.head; y < FB; y += 9) g.fillRect(sx + (((y / 9) | 0) % 2 ? s * 4 : 0), y, 6, 9);
    }
    // The plate: its top seen along the ramps (2.5D, thin), its torn face, rivets, its glowing edge.
    const top = PLATE.map(([px, py, w, ramp]) => [[px, py], [px + w, py + ramp]]).flat();
    const back2 = top.map(([px, py]) => [px, py - 5]);
    const front2 = top.map(([px, py]) => [px, py + 5]);
    ink(g, '#2c2f35', () => poly(g, [...back2, ...front2.slice().reverse()]), 1.4);
    g.fillStyle = 'rgba(200,205,215,.16)';
    g.beginPath();
    poly(g, [...back2, ...top.slice().reverse()]);
    g.fill();
    ink(g, '#1d1f23', () => poly(g, [...front2, ...front2.slice().reverse().map(([px, py]) => [px, py + 12])]), 1.2);
    for (let k = 0; k < top.length - 1; k++) {
      const [[ax, ay], [bx, by]] = [top[k], top[k + 1]];
      for (let u = 0.2; u < 1; u += 0.3) oval(g, '#555a62', ax + (bx - ax) * u, ay + (by - ay) * u + 9, 1.3, 1.3);
    }
    line(g, `rgba(${EMBER},.55)`, 1.3, front2.map(([px, py]) => [px, py + 12]));
  }
}


// ---------- The light (War Room light: a light map multiplied over everyone, the light in the air added behind them) ----------

function paintLight(g) {
  g.beginPath();
  g.rect(TORN.x, BOX[1], BOX[0] + BOX[2] - TORN.x, BOX[3]);
  g.clip();
  // The cool dark of the hall; outside, the moon.
  g.fillStyle = 'rgb(82,86,108)';
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  g.fillStyle = hgrad(g, MOUTH - 520, MOUTH + 40, [[0, 'rgba(150,170,215,0)'], [1, 'rgba(150,170,215,1)']]);
  g.fillRect(MOUTH - 520, BOX[1], 560, BOX[3]);
  g.fillStyle = `rgb(${MOONLIT})`;
  g.fillRect(MOUTH + 40, BOX[1], BOX[0] + BOX[2] - MOUTH - 40, BOX[3]);
  g.globalCompositeOperation = 'lighter';
  // The moon in through the mouth, laid along the floors.
  cone(g, MOONLIT, MOUTH + 120, 120, 80, FL, 900, 0.35);
  glow(g, MOONLIT, MOUTH - 120, FL - 40, 360, 0.35, 160);
  for (const [x, y, fl] of LAMPS) cagedLight(g, x, y, fl, 1.2);
  for (const [x, y, , fl] of HANGING) hangLight(g, x, y, fl, 1.1);
  glow(g, MOONLIT, MOUTH - 200, FL - 6, 420, 0.5, 30);
  // Along the bridge, the moon off the mouth and a lift of light so its walkway reads up there.
  glow(g, MOONLIT, MOUTH - 300, HANG.HIGH.y, 600, 0.3, 40);
  // The moon up under the roof from the mouth, fading into the hall.
  glow(g, MOONLIT, MOUTH - 100, TRUSS - 60, 900, 0.32, 260);
  glow(g, '255,200,140', 5200, HANG.HIGH.y - 10, 420, 0.18, 30);
  // The embers' warmth: round the drum's mouth, the wedged plate, the strut's knee, up out of the broken deck's hole, the bridge's end.
  glow(g, EMBER, DRUM.x1 + 10, FL - DRUM.r, 110, 0.55, 80);
  glow(g, EMBER, 5326, 540, 110, 0.28, 80);
  glow(g, EMBER, 5492, 690, 90, 0.35, 70);
  glow(g, EMBER, (HANG.P1.x1 + HANG.P2.x0) / 2, FL + 10, 160, 0.5, 90);
  glow(g, EMBER, HANG.HIGH.x0 - 40, HANG.HIGH.y + 80, 90, 0.35, 90);
  glow(g, '255,200,140', (HANG.PALLET.x0 + HANG.PALLET.x1) / 2, HANG.PALLET.y - 20, 120, 0.3, 50);
  // The Sorting Line's lamps in through the torn hole.
  glow(g, '255,190,130', TORN.x, (TORN.head + FL) / 2, 160, 0.6, 90);
  for (const [a, b] of HOLES) glow(g, '255,120,50', (a + b) / 2, FL + 120, Math.min(120, b - a), 0.4, 200);
  g.globalCompositeOperation = 'source-over';
  // Under the floors it goes to the drops' dark, thinning out over the cliff's edge past the mouth; each hung thing's shade on the wall
  // under it.
  {
    const w = MOUTH + 20 - TORN.x;
    const fade = (y0, h, a0, a1) => {
      g.fillStyle = vgrad(g, y0, y0 + h, [[0, `rgba(20,18,18,${a0})`], [1, `rgba(20,18,18,${a1})`]]);
      g.fillRect(TORN.x, y0, w - 160, h);
      for (let i = 0; i < 16; i++) {
        g.globalAlpha = 1 - i / 16;
        g.fillRect(TORN.x + w - 160 + i * 10, y0, 10, h);
      }
      g.globalAlpha = 1;
    };
    fade(FF + DEEP - 10, 130, 0, 1);
    fade(FF + DEEP + 120, BOX[1] + BOX[3] - FF - DEEP - 120, 1, 1);
  }
  const shade = (f, d) => {
    g.fillStyle = vgrad(g, f.y + d, f.y + d + 70, [[0, 'rgba(12,12,22,.55)'], [1, 'rgba(12,12,22,0)']]);
    g.fillRect(f.x0 - 6, f.y + d, f.x1 - f.x0 + 12, 70);
  };
  shade(HANG.LOFT, 14);
  shade(HANG.HIGH, GIRDER[1] - HANG.HIGH.y);
  LOADS.forEach((f, i) => shade(f, LOAD_DEEP[i]));
  for (const f of HANG.TOWER) shade(f, 14);
}
function paintAir(g) {
  g.beginPath();
  g.rect(TORN.x, BOX[1], MOUTH + 200 - TORN.x, BOX[3]);
  g.clip();
  cone(g, MOONLIT, MOUTH + 120, 160, 60, FL, 700, 0.08);
  for (const [x, y, fl] of LAMPS) cone(g, '255,196,126', x, y + 8, 10, fl, 90, 0.1);
  for (const [x, y, , fl] of HANGING) cone(g, '255,190,120', x, y + 10, 14, fl, 30 + (fl - y) * 0.42, 0.16);
  glow(g, EMBER, 5300, 560, 200, 0.12, 140);
  glow(g, EMBER, DRUM.x1, FL - 40, 120, 0.12, 90);
}

// ---------- Live ----------

// Behind everyone. seen: what the camera sees; q: the sharpness; ms: the room's clock in ms.
export function drawHangar(g, seen, camp, q, ms) {
  if (seen.l + seen.w < TORN.x - 60) return;
  if (!sky) sky = bake(1, [SKY_X, BOX[1], BOX[0] + BOX[2] - SKY_X, BOX[3]], paintSky, 1813);
  if (back?.px !== q) back = bake(q, BOX, paintBack);
  if (!lightMap) lightMap = bake(0.4, BOX, paintLight);
  if (!air) air = bake(0.25, BOX, paintAir);
  fog ??= fogStrip();
  if (seen.l + seen.w > SKY_X) {
    blit(g, sky);
    g.save();
    g.beginPath();
    g.rect(SKY_X, BOX[1], BOX[0] + BOX[2] - SKY_X, BOX[3]);
    g.clip();
    const off = ((ms * 0.006) % 1024 + 1024) % 1024;
    for (let x = SKY_X - off; x < BOX[0] + BOX[2]; x += 1024) g.drawImage(fog, x, CLOUD - 70, 1024, 120);
    g.restore();
  }
  blit(g, back);
  g.globalCompositeOperation = 'lighter';
  blit(g, air);
  // Embers: rising off what's still hot, drifting toward the mouth, fading; a halo on the brightest.
  for (let i = 0; i < 28; i++) {
    const [ex, ey] = EMBERS[i % EMBERS.length];
    const per = 2600 + (i % 7) * 410;
    const u = ((ms + i * 733) % per) / per;
    const x = ex + (((i * 0.618) % 1) - 0.5) * 30 + u * (40 + (i % 3) * 20) + Math.sin(u * 9 + i) * 5;
    const y = ey - u * (90 + (i % 4) * 30);
    const a = (1 - u) * (u < 0.1 ? u * 10 : 1);
    glow(g, EMBER, x, y, 5, a * 0.5);
    g.globalAlpha = a;
    g.fillStyle = i % 3 ? '#ffb060' : '#ffe0a0';
    g.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // A thin wisp off the drum and up out of the broken deck's hole (Adrian: no big smoke).
  for (const [wx, wy] of [[DRUM.x1 + 6, FL - DRUM.r - 6], [(HOLES[1][0] + HOLES[1][1]) / 2, FF]]) {
    for (let k = 0; k < 4; k++) {
      const u = ((ms / 5200 + k / 4) % 1 + 1) % 1;
      g.fillStyle = `rgba(60,60,66,${(0.18 * (1 - u)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(wx + u * 26 + Math.sin(u * 5 + k) * 6, wy - u * 120, 6 + u * 14, 4 + u * 8, 0, 0, TAU);
      g.fill();
    }
  }
  // The crane's hook on its cable over the runway's gap, swaying a little.
  const sw = Math.sin(ms / 1900) * 0.05;
  const L = 250;
  const hx = HOOK + Math.sin(sw) * L;
  const hy = JIB.y + 14 + Math.cos(sw) * L;
  line(g, '#141518', 1.6, [[HOOK - 3, JIB.y + 14], [hx - 3, hy]]);
  line(g, '#141518', 1.6, [[HOOK + 3, JIB.y + 14], [hx + 3, hy]]);
  ink(g, '#2a2d33', () => g.rect(hx - 9, hy, 18, 14), 1.2);
  g.strokeStyle = '#2a2d33';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(hx, hy + 24, 8, -0.4, Math.PI + 0.2);
  g.stroke();
  line(g, `rgba(${MOONLIT},.4)`, 1, [[hx + 8, hy + 2], [hx + 8, hy + 12]]);
}

// Over everyone: the hall's light map.
export function lightHangar(g, seen, now = 0) {
  if (!lightMap || seen.l + seen.w < TORN.x) return;
  g.globalCompositeOperation = 'multiply';
  blit(g, lightMap);
  g.globalCompositeOperation = 'source-over';
  for (const [x, y, , fl] of HANGING) if (x > seen.l - 140 && x < seen.l + seen.w + 140) lampBeam(g, x, y + 12, fl - y - 16, 0.08, now, 0, 0.55);
}

// Where the yellow arrow goes in the Hangar (driveroad.js): in the arena, the tower's first landing past the mouth; on the tower, its
// top; up on the bridge, the loft.
export function hangArrow(you) {
  const [t0] = HANG.TOWER;
  if (you[1] <= HANG.HIGH.y + 10) return [(HANG.LOFT.x0 + HANG.LOFT.x1) / 2, HANG.LOFT.y - 70];
  if (you[0] > HANG.RUN[0].x0 && you[1] < HANG.RUN[0].y - 20) return [HANG.TOWER[4].x1 + 40, HANG.HIGH.y - 70];
  return [(t0.x0 + t0.x1) / 2, t0.y - 70];
}
