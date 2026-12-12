// Area 7, Rootwater (Adrian, Nov 23: the road from Ken's Rise to Emman's hollow, rebuilt in 2.5D; a flooded rainforest, then dry jungle,
// then stony podzol taiga; really green and leafy; Emman's traps everywhere (held 2 s, no restart); the lodge kept; the swinging logs
// rebuilt with real anchors and physics; animals you shoot off; smaller than Larchfall). The plan he built from:
// https://claude.ai/artifact/JdZBXbXbngKKai4K1aYUcE (his open picks taken as my recommendations: "Look Downriver", the name, turn and
// shoot while held, wading). The layout as plain data: campaign.js builds the road from it, rootrun.js runs what moves, rootwater.js
// paints it. Every number here is mine, unseen by him.
//
// Nov 23, later (Adrian, his first look): the gap off Ken's battlefield much wider (now Rise-stone stepping stones, `STONES`), every
// floor higher so the water and the pads show (`RAISE`; what sits on the water stays), the Green much longer with Emman's camp in it
// (`CAMP`, Area 9's props), no trap on a flag. The numbers below are still the first layout's; `RX` and `RY` move them to where they are
// now. Anything new is written where it is.
import { MAPS, KEN_RISE } from './sim.js';

// The fall line is the game's (492): the river past Ken's Rise and the whole Mire are at it. Going under it is a fall (`sunk`).
export const WATER = 492;
const WALL_H = 76;
const WALL_W = 30;

// The pit in Emman's camp (Nov 23, third look, Adrian): his men stand at its near lip; shot, they go in. A running jump across.
// Dec 1 (Adrian: no more zigzag, one way down left to right): the way down off the Rise is DESCENT longer, so everything past it moves
// right by that much. `TX` moves a number written in Nov 30's x (anything past the way down) to today's.
// Dec 6, later (Adrian: the shoulder off the Rise far wider and gentler): everything past it moved right by `WIDE` too.
export const WIDE = 940;
export const DESCENT = 1770 + WIDE;
const TX = (x) => x + DESCENT;
export const HOLE = [5130, 5300].map(TX);
// The first layout's x and y to today's: the gap off the Rise is GAP wider, the camp is CAMP_W of Green put in at CAMP_AT, every floor
// over the water is RAISE higher (a y within 8 of the water or under it, the pads, the wade, the causeway, stays).
const GAP = 600;
const CAMP_AT = 3950;
const CAMP_W = 1600;
const RAISE = 40;
export const RX = (x) => x + (x >= 920 ? GAP + DESCENT : 0) + (x >= CAMP_AT ? CAMP_W : 0);
export const RY = (y) => (y >= WATER - 8 ? y : y - RAISE);
export const RW_END = RX(6680);
// Dec 7 (Adrian: Area 7's floors read thin beside the Kill Pit's big ones): Rootwater's own depth, half again the shared DZ 16.
export const RW_DZ = 24;
// Where each stretch is, for the art and the rules.
export const MIRE_END = RX(3760);
export const GREEN_END = RX(5040);
export const MIRE_Y = RY(445);
export const GREEN_Y = RY(420);
export const CAMP = [RX(CAMP_AT) - CAMP_W, RX(CAMP_AT)];

// The way down (Adrian, Nov 30: the Rise is on a mountaintop and Rootwater is the valley; plan
// https://claude.ai/artifact/2JXXjTK8of78aK8xeejKER). Ken's Rise, its river, its sunrise and everything of it is lifted by RISE_LIFT over
// Rootwater (x unchanged, so every fade keyed to x still holds); the first road frame is still the fight's, lifted.
// Dec 1 (Adrian: no more zigzag; pure left to right going down, some slopes, the same things on it; the bear gone; the cabin as big as the
// Mire's lodge): five stretches one after another, each lower than the last, each its own length, fall and slope (CLIFF1-5 keep their
// names). The last runs flush onto the Mire's first bank. Every number mine, unseen.
export const RISE_LIFT = 607;
// The Rise's river, lifted, and where it ends: it spills off its lip at RISE_LIP onto cliff 1. Under it, inside RISE_LIP, is a fall
// (rootrun.js `sunk`), down to its near rim (cliffs.js draws the rim and the mountain's face under it).
export const RISE_WATER = WATER - RISE_LIFT;
export const RISE_LIP = 990;
export const RISE_RIM = RISE_WATER + 60;
// 1, "The Plunge Pool" (his: a waterfall with a pond, then a slope going down): the Rise's river falls into a pond at its back (scenery:
// the water kills, you stay on its bank), it runs on, sloping down to its end.
// Dec 5 (Adrian: the hill over it wider, more slanted than steep): 140 longer (was 1560), so the wider hill's foot still lands you on it;
// cliff 2 starts that much later and is shorter.
export const CLIFF1 = { x0: RISE_LIP, x1: 1700 + WIDE, y: RISE_WATER + 135, ramp: 55 };
// Each starts OV under the end of the one above, so the upper's end shows its own rock face and shoulder (flush, two blocks met on a
// straight cut); a riser there keeps you from walking in under it (`FACES`).
const OV = 36;
// 2, "The Cabin": a step of 60 down onto a flat: the spyglass, the hot spring, the flag. Dec 1, later (Adrian): the cabin removed.
export const CLIFF2 = { x0: CLIFF1.x1 - OV, x1: 2120 + WIDE, y: CLIFF1.y + CLIFF1.ramp + 60 };
// 3, "The Rockfall": the biggest drop (100), into the cloud: the brook under the bridge, the split crossed on a snapped spruce, one of
// Emman's men out of the fog. Dec 1, later (Adrian): the cave removed.
// Dec 1, later (Adrian: a way to knock off the two trappers, a hole on their right): cliff 3 ends short of cliff 4 and cliff 5 starts past
// cliff 4's end, each by a gap (`DROP_GAP`) a shoved man falls through and a running jump crosses. Width mine, unseen.
const DROP_GAP = 95;
// Dec 6, later (Adrian: a trapper at cliff 2's end, shot off into a croc on cliff 3 below; the bridge gone, a croc habitat there): cliff 3
// starts with a croc pool under cliff 2's end (`POOL`), its floor past it. The brook runs off the mountain into the pool's back and the
// pool spills over cliff 3's front. A double jump clears it.
export const CLIFF3 = { x0: CLIFF2.x1 - OV, x1: 2730 + WIDE, y: CLIFF2.y + 100, gap: [2580 + WIDE, 2620 + WIDE], brook: 2236 + WIDE };
// Dec 8 (Adrian: one croc, his habitat the whole platform, roaming it): the pool is gone, the floor runs under cliff 2's end; POOL is kept
// only as where his wallow and nest lie at cliff 3's left.
export const POOL = { x0: CLIFF3.x0, x1: 2340 + WIDE, y: CLIFF3.y + 8 };
// 4, "The Roots": short, a step of 55, then sloping down: kapok roots, the liana, Emman's first trap, his man in a hide.
export const CLIFF4 = { x0: CLIFF3.x1 + DROP_GAP, x1: 3070 + WIDE, y: CLIFF3.y + 55, ramp: 40 };
// 5, "The Last Pond": a small step, then a pond across the way (the croc), its far bank, then the Mire's.
// Dec 6 (Adrian: the slope "looks weird", straighten it; a crocodile at the pond, you can't get near or he eats you): flat now, ending
// over the pond on its own rock face; the pond's two stones gone, so it's a jump down onto the far bank (`low`, where the slope used to end,
// flush with the Mire's first bank). Dec 8, later: the pond gone, a jump down off cliff 5's face onto the bank (`low`).
const C5_Y = CLIFF4.y + CLIFF4.ramp + 13;
export const CLIFF5 = { x0: CLIFF4.x1 + DROP_GAP, x1: 3420 + WIDE, y: C5_Y, low: C5_Y + 62 };
// Dec 8, later (Adrian: "duplicate the croc we have on the 1st one and just make it smaller", and he roams this whole platform): the bank
// past the pond and the Mire's first bank, one floor, are the second roaming croc's (rootrun.js `roamer`), at s the first's size (mine).
// Later (Adrian: "I don't want that water thingy", the bank all the way to cliff 5's face, the croc roaming from there to just before
// the trap): the pond and its far rock gone; the Mire's first bank starts tucked under cliff 5's end. His ground ends 10 short of the trap.
export const CROC5 = { x0: CLIFF5.x1 + 20, x1: RX(1470) - 10, y: CLIFF5.low, s: 0.77 };
// A floor's play line at x, for the cliffs (ramps are straight).
export const cliffAt = (c, x) => c.y + (c.ramp ?? 0) * Math.max(0, Math.min(1, (x - c.x0) / (c.x1 - c.x0)));
// The snapped spruce across cliff 3's split: a floor of its own (campaign.js adds it; cliffs.js draws it).
// Dec 8: gone with the split (cliff 3 is one floor).
export const CLIFF_PLANKS = [];
// Dec 1, later (Adrian: the lip rock under the Rise isn't in Ken's fight, remove it; from the Rise's highest right ledge I must see the
// next step at the same height, jump to it, and only then go down; his pick: a crag past the fall): a crag standing at the back of cliff
// 1, right of the fall, its top level with the eagle's ledge (a jump of 166 over the fall), its far side two uneven steps down (88, 121),
// then a drop onto the slope. Each step is wider than you drift walking off the one above (75-90). [x0, x1, y]; cliffs.js draws it,
// campaign.js adds it. Steps and drops mine, unseen.
// Dec 5 (Adrian: the three steps "unnatural"; his pick of three, "one shoulder of rock"): one rounded shoulder of the mountain past the
// fall, its top level with the eagle's ledge (the same jump), then walked down. Later (his: the straight slope "looks like a glitch"):
// three ramps meeting flush, gentle at the crest then steeper, so it rounds over like a hill. Later (his: "more slanted horizontally than
// vertically", wider): 514 wide instead of 364, slopes 0.21, 0.56, 0.72; the last ends 110 over cliff 1, a drop onto it.
// Later again (his: "even even even more"): 1454 wide, slopes 0.08, 0.18, 0.27; WIDE 940 (Rootwater stays shorter than Larchfall); its end about 120 over cliff 1.
// Dec 6, later (Adrian: "more horizontal, not that slanted", far wider, so it looks natural): 894 wide instead of 514, slopes 0.1,
// 0.21, 0.43 (half as steep overall), cliff 1 and everything past it WIDE further right; the last ramp ends about 140 over cliff 1.
// [x0, x1, y, ramp]. Numbers mine, unseen.
const CRAG_TOP = 270 - RISE_LIFT;
export const CRAG = [[1066, 1330, 0, 20], [1330, 1900, 20, 100], [1900, 2520, 120, 170]].map(([a, b, d, rp]) => [a, b, CRAG_TOP + d, rp]);
export const CLIFF_END = CLIFF5.x1;

// Ken's Rise, as you left it (its own art, kenrise.js `drawRiseFar`, is drawn at the road's origin), lifted.
export const RISE = MAPS[KEN_RISE].platforms.map((p) => ({ ...p, y: p.y - RISE_LIFT }));
export const RISE_R = 900;

// The ground left to right: [x0, x1, y, kind]. Solid kinds are blocks down into the water or the dark; thin kinds stand on posts.
// boulder: the Spill's wet rocks (the Rise's stone). bank: mud and moss. root: a buttress root's knee. wade: the shallows' floor, under
// the surface (you wade). deck: the stilt lodge's deck. walk / rot: the boardwalk, the rotten stretch breaks. dam: the weir's log dam.
// ground: the jungle floor. stone: the climb's steps. podzol: the Grey Wood.
// Nov 30: the stepping stones off the Rise (Nov 23, later) went with the five cliffs; cliff 1 is the Rise's stone (`boulder`) too.
const STONES = [
  [CLIFF1.x0, CLIFF1.x1, CLIFF1.y, 'boulder', CLIFF1.ramp],
  [CLIFF2.x0, CLIFF2.x1, CLIFF2.y, 'boulder'],
  // Dec 8 (Adrian: the croc's ground "one platform only", the split and its log gone): cliff 3 is one floor, the croc's (rootrun.js `CR3`).
  [CLIFF3.x0, CLIFF3.x1, CLIFF3.y, 'boulder'],
  [CLIFF4.x0, CLIFF4.x1, CLIFF4.y, 'boulder', CLIFF4.ramp],
  [CLIFF5.x0, CLIFF5.x1, CLIFF5.y, 'boulder'],
];
// Nov 23, third look (Adrian: water always kills): the wade is gone; a boardwalk on stilts from a jump past the root to the lodge's deck.
// The Green rebuilt (Adrian: a hole in the camp his men get shot into, the far side a little higher, then slanted ground and rises like
// Larchfall's so it reads as dense jungle, not a flat road): written in today's x and y. A fifth number is a ramp: the floor runs from y
// at its left end to y + that at its right (sim.js `ramp`).
export const GROUND = [
  ...STONES,
  ...[
    [980, 1540, 445, 'bank'],
    [1650, 1730, 445, 'root'],
    [1800, 1970, 445, 'walk'],
    [1970, 2170, 445, 'deck'],
    [2170, 2250, 445, 'walk'],
    [2250, 2310, 445, 'rot'],
    [2310, 2370, 445, 'walk'],
    [2600, 2700, 445, 'root'],
    [3000, 3100, 445, 'dam'],
    [3350, 3420, 445, 'root'],
  ].map(([a, b, y, k]) => [RX(a), RX(b), RY(y), k]),
  [TX(4360), HOLE[0], 380, 'ground'],
  [HOLE[1], TX(5700), 344, 'ground'],
  [TX(5700), TX(5900), 344, 'ground', -60],
  [TX(5900), TX(6150), 284, 'ground'],
  [TX(6150), TX(6370), 284, 'ground', 96],
  [TX(6370), TX(7240), 380, 'ground'],
  // Nov 24 (Adrian: the steps were boring; a slanted path and a big rock you need the double jump for): a slope up to 290, the rock
  // 130 over its top, then the floors a step under the rock. Later (Adrian): every floor from the rock on is that rock's stone (the
  // Spill's `boulder`).
  [TX(7240), TX(7400), 380, 'podzol', -90],
  [TX(7400), TX(7520), 160, 'boulder'],
  [TX(7520), RX(5620), 175, 'boulder'],
  ...[
    [5760, 6080, 215],
    [6080, 6400, 170],
    [6520, 6680, 170],
  ].map(([a, b, y]) => [RX(a), RX(b), RY(y), 'boulder']),
];
// Floors reached only by what this road gives you, not a plain jump: the root past the tripwire's gap (the settled log), the dam (the
// causeway once the weir's drained), the root past the pads, the jungle past the crossing (the logs). campaign-test.mjs skips them.
export const NEEDS = { [RX(2600)]: 'log', [RX(3000)]: 'weir', [RX(3350)]: 'pads', [RX(3760)]: 'logs' };
export const SOLID = new Set(['boulder', 'bank', 'root', 'dam', 'ground', 'stone', 'podzol']);
export const THIN = new Set(['deck', 'walk', 'rot', 'gallery', 'plank', 'bridge', 'stand', 'ring', 'bough']);
// A floor's height at x (a ramp's along it).
export const yOf = (q, x) => q[2] + (q[4] ?? 0) * Math.max(0, Math.min(1, (x - q[0]) / (q[1] - q[0])));
// The top of the ground at x (the highest solid floor there), or the water.
export const groundAt = (x) => GROUND.filter((q) => SOLID.has(q[3]) && x >= q[0] && x <= q[1]).reduce((m, q) => Math.min(m, yOf(q, x)), WATER);

// Up off the ground: the lodge's gallery, Emman's high walk round the kapok (planks and a rope bridge), the swingman's stand.
// Nov 23, third look (Adrian: the bridge went nowhere; the bough and the log walkable; rebuild it): the high walk from the camp's high
// ground: a plank walk, the ring round the kapok, the rope bridge, the ring round the nest tree it now ends on, that tree's great bough
// (you walk along it; the ram hangs under it), the swingman's stand. The camp's stand at the pit's lip.
export const UPPER = [
  [RX(2120), RX(2170), RY(375), 'gallery'],
  [TX(5040), TX(5120), 320, 'stand'],
  [TX(6170), TX(6390), 236, 'plank'],
  [TX(6390), TX(6540), 236, 'ring'],
  [TX(6540), TX(6660), 236, 'bridge'],
  [TX(6660), TX(6770), 236, 'ring'],
  [TX(6770), TX(6990), 268, 'bough'],
  [TX(7130), TX(7200), 290, 'stand'],
];
// The rotten stretch: it cracks under you and drops into the water (a `crumble` floor, back after a while on this road).
export const ROT = GROUND.find((q) => q[3] === 'rot');

// The weir: Emman's men dammed the channel to flood the forest for their fish baskets. The basin between the root and the dam is deep.
// The sluice gate stands on the dam's left end, held by two pins (shoot both). Then the basin drains and the sunken causeway comes up.
export const BASIN = [RX(2700), RX(3000)];
export const CAUSEWAY = { x: RX(2700), w: 300, y: 498 };
export const WEIR = { x: RX(3008), pins: [RY(425), RY(401)], top: RY(362) };
export const DRAINED = 524;

// Giant lily pads over a channel: each sinks a moment after you land and floats back up.
// Nov 30 (Adrian): two more on the basin left of the dam, spaced well apart (the right's three kept).
export const PADS = [[3140, 46], [3212, 46], [3284, 46], [2777, 46], [2877, 46]].map(([x, w]) => ({ x: RX(x), w, y: 486 }));

// The swinging logs. Each hangs on two ropes from a real bough: `ax`, `ay` where the ropes are lashed, `len` the rope, `w` the log.
// trip: held back up in the tree until the wire across the boardwalk lets it go; it swings, loses a little each time and settles as the
// bridge over the gap. ride: the crossing, two logs over a channel too wide to jump, swinging on their own (Ken's net holds one still).
// ram: hauled along the path by the swingman on his stand; once he's off it runs down and hangs still. `tree`: the trunk the bough grows
// from; `amp`: the swing (radians); `phase`.
export const LOGS = [
  { k: 'trip', ax: 2480, ay: 236, len: 204, w: 124, tree: 2650, back: 1.15, wire: 2345 },
  { k: 'ride', ax: 3500, ay: 214, len: 228, w: 112, tree: 3330, amp: 0.42, phase: 0 },
  { k: 'ride', ax: 3700, ay: 214, len: 228, w: 112, tree: 3850, amp: 0.42, phase: 0.7 },
].map((d) => ({ ...d, ax: RX(d.ax), ay: RY(d.ay), tree: RX(d.tree), ...(d.wire && { wire: RX(d.wire) }) })).concat([
  // Nov 23, third look (Adrian: the rope too long and bowed; short and straight, carrying the weight): tied under the nest tree's bough.
  { k: 'ram', ax: TX(6885), ay: 280, len: 64, w: 92, tree: TX(6715), amp: 0.6, phase: 0 },
]);
export const LOG_H = 22;

// Emman's bear traps, half buried: [x, y]. Held 2 s (rootrun.js), then spent until you go back to a flag.
// Nov 23, later (Adrian: no trap on a flag): the two on the flags' roots gone, the one by the landing's flag moved off it (`TRAP_CLEAR`).
// Nov 23, third look (Adrian): the one on the dam and the one on the high walk's plank gone; the Green's moved with its new ground.
export const TRAPS = [
  ...[[1470, 445], [1700, 445], [2200, 445], [3930, 420], [5380, 215], [5520, 215], [5960, 215], [6200, 170]].map(([x, y]) => [RX(x), RY(y)]),
  // Nov 30: Emman's first, on cliff 4's slope (4d), so you learn his rag before the Mire.
  [2990 + WIDE, cliffAt(CLIFF4, 2990 + WIDE)],
];
// No trap or snare nearer a flag than this.
export const TRAP_CLEAR = 120;
// Green rags tied on trees, one knot per trap ahead: [x, y (the floor), knots].
export const RAGS = [[1430, 445, 1], [3800, 420, 1], [5330, 215, 2], [5900, 215, 1]].map(([x, y, n]) => [RX(x), RY(y), n]).concat([[2940 + WIDE, cliffAt(CLIFF4, 2940 + WIDE), 1]]);
// Snare saplings: a sapling bent over the path holding a noose. Under one, it whips you up by the ankle (held like a trap).
export const SNARES = [[5440, 215], [6000, 215], [6300, 170]].map(([x, y]) => [RX(x), RY(y)]);

// The forest's own animals (rootrun.js). Shots shove them; off an edge or into deep water, they're gone.
// Nov 23, third look (Adrian: water kills, so the Mire's caiman is only to watch): it swims the channel by the lodge (`CAIMAN`, drawn).
export const BEASTS = [
  { k: 'caiman', x: RX(2860), y: CAUSEWAY.y, f: -1, drained: true },
  // Dec 8, later (Adrian): the Green's jaguar and boar gone, crocs there instead (`GREEN_CROCS`).
  // Dec 6 (Adrian: the two bears too alike; one smaller, a little more texture): the second is a moon bear, 0.8 the size (fx.js `MOON_C`).
  ...[{ k: 'bear', x: 5560, y: 215, f: -1 }, { k: 'bear', x: 6330, y: 170, f: -1, look: 'moon', s: 0.8 }].map((b) => ({ ...b, x: RX(b.x), y: RY(b.y) })),
];
export const CAIMAN = { x0: RX(1735), x1: RX(1795) + 140 };
// The drive: a horn, then a herd of peccaries pours along the low way from `from`, back up the camp's slopes and into the pit, once,
// when you're down there.
// Dec 8, later (Adrian: "those capybara kinda thingy", remove them): no drive, no herd (rootrun.js skips it while null).
export const DRIVE = null;
// Dec 8, later (Adrian: the jaguar, the boar and the herd out, "add 5 croc, lots of em", the traps below gone, "make it all croc", same
// rules as the two earlier): the Green's low floor under the nest tree is five roaming crocs' (rootrun.js `roamer`), each its own size,
// spread along it, kept from walking through each other. Sizes and spacing mine. The high way (plank, rings, bridge, bough) stays clear.
export const GREEN_CROC = { x0: TX(6370), x1: TX(7240), y: GREEN_Y };
export const GREEN_CROCS = [[6460, 0.85], [6630, 0.65], [6800, 0.9], [6970, 0.7], [7150, 0.8]].map(([x, s]) => ({ at: TX(x), s }));
// The hornets' nest (Nov 23, third look, Adrian: only to look at, high up, on a real tree): hung from the nest tree's high limb.
export const NEST_TREE = { x: TX(6715), y: GREEN_Y };
export const NEST = { x: TX(6770), y: 118 };

// Emman's men: on the lodge's gallery, on the high walk, the swingman on his stand. All hold their posts.
// Nov 23, third look (Adrian): three at the camp pit's lip, one on the floor and two on a stand, to be shot in; the high walk's man gone
// (five is the most a trapper road colours).
export const MEN = [
  { x: RX(2150), y: RY(375) },
  { x: TX(5050), y: 320 },
  { x: TX(5105), y: 320 },
  { x: TX(5118), y: 380 },
  { x: TX(7165), y: 290, swing: 3 },
  // Nov 30, the cliffs: out of the fog on cliff 3 (3b). Dec 1, later: a step from the gap on his right (`DROP_GAP`), so a shot knocks him in.
  // Dec 6 (Adrian): cliff 4's man in his hide removed.
  // Dec 8, later (Adrian): he holds his fire while the man at cliff 2's end (id 7, the next line's) is alive (campaign.js `after`).
  { x: CLIFF3.x1 - 45, y: CLIFF3.y, after: 7 },
  // Dec 6, later (Adrian): one at cliff 2's end; shot off, he drops into the croc pool and the croc takes him. Dec 8: onto cliff 3, the croc's.
  { x: CLIFF2.x1 - 125, y: CLIFF2.y },
];

// The flags. Never level with a man or an animal within 720 (the safe-flag rule). The camp's own flag (Nov 23, later) by its fire.
// Nov 23, third look (Adrian: the camp's flag past the pit): on the camp's high ground, out of the pit men's reach.
// Nov 24 (Adrian): the flags on the roots either side of the dam gone, one on the dam instead; the climb's on the big rock.
// Nov 30: one on the way down (not by the cave: a flag flies Parcademy's banner, and theirs is cut down there). Dec 1: on cliff 2, past the
// spring, where nobody stands level with it.
// Dec 6, later (his pick): cliff 2's flag moved up to the eagle ledge on the Rise (the trapper at cliff 2's end stood beside it).
// Dec 8, later (Adrian): the flag that stood on the croc's bank is up on cliff 5's end, left of his pond.
export const FLAGS = [[790, 270 - RISE_LIFT], [CLIFF5.x1 - 70, CLIFF5.y]].concat([[3040, 445]].map(([x, y]) => [RX(x), RY(y)])).concat([[TX(4385), 380], [TX(6010), 284], [TX(7445), 160]], [[5790, 215]].map(([x, y]) => [RX(x), RY(y)]));
export const START = { x: 480, y: 420 - RISE_LIFT };
export const GOAL = { x: RX(6610), y: RY(170) };
// Dec 12 (Adrian: "were extending rootwater ... so i walk to [Emman] and cutscene triggers, smoothly ... no cuts"; his pick: the way
// down played): past the ferns the road carries on along the Kill Pit's left lip and down Emman's feeding scaffold, and his film takes over
// from that frame. The pit keeps its own numbers (killpit.js): a road x is the pit's + PIT_DX, a road y the pit's + PIT_DY (its lip, 120,
// is Rootwater's last ground, 130). Its picture is faded in over PIT_FADE up to PIT_SEAM, over Rootwater's last rock, so the two grounds dissolve into each other. Every number mine.
export const PIT_DX = RW_END + 2370;
export const PIT_DY = 10;
// The pit's picture sees Rootwater's back from PIT_LIFT higher (killpit.js); the road eases into that on the lip (rootwater.js `pitK`).
export const PIT_LIFT = 250;
export const PIT_SEAM = RW_END + 10;
export const PIT_FADE = 160;
// The scaffold down the bluff's face, in the pit's numbers (killpit.js LEFT is -1730, DXL -1640): two of his cribs, a pole stage on
// each, stepping down left, right, back left under the first, right again. The cribs first (the stages stand on them).
export const PIT_STEPS = [
  { x: -1722, y: 318, w: 102, kind: 'bank' },
  { x: -1576, y: 390, w: 116, kind: 'bank' },
  { x: -1722, y: 186, w: 102, kind: 'stage', foot: 318, lamp: true },
  { x: -1576, y: 252, w: 116, kind: 'stage', foot: 390 },
];
// The lip's walk from Rootwater's last ground to the bluff's edge; a flag on it. Dec 12, later (Adrian: lag at the road's end; his pick: the
// road ends on the lip): the goal near the bluff's edge, a wall at it; the scaffold is the film's (perch.js), no longer walked. The camera
// stops a little past the edge.
export const PIT_LIP = { x0: RW_END, x1: -1730 + PIT_DX, y: 120 + PIT_DY };
export const PIT_FLAG = [PIT_LIP.x1 - 250, PIT_LIP.y];
export const PIT_GOAL = { x: PIT_LIP.x1 - 70, y: PIT_LIP.y, r: 20 };
export const PIT_END = PIT_LIP.x1 + 260;
// The stilt lodge (the old road's lodge, kept): its door, its room (den.js), its chest. The cages you can open (shoot the latch).
export const LODGE = { x: RX(1985), w: 132, door: RX(2030) };
// Dec 8, later (Adrian: the ocelots out of the Green): the ocelot's cage at the nest tree's foot gone.
export const CAGES = [{ x: 2100, y: 445, k: 'macaw' }, { x: 3070, y: 445, k: 'otter' }].map((c) => ({ ...c, x: RX(c.x), y: RY(c.y) }));
// The empty bear cage on its cart, door bent outward.
export const BEAR_CAGE = { x: RX(5900), y: RY(215) };
// Nov 23, fifth look: on the flat, clear of the slope (its roots sat on it).
export const KAPOK = { x: TX(6465), y: GREEN_Y };

// Emman's camp in the Green (Nov 23, later, Adrian: longer, livelier, Area 9's things in it, campfires; not its gates): Area 9's props
// (art.js PROPS), standing at the back of the jungle floor. Mine, unseen: what and where.
// Nov 23, third look (Adrian: the fire and the flag past the pit): the near side, the high ground past the pit, the top of the rise.
export const CAMP_PROPS = [
  ['timber', TX(4620), 380], ['stump', TX(4720), 380], ['hides', TX(4830), 380], ['tent', TX(4950), 380],
  ['fire', TX(5395), 344], ['stump', TX(5470), 344], ['tent', TX(5575), 344], ['rack', TX(5665), 344],
  ['fire', TX(5950), 284], ['cagestack', TX(6060), 284], ['fishrack', TX(6125), 284],
].map(([k, x, y]) => ({ k, x, y }));

// Solid faces: where a block rises from the floor beside it, a column of walls so nobody walks into the rock. [x (left edge), bottom].
export const FACES = (() => {
  const out = [];
  const col = (x, top, bottom) => {
    for (let y = top; y < bottom; y += WALL_H) out.push({ x, y: y + WALL_H });
  };
  for (const q of GROUND) {
    const [x0, x1, y, k] = q;
    if (!SOLID.has(k)) continue;
    const left = GROUND.find((o) => o[1] === x0);
    // Dec 1: or a lower block starting under this one's end (the way down's cliffs overlap).
    const right = GROUND.find((o) => o[0] === x1) ?? GROUND.find((o) => SOLID.has(o[3]) && o[0] > x0 && o[0] < x1 && o[1] > x1 && o[2] > yOf(q, x1));
    if (left && yOf(left, x0) > y) col(x0, y, yOf(left, x0) + 4);
    if (right && right[2] > yOf(q, x1)) col(x1 - WALL_W, yOf(q, x1), right[2] + 4);
  }
  return out;
})();
