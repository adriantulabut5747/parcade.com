// Area 9 past the Kill Pit (Nov 25): the green shelf, then the Mosscave, as plain data. Rules in mossrun.js, art in mossart.js and
// mosslife.js, wired by campaign.js's PIT_ROAD. Adrian's: Emman's plates and gates in this order (gate 1, a lift, gate 2 with two plates,
// the iron cave gate, a cave gate, the last gate), the lob, the lookout, bobbing stones, the rock you climb, a few little ones, the fox,
// the notes, the man ahead, the monkeys; the last gate looks like one more gate. Every number mine, unseen.
//
// FLOORS: [x0, x1, y, kind, ramp]. A ramp runs from y at its left end to y + ramp at its right.
export const CAVE_X = 6960;
// Out of the Kill Pit (Nov 26, later, Adrian: no columns rising, a real jump, the camera follows you out of the absorb): one step, a
// double jump from the right pillar and a hop up to the right lip. It is Emman's hideout, a log crib tower against the right wall (his
// pick, killpit.js `hideout`); its roof is the step. [x0, x1, y]. Its place mine. (A lone earth column, then a block of the land's rock,
// both looked bad there, Nov 26.)
export const PIT_STEP = [970, 1110, 170];
// The pit's floors past his own, on PIT_ROAD (watcher.js and hush.js, unhooked, still read it).
export const PIT_STAIR = [PIT_STEP];
// The stair's head on the right lip (hush.js looked here).
export const PIT_LIP = { x: 1094, y: 120 };
export const FLOORS = [
  [1050, 1700, 120, 'pod'],
  [1700, 2000, 120, 'pod', 75],
  [2000, 2560, 195, 'pod'],
  [2620, 2720, 270, 'root'],
  [2780, 3560, 345, 'pod'],
  [3620, 3900, 420, 'fern'],
  [3990, 4440, 120, 'pod'],
  [3988, 4200, 420, 'fern'],
  [4440, 4640, 120, 'deck'],
  [4640, 4940, 120, 'pod', 75],
  [5005, 5105, 270, 'wet'],
  [5165, 5236, 270, 'wet'], // Nov 27, Adrian: the gap to the flag's floor was too tiny (18 px), now 44
  [5280, 5640, 270, 'pod'],
  [5330, 5470, 195, 'hide'],
  [5650, 5860, 345, 'gully'],
  [5750, 6180, 195, 'pod'],
  [6180, 6430, 195, 'pod', 75],
  [6430, 6960, 270, 'moss'],
  [6640, 6760, 230, 'lean'],
  [6960, 7060, 270, 'mouth'],
  [7060, 7360, 270, 'mouth', 75],
  [7360, 7900, 345, 'cave'],
  [7430, 7530, 270, 'float'],
  [7960, 8760, 420, 'cave'],
  [8480, 8580, 205, 'ledge'],
  [8640, 8720, 175, 'float'],
  [8780, 8860, 145, 'float'],
  [8920, 9000, 120, 'float'],
  [9060, 9500, 120, 'cave'],
  [10050, 10170, 195, 'cave'],
  [10390, 10900, 270, 'cave'],
  [10960, 11060, 345, 'cave'],
  [11120, 12080, 420, 'cave'],
  [12080, 12620, 420, 'cave'],
];
// The bobbing stones: [x0, x1, y, step in the line].
export const BOBS = [
  [9570, 9670, 150, 0],
  [9730, 9830, 165, 1],
  [9890, 9990, 180, 2],
  [10230, 10330, 210, 3],
];
export const BOB = { amp: 16, period: 144, lag: 27 };
export const bobY = (b, tick) => b[2] + Math.round(BOB.amp * Math.sin(((tick - b[3] * BOB.lag) / BOB.period) * Math.PI * 2));

export const PLATES = [
  { x: 3060, y: 345, w: 90, opens: 'g1' },
  { x: 4095, y: 420, w: 70, opens: 'l1' },
  { x: 5560, y: 270, w: 80, opens: 'g2' },
  { x: 5700, y: 345, w: 70, opens: 'g2' },
  { x: 6700, y: 230, w: 70, opens: 'g3' },
  { x: 10600, y: 270, w: 84, opens: 'g4' },
  // The last plate is his bait (Adrian, Nov 26): wired to nothing, though its chain runs to the gate (`looks`). Your trap on it starts Area 10.
  { x: 11800, y: 420, w: 90, opens: 'bait', looks: 'g5' },
];
export const LAST = PLATES.length - 1;
export const GATES = [
  { id: 'g1', x: 3300, y: 345 },
  { id: 'g2', x: 5900, y: 195 },
  { id: 'g3', x: 6880, y: 270, iron: true },
  { id: 'g4', x: 10780, y: 270, iron: true },
  { id: 'g5', x: 11990, y: 420, iron: true },
];
// Area 10's way out (Adrian, Nov 26, "The Last Plate"), in the hall's own numbers (Area 9's less 11120): the plate's piece rises out of
// the drop at the gate's foot with your trap still on its plate, and the gate stands on it. x..x+w its top at y; it starts where every
// layout's lowest right-hand slab ends (B's at 770), so in every layout you walk or drop onto it. Area 11's road walks on through the gate.
// Mine, unseen: every number.
export const HALL_EXIT = { x: 770, w: 190, y: 420, plate: 822, gate: 870 };
// Area 10's end, the floor coming back (Dec 6, Adrian: "the platforms fill the empty spaces and then kinda stick together", not all
// sinking and then a whole floor at once). His slabs come into the floor's row one at a time, the lowest first, each sliding to its own
// stretch of it, until they meet edge to edge from wall to wall (more slabs than floor: they overlap; fewer: each is stretched to fill).
// The last lands at LAND; the row locks into the paving at UP. Shared by the film (lastplate.js) and the room, which carries you on
// yours (campaign.js). Timings mine.
export const GATHER = { RISE: 800, EACH: 950, LAND: 3300, UP: 3600 };
const FLOOR_W = HALL_EXIT.x + HALL_EXIT.w;
// Slot i of form (a GROVE_FORMS layout) at film time s (ms): x, y of its top, k its stretch, u its move (0 to 1), land when it lands.
export function gatherAt(form, i, s) {
  const p = form[i];
  if (!p) return null;
  const all = form.flatMap((q, j) => (q ? [[q, j]] : []));
  const n = all.length;
  const sum = all.reduce((a, [q]) => a + q.w, 0);
  const k = Math.max(1, FLOOR_W / sum);
  const over = n > 1 ? (sum * k - FLOOR_W) / (n - 1) : 0;
  // Its stretch of the row: left to right as they stand.
  let tx = 0;
  for (const [q, j] of [...all].sort((a, b) => a[0].x - b[0].x)) {
    if (j === i) break;
    tx += q.w * k - over;
  }
  // Its turn: the lowest first, then left to right.
  const turn = [...all].sort((a, b) => b[0].y - a[0].y || a[0].x - b[0].x).findIndex(([, j]) => j === i);
  const t0 = GATHER.RISE + (n > 1 ? (turn * (GATHER.LAND - GATHER.RISE - GATHER.EACH)) / (n - 1) : 0);
  const u = Math.max(0, Math.min(1, (s - t0) / GATHER.EACH));
  const e = u * u * (3 - 2 * u);
  // A slab already level with the row lifts a little to slide over.
  return { x: p.x + (tx - p.x) * e, y: p.y + (HALL_EXIT.y - p.y) * e - 24 * Math.sin(Math.PI * u), k: 1 + (k - 1) * e, u, land: t0 + GATHER.EACH };
}
// shuttle (Adrian, Nov 26: with the trap on its plate and you not on it, there was no way up): while its plate is held it runs up and
// down by itself, `wait` steps at each end, and stays up while someone stands on it.
export const LIFTS = [{ id: 'l1', x: 3905, w: 80, low: 420, high: 120, shuttle: true, wait: 75 }];
export const FLAGS = [
  { x: 2160, y: 195 },
  { x: 4060, y: 120 },
  { x: 5310, y: 270 },
  { x: 6040, y: 195 },
  { x: 7010, y: 270 },
  { x: 8000, y: 420 },
  { x: 10110, y: 195 },
  { x: 11010, y: 345 },
];
// His little ones, on their own floors, never level with a flag within 720.
export const BABIES = [
  { x: 7560, y: 345 },
  { x: 7740, y: 345, f: 1 },
  { x: 10680, y: 270 },
];
// The rock that falls in the Garden and becomes the step up: a block of walls, its top at y - WALL_H.
// fall: 780 px from the hole's rim at the game's own gravity (1.6 a step squared), so it drops like everything else does.
export const SLAB = { x0: 8370, x1: 8450, y: 420, at: 8180, dust: 36, fall: 31 };
// Small stones that drop, dust first: [x, floor].
export const PEBBLES = [[7640, 345], [10500, 270]];
export const PEB = { every: 165, dust: 32, fall: 13, near: 520 };
// The monkey that takes your trap (Adrian, Nov 26, second pass): he waits up on a low branch over the plate's left side; when your trap
// lands he drops (`fall` steps at the game's gravity) and picks it up (`grab`), 0.4 s in all, and stays sat there with it. Until he has it
// a hidden wall stands in gate 1, so the first trap never gets you through. A shot near him and he drops it and goes back up.
// stem: the branch he sits on [x, y]; sit: where he lands and stays.
export const MONKEY = { plate: 0, stem: [3004, 280], sit: 3004, fall: 9, grab: 2, up: 24 };
// The rest of the troop, each in its own tree in the woods behind the way (Adrian, Nov 26: not following the screen, each doing something
// else, big and small, different coats). k: swing (a long liana), feet (upside down off a looped liana), sit (on a branch, eating,
// scratching, looking about), climb (up and down a trunk), walk (along a bough and back). x: on the near woods' plane; up: the hold
// above the ground there; s: size; c: coat (monkeys.js COATS).
export const TROOP = [
  { k: 'sit', x: 1560, up: 150, s: 1, c: 0 },
  { k: 'swing', x: 1890, up: 430, len: 190, s: 0.9, c: 2 },
  { k: 'climb', x: 2170, up: 140, s: 1.05, c: 1 },
  { k: 'feet', x: 2475, up: 205, s: 0.85, c: 0 },
  { k: 'walk', x: 2660, up: 150, w: 150, s: 1.15, c: 3 },
  { k: 'sit', x: 2760, up: 190, s: 0.7, c: 3 },
  { k: 'swing', x: 3470, up: 400, len: 160, s: 1, c: 4 },
  { k: 'sit', x: 3780, up: 170, s: 1.1, c: 1 },
  { k: 'feet', x: 4790, up: 230, s: 1, c: 2 },
  { k: 'climb', x: 5560, up: 130, s: 0.8, c: 4 },
  { k: 'walk', x: 6250, up: 160, w: 120, s: 0.95, c: 0 },
  { k: 'sit', x: 6380, up: 200, s: 0.75, c: 2 },
];
export const FOX = { x: 1330, y: 120, rack: 1390, stop: 6560, plate: 3060 };
export const DECK = [4440, 4640, 120];
// The Garden's tortoise walks the back of its floor between these: [x0, x1, floor].
export const TORTOISE = [8020, 8290, 420];
// Its gold (Adrian, Nov 25): each hit chips one piece off and drops a coin worth 10, ten hits in all, 100 coins; picked coins are saved
// as `tort9-1`..`tort9-10` in `opened`, so the gold stays gone. A coin lands between these: [x0, x1].
export const GOLD = { hits: 10, worth: 10, land: [7975, 8350] };
// Open water: [x0, x1, surface]. Under it is a fall.
export const WATERS = [[4940, 5280, 338], [8760, 9060, 470], [9500, 10390, 330]];
export const END = 12560;
// Standing places for story things (mossart.js draws them).
export const NOTES = [{ x: 2880, y: 345 }, { x: 5400, y: 195 }, { x: 10460, y: 270 }];

export const THIN = new Set(['deck', 'hide', 'float']);
const yOn = (f, x) => f[2] + ((f[4] ?? 0) * (x - f[0])) / (f[1] - f[0]);
export const yOf = yOn;
// The highest solid ground at x (what stands on the earth), or null over a gap.
export function groundAt(x) {
  let best = null;
  for (const f of FLOORS) if (!THIN.has(f[3]) && f[3] !== 'lean' && f[3] !== 'ledge' && x >= f[0] && x <= f[1]) best = best === null ? yOn(f, x) : Math.min(best, yOn(f, x));
  return best;
}
