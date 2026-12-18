// Rods' entrance, "The Fishery". Nov 28 (Adrian): you drop onto the water and land on a boat, Rods is there in the other, then the water
// sinks and shows the fight's floors. Nov 29: opens in the drain shaft under Area 11's cave-in (his: see the Sniper knocked down).
// Nov 30 rebuild (Adrian: the keg attack "suddenly is bad, not that cool", make it epic like the other bosses'): the basin is flooded to
// the vault, no floor showing; you plunge in, and under the water Rods' hook comes for you again and again: Shift dodges it (three), a
// miss bites your coat, drags you, you tear free and that hook comes again. Then you surface by his boat; he says nothing (his call),
// turns and pulls the sluice; a whirlpool takes you, you catch the empty boat and climb in, and the Fishery comes up out of the water.
// The roof is higher for it (fishery.js `nearArch`). His: the beats above, the dodge by Shift, the retry, silence till the face-off.
// Mine, unseen: every shot, timing, place and effect.
// Dec 1, "Deep Water" (Adrian: swimming up by his boat made you "a sitting duck"; his pick of three, breath shown on you only): water
// stops a bullet within a few feet, so deep is the only safe place. Rods can't shoot you, so he hooks you; you keep low in the drowned
// Fishery's cover and never go up; your air runs out and you take one breath from what's trapped under the stall's roof; he can't get you
// down there, so he drains the basin, and the drain's pull is what finally drives you up.
//  shaft      0-2.96 s as before (the walls, the pipe), then straight down out of its open foot (Dec 1: grate gone), a dip through black.
//  FALL       out of the shaft, a long drop past the vault into the water.
//  PLUNGE     under: a hit-stop, bubbles, you turn upright and sink beside the stall; the camera goes under with you.
//  SHOTS      he leans over his bow and fires down twice at your bubbles: each round punches in, slows in a cone of bubbles and dies a
//             few feet down; the second sinks, turning, past your face. You go deep, under the jetty's deck.
//  HOOKS      four asks, each slowed as it reaches you while the Shift prompt shows; the film waits on you. A weighted hook sunk past
//             the jetty's end and dragged along the bed under it (you go flat to the bed); you cross the open water to the cage
//             staging and he drops one straight on you (you roll in under the staging); the miss whipped back up from below.
//  AIR        out of breath: the bubbles off you thin to nothing, a last one goes, your treading turns ragged, a heartbeat. You swim to
//             the stall and put your head up into the air trapped under its roof: one breath.
//  ANCHOR     he's hauled the old anchor off the jetty and swings it through the stall at you (you drop under it); it smashes the
//             stall's post, the trapped air goes up in one rush, it drops to the bed.
//  LINE       J: you grab his slack line and pull. He's dragged to the end of his bow and nearly goes over; he catches himself and
//             yanks it out of your hands; you're thrown back down under the jetty.
//  HIDE       you keep still in the dark under the deck; he stares down at the water, then turns.
//  TURN-CLUNK he walks to the sluice chain at his stern and yanks it; a clunk deep in the culvert.
//  PULL-HAUL  the drain drags you out from under the jetty along the bed; you kick up out of its pull, break the surface in the
//             whirlpool, under once, flung out along the surface to the empty boat's stern; you climb in.
//  DRAIN      the water goes out: the gantry, hoist and jib first, then the stall, cages and rack, then the jetty, each pouring off its
//             edges; fish flapping on the jetty; both boats ground. Up, to your spots, his card, his face-off lines (Adrian's wording).
// Dec 4, "The Searchlight" (his pick), then the rocks and the shark (his picks, same day): after the shots, LAMP (his hat lamp), DIVE to
// rock A, GO1 (hold Left to rock B once the beam has passed), the struck hook (Shift), AIR and the stall's breath, the snag (J cuts his
// line), back to rock B; he pulls the culvert gate's chain at his stern; the silt stirs, his beam finds one eye, the whole fish slides past
// close over your rock and turns away; GO2 (hold Left to rock C while it's turned); it CHARGEs, over you into the cage staging; you cross
// in its silt to your boat's hull; it comes up after your legs at the stern (the SNAP); the sluice, the water out (it goes down to the sump,
// its fin circling), over your own boat's far end. The anchor beat and "stay flat" are gone. A missed go: caught (the hook, or the shark),
// the beat rewinds. Mine, unseen: every shot, time, place and number.
// Under the water you swim a little in front of the drowned floors (z `ZS`), so you never pass through them; you join the play line as you
// surface.
import { sprite, stamp, stampHero } from './heroes.js';
import { play, setSong, setSongLevel, setUnderwater } from './audio.js';
import { canvas, clamp01, mix, glow, light, vgrad, waterRim, waterGlints, PHONE, ringPrompt, missCard, yellowArrow } from './paint.js';
import { VY, onPlane, pr, sOf, yAt } from './depth.js';
import { drawShark, SHARK_SIZE } from './shark.js';
import { BOAT_FREE, FLOOD_FROM, MAPS } from './sim.js';
import { addRodsStates, rodTipOf, rodsHand } from './rods.js';

// Not from fishery.js: importing the arena's art here closed an import loop through rootwater.js (entrance.js loads early).
const GROTTO = MAPS.find((m) => m.name === 'Harry’s Grotto');
const BOATS = GROTTO.platforms.filter((p) => p.boat);
// Everything that comes up out of the water as it goes (the boats ride it).
const FLOORS = GROTTO.platforms.filter((p) => !p.boat);
const JETTY = FLOORS.find((p) => p.y === 345);
const WATER_Y = FLOOD_FROM;
// Where the water stands when you drop in: over every floor, up near the vault. fishery.js paints every wet thing's mark here.
export const HIGH = 160;

const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) * (1 - u);
const span = (t, a, b) => clamp01((t - a) / (b - a));
const win = (t, a, b, e) => ease(clamp01((t - a) / e)) * (1 - ease(clamp01((t - b) / e)));
const TAU = Math.PI * 2;
// Dec 4, "The Searchlight" (Adrian: the hooks "unreal", the anchor weightless, the swim "so fast and un intentional", the water "so weird",
// the hook-to-hook play "boring"; keep the Sniper away from Rods, on to his own boat). His pick of three: Rods' hat lamp sweeps the water
// and each beat asks for something different. Dec 4, later (Adrian: "i dont like the way he flats down", "add a big rock and you can hide
// there, and from there to another", "were also adding a shark"; his picks: Rods' pet, out of the dark, go when it's clear): you go rock to
// rock along a bed full of the sewer's growth, holding Left when the way is clear; Shift as his weighted hook is struck at you; J to cut his
// line when a hook takes your coat; then he lets his shark out of the culvert, and you go for the last rock when it turns away. Every beat
// leaves you further left, toward the empty boat. Mine, unseen: every place, time and number below. Dec 5 (Adrian): the shark smaller and
// slower; hiding is held (Down/S while the beam crosses your rock, the shark passes over, it charges; let go and you're seen); no breath
// in the stall, you hold it till you come up at your boat (the gasp there). Mine: the three hide windows, the hook taking your coat by
// the rock instead of out of the stall, the shark's 150 and timings.
// Film ms before the shaft's offset `O`. The drain's end comes from the water.
const T0 = {
  BURST: 1100, FALL: [1100, 1720], PLUNGE: 1720, SINK0: [1720, 2700], SHOTS: [2700, 4300], FIRE: [3000, 3520],
  // His hat lamp comes on; you go down behind the first rock; the beam comes along the bed from the left, over your rock, on to the right.
  LAMP: 4250, DIVE: [4450, 6000], SWEEP1: [5600, 8300],
  // Hide: hold Down while the beam crosses your rock (Dec 5, Adrian). Go: asked once it's past, judged till it swings back (his hook
  // comes down where he last saw your bubbles).
  HIDE1: [6700, 7500], GO1: [7500, 9200],
  // Behind the second rock: he drops a weighted hook by it, it lies, he strikes it up through you.
  C2: 9700, SINK2: [9700, 10900], HIT2: 11500,
  // Low by the rock's end, he casts at your bubbles; his hook hangs by you; you shift along the bed into it and it takes your coat. No
  // breath in the stall any more (Dec 5, Adrian): you hold it till you come up at your boat.
  C3: 12300, SINK3: [12300, 12950], LEAVE: [13200, 13850], SNAG: 13850,
  // J before you're hauled up through the surface: the cut. The film goes on from CUT.
  CUT: 15550,
};
// Dec 5 (Adrian: "make rods kinda rowing from left goin to right, and then he is facing right, and then exclamation point above his head
// when you fell and looks at you, and some delays before he started shooting"): his boat rows in from the left as you fall (ROW, its
// glide done by GLIDE), the splash, "!" (SEE), he turns to the water (LOOK) and only then leans out and fires. Everything from his shots
// on comes NOTICE later; your sink takes that much longer. Mine: the times, the 150 he rows.
const NOTICE = 1400;
for (const [k, v] of Object.entries(T0)) if (!['BURST', 'FALL', 'PLUNGE', 'SINK0'].includes(k)) T0[k] = Array.isArray(v) ? v.map((x) => x + NOTICE) : v + NOTICE;
T0.SINK0[1] += NOTICE;
Object.assign(T0, { ROW: [800, 1900], GLIDE: 2700, SEE: 1900, LOOK: 2350 });
// Dec 5 (Adrian: after the dodge "suddenly another hook comes out which is too fast and unreal"): after his strike misses he reels in,
// looks, takes his time; his next cast and everything after it come BREATH later.
const BREATH = 2200;
for (const k of ['C3', 'SINK3', 'LEAVE', 'SNAG', 'CUT']) T0[k] = Array.isArray(T0[k]) ? T0[k].map((x) => x + BREATH) : T0[k] + BREATH;
const ROW_D = 150;
const STROKE = 640;
// The big rocks on the bed, each [x, half width, height]: you crouch behind one, then the next. Left of each is where you hide.
const ROCKS = [[528, 40, 24], [404, 52, 27], [306, 31, 22]];
const RA = [ROCKS[0][0] - 4, 476];
const RB = [ROCKS[1][0] - 4, 476];
const RC = [ROCKS[2][0] - 2, 476];
// The cage staging's near face (the shark goes into it), and the culvert it comes out of (the right wall, under the water).
const CAGE_X = 281;
const GATE = { x: 900, w: 92, top: 368 };
// The shark's length (world units on the play line); where its eye is when his lamp finds it; how near it comes over your rock (depth).
// Dec 5 (Adrian: too big, too fast): 210 to 150, its close pass less close, every move of it slower.
const SHARK_S = SHARK_SIZE;
const EYE_AT = [612, 424];
const ZN = -220;
{
  const C = T0.CUT;
  Object.assign(T0, {
    // The line parts: you drop back and down behind the second rock; he staggers, goes to his stern, pulls the culvert's gate chain, comes back.
    DROP: [C, C + 600], SWIM4: [C + 450, C + 2300], STERN: [C + 900, C + 1500], GYANK: C + 1700, GATE: [C + 1900, C + 3600], BOW: [C + 2000, C + 2700],
    // Silence; the silt stirs; his beam swings past and finds one eye; the whole fish slides through it over your rock; it turns away.
    STIR: C + 3900, EYE: C + 4700, PASS: [C + 5100, C + 7900], AWAY: [C + 7900, C + 9400],
    // Go for the last rock while it's turned away; it comes back for you and goes into the staging (hold Down as it passes over).
    GO2: [C + 8900, C + 11200], CHARGE: [C + 11200, C + 13000],
  });
  T0.IMPACT = T0.CHARGE[1];
  const I = T0.IMPACT;
  Object.assign(T0, {
    // In the silt it threw up you cross to under your own boat and up over its stern; it comes up after you and takes the water where your
    // legs were. He gives up the lamp and goes to the sluice chain: the water goes out, his fish with it down into the sump.
    CROSS: [I + 300, I + 2700], SWEEP2: [I + 1200, I + 3200], HOLD: [I + 2700, I + 3400], HAUL: [I + 3500, I + 4300], SNAP: I + 4250,
    LAMPOFF: I + 5300, TURN: I + 5500, STEP: [I + 5600, I + 6200], YANK: I + 6400, CLUNK: I + 6700, DRAIN: [I + 7000, I + 14600],
  });
}
const g16 = (u) => ease(u) ** 1.6;
const START0 = HIGH;
const timeOfLevel0 = (y) => {
  const u = clamp01((y - START0) / (WATER_Y - START0));
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 24; k++) {
    const m = (lo + hi) / 2;
    if (g16(m) < u) lo = m;
    else hi = m;
  }
  return mix(T0.DRAIN[0], T0.DRAIN[1], lo);
};
{
  // In your boat you stay down while the water goes; once it's down you get up and walk to your spot.
  Object.assign(T0, { UP: [T0.DRAIN[1] - 2600, T0.DRAIN[1] - 2000] });
  Object.assign(T0, { WALK: [T0.UP[1] + 100, T0.UP[1] + 900] });
  const end = Math.max(T0.WALK[1], T0.DRAIN[1]) + 100;
  Object.assign(T0, { CARD: end, OFF: end + 1500, DONE: end + 1800 });
}
// The shaft in front of it all (Nov 29): its beats, and how much later everything from the grate on now comes.
const SH = { IN: 160, HIT1: 820, HIT2: 1560, HIT3: 2260, GRATE: 2960 };
const SWITCH = SH.GRATE + 1;
const O = SH.GRATE + 40 - T0.BURST;
const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => x + O) : v + O]));
const START = HIGH;
// You come down the shaft and out of its foot in the vault's crown; you sink to beside the stall (`SANK`), where his rounds die.
const DROP_X = 480;
const SANK = [560, 330];
const TOP = -210;
// How far in front of the play line you swim under the water (the near arch is at -60, the floors' fronts at -16).
const ZS = -40;
// Kicked clear of the struck hook, past the second rock's left end.
const DB = [RB[0] - 40, 476];
// The silt bed's top under the flood (feet at 476 are a little sunk in).
const BED = 479;
// His second hook: in at E2, down to lie by you (B2), struck up at E2 through where you crouch.
const E2 = [RB[0] - 14, 160];
const B2 = [RB[0] - 8, 484];
// The old anchor lying on its side on the jetty (a weight he keeps there; it doesn't move now).
const A0 = [JETTY.x + JETTY.w - 16, 335];
// His third: in at E3, hung on its sinker just left of you (HANG3); you shift along the bed into it (LEAVE3); dragged up toward E3.
const E3 = [DB[0] - 18, 160];
const LEAVE3 = [DB[0] - 22, 468];
const HANG3 = [LEAVE3[0] + 4, LEAVE3[1] - 30];
const DRAG_TO = [DB[0] - 14, 300];
// Under your boat's hull, in its shadow; holding its far end as the water goes. You kneel, once in, where the fight starts you (`mx`).
// Dec 10: from the boats, since the Fishery was squeezed in (sim.js).
const HULL = [BOATS[0].x + 45, 232];
const HOLD_X = BOATS[0].x - 10;
// Rods on his bow, then at the sluice chain at his stern, which is where the fight starts him (campaign.js `start.boss`).
const R0 = BOATS[1].x + 107;
const R1 = BOATS[1].x + 145;
const CHAIN_X = R1 + 18;
const RIM = '#bfe6dc';
const INKC = '#0b0a0a';
const RUSTC = '#7a4a2c';
const POOL = ['#5f9a90', '#173f3c', '#061716', '#020808'];
// The asks: how slow the film runs while one asks, and the bite's drag-and-tear (real ms).
const DEV_Q = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search);
const DEV_AT = DEV_Q.has('at') ? +DEV_Q.get('at') : null;
const DEV_HOLD = DEV_Q.has('hold');
const SLOW = 0.25;
const CAUGHT_MS = 1350;
// Your air: full as you go in, near none as you come up at your boat's far end (HOLD), full again after it.
const airAt = (t) => (t >= T.HOLD[1] ? span(t, T.HOLD[1] + 200, T.HOLD[1] + 900) : 1 - span(t, T.PLUNGE, T.HOLD[1]) ** 1.4);
// His rounds: where each comes from (his muzzle as he leans out over his bow), goes in, dies (a few feet down, short of you: the
// second closer), then sinks, turning. Film ms from its shot.
const MUZ = [700, 118];
const ROUNDS = T.FIRE.map((at, i) => {
  const aim = [SANK[0] - 4 + i * 8, SANK[1] - 40];
  const d = Math.hypot(aim[0] - MUZ[0], aim[1] - MUZ[1]);
  const dir = [(aim[0] - MUZ[0]) / d, (aim[1] - MUZ[1]) / d];
  const inAt = (START - MUZ[1]) / dir[1];
  const IN = [MUZ[0] + dir[0] * inAt, START];
  const stop = d - (i ? 26 : 62);
  return { at, dir, IN, run: stop - inAt, STOP: [MUZ[0] + dir[0] * stop, MUZ[1] + dir[1] * stop], a: Math.atan2(dir[1], dir[0]) };
});
const roundAt = (r, t) => {
  const s = t - r.at;
  if (s < 0 || s > 2600) return null;
  const air = 38;
  if (s < air) {
    const u = s / air;
    return { x: mix(MUZ[0], r.IN[0], u), y: mix(MUZ[1], r.IN[1], u), a: r.a, v: 1, wet: false };
  }
  // Under: it slows hard (a few feet of water stops it), then drifts down, turning.
  const k = 1 - Math.exp(-(s - air) / 70);
  if (k < 0.985) return { x: r.IN[0] + r.dir[0] * r.run * k, y: r.IN[1] + r.dir[1] * r.run * k, a: r.a, v: 1 - k, wet: true };
  const w = s - air - 300;
  return { x: r.STOP[0] + Math.sin(w / 260) * 3, y: r.STOP[1] + Math.max(0, w) * 0.05, a: r.a + Math.max(0, w) / 240, v: 0, wet: true };
};
// The four asks in order: what it wants, when it starts asking, the window it's judged over, and where a miss sends the film back to.
// A hide asks from `ask`, slowed till you hold Down; let go between `on` and `off` and you're seen (the beam) or hit (the shark).
const ASKS = [
  { k: 'hide1', ask: T.HIDE1[0] - 800, on: T.HIDE1[0], off: T.HIDE1[1], re: T.HIDE1[0] - 1100 },
  { k: 'go1', ask: T.GO1[0], on: T.GO1[0], off: T.GO1[1], re: T.GO1[0] },
  { k: 'dodge', ask: T.HIT2 - 520, on: T.HIT2 - 520, off: T.HIT2, re: T.SINK2[1] },
  { k: 'cut', ask: T.SNAG, on: T.SNAG, off: T.CUT, re: T.LEAVE[0] },
  { k: 'hide2', ask: T.PASS[0] - 1000, on: T.PASS[0] - 200, off: T.PASS[1] - 800, re: T.PASS[0] - 1300 },
  { k: 'go2', ask: T.GO2[0], on: T.GO2[0], off: T.GO2[1], re: T.GO2[0] - 400 },
  { k: 'hide3', ask: T.CHARGE[0], on: T.CHARGE[0] + 800, off: T.IMPACT, re: T.CHARGE[0] },
  // Dec 5 (Adrian: "for the swim up on the bow, let him hold W"): across to under your boat, then up to its end; only while W is held.
  { k: 'up1', ask: T.CROSS[0], on: T.CROSS[0], off: T.CROSS[1], re: T.CROSS[0] },
  { k: 'up2', ask: T.HOLD[0], on: T.HOLD[0], off: T.HOLD[1], re: T.HOLD[0] },
];
const K = Object.fromEntries(ASKS.map((a, i) => [a.k, i]));
const isGo = (k) => k === 'go1' || k === 'go2';
const isHide = (k) => k.startsWith('hide');
const isUp = (k) => k.startsWith('up');
// The cut (Dec 5, Adrian: "tap by alot, like 5 times, and theres a time limit"): J five times while he hauls you up; the film at half
// speed while it asks. Without W held the swim up all but stops (UP_CREEP).
const CUTS = 5;
const CUT_SLOW = 0.5;
const UP_CREEP = 0.08;
// What a miss there brings: the shark, or his hook.
const bySharks = (k) => k === 'go2' || k === 'hide2' || k === 'hide3';
// Dec 5 (Adrian: players don't know when to dodge, hold A or hide; "if he failed make it clear"): each ask's key and word in its ring
// (film.js `ringPrompt`), and what a miss says. Words mine.
const PRESS = PHONE ? { S: 'Hold down', A: 'Hold left', W: 'Hold Jump', Shift: 'Tap Dash', J: 'Tap Shoot' } : { S: 'Hold S', A: 'Hold A', W: 'Hold W', Shift: 'Press Shift', J: 'Press J' };
const SAY = {
  hide1: ['S', 'HOLD', 'Seen', 'till the light has passed'],
  go1: ['A', 'HOLD', 'Too slow', 'the moment the light has passed'],
  dodge: ['Shift', 'DASH', 'Hooked', 'while the ring fills'],
  cut: ['J', 'CUT', 'Hauled up', 'five times before he hauls you up'],
  hide2: ['S', 'HOLD', 'Caught', 'till it has gone over'],
  go2: ['A', 'HOLD', 'Too slow', 'the moment it turns away'],
  hide3: ['S', 'HOLD', 'Caught', 'till it has gone by'],
  up1: ['W', 'SWIM UP', '', ''],
  up2: ['W', 'SWIM UP', '', ''],
};
const MISS_SHOW = 2800;
// How long Left must be held to reach the next rock (film ms; the film runs at half speed while it asks).
const SWIM_MS = 900;

// The film's clock: raw ms in, film ms out. Held on the shaft's hits and the plunge, slowed as you clear the grate and as you go under.
// From the asks on it runs at 1, so their own slowing and rewinding (`lag`) are plain film ms.
const STEP = 4;
const HOLDS = [[SH.HIT1, 90], [SH.HIT2, 140], [SH.HIT3, 70], [T.PLUNGE, 110]];
const rate = (t) => {
  const pipe = t >= SH.HIT2 && t < SH.HIT2 + 700 ? mix(0.36, 1, ease(span(t, SH.HIT2, SH.HIT2 + 700))) : 1;
  const fall = 1 - 0.55 * win(t, T.FALL[0] + 40, T.FALL[0] + 420, 140);
  const under = t >= T.PLUNGE && t < T.PLUNGE + 700 ? mix(0.32, 1, ease(span(t, T.PLUNGE, T.PLUNGE + 700))) : 1;
  return pipe * fall * under;
};
const CLOCK = (() => {
  const out = [0];
  let t = 0;
  let hold = 0;
  let h = 0;
  while (t < T.DONE) {
    if (hold > 0) hold -= STEP;
    else {
      t += STEP * rate(t);
      if (h < HOLDS.length && t >= HOLDS[h][0]) [t, hold, h] = [HOLDS[h][0], HOLDS[h][1], h + 1];
    }
    out.push(Math.min(t, T.DONE));
  }
  return out;
})();
const RAW_DONE = (CLOCK.length - 1) * STEP;
function clock(raw) {
  const i = Math.max(0, raw / STEP);
  const a = Math.floor(i);
  if (a >= CLOCK.length - 1) return T.DONE;
  return mix(CLOCK[a], CLOCK[a + 1], i - a);
}
// The raw ms at which the film reaches film ms t (for a skip that lands on the asks).
function rawOf(t) {
  let lo = 0;
  let hi = CLOCK.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (CLOCK[m] < t) lo = m + 1;
    else hi = m;
  }
  return lo * STEP;
}

// The camera's spring (raid.js's): starts gently, travels, settles without overshoot.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0 };
  return (target, tau, dt) => {
    if (!c) c = { ...target };
    const s = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const k of ['x', 'y', 'z']) {
      v[k] += (w * w * (target[k] - c[k]) - 2 * w * v[k]) * s;
      c[k] += v[k] * s;
    }
    return { ...c };
  };
}

// ---------- The drain shaft under Area 11's cave-in (Nov 29) ----------
// A brick shaft seen with its near wall cut away, as every 2.5D floor is: the back wall at SB_Z, the two side walls' inner faces running
// back to it, the walls' cut ends at SF_Z framing it. Its vanishing point is the camera's own middle, so it moves in depth as the camera
// rides down. Lamplight comes in warm through the broken floor at the top, the basin's cold light up through the grate at the foot,
// black between. Everything big is baked once (while the film is still black) and stamped; only the hits, the pipe and the grate live.
const SX = DROP_X;
const SW = 74;
const SL = SX - SW;
const SR = SX + SW;
const S_TOP = -1800;
const S_GRATE = -430;
const SB_Z = 520;
const SF_Z = -36;
const S_Y0 = S_TOP - 300;
const S_Y1 = S_GRATE + 160;
const SIDE_U = 180;
// The side walls' faces start this far behind the near walls' ragged edges, so a brick that stands back shows wall behind it.
const LIP = 10;
// Caged lamps on the back wall, one by each hit.
const LAMPS = [[SX + 44, -1486], [SX - 46, -1118], [SX + 42, -806], [SX - 40, -1730]];
const BODY = 11;
// Where you are at each beat [film ms, x, y, turn so far]: off the walls' corners, the turns reversing on each hit.
const PATH = [
  [SH.IN, SX + 26, -1800, 0.3],
  [SH.HIT1, SL + BODY, -1450, -2.5],
  [SH.HIT2, SR - BODY, -1090, 1.4],
  [SH.HIT3, SL + BODY, -770, -3.3],
  [SH.GRATE, SX + 3, S_GRATE + 60, -6.1],
];
// The iron pipe's stub out of the back wall that you go through on the second hit.
const PIPE = { x: SR - 24, y: -1112 };
const hs = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vn2 = (x, y) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  return mix(mix(hs(ix, iy), hs(ix + 1, iy), ux), mix(hs(ix, iy + 1), hs(ix + 1, iy + 1), ux), uy);
};
const SBR = [[58, 30, 21], [92, 50, 34], [124, 72, 48], [150, 100, 70]];
const rgbOf = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a})`;
const blendC = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// Area 11's drains' brick, painted (the same courses and tones, big patches of damp and soot so no small pattern rules it).
function bricks(g, xa, xb, ya, yb, seed) {
  const BW = 28;
  const BH = 10;
  g.fillStyle = '#2b211b';
  g.fillRect(xa, ya, xb - xa, yb - ya);
  for (let row = Math.floor((ya + 4000) / BH), y = row * BH - 4000; y < yb; row++, y += BH) {
    const off = (row % 2 ? BW / 2 : 0) + (hs(row, seed) - 0.5) * 3;
    for (let x = Math.floor((xa - off) / BW) * BW + off - BW; x < xb + BW; x += BW) {
      const big = vn2(x / 230 + seed, y / 300) * 0.65 + vn2(x / 80, y / 110 + seed) * 0.35;
      const sm = hs(Math.round(x / BW) * 7 + row * 131, seed + 3);
      if (sm > 0.97) {
        g.fillStyle = 'rgba(14,9,6,.6)';
        g.fillRect(x + 1, y + 1, BW - 2, BH - 2);
        continue;
      }
      let c = big < 0.5 ? blendC(SBR[1], SBR[0], (0.5 - big) * 1.8) : blendC(SBR[1], SBR[3], (big - 0.5) * 1.4);
      c = blendC(c, sm < 0.5 ? SBR[0] : SBR[2], Math.abs(sm - 0.5) * 0.3);
      c = blendC(c, [26, 30, 20], Math.max(0, vn2(x / 140, y / 500 + 9) - 0.6) * 1.2);
      g.fillStyle = rgbOf(c);
      g.fillRect(x + 1, y + 1, BW - 2, BH - 2);
      g.fillStyle = 'rgba(255,230,200,.07)';
      g.fillRect(x + 1, y + 1, BW - 2, 1);
      g.fillStyle = 'rgba(10,6,4,.28)';
      g.fillRect(x + 1, y + BH - 2, BW - 2, 1);
    }
  }
}
// Slime and wet down a wall, in long runs from the courses where water gets through.
function streaks(g, xa, xb, ya, yb, seed) {
  for (let i = 0; i < (xb - xa) / 9; i++) {
    const x = xa + hs(i, seed) * (xb - xa);
    const y0 = ya + hs(i, seed + 1) * (yb - ya);
    const len = 60 + hs(i, seed + 2) * 260;
    g.fillStyle = vgrad(g, y0, y0 + len, [[0, 'rgba(34,46,28,.5)'], [1, 'rgba(34,46,28,0)']]);
    g.fillRect(x, y0, 2 + hs(i, seed + 3) * 5, len);
  }
}
// The light down it: warm under the hole, black in the middle, cold over the grate.
function lightUp(g, xa, xb, extra) {
  const at = (y) => clamp01((y - S_Y0) / (S_Y1 - S_Y0));
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, S_Y0, S_Y1, [
    [0, 'rgba(0,0,0,0)'],
    [at(S_TOP + 60), `rgba(20,10,4,${(0.1 + extra).toFixed(2)})`],
    [at(S_TOP + 420), `rgba(4,4,6,${(0.6 + extra).toFixed(2)})`],
    [at(S_GRATE - 260), `rgba(4,5,7,${(0.62 + extra).toFixed(2)})`],
    [at(S_GRATE), `rgba(10,22,26,${(0.22 + extra).toFixed(2)})`],
    [1, 'rgba(2,3,4,.9)'],
  ]);
  g.fillRect(xa, S_Y0, xb - xa, S_Y1 - S_Y0);
  g.globalCompositeOperation = 'source-over';
}
let shaftBake = null;
// The caged lamps on the back wall and the pool of light each throws on it (drawn out here so they're baked over the dark).
function lamps(g) {
  for (const [x, y] of LAMPS) {
    g.globalCompositeOperation = 'lighter';
    const f = g.createRadialGradient(x, y, 4, x, y, 120);
    f.addColorStop(0, 'rgba(150,92,44,.6)');
    f.addColorStop(0.4, 'rgba(80,46,22,.32)');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = f;
    g.fillRect(x - 120, y - 120, 240, 240);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#141110';
    g.fillRect(x - 7, y - 13, 14, 4);
    g.fillRect(x - 1.5, y - 20, 3, 8);
    g.fillStyle = '#ffd58a';
    g.beginPath();
    g.ellipse(x, y, 5, 8, 0, 0, TAU);
    g.fill();
    g.strokeStyle = '#141110';
    g.lineWidth = 1.3;
    for (const d of [-5, 0, 5]) {
      g.beginPath();
      g.moveTo(x + d * 0.6, y - 9);
      g.quadraticCurveTo(x + d * 1.4, y, x + d * 0.6, y + 9);
      g.stroke();
    }
    g.fillStyle = '#141110';
    g.fillRect(x - 6, y + 8, 12, 3);
  }
}
function bakeShaft(q) {
  if (shaftBake?.q >= q) return shaftBake;
  const pic = (box, paint) => {
    const c = canvas(Math.ceil(box[2] * q), Math.ceil(box[3] * q));
    const g = c.getContext('2d');
    g.scale(q, q);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    return c;
  };
  const H = S_Y1 - S_Y0;
  // The back wall: brick, slime, an iron ladder up its left, a down pipe on its right, the lamplit cave above the broken floor.
  const back = pic([SL - 80, S_Y0, SW * 2 + 160, H], (g) => {
    bricks(g, SL - 80, SR + 80, S_Y0, S_Y1, 3);
    streaks(g, SL - 80, SR + 80, S_TOP, S_Y1, 5);
    for (const lx of [SL + 16, SL + 34]) {
      g.fillStyle = '#141212';
      g.fillRect(lx - 1.6, S_TOP + 40, 3.2, S_GRATE - S_TOP - 40);
    }
    for (let y = S_TOP + 60; y < S_GRATE; y += 26) {
      g.fillStyle = '#141212';
      g.fillRect(SL + 15, y - 1.4, 21, 2.8);
      g.fillStyle = 'rgba(160,150,136,.25)';
      g.fillRect(SL + 15, y - 1.4, 21, 0.8);
    }
    g.fillStyle = '#1a1817';
    g.fillRect(SR - 32, S_TOP, 12, S_Y1 - S_TOP);
    g.fillStyle = 'rgba(170,160,150,.18)';
    g.fillRect(SR - 29, S_TOP, 2, S_Y1 - S_TOP);
    for (let y = S_TOP + 90; y < S_Y1; y += 180) {
      g.fillStyle = '#100f0e';
      g.fillRect(SR - 35, y, 18, 6);
    }
    g.fillStyle = vgrad(g, S_Y0, S_TOP + 30, [[0, '#6a4a30'], [0.7, '#3a2618'], [1, '#120c08']]);
    g.fillRect(SL - 80, S_Y0, SW * 2 + 160, S_TOP + 30 - S_Y0);
    g.fillStyle = '#060504';
    g.beginPath();
    g.moveTo(SL - 80, S_TOP - 30);
    for (let x = SL - 80; x <= SR + 80; x += 8) g.lineTo(x, S_TOP - 8 + hs(x, 4) * 22 - (Math.abs(x - SX) < 54 ? 40 + hs(x, 5) * 26 : 0));
    g.lineTo(SR + 80, S_TOP + 40);
    g.lineTo(SL - 80, S_TOP + 40);
    g.fill();
    lightUp(g, SL - 80, SR + 80, 0.08);
    lamps(g);
  });
  // The side walls' inner faces (u from the cut end back to the back wall): the same courses carried round the corner, turned from the light.
  const side = pic([0, S_Y0, SIDE_U, H], (g) => {
    bricks(g, 0, SIDE_U, S_Y0, S_Y1, 7);
    streaks(g, 0, SIDE_U, S_TOP, S_Y1, 8);
    g.fillStyle = 'rgba(255,196,140,.06)';
    g.fillRect(0, S_Y0, SIDE_U, H);
    lightUp(g, 0, SIDE_U, 0.04);
  });
  // The walls' cut ends either side, nearest the eye: no ruled edge, each course stands proud or back by its own brick, its end rounded and
  // lit (docs/2.5d.md "The edge"); stone string courses with their noses, blind arches with grilles, moss on what juts.
  const end = (dir, seed) => {
    const edge = dir > 0 ? SL : SR;
    const x0 = dir > 0 ? SL - 420 : SR - 12;
    const w = 432;
    // How far course `row` stands into the shaft (+) or back from it (-). Never far in where you hit.
    const reach = (row) => {
      const y = row * 10;
      const near = PATH.slice(1, 4).some((p) => Math.abs(y - p[2]) < 60);
      const v = (hs(row, seed) - 0.5) * 9 + (vn2(row / 7, seed) - 0.5) * 10;
      return Math.max(-LIP + 1, Math.min(near ? 0 : 6, v));
    };
    return pic([x0, S_Y0, w, H], (g) => {
      const r0 = Math.floor(S_Y0 / 10) - 1;
      const r1 = Math.ceil(S_Y1 / 10) + 1;
      g.save();
      g.beginPath();
      g.moveTo(dir > 0 ? x0 : x0 + w, S_Y0);
      for (let row = r0; row <= r1; row++) {
        const x = edge + dir * reach(row);
        g.lineTo(x - dir * 1.6, row * 10);
        g.lineTo(x, row * 10 + 2);
        g.lineTo(x, row * 10 + 8);
        g.lineTo(x - dir * 1.6, row * 10 + 10);
      }
      g.lineTo(dir > 0 ? x0 : x0 + w, S_Y1);
      g.closePath();
      g.clip();
      bricks(g, x0, x0 + w, S_Y0, S_Y1, seed);
      streaks(g, x0, x0 + w, S_TOP, S_Y1, seed + 1);
      // Each brick end: rounded into the shaft, lit on its turn and its top, shade under it.
      for (let row = r0; row <= r1; row++) {
        const x = edge + dir * reach(row);
        const y = row * 10;
        for (const [d, w2, col] of [[0, 2.4, 'rgba(255,224,184,.42)'], [2.4, 3, 'rgba(255,224,184,.2)'], [5.4, 4, 'rgba(255,224,184,.08)']]) {
          g.fillStyle = col;
          g.fillRect(dir > 0 ? x - d - w2 : x + d, y + 1, w2, 8);
        }
        g.fillStyle = 'rgba(255,232,200,.28)';
        g.fillRect(dir > 0 ? x - 18 : x, y + 1, 18, 1.2);
        g.fillStyle = 'rgba(6,4,3,.6)';
        g.fillRect(dir > 0 ? x - 18 : x, y + 9, 18, 1.4);
      }
      // String courses of dressed stone, their noses into the shaft.
      for (let y = S_TOP + 120 + (dir > 0 ? 0 : 150); y < S_Y1; y += 310) {
        let x = edge + dir * 12;
        for (let k = 0; k < 9 && (x - edge) * dir > -420; k++) {
          const len = 38 + hs(k, y) * 34;
          const a = Math.min(x, x - dir * len);
          g.fillStyle = 'rgba(5,3,2,.6)';
          g.fillRect(a, y + 12, len, 6 + hs(k, y + 1) * 3);
          g.fillStyle = k % 2 ? '#6d6253' : '#7b6f5d';
          g.beginPath();
          g.roundRect(a + 0.8, y, len - 1.6, 13, 3);
          g.fill();
          g.fillStyle = 'rgba(255,236,206,.35)';
          g.fillRect(a + 3, y + 0.8, len - 6, 1.8);
          g.fillStyle = 'rgba(8,6,4,.35)';
          g.fillRect(a + 2, y + 9, len - 4, 3);
          x -= dir * len;
        }
        // Moss hanging off its nose.
        for (let k = 0; k < 26; k++) {
          const mx = edge - dir * (hs(k, y + 2) * 120 - 10);
          const len = 4 + hs(k, y + 3) * (k < 8 ? 26 : 10);
          g.fillStyle = hs(k, y + 4) < 0.5 ? '#2f4526' : '#41592c';
          g.beginPath();
          g.ellipse(mx, y + 12 + len / 2, 2 + hs(k, y + 5) * 3, len / 2, 0, 0, TAU);
          g.fill();
        }
      }
      // Blind arches with their grilles, set back in the wall.
      for (let y = S_TOP + 250 + (dir > 0 ? 0 : 160); y < S_Y1 - 80; y += 330) {
        const cx = edge - dir * (66 + hs(y, seed) * 40);
        const rw = 24;
        const arch = (rr) => {
          g.beginPath();
          g.moveTo(cx - rr, y + 52);
          g.lineTo(cx - rr, y);
          g.arc(cx, y, rr, Math.PI, 0);
          g.lineTo(cx + rr, y + 52);
          g.closePath();
        };
        arch(rw + 9);
        g.fillStyle = '#5e3a2a';
        g.fill();
        for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 9) {
          g.strokeStyle = 'rgba(12,8,5,.7)';
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * rw, y + Math.sin(a) * rw);
          g.lineTo(cx + Math.cos(a) * (rw + 9), y + Math.sin(a) * (rw + 9));
          g.stroke();
        }
        arch(rw);
        g.fillStyle = '#070605';
        g.fill();
        g.strokeStyle = '#332e2a';
        g.lineWidth = 2.6;
        for (let k = -2; k <= 2; k++) {
          g.beginPath();
          g.moveTo(cx + k * 9, y - Math.sqrt(Math.max(0, rw * rw - k * k * 81)));
          g.lineTo(cx + k * 9, y + 52);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(cx - rw, y + 20);
        g.lineTo(cx + rw, y + 20);
        g.stroke();
        g.fillStyle = '#7b6f5d';
        g.fillRect(cx - rw - 11, y + 52, (rw + 11) * 2, 7);
        g.fillStyle = 'rgba(255,236,206,.3)';
        g.fillRect(cx - rw - 11, y + 52, (rw + 11) * 2, 1.4);
      }
      // Bricks gone here and there, and the iron tie plates holding the old wall together: no two stretches alike.
      for (let k = 0; k < 60; k++) {
        if (k % 3) continue;
        const bx = edge - dir * (26 + hs(k, seed + 20) * 230);
        const by = Math.round((S_TOP + hs(k, seed + 21) * (S_Y1 - S_TOP)) / 10) * 10;
        const wide = 12 + hs(k, seed + 22) * 22;
        g.fillStyle = '#0d0806';
        g.fillRect(bx, by + 1, wide, 9);
        if (hs(k, seed + 23) < 0.4) g.fillRect(bx + 5, by + 11, wide * 0.6, 9);
        g.fillStyle = 'rgba(255,214,170,.22)';
        g.fillRect(bx, by + 9, wide, 1.4);
      }
      for (let y = S_TOP + 40 + (dir > 0 ? 70 : 0); y < S_Y1; y += 360 + (hs(Math.round(y), seed) * 160)) {
        const px = edge - dir * (34 + hs(Math.round(y), seed + 2) * 90);
        g.strokeStyle = '#171413';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(px - 9, y - 9);
        g.lineTo(px + 9, y + 9);
        g.moveTo(px + 9, y - 9);
        g.lineTo(px - 9, y + 9);
        g.stroke();
        g.fillStyle = '#5a504a';
        g.beginPath();
        g.arc(px, y, 3, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(122,62,30,.35)';
        g.fillRect(px - 2, y + 6, 4, 26);
      }
      // Into the dark away from the shaft.
      const fade = g.createLinearGradient(edge - dir * 30, 0, edge - dir * 300, 0);
      fade.addColorStop(0, 'rgba(3,3,4,.08)');
      fade.addColorStop(1, 'rgba(3,3,4,.82)');
      g.fillStyle = fade;
      g.fillRect(x0, S_Y0, w, H);
      lightUp(g, x0, x0 + w, 0.04);
      // The lamps' warmth on the brick ends near them.
      g.globalCompositeOperation = 'source-atop';
      for (const [lx, ly] of LAMPS) {
        const f = g.createRadialGradient(lx, ly, 10, lx, ly, 150);
        f.addColorStop(0, 'rgba(255,170,90,.3)');
        f.addColorStop(1, 'rgba(255,170,90,0)');
        g.fillStyle = f;
        g.fillRect(lx - 150, ly - 150, 300, 300);
      }
      g.globalCompositeOperation = 'source-over';
      g.restore();
    });
  };
  shaftBake = { q, back, side, endL: end(1, 11), endR: end(-1, 13) };
  return shaftBake;
}
const coldUp = () =>
  sprite('fish-coldup', [-100, -260, 200, 260], (g) => {
    g.fillStyle = vgrad(g, -260, 0, [[0, 'rgba(200,226,224,0)'], [1, 'rgba(200,226,224,.5)']]);
    g.beginPath();
    g.moveTo(-74, 0);
    g.lineTo(74, 0);
    g.lineTo(100, -260);
    g.lineTo(-100, -260);
    g.fill();
  });
const warmDown = () =>
  sprite('fish-warmdown', [-110, 0, 220, 520], (g) => {
    g.fillStyle = vgrad(g, 0, 520, [[0, 'rgba(255,196,130,.34)'], [1, 'rgba(255,196,130,0)']]);
    g.beginPath();
    g.moveTo(-50, 0);
    g.lineTo(50, 0);
    g.lineTo(110, 520);
    g.lineTo(-110, 520);
    g.fill();
  });
// Your fall down it: from beat to beat, fast off each wall and drifting, always gaining speed, the turn reversing on each hit.
function shaftYou(t) {
  if (t < SH.IN) return null;
  let i = 0;
  while (i < PATH.length - 2 && t >= PATH[i + 1][0]) i++;
  const [t0, x0, y0, r0] = PATH[i];
  const [t1, x1, y1, r1] = PATH[i + 1];
  const u = clamp01((t - t0) / (t1 - t0));
  const xu = i === 0 ? ease(u) : 1 - (1 - u) ** 1.7;
  return { x: mix(x0, x1, xu), y: mix(y0, y1, 0.3 * u + 0.7 * u * u), f: x1 >= x0 ? 1 : -1, cs: 'tumble', ci: 0, air: true, rot: mix(r0, r1, u) };
}
// One picture laid on the plane at depth z, about the camera's middle (x SX, y vy).
function onZ(g, c, z, vy) {
  const s = sOf(z);
  const [bx, by, bw, bh] = c.box;
  g.drawImage(c, SX + (bx - SX) * s, vy + (by - vy) * s, bw * s, bh * s);
}
// A side wall's inner face, from the cut end back to the back wall, in slices each scaled for its depth.
function sideFace(g, c, x, vy, flip) {
  const n = 10;
  const [, by, bw, bh] = c.box;
  const k = c.width / bw;
  for (let j = 0; j < n; j++) {
    const z0 = mix(SF_Z, SB_Z, j / n);
    const z1 = mix(SF_Z, SB_Z, (j + 1) / n);
    const s = sOf((z0 + z1) / 2);
    const xa = SX + (x - SX) * sOf(z0);
    const xb = SX + (x - SX) * sOf(z1);
    const u = flip ? n - 1 - j : j;
    g.drawImage(c, (u * bw * k) / n, 0, (bw * k) / n, c.height, Math.min(xa, xb) - 0.3, vy + (by - vy) * s, Math.abs(xb - xa) + 0.6, bh * s);
  }
}

// The shaft as the camera sees it (`c` its middle and zoom): black, the back wall, its lights, the side walls' faces, the pipe, the grate
// and the dark under it, the walls' cut ends, the bites the hits took out of their corners.
function drawShaft(g, sv, t, pipeT, dents) {
  if (!sv) return;
  const { c, view } = sv;
  const vy = c.y;
  const w = view.w / c.z;
  const h = view.h / c.z;
  g.fillStyle = '#030303';
  g.fillRect(c.x - w / 2 - 80, c.y - h / 2 - 80, w + 160, h + 160);
  const q = Math.min(1.5, Math.max(0.75, Math.round((g.getTransform().a || 1) * 2) / 2));
  const B = bakeShaft(q);
  const at = (x, y, z) => [SX + (x - SX) * sOf(z), vy + (y - vy) * sOf(z)];
  onZ(g, B.back, SB_Z, vy);
  // The lamplight down from the hole, on the back wall; the grate's cold light up it.
  const sb = sOf(SB_Z);
  g.save();
  g.translate(SX * (1 - sb), vy * (1 - sb));
  g.scale(sb, sb);
  stamp(g, warmDown(), SX, S_TOP - 10);
  stamp(g, coldUp(), SX, S_GRATE);
  g.restore();
  sideFace(g, B.side, SL - LIP, vy, false);
  sideFace(g, B.side, SR + LIP, vy, true);
  for (const [i, [lx, ly]] of LAMPS.entries()) {
    const [px, py] = at(lx, ly, SB_Z);
    light(g, '255,180,96', px, py, 46, 0.34 + 0.07 * Math.sin(t / 83 + i * 2) + 0.05 * Math.sin(t / 31 + i));
  }
  // The pipe's stub out of the back wall: whole, then snapped short and spouting.
  const broke = pipeT !== null;
  const [ax, ay] = at(PIPE.x, PIPE.y, SB_Z);
  const [bx, by] = at(PIPE.x, PIPE.y, broke ? 112 : 26);
  const r = 9.5 * sOf(broke ? 112 : 26);
  g.lineCap = 'butt';
  g.strokeStyle = '#0c0b0b';
  g.lineWidth = r * 2 + 2;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx, by);
  g.stroke();
  g.strokeStyle = '#2a2826';
  g.lineWidth = r * 2;
  g.stroke();
  g.strokeStyle = 'rgba(190,180,166,.35)';
  g.lineWidth = r * 0.5;
  g.beginPath();
  g.moveTo(ax, ay - r * 0.45);
  g.lineTo(bx, by - r * 0.45);
  g.stroke();
  g.fillStyle = '#0c0b0b';
  g.beginPath();
  g.ellipse(bx, by, r * (broke ? 1.05 : 1.4), r * (broke ? 1.05 : 1.4), 0, 0, TAU);
  g.fill();
  if (!broke) {
    g.fillStyle = '#3a3734';
    g.beginPath();
    g.ellipse(bx, by, r * 1.2, r * 1.2, 0, 0, TAU);
    g.fill();
  } else {
    // A torn end, then the water out of it in a falling arc, its lit edge flickering.
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      g.fillStyle = '#2a2826';
      g.fillRect(bx + Math.cos(a) * r - 1, by + Math.sin(a) * r - 1, 2.4, 2.4);
    }
    const u = clamp01((t - pipeT) / 160);
    // A gush out of the torn end, see-through, breaking apart into drops as it falls.
    g.lineCap = 'round';
    const run = (v, k) => {
      const reach = 34 + hs(k, 5) * 30;
      return [bx - reach * 1.15 * (1 - (1 - v) ** 2) + (hs(k, 6) - 0.5) * 22 * v * v, by + (hs(k, 7) - 0.5) * r * (1 - v) - 10 * v + 250 * v * v];
    };
    for (const [col, wide, a, to] of [['#2c5f58', 11, 0.45, 0.34], ['#7fb8ad', 7, 0.5, 0.3], ['#e6f6f2', 2, 0.85, 0.2]]) {
      g.strokeStyle = col;
      g.globalAlpha = a * u;
      g.lineWidth = wide;
      g.beginPath();
      for (let v = 0; v <= to; v += to / 6) g.lineTo(...run(v, 3));
      g.stroke();
    }
    for (let k = 0; k < 90; k++) {
      const v = (((t - pipeT) / 520 + hs(k, 2)) % 1 + 1) % 1;
      if (v > u) continue;
      const [x0, y0] = run(v, k);
      const [x1, y1] = run(Math.min(1, v + 0.025 + 0.02 * hs(k, 9)), k);
      g.globalAlpha = 0.75 * (1 - v) * u;
      g.strokeStyle = k % 4 ? '#9fd0c6' : '#e6f6f2';
      g.lineWidth = 1 + hs(k, 8) * 2.2 * (1 - v * 0.5);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.lineCap = 'butt';
  }
  // The foot: open (Dec 1, Adrian: no grate), the dark straight down and the basin's cold light coming up out of it.
  const yF = at(0, S_GRATE, SF_Z)[1];
  const [xFL] = at(SL, 0, SF_Z);
  const [xFR] = at(SR, 0, SF_Z);
  if (yF < c.y + h / 2 + 60) {
    g.fillStyle = '#020303';
    g.fillRect(xFL, yF, xFR - xFL, 600);
    light(g, '206,228,224', SX, yF + 30, 120, 0.3, 90);
  }
  light(g, '255,196,130', SX, at(SX, S_TOP, SB_Z)[1] + 30, 150, 0.32, 110);
  onZ(g, B.endL, SF_Z, vy);
  onZ(g, B.endR, SF_Z, vy);
  // Where you hit: a bite out of the corner, its edge stepped brick by brick, the broken ends inside catching light, cracks running on
  // along the joints.
  const sf = sOf(SF_Z);
  for (const [i, d] of dents.entries()) {
    const x = SX + (d.x - d.d * 3 - SX) * sf;
    const y = vy + (d.y - vy) * sf;
    const out = -d.d;
    const BH = 10 * sf;
    const rows = d.s > 0.7 ? 5 : 4;
    const top = y - (rows / 2) * BH;
    const deep = Array.from({ length: rows }, (_, k) => (6 + hs(i, k) * 9 + 14 * Math.sin(((k + 0.5) / rows) * Math.PI)) * (0.55 + d.s * 0.55) * sf);
    const outline = () => {
      g.beginPath();
      g.moveTo(x - out * 6, top - 3);
      for (const [k, w] of deep.entries()) {
        g.lineTo(x + out * w, top + k * BH + hs(k, i) * 2);
        g.lineTo(x + out * (w - 2 + hs(i, k + 3) * 4), top + (k + 1) * BH - hs(k, i + 1) * 2);
      }
      g.lineTo(x - out * 6, top + rows * BH + 3);
      g.closePath();
    };
    outline();
    g.fillStyle = '#150c09';
    g.fill();
    g.save();
    g.clip();
    for (const [k, w] of deep.entries()) {
      g.fillStyle = k % 2 ? '#4a2a1e' : '#3a2018';
      g.fillRect(x + out * w * 0.45 - (out > 0 ? 0 : w * 0.4), top + k * BH + 2, w * 0.4, BH - 4);
    }
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(x - 8, top - 3, 16, rows * BH + 6);
    g.restore();
    outline();
    g.strokeStyle = '#0a0605';
    g.lineWidth = 1.4;
    g.stroke();
    for (const [k, w] of deep.entries()) {
      g.fillStyle = 'rgba(255,210,164,.5)';
      g.fillRect(x + out * w - (out > 0 ? 4 : -1), top + (k + 1) * BH - 1.6, 3, 1.4);
    }
    g.strokeStyle = 'rgba(10,6,5,.9)';
    g.lineWidth = 1.3;
    for (const [up, k0] of [[-1, 0], [1, 1]]) {
      let cx = x + out * 10 * sf;
      let cy = up < 0 ? top : top + rows * BH;
      g.beginPath();
      g.moveTo(cx, cy);
      for (let k = 0; k < 3; k++) {
        cx += out * (5 + hs(i + k, k0) * 12) * sf;
        g.lineTo(cx, cy + up * 2);
        cy += up * BH;
        g.lineTo(cx + out * 1.5, cy);
      }
      g.stroke();
    }
  }
}

// A barbed hook, pointing along a (its line runs back the other way).
// A weighted treble on its line: the eye toward the line (a: the way the line pulls, from where it goes in to the hook), two barbed bends.
function hookShape(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a - Math.PI / 2);
  g.lineCap = 'round';
  for (const [color, width] of [['#0b0a0a', 4.4], ['#c9d4e2', 1.9]]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(0, -10, 1.8, 0, TAU);
    g.moveTo(0, -8);
    g.lineTo(0, 3);
    g.arc(3.8, 3, 3.8, Math.PI, 0.15 * Math.PI, true);
    g.moveTo(0, 3);
    g.arc(-3.8, 3, 3.8, 0, 0.85 * Math.PI);
    g.moveTo(7.2, 1.2);
    g.lineTo(5.4, 3.4);
    g.moveTo(-7.2, 1.2);
    g.lineTo(-5.4, 3.4);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.restore();
}
// The lead sinker on the line above the hook: what takes it down, and what makes it hang.
function sinker(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a - Math.PI / 2);
  g.fillStyle = '#0b0a0a';
  g.beginPath();
  g.ellipse(0, 0, 3.6, 5.4, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#5c6066';
  g.beginPath();
  g.ellipse(-0.4, 0, 2.3, 4, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(220,230,236,.6)';
  g.fillRect(-1.6, -2.6, 0.9, 3);
  g.restore();
}
// A shaft of the vault's light down through the water, seen from under it.
// The lamp's beam (Dec 5, Adrian: "looks unreal"): a cone along x from 0, already `r0` of its far width where it starts (under the water it
// carries on from the beam in the air, never born at a point under the surface). In the water it is eaten as it goes, warm near the
// surface and greener further down (the water takes the red first), broken into a few faint strands by the surface moving over it;
// in the air, a faint even cone. Per pixel, baked once per width step, drawn added and stretched.
const coneC = new Map();
const beamSprite = (r0, wet = true) => {
  const key = `${wet ? 'w' : 'a'}${Math.round(r0 * 20)}`;
  if (coneC.has(key)) return coneC.get(key);
  r0 = Math.round(r0 * 20) / 20;
  const W = 256;
  const H = 128;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  for (let x = 0; x < W; x++) {
    const u = x / W;
    const half = (H / 2) * (r0 + (1 - r0) * u);
    const along = wet ? Math.exp(-2.4 * u) * ease(Math.min(1, u * 7)) * (1 - span(u, 0.8, 1)) : 0.55 + 0.45 * (1 - u);
    const k = wet ? Math.min(1, u * 1.3) : 0;
    for (let y = 0; y < H; y++) {
      const v = (y + 0.5 - H / 2) / half;
      if (Math.abs(v) >= 1) continue;
      let across = (1 - v * v) ** 1.6;
      // Strands: soft, uneven, wandering a little along the beam.
      if (wet) across *= 0.78 + 0.22 * Math.sin(v * 7.3 + u * 2.1 + 0.6) * Math.sin(v * 12.1 - u * 3.4 + 1.9) + 0.1 * Math.sin(v * 3.1 - u * 1.3);
      const o = (y * W + x) * 4;
      img.data[o] = mix(255, 150, k);
      img.data[o + 1] = mix(228, 214, k);
      img.data[o + 2] = mix(176, 190, k);
      img.data[o + 3] = Math.round(255 * 0.6 * along * Math.max(0, across));
    }
  }
  g.putImageData(img, 0, 0);
  coneC.set(key, c);
  return c;
};
// The deep: clear near the surface, black by the bed (the drowned Fishery goes into the dark the further down it is).
const deepSprite = () =>
  sprite('fish-deep', [0, 0, 8, 360], (g) => {
    g.fillStyle = vgrad(g, 0, 360, [[0, 'rgba(1,7,7,0)'], [0.3, 'rgba(1,7,7,.45)'], [0.7, 'rgba(2,7,7,.78)'], [1, MURK]]);
    g.fillRect(0, 0, 8, 360);
  });
// The light the surface throws down (caustics): a net of bright wavering cells, one tile, scrolled in two layers.
let causticTile = null;
function caustics() {
  if (causticTile) return causticTile;
  const N = 128;
  const c = canvas(N, N);
  const g = c.getContext('2d');
  const img = g.createImageData(N, N);
  const pts = [];
  for (let i = 0; i < 14; i++) pts.push([hs(i, 91) * N, hs(i, 92) * N]);
  const P = (TAU * 2) / N;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      // Warped (tileable sines) so the cell walls wander instead of running straight; soft, uneven walls.
      const wx = x + 7 * Math.sin(y * P + 1.3) + 3 * Math.sin((x + y) * P * 1.5);
      const wy = y + 7 * Math.sin(x * P + 0.4) + 3 * Math.cos((x - y) * P * 1.5);
      let d1 = 1e9;
      let d2 = 1e9;
      for (const [px, py] of pts) {
        const ax = Math.abs((((wx - px) % N) + N) % N);
        const ay = Math.abs((((wy - py) % N) + N) % N);
        const dx = Math.min(ax, N - ax);
        const dy = Math.min(ay, N - ay);
        const d = dx * dx + dy * dy;
        if (d < d1) [d1, d2] = [d, d1];
        else if (d < d2) d2 = d;
      }
      const edge = Math.sqrt(d2) - Math.sqrt(d1);
      const v = Math.max(0, 1 - edge / 6) ** 3 * (0.55 + 0.45 * Math.sin(x * P * 0.5 + y * P) ** 2);
      const o = (y * N + x) * 4;
      img.data[o] = 210;
      img.data[o + 1] = 240;
      img.data[o + 2] = 228;
      img.data[o + 3] = Math.round(v * 255);
    }
  }
  g.putImageData(img, 0, 0);
  causticTile = { c, pat: null };
  return causticTile;
}
// The murk over the bed while the basin's flooded: hides the drained sump's own waterline (the arena's) under the flood.
const MURK = 'rgba(2,8,8,.96)';
// The bed's face under its crest: lit silt fading into the dark a little way down.
const bedSprite = () =>
  sprite('fish-bed', [0, 0, 8, 90], (g) => {
    g.fillStyle = vgrad(g, 0, 90, [[0, 'rgba(64,82,72,.7)'], [0.18, 'rgba(40,54,47,.4)'], [0.6, 'rgba(20,28,25,.1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, 0, 8, 90);
  });
// The water's lighter skin, feathered down from its surface (clipped to it).
const skinSprite = () =>
  sprite('fish-skin', [0, 0, 8, 46], (g) => {
    g.fillStyle = vgrad(g, 0, 46, [[0, 'rgba(23,63,60,.55)'], [0.25, 'rgba(23,63,60,.42)'], [0.6, 'rgba(23,63,60,.14)'], [1, 'rgba(23,63,60,0)']]);
    g.fillRect(0, 0, 8, 46);
  });
const murkSprite = () =>
  sprite('fish-murk', [0, 0, 8, 90], (g) => {
    g.fillStyle = vgrad(g, 0, 90, [[0, 'rgba(2,8,8,0)'], [0.6, 'rgba(2,8,8,.7)'], [1, MURK]]);
    g.fillRect(0, 0, 8, 90);
  });
// The dark under a deck or a hull: deepest under the boards, thinning down and out at both ends.
const shadeSprite = () =>
  sprite('fish-shade', [0, 0, 64, 124], (g) => {
    // Dec 5 (Adrian: a clear horizontal line under the jetty): it fades in below the boards instead of starting dark on a ruled edge.
    g.fillStyle = vgrad(g, 0, 124, [[0, 'rgba(1,6,6,0)'], [0.2, 'rgba(1,6,6,.5)'], [0.42, 'rgba(1,6,6,.62)'], [0.7, 'rgba(1,6,6,.36)'], [1, 'rgba(1,6,6,0)']]);
    g.fillRect(0, 0, 64, 124);
    g.globalCompositeOperation = 'destination-in';
    const h = g.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, 'rgba(0,0,0,0)');
    h.addColorStop(0.12, 'rgba(0,0,0,1)');
    h.addColorStop(0.88, 'rgba(0,0,0,1)');
    h.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = h;
    g.fillRect(0, 0, 64, 124);
    g.globalCompositeOperation = 'source-over';
  });
// ---------- The bed (Dec 4, Adrian: "add rockes at the bottom and more natural stuffs, like what sewer grows there, add lots of details") ----------
// The sewer's silt, low and mounded; old stones half sunk in it with slime caps and mussels; blanket weed, sludge worms, pale fungus; what's
// been thrown down here: bottles, a can, a cart wheel, a boot, a fish's bones, staves, a chain. Painted like the floors (ink edges, flat
// shade, no noise), baked once; the weed that waves in the current is drawn live. Mine, unseen.
const bedY = (x) => BED + Math.sin(x * 0.019 + 1.2) * 4.5 + Math.sin(x * 0.047) * 2.4 + Math.sin(x * 0.13 + 2) * 0.8;
const BK = { x: -520, y: 384, w: 2000, h: 176, q: 1.5 };
const SILT = '#17211d';
const SILT_HI = '#2c3a33';
const STONE = '#1f2826';
const STONE_HI = '#2f3a36';
const STONE_RIM = '#4a5853';
const SLIME = '#223019';
const SLIME_HI = '#3a4e2c';
const WEED = '#26361f';
const WEED_HI = '#3d5230';
// Edged fill: the ink first, wider, then the colour.
const inked = (g, path, fill, lw = 1.6) => {
  g.beginPath();
  path();
  g.lineWidth = lw * 2;
  g.strokeStyle = INKC;
  g.lineJoin = 'round';
  g.stroke();
  g.fillStyle = fill;
  g.fill();
};
// A stone half sunk in the silt: lumpy dome, lit top, a rim of light on its crest, cracks, a cap of slime with drips, mussels at its foot.
function stone(g, cx, w, h, seed, rich = false) {
  const base = bedY(cx) + 3;
  const N = 14;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const a = Math.PI - (i / N) * Math.PI;
    const r = 1 + (hs(seed, i) - 0.5) * 0.16;
    pts.push([cx + Math.cos(a) * w * r, base - Math.pow(Math.sin(a), 0.75) * h * (1 + (hs(seed, i + 30) - 0.5) * 0.14)]);
  }
  const path = () => {
    g.moveTo(pts[0][0], base + 2);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(pts[N][0], base + 2);
    g.closePath();
  };
  inked(g, path, STONE, 1.2);
  g.save();
  g.beginPath();
  path();
  g.clip();
  // Its top lit from above, the shade down its far side.
  g.fillStyle = STONE_HI;
  g.beginPath();
  g.ellipse(cx - w * 0.15, base - h * 0.95, w * 0.95, h * 0.62, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(6,10,9,.45)';
  g.beginPath();
  g.ellipse(cx + w * 0.75, base - h * 0.2, w * 0.55, h * 0.9, 0, 0, TAU);
  g.fill();
  // Cracks.
  g.strokeStyle = 'rgba(8,10,10,.8)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(cx - w * 0.2, base - h * 0.85);
  g.lineTo(cx - w * 0.05, base - h * 0.55);
  g.lineTo(cx - w * 0.15, base - h * 0.3);
  if (rich) {
    g.moveTo(cx + w * 0.35, base - h * 0.7);
    g.lineTo(cx + w * 0.5, base - h * 0.45);
  }
  g.stroke();
  // The slime cap draped over its top, drips hanging off it.
  g.fillStyle = SLIME;
  g.beginPath();
  const cap = pts.slice(3, N - 3);
  g.moveTo(cap[0][0], cap[0][1] - 2);
  for (const [x, y] of cap) g.lineTo(x, y - 2);
  for (let i = cap.length - 1; i >= 0; i--) {
    const [x, y] = cap[i];
    const drip = hs(seed, i + 60) < 0.35 ? 5 + hs(seed, i + 70) * 7 : 1.5 + hs(seed, i + 80) * 2.5;
    g.lineTo(x, y + drip * (h / 30));
  }
  g.closePath();
  g.fill();
  g.strokeStyle = SLIME_HI;
  g.lineWidth = 1.2;
  g.beginPath();
  for (const [x, y] of cap) g.lineTo(x, y - 1);
  g.stroke();
  g.restore();
  // The rim of light along its crest.
  g.strokeStyle = STONE_RIM;
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 2; i <= N - 4; i++) g.lineTo(pts[i][0], pts[i][1] + 1.5);
  g.stroke();
  // Mussels at its foot.
  const n = rich ? 7 : 3 + Math.floor(hs(seed, 90) * 3);
  for (let i = 0; i < n; i++) {
    const mx = cx + (hs(seed, 100 + i) - 0.5) * w * 1.6;
    const my = base - 1 - hs(seed, 110 + i) * h * 0.25;
    const ma = (hs(seed, 120 + i) - 0.5) * 1.4;
    g.fillStyle = INKC;
    g.beginPath();
    g.ellipse(mx, my, 3.6, 1.9, ma, 0, TAU);
    g.fill();
    g.fillStyle = '#1a1e28';
    g.beginPath();
    g.ellipse(mx, my, 2.7, 1.2, ma, 0, TAU);
    g.fill();
    g.fillStyle = '#4a5466';
    g.fillRect(mx - 1.2, my - 0.9, 1.6, 0.6);
  }
  // A drift of silt over its foot.
  g.fillStyle = SILT;
  g.beginPath();
  g.moveTo(cx - w * 1.25, base + 4);
  g.quadraticCurveTo(cx - w * 0.9, base - 4, cx - w * 0.6, base - 1);
  g.lineTo(cx + w * 0.7, base - 1);
  g.quadraticCurveTo(cx + w * 1, base - 3.5, cx + w * 1.3, base + 4);
  g.closePath();
  g.fill();
  g.strokeStyle = SILT_HI;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx - w * 1.15, base + 1.5);
  g.quadraticCurveTo(cx - w * 0.9, base - 3.5, cx - w * 0.6, base - 1);
  g.moveTo(cx + w * 0.7, base - 1);
  g.quadraticCurveTo(cx + w * 1, base - 3, cx + w * 1.2, base + 1.5);
  g.stroke();
}
// A tuft of blanket weed off the bed: blades bending one way with the current.
function tuft(g, x, n, h, seed) {
  const y = bedY(x) + 1;
  for (const [c, wd] of [[INKC, 2.6], [WEED, 1.4]]) {
    g.strokeStyle = c;
    g.lineWidth = wd;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const bx = x + (i - n / 2) * 2.2;
      const bh = h * (0.5 + hs(seed, i) * 0.6);
      const lean = -4 - hs(seed, i + 9) * 6;
      g.moveTo(bx, y);
      g.quadraticCurveTo(bx + lean * 0.2, y - bh * 0.6, bx + lean, y - bh);
    }
    g.stroke();
  }
  g.strokeStyle = WEED_HI;
  g.lineWidth = 0.7;
  g.beginPath();
  for (let i = 0; i < n; i += 2) {
    const bx = x + (i - n / 2) * 2.2;
    const bh = h * (0.5 + hs(seed, i) * 0.6);
    g.moveTo(bx - 0.4, y - 1);
    g.quadraticCurveTo(bx - 0.4 - 1, y - bh * 0.6, bx - 3, y - bh * 0.9);
  }
  g.stroke();
}
// Sludge worms: a patch of short red threads standing up out of the silt.
function worms(g, x, w, seed) {
  g.lineWidth = 0.9;
  for (let i = 0; i < w * 1.2; i++) {
    const wx = x + (hs(seed, i) - 0.5) * w;
    const y = bedY(wx) + 1;
    const h = 2 + hs(seed, i + 50) * 3.5;
    g.strokeStyle = hs(seed, i + 90) < 0.5 ? '#5e2620' : '#7e3a2c';
    g.beginPath();
    g.moveTo(wx, y);
    g.quadraticCurveTo(wx + 1, y - h * 0.5, wx + (hs(seed, i + 70) - 0.5) * 2, y - h);
    g.stroke();
  }
}
// Pale fungus: soft lumps, pored, a lit top.
function fungus(g, x, y, r, seed) {
  for (let i = 0; i < 3; i++) {
    const fx = x + (i - 1) * r * 0.9 + (hs(seed, i) - 0.5) * 2;
    const fr = r * (0.7 + hs(seed, i + 5) * 0.5);
    inked(g, () => g.ellipse(fx, y - fr * 0.5, fr, fr * 0.7, 0, Math.PI, TAU), '#5c5e4c', 0.8);
    g.fillStyle = '#7a7c66';
    g.beginPath();
    g.ellipse(fx - fr * 0.2, y - fr * 0.75, fr * 0.6, fr * 0.3, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(20,22,18,.7)';
    for (let k = 0; k < 3; k++) g.fillRect(fx - fr * 0.5 + k * fr * 0.4, y - fr * 0.45, 1, 1);
  }
}
// What's been thrown down the drains.
function junk(g) {
  // A bottle on its side, its neck in the silt.
  {
    const x = 458;
    const y = bedY(x) - 3;
    g.save();
    g.translate(x, y);
    g.rotate(0.22);
    inked(g, () => g.roundRect(-11, -4, 16, 8, 3), '#22402c', 0.9);
    inked(g, () => g.rect(5, -2, 8, 4), '#22402c', 0.9);
    g.fillStyle = 'rgba(120,180,140,.55)';
    g.fillRect(-9, -2.6, 12, 1.2);
    g.restore();
  }
  // A rusted can, crushed.
  {
    const x = 640;
    const y = bedY(x) - 3;
    inked(g, () => {
      g.moveTo(x - 6, y + 3);
      g.lineTo(x - 5, y - 5);
      g.lineTo(x + 1, y - 3);
      g.lineTo(x + 6, y - 6);
      g.lineTo(x + 6, y + 3);
      g.closePath();
    }, '#4e3222', 0.9);
    g.fillStyle = '#7a4a2c';
    g.fillRect(x - 3, y - 3, 3, 2);
  }
  // A cart wheel half sunk: rim, hub, spokes, one broken.
  {
    const x = 196;
    const y = bedY(x) + 4;
    g.save();
    g.beginPath();
    g.rect(x - 30, y - 30, 60, 30);
    g.clip();
    for (const [c, wd] of [[INKC, 6.5], ['#3a2c20', 4]]) {
      g.strokeStyle = c;
      g.lineWidth = wd;
      g.beginPath();
      g.arc(x, y, 22, 0, TAU);
      for (let i = 0; i < 6; i++) {
        if (i === 4) continue;
        const a = Math.PI + (i / 5) * Math.PI;
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * 21, y + Math.sin(a) * 21);
      }
      g.stroke();
    }
    g.strokeStyle = '#5a4630';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(x, y, 22, Math.PI * 1.1, Math.PI * 1.6);
    g.stroke();
    inked(g, () => g.arc(x, y, 4.5, 0, TAU), '#2a2018', 1);
    g.restore();
    tuft(g, x + 14, 4, 12, 31);
  }
  // An old boot.
  {
    const x = 356;
    const y = bedY(x) - 1;
    inked(g, () => {
      g.moveTo(x - 9, y + 1);
      g.lineTo(x - 9, y - 10);
      g.lineTo(x - 2, y - 10);
      g.lineTo(x - 1, y - 4);
      g.quadraticCurveTo(x + 8, y - 4, x + 9, y + 1);
      g.closePath();
    }, '#1e1814', 1);
    g.strokeStyle = '#3a2e24';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x - 8, y - 8);
    g.lineTo(x - 3, y - 8);
    g.stroke();
  }
  // A fish's bones: spine, ribs, skull.
  {
    const x = 584;
    const y = bedY(x) - 2;
    g.strokeStyle = INKC;
    g.lineWidth = 2.6;
    const bones = () => {
      g.beginPath();
      g.moveTo(x - 12, y);
      g.lineTo(x + 8, y);
      for (let i = 0; i < 6; i++) {
        g.moveTo(x - 9 + i * 3, y);
        g.lineTo(x - 10 + i * 3, y - 4);
        g.moveTo(x - 9 + i * 3, y);
        g.lineTo(x - 10 + i * 3, y + 2);
      }
      g.moveTo(x - 12, y);
      g.lineTo(x - 16, y - 3);
      g.moveTo(x - 12, y);
      g.lineTo(x - 16, y + 2);
      g.stroke();
    };
    bones();
    g.strokeStyle = '#8e8e7e';
    g.lineWidth = 1;
    bones();
    inked(g, () => g.ellipse(x + 11, y - 0.5, 4, 3, 0, 0, TAU), '#8e8e7e', 0.8);
    g.fillStyle = INKC;
    g.fillRect(x + 11, y - 1.5, 1.4, 1.4);
  }
  // Broken staves off a crate, by the cage staging.
  for (const [x, a, l] of [[236, -0.12, 26], [262, 0.3, 18], [249, -0.5, 14]]) {
    const y = bedY(x) - 2;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    inked(g, () => g.rect(-l / 2, -2, l, 4), '#3a2c1e', 0.9);
    g.fillStyle = '#5a4630';
    g.fillRect(-l / 2, -2, l, 1.2);
    g.fillStyle = INKC;
    g.fillRect(-l / 2 + 3, -1, 1.4, 1.4);
    g.restore();
  }
  // A length of chain run into the silt.
  for (let i = 0; i < 9; i++) {
    const x = 700 + i * 6;
    const y = bedY(x) - 2 + Math.sin(i * 0.9) * 1.5;
    g.strokeStyle = INKC;
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(x, y, i % 2 ? 3.6 : 3, i % 2 ? 1.6 : 2.4, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = i % 2 ? '#3a3836' : '#4e3a2c';
    g.lineWidth = 1.2;
    g.stroke();
  }
  // A cracked clay drain pipe.
  {
    const x = 836;
    const y = bedY(x) - 6;
    inked(g, () => g.rect(x - 16, y - 6, 30, 12), '#4a3022', 1);
    inked(g, () => g.ellipse(x + 14, y, 4, 7, 0, 0, TAU), '#2a1a12', 1);
    g.fillStyle = '#6a4632';
    g.fillRect(x - 15, y - 5, 28, 2);
    g.strokeStyle = INKC;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x - 4, y - 6);
    g.lineTo(x - 1, y + 1);
    g.lineTo(x - 5, y + 6);
    g.stroke();
    fungus(g, x - 8, y - 6, 3.2, 41);
  }
}
let bedC = null;
function bedBake() {
  if (bedC) return bedC;
  bedC = canvas(Math.ceil(BK.w * BK.q), Math.ceil(BK.h * BK.q));
  const g = bedC.getContext('2d');
  g.scale(BK.q, BK.q);
  g.translate(-BK.x, -BK.y);
  const l = BK.x;
  const r = BK.x + BK.w;
  // Stones far back first, so the bed's line never runs flat.
  for (const [x, w, h] of [[-470, 22, 12], [-330, 30, 18], [-180, 18, 10], [-60, 26, 16], [104, 16, 10], [668, 15, 9], [930, 26, 15], [1070, 18, 11], [1200, 30, 18], [1340, 20, 12]]) stone(g, x, w, h, Math.round(x + 600));
  // The silt.
  g.fillStyle = SILT;
  g.beginPath();
  g.moveTo(l, BK.y + BK.h);
  for (let x = l; x <= r; x += 6) g.lineTo(x, bedY(x));
  g.lineTo(r, BK.y + BK.h);
  g.fill();
  g.save();
  g.clip();
  g.drawImage(bedSprite(), l, BED - 8, BK.w, 90);
  g.strokeStyle = '#34453d';
  g.lineWidth = 1.2;
  for (let i = 0; i < 120; i++) {
    const x = l + hs(i, 74) * BK.w;
    const d = 5 + hs(i, 75) * 30;
    const w = 8 + hs(i, 76) * 16;
    g.globalAlpha = 0.5 * (1 - d / 40);
    g.beginPath();
    g.moveTo(x - w, bedY(x - w) + d + 1);
    g.quadraticCurveTo(x, bedY(x) + d - 2.5, x + w, bedY(x + w) + d + 1);
    g.stroke();
  }
  g.globalAlpha = 1;
  // Down into the murk at the foot (the murk below takes it from here).
  g.fillStyle = vgrad(g, BED + 30, BK.y + BK.h, [[0, 'rgba(2,8,8,0)'], [1, 'rgba(2,8,8,.96)']]);
  g.fillRect(l, BED + 30, BK.w, BK.y + BK.h - BED - 30);
  g.restore();
  g.strokeStyle = '#33423b';
  g.lineWidth = 1.6;
  g.globalAlpha = 0.6;
  g.beginPath();
  for (let x = l; x <= r; x += 8) g.lineTo(x, bedY(x) + 0.5);
  g.stroke();
  g.globalAlpha = 1;
  // Sludge worms, pebbles, the nearer stones, what's been thrown down, weed.
  for (const [x, w, s] of [[322, 30, 1], [486, 22, 2], [690, 26, 3], [140, 20, 4], [900, 30, 5]]) worms(g, x, w, s);
  for (let i = 0; i < 70; i++) {
    const x = l + hs(i, 71) * BK.w;
    const rr = 1.5 + hs(i, 72) * 3.5;
    inked(g, () => g.ellipse(x, bedY(x) + 1, rr, rr * 0.6, 0, Math.PI, TAU), hs(i, 73) < 0.5 ? '#2b3430' : '#3a352c', 0.6);
  }
  for (const [x, w, h, rich] of [[160, 20, 13, 0], [252, 12, 8, 0], [366, 13, 8, 0], [470, 16, 10, 0], [604, 24, 17, 1], [770, 30, 22, 1], [868, 16, 10, 0]]) stone(g, x, w, h, Math.round(x * 3), !!rich);
  fungus(g, 600, bedY(600) - 16, 3.5, 11);
  fungus(g, 776, bedY(776) - 21, 4.2, 12);
  fungus(g, 158, bedY(158) - 11, 3, 13);
  junk(g);
  for (let i = 0; i < 46; i++) {
    const x = l + 40 + hs(i, 81) * (BK.w - 80);
    tuft(g, x, 3 + Math.floor(hs(i, 82) * 5), 6 + hs(i, 83) * 12, i + 200);
  }
  return bedC;
}
// The weed that waves: long strands off the bed and the stones, swaying with the slow current.
const STRANDS = Array.from({ length: 30 }, (_, i) => [-300 + hs(i, 61) * 1500, 22 + hs(i, 62) * 46, hs(i, 63) * 6, 1 + Math.floor(hs(i, 64) * 3)]);
function weeds(g, now, l, r, list = STRANDS, top = null) {
  for (const [x, h, ph, n] of list) {
    if (x < l || x > r) continue;
    const y0 = top ?? bedY(x) + 1;
    for (let j = 0; j < n; j++) {
      const bx = x + j * 3;
      const sway = Math.sin(now / 1400 + ph + j) * 7 + Math.sin(now / 610 + ph * 2) * 2.5 - 5;
      const hh = h * (1 - j * 0.18);
      for (const [c, wd] of [[INKC, 3.4], [j % 2 ? WEED_HI : WEED, 1.9]]) {
        g.strokeStyle = c;
        g.lineWidth = wd;
        g.beginPath();
        g.moveTo(bx, y0);
        g.bezierCurveTo(bx + sway * 0.2, y0 - hh * 0.35, bx + sway * 0.7, y0 - hh * 0.7, bx + sway, y0 - hh);
        g.stroke();
      }
    }
  }
}
// The rocks you hide behind, each baked once: a big stone of the bed's kind, richer, with its own drift of silt.
const rockC = [];
function rockSprite(i) {
  if (rockC[i]) return rockC[i];
  const [x, w, h] = ROCKS[i];
  const box = [x - w - 30, BED - h - 22, w * 2 + 60, h + 40];
  const c = canvas(Math.ceil(box[2] * 2), Math.ceil(box[3] * 2));
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(-box[0], -box[1]);
  stone(g, x, w, h, 900 + i * 37, true);
  if (i === 1) fungus(g, x + w * 0.45, bedY(x) - h * 0.55, 3.4, 17);
  tuft(g, x - w * 0.9, 5, 10, 400 + i);
  tuft(g, x + w * 0.8, 4, 8, 410 + i);
  c.box = box;
  rockC[i] = c;
  return c;
}
// The drowned Fishery's pictures, painted under the Loading mark on the shaft's first frame, not as you go under (Dec 18: a 125 ms freeze on
// a slow PC right on the plunge).
function warmDeep() {
  caustics();
  bedBake();
  ROCKS.forEach((_, i) => rockSprite(i));
}
// The rocks you hide behind, over you, their crest weed waving.
function drawRocks(g, now, cx) {
  onPlane(g, cx, ZS, () => {
    ROCKS.forEach(([x, w, h], i) => {
      const c = rockSprite(i);
      g.drawImage(c, c.box[0], c.box[1], c.box[2], c.box[3]);
      weeds(g, now, -1e9, 1e9, [[x - w * 0.25, 18 + i * 4, i * 2.1, 2], [x + w * 0.3, 12, i * 1.3 + 1, 1]], bedY(x) + 3 - h * 0.96);
    });
  });
}
// A fish flapping on the jetty once the water's gone off it.
function fish(g, x, y, a, s) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  g.fillStyle = '#0b0a0a';
  g.beginPath();
  g.ellipse(0, 0, 8, 3.8, 0, 0, TAU);
  g.moveTo(6, 0);
  g.lineTo(12, -4.5);
  g.lineTo(12, 4.5);
  g.fill();
  g.fillStyle = '#93aaa6';
  g.beginPath();
  g.ellipse(-0.5, -0.3, 6.6, 2.5, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#d6e4e0';
  g.fillRect(-5, -1.6, 7, 0.9);
  g.fillStyle = '#0b0a0a';
  g.fillRect(-5.2, -1, 1.4, 1.4);
  g.restore();
}
const nrm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// A sinking weight's way down: it gathers speed for a moment, then falls at a steady rate (0-1 in, 0-1 of the way out).
const sinkU = (u) => {
  const k = 6;
  return (u - (1 - Math.exp(-u * k)) / k) / (1 - (1 - Math.exp(-k)) / k);
};
// A swimmer's progress over a stretch: a stroke and a glide, n of them (u 0-1 in, 0-1 of the way out), and the frame for each stroke.
const strokes = (u, n) => clamp01(u - (Math.sin(TAU * n * u) / (TAU * n)) * 0.8);
const strokeI = (u, n) => Math.floor(((((u * n) % 1) + 1) % 1) * 6);
// Where the light's line bends going into the water: the point on the surface where the beam from o to aim obeys the bend (water 1.33).
function refract(o, aim, L) {
  if (aim[1] <= L) return [aim[0], L];
  let lo = Math.min(o[0], aim[0]);
  let hi = Math.max(o[0], aim[0]);
  const f = (x) => {
    const s1 = (x - o[0]) / Math.hypot(x - o[0], L - o[1]);
    const s2 = (aim[0] - x) / Math.hypot(aim[0] - x, aim[1] - L);
    return s1 - 1.33 * s2;
  };
  for (let k = 0; k < 20; k++) {
    const m = (lo + hi) / 2;
    if ((f(m) > 0) === (f(hi) > 0)) hi = m;
    else lo = m;
  }
  return [(lo + hi) / 2, L];
}

export function fisheryEntrance(stop, you, boss, card) {
  addRodsStates();
  const [mx] = stop.start.you;
  const [hx] = stop.start.boss;
  let start = null;
  let lastT = 0;
  let lastNow = null;
  let camLast = null;
  let barsOut = null;
  let trauma = 0;
  let punch = 0;
  let cam = follower();
  // Where the camera is (for drawing on the plane in front, `ZS`) and how far under the water it looks (`uw`).
  let camX = DROP_X;
  let camY = 40;
  // The shaft (Nov 29): what the camera last showed there, when the pipe snapped, the bites out of the walls.
  let shaftView = null;
  let pipeT = null;
  let switched = false;
  // The asks: `lag` is the raw ms the film has been held back (slowed while one asks, held through a miss, rewound to try again);
  // when each was passed (film ms); the miss going on ({ k, at: now, t, p, tore }); what you hold; how long you've held Left for the anchor;
  // where you were when you cut his line.
  let lag = 0;
  const passed = ASKS.map(() => null);
  const tries = ASKS.map(() => 0);
  let caught = null;
  let down = false;
  let left = false;
  let swimHeld = 0;
  let stroke = -1;
  let underAt = null;
  let ringSide = 0.3;
  let grainPat = null;
  let up = false;
  let cuts = 0;
  let lastCutT = -1e9;
  // The swim's last stroke frame, when the basin next laps.
  let lastCi = -1;
  let lapAt = 0;
  // The ask last cued (sound, push in) and the last miss { k, at } for its card.
  let cued = -1;
  let lastMiss = null;
  let cutP = null;
  let trail = null;
  const dents = [];
  const fired = new Set();
  const bits = [];
  const rings = [];
  const sheets = [];
  let beat = -1e9;
  const ft = (now) => (start === null ? 0 : clock(now - start - lag));
  const current = () => passed.findIndex((d) => d === null);
  const asking = (now, kind) => {
    if (start === null || caught) return false;
    const k = current();
    const t = ft(now);
    return k >= 0 && ASKS[k].k === kind && t >= ASKS[k].ask && t < ASKS[k].off;
  };
  const scr = (x, y, z = 0) => (z ? pr(camX, x, y, z) : [x, y]);
  // The water's line: up by the vault, then out through the culvert.
  const level = (t) => mix(START, WATER_Y, g16(span(t, ...T.DRAIN)));
  const timeOfLevel = (y) => timeOfLevel0(y) + O;
  // When each floor comes up out of it (it pours off its edges a while after).
  const FL = FLOORS.map((p) => ({ p, at: timeOfLevel(p.y + 2) }));
  const JET = FL.find((f) => f.p === JETTY);
  // Waves across the basin: the plunge, the shark's hit on the staging, your weight coming over the stern, the shark up after you.
  const WAVES = [[T.PLUNGE, DROP_X, 6], [T.IMPACT, CAGE_X, 2], [T.HAUL[0] + 300, HOLD_X + 20, 4], [T.SNAP, HOLD_X - 10, 7]];
  const wave = (x, t) => {
    let y = 0;
    for (const [t0, x0, a] of WAVES) {
      if (t < t0) continue;
      const s = (t - t0) / 1000;
      const k = a * Math.exp(-s / 1.4);
      for (const d of [-1, 1]) {
        const q = (x - x0 - d * 380 * s) / 46;
        y += k * Math.exp(-q * q) * Math.cos(q * 1.6);
      }
    }
    return y;
  };
  // Dec 5 (Adrian: the surface "looks so unreal"): long swells that come and go in groups, the ripples, a fine chop, so no stretch repeats.
  const surf = (x, t, now) =>
    level(t) +
    Math.sin(x * 0.012 - now * 0.0009) * 1.9 * (0.55 + 0.45 * Math.sin(x * 0.0041 + now * 0.00031)) +
    Math.sin(x * 0.03 + now * 0.002) * 1.2 +
    Math.sin(x * 0.071 - now * 0.0017) * 0.8 * (0.6 + 0.4 * Math.sin(x * 0.0093 - now * 0.0005)) +
    Math.sin(x * 0.19 + now * 0.0061) * 0.3 +
    wave(x, t);
  const landAt = (b) => timeOfLevel(b.y + BOAT_FREE);
  // Over your stern and along the boards on your knees to where the fight starts you (Dec 10: further in than before, so it takes longer).
  const crawl = (t) => mix(HOLD_X + 4, mx, ease(span(t, mix(T.HAUL[0], T.HAUL[1], 0.55), Math.min(T.UP[0], T.HAUL[1] + 400))));
  // The boats on it: afloat by the vault, then down onto their cradles. His bow dips as he heaves the anchor; yours as you come over its end.
  function boatsAt(t, now) {
    const L = level(t);
    const out = BOATS.map((b, i) => {
      const y = Math.min(b.y, L - BOAT_FREE);
      const afloat = y < b.y;
      let d = afloat ? Math.sin(now / 520 + i * 2) * 1.2 + wave(b.x + b.w / 2, t) * 0.8 : 0;
      if (i === 0 && t > T.HAUL[0]) d += Math.exp(-(t - T.HAUL[0]) / 600) * 4 * Math.sin((t - T.HAUL[0]) / 170);
      // The shark hitting the water under your stern rocks your boat hard.
      if (i === 0 && t > T.SNAP) d += Math.exp(-(t - T.SNAP) / 450) * 6 * Math.sin((t - T.SNAP) / 110);
      const at = landAt(b);
      if (!afloat && t > at) d -= Math.exp(-(t - at) / 120) * 2.5 * Math.sin((t - at) / 40);
      return y + d;
    });
    // fishery.js reads `dx`: his boat still rowing in.
    out.dx = [0, t < T.GLIDE ? rowDx(t) : 0];
    return out;
  }

  // ---------- Bits: brick, grit, dust and silt, water, bubbles, splinters ----------
  const R = Math.random;
  const drops = (x, y, n, up = 3, spread = 30, fl) => {
    for (let i = 0; i < n; i++) bits.push({ k: 'drop', x: x + (R() - 0.5) * spread, y, vx: (R() - 0.5) * 3, vy: -R() * up - 1, s: 1.4 + R() * 1.8, life: 70, fl });
  };
  const bubbles = (x, y, n, spread, fl) => {
    for (let i = 0; i < n; i++) bits.push({ k: 'bub', x: x + (R() - 0.5) * spread, y: y + (R() - 0.5) * spread * 0.6, vx: 0, vy: -0.3 - R() * 0.8, s: 1 + R() * (n > 10 ? 3.2 : 2), life: 400, fl });
  };
  const silt = (x, y, n, s, spread, life = 160) => {
    for (let i = 0; i < n; i++) bits.push({ k: 'dust', x: x + (R() - 0.5) * spread, y: y - R() * spread * 0.4, vx: (R() - 0.5) * 1.4, vy: -0.15 - R() * 0.35, s: s * (0.6 + R() * 0.8), life, l0: life, float: true });
  };
  const ring = (x, s = 1, y = null) => rings.push({ x, y, t: 0, s });
  const sheet = (x, dir, h, w, t, y = null) => sheets.push({ x, dir, h, w, t0: t, y });
  const burst = () => {
    for (let i = 0; i < 10; i++) bits.push({ k: 'dust', x: DROP_X + (R() - 0.5) * 60, y: TOP + 40 + R() * 80, vx: (R() - 0.5) * 0.6, vy: 1.2 + R() * 1.5, s: 14 + R() * 16, life: 110 });
  };
  const shaftDrop = () => {
    for (let i = 0; i < 11; i++) bits.push({ k: 'brick', x: SX + (R() - 0.5) * 120, y: -1870 - R() * 180, vx: (R() - 0.5) * 1.2, vy: 4 + R() * 4, s: 4 + R() * 9, a: R() * 6, va: (R() - 0.5) * 0.3, life: 240 });
    for (let i = 0; i < 7; i++) bits.push({ k: 'dust', x: SX + (R() - 0.5) * 110, y: -1820 - R() * 60, vx: (R() - 0.5) * 0.6, vy: 2 + R(), s: 18 + R() * 16, life: 110 });
  };
  const wallHit = (xw, y, d, power) => {
    play('slam');
    play('hitbig');
    play('crumble');
    trauma = Math.max(trauma, 0.25 + 0.7 * power);
    punch = power;
    dents.push({ x: xw, y: y - 16, d, s: power });
    for (let i = 0; i < 12 * power; i++) bits.push({ k: 'brick', x: xw + d * 4, y: y - 32 + R() * 30, vx: d * (1 + R() * 3.6), vy: -1 - R() * 3.2, s: 3 + R() * 6, a: R() * 6, va: (R() - 0.5) * 0.5, life: 150 });
    for (let i = 0; i < 9 * power; i++) bits.push({ k: 'dust', x: xw + d * 6, y: y - 20 + (R() - 0.5) * 22, vx: d * (0.6 + R() * 1.8), vy: -0.4 - R() * 0.7, s: 10 + R() * 14, life: 90, float: true });
  };
  const pipeEnd = () => {
    const vy = shaftView?.c.y ?? PIPE.y;
    return [SX + (PIPE.x - SX) * sOf(112), vy + (PIPE.y - vy) * sOf(112)];
  };

  // ---------- You ----------
  // Treading: slow while you have air, ragged and fast as it runs out.
  const treadI = (now, t) => {
    const ms = mix(480, 900, clamp01(airAt(t) / 0.3));
    return Math.floor((((now / ms) % 1) + 1) % 1 * 8);
  };
  // The swim from a to b (via c, if given) over u 0-1, in n strokes: turned along the way you go; `flat` keeps you lying along the bed at
  // the end, otherwise you straighten up as you arrive.
  const bez = (a, c, b, u) => [mix(mix(a[0], c[0], u), mix(c[0], b[0], u), u), mix(mix(a[1], c[1], u), mix(c[1], b[1], u), u)];
  function swimTo(a, b, u, n, { via = null, flat = false } = {}) {
    const w = strokes(u, n);
    const c = via ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const p = bez(a, c, b, w);
    const q = bez(a, c, b, Math.min(1, w + 0.02));
    const dx = q[0] - p[0] || (b[0] - a[0]) * 0.01;
    const dy = q[1] - p[1];
    const f = b[0] >= a[0] ? 1 : -1;
    const along = nrm(Math.atan2(dy, dx) + Math.PI / 2);
    const lie = f * Math.PI / 2;
    const rot = flat ? mix(along, lie, ease(span(u, 0.7, 1))) : along * (1 - ease(span(u, 0.75, 1)));
    return [p, { cs: 'swim', ci: strokeI(u, n), rot, f }];
  }
  // Where you are and how: everything from the film's time and what you've done in the asks.
  function youAt(t, now) {
    if (t < SWITCH) return shaftYou(t);
    if (t < T.FALL[0]) return null;
    const L = level(t);
    const bob = Math.sin(now / 420) * 2;
    if (t < T.PLUNGE) {
      const u = span(t, ...T.FALL);
      return { x: DROP_X, y: mix(TOP, START + 14, u * u), z: ZS, f: 1, cs: 'air', ci: 6, air: true, rot: Math.sin(u * 4) * 0.06 };
    }
    if (t < T.SINK0[1]) {
      const u = span(t, ...T.SINK0);
      const k = easeOut(u);
      return { x: mix(DROP_X, SANK[0], k), y: mix(START + 14, SANK[1], k) + bob * k, z: ZS, f: 1, cs: u < 0.45 ? 'tumble' : 'tread', ci: u < 0.45 ? 0 : treadI(now, t), rot: -1.1 * (1 - k) * (1 - k), under: true };
    }
    let p;
    let pose;
    let z = ZS;
    let still = 1;
    const tread = (f) => ({ cs: 'tread', ci: treadI(now, t), rot: 0, f });
    // Crouched behind a rock, watching over it.
    // Not all the way down: head and shoulders over the stone, watching.
    // Holding Down: all the way down behind it.
    const crouch = (r, f = 1) => [[r[0], r[1] + (down ? 3 : 0)], { cs: 'crouch', ci: down ? 0 : 3, rot: 0, f }];
    if (t < T.DIVE[0]) [p, pose] = [SANK, tread(1)];
    // Down to the first rock: behind it, crouched, watching the beam come along the bed.
    else if (t < T.DIVE[1]) [p, pose] = swimTo(SANK, RA, span(t, ...T.DIVE), 3, { via: [548, 440] });
    else if (passed[K.go1] === null) {
      // Hold Left once it's clear and you swim for the next rock, as far as you've held it; let go and you stop where you are.
      const u = current() === K.go1 ? clamp01(swimHeld / SWIM_MS) : 0;
      if (u <= 0) [p, pose] = crouch(RA);
      else [p, pose] = swimTo(RA, RB, u, 2, { via: [(RA[0] + RB[0]) / 2, 460] });
      still = u > 0 ? 1 : 0.4;
    } else if (passed[K.dodge] === null || t < passed[K.dodge]) [p, pose] = crouch(RB);
    // The dodge: a hard kick out past the rock's end, out of the hook's line.
    else if (t < passed[K.dodge] + 420) {
      const u = easeOut(span(t, passed[K.dodge], passed[K.dodge] + 420));
      [p, pose] = [[mix(RB[0], DB[0], u), RB[1] - Math.sin(u * Math.PI) * 9], { cs: 'swim', ci: Math.floor(u * 6) % 6, rot: -Math.PI / 2 * 0.8, f: -1 }];
    }
    // Low by the rock's end, holding your breath; then along the bed, into his hanging hook.
    else if (t < T.LEAVE[0]) [p, pose] = crouch(DB, -1);
    else if (t < T.SNAG) [p, pose] = swimTo(DB, LEAVE3, span(t, ...T.LEAVE), 2);
    // His hook in your coat: hauled up toward the light; you fight it, then the knife.
    else if (t < T.CUT && passed[K.cut] === null) {
      const u = ease(span(t, T.SNAG, T.CUT));
      const jerk = Math.exp(-(t - T.SNAG) / 120) * 8;
      p = [mix(LEAVE3[0], DRAG_TO[0], u), mix(LEAVE3[1], DRAG_TO[1], u) - jerk];
      pose = t - T.SNAG < 420 ? { cs: 'hit', ci: Math.min(5, Math.floor(((t - T.SNAG) / 420) * 6)), rot: 0.3, f: -1 } : { cs: 'tread', ci: Math.floor(now / 90) % 8, rot: 0.22, f: -1 };
    } else if (t < T.SWIM4[0] || (passed[K.cut] !== null && t < T.DROP[1])) {
      // Cut free: you drop back from where the line held you.
      const c = cutP ?? DRAG_TO;
      const u = easeOut(span(t, ...T.DROP));
      [p, pose] = [[c[0] - 10 * u, c[1] + 46 * u], { cs: u < 0.6 ? 'tumble' : 'tread', ci: u < 0.6 ? 0 : treadI(now, t), rot: -0.7 * (1 - u), f: -1 }];
    } else if (t < T.SWIM4[1]) {
      const c = cutP ?? DRAG_TO;
      [p, pose] = swimTo([c[0] - 10, c[1] + 46], RB, span(t, ...T.SWIM4), 3, { via: [RB[0] + 34, 420] });
    } else if (passed[K.go2] === null || t < passed[K.go2]) {
      // Behind the second rock while it comes and goes; hold Left when it's turned away and you go for the last one.
      const u = current() === K.go2 ? clamp01(swimHeld / SWIM_MS) : 0;
      if (u <= 0) [p, pose] = crouch(RB);
      else [p, pose] = swimTo(RB, RC, u, 2, { via: [(RB[0] + RC[0]) / 2, 462] });
      still = u > 0 ? 1 : 0.25;
    } else if (t < T.CROSS[0]) {
      // Behind the last rock as it comes (held down, it goes over you into the staging).
      [p, pose] = crouch(RC, 1);
      still = 0.3;
    }
    // In the silt it threw up, across to under your own boat's hull.
    else if (t < T.CROSS[1]) [p, pose] = swimTo(RC, HULL, span(t, ...T.CROSS), 4, { via: [250, 330] });
    else if (t < T.HOLD[0]) {
      [p, pose] = [HULL, { cs: 'tread', ci: Math.floor(now / 900) % 8, rot: 0, f: 1 }];
      still = 0.3;
    } else {
      // Out to your boat's far end, and a hand on it as the water goes; over it once it's down; up, to your spot.
      const deck = boatsAt(t, now)[0];
      const hang = [HOLD_X, deck + 40];
      if (t < T.HOLD[1]) {
        const u = span(t, ...T.HOLD);
        [p, pose] = swimTo(HULL, hang, u, 2);
        z = ZS * (1 - ease(u));
      } else if (t < T.HAUL[0]) return { x: hang[0], y: hang[1], f: 1, cs: 'hang', ci: 0, wet: true, under: hang[1] - 30 > L };
      else if (t < T.HAUL[1]) {
        const u = span(t, ...T.HAUL);
        if (u < 0.55) return { x: HOLD_X + 8 * u, y: mix(deck + 40, deck + 6, ease(u / 0.55)), f: 1, cs: 'hang', ci: Math.floor((u / 0.55) * 8) % 8, wet: true };
        return { x: crawl(t), y: deck, f: 1, cs: 'crouch', ci: 0, ground: true, wet: true };
      } else if (t < T.UP[0]) return { x: crawl(t), y: deck, f: 1, cs: 'crouch', ci: 0, ground: true, wet: true };
      else {
        const u = span(t, ...T.UP);
        if (u < 1) return { x: mx, y: deck, f: 1, cs: 'crouch', ci: Math.min(7, Math.floor(u * 8)), ground: true, wet: true };
        // Dec 10 (Adrian: walking to your spots at the face-off "looks unreal"): you got up where you stand; no walk.
        return { x: mx, y: deck, f: 1, ground: true, wet: t < T.WALK[1] };
      }
    }
    // A miss: what took you drags you off your line, a twist and you tear free (a hook), or you're knocked tumbling (the shark).
    if (caught) {
      const u = clamp01((now - caught.at) / CAUGHT_MS);
      const kind = ASKS[caught.k].k;
      const q = caught.p ?? { x: p[0], y: p[1] };
      const shark = bySharks(kind);
      const to = shark ? [-1, -0.4] : kind === 'dodge' ? (([ex, ey]) => [ex - q.x, ey - q.y])(entryOf(t, now, q.x, q.y)) : kind === 'cut' ? [0.3, -1] : [0, -1];
      const d = Math.hypot(to[0], to[1]) || 1;
      const pull = u < 0.4 ? easeOut(u / 0.4) : shark ? 1 : 1 - ease(span(u, 0.5, 1));
      const reach = shark ? 70 : 56;
      p = [q.x + (to[0] / d) * reach * pull, q.y + (to[1] / d) * reach * pull];
      const f = to[0] >= 0 ? 1 : -1;
      if (u < 0.45) pose = { cs: 'hit', ci: Math.min(5, Math.floor((u / 0.45) * 6)), rot: 0.35 * f, f };
      else pose = { cs: 'tumble', ci: 0, rot: f * TAU * ease(span(u, 0.45, 0.85)), f };
    }
    return { x: p[0], y: p[1] + bob * still, z, under: true, ...pose };
  }

  // ---------- Rods, his lamp, his hooks, the anchor ----------
  const fr = (t, a, b, n) => Math.max(0, Math.min(n - 1, Math.floor(((t - a) / (b - a)) * n)));
  // Leaning out over his bow, watching the water under his lamp.
  const watching = (t) =>
    win(t, T.LAMP, T.C2 - 450, 300) + win(t, T.HIT2 + 700, T.C3 - 450, 300) + win(t, T.BOW[1], T.TURN, 300);
  // His boat rowed in from the left (Dec 5): how far short of its berth it still is.
  const rowDx = (t) => -ROW_D * (1 - easeOut(span(t, T.ROW[0], T.GLIDE)));
  function rodsAt(t, now) {
    const deck = boatsAt(t, now)[1];
    const at = { x: R0, y: deck, f: -1, ground: true };
    // Rowing, his back to where you come in; at the splash he stops, then turns to it.
    if (t < T.LOOK) {
      const x = R0 + rowDx(t);
      return { ...at, x, f: 1, cs: 'rorow', ci: t < T.ROW[1] ? Math.floor(((t - T.ROW[0]) / STROKE) * 6) % 6 : 0 };
    }
    if (t < T.GLIDE) at.x = R0 + rowDx(t);
    if (t >= T.SHOTS[0] && t < T.SHOTS[1]) {
      const lean = win(t, T.SHOTS[0], T.SHOTS[1], 300);
      const kick = T.FIRE.reduce((s, a) => s + (t >= a ? Math.exp(-(t - a) / 90) : 0), 0);
      return { ...at, x: R0 - 8 * lean, rot: -(0.5 * lean - 0.14 * kick) };
    }
    const look = { ...at, cs: 'rorest', ci: 0, rot: -0.24 * Math.min(1, watching(t)) };
    if (t < T.TURN) {
      if (caught) return { ...at, cs: 'rohaul', ci: 2 };
      // A cast: the rod back and whipped forward, then held out while the hook's down.
      const cast = (c, end) => (t < c - 450 ? null : t < c ? { ...at, cs: 'rocast', ci: fr(t, c - 450, c - 120, 6) } : t < end ? { ...at, cs: 'rocast', ci: 5 } : null);
      let p = cast(T.C2, T.HIT2);
      // The strike: a hard yank up and back, then the reel.
      if (!p && t >= T.HIT2 && t < T.HIT2 + 700) p = { ...at, cs: 'rohaul', ci: t < T.HIT2 + 160 ? fr(t, T.HIT2, T.HIT2 + 160, 3) : 2 };
      p ??= cast(T.C3, T.SNAG);
      // Hauling you up by your coat; then the line parts and he staggers back, nearly over, and gets his feet.
      if (!p && t >= T.SNAG && t < T.CUT) p = { ...at, cs: 'rohaul', ci: fr(t, T.SNAG, T.SNAG + 400, 3) };
      if (!p && t >= T.CUT && t < T.CUT + 800) {
        const u = span(t, T.CUT, T.CUT + 800);
        p = { ...at, x: R0 + 16 * easeOut(Math.min(1, u * 2)) * (1 - ease(span(u, 0.6, 1)) * 0.6), cs: 'rohaul', ci: 2, rot: 0.32 * Math.sin(Math.min(1, u * 1.4) * Math.PI) };
      }
      // To his stern, the culvert gate's chain pulled hand over hand, back to his bow to watch his fish work.
      if (!p && t >= T.STERN[0] && t < T.STERN[1]) p = { ...at, x: mix(R0, R1, ease(span(t, ...T.STERN))), f: 1, vx: 2 };
      if (!p && t >= T.STERN[1] && t < T.BOW[0]) p = { ...at, x: R1, f: 1, cs: 'rohaul', ci: t < T.GYANK ? 0 : t < T.GYANK + 120 ? 1 : 2 };
      if (!p && t >= T.BOW[0] && t < T.BOW[1]) p = { ...at, x: mix(R1, R0, ease(span(t, ...T.BOW))), f: -1, vx: -2 };
      return p ?? look;
    }
    if (t < T.STEP[1]) {
      const walking = t > T.STEP[0];
      return { ...at, x: mix(R0, R1, ease(span(t, ...T.STEP))), f: 1, ...(walking ? { vx: 2 } : { cs: 'rorest', ci: 0 }) };
    }
    if (t < T.WALK[0]) return { ...at, x: R1, f: 1, cs: 'rohaul', ci: t < T.YANK ? 0 : t < T.YANK + 120 ? 1 : 2 };
    // Dec 10: he turns to you where he stands (his spot is the chain's, R1); no walk.
    return { ...at, x: hx, f: -1, cs: 'rorest', ci: 0 };
  }
  // His oar (Dec 5): in his fists through its thole on the gunwale behind him while he rows; after, left in the thole, handle up.
  // [handle, blade end].
  function oarOf(p, t, now) {
    const deck = boatsAt(t, now)[1];
    const piv = [R0 + (t < T.GLIDE ? rowDx(t) : 0) - 24, deck - 9];
    const [hx, hy] = rodsHand('rorow', p.ci);
    const h = [p.x + p.f * hx, p.y + hy];
    const d = Math.hypot(piv[0] - h[0], piv[1] - h[1]);
    return [h, [h[0] + ((piv[0] - h[0]) / d) * 112, h[1] + ((piv[1] - h[1]) / d) * 112]];
  }
  function drawOar(g, p, t, now) {
    const [h, e] = oarOf(p, t, now);
    const a = Math.atan2(e[1] - h[1], e[0] - h[0]);
    const L = Math.hypot(e[0] - h[0], e[1] - h[1]);
    g.save();
    g.translate(h[0], h[1]);
    g.rotate(a);
    g.lineCap = 'round';
    for (const [c, w, y] of [[INKC, 4.4, 0], ['#6a5236', 2.4, 0], ['#9a7a50', 0.8, -0.6]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-3, y);
      g.lineTo(L - 20, y);
      g.stroke();
    }
    g.fillStyle = INKC;
    g.beginPath();
    g.ellipse(L - 11, 0, 13, 4.6, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#7d6242';
    g.beginPath();
    g.ellipse(L - 11, 0, 11.5, 3.1, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  // "!" over his head as he hears the splash (Dec 5, Adrian).
  function drawSeen(g, p, t) {
    const s = t - T.SEE;
    if (s < 0 || s > 1100) return;
    const pop = s < 160 ? easeOut(s / 160) * 1.25 : 1.25 - 0.25 * ease(span(s, 160, 320));
    g.save();
    g.globalAlpha = 1 - ease(span(s, 850, 1100));
    g.translate(p.x + p.f * 2, p.y - 86 - 4 * ease(span(s, 0, 300)));
    g.scale(pop, pop);
    g.font = '800 22px Sora, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.strokeStyle = INKC;
    g.lineWidth = 5;
    g.strokeText('!', 0, 0);
    g.fillStyle = '#fff1b8';
    g.fillText('!', 0, 0);
    g.restore();
  }
  // The lamp on his hat: where it is on him (his lean turns it about his middle).
  function lampOf(p) {
    const v = [p.f * 11.4, -41];
    const c = Math.cos(p.rot || 0);
    const s = Math.sin(p.rot || 0);
    return [p.x + v[0] * c - v[1] * s, p.y - 18 + v[0] * s + v[1] * c];
  }
  // The old anchor: { x, y (its ring), z, a (its turn) }, lying on its side on the jetty.
  const anchorAt = () => ({ x: A0[0], y: A0[1], z: 0, a: Math.PI / 2 + 0.12 });
  // The shark: { X, Y (where it shows on the play line), z (its depth), dir, a (pitch), jaw, turn, beat, k (how much of it you see) }, or
  // null while it's in the culvert or gone down. Its middle, not its nose.
  // Dec 5 (Adrian: the shark "moves too fast on all scene ... no physics and realism"): its path (`sharkPath`) averaged over a window
  // centred on now, so every start, stop and turn takes time, as a heavy fish's does, and it faces the way it is really going. The lunge
  // at your stern keeps a short window so it still breaks the water.
  function sharkAt(t, now) {
    const raw = sharkPath(t, now);
    if (!raw || (caught && bySharks(ASKS[caught.k].k))) return raw;
    const W = 900 - 650 * win(t, T.SNAP - 900, T.SNAP + 1100, 300);
    let sw = 0;
    let X = 0;
    let Y = 0;
    let z = 0;
    let a = 0;
    let ahead = 0;
    let behind = 0;
    let na = 0;
    let nb = 0;
    for (let i = 0; i < 9; i++) {
      const o = (i / 8 - 0.5) * W;
      const s = sharkPath(t + o, now);
      if (!s) continue;
      const w = 1 - Math.abs(o) / (W * 0.6);
      sw += w;
      X += s.X * w;
      Y += s.Y * w;
      z += s.z * w;
      a += s.a * w;
      if (o > 0) (ahead += s.X), na++;
      else if (o < 0) (behind += s.X), nb++;
    }
    const v = na && nb ? ahead / na - behind / nb : 0;
    return { ...raw, X: X / sw, Y: Y / sw, z: z / sw, a: a / sw, dir: Math.abs(v) > 8 ? Math.sign(v) : raw.dir };
  }
  function sharkPath(t, now) {
    if (t < T.STIR) return null;
    const mid = (eye, dir) => [eye[0] - dir * 0.36 * SHARK_S, eye[1] + 8];
    const E = mid(EYE_AT, -1);
    const sw = (u) => ease(clamp01(u));
    // A miss on the last go: it comes back the moment you're in the open and hits you.
    if (caught && bySharks(ASKS[caught.k].k)) {
      const u = clamp01((now - caught.at) / (CAUGHT_MS * 0.5));
      const q = caught.p ?? { x: RB[0], y: RB[1] };
      return { X: mix(560, q.x - 120, u * u), Y: mix(430, q.y - 36, u), z: ZS, dir: -1, a: 0.05, jaw: u < 0.7 ? Math.min(1, u * 2.4) : 1 - (u - 0.7) / 0.3, turn: 0, beat: 2.2, k: 1 };
    }
    // Out of the culvert, slow, along the far side of the bed in the dark; held where his lamp finds it, drifting.
    if (t < T.PASS[0]) {
      const u = span(t, T.STIR, T.PASS[0]);
      return { X: mix(GATE.x + 20, E[0] + 4, sw(u)), Y: mix(446, E[1], sw(u)), z: mix(60, ZS, sw(u)), dir: -1, a: 0.03, jaw: 0, turn: 0, beat: 0.45, k: 0.25 + 0.75 * clamp01(u * 1.5) };
    }
    // Over your rock: it comes in close (out of the play line toward you) and slides the length of the screen just over your head.
    if (t < T.PASS[1]) {
      const u = span(t, ...T.PASS);
      return { X: mix(E[0] + 4, RB[0] - 300, u), Y: mix(E[1], 384, sw(u / 0.4)), z: mix(ZS, ZN, sw(u / 0.35)), dir: -1, a: -0.03 + 0.04 * Math.sin(u * 3), jaw: 0, turn: 0, beat: 0.75, k: 1 };
    }
    // It turns away into the dark behind, and cruises off right, his light on it.
    if (t < T.AWAY[1]) {
      const u = span(t, ...T.AWAY);
      // On a little way left, then round and back right (never swimming backward).
      const X = u < 0.35 ? mix(RB[0] - 300, 40, easeOut(u / 0.35)) : mix(40, 300, sw((u - 0.35) / 0.65));
      return { X, Y: mix(384, 404, u), z: mix(ZN, 120, sw(u)), dir: u < 0.35 ? -1 : 1, a: 0, jaw: 0, turn: 0, beat: 0.9, k: 1 };
    }
    const back = T.CHARGE[0] - 600;
    if (t < back) {
      const u = span(t, T.AWAY[1], back);
      return { X: mix(300, 560, sw(u)), Y: 404 + Math.sin(u * 4) * 8, z: 120, dir: 1, a: 0, jaw: 0, turn: 0, beat: 0.6, k: 1 };
    }
    if (t < T.CHARGE[0]) {
      const u = span(t, back, T.CHARGE[0]);
      return { X: 560 + 14 * Math.sin(u * Math.PI), Y: 410, z: 120, dir: u < 0.5 ? 1 : -1, a: 0, jaw: 0, turn: 0, beat: 1, k: 1 };
    }
    // It comes for you, faster and faster, mouth opening; over the last rock and into the staging.
    if (t < T.IMPACT) {
      const u = span(t, ...T.CHARGE);
      const v = u * u;
      return { X: mix(560, CAGE_X - 30, v), Y: mix(410, 446, v) - Math.sin(Math.PI * clamp01((v - 0.55) / 0.4)) * 16, z: mix(120, ZS, sw(u / 0.7)), dir: -1, a: 0.06, jaw: clamp01((u - 0.55) / 0.3), turn: 0, beat: 2.4, k: 1 };
    }
    // It backs out of the wreck shaking its head, turns off into its own silt; dim, circling, while you cross.
    if (t < T.IMPACT + 1500) {
      const u = span(t, T.IMPACT, T.IMPACT + 1500);
      return { X: mix(CAGE_X - 30, 380, sw(u)), Y: 446 - 20 * u, z: mix(ZS, 80, sw(u)), dir: u < 0.45 ? -1 : 1, a: Math.sin(u * 18) * 0.1 * (1 - u), jaw: 0, turn: 0, beat: 1.4, k: 1 - 0.4 * u };
    }
    const deck = boatsAt(t, now)[0];
    const rise = T.SNAP - 700;
    if (t < rise) {
      const u = span(t, T.IMPACT + 1500, rise);
      return { X: mix(380, 200, sw(u)), Y: mix(426, 436, u), z: mix(80, 30, u), dir: -1, a: 0, jaw: 0, turn: 0, beat: 0.8, k: 0.6 + 0.4 * u };
    }
    // Up from under your stern after your legs: nose up, mouth wide, out of the water, the snap, and back down.
    if (t < T.SNAP + 1000) {
      if (t < T.SNAP) {
        const u = span(t, rise, T.SNAP);
        return { X: mix(200, HOLD_X - 4, sw(u)), Y: mix(436, deck + 40, u * u), z: mix(30, ZS + 8, u), dir: -1, a: -mix(0, 1.2, sw(u)), jaw: clamp01((u - 0.5) / 0.35), turn: 0, beat: 2.6, k: 1 };
      }
      const u = span(t, T.SNAP, T.SNAP + 1000);
      const up = u < 0.25 ? sw(u / 0.25) : 1 - sw((u - 0.25) / 0.75);
      return { X: HOLD_X - 4 - 10 * u, Y: deck + 40 - 70 * up + 60 * Math.max(0, u - 0.6), z: ZS + 8, dir: -1, a: -(mix(1.2, 1.35, up) - 0.9 * Math.max(0, u - 0.4)), jaw: u < 0.1 ? 1 - u / 0.1 : 0, turn: 0, beat: 1.5, k: 1 };
    }
    // Dec 5 (Adrian: it jumped and was gone at once; "make him roam around", no fin): it noses back down and goes round the basin in the
    // deep, slow, down with the water as it goes out, till the film ends (Adrian: gone after the face-off; the fight's fin takes over).
    const e0 = T.SNAP + 1000;
    const s = (t - e0) / 3400;
    const L = level(t);
    const roam = { X: 470 - 400 * Math.cos(s), Y: Math.max(L + 45, Math.min(BED - 40, 396 + Math.sin(s * 1.7) * 16)), z: 25 + 25 * Math.sin(s * 0.8), dir: Math.sin(s) >= 0 ? 1 : -1, a: 0.04 * Math.cos(s * 1.7), jaw: 0, turn: 0, beat: 0.7, k: 1 - span(t, T.DONE - 700, T.DONE) };
    if (roam.k <= 0.02) return null;
    const u = span(t, e0, e0 + 1400);
    if (u >= 1) return roam;
    const w = ease(u);
    return { ...roam, X: mix(HOLD_X - 14, roam.X, w), Y: mix(deck + 64, roam.Y, w), z: mix(ZS + 8, roam.z, w), dir: u < 0.35 ? -1 : roam.dir, a: u < 0.3 ? mix(-0.66, 0.7, u / 0.3) : mix(0.7, roam.a, (u - 0.3) / 0.7), beat: 1.2 };
  }
  // Its fin on the surface while the water goes out, circling, then down into the sump once the floors come up: [x, dir, k] or null.
  // The shark drawn at its depth: the water between it and you laid over it; his lamp lighting its flank and its eye where the beam is.
  // Dec 5 (Adrian: "i dont like how it changes sizes evertime, stick to one only"): always the size it is on your plane; depth only fogs it.
  function drawSharkAt(g, sh, t, now) {
    const sc = sOf(ZS);
    const x = camX + (sh.X - camX) / sc;
    const y = VY + (sh.Y - VY) / sc;
    const b = beamAt(t, now);
    const near = b ? clamp01(1 - Math.hypot(sh.X - b.aim[0], sh.Y - b.aim[1]) / (SHARK_S * 0.75)) : 0;
    const ex = sh.X + sh.dir * 0.36 * SHARK_S * (1 - 0.82 * (sh.turn ?? 0));
    const eyeLit = b ? clamp01(1 - Math.hypot(ex - b.aim[0], sh.Y - 8 - b.aim[1]) / 70) : 0;
    const fog = clamp01((sh.z > ZS ? 0.12 + (sh.z - ZS) / 260 : sh.z < ZS - 100 ? 0.5 : 0.22) + (1 - sh.k));
    g.save();
    g.globalAlpha = Math.min(1, sh.k * 1.6);
    onPlane(g, camX, ZS, () => drawShark(g, x, y, SHARK_S, sh.dir, sh.a, now, { jaw: sh.jaw, turn: sh.turn, beat: sh.beat, lit: near * (b?.a ?? 0), shine: Math.max(eyeLit, sh.z < ZS - 100 ? 0.25 : 0) * (b?.a ?? 0), fog: [sh.z < ZS - 100 ? '2,8,8' : '5,20,19', fog] }));
    g.restore();
  }
  // The culvert in the right wall under the water: a brick arch, black inside, its iron grille drawn up into the wall when he pulls.
  function drawGate(g, t) {
    if (level(t) > GATE.top - 10) return;
    const lift = ease(span(t, ...T.GATE));
    const jolt = t > T.GATE[0] && t < T.GATE[1] ? Math.sin(t / 37) * 1.2 : 0;
    onPlane(g, camX, 30, () => {
      const { x, w, top } = GATE;
      const bot = BED + 2;
      g.fillStyle = '#020505';
      g.beginPath();
      g.moveTo(x, bot);
      g.lineTo(x, top + w / 2);
      g.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
      g.lineTo(x + w, bot);
      g.fill();
      // Its voussoirs: a ring of dark brick with lighter faces.
      for (let i = 0; i <= 9; i++) {
        const a = Math.PI + (i / 9) * Math.PI;
        const r0 = w / 2;
        const cx = x + w / 2;
        const cy = top + w / 2;
        g.fillStyle = INKC;
        g.beginPath();
        g.moveTo(cx + Math.cos(a - 0.17) * r0, cy + Math.sin(a - 0.17) * r0);
        g.lineTo(cx + Math.cos(a - 0.17) * (r0 + 14), cy + Math.sin(a - 0.17) * (r0 + 14));
        g.lineTo(cx + Math.cos(a + 0.17) * (r0 + 14), cy + Math.sin(a + 0.17) * (r0 + 14));
        g.lineTo(cx + Math.cos(a + 0.17) * r0, cy + Math.sin(a + 0.17) * r0);
        g.fill();
        g.fillStyle = i % 2 ? '#3a2a22' : '#4a342a';
        g.beginPath();
        g.moveTo(cx + Math.cos(a - 0.14) * (r0 + 1.5), cy + Math.sin(a - 0.14) * (r0 + 1.5));
        g.lineTo(cx + Math.cos(a - 0.14) * (r0 + 12.5), cy + Math.sin(a - 0.14) * (r0 + 12.5));
        g.lineTo(cx + Math.cos(a + 0.14) * (r0 + 12.5), cy + Math.sin(a + 0.14) * (r0 + 12.5));
        g.lineTo(cx + Math.cos(a + 0.14) * (r0 + 1.5), cy + Math.sin(a + 0.14) * (r0 + 1.5));
        g.fill();
      }
      // The grille: square iron bars and two rails, rust and weed on its foot, slid up into the wall above the arch.
      g.save();
      g.beginPath();
      g.moveTo(x, bot);
      g.lineTo(x, top + w / 2);
      g.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
      g.lineTo(x + w, bot);
      g.clip();
      const gy = -(bot - top + 10) * lift + jolt;
      for (let i = 0; i < 7; i++) {
        const bx = x + 7 + i * ((w - 14) / 6);
        g.fillStyle = INKC;
        g.fillRect(bx - 3, top - 10 + gy, 6, bot - top + 12);
        g.fillStyle = i % 2 ? '#3a3836' : '#4a4642';
        g.fillRect(bx - 1.8, top - 10 + gy, 3, bot - top + 12);
      }
      for (const ry of [top + 30, bot - 26]) {
        g.fillStyle = INKC;
        g.fillRect(x, ry + gy - 3, w, 7);
        g.fillStyle = '#4a4642';
        g.fillRect(x, ry + gy - 1.5, w, 3);
        g.fillStyle = RUSTC;
        g.fillRect(x + 12, ry + gy - 1, 10, 2);
        g.fillRect(x + w - 30, ry + gy, 8, 2);
      }
      g.fillStyle = '#1e2e1c';
      for (let i = 0; i < 9; i++) g.fillRect(x + 4 + i * 10, bot - 6 + gy - (i % 3) * 3, 4, 8 + (i % 3) * 3);
      g.restore();
    });
  }
  // The hook in play: { x, y, a, e (where its line goes in), taut, sink (draw the sinker), lying }, or null.
  function hookAt(t, now) {
    const L = level(t);
    const hang = (h, extra = {}) => {
      const e = entryOf(t, now, h.x, h.y);
      return { ...h, e, a: Math.atan2(h.y - e[1], h.x - e[0]), ...extra };
    };
    // A hook on your coat, at your back.
    const onYou = () => {
      const p = youAt(t, now);
      return hang({ x: p.x - p.f * 5, y: p.y - 30 }, { taut: true });
    };
    if (t >= T.C2 && t < T.HIT2 + 900) {
      if (caught && ASKS[caught.k].k === 'dodge') return onYou();
      if (t < T.SINK2[1]) {
        const u = span(t, ...T.SINK2);
        return hang({ x: mix(E2[0], B2[0], u) + Math.sin(u * 5) * 2.5 * (1 - u), y: mix(L + 4, B2[1], sinkU(u)) }, { sink: true });
      }
      // On the bed by you, on its side, the line slack; then struck straight up along the line.
      const e = entryOf(t, now, B2[0], B2[1]);
      if (t < T.HIT2) return { x: B2[0], y: B2[1], e, a: Math.PI / 2 + 1.1, sink: true, lying: true };
      // Dec 5 (Adrian: the hook "so straight ... unreal"): it doesn't fly along a ruler. Jerked off the bed it lifts first, then swings
      // round toward where his line goes in, the water dragging it, tumbling on its eye, the line bowed back behind it.
      const s = t - T.HIT2;
      const d = [e[0] - B2[0], e[1] - B2[1]];
      const n = Math.hypot(d[0], d[1]);
      const run = s < 260 ? 160 * (1 - Math.exp(-s / 70)) : 160 * (1 - Math.exp(-260 / 70)) + (n - 160) * ease(span(s, 260, 900));
      const u = Math.min(1, run / n);
      const c = [B2[0] + d[0] * 0.1, B2[1] - n * 0.42];
      const at = (v) => [mix(mix(B2[0], c[0], v), mix(c[0], e[0], v), v), mix(mix(B2[1], c[1], v), mix(c[1], e[1], v), v)];
      const [x, y] = at(u);
      const bow = 16 * Math.exp(-s / 300) * (1 - u);
      // It hangs off the bowed line's end (`line` draws the bow as a sag at the middle), rocking a little on its eye.
      const tumble = Math.sin(s / 55) * 0.4 * Math.exp(-s / 380);
      return { x, y, e, a: Math.atan2(y - ((y + e[1]) / 2 + bow), x - (x + e[0]) / 2) + tumble, taut: true, sink: true, bow };
    }
    if (t >= T.C3 && t < T.CUT + 1600) {
      if (t < T.SINK3[1]) {
        const u = span(t, ...T.SINK3);
        return hang({ x: mix(E3[0], HANG3[0], u), y: mix(L + 4, HANG3[1], sinkU(u)) }, { sink: true });
      }
      if (t < T.SNAG) return hang({ x: HANG3[0] + Math.sin(now / 700) * 1.5, y: HANG3[1] + Math.sin(now / 900) * 1.2 }, { sink: true });
      if (t < T.CUT && passed[K.cut] === null) return onYou();
      // Cut: the hook and its short end pulled from your coat and let go, sinking away.
      const c = cutP ?? DRAG_TO;
      const u = span(t, T.CUT, T.CUT + 1600);
      return { x: c[0] - 4 + Math.sin(u * 6) * 3, y: c[1] - 26 + 120 * sinkU(u), e: null, a: Math.PI / 2 + Math.sin(u * 5) * 0.4, sink: true, fade: 1 - span(u, 0.6, 1) };
    }
    return null;
  }
  // His rod's tip (any pose that isn't holding the rod out counts as the held cast).
  function tipOf(p) {
    const tp = p.cs === 'rocast' || p.cs === 'rohaul' ? rodTipOf(p.cs, p.ci) : rodTipOf('rocast', 5);
    let tx = p.x + tp[0] * p.f;
    let ty = p.y + tp[1];
    if (p.rot) {
      const [c, s] = [Math.cos(p.rot), Math.sin(p.rot)];
      const [dx, dy] = [tx - p.x, ty - p.y + 18];
      [tx, ty] = [p.x + dx * c - dy * s, p.y - 18 + dx * s + dy * c];
    }
    return [tx, ty];
  }
  // Where his line goes into the water: on the straight line from his rod's tip to the hook (Dec 5, Adrian: it came straight down from
  // the middle of the screen while he stood off to the right).
  function entryOf(t, now, hx, hy) {
    const [tx, ty] = tipOf(rodsAt(t, now));
    const L = level(t);
    return [mix(tx, hx, clamp01((L - ty) / Math.max(1, hy - ty))), L];
  }
  // His line: the rod's tip to where it goes in (sagging in the air), then under the water to the hook, straight when he pulls, slack
  // when it lies; the sinker above the hook.
  function line(g, p, t, now) {
    if (t >= T.TURN || (p.cs !== 'rocast' && p.cs !== 'rohaul') || (t >= T.STERN[0] && t < T.BOW[1])) return;
    const h = hookAt(t, now);
    const casting = [T.C2, T.C3].find((c) => t >= c - 240 && t < c);
    if (!h && casting === undefined) return;
    const [tx, ty] = tipOf(p);
    const pen = (x0, y0, x1, y1, sag, a) => {
      g.strokeStyle = `rgba(240,236,220,${a})`;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1);
      g.stroke();
    };
    if (casting !== undefined) {
      // Flying out to the water, the sinker and hook swinging on the end.
      const e = casting === T.C2 ? E2 : E3;
      const [ex, ey] = scr(e[0], level(t), ZS);
      const u = easeOut(span(t, casting - 240, casting));
      const x = mix(tx, ex, u);
      const y = mix(ty, ey, u) - Math.sin(u * Math.PI) * 34;
      pen(tx, ty, x, y, 8, 0.85);
      sinker(g, x, y, Math.PI / 2);
      return;
    }
    if (!h.e) {
      onPlane(g, camX, ZS, () => {
        g.globalAlpha = h.fade ?? 1;
        g.strokeStyle = 'rgba(240,236,220,.5)';
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(h.x, h.y);
        g.quadraticCurveTo(h.x + 6, h.y - 14, h.x + 2, h.y - 26);
        g.stroke();
        sinker(g, h.x + 1, h.y - 15, h.a);
        hookShape(g, h.x, h.y, h.a);
        g.globalAlpha = 1;
      });
      return;
    }
    const [ex, ey] = scr(h.e[0], h.e[1], ZS);
    pen(tx, ty, ex, ey, h.taut ? 2 : 9, 0.85);
    onPlane(g, camX, ZS, () => {
      g.globalAlpha = h.fade ?? 1;
      const len = Math.hypot(h.x - h.e[0], h.y - h.e[1]) || 1;
      pen(h.e[0], h.e[1], h.x, h.y, h.taut ? (h.bow ?? 1.5) : h.lying ? 22 : 6, 0.55);
      if (h.sink && !h.lying) sinker(g, h.x + ((h.e[0] - h.x) / len) * 15, h.y + ((h.e[1] - h.y) / len) * 15, h.a);
      if (h.sink && h.lying) sinker(g, h.x - 13, h.y + 2, Math.PI / 2 + 1.3);
      hookShape(g, h.x, h.y, h.a);
      // The barb's glint as it's struck past you.
      const near = win(t, T.HIT2 - 40, T.HIT2 + 160, 60) * (t < T.HIT2 + 900 ? 1 : 0);
      if (near > 0.02) light(g, '230,246,240', h.x, h.y, 16, 0.55 * near);
      g.globalAlpha = 1;
    });
  }
  // The miss on the first go: his hook dropped on you from the surface where your bubbles gave you away.
  function dropHook(g, t, now) {
    if (!caught || (ASKS[caught.k].k !== 'go1' && ASKS[caught.k].k !== 'hide1')) return;
    const u = clamp01((now - caught.at) / 260);
    const p = youAt(t, now);
    const L = level(t);
    // His line from his rod, in where it crosses the water, slanting down to the hook (not straight down from nowhere).
    const y = mix(L + 4, p.y - 30, sinkU(u));
    const e = entryOf(t, now, p.x, y);
    const [tx, ty] = tipOf(rodsAt(t, now));
    const [ex, ey] = scr(e[0], e[1], ZS);
    const ang = Math.atan2(y - e[1], p.x - e[0]);
    g.strokeStyle = 'rgba(240,236,220,.85)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(ex, ey);
    g.stroke();
    onPlane(g, camX, ZS, () => {
      g.strokeStyle = 'rgba(240,236,220,.55)';
      g.beginPath();
      g.moveTo(e[0], e[1]);
      g.lineTo(p.x, y);
      g.stroke();
      sinker(g, p.x - Math.cos(ang) * 15, y - Math.sin(ang) * 15, ang);
      hookShape(g, p.x, y, ang);
    });
  }
  // An old iron anchor, hung from its ring: shank, stock, curved arms, flukes, rust, weed. Its shadow where it lies on the jetty.
  function drawAnchor(g, t, now) {
    const an = anchorAt(t);
    if (!an) return;
    if (!an.z) glow(g, '0,0,0', an.x - 16, A0[1] + 11, 30, 0.6, 5);
    const paint = () => {
      g.save();
      g.translate(an.x, an.y);
      g.rotate(an.a);
      g.lineCap = 'round';
      for (const [color, width] of [['#0b0a0a', 7.5], ['#4a4642', 4]]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.arc(0, 3, 3.6, 0, TAU);
        g.moveTo(0, 7);
        g.lineTo(0, 33);
        g.moveTo(-11, 12);
        g.lineTo(11, 12);
        g.moveTo(-15, 23);
        g.quadraticCurveTo(-13, 35, 0, 35);
        g.quadraticCurveTo(13, 35, 15, 23);
        g.stroke();
      }
      // The light on its iron: a thin highlight down one side of the shank and along the top of the stock.
      g.strokeStyle = 'rgba(170,166,158,.7)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-1.2, 9);
      g.lineTo(-1.2, 30);
      g.moveTo(-9, 10.8);
      g.lineTo(9, 10.8);
      g.stroke();
      for (const d of [-1, 1]) {
        g.fillStyle = '#0b0a0a';
        g.beginPath();
        g.moveTo(d * 12.6, 15);
        g.lineTo(d * 20.5, 25);
        g.lineTo(d * 10.4, 27.5);
        g.closePath();
        g.fill();
        g.fillStyle = '#4a4642';
        g.beginPath();
        g.moveTo(d * 13.2, 18);
        g.lineTo(d * 17.4, 24);
        g.lineTo(d * 12, 25.4);
        g.closePath();
        g.fill();
      }
      const sw = Math.sin(now / 700) * 2.2;
      g.strokeStyle = '#1e2e1c';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(-3, 34);
      g.quadraticCurveTo(-5 + sw, 41, -2 + sw * 1.6, 48);
      g.moveTo(-14, 25);
      g.quadraticCurveTo(-17 + sw, 31, -15 + sw * 1.4, 37);
      g.moveTo(8, 33);
      g.quadraticCurveTo(10 + sw, 37, 9 + sw * 1.3, 42);
      g.stroke();
      g.strokeStyle = '#3c5434';
      g.lineWidth = 0.9;
      g.stroke();
      g.fillStyle = '#7a4a2c';
      g.fillRect(-1.4, 16, 2.8, 3.4);
      g.fillRect(-8, 11, 3.2, 2.2);
      g.fillRect(5, 33, 3.4, 1.8);
      g.fillRect(-12, 27, 2.6, 1.6);
      g.lineCap = 'butt';
      g.restore();
    };
    if (an.z) onPlane(g, camX, an.z, paint);
    else paint();
  }
  function draw(g, o, p) {
    const paint = () => {
      g.save();
      if (p.rot) {
        // Turned about the middle, then let down so a body lying flat rests on its point, not 12 above it.
        g.translate(p.x, p.y - 18 + 12 * Math.abs(Math.sin(p.rot)));
        g.rotate(p.rot);
        g.translate(-p.x, 18 - p.y);
      }
      stampHero(g, { ...o, alpha: 1, x: p.x, y: p.y, f: p.f, ground: !!p.ground, vx: p.vx ?? 0, vy: p.air ? 4 : 0, label: '', cs: p.cs, ci: p.ci });
      g.restore();
    };
    if (p.z) onPlane(g, camX, p.z, paint);
    else paint();
  }
  // Your knife as you cut: a glint at your hand, the line parting.
  function knife(g, t, now) {
    if (passed[K.cut] === null || t < T.CUT || t > T.CUT + 260) return;
    const c = cutP ?? DRAG_TO;
    const k = 1 - span(t, T.CUT, T.CUT + 260);
    onPlane(g, camX, ZS, () => {
      light(g, '235,248,244', c[0] - 12, c[1] - 34, 22, 0.8 * k);
      g.strokeStyle = `rgba(235,248,244,${k})`;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(c[0] - 22, c[1] - 26);
      g.lineTo(c[0] - 4, c[1] - 44);
      g.stroke();
    });
  }
  // The sluice chain, down out of the dark by his stern: inked links, jolted down when he yanks it.
  function chain(g, t) {
    const top = -90;
    const yank = t > T.YANK && t < T.CLUNK + 300 ? ease(span(t, T.YANK, T.YANK + 120)) * (1 - span(t, T.CLUNK, T.CLUNK + 300)) : 0;
    for (let y = top, n = 0; y < level(t) + 30; y += 4.2, n++) {
      const sway = Math.sin(y / 30 + t / 900) * 1.2 * (1 - yank);
      const cx = CHAIN_X + sway - yank * 8 * Math.min(1, (y - top) / 200);
      const cy = y + yank * 14;
      g.fillStyle = '#0b0a0a';
      g.fillRect(cx - (n % 2 ? 1.8 : 1.1), cy - 0.4, n % 2 ? 3.6 : 2.2, 4.4);
      g.fillStyle = n % 2 ? '#4a4642' : '#6a645c';
      g.fillRect(cx - (n % 2 ? 1.1 : 0.5), cy + 0.4, n % 2 ? 2.2 : 1, 2.8);
    }
  }
  // How far under the water the camera looks: 0 above, 1 under.
  const uwOf = (t) => clamp01((camY - level(t) - 10) / 80);
  const surfPts = (t, now, l, r) => {
    const pts = [];
    for (let x = l; x <= r + 12; x += 12) pts.push([x, surf(x, t, now)]);
    return pts;
  };
  // His lamp's beam: from the lamp on his hat, bent where it goes in, to what he's looking at. { o, e, aim, a } or null.
  function beamAt(t, now) {
    if (t < T.LAMP || t > T.LAMPOFF + 250 || t >= T.TURN) return null;
    const a = ease(span(t, T.LAMP, T.LAMP + 220)) * (1 - ease(span(t, T.LAMPOFF, T.LAMPOFF + 250)));
    if (a <= 0.01) return null;
    const you = youAt(t, now);
    const sweep = (x0, x1, y0, y1, a0, b0) => [mix(x0, x1, ease(span(t, a0, b0))), mix(y0, y1, ease(span(t, a0, b0)))];
    let aim;
    // Down to the bed ahead of you, then along it left to right over your rock and on; back left too late to find you gone.
    if (t < T.SWEEP1[0]) aim = sweep(690, 250, 260, 478, T.LAMP, T.SWEEP1[0]);
    else if (t < T.SWEEP1[1]) aim = [mix(250, 720, ease(span(t, ...T.SWEEP1))), 478 + Math.sin(t / 500) * 3];
    else if (t < T.GO1[1]) aim = sweep(720, RA[0] - 10, 478, 472, T.SWEEP1[1], T.GO1[1]);
    else if (t < T.C2) aim = sweep(RA[0] - 10, 420, 472, 330, T.GO1[1], T.C2);
    else if (t < T.HIT2 + 700) aim = sweep(420, 352, 330, 300, T.C2, T.SINK2[1]);
    else if (t < T.SNAG) aim = sweep(352, HANG3[0], 300, HANG3[1] - 40, T.HIT2 + 700, T.SINK3[1]);
    // Hauling you up into his light.
    else if (t < T.CUT && passed[K.cut] === null && you) aim = [mix(HANG3[0], you.x, ease(span(t, T.SNAG, T.SNAG + 400))), mix(HANG3[1] - 40, you.y - 30, ease(span(t, T.SNAG, T.SNAG + 400)))];
    // The line goes: the light swings wild as he staggers; down at the culvert while he lets it out; a slow search coming back; the eye.
    else if (t < T.STERN[0]) aim = [400 + Math.sin((t - T.CUT) / 600) * 70 + 50 * Math.exp(-(t - T.CUT) / 500) * Math.sin((t - T.CUT) / 70), 360 + Math.cos((t - T.CUT) / 800) * 40];
    else if (t < T.BOW[1]) aim = sweep(430, GATE.x - 30, 380, 430, T.STERN[0], T.GYANK);
    else if (t < T.EYE) aim = sweep(GATE.x - 30, EYE_AT[0] + 6, 430, EYE_AT[1], T.BOW[1], T.EYE);
    // It slides through the light; he keeps his lamp on it, after it as it turns, on it as it comes for you.
    else if (t < T.IMPACT + 300) {
      const sh = sharkAt(t, now);
      const k = ease(span(t, T.EYE, T.PASS[0] + 500));
      aim = sh ? [mix(EYE_AT[0], mix(sh.X, 470, 0.5 * (1 - span(t, T.PASS[1], T.PASS[1] + 400))), k), mix(EYE_AT[1], sh.Y, k)] : [CAGE_X, 420];
    } else if (t < T.SWEEP2[0]) aim = [CAGE_X, 400];
    else if (t < T.SWEEP2[1]) aim = [mix(420, 70, ease(span(t, ...T.SWEEP2))), 250 + Math.sin(t / 400) * 10];
    else aim = sweep(70, 320, 250, 320, T.SWEEP2[1], T.LAMPOFF);
    const o = lampOf(rodsAt(t, now));
    const L = level(t);
    return { o, e: refract(o, aim, L), aim, a };
  }
  // The water behind everyone: its body, a lighter skin; under it the deep going black, the vault's light in shafts, the light thrown down
  // off the surface, motes where there's light to see them.
  function water(g, t, now, view) {
    const L = level(t);
    if (L >= WATER_Y - 0.5) return;
    const uw = uwOf(t);
    const left = view.l - 60;
    const right = view.l + view.w + 60;
    const pts = surfPts(t, now, left, right);
    g.beginPath();
    g.moveTo(left, view.t + view.h + 60);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(right + 12, view.t + view.h + 60);
    g.closePath();
    g.globalAlpha = mix(0.78, 0.6, uw);
    g.fillStyle = POOL[2];
    g.fill();
    g.save();
    g.clip();
    g.globalAlpha = 1;
    g.drawImage(skinSprite(), left, L - 10, right - left, 46);
    g.restore();
    if (uw > 0.02) {
      // The deep: black by the bed, under everything in the water.
      g.globalAlpha = uw;
      g.drawImage(deepSprite(), left, L + 8, right - left, 360);
      g.fillStyle = MURK;
      g.fillRect(left, L + 366, right - left, 900);
      g.drawImage(murkSprite(), left, WATER_Y - 70, right - left, 90);
      g.fillRect(left, WATER_Y + 19, right - left, 700);
      // The bed: the sewer's silt, its stones, what grows on them and what's been thrown down here (baked); weed waving in the current.
      onPlane(g, camX, ZS, () => {
        g.drawImage(bedBake(), BK.x, BK.y, BK.w, BK.h);
        weeds(g, now, left - 200, right + 200);
      });
      g.globalAlpha = uw;
      g.globalCompositeOperation = 'lighter';
      // Dec 5: no grate light in the water any more (Adrian: the white glow under you as you fall).
      // The surface's light thrown down in a net of cells, strongest right under it and under the vault, gone a little way down.
      const ct = caustics();
      ct.pat ??= g.createPattern(ct.c, 'repeat');
      if (ct.pat) {
        g.fillStyle = ct.pat;
        for (const [sx, sy, sc, al] of [[now * 0.011, now * 0.004, 1.1, 0.12], [-now * 0.008, now * 0.006, 0.8, 0.09]]) {
          const tx = sx % (128 * sc);
          const ty = sy % (128 * sc * 0.55);
          // Thin steps fading down (three 40 px bands left ruled lines in the water, Dec 5).
          for (let b = 0; b < 12; b++) {
            const y0 = L + 4 + b * 10;
            g.globalAlpha = uw * al * (1 - b / 12) ** 1.5;
            g.save();
            g.translate(tx, ty);
            g.scale(sc, sc * 0.55);
            g.fillRect((left - tx) / sc, (y0 - ty) / (sc * 0.55), (right - left) / sc, 10 / (sc * 0.55));
            g.restore();
          }
        }
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    // The drain's pull: streaks running in toward the culvert while it goes out.
    if (t > T.DRAIN[0]) {
      const k = Math.sin(Math.PI * span(t, ...T.DRAIN));
      for (let i = 0; i < 18; i++) {
        const u = ((now / 1600 + i / 18) % 1 + 1) % 1;
        const side = i % 2 ? 1 : -1;
        g.globalAlpha = 0.35 * k * Math.sin(u * Math.PI);
        g.fillStyle = RIM;
        g.fillRect(480 + side * (60 + (1 - u) * 420), L + 3 + (i % 3) * 4, 14 + u * 10, 1.2);
      }
    }
    g.globalAlpha = 1;
  }
  // The beam itself (added): a faint line in the air from his hat to the water, a bright cone under it to what he's looking at, a pool of
  // light there, and the motes it shows up. `k`: how strong (it's drawn again over everyone, fainter, so it lights you).
  function drawBeam(g, b, t, now, k) {
    const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    const air = Math.hypot(b.e[0] - b.o[0], b.e[1] - b.o[1]);
    // Its width where it meets the water, carried on under it (the water bends it narrower, so it widens slower).
    const w0 = Math.max(7, Math.min(36, air * 0.11));
    // Dec 5 (Adrian: aimed level across the water at the boat, "the lighting is bad"): how flat it comes in. A flat beam is plain to see
    // in the air, glances off the water (a glare along the surface and a fainter beam thrown on up, onto the hull) and little of it goes
    // in; a steep one goes in. Everything at the surface is drawn on the surface you see, not the near plane under it.
    const flat = 1 - clamp01(Math.abs(b.e[1] - b.o[1]) / Math.max(1, air) / 0.5);
    const dir = Math.sign(b.e[0] - b.o[0]) || 1;
    const sy = surf(b.e[0], t, now);
    g.save();
    g.translate(b.o[0], b.o[1]);
    g.rotate(ang(b.o, b.e));
    g.globalAlpha = (0.16 + 0.2 * flat) * b.a * k;
    g.drawImage(beamSprite(0.06, false), 0, -w0, air, w0 * 2);
    g.restore();
    if (flat > 0.05) {
      g.save();
      g.translate(b.e[0], sy);
      g.rotate(Math.atan2(-(b.e[1] - b.o[1]), b.e[0] - b.o[0]));
      g.globalAlpha = 0.14 * flat * b.a * k;
      g.drawImage(beamSprite(0.5, false), 0, -w0 * 1.2, air * 0.55, w0 * 2.4);
      g.restore();
    }
    if (k === 1) {
      glow(g, '255,232,190', b.e[0] + dir * 24 * flat, sy, w0 * 1.6 + 60 * flat, (0.32 + 0.22 * flat) * b.a, 2.5 + w0 * 0.08);
      glow(g, '255,246,220', b.e[0] + dir * 10 * flat, sy, w0 * 0.7 + 22 * flat, 0.45 * b.a, 1.4);
    }
    // Under the water: from where it went in on the surface you see, to what it's on (on your plane).
    const [ax, ay] = scr(b.aim[0], b.aim[1], ZS);
    {
      const len = Math.hypot(ax - b.e[0], ay - sy) * 1.25;
      const w1 = w0 + len * 0.22;
      g.save();
      g.translate(b.e[0], sy);
      g.rotate(Math.atan2(ay - sy, ax - b.e[0]));
      g.globalAlpha = b.a * k * (1 - 0.55 * flat);
      g.drawImage(beamSprite(w0 / w1), 0, -w1, len, w1 * 2);
      g.restore();
    }
    const [ex, ey] = scr(b.e[0], b.e[1], ZS);
    onPlane(g, camX, ZS, () => {
      // A pool only where it lands on something (the bed); in open water the cone just fades.
      const land = Math.min(1, Math.max(0, (b.aim[1] - 400) / 60));
      if (land > 0) glow(g, '255,224,168', b.aim[0], b.aim[1], 52, 0.35 * b.a * k * land, 26, true);
      // Motes, only where the beam is.
      if (k === 1) {
        const dx = b.aim[0] - b.e[0];
        const dy = b.aim[1] - b.e[1];
        const d2 = dx * dx + dy * dy || 1;
        g.fillStyle = '#fff2d2';
        for (let i = 0; i < 46; i++) {
          const x = b.e[0] + (hs(i, 41) - 0.3) * 520 + Math.sin(now / 2400 + i) * 10;
          const y = b.e[1] + 6 + hs(i, 42) * 330 - ((now / (16000 + i * 300)) % 1) * 40;
          const u = ((x - b.e[0]) * dx + (y - b.e[1]) * dy) / d2;
          if (u < 0 || u > 1.2) continue;
          const off = Math.abs((x - b.e[0]) * dy - (y - b.e[1]) * dx) / Math.sqrt(d2);
          const half = w0 + u * Math.sqrt(d2) * 0.27;
          if (off > half) continue;
          g.globalAlpha = 0.6 * b.a * (1 - off / half) * (1 - u / 1.2);
          g.fillRect(x, y, 1.4, 1.4);
        }
      }
    });
    g.globalAlpha = 1;
    g.globalCompositeOperation = op;
    return [ex, ey];
  }
  // Over everyone: the water again over whatever's in it, the rim, the surface's bright skin from under, the deep's dark over you too.
  function waterOver(g, t, now) {
    const L = level(t);
    if (L >= WATER_Y - 0.5) return;
    const uw = uwOf(t);
    const left = camX - 1000;
    const right = camX + 1000;
    const pts = surfPts(t, now, left, right);
    g.beginPath();
    g.moveTo(left, L + 900);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(right + 12, L + 900);
    g.closePath();
    g.globalAlpha = mix(0.72, 0.26, uw);
    g.fillStyle = POOL[2];
    g.fill();
    if (uw > 0.02) {
      g.globalAlpha = 0.28 * uw;
      g.drawImage(deepSprite(), left, L + 8, right - left, 360);
      g.fillStyle = MURK;
      g.fillRect(left, L + 366, right - left, 600);
    }
    // The surface's thickness (a dark line under its bright one), its bright line, and glints on its face; the fight's water is the same.
    waterRim(g, pts, now, 1.8, 0.35, 1.6, '#020a0a');
    waterRim(g, pts, now, 0, 0.9, 1.3, RIM);
    if (uw > 0.02) waterRim(g, pts, now, 3, 0.5 * uw, 2.2, '#e6f6f2');
    waterGlints(g, left, right - left, now, (x) => surf(x, t, now), 0.5 + 0.4 * (1 - uw), RIM);
    for (const r of rings) {
      const u = r.t / 60;
      g.strokeStyle = `rgba(191,230,220,${(0.7 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(r.x, (r.y ?? L) + 1, (6 + u * 60) * r.s, (1.5 + u * 5) * r.s, 0, 0, TAU);
      g.stroke();
    }
  }
  // Each floor as it comes up: water pouring off both its ends, its top running wet.
  function runoff(g, t, now) {
    const L = level(t);
    for (const { p, at } of FL) {
      const u = (t - at) / 2600;
      if (u < 0 || u >= 1 || L < p.y + 6) continue;
      const k = 1 - u;
      for (const [ex, d] of [[p.x + 2, -1], [p.x + p.w - 2, 1]]) {
        for (let j = 0; j < 3; j++) {
          const x0 = ex + d * j * 2.2;
          // Broken streaks running down (not a pane of glass on each end).
          g.globalAlpha = 0.45 * k * (1 - j * 0.3);
          g.strokeStyle = j ? POOL[0] : RIM;
          g.lineWidth = (2 - j * 0.5) * (0.4 + 0.6 * k);
          g.setLineDash([5 + j * 2, 4 + j * 3]);
          g.lineDashOffset = -now / (14 + j * 4) - j * 3;
          g.beginPath();
          g.moveTo(x0, p.y + 2);
          g.quadraticCurveTo(x0 + d * 6 * k, (p.y + L) / 2, x0 + d * (4 + 8 * k) + Math.sin(now / 90 + j) * 1.2, L);
          g.stroke();
        }
        g.setLineDash([]);
        g.globalAlpha = 0.5 * k;
        g.fillStyle = RIM;
        g.fillRect(ex + d * 8 - 7, L - 1.5, 14, 2);
      }
      g.globalAlpha = 0.3 * k;
      g.fillStyle = RIM;
      g.fillRect(p.x, p.y - 1, p.w, 1.6);
    }
    g.globalAlpha = 1;
    if (JET && t > JET.at) {
      const s = t - JET.at;
      const gone = 1 - span(t, T.WALK[0], T.WALK[1]);
      if (gone > 0.01) {
        g.globalAlpha = gone;
        for (const [i, x] of [372, 455, 590].entries()) {
          const ph = (s / 1000) * (2.4 + i * 0.6) + i;
          const hop = Math.abs(Math.sin(ph * Math.PI)) * 9 * (1 - span(s, 2600 + i * 600, 5000 + i * 600));
          fish(g, x, JETTY.y - 3 - hop, Math.sin(ph * 2.3) * 0.9 * (hop > 0.5 ? 1 : 0.2) + (i === 1 ? Math.PI : 0), 0.9 + i * 0.08);
        }
        g.globalAlpha = 1;
      }
    }
  }
  // A sheet of water thrown up off a hit: a leaning curtain that rises, thins and falls back, its lit edge.
  function drawSheet(g, s, t, L) {
    const u = (t - s.t0) / 750;
    if (u < 0 || u >= 1) return;
    const base = s.y ?? L;
    const h = s.h * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (1 - u * u);
    const lean = s.dir * (10 + 34 * u);
    const x0 = s.x;
    const x1 = s.x + s.dir * s.w;
    g.globalAlpha = 0.32 * (1 - u);
    g.fillStyle = POOL[0];
    g.beginPath();
    g.moveTo(x0, base);
    g.quadraticCurveTo(x0 + lean * 0.4, base - h * 0.6, x0 + lean, base - h);
    g.quadraticCurveTo((x0 + x1) / 2 + lean * 1.1, base - h * 0.7, x1 + lean * 0.6, base - h * 0.25);
    g.lineTo(x1, base);
    g.closePath();
    g.fill();
    g.globalAlpha = 0.55 * (1 - u);
    g.strokeStyle = RIM;
    g.lineWidth = 1.2;
    g.stroke();
    g.globalAlpha = 1;
  }
  // Dec 5 (Adrian: "when you dropped, the water animation should be good, like somethin was sunken"): after the crown, the column the
  // closing hole throws up and the drop off its top; the foam left where you went in, spreading and thinning.
  function splashOf(g, t) {
    const s = t - T.PLUNGE;
    if (s < 0 || s > 3400) return;
    const [px, py] = scr(DROP_X, level(t), ZS);
    const fu = s / 3400;
    g.fillStyle = '#d6ece6';
    for (let i = 0; i < 16; i++) {
      const a = hs(i, 71) * TAU;
      const r = (8 + 56 * easeOut(fu)) * (0.25 + hs(i, 72) * 0.75);
      g.globalAlpha = 0.55 * (1 - fu) * (0.4 + hs(i, 73) * 0.6);
      g.beginPath();
      g.ellipse(px + Math.cos(a) * r, py - 0.5 + Math.sin(a) * 1.4, (2.5 + hs(i, 74) * 6) * (1 - fu * 0.4), 0.9 + hs(i, 75) * 0.8, 0, 0, TAU);
      g.fill();
    }
    // The column: a narrow wedge of the water, lit at its edges, breaking at its top into three drops that fall back.
    const cu = span(s, 220, 900);
    if (cu > 0 && cu < 1) {
      const h = 26 * Math.sin(Math.min(1, cu * 1.3) * Math.PI);
      const w = 6 * (1 - cu * 0.4);
      if (h > 1.5) {
        g.beginPath();
        g.moveTo(px - w * 1.6, py + 1);
        g.quadraticCurveTo(px - w * 0.4, py - h * 0.5, px - 1.4, py - h);
        g.lineTo(px + 1.4, py - h);
        g.quadraticCurveTo(px + w * 0.4, py - h * 0.5, px + w * 1.6, py + 1);
        g.globalAlpha = 0.45;
        g.fillStyle = POOL[0];
        g.fill();
        g.globalAlpha = 0.7;
        g.strokeStyle = RIM;
        g.lineWidth = 1;
        g.stroke();
      }
      if (cu > 0.25) {
        const du = span(cu, 0.25, 1);
        g.globalAlpha = 0.8;
        g.fillStyle = RIM;
        for (let i = -1; i <= 1; i++) {
          const dy = py - 26 - (6 - Math.abs(i) * 2) * Math.sin(du * Math.PI) + 36 * du * du;
          if (dy >= py - 2) continue;
          g.beginPath();
          g.ellipse(px + i * (2 + (7 + 4 * hs(i + 2, 77)) * du) + hs(i + 2, 78) * 2, dy + hs(i + 2, 79) * 5, 1.1 + hs(i + 2, 80) * 0.6, 1.6 + hs(i + 2, 81) * 0.7, 0, 0, TAU);
          g.fill();
        }
      }
    }
    g.globalAlpha = 1;
  }
  // What's in the deep that isn't a body: the dark under the jetty's deck and under your boat's hull, the air trapped under the stall's
  // roof, his rounds (a streak to the water, then each slowing in its cone of bubbles and sinking, turning).
  function deepBits(g, t, now) {
    const L = level(t);
    const sh = 1 - span(t, T.DRAIN[0], T.DRAIN[0] + 2500);
    if (sh > 0.01 && L < JETTY.y) {
      onPlane(g, camX, ZS, () => {
        g.globalAlpha = 0.65 * sh;
        g.drawImage(shadeSprite(), JETTY.x - 10, JETTY.y + 2, JETTY.w + 20, 124);
        g.globalAlpha = 1;
      });
    }
    // Your boat's hull throws its shadow down into the water: where you hide from his lamp.
    const hullK = 1 - span(t, T.HOLD[1], T.HOLD[1] + 800);
    if (hullK > 0.01 && t > T.CROSS[0]) {
      const b = BOATS[0];
      const deck = boatsAt(t, now)[0];
      onPlane(g, camX, ZS, () => {
        g.globalAlpha = 0.8 * hullK;
        g.drawImage(shadeSprite(), b.x - 6, deck + 26, b.w + 12, 150);
        g.globalAlpha = 1;
      });
    }
    for (const r of ROUNDS) {
      const b = roundAt(r, t);
      if (!b) continue;
      const s = t - r.at;
      if (s < 70) light(g, '255,214,150', MUZ[0], MUZ[1], 26, 0.9 * (1 - s / 70));
      if (!b.wet) {
        g.strokeStyle = 'rgba(255,236,190,.8)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(MUZ[0], MUZ[1]);
        g.lineTo(b.x, b.y);
        g.stroke();
        continue;
      }
      const fade = 1 - span(s, 1900, 2600);
      onPlane(g, camX, ZS, () => {
        const ex = Math.min(1, Math.hypot(b.x - r.IN[0], b.y - r.IN[1]) / Math.max(1, r.run));
        const ga = 0.7 * (1 - span(s, 400, 1700));
        if (ga > 0.01) {
          g.strokeStyle = RIM;
          g.lineWidth = 0.8;
          for (let j = 0; j < 18; j++) {
            const u = (j / 18) * ex;
            const spread = (1 - u) * 7 + 1;
            const px = r.IN[0] + r.dir[0] * r.run * u - r.dir[1] * (hs(j, r.at) - 0.5) * spread;
            const py = r.IN[1] + r.dir[1] * r.run * u + r.dir[0] * (hs(j, r.at) - 0.5) * spread - (s / 1000) * (6 + 10 * hs(j, 7));
            if (py < L + 2) continue;
            g.globalAlpha = ga * (0.5 + 0.5 * hs(j, 3));
            g.beginPath();
            g.arc(px, py, 0.6 + hs(j, 5) * 1.4 * (1 - u), 0, TAU);
            g.stroke();
          }
        }
        g.globalAlpha = fade;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a);
        g.fillStyle = '#0b0a0a';
        g.fillRect(-3.4, -1.7, 6.8, 3.4);
        g.fillStyle = '#b08a4a';
        g.fillRect(-2.6, -1, 5, 2);
        g.fillStyle = '#e8cf96';
        g.fillRect(-2.2, -0.9, 3.4, 0.7);
        g.restore();
        g.globalAlpha = 1;
      });
    }
  }

  // ---------- What happens when ----------
  const plunge = (t) => {
    play('bigsplash');
    play('heavyland');
    play('plunge');
    trauma = 0.8;
    punch = 1;
    const [px, py] = scr(DROP_X, START, ZS);
    ring(px, 2, py);
    sheet(px - 8, -1, 74, 28, t, py);
    sheet(px + 8, 1, 74, 28, t, py);
    drops(px, py, 26, 6, 40, py);
    bubbles(px, py + 60, 46, 60, py);
  };
  const fire = (i) => () => {
    play('shot');
    play('splash');
    play('waterzip');
    trauma = Math.max(trauma, 0.3);
    const r = ROUNDS[i];
    const [x, y] = scr(r.IN[0], r.IN[1], ZS);
    ring(x, 0.9, y);
    drops(x, y, 6, 4, 8, y);
  };
  // A cast going in: the plop of the sinker, a ring, a few bubbles.
  const castIn = (e) => (t) => {
    play('splash');
    const [x, y] = scr(e[0], level(t), ZS);
    ring(x, 0.9, y);
    drops(x, y, 6, 3, 10, y);
    bubbles(x, y + 10, 8, 10, y);
  };
  // The shark into the cage staging: dead stop, splinters and bits of cage mesh (they sink), a great cloud of silt that blinds the water,
  // bubbles, the little fish living in it scattering.
  const smash = (t) => {
    play('timbersplit');
    play('crash');
    play('thud');
    trauma = Math.max(trauma, 0.8);
    punch = 1;
    const [x, y] = scr(CAGE_X - 6, 430, ZS);
    const fl = yAt(level(t), ZS);
    for (let i = 0; i < 22; i++) bits.push({ k: 'chip', x: x + (R() - 0.5) * 22, y: y + (R() - 0.5) * 30, vx: -1.2 - R() * 3.6 + (R() < 0.25 ? 3.2 : 0), vy: (R() - 0.7) * 2.8, s: 3 + R() * 7, a: R() * 6, va: (R() - 0.5) * 0.3, life: 320, wood: true });
    for (let i = 0; i < 8; i++) bits.push({ k: 'mesh', x: x + (R() - 0.5) * 30, y: y + (R() - 0.5) * 30, vx: -0.6 - R() * 2, vy: (R() - 0.5) * 1.6, s: 6 + R() * 6, a: R() * 6, va: (R() - 0.5) * 0.12, life: 340 });
    silt(x - 30, y + 30, 34, 52, 140, 560);
    silt(x - 90, y + 50, 20, 64, 190, 640);
    bubbles(x, y, 26, 34, fl);
    for (let i = 0; i < 7; i++) {
      const d = R() < 0.5 ? -1 : 1;
      bits.push({ k: 'fsh', x: x + d * (8 + R() * 30), y: y + (R() - 0.5) * 40, vx: d * (2.6 + R() * 2.2), vy: (R() - 0.5) * 1.6, s: 0.5 + R() * 0.25, life: 70 });
    }
  };
  // A miss re-arms what happened since the film went back to.
  const EV = [
    ['s-in', SH.IN, () => (play('whoosh'), play('crumble'), shaftDrop())],
    ['hit1', SH.HIT1, () => wallHit(SL, PATH[1][2], 1, 0.8)],
    ['hit2', SH.HIT2, (t) => {
      wallHit(SR, PATH[2][2], -1, 1);
      pipeT = t;
      play('clank');
      play('hiss');
      const [px, py] = pipeEnd();
      bits.push({ k: 'bar', x: px, y: py, vx: -2.6, vy: -2.2, s: 15, a: 0.4, va: 0.32, life: 200 });
    }],
    ['hit3', SH.HIT3, () => wallHit(SL, PATH[3][2], 1, 0.55)],
    ['switch', SWITCH, () => ((bits.length = 0), (shaftBake = null))],
    ['burst', T.BURST, () => (play('whoosh'), burst())],
    ['slow', T.FALL[0] + 60, () => play('slowin')],
    ['plunge', T.PLUNGE, plunge],
    ['see', T.SEE, () => play('sting')],
    ['ring2', T.PLUNGE + 260, () => ring(scr(DROP_X, START, ZS)[0], 1.5, scr(DROP_X, START, ZS)[1])],
    ['ring3', T.PLUNGE + 650, () => (ring(scr(DROP_X, START, ZS)[0], 1.1, scr(DROP_X, START, ZS)[1]), play('splash'))],
    ['fire0', T.FIRE[0], fire(0)],
    ['fire1', T.FIRE[1], fire(1)],
    ['lamp', T.LAMP, () => (play('detclick'), play('bulb'))],
    ['dive', T.DIVE[0], () => play('water')],
    ['c2', T.C2, castIn(E2)],
    ['bed2', T.SINK2[1], (t) => {
      play('thud');
      const [x, y] = scr(B2[0], B2[1] + 4, ZS);
      silt(x, y, 4, 12, 20, 140);
    }],
    ['strike', T.HIT2, () => (play('whip'), play('ropetaut'))],
    ['last', T.HOLD[0] - 300, (t, now) => {
      const p = youAt(t, now);
      if (!p) return;
      const [bx, by] = scr(p.x - 12, p.y - 20, ZS);
      bubbles(bx, by, 9, 8, yAt(level(t), ZS));
      play('bubble');
    }],
    ['gasp', T.HOLD[1], () => (play('surface'), play('gasp'), play('splash'))],
    ['c3', T.C3, castIn(E3)],
    ['snag', T.SNAG, (t) => {
      play('hookbite');
      play('cloth');
      play('ropetaut');
      trauma = Math.max(trauma, 0.4);
      punch = 0.4;
      const [x, y] = scr(LEAVE3[0], LEAVE3[1] - 30, ZS);
      bubbles(x, y, 12, 14, yAt(level(t), ZS));
    }],
    ['stagger', T.CUT + 60, () => (play('woodstep'), play('creak'))],
    ['catch', T.CUT + 700, () => (play('woodstep'), play('thud'))],
    ['gyank', T.GYANK, () => (play('chain'), play('lever'))],
    ['gate', T.GATE[0], (t) => {
      play('gateup');
      play('grind');
      play('rumble');
      trauma = Math.max(trauma, 0.3);
      const [x, y] = scr(GATE.x + GATE.w / 2, BED - 6, 30);
      silt(x, y, 14, 30, GATE.w, 420);
      bubbles(x, y - 30, 10, GATE.w * 0.6, yAt(level(t), 30));
    }],
    // Then nothing; the silt lifts off the bed in the dark past your rock.
    ['stir', T.STIR, (t) => {
      play('dread');
      const [x, y] = scr(690, BED - 4, ZS);
      silt(x, y, 7, 26, 80, 380);
    }],
    ['eye', T.EYE, () => (play('sting'), play('sharkeye'))],
    ['pass', T.PASS[0] + 200, () => {
      play('sharkpass');
      play('rumble');
      punch = Math.max(punch, 0.35);
    }],
    ['passed', T.PASS[0] + 900, (t) => {
      play('whoosh');
      const [x, y] = scr(RB[0] - 30, BED - 4, ZS);
      silt(x, y, 8, 22, 120, 300);
    }],
    ['away', T.AWAY[0] + 300, () => play('swoosh')],
    ['charge', T.CHARGE[0], () => (play('sharkpass'), play('whoosh'), play('dread'))],
    ['impact', T.IMPACT, smash],
    ['snap', T.SNAP, (t) => {
      play('jaws');
      play('snap');
      play('bigsplash');
      trauma = Math.max(trauma, 0.75);
      punch = 1;
      const L = level(t);
      ring(HOLD_X - 6, 1.6, L);
      sheet(HOLD_X - 14, -1, 58, 26, t, L);
      sheet(HOLD_X + 2, 1, 46, 22, t, L);
      drops(HOLD_X - 6, L, 30, 6, 40, L);
    }],
    ['lampoff', T.LAMPOFF, () => play('detclick')],
    ['turn', T.TURN + 100, () => play('woodstep')],
    ['yank', T.YANK, () => (play('chain'), play('lever'))],
    ['clunk', T.CLUNK, () => (play('floodclunk'), play('rumble'), (trauma = 0.55))],
    ['drain', T.DRAIN[0], () => play('drain')],
    ['hold', T.HOLD[1], (t) => (play('woodstep'), play('splash'), drops(HOLD_X, level(t), 8, 3, 16))],
    ['haul', T.HAUL[0] + 300, () => (play('cloth'), play('woodstep'))],
    ['in', T.HAUL[1], (t) => {
      play('heavyland');
      play('woodstep');
      sheet(BOATS[0].x + 4, -1, 30, 18, t);
      trauma = 0.3;
    }],
    ...FL.map(({ at }, i) => [`fl${i}`, at, () => i % 2 || play('splash')]),
    ...BOATS.map((b, i) => [`set${i}`, landAt(b), () => (play('thud'), play('woodstep'))]),
    ['up', T.UP[0] + 200, () => play('cloth')],
    ['card', T.CARD, () => card(true)],
    ['off', T.OFF, () => card(false)],
  ];
  // Jump the film to film ms `to` (a Skip landing on the asks): everything before it counts as done, nothing replays.
  function jumpTo(now, to) {
    start ??= now;
    lag = now - start - rawOf(to);
    for (const [k, at] of EV) if (at < to) fired.add(k);
    lastT = to;
    switched = true;
    shaftBake = null;
    cam = follower();
    bits.length = 0;
    rings.length = 0;
    sheets.length = 0;
    trauma = 0;
    punch = 0;
  }
  // A miss: the film holds where it is while what caught you plays out (real ms), then goes back to try it again.
  function miss(k, t, now) {
    caught = { k, at: now, t, p: youAt(t, now), tore: false };
    lastMiss = { k, at: now };
    const kind = ASKS[k].k;
    if (bySharks(kind)) {
      play('bite');
      play('hitbig');
      trauma = 0.7;
      punch = 0.9;
    } else {
      play(kind === 'go1' ? 'splash' : 'hookbite');
      play('ropetaut');
      trauma = 0.6;
      punch = 0.8;
    }
  }
  function retry() {
    const A = ASKS[caught.k];
    lag += caught.t - A.re;
    for (const [k, at] of EV) if (at >= A.re && at <= caught.t) fired.delete(k);
    tries[caught.k]++;
    if (isGo(A.k)) swimHeld = 0;
    cuts = 0;
    caught = null;
    cued = -1;
  }

  return {
    tick(now) {
      // Dev: `&at=ms` seeks to film ms past the plunge's start (T0 time), asks before it passed; `&hold=1` freezes there.
      if (start === null && DEV_AT !== null) {
        const to = DEV_AT + O;
        jumpTo(now, to);
        ASKS.forEach((a, i) => (passed[i] = a.off <= to ? a.off : null));
        if (passed[K.go1] !== null) swimHeld = SWIM_MS;
      }
      if (DEV_HOLD && start !== null && lastNow !== null) lag += now - lastNow;
      start ??= now;
      const rdt = lastNow === null ? 0 : Math.max(0, Math.min(100, now - lastNow));
      lastNow = now;
      const t0 = ft(now);
      const k0 = current();
      // Dev `&hold=1` freezes the film: no asks judged (their slowing would run it backward).
      if (DEV_HOLD) {
      } else if (caught) {
        lag += rdt;
        const since = now - caught.at;
        if (!caught.tore && since > CAUGHT_MS * 0.45) {
          caught.tore = true;
          play(bySharks(ASKS[caught.k].k) ? 'water' : 'tear');
          play('whoosh');
        }
        if (since > CAUGHT_MS) retry();
      } else if (k0 >= 0 && t0 >= ASKS[k0].ask) {
        // The ask: slowed while it asks; judged over its window. A cue as it comes up, so you know it's yours.
        const A = ASKS[k0];
        if (cued !== k0) {
          cued = k0;
          play('ping');
          punch = Math.max(punch, 0.35);
        }
        if (isGo(A.k)) {
          // Reached the next rock: the film goes on from there; still in the open when the window shuts: caught.
          if (swimHeld >= SWIM_MS) {
            passed[k0] = t0;
            swimHeld = 0;
          } else if (t0 >= A.off) miss(k0, t0, now);
          else lag += rdt * (1 - 0.5);
        } else if (isHide(A.k)) {
          // Held down through it: passed. Let go while it's over you: seen. Slowed till you're down.
          if (t0 >= A.off) passed[k0] = t0;
          else if (t0 >= A.on && !down) miss(k0, t0, now);
          else if (!down) lag += rdt * (1 - SLOW);
        } else if (isUp(A.k)) {
          // Held W: you go on; let go and you hang where you are (a slow drift).
          if (t0 >= A.off) passed[k0] = t0;
          else if (!up) lag += rdt * (1 - UP_CREEP);
        } else if (t0 >= A.off) miss(k0, t0, now);
        else lag += rdt * (1 - (A.k === 'cut' ? CUT_SLOW : SLOW));
      } else {
        // Just past an ask, the film eases back up to speed.
        const j = (k0 < 0 ? ASKS.length : k0) - 1;
        if (j >= 0 && passed[j] !== null && t0 < passed[j] + 250 && ASKS[j].k !== 'cut' && !isHide(ASKS[j].k)) lag += rdt * 0.5;
      }
      const t = ft(now);
      const dt = Math.max(0, Math.min(50, t - lastT));
      lastT = t;
      // Music (Dec 6, Adrian): silent from Area 11's cave-in down the shaft (his, later: stop it at the crack); Low Tide rises muffled
      // once you're under the water; as you come up at your boat it opens and Riptide comes in (2.5 s), 0.8 from his card under the
      // face-off. From the film's time, so a miss or a Skip fits.
      if (t < T.DONE) {
        setUnderwater(t >= T.PLUNGE && t < T.HOLD[1]);
        setSongLevel(t >= T.CARD ? 0.8 : 1, 0.7);
        setSong(t >= T.HOLD[1] ? 'rodsfight' : t >= T.PLUNGE + 300 ? 'rodscalm' : 'none', 0, t >= T.HOLD[1] ? 2.5 : 3);
      } else setUnderwater(false);
      // Left held while a go asks: you swim on for the next rock.
      const kc = current();
      if (!caught && kc >= 0 && isGo(ASKS[kc].k) && t >= ASKS[kc].ask && t < ASKS[kc].off && left) swimHeld += dt;
      for (const [k, at, fn] of EV) {
        if (t >= at && !fired.has(k)) {
          fired.add(k);
          fn(t, now);
        }
      }
      // His oar going in at each stroke as he rows in (Dec 5).
      if (t >= SWITCH && t < T.ROW[1] && Math.floor((t - T.ROW[0]) / STROKE) !== stroke) {
        stroke = Math.floor((t - T.ROW[0]) / STROKE);
        const e = oarOf(rodsAt(t, now), t, now)[1];
        ring(e[0] - 8, 0.55);
        drops(e[0] - 8, level(t), 3, 2, 10);
      }
      // Swimming (Dec 6, Adrian: "add swimming sfx"): a push of water on each stroke, a kick as you tread; the basin lapping once you're up.
      const yp = caught ? null : youAt(t, now);
      const ci = yp?.under ? (yp.cs === 'swim' ? yp.ci : yp.cs === 'tread' ? yp.ci % 4 : -1) : -1;
      if (ci === 0 && lastCi !== 0) play(yp.cs === 'swim' ? 'stroke' : 'kick');
      lastCi = ci;
      if (t > T.HOLD[1] && t < T.DRAIN[1] - 1500 && now > lapAt) {
        lapAt = now + 1100 + R() * 1400;
        play('lap');
      }
      // The close miss: the barb struck past you a hair away cuts a strand off your coat.
      if (passed[K.dodge] !== null && !fired.has('strand') && t >= T.HIT2 + 50) {
        fired.add('strand');
        play('whoosh');
        play('cloth');
        const [sx, sy] = scr(RB[0] + 4, RB[1] - 22, ZS);
        for (let i = 0; i < 2; i++) bits.push({ k: 'strand', x: sx + i * 4, y: sy + i * 3, vx: 0.2 - i * 0.3, vy: -0.6, s: 10 + i * 3, a: -1.4 + i, va: 0.05 - i * 0.09, life: 260 });
      }
      trauma = Math.max(0, trauma - dt / 1100);
      punch = Math.max(0, punch - dt / 260);
      if (t < SWITCH) {
        if (R() < 0.5) bits.push({ k: 'grit', x: SX + (R() - 0.5) * 130, y: (shaftView?.c.y ?? -1560) - 230, vx: 0, vy: 4 + R() * 3, s: 1, life: 80 });
        if (pipeT !== null && R() < 0.8) {
          const [px, py] = pipeEnd();
          bits.push({ k: 'drop', x: px, y: py, vx: -1.4 - R() * 1.6, vy: -R(), s: 1.3 + R() * 1.5, life: 60 });
        }
      }
      const L = level(t);
      const p = t >= SWITCH ? youAt(t, now) : null;
      if (p && dt > 0) {
        const air = t > T.PLUNGE && t < T.HOLD[1] + 900 ? airAt(t) : 1;
        if (air < 0.3 && now - beat > mix(560, 900, air / 0.3)) {
          beat = now;
          play('heartbeat');
        }
        // Going under (Dec 5): the air dragged down with you, then a trail of it off you as you sink.
        if (t > T.PLUNGE && t < T.PLUNGE + 1600) {
          const [bx, by] = scr(p.x, p.y - 22, ZS);
          const early = t < T.PLUNGE + 350;
          bubbles(bx, by, early ? 3 : R() < 0.45 ? 1 : 0, early ? 22 : 12, yAt(L, ZS));
        }
        // Breathing out slow while you hide: fewer bubbles when you lie still.
        const calm = p.cs === 'swim' && p.ci === 0 ? 0.3 : 1;
        if (p.under && air < 0.12 && R() < 0.012) {
          const [bx, by] = scr(p.x + p.f * 4, p.y - 36, p.z ?? 0);
          bubbles(bx, by, 3, 5, yAt(L, p.z ?? 0));
          play('bubble');
        } else if (p.under && p.y - 30 > L && R() < 0.3 * calm * Math.max(0, (air - 0.12) / 0.88)) {
          const [bx, by] = scr(p.x + p.f * 4, p.y - 34, p.z ?? 0);
          bubbles(bx, by, 1, 4, yAt(L, p.z ?? 0));
          if (R() < 0.06) play('bubble');
        } else if (p.wet && R() < 0.4) bits.push({ k: 'drop', x: p.x + (R() - 0.5) * 16, y: p.y - 16 - R() * 26, vx: (R() - 0.5) * 0.4, vy: 0.4, s: 1.2 + R(), life: 50, fl: p.ground ? p.y : undefined });
      }
      // The hook's trail of fine bubbles as it's struck or reeled (by distance, so the slow-mo leaves it hanging); silt off the anchor.
      const h = t < T.TURN && !caught ? hookAt(t, now) : null;
      if (h && h.taut && h.y > L + 4 && !h.ring) {
        const [bx, by] = scr(h.x, h.y, ZS);
        if (trail && dt > 0) {
          const len = Math.hypot(bx - trail[0], by - trail[1]);
          const n = Math.min(8, Math.floor(len / 8));
          for (let i = 1; i <= n; i++) {
            if (R() < 0.3) continue;
            const u = (i - R() * 0.8) / n;
            const off = (R() - 0.5) * 12;
            bits.push({ k: 'bub', x: mix(trail[0], bx, u) - ((by - trail[1]) / len) * off, y: mix(trail[1], by, u) + ((bx - trail[0]) / len) * off, vx: (R() - 0.5) * 0.9, vy: -0.25 - R() * 0.45, s: R() < 0.15 ? 1.5 + R() * 1.2 : 0.5 + R() * 0.8, life: 55 + R() * 60, fade: true, fl: yAt(L, ZS) });
          }
          if (n) trail = [bx, by];
        } else trail = [bx, by];
      } else trail = null;
      // The shark low over the bed lifts silt off it in its wake.
      const sk = t > T.CHARGE[0] && t < T.IMPACT && dt > 0 && R() < 0.35 ? sharkAt(t, now) : null;
      if (sk && sk.z < 40) {
        const [ax, ay] = scr(sk.X + 60, BED - 6, ZS);
        silt(ax, ay, 1, 16, 30, 160);
      }
      for (const { p: f, at } of FL) if (t > at && t < at + 2200 && dt > 0 && R() < 0.25) bits.push({ k: 'drop', x: f.x + R() * f.w, y: f.y + 2, vx: 0, vy: 0.5, s: 1.5, life: 80, under: true });
      const k = dt / 16.7;
      for (const b of bits) {
        if (b.k === 'bub') {
          b.vy = Math.max(-2.4, b.vy - 0.04 * k);
          b.x += Math.sin(b.life * 0.3 + b.s * 7) * 0.25 * k;
          b.y += b.vy * k;
          b.life -= k;
          if (b.y < (b.fl ?? L) + 1 && b.life > 0) {
            b.life = 0;
            if (b.s > 2.5) ring(b.x, 0.35, b.fl ?? null);
          }
          continue;
        }
        const gr = { brick: 0.3, bar: 0.3, drop: 0.22, grit: 0.06, dust: b.float ? -0.002 : 0.01, chip: 0.03, mesh: 0.02, strand: 0.004, fsh: 0 }[b.k];
        b.vy += gr * k;
        if (b.k === 'dust' || b.k === 'chip' || b.k === 'mesh' || b.k === 'strand') [b.vx, b.vy] = [b.vx * 0.95 ** k, b.vy * 0.97 ** k];
        if (b.k === 'fsh') [b.vx, b.vy] = [b.vx * 0.985 ** k, b.vy * 0.96 ** k];
        b.x += b.vx * k;
        b.y += b.vy * k;
        if (b.a !== undefined) b.a += b.va * k;
        b.life -= k;
        if ((b.k === 'brick' || b.k === 'bar') && t >= SWITCH && b.y > L && b.life > 0) {
          b.life = 0;
          drops(b.x, L, b.s > 6 ? 6 : 3, 2);
          ring(b.x, b.s > 6 ? 1.2 : 0.8);
          if (R() < 0.25) play('splash');
        }
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || (bits[i].k === 'drop' && bits[i].vy > 0 && bits[i].y > (bits[i].fl ?? L) + 2)) bits.splice(i, 1);
      for (const r of rings) r.t += k;
      for (let i = rings.length - 1; i >= 0; i--) if (rings[i].t > 60) rings.splice(i, 1);
      for (let i = sheets.length - 1; i >= 0; i--) if (t - sheets[i].t0 > 750) sheets.splice(i, 1);
    },
    done: (now) => start !== null && ft(now) >= T.DONE,
    // It draws its own asks in rings (Dec 5): client.js keeps the line of text hidden.
    ringPrompt: true,
    // Its skip can take the whole film (client.js gives it to the dev name and to a replay of a beaten stop).
    wholeSkip: true,
    // The asks are played (client.js): no Skip from shortly before the first till the last is passed.
    dodging: (now) => asking(now, 'dodge'),
    playing: (now) => start !== null && current() >= 0 && ft(now) >= ASKS[0].ask - 900,
    // What the prompt asks for: J (cut), hold Left (go for the next rock). client.js `updatePrompt`.
    need: (now) => {
      const k = current();
      if (k < 0 || !asking(now, ASKS[k].k)) return '';
      const kind = ASKS[k].k;
      return kind === 'cut' ? 'cut' : isGo(kind) ? 'swimleft' : isHide(kind) ? 'hide' : isUp(kind) ? 'up' : '';
    },
    // What you're holding, every frame (client.js drawTalk).
    hold(now, d, l, u) {
      down = !!d;
      left = !!l;
      up = !!u;
    },
    // J: your knife through his line while it hauls you up.
    grab(now) {
      if (!asking(now, 'cut')) return false;
      const t = ft(now);
      const p = youAt(t, now);
      // Each J saws at it; the fifth parts it.
      lastCutT = t;
      if (++cuts < CUTS) {
        play('knife');
        play('ropetaut');
        trauma = Math.max(trauma, 0.18);
        punch = Math.max(punch, 0.3);
        const [bx, by] = scr(p.x - 10, p.y - 34, ZS);
        bubbles(bx, by, 3, 8, yAt(level(t), ZS));
        return true;
      }
      cutP = [p.x, p.y];
      passed[K.cut] = t;
      lag -= T.CUT - t;
      play('knife');
      play('snap');
      play('twang');
      trauma = Math.max(trauma, 0.3);
      const [bx, by] = scr(p.x - 10, p.y - 34, ZS);
      bubbles(bx, by, 10, 12, yAt(level(t), ZS));
      return true;
    },
    // Shift: out of the struck hook's line.
    dash(now) {
      if (!asking(now, 'dodge')) return false;
      const t = ft(now);
      passed[K.dodge] = t;
      play('dash');
      play('whoosh');
      const p = youAt(t, now);
      if (p) {
        const [bx, by] = scr(p.x, p.y - 20, ZS);
        bubbles(bx, by, 16, 24, yAt(level(t), ZS));
        silt(bx + 6, by + 18, 5, 14, 24, 160);
      }
      trauma = Math.max(trauma, 0.2);
      return true;
    },
    // Skip lands on the next part you play: before the asks it jumps to them ('held': the film goes on); after them, to the face-off.
    // whole (Dec 5, Adrian: the dev name, and anyone replaying him after beating him): straight to the face-off, asks and all.
    skip(now, whole = false) {
      if (current() >= 0 && !whole) {
        const t = start === null ? 0 : ft(now);
        if (t < ASKS[0].ask - 900) jumpTo(now, ASKS[0].ask - 900);
        return 'held';
      }
      start = now - RAW_DONE;
      lag = 0;
      lastT = T.DONE;
      for (const [k] of EV) fired.add(k);
      switched = true;
      bits.length = 0;
      rings.length = 0;
      sheets.length = 0;
      // Dec 10 (Adrian: after a skip "there are still some things happening"): nothing of the film stays over the fight. Every ask
      // done (no ring), no miss card or hook on you, no shake, and the camera on the fight's frame at once (a fresh follower starts
      // on its target) instead of gliding out from the last shot while the fight runs.
      for (let k = 0; k < passed.length; k++) passed[k] ??= -1e9;
      caught = null;
      lastMiss = null;
      cutP = null;
      trauma = 0;
      punch = 0;
      cam = follower();
      card(false, true);
    },
    fishYs: (now) => (start === null ? BOATS.map(() => START - BOAT_FREE) : boatsAt(ft(now), now)),
    fishLevel: (now) => (start === null ? START : level(ft(now))),
    noLava: (now) => start !== null && level(ft(now)) < WATER_Y - 0.5,
    ownWorld: (now) => start !== null && ft(now) < SWITCH,
    fishOver: (g, eye, now) => start !== null && ft(now) < SWITCH,
    back(g, now) {
      if (start === null) return;
      const t = ft(now);
      if (t < SWITCH) return warmDeep(), drawShaft(g, shaftView, t, pipeT, dents);
      const view = { l: camX - 900, t: -300, w: 1800, h: 1000 };
      chain(g, t);
      water(g, t, now, view);
      drawGate(g, t);
      const b = beamAt(t, now);
      if (b) drawBeam(g, b, t, now, 1);
      const L = level(t);
      if (t > T.DRAIN[0]) glow(g, '191,230,220', 480, L - 30, 520, 0.05 * (1 - span(t, T.DRAIN[1], T.DRAIN[1] + 2000)), 30);
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      const t = ft(now);
      if (t >= T.DONE) return false;
      if (t < SWITCH && id === boss) return true;
      // The floors' runoff and drips as the water goes out: behind everyone, once a frame (Dec 5, Adrian: they were over the players).
      if (t >= SWITCH && underAt !== now) {
        underAt = now;
        runoff(g, t, now);
        g.fillStyle = RIM;
        for (const b of bits) {
          if (!b.under) continue;
          g.globalAlpha = Math.min(1, b.life / 30);
          g.beginPath();
          g.ellipse(b.x, b.y, b.s * 0.42, b.s * 0.66, 0, 0, TAU);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      if (id === you) {
        // Its fish behind you, you, the rocks in front of you, its fish passing over them (in close, it's drawn over the water: front).
        const p = youAt(t, now);
        const sh = sharkAt(t, now);
        if (sh && sh.z > ZS + 5) drawSharkAt(g, sh, t, now);
        if (p) draw(g, o, p);
        const uw = uwOf(t);
        if (uw > 0.02 && t > T.PLUNGE) {
          g.globalAlpha = uw;
          drawRocks(g, now, camX);
          g.globalAlpha = 1;
        }
        if (sh && sh.z <= ZS + 5 && sh.z > -100) drawSharkAt(g, sh, t, now);
        return true;
      }
      if (id === boss) {
        const p = rodsAt(t, now);
        // Shipped when he turns: inside the hull, out of sight.
        if (t >= SWITCH && p.cs === 'rorow') drawOar(g, p, t, now);
        // Both fists on the oar while he rows: his pistol put away.
        draw(g, p.cs === 'rorow' ? { ...o, noGun: true } : o, p);
        drawSeen(g, p, t);
        line(g, p, t, now);
        drawAnchor(g, t, now);
        return true;
      }
      return false;
    },
    // Over everyone: the water over whatever's in it, his beam again (it lights you), the floors pouring as they come up, the bits.
    front(g, now) {
      if (start === null) return;
      const t = ft(now);
      const L = level(t);
      if (t >= SWITCH) {
        waterOver(g, t, now);
        // What little light gets down falls on you too (you read in the dark without a lamp of your own).
        const me = youAt(t, now);
        if (me && uwOf(t) > 0.02 && me.y > level(t) + 10) {
          const [mx, my] = scr(me.x, me.y - 18, me.z || 0);
          light(g, '150,196,186', mx, my - (me.y > 440 ? 8 : 0), me.y > 440 ? 34 : 46, (me.y > 440 ? 0.5 : 0.16) * uwOf(t), 30);
        }
        const b = beamAt(t, now);
        if (b) drawBeam(g, b, t, now, 0.45);
        // In close over your rock, it's between you and us: over the water, its own little fog on it.
        const sh = sharkAt(t, now);
        if (sh && sh.z <= -100) drawSharkAt(g, sh, t, now);
        // Where the swim up goes (Dec 5): the yellow arrow over it while W is asked for.
        const ku = current();
        if (ku >= 0 && isUp(ASKS[ku].k) && !caught && t >= ASKS[ku].ask) {
          const [ax, ay] = ASKS[ku].k === 'up1' ? scr(HULL[0], HULL[1] - 44, ZS) : [HOLD_X, boatsAt(t, now)[0] - 4];
          yellowArrow(g, ax, ay, now, clamp01((t - ASKS[ku].ask) / 200));
        }
        dropHook(g, t, now);
        knife(g, t, now);
        deepBits(g, t, now);
        // His shots light the whole drowned Fishery for a moment.
        for (const at of T.FIRE) {
          const s = t - at;
          if (s < 0 || s > 140) continue;
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = 0.3 * (1 - s / 140) * uwOf(t);
          g.fillStyle = '#9fc4bc';
          g.fillRect(camX - 1000, L, 2000, 900);
          g.globalAlpha = 1;
          g.globalCompositeOperation = 'source-over';
        }
      }
      for (const s of sheets) drawSheet(g, s, t, L);
      if (t >= SWITCH) splashOf(g, t);
      for (const b of bits) {
        if (b.under) continue;
        const a = Math.min(1, b.life / 30);
        if (b.k === 'dust') {
          const u = 1 - b.life / (b.l0 ?? 110);
          if (t < SWITCH) glow(g, '120,112,100', b.x, b.y, b.s * (0.6 + u), 0.35 * a);
          else glow(g, '46,52,42', b.x, b.y, b.s * (0.7 + u * 0.6), 0.42 * a);
          continue;
        }
        if (b.k === 'bub') {
          g.globalAlpha = b.fade ? 0.75 * Math.min(1, b.life / 40) : 0.75;
          g.strokeStyle = RIM;
          g.lineWidth = 0.9;
          g.beginPath();
          g.arc(b.x, b.y, b.s, 0, TAU);
          g.stroke();
          g.fillStyle = '#eef8f5';
          g.fillRect(b.x - b.s * 0.45, b.y - b.s * 0.55, 1, 1);
          continue;
        }
        g.globalAlpha = a;
        if (b.k === 'fsh') {
          fish(g, b.x, b.y, Math.atan2(b.vy, b.vx) + Math.PI + Math.sin(b.life * 0.9) * 0.25, b.s);
          continue;
        }
        if (b.k === 'strand') {
          g.save();
          g.translate(b.x, b.y);
          g.rotate(b.a);
          const wv = Math.sin(b.life * 0.25) * 1.6;
          for (const [color, width] of [['#0b0a0a', 3.2], ['#4a4440', 1.7]]) {
            g.strokeStyle = color;
            g.lineWidth = width;
            g.beginPath();
            g.moveTo(-b.s / 2, 0);
            g.quadraticCurveTo(0, wv, b.s / 2, -wv * 0.5);
            g.stroke();
          }
          g.restore();
          continue;
        }
        if (b.k === 'mesh') {
          // A torn square of cage netting, turning as it sinks.
          g.save();
          g.translate(b.x, b.y);
          g.rotate(b.a);
          g.strokeStyle = '#0b0a0a';
          g.lineWidth = 1.6;
          g.strokeRect(-b.s / 2, -b.s / 2, b.s, b.s);
          g.strokeStyle = '#8a8f86';
          g.lineWidth = 0.7;
          g.beginPath();
          for (let q = -1; q <= 1; q++) {
            g.moveTo(-b.s / 2, (q * b.s) / 3);
            g.lineTo(b.s / 2, (q * b.s) / 3);
            g.moveTo((q * b.s) / 3, -b.s / 2);
            g.lineTo((q * b.s) / 3, b.s / 2);
          }
          g.stroke();
          g.restore();
          continue;
        }
        if (b.k === 'brick' || b.k === 'bar' || b.k === 'chip') {
          g.save();
          g.translate(b.x, b.y);
          g.rotate(b.a);
          const [w, h] = b.k === 'bar' ? [b.s, 2.2] : b.wood ? [b.s, Math.max(1.6, b.s / 3.5)] : [b.s, (b.s * 2) / 3];
          g.fillStyle = '#0b0a0a';
          g.fillRect(-w / 2 - 0.8, -h / 2 - 0.8, w + 1.6, h + 1.6);
          g.fillStyle = b.k === 'bar' ? '#3a3a3c' : b.wood ? '#6a5236' : '#7a4430';
          g.fillRect(-w / 2, -h / 2, w, h);
          if (b.k !== 'bar') {
            g.fillStyle = b.wood ? '#8a6c48' : '#9a5a3c';
            g.fillRect(-w / 2, -h / 2, w, h * 0.35);
          }
          g.restore();
        } else if (b.k === 'grit') {
          g.fillStyle = '#8a7a66';
          g.fillRect(b.x - 0.6, b.y - 0.6, 1.2, 1.2);
        } else {
          // A drop: round, a little long, never a square.
          g.fillStyle = RIM;
          g.beginPath();
          g.ellipse(b.x, b.y, b.s * 0.42, b.s * 0.66, 0, 0, TAU);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    },
    over(g, now, view, at = (x, y) => [x, y]) {
      if (start === null) return;
      const t = ft(now);
      const fade = 1 - ease(span(t, 0, 650));
      if (fade > 0.01) {
        g.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      const fl = t < SH.GRATE - 260 ? 0 : t < SH.GRATE ? ease(span(t, SH.GRATE - 260, SH.GRATE)) : 1 - ease(span(t, SH.GRATE, SH.GRATE + 360));
      if (fl > 0.01) {
        g.fillStyle = `rgba(0,0,0,${fl.toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      // The asks on screen (Dec 5): the key in a ring that fills, a pop when it's done; on a miss the ring goes red and shakes, the
      // picture flashes dark red, and the card says what went wrong and what to do.
      // Lamplit noir (Dec 5, Adrian's pick): fine film grain over the picture (not on phones), moved every frame. Under the asks.
      if (!PHONE) {
        if (!grainPat) {
          const n = canvas(160, 160);
          const ng = n.getContext('2d');
          const img = ng.createImageData(160, 160);
          for (let i = 0; i < img.data.length; i += 4) {
            img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.random() * 255;
            img.data[i + 3] = 255;
          }
          ng.putImageData(img, 0, 0);
          grainPat = g.createPattern(n, 'repeat');
        }
        // Overlay, so the blacks stay black; inside the picture only, never on the bars.
        const bh = view.h * 0.1 * this.bars(now);
        g.save();
        g.beginPath();
        g.rect(view.l, view.t + bh, view.w, view.h - bh * 2);
        g.clip();
        g.globalCompositeOperation = 'overlay';
        g.globalAlpha = 0.16;
        g.translate(view.l + Math.floor(Math.random() * 160), view.t + Math.floor(Math.random() * 160));
        g.scale(0.5, 0.5);
        g.fillStyle = grainPat;
        g.fillRect(-320, -320, view.w * 2 + 320, view.h * 2 + 320);
        g.restore();
      }
      const k = current();
      // The ring and the card go on the side of the screen you're not on (held till you're well over the other side).
      const me = t >= SWITCH ? youAt(t, now) : null;
      if (me) {
        const [sx] = at(...scr(me.x, me.y - 20, me.z ?? 0));
        const u = (sx - view.l) / view.w;
        if (u < 0.42) ringSide = 0.7;
        else if (u > 0.58) ringSide = 0.3;
      }
      const side = ringSide;
      if (lastMiss) {
        const age = now - lastMiss.at;
        if (age < 420) {
          g.fillStyle = `rgba(70,6,4,${(0.42 * (1 - age / 420)).toFixed(3)})`;
          g.fillRect(view.l, view.t, view.w, view.h);
        }
        const [key, , word, hint] = SAY[ASKS[lastMiss.k].k];
        missCard(g, view, word, `${PRESS[key]} ${hint}`, age, MISS_SHOW, side);
      }
      if (caught) {
        const [key, word] = SAY[ASKS[caught.k].k];
        ringPrompt(g, view, key, word, 1, { side, fail: clamp01((now - caught.at) / CAUGHT_MS), a: 1 - ease(span(now - caught.at, CAUGHT_MS * 0.7, CAUGHT_MS)) });
      } else if (k >= 0 && t >= ASKS[k].ask && t < ASKS[k].off) {
        const A = ASKS[k];
        const [key, word] = SAY[A.k];
        const left_ = span(t, A.ask, A.off);
        const a = clamp01((t - A.ask) / 120);
        if (isGo(A.k)) ringPrompt(g, view, key, word, clamp01(swimHeld / SWIM_MS), { side, hold: true, held: left, outer: left_, a });
        else if (A.k === 'cut') ringPrompt(g, view, key, `${word} ${cuts}/${CUTS}`, cuts / CUTS, { side, outer: left_, a, held: t - lastCutT < 90 });
        else if (isUp(A.k)) ringPrompt(g, view, key, word, left_, { side, hold: true, held: up, a });
        else ringPrompt(g, view, key, word, left_, { side, hold: isHide(A.k), held: isHide(A.k) && down, a });
      }
      const j = (k < 0 ? ASKS.length : k) - 1;
      if (!caught && j >= 0 && passed[j] !== null && t - passed[j] < 300) {
        const [key, word] = SAY[ASKS[j].k];
        ringPrompt(g, view, key, word, 1, { side, pop: clamp01((t - passed[j]) / 300) });
      }
    },
    camera(now, view) {
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const hold = { x: SX, y: -1575, z: 1.75 };
      if (start === null) return { ...hold, high: 4000 };
      const t = ft(now);
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      if (barsOut !== null && now - barsOut > 1300) return null;
      let target;
      let tau;
      if (t < SWITCH && barsOut === null) {
        const p = shaftYou(t) ?? { x: SX, y: -1800 };
        if (t < SH.HIT1 - 160) [target, tau] = [hold, 900];
        else if (t < SH.HIT3 + 160) [target, tau] = [{ x: SX + (p.x - SX) * 0.3, y: p.y + 30, z: 1.7 }, 230];
        else [target, tau] = [{ x: SX, y: S_GRATE - 120, z: 1.95 }, 420];
        const c = cam(target, tau, dt);
        c.z *= 1 + 0.07 * punch;
        const tr = trauma * trauma;
        if (tr > 0.001) {
          c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 6 * tr;
          c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 5 * tr;
        }
        shaftView = { c, view };
        return { ...c, high: 4000 };
      }
      if (!switched) {
        switched = true;
        cam = follower();
      }
      const L = level(t);
      const p = youAt(t, now) ?? { x: DROP_X, y: SANK[1] };
      const deckR = boatsAt(t, now)[1];
      // On the bed, framed low: the threat comes from above, so the water over you gets the screen, not the silt.
      const up = p.y > 440 ? 108 : 46;
      const on = (z, lean = null, k = 0.3, tauIn = 750) => [{ x: lean ? mix(p.x, lean[0], k) : p.x, y: lean ? mix(yAt(p.y - up, ZS), yAt(lean[1], ZS), k * 0.6) : yAt(p.y - up, ZS), z }, tauIn];
      const k = current();
      const asks = k >= 0 && !caught && t >= ASKS[k].ask && t < ASKS[k].off;
      // Still under the vault as you drop into it; down with you; his rounds (him above, you below); in on you as his lamp comes on and you
      // go down; each beat on you; the breath; up with you into his light; out to see him stagger; the shark's beats (below); the silt; you
      // under the hull with him above sweeping; your stern; his chain; home.
      if (barsOut !== null || t > T.CARD + 600) [target, tau] = [home, 900];
      else if (t < T.PLUNGE) [target, tau] = [{ x: DROP_X, y: 30, z: 1.4 }, 900];
      else if (t < T.SINK0[1]) [target, tau] = [{ x: mix(DROP_X, SANK[0], 0.5), y: 290, z: 1.55 }, 520];
      else if (t < T.FIRE[1] + 250) [target, tau] = [{ x: mix(SANK[0], MUZ[0], 0.45), y: mix(MUZ[1], yAt(SANK[1] - 20, ZS), 0.55), z: 1.3 }, 900];
      else if (t < T.LAMP + 300) [target, tau] = [{ x: SANK[0] + 12, y: yAt(SANK[1] - 28, ZS), z: 1.9 }, 750];
      else if (t < T.DIVE[1]) [target, tau] = [{ x: mix(p.x, 650, 0.3), y: mix(yAt(p.y - 26, ZS), 260, 0.3), z: 1.35 }, 900];
      else if (t < T.GO1[0]) [target, tau] = on(1.6, beamAt(t, now)?.aim, 0.25, 900);
      // The go: both rocks in, and the open water between them.
      else if (t < T.C2 && passed[K.go1] === null) [target, tau] = on(1.45, [(RA[0] + RB[0]) / 2 - 10, 400], 0.6, 1000);
      else if (t < T.HIT2 + 600) [target, tau] = on(asks ? 1.95 : t > T.C2 ? 1.7 : 1.6, t > T.C2 ? [B2[0], 330] : null, 0.3, asks ? 1000 : 800);
      else if (t < T.LEAVE[0]) [target, tau] = on(1.6);
      else if (t < T.CUT && passed[K.cut] === null) [target, tau] = on(asks ? 1.8 : 1.7, [E3[0], L], 0.2, 900);
      else if (t < T.CUT + 1300) [target, tau] = [{ x: mix(p.x, R0, 0.5), y: mix(yAt(p.y - 30, ZS), deckR - 60, 0.45), z: 1.1 }, 800];
      // Him at his stern on the chain; down under the water to the culvert as its grille goes up; slowly in on you behind your rock,
      // and held there while it comes (the shot doesn't move as it passes); out to you and it as it turns and comes back; the hit.
      else if (t < T.GATE[0] - 100) [target, tau] = [{ x: 790, y: deckR - 40, z: 1.6 }, 1000];
      else if (t < T.STIR - 300) [target, tau] = [{ x: GATE.x - 30, y: yAt(410, ZS), z: 1.45 }, 1300];
      else if (t < T.PASS[1] + 300) [target, tau] = on(1.75, EYE_AT, 0.32, 1600);
      else if (t < T.CHARGE[0]) {
        const sh = sharkAt(t, now);
        [target, tau] = [{ x: mix(p.x, sh?.X ?? 600, 0.42), y: mix(yAt(p.y - up, ZS), sh?.Y ?? 400, 0.3), z: asks ? 1.32 : 1.25 }, 1000];
      } else if (t < T.IMPACT) {
        const sh = sharkAt(t, now);
        [target, tau] = [{ x: mix(p.x, sh?.X ?? CAGE_X, 0.4), y: mix(yAt(p.y - up, ZS), sh?.Y ?? 420, 0.35), z: 1.38 }, 700];
      } else if (t < T.SWEEP2[0]) [target, tau] = on(1.5, null, 0, 700);
      else if (t < T.HOLD[0]) [target, tau] = [{ x: mix(HULL[0], R0, 0.5), y: mix(yAt(HULL[1] - 30, ZS), deckR - 50, 0.5), z: 0.98 }, 1100];
      // Your stern as you come over it, and what comes up after you.
      else if (t < T.SNAP + 1300) [target, tau] = [{ x: BOATS[0].x + 70, y: boatsAt(t, now)[0] - 14, z: 1.5 }, 1000];
      else if (t < T.CLUNK + 300) [target, tau] = [{ x: CHAIN_X - 46, y: 92, z: 1.7 }, 1100];
      else if (t < T.WALK[0]) {
        const u = ease(span(t, T.CLUNK + 300, T.UP[0]));
        [target, tau] = [{ x: 480, y: mix(170, 300, u), z: mix(1.3, 1.08, u) }, 1400];
      } else [target, tau] = [{ x: 480, y: 300, z: 1.08 }, 1200];
      // Dec 5 (Adrian: "add some camera movements"): in on you while an ask is up; in hard on you when you're caught.
      if (caught?.p) [target, tau] = [{ x: mix(target.x, caught.p.x, 0.5), y: mix(target.y, yAt(caught.p.y - 30, ZS), 0.5), z: target.z * 1.22 }, 280];
      else if (asks) [target, tau] = [{ ...target, z: target.z * 1.1 }, Math.min(tau, 700)];
      const c = cam(target, tau, dt);
      c.z *= 1 + 0.06 * punch;
      const tr = trauma * trauma;
      if (tr > 0.001) {
        c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 5 * tr;
        c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 4 * tr;
      }
      camX = c.x;
      camY = c.y;
      // Past the arena's bottom: on the bed you'd be pinned to the screen's foot (the deep and the murk are drawn far enough down).
      c.low = 400;
      return c;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, 450));
      return barsOut === null ? Math.max(inn, 0.001) : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 1300,
    probe: (t) => ({ SH, SWITCH, T, ASKS, ROCKS, rounds: ROUNDS.map((r) => roundAt(r, t)), you: youAt(t, 0), rods: rodsAt(t, 0), shark: sharkAt(t, 0), level: level(t), boats: boatsAt(t, 0), hook: hookAt(t, 0) }),
  };
}
