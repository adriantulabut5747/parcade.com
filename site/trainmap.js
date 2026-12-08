// Area 1's train (Nov 28, Adrian: the start of the game is the Boss's train at night, climbing the mountain; mock-up
// https://claude.ai/artifact/Q8ALJ5ZTynWcJe1akoHk8V). The layout both the room (campaign.js TRAIN_ROAD) and the art (train.js) read.
// You land on the open car behind the brake van (Nov 28, later) and fight forward; you walk right and the train runs right. The train stands still in the world:
// only what's around it moves (train.js). Every deck and every floor inside a car is at DECK, the rail's top at RAIL.
// His: seven cars (the log car is three big crate cars since Nov 28, later); the log car the double jump, tall, so you drop from it onto the saloon's glass roof, which breaks, and you're inside
// between its two men, one at each end door, the left one hard against his; a shot bursts a door open and throws him out; the saloon
// teaches the dash, across to car 6, an open flatcar where you get off; car 7 the engine; the last two cars empty; every man with a drop
// behind him; no flags you can see, a checkpoint per car. Nov 28 (Adrian): the saloon's gap to car 6 is the same as every other (it was a
// 330 dash gap). Mine: every number (measured, Nov 28, in the real movePlayer: one jump carries 135 on the level, two 255, two and a dash 445).
export const DECK = 420;
export const RAIL = 456;
export const GAP = 100;
// k: what it is. x, w: its length. top: its roof or load's top (null: an open deck). The van's back deck (`deck` long) is at DECK.
export const CARS = [
  { k: 'van', x: 0, w: 380, top: 356, deck: 70 },
  // Nov 28, later (Adrian: "another roofless trailer car", where you drop, the film's too; the van behind it is just the tail, nobody on
  // it). Mine: its length, an open flatcar like car 7, the brazier and the three men on its back end (drop.js).
  { k: 'drop', x: 480, w: 480, top: null },
  // Nov 28, later (Adrian: "a lil shorter", the same size as the other cars): 500 (it was 720). Everything after it moved on to fit.
  { k: 'flat', x: 1060, w: 500, top: null },
  // The two royal cars (Nov 28, Adrian: taller, more elegant, two of them, similar but different). Measured: the last crate to the dining
  // roof is one jump (300 is the highest one jump makes off 370); the parlour's back is a wall, so its roof needs the double jump.
  { k: 'dining', x: 1660, w: 500, top: 300 },
  { k: 'parlour', x: 2260, w: 460, top: 290 },
  // Nov 28, later (Adrian: "instead of logs, big crates ... full and tall and fills up the whole car, a total of 3 ... you just walk there
  // and watch the scene", "make these 3 big crates car more longer so we can stay on this cutscene more"): the log car is three tall crate
  // cars, the load one height end to end (the logs' old top, a double jump off the parlour). Parcademy's train runs beside them on its
  // raised line (sidetrain.js). Mine: 900 each, the same gaps.
  // Nov 28, latest (Adrian: "make them more smaller, just same size" as the other cars): 500 long and the crate car's height (three rows
  // of 50), everything after moved 1200 back.
  // Nov 28, latest (Adrian: "add some variations ... a really really tiny height difference among the 3": the first medium, the middle
  // smallest, the last tallest). Mine: 6 apart.
  { k: 'big1', x: 2820, w: 500, top: 270 },
  { k: 'big2', x: 3420, w: 500, top: 276 },
  { k: 'big3', x: 4020, w: 500, top: 264 },
  { k: 'saloon', x: 4620, w: 520, top: 318 },
  { k: 'open', x: 5140 + GAP, w: 480, top: null },
  { k: 'engine', x: 5140 + GAP + 480 + GAP, w: 860, top: 311 },
];
export const carOf = (k) => CARS.find((c) => c.k === k);
export const BIGS = CARS.filter((c) => c.k.startsWith('big'));
// Side by side (Nov 28, Adrian): landing on the first big car plays the arrival film (sidefilm.js); then one beat over each big car as you
// reach it, each waiting for the last to end: Rods hooks and blows up his car's men, Kalpe goes dark and cuts three, Euan stands through a
// bomb; then their line climbs into the mountain. Nov 28, latest (Adrian: "remove those features that the other train assets falls on our
// train", faster beats): nothing falls onto ours, nobody jumps down. Ms, mine. The room and the art both read these.
// Nov 28, later (Adrian: "they move so slow, im already on the third crate car and kalpe hasnt even done his ult"): beats cut to about
// half, and each starts 300 before you reach its car (campaign.js moveSide).
export const MEET_MS = 6800;
// Dec 6: Euan's 3400 to 4300, Kalpe's charge and the shield before his flag.
export const BEAT_MS = [3800, 3000, 4300];
// The split: from the last beat's end, their portal reaches their engine at PORTAL_MS and their last car is in at GONE_MS.
export const PORTAL_MS = 2600;
export const GONE_MS = 6200;
// Crates strapped on the flatcar: [x, w, rows of CRATE_H], sorted by x. The last is flush with the car's front end, so a man shot off it goes
// into the gap.
export const CRATE_H = 50;
// Nov 28, later (Adrian: the car "looks so boring and cheap", "lots of crates, the crates become the new flooring", taller): the load
// fills the car end to end and is the floor. Nov 28, later still (Adrian: a man shot from the left must fall off the train; the smoker
// went into the well and lay there): no well; steps of one row up to the three rows at the front end, where both men are, the gap past them.
// Nov 28, latest (Adrian, on a still: "remove the last layer of these boxes", the two men at your height): the front stack two rows too.
export const CRATES = [[1060, 130, 1], [1190, 120, 2], [1310, 250, 2]];
// The rooms (Nov 28, Adrian: "upgrading the cars with the interiors"): the dining car, the parlour and the saloon are closed cars now. The
// only way in from the roof is the hatch in its middle (Down on it); everywhere else the roof is `solid`. A door at each end bursts open
// for anyone pushed or walking through it (train.js `watch`); the back doors only let bodies out (campaign.js risers, `out`).
// Nov 28, latest (Adrian): the dining car and the parlour are a must: a brass rail right of the hatch stops you on the roof until the
// room's men are out (campaign.js `rail`). The saloon's roof is glass again: no floor, you jump off the last big car and through it.
export const ROOMS = ['dining', 'parlour', 'saloon'].map(carOf);
export const SALOON = carOf('saloon');
// The hatch: wide enough that you stand fully on it with 36 to spare (PW 24), so Down takes you in only when you're over it.
export const HATCH_W = 60;
export const hatchOf = (c) => c.x + c.w / 2 - HATCH_W / 2;
export const RAILED = ['dining', 'parlour'].map(carOf);
export const railX = (c) => hatchOf(c) + HATCH_W + 20;
// Nov 29 (Adrian: the dining car "dead", "3 mafias doing nothing is weird ... 2 sitting on the left and 1 is doin something on the right",
// "when they saw me they stand up, then exclamation"; the green room the same, "theyre human!"): each room man's spot (x from the car's
// back end), facing and act (clubfolk.js `drawRoomMan`). campaign.js puts them there, train.js draws their seats and the card table.
// Mine: the spots, the parlour's three (the piano, asleep on the sofa by his paper, a drink at the bar), the dining car's smoker.
export const CARD_X = 92;
export const ROOM_MEN = {
  dining: [[CARD_X - 46, 1, 'cards'], [CARD_X + 46, -1, 'play'], [458, -1, 'smoke']],
  parlour: [[28, 1, 'keys'], [322, -1, 'doze'], [398, -1, 'drink']],
};
// Ms from his seeing you to his standing (the "!" comes then), before the room's shock.
export const ROOM_STAND = 320;
export const TRAIN_END =CARS[CARS.length - 1].x + CARS[CARS.length - 1].w;
