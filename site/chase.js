// Area 4's chase (Nov 18, fourth pass, Adrian: more variety, a room at a time, his men surprised as he barges past; nothing out of
// nowhere: everything that gets in your way is in the room first and he does something to it; a reason you don't just shoot him: you can,
// and he's too quick, or something's in the way; "don't save space"; triple A, the War Room's light; smooth, cinematic, not overdone).
// Played with the game's own moves (film.js gameYou) through basement.js's ten rooms. He runs ahead and never stops; at each thing he uses
// he slows for a beat, reaches, and does it (ACTS), and what he leaves stays. The things he uses (chaseprops.js):
//   tunnel   two bottles pulled off the racks and carried, thrown later (a shadow on the floor where each will land); the cask on its wedge,
//            kicked loose to roll back at you (jump)
//   pantry   the tall jar shelf shoved over across the way (it lies there; jump it); the open hatch (jump it, or you've lost him)
//   kitchen  the swinging doors he barges, swinging back at you (time them or dash); the chef at his stockpot; a pan off the rail, thrown
//   cold     the strip curtain; the carcasses shoved down their rail at you (dash through)
//   hall     the washroom door, its man with his paper; the runner yanked from under you (be in the air); the coat stand knocked over
//   cards    four of his men at cards; the table flipped onto its edge at you (jump twice)
//   laundry  the sheets you run through, his cash on the line, the man ironing it; the cart shoved down the room at you (jump)
//   junk     the long-case clock shoved over (it lies there)
//   boiler   the valve spun, the gauge climbing, then the steam line blasting the floor (dash through); the gate's lever (dash under it)
//   coal     the chute's chain yanked, coal pouring into a heap (climb it); the lantern snatched and smashed into fire (dash through); his
//            door kicked open on the snow
// J fires the pistol: he ducks or hops it, or the round hits whatever's between you; he lets you know (THE_BOSS lines). A hit knocks you
// back; too far behind, down the hatch or shut behind the gate, you've lost him: black, and back to the last doorway you came through.
// Slow motion on a near miss (dashing through, jumping over), and on the table's flip. Every room, move, number, look and line mine,
// unseen by Adrian.
import { ffRate } from './paint.js';
import { play, setSong, audioReady } from './audio.js';
import { KEY, DID } from './sim.js';
import { O, STATES, stand, rot, airPose } from './sniper.js';
import { mafiaBody, bossStandBody, seatedPose, captainBody, MESSENGER } from './boss.js';
import { footShadow, lampBeam } from './hotel.js';
import { BM, WALLS, HATCH, GRABS, SOLIDS, WC, LANTERN, FIREBOX, roomAt, bakeBasement, drawBasementLight, drawBasementLive, drawBasementOver, drawBasementGlow, drawBasementFront, makeRats } from './basement.js';
import * as PR from './chaseprops.js';
import { PHONE, TAU, bump, clamp01, easeIn, easeOut, easeIO, filmKit, gameYou, light, line, makeBits, mix, oval, ink, prompt, readMs, subtitle, INK } from './film.js';

const BOSS_LOOK = { color: '#c8423a', warm: false };
const MEN_LOOK = { color: '#c8423a', warm: false };
const THE_BOSS = 'The Boss';
const CH_Y = -110;
const CH_Z = 1.45;
const KNOCK = 380;
const LOSE_GAP = 640;
const BODY = 9;
const CHUNK = 1100;
// The basement's next piece (Dec 13): the run-out before the chase calls this now and then, so the chase's first frame doesn't build all
// of it at once (0.3 s on a slow PC). createChase takes what's there and builds the rest.
let ahead = [];
export function warmChase(px) {
  // Pieces left from an earlier, blurrier try don't count.
  if (px > ahead.px) ahead = [];
  if (!ahead.length) ahead.px = px;
  const x = BM.L - 60 + ahead.length * CHUNK;
  if (x < BM.R + 60) ahead.push(bakeBasement(px, x, Math.min(BM.R + 120, x + CHUNK)));
  return x + CHUNK < BM.R + 60;
}
const BACK_Y = BM.BACK + 3;
const BACK_S = 0.92;
// Where things stand (chaseprops.js draws them).
const CASK_X = 704;
const CASK_REST = 188;
const SHELF_PX = 1046;
const KDOOR = WALLS[1];
const STRIP_X = WALLS[2];
const MEAT = [2700, 2770, 2840];
const RAIL_STOP = 2400;
const RUG = [3110, 3700];
const COAT_X = 3830;
const TABLE_PX = 4164;
const CART_X = 5296;
const CLOCK_PX = 5806;
const JET_X = [6452, 6528];
const CHUTE_X = PR.CHUTE[0];
const HEAP_MAX = 44;
const LINES = [4650, 5390];
const SHEETS = [4720, 4840, 4960, 5100, 5230];

// ---------- His moves ----------
// The boss x where he does each, in order. A move waits for the one before to finish.
const EVENTS = [
  { at: GRABS[0][0] - 8, k: 'grab', i: 0 },
  { at: GRABS[1][0] - 8, k: 'grab', i: 1 },
  { at: 742, k: 'kick' },
  { at: 836, k: 'throw' },
  { at: 1092, k: 'pull' },
  { at: 1164, k: 'throw' },
  { at: KDOOR - 14, k: 'barge' },
  { at: PR.PANS[PR.PAN_TAKEN] - 10, k: 'pangrab' },
  { at: 2098, k: 'panthrow' },
  { at: 2866, k: 'shove' },
  { at: RUG[1] + 14, k: 'rug' },
  { at: COAT_X + 12, k: 'coat' },
  { at: TABLE_PX + PR.TABLE_W + 22, k: 'flip' },
  { at: CART_X + 34, k: 'cartshove' },
  { at: CLOCK_PX + PR.CLOCK_W + 12, k: 'clockshove' },
  { at: PR.VALVE[0] - 8, k: 'valve' },
  { at: PR.LEVER[0] - 6, k: 'lever' },
  { at: CHUTE_X + 36, k: 'chain' },
  { at: LANTERN[0] - 8, k: 'snatch' },
  { at: LANTERN[0] + 56, k: 'smash' },
  { at: BM.DOOR - 22, k: 'kickdoor' },
];
// Each move: how long (ms), when it takes effect, how fast he still goes (of his run), turned back toward you or not, and his body
// (body units facing the way he faces: P his pose or null for his run, reach [far, near] or null, face).
const lean = (P, a) => ((P.lean += a), P);
const ACTS = {
  grab: { dur: 380, at: 190, slow: 0.9, pose: (u) => ({ reach: [[-2, -24], u < 0.5 ? [mix(9, 15, u * 2), mix(-24, -40, u * 2)] : [mix(15, 9, u * 2 - 1), mix(-40, -26, u * 2 - 1)]] }) },
  // On the run (Adrian, Nov 18: he never stops to throw): the arm up in front, then whipped back over his shoulder at you.
  throw: { dur: 440, at: 250, slow: 1, pose: (u) => ({ face: 'grit', reach: [[8, -26], u < 0.5 ? [mix(9, 10, u * 2), mix(-26, -46, u * 2)] : [mix(10, -14, easeOut(clamp01((u - 0.5) * 3))), mix(-46, -34, clamp01((u - 0.5) * 3))]] }) },
  kick: { dur: 440, at: 210, slow: 0.12, back: true, pose: (u) => {
    const k = bump(clamp01(u * 1.2));
    const P = lean(stand(), -0.28 * k);
    P.feet[0] = { x: mix(4, 17, k), y: -mix(0, 9, k), ang: -0.5 * k, st: false };
    P.face = 'grit';
    return { P, reach: [[-9, -30], [6, -34]] };
  } },
  pull: { dur: 560, at: 330, slow: 0.08, back: true, pose: (u) => {
    const k = easeIO(clamp01((u - 0.25) / 0.4));
    const P = lean(stand(), mix(-0.12, 0.34, k));
    P.feet[1].x = -8;
    P.face = 'grit';
    return { P, reach: [[mix(8, 16, k), -36], [mix(10, 17, k), -40]] };
  } },
  barge: { dur: 340, at: 60, slow: 0.75, pose: () => ({ lean: 0.32, reach: [[13, -35], [16, -31]] }) },
  pangrab: { dur: 360, at: 180, slow: 0.9, pose: (u) => ({ reach: [[-2, -24], u < 0.5 ? [mix(9, 11, u * 2), mix(-26, -48, u * 2)] : [9, mix(-48, -28, u * 2 - 1)]] }) },
  panthrow: { dur: 420, at: 240, slow: 1, pose: (u) => ({ face: 'grit', reach: [[8, -26], [mix(12, -15, easeIO(clamp01((u - 0.25) * 2.2))), mix(-30, -32, u)]] }) },
  shove: { dur: 540, at: 300, slow: 0.06, back: true, pose: (u) => {
    const k = easeIO(clamp01((u - 0.3) / 0.3));
    const P = lean(stand(), mix(-0.08, 0.34, k));
    P.feet[1].x = -9;
    P.face = 'grit';
    return { P, reach: [[mix(5, 15, k), -34], [mix(6, 17, k), -37]] };
  } },
  rug: { dur: 1020, at: 560, slow: 0, back: true, pose: (u) => {
    if (u < 0.55) {
      const P = STATES.crouch[1](0);
      P.face = 'focus';
      return { P, reach: [[13, -8], [15, -6]] };
    }
    const k = easeOut(clamp01((u - 0.55) / 0.2));
    const P = lean(stand(), -0.38 * k * (1 - clamp01((u - 0.8) / 0.2)));
    P.face = 'grit';
    return { P, reach: [[mix(13, -2, k), mix(-8, -24, k)], [mix(15, 0, k), mix(-6, -26, k)]] };
  } },
  coat: { dur: 300, at: 130, slow: 1, pose: (u) => ({ reach: [[mix(-4, -14, bump(u)), -30], [9, -24]] }) },
  flip: { dur: 780, at: 430, slow: 0, back: true, pose: (u) => {
    const k = easeIO(clamp01((u - 0.3) / 0.35));
    const P = u < 0.3 ? STATES.crouch[1](3) : lean(stand(), mix(0.1, 0.3, k));
    P.face = 'grit';
    return { P, reach: [[mix(12, 12, k), mix(-22, -50, k)], [mix(14, 15, k), mix(-20, -48, k)]] };
  } },
  cartshove: { dur: 500, at: 280, slow: 0.08, back: true, pose: (u) => ACTS.shove.pose(u) },
  clockshove: { dur: 520, at: 300, slow: 0.08, back: true, pose: (u) => ACTS.shove.pose(u) },
  valve: { dur: 720, at: 540, slow: 0, pose: (u) => {
    const P = lean(stand(), 0.08);
    P.face = 'grit';
    const a = u * TAU * 1.6;
    return { P, reach: [[10 - Math.cos(a) * 5, -44 - Math.sin(a) * 5], [10 + Math.cos(a) * 5, -44 + Math.sin(a) * 5]] };
  } },
  lever: { dur: 480, at: 280, slow: 0.04, pose: (u) => {
    const k = easeIO(clamp01((u - 0.3) / 0.3));
    const P = lean(stand(), mix(0, 0.16, k));
    P.face = 'grit';
    return { P, reach: [[4, -30], [mix(9, 12, k), mix(-50, -30, k)]] };
  } },
  chain: { dur: 460, at: 260, slow: 0.04, back: true, pose: (u) => ACTS.lever.pose(u) },
  snatch: { dur: 300, at: 150, slow: 0.9, pose: (u) => ({ reach: [[-2, -24], u < 0.5 ? [mix(9, 10, u * 2), mix(-26, -46, u * 2)] : [9, mix(-46, -28, u * 2 - 1)]] }) },
  smash: { dur: 400, at: 250, slow: 1, pose: (u) => {
    const k = easeIn(clamp01((u - 0.3) / 0.3));
    return { face: 'grit', reach: [[8, -26], [mix(9, -13, k), mix(-48, -10, k)]] };
  } },
  kickdoor: { dur: 420, at: 180, slow: 0.04, pose: (u) => {
    const k = bump(clamp01(u * 1.3));
    const P = lean(stand(), -0.3 * k);
    P.feet[0] = { x: mix(4, 18, k), y: -mix(0, 14, k), ang: -0.4 * k, st: false };
    P.face = 'grit';
    return { P, reach: [[-9, -30], [6, -36]] };
  } },
};
// His men about the place, all against the back walls (feet BACK_Y, a little smaller): what each is doing until he barges past.
const FOLK = [
  { x: 1792, f: 1, id: 1, hair: 0, chef: true, act: 'stir', drop: ['chip', '#b8b8bc'] },
  // Nov 22 (Adrian): the man in the washroom with his paper is Seddy.
  { x: WC[0] + 22, f: 1, id: 2, hair: 3, act: 'read', wc: true, seddy: true, drop: ['paper'] },
  { x: 4126, f: 1, id: 0, fedora: true, act: 'deal', drop: ['card'] },
  { x: 4180, f: 1, id: 2, fedora: true, shades: true, act: 'cards', seat: true, drop: ['card'] },
  { x: 4222, f: -1, id: 1, hair: 1, act: 'cards', seat: true, drop: ['card'] },
  { x: 4278, f: -1, id: 0, hair: 4, act: 'smoke' },
  { x: 4906, f: 1, id: 1, hair: 5, act: 'iron', drop: ['chip', '#9cb07a'] },
  // Nov 29 (Adrian): two of his men already tied up in the junk room, back to back, gagged with a laundry sheet. Parker did it on his
  // way out (Chapter 2, docs/story.md); nobody here says so. Spot, pose, rope and gag mine.
  { x: 5614, f: -1, id: 0, fedora: true, act: 'tied' },
  { x: 5634, f: 1, id: 2, hair: 2, act: 'tied' },
];
const RUN = O.gait.run;
const RUN_T = RUN.S / (RUN.v * RUN.D);
function runPose(d) {
  const ph = ((((d / RUN.v) % RUN_T) + RUN_T) % RUN_T) / RUN_T;
  return STATES.run[1](ph * 12);
}
// The middle of a head for any pose (lastcall.js headSpot).
function headSpot(P) {
  const sh = rot(0, -O.torso, P.lean);
  const hd = rot(1, -(O.headRy - 1.5), P.lean * 0.5);
  return [P.hx + sh[0] + hd[0], P.hy + sh[1] + hd[1]];
}
// The camera eases to its target (never an instant cut).
function follower() {
  let c = null;
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const k = tau <= 0 ? 1 : 1 - Math.exp(-dt / tau);
    for (const key of ['x', 'y', 'z', 'roll']) c[key] += ((target[key] ?? 0) - c[key]) * k;
    return { ...c };
  };
}
const STEP_OF = { tunnel: 'step', pantry: 'woodstep', kitchen: 'step', cold: 'step', hall: 'woodstep', cards: 'woodstep', laundry: 'step', junk: 'woodstep', boiler: 'step', coal: 'step' };

// ---------- The props' state ----------
// Fresh, with everything before x already done (back at a doorway after losing him: what he wrecked stays wrecked).
function makeProps(x) {
  const P = {
    bottles: GRABS.map(([bx]) => bx >= x),
    cask: { x: CASK_X, a: 0, vx: 0, state: 'wedged', wedge: CASK_X + 15, wa: 0 },
    shelf: { ang: 0, v: 0, state: 'up' },
    doors: { th: 0, w: 0 },
    pans: { taken: false, sw: 0, sv: 0 },
    strips: Array.from({ length: 6 }, () => ({ d: 0, v: 0 })),
    meat: MEAT.map((mx) => ({ x: mx, vx: 0, sw: 0, sv: 0 })),
    rug: { yank: -1e9, done: false },
    coat: { ang: 0, v: 0, state: 'up' },
    table: { ang: 0, v: 0, state: 'up', chips: true },
    lamp: { sw: 0, sv: 0 },
    sheets: SHEETS.map((sx) => ({ x: sx, w: 56, sw: 0, sv: 0 })),
    cart: { x: CART_X, vx: 0, roll: 0 },
    clock: { ang: 0, v: 0, state: 'up' },
    valve: { on: -1e9, a: 0 },
    gate: { pull: -1e9, slammed: false },
    chute: { open: -1e9 },
    lantern: 'hung',
    fire: null,
    door: { open: -1e9 },
    wc: { open: -1e9 },
  };
  if (x > CASK_X) Object.assign(P.cask, { x: CASK_REST, state: 'rest', wedge: CASK_X + 40, wa: 0.4 });
  if (x > SHELF_PX) Object.assign(P.shelf, { ang: -Math.PI / 2, state: 'down' });
  if (x > PR.PANS[PR.PAN_TAKEN]) P.pans.taken = true;
  if (x > MEAT[2]) P.meat.forEach((m, i) => (m.x = 2470 + i * 66));
  if (x > RUG[1]) Object.assign(P.rug, { yank: -1e9, done: true });
  if (x > COAT_X) Object.assign(P.coat, { ang: -Math.PI / 2 + 0.08, state: 'down' });
  if (x > TABLE_PX) Object.assign(P.table, { ang: -Math.PI / 2, state: 'down', chips: false });
  if (x > CART_X) P.cart.x = 4860;
  if (x > CLOCK_PX) Object.assign(P.clock, { ang: -Math.PI / 2, state: 'down' });
  if (x > PR.VALVE[0]) P.valve.on = -1e7;
  if (x > BM.GATE_X) Object.assign(P.gate, { pull: -1e7, slammed: true });
  if (x > CHUTE_X) P.chute.open = -1e7;
  if (x > WC[0]) P.wc.open = -1e7;
  return P;
}
const rugOff = (P, t) => (P.rug.done && P.rug.yank < -1e8 ? 84 : 84 * easeOut(clamp01((t - P.rug.yank) / 260)));
// -1e9 is never (not yet); -1e7 is long ago (settled behind a doorway).
const gateU = (P, t) => (P.gate.pull <= -1e9 ? 0 : easeIn(clamp01((t - P.gate.pull) / 2000)));
const jetOn = (P, t) => {
  const s = t - P.valve.on - 900;
  return s < 0 ? 0 : s < 300 ? s / 300 : s < 2600 ? 1 : Math.max(0, 1 - (s - 2600) / 900);
};
const heapH = (P, t) => (P.chute.open <= -1e9 ? 0 : HEAP_MAX * easeOut(clamp01((t - P.chute.open - 150) / 1600)));
const pouring = (P, t) => {
  const s = t - P.chute.open - 150;
  return s > 0 && s < 1600 ? Math.min(1, s / 200, (1600 - s) / 200) : 0;
};

export function createChase(name, onDone) {
  const K = filmKit();
  const bits = makeBits(800);
  const camF = follower();
  let started = false;
  let done = false;
  let last = null;
  let T = 0;
  let clock = 0;
  const finish = () => {
    if (done) return;
    done = true;
    onDone();
  };
  const game = gameYou([]);
  const rats = makeRats();
  let knock = 0;
  let blockedAt = -1e9;
  let me, boss, P, hz, decals, next, stagger, hitAt, lost, ph, pt, stepD, camFloor, misses, sub, cp, folk, shots, slow, breathAt, outAt;
  let held = 0;
  cp = null;
  decals = [];
  function reset() {
    const start = cp ?? BM.L + 60;
    me = { x: cp == null ? 20 : cp + 24, y: 0, f: 1, vx: 0, vy: 0, ground: true, dash: 0, shotAt: -1e9 };
    const bx = cp == null ? 250 : cp + 270;
    boss = { x: bx, y: 0, d: 0, act: null, carry: 0, pan: false, lantern: false, dodge: null, out: false };
    for (const e of EVENTS) {
      if (e.at > bx) break;
      if (e.k === 'grab') boss.carry++;
      if (e.k === 'throw') boss.carry = Math.max(0, boss.carry - 1);
    }
    next = EVENTS.findIndex((e) => e.at > bx);
    if (next < 0) next = EVENTS.length;
    P = makeProps(start);
    hz = [];
    decals = decals.filter((d) => d.x < start);
    folk = FOLK.map((m) => ({ ...m, seen: m.x < start ? -1e7 : -1, you: -1, fx: m.f }));
    stagger = 0;
    hitAt = -1e9;
    lost = -1;
    ph = 'go';
    pt = 0;
    stepD = 0;
    camFloor = 0;
    shots = [];
    slow = { at: -1e9, until: -1e9, k: 1 };
    breathAt = 0;
    outAt = -1;
    rats.reset(start);
    bits.clear();
  }
  reset();
  misses = 0;
  sub = null;
  let pics = null;

  // ---------- What's in the way ----------
  function dynamicSolids() {
    const out = [];
    const c = P.cask;
    if (c.state !== 'roll') out.push([c.x - 13, c.x + 13, -28]);
    if (P.shelf.state === 'down') out.push([SHELF_PX - PR.SHELF_H, SHELF_PX, -PR.SHELF_W]);
    if (P.table.state === 'up') out.push([TABLE_PX, TABLE_PX + PR.TABLE_W, -PR.TABLE_H]);
    else if (P.table.state === 'down') out.push([TABLE_PX - PR.TABLE_H, TABLE_PX + 2, -PR.TABLE_W]);
    if (Math.abs(P.cart.vx) < 30) out.push([P.cart.x - 26, P.cart.x + 26, -PR.CART_H + 4]);
    if (P.clock.state === 'down') out.push([CLOCK_PX - PR.CLOCK_H, CLOCK_PX, -PR.CLOCK_W]);
    const h = heapH(P, clock);
    if (h > 8) out.push([CHUTE_X - h * 0.95, CHUTE_X + h * 0.95, -h]);
    return out;
  }
  let solids = [];
  const topAll = (x) => {
    if (x > HATCH[0] && x < HATCH[1]) return Infinity;
    let y = 0;
    for (const [a, b, t] of solids) if (x > a && x < b) y = Math.min(y, t);
    return y;
  };
  // Where he runs: over everything in the way in smooth hops.
  function bossGround(x) {
    let y = 0;
    for (let d = -84; d <= 84; d += 6) {
      const t = topAll(x + d);
      if (t !== Infinity) y = Math.min(y, t + 0.012 * d * d);
    }
    const hc = (HATCH[0] + HATCH[1]) / 2;
    if (Math.abs(x - hc) < 60) y = Math.min(y, -26 * Math.cos(((x - hc) / 60) * (Math.PI / 2)));
    return y;
  }
  // A hit (Adrian, Nov 18: don't stop me, just knock me back a little so it's clear): you keep your keys; a quick slide back, the game's
  // hit pose and flash, a shake.
  function hit(from, slip = false) {
    if (clock - hitAt < 700 || me.dash > 0) return false;
    hitAt = clock;
    knock = -Math.sign(from - me.x || 1) * (slip ? 240 : KNOCK);
    play('ouch');
    play(slip ? 'bodyfall' : 'hitbig');
    K.kick(slip ? 0.3 : 0.38);
    bits.burst('puff', me.x, me.y - 4, 4, { v: 50, g: 0, life: 600, s: 0.7, c: '#8a7a64' });
    return true;
  }
  // A beat of slow motion (a near miss, the table going over); never two within 2.5 s.
  function slowMo(k, ms) {
    if (T - slow.at < 2500) return;
    slow = { at: T, until: T + ms, k };
    play('slowin');
  }
  const slowK = () => (T < slow.until ? slow.k : T < slow.until + 320 ? mix(slow.k, 1, easeIO((T - slow.until) / 320)) : 1);
  // In the way of whatever would have hit you: hit, or (dashing through) a near miss.
  function danger(inside, from) {
    if (!inside) return;
    if (me.dash > 0) slowMo(0.35, 360);
    else hit(from);
  }
  function loseHim() {
    if (lost >= 0) return;
    lost = T;
    ph = 'lost';
    play('slowout');
  }
  function say(text) {
    sub = { text, at: T, dur: readMs(text) };
  }
  // ---------- His moves taking effect ----------
  function fire(k) {
    if (k === 'grab') {
      const i = GRABS.findIndex(([gx]) => Math.abs(gx - boss.x) < 40);
      if (i >= 0) P.bottles[i] = false;
      boss.carry++;
      play('grab');
      play('clank');
    } else if (k === 'kick') {
      Object.assign(P.cask, { state: 'roll', vx: -190 });
      P.cask.wedge = CASK_X + 40;
      P.cask.wa = 0.4;
      play('thud');
      play('gearroll');
      bits.burst('puff', CASK_X + 12, -4, 4, { v: 40, g: -10, life: 700, s: 0.6, c: '#8a7a64' });
    } else if (k === 'throw') {
      if (boss.carry <= 0) return;
      boss.carry--;
      play('throw');
      const x1 = Math.max(BM.L + 40, Math.min(boss.x - 70, me.x + me.vx * 0.55));
      const t1 = topAll(x1);
      hz.push({ k: 'bottle', x0: boss.x - 10, y0: boss.y - 44, x1, y1: t1 === Infinity ? 0 : t1, t: 0, dur: 1000, x: boss.x - 10, y: boss.y - 44, a: 0 });
    } else if (k === 'pull') {
      P.shelf.state = 'fall';
      P.shelf.v = -0.6;
      play('creak');
    } else if (k === 'barge') {
      P.doors.w = Math.max(P.doors.w, 8);
      play('door');
      play('slam');
      K.kick(0.12);
    } else if (k === 'pangrab') {
      P.pans.taken = true;
      P.pans.sv += 2.4;
      boss.pan = true;
      play('clank');
    } else if (k === 'panthrow') {
      boss.pan = false;
      play('whip');
      hz.push({ k: 'pan', x: boss.x - 12, y: boss.y - 32, vx: -420, vy: -60, a: 0, rest: false });
    } else if (k === 'shove') {
      P.meat.forEach((m, i) => {
        m.vx = -280 + i * 18;
        m.sv = 1.4;
      });
      play('chain');
      play('swoosh');
    } else if (k === 'rug') {
      P.rug.yank = clock;
      P.rug.done = true;
      play('cloth');
      play('whip');
      if (me.ground && me.x > RUG[0] && me.x < RUG[1] + 10 && me.y > -3) hit(me.x + 1, true);
      else if (!me.ground && me.x > RUG[0] && me.x < RUG[1]) slowMo(0.4, 320);
    } else if (k === 'coat') {
      Object.assign(P.coat, { state: 'fall', v: -0.8 });
      play('creak');
    } else if (k === 'flip') {
      Object.assign(P.table, { state: 'flip', v: -2.4, chips: false });
      play('crash');
      play('cardburst');
      K.kick(0.3);
      bits.burst('card', TABLE_PX + 36, -40, 18, { v: 230, life: 2200, floor: -2, dir: -Math.PI / 2 - 0.4, spread: 1.6 });
      bits.burst('chip', TABLE_PX + 36, -40, 22, { v: 200, life: 1600, floor: -2, c: '#c8423a', spread: 2 });
      bits.burst('chip', TABLE_PX + 36, -40, 12, { v: 180, life: 1600, floor: -2, c: '#e8e0d0', spread: 2 });
      P.lamp.sv += 1.1;
      for (const m of folk) if (m.seat || m.act === 'deal' || m.act === 'smoke') if (m.seen < 0) startle(m);
      if (Math.abs(me.x - TABLE_PX) < 330) slowMo(0.5, 380);
      if (!sub || T - sub.at > sub.dur) say('Out of my way!');
    } else if (k === 'cartshove') {
      P.cart.vx = -270;
      play('gearroll');
    } else if (k === 'clockshove') {
      Object.assign(P.clock, { state: 'fall', v: -0.5 });
      play('creak');
    } else if (k === 'valve') {
      P.valve.on = clock;
      play('squeak');
    } else if (k === 'lever') {
      P.gate.pull = clock;
      play('lever');
      play('chain');
    } else if (k === 'chain') {
      P.chute.open = clock;
      play('chain');
      play('rumble');
    } else if (k === 'snatch') {
      P.lantern = 'held';
      boss.lantern = true;
      play('clank');
    } else if (k === 'smash') {
      P.lantern = 'gone';
      boss.lantern = false;
      const fx = boss.x - 36;
      P.fire = { x: fx, t0: clock };
      play('glass');
      play('whoomph');
      K.kick(0.2);
      bits.burst('shard', fx, -6, 12, { v: 140, g: 700, life: 900, floor: -1 });
      bits.burst('spark', fx, -10, 16, { v: 200, g: 500, life: 700, floor: -1 });
    } else if (k === 'kickdoor') {
      P.door.open = clock;
      play('door');
      play('slam');
      play('wind');
      K.kick(0.2);
    }
  }
  function startle(m) {
    m.seen = clock;
    m.fx = Math.sign(boss.x - m.x) || 1;
    if (m.drop) bits.burst(m.drop[0], m.x + m.fx * 8, BACK_Y - 36, m.drop[0] === 'card' ? 6 : 4, { v: 130, life: 1500, floor: BACK_Y, c: m.drop[1] });
    play('cloth');
  }
  // ---------- Your pistol ----------
  // J: a round down the way you face. Something between you takes it, or he's quicker than it.
  function shoot() {
    if (clock - me.shotAt < 360) return;
    me.shotAt = clock;
    game.shot();
    play('shot');
    K.kick(0.06);
    const f = me.f;
    const x0 = me.x + f * 24;
    const y0 = me.y - 29;
    let hitX = null;
    let kind = 'brick';
    if (f > 0 && !boss.out) {
      const far = boss.x - 12;
      const block = (x, k) => {
        if (x > x0 && x < far && (hitX === null || x < hitX)) {
          hitX = x;
          kind = k;
        }
      };
      for (const [a, b, t] of solids) if (t < y0 - 2 && b > x0) block(a, 'wood');
      for (const m of P.meat) {
        const hx = m.x + Math.sin(m.sw) * PR.CHAIN;
        if (y0 > PR.RAIL_Y + PR.CHAIN && y0 < -44) block(hx - 8, 'meat');
      }
      if (Math.abs(P.doors.th) < 0.35) block(KDOOR - 2, 'wood');
      if (P.clock.state === 'up' && y0 > -PR.CLOCK_H) block(CLOCK_PX, 'wood');
      if (gateU(P, clock) > 0.4) block(BM.GATE_X - 8, 'iron');
      if (P.door.open < -1e8 + 1) block(BM.DOOR - 2, 'wood');
      if (hitX === null) {
        // Nothing between: he's quicker than it. Low, he hops it; high, he ducks it.
        boss.dodge = { t0: clock, k: y0 - boss.y > -40 ? 'hop' : 'duck' };
        hitX = boss.x + 150;
        kind = 'miss';
        misses++;
        if (misses === 1) say('Too slow, kid.');
        else if (misses === 5) say("You'll run dry before I do.");
        else if (misses === 11) say('Keep shooting. I keep running.');
        play('ricochet');
      }
    } else hitX = x0 + f * 260;
    shots.push({ x0, y0, x1: hitX, t0: clock });
    const hx = hitX;
    if (kind === 'meat') bits.burst('drop', hx, y0, 8, { v: 120, life: 700, c: 'rgba(120,16,28,.9)', floor: 0 });
    else if (kind === 'iron') {
      bits.burst('spark', hx, y0, 10, { v: 220, g: 500, life: 500, floor: 0 });
      play('ricochet');
    } else if (kind === 'wood') {
      bits.burst('chip', hx, y0, 9, { v: 150, life: 900, floor: 0, c: '#6a4a2a' });
      play('thud');
    } else {
      bits.burst('puff', hx, y0, 3, { v: 30, g: -20, life: 900, s: 0.6, c: '#7a6a5a' });
      bits.burst('chip', hx, y0, 6, { v: 120, life: 800, floor: 0, c: '#5a3a28' });
    }
  }

  // ---------- Drawing his men ----------
  function folkPose(m) {
    const t = clock;
    const s = m.seen >= 0 ? t - m.seen : -1;
    const y = m.you >= 0 ? t - m.you : -1;
    const startleP = (u) => {
      const P0 = stand();
      P0.hy -= 4 * bump(u);
      P0.lean = -0.16;
      P0.face = 'surprised';
      P0.hands = ['open', 'open'];
      return { P: P0, reach: [[-8, -40], [9, -41]], dy: -Math.sin(Math.PI * u) * 8 };
    };
    if (m.act === 'tied') {
      // Sat on the boards, legs out, hands behind; a squirm now and then, hard while either of you goes past.
      const P0 = stand();
      P0.hy = -6;
      P0.lean = -0.12;
      P0.feet = [{ x: 14, y: 0, ang: -0.25, st: false }, { x: 12, y: -1, ang: -0.2, st: false }];
      const hard = (s >= 0 && s < 1600) || (y >= 0 && y < 1600);
      const w = hard ? Math.sin(t / 70 + m.x) : (Math.max(0, Math.sin(t / 1300 + m.x) - 0.85) / 0.15) * Math.sin(t / 60);
      P0.lean += w * 0.05;
      P0.face = s >= 0 ? 'alarm' : 'grit';
      return { P: P0, reach: [[-7 + w, -9], [-5 + w, -8]], item: 'tied' };
    }
    if (s >= 0 && s < 450) return startleP(s / 450);
    if (y >= 0 && y < 320) return startleP(y / 320);
    if (s >= 0 || m.seen < -1e6) {
      const P0 = stand(Math.sin(t / 300 + m.x));
      P0.lean = -0.14;
      P0.face = 'alarm';
      P0.hands = ['open', 'open'];
      const tr = Math.sin(t / 45 + m.x) * 0.5;
      return { P: P0, reach: [[-5 + tr, -36], [7 + tr, -38]], dy: 0 };
    }
    const P0 = m.seat ? seatedPose() : stand(Math.sin(t / 900 + m.x));
    if (m.act === 'stir') {
      lean(P0, 0.1);
      P0.face = 'focus';
      return { P: P0, reach: [[5, -20], [12 + Math.cos(t / 300) * 2.5, -38 + Math.sin(t / 300) * 1.2]], item: 'ladle' };
    }
    if (m.act === 'read') {
      P0.face = Math.sin(t / 2400) > 0.7 ? 'shut' : 'calm';
      return { P: P0, reach: [[9, -34], [11, -35]], item: 'paper' };
    }
    if (m.act === 'cards') {
      P0.face = Math.sin(t / 1900 + m.x) > 0.6 ? 'focus' : 'calm';
      return { P: P0, reach: [[6, -27], [9, -27 + Math.sin(t / 700 + m.x) * 0.6]], item: 'cards' };
    }
    if (m.act === 'deal') {
      lean(P0, 0.12);
      P0.face = 'focus';
      const k = Math.max(0, Math.sin(t / 260));
      return { P: P0, reach: [[8, -26], [10 + k * 4, -26 - k * 2]], item: 'deck' };
    }
    if (m.act === 'smoke') {
      const drag = Math.max(0, Math.sin(t / 1400 + m.x) - 0.6) / 0.4;
      P0.face = drag > 0.4 ? 'shut' : 'calm';
      return { P: P0, reach: [[-3, -18], [mix(9, 6, drag), mix(-24, -36, drag)]], item: 'cig' };
    }
    lean(P0, 0.15);
    P0.face = 'focus';
    return { P: P0, reach: [[8, -22], [13 + Math.sin(t / 250) * 4, -24]], item: 'iron' };
  }
  function drawFolk(g, m) {
    if (m.wc && (P.wc.open < -1e8 + 1 || (P.wc.open > -1e6 && clock - P.wc.open < 350))) return;
    const { P: P0, reach, item, dy = 0 } = folkPose(m);
    const f = m.act !== 'tied' && (m.seen >= 0 || m.seen < -1e6) ? m.fx : m.f;
    footShadow(g, m.x, BACK_Y, 13);
    g.save();
    g.translate(m.x, BACK_Y + dy);
    g.scale(f * BACK_S, BACK_S);
    if (m.seddy) captainBody(g, MESSENGER, { t: clock, pose: P0, hat: false }, reach);
    else mafiaBody(g, { id: m.id, t: clock, pose: P0, fedora: !!m.fedora, shades: !!m.shades, hair: m.fedora ? undefined : m.hair }, 0, 0, false, MEN_LOOK, reach, null, null);
    const [nx, ny] = reach[1];
    if (item === 'tied') {
      // Two turns of rope round the chest (they meet the other man's at the backs), one round the ankles; the gag a strip of sheet.
      const ROPE = '#b89a64';
      for (const k of [5, 10]) {
        const a = rot(-10, -k, P0.lean);
        const b = rot(9, -k, P0.lean);
        line(g, '#1a1208', 2.6, [[P0.hx + a[0], P0.hy + a[1]], [P0.hx + b[0], P0.hy + b[1] + 1]]);
        line(g, ROPE, 1.6, [[P0.hx + a[0], P0.hy + a[1]], [P0.hx + b[0], P0.hy + b[1] + 1]]);
      }
      ink(g, ROPE, () => g.roundRect(10, -5, 6, 5, 2), 0.7);
      const [hx, hy] = headSpot(P0);
      ink(g, '#ece6d8', () => g.roundRect(hx - 9, hy + 4, 21, 4.5, 2), 0.8);
      ink(g, '#ece6d8', () => {
        g.moveTo(hx - 9, hy + 6);
        g.lineTo(hx - 15, hy + 3);
        g.lineTo(hx - 14, hy + 10);
        g.closePath();
      }, 0.7);
    }
    if (m.chef) {
      // His apron and his cap.
      const hip = [P0.hx, P0.hy];
      const tl = rot(-4, -11, P0.lean);
      const tr = rot(7, -11, P0.lean);
      ink(g, '#ece6d8', () => {
        g.moveTo(hip[0] + tl[0], hip[1] + tl[1]);
        g.lineTo(hip[0] + tr[0], hip[1] + tr[1]);
        g.lineTo(P0.hx + 9, -5);
        g.lineTo(P0.hx - 5, -5);
        g.closePath();
      }, 1);
      const [hx, hy] = headSpot(P0);
      ink(g, '#f2eee4', () => g.rect(hx - 9, hy - O.headRy - 2, 18, 5), 1);
      ink(g, '#f2eee4', () => {
        g.moveTo(hx - 9, hy - O.headRy - 1);
        g.quadraticCurveTo(hx - 14, hy - O.headRy - 16, hx - 2, hy - O.headRy - 14);
        g.quadraticCurveTo(hx + 6, hy - O.headRy - 20, hx + 12, hy - O.headRy - 10);
        g.lineTo(hx + 9, hy - O.headRy - 1);
        g.closePath();
      }, 1.1);
    }
    if (item === 'ladle') {
      line(g, '#9a9aa0', 1.4, [[nx, ny], [nx + 3, ny + 16]]);
      ink(g, '#9a9aa0', () => g.ellipse(nx + 3, ny + 17, 3, 1.6, 0, 0, TAU), 0.5);
    } else if (item === 'paper') {
      ink(g, '#ece4d0', () => g.rect(nx - 2, ny - 13, 14, 16), 0.7);
      for (let k = 0; k < 5; k++) line(g, 'rgba(30,30,30,.45)', 0.5, [[nx, ny - 10 + k * 3], [nx + 10, ny - 10 + k * 3]]);
    } else if (item === 'cards' || item === 'deck') {
      for (let k = -2; k <= (item === 'deck' ? -1 : 2); k++) {
        g.save();
        g.translate(nx + 1 + k * 1.4, ny - 3);
        g.rotate(k * 0.25);
        g.fillStyle = '#f2ece0';
        g.fillRect(-1.6, -2.6, 3.2, 4.4);
        g.strokeStyle = 'rgba(0,0,0,.5)';
        g.lineWidth = 0.3;
        g.strokeRect(-1.6, -2.6, 3.2, 4.4);
        g.restore();
      }
    } else if (item === 'cig') {
      line(g, '#f2ece0', 1, [[nx + 1, ny - 1], [nx + 5, ny - 2]]);
      oval(g, '#ff7a3a', nx + 5.4, ny - 2.1, 0.6, 0.6);
    } else if (item === 'iron') {
      ink(g, '#2a2a2e', () => {
        g.moveTo(nx - 2, ny + 2);
        g.lineTo(nx + 11, ny + 2);
        g.quadraticCurveTo(nx + 8, ny - 4, nx + 1, ny - 3);
        g.closePath();
      }, 0.7);
    }
    g.restore();
    // The moment he sees it: a sharp mark over his head.
    const s = m.seen >= 0 ? clock - m.seen : -1;
    if (s >= 0 && s < 700) {
      const k = s / 700;
      g.globalAlpha = 1 - k * k;
      g.fillStyle = '#fff1b8';
      g.strokeStyle = INK;
      g.lineWidth = 2.4;
      g.font = '800 13px Sora, sans-serif';
      g.textAlign = 'center';
      g.strokeText('!', m.x, BACK_Y - 66 - k * 6);
      g.fillText('!', m.x, BACK_Y - 66 - k * 6);
      g.globalAlpha = 1;
    }
    // His chair: tipped back once he's up.
    if (m.seat) {
      const tip = m.seen >= 0 || m.seen < -1e6 ? easeOut(clamp01((clock - m.seen) / 260)) : 0;
      g.save();
      g.translate(m.x - m.f * 6, BACK_Y);
      g.scale(-m.f * BACK_S, BACK_S);
      g.rotate(-tip * 1.1);
      ink(g, '#3a2414', () => g.rect(-9, -16, 18, 3), 0.8);
      ink(g, '#3a2414', () => g.rect(6, -36, 3, 36), 0.7);
      ink(g, '#3a2414', () => g.rect(-9, -16, 2.6, 16), 0.6);
      g.restore();
    }
  }
  // ---------- Drawing him ----------
  function bossBodyNow() {
    const a = boss.act;
    let f = 1;
    let Pb = runPose(boss.d);
    Pb.face = 'angry';
    let reach = null;
    let dy = 0;
    if (a) {
      const A = ACTS[a.k];
      const u = clamp01((clock - a.t0) / A.dur);
      const o = A.pose(u);
      if (A.back) f = -1;
      if (o.P) Pb = o.P;
      if (o.lean) Pb.lean += o.lean;
      if (o.face) Pb.face = o.face;
      reach = o.reach ?? null;
    }
    if (boss.dodge && clock - boss.dodge.t0 < 340) {
      const u = (clock - boss.dodge.t0) / 340;
      if (boss.dodge.k === 'hop') {
        Pb = airPose(0.5, 0.9);
        dy = -Math.sin(Math.PI * u) * 24;
      } else {
        Pb = STATES.crouch[1](0);
        Pb.lean = 0.55 * bump(u);
      }
      Pb.face = 'focus';
    }
    // Carrying: the bottle, the pan or the lantern held at his side.
    if (!reach && (boss.carry > 0 || boss.pan || boss.lantern)) reach = [[-2, -24], [9, -26]];
    return { f, Pb, reach, dy };
  }
  function drawBossNow(g) {
    if (boss.out) return;
    const { f, Pb, reach, dy } = bossBodyNow();
    const y = boss.y + dy;
    const gt = topAll(boss.x);
    const gy = gt === Infinity ? 0 : gt;
    footShadow(g, boss.x, gy, 18, Math.max(0, gy - y));
    g.save();
    g.translate(boss.x, y);
    g.scale(f, 1);
    bossStandBody(g, { t: clock, pose: Pb, bare: true }, reach, null, null, BOSS_LOOK);
    g.restore();
    if (reach) {
      const hx = boss.x + f * reach[1][0];
      const hy = y + reach[1][1];
      if (boss.lantern) PR.drawLantern(g, hx, hy + 9, clock, true);
      else if (boss.pan) PR.drawPan(g, hx + f * 6, hy, f > 0 ? 0 : Math.PI, false);
      else if (boss.carry > 0) PR.drawBottle(g, hx, hy + 2, f * 0.3, 1.3);
    }
  }

  // ---------- The frame ----------
  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dtR = last === null ? 16 : Math.min(60 * ffRate(), now - last);
      last = now;
      K.setup(g, view, q);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      if (!started) {
        if (!audioReady() && !keys) return 'play';
        started = true;
        setSong('none');
      }
      if (!pics) {
        while (warmChase(K.px));
        pics = ahead;
        ahead = [];
      }
      const pressed = keys & ~held;
      held = keys;
      const dt = dtR * slowK();
      const s = dt / 1000;
      T += dtR;
      clock += dt;
      pt += dt;
      bits.step(dt);
      K.decay(dtR);
      if (T - dtR <= 0) {
        play('door');
        play('crash');
        // Dec 6 (Adrian: epic, fun, adrenaline, still Area 1 and 2's music): Cable Run, in on the door's crash (docs/mix.md).
        setSong('cablerun');
        bits.burst('chip', BM.L + 24, -60, 14, { v: 220, life: 1200, floor: -1, c: '#4a3420', dir: 0, spread: 1.4 });
        bits.burst('puff', BM.L + 30, -30, 6, { v: 60, g: -10, life: 1400, s: 1.2, c: '#6a5a4a' });
        K.kick(0.3);
      }
      solids = SOLIDS.map(([a, b, t]) => [a, b, t]).concat(dynamicSolids());
      game.setFloors([[BM.L + 20, HATCH[0], 0], [HATCH[1], BM.R + 40, 0], ...solids]);

      // ---------- You ----------
      if (stagger > 0) stagger -= dt;
      if (ph === 'go') {
        const was = me.x;
        const k = stagger > 0 ? 0 : keys;
        // Running into something low (a basket, the cask, the cart, the shelf lying down): over it in a vault, never stuck at it.
        const dir = k & KEY.RIGHT ? 1 : k & KEY.LEFT ? -1 : 0;
        let vault = 0;
        if (dir && me.ground) {
          for (const [a, b, top] of solids) {
            if (top < -54 || top > -6 || me.y <= top) continue;
            const d = ((dir > 0 ? a - BODY : b + BODY) - me.x) * dir;
            if (d >= 0 && d < 14) vault = KEY.JUMP;
          }
        }
        const fell = me.vy / 30;
        const did = game.step(me, dt, k | vault, (stagger > 0 ? 0 : pressed) | vault, BM.L + 30, BM.DOOR + 60);
        if (Math.abs(knock) > 8) {
          game.push(me, Math.max(BM.L + 30, me.x + knock * s));
          knock *= Math.exp(-dt / 110);
        } else knock = 0;
        // The game's moves come with the body (sniper.js: dive and handspring, air flip, the drive off nothing, landings, the flip out of
        // a dash into a jump); this is the game's dust for them (fx.js kickBack, airKick, landBurst) in the basement's colour.
        const DUST = '#8a7a64';
        if (did & DID.JUMP) {
          play('hop');
          bits.burst('puff', me.x - me.f * 4, me.y - 2, 4, { v: 70, g: -20, life: 520, s: 0.6, c: DUST, dir: me.f > 0 ? Math.PI + 0.35 : -0.35, spread: 0.8 });
        }
        if (did & DID.JUMP2) {
          play('hop2');
          bits.burst('puff', me.x, me.y + 4, 6, { v: 90, g: 0, drag: 5, life: 420, s: 0.55, c: '#c9bfa8', dir: Math.PI / 2, spread: 1.6, w: 14 });
        }
        if (did & DID.DASH) {
          play('dash');
          bits.burst('puff', me.x - me.f * 6, me.y - 4, me.ground ? 6 : 3, { v: 80, g: -10, life: 600, s: 0.7, c: DUST, dir: me.f > 0 ? Math.PI : 0, spread: 0.7, w: 10 });
        }
        if (did & DID.LAND) {
          play(STEP_OF[roomAt(me.x).k]);
          // By how hard (sim.js landFall, per step): a puff, dust both ways, or a low spray of grit and a small shake.
          const lv = fell < 12 ? 0 : fell < 19 ? 1 : 2;
          bits.burst('puff', me.x, me.y - 2, [3, 6, 9][lv], { v: [50, 90, 130][lv], g: -10, drag: 3, life: 600, s: 0.7, c: DUST, dir: -Math.PI / 2, spread: 3, h: 2 });
          if (lv === 2) {
            bits.burst('chip', me.x, me.y - 2, 6, { v: 160, life: 700, floor: me.y, c: '#5b4d3c', spread: 1.6 });
            K.kick(0.12);
          }
        }
        // No footsteps through a dash (Adrian, Dec 6).
        if (Math.abs(me.vx) > 20 && me.ground && !(me.dash > 0)) {
          stepD += Math.abs(me.vx) * s;
          if (stepD > 30) (stepD = 0), play(STEP_OF[roomAt(me.x).k]);
        }
        // Walls: what's in the way, the gate once it's low, his door while it's shut.
        const ws = solids.slice();
        if (gateU(P, clock) > 0.72 && me.dash <= 0) ws.push([BM.GATE_X - 8, BM.GATE_X + 8, -9999]);
        if (P.door.open < -1e8 + 1) ws.push([BM.DOOR - 4, BM.DOOR + 4, -9999]);
        for (const [a, b, top] of ws) {
          if (me.y <= top) continue;
          if (was <= a - BODY && me.x > a - BODY) {
            game.push(me, a - BODY);
            if (top < -54 && top > -9000) blockedAt = clock;
          } else if (was >= b + BODY && me.x < b + BODY) game.push(me, b + BODY);
        }
        // The kitchen's doors: swinging back at you they knock you back; otherwise you shove through and they swing on.
        const D = P.doors;
        if (was <= KDOOR - BODY && me.x > KDOOR - BODY && me.y > -100) {
          if (D.th < -0.2 && D.w < -0.6) {
            if (me.dash > 0) slowMo(0.35, 360);
            else if (!hit(KDOOR + 10)) game.push(me, KDOOR - BODY);
          } else if (D.th < 0.6) {
            D.w = Math.max(D.w, 6.5);
            play('door');
          }
        }
        if (D.th < -0.25 && D.w < -0.8 && me.x > KDOOR + PR.DOOR_W * Math.sin(D.th) && me.x < KDOOR && me.y > -100) danger(true, KDOOR + 10);
        if (pressed & KEY.SHOOT && stagger <= 0) shoot();
        if (me.y > 40) loseHim();
        if (gateU(P, clock) >= 1 && me.x < BM.GATE_X) loseHim();
        // The furthest doorway you've come through is where you'd start again.
        for (const w of WALLS) if (me.x > w + 30 && (cp == null || w > cp)) cp = w;
      }
      rats.step(dt, me.x);

      // ---------- Him ----------
      if (!boss.out) {
        const gap = boss.x - me.x;
        // Never caught: right on him, he hurries what he's doing and runs harder.
        const close = gap < 130;
        let v = Math.max(150, Math.min(close ? 380 : 300, 200 + (250 - gap) * 1.4));
        if (boss.act) {
          const A = ACTS[boss.act.k];
          if (close) boss.act.t0 -= dt;
          const e = clock - boss.act.t0;
          v *= close ? Math.max(A.slow, 0.7) : A.slow;
          if (!boss.act.fired && e >= A.at) {
            boss.act.fired = true;
            fire(boss.act.k);
          }
          if (e >= A.dur) boss.act = null;
        }
        if (T < 900) v *= 0.7;
        const step = v * s;
        boss.x += step;
        boss.d += step;
        boss.y = bossGround(boss.x);
        const ev = EVENTS[next];
        if (ev && boss.x >= ev.at && !boss.act) {
          boss.act = { k: ev.k, t0: clock, fired: false };
          next++;
        }
        // Never caught: he's always a stride ahead of you.
        boss.x = Math.max(boss.x, me.x + 30);
        if (boss.x > BM.DOOR + 160) boss.out = true;
        if (ph === 'go' && gap > LOSE_GAP && !boss.out) loseHim();
      }

      // ---------- The props ----------
      const c = P.cask;
      if (c.state === 'roll') {
        c.x += c.vx * s;
        c.a += (c.vx / 14) * s;
        if (c.x <= CASK_REST) {
          Object.assign(c, { x: CASK_REST, state: 'rest' });
          play('thud');
          K.kick(0.08);
        }
        const over = Math.abs(me.x - c.x) < 16;
        if (over && me.y > -26) danger(true, c.x - 20);
        else if (over && !me.ground && me.y > -70) slowMo(0.45, 300);
      }
      const sh = P.shelf;
      if (sh.state === 'fall') {
        sh.v -= 9 * s;
        sh.ang += sh.v * s;
        if (sh.ang < -0.7 && me.x > SHELF_PX - PR.SHELF_H && me.x < SHELF_PX && me.y > -50) danger(true, SHELF_PX + 20);
        if (sh.ang <= -Math.PI / 2) {
          Object.assign(sh, { ang: -Math.PI / 2, state: 'down' });
          play('crash');
          play('glass');
          K.kick(0.3);
          for (const c2 of ['rgba(168,58,36,.95)', 'rgba(200,106,42,.95)', 'rgba(106,138,42,.95)']) bits.burst('drop', SHELF_PX - 48, -24, 8, { v: 160, life: 1100, c: c2, floor: -1 });
          bits.burst('shard', SHELF_PX - 48, -20, 16, { v: 170, life: 1100, floor: -1, w: 80 });
          decals.push({ x: SHELF_PX - 60, w: 30, c: 'rgba(120,40,24,.55)', seed: 11 }, { x: SHELF_PX - 20, w: 20, c: 'rgba(160,110,30,.5)', seed: 12 });
        }
      }
      const D = P.doors;
      D.w += (-46 * D.th - 2.4 * D.w) * s;
      D.th = Math.max(-1.45, Math.min(1.45, D.th + D.w * s));
      if (Math.abs(D.th) < 0.05 && Math.abs(D.w) > 3) play('door');
      P.pans.sv += (-50 * P.pans.sw - 3 * P.pans.sv) * s;
      P.pans.sw += P.pans.sv * s;
      for (const [x, v] of [[me.x, me.vx], [boss.x, 240]]) {
        if (Math.abs(x - STRIP_X) < 18) for (const [i, st] of P.strips.entries()) st.d += (Math.sign(v) * clamp01(1 - Math.abs(x - STRIP_X - (i - 3) * 2.6) / 18) - st.d) * 0.35;
      }
      for (const st of P.strips) {
        st.v += (-60 * st.d - 6 * st.v) * s;
        st.d += st.v * s;
      }
      for (const m of P.meat) {
        if (m.vx) {
          const was = m.vx;
          m.vx += Math.sign(-m.vx) * 120 * s;
          if (Math.sign(m.vx) !== Math.sign(was)) m.vx = 0;
          m.x += m.vx * s;
          if (m.x < RAIL_STOP) {
            m.x = RAIL_STOP;
            m.sv += m.vx * -0.006;
            m.vx = 0;
            play('clank');
          }
        }
        m.sv += (-9 * m.sw - 0.8 * m.sv + m.vx * 0.004) * s;
        m.sw += m.sv * s;
        const hx = m.x + Math.sin(m.sw) * PR.CHAIN;
        if (Math.abs(me.x - hx) < 15 && me.y - 50 < -44) {
          if (Math.abs(m.vx) > 70) danger(true, hx - 20);
          else m.sv += me.vx * 0.0003;
        }
      }
      const cs = P.coat;
      if (cs.state === 'fall') {
        cs.v -= 8 * s;
        cs.ang += cs.v * s;
        if (cs.ang < -0.6 && me.x > COAT_X - PR.COAT_H && me.x < COAT_X && me.y > -40) danger(true, COAT_X + 10);
        if (cs.ang <= -Math.PI / 2 + 0.08) {
          Object.assign(cs, { ang: -Math.PI / 2 + 0.08, state: 'down' });
          play('thud');
        }
      }
      const tb = P.table;
      if (tb.state === 'flip') {
        tb.v -= 7 * s;
        tb.ang += tb.v * s;
        if (tb.ang <= -Math.PI / 2) {
          Object.assign(tb, { ang: -Math.PI / 2, state: 'down' });
          play('heavyland');
          K.kick(0.25);
          bits.burst('puff', TABLE_PX - 16, -4, 5, { v: 50, g: -10, life: 900, s: 0.8, c: '#7a6a5a' });
        }
        if (me.x > TABLE_PX - PR.TABLE_H && me.x < TABLE_PX + 4 && me.y > -70) danger(true, TABLE_PX + 20);
      }
      P.lamp.sv += (-6 * P.lamp.sw - 0.5 * P.lamp.sv) * s;
      P.lamp.sw += P.lamp.sv * s;
      for (const sht of P.sheets) {
        for (const [x, v] of [[me.x, me.vx], [boss.x, 240]]) if (Math.abs(x - sht.x) < sht.w / 2) sht.sv += Math.sign(v) * 0.08 * (Math.abs(v) / 200) * (dt / 16);
        sht.sv += (-14 * sht.sw - 2 * sht.sv) * s;
        sht.sw = Math.max(-1.2, Math.min(1.2, sht.sw + sht.sv * s));
      }
      const ct = P.cart;
      if (ct.vx) {
        const was = ct.vx;
        ct.vx += Math.sign(-ct.vx) * 90 * s;
        if (Math.sign(ct.vx) !== Math.sign(was)) ct.vx = 0;
        ct.x += ct.vx * s;
        ct.roll += (ct.vx / 4) * s;
        for (const [a, b] of SOLIDS) if (ct.x - 27 < b && ct.x + 27 > a && ct.vx < 0 && ct.x > a) {
          ct.x = b + 27;
          ct.vx = 0;
          play('thud');
        }
        const over = Math.abs(me.x - ct.x) < 30;
        if (over && Math.abs(ct.vx) > 60 && me.y > -PR.CART_H) danger(true, ct.x - 30);
        else if (over && !me.ground && Math.abs(ct.vx) > 60) slowMo(0.45, 300);
      }
      const ck = P.clock;
      if (ck.state === 'fall') {
        ck.v -= 9 * s;
        ck.ang += ck.v * s;
        if (ck.ang < -0.6 && me.x > CLOCK_PX - PR.CLOCK_H && me.x < CLOCK_PX && me.y > -30) danger(true, CLOCK_PX + 10);
        if (ck.ang <= -Math.PI / 2) {
          Object.assign(ck, { ang: -Math.PI / 2, state: 'down' });
          play('crash');
          play('chime');
          play('glass');
          K.kick(0.28);
          bits.burst('shard', CLOCK_PX - 40, -14, 14, { v: 150, life: 1000, floor: -1 });
          bits.burst('chip', CLOCK_PX - 40, -14, 10, { v: 140, life: 1000, floor: -1, c: '#4a2a14' });
        }
      }
      const on = jetOn(P, clock);
      if (on > 0.5 && me.x > JET_X[0] && me.x < JET_X[1]) danger(true, JET_X[1] + 10);
      if (on > 0.05 && Math.floor((clock - P.valve.on) / 600) !== Math.floor((clock - dt - P.valve.on) / 600)) play('steam');
      if (gateU(P, clock) >= 1 && !P.gate.slammed) {
        P.gate.slammed = true;
        play('gateslam');
        K.kick(0.32);
      }
      if (P.gate.pull > -1e6 && me.dash > 0 && Math.abs(me.x - BM.GATE_X) < 14 && gateU(P, clock) > 0.55) slowMo(0.3, 440);
      const pour = pouring(P, clock);
      if (pour > 0.3 && Math.abs(me.x - CHUTE_X) < 13 && me.y > -150) danger(true, CHUTE_X + 20);
      if (P.fire) {
        const e = clock - P.fire.t0;
        if (e < 4200 && Math.abs(me.x - P.fire.x) < 26 && me.y > -40) danger(true, P.fire.x + 30);
        if (e > 5200) P.fire = null;
      }
      if (P.wc.open < -1e8 + 1 && boss.x > WC[0] - 300) {
        P.wc.open = clock;
        play('door');
      }
      // His men see him go past, then see you.
      for (const m of folk) {
        if (m.seen === -1 && boss.x > m.x - 70 && !(m.wc && clock - P.wc.open < 450)) startle(m);
        if (m.seen >= 0 && m.you < 0 && me.x > m.x - 60) {
          m.you = clock;
          m.fx = Math.sign(me.x - m.x) || 1;
        }
      }
      // Your breath in the cold store.
      if (roomAt(me.x).k === 'cold' && clock - breathAt > 760) {
        breathAt = clock;
        bits.add({ k: 'puff', x: me.x + me.f * 9, y: me.y - 44, vx: me.f * 20, vy: -8, g: -10, life: 1000, s: 0.5, c: '#e4ecf4' });
        if (roomAt(boss.x).k === 'cold') bits.add({ k: 'puff', x: boss.x + 9, y: boss.y - 48, vx: 20, vy: -8, g: -10, life: 1000, s: 0.5, c: '#e4ecf4' });
      }
      // Snow blowing in at his door once it's open.
      if (P.door.open > -1e6 && Math.random() < dt / 40) bits.add({ k: 'snow', x: BM.DOOR + 10 + Math.random() * 30, y: -100 + Math.random() * 90, vx: -60 - Math.random() * 60, vy: 20, g: 30, life: 1800, s: 1 });
      // What he throws.
      for (let i = hz.length - 1; i >= 0; i--) {
        const b = hz[i];
        if (b.k === 'bottle') {
          b.t += dt;
          const u = Math.min(1, b.t / b.dur);
          b.x = mix(b.x0, b.x1, u);
          b.y = mix(b.y0, b.y1, u) - 80 * Math.sin(u * Math.PI);
          b.a -= 8 * s;
          const close = Math.hypot(b.x - me.x, b.y - (me.y - 22)) < 18;
          const smash = (x, y) => {
            play('glass');
            bits.burst('shard', x, y, 14, { v: 160, g: 700, life: 900, floor: -1 });
            bits.burst('drop', x, y, 16, { v: 120, g: 600, life: 900, floor: -1, c: 'rgba(120,16,28,.9)' });
            decals.push({ x, w: 16, c: 'rgba(90,14,20,.55)', seed: Math.round(x) });
            hz.splice(i, 1);
          };
          if (close && me.dash > 0) slowMo(0.35, 340);
          if (close && me.dash <= 0) {
            hit(b.x + 10);
            smash(b.x, b.y);
          } else if (u >= 1) {
            if (Math.abs(me.x - b.x1) < 18 && Math.abs(me.y - b.y1) < 10) danger(true, b.x1 + 10);
            smash(b.x1, b.y1 - 4);
          }
        } else if (b.k === 'pan' && !b.rest) {
          b.vy += 480 * s;
          b.x += b.vx * s;
          b.y += b.vy * s;
          b.a += 20 * s;
          const ft = topAll(b.x);
          if (b.y > (ft === Infinity ? 0 : ft) - 3) {
            b.rest = true;
            b.y = ft === Infinity ? 0 : ft;
            play('clank');
          }
          const close = Math.abs(me.x - b.x) < 14 && b.y > me.y - 48 && b.y < me.y + 2;
          if (close) danger(true, b.x + 10);
          else if (Math.abs(me.x - b.x) < 14 && !me.ground && b.y > me.y) slowMo(0.45, 300);
        }
      }

      // ---------- Lost him, through his door ----------
      if (ph === 'lost' && T - lost > 1500) {
        reset();
        held = keys;
      }
      if (ph === 'go' && P.door.open > -1e6 && me.x > BM.DOOR + 16) {
        ph = 'out';
        outAt = T;
        play('wind');
      }
      if (ph === 'out' && T - outAt > 1100) {
        finish();
        return 'play';
      }

      // ---------- The camera: ahead of you so he stays in frame, up with the floor you land on; in from the door at the start ----------
      if (me.ground) camFloor += (me.y - camFloor) * (1 - Math.exp(-dtR / 250));
      const gap = boss.x - me.x;
      const lead = me.x + me.f * 30 + 100;
      const tx = mix(lead, (me.x + boss.x) / 2 + 40, boss.out ? 0 : 0.35);
      const punch = T < slow.until ? 0.07 : 0;
      let target = { x: Math.max(BM.L + 330, Math.min(BM.R + 40 - 330, tx)), y: CH_Y + camFloor * 0.9, z: CH_Z - 0.09 * clamp01((gap - 300) / 250) + punch };
      if (T < 1800) {
        const u = easeIO(clamp01(T / 1800));
        target = { x: mix(BM.L + 200, target.x, u), y: mix(-90, target.y, u), z: mix(1.85, target.z, u), roll: mix(-0.02, 0, u) };
      }
      const cm = camF(target, T < 1800 ? 120 : 280, dtR);
      K.camera(g, cm, clock, 0.4);
      for (const p of pics) g.drawImage(p.c, p.box[0], p.box[1], p.box[2], p.box[3]);
      drawBasementLive(g, clock, cm.x);

      // Back plane: the racks' bottles, the washroom door, the pans, the gauge, the valve, the lever, the chute, the cash, the lantern.
      P.bottles.forEach((on2, i) => on2 && PR.drawRackBottle(g, GRABS[i][0], GRABS[i][1]));
      PR.drawWCDoor(g, P.wc.open < -1e8 + 1 ? 0 : easeOut(clamp01((clock - P.wc.open) / 500)));
      PR.drawPans(g, P.pans.taken, P.pans.sw);
      PR.drawGauge(g, P.valve.on > -1e8 + 1 ? clamp01((clock - P.valve.on) / 900) * (1 - clamp01((clock - P.valve.on - 3800) / 2000) * 0.7) : 0.06, clock);
      const actU = (k) => (boss.act?.k === k ? clamp01((clock - boss.act.t0) / ACTS[k].dur) : -1);
      const vu = actU('valve');
      PR.drawValve(g, vu >= 0 ? -vu * TAU * 1.6 : P.valve.on > -1e8 + 1 ? -TAU * 1.6 : 0);
      const lu = actU('lever');
      PR.drawLever(g, lu >= 0 ? easeIO(clamp01((lu - 0.3) / 0.3)) : P.gate.pull > -1e8 + 1 ? 1 : 0);
      const cu = actU('chain');
      PR.drawChute(g, P.chute.open > -1e8 + 1 ? easeOut(clamp01((clock - P.chute.open) / 300)) : 0, cu >= 0 ? bump(clamp01((cu - 0.2) / 0.6)) : 0);
      PR.drawLines(g, LINES[0], LINES[1], clock);
      for (const d of decals) PR.drawDecal(g, d);
      for (const m of folk) drawFolk(g, m);
      // The play plane: the runner, what he knocked over or set going.
      const ro = rugOff(P, clock);
      const ru = P.rug.yank > -1e8 ? clamp01((clock - P.rug.yank) / 520) : 1;
      PR.drawRug(g, RUG[0] + ro, RUG[1] + ro, P.rug.yank > -1e8 ? bump(ru) : 0, mix(RUG[1] + ro, RUG[0] + ro, ru), P.rug.done ? 1 : 0);
      PR.drawCask(g, c.x, -14, c.a, c.state === 'wedged');
      if (c.state !== 'wedged') PR.drawWedge(g, c.wedge, c.wa);
      PR.drawShelf(g, SHELF_PX, sh.ang, sh.state === 'up' || sh.ang > -1.2);
      PR.drawCoatStand(g, COAT_X, cs.ang);
      PR.drawTable(g, TABLE_PX, tb.ang, tb.chips);
      PR.drawCart(g, ct.x, ct.roll);
      PR.drawClock(g, CLOCK_PX, ck.ang, clock, ck.state === 'down');
      PR.drawCoal(g, heapH(P, clock), pour, clock);
      for (const m of P.meat) PR.drawCarcass(g, m.x, m.sw);
      for (const b of hz) {
        if (b.k === 'pan') PR.drawPan(g, b.x, b.y, b.a, b.rest);
        if (b.k === 'bottle') {
          // Its shadow on the floor under it, darker and smaller as it comes down.
          const u = clamp01(b.t / b.dur);
          const ft = topAll(b.x);
          oval(g, `rgba(0,0,0,${(0.15 + 0.4 * u).toFixed(3)})`, b.x, (ft === Infinity ? 0 : ft) - 1, 12 - 6 * u, 2.4 - u);
        }
      }
      rats.draw(g, clock);
      // Him, then you.
      drawBossNow(g);
      if (ph !== 'lost' || T - lost < 400) {
        const ft = topAll(me.x);
        footShadow(g, me.x, ft === Infinity ? 0 : ft, 16, Math.max(0, (ft === Infinity ? 0 : ft) - me.y));
        game.draw(g, me, clock, clock - hitAt);
      }
      // In front: the doors, the strips, the sheets, the gate, the steam, the fire, the bottles in the air, his door.
      PR.drawSwingDoors(g, KDOOR, D.th);
      PR.drawStrips(g, STRIP_X, P.strips);
      for (const sht of P.sheets) PR.drawSheet(g, sht, clock);
      PR.drawGate(g, BM.GATE_X, gateU(P, clock));
      PR.drawSteam(g, on, clock);
      if (P.fire) PR.drawFire(g, P.fire.x, 46, clock, Math.min(1, (clock - P.fire.t0) / 200, (5200 - (clock - P.fire.t0)) / 1000));
      for (const b of hz) if (b.k === 'bottle') PR.drawBottle(g, b.x, b.y, b.a);
      PR.drawEndDoor(g, BM.DOOR, P.door.open > -1e8 + 1 ? easeOut(clamp01((clock - P.door.open) / 380)) : 0);
      bits.draw(g);
      // Your rounds: a hot streak, gone in a blink.
      for (const sh2 of shots) {
        const e = clock - sh2.t0;
        if (e > 110) continue;
        const a = 1 - e / 110;
        line(g, `rgba(255,236,190,${(0.85 * a).toFixed(3)})`, 1.2, [[sh2.x0, sh2.y0], [sh2.x1, sh2.y0]]);
      }
      shots = shots.filter((sh2) => clock - sh2.t0 < 200);
      drawBasementOver(g, clock, cm.x);

      // ---------- The light: the room's map over everything, then what gives light ----------
      drawBasementLight(g);
      drawBasementGlow(g, clock, cm.x);
      if (Math.abs(cm.x - 4200) < 700) {
        PR.drawGreenLamp(g, P.lamp.sw, clock);
        const [lx, ly] = PR.greenLampAt(P.lamp.sw);
        lampBeam(g, lx, ly + 8, -ly - 8, 0.11, clock, -P.lamp.sw, 1.2);
        light(g, '210,240,180', lx + Math.sin(P.lamp.sw) * 30, -34, 70, 0.08, 18);
      }
      if (P.lantern === 'hung') PR.drawLantern(g, LANTERN[0], LANTERN[1], clock, true);
      if (boss.lantern && !boss.out) {
        const { f, reach } = bossBodyNow();
        if (reach) light(g, '255,190,110', boss.x + f * reach[1][0], boss.y + reach[1][1] + 9, 90, 0.18);
      }
      if (P.fire) {
        const e = clock - P.fire.t0;
        const a = Math.min(1, e / 200, (5200 - e) / 1000);
        const fl = 0.8 + 0.2 * Math.sin(clock / 60) * Math.sin(clock / 23);
        light(g, '255,150,60', P.fire.x, -24, 150, 0.3 * a * fl, 90);
        light(g, '255,200,120', P.fire.x, -12, 40, 0.5 * a * fl);
      }
      if (Math.abs(cm.x - FIREBOX[0]) < 700) {
        const fl = 0.75 + 0.25 * Math.sin(clock / 80) * Math.sin(clock / 31);
        light(g, '255,120,40', FIREBOX[0] + 4, FIREBOX[1] - 4, 26, 0.5 * fl, 10);
        light(g, '255,130,50', FIREBOX[0], -10, 120, 0.07 * fl, 30);
      }
      if (P.door.open > -1e6) {
        const u = easeOut(clamp01((clock - P.door.open) / 500));
        light(g, '170,195,240', BM.DOOR - 20, -50, 160, 0.16 * u, 90);
      }
      for (const sh2 of shots) {
        const e = clock - sh2.t0;
        if (e < 70) {
          light(g, '255,214,150', sh2.x0, sh2.y0, 26, 0.9 * (1 - e / 70));
          light(g, '255,200,140', sh2.x0, sh2.y0, 130, 0.14 * (1 - e / 70));
        }
      }
      if (clock - hitAt < 220) light(g, '255,120,90', me.x, me.y - 24, 34, 0.5 * (1 - (clock - hitAt) / 220));
      drawBasementFront(g, cm.x, CH_Y + camFloor * 0.9 - 200);

      // ---------- The finish ----------
      const fadeIn = T < 500 ? 1 - T / 500 : 0;
      const black = ph === 'out' ? clamp01((T - outAt - 300) / 800) : ph === 'lost' ? clamp01((T - lost) / 500) : 0;
      const backIn = ph === 'go' && lost < 0 && pt < 500 && T > 1000 ? 1 - pt / 500 : 0;
      const flash = ph === 'out' ? 0.35 * bump(clamp01((T - outAt) / 600)) : 0;
      K.post(g, view, { black: Math.max(fadeIn, black, backIn), bars: 1, vig: 0.62, grain: 0.04, flash, flashRgb: '210,225,255' });
      const py = view.t + view.h * 0.2;
      if (ph === 'lost') subtitle(g, view, name || 'You', 'Lost him.', T - lost - 300, 1200);
      else if (sub && T - sub.at < sub.dur) subtitle(g, view, THE_BOSS, sub.text, T - sub.at, sub.dur);
      if (ph === 'go') {
        const tip = tipFor();
        if (tip) prompt(g, view, tip[0], tip[1], py);
      }
      return 'play';
    },
    skip: () => finish(),
    // For the node test: where everyone is.
    state: () => ({ me: Math.round(me.x), my: Math.round(me.y), boss: Math.round(boss.x), ph, cp, act: boss.act?.k ?? '', hit: hitAt }),
    playing: () => ph === 'go',
    pad: () => ph === 'go',
    holdMoves: () => false,
    close() {},
  };
  // What to press now, for what's coming at you: [keys, alpha] or null.
  function tipFor() {
    const dash = PHONE ? [['', 'Dash through']] : [['Shift', 'Dash through']];
    const jump = PHONE ? [['', 'Jump']] : [['Space', 'Jump']];
    const twice = PHONE ? [['', 'Jump twice']] : [['Space', 'Jump'], ['Space', 'Again']];
    if (T < 4200) return [PHONE ? [['', 'After him']] : [['A D', 'Run'], ['Space', 'Jump'], ['Shift', 'Dash']], Math.min(1, T / 400, (4200 - T) / 400)];
    const ahead = (x, w = 280) => x > me.x && x < me.x + w;
    if (clock - blockedAt < 700) return [twice, 1];
    if (P.cask.state === 'roll' && ahead(P.cask.x, 320)) return [jump, 1];
    if (hz.some((b) => b.k === 'bottle')) return [PHONE ? [['', 'Dodge or dash']] : [['A D', 'Dodge'], ['Shift', 'Dash through']], 1];
    if (hz.some((b) => b.k === 'pan' && !b.rest && ahead(b.x, 360))) return [jump, 1];
    if (ahead(KDOOR, 240) && P.doors.w !== 0 && Math.abs(P.doors.th) > 0.1) return [dash, 1];
    if (P.meat.some((m) => Math.abs(m.vx) > 70 && ahead(m.x, 360))) return [dash, 1];
    if (boss.act?.k === 'rug' && me.x > RUG[0] - 120 && me.x < RUG[1]) return [jump, 1];
    if (P.table.state !== 'up' && ahead(TABLE_PX, 300)) return [twice, 1];
    if (Math.abs(P.cart.vx) > 60 && ahead(P.cart.x, 340)) return [jump, 1];
    if (jetOn(P, clock) > 0.1 && ahead(JET_X[0], 300)) return [dash, 1];
    if (P.gate.pull > -1e6 && !P.gate.slammed && ahead(BM.GATE_X, 320)) return [dash, 1];
    if (pouring(P, clock) > 0 && ahead(CHUTE_X, 300)) return [dash, 1];
    if (P.fire && clock - P.fire.t0 < 4200 && ahead(P.fire.x, 300)) return [dash, 1];
    return null;
  }
}
