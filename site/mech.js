// Mech William, drawn (Area 14, docs/mech.md): "The Boiler". His frames are baked once per stage and stamped; his effects ride the shared
// particle cap (fx.js); Furnace Floor fades the map's own baked hot plates in; his knockout is a short film. No rules here: the room decides
// everything (sim.js mechStep, campaign.js mechKit), this only shows it. Mine, unconfirmed: all of the art, timings of the film, and the HUD words.
import * as Art from './art.js';
import { play, setMechTier, setSong } from './audio.js';
import { MECH_TIMES, SCAN_R, SCAN_Y, WRECK_STEPS } from './campaign.js';
import { addShake, drawHound, fxBit, fxBurst, fxEffect, fxRing, fxShout, fxSmoke } from './fx.js';
import { CREAM, GOLD, INK, drawHero, outlined, star } from './heroes.js';
import { BEAM_STEPS, HANDLER, HEAT_BURN, HEAT_COOL, HEAT_WARN, MECH_ARMOUR, MECH_K, PLATFORMS, STEPS_PER_SEC, SWEEP_STEPS, W, mechStage } from './sim.js';
import { BAY_W, bayKickLong, bayBeat, bayVX, hallShock, setBayHeatLong, setBayOut, setBayRed } from './longbay.js';
import { drawBlastOver, drawBlastUnder, resetBlasts } from './mechblast.js';
import { drawArmWeapon, drawBackParts, drawPods, drawRam, drawVents, partKick, partState, resetParts, stepParts } from './mechparts.js';
import { HOLES } from './bayhall.js';
import { drawKitBack, drawKitFront, drawKitGlow, drawRigBack, drawRigFront, drawRigGlow, drawTug, kitTrigger, rigTrigger, tugYank } from './mechfx.js';
export { tugLean } from './mechfx.js';
import { glow, keycap, yellowArrow } from './paint.js';
import { BODY_BOX, bodyPose, paintBarrels, paintDisc, paintHood, paintRobot, partAt } from './mechbody.js';
import { GREG_SEAT } from './longbay.js';
import { drawMechNets, netPose } from './mechnet.js';
// Dec 7: his new body's live points (mechbody.js), in world units: the core, the stacks' tops, the visor, the gun's muzzle.
const LIVE_CORE = [16, -51];
const LIVE_STACKS = [[-44, -138], [-28, -134]];
// Where his Charge tilt turns him: about his middle (Dec 10).
const TILT_Y = 80;
// Dec 7 (Adrian): 3x your size; his frames were drawn for 2x.
const MS = MECH_K / 2;

const T = MECH_TIMES;
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = (p) => p * p * (3 - 2 * p);
// The same few numbers every time for one stage's damage, so frames of one pose never flicker between each other.
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const IRON = ['#a3a9b1', '#6c727b', '#40454c', '#1f2226'];
const IRON_FAR = ['#70757c', '#4c5158', '#2b2e33', '#151719'];
const BRASS = ['#f3d68a', '#cf9f42', '#8d6422'];
const HOT = ['#fffbe8', '#ffe28a', '#ffb83a', '#c8560c'];
const STEAM = ['#ece8e0', '#bdb8ae'];
const SOOT = ['#2a2522', '#4a443e'];
const MOLTEN = ['#fff8e0', '#ffe08a', '#ffc44a', '#d9761a'];
const DUST = ['#9a8e7a', '#6f665a'];
const FLOOR_Y = 420;
// Where things sit on him, facing right with his feet at 0,0. The room's numbers agree: the core is MECH_CORE_Y (34) up, the cannon 30.
const CORE = [5, -34];
const SHOULDER = [12, -50];
const STACK_TOPS = [[-17, -86], [-9, -82]];
const GREG_HEAD = [-15, -74];
const BOX = [-64, -106, 136, 114];

// ---------- His own sprite cache: same idea as heroes.js, but one stage's frames are dropped when the next stage begins ----------

const cache = new Map();
let scale = 1;
export function setMechScale(q) {
  const s = Math.min(2, Math.max(1, q));
  if (s === scale) return;
  scale = s;
  cache.clear();
}
function baked(key, box, paint) {
  let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(box[2] * scale);
    c.height = Math.ceil(box[3] * scale);
    const g = c.getContext('2d');
    g.scale(scale, scale);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    cache.set(key, c);
  }
  return c;
}
// Dec 9: the frame and his live parts, composed fresh each frame (drawMech) and stamped once.
const COMP = [-140, -220, 290, 238];
let comp = null;
function compStart() {
  const w = Math.ceil(COMP[2] * scale);
  const h = Math.ceil(COMP[3] * scale);
  if (!comp || comp.width !== w || comp.height !== h) {
    const make = () => Object.assign(document.createElement('canvas'), { width: w, height: h, box: COMP });
    comp = make();
  }
  const b = comp.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.clearRect(0, 0, w, h);
  b.setTransform(scale, 0, 0, scale, -COMP[0] * scale, -COMP[1] * scale);
  return b;
}
const stampAt = (g, c, x = 0, y = 0) => g.drawImage(c, x + c.box[0], y + c.box[1], c.box[2], c.box[3]);
function dropStage(keep) {
  for (const k of [...cache.keys()]) if (k.startsWith('m|') && !k.startsWith(`m|${keep}|`)) cache.delete(k);
}

// ---------- Drawing helpers (bake time only) ----------

const fade = (g, x0, y0, x1, y1, ...colors) => {
  const paint = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
  return paint;
};
function limb(g, color, width, ...pts) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = INK;
  g.lineWidth = width + 2.6;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
}
function line(g, color, width, ...pts) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
  g.lineCap = 'butt';
}
function rivet(g, x, y, r = 0.95) {
  g.fillStyle = 'rgba(8,8,10,.75)';
  g.beginPath();
  g.arc(x + 0.3, y + 0.35, r + 0.35, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#c9cdd2';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function eye(g, x, y, size) {
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, 2 * size, 3.3 * size, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(x + 0.6 * size, y - 1.3 * size, 0.85 * size, 0, Math.PI * 2);
  g.fill();
}
// A toothed gear, for his back, his hand and the one he throws. blur smears the teeth into a ring (a fast spin).
function gearShape(g, r, teeth, blur = 0) {
  const tooth = r * 0.22;
  if (blur) {
    g.strokeStyle = 'rgba(150,156,164,.45)';
    g.lineWidth = tooth * 1.6;
    g.beginPath();
    g.arc(0, 0, r + tooth * 0.2, 0, Math.PI * 2);
    g.stroke();
  }
  outlined(g, fade(g, -r, -r, r, r, IRON[0], IRON[1], IRON[2]), () => {
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const out = i % 2 ? r : r + tooth * (blur ? 0.4 : 1);
      g.lineTo(Math.cos(a - 0.08) * out, Math.sin(a - 0.08) * out);
      g.lineTo(Math.cos(a + 0.08) * out, Math.sin(a + 0.08) * out);
    }
    g.closePath();
  }, 1.8);
  outlined(g, IRON[2], () => g.arc(0, 0, r * 0.55, 0, Math.PI * 2), 1.4);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    g.fillStyle = 'rgba(10,10,12,.85)';
    g.beginPath();
    g.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.11, 0, Math.PI * 2);
    g.fill();
  }
  outlined(g, BRASS[1], () => g.arc(0, 0, r * 0.18, 0, Math.PI * 2), 1.2);
}

// ---------- The poses: everything that differs between one frame and the next ----------

function poseOf(pose, i) {
  const P = { bob: 0, sq: 1, lean: 0, feet: [[0, 0], [0, 0]], knee: 2, far: 0, near: 0, farUp: 0, plates: 0, clamp: 0, lever: 0, wLean: 0, flinch: 0, ear: 0, tail: 0, hunker: 0 };
  if (pose === 'idle') {
    // Pistons breathing, William shifting on his levers, Greg's ear twitching and his tail thumping the basket.
    P.bob = [0, -0.7, -1.2, -0.7][i];
    P.lever = [0, 0.4, 0, -0.4][i];
    P.wLean = [0, 0.5, 0, -0.3][i];
    P.ear = i === 1 ? 1 : 0;
    P.tail = i % 2 ? 1 : -1;
    P.far = [0, 0.04, 0.07, 0.04][i];
  } else if (pose === 'walk') {
    // Six heavy frames. A foot plants on 2 and 5: the body dips and the knees take it. The arm swings against the legs.
    const a = (i / 6) * Math.PI * 2;
    P.feet = [[Math.sin(a) * 8, Math.max(0, Math.cos(a)) * 5], [-Math.sin(a) * 8, Math.max(0, -Math.cos(a)) * 5]];
    P.bob = i === 2 || i === 5 ? 2 : i === 0 || i === 3 ? -1 : 0;
    P.knee = i === 2 || i === 5 ? 5 : 3;
    P.far = -Math.sin(a) * 0.32;
    P.near = Math.sin(a) * 0.06;
    P.lever = Math.sin(a) * 0.4;
    P.tail = i % 2 ? 1 : -1;
  } else if (pose === 'crouch') {
    Object.assign(P, { sq: 0.84, bob: 2, knee: 8, feet: [[-3, 0], [3, 0]], far: -0.5, near: -0.15, lever: 1, wLean: 1.3, hunker: 1 });
  } else if (pose === 'air') {
    Object.assign(P, { sq: 1.09, feet: [[-2, 6], [3, 7]], knee: 5, far: -1.15, near: -0.35, lever: 1, ear: 2, tail: 1, wLean: 1 });
  } else if (pose === 'land') {
    Object.assign(P, { sq: 0.8, bob: 3, feet: [[-6, 0], [6, 0]], knee: 10, far: 0.55, near: 0.22, lever: -1, hunker: 1, flinch: 1 });
  } else if (pose === 'charge') {
    Object.assign(P, { plates: (i + 1) / 3, far: -0.25, lean: -0.025 * i, lever: 1, wLean: -0.7 });
  } else if (pose === 'fire') {
    Object.assign(P, { plates: 1, lean: -0.06, far: -0.35, near: -0.25, lever: 1, ear: 2, hunker: 0.5, wLean: -1.2 });
  } else if (pose === 'magnet') {
    Object.assign(P, { plates: 0.5, far: -1.05, near: -0.5, clamp: i, lever: i ? 0.6 : -0.6, ear: 1 });
  } else if (pose === 'reach') {
    Object.assign(P, { farUp: 1, lean: -0.05, lever: 1, wLean: -0.5 });
  } else if (pose === 'throw') {
    Object.assign(P, { farUp: -1, lean: 0.08, near: 0.1, lever: -1, wLean: 1 });
  } else if (pose === 'hurt') {
    Object.assign(P, { lean: -0.08, flinch: 1, hunker: 1, bob: 1, far: 0.3 });
  } else if (pose === 'plant') {
    Object.assign(P, { sq: 0.93, bob: 1.5, feet: [[-7, 0], [7, 0]], knee: 6, plates: 0.6, lever: 1 });
  }
  return P;
}

// One boiler leg: a riveted drum for a thigh, a piston for a shin, a wide stomping foot.
function leg(g, hx, [dx, lift], knee, far, st, wear) {
  const C = far ? IRON_FAR : IRON;
  const fx = hx + dx;
  const fy = -lift;
  const kx = (hx + fx) / 2 + knee;
  const ky = (-22 + fy - 7) / 2;
  limb(g, C[1], 7, kx, ky, fx, fy - 6);
  line(g, 'rgba(255,255,255,.3)', 1.3, kx - 1.6, ky + 1.5, fx - 1.6, fy - 7);
  limb(g, C[2], 11, hx, -22, kx, ky);
  line(g, 'rgba(255,255,255,.16)', 1.6, hx - 3, -21, kx - 3, ky);
  g.fillStyle = 'rgba(6,6,8,.5)';
  g.fillRect(Math.min(hx, kx) - 5, (-22 + ky) / 2 - 0.8, Math.abs(kx - hx) + 10, 1.6);
  outlined(g, fade(g, 0, ky - 4, 0, ky + 4, BRASS[0], BRASS[2]), () => g.arc(kx, ky, 3.6, 0, Math.PI * 2), 1.6);
  // Stage 2 on: the near thigh's cover is off and its gear shows.
  if (!far && st >= 2 && wear + st >= 3) {
    g.save();
    g.translate((hx + kx) / 2, (-22 + ky) / 2);
    g.scale(0.5, 0.5);
    gearShape(g, 7, 8);
    g.restore();
  }
  outlined(g, fade(g, 0, fy - 8, 0, fy, C[1], C[3]), () => {
    g.moveTo(fx - 11, fy);
    g.lineTo(fx - 10, fy - 6);
    g.lineTo(fx + 5, fy - 7.4);
    g.quadraticCurveTo(fx + 14, fy - 6.4, fx + 14.5, fy);
    g.closePath();
  }, 2);
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.fillRect(fx - 9, fy - 5.8, 14, 1);
  rivet(g, fx - 6, fy - 3, 0.8);
  rivet(g, fx + 6, fy - 3.4, 0.8);
}

// The barrel chest's outline: a riveted drum, bulging at the middle.
function chestPath(g) {
  g.moveTo(-17, -61);
  g.quadraticCurveTo(0, -65, 17, -61);
  g.quadraticCurveTo(27, -41, 19, -21);
  g.quadraticCurveTo(0, -17, -19, -21);
  g.quadraticCurveTo(-27, -41, -17, -61);
  g.closePath();
}

function band(g, y, lift) {
  const pts = () => {
    g.beginPath();
    g.moveTo(-26, y);
    g.quadraticCurveTo(0, y + lift, 26, y);
  };
  pts();
  g.strokeStyle = INK;
  g.lineWidth = 4.4;
  g.stroke();
  pts();
  g.strokeStyle = fade(g, -26, 0, 26, 0, BRASS[2], BRASS[0], BRASS[1], BRASS[2]);
  g.lineWidth = 2.6;
  g.stroke();
}

function chest(g, P, st, wear, seed) {
  outlined(g, fade(g, -26, 0, 25, 0, '#2a2e34', IRON[1], IRON[0], IRON[1], '#272a2f'), () => chestPath(g), 0.1);
  g.save();
  g.beginPath();
  chestPath(g);
  g.clip();
  // Shade under the belly and a lit top edge.
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(-30, -30, 60, 14);
  g.fillStyle = 'rgba(255,255,255,.1)';
  g.fillRect(-30, -64, 60, 5);
  // Plate seams, following the drum's curve, with rivets down them.
  for (const x of [-9, 13]) {
    line(g, 'rgba(8,8,10,.75)', 1.2, x, -64, x * 1.18, -41, x, -18);
    line(g, 'rgba(255,255,255,.13)', 0.8, x + 1.2, -63, x * 1.18 + 1.2, -41, x + 1.2, -19);
    for (let y = -58; y < -22; y += 5) rivet(g, x * (1 + 0.18 * (1 - Math.abs(y + 41) / 22)) + 2.4, y, 0.75);
  }
  line(g, 'rgba(8,8,10,.7)', 1.2, -27, -44, 27, -44);
  for (let x = -22; x <= 22; x += 6) rivet(g, x, -41.6, 0.7);
  band(g, -56, -3);
  band(g, -26, 3);
  // Wear: scratches and dents pile up within each stage.
  const dents = wear + (st - 1) * 2;
  for (let k = 0; k < dents; k++) {
    const x = -18 + hash(seed * 7 + k) * 34;
    const y = -54 + hash(seed * 13 + k) * 28;
    g.fillStyle = 'rgba(0,0,0,.34)';
    g.beginPath();
    g.ellipse(x, y, 3.2, 2.2, hash(k) * 3, 0, Math.PI * 2);
    g.fill();
    line(g, 'rgba(255,255,255,.3)', 0.8, x - 2.4, y + 1.6, x + 2, y + 2);
  }
  const scratches = wear * 2 + (st - 1) * 3;
  for (let k = 0; k < scratches; k++) {
    const x = -20 + hash(seed * 31 + k) * 38;
    const y = -58 + hash(seed * 17 + k) * 34;
    const a = hash(seed + k * 3) * Math.PI;
    line(g, 'rgba(235,238,242,.42)', 0.7, x, y, x + Math.cos(a) * 5, y + Math.sin(a) * 5);
  }
  // Stage 2: plates gone in patches, ribs and wiring showing.
  if (st >= 2) {
    const hole = () => {
      g.beginPath();
      g.moveTo(-26, -51);
      g.lineTo(-13, -53);
      g.lineTo(-10, -46);
      g.lineTo(-12, -38);
      g.lineTo(-9, -31);
      g.lineTo(-24, -29);
      g.closePath();
    };
    hole();
    g.fillStyle = '#140f0b';
    g.fill();
    for (const y of [-48, -42, -36]) line(g, '#5a4a32', 1.6, -25, y, -11, y + 0.6);
    line(g, '#b5653a', 1.2, -22, -50, -18, -40, -21, -31);
    line(g, '#8a8f96', 1, -15, -51, -17, -42, -14, -32);
    hole();
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    g.stroke();
    if (wear >= 1 || st === 3) {
      g.fillStyle = '#140f0b';
      g.beginPath();
      g.moveTo(15, -27);
      g.lineTo(22, -29);
      g.lineTo(22, -22);
      g.lineTo(14, -21);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.stroke();
      line(g, '#5a4a32', 1.2, 15, -25, 21, -25.4);
    }
  }
  // Stage 3: the front plating gone round the core, which burns bare. Soot over everything.
  if (st === 3) {
    const hot = g.createRadialGradient(CORE[0], CORE[1], 2, CORE[0], CORE[1], 15);
    hot.addColorStop(0, 'rgba(255,190,90,.55)');
    hot.addColorStop(1, 'rgba(26,14,8,0)');
    g.fillStyle = '#1a0e08';
    g.beginPath();
    g.ellipse(CORE[0] + 2, CORE[1], 14, 13, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hot;
    g.fill();
    for (const y of [-44, -24]) line(g, '#3a3028', 2.2, -8, y, 20, y);
    for (let k = 0; k < 6; k++) {
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.beginPath();
      g.ellipse(-20 + hash(k * 5 + seed) * 40, -58 + hash(k * 9 + seed) * 36, 4 + hash(k) * 3, 3, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  g.beginPath();
  chestPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();
}

// The furnace core: a grate in a brass ring, two plates either side that slide open for the beam, an iris that widens inside.
function core(g, P, st) {
  const [cx, cy] = CORE;
  const room = g.createRadialGradient(cx, cy, 1, cx, cy, 12);
  room.addColorStop(0, HOT[0]);
  room.addColorStop(0.45, HOT[1]);
  room.addColorStop(0.8, HOT[2]);
  room.addColorStop(1, HOT[3]);
  if (st === 3) {
    // Bare: no plates, no grate, a cracked ring round a white-hot heart.
    outlined(g, room, () => g.arc(cx, cy, 11, 0, Math.PI * 2), 2.2);
    g.strokeStyle = 'rgba(90,30,8,.8)';
    g.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      const a = k * 1.3 + 0.4;
      line(g, 'rgba(110,40,10,.7)', 0.9, cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, cx + Math.cos(a + 0.2) * 11, cy + Math.sin(a + 0.2) * 11);
    }
    return;
  }
  outlined(g, room, () => g.arc(cx, cy, 11.5, 0, Math.PI * 2), 2);
  // The iris: dark blades closing over the fire, wider open as the plates part.
  const open = 3.2 + P.plates * 5;
  g.fillStyle = 'rgba(26,18,12,.92)';
  g.beginPath();
  g.arc(cx, cy, 8.2, 0, Math.PI * 2);
  g.arc(cx, cy, open, 0, Math.PI * 2, true);
  g.fill();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + P.plates;
    line(g, 'rgba(90,70,40,.8)', 0.8, cx + Math.cos(a) * open, cy + Math.sin(a) * open, cx + Math.cos(a + 0.9) * 8, cy + Math.sin(a + 0.9) * 8);
  }
  outlined(g, 'rgba(0,0,0,0)', () => g.arc(cx, cy, 8.2, 0, Math.PI * 2), 1.2);
  g.strokeStyle = fade(g, cx, cy - 9, cx, cy + 9, BRASS[0], BRASS[2]);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, 9, 0, Math.PI * 2);
  g.stroke();
  // The grate, until the plates are well open.
  if (P.plates < 0.6) for (const x of [-4, 0, 4]) line(g, 'rgba(20,14,10,.9)', 1.5, cx + x, cy - 7.6, cx + x, cy + 7.6);
  // The two sliding plates.
  const slide = P.plates * 6;
  for (const [x, w] of [[cx - 21 - slide, 11], [cx + 10 + slide, 11]]) {
    outlined(g, fade(g, x, 0, x + w, 0, IRON[2], IRON[0], IRON[1]), () => g.roundRect(x, cy - 13, w, 26, 3), 1.8);
    rivet(g, x + w / 2, cy - 9, 0.75);
    rivet(g, x + w / 2, cy + 9, 0.75);
  }
}

// Two eye-lamps under the dome. The light that sweeps across them is stamped live.
function lamps(g) {
  for (const [x, y] of [[11, -57], [18, -54]]) {
    outlined(g, fade(g, 0, y - 3, 0, y + 3, BRASS[0], BRASS[2]), () => g.arc(x, y, 3.2, 0, Math.PI * 2), 1.4);
    outlined(g, '#ffe9a6', () => g.arc(x, y, 1.9, 0, Math.PI * 2), 0.8);
  }
}

// Two smoke stacks on his back.
function stacks(g, st) {
  for (const [i, [x, top]] of STACK_TOPS.entries()) {
    const bend = st >= 2 && i === 0 ? -0.12 : 0;
    g.save();
    g.translate(x, -58);
    g.rotate(bend);
    outlined(g, fade(g, -3, 0, 3, 0, IRON[2], IRON[0], IRON[2]), () => g.roundRect(-2.6, top + 58, 5.2, -(top + 58), 1), 1.8);
    outlined(g, fade(g, -4, 0, 4, 0, BRASS[2], BRASS[0], BRASS[2]), () => g.roundRect(-3.8, top + 58 - 2, 7.6, 4, 1), 1.4);
    g.fillStyle = st === 3 ? '#0a0806' : '#18140f';
    g.beginPath();
    g.ellipse(0, top + 58 - 2, 2.4, 1, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

// Greg in his iron basket on the shoulder: his head over the rim, ears and tail by the pose.
function basket(g, P, st) {
  const hk = Math.max(P.hunker, st === 3 ? 1 : 0) * 3.5;
  const [hx, hy] = [GREG_HEAD[0], GREG_HEAD[1] + hk];
  limb(g, IRON[2], 3, -12, -57, -17, -62);
  // Tail, thumping on the back of the basket. White tip (Adrian).
  const tx = -32 - P.tail * 1.5;
  const ty = -75 + P.tail * 2 + hk * 0.5;
  outlined(g, '#4a2a15', () => {
    g.moveTo(-27, -67);
    g.quadraticCurveTo(-33, -70, tx, ty);
    g.quadraticCurveTo(-30, -70, -26, -65);
    g.closePath();
  }, 1.4);
  outlined(g, '#f6efe2', () => g.arc(tx, ty, 1.4, 0, Math.PI * 2), 0.9);
  outlined(g, '#4a2a15', () => g.roundRect(-26, -71 + hk, 12, 6, 3), 1.6);
  // Ear: hanging, twitched up, or flat back in the beam's wind.
  const ear = P.ear === 2 ? [hx - 6, hy - 1.5, 1.6, 5, 1.4] : P.ear === 1 ? [hx - 2, hy - 5, 2, 4, -0.25] : [hx - 3.4, hy - 2, 2.2, 4.2, 0.6];
  outlined(g, '#4a2a15', () => g.arc(hx, hy, 5.2, 0, Math.PI * 2), 1.6);
  outlined(g, '#f6efe2', () => g.roundRect(hx + 1.5, hy - 1.5, 6.5, 4.6, 2.2), 1.3);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(hx + 7.6, hy - 0.6, 1.2, 0, Math.PI * 2);
  g.fill();
  eye(g, hx + 1.4, hy - 2.4, 0.42);
  outlined(g, '#2e1a0c', () => g.ellipse(ear[0], ear[1], ear[2], ear[3], ear[4], 0, Math.PI * 2), 1.3);
  outlined(g, '#d8261c', () => g.roundRect(hx - 4, hy + 3.4, 7, 2, 0.8), 1);
  // The basket's front over him.
  outlined(g, fade(g, 0, -68, 0, -59, IRON[1], IRON[3]), () => g.roundRect(-29, -68, 21, 9, 2.5), 1.8);
  for (let x = -26; x < -9; x += 4) line(g, 'rgba(8,8,10,.6)', 1, x, -67, x, -60);
  line(g, BRASS[1], 1.4, -28, -67.4, -9, -67.4);
}

// The far arm, darker, behind him: a piston arm with a three-finger clamp. Up behind his back for a gear, out front for the throw.
function farArm(g, P) {
  const [sx, sy] = [-13, -52];
  let ex;
  let ey;
  let hx;
  let hy;
  if (P.farUp > 0) {
    [ex, ey, hx, hy] = [sx - 8, sy - 8, sx - 8, sy - 20];
  } else if (P.farUp < 0) {
    [ex, ey, hx, hy] = [sx + 11, sy - 3, sx + 25, sy + 1];
  } else {
    const a = P.far;
    ex = sx + Math.cos(a + 1.9) * 13;
    ey = sy + Math.sin(a + 1.9) * 13;
    hx = ex + Math.cos(a * 1.4 + 1.45) * 12;
    hy = ey + Math.sin(a * 1.4 + 1.45) * 12;
  }
  limb(g, IRON_FAR[2], 8, sx, sy, ex, ey);
  limb(g, IRON_FAR[1], 5.5, ex, ey, hx, hy);
  line(g, 'rgba(255,255,255,.2)', 1.1, ex, ey, hx, hy);
  outlined(g, BRASS[2], () => g.arc(ex, ey, 3, 0, Math.PI * 2), 1.3);
  const d = Math.atan2(hy - ey, hx - ex);
  const spread = 0.5 + P.clamp * 0.35;
  for (const k of [-1, 0, 1]) limb(g, IRON_FAR[1], 2, hx, hy, hx + Math.cos(d + k * spread) * 5.5, hy + Math.sin(d + k * spread) * 5.5);
  if (P.farUp > 0) {
    g.save();
    g.translate(hx, hy - 4);
    gearShape(g, 7, 9);
    g.restore();
  }
}

// The cockpit: a glass dome with William in it, waist up, working two levers. The frame is his one thing in team colour.
// bare: William in his seat with no glass over him yet (Area 14's suit-up).
function dome(g, P, st, team, bare = false) {
  const hunch = st === 3 ? 1 : 0;
  g.save();
  if (!bare) {
    g.beginPath();
    g.arc(0, -63, 15, Math.PI, Math.PI * 2);
    g.closePath();
    g.fillStyle = 'rgba(24,34,40,.95)';
    g.fill();
    g.clip();
  }
  const wx = P.wLean * 0.8 + hunch * 1.4 - P.flinch * 1.2;
  const wy = hunch * 2.2 + P.flinch * 0.6;
  // Levers, then him.
  for (const [i, bx] of [[0, 6], [1, 10]].values()) {
    const top = [bx + P.lever * (i ? -1.6 : 1.6), -69.5];
    line(g, '#2a2420', 1.6, bx, -62.5, top[0], top[1]);
    outlined(g, BRASS[0], () => g.arc(top[0], top[1], 1.2, 0, Math.PI * 2), 0.8);
  }
  outlined(g, fade(g, 0, -72, 0, -62, '#6a7b88', '#3a4852'), () => g.roundRect(wx - 5.5, -71.5 + wy, 11, 10, 3.5), 1.4);
  line(g, '#b8c2c8', 0.8, wx + 0.5, -70 + wy, wx + 0.5, -63);
  for (const [bx, s] of [[6, 1], [10, -1]]) limb(g, '#5e6e7a', 2, wx + 3, -69 + wy, bx + P.lever * s * 1.6, -69);
  for (const [bx, s] of [[6, 1], [10, -1]]) outlined(g, '#6e4c2c', () => g.arc(bx + P.lever * s * 1.6, -69, 1.3, 0, Math.PI * 2), 0.8);
  // Head, hair, goggles up on his forehead. Eyes only.
  const hx = wx + 0.8;
  const hy = -76.5 + wy * 1.1;
  outlined(g, fade(g, hx - 4, hy - 4, hx + 4, hy + 4, '#f0c4a0', '#cf9a74'), () => g.ellipse(hx, hy, 4.4, 4.8, 0, 0, Math.PI * 2), 1.3);
  outlined(g, fade(g, 0, hy - 6, 0, hy - 2, '#4a3426', '#22160e'), () => {
    g.moveTo(hx - 4.6, hy - 0.5);
    g.quadraticCurveTo(hx - 5.2, hy - 6.4, hx - 0.6, hy - 6.6);
    g.lineTo(hx + 0.4, hy - 7.8);
    g.lineTo(hx + 1.6, hy - 6.4);
    g.quadraticCurveTo(hx + 5, hy - 5.6, hx + 4.4, hy - 2.6);
    g.quadraticCurveTo(hx, hy - 3.8, hx - 3, hy - 2.6);
    g.closePath();
  }, 1);
  line(g, '#2a2420', 1.2, hx - 4.4, hy - 3, hx + 4.4, hy - 4.2);
  for (const [k, x] of [hx + 1.2, hx + 3.8].entries()) {
    outlined(g, fade(g, 0, hy - 6, 0, hy - 2, '#e6c470', '#8a6420'), () => g.arc(x, hy - 3.9, 1.5, 0, Math.PI * 2), 0.8);
    // Stage 3: one cracked lens.
    if (st === 3 && k === 1) line(g, '#fff', 0.5, x - 1, hy - 4.8, x + 0.2, hy - 3.8, x - 0.4, hy - 2.8);
  }
  if (P.flinch) {
    line(g, INK, 0.9, hx + 0.6, hy - 0.4, hx + 2.4, hy);
    line(g, INK, 0.9, hx + 3.2, hy, hx + 4.8, hy - 0.4);
  } else {
    eye(g, hx + 1.6, hy - 0.2, 0.45);
    eye(g, hx + 4, hy - 0.2, 0.45);
  }
  g.restore();
  if (bare) return;
  // The glass: a highlight and its frame.
  line(g, 'rgba(255,255,255,.35)', 1.4, -11, -69, -9, -73, -5, -76);
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.fillRect(-4, -76.5, 1.6, 1.6);
  if (st === 3) {
    line(g, 'rgba(255,255,255,.8)', 0.8, -7, -76, -3, -71, -5, -66);
    line(g, 'rgba(255,255,255,.7)', 0.7, -3, -71, 2, -69, 5, -72);
    line(g, 'rgba(255,255,255,.6)', 0.6, -3, -71, -1, -76);
  }
  g.beginPath();
  g.arc(0, -63, 15, Math.PI, Math.PI * 2);
  g.strokeStyle = INK;
  g.lineWidth = 4.6;
  g.stroke();
  g.strokeStyle = team;
  g.lineWidth = 2.4;
  g.stroke();
  outlined(g, team, () => g.roundRect(-16.5, -64.5, 33, 4, 2), 1.8);
  rivet(g, -12, -62.5, 0.7);
  rivet(g, 12, -62.5, 0.7);
}

function paintMech(g, o) {
  const P = poseOf(o.pose, o.i);
  const st = o.stage;
  const seed = st * 10 + o.wear + 1;
  g.save();
  g.scale(1 + (1 - P.sq) * 0.5, P.sq);
  leg(g, -9, P.feet[0], P.knee, true, st, o.wear);
  g.translate(0, P.bob);
  g.translate(0, -22);
  g.rotate(P.lean);
  g.translate(0, 22);
  stacks(g, st);
  if (!o.empty) basket(g, P, st);
  farArm(g, P);
  g.restore();
  // The near leg goes over the far arm, under the chest.
  g.save();
  g.scale(1 + (1 - P.sq) * 0.5, P.sq);
  leg(g, 9, P.feet[1], P.knee, false, st, o.wear);
  g.translate(0, P.bob);
  g.translate(0, -22);
  g.rotate(P.lean);
  g.translate(0, 22);
  outlined(g, fade(g, 0, -28, 0, -18, IRON[2], IRON[3]), () => g.roundRect(-14, -27, 28, 9, 3), 2);
  chest(g, P, st, o.wear, seed);
  core(g, P, st);
  lamps(g);
  if (o.empty) {
    // The knockout: the dome's gone. A torn ring where it sat.
    outlined(g, '#1a1410', () => g.roundRect(-16, -64, 32, 4, 2), 1.8);
    for (let x = -13; x <= 13; x += 5) line(g, '#8a8f96', 1, x, -64, x + 1.4, -67.5);
  } else dome(g, P, st, o.team);
  g.restore();
}

// The near arm and his cannon: brass and iron, a vented barrel, a glowing breech. Its own sprite, so it can kick on every shot.
// Origin at the shoulder. The barrel runs on the shoulder's line + 20, which is where the room's bullets fly (30 up).
const cannonSprite = (st) =>
  baked(`gun|${st}`, [-8, -6, 50, 34], (g) => {
    limb(g, IRON[2], 8, 0, 0, 5, 12);
    outlined(g, BRASS[2], () => g.arc(5, 12, 3.2, 0, Math.PI * 2), 1.3);
    // The feed pipe, copper, from his back into the breech.
    limb(g, '#a8603a', 2, -5, 4, -3, 14, 4, 18);
    outlined(g, fade(g, 0, 11, 0, 27, BRASS[0], BRASS[1], BRASS[2]), () => g.roundRect(2, 12, 12, 15, 3.4), 2);
    outlined(g, HOT[1], () => g.roundRect(5, 17.5, 6, 3, 1), 0.9);
    g.fillStyle = HOT[0];
    g.fillRect(6, 18.2, 4, 1);
    outlined(g, fade(g, 0, 15, 0, 25, IRON[0], IRON[1], IRON[3]), () => g.roundRect(13, 15.5, 18, 9, 2), 1.9);
    for (const x of [17, 21, 25]) {
      g.fillStyle = '#0c0b0a';
      g.fillRect(x, 16.4, 2, 3);
    }
    for (const x of [15.5, 28.5]) line(g, 'rgba(8,8,10,.8)', 1, x, 15.8, x, 24.2);
    outlined(g, fade(g, 0, 14, 0, 26, IRON[1], IRON[3]), () => g.roundRect(30, 14, 7, 12, 1.6), 1.8);
    g.fillStyle = '#0a0908';
    g.fillRect(31.5, 16, 4, 1.4);
    g.fillRect(31.5, 22.6, 4, 1.4);
    if (st === 3) {
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.beginPath();
      g.ellipse(24, 21, 6, 3, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
const MUZZLE = [37, 20];

// Bright parts stamped live over the frame: the core's fire (tight, no halo), the lamp light, a goggle glint.
const coreSprite = (white) =>
  // Dec 9 (rated: a fuzzy blob in his belly): a hot disc seen through its grille bars, a thin halo round it.
  baked(`core|${white ? 1 : 0}`, [-14, -14, 28, 28], (g) => {
    g.fillStyle = white ? 'rgba(255,214,120,.3)' : 'rgba(255,150,40,.22)';
    g.beginPath();
    g.arc(0, 0, 11.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = white ? '#ffd27a' : '#f08a24';
    g.beginPath();
    g.arc(0, 0, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = white ? '#fff6dc' : '#ffc45a';
    g.beginPath();
    g.arc(-1, -1, 4.5, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(0, 0, 8, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = white ? 'rgba(90,40,8,.55)' : 'rgba(40,16,4,.75)';
    for (let k = -2; k <= 2; k++) g.fillRect(k * 3.6 - 0.8, -9, 1.6, 18);
    g.restore();
  });
const lampSprite = () =>
  baked('lamp', [0, -9, 70, 18], (g) => {
    const f = g.createLinearGradient(0, 0, 70, 0);
    f.addColorStop(0, 'rgba(255,240,200,.28)');
    f.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(0, -1.5);
    g.lineTo(70, -9);
    g.lineTo(70, 9);
    g.lineTo(0, 1.5);
    g.closePath();
    g.fill();
  });
// Gear Toss is gone (Dec 7); its sprite stays for the old suit-up film's parts.
const GEAR_R = 15;
const gearSprite = (k) =>
  baked(`gear|${k}`, [-22, -22, 44, 44], (g) => {
    g.rotate((k / 3) * (Math.PI / 9));
    gearShape(g, GEAR_R, 10, k > 0 ? 1 : 0);
  });
const plateSprite = (k) =>
  baked(`plate|${k}`, [-12, -9, 24, 18], (g) => {
    const w = 16 + (k % 3) * 3;
    outlined(g, fade(g, -w / 2, 0, w / 2, 0, IRON[2], IRON[0], IRON[1]), () => {
      g.moveTo(-w / 2, -6);
      g.lineTo(w / 2, -7);
      g.lineTo(w / 2 - 2, 6);
      g.lineTo(-w / 2 + 3, 7);
      g.closePath();
    }, 1.8);
    rivet(g, -w / 2 + 3, -3, 0.8);
    rivet(g, w / 2 - 3, -3.5, 0.8);
    line(g, BRASS[1], 1.6, -w / 2 + 1, 3, w / 2 - 2, 2.4);
  });
const domeSprite = (team) =>
  baked(`dome|${team}`, [-18, -18, 36, 22], (g) => {
    g.beginPath();
    g.arc(0, 0, 15, Math.PI, Math.PI * 2);
    g.closePath();
    g.fillStyle = 'rgba(40,56,64,.7)';
    g.fill();
    line(g, 'rgba(255,255,255,.8)', 0.8, -7, -12, -3, -7, -5, -2);
    line(g, 'rgba(255,255,255,.6)', 0.7, -3, -7, 3, -6, 6, -10);
    g.beginPath();
    g.arc(0, 0, 15, Math.PI, Math.PI * 2);
    g.strokeStyle = INK;
    g.lineWidth = 4.6;
    g.stroke();
    g.strokeStyle = team;
    g.lineWidth = 2.4;
    g.stroke();
    outlined(g, team, () => g.roundRect(-16.5, -1.5, 33, 4, 2), 1.8);
  });
// William lying where he fell, the same picture the hit list shows over him (fx.js fallenSprite), so the hand-off doesn't jump.
const lyingSprite = () =>
  baked('lying', [-56, -46, 112, 62], (g) => {
    if (g.filter !== undefined) g.filter = 'grayscale(.6) brightness(.72)';
    g.translate(-33, -15);
    g.rotate(Math.PI / 2);
    // skin: Greg is out (he runs to him), so not under his arm.
    drawHero(g, { hero: HANDLER, color: '#8f8a7c', x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, scale: 1, preview: true, noGun: true, skin: true });
  });

// ---------- Area 14's "Suit Up" (entrance.js): the claw fits the mech onto him a part at a time (Adrian, Nov 8) ----------
// Each part is its own sprite in his frame (facing right, feet at 0,0, standing still), baked once. SUIT_LAYERS is back to front, the way
// paintMech layers them, so a part set early still sits behind one set later. `pilot` is William in his seat with no glass; `dome` replaces it.
export const SUIT_LAYERS = ['legfar', 'stacks', 'basket', 'clamp', 'leg', 'hips', 'torso', 'core', 'pilot', 'dome', 'cannon'];
export function stampSuitPart(g, k, x, y, f, team) {
  const c = baked(`suit|${k}|${team}`, BOX, (b) => {
    const P = poseOf('idle', 0);
    if (k === 'legfar') leg(b, -9, P.feet[0], P.knee, true, 1, 0);
    else if (k === 'leg') leg(b, 9, P.feet[1], P.knee, false, 1, 0);
    else if (k === 'stacks') stacks(b, 1);
    else if (k === 'basket') basket(b, P, 1);
    else if (k === 'clamp') farArm(b, P);
    else if (k === 'hips') outlined(b, fade(b, 0, -28, 0, -18, IRON[2], IRON[3]), () => b.roundRect(-14, -27, 28, 9, 3), 2);
    else if (k === 'torso') chest(b, P, 1, 0, 11);
    else if (k === 'core') {
      core(b, P, 1);
      lamps(b);
    } else if (k === 'pilot') dome(b, P, 1, team, true);
    else if (k === 'dome') dome(b, P, 1, team);
    else if (k === 'cannon') stampAt(b, cannonSprite(1), SHOULDER[0], SHOULDER[1]);
  });
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  stampAt(g, c);
  g.restore();
}
// The core's fire and the eye-lamps' light coming on, 0 to 1 each.
export function stampSuitLight(g, x, y, f, fire, eyes) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  if (fire > 0) {
    g.globalAlpha = Math.min(1, fire);
    stampAt(g, coreSprite(false), CORE[0], CORE[1]);
  }
  if (eyes > 0) {
    g.globalAlpha = Math.min(1, eyes) * 0.9;
    for (const [lx, ly] of [[11, -57], [18, -54]]) {
      g.save();
      g.translate(lx, ly);
      g.rotate(0.15);
      stampAt(g, lampSprite());
      g.restore();
    }
  }
  g.restore();
}

// The campaign map's icon for his stop (Adrian, Nov 8): the whole suit, sealed, core lit, Greg in the basket, facing right.
// Baked at the icon's own resolution, then his cache goes back to the fight's.
export function mechPortrait(g, team) {
  const c = g.canvas;
  const size = Math.min(c.width, c.height) / 104;
  const was = scale;
  setMechScale(size);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  // Feet low, stacks at the top: the suit runs from y 0 up to about -90, x -40 to 50 with the cannon.
  g.setTransform(size, 0, 0, size, c.width / 2 - 6 * size, c.height / 2 + 47 * size);
  for (const k of SUIT_LAYERS) if (k !== 'pilot') stampSuitPart(g, k, 0, 0, 1, team);
  stampSuitLight(g, 0, 0, 1, 1, 0.6);
  g.setTransform(1, 0, 0, 1, 0, 0);
  setMechScale(was);
}

// ---------- Live state on the page (looks only) ----------

const live = { stage: 0, walkI: -1, air: false, hurtTo: 0, lastHurt: 0, recoil: -1e9, chargeAt: -1e9, barkAt: -1e9, plantAt: -1e9, nextPuff: 0, nextLeak: 0, nextRoll: 0, nextScorch: 0, nextJet: 0, nextBack: 0 };
let loose = [];
let debris = [];
let marks = [];
const smoking = new Map();
let wreck = { at: -1, done: new Set() };
let view = { l: 0, t: 0, w: W, h: 540 };

// A fresh fight: bolts lying about the bay floor, nothing flying.
export function resetMech() {
  live.glow = null;
  live.sil = null;
  live.muzzle = null;
  live.comp = null;
  live.scan = null;
  live.me = null;
  live.scanA = 0;
  Object.assign(live, { rig: null, lens: null, out: 0, kit: null, you: null, klax: 0 });
  setBayOut(0);
  resetBlasts();
  resetParts();
  Object.assign(live, { stage: 0, walkI: -1, air: false, hurtTo: 0, recoil: -1e9, chargeAt: -1e9, barkAt: -1e9, plantAt: -1e9 });
  loose = Array.from({ length: 16 }, () => ({ x: [rand(170, 450), rand(590, 840), rand(995, 1160), rand(1290, 1590)][Math.floor(Math.random() * 4)], y: FLOOR_Y, vx: 0, vy: 0, a: rand(0, 6), k: 'bolt', rest: true }));
  debris = [];
  marks = [];
  smoking.clear();
  wreck = { at: -1, done: new Set() };
}

const wearOf = (p, st) => (st === 1 ? clamp(Math.floor(((MECH_ARMOUR - p.ar) / (MECH_ARMOUR / 2)) * 3), 0, 2) : st === 2 ? clamp(Math.floor(((MECH_ARMOUR / 2 - p.ar) / (MECH_ARMOUR / 2)) * 3), 0, 2) : 2 - clamp(Math.floor((p.lives - 1) / 2), 0, 2));

function poseNow(p, mc, now) {
  const mv = mc?.mv ?? '';
  const t = mc?.mt ?? 0;
  // Dec 9: Ken's net on him: he strains, then saws out of it (mechnet.js).
  const net = netPose(p, mc, now);
  if (net) return net;
  // Dec 11: a film can hand him a pose frame outright (hoistfilm.js: the pace on the roof, the stamp, the drop, the deep landing).
  if (mc?.pose) return mc.pose;
  // Dec 9: the Angler's hook in his minigun: hauling on the line, hand over hand, harder as he wins.
  if (mc?.tug) return ['haul', Math.floor(now / (mc.tug.v < 0.5 ? 120 : 170)) % 4];
  // The disc first: it cuts into the planted moves and the magnet.
  if (mc?.rv >= 0) return mc.rv < T.discUp ? ['rev', Math.floor(now / 90) % 2] : ['swing', 0];
  if (mv === 'slam') return t < T.crouch ? ['crouch', 0] : !p.g ? ['air', 0] : ['land', 0];
  if (mv === 'beam') {
    const dur = mc.sw ? SWEEP_STEPS : BEAM_STEPS;
    if (t < T.charge) return ['charge', Math.min(2, Math.floor((t / T.charge) * 3))];
    return t < T.charge + dur ? ['fire', 0] : ['charge', 1];
  }
  if (mv === 'magnet') return ['magnet', Math.floor(now / 140) % 2];
  if (mv === 'vent') return [t < T.ventUp ? 'charge' : 'vent', Math.min(2, Math.floor((t / T.ventUp) * 3))];
  if (mv === 'mortar' || mv === 'rockets') return ['plant', mv === 'rockets' && mc.sub === 'fire' ? 1 : 0];
  // Dec 7 (Adrian): the Charge is flown on his jets, legs tucked.
  if (mv === 'charge') return t < T.chargeUp ? ['brace', 0] : mc.charge ? ['air', 0] : ['crash', 0];
  if (mv === 'spin') return ['aim', 0];
  if (mv === 'two') return ['plug', 0];
  // Dec 9: overheated, down on his haunches; hung on the hoist and flown in Meltdown, legs loose; braced through its burn.
  if (mv === 'hot') return ['land', 0];
  if (mv === 'hoist') return mc.sub === 'hook' ? ['crouch', 0] : !p.g ? ['air', 0] : ['land', 0];
  if (mv === 'melt') return mc.sub === 'warn' ? ['charge', Math.min(2, Math.floor((mc.ms / T.meltWarn) * 3))] : mc.sub === 'fire' ? ['brace', 0] : !p.g ? ['air', 0] : ['land', 0];
  if (mv === 'stagger' || now < live.hurtTo) return ['hurt', 0];
  if (mv === 'furnace' && mc.sub !== 'walk') return ['plant', 0];
  // His jets lighting for a hop over a hole.
  if (mc?.jt === 1) return ['crouch', 0];
  if (!p.g) return ['air', 0];
  if (Math.abs(p.vx) > 0.6) return ['walk', Math.floor(now / 130) % 6];
  return ['idle', Math.floor(now / 420) % 4];
}

// The same transform the frame was baked with, so live parts land on it.
function bodyTransform(g, P) {
  g.scale(1 + (1 - P.sq) * 0.5, P.sq);
  g.translate(0, P.bob);
  g.translate(0, -22);
  g.rotate(P.lean);
  g.translate(0, 22);
}

function puffStacks(x, y, f, dark, n = 2) {
  for (const [sx, sy] of LIVE_STACKS) fxSmoke(x + sx * f, y + sy, n, 0.8, dark ? SOOT : ['#8f8a84', '#5e5a55']);
}

function footstep(x, y, f, st) {
  play('mechstep');
  hallShock(x, y, 0.22);
  addShake(2.4);
  fxBurst(x, y - 2, 6, 3, DUST, 3, 22, 0.12);
  if (Math.random() < 0.5) puffStacks(x - f * 6, y, f, false, 1);
  if (st >= 2) fxBurst(x - f * 14, y - 40, 3, 3, [CREAM, GOLD], 2, 14, 0.15);
  for (const b of loose) if (b.rest && Math.abs(b.x - x) < 130 && Math.abs(b.y - y) < 4) Object.assign(b, { vy: -rand(1.5, 3), vx: rand(-0.6, 0.6), rest: false });
}

function ambient(p, x, y, now, mc) {
  const f = p.f;
  const st = mechStage(p);
  if (now > live.nextPuff) {
    live.nextPuff = now + rand(2200, 3600);
    puffStacks(x, y, f, false, 1);
  }
  if (now < live.nextLeak) return;
  if (st === 2) {
    // A limping smoke trail out of the open panel, and the odd spark.
    live.nextLeak = now + (Math.abs(p.vx) > 0.6 ? 110 : 220);
    fxSmoke(x - f * 26, y - 70, 1, 0.6, SOOT);
    if (Math.random() < 0.25) fxBurst(x - f * 22, y - 72, 4, 3, [CREAM, GOLD], 2, 14, 0.18);
  } else if (st === 3) {
    // Steam from every seam, embers off the bare core.
    live.nextLeak = now + 85;
    const seam = [[-14, -76], [20, -70], [-30, -48], [26, -40], [0, -96]][Math.floor(Math.random() * 5)];
    fxSmoke(x + seam[0] * f, y + seam[1], 1, 0.9, STEAM);
    fxBit(x + LIVE_CORE[0] * f + rand(-4, 4), y + LIVE_CORE[1] + rand(-4, 4), f * rand(0.2, 1), -rand(0.5, 1.6), Math.random() < 0.5 ? HOT[1] : HOT[2], rand(1.4, 2.6), 26, -0.02);
  }
  // While the core charges, sparks and embers are drawn into it.
  if (mc?.mv === 'beam' && mc.mt < T.charge) {
    for (let k = 0; k < 2; k++) {
      const a = rand(0, Math.PI * 2);
      const r = rand(40, 80);
      const n = 14;
      fxBit(x + LIVE_CORE[0] * f + Math.cos(a) * r, y + LIVE_CORE[1] + Math.sin(a) * r, (-Math.cos(a) * r) / n, (-Math.sin(a) * r) / n, Math.random() < 0.5 ? CREAM : GOLD, rand(1.4, 2.4), n);
    }
  }
}

// ---------- The mech, every frame ----------

export function drawMech(g, p, x, y, now, mc, team) {
  const st = mechStage(p);
  if (st !== live.stage) {
    dropStage(st);
    live.stage = st;
  }
  const wear = wearOf(p, st);
  const [pose, i] = poseNow(p, mc, now);
  const P = bodyPose(pose, i);
  if ((pose === 'walk' && i !== live.walkI && (i === 2 || i === 5)) || (pose === 'run' && i !== live.walkI && i % 2 === 0)) footstep(x + p.f * 10, y, p.f, st);
  live.walkI = pose === 'walk' || pose === 'run' ? i : -1;
  if (pose === 'air' && !live.air && mc?.mv === 'slam') {
    play('chuff');
    puffStacks(x, y, p.f, true, 4);
  }
  live.air = pose === 'air';
  // Each yank on the Angler's line (Dec 9): steam out of his stacks, a wave down the rope, sparks where the hook bites.
  if (pose === 'haul' && i === 2 && live.haulI !== 2) {
    play('chuff');
    puffStacks(x, y, p.f, false, 2);
    addShake(1.5);
    if (live.hookAt) tugYank(live.hookAt, now);
  }
  live.haulI = pose === 'haul' ? i : -1;
  ambient(p, x, y, now, mc);
  // Dec 7: his new body (mechbody.js), baked per frame and stamped, at his full size.
  const key = `r|${st}|${wear}|${pose}|${i}|${team}`;
  const frame = baked(key, BODY_BOX, (c) => paintRobot(c, { stage: st, wear, pose, i, team }));
  // Dec 9: his shadow on the floor under him (smaller and fainter the higher his jets carry him; none over a hole), and this frame kept
  // for the shadow the lamps throw of him on the wall (drawMechWallShadow, next frame, behind the pieces).
  const lift = FLOOR_Y - y;
  if (lift > -4 && lift < 200 && !HOLES.some(([a, b]) => x > a + 10 && x < b - 10)) {
    const k = clamp(1 - lift / 200, 0.2, 1);
    g.globalAlpha = 0.9 * k;
    Art.drawFootShadow(g, x, FLOOR_Y, 120 * (0.6 + 0.4 * k));
    g.globalAlpha = 1;
  }
  live.sil = { key, frame, x, y, f: p.f, at: now };
  g.save();
  g.translate(x, y);
  g.scale(p.f, 1);
  // Dec 10 (Adrian: the Charge looked unreal, then "all his animation movements"): one damped spring round his middle carries his body
  // language. The Charge: nose down hard as the burst bites, easing at cruise, flared back to brake. In the air he leans the way his jets
  // carry him; the beam and the minigun push him back; a stride leans into it. Blows kick it (mechTrigger `KICK`): a rock as he lands.
  const tdt = Math.min(0.05, (now - (live.tiltAt ?? now)) / 1000);
  live.tiltAt = now;
  if (tdt > 0) live.vxs = (live.vxs ?? 0) + (((x - (live.lastX ?? x)) / tdt) - (live.vxs ?? 0)) * Math.min(1, tdt * 10);
  live.lastX = x;
  const charging = mc?.mv === 'charge' && mc.cv > 0;
  const gunning = mc?.bu > 0 || (mc?.mv === 'spin' && mc.mt >= T.spinUp);
  const tiltWant = charging ? (mc.cb ? -0.3 : 0.2 + 0.16 * clamp(1.25 - mc.cv, 0, 1))
    : pose === 'air' ? clamp(((live.vxs ?? 0) * p.f) / 1100, -0.2, 0.2)
    : pose === 'fire' ? -0.07
    : gunning ? -0.035 + (Math.random() - 0.5) * 0.02
    : pose === 'walk' ? 0.035 : 0;
  live.tiltV = (live.tiltV ?? 0) + ((tiltWant - (live.tilt ?? 0)) * 70 - (live.tiltV ?? 0) * 11) * tdt;
  live.tilt = (live.tilt ?? 0) + live.tiltV * tdt;
  // Dec 11: a film's own lean on top (his body answering the arm's swing, a braking descent), turned the same way as his own tilt so the
  // visor and core land on the body.
  const tilt = live.tilt + (mc?.lean ?? 0);
  if (Math.abs(tilt) > 0.002) {
    g.translate(0, -TILT_Y);
    g.rotate(tilt);
    g.translate(0, TILT_Y);
  }
  // The back jets help his boot jets in any flight (a hop, the hoist, Meltdown), harder in the Charge.
  backJets(g, P, now, x, y, p.f, tilt, mc?.mv !== 'charge' ? (mc?.jt === 2 ? 0.55 : mc?.jt === 1 ? 0.25 : 0) : mc.mt < T.chargeUp ? 0.25 : charging ? (mc.cb ? 1.15 : mc.cv < 1.2 ? 1 : 0.7) : 0);
  if (mc?.jt) jets(g, P, mc.jt, now, x, y, p.f, mc.mv === 'charge');
  if (mc?.mv === 'furnace' && mc.sub !== 'walk') cables(g, clamp((now - live.plantAt) / 450, 0, 1));
  if (pose === 'fire' && mc.beam?.da) {
    g.translate(0, -40);
    g.rotate(mc.beam.a * 0.3);
    g.translate(0, 40);
  }
  // Dec 9: his working parts (mechparts.js): the mortar battery and the scanner mast come out of his back, behind him.
  const { fired } = stepParts(mc, now);
  const at = (px, py) => partAt(P, px, py);
  // Dec 9: his body and every working part composed on one canvas, so the rim light over the bay's light (drawMechGlow) runs round
  // all of it as one machine.
  const b = compStart();
  const dish = drawBackParts(b, at, mc, now);
  drawPods(b, at, fired, now);
  live.scan = mc?.sc >= 0 ? { x, y, f: p.f, sc: mc.sc, lk: mc.lk ?? 0, lt: mc.lt ?? 0, dish: dish && [x + dish[0] * p.f, y + dish[1], dish[2]], at: now } : null;
  stampAt(b, frame);
  drawVents(b, at, now);
  // The core: a slow pulse, white through a charge and a shot; stage 3 runs hot all the time.
  const charge = mc?.mv === 'beam' ? clamp(mc.mt / T.charge, 0, 1) : 0;
  const firing = pose === 'fire';
  const pulse = st === 3 ? 0.65 + 0.25 * Math.sin(now / 160) : 0.3 + 0.15 * Math.sin(now / 520);
  const [cx, cy] = partAt(P, LIVE_CORE[0], LIVE_CORE[1]);
  b.globalAlpha = clamp(Math.max(pulse, charge, firing ? 1 : 0), 0, 1);
  stampAt(b, coreSprite(false), cx, cy);
  const white = firing ? 0.85 + 0.15 * Math.sin(now / 30) : charge * charge;
  if (white > 0.02) {
    b.globalAlpha = white;
    stampAt(b, coreSprite(true), cx, cy);
  }
  b.globalAlpha = 1;
  // The visor slit: hot, brighter while he winds up anything, flickering in stage 3.
  const busy = !!mc?.mv || mc?.rv >= 0;
  const vis = st === 3 && Math.random() < 0.06 ? 0.3 : busy ? 1 : 0.75 + 0.15 * Math.sin(now / 300);
  // The lamp bar across the cockpit's front (Dec 7, later: William where the hood was).
  const [v0x, v0y] = partAt(P, 26, -100.5);
  const [v1x, v1y] = partAt(P, 44, -100.5);
  // Over the hall's light too (drawMechGlow): what burns on him isn't darkened by the room.
  // Turned with his tilt, so the glow stays on the visor and core.
  // Dec 10: and with the beam's sweep turn after it (drawMech's two rotations, in the same order), so every live point (visor, core,
  // muzzle, lens, hook) lands where the body is drawn. The beam came out ahead of the barrel without it.
  const sweepRot = pose === 'fire' && mc.beam?.da ? mc.beam.a * 0.3 : 0;
  const W2 = (px, py) => {
    if (sweepRot) {
      const c = Math.cos(sweepRot);
      const sn = Math.sin(sweepRot);
      [px, py] = [px * c - (py + 40) * sn, px * sn + (py + 40) * c - 40];
    }
    const c = Math.cos(tilt);
    const sn = Math.sin(tilt);
    return [x + (px * c - (py + TILT_Y) * sn) * p.f, y - TILT_Y + px * sn + (py + TILT_Y) * c];
  };
  const gk = mc?.glowK ?? 1;
  live.glow = { visor: [W2(v0x, v0y), W2(v1x, v1y)], vis: vis * gk, core: W2(cx, cy), coreA: clamp(Math.max(pulse, charge, firing ? 1 : 0), 0, 1) * gk, white };
  // Its housing, so it reads as a lamp set in the cowl, not a bar stuck on.
  b.strokeStyle = INK;
  b.lineWidth = 7;
  b.lineCap = 'round';
  b.beginPath();
  b.moveTo(v0x, v0y);
  b.lineTo(v1x, v1y);
  b.stroke();
  b.globalAlpha = vis;
  b.strokeStyle = HOT[2];
  b.lineWidth = 3.4;
  b.beginPath();
  b.moveTo(v0x, v0y);
  b.lineTo(v1x, v1y);
  b.stroke();
  b.strokeStyle = HOT[0];
  b.lineWidth = 1.6;
  b.stroke();
  b.globalAlpha = 1;
  // The minigun's barrels, turning while he fires.
  const [gx, gy] = partAt(P, 66, -46);
  const firingGun = mc?.bu > 0 || (mc?.mv === 'spin' && mc.mt >= T.spinUp);
  const spinning = firingGun || (mc?.mv === 'spin');
  b.save();
  b.translate(gx, gy);
  b.rotate(P.gun + P.lean);
  if (mc?.mv === 'spin') b.rotate((mc.sa ?? 0) - P.gun - P.lean);
  // Dec 9: the barrels run out of the housing before they turn (stowed, half their length), and glow from the muzzle back as they heat.
  const PS = partState();
  const out = 0.55 + 0.45 * clamp(PS.gun, 0, 1);
  b.save();
  b.scale(out, 1);
  stampAt(b, barrelSprite(spinning ? Math.floor(now / 30) % 3 : 0));
  b.restore();
  if (PS.gunHeat > 0.04) {
    b.globalAlpha = PS.gunHeat * 0.75;
    b.fillStyle = HOT[3];
    b.fillRect(36 * out * 0.45, -5, 36 * out * 0.55, 10);
    b.fillStyle = HOT[2];
    b.fillRect(36 * out * 0.75, -3, 36 * out * 0.25, 6);
    b.globalAlpha = 1;
  }
  if (firingGun && Math.floor(now / 45) % 2) {
    star(b, 40 * out, 0, 11, CREAM);
    star(b, 40 * out, 0, 5.5, '#ff9a2e');
  }
  b.restore();
  // Dec 9: the minigun's muzzle, where the Angler's hook bites in the tug (mechfx.js drawTug).
  const ga = P.gun + P.lean;
  live.hookAt = W2(gx + Math.cos(ga) * 40 * out, gy + Math.sin(ga) * 40 * out);
  // Dec 10: firing, brass spills out of the drum's side, a wisp off the barrels, the flash lit over the bay's light (drawMechGlow).
  if (firingGun) {
    const [mx, my] = W2(gx + Math.cos(ga) * 40 * out, gy + Math.sin(ga) * 40 * out);
    live.flash = { x: mx, y: my, at: now };
    if (now > (live.nextCase ?? 0)) {
      live.nextCase = now + 75;
      const [cx0, cy0] = W2(gx - 4, gy - 6);
      loose.push({ x: cx0, y: cy0, vx: -p.f * rand(1.2, 3), vy: -rand(2.5, 4.5), a: rand(0, 6), k: 'casing', mini: 1, rest: false });
      if (loose.length > 40) loose.splice(loose.findIndex((o) => o.k === 'casing'), 1);
      if (Math.random() < 0.35) fxSmoke(mx, my - 4, 1, 0.5, ['#8f8a84', '#5e5a55']);
    }
  }
  // The grinder: turning slow at rest, a blur while it spins up and swings.
  const [dx, dy] = partAt(P, P.disc[0], P.disc[1]);
  const fast = mc?.rv >= 0 || pose === 'swing' || pose === 'saw';
  // Dec 9 (Adrian: the grinder transforms into the beam): its blades fold back as the barrel runs out of the hub; aimed along the beam.
  const aim = pose === 'fire' && mc.beam ? mc.beam.a * 0.7 : 0;
  // Dec 11: a film that carries the disc on its own ram (hoistfilm.js) takes it off his arm (`noDisc`).
  const muzzle = drawArmWeapon(b, dx, dy, aim, now, (k) => mc?.noDisc || stampAt(b, discSprite(k)), fast);
  live.muzzle = muzzle ? (([mx, my]) => ({ x: mx, y: my, at: now }))(W2(muzzle[0], muzzle[1])) : null;
  // Dec 9: while it charges, the lens is the mark (sim.js counts hits on it).
  live.lens = muzzle && mc?.mv === 'beam' && mc.mt < T.charge && mc.lens >= 0 ? { x: live.muzzle.x - 6 * p.f, y: live.muzzle.y, n: mc.lens, at: now } : null;
  drawRam(b, at);
  stampAt(g, comp);
  live.comp = { x, y, f: p.f, rot: (pose === 'fire' && mc.beam?.da ? mc.beam.a * 0.3 : 0) + tilt, at: now };
  if (fast && Math.random() < 0.7) fxBurst(x + dx * p.f, y + dy + 22, 2, 5, [CREAM, GOLD, '#ff9a2e'], 2, 12, 0.2, p.f);
  g.restore();
  // Dec 9: Ken's net over him, and its pieces once he's cut out and thrown them (mechnet.js), laid over his idle outline.
  drawMechNets(g, p, x, y, now, P, [x + dx * p.f, y + dy], `mech|${st}|${wear}`, () => baked(`r|${st}|${wear}|idle|0|${team}`, BODY_BOX, (c) => paintRobot(c, { stage: st, wear, pose: 'idle', i: 0, team })));
}
// His boot jets (Dec 7, Adrian: no walking on air; the Charge flies): a flame out of each sole, short while they light, long in flight,
// swept back in the Charge. Layered flat fills, no gradients; soot and sparks shed behind.
const JET_COLS = ['rgba(240,80,15,.55)', 'rgba(255,179,33,.8)', 'rgba(255,241,200,.95)'];
function jets(g, P, jt, now, wx, wy, f, fast) {
  const feet = [[-14 + P.feet[0][0] + 5, -P.feet[0][1] * P.sq], [8 + P.feet[1][0] + 5, -P.feet[1][1] * P.sq]];
  const flick = 0.85 + 0.15 * Math.sin(now / 23) + 0.08 * Math.sin(now / 9);
  const L = (jt === 2 ? 46 : 14) * flick;
  const lean = fast ? -0.5 : 0;
  for (const [fx, fy] of feet) {
    g.save();
    g.translate(fx, fy - 2);
    g.rotate(lean);
    flame(g, L, 1);
    g.restore();
  }
  if (jt === 2 && now > live.nextJet) {
    live.nextJet = now + 60;
    const [fx, fy] = feet[Math.floor(Math.random() * 2)];
    fxSmoke(wx + fx * f - (fast ? f * 20 : 0), wy + fy + L * 0.8, 1, 0.7, SOOT);
    fxBit(wx + fx * f, wy + fy + L * 0.6, rand(-0.6, 0.6) - (fast ? f * 1.5 : 0), rand(1, 2.4), Math.random() < 0.5 ? CREAM : GOLD, rand(1.2, 2), 14);
  }
}
// One jet flame along +y from 0,0: three layered flat fills, w its width.
function flame(g, L, w) {
  for (let k = 0; k < 3; k++) {
    const r = [11, 7.5, 4][k] * w;
    const l = L * [1, 0.72, 0.42][k];
    g.fillStyle = JET_COLS[k];
    g.beginPath();
    g.moveTo(-r, 0);
    g.quadraticCurveTo(-r * 0.8, l * 0.55, 0, l);
    g.quadraticCurveTo(r * 0.8, l * 0.55, r, 0);
    g.closePath();
    g.fill();
  }
}
// Dec 10 (Adrian: "a lil bit of jet boosts on his back"): two thruster bells under his back tank (mechbody.js pack), angled down and
// back. Cold when idle; in the Charge they cough on through the brace, roar while he builds speed and brakes, ease off at cruise.
// Behind his body, so only the bells' mouths and the flames show. power 0 to 1.15.
const BACK_JETS = [[-58, -90], [-53, -80]];
function backJets(g, P, now, wx, wy, f, tilt, power) {
  const flick = 0.82 + 0.18 * Math.sin(now / 19) + 0.1 * Math.sin(now / 7);
  for (const [bx, by] of BACK_JETS) {
    const [nx, ny] = partAt(P, bx, by);
    g.save();
    g.translate(nx, ny);
    g.rotate(0.55);
    // The bell: a short flared iron cone, its mouth dark (hot at full power).
    g.fillStyle = '#3e4146';
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-3.5, -6);
    g.lineTo(3.5, -6);
    g.lineTo(6, 4);
    g.lineTo(-6, 4);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = power > 0.5 ? HOT[1] : '#121314';
    g.beginPath();
    g.ellipse(0, 4, 5.4, 1.6, 0, 0, TAU);
    g.fill();
    if (power > 0) {
      g.translate(0, 4);
      flame(g, (power < 0.3 ? 12 + 10 * Math.random() : 54 * power) * flick, 0.6);
    }
    g.restore();
  }
  if (power > 0.5 && now > live.nextBack) {
    live.nextBack = now + 70;
    // The wash behind him, turned with the bells: soot and the odd spark.
    const a = 0.55 + tilt;
    const [nx, ny] = partAt(P, BACK_JETS[0][0], BACK_JETS[0][1]);
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    const rx = nx * c - (ny + TILT_Y) * s;
    const ry = nx * s + (ny + TILT_Y) * c - TILT_Y;
    fxSmoke(wx + (rx - Math.sin(a) * 40) * f, wy + ry + Math.cos(a) * 40, 1, 0.6, SOOT);
    if (Math.random() < 0.5) fxBit(wx + rx * f, wy + ry, -Math.sin(a) * 2.2 * f, Math.cos(a) * 2.2, Math.random() < 0.5 ? CREAM : GOLD, rand(1.2, 2), 12);
  }
}
const discSprite = (k) => baked(`disc|${k}`, [-34, -34, 68, 68], (g) => paintDisc(g, k));
const hoodSprite = (team) => baked(`hood|${team}`, [-36, -30, 72, 46], (g) => paintHood(g, team));
// His visor and core over the long bay's light map (client.js, after longbay.js drawBayOver): burning things stay bright in the dark.
export function drawMechGlow(g, now = performance.now()) {
  // Dec 9: the blasts' fire and light, then the shells, rockets, their marks (mechblast.js, mechfx.js): what burns, over the light.
  const vx = bayVX();
  if (live.kit) drawKitGlow(g, live.kit.mc, live.kit.mix, now, vx, live.you, 0);
  drawBlastOver(g, now, vx);
  if (live.kit) drawKitGlow(g, live.kit.mc, live.kit.mix, now, vx, live.you, 1);
  drawScanGlow(g, now);
  if (live.beam && now - live.beam.at < 100) beam(g, live.beam.m, now);
  // Dec 10: the minigun's flash lights the air round the muzzle.
  if (live.flash && now - live.flash.at < 60) glow(g, '255,190,90', live.flash.x, live.flash.y, 46, 0.55 + 0.25 * Math.random());
  // Dec 9: his shield, the mend's torch, Meltdown's light (mechfx.js); the lens's mark while the beam charges.
  if (live.rig) drawRigGlow(g, live.rig.mc, live.rig.at, now, { l: -600, t: -700, w: 3000, h: 1500 });
  const lz = live.lens;
  if (lz && now - lz.at < 100) {
    g.save();
    g.translate(lz.x, lz.y);
    g.globalAlpha = 0.85;
    g.strokeStyle = GOLD;
    g.lineWidth = 1.6;
    g.rotate(now / 400);
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.arc(0, 0, 15, 0.25, 1.2);
      g.stroke();
    }
    g.rotate(-now / 400);
    // The hits that count, one pip each.
    for (let k = 0; k < 3; k++) {
      g.fillStyle = k < lz.n ? CREAM : 'rgba(0,0,0,.5)';
      g.beginPath();
      g.arc(-8 + k * 8, -23, 2.6, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  // Dec 9: no rim light or second stamp of him over the light any more (Adrian: out of place); the room's light map lights him like
  // everyone else, and only what burns on him (visor, core) is drawn over it.
  const L = live.glow;
  if (!L) return;
  const [[ax, ay], [bx, by]] = L.visor;
  g.globalAlpha = L.vis * 0.9;
  g.strokeStyle = HOT[2];
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx, by);
  g.stroke();
  g.strokeStyle = HOT[0];
  g.lineWidth = 1.4;
  g.stroke();
  g.globalAlpha = L.coreA * 0.75;
  stampAt(g, coreSprite(L.white > 0.3), L.core[0], L.core[1]);
  g.globalAlpha = 1;
  // Dec 9: only for the frame drawMech drew him in; kept, his visor hung lit in the air over the wreck and wherever he wasn't drawn.
  live.glow = null;
}
// His shadow on the long bay's back wall (Dec 9, Adrian: shadows like the War Room's): each lamp near him lays his outline on the wall
// just behind him, pushed away from it and a little down, fainter the further off it hangs; soft (two passes). lamps: [x, y, on].
export function drawMechWallShadow(g, lamps, now = performance.now()) {
  const S = live.sil;
  if (!S || now - S.at > 120) return;
  const sil = baked(`s|${S.key}`, BODY_BOX, (c) => {
    c.drawImage(S.frame, BODY_BOX[0], BODY_BOX[1], BODY_BOX[2], BODY_BOX[3]);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = 'rgb(6,6,9)';
    c.fillRect(BODY_BOX[0], BODY_BOX[1], BODY_BOX[2], BODY_BOX[3]);
  });
  for (const [lx, ly, on] of lamps) {
    const d = Math.abs(S.x - lx);
    if (d > 560) continue;
    const a = 0.42 * (1 - d / 560) * on;
    const ox = (S.x - lx) * 0.14;
    const oy = 6 + Math.max(0, S.y - 60 - ly) * 0.03;
    for (const [dx, k, sc] of [[0, 0.6, 1.04], [3, 0.4, 1.1]]) {
      g.save();
      g.globalAlpha = a * k;
      g.translate(S.x + ox + dx * Math.sign(ox || 1), S.y + oy);
      g.scale(S.f * sc, sc);
      stampAt(g, sil);
      g.restore();
    }
  }
}
const barrelSprite = (k) => baked(`bar|${k}`, [-2, -9, 40, 18], (g) => paintBarrels(g, k));

// ---------- His scanner, over the bay's light (Dec 9) ----------
// Adrian: cloaked, you aren't caught fast. Inside its reach you're outlined (he knows, and you know he knows); far off, the outline goes
// and he's lost you; it stays up until it finds you; epic, and everyone can see you're being scanned. The rules: campaign.js mechKit
// (SCAN_R, the lock). Mine: its looks. Its reach is a red ring round his chest with a sweep turning in it from the dish; while it has you,
// a line from the dish to you, your outline in red and a lock ring round you filling, brackets closing in.
const SCAN_RED = '#ff4a3a';
const TAU = Math.PI * 2;
const SG = 2;
const SBOX = [-60, -110, 120, 130];
let scanMask = null;
let scanEdge = null;
// You, cloaked, as a flat mask (client.js, the frame you're drawn in): draw(g) stamps you at your place.
export function scanGrab(o, draw) {
  if (!scanMask) {
    scanMask = document.createElement('canvas');
    scanMask.width = SBOX[2] * SG;
    scanMask.height = SBOX[3] * SG;
    scanEdge = document.createElement('canvas');
    scanEdge.width = scanMask.width;
    scanEdge.height = scanMask.height;
  }
  const m = scanMask.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.clearRect(0, 0, scanMask.width, scanMask.height);
  m.setTransform(SG, 0, 0, SG, -(o.x + SBOX[0]) * SG, -(o.y + SBOX[1]) * SG);
  draw(m);
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = SCAN_RED;
  m.fillRect(0, 0, scanMask.width, scanMask.height);
  m.globalCompositeOperation = 'source-over';
  // The edge: the mask spread 2 units every way, its inside cut back out.
  const e = scanEdge.getContext('2d');
  e.clearRect(0, 0, scanEdge.width, scanEdge.height);
  for (let k = 0; k < 8; k++) e.drawImage(scanMask, Math.round(Math.cos((k * TAU) / 8) * 2 * SG), Math.round(Math.sin((k * TAU) / 8) * 2 * SG));
  e.globalCompositeOperation = 'destination-out';
  e.drawImage(scanMask, 0, 0);
  e.globalCompositeOperation = 'source-over';
  live.me = { x: o.x, y: o.y, at: performance.now() };
}
function drawScanGlow(g, now) {
  const S = live.scan;
  const fresh = S && now - S.at < 150;
  // The outline fades in fast when it has you and out slowly when it's lost you.
  const want = fresh && S.lt ? 1 : 0;
  live.scanA = (live.scanA ?? 0) + (want - (live.scanA ?? 0)) * (want ? 0.25 : 0.06);
  if (!fresh) return;
  const u = clamp(S.sc / T.scanUp, 0, 1);
  const cx = S.x;
  const cy = S.y - SCAN_Y;
  const R = SCAN_R * (1 - Math.pow(1 - u, 3));
  const lit = S.lt > 0;
  g.save();
  // Its reach: a faint red floor of light inside, a dashed ring turning, a second solid one just inside.
  g.globalAlpha = 0.05 + (lit ? 0.03 : 0);
  g.fillStyle = SCAN_RED;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  g.globalAlpha = 0.55;
  g.strokeStyle = SCAN_RED;
  g.lineWidth = 2.2;
  g.setLineDash([14, 10]);
  g.lineDashOffset = -now * 0.03;
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 0.2;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, cy, R - 7, 0, TAU);
  g.stroke();
  // The sweep: a wedge turning from his chest, brightest on its leading edge, a short fading tail behind.
  if (u >= 1) {
    const a = (now / 900) % TAU;
    for (let k = 0; k < 4; k++) {
      g.globalAlpha = 0.09 - k * 0.018;
      g.fillStyle = SCAN_RED;
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, R, a - 0.18 - k * 0.16, a);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 0.7;
    g.strokeStyle = '#ff7a60';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.stroke();
  }
  // The dish's lamp glowing.
  if (S.dish && S.dish[2] > 0.3) {
    g.globalAlpha = 0.35 + 0.25 * Math.sin(now / (lit ? 60 : 160));
    g.fillStyle = SCAN_RED;
    g.beginPath();
    g.arc(S.dish[0], S.dish[1] - 5, 9, 0, TAU);
    g.fill();
  }
  const me = live.me && now - live.me.at < 150 ? live.me : null;
  const A = live.scanA;
  if (me && A > 0.02) {
    const px = me.x;
    const py = me.y - 22;
    // The line from the dish to you, pulsing, a little ragged while the lock is low.
    if (S.dish) {
      g.globalAlpha = A * (0.35 + 0.2 * Math.sin(now / 70));
      g.strokeStyle = SCAN_RED;
      g.lineWidth = 1.4;
      g.setLineDash([6, 5]);
      g.lineDashOffset = -now * 0.12;
      g.beginPath();
      g.moveTo(S.dish[0], S.dish[1] - 5);
      g.lineTo(px, py);
      g.stroke();
      g.setLineDash([]);
    }
    // Your outline, breathing.
    g.globalAlpha = A * (0.75 + 0.25 * Math.sin(now / 110));
    g.drawImage(scanEdge, me.x + SBOX[0], me.y + SBOX[1], SBOX[2], SBOX[3]);
    g.globalAlpha = A * 0.16;
    g.drawImage(scanMask, me.x + SBOX[0], me.y + SBOX[1], SBOX[2], SBOX[3]);
    // The lock ring: dark track, red fill clockwise from the top, flashing white past three quarters; four brackets closing in.
    const lk = S.lk;
    const r = 34;
    g.globalAlpha = A * 0.6;
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(px, py, r, 0, TAU);
    g.stroke();
    const hot = lk > 0.75 && Math.floor(now / 90) % 2 === 0;
    g.globalAlpha = A;
    g.strokeStyle = hot ? '#fff1e8' : SCAN_RED;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(px, py, r, -Math.PI / 2, -Math.PI / 2 + TAU * lk);
    g.stroke();
    for (let k = 0; k < 12; k++) {
      const t = (k * TAU) / 12 - Math.PI / 2;
      g.globalAlpha = A * (k / 12 <= lk ? 0.9 : 0.3);
      g.strokeStyle = SCAN_RED;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px + Math.cos(t) * (r + 4), py + Math.sin(t) * (r + 4));
      g.lineTo(px + Math.cos(t) * (r + 8), py + Math.sin(t) * (r + 8));
      g.stroke();
    }
    const d = 52 - 20 * lk;
    g.globalAlpha = A * 0.9;
    g.strokeStyle = SCAN_RED;
    g.lineWidth = 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      g.beginPath();
      g.moveTo(px + sx * d, py + sy * (d - 10));
      g.lineTo(px + sx * d, py + sy * d);
      g.lineTo(px + sx * (d - 10), py + sy * d);
      g.stroke();
    }
  }
  g.restore();
}

function cables(g, e) {
  for (const [sx, ex] of [[-12, -30], [-6, -20], [6, 20], [12, 30]]) {
    const x1 = lerp(sx, ex, e);
    const pts = [sx, -12, (sx + x1) / 2, -2 - 6 * (1 - e), x1, 0];
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    g.strokeStyle = INK;
    g.lineWidth = 3.6;
    g.stroke();
    g.strokeStyle = '#2e2a26';
    g.lineWidth = 2;
    g.stroke();
    g.lineCap = 'butt';
    if (e >= 1) outlined(g, BRASS[1], () => g.roundRect(x1 - 2.5, -2.5, 5, 3, 1), 1);
  }
}

// ---------- Under the fighters: the hot plates, cracks and scorch, shockwaves, gears, the landing shadow, loose bolts ----------

let hot = null;
function hotBakes(q) {
  const key = `${view.l}|${view.t}|${view.w}|${view.h}|${q}`;
  if (hot?.key === key) return hot;
  const white = Art.bakeHotLedges(view, q);
  const red = document.createElement('canvas');
  red.width = white.width;
  red.height = white.height;
  const g = red.getContext('2d');
  g.drawImage(white, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#9e2a0e';
  g.fillRect(0, 0, red.width, red.height);
  hot = { key, white, red };
  return hot;
}

// How hot the floor is, 0 to 1, from the room's Furnace state.
function heatOf(mc) {
  if (mc.heat === HEAT_WARN) return clamp(mc.ms / T.warn, 0, 1) * 0.55;
  if (mc.heat === HEAT_BURN) return 1;
  if (mc.heat === HEAT_COOL) return 1 - clamp(mc.ms / T.cool, 0, 1);
  return 0;
}

export function drawMechBack(g, b, a, mix, now, v, q) {
  view = v;
  const mc = b.camp?.mc;
  live.rig = null;
  live.kit = null;
  // Dec 9: the blasts' scorch, dust and smoke, under the bay's light (mechblast.js); their fire goes over it (drawMechGlow).
  drawBlastUnder(g, now, bayVX());
  if (!mc) return;
  const boss = b.p.find((p) => p.mech);
  live.kit = { mc, mix };
  // Dec 9 (Adrian: core broken, stage 3, every light red, not too red, a subtle blink): the hall on its red emergency lamps (longbay.js),
  // a low klaxon well under the music every few seconds, the lamps' blink running down the bay on it.
  const red = !!boss && mechStage(boss) === 3;
  setBayRed(red, now);
  if (!red) live.klax = 0;
  else if (!live.klax) live.klax = now + 950;
  else if (now > live.klax && b.camp.ph !== 'wreck') {
    play('klaxon');
    bayBeat(now);
    live.klax = now + 4800;
  }
  // Dec 7: the long bay glows its own iron (longbay.js); the new kit's marks on the floor (mechfx.js).
  setBayHeatLong(heatOf(mc));
  drawKitBack(g, mc, boss, mix, now);
  // Dec 9: the barrels, the hoist and its cables (mechfx.js), drawn where he is this frame. Meltdown puts the hall's lamps out.
  const was = boss && a.p.find((p) => p.mech);
  const at = boss && { x: was ? lerp(was.x, boss.x, mix) : boss.x, y: was ? lerp(was.y, boss.y, mix) : boss.y, f: boss.f };
  drawRigBack(g, mc, at, now, a.camp?.mc?.hk, mix);
  live.rig = { mc, at };
  const out = mc.mv !== 'melt' ? 0 : mc.sub === 'fly' ? 0.2 : mc.sub === 'warn' ? Math.min(1, 0.3 + mc.ms / (1.2 * STEPS_PER_SEC)) : mc.sub === 'fire' ? 1 : 0.6;
  live.out = lerp(live.out ?? 0, out, out > (live.out ?? 0) ? 0.12 : 0.04);
  setBayOut(live.out);
  // Cracks from a slam and scorch where the beam crossed, fading.
  marks = marks.filter((m) => now - m.at < m.dur);
  for (const m of marks) {
    const fadeOut = 1 - (now - m.at) / m.dur;
    g.globalAlpha = fadeOut;
    if (m.k === 'crack') {
      for (let k = 0; k < 7; k++) {
        const dir = k % 2 ? 1 : -1;
        const len = 14 + hash(m.seed + k) * 34;
        line(g, 'rgba(12,8,6,.85)', 1.4, m.x, m.y + 1, m.x + dir * len * 0.5, m.y + 1.5 + hash(k + m.seed) * 2, m.x + dir * len, m.y + 1 + hash(k * 3) * 3);
        line(g, `rgba(255,190,90,${0.5 * fadeOut})`, 0.6, m.x, m.y + 1.2, m.x + dir * len * 0.4, m.y + 1.6);
      }
    } else {
      g.fillStyle = 'rgba(10,6,4,.6)';
      g.beginPath();
      g.ellipse(m.x, m.y + 1, 6, 1.8, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  // Shockwaves running along the row.
  for (const w of mc.waves ?? []) {
    const old = a.camp?.mc?.waves?.find((o) => o.d === w.d && o.y === w.y);
    const x = old ? lerp(old.x, w.x, mix) : w.x;
    g.globalAlpha = 0.85;
    g.strokeStyle = CREAM;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(x, w.y, 9, 16, 0, Math.PI, Math.PI * 2);
    g.stroke();
    g.strokeStyle = GOLD;
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(x - w.d * 10, w.y, 6, 10, 0, Math.PI, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
    fxBit(x, w.y - 2, -w.d * rand(0.5, 2), -rand(1, 3), DUST[Math.floor(Math.random() * 2)], rand(2, 4), 18, 0.15);
  }
  // The landing spot's shadow grows as he comes down.
  if (boss && mc.mv === 'slam' && !boss.g) {
    const under = PLATFORMS.filter((l) => l.hot && l.y >= boss.y && boss.x > l.x - 20 && boss.x < l.x + l.w + 20).sort((m, n) => m.y - n.y)[0];
    if (under) {
      const near = clamp(1 - (under.y - boss.y) / 90, 0.2, 1);
      g.fillStyle = `rgba(0,0,0,${0.35 * near})`;
      g.beginPath();
      g.ellipse(boss.x, under.y + 1, 30 * near, 4 * near, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  // His gears: baked spin frames, sparks where they roll on metal, a ringing roll.
  let rolling = false;
  for (const n of mc.gears ?? []) {
    const old = a.camp?.mc?.gears?.find((o) => o.id === n.id) ?? n;
    const x = lerp(old.x, n.x, mix);
    const y = lerp(old.y, n.y, mix);
    g.save();
    g.translate(x, y - GEAR_R);
    g.rotate((x / GEAR_R) * Math.sign(n.vx || 1));
    stampAt(g, gearSprite(1 + (Math.floor(now / 40) % 2)));
    g.restore();
    if (n.vy === 0) {
      rolling = true;
      fxBit(x - Math.sign(n.vx) * 10, y - 1, -Math.sign(n.vx) * rand(1, 3), -rand(1, 2.5), Math.random() < 0.5 ? CREAM : GOLD, rand(1.2, 2.2), 12, 0.2);
    }
  }
  if (rolling && now > live.nextRoll) {
    live.nextRoll = now + 420;
    play('gearroll');
  }
  // Loose bolts and his spent casings: they bounce, settle, hop on his footsteps and slide toward him under the magnet.
  const pull = mc.pull > 0 && boss ? boss.x : null;
  loose = loose.filter((o) => {
    if (pull !== null && Math.abs(o.y - boss.y) < 4) {
      o.vx += Math.sign(pull - o.x) * 0.16;
      o.rest = false;
    }
    if (!o.rest) {
      const oldY = o.y;
      o.vy += 0.35;
      o.x += o.vx;
      o.y += o.vy;
      o.a += o.vx * 0.3;
      const floor = o.vy > 0 && PLATFORMS.find((l) => oldY <= l.y && o.y >= l.y && o.x > l.x && o.x < l.x + l.w);
      if (floor) {
        o.y = floor.y;
        if (o.vy > 1.4 && o.k === 'casing' && (!o.mini || Math.random() < 0.2)) play('casing');
        o.vy *= -0.35;
        o.vx *= 0.7;
        if (Math.abs(o.vy) < 0.7 && Math.abs(o.vx) < 0.15) Object.assign(o, { vy: 0, vx: 0, rest: true });
      }
      if (o.y > Art.LAVA_Y) return false;
    }
    g.save();
    g.translate(o.x, o.y - 1.5);
    g.rotate(o.a);
    if (o.k === 'casing') outlined(g, BRASS[1], () => g.roundRect(-2.4, -1.2, 4.8, 2.4, 0.8), 0.8);
    else outlined(g, '#5b616a', () => g.roundRect(-1.8, -1.8, 3.6, 3.6, 0.6), 0.8);
    g.restore();
    return true;
  });
}

// ---------- Over the fighters: the beam, the magnet's field, smoke off scorched boots, plates flying off ----------

export function drawMechFront(g, b, a, mix, now, meAt) {
  live.you = meAt;
  const mc = b.camp?.mc;
  if (mc) {
    const boss = b.p.find((p) => p.mech);
    drawKitFront(g, mc, boss, mix, now);
    drawRigFront(g, mc, now, keycap, yellowArrow);
    // Dec 10: the beam burns over the bay's light (drawMechGlow); under it, it read as a dull stripe.
    live.beam = mc.beam ? { m: mc.beam, at: now } : null;
    if (mc.pull > 0 && boss) field(g, boss, now, meAt);
    if (mc.tug && meAt && live.hookAt) drawTug(g, mc.tug, meAt, live.hookAt, now, keycap);
  }
  // Smoke trailing off your boots for a second after the hot metal throws you.
  if (now > (smoking.get('you') ?? 0)) smoking.delete('you');
  else if (meAt && Math.random() < 0.6) fxSmoke(meAt.x + rand(-6, 6), meAt.y - 2, 1, 0.5, SOOT);
  // Plates bursting off: they spin, bounce off ledges and fall into the pit.
  debris = debris.filter((d) => {
    const oldY = d.y;
    d.vy += 0.42;
    d.x += d.vx;
    d.y += d.vy;
    d.a += d.va;
    const floor = d.vy > 0 && d.hops < 2 && PLATFORMS.find((l) => oldY <= l.y && d.y >= l.y && d.x > l.x && d.x < l.x + l.w);
    if (floor) {
      d.y = floor.y - 3;
      d.vy *= -0.45;
      d.vx *= 0.75;
      d.va *= 0.6;
      d.hops++;
      play('casing');
      fxBurst(d.x, floor.y, 4, 3, [CREAM, GOLD], 2, 12, 0.2);
    }
    if (d.y > Art.LAVA_Y) {
      fxBurst(d.x, Art.LAVA_Y, 8, 4, MOLTEN, 3, 22, 0.25);
      fxSmoke(d.x, Art.LAVA_Y - 6, 2, 1, STEAM);
      return false;
    }
    g.save();
    g.translate(d.x, d.y);
    g.rotate(d.a);
    stampAt(g, plateSprite(d.k));
    g.restore();
    return true;
  });
}

// Dec 10 (Adrian: enhance his skills): a beam of energy, not a stripe. A gold sheath and a cream body whose edges ripple (a polyline
// off two sines that run down it, so no edge is ever a ruled line), a white core, bright knots of charge running out along it, a bloom
// at the muzzle, a flare where it strikes. Over the bay's light; flat fills and cached glows, nothing made per frame.
function beamEdge(g, len, half, now, ph) {
  const n = Math.max(2, Math.ceil(len / 18));
  g.beginPath();
  for (let k = 0; k <= n; k++) {
    const d = (k / n) * len;
    // Pinched at the muzzle, full by 40 out.
    const w = half * Math.min(1, 0.35 + d / 60) + Math.sin(d / 23 - now / 40 + ph) * half * 0.16 + Math.sin(d / 9 + now / 17) * half * 0.07;
    if (k) g.lineTo(d, -w);
    else g.moveTo(d, -w);
  }
  for (let k = n; k >= 0; k--) {
    const d = (k / n) * len;
    const w = half * Math.min(1, 0.35 + d / 60) + Math.sin(d / 21 - now / 37 + ph + 2) * half * 0.16 + Math.sin(d / 8 - now / 19) * half * 0.07;
    g.lineTo(d, w);
  }
  g.closePath();
}
function beam(g, m, now) {
  const left = m.t;
  const into = m.full - m.t;
  const alpha = clamp(Math.min(into / 2, left / 3), 0, 1);
  // Dec 9: out of the cannon the grinder turned into (its muzzle, when drawn this frame), to the bay's end wall (was the screen's edge,
  // wrong under the long bay's camera).
  const mz = !m.two && live.muzzle && now - live.muzzle.at < 100 ? live.muzzle : null;
  const x0 = mz ? mz.x : m.x;
  const y0 = mz ? mz.y : m.y;
  const end = m.f > 0 ? BAY_W + 6 : -6;
  const len = Math.max(10, Math.abs(end - x0) / Math.max(0.3, Math.cos(m.a)));
  const swell = 1 + 0.12 * Math.sin(now / 45) + (into < 4 ? (4 - into) * 0.25 : 0);
  g.save();
  g.translate(x0, y0);
  g.scale(m.f, 1);
  g.rotate(m.a);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = alpha * 0.28;
  g.fillStyle = '#ff9a2e';
  beamEdge(g, len, 17 * swell, now, 0);
  g.fill();
  g.globalAlpha = alpha * 0.6;
  g.fillStyle = GOLD;
  beamEdge(g, len, 10 * swell, now, 1.3);
  g.fill();
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = alpha;
  g.fillStyle = '#ffe9a6';
  beamEdge(g, len, 5.5 * swell, now, 2.1);
  g.fill();
  g.fillStyle = '#ffffff';
  beamEdge(g, len, 2.2 * swell, now, 3);
  g.fill();
  // Knots of charge running out along it.
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < Math.ceil(len / 140); k++) {
    const d = ((now * 1.6 + k * 140) % len);
    glow(g, '255,236,190', d, 0, 34, alpha * 0.55, 10);
  }
  // The bloom at the muzzle, breathing.
  glow(g, '255,200,110', 0, 0, 60 * swell, alpha * 0.8);
  glow(g, '255,250,230', 0, 0, 22 * swell, alpha);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.restore();
  const ex = x0 + Math.cos(m.a) * m.f * len;
  const ey = y0 + Math.sin(m.a) * len;
  fxBurst(ex, ey, 3, 7, [CREAM, GOLD, '#ff9a2e'], 2.6, 16, 0.18, -m.f);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,190,90', ex, ey, 70 + 10 * Math.sin(now / 30), alpha * 0.7);
  g.globalCompositeOperation = 'source-over';
  g.save();
  g.globalAlpha = alpha;
  star(g, ex, ey, 16 + 5 * Math.sin(now / 23), '#fff6d8');
  g.restore();
  // Scorch on any ledge top the beam is crossing now.
  if (Math.abs(m.a) > 0.02 && now > live.nextScorch) {
    live.nextScorch = now + 70;
    for (const l of PLATFORMS) {
      const s = (l.y - m.y) / Math.sin(m.a);
      const x = m.x + Math.cos(m.a) * m.f * s;
      if (s > 0 && x > l.x && x < l.x + l.w) {
        marks.push({ k: 'scorch', x, y: l.y, at: now, dur: 3000, seed: 0 });
        fxBurst(x, l.y, 2, 3, [CREAM, GOLD], 2, 10, 0.2);
      }
    }
  }
}

// Field lines crawling inward to the core. Dec 10 (Adrian: enhance): not dashed rings round him but curved lines of force swirling in
// from all round to the core, their dashes flowing in, brighter as they close; sparks drawn in; dust streaking off your boots.
function field(g, boss, now, meAt) {
  const cx = boss.x + LIVE_CORE[0] * boss.f;
  const cy = boss.y + LIVE_CORE[1];
  g.setLineDash([9, 11]);
  g.lineDashOffset = now * 0.09;
  g.lineWidth = 2;
  for (let k = 0; k < 10; k++) {
    const a0 = (k / 10) * Math.PI * 2 + now / 2600;
    g.strokeStyle = k % 2 ? GOLD : CREAM;
    for (let seg = 0; seg < 3; seg++) {
      // Three pieces per line, fainter outward.
      const r0 = 230 - seg * 70;
      const r1 = r0 - 70;
      g.globalAlpha = (0.18 + seg * 0.22) * (0.8 + 0.2 * Math.sin(now / 90 + k));
      g.beginPath();
      for (let st = 0; st <= 6; st++) {
        const r = r0 + (r1 - r0) * (st / 6);
        const a = a0 + (1 - r / 230) * 1.1;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r * 0.8;
        if (st) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
    }
  }
  g.setLineDash([]);
  g.globalAlpha = 1;
  const ang = rand(0, Math.PI * 2);
  fxBit(cx + Math.cos(ang) * 150, cy + Math.sin(ang) * 150, -Math.cos(ang) * 10, -Math.sin(ang) * 10, GOLD, 2, 15);
  if (meAt && Math.random() < 0.7) {
    const away = Math.sign(meAt.x - boss.x) || 1;
    fxBit(meAt.x - away * 6, meAt.y - 2, away * rand(1.5, 3.5), -rand(0.2, 1), DUST[0], rand(2, 3.5), 16, 0.05);
  }
}

// ---------- What happens: the room's fx, the bits that are his ----------

const HANDLED = new Set(['clank', 'mechstage', 'crouch', 'slam', 'beamcharge', 'beamfire', 'beamvent', 'beamhit', 'magnethum', 'magnetpull', 'gearreach', 'gearthrow', 'gearhop', 'gearsink', 'scorch', 'bark', 'plant', 'heatwarn', 'heatburn', 'heatcool']);

// Returns true if this was his and it's been shown, so fx.js doesn't show it too.
// How hard each of his blows shakes the long bay (Dec 9, Adrian: the map moves with him): lamps, hooks, chains, grit (bayhall.js).
// How hard his blows rock him on his tilt spring (Dec 10): + pitches him forward, - back.
const KICK = { land: 1.8, jetland: 2.2, slam: 2.8, chargecrash: 3, beamfire: -2.6, mortar: -0.9, rocketup: -0.4, spinburst: -0.6, discswing: 1.6, jetup: -0.8 };
const SHOCK = { barrelboom: 1.3, shellpop: 0.6, backfire: 0.8, hoistcrash: 1.2, hooklatch: 0.4, meltfire: 1.2, socketpull: 0.2, land: 0.6, slam: 1, jetland: 0.7, jetup: 0.2, chargego: 0.4, chargecrash: 1.15, chargehit: 0.6, dischit: 0.5, discswing: 0.3, shellboom: 0.95, rocketboom: 1, gasboom: 1.1, baybreak: 0.65, twowake: 0.6, twoshot: 0.9, mechstage: 1.3, beamfire: 0.5, vent: 0.45, mortar: 0.3, hatch: 0.15 };
export function mechTrigger(f, now, bossId) {
  if (SHOCK[f.k] && (f.k !== 'land' || f.id === bossId)) hallShock(f.x, f.y, SHOCK[f.k], now);
  if (f.k === 'mortar' || f.k === 'rocketup' || f.k === 'beamfire') partKick(f.k, now);
  if (KICK[f.k] && f.id === bossId) live.tiltV = (live.tiltV ?? 0) + KICK[f.k];
  // Dec 9: his shells and rockets go off through sim.js's shared blast too; its generic flash and shock rings doubled mechblast.js's
  // (a ring round every blast, the look Adrian turned down). His own blast is drawn once, by mechblast.js.
  if (f.k === 'blast' && f.id === bossId) return true;
  // Dec 7: the new kit's events (mechfx.js); Dec 9 the barrels, hoist, lens, mend, Meltdown.
  if (rigTrigger(f)) return true;
  if (kitTrigger(f, now)) return true;
  if (f.id === bossId && f.k === 'shot') {
    // The cannon: a kick, a flash, a brass casing kicked out of the breech.
    play('cannon');
    live.recoil = now;
    fxSmoke(f.x + f.f * 50, f.y, 1, 0.6, ['#9a948c', '#6a655e']);
    loose.push({ x: f.x + f.f * 18, y: f.y - 4, vx: -f.f * rand(1.4, 2.8), vy: -rand(3, 5), a: 0, k: 'casing', rest: false });
    if (loose.length > 32) loose.splice(loose.findIndex((o) => o.k === 'casing'), 1);
    return true;
  }
  if (f.id === bossId && f.k === 'land') {
    play('heavyland');
    addShake(5);
    fxBurst(f.x, f.y + 18, 10, 4, DUST, 3.4, 24, 0.12);
    return true;
  }
  if (!HANDLED.has(f.k)) return false;
  const { x, y } = f;
  switch (f.k) {
    case 'clank':
      play(f.core ? 'corehit' : 'ping');
      fxBurst(x, y, 7, 5, [CREAM, GOLD, '#ffb83a'], 2.4, 14, 0.15, -f.f);
      fxEffect(90, (g, p) => {
        g.globalAlpha = 1 - p;
        star(g, x, y, 7 * (1 - p) + 2, '#ffffff');
        g.globalAlpha = 1;
      });
      if (f.st === 3) fxBurst(x, y, 6, 3, ['#ff9a2e', HOT[1]], 2.2, 30, -0.03);
      if (now - live.lastHurt > 520) {
        live.lastHurt = now;
        live.hurtTo = now + 110;
      }
      break;
    case 'mechstage': {
      play('platesburst');
      addShake(17);
      Art.bayKick('stage', now);
      bayKickLong('stage', now);
      fxBurst(x, y - 10, 46, 10, [CREAM, GOLD, '#ff9a2e'], 3.6, 32, 0.15);
      fxRing(x, y - 10, 10, 120, CREAM, 380, 5);
      for (let k = 0; k < (f.st === 3 ? 8 : 6); k++) debris.push({ x: x + rand(-20, 20), y: y + rand(-24, 4), vx: rand(-7, 7), vy: rand(-11, -5), a: rand(0, 6), va: rand(-0.4, 0.4), k: k % 3, hops: 0 });
      if (f.st === 3) {
        play('glass');
        fxSmoke(x, y - 10, 10, 2.4, STEAM);
      }
      fxShout(f.st === 3 ? 'CORE EXPOSED' : 'ARMOUR CRACKED', x, y - 70, GOLD, 26);
      setSong(f.st === 3 ? 'mech3' : 'mech2');
      break;
    }
    case 'crouch':
      play('hiss');
      play('lever');
      // Dec 10: steam jets out low each side, not puffs.
      for (const s of [-1, 1]) fxBurst(x + s * 14, y - 6, f.nav ? 2 : 7, 3.6, STEAM, 3.4, 18, -0.02, s);
      break;
    case 'slam':
      play('slamboom');
      addShake(13);
      Art.bayKick('slam', now, x);
      bayKickLong('slam', now);
      fxBurst(x, y - 3, 16, 8, ['#5b616a', '#3e434a', DUST[0]], 4, 32, 0.4);
      fxBurst(x, y - 3, 18, 9, [CREAM, GOLD], 2.6, 20, 0.2);
      fxRing(x, y - 6, 8, 70, CREAM, 300, 4);
      marks.push({ k: 'crack', x, y, at: now, dur: 2000, seed: Math.floor(rand(1, 99)) });
      for (const b of loose) if (Math.abs(b.y - y) < 4) Object.assign(b, { vy: -rand(2.5, 5), vx: rand(-1.5, 1.5), rest: false });
      break;
    case 'beamcharge':
      play('corewhine');
      play('lever');
      live.chargeAt = now;
      break;
    case 'beamfire':
      play('beamfire');
      addShake(8);
      break;
    case 'beamvent':
      play('vent');
      fxSmoke(x + f.f * 6, y - 34, 6, 1.6, STEAM);
      break;
    case 'beamhit':
      play('hitbig');
      addShake(9);
      fxBurst(x, y, 22, 8, [CREAM, GOLD, '#ff9a2e'], 3.4, 22, 0.1, f.f);
      break;
    case 'magnethum':
      play('maghum');
      play('lever');
      break;
    case 'magnetpull':
      play('vortex');
      break;
    case 'gearreach':
      play('lever');
      break;
    case 'gearthrow':
      play('geartoss');
      addShake(3);
      break;
    case 'gearhop':
      play('clank');
      fxBurst(x, y - 2, 8, 5, [CREAM, GOLD], 2.2, 14, 0.2);
      break;
    case 'gearsink':
      play('gearsplash');
      fxBurst(x, Art.LAVA_Y, 22, 7, MOLTEN, 4, 30, 0.3);
      fxSmoke(x, Art.LAVA_Y - 8, 6, 1.4, STEAM);
      break;
    case 'scorch':
      play('sizzle');
      play('ouch');
      fxBurst(x, y - 2, 14, 6, [CREAM, GOLD, '#ff9a2e'], 2.6, 18, 0.2);
      fxSmoke(x, y - 4, 4, 1.4, STEAM);
      smoking.set('you', now + 1000);
      break;
    case 'bark':
      play('bark');
      live.barkAt = now;
      break;
    case 'plant':
      play('clampcable');
      live.plantAt = now;
      break;
    case 'heatwarn':
      play('furnace');
      play('hiss');
      break;
    case 'heatburn':
      play('roar');
      addShake(5);
      break;
    case 'heatcool':
      play('cooltick');
      play('hiss');
      for (const l of PLATFORMS) if (l.hot) fxSmoke(l.x + rand(0, l.w), l.y - 4, 2, 1, STEAM);
      break;
  }
  return true;
}

// ---------- The music, by stage and through the knockout ----------

// Called every snapshot of his fight. setSong ignores a song that's already playing.
export function mechMusic(c, boss) {
  if (!c) return;
  // Dec 10 (Adrian): one theme from his entrance's disc to the knockout, its layers by stage (audio.js 'mechfight').
  if (c.ph === 'fight' && boss) (setSong('mechfight'), setMechTier(mechStage(boss)));
  else if (c.ph === 'wreck') setSong(c.t < WRECK.QUIET * STEPS_PER_SEC ? 'none' : 'mechend');
}

// ---------- The armour bar under his plaque: plates in a row, a notch at half, smouldering once it's gone ----------

const SEGS = 10;
let hudShown = -1;
// mc: the fight's live state; while his mend is coming (`ht`, Dec 9, Adrian: "shimmer on his hp ... about to heal") a light runs
// along the bar and the plates the mend will weld back on (two, never past the half) pulse.
export function armourHud(plates, boss, mc) {
  const plate = boss && plates.querySelector(`.plate[data-id="${boss.id}"]`);
  if (!plate) return;
  let bar = plate.querySelector('.armour');
  if (!bar) {
    bar = document.createElement('span');
    bar.className = 'armour';
    bar.setAttribute('aria-label', 'Armour');
    for (let i = 0; i < SEGS; i++) bar.append(document.createElement('i'));
    (plate.querySelector('.plate-words') ?? plate).append(bar);
    hudShown = -1;
    hudHeal = false;
  }
  const left = Math.ceil((boss.ar / MECH_ARMOUR) * SEGS);
  if (left !== hudShown) {
    [...bar.children].forEach((seg, i) => {
      const off = i >= left;
      if (off && !seg.classList.contains('off') && hudShown >= 0) seg.classList.add('crack');
      // Dec 9: welded back on in stage 2.
      if (!off && seg.classList.contains('off') && hudShown >= 0) {
        seg.classList.remove('crack', 'mend');
        void seg.offsetWidth;
        seg.classList.add('mend');
      }
      seg.classList.toggle('off', off);
    });
    if (hudShown >= 0 && left < hudShown) {
      bar.classList.remove('kick');
      void bar.offsetWidth;
      bar.classList.add('kick');
    }
    bar.classList.toggle('bare', left === 0);
    hudShown = left;
  }
  const heal = mc?.ht > 0;
  if (heal !== hudHeal || (heal && left !== hudHealAt)) {
    hudHeal = heal;
    hudHealAt = left;
    bar.classList.toggle('heal', heal);
    [...bar.children].forEach((seg, i) => seg.classList.toggle('due', heal && i >= left && i < Math.min(left + MEND_SEGS, SEGS / 2)));
  }
}
let hudHeal = false;
let hudHealAt = -1;
// campaign.js MEND (14) of MECH_ARMOUR (70): two plates.
const MEND_SEGS = 2;

// ---------- The knockout, its own little film ----------
// Seconds: the slow tip with seams popping (0-2), the dome blowing off and Greg leaping clear (2), the fall into the metal and the steam (2.8-4.4),
// then quiet: William crawls out of the dome coughing and Greg runs to him. He ends lying where the hit list finds him.
const WRECK = { DOME: 2, FALL: 2.6, SPLASH: 2.95, QUIET: 4.3, END: WRECK_STEPS / STEPS_PER_SEC };
const POPS = [0.25, 0.6, 0.85, 1.2, 1.45, 1.75, 1.95];

export function drawWreck(g, c, mix, now, team) {
  const s = (c.t - 1 + mix) / STEPS_PER_SEC;
  const once = (k, at, fn) => {
    if (s >= at && !wreck.done.has(k)) {
      wreck.done.add(k);
      fn();
    }
  };
  const side = c.wf;
  const pivot = c.wx;
  // Dec 7, the long bay: William crawls out a little in from the edge the mech went over (campaign.js `wrecked`).
  const SPOT = { x: pivot - side * 90, y: FLOOR_Y };
  // The mech: tipping over the edge around its outer foot, slowly, then falling.
  let tip = 0.05 + 0.5 * ease(clamp(s / WRECK.DOME, 0, 1));
  let drop = 0;
  if (s > WRECK.DOME) tip += 0.4 * ease(clamp((s - WRECK.DOME) / 0.6, 0, 1));
  if (s > WRECK.FALL) {
    const u = (s - WRECK.FALL) / 0.7;
    drop = 320 * u * u;
    tip += 0.7 * u;
  }
  if (drop < 260) {
    g.save();
    g.translate(pivot, FLOOR_Y + drop);
    g.rotate(tip * side);
    g.translate(-side * 30, 0);
    g.scale(side, 1);
    const empty = s > WRECK.DOME;
    // Dec 7: his new body (mechbody.js), the hood blown off at WRECK.DOME.
    stampAt(g, baked(`r|3|2|hurt|0|${team}|${empty ? 'e' : ''}`, BODY_BOX, (k) => paintRobot(k, { stage: 3, wear: 2, pose: 'hurt', i: 0, team, empty })));
    g.restore();
  }
  // Seam explosions while it tips.
  const seamAt = (k) => {
    const ang = tip * side;
    const lx = side * (-16 + [-14, 16, -6, 12, 0, -18, 10][k]);
    const ly = [-40, -30, -52, -22, -60, -26, -46][k];
    return [pivot + lx * Math.cos(ang) - ly * Math.sin(ang), FLOOR_Y + drop + lx * Math.sin(ang) + ly * Math.cos(ang)];
  };
  POPS.forEach((at, k) =>
    once(`pop${k}`, at, () => {
      const [px, py] = seamAt(k);
      play('pop');
      addShake(5);
      fxBurst(px, py, 16, 6, [CREAM, GOLD, '#ff9a2e'], 3, 22, 0.12);
      fxRing(px, py, 4, 34, CREAM, 260, 3);
      fxSmoke(px, py, 3, 1.2, SOOT);
    }),
  );
  // The dome blows off and spins away; Greg leaps clear.
  once('dome', WRECK.DOME, () => {
    const [px, py] = seamAt(4);
    play('explode');
    addShake(12);
    fxBurst(px, py - 10, 34, 9, [CREAM, GOLD, '#ff9a2e'], 3.8, 30, 0.12);
    fxSmoke(px, py - 10, 8, 2, SOOT);
  });
  if (s >= WRECK.DOME) {
    const u = clamp((s - WRECK.DOME) / 1.3, 0, 1);
    const sx = pivot - side * 30;
    const dx = lerp(sx, SPOT.x + 26, ease(u));
    const dy = lerp(FLOOR_Y - 70, FLOOR_Y - 2, u) - Math.sin(u * Math.PI) * 150;
    g.save();
    g.translate(dx, dy);
    g.rotate(u < 1 ? u * 9 * -side : 0.4 * -side);
    stampAt(g, hoodSprite(team));
    g.restore();
    once('domeland', WRECK.DOME + 1.3, () => {
      play('clank');
      fxBurst(SPOT.x + 26, FLOOR_Y, 10, 4, DUST, 3, 20, 0.15);
    });
  }
  // The fall and the splash: the map's surge and steam column, and ours filling the screen.
  once('splash', WRECK.SPLASH, () => {
    play('bigsplash');
    addShake(18);
    Art.bayKick('ko', now, pivot);
    fxBurst(pivot + side * 30, Art.LAVA_Y, 46, 11, MOLTEN, 5, 40, 0.3);
  });
  if (s > WRECK.SPLASH && s < WRECK.QUIET + 0.4) fxSmoke(pivot + side * 30 + rand(-30, 30), Art.LAVA_Y - 10, 3, 2.6, STEAM);
  // Greg (Dec 7, Adrian: he sat this one out somewhere safe, watching): out of the crane cab's window when the dome goes, down to the
  // floor, and running the bay to him once it's quiet.
  if (s >= WRECK.DOME + 0.1) {
    const u = clamp((s - WRECK.DOME - 0.1) / 0.7, 0, 1);
    const land = GREG_SEAT.x + (SPOT.x < GREG_SEAT.x ? -40 : 40);
    let gx = lerp(GREG_SEAT.x, land, u);
    let gy = lerp(GREG_SEAT.y, FLOOR_Y, u * u) - Math.sin(u * Math.PI) * 40;
    let frame = u < 1 ? 3 : 2;
    let face = Math.sign(SPOT.x - GREG_SEAT.x) || 1;
    once('gregout', WRECK.DOME + 0.15, () => play('yelp'));
    if (s > WRECK.DOME + 0.8) {
      const r = clamp((s - WRECK.DOME - 0.8) / 3.2, 0, 1);
      gx = lerp(land, SPOT.x + (land < SPOT.x ? -34 : 34), r);
      gy = FLOOR_Y;
      frame = r < 1 ? Math.floor(now / 90) % 2 : 2;
    }
    drawHound(g, gx, gy, face, frame, 0, 0.9);
  }
  // William crawls out of the dome toward the middle of the floor, coughing.
  if (s >= WRECK.QUIET) {
    const u = clamp((s - WRECK.QUIET) / 1.9, 0, 1);
    const wx = lerp(SPOT.x + 30, SPOT.x, ease(u));
    g.save();
    g.translate(wx, SPOT.y - Math.abs(Math.sin(u * 14)) * 1.5 * (1 - u));
    stampAt(g, lyingSprite());
    g.restore();
    for (const [k, at] of [[0, WRECK.QUIET + 0.5], [1, WRECK.QUIET + 1.3]]) {
      once(`cough${k}`, at, () => {
        play('cough');
        fxSmoke(wx + 24, SPOT.y - 10, 2, 0.6, ['#8f8a84', '#5e5a55']);
      });
    }
    once('whine', WRECK.QUIET + 1.8, () => play('whine'));
  }
}

// Over everything during the film: the steam filling the screen, then clearing, and the movie bars.
export function wreckFog(g, c, mix) {
  const s = (c.t - 1 + mix) / STEPS_PER_SEC;
  const a = s < WRECK.SPLASH ? 0 : s < 3.7 ? (s - WRECK.SPLASH) / 0.75 : 1 - clamp((s - 3.7) / 1.6, 0, 1);
  if (a <= 0) return;
  g.globalAlpha = clamp(a, 0, 1) * 0.62;
  g.fillStyle = '#e4e0d8';
  g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
  g.globalAlpha = 1;
}
export const wreckBars = (c, mix) => clamp(((c.t - 1 + mix) / STEPS_PER_SEC) / 0.5, 0, 1);

// After the film, Greg sits by William while the list comes up and you walk over. Dec 7 (Adrian): when you absorb him, Greg crawls in
// low beside him and howls; he stays lying there after (he follows you later, Area 20's lift).
let howled = -1;
export function drawGregBeside(g, c, now) {
  if (!c?.deathSteps) return;
  const by = c.x - 34;
  if (c.ph === 'list' || c.ph === 'claim') {
    howled = -1;
    drawHound(g, by, c.y, 1, 5, 0, 0.9);
    return;
  }
  if (c.ph !== 'absorb' && c.ph !== 'done') return;
  // Down on his belly, inching in, then his head up: the howl.
  const u = c.ph === 'absorb' ? clamp(c.t / Math.max(1, c.swapAt), 0, 1) : 1;
  if (howled < 0 && u > 0.35) {
    howled = now;
    play('howl');
  }
  const crawl = lerp(by - 20, by + 4, ease(clamp(u / 0.35, 0, 1)));
  drawHound(g, crawl, c.y, 1, howled > 0 && now - howled < 2600 ? 6 : 4, 0, 0.9);
}
