// Area 18's Drive Room (Dec 7, Adrian: past the store bay's vent, "a backend room where gears move where no people should go, tons of
// gears, wirings, a lot of moving machines, industrial, everything moves"): the steam engine under William's hall that drives his
// hammers, cranes and the walkway. His lights are dead (escape.js), the engine is steam, so it never stopped. Lit by the boiler's fire
// and the night through the roof's slots (Adrian, Dec 7: firebox glow, "let's try it").
// Used by the chute film (ductrun.js) for the ride down and the fall; the road through the room (next pass) draws the same.
// Layout, every machine, colour and speed: mine, unseen.
//
// World (film units, y down): the room's deck is DECK. Dec 8 (Adrian: the vent and the peek too like Area 2's): no duct and no slab any
// more; the hall is open to its roof end to end, the gear pit on the left, the engine right of OPEN. The coal chute from the store bay
// comes out of the left end wall high up (CHUTE) and runs down over the pit to its end over the deck.
import { TAU, canvas, seeded, oval, line, ink, poly, vgrad, hgrad, glow, INK } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { cone, lampBeam } from './hotel.js';
import { concreteFace } from './homeart.js';
import { archWindow, blueprint, brickLife, cagedLamp, cagedLight, crateStack, hangLamp, hangLight, dado, dogBed, gauge, oilCan, pipe, scuttle, soot, streaks, toolbox, valve, windowLight } from './drivedeco.js';
import { BEAM, CABLES, CRANE, CYL, DECK, DECK_X, DY, EXIT, FIRE, FLY, GEARS, LOAD, OPEN, PIT_DARK, PIT_INK, PLAT_A, PLAT_B, ROOF, ROOM, SEAM_LOW, SHAFT_Y, SORT_BASE, beamAngle, cableEnd, chuteY, flyAngle, gearAngle } from './drivemap.js';
export * from './drivemap.js';


const IRON = '#25272b';
const IRON_LIT = '#3a3d43';
const BRASS = '#8a6a34';
// Dec 8 (Adrian: "the background needs a whole reconstruction, no story"; the dressing is mine, unseen): which bays (from the left, 210
// apart) hold a night window, which William's office; the caged lamps on the pilasters the dynamo feeds; the dynamo on the deck.
const WINDOWS = [0, 2, 4, 8, 12];
const OFFICE = 10;
const WIN_TOP = -168;
const WIN_BOT = 14;
// Dec 8, later (Adrian: "too messy, doesn't contrast"; Areas 16 and 17 the measure): no lamps on the pilasters; Area 17's enamel lamps
// hang over the floors you play on, [x, lamp y, the floor it lights]. Platform A has the fire.
// Dec 8, later (Adrian: more light over the first gap): one over it too, down into the pit.
const LAMPS = [[1095, -6, DECK], [2170, -20, DECK + 30], [2460, 30, PLAT_B.y - DY], [3105, -40, EXIT.y - DY]];
// How much the back of the room (walls and machines) sinks into the dark, so the floors, the crane and you read first.
const RECEDE = 'rgba(4,4,6,.4)';
const DYNAMO = { x: 1072, y: DECK - 8 };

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
    // Dec 8, texture: a machined ring turned into the rim, rust blooms on the web, an oil sheen, the hub's bolt circle.
    g.strokeStyle = 'rgba(200,190,170,.14)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(0, 0, r - 7, 0, TAU);
    g.stroke();
    for (let i = 0; i < Math.round(r / 9); i++) {
      const a = i * 2.39996;
      const d = (r - 14) * (0.35 + ((i * 0.618) % 1) * 0.55);
      oval(g, i % 3 ? 'rgba(110,56,30,.22)' : 'rgba(0,0,0,.25)', Math.cos(a) * d, Math.sin(a) * d, 2 + (i % 4) * 1.6, 1.2 + (i % 3));
    }
    g.strokeStyle = 'rgba(160,170,200,.1)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, r * 0.45, -1.2, -0.3);
    g.stroke();
    for (let i = 0; i < 8; i++) oval(g, '#55585f', Math.cos((i / 8) * TAU) * (r * 0.2 + 9), Math.sin((i / 8) * TAU) * (r * 0.2 + 9), 1.6, 1.6);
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
    // Dec 8, texture: the rim's joint bolts, rust along its inner lip.
    for (let i = 0; i < 24; i++) oval(g, '#4a4d54', Math.cos((i / 24) * TAU) * (r - 7), Math.sin((i / 24) * TAU) * (r - 7), 1.3, 1.3);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996;
      oval(g, 'rgba(110,56,30,.3)', Math.cos(a) * (r - 14), Math.sin(a) * (r - 14), 3 + (i % 3) * 2, 1.4);
    }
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
    // Dec 8, texture: rivets along both flanges.
    for (let x = -H + 12; x < H - 8; x += 14) {
      const d = 20 - (13 * Math.abs(x)) / H - 3;
      oval(g, '#4a4d54', x, -d, 1, 1);
      oval(g, '#3a3d43', x, d, 1, 1);
    }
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
// From inside the end wall (x -120) to past the boiler.
// Dec 8: 560 below the deck (was 160, then 340; Dec 8, later, the rows 240 apart), so the exit ledge's face reaches the Sorting Line's bottom floor.
const BOX = [-120, ROOF - 40, ROOM[1] + 150, DECK + 560 - ROOF];
function bakeBox(px, draw) {
  // Dec 8, latest: 6600 (was 4400), the hall nearly half as long again.
  const k = Math.min(px, 6600 / BOX[2]);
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
  // The wall: brick, courses laid, warmer toward the fire (Dec 8, Adrian: more light, more texture: a shade up, and worked brick).
  g.fillStyle = hgrad(g, x0, 2400, [[0, '#191513'], [0.55, '#1e1916'], [1, '#241b16']]);
  // On 60 past the far wall: the Sorting Line's brick, seen through the opening (it showed black).
  g.fillRect(x0, ROOF + 30, x1 - x0 + 60, DECK - ROOF);
  for (let y = ROOF + 34; y < DECK; y += 9) {
    line(g, 'rgba(0,0,0,.35)', 0.8, [[x0, y], [x1 + 60, y]]);
    for (let x = x0 + ((y / 9) % 2 ? 0 : 11); x < x1 + 60; x += 22) line(g, 'rgba(0,0,0,.25)', 0.6, [[x, y], [x, y + 9]]);
    line(g, 'rgba(255,200,160,.035)', 0.6, [[x0, y + 1], [x1, y + 1]]);
  }
  for (let i = 0; i < 400; i++) oval(g, r() < 0.5 ? 'rgba(0,0,0,.2)' : 'rgba(120,80,60,.07)', x0 + r() * (x1 - x0), ROOF + 40 + r() * (DECK - ROOF - 40), 4 + r() * 14, 2 + r() * 4);
  brickLife(g, x0, x1, ROOF + 40, DECK - 30, r);
  // Soot up the wall over the boiler and the engine.
  soot(g, FIRE.x, 40, 190, 260);
  soot(g, CYL.x, 60, 90, 150);
  // Dec 8: the bays. Tall night windows in five (the moon's the room's cold light), William's office in one, blind arches in the rest.
  const bay = (k) => OPEN + 145 - 420 + k * 210;
  for (let k = 0; bay(k) < x1 - 60; k++) {
    const cx = bay(k);
    if (WINDOWS.includes(k) || k === OFFICE) continue;
    g.beginPath();
    g.moveTo(cx - 60, DECK - 40);
    g.lineTo(cx - 60, ROOF + 150);
    g.arc(cx, ROOF + 150, 60, Math.PI, 0);
    g.lineTo(cx + 60, DECK - 40);
    g.closePath();
    g.fillStyle = 'rgba(0,0,0,.34)';
    g.fill();
    // The arch's rings of brick on edge, its inside face lit on one side.
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 1;
    for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 10) line(g, 'rgba(0,0,0,.45)', 0.8, [[cx + Math.cos(a) * 60, ROOF + 150 + Math.sin(a) * 60], [cx + Math.cos(a) * 72, ROOF + 150 + Math.sin(a) * 72]]);
    g.beginPath();
    g.arc(cx, ROOF + 150, 72, Math.PI, 0);
    g.stroke();
    line(g, 'rgba(200,140,100,.16)', 1.4, [[cx + 58, DECK - 40], [cx + 58, ROOF + 150]]);
    ink(g, '#2a201a', () => g.rect(cx - 66, DECK - 46, 132, 7), 1);
    g.fillStyle = 'rgba(255,220,180,.1)';
    g.fillRect(cx - 66, DECK - 46, 132, 1.2);
  }
  for (const k of WINDOWS) archWindow(g, bay(k), 96, WIN_TOP, WIN_BOT, r);
  office(g, bay(OFFICE), r);
  dado(g, x0, x1, 236, DECK - 18, r);
  // Iron pilasters between the bays, riveted, a cap and a base, rust run down from the rivets.
  for (let x = OPEN + 40 - 420; x < x1; x += 210) {
    g.fillStyle = hgrad(g, x - 9, x + 9, [[0, '#0d0e10'], [0.4, IRON_LIT], [1, '#15161a']]);
    g.fillRect(x - 9, ROOF + 30, 18, DECK - ROOF);
    line(g, INK, 1.2, [[x - 9, ROOF + 30], [x - 9, DECK]]);
    line(g, INK, 1.2, [[x + 9, ROOF + 30], [x + 9, DECK]]);
    for (let y = ROOF + 40; y < DECK; y += 14) oval(g, '#4a4d54', x, y, 1, 1);
    streaks(g, x - 6, x + 6, ROOF + 60, 120, 3, r);
    for (const y of [ROOF + 40, 228]) ink(g, '#2e3035', () => g.rect(x - 13, y, 26, 8), 1.1);
  }
  // The steam main along the wall, lagged, its flanges, valves and gauges; a cold-water pipe under it; drops into the floor.
  pipe(g, [[x0, 150], [x1, 150]], 7, 180, true);
  streaks(g, x0, x1, 158, 50, 40, r);
  for (const x of [700, 2250, 2950]) valve(g, x, 143);
  for (const [x, at] of [[1110, 0.55], [2400, 0.7], [3170, 0.4]]) gauge(g, x, 124, 9, at);
  // The roof: trusses black against two long night slots (the only light his dead lamps left, Adrian Dec 6).
  for (const [sx, sw] of [[470, 170], [1000, 160], [1380, 200], [2060, 180], [2500, 220], [2960, 200]]) {
    g.fillStyle = '#16202e';
    g.fillRect(sx, ROOF + 4, sw, 22);
    for (let i = 0; i < 8; i++) oval(g, 'rgba(220,230,255,.7)', sx + r() * sw, ROOF + 8 + r() * 14, 0.6, 0.6);
  }
  g.fillStyle = '#060607';
  g.fillRect(x0 - 10, ROOF + 26, x1 - x0 + 40, 12);
  for (let x = OPEN - 600; x < x1; x += 120) {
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
  for (let x = 420; x < 1760; x += 260) line(g, '#141518', 3, [[x, ROOF + 30], [x, SHAFT_Y]]);
  line(g, '#2b2d32', 6, [[360, SHAFT_Y], [1780, SHAFT_Y]]);
  line(g, 'rgba(210,190,150,.2)', 1, [[360, SHAFT_Y - 2], [1780, SHAFT_Y - 2]]);
  // The crane (Dec 8, later): its runway along the back wall on corbels at each pilaster. (The loading door in the back wall went Dec 8:
  // the way on is through the far wall, farWall.)
  runway(g);
  // The pit past control platform A, the same dark as the gear pit; platform B's column up out of it.
  g.fillStyle = vgrad(g, DECK - 20, DECK + 150, [[0, '#0c0a09'], [1, '#020202']]);
  g.fillRect(PLAT_A.x1, DECK - 20, EXIT.x0 - PLAT_A.x1, 180);
  const bx = (PLAT_B.x0 + PLAT_B.x1) / 2;
  ink(g, '#1d1e22', () => g.rect(bx - 18, PLAT_B.y - DY + 20, 36, DECK + 170 - (PLAT_B.y - DY + 20)), 1.3);
  line(g, 'rgba(200,180,140,.14)', 1, [[bx + 15, PLAT_B.y - DY + 24], [bx + 15, DECK + 160]]);
  for (const s of [-1, 1]) ink(g, '#1d1e22', () => poly(g, [[bx + s * 18, PLAT_B.y - DY + 60], [bx + s * 18, PLAT_B.y - DY + 70], [bx + s * 60, PLAT_B.y - DY + 22], [bx + s * 48, PLAT_B.y - DY + 22]]), 1.2);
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
    ink(g, '#2a2420', () => g.rect(x - 44, bot, 88, DECK - bot + 8), 1.4);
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
    // Dec 8, texture: a brass lubricator cup on its head, oil run down the staves.
    ink(g, BRASS, () => g.rect(x - 34, top - 24, 9, 12), 0.9);
    oval(g, 'rgba(255,230,170,.4)', x - 30, top - 22, 3, 1);
    streaks(g, x - 30, x + 30, top, bot - top - 10, 6, r, '10,8,4');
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
    // Dec 8, texture: the drum's vertical plate seams riveted, rust and scale run from them, its blank brass maker's plate, the safety
    // valve and whistle on the crown, lagging bands.
    for (const sx of [bx - 30, bx + 22]) {
      line(g, 'rgba(0,0,0,.5)', 1.2, [[sx, 60], [sx, 190]]);
      for (let ry = 66; ry < 188; ry += 8) oval(g, '#4a4d54', sx + 3, ry, 0.9, 0.9);
    }
    streaks(g, bx - 60, bx + 60, 96, 60, 14, r);
    ink(g, BRASS, () => g.rect(bx - 16, 100, 26, 14), 1);
    g.fillStyle = 'rgba(255,230,170,.3)';
    g.fillRect(bx - 15, 101, 24, 1.2);
    for (const k of [-12, 6]) oval(g, '#3a2a14', bx + k, 107, 1, 1);
    ink(g, '#2e3035', () => g.rect(bx + 14, 30, 12, 22), 1.2);
    ink(g, BRASS, () => g.rect(bx + 16, 18, 8, 12), 1);
    oval(g, BRASS, bx + 20, 16, 5, 2);
    ink(g, '#2e3035', () => g.rect(bx - 30, 36, 8, 18), 1);
    line(g, '#5a5d64', 2, [[bx - 26, 36], [bx - 26, 24], [bx - 8, 24]]);
    oval(g, '#2e3035', bx - 6, 24, 4, 4);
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
// carried down), the pit's near lip and its rail, the hall's left end wall with the chute's mouth.
function paintFront(g, r) {
  const [d0] = DECK_X;
  block(g, r, DECK_X[0], DECK_X[1], DECK, 120);
  block(g, r, PLAT_A.x0, PLAT_A.x1, PLAT_A.y - DY, 120);
  // The right pit's near curb and rail, as the gear pit's (platform B's column goes down behind it).
  const lip = DECK + 26;
  // Dec 8, later (Adrian: messy): no rail, the curb just goes down into the black.
  g.fillStyle = vgrad(g, lip, lip + 110, [[0, 'rgba(3,3,3,0)'], [0.35, '#060607'], [1, '#030303']]);
  g.fillRect(PLAT_A.x1, lip, EXIT.x0 - PLAT_A.x1, 110);
  block(g, r, PLAT_B.x0, PLAT_B.x1, PLAT_B.y - DY, 22);
  // On past the bake's edge, so its end doesn't show at the wall: the floor runs on through the doorway (sortart.js's sill carries it).
  block(g, r, EXIT.x0, EXIT.x1 + 60, EXIT.y - DY, DECK + 560 - (EXIT.y - DY), true);
  farWall(g);
  // Dec 8: what's left on the floors (mine): the dynamo, his toolbox and oil can by it, Greg's bed in the flywheel's warmth, the boiler's
  // coal, the empty crates by the way on (the parts went on through the wall).
  const fy = DECK - 5;
  dynamo(g, DYNAMO.x, DYNAMO.y);
  toolbox(g, 1136, fy);
  oilCan(g, 1112, fy + 1);
  dogBed(g, 1500, fy);
  scuttle(g, 1940, PLAT_A.y - DY - 5);
  crateStack(g, 3010, EXIT.y - DY - 5, r);
  exitFace(g, r);
  // The pit's near lip: an iron curb in front of the gears, a guard rail on posts (the gears' bottoms go down behind it).
  const lipY = DECK + 26;
  g.fillStyle = vgrad(g, lipY, lipY + 110, [[0, 'rgba(3,3,3,0)'], [0.35, '#060607'], [1, '#030303']]);
  g.fillRect(ROOM[0], lipY, d0 - ROOM[0], 110);
  endWall(g, r);
}
// A plate floor in 2.5D (the deck's look; Dec 8, latest, the control platform and the exit ledge too): its chequer-plate top seen, a rounded
// shoulder, the riveted plate face carried down `deep`, its ends rounded into the face. `brick`: a brick face under the plate (the ledge).
export function block(g, r, d0, d1, top, deep, brick = false) {
  const fb = top + ROOM_BACK;
  const ff = top + ROOM_FRONT;
  g.fillStyle = vgrad(g, ff, ff + deep, [[0, brick ? '#2c211b' : '#2a2c31'], [Math.min(0.5, 30 / deep), brick ? '#1a130f' : '#1a1b1f'], [1, '#050506']]);
  g.fillRect(d0, ff, d1 - d0, deep);
  if (brick) {
    for (let y = ff + 9, i = 0; y < ff + deep; y += 9, i++) {
      line(g, 'rgba(0,0,0,.35)', 0.8, [[d0, y], [d1, y]]);
      for (let x = d0 + (i % 2 ? 0 : 11); x < d1; x += 22) line(g, 'rgba(0,0,0,.25)', 0.6, [[x, y], [x, y + 9]]);
    }
    g.fillStyle = '#2a2c31';
    g.fillRect(d0, ff, d1 - d0, 8);
  } else {
    for (let x = d0 + 40; x < d1; x += 80) {
      line(g, 'rgba(0,0,0,.6)', 1.2, [[x, ff + 2], [x, ff + Math.min(110, deep - 10)]]);
      for (let y = ff + 8; y < ff + Math.min(100, deep - 20); y += 12) oval(g, 'rgba(150,150,160,.22)', x + 4, y, 0.9, 0.9);
    }
  }
  // Dec 8, texture: rust run down the face from its top edge, a seam plate bolted over each join.
  streaks(g, d0 + 6, d1 - 6, ff + 4, Math.min(90, deep - 10), Math.round((d1 - d0) / 26), r);
  if (!brick) {
    for (let x = d0 + 40; x < d1; x += 80) {
      const h = Math.min(60, deep - 14);
      ink(g, '#24262b', () => g.rect(x - 8, ff + 4, 16, h), 0.8);
      line(g, 'rgba(230,214,180,.12)', 0.8, [[x - 7, ff + 5], [x + 7, ff + 5]]);
      for (let y = ff + 10; y < ff + h; y += 11) for (const k of [-4, 4]) oval(g, '#55585f', x + k, y, 0.9, 0.9);
    }
  }
  // Dec 8, later (Adrian: no contrast): the top a clear step lighter than the wall and the face, its lip the brightest line.
  g.fillStyle = vgrad(g, fb, ff, [[0, '#2c2b2c'], [0.6, '#48464a'], [1, '#58555a']]);
  g.fillRect(d0, fb, d1 - d0, ff - fb);
  // A path worn bright down the middle of the plate.
  g.fillStyle = 'rgba(200,200,210,.07)';
  g.fillRect(d0 + 10, fb + (ff - fb) * 0.35, d1 - d0 - 20, (ff - fb) * 0.35);
  for (let y = fb + 3; y < ff - 1; y += 4.5) {
    for (let x = d0 + ((y / 4.5) % 2 ? 0 : 5); x < d1; x += 10) line(g, 'rgba(180,180,190,.13)', 0.9, [[x, y + 1], [x + 3, y - 0.6]]);
  }
  for (let i = 0; i < (d1 - d0) / 10; i++) oval(g, 'rgba(0,0,0,.22)', d0 + r() * (d1 - d0), fb + 2 + r() * (ff - fb - 4), 4 + r() * 16, 0.8 + r() * 1.4);
  g.fillStyle = 'rgba(240,226,192,.55)';
  g.fillRect(d0, ff - 1.8, d1 - d0, 1.6);
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(d0, ff + 1.5, d1 - d0, 2);
  for (const [x, s] of [[d0, -1], [d1, 1]]) {
    g.fillStyle = '#1a1b1f';
    g.beginPath();
    g.moveTo(x, fb);
    g.quadraticCurveTo(x + s * 5, (fb + ff) / 2, x, ff + deep);
    g.lineTo(x - s * 1, ff + deep);
    g.lineTo(x - s * 1, fb);
    g.fill();
    line(g, INK, 1.4, [[x, fb], [x + s * 3, ff], [x + s * 3, ff + deep]]);
  }
}
// The hall's right end wall (Dec 8, Adrian: the brick strip ran on down under the floor, lit, and didn't read as a wall; "the wall on the
// top only"): William's house's plain poured wall (homeart.js `concreteFace`, as station.js's partitions), only over the opening onto
// the Sorting Line: its front from the roof to the doorway's head, the head's bevel and hard dark edge, the back part in the head's shade
// down to the floor. Nothing under the floor: the exit ledge runs on through it (its block, and sortart.js's sill).
function farWall(g) {
  const a = ROOM[1] - 6;
  const b = BOX[0] + BOX[2];
  const top = BOX[1];
  const fl = EXIT.y - DY;
  const head = fl - 110;
  const w = { x: ROOM[1], y: fl };
  // Its shade on the hall's wall beside it.
  g.fillStyle = hgrad(g, a, a - 40, [[0, 'rgba(0,0,0,.5)'], [0.4, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a - 40, top, 40, fl + ROOM_BACK - top);
  // The back part, down to the floor: darker, hard shade under the head, grime at its foot.
  concreteFace(g, w, a, b, head, fl + ROOM_BACK, 0.62);
  g.fillStyle = vgrad(g, head - 4, head + 52, [[0, 'rgba(0,0,0,.72)'], [0.35, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, head - 4, b - a, 56);
  g.fillStyle = vgrad(g, fl + ROOM_BACK - 26, fl + ROOM_BACK, [[0, 'rgba(8,7,6,0)'], [1, 'rgba(8,7,6,.5)']]);
  g.fillRect(a, fl + ROOM_BACK - 26, b - a, 26);
  // The front, from the roof to the head, and the head's own bevel.
  const H = head + ROOM_FRONT;
  // Darker than his house's: this hall is night-dark (at his tone it read as a pale pillar).
  concreteFace(g, w, a, b, top, H, 0.5);
  g.fillStyle = vgrad(g, H - 6, H, [[0, 'rgba(255,248,230,0)'], [0.4, 'rgba(255,248,230,.26)'], [0.62, 'rgba(255,248,230,.1)'], [0.7, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,.8)']]);
  g.fillRect(a, H - 6, b - a, 6);
}
// William's office (Dec 8, mine): a glazed box on brackets high in a bay, looking down on the engine; his lamp still on (it's on the
// dynamo), a drawing board, a sheet pinned on its back wall, a mug; an iron ladder down into the pit. cx its middle.
function office(g, cx, r) {
  const x0 = cx - 82;
  const x1 = cx + 82;
  // Low enough to be seen from the platforms (the camera never looks far up).
  const top = -66;
  const fl = 30;
  soot(g, cx, fl + 20, 120, 40);
  // The box: brick-walled, its window two thirds of its face.
  ink(g, '#2a1d16', () => g.rect(x0, top - 10, x1 - x0, fl - top + 22), 1.5);
  ink(g, '#2e3035', () => g.rect(x0 - 6, top - 16, x1 - x0 + 12, 8), 1.3);
  g.fillStyle = 'rgba(255,230,190,.14)';
  g.fillRect(x0 - 6, top - 16, x1 - x0 + 12, 1.2);
  const wx0 = x0 + 10;
  const wx1 = x1 - 10;
  const wy0 = top;
  const wy1 = fl - 6;
  g.fillStyle = vgrad(g, wy0, wy1, [[0, '#5a3a1e'], [0.6, '#3a2412'], [1, '#22150c']]);
  g.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  // Inside: his lamp's pool on the back wall, a sheet pinned there, the drawing board on its stand, the lamp's arm, a mug.
  glow(g, '255,210,140', cx + 20, wy0 + 30, 60, 0.7, 40);
  blueprint(g, cx - 34, wy0 + 30, 34, 30, 3, 0.03);
  g.fillStyle = '#120b06';
  poly(g, [[cx - 4, wy1], [cx + 2, wy1 - 34], [cx + 54, wy1 - 44], [cx + 56, wy1 - 38], [cx + 8, wy1 - 26], [cx + 4, wy1]]);
  g.fill();
  line(g, '#120b06', 2, [[cx + 50, wy1 - 42], [cx + 40, wy0 + 26], [cx + 24, wy0 + 30]]);
  oval(g, '#fff0c8', cx + 22, wy0 + 32, 5, 3);
  ink(g, '#120b06', () => g.rect(cx - 52, wy1 - 12, 9, 12), 0.6);
  // Glazing bars, a reflection across the glass, the frame.
  g.strokeStyle = '#0a0807';
  g.lineWidth = 2.6;
  g.beginPath();
  for (let k = 1; k < 4; k++) {
    g.moveTo(wx0 + ((wx1 - wx0) * k) / 4, wy0);
    g.lineTo(wx0 + ((wx1 - wx0) * k) / 4, wy1);
  }
  g.moveTo(wx0, (wy0 + wy1) / 2);
  g.lineTo(wx1, (wy0 + wy1) / 2);
  g.stroke();
  g.fillStyle = 'rgba(255,240,210,.08)';
  poly(g, [[wx0 + 10, wy1], [wx0 + 40, wy0], [wx0 + 56, wy0], [wx0 + 26, wy1]]);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  // Its floor on two brackets, a rail along its front, the ladder.
  ink(g, '#2e3035', () => g.rect(x0 - 10, fl, x1 - x0 + 20, 8), 1.3);
  g.fillStyle = 'rgba(230,214,180,.2)';
  g.fillRect(x0 - 10, fl, x1 - x0 + 20, 1.2);
  for (const s of [-1, 1]) ink(g, '#24262b', () => poly(g, [[cx + s * 60, fl + 8], [cx + s * 74, fl + 8], [cx + s * 66, fl + 60]]), 1.1);
  line(g, '#1a1b1f', 2.2, [[x0 - 10, fl - 22], [x1 + 10, fl - 22]]);
  for (let x = x0 - 8; x <= x1 + 10; x += 28) line(g, '#1a1b1f', 1.8, [[x, fl], [x, fl - 22]]);
  for (const s of [x1 + 4, x1 + 22]) line(g, '#1d1e22', 2.6, [[s, fl + 8], [s, DECK]]);
  for (let y = fl + 22; y < DECK; y += 16) line(g, '#1d1e22', 2, [[x1 + 4, y], [x1 + 22, y]]);
  line(g, 'rgba(230,214,180,.12)', 0.8, [[x1 + 23, fl + 8], [x1 + 23, DECK - 30]]);
  void r;
}
// The dynamo that keeps a few lamps on (Dec 8, mine): a squat field case on a cast bed on the deck, its brass brush gear, its pulley,
// the conduit off its terminal box up the wall (paintBack). Its belt up to the line shaft runs live.
function dynamo(g, x, y) {
  oval(g, 'rgba(0,0,0,.45)', x, y + 1, 46, 4);
  ink(g, '#1c1d21', () => poly(g, [[x - 42, y], [x + 42, y], [x + 36, y - 12], [x - 36, y - 12]]), 1.3);
  ink(g, '#24402e', () => g.ellipse(x, y - 34, 28, 24, 0, 0, TAU), 1.6);
  g.fillStyle = 'rgba(190,240,210,.12)';
  g.beginPath();
  g.ellipse(x + 6, y - 46, 18, 7, -0.3, 0, TAU);
  g.fill();
  for (const k of [-14, 0, 14]) line(g, 'rgba(0,0,0,.4)', 1, [[x + k, y - 57], [x + k * 1.05, y - 11]]);
  oval(g, '#2e3035', x, y - 34, 9, 9);
  oval(g, BRASS, x, y - 34, 5, 5);
  for (const k of [-1, 1]) ink(g, BRASS, () => g.rect(x + k * 20 - 3, y - 62, 6, 10), 0.8);
  ink(g, '#2e3035', () => g.rect(x + 20, y - 30, 14, 14), 1);
  oval(g, '#4a4d54', x + 27, y - 23, 1.4, 1.4);
  // The pulley on its shaft end, where the belt comes down.
  ink(g, '#2e3035', () => g.arc(x - 30, y - 34, 11, 0, TAU), 1.3);
  oval(g, '#121316', x - 30, y - 34, 3, 3);
}
// The exit ledge's tall brick face (Dec 8, rate: a flat dark slab under the Sorting Line's start): two relieving arches built into it,
// the left one a culvert's mouth with its grating, the steam main's drop down it on brackets, a caged lamp over the culvert, soot.
function exitFace(g, r) {
  const t = EXIT.y - DY + ROOM_FRONT;
  const bot = DECK + 560;
  brickLife(g, EXIT.x0 + 6, EXIT.x1 - 6, t + 12, bot - 10, r);
  for (const [cx, w, deep] of [[3070, 120, true], [3225, 90, false]]) {
    const a0 = t + 90;
    g.beginPath();
    g.moveTo(cx - w / 2, bot);
    g.lineTo(cx - w / 2, a0 + w / 2);
    g.arc(cx, a0 + w / 2, w / 2, Math.PI, 0);
    g.lineTo(cx + w / 2, bot);
    g.closePath();
    g.fillStyle = deep ? '#050403' : 'rgba(0,0,0,.3)';
    g.fill();
    for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 9) line(g, 'rgba(0,0,0,.5)', 0.8, [[cx + Math.cos(a) * (w / 2), a0 + w / 2 + Math.sin(a) * (w / 2)], [cx + Math.cos(a) * (w / 2 + 11), a0 + w / 2 + Math.sin(a) * (w / 2 + 11)]]);
    g.strokeStyle = 'rgba(255,200,150,.14)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(cx, a0 + w / 2, w / 2 + 11, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    if (deep) {
      // The grating: iron bars, a cross bar, wet on their lit side.
      for (let x = cx - w / 2 + 10; x < cx + w / 2; x += 14) {
        line(g, '#1c1d21', 3, [[x, a0 + 14], [x, bot]]);
        line(g, 'rgba(200,190,170,.16)', 0.8, [[x + 1.2, a0 + 20], [x + 1.2, bot]]);
      }
      line(g, '#24262b', 4, [[cx - w / 2, a0 + 80], [cx + w / 2, a0 + 80]]);
    }
  }
  pipe(g, [[EXIT.x0 + 18, t + 6], [EXIT.x0 + 18, bot]], 5, 120);
  for (let y = t + 50; y < bot; y += 110) ink(g, '#24262b', () => g.rect(EXIT.x0 + 8, y, 22, 5), 0.9);
  soot(g, 3070, t + 60, 80, 40);
  cagedLamp(g, 3150, t + 40);
}
// The crane's runway: a riveted I-beam along the back wall, on a corbel at every pilaster, its top lit.
function runway(g) {
  const y = CRANE.rail - DY;
  for (let x = OPEN + 40 - 420; x < ROOM[1]; x += 210) ink(g, '#1c1d21', () => poly(g, [[x - 12, y + 12], [x + 12, y + 12], [x + 6, y + 40], [x - 6, y + 40]]), 1.2);
  ink(g, '#26282d', () => g.rect(ROOM[0], y, ROOM[1] - ROOM[0], 12), 1.4);
  g.fillStyle = '#34373d';
  g.fillRect(ROOM[0], y - 3, ROOM[1] - ROOM[0], 3);
  line(g, 'rgba(230,214,180,.22)', 1, [[ROOM[0], y - 2.5], [ROOM[1], y - 2.5]]);
  for (let x = ROOM[0] + 8; x < ROOM[1]; x += 18) oval(g, '#4a4d54', x, y + 6, 0.9, 0.9);
  // The end stop at its home end, by the end wall.
  ink(g, '#2b2d32', () => g.rect(ROOM[0] + 4, y - 16, 10, 16), 1.2);
}
// The hall's left end wall in section (Dec 8): dark brick, its face toothed course by course (no ruled edge), and the chute's bore
// through it, slanting up into the dark toward the store bay, an iron collar bolted round its mouth.
function endWall(g, r) {
  const x1 = ROOM[0];
  const top = BOX[1];
  const bot = BOX[1] + BOX[3];
  g.fillStyle = hgrad(g, BOX[0], x1 + 6, [[0, '#040303'], [0.75, '#120d0b'], [1, '#1c1411']]);
  g.beginPath();
  g.moveTo(BOX[0], top);
  for (let y = top, i = 0; y < bot; y += 9, i++) {
    const out = i % 2 ? 6 : 0;
    g.lineTo(x1 + out, y);
    g.lineTo(x1 + out, y + 9);
  }
  g.lineTo(BOX[0], bot);
  g.closePath();
  g.fill();
  for (let y = top + 9, i = 1; y < bot; y += 9, i++) line(g, 'rgba(0,0,0,.4)', 0.8, [[x1 - 60, y], [x1 + (i % 2 ? 6 : 0), y]]);
  // The fire's last warmth on the toothed face.
  for (let y = top, i = 0; y < bot; y += 9, i++) line(g, 'rgba(255,170,110,.07)', 1, [[x1 + (i % 2 ? 6 : 0) - 0.5, y + 1], [x1 + (i % 2 ? 6 : 0) - 0.5, y + 8]]);
  for (let i = 0; i < 40; i++) oval(g, 'rgba(0,0,0,.3)', x1 - 40 + r() * 46, top + r() * (bot - top), 2 + r() * 8, 1 + r() * 3);
  // The bore: black, its iron lining caught along the top and the floor.
  const yb = (x) => chuteY(x);
  g.fillStyle = '#020203';
  g.beginPath();
  poly(g, [[BOX[0], yb(BOX[0]) - 44], [x1 + 7, yb(x1) - 44], [x1 + 7, yb(x1) + 8], [BOX[0], yb(BOX[0]) + 8]]);
  g.fill();
  line(g, 'rgba(200,180,140,.14)', 1, [[x1 - 80, yb(x1 - 80) - 43], [x1 + 6, yb(x1) - 43]]);
  line(g, 'rgba(255,170,110,.12)', 1, [[x1 - 70, yb(x1 - 70) + 1], [x1 + 6, yb(x1) + 1]]);
  // The collar: a riveted flange plate round the mouth on the wall's face.
  const cy = yb(x1);
  ink(g, '#24262b', () => poly(g, [[x1 + 3, cy - 56], [x1 + 13, cy - 54], [x1 + 13, cy + 16], [x1 + 3, cy + 18]]), 1.4);
  line(g, 'rgba(220,200,160,.2)', 0.8, [[x1 + 12, cy - 53], [x1 + 12, cy + 15]]);
  for (let y = cy - 50; y < cy + 14; y += 9) oval(g, '#4a4d54', x1 + 8, y, 1.1, 1.1);
}
// The hall's dark by height (film units): the light map's base, and where sortart.js's map fades in from at the wall's seam.
export function darkByHeight(g) {
  const at = (y) => (y - BOX[1]) / BOX[3];
  return vgrad(g, BOX[1], BOX[1] + BOX[3], [[0, '#343134'], [at(40), '#48433e'], [at(150), '#5c554c'], [at(DECK + 10), '#665d52'], [at(DECK + 90), '#302b26'], [1, '#1a1816']]);
}
// The room's light map, multiplied over the world and everyone in it (the War Room's way): night-dark everywhere, the fire's warmth
// pooling from the right, a cooler fall from the roof slots, the gear pit's own dull warmth.
function paintLight(g) {
  // Dec 8 (Adrian: "we need more light"): the dark a step up, the moon through the bays' windows, the dynamo's lamps, his office.
  // Dec 8, later (Adrian: "too messy, doesn't contrast"; Area 17's way): the hall in the dark, a little more at floor height than up in
  // the roof, black down the pits; the light where you play: a lamp's pool on each floor, the fire on platform A.
  const at = (y) => (y - BOX[1]) / BOX[3];
  g.fillStyle = darkByHeight(g);
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  g.globalCompositeOperation = 'lighter';
  const bay = (k) => OPEN + 145 - 420 + k * 210;
  for (const k of WINDOWS) windowLight(g, bay(k), 96, WIN_BOT, 420, 0.42);
  for (const [x, y, fl] of LAMPS) {
    hangLight(g, x, y, fl, 1);
    glow(g, '255,214,160', x, fl - 4, 220, 0.7, 24);
  }
  glow(g, '255,180,110', (PLAT_A.x0 + PLAT_A.x1) / 2, PLAT_A.y - DY - 4, 180, 0.6, 26);
  glow(g, '255,200,130', bay(OFFICE), -20, 140, 0.8, 70);
  cagedLight(g, 3150, EXIT.y - DY + ROOM_FRONT + 40, DECK + 560, 0.9);
  glow(g, '255,180,110', 3200, 420, 260, 0.35, 240);
  // The wall's cut face between the halls, lit from both sides.
  glow(g, '255,190,130', ROOM[1] + 10, 0, 60, 0.5, 300);
  glow(g, '255,190,120', bay(OFFICE), 120, 200, 0.3, 160);
  glow(g, '255,150,70', FIRE.x, FIRE.y, 620, 0.55, 360);
  glow(g, '255,170,90', FIRE.x - 60, FIRE.y + 20, 300, 0.5, 160);
  glow(g, '120,150,210', 1080, ROOF + 200, 220, 0.25, 420);
  glow(g, '120,150,210', 1480, ROOF + 200, 260, 0.25, 440);
  glow(g, '255,150,80', 540, 260, 420, 0.5, 260);
  // The left half's roof slot, down over the chute; a little of the fire's along the chute's top.
  glow(g, '120,150,210', 555, ROOF + 210, 300, 0.6, 440);
  glow(g, '255,165,100', 640, 0, 460, 0.55, 200);
  glow(g, '255,150,80', 420, -80, 260, 0.35, 140);
  // Dec 8, latest: the loading door's cold night, the way out; the far hall past the boiler a little warmer than the dark.
  glow(g, '120,150,210', ROOM[1] - 20, EXIT.y - DY - 50, 160, 0.6, 120);
  g.globalCompositeOperation = 'source-over';
  sortSide(g);
}
// Dec 9 (Adrian, at the Sorting Line's landing 2: "i cant see the wall", its shade "buggin"): the exit ledge's brick face is the wall left
// of the Sorting Line's lower rows. Under the sill (from SEAM_LOW) its last 200 take the Sorting Line's base light, full at the wall, so
// the two maps meet there without a seam; under its bottom row both go down into the pit's dark (PIT_DARK); landing 2's lamp
// (sortart.js LAMPS, [3380, 610, 740]) lights the face too, its cone no longer cut off at the wall. Road y in, film y drawn.
function sortSide(g) {
  const x0 = ROOM[1] - 170;
  const x1 = BOX[0] + BOX[2];
  const bot = BOX[1] + BOX[3] + DY;
  const ramp = (y, a, b) => Math.max(0, Math.min(1, (y - a) / (b - a)));
  g.fillStyle = hgrad(g, x0, ROOM[1] + 30, [[0, `rgba(${SORT_BASE},0)`], [1, `rgb(${SORT_BASE})`]]);
  for (let y = SEAM_LOW[0]; y < bot; y += 10) {
    g.globalAlpha = ramp(y + 5, ...SEAM_LOW) * (1 - ramp(y + 5, ...PIT_DARK));
    g.fillRect(x0, y - DY, x1 - x0, 10);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  const [lx, ly, fl] = [3380, 610 - DY, 740 - DY];
  cone(g, '255,190,120', lx, ly + 10, 18, fl, 30 + (fl - ly) * 0.5, 0.75);
  glow(g, '255,186,116', lx, ly + 30, 120, 0.35, 90);
  glow(g, '255,212,160', lx, fl - 3, 70 + (fl - ly) * 0.45, 0.72, 22);
  // Its spill wide on the brick, so the face reads as a wall.
  glow(g, '255,190,130', lx - 60, fl - 70, 300, 0.32, 220);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = vgrad(g, PIT_DARK[0] - DY, PIT_DARK[1] - DY, [[0, `rgba(${PIT_INK},0)`], [1, `rgb(${PIT_INK})`]]);
  g.fillRect(x0, PIT_DARK[0] - DY, x1 - x0, PIT_DARK[1] - PIT_DARK[0]);
  g.fillStyle = `rgb(${PIT_INK})`;
  g.fillRect(x0, PIT_DARK[1] - DY, x1 - x0, bot - PIT_DARK[1]);
}

// q-keyed bakes (films step down like fights): call once a frame, cheap unless px changed.
export function bakeDrive(px) {
  if (back?.px !== px) back = bakeBox(px, paintBack);
  if (front?.px !== px) front = bakeBox(px, paintFront);
  if (!lightMap) lightMap = bakeBox(0.4, paintLight);
}
const blit = (g, b) => g.drawImage(b.c, BOX[0], BOX[1], BOX[2], BOX[3]);


// The back: walls, roof, boiler, the flywheel, the gears, the beam engine, the line shaft and its belts, the cables. px: the bake's
// sharpness; vis: { l, r, t, b } what the camera sees (things off it are skipped).
export function drawDriveBack(g, now, px, vis) {
  blit(g, back);
  const sp = Math.min(px, 2);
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
  const belts = [[GEARS[1][0], GEARS[1][1], 22], [FLY.x, FLY.y, 26], [DYNAMO.x - 30, DYNAMO.y - 34, 11]];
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
  // His dead lights' cut cables hanging from the trusses, swaying; their ends spit now and then. The one over the chute is the
  // chute film's to draw, in front of him.
  for (const c of CABLES) {
    if (c === CABLES[2] || vis.r < c[0] - 40 || vis.l > c[0] + 40) continue;
    drawCable(g, c, now);
  }
  // Dec 8, later (Adrian: "too messy, doesn't contrast"): the whole back sinks into the dark, machines and all, so the floors, the crane
  // and you read first; then what gives light, in front of it: the fire, Area 17's lamps over the floors.
  g.fillStyle = RECEDE;
  g.fillRect(vis.l - 10, vis.t - 10, vis.r - vis.l + 20, vis.b - vis.t + 20);
  // The fire in its door: alive, never steady.
  const f = 0.75 + 0.15 * Math.sin(now / 90) + 0.1 * Math.sin(now / 37 + 1);
  g.fillStyle = `rgb(${Math.round(200 + 55 * f)},${Math.round(90 + 60 * f)},30)`;
  g.fillRect(FIRE.x - 20, FIRE.y - 16, 40, 22);
  g.fillStyle = `rgba(255,230,150,${(0.5 * f).toFixed(3)})`;
  g.fillRect(FIRE.x - 14, FIRE.y - 6, 28, 11);
  for (let i = 0; i < 4; i++) line(g, '#0a0604', 2.4, [[FIRE.x - 18 + i * 12, FIRE.y - 18], [FIRE.x - 18 + i * 12, FIRE.y + 6]]);
  for (const [x, y] of LAMPS) if (x > vis.l - 40 && x < vis.r + 40) hangLamp(g, x, ROOF + 30, y);
}
// ---------- The crane's moving parts (Dec 8, later), in film units: the road calls them DY up, the chute film as they're parked ----------
// The crane at x, its hook at hy; `load`: [x, bottom] of what hangs on it, for the chains. Flat fills only: drawn every frame.
export function drawCrane(g, x, hy, load = null) {
  const ry = CRANE.rail - DY;
  // The bridge's end carriage on the runway: its frame, two wheels; the bridge girder seen end-on hanging under it, riveted, its gold
  // load plate.
  ink(g, '#2b2d32', () => g.rect(x - 52, ry - 22, 104, 14), 1.4);
  for (const s of [-34, 34]) {
    ink(g, '#18191c', () => g.arc(x + s, ry - 7, 7, 0, TAU), 1.2);
    oval(g, '#4a4d54', x + s, ry - 7, 2, 2);
  }
  ink(g, '#30333a', () => g.rect(x - 26, ry - 8, 52, 46), 1.5);
  line(g, 'rgba(230,214,180,.25)', 1, [[x + 24, ry - 6], [x + 24, ry + 36]]);
  for (let k = ry - 2; k < ry + 36; k += 9) {
    oval(g, '#4a4d54', x - 20, k, 1, 1);
    oval(g, '#4a4d54', x + 20, k, 1, 1);
  }
  g.fillStyle = '#8a6a34';
  g.fillRect(x - 10, ry + 12, 20, 9);
  // The hoist's two falls down to the hook block, the hook.
  const gb = ry + 38;
  for (const s of [-4, 4]) {
    line(g, '#0c0c0d', 2.2, [[x + s, gb], [x + s, hy - 14]]);
    line(g, 'rgba(220,200,160,.2)', 0.7, [[x + s + 1, gb], [x + s + 1, hy - 14]]);
  }
  ink(g, '#34373d', () => g.rect(x - 10, hy - 16, 20, 13), 1.3);
  // Dec 8, later (Adrian): a work lamp clamped to the hook block, lit (its light is driveroad.js's).
  ink(g, '#2a2c31', () => g.rect(x + 9, hy - 15, 6, 6), 1);
  oval(g, '#fff2c8', x + 16, hy - 8, 4.5, 3.5);
  oval(g, 'rgba(255,214,140,.5)', x + 16, hy - 8, 8, 6);
  for (let k = 0; k < 3; k++) {
    g.fillStyle = k % 2 ? '#111' : '#c9a24a';
    g.fillRect(x - 9 + k * 6, hy - 9, 6, 4);
  }
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x, hy - 3);
  g.lineTo(x, hy + 3);
  g.arc(x - 5, hy + 3, 5, 0, Math.PI * 0.95);
  g.stroke();
  g.strokeStyle = '#6a6e76';
  g.lineWidth = 2;
  g.stroke();
  g.lineCap = 'butt';
  if (load) {
    const t = load[1] - LOAD.h;
    for (const s of [-24, 24]) line(g, '#141518', 1.8, [[x, hy + 6], [load[0] + s, t + 3]]);
  }
}
// A casting: a cast-iron housing, its flange round the top with bolt bosses, a round boss, ribs, a lifting eye. x centre, b bottom.
export function drawCasting(g, x, b) {
  const { w, h } = LOAD;
  const x0 = x - w / 2;
  const t = b - h;
  oval(g, 'rgba(0,0,0,.4)', x, b + 1, w * 0.55, 3);
  ink(g, '#272a2f', () => g.rect(x0, t + 8, w, h - 8), 1.4);
  for (const k of [18, w - 18]) line(g, 'rgba(0,0,0,.4)', 3, [[x0 + k, t + 10], [x0 + k, b - 2]]);
  line(g, 'rgba(255,190,130,.16)', 1.2, [[x0 + w - 1.5, t + 10], [x0 + w - 1.5, b - 2]]);
  oval(g, '#1d1f23', x, t + 8 + (h - 8) / 2, 11, 11);
  oval(g, '#0e0f11', x, t + 8 + (h - 8) / 2, 5, 5);
  ink(g, '#363940', () => g.rect(x0 - 3, t + 1, w + 6, 8), 1.3);
  g.fillStyle = '#4a4d54';
  g.fillRect(x0 - 3, t + 1, w + 6, 2);
  for (let k = x0 + 4; k < x0 + w; k += 13) oval(g, '#5a5d64', k, t + 5.5, 1.4, 1.4);
  g.strokeStyle = '#4a4d54';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, t - 3, 4.5, Math.PI, 0);
  g.stroke();
}
// The pendant: its box at (x, y), its festoon cable up to the runway at `from`.
export function drawPendant(g, x, y, from) {
  const ry = CRANE.rail - DY;
  g.strokeStyle = '#0e0e10';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(from, ry + 12);
  g.quadraticCurveTo((from + x) / 2, Math.max(ry + 12, y - 10) + 30, x, y - 10);
  g.stroke();
  ink(g, '#3a3d43', () => g.rect(x - 8, y - 13, 16, 26), 1.4);
  g.fillStyle = 'rgba(230,214,180,.3)';
  g.fillRect(x - 7, y - 12, 14, 1.5);
  for (const [bx, by] of [[-3, -6], [3, -6], [-3, 1], [3, 1]]) oval(g, '#c9a24a', x + bx, y + by, 2.2, 2.2);
  oval(g, '#8a2a20', x, y + 8, 2.4, 2.4);
}
export function drawCable(g, c, now) {
  const cx = c[0];
  const top = ROOF + 30;
  const [ex, ey] = cableEnd(c, now);
  // The bend lags the swing a little.
  const mx = cx + (ex - cx) * 0.3;
  const my = top + (ey - top) * 0.6;
  g.strokeStyle = '#0b0b0c';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(cx, top);
  g.quadraticCurveTo(mx, my, ex, ey - 2);
  g.stroke();
  // Its rim caught by the fire, so it reads against the dark wall.
  g.strokeStyle = 'rgba(220,190,150,.3)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(cx + 1, top);
  g.quadraticCurveTo(mx + 1, my, ex + 1, ey - 2);
  g.stroke();
  oval(g, '#b06a30', ex, ey, 1.6, 2.4);
  // A live one spits now and then at its cut end.
  if (c[2] && (now + cx * 7) % 900 < 110) {
    oval(g, '#ffe6b0', ex, ey + 1, 3, 3);
    oval(g, 'rgba(255,190,110,.35)', ex, ey + 1, 9, 9);
  }
}
export function drawDriveFront(g) {
  blit(g, front);
}
// The light map over everything drawn so far, then the fire's own flicker on top.
export function lightDrive(g, now, vis = null) {
  g.globalCompositeOperation = 'multiply';
  blit(g, lightMap);
  // The caged lamps' beams, dust turning in them (the War Room's lampBeam), each a little off plumb.
  for (const [x, y, fl] of LAMPS) if (!vis || (x > vis.l - 140 && x < vis.r + 140)) lampBeam(g, x, y + 12, fl - y - 16, 0.06, now, (x % 3) * 0.02 - 0.02, 0.6);
  g.globalCompositeOperation = 'lighter';
  const f = 0.75 + 0.15 * Math.sin(now / 90) + 0.1 * Math.sin(now / 37 + 1);
  glow(g, '255,140,60', FIRE.x, FIRE.y, 120, 0.3 * f, 70);
  glow(g, '255,170,90', FIRE.x - 200, DECK, 300, 0.08 * f, 40);
  g.globalCompositeOperation = 'source-over';
}
