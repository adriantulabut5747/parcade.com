// Area 11, The Sunken Steps, rebuilt (Nov 27, Adrian: "build everything for now, the mockup version, textures later"). Plan:
// https://claude.ai/artifact/8SubNCNrhmdqpGgoiyeigF. Half Mosscave with a few ruins of the drowned town, half Rods' drains, little ones
// and boulders only, wall climbs (Bourbon's wall on L) on both halves, up to the hidden cave and inside it. Rules in sunkrun.js, art in
// sunkart.js, the roads in campaign.js (SUNK_ROAD, its `then` HIDDEN_ROAD). Adrian's: the halves, the length, the climbs, the hidden
// cave above the hatchery (pick A), the smith, the cave-in at the end. Every number and beat mine, unseen.
//
// FLOORS: [x0, x1, y, kind, ramp]. A ramp runs from y at its left end to y + ramp at its right (negative: uphill).
// Kinds (sunkart.js draws each): cave, ledge, col (a fallen column), ruin, arch (a pocket in the wall), shelf, hole, deck, stone (sinks a
// moment after you land: campaign.js `crumble`), seam (moss to brick), walk (the drains' brick, white top), culvert, rock, way.

// The water's surface: little ones wade on it, and anything under it has fallen in.
export const WATER_Y = 466;
// Where the cave gives way to the drains: the moss thins from SEAM[0], brick from SEAM[1] (sunkart.js blends between).
export const SEAM = [7600, 8500];
export const HEADWALL = 8040;

// Nov 27 (Adrian): Area 11 starts on Bourbon's battlefield, his slabs where he left them, and the way on is through the gate. The hall
// (Area 10's own numbers, 0-960) sits here on the road; its gate's dark ends at HALL_SEAM, where this road's own art takes over.
export const HALL_AT = -1520;
export const HALL_SEAM = HALL_AT + 960;

export const FLOORS = [
  // 0. Through the gate: the tunnel climbs from the hall's floor to the cave's (mine, unseen).
  [HALL_SEAM, 0, 420, 'cave', -150],
  // 1. Out of the gate: down a long curve into the cave.
  [0, 320, 270, 'cave'],
  [320, 720, 270, 'cave', 75],
  [720, 980, 345, 'cave'],
  // 2. The fallen colonnade: two columns lying across the gap, run up one and down the other.
  [1040, 1240, 345, 'col', -75],
  [1240, 1420, 270, 'col', 75],
  [1480, 2080, 345, 'ruin'],
  // 3. The first wall climb: 200 up, out of any jump's reach.
  [2080, 2400, 145, 'cave'],
  [2460, 2580, 270, 'ledge'],
  [2640, 2900, 420, 'cave'],
  // 4. The boulder run: uphill into rolling stones, two arches in the wall to hop into.
  [2900, 3300, 420, 'cave', -110],
  [3300, 3700, 310, 'cave', -110],
  // Nov 29 (Adrian: the stone met the cave on a line): the run's top is the cave's own rock, the slope carried on.
  [3700, 3880, 200, 'cave'],
  [3020, 3090, 320, 'arch'],
  [3410, 3480, 215, 'arch'],
  // 5. The hatchery: little ones pour out; the water after it is crossed on their backs. High on its right, the hidden cave: a root
  // shelf (a wall climb) and the hole's lip above it. Too far from the boulder run's top to jump to, dash and all.
  // Nov 27 (Adrian): the water wider, past any jump with a dash, and little ones on it walking it edge to edge (two; four since Nov 29). 490 since the
  // longer dash (Nov 27: a run-up, both jumps and the dash now carry about 446).
  [4020, 4540, 420, 'cave'],
  [4400, 4510, 220, 'shelf'],
  [4290, 4390, 140, 'hole'],
  [5030, 5160, 420, 'cave'],
  // 6. The statue's head: steps up to its plinth, then a curve down that steepens, and the gap it ends up in.
  [5220, 5340, 345, 'ruin'],
  [5400, 5520, 270, 'ruin'],
  [5580, 5760, 195, 'ruin'],
  [5760, 5980, 195, 'ruin', 50],
  [5980, 6200, 245, 'ruin', 75],
  [6200, 6420, 320, 'ruin', 100],
  [6560, 6760, 420, 'cave'],
  // 7. Sinking stones across the pool.
  [6820, 6890, 400, 'stone'],
  [6960, 7030, 385, 'stone'],
  [7100, 7170, 405, 'stone'],
  [7240, 7310, 380, 'stone'],
  [7380, 7450, 400, 'stone'],
  // 8. Moss to brick: paving under the moss, the headwall, the first walkways still mossy on top.
  [7510, 7900, 420, 'ruin'],
  [7900, 8160, 420, 'seam'],
  // Nov 27 (Adrian): the flag's walkway raised, so its end is a wall over the channel with the outfall the water bursts out of.
  // Nov 29 (Adrian): the walkway before it raised to it and joined, one walkway; the outfall pipe in its right end, pointing right.
  [8220, 8700, 340, 'walk'],
  // 9. The surge channel: the low walkway takes waves in pairs; the dry one above is a wall climb, set right so nothing off the raised
  // walkway reaches it (Adrian, Nov 27).
  [8700, 9000, 420, 'walk'],
  [9070, 9330, 420, 'walk'],
  [9400, 9600, 420, 'walk'],
  [9100, 9640, 220, 'deck'],
  [9660, 9800, 345, 'walk'],
  // 10. The old smith's walkway.
  [9860, 10600, 345, 'walk'],
  // 11. The flue (Nov 27, Adrian: rising water, his wall for the upper climb, not the bottom): drop into its sump, two plain jumps up
  // the ledges, then a 200 face only his wall gets you up, out under the broken street grate. The water rises behind you (FLUE).
  [10660, 10900, 420, 'culvert'],
  [10960, 11140, 345, 'culvert'],
  [10760, 10940, 270, 'culvert'],
  [11000, 11660, 70, 'walk'],
  // 12. The tall shaft: down to its foot, plain steps up (Nov 27, Adrian: the wall's climb went up into the flue), the last lamp at
  // the top, then down again. Nov 29 (Adrian: the flue's water runs on to the end, risen to just under the smith's level everywhere):
  // its foot raised to 345 so it stays dry, and its first step with it.
  [11720, 12040, 345, 'walk'],
  [12040, 12160, 270, 'walk'],
  [12220, 12340, 195, 'walk'],
  [12400, 12520, 270, 'walk'],
  [12580, 12700, 345, 'walk'],
  [12760, 12860, 345, 'rock'],
  // 13. Rods' rock: the way down caves in under you (campaign.js `drop`, the same film into his grotto).
  [12900, 13760, 345, 'way'],
  // Past it, never reached: only there so the way on looks real.
  [13840, 13960, 270, 'rock'],
  [14030, 14300, 345, 'rock'],
];

// Wall climbs, each [x0 of the floor you stand on to raise it, the floor it gets you to]: what campaign-test.mjs checks no plain jump does.
export const CLIMBS = [
  [1480, 2080],
  [4020, 4400],
  [9070, 9100],
  [10760, 11000],
];

// Floors reached over the little ones on the water, not by a jump (for campaign-test.mjs).
export const NEEDS = [5030];

export const START = { x: 150, y: 270 };
// Flags: each on a flat floor's top.
export const FLAGS = [
  [1520, 345],
  [2680, 420],
  [3740, 200],
  [4060, 420],
  [5070, 420],
  [5600, 195],
  [6600, 420],
  [7560, 420],
  [8520, 340],
  [9880, 345],
  // Dec 6 (Adrian: too many flags here): the flue top's and the step's after this one removed.
  [11760, 345],
  [12780, 345],
];

// The little ones. wade: [x0, x1] they walk on the water between, at WATER_Y; sp: their pace (campaign.js BABY_SPEED otherwise). Land
// ones turn at their floor's ends.
export const BABIES = [
  { x: 1700, y: 345 },
  { x: 1900, y: 345, f: 1 },
  { x: 2200, y: 145 },
  { x: 2320, y: 145, f: 1 },
  { x: 4150, y: 420 },
  { x: 4250, y: 420, f: 1 },
  { x: 4350, y: 420 },
  { x: 4450, y: 420, f: 1 },
  // Nov 27 (Adrian): each walks the whole water from bank to bank. Two at first, starting from opposite ends.
  { x: 4600, y: WATER_Y, f: 1, wade: [4560, 5010], sp: 2.2 },
  { x: 4970, y: WATER_Y, f: -1, wade: [4560, 5010], sp: 2.2 },
  // Nov 29 (Adrian): four, the two more starting between them.
  { x: 4710, y: WATER_Y, f: -1, wade: [4560, 5010], sp: 2.2 },
  { x: 4850, y: WATER_Y, f: 1, wade: [4560, 5010], sp: 2.2 },
  { x: 7700, y: 420 },
  // Nov 29 (Adrian): the two on the smith's walkway gone. Dec 4 (Adrian): the one by the 11760 flag gone too.
];

// Boulders off the top of each uphill run: from `x` on y, rolling left down the floors, every `every` steps while you're between
// `from` and `to` (never once you're up top, so its flag is quiet). Nov 29 (Adrian: they came late, you were mid-slope before the
// first): the first comes the moment you're past `from` (`lead` 0, timed from then), out of a breach in the old town's wall at the top
// (`SOURCE`), and they pick up speed down the slope (sunkrun.js ROCK_PULL), so one is already coming as you reach its foot.
export const ROLLS = [
  { x: 3812, y: 200, every: 60, lead: 0, from: 2700, to: 3650, speed: 5.4 },
];
export const SOURCE = { x: 3812, y: 200 };

// The statue's head: on its plinth at `x`, it tips once you're past `go`, rolls the curve after you and drops into the gap, where it
// stays as a bridge (`bridge`: the floor it becomes).
// Nov 29 (Adrian: sitting there it was obvious it would fall; it should come from above): it's the head of a statue standing at the
// back of the plinth's floor, resting on its shoulders, its bottom at `perch`. Past `go` the neck cracks for `crack` steps, it drops
// onto the floor and rolls; his wall stops it while the wall stands (sunkrun.js).
export const HEAD = { x: 5650, y: 195, perch: 58, crack: 16, r: 34, go: 5790, speed: 5.4, gap: [6420, 6560], bridge: [6436, 6544, 420] };

// The surge: the outfall in the raised walkway's end (at `x0`) spits for `warn` steps, then `count` waves, `gap` steps apart, run along
// the low walkways to `x1`; every `every` steps. Nov 27 (Adrian: harder, faster, more waves): pairs every 3.2 s, quicker, taller, harder.
// Nov 29 (Adrian: push harder, every wave pushes, slam me into the wall on the right and kill me): knock 28 with `lift`, each wave
// hits on its own, and thrown into the far walkway's face (`wall`, under its top `wallTop`) within `slamFor` steps of a wave is death.
export const SURGE = { x0: 8700, x1: 9620, y: 420, every: 96, warn: 22, count: 2, gap: 20, speed: 15, h: 40, knock: 28, lift: 8, wall: 9660, wallTop: 345, slamFor: 60 };

// The flue's water: once you drop past `x0` it waits `warn` steps, then rises `rate` a step from WATER_Y to `top`. Under it, between
// x0 and x1, is a fall; a fall drains it. From the sump to the ledge under the wall takes about 5 s, the water about 6 (mine).
// Nov 29 (Adrian): it rises only to just under the walkways at the smith's level (345), the same height all the way, and runs on from
// the flue to the road's end; you're safe on any floor at 345 or above. It starts once you're past x0.
export const FLUE = { x0: 10640, x1: 14300, warn: 30, rate: 0.9, top: 357 };

// The hidden cave's way in: J on the hole's lip. Coming back out, you stand here.
export const HOLE = { x: 4340, y: 140 };
// The old smith: J at him levels your gear (as Vador's panel).
export const SMITH = { x: 10260, y: 345 };
// A root up the wall from the hatchery's floor to the hole's lip: drawn only (the little ones climbing it went, Adrian, Nov 27).
export const ROOT = [[4268, 420], [4282, 340], [4298, 260], [4316, 190], [4330, 140]];

export const GOAL = { x: 13260, y: 345 };
export const END = 14300;

// ---------- The hidden cave (side quest 1, Adrian Nov 26: a parkour road; first, the little ones walking on water, one step each) ----------
export const HIDDEN_FLOORS = [
  [0, 380, 345, 'cave'],
  [380, 640, 145, 'cave'],
  [700, 900, 270, 'ledge'],
  [960, 1160, 420, 'cave'],
  [2160, 2400, 420, 'cave'],
  [2400, 2700, 220, 'cave'],
  // Nov 27 (Adrian: more after the water, really challenging, Hollow Knight's hard stretches for ideas only; his picks: the beat hall,
  // the falling one, the big ones). Every number mine, unseen; the timings were run against sim.js's own movement.
  // 1. The beat hall: three slabs over the water, a hole in the roof over each dropping a stone on its own beat (HIDDEN_SUNK.drops).
  [2760, 3000, 220, 'cave'],
  [3060, 3240, 220, 'cave'],
  [3300, 3480, 220, 'cave'],
  [3540, 3720, 220, 'cave'],
  // 2. The falling one: down onto loose shale, where his wall won't stand (`nowall`), and a lip 200 up over the water, past any double
  // jump. Little ones drop from a crack over the water (`fall`): land on one in the air and its bounce, then your second jump, get you up.
  [3780, 4000, 220, 'cave'],
  [4060, 4180, 320, 'shale'],
  [4240, 4400, 420, 'shale'],
  [4560, 4800, 220, 'cave'],
  // 3. The big ones: a corridor under a low roof (`roof`) you can't jump high in. Small stones you hop; big ones come in pairs too tall
  // to clear, and only a dash goes through them. A big one flattens you (back to the flag) and walks through his wall.
  [4860, 5600, 220, 'cave'],
  [5600, 5900, 145, 'cave'],
  [5960, 6300, 220, 'cave'],
];
export const HIDDEN_CLIMBS = [
  [0, 380],
  [2160, 2400],
];
// Eleven of them, each pacing its own patch of water, so there's always a way across. A flat one sinks and a new one comes up in its
// place (sunkrun.js `RESPAWN`).
export const HIDDEN_BABIES = Array.from({ length: 11 }, (_, i) => {
  const x = 1210 + i * 90;
  return { x, y: WATER_Y, f: i % 2 ? 1 : -1, wade: [x - 28, x + 28] };
});
export const HIDDEN_NEEDS = [2160, 4560];
export const HIDDEN_START = { x: 120, y: 345 };
export const HIDDEN_FLAGS = [
  [1000, 420],
  [2200, 420],
  [2800, 220],
  [3820, 220],
  [4600, 220],
];
export const HIDDEN_GOAL = { x: 6150, y: 220 };
export const HIDDEN_END = 6500;
// The hidden cave's rules (sunkrun.js), each only while you're between its `from` and `to`:
// drops: the beat hall's holes, [x, beat offset]; each drops a stone from y0 every `every` steps, grit trickling for `warn` steps first.
//   Where it lands it bursts: within `burst` of it you're thrown back (toward the gap behind you).
// fall: a little one drops from the crack at x every `every` steps and drifts down `drift` a step; land on it in the air.
// nowall: spans where a wall of his crumbles the moment it's up (loose shale), so no wall or stack of walls gets you to the lip.
// roof: the corridor's low roof, `gap` over the floor: a jump bumps your head with your feet 52 up, so a small one (28 tall) is a hop
//   and a big one (44) can't be cleared at any timing (run against sim.js: you're over 44 for too few steps); a dash through a pair can.
// rolls: as the road's (ROLLS), plus r, speed, `pair` (how many abreast) and `big` (flattens you, breaks his wall, shrugs off shots);
//   `lead`: the first one comes this long after you're past `from`, then every `every` (7.2 s: your dash, 7 s, is back for the next).
export const HIDDEN_SUNK = {
  hidden: true,
  drops: { holes: [[3150, 0], [3390, 34], [3630, 14]], every: 54, warn: 24, y0: 30, floor: 220, burst: 44, knock: 15, from: 2740, to: 3760 },
  fall: { x: 4480, y0: 40, every: 60, drift: 3, from: 3760, to: 4580 },
  nowall: [[4040, 4560]],
  roof: { x0: 4920, x1: 5540, y: 220, gap: 88 },
  rolls: [
    { x: 5760, y: 145, every: 40, from: 4800, to: 5540, r: 14 },
    { x: 5760, y: 145, every: 216, lead: 50, from: 4800, to: 5540, r: 22, speed: 8, pair: 2, big: true },
  ],
};
