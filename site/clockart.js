// Area 13's art from the cage to the gate. Nov 30, fifth build: Parcademy's underground base (Adrian: a base dug into rock, bunker with
// fitted caves going up, not a wide warehouse; keep the crates, racks, drums and forklift he liked; triple A; the War Room's light, a baked
// light map multiplied over the world and everyone in it). Layout clockmap.js, rules clockrun.js, painters clockwh.js. Everything big is
// baked once and stamped; only what moves is drawn live.
// `drawClockBack` (client.js): the rock, the dug spaces (poured bunker, raw and fitted caves), what stands against their back walls.
// `drawClockWorld` (art.js): the pool, the rooms' insides, floors, what J brings down, doors, the forklift, the soldiers, the gate.
// `drawClockOver` (client.js): the water's front, the light, the alarm, the climb's lamps going out, steam and sparks, the J key (no bars
// the rooms since Nov 30). `drawCart`: Kalpe's lashed handcart (cage.js draws you in it). Every shape, colour and number mine, unseen.
import { INK, CREAM, GOLD, drawGun } from './heroes.js';
import { canvas, glow, vgrad, hgrad, seeded } from './paint.js';
import { ROOM_BACK, ROOM_FRONT } from './depth.js';
import { cone, lampBeam } from './hotel.js';
import { PISTOL, RIFLE } from './sim.js';
import { STATES, stand } from './sniper.js';
import { soldierBody, BUFF as SB } from './soldier.js';
import { ottoBody, OTTO_K, sledgeReach, sledgeHead } from './otto.js';
import { williamBody } from './william.js';
import { shadeBody } from './shade.js';
import { BARRELS, CART, CEIL, CELL, DARK, GEAR, DOORS, FLOORS, FORK, GATE, HURDLES, LEFT, MESS, O, PARTS, RIGHT, ROOF_DROP, ROOMS, SOLDIERS, SPACES, SUMP, TRICK, TRICKS, TROPHY, VENTS, WEST, ZIP, barrelY } from './clockmap.js';
import { TAU, INKD, ell, poly, seg, box, panel, rivet, contact, wear, crate, drum, keg, forklift, hang, banner, planks, stones, moss, sackPile, PROP, duct } from './clockwh.js';
// Dec 8: the cell is the Kennel Block (kennel.js paints it, docs/kennel.md).
import { vaultWall, kennelWall, kennelFloor, kennelProps, PROPS_BOX, KENNEL_FACE, kennelLights } from './kennel.js';
// &empty (the map card stills, Dec 16, Adrian: a road's card keeps its own people, never its bots): Area 13's soldiers, Otto and the
// runners stay out of the picture.
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

const STEP_MS = 1000 / 30;
const clamp = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const ease = (u) => u * u * (3 - 2 * u);
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const at = (dx) => O + dx;
const SOLDIER_LOOK = { color: '#8a1c1c', warm: false };
const wob = (x, k = 0) => Math.sin(x * 0.013 + k) * 12 + Math.sin(x * 0.037 + k * 2.1 + 1) * 7;

// ---------- Caches ----------
const CACHE = new Map();
let Q = 1;
function setSharp(g) {
  Q = Math.max(0.75, Math.min(1.5, Math.round((g.getTransform().a || 1) * 4) / 4));
}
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
function evict(l, r) {
  for (const [k, e] of CACHE) if (e.box[2] > 120 && !k.startsWith('rock') && !k.startsWith('light') && (e.box[0] > r + 2200 || e.box[0] + e.box[2] < l - 2200)) CACHE.delete(k);
}

// ---------- Soldiers, baked a pose at a time ----------
// A katana in his hand (duel.js's look): the wrapped hilt back from the grip, a gold guard, the steel curving gently to the tip, its edge lit.
function drawKatana(g, gun, y) {
  seg(g, INKD, 4.4, [[-11, y], [0, y]]);
  seg(g, '#1d1a1e', 2.6, [[-10.5, y], [-0.5, y]]);
  for (const x of [-8.5, -5.5, -2.5]) seg(g, '#d8d2c6', 0.7, [[x, y - 1], [x + 1.2, y + 1]]);
  for (const [c, w] of [[INKD, 3.6], ['#d6dae0', 2], ['rgba(255,255,255,.8)', 0.7]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(1.5, y);
    g.quadraticCurveTo(18, y + 1.8, 33, y - 1.2);
    g.stroke();
  }
  ell(g, INKD, 1, y, 1.6, 3.6);
  ell(g, '#c9a24a', 1, y, 1, 2.9);
}
const SOLDIERS_C = new Map();
// v: which of soldier.js's LOOKS (Dec 9: every man his own look); each look's frames baked once.
function soldier(kind, i = 0, v = 0) {
  const key = `${kind}${i}|${v}`;
  let c = SOLDIERS_C.get(key);
  if (c) return c;
  c = canvas(240, 200);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(52, 86);
  const o = { t: 0, pose: undefined, walkD: null, aim: null, v };
  let reach = null;
  let gun = null;
  o.pose = kind === 'run' || kind === 'blade' || kind === 'prun' ? STATES.run[1](i) : stand();
  if (kind === 'run') {
    gun = RIFLE;
    reach = [[2, -20], [11, -25]];
    o.aim = -0.6;
  }
  // Aiming level down the corridor (`fire`, Nov 30: they shoot now); i 1 is the kick of a round going off.
  if (kind === 'aim' || kind === 'fire') {
    const a = kind === 'fire' ? (i ? -0.12 : 0) : 0.2;
    o.aim = a;
    gun = RIFLE;
    const k = kind === 'fire' && i ? -2 : 0;
    reach = [[3 + k + Math.cos(a) * 5, -25 + Math.sin(a) * 5], [3 + k + Math.cos(a) * 15, -25 + Math.sin(a) * 15]];
  }
  // The waiting room's two with katanas (Dec 7, Adrian: sticks looked bad; a katana): running with it held low and trailing, standing
  // on guard, and the cut (`slash` i 0 the wind-up over the back shoulder, 1 overhead, 2 the cut through, 3 the follow-through low).
  if (kind === 'blade') {
    gun = 'katana';
    reach = [[-2, -19], [-4, -20]];
    o.aim = 2.75;
  }
  if (kind === 'guard') {
    o.pose = stand();
    gun = 'katana';
    reach = [[8, -24], [11, -25]];
    o.aim = -0.75;
  }
  if (kind === 'slash') {
    gun = 'katana';
    reach = [[[-2, -34], [-4, -36]], [[6, -38], [9, -40]], [[14, -27], [17, -26]], [[12, -18], [15, -16]]][i];
    o.aim = [-2.6, -1.25, 0.2, 1.05][i];
  }
  // Dec 7, later (Adrian: the armoury's man holds you, then cuts you loose; one of the three after you has a pistol): `grab` the far hand
  // out at your collar, the katana low and back in the near; `prun` running with the pistol, `pistol` aimed level (i 1 its kick).
  if (kind === 'grab') {
    gun = 'katana';
    reach = [[21, -33], [-3, -19]];
    o.aim = 2.75;
  }
  if (kind === 'prun') {
    gun = PISTOL;
    reach = [[2, -20], [9, -22]];
    o.aim = -0.2;
  }
  if (kind === 'pistol') {
    gun = PISTOL;
    const k = i ? -1.5 : 0;
    o.aim = i ? -0.18 : 0;
    reach = [[8 + k, -26], [15 + k, -27]];
  }
  // Dec 8 (Adrian's pick: the lip's guard boots you off): a front kick, the katana held back low. i 0 the knee chambered, 1 the heel
  // driven out at chest height, his weight back over the planted foot.
  if (kind === 'kick') {
    const out = i === 1;
    o.pose = {
      ...stand(),
      hy: -16.5 + (out ? 0.8 : 0),
      feet: [out ? { x: 17, y: -13, ang: -1.35, st: false } : { x: 7, y: -9, ang: 0.6, st: false }, { x: -4, y: 0, ang: 0, st: true }],
      lean: out ? -0.22 : -0.08,
    };
    gun = 'katana';
    reach = out ? [[-6, -26], [-9, -22]] : [[-3, -24], [-6, -21]];
    o.aim = 2.6;
  }
  // Dec 10, later (the Garage): limp, the forklift's had him: arms and legs loose, no gun (thrown, on its forks, run over).
  if (kind === 'limp') o.pose = { ...STATES.tumble[1](0), face: 'hurt' };
  // The cook: an arm back to throw.
  if (kind === 'cook') reach = i ? [[16, -30], [8, -18]] : [[-14, -40], [8, -18]];
  // Up from behind cover, arms on the top of it.
  if (kind === 'crouch') reach = [[12, -20], [16, -18]];
  soldierBody(g, o, 0, 0, false, SOLDIER_LOOK, reach?.map(([x, y]) => [x * SB, y * SB]) ?? null, gun, gun === 'katana' ? drawKatana : gun === null ? null : drawGun);
  SOLDIERS_C.set(key, c);
  return c;
}
// ---------- Otto, the Foreman (Dec 8, Adrian's pick: he replaces the armoury's katana guard; otto.js his body) ----------
// His poses, facing right, feet at 0, his own units (stamped OTTO_K up): `grip` his near hand on the haft's knob, `a` the haft's angle.
// rest: the head down on the stone in front, his hands stacked on the knob. up 0-1: the hammer coming up, then held back over his head
// (the tell). swing: coming through. slam: the head on the stone, his weight down over it. carry: on his shoulder; i 1 looking down.
// walk i 0-7: carrying it, a slow step.
const OTTO_P = {
  rest: () => ({ P: { ...stand(), feet: [{ x: 5, y: 0, ang: 0, st: true }, { x: -4, y: 0, ang: 0, st: true }], lean: 0.04, face: 'menace' }, grip: [12, -24], a: 0.94 }),
  up: (i) =>
    i === 0
      ? { P: { ...stand(), lean: -0.06, feet: [{ x: 6, y: 0, ang: 0, st: true }, { x: -5, y: 0, ang: 0, st: true }], face: 'focus' }, grip: [9, -34], a: -1.45, farOn: 1.5 }
      : { P: { ...stand(), hy: -15, lean: -0.15, feet: [{ x: 7, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0.1, st: true }], face: 'effort' }, grip: [1, -42], a: -2.35, farOn: 1.5 },
  swing: () => ({ P: { ...stand(), hy: -14.5, lean: 0.2, feet: [{ x: 8, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.1, st: true }], face: 'effort' }, grip: [12, -32], a: -0.5 }),
  slam: () => ({ P: { ...stand(), hy: -11, lean: 0.45, feet: [{ x: 10, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.15, st: true }], face: 'effort' }, grip: [11, -17], a: 0.55 }),
  // Dec 8, latest (Adrian: two swings you dodge before the big one): wind the hammer drawn back high; sweep through at your chest; windlow
  // drawn back low; low swept through at your shins.
  wind: () => ({ P: { ...stand(), lean: -0.12, feet: [{ x: 7, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0.1, st: true }], face: 'effort' }, grip: [-2, -31], a: Math.PI + 0.12, farOn: 4 }),
  sweep: () => ({ P: { ...stand(), hy: -15.4, lean: 0.15, feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.15, st: true }], face: 'effort' }, grip: [14, -28], a: -0.1, farOn: 3.5 }),
  windlow: () => ({ P: { ...stand(), hy: -14, lean: 0.2, feet: [{ x: 8, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.1, st: true }], face: 'effort' }, grip: [-1, -22], a: Math.PI - 0.35, farOn: 4 }),
  low: () => ({ P: { ...stand(), hy: -13, lean: 0.35, feet: [{ x: 10, y: 0, ang: 0, st: true }, { x: -8, y: 0, ang: 0.15, st: true }], face: 'effort' }, grip: [12, -18], a: 0.25 }),
  carry: (i) => ({ P: { ...stand(), lean: 0.03, tilt: i ? 0.3 : 0, face: 'menace' }, grip: [7, -27], a: -2.75, far: [-3, -15] }),
  // Dec 12, last (Adrian: his leap "doesn't fit the one we have on the game"; he slid through the air stood up): the game's own jump on
  // his body (sniper.js STATES: the take-off, then the air frames by fall speed), the hammer up over his head for the blow (`up` 1's
  // hold); then the hardest landing's give (land, lv 2), the grip sinking with him. leap i: 0 take-off, 1 rising, 2 the top, 3 falling,
  // 4 falling fast; land i: 0 deepest, 1 coming up.
  leap: (i) => ({ P: { ...(i === 0 ? STATES.launch[1](1) : STATES.air[1]([1, 3, 5, 6][i - 1])), face: 'effort' }, grip: [1, -42], a: -2.35, farOn: 1.5 }),
  land: (i) => ({ P: { ...STATES.land[1](i ? 10 : 9), face: 'effort' }, grip: [1, i ? -39 : -35], a: -2.35, farOn: 1.5 }),
  walk: (i) => ({ walkD: (i / 8) * 25, grip: [7, -27], a: -2.75, far: [-3, -15] }),
  // Dec 9 (Adrian: he runs out of the cell with William, and along the armoury's gallery): a sprint, the hammer on his shoulder.
  run: (i) => ({ walkD: (i / 8) * (24 / 0.35), run: true, grip: [7, -27], a: -2.75, far: [-3, -15] }),
};
// World units one run or walk cycle of his covers (his body's own, times his size): frame = distance / (this / 8).
export const OTTO_STRIDE = { walk: 25 * OTTO_K, run: (24 / 0.35) * OTTO_K };
// Where his hammer's head is (world), last stamped: station.js lights it, hot, over the room's light. gal: [x, time] where he is on the
// armoury's gallery (station.js), for knock.js to leap from.
export const OTTO = { glow: null, away: null, gal: null };
const OTTO_C = new Map();
// Baked at world size: 130 x 124 round his feet, 2 pixels a unit (wide for the hammer drawn back behind him).
function ottoSprite(kind, i) {
  const key = `${kind}${i}`;
  let c = OTTO_C.get(key);
  if (c) return c;
  c = canvas(260, 248);
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(56, 110);
  g.scale(OTTO_K, OTTO_K);
  const p = OTTO_P[kind](i);
  // Lifting it over his head both hands are together at the knob (Dec 8, /rate: the far glove showed by his ear like a muff).
  const reach = p.far ? [p.far, p.grip] : sledgeReach(p.grip, p.a, p.farOn);
  ottoBody(g, { t: 0, pose: p.P, walkD: p.walkD ?? null, run: !!p.run }, reach, p.a);
  OTTO_C.set(key, c);
  return c;
}
// Where his hammer's head is in one of his frames, from his feet (world units, facing right).
export const ottoHeadAt = (kind, i) => {
  const p = OTTO_P[kind](i);
  const h = sledgeHead(p.grip, p.a);
  return [h[0] * OTTO_K, h[1] * OTTO_K];
};
// Stamped like the soldiers; returns where the hammer's head is.
export function stampOtto(g, kind, i, x, y, f = 1) {
  if (EMPTY) return;
  const c = ottoSprite(kind, i);
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  g.drawImage(c, -56, -110, 130, 124);
  g.restore();
  const p = OTTO_P[kind](i);
  const h = sledgeHead(p.grip, p.a);
  OTTO.glow = [x + f * h[0] * OTTO_K, y + h[1] * OTTO_K, performance.now()];
  return OTTO.glow;
}
// William and Shade on the run (Dec 8, Adrian: across the armoury's gallery, right to left, before the lip): baked frames of their run.
const RUNNERS = new Map();
export function stampRunner(g, who, i, x, y, f = 1, alpha = 1) {
  if (EMPTY) return;
  const key = `${who}${i}`;
  let c = RUNNERS.get(key);
  if (!c) {
    c = canvas(240, 200);
    const h = c.getContext('2d');
    h.scale(2, 2);
    h.translate(52, 86);
    // A sprint's cycle is 24 / 0.35 of their units (sniper.js gait); eight frames round it.
    const o = { t: 0, walkD: (i / 8) * (24 / 0.35), run: true, skin: true };
    (who === 'will' ? williamBody : shadeBody)(h, o, 0, 0, false, { color: '#8a1c1c', warm: false }, null, null, null);
    RUNNERS.set(key, c);
  }
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.scale(f, 1);
  g.drawImage(c, -52, -86, 120, 100);
  g.restore();
}
export function stampSoldier(g, kind, i, x, y, f = 1, size = 1, v = 0) {
  if (EMPTY) return;
  const c = soldier(kind, i, v);
  g.save();
  g.translate(x, y);
  g.scale(f * size, size);
  g.drawImage(c, -52, -86, 120, 100);
  g.restore();
}

// ---------- The rock: one seamless painted tile, flat tones (Areas 1-4's styling), strata and stones ----------
export const T = 512;
// Two tiles, laid in a pattern that doesn't repeat by eye; each its own stones: angular, of every size, lit on their upper faces.
// Nov 30, later: the strata, the stones that cross an edge and the cracks are the same in both (shared seeds, wrapped), only the
// stones inside differ, so two different tiles side by side still meet without a step or a cut stone.
const rockTile = (v = 0) =>
  baked(`rock${v}`, [0, 0, T, T], (g) => {
    g.fillStyle = '#2a231c';
    g.fillRect(0, 0, T, T);
    const bands = [['#2f271f', 0], ['#271f18', 128], ['#2c241c', 256], ['#241d17', 384]];
    for (const [c, y0] of bands) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, y0 + 128 + 30);
      for (let x = 0; x <= T; x += 16) g.lineTo(x, y0 + Math.sin((x / T) * TAU * 2 + y0) * 10 + Math.sin((x / T) * TAU * 5 + y0 * 0.3) * 4);
      g.lineTo(T, y0 + 128 + 30);
      g.closePath();
      g.fill();
    }
    for (const [r, edge] of [[seeded(91), true], [seeded(91 + v * 37 + 1), false]]) for (let i = 0; i < 46; i++) {
      const x = r() * T;
      const y = r() * T;
      const big = i < 12 ? 0 : r();
      const w = big < 0.15 ? 40 + r() * 50 : big < 0.55 ? 12 + r() * 12 : 5 + r() * 5;
      const hh = w * (0.45 + r() * 0.35);
      const n = 5 + Math.floor(r() * 3);
      const pts = Array.from({ length: n }, (_, k) => {
        const a = (k / n) * TAU + r() * 0.5;
        const rr = 0.75 + r() * 0.35;
        return [Math.cos(a) * w * rr, Math.sin(a) * hh * rr];
      });
      if ((x - w * 1.2 < 0 || x + w * 1.2 > T || y - hh * 1.2 - 2 < 0 || y + hh * 1.2 + 2 > T) !== edge) continue;
      for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
        if (x + dx < -60 || x + dx > T + 60 || y + dy < -60 || y + dy > T + 60) continue;
        // Big facets barely off the rock's tone; the small stones a touch more, with a soft foot of shade, never a hard offset copy.
        if (w > 30) {
          poly(g, i % 2 ? 'rgba(52,42,33,.55)' : 'rgba(20,15,11,.35)', pts.map(([px, py]) => [x + dx + px, y + dy + py]));
          continue;
        }
        poly(g, 'rgba(8,6,4,.22)', pts.map(([px, py]) => [x + dx + px * 1.08, y + dy + py * 1.08 + 1.5]));
        poly(g, i % 3 ? '#332a21' : '#382e24', pts.map(([px, py]) => [x + dx + px, y + dy + py]));
        // The upper faces catch the light, the rest stay in the stone's own tone.
        poly(g, 'rgba(255,226,186,.045)', pts.filter(([, py]) => py < hh * 0.2).map(([px, py]) => [x + dx + px * 0.9, y + dy + py * 0.9]));
      }
    }
    g.strokeStyle = 'rgba(8,5,3,.5)';
    g.lineWidth = 1.3;
    const rc = seeded(57);
    for (let i = 0; i < 12; i++) {
      const pts = [[rc() * T, rc() * T]];
      for (let k = 0; k < 4; k++) pts.push([pts[k][0] + (rc() - 0.3) * 34, pts[k][1] + (rc() - 0.5) * 26]);
      for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
        g.beginPath();
        pts.forEach(([x, y], k) => (k ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
        g.stroke();
      }
    }
  }, 1);
export const rockAt = (x, y) => rockTile(((Math.floor(x / T) * 7 + Math.floor(y / T) * 3) & 1));

// ---------- The dug spaces ----------
const top = (s) => s.y - s.h;
// The ceiling lamps of a space, where their light is (the light map) and where their fittings hang (the picture).
// The cell's own space (the Kennel Block lights itself: kennel.js `kennelLights`, cage.js swings the chair's lamp).
const isCell = (s) => s.y === CELL.y && s.x0 < CELL.x && s.x1 > CELL.x;
function lampsOf(s) {
  const t = top(s);
  if (isCell(s)) return [];
  if (s.lining === 'bunker') {
    // The War Room's pendants, each on a rod from a rib; y is the bulb, fy where its light lands (on William's loft for the two over it).
    const out = [];
    const xs = [];
    for (let x = s.x0 + 120; x < s.x1 - 40; x += 280) xs.push(x);
    // In the cell: none where the winch and its pipe stand, one past it instead.
    if (s.y === CELL.y && s.x0 < CELL.x && s.x1 > CELL.x) xs.push(GEAR.x + GEAR.r + 220);
    for (const x of xs) {
      // Dec 8: the workshop's hang 20 lower, clear of the duct along its wall.
      const y = t + Math.min(54, s.h * 0.3) + (s.x0 < CELL.x && s.x1 > CELL.x ? 20 : 0);
      if (s.y === CELL.y && x > GEAR.x - GEAR.r - 40 && x < GEAR.x + GEAR.r + 160) continue;
      const fy = s.y;
      out.push({ x, y, fy, beam: fy - y - 6, pend: true });
    }
    return out;
  }
  if (s.lining === 'fitted') return cableLamps(s).map((l) => ({ x: l.x, y: l.y + 6, beam: 210 }));
  const out = [];
  for (let x = s.x0 + 160; x < s.x1 - 80; x += 430) out.push({ x, y: t + 58 + Math.abs(wob(x, 3)), beam: 0 });
  return out;
}
function cableLamps(s) {
  const t = top(s);
  const hooks = [];
  for (let x = s.x0 + 60; x < s.x1; x += 250) hooks.push([x, t + Math.abs(wob(x, 3)) * 1.4 + 18]);
  const out = [];
  for (let i = 1; i < hooks.length; i++) {
    const [ax, ay] = hooks[i - 1];
    const [bx, by] = hooks[i];
    out.push({ ax, ay, bx, by, x: (ax + bx) / 2, y: Math.max(ay, by) + 30 });
  }
  return out;
}
// How high they sit: in the workshop under its duct (Dec 8: the duct hid them), elsewhere up by the ceiling.
const alarmY = (s) => top(s) + (s.x0 < CELL.x && s.x1 > CELL.x ? 72 : 37);
// The alarm's caged lamps in a bunker space; the one that would sit on William's shelves moves past them.
function alarmsOf(s) {
  const out = [];
  if (isCell(s)) return out;
  for (let x = s.x0 + 260; x < s.x1 - 60; x += 560) {
    if (s.y === CELL.y && x > GEAR.x - GEAR.r - 40 && x < GEAR.x + GEAR.r + 160) continue;
    out.push(s.y === CELL.y && x > CELL.x - 420 && x < CELL.x - 220 ? CELL.x - 100 : x);
  }
  return out;
}
// The fitted caves' lanterns, one on a post over each walk inside them (the climb has to be seen).
const WALK_LAMPS = FLOORS.filter((f) => SPACES.some((s) => s.lining === 'fitted' && f.x >= s.x0 && f.x + f.w <= s.x1 && f.y <= s.y && f.y >= s.y - s.h) && f.kind !== 'jetty').map((f) => ({ x: f.x + f.w * 0.62, y: f.y - 64, f }));
// A cave's edge: a ragged outline round its box.
function caveOutline(s) {
  const t = top(s);
  const pts = [];
  for (let x = s.x0; x <= s.x1; x += 36) pts.push([x, t + Math.abs(wob(x, 3)) * 1.5]);
  // The walls bulge and recede (a cut rock face is never plumb).
  for (let y = t; y <= s.y + 30; y += 24) pts.push([s.x1 - Math.abs(wob(y, 5)) * 2.2 - Math.sin((y - t) / (s.h + 30) * Math.PI) * 26, y]);
  pts.push([s.x1, s.y + 30], [s.x0, s.y + 30]);
  for (let y = s.y + 30; y >= t; y -= 24) pts.push([s.x0 + Math.abs(wob(y, 7)) * 2.2 + Math.sin((y - t) / (s.h + 30) * Math.PI) * 26, y]);
  return pts;
}
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
// The poured lining round a bunker space: thick, its lit lip along the inside top, set into the rock.
const frameArt = (s) =>
  baked(`frame${s.x0},${s.x1},${s.y},${s.h}`, [s.x0 - 22, top(s) - 22, s.x1 - s.x0 + 44, s.h + 60], (g) => {
    if (s.lining !== 'bunker') {
      // A cave: its rim catches what light there is, the rock round it darker.
      const pts = caveOutline(s);
      path(g, pts.map(([x, y]) => [x + (x < (s.x0 + s.x1) / 2 ? -9 : 9), y - 9]));
      g.fillStyle = 'rgba(46,37,29,.5)';
      g.fill();
      return;
    }
    const x0 = s.x0 - 18;
    const y0 = top(s) - 18;
    const w = s.x1 - s.x0 + 36;
    const h = s.h + 18 + 34;
    // Set into the rock: a dark seam round it, then the poured lining with rounded corners.
    g.fillStyle = 'rgba(8,6,4,.32)';
    g.beginPath();
    g.roundRect(x0 - 5, y0 - 5, w + 10, h + 10, 18);
    g.fill();
    g.fillStyle = '#3c3935';
    g.beginPath();
    g.roundRect(x0, y0, w, h, 12);
    g.fill();
    // The chamfer into the opening: lit along the top, dark down the far side.
    g.fillStyle = vgrad(g, y0 + 2, y0 + 12, [[0, 'rgba(255,240,220,.07)'], [1, 'rgba(255,240,220,0)']]);
    g.fillRect(x0 + 10, y0 + 2, w - 20, 10);
    g.fillStyle = vgrad(g, y0 + h - 20, y0 + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x0 + 6, y0 + h - 20, w - 12, 20);
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(x0 + w - 10, y0 + 12, 6, h - 24);
    // Form lines where the pours met, short and soft, never right across.
    g.fillStyle = 'rgba(0,0,0,.22)';
    for (let x = x0 + 70; x < x0 + w - 40; x += 140 + h2(x, 4) * 60) g.fillRect(x, y0 + 2, 2, 12);
  });
// The poured wall, painted as a bunker is: pale concrete over a dark green dado with a worn, chipped edge (never a ruled line); cure
// patches, broken pour lifts, tie holes, rust weeping. Painted lit, as the War Room is: the light map multiplied over it makes the dark.
export function bunkerWall(g, x0, y0, w, h, seed, floorY = y0 + h - 28) {
  const r = seeded(seed);
  g.fillStyle = '#78726a';
  g.fillRect(x0, y0, w, h);
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  // Its tone in big soft patches across the whole wall, where the pours cured differently (a tone per panel reads as tiles).
  for (let i = 0; i < w / 80; i++) {
    const rx = 90 + r() * 170;
    ell(g, r() < 0.55 ? 'rgba(40,34,26,.1)' : 'rgba(255,246,228,.05)', x0 + r() * w, y0 + r() * h, rx, rx * (0.3 + r() * 0.3));
  }
  // The lifts of the pour: a soft seam every hundred or so, in broken runs of their own lengths, never one line right across.
  for (let y = y0 + 90 + r() * 24; y < y0 + h - 30; y += 100 + r() * 30) {
    for (let x = x0 - r() * 80; x < x0 + w; ) {
      const len = 140 + r() * 320;
      const dy = (r() - 0.5) * 3;
      g.fillStyle = 'rgba(0,0,0,.16)';
      g.fillRect(x, y + dy, len, 1.4);
      g.fillStyle = 'rgba(255,240,220,.035)';
      g.fillRect(x, y + dy + 1.4, len, 1);
      x += len + 60 + r() * 200;
    }
  }
  // Tie holes where the forms were bolted (most of them filled), the odd one weeping rust or damp down the wall.
  for (let y = y0 + 34; y < y0 + h - 10; y += 50) {
    const off = (Math.round((y - y0) / 50) % 2) * 37;
    for (let x = x0 + 26 + off; x < x0 + w - 8; x += 74) {
      if (r() < 0.72) continue;
      ell(g, 'rgba(30,24,18,.22)', x, y, 1.7, 1.7);
      if (r() < 0.14) poly(g, 'rgba(14,11,8,.2)', [[x - 2, y], [x + 2, y], [x + 3, y + 22 + r() * 34], [x - 3, y + 18 + r() * 26]]);
    }
  }
  for (let i = 0; i < w / 500; i++) ell(g, 'rgba(120,64,34,.14)', x0 + r() * w, y0 + h * (0.5 + r() * 0.5), 26 + r() * 30, 7 + r() * 6);
  // Damp come through the slab's joint: long soft stains down from the top, each its own width and length, tapering out.
  for (let i = 0; i < w / 260; i++) {
    const sx = x0 + r() * w;
    const sw = 8 + r() * 26;
    const sl = 50 + r() * 120;
    g.fillStyle = vgrad(g, y0, y0 + sl, [[0, 'rgba(36,30,22,.2)'], [0.6, 'rgba(36,30,22,.08)'], [1, 'rgba(36,30,22,0)']]);
    g.beginPath();
    g.moveTo(sx - sw / 2, y0);
    g.quadraticCurveTo(sx - sw * 0.3, y0 + sl * 0.6, sx + (r() - 0.5) * 6, y0 + sl);
    g.quadraticCurveTo(sx + sw * 0.35, y0 + sl * 0.5, sx + sw / 2, y0);
    g.closePath();
    g.fill();
  }
  // The dado: green paint to chair height; its top a hand-cut edge that wanders a little, chipped back to the concrete here and there.
  const dt = floorY - 68;
  g.fillStyle = '#2d4034';
  g.beginPath();
  g.moveTo(x0, y0 + h);
  for (let x = x0; x <= x0 + w + 6; x += 6) g.lineTo(x, dt + Math.sin(x * 0.021 + seed) * 1.2 + Math.sin(x * 0.11) * 0.4);
  g.lineTo(x0 + w + 6, y0 + h);
  g.closePath();
  g.fill();
  // Its sheen high, scuffed dark low where boots and crates hit it.
  g.fillStyle = vgrad(g, dt, floorY, [[0, 'rgba(230,255,236,.07)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.22)']]);
  g.fillRect(x0, dt - 2, w, floorY - dt + 30);
  for (let i = 0; i < w / 64; i++) {
    const cx = x0 + r() * w;
    if (r() < 0.55) {
      // A chip at the edge: the concrete showing, its lower lip lit.
      const cw = 2 + r() * 7;
      const cy = dt + r() * 5;
      ell(g, '#6c6b63', cx, cy, cw, 1 + r() * 2.4, (r() - 0.5) * 0.4);
      ell(g, 'rgba(255,250,235,.12)', cx, cy + 1.2, cw * 0.8, 0.7);
    } else ell(g, 'rgba(10,14,10,.2)', cx, floorY - 6 - r() * 18, 8 + r() * 26, 1.5 + r() * 3, (r() - 0.5) * 0.2);
  }
  g.restore();
}
// A pendant from the War Room (hotel.js drawLamp): a rod from the rib, a brass cap, the green enamel shade, its cream underside and the
// bulb at (x, by).
// Dec 8 (Adrian: everything in Area 13 too big for the player): the cap and shade 0.55 about the bulb, so 24 wide, not 44.
const PEND_S = 0.55;
export function pendant(g, x, y0, by) {
  seg(g, INKD, 2.6, [[x, y0], [x, by - 13 * PEND_S]]);
  seg(g, '#b08a48', 1, [[x, y0], [x, by - 13 * PEND_S]]);
  g.save();
  g.translate(x, by);
  g.scale(PEND_S, PEND_S);
  g.translate(-x, -by);
  pendantHead(g, x, by);
  g.restore();
}
function pendantHead(g, x, by) {
  box(g, INKD, x - 4.4, by - 17, 8.8, 6, 1.5);
  box(g, '#c9a24a', x - 3.2, by - 16, 6.4, 4, 1);
  const shade = (k) => {
    g.beginPath();
    g.moveTo(x - 22 + k, by + 1 - k * 0.3);
    g.quadraticCurveTo(x - 20 + k, by - 12 + k, x - 4, by - 13 + k);
    g.lineTo(x + 4, by - 13 + k);
    g.quadraticCurveTo(x + 20 - k, by - 12 + k, x + 22 - k, by + 1 - k * 0.3);
    g.closePath();
  };
  g.fillStyle = INKD;
  shade(0);
  g.fill();
  g.fillStyle = '#285a3c';
  shade(1.5);
  g.fill();
  ell(g, 'rgba(190,240,210,.24)', x - 11, by - 6, 3, 4.6, 0.7);
  ell(g, 'rgba(0,0,0,.28)', x + 12, by - 5, 6, 5, -0.6);
  ell(g, '#efe6d2', x, by, 20, 2.3);
  ell(g, '#fff0c8', x, by + 0.6, 6.5, 2.6);
}
// The rib a pendant hangs from: a steel beam across the roof seen end on, flared into the slab (never a square corner), a flange under it.
export function rib(g, x, t) {
  const shape = (k) => {
    g.beginPath();
    g.moveTo(x - 32 + k, t);
    g.quadraticCurveTo(x - 15 + k, t + 2, x - 14 + k, t + 22 - k);
    g.lineTo(x + 14 - k, t + 22 - k);
    g.quadraticCurveTo(x + 15 - k, t + 2, x + 32 - k, t);
    g.closePath();
  };
  g.fillStyle = INKD;
  shape(0);
  g.fill();
  g.fillStyle = '#5c5d5c';
  shape(1.5);
  g.fill();
  g.fillStyle = hgrad(g, x - 30, x + 30, [[0, 'rgba(255,236,206,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  shape(1.5);
  g.fill();
  panel(g, x - 18, t + 20, 36, 5, '#727370', 1);
  rivet(g, x - 12, t + 12, 1.4);
  rivet(g, x + 12, t + 12, 1.4);
}
const spaceArt = (s) =>
  baked(`space${s.x0},${s.x1},${s.y},${s.h}`, [s.x0 - 12, top(s) - 12, s.x1 - s.x0 + 24, s.h + 50], (g) => {
    const t = top(s);
    const w = s.x1 - s.x0;
    if (isCell(s)) {
      // The Kennel Block's vault: raw rock with a brick arcade cut into it (kennel.js).
      // Dec 12: no baked hooks; cage.js draws the chair bay's two chains live so they sway with the room.
      vaultWall(g, s, (h, x, y, ww, hh) => {
        h.globalAlpha = 0.55;
        for (let xx = Math.floor(x / T) * T; xx < x + ww; xx += T) for (let yy = Math.floor(y / T) * T; yy < y + hh; yy += T) put(h, rockAt(xx, yy), xx, yy);
        h.globalAlpha = 1;
      }, { hooks: [] });
      return;
    }
    if (s.lining === 'bunker') {
      bunkerWall(g, s.x0, t, w, s.h + 28, s.x0 % 977);
      // The ceiling: the slab's soffit, a pipe with its brackets; a skirting strip along the floor.
      g.fillStyle = '#3c3b37';
      g.fillRect(s.x0, t, w, 12);
      g.fillStyle = vgrad(g, t + 10, t + 18, [[0, 'rgba(60,59,55,1)'], [1, 'rgba(60,59,55,0)']]);
      g.fillRect(s.x0, t + 10, w, 8);
      // The pipe: runs of their own length, each dropping out of the slab on an elbow and going back up into it, a hanger between.
      for (let a = s.x0 + 20 + h2(s.x0, 6) * 80; a < s.x1 - 120; ) {
        const b = Math.min(s.x1 - 30, a + 260 + h2(a, 7) * 420);
        const py = t + 19 + h2(a, 8) * 4;
        for (const ex of [a, b]) {
          g.fillStyle = '#7a6a58';
          g.fillRect(ex - 3, t + 8, 6, py - t - 6);
        }
        g.fillStyle = '#94826c';
        g.fillRect(a - 3, py, b - a + 6, 6);
        g.fillStyle = 'rgba(255,230,200,.16)';
        g.fillRect(a, py, b - a, 1.6);
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(a, py + 4.5, b - a, 1.5);
        for (let x = a + 90 + h2(a, 9) * 60; x < b - 40; x += 170 + h2(x, 2) * 90) {
          g.fillStyle = '#5a5248';
          g.fillRect(x, t + 10, 3, py - t - 8);
        }
        a = b + 120 + h2(b, 3) * 260;
      }
      for (let x = s.x0 + 200 + h2(s.x0, 2) * 120; x < s.x1 - 90; x += 520 + h2(x, 3) * 160) {
        const pw = 30;
        g.fillStyle = vgrad(g, t + 30, s.y, [[0, '#7e7d75'], [1, '#6e6d66']]);
        g.fillRect(x, t + 26, pw, s.h - 26);
        // The dado carried round it.
        g.fillStyle = '#2a3d31';
        g.fillRect(x, s.y - 67, pw, 67);
        g.fillStyle = 'rgba(255,240,220,.1)';
        g.fillRect(x, t + 26, 4, s.h - 26);
        g.fillStyle = 'rgba(0,0,0,.32)';
        g.fillRect(x + pw - 5, t + 26, 5, s.h - 26);
        // Its shade thrown on the wall beside it, soft, never a line.
        g.fillStyle = hgrad(g, x + pw, x + pw + 34, [[0, 'rgba(0,0,0,.28)'], [1, 'rgba(0,0,0,0)']]);
        g.fillRect(x + pw, t + 26, 34, s.h - 26);
        panel(g, x - 5, t + 24, pw + 10, 8, '#86857d', 2, 0.7);
        panel(g, x - 6, s.y - 26, pw + 12, 14, '#283a2f', 2, 0.7);
      }
      g.fillStyle = '#22322a';
      g.fillRect(s.x0, s.y - 14, w, 14);
      // Shade under the ceiling and into the corners.
      g.fillStyle = vgrad(g, t, t + 80, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(s.x0, t, w, 80);
      g.fillStyle = hgrad(g, s.x0, s.x0 + 70, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(s.x0, t, 70, s.h + 28);
      g.fillStyle = hgrad(g, s.x1 - 70, s.x1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
      g.fillRect(s.x1 - 70, t, 70, s.h + 28);
      // The alarm's lamps, a red dome in a cage on a bracket, where the over pass lights them.
      for (const x of alarmsOf(s)) {
        const ay = alarmY(s);
        panel(g, x - 10, ay - 11, 20, 5, '#3a3c3e', 1);
        ell(g, INKD, x, ay, 9, 7);
        ell(g, '#7a241c', x, ay, 7.5, 5.8);
        for (const dx of [-5, 0, 5]) seg(g, "#2a2a2a", 1.2, [[x + dx, ay - 6], [x + dx, ay + 6]]);
      }
      for (const l of lampsOf(s)) {
        rib(g, l.x, t);
        pendant(g, l.x, t + 25, l.y);
      }
      return;
    }
    const pts = caveOutline(s);
    path(g, pts);
    g.fillStyle = '#1d1712';
    g.fill();
    g.save();
    path(g, pts);
    g.clip();
    g.globalAlpha = 0.5;
    for (let x = Math.floor((s.x0 - 12) / T) * T; x < s.x1 + 12; x += T) for (let y = Math.floor((t - 12) / T) * T; y < s.y + 40; y += T) put(g, rockAt(x, y), x, y);
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(14,10,7,.55)';
    g.fillRect(s.x0, t, w, s.h + 40);
    g.fillStyle = vgrad(g, t, t + 110, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(s.x0, t, w, 110);
    // The roof hangs in soft drapes, a few together then a long bare stretch: rounded, close to the roof's tone, no lit edge (never a comb).
    for (let x = s.x0 + 80 + h2(s.x0, 1) * 120; x < s.x1 - 60; x += 320 + h2(x, 1) * 380) {
      const n = 1 + Math.floor(h2(x, 4) * 3);
      for (let k = 0; k < n; k++) {
        const cx = x + k * (34 + h2(x + k, 5) * 30);
        const yy = t + Math.abs(wob(cx, 3)) * 1.5 - 4;
        const hw = 18 + h2(cx, 2) * 26;
        const l = 12 + h2(cx, 6) * 26;
        g.fillStyle = k % 2 ? '#241c15' : '#2a2119';
        g.beginPath();
        g.moveTo(cx - hw, yy);
        g.bezierCurveTo(cx - hw * 0.6, yy + l * 0.7, cx - hw * 0.15, yy + l, cx + hw * 0.1, yy + l);
        g.bezierCurveTo(cx + hw * 0.5, yy + l * 0.9, cx + hw * 0.7, yy + l * 0.5, cx + hw, yy);
        g.closePath();
        g.fill();
      }
    }
    g.restore();
    if (s.lining === 'fitted') {
      // Parcademy wired it: cables strung from hook to hook with lamps on them, timber props against the walls.
      for (const l of cableLamps(s)) {
        g.strokeStyle = '#0b0b0b';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(l.ax, l.ay);
        g.quadraticCurveTo(l.x, Math.max(l.ay, l.by) + 60, l.bx, l.by);
        g.stroke();
        panel(g, l.x - 5, l.y - 4, 10, 5, '#3a352c', 1);
        box(g, '#e8c27a', l.x - 4, l.y + 1, 8, 9, 2);
      }
      for (let y = s.y - 140; y > t + 80; y -= 250)
        for (const x of [s.x0 + 30, s.x1 - 40]) {
          panel(g, x, y - 120, 11, 130, '#5a4226', 2);
          panel(g, x - 14, y - 124, 39, 9, '#6e5230', 2);
        }
    }
  });

// ---------- Floors: blocks with their tops seen ----------
const FACE = {
  tile: ['#7b8083', '#3c4043'], slab: ['#8a8070', '#4a443c'], grate: ['#7d858a', '#363b3f'], scaffold: ['#93714a', '#3a3f43'],
  planks: ['#9a7746', '#5a4226'], rock: ['#6a5e50', '#30291f'], jetty: ['#8c6a40', '#4a3820'], boards: ['#86603c', '#4e3620'],
  moss: ['#66734f', '#38402e'], table: ['#9a7348', '#5e4428'], crates: ['#9a7446', '#4e3620'], kennel: KENNEL_FACE,
};
// Every floor here is indoors, so it has the rooms' depth (depth.js ROOM_BACK, ROOM_FRONT): its top seen from its back edge to its front
// edge, fighters on its middle line; a rounded shoulder at the front; its face; the end facing the middle of the screen drawn live.
const BACK = ROOM_BACK;
const FRONT = ROOM_FRONT;
const RAISED = new Set(['grate', 'scaffold', 'planks', 'jetty']);
const thick = (f) => (RAISED.has(f.kind) ? 12 : 22);
// Tile, slab and room boards are all laid on the base's one poured slab: under any of them the same concrete, so a room's boards and the
// corridor's tiles share one block and meet on a steel sill (`JOINS`), not on a cut between two pictures.
const CONC = '#383b3e';
const underOf = (f) => (f.kind === 'rock' || f.kind === 'moss' ? FACE[f.kind][1] : CONC);
const yOn = (f, x) => f.y + (f.ramp ? ((x - f.x) / f.w) * f.ramp : 0);
// What holds a solid floor up: its footing, or a block down to the floor under it: a ramp is a poured wedge down to its low end's level,
// and a room raised over its space's floor (Kalpe's) stands on a plinth, so neither floats over the wall behind.
function baseOf(f) {
  if (RAISED.has(f.kind) || f.kind === 'table') return null;
  if (f.ramp) return Math.max(f.y, f.y + f.ramp);
  const s = SPACES.find((s) => f.x >= s.x0 - 2 && f.x + f.w <= s.x1 + 2 && s.y >= f.y && s.y - s.h <= f.y);
  // A crate stack stands on the floor under it however tall it is.
  return s && s.y - f.y > 20 && (s.y - f.y <= 160 || f.kind === 'crates') ? s.y : null;
}
const bottomOf = (f, x) => (baseOf(f) ?? yOn(f, x)) + FRONT + thick(f);
// Two floors that meet end to end at one height: a steel sill over the join (drawn after both), and neither end face drawn.
const JOINS = [];
for (const a of FLOORS)
  for (const b of FLOORS)
    if (a !== b && a.kind !== 'table' && b.kind !== 'table' && Math.abs(a.x + a.w - b.x) < 3 && Math.abs(yOn(a, a.x + a.w) - b.y) < 3) JOINS.push({ x: b.x, y: b.y, th: Math.min(thick(a), thick(b)), a, b });
// An end hidden by the floor it butts into (as high or higher, and as deep).
const touching = (f, x, d) => FLOORS.filter((n) => n !== f && n.kind !== 'table' && Math.abs((d > 0 ? n.x : n.x + n.w) - x) < 3);
// Met at one height (a sill's join): footings and shade run on through it, no taper, no gap.
const joined = (f, x, d) => touching(f, x, d).some((n) => Math.abs(yOn(n, d > 0 ? n.x : n.x + n.w) - yOn(f, x)) < 3);
const covered = (f, x, d) =>
  joined(f, x, d) || touching(f, x, d).some((n) => yOn(n, d > 0 ? n.x : n.x + n.w) <= yOn(f, x) + 3 && bottomOf(n, x) >= bottomOf(f, x) - 2);
const floorArt = (f) =>
  baked(`floor${f.x},${f.w},${f.y}`, [f.x - 8, Math.min(f.y, f.y + (f.ramp ?? 0)) + BACK - 60, f.w + 16, (baseOf(f) ?? Math.max(f.y, f.y + (f.ramp ?? 0))) - Math.min(f.y, f.y + (f.ramp ?? 0)) + 240], (g) => {
    const k = f.kind;
    const ramp = f.ramp ?? 0;
    const yAt = (x) => yOn(f, x);
    if (k === 'table') return table(g, f);
    if (k === 'crates') return crateStack(g, f);
    const [tc, fc] = FACE[k] ?? FACE.tile;
    const th = thick(f);
    const base = baseOf(f);
    const uc = underOf(f);
    const yb = (x) => yAt(x) + BACK;
    const yf = (x) => yAt(x) + FRONT;
    const bot = (x) => (base !== null ? base + FRONT + th : yf(x) + th);
    const botY = Math.max(bot(f.x), bot(f.x + f.w));
    const along = (fn, a = f.x, b = f.x + f.w) => [[a, fn(a)], [b, fn(b)]];
    // Its shade on the wall behind it, so it meets the wall, not a line.
    g.fillStyle = vgrad(g, f.y + BACK - 40, f.y + BACK, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.42)']]);
    g.beginPath();
    g.moveTo(f.x + 4, yb(f.x) - 40);
    g.lineTo(f.x + f.w - 4, yb(f.x + f.w) - 40);
    g.lineTo(f.x + f.w - 4, yb(f.x + f.w));
    g.lineTo(f.x + 4, yb(f.x));
    g.closePath();
    g.fill();
    // Under it: legs, braces and piles for the raised kinds; for every one, its shade on whatever is below, feathered in rings so it has
    // no box (one rectangle showed its corners on the wall under the stair ramp).
    g.fillStyle = vgrad(g, botY, botY + 70, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    const jl = joined(f, f.x, -1);
    const jr = joined(f, f.x + f.w, 1);
    g.globalAlpha = 0.11;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(jl ? f.x - 4 : f.x + 4 + i * 6, botY - 2);
      g.lineTo(jr ? f.x + f.w + 4 : f.x + f.w - 4 - i * 6, botY - 2);
      g.lineTo(jr ? f.x + f.w + 4 : f.x + f.w - 30 - i * 16, botY + 70 - i * 12);
      g.lineTo(jl ? f.x - 4 : f.x + 30 + i * 16, botY + 70 - i * 12);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
    // A leg that goes down into the dark (or the water) instead of stopping on a cut.
    const leg = (x, w, len, c, sink) => {
      const y0 = yf(x) + th;
      g.fillStyle = vgrad(g, y0, y0 + len, [[0, c], [0.55, c], [1, sink ?? 'rgba(12,10,8,0)']]);
      g.fillRect(x - w / 2, y0, w, len);
      g.fillStyle = vgrad(g, y0, y0 + len, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(x + w / 2 - Math.max(1.5, w * 0.3), y0, Math.max(1.5, w * 0.3), len);
    };
    if (k === 'scaffold') for (let x = f.x + 12; x < f.x + f.w - 8; x += 110) {
      leg(x, 6, 150, '#565b5f');
      g.globalAlpha = 0.7;
      seg(g, '#4a4f53', 2.4, [[x, yf(x) + th + 6], [x + 98, yf(x) + th + 90]]);
      g.globalAlpha = 1;
    }
    if (k === 'jetty') for (let x = f.x + 16; x < f.x + f.w - 8; x += 92) leg(x, 10, 150, '#4a3420', 'rgba(16,40,42,0)');
    if (k === 'grate' && !f.wall) for (let x = f.x + 20; x < f.x + f.w - 10; x += 130) leg(x, 6, 90, '#4a4f53');
    if (f.wall) bracket(g, f, yf, th);
    // Every solid floor stands on its footing: a band of the same stuff, darker, its foot broken and fading into the rock below.
    if (!RAISED.has(k)) {
      // A ramp's wedge or a raised room's plinth: the same poured stuff from the face down to the floor under it, darkening as it goes,
      // a few soft pour stains (never ruled courses).
      // Its ends lean in under the shoulder (docs/2.5d.md), a ramp's high end most, so no plumb edge runs down the wall.
      const inL = base !== null && ramp > 0 ? Math.min(70, f.w * 0.16) : jl ? -4 : base === null ? 2 : 8;
      const inR = base !== null && ramp < 0 ? Math.min(70, f.w * 0.16) : jr ? -4 : base === null ? 2 : 8;
      if (base !== null) {
        const pts = [[f.x, yf(f.x) + th - 1], [f.x + f.w, yf(f.x + f.w) + th - 1], [f.x + f.w - inR, bot(f.x + f.w)], [f.x + inL, bot(f.x)]];
        const yTop = Math.min(yf(f.x), yf(f.x + f.w)) + th;
        poly(g, uc, pts);
        g.save();
        path(g, pts);
        g.clip();
        g.fillStyle = vgrad(g, yTop, botY, [[0, 'rgba(0,0,0,.08)'], [1, 'rgba(0,0,0,.42)']]);
        g.fillRect(f.x, yTop, f.w, botY - yTop);
        for (let x = f.x + 30 + h2(f.x, 7) * 60; x < f.x + f.w - 30; x += 120 + h2(x, 8) * 110) {
          g.globalAlpha = 0.1;
          ell(g, '#000', x, mix(yf(x) + th, botY, 0.55 + h2(x, 9) * 0.3), 26 + h2(x, 2) * 30, 7 + h2(x, 6) * 6);
        }
        g.globalAlpha = 1;
        wear(g, f.x, yTop, f.w, botY - yTop, seeded((f.x % 613) + 3), f.w / 30);
        g.restore();
      }
      const y0 = (x) => bot(x) - 2;
      g.beginPath();
      g.moveTo(f.x + inL, y0(f.x));
      g.lineTo(f.x + f.w - inR, y0(f.x + f.w));
      for (let x = f.x + f.w - inR; x >= f.x + inL; x -= 12) g.lineTo(x, y0(x) + 26 + Math.abs(wob(x, 5)) * 0.9 + h2(Math.round(x / 12), 3) * 5);
      g.closePath();
      g.fillStyle = vgrad(g, botY - 2, botY + 50, [[0, uc], [0.35, uc], [1, 'rgba(20,16,12,0)']]);
      g.fill();
      g.fillStyle = vgrad(g, botY - 2, botY + 50, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,.1)']]);
      g.fill();
    }
    // The top, back to front: darker at the back, lit toward the front, its material's courses running along.
    const topPts = [...along(yb), ...along(yf).reverse()];
    poly(g, tc, topPts);
    g.fillStyle = vgrad(g, f.y + BACK, f.y + FRONT, [[0, 'rgba(0,0,0,.32)'], [0.55, 'rgba(0,0,0,.06)'], [1, 'rgba(255,240,215,.1)']]);
    path(g, topPts);
    g.fill();
    if (k === 'tile' || k === 'slab') {
      for (const u of [0.33, 0.66]) seg(g, 'rgba(0,0,0,.22)', 1, along((x) => mix(yb(x), yf(x), u)));
      for (let x = f.x + (k === 'tile' ? 36 : 110); x < f.x + f.w - 6; x += k === 'tile' ? 36 : 110) seg(g, 'rgba(0,0,0,.22)', 1, [[x + 2, yb(x)], [x, yf(x)]]);
    }
    if (k === 'planks' || k === 'jetty' || k === 'boards' || k === 'scaffold') {
      for (const u of [0.25, 0.5, 0.75]) seg(g, 'rgba(30,18,8,.42)', 1.2, along((x) => mix(yb(x), yf(x), u)));
      for (let x = f.x + 60 + h2(f.x, 1) * 40; x < f.x + f.w - 10; x += 90 + h2(x, 2) * 50) seg(g, 'rgba(30,18,8,.4)', 1.2, [[x, yb(x) + 1], [x, yf(x) - 1]]);
    }
    if (k === 'grate') for (let x = f.x + 6; x < f.x + f.w; x += 9) seg(g, 'rgba(0,0,0,.3)', 1, [[x + 2, yb(x)], [x, yf(x)]]);
    if (k === 'kennel') kennelFloor(g, f, yb, yf);
    // Worn into the stone along the walk: a few long smears where feet go, a crack or two; never spots.
    if (k === 'rock') {
      for (let x = f.x + 40 + h2(f.x, 3) * 80; x < f.x + f.w - 60; x += 210 + h2(x, 3) * 200) {
        const len = 70 + h2(x, 5) * 110;
        const u = 0.45 + h2(x, 4) * 0.2;
        g.globalAlpha = 0.07;
        poly(g, '#ffecd0', [[x, mix(yb(x), yf(x), u - 0.04)], [x + len * 0.5, mix(yb(x), yf(x), u - 0.12)], [x + len, mix(yb(x), yf(x), u)], [x + len * 0.5, mix(yb(x), yf(x), u + 0.1)]]);
        g.globalAlpha = 1;
      }
      for (let x = f.x + 120 + h2(f.x, 6) * 100; x < f.x + f.w - 40; x += 300 + h2(x, 6) * 240) seg(g, 'rgba(0,0,0,.25)', 1, [[x, yb(x) + 2], [x + 8, mix(yb(x), yf(x), 0.4)], [x + 4, mix(yb(x), yf(x), 0.7)]]);
    }
    // Bourbon's floor is the cave's stone under the moss: worn bare where he walks, bigger pale and dark slabs of it, joints between
    // them leaning back like the rock floor's (it read as one flat green strip).
    if (k === 'moss') {
      for (let x = f.x + 30 + h2(f.x, 2) * 50; x < f.x + f.w - 70; x += 130 + h2(x, 2) * 140) {
        const len = 60 + h2(x, 3) * 90;
        g.globalAlpha = 0.16;
        poly(g, h2(x, 5) < 0.5 ? '#2c2a20' : '#a39a80', [[x, mix(yb(x), yf(x), 0.3)], [x + len * 0.45, mix(yb(x), yf(x), 0.18)], [x + len, mix(yb(x), yf(x), 0.4)], [x + len * 0.9, mix(yb(x), yf(x), 0.86)], [x + len * 0.2, mix(yb(x), yf(x), 0.9)]]);
        g.globalAlpha = 1;
      }
      for (let x = f.x + 70 + h2(f.x, 4) * 60; x < f.x + f.w - 30; x += 110 + h2(x, 4) * 150) seg(g, 'rgba(20,24,12,.35)', 1, [[x, yb(x) + 1], [x + 6, mix(yb(x), yf(x), 0.45)], [x + 2, yf(x) - 1]]);
      g.globalAlpha = 0.1;
      poly(g, '#e8e0c0', [[f.x + 40, mix(yb(f.x), yf(f.x), 0.5)], [f.x + f.w * 0.5, mix(yb(f.x), yf(f.x), 0.4)], [f.x + f.w - 40, mix(yb(f.x), yf(f.x), 0.52)], [f.x + f.w * 0.5, mix(yb(f.x), yf(f.x), 0.66)]]);
      g.globalAlpha = 1;
    }
    if (k === 'moss') for (let x = f.x + 20 + h2(f.x, 6) * 60; x < f.x + f.w - 60; x += 160 + h2(x, 6) * 160) {
      const len = 90 + h2(x, 9) * 120;
      g.globalAlpha = 0.5;
      g.fillStyle = h2(x, 7) < 0.5 ? '#4a7032' : '#557c38';
      g.beginPath();
      g.moveTo(x, yb(x) + 1);
      g.quadraticCurveTo(x + len * 0.5, mix(yb(x), yf(x), 0.75 + h2(x, 8) * 0.2), x + len, yb(x + len) + 1);
      g.closePath();
      g.fill();
      g.globalAlpha = 1;
    }
    // The front: a rounded shoulder (its crest the brightest line on screen, then two bands into the dark underside), then the face.
    const facePts = [...along(yf), ...along((x) => yf(x) + th).reverse()];
    poly(g, fc, facePts);
    // Room boards are a deck laid on the slab: their ends a thin band, the slab's concrete under it.
    if (k === 'boards') {
      poly(g, CONC, [...along((x) => yf(x) + 7), ...along((x) => yf(x) + th).reverse()]);
      seg(g, 'rgba(0,0,0,.35)', 1.2, along((x) => yf(x) + 7));
      for (let x = f.x + 30 + h2(f.x, 4) * 30; x < f.x + f.w - 10; x += 46 + h2(x, 3) * 30) seg(g, 'rgba(30,18,8,.45)', 1, [[x, yf(x) + 1], [x, yf(x) + 6]]);
    }
    if (k === 'grate') for (let x = f.x; x < f.x + f.w; x += 12) seg(g, 'rgba(0,0,0,.42)', 1, [[x, yf(x) + 4], [x + 6, yf(x) + th - 1]]);
    if (k === 'tile' || k === 'slab') for (let x = f.x + 110 + h2(f.x, 3) * 40; x < f.x + f.w - 20; x += 150 + h2(x, 5) * 80) seg(g, 'rgba(0,0,0,.24)', 1.2, [[x, yf(x) + 5], [x + 2, yf(x) + th]]);
    g.fillStyle = vgrad(g, f.y + FRONT, f.y + FRONT + th, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.45)']]);
    path(g, facePts);
    g.fill();
    seg(g, tc, 4, along((x) => yf(x) + 1));
    seg(g, 'rgba(255,240,215,.78)', 1.8, along((x) => yf(x) - 0.4));
    seg(g, 'rgba(0,0,0,.3)', 2, along((x) => yf(x) + 4));
    if (k === 'moss') moss(g, f.x, yf(f.x), f.w, f.x, 0.8);
    // Where the concrete stops over his floor, it stops broken: slabs of it fallen at the step's foot, moss creeping up them.
    if (k === 'moss' && touching(f, f.x, -1).some((n) => yOn(n, f.x) < f.y - 10))
      for (const [dx, w, h, z, tilt] of [[6, 30, 13, 0.3, -3], [30, 22, 9, 0.75, 4], [52, 14, 6, 0.45, -2], [-2, 12, 7, 0.9, 2]]) {
        const cx = f.x + dx;
        const cy = mix(yb(cx), yf(cx), z);
        const pts = [[cx, cy], [cx + 3, cy - h + tilt], [cx + w * 0.6, cy - h - tilt], [cx + w, cy - h * 0.4], [cx + w + 2, cy]];
        contact(g, cx + w / 2, cy + 1, w * 1.3, 0.7);
        poly(g, INKD, pts.map(([x, y]) => [x + (x < cx + w / 2 ? -1 : 1), y - 1]));
        poly(g, '#77705f', pts);
        poly(g, 'rgba(0,0,0,.3)', [[cx + w * 0.6, cy - h - tilt], [cx + w, cy - h * 0.4], [cx + w + 2, cy], [cx + w * 0.55, cy]]);
        seg(g, 'rgba(255,240,215,.35)', 1, [[cx + 3, cy - h + tilt], [cx + w * 0.6, cy - h - tilt]]);
        ell(g, 'rgba(85,124,56,.55)', cx + w * 0.3, cy - 1.5, w * 0.35, 2);
      }
    // Rails along the grating and the scaffolds, at the back edge (never the front).
    if (k === 'grate' || k === 'scaffold') {
      for (let x = f.x + 4; x <= f.x + f.w - 2; x += Math.max(60, (f.w - 6) / Math.max(1, Math.round((f.w - 6) / 90)))) panel(g, x - 2, yb(x) - 32, 4, 32, '#5a6064', 1);
      seg(g, INKD, 4, along((x) => yb(x) - 32, f.x + 2, f.x + f.w - 2));
      seg(g, '#7a8084', 2, along((x) => yb(x) - 32, f.x + 2, f.x + f.w - 2));
    }
    if (k === 'planks') {
      seg(g, '#c9a466', 1.6, [[f.x + 4, yb(f.x) - 24], [f.x + f.w / 2, yb(f.x + f.w / 2) - 16], [f.x + f.w - 4, yb(f.x + f.w) - 24]]);
      for (const x of [f.x + 4, f.x + f.w - 6]) panel(g, x, yb(x) - 28, 4, 28, '#5a4226', 1);
    }
    wear(g, f.x, yf(f.x) + 4, f.w, th - 4, seeded((f.x % 911) + 1), f.w / 18);
  });
// A floor's end facing the middle of the screen, live (it turns as you walk past): the front carried round the corner.
function floorEnd(g, f, vx) {
  if (f.kind === 'table') return;
  const th = thick(f);
  const [tc, fc] = FACE[f.kind] ?? FACE.tile;
  const uc = underOf(f);
  const base = baseOf(f);
  for (const [x, d] of [[f.x, -1], [f.x + f.w, 1]]) {
    // Only the end on the far side of the middle shows, wider the further it is from it (docs/2.5d.md: 0.032 a unit), and never where
    // it butts into the next floor.
    if ((x - vx) * d > 0 || Math.abs(x - vx) < 40 || covered(f, x, d)) continue;
    const y = yOn(f, x);
    const w = Math.min(16, Math.abs(x - vx) * 0.032);
    // Its back corner leans toward the middle, out past the front's end (it was drawn leaning in, over the floor's own top).
    const xb = x + d * w;
    const yb = y + BACK;
    const yf = y + FRONT;
    // A crate stack's side stops at the lower crate's lid beside it (that crate stands in front of the rest of it).
    const below = f.kind === 'crates' ? touching(f, x, d).map((n) => n.y - y).filter((v) => v > 0) : [];
    const h = Math.min((base !== null ? base - y : 0) + th, ...below);
    // The top carried round the corner, darker at the back like the top; the crest's light turning with it.
    poly(g, tc, [[x, yb], [xb, yb], [x, yf]]);
    poly(g, 'rgba(0,0,0,.22)', [[x, yb], [xb, yb], [x, yf]]);
    // The end face: the front's material carried round, in shade; the footing's fade under it.
    const face = [[x, yf], [xb, yb], [xb, yb + h], [x, yf + h]];
    poly(g, f.kind === 'boards' ? CONC : fc, face);
    if (f.kind === 'boards') poly(g, fc, [[x, yf], [xb, yb], [xb, yb + 7], [x, yf + 7]]);
    g.fillStyle = vgrad(g, yb, yf + h, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,.5)']]);
    path(g, face);
    g.fill();
    g.fillStyle = vgrad(g, yb + h, yf + h + 26, [[0, uc], [1, 'rgba(20,16,12,0)']]);
    path(g, [[x, yf + h - 1], [xb, yb + h - 1], [xb, yb + h + 22], [x, yf + h + 26]]);
    g.fill();
    seg(g, 'rgba(255,240,215,.4)', 1.4, [[x, yf - 0.4], [xb, yb]]);
  }
}
// A landing bolted to the shaft's wall (`wall`: which end): a beam under its edge, a plate on the wall, and a knee brace from low on the
// plate up under the deck, the back one in shade behind the front one, so it plainly hangs off the wall.
function bracket(g, f, yf, th) {
  const xw = f.wall > 0 ? f.x + f.w : f.x;
  const s = -f.wall;
  const reach = Math.min(f.w * 0.62, 170);
  const y0 = yf(xw) + th;
  for (const [dy, c, w] of [[BACK - FRONT, '#3a3e41', 4], [0, '#5a6064', 5]]) {
    seg(g, INKD, w + 3, [[xw + s * 6, y0 + 104 + dy], [xw + s * reach, y0 + dy]]);
    seg(g, c, w, [[xw + s * 6, y0 + 104 + dy], [xw + s * reach, y0 + dy]]);
  }
  seg(g, 'rgba(255,240,215,.22)', 1.2, [[xw + s * 6, y0 + 101], [xw + s * reach, y0 - 2]]);
  panel(g, Math.min(f.x, f.x + f.w) + 3, y0 - 1, f.w - 6, 6, '#3e4347', 1);
  const px = f.wall > 0 ? xw - 10 : xw;
  panel(g, px, y0 - 6, 10, 120, '#4a4f53', 1);
  for (let y = y0 + 6; y < y0 + 112; y += 34) rivet(g, px + 5, y, 1.8);
}
// A stack of the base's crates standing on the floor under it: fronts in rows, the lid you stand on seen from back to front like any floor
// here (crate()'s own slanted lid and side would break the room's depth), its end carried round by floorEnd.
function crateStack(g, f) {
  const yT = f.y + FRONT;
  const yB = (baseOf(f) ?? f.y + 80) + FRONT;
  contact(g, f.x + f.w / 2, yB, f.w + 24, 0.9);
  const rows = Math.max(1, Math.round((yB - yT) / 84));
  const rh = (yB - yT) / rows;
  const cols = Math.max(1, Math.round(f.w / 100));
  const cw = f.w / cols;
  const tones = ['#7a5530', '#6c4a28', '#865f36'];
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const x = f.x + j * cw + 1;
      const y = yB - (i + 1) * rh + 1;
      const w = cw - 2;
      const h = rh - 2;
      const seed = (Math.abs(f.x) % 97) + i * 5 + j;
      box(g, INKD, x - 1.2, y - 1.2, w + 2.4, h + 2.4, 2);
      planks(g, x, y, w, h, seed, [tones[(i + j + seed) % 3], '#6c4a28', '#865f36'], Math.max(9, h / 4));
      const fr = Math.max(4, Math.min(9, w * 0.11));
      for (const [bx, by, bw, bh] of [[x, y, w, fr], [x, y + h - fr, w, fr], [x, y, fr, h], [x + w - fr, y, fr, h]]) panel(g, bx, by, bw, bh, '#8a6034', 1, 0.8);
      const up = (i + j + seed) % 2 ? 1 : -1;
      const a = up > 0 ? [x + fr, y + h - fr] : [x + fr, y + fr];
      const b = up > 0 ? [x + w - fr, y + fr] : [x + w - fr, y + h - fr];
      seg(g, INKD, fr + 1.6, [a, b]);
      seg(g, '#8a6034', fr - 1, [a, b]);
      for (const [nx, ny] of [[fr / 2, fr / 2], [w - fr / 2, fr / 2], [fr / 2, h - fr / 2], [w - fr / 2, h - fr / 2]]) rivet(g, x + nx, y + ny, 1.4);
      // Darker toward the floor, the lower rows in the upper ones' shade.
      g.fillStyle = vgrad(g, y, y + h, [[0, `rgba(0,0,0,${0.06 + i * 0.04})`], [1, `rgba(0,0,0,${0.2 + i * 0.05})`]]);
      g.fillRect(x, y, w, h);
      wear(g, x, y, w, h, seeded(seed + 31), (w * h) / 500);
    }
  const yb = f.y + BACK;
  const topPts = [[f.x, yb], [f.x + f.w, yb], [f.x + f.w, yT], [f.x, yT]];
  poly(g, INKD, [[f.x - 1, yb - 1], [f.x + f.w + 1, yb - 1], [f.x + f.w + 1, yT], [f.x - 1, yT]]);
  poly(g, '#9a7446', topPts);
  g.fillStyle = vgrad(g, yb, yT, [[0, 'rgba(0,0,0,.34)'], [0.55, 'rgba(0,0,0,.08)'], [1, 'rgba(255,240,215,.1)']]);
  path(g, topPts);
  g.fill();
  for (const u of [0.33, 0.66]) seg(g, 'rgba(30,18,8,.42)', 1.2, [[f.x + 2, mix(yb, yT, u)], [f.x + f.w - 2, mix(yb, yT, u)]]);
  for (let j = 1; j < cols; j++) seg(g, 'rgba(30,18,8,.5)', 1.2, [[f.x + j * cw, yb + 1], [f.x + j * cw, yT - 1]]);
  seg(g, 'rgba(255,240,215,.7)', 1.6, [[f.x + 1, yT - 0.4], [f.x + f.w - 1, yT - 0.4]]);
}
// The steel sill over a join: across the top from back to front, then down the face, its crest catching the light.
function sill(g, j) {
  const yb = j.y + BACK;
  const yf = j.y + FRONT;
  // Low contrast and only a nosing's depth down the face: drawn dark and the whole face deep it read as a row of posts.
  poly(g, 'rgba(20,20,22,.5)', [[j.x - 3.6, yb], [j.x + 3.6, yb], [j.x + 4, yf + 6], [j.x - 4, yf + 6]]);
  poly(g, '#686d70', [[j.x - 2.6, yb + 0.5], [j.x + 2.6, yb + 0.5], [j.x + 3, yf], [j.x - 3, yf]]);
  g.fillStyle = vgrad(g, yb, yf, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(255,240,215,.08)']]);
  path(g, [[j.x - 2.6, yb + 0.5], [j.x + 2.6, yb + 0.5], [j.x + 3, yf], [j.x - 3, yf]]);
  g.fill();
  poly(g, '#4a4e51', [[j.x - 3, yf], [j.x + 3, yf], [j.x + 3, yf + 5], [j.x - 3, yf + 5]]);
  seg(g, 'rgba(255,240,215,.5)', 1, [[j.x - 2.4, yf - 0.4], [j.x + 2.4, yf - 0.4]]);
}
// A mess table: benches, legs, the top, plates and mugs on it.
function table(g, f) {
  const y = f.y;
  // It stands in the floor's depth like everything else: back legs further back (feet higher), the top seen, front legs and bench nearest.
  contact(g, f.x + f.w / 2, y + 28, f.w, 0.7);
  for (const dx of [26, f.w - 33]) panel(g, f.x + dx, y - 6, 7, 28, '#2a1c0e', 1);
  poly(g, INKD, [[f.x + 1, y - 11], [f.x + f.w - 1, y - 11], [f.x + f.w + 5, y - 2], [f.x - 5, y - 2]]);
  poly(g, '#7e5c38', [[f.x + 2, y - 10], [f.x + f.w - 2, y - 10], [f.x + f.w + 3.5, y - 3], [f.x - 3.5, y - 3]]);
  g.fillStyle = vgrad(g, y - 10, y - 3, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(255,240,215,.08)']]);
  path(g, [[f.x + 2, y - 10], [f.x + f.w - 2, y - 10], [f.x + f.w + 3.5, y - 3], [f.x - 3.5, y - 3]]);
  g.fill();
  for (let x = f.x + 18; x < f.x + f.w - 14; x += 34) {
    ell(g, INKD, x, y - 6.5, 8.4, 2.6);
    ell(g, '#d8ccb0', x, y - 6.9, 7, 2);
    ell(g, '#7a4a28', x, y - 7.1, 3.4, 1);
    if (h2(x, 3) < 0.55) panel(g, x + 9, y - 17, 6, 10, '#8a7a62', 1);
  }
  for (const dx of [20, f.w - 28]) panel(g, f.x + dx, y + 4, 8, 28, '#3a2814', 1);
  panel(g, f.x - 4, y - 3, f.w + 8, 8, '#8a6640', 2);
  panel(g, f.x + 6, y + 16, f.w - 12, 5, '#4a3420', 1);
  for (const dx of [14, f.w - 20]) panel(g, f.x + dx, y + 21, 5, 11, '#3a2814', 1);
}

// ---------- The rooms: plain, a few of their owner's things (Adrian, Nov 30: not a full set each) ----------
function bunks(g, x, y) {
  crate(g, x, y - 34, 80, 34, x, '#6e4c28');
  // The crown stencilled on the crate: one of the Boss's, off his train.
  poly(g, '#c9a24a', [[x + 32, y - 13], [x + 32, y - 21], [x + 36, y - 17], [x + 40, y - 24], [x + 44, y - 17], [x + 48, y - 21], [x + 48, y - 13]]);
  for (const k of [1, 2]) {
    panel(g, x, y - 34 - 34 * k, 80, 5, '#4a4f53', 1);
    panel(g, x + 4, y - 40 - 34 * k, 72, 6, k === 1 ? '#6a6a5a' : '#5a6070', 2);
  }
  for (const dx of [0, 76]) panel(g, x + dx, y - 104, 4, 70, '#4a4f53', 1);
}
// A workbench against the wall under the tool board (Dec 8): its top at 26 (a man's hip at 52), legs and a shelf, a vice on its end, a
// mallet, a tin of screws and a rag on it.
function workbench(g, cx, fy) {
  const y = fy - 26;
  contact(g, cx, fy, 46, 0.7);
  for (const dx of [-36, 32]) panel(g, cx + dx, y + 4, 4, 22, '#5e4228', 1);
  panel(g, cx - 36, fy - 9, 72, 3, '#5e4228', 1);
  box(g, '#3a3c3e', cx - 30, fy - 15, 10, 6, 1);
  box(g, '#6a4a30', cx + 6, fy - 16, 14, 7, 1);
  panel(g, cx - 40, y, 80, 5, '#86603a', 1);
  seg(g, 'rgba(255,232,196,.55)', 1, [[cx - 39, y + 0.5], [cx + 39, y + 0.5]]);
  // The vice on its left end, the jaw and the screw's bar.
  box(g, INKD, cx - 44, y - 7, 10, 8, 1);
  box(g, '#5a5e62', cx - 43, y - 6, 8, 6, 1);
  seg(g, '#9a9ea0', 1.2, [[cx - 47, y - 3], [cx - 42, y - 3]]);
  // A mallet laid down, a tin of screws, a rag.
  seg(g, INKD, 2.4, [[cx - 22, y - 1.5], [cx - 8, y - 1.5]]);
  seg(g, '#9a6a3a', 1.4, [[cx - 22, y - 1.5], [cx - 8, y - 1.5]]);
  box(g, INKD, cx - 27, y - 5, 6, 5, 1);
  box(g, '#7a5a3a', cx - 26.4, y - 4.4, 4.8, 3.8, 1);
  box(g, INKD, cx + 4, y - 5, 6, 5, 1);
  box(g, '#8a8e92', cx + 4.6, y - 4.4, 4.8, 3.8, 1);
  poly(g, '#a8a08a', [[cx + 16, y], [cx + 20, y - 3], [cx + 28, y - 2.4], [cx + 31, y]]);
}
const INSIDE = {
  cell(g) {
    // Dec 8: the Kennel Block's back wall (kennel.js): tiles and shackles behind the chair, the stair to the doorway, the rack, the reel,
    // the alarm lamp, the kennel stacks with what's in them, the rail the men hang from. William's loft, shelves and gramophone are gone.
    kennelWall(g);
  },
  barracks(g, r) {
    // A bunk hall caught mid-alarm, on the spoils of the Boss's train: bunks on his crown crates, winery cases for stools, a keg for a
    // stove, the mafia's own rifles in the rack.
    for (const dx of [30, 140, 250]) bunks(g, r.x0 + dx, r.y);
    // Asleep through it all, in the middle bunk.
    ell(g, '#e8c9a0', r.x0 + 168, r.y - 108, 6, 5);
    panel(g, r.x0 + 174, r.y - 112, 34, 8, '#6a6a7a', 3);
    // The keg stove and its kettle, boiling over (the steam is live).
    keg(g, r.x0 + 384, r.y, 30, 38);
    panel(g, r.x0 + 370, r.y - 52, 26, 12, '#3a3a3a', 3);
    seg(g, INKD, 3, [[r.x0 + 393, r.y - 52], [r.x0 + 401, r.y - 58]]);
    for (const dx of [356, 410]) crate(g, r.x0 + dx - 12, r.y - 22, 24, 22, dx, '#5a2a20');
    // Rifles racked.
    panel(g, r.x0 + 440, r.y - 116, 56, 6, '#3a2a18', 1);
    for (let k = 0; k < 4; k++) {
      seg(g, INKD, 4, [[r.x0 + 448 + k * 13, r.y - 110], [r.x0 + 448 + k * 13, r.y - 52]]);
      seg(g, '#4a3a2a', 2, [[r.x0 + 448 + k * 13, r.y - 110], [r.x0 + 448 + k * 13, r.y - 70]]);
    }
    panel(g, r.x0 + 440, r.y - 52, 56, 6, '#3a2a18', 1);
    // Boots in a row.
    for (let k = 0; k < 4; k++) panel(g, r.x0 + 36 + k * 24, r.y - 9, 14, 9, '#1c1814', 3);
  },
  ken(g, r) {
    // His spare nets hung to dry, a dented hat on a hook, rolled bandages for his boys.
    g.save();
    g.beginPath();
    g.moveTo(r.x0 + 40, r.y - eye(r) + 16);
    g.quadraticCurveTo(r.x0 + 140, r.y - eye(r) + 40, r.x0 + 240, r.y - eye(r) + 16);
    g.lineTo(r.x0 + 220, r.y - 12);
    g.lineTo(r.x0 + 60, r.y - 12);
    g.closePath();
    g.clip();
    for (let k = -200; k < 300; k += 12) {
      seg(g, '#c9a466', 1, [[r.x0 + 40 + k, r.y - eye(r) + 10], [r.x0 + 140 + k, r.y]]);
      seg(g, '#b8935a', 1, [[r.x0 + 140 + k, r.y - eye(r) + 10], [r.x0 + 40 + k, r.y]]);
    }
    g.restore();
    seg(g, '#e2c88a', 2.4, [[r.x0 + 36, r.y - eye(r) + 16], [r.x0 + 244, r.y - eye(r) + 16]]);
    ell(g, '#5a3c20', r.x0 + 300, r.y - eye(r) + 40, 22, 6);
    poly(g, '#6a4a26', [[r.x0 + 286, r.y - eye(r) + 40], [r.x0 + 292, r.y - eye(r) + 22], [r.x0 + 310, r.y - eye(r) + 22], [r.x0 + 314, r.y - eye(r) + 40]]);
    panel(g, r.x0 + 280, r.y - 34, 70, 5, '#5a3a20', 1);
    for (let k = 0; k < 3; k++) ell(g, '#e8e2d2', r.x0 + 294 + k * 18, r.y - 42, 7, 7);
  },
  emman(g, r) {
    // His bed a log crib like his hideout, fox pelts on the wall, a trap set by the door.
    for (let k = 0; k < 3; k++) for (let i = 0; i < 5 - k; i++) {
      ell(g, '#5a3c20', r.x0 + 70 + k * 11 + i * 23, r.y - 10 - k * 17, 11.5, 9);
      ell(g, '#b8915a', r.x0 + 70 + k * 11 + i * 23, r.y - 10 - k * 17, 6, 5);
    }
    for (const dx of [250, 300]) poly(g, '#b0642a', [[r.x0 + dx, r.y - eye(r) + 26], [r.x0 + dx + 34, r.y - eye(r) + 30], [r.x0 + dx + 30, r.y - eye(r) + 72], [r.x0 + dx + 14, r.y - eye(r) + 86], [r.x0 + dx + 2, r.y - eye(r) + 66]]);
    g.strokeStyle = '#8a8e92';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(r.x1 - 70, r.y - 2, 20, Math.PI, TAU);
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI + ((k + 0.5) * Math.PI) / 6;
      seg(g, '#8a8e92', 2, [[r.x1 - 70 + Math.cos(a) * 20, r.y - 2 + Math.sin(a) * 20], [r.x1 - 70 + Math.cos(a) * 12, r.y - 2 + Math.sin(a) * 12]]);
    }
  },
  moss(g, r) {
    // He never had a bed: stones, his stepping stones laid out like his hall's floor, a boulder wedged and waiting, the fire ring.
    for (const [dx, rw, rh] of [[50, 30, 22], [110, 44, 32], [r.x1 - r.x0 - 140, 34, 24], [r.x1 - r.x0 - 80, 52, 38]]) {
      // A boulder settled on its flat side, irregular, the moss a cap down its crown (not a lid across it).
      const cx = r.x0 + dx;
      const pts = Array.from({ length: 9 }, (_, k) => {
        const a = Math.PI + (k / 8) * Math.PI;
        const j = 0.82 + h2(dx + k, 3) * 0.3;
        return [cx + Math.cos(a) * rw * 0.5 * j, r.y + Math.sin(a) * rh * j];
      });
      contact(g, cx, r.y, rw * 1.2, 0.8);
      poly(g, INKD, pts.map(([x, y]) => [x + (x < cx ? -1.5 : 1.5), y - 1.5]));
      poly(g, '#646a56', pts);
      g.save();
      path(g, pts);
      g.clip();
      ell(g, 'rgba(0,0,0,.28)', cx + rw * 0.25, r.y - rh * 0.2, rw * 0.45, rh * 0.6);
      ell(g, '#3e6530', cx - rw * 0.08, r.y - rh * 1.02, rw * 0.5, rh * 0.42);
      ell(g, '#5d873c', cx - rw * 0.14, r.y - rh * 1.08, rw * 0.34, rh * 0.2);
      g.restore();
    }
    for (let k = 0; k < 5; k++) ell(g, '#7a826a', r.x0 + 230 + k * 46, r.y - 3, 17, 4);
    for (let k = 0; k < 8; k++) ell(g, '#4a4a44', r.x0 + 360 + Math.cos(k) * 26, r.y - 4 + Math.sin(k) * 3, 7, 5);
  },
  rods(g, r) {
    // His eel tank, floats off his boats, the chart of the drains you came through.
    panel(g, r.x0 + 50, r.y - 76, 120, 72, '#1d3a3f', 3);
    box(g, 'rgba(160,214,210,.22)', r.x0 + 54, r.y - 72, 112, 8, 2);
    for (let k = 0; k < 3; k++) seg(g, '#6a8a5a', 2.4, [[r.x0 + 70 + k * 30, r.y - 34], [r.x0 + 82 + k * 30, r.y - 46], [r.x0 + 94 + k * 30, r.y - 30]]);
    panel(g, r.x0 + 220, r.y - eye(r) + 26, 96, 62, '#d8ccb0', 2);
    seg(g, '#6a5a44', 1.6, [[r.x0 + 228, r.y - eye(r) + 50], [r.x0 + 262, r.y - eye(r) + 42], [r.x0 + 286, r.y - eye(r) + 70], [r.x0 + 306, r.y - eye(r) + 60]]);
    ell(g, '#c0442f', r.x0 + 286, r.y - eye(r) + 70, 4, 4);
    for (const [dx, c] of [[350, '#c0442f'], [372, '#e8dcc0'], [394, '#c0442f']]) {
      ell(g, INKD, r.x0 + dx, r.y - 52, 9, 9);
      ell(g, c, r.x0 + dx, r.y - 52, 7.6, 7.6);
    }
  },
  kalpe(g, r) {
    // Paper screens, a low table, two cups (the steam is live), his chain over a rail.
    for (let x = r.x0 + 30; x < r.x1 - 60; x += 90) {
      panel(g, x, r.y - eye(r) + 14, 80, eye(r) - 26, '#e8dcc0', 1, 0.4);
      for (let y = r.y - eye(r) + 34; y < r.y - 14; y += 22) seg(g, 'rgba(60,40,20,.4)', 1, [[x + 2, y], [x + 78, y]]);
      seg(g, 'rgba(60,40,20,.4)', 1, [[x + 40, r.y - eye(r) + 14], [x + 40, r.y - 12]]);
    }
    panel(g, r.x0 + 140, r.y - 22, 130, 8, '#3a1c14', 2);
    for (const dx of [150, 256]) panel(g, r.x0 + dx, r.y - 14, 6, 14, '#2a1410', 1);
    for (const dx of [180, 224]) panel(g, r.x0 + dx, r.y - 34, 14, 12, '#e8dcc0', 3);
    panel(g, r.x1 - 90, r.y - eye(r) + 40, 70, 6, '#3a1c14', 2);
    for (let k = 0; k < 7; k++) ell(g, '#6a6e74', r.x1 - 55, r.y - eye(r) + 52 + k * 9, 4, 5);
  },
  powder(g, r) {
    // Rods' kegs, and Big Juno's grenade crates off his bridge.
    for (const [dx, dy] of [[40, 0], [78, 0], [116, 0], [58, -38], [96, -38]]) keg(g, r.x0 + dx, r.y + dy, 32, 38);
    for (const [dx, dy, w] of [[200, 0, 70], [280, 0, 70], [240, -40, 70]]) {
      crate(g, r.x0 + dx, r.y + dy - 36, w, 36, dx, '#4a5a3a');
      panel(g, r.x0 + dx + 4, r.y + dy - 22, w - 8, 6, '#c9a24a', 1);
    }
  },
  trophy(g, r) {
    // Their war on the mafia: a fedora with the crown band for every man they beat, Big Juno's grenade belt, the glass case.
    for (let row = 0; row < 2; row++)
      for (let k = 0; k < 6; k++) {
        const hx = r.x0 + 58 + k * 74 + (row ? 36 : 0);
        const hy = r.y - eye(r) + 58 + row * 62;
        if (k === 3 && !row) continue;
        // A peg, then the hat on it: brim, crown with its pinch, the gold band with the Boss's crown on it.
        panel(g, hx - 2, hy - 30, 4, 10, '#5a4226', 1);
        ell(g, INKD, hx, hy + 10, 31, 7.5);
        ell(g, '#2c2c31', hx, hy + 10, 29.5, 6.4);
        poly(g, INKD, [[hx - 20, hy + 11], [hx - 17, hy - 16], [hx - 4, hy - 20], [hx, hy - 15], [hx + 4, hy - 20], [hx + 17, hy - 16], [hx + 20, hy + 11]]);
        poly(g, '#38383f', [[hx - 18.5, hy + 10], [hx - 15.5, hy - 14.5], [hx - 4, hy - 18.5], [hx, hy - 13.5], [hx + 4, hy - 18.5], [hx + 15.5, hy - 14.5], [hx + 18.5, hy + 10]]);
        ell(g, 'rgba(255,240,210,.12)', hx - 8, hy - 9, 5, 7);
        box(g, '#c9a24a', hx - 18, hy + 1, 36, 6, 1);
        poly(g, '#ffe08a', [[hx - 6, hy + 6], [hx - 6, hy + 1], [hx - 3, hy + 4], [hx, hy - 1], [hx + 3, hy + 4], [hx + 6, hy + 1], [hx + 6, hy + 6]]);
      }
    seg(g, '#3a4a2a', 6, [[r.x1 - 150, r.y - 80], [r.x1 - 110, r.y - 60], [r.x1 - 70, r.y - 80]]);
    for (let k = 0; k < 4; k++) ell(g, '#4a5a3a', r.x1 - 140 + k * 22, r.y - 72 + (k % 2) * 6, 6, 8);
    banner(g, r.x0 + 260, r.y - eye(r) + 30, 0.9);
  },
};
// How high a room's things hang over its floor: where they hung before the rooms went floor to roof (Nov 30, later).
const EYE = { ken: 110, emman: 140, rods: 150, kalpe: 150, trophy: 240 };
const eye = (r) => Math.min(r.h, EYE[r.k] ?? r.h);
// ---------- Between rooms: a thin wall down from the roof to a doorway (clockmap.js PARTS) ----------
const partTop = (p) => Math.min(...SPACES.filter((s) => p.x > s.x0 - 40 && p.x < s.x1 + 40 && s.y >= p.y - 4 && top(s) < p.y - p.head).map(top));
// Nov 30, latest (Adrian: too thick): a partition, not a pier.
const PW = 11;
const partArt = (p) => {
  const t = partTop(p);
  const dh = p.y - p.head;
  // Over a gate or the shutter (their own head height, clockmap.js) the wall comes down onto its frame: it is its own doorway.
  const gate = p.gate;
  const bot = gate ? dh + 4 : dh;
  return baked(`part${p.x},${p.y}`, [p.x - PW - 30, t - 4, PW * 2 + 60, bot - t + 24], (g) => {
    const x0 = p.x - PW;
    const w = PW * 2;
    // Its shade on the walls either side, soft.
    for (const d of [-1, 1]) {
      const e = p.x + d * PW;
      g.fillStyle = hgrad(g, e, e + d * 22, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(Math.min(e, e + d * 22), t, 22, bot - t);
    }
    // The wall's cut end, poured like the rest, painted lit; a dark seam each side so it stands off the wall behind.
    g.fillStyle = 'rgba(8,6,4,.55)';
    g.fillRect(x0 - 1.5, t, w + 3, bot - t);
    g.fillStyle = '#7a746b';
    g.fillRect(x0, t, w, bot - t);
    const r = seeded(Math.abs(p.x) % 997);
    for (let i = 0; i < 3; i++) ell(g, r() < 0.5 ? 'rgba(40,34,26,.12)' : 'rgba(255,246,228,.06)', x0 + r() * w, t + r() * (bot - t), 8 + r() * 6, 30 + r() * 50);
    g.fillStyle = 'rgba(255,240,220,.13)';
    g.fillRect(x0, t, 2, bot - t);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0 + w - 4, t, 4, bot - t);
    g.fillStyle = vgrad(g, t, t + 90, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x0, t, w, 90);
    if (gate) return;
    // The lintel: a steel channel across the doorway's head from the back to the front, bolted.
    poly(g, INKD, [[x0 - 4, dh + BACK - 1], [x0 + w + 4, dh + BACK - 1], [x0 + w + 4, dh + FRONT + 9], [x0 - 4, dh + FRONT + 9]]);
    poly(g, '#4e5256', [[x0 - 3, dh + BACK], [x0 + w + 3, dh + BACK], [x0 + w + 3, dh + FRONT + 8], [x0 - 3, dh + FRONT + 8]]);
    g.fillStyle = 'rgba(255,240,220,.18)';
    g.fillRect(x0 - 3, dh + FRONT + 6, w + 6, 1.4);
    for (const dx of [-PW + 4, PW - 4]) rivet(g, p.x + dx, dh + (BACK + FRONT) / 2 + 4, 1.3);
    // The back jamb the door hangs on, seen end on: a steel post down to the floor's back edge, two hinges.
    panel(g, p.x - 3, dh + BACK + 8, 6, p.head - 8, '#3e4246', 1);
    for (const v of [0.2, 0.8]) panel(g, p.x - 4, mix(dh + BACK + 8, p.y + BACK, v) - 5, 8, 10, '#5e6266', 1);
  });
};
// Its threshold: a raised steel plate across the floor's top from back to front, the step into the next room.
function threshold(g, p) {
  const yb = p.y + BACK;
  const yf = p.y + FRONT;
  const a = p.x - PW - 6;
  const b = p.x + PW + 6;
  poly(g, 'rgba(10,10,12,.45)', [[a - 2, yb], [b + 2, yb], [b + 3, yf + 6], [a - 3, yf + 6]]);
  poly(g, '#62676a', [[a, yb - 1], [b, yb - 1], [b + 1, yf - 2], [a - 1, yf - 2]]);
  g.fillStyle = vgrad(g, yb, yf, [[0, 'rgba(0,0,0,.32)'], [1, 'rgba(255,240,215,.1)']]);
  path(g, [[a, yb - 1], [b, yb - 1], [b + 1, yf - 2], [a - 1, yf - 2]]);
  g.fill();
  for (let k = 1; k < 4; k++) seg(g, 'rgba(20,20,22,.35)', 1, [[a + 3, mix(yb, yf, k / 4)], [b - 3, mix(yb, yf, k / 4)]]);
  poly(g, '#45494c', [[a - 1, yf - 2], [b + 1, yf - 2], [b + 1, yf + 4], [a - 1, yf + 4]]);
  seg(g, 'rgba(255,240,215,.55)', 1.2, [[a, yf - 2.4], [b, yf - 2.4]]);
}

// ---------- The swing doors (Adrian, Nov 30, latest: a real door, thin when shut, swings open as you go through and closes itself) ----------
// A double-acting door on spring hinges, as in a kitchen or a service corridor: a leaf hung on a vertical axis at the doorway's back, a
// spring in the hinge pulling it shut, a little damping in it. That makes it a damped oscillator, I·θ'' = −kθ − cθ'; lightly damped
// (ζ about 0.3) it swings back through shut, smaller each time, and settles in two or three swings (Adrian: "swinging then closes on itself").
// Whoever walks through pushes it: the leaf can't pass through a body, so while one stands where it crosses the walking line it is held
// round just clear of them, the way they're going, and it keeps the speed they gave it once they're past. At a right angle it hits the
// wall and bounces off. Only drawn: the rules never see it.
const DOOR_W = 34; // the leaf's width: how far across the screen it reaches swung fully open (Adrian, Nov 30, latest: it was too big)
const DOOR_T = 14; // its thickness: a heavy steel slab you can see edge on when it's shut (Dec 1, Adrian: it read as invisible at 9)
const DOOR_M = DOOR_W / 2; // the walking line runs through the doorway's middle, half a leaf from the hinge
const DOOR_REACH = DOOR_M * Math.tan(Math.acos(DOOR_M / DOOR_W)); // beyond this either side the leaf can't touch you
const DOOR_OMEGA = (2 * Math.PI) / 1.2; // the hinge spring: about 1.2 s a full swing
const DOOR_ZETA = 0.3;
const DOOR_STOP = 1.52; // the wall
const DOORS_LIVE = new Map();
const WHO_LAST = new Map();
function swingDoor(p, bodies, now) {
  let s = DOORS_LIVE.get(p);
  if (!s) DOORS_LIVE.set(p, (s = { th: 0, v: 0, at: now }));
  const dt = Math.min(0.05, Math.max(0, (now - s.at) / 1000));
  s.at = now;
  if (dt <= 0) return s.th;
  const th0 = s.th;
  // The spring and the damping, semi-implicit (steady at any frame rate).
  s.v += (-DOOR_OMEGA * DOOR_OMEGA * s.th - 2 * DOOR_ZETA * DOOR_OMEGA * s.v) * dt;
  s.th += s.v * dt;
  for (const b of bodies) {
    if (Math.abs(b.y - p.y) > 30) continue;
    const u = b.x - p.x;
    if (u + b.r < -DOOR_REACH || u - b.r > DOOR_REACH) continue;
    // Standing still in it: pushed away from the side it's on.
    const dir = b.dir || Math.sign(DOOR_M * Math.tan(s.th) - u) || 1;
    if (dir < 0) {
      const want = Math.max(-DOOR_STOP, Math.atan((u - b.r) / DOOR_M));
      if (s.th > want) {
        s.th = want;
        s.v = Math.min(s.v, (want - th0) / dt);
      }
    } else {
      const want = Math.min(DOOR_STOP, Math.atan((u + b.r) / DOOR_M));
      if (s.th < want) {
        s.th = want;
        s.v = Math.max(s.v, (want - th0) / dt);
      }
    }
  }
  s.v = Math.max(-9, Math.min(9, s.v));
  if (Math.abs(s.th) > DOOR_STOP) {
    s.th = Math.sign(s.th) * DOOR_STOP;
    s.v *= -0.3;
  }
  if (Math.abs(s.th) < 0.002 && Math.abs(s.v) < 0.02) s.th = s.v = 0;
  return s.th;
}
// Who is near the doors this frame, and which way each is going (from where they were last frame).
function doorBodies(camp) {
  const out = [];
  const add = (key, x, y, r) => {
    const last = WHO_LAST.get(key);
    WHO_LAST.set(key, x);
    const dx = last === undefined ? 0 : x - last;
    out.push({ x, y, r, dir: Math.abs(dx) < 0.3 || Math.abs(dx) > 60 ? 0 : Math.sign(dx) });
  };
  if (camp?.ck?.me && !camp.ck.r) add('me', meX, meY, 12);
  (camp?.dg ?? []).forEach((d, i) => add(`dog${i}`, d[0], d[1], 14));
  return out;
}
// The leaf at angle th, a slab DOOR_T thick: hung at the doorway's back, its far edge as far across as sin th and as far forward as cos th.
// Shut, you see it edge on: its edges and top, a steel strip as tall as the doorway. Open, its face: panels, the wired window, the plate.
function drawLeaf(g, p, th) {
  const H = p.head - 6;
  const sn = Math.sin(th);
  const cs = Math.cos(th);
  const back = th >= 0 ? -1 : 1;
  // A point on the slab: u across it from the hinge (0..1), v up it (0..1), w through it (0 the face you see, 1 the one behind).
  const P = (u, v, w = 0) => [p.x + u * DOOR_W * sn + w * back * DOOR_T * cs, p.y + mix(BACK, FRONT, clamp(u * cs - w * back * (DOOR_T / DOOR_W) * sn)) - v * H];
  const quad = (u0, u1, v0, v1, w = 0) => [P(u0, v0, w), P(u1, v0, w), P(u1, v1, w), P(u0, v1, w)];
  const band = (u) => [P(u, 0, 0), P(u, 1, 0), P(u, 1, 1), P(u, 0, 1)];
  const lid = [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)];
  // The ink round it all, then the face behind, the edges and the top.
  for (const q of [quad(0, 1, 0, 1, 1), band(0), band(1), lid]) poly(g, INKD, q.map(([x, y], i) => [x + (i === 0 || i === 3 ? -1 : 1), y + (y > p.y - H / 2 ? 1.2 : -1.2)]));
  poly(g, '#3e4246', quad(0, 1, 0, 1, 1));
  poly(g, '#5e6468', band(0));
  poly(g, '#767c80', band(1));
  poly(g, '#8a9094', lid);
  // The free edge: lit down one side, shaded down the other, so it reads as a solid slab, not a line.
  poly(g, 'rgba(0,0,0,.35)', [P(1, 0, 0.6), P(1, 1, 0.6), P(1, 1, 1), P(1, 0, 1)]);
  seg(g, 'rgba(255,240,215,.55)', 1.4, [P(1, 0.98, 0.12), P(1, 0.02, 0.12)]);
  // Its kick plate and the wired window's lit slot, seen on the edge; rivets down it; the handle standing off both sides.
  poly(g, '#8a6a3a', [P(1, 0, 0.05), P(1, 0.1, 0.05), P(1, 0.1, 0.95), P(1, 0, 0.95)]);
  poly(g, '#c8a468', [P(1, 0.66, 0.3), P(1, 0.84, 0.3), P(1, 0.84, 0.7), P(1, 0.66, 0.7)]);
  for (const v of [0.2, 0.42, 0.9]) {
    const [rx, ry] = P(1, v, 0.5);
    rivet(g, rx, ry, 1.3);
  }
  poly(g, INKD, [P(1, 0.49, -0.45), P(1, 0.59, -0.45), P(1, 0.59, 1.45), P(1, 0.49, 1.45)]);
  poly(g, '#a8acae', [P(1, 0.5, -0.4), P(1, 0.58, -0.4), P(1, 0.58, 1.4), P(1, 0.5, 1.4)]);
  if (Math.abs(sn) < 0.05) {
    // Shut: its shade on the floor either side, so it stands in the doorway.
    contact(g, p.x, p.y + (BACK + FRONT) / 2, 40, 0.7);
    return;
  }
  poly(g, '#5c6266', quad(0, 1, 0, 1));
  // Face on it catches the light; turned away, it darkens.
  poly(g, `rgba(0,0,0,${(0.4 * (1 - Math.abs(sn))).toFixed(3)})`, quad(0, 1, 0, 1));
  poly(g, 'rgba(0,0,0,.18)', quad(0.14, 0.86, 0.08, 0.44));
  poly(g, 'rgba(255,240,220,.08)', quad(0.14, 0.86, 0.42, 0.44));
  // The wired window, lit from the room past it.
  poly(g, INKD, quad(0.26, 0.74, 0.64, 0.86));
  poly(g, '#c8a468', quad(0.3, 0.7, 0.67, 0.83));
  seg(g, 'rgba(60,44,20,.55)', 0.7, [P(0.3, 0.75), P(0.7, 0.75)]);
  // The push plate, the kick plate, the free edge's light.
  poly(g, '#8a8e92', quad(0.7, 0.9, 0.5, 0.58));
  poly(g, '#4a4e52', quad(0.02, 0.98, 0, 0.1));
  seg(g, 'rgba(255,240,215,.4)', 1, [P(1, 0.99), P(1, 0.01)]);
}
const insideArt = (r) =>
  baked(`room${r.k}`, [r.x0 - 20, r.y - Math.max(r.h, 140) - 40, r.x1 - r.x0 + 40, Math.max(r.h, 140) + 60], (g) => {
    if (r.k !== 'moss' && r.k !== 'cell' && r.k !== 'powder') {
      // A room off the corridor: its own back wall, a frame round its doorway ends.
      g.fillStyle = { barracks: '#353b32', ken: '#3e3024', emman: '#33301f', rods: '#2c383a', kalpe: '#3a221a', trophy: '#3a2c1e' }[r.k];
      g.fillRect(r.x0, r.y - r.h, r.x1 - r.x0, r.h);
      if (r.k === 'barracks' || r.k === 'rods' || r.k === 'trophy') bunkerWall(g, r.x0 + 8, r.y - r.h + 8, r.x1 - r.x0 - 16, r.h - 8, r.x0, r.y);
      g.fillStyle = vgrad(g, r.y - r.h, r.y, [[0, 'rgba(0,0,0,.5)'], [0.4, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.3)']]);
      g.fillRect(r.x0, r.y - r.h, r.x1 - r.x0, r.h);
      for (const x of [r.x0, r.x1 - 12]) panel(g, x, r.y - r.h, 12, r.h, '#4a4d50', 1);
      panel(g, r.x0, r.y - r.h, r.x1 - r.x0, 10, '#55585b', 1);
      // Floor to roof now (Nov 30, later), so its wall covers the corridor's pendants: hang them again over it (the light map has them).
      for (const s of SPACES) {
        if (s.lining !== 'bunker' || s.x1 < r.x0 || s.x0 > r.x1 || Math.abs(top(s) - (r.y - r.h)) > 4) continue;
        for (const l of lampsOf(s)) {
          if (l.x < r.x0 + 30 || l.x > r.x1 - 30) continue;
          rib(g, l.x, top(s));
          pendant(g, l.x, top(s) + 25, l.y);
        }
      }
    }
    if (r.k === 'powder') {
      // Dug straight into the rock, shored with timber.
      for (const x of [r.x0 + 10, r.x1 - 22]) panel(g, x, r.y - r.h, 12, r.h, '#5a4226', 2);
      panel(g, r.x0, r.y - r.h, r.x1 - r.x0, 12, '#6e5230', 2);
    }
    INSIDE[r.k]?.(g, r);
  });

// ---------- Against the back walls: the things he liked (the racks, crates, drums), set where they'd be used ----------
const BACK_PROPS = [
  [at(-900), -465, 'crates'],
  [at(-2950), -315, 'rack'],
  [at(-3200), -315, 'tall'],
  [at(-2700), -315, 'drums'],
  [at(-3460), 330, 'sacks'],
  [at(-50), 330, 'crates'],
  [at(2400), 330, 'drums'],
  [at(3480), 255, 'sacks'],
  [at(7650), -420, 'rack'],
  [at(8300), -420, 'tall'],
  [at(8650), -420, 'crates'],
  [at(9050), -420, 'drums'],
];
const propArt = (k) => baked(`prop${k}`, PROP[k][0], PROP[k][1]);

// ---------- The back pass ----------
let meX = 0;
let meY = 0;
let alarm = 0;
export function drawClockBack(g, seen, now) {
  setSharp(g);
  const l = Math.max(seen.l - 40, LEFT - 300);
  const right = Math.min(seen.l + seen.w + 40, RIGHT + 300);
  if (right <= l) return;
  evict(l, right);
  const t0 = seen.t - 40;
  const t1 = seen.t + seen.h + 40;
  for (let x = Math.floor(l / T) * T; x < right; x += T) for (let y = Math.floor(t0 / T) * T; y < t1; y += T) put(g, rockAt(x, y), x, y);
  const vis = (s) => s.x1 > l - 40 && s.x0 < right + 40 && s.y + 40 > t0 && top(s) - 40 < t1;
  for (const s of SPACES) if (vis(s)) put(g, frameArt(s));
  for (const s of SPACES) if (vis(s)) put(g, spaceArt(s));
  // The west corridor past the gate: it goes on into smoke and the fire's glow, and the picture lets it go dark (Adrian: cut by the camera).
  if (WEST.gate > l - 400 && WEST.fade < right + 400) {
    const y0 = WEST.y - 330;
    g.fillStyle = hgrad(g, WEST.fade - 420, WEST.gate, [[0, 'rgba(5,4,3,1)'], [0.6, 'rgba(40,14,6,.75)'], [1, 'rgba(60,20,8,0)']]);
    g.fillRect(WEST.fade - 420, y0, WEST.gate - WEST.fade + 420, 360);
    for (let i = 0; i < 6; i++) {
      const u = (now / (3600 + i * 400) + h2(i, 3)) % 1;
      ell(g, `rgba(50,40,36,${(0.45 * Math.sin(u * Math.PI)).toFixed(3)})`, WEST.gate - 80 - u * 200, WEST.y - 60 - u * 80, 30 + u * 40, 18 + u * 26);
    }
  }
  for (const [x, y, k] of BACK_PROPS) if (x > l - 220 && x < right + 220) put(g, propArt(k), x, y);
}

// ---------- The world pass ----------
let lastT = 0;
let lastAt = 0;
function ticks(camp, now) {
  const t = camp?.ck?.t ?? 0;
  if (t !== lastT) {
    lastT = t;
    lastAt = now;
  }
  return Math.max(0, t - 1 + clamp((now - lastAt) / STEP_MS));
}
let forkAt = null;
// Rods' boat moored in the pool, his hoist over it.
const boatArt = () =>
  baked('boat', [at(560), SUMP.y - 150, 420, 200], (g) => {
    const x = at(640);
    const y = SUMP.y + 6;
    poly(g, INKD, [[x - 6, y - 26], [x + 250, y - 26], [x + 230, y + 10], [x + 14, y + 10]]);
    poly(g, '#3a4a46', [[x - 4, y - 24], [x + 248, y - 24], [x + 228, y + 8], [x + 16, y + 8]]);
    planks(g, x + 4, y - 24, 240, 10, 3, ['#7a5a3a', '#6a4a2c'], 5);
    panel(g, x + 100, y - 70, 60, 46, '#5a4a3a', 3);
    seg(g, '#5a5048', 5, [[x + 300, y - 150], [x + 300, y + 30]]);
    seg(g, '#5a5048', 4, [[x + 300, y - 140], [x + 200, y - 140]]);
    hang(g, x + 220, y - 136, y - 90);
  });
// The water goes on under the jetties at both ends (the story's "Water under the floor."), into shade, never a straight cut.
const W_IN = 470;
const waterArt = () =>
  baked('water', [SUMP.x0 - W_IN, SUMP.y, SUMP.x1 - SUMP.x0 + W_IN * 2, 240], (g) => {
    const a = SUMP.x0 - W_IN;
    const b = SUMP.x1 + W_IN;
    g.fillStyle = vgrad(g, SUMP.y, SUMP.y + 220, [[0, '#1e3e42'], [0.4, '#132a2d'], [1, '#081214']]);
    g.fillRect(a, SUMP.y, b - a, 240);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, a, a + W_IN - 120, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(a, SUMP.y, W_IN - 120, 240);
    g.fillStyle = hgrad(g, b - W_IN + 120, b, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    g.fillRect(b - W_IN + 120, SUMP.y, W_IN - 120, 240);
    g.globalCompositeOperation = 'source-over';
    // The surface's own lit line, fading with it.
    g.fillStyle = hgrad(g, a, b, [[0, 'rgba(150,200,200,0)'], [0.2, 'rgba(150,200,200,.16)'], [0.8, 'rgba(150,200,200,.16)'], [1, 'rgba(150,200,200,0)']]);
    g.fillRect(a, SUMP.y, b - a, 1.5);
  });
function waterBack(g, l, right, now) {
  if (SUMP.x1 + W_IN < l || SUMP.x0 - W_IN > right) return;
  put(g, waterArt());
  const a = Math.max(SUMP.x0 - 200, l - 40);
  const b = Math.min(SUMP.x1 + 200, right + 40);
  for (let n = Math.floor(a / 31); n * 31 < b; n++) {
    if (h2(n, 1) < 0.35) continue;
    const x = n * 31 + h2(n, 2) * 20 + Math.sin(now / 900 + n) * 6;
    box(g, 'rgba(160,210,210,.16)', x, SUMP.y + 6 + h2(n, 3) * 34, 8 + h2(n, 4) * 14, 1.5, 1);
  }
}
const perchArt = (x, y) =>
  baked(`perch${x},${y}`, [x - 60, y - 140, 120, 160], (g) => {
    for (const dx of [-30, 30]) {
      g.strokeStyle = '#1a1714';
      g.lineWidth = 3;
      g.setLineDash([5, 3]);
      g.beginPath();
      g.moveTo(x + dx * 0.8, y - 140);
      g.lineTo(x + dx, y - 2);
      g.stroke();
      g.setLineDash([]);
    }
    contact(g, x, y + 30, 70, 0.35);
    poly(g, INKD, [[x - 40, y - 2], [x + 40, y - 2], [x + 37, y + 10], [x - 37, y + 10]]);
    planks(g, x - 38, y - 1, 76, 9, 2, ['#7a5a3a', '#6a4a2c'], 4);
    g.fillStyle = 'rgba(255,236,200,.35)';
    g.fillRect(x - 37, y - 1, 74, 1.2);
    g.fillStyle = vgrad(g, y + 4, y + 10, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x - 38, y + 4, 76, 6);
  });
// A barred gate; the bars slide down as it shuts.
const gateBars = () =>
  baked('gatebars', [-34, -190, 68, 196], (g) => {
    for (let x = -30; x <= 30; x += 10) panel(g, x - 2, -186, 4, 186, '#5e5f62', 1);
    for (const y of [-150, -90, -30]) panel(g, -32, y, 64, 6, '#6a6b6e', 1);
    for (let x = -30; x <= 30; x += 10) poly(g, '#7a7c80', [[x - 3, 0], [x + 3, 0], [x, 6]]);
  });
const gateFrame = (x, y) =>
  baked(`gateframe${x}`, [x - 50, y - 210, 100, 214], (g) => {
    for (const d of [-40, 32]) panel(g, x + d, y - 206, 8, 206, '#3a3c3e', 2);
    panel(g, x - 46, y - 210, 92, 14, '#4a4c4e', 2);
    banner(g, x - 70, y - 200, 0.8);
  });
// The silhouettes behind the west gate: dogs throwing themselves at the bars, guards behind, lit from the fire.
function westGate(g, now) {
  const x = WEST.gate;
  const y = WEST.y;
  for (let i = 0; i < 3; i++) {
    const gx = x - 50 - i * 46 + Math.sin(now / 160 + i * 2) * 8;
    const up = Math.max(0, Math.sin(now / 210 + i * 1.7)) * 14;
    const c = '#140c08';
    // A dog up on its back legs at the bars: legs, body, the head thrown up, ears, tail, lit from the fire behind.
    seg(g, c, 4, [[gx - 8, y], [gx - 6, y - 12 - up]]);
    seg(g, c, 4, [[gx + 2, y], [gx - 1, y - 12 - up]]);
    ell(g, c, gx, y - 18 - up, 15, 8, -0.4);
    ell(g, c, gx + 14, y - 30 - up, 7, 6);
    poly(g, c, [[gx + 16, y - 30 - up], [gx + 26, y - 28 - up], [gx + 16, y - 25 - up]]);
    poly(g, c, [[gx + 10, y - 34 - up], [gx + 12, y - 42 - up], [gx + 15, y - 34 - up]]);
    seg(g, c, 3, [[gx + 10, y - 22 - up], [gx + 20, y - 14 - up]]);
    seg(g, c, 3, [[gx - 14, y - 20 - up], [gx - 22, y - 30 - up]]);
    seg(g, 'rgba(255,120,50,.5)', 1.4, [[gx - 12, y - 24 - up], [gx + 8, y - 28 - up]]);
    ell(g, '#ff9a4a', gx + 17, y - 31 - up, 1.3, 1.3);
  }
  for (let i = 0; i < 2; i++) {
    const sx = x - 200 - i * 70;
    box(g, '#100a07', sx - 8, y - 40, 16, 40, 3);
    ell(g, '#100a07', sx, y - 46, 8, 8);
    seg(g, '#100a07', 3, [[sx + 6, y - 30], [sx + 26, y - 36]]);
  }
  put(g, gateBars(), x, y);
  put(g, gateFrame(x, y));
}
// What J brings down: live, from how long ago it was used.
function trick(g, id, t, now) {
  const q = TRICK[id];
  const { x, y } = q;
  const used = t !== undefined;
  const k = used ? clamp(t / 14) : 0;
  const dir = q.dir;
  const handle = (hx, hy) => {
    panel(g, hx - 3, hy - 26, 6, 26, '#4a4a4a', 1);
    ell(g, INKD, hx, hy - 28, 7, 7);
    ell(g, used ? '#6a2a20' : '#d23a2a', hx, hy - 28, 5.6, 5.6);
  };
  switch (id) {
    case 'bunk': {
      // The end bunk pulled over behind you.
      g.save();
      g.translate(x - dir * 30, y);
      g.rotate(-dir * ease(k) * 1.45);
      panel(g, -6, -110, 12, 110, '#4a4f53', 1);
      // The bunks on the side away from the fall, so they come down on top of the post, not through the floor (and joined to it).
      for (const yy of [-100, -66, -32]) panel(g, Math.min(0, dir * 72), yy, 72, 6, '#6a6a5a', 2);
      g.restore();
      if (!used) handle(x, y);
      break;
    }
    case 'table': {
      g.save();
      // It tips over the foot on the side it falls to and ends on its edge, the top standing up from the floor (it turned about its
      // middle and sank half into the floor).
      const p = -dir * 39;
      g.translate(x - dir * 40 + p, y);
      g.rotate(-dir * ease(k) * Math.PI / 2);
      g.translate(-p, 0);
      contact(g, 0, 0, 80, 0.5 * (1 - k));
      panel(g, -40, -30, 80, 8, '#8a6640', 2);
      for (const dx of [-33, 27]) panel(g, dx, -22, 6, 22, '#3a2814', 1);
      g.restore();
      if (!used) handle(x + dir * 10, y);
      break;
    }
    case 'net': {
      const drop = ease(clamp(t / 10 || 0));
      g.save();
      g.globalAlpha = used && t > 40 ? clamp(1 - (t - 40) / 60) : 1;
      const ny = mix(y - 150, y - 6, drop);
      g.strokeStyle = '#c9a466';
      g.lineWidth = 1.2;
      for (let i = -6; i <= 6; i++) {
        g.beginPath();
        g.moveTo(x - dir * 90 + i * 14, ny - 24);
        g.lineTo(x - dir * 90 + i * 14 + 20, ny);
        g.stroke();
      }
      seg(g, '#e2c88a', 2.4, [[x - dir * 90 - 90, ny - 24], [x - dir * 90 + 100, ny - 24]]);
      g.restore();
      if (!used) handle(x, y);
      break;
    }
    case 'drums': {
      // The drums on their stand, let into the lane.
      const u = used ? ease(clamp(t / 12)) : 0;
      panel(g, FORK.stop - 34, y - 58, 68, 6, '#6a635a', 2);
      for (const s of [-30, 24]) panel(g, FORK.stop + s, y - 54, 5, 54, '#57514a', 1);
      // Each drum turns about its middle, so lying in the lane it rests on the floor.
      [[-18, 0], [10, 0], [-4, -24]].forEach(([dx, dy], i) => {
        g.save();
        g.translate(mix(FORK.stop + dx, FORK.stop - 30 + i * 30, u), mix(y - 78 + dy, y - 14, u));
        g.rotate(u * (Math.PI / 2) * (i % 2 ? 1 : -1));
        drum(g, 0, 20, 28, 40, '#5a6a56', 7 + i);
        g.restore();
      });
      if (!used) handle(x, y);
      break;
    }
    case 'logs': {
      for (let i = 0; i < 6; i++) {
        const u = used ? clamp((t - i * 2) / 30) : 0;
        const lx = x - 30 + (i % 3) * 22 - u * 260 * (dir > 0 ? 1 : -1) * -1;
        const ly = y - 10 - Math.floor(i / 3) * 18 + (u > 0 ? Math.min(Math.floor(i / 3) * 18, u * 60) : 0);
        ell(g, INKD, lx, ly, 11.5, 9.5);
        ell(g, '#5a3c20', lx, ly, 10, 8);
        ell(g, '#b8915a', lx, ly, 5, 4);
      }
      if (!used) handle(x + 40, y);
      break;
    }
    case 'stew': {
      // The stove, the big pot on it: over it goes and the stew runs out behind you.
      panel(g, x - 26, y - 40, 52, 40, '#3a3632', 2);
      ell(g, '#ff9a4a', x, y - 12, 12, 4);
      const tip = used ? ease(clamp(t / 8)) : 0;
      g.save();
      g.translate(x - dir * 10, y - 40);
      g.rotate(-dir * tip * 1.6);
      panel(g, -18, -30, 36, 30, '#4a4a4a', 4);
      ell(g, '#8a5a2a', 0, -30, 16, 4);
      g.restore();
      if (used && t > 5) {
        const run = clamp((t - 5) / 30);
        g.fillStyle = `rgba(150,96,44,${(0.85 * (1 - clamp((t - 60) / 80))).toFixed(3)})`;
        g.beginPath();
        g.ellipse(x - dir * (40 + run * 80), y - 1, 30 + run * 90, 4, 0, 0, TAU);
        g.fill();
      }
      if (!used) handle(x + dir * 40, y);
      break;
    }
    case 'boulder': {
      // Rolls on through the crate wall, off the end of the jetty and into the pool.
      const roll = used ? Math.max(0, t - 6) * 13 : 0;
      const bx = x + 60 + roll;
      const edge = SUMP.x0;
      const sink = Math.max(0, bx - edge);
      if (sink > 420) break;
      g.save();
      g.globalAlpha = 1 - clamp((sink - 200) / 220);
      g.translate(bx, y - 40 + Math.min(150, sink * 0.9));
      g.rotate(roll / 40);
      ell(g, INKD, 0, 0, 42, 42);
      ell(g, '#5c6450', 0, 0, 40, 40);
      ell(g, 'rgba(255,240,210,.12)', -12, -16, 16, 9);
      moss(g, -30, -36, 60, 7, 0.6);
      g.restore();
      if (!used) poly(g, '#6a4a26', [[x + 96, y], [x + 122, y], [x + 102, y - 16]]);
      if (!used) handle(x, y);
      break;
    }
    case 'flood': {
      // The sluice gate on its deck, the wheel to open it.
      panel(g, x + 40, y - 120, 16, 120, '#4a4e52', 2);
      const open = used ? ease(clamp(t / 10)) : 0;
      panel(g, x + 56, y - 110 - open * 60, 70, 100, '#5a5e62', 2);
      g.strokeStyle = '#c9a24a';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y - 40, 14, 0, TAU);
      g.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + open * 6;
        seg(g, '#c9a24a', 2, [[x, y - 40], [x + Math.cos(a) * 14, y - 40 + Math.sin(a) * 14]]);
      }
      break;
    }
    case 'tank': {
      if (!used) handle(x + 40, y);
      else if (t < 60) {
        for (let i = 0; i < 10; i++) {
          const u = clamp(t / 30);
          box(g, 'rgba(190,230,230,.6)', x - dir * (20 + u * 120 * h2(i, 1)), y - 40 + u * 38, 6, 3, 1);
        }
      }
      break;
    }
    case 'crate': {
      // A crate on the winch line over the walk: cut loose, it comes down behind you.
      const fall = used ? clamp((t - 6) / 10) : 0;
      const cy = mix(y - 160, y, fall * fall);
      if (!used || t < 10) seg(g, '#1a1a18', 2, [[x - dir * 90, y - 260], [x - dir * 90, cy - 40]]);
      crate(g, x - dir * 90 - 22, cy - 40, 44, 40, 9, '#7a5530');
      if (!used) handle(x, y);
      break;
    }
    case 'keg': {
      if (!used) {
        keg(g, x, y, 30, 36);
        handle(x + 30, y);
      } else if (t < 22) keg(g, x - dir * t * 7, y - Math.sin((t / 22) * Math.PI) * 50, 30, 36, t * 0.4);
      break;
    }
    case 'blast': {
      if (!used) {
        keg(g, x, y, 30, 36);
        handle(x - 30, y);
      } else if (t < 40) keg(g, x + Math.min(t, 30) * 2.2, y, 30, 36, t * 0.3);
      break;
    }
  }
}
// The shut doors (and the opened ones' wreck).
function door(g, d, camp) {
  const tr = new Map(camp?.ck?.tr ?? []);
  const t = d.by ? tr.get(d.by) : undefined;
  if (d.id === 'west') return;
  if (d.id === 'shutter') {
    const up = camp?.ck?.fk?.[1] || camp?.ck?.fd ? 1 : 0;
    const rise = up ? clamp(((camp?.ck?.fk?.[1] ?? 30) - 6) / 20) : 0;
    g.save();
    g.beginPath();
    g.rect(d.x - 30, d.y - 160, 60, 160);
    g.clip();
    const y0 = d.y - 150 - rise * 150;
    panel(g, d.x - 22, y0, 44, 150, '#6a5a40', 2);
    for (let y = y0 + 12; y < y0 + 150; y += 14) seg(g, 'rgba(0,0,0,.35)', 1.4, [[d.x - 20, y], [d.x + 20, y]]);
    for (let i = 0; i < 5; i++) poly(g, i % 2 ? '#e0b030' : '#1a1a18', [[d.x - 22 + i * 9, y0 + 150], [d.x - 13 + i * 9, y0 + 150], [d.x - 18 + i * 9, y0 + 140], [d.x - 27 + i * 9, y0 + 140]]);
    g.restore();
    panel(g, d.x - 30, d.y - 166, 60, 10, '#3a3c3e', 2);
    return;
  }
  if (d.id === 'mosswall') {
    const gone = t !== undefined && t > 30;
    if (!gone) {
      crate(g, d.x - 28, d.y - 44, 52, 44, 3, '#6c4a28');
      crate(g, d.x - 24, d.y - 84, 46, 40, 5, '#7a5530');
      crate(g, d.x - 20, d.y - 118, 40, 34, 8, '#865f36');
    } else for (let i = 0; i < 6; i++) panel(g, d.x - 40 + h2(i, 4) * 90, d.y - 8 - h2(i, 5) * 10, 18 + h2(i, 6) * 16, 6, '#6c4a28', 1);
    return;
  }
  if (d.id === 'iron' || d.id === 'parker') {
    const blown = d.id === 'iron' && t !== undefined && t >= 40;
    if (blown) {
      panel(g, d.x + 30, d.y - 14, 60, 14, '#3e4044', 2);
      return;
    }
    panel(g, d.x - 16, d.y - 150, 32, 150, '#3e4044', 3);
    for (const y of [d.y - 120, d.y - 70, d.y - 24]) for (const x of [d.x - 10, d.x + 10]) rivet(g, x, y, 2.4);
    panel(g, d.x - 22, d.y - 156, 44, 8, '#2e3034', 2);
    if (d.id === 'parker') box(g, '#c9a24a', d.x + 6, d.y - 80, 6, 14, 2);
  }
}
// A dog hole: its grille, swung open once a dog is out.
function vent(g, v, st) {
  const open = st === -2;
  const y = v.k === 'roof' ? v.y - ROOF_DROP - 26 : v.y - 30;
  const shake = st >= 0 ? Math.sin(st * 2) * 2 : 0;
  ell(g, INKD, v.x, y, 17, 13);
  ell(g, '#090706', v.x, y, 15, 11);
  if (!open) for (let k = -1; k <= 1; k++) panel(g, v.x - 14 + shake, y - 1 + k * 6, 28, 3, '#4a4e52', 1);
  else panel(g, v.x + 12, y - 12, 4, 24, '#4a4e52', 1);
}
// Kalpe's lashed handcart (Area 1's flatcar of two): its back (part 0) and its front (part 1), you between them. (x, y) its floor.
export function drawCart(g, x, y, part, now) {
  const e = baked(`cart${part}`, [-40, -80, 80, 96], (q) => {
    if (part === 0) {
      panel(q, -27, -26, 54, 22, '#3a2a1a', 3);
      for (const d of [-16, 16]) {
        panel(q, d - 1.5, -74, 3, 50, '#3a2a1e', 1);
        box(q, '#2a2016', d - 4, -80, 8, 4, 1);
        box(q, '#e8c27a', d - 3, -76, 6, 7, 2);
      }
    } else {
      planks(q, -32, -14, 64, 15, 3, ['#7a5230', '#6c4a28'], 7.5);
      panel(q, -34, -18, 68, 6, '#a84a2a', 2);
      seg(q, '#c9a466', 1.6, [[-30, -10], [30, -4]]);
      seg(q, '#c9a466', 1.6, [[-30, -4], [30, -10]]);
      for (const d of [-20, 20]) {
        ell(q, INKD, d, 6, 8.4, 8.4);
        ell(q, '#57514a', d, 6, 7, 7);
        ell(q, '#c39c46', d, 6, 2.4, 2.4);
      }
    }
  }, Math.max(1, Q));
  put(g, e, x, y - 6);
}
function cartY(x) {
  const p = CART.path;
  if (x <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return mix(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
  return p[p.length - 1][1];
}
const railsArt = () => {
  const p = CART.path;
  const a = p[0][0] - 30;
  const b = p[p.length - 1][0] + 40;
  const y0 = Math.min(...p.map((q) => q[1])) - 40;
  return baked('rails', [a, y0, b - a, CART.base - y0 + 60], (g) => {
    // The tunnel's floor far below, where the dogs come from.
    g.fillStyle = '#16120e';
    g.fillRect(a, CART.base, b - a, 50);
    seg(g, 'rgba(255,226,186,.15)', 2, [[a, CART.base + 1], [b, CART.base + 1]]);
    for (let x = a + 40; x < b; x += 150) {
      const y = cartY(x);
      panel(g, x - 6, y + 6, 12, CART.base - y - 6, '#3a3c3e', 2);
      for (const s of [-1, 1]) seg(g, '#3a3c3e', 4, [[x, y + 60], [x + s * 34, y + 12]]);
    }
    for (const [dy, w, c] of [[3, 10, INKD], [2.4, 6, '#6a635a'], [0.8, 1.6, '#d8ccb0']]) seg(g, c, w, p.map(([x, y]) => [x, y + dy]));
    for (let x = p[0][0]; x < p[p.length - 1][0]; x += 20) panel(g, x - 4, cartY(x) + 6, 9, 6, '#4a3018', 1);
    const end = p[p.length - 1];
    panel(g, end[0] + 4, end[1] - 22, 14, 26, '#c08a22', 3);
  }, Math.min(1, Q));
};
const lowPipe = (x) =>
  baked(`lowpipe${x}`, [x - 50, cartY(x) - 200, 100, 200], (g) => {
    const y = cartY(x) - 42;
    for (const d of [-26, 26]) hang(g, x + d, y - 150, y - 8);
    ell(g, INKD, x, y, 19, 19);
    ell(g, '#7a6a56', x, y, 17, 17);
    ell(g, 'rgba(255,230,190,.3)', x - 5, y - 6, 7, 6);
    ell(g, INKD, x, y, 7, 7);
    panel(g, x - 24, y - 9, 48, 5, '#c08a22', 1);
  });
const zipArt = () =>
  baked('zip', [ZIP.from[0] - 40, ZIP.from[1] - 260, ZIP.to[0] - ZIP.from[0] + 100, 300], (g) => {
    // The crane on its deck, its jib over the water.
    panel(g, ZIP.from[0] - 12, ZIP.from[1] - 240, 14, 240, '#c08a22', 2);
    panel(g, ZIP.from[0] - 20, ZIP.from[1] - 250, ZIP.to[0] - ZIP.from[0] + 50, 12, '#c08a22', 2);
    for (let x = ZIP.from[0]; x < ZIP.to[0]; x += 30) seg(g, '#8a6216', 2, [[x, ZIP.from[1] - 238], [x + 15, ZIP.from[1] - 250]]);
  });
function cleaver(g, x, y, t) {
  g.save();
  g.translate(x, y);
  g.rotate(t * 0.7);
  box(g, INKD, -9, -5, 18, 10, 2);
  box(g, '#c8ccd0', -8, -4, 13, 8, 1);
  box(g, '#4a3420', 5, -2, 7, 4, 1);
  g.restore();
}

export function drawClockWorld(g, road, camp, l, right, now) {
  setSharp(g);
  if (right < LEFT - 300 || l > RIGHT + 300) return;
  const ck = camp?.ck;
  const seen = (a, b) => b > l - 80 && a < right + 80;
  if (ck?.me) [meX, meY] = ck.me;
  alarm = ck?.al ?? 0;
  const tr = new Map(ck?.tr ?? []);
  waterBack(g, l, right, now);
  if (seen(at(560), at(980))) put(g, boatArt(), 0, Math.sin(now / 900) * 1.5);
  for (const r of ROOMS) if (seen(r.x0, r.x1)) put(g, insideArt(r));
  for (const p of PARTS) if (seen(p.x - 80, p.x + 80)) put(g, partArt(p));
  if (seen(CART.path[0][0], CART.path[CART.path.length - 1][0])) put(g, railsArt());
  const vx = (l + right) / 2;
  for (const f of FLOORS) if (seen(f.x, f.x + f.w)) {
    put(g, floorArt(f));
    floorEnd(g, f, vx);
  }
  for (const j of JOINS) if (seen(j.x - 10, j.x + 10)) sill(g, j);
  // The Kennel Block's chairs, table, tray, bucket and the kennel under the cage, on the floor (kennel.js).
  if (seen(PROPS_BOX[0], PROPS_BOX[0] + PROPS_BOX[2])) put(g, baked('kprops', PROPS_BOX, kennelProps));
  const near = doorBodies(camp);
  for (const p of PARTS) {
    if (p.gate || !seen(p.x - 60, p.x + 60)) continue;
    threshold(g, p);
    if (p.open) drawLeaf(g, p, swingDoor(p, near, now));
  }
  for (const l of WALK_LAMPS) {
    if (!seen(l.x - 20, l.x + 20)) continue;
    panel(g, l.x - 2, l.y, 4, l.f.y - l.y, '#4a3a26', 1);
    panel(g, l.x - 2, l.y - 2, 18, 3, '#4a3a26', 1);
    hang(g, l.x + 13, l.y, l.y + 8);
    box(g, INKD, l.x + 7, l.y + 8, 12, 14, 3);
    box(g, '#ffd98a', l.x + 9, l.y + 10, 8, 10, 2);
  }
  if (seen(WEST.gate - 300, WEST.gate + 60)) westGate(g, now);
  // The floating drums.
  const t = ticks(camp, now);
  for (const b of BARRELS) {
    if (!seen(b.x, b.x + b.w)) continue;
    const y = barrelY(b, t);
    for (const d of [14, 40]) drum(g, b.x + d, y + 62, 26, 60, '#8a3e2a', 4);
    panel(g, b.x - 2, y - 3, b.w + 4, 8, '#b98a56', 2);
  }
  for (const q of TRICKS) if (seen(q.x - 640, q.x + 640)) trick(g, q.id, tr.get(q.id), now);
  for (const d of DOORS) if (seen(d.x - 60, d.x + 60)) door(g, d, camp);
  VENTS.forEach((v, i) => {
    if (seen(v.x - 40, v.x + 40) && v.k !== 'rat') vent(g, v, ck?.v?.[i] ?? -1);
  });
  for (const h of HURDLES) {
    if (!seen(h.x - 40, h.x + 40)) continue;
    contact(g, h.x, h.y, 60);
    sackPile(g, h.x - 18, h.y, 5, 5);
  }
  if (seen(ZIP.from[0] - 60, ZIP.to[0] + 60)) {
    put(g, zipArt());
    const r = ck?.r;
    if (r?.[0] !== 'zip') {
      seg(g, '#1a1a18', 2, [[ZIP.from[0] + 4, ZIP.from[1] - 238], [ZIP.from[0] + 4, ZIP.from[1] - 40]]);
      seg(g, GOLD, 3, [[ZIP.from[0] + 4, ZIP.from[1] - 40], [ZIP.from[0] + 4, ZIP.from[1] - 30], [ZIP.from[0] + 12, ZIP.from[1] - 26]]);
    }
  }
  for (const x of CART.pipes) if (seen(x - 60, x + 60)) put(g, lowPipe(x));
  if (ck?.r?.[0] !== 'cart' && seen(CART.grab.x - 60, CART.grab.x + 60)) {
    drawCart(g, CART.grab.x + 10, CART.grab.y, 0, 0);
    drawCart(g, CART.grab.x + 10, CART.grab.y, 1, 0);
  }
  for (const [x, y, f] of ck?.rt ?? []) {
    if (!seen(x - 20, x + 20)) continue;
    const hop = Math.abs(Math.sin(now / 40)) * 2;
    ell(g, '#2c2521', x, y - 4 - hop, 8, 4);
    ell(g, '#2c2521', x + f * 8, y - 5 - hop, 4, 3);
    seg(g, '#b87d70', 1, [[x - f * 7, y - 3 - hop], [x - f * 18, y - 2]]);
  }
  // The forklift: coming up behind you, or over on its side.
  const fk = ck?.fk;
  if (fk) {
    forkAt ??= { x: fk[0] };
    forkAt.x = Math.abs(fk[0] - forkAt.x) > 60 ? fk[0] : forkAt.x + (fk[0] - forkAt.x) * 0.3;
    const x = forkAt.x;
    const wreck = fk[1];
    if (seen(x - 90, x + 90)) {
      const k = clamp(wreck / 9);
      contact(g, x, FORK.y - 3, 120);
      g.save();
      g.translate(x + k * 26 * FORK.dir, FORK.y - 4 - Math.sin(k * Math.PI) * 26);
      g.rotate(ease(k) * 1.32 * FORK.dir);
      forklift(g, 0, 0, FORK.dir, 4, wreck ? 0 : x / 14, (q) => stampSoldier(q, 'aim', 0, -6, -24, 1, 0.85, 1));
      // The crown crate it carries.
      if (!wreck) crate(g, FORK.dir * 64 - 22, -64, 44, 40, 4, '#6e4c28');
      g.restore();
      if (wreck) {
        for (let i = 0; i < 6; i++) {
          const u = (now / 1100 + i / 6) % 1;
          ell(g, `rgba(70,62,56,${(0.5 * (1 - u)).toFixed(3)})`, x + Math.sin(i * 3 + now / 400) * 14, FORK.y - 40 - u * 90, 8 + u * 20, 7 + u * 17);
        }
        // The crate burst: the hotel's wine across the bay.
        for (let i = 0; i < 9; i++) {
          const bx = x + FORK.dir * (60 + i * 18 + Math.min(wreck, 30) * h2(i, 2) * 3);
          ell(g, '#2a3a24', bx, FORK.y - 4, 7, 3);
          ell(g, '#6a1a20', bx + 2, FORK.y - 4, 3, 2);
        }
        g.fillStyle = 'rgba(110,20,30,.5)';
        g.beginPath();
        g.ellipse(x + FORK.dir * 90, FORK.y - 1, 40 + Math.min(wreck, 40) * 2, 3, 0, 0, TAU);
        g.fill();
      }
    }
  } else forkAt = null;
  // The soldiers: their cover and doorways, then them.
  for (const q of SOLDIERS) {
    if (!seen(q.x - 60, q.x + 60)) continue;
    if (q.mode === 'door') {
      panel(g, q.x - 26, q.y - 80, 52, 80, '#3a3c3e', 2);
      box(g, '#0a0806', q.x - 20, q.y - 74, 40, 74, 2);
    }
  }
  // A dropper with no floor to wait on gets a timber perch slung from the roof on two chains (never a man standing on air).
  for (const q of SOLDIERS) if (q.mode === 'drop' && seen(q.x - 80, q.x + 80) && !FLOORS.some((f) => q.x >= f.x && q.x <= f.x + f.w && Math.abs(f.y - (q.y - q.drop)) < 4)) put(g, perchArt(q.x, q.y - q.drop));
  const live = new Map((ck?.so ?? []).map((s) => [s[0], s]));
  SOLDIERS.forEach((q, i) => {
    if (!seen(q.x - q.trig - 200, q.x + q.trig + 200)) return;
    const s = live.get(i);
    const wait = !s;
    // Waiting: the hidden ones down behind their cover, the droppers up on their ledge, the cook at his hatch.
    if (wait && camp?.ph === 'road') {
      if (q.mode === 'hide') stampSoldier(g, 'crouch', 0, q.x, q.y + 18, Math.sign(meX - q.x) || -1, 1, i % 6);
      if (q.mode === 'drop') stampSoldier(g, 'aim', 0, q.x, q.y - q.drop, Math.sign(meX - q.x) || -1, 1, i % 6);
      if (q.mode === 'throw') stampSoldier(g, 'cook', 1, q.x, q.y, Math.sign(meX - q.x) || -1, 1, i % 6);
      if (q.mode === 'run' && Math.abs(meX - q.x) < q.trig + 500) for (let k = 0; k < q.count; k++) stampSoldier(g, 'aim', 0, q.x + k * 26 * (meX > q.x ? -1 : 1), q.y, Math.sign(meX - q.x) || -1, 1, (i + k) % 6);
    }
    if (s) {
      const [, steps, f, men] = s;
      for (const [m, [x, y, upMan, gnd, mf = f, shot = 99]] of men.entries()) {
        const v = (i + m) % 6;
        if (!upMan) {
          if (q.mode === 'hide') stampSoldier(g, 'crouch', 0, x, q.y + 18, f, 1, v);
          continue;
        }
        if (q.mode === 'throw') stampSoldier(g, 'cook', Math.floor(steps / 8) % 2, x, y, mf, 1, v);
        else if (q.mode === 'hide' && steps < 14) stampSoldier(g, 'crouch', 0, x, y + mix(18, 0, clamp(steps / 14)), mf, 1, v);
        else if (!gnd) {
          contact(g, x, floorUnder(x, y), 30, 0.3);
          stampSoldier(g, 'run', 3, x, y, mf, 1, v);
        } else {
          contact(g, x, y - 1, 30, 0.8);
          stampSoldier(g, 'fire', +(shot < 3), x, y, mf, 1, v);
          // The muzzle flash, the step the round leaves.
          if (shot < 2) {
            g.fillStyle = 'rgba(255,241,184,.9)';
            g.beginPath();
            g.ellipse(x + mf * 34, y - 26, 9, 4, 0, 0, TAU);
            g.fill();
            g.fillStyle = '#ffb24a';
            g.fillRect(x + mf * 30 - 2, y - 27, 4, 2);
          }
        }
      }
    }
    if (q.mode === 'hide') {
      contact(g, q.x, q.y, 56);
      if (q.cover === 'barrel') {
        drum(g, q.x - 14, q.y, 30, 40, '#5a6a5a', 3);
        drum(g, q.x + 16, q.y, 30, 40, '#4a5a68', 4);
      } else sackPile(g, q.x - 20, q.y, 5, 9);
    }
  });
  for (const [x, y, c] of ck?.cl ?? []) if (seen(x - 20, x + 20)) cleaver(g, x, y, c);
  // The gate, coming down from the moment you near it.
  if (seen(GATE.x - 120, GATE.x + 90)) {
    const shut = Math.max(camp?.ph === 'gate' ? clamp((camp.pt ?? 0) / 4) : camp?.gt ? 1 : 0, Math.sqrt(ck?.gc ?? 0));
    g.save();
    g.beginPath();
    g.rect(GATE.x - 34, GATE.y - 196, 68, 202);
    g.clip();
    put(g, gateBars(), GATE.x, GATE.y - (1 - shut * shut) * 186);
    g.restore();
    put(g, gateFrame(GATE.x, GATE.y));
  }
  // A shadow under you and every dog, so nothing floats.
  // Only in the workshop (Dec 1): station.js shades everyone past its door.
  const ws = (x) => x >= LEFT && x <= RIGHT;
  if (ck?.me && !ck.r && ws(meX)) contact(g, meX, floorUnder(meX, meY), 26, 0.9);
  for (const d of camp?.dg ?? []) if (!d[5] && !d[10] && ws(d[0]) && seen(d[0] - 30, d[0] + 30)) contact(g, d[0], d[1] - 1, 34, 0.7);
}
function floorUnder(x, y) {
  let best = null;
  for (const f of FLOORS) {
    if (x < f.x - 6 || x > f.x + f.w + 6) continue;
    const fy = f.ramp ? f.y + ((x - f.x) / f.w) * f.ramp : f.y;
    if (fy >= y - 2 && (best === null || fy < best)) best = fy;
  }
  return best ?? y;
}

// ---------- The light: the War Room's way. A dim ambient over the rock, each dug space filled, every lamp added; multiplied over
// the world and everyone in it, then the beams and bulbs added on top. Baked in chunks. ----------
const CHUNK = 1024;
// Tall enough for the top corridor's rock too (it stood above the map, unlit).
const LT = -1500;
const LH = 2180;
const LQ = 0.25;
// Each chunk baked a little wider than it is drawn, so the scaled-up edges of two chunks match (no seam every CHUNK px).
const LPAD = 32;
const WARM = '255,186,116';
function lights() {
  const L = [];
  for (const s of SPACES) for (const l of lampsOf(s)) L.push({ x: l.x, y: l.y, fy: l.fy, r: s.lining === 'bunker' ? 180 : 260, ry: s.lining === 'bunker' ? Math.min(180, s.h + 20) : 240, rgb: WARM, a: s.lining === 'cave' ? 0.8 : 1, beam: l.beam, pend: l.pend });
  for (const r of ROOMS) {
    if (r.k === 'moss') {
      L.push({ x: r.x0 + 360, y: r.y - 30, r: 280, ry: 190, rgb: '255,150,70', a: 1 });
      continue;
    }
    if (r.k === 'cell') {
      // Dec 8: the Kennel Block's own lamps (kennel.js): the chair's warm one, cold ones by the stair and the men, a little on the cage.
      L.push(...kennelLights());
      continue;
    }
    L.push({ x: (r.x0 + r.x1) / 2, y: r.y - r.h * 0.65, r: Math.max(170, (r.x1 - r.x0) * 0.6), ry: Math.max(110, r.h * 0.95), rgb: r.k === 'kalpe' ? '255,170,110' : r.k === 'rods' ? '170,210,205' : '255,206,150', a: 0.95 });
  }
  L.push({ x: MESS.hatch, y: MESS.y - 100, r: 220, ry: 140, rgb: '255,190,110', a: 0.95 });
  for (const l of WALK_LAMPS) L.push({ x: l.x, y: l.y, r: 210, ry: 150, rgb: WARM, a: 0.95, beam: 0 });
  L.push({ x: WEST.gate - 140, y: WEST.y - 80, r: 260, ry: 170, rgb: '255,90,40', a: 1 });
  L.push({ x: TROPHY.x, y: TROPHY.y - 150, r: 240, ry: 160, rgb: '255,214,150', a: 0.8 });
  // The ambient: the War Room's cool navy in the bunker (84,82,104 there), the caves as before.
  for (const s of SPACES) if (s.lining !== 'bunker') L.push({ fill: true, x: s.x0, y: top(s), w: s.x1 - s.x0, h: s.h + 30, rgb: s.lining === 'fitted' ? '74,63,58' : '50,41,40' });
  for (const s of SPACES) if (s.lining === 'bunker') L.push({ fill: true, x: s.x0, y: top(s), w: s.x1 - s.x0, h: s.h + 30, rgb: '22,22,32' });
  L.push({ fill: true, x: SUMP.x0 - 300, y: SUMP.y, w: SUMP.x1 - SUMP.x0 + 600, h: 200, rgb: '0,10,12' });
  return L;
}
let LIGHTS = null;
const lightArt = (n, add) =>
  baked(`light${n}${add ? 'a' : 'm'}`, [n * CHUNK - LPAD, LT, CHUNK + LPAD * 2, LH], (g) => {
    LIGHTS ??= lights();
    const x0 = n * CHUNK - 400;
    const x1 = (n + 1) * CHUNK + 400;
    if (!add) {
      g.fillStyle = 'rgb(62,60,72)';
      g.fillRect(n * CHUNK - LPAD, LT, CHUNK + LPAD * 2, LH);
    } else {
      g.fillStyle = '#000';
      g.fillRect(n * CHUNK - LPAD, LT, CHUNK + LPAD * 2, LH);
    }
    g.globalCompositeOperation = 'lighter';
    for (const l of LIGHTS) {
      if (l.fill) {
        if (add || l.x > x1 || l.x + l.w < x0) continue;
        // Feathered: rings of the fill, so the light never stops on the box's edge.
        g.fillStyle = `rgb(${l.rgb})`;
        g.globalAlpha = 1 / 6;
        for (let k = -3; k < 3; k++) g.fillRect(l.x + k * 9, l.y + k * 9, l.w - k * 18, l.h - k * 18);
        g.globalAlpha = 1;
        continue;
      }
      if (l.x + l.r < x0 || l.x - l.r > x1) continue;
      if (!add && l.pend) {
        // The War Room's lamp: a warm cone from the shade to where it lands, the air round it, a pool where it lands.
        const d = l.fy - l.y;
        cone(g, '255,190,120', l.x, l.y - 4, 15, l.fy + 12, Math.min(140, d * 0.72), 0.85 * l.a);
        glow(g, '255,180,110', l.x, l.y + d * 0.4, 190, 0.3 * l.a, Math.max(90, d * 0.7));
        glow(g, '255,206,150', l.x, l.fy - 4, Math.min(150, d * 0.8), 0.6 * l.a, 26);
      } else if (!add) {
        glow(g, l.rgb, l.x, l.y + l.ry * 0.25, l.r, l.a, l.ry);
        glow(g, l.rgb, l.x, l.y + 30, l.r * 0.45, l.a * 0.6, l.ry * 0.4);
      } else if (l.pend) {
        // The bulb under its shade: warm, small (never a white star); the beam itself is live (drawClockOver).
        glow(g, '255,200,140', l.x, l.y + 2, 30, 0.55 * l.a, 16);
        glow(g, '255,228,180', l.x, l.y + 1, 9, 0.7 * l.a, 4, true);
      } else {
        if (l.beam > 20) {
          // Nested cones, each wider and fainter, so the beam's sides fade (one hard cone reads as a searchlight); each lamp its own spread.
          g.fillStyle = vgrad(g, l.y, l.y + l.beam, [[0, 'rgba(255,214,160,.9)'], [0.6, 'rgba(255,205,150,.35)'], [1, 'rgba(255,200,140,0)']]);
          const spread = 0.85 + h2(Math.round(l.x), 4) * 0.3;
          for (let k = 1; k <= 6; k++) {
            g.globalAlpha = 0.032 * l.a;
            const hw = l.beam * (0.12 + k * 0.065) * spread;
            g.beginPath();
            g.moveTo(l.x - 3 - k * 1.5, l.y);
            g.lineTo(l.x + 3 + k * 1.5, l.y);
            g.lineTo(l.x + hw, l.y + l.beam);
            g.lineTo(l.x - hw, l.y + l.beam);
            g.closePath();
            g.fill();
          }
          g.globalAlpha = 1;
        }
        glow(g, l.rgb, l.x, l.y, 26, 0.8 * l.a, 22);
        glow(g, '255,244,220', l.x, l.y, 8, l.a, 7, true);
      }
    }
  }, LQ);

let VIG = null;
function vignette() {
  if (VIG) return VIG;
  VIG = canvas(240, 135);
  const g = VIG.getContext('2d');
  const f = g.createRadialGradient(120, 64, 40, 120, 64, 156);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.7, 'rgba(0,0,0,.18)');
  f.addColorStop(1, 'rgba(0,0,0,.62)');
  g.fillStyle = f;
  g.fillRect(0, 0, 240, 135);
  return VIG;
}
// Things close to the eye, passing in front, black: chains from the roof.
const chainArt = () =>
  baked('nearchain', [-14, -260, 28, 270], (g) => {
    for (let y = -256; y < -20; y += 15) {
      g.strokeStyle = '#070505';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(0, y, (y / 15) & 1 ? 4.4 : 1, 8, 0, 0, TAU);
      g.stroke();
    }
    seg(g, '#070505', 7, [[0, -24], [0, -8], [9, -2], [12, -12]]);
  }, 1);
const jKey = (g, x, y, now) => {
  const push = (Math.floor(now / 220) % 2) * 3;
  box(g, INK, x - 14, y - 14 + push, 28, 26, 7);
  box(g, CREAM, x - 12, y - 12 + push, 24, 22, 5);
  g.fillStyle = INK;
  g.font = '800 15px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('J', x, y - 1 + push);
  g.textAlign = 'start';
  g.textBaseline = 'alphabetic';
};
// The fitted cave's lamps go out a row at a time under you as you climb.
const ROWS = [];
const inRoom = (x, y) => ROOMS.findIndex((r) => r.k !== 'moss' && r.k !== 'cell' && x > r.x0 + 20 && x < r.x1 - 20 && Math.abs(y - r.y) < 40);
let IN = 0;

export function drawClockOver(g, view, camp, now) {
  const l = view.l;
  const right = view.l + view.w;
  if (right < LEFT - 300 || l > RIGHT + 300) return;
  const ck = camp?.ck;
  if (ck?.me) [meX, meY] = ck.me;
  // The pool's near water over the drums' bellies and the boat's waterline, and the flood.
  // It goes on under the jetties at both ends (waterArt), thinning out in fine steps so it never stops on a cut.
  if (right > SUMP.x0 - 300 && l < SUMP.x1 + 300) {
    const wave = (xa, xb, al) => {
      const a = Math.max(xa, l - 20);
      const b = Math.min(xb, right + 20);
      if (b <= a) return;
      g.fillStyle = `rgba(24,62,58,${al.toFixed(3)})`;
      g.beginPath();
      g.moveTo(a, SUMP.y + 240);
      for (let x = a; x <= b + 15; x += 16) g.lineTo(Math.min(x, b), SUMP.y + 2 + Math.sin(x / 47 + now / 420) * 2.6 + Math.sin(x / 19 - now / 270) * 1.4);
      g.lineTo(b, SUMP.y + 240);
      g.fill();
    };
    wave(SUMP.x0, SUMP.x1, 0.6);
    for (let k = 0; k < 14; k++) {
      const al = 0.6 * (1 - (k + 1) / 15);
      wave(SUMP.x0 - (k + 1) * 20, SUMP.x0 - k * 20, al);
      wave(SUMP.x1 + k * 20, SUMP.x1 + (k + 1) * 20, al);
    }
  }
  if (ck?.fl !== null && ck?.fl !== undefined) {
    const a = Math.max(ck.fl, l - 80);
    const end = Math.min(TRICK.flood.x + 100, right + 40);
    if (a < end) {
      g.beginPath();
      g.moveTo(a - 26, SUMP.y + 26);
      g.quadraticCurveTo(a - 6, SUMP.y - 6, a + 14, SUMP.y - 76);
      for (let x = a + 30; x < end + 30; x += 26) g.lineTo(x, SUMP.y - 60 + Math.sin(x / 31 + now / 90) * 9 + (x - a) * 0.02);
      g.lineTo(end + 30, SUMP.y + 26);
      g.closePath();
      g.fillStyle = 'rgba(130,180,166,.72)';
      g.fill();
      g.strokeStyle = 'rgba(230,248,238,.85)';
      g.lineWidth = 5;
      g.stroke();
    }
  }
  // The light, chunk by chunk.
  const M = g.getTransform();
  const snapX = (wx) => (Math.round(wx * M.a + M.e) - M.e) / M.a;
  // Dec 1: only over the workshop (from its left doorway); station.js lights the station.
  const x0 = Math.max(l, LEFT);
  const x1 = Math.min(right, RIGHT + 300);
  for (const [op, add] of [['multiply', false], ['lighter', true]]) {
    g.save();
    g.globalCompositeOperation = op;
    // Down to the tunnel's crown: the tunnel under the workshop is station.js's to light.
    g.beginPath();
    g.rect(x0, view.t - 20, x1 - x0, CEIL - 60 - view.t + 20);
    g.clip();
    for (let n = Math.floor(x0 / CHUNK); n * CHUNK < x1; n++) {
      const e = lightArt(n, add);
      // Each boundary snapped to a whole device pixel, so two neighbours share it (their antialiased edges doubled under multiply).
      const a = snapX(Math.max(n * CHUNK, x0));
      const b = snapX(Math.min((n + 1) * CHUNK, x1));
      if (b <= a) continue;
      g.drawImage(e.c, (a - e.box[0]) * e.q, 0, (b - a) * e.q, e.c.height, a, LT, b - a, LH);
    }
    g.restore();
  }
  // The blasts light the place.
  for (const [id, dx] of [['keg', -160], ['blast', 190]]) {
    const t = ck?.tr?.find((q) => q[0] === id)?.[1];
    const born = id === 'keg' ? 22 : 40;
    if (t === undefined || t < born || t > born + 60) continue;
    const u = (t - born) / 60;
    const x = TRICK[id].x + dx * (id === 'keg' ? TRICK[id].dir : 1);
    const y = TRICK[id].y;
    g.save();
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,130,50', x, y - 40, 260 + u * 120, (1 - u) * 0.9, 180);
    glow(g, '255,230,160', x, y - 36, 90 + u * 60, (1 - u) ** 2);
    g.restore();
  }
  // The alarm: red lamps turning in every bunker corridor.
  if (ck?.al) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const s of SPACES) {
      if (s.lining !== 'bunker' || s.x1 < l - 200 || s.x0 > right + 200) continue;
      for (const x of alarmsOf(s)) {
        const ay = alarmY(s);
        const a = now / 300 + x;
        const beat = 0.6 + 0.4 * Math.sin(a * 2);
        glow(g, '255,60,36', x, ay, 18, 0.9 * beat);
        glow(g, '255,52,30', x + Math.cos(a) * 110, ay + 50, 130, 0.16 * beat, 80);
      }
    }
    g.restore();
  }
  // The fitted cave: its lamps going out a row at a time under you.
  const rowH = 150;
  const rows = Math.ceil((DARK.y1 - DARK.y0) / rowH);
  for (let n = 0; n < rows; n++) {
    const yb = DARK.y1 - n * rowH;
    const on = ck && meX > DARK.x0 && meX < DARK.x1 && meY < yb - rowH - 40 && meY > DARK.y0 - 200;
    ROWS[n] = clamp((ROWS[n] ?? 0) + (on ? 0.06 : -0.06));
    if (ROWS[n] <= 0) continue;
    g.fillStyle = `rgba(4,3,5,${(0.6 * ROWS[n]).toFixed(3)})`;
    g.fillRect(DARK.x0, yb - rowH, DARK.x1 - DARK.x0, rowH);
  }
  // The beams: the War Room's own under each pendant (soft cone, dust turning in it); dust in the cave lamps' light.
  for (const s of SPACES) {
    if (s.x1 < l - 100 || s.x0 > right + 100) continue;
    for (const lp of lampsOf(s)) {
      if (!lp.beam || lp.x < l - 160 || lp.x > right + 160) continue;
      if (lp.pend) {
        lampBeam(g, lp.x, lp.y + 2, lp.beam + 8, 0.065, now + lp.x * 7, 0, Math.min(0.9, lp.beam / 190));
        continue;
      }
      for (let i = 0; i < 6; i++) {
        const u = (((now / (8000 + i * 530) + h2(i, lp.x)) % 1) + 1) % 1;
        g.fillStyle = `rgba(255,226,180,${(0.4 * Math.sin(u * Math.PI)).toFixed(3)})`;
        g.fillRect(lp.x + (h2(i, 2) - 0.5) * lp.beam * 0.6 * (u + 0.3), lp.y + u * lp.beam, 1.5, 1.5);
      }
    }
  }
  // Steam off the barracks' kettle and Kalpe's tea; sparks off Bourbon's fire.
  for (const r of ROOMS) {
    if (r.x1 < l || r.x0 > right) continue;
    const puff = (x, y, n, s) => {
      for (let i = 0; i < n; i++) {
        const u = (now / 2100 + i / n) % 1;
        ell(g, `rgba(240,234,220,${(0.26 * (1 - u) * Math.min(1, u * 5)).toFixed(3)})`, x + Math.sin(u * 8 + i) * 5 * u, y - u * 46 * s, 2 + u * 7 * s, 3 + u * 6 * s);
      }
    };
    if (r.k === 'kalpe') puff(r.x0 + 194, r.y - 36, 6, 0.8);
    if (r.k === 'barracks') puff(r.x0 + 400, r.y - 58, 8, 1.3);
    if (r.k === 'moss') {
      for (let i = 0; i < 10; i++) {
        const u = (now / (1600 + i * 170) + h2(i, 6)) % 1;
        g.fillStyle = `rgba(255,${180 - u * 80},80,${(0.8 * (1 - u)).toFixed(3)})`;
        g.fillRect(r.x0 + 360 + (h2(i, 7) - 0.5) * 30 + Math.sin(now / 300 + i) * 6 * u, r.y - 20 - u * 140, 2, 2);
      }
    }
  }
  // In the dark you see their eyes first; asleep, the z's; his spring shoes.
  for (const d of camp?.dg ?? []) {
    const [x, y, f] = d;
    if (d[12]) continue;
    if (x > DARK.x0 && x < DARK.x1 && !d[8]) {
      const big = d[9] === 2 ? 1.36 : d[9] === 1 ? 0.72 : 1;
      for (const e of [14, 20]) {
        glow(g, '255,210,90', x + f * e * big, y - 21 * big, 7, 0.5);
        ell(g, '#ffe08a', x + f * e * big, y - 21 * big, 1.8, 1.4);
      }
    }
    if (d[8]) {
      g.fillStyle = CREAM;
      g.font = 'italic 700 11px Sora, sans-serif';
      for (let q = 0; q < 3; q++) {
        const u = (now / 1500 + q / 3) % 1;
        g.globalAlpha = Math.sin(u * Math.PI) * 0.85;
        g.fillText('z', x + f * 14 + u * 12, y - 22 - u * 32);
      }
      g.globalAlpha = 1;
    }
    if (d[9] === 3) {
      const h = d[5] ? 11 : 6;
      g.strokeStyle = '#f2d27e';
      g.lineWidth = 1.6;
      g.beginPath();
      for (const px of [x - 9, x + 9]) for (let i = 0; i <= 4; i++) g[i ? 'lineTo' : 'moveTo'](px + (i % 2 ? 4 : -4), y - 4 + (i * h) / 4);
      g.stroke();
    }
  }
  // No movie bars indoors here (Adrian, Nov 30, later: "remove all those here"); cage.js keeps its own for the film.
}
