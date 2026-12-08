// Area 16, Mechanic Cave: William's underground factory, layout data only (Nov 29, Adrian's drawing; Nov 30 his new top). You start in
// Shade's caves, go right along the ground (rooms, his garden cavern, rooms), up the right stairs, back left (rooms, the bridge over the
// same garden, the turret bench), up the stairs left of it to the beam hall over the bench, then across the cavern on his own working
// things (no bridge: double jump and dash) to the balcony wing over his rooms: the laser run, lockdown, his door. Rules: homerun.js.
// Art: homeart.js.
export const L1 = 420;
// A storey's floor is this thick under its top, and blocks heads and his cameras.
export const SLAB = 14;
// How thick a storey's floor is drawn and how far it blocks sight (Nov 30, Adrian: thicker); the rooms' ceilings are its underside.
export const DECK = 64;
// Floor to ceiling in his rooms (Dec 1, Adrian: everything was big next to you; zoom in and make it all smaller, like an interior, "a
// bit roomier" than the War Room): 290, was 386; the camera comes 1.3x closer (client.js roadCam). Storeys were 450 apart (Nov 30: from
// the floor below you never see the one above); the slab and the dark past it still hide it.
export const ROOM = 290;
export const L2 = L1 - ROOM - DECK;
export const L3 = L2 - ROOM - DECK;
// A flight of stairs climbs half a storey.
const FLIGHT = (L1 - L2) / 2;
// A doorway's head over the floor: rooms are walled from each other, open below this (Nov 30, realism; Adrian, later: bigger, 60 was
// too shut in; Dec 1: taller again, 100 was short, so 130; then the rooms shrank by a quarter, so 100 again in the smaller rooms; Dec 2: 120, higher).
export const DOOR = 120;
// The garden's lawn sits a step under the rooms' floors (Adrian, Dec 1): you step up through each doorway into the house.
export const LAWN = L1 + 12;
export const END = 7200;
export const GARDEN = [3600, 4700];
// His back hall's door: left of it you're outside, in Shade's stone.
export const HOUSE = 1500;
export const POND = [4050, 4290];

const f = (x, y, w, look, more) => ({ x, y, w, look, fac: true, ...more });
// His lift's shaft in the right stairwell (Dec 5): its left side (where the gates are) and its right; the car fills it. Narrowed
// the same day (Adrian: too wide), its right kept on the rock, the hall's floor and landing longer for his crates.
export const LIFT_X = 6770;
export const LIFT_R = 6990;
// Steps the lift holds at a floor before J works again (Adrian: 3 s), its speed per step.
export const LIFT_WAIT = 90;
export const LIFT_SPEED = 3;
// His lift up to the Workbench (Dec 6, Adrian: his door at the road's end becomes a lift you ride up into Area 17): the car stands at
// the balcony's end, past his last lock, its shaft up into the dark. `w` is the car's (worklift.js CAR.w). J in it is the goal.
export const TOP_LIFT = { x: 6600, w: 96 };
// A storey: Down never drops you through it, nothing comes up through it from below, nothing sees through it.
const deck = (x, y, w, look) => f(x, y, w, look, { solid: true, ceil: true });

export const FLOORS = [
  // The ground floor: back door, garage (its inspection pit), parts store.
  f(1500, L1, 800, 'concrete'),
  f(2300, 495, 220, 'pit'),
  f(2520, L1, 1110, 'concrete'),
  // Nothing under a storey stands higher than 345: from there no double jump reaches the storey over it.
  f(2880, 345, 120, 'shelf'),
  f(3460, 345, 110, 'shelf'),
  // The garden: lawn, stepping stones over the pond, a low branch.
  // The rooms' floors run through the doorways and end in a step down onto the lawn. Under each step a short hidden ramp carries
  // you up it (only ramps step you up; it lies under the room's floor, so walking down you just drop the step).
  f(3630, LAWN, 420, 'turf'),
  f(3590, L1, 40, 'sill', { ramp: LAWN - L1 }),
  f(4105, LAWN, 46, 'stone'),
  f(4200, LAWN, 46, 'stone'),
  f(4290, LAWN, 380, 'turf'),
  f(4670, LAWN, 40, 'sill', { ramp: L1 - LAWN }),
  f(3790, 345, 110, 'branch'),
  // Forge and machine shop.
  f(4670, L1, 980, 'brick'),
  f(5100, 345, 110, 'coal'),
  f(5650, L1, 250, 'steel'),
  f(6200, L1, 400, 'steel'),
  // The right stairwell is his lift since Dec 5 (Adrian: "make the stairs room into an elevator"; the car is in MOVERS): the hall's
  // floor under its shaft, and a landing at the top between the kitchen's doorway and the shaft. Down never drops you off the landing.
  f(6600, L1, 430, 'steel'),
  deck(6600, L2, LIFT_X - 6600, 'steel'),
  // The second floor, walked right to left: pattern shop (his kitchen until Dec 5), drafting loft.
  deck(5650, L2, 950, 'boards'),
  deck(4700, L2, 950, 'parquet'),
  // His pattern bench and his drafting desk: tops to stand on.
  f(6050, L2 - 75, 150, 'table'),
  f(5080, L2 - 75, 130, 'desk'),
  // The bridge over the garden, its middle a section that slides away (MOVERS).
  f(3600, L2, 420, 'bridge', { solid: true }),
  f(4190, L2, 510, 'bridge', { solid: true }),
  // Turret bench (his control room since Dec 5: tread plate, like the works) and the beam hall.
  deck(2750, L2, 850, 'steel'),
  // Under the new stairs' landing; the flight's foot itself is the floor from here to the bench.
  deck(1900, L2, 570, 'steel'),
  // The stairs left of the turret bench (Adrian, Nov 30: where the beam hall was, kept short), a switchback like the right ones.
  // Down never drops you off this flight into the garage under it.
  f(2470, L2 - FLIGHT, 280, 'stair', { ramp: FLIGHT, solid: true }),
  f(2360, L2 - FLIGHT, 110, 'grate', { solid: true }),
  f(2470, L2 - FLIGHT, 280, 'stair', { ramp: -FLIGHT }),
  // The beam hall, moved up over the turret bench (Adrian, Nov 30).
  deck(2750, L3, 850, 'steel'),
  // Across the garden cavern, no bridge (Adrian, Nov 30: parkour on his own things, double jump and dash): the lamps the garden grows
  // under, hung on chains, then the tank its sprinklers drink from. The hoist hook after them rides (MOVERS).
  // Dec 5 (Adrian: the gap to the lamps took a double jump and a dash): a smaller lamp frame in its middle, a jump each side.
  f(3730, L3 + 8, 70, 'rig'),
  f(3940, L3 + 20, 100, 'rig'),
  f(4260, L3 - 25, 90, 'tank'),
  // The balcony wing over his rooms (Adrian, Nov 30): the laser run (was his watch room), lockdown, his door, open to the garden behind a rail.
  // Dec 6: on under his lift's car at the end.
  deck(4700, L3, 1900 + TOP_LIFT.w, 'steel'),
];
// The walls between his rooms and between inside and outside (Nov 30, Adrian: the cut from garden to room looked cheap): from
// the ceiling down to a doorway's head, `DOOR` over the floor, 40 thick. They block your sight, a camera's and its beam. [x, floor].
export const WALLS = [
  [2860, L1], [3600, L1], [4700, L1], [5650, L1], [6600, L1],
  [2750, L2], [3600, L2], [4700, L2], [5650, L2], [6600, L2],
  [2750, L3],
].map(([x, y]) => ({ x, y, top: (y === L1 ? L2 : y === L2 ? L3 : L3 - 260) + DECK, bottom: y - DOOR }));
// Each doorway's head is a ceiling too: no jumping up into the wall.
FLOORS.push(...WALLS.map((w) => f(w.x - 20, w.y - DOOR, 40, 'lintel', { solid: true, ceil: true })));
// His rock left of the new stairs: nothing past it on the second floor.
// And the hall's end wall past his lift (Dec 5: the stairs' landing no longer stands there).
// And the far side of his lift's car at the balcony's end (Dec 6).
export const ROCK_WALLS = [{ x: 2345, y: L2, rows: 7 }, { x: 7020, y: L1, rows: 9 }, { x: TOP_LIFT.x + TOP_LIFT.w - 4, y: L3, rows: 6 }];

// His car's outline over the lift's deck (Nov 30: the cameras' light and their sight both stop at it), relative to the deck's middle
// at its top: the body's line, the wheels and the deck under it. homeart.js draws the car from the same points.
export const CAR_SHAPE = [[-98, -4], [-98, -28], [-84, -38], [-34, -41], [-12, -64], [38, -64], [60, -41], [92, -37], [102, -24], [102, 10], [-98, 10]];
// Floors that move. ax: which way; from x/y to `to`; `speed` per step; `wait` steps held at each end. `shop`: stops with his brake lever.
// `cover`: his cameras don't see through it, so under it you're hidden from them (Adrian, Nov 30: the car and the trolley).
export const MOVERS = [
  // His car on the lift, over the inspection pit: level with the floor, or up, and you walk under it in the pit.
  { id: 'car', x: 2320, y: L1, w: 180, ax: 'y', to: 345, speed: 1.1, wait: 55, look: 'car', cover: true },
  // The parts store's rolling ladder, between the shelves.
  { id: 'ladder', x: 3040, y: 345, w: 90, ax: 'x', to: 3330, speed: 1.6, wait: 30, look: 'ladder', cover: true },
  { id: 'bed', x: 5905, y: L1, w: 110, ax: 'x', to: 6085, speed: 1.5, wait: 25, look: 'bed', shop: true },
  { id: 'draw', x: 4020, y: L2, w: 170, ax: 'x', to: 3852, speed: 2.4, wait: 75, look: 'draw', solid: true },
  // His lift (Dec 5): goes only when you press J inside it (`call`, homerun.js), between the hall's floor and the kitchen's landing.
  { id: 'lift', x: LIFT_X, y: L1, w: LIFT_R - LIFT_X, ax: 'y', to: L2, look: 'lift', solid: true, call: true, speed: LIFT_SPEED, wait: LIFT_WAIT },
  // His chain hoist's hook on its rail under the cavern roof: the last step onto the balcony.
  { id: 'hook', x: 4400, y: L3 - 5, w: 56, ax: 'x', to: 4610, speed: 1.2, wait: 40, look: 'hook' },
];

export const WATCH = [
  { x: 2400, y: L1 - 198, a: Math.PI / 2, sweep: 0.6, speed: 0.02, reach: 250 },
  { x: 3150, y: L1 - 215, a: Math.PI / 2 + 0.2, sweep: 0.6, speed: 0.026, reach: 250 },
  { x: 4420, y: L1 - 188, a: Math.PI / 2, sweep: 0.8, speed: 0.017, reach: 260, post: true },
  { x: 5230, y: L1 - 212, a: Math.PI / 2, sweep: 0.75, speed: 0.022, reach: 250 },
  { x: 6450, y: L1 - 212, a: Math.PI / 2 - 0.25, sweep: 0.5, speed: 0.03, reach: 250 },
  { x: 6090, y: L2 - 206, a: Math.PI / 2, sweep: 0.85, speed: 0.019, reach: 255 },
  { x: 4990, y: L2 - 210, a: Math.PI / 2 + 0.2, sweep: 0.6, speed: 0.025, reach: 255 },
  // The bridge's rail camera (Dec 5, Adrian): turns the whole way round as it rides, so it checks his lamps and tank over it too;
  // hung lower (was L2 - 200) so its rail clears them. `spin`: radians a step, about 7.5 s a turn.
  { x: 3800, y: L2 - 165, a: Math.PI / 2, sweep: 0, speed: 0, spin: 0.028, reach: 260, rail: { to: 4580, speed: 2.4 } },
  // Dec 5: his control room's camera, where the turret stood, looking down the room past his relay cabinets; long, so only the
  // cabinets hide you, and past the last one you're out of its reach. Tipped a touch down (Adrian, Dec 5: was 0.62) so the floor
  // under its pole clears at the top of each swing.
  { x: 2800, y: L2 - 215, a: 0.72, sweep: 0.32, speed: 0.021, reach: 560 },
];

export const HOUNDS = [
  { x: 2700, y: L1, sleep: true },
  // Dec 5 (Adrian): no dog in the forge any more (was one pacing 4790-5040).
  { x: 5860, y: L2, sleep: true },
  // Nov 30 (gameplay pass): one more on his beat, so her vanish has work on every floor: the parts store (with its camera and
  // trolley). The balcony's went with its room on Dec 5 (the laser run).
  { x: 3000, y: L1, from: 2950, to: 3340 },
];
// His overhead lines (Nov 30, gameplay pass): a chain under the ceiling carrying his things on hooks, each item hanging above head
// height. Under one, the camera over it can't see you: walk with the line. `x0`..`x1` the run, `y` an item's bottom, `h` its height,
// `w` its width, `gap` between items, `speed` per step (sign: which way), `shop` on the shop's clock (his brake stops it).
export const LINES = [
  // The forge (Dec 5, Adrian picked it over castings on a chain that came out of one wall and went into the other): one ladle on a
  // crane. Lowered to the furnace's tap (`home`) and filled, lifted, carried to a mould and tipped, brought back empty; the next time
  // to the other mould. Its body is cover from the forge's camera; its pour and the drops off its back lip kill (homerun.js). `moulds`:
  // where each pour lands; `drop` how far it's lowered to fill; the rest are steps. Numbers mine.
  { x0: 4720, x1: 5630, y: L1 - 124, h: 58, w: 64, look: 'ladle', crane: { home: 5010, moulds: [5380, 4880], speed: 2.2, drop: 80, lower: 22, fill: 56, warn: 26, pour: 32, back: 16 } },
  // The shop: car doors on hooks, through to the stairs.
  { x0: 5650, x1: 6600, y: L1 - 124, h: 62, w: 104, gap: 300, speed: 2, look: 'door', shop: true },
  // The pattern shop (Dec 5, Adrian: no reason for a kitchen; was the cooking arm, same numbers): his hoist carriage on a rail under
  // the ceiling, a flywheel's pattern slung under it, between his bench and the finished patterns by the wall; carriage and load big
  // enough to hide under. `bounce`: one, there and back.
  { x0: 5680, x1: 6570, y: L2 - 124, h: 64, w: 110, speed: -1.7, wait: 45, bounce: true, look: 'pattern' },
  // The loft: his drawings clipped to a rail, drying, walked left.
  { x0: 4700, x1: 5650, y: L2 - 124, h: 58, w: 100, gap: 290, speed: -1.8, look: 'boards' },
];
export const LADLE = LINES.find((L) => L.crane);
// The ladle's legs, in order: for each mould, lower, fill, raise, carry it full, tip, pour, tip back, come home empty.
const legs = (L) =>
  (L.legs ??= L.crane.moulds.flatMap((m, i) => {
    const C = L.crane;
    const s = Math.sign(m - C.home);
    const stop = m - s * (L.w / 2 + 6);
    const go = Math.abs(stop - C.home) / C.speed;
    return [
      { k: 'lower', d: C.lower, x: C.home }, { k: 'fill', d: C.fill, x: C.home }, { k: 'raise', d: C.lower, x: C.home },
      { k: 'go', d: go, x: C.home, to: stop, full: 1 },
      { k: 'warn', d: C.warn, x: stop, s, m: i }, { k: 'pour', d: C.pour, x: stop, s, m: i }, { k: 'back', d: C.back, x: stop, s, m: i },
      { k: 'go', d: go, x: stop, to: C.home, full: 0 },
    ];
  }));
const ease = (k) => 0.5 - 0.5 * Math.cos(Math.PI * k);
// Where the ladle is at step t: its middle `x`, the leg `k` and steps into it `u`, how full (0..1), how far lowered (0..1), its tip
// (radians, + to the right), which way it's going `dir`, the mould it pours on `m`, and `since[i]` steps since mould i's pour began.
export function craneAt(L, t) {
  const G = legs(L);
  const P = G.reduce((a, g) => a + g.d, 0);
  let u = ((t % P) + P) % P;
  const since = [];
  for (let i = 0, acc = 0; i < G.length; acc += G[i++].d) if (G[i].k === 'pour') since[G[i].m] = ((u - acc) % P + P) % P;
  for (const g of G) {
    if (u >= g.d) {
      u -= g.d;
      continue;
    }
    const k = u / g.d;
    const tip = { warn: 0.55 * ease(k), pour: 0.85, back: 0.85 * (1 - ease(k)) }[g.k] ?? 0;
    return {
      x: g.to === undefined ? g.x : g.x + (g.to - g.x) * ease(k),
      k: g.k,
      u,
      full: { lower: 0, fill: k, raise: 1, warn: 1, pour: 1 - k, back: 0 }[g.k] ?? g.full,
      drop: { lower: ease(k), fill: 1, raise: 1 - ease(k) }[g.k] ?? 0,
      tip: tip * (g.s ?? 0),
      dir: g.to === undefined ? 0 : Math.sign(g.to - g.x),
      m: g.m,
      since,
    };
  }
}
// How far a line's item hangs under its rail's usual height at step t (only the ladle, lowered to fill).
export const lineDrop = (L, t) => (L.crane ? craneAt(L, t).drop * L.crane.drop : 0);
// The drops off the ladle's back lip on a full run, in the air at step t: [x, y], falling to the floor.
export function ladleDrips(L, t) {
  const out = [];
  for (let a = 0; a < 40; a++) {
    const c = craneAt(L, t - a);
    if (c.k !== 'go' || !c.full || Math.floor(c.u) % 26 !== 13) continue;
    const y = L.y - L.h + 6 + 0.3 * a * a;
    if (y < L1) out.push([c.x - c.dir * (L.w / 2 + 3), y]);
  }
  return out;
}
// Where item k of a line is at step t: its left edge (it wraps from one end to the other, hidden in the wall).
export function lineItems(L, t) {
  if (L.crane) return [craneAt(L, t).x - L.w / 2];
  if (L.bounce) {
    const run = L.x1 - L.x0 - L.w;
    const go = run / Math.abs(L.speed);
    const per = 2 * (go + L.wait);
    const u = ((t % per) + per) % per;
    const k = u < L.wait ? 0 : u < L.wait + go ? (u - L.wait) / go : u < 2 * L.wait + go ? 1 : 1 - (u - 2 * L.wait - go) / go;
    return [L.speed < 0 ? L.x1 - L.w - run * k : L.x0 + run * k];
  }
  const len = L.x1 - L.x0 + L.w;
  const n = Math.ceil(len / L.gap);
  const out = [];
  for (let k = 0; k < n; k++) {
    const u = ((((t * L.speed + k * L.gap) % len) + len) % len);
    out.push(L.x0 - L.w + u);
  }
  return out;
}

export const BEAMS = [
  // The beam hall over the turret bench, walked right: two that never go out, three blinking in a wave.
  { x: 2900, y: L3 },
  { x: 3030, y: L3, on: 40, off: 40, at: 0 },
  { x: 3160, y: L3, on: 40, off: 40, at: 16 },
  { x: 3290, y: L3, on: 40, off: 40, at: 32 },
  { x: 3450, y: L3 },
];
// The laser run (Dec 5, Adrian: the balcony's first room, his watch room, cleared for "a lot of lasers that move horizontally": you
// walk in the gap between two and keep their pace, too slow or too fast and one cuts you, "the hardest one"). They come out of his
// housing at `x0` and go into the one at `x1`, `gap` apart, `h` tall, all at one pace. A dash or a vanish doesn't get you through.
// Mine: the run, the gap, and the pace swelling and stalling (no rhythm to read).
// Adrian, Dec 5: lose to them `tries` times and the gaps get a little bigger; lose `tries` more and bigger again. `gaps`: each step's
// gap (the window you stand in is the gap less 28). Sizes mine.
export const LASERS = { x0: 4840, x1: 5560, y: L3, h: 200, gaps: [72, 84, 100], tries: 7 };
// The gap after `lost` losses to the lasers.
export const laserGap = (lost) => LASERS.gaps[Math.min(LASERS.gaps.length - 1, Math.floor(lost / LASERS.tries))];
// How far the lasers have gone by step t: 2 a step on average, plus two waves (1.3 and 0.6 a step), so never backwards.
const laserRun = (t) => 2 * t + (1.3 / 0.045) * (1 - Math.cos(0.045 * t)) + (0.6 / 0.11) * (Math.cos(1) - Math.cos(0.11 * t + 1));
// Every laser's x at step t, left to right, `gap` apart.
export function lasersAt(t, gap = LASERS.gaps[0]) {
  const { x0, x1 } = LASERS;
  const out = [];
  for (let x = x0 + (((laserRun(t) % gap) + gap) % gap); x < x1; x += gap) out.push(x);
  return out;
}

// Saws that come up out of the bench. On the shop's clock.
export const SAWS = [
  { x: 5780, y: L1, every: 84, warn: 18, on: 28, at: 0 },
  { x: 6340, y: L1, every: 84, warn: 18, on: 28, at: 42 },
];
// His control room's relay cabinets (Dec 5; were sandbags against his turret, gone with it, Adrian: "remove the laser thingy"): you
// stand on them, and his control room's camera (the last in WATCH) can't see through them. `CAB`: each one's size, centred on its x.
export const BAGS = [2930, 3140, 3360];
export const CAB = { w: 32, h: 78 };
// Leaves and quench steam: nothing sees you inside. Steam only while it blows.
export const HIDES = [
  { x: 3700, w: 80, y: LAWN, kind: 'leaves' },
  { x: 4320, w: 80, y: LAWN, kind: 'leaves' },
  { x: 5450, w: 120, y: L1, kind: 'steam', every: 140, on: 80 },
];
// Falls that aren't off the bottom of the world.
export const PITS = [
  { x: POND[0], w: POND[1] - POND[0], y: 446, h: 60, kind: 'water' },
  { x: 5900, w: 300, y: 446, h: 50, kind: 'gears' },
];
// J at one: `brake` stops the shop. (The watch room's `master`, which put every camera out, went with the room, Dec 5.)
export const LEVERS = [
  { x: 5690, y: L1, kind: 'brake', for: 150 },
];
// The lockdown: walk past `from` and his shutters drop one after another, `at` steps later. `DROP` steps to close.
export const LOCKDOWN = { from: 5750, y: L3, shutters: [{ x: 5930, at: 26 }, { x: 6080, at: 52 }, { x: 6230, at: 78 }] };
export const SHUT_STEPS = 30;

export const VAULTS = [
  // His back door, and his last lock. `rows`: how high the shut door's walls run (to the floor above; the last one has none).
  { x: 2020, y: L1, kind: 'rings', rows: 3 },
  { x: 6420, y: L3, kind: 'gears' },
];

// `l`: reached walking left.
export const CHECKS = [
  { x: 2090, y: L1 },
  // By the water, off the doorstep (Adrian, Dec 2; was 3640).
  { x: 3985, y: LAWN },
  // Right of the quench steam (Adrian, Nov 30).
  { x: 5585, y: L1 },
  { x: 6550, y: L2, l: true },
  { x: 3555, y: L2, l: true },
  // At the beam hall's door, and where you land on the balcony (Nov 30), left of the laser run.
  { x: 2800, y: L3 },
  { x: 4760, y: L3 },
];
// In his lift's car (Dec 6; was his door at 6520): J there takes you up.
export const GOAL = { x: TOP_LIFT.x + TOP_LIFT.w / 2, y: L3 };
