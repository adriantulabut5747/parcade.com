// Area 5, Larchfall (Nov 20, Adrian: Ken's village, no floating platforms, two layers of cliff, houses at our size, waterfalls, medieval,
// lived in by trapping; layout from the mockup https://claude.ai/artifact/5EQHnSKEiFbSLdHPrQybXZ, his picks: Ken's Peace, three boys,
// the range at the end, gaps only at the range, sunrise about 6:00). The layout as plain data, no imports: campaign.js builds the road's
// floors and walls from it, larchfall.js paints it. Stage 1: the ground, the houses, the water and the light; nobody in it yet.
// Every number here is mine, unseen by him.
export const LF_LAVA = 492;
export const LF_END = 10500;
export const STEP = 25;
const STEP_W = 30;

// The ground, left to right, as [x0, x1, y, kind]: 'step' a stone
// step (STEP high, one wall wide). Anything not covered is open: the mill race, the gorge, the ravine, the range's gaps.
const G = [];
const flat = (x0, x1, y, kind = '') => G.push([x0, x1, y, kind]);
const steps = (x, y0, y1) => {
  const n = Math.round(Math.abs(y1 - y0) / STEP);
  const d = Math.sign(y1 - y0);
  for (let i = 1; i < n; i++) G.push([x + (i - 1) * STEP_W, x + i * STEP_W, y0 + d * STEP * i, 'step']);
  return x + (n - 1) * STEP_W;
};
// Nov 21 (Adrian: too many terraces up and down; flatter, some still raised): one lower village, one bench, one yard, one Rise. Raised
// on purpose: the Long Hall's terrace, Hessa's knoll, the lodge's plinth. Every floor the same (Adrian, Nov 21): turf over a band of
// earth over rock; no stone walls or cobbles. Later the same day (Adrian: the steps were too bumpy, walk them, don't jump them): every
// flight is a ramp you walk (`RAMPS`, [x0, x1, y at x0, y at x1]; sim.js `ramp` floors). Only the Rise's cliff is still climbed (the
// Long Stair).
const R = [];
// kind 'bank': painted only, never stood on (none since Nov 22, when the tavern's terrace went).
const ramp = (x0, x1, y0, y1, kind = '') => R.push([x0, x1, y0, y1, kind]);
// Nov 30 (Adrian: the stairs and the five-man ambush out; a playable road down the mountain instead, his sketch; it teaches the rifle).
// Area 4's last stretch, laid at Larchfall's left end so it is Larchfall's ground, snow, trees and light.
// Dec 6 (Adrian: the old way was boring, unreal, the ice spikes bad, the sizes bad; his pick "Hunting grounds" of three,
// https://claude.ai/artifact/Wr6Ukr58hSpAu4jWB6mxKu): one layer, the slope broken by ravines; five of Ken's hunters, each at a ravine's
// lip with its far side higher than him, so a round throws him into the ravine (a hit carries a man ~300 nearly level, so a far side
// at his height or lower would catch him); every crossing after a hunter is a climb, the drops between are ramps or short falls.
//  1 The Mouth: a wider sill out of a bigger tunnel, a ramp down onto the trail. The first hunter on his rock across a small ravine.
//  2 The high rock past him (flag), a ramp down into the gully: one ice column with the second hunter behind it (lesson 2).
//  3 Up out of the gully onto a rock, down, a ramp to the hunters' footbridge over a ravine (flag).
//  4 The tree stand at the bridge's far end: the third hunter up on it, the only way on is up the stand and over to the rock beyond.
//  5 A ramp down to a lip (flag) and a drop into the hunters' camp: two at the fire, lined up; past them a rock, then the ramp into
//    the village. Every number mine, unseen.
flat(-4300, -4040, -405);
ramp(-4040, -3860, -405, -310);
flat(-3860, -3640, -310);
flat(-3530, -3430, -320);
flat(-3270, -3110, -380);
ramp(-3110, -2930, -380, -290);
flat(-2930, -2890, -290);
flat(-2890, -2680, -200);
// Dec 9, later (Adrian: the rock past the ice "looks weird", its top should slant to the right): no cliff off its right end; a short lip
// over the hole (wide enough to land on from the double jump), then one ramp down to the flag's floor (the step at -140 gone too, so it
// runs about as steep as the Way Down's other ramps). Numbers mine.
flat(-2520, -2455, -260);
ramp(-2455, -2190, -260, -80);
flat(-2190, -2060, -80);
flat(-1760, -1560, -80);
flat(-1410, -1320, -235);
ramp(-1320, -1080, -235, -110);
flat(-1080, -1020, -110);
flat(-1020, -850, 30);
flat(-700, -640, -30);
flat(-640, -610, 30);
ramp(-610, -320, 30, 195);
flat(-320, 0, 195);
// The shelf where The Way Down left you, down its bank past the pines the boys went into, a landing, the lower village.
flat(0, 430, 195);
ramp(430, 700, 195, 300);
flat(700, 780, 300);
ramp(780, 960, 300, 395);
// Nov 22 (Adrian): the ground in front of the forge (the tavern's old place) is flat again: the terrace, its banks and the low road are gone.
flat(960, 2700, 395);
// Under the mill's gangway (`WALKS`): painted, not stood on (walking on, the gangway takes you up).
flat(2700, 2880, 395, 'under');
// The upper bench, past the mill race: flat to the gorge (Nov 21, Adrian: the stone arch over the leat is gone; the leat runs under).
flat(2990, 4600, 195);
// Past the gorge: the landing, Hessa's knoll, the watchtower, down into the trap yard.
flat(5150, 5400, 195);
ramp(5400, 5440, 195, 170);
flat(5440, 5580, 170);
ramp(5580, 5620, 170, 195);
flat(5620, 5700, 195);
ramp(5700, 5800, 195, 270);
// Nov 23 (Adrian: not a fan of the stairs; slanted, two switchback ramps): the yard stops at the first ramp's foot; under the ramps it's
// painted only (`WALKS`).
flat(5800, 6600, 270);
flat(6600, 6900, 270, 'under');
// Ken's Rise: the bunkhouse, the training pit, the lodge on its plinth, the path to the range.
// Dec 9 (Adrian: Larchfall too long, the tavern's sides boring and useless): the bunkhouse stretch left of it and the empty stretch
// right of it cut; a little room off the stairs, then the tavern, then a short range. Everything past it moved 1140 left. Cuts mine.
flat(6900, 7100, 45);
ramp(7100, 7160, 45, -5);
flat(7160, 7690, -5);
ramp(7690, 7750, -5, 45);
flat(7750, 8560, 45);
// Over the ravine, the far bank broken by four gaps (Adrian: only here), to the gate.
flat(8910, 9060, 45);
// Dec 6 (Adrian: the Rise's left cliff is the one after the bridge, at its height, so you go down into Ken's battlefield, never up; it
// should all look connected): past the far bank each island stands a jump higher, the last one is the Rise's left cliff (kenrise.js
// `CLIFF_L`), about 50 over its crags' tops. It reaches 40 nearer the Rise than before. Heights mine.
flat(9220, 9360, 0);
flat(9520, 9660, -80);
// Dec 6, later (Adrian: "a lil more higher"): -130 to -160. Later (Adrian: no gap or hole there, one big platform): the last two
// islands joined into one.
export const LAST_ISLE = { x0: 9820, y: -160 };
flat(LAST_ISLE.x0, LF_END, LAST_ISLE.y);
export const GROUND = G;
export const RAMPS = R;
// The slopes you stand on that aren't ground: the mill's gangway up over the race to the bench; the Rise's switchback (Nov 23, Adrian's
// pick over the Long Stair's treads): up right from the yard to a landing against the cliff, then back up left to the top walk, which runs
// right onto the Rise. Where the two ramps meet, walking takes the upper one and Down the lower (sim.js `moveBody`).
export const WALKS = [[2700, 2990, 395, 195], [6600, 6840, 270, 158, 'fork'], [6620, 6840, 45, 158, 'fork']];
export const GANGWAY = WALKS[0];
const rampAt = (x) => {
  const r = R.find(([a, b]) => x >= a && x < b);
  return r ? r[2] + (r[3] - r[2]) * ((x - r[0]) / (r[1] - r[0])) : null;
};
export const groundAt = (x) => G.find(([a, b]) => x >= a && x < b)?.[2] ?? rampAt(x);

// What you stand on that isn't ground, each held by something drawn: the mill's lean-to and gallery, the flume, the stone arch over the
// leat, the rope bridge, the cave behind the gorge fall (drop off the bridge's end through the water), the watchtower's deck, the Rise's
// switchback landing and top walk, the range's rope bridge (Nov 23, Adrian: like the gorge's, with its give; it was a log bridge).
export const DECKS = [
  // The Way Down (Dec 6, Adrian's "Hunting grounds"): the hunters' footbridge over the ravine, railed; the tree stand at its far end,
  // half out over the next ravine (the third hunter's; the only way on is up it).
  { x: -2060, y: -80, w: 300, k: 'walk' },
  { x: -1630, y: -175, w: 70, k: 'stand' },
  { x: 2590, y: 345, w: 60, k: 'leanto' },
  // The gallery's floor stops short of where the gangway crosses its height; the flume is drawn, no longer stood on (the gangway's over it).
  { x: 2650, y: 270, w: 230, k: 'gallery', walk: 196 },
  { x: 4600, y: 195, w: 550, k: 'bridge' },
  { x: 5150, y: 347, w: 100, k: 'cave' },
  { x: 5620, y: 95, w: 60, k: 'tower' },
  { x: 8560, y: 45, w: 350, k: 'bridge' },
  // The switchback's landing and its top walk (larchfall.js `longStair` draws them with the ramps).
  { x: 6840, y: 158, w: 60, k: 'landing' },
  { x: 6540, y: 45, w: 360, k: 'topwalk' },
];
export const STAIR_X = [6540, 6905];
export const SWITCH = { a: WALKS[1], b: WALKS[2], land: DECKS.find((d) => d.k === 'landing'), top: DECKS.find((d) => d.k === 'topwalk') };

// Solid faces: wherever the ground steps up or ends over a drop, a column of walls on the higher side down to the lower ground (or to
// the water), so nobody walks into a cliff; its top is the floor itself. [x (left edge), bottom y] like a road's `risers`.
const WALL_H = 76;
export const FACES = (() => {
  const out = [];
  const col = (x, top, bottom) => {
    for (let y = top; y < bottom; y += WALL_H) out.push({ x, y: y + WALL_H });
  };
  // A floor's neighbour is the floor or the ramp that meets it (a ramp meets it at its own height, so no face).
  const leftOf = (x0) => G.find(([, b]) => b === x0)?.[2] ?? R.find((q) => q[1] === x0)?.[3] ?? null;
  const rightOf = (x1) => G.find(([a]) => a === x1)?.[2] ?? R.find((q) => q[0] === x1)?.[2] ?? null;
  for (const [x0, x1, y] of G) {
    const left = leftOf(x0);
    const right = rightOf(x1);
    if (left == null) col(x0, y, LF_LAVA + 8);
    else if (left > y) col(x0, y, left + 4);
    if (right == null) col(x1 - STEP_W, y, LF_LAVA + 8);
    else if (right > y) col(x1 - STEP_W, y, right + 4);
  }
  // The cave behind the gorge fall is open: no wall across its mouth (the one from 271 to 347 under the landing's lip). The bench's left
  // face is open too: the gangway comes up onto it there.
  return out.filter((w) => !(w.x === 5150 && w.y === 347) && w.x !== 2990);
})();
export const CAVE = { x: 5150, top: 275, y: 347, w: 100 };

// Flags: the shelf, the square's spring, the bench, Hessa's knoll, the yard, Ken's spring, the range.
// Nov 23: Hessa's flag moved off her doorstep onto the landing (her counter's there now).
// Nov 30: The Way Down's three first (the mouth, the Chimney's head, the Old Line's head; none level with the boys within 720).
// Dec 6: the Way Down's four: the mouth, the high rock past the first hunter, the footbridge's head, the lip over the camp (none level
// with a hunter within 720).
export const FLAGS = [[-4262, -405], [-3230, -380], [-2150, -80], [-1050, -110], [200, 195], [1690, 395], [3200, 195], [5330, 195], [5920, 270], [7020, 45], [7930, 45]];
export const START = { x: -4275, y: -405 };
// The Way Down (Nov 30): its ends (where Larchfall's name comes up), the tunnel's mouth, the ice (each [x, floor y, walls high]; one
// round breaks a whole fall), the two boys behind the woodpile and the yard they wake on, Area 4's own name for the corner. Mine.
export const WAY = {
  L: -4300,
  END: -480,
  MOUTH: { x: -4300, y: -405 },
  // Dec 6 (Adrian: the ice spikes bad, fewer): one column in the gully, two pieces high, the second hunter behind it (lesson 2: one
  // round, ice and man). A 4th field 1: it stands free.
  ICE: [[-2790, -200, 2, 1]],
  // Dec 6 (Adrian: more people, hunters like Ken, to test the rifle on): five, each at a ravine's lip with its far side 60 higher.
  HUNTERS: [{ x: -3450, y: -320 }, { x: -2702, y: -200 }, { x: -1590, y: -175 }, { x: -924, y: 30 }, { x: -866, y: 30 }],
  // The fire they keep in the camp.
  CAMP: -960,
  name: 'The Way Down',
};
// The village board (J reads it, client.js `openNoticeBoard`): where you stand to read it.
export const BOARD = { x: 1877, y: 395 };
export const GOAL = { x: 10250, y: LAST_ISLE.y };

// Water: the falls ([x, lip, foot, width, dir, spring]), the snowmelt cascade down the first steps, the springs' troughs. Nov 23 (Adrian:
// the gorge's fall made no sense off the grass): it comes out of a cleft in the stone under the bridge's end instead, no brook over the top.
// Nov 23, later (Adrian): the range's fall off the far bank (and its brook) is gone; a spring out of the near cliff under the bridge instead.
export const FALLS = [[5151, 252, LF_LAVA, 24, -1, 1], [8554, 84, 140, 18, 1, 1]];
// Nov 23, later (Adrian: water under the range, like Ken's Rise, isolated islands): a river from the Rise's foot to the end. Its surface
// `y`; it starts at `x`, the Rise's cliff under the bridge (Adrian: the slanted shore over the rock looked cheap; the cliff is its bank,
// nothing of it in front of the Rise); a fall into it is a fall (campaign.js). Numbers mine.
export const RIVER = { x: 8550, y: 140 };
// Nov 23 (Adrian: connect Area 5 and Area 6, his pick "one place"): Ken's Rise (kenrise.js, its own arena) stands in this river just past
// the last island. A point (x, y) on the Rise is at (x + RISE_DX, y - RISE_DY) here; its water (492) is RIVER.y. The gap mine.
export const RISE_DX = 10520;
export const RISE_DY = 352;
export const CASCADE = [];
// Where the light comes from: the low sun, ahead of you on the right.
// Houses: style timber (rubble ground floor, crooked timber over daub above, jettied), log, lodge (rubble then logs), open (a shed).
// floors bottom up; door 0-1 across; roofc thatch (default), shingle, sod; chim 0-1 across; the rest dress it.
export const HOUSES = [
  { x: 1225, w: 160, floors: [95, 80], style: 'timber', door: 0.3, name: 'woodcutter', chim: 0.75, gallery: 'r', leanto: 'l', lit: 1 },
  { x: 1428, w: 64, floors: [80], style: 'log', door: 0.5, name: 'smokehouse', roofc: 'shingle', smokehole: 1 },
  // Nov 22 (Adrian): the blacksmith's here now, where the tavern was, the first one of several, where you level your gear (Vador inside;
  // you go in, campaign.js `shops`, forge.js). Its look, size and door mine.
  { x: 2075, w: 330, floors: [112, 74], style: 'timber', door: 0.66, name: 'forge', chim: 0.17, roofc: 'shingle', lit: 1, smithy: 1 },
  { x: 2500, w: 90, floors: [90], style: 'open', name: 'smith', forge: 1 },
  { x: 2650, w: 230, floors: [125, 75], style: 'timber', door: 0.1, name: 'mill', roofc: 'shingle', moss: 1, sideDoor: 270 },
  // Nov 21, later (Adrian: make these shops): the cottage is the bakehouse (its counter out front, larchfall.js `bakery`), the tanner's
  // is the leather shop you go into (campaign.js `shop`, den.js).
  { x: 3160, w: 170, floors: [95, 80], style: 'timber', door: 0.5, name: 'cottage', chim: 0.25, gallery: 'l', lit: 1, bakery: 1 },
  { x: 3470, w: 210, floors: [95, 85], style: 'timber', door: 0.3, name: 'tanner', chim: 0.8, gallery: 'r', sign: 1, lit: 1 },
  { x: 3920, w: 140, floors: [95, 75], style: 'timber', door: 0.6, name: 'pip', chim: 0.3, moss: 1, lit: 1 },
  { x: 4140, w: 110, floors: [85], style: 'open', name: 'larder', larder: 1 },
  // Nov 23 (Adrian: it looked dead, make it a shop, he picked a herbalist; and a better roof than the turf): Hessa's herbalist, thatched,
  // a chimney for her brewing, her counter out front (larchfall.js `herbalist`), the watchtower over it a parrots' den.
  { x: 5440, w: 132, floors: [92], style: 'log', door: 0.3, name: 'hessa', chim: 0.82, lit: 1, herbs: 1 },
  { x: 6255, w: 160, floors: [95], style: 'open', name: 'skinning', hides: 1 },
  // Nov 21 (Adrian): the Long Hall is the tavern, the grandest house, its ground floor an open arcade you walk through (larchfall.js `arcade`).
  // Nov 22 (Adrian): moved up onto Ken's Rise, where his lodge stood (the lodge is gone), so the walk in from the tunnel stays quiet.
  { x: 7265, w: 370, floors: [140, 104], style: 'tavern', name: 'tavern', chim: 0.88, horns: 1, lit: 1 },
  { x: 7830, w: 150, floors: [85], style: 'open', name: 'range' },
];
// Things that stand: [kind, x, more]. Trees go behind the houses, the rest in front of them.
// Nov 21 (Adrian: props badly placed and sized): the square respaced so nothing overlaps, nothing across a step's edge, no snowman where
// there's no snow, no flowers (Area 3's lesson), the goats in a wattle pen with the mule by it. The hens, goats and mule are drawn live.
export const PROPS = [
  // Nov 21, later (Adrian): the spring's trough and the bell gone, the hay wagon where the trough was, the board bigger (you read it, J).
  ['palisade', 1060], ['stall', 1515], ['wagon', 1700], ['board', 1812], ['racks', 3780],
  // Nov 23 (Adrian): the landing's trough gone. Nov 30 (Adrian): Ken's spring's trough behind its flag gone too.
  ['pen', 4300], ['brewpot', 5384], ['hutches', 5885], ['cagecart', 6000], ['netpost', 6440], ['hoist', 6530],
  ['wheel', 2935], ['rail', 8110], ['target', 8210], ['gong', 8360], ['row3', 8440],
  // Dec 8 (Adrian: the last island has no hole, its boy couldn't be knocked off): that cover and boy moved down onto the far bank.
  ['cover', 8960], ['cover', 9290], ['cover', 9580],
  // Dec 6 (Adrian: the islands "so boring"): a rowboat on its painter and an old jetty's piles in the river between them. Mine.
  ['boat', 9445], ['piles', 9740], ['horn', 10190], ['gate', 10240],
  // Dec 6, later (Adrian: lots of trees, bushes, rocks; the rocks Ken pulls down): the last island, the Rise's left cliff, dressed; his
  // rock-fall over its lip toward the Rise. Mine.
  ['bush', 10160], ['bush', 10315], ['rockrig', 10405, 1], ['bush', 10478],
  // The Way Down (Dec 6): the hunters' camp: their fire, a lean-to, hides on a rack, a split-log seat, wood.
  ['camp', -960], ['bush', -250],
  // Dec 6 (Adrian: show it's a blacksmith from the road, swords out front like the smith's past Bourbon): a sword rack right of the
  // forge's door, an armour stand by its left corner; the game pole, the grindstone and the barrels moved over for them, the bar iron gone.
  ['woodpile', 1362], ['block', 1150], ['gamepole', 1962], ['armour', 2058], ['blades', 2316], ['barrels', 2446],
  ['anvil', 2540], ['anvilbig', 2192], ['quench', 2244], ['grind', 2408], ['pelts', 3700], ['washing', 5850], ['crates', 8000],
  ['bush', 2610], ['bush', 3140], ['bush', 5600], ['bush', 6280], ['bush', 7800],
];
// Nov 23 (2.5D houses): the oaks by the smith's shed and Hessa's moved clear of their roofs (the roofs are drawn under the trees now).
export const TREES = [
  // The Way Down (Dec 6): on its floors, clear of the holes, sized to you (larchfall.js `tree`).
  ['pine', -3800, 0.9], ['larch', -3690, 0.8], ['pine', -3150, 1.05], ['pine', -2862, 0.8], ['larch', -2470, 0.75], ['pine', -2380, 0.95],
  ['pine', -2215, 0.85], ['larch', -1720, 1], ['pine', -1130, 0.9], ['larch', -1045, 0.8], ['larch', -480, 1], ['pine', -300, 0.9], ['larch', -200, 1], ['pine', -150, 0.9],
  ['pine', 60, 1.1], ['pine', 300, 0.8], ['pine', 430, 0.9], ['pine', 620, 1], ['pine', 790, 1.1], ['pine', 950, 1.3], ['larch', 1010, 1.1], ['pine', 1080, 1.2],
  ['birch', 1125, 0.9], ['oak', 1985, 0.8], ['oak', 2445, 0.7], ['larch', 3020, 0.9], ['oak', 4570, 1], ['pine', 4520, 0.8], ['pine', 5180, 1],
  ['oak', 5625, 1.1], ['pine', 5960, 0.9], ['pine', 10150, 1], ['oak', 10330, 1.1], ['larch', 10370, 0.85], ['pine', 10445, 1.2], ['birch', 10128, 0.8],
];
// Where the boys you shot from the stairs came down: the pines under the shelf (stage 2 lays them there with the healer).
export const BOYS_FELL = [975, 1075, 1115];
// Nov 23, later (Adrian): three of Ken's boys on the range, hostile, one behind each log breastwork, shooting at you.
export const RANGE_BOYS = PROPS.filter(([k]) => k === 'cover').map(([, x]) => ({ x: x + 44, y: groundAt(x + 44) }));
