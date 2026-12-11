// Area 18's Sorting Line (Dec 8; layout drivemap.js, rules sortrun.js): the hall past the Drive Room's far wall, in its look (dark brick,
// iron pilasters, night slots in the roof, War Room light). Baked: the walls, the belts' posts and bodies, the presses' frames, the low
// beam, the floors, the extractor's opening. Live: the belts running, the extractor's fan, sparks off the grinder, the presses, the levers.
// Dec 9 (Adrian: "boring, dark, no wow"; the War Room's light): its light map, the light in the air behind the play plane, the lamps on
// top untouched. ROAD units (y down). Mine, unseen.
import { TAU, canvas, seeded, oval, line, ink, poly, vgrad, hgrad, glow, INK } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { play, playAt } from './audio.js';
import { cone, lampBeam } from './hotel.js';
import { JUNGLE as J } from './rootwater.js';
import { archWindow, brickLife, dado, gauge, hangLamp, hookLine, partsBin, pipe, soot, streaks, valve, windowLight } from './drivedeco.js';
import { block as ledge, darkByHeight } from './driveroom.js';
import { DECK, EXIT } from './drivemap.js';
import { BELTS, BELT_V, HANG_W, LAND, TORN, LEVERS, LOWS, LOW_GAP, LOW_H, LOW_W, PIT_DARK, PIT_INK, PRESSES, PRESS_HEAD, PRESS_W, ROOF, DY, SEAM_LOW, SORT_BASE, CRATES, GAP_SHRED, SILL, SORT_STEP, SORT_X, crateH, pressDown, pressWarn } from './drivemap.js';

const TOP = ROOF + DY;
// Dec 8, later: the rows 240 apart, so all of it 210 deeper.
const PIT = 770;
// The bake: from the far wall's inside face (the Drive Room draws the wall itself) to the end wall, roof to under the grinder.
// Dec 9 (Adrian: a crate falling off belt 3 "getting brighten"): down to 1060 (was 890), past anything the camera sees, so nothing falls
// out of the light map; the light fades to the pit's dark under PIT instead (paintLight).
const BOX = [SORT_X[0], TOP - 40, SORT_X[1] + 30 - SORT_X[0], 1060 - TOP];
const WALL = SORT_X[0] + 30;
const BELT_T = 16;
// Dec 8 (Adrian: more light, a background with a story; mine, unseen): night windows in three bays, caged lamps on the pilasters at each
// belt's height, the hook line carrying his mech's parts along the top toward the bay, his hand waiting on its chains by the hatch.
const BAY = (k) => WALL + 195 + k * 210;
const WINDOWS = [0, 2, 4];
const WIN = [-112, 92];
// Dec 9 (Adrian: "boring, dark, no wow"; the War Room's light the measure): Area 17's enamel lamps (the Drive Room's) hung over the
// floors you play on, each throwing a cone and a pool, no lamps on the pilasters: [x, its shade's y, the floor it lights, what it hangs
// from]. Each clear of the presses, the posts and the low beam. Mine, unseen.
const ROOFY = TOP + 30;
const LAMPS = [
  [3540, 110, 260, ROOFY],
  [3930, 110, 260, ROOFY],
  [3540, 370, 500, 292],
  [3875, 380, GAP_SHRED.y, 292],
  [4220, 370, 500, 292],
  [4470, 360, 500, ROOFY],
  [3380, 610, 740, 560],
  [3640, 610, 740, 532],
  [4040, 610, 740, 532],
  [4450, 620, 740, 532],
];
// The hall's one big thing (Dec 9, mine): the extractor in the back wall's middle bay, its fan turning slowly against the foundry's
// orange beyond it, the light it lets through lying on the wall round it.
const FAN = { x: WALL + 195 + 3 * 210, y: 30, r: 74 };
const HOOK_Y = -76;
const HAND = { x: 4560, y: 250 };
let back = null;
let lightMap = null;
let air = null;

function bakeBox(px, draw) {
  const k = Math.min(px, 3000 / BOX[2]);
  const c = canvas(BOX[2] * k, BOX[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-BOX[0], -BOX[1]);
  draw(g, seeded(1808));
  return { c, px };
}
const blit = (g, b) => g.drawImage(b.c, BOX[0], BOX[1], BOX[2], BOX[3]);
// What a press hangs from: the frame of the belt over it, or the roof.
const hangOf = ([x, y]) => {
  const over = BELTS.filter(([x0, x1, by]) => by < y && x > x0 && x < x1).sort((a, b) => b[2] - a[2])[0];
  return over ? over[2] + BELT_T + 4 : TOP + 30;
};

// A plate floor in 2.5D, the Drive Room's: its chequer top seen, the riveted face carried down `deep`, rounded ends.
function block(g, r, x0, x1, top, deep) {
  const fb = top + ROOM_BACK;
  const ff = top + ROOM_FRONT;
  g.fillStyle = vgrad(g, ff, ff + deep, [[0, '#2a2c31'], [Math.min(0.5, 30 / deep), '#1a1b1f'], [1, '#050506']]);
  g.fillRect(x0, ff, x1 - x0, deep);
  for (let x = x0 + 30; x < x1 - 10; x += 60) {
    line(g, 'rgba(0,0,0,.6)', 1.2, [[x, ff + 2], [x, ff + deep - 6]]);
    for (let y = ff + 8; y < ff + deep - 12; y += 12) oval(g, 'rgba(150,150,160,.22)', x + 4, y, 0.9, 0.9);
  }
  // Dec 9: the top a clear step lighter than the wall and the face (the Drive Room's), its lip the brightest line.
  g.fillStyle = vgrad(g, fb, ff, [[0, '#2c2b2c'], [0.6, '#48464a'], [1, '#58555a']]);
  g.fillRect(x0, fb, x1 - x0, ff - fb);
  for (let y = fb + 3; y < ff - 1; y += 4.5) {
    for (let x = x0 + ((y / 4.5) % 2 ? 0 : 5); x < x1; x += 10) line(g, 'rgba(180,180,190,.13)', 0.9, [[x, y + 1], [x + 3, y - 0.6]]);
  }
  for (let i = 0; i < (x1 - x0) / 12; i++) oval(g, 'rgba(0,0,0,.22)', x0 + r() * (x1 - x0), fb + 2 + r() * (ff - fb - 4), 4 + r() * 12, 0.8 + r() * 1.2);
  g.fillStyle = 'rgba(240,226,192,.55)';
  g.fillRect(x0, ff - 1.8, x1 - x0, 1.6);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    g.fillStyle = '#1a1b1f';
    g.beginPath();
    g.moveTo(x, fb);
    g.quadraticCurveTo(x + s * 5, (fb + ff) / 2, x, ff + deep);
    g.lineTo(x - s, ff + deep);
    g.lineTo(x - s, fb);
    g.fill();
    line(g, INK, 1.4, [[x, fb], [x + s * 3, ff], [x + s * 3, ff + deep]]);
  }
}

// A low beam (idea C's): a riveted girder LOW_W either side of x on its hanger from `top`, its foot at `bot`, the girder's lower half
// striped black and gold (the one thing that says duck).
function lowBeam(g, x, top, bot) {
  const gt = bot - LOW_H;
  ink(g, '#24262b', () => g.rect(x - HANG_W, top, HANG_W * 2, gt - top + 2), 1.3);
  line(g, 'rgba(220,200,160,.14)', 1, [[x + HANG_W - 2, top + 4], [x + HANG_W - 2, gt]]);
  for (let y = top + 8; y < gt - 6; y += 12) oval(g, '#4a4d54', x, y, 1.1, 1.1);
  // The flanges and the web.
  ink(g, '#30333a', () => g.rect(x - LOW_W, gt, LOW_W * 2, 6), 1.3);
  ink(g, '#2a2c31', () => g.rect(x - LOW_W + 3, gt + 6, LOW_W * 2 - 6, LOW_H - 12), 1.2);
  ink(g, '#30333a', () => g.rect(x - LOW_W, bot - 6, LOW_W * 2, 6), 1.3);
  g.fillStyle = 'rgba(230,214,180,.22)';
  g.fillRect(x - LOW_W, gt, LOW_W * 2, 1.5);
  for (let k = x - LOW_W + 8; k < x + LOW_W; k += 12) oval(g, '#4a4d54', k, gt + 3, 1.1, 1.1);
  g.save();
  g.beginPath();
  g.rect(x - LOW_W + 3, gt + 12, LOW_W * 2 - 6, LOW_H - 18);
  g.clip();
  g.fillStyle = '#c9a24a';
  g.fillRect(x - LOW_W, gt + 12, LOW_W * 2, LOW_H - 18);
  g.beginPath();
  for (let k = -LOW_W - 10; k < LOW_W; k += 12) poly(g, [[x + k, bot - 6], [x + k + 6, bot - 6], [x + k + 14, gt + 12], [x + k + 8, gt + 12]]);
  g.fillStyle = '#111';
  g.fill();
  g.restore();
  oval(g, 'rgba(0,0,0,.35)', x, bot + LOW_GAP - 1, LOW_W * 0.8, 2.5);
}

// A belt's still parts (Dec 9, baked; was drawn flat every frame): the rubber top seen, a steel channel frame with its lit lip and a
// bolt row, its side carried round each end into a drum housing, return rollers on brackets under it, a motor at its driven end; the
// slats going by and the drums' spokes stay live.
function beltBody(g, x0, x1, y, motor) {
  const fb = y + ROOM_BACK;
  const ff = y + ROOM_FRONT;
  const fy = ff + BELT_T;
  // Its shadow on the wall behind, soft, a little under it.
  g.fillStyle = vgrad(g, fy, fy + 70, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0 + 6, fy, x1 - x0 - 12, 70);
  for (let x = x0 + 30; x < x1 - 20; x += 46) {
    if (motor && Math.abs(x - (x1 - 52)) < 34) continue;
    line(g, '#111215', 2.2, [[x, fy], [x, fy + 7]]);
    ink(g, '#2a2c31', () => g.arc(x, fy + 10, 5, 0, TAU), 1.1);
    oval(g, '#121316', x, fy + 10, 1.6, 1.6);
    g.strokeStyle = 'rgba(220,210,190,.28)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(x, fy + 10, 4, -2.6, -0.9);
    g.stroke();
  }
  g.fillStyle = vgrad(g, fb, ff, [[0, '#121315'], [0.7, '#1e2023'], [1, '#2a2c30']]);
  g.fillRect(x0, fb, x1 - x0, ff - fb);
  g.fillStyle = vgrad(g, ff, fy, [[0, '#4a4e56'], [0.25, '#34373e'], [0.7, '#24262b'], [1, '#18191c']]);
  g.fillRect(x0, ff, x1 - x0, BELT_T);
  line(g, 'rgba(0,0,0,.55)', 1, [[x0, ff + BELT_T * 0.62], [x1, ff + BELT_T * 0.62]]);
  line(g, 'rgba(210,200,180,.14)', 0.8, [[x0, ff + BELT_T * 0.62 + 1.2], [x1, ff + BELT_T * 0.62 + 1.2]]);
  for (let x = x0 + 14; x < x1 - 6; x += 28) oval(g, '#5e626a', x, ff + 4, 1.1, 1.1);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.strokeRect(x0, ff, x1 - x0, BELT_T);
  g.fillStyle = 'rgba(240,226,192,.5)';
  g.fillRect(x0, ff - 1.6, x1 - x0, 1.5);
  // A gold and black plate at each end of the frame (the edge you mustn't stand past).
  for (const [a, b] of [[x0 + 16, x0 + 40], [x1 - 40, x1 - 16]]) {
    g.save();
    g.beginPath();
    g.rect(a, ff + 2, b - a, BELT_T - 6);
    g.clip();
    g.fillStyle = '#b8923e';
    g.fillRect(a, ff + 2, b - a, BELT_T - 6);
    g.fillStyle = '#111';
    for (let k = a - 12; k < b; k += 8) poly(g, [[k, ff + BELT_T - 4], [k + 4, ff + BELT_T - 4], [k + 10, ff + 2], [k + 6, ff + 2]]);
    g.restore();
  }
  // The drum housings: side plates round each end, a bolt circle, the shaft boss (the spokes turn live).
  for (const x of [x0, x1]) {
    ink(g, '#2c2e33', () => g.arc(x, y + 6, 15, 0, TAU), 1.5);
    g.strokeStyle = 'rgba(230,220,200,.3)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(x, y + 6, 13.5, -2.7, -0.6);
    g.stroke();
    for (let k = 0; k < 8; k++) oval(g, '#5a5d64', x + Math.cos((k / 8) * TAU) * 11, y + 6 + Math.sin((k / 8) * TAU) * 11, 1, 1);
  }
  // Its motor, under the frame at the driven end: a finned case, a brass terminal box, the guard over its chain up to the drum.
  if (motor) {
    const mx = x1 - 52;
    ink(g, '#1c1d21', () => poly(g, [[mx - 26, fy + 4], [x1 - 8, fy + 4], [x1 - 2, y + 6], [x1 - 14, y + 6]]), 1.2);
    ink(g, '#2e3035', () => g.rect(mx - 22, fy + 6, 44, 24), 1.4);
    for (let k = mx - 18; k < mx + 20; k += 5) line(g, 'rgba(0,0,0,.45)', 1, [[k, fy + 9], [k, fy + 27]]);
    g.fillStyle = 'rgba(230,220,200,.22)';
    g.fillRect(mx - 22, fy + 6, 44, 1.4);
    ink(g, '#8a6a34', () => g.rect(mx - 8, fy - 1, 14, 8), 0.9);
    oval(g, 'rgba(0,0,0,.45)', mx, fy + 31, 24, 2.5);
  }
}
// The extractor's opening in the back wall (baked): a ring of brick on edge, the foundry's orange glowing up from beyond, soot over it.
function fanHole(g) {
  const { x, y, r } = FAN;
  soot(g, x, y - r - 30, r + 30, 60);
  g.fillStyle = '#1c130e';
  g.beginPath();
  g.arc(x, y, r + 18, 0, TAU);
  g.fill();
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * TAU;
    line(g, 'rgba(0,0,0,.6)', 1.2, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18)]]);
  }
  g.strokeStyle = 'rgba(255,170,100,.22)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, y, r + 17, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();
  const fire = g.createRadialGradient(x, y + r * 0.35, 4, x, y, r);
  fire.addColorStop(0, '#ffd08a');
  fire.addColorStop(0.35, '#e8782c');
  fire.addColorStop(0.75, '#7a2a0e');
  fire.addColorStop(1, '#1a0a05');
  g.fillStyle = fire;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  // The ducting behind, dim shapes against the glow.
  g.fillStyle = 'rgba(40,14,6,.55)';
  g.fillRect(x - r, y + r * 0.45, r * 2, r * 0.6);
  line(g, 'rgba(40,14,6,.6)', 6, [[x - r * 0.8, y - r * 0.2], [x + r * 0.8, y - r * 0.35]]);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.stroke();
}
// Its rotor, baked once a sharpness and turned live: five broad swept blades, the hub; dark against the glow, a lit edge on each.
const rotors = new Map();
function rotorPic(px) {
  let c = rotors.get(px);
  if (c) return c;
  const R = FAN.r - 4;
  c = canvas(Math.ceil(R * 2 * px), Math.ceil(R * 2 * px));
  const g = c.getContext('2d');
  g.scale(px, px);
  g.translate(R, R);
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i / 5) * TAU);
    g.beginPath();
    g.moveTo(8, -6);
    g.quadraticCurveTo(R * 0.55, -R * 0.42, R - 2, -R * 0.2);
    g.quadraticCurveTo(R * 0.7, R * 0.08, 8, 6);
    g.closePath();
    g.fillStyle = '#141416';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.stroke();
    line(g, 'rgba(255,190,120,.35)', 1.2, [[10, -6], [R * 0.6, -R * 0.36]]);
    g.restore();
  }
  oval(g, '#2a2c31', 0, 0, 13, 13);
  oval(g, '#8a6a34', 0, 0, 5, 5);
  rotors.set(px, c);
  return c;
}

// A crate off the line (Dec 8, later): planked pine, a dark frame round its face, a cross brace, a stencilled mark; a tall one two stacked.
// x its middle, b its bottom. Flat fills only: drawn every frame.
function crate(g, x, b, tall) {
  const w = CRATES.w;
  oval(g, 'rgba(0,0,0,.45)', x, b + 1, w * 0.6, 3);
  const box = (bot, h) => {
    const x0 = x - w / 2;
    const t = bot - h;
    ink(g, '#6a4a2a', () => g.rect(x0, t, w, h), 1.5);
    g.fillStyle = 'rgba(0,0,0,.22)';
    for (let k = t + h / 3; k < bot - 2; k += h / 3) g.fillRect(x0 + 2, k, w - 4, 1);
    g.strokeStyle = '#3a2614';
    g.lineWidth = 3;
    g.strokeRect(x0 + 1.5, t + 1.5, w - 3, h - 3);
    line(g, '#3a2614', 3, [[x0 + 3, bot - 3], [x0 + w - 3, t + 3]]);
    g.fillStyle = 'rgba(255,225,170,.3)';
    g.fillRect(x0 + 1, t + 1, w - 2, 1.4);
    oval(g, 'rgba(20,12,6,.5)', x + 6, t + h * 0.62, 4, 2.4);
  };
  box(b, CRATES.h);
  if (tall) box(b - CRATES.h, crateH(1) - CRATES.h);
}

// ---------- A press's take (Dec 8, later, Adrian: "the same death as the grinder, same size, same blood, but squished by the piston") ----------
// Dec 9 (Adrian: too big, brutal and gory): small pieces nobody could name squeezed out both sides and tumbling, a few dark drops, a
// small pool; gone before the next. campaign.js holds you hidden there 0.6 s, then the flag.
const squishes = [];
// Dec 8, later (Adrian: "blood is too red, too saturated"): a darker, duller red than the grinder's.
const GORE = ['#8e2a26', '#6e1e1b', '#4c1412'];
// Dec 9 (Adrian: "too big and brutal"): no body; a few small pieces nobody could name, in his dark kit's colours and one in his colour.
const BITS = ['#2a2c30', '#3c3a36', '#16140f', '#2a2c30', '#3c3a36', '#24262a', null];
export function squishAt(f, col = '#c9a06a') {
  const now = performance.now();
  const r = seeded((Math.floor(now) % 99991) + 11);
  const list = (n) => Array.from({ length: n }, () => [r() * 2 - 1, r(), r()]);
  const parts = BITS.map((c, i) => {
    const n = 5 + Math.floor(r() * 3);
    const size = 3.5 + r() * 4;
    // An irregular blob: each corner its own distance out.
    const shape = Array.from({ length: n }, (_, j) => {
      const a = (j / n) * Math.PI * 2;
      const d = size * (0.6 + r() * 0.6);
      return [Math.cos(a) * d, Math.sin(a) * d * 0.8];
    });
    return { c: c ?? col, shape, s: (i % 2 ? 1 : -1) * (0.35 + r() * 0.9), up: 0.4 + r() * 0.8, spin: (r() - 0.5) * 14, late: r() * 80 };
  });
  squishes.push({ x: f.x, y: f.y, at: now, spray: list(18), pool: list(8), parts });
  play('heavyland');
}
// `front`: false under the presses (the small pool: the die covers it while it's down), true over them (the pieces, a few drops).
function drawSquish(g, front) {
  const now = performance.now();
  for (let i = squishes.length - 1; i >= 0; i--) {
    const k = squishes[i];
    const t = now - k.at;
    if (t > 4200) {
      squishes.splice(i, 1);
      continue;
    }
    if (!front) {
      // A small dark pool where it came down, fading before the next.
      g.globalAlpha = t > 3600 ? Math.max(0, 1 - (t - 3600) / 600) : 1;
      const u = Math.min(1, t / 600);
      for (let j = 0; j < k.pool.length; j++) {
        const [dx, a, b] = k.pool[j];
        J.ell(g, GORE[(j + 1) % 3], k.x + dx * (22 + 14 * u), k.y - 1 + a, (5 + b * 8) * u, (1 + a) * u);
      }
      g.globalAlpha = 1;
      continue;
    }
    // A few drops out from under the die, falling back.
    if (t < 1100) {
      for (let j = 0; j < k.spray.length; j++) {
        const [dx, a, b] = k.spray[j];
        const s = (t - a * 160) / 1000;
        if (s <= 0) continue;
        const y = k.y - 6 - (40 + b * 120) * s + 800 * s * s;
        if (y > k.y) continue;
        J.ell(g, GORE[j % 3], k.x + (dx < 0 ? -1 : 1) * (PRESS_W - 6 + (70 + b * 150) * Math.abs(dx) * s), y, 1 + b, 1 + b * 0.8);
      }
    }
    // The pieces, squeezed out both sides, up and tumbling down past the belt, each with a drop or two behind it.
    for (const p of k.parts) {
      const s = (t - p.late) / 1000;
      if (s <= 0 || s > 1.8) continue;
      const at = (q) => [k.x + p.s * (PRESS_W + 190 * q), k.y - 12 - 330 * p.up * q + 760 * q * q];
      const [px, py] = at(s);
      if (py > k.y + 260) continue;
      for (let j = 1; j < 4; j++) {
        const q = s - j * 0.035;
        if (q <= 0) break;
        const [tx, ty] = at(q);
        J.ell(g, GORE[j % 3], tx, ty, 1.4 - j * 0.25, 1.4 - j * 0.25);
      }
      g.save();
      g.translate(px, py);
      g.rotate(p.spin * s);
      ink(g, p.c, () => poly(g, p.shape), 1.2);
      J.ell(g, GORE[1], p.shape[0][0] * 0.4, p.shape[0][1] * 0.4, 1.4, 1.2);
      g.restore();
    }
  }
}

// His mech's left hand (Dec 8, mine): the size of a man, hung on two chains from the roof over the step by the hatch, waiting to go on
// down to the bay. Palm toward us, three jointed fingers half curled, the thumb, its wrist's cut cables. x, y: the wrist's top.
function mechHand(g, x, y) {
  for (const s of [-22, 22]) {
    for (let k = TOP + 30; k < y + 6; k += 7) oval(g, '#1a1b1f', x + s, k, 2, 3.6);
  }
  ink(g, '#2a2c31', () => g.rect(x - 26, y, 52, 22), 1.5);
  for (const k of [-16, -6, 4, 14]) line(g, ['#8a2a20', '#2a4a6a', '#c9a24a', '#1a1b1f'][(k + 16) / 10], 2, [[x + k, y + 22], [x + k + 3, y + 30]]);
  ink(g, '#34373d', () => poly(g, [[x - 34, y + 22], [x + 34, y + 22], [x + 38, y + 78], [x - 30, y + 82]]), 1.6);
  g.fillStyle = 'rgba(230,214,180,.18)';
  g.fillRect(x - 33, y + 23, 66, 1.6);
  for (const [a, b] of [[-24, 34], [24, 34], [-22, 70], [26, 70]]) oval(g, '#5a5d64', x + a, y + b, 1.6, 1.6);
  oval(g, '#1d1f23', x + 2, y + 50, 13, 13);
  oval(g, '#c9a24a', x + 2, y + 50, 5, 5);
  // Fingers, three joints each, curled in a little more each joint.
  [-22, -4, 14].forEach((fx, i) => {
    let px = x + fx;
    let py = y + 80;
    let a = Math.PI / 2 - 0.1 + i * 0.05;
    for (let j = 0; j < 3; j++) {
      const L = 22 - j * 3;
      const nx = px + Math.cos(a) * L;
      const ny = py + Math.sin(a) * L;
      line(g, INK, 13 - j, [[px, py], [nx, ny]]);
      line(g, j % 2 ? '#2e3035' : '#3a3d43', 10 - j, [[px, py], [nx, ny]]);
      oval(g, '#55585f', px, py, 2.4, 2.4);
      px = nx;
      py = ny;
      a += 0.35;
    }
  });
  line(g, INK, 13, [[x + 34, y + 44], [x + 52, y + 62], [x + 50, y + 82]]);
  line(g, '#3a3d43', 10, [[x + 34, y + 44], [x + 52, y + 62], [x + 50, y + 82]]);
  oval(g, '#55585f', x + 52, y + 62, 2.4, 2.4);
}
function paintBack(g, r) {
  const [, x1] = SORT_X;
  g.fillStyle = '#020203';
  g.fillRect(WALL, BOX[1], BOX[2], BOX[3]);
  // The wall: the Drive Room's dark brick, warmer low down over the grinder.
  g.fillStyle = vgrad(g, TOP + 30, PIT, [[0, '#120e0c'], [0.7, '#1a1310'], [1, '#24140e']]);
  g.fillRect(WALL, TOP + 30, x1 - WALL, PIT - TOP - 30);
  for (let y = TOP + 34; y < PIT; y += 9) {
    line(g, 'rgba(0,0,0,.35)', 0.8, [[WALL, y], [x1, y]]);
    for (let x = WALL + ((y / 9) % 2 ? 0 : 11); x < x1; x += 22) line(g, 'rgba(0,0,0,.25)', 0.6, [[x, y], [x, y + 9]]);
  }
  for (let i = 0; i < 160; i++) oval(g, r() < 0.5 ? 'rgba(0,0,0,.2)' : 'rgba(120,80,60,.07)', WALL + r() * (x1 - WALL), TOP + 40 + r() * (PIT - TOP - 40), 4 + r() * 14, 2 + r() * 4);
  brickLife(g, WALL, x1, TOP + 40, PIT - 30, r);
  for (const k of WINDOWS) archWindow(g, BAY(k), 96, WIN[0], WIN[1], r);
  // Dec 9: the bays with no window a blind arch each (big shapes on the brick, the Drive Room's), the middle one the extractor's.
  for (let k = 0; BAY(k) < x1 - 60; k++) {
    if (WINDOWS.includes(k) || k === 3) continue;
    const cx = BAY(k);
    g.beginPath();
    g.moveTo(cx - 58, PIT);
    g.lineTo(cx - 58, WIN[0] + 50);
    g.arc(cx, WIN[0] + 50, 58, Math.PI, 0);
    g.lineTo(cx + 58, PIT);
    g.closePath();
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, WIN[0] + 50, 70, Math.PI, 0);
    g.stroke();
    for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 10) line(g, 'rgba(0,0,0,.45)', 0.8, [[cx + Math.cos(a) * 58, WIN[0] + 50 + Math.sin(a) * 58], [cx + Math.cos(a) * 70, WIN[0] + 50 + Math.sin(a) * 70]]);
    line(g, 'rgba(200,140,100,.14)', 1.4, [[cx + 56, PIT], [cx + 56, WIN[0] + 50]]);
  }
  fanHole(g);
  dado(g, WALL, x1, 680, PIT - 8, r);
  // Iron pilasters, riveted, on the Drive Room's beat.
  for (let x = WALL + 90; x < x1; x += 210) {
    g.fillStyle = hgrad(g, x - 9, x + 9, [[0, '#0d0e10'], [0.4, '#3a3d43'], [1, '#15161a']]);
    g.fillRect(x - 9, TOP + 30, 18, PIT - TOP - 30);
    line(g, INK, 1.2, [[x - 9, TOP + 30], [x - 9, PIT]]);
    line(g, INK, 1.2, [[x + 9, TOP + 30], [x + 9, PIT]]);
    for (let y = TOP + 40; y < PIT; y += 14) oval(g, '#4a4d54', x, y, 1, 1);
    streaks(g, x - 6, x + 6, TOP + 60, 140, 3, r);
  }
  // The steam main and a water pipe along the wall over belt 1, a valve, a gauge; the dynamo's conduit to the lamps.
  pipe(g, [[WALL, 200], [x1, 200]], 7, 180, true);
  streaks(g, WALL, x1, 208, 50, 24, r);
  valve(g, 3720, 193);
  gauge(g, 4330, 174, 9, 0.62);
  // The hook line's rail brackets from the trusses (the rail and its hooks run live).
  for (let x = WALL + 60; x < x1; x += 240) line(g, '#141518', 3, [[x, TOP + 30], [x, HOOK_Y - 4]]);
  mechHand(g, HAND.x, HAND.y);
  // The roof: two night slots, the trusses black against them.
  for (const [sx, sw] of [[3560, 190], [4180, 220]]) {
    g.fillStyle = '#16202e';
    g.fillRect(sx, TOP + 4, sw, 22);
    for (let i = 0; i < 8; i++) oval(g, 'rgba(220,230,255,.7)', sx + r() * sw, TOP + 8 + r() * 14, 0.6, 0.6);
  }
  g.fillStyle = '#060607';
  g.fillRect(WALL, TOP + 26, x1 - WALL, 12);
  for (let x = WALL - 30; x < x1; x += 120) {
    line(g, '#0b0c0e', 4, [[x, TOP + 32], [x + 60, TOP - 2], [x + 120, TOP + 32]]);
    line(g, '#0b0c0e', 3, [[x + 60, TOP - 2], [x + 60, TOP + 32]]);
  }
  // The grinder's pit under it all.
  g.fillStyle = vgrad(g, PIT - 20, BOX[1] + BOX[3], [[0, '#0c0a09'], [1, '#020202']]);
  g.fillRect(WALL, PIT - 20, x1 - WALL, BOX[1] + BOX[3] - PIT + 20);
  // Each belt on its posts, down into the pit: the posts behind the belts under them.
  for (const [x0, x1b, y] of BELTS) {
    for (const px of [x0 + 30, (x0 + x1b) / 2, x1b - 30]) {
      // Down to the belt under it, or into the pit.
      const under = BELTS.filter(([a, b, by]) => by > y && px > a && px < b).sort((a, b) => a[2] - b[2])[0];
      const bot = under ? under[2] : 870;
      ink(g, '#16171a', () => g.rect(px - 7, y + BELT_T, 14, bot - y - BELT_T), 1.2);
      line(g, 'rgba(200,180,140,.1)', 1, [[px + 5, y + BELT_T + 4], [px + 5, bot - 20]]);
    }
  }
  // Under belt 2's gap, the grinder's hopper (Dec 9): a riveted steel funnel under its guard's lip (driveroad.js draws the rollers and the
  // lip), lit on its upper edge, its spout down behind belt 3.
  {
    const a = GAP_SHRED.x0 - 8;
    const b = GAP_SHRED.x1 + 8;
    const y0 = GAP_SHRED.y + 34;
    const y1 = y0 + 64;
    const hop = [[a, y0], [b, y0], [b - 34, y1], [a + 34, y1]];
    g.fillStyle = vgrad(g, y0, y1 + 60, [[0, '#3a3d44'], [0.5, '#24262b'], [1, '#0e0f11']]);
    poly(g, [...hop.slice(0, 2), [b - 34, y1], [b - 40, y1 + 60], [a + 40, y1 + 60], [a + 34, y1]]);
    g.fill();
    line(g, INK, 1.6, [...hop, hop[0]]);
    line(g, INK, 1.4, [[a + 40, y1], [a + 40, y1 + 60]]);
    line(g, INK, 1.4, [[b - 40, y1], [b - 40, y1 + 60]]);
    g.fillStyle = 'rgba(240,226,192,.35)';
    g.fillRect(a, y0, b - a, 1.4);
    for (let k = 0; k < 7; k++) oval(g, '#5e626a', a + 10 + ((b - a - 20) * k) / 6, y0 + 6, 1.2, 1.2);
    for (const t of [0.35, 0.7]) line(g, 'rgba(0,0,0,.45)', 1, [[a + 34 * t, y0 + 64 * t], [b - 34 * t, y0 + 64 * t]]);
    streaks(g, a + 20, b - 20, y0 + 8, 50, 5, seeded(41), '70,20,14');
  }
  // Each belt's body (Dec 9): the driven end of belts 1 and 3 and belt 2's right half carry a motor.
  BELTS.forEach(([x0, x1b, y], i) => beltBody(g, x0, x1b, y, i !== 1));
  // The presses' frames: two guide rods from what each hangs from down past its head's rest, a crosshead with its cylinder.
  for (const p of PRESSES) {
    const [x, y, , , stroke] = p;
    const hang = hangOf(p);
    const rest = y - stroke - PRESS_HEAD;
    for (const s of [-1, 1]) {
      line(g, INK, 6, [[x + s * (PRESS_W - 4), hang], [x + s * (PRESS_W - 4), rest + PRESS_HEAD - 6]]);
      line(g, '#34373d', 3.5, [[x + s * (PRESS_W - 4), hang], [x + s * (PRESS_W - 4), rest + PRESS_HEAD - 6]]);
    }
    ink(g, '#2a2c31', () => g.rect(x - PRESS_W - 4, hang, PRESS_W * 2 + 8, 10), 1.3);
    if (rest - hang > 40) ink(g, '#24262b', () => g.rect(x - 12, hang + 10, 24, Math.min(46, rest - hang - 20)), 1.3);
    oval(g, '#4a1a14', x + PRESS_W - 6, hang + 5, 2.4, 2.4);
  }
  // The low beams, from the roof or the belt over them.
  for (const [x, y] of LOWS) {
    const over = BELTS.filter(([x0, x1b, by]) => by < y && x > x0 && x < x1b).sort((a, b) => b[2] - a[2])[0];
    lowBeam(g, x, over ? over[2] + BELT_T : TOP + 30, y - LOW_GAP);
  }
  // Dec 8: the landings and the step stand on iron columns down into the pit (they floated); landing 1's stand on the step under it.
  for (const f of [...LAND, SORT_STEP]) {
    for (const px of [f.x0 + 26, f.x1 - 26]) {
      const under = [...LAND, SORT_STEP].filter((o) => o.y > f.y && px > o.x0 && px < o.x1).sort((a, b) => a.y - b.y)[0];
      const bot = under ? under.y : 870;
      ink(g, '#18191c', () => g.rect(px - 8, f.y + 20, 16, bot - f.y - 20), 1.2);
      line(g, 'rgba(200,180,140,.12)', 1, [[px + 6, f.y + 24], [px + 6, bot - 4]]);
    }
  }
  // Belt 3's feed (Dec 8, later): a low door in the back wall at the belt's far end, under landing 1, its shutter rolled up, the crates
  // pushed out of the dark through it.
  {
    const x = CRATES.x;
    const y = CRATES.y + ROOM_BACK;
    ink(g, '#24262b', () => g.rect(x - 34, y - 78, 68, 78), 1.5);
    g.fillStyle = vgrad(g, y - 70, y, [[0, '#050505'], [1, '#0e0c0b']]);
    g.fillRect(x - 26, y - 70, 52, 70);
    ink(g, '#30333a', () => g.rect(x - 30, y - 82, 60, 14), 1.3);
    for (let k = y - 80; k < y - 70; k += 3) line(g, 'rgba(0,0,0,.45)', 0.8, [[x - 29, k], [x + 29, k]]);
    g.fillStyle = 'rgba(230,214,180,.2)';
    g.fillRect(x - 30, y - 82, 60, 1.4);
    // Gold and black on its jambs: the one warning.
    for (const sx of [x - 30, x + 26]) {
      g.save();
      g.beginPath();
      g.rect(sx, y - 66, 4, 66);
      g.clip();
      g.fillStyle = '#c9a24a';
      g.fillRect(sx, y - 66, 4, 66);
      g.fillStyle = '#111';
      for (let k = y - 66; k < y; k += 10) g.fillRect(sx, k, 4, 5);
      g.restore();
    }
  }
  // The floors: the sill through the wall, the landings, the step and its hatch (the Mech bay's light under it).
  // Dec 8 (Adrian: the sill was a lit slab of its own and the wall didn't feel connected): the exit ledge's own block carried on through
  // the doorway to belt 1, its brick face down to the bottom (drawn from the ledge's start so its courses line up; the bake cuts it at
  // the wall), so the floor is one piece and everything under it one texture.
  ledge(g, r, EXIT.x0, SILL.x1, SILL.y, DECK + 560 - (EXIT.y - DY), true);
  for (const L of LAND) block(g, r, L.x0, L.x1, L.y, 26);
  block(g, r, SORT_STEP.x0, SORT_STEP.x1, SORT_STEP.y, 30);
  // What the line sorted: a bin of bolts on landing 1, the rejects' bin on landing 2.
  partsBin(g, LAND[0].x1 - 26, LAND[0].y - 6);
  partsBin(g, LAND[1].x0 + 22, LAND[1].y - 6, true);
  // The end wall in section, down to the torn hole's head (Dec 9: the hatch gone; hangart.js draws the hole's torn edges and the plate),
  // and on under the step's face into the pit.
  g.fillStyle = '#0d0a09';
  const low = SORT_STEP.y + ROOM_FRONT + 30;
  for (const [a, b] of [[BOX[1], TORN.head], [low, BOX[1] + BOX[3]]]) {
    g.fillRect(x1, a, 30, b - a);
    for (let y = a, i = 0; y < b; y += 9, i++) g.fillRect(x1 - (i % 2 ? 6 : 0), y, 6, Math.min(9, b - y));
  }
}

// The light: night-dark, the cold of the roof slots and the wall's opening, the Mech bay's orange up through the hatch, the grinder's
// own dull warmth below.
function paintLight(g) {
  // From the wall's inside face only: the Drive Room's own light map covers the wall and the sill in it. Dec 9: to the end wall only,
  // the Hangar's map (hangart.js) from there.
  g.beginPath();
  g.rect(WALL, BOX[1], SORT_X[1] - WALL, BOX[3]);
  g.clip();
  // Dec 9 (Adrian: "boring, dark"; the War Room's light): a cool dark between the lamps, warm cones and pools on every floor, the
  // foundry's orange through the extractor, the grinder's glow up from below, the night at the windows; each belt's shadow under it.
  g.fillStyle = `rgb(${SORT_BASE})`;
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  // Dec 8 (Adrian: the floor and the brick under it changed light at the wall): the Drive Room's dark by height at the wall, fading
  // out over 160, so the two maps meet without a seam.
  // Dec 9 (Adrian, landing 2: "shade is buggin", "i cant see the wall"): only round the sill, where the maps meet, fading out by
  // SEAM_LOW; under that the hall's lamps light right up to the wall and the Drive Room's map carries this base on (driveroom.js).
  g.save();
  g.translate(0, DY);
  g.fillStyle = darkByHeight(g);
  for (let y = BOX[1]; y < SEAM_LOW[1]; y += 10) {
    const v = y < SEAM_LOW[0] ? 1 : 1 - (y - SEAM_LOW[0]) / (SEAM_LOW[1] - SEAM_LOW[0]);
    for (let i = 0; i < 32; i++) {
      g.globalAlpha = v * (1 - i / 32);
      g.fillRect(WALL + i * 5, y - DY, 5, 10);
    }
  }
  g.globalAlpha = 1;
  g.restore();
  g.globalCompositeOperation = 'lighter';
  for (const k of WINDOWS) windowLight(g, BAY(k), 96, WIN[1], 360, 0.42);
  for (const [x, y, fl] of LAMPS) {
    const d = fl - y;
    cone(g, '255,190,120', x, y + 10, 18, fl, 30 + d * 0.5, 0.75);
    glow(g, '255,186,116', x, y + 30, 120, 0.35, 90);
    glow(g, '255,212,160', x, fl - 3, 70 + d * 0.45, 0.72, 22);
  }
  glow(g, '255,150,70', FAN.x, FAN.y, 320, 0.75, 260);
  glow(g, '255,170,90', FAN.x, FAN.y, 120, 0.8, 120);
  for (let x = 3460; x < 4400; x += 220) glow(g, '255,120,50', x, PIT + 40, 260, 0.25, 150);
  glow(g, '255,200,140', HAND.x, HAND.y + 60, 120, 0.35, 90);
  glow(g, '120,150,210', 3655, TOP + 220, 280, 0.3, 440);
  glow(g, '120,150,210', 4290, TOP + 220, 300, 0.3, 460);
  // The Drive Room's warmth on the wall's cut face carried on past the bake's seam (a cold glow here lit the sill blue).
  glow(g, '255,190,130', SILL.x0 + 10, DY, 60, 0.5, 300);
  glow(g, '255,180,110', 3200, 420 + DY, 260, 0.35, 240);
  // Dec 9: the Hangar's moonlight and its wreck's embers in through the torn hole.
  glow(g, '200,180,170', TORN.x, (TORN.head + SORT_STEP.y) / 2, 300, 0.7, 120);
  g.globalCompositeOperation = 'source-over';
  // Dec 9 (Adrian: "the shade below is too light"): under the bottom row the light goes down into the pit's dark, smoothly, the same as
  // the Drive Room's map does by the wall (PIT_DARK).
  g.fillStyle = vgrad(g, PIT_DARK[0], PIT_DARK[1], [[0, `rgba(${PIT_INK},0)`], [1, `rgb(${PIT_INK})`]]);
  g.fillRect(WALL, PIT_DARK[0], BOX[2], PIT_DARK[1] - PIT_DARK[0]);
  g.fillStyle = `rgb(${PIT_INK})`;
  g.fillRect(WALL, PIT_DARK[1], BOX[2], BOX[1] + BOX[3] - PIT_DARK[1]);
  // Under each belt and landing its shadow on the wall (the lamps are over them).
  for (const [x0, x1, y] of [...BELTS, ...LAND.map((L) => [L.x0, L.x1, L.y])]) {
    const fy = y + ROOM_FRONT + BELT_T;
    g.fillStyle = vgrad(g, fy, fy + 110, [[0, 'rgba(12,12,20,.7)'], [1, 'rgba(12,12,20,0)']]);
    g.fillRect(x0 - 10, fy, x1 - x0 + 20, 110);
  }
}
// The light in the air (Dec 9), added behind the floors and everyone (docs/art-upgrade.md: light never over the play plane): faint haze
// in each lamp's cone, the extractor's halo, the grinder's glow, the night's shafts from the roof slots. Baked low; one stamp a frame.
function paintAir(g) {
  g.beginPath();
  g.rect(WALL, BOX[1], BOX[2], BOX[3]);
  g.clip();
  for (const [x, y, fl] of LAMPS) cone(g, '255,190,120', x, y + 10, 14, fl, 24 + (fl - y) * 0.42, 0.16);
  glow(g, '255,150,70', FAN.x, FAN.y, 190, 0.35, 170);
  for (let x = 3460; x < 4400; x += 220) glow(g, '255,120,50', x, PIT + 30, 200, 0.16, 110);
  cone(g, '150,170,220', 3655, TOP + 26, 70, 520, 160, 0.07);
  cone(g, '150,170,220', 4290, TOP + 26, 80, 520, 170, 0.07);
}

// Where a sound comes from (Dec 9, the hall's sounds; driveroad.js uses it too): `far` 1 at the camera's middle to 0 most of a screen
// off (rows count 1.5x, so the row you're on is loudest); `at` plays it from there, panned, quieter by the square, unheard when faint.
export function earOf(seen) {
  const mx = seen.l + seen.w / 2;
  const my = seen.t + seen.h / 2;
  const far = (x, y = my) => Math.max(0, 1 - Math.hypot(x - mx, (y - my) * 1.5) / (seen.w * 0.8));
  const at = (name, x, y, k = 1) => {
    const v = far(x, y) ** 2 * k;
    if (v > 0.03) playAt(name, ((x - mx) / seen.w) * 1.4, v);
  };
  return { mx, my, far, at };
}

// The camp last drawn, for the sounds: a clank when a lever goes over; each press's beep as it trembles, its stamp, its hiss as it rises;
// a crate dropped out of the feed, one going into the grinder.
let heard = null;
const fresh = (dc) => dc.filter(([x]) => x >= CRATES.x - 8).length;
const gone = (dc) => dc.filter(([, b]) => b > BELTS[3][2] + 110).length;
function hear(camp, seen) {
  if (!camp?.dl || heard?.dt === camp.dt) return;
  const { at } = earOf(seen);
  const t = camp.dt;
  const dc = camp.dc ?? [];
  if (heard && heard.dl.some((v, i) => v !== camp.dl[i])) play('clank');
  for (const p of PRESSES) {
    const y = p[1] - p[4];
    if (pressWarn(p, t) && !pressWarn(p, t - 1)) at('warn', p[0], y, 0.8);
    const d = pressDown(p, t);
    const was = pressDown(p, t - 1);
    if (d === 1 && was < 1) at('stamp', p[0], y);
    if (d < 1 && was === 1) at('presshiss', p[0], y, 0.8);
  }
  if (heard && fresh(dc) > heard.fresh) at('boxdrop', CRATES.x, CRATES.y, 0.7);
  if (heard && gone(dc) > heard.gone) at('splinter', BELTS[3][0], BELTS[3][2] + 120, 0.8);
  heard = { dt: t, dl: camp.dl, fresh: fresh(dc), gone: gone(dc) };
}

// Behind everyone. seen: what the camera sees; q: the sharpness; u: how far into the next step; you: [x, y].
export function drawSort(g, seen, camp, q, u, you) {
  if (seen.l + seen.w < SORT_X[0] || !camp?.dv) return;
  if (back?.px !== q) back = bakeBox(q, paintBack);
  if (!lightMap) lightMap = bakeBox(0.4, paintLight);
  if (!air) air = bakeBox(0.25, paintAir);
  hear(camp, seen);
  const t = camp.dt + Math.min(1, Math.max(0, u));
  const ms = t * (1000 / 30);
  blit(g, back);
  // The extractor's fan turning against the glow, its two guard bars over it.
  if (seen.l < FAN.x + FAN.r && seen.l + seen.w > FAN.x - FAN.r) {
    const R = FAN.r - 4;
    g.save();
    g.translate(FAN.x, FAN.y);
    g.rotate(ms * 0.0011);
    g.drawImage(rotorPic(Math.min(q, 2)), -R, -R, R * 2, R * 2);
    g.restore();
    for (const a of [0.5, 2.07]) {
      const dx = Math.cos(a) * FAN.r;
      const dy = Math.sin(a) * FAN.r;
      line(g, INK, 4, [[FAN.x - dx, FAN.y - dy], [FAN.x + dx, FAN.y + dy]]);
      line(g, '#3a3d43', 2, [[FAN.x - dx, FAN.y - dy], [FAN.x + dx, FAN.y + dy]]);
    }
  }
  // Sparks thrown up off the grinder's teeth now and then, falling back into the pit.
  for (let i = 0; i < 14; i++) {
    const per = 1300 + (i % 5) * 170;
    const ph = ((ms + i * 397) % per) / per;
    if (ph > 0.7) continue;
    const k = ph / 0.7;
    const sx = 3480 + ((i * 0.6180339) % 1) * 840 + (i % 2 ? 1 : -1) * k * (20 + (i % 3) * 12);
    const sy = PIT + 6 - (120 + (i % 4) * 40) * k + 230 * k * k;
    g.fillStyle = i % 3 ? `rgba(255,200,110,${(1 - k).toFixed(2)})` : `rgba(255,240,190,${(1 - k).toFixed(2)})`;
    g.fillRect(sx, sy, 2.2, 2.2);
  }
  // The light in the air, behind everything that stands or runs.
  g.globalCompositeOperation = 'lighter';
  blit(g, air);
  g.globalCompositeOperation = 'source-over';
  // The hook line (Dec 8): his mech's parts going by along the top, toward the bay.
  hookLine(g, WALL, SORT_X[1], HOOK_Y, t * (1000 / 30), { l: seen.l, r: seen.l + seen.w });
  // The belts' moving parts (their bodies are baked, beltBody): the slats going by on the top, the drums' spokes turning.
  BELTS.forEach(([x0, x1, y], i) => {
    const fb = y + ROOM_BACK;
    const ff = y + ROOM_FRONT;
    const off = (((t * camp.dv[i] * BELT_V) % 22) + 22) % 22;
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let x = x0 + off; x < x1; x += 22) g.fillRect(x, fb + 1, 2, ff - fb - 2);
    g.fillStyle = 'rgba(210,200,180,.14)';
    for (let x = x0 + off + 2; x < x1; x += 22) g.fillRect(x, fb + 1, 1.4, ff - fb - 2);
    for (const x of [x0, x1]) {
      const a = (t * camp.dv[i] * BELT_V) / 13;
      for (const b of [a, a + Math.PI / 2]) line(g, '#121316', 2, [[x - Math.cos(b) * 9, y + 6 - Math.sin(b) * 9], [x + Math.cos(b) * 9, y + 6 + Math.sin(b) * 9]]);
      oval(g, '#3a3d43', x, y + 6, 3.5, 3.5);
    }
    // Which way it runs: a faint gold chevron on the frame at each end.
    const d = camp.dv[i];
    for (const x of [x0 + 40, x1 - 40]) line(g, 'rgba(201,162,74,.5)', 2, [[x - d * 4, ff + 4], [x + d * 4, ff + 8], [x - d * 4, ff + 12]]);
  });
  // Under belt 2's gap: Area 17's grinder (Dec 9, Adrian; driveroad.js `BEDS` draws it there, as under every other drop).
  // Belt 3's crates, where they are this frame (on the belt they go its way; off its end they fall).
  const ut = t - camp.dt;
  for (const [x, b, k] of camp.dc ?? []) crate(g, b === CRATES.y ? x - ut * BELT_V : x, b, k);
  drawSquish(g, false);
  // The presses: the rod and the head, where it is in its stroke; it trembles before it drops, its lamp lit.
  for (const p of PRESSES) {
    const [x, y, , , stroke] = p;
    const hang = hangOf(p);
    const warn = pressWarn(p, Math.floor(t));
    const shake = warn ? Math.sin(t * 9) * 1.2 : 0;
    const bot = y - (1 - pressDown(p, t)) * stroke + shake;
    const top = bot - PRESS_HEAD;
    // Dec 9: a chrome rod with its shine, the head in relief (a lit left edge, a shaded right, a bevel, a recessed band), bolts.
    line(g, INK, 10, [[x, hang + 8], [x, top]]);
    line(g, '#767b84', 5.5, [[x, hang + 8], [x, top]]);
    line(g, 'rgba(235,240,248,.55)', 1.3, [[x - 1.4, hang + 8], [x - 1.4, top]]);
    g.fillStyle = INK;
    g.fillRect(x - PRESS_W - 1.5, top - 1.5, PRESS_W * 2 + 3, PRESS_HEAD + 3);
    g.fillStyle = '#383b42';
    g.fillRect(x - PRESS_W, top, PRESS_W * 2, PRESS_HEAD);
    g.fillStyle = '#4e525a';
    g.fillRect(x - PRESS_W, top, 4, PRESS_HEAD - 9);
    g.fillStyle = '#212328';
    g.fillRect(x + PRESS_W - 5, top, 5, PRESS_HEAD - 9);
    g.fillStyle = 'rgba(240,226,192,.38)';
    g.fillRect(x - PRESS_W, top, PRESS_W * 2, 1.6);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x - PRESS_W + 4, top + 13, PRESS_W * 2 - 9, 3);
    for (const k of [-1, 1]) oval(g, '#5e626a', x + k * (PRESS_W - 8), top + 7, 1.7, 1.7);
    // The puff off the die as it lands.
    const u = (((Math.floor(t) + p[3]) % p[2]) + p[2]) % p[2];
    const since = u - (p[2] - 16 + 2);
    if (since >= 0 && since < 8) {
      const k = since / 8;
      for (const sd of [-1, 1]) glow(g, '196,190,180', x + sd * (PRESS_W + 6 + k * 20), y - 5 - k * 8, 10 + k * 14, 0.32 * (1 - k), 6 + k * 8);
    }
    // The die's face, striped, the one gold on it.
    g.save();
    g.beginPath();
    g.rect(x - PRESS_W, bot - 9, PRESS_W * 2, 9);
    g.clip();
    g.fillStyle = '#c9a24a';
    g.fillRect(x - PRESS_W, bot - 9, PRESS_W * 2, 9);
    g.fillStyle = '#111';
    g.beginPath();
    for (let k = -PRESS_W - 10; k < PRESS_W; k += 12) poly(g, [[x + k, bot], [x + k + 6, bot], [x + k + 15, bot - 9], [x + k + 9, bot - 9]]);
    g.fill();
    g.restore();
    line(g, INK, 1.5, [[x - PRESS_W, bot], [x + PRESS_W, bot]]);
    if (warn) {
      oval(g, '#ff5a3a', x + PRESS_W - 6, hang + 5, 2.4, 2.4);
      oval(g, 'rgba(255,90,58,.3)', x + PRESS_W - 6, hang + 5, 7, 7);
    }
  }
  drawSquish(g, true);
  // The levers: a post and a box on the landing, the handle over one way or the other.
  LEVERS.forEach(([x, y], i) => {
    const b = y + ROOM_BACK + 4;
    ink(g, '#2a2c31', () => g.rect(x - 9, b - 22, 18, 22), 1.4);
    oval(g, '#4a4d54', x, b - 16, 1.4, 1.4);
    const a = camp.dl[i] ? 0.55 : -0.55;
    const hx = x + Math.sin(a) * 30;
    const hy = b - 18 - Math.cos(a) * 30;
    line(g, INK, 5, [[x, b - 18], [hx, hy]]);
    line(g, '#8a6a34', 3, [[x, b - 18], [hx, hy]]);
    oval(g, '#c9a24a', hx, hy, 4.5, 4.5);
    line(g, INK, 1, [[hx - 4, hy], [hx + 4, hy]]);
  });
}

// Over everyone: the hall's light map.
export function lightSort(g, seen, now = 0) {
  if (!lightMap || seen.l + seen.w < SORT_X[0]) return;
  g.globalCompositeOperation = 'multiply';
  blit(g, lightMap);
  g.globalCompositeOperation = 'source-over';
  // The lamps themselves over it, untouched (the War Room's way), their beams and the dust turning in them.
  for (const [x, y, fl, top] of LAMPS) {
    if (x < seen.l - 140 || x > seen.l + seen.w + 140) continue;
    lampBeam(g, x, y + 12, fl - y - 16, 0.08, now, 0, 0.55);
    if (top > ROOFY && !BELTS.some(([a, b, by]) => x > a && x < b && Math.abs(by + 32 - top) < 6) && !LAND.some((L) => x > L.x0 && x < L.x1)) {
      // On the wall: a bracket.
      line(g, INK, 4, [[x - 18, top], [x, top]]);
      line(g, '#2e3035', 2.4, [[x - 18, top], [x, top]]);
    }
    hangLamp(g, x, top, y);
  }
}
