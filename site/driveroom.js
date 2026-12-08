// Area 18's Drive Room (Dec 7, Adrian: past the store bay's vent, "a backend room where gears move where no people should go, tons of
// gears, wirings, a lot of moving machines, industrial, everything moves"): the steam engine under William's hall that drives his
// hammers, cranes and the walkway. His lights are dead (escape.js), the engine is steam, so it never stopped. Lit by the boiler's fire
// and the night through the roof's slots (Adrian, Dec 7: firebox glow, "let's try it").
// Used by the duct film (ductrun.js) for its peek through the grate and the fall; the road through the room (next pass) draws the same.
// Layout, every machine, colour and speed: mine, unseen.
//
// World (film units, y down): the duct's floor is y 0 at its mouth; the room's deck is DECK. Left: the gear pit under a low iron
// ceiling (the duct runs in it); right of OPEN: the engine hall, open to its roof.
import { TAU, canvas, seeded, oval, line, ink, poly, vgrad, hgrad, glow, INK } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';

export const DECK = 330;
export const OPEN = 780;
export const ROOF = -250;
export const CEIL = [14, 120];
export const ROOM = [230, 1900];
// The deck you land on, and the pit's near lip left of it.
export const DECK_X = [1010, 1590];
// Gears: [x, y, r, teeth]; each turns against the one before (G1 under the grate, G2 its mate, G3 the pinion off G2).
export const GEARS = [
  [475, 215, 140, 28],
  [682, 290, 88, 18],
  [783, 205, 50, 10],
];
// The flywheel in its slot behind the deck, the beam engine's pivot, its cylinder and the boiler's firebox.
export const FLY = { x: 1300, y: 192, r: 150, crank: 64 };
export const BEAM = { x: 1490, y: 18, half: 200 };
export const CYL = { x: 1690, top: 128, bot: 300 };
export const FIRE = { x: 1812, y: 292 };
// Gear 1 turns once every G_T ms; the flywheel once every FLY_T.
const G_T = 9000;
const FLY_T = 3400;
// The line shaft overhead, its pulleys.
const SHAFT_Y = -150;
// The cut cables from his dead lights: [x, length].
export const CABLES = [[1150, 300], [1415, 230], [960, 210]];

const IRON = '#25272b';
const IRON_LIT = '#3a3d43';
const BRASS = '#8a6a34';

// ---------- Moving parts, baked once per sharpness and turned live ----------
const sprites = new Map();
function sprite(key, size, px, draw) {
  const k = `${key}:${px}`;
  let s = sprites.get(k);
  if (s) return s;
  const n = Math.ceil(size * 2 * px);
  const c = canvas(n, n);
  const g = c.getContext('2d');
  g.scale(px, px);
  g.translate(size, size);
  draw(g);
  s = { c, size };
  sprites.set(k, s);
  return s;
}
function stampTurned(g, s, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.drawImage(s.c, -s.size, -s.size, s.size * 2, s.size * 2);
  g.restore();
}
// A cast spur gear: teeth with flat tops, a rim, a web with six lightening holes, the hub and its key; lit from the upper right.
function gearPic(r, teeth, px) {
  return sprite(`gear${r}`, r + 10, px, (g) => {
    const tip = r + 7;
    const root = r - 4;
    g.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU;
      const w = (TAU / teeth) * 0.22;
      const p = (rr, aa) => g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      p(root, a - w * 2.1);
      p(tip, a - w);
      p(tip, a + w);
      p(root, a + w * 2.1);
    }
    g.closePath();
    g.fillStyle = '#2c2e33';
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = INK;
    g.stroke();
    // The web, recessed, darker; the rim's inner edge.
    oval(g, '#1d1e22', 0, 0, r - 12, r - 12);
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(0,0,0,.7)';
    g.beginPath();
    g.arc(0, 0, r - 12, 0, TAU);
    g.stroke();
    if (r > 70) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const d = (r - 12) * 0.58;
        oval(g, '#07080a', Math.cos(a) * d, Math.sin(a) * d, r * 0.17, r * 0.17);
        g.strokeStyle = 'rgba(150,140,120,.18)';
        g.beginPath();
        g.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.17, -2.4, -0.6);
        g.stroke();
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        line(g, '#2c2e33', r * 0.22, [[0, 0], [Math.cos(a) * (r - 12), Math.sin(a) * (r - 12)]]);
      }
    }
    // Wear bright on the teeth's faces, the hub and its key.
    g.strokeStyle = 'rgba(210,190,150,.28)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 0, tip - 1, 0, TAU);
    g.stroke();
    oval(g, '#34363c', 0, 0, r * 0.2 + 5, r * 0.2 + 5);
    oval(g, '#121316', 0, 0, r * 0.1 + 2, r * 0.1 + 2);
    g.fillStyle = BRASS;
    g.fillRect(-1.5, -(r * 0.2 + 5), 3, 5);
    for (let i = 0; i < 6; i++) oval(g, '#5a5650', Math.cos(i) * (r * 0.2 + 1), Math.sin(i) * (r * 0.2 + 1), 1.2, 1.2);
  });
}
function flyPic(px) {
  const { r } = FLY;
  return sprite('fly', r + 6, px, (g) => {
    // Six curved spokes, a heavy rim with a bright turned edge, the hub with its crank boss.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.save();
      g.rotate(a);
      g.beginPath();
      g.moveTo(16, -7);
      g.quadraticCurveTo(r * 0.5, -14, r - 14, -9);
      g.lineTo(r - 14, 9);
      g.quadraticCurveTo(r * 0.5, 2, 16, 7);
      g.closePath();
      g.fillStyle = '#26282d';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 1.2;
      g.stroke();
      line(g, 'rgba(200,180,140,.14)', 1, [[18, -5], [r * 0.5, -11]]);
      g.restore();
    }
    g.lineWidth = 18;
    g.strokeStyle = '#2a2c31';
    g.beginPath();
    g.arc(0, 0, r - 7, 0, TAU);
    g.stroke();
    g.lineWidth = 1.6;
    g.strokeStyle = INK;
    for (const rr of [r + 2, r - 16]) {
      g.beginPath();
      g.arc(0, 0, rr, 0, TAU);
      g.stroke();
    }
    g.strokeStyle = 'rgba(220,200,160,.3)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
    // Balancing weights cast into the rim, a mark you can follow round.
    g.fillStyle = '#1a1b1f';
    g.beginPath();
    g.arc(0, 0, r - 7, 2.6, 3.1);
    g.arc(0, 0, r - 13, 3.1, 2.6, true);
    g.fill();
    oval(g, '#34363c', 0, 0, 20, 20);
    oval(g, '#141518', 0, 0, 8, 8);
    oval(g, '#3a3d43', FLY.crank, 0, 9, 9);
    oval(g, '#121316', FLY.crank, 0, 4, 4);
  });
}
function beamPic(px) {
  const H = BEAM.half;
  return sprite('beam', H + 14, px, (g) => {
    // A cast lattice beam, deep at the pivot, tapering to its ends, round bosses at both ends and the middle.
    const prof = [[-H, -7], [0, -20], [H, -7], [H, 7], [0, 20], [-H, 7]];
    ink(g, '#2b2d32', () => poly(g, prof), 1.6);
    for (let i = -4; i < 4; i++) {
      const x0 = (i * H) / 4 + 10;
      const x1 = ((i + 1) * H) / 4 - 10;
      const d = (x) => 20 - (13 * Math.abs(x)) / H - 4;
      g.beginPath();
      g.moveTo(x0, -d(x0) + 2);
      g.lineTo(x1, d(x1) - 2);
      g.lineTo(x1, -d(x1) + 2);
      g.lineTo(x0, d(x0) - 2);
      g.closePath();
      g.fillStyle = '#08090b';
      g.fill();
    }
    line(g, 'rgba(210,190,150,.22)', 1, [[-H, -6], [0, -19], [H, -6]]);
    for (const x of [-H, 0, H]) {
      oval(g, '#3a3d43', x, 0, x ? 9 : 14, x ? 9 : 14);
      oval(g, '#111215', x, 0, x ? 3.5 : 5, x ? 3.5 : 5);
    }
  });
}

// ---------- The room's still parts, baked ----------
let back = null;
let front = null;
let lightMap = null;
// From the duct's mouth (x -120) to past the boiler.
const BOX = [-120, ROOF - 40, ROOM[1] + 150, DECK + 160 - ROOF];
// The grate in the duct's floor and the hole under it in the slab, over gear 1.
export const GRATE = [440, 510];
function bakeBox(px, draw) {
  const k = Math.min(px, 4400 / BOX[2]);
  const c = canvas(BOX[2] * k, BOX[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-BOX[0], -BOX[1]);
  draw(g, seeded(1807));
  return { c, px };
}
// The back of the room: brick walls with blind arches and iron pilasters, the roof's trusses and its night slots, the pit, the column,
// the cylinder on its plinth, the boiler, the line shaft's hangers.
function paintBack(g, r) {
  const [x0, x1] = ROOM;
  g.fillStyle = '#020203';
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  // The wall: dark brick, courses suggested, warmer toward the fire.
  g.fillStyle = hgrad(g, x0, x1, [[0, '#120e0c'], [0.55, '#1a1310'], [1, '#2a1a12']]);
  g.fillRect(x0, ROOF + 30, x1 - x0, DECK - ROOF);
  for (let y = ROOF + 34; y < DECK; y += 9) {
    line(g, 'rgba(0,0,0,.35)', 0.8, [[x0, y], [x1, y]]);
    for (let x = x0 + ((y / 9) % 2 ? 0 : 11); x < x1; x += 22) line(g, 'rgba(0,0,0,.25)', 0.6, [[x, y], [x, y + 9]]);
  }
  for (let i = 0; i < 260; i++) oval(g, r() < 0.5 ? 'rgba(0,0,0,.2)' : 'rgba(120,80,60,.07)', x0 + r() * (x1 - x0), ROOF + 40 + r() * (DECK - ROOF - 40), 4 + r() * 14, 2 + r() * 4);
  // Blind arches in the engine hall's wall, deep and dark, each with its sill.
  for (let x = OPEN + 70; x < x1 - 120; x += 210) {
    g.beginPath();
    g.moveTo(x, DECK - 40);
    g.lineTo(x, ROOF + 150);
    g.arc(x + 60, ROOF + 150, 60, Math.PI, 0);
    g.lineTo(x + 120, DECK - 40);
    g.closePath();
    g.fillStyle = 'rgba(0,0,0,.42)';
    g.fill();
    line(g, 'rgba(160,110,80,.12)', 1.2, [[x - 2, DECK - 40], [x - 2, ROOF + 150]]);
    g.fillStyle = '#17110e';
    g.fillRect(x - 6, DECK - 44, 132, 6);
  }
  // Iron pilasters between the arches, riveted.
  for (let x = OPEN + 40; x < x1; x += 210) {
    g.fillStyle = hgrad(g, x - 9, x + 9, [[0, '#0d0e10'], [0.4, IRON_LIT], [1, '#15161a']]);
    g.fillRect(x - 9, ROOF + 30, 18, DECK - ROOF);
    line(g, INK, 1.2, [[x - 9, ROOF + 30], [x - 9, DECK]]);
    line(g, INK, 1.2, [[x + 9, ROOF + 30], [x + 9, DECK]]);
    for (let y = ROOF + 40; y < DECK; y += 14) oval(g, '#4a4d54', x, y, 1, 1);
  }
  // The roof: trusses black against two long night slots (the only light his dead lamps left, Adrian Dec 6).
  for (const [sx, sw] of [[1000, 160], [1380, 200]]) {
    g.fillStyle = '#16202e';
    g.fillRect(sx, ROOF + 4, sw, 22);
    for (let i = 0; i < 8; i++) oval(g, 'rgba(220,230,255,.7)', sx + r() * sw, ROOF + 8 + r() * 14, 0.6, 0.6);
  }
  g.fillStyle = '#060607';
  g.fillRect(OPEN - 40, ROOF + 26, x1 - OPEN + 70, 12);
  for (let x = OPEN; x < x1; x += 120) {
    line(g, '#0b0c0e', 4, [[x, ROOF + 32], [x + 60, ROOF - 2], [x + 120, ROOF + 32]]);
    line(g, '#0b0c0e', 3, [[x + 60, ROOF - 2], [x + 60, ROOF + 32]]);
  }
  // The pit: down past the deck, the gears' bed; a bearing block under each gear.
  g.fillStyle = vgrad(g, DECK - 20, DECK + 150, [[0, '#0c0a09'], [1, '#020202']]);
  g.fillRect(x0, DECK - 20, DECK_X[0] - x0, 180);
  for (const [gx, gy, gr] of GEARS) {
    ink(g, '#18191c', () => g.rect(gx - 16, gy, 32, DECK + 120 - gy), 1.2);
    line(g, 'rgba(200,180,140,.12)', 1, [[gx + 14, gy + 10], [gx + 14, DECK + 110]]);
    void gr;
  }
  // The line shaft's hangers from the trusses, and the shaft itself (its pulleys turn live).
  for (let x = 420; x < 1760; x += 260) line(g, '#141518', 3, [[x, x < OPEN ? CEIL[1] : ROOF + 30], [x, SHAFT_Y]]);
  line(g, '#2b2d32', 6, [[360, SHAFT_Y], [1780, SHAFT_Y]]);
  line(g, 'rgba(210,190,150,.2)', 1, [[360, SHAFT_Y - 2], [1780, SHAFT_Y - 2]]);
  // The flywheel's pit slot and its two bearing pedestals.
  g.fillStyle = '#050505';
  g.fillRect(FLY.x - FLY.r - 10, DECK - 24, FLY.r * 2 + 20, 30);
  for (const s of [-1, 1]) ink(g, '#1e2024', () => poly(g, [[FLY.x + s * 26, DECK], [FLY.x + s * 14, FLY.y], [FLY.x + s * 4, FLY.y], [FLY.x + s * 8, DECK]]), 1.2);
  // The beam's column: a fluted cast-iron column on a plinth, a cap the beam rocks on.
  {
    const cx = BEAM.x;
    ink(g, '#1c1d21', () => g.rect(cx - 30, DECK - 26, 60, 26), 1.4);
    g.fillStyle = hgrad(g, cx - 14, cx + 14, [[0, '#101114'], [0.35, IRON_LIT], [0.6, IRON], [1, '#0e0f12']]);
    g.fillRect(cx - 14, BEAM.y + 16, 28, DECK - 26 - BEAM.y - 16);
    for (const fx of [-7, 0, 7]) line(g, 'rgba(0,0,0,.4)', 1, [[cx + fx, BEAM.y + 24], [cx + fx, DECK - 30]]);
    line(g, INK, 1.3, [[cx - 14, BEAM.y + 16], [cx - 14, DECK - 26]]);
    line(g, INK, 1.3, [[cx + 14, BEAM.y + 16], [cx + 14, DECK - 26]]);
    ink(g, '#2e3035', () => poly(g, [[cx - 24, BEAM.y + 16], [cx + 24, BEAM.y + 16], [cx + 14, BEAM.y + 4], [cx - 14, BEAM.y + 4]]), 1.3);
  }
  // The cylinder: lagged in oak staves with brass bands, on a stone plinth; the steam pipe from the boiler's dome.
  {
    const { x, top, bot } = CYL;
    ink(g, '#2a2420', () => g.rect(x - 52, bot, 104, DECK - bot + 8), 1.4);
    g.fillStyle = hgrad(g, x - 38, x + 38, [[0, '#1a110b'], [0.3, '#4a3020'], [0.55, '#3a2416'], [1, '#140c08']]);
    g.fillRect(x - 38, top, 76, bot - top);
    for (let sx = x - 30; sx < x + 38; sx += 9) line(g, 'rgba(0,0,0,.35)', 0.8, [[sx, top], [sx, bot]]);
    for (const by of [top + 6, (top + bot) / 2, bot - 8]) {
      g.fillStyle = BRASS;
      g.fillRect(x - 39, by, 78, 4);
      line(g, 'rgba(255,220,150,.35)', 0.6, [[x - 39, by + 0.5], [x + 39, by + 0.5]]);
    }
    g.strokeStyle = INK;
    g.lineWidth = 1.5;
    g.strokeRect(x - 38, top, 76, bot - top);
    ink(g, '#2e3035', () => g.rect(x - 44, top - 12, 88, 12), 1.4);
    ink(g, '#2e3035', () => g.rect(x - 8, top - 26, 16, 14), 1.2);
    line(g, '#2b2d32', 9, [[x + 30, top - 6], [x + 30, top - 40], [FIRE.x, top - 40], [FIRE.x, 70]]);
    line(g, 'rgba(210,190,150,.18)', 1, [[x + 26, top - 6], [x + 26, top - 44], [FIRE.x - 4, top - 44]]);
  }
  // The boiler: a riveted drum standing in brick, its firebox door at the foot (the fire is live), gauge glasses, a water column.
  {
    const bx = FIRE.x;
    ink(g, '#1f1511', () => g.rect(bx - 80, 180, 160, DECK - 180 + 8), 1.5);
    for (let y = 184; y < DECK; y += 9) line(g, 'rgba(0,0,0,.4)', 0.7, [[bx - 80, y], [bx + 80, y]]);
    g.fillStyle = hgrad(g, bx - 62, bx + 62, [[0, '#0f1012'], [0.3, '#34373d'], [0.5, '#2a2c31'], [1, '#0c0d0f']]);
    g.beginPath();
    g.moveTo(bx - 62, 190);
    g.lineTo(bx - 62, 70);
    g.quadraticCurveTo(bx, 30, bx + 62, 70);
    g.lineTo(bx + 62, 190);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    for (const ry of [92, 132, 172]) {
      line(g, 'rgba(0,0,0,.5)', 1.2, [[bx - 62, ry], [bx + 62, ry]]);
      for (let rx = bx - 58; rx < bx + 60; rx += 8) oval(g, '#4a4d54', rx, ry - 3, 0.9, 0.9);
    }
    // The firebox door's frame (the opening is painted live, so it can flicker).
    ink(g, '#2e3035', () => g.rect(FIRE.x - 30, FIRE.y - 28, 60, 44), 1.5);
    g.fillStyle = '#0a0604';
    g.fillRect(FIRE.x - 22, FIRE.y - 20, 44, 28);
    // Gauge glasses and a pressure dial.
    for (const gx of [bx - 46, bx - 34]) {
      ink(g, '#1a2226', () => g.rect(gx - 2.5, 110, 5, 40), 1);
      g.fillStyle = 'rgba(160,190,200,.35)';
      g.fillRect(gx - 1.5, 128, 3, 21);
    }
    oval(g, '#c8bfa8', bx + 30, 120, 13, 13);
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(bx + 30, 120, 13, 0, TAU);
    g.stroke();
    line(g, '#7a1a14', 1.2, [[bx + 30, 120], [bx + 38, 113]]);
  }
}
// What's in front of the machines: the deck you land on (2.5D: its chequer-plate top seen, a rounded shoulder, the riveted plate face
// carried down), the pit's near lip and its rail, the duct's ceiling slab over the pit.
function paintFront(g, r) {
  const [d0, d1] = DECK_X;
  const fb = DECK + ROOM_BACK;
  const ff = DECK + ROOM_FRONT;
  // The face: plate in riveted panels, darker as it goes down, the pit's black under it.
  g.fillStyle = vgrad(g, ff, ff + 120, [[0, '#2a2c31'], [0.25, '#1a1b1f'], [1, '#050506']]);
  g.fillRect(d0, ff, d1 - d0, 120);
  for (let x = d0 + 40; x < d1; x += 80) {
    line(g, 'rgba(0,0,0,.6)', 1.2, [[x, ff + 2], [x, ff + 110]]);
    for (let y = ff + 8; y < ff + 100; y += 12) oval(g, 'rgba(150,150,160,.22)', x + 4, y, 0.9, 0.9);
  }
  // The top: chequer plate seen from above, dark at the wall's foot, lit along the shoulder.
  g.fillStyle = vgrad(g, fb, ff, [[0, '#141518'], [0.6, '#2a2c31'], [1, '#34373d']]);
  g.fillRect(d0, fb, d1 - d0, ff - fb);
  for (let y = fb + 3; y < ff - 1; y += 4.5) {
    for (let x = d0 + ((y / 4.5) % 2 ? 0 : 5); x < d1; x += 10) line(g, 'rgba(180,180,190,.13)', 0.9, [[x, y + 1], [x + 3, y - 0.6]]);
  }
  for (let i = 0; i < 60; i++) oval(g, 'rgba(0,0,0,.22)', d0 + r() * (d1 - d0), fb + 2 + r() * (ff - fb - 4), 4 + r() * 16, 0.8 + r() * 1.4);
  // The shoulder: a rounded edge, bright on its crown (docs/2.5d.md "The edge").
  g.fillStyle = 'rgba(230,214,180,.26)';
  g.fillRect(d0, ff - 1.6, d1 - d0, 1.4);
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(d0, ff + 1.5, d1 - d0, 2);
  // Its ends round off into the face, not cut square.
  for (const [x, s] of [[d0, -1], [d1, 1]]) {
    g.fillStyle = '#1a1b1f';
    g.beginPath();
    g.moveTo(x, fb);
    g.quadraticCurveTo(x + s * 5, (fb + ff) / 2, x, ff + 120);
    g.lineTo(x - s * 1, ff + 120);
    g.lineTo(x - s * 1, fb);
    g.fill();
    line(g, INK, 1.4, [[x, fb], [x + s * 3, ff], [x + s * 3, ff + 120]]);
  }
  // The pit's near lip: an iron curb in front of the gears, a guard rail on posts (the gears' bottoms go down behind it).
  const lipY = DECK + 26;
  g.fillStyle = vgrad(g, lipY, lipY + 110, [[0, '#24262a'], [0.2, '#141518'], [1, '#030303']]);
  g.fillRect(ROOM[0], lipY, d0 - ROOM[0], 110);
  line(g, 'rgba(220,200,160,.22)', 1.2, [[ROOM[0], lipY + 0.5], [d0, lipY + 0.5]]);
  for (let x = ROOM[0] + 20; x < d0; x += 70) line(g, '#1a1b1f', 3, [[x, lipY], [x, lipY - 34]]);
  line(g, '#2b2d32', 3, [[ROOM[0], lipY - 34], [d0, lipY - 34]]);
  line(g, 'rgba(220,200,160,.25)', 0.8, [[ROOM[0], lipY - 35.2], [d0, lipY - 35.2]]);
  // The ceiling slab over the pit (the duct crawls in it): iron joists end on, plate under, its broken-off end at OPEN.
  const [c0, c1] = CEIL;
  // Above it, the void the duct runs in: black.
  g.fillStyle = '#020203';
  g.fillRect(BOX[0], BOX[1], OPEN - BOX[0], c0 - BOX[1]);
  g.fillStyle = '#060607';
  g.fillRect(BOX[0], c0, GRATE[0] - BOX[0], c1 - c0);
  g.fillRect(GRATE[1], c0, OPEN - GRATE[1], c1 - c0);
  // The hole's cut edges, the gear's light catching them.
  for (const x of GRATE) line(g, 'rgba(255,170,100,.25)', 1.2, [[x, c0 + 4], [x, c1]]);
  for (let x = BOX[0] + 30; x < OPEN; x += 64) {
    ink(g, '#121316', () => poly(g, [[x - 9, c0 + 30], [x + 9, c0 + 30], [x + 9, c0 + 33], [x + 3, c0 + 33], [x + 3, c1 - 9], [x + 9, c1 - 9], [x + 9, c1 - 6], [x - 9, c1 - 6], [x - 9, c1 - 9], [x - 3, c1 - 9], [x - 3, c0 + 33], [x - 9, c0 + 33]]), 0.8);
  }
  g.fillStyle = '#1b1c20';
  g.fillRect(BOX[0], c1 - 6, OPEN - BOX[0], 6);
  line(g, 'rgba(210,190,150,.16)', 1, [[BOX[0], c1 - 0.5], [OPEN, c1 - 0.5]]);
  g.fillStyle = '#1b1c20';
  g.beginPath();
  g.moveTo(OPEN, c1);
  g.lineTo(OPEN + 6, c1 - 8);
  g.lineTo(OPEN - 2, c0 + 44);
  g.lineTo(OPEN + 4, c0 + 20);
  g.lineTo(OPEN - 4, c0);
  g.lineTo(OPEN - 20, c0);
  g.lineTo(OPEN - 20, c1);
  g.fill();
}
// The room's light map, multiplied over the world and everyone in it (the War Room's way): night-dark everywhere, the fire's warmth
// pooling from the right, a cooler fall from the roof slots, the gear pit's own dull warmth up through the grate.
function paintLight(g) {
  g.fillStyle = 'rgb(84,88,102)';
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,150,70', FIRE.x, FIRE.y, 1100, 1, 620);
  glow(g, '255,170,90', FIRE.x - 60, FIRE.y + 20, 360, 0.6, 200);
  glow(g, '255,190,120', 1200, DECK, 520, 0.55, 220);
  glow(g, '120,150,210', 1080, ROOF + 200, 220, 0.45, 420);
  glow(g, '120,150,210', 1480, ROOF + 200, 260, 0.45, 440);
  glow(g, '255,150,80', 540, 260, 420, 0.7, 260);
  // In the duct: the store bay's lamps at the mouth, the works' glow round the cam shaft's hole, warm up through the grate.
  glow(g, '255,190,130', -30, -20, 260, 0.75, 80);
  glow(g, '200,170,130', 280, -24, 140, 0.5, 50);
  glow(g, '150,160,180', 640, -20, 220, 0.3, 50);
  glow(g, '255,160,90', 475, 0, 140, 0.7, 60);
  g.globalCompositeOperation = 'source-over';
}

// q-keyed bakes (films step down like fights): call once a frame, cheap unless px changed.
export function bakeDrive(px) {
  if (back?.px !== px) back = bakeBox(px, paintBack);
  if (front?.px !== px) front = bakeBox(px, paintFront);
  if (!lightMap) lightMap = bakeBox(0.4, paintLight);
}
const blit = (g, b) => g.drawImage(b.c, BOX[0], BOX[1], BOX[2], BOX[3]);

// Where the machines are at `now` (ms): gear 1's turn, the flywheel's, the beam's rock.
export const gearAngle = (i, now) => {
  let a = (now / G_T) * TAU;
  for (let k = 1; k <= i; k++) a = -a * (GEARS[k - 1][3] / GEARS[k][3]);
  return a + [0, 0.11, 0.3][i];
};
export const flyAngle = (now) => (now / FLY_T) * TAU;
export const beamAngle = (now) => Math.sin(flyAngle(now)) * 0.17;

// The back: walls, roof, boiler, the flywheel, the gears, the beam engine, the line shaft and its belts, the cables. px: the bake's
// sharpness; vis: { l, r, t, b } what the camera sees (things off it are skipped).
export function drawDriveBack(g, now, px, vis) {
  blit(g, back);
  const sp = Math.min(px, 2);
  // The fire in its door: alive, never steady.
  const f = 0.75 + 0.15 * Math.sin(now / 90) + 0.1 * Math.sin(now / 37 + 1);
  g.fillStyle = `rgb(${Math.round(200 + 55 * f)},${Math.round(90 + 60 * f)},30)`;
  g.fillRect(FIRE.x - 20, FIRE.y - 16, 40, 22);
  g.fillStyle = `rgba(255,230,150,${(0.5 * f).toFixed(3)})`;
  g.fillRect(FIRE.x - 14, FIRE.y - 6, 28, 11);
  for (let i = 0; i < 4; i++) line(g, '#0a0604', 2.4, [[FIRE.x - 18 + i * 12, FIRE.y - 18], [FIRE.x - 18 + i * 12, FIRE.y + 6]]);
  // The flywheel in its slot.
  if (vis.r > FLY.x - FLY.r && vis.l < FLY.x + FLY.r) {
    stampTurned(g, flyPic(sp), FLY.x, FLY.y, flyAngle(now));
    // The light stays put as it turns: the fire's warmth along its upper right, its lower left in shade.
    g.lineWidth = 7;
    g.strokeStyle = 'rgba(255,190,130,.14)';
    g.beginPath();
    g.arc(FLY.x, FLY.y, FLY.r - 7, -1.3, 0.5);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 12;
    g.beginPath();
    g.arc(FLY.x, FLY.y, FLY.r - 7, 1.9, 3.9);
    g.stroke();
  }
  // The gears in the pit.
  GEARS.forEach(([x, y, r, n], i) => {
    if (vis.r < x - r - 10 || vis.l > x + r + 10) return;
    stampTurned(g, gearPic(r, n, sp), x, y, gearAngle(i, now));
  });
  // The beam engine: the crank pin on the flywheel, the connecting rod up to the beam's end, the beam rocking on its column, the
  // piston rod down into the cylinder, the governor's balls spinning out over the cylinder's head.
  const fa = flyAngle(now);
  const ba = beamAngle(now);
  const pin = [FLY.x + Math.cos(fa) * FLY.crank, FLY.y + Math.sin(fa) * FLY.crank];
  const endL = [BEAM.x - Math.cos(ba) * BEAM.half, BEAM.y - Math.sin(ba) * BEAM.half];
  const endR = [BEAM.x + Math.cos(ba) * BEAM.half, BEAM.y + Math.sin(ba) * BEAM.half];
  if (vis.r > FLY.x - 60 && vis.l < CYL.x + 80) {
    line(g, INK, 9, [endL, pin]);
    line(g, '#34363c', 6, [endL, pin]);
    line(g, 'rgba(220,200,160,.25)', 1, [[endL[0] + 2, endL[1]], [pin[0] + 2, pin[1]]]);
    line(g, INK, 6, [endR, [CYL.x, CYL.top - 26]]);
    line(g, '#8a8f98', 3.5, [endR, [CYL.x, CYL.top - 26]]);
    stampTurned(g, beamPic(sp), BEAM.x, BEAM.y, ba);
    oval(g, '#3a3d43', pin[0], pin[1], 6, 6);
    const gx = CYL.x - 26;
    const gy = CYL.top - 60;
    const spin = now / 260;
    line(g, '#2b2d32', 3, [[gx, CYL.top - 12], [gx, gy - 14]]);
    for (const s of [0, Math.PI]) {
      const sx = Math.cos(spin + s) * 15;
      const near = Math.sin(spin + s) > 0;
      line(g, '#3a3d43', 1.4, [[gx, gy - 12], [gx + sx, gy + 2]]);
      oval(g, near ? BRASS : '#5a4422', gx + sx, gy + 2, 4.5, 4.5);
    }
  }
  // The line shaft's pulleys and the belts off them, running (their joins go by).
  const belts = [[GEARS[1][0], GEARS[1][1], 22], [FLY.x, FLY.y, 26]];
  for (const [bx, by, br] of belts) {
    if (vis.r < bx - 40 || vis.l > bx + 40) continue;
    oval(g, '#2e3035', bx, SHAFT_Y, br, br);
    oval(g, '#121316', bx, SHAFT_Y, 4, 4);
    line(g, 'rgba(210,190,150,.2)', 1, [[bx - br, SHAFT_Y], [bx + br, SHAFT_Y]]);
    for (const s of [-1, 1]) {
      const x = bx + s * br;
      line(g, '#120d0a', 5, [[x, SHAFT_Y], [x, by - br * 0.8]]);
      line(g, 'rgba(200,170,120,.12)', 0.8, [[x + 1.8, SHAFT_Y], [x + 1.8, by - br * 0.8]]);
      // Its laced joins going by, faint.
      g.save();
      g.setLineDash([1.2, 60]);
      g.lineDashOffset = (s * now) / 9;
      line(g, 'rgba(200,170,120,.22)', 4, [[x, SHAFT_Y], [x, by - br * 0.8]]);
      g.restore();
    }
    oval(g, '#2e3035', bx, by, br * 0.8, br * 0.8);
  }
  // His dead lights' cut cables hanging from the trusses, swaying; their ends spit now and then (drawCableSparks).
  for (const [cx, len] of CABLES) {
    if (vis.r < cx - 40 || vis.l > cx + 40) continue;
    const sw = Math.sin(now / 1300 + cx) * 8;
    g.strokeStyle = '#0b0b0c';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(cx, ROOF + 30);
    g.quadraticCurveTo(cx + sw * 0.3, ROOF + 30 + len * 0.6, cx + sw, ROOF + 30 + len);
    g.stroke();
    oval(g, '#b06a30', cx + sw, ROOF + 32 + len, 1.6, 2.4);
  }
}
// Where a cable's end is now, for its sparks.
export const cableEnd = ([cx, len], now) => [cx + Math.sin(now / 1300 + cx) * 8, ROOF + 32 + len];
export function drawDriveFront(g) {
  blit(g, front);
}
// The light map over everything drawn so far, then the fire's own flicker on top.
export function lightDrive(g, now) {
  g.globalCompositeOperation = 'multiply';
  blit(g, lightMap);
  g.globalCompositeOperation = 'lighter';
  const f = 0.75 + 0.15 * Math.sin(now / 90) + 0.1 * Math.sin(now / 37 + 1);
  glow(g, '255,140,60', FIRE.x, FIRE.y, 120, 0.3 * f, 70);
  glow(g, '255,170,90', FIRE.x - 200, DECK, 300, 0.08 * f, 40);
  g.globalCompositeOperation = 'source-over';
}
